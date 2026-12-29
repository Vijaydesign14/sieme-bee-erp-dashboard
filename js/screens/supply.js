/* ==========================================================================
   SIEME BEE ERP — Supply Screens (Teal-First Data-Driven Medora Upgrade):
   Inventory (#/inventory), Procurement (#/procurement),
   Accountability (#/accountability)
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  // Single-color Teal ramp for charts, maps, bars, dots & icons
  const TEAL_RAMP = ['#085446', '#0D7A5F', '#14B8A6', '#2DD4BF', '#5EEAD4', '#99F6E4'];

  function parseFirstInt(str) {
    const m = String(str || '').match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  }

  function parseMatchInt(str, re) {
    const m = String(str || '').match(re);
    return m ? parseInt(m[1], 10) : 0;
  }

  function parseLakhValue(str) {
    const m = String(str || '').match(/₹\s*([\d.]+)\s*L/i);
    if (m) return parseFloat(m[1]);
    const inr = String(str || '').match(/₹\s*([\d,]+)/);
    if (inr) return parseFloat(inr[1].replace(/,/g, '')) / 100000;
    return 0;
  }

  function shortVendorName(name) {
    const s = String(name || '').trim();
    if (/industrial electrical/i.test(s)) return 'IES';
    return s.split(/\s+/)[0] || s;
  }

  // ---------- 1. INVENTORY ----------
  window.SB.screens['inventory'] = function (root) {
    const { store, icon, esc, formatCr, formatINR, charts, shell, getPeriodData } = window.SB;
    const st = store.stock;
    const pd = getPeriodData();

    const sortedByAging = [...st.warehouses].sort((a, b) => b.ageOver - a.ageOver);
    const worstWh = sortedByAging[0] || { code: '—', name: '—', ageOver: 0 };
    const bestWh = sortedByAging[sortedByAging.length - 1] || { code: '—', name: '—', ageOver: 0 };
    const totalWhCr = st.warehouses.reduce((sum, w) => sum + w.cr, 0) || st.totalCr || 1;
    const maxWhShare = Math.max(...st.warehouses.map((w) => w.sharePct), 1);
    const catColors = st.categories.map((_, idx) => TEAL_RAMP[idx % TEAL_RAMP.length]);
    const varianceStr = st.lastCountDelta < 0
      ? `-${formatINR(Math.abs(st.lastCountDelta))}`
      : formatINR(st.lastCountDelta);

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
          <span class="showing-label">${esc(pd.label)} · stock counts are as of today, ${esc(store.lastUpdated)}</span>
        </div>
      </header>

      <section class="medora-kpi-cards-row" aria-label="Inventory KPI summary">
        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:0ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('warehouse', 16)}</span>
            <span class="pill pill-green num">+${st.changePct}%</span>
          </div>
          <div>
            <div class="kpi-card-metric">
              ${charts.renderDotNum(st.totalCr.toFixed(2), { height: 26, color: '#085446' })}
              <span class="kpi-card-unit">Cr</span>
            </div>
            <div class="kpi-card-label">Inventory Value</div>
          </div>
          <div class="kpi-viz-slot pg-viz-in" style="--pg-delay:60ms">
            ${charts.renderTealTreemap(st.categories)}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Active items</span><span class="stat-v is-teal-strong">${st.activeItems}</span></div>
            <div class="stat-row"><span class="stat-k">Warehouses</span><span class="stat-v">${st.warehouses.length} (${formatCr(totalWhCr)})</span></div>
          </div>
        </article>

        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:40ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('checkCircle', 16)}</span>
            <span class="pill pill-green">Counted</span>
          </div>
          <div class="kpi-viz-slot is-gauge pg-viz-in" style="--pg-delay:80ms">
            ${charts.renderSemiGauge(st.accuracyPct, `Inventory record accuracy ${st.accuracyPct}%`)}
            <div class="kpi-card-label" style="text-align:center">Stock Accuracy</div>
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Last count</span><span class="stat-v">${esc(st.lastCountDate)}</span></div>
            <div class="stat-row"><span class="stat-k">Variance</span><span class="stat-v is-teal-strong">${esc(varianceStr)}</span></div>
          </div>
        </article>

        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:80ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('clock', 16)}</span>
            <span class="pill pill-amber num">${formatCr(st.over90DaysCr)}</span>
          </div>
          <div>
            <div class="kpi-card-metric">
              ${charts.renderDotNum(`${st.over90DaysPct}%`, { height: 26, color: '#085446' })}
              <span class="kpi-card-unit">&gt;90 d</span>
            </div>
            <div class="kpi-card-label">Aging Heatmap</div>
          </div>
          <div class="kpi-viz-slot pg-viz-in" style="--pg-delay:100ms">
            ${charts.renderWarehouseHeatmap(st.warehouses)}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Highest</span><span class="stat-v is-teal-strong">${esc(worstWh.code.split(' ')[0])} · ${worstWh.ageOver}%</span></div>
            <div class="stat-row"><span class="stat-k">Lowest</span><span class="stat-v">${esc(bestWh.code.split(' ')[0])} · ${bestWh.ageOver}%</span></div>
          </div>
        </article>

        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:120ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('alertTriangle', 16)}</span>
            <span class="pill pill-red num">${st.lowStock.length} low</span>
          </div>
          <div>
            <div class="kpi-card-metric">
              ${charts.renderDotNum(st.lowStock.length, { height: 26, color: '#085446' })}
              <span class="kpi-card-unit">items</span>
            </div>
            <div class="kpi-card-label">Below Minimum</div>
          </div>
          <div class="viz-bullet-list pg-viz-in" style="--pg-delay:120ms" role="img" aria-label="Critical stock deficit bullet bars">
            ${st.lowStock.map((item) => {
              const pct = Math.max(6, Math.round((item.stock / Math.max(1, item.min)) * 100));
              return `
                <div class="viz-bullet-item" title="${esc(item.name)} — ${item.stock} / min ${item.min}">
                  <div class="stat-row">
                    <span class="stat-k">${esc(item.code)}</span>
                    <span class="stat-v is-teal-strong">${item.stock} / ${item.min}</span>
                  </div>
                  <div class="viz-bullet-track">
                    <div class="viz-bullet-fill pg-bar-grow" style="width:${pct}%"></div>
                    <span class="viz-bullet-target" aria-hidden="true"></span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">PRs listed</span><span class="stat-v">${st.purchaseRequests.length} waiting</span></div>
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card pg-reveal" style="--pg-delay:60ms">
          <div class="card-head">
            <div><h2 class="card-title">Inventory value</h2><p class="card-sub">What the inventory on hand is worth by category</p></div>
            <span class="stat-value num" style="color:#085446">${formatCr(st.totalCr)}</span>
          </div>
          <div class="inv-value-grid">
            ${charts.renderDonut(
              st.categories.map((c, idx) => ({
                label: c.label,
                value: c.pct,
                valueText: `${formatCr(c.cr)} (${c.pct}%)`,
                color: catColors[idx]
              })),
              formatCr(st.totalCr),
              'total value',
              `Inventory value breakdown totalling ${formatCr(st.totalCr)}`
            )}
            <div class="split-tiles">
              ${st.categories.map((c, idx) => `
                <div class="mini-tile mini-tile-neutral">
                  <span class="donut-row-label"><span class="status-dot" style="background:${catColors[idx]}"></span>${esc(c.label)}</span>
                  <span class="mini-tile-num num" style="font-size:20px;margin-top:4px;color:#085446">${formatCr(c.cr)}</span>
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

        <article class="card pg-reveal" style="--pg-delay:100ms">
          <div class="card-head">
            <div><h2 class="card-title">Where it is and what it is for</h2><p class="card-sub">${st.warehouses.length} warehouses · share of total inventory value</p></div>
            <span class="pill pill-info num">${st.warehouses.length} warehouses</span>
          </div>
          <div class="grid-2" style="gap:20px;margin:auto 0">
            <div class="meter-list">
              <strong style="color:var(--ink-2)">By warehouse</strong>
              ${charts.renderStackedBar(
                st.warehouses.map((w, idx) => ({
                  label: w.code.split(' ')[0],
                  value: w.sharePct,
                  display: `${w.sharePct}%`,
                  color: TEAL_RAMP[idx % TEAL_RAMP.length]
                })),
                { showLegend: false, ariaLabel: 'Warehouse inventory value share' }
              )}
              ${st.warehouses.map((w, idx) => `
                <div>
                  <div class="meter-head"><span class="meter-label">${esc(w.name)}</span><span class="meter-val num">${w.sharePct}% · ${formatCr(w.cr)}</span></div>
                  <div class="meter-track"><div class="meter-fill pg-bar-grow" style="width:${Math.min(100, Math.round((w.sharePct / maxWhShare) * 100))}%;background:${TEAL_RAMP[idx % TEAL_RAMP.length]}"></div></div>
                </div>
              `).join('')}
            </div>
            <div class="meter-list">
              <strong style="color:var(--ink-2)">By purpose</strong>
              ${charts.renderStackedBar(
                st.purposes.map((p, idx) => ({
                  label: p.label.split(' ')[0],
                  value: p.pct,
                  display: `${p.pct}%`,
                  color: TEAL_RAMP[idx % TEAL_RAMP.length]
                })),
                { showLegend: false, ariaLabel: 'Inventory allocation by purpose' }
              )}
              ${st.purposes.map((p, idx) => `
                <div>
                  <div class="meter-head"><span class="meter-label">${esc(p.label)}</span><span class="meter-val num">${p.pct}%</span></div>
                  <div class="meter-track"><div class="meter-fill pg-bar-grow" style="width:${p.pct}%;background:${TEAL_RAMP[idx % TEAL_RAMP.length]}"></div></div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="card-foot">
            <span>Monitored across Main, Plant, and Regional bins</span>
            <strong style="color:#085446">${st.accuracyPct}% accurate</strong>
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card pg-reveal" style="--pg-delay:120ms">
          <div class="card-head">
            <div><h2 class="card-title">How old is the stock?</h2><p class="card-sub">Share of each warehouse by time on the shelf</p></div>
            <span class="pill pill-amber num">${formatCr(st.over90DaysCr)} over 90 days</span>
          </div>
          <div class="aging-viz-list" aria-label="100% stacked aging bars by warehouse">
            <div class="viz-stacked-legend" style="margin-bottom:2px">
              <span class="viz-legend-item"><span class="viz-legend-dot" style="background:#5EEAD4"></span>0–30 d</span>
              <span class="viz-legend-item"><span class="viz-legend-dot" style="background:#14B8A6"></span>31–60 d</span>
              <span class="viz-legend-item"><span class="viz-legend-dot" style="background:#0D7A5F"></span>61–90 d</span>
              <span class="viz-legend-item"><span class="viz-legend-dot" style="background:#085446"></span>&gt;90 d</span>
            </div>
            ${st.warehouses.map((w) => `
              <div class="aging-viz-row">
                <div class="aging-viz-head">
                  <span>${esc(w.code)}</span>
                  <span class="pill ${w.ageOver >= 8 ? 'pill-red' : 'pill-amber'} num">${w.ageOver}% over 90 d</span>
                </div>
                ${charts.renderStackedBar([
                  { label: '0–30 d', value: w.age30, display: `${w.age30}%`, color: '#5EEAD4' },
                  { label: '31–60 d', value: w.age60, display: `${w.age60}%`, color: '#14B8A6' },
                  { label: '61–90 d', value: w.age90, display: `${w.age90}%`, color: '#0D7A5F' },
                  { label: '>90 d', value: w.ageOver, display: `${w.ageOver}%`, color: '#085446' }
                ], { showLegend: false, ariaLabel: `${w.code} aging distribution` })}
              </div>
            `).join('')}
          </div>
          <div class="table-wrap table-wrap-framed">
            <table class="data-table">
              <thead><tr><th>Warehouse</th><th class="col-num">0–30 d</th><th class="col-num">31–60 d</th><th class="col-num">61–90 d</th><th class="col-num">&gt;90 d</th></tr></thead>
              <tbody>
                ${st.warehouses.map((w) => `
                  <tr>
                    <td data-label="Warehouse"><strong>${esc(w.code)}</strong><div class="cell-sub num">${formatCr(w.overCr)} over 90 d</div></td>
                    <td data-label="0–30 d" class="num col-num">${w.age30}%</td>
                    <td data-label="31–60 d" class="num col-num">${w.age60}%</td>
                    <td data-label="61–90 d" class="num col-num">${w.age90}%</td>
                    <td data-label=">90 d" class="num col-num" style="font-weight:700;color:${w.ageOver >= 8 ? 'var(--red-accent)' : 'var(--amber)'}">${w.ageOver}%</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="card-foot">
            <span>Over 90 days is ${st.over90DaysPct}% of all stock. ${esc(worstWh.name)} has the most old stock.</span>
            <a href="#/audit" class="arrow-link">See slow-moving items</a>
          </div>
        </article>

        <article class="card pg-reveal" style="--pg-delay:160ms">
          <div class="card-head">
            <div><h2 class="card-title">Running low</h2><p class="card-sub">Items below their minimum reorder level</p></div>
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
                <div class="viz-bullet-track" style="margin-top:6px">
                  <div class="viz-bullet-fill pg-bar-grow" style="width:${Math.max(8, Math.round((l.stock / Math.max(1, l.min)) * 100))}%"></div>
                  <span class="viz-bullet-target" aria-hidden="true"></span>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span class="num">Last count, ${esc(st.lastCountDate)}: 2 items adjusted, ${esc(varianceStr)}</span>
            <a href="#/audit" class="arrow-link">See audit log</a>
          </div>
        </article>
      </section>

      <section class="card pg-reveal" style="--pg-delay:180ms">
        <div class="card-head">
          <div><h2 class="card-title">Purchase requests waiting for review</h2><p class="card-sub">Raised by Stores to restock the items above</p></div>
          <span class="pill pill-info num">${store.procurement.prsWaiting} waiting · showing ${st.purchaseRequests.length}</span>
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
    const st = store.stock;
    const poPending = getApprovalCounts().pendingByTab.pos;
    const pd = getPeriodData();

    const onTrackPOs = Math.max(0, p.openPOs - p.overduePOs);
    const onTrackPct = Math.round((onTrackPOs / Math.max(1, p.openPOs)) * 100);
    const firstOtd = p.otdSeries[0] || { label: 'Jun', val: 0 };
    const lastOtd = p.otdSeries[p.otdSeries.length - 1] || { label: 'Nov', val: p.otdPct };
    const otdGainPts = lastOtd.val - firstOtd.val;
    const prBars = st.purchaseRequests.map((r, idx) => ({
      label: r.id.split('-').pop(),
      val: parseFirstInt(r.qty),
      highlight: idx === 0
    }));
    const maxPrQty = Math.max(100, ...prBars.map((b) => b.val)) * 1.15;
    const totalPrQty = prBars.reduce((sum, b) => sum + b.val, 0);

    const pendingPoRec = store.approvals.find((r) => r.tab === 'pos' && r.status === 'pending');
    const pendingPoValueL = pendingPoRec ? parseLakhValue(pendingPoRec.reasonTag || pendingPoRec.subtitle) : 0;

    const overdueLollipop = p.overdueVendors.map((v) => ({
      name: shortVendorName(v.name),
      fullName: v.name,
      count: parseMatchInt(v.label, /(\d+)\s*order/i),
      days: parseMatchInt(v.label, /(\d+)\s*day/i)
    }));
    const totalShortDeliveries = p.deliveries.filter((d) => d.tone === 'red').length;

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

      <section class="medora-kpi-cards-row" aria-label="Procurement KPI summary">
        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:0ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('shoppingCart', 16)}</span>
            <span class="pill pill-red num">${p.overduePOs} overdue</span>
          </div>
          <div>
            <div class="kpi-card-metric">
              ${charts.renderDotNum(p.openPOs, { height: 26, color: '#085446' })}
              <span class="kpi-card-unit">POs</span>
            </div>
            <div class="kpi-card-label">Open Purchase Orders</div>
          </div>
          <div class="kpi-viz-slot pg-viz-in" style="--pg-delay:60ms">
            ${charts.renderStackedBar([
              { label: 'On track', value: onTrackPOs, display: onTrackPOs, color: '#0D7A5F' },
              { label: 'Overdue', value: p.overduePOs, display: p.overduePOs, color: '#5EEAD4' }
            ], { ariaLabel: `${onTrackPOs} on track and ${p.overduePOs} overdue purchase orders` })}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Committed</span><span class="stat-v is-teal-strong">${formatCr(p.committedCr)}</span></div>
            <div class="stat-row"><span class="stat-k">On track</span><span class="stat-v">${onTrackPct}% (${onTrackPOs}/${p.openPOs})</span></div>
          </div>
        </article>

        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:40ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('trendingUp', 16)}</span>
            <span class="pill pill-green num">+${otdGainPts} pts</span>
          </div>
          <div class="kpi-viz-slot is-gauge pg-viz-in" style="--pg-delay:80ms">
            ${charts.renderSemiGauge(p.otdPct, `Supplier on-time delivery ${p.otdPct}%`)}
            <div class="kpi-card-label" style="text-align:center">Delivered On Time</div>
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Nov due</span><span class="stat-v is-teal-strong">${p.otdDelivered} of ${p.otdDue}</span></div>
            <div class="stat-row"><span class="stat-k">${esc(firstOtd.label)} → ${esc(lastOtd.label)}</span><span class="stat-v">${firstOtd.val}% → ${lastOtd.val}%</span></div>
          </div>
        </article>

        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:80ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('clipboardCheck', 16)}</span>
            <span class="pill pill-amber">Purchase mgr</span>
          </div>
          <div>
            <div class="kpi-card-metric">
              ${charts.renderDotNum(p.prsWaiting, { height: 26, color: '#085446' })}
              <span class="kpi-card-unit">PRs</span>
            </div>
            <div class="kpi-card-label">Requests Waiting (Qty)</div>
          </div>
          <div class="kpi-viz-slot pg-viz-in" style="--pg-delay:100ms">
            ${charts.renderMiniPillBars(prBars, { max: maxPrQty, color: '#14B8A6', highlightColor: '#085446', unit: ' nos', ariaLabel: 'Requested quantities of listed purchase requests' })}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Listed qty</span><span class="stat-v is-teal-strong">${totalPrQty} nos</span></div>
            <div class="stat-row"><span class="stat-k">Shown</span><span class="stat-v">${st.purchaseRequests.length} of ${p.prsWaiting} PRs</span></div>
          </div>
        </article>

        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:120ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('shieldCheck', 16)}</span>
            ${poPending > 0 ? `<a href="#/approvals?tab=pos" class="pill pill-lime">Needs CEO</a>` : `<span class="pill pill-green">Caught up</span>`}
          </div>
          <div>
            <div class="kpi-card-metric">
              ${charts.renderDotNum(poPending, { height: 26, color: '#085446' })}
              <span class="kpi-card-unit">PO${poPending === 1 ? '' : 's'}</span>
            </div>
            <div class="kpi-card-label">Waiting for Sign-off</div>
          </div>
          <div class="kpi-viz-slot pg-viz-in" style="--pg-delay:120ms">
            ${charts.renderThresholdBar(poPending > 0 ? pendingPoValueL : 0, 2.0, { max: Math.max(3.0, pendingPoValueL * 1.25), unit: 'L', prefix: '₹', ariaLabel: 'Pending PO value compared against ₹2.00 L sign-off threshold' })}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Record</span><span class="stat-v is-teal-strong">${pendingPoRec ? esc(pendingPoRec.id) : 'None pending'}</span></div>
            <div class="stat-row"><span class="stat-k">CEO limit</span><span class="stat-v">₹2.00 L</span></div>
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card pg-reveal" style="--pg-delay:60ms">
          <div class="card-head">
            <div><h2 class="card-title">Are suppliers delivering on time?</h2><p class="card-sub">Share of orders delivered by the promised date · ${esc(firstOtd.label)} to ${esc(lastOtd.label)}</p></div>
            <span class="pill pill-green">Improving</span>
          </div>
          <div class="pg-viz-in" style="--pg-delay:90ms">
            ${charts.renderSimpleBarChart(p.otdSeries, { chartId: 'procurement-otd', unitLabel: 'on-time delivery', suffix: '%', max: 75, steps: [0, 25, 50, 75], ariaLabel: `Supplier on-time delivery rising from ${firstOtd.val}% in ${firstOtd.label} to ${lastOtd.val}% in ${lastOtd.label}` })}
          </div>
          <div class="card-foot">
            <span>Up ${otdGainPts} points from ${esc(firstOtd.label)} to ${esc(lastOtd.label)}</span>
            <strong style="color:#085446">Current: ${p.otdPct}%</strong>
          </div>
        </article>

        <article class="card pg-reveal" style="--pg-delay:100ms">
          <div class="card-head">
            <div><h2 class="card-title">Who is most overdue?</h2><p class="card-sub">Longest delay among open purchase orders</p></div>
            <span class="pill pill-red num">${p.overduePOs} overdue orders</span>
          </div>
          <div class="pg-viz-in" style="--pg-delay:120ms;margin:6px 0">
            ${charts.renderLollipopChart(overdueLollipop)}
          </div>
          <div class="stat-rows" style="margin-top:auto">
            ${p.overdueVendors.map((v) => `
              <div class="stat-row">
                <span class="stat-k">${esc(v.name)}</span>
                <span class="stat-v is-teal-strong">${esc(v.label)}</span>
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>Stem length = days late · dot size = PO count</span>
            <a href="#/alerts" class="arrow-link">Follow up with suppliers</a>
          </div>
        </article>
      </section>

      <section class="card pg-reveal" style="--pg-delay:140ms">
        <div class="card-head">
          <div><h2 class="card-title">Deliveries waiting for an invoice</h2><p class="card-sub">Each delivery is matched to its order and invoice before we pay</p></div>
          <span class="pill ${totalShortDeliveries > 0 ? 'pill-amber' : 'pill-green'} num">${p.deliveries.length} deliveries${totalShortDeliveries > 0 ? ` · ${totalShortDeliveries} short` : ''}</span>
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

    const signOffTotal = acc.waitingSignOff.reduce((sum, w) => sum + w.count, 0);
    const topQueue = [...acc.waitingSignOff].sort((a, b) => b.count - a.count)[0] || { label: '—', count: 0 };

    const handoverRows = acc.handovers.map((h) => ({ ...h, daysNum: parseFirstInt(h.days) }));
    const onTargetCount = handoverRows.filter((h) => h.daysNum <= 5).length;
    const overTargetCount = handoverRows.length - onTargetCount;
    const handoverOnTargetPct = Math.round((onTargetCount / Math.max(1, handoverRows.length)) * 100);
    const avgHandoverDays = handoverRows.reduce((sum, h) => sum + h.daysNum, 0) / Math.max(1, handoverRows.length);
    const worstHandover = [...handoverRows].sort((a, b) => b.daysNum - a.daysNum)[0] || { name: '—', daysNum: 0 };

    const processedRows = acc.processedBy.map((u) => ({
      ...u,
      entries: parseMatchInt(u.detail, /(\d+)\s*entr/i)
    }));
    const processedTotal = processedRows.reduce((sum, u) => sum + u.entries, 0);
    const topUser = [...processedRows].sort((a, b) => b.entries - a.entries)[0] || { id: '—', name: '—', entries: 0 };
    const topUserPct = Math.round((topUser.entries / Math.max(1, processedTotal)) * 100);
    const userBars = processedRows.map((u, idx) => ({
      label: u.id.replace(/^U-/, ''),
      val: u.entries,
      highlight: idx === 0
    }));
    const maxUserEntries = Math.max(10, ...userBars.map((b) => b.val)) * 1.15;

    const topExc = [...acc.exceptions].sort((a, b) => b.count - a.count)[0] || { name: '—', count: 0 };
    const topExcPct = Math.round((topExc.count / Math.max(1, acc.exceptionsTotal)) * 100);
    const purchaseExcSum = acc.exceptions
      .filter((e) => /purchase/i.test(e.name))
      .reduce((sum, e) => sum + e.count, 0);
    const purchaseExcPct = Math.round((purchaseExcSum / Math.max(1, acc.exceptionsTotal)) * 100);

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

      <section class="medora-kpi-cards-row" aria-label="Accountability KPI summary">
        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:0ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('clipboardCheck', 16)}</span>
            <span class="pill pill-info num">${acc.waitingSignOff.length} queues</span>
          </div>
          <div>
            <div class="kpi-card-metric">
              ${charts.renderDotNum(signOffTotal, { height: 26, color: '#085446' })}
              <span class="kpi-card-unit">waiting</span>
            </div>
            <div class="kpi-card-label">Sign-off Queue Mix</div>
          </div>
          <div class="kpi-viz-slot pg-viz-in" style="--pg-delay:60ms">
            ${charts.renderStackedBar(
              acc.waitingSignOff.map((w, idx) => ({
                label: w.label,
                value: w.count,
                display: w.count,
                color: TEAL_RAMP[idx % TEAL_RAMP.length]
              })),
              { showLegend: false, ariaLabel: `${signOffTotal} items waiting across ${acc.waitingSignOff.length} sign-off queues` }
            )}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Largest</span><span class="stat-v is-teal-strong">${esc(topQueue.label.split(' ')[0])} (${topQueue.count})</span></div>
            <div class="stat-row"><span class="stat-k">Remaining</span><span class="stat-v">${signOffTotal - topQueue.count} items</span></div>
          </div>
        </article>

        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:40ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('clock', 16)}</span>
            <span class="pill ${overTargetCount > 0 ? 'pill-red' : 'pill-green'} num">${overTargetCount} over target</span>
          </div>
          <div class="kpi-viz-slot is-gauge pg-viz-in" style="--pg-delay:80ms">
            ${charts.renderSemiGauge(handoverOnTargetPct, `${handoverOnTargetPct}% of hand-over stages within 5-day target`)}
            <div class="kpi-card-label" style="text-align:center">Hand-overs On Target</div>
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Average</span><span class="stat-v is-teal-strong">${avgHandoverDays.toFixed(1)} days</span></div>
            <div class="stat-row"><span class="stat-k">On target</span><span class="stat-v">${onTargetCount} of ${handoverRows.length} stages</span></div>
          </div>
        </article>

        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:80ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('users', 16)}</span>
            <span class="pill pill-info num">${processedRows.length} users</span>
          </div>
          <div>
            <div class="kpi-card-metric">
              ${charts.renderDotNum(processedTotal, { height: 26, color: '#085446' })}
              <span class="kpi-card-unit">entries</span>
            </div>
            <div class="kpi-card-label">Entries Processed</div>
          </div>
          <div class="kpi-viz-slot pg-viz-in" style="--pg-delay:100ms">
            ${charts.renderMiniPillBars(userBars, { max: maxUserEntries, color: '#14B8A6', highlightColor: '#085446', unit: ' entries', ariaLabel: 'Entries processed per user this month' })}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Top user</span><span class="stat-v is-teal-strong">${esc(topUser.id)} (${topUserPct}%)</span></div>
            <div class="stat-row"><span class="stat-k">Volume</span><span class="stat-v">${topUser.entries} / ${processedTotal}</span></div>
          </div>
        </article>

        <article class="medora-kpi-card tone-teal pg-reveal" style="--pg-delay:120ms">
          <div class="kpi-card-top">
            <span class="kpi-card-icon is-teal" aria-hidden="true">${icon('shieldAlert', 16)}</span>
            <span class="pill pill-red num">${acc.exceptionsTotal} total</span>
          </div>
          <div class="kpi-viz-slot is-gauge pg-viz-in" style="--pg-delay:120ms">
            ${charts.renderRadialDotDial(topExcPct, `${topExcPct}% of exceptions from ${topExc.name}`)}
            <div class="kpi-card-label" style="text-align:center">Top Exception Share</div>
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Top cause</span><span class="stat-v is-teal-strong">${esc(topExc.name.split(' ')[0])} (${topExc.count})</span></div>
            <div class="stat-row"><span class="stat-k">Purchase %</span><span class="stat-v">${purchaseExcPct}% (${purchaseExcSum}/${acc.exceptionsTotal})</span></div>
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card pg-reveal" style="--pg-delay:60ms">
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
                color: TEAL_RAMP[idx % TEAL_RAMP.length]
              })),
              String(signOffTotal),
              'waiting',
              `${signOffTotal} items waiting for sign-off across ${acc.waitingSignOff.length} stages`
            )}
            <div class="signoff-grid">
              ${acc.waitingSignOff.map((w, idx) => `
                <div class="mini-tile mini-tile-neutral">
                  <span class="mini-tile-num num" style="color:#085446">${w.count}</span>
                  <span class="mini-tile-label"><span class="signoff-tile-dot" style="background:${TEAL_RAMP[idx % TEAL_RAMP.length]}"></span>${esc(w.label)}</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="card-foot">
            <span>${esc(topQueue.label)} has the most waiting</span>
            <a href="#/quality" class="arrow-link">Open quality</a>
          </div>
        </article>

        <article class="card pg-reveal" style="--pg-delay:100ms">
          <div class="card-head">
            <div><h2 class="card-title">How long each hand-over takes</h2><p class="card-sub">Average days · target is under 5 days</p></div>
            <span class="pill ${overTargetCount > 0 ? 'pill-red' : 'pill-green'} num">${overTargetCount} over target</span>
          </div>
          <div class="handover-list" style="margin:auto 0">
            ${handoverRows.map((h) => `
              <div class="handover-card handover-card-viz">
                <div class="handover-card-top">
                  <div>
                    <div class="decision-title">${esc(h.name)}</div>
                    <div class="decision-sub">${esc(h.sub)}</div>
                  </div>
                  <span class="pill pill-${h.tone} num">${esc(h.days)}</span>
                </div>
                ${charts.renderSlaCompareBar(h.daysNum, 5, 10, h.tone)}
              </div>
            `).join('')}
          </div>
          <div class="card-foot">
            <span>${esc(worstHandover.name)} is ${Math.max(0, worstHandover.daysNum - 5)} days over target</span>
            <strong style="color:var(--ink)">Target: under 5 days (dashed line)</strong>
          </div>
        </article>
      </section>

      <section class="grid-2">
        <article class="card pg-reveal" style="--pg-delay:120ms">
          <div class="card-head">
            <div><h2 class="card-title">Who processed what</h2><p class="card-sub">Entries recorded per person this month</p></div>
            <span class="pill pill-info num">${processedTotal} entries</span>
          </div>
          <div class="inv-value-grid" style="margin:auto 0">
            ${charts.renderDonut(
              processedRows.map((u, idx) => ({
                label: u.name,
                value: u.entries,
                valueText: `${u.entries} entries`,
                color: TEAL_RAMP[idx % TEAL_RAMP.length]
              })),
              String(processedTotal),
              'entries',
              `${processedTotal} entries processed across ${processedRows.length} users`
            )}
            <div class="meter-list" style="justify-content:center">
              ${processedRows.map((u, idx) => `
                <div>
                  <div class="meter-head">
                    <span class="meter-label"><span class="status-dot" style="background:${TEAL_RAMP[idx % TEAL_RAMP.length]}"></span>${esc(u.name)} <span style="color:var(--mute);font-weight:400">(${esc(u.id)})</span></span>
                    <span class="meter-val num">${esc(u.detail)}</span>
                  </div>
                  <div class="meter-track"><div class="meter-fill pg-bar-grow" style="width:${u.pct}%;background:${TEAL_RAMP[idx % TEAL_RAMP.length]}"></div></div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="card-foot">
            <span>An entry = one action saved in the system</span>
            <a href="#/audit" class="arrow-link">See all users</a>
          </div>
        </article>

        <article class="card pg-reveal" style="--pg-delay:160ms">
          <div class="card-head">
            <div><h2 class="card-title">Rules bypassed or deadlines missed</h2><p class="card-sub">Exceptions recorded this month</p></div>
            <span class="pill pill-red num">${acc.exceptionsTotal} total</span>
          </div>
          <div class="viz-bullet-list" style="margin:auto 0;gap:14px">
            ${acc.exceptions.map((e, idx) => {
              const sharePct = Math.round((e.count / Math.max(1, acc.exceptionsTotal)) * 100);
              return `
                <div class="viz-bullet-item">
                  <div class="meter-head">
                    <span class="meter-label">${esc(e.name)}</span>
                    <span class="meter-val num" style="color:#085446">${e.count} · ${sharePct}%</span>
                  </div>
                  <div class="viz-bullet-track">
                    <div class="viz-bullet-fill pg-bar-grow" style="width:${e.pct}%;background:${TEAL_RAMP[idx % TEAL_RAMP.length]}"></div>
                    <span class="viz-bullet-target" aria-hidden="true"></span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="card-foot">
            <span>Purchase approvals cause ${purchaseExcPct}% of exceptions</span>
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
