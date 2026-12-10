# DuduCode Lab — Sunlit STEM Studio Design System (`DESIGN.md`)

## 1. Aesthetic Direction

**Sunlit STEM Studio** is a bright, lively, and inviting robotics workshop designed for students aged 10–15, inspired by Tinkercad, LEGO SPIKE, and MakeCode Arcade daylight clarity paired with Duolingo keycap press physics.

- **Cohesive Brand Flow:** Deep Studio Teal (`#0F766E`) anchors the top header and flows consistently across the page via Architectural Sage-Teal panel containers (`#DDEBE7`, `#A6C9C1` border), Mist Ivory-White (`#F6FAF8`) part cards & telemetry chips, and muted sage (`#C6DBD5` / `#CFE0DB` / `#E8F1EE`) recessed tracks and tabs set against the Sand-Stone (`#EAE6DC`) canvas.
- **Strictly Forbidden:**
  - Dark sci-fi neon / cyberpunk glows or gloomy muddy/washed-out grayness.
  - White-on-white glare across the desk, panels, and 3D stage.
  - Generic pastel SaaS cards-in-cards or per-card Python API duplication.
  - Sparkle emojis (`✨`) or `<Sparkles>` icons anywhere in the UI.
  - Any "Battery" stat bar or readout inside the CAD UI or Robot Summary.

---

## 2. Cohesive Teal & Architectural Sage-Teal Surface Hierarchy

| Tier | Surface Role | Hex / Value | Border & Lighting Treatment |
|---|---|---|---|
| **Header** | **Top Studio Navigation Bar** | `#0F766E` | Rich Deep Studio Teal with `2px` bottom bevel `#0B5B55`, crisp white typography, warm amber-gold (`#FBBF24`) DuduCode emblem, recessed `#0B5B55` mode switch (`3D CAD` active `#F6FAF8` pill), and translucent-light `Sound` / `EN` toggles. |
| **Tier 1** | **Outer Page Canvas** | `#EAE6DC` | Flat warm neutral Sand-Stone (`#EAE6DC`) — low-glare backdrop matching the 3D viewport rounded corner-mask seamlessly. |
| **Tier 2** | **The Main Panel Containers** | `#DDEBE7` | Architectural Sage-Teal containers (`Part Workbench`, bottom `RobotSummaryStrip`, camera overlays) framed by harmonized teal-slate borders (`1.5px solid #A6C9C1`), subtle ambient shadows, and `#CFE0DB` header bands. |
| **Tier 2b** | **Part Cards & Recessed Wells** | `#F6FAF8` / `#C6DBD5` | Mist Ivory-White (`#F6FAF8`, `#C4DCD6` / `#B4D0C9` border) part cards, active pills, telemetry status chips & Python API chips; muted sage (`#C6DBD5` / `#CFE0DB` / `#E8F1EE`, `#A6C9C1` / `#B4D0C9` border) recessed progress tracks, API count badge, and inactive category tabs. |
| **Tier 3** | **3D Robotics Lab Diorama** | `#7E8B9A` / `#5B7579` / `#ECEEEB` | Substantial 4-legged FTC test table (`4.6×4.6` tiles flush at `y = 0.000`, `#7E8B9A`/`#8794A3` matte slate EVA tiles, `#475569` seam bed, `0.16` `#25313E` extrusion apron with `#0F766E` teal channel strip & brushed corner gussets, taller square-tube legs with H-frame stretcher bars & drop shadows) inside a `±7.7` two-tone crafted lab room (`y = -1.050` floor, canvas whiteboard, maker workbench + laptop + battery dock, perforated pegboard, daylight window, FTC pit rack), framed by a `16px` (`rounded-2xl`) WebGL corner-mask overlay (`CadViewport.tsx`). |

---

## 3. Tactile Keycap Physics & Card Feedback

- **Keycaps:** Physical `3px` bottom lip (`border-b-[3px]`) depressing smoothly on press (`active:translate-y-[2px] active:border-b-[1px]`).
- **Clean Part Cards:** Unselected cards have NO redundant `Mount` pill — they lift smoothly on hover (`hover:-translate-y-0.5`, elevated shadow, `150ms ease-out`) and click anywhere to mount. Active cards show ONLY the crisp verified emerald-green **`✓ Mounted`** pill (`#16A34A`, white text) on the top-right plus category accent indicator.
- **Pros & Cons Popover (`!`):** Crisp inline `w-5 h-5` circular `!` button right next to the Part Name (`#E3F3F0` mint fill, `#8FC7BE` border, `#0F766E` glyph, filling solid `#0F766E` on hover/open), opening a 2-line (`• Pro` / `• Con`) popover anchored to the left of the card.
- **Accessibility:** Respects `@media (prefers-reduced-motion: reduce)`.

---

## 4. Category Palette & Typography

- **Primary Ink:** `#132A27` | **Secondary Ink:** `#3F5B56` | **Muted Ink:** `#4E6B66`
- **Category Accents:**
  - **Chassis:** `#0F766E` (bevel `#115E59`, tint `#E6F7F5`)
  - **Drivetrain:** `#2563EB` (bevel `#1D4ED8`, tint `#EFF6FF`)
  - **Manipulator:** `#EA580C` (bevel `#C2410C`, tint `#FFF7ED`)
  - **Sensor:** `#7C3AED` (bevel `#5B21B6`, tint `#F5F3FF`)
- **Typography:** `Plus Jakarta Sans` / `Quicksand` / `Be Vietnam Pro` (`15px–16px` part titles, `13px–14px` readable controls & descriptions) + `JetBrains Mono` (`tabular-nums`, `11px–12px`) for API strip, telemetry readouts, and the slim `FRONT | TOP | SIDE | RESET` camera bar.

---

## 5. 3D Mechanical Craft & Minimal Default Loadout

1. **Under-Chassis Drivetrain Subframe:** Dark anodized slate (`#2B3646`) belly gearbox and transverse axle pods with brushed-aluminum bearing collars (`#CBD5E1`) physically receiving every wheel axle (`grip_wheels`, `mecanum_wheels`) and tank-tread bracket (`tank_treads`) from every camera angle.
2. **Zero-Clip Sensor Mounting & Adaptive Cantilever:** Sensors seat cleanly atop the dedicated flat front chassis deck with zero hub/lip overlap; `Color Sensor` (`color_optical`) and the optical module of `Dual Sensor` (`dual_array`) use an adaptive cantilevered boom (`computeColorSensorHeadOffset`) that clears the chassis and any mounted manipulator (`Precision Claw`, `Roller Intake`, `Dozer Plow`) with an unobstructed downward view of the floor.
3. **Minimal Default Loadout & Lab Diorama Isolation:** Base robot starts at `scout_frame` + `grip_wheels`, `manipulator: null`, `sensor: null` (`wheels.drive()` & `wheels.turn()` unlocked; right-aligned `Reset Build` keycap). `LabEnvironment` renders strictly inside `CadViewport` and never inside `PartPreview3D` cards.
