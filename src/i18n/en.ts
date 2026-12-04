export const en = {
  app: {
    name: 'ProtoBot Lab',
    tagline: '3D-to-2D STEM Robotics & Python Studio',
    phaseBadge: 'MakeCode Arcade • Approved Direction',
  },
  nav: {
    cad: '3D CAD',
    arena: '2D Arena',
    blocks: 'Blocks',
    python: 'Python',
  },
  accessibility: {
    soundOn: 'Sound On',
    soundOff: 'Muted',
    visualFirstOn: 'Visual-First',
    visualFirstOff: 'Visual-First',
    visualCueNotice: 'Visual-First active — pulse cues replace audio.',
    language: 'EN',
  },
  categories: {
    movement: 'Movement',
    manipulator: 'Manipulator',
    sensor: 'Sensor',
    logic: 'Logic',
    teleop: 'TeleOp',
  },
  modules: {
    heading: 'Modular Architecture Ready',
    engine: 'Pure TypeScript Engine (Lexer, Parser, AST, Tick-VM, Pre-Flight, FTC Java, 2D Physics)',
    cad: 'Procedural 3D CAD Viewport & ViewCube',
    arena: 'HTML5 Canvas 2D Arena, Missions, Freeplay & Mini-Match',
    editor: 'Twin-Mode Blocks <-> Python Editor, Templates & Telemetry',
    i18n: 'Bilingual EN/VI Localization (English Default)',
    utils: 'Web Audio Synth SFX, URL Blueprint Encoder & Autosave',
  },
  showcase: {
    title: 'Approved Studio Theme',
    subtitle:
      'Locked in Option B (MakeCode Arcade) — test EN/VI switching, Visual-First cues, dynamic category part cards, Python command blocks, and tactile 3D Run/Step controls.',
    sectionPart: 'Robot Part Selector',
    sectionCode: 'Python Command Blocks',
    sectionSim: 'Simulation Controls',
    codeThemeLight: 'Light editor',
    codeThemeDark: 'Dark editor',
    breadcrumbStudio: 'Studio',
    breadcrumbProject: 'Starter Rover',
    mountedHardware: 'Mounted Hardware',
    ideFileName: 'main.py',
    ideRuntime: 'ProtoBot Python VM',
    liveSpecs: 'What it does',
    installed: 'Mounted',
    selectPart: 'Select',
    run: 'Run',
    pause: 'Pause',
    step: 'Step',
    reset: 'Reset',
    speed: 'Speed',
    tickLabel: 'Tick',
    lineLabel: 'Line',
    visualPulseLabel: 'Visual Cue',
    activeCueExecuting: 'Executing',
    activeCuePaused: 'Ready',
    options: {
      blueprint: {
        badge: 'Option A',
        name: 'SPIKE Cobalt',
        subtitle: 'Vibrant Robotics Studio',
        summary:
          'Deep Cobalt Blue header (#1D4ED8), sky-blue blueprint grid (#E6F0FD), ice-blue panels (#F0F6FF), floating accent cards, emerald 3D Run button (#10B981), and slate-navy code well (#1E293B).',
      },
      toybox: {
        badge: 'Approved',
        name: 'MakeCode Arcade',
        subtitle: 'Playful Teal & Warm Cream',
        summary:
          'Rich Teal header (#0F766E), warm cream canvas (#F4EFE6), mint toolbars (#E3F4F0), dynamic category-colored part cards, and deep teal-slate code well (#163038).',
      },
      cleanlab: {
        badge: 'Option C',
        name: 'Tinkercad Sky',
        subtitle: 'Crisp Engineering Studio',
        summary:
          'Bright Indigo-Navy header (#253B80), drafting-blue gradient (#DCEBFF → #EEF6FF) with white CAD grid, cool mist panels (#E9EFF7), semantic borders, and light-tinted code well (#EEF2F9).',
      },
    },
    parts: {
      mecanum: {
        tabLabel: 'Drivetrain',
        name: 'Mecanum Wheels',
        subtitle: 'Omnidirectional roller wheels',
        specs: ['Strafes sideways without turning', 'Smooth 360° steering'],
      },
      claw: {
        tabLabel: 'Gripper',
        name: 'Servo Claw Gripper',
        subtitle: 'Two-finger robotic hand',
        specs: ['Grabs & lifts heavy objects', 'Opens and closes smoothly'],
      },
      lidar: {
        tabLabel: 'Sensor',
        name: 'Distance Sensor',
        subtitle: 'Front laser rangefinder',
        specs: ['Measures obstacle distance', 'Helps robot avoid walls'],
      },
    },
  },
  engine: {
    parts: {
      scout_frame: 'Scout Frame',
      titan_frame: 'Titan Frame',
      grip_wheels: 'Grip Wheels',
      mecanum_wheels: 'Mecanum Wheels',
      tank_treads: 'Tank Treads',
      precision_claw: 'Precision Claw',
      roller_intake: 'Roller Intake',
      dozer_plow: 'Dozer Plow',
      ultrasonic: 'Ultrasonic Sensor',
      color_optical: 'Color Optical Sensor',
      dual_array: 'Dual Sensor Array',
    },
    errors: {
      syntax: {
        unexpectedCharacter: 'Unexpected character "{char}" at line {line}.',
        unterminatedString: 'Unterminated string literal at line {line}.',
        inconsistentIndent: 'Inconsistent indentation at line {line}.',
        unexpectedIndent: 'Unexpected indentation at line {line}.',
        expectedIndent: 'Expected an indented block at line {line}.',
        unexpectedToken: 'Unexpected syntax near "{token}" at line {line}.',
        expectedCall: '"{name}" must be called with parentheses () at line {line}.',
        unsupportedFunction: 'Only def on_loop(): is supported (found "{name}") at line {line}.',
        nestedFunction: 'Functions cannot be nested inside another block at line {line}.',
        duplicateFunction: '"{name}" can only be defined once at line {line}.',
        breakOutsideLoop: 'break can only be used inside a loop (line {line}).',
        continueOutsideLoop: 'continue can only be used inside a loop (line {line}).',
        rangeArgs: 'range() takes 1 to 3 arguments (got {received}) at line {line}.',
      },
      runtime: {
        undefinedVariable: 'Variable "{name}" is not defined (line {line}).',
        typeMismatch: 'Type mismatch near "{op}" at line {line}.',
        divisionByZero: 'Cannot divide by zero at line {line}.',
        badArgument: 'Invalid argument passed to {name}() at line {line}.',
        unknownFunction: 'Unknown function "{name}" at line {line}.',
        missingHardware: 'Missing hardware required for {api}() (line {line}).',
        zeroStep: 'range() step cannot be zero at line {line}.',
      },
      preflight: {
        missingPart: '{api}() requires {part} to be mounted (line {line}).',
        unknownApi: 'Unknown robot API "{name}" at line {line}.',
        unknownFunction: 'Unknown function "{name}" at line {line}.',
        wrongArgCount: '{api}() expects {expected} argument(s), got {received} (line {line}).',
        wrongArgType: '{api}() expects {expected}, got {actual} (line {line}).',
        undefinedVariable: 'Variable "{name}" may be used before assignment (line {line}).',
      },
    },
  },
} as const;

