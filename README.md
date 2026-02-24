# Typr

**Real-time multiplayer type racing — right in your browser.**

Typr is a sleek, peer-to-peer typing game where you race against friends, bots, or yourself. No accounts, no servers, no fees. Just fast fingers and clean code.

## Features

- **Multiplayer via WebRTC** — One player hosts the room; others join via a short room code. All game data flows directly between browsers using PeerJS. Zero server costs.
- **Solo & Bot Modes** — Practice on your own or race against AI opponents with difficulty-scaled WPM targets.
- **Three Difficulty Levels**
  - **Easy** — lowercase text, no punctuation
  - **Medium** — mixed case, moderate punctuation
  - **Hard** — full punctuation, numbers, symbols, and complex vocabulary
- **Live Leaderboard** — See real-time progress bars during the race and a ranked results screen with WPM, accuracy, time, and keystroke stats.
- **Practice / Redo** — In solo mode, replay the exact same passage to improve your time.
- **Keyboard Shortcuts** — Full keyboard-driven workflow: `Ctrl+Enter` to start, `Tab` to ready up, `R` to redo, `N` for new game, `?` for help.
- **Mobile Friendly** — Responsive layout with touch-friendly inputs and auto-focus for on-screen keyboards.
- **SEO Optimised** — Schema.org JSON-LD (`WebApplication` + `VideoGame`), Open Graph, Twitter cards, and semantic HTML.
- **Dark Theme** — Professional black aesthetic with cyan accents, glassmorphism cards, and smooth animations.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, React 19) |
| Language | TypeScript |
| State | Zustand |
| Networking | PeerJS (WebRTC) |
| Animations | Framer Motion |
| Styling | Vanilla CSS custom properties |
| Deployment | Vercel |

## Keyboard Shortcuts

| Key | Context | Action |
|-----|---------|--------|
| `Ctrl + Enter` | Lobby (host) | Start game |
| `Tab` | Lobby | Toggle ready |
| `Escape` | Any | Leave room / go home |
| `R` | Results (solo) | Redo same text |
| `N` | Results | New game |
| `?` | Any | Show shortcut help |

## Credits

Developed by **Henry Tolenaar**
