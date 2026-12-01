/* Orbit — Storage Manager */
const OrbitStorage = {
  PREFIX: 'orbit_',

  get(key, defaultVal = null) {
    try {
      const raw = localStorage.getItem(this.PREFIX + key);
      return raw ? JSON.parse(raw) : defaultVal;
    } catch { return defaultVal; }
  },

  set(key, value) {
    try { localStorage.setItem(this.PREFIX + key, JSON.stringify(value)); }
    catch (e) { console.warn('Orbit: storage write failed', e); }
  },

  remove(key) {
    localStorage.removeItem(this.PREFIX + key);
  },

  getTheme() { return this.get('theme', 'midnight'); },
  setTheme(id) { this.set('theme', id); },

  getLayout() { return this.get('layout', null); },
  setLayout(layout) { this.set('layout', layout); },

  getWidgetConfig(widgetId, instanceId) {
    return this.get('widget_' + widgetId + '_' + instanceId, {});
  },
  setWidgetConfig(widgetId, instanceId, config) {
    this.set('widget_' + widgetId + '_' + instanceId, config);
  },

  isLocked() { return this.get('locked', false); },
  setLocked(val) { this.set('locked', val); },

  clearAll() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(this.PREFIX))
      .forEach(k => localStorage.removeItem(k));
  }
};

window.OrbitStorage = OrbitStorage;
