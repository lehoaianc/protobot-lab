export const en = {
  app: {
    name: 'ProtoBot Lab',
    tagline: '3D-to-2D STEM Robotics & Python Studio',
    phaseBadge: 'Phase 0 • Studio Foundation',
  },
  nav: {
    cad: '3D CAD Studio',
    arena: '2D Arena',
    blocks: 'Blocks',
    python: 'Python',
  },
  accessibility: {
    soundOn: 'Sound On',
    soundOff: 'Sound Muted',
    visualFirstOn: 'Visual-First On',
    visualFirstOff: 'Visual-First Off',
    visualCueNotice: 'Visual-First Mode active — visual indicators replace audio cues.',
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
};
