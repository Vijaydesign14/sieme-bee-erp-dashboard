/* ==========================================================================
   SIEME BEE ERP — Supply Screens (Exact Figma matches):
   Inventory, Procurement, Accountability
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  // ---------- 1. INVENTORY ----------
  window.SB.screens['inventory'] = function (root) {
    const { store, icon, esc, formatCr, formatINR, charts, shell, getPeriodData } = window.SB;
    const st = store.stock;
    const pd = getPeriodData();

    root.innerHTML = `
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Inventory</h1>
          <p class="page-sub">How much stock we hold, where it is, how old it is, and what is running low.</p>
        </div>
        <div class="page-head-right">
          <div class="page-head-controls">
            ${shell.renderTimeframeTabs()}
            <button type="button" class="btn btn-white" id="inv-count-btn">${icon('clipboardCheck', 16)} Start cycle count</button>
            <button type="button" class="btn btn-primary" id="inv-pr-btn">${icon('plus', 16)} New purchase request</button>
          </div>
          <span class="showing-label">${esc(pd.label)} · stock counts are as of today, ${store.lastUpdated}</span>
        </div>
      </header>

      <section class="grid-2">
        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Inventory value</h2><p class="card-sub">What the inventory on hand is worth</p></div>
            <span class="stat-value num">${formatCr(st.totalCr)}</span>
          </div>
          <div class="inv-value-grid">
            ${charts.renderDonut(
              st.categories.map((c) => ({
                label: c.label,
                value: c.pct,
                valueText: `${formatCr(c.cr)} (${c.pct}%)`,
                color: c.color === '#0B6B5A' ? '#124E54' : c.color === '#113DBB' ? '#1B405B' : c.color === '#F36F0B' ? '#E69A32' : '#8C939E'
              })),
              formatCr(st.totalCr),
              'total value',
              `Inventory value breakdown totalling ${formatCr(st.totalCr)}`
            )}
            <div class="split-tiles">
              ${st.categories.map((c) => `
                <div class="mini-tile mini-tile-neutral">
                  <span class="donut-row-label" style="font-size:12px"><span class="status-dot" style="background:${c.color === '#0B6B5A' ? '#124E54' : c.color === '#113DBB' ? '#1B405B' : c.color === '#F36F0B' ? '#E69A32' : '#8C939E'}"></span>${esc(c.label)}</span>
                  <span class="mini-tile-num num" style="font-size:20px;margin-top:4px">${formatCr(c.cr)}</span>
                  <span class="cell-sub num">${c.pct}% of inventory value</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="card-foot">
            <span class="num">${st.activeItems} active items · stock matches records</span>
            <span class="pill pill-green">Counted</span>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Where it is and what it is for</h2><p class="card-sub">Three warehouses · share of total inventory value</p></div>
            <span class="pill pill-info">3 warehouses</span>
          </div>
          <div class="grid-2" style="gap:20px;margin:auto 0">
            <div class="meter-list">
              <strong style="font-size:12px;color:var(--ink-2)">By warehouse</strong>
              ${charts.renderStackedBar(
                st.warehouses.map((w, idx) => ({
                  label: w.name.split(' ')[0],
                  value: w.sharePct,
                  display: `${w.sharePct}%`,
                  color: idx === 0 ? '#124E54' : idx === 1 ? '#3AA832' : '#1B405B'
                })),
                { showLegend: false, ariaLabel: 'Warehouse inventory value share' }
              )}
              ${st.warehouses.map((w) => `
                <div>
                  <div class="meter-head"><span class="meter-label">${esc(w.name)}</span><span class="meter-val num">${w.sharePct}% · ${formatCr(w.cr)}</span></div>
                  <div class="meter-track"><div class="meter-fill fill-teal" style="width:${Math.min(100, Math.round((w.sharePct / 45) * 100))}%"></div></div>
                </div>
              `).join('')}
            </div>
            <div class="meter-list">
              <strong style="font-size:12px;color:var(--ink-2)">By purpose</strong>
              ${charts.renderStackedBar(
                st.purposes.map((p) => ({
                  label: p.label.split(' ')[0],
                  value: p.pct,
                  display: `${p.pct}%`,
                  color: p.color === '#0B6B5A' ? '#124E54' : p.color === '#113DBB' ? '#1B405B' : '#8C939E'
                })),
                { showLegend: false, ariaLabel: 'Inventory allocation by purpose' }
              )}
              ${st.purposes.map((p) => {
                const cls = p.color === '#0B6B5A' ? 'fill-teal' : p.color === '#113DBB' ? 'fill-info' : 'fill-grey';
                return `
                  <div>
                    <div class="meter-head"><span class="meter-label">${esc(p.label)}</span><span class="meter-val num">${p.pct}%</span></div>
                    <div class="meter-track"><div class="meter-fill ${cls}" style="width:${p.pct}%"></div></div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">How old is the stock?</h2><p class="card-sub">Share of each warehouse by time on the shelf</p></div>
            <span class="pill pill-amber num">${formatCr(st.over90DaysCr)} over 90 days</span>
          </div>
          <div class="aging-viz-list" aria-label="100% stacked aging bars by warehouse">
            <div class="viz-stacked-legend" style="margin-bottom:2px">
              <span class="viz-legend-item"><span class="viz-legend-dot" style="background:#3AA832"></span>0–30 d</span>
              <span class="viz-legend-item"><span class="viz-legend-dot" style="background:#124E54"></span>31–60 d</span>
              <span class="viz-legend-item"><span class="viz-legend-dot" style="background:#E69A32"></span>61–90 d</span>
              <span class="viz-legend-item"><span class="viz-legend-dot" style="background:#D63649"></span>&gt;90 d</span>
            </div>
            ${st.warehouses.map((w) => `
              <div class="aging-viz-row">
                <div class="aging-viz-head">
                  <span>${esc(w.code)}</span>
                  <span class="num" style="font-size:11px;color:${w.ageOver >= 8 ? 'var(--red)' : 'var(--amber)'}">${w.ageOver}% over 90 d</span>
                </div>
                ${charts.renderStackedBar([
                  { label: '0–30 d', value: w.age30, display: `${w.age30}%`, color: '#3AA832' },
                  { label: '31–60 d', value: w.age60, display: `${w.age60}%`, color: '#124E54' },
                  { label: '61–90 d', value: w.age90, display: `${w.age90}%`, color: '#E69A32' },
                  { label: '>90 d', value: w.ageOver, display: `${w.ageOver}%`, color: '#D63649' }
                ], { showLegend: false, ariaLabel: `${w.code} aging distribution` })}
              </div>
            `).join('')}
          </div>
          <div class="table-wrap table-wrap-framed">
            <table class="data-table">
              <thead><tr><th>Warehouse</th><th class="col-num">Up to 30 days</th><th class="col-num">31–60 days</th><th class="col-num">61–90 days</th><th class="col-num">Over 90 days</th></tr></thead>
              <tbody>
                ${st.warehouses.map((w) => `
                  <tr>
                    <td data-label="Warehouse"><strong>${esc(w.code)}</strong><div class="cell-sub num">${formatCr(w.overCr)} over 90 d</div></td>
                    <td data-label="Up to 30 days" class="num col-num">${w.age30}%</td>
                    <td data-label="31–60 days" class="num col-num">${w.age60}%</td>
                    <td data-label="61–90 days" class="num col-num">${w.age90}%</td>
                    <td data-label="Over 90 days" class="num col-num" style="font-weight:700;color:${w.ageOver >= 8 ? 'var(--red-accent)' : 'var(--amber)'}">${w.ageOver}%</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="card-foot">
            <span>Over 90 days is ${st.over90DaysPct}% of all stock. Regional has the most old stock; plan to use or move it first.</span>
            <a href="#/audit" class="arrow-link">See slow-moving items</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Running low</h2><p class="card-sub">Items below their minimum level</p></div>
            <span class="pill pill-red num">${st.lowStock.length} below minimum</span>
          </div>
          <div class="meter-list" style="margin:auto 0">
            ${st.lowStock.map((l) => `
              <div>
                <div class="meter-head">
                  <span class="meter-label">${esc(l.name)}</span>
                  <span class="pill pill-${l.tone}">${esc(l.badge)}</span>
                </div>
                <div class="meter-sub num">${l.stock} nos in stock · minimum ${l.min} · ${esc(l.warehouse)}</div>
                <div class="meter-track"><div class="meter-fill fill-${l.tone}" style="width:${Math.max(8, Math.round((l.stock / l.min) * 100))}%"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span class="num">Last count, ${st.lastCountDate}: 2 items adjusted, ${formatINR(st.lastCountDelta)}</span>
            <a href="#/audit" class="arrow-link">See audit log</a>
          </div>
        </article>
      </section>

      <section class="card">
        <div class="card-head">
          <div><h2 class="card-title">Purchase requests waiting for review</h2><p class="card-sub">Raised by Stores to restock the items above</p></div>
          <span class="pill pill-info num">5 waiting · showing 3</span>
        </div>
        <div class="table-wrap table-wrap-framed">
          <table class="data-table">
            <thead><tr><th>Request</th><th>Item</th><th class="col-num">Qty</th><th>Raised by</th><th>Status</th></tr></thead>
            <tbody>
              ${st.purchaseRequests.map((r) => `
                <tr>
                  <td data-label="Request" class="cell-title mono">${esc(r.id)}</td>
                  <td data-label="Item" class="cell-title">${esc(r.item)}</td>
                  <td data-label="Qty" class="num col-num">${esc(r.qty)}</td>
                  <td data-label="Raised by">${esc(r.raisedBy)}</td>
                  <td data-label="Status"><span class="pill pill-amber">${esc(r.status)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="card-foot">
          <span>Purchase reviews are done by the Purchase manager</span>
          <a href="#/procurement" class="arrow-link">Open procurement</a>
        </div>
      </section>
    `;

    document.getElementById('inv-count-btn').addEventListener('click', () => shell.showToast('Cycle count sheet opened for Plant (Z2)', null, 3500));
    document.getElementById('inv-pr-btn').addEventListener('click', () => shell.showToast('New purchase request draft created', null, 3500));
  };

  // ---------- 2. PROCUREMENT ----------
  window.SB.screens['procurement'] = function (root) {
    const { store, icon, esc, formatCr, charts, shell, getApprovalCounts, getPeriodData } = window.SB;
    const p = store.procurement;
    const poPending = getApprovalCounts().pendingByTab.pos;
    const pd = getPeriodData();

    root.innerHTML = `
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Procurement</h1>
          <p class="page-sub">What we have ordered, which suppliers are late, and which deliveries are waiting for an invoice.</p>
        </div>
        <div class="page-head-right">
          <div class="page-head-controls">
            ${shell.renderTimeframeTabs()}
            <button type="button" class="btn btn-primary" id="proc-new-po">${icon('plus', 16)} New purchase request</button>
          </div>
          <span class="showing-label">${esc(pd.label)}</span>
        </div>
      </header>

      <section class="grid-4 snap-mobile" aria-label="Procurement KPI summary">
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Open purchase orders</span>
            <div style="margin:2px 0">${charts.renderDotNum(p.openPOs, { height: 30, dotSize: 4.2, gap: 1.4 })}</div>
            <p class="stat-sub num">${formatCr(p.committedCr)} committed</p>
            <div class="stat-viz">
              ${charts.renderStackedBar([
                { label: 'On track', value: p.openPOs - p.overduePOs, color: '#124E54' },
                { label: 'Overdue', value: p.overduePOs, color: '#D63649' }
              ], { ariaLabel: `${p.openPOs - p.overduePOs} on track and ${p.overduePOs} overdue purchase orders` })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-red num">${p.overduePOs} overdue</span></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Delivered on time</span>
            <div style="margin:2px 0">${charts.renderDotNum(`${p.otdPct}%`, { height: 30, dotSize: 4.2, gap: 1.4, color: '#124E54' })}</div>
            <p class="stat-sub num">${p.otdDelivered} of ${p.otdDue} orders due in Nov</p>
            <div class="stat-viz">
              ${charts.renderMiniSparkArea(p.otdSeries, { color: '#124E54', gradId: 'proc-otd-spark', suffix: '%', ariaLabel: 'Supplier on-time delivery rising from 38% to 59%' })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-green">Up 21 points since Jun</span></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Requests waiting for review</span>
            <div style="margin:2px 0">${charts.renderDotNum(p.prsWaiting, { height: 30, dotSize: 4.2, gap: 1.4 })}</div>
            <p class="stat-sub">Purchase requests from Stores</p>
            <div class="stat-viz">
              ${charts.renderMiniPillBars([
                { label: '312', val: 4, highlight: true },
                { label: '315', val: 3 },
                { label: '318', val: 2 },
                { label: '319', val: 2 },
                { label: '321', val: 1 }
              ], { max: 5, color: '#1B405B', highlightColor: '#E69A32', unit: 'd wait', ariaLabel: 'Age in days of 5 waiting purchase requests' })}
            </div>
          </div>
          <div class="stat-badge-row"><span class="pill pill-amber">Purchase manager</span></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Waiting for your sign-off</span>
            <div style="margin:2px 0">${charts.renderDotNum(poPending, { height: 30, dotSize: 4.2, gap: 1.4, color: poPending > 0 ? '#16181C' : '#1E6D23' })}</div>
            <p class="stat-sub">${poPending > 0 ? 'PO-2026-141 · ₹2.44 L, above limit' : 'No POs waiting for CEO'}</p>
            <div class="stat-viz">
              ${charts.renderThresholdBar(poPending > 0 ? 2.44 : 0, 2.0, { max: 3.0, unit: 'L', prefix: '₹', ariaLabel: 'PO value compared against ₹2.00 L sign-off threshold' })}
            </div>
          </div>
          <div class="stat-badge-row">
            ${poPending > 0 ? `<a href="#/approvals?tab=pos" class="pill pill-lime">Needs CEO</a>` : `<span class="pill pill-green">Caught up</span>`}
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Are suppliers delivering on time?</h2><p class="card-sub">Share of orders delivered by the promised date · Jun to Nov</p></div>
            <span class="pill pill-green">Improving</span>
          </div>
          ${charts.renderSimpleBarChart(p.otdSeries, { suffix: '%', max: 75, steps: [], ariaLabel: 'Supplier on-time delivery rising from 38% in Jun to 59% in Nov' })}
          <div class="card-foot">
            <span>Up 21 points from Jun to Nov</span>
            <strong style="color:var(--ink)">Current: ${p.otdPct}%</strong>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Who is most overdue?</h2><p class="card-sub">Longest delay among open purchase orders</p></div>
            <span class="pill pill-red num">${p.overduePOs} overdue orders</span>
          </div>
          <div class="meter-list" style="margin:auto 0">
            ${p.overdueVendors.map((v) => `
              <div>
                <div class="meter-head"><span class="meter-label">${esc(v.name)}</span><span class="meter-val num">${esc(v.label)}</span></div>
                <div class="meter-track"><div class="meter-fill fill-${v.tone}" style="width:${v.pct}%"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>Bar length = days late</span>
            <a href="#/alerts" class="arrow-link">Follow up with suppliers</a>
          </div>
        </article>
      </section>

      <section class="card">
        <div class="card-head">
          <div><h2 class="card-title">Deliveries waiting for an invoice</h2><p class="card-sub">Each delivery is matched to its order and invoice before we pay</p></div>
          <span class="pill pill-amber num">4 deliveries</span>
        </div>
        <div class="table-wrap table-wrap-framed">
          <table class="data-table">
            <thead><tr><th>Challan</th><th>Supplier</th><th class="col-num">Ordered</th><th class="col-num">Received</th><th>Status</th><th style="text-align:right">Next step</th></tr></thead>
            <tbody>
              ${p.deliveries.map((d) => `
                <tr>
                  <td data-label="Challan" class="cell-title mono">${esc(d.challan)}</td>
                  <td data-label="Supplier">${esc(d.supplier)}</td>
                  <td data-label="Ordered" class="num col-num">${esc(d.ordered)}</td>
                  <td data-label="Received" class="num col-num" style="font-weight:${d.tone === 'red' ? 700 : 500};color:${d.tone === 'red' ? 'var(--red-accent)' : 'var(--ink)'}">${esc(d.received)}</td>
                  <td data-label="Status"><span class="pill pill-${d.tone}">${esc(d.status)}</span></td>
                  <td data-label="Next step" style="text-align:right"><button type="button" class="btn btn-pill-table ${d.primary ? 'btn-primary' : 'btn-white'}" data-proc-act="${esc(d.challan)}">${esc(d.cta)}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="card-foot">
          <span>3-way match = order, delivery and invoice agree</span>
          <a href="#/accountability" class="arrow-link">See all deliveries</a>
        </div>
      </section>
    `;

    document.getElementById('proc-new-po').addEventListener('click', () => shell.showToast('New purchase request draft started', null, 3500));
    root.querySelectorAll('[data-proc-act]').forEach((b) => {
      b.addEventListener('click', () => shell.showToast(`Action logged for challan ${b.getAttribute('data-proc-act')}`, null, 3500));
    });
  };

  // ---------- 3. ACCOUNTABILITY ----------
  window.SB.screens['accountability'] = function (root) {
    const { store, icon, esc, charts, shell, getPeriodData } = window.SB;
    const acc = store.accountability;
    const pd = getPeriodData();
    const signOffColors = ['#E55A73', '#E69A32', '#3AA832', '#124E54', '#1B405B'];
    const signOffTotal = acc.waitingSignOff.reduce((sum, w) => sum + w.count, 0);

    root.innerHTML = `
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Who is doing what, and how fast</h1>
          <p class="page-sub">Work waiting for a sign-off, how long each hand-over takes, who is processing the most, and where rules were bypassed.</p>
        </div>
        <div class="page-head-right">
          <div class="page-head-controls">
            ${shell.renderTimeframeTabs()}
            <button type="button" class="btn btn-primary" id="acc-download-btn">${icon('download', 16)} Download audit log</button>
          </div>
          <span class="showing-label">${esc(pd.label)} · target: each hand-over within 5 days</span>
        </div>
      </header>

      <section class="grid-2">
        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Waiting for a sign-off</h2><p class="card-sub">Live now · work that is stuck until someone acts</p></div>
            <span class="pill pill-info num">${signOffTotal} waiting</span>
          </div>
          <div class="signoff-viz-layout">
            ${charts.renderDonut(
              acc.waitingSignOff.map((w, idx) => ({
                label: w.label,
                value: w.count,
                valueText: `${w.count} waiting`,
                color: signOffColors[idx % signOffColors.length]
              })),
              String(signOffTotal),
              'waiting',
              `${signOffTotal} items waiting for sign-off across 5 stages`
            )}
            <div class="signoff-grid">
              ${acc.waitingSignOff.map((w, idx) => `
                <div class="mini-tile mini-tile-${w.tone}">
                  <span class="mini-tile-num num">${w.count}</span>
                  <span class="mini-tile-label"><span class="signoff-tile-dot" style="background:${signOffColors[idx % signOffColors.length]}"></span>${esc(w.label)}</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="card-foot">
            <span>Quality inspection has the most waiting</span>
            <a href="#/quality" class="arrow-link">Open quality</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">How long each hand-over takes</h2><p class="card-sub">Average days · target is under 5 days</p></div>
            <span class="pill pill-red">1 over target</span>
          </div>
          <div class="handover-list" style="margin:auto 0">
            ${acc.handovers.map((h) => {
              const daysNum = parseInt(h.days, 10) || 0;
              return `
                <div class="handover-card handover-card-viz">
                  <div class="handover-card-top">
                    <div>
                      <div class="decision-title">${esc(h.name)}</div>
                      <div class="decision-sub">${esc(h.sub)}</div>
                    </div>
                    <span class="pill pill-${h.tone} num">${esc(h.days)}</span>
                  </div>
                  ${charts.renderSlaCompareBar(daysNum, 5, 10, h.tone)}
                </div>
              `;
            }).join('')}
          </div>
          <div class="card-foot">
            <span>Subcontractor hand-over is 4 days over target</span>
            <strong style="color:var(--ink)">Target: under 5 days (dashed line)</strong>
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Who processed what</h2><p class="card-sub">Entries recorded per person this month</p></div>
            <span class="pill pill-info num">90 entries</span>
          </div>
          <div class="meter-list" style="margin:auto 0">
            ${acc.processedBy.map((u) => `
              <div>
                <div class="meter-head">
                  <span class="meter-label">${esc(u.name)} <span style="color:var(--mute);font-weight:400">(${esc(u.id)})</span></span>
                  <span class="meter-val num">${esc(u.detail)}</span>
                </div>
                <div class="meter-track"><div class="meter-fill fill-${u.color}" style="width:${u.pct}%"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>An entry = one action saved in the system</span>
            <a href="#/audit" class="arrow-link">See all users</a>
          </div>
        </article>

        <article class="card">
          <div class="card-head">
            <div><h2 class="card-title">Rules bypassed or deadlines missed</h2><p class="card-sub">Exceptions recorded this month</p></div>
            <span class="pill pill-red num">${acc.exceptionsTotal} total</span>
          </div>
          <div class="meter-list" style="margin:auto 0">
            ${acc.exceptions.map((e) => `
              <div>
                <div class="meter-head"><span class="meter-label">${esc(e.name)}</span><span class="meter-val num">${e.count}</span></div>
                <div class="meter-track"><div class="meter-fill fill-${e.tone}" style="width:${e.pct}%"></div></div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>Purchase approvals cause 70% of exceptions</span>
            <a href="#/audit" class="arrow-link">See exception list</a>
          </div>
        </article>
      </section>
    `;

    document.getElementById('acc-download-btn').addEventListener('click', () => {
      shell.downloadReportCSV(
        'sieme-bee-accountability-exceptions.csv',
        ['Category', 'Exceptions'],
        acc.exceptions.map((e) => [e.name, e.count])
      );
    });
  };
})();
