/* Orbit — Theme Manager */
const ThemeManager = {
  themes: {},
  currentTheme: null,

  async init() {
    // Register built-in themes
    this.register('midnight', {
      name: 'Midnight',
      swatch: '#0d1117',
      vars: {
        '--bg-primary': '#0d1117',
        '--bg-secondary': '#161b22',
        '--bg-tertiary': '#21262d',
        '--bg-card': '#161b22',
        '--bg-card-hover': '#1c2129',
        '--border-primary': '#30363d',
        '--border-subtle': '#21262d',
        '--text-primary': '#e6edf3',
        '--text-secondary': '#8b949e',
        '--text-muted': '#484f58',
        '--accent': '#58a6ff',
        '--accent-hover': '#79c0ff',
        '--accent-muted': 'rgba(56,139,253,0.15)',
        '--success': '#3fb950',
        '--warning': '#d29922',
        '--danger': '#f85149',
        '--shadow': 'rgba(0,0,0,0.3)'
      }
    });

    this.register('dracula', {
      name: 'Dracula',
      swatch: '#282a36',
      vars: {
        '--bg-primary': '#282a36',
        '--bg-secondary': '#2d2f3d',
        '--bg-tertiary': '#343746',
        '--bg-card': '#2d2f3d',
        '--bg-card-hover': '#323545',
        '--border-primary': '#44475a',
        '--border-subtle': '#383a4a',
        '--text-primary': '#f8f8f2',
        '--text-secondary': '#bfbfbf',
        '--text-muted': '#6272a4',
        '--accent': '#bd93f9',
        '--accent-hover': '#d4b3ff',
        '--accent-muted': 'rgba(189,147,249,0.15)',
        '--success': '#50fa7b',
        '--warning': '#f1fa8c',
        '--danger': '#ff5555',
        '--shadow': 'rgba(0,0,0,0.4)'
      }
    });

    this.register('nord', {
      name: 'Nord',
      swatch: '#2e3440',
      vars: {
        '--bg-primary': '#2e3440',
        '--bg-secondary': '#3b4252',
        '--bg-tertiary': '#434c5e',
        '--bg-card': '#3b4252',
        '--bg-card-hover': '#414d60',
        '--border-primary': '#4c566a',
        '--border-subtle': '#434c5e',
        '--text-primary': '#eceff4',
        '--text-secondary': '#d8dee9',
        '--text-muted': '#7b88a1',
        '--accent': '#88c0d0',
        '--accent-hover': '#8fbcbb',
        '--accent-muted': 'rgba(136,192,208,0.15)',
        '--success': '#a3be8c',
        '--warning': '#ebcb8b',
        '--danger': '#bf616a',
        '--shadow': 'rgba(0,0,0,0.35)'
      }
    });

    this.register('solarized', {
      name: 'Solarized Dark',
      swatch: '#002b36',
      vars: {
        '--bg-primary': '#002b36',
        '--bg-secondary': '#073642',
        '--bg-tertiary': '#0a3f4e',
        '--bg-card': '#073642',
        '--bg-card-hover': '#094451',
        '--border-primary': '#2a5c6b',
        '--border-subtle': '#1a4a59',
        '--text-primary': '#fdf6e3',
        '--text-secondary': '#93a1a1',
        '--text-muted': '#586e75',
        '--accent': '#268bd2',
        '--accent-hover': '#2aa0f0',
        '--accent-muted': 'rgba(38,139,210,0.15)',
        '--success': '#859900',
        '--warning': '#b58900',
        '--danger': '#dc322f',
        '--shadow': 'rgba(0,0,0,0.4)'
      }
    });

    this.register('cyberpunk', {
      name: 'Cyberpunk',
      swatch: '#0a0a1a',
      vars: {
        '--bg-primary': '#0a0a1a',
        '--bg-secondary': '#111128',
        '--bg-tertiary': '#1a1a35',
        '--bg-card': '#111128',
        '--bg-card-hover': '#16163a',
        '--border-primary': '#2a2a55',
        '--border-subtle': '#1f1f40',
        '--text-primary': '#e0e0ff',
        '--text-secondary': '#a0a0cc',
        '--text-muted': '#5a5a88',
        '--accent': '#ff00ff',
        '--accent-hover': '#ff44ff',
        '--accent-muted': 'rgba(255,0,255,0.12)',
        '--success': '#00ff88',
        '--warning': '#ffcc00',
        '--danger': '#ff3366',
        '--shadow': 'rgba(0,0,0,0.5)'
      }
    });

    this.register('monokai', {
      name: 'Monokai',
      swatch: '#272822',
      vars: {
        '--bg-primary': '#272822',
        '--bg-secondary': '#2d2e27',
        '--bg-tertiary': '#383930',
        '--bg-card': '#2d2e27',
        '--bg-card-hover': '#33342d',
        '--border-primary': '#49483e',
        '--border-subtle': '#3e3d32',
        '--text-primary': '#f8f8f2',
        '--text-secondary': '#cfcfc2',
        '--text-muted': '#75715e',
        '--accent': '#66d9ef',
        '--accent-hover': '#88e4f4',
        '--accent-muted': 'rgba(102,217,239,0.15)',
        '--success': '#a6e22e',
        '--warning': '#e6db74',
        '--danger': '#f92672',
        '--shadow': 'rgba(0,0,0,0.35)'
      }
    });

    this.register('gruvbox', {
      name: 'Gruvbox Dark',
      swatch: '#282828',
      vars: {
        '--bg-primary': '#282828',
        '--bg-secondary': '#32302f',
        '--bg-tertiary': '#3c3836',
        '--bg-card': '#32302f',
        '--bg-card-hover': '#3c3836',
        '--border-primary': '#504945',
        '--border-subtle': '#3c3836',
        '--text-primary': '#ebdbb2',
        '--text-secondary': '#bdae93',
        '--text-muted': '#7c6f64',
        '--accent': '#83a598',
        '--accent-hover': '#8ec07c',
        '--accent-muted': 'rgba(131,165,152,0.15)',
        '--success': '#b8bb26',
        '--warning': '#fabd2f',
        '--danger': '#fb4934',
        '--shadow': 'rgba(0,0,0,0.35)'
      }
    });

    this.register('command', {
      name: 'Command',
      swatch: '#0a0e12',
      vars: {
        '--bg-primary': '#0a0e12',
        '--bg-secondary': '#0f1419',
        '--bg-tertiary': '#151c24',
        '--bg-card': '#0f1419',
        '--bg-card-hover': '#111920',
        '--border-primary': '#1a2832',
        '--border-subtle': '#1e2d3a',
        '--text-primary': '#e0e8f0',
        '--text-secondary': '#7a8a9a',
        '--text-muted': '#3a4a5a',
        '--accent': '#00d4ff',
        '--accent-hover': '#33ddff',
        '--accent-muted': 'rgba(0,212,255,0.13)',
        '--success': '#00e676',
        '--warning': '#ffb300',
        '--danger': '#ff3d57',
        '--shadow': 'rgba(0,0,0,0.5)'
      }
    });

    // Load custom themes from themes/ directory
    await this.loadCustomThemes();

    // Apply saved theme
    const saved = OrbitStorage.getTheme();
    this.apply(saved || 'midnight');

    // Build UI
    this.buildDropdown();
  },

  register(id, theme) {
    this.themes[id] = { id, ...theme };
  },

  apply(id) {
    const theme = this.themes[id];
    if (!theme) return;
    const root = document.documentElement;
    for (const [prop, val] of Object.entries(theme.vars)) {
      root.style.setProperty(prop, val);
    }
    this.currentTheme = id;
    OrbitStorage.setTheme(id);
    this.updateDropdown();
  },

  buildDropdown() {
    const container = document.getElementById('theme-dropdown');
    container.innerHTML = '';
    for (const [id, theme] of Object.entries(this.themes)) {
      const option = document.createElement('div');
      option.className = 'theme-option' + (id === this.currentTheme ? ' active' : '');
      option.dataset.theme = id;
      option.innerHTML =
        '<div class="theme-swatch" style="background:' + theme.swatch + '"></div>' +
        '<span>' + theme.name + '</span>';
      option.onclick = () => this.apply(id);
      container.appendChild(option);
    }
  },

  updateDropdown() {
    document.querySelectorAll('.theme-option').forEach(el => {
      el.classList.toggle('active', el.dataset.theme === this.currentTheme);
    });
  },

  async loadCustomThemes() {
    // Try to load themes.json manifest
    try {
      const resp = await fetch('themes/themes.json');
      if (!resp.ok) return;
      const manifest = await resp.json();
      for (const entry of manifest) {
        const themeResp = await fetch('themes/' + entry.file);
        if (themeResp.ok) {
          const theme = await themeResp.json();
          this.register(entry.id, theme);
        }
      }
    } catch { /* No custom themes, that's fine */ }
  },

  // Export current theme as JSON (for creating new themes)
  exportCurrent() {
    const theme = this.themes[this.currentTheme];
    return JSON.stringify(theme, null, 2);
  }
};

window.ThemeManager = ThemeManager;
