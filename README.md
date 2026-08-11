# Office Rebellion: Boss Bash

A browser-based cooperative boss game developed as a school software project.

**Author:** Clark

## Purpose

I created Office Rebellion: Boss Bash to explore how real-time multiplayer systems, cross-device controls, and collaborative game design can work in an accessible web application. Players can join from desktop or mobile devices, coordinate attacks, and contribute to a shared match without installing a traditional game client.

## Features

- Real-time multiplayer synchronization through Firebase Realtime Database
- Shared boss health, player state, and leaderboard updates
- Multi-phase boss behavior with dodges, attacks, and knockback
- Desktop movement with keyboard or click-to-move controls
- Touch-friendly virtual joystick and attack controls for mobile devices
- Energy system with stronger ultimate attacks
- Persistent local sessions for rejoining after a page reload
- Progressive Web App support for installation on compatible devices
- Custom role icons and game interface assets

## Technical Stack

- React and TypeScript
- Vite
- Firebase Realtime Database
- Vite PWA
- Custom SVG and browser-based game rendering

## Run Locally

### Requirements

- Node.js 18 or later
- npm
- A Firebase project with Realtime Database enabled

### Setup

```bash
npm install
cp .env.example .env.local
```

Add the following Firebase values to `.env.local`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Start the development server:

```bash
npm run dev
```

## Build and Preview

```bash
npm run build
npm run preview
```

## Controls

### Desktop

- Move with `WASD` or the arrow keys.
- Attack with `Space`.
- Click a position in the arena to move toward it.

### Mobile

- Use the virtual joystick to move.
- Use the attack button to strike the boss.

## Game Design Notes

Normal attacks require the player to be within range. Successful attacks build energy; at full energy, the next attack becomes an ultimate attack with increased damage. The shared game state allows multiple devices to participate in the same encounter and see updates in real time.

## Project Structure

- `App.tsx` — main interface and game-state orchestration
- `components/OfficeCanvas.tsx` — arena and character rendering
- `services/firebase.ts` — real-time synchronization and shared game state
- `constants.ts` — gameplay configuration
- `game-hud-staff-icons` — source gallery for the custom role icons

## Administrative Reset

Press `Shift + Alt + C` in the game to clear the shared players and game state. This should be limited to event administrators because it affects all connected players.
