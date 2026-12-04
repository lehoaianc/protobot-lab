import { describe, expect, it } from 'vitest';
import { EngineError } from '../../src/engine/errors';
import {
  DEFAULT_INSTRUCTION_BUDGET,
  DEFAULT_TICK_HZ,
  TickVM,
  parse,
  type RuntimeValue,
  type VmHost,
} from '../../src/engine/interpreter';

function makeHost(overrides: Partial<VmHost> = {}): VmHost {
  return {
    callApi: () => ({ value: null }),
    isActionComplete: () => true,
    ...overrides,
  };
}

function runToCompletion(source: string, host: VmHost = makeHost(), maxTicks = 500) {
  const vm = new TickVM(parse(source), host);
  let result = vm.tick();
  let ticks = 1;
  while (result.status === 'running' && ticks < maxTicks) {
    result = vm.tick();
    ticks++;
  }
  return { vm, result, ticks };
}

describe('TickVM — expressions and variables', () => {
  it('evaluates arithmetic, booleans, None, strings, and augmented assignment', () => {
    const { vm, result } = runToCompletion(`
a = 10 + 2 * 3
b = -a / 4
flag = not False and (a > 10 or b == 0)
msg = "hello" + "!"
nothing = None
a += 4
a -= 2
a *= 3
a /= 2
`);
    expect(result.status).toBe('completed');
    expect(vm.getVariables()).toEqual({
      a: 27,
      b: -4,
      flag: true,
      msg: 'hello!',
      nothing: null,
    });
  });

  it('short-circuits logical and / or before evaluating the right-hand side', () => {
    const calls: string[] = [];
    const host = makeHost({
      callApi: (api) => {
        calls.push(api);
        return { value: 10 };
      },
    });
    const { vm } = runToCompletion(
      `
x = False and sensor.distance() > 0
y = True or sensor.distance() > 0
`,
      host,
    );
    expect(calls).toEqual([]);
    expect(vm.getVariables()).toEqual({ x: false, y: true });
  });

  it('evaluates built-ins abs, min, max, and print', () => {
    const printed: string[] = [];
    const host = makeHost({ onPrint: (text) => printed.push(text) });
    const { vm } = runToCompletion(
      `
a = abs(-7)
b = min(5, 2, 9)
c = max(5, 2, 9)
print("val", a, True, None)
`,
      host,
    );
    expect(vm.getVariables()).toEqual({ a: 7, b: 2, c: 9 });
    expect(printed).toEqual(['val 7 True None']);
  });
});

describe('TickVM — control flow', () => {
  it('executes if / elif / else branches properly', () => {
    const { vm } = runToCompletion(`
score = 75
if score >= 90:
    grade = "A"
elif score >= 70:
    grade = "B"
else:
    grade = "C"
`);
    expect(vm.getVariables().grade).toBe('B');
  });

  it('executes while loops with break, continue, and pass', () => {
    const { vm } = runToCompletion(`
i = 0
total = 0
while i < 10:
    i += 1
    if i == 3:
        continue
    if i == 6:
        break
    total += i
pass
`);
    // 1 + 2 + 4 + 5 = 12
    expect(vm.getVariables()).toEqual({ i: 6, total: 12 });
  });

  it('supports for i in range with 1, 2, and 3 args including negative step', () => {
    const { vm } = runToCompletion(`
s1 = 0
for i in range(4):
    s1 += i
s2 = 0
for j in range(5, 0, -2):
    s2 += j
`);
    expect(vm.getVariables()).toMatchObject({ s1: 6, s2: 9 });
  });
});

