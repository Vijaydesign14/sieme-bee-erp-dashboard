/* ==========================================================================
   SIEME BEE ERP — Screen 1: Management KPI (Medora OS 3-Zone Spatial Layout)
   Zone 2 (Center Workspace) + Zone 3 (Right Plant Telemetry & Focus Canvas)
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  const local = {
    focusId: 'PO-2026-141',
    telemetryOpen: true
  };

  window.SB.screens['management-kpi'] = function (root) {
    const { store, icon, esc, formatCr, charts, shell, getApprovalCounts, getAlertCounts, getPeriodData } = window.SB;
    const ac = getApprovalCounts();
    const al = getAlertCounts();
    const pd = getPeriodData();

    const queueItems = [
      {
        id: 'PO-2026-141',
        title: 'Purchase Order Over Limit',
        meta: 'Shakti Steel Traders · ₹2,44,000',
        pill: 'Above limit',
        pillCls: 'pill-lime',
        tone: 'amber',
        ic: 'shoppingCart',
        href: '#/approvals?tab=pos',
        focusBadge: 'PO-2026-141 · Pending',
        focusSub: 'Requires CEO sign-off (> ₹2.00 L)',
        callouts: {
          tl: { k: 'Value', v: '₹2.44 L' },
          tr: { k: 'Vendor', v: 'Shakti Steel' },
          bl: { k: 'Open POs', v: `${pd.poOpen} · ${pd.poOverdue} late` },
          br: { k: 'Readiness', v: `${store.mrp.readyPct}% ready` }
        },
        barLabel: 'Today · PPV vs Plan',
        barVal: `${pd.ppvSpent.toFixed(2)} / ${pd.ppvPlanTotal.toFixed(1)} L`,
        barPos: Math.min(92, Math.max(18, Math.round((pd.ppvSpent / pd.ppvPlanTotal) * 100)))
      },
      {
        id: 'DC-OUT-202',
        title: 'Challan 14 Days Overdue',
        meta: 'Lakshmi CNC · 34 impellers out',
        pill: 'Critical',
        pillCls: 'pill-red',
        tone: 'red',
        ic: 'truck',
        href: '#/job-work',
        focusBadge: 'DC-OUT-202 · 14d late',
        focusSub: 'Lakshmi CNC Works · 34 impellers',
        callouts: {
          tl: { k: 'Challan', v: 'DC-OUT-202' },
          tr: { k: 'Out Days', v: '21 days' },
          bl: { k: 'Units Out', v: `${store.jobWork.unitsOut} pcs` },
          br: { k: 'Return %', v: `${store.jobWork.returnPct}%` }
        },
        barLabel: 'Subcontract Return Rate',
        barVal: `${store.jobWork.returnPct}% returned`,
        barPos: Math.min(92, Math.round(store.jobWork.returnPct))
      },
      {
        id: 'FT-1115T-MOT',
        title: 'Motor Assembly Item',
        meta: 'Engineering · Used in 2 BOMs',
        pill: 'New item',
        pillCls: 'pill-info',
        tone: 'teal',
        ic: 'checkCircle',
        href: '#/approvals?tab=items',
        focusBadge: 'FT-1115T-MOT · Review',
        focusSub: 'SP5-1042 trace · Laser-marked',
        callouts: {
          tl: { k: 'Serial', v: 'SP5-1042' },
          tr: { k: 'Coverage', v: `${store.traceability.coveragePct}%` },
          bl: { k: 'BOMs', v: '2 active' },
          br: { k: 'IQC Rule', v: 'Qty check' }
        },
        barLabel: 'Serial Traceability Coverage',
        barVal: `${store.traceability.coveragePct}%`,
        barPos: Math.min(95, Math.round(store.traceability.coveragePct))
      }
    ];

    const activeFocus = queueItems.find((q) => q.id === local.focusId) || queueItems[0];
    const approvalProgressPct = Math.min(100, Math.max(12, Math.round((ac.pendingTotal / 12) * 100)));
    const ppvProgressPct = Math.min(96, Math.max(10, Math.round((pd.ppvSpent / pd.ppvPlanTotal) * 100)));
    const blockedLots = store.quality.heldOnHold + store.quality.heldRejected;

    // Step-reality equalizer capsule series (Plant Readiness)
    const readinessBars = [72, 78, 81, 79, 85, 83, 88, 86, 90, 89, 87, store.mrp.readyPct];
    const readinessPeakIdx = readinessBars.indexOf(Math.max(...readinessBars));
    const readinessEqHtml = readinessBars
      .map((val, i) => {
        const hPct = Math.max(24, Math.min(100, Math.round(((val - 60) / 35) * 100)));
        const isPeak = i === readinessPeakIdx;
        return `<span class="mc-eq-bar is-active${isPeak ? ' is-peak' : ''}" style="--i:${i};height:${hPct}%" title="Period ${i + 1}: ${val}%"></span>`;
      })
      .join('');

    // nav-glow glowing inline SVG curve (Live PPV Spend)
    const ngSeries = pd.ppvSeries || [];
    const ngMin = Math.min(...ngSeries.map((d) => d.val), 0);
    const ngMax = Math.max(...ngSeries.map((d) => d.val), pd.ppvPlan || 3.5);
    const ngSpan = Math.max(0.5, ngMax - ngMin);
    const ngPts = ngSeries.map((d, i) => {
      const x = ngSeries.length <= 1 ? 100 : (i / (ngSeries.length - 1)) * 200;
      const y = 30 - ((d.val - ngMin) / ngSpan) * 24;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const ngPath = ngPts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt}`).join(' ');
    const prevPendingDigit = ac.pendingTotal > 0 ? ac.pendingTotal - 1 : 0;

    const pumpsSpark = store.period === 'week'
      ? [{ label: 'W1', val: 11 }, { label: 'W2', val: 13 }, { label: 'W3', val: 12 }, { label: 'W4', val: 14 }, { label: 'W5', val: 15 }, { label: 'Now', val: pd.pumps }]
      : store.period === 'year'
        ? [{ label: '21', val: 480 }, { label: '22', val: 520 }, { label: '23', val: 560 }, { label: '24', val: 595 }, { label: '25', val: 620 }, { label: 'FY26', val: pd.pumps }]
        : [{ label: 'Jun', val: 44 }, { label: 'Jul', val: 48 }, { label: 'Aug', val: 51 }, { label: 'Sep', val: 53 }, { label: 'Oct', val: 55 }, { label: 'Nov', val: pd.pumps }];

    const stockMixSegments = store.stock.categories.map((c) => ({
      label: c.label.split(' ')[0],
      value: c.pct,
      display: `${c.pct}%`,
      color: c.color === '#0B6B5A' ? '#124E54' : c.color === '#113DBB' ? '#1B405B' : c.color === '#F36F0B' ? '#E69A32' : '#8C939E'
    }));

    const latePoBars = [
      { label: 'Apex', val: 5, color: '#D63649' },
      { label: 'Prime', val: 4, color: '#D63649' },
      { label: 'IES', val: 3, color: '#E69A32' },
      { label: 'Shakti', val: 2, color: '#E69A32' }
    ];

    const junOtd = store.procurement.otdSeries[0].val;
    const novOtd = store.procurement.otdSeries[store.procurement.otdSeries.length - 1].val;
    const otdGainPts = novOtd - junOtd;
    const prod = store.production;
    const proc = store.procurement;
    const q = store.quality;
    const jw = store.jobWork;
    const tr = store.traceability;
    const peakPpv = pd.ppvSeries.reduce((best, d) => (d.val > best.val ? d : best), pd.ppvSeries[0]);
    const approvedItems = store.approvals.filter((r) => r.status === 'approved').length;
    const obsoleteItems = store.approvals.filter((r) => r.status === 'obsolete').length;
    const lateVendorShort = [
      { name: 'Apex Mech', val: '5 (21d)' },
      { name: 'Prime Imp.', val: '4 (17d)' },
      { name: 'Ind. Elec.', val: '3 (12d)' },
      { name: 'Shakti Steel', val: '2 (6d)' }
    ];
    const notCoveredPct = (100 - tr.coveragePct).toFixed(1);
    const waitingLot = q.lotStatus[0];
    const accLot = q.lotStatus[1];
    const reworkLot = q.lotStatus[2];
    const varianceStr = store.stock.lastCountDelta < 0
      ? `-₹${Math.abs(store.stock.lastCountDelta).toLocaleString('en-IN')}`
      : `₹${store.stock.lastCountDelta.toLocaleString('en-IN')}`;
    const whSummary = store.stock.warehouses.map((w) => `${w.code.split(' ')[0]} ${w.sharePct}%`).join(' · ');

    root.innerHTML = `
      <div class="medora-spatial-grid${local.telemetryOpen ? '' : ' is-telemetry-collapsed'}">
        <!-- ================= ZONE 2: CENTER WORKSPACE ================= -->
        <div class="medora-zone-center">
          <!-- Row 1: Editorial Hero & Consolidated Actions (Hick's / Miller's Law) -->
          <section class="medora-hero-row" aria-label="Operations Command Center">
            <div class="medora-hero-top">
              <div class="medora-hero-identity">
                <h1 class="page-title-hero">Operations Command</h1>
                <span class="medora-role-pill">Workflow Tech · Management / CEO</span>
              </div>
              <div class="medora-hero-actions">
                ${shell.renderTimeframeTabs()}
                <button type="button" class="medora-header-pill" id="kpi-download-btn" aria-label="Export management KPI report as CSV">
                  ${icon('download', 14)}
                  <span>Export CSV</span>
                </button>
                <a href="#/alerts" class="medora-header-pill is-alert" aria-label="Open live plant pulse alerts">
                  ${icon('bell', 14)}
                  <span>${al.openTotal} alerts · ${al.critical} crit</span>
                </a>
                ${local.telemetryOpen ? '' : `
                  <button type="button" class="medora-header-pill is-lime" id="toggle-telemetry-open" aria-label="Show Plant Telemetry panel">
                    ${icon('signal', 14)}
                    <span>Show Telemetry</span>
                  </button>
                `}
              </div>
            </div>

            <!-- Row 1: Complete Stats KPI Cards (Single-Color Teal) -->
            <div class="medora-kpi-cards-row" aria-label="Key plant metrics">
              <a href="#/production" class="medora-kpi-card tone-teal mc-reveal" style="--mc-delay:0ms" title="Finished pumps: ${pd.pumps} (${esc(pd.pumpsTrend)})">
                <div class="kpi-card-top">
                  <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('factory', 16)}</span>
                  <span class="kpi-card-pill pill-green">+${esc(pd.pumpsTrend.split(' ')[0])}</span>
                </div>
                <div>
                  <div class="kpi-card-metric">
                    ${charts.renderDotNum(pd.pumps, { height: 26, color: '#085446' })}
                    <span class="kpi-card-unit">units</span>
                  </div>
                  <div class="kpi-card-label">Finished Pumps</div>
                </div>
                <div class="stat-rows">
                  <div class="stat-row"><span class="stat-k">Completed</span><span class="stat-v">${prod.completed} / ${prod.total} ord</span></div>
                  <div class="stat-row"><span class="stat-k">Running</span><span class="stat-v">${prod.running} (${prod.runningUnits} u)</span></div>
                  <div class="stat-row"><span class="stat-k">Planned</span><span class="stat-v">${prod.planned} (${prod.plannedUnits} u)</span></div>
                  <div class="stat-row"><span class="stat-k">Total plan</span><span class="stat-v">${prod.totalUnits} u</span></div>
                </div>
              </a>

              <a href="#/inventory" class="medora-kpi-card tone-teal mc-reveal" style="--mc-delay:40ms" title="Inventory value: ${formatCr(store.stock.totalCr)} (${store.stock.activeItems} active items)">
                <div class="kpi-card-top">
                  <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('warehouse', 16)}</span>
                  <span class="kpi-card-pill pill-info num">${store.stock.activeItems} items</span>
                </div>
                <div>
                  <div class="kpi-card-metric">
                    ${charts.renderDotNum(store.stock.totalCr.toFixed(2), { height: 26, color: '#085446' })}
                    <span class="kpi-card-unit">Cr</span>
                  </div>
                  <div class="kpi-card-label">Inventory Stock</div>
                </div>
                <div class="stat-rows">
                  ${store.stock.categories.map((c) => `
                    <div class="stat-row">
                      <span class="stat-k">${esc(c.label.split(' ')[0])}</span>
                      <span class="stat-v">₹${c.cr.toFixed(2)} Cr (${c.pct}%)</span>
                    </div>
                  `).join('')}
                </div>
              </a>

              <a href="#/production" class="medora-kpi-card tone-teal mc-reveal" style="--mc-delay:80ms" title="Production orders on time: ${pd.ordersOnTimePct}% (${pd.delayed} late)">
                <div class="kpi-card-top">
                  <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('checkCircle', 16)}</span>
                  <span class="kpi-card-pill pill-amber num">${pd.delayed} late</span>
                </div>
                <div>
                  <div class="kpi-card-metric">
                    ${charts.renderDotNum(`${pd.ordersOnTimePct}%`, { height: 26, color: '#085446' })}
                  </div>
                  <div class="kpi-card-label">On-Time Orders</div>
                </div>
                <div class="stat-bar-track" aria-hidden="true">
                  <div class="stat-bar-fill" style="width:${pd.ordersOnTimePct}%"></div>
                </div>
                <div class="stat-rows">
                  <div class="stat-row"><span class="stat-k">Delayed</span><span class="stat-v">${pd.delayed} orders</span></div>
                  <div class="stat-row"><span class="stat-k">WIP value</span><span class="stat-v">₹${prod.wipL.toFixed(2)} L</span></div>
                  <div class="stat-row"><span class="stat-k">WIP units</span><span class="stat-v">${prod.wipUnits} u</span></div>
                  <div class="stat-row"><span class="stat-k">Max delay</span><span class="stat-v">${prod.lateOrders[0].days} days</span></div>
                </div>
              </a>

              <a href="#/procurement" class="medora-kpi-card tone-teal mc-reveal" style="--mc-delay:120ms" title="Overdue purchase orders: ${pd.poOverdue} of ${pd.poOpen} open">
                <div class="kpi-card-top">
                  <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('shoppingCart', 16)}</span>
                  <span class="kpi-card-pill pill-solid-priority num">${pd.poOpen} open</span>
                </div>
                <div>
                  <div class="kpi-card-metric">
                    ${charts.renderDotNum(pd.poOverdue, { height: 26, color: '#085446' })}
                    <span class="kpi-card-unit">POs</span>
                  </div>
                  <div class="kpi-card-label">Late Purchase Orders</div>
                </div>
                <div class="stat-rows">
                  ${lateVendorShort.map((v) => `
                    <div class="stat-row">
                      <span class="stat-k">${esc(v.name)}</span>
                      <span class="stat-v">${esc(v.val)}</span>
                    </div>
                  `).join('')}
                </div>
              </a>
            </div>
          </section>

          <!-- Row 2: Luminous Obsidian Teal Motion Cards (Stats-First) -->
          <section class="medora-aura-row" aria-label="Readiness, PPV spend, and pending approvals">
            <!-- Motion Card 1: Step-reality (Plant Readiness) -->
            <article class="mc-card mc-step-reality mc-reveal" style="--mc-delay:100ms">
              <div class="mc-ambient" aria-hidden="true">
                <span class="mc-sr-glow-band"></span>
                <span class="mc-sr-wave w-back"></span>
                <span class="mc-sr-wave w-mid"></span>
                <span class="mc-sr-wave w-front"></span>
                <span class="mc-sr-core"></span>
              </div>
              <div class="mc-layer-fg">
                <div class="mc-head">
                  <div class="mc-head-left">
                    <span class="mc-orb" aria-hidden="true">${icon('factory', 15)}</span>
                    <div style="min-width:0">
                      <div class="mc-title">Plant Readiness</div>
                      <div class="mc-sub">MRP run · ${esc(store.mrpRunId.slice(-7))}</div>
                    </div>
                  </div>
                  <span class="mc-chip is-green">Live</span>
                </div>
                <div class="mc-metric-row">
                  <span class="mc-metric-val num">${store.mrp.readyPct}%</span>
                  <span class="mc-metric-unit">ready</span>
                </div>
                <div class="mc-stat-bar-track" aria-hidden="true">
                  <div class="mc-stat-bar-fill" style="width:${store.mrp.readyPct}%"></div>
                </div>
                <div class="mc-stat-grid">
                  <div class="mc-stat-cell"><span class="mc-stat-k">Items short</span><span class="mc-stat-v">${store.mrp.shortItems}</span></div>
                  <div class="mc-stat-cell"><span class="mc-stat-k">Proposals</span><span class="mc-stat-v">${store.mrp.proposals}</span></div>
                  <div class="mc-stat-cell"><span class="mc-stat-k">Exceptions</span><span class="mc-stat-v">${store.mrp.exceptions}</span></div>
                  <div class="mc-stat-cell"><span class="mc-stat-k">Below min</span><span class="mc-stat-v">${store.mrp.lowStockCount}</span></div>
                </div>
                <div class="mc-foot">
                  <span>32 buy · 3 make · 1 sub</span>
                  <a href="#/production" class="mc-foot-link">MRP →</a>
                </div>
              </div>
            </article>

            <!-- Motion Card 2: nav-glow (Live PPV Spend) -->
            <article class="mc-card mc-nav-glow mc-reveal" style="--mc-delay:150ms">
              <div class="mc-ambient" aria-hidden="true">
                <span class="mc-ng-lanes"></span>
                <span class="mc-ng-haze"></span>
                <span class="mc-ng-puck-light"></span>
              </div>
              <div class="mc-layer-fg">
                <div class="mc-head">
                  <div class="mc-head-left">
                    <span class="mc-ng-badge" aria-hidden="true">${icon('signal', 16)}</span>
                    <div style="min-width:0">
                      <div class="mc-title">PPV Spend</div>
                      <div class="mc-sub">Plan ₹${pd.ppvPlanTotal.toFixed(2)} L</div>
                    </div>
                  </div>
                  <span class="mc-chip is-solar">-${esc(pd.ppvPct.split(' ')[0])}</span>
                </div>
                <div class="mc-metric-row">
                  <span class="mc-metric-val num">₹${pd.ppvSpent.toFixed(2)}</span>
                  <span class="mc-metric-unit">L</span>
                </div>
                <div class="mc-stat-grid">
                  <div class="mc-stat-cell"><span class="mc-stat-k">Total plan</span><span class="mc-stat-v">₹${pd.ppvPlanTotal.toFixed(2)} L</span></div>
                  <div class="mc-stat-cell"><span class="mc-stat-k">Saved</span><span class="mc-stat-v">₹${pd.ppvSaved.toFixed(2)} L</span></div>
                  <div class="mc-stat-cell"><span class="mc-stat-k">Daily limit</span><span class="mc-stat-v">₹${pd.ppvPlan.toFixed(2)} L</span></div>
                  <div class="mc-stat-cell"><span class="mc-stat-k">Peak (${esc(peakPpv.label)})</span><span class="mc-stat-v">₹${peakPpv.val.toFixed(2)} L</span></div>
                </div>
                <div class="mc-ng-route-wrap">
                  <div class="mc-ng-route-head">
                    <span>Budget used</span>
                    <span class="num">${ppvProgressPct}%</span>
                  </div>
                  <div class="mc-ng-track" aria-hidden="true">
                    <div class="mc-ng-fill" style="width:${ppvProgressPct}%">
                      <span class="mc-ng-streak"></span>
                    </div>
                    <span class="mc-ng-puck" style="left:${ppvProgressPct}%"></span>
                  </div>
                </div>
                <div class="mc-foot">
                  <span>Committed ₹${proc.committedCr.toFixed(2)} Cr</span>
                  <a href="#/procurement" class="mc-foot-link">POs →</a>
                </div>
              </div>
            </article>

            <!-- Motion Card 3: Fast-charge (CEO Approvals) -->
            <article class="mc-card mc-fast-charge mc-reveal" style="--mc-delay:200ms">
              <div class="mc-ambient" aria-hidden="true">
                <span class="mc-fc-top-light"></span>
              </div>
              <div class="mc-layer-fg">
                <div class="mc-head">
                  <div style="min-width:0">
                    <div class="mc-title">CEO Approvals</div>
                    <div class="mc-sub">Queue load · live now</div>
                  </div>
                  <span class="mc-chip is-lime">${ac.pendingTotal} waiting</span>
                </div>
                <div class="mc-scoreboard" aria-label="${ac.pendingTotal} pending approvals">
                  <span class="mc-odometer-window" aria-hidden="true">
                    <span class="mc-odometer-reel">
                      <span class="mc-odometer-digit">${prevPendingDigit}</span>
                      <span class="mc-odometer-digit">${ac.pendingTotal}</span>
                    </span>
                  </span>
                  <span class="mc-odometer-accent">pending sign-off</span>
                </div>
                <div class="mc-battery-wrap">
                  <div class="mc-battery-ticks num">
                    <span>0</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                  <div class="mc-battery" role="img" aria-label="Approval queue charge at ${approvalProgressPct}%">
                    <div class="mc-liquid" style="width:${approvalProgressPct}%">
                      <span class="mc-loader-sweep"></span>
                    </div>
                    <span class="mc-battery-glass" aria-hidden="true"></span>
                  </div>
                </div>
                <div class="mc-fc-links">
                  <a href="#/approvals?tab=items" class="mc-fc-link">
                    <strong>${ac.pendingByTab.items}</strong>
                    <span>Items</span>
                  </a>
                  <a href="#/approvals?tab=boms" class="mc-fc-link">
                    <strong>${ac.pendingByTab.boms}</strong>
                    <span>BOMs</span>
                  </a>
                  <a href="#/approvals?tab=pos" class="mc-fc-link">
                    <strong>${ac.pendingByTab.pos}</strong>
                    <span>PO &gt; ₹2L</span>
                  </a>
                </div>
                <div class="mc-fc-meta-line num">${approvedItems} approved · ${obsoleteItems} obsolete · PO ₹2.44 L</div>
              </div>
            </article>
          </section>

          <!-- Row 3: Complete Stats Vital Cards (Single-Color Teal) -->
          <section class="medora-vitals-row" aria-label="Quality, traceability, accuracy and critical stock">
            <article class="medora-vital-card mc-reveal" style="--mc-delay:140ms">
              <div class="vital-head">
                <div>
                  <div class="vital-title">QC / Blocked</div>
                  <div class="vital-sub">${q.totalLots} total lots</div>
                </div>
                <span class="pill pill-solid-priority">${blockedLots} lots</span>
              </div>
              <div class="vital-big num">${q.rejectedTotalPcs} pcs</div>
              <div class="stat-rows">
                <div class="stat-row"><span class="stat-k">On hold</span><span class="stat-v">${q.heldOnHold} lots</span></div>
                <div class="stat-row"><span class="stat-k">Rejected</span><span class="stat-v">${q.heldRejected} lots</span></div>
                <div class="stat-row"><span class="stat-k">Waiting check</span><span class="stat-v">${waitingLot.count} (${waitingLot.pct})</span></div>
                <div class="stat-row"><span class="stat-k">Acc. / Rework</span><span class="stat-v">${accLot.count} / ${reworkLot.count}</span></div>
              </div>
              <a href="#/quality" class="arrow-link">Open Quality →</a>
            </article>

            <article class="medora-vital-card mc-reveal" style="--mc-delay:170ms">
              <div class="vital-head">
                <div>
                  <div class="vital-title">Traceability</div>
                  <div class="vital-sub">2D Laser-marked</div>
                </div>
                <span class="pill pill-green">Verified</span>
              </div>
              <div class="vital-big num">${tr.coveragePct}%</div>
              <div class="stat-bar-track" aria-hidden="true">
                <div class="stat-bar-fill" style="width:${tr.coveragePct}%"></div>
              </div>
              <div class="stat-rows">
                <div class="stat-row"><span class="stat-k">Pump serials</span><span class="stat-v">${tr.totalSerials.toLocaleString('en-IN')}</span></div>
                <div class="stat-row"><span class="stat-k">Not covered</span><span class="stat-v">${notCoveredPct}%</span></div>
                <div class="stat-row"><span class="stat-k">Lead time</span><span class="stat-v">${esc(tr.pumps['SP5-1042'].leadTime)}</span></div>
              </div>
              <a href="#/traceability" class="arrow-link">Trace Serial →</a>
            </article>

            <article class="medora-vital-card mc-reveal" style="--mc-delay:200ms">
              <div class="vital-head">
                <div>
                  <div class="vital-title">Inv. Accuracy</div>
                  <div class="vital-sub">Book vs count</div>
                </div>
                <span class="pill pill-white">Audited</span>
              </div>
              <div class="vital-big num">${store.stock.accuracyPct}%</div>
              <div class="stat-rows">
                <div class="stat-row"><span class="stat-k">Last count</span><span class="stat-v">${esc(store.stock.lastCountDate)}</span></div>
                <div class="stat-row"><span class="stat-k">Variance</span><span class="stat-v">${esc(varianceStr)}</span></div>
                <div class="stat-row"><span class="stat-k">Over 90d</span><span class="stat-v">₹${store.stock.over90DaysCr.toFixed(2)} Cr (${store.stock.over90DaysPct}%)</span></div>
                <div class="stat-row"><span class="stat-k">Warehouses</span><span class="stat-v">${esc(whSummary)}</span></div>
              </div>
              <a href="#/inventory" class="arrow-link">Open Inventory →</a>
            </article>

            <article class="medora-vital-card mc-reveal" style="--mc-delay:230ms">
              <div class="vital-head">
                <div>
                  <div class="vital-title">Critical Stock</div>
                  <div class="vital-sub">Below minimum</div>
                </div>
                <span class="pill pill-solid-priority">${store.stock.lowStock.length} low</span>
              </div>
              <div class="vital-big num">${store.stock.lowStock.length} items</div>
              <div class="stat-rows">
                ${store.stock.lowStock.map((item) => `
                  <div class="stat-row" title="${esc(item.name)} — ${item.stock} / min ${item.min}">
                    <span class="stat-k">${esc(item.code)}</span>
                    <span class="stat-v is-teal-strong">${item.stock} / ${item.min}</span>
                  </div>
                `).join('')}
                <div class="stat-row"><span class="stat-k">PRs raised</span><span class="stat-v">${store.stock.purchaseRequests.length} waiting</span></div>
              </div>
              <a href="#/inventory" class="arrow-link">Restock Items →</a>
            </article>
          </section>

          <!-- Row 4: Priority Executive Queue (Click card to update Zone 3 Focus) -->
          <section aria-label="Priority executive queue">
            <div class="medora-section-head" style="margin-bottom:10px">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                <h2 class="medora-section-title">Priority Executive Queue</h2>
                <span class="pill pill-white">${queueItems.length} spotlight items</span>
              </div>
              <span class="showing-label">Click a card to inspect in Plant Telemetry</span>
            </div>
            <div class="medora-queue-grid">
              ${queueItems.map((q, idx) => `
                <article class="medora-queue-card mc-reveal ${q.id === activeFocus.id ? 'is-selected' : ''}" style="--mc-delay:${180 + idx * 30}ms" data-focus-id="${esc(q.id)}" tabindex="0" role="button" aria-pressed="${q.id === activeFocus.id}">
                  <div class="queue-card-top">
                    <span class="queue-aura-icon tone-${q.tone}" aria-hidden="true">${icon(q.ic, 19)}</span>
                    <span class="pill ${q.pillCls}">${esc(q.pill)}</span>
                  </div>
                  <div>
                    <div class="queue-code">${esc(q.id)}</div>
                    <div class="queue-title">${esc(q.title)}</div>
                    <div class="queue-meta">${esc(q.meta)}</div>
                  </div>
                  <div class="queue-card-foot">
                    <span class="showing-label">${q.id === activeFocus.id ? 'In spotlight' : 'Preview'}</span>
                    <a href="${q.href}" class="queue-open-btn" data-stop-focus="true">Open ${icon('arrowUpRight', 13)}</a>
                  </div>
                </article>
              `).join('')}
            </div>
          </section>
        </div>

        <!-- ================= ZONE 3: RIGHT PLANT TELEMETRY PANEL ================= -->
        <aside class="medora-zone-right" aria-label="Plant telemetry spotlight">
          <div class="zone3-head">
            <div>
              <h2 class="zone3-title">Plant Telemetry</h2>
              <p class="zone3-sub">${esc(activeFocus.focusSub)}</p>
            </div>
            <div class="zone3-head-actions">
              <span class="pill pill-lime" style="gap:6px">
                <span class="live-dot-dark" aria-hidden="true"></span>
                Live
              </span>
              <button type="button" class="zone3-hide-btn" id="toggle-telemetry-close" aria-label="Hide Plant Telemetry panel" title="Expand main workspace">
                Hide
              </button>
            </div>
          </div>

          <div class="medora-spatial-canvas mc-telemetry-swap">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <span class="mono" style="font-size:11.5px;font-weight:600;color:var(--ink)">${esc(activeFocus.focusBadge)}</span>
              <a href="#/traceability" class="arrow-link" style="font-size:11.5px">Trace →</a>
            </div>

            <div class="spatial-stage">
              ${charts.renderPumpFocusGraphic()}
              <div class="spatial-callout tl">
                <span class="callout-k">${esc(activeFocus.callouts.tl.k)}</span>
                <span class="callout-v mono">${esc(activeFocus.callouts.tl.v)}</span>
              </div>
              <div class="spatial-callout tr">
                <span class="callout-k">${esc(activeFocus.callouts.tr.k)}</span>
                <span class="callout-v">${esc(activeFocus.callouts.tr.v)}</span>
              </div>
              <div class="spatial-callout bl">
                <span class="callout-k">${esc(activeFocus.callouts.bl.k)}</span>
                <span class="callout-v num">${esc(activeFocus.callouts.bl.v)}</span>
              </div>
              <div class="spatial-callout br">
                <span class="callout-k">${esc(activeFocus.callouts.br.k)}</span>
                <span class="callout-v num">${esc(activeFocus.callouts.br.v)}</span>
              </div>
            </div>

            <a href="#/traceability" class="medora-telemetry-bar" title="Open Pump Traceability">
              <div class="telemetry-bar-head">
                <span>${esc(activeFocus.barLabel)}</span>
                <span class="mono" style="font-weight:600;color:var(--ink-strong)">${esc(activeFocus.barVal)}</span>
              </div>
              <div class="telemetry-gradient-track">
                <div class="telemetry-marker" style="left:${activeFocus.barPos}%"></div>
              </div>
            </a>
          </div>

          <!-- Bottom 2-Column Non-Duplicated Operational Duo (Stats-First, Single-Color Teal) -->
          <div class="zone3-ux-duo">
            <a href="#/procurement" class="zone3-ux-card">
              <div class="zone3-ux-top">
                <span class="zone3-mini-k">Supplier On-Time</span>
                <span class="zone3-ux-chip is-green">+${otdGainPts} pts</span>
              </div>
              <div class="zone3-mini-v num">${proc.otdPct}% OTD</div>
              <div class="zone3-ux-track" aria-hidden="true">
                <div class="zone3-ux-fill is-green" style="width:${proc.otdPct}%"></div>
              </div>
              <span class="zone3-mini-sub">${proc.otdDelivered} / ${proc.otdDue} due · ${proc.prsWaiting} PRs waiting</span>
            </a>

            <a href="#/job-work" class="zone3-ux-card">
              <div class="zone3-ux-top">
                <span class="zone3-mini-k">Subcontractors</span>
                <span class="zone3-ux-chip is-amber">${jw.returnPct}% back</span>
              </div>
              <div class="zone3-mini-v num">${jw.openOrders} open DC</div>
              <div class="zone3-ux-track" aria-hidden="true">
                <div class="zone3-ux-fill is-amber" style="width:${Math.round(jw.returnPct)}%"></div>
              </div>
              <span class="zone3-mini-sub">${jw.unitsOut} out · ${jw.unitsReturned}/${jw.unitsSent} returned</span>
            </a>
          </div>

          <a href="#/audit" class="btn btn-primary" style="width:100%;height:42px">
            Open Exceptions (${store.mrp.exceptionsBtn}) ${icon('arrowUpRight', 15)}
          </a>
        </aside>
      </div>
    `;

    // Bind progressive disclosure toggles (Zone 3 Plant Telemetry)
    const closeTel = document.getElementById('toggle-telemetry-close');
    if (closeTel) {
      closeTel.addEventListener('click', () => {
        local.telemetryOpen = false;
        window.SB.renderCurrentRoute();
      });
    }
    const openTel = document.getElementById('toggle-telemetry-open');
    if (openTel) {
      openTel.addEventListener('click', () => {
        local.telemetryOpen = true;
        window.SB.renderCurrentRoute();
      });
    }

    // Bind CSV Export (accurate Material Readiness vs Orders On Time)
    const dl = document.getElementById('kpi-download-btn');
    if (dl) {
      dl.addEventListener('click', () => {
        shell.downloadReportCSV(
          `sieme-bee-management-kpi-${store.period}.csv`,
          ['Metric', 'Value', 'Notes'],
          [
            ['Finished Pumps', pd.pumps, pd.pumpsTrend],
            ['Inventory value', formatCr(store.stock.totalCr), `${store.stock.activeItems} active items`],
            ['Material Readiness', `${store.mrp.readyPct}%`, `${store.mrp.shortItems} short, ${store.mrp.proposals} proposals`],
            ['Orders On Time', `${pd.ordersOnTimePct}%`, `${pd.delayed} delayed`],
            ['Open POs', pd.poOpen, `${pd.poOverdue} overdue`],
            ['PPV Spend', `₹${pd.ppvSpent.toFixed(2)} L`, pd.ppvPct],
            ['Supplier On-Time Delivery', `${store.procurement.otdPct}%`, `${store.procurement.otdDelivered} of ${store.procurement.otdDue} due`],
            ['Subcontractor Return Rate', `${store.jobWork.returnPct}%`, `${store.jobWork.unitsOut} units out`],
            ['Pending approvals', ac.pendingTotal, `${ac.pendingByTab.items} items, ${ac.pendingByTab.boms} BOMs, ${ac.pendingByTab.pos} PO`]
          ]
        );
      });
    }

    // Bind Priority Queue spotlight switching
    root.querySelectorAll('[data-focus-id]').forEach((card) => {
      const activate = () => {
        const id = card.getAttribute('data-focus-id');
        if (id && id !== local.focusId) {
          local.focusId = id;
          window.SB.renderCurrentRoute();
        }
      };
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-focus]')) return;
        activate();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });
  };
})();
