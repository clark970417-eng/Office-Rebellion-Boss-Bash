# Office Rebellion: Abao Bash

Co-op boss brawler set in a chaotic office. Team up, whittle down Abao's HP, and climb the rebellion leaderboard.

## Features
- Real-time multiplayer via Firebase Realtime Database
- Boss AI with phases, dodges, and knockback skills
- Desktop + mobile controls (WASD/arrow keys, click-to-move, mobile joystick)
- Ultimate attacks triggered by energy
- PWA-ready (standalone install on mobile)

## Tech Stack
- React + Vite
- Firebase Realtime Database
- Vite PWA

## Quick Start

### Prerequisites
- Node.js

### Install
```bash
npm install
```

### Configure
Copy the example env file and fill in Firebase values:
```bash
cp .env.example .env.local
```

Required variables:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_DATABASE_URL`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

### Run
```bash
npm run dev
```

### Build / Preview
```bash
npm run build
npm run preview
```

## Controls

### Desktop
- Move: `WASD` or arrow keys
- Attack: `Space`
- Click-to-move: click a target position in the arena

### Mobile
- Move: virtual joystick (bottom-left)
- Attack: strike button (bottom-right)

## Gameplay Notes
- Energy fills as you attack; at 1000 energy your attack becomes an ultimate (3x damage).
- Attack range is enforced for normal attacks.
- Your session is stored in `localStorage` so you can rejoin after reloads.

## Debug / Admin
- Hard reset (clears players + state): press `Shift + Alt + C` in the game.

## Assets
- Boss avatar: `abao.tsx`
- Role SVGs: `game-hud-staff-icons/components/SVGIcons.tsx`
- Role icon mapping: `components/roleIcons.tsx`

## Project Structure
- `App.tsx` - main game UI, state orchestration
- `components/OfficeCanvas.tsx` - game arena rendering
- `services/firebase.ts` - realtime sync + game state
- `constants.ts` - gameplay configuration

## Troubleshooting
- If you get stuck or see missing players, try reloading the page.
- If game state gets corrupted, use the hard reset shortcut above.

## License
Internal project. Add a license if you plan to distribute.
