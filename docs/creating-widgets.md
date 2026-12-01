# Creating Widgets

Orbit uses a simple plugin system for widgets. Each widget is a self-contained JavaScript file that registers itself with the `WidgetManager`.

## Quick Start

Create a new directory under `widgets/` and add a `widget.js` file:

```
widgets/
  my-widget/
    widget.js
```

Then add a `<script>` tag in `index.html`:

```html
<script src="widgets/my-widget/widget.js"></script>
```

## Widget Registration

Register your widget by calling `WidgetManager.register()`:

```javascript
WidgetManager.register('my-widget', {
  // Required
  title: 'My Widget',              // Display name
  icon: '🔮',                      // Emoji icon for the picker and header
  description: 'Does cool things', // Shown in the widget picker
  defaultSize: { w: 3, h: 3 },    // Grid columns × rows (12-column grid)
  init(container, config, instanceId) {
    // Called when widget is created
    // `container` — DOM element to render into
    // `config` — merged default + saved configuration
    // `instanceId` — unique instance identifier
  },

  // Optional
  minSize: { w: 2, h: 2 },        // Minimum resize dimensions
  maxSize: { w: 6, h: 6 },        // Maximum resize dimensions
  defaultConfig: {                 // Default configuration values
    apiKey: '',
    refreshInterval: 60
  },
  destroy(container, instanceId) {
    // Called when widget is removed — clean up intervals, listeners, etc.
  },
  onResize(container, width, height, instanceId) {
    // Called after the widget is resized
  },
  getConfig(container, config, instanceId, onSave) {
    // Called when user clicks the ⚙ settings button
    // Use prompt/confirm or build a UI, then call onSave(newConfig)
    const val = prompt('Enter value:', config.apiKey);
    if (val !== null) onSave({ apiKey: val });
  }
});
```

## Lifecycle

1. **Registration** — `WidgetManager.register()` is called when the script loads
2. **Initialization** — `init()` is called when the widget is added to the grid
3. **Resize** — `onResize()` is called after the grid item is resized (if defined)
4. **Configuration** — `getConfig()` is called when the user clicks settings (if defined)
5. **Destruction** — `destroy()` is called when the widget is removed

## The Container

The `container` parameter is a `<div class="widget-body">` element. You own everything inside it. Render your widget's HTML here:

```javascript
init(container, config, instanceId) {
  container.innerHTML = \`
    <div class="my-widget" id="my-widget-\${instanceId}">
      <h3>Hello from My Widget</h3>
      <p>Config value: \${config.someValue}</p>
    </div>
    <style>
      .my-widget h3 { color: var(--accent); }
      .my-widget p { color: var(--text-secondary); }
    </style>
  \`;
}
```

## Styling

Use Orbit's CSS custom properties for consistent theming:

| Property | Usage |
|----------|-------|
| `--bg-primary` | Page background |
| `--bg-secondary` | Card/panel background |
| `--bg-tertiary` | Elevated/hover backgrounds |
| `--bg-card` | Widget card background |
| `--border-primary` | Visible borders |
| `--border-subtle` | Subtle separators |
| `--text-primary` | Main text |
| `--text-secondary` | Secondary text |
| `--text-muted` | Dimmed/disabled text |
| `--accent` | Primary accent color |
| `--accent-hover` | Accent on hover |
| `--accent-muted` | Accent background (semi-transparent) |
| `--success` | Green / positive |
| `--warning` | Yellow / caution |
| `--danger` | Red / negative |
| `--font-family` | UI font |
| `--font-mono` | Monospace font |
| `--radius` | Border radius (large) |
| `--radius-sm` | Border radius (small) |

**Always use these variables** so your widget automatically adapts to any theme.

## Configuration & Persistence

Widget configuration is automatically saved to `localStorage` via `OrbitStorage`. When a widget is initialized, it receives the merged config (`defaultConfig` + saved values).

To update config from within your widget:

```javascript
WidgetManager.updateConfig(instanceId, { newKey: 'newValue' });
```

## Intervals & Cleanup

If your widget uses `setInterval`, `setTimeout`, or event listeners, **always clean them up** in `destroy()`:

```javascript
init(container, config, instanceId) {
  this._intervals = this._intervals || {};
  this._intervals[instanceId] = setInterval(() => {
    // update logic
  }, 5000);
},

destroy(container, instanceId) {
  if (this._intervals?.[instanceId]) {
    clearInterval(this._intervals[instanceId]);
    delete this._intervals[instanceId];
  }
}
```

## Secrets & Credentials

If your widget needs API keys or tokens, use the `SecretsProvider` for secure credential loading:

```javascript
init(container, config, instanceId) {
    // SecretsProvider (from secrets.json) takes priority over localStorage
    const apiKey = SecretsProvider.get('my_widget_api_key') || config.apiKey;
    
    if (!apiKey) {
        container.innerHTML = 'Configure your API key in secrets.json or widget settings (⚙)';
        return;
    }
}
```

See [Secrets Provider](secrets-provider.md) for the full guide on credential management.

## Fetching Data

For widgets that call external APIs:

1. **Handle errors gracefully** — show a friendly message, not a blank widget
2. **Cache results** — don't hit the API on every render
3. **Respect rate limits** — use reasonable refresh intervals
4. **Handle CORS** — some APIs won't work from a browser. Show demo data as a fallback.

```javascript
async _fetchData(container, config, instanceId) {
  const el = document.getElementById('my-widget-' + instanceId);
  try {
    const resp = await fetch('https://api.example.com/data');
    const data = await resp.json();
    el.innerHTML = renderData(data);
  } catch (err) {
    el.innerHTML = '<div style="color:var(--danger)">Failed to load</div>';
  }
}
```

## Multiple Instances

Users can add multiple instances of the same widget (e.g., two weather widgets for different cities). The `instanceId` parameter ensures each instance is independent. Always use it to namespace DOM ids and stored intervals:

```javascript
// ✅ Good — unique per instance
document.getElementById('my-widget-' + instanceId);

// ❌ Bad — collides between instances
document.getElementById('my-widget');
```

## Full Example

See `widgets/clock/widget.js` for a clean, well-documented example covering all lifecycle methods.

## Grid Sizing Reference

Orbit uses a 12-column grid. Each row is 80px tall. Common widget sizes:

| Size | Columns × Rows | Good For |
|------|----------------|----------|
| Small | 2×2 | Simple metrics, single values |
| Medium | 3×3 | Charts, lists, clocks |
| Wide | 5×3 | Tables, multi-column data |
| Large | 4×4 | Detailed views, calendars |
| Full Width | 12×4 | Dashboards within dashboards |
