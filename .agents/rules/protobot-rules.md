# ProtoBot Lab — Workspace Rules

## 1. Product & Audience
- **Product:** ProtoBot Lab — browser-based 3D-to-2D STEM Robotics & Python Learning platform.
- **Target Audience:** Students aged 10–15.
- **Default Language:** 100% English (`en`), with full EN/VI (`vi`) i18n support.
- **Standard:** Flagship Computer Science portfolio repository — clean, modular, strongly typed, and well-tested.

## 2. Design Style — Tactile STEM Studio (Locked Permanent System)
- **Approved Theme Palette (Option B):**
  - **Top Navigation Bar:** Rich Teal (`#0F766E`, `2px` bottom bevel `#115E59`) with crisp white icons/text and sunny yellow accents (`#FACC15` / `#FEF08A`).
  - **Studio Canvas:** Warm cream dotted backdrop (`#F4EFE6`) with playful teal grid dots.
  - **Claymorphic Panels:** Mint-tinted studio containers (`#E3F4F0`) with header strips (`#CCFBF1`), `20px` card radius, soft inner/outer clay shadows, and `2px` layered bottom-border push physics (`active:translate-y-[1px]`).
  - **Code Editor Light/Dark Toggle:** Persistent `Sun` / `Moon` switcher supporting **Dark Mode** (`#163038` deep teal-slate well with glowing syntax tokens, default) and **Light Mode** (`#EDF4F6` soft mint-white well with 1px `#BFD6DC` border and high-contrast dark syntax tokens).
- **Typography (Vietnamese-Safe Rounded Stack):** `Baloo 2` (display headings) + `Quicksand` & `Be Vietnam Pro` (`&subset=vietnamese`, UI/body) + `JetBrains Mono` (code IDE).
- **Dynamic Category Borders & Accents:** Part selection cards, borders, outer glow, pastel icon boxes, and active tabs dynamically bind to the selected part's category color:
  - **Movement / Drivetrain (Bánh xe):** Blue (`#2563EB`)
  - **Manipulator / Gripper (Tay gắp):** Orange (`#F97316`)
  - **Sensor (Cảm biến):** Violet (`#7C3AED`)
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
