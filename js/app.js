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
  let lastSliderRect = null;
  let lastSliderRoute = null;
  let sliderResizeBound = false;

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function supportsFinePointer() {
    return Boolean(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }

  function positionSliderEl(slider, activeBtn) {
    if (!slider || !activeBtn) return null;
    const w = activeBtn.offsetWidth;
    const x = activeBtn.offsetLeft;
    if (!w) return null;
    slider.style.width = `${w}px`;
    slider.style.transform = `translateX(${x}px)`;
    return { x, w };
  }

  function syncPeriodSliders(scopeRoot, { isRouteChange = false } = {}) {
    const host = scopeRoot || document.getElementById('view-root') || document;
    const groups = host.querySelectorAll('.period-group');
    if (!groups.length) return;

    const reduced = prefersReducedMotion();
    const curRoute = (window.SB.shell && window.SB.shell.uiState && window.SB.shell.uiState.currentRoute) || lastRenderedRoute;

    groups.forEach((group) => {
      let slider = group.querySelector('.pg-tab-slider');
      if (!slider) {
        slider = document.createElement('span');
        slider.className = 'pg-tab-slider';
        slider.setAttribute('aria-hidden', 'true');
        group.insertBefore(slider, group.firstChild);
      }
      group.classList.add('has-slider');

      const activeBtn = group.querySelector('.period-btn[aria-pressed="true"], .period-btn[aria-selected="true"]');
      if (!activeBtn) {
        slider.style.opacity = '0';
        return;
      }
      slider.style.opacity = '';

      const targetX = activeBtn.offsetLeft;
      const targetW = activeBtn.offsetWidth;
      const canGlide = !reduced && !isRouteChange && lastSliderRoute === curRoute && lastSliderRect && lastSliderRect.w > 0 && (lastSliderRect.x !== targetX || lastSliderRect.w !== targetW);

      if (canGlide) {
        slider.style.transition = 'none';
        slider.style.width = `${lastSliderRect.w}px`;
        slider.style.transform = `translateX(${lastSliderRect.x}px)`;
        void slider.offsetWidth;
        slider.style.transition = '';
        requestAnimationFrame(() => {
          const next = positionSliderEl(slider, activeBtn);
          if (next) {
            lastSliderRect = next;
            lastSliderRoute = curRoute;
          }
        });
      } else {
        requestAnimationFrame(() => {
          const next = positionSliderEl(slider, activeBtn);
          if (next) {
            lastSliderRect = next;
            lastSliderRoute = curRoute;
          }
        });
      }
    });

    if (!sliderResizeBound) {
      sliderResizeBound = true;
      let rafId = null;
      window.addEventListener('resize', () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          rafId = null;
          const view = document.getElementById('view-root');
          if (!view) return;
          view.querySelectorAll('.period-group.has-slider').forEach((g) => {
            const sl = g.querySelector('.pg-tab-slider');
            const ab = g.querySelector('.period-btn[aria-pressed="true"], .period-btn[aria-selected="true"]');
            const next = positionSliderEl(sl, ab);
            if (next) lastSliderRect = next;
          });
        });
      });
    }
  }

  function bindFocalSheen(root) {
    if (!root || prefersReducedMotion() || !supportsFinePointer()) return;
    root.querySelectorAll('.medora-kpi-card, .mc-card').forEach((card) => {
      if (card.dataset.sheenBound) return;
      card.dataset.sheenBound = '1';
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const mx = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        const my = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
        card.style.setProperty('--mx', `${mx.toFixed(1)}%`);
        card.style.setProperty('--my', `${my.toFixed(1)}%`);
      });
    });
  }

  function animateView(root, { isRouteChange } = {}) {
    if (!root) return;
    if (prefersReducedMotion()) {
      syncPeriodSliders(root, { isRouteChange: true });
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
      if (!isRouteChange && el.classList.contains('detail-panel')) return;
      el.classList.add('pg-reveal');
      el.style.setProperty('--pg-delay', `${Math.min(cardIdx * 32, 224)}ms`);
      cardIdx += 1;
    });

    // affectUI: crisp workflow panel feedback on in-page selection re-renders
    if (!isRouteChange) {
      root.querySelectorAll('.detail-panel').forEach((panel) => {
        panel.classList.remove('pg-panel-swap');
        void panel.offsetWidth;
        panel.classList.add('pg-panel-swap');
      });
    }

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

    // beUI: vertical SVG chart bar reveals (skip treemaps & horizontal threshold/goal tracks)
    const svgBars = root.querySelectorAll('.stat-viz svg rect, .kpi-viz-slot svg rect, .mc-mini-bars rect');
    let svgBarIdx = 0;
    svgBars.forEach((rect) => {
      if (rect.closest('.viz-treemap')) return;
      const fill = (rect.getAttribute('fill') || '').toUpperCase();
      if (fill === '#ECEEF0') return;
      const svg = rect.closest('svg');
      const vb = svg ? (svg.getAttribute('viewBox') || '') : '';
      if (/^0\s+0\s+180\s+36$/.test(vb.trim())) return;
      rect.classList.add('pg-bar-y');
      rect.style.setProperty('--pg-delay', `${Math.min(40 + svgBarIdx * 20, 220)}ms`);
      svgBarIdx += 1;
    });

    // beUI: subtle cell pop stagger for waffle & heatmap matrices
    const mapCells = root.querySelectorAll('.viz-waffle-cell, .viz-hm-cell');
    mapCells.forEach((cell, idx) => {
      cell.classList.add('pg-cell-pop');
      cell.style.setProperty('--pg-delay', `${Math.min(idx * 8, 220)}ms`);
    });

    const vizEls = root.querySelectorAll(
      '.stat-viz svg, .kpi-viz-slot svg, .viz-waffle, .viz-heatmap, .viz-hub-map, .handover-card-viz svg'
    );
    vizEls.forEach((el, idx) => {
      el.classList.add('pg-viz-in');
      el.style.setProperty('--pg-delay', `${Math.min(80 + idx * 24, 240)}ms`);
    });

    // HorizonX sliding tab indicator & OriginKit restrained pointer sheen
    syncPeriodSliders(root, { isRouteChange });
    bindFocalSheen(root);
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
