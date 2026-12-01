# Creating Themes

Orbit themes are JSON files that map CSS custom properties to color values. Creating a new theme is as simple as writing a JSON file.

## Quick Start

1. Create a new `.json` file in the `themes/` directory
2. Add an entry to `themes/themes.json`
3. Reload the dashboard — your theme appears in the picker

## Theme File Format

```json
{
  "name": "My Theme",
  "swatch": "#1a1a2e",
  "vars": {
    "--bg-primary": "#1a1a2e",
    "--bg-secondary": "#222240",
    "--bg-tertiary": "#2d2d4a",
    "--bg-card": "#222240",
    "--bg-card-hover": "#282850",
    "--border-primary": "#3a3a5e",
    "--border-subtle": "#2d2d4a",
    "--text-primary": "#e8e8ff",
    "--text-secondary": "#a0a0cc",
    "--text-muted": "#606088",
    "--accent": "#7c6ff7",
    "--accent-hover": "#9b8fff",
    "--accent-muted": "rgba(124,111,247,0.15)",
    "--success": "#4ade80",
    "--warning": "#fbbf24",
    "--danger": "#f87171",
    "--shadow": "rgba(0,0,0,0.4)"
  }
}
```

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Display name in the theme picker |
| `swatch` | string | CSS color for the preview circle in the picker |
| `vars` | object | CSS custom property → value mappings |

## Required CSS Variables

Every theme must define all of these variables:

### Backgrounds
| Variable | Usage |
|----------|-------|
| `--bg-primary` | Main page background |
| `--bg-secondary` | Header, panels, card backgrounds |
| `--bg-tertiary` | Elevated surfaces, hover states |
| `--bg-card` | Widget card background |
| `--bg-card-hover` | Widget card on hover |

### Borders
| Variable | Usage |
|----------|-------|
| `--border-primary` | Visible borders (cards, inputs) |
| `--border-subtle` | Subtle separators within cards |

### Text
| Variable | Usage |
|----------|-------|
| `--text-primary` | Main readable text |
| `--text-secondary` | Secondary/supporting text |
| `--text-muted` | Disabled, timestamps, hints |

### Accent & Status
| Variable | Usage |
|----------|-------|
| `--accent` | Primary accent (links, highlights, focus) |
| `--accent-hover` | Accent hover state |
| `--accent-muted` | Semi-transparent accent (backgrounds, badges) |
| `--success` | Positive/green indicators |
| `--warning` | Caution/yellow indicators |
| `--danger` | Error/red indicators |
| `--shadow` | Box shadow color (use rgba for transparency) |

## Registering Your Theme

Add your theme to `themes/themes.json`:

```json
[
  {
    "id": "my-theme",
    "file": "my-theme.json"
  }
]
```

The `id` must be unique and is used internally for storage. The `file` is relative to the `themes/` directory.

## Tips

### Contrast
Ensure `--text-primary` has at least 4.5:1 contrast ratio against `--bg-primary` for readability.

### Accent Muted
Use an rgba version of your accent color at ~15% opacity for `--accent-muted`. This is used for subtle highlighted backgrounds.

### Testing
Switch to your theme and check:
- All text is readable
- Borders are visible but not harsh
- Accent color stands out from backgrounds
- Status colors (success/warning/danger) are distinguishable
- Hover states are noticeable

### Export Existing Theme
In the browser console, run:
```javascript
ThemeManager.exportCurrent()
```
This outputs the current theme as JSON — useful as a starting point for modifications.

## Built-in Themes

Orbit ships with 7 built-in themes:

| Theme | Vibe |
|-------|------|
| **Midnight** | GitHub dark — neutral blues and grays |
| **Dracula** | Purple-accented dark theme |
| **Nord** | Cool blue-gray Scandinavian palette |
| **Solarized Dark** | Ethan Schoonover's precision-engineered palette |
| **Cyberpunk** | Neon magenta on deep indigo |
| **Monokai** | The classic editor theme |
| **Gruvbox Dark** | Warm retro feel with earthy tones |

## Schema

See `themes/theme-schema.json` for the formal JSON Schema definition.
