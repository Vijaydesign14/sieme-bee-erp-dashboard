/* ==========================================================================
   SIEME BEE ERP — Operations Screens (Exact Figma matches):
   Production, Job Work, Quality, Pump Traceability (Upstream & Downstream)
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  // ---------- 1. PRODUCTION ----------
  window.SB.screens['production'] = function (root) {
    const { store, icon, esc, charts, shell, formatINR, getPeriodData } = window.SB;
    const pr = store.production;
    const pd = getPeriodData();

    root.innerHTML = `
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Production</h1>
          <p class="page-sub">Which pump orders are done, running or late, and which missing parts are holding them up.</p>
        </div>
      </header>

      <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start">
        <div class="toolbar-left">
          ${shell.renderTimeframeTabs()}
          <button type="button" class="btn btn-primary" id="run-mrp-btn">${icon('play', 14)} Run MRP</button>
        </div>
        <span class="showing-label">${esc(pd.label)} · MRP plans what to buy and make</span>
      </div>

      <section class="grid-4 snap-mobile" aria-label="Production order counts">
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Production orders</span>
            <div style="margin:2px 0">${charts.renderDotNum(pr.total, { height: 30, dotSize: 4.2, gap: 1.4 })}</div>
            <p class="stat-sub">${pr.completed} done · ${pr.running} running · ${pr.planned} planned</p>
            <div class="stat-viz">
              ${charts.renderStackedBar([
                { label: 'Done', value: pr.completed, color: '#3AA832' },
                { label: 'Run', value: pr.running, color: '#124E54' },
                { label: 'Plan', value: pr.planned, color: '#E69A32' }
              ], { ariaLabel: `${pr.completed} completed, ${pr.running} running, ${pr.planned} planned production orders` })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-white num">${pr.totalUnits} units in total</span></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Completed</span>
            <div style="margin:2px 0">${charts.renderDotNum(pr.completed, { height: 30, dotSize: 4.2, gap: 1.4, color: '#1E6D23' })}</div>
            <p class="stat-sub">${pr.completedUnits} units built and stamped</p>
            <div class="stat-viz">
              ${charts.renderMiniSparkArea([
                { label: 'Jun', val: 2 },
                { label: 'Jul', val: 2 },
                { label: 'Aug', val: 3 },
                { label: 'Sep', val: 3 },
                { label: 'Oct', val: 4 },
                { label: 'Nov', val: pr.completed }
              ], { color: '#3AA832', gradId: 'prod-comp-spark', ariaLabel: 'Completed production orders rising to 4 in Nov' })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-green num">40% of orders</span></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Running</span>
            <div style="margin:2px 0">${charts.renderDotNum(pr.running, { height: 30, dotSize: 4.2, gap: 1.4, color: '#124E54' })}</div>
            <p class="stat-sub">${pr.runningUnits} units in final assembly</p>
            <div class="stat-viz">
              ${charts.renderMiniPillBars([
                { label: 'W1', val: 2 },
                { label: 'W2', val: 3 },
                { label: 'W3', val: 2 },
                { label: 'W4', val: 4 },
                { label: 'W5', val: 3 },
                { label: 'Now', val: pr.running, highlight: true }
              ], { max: 5, color: '#124E54', highlightColor: '#124E54', unit: ' orders', ariaLabel: 'Running production orders weekly trend' })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-info num">30% of orders</span></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Planned</span>
            <div style="margin:2px 0">${charts.renderDotNum(pr.planned, { height: 30, dotSize: 4.2, gap: 1.4, color: '#9C5A08' })}</div>
            <p class="stat-sub">${pr.plannedUnits} units waiting to start</p>
            <div class="stat-viz">
              ${charts.renderMiniPillBars([
                { label: 'PO-448', val: 22 },
                { label: 'PO-451', val: 24, highlight: true },
                { label: 'PO-454', val: 16 }
              ], { max: 30, color: '#E69A32', highlightColor: '#D97706', unit: ' units', ariaLabel: '62 planned pump units queued across 3 orders' })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-amber num">30% of orders</span></div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Late orders</h2>
              <p class="card-sub">Days behind the promised delivery date</p>
            </div>
            <span class="pill pill-red num">4 late</span>
          </div>
          <div class="meter-list">
            ${pr.lateOrders.map((o) => `
              <div>
                <div class="meter-head">
                  <span class="meter-label">${esc(o.id)}</span>
                  <span class="meter-val num" style="color:${o.tone === 'red-fade' ? 'var(--red-accent)' : 'var(--amber)'}">${o.days} days late</span>
                </div>
                <div class="meter-track"><div class="meter-fill fill-${o.tone}" style="width:${o.pct}%"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>6 of 10 orders are on time (60%)</span>
            <a href="#/alerts" class="arrow-link">See all orders</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Money tied up in unfinished pumps</h2>
              <p class="card-sub">Work in progress (WIP) · last 4 months</p>
            </div>
            <span class="pill pill-info num">${pr.wipUnits} units</span>
          </div>
          <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
            <span class="stat-value num">₹${pr.wipL.toFixed(2)} L</span>
            <span class="pill pill-neutral">Up ₹5.20 L since Aug</span>
          </div>
          ${charts.renderAreaChart(pr.wipSeries, '₹ lakh', 'Work in progress trend from ₹7.4 L in Aug to ₹12.6 L in Nov')}
          <div class="card-foot">
            <span class="num">30 in final assembly · 52 in machining · ${formatINR(pr.wipPerUnit)} per unit</span>
            <a href="#/inventory" class="arrow-link">See WIP ledger</a>
          </div>
        </article>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Missing parts holding up assembly</h2>
            <p class="card-sub">Parts from the bill of materials (BOM) that are short or failing quality check</p>
          </div>
          <a href="#/procurement" class="arrow-link">See all 5 shortages</a>
        </div>
        <div class="table-wrap table-wrap-framed">
          <table class="data-table">
            <thead>
              <tr>
                <th>Part</th>
                <th>Priority</th>
                <th class="col-num">In stock</th>
                <th class="col-num">Needed</th>
                <th class="col-num">Short by</th>
                <th class="col-num">Failed quality check</th>
                <th style="text-align:right">Next step</th>
              </tr>
            </thead>
            <tbody>
              ${pr.shortages.map((s) => `
                <tr>
                  <td data-label="Part" class="no-label-mobile"><div class="cell-title mono">${esc(s.code)}</div><div class="cell-sub">${esc(s.name)}</div></td>
                  <td data-label="Priority"><span class="pill pill-${s.tone}">${esc(s.priority)}</span></td>
                  <td data-label="In stock" class="num col-num">${s.inStock}</td>
                  <td data-label="Needed" class="num col-num">${s.needed}</td>
                  <td data-label="Short by" class="num col-num" style="font-weight:700;color:${s.tone === 'red' ? 'var(--red-accent)' : 'var(--amber)'}">${esc(s.shortBy)}</td>
                  <td data-label="Failed QC" class="num col-num">${esc(s.failedQc)}</td>
                  <td data-label="Next step" style="text-align:right"><button type="button" class="btn btn-white btn-pill-table" data-pr="${esc(s.code)}">Raise purchase request</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById('run-mrp-btn').addEventListener('click', async () => {
      const ok = await shell.openConfirm({
        title: 'Run MRP planning now?',
        body: `This will recalculate shortages and purchase proposals across all ${store.stock.activeItems} active items and 10 production orders. Last run: ${store.mrpRunId}.`,
        okLabel: 'Run MRP',
        iconName: 'play'
      });
      if (ok) {
        store.mrpRunId = `MRP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-002`;
        store.lastUpdated = window.SB.currentTimeHHMM();
        shell.showToast(`MRP completed (${store.mrpRunId}) · ${store.mrp.proposals} proposals updated`, null, 6000);
        shell.syncChrome('Operations', 'Production');
      }
    });

    root.querySelectorAll('[data-pr]').forEach((b) => {
      b.addEventListener('click', () => shell.showToast(`Draft PR created for ${b.getAttribute('data-pr')}`, null, 4000));
    });
  };

  // ---------- 2. JOB WORK & SUBCONTRACTING ----------
  window.SB.screens['job-work'] = function (root) {
    const { store, esc, shell, charts, getPeriodData } = window.SB;
    const jw = store.jobWork;
    const pd = getPeriodData();

    root.innerHTML = `
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Job Work and Subcontracting</h1>
          <p class="page-sub">Material we send to outside vendors for machining, plating and heat treatment, and when it comes back.</p>
        </div>
        <div class="page-head-right">
          ${shell.renderTimeframeTabs()}
          <span class="showing-label">${esc(pd.label)}</span>
        </div>
      </header>

      <section class="grid-4 snap-mobile" aria-label="Job work KPI summary">
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Job work orders</span>
            <div style="margin:2px 0">${charts.renderDotNum(jw.totalOrders, { height: 30, dotSize: 4.2, gap: 1.4 })}</div>
            <p class="stat-sub">${jw.openOrders} open · ${jw.closedOrders} closed</p>
            <div class="stat-viz">
              ${charts.renderStackedBar([
                { label: 'Open', value: jw.openOrders, color: '#124E54' },
                { label: 'Closed', value: jw.closedOrders, color: '#3AA832' }
              ], { ariaLabel: `${jw.openOrders} open and ${jw.closedOrders} closed job work orders` })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-green">All tracked</span></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Units sent out</span>
            <div style="margin:2px 0">${charts.renderDotNum(jw.unitsSent, { height: 30, dotSize: 4.2, gap: 1.4, color: '#124E54' })}</div>
            <p class="stat-sub">Material sent to vendors</p>
            <div class="stat-viz">
              ${charts.renderMiniPillBars([
                { label: 'Jun', val: 108 },
                { label: 'Jul', val: 124 },
                { label: 'Aug', val: 132 },
                { label: 'Sep', val: 146 },
                { label: 'Oct', val: 138 },
                { label: 'Nov', val: 163, highlight: true }
              ], { max: 180, color: '#124E54', highlightColor: '#3AA832', unit: ' units', ariaLabel: 'Monthly units dispatched to subcontractors' })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-info num">${jw.openOrders} open challans</span></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Units returned and accepted</span>
            <div style="margin:2px 0">${charts.renderDotNum(jw.unitsReturned, { height: 30, dotSize: 4.2, gap: 1.4, color: '#1E6D23' })}</div>
            <p class="stat-sub num">${jw.returnPct}% of units sent</p>
            <div class="stat-viz">
              ${charts.renderMiniSparkArea([
                { label: 'Jun', val: 74 },
                { label: 'Jul', val: 78 },
                { label: 'Aug', val: 80 },
                { label: 'Sep', val: 82 },
                { label: 'Oct', val: 83.5 },
                { label: 'Nov', val: jw.returnPct }
              ], { color: '#3AA832', gradId: 'jw-return-spark', suffix: '%', ariaLabel: `Return and acceptance rate climbing to ${jw.returnPct}%` })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-green">On track</span></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Units at vendors now</span>
            <div style="margin:2px 0">${charts.renderDotNum(jw.unitsOut, { height: 30, dotSize: 4.2, gap: 1.4, color: '#D63649' })}</div>
            <p class="stat-sub">With 3 vendors</p>
            <div class="stat-viz">
              ${charts.renderStackedBar(
                jw.vendors.map((v, idx) => ({
                  label: v.short === 'Sri Venkateswara' ? 'SVF' : v.short.split(' ')[0],
                  value: v.units,
                  color: idx === 0 ? '#D63649' : idx === 1 ? '#E69A32' : '#124E54'
                })),
                { ariaLabel: '125 units at 3 vendors: Lakshmi 48, Sri Venkateswara 42, Anand 35' }
              )}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-red">1 challan 14 days late</span></div>
        </article>
      </section>

      <section class="grid-charts-main">
        <article class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Open job work orders</h2>
              <p class="card-sub">Latest 4 of ${jw.totalOrders} · sorted by due date</p>
            </div>
            <span class="pill pill-amber num">4 need a look</span>
          </div>
          <div class="table-wrap table-wrap-framed">
            <table class="data-table">
              <thead>
                <tr><th>Order</th><th>Vendor and work</th><th class="col-num">Qty</th><th>Due</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${jw.orders.map((o) => `
                  <tr>
                    <td data-label="Order" class="cell-title mono">${esc(o.order)}</td>
                    <td data-label="Vendor and work" class="no-label-mobile"><div class="cell-title">${esc(o.vendor)}</div><div class="cell-sub">${esc(o.work)}</div></td>
                    <td data-label="Qty" class="num col-num">${esc(o.qty)}</td>
                    <td data-label="Due" class="num" style="font-weight:600;color:${o.tone === 'red' ? 'var(--red-accent)' : 'var(--ink)'};white-space:nowrap">${esc(o.due)}</td>
                    <td data-label="Status"><span class="pill pill-${o.tone}">${esc(o.status)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="card-foot">
            <span>Only 1 challan is more than 8 days late</span>
            <a href="#/alerts" class="arrow-link">See all 16 orders</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Work by process</h2>
              <p class="card-sub">All ${jw.totalOrders} orders</p>
            </div>
            <span class="pill pill-info num">380 units</span>
          </div>
          <div class="decision-list">
            ${jw.processes.map((p) => `
              <div class="decision-row">
                <div class="decision-info">
                  <div class="decision-title">${esc(p.name)}</div>
                  <div class="decision-sub">${esc(p.sub)}</div>
                </div>
                <div style="text-align:right;white-space:nowrap">
                  <div class="decision-title num" style="font-size:13px">${esc(p.orders)}</div>
                  <div class="decision-sub num">${esc(p.units)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </article>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Material sitting at vendors</h2>
            <p class="card-sub">125 units on 12 open challans (DC). Older challans come first.</p>
          </div>
          <div class="chip-row">
            <span class="pill pill-red num">5 out over 7 days</span>
            <span class="pill pill-amber num">4 out 4–7 days</span>
            <span class="pill pill-green num">3 out 1–3 days</span>
          </div>
        </div>
        <div class="table-wrap table-wrap-framed">
          <table class="data-table">
            <thead><tr><th>Vendor</th><th class="col-num">Open challans</th><th class="col-num">Units</th><th>Oldest challan</th><th style="text-align:right">Next step</th></tr></thead>
            <tbody>
              ${jw.vendors.map((v) => `
                <tr>
                  <td data-label="Vendor" class="cell-title">${esc(v.name)}</td>
                  <td data-label="Open challans" class="num col-num">${v.challans}</td>
                  <td data-label="Units" class="num col-num">${v.units}</td>
                  <td data-label="Oldest challan" style="font-weight:${v.late ? 600 : 400};color:${v.late ? 'var(--red-accent)' : 'var(--ink)'}">${esc(v.oldest)}</td>
                  <td data-label="Next step" style="text-align:right"><button type="button" class="btn btn-pill-table ${v.late ? 'btn-primary' : 'btn-white'}" data-jw-cta="${esc(v.name)}">${esc(v.cta)}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="card-foot">
          <span>12 of 12 challans reconciled with stock records</span>
          <a href="#/traceability" class="arrow-link">Open challan tracker</a>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-jw-cta]').forEach((b) => {
      b.addEventListener('click', () => shell.showToast(`Follow-up sent to ${b.getAttribute('data-jw-cta')}`, null, 4000));
    });
  };

  // ---------- 3. QUALITY ----------
  window.SB.screens['quality'] = function (root) {
    const { store, esc, charts, shell, getPeriodData } = window.SB;
    const q = store.quality;
    const pd = getPeriodData();

    root.innerHTML = `
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Quality of incoming material</h1>
          <p class="page-sub">What failed the incoming quality check (IQC), which suppliers it came from, and what is still waiting to be checked.</p>
        </div>
        <div class="page-head-right">
          ${shell.renderTimeframeTabs()}
          <span class="showing-label">${esc(pd.label)} · cards without a period say so</span>
        </div>
      </header>

      <section class="grid-3">
        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Rejected by item type</h2><p class="card-sub">Pieces that failed the check</p></div>
            <span class="pill pill-red num">${q.rejectedTotalPcs} pcs</span>
          </div>
          <div class="meter-list">
            ${q.byItem.map((m, idx) => `
              <div>
                <div class="meter-head"><span class="meter-label">${esc(m.label)}</span><span class="meter-val num">${m.val} pcs</span></div>
                <div class="meter-track"><div class="meter-fill ${idx === q.byItem.length - 1 ? 'fill-grey' : 'fill-teal'}" style="width:${m.pct}%"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span class="num">${q.rejectedTotalPcs} pcs in total</span>
            <a href="#/alerts" class="arrow-link">See rejected items</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Rejected by supplier</h2><p class="card-sub">Who the failed pieces came from</p></div>
            <span class="pill pill-amber num">6 suppliers</span>
          </div>
          <div class="meter-list">
            ${q.bySupplier.map((s) => `
              <div>
                <div class="meter-head"><span class="meter-label">${esc(s.label)}</span><span class="meter-val num">${esc(s.val)}</span></div>
                <div class="meter-track"><div class="meter-fill fill-${s.tone}" style="width:${s.pct}%"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>Red = most rejections</span>
            <a href="#/procurement" class="arrow-link">See supplier scorecards</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Where the lots stand</h2><p class="card-sub">${q.totalLots} lots checked this month</p></div>
            <span class="pill pill-info num">${q.totalLots} lots</span>
          </div>
          <div class="split-tiles" style="margin:auto 0">
            ${q.lotStatus.map((l) => `
              <div class="mini-tile mini-tile-${l.tone}">
                <span class="mini-tile-num num">${l.count}</span>
                <span class="mini-tile-label">${esc(l.label)}</span>
                <span class="mini-tile-sub num">${esc(l.pct)}</span>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>525 units are on hold until checked</span>
            <a href="#/alerts" class="arrow-link">See all 36 lots</a>
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Are rejections going down?</h2><p class="card-sub">Pieces rejected per month · last 6 months</p></div>
            <span class="pill pill-green">Down 22% since Jun</span>
          </div>
          ${charts.renderSimpleBarChart(q.monthlySeries, { steps: [0, 50, 100], max: 140, ariaLabel: 'Monthly rejected pieces falling from 120 in Jun to 94 in Nov' })}
        </article>

        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Lots waiting longest</h2><p class="card-sub">Still not checked · oldest first</p></div>
            <span class="pill pill-amber">3 over / 3 days</span>
          </div>
          <div class="table-wrap table-wrap-framed">
            <table class="data-table">
              <thead><tr><th>Lot</th><th>Item and supplier</th><th class="col-num">Qty</th><th class="col-num">Waiting</th></tr></thead>
              <tbody>
                ${q.waitingLongest.map((w) => `
                  <tr>
                    <td data-label="Lot" class="cell-title mono">${esc(w.lot)}</td>
                    <td data-label="Item and supplier" class="no-label-mobile"><div class="cell-title">${esc(w.item)}</div><div class="cell-sub">${esc(w.supplier)}</div></td>
                    <td data-label="Qty" class="num col-num">${esc(w.qty)}</td>
                    <td data-label="Waiting" class="num col-num" style="font-weight:700;color:var(--amber)">${esc(w.wait)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="card-foot">
            <span>Bearings are also below minimum stock</span>
            <a href="#/alerts" class="arrow-link">See alert</a>
          </div>
        </article>
      </section>
    `;
  };

  // ---------- 4. PUMP TRACEABILITY (Upstream + Downstream Figma frames) ----------
  const traceLocal = { serial: 'SP5-1042', direction: 'from', step: 1, lookupState: 'loaded' };
  const LOOKUP_STATES = [
    { id: 'loaded', label: 'Loaded' },
    { id: 'empty', label: 'Empty' },
    { id: 'loading', label: 'Loading' },
    { id: 'invalid', label: 'Invalid' },
    { id: 'no-record', label: 'No record' },
    { id: 'multiple', label: 'Multiple matches' }
  ];

  function renderLookupStatePanel(stateId, esc, icon) {
    if (stateId === 'empty') {
      return `
        <section class="state-card" aria-label="Enter serial number">
          <div class="icon-tile-sm icon-tile-green">${icon('qrCode', 20)}</div>
          <h2 class="state-title">Enter or scan a pump serial number</h2>
          <p class="state-desc">Type a serial like SP5-1042 or SP5-1043, or click Scan 2D Code to inspect its full origin and dispatch chain.</p>
        </section>
      `;
    }
    if (stateId === 'loading') {
      return `
        <section class="card" aria-busy="true" aria-label="Loading traceability record">
          <div class="skeleton skel-line" style="width:28%"></div>
          <div class="skeleton skel-lg" style="width:52%"></div>
          <div class="skeleton" style="height:120px;width:100%"></div>
        </section>
      `;
    }
    if (stateId === 'invalid') {
      return `
        <section class="state-card state-card-error" role="alert">
          <div class="icon-tile-sm icon-tile-red">${icon('alertTriangle', 20)}</div>
          <h2 class="state-title">Invalid serial format</h2>
          <p class="state-desc">Expected format is SP5-XXXX (for example SP5-1042). Remove special characters and try again.</p>
        </section>
      `;
    }
    if (stateId === 'no-record') {
      return `
        <section class="state-card" aria-label="No record found">
          <div class="icon-tile-sm icon-tile-amber">${icon('search', 20)}</div>
          <h2 class="state-title">No record found for this serial</h2>
          <p class="state-desc">Check the laser-etched code on the pump casing or try demo serials SP5-1042 or SP5-1043.</p>
        </section>
      `;
    }
    if (stateId === 'multiple') {
      return `
        <section class="card" aria-label="Multiple matching serials">
          <div class="card-head">
            <div>
              <h2 class="card-title">Multiple matches found</h2>
              <p class="card-sub">Select the exact pump serial to load its full traceability timeline.</p>
            </div>
            <span class="pill pill-info">2 matches</span>
          </div>
          <div class="decision-list">
            <div class="decision-row">
              <div class="decision-info"><div class="decision-title num">SP5-1042</div><div class="decision-sub">1530 Assembled Pump · Batch LOT-2007 · Lakshmi CNC Works</div></div>
              <button type="button" class="btn btn-primary btn-sm" data-pick-serial="SP5-1042">Open SP5-1042</button>
            </div>
            <div class="decision-row">
              <div class="decision-info"><div class="decision-title num">SP5-1043</div><div class="decision-sub">KORVA-SPL-100 Self-priming · Batch LOT-2008 · Sri Venkateswara Foundries</div></div>
              <button type="button" class="btn btn-white btn-sm" data-pick-serial="SP5-1043">Open SP5-1043</button>
            </div>
          </div>
        </section>
      `;
    }
    return '';
  }

  window.SB.screens['traceability'] = function (root, params, ctx) {
    const { store, icon, esc, shell } = window.SB;
    if (ctx && ctx.isNavigation && params && params.get('serial')) {
      const candidate = params.get('serial').trim().toUpperCase();
      if (store.traceability.pumps[candidate]) {
        if (candidate !== traceLocal.serial) {
          traceLocal.serial = candidate;
          traceLocal.step = traceLocal.direction === 'went' ? 4 : 1;
        }
        traceLocal.lookupState = 'loaded';
      } else {
        traceLocal.lookupState = 'no-record';
      }
    }
    window.SB.replaceRouteParams('traceability', { serial: traceLocal.serial });

    const pump = store.traceability.pumps[traceLocal.serial] || store.traceability.pumps['SP5-1042'];
    const isDown = traceLocal.direction === 'went';
    const chainItems = isDown ? pump.downstreamChain : pump.upstreamChain;
    const timelineSteps = isDown ? pump.downstreamSteps : pump.steps;
    const currentStep = timelineSteps.find((s) => s.step === traceLocal.step) || timelineSteps[0];

    root.innerHTML = `
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Pump Traceability</h1>
          <p class="page-sub">Look up any pump by serial number and see where every part came from, who checked it, and when it was built.</p>
        </div>
      </header>

      <!-- Section 1: Serial Lookup Card -->
      <section class="trace-lookup-card" aria-label="Serial number lookup">
        <div class="trace-lookup-row">
          <div class="trace-search-box">
            <span class="search-icon" aria-hidden="true">${icon('qrCode', 17)}</span>
            <label for="trace-serial-input" class="visually-hidden">Pump serial number</label>
            <input type="text" id="trace-serial-input" list="pump-serial-list" value="${esc(traceLocal.lookupState === 'empty' ? '' : traceLocal.serial)}" placeholder="Enter serial no., e.g. SP5-1042">
            <datalist id="pump-serial-list">
              ${Object.keys(store.traceability.pumps).map((s) => `<option value="${s}"></option>`).join('')}
            </datalist>
            <button type="button" class="trace-clear-btn" id="trace-clear-btn" aria-label="Clear serial number">${icon('x', 14)}</button>
          </div>
          <button type="button" class="btn btn-white" id="trace-scan-btn">${icon('scan', 16)} Scan 2D Code</button>
          <button type="button" class="btn btn-primary" id="trace-search-btn">${icon('search', 16)} Search</button>
        </div>
        <div class="lookup-state-row" role="group" aria-label="Lookup state preview">
          <span>Lookup state:</span>
          ${LOOKUP_STATES.map((st) => `
            <button type="button" class="lookup-state-btn" data-lookup-state="${st.id}" aria-pressed="${traceLocal.lookupState === st.id}">${st.label}</button>
          `).join('')}
        </div>
      </section>

      ${traceLocal.lookupState !== 'loaded' ? renderLookupStatePanel(traceLocal.lookupState, esc, icon) : `
        <!-- Section 2: Pump Overview Gradient Hero -->
        <section class="trace-hero" aria-label="Pump overview summary">
          <div class="trace-hero-top">
            <div class="trace-hero-left">
              <div class="trace-hero-icon" aria-hidden="true">${icon('traceNode', 22)}</div>
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <h2 class="trace-serial num">${esc(pump.serial)}</h2>
                  <span class="trace-hero-pill">Traceability: Complete</span>
                  <span class="trace-hero-pill">Quality: Passed</span>
                </div>
                <p class="trace-hero-sub">${esc(pump.model)}</p>
              </div>
            </div>
            <span class="trace-hero-pill" style="padding:5px 14px;font-size:12px">Assembly Completed</span>
          </div>
          <div class="trace-hero-stats">
            <div>
              <div class="trace-stat-label">Current location</div>
              <div class="trace-stat-val">${esc(pump.currentLocation)}</div>
            </div>
            <div>
              <div class="trace-stat-label">Time from order to assembly</div>
              <div class="trace-stat-val num">${esc(pump.leadTime)}</div>
            </div>
            <div>
              <div class="trace-stat-label">Main material supplier</div>
              <div class="trace-stat-val">${esc(pump.mainVendor)}</div>
            </div>
            <div>
              <div class="trace-stat-label">Assembly completion date</div>
              <div class="trace-stat-val num">${esc(pump.assembledOn)}</div>
            </div>
          </div>
        </section>

        <!-- Section 3: Traceability Direction + 6-card Chain -->
        <section class="card" aria-label="Traceability direction">
          <div class="trace-dir-head">
            <div class="trace-dir-toggle" role="group" aria-label="Traceability direction">
              <button type="button" class="trace-dir-btn" data-dir="from" aria-pressed="${!isDown}">WHERE IT CAME FROM</button>
              <button type="button" class="trace-dir-btn" data-dir="went" aria-pressed="${isDown}">WHERE IT WENT</button>
            </div>
            <span class="showing-label">${isDown ? 'Downstream flow chain · 6 milestones' : 'Upstream origin chain · 6 verified source records'}</span>
          </div>
          <div class="trace-chain-grid">
            ${chainItems.map((c) => `
              <div class="trace-chain-card ${c.pending ? 'is-pending' : ''}">
                <span class="trace-chain-label">${esc(c.label)}</span>
                <span class="trace-chain-val num">${esc(c.val)}</span>
                <span class="trace-chain-meta ${c.pass ? 'is-pass' : ''}">${esc(c.meta)}</span>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Section 4: Step by Step Timeline -->
        <section class="card" aria-label="${isDown ? 'Downstream Flow Timeline' : 'Life of this pump, step by step'}">
          <div class="card-head">
            <div>
              <h2 class="card-title">${isDown ? 'Downstream Flow Timeline' : 'Life of this pump, step by step'}</h2>
              <p class="card-sub">${isDown ? 'Select a downstream milestone to inspect work orders, job work movements, assembly, and warehouse stock.' : 'Select a step to see its documents, quantities and who signed it off.'}</p>
            </div>
            <span class="pill pill-green">${isDown ? '4 of 5 passed' : '5 of 5 passed'}</span>
          </div>
          <div class="stepper-grid" role="list">
            ${timelineSteps.map((st) => `
              <button type="button" class="step-btn" data-step="${st.step}" ${st.step === currentStep.step ? 'aria-current="step"' : ''} role="listitem">
                <span class="step-top">
                  <span class="step-num">Step ${st.step}</span>
                  <span class="pill ${st.badge === 'Pending' ? 'pill-amber' : 'pill-green'}">${esc(st.badge)}</span>
                </span>
                <span class="step-title">${esc(st.title)}</span>
                <span class="step-ref">${esc(st.ref)}</span>
                <span class="step-date num">${esc(st.date)}</span>
              </button>
            `).join('')}
          </div>
        </section>

        <!-- Section 5: Selected Step Details + Logs -->
        <section class="grid-trace-detail">
          <article class="card">
            <div class="card-head">
              <div>
                <p class="card-sub" style="color:var(--teal);font-weight:700;letter-spacing:0.3px;margin:0 0 2px">${esc(currentStep.heading)}</p>
                <h2 class="card-title">${esc(currentStep.subHeading)}</h2>
              </div>
              <span class="pill ${currentStep.statusBadge === 'Pending Dispatch' ? 'pill-amber' : 'pill-green'}">${esc(currentStep.statusBadge)}</span>
            </div>
            <div class="trace-kv-grid">
              ${currentStep.kv.map((item) => `
                <div class="trace-kv-tile">
                  <div class="trace-kv-tile-label">${esc(item.k)}</div>
                  <div class="trace-kv-tile-val num">${esc(item.v)}</div>
                </div>
              `).join('')}
            </div>
            <div class="trace-actions-row">
              ${(currentStep.actions || ['Open Document']).map((lbl, idx) => `
                <button type="button" class="btn ${idx === 0 ? 'btn-primary' : 'btn-white'} btn-sm" style="height:34px;border-radius:32px" data-trace-act="${esc(lbl)}">${esc(lbl)}</button>
              `).join('')}
            </div>
            <div class="card-foot">
              <span class="num">${esc(currentStep.note)}</span>
              <span class="pill ${isDown ? 'pill-amber' : 'pill-green'}">${isDown ? 'Verified stock' : 'Reconciled'}</span>
            </div>
          </article>

          <div class="grid-trace-right">
            <article class="card" style="height:auto">
              <div class="card-head">
                <div>
                  <h2 class="card-title">${isDown ? 'Downstream Custody Log' : 'Audit Trail'}</h2>
                  <p class="card-sub">${isDown ? 'Immutable handoffs from shop floor to warehouse' : 'Immutable verification & custody log'}</p>
                </div>
                <span class="pill pill-info">${icon('lock', 12)} Locked Log</span>
              </div>
              <div class="locked-log">
                ${(isDown ? pump.downstreamLog : pump.lockedLog).map((l) => `
                  <div class="locked-entry">
                    <div>
                      <div class="cell-title" style="display:flex;align-items:center;gap:8px">
                        <span class="status-dot dot-green"></span>${esc(l.title)}
                      </div>
                      <div class="cell-sub" style="padding-left:16px">${esc(l.sub)}</div>
                    </div>
                    <span class="showing-label num">${esc(l.time)}</span>
                  </div>
                `).join('')}
              </div>
            </article>

            <article class="card" style="height:auto">
              <div class="card-head">
                <div>
                  <h2 class="card-title">${isDown ? 'Dispatch Readiness' : 'Missing Records & Exceptions'}</h2>
                  <p class="card-sub">${isDown ? 'Only verified downstream records are displayed' : 'Automated gap & quantity mismatch checks'}</p>
                </div>
                <span class="pill ${isDown ? 'pill-amber' : 'pill-green'}">${isDown ? 'Pending Dispatch' : '0 Exceptions'}</span>
              </div>
              ${isDown ? `
                <div class="exception-box is-amber">
                  <span>No customer dispatch or delivery challan recorded yet</span>
                  <span class="pill pill-amber">In Stock</span>
                </div>
              ` : `
                <div style="display:flex;flex-direction:column;gap:8px">
                  ${pump.exceptions.map((ex) => `
                    <div class="exception-box is-${ex.tone}">
                      <span>${esc(ex.text)}</span>
                      <span class="pill pill-${ex.tone}">${esc(ex.badge)}</span>
                    </div>
                  `).join('')}
                </div>
              `}
            </article>
          </div>
        </section>
      `}
    `;

    root.querySelectorAll('[data-lookup-state]').forEach((b) => {
      b.addEventListener('click', () => {
        traceLocal.lookupState = b.getAttribute('data-lookup-state');
        window.SB.renderCurrentRoute();
      });
    });

    root.querySelectorAll('[data-pick-serial]').forEach((b) => {
      b.addEventListener('click', () => {
        traceLocal.serial = b.getAttribute('data-pick-serial');
        traceLocal.lookupState = 'loaded';
        traceLocal.step = traceLocal.direction === 'went' ? 4 : 1;
        window.SB.renderCurrentRoute();
      });
    });

    root.querySelectorAll('[data-step]').forEach((b) => {
      b.addEventListener('click', () => {
        traceLocal.step = Number(b.getAttribute('data-step'));
        window.SB.renderCurrentRoute();
      });
    });

    root.querySelectorAll('[data-dir]').forEach((b) => {
      b.addEventListener('click', () => {
        traceLocal.direction = b.getAttribute('data-dir');
        traceLocal.step = traceLocal.direction === 'went' ? 4 : 1;
        window.SB.renderCurrentRoute();
      });
    });

    const serialInput = document.getElementById('trace-serial-input');
    const doSearch = () => {
      const val = (serialInput ? serialInput.value : '').trim().toUpperCase();
      if (!val) {
        traceLocal.lookupState = 'empty';
      } else if (!/^[A-Z0-9-]+$/.test(val)) {
        traceLocal.lookupState = 'invalid';
      } else if (store.traceability.pumps[val]) {
        traceLocal.serial = val;
        traceLocal.lookupState = 'loaded';
        traceLocal.step = traceLocal.direction === 'went' ? 4 : 1;
      } else {
        traceLocal.lookupState = 'no-record';
      }
      window.SB.renderCurrentRoute();
    };

    const searchBtn = document.getElementById('trace-search-btn');
    if (searchBtn) searchBtn.addEventListener('click', doSearch);
    if (serialInput) serialInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });

    const clearBtn = document.getElementById('trace-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        traceLocal.lookupState = 'empty';
        window.SB.renderCurrentRoute();
      });
    }

    const scanBtn = document.getElementById('trace-scan-btn');
    if (scanBtn) {
      scanBtn.addEventListener('click', () => {
        traceLocal.serial = 'SP5-1042';
        traceLocal.lookupState = 'loaded';
        shell.showToast('Scanned 2D code: SP5-1042', null, 3000);
        window.SB.renderCurrentRoute();
      });
    }

    root.querySelectorAll('[data-trace-act]').forEach((b) => {
      b.addEventListener('click', () => {
        shell.showToast(`${b.getAttribute('data-trace-act')} (${pump.serial})`, null, 3500);
      });
    });
  };
})();
