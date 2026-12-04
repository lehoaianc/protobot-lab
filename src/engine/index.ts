import type { EngineModuleManifest } from './types';

export * from './types';

export const ENGINE_MANIFEST: EngineModuleManifest = {
  pureTypeScript: true,
  subsystems: [
    'lexer',
    'parser',
    'ast',
    'tick-vm',
    'pre-flight-checker',
    'ftc-java-transpiler',
    'physics-2d-raycast',
  ],
} as const;
