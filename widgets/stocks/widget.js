/* Orbit Widget — Stocks */
WidgetManager.register('stocks', {
  title: 'Stocks',
  icon: '📈',
  description: 'Stock ticker with price tracking',
  defaultSize: { w: 5, h: 4 },
  minSize: { w: 3, h: 3 },
  defaultConfig: {
    symbols: ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'TSLA'],
    refreshMinutes: 15
  },

  init(container, config, instanceId) {
    container.innerHTML = `
      <div class="stocks-widget" id="stocks-${instanceId}">
        <div class="stocks-loading">Loading stocks...</div>
      </div>
      <style>
        .stocks-widget { height: 100%; overflow: auto; }
        .stocks-loading, .stocks-error {
          color: var(--text-muted); text-align: center; padding: 20px; font-size: 0.85em;
        }
        .stocks-error { color: var(--danger); }
        .stocks-table { width: 100%; border-collapse: collapse; }
        .stocks-table th {
          text-align: left;
          font-size: 0.7em;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          padding: 4px 8px 8px;
          border-bottom: 1px solid var(--border-subtle);
        }
        .stocks-table th:last-child,
        .stocks-table td:last-child { text-align: right; }
        .stocks-table th:nth-child(2),
        .stocks-table td:nth-child(2) { text-align: right; }
        .stocks-table td {
          padding: 8px;
          font-size: 0.85em;
          border-bottom: 1px solid var(--border-subtle);
          transition: background 0.1s;
        }
        .stocks-table tr:hover td { background: var(--bg-tertiary); }
        .stock-symbol {
          font-weight: 700;
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 0.9em;
        }
        .stock-name {
          font-size: 0.72em;
          color: var(--text-muted);
          display: block;
          max-width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .stock-price {
          font-family: var(--font-mono);
          color: var(--text-primary);
          font-weight: 600;
        }
        .stock-change {
          font-family: var(--font-mono);
          font-weight: 600;
          font-size: 0.85em;
          padding: 2px 6px;
          border-radius: 3px;
        }
        .stock-up { color: var(--success); background: rgba(63,185,80,0.1); }
        .stock-down { color: var(--danger); background: rgba(248,81,73,0.1); }
        .stock-flat { color: var(--text-muted); }
        .stocks-updated {
          font-size: 0.68em;
          color: var(--text-muted);
          text-align: right;
          padding: 6px 8px 0;
        }
        .stocks-note {
          font-size: 0.68em;
          color: var(--text-muted);
          text-align: center;
          padding: 8px;
          font-style: italic;
        }
      </style>
    `;

    this._fetchStocks(container, config, instanceId);
    this._intervals = this._intervals || {};
    this._intervals[instanceId] = setInterval(
      () => this._fetchStocks(container, config, instanceId),
      (config.refreshMinutes || 15) * 60 * 1000
    );
  },

  async _fetchStocks(container, config, instanceId) {
    const el = document.getElementById('stocks-' + instanceId);
    if (!el) return;

    try {
      // Use Yahoo Finance v8 API (no key needed, CORS-friendly via query endpoint)
      const symbols = config.symbols || ['AAPL', 'MSFT', 'GOOGL'];
      const url = 'https://query1.finance.yahoo.com/v7/finance/quote?symbols=' +
        symbols.join(',') + '&fields=symbol,shortName,regularMarketPrice,regularMarketChange,regularMarketChangePercent';

      const resp = await fetch(url);

      if (!resp.ok) {
        // Yahoo CORS might block — show demo data
        this._showDemoData(el, symbols);
        return;
      }

      const data = await resp.json();
      const quotes = data.quoteResponse.result;

      if (!quotes || quotes.length === 0) {
        this._showDemoData(el, symbols);
        return;
      }

      let html = '<table class="stocks-table"><thead><tr>' +
        '<th>Symbol</th><th>Price</th><th>Change</th>' +
        '</tr></thead><tbody>';

      for (const q of quotes) {
        const price = q.regularMarketPrice?.toFixed(2) || '—';
        const change = q.regularMarketChange || 0;
        const changePct = q.regularMarketChangePercent || 0;
        const cls = change > 0 ? 'stock-up' : change < 0 ? 'stock-down' : 'stock-flat';
        const arrow = change > 0 ? '▲' : change < 0 ? '▼' : '—';
        const sign = change > 0 ? '+' : '';

        html += '<tr>' +
          '<td><span class="stock-symbol">' + q.symbol + '</span>' +
          '<span class="stock-name">' + (q.shortName || '') + '</span></td>' +
          '<td class="stock-price">$' + price + '</td>' +
          '<td><span class="stock-change ' + cls + '">' +
            arrow + ' ' + sign + change.toFixed(2) + ' (' + sign + changePct.toFixed(2) + '%)' +
          '</span></td></tr>';
      }
      html += '</tbody></table>';
      html += '<div class="stocks-updated">Updated: ' + new Date().toLocaleTimeString() + '</div>';
      el.innerHTML = html;

    } catch (err) {
      // Likely CORS — show demo data with note
      this._showDemoData(el, config.symbols || ['AAPL', 'MSFT', 'GOOGL']);
    }
  },

  _showDemoData(el, symbols) {
    // Demo/simulated data when API is unavailable
    const demos = {
      AAPL: { name: 'Apple Inc.', price: 237.45, change: 2.31, pct: 0.98 },
      MSFT: { name: 'Microsoft Corp.', price: 432.18, change: -1.54, pct: -0.36 },
      GOOGL: { name: 'Alphabet Inc.', price: 178.92, change: 3.67, pct: 2.09 },
      AMZN: { name: 'Amazon.com Inc.', price: 207.34, change: 0.89, pct: 0.43 },
      NVDA: { name: 'NVIDIA Corp.', price: 141.56, change: 5.23, pct: 3.83 },
      TSLA: { name: 'Tesla Inc.', price: 345.16, change: -4.21, pct: -1.20 },
      META: { name: 'Meta Platforms', price: 591.33, change: 2.87, pct: 0.49 },
      AMD: { name: 'Advanced Micro Devices', price: 138.42, change: -0.73, pct: -0.52 }
    };

    let html = '<table class="stocks-table"><thead><tr>' +
      '<th>Symbol</th><th>Price</th><th>Change</th>' +
      '</tr></thead><tbody>';

    for (const sym of symbols) {
      const d = demos[sym] || { name: sym, price: 100 + Math.random() * 200, change: (Math.random() - 0.5) * 10, pct: (Math.random() - 0.5) * 5 };
      const cls = d.change > 0 ? 'stock-up' : d.change < 0 ? 'stock-down' : 'stock-flat';
      const arrow = d.change > 0 ? '▲' : d.change < 0 ? '▼' : '—';
      const sign = d.change > 0 ? '+' : '';

      html += '<tr>' +
        '<td><span class="stock-symbol">' + sym + '</span>' +
        '<span class="stock-name">' + d.name + '</span></td>' +
        '<td class="stock-price">$' + d.price.toFixed(2) + '</td>' +
        '<td><span class="stock-change ' + cls + '">' +
          arrow + ' ' + sign + d.change.toFixed(2) + ' (' + sign + d.pct.toFixed(2) + '%)' +
        '</span></td></tr>';
    }
    html += '</tbody></table>';
    html += '<div class="stocks-note">⚠️ Demo data — configure API or deploy to bypass CORS</div>';
    el.innerHTML = html;
  },

  destroy(container, instanceId) {
    if (this._intervals && this._intervals[instanceId]) {
      clearInterval(this._intervals[instanceId]);
      delete this._intervals[instanceId];
    }
  },

  getConfig(container, config, instanceId, onSave) {
    const syms = prompt(
      'Stock symbols (comma separated):',
      (config.symbols || []).join(', ')
    );
    if (syms !== null && syms.trim()) {
      onSave({
        symbols: syms.split(',').map(s => s.trim().toUpperCase()).filter(Boolean)
      });
    }
  }
});
