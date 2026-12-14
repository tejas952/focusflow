# FocusFlow

A zero-dependency Pomodoro timer and task manager that runs entirely in the browser. Built with vanilla HTML, CSS, and JavaScript — no build step, no backend.

## Features

- 🍅 Classic 25/5/15-minute Pomodoro cycles with automatic mode switching
- ✅ Task list with add, complete, and delete actions
- 🔥 Streak tracking and daily/weekly momentum stats
- ⌨️ Keyboard shortcuts: `Space` (start/pause), `R` (reset), `N` (new task)
- 💾 All data persists in `localStorage` — nothing leaves your machine
- 🔔 Audio cue when a session ends

## Run locally

Simply open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# visit http://localhost:8000
```

## What I learned

- Managing timer state without framework re-renders
- Structuring `localStorage` state with safe parsing and date-based resets
- Keeping the UI keyboard-accessible

## License

MIT © Tejas Garad
