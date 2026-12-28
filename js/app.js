/* ==========================================================================
   SIEME BEE ERP — Router & Application Bootstrap
   ========================================================================== */
(function () {
  window.SB = window.SB || {};

  const ROUTE_META = {
    'management-kpi': { section: 'Executive', label: 'Management KPI' },
    'approvals': { section: 'Executive', label: 'CEO Approvals' },
    'alerts': { section: 'Executive', label: 'Open Alerts' },
    'audit': { section: 'Executive', label: 'Audit & Exceptions' },
    'production': { section: 'Operations', label: 'Production' },
    'job-work': { section: 'Operations', label: 'Job Work' },
    'quality': { section: 'Operations', label: 'Quality' },
    'traceability': { section: 'Operations', label: 'Pump Traceability' },
    'inventory': { section: 'Supply', label: 'Inventory' },
    'procurement': { section: 'Supply', label: 'Procurement' },
    'accountability': { section: 'Supply', label: 'Accountability' }
  };

  let suppressedHash = null;
  let lastRenderedRoute = null;

  function animateView(root, { isRouteChange } = {}) {
    if (!root) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (isRouteChange) {
      root.classList.remove('pg-enter');
      void root.offsetWidth;
      root.classList.add('pg-enter');
    }

    const cards = root.querySelectorAll(
      '.page-head, .stat-card, .card, .detail-panel, .state-card, .trace-hero, .trace-lookup-card, .trace-chain-card, .handover-card, .mini-tile, .medora-zone-right'
    );
    let cardIdx = 0;
    cards.forEach((el) => {
      if (el.classList.contains('mc-reveal') || el.closest('.mc-card')) return;
      el.classList.add('pg-reveal');
      el.style.setProperty('--pg-delay', `${Math.min(cardIdx * 32, 224)}ms`);
      cardIdx += 1;
    });

    const rows = root.querySelectorAll('.approval-row, .decision-row, .step-btn, .data-table tbody tr');
    rows.forEach((el, idx) => {
      if (idx >= 10) return;
      el.classList.add('pg-row-in');
      el.style.setProperty('--pg-delay', `${Math.min(idx * 24, 216)}ms`);
    });

    const bars = root.querySelectorAll(
      '.meter-fill, .stat-bar-fill, .zone3-ux-fill, .viz-bullet-fill, .viz-lolli-stem, .mc-stat-bar-fill'
    );
    bars.forEach((el, idx) => {
      el.classList.add('pg-bar-grow');
      el.style.setProperty('--pg-delay', `${Math.min(60 + idx * 20, 240)}ms`);
    });

    const vizEls = root.querySelectorAll(
      '.stat-viz svg, .kpi-viz-slot svg, .viz-waffle, .viz-heatmap, .viz-hub-map, .handover-card-viz svg'
    );
    vizEls.forEach((el, idx) => {
      el.classList.add('pg-viz-in');
      el.style.setProperty('--pg-delay', `${Math.min(80 + idx * 24, 240)}ms`);
    });
  }

  function isRouteHash(hash) {
    return !hash || hash === '#' || hash.startsWith('#/');
  }

  function parseHash() {
    const raw = (window.location.hash || '#/management-kpi').replace(/^#\/?/, '');
    const [path, queryStr] = raw.split('?');
    const route = ROUTE_META[path] ? path : 'management-kpi';
    return { route, params: new URLSearchParams(queryStr || '') };
  }

  function buildRouteHash(route, paramsObj) {
    const qs = new URLSearchParams();
    Object.entries(paramsObj || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') qs.set(key, String(value));
    });
    const query = qs.toString();
    return `#/${route}${query ? `?${query}` : ''}`;
  }

  function replaceRouteParams(route, paramsObj) {
    const next = buildRouteHash(route, paramsObj);
    if (window.location.hash === next) return;
    try {
      window.history.replaceState(window.history.state, '', next);
    } catch {
      suppressedHash = next;
      window.location.replace(next);
    }
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      renderCurrentRoute({ isNavigation: true });
    } else {
      window.location.hash = hash;
    }
  }

  function renderCurrentRoute(options = {}) {
    const { shell, screens, store } = window.SB;
    const isNavigation = options.isNavigation === true;
    let route = shell.uiState.currentRoute || 'management-kpi';
    let params = new URLSearchParams();
    if (isNavigation) {
      const parsed = parseHash();
      route = parsed.route;
      params = parsed.params;
    }
    shell.uiState.currentRoute = route;
    const meta = ROUTE_META[route] || ROUTE_META['management-kpi'];

    const root = document.getElementById('view-root');
    if (!root) return;

    if (store.simulateError) {
      shell.syncChrome(meta.section, meta.label);
      shell.renderErrorState(() => renderCurrentRoute(options));
      return;
    }

    const renderer = screens[route] || screens['management-kpi'];
    renderer(root, params, { isNavigation });
    animateView(root, { isRouteChange: isNavigation || route !== lastRenderedRoute });
    lastRenderedRoute = route;
    shell.syncChrome(meta.section, meta.label);
    document.title = `SIEME BEE ERP · ${meta.label}`;
  }

  function previewLoading() {
    const root = document.getElementById('view-root');
    if (!root) return;
    root.innerHTML = window.SB.shell.renderSkeleton();
    setTimeout(() => renderCurrentRoute(), 1200);
  }

  function startClock() {
    setInterval(() => {
      const now = window.SB.currentTimeHHMM();
      window.SB.store.lastUpdated = now;
      const el = document.getElementById('dock-clock');
      if (el) el.textContent = now;
    }, 30000);
  }

  window.SB.ROUTE_META = ROUTE_META;
  window.SB.animateView = animateView;
  window.SB.renderCurrentRoute = renderCurrentRoute;
  window.SB.previewLoading = previewLoading;
  window.SB.navigate = navigate;
  window.SB.buildRouteHash = buildRouteHash;
  window.SB.replaceRouteParams = replaceRouteParams;

  document.addEventListener('DOMContentLoaded', () => {
    window.SB.shell.initShell();
    renderCurrentRoute({ isNavigation: true });
    startClock();
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash;
      if (suppressedHash !== null && hash === suppressedHash) {
        suppressedHash = null;
        return;
      }
      if (!isRouteHash(hash)) return;
      window.scrollTo({ top: 0, behavior: 'auto' });
      renderCurrentRoute({ isNavigation: true });
    });
  });
})();
