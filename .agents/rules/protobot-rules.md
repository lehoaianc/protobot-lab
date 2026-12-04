# ProtoBot Lab — Workspace Rules

## 1. Product & Audience
- **Product:** ProtoBot Lab — browser-based 3D-to-2D STEM Robotics & Python Learning platform.
- **Target Audience:** Students aged 10–15.
- **Default Language:** 100% English (`en`), with full EN/VI (`vi`) i18n support.
- **Standard:** Flagship Computer Science portfolio repository — clean, modular, strongly typed, and well-tested.

## 2. Design Style — Tactile STEM Studio
- Bright **blueprint-white** canvas (`#F6F8FC`), crisp engineering grid lines, high-contrast ink typography, and tactile LEGO / Tinkercad-inspired hardware aesthetics.
- **Strictly forbidden:** Dark AI gradients, neon cyberpunk glows, or glassmorphic dark-mode defaults.

## 3. Fixed Color System
Use these exact semantic category tokens consistently across blocks, UI badges, 3D/2D highlights, and documentation:
- **Movement:** `#2563EB` (Blue)
- **Manipulator:** `#F97316` (Orange)
- **Sensor:** `#7C3AED` (Purple)
- **Logic:** `#D97706` (Amber)
- **TeleOp:** `#16A34A` (Green)

## 4. Accessibility & Inclusion
- **Visual-First Mode:** Must be supported globally — every audio cue (collisions, sensor triggers, mission success, errors) must have an equivalent visual cue when Visual-First mode is enabled.
- **Sound Toggle:** User-controllable mute/unmute for Web Audio synth SFX.
- **EN/VI Language Switch:** Instant runtime switching between English (default) and Vietnamese without page reload.

## 5. Architecture Boundaries
- `src/engine/` — Pure TypeScript only (zero React/DOM/Three.js imports): Lexer, Parser, AST, Tick-VM, Pre-Flight Checker, FTC Java Transpiler, 2D Physics & Raycast.
- `src/cad/` — Procedural 3D robot parts, ViewCube, CAD Viewport (Three.js + `@react-three/fiber` + `@react-three/drei`).
- `src/arena/` — HTML5 Canvas 2D renderer, Missions, Freeplay Builder, Mini-Match.
- `src/editor/` — Twin-mode Blocks <-> Python editor, Templates, Telemetry.
- `src/i18n/` — Localization dictionaries (`en.ts` default, `vi.ts`) and typed lookup utilities.
- `src/utils/` — Web Audio synth SFX, URL blueprint encoder, autosave.
- `tests/` — Vitest unit and integration tests.

## 6. Engineering Quality Bar
- **100% real code:** No faked physics, no hardcoded "demo" shortcuts pretending to run code or simulate sensors.
- Keep `src/engine/` deterministic, pure, and unit-tested.

## 7. Approval Gate
Before completing any phase or major milestone:
1. Verify `npm run dev` starts cleanly without errors.
2. Verify `npm test` passes completely.
3. Summarize all changes concisely and **STOP & WAIT** for user review before starting the next phase.
