# Staff HUD Icon Gallery

A reusable set of custom role icons created for the Office Rebellion game interface.

**Author:** Clark

## Overview

This subproject provides a browser-based gallery for reviewing the character badges used to distinguish staff roles in the game. Each asset follows the same circular composition, high-contrast color system, and game HUD visual language so that roles remain recognizable at small sizes.

## Included Roles

- Beauty
- Academic Affairs
- Student Affairs
- Human Resources
- Cashier
- Design

## Technical Stack

- React and TypeScript
- Vite
- Custom SVG components

## Run Locally

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

The final SVG components are stored in `components/SVGIcons.tsx` and are integrated into the main game through its role-icon mapping.
