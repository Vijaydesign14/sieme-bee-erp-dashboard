/* ==========================================================================
   SIEME BEE ERP — App Shell, Navigation, Timeframe Tabs, Toast & Dialogs
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  const { icon, store, esc, getApprovalCounts, getAlertCounts, getPeriodData } = window.SB;

  const uiState = {
    sidebarCollapsed: false,
    drawerOpen: false,
    sidebarMode: 'plant',
    currentRoute: 'management-kpi',
    approvalTab: 'items',
    loading: false
  };

  function countBadge(count, activeTone = 'info') {
    const cls = count > 0 ? `badge-${activeTone}` : 'badge-zero';
    return `<span class="badge-count num ${cls}">${count}</span>`;
  }

  function formatStockCr(val) {
    return val ? `₹${(val / 10000000).toFixed(2)} Cr` : '₹12.48 Cr';
  }

  // ---------- Render Sidebar Navigation (Medora OS Floating Pills) ----------
  function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;

    const ac = getApprovalCounts();
    const al = getAlertCounts();
    const r = uiState.currentRoute;
    const isAppr = r === 'approvals' || r === 'audit';
    const unitsOut = (store.jobWork && store.jobWork.unitsOut) || 125;
    const blockedLots = store.quality ? (store.quality.heldOnHold + store.quality.heldRejected) : 0;
    const readyPct = (store.mrp && store.mrp.readyPct) || 88;
    const tracePct = (store.traceability && store.traceability.coveragePct) || 99.2;
    const latePO = (store.procurement && store.procurement.overduePOs) || 0;
    const excCount = (store.accountability && store.accountability.exceptionsTotal) || 0;
    const stockCr = store.stock ? `₹${store.stock.totalCr.toFixed(2)} Cr` : '₹12.48 Cr';

    const sections = {
      exec: {
        label: 'Executive',
        items: [
          { route: 'management-kpi', label: 'Management KPI', ic: 'barChart', meta: `${readyPct}%`, tone: 'lime', active: r === 'management-kpi' },
          { route: 'approvals', label: 'CEO Approvals', ic: 'checkCircle', meta: `${ac.pendingTotal} wait`, tone: ac.pendingTotal > 0 ? 'amber' : '', active: isAppr },
          { route: 'alerts', label: 'Open Alerts', ic: 'bell', meta: `${al.openTotal} high`, tone: al.openTotal > 0 ? 'is-red' : '', active: r === 'alerts', isAlert: true }
        ]
      },
      ops: {
        label: 'Plant Ops',
        items: [
          { route: 'production', label: 'Production', ic: 'factory', meta: `${readyPct}%`, tone: '', active: r === 'production' },
          { route: 'job-work', label: 'Job Work', ic: 'truck', meta: `${unitsOut} DC`, tone: '', active: r === 'job-work' },
          { route: 'quality', label: 'Quality', ic: 'clipboardCheck', meta: `${blockedLots} lots`, tone: 'amber', active: r === 'quality' },
          { route: 'traceability', label: 'Traceability', ic: 'qrCode', meta: `${tracePct}%`, tone: '', active: r === 'traceability' }
        ]
      },
      supply: {
        label: 'Supply',
        items: [
          { route: 'inventory', label: 'Inventory', ic: 'warehouse', meta: stockCr, tone: '', active: r === 'inventory' },
          { route: 'procurement', label: 'Procurement', ic: 'shoppingCart', meta: `${latePO} late`, tone: 'is-red', active: r === 'procurement' },
          { route: 'accountability', label: 'Accountability', ic: 'shieldCheck', meta: `${excCount} exc`, tone: '', active: r === 'accountability' }
        ]
      }
    };

    const ordered = uiState.sidebarMode === 'supply'
      ? [sections.exec, sections.supply, sections.ops]
      : [sections.exec, sections.ops, sections.supply];

    nav.innerHTML = ordered.map((sec) => `
      <div class="nav-section">
        <p class="nav-section-label">${sec.label}</p>
        ${sec.items.map((item) => {
          const pillToneCls = item.tone === 'lime'
            ? 'is-lime'
            : item.tone === 'amber'
              ? 'is-amber'
              : item.tone === 'is-red'
                ? 'is-red'
                : '';
          return `
            <div class="nav-pill-row">
              <a href="#/${item.route}" class="nav-item ${item.isAlert ? 'nav-alerts' : ''} ${item.active ? 'active' : ''}" data-tip="${esc(item.label)}${item.meta ? ` (${esc(item.meta)})` : ''}" ${item.active ? 'aria-current="page"' : ''}>
                <span class="nav-item-icon">${icon(item.ic, 17)}</span>
                <span class="nav-item-label">${esc(item.label)}</span>
                ${item.meta ? `<span class="nav-meta-pill ${pillToneCls}">${esc(item.meta)}</span>` : ''}
              </a>
              ${item.active ? `
                <a href="${item.route === 'management-kpi' ? '#/approvals' : '#/management-kpi'}" class="nav-active-cap" title="${item.route === 'management-kpi' ? 'Go to Approvals' : 'Back to Overview'}" aria-label="${item.route === 'management-kpi' ? 'Go to Approvals' : 'Back to Overview'}">
                  ${icon(item.route === 'management-kpi' ? 'arrowUpRight' : 'x', 14)}
                </a>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `).join('');

    document.querySelectorAll('[data-sidebar-mode]').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.getAttribute('data-sidebar-mode') === uiState.sidebarMode));
    });

    bindRailTooltips();
  }

  function isRailMode() {
    const w = window.innerWidth;
    if (w >= 768 && w <= 1279) return true;
    return uiState.sidebarCollapsed && w >= 1280;
  }

  function bindRailTooltips() {
    const tooltip = document.getElementById('rail-tooltip');
    if (!tooltip) return;
    document.querySelectorAll('.sidebar [data-tip]').forEach((el) => {
      const show = () => {
        if (!isRailMode()) return;
        const rect = el.getBoundingClientRect();
        tooltip.textContent = el.getAttribute('data-tip');
        tooltip.hidden = false;
        tooltip.style.top = `${rect.top + rect.height / 2 - 14}px`;
        tooltip.style.left = `${rect.right + 10}px`;
      };
      const hide = () => { tooltip.hidden = true; };
      el.addEventListener('mouseenter', show);
      el.addEventListener('focus', show);
      el.addEventListener('mouseleave', hide);
      el.addEventListener('blur', hide);
    });
  }

  // ---------- Update Topbar Breadcrumb, Bell, & Mobile Bottom Bar ----------
  function syncChrome(sectionOrLabel, maybeLabel) {
    const ac = getApprovalCounts();
    const al = getAlertCounts();
    const section = maybeLabel ? sectionOrLabel : 'Executive';
    const routeLabel = maybeLabel || sectionOrLabel || 'Management KPI';

    const bp = document.getElementById('bc-prefix');
    const bc = document.getElementById('bc-current');
    if (bp) bp.textContent = section;
    if (bc) bc.textContent = routeLabel;

    const notifBtn = document.getElementById('notif-btn');
    const notifDot = document.getElementById('notif-dot');
    if (notifBtn) notifBtn.setAttribute('aria-label', `Open alerts (${al.openTotal} open, ${al.critical} critical)`);
    if (notifDot) notifDot.style.display = al.openTotal > 0 ? 'block' : 'none';

    const mbbAppr = document.getElementById('mbb-approvals-count');
    const mbbApprWrap = document.getElementById('mbb-approvals');
    const mbbAlert = document.getElementById('mbb-alerts-count');
    if (mbbAppr) mbbAppr.textContent = ac.pendingTotal;
    if (mbbApprWrap) mbbApprWrap.classList.toggle('is-clear', ac.pendingTotal === 0);
    if (mbbAlert) mbbAlert.textContent = al.openTotal;

    const dockClock = document.getElementById('dock-clock');
    const dockSummary = document.getElementById('dock-summary');
    const dockCta = document.getElementById('dock-cta');
    const dockCtaLabel = document.getElementById('dock-cta-label');
    const readyPct = store.mrp && store.mrp.readinessPct ? store.mrp.readinessPct : 88;
    if (dockClock) dockClock.textContent = store.lastUpdated || window.SB.currentTimeHHMM();
    if (dockSummary) {
      dockSummary.textContent = `CEO · ${ac.pendingTotal} pending approval${ac.pendingTotal === 1 ? '' : 's'} · ${al.openTotal} open alerts · ${readyPct}% readiness.`;
    }
    if (dockCta && dockCtaLabel) {
      if (uiState.currentRoute === 'approvals') {
        dockCta.setAttribute('href', '#/alerts');
        dockCtaLabel.textContent = `Review Open Alerts (${al.openTotal})`;
      } else if (uiState.currentRoute === 'alerts') {
        dockCta.setAttribute('href', '#/traceability');
        dockCtaLabel.textContent = 'Open Pump Traceability';
      } else {
        dockCta.setAttribute('href', '#/approvals');
        dockCtaLabel.textContent = `Open CEO Approvals (${ac.pendingTotal})`;
      }
    }

    renderSidebar();
  }

  // ---------- Figma Timeframe Tabs: [Weekly | Monthly | Yearly] ----------
  function renderTimeframeTabs() {
    const opts = [
      { id: 'week', label: 'Weekly' },
      { id: 'month', label: 'Monthly' },
      { id: 'year', label: 'Yearly' }
    ];
    const activePeriod = store.period === 'half' ? 'month' : store.period;
    return `
      <div class="period-group" role="tablist" aria-label="Timeframe">
        ${opts.map((o) => `
          <button type="button" class="period-btn" role="tab" data-period="${o.id}" aria-selected="${activePeriod === o.id}" aria-pressed="${activePeriod === o.id}">${o.label}</button>
        `).join('')}
      </div>
      <div class="period-select-wrap">
        <label for="mobile-period-select" class="visually-hidden">Select timeframe</label>
        <select id="mobile-period-select" class="period-select" data-period-select>
          ${opts.map((o) => `<option value="${o.id}" ${activePeriod === o.id ? 'selected' : ''}>${o.label}</option>`).join('')}
        </select>
      </div>
    `;
  }

  // Backward-compatible wrapper for any screen calling renderStatusBanner
  function renderStatusBanner() {
    return '';
  }

  function renderPeriodBar(actionButtonHtml = '', extraNote = '', options = {}) {
    const pd = getPeriodData();
    const note = options.scopeLabel
      ? `${esc(options.scopeLabel)}${extraNote ? ` · ${esc(extraNote)}` : ''}`
      : `${esc(pd.label)}${extraNote ? ` · ${esc(extraNote)}` : ''}`;
    return `
      <div class="toolbar-row">
        <div class="toolbar-left">
          ${renderTimeframeTabs()}
          ${actionButtonHtml}
        </div>
        <span class="showing-label">${note}</span>
      </div>
    `;
  }

  function bindPeriodControls() {}

  function setPeriod(period) {
    if (!store.periodData[period] || store.period === period) return;
    store.period = period;
    window.SB.renderCurrentRoute();
  }

  // ---------- Loading Skeleton & Error State ----------
  function renderSkeleton() {
    return `
      <div class="card" aria-busy="true" aria-label="Loading dashboard">
        <div class="skeleton skel-line" style="width:30%"></div>
        <div class="skeleton skel-lg" style="width:55%"></div>
        <div class="skeleton skel-line" style="width:70%"></div>
      </div>
      <div class="grid-4">
        ${[1, 2, 3, 4].map(() => `
          <div class="stat-card">
            <div class="skeleton skel-line" style="width:55%"></div>
            <div class="skeleton skel-lg"></div>
            <div class="skeleton skel-line" style="width:80%"></div>
          </div>
        `).join('')}
      </div>
      <div class="grid-charts-main">
        <div class="card"><div class="skeleton skel-chart"></div></div>
        <div class="card"><div class="skeleton skel-chart"></div></div>
      </div>
    `;
  }

  function renderErrorState(onRetry) {
    const root = document.getElementById('view-root');
    if (!root) return;
    root.innerHTML = `
      <section class="state-card state-card-error" role="alert">
        <div class="icon-tile-sm icon-tile-red">${icon('alertTriangle', 22)}</div>
        <h2 class="state-title">Could not load live plant data</h2>
        <p class="state-desc">The ERP connection timed out while refreshing KPIs. Your saved approvals and audit records are safe.</p>
        <button type="button" class="btn btn-primary" id="retry-load-btn">Retry loading</button>
      </section>
    `;
    const btn = document.getElementById('retry-load-btn');
    if (btn) {
      btn.addEventListener('click', () => {
        store.simulateError = false;
        onRetry();
      });
    }
  }

  // ---------- Toast + 10-second Undo ----------
  let toastTimer = null;
  function showToast(message, undoFn = null, durationMs = 10000) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    if (toastTimer) clearTimeout(toastTimer);
    region.innerHTML = '';

    const el = document.createElement('div');
    el.className = 'toast';
    let remaining = Math.round(durationMs / 1000);
    el.innerHTML = `
      <span class="toast-msg">${icon('checkCircle', 18)}<span>${esc(message)}</span></span>
      ${undoFn ? `<button type="button" class="toast-undo" id="toast-undo-btn">Undo (${remaining} s)</button>` : ''}
    `;
    region.appendChild(el);

    if (undoFn) {
      const btn = el.querySelector('#toast-undo-btn');
      const tick = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearInterval(tick);
          return;
        }
        if (btn) btn.textContent = `Undo (${remaining} s)`;
      }, 1000);
      btn.addEventListener('click', () => {
        clearInterval(tick);
        clearTimeout(toastTimer);
        region.innerHTML = '';
        undoFn();
      });
    }

    toastTimer = setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, durationMs);
  }

  // ---------- Native <dialog> Confirm Modal ----------
  function openConfirm({ title, body, okLabel = 'Confirm', iconName = 'shieldCheck' }) {
    return new Promise((resolve) => {
      const dlg = document.getElementById('confirm-dialog');
      if (!dlg || typeof dlg.showModal !== 'function') {
        resolve(window.confirm(`${title}\n\n${body}`));
        return;
      }
      if (dlg.open) {
        resolve(false);
        return;
      }
      const okBtn = document.getElementById('confirm-dialog-ok');
      const cancelBtn = dlg.querySelector('button[value="cancel"]');
      document.getElementById('confirm-dialog-title').textContent = title;
      document.getElementById('confirm-dialog-body').textContent = body;
      okBtn.textContent = okLabel;
      document.getElementById('confirm-dialog-icon').innerHTML = icon(iconName, 22);

      let confirmed = false;
      const onOkClick = () => { confirmed = true; };
      const onCancel = () => {
        confirmed = false;
        dlg.returnValue = 'cancel';
      };
      const onClose = () => {
        okBtn.removeEventListener('click', onOkClick);
        dlg.removeEventListener('cancel', onCancel);
        dlg.removeEventListener('close', onClose);
        const result = confirmed && dlg.returnValue === 'confirm';
        dlg.returnValue = '';
        resolve(result);
      };
      okBtn.addEventListener('click', onOkClick);
      dlg.addEventListener('cancel', onCancel);
      dlg.addEventListener('close', onClose);

      dlg.returnValue = '';
      dlg.showModal();
      if (cancelBtn) cancelBtn.focus();
    });
  }

  // ---------- CSV Report Export ----------
  function downloadReportCSV(filename, headers, rows) {
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 500);
    showToast(`Downloaded ${filename}`, null, 4000);
  }

  function focusMainContent() {
    const main = document.getElementById('main-content');
    if (!main) return;
    main.focus({ preventScroll: true });
    const topbar = document.getElementById('topbar');
    const offset = topbar ? topbar.getBoundingClientRect().height : 0;
    const top = main.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  }

  function resolveSearchTarget(raw) {
    const build = window.SB.buildRouteHash;
    const upper = raw.toUpperCase();
    if (store.traceability.pumps[upper] || upper.startsWith('SP5-')) {
      return { hash: build('traceability', { serial: upper }) };
    }
    if (upper.includes('PUMP')) {
      return { hash: build('traceability', {}), toast: `Searched for "${raw}"` };
    }
    const lower = raw.toLowerCase();
    const matches = store.approvals.filter((r) => `${r.id} ${r.title} ${r.subtitle}`.toLowerCase().includes(lower));
    const rec = matches.find((r) => r.id.toLowerCase() === lower)
      || matches.find((r) => r.status === 'pending')
      || matches[0];
    if (rec) {
      return {
        hash: build('approvals', { tab: rec.tab, status: rec.status === 'pending' ? null : rec.status, q: raw }),
        toast: `Searched for "${raw}"`
      };
    }
    return { hash: build('approvals', { q: raw }), toast: `No approval record matches "${raw}"` };
  }

  function setDrawerOpen(open) {
    uiState.drawerOpen = open;
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('drawer-backdrop');
    const mb = document.getElementById('mobile-menu-btn');
    if (sb) sb.classList.toggle('open', open);
    if (bd) bd.classList.toggle('open', open);
    if (mb) mb.setAttribute('aria-expanded', String(open));
    if (open) {
      const closeBtn = document.getElementById('drawer-close-btn');
      if (closeBtn) closeBtn.focus();
    } else if (mb && window.innerWidth < 768) {
      mb.focus();
    }
  }

  function initShell() {
    const brandSlot = document.getElementById('brand-logo-slot');
    if (brandSlot) brandSlot.innerHTML = icon('brand', 22);
    const collapseIcon = document.getElementById('sidebar-collapse-icon');
    if (collapseIcon) collapseIcon.innerHTML = icon('panelLeft', 16);
    const drawerCloseIcon = document.getElementById('drawer-close-icon');
    if (drawerCloseIcon) drawerCloseIcon.innerHTML = icon('x', 18);
    const mobileMenuIcon = document.getElementById('mobile-menu-icon');
    if (mobileMenuIcon) mobileMenuIcon.innerHTML = icon('menu', 18);
    const searchIcon = document.getElementById('global-search-icon');
    if (searchIcon) searchIcon.innerHTML = icon('search', 16);
    const bellIcon = document.getElementById('notif-bell-icon');
    if (bellIcon) bellIcon.innerHTML = icon('bell', 18);
    const logoutIcon = document.getElementById('logout-icon');
    if (logoutIcon) logoutIcon.innerHTML = icon('exit', 14);
    const mbbApprIcon = document.getElementById('mbb-approvals-icon');
    if (mbbApprIcon) mbbApprIcon.innerHTML = icon('checkCircle', 18);
    const mbbAlertIcon = document.getElementById('mbb-alerts-icon');
    if (mbbAlertIcon) mbbAlertIcon.innerHTML = icon('bell', 18);
    const dockCtaIcon = document.getElementById('dock-cta-icon');
    if (dockCtaIcon) dockCtaIcon.innerHTML = icon('arrowUpRight', 15);

    document.querySelectorAll('[data-sidebar-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-sidebar-mode');
        if (mode && mode !== uiState.sidebarMode) {
          uiState.sidebarMode = mode;
          renderSidebar();
        }
      });
    });

    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        uiState.sidebarCollapsed = !uiState.sidebarCollapsed;
        document.getElementById('app-shell').classList.toggle('sidebar-collapsed', uiState.sidebarCollapsed);
        collapseBtn.setAttribute('aria-expanded', String(!uiState.sidebarCollapsed));
        collapseBtn.setAttribute('aria-label', uiState.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
        collapseBtn.setAttribute('title', uiState.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
      });
    }

    document.getElementById('mobile-menu-btn').addEventListener('click', () => setDrawerOpen(true));
    document.getElementById('drawer-close-btn').addEventListener('click', () => setDrawerOpen(false));
    document.getElementById('drawer-backdrop').addEventListener('click', () => setDrawerOpen(false));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && uiState.drawerOpen) setDrawerOpen(false);
    });

    document.getElementById('notif-btn').addEventListener('click', () => {
      window.location.hash = '#/alerts';
    });

    const umBtn = document.getElementById('user-menu-btn');
    const umMenu = document.getElementById('user-menu');
    umBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = umMenu.hidden;
      umMenu.hidden = !open;
      umBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', () => {
      umMenu.hidden = true;
      umBtn.setAttribute('aria-expanded', 'false');
    });
    umMenu.querySelectorAll('[data-nav]').forEach((item) => {
      item.addEventListener('click', () => {
        umMenu.hidden = true;
        window.location.hash = item.getAttribute('data-nav');
      });
    });

    document.getElementById('simulate-loading-btn').addEventListener('click', () => {
      umMenu.hidden = true;
      window.SB.previewLoading();
    });
    document.getElementById('simulate-error-btn').addEventListener('click', () => {
      umMenu.hidden = true;
      store.simulateError = true;
      window.SB.renderCurrentRoute();
    });

    document.getElementById('logout-btn').addEventListener('click', async () => {
      const ok = await openConfirm({
        title: 'Sign out of SIEME BEE ERP?',
        body: 'You are signed in as Executive Management (CEO). Any unsubmitted rejection reasons will be discarded.',
        okLabel: 'Sign out',
        iconName: 'logOut'
      });
      if (ok) showToast('Signed out (demo mode — session preserved)', null, 4000);
    });

    const gs = document.getElementById('global-search');
    gs.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const raw = gs.value.trim();
      if (!raw) return;
      e.preventDefault();
      const target = resolveSearchTarget(raw);
      if (target.toast) showToast(target.toast, null, 3500);
      window.SB.navigate(target.hash);
    });

    const skipLink = document.querySelector('.skip-link');
    if (skipLink) {
      skipLink.addEventListener('click', (e) => {
        e.preventDefault();
        focusMainContent();
      });
    }

    const viewRoot = document.getElementById('view-root');
    viewRoot.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-period]');
      if (btn && viewRoot.contains(btn)) setPeriod(btn.getAttribute('data-period'));
    });
    viewRoot.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-period-select]');
      if (sel && viewRoot.contains(sel)) setPeriod(sel.value);
    });

    document.getElementById('sidebar-nav').addEventListener('click', (e) => {
      if (e.target.closest('a.nav-item') && window.innerWidth < 768) {
        setDrawerOpen(false);
      }
    });

    initCommandPalette();
  }

  function initCommandPalette() {
    const dlg = document.getElementById('cmd-palette');
    const input = document.getElementById('cmd-input');
    const list = document.getElementById('cmd-results');
    const countEl = document.getElementById('cmd-count');
    const iconSlot = document.getElementById('cmd-search-icon');
    if (!dlg || !input || !list) return;
    if (iconSlot) iconSlot.innerHTML = icon('search', 18);

    let scope = 'all';
    let selectedIdx = 0;
    let flatItems = [];

    const SCREENS = [
      { title: 'Management KPI', sub: 'Operations Command Center · PPV, stock, health', hash: '#/management-kpi', ic: 'barChart' },
      { title: 'CEO Approvals', sub: 'Pending items, BOMs, and POs', hash: '#/approvals', ic: 'checkCircle' },
      { title: 'Open Alerts', sub: 'Critical & warning shop-floor alerts', hash: '#/alerts', ic: 'bell' },
      { title: 'Audit & Exceptions', sub: 'Immutable audit trail & exceptions', hash: '#/audit', ic: 'audit' },
      { title: 'Production', sub: 'Orders, WIP, shortages, Run MRP', hash: '#/production', ic: 'factory' },
      { title: 'Job Work', sub: 'Subcontractor challans & aging', hash: '#/job-work', ic: 'truck' },
      { title: 'Quality', sub: 'Incoming QC rejections & waiting lots', hash: '#/quality', ic: 'clipboardCheck' },
      { title: 'Pump Traceability', sub: 'Serial lookup & upstream/downstream chain', hash: '#/traceability', ic: 'qrCode' },
      { title: 'Inventory', sub: 'Warehouse stock value & aging', hash: '#/inventory', ic: 'warehouse' },
      { title: 'Procurement', sub: 'Open POs, OTD & 3-way match', hash: '#/procurement', ic: 'shoppingCart' },
      { title: 'Accountability', sub: 'Sign-off SLAs & exceptions', hash: '#/accountability', ic: 'shieldCheck' }
    ];

    function renderResults() {
      const q = input.value.trim().toLowerCase();
      const groups = [];
      const build = window.SB.buildRouteHash;

      if (scope === 'all' || scope === 'approvals') {
        const appr = store.approvals
          .filter((r) => !q || `${r.id} ${r.title} ${r.subtitle}`.toLowerCase().includes(q))
          .slice(0, 5)
          .map((r) => ({
            title: `${r.id} · ${r.title}`,
            sub: `${r.subtitle} · ${r.status}`,
            badge: r.reasonTag,
            tone: r.reasonTone || 'info',
            ic: 'checkCircle',
            hash: build('approvals', { tab: r.tab, status: r.status === 'pending' ? null : r.status, q: r.id })
          }));
        if (appr.length) groups.push({ label: 'Approvals', items: appr });
      }

      if (scope === 'all' || scope === 'pumps') {
        const pumps = Object.values(store.traceability.pumps)
          .filter((p) => !q || `${p.serial} ${p.model} ${p.mainVendor}`.toLowerCase().includes(q))
          .map((p) => ({
            title: p.serial,
            sub: `${p.model} · ${p.mainVendor}`,
            badge: p.assembledOn,
            tone: 'green',
            ic: 'qrCode',
            hash: build('traceability', { serial: p.serial })
          }));
        if (pumps.length) groups.push({ label: 'Pump Serials', items: pumps });
      }

      if (scope === 'all' || scope === 'screens') {
        const scr = SCREENS
          .filter((s) => !q || `${s.title} ${s.sub}`.toLowerCase().includes(q))
          .slice(0, scope === 'screens' ? 11 : 4)
          .map((s) => ({ title: s.title, sub: s.sub, badge: 'Screen', tone: 'neutral', ic: s.ic, hash: s.hash }));
        if (scr.length) groups.push({ label: 'Screens', items: scr });
      }

      flatItems = groups.flatMap((g) => g.items);
      if (selectedIdx >= flatItems.length) selectedIdx = 0;

      if (!flatItems.length) {
        list.innerHTML = `<div style="padding:24px;text-align:center;color:var(--mute);font-size:var(--text-sm)">No matching records found.</div>`;
      } else {
        let idx = 0;
        list.innerHTML = groups.map((g) => `
          <div class="cmd-group-title">${esc(g.label)}</div>
          ${g.items.map((item) => {
            const cur = idx++;
            return `
              <button type="button" class="cmd-item ${cur === selectedIdx ? 'is-selected' : ''}" role="option" aria-selected="${cur === selectedIdx}" data-cmd-idx="${cur}">
                <span class="cmd-item-main">
                  <span class="cmd-item-icon">${icon(item.ic, 15)}</span>
                  <span>
                    <span class="cmd-item-title" style="display:block">${esc(item.title)}</span>
                    <span class="cmd-item-sub" style="display:block">${esc(item.sub)}</span>
                  </span>
                </span>
                <span class="pill pill-${item.tone}">${esc(item.badge)}</span>
              </button>
            `;
          }).join('')}
        `).join('');
      }
      if (countEl) countEl.textContent = `${flatItems.length} ${flatItems.length === 1 ? 'result' : 'results'}`;
    }

    function openPalette(prefill = '') {
      if (dlg.open || typeof dlg.showModal !== 'function') return;
      input.value = prefill;
      selectedIdx = 0;
      renderResults();
      dlg.showModal();
      input.focus();
    }

    function activateSelected() {
      const item = flatItems[selectedIdx];
      if (!item) return;
      dlg.close();
      window.SB.navigate(item.hash);
    }

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dlg.open) dlg.close();
        else openPalette('');
      }
    });

    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });

    input.addEventListener('input', () => {
      selectedIdx = 0;
      renderResults();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (flatItems.length) {
          selectedIdx = (selectedIdx + 1) % flatItems.length;
          renderResults();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (flatItems.length) {
          selectedIdx = (selectedIdx - 1 + flatItems.length) % flatItems.length;
          renderResults();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        activateSelected();
      }
    });

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmd-idx]');
      if (!btn) return;
      selectedIdx = Number(btn.getAttribute('data-cmd-idx'));
      activateSelected();
    });

    dlg.querySelectorAll('[data-cmd-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        scope = btn.getAttribute('data-cmd-scope');
        dlg.querySelectorAll('[data-cmd-scope]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        selectedIdx = 0;
        renderResults();
        input.focus();
      });
    });
  }

  window.SB.shell = {
    uiState,
    countBadge,
    syncChrome,
    renderStatusBanner,
    renderTimeframeTabs,
    renderPeriodBar,
    bindPeriodControls,
    renderSkeleton,
    renderErrorState,
    showToast,
    openConfirm,
    downloadReportCSV,
    initShell
  };
})();
