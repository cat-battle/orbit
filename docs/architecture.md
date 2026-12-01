# Architecture

## Overview

Orbit is a modular, client-side dashboard built with vanilla JavaScript. It has no build step, no framework dependencies, and runs entirely in the browser.

```
┌─────────────────────────────────────────────────┐
│                   index.html                     │
│  Loads all scripts, defines the page structure   │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────┐  ┌──────────────┐  ┌───────────┐ │
│  │  orbit.js │  │ theme-mgr.js │  │ storage.js│ │
│  │  (main)   │  │  (themes)    │  │ (persist) │ │
│  └────┬─────┘  └──────────────┘  └───────────┘ │
│       │                                          │
│  ┌────┴──────────┐                              │
│  │ widget-mgr.js │                              │
│  │  (registry)   │                              │
│  └────┬──────────┘                              │
│       │                                          │
│  ┌────┴────┬──────────┬──────────┐              │
│  │  clock  │  weather │  stocks  │  ... more    │
│  │ widget  │  widget  │  widget  │  widgets     │
│  └─────────┴──────────┴──────────┘              │
│                                                  │
│  ┌──────────────────────────────────┐           │
│  │      gridstack.js (CDN)          │           │
│  │  Handles drag, drop, resize      │           │
│  └──────────────────────────────────┘           │
└─────────────────────────────────────────────────┘
```

## Core Modules

### orbit.js — Main Application
- Initializes the grid (gridstack.js)
- Loads saved layout or defaults
- Coordinates subsystems
- Handles UI events (add widget, lock, reset)
- Saves layout on changes

### widget-manager.js — Widget Registry & Lifecycle
- Maintains a registry of available widget types
- Creates widget instances with unique IDs
- Manages widget lifecycle (init → resize → destroy)
- Handles configuration persistence

### theme-manager.js — Theme System
- Registers built-in themes (defined inline)
- Loads custom themes from `themes/` directory
- Applies themes by setting CSS custom properties on `:root`
- Builds and manages the theme picker dropdown

### storage.js — Persistence Layer
- Wraps `localStorage` with a namespaced API
- Stores: theme selection, grid layout, widget configs, lock state
- All keys prefixed with `orbit_` to avoid collisions

## Grid System

Orbit uses [gridstack.js](https://gridstackjs.com/) for the widget layout:

- **12-column grid** — responsive, familiar
- **80px row height** — balanced for content density
- **Float mode** — widgets can be placed anywhere, not just packed to top
- **Drag handle** — widget header acts as the grab handle
- **Resize handles** — bottom-right corner of each widget

Layout is serialized as an array of `{ widgetId, instanceId, x, y, w, h }` objects and saved to localStorage.

## Widget Plugin System

Widgets are self-contained JavaScript files that call `WidgetManager.register()` on load. The registration provides:

- **Metadata** — title, icon, description, sizing
- **Lifecycle hooks** — init, destroy, onResize, getConfig
- **Default config** — merged with saved user config on init

Each widget receives a container `<div>` and is responsible for its own rendering. Widgets should:
- Use CSS custom properties for theming
- Namespace DOM ids with `instanceId`
- Clean up intervals/listeners in `destroy()`

## Theme System

Themes are collections of CSS custom property values. The system supports:

1. **Built-in themes** — defined in `theme-manager.js` (always available)
2. **Custom themes** — loaded from `themes/` directory via `themes.json` manifest

Applying a theme sets all `--var` properties on `document.documentElement`, causing an instant visual update across all components and widgets.

## Data Flow

```
User Action → Orbit.js → WidgetManager → Widget Instance
                │
                ├→ GridStack (layout changes)
                ├→ OrbitStorage (persistence)
                └→ ThemeManager (theme changes)
```

## File Structure

```
orbit/
├── index.html              # Entry point
├── css/
│   └── orbit.css           # Core styles + CSS custom properties
├── js/
│   ├── orbit.js            # Main orchestrator
│   ├── theme-manager.js    # Theme loading and switching
│   ├── widget-manager.js   # Widget registration and lifecycle
│   └── storage.js          # localStorage abstraction
├── widgets/
│   ├── clock/widget.js     # Clock & calendar widget
│   ├── weather/widget.js   # Weather widget (Open-Meteo API)
│   └── stocks/widget.js    # Stock ticker widget
├── themes/
│   ├── themes.json         # Custom theme manifest
│   ├── theme-schema.json   # JSON Schema for theme files
│   └── example.json        # Example custom theme
├── docs/
│   ├── creating-widgets.md # Widget development guide
│   ├── creating-themes.md  # Theme creation guide
│   └── architecture.md     # This file
└── README.md
```

## Dependencies

| Dependency | Version | Purpose | Loaded From |
|-----------|---------|---------|-------------|
| gridstack.js | 10.x | Drag/resize grid | CDN |

That's it. One CDN dependency. Everything else is vanilla JS/CSS/HTML.

## Browser Support

Modern browsers with ES6+ support. Tested targets:
- Chrome/Edge 90+
- Firefox 90+
- Safari 14+
