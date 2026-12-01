# 🛸 Orbit

**Overly-engineered Random dashboard for Barely In-control Things**

A modular, themeable command center dashboard with a plugin widget system. Built with vanilla JavaScript — no framework, no build step, one CDN dependency.

![Dashboard](https://img.shields.io/badge/status-alpha-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Dependencies](https://img.shields.io/badge/deps-1%20(gridstack)-brightgreen)

## Screenshots

### Midnight (default)
![Midnight Theme](docs/images/theme-midnight.png)

### Dracula
![Dracula Theme](docs/images/theme-dracula.png)

### Cyberpunk
![Cyberpunk Theme](docs/images/theme-cyberpunk.png)

### Nord
![Nord Theme](docs/images/theme-nord.png)

### Command
![Command Theme](docs/images/theme-command.png)

## Features

- **🧩 Plugin Widgets** — Drop in a JS file, register it, done. No core changes needed.
- **🎨 Theme System** — 7 built-in dark themes + create custom themes via JSON files.
- **📐 Drag & Resize** — Rearrange and resize widgets freely on a 12-column grid.
- **🔒 Lock Layout** — Lock the grid to prevent accidental changes.
- **💾 Auto-Save** — Layout, theme, and widget configs persist in localStorage.
- **📱 Responsive** — Works on desktop and tablet screens.
- **⚡ Zero Build** — Serve it from anywhere. No npm, no webpack, no nonsense.

## Quick Start

1. Clone the repo:
   ```bash
   git clone https://github.com/cat-battle/orbit.git
   cd orbit
   ```

2. Serve it (any static server works):
   ```bash
   # Python
   python3 -m http.server 3000

   # Node
   npx serve .

   # Or just open index.html through your IDE's live server
   ```

3. Open `http://localhost:3000` in your browser.

That's it. No install, no build, no config.

## Built-in Widgets

| Widget | Description |
|--------|-------------|
| 🕐 **Clock** | Digital clock with date and mini calendar. Configurable timezone and 12/24h format. |
| 🌤️ **Weather** | Current conditions and 5-day forecast via Open-Meteo (free, no API key). Configurable location. |
| 📈 **Stocks** | Stock ticker with price and change tracking. Configurable symbols. Falls back to demo data if API is unreachable. |

## Themes

Switch themes instantly from the 🎨 button in the header.

| Theme | Vibe |
|-------|------|
| **Midnight** | GitHub dark — neutral blues and grays |
| **Dracula** | Purple-accented dark classic |
| **Nord** | Cool blue-gray Scandinavian palette |
| **Solarized Dark** | Precision-engineered by Ethan Schoonover |
| **Cyberpunk** | Neon magenta on deep indigo |
| **Monokai** | The editor theme that started it all |
| **Gruvbox Dark** | Warm retro feel with earthy tones |

### Create Your Own Theme

1. Copy `themes/example.json`
2. Adjust the colors
3. Add it to `themes/themes.json`
4. Reload

See [docs/creating-themes.md](docs/creating-themes.md) for the full guide and variable reference.

## Create Your Own Widget

Widgets are self-contained JS files that register with the `WidgetManager`:

```javascript
WidgetManager.register('my-widget', {
  title: 'My Widget',
  icon: '🔮',
  description: 'Does something cool',
  defaultSize: { w: 3, h: 3 },

  init(container, config, instanceId) {
    container.innerHTML = '<h2 style="color:var(--accent)">Hello, Orbit!</h2>';
  },

  destroy(container, instanceId) {
    // Clean up intervals, listeners, etc.
  }
});
```

Then add `<script src="widgets/my-widget/widget.js"></script>` to `index.html`.

See [docs/creating-widgets.md](docs/creating-widgets.md) for the full API, lifecycle, styling guide, and examples.

## Project Structure

```
orbit/
├── index.html              # Entry point
├── css/
│   └── orbit.css           # Core styles + CSS custom properties
├── js/
│   ├── orbit.js            # Main orchestrator
│   ├── theme-manager.js    # Theme loading and switching
│   ├── widget-manager.js   # Widget registration and lifecycle
│   └── storage.js          # localStorage persistence
├── widgets/
│   ├── clock/widget.js     # Clock & calendar
│   ├── weather/widget.js   # Weather (Open-Meteo)
│   └── stocks/widget.js    # Stock ticker
├── themes/
│   ├── themes.json         # Custom theme manifest
│   ├── theme-schema.json   # JSON Schema for themes
│   └── example.json        # Example custom theme
├── docs/
│   ├── creating-widgets.md # Widget dev guide
│   ├── creating-themes.md  # Theme creation guide
│   └── architecture.md     # System architecture
└── README.md
```

## Architecture

- **orbit.js** — Initializes the grid, coordinates subsystems, handles UI
- **widget-manager.js** — Widget registry, lifecycle management, instance tracking
- **theme-manager.js** — Theme registry, CSS variable application, theme picker
- **storage.js** — Namespaced localStorage wrapper
- **gridstack.js** (CDN) — Drag and resize grid library

Widgets communicate through the `WidgetManager` API. Themes work through CSS custom properties. Layout is serialized to localStorage. Everything is decoupled.

See [docs/architecture.md](docs/architecture.md) for the full architectural overview.

## Widget Ideas

Some widgets you might want to build:

- 📝 **Notes / Todo** — Quick notes or task list
- 📊 **System Monitor** — CPU, memory, disk usage
- 📰 **RSS Feed** — Headlines from your favorite sources
- 🎵 **Now Playing** — Current Spotify/music track
- 📅 **Calendar** — Upcoming events from Google/Outlook
- ⏱️ **Pomodoro Timer** — Focus timer with break reminders
- 🔗 **Quick Links** — Bookmarks grid
- 💬 **Chat / Messages** — Recent messages from a service
- 🏗️ **CI/CD Status** — Build pipeline status from GitHub Actions
- 📈 **Crypto** — Cryptocurrency price tracker

## Dependencies

| Package | Purpose | License |
|---------|---------|---------|
| [gridstack.js](https://gridstackjs.com/) | Drag/resize grid | MIT |

## License

MIT

