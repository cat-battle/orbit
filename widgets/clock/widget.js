/* Orbit Widget — Clock & Calendar */
Orbit.registerWidget = Orbit.registerWidget || function(id, def) {
  // Pre-init registration — WidgetManager picks it up
  if (window.WidgetManager) WidgetManager.register(id, def);
  else document.addEventListener('DOMContentLoaded', () => WidgetManager.register(id, def));
};

WidgetManager.register('clock', {
  title: 'Clock',
  icon: '🕐',
  description: 'Digital clock with date and calendar',
  defaultSize: { w: 3, h: 4 },
  minSize: { w: 2, h: 3 },
  defaultConfig: { timezone: '', format24: false, showSeconds: true, showCalendar: true },

  init(container, config, instanceId) {
    container.innerHTML = `
      <div class="clock-widget">
        <div class="clock-time" id="clock-time-${instanceId}"></div>
        <div class="clock-date" id="clock-date-${instanceId}"></div>
        <div class="clock-calendar" id="clock-cal-${instanceId}"></div>
      </div>
      <style>
        .clock-widget { text-align: center; display: flex; flex-direction: column; height: 100%; }
        .clock-time {
          font-family: var(--font-mono);
          font-size: 2.4em;
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: 2px;
          padding: 8px 0 2px;
        }
        .clock-date {
          font-size: 0.9em;
          color: var(--text-secondary);
          margin-bottom: 10px;
        }
        .clock-calendar {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
        }
        .cal-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 1px;
          font-size: 0.75em;
          font-family: var(--font-mono);
        }
        .cal-header { color: var(--text-muted); font-weight: 600; padding: 3px 0; }
        .cal-day {
          padding: 3px 0;
          color: var(--text-secondary);
          border-radius: 3px;
        }
        .cal-day.today {
          background: var(--accent);
          color: var(--bg-primary);
          font-weight: 700;
        }
        .cal-day.other-month { color: var(--text-muted); opacity: 0.4; }
      </style>
    `;

    const update = () => {
      const now = config.timezone
        ? new Date(new Date().toLocaleString('en-US', { timeZone: config.timezone }))
        : new Date();

      // Time
      let h = now.getHours();
      const m = String(now.getMinutes()).padStart(2, '0');
      const s = String(now.getSeconds()).padStart(2, '0');
      let ampm = '';
      if (!config.format24) {
        ampm = h >= 12 ? ' PM' : ' AM';
        h = h % 12 || 12;
      }
      const timeStr = String(h).padStart(2, '0') + ':' + m +
        (config.showSeconds ? ':' + s : '') + ampm;

      const timeEl = document.getElementById('clock-time-' + instanceId);
      if (timeEl) timeEl.textContent = timeStr;

      // Date
      const dateStr = now.toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
      });
      const dateEl = document.getElementById('clock-date-' + instanceId);
      if (dateEl) dateEl.textContent = dateStr;
    };

    // Calendar
    if (config.showCalendar) {
      const now = new Date();
      const calEl = document.getElementById('clock-cal-' + instanceId);
      if (calEl) {
        const year = now.getFullYear();
        const month = now.getMonth();
        const today = now.getDate();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrev = new Date(year, month, 0).getDate();

        let html = '<div class="cal-grid">';
        ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(d => {
          html += '<div class="cal-header">' + d + '</div>';
        });

        // Previous month fill
        for (let i = firstDay - 1; i >= 0; i--) {
          html += '<div class="cal-day other-month">' + (daysInPrev - i) + '</div>';
        }
        // Current month
        for (let d = 1; d <= daysInMonth; d++) {
          const cls = d === today ? 'cal-day today' : 'cal-day';
          html += '<div class="' + cls + '">' + d + '</div>';
        }
        // Next month fill
        const totalCells = firstDay + daysInMonth;
        const remaining = (7 - (totalCells % 7)) % 7;
        for (let d = 1; d <= remaining; d++) {
          html += '<div class="cal-day other-month">' + d + '</div>';
        }
        html += '</div>';
        calEl.innerHTML = html;
      }
    }

    update();
    this._intervals = this._intervals || {};
    this._intervals[instanceId] = setInterval(update, 1000);
  },

  destroy(container, instanceId) {
    if (this._intervals && this._intervals[instanceId]) {
      clearInterval(this._intervals[instanceId]);
      delete this._intervals[instanceId];
    }
  },

  getConfig(container, config, instanceId, onSave) {
    const tz = prompt('Timezone (blank for local, e.g. "America/New_York"):', config.timezone || '');
    if (tz !== null) {
      onSave({
        timezone: tz.trim(),
        format24: confirm('Use 24-hour format?'),
        showSeconds: config.showSeconds,
        showCalendar: config.showCalendar
      });
    }
  }
});
