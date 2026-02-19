# CodeType

A MonkeyType-style typing speed game for code. Practice typing LeetCode solutions with WPM tracking, accuracy stats, and a 3-star rating system.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher

### Installation

```bash
git clone https://github.com/your-username/codetype.git
cd codetype
npm install
```

### Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview   # preview the production build locally
```

## How to Play

1. Select a language filter (**Python** / **JavaScript**) and difficulty (**Easy** / **Medium**)
2. Press **Space** to start the countdown
3. Type the code snippet as fast and accurately as you can
4. Use **Tab** for indentation, **Enter** for newlines, **Backspace** to correct
5. View your results: WPM, accuracy, error count, and star rating

## Features

- 20 LeetCode snippets (Python & JavaScript, Easy & Medium)
- Press Space → 3-2-1 countdown → type
- Live WPM, accuracy %, error count
- Syntax highlighting for pending code (keywords, strings, numbers, builtins)
- Configurable tab width (2 / 4 / 8 spaces)
- Auto-close brackets toggle
- Sound effects (synthesized via Web Audio API, toggleable)
- ☠ Sudden Death mode — one mistake ends the game
- Time limit scaled to snippet length (30–180s)
- Star rating (★★★) based on combined WPM + accuracy
- Language & difficulty filters
- Focus hygiene — visual prompt to refocus if you click away mid-game

## Project Structure

```
src/
├── App.jsx                          # Entry point
├── main.jsx                         # React DOM mount
├── data.js                          # Code snippets & constants
├── gameState.js                     # Reducer, STATUS/MODE enums, pure helpers
├── tokenizer.js                     # Lightweight syntax tokenizer (zero deps)
├── components/
│   ├── index.js                     # Barrel export
│   ├── CodeTypeRacer.jsx            # Main orchestrator (thin)
│   ├── CodeArea.jsx                 # Typing area + overlays + CodeLine
│   ├── StatsDisplay.jsx             # WPM / accuracy / errors / timer
│   ├── SettingsPanel.jsx            # Tab width, auto-bracket, sound, mode
│   └── ResultsScreen.jsx            # End screen with stars & stats
├── hooks/
│   ├── index.js                     # Barrel export
│   ├── useGame.js                   # useGameTimer, useCountdown, useCursorBlink, useSpaceToStart
│   └── useSound.js                  # Web Audio API synthesized sounds
└── styles/
    └── CodeTypeRacer.css            # All styles (no inline CSS)
```

## Architecture Decisions

### State Management: `useReducer`
All game state lives in a single reducer (`gameState.js`). State transitions are atomic — `RESET` returns the full initial state in one dispatch, eliminating the "forgot to reset a variable" bug class.

Actions: `START_COUNTDOWN` → `COUNTDOWN_TICK` → `START_RUNNING` → `TYPE` / `BACKSPACE` / `TICK` → `DONE` / `TIMEOUT` → `RESET`

### Custom Hooks
Each side-effect concern is isolated:
- `useGameTimer` — 100ms interval, dispatches `TICK` / `TIMEOUT`
- `useCountdown` — 700ms steps, dispatches `COUNTDOWN_TICK` / `START_RUNNING`
- `useCursorBlink` — 530ms toggle, returns boolean
- `useSpaceToStart` — window keydown listener, dispatches `START_COUNTDOWN`

### Performance
- `CodeLine` is wrapped in `React.memo` — only lines near the cursor re-render
- `lineStarts` array is memoized with `useMemo` to avoid O(n) recomputation per keystroke
- CSS has `font-variant-ligatures: none` to prevent `<=`, `==`, `!=` from rendering as ligatures

### CSS
All styles live in `CodeTypeRacer.css` with `ct-` namespaced classes. No inline `<style>` tags, no CSS-in-JS runtime cost.
