export const en = {
  app: {
    name: 'DuduCode Lab',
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
    ideRuntime: 'DuduCode Python VM',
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
      ultrasonic: 'Distance Sensor',
      color_optical: 'Color Sensor',
      dual_array: 'Dual Sensor',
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
  cad: {
    title: '3D Robot Garage',
    selectorTitle: 'Part Workbench',
    resetBuild: 'Reset Build',
    customBuild: 'Custom Build',
    mounted: 'Mounted',
    mount: 'Mount',
    noneMounted: 'None',
    noneManipulator: 'No Tool',
    noneManipulatorSub: 'Lighter build with no front attachment',
    noneSensor: 'No Sensor',
    noneSensorSub: 'Clean front deck with no sensor mast',
    copiedApi: 'Copied {api}()',
    proLabel: 'Pro',
    conLabel: 'Con',
    partInfoLabel: 'Hardware trade-offs',
    slots: {
      chassis: 'Chassis',
      drivetrain: 'Drivetrain',
      manipulator: 'Manipulator',
      sensor: 'Sensor',
    },
    camera: {
      iso: 'ISO',
      front: 'FRONT',
      top: 'TOP',
      side: 'SIDE',
      reset: 'Reset View',
      resetShort: 'RESET',
      hint: 'Drag to orbit • Scroll to zoom',
    },
    summary: {
      heading: 'Robot Telemetry',
      speed: 'Speed',
      strength: 'Strength',
      toolLabel: 'Tool',
      sensorLabel: 'Sensor',
      unlockedApis: 'Unlocked Python APIs',
      noApis: 'Mount parts to unlock Python commands',
      passivePush: 'Passive Push Bonus',
      speedTiers: {
        fast: 'Fast',
        balanced: 'Steady',
        steady: 'Slow',
      },
      strengthTiers: {
        heavy: 'Heavy',
        armored: 'Solid',
        agile: 'Light',
      },
      toolModes: {
        precision_claw: 'Grab',
        roller_intake: 'Intake',
        dozer_plow: 'Push',
      },
      sensorModes: {
        ultrasonic: 'Distance',
        color_optical: 'Color',
        dual_array: 'Dual Sensor',
      },
    },
    visualSnapNotice: 'Snapped {part} into place',
    visualResetNotice: 'Reset to base robot',
    webglFallbackTitle: '3D Preview Unavailable',
    webglFallbackBody:
      'Your browser could not start WebGL. You can still configure robot parts on the right.',
    arenaPlaceholder: {
      badge: 'Phase 4 Preview',
      title: '2D Simulation Arena',
      body: 'Your 3D robot blueprint is saved and ready! In Phase 4, this arena will simulate your Python code with 2D physics, missions, and live sensor rays.',
      backToCad: 'Back to 3D CAD',
    },
    partCards: {
      scout_frame: {
        subtitle: 'Compact, nimble frame built for quick turns',
        pro: 'Agile, compact footprint',
        con: 'Lower pushing force',
      },
      titan_frame: {
        subtitle: 'Wide armored frame built for heavy pushing',
        pro: 'High push stability',
        con: 'Wider turning footprint',
      },
      grip_wheels: {
        subtitle: 'Four high-grip rubber treaded wheels for fast drives',
        pro: 'Fastest straight speed',
        con: 'No sideways strafing',
      },
      mecanum_wheels: {
        subtitle: 'Angled 45° rollers for sideways gliding and 360° turns',
        pro: '4-way strafe agility',
        con: 'Moderate top speed',
      },
      tank_treads: {
        subtitle: 'Continuous caterpillar tracks with no-slip traction',
        pro: 'No-slip heavy traction',
        con: 'Slowest travel speed',
      },
      precision_claw: {
        subtitle: 'Front dual-finger gripper with soft rubber pads',
        pro: 'Precise object grabbing',
        con: 'Holds one item at a time',
      },
      roller_intake: {
        subtitle: 'Wide spinning drum with flexible intake paddles',
        pro: 'Scoops multiple balls fast',
        con: 'Cannot lift heavy blocks',
      },
      dozer_plow: {
        subtitle: 'Wide angled pusher blade for clearing heavy obstacles',
        pro: 'Boosts pushing power',
        con: 'Cannot grab or carry',
      },
      ultrasonic: {
        subtitle: 'Twin transducer eyes for measuring obstacle distance',
        pro: 'Measures wall distance',
        con: 'Cannot read floor colors',
      },
      color_optical: {
        subtitle: 'Cantilevered optical sensor for detecting floor colors',
        pro: 'Detects floor colors',
        con: 'Cannot measure wall distance',
      },
      dual_array: {
        subtitle: 'Distance eyes plus cantilevered floor color sensor',
        pro: 'Distance + floor color',
        con: 'Slightly heavier mast',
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
  cad: {
    title: string;
    selectorTitle: string;
    resetBuild: string;
    customBuild: string;
    mounted: string;
    mount: string;
    noneMounted: string;
    noneManipulator: string;
    noneManipulatorSub: string;
    noneSensor: string;
    noneSensorSub: string;
    copiedApi: string;
    proLabel: string;
    conLabel: string;
    partInfoLabel: string;
    slots: {
      chassis: string;
      drivetrain: string;
      manipulator: string;
      sensor: string;
    };
    camera: {
      iso: string;
      front: string;
      top: string;
      side: string;
      reset: string;
      resetShort: string;
      hint: string;
    };
    summary: {
      heading: string;
      speed: string;
      strength: string;
      toolLabel: string;
      sensorLabel: string;
      unlockedApis: string;
      noApis: string;
      passivePush: string;
      speedTiers: {
        fast: string;
        balanced: string;
        steady: string;
      };
      strengthTiers: {
        heavy: string;
        armored: string;
        agile: string;
      };
      toolModes: {
        precision_claw: string;
        roller_intake: string;
        dozer_plow: string;
      };
      sensorModes: {
        ultrasonic: string;
        color_optical: string;
        dual_array: string;
      };
    };
    visualSnapNotice: string;
    visualResetNotice: string;
    webglFallbackTitle: string;
    webglFallbackBody: string;
    arenaPlaceholder: {
      badge: string;
      title: string;
      body: string;
      backToCad: string;
    };
    partCards: {
      scout_frame: { subtitle: string; pro: string; con: string };
      titan_frame: { subtitle: string; pro: string; con: string };
      grip_wheels: { subtitle: string; pro: string; con: string };
      mecanum_wheels: { subtitle: string; pro: string; con: string };
      tank_treads: { subtitle: string; pro: string; con: string };
      precision_claw: { subtitle: string; pro: string; con: string };
      roller_intake: { subtitle: string; pro: string; con: string };
      dozer_plow: { subtitle: string; pro: string; con: string };
      ultrasonic: { subtitle: string; pro: string; con: string };
      color_optical: { subtitle: string; pro: string; con: string };
      dual_array: { subtitle: string; pro: string; con: string };
    };
  };
};
