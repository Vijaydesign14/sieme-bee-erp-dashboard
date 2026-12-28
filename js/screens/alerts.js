/* ==========================================================================
   SIEME BEE ERP — Screen 3: Open Alerts
   Upgraded with strictly store-derived Teal KPI charts & +2px readability
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  const local = { severity: 'all', owner: 'Everyone' };

  function shortRole(role) {
    if (/purchase/i.test(role)) return 'Purch.';
    if (/job work/i.test(role)) return 'JobWk';
    if (/quality/i.test(role)) return 'QC';
    if (/stores/i.test(role)) return 'Stores';
    return String(role || '').slice(0, 6);
  }

  window.SB.screens['alerts'] = function (root) {
    const { store, icon, esc, shell, charts, getAlertCounts } = window.SB;
    const ac = getAlertCounts();
    const owners = ['Everyone', ...new Set(store.alerts.map((a) => a.owner))];

    const openAlerts = store.alerts.filter((a) => a.status === 'open');
    const critRolesMap = {};
    const warnRolesMap = {};
    const warnOwnersMap = {};

    openAlerts.forEach((a) => {
      if (a.severity === 'critical') {
        critRolesMap[a.ownerRole] = (critRolesMap[a.ownerRole] || 0) + 1;
      } else {
        warnRolesMap[a.ownerRole] = (warnRolesMap[a.ownerRole] || 0) + 1;
        warnOwnersMap[a.owner] = (warnOwnersMap[a.owner] || 0) + 1;
      }
    });

    // Pure monochromatic Teal palette for charts
    const tealPalette = ['#085446', '#0D7A5F', '#14B8A6', '#5EEAD4'];
    const critSegments = Object.entries(critRolesMap).map(([role, count], idx) => ({
      label: role,
      value: count,
      color: tealPalette[idx % tealPalette.length]
    }));

    const warnRoleEntries = Object.entries(warnRolesMap).sort((a, b) => b[1] - a[1]);
    const warnBars = warnRoleEntries.length
      ? warnRoleEntries.map(([role, count], idx) => ({
          label: shortRole(role),
          val: count,
          highlight: idx === 0
        }))
      : [{ label: 'Clear', val: 0, highlight: false }];
    const warnBarMax = Math.max(1, ...warnBars.map((d) => d.val)) + 1;

    const topWarnOwner = Object.entries(warnOwnersMap).sort((a, b) => b[1] - a[1])[0];
    const critSharePct = ac.openTotal ? Math.round((ac.critical / ac.openTotal) * 100) : 0;
    const warnSharePct = ac.openTotal ? Math.round((ac.warning / ac.openTotal) * 100) : 0;

    // Derive real resolution-time metrics from store.resolvedAlerts
    const resolveMins = store.resolvedAlerts
      .map((r) => {
        const m = String(r.time || '').match(/^(\d+)\s*min/i);
        return m ? Number(m[1]) : null;
      })
      .filter((v) => v !== null);
    const avgResolveMin = resolveMins.length
      ? Math.round(resolveMins.reduce((sum, v) => sum + v, 0) / resolveMins.length)
      : 0;
    const minResolveMin = resolveMins.length ? Math.min(...resolveMins) : 0;
    const maxResolveMin = resolveMins.length ? Math.max(...resolveMins) : 0;
    const totalDayAlerts = ac.openTotal + ac.resolvedToday;
    const clearedPct = totalDayAlerts ? Math.round((ac.resolvedToday / totalDayAlerts) * 100) : 100;

    const rows = openAlerts.filter((a) => {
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
            <span>Alerts answered within target: 100%${avgResolveMin ? ` · Average time to resolve: ${avgResolveMin} min` : ''}</span>
          </div>
        </div>
      </header>

      <!-- 3 Data-Driven Teal KPI Cards -->
      <section class="grid-3" aria-label="Alert summary counts">
        <article class="stat-card pg-reveal" style="--pg-delay:0ms;min-width:0">
          <div class="card-head" style="align-items:center">
            <span class="stat-label">Critical</span>
            <span class="pill pill-red">Act now</span>
          </div>
          <div class="kpi-card-metric" style="margin:2px 0">
            ${charts.renderDotNum(ac.critical, { height: 32, color: '#085446' })}
            <span class="kpi-card-unit">open</span>
          </div>
          <p class="stat-sub">Stops work on the shop floor. Act now.</p>
          <div class="kpi-viz-slot">
            ${charts.renderStackedBar(
              critSegments.length
                ? critSegments
                : [{ label: 'All clear', value: 1, display: '0', color: '#CCFBF1' }],
              { ariaLabel: `${ac.critical} critical alerts by team` }
            )}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Share of open</span><span class="stat-v is-teal-strong">${critSharePct}%</span></div>
            <div class="stat-row"><span class="stat-k">Teams impacted</span><span class="stat-v">${Object.keys(critRolesMap).length} teams</span></div>
          </div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:50ms;min-width:0">
          <div class="card-head" style="align-items:center">
            <span class="stat-label">Warning</span>
            <span class="pill pill-amber">Watch</span>
          </div>
          <div class="kpi-card-metric" style="margin:2px 0">
            ${charts.renderDotNum(ac.warning, { height: 32, color: '#085446' })}
            <span class="kpi-card-unit">open</span>
          </div>
          <p class="stat-sub">May delay the schedule if left.</p>
          <div class="kpi-viz-slot">
            ${charts.renderMiniPillBars(warnBars, {
              max: warnBarMax,
              color: '#14B8A6',
              highlightColor: '#085446',
              unit: ' warnings',
              ariaLabel: `Open warning alerts by team, ${ac.warning} active now`
            })}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Share of open</span><span class="stat-v is-teal-strong">${warnSharePct}%</span></div>
            <div class="stat-row"><span class="stat-k">Top owner</span><span class="stat-v">${topWarnOwner ? `${esc(topWarnOwner[0])} (${topWarnOwner[1]})` : 'None'}</span></div>
          </div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:100ms;min-width:0">
          <div class="card-head" style="align-items:center">
            <span class="stat-label">Resolved today</span>
            <span class="pill pill-green">Cleared</span>
          </div>
          <div class="kpi-viz-slot" style="align-items:center;padding:2px 0">
            ${charts.renderRadialDotDial(clearedPct, `${clearedPct}% of today's ${totalDayAlerts} alerts resolved`)}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Closed / Total</span><span class="stat-v is-teal-strong">${ac.resolvedToday} / ${totalDayAlerts}</span></div>
            <div class="stat-row"><span class="stat-k">Avg (min–max)</span><span class="stat-v">${resolveMins.length ? `${avgResolveMin}m (${minResolveMin}–${maxResolveMin}m)` : '—'}</span></div>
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
                      <span style="display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:13.5px;color:${a.severity === 'critical' ? 'var(--red-accent)' : 'var(--amber)'}">
                        ${icon(a.severity === 'critical' ? 'alertTriangle' : 'alertCircle', 15)}
                        ${a.severity === 'critical' ? 'Critical' : 'Warning'}
                      </span>
                    </td>
                    <td data-label="What happened" class="no-label-mobile">
                      <div class="cell-title">${esc(a.title)}</div>
                      <div class="cell-sub">${esc(a.detail)}</div>
                    </td>
                    <td data-label="Impact" style="font-size:14px;color:var(--ink)">${esc(a.impact)}</td>
                    <td data-label="Owner">
                      <span class="owner-cell">
                        <span class="owner-avatar" aria-hidden="true">${esc(a.ownerInitials)}</span>
                        <span><strong style="font-size:14px">${esc(a.owner)}</strong><span class="cell-sub" style="display:block">${esc(a.ownerRole)}</span></span>
                      </span>
                    </td>
                    <td data-label="Open for" class="num" style="font-size:14px;font-weight:600;color:${a.severity === 'critical' ? 'var(--red-accent)' : 'var(--amber)'};white-space:nowrap">${esc(a.openFor)}</td>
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
