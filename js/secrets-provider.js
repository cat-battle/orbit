/* Orbit — Secrets Provider */
/* Loads credentials from secrets.json at startup. Never persists to localStorage. */
const SecretsProvider = {
  _secrets: {},

  async init() {
    try {
      const resp = await fetch('secrets.json');
      if (resp.ok) {
        this._secrets = await resp.json();
        console.log('Orbit: secrets.json loaded (' + Object.keys(this._secrets).length + ' keys)');
      }
    } catch { /* No secrets file, that's fine */ }
  },

  get(key) {
    return this._secrets[key] || null;
  },

  has(key) {
    return key in this._secrets;
  },

  // List available keys (not values) for debug
  keys() {
    return Object.keys(this._secrets);
  }
};

window.SecretsProvider = SecretsProvider;
