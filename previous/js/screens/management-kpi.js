/* ==========================================================================
   SIEME BEE ERP — Screen 1: Management KPI (Operations Command Center)
   Matches Figma frame "ADMIN KPI" 1:1
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  window.SB.screens['management-kpi'] = function (root) {
    const { store, icon, esc, formatCr, charts, shell, getApprovalCounts, getPeriodData } = window.SB;
    const ac = getApprovalCounts();
    const pd = getPeriodData();
    const ppvOverPoint = pd.ppvSeries.find((d) => d.over);

    const stockDonut = charts.renderDonut(
      store.stock.categories.map((c) => ({ label: c.label, value: c.pct, color: c.color, valueText: `${formatCr(c.cr)} (${c.pct}%)` })),
      formatCr(store.stock.totalCr),
      'stock value',
      `Stock value donut chart totaling ${formatCr(store.stock.totalCr)}: Raw material 38%, Finished pumps 32%, Components 18%, Others 12%.`
    );

    const jobWorkDonut = charts.renderDonut(
      store.jobWork.aging.map((a) => ({ label: a.label, value: a.count, color: a.color, valueText: `${a.count} challans (${a.pct}%)` })),
      String(store.jobWork.openOrders),
      'open challans',
      'Subcontractor aging donut chart showing 12 open challans: 5 over 7 days, 4 between 4 and 7 days, and 3 between 1 and 3 days.'
    );

    root.innerHTML = `
      <!-- Header -->
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title-hero">Operations Command Center</h1>
          <p class="page-sub-lg">Purchasing, stock, quality and production at a glance.</p>
        </div>
        <div class="page-head-right">
          <div class="page-head-controls">
            ${shell.renderTimeframeTabs()}
            <button type="button" class="btn btn-white" id="kpi-download-btn">${icon('download', 16)} Download report</button>
          </div>
          <span class="showing-label">${esc(pd.label)} · cards without a period say so</span>
        </div>
      </header>

      <!-- Row 1: 4 KPI Cards -->
      <section class="grid-4 snap-mobile" aria-label="Key performance indicators">
        <article class="stat-card">
          <div class="stat-card-top">
            <div class="stat-label-row">${icon('box', 16)}<span>Finished Pumps</span></div>
            <div class="stat-value num">${pd.pumps}</div>
            <p class="stat-sub">4 of 10 production orders done</p>
          </div>
          <div class="stat-badge-row">
            <span class="pill pill-green">${icon('trendingUp', 13)} ${esc(pd.pumpsTrend)}</span>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-top">
            <div class="stat-label-row">${icon('warehouse', 16)}<span>Inventory value</span></div>
            <div class="stat-value num">${formatCr(store.stock.totalCr)}</div>
            <p class="stat-sub">${store.stock.activeItems} active items, all counted</p>
          </div>
          <div class="stat-badge-row">
            <span class="pill pill-green">${icon('trendingUp', 13)} ${store.stock.changePct}% vs Oct</span>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-top">
            <div class="stat-label-row">${icon('checkCircle', 16)}<span>Production Readiness</span></div>
            <div class="stat-value num">${pd.ordersOnTimePct}%</div>
            <p class="stat-sub">6 of 10 production orders on time</p>
          </div>
          <div class="stat-badge-row">
            <span class="pill pill-amber">${pd.delayed} delayed</span>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-top">
            <div class="stat-label-row">${icon('boxes', 16)}<span>Open POs</span></div>
            <div class="stat-value num">${pd.poOpen}</div>
            <p class="stat-sub">82% of committed spend placed</p>
          </div>
          <div class="stat-badge-row">
            <span class="pill pill-red">${icon('alertTriangle', 13)} ${pd.poOverdue} overdue</span>
          </div>
        </article>
      </section>

      <!-- Row 2: PPV Bar Chart + Task & Approvals -->
      <section class="grid-charts-main" aria-label="Spend variance and pending approvals">
        <article class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Purchase Price Variance</h2>
              <p class="card-sub">Purchase spend per day vs standard cost (PPV) · ${esc(pd.ppvRange)}</p>
            </div>
            <span class="pill pill-green">${esc(pd.ppvPct)}</span>
          </div>
          ${charts.renderPPVBarChart(pd.ppvSeries, pd.ppvPlan)}
          <div class="chart-legend" aria-hidden="true">
            <span class="legend-item"><span class="legend-dot" style="background:linear-gradient(180deg,#0C7F70 0%,#095A60 100%)"></span>Below plan</span>
            <span class="legend-item"><span class="legend-dot" style="background:linear-gradient(180deg,#FE9620 0%,#FE611C 100%)"></span>Above plan${ppvOverPoint ? ` (${esc(ppvOverPoint.label)})` : ''}</span>
            <span class="legend-item"><span class="legend-dashed"></span>Plan: ₹${pd.ppvPlan.toFixed(1)} L per day</span>
          </div>
          <div class="card-foot">
            <span class="num">Spent ₹${pd.ppvSpent.toFixed(2)} L against a plan of ₹${pd.ppvPlanTotal.toFixed(2)} L</span>
            <span class="pill pill-green num">Saved ₹${pd.ppvSaved.toFixed(2)} L</span>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Task &amp; Approvals</h2>
              <p class="card-sub">Live now · <span class="num">${ac.pendingTotal}</span> items</p>
            </div>
            <span class="pill ${ac.pendingTotal > 0 ? 'pill-info' : 'pill-green'}">${ac.pendingTotal > 0 ? 'Action needed' : 'Caught up'}</span>
          </div>
          <div class="decision-list">
            <div class="decision-row">
              <div class="decision-info">
                <div class="decision-title">Item approvals</div>
                <div class="decision-sub">New items from Engineering</div>
              </div>
              <div class="decision-actions">
                ${shell.countBadge(ac.pendingByTab.items, 'info')}
                <a href="#/approvals?tab=items" class="btn btn-white btn-xs">Review</a>
              </div>
            </div>
            <div class="decision-row">
              <div class="decision-info">
                <div class="decision-title">Bills of materials (BOM)</div>
                <div class="decision-sub">Assemblies ready for MRP</div>
              </div>
              <div class="decision-actions">
                ${shell.countBadge(ac.pendingByTab.boms, 'info')}
                <a href="#/approvals?tab=boms" class="btn btn-white btn-xs">Review</a>
              </div>
            </div>
            <div class="decision-row">
              <div class="decision-info">
                <div class="decision-title">Purchase order above limit</div>
                <div class="decision-sub">PO-2026-141 · ₹2.44 L</div>
              </div>
              <div class="decision-actions">
                ${shell.countBadge(ac.pendingByTab.pos, 'info')}
                <a href="#/approvals?tab=pos" class="btn btn-white btn-xs">Review</a>
              </div>
            </div>
          </div>
          <div class="other-teams-box">
            <strong>With other teams (nothing for you to do)</strong>
            Store receipts 2 · Quotations 5 · Subcontractor expenses 3
          </div>
          <div class="card-foot">
            <span class="num">${ac.pendingTotal} waiting for you</span>
            <a href="#/approvals" class="arrow-link">Open approvals</a>
          </div>
        </article>
      </section>

      <!-- Row 3: Inventory value by category + Job work Outstanding -->
      <section class="grid-donuts" aria-label="Inventory and job work breakdown">
        <article class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Inventory value by category</h2>
              <p class="card-sub num">${formatCr(store.stock.totalCr)} · ${store.stock.activeItems} active items</p>
            </div>
            <span class="pill pill-green">Matches records</span>
          </div>
          <div class="donut-layout" style="margin:auto 0">
            ${stockDonut}
            <div class="donut-rows">
              ${store.stock.categories.map((c) => `
                <div class="donut-row">
                  <span class="donut-row-label"><span class="donut-swatch" style="background:${c.color}"></span>${esc(c.label)}</span>
                  <span class="donut-row-val num"><strong>${formatCr(c.cr)}</strong><span style="color:var(--ink-2)">${c.pct}%</span></span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="card-foot">
            <span class="num">Unfinished pumps (WIP) ₹${store.production.wipL.toFixed(2)} L</span>
            <a href="#/inventory" class="arrow-link">Open inventory</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Job work Outstanding</h2>
              <p class="card-sub">${store.jobWork.openOrders} open challans (DC) · how long material has been out</p>
            </div>
            <span class="pill pill-amber num">${store.jobWork.unitsOut} units out</span>
          </div>
          <div class="donut-layout">
            ${jobWorkDonut}
            <div class="donut-rows">
              ${store.jobWork.aging.map((a) => `
                <div class="donut-row tone-${a.tone}">
                  <span class="donut-row-label"><span class="donut-swatch" style="background:${a.color}"></span>${esc(a.label)}</span>
                  <span class="donut-row-val num"><strong>${a.count}</strong><span>${a.pct}%</span></span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="vendor-strip">
            ${store.jobWork.vendors.map((v) => `
              <div class="vendor-mini">
                <div class="vendor-mini-name">${esc(v.short)}</div>
                <div class="vendor-mini-meta num">${v.challans} challans · ${v.units} units</div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>DC = note for goods sent out</span>
            <a href="#/job-work" class="arrow-link">Open job work</a>
          </div>
        </article>
      </section>

      <!-- Row 4: 3-column mini cards -->
      <section class="grid-3" aria-label="Traceability, accuracy, and QC summary">
        <article class="card">
          <div class="card-head">
            <h2 class="card-title">Traceability Coverage</h2>
            <span class="pill pill-green">Laser-marked</span>
          </div>
          <div class="ring-layout">
            ${charts.renderRing(store.traceability.coveragePct, '#0D7A5F', `Traceability coverage ${store.traceability.coveragePct}%`)}
            <div>
              <div class="decision-title num">${store.traceability.totalSerials.toLocaleString('en-IN')} pump serials</div>
              <p class="ring-text-teal">99.2% can be traced to their parts</p>
              <p class="ring-text-muted">0.8% not yet covered</p>
            </div>
          </div>
          <div class="card-foot">
            <span>Look up any serial</span>
            <a href="#/traceability" class="arrow-link">Open</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <h2 class="card-title">Inventory accuracy</h2>
            <span class="pill pill-green">Audited</span>
          </div>
          <div class="ring-layout">
            ${charts.renderRing(store.stock.accuracyPct, '#3525CD', `Inventory accuracy ${store.stock.accuracyPct}%`)}
            <div>
              <div class="decision-title">Counted vs system</div>
              <p class="card-sub">Physical count matches the book stock</p>
            </div>
          </div>
          <div class="card-foot">
            <span>Last count ${store.stock.lastCountDate}</span>
            <a href="#/inventory" class="arrow-link">Open</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <h2 class="card-title">QC / Blocked Stock</h2>
            <span class="pill pill-amber num">4 lots</span>
          </div>
          <div class="split-tiles">
            <div class="mini-tile mini-tile-amber">
              <span class="mini-tile-num num">${store.quality.heldOnHold}</span>
              <span class="mini-tile-label">On hold</span>
            </div>
            <div class="mini-tile mini-tile-red">
              <span class="mini-tile-num num">${store.quality.heldRejected}</span>
              <span class="mini-tile-label">Rejected</span>
            </div>
          </div>
          <div class="card-foot">
            <span>Incoming quality check</span>
            <a href="#/quality" class="arrow-link">Open</a>
          </div>
        </article>
      </section>

      <!-- Row 5: SIEME BEE MRP ENGINE Banner -->
      <section class="mrp-strip" aria-label="MRP planning governance">
        <div class="mrp-head">
          <span class="pill pill-info">SIEME BEE MRP ENGINE</span>
          <h2 class="card-title">Material Readiness &amp; Planning Governance (${store.mrp.readyPct}% Pump Readiness)</h2>
          <p class="card-sub" style="font-size:13px">MRP works out what to buy and make for open orders.</p>
        </div>
        <div class="mrp-stats">
          <div class="mrp-stat-col">
            <div class="mrp-stat-num num">${store.mrp.shortItems}</div>
            <div class="mrp-stat-label">items short</div>
          </div>
          <div class="mrp-stat-col">
            <div class="mrp-stat-num num">${store.mrp.proposals}</div>
            <div class="mrp-stat-label">proposals (${esc(store.mrp.proposalsNote)})</div>
          </div>
          <div class="mrp-stat-col">
            <div class="mrp-stat-num num">${store.mrp.exceptions}</div>
            <div class="mrp-stat-label">exceptions to review</div>
          </div>
          <div class="mrp-stat-col">
            <div class="mrp-stat-num num">${store.mrp.lowStockCount}</div>
            <div class="mrp-stat-label">items below minimum stock</div>
          </div>
        </div>
        <div class="mrp-actions">
          <a href="#/production" class="btn btn-primary" style="height:36px">Open MRP &amp; planning</a>
          <a href="#/audit" class="btn btn-white" style="height:36px">Exceptions (${store.mrp.exceptionsBtn})</a>
        </div>
      </section>
    `;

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
            ['Pending approvals', ac.pendingTotal, `${ac.pendingByTab.items} items, ${ac.pendingByTab.boms} BOMs, ${ac.pendingByTab.pos} PO`]
          ]
        );
      });
    }
  };
})();