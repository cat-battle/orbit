/* Orbit Widget — Jira */
WidgetManager.register('jira', {
  title: 'Jira',
  icon: '🎫',
  description: 'Jira issues and tasks',
  defaultSize: { w: 5, h: 4 },
  minSize: { w: 3, h: 3 },
  defaultConfig: {
    baseUrl: '',
    authToken: '',
    username: '',
    authType: 'cloud',
    jql: 'assignee = currentUser() AND resolution = Unresolved ORDER BY priority DESC, updated DESC',
    maxResults: 15,
    refreshMinutes: 5
  },

  init(container, config, instanceId) {
    container.innerHTML = `
      <div class="jira-widget" id="jira-${instanceId}">
        <div class="jira-loading">Loading Jira...</div>
      </div>
      <style>
        .jira-widget {
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .jira-loading {
          color: var(--text-muted);
          text-align: center;
          padding: 20px;
          font-size: 0.85em;
        }
        .jira-error {
          color: var(--danger);
          text-align: center;
          padding: 16px;
          font-size: 0.82em;
          line-height: 1.5;
        }
        .jira-error .retry-btn {
          display: inline-block;
          margin-top: 8px;
          padding: 4px 12px;
          background: var(--accent);
          color: var(--bg-primary);
          border: none;
          border-radius: var(--radius-sm);
          cursor: pointer;
          font-size: 0.85em;
        }
        .jira-not-configured {
          padding: 16px;
          text-align: center;
          color: var(--text-secondary);
          font-size: 0.82em;
          line-height: 1.6;
        }
        .jira-not-configured h3 {
          color: var(--text-primary);
          margin: 0 0 8px;
          font-size: 1em;
        }
        .jira-not-configured .setup-steps {
          text-align: left;
          display: inline-block;
          margin: 8px 0;
          padding: 8px 12px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-sm);
        }
        .jira-not-configured .lock-note {
          font-size: 0.75em;
          color: var(--text-muted);
          margin-top: 10px;
        }
        .jira-stats {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 6px 8px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-sm);
          margin-bottom: 6px;
          font-size: 0.75em;
          flex-wrap: wrap;
          flex-shrink: 0;
        }
        .jira-stats .stat-total {
          font-weight: 700;
          color: var(--text-primary);
          margin-right: 4px;
        }
        .jira-stats .stat-sep { color: var(--text-muted); }
        .jira-stats .stat-todo { color: var(--accent); }
        .jira-stats .stat-inprogress { color: var(--warning, #d4a017); }
        .jira-stats .stat-done { color: var(--success); }
        .jira-scroll {
          flex: 1;
          overflow-y: auto;
          min-height: 0;
        }
        .jira-table {
          width: 100%;
          border-collapse: collapse;
        }
        .jira-table th {
          position: sticky;
          top: 0;
          background: var(--bg-secondary, var(--bg-primary));
          text-align: left;
          font-size: 0.68em;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          padding: 4px 6px 6px;
          border-bottom: 1px solid var(--border-subtle);
          white-space: nowrap;
          z-index: 1;
        }
        .jira-table td {
          padding: 6px;
          font-size: 0.8em;
          border-bottom: 1px solid var(--border-subtle);
          vertical-align: middle;
          transition: background 0.1s;
        }
        .jira-table tr:hover td { background: var(--bg-tertiary); }
        .jira-key {
          font-family: var(--font-mono);
          font-size: 0.85em;
          font-weight: 600;
          color: var(--accent);
          text-decoration: none;
          white-space: nowrap;
        }
        .jira-key:hover { text-decoration: underline; }
        .jira-type { font-size: 1em; }
        .jira-summary {
          color: var(--text-primary);
          max-width: 200px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .jira-status {
          display: inline-block;
          padding: 2px 7px;
          border-radius: 10px;
          font-size: 0.75em;
          font-weight: 600;
          white-space: nowrap;
        }
        .jira-status-todo {
          background: rgba(var(--accent-rgb, 88,166,255), 0.15);
          color: var(--accent);
        }
        .jira-status-inprogress {
          background: rgba(212,160,23, 0.15);
          color: #d4a017;
        }
        .jira-status-done {
          background: rgba(63,185,80, 0.15);
          color: var(--success);
        }
        .jira-status-other {
          background: var(--bg-tertiary);
          color: var(--text-muted);
        }
        .jira-priority { font-size: 0.95em; }
        .jira-updated {
          color: var(--text-muted);
          font-size: 0.75em;
          white-space: nowrap;
        }
        .jira-footer {
          font-size: 0.68em;
          color: var(--text-muted);
          text-align: right;
          padding: 4px 2px 0;
          flex-shrink: 0;
        }
        .jira-empty {
          color: var(--text-muted);
          text-align: center;
          padding: 24px;
          font-size: 0.85em;
        }
      </style>
    `;

    // Check secrets.json for credentials (takes priority over localStorage)
    const secretPat = SecretsProvider.get('jira_pat') || SecretsProvider.get('jira_token');
    const secretUrl = SecretsProvider.get('jira_url') || SecretsProvider.get('jira_base_url');
    const secretUser = SecretsProvider.get('jira_username') || SecretsProvider.get('jira_email');
    const secretAuthType = SecretsProvider.get('jira_auth_type');

    if (secretPat) config.authToken = secretPat;
    if (secretUrl) config.baseUrl = secretUrl;
    if (secretUser) config.username = secretUser;
    if (secretAuthType) config.authType = secretAuthType;

    this._fetch(container, config, instanceId);
    this._intervals = this._intervals || {};
    this._intervals[instanceId] = setInterval(
      () => this._fetch(container, config, instanceId),
      (config.refreshMinutes || 5) * 60 * 1000
    );
  },

  async _fetch(container, config, instanceId) {
    const el = document.getElementById('jira-' + instanceId);
    if (!el) return;

    // Not configured
    if (!config.baseUrl || !config.authToken) {
      el.innerHTML = `
        <div class="jira-not-configured">
          <h3>🎫 Jira not configured</h3>
          <p>Configure your Jira connection in widget settings <strong>(⚙)</strong></p>
          <div class="setup-steps">
            1. Enter your Jira URL<br>
            2. Choose Cloud or Server<br>
            3. Enter username/email<br>
            4. Enter API Token or PAT
          </div>
          <div class="lock-note">💡 Configure via ⚙ settings or provide credentials in secrets.json</div>
        </div>
      `;
      return;
    }

    el.innerHTML = '<div class="jira-loading">Fetching Jira issues…</div>';

    try {
      const baseUrl = config.baseUrl.replace(/\/+$/, '');
      const jql = config.jql || 'assignee = currentUser() AND resolution = Unresolved ORDER BY priority DESC, updated DESC';
      const maxResults = config.maxResults || 15;

      const url = baseUrl + '/rest/api/2/search?' +
        'jql=' + encodeURIComponent(jql) +
        '&maxResults=' + maxResults +
        '&fields=summary,status,priority,issuetype,assignee,updated,sprint';

      let authHeader;
      if (config.authType === 'server') {
        authHeader = 'Bearer ' + config.authToken;
      } else {
        authHeader = 'Basic ' + btoa(config.username + ':' + config.authToken);
      }

      let resp;
      try {
        resp = await fetch(url, {
          headers: {
            'Authorization': authHeader,
            'Accept': 'application/json'
          }
        });
      } catch (fetchErr) {
        // Network / CORS error
        const isCors = fetchErr.message && (
          fetchErr.message.toLowerCase().includes('cors') ||
          fetchErr.message.toLowerCase().includes('network') ||
          fetchErr.message.toLowerCase().includes('failed to fetch')
        );
        if (isCors) {
          el.innerHTML = `
            <div class="jira-error">
              🚫 <strong>CORS / Network Error</strong><br>
              Your browser blocked the Jira request.<br>
              <small>Make sure you're on the same network as your Jira server,
              or use a CORS proxy. Cloud users: try accessing Jira in this same browser first.</small>
            </div>
          `;
        } else {
          el.innerHTML = `<div class="jira-error">⚠️ ${fetchErr.message}
            <br><button class="retry-btn" onclick="this.closest('.jira-widget').__retry && this.closest('.jira-widget').__retry()">Retry</button></div>`;
        }
        return;
      }

      if (!resp.ok) {
        let errMsg = 'HTTP ' + resp.status;
        try {
          const errData = await resp.json();
          if (errData.errorMessages && errData.errorMessages.length) {
            errMsg = errData.errorMessages.join(' ');
          } else if (errData.message) {
            errMsg = errData.message;
          }
        } catch (_) {}
        el.innerHTML = `<div class="jira-error">⚠️ Jira API error: ${errMsg}
          <br><button class="retry-btn" id="jira-retry-${instanceId}">Retry</button></div>`;
        const retryBtn = document.getElementById('jira-retry-' + instanceId);
        if (retryBtn) retryBtn.onclick = () => this._fetch(container, config, instanceId);
        return;
      }

      const data = await resp.json();
      const issues = data.issues || [];

      if (issues.length === 0) {
        el.innerHTML = '<div class="jira-empty">✅ No issues found matching your filter</div>';
        return;
      }

      // Build stats
      let todo = 0, inprogress = 0, done = 0;
      for (const issue of issues) {
        const cat = this._statusCategory(issue.fields.status?.name || '');
        if (cat === 'todo') todo++;
        else if (cat === 'inprogress') inprogress++;
        else if (cat === 'done') done++;
      }

      let statsHtml = '<div class="jira-stats">' +
        '<span class="stat-total">' + data.total + ' issues</span>';
      const parts = [];
      if (todo) parts.push('<span class="stat-todo">' + todo + ' To Do</span>');
      if (inprogress) parts.push('<span class="stat-inprogress">' + inprogress + ' In Progress</span>');
      if (done) parts.push('<span class="stat-done">' + done + ' Done</span>');
      if (parts.length) statsHtml += '<span class="stat-sep">·</span>' + parts.join('<span class="stat-sep"> · </span>');
      statsHtml += '</div>';

      let tableHtml = '<div class="jira-scroll"><table class="jira-table"><thead><tr>' +
        '<th></th><th>Key</th><th>Summary</th><th>Status</th><th>Pri</th><th>Updated</th>' +
        '</tr></thead><tbody>';

      for (const issue of issues) {
        const key = issue.key;
        const fields = issue.fields;
        const typeIcon = this._issueTypeIcon(fields.issuetype?.name || '');
        const summary = fields.summary || '';
        const statusName = fields.status?.name || '';
        const statusCat = this._statusCategory(statusName);
        const priorityIcon = this._priorityIcon(fields.priority?.name || '');
        const updated = this._relativeTime(fields.updated);
        const issueUrl = baseUrl + '/browse/' + key;

        tableHtml += '<tr>' +
          '<td class="jira-type">' + typeIcon + '</td>' +
          '<td><a class="jira-key" href="' + issueUrl + '" target="_blank" rel="noopener">' + key + '</a></td>' +
          '<td><span class="jira-summary" title="' + this._escHtml(summary) + '">' + this._escHtml(summary) + '</span></td>' +
          '<td><span class="jira-status jira-status-' + statusCat + '">' + this._escHtml(statusName) + '</span></td>' +
          '<td class="jira-priority">' + priorityIcon + '</td>' +
          '<td class="jira-updated">' + updated + '</td>' +
          '</tr>';
      }

      tableHtml += '</tbody></table></div>';

      const footer = '<div class="jira-footer">Updated: ' + new Date().toLocaleTimeString() + '</div>';

      el.innerHTML = statsHtml + tableHtml + footer;

    } catch (err) {
      el.innerHTML = `<div class="jira-error">⚠️ ${err.message}
        <br><button class="retry-btn" id="jira-retry-${instanceId}">Retry</button></div>`;
      const retryBtn = document.getElementById('jira-retry-' + instanceId);
      if (retryBtn) retryBtn.onclick = () => this._fetch(container, config, instanceId);
    }
  },

  _statusCategory(name) {
    const n = name.toLowerCase();
    if (/\b(to.?do|open|new|backlog)\b/.test(n)) return 'todo';
    if (/\b(in.?progress|in.?review|in.?development|in.?dev|doing|started|working)\b/.test(n)) return 'inprogress';
    if (/\b(done|closed|resolved|completed|finished|released)\b/.test(n)) return 'done';
    return 'other';
  },

  _issueTypeIcon(name) {
    const n = name.toLowerCase();
    if (n.includes('bug')) return '🐛';
    if (n.includes('epic')) return '⚡';
    if (n.includes('story')) return '📖';
    if (n.includes('sub-task') || n.includes('subtask')) return '🔧';
    return '📋';
  },

  _priorityIcon(name) {
    const n = name.toLowerCase();
    if (n.includes('highest') || n.includes('critical') || n.includes('blocker')) return '🔴';
    if (n.includes('high')) return '🟠';
    if (n.includes('medium')) return '🟡';
    if (n.includes('low') && !n.includes('lowest')) return '🔵';
    if (n.includes('lowest') || n.includes('trivial')) return '⚪';
    return '🟡';
  },

  _relativeTime(isoString) {
    if (!isoString) return '—';
    const diff = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + 'm ago';
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + 'h ago';
    const days = Math.floor(hours / 24);
    if (days < 30) return days + 'd ago';
    const months = Math.floor(days / 30);
    return months + 'mo ago';
  },

  _escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  destroy(container, instanceId) {
    if (this._intervals && this._intervals[instanceId]) {
      clearInterval(this._intervals[instanceId]);
      delete this._intervals[instanceId];
    }
  },

  getConfig(container, config, instanceId, onSave) {
    const baseUrl = prompt('Jira URL (e.g. https://company.atlassian.net):', config.baseUrl || '');
    if (baseUrl === null) return;

    const isCloud = confirm('Jira Cloud? (Cancel for Server / Data Center)');
    const authType = isCloud ? 'cloud' : 'server';

    const usernameLabel = isCloud ? 'Email address:' : 'Username:';
    const username = prompt(usernameLabel, config.username || '');
    if (username === null) return;

    const tokenLabel = isCloud ? 'API Token:' : 'Personal Access Token (PAT):';
    const authToken = prompt(tokenLabel, config.authToken || '');
    if (authToken === null) return;

    const jql = prompt('JQL filter:', config.jql || 'assignee = currentUser() AND resolution = Unresolved ORDER BY priority DESC, updated DESC');
    if (jql === null) return;

    onSave({
      baseUrl: baseUrl.trim().replace(/\/+$/, ''),
      authType,
      username: username.trim(),
      authToken: authToken.trim(),
      jql: jql.trim(),
      maxResults: config.maxResults || 15,
      refreshMinutes: config.refreshMinutes || 5
    });
  }
});
