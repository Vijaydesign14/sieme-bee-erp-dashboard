/* ==========================================================================
   SIEME BEE ERP — Screen 1: Management KPI (Medora OS 3-Zone Spatial Layout)
   Zone 2 (Center Workspace) + Zone 3 (Right Plant Telemetry & Focus Canvas)
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  const local = {
    focusId: 'PO-2026-141'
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
    const blockedLots = store.quality.heldOnHold + store.quality.heldRejected;

    root.innerHTML = `
      <div class="medora-spatial-grid">
        <!-- ================= ZONE 2: CENTER WORKSPACE ================= -->
        <div class="medora-zone-center">
          <!-- Row 1: Editorial Hero, Dot-Matrix Census, Trajectory Ribbon & Top Actions -->
          <section class="medora-hero-row" aria-label="Operations Command Center">
            <div class="medora-hero-top">
              <div class="medora-hero-identity">
                <h1 class="page-title-hero">Operations Command</h1>
                <span class="medora-role-pill">Workflow Tech · Management / CEO</span>
              </div>
              ${shell.renderTimeframeTabs()}
            </div>

            <div class="medora-hero-split">
              <div class="medora-hero-main">
                <!-- Dot-Matrix Plant Census Strip -->
                <div class="medora-census-strip" aria-label="Key plant metrics">
                  <div class="medora-census-item" title="Finished pumps: ${pd.pumps} (${pd.pumpsTrend})">
                    ${charts.renderDotNum(pd.pumps, { height: 32, dotSize: 4.5, gap: 1.5 })}
                    <span class="pill pill-lime">Pumps</span>
                  </div>
                  <div class="medora-census-item" title="Inventory value: ${formatCr(store.stock.totalCr)}">
                    ${charts.renderDotNum(store.stock.totalCr.toFixed(2), { height: 32, dotSize: 4.5, gap: 1.5 })}
                    <span class="pill pill-white">Cr Stock</span>
                  </div>
                  <div class="medora-census-item" title="Production orders on time: ${pd.ordersOnTimePct}%">
                    ${charts.renderDotNum(`${pd.ordersOnTimePct}%`, { height: 32, dotSize: 4.5, gap: 1.5 })}
                    <span class="pill pill-white">On-Time</span>
                  </div>
                  <div class="medora-census-item" title="Overdue purchase orders: ${pd.poOverdue}">
                    ${charts.renderDotNum(pd.poOverdue, { height: 32, dotSize: 4.5, gap: 1.5, color: '#D63649' })}
                    <span class="pill pill-red">Late PO</span>
                  </div>
                </div>

                <!-- Shift / PPV Trajectory Ribbon -->
                <div class="medora-ribbon" aria-label="PPV trajectory ribbon">
                  <div class="ribbon-now-pill">
                    <span class="ribbon-icon-badge" aria-hidden="true">${icon('signal', 15)}</span>
                    <span style="font-size:12px;font-weight:600">PPV Live</span>
                  </div>
                  <div class="ribbon-svg-wrap">
                    ${charts.renderTrajectoryRibbonPlot(pd.ppvSeries, pd.ppvPlan)}
                  </div>
                  <div class="ribbon-meta">
                    <span class="ribbon-meta-val num">₹${pd.ppvSpent.toFixed(2)} L</span>
                    <span class="ribbon-meta-sub">${esc(pd.ppvPct)}</span>
                  </div>
                </div>
              </div>

              <!-- Top Right Action Cards: Export Reports + Live Plant Pulse -->
              <div class="medora-action-cards">
                <button type="button" class="medora-dicom-card" id="kpi-download-btn" aria-label="Export management KPI report as CSV">
                  <div class="tilted-sheets" aria-hidden="true">
                    <div class="tilted-sheet s1">
                      <span class="sheet-line short"></span>
                      <span class="sheet-line"></span>
                      <span class="sheet-line"></span>
                    </div>
                    <div class="tilted-sheet s2">
                      <span class="sheet-line short"></span>
                      <span class="sheet-line"></span>
                      <span class="sheet-line"></span>
                    </div>
                  </div>
                  <div>
                    <div class="medora-action-title">Export Reports</div>
                    <div class="medora-action-sub">CSV · ${esc(pd.label)}</div>
                  </div>
                </button>

                <a href="#/alerts" class="medora-pulse-card" aria-label="Open live plant pulse alerts">
                  <div style="display:flex;align-items:center;justify-content:space-between">
                    <span class="medora-pulse-icon" aria-hidden="true">${icon('bell', 18)}</span>
                    <span class="pill" style="background:rgba(255,255,255,0.24);color:#FFFFFF;font-size:11px">${al.critical} crit</span>
                  </div>
                  <div>
                    <div class="medora-action-title">Live Plant Pulse</div>
                    <div class="medora-action-sub">${al.openTotal} open alerts · act now</div>
                  </div>
                </a>
              </div>
            </div>
          </section>

          <!-- Row 2: Signature Aura Cards (Green + Solar + Pending Approvals) -->
          <section class="medora-aura-row" aria-label="Readiness, PPV spend, and pending approvals">
            <article class="medora-aura-green">
              <div class="medora-aura-head">
                <span class="medora-aura-label">Plant Readiness</span>
                <span class="medora-aura-chip">MRP Live</span>
              </div>
              <div class="medora-aura-num-row">
                ${charts.renderDotNum(store.mrp.readyPct, { height: 40, dotSize: 5, gap: 1.6, color: '#FFFFFF' })}
                <span class="medora-aura-unit">% ready</span>
              </div>
              ${charts.renderDotHistogram([72, 78, 81, 79, 85, 83, 88, 86, 90, 89, 87, store.mrp.readyPct], `Plant readiness score ${store.mrp.readyPct}%`)}
              <div class="medora-aura-head" style="font-size:11.5px;opacity:0.92">
                <span>${store.mrp.shortItems} short · ${store.mrp.proposals} proposals</span>
                <a href="#/production" style="font-weight:600;text-decoration:underline;text-underline-offset:2px">MRP →</a>
              </div>
            </article>

            <article class="medora-aura-solar">
              <div class="medora-aura-head">
                <span class="medora-aura-label">Live PPV Spend</span>
                <span class="medora-aura-chip">${esc(pd.ppvPct)}</span>
              </div>
              <div class="medora-aura-num-row">
                ${charts.renderDotNum(pd.ppvSpent.toFixed(2), { height: 40, dotSize: 4.8, gap: 1.5, color: '#FFFFFF' })}
                <span class="medora-aura-unit">₹L</span>
              </div>
              ${charts.renderSolarWaveform(pd.ppvSeries, `Live PPV spend ₹${pd.ppvSpent.toFixed(2)} L vs plan ₹${pd.ppvPlanTotal.toFixed(2)} L`)}
              <div class="medora-aura-head" style="font-size:11.5px;opacity:0.94">
                <span>Saved ₹${pd.ppvSaved.toFixed(2)} L vs plan</span>
                <a href="#/procurement" style="font-weight:600;text-decoration:underline;text-underline-offset:2px">POs →</a>
              </div>
            </article>

            <article class="medora-pending-card">
              <div class="medora-aura-head">
                <span style="font-size:13.5px;font-weight:600;color:var(--ink)">CEO Approvals</span>
                <span class="pill ${ac.pendingTotal > 0 ? 'pill-lime' : 'pill-green'}">${ac.pendingTotal} waiting</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px">
                <div class="lime-progress-track" aria-hidden="true">
                  <div class="lime-progress-fill" style="width:${approvalProgressPct}%"></div>
                </div>
                <span style="font-size:11px;color:var(--mute)">Queue pressure · live now</span>
              </div>
              <div class="pending-quick-links">
                <a href="#/approvals?tab=items" class="pending-link-row">
                  <span>Items (Engineering)</span>
                  <span class="mono" style="font-weight:600">${ac.pendingByTab.items}</span>
                </a>
                <a href="#/approvals?tab=boms" class="pending-link-row">
                  <span>BOM Assemblies</span>
                  <span class="mono" style="font-weight:600">${ac.pendingByTab.boms}</span>
                </a>
                <a href="#/approvals?tab=pos" class="pending-link-row">
                  <span>PO Above Limit</span>
                  <span class="mono" style="font-weight:600">${ac.pendingByTab.pos}</span>
                </a>
              </div>
            </article>
          </section>

          <!-- Row 3: 4 Precision Vital Aura Cards -->
          <section class="medora-vitals-row" aria-label="Quality, traceability, accuracy and critical stock">
            <article class="medora-vital-card">
              <div class="vital-head">
                <div>
                  <div class="vital-title">QC / Blocked</div>
                  <div class="vital-sub">Incoming hold</div>
                </div>
                <span class="pill pill-amber">${blockedLots} lots</span>
              </div>
              <div class="vital-thermal-body">
                ${charts.renderThermalPill(64, `${blockedLots} lots`)}
                <div style="display:flex;flex-direction:column;gap:6px;flex:1">
                  <div>
                    <div class="vital-big num">${store.quality.heldOnHold} hold</div>
                    <div class="vital-sub">Awaiting QA</div>
                  </div>
                  <div>
                    <div class="vital-big num" style="color:var(--red)">${store.quality.heldRejected} rej</div>
                    <div class="vital-sub">${store.quality.rejectedTotalPcs} pcs total</div>
                  </div>
                </div>
              </div>
              <a href="#/quality" class="arrow-link">Open Quality →</a>
            </article>

            <article class="medora-vital-card">
              <div class="vital-head">
                <div>
                  <div class="vital-title">Traceability</div>
                  <div class="vital-sub">Laser-marked</div>
                </div>
                <span class="pill pill-green">Verified</span>
              </div>
              <div class="vital-dial-body">
                ${charts.renderRadialDotDial(store.traceability.coveragePct, `Traceability coverage ${store.traceability.coveragePct}%`)}
                <div>
                  <div class="vital-big num">${store.traceability.totalSerials.toLocaleString('en-IN')}</div>
                  <div class="vital-sub">pump serials</div>
                </div>
              </div>
              <a href="#/traceability" class="arrow-link">Trace Serial →</a>
            </article>

            <article class="medora-vital-card">
              <div class="vital-head">
                <div>
                  <div class="vital-title">Inv. Accuracy</div>
                  <div class="vital-sub">Book vs count</div>
                </div>
                <span class="pill pill-white">Audited</span>
              </div>
              <div>
                <div class="vital-big num">${store.stock.accuracyPct}%</div>
                <div class="vital-sub">Last count ${esc(store.stock.lastCountDate)}</div>
              </div>
              ${charts.renderMiniSpline([97.2, 97.6, 98.0, 97.9, 98.3, store.stock.accuracyPct], '#124E54', 'Inventory accuracy spline')}
              <a href="#/inventory" class="arrow-link">Open Inventory →</a>
            </article>

            <article class="medora-vital-card">
              <div class="vital-head">
                <div>
                  <div class="vital-title">Critical Stock</div>
                  <div class="vital-sub">Below minimum</div>
                </div>
                <span class="pill pill-red">${store.stock.lowStock.length} low</span>
              </div>
              <div class="vital-biomarker-list">
                ${store.stock.lowStock.map((item) => `
                  <div class="medora-biomarker-item" title="${esc(item.name)} — ${item.stock} / min ${item.min}">
                    <span class="biomarker-label">${esc(item.code)}</span>
                    <span class="mono" style="font-weight:600;color:${item.tone === 'red' ? 'var(--red)' : 'var(--amber)'}">${item.stock}/${item.min}</span>
                  </div>
                `).join('')}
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
              ${queueItems.map((q) => `
                <article class="medora-queue-card ${q.id === activeFocus.id ? 'is-selected' : ''}" data-focus-id="${esc(q.id)}" tabindex="0" role="button" aria-pressed="${q.id === activeFocus.id}">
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
            <span class="pill pill-lime" style="gap:6px">
              <span class="live-dot-dark" aria-hidden="true"></span>
              Live
            </span>
          </div>

          <div class="medora-spatial-canvas">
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

          <!-- Bottom 2-Column Atmospheric Duo -->
          <div class="medora-zone3-duo">
            <a href="#/inventory" class="zone3-duo-main">
              <div>
                <div class="zone3-mini-k">Inventory Split</div>
                <div class="zone3-mini-v num">${formatCr(store.stock.totalCr)}</div>
              </div>
              <div class="split-mini-bars">
                ${store.stock.categories.map((c) => `
                  <div class="split-mini-row">
                    <div class="split-mini-row-head">
                      <span>${esc(c.label.split(' ')[0])}</span>
                      <span class="mono">${c.pct}%</span>
                    </div>
                    <div class="split-mini-track">
                      <div class="split-mini-fill" style="width:${c.pct}%;background:${c.color === '#0B6B5A' ? '#124E54' : c.color === '#113DBB' ? '#1B405B' : c.color === '#F36F0B' ? '#E69A32' : '#8C939E'}"></div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </a>

            <div class="zone3-duo-stack">
              <a href="#/production" class="zone3-mini-card">
                <span class="zone3-mini-k">MRP Engine</span>
                <span class="zone3-mini-v num">${store.mrp.proposals} proposals</span>
                <span class="zone3-mini-sub">${store.mrp.exceptions} exc · ${store.mrp.shortItems} short</span>
              </a>
              <a href="#/job-work" class="zone3-mini-card">
                <span class="zone3-mini-k">Subcontractors</span>
                <span class="zone3-mini-v num">${store.jobWork.openOrders} open DC</span>
                <span class="zone3-mini-sub">${store.jobWork.unitsOut} units out · 3 vendors</span>
              </a>
            </div>
          </div>

          <a href="#/audit" class="btn btn-primary" style="width:100%;height:40px">
            Open Exceptions (${store.mrp.exceptionsBtn}) ${icon('arrowUpRight', 15)}
          </a>
        </aside>
      </div>
    `;

    // Bind CSV Export
    const dl = document.getElementById('kpi-download-btn');
    if (dl) {
      dl.addEventListener('click', () => {
        shell.downloadReportCSV(
          `sieme-bee-management-kpi-${store.period}.csv`,
          ['Metric', 'Value', 'Notes'],
          [
            ['Finished Pumps', pd.pumps, pd.pumpsTrend],
            ['Inventory value', formatCr(store.stock.totalCr), `${store.stock.activeItems} active items`],
            ['Production Readiness', `${pd.ordersOnTimePct}%`, `${pd.delayed} delayed`],
            ['Open POs', pd.poOpen, `${pd.poOverdue} overdue`],
            ['PPV Spend', `₹${pd.ppvSpent.toFixed(2)} L`, pd.ppvPct],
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
