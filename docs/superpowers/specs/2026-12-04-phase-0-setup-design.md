# Phase 0 Setup — ProtoBot Lab Design

**Date:** 2026-12-04  
**Status:** Approved

## Intent & Why
Initialize **ProtoBot Lab**, a browser-based 3D-to-2D STEM Robotics & Python Learning platform for students aged 10–15 (default language: 100% English, with EN/VI i18n support), built as a flagship Computer Science portfolio repository. Phase 0 establishes a clean, strongly typed, modular foundation and studio rules before feature implementation begins.

## Goals, Non-Goals & Anti-Goals
- **Goals:** Modern Vite + React + TypeScript + Tailwind CSS project; Three.js / R3F / Drei, Zustand, Lucide React, and Vitest configured; 6 clean domain modules (`engine`, `cad`, `arena`, `editor`, `i18n`, `utils`) + `tests/`; Tactile STEM Studio theme tokens & starter shell; `.agents/rules/protobot-rules.md`; Git initialized; `npm run dev` and `npm test` verified.
- **Non-Goals:** Full compiler/VM, 3D CAD parts, 2D physics simulation, or Blocks/Python editor implementation (those belong to subsequent phases).
- **Anti-Goals:** Dark AI gradient themes, faked physics/stubs masquerading as real logic, or legacy config bloat.

## Approaches Considered
1. **Modern Stack (Selected):** Vite + React 19 + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + Three.js + `@react-three/fiber` v9 + `@react-three/drei` v10 + Zustand + Lucide React + Vitest. Clean minimal config, current ecosystem standard for a flagship portfolio repo.
2. **Legacy Stack (Rejected):** React 18 + R3F v8 + Tailwind CSS v3. Adds unnecessary PostCSS/config boilerplate and starts a new flagship repo on older major versions.

## Decisions & Constraints
- **Design Style:** Tactile STEM Studio — bright blueprint-white `#F6F8FC`, LEGO/Tinkercad tactile aesthetic, no dark AI gradients.
- **Fixed Color System:** Movement `#2563EB`, Manipulator `#F97316`, Sensor `#7C3AED`, Logic `#D97706`, TeleOp `#16A34A`.
- **Accessibility:** Visual-First mode (visual cues replacing sound), Sound toggle, EN/VI language switch (default `en`).
- **Quality & Gate:** 100% real code, no faked physics; verify `npm run dev` and `npm test`, summarize changes, and stop for user review.
