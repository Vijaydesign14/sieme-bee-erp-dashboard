/* ==========================================================================
   SIEME BEE ERP — Operations Screens (Teal-first Medora OS Charts & Maps):
   Production, Job Work, Quality, Pump Traceability (Upstream & Downstream)
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  // Helper: Teal monochromatic ramp (fundamental colors reserved for pills/alerts)
  const TEAL_RAMP = ['#085446', '#0D7A5F', '#14B8A6', '#2DD4BF', '#5EEAD4', '#CCFBF1'];

  // ---------- 1. PRODUCTION ----------
  window.SB.screens['production'] = function (root) {
    const { store, icon, esc, charts, shell, formatINR, getPeriodData } = window.SB;
    const pr = store.production;
    const pd = getPeriodData();

    const completedOrderPct = Math.round((pr.completed / Math.max(1, pr.total)) * 100);
    const completedUnitPct = Math.round((pr.completedUnits / Math.max(1, pr.totalUnits)) * 100);
    const runningOrderPct = Math.round((pr.running / Math.max(1, pr.total)) * 100);
    const plannedOrderPct = Math.round((pr.planned / Math.max(1, pr.total)) * 100);
    const avgUnitsPerOrder = Math.round(pr.totalUnits / Math.max(1, pr.total));
    const wipStart = pr.wipSeries[0];
    const wipDelta = pr.wipL - wipStart.val;
    const onTimeCount = Math.max(0, pr.total - pr.lateOrders.length);
    const maxLateDays = pr.lateOrders.reduce((m, o) => Math.max(m, o.days), 0);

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
        <article class="stat-card pg-reveal" style="--pg-delay:0ms">
          <div class="stat-card-top">
            <span class="stat-label">Production orders</span>
            <div style="margin:2px 0">${charts.renderDotNum(pr.total, { height: 28, color: '#085446' })}</div>
            <p class="stat-sub">${pr.completed} done · ${pr.running} running · ${pr.planned} planned</p>
            <div class="kpi-viz-slot">
              ${charts.renderStackedBar([
                { label: 'Done', value: pr.completed, color: '#085446' },
                { label: 'Run', value: pr.running, color: '#0D7A5F' },
                { label: 'Plan', value: pr.planned, color: '#5EEAD4' }
              ], { ariaLabel: `${pr.completed} completed, ${pr.running} running, ${pr.planned} planned production orders` })}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">On-time rate</span><span class="stat-v is-teal-strong">${pd.ordersOnTimePct}%</span></div>
              <div class="stat-row"><span class="stat-k">Avg / order</span><span class="stat-v">${avgUnitsPerOrder} units</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-white num">${pr.totalUnits} units in total</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:40ms">
          <div class="stat-card-top">
            <span class="stat-label">Completed</span>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0">
              <div>
                ${charts.renderDotNum(pr.completed, { height: 28, color: '#085446' })}
                <p class="stat-sub" style="margin-top:4px">${pr.completedUnits} units built</p>
              </div>
              ${charts.renderRing(completedUnitPct, '#0D7A5F', `${completedUnitPct}% of total planned units built (${pr.completedUnits} of ${pr.totalUnits})`)}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Units built</span><span class="stat-v">${pr.completedUnits} / ${pr.totalUnits}</span></div>
              <div class="stat-row"><span class="stat-k">Period pumps</span><span class="stat-v is-teal-strong">${pd.pumps} u</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-green num">${completedOrderPct}% of orders</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:80ms">
          <div class="stat-card-top">
            <span class="stat-label">Running</span>
            <div style="margin:2px 0">${charts.renderDotNum(pr.running, { height: 28, color: '#085446' })}</div>
            <p class="stat-sub">${pr.runningUnits} units in assembly · WIP trend</p>
            <div class="kpi-viz-slot">
              ${charts.renderMiniSparkArea(
                pr.wipSeries.map((d) => ({ label: d.label, val: d.val })),
                { color: '#0D7A5F', gradId: 'prod-wip-spark', suffix: ' L', ariaLabel: `WIP value rising from ₹${wipStart.val.toFixed(1)} L in ${wipStart.label} to ₹${pr.wipL.toFixed(1)} L in Nov` }
              )}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">In assembly</span><span class="stat-v">${pr.runningUnits} units</span></div>
              <div class="stat-row"><span class="stat-k">WIP value</span><span class="stat-v is-teal-strong">₹${pr.wipL.toFixed(2)} L</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-info num">${runningOrderPct}% of orders</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:120ms">
          <div class="stat-card-top">
            <span class="stat-label">Planned</span>
            <div style="margin:2px 0">${charts.renderDotNum(pr.planned, { height: 28, color: '#085446' })}</div>
            <p class="stat-sub">${pr.plannedUnits} units waiting to start</p>
            <div class="kpi-viz-slot">
              ${charts.renderMiniPillBars([
                { label: 'Done', val: pr.completedUnits, color: '#5EEAD4' },
                { label: 'Run', val: pr.runningUnits, color: '#14B8A6' },
                { label: 'Plan', val: pr.plannedUnits, highlight: true }
              ], { max: Math.max(pr.completedUnits, pr.runningUnits, pr.plannedUnits) + 12, color: '#14B8A6', highlightColor: '#085446', unit: ' units', ariaLabel: `Unit breakdown: ${pr.completedUnits} completed, ${pr.runningUnits} running, ${pr.plannedUnits} planned` })}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Units queued</span><span class="stat-v">${pr.plannedUnits} units</span></div>
              <div class="stat-row"><span class="stat-k">Late orders</span><span class="stat-v">${pd.delayed} orders</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-amber num">${plannedOrderPct}% of orders</span></div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card pg-reveal" style="--pg-delay:80ms">
          <div class="card-head">
            <div>
              <h2 class="card-title">Late orders</h2>
              <p class="card-sub">Days behind the promised delivery date</p>
            </div>
            <span class="pill pill-red num">${pr.lateOrders.length} late</span>
          </div>
          <div style="display:grid;grid-template-columns:minmax(120px,148px) minmax(0,1fr);gap:16px;align-items:center">
            <div class="kpi-viz-slot is-gauge">
              ${charts.renderSemiGauge(pd.ordersOnTimePct, `${pd.ordersOnTimePct}% production orders on time`)}
              <div class="kpi-card-label" style="text-align:center">On-time orders</div>
            </div>
            <div class="stat-rows" style="border-top:0;padding-top:0;margin-top:0">
              <div class="stat-row"><span class="stat-k">On time</span><span class="stat-v is-teal-strong">${onTimeCount} of ${pr.total}</span></div>
              <div class="stat-row"><span class="stat-k">Period delayed</span><span class="stat-v">${pd.delayed} orders</span></div>
              <div class="stat-row"><span class="stat-k">Max delay</span><span class="stat-v">${maxLateDays} days</span></div>
              <div class="stat-row"><span class="stat-k">MRP readiness</span><span class="stat-v is-teal-strong">${store.mrp.readyPct}%</span></div>
            </div>
          </div>
          <div class="meter-list">
            ${pr.lateOrders.map((o, idx) => `
              <div>
                <div class="meter-head">
                  <span class="meter-label">${esc(o.id)}</span>
                  <span class="meter-val num" style="color:#085446">${o.days} days late</span>
                </div>
                <div class="meter-track"><div class="meter-fill pg-bar-grow" style="width:${o.pct}%;background:${TEAL_RAMP[Math.min(idx, TEAL_RAMP.length - 1)]};--pg-delay:${80 + idx * 40}ms"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>${onTimeCount} of ${pr.total} orders are on time (${Math.round((onTimeCount / pr.total) * 100)}%)</span>
            <a href="#/alerts" class="arrow-link">See all orders</a>
          </div>
        </article>

        <article class="card pg-reveal" style="--pg-delay:120ms">
          <div class="card-head">
            <div>
              <h2 class="card-title">Money tied up in unfinished pumps</h2>
              <p class="card-sub">Work in progress (WIP) · last ${pr.wipSeries.length} months</p>
            </div>
            <span class="pill pill-info num">${pr.wipUnits} units</span>
          </div>
          <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
            <span class="stat-value num">₹${pr.wipL.toFixed(2)} L</span>
            <span class="pill pill-neutral">Up ₹${wipDelta.toFixed(2)} L since ${esc(wipStart.label)}</span>
          </div>
          ${charts.renderAreaChart(pr.wipSeries, '₹ lakh', `Work in progress trend from ₹${wipStart.val.toFixed(1)} L in ${wipStart.label} to ₹${pr.wipL.toFixed(1)} L in Nov`)}
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Final assembly</span><span class="stat-v">${pr.runningUnits} units</span></div>
            <div class="stat-row"><span class="stat-k">Machining WIP</span><span class="stat-v">${Math.max(0, pr.wipUnits - pr.runningUnits)} units</span></div>
            <div class="stat-row"><span class="stat-k">Cost per unit</span><span class="stat-v is-teal-strong">${formatINR(pr.wipPerUnit)}</span></div>
          </div>
          <div class="card-foot">
            <span class="num">${pr.runningUnits} in final assembly · ${Math.max(0, pr.wipUnits - pr.runningUnits)} in machining</span>
            <a href="#/inventory" class="arrow-link">See WIP ledger</a>
          </div>
        </article>
      </section>

      <section class="card pg-reveal" style="--pg-delay:160ms">
        <div class="card-head">
          <div>
            <h2 class="card-title">Missing parts holding up assembly</h2>
            <p class="card-sub">Parts from the bill of materials (BOM) that are short or failing quality check</p>
          </div>
          <a href="#/procurement" class="arrow-link">See all ${pr.shortages.length + 1} shortages</a>
        </div>
        <div class="table-wrap table-wrap-framed">
          <table class="data-table">
            <thead>
              <tr>
                <th>Part</th>
                <th>Priority</th>
                <th class="col-num">Stock coverage</th>
                <th class="col-num">Needed</th>
                <th class="col-num">Short by</th>
                <th class="col-num">Failed QC</th>
                <th style="text-align:right">Next step</th>
              </tr>
            </thead>
            <tbody>
              ${pr.shortages.map((s) => {
                const covPct = Math.max(4, Math.min(100, Math.round((s.inStock / Math.max(1, s.needed)) * 100)));
                return `
                  <tr>
                    <td data-label="Part" class="no-label-mobile"><div class="cell-title mono">${esc(s.code)}</div><div class="cell-sub">${esc(s.name)}</div></td>
                    <td data-label="Priority"><span class="pill pill-${s.tone}">${esc(s.priority)}</span></td>
                    <td data-label="Stock coverage" class="num col-num">
                      <div style="display:flex;flex-direction:column;gap:4px;min-width:110px;align-items:flex-end">
                        <span>${s.inStock} / ${s.needed} (${covPct}%)</span>
                        <div class="viz-bullet-track" style="width:100%;height:7px">
                          <div class="viz-bullet-fill" style="width:${covPct}%"></div>
                          <span class="viz-bullet-target" aria-hidden="true"></span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Needed" class="num col-num">${s.needed}</td>
                    <td data-label="Short by" class="num col-num" style="font-weight:700;color:${s.tone === 'red' ? 'var(--red-accent)' : 'var(--amber)'}">${esc(s.shortBy)}</td>
                    <td data-label="Failed QC" class="num col-num">${esc(s.failedQc)}</td>
                    <td data-label="Next step" style="text-align:right"><button type="button" class="btn btn-white btn-pill-table" data-pr="${esc(s.code)}">Raise purchase request</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById('run-mrp-btn').addEventListener('click', async () => {
      const ok = await shell.openConfirm({
        title: 'Run MRP planning now?',
        body: `This will recalculate shortages and purchase proposals across all ${store.stock.activeItems} active items and ${pr.total} production orders. Last run: ${store.mrpRunId}.`,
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

    const parseFirstNum = (str, fallback = 0) => {
      const m = String(str || '').match(/(\d+)/);
      return m ? Number(m[1]) : fallback;
    };
    const parseOutDays = (str) => {
      const m = String(str || '').match(/out\s+(\d+)\s+day/i);
      return m ? Number(m[1]) : parseFirstNum(str, 0);
    };

    const openOrderPct = Math.round((jw.openOrders / Math.max(1, jw.totalOrders)) * 100);
    const processData = jw.processes.map((p, idx) => ({
      name: p.name,
      short: p.name.split(' ')[0].slice(0, 5),
      units: parseFirstNum(p.units, 0),
      orders: p.orders,
      color: TEAL_RAMP[idx % TEAL_RAMP.length]
    }));
    const totalProcessUnits = processData.reduce((acc, p) => acc + p.units, 0);
    const maxProcessUnits = Math.max(1, ...processData.map((p) => p.units));

    const vendorShortName = (v) => {
      if (/lakshmi/i.test(v.name)) return 'LCW';
      if (/venkateswara/i.test(v.name)) return 'SVF';
      if (/anand/i.test(v.name)) return 'Anand';
      return v.short.split(' ')[0].slice(0, 5);
    };
    const vendorLollipop = jw.vendors.map((v) => ({
      name: vendorShortName(v),
      fullName: v.name,
      count: v.challans,
      days: parseOutDays(v.oldest)
    }));
    const lateVendor = jw.vendors.find((v) => v.late);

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
        <article class="stat-card pg-reveal" style="--pg-delay:0ms">
          <div class="stat-card-top">
            <span class="stat-label">Job work orders</span>
            <div style="margin:2px 0">${charts.renderDotNum(jw.totalOrders, { height: 28, color: '#085446' })}</div>
            <p class="stat-sub">${jw.openOrders} open · ${jw.closedOrders} closed</p>
            <div class="kpi-viz-slot">
              ${charts.renderStackedBar([
                { label: 'Open', value: jw.openOrders, color: '#085446' },
                { label: 'Closed', value: jw.closedOrders, color: '#5EEAD4' }
              ], { ariaLabel: `${jw.openOrders} open and ${jw.closedOrders} closed job work orders` })}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Open share</span><span class="stat-v is-teal-strong">${openOrderPct}%</span></div>
              <div class="stat-row"><span class="stat-k">Closed</span><span class="stat-v">${jw.closedOrders} orders</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-green">All tracked</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:40ms">
          <div class="stat-card-top">
            <span class="stat-label">Units sent out</span>
            <div style="margin:2px 0">${charts.renderDotNum(jw.unitsSent, { height: 28, color: '#085446' })}</div>
            <p class="stat-sub">Process load (${totalProcessUnits} u active)</p>
            <div class="kpi-viz-slot">
              ${charts.renderMiniPillBars(
                processData.map((p, idx) => ({
                  label: p.short,
                  val: p.units,
                  color: idx === 0 ? '#085446' : '#14B8A6',
                  highlight: idx === 0
                })),
                { max: maxProcessUnits + 25, color: '#14B8A6', highlightColor: '#085446', unit: ' units', ariaLabel: 'Active job work units by process' }
              )}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Top process</span><span class="stat-v">${processData[0].units} units</span></div>
              <div class="stat-row"><span class="stat-k">Open DCs</span><span class="stat-v is-teal-strong">${jw.openOrders} challans</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-info num">${jw.openOrders} open challans</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:80ms">
          <div class="stat-card-top">
            <span class="stat-label">Units returned</span>
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:2px 0">
              ${charts.renderDotNum(jw.unitsReturned, { height: 28, color: '#085446' })}
              <span class="stat-sub num">${jw.returnPct}%</span>
            </div>
            <div class="vital-dial-center">
              ${charts.renderRadialDotDial(Math.round(jw.returnPct), `Subcontract return rate ${jw.returnPct}%`)}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Exact rate</span><span class="stat-v is-teal-strong">${jw.returnPct}%</span></div>
              <div class="stat-row"><span class="stat-k">Still out</span><span class="stat-v">${jw.unitsOut} units</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-green">On track</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:120ms">
          <div class="stat-card-top">
            <span class="stat-label">Units at vendors</span>
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:2px 0">
              ${charts.renderDotNum(jw.unitsOut, { height: 28, color: '#085446' })}
              <span class="stat-sub">With ${jw.vendors.length} vendors</span>
            </div>
            <div class="kpi-viz-slot">
              ${charts.renderVendorHubMap(jw.vendors)}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Top vendor</span><span class="stat-v">${esc(vendorShortName(jw.vendors[0]))} (${jw.vendors[0].units}u)</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-red">${lateVendor ? '1 challan 14 days late' : 'On schedule'}</span></div>
        </article>
      </section>

      <section class="grid-charts-main">
        <article class="card pg-reveal" style="--pg-delay:80ms">
          <div class="card-head">
            <div>
              <h2 class="card-title">Open job work orders</h2>
              <p class="card-sub">Latest ${jw.orders.length} of ${jw.totalOrders} · sorted by due date</p>
            </div>
            <span class="pill pill-amber num">${jw.orders.length} need a look</span>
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
            <a href="#/alerts" class="arrow-link">See all ${jw.totalOrders} orders</a>
          </div>
        </article>

        <article class="card pg-reveal" style="--pg-delay:120ms">
          <div class="card-head">
            <div>
              <h2 class="card-title">Work by process</h2>
              <p class="card-sub">All ${jw.totalOrders} orders · unit share</p>
            </div>
            <span class="pill pill-info num">${totalProcessUnits} units</span>
          </div>
          <div style="display:flex;justify-content:center;padding:4px 0">
            ${charts.renderDonut(
              processData.map((p) => ({ label: p.name, value: p.units, valueText: `${p.units} units`, color: p.color })),
              String(totalProcessUnits),
              'units',
              `Job work unit breakdown across ${processData.length} processes totaling ${totalProcessUnits} units`
            )}
          </div>
          <div class="decision-list">
            ${jw.processes.map((p, idx) => `
              <div class="decision-row">
                <div class="decision-info">
                  <div class="decision-title" style="display:flex;align-items:center;gap:8px">
                    <span style="width:9px;height:9px;border-radius:3px;background:${TEAL_RAMP[idx % TEAL_RAMP.length]};flex-shrink:0" aria-hidden="true"></span>
                    ${esc(p.name)}
                  </div>
                  <div class="decision-sub">${esc(p.sub)}</div>
                </div>
                <div style="text-align:right;white-space:nowrap">
                  <div class="decision-title num" style="font-size:14px">${esc(p.orders)}</div>
                  <div class="decision-sub num">${esc(p.units)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </article>
      </section>

      <section class="card pg-reveal" style="--pg-delay:160ms">
        <div class="card-head">
          <div>
            <h2 class="card-title">Material sitting at vendors</h2>
            <p class="card-sub">${jw.unitsOut} units on ${jw.openOrders} open challans (DC). Older challans come first.</p>
          </div>
          <div class="chip-row">
            <span class="pill pill-red num">${jw.aging[0].count} out over 7 days</span>
            <span class="pill pill-amber num">${jw.aging[1].count} out 4–7 days</span>
            <span class="pill pill-green num">${jw.aging[2].count} out 1–3 days</span>
          </div>
        </div>

        <div class="grid-2" style="gap:16px">
          <div style="padding:14px 16px;border-radius:18px;background:var(--surface-subtle);display:flex;flex-direction:column;gap:8px">
            <div class="stat-row"><span class="stat-k" style="font-weight:700;color:var(--ink)">Open challans by oldest days out</span><span class="stat-v is-teal-strong">${jw.openOrders} DCs</span></div>
            ${charts.renderLollipopChart(vendorLollipop)}
          </div>
          <div style="padding:14px 16px;border-radius:18px;background:var(--surface-subtle);display:flex;flex-direction:column;justify-content:center;gap:10px">
            <div class="stat-row"><span class="stat-k" style="font-weight:700;color:var(--ink)">Challan aging mix (days at vendor)</span><span class="stat-v is-teal-strong">${jw.unitsOut} units</span></div>
            ${charts.renderStackedBar(
              jw.aging.map((a, idx) => ({
                label: a.label.replace('Out ', ''),
                value: a.count,
                display: `${a.count} (${a.pct}%)`,
                color: TEAL_RAMP[idx * 2] || '#14B8A6'
              })),
              { ariaLabel: 'Open challan aging breakdown' }
            )}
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
          <span>${jw.openOrders} of ${jw.openOrders} challans reconciled with stock records</span>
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

    const firstMonth = q.monthlySeries[0];
    const lastMonth = q.monthlySeries[q.monthlySeries.length - 1];
    const dropPct = Math.round(((firstMonth.val - lastMonth.val) / Math.max(1, firstMonth.val)) * 100);
    const avgMonthly = (q.monthlySeries.reduce((acc, m) => acc + m.val, 0) / Math.max(1, q.monthlySeries.length)).toFixed(1);
    const blockedLots = q.heldOnHold + q.heldRejected;
    const blockedPct = Math.round((blockedLots / Math.max(1, q.totalLots)) * 100);
    const waitingLot = q.lotStatus[0];
    const waitingPct = Math.round((waitingLot.count / Math.max(1, q.totalLots)) * 100);
    const parseDays = (str) => {
      const m = String(str || '').match(/(\d+)/);
      return m ? Number(m[1]) : 0;
    };
    const waitingTopQty = q.waitingLongest.reduce((acc, w) => acc + parseDays(w.qty), 0);
    const waitDaysBars = q.waitingLongest.map((w, idx) => ({
      label: w.lot,
      val: parseDays(w.wait),
      color: idx === 0 ? '#085446' : idx === 1 ? '#0D7A5F' : '#14B8A6',
      highlight: idx === 0
    }));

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

      <section class="grid-4 snap-mobile" aria-label="Incoming quality KPI summary">
        <article class="stat-card pg-reveal" style="--pg-delay:0ms">
          <div class="stat-card-top">
            <span class="stat-label">Rejected pieces</span>
            <div style="margin:2px 0">${charts.renderDotNum(q.rejectedTotalPcs, { height: 28, color: '#085446' })}</div>
            <p class="stat-sub">Monthly trend (${esc(firstMonth.label)}–${esc(lastMonth.label)})</p>
            <div class="kpi-viz-slot">
              ${charts.renderMiniSparkArea(q.monthlySeries, { color: '#0D7A5F', gradId: 'qc-rej-spark', suffix: ' pcs', ariaLabel: `Monthly rejected pieces falling from ${firstMonth.val} in ${firstMonth.label} to ${lastMonth.val} in ${lastMonth.label}` })}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Peak (${esc(firstMonth.label)})</span><span class="stat-v">${firstMonth.val} pcs</span></div>
              <div class="stat-row"><span class="stat-k">6-mo avg</span><span class="stat-v is-teal-strong">${avgMonthly} pcs</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-green num">Down ${dropPct}% since ${esc(firstMonth.label)}</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:40ms">
          <div class="stat-card-top">
            <span class="stat-label">Lots checked</span>
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:2px 0">
              ${charts.renderDotNum(q.totalLots, { height: 28, color: '#085446' })}
              <span class="stat-sub">waffle map</span>
            </div>
            <div class="kpi-viz-slot">
              ${charts.renderWaffleMap(q.lotStatus, q.totalLots)}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Wait / Acc</span><span class="stat-v">${q.lotStatus[0].count} / ${q.lotStatus[1].count}</span></div>
              <div class="stat-row"><span class="stat-k">Rew / Rej</span><span class="stat-v">${q.lotStatus[2].count} / ${q.lotStatus[3].count}</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-info num">${q.totalLots} lots this month</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:80ms">
          <div class="stat-card-top">
            <span class="stat-label">Blocked lots</span>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin:4px 0">
              <div style="flex:1;min-width:0">
                ${charts.renderDotNum(blockedLots, { height: 28, color: '#085446' })}
                <p class="stat-sub" style="margin-top:4px">${blockedPct}% of monthly lots</p>
                <div class="stat-rows" style="margin-top:8px">
                  <div class="stat-row"><span class="stat-k">On hold</span><span class="stat-v">${q.heldOnHold} lots</span></div>
                  <div class="stat-row"><span class="stat-k">Rejected</span><span class="stat-v">${q.heldRejected} lots</span></div>
                </div>
              </div>
              ${charts.renderThermalPill(Math.min(90, blockedPct + 42), `${blockedLots} lots`)}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-red">Action needed</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:120ms">
          <div class="stat-card-top">
            <span class="stat-label">Waiting check</span>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0">
              <div>
                ${charts.renderDotNum(waitingLot.count, { height: 28, color: '#085446' })}
                <p class="stat-sub" style="margin-top:4px">${esc(waitingLot.pct)} of lots</p>
              </div>
              ${charts.renderRing(waitingPct, '#0D7A5F', `${waitingPct}% of incoming lots waiting for quality check`)}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Oldest lot</span><span class="stat-v is-teal-strong">${esc(q.waitingLongest[0].lot)} · ${esc(q.waitingLongest[0].wait)}</span></div>
              <div class="stat-row"><span class="stat-k">Top 3 qty</span><span class="stat-v">${waitingTopQty} pcs</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-amber">${q.waitingLongest.length} over / 3 days</span></div>
        </article>
      </section>

      <section class="grid-3">
        <article class="card pg-reveal" style="--pg-delay:80ms">
          <div class="card-head">
            <div><h2 class="card-title">Rejected by item type</h2><p class="card-sub">Pieces that failed the check</p></div>
            <span class="pill pill-red num">${q.rejectedTotalPcs} pcs</span>
          </div>
          <div style="display:flex;justify-content:center;padding:2px 0">
            ${charts.renderDonut(
              q.byItem.map((m, idx) => ({ label: m.label, value: m.val, valueText: `${m.val} pcs`, color: TEAL_RAMP[idx % TEAL_RAMP.length] })),
              String(q.rejectedTotalPcs),
              'pcs',
              `Rejected pieces by item type totaling ${q.rejectedTotalPcs} pieces`
            )}
          </div>
          <div class="meter-list">
            ${q.byItem.map((m, idx) => `
              <div>
                <div class="meter-head"><span class="meter-label">${esc(m.label)}</span><span class="meter-val num">${m.val} pcs</span></div>
                <div class="meter-track"><div class="meter-fill pg-bar-grow" style="width:${m.pct}%;background:${TEAL_RAMP[idx % TEAL_RAMP.length]};--pg-delay:${60 + idx * 30}ms"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span class="num">${q.rejectedTotalPcs} pcs in total</span>
            <a href="#/alerts" class="arrow-link">See rejected items</a>
          </div>
        </article>

        <article class="card pg-reveal" style="--pg-delay:120ms">
          <div class="card-head">
            <div><h2 class="card-title">Rejected by supplier</h2><p class="card-sub">Who the failed pieces came from</p></div>
            <span class="pill pill-amber num">${q.bySupplier.length} suppliers</span>
          </div>
          <div class="meter-list">
            ${q.bySupplier.map((s, idx) => `
              <div>
                <div class="meter-head"><span class="meter-label">${esc(s.label)}</span><span class="meter-val num">${esc(s.val)}</span></div>
                <div class="meter-track"><div class="meter-fill pg-bar-grow" style="width:${s.pct}%;background:${TEAL_RAMP[idx % TEAL_RAMP.length]};--pg-delay:${60 + idx * 30}ms"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>Darker teal = most rejections</span>
            <a href="#/procurement" class="arrow-link">See supplier scorecards</a>
          </div>
        </article>

        <article class="card pg-reveal" style="--pg-delay:160ms">
          <div class="card-head">
            <div><h2 class="card-title">Where the lots stand</h2><p class="card-sub">${q.totalLots} lots checked this month</p></div>
            <span class="pill pill-info num">${q.totalLots} lots</span>
          </div>
          ${charts.renderStackedBar(
            q.lotStatus.map((l, idx) => ({
              label: l.label.split(' ')[0],
              value: l.count,
              color: ['#CCFBF1', '#2DD4BF', '#0D7A5F', '#085446'][idx % 4]
            })),
            { ariaLabel: 'Distribution of 36 incoming quality lots' }
          )}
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
            <a href="#/alerts" class="arrow-link">See all ${q.totalLots} lots</a>
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card pg-reveal" style="--pg-delay:120ms">
          <div class="card-head">
            <div><h2 class="card-title">Are rejections going down?</h2><p class="card-sub">Pieces rejected per month · last ${q.monthlySeries.length} months</p></div>
            <span class="pill pill-green">Down ${dropPct}% since ${esc(firstMonth.label)}</span>
          </div>
          ${charts.renderSimpleBarChart(q.monthlySeries, { chartId: 'quality-rejections', unitLabel: 'pcs rejected', steps: [0, 50, 100], max: 140, ariaLabel: `Monthly rejected pieces falling from ${firstMonth.val} in ${firstMonth.label} to ${lastMonth.val} in ${lastMonth.label}` })}
          <div class="card-foot">
            <span class="num">${esc(firstMonth.label)}: ${firstMonth.val} pcs → ${esc(lastMonth.label)}: ${lastMonth.val} pcs</span>
            <span class="num">Avg ${avgMonthly} pcs/mo</span>
          </div>
        </article>

        <article class="card pg-reveal" style="--pg-delay:160ms">
          <div class="card-head">
            <div><h2 class="card-title">Lots waiting longest</h2><p class="card-sub">Still not checked · oldest first</p></div>
            <span class="pill pill-amber">${q.waitingLongest.length} over / 3 days</span>
          </div>
          <div style="padding:10px 14px;border-radius:16px;background:var(--surface-subtle)">
            ${charts.renderMiniPillBars(waitDaysBars, { max: Math.max(...waitDaysBars.map((b) => b.val)) + 1.5, color: '#14B8A6', highlightColor: '#085446', unit: ' days', ariaLabel: 'Days waiting for inspection by lot' })}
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

  // ---------- 4. PUMP TRACEABILITY (Upstream + Downstream) ----------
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
    const { store, icon, esc, shell, charts } = window.SB;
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

    const tr = store.traceability;
    const pump = tr.pumps[traceLocal.serial] || tr.pumps['SP5-1042'];
    const isDown = traceLocal.direction === 'went';
    const chainItems = isDown ? pump.downstreamChain : pump.upstreamChain;
    const timelineSteps = isDown ? pump.downstreamSteps : pump.steps;
    const currentStep = timelineSteps.find((s) => s.step === traceLocal.step) || timelineSteps[0];

    const parseLeadDays = (s) => {
      const m = String(s || '').match(/(\d+)/);
      return m ? Number(m[1]) : 0;
    };
    const allPumpKeys = Object.keys(tr.pumps);
    const leadBars = allPumpKeys.map((key) => ({
      label: key.replace('SP5-', '#'),
      val: parseLeadDays(tr.pumps[key].leadTime),
      color: key === pump.serial ? '#085446' : '#5EEAD4',
      highlight: key === pump.serial
    }));
    const activeLeadDays = parseLeadDays(pump.leadTime);
    const verifiedSteps = timelineSteps.filter((s) => s.badge !== 'Pending').length;
    const pendingSteps = timelineSteps.length - verifiedSteps;
    const verifiedChain = chainItems.filter((c) => !c.pending).length;
    const pendingChain = chainItems.length - verifiedChain;
    const chainDonePct = Math.round((verifiedChain / Math.max(1, chainItems.length)) * 100);
    const gapPct = (100 - tr.coveragePct).toFixed(1);

    root.innerHTML = `
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Pump Traceability</h1>
          <p class="page-sub">Look up any pump by serial number and see where every part came from, who checked it, and when it was built.</p>
        </div>
      </header>

      <!-- Section 1: Serial Lookup Card -->
      <section class="trace-lookup-card pg-reveal" style="--pg-delay:0ms" aria-label="Serial number lookup">
        <div class="trace-lookup-row">
          <div class="trace-search-box">
            <span class="search-icon" aria-hidden="true">${icon('qrCode', 17)}</span>
            <label for="trace-serial-input" class="visually-hidden">Pump serial number</label>
            <input type="text" id="trace-serial-input" list="pump-serial-list" value="${esc(traceLocal.lookupState === 'empty' ? '' : traceLocal.serial)}" placeholder="Enter serial no., e.g. SP5-1042">
            <datalist id="pump-serial-list">
              ${allPumpKeys.map((s) => `<option value="${s}"></option>`).join('')}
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

      <!-- Traceability Telemetry Summary Row (4 Distinct Teal Charts) -->
      <section class="grid-4 snap-mobile" aria-label="Traceability KPI summary">
        <article class="stat-card pg-reveal" style="--pg-delay:20ms">
          <div class="stat-card-top">
            <span class="stat-label">Serial coverage</span>
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:2px 0">
              ${charts.renderDotNum(`${tr.coveragePct}%`, { height: 24, color: '#085446' })}
              <span class="stat-sub num">${tr.totalSerials.toLocaleString('en-IN')}</span>
            </div>
            <div class="vital-dial-center">
              ${charts.renderRadialDotDial(Math.round(tr.coveragePct), `2D laser traceability coverage ${tr.coveragePct}%`)}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Gap share</span><span class="stat-v">${gapPct}%</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-green">2D verified</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:60ms">
          <div class="stat-card-top">
            <span class="stat-label">Order-to-assembly</span>
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:2px 0">
              ${charts.renderDotNum(activeLeadDays, { height: 28, color: '#085446' })}
              <span class="stat-sub">days (${esc(pump.serial)})</span>
            </div>
            <div class="kpi-viz-slot">
              ${charts.renderMiniPillBars(leadBars, { max: Math.max(...leadBars.map((b) => b.val)) + 25, color: '#5EEAD4', highlightColor: '#085446', unit: ' days', ariaLabel: 'Order to assembly lead time comparison across traced pumps' })}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Records</span><span class="stat-v">${allPumpKeys.length} serials</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-info num">${esc(pump.leadTime)}</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:100ms">
          <div class="stat-card-top">
            <span class="stat-label">Timeline steps</span>
            <div class="vital-dial-center" style="padding:4px 0">
              ${charts.renderDonut(
                [
                  { label: 'Verified', value: verifiedSteps, valueText: `${verifiedSteps} steps`, color: '#0D7A5F' },
                  { label: 'Pending', value: Math.max(0, pendingSteps), valueText: `${pendingSteps} pending`, color: '#CCFBF1' }
                ],
                `${verifiedSteps}/${timelineSteps.length}`,
                'done',
                `${verifiedSteps} of ${timelineSteps.length} timeline steps verified`
              )}
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Direction</span><span class="stat-v is-teal-strong">${isDown ? 'Downstream' : 'Upstream'}</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill ${pendingSteps > 0 ? 'pill-amber' : 'pill-green'}">${pendingSteps > 0 ? `${pendingSteps} pending` : 'All passed'}</span></div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:140ms">
          <div class="stat-card-top">
            <span class="stat-label">Chain records</span>
            <div class="kpi-viz-slot is-gauge">
              ${charts.renderSemiGauge(chainDonePct, `${chainDonePct}% of chain milestones verified (${verifiedChain} of ${chainItems.length})`)}
              <div class="kpi-card-label" style="text-align:center">${verifiedChain} of ${chainItems.length} verified</div>
            </div>
            <div class="stat-rows">
              <div class="stat-row"><span class="stat-k">Direction</span><span class="stat-v is-teal-strong">${isDown ? 'Downstream' : 'Upstream'}</span></div>
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill ${pendingChain > 0 ? 'pill-amber' : 'pill-green'}">${pendingChain > 0 ? 'Dispatch pending' : 'Reconciled'}</span></div>
        </article>
      </section>

      ${traceLocal.lookupState !== 'loaded' ? renderLookupStatePanel(traceLocal.lookupState, esc, icon) : `
        <!-- Section 2: Pump Overview Gradient Hero -->
        <section class="trace-hero pg-reveal" style="--pg-delay:100ms" aria-label="Pump overview summary">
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
            <span class="trace-hero-pill" style="padding:5px 14px;font-size:13px">Assembly Completed</span>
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
        <section class="card pg-reveal" style="--pg-delay:120ms" aria-label="Traceability direction">
          <div class="trace-dir-head">
            <div class="trace-dir-toggle" role="group" aria-label="Traceability direction">
              <button type="button" class="trace-dir-btn" data-dir="from" aria-pressed="${!isDown}">WHERE IT CAME FROM</button>
              <button type="button" class="trace-dir-btn" data-dir="went" aria-pressed="${isDown}">WHERE IT WENT</button>
            </div>
            <span class="showing-label">${isDown ? `Downstream flow chain · ${chainItems.length} milestones` : `Upstream origin chain · ${chainItems.length} verified source records`}</span>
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
        <section class="card pg-reveal" style="--pg-delay:140ms" aria-label="${isDown ? 'Downstream Flow Timeline' : 'Life of this pump, step by step'}">
          <div class="card-head">
            <div>
              <h2 class="card-title">${isDown ? 'Downstream Flow Timeline' : 'Life of this pump, step by step'}</h2>
              <p class="card-sub">${isDown ? 'Select a downstream milestone to inspect work orders, job work movements, assembly, and warehouse stock.' : 'Select a step to see its documents, quantities and who signed it off.'}</p>
            </div>
            <span class="pill ${pendingSteps > 0 ? 'pill-amber' : 'pill-green'}">${verifiedSteps} of ${timelineSteps.length} passed</span>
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
                <button type="button" class="btn ${idx === 0 ? 'btn-primary' : 'btn-white'} btn-sm" style="height:36px;border-radius:32px" data-trace-act="${esc(lbl)}">${esc(lbl)}</button>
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
                        <span class="status-dot" style="background:#0D7A5F"></span>${esc(l.title)}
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
              ${charts.renderStackedBar(
                [
                  { label: 'Verified', value: verifiedChain, color: '#0D7A5F' },
                  { label: 'Pending', value: pendingChain, color: '#CCFBF1' }
                ],
                { ariaLabel: `${verifiedChain} verified and ${pendingChain} pending chain records` }
              )}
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