export type TranslationDictionary = {
  app: {
    name: string;
    tagline: string;
    phaseBadge: string;
  };
  nav: {
    cad: string;
    arena: string;
    blocks: string;
    python: string;
  };
  accessibility: {
    soundOn: string;
    soundOff: string;
    visualFirstOn: string;
    visualFirstOff: string;
    visualCueNotice: string;
    language: string;
  };
  categories: {
    movement: string;
    manipulator: string;
    sensor: string;
    logic: string;
    teleop: string;
  };
  modules: {
    heading: string;
    engine: string;
    cad: string;
    arena: string;
    editor: string;
    i18n: string;
    utils: string;
  };
  showcase: {
    title: string;
    subtitle: string;
    sectionPart: string;
    sectionCode: string;
    sectionSim: string;
    codeThemeLight: string;
    codeThemeDark: string;
    breadcrumbStudio: string;
    breadcrumbProject: string;
    mountedHardware: string;
    ideFileName: string;
    ideRuntime: string;
    liveSpecs: string;
    installed: string;
    selectPart: string;
    run: string;
    pause: string;
    step: string;
    reset: string;
    speed: string;
    tickLabel: string;
    lineLabel: string;
    visualPulseLabel: string;
    activeCueExecuting: string;
    activeCuePaused: string;
    options: {
      blueprint: { badge: string; name: string; subtitle: string; summary: string };
      toybox: { badge: string; name: string; subtitle: string; summary: string };
      cleanlab: { badge: string; name: string; subtitle: string; summary: string };
    };
    parts: {
      mecanum: { tabLabel: string; name: string; subtitle: string; specs: readonly string[] };
      claw: { tabLabel: string; name: string; subtitle: string; specs: readonly string[] };
      lidar: { tabLabel: string; name: string; subtitle: string; specs: readonly string[] };
    };
  };
  engine: {
    parts: {
      scout_frame: string;
      titan_frame: string;
      grip_wheels: string;
      mecanum_wheels: string;
      tank_treads: string;
      precision_claw: string;
      roller_intake: string;
      dozer_plow: string;
      ultrasonic: string;
      color_optical: string;
      dual_array: string;
    };
    errors: {
      syntax: {
        unexpectedCharacter: string;
        unterminatedString: string;
        inconsistentIndent: string;
        unexpectedIndent: string;
        expectedIndent: string;
        unexpectedToken: string;
        expectedCall: string;
        unsupportedFunction: string;
        nestedFunction: string;
        duplicateFunction: string;
        breakOutsideLoop: string;
        continueOutsideLoop: string;
        rangeArgs: string;
      };
      runtime: {
        undefinedVariable: string;
        typeMismatch: string;
        divisionByZero: string;
        badArgument: string;
        unknownFunction: string;
        missingHardware: string;
        zeroStep: string;
      };
      preflight: {
        missingPart: string;
        unknownApi: string;
        unknownFunction: string;
        wrongArgCount: string;
        wrongArgType: string;
        undefinedVariable: string;
      };
    };
  };
};
