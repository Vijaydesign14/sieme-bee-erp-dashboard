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
