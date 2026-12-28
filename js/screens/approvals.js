/* ==========================================================================
   SIEME BEE ERP — Screen 2: CEO Approvals & Item Lifecycle
   Upgraded with data-driven Teal KPI cards & full interactive workflow
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  const local = {
    tab: 'items',
    status: 'pending',
    query: '',
    selectedId: null,
    checkedIds: new Set(),
    sheetOpen: false,
    reasonError: ''
  };

  const TABS = [
    { id: 'items', label: 'Items', shortLabel: 'Items', showZero: true },
    { id: 'boms', label: 'BOMs', shortLabel: 'BOMs', showZero: false },
    { id: 'vendors', label: 'Vendors', shortLabel: 'Vend', showZero: true },
    { id: 'pos', label: 'Purchase orders', shortLabel: 'POs', showZero: true },
    { id: 'oas', label: 'Sales order acknowledgements', shortLabel: 'OAs', showZero: true },
    { id: 'forecasts', label: 'Forecasts', shortLabel: 'Fcst', showZero: true }
  ];

  const STATUSES = [
    { id: 'pending', label: 'Pending approval' },
    { id: 'approved', label: 'Approved' },
    { id: 'inactive', label: 'Inactive' },
    { id: 'obsolete', label: 'Obsolete' }
  ];

  function applyRouteParams(params) {
    const tab = params.get('tab');
    if (tab && TABS.some((t) => t.id === tab)) local.tab = tab;
    const status = params.get('status');
    local.status = STATUSES.some((s) => s.id === status) ? status : 'pending';
    local.query = params.get('q') || '';
    local.checkedIds.clear();
    local.reasonError = '';
  }

  function syncRouteUrl() {
    window.SB.replaceRouteParams('approvals', {
      tab: local.tab,
      status: local.status === 'pending' ? null : local.status,
      q: local.query.trim() ? local.query : null
    });
  }

  function applyDecision(ids, decision, reasonText) {
    const { store, shell } = window.SB;
    const prevSnapshots = [];
    ids.forEach((id) => {
      const rec = store.approvals.find((r) => r.id === id);
      if (rec) {
        prevSnapshots.push({ id: rec.id, status: rec.status, reasonTag: rec.reasonTag, reasonTone: rec.reasonTone });
        rec.status = decision === 'approve' ? 'approved' : 'obsolete';
        rec.reasonTag = decision === 'approve' ? 'Approved' : `Rejected: ${reasonText.slice(0, 28)}`;
        rec.reasonTone = decision === 'approve' ? 'green' : 'red';
      }
    });
    local.checkedIds.clear();
    local.sheetOpen = false;
    local.reasonError = '';
    store.lastUpdated = window.SB.currentTimeHHMM();

    const label = ids.length === 1
      ? `${ids[0]} ${decision === 'approve' ? 'approved' : 'rejected'}`
      : `${ids.length} items ${decision === 'approve' ? 'approved' : 'rejected'}`;

    shell.showToast(label, () => {
      prevSnapshots.forEach((snap) => {
        const rec = store.approvals.find((r) => r.id === snap.id);
        if (rec) {
          rec.status = snap.status;
          rec.reasonTag = snap.reasonTag;
          rec.reasonTone = snap.reasonTone;
        }
      });
      window.SB.renderCurrentRoute();
    }, 10000);

    window.SB.renderCurrentRoute();
  }

  window.SB.screens['approvals'] = function (root, params, ctx) {
    const { store, icon, esc, shell, charts, getApprovalCounts } = window.SB;
    if (ctx && ctx.isNavigation) applyRouteParams(params || new URLSearchParams());
    shell.uiState.approvalTab = local.tab;
    syncRouteUrl();

    const ac = getApprovalCounts();
    const tabMeta = TABS.find((t) => t.id === local.tab) || TABS[0];
    const tabStatus = ac.statusByTab[local.tab] || { pending: 0, approved: 0, inactive: 0, obsolete: 0 };

    // Strictly store-derived summary counts for KPI cards
    const totalRecords = store.approvals.length;
    const approvedCount = store.approvals.filter((r) => r.status === 'approved').length;
    const inactiveCount = store.approvals.filter((r) => r.status === 'inactive').length;
    const obsoleteCount = store.approvals.filter((r) => r.status === 'obsolete').length;
    const reviewedCount = totalRecords - ac.pendingTotal;
    const reviewedPct = totalRecords ? Math.round((reviewedCount / totalRecords) * 100) : 0;

    const pendingBars = TABS.map((t) => ({
      label: t.shortLabel,
      val: ac.pendingByTab[t.id] || 0,
      highlight: t.id === local.tab
    }));
    const pendingBarMax = Math.max(1, ...pendingBars.map((d) => d.val)) + 1;

    const tabTotal = tabStatus.pending + tabStatus.approved + tabStatus.inactive + tabStatus.obsolete;
    const tabSegments = [
      { label: 'Pending', value: tabStatus.pending, color: '#085446' },
      { label: 'Approved', value: tabStatus.approved, color: '#0D7A5F' },
      { label: 'Inactive', value: tabStatus.inactive, color: '#14B8A6' },
      { label: 'Obsolete', value: tabStatus.obsolete, color: '#5EEAD4' }
    ].filter((s) => s.value > 0);

    const filtered = store.approvals.filter((r) => {
      if (r.tab !== local.tab) return false;
      if (r.status !== local.status) return false;
      if (local.query.trim()) {
        const q = local.query.trim().toLowerCase();
        return (`${r.id} ${r.title} ${r.subtitle}`).toLowerCase().includes(q);
      }
      return true;
    });

    if (!filtered.some((r) => r.id === local.selectedId)) {
      local.selectedId = filtered.length ? filtered[0].id : null;
    }
    const active = filtered.find((r) => r.id === local.selectedId) || null;
    const checkedCount = [...local.checkedIds].filter((id) => filtered.some((r) => r.id === id)).length;

    root.innerHTML = `
      <!-- Header -->
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Approvals and item lifecycle</h1>
          <p class="page-sub">Review what is waiting for you, or mark approved items inactive, obsolete or active again. Select a row to see its details on the right.</p>
        </div>
        <div class="page-head-right">
          <span class="pill ${ac.pendingTotal > 0 ? 'pill-lime' : 'pill-green'}"><span class="status-dot ${ac.pendingTotal > 0 ? 'dot-grey' : 'dot-green'}" style="${ac.pendingTotal > 0 ? 'background:#16181C' : ''}" aria-hidden="true"></span>Live now · ${ac.pendingTotal} waiting</span>
          <a href="#/audit" class="arrow-link">Audit and exceptions (${store.accountability.exceptionsTotal})</a>
        </div>
      </header>

      <!-- 3 Data-Driven Teal KPI Summary Cards -->
      <section class="grid-3" aria-label="Approval summary metrics">
        <article class="stat-card pg-reveal" style="--pg-delay:0ms;min-width:0">
          <div class="card-head" style="align-items:center">
            <span class="stat-label">Pending Queue</span>
            <span class="pill ${ac.pendingTotal > 0 ? 'pill-amber' : 'pill-green'}">${ac.pendingTotal > 0 ? 'Waiting' : 'Clear'}</span>
          </div>
          <div class="kpi-card-metric" style="margin:2px 0">
            ${charts.renderDotNum(ac.pendingTotal, { height: 32, color: '#085446' })}
            <span class="kpi-card-unit">pending</span>
          </div>
          <div class="kpi-viz-slot">
            ${charts.renderMiniPillBars(pendingBars, {
              max: pendingBarMax,
              color: '#14B8A6',
              highlightColor: '#085446',
              unit: ' pending',
              ariaLabel: `Pending approvals by category, ${ac.pendingTotal} total waiting`
            })}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Items / BOMs</span><span class="stat-v is-teal-strong">${ac.pendingByTab.items} / ${ac.pendingByTab.boms}</span></div>
            <div class="stat-row"><span class="stat-k">POs (&gt; ₹2L)</span><span class="stat-v">${ac.pendingByTab.pos} waiting</span></div>
          </div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:50ms;min-width:0">
          <div class="card-head" style="align-items:center">
            <span class="stat-label">Reviewed Share</span>
            <span class="pill pill-info">Lifecycle</span>
          </div>
          <div class="kpi-viz-slot" style="align-items:center;padding:2px 0">
            ${charts.renderRadialDotDial(reviewedPct, `${reviewedPct}% of all ${totalRecords} approval records reviewed`)}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Reviewed / Total</span><span class="stat-v is-teal-strong">${reviewedCount} / ${totalRecords}</span></div>
            <div class="stat-row"><span class="stat-k">Approved / Obs.</span><span class="stat-v">${approvedCount} / ${obsoleteCount}</span></div>
          </div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:100ms;min-width:0">
          <div class="card-head" style="align-items:center">
            <span class="stat-label">${esc(tabMeta.shortLabel)} Breakdown</span>
            <span class="pill pill-white num">${tabTotal} recs</span>
          </div>
          <div class="kpi-card-metric" style="margin:2px 0">
            ${charts.renderDotNum(tabTotal, { height: 32, color: '#085446' })}
            <span class="kpi-card-unit">${esc(tabMeta.shortLabel.toLowerCase())}</span>
          </div>
          <div class="kpi-viz-slot">
            ${charts.renderStackedBar(
              tabSegments.length
                ? tabSegments
                : [{ label: 'None in tab', value: 1, display: '0', color: '#CCFBF1' }],
              { ariaLabel: `${tabMeta.label} lifecycle breakdown: ${tabStatus.pending} pending, ${tabStatus.approved} approved, ${tabStatus.inactive} inactive, ${tabStatus.obsolete} obsolete` }
            )}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Active filter</span><span class="stat-v is-teal-strong">${filtered.length} shown</span></div>
            <div class="stat-row"><span class="stat-k">All inactive</span><span class="stat-v">${inactiveCount} records</span></div>
          </div>
        </article>
      </section>

      <!-- Category Tabs -->
      <div class="tabs-row" role="tablist" aria-label="Approval categories">
        ${TABS.map((t) => {
          const cnt = ac.pendingByTab[t.id] || 0;
          return `
            <button type="button" class="tab-btn" role="tab" aria-selected="${local.tab === t.id}" data-tab="${t.id}">
              <span>${esc(t.label)}</span>
              ${(t.showZero || cnt > 0) ? shell.countBadge(cnt, 'info') : ''}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Filter & Search Bar -->
      <div class="filter-bar">
        <div class="filter-pills" role="group" aria-label="Lifecycle status">
          ${STATUSES.map((s) => `
            <button type="button" class="filter-pill" aria-pressed="${local.status === s.id}" data-status="${s.id}">
              <span>${esc(s.label)}</span>
              <span class="filter-pill-count num">${tabStatus[s.id] || 0}</span>
            </button>
          `).join('')}
        </div>
        <div class="page-head-controls">
          <div class="filter-search">
            <span class="search-icon" aria-hidden="true">${icon('search', 16)}</span>
            <label for="appr-search" class="visually-hidden">Search by item code, name or model</label>
            <input type="search" id="appr-search" placeholder="Search by item code, name or model" value="${esc(local.query)}">
          </div>
          <button type="button" class="btn btn-white btn-sm" style="height:34px;border-radius:32px" id="appr-filters-btn">${icon('sliders', 15)} Filters</button>
        </div>
      </div>

      <p class="card-sub" style="margin:-4px 0 0">Approved items can be marked Inactive (paused), Obsolete (retired) or reactivated from the Approved tab. When a tab is empty it says "No pending submissions. Everything matching your filters has been processed."</p>

      <!-- Main 2-column Approval Queue + Right Detail Panel -->
      <div class="grid-approvals">
        <div>
          ${checkedCount > 0 ? `
            <div class="bulk-bar" role="region" aria-label="Bulk actions">
              <strong class="num">${checkedCount} selected</strong>
              <div class="bulk-actions">
                <button type="button" class="btn btn-lime btn-sm" id="bulk-approve-btn">Approve ${checkedCount}</button>
                <button type="button" class="btn btn-white btn-sm" id="bulk-reject-btn" style="color:var(--red)">Reject ${checkedCount}</button>
              </div>
            </div>
          ` : ''}

          ${filtered.length === 0 ? `
            <section class="state-card" aria-label="No submissions">
              <div class="icon-tile-sm icon-tile-green" aria-hidden="true">${icon('checkCircle', 22)}</div>
              <h2 class="state-title">No pending submissions.</h2>
              <p class="state-desc">Everything matching your filters has been processed.</p>
              ${local.query ? `<button type="button" class="btn btn-white btn-sm" id="clear-appr-search">Clear search</button>` : ''}
            </section>
          ` : `
            <div class="approval-list" role="list" aria-label="Submissions list">
              ${filtered.map((rec) => {
                const isSelected = rec.id === local.selectedId;
                const isChecked = local.checkedIds.has(rec.id);
                return `
                  <article class="approval-row ${isSelected ? 'is-active' : ''}" role="listitem">
                    <label class="checkbox-wrap" aria-label="Select ${esc(rec.id)}">
                      <input type="checkbox" data-check="${esc(rec.id)}" ${isChecked ? 'checked' : ''}>
                    </label>
                    <div class="approval-main">
                      <div class="approval-code">${esc(rec.id)}</div>
                      <div class="approval-name">${esc(rec.title)}</div>
                      <div class="approval-meta">${esc(rec.subtitle)}</div>
                    </div>
                    <div class="approval-side">
                      <div class="approval-tag-col">
                        <span class="pill pill-${rec.reasonTone || 'info'}">${esc(rec.reasonTag)}</span>
                        <span class="approval-submitter">${esc(rec.submittedBy)} · ${esc(rec.date)}</span>
                      </div>
                      <button type="button" class="btn ${isSelected ? 'btn-primary' : 'btn-white'} btn-sm" data-open="${esc(rec.id)}">
                        ${isSelected ? 'Viewing' : 'Review'}
                      </button>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <!-- Detail Side Panel / Mobile Bottom Sheet -->
        <div class="detail-sheet-backdrop ${local.sheetOpen ? 'open' : ''}" id="detail-backdrop"></div>
        <aside class="detail-panel ${local.sheetOpen ? 'sheet-open' : ''}" id="detail-panel" aria-label="Submission details">
          <div class="detail-sheet-handle" aria-hidden="true"></div>
          ${!active ? `
            <div class="state-card" style="border:none;padding:24px 10px">
              <p class="state-desc">Select a submission from the list to inspect its details, checks, and approve or reject it.</p>
            </div>
          ` : `
            <div class="card-head">
              <div>
                <h2 class="card-title mono" style="font-size:18px;font-weight:600">${esc(active.id)}</h2>
                <p class="card-sub">${esc(active.title)}</p>
              </div>
              <div style="display:flex;align-items:center;gap:6px">
                <span class="pill ${active.status === 'pending' ? 'pill-amber' : active.status === 'approved' ? 'pill-green' : 'pill-neutral'}">${esc(active.status.charAt(0).toUpperCase() + active.status.slice(1))}</span>
                <button type="button" class="icon-btn detail-close-mobile" id="detail-close-btn" aria-label="Close details panel">${icon('x', 16)}</button>
              </div>
            </div>

            <dl class="kv-list">
              <dt>Type</dt><dd>${esc(active.type)}</dd>
              <dt>Unit and source</dt><dd>${esc(active.unitSource)}</dd>
              <dt>Quality check</dt><dd>${esc(active.qcRule)}</dd>
              <dt>Why it is here</dt><dd>${esc(active.whyHere)}</dd>
              <dt>Submitted by</dt><dd>${esc(active.submittedFull || active.submittedBy)} · ${esc(active.date)}</dd>
              <dt>Used in</dt><dd>${esc(active.usedIn)}</dd>
            </dl>

            <h3 class="card-title" style="font-size:15.5px">Check before you approve</h3>
            <ul class="check-list">
              ${active.checks.map((chk, idx) => `
                <li>
                  <span class="check-left"><span style="color:var(--teal)">${icon('check', 15)}</span>${esc(chk)}</span>
                  ${idx === 0 ? `<button type="button" class="arrow-link" data-open-doc="${esc(active.id)}">Open</button>` : ''}
                </li>
              `).join('')}
            </ul>

            ${active.status === 'pending' ? `
              <div class="reason-field">
                <div class="reason-label-row">
                  <label for="reject-reason" style="font-weight:600">Reason</label>
                  <span class="reason-req">Required to reject</span>
                </div>
                <textarea id="reject-reason" class="reason-textarea" placeholder="Tell Engineering what to fix"></textarea>
                ${local.reasonError ? `<div class="reason-error" role="alert">${esc(local.reasonError)}</div>` : ''}
              </div>
              <div class="detail-actions">
                <button type="button" class="btn btn-danger-outline" id="reject-single-btn">Reject</button>
                <button type="button" class="btn btn-primary" id="approve-single-btn">Approve item</button>
              </div>
            ` : `
              <div class="card-foot" style="margin-top:16px">
                <span>Current status: <strong>${esc(active.status)}</strong></span>
                <button type="button" class="btn btn-white btn-sm" id="restore-pending-btn">Move to pending</button>
              </div>
            `}
          `}
        </aside>
      </div>
    `;

    root.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        local.tab = btn.getAttribute('data-tab');
        local.checkedIds.clear();
        local.reasonError = '';
        shell.uiState.approvalTab = local.tab;
        window.SB.renderCurrentRoute();
      });
    });

    root.querySelectorAll('[data-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        local.status = btn.getAttribute('data-status');
        local.checkedIds.clear();
        window.SB.renderCurrentRoute();
      });
    });

    const search = document.getElementById('appr-search');
    if (search) {
      search.addEventListener('input', (e) => {
        local.query = e.target.value;
        window.SB.renderCurrentRoute();
        const nextSearch = document.getElementById('appr-search');
        if (nextSearch) {
          nextSearch.focus();
          nextSearch.setSelectionRange(local.query.length, local.query.length);
        }
      });
    }

    const clr = document.getElementById('clear-appr-search');
    if (clr) {
      clr.addEventListener('click', () => {
        local.query = '';
        window.SB.renderCurrentRoute();
      });
    }

    const filtersBtn = document.getElementById('appr-filters-btn');
    if (filtersBtn) {
      filtersBtn.addEventListener('click', () => {
        shell.showToast('Sorted by oldest submitted date first', null, 3500);
      });
    }

    root.querySelectorAll('[data-check]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.getAttribute('data-check');
        if (cb.checked) local.checkedIds.add(id);
        else local.checkedIds.delete(id);
        window.SB.renderCurrentRoute();
      });
    });

    root.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        local.selectedId = btn.getAttribute('data-open');
        local.reasonError = '';
        if (window.innerWidth < 768) local.sheetOpen = true;
        window.SB.renderCurrentRoute();
      });
    });

    const closeSheet = () => {
      local.sheetOpen = false;
      const p = document.getElementById('detail-panel');
      const b = document.getElementById('detail-backdrop');
      if (p) p.classList.remove('sheet-open');
      if (b) b.classList.remove('open');
    };
    const closeBtn = document.getElementById('detail-close-btn');
    const bd = document.getElementById('detail-backdrop');
    if (closeBtn) closeBtn.addEventListener('click', closeSheet);
    if (bd) bd.addEventListener('click', closeSheet);

    const approveBtn = document.getElementById('approve-single-btn');
    if (approveBtn && active) {
      approveBtn.addEventListener('click', () => applyDecision([active.id], 'approve', ''));
    }

    const rejectBtn = document.getElementById('reject-single-btn');
    if (rejectBtn && active) {
      rejectBtn.addEventListener('click', () => {
        const ta = document.getElementById('reject-reason');
        const txt = (ta ? ta.value : '').trim();
        if (!txt) {
          local.reasonError = 'Please enter a short reason telling Engineering what to fix before rejecting.';
          window.SB.renderCurrentRoute();
          const ta2 = document.getElementById('reject-reason');
          if (ta2) ta2.focus();
          return;
        }
        applyDecision([active.id], 'reject', txt);
      });
    }

    const restoreBtn = document.getElementById('restore-pending-btn');
    if (restoreBtn && active) {
      restoreBtn.addEventListener('click', () => {
        active.status = 'pending';
        active.reasonTag = 'Reactivated';
        active.reasonTone = 'amber';
        local.status = 'pending';
        shell.showToast(`${active.id} moved back to Pending approval`, null, 4000);
        window.SB.renderCurrentRoute();
      });
    }

    const bulkApp = document.getElementById('bulk-approve-btn');
    if (bulkApp) {
      bulkApp.addEventListener('click', () => {
        const ids = [...local.checkedIds].filter((id) => filtered.some((r) => r.id === id));
        if (ids.length) applyDecision(ids, 'approve', '');
      });
    }

    const bulkRej = document.getElementById('bulk-reject-btn');
    if (bulkRej) {
      bulkRej.addEventListener('click', async () => {
        const ids = [...local.checkedIds].filter((id) => filtered.some((r) => r.id === id));
        const ok = await shell.openConfirm({
          title: `Reject ${ids.length} selected submissions?`,
          body: 'Each item will be flagged in the immutable audit trail and sent back to Engineering.',
          okLabel: `Reject ${ids.length}`,
          iconName: 'xCircle'
        });
        if (ok) applyDecision(ids, 'reject', 'Bulk rejection by CEO');
      });
    }

    root.querySelectorAll('[data-open-doc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        shell.showToast(`Opened specification sheet for ${btn.getAttribute('data-open-doc')}`, null, 3500);
      });
    });
  };
})();
