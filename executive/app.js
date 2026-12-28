/* ==========================================================================
   SIEME BEE ERP — Executive Charts & Metrics (80% Visual, 40+ Friendly)
   Uses ../js/data.js as the single source of truth. Zero invented data.
   ========================================================================== */
(function () {
  const { store, esc, formatCr, getApprovalCounts, getAlertCounts, getPeriodData } = window.SB;

  const state = {
    selectedCategory: null,
    chart7Tab: 'parts', // 'parts' | 'aging'
    largeText: false
  };

  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById('exec-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     SVG CHART 1: Purchase Spend vs Daily Budget (Vertical Bar Chart)
     ------------------------------------------------------------------------ */
  function renderSpendChart(pd) {
    const series = pd.ppvSeries || [];
    const plan = Number(pd.ppvPlan) || 3.5;
    const maxVal = Math.max(4.0, plan * 1.15, ...series.map((d) => d.val * 1.18));
    const yMax = Math.ceil(maxVal * 2) / 2; // round up to nearest 0.5

    const W = 600;
    const H = 265;
    const padL = 62;
    const padR = 24;
    const padT = 36;
    const padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const yPos = (v) => padT + plotH - (v / yMax) * plotH;

    // Horizontal grid ticks (0, 1, 2, 3, 4)
    const ticks = [];
    const step = yMax <= 4 ? 1 : 1;
    for (let v = 0; v <= yMax; v += step) {
      ticks.push(v);
    }
    if (ticks[ticks.length - 1] < yMax) ticks.push(yMax);

    const gridSvg = ticks
      .map((t) => {
        const y = yPos(t);
        return `
          <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E5E7EB" stroke-width="1"/>
          <text x="${padL - 10}" y="${(y + 5).toFixed(1)}" text-anchor="end" font-size="13" font-weight="700" fill="#4B5563">₹${t}</text>
        `;
      })
      .join('');

    const planY = yPos(plan);
    const barSlot = plotW / Math.max(1, series.length);
    const barW = Math.min(54, barSlot * 0.62);

    const barsSvg = series
      .map((d, idx) => {
        const cx = padL + idx * barSlot + barSlot / 2;
        const x = cx - barW / 2;
        const y = yPos(d.val);
        const h = Math.max(2, padT + plotH - y);
        const isOver = Boolean(d.over || d.val > plan);
        const fill = isOver ? '#DC2626' : '#1D4ED8';
        const label = `₹${d.val.toFixed(d.val % 1 === 0 ? 1 : 2).replace(/\.(\d)0$/, '.$1')}`;
        const labelInside = h >= 38;
        const labelY = labelInside ? y + 22 : y - 10;
        const labelColor = labelInside ? '#FFFFFF' : isOver ? '#991B1B' : '#111827';

        return `
          <g>
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="8" fill="${fill}"/>
            <text x="${cx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="800" fill="${labelColor}">${label}</text>
            <text x="${cx.toFixed(1)}" y="${(H - 16).toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#374151">${esc(d.label)}</text>
          </g>
        `;
      })
      .join('');

    const budgetLineSvg = `
      <line x1="${padL}" y1="${planY.toFixed(1)}" x2="${W - padR}" y2="${planY.toFixed(1)}" stroke="#111827" stroke-width="2.5" stroke-dasharray="7 5"/>
      <rect x="${padL + 6}" y="${(planY - 27).toFixed(1)}" width="146" height="22" rx="6" fill="#FFFFFF" stroke="#D5DCE2" stroke-width="1"/>
      <text x="${padL + 14}" y="${(planY - 12).toFixed(1)}" font-size="13" font-weight="800" fill="#111827">Budget ₹${plan.toFixed(2)} L</text>
    `;

    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Purchase spend in lakhs compared with daily budget of ₹${plan.toFixed(2)} lakhs">
        <text x="8" y="18" font-size="13" font-weight="700" fill="#4B5563">₹ Lakhs</text>
        ${gridSvg}
        ${budgetLineSvg}
        ${barsSvg}
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     SVG CHART 2B: Work-in-Progress Value (Aug → Nov Column + Trend Line)
     ------------------------------------------------------------------------ */
  function renderWipChart(wipSeries) {
    const W = 600;
    const H = 205;
    const padL = 56;
    const padR = 26;
    const padT = 34;
    const padB = 50;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const yMax = 15;
    const yPos = (v) => padT + plotH - (v / yMax) * plotH;

    const gridSvg = [0, 5, 10, 15]
      .map((t) => {
        const y = yPos(t);
        return `
          <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E5E7EB" stroke-width="1"/>
          <text x="${padL - 10}" y="${(y + 5).toFixed(1)}" text-anchor="end" font-size="13" font-weight="700" fill="#4B5563">₹${t}L</text>
        `;
      })
      .join('');

    const slot = plotW / wipSeries.length;
    const barW = 58;
    const points = [];

    const barsSvg = wipSeries
      .map((d, i) => {
        const cx = padL + i * slot + slot / 2;
        const y = yPos(d.val);
        const h = padT + plotH - y;
        points.push(`${cx.toFixed(1)},${y.toFixed(1)}`);
        const isLast = i === wipSeries.length - 1;
        const fill = isLast ? '#0D7A5F' : '#CBD5E1';
        const subUnits = String(d.sub || '').includes('unit') ? d.sub : `${d.sub} units`;

        return `
          <g>
            <rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="8" fill="${fill}"/>
            <text x="${cx.toFixed(1)}" y="${(y - 11).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="#111827">₹${d.val.toFixed(1)} L</text>
            <text x="${cx.toFixed(1)}" y="${(H - 28).toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#111827">${esc(d.label)}</text>
            <text x="${cx.toFixed(1)}" y="${(H - 10).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="600" fill="#4B5563">${esc(subUnits)}</text>
          </g>
        `;
      })
      .join('');

    const lineSvg = `
      <polyline points="${points.join(' ')}" fill="none" stroke="#111827" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${wipSeries
        .map((d, i) => {
          const cx = padL + i * slot + slot / 2;
          const y = yPos(d.val);
          return `<circle cx="${cx.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#FFFFFF" stroke="#111827" stroke-width="2.5"/>`;
        })
        .join('')}
    `;

    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Work-in-progress value growth from August ₹7.4 lakhs to November ₹12.6 lakhs">
        ${gridSvg}
        ${barsSvg}
        ${lineSvg}
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     SVG CHART 3: Interactive Inventory Donut Chart
     ------------------------------------------------------------------------ */
  function renderDonutSvg(categories) {
    const size = 210;
    const cx = size / 2;
    const cy = size / 2;
    const r = 78;
    const strokeW = 32;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = categories
      .map((c) => {
        const len = (c.pct / 100) * circ;
        const dash = `${Math.max(0, len - 2).toFixed(2)} ${circ.toFixed(2)}`;
        const isDimmed = state.selectedCategory && state.selectedCategory !== c.key;
        const isActive = state.selectedCategory === c.key;
        const sw = isActive ? strokeW + 6 : strokeW;
        const svg = `
          <circle
            class="donut-slice"
            data-cat-key="${esc(c.key)}"
            cx="${cx}"
            cy="${cy}"
            r="${r}"
            fill="none"
            stroke="${c.color}"
            stroke-width="${sw}"
            stroke-dasharray="${dash}"
            stroke-dashoffset="${(-offset).toFixed(2)}"
            transform="rotate(-90 ${cx} ${cy})"
            opacity="${isDimmed ? '0.32' : '1'}"
          >
            <title>${esc(c.label)}: ${formatCr(c.cr)} (${c.pct}%)</title>
          </circle>
        `;
        offset += len;
        return svg;
      })
      .join('');

    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Inventory value breakdown by category totaling ₹${store.stock.totalCr.toFixed(2)} crores">${slices}</svg>`;
  }

  /* ------------------------------------------------------------------------
     SVG CHART 4: Supplier On-Time Delivery Trend (Smooth Area + Line)
     ------------------------------------------------------------------------ */
  function renderOtdChart(series) {
    const W = 600;
    const H = 235;
    const padL = 56;
    const padR = 28;
    const padT = 32;
    const padB = 42;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const yMax = 80;
    const yPos = (v) => padT + plotH - (v / yMax) * plotH;

    const gridSvg = [0, 20, 40, 60, 80]
      .map((t) => {
        const y = yPos(t);
        return `
          <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E5E7EB" stroke-width="1"/>
          <text x="${padL - 10}" y="${(y + 5).toFixed(1)}" text-anchor="end" font-size="13" font-weight="700" fill="#4B5563">${t}%</text>
        `;
      })
      .join('');

    const coords = series.map((d, i) => ({
      x: padL + (i / Math.max(1, series.length - 1)) * plotW,
      y: yPos(d.val),
      label: d.label,
      val: d.val,
      highlight: d.highlight
    }));

    const lineD = coords
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const dotsSvg = coords
      .map((p) => {
        const isLast = Boolean(p.highlight);
        const r = isLast ? 8 : 6;
        const fill = isLast ? '#0D7A5F' : '#FFFFFF';
        const stroke = '#0D7A5F';
        return `
          <g>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>
            <text x="${p.x.toFixed(1)}" y="${(p.y - 14).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="${isLast ? '#065F46' : '#111827'}">${p.val}%</text>
            <text x="${p.x.toFixed(1)}" y="${(H - 14).toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#374151">${esc(p.label)}</text>
          </g>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Supplier on-time delivery trend from June 38 percent to November 59 percent">
        <defs>
          <linearGradient id="otdAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0D7A5F" stop-opacity="0.26"/>
            <stop offset="100%" stop-color="#0D7A5F" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${gridSvg}
        <path d="${areaD}" fill="url(#otdAreaGrad)"/>
        <path d="${lineD}" fill="none" stroke="#0D7A5F" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
        ${dotsSvg}
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     SVG CHART 5: Monthly Quality Rejections (Bar Chart)
     ------------------------------------------------------------------------ */
  function renderQualityMonthlyChart(series) {
    const W = 420;
    const H = 205;
    const padL = 12;
    const padR = 12;
    const padT = 30;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxV = Math.max(...series.map((d) => d.val)) * 1.12;
    const slot = plotW / series.length;
    const barW = Math.min(44, slot * 0.62);

    const bars = series
      .map((d, i) => {
        const cx = padL + i * slot + slot / 2;
        const h = Math.max(4, (d.val / maxV) * plotH);
        const y = padT + plotH - h;
        const fill = d.highlight ? '#0D7A5F' : '#94A3B8';
        return `
          <g>
            <rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="7" fill="${fill}"/>
            <text x="${cx.toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="${d.highlight ? '#065F46' : '#111827'}">${d.val}</text>
            <text x="${cx.toFixed(1)}" y="${(H - 10).toFixed(1)}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#374151">${esc(d.label)}</text>
          </g>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly rejected pieces from June 120 down to November 94">
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#CBD5E1" stroke-width="1.5"/>
        ${bars}
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     SVG CHART 6: Crisp Circular Reliability Gauge Ring
     ------------------------------------------------------------------------ */
  function renderGaugeRing(pct, color) {
    const r = 31;
    const circ = 2 * Math.PI * r;
    const filled = Math.max(0, Math.min(100, pct)) / 100 * circ;
    return `
      <svg viewBox="0 0 78 78" role="img" aria-label="${pct} percent">
        <circle cx="39" cy="39" r="${r}" fill="none" stroke="#E5E7EB" stroke-width="8"/>
        <circle cx="39" cy="39" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"
          stroke-dasharray="${filled.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(-90 39 39)"/>
        <text x="39" y="44" text-anchor="middle" font-size="15.5" font-weight="800" fill="#111827">${pct.toFixed(1)}%</text>
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     RENDER FULL EXECUTIVE DASHBOARD
     ------------------------------------------------------------------------ */
  function render() {
    const pd = getPeriodData();
    const ac = getApprovalCounts();
    const al = getAlertCounts();
    const prod = store.production;
    const stock = store.stock;
    const q = store.quality;
    const jw = store.jobWork;
    const proc = store.procurement;
    const tr = store.traceability;

    // Update header strip labels & active period button
    const periodLabelEl = document.getElementById('context-period-label');
    if (periodLabelEl) periodLabelEl.textContent = pd.label;
    const updatedEl = document.getElementById('context-updated-label');
    if (updatedEl) updatedEl.textContent = `Last updated ${store.lastUpdated}`;

    document.querySelectorAll('.period-tab').forEach((btn) => {
      const active = btn.dataset.period === store.period;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    // Selected inventory category for interactive donut center
    const activeCat = stock.categories.find((c) => c.key === state.selectedCategory) || null;
    const donutCenterMain = activeCat ? formatCr(activeCat.cr) : formatCr(stock.totalCr);
    const donutCenterSub = activeCat ? `${activeCat.label} · ${activeCat.pct}%` : `${stock.activeItems} items`;

    // Production horizontal stacked percentages (by order count)
    const compPct = Math.round((prod.completed / prod.total) * 100);
    const runPct = Math.round((prod.running / prod.total) * 100);
    const planPct = 100 - compPct - runPct;

    // Monthly rejection change (Jun -> Nov)
    const junRej = q.monthlySeries[0].val;
    const novRej = q.monthlySeries[q.monthlySeries.length - 1].val;
    const rejDropPct = Math.round(((junRej - novRej) / junRej) * 100);

    // Supplier on-time change (Jun -> Nov)
    const junOtd = proc.otdSeries[0].val;
    const novOtd = proc.otdSeries[proc.otdSeries.length - 1].val;
    const otdGainPts = novOtd - junOtd;

    // Critical alerts (3)
    const criticalAlerts = store.alerts.filter((a) => a.status === 'open' && a.severity === 'critical');

    // Chart 7 content based on selected tab
    const chart7Body =
      state.chart7Tab === 'parts'
        ? `
          <div class="hbar-list">
            ${q.byItem
              .map(
                (item) => `
              <div class="hbar-row">
                <div class="hbar-head">
                  <span>${esc(item.label)}</span>
                  <span class="hbar-val">${item.val} pcs</span>
                </div>
                <div class="hbar-track">
                  <div class="hbar-fill" style="width:${item.pct}%;background:${item.pct >= 75 ? '#DC2626' : item.pct >= 55 ? '#D97706' : '#475569'}"></div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="card-foot">
            <span class="card-sub">${q.rejectedTotalPcs} total rejected pieces across ${q.totalLots} lots</span>
            <a href="../#/quality" class="card-link">Open Quality &rarr;</a>
          </div>
        `
        : `
          <div class="hbar-list">
            ${jw.aging
              .map((row) => {
                const bg = row.tone === 'red' ? '#DC2626' : row.tone === 'amber' ? '#D97706' : '#0D7A5F';
                return `
                  <div class="hbar-row">
                    <div class="hbar-head">
                      <span>${esc(row.label)}</span>
                      <span class="hbar-val">${row.count} orders (${row.pct}%)</span>
                    </div>
                    <div class="hbar-track">
                      <div class="hbar-fill" style="width:${row.pct}%;background:${bg}"></div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
          <div class="callout-amber">
            ${jw.unitsOut} units currently out across ${jw.vendors.length} outside vendors (${jw.openOrders} open orders).
          </div>
          <div class="card-foot">
            <span class="card-sub">Return rate: ${jw.returnPct}% (${jw.unitsReturned} of ${jw.unitsSent})</span>
            <a href="../#/job-work" class="card-link">Open Subcontractors &rarr;</a>
          </div>
        `;

    const main = document.getElementById('exec-main');
    main.innerHTML = `
      <!-- ================= BAND 1: 5 BIG KPI METRIC CARDS ================= -->
      <section class="band-section" aria-label="Headline business numbers">
        <div class="band-label-row">
          <h1 class="band-heading">Key Business Numbers</h1>
          <span class="band-sub">5 headline indicators at a glance</span>
        </div>
        <div class="kpi-strip">
          <article class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Finished Pumps</span>
              <span class="badge badge-period">Period</span>
            </div>
            <div class="kpi-value num">${pd.pumps}</div>
            <div>
              <span class="badge badge-green">${esc(pd.pumpsTrend)}</span>
            </div>
            <div class="kpi-meta">${prod.completed} of ${prod.total} production orders completed</div>
          </article>

          <article class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Total Inventory Value</span>
              <span class="badge badge-live">Live</span>
            </div>
            <div class="kpi-value num">${formatCr(stock.totalCr)}</div>
            <div>
              <span class="badge badge-green">+${stock.changePct}% change</span>
            </div>
            <div class="kpi-meta">${stock.activeItems} active items &middot; ${stock.accuracyPct}% accurate</div>
          </article>

          <article class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Material Readiness</span>
              <span class="badge badge-live">Live</span>
            </div>
            <div class="kpi-value num is-green">${store.mrp.readyPct}%</div>
            <div class="kpi-bar-track" aria-hidden="true">
              <div class="kpi-bar-fill" style="width:${store.mrp.readyPct}%;background:#0D7A5F"></div>
            </div>
            <div class="kpi-meta">${store.mrp.shortItems} items short &middot; ${store.mrp.proposals} plan actions</div>
          </article>

          <article class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Orders On Time</span>
              <span class="badge badge-period">Period</span>
            </div>
            <div class="kpi-value num is-amber">${pd.ordersOnTimePct}%</div>
            <div class="kpi-bar-track" aria-hidden="true">
              <div class="kpi-bar-fill" style="width:${pd.ordersOnTimePct}%;background:#D97706"></div>
            </div>
            <div class="kpi-meta">${pd.delayed} production orders delayed</div>
          </article>

          <article class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-title">Overdue Purchase Orders</span>
              <span class="badge badge-live">Live</span>
            </div>
            <div class="kpi-value num is-red">${pd.poOverdue}</div>
            <div>
              <span class="badge badge-red">Action needed</span>
            </div>
            <div class="kpi-meta">Out of ${pd.poOpen} open purchase orders</div>
          </article>
        </div>
      </section>

      <!-- ================= BAND 2: 2 WIDE PRIMARY CHARTS ================= -->
      <section class="band-section" aria-label="Spending and production charts">
        <div class="band-label-row">
          <h2 class="band-heading">Spending &amp; Production Overview</h2>
          <span class="band-sub">Exact values printed directly on every bar</span>
        </div>
        <div class="charts-row-2">
          <!-- Chart 1: Purchase Spend vs Daily Budget -->
          <article class="card">
            <div class="card-head">
              <div class="card-title-group">
                <h3 class="card-title">Purchase Spend vs Daily Budget</h3>
                <p class="card-sub">${esc(pd.ppvRange)}</p>
              </div>
              <span class="badge badge-period">Period</span>
            </div>
            <div class="card-headline-row">
              <span class="card-headline-num num">₹${pd.ppvSpent.toFixed(2)} L</span>
              <span class="card-headline-note">spent of ₹${pd.ppvPlanTotal.toFixed(2)} L total plan</span>
              <span class="badge badge-green">Saved ₹${pd.ppvSaved.toFixed(2)} L (${esc(pd.ppvPct)})</span>
            </div>
            <div class="svg-chart-wrap">
              ${renderSpendChart(pd)}
            </div>
            <div class="card-foot">
              <div class="chart-legend">
                <span class="legend-item"><span class="legend-swatch" style="background:#1D4ED8"></span>Within Budget</span>
                <span class="legend-item"><span class="legend-swatch" style="background:#DC2626"></span>Over Budget</span>
                <span class="legend-item"><span class="legend-dash"></span>Daily Budget (₹${pd.ppvPlan.toFixed(2)} L)</span>
              </div>
              <a href="../#/procurement" class="card-link">Open Purchasing &rarr;</a>
            </div>
          </article>

          <!-- Chart 2: Production Status & Work-in-Progress Growth -->
          <article class="card">
            <div class="card-head">
              <div class="card-title-group">
                <h3 class="card-title">Production Status &amp; Work-in-Progress</h3>
                <p class="card-sub">${prod.total} active orders totaling ${prod.totalUnits} pumps</p>
              </div>
              <span class="badge badge-live">Live</span>
            </div>

            <div class="stacked-bar-block">
              <div class="stacked-bar-head">
                <span>Order Progress (${prod.total} orders)</span>
                <span class="num">${prod.totalUnits} total units</span>
              </div>
              <div class="stacked-bar-track" role="img" aria-label="Production status: ${prod.completed} completed, ${prod.running} running, ${prod.planned} planned">
                <div class="stacked-seg" style="width:${compPct}%;background:#0D7A5F">${prod.completed}</div>
                <div class="stacked-seg" style="width:${runPct}%;background:#1D4ED8">${prod.running}</div>
                <div class="stacked-seg" style="width:${planPct}%;background:#D97706">${prod.planned}</div>
              </div>
              <div class="stacked-legend-grid">
                <div class="stacked-legend-item">
                  <span class="stacked-legend-top"><span class="legend-swatch" style="background:#0D7A5F"></span>Completed</span>
                  <span>${prod.completed} orders (${prod.completedUnits} units)</span>
                </div>
                <div class="stacked-legend-item">
                  <span class="stacked-legend-top"><span class="legend-swatch" style="background:#1D4ED8"></span>Running</span>
                  <span>${prod.running} orders (${prod.runningUnits} units)</span>
                </div>
                <div class="stacked-legend-item">
                  <span class="stacked-legend-top"><span class="legend-swatch" style="background:#D97706"></span>Planned</span>
                  <span>${prod.planned} orders (${prod.plannedUnits} units)</span>
                </div>
              </div>
            </div>

            <div>
              <div class="subchart-label">Work-in-Progress Value (Aug &rarr; Nov)</div>
              <div class="svg-chart-wrap">
                ${renderWipChart(prod.wipSeries)}
              </div>
            </div>

            <div class="card-foot">
              <span class="card-sub">Current value: ₹${prod.wipL.toFixed(2)} L across ${prod.wipUnits} units</span>
              <a href="../#/production" class="card-link">Open Production &rarr;</a>
            </div>
          </article>
        </div>
      </section>

      <!-- ================= BAND 3: 2 SUPPLY & INVENTORY CHARTS ================= -->
      <section class="band-section" aria-label="Inventory and supplier delivery charts">
        <div class="band-label-row">
          <h2 class="band-heading">Inventory &amp; Supplier Performance</h2>
          <span class="band-sub">Click any donut slice or legend item to highlight</span>
        </div>
        <div class="charts-row-2">
          <!-- Chart 3: Inventory Value Breakdown -->
          <article class="card">
            <div class="card-head">
              <div class="card-title-group">
                <h3 class="card-title">Inventory Value Breakdown</h3>
                <p class="card-sub">By material group and warehouse location</p>
              </div>
              <span class="badge badge-live">Live</span>
            </div>

            <div class="inv-split-grid">
              <div class="donut-col">
                <div class="donut-svg-box">
                  ${renderDonutSvg(stock.categories)}
                  <div class="donut-center">
                    <span class="donut-center-val num">${donutCenterMain}</span>
                    <span class="donut-center-sub">${esc(donutCenterSub)}</span>
                  </div>
                </div>
                <div class="donut-legend">
                  ${stock.categories
                    .map(
                      (c) => `
                    <button type="button" class="donut-legend-btn ${state.selectedCategory === c.key ? 'is-active' : ''}" data-cat-key="${esc(c.key)}" aria-pressed="${state.selectedCategory === c.key}">
                      <span class="donut-legend-left">
                        <span class="legend-swatch" style="background:${c.color}"></span>
                        <span>${esc(c.label)}</span>
                      </span>
                      <span class="num">${formatCr(c.cr)} (${c.pct}%)</span>
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>

              <div class="wh-col">
                <div class="subchart-label">Stock by Warehouse</div>
                <div class="hbar-list">
                  ${stock.warehouses
                    .map(
                      (wh) => `
                    <div class="hbar-row">
                      <div class="hbar-head">
                        <span>${esc(wh.name)}</span>
                        <span class="hbar-val">${formatCr(wh.cr)} (${wh.sharePct}%)</span>
                      </div>
                      <div class="hbar-track">
                        <div class="hbar-fill" style="width:${wh.sharePct * 2}%;max-width:100%;background:#1D4ED8"></div>
                      </div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
                <div class="callout-amber">
                  Slow-moving stock: ${formatCr(stock.over90DaysCr)} (${stock.over90DaysPct}%) has been held over 90 days.
                </div>
              </div>
            </div>

            <div class="card-foot">
              <span class="card-sub">Total stock: ${formatCr(stock.totalCr)} across ${stock.activeItems} items</span>
              <a href="../#/inventory" class="card-link">Open Inventory &rarr;</a>
            </div>
          </article>

          <!-- Chart 4: Supplier On-Time Delivery Trend -->
          <article class="card">
            <div class="card-head">
              <div class="card-title-group">
                <h3 class="card-title">Supplier On-Time Delivery Trend</h3>
                <p class="card-sub">Monthly share of deliveries arriving on schedule (Jun &rarr; Nov)</p>
              </div>
              <span class="badge badge-live">Live</span>
            </div>
            <div class="card-headline-row">
              <span class="card-headline-num num">${proc.otdPct}% On Time</span>
              <span class="card-headline-note">${proc.otdDelivered} of ${proc.otdDue} due deliveries</span>
              <span class="badge badge-green">+${otdGainPts} pts since June</span>
            </div>
            <div class="svg-chart-wrap">
              ${renderOtdChart(proc.otdSeries)}
            </div>
            <div class="callout-red-list">
              <div class="callout-red-title">Most Overdue Suppliers</div>
              ${proc.overdueVendors
                .slice(0, 2)
                .map(
                  (v) => `
                <div class="callout-red-row">
                  <span>${esc(v.name)}</span>
                  <span class="num">${esc(v.label)}</span>
                </div>
              `
                )
                .join('')}
            </div>
            <div class="card-foot">
              <span class="card-sub">${proc.openPOs} open purchase orders &middot; ${proc.prsWaiting} requests waiting</span>
              <a href="../#/procurement" class="card-link">Open Purchasing &rarr;</a>
            </div>
          </article>
        </div>
      </section>

      <!-- ================= BAND 4: 3 QUALITY, HEALTH & OPS CHARTS ================= -->
      <section class="band-section" aria-label="Quality, reliability, and operations charts">
        <div class="band-label-row">
          <h2 class="band-heading">Quality, Reliability &amp; Operations</h2>
          <span class="band-sub">Clear gauges and ranked comparisons</span>
        </div>
        <div class="charts-row-3">
          <!-- Chart 5: Monthly Quality Rejections -->
          <article class="card">
            <div class="card-head">
              <div class="card-title-group">
                <h3 class="card-title">Monthly Quality Rejections</h3>
                <p class="card-sub">Pieces rejected during incoming checks</p>
              </div>
              <span class="badge badge-live">Live</span>
            </div>
            <div class="card-headline-row">
              <span class="card-headline-num num">${novRej} pcs</span>
              <span class="badge badge-green">&darr; ${rejDropPct}% vs June (${junRej})</span>
            </div>
            <div class="svg-chart-wrap">
              ${renderQualityMonthlyChart(q.monthlySeries)}
            </div>
            <div class="chip-grid-4">
              ${q.lotStatus
                .map((ls) => {
                  const bg =
                    ls.tone === 'green'
                      ? 'var(--green-bg);color:var(--green-ink)'
                      : ls.tone === 'amber'
                      ? 'var(--amber-bg);color:var(--amber-ink)'
                      : ls.tone === 'red'
                      ? 'var(--red-bg);color:var(--red-ink)'
                      : 'var(--blue-bg);color:var(--blue-ink)';
                  const shortLabel = ls.label === 'Waiting for check' ? 'Waiting' : ls.label === 'Sent for rework' ? 'Rework' : ls.label;
                  return `<div class="status-chip-box" style="background:${bg}"><span>${esc(shortLabel)}</span><strong>${ls.count}</strong></div>`;
                })
                .join('')}
            </div>
            <div class="card-foot">
              <span class="card-sub">${q.heldOnHold} lots on hold &middot; ${q.heldRejected} rejected</span>
              <a href="../#/quality" class="card-link">Open Quality &rarr;</a>
            </div>
          </article>

          <!-- Chart 6: Plant Reliability Gauges -->
          <article class="card">
            <div class="card-head">
              <div class="card-title-group">
                <h3 class="card-title">Plant Reliability Gauges</h3>
                <p class="card-sub">Core operational health scores</p>
              </div>
              <span class="badge badge-live">Live</span>
            </div>
            <div class="gauge-list">
              <div class="gauge-row">
                <div class="gauge-ring-wrap">${renderGaugeRing(tr.coveragePct, '#0D7A5F')}</div>
                <div class="gauge-info">
                  <div class="gauge-title">Pump Traceability</div>
                  <div class="gauge-sub">${tr.totalSerials.toLocaleString('en-IN')} laser-marked pump serials</div>
                </div>
              </div>

              <div class="gauge-row">
                <div class="gauge-ring-wrap">${renderGaugeRing(stock.accuracyPct, '#1D4ED8')}</div>
                <div class="gauge-info">
                  <div class="gauge-title">Stock Count Accuracy</div>
                  <div class="gauge-sub">Physical count audited ${esc(stock.lastCountDate)}</div>
                </div>
              </div>

              <div class="gauge-row">
                <div class="gauge-ring-wrap">${renderGaugeRing(jw.returnPct, '#D97706')}</div>
                <div class="gauge-info">
                  <div class="gauge-title">Subcontractor Return Rate</div>
                  <div class="gauge-sub">${jw.unitsReturned} of ${jw.unitsSent} units returned</div>
                </div>
              </div>
            </div>
            <div class="card-foot">
              <span class="card-sub">Look up any pump serial history</span>
              <a href="../#/traceability" class="card-link">Trace a Pump Serial &rarr;</a>
            </div>
          </article>

          <!-- Chart 7: Top Rejected Parts / Subcontractor Aging -->
          <article class="card">
            <div class="card-head">
              <div class="card-title-group">
                <h3 class="card-title">${state.chart7Tab === 'parts' ? 'Top Rejected Parts' : 'Subcontractor Aging'}</h3>
                <p class="card-sub">${state.chart7Tab === 'parts' ? 'Ranked by rejected piece count' : 'Open outside-vendor orders by days out'}</p>
              </div>
              <span class="badge badge-live">Live</span>
            </div>
            <div class="mini-tabs" role="tablist" aria-label="Switch ranking view">
              <button type="button" class="mini-tab ${state.chart7Tab === 'parts' ? 'is-active' : ''}" role="tab" data-chart7-tab="parts" aria-selected="${state.chart7Tab === 'parts'}">Rejected Parts</button>
              <button type="button" class="mini-tab ${state.chart7Tab === 'aging' ? 'is-active' : ''}" role="tab" data-chart7-tab="aging" aria-selected="${state.chart7Tab === 'aging'}">Vendor Aging</button>
            </div>
            ${chart7Body}
          </article>
        </div>
      </section>

      <!-- ================= BAND 5: CONCISE DECISION STRIP (20%) ================= -->
      <section class="band-section" aria-label="Pending approvals and critical alerts">
        <div class="band-label-row">
          <h2 class="band-heading">Needs Your Attention</h2>
          <span class="band-sub">Approvals waiting and critical plant issues</span>
        </div>
        <div class="action-row-2">
          <!-- Approvals Card -->
          <article class="card">
            <div class="card-head">
              <div class="card-title-group">
                <h3 class="card-title">Waiting for Your Approval</h3>
                <p class="card-sub">Review items before production or purchasing proceeds</p>
              </div>
              <span class="badge badge-blue">${ac.pendingTotal} waiting</span>
            </div>
            <div class="approval-tiles">
              <a href="../#/approvals?tab=items" class="approval-tile">
                <span class="approval-tile-num">${ac.pendingByTab.items}</span>
                <span class="approval-tile-label">Engineering Items</span>
              </a>
              <a href="../#/approvals?tab=boms" class="approval-tile">
                <span class="approval-tile-num">${ac.pendingByTab.boms}</span>
                <span class="approval-tile-label">Assembly Designs</span>
              </a>
              <a href="../#/approvals?tab=pos" class="approval-tile">
                <span class="approval-tile-num">${ac.pendingByTab.pos}</span>
                <span class="approval-tile-label">Purchase Order (&gt; ₹2L)</span>
              </a>
            </div>
            <div class="card-foot">
              <span class="card-sub">Live queue count</span>
              <a href="../#/approvals" class="action-btn">Review Approvals &rarr;</a>
            </div>
          </article>

          <!-- Critical Alerts Card -->
          <article class="card">
            <div class="card-head">
              <div class="card-title-group">
                <h3 class="card-title">Critical Plant Alerts</h3>
                <p class="card-sub">Showing the ${criticalAlerts.length} most urgent issues right now</p>
              </div>
              <span class="badge badge-red">${al.openTotal} open &middot; ${al.critical} critical</span>
            </div>
            <div class="alert-list">
              ${criticalAlerts
                .map(
                  (a) => `
                <div class="alert-row">
                  <div>
                    <div class="alert-row-title">${esc(a.title)}</div>
                    <div class="alert-row-meta">${esc(a.impact)} &middot; ${esc(a.detail)}</div>
                  </div>
                  <span class="alert-row-owner">${esc(a.owner)}</span>
                </div>
              `
                )
                .join('')}
            </div>
            <div class="card-foot">
              <span class="card-sub">${al.warning} additional warning alerts open</span>
              <a href="../#/alerts" class="action-btn action-btn-secondary">Open All ${al.openTotal} Alerts &rarr;</a>
            </div>
          </article>
        </div>
      </section>
    `;

    // Bind Donut slice & legend click interactions
    main.querySelectorAll('[data-cat-key]').forEach((el) => {
      el.addEventListener('click', () => {
        const key = el.getAttribute('data-cat-key');
        state.selectedCategory = state.selectedCategory === key ? null : key;
        render();
      });
    });

    // Bind Chart 7 tab buttons
    main.querySelectorAll('[data-chart7-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-chart7-tab');
        if (tab && tab !== state.chart7Tab) {
          state.chart7Tab = tab;
          render();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     CSV EXPORT (Plain English + Accurate Material Readiness vs Orders On Time)
     ------------------------------------------------------------------------ */
  function exportCSV() {
    const pd = getPeriodData();
    const ac = getApprovalCounts();
    const al = getAlertCounts();
    const rows = [
      ['Metric', 'Value', 'Type', 'Details'],
      ['Finished Pumps', pd.pumps, 'Period', `${pd.label}; ${pd.pumpsTrend}`],
      ['Total Inventory Value', formatCr(store.stock.totalCr), 'Live', `${store.stock.activeItems} active items; ${store.stock.accuracyPct}% accurate`],
      ['Material Readiness', `${store.mrp.readyPct}%`, 'Live', `${store.mrp.shortItems} items short; ${store.mrp.proposals} plan actions`],
      ['Orders On Time', `${pd.ordersOnTimePct}%`, 'Period', `${pd.label}; ${pd.delayed} production orders delayed`],
      ['Purchase Spend vs Budget', `₹${pd.ppvSpent.toFixed(2)} L`, 'Period', `Plan ₹${pd.ppvPlanTotal.toFixed(2)} L; Saved ₹${pd.ppvSaved.toFixed(2)} L (${pd.ppvPct})`],
      ['Overdue Purchase Orders', pd.poOverdue, 'Live', `Out of ${pd.poOpen} open purchase orders`],
      ['Supplier On-Time Delivery', `${store.procurement.otdPct}%`, 'Live', `${store.procurement.otdDelivered} of ${store.procurement.otdDue} due deliveries`],
      ['Monthly Quality Rejections', `${store.quality.monthlySeries[store.quality.monthlySeries.length - 1].val} pcs`, 'Live', 'November incoming inspection rejections'],
      ['Pump Traceability', `${store.traceability.coveragePct}%`, 'Live', `${store.traceability.totalSerials} laser-marked pump serials`],
      ['Subcontractor Return Rate', `${store.jobWork.returnPct}%`, 'Live', `${store.jobWork.unitsReturned} of ${store.jobWork.unitsSent} units returned`],
      ['Pending Approvals', ac.pendingTotal, 'Live', `${ac.pendingByTab.items} engineering items, ${ac.pendingByTab.boms} assembly designs, ${ac.pendingByTab.pos} purchase order`],
      ['Open Alerts', al.openTotal, 'Live', `${al.critical} critical, ${al.warning} warning`]
    ];

    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sieme-bee-executive-metrics-${store.period}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported sieme-bee-executive-metrics-${store.period}.csv`);
  }

  /* ------------------------------------------------------------------------
     INITIALIZE STATIC HEADER CONTROLS
     ------------------------------------------------------------------------ */
  function init() {
    document.querySelectorAll('.period-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextPeriod = btn.getAttribute('data-period');
        if (nextPeriod && nextPeriod !== store.period) {
          store.period = nextPeriod;
          render();
        }
      });
    });

    const largeBtn = document.getElementById('large-text-toggle');
    if (largeBtn) {
      largeBtn.addEventListener('click', () => {
        state.largeText = !state.largeText;
        document.body.classList.toggle('is-large-text', state.largeText);
        largeBtn.setAttribute('aria-pressed', String(state.largeText));
        showToast(state.largeText ? 'Large Text enabled' : 'Standard Text restored');
      });
    }

    const csvBtn = document.getElementById('export-csv-btn');
    if (csvBtn) {
      csvBtn.addEventListener('click', exportCSV);
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
