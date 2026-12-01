/* Orbit — Main Application */
const Orbit = {
  grid: null,
  locked: false,

  async init() {
    // Initialize subsystems
    await SecretsProvider.init();
    await ThemeManager.init();

    // Initialize grid
    this.grid = GridStack.init({
      column: 12,
      cellHeight: 80,
      margin: 6,
      animate: true,
      float: true,
      removable: false,
      disableOneColumnMode: true,
      handle: '.widget-header'
    });

    // Grid events
    this.grid.on('change', () => this.saveLayout());
    this.grid.on('resizestop', (event, el) => {
      const instanceId = el.getAttribute('data-instance-id');
      if (instanceId) WidgetManager.resizeInstance(instanceId);
    });

    // Load saved layout or defaults
    const savedLayout = OrbitStorage.getLayout();
    if (savedLayout && savedLayout.length > 0) {
      this.loadLayout(savedLayout);
    } else {
      this.loadDefaultLayout();
    }

    // Lock state
    this.locked = OrbitStorage.isLocked();
    this.updateLockState();

    // Wire up header buttons
    this.bindUI();
  },

  bindUI() {
    // Add widget button
    document.getElementById('btn-add-widget').onclick = () => this.ui.openWidgetPicker();

    // Lock button
    document.getElementById('btn-lock').onclick = () => this.toggleLock();

    // Theme dropdown toggle
    const themeBtn = document.getElementById('btn-theme');
    const themeDropdown = document.getElementById('theme-dropdown');
    themeBtn.onclick = (e) => {
      e.stopPropagation();
      themeDropdown.classList.toggle('hidden');
    };
    document.addEventListener('click', () => themeDropdown.classList.add('hidden'));
    themeDropdown.onclick = (e) => e.stopPropagation();

    // Reset button
    document.getElementById('btn-reset').onclick = () => {
      if (confirm('Reset layout to defaults? This will remove all widgets and restore the default layout.')) {
        OrbitStorage.clearAll();
        WidgetManager.destroyAll();
        this.grid.removeAll();
        ThemeManager.apply('midnight');
        this.loadDefaultLayout();
      }
    };
  },

  loadDefaultLayout() {
    const defaults = [
      { widgetId: 'clock', x: 0, y: 0, w: 3, h: 4 },
      { widgetId: 'weather', x: 3, y: 0, w: 4, h: 4 },
      { widgetId: 'stocks', x: 7, y: 0, w: 5, h: 4 }
    ];
    for (const item of defaults) {
      this.addWidget(item.widgetId, item);
    }
  },

  addWidget(widgetId, options = {}) {
    const def = WidgetManager.registry[widgetId];
    if (!def) return;

    const instanceId = options.instanceId || (widgetId + '_' + Date.now());
    const size = def.defaultSize || { w: 3, h: 3 };
    const minSize = def.minSize || { w: 2, h: 2 };

    const gridItem = this.grid.addWidget({
      x: options.x,
      y: options.y,
      w: options.w || size.w,
      h: options.h || size.h,
      minW: minSize.w,
      minH: minSize.h,
      content: '<div class="grid-stack-item-content"></div>',
      id: instanceId
    });

    gridItem.setAttribute('data-instance-id', instanceId);
    gridItem.setAttribute('data-widget-id', widgetId);

    WidgetManager.createInstance(widgetId, gridItem, instanceId);
    return instanceId;
  },

  saveLayout() {
    const items = this.grid.getGridItems();
    const layout = items.map(el => {
      const node = el.gridstackNode;
      return {
        widgetId: el.getAttribute('data-widget-id'),
        instanceId: el.getAttribute('data-instance-id'),
        x: node.x,
        y: node.y,
        w: node.w,
        h: node.h
      };
    });
    OrbitStorage.setLayout(layout);
  },

  loadLayout(layout) {
    for (const item of layout) {
      this.addWidget(item.widgetId, {
        instanceId: item.instanceId,
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h
      });
    }
  },

  toggleLock() {
    this.locked = !this.locked;
    OrbitStorage.setLocked(this.locked);
    this.updateLockState();
  },

  updateLockState() {
    document.getElementById('lock-icon').textContent = this.locked ? '🔒' : '🔓';
    document.body.classList.toggle('layout-locked', this.locked);
    if (this.locked) {
      this.grid.disable();
    } else {
      this.grid.enable();
    }
  },

  // UI helpers
  ui: {
    openWidgetPicker() {
      const catalog = document.getElementById('widget-catalog');
      catalog.innerHTML = '';
      for (const def of WidgetManager.getRegistered()) {
        const item = document.createElement('div');
        item.className = 'catalog-item';
        item.innerHTML =
          '<div class="catalog-icon">' + (def.icon || '📦') + '</div>' +
          '<div class="catalog-info">' +
            '<h3>' + def.title + '</h3>' +
            '<p>' + (def.description || '') + '</p>' +
          '</div>';
        item.onclick = () => {
          Orbit.addWidget(def.id);
          Orbit.saveLayout();
          Orbit.ui.closeWidgetPicker();
        };
        catalog.appendChild(item);
      }
      document.getElementById('widget-picker').classList.remove('hidden');
    },

    closeWidgetPicker() {
      document.getElementById('widget-picker').classList.add('hidden');
    }
  }
};

window.Orbit = Orbit;

// Boot
document.addEventListener('DOMContentLoaded', () => Orbit.init());
