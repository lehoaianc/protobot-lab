# DuduCode Lab

Browser-based 3D CAD & 2D Robotics Simulation Platform built on Hardware–Software Co-Design.

---

## Motivation

Physical robotics kits (such as FIRST Tech Challenge hardware) cost hundreds to thousands of dollars per team, locking many students out of iterative mechanical prototyping and embedded control programming. **DuduCode Lab** removes that hardware barrier by running the full design-code-simulate loop directly in the browser—forcing every line of control software to respect the physical capabilities, mass, traction, and sensor layout of the robot the student actually built.

---

## Core Architecture

The codebase strictly separates **pure TypeScript simulation/compiler subsystems** (`src/engine/`, zero React/DOM/Three.js dependencies) from the **React + Three.js interactive workbench** (`src/cad/`, `src/studio/`, `src/store/`).

### 1. 3D CAD Studio (`src/cad/`)
- **Single Shared WebGL Context:** Uses one `<Canvas>` with `@react-three/drei` `<View>` / `<View.Port />` scissor-portals to render both the primary interactive 3D stage and every live-rotating part preview card in a single WebGL context (`ACESFilmicToneMapping`, error boundary + graceful fallback).
- **Procedural PBR Assembly & Lab Diorama:** All 11 hardware components across 4 slots (`chassis`, `drivetrain`, `manipulator`, `sensor`) are constructed procedurally with PBR materials, an under-chassis drivetrain subframe, adaptive sensor cantilever clearance (`mountGeometry.ts`), and snap-in animations inside an enclosed 360° studio robotics lab (`LabEnvironment.tsx`) with IBL lighting.
- **Hardware–API Binding:** Selecting parts in Zustand (`src/store/robotStore.ts`) recomputes physical telemetry (`weight`, `speed`, `traction`, `pushPower`, `hitbox`) and dynamically unlocks the exact Python APIs available to the robot.

### 2. Python Subset Interpreter & Tick VM (`src/engine/interpreter/`)
- Hand-written **lexer**, **recursive-descent parser**, and **AST** for a teaching-focused Python subset (`while`, `for ... in range(...)`, `if/elif/else`, expressions, robot APIs, and built-ins).
- **Zero-Freeze Tick VM (`TickVM`):** Runs at 30 Hz on an explicit continuation-frame stack with a strict per-tick instruction budget (250 instructions/tick default). Infinite loops yield instead of freezing the browser thread, and blocking calls (`wait()`, `wheels.turn()`) suspend cleanly across ticks.

### 3. Hardware Pre-Flight Checker (`src/engine/preFlightChecker.ts`)
- Static AST pass executed before simulation starts.
- Verifies that every robot API call (`wheels.strafe()`, `tool.grab()`, `sensor.distance()`, `sensor.color()`, etc.) is unlocked by the active `RobotConfig`, checks call arity and statically inferable argument types, and emits structured diagnostics identifying the exact missing hardware part(s).

### 4. Deterministic 2D Physics Engine (`src/engine/physics2D.ts`)
- Top-down kinematics modeling differential tank drive, holonomic Mecanum strafing, and tank-tread traction against low-friction ice/oil surface zones.
- Simulates wall/obstacle collisions, heavy-crate push-power thresholds, Precision Claw & Roller Intake object handling, battery draw, 2D raycast ultrasonic sensing (`sensor.distance()`), floor color sampling (`sensor.color()`), ghost path waypoints, and telemetry—implementing `VmHost` for direct lockstep execution with `TickVM`.

### 5. FTC Java OpMode Transpiler (`src/engine/ftcJavaTranspiler.ts`)
- Compiles the paired `RobotConfig` and DuduCode Lab Python AST into idiomatic FIRST Tech Challenge Java (`@Autonomous` `LinearOpMode` or `@TeleOp` `OpMode`, including keyboard-to-`gamepad1` mappings), bridging browser prototyping to competition robotics code.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend & State | React 19, TypeScript 5.8, Zustand 5, Tailwind CSS 4 |
| 3D Rendering | Three.js (`three`), `@react-three/fiber`, `@react-three/drei` |
| Simulation & Compiler | Pure TypeScript (`src/engine/`) — zero UI/runtime dependencies |
| Build & Testing | Vite 6, TypeScript (`tsc -b`), Vitest 3 |
| Localization | Bilingual English / Vietnamese (`src/i18n/`) |

---

## Automated Testing

The repository uses **Vitest** with **102 passing tests across 10 test suites** (`npm test`):

- `tests/engine/parser.test.ts` (20) — Lexer, indentation blocks, and recursive-descent AST parsing
- `tests/engine/vm.test.ts` (17) — Tick-based VM execution, blocking calls, and instruction-budget safety
- `tests/engine/robotCatalog.test.ts` (16) — Part catalog stats, API unlocking, and hardware trade-offs
- `tests/engine/physics2D.test.ts` (11) — Drivetrain kinematics, traction, raycast sensors, and manipulators
- `tests/cad/robotStore.test.ts` (10) — CAD build state, slot constraints, and derived telemetry
- `tests/engine/preFlightChecker.test.ts` (9) — Static hardware-software co-design validation
- `tests/engine/ftcJavaTranspiler.test.ts` (5) — Autonomous & TeleOp FTC Java code generation
- `tests/engine/integration.test.ts` (4) — End-to-end parse → pre-flight → VM → 2D physics pipelines
- `tests/showcase.test.ts` (5) & `tests/setup.test.ts` (5) — Design system and workspace sanity checks

---

## Quick Start

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev

# Run the automated Vitest suite
npm test

# Type-check and build the production bundle
npm run build
```

---

## Roadmap

- **Phase 0 — Project Architecture & Test Harness** (Complete): Modular workspace layout, pure-TS engine boundary, Vitest setup.
- **Phase 1 — Design System & i18n Foundation** (Complete): Tactile STEM Studio theme tokens, light/dark code palette, EN/VI localization.
- **Phase 2 — Pure-TS Simulation & Compiler Engine** (Complete): Hardware catalog, Python subset lexer/parser/TickVM, Hardware Pre-Flight Checker, deterministic 2D physics engine, and FTC Java OpMode transpiler.
- **Phase 3 — 3D CAD Studio & Lab Diorama** (Complete): Shared-context multi-view WebGL stage, procedural PBR parts with adaptive mounting geometry, 360° robotics lab diorama with studio IBL lighting, and workbench UI.
- **Phase 4 — 2D Arena & Visual Step Debugger** (In Progress): Interactive top-down arena canvas, live Python editor with line-by-line execution highlighting, pre-flight error jump-to-part UX, and telemetry HUD.
- **Phase 5 — Mini-Match Challenges & Export** (In Progress): Timed autonomous/teleop scoring challenges, replay ghost trails, and one-click FTC Java OpMode export.

---

## License

Released under the [MIT License](LICENSE). Copyright © 2026 Le Hoai An.