describe('TickVM — timing, blocking APIs, and TeleOp', () => {
  it('suspends across 30 Hz ticks on wait(sec) and resumes cleanly', () => {
    const calls: string[] = [];
    const host = makeHost({
      callApi: (api, args) => {
        calls.push(`${api}(${args.join(',')})`);
        return { value: null };
      },
    });
    const vm = new TickVM(
      parse(`
wheels.drive(50)
wait(0.1)
wheels.drive(0)
`),
      host,
    );

    const dt = 1 / DEFAULT_TICK_HZ;
    const t1 = vm.tick(dt);
    expect(t1.waiting).toBe(true);
    expect(calls).toEqual(['wheels.drive(50)']);

    const t2 = vm.tick(dt);
    expect(t2.waiting).toBe(true);
    expect(calls).toEqual(['wheels.drive(50)']);

    const t3 = vm.tick(dt);
    expect(t3.waiting).toBe(true);
    expect(calls).toEqual(['wheels.drive(50)']);

    const t4 = vm.tick(dt);
    expect(t4.waiting).toBe(false);
    expect(t4.status).toBe('completed');
    expect(calls).toEqual(['wheels.drive(50)', 'wheels.drive(0)']);
  });

  it('pauses on pending blocking actions until host.isActionComplete() returns true', () => {
    let complete = false;
    const calls: string[] = [];
    const host: VmHost = {
      callApi: (api, args) => {
        calls.push(`${api}(${args.join(',')})`);
        return api === 'wheels.turn' ? { pending: true } : { value: null };
      },
      isActionComplete: () => complete,
    };

    const vm = new TickVM(
      parse(`
wheels.turn(90)
wheels.drive(50)
`),
      host,
    );

    const t1 = vm.tick();
    expect(t1.waiting).toBe(true);
    expect(t1.status).toBe('running');
    expect(t1.currentLine).toBe(2);
    expect(calls).toEqual(['wheels.turn(90)']);

    const t2 = vm.tick();
    expect(t2.waiting).toBe(true);
    expect(calls).toEqual(['wheels.turn(90)']);

    complete = true;
    const t3 = vm.tick();
    expect(t3.waiting).toBe(false);
    expect(t3.status).toBe('completed');
    expect(calls).toEqual(['wheels.turn(90)', 'wheels.drive(50)']);
  });

  it('runs top-level init once then invokes def on_loop() once per tick in TeleOp mode', () => {
    const calls: Array<{ api: string; args: RuntimeValue[] }> = [];
    const host = makeHost({
      callApi: (api, args) => {
        calls.push({ api, args });
        return { value: api === 'key.pressed' ? args[0] === 'W' : null };
      },
    });
    const vm = new TickVM(
      parse(`
count = 0
def on_loop():
    count += 1
    if key.pressed("W"):
        wheels.drive(80)
`),
      host,
    );
    expect(vm.mode).toBe('teleop');

    const r1 = vm.tick();
    expect(r1.status).toBe('running');
    expect(vm.getVariables().count).toBe(1);

    const r2 = vm.tick();
    expect(r2.status).toBe('running');
    expect(vm.getVariables().count).toBe(2);

    const r3 = vm.tick();
    expect(r3.status).toBe('running');
    expect(vm.getVariables().count).toBe(3);
    expect(calls.filter((c) => c.api === 'wheels.drive')).toHaveLength(3);
  });
});

describe('TickVM — Zero-Freeze Guarantee & step debugging', () => {
  it('bounds infinite loops to instructionBudget per tick without freezing and preserves state', () => {
    const vm = new TickVM(
      parse(`
x = 0
while True:
    x += 1
`),
      makeHost(),
      { instructionBudget: 20 },
    );
    expect(DEFAULT_INSTRUCTION_BUDGET).toBeGreaterThan(0);

    const t1 = vm.tick();
    expect(t1.status).toBe('running');
    expect(t1.budgetExhausted).toBe(true);
    expect(t1.instructionsExecuted).toBe(20);
    const xAfter1 = vm.getVariables().x as number;
    expect(xAfter1).toBeGreaterThan(0);

    const t2 = vm.tick();
    expect(t2.status).toBe('running');
    expect(t2.budgetExhausted).toBe(true);
    expect((vm.getVariables().x as number)).toBeGreaterThan(xAfter1);
  });

  it('tracks currentLine during step() debugging and resets cleanly', () => {
    const vm = new TickVM(
      parse(`x = 1
y = 2
z = x + y
`),
      makeHost(),
    );
    expect(vm.status).toBe('idle');
    expect(vm.currentLine).toBeNull();

    const s1 = vm.step();
    expect(s1.currentLine).toBe(1);
    expect(vm.getVariables()).toEqual({ x: 1 });

    const s2 = vm.step();
    expect(s2.currentLine).toBe(2);
    expect(vm.getVariables()).toEqual({ x: 1, y: 2 });

    const s3 = vm.step();
    expect(s3.currentLine).toBe(3);
    expect(s3.status).toBe('completed');
    expect(vm.getVariables()).toEqual({ x: 1, y: 2, z: 3 });

    vm.reset();
    expect(vm.status).toBe('idle');
    expect(vm.currentLine).toBeNull();
    expect(vm.totalTicks).toBe(0);
    expect(vm.getVariables()).toEqual({});
  });
});

describe('TickVM — runtime errors', () => {
  it.each([
    ['x = 10 / 0\n', 'errors.runtime.divisionByZero', 1],
    ['x = missing + 1\n', 'errors.runtime.undefinedVariable', 1],
    ['x = "a" + 1\n', 'errors.runtime.typeMismatch', 1],
    ['for i in range(0, 5, 0):\n    pass\n', 'errors.runtime.zeroStep', 1],
    ['wait(-1)\n', 'errors.runtime.badArgument', 1],
    ['foo(1)\n', 'errors.runtime.unknownFunction', 1],
  ])('reports structured EngineError for %s', (source, expectedKey, expectedLine) => {
    const { vm, result } = runToCompletion(source);
    expect(result.status).toBe('error');
    expect(result.error).toBeInstanceOf(EngineError);
    expect(result.error?.key).toBe(expectedKey);
    expect(result.error?.line).toBe(expectedLine);
    expect(vm.error?.key).toBe(expectedKey);
  });
});
