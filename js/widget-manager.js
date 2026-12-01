/* Orbit — Widget Manager */
const WidgetManager = {
  registry: {},
  instances: {},
  instanceCounter: 0,

  /**
   * Register a widget type.
   *
   * @param {string} id - Unique widget identifier (e.g., 'clock', 'weather')
   * @param {object} definition - Widget definition object:
   *   @param {string} definition.title - Display name
   *   @param {string} definition.icon - Emoji or icon string
   *   @param {string} definition.description - Short description
   *   @param {object} definition.defaultSize - { w: columns, h: rows }
   *   @param {object} [definition.minSize] - { w: min_cols, h: min_rows }
   *   @param {object} [definition.maxSize] - { w: max_cols, h: max_rows }
   *   @param {function} definition.init - (container, config, instanceId) => void
   *   @param {function} [definition.destroy] - (container, instanceId) => void
   *   @param {function} [definition.onResize] - (container, width, height, instanceId) => void
   *   @param {function} [definition.getConfig] - (instanceId) => configHTML string for settings panel
   *   @param {object} [definition.defaultConfig] - Default configuration values
   */
  register(id, definition) {
    this.registry[id] = { id, ...definition };
  },

  getRegistered() {
    return Object.values(this.registry);
  },

  createInstance(widgetId, gridWidget, instanceId) {
    const def = this.registry[widgetId];
    if (!def) {
      console.warn('Orbit: unknown widget type:', widgetId);
      return null;
    }

    if (!instanceId) {
      instanceId = widgetId + '_' + (++this.instanceCounter);
    }

    // Build widget DOM
    const content = gridWidget.querySelector('.grid-stack-item-content') ||
                    gridWidget.firstElementChild;

    content.innerHTML = '';

    // Header
    const header = document.createElement('div');
    header.className = 'widget-header';
    header.innerHTML =
      '<div class="widget-title">' +
        '<span>' + (def.icon || '📦') + '</span> ' + def.title +
      '</div>' +
      '<div class="widget-controls">' +
        (def.getConfig ? '<button class="widget-btn widget-settings-btn" title="Settings">⚙</button>' : '') +
        '<button class="widget-btn widget-remove-btn" title="Remove">✕</button>' +
      '</div>';

    // Body
    const body = document.createElement('div');
    body.className = 'widget-body';

    content.appendChild(header);
    content.appendChild(body);

    // Wire up controls
    const removeBtn = header.querySelector('.widget-remove-btn');
    if (removeBtn) {
      removeBtn.onclick = (e) => {
        e.stopPropagation();
        this.removeInstance(instanceId);
      };
    }

    const settingsBtn = header.querySelector('.widget-settings-btn');
    if (settingsBtn && def.getConfig) {
      settingsBtn.onclick = (e) => {
        e.stopPropagation();
        this.showSettings(instanceId);
      };
    }

    // Store instance
    const config = OrbitStorage.getWidgetConfig(widgetId, instanceId);
    const mergedConfig = { ...(def.defaultConfig || {}), ...config };

    this.instances[instanceId] = {
      id: instanceId,
      widgetId,
      gridWidget,
      container: body,
      config: mergedConfig,
      def
    };

    // Initialize
    try {
      def.init(body, mergedConfig, instanceId);
    } catch (err) {
      console.error('Orbit: widget init failed:', widgetId, err);
      body.innerHTML = '<div style="color:var(--danger);padding:10px;">Widget failed to load</div>';
    }

    return instanceId;
  },

  removeInstance(instanceId) {
    const inst = this.instances[instanceId];
    if (!inst) return;

    // Call destroy if defined
    if (inst.def.destroy) {
      try { inst.def.destroy(inst.container, instanceId); }
      catch (e) { console.warn('Orbit: widget destroy error', e); }
    }

    // Remove from grid
    if (window.Orbit && Orbit.grid) {
      Orbit.grid.removeWidget(inst.gridWidget);
    }

    delete this.instances[instanceId];
    Orbit.saveLayout();
  },

  resizeInstance(instanceId) {
    const inst = this.instances[instanceId];
    if (!inst || !inst.def.onResize) return;
    const rect = inst.container.getBoundingClientRect();
    try { inst.def.onResize(inst.container, rect.width, rect.height, instanceId); }
    catch (e) { console.warn('Orbit: widget resize error', e); }
  },

  updateConfig(instanceId, newConfig) {
    const inst = this.instances[instanceId];
    if (!inst) return;
    inst.config = { ...inst.config, ...newConfig };
    OrbitStorage.setWidgetConfig(inst.widgetId, instanceId, inst.config);
  },

  showSettings(instanceId) {
    // Simple settings via prompt for now — can be enhanced to modal
    const inst = this.instances[instanceId];
    if (!inst || !inst.def.getConfig) return;
    inst.def.getConfig(inst.container, inst.config, instanceId, (newConfig) => {
      this.updateConfig(instanceId, newConfig);
      // Re-init widget with new config
      if (inst.def.destroy) {
        try { inst.def.destroy(inst.container, instanceId); } catch {}
      }
      inst.container.innerHTML = '';
      try { inst.def.init(inst.container, inst.config, instanceId); }
      catch (e) { console.error('Orbit: widget reinit failed', e); }
    });
  },

  destroyAll() {
    for (const id of Object.keys(this.instances)) {
      const inst = this.instances[id];
      if (inst.def.destroy) {
        try { inst.def.destroy(inst.container, id); } catch {}
      }
    }
    this.instances = {};
  }
};

window.WidgetManager = WidgetManager;
