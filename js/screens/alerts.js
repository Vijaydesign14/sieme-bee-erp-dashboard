/* ==========================================================================
   SIEME BEE ERP — Screen 3: Open Alerts
   Matches Figma frame "ADMIN Open Alerts" 1:1
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  const local = { severity: 'all', owner: 'Everyone' };

  window.SB.screens['alerts'] = function (root) {
    const { store, icon, esc, shell, charts, getAlertCounts } = window.SB;
    const ac = getAlertCounts();
    const owners = ['Everyone', ...new Set(store.alerts.map((a) => a.owner))];

    const critRolesMap = {};
    store.alerts
      .filter((a) => a.status === 'open' && a.severity === 'critical')
      .forEach((a) => {
        critRolesMap[a.ownerRole] = (critRolesMap[a.ownerRole] || 0) + 1;
      });
    const critPalette = ['#D63649', '#E55A73', '#991B1B', '#B91C1C'];
    const critSegments = Object.entries(critRolesMap).map(([role, count], idx) => ({
      label: role,
      value: count,
      color: critPalette[idx % critPalette.length]
    }));

    const rows = store.alerts.filter((a) => {
      if (a.status !== 'open') return false;
      if (local.severity !== 'all' && a.severity !== local.severity) return false;
      if (local.owner !== 'Everyone' && a.owner !== local.owner) return false;
      return true;
    });

    root.innerHTML = `
      <!-- Header -->
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Open Alerts</h1>
          <p class="page-sub">Shortages, late deliveries and quality problems that need someone to act. Each row says who owns it and what to do next.</p>
          <div class="sla-meta-row">
            <span class="pill pill-lime"><span class="status-dot" style="background:#16181C" aria-hidden="true"></span>Live now</span>
            <span>Alerts answered within target: 100% · Average time to resolve: 18 min</span>
          </div>
        </div>
      </header>

      <!-- 3 KPI Cards -->
      <section class="grid-3" aria-label="Alert summary counts">
        <article class="stat-card">
          <div class="card-head" style="align-items:center">
            <span class="stat-label">Critical</span>
            <span class="pill pill-red">Act now</span>
          </div>
          <div style="margin:4px 0">${charts.renderDotNum(ac.critical, { height: 34, dotSize: 4.8, gap: 1.5, color: '#D63649' })}</div>
          <p class="stat-sub">Stops work on the shop floor. Act now.</p>
          <div class="stat-viz">
            ${charts.renderStackedBar(
              critSegments.length
                ? critSegments
                : [{ label: 'All clear', value: 1, display: '0', color: '#3AA832' }],
              { ariaLabel: `${ac.critical} critical alerts by team` }
            )}
          </div>
        </article>

        <article class="stat-card">
          <div class="card-head" style="align-items:center">
            <span class="stat-label">Warning</span>
            <span class="pill pill-amber">Watch</span>
          </div>
          <div style="margin:4px 0">${charts.renderDotNum(ac.warning, { height: 34, dotSize: 4.8, gap: 1.5, color: '#9C5A08' })}</div>
          <p class="stat-sub">May delay the schedule if left.</p>
          <div class="stat-viz">
            ${charts.renderMiniPillBars([
              { label: 'Mon', val: 4 },
              { label: 'Tue', val: 5 },
              { label: 'Wed', val: 4 },
              { label: 'Thu', val: 3 },
              { label: 'Fri', val: 4 },
              { label: 'Now', val: ac.warning, highlight: true }
            ], { max: 6, color: '#E69A32', highlightColor: '#D97706', unit: ' warnings', ariaLabel: `Open warning alerts trend, ${ac.warning} active now` })}
          </div>
        </article>

        <article class="stat-card">
          <div class="card-head" style="align-items:center">
            <span class="stat-label">Resolved today</span>
            <span class="pill pill-green">Cleared</span>
          </div>
          <div style="margin:4px 0">${charts.renderDotNum(ac.resolvedToday, { height: 34, dotSize: 4.8, gap: 1.5, color: '#1E6D23' })}</div>
          <p class="stat-sub">Average time to resolve: 18 min</p>
          <div class="stat-viz">
            ${charts.renderMiniSparkArea([
              { label: '08:00', val: 1 },
              { label: '09:00', val: 1 },
              { label: '10:00', val: 2 },
              { label: '11:00', val: 2 },
              { label: '12:00', val: 3 },
              { label: 'Now', val: ac.resolvedToday }
            ], { color: '#3AA832', gradId: 'alerts-resolved-spark', ariaLabel: `${ac.resolvedToday} alerts resolved today` })}
          </div>
        </article>
      </section>

      <!-- Filter Pills & Owner Select -->
      <div class="filter-bar-plain">
        <div class="filter-pills" role="group" aria-label="Filter alerts by severity">
          <button type="button" class="filter-pill" data-sev="all" aria-pressed="${local.severity === 'all'}">All <span class="num">${ac.openTotal}</span></button>
          <button type="button" class="filter-pill" data-sev="critical" aria-pressed="${local.severity === 'critical'}">Critical <span class="num">${ac.critical}</span></button>
          <button type="button" class="filter-pill" data-sev="warning" aria-pressed="${local.severity === 'warning'}">Warning <span class="num">${ac.warning}</span></button>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <label for="alert-owner-select" class="showing-label" style="color:var(--ink-2)">Owner:</label>
          <select id="alert-owner-select" class="period-select">
            ${owners.map((o) => `<option value="${esc(o)}" ${local.owner === o ? 'selected' : ''}>${o === 'Everyone' ? 'Owner: Everyone' : esc(o)}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Alerts Table Card -->
      <section class="card" aria-label="Active alerts list">
        ${rows.length === 0 ? `
          <div class="state-card" style="border:none">
            <div class="icon-tile-sm icon-tile-green">${icon('checkCircle', 22)}</div>
            <h2 class="state-title">No open alerts matching this filter.</h2>
            <p class="state-desc">All critical and warning alerts for the selected view have been cleared.</p>
          </div>
        ` : `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>What happened</th>
                  <th>Impact</th>
                  <th>Owner</th>
                  <th>Open for</th>
                  <th style="text-align:right">Next step</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((a) => `
                  <tr>
                    <td data-label="Severity">
                      <span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:12px;color:${a.severity === 'critical' ? 'var(--red-accent)' : 'var(--amber)'}">
                        ${icon(a.severity === 'critical' ? 'alertTriangle' : 'alertCircle', 15)}
                        ${a.severity === 'critical' ? 'Critical' : 'Warning'}
                      </span>
                    </td>
                    <td data-label="What happened" class="no-label-mobile">
                      <div class="cell-title">${esc(a.title)}</div>
                      <div class="cell-sub">${esc(a.detail)}</div>
                    </td>
                    <td data-label="Impact" style="font-size:12.5px;color:var(--ink)">${esc(a.impact)}</td>
                    <td data-label="Owner">
                      <span class="owner-cell">
                        <span class="owner-avatar" aria-hidden="true">${esc(a.ownerInitials)}</span>
                        <span><strong style="font-size:12.5px">${esc(a.owner)}</strong><span class="cell-sub" style="display:block">${esc(a.ownerRole)}</span></span>
                      </span>
                    </td>
                    <td data-label="Open for" class="num" style="font-size:12.5px;font-weight:600;color:${a.severity === 'critical' ? 'var(--red-accent)' : 'var(--amber)'};white-space:nowrap">${esc(a.openFor)}</td>
                    <td data-label="Next step" style="text-align:right">
                      <button type="button" class="btn btn-pill-table ${a.severity === 'critical' ? 'btn-primary' : 'btn-white'}" data-alert-act="${esc(a.id)}">${esc(a.action)}</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
        <div class="card-foot">
          <span class="num">Showing ${rows.length === ac.openTotal ? 'all ' : ''}${rows.length} open alerts</span>
          <a href="#/management-kpi" class="arrow-link">Back to overview</a>
        </div>
      </section>

      <!-- Resolved Today -->
      <section class="card" aria-label="Alerts resolved today">
        <div class="card-head">
          <div>
            <h2 class="card-title">Resolved today</h2>
            <p class="card-sub">Closed alerts, newest first</p>
          </div>
          <span class="pill pill-green num">${store.resolvedAlerts.length} closed</span>
        </div>
        <div class="locked-log">
          ${store.resolvedAlerts.map((r) => `
            <div class="locked-entry">
              <div>
                <div class="cell-title" style="display:flex;align-items:center;gap:8px"><span style="color:var(--teal)">${icon('checkCircle', 16)}</span>${esc(r.title)}</div>
                <div class="cell-sub" style="padding-left:24px">${esc(r.by)}</div>
              </div>
              <span class="showing-label num">${esc(r.time)}</span>
            </div>
          `).join('')}
        </div>
      </section>
    `;

    root.querySelectorAll('[data-sev]').forEach((b) => {
      b.addEventListener('click', () => {
        local.severity = b.getAttribute('data-sev');
        window.SB.renderCurrentRoute();
      });
    });

    const ownerSel = document.getElementById('alert-owner-select');
    if (ownerSel) {
      ownerSel.addEventListener('change', (e) => {
        local.owner = e.target.value;
        window.SB.renderCurrentRoute();
      });
    }

    root.querySelectorAll('[data-alert-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-alert-act');
        const al = store.alerts.find((x) => x.id === id);
        if (!al) return;
        al.status = 'resolved';
        const resolvedEntry = { title: `${al.title} — ${al.action}`, by: 'Actioned by Executive Management', time: 'Just now' };
        store.resolvedAlerts.unshift(resolvedEntry);
        store.lastUpdated = window.SB.currentTimeHHMM();
        shell.showToast(`Action started: ${al.action}`, () => {
          al.status = 'open';
          store.resolvedAlerts = store.resolvedAlerts.filter((x) => x !== resolvedEntry);
          window.SB.renderCurrentRoute();
        }, 10000);
        window.SB.renderCurrentRoute();
      });
    });
  };
})();
