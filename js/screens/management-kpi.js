/* ==========================================================================
   SIEME BEE ERP — Screen 1: Management KPI (Executive 5-Second Scan)
   Page order:
     1. Title & Weekly / Monthly / Yearly filter (+ unified alerts, Export Reports)
     2. Needs your decision (3 priority cards, opens Selected Item side drawer)
     3. Four equal KPI cards (On-Time, Plant Readiness, Purchase Spend vs Plan, Late POs)
     4. One main chart (Purchase Spend vs Plan, labelled axes & legend)
     5. Compact row (Quality, Traceability, Inventory Accuracy, Critical Stock)
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  const local = {
    selectedId: null,
    drawerOpen: false
  };

  function bindEscapeKey() {
    if (local.escBound) return;
    local.escBound = true;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && local.drawerOpen) {
        const triggerId = local.selectedId;
        local.drawerOpen = false;
        updateDrawerDom();
        const card = triggerId ? document.querySelector(`[data-decision-id="${triggerId}"]`) : null;
        if (card) card.focus();
      }
    });
  }

  function updateDrawerDom() {
    const bd = document.getElementById('kpi-drawer-backdrop');
    const dr = document.getElementById('kpi-drawer');
    if (bd) {
      bd.classList.toggle('is-open', local.drawerOpen);
      bd.setAttribute('aria-hidden', String(!local.drawerOpen));
    }
    if (dr) {
      dr.classList.toggle('is-open', local.drawerOpen);
      dr.setAttribute('aria-hidden', String(!local.drawerOpen));
    }
    document.querySelectorAll('[data-decision-id]').forEach((el) => {
      const active = local.drawerOpen && el.getAttribute('data-decision-id') === local.selectedId;
      el.classList.toggle('is-selected', active);
      el.setAttribute('aria-expanded', String(active));
    });
  }

  window.SB.screens['management-kpi'] = function (root) {
    const { store, icon, esc, formatCr, formatINR, charts, shell, getApprovalCounts, getAlertCounts, getPeriodData } = window.SB;
    bindEscapeKey();

    const ac = getApprovalCounts();
    const al = getAlertCounts();
    const pd = getPeriodData();
    const periodShort = pd.label.replace(/^Showing\s+/i, '');
    const blockedLots = store.quality.heldOnHold + store.quality.heldRejected;

    // Pull exact records from store — zero invented data
    const poRec = store.approvals.find((r) => r.id === 'PO-2026-141') || {};
    const motRec = store.approvals.find((r) => r.id === 'FT-1115T-MOT') || {};
    const jwOrder = store.jobWork.orders.find((o) => o.order === 'JW-PO-2026-028') || {};
    const jwVendor = store.jobWork.vendors.find((v) => v.late) || store.jobWork.vendors[0] || {};
    const dcAlert = store.alerts.find((a) => a.id === 'ALT-03') || {};

    const decisionItems = [
      {
        id: 'PO-2026-141',
        title: 'Purchase order above limit',
        meta: `Shakti Steel Traders · ${formatINR(244000)}`,
        statusLabel: 'Above limit',
        statusTone: 'is-amber',
        scopeLabel: 'Live',
        href: '#/approvals?tab=pos',
        ctaLabel: 'Open in Approvals',
        summary: poRec.whyHere || 'Exceeds manager sign-off limit of ₹2.00 L.',
        details: [
          { k: 'Record', v: 'PO-2026-141' },
          { k: 'Item', v: poRec.title || 'SS410 Shaft Bars & Bushings' },
          { k: 'Supplier', v: 'Shakti Steel Traders' },
          { k: 'Value', v: `${formatINR(244000)} (above ₹2.00 L limit)` },
          { k: 'Submitted by', v: poRec.submittedFull || 'Anita M., Purchase' },
          { k: 'Date', v: poRec.date || '24 Nov 2026' },
          { k: 'Impact', v: poRec.usedIn || '3 open pump orders' }
        ]
      },
      {
        id: 'DC-OUT-202',
        title: 'Challan 14 days overdue',
        meta: 'Lakshmi CNC Works · 34 impellers out',
        statusLabel: 'Critical',
        statusTone: 'is-red',
        scopeLabel: 'Live',
        href: '#/job-work',
        ctaLabel: 'Open Job Work',
        summary: dcAlert.impact || '34 impellers not returned from subcontractor.',
        details: [
          { k: 'Challan', v: 'DC-OUT-202' },
          { k: 'Vendor', v: jwVendor.name || 'Lakshmi CNC Works' },
          { k: 'Linked order', v: jwOrder.order || 'JW-PO-2026-028' },
          { k: 'Age', v: jwVendor.oldest || 'Out 21 days, 14 days late' },
          { k: 'Owner', v: `${dcAlert.owner || 'Suresh K'}, ${dcAlert.ownerRole || 'Job Work'}` },
          { k: 'Next step', v: dcAlert.action || 'Escalate to vendor' },
          { k: 'Vendor open', v: `${jwVendor.challans || 5} challans · ${jwVendor.units || 48} units` }
        ]
      },
      {
        id: 'FT-1115T-MOT',
        title: 'Motor assembly item approval',
        meta: 'Engineering · Used in 2 BOMs',
        statusLabel: 'Pending review',
        statusTone: 'is-neutral',
        scopeLabel: 'Live',
        href: '#/approvals?tab=items',
        ctaLabel: 'Open in Approvals',
        summary: motRec.whyHere || 'New item, no earlier version.',
        details: [
          { k: 'Item code', v: 'FT-1115T-MOT' },
          { k: 'Item name', v: motRec.title || 'Motor Assembly' },
          { k: 'Type', v: motRec.type || 'Component · Electrical' },
          { k: 'Source', v: motRec.unitSource || 'Nos · Buy from supplier' },
          { k: 'Quality rule', v: motRec.qcRule || 'Required. Quantity check only' },
          { k: 'Submitted by', v: motRec.submittedFull || 'Rajesh Sharma, Engineering' },
          { k: 'Date', v: motRec.date || '03 Nov 2026' }
        ]
      }
    ];

    const activeItem = decisionItems.find((d) => d.id === local.selectedId) || decisionItems[0];

    root.innerHTML = `
      <div class="kpi-page">
        <!-- 1. Title & Period Filter (+ unified alerts & compact Export Reports) -->
        <header class="kpi-header">
          <div class="kpi-header-main">
            <h1 class="page-title-hero">Operations Command</h1>
            <p class="kpi-header-sub">Workflow Tech · ${esc(pd.label)} · other cards are marked Live or with their last count date</p>
          </div>
          <div class="kpi-header-controls">
            ${shell.renderTimeframeTabs()}
            <a href="#/alerts" class="kpi-alert-pill" aria-label="Open alerts: ${al.openTotal} alerts, ${al.critical} critical">
              ${icon('alertTriangle', 15)}
              <span class="num">${al.openTotal} alerts, ${al.critical} critical</span>
            </a>
            <button type="button" class="btn btn-white btn-sm" style="height:38px" id="kpi-download-btn">
              ${icon('download', 15)} Export Reports
            </button>
          </div>
        </header>

        <!-- 2. Needs your decision (directly below header, visible above fold at 1280x720) -->
        <section aria-labelledby="decision-heading">
          <div class="kpi-section-head">
            <h2 class="kpi-section-title" id="decision-heading">Needs your decision</h2>
            <a href="#/approvals" class="arrow-link" style="font-size:14px">
              ${ac.pendingTotal} pending approvals (${ac.pendingByTab.items} items, ${ac.pendingByTab.boms} BOMs, ${ac.pendingByTab.pos} PO) · Live ${icon('arrowRight', 14)}
            </a>
          </div>
          <div class="kpi-decision-grid">
            ${decisionItems.map((item) => {
              const isSelected = local.drawerOpen && item.id === local.selectedId;
              return `
                <article class="kpi-decision-card ${isSelected ? 'is-selected' : ''}" data-decision-id="${esc(item.id)}" tabindex="0" role="button" aria-expanded="${isSelected}" aria-controls="kpi-drawer">
                  <div class="kpi-decision-top">
                    <span class="kpi-decision-code">${esc(item.id)}</span>
                    <span class="kpi-problem-pill ${item.statusTone}">${esc(item.statusLabel)}</span>
                  </div>
                  <div>
                    <h3 class="kpi-decision-title">${esc(item.title)}</h3>
                    <p class="kpi-decision-meta">${esc(item.meta)}</p>
                  </div>
                  <div class="kpi-decision-foot">
                    <span class="kpi-scope-tag">${esc(item.scopeLabel)}</span>
                    <a href="${item.href}" class="kpi-card-link" data-direct-link="true">Open ${icon('arrowRight', 13)}</a>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>

        <!-- 3. Four Equal KPI Cards (solid tabular Urbanist numerals) -->
        <section aria-label="Key performance indicators">
          <div class="kpi-four-grid">
            <article class="kpi-card">
              <div class="kpi-card-head">
                <span class="kpi-card-label">On-Time</span>
                <span class="kpi-scope-tag">${esc(periodShort)}</span>
              </div>
              <div class="kpi-figure">${pd.ordersOnTimePct}%</div>
              <p class="kpi-card-detail">
                <span class="${pd.delayed > 0 ? 'kpi-problem-pill is-amber' : ''}">${pd.delayed} delayed</span>
                · ${pd.pumps} pumps (${esc(pd.pumpsTrend)})
              </p>
              <div class="kpi-card-foot">
                <a href="#/production" class="arrow-link" style="font-size:13px">Production ${icon('arrowRight', 13)}</a>
              </div>
            </article>

            <article class="kpi-card">
              <div class="kpi-card-head">
                <span class="kpi-card-label">Plant Readiness</span>
                <span class="kpi-scope-tag">Live</span>
              </div>
              <div class="kpi-figure">${store.mrp.readyPct}%</div>
              <p class="kpi-card-detail">${store.mrp.shortItems} items short · ${store.mrp.proposals} MRP proposals</p>
              <div class="kpi-card-foot">
                <a href="#/production" class="arrow-link" style="font-size:13px">MRP &amp; Planning ${icon('arrowRight', 13)}</a>
              </div>
            </article>

            <article class="kpi-card">
              <div class="kpi-card-head">
                <span class="kpi-card-label">Purchase Spend vs Plan</span>
                <span class="kpi-scope-tag">${esc(periodShort)}</span>
              </div>
              <div class="kpi-figure">₹${pd.ppvSpent.toFixed(2)} L</div>
              <p class="kpi-card-detail">vs ₹${pd.ppvPlanTotal.toFixed(2)} L plan · ${esc(pd.ppvPct)}</p>
              <div class="kpi-card-foot">
                <a href="#/procurement" class="arrow-link" style="font-size:13px">Procurement ${icon('arrowRight', 13)}</a>
              </div>
            </article>

            <article class="kpi-card">
              <div class="kpi-card-head">
                <span class="kpi-card-label">Late POs</span>
                <span class="kpi-scope-tag">Live</span>
              </div>
              <div class="kpi-figure ${pd.poOverdue > 0 ? 'is-red' : ''}">${pd.poOverdue}</div>
              <p class="kpi-card-detail">of ${pd.poOpen} open purchase orders</p>
              <div class="kpi-card-foot">
                <a href="#/procurement" class="arrow-link" style="font-size:13px">Procurement ${icon('arrowRight', 13)}</a>
              </div>
            </article>
          </div>
        </section>

        <!-- 4. One Main Chart: Purchase Spend vs Plan -->
        <section class="kpi-chart-card" aria-labelledby="spend-chart-heading">
          <div class="card-head">
            <div>
              <h2 class="kpi-section-title" id="spend-chart-heading">Purchase Spend vs Plan</h2>
              <p class="kpi-card-detail" style="margin-top:2px">Daily spend compared against standard cost plan · ${esc(pd.ppvRange)}</p>
            </div>
            <span class="kpi-scope-tag">${esc(periodShort)}</span>
          </div>
          ${charts.renderPPVBarChart(pd.ppvSeries, pd.ppvPlan, pd.ppvRange)}
          <div class="kpi-chart-legend" aria-label="Chart legend">
            <span class="legend-item"><span class="kpi-chart-swatch" style="background:#1F4E54"></span>At or below plan</span>
            <span class="legend-item"><span class="kpi-chart-swatch" style="background:#B42334"></span>Above plan</span>
            <span class="legend-item"><span class="legend-dashed"></span>Plan: ₹${pd.ppvPlan.toFixed(1)} L / day</span>
          </div>
          <div class="card-foot" style="font-size:14px;color:var(--ink-2)">
            <span class="num">Spent ₹${pd.ppvSpent.toFixed(2)} L against a plan of ₹${pd.ppvPlanTotal.toFixed(2)} L</span>
            <span class="num" style="font-weight:600;color:var(--green-ink)">Saved ₹${pd.ppvSaved.toFixed(2)} L</span>
          </div>
        </section>

        <!-- 5. Compact Row: Quality, Traceability, Inventory Accuracy, Critical Stock -->
        <section aria-label="Operational health summary">
          <div class="kpi-compact-grid">
            <article class="kpi-compact-card">
              <div class="kpi-card-head">
                <span class="kpi-card-label">Quality</span>
                <span class="kpi-scope-tag">Live</span>
              </div>
              <div class="kpi-compact-value ${blockedLots > 0 ? 'is-amber' : ''}">${blockedLots} blocked lots</div>
              <p class="kpi-card-detail">${store.quality.heldOnHold} on hold · ${store.quality.heldRejected} rejected (${store.quality.rejectedTotalPcs} pcs)</p>
              <div class="kpi-card-foot">
                <a href="#/quality" class="arrow-link" style="font-size:13px">Quality ${icon('arrowRight', 13)}</a>
              </div>
            </article>

            <article class="kpi-compact-card">
              <div class="kpi-card-head">
                <span class="kpi-card-label">Traceability</span>
                <span class="kpi-scope-tag">Live</span>
              </div>
              <div class="kpi-compact-value">${store.traceability.coveragePct}%</div>
              <p class="kpi-card-detail">${store.traceability.totalSerials.toLocaleString('en-IN')} laser-marked pump serials</p>
              <div class="kpi-card-foot">
                <a href="#/traceability" class="arrow-link" style="font-size:13px">Traceability ${icon('arrowRight', 13)}</a>
              </div>
            </article>

            <article class="kpi-compact-card">
              <div class="kpi-card-head">
                <span class="kpi-card-label">Inventory Accuracy</span>
                <span class="kpi-scope-tag">Last count ${esc(store.stock.lastCountDate)}</span>
              </div>
              <div class="kpi-compact-value">${store.stock.accuracyPct}%</div>
              <p class="kpi-card-detail">${formatCr(store.stock.totalCr)} · ${store.stock.activeItems} items (+${store.stock.changePct}% vs Oct)</p>
              <div class="kpi-card-foot">
                <a href="#/inventory" class="arrow-link" style="font-size:13px">Inventory ${icon('arrowRight', 13)}</a>
              </div>
            </article>

            <article class="kpi-compact-card">
              <div class="kpi-card-head">
                <span class="kpi-card-label">Critical Stock</span>
                <span class="kpi-scope-tag">Live</span>
              </div>
              <div class="kpi-compact-value is-red">${store.stock.lowStock.length} items low</div>
              <div class="kpi-stock-rows">
                ${store.stock.lowStock.map((s) => `
                  <div class="kpi-stock-row" title="${esc(s.name)} — ${s.stock} of ${s.min} minimum">
                    <span class="kpi-stock-code">${esc(s.code)}</span>
                    <span class="num" style="font-weight:600;color:${s.tone === 'red' ? 'var(--red)' : 'var(--amber)'}">${s.stock} / ${s.min}</span>
                  </div>
                `).join('')}
              </div>
              <div class="kpi-card-foot">
                <a href="#/inventory" class="arrow-link" style="font-size:13px">Restock ${icon('arrowRight', 13)}</a>
              </div>
            </article>
          </div>
        </section>
      </div>

      <!-- Selected Item Slide-Over Side Drawer (no pump illustration) -->
      <div class="kpi-drawer-backdrop ${local.drawerOpen ? 'is-open' : ''}" id="kpi-drawer-backdrop" aria-hidden="${!local.drawerOpen}"></div>
      <aside class="kpi-drawer ${local.drawerOpen ? 'is-open' : ''}" id="kpi-drawer" role="dialog" aria-modal="true" aria-labelledby="kpi-drawer-title" aria-hidden="${!local.drawerOpen}">
        <div class="kpi-drawer-head">
          <div>
            <p class="kpi-decision-code" style="margin:0 0 4px">Selected Item</p>
            <h2 class="kpi-drawer-title" id="kpi-drawer-title">${esc(activeItem.id)}</h2>
            <p class="kpi-drawer-sub">${esc(activeItem.title)}</p>
          </div>
          <button type="button" class="icon-btn" id="kpi-drawer-close" aria-label="Close Selected Item drawer">
            ${icon('x', 16)}
          </button>
        </div>

        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="kpi-problem-pill ${activeItem.statusTone}">${esc(activeItem.statusLabel)}</span>
          <span class="kpi-scope-tag">${esc(activeItem.scopeLabel)}</span>
        </div>

        <p class="kpi-drawer-note">${esc(activeItem.summary)}</p>

        <dl class="kpi-drawer-kv">
          ${activeItem.details.map((row) => `
            <dt>${esc(row.k)}</dt>
            <dd>${esc(row.v)}</dd>
          `).join('')}
        </dl>

        <div class="kpi-drawer-foot">
          <a href="${activeItem.href}" class="btn btn-primary" style="flex:1">${esc(activeItem.ctaLabel)} ${icon('arrowRight', 15)}</a>
          <button type="button" class="btn btn-outline" id="kpi-drawer-dismiss">Close</button>
        </div>
      </aside>
    `;

    // Export Reports CSV (fixed: Plant Readiness uses store.mrp.readyPct; On-Time uses pd.ordersOnTimePct)
    const dl = document.getElementById('kpi-download-btn');
    if (dl) {
      dl.addEventListener('click', () => {
        shell.downloadReportCSV(
          `sieme-bee-management-kpi-${store.period}.csv`,
          ['Metric', 'Value', 'Notes'],
          [
            ['On-Time', `${pd.ordersOnTimePct}%`, `${pd.delayed} delayed (${pd.label})`],
            ['Plant Readiness', `${store.mrp.readyPct}%`, `${store.mrp.shortItems} short, ${store.mrp.proposals} MRP proposals (Live)`],
            ['Purchase Spend', `₹${pd.ppvSpent.toFixed(2)} L`, `${pd.ppvPct} vs ₹${pd.ppvPlanTotal.toFixed(2)} L plan (${pd.label})`],
            ['Late POs', pd.poOverdue, `of ${pd.poOpen} open POs (Live)`],
            ['Finished Pumps', pd.pumps, `${pd.pumpsTrend} (${pd.label})`],
            ['Inventory Value', formatCr(store.stock.totalCr), `${store.stock.activeItems} active items, ${store.stock.accuracyPct}% accuracy (Last count ${store.stock.lastCountDate})`],
            ['Pending Approvals', ac.pendingTotal, `${ac.pendingByTab.items} items, ${ac.pendingByTab.boms} BOMs, ${ac.pendingByTab.pos} PO (Live)`],
            ['Open Alerts', `${al.openTotal} alerts, ${al.critical} critical`, 'Live']
          ]
        );
      });
    }

    // Bind priority card clicks to open Selected Item side drawer
    root.querySelectorAll('[data-decision-id]').forEach((card) => {
      const openItem = () => {
        local.selectedId = card.getAttribute('data-decision-id');
        local.drawerOpen = true;
        window.SB.renderCurrentRoute();
        const closeBtn = document.getElementById('kpi-drawer-close');
        if (closeBtn) closeBtn.focus();
      };
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-direct-link]')) return;
        openItem();
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openItem();
        }
      });
    });

    const closeDrawer = () => {
      const triggerId = local.selectedId;
      local.drawerOpen = false;
      updateDrawerDom();
      const card = triggerId ? document.querySelector(`[data-decision-id="${triggerId}"]`) : null;
      if (card) card.focus();
    };
    const closeBtn = document.getElementById('kpi-drawer-close');
    const dismissBtn = document.getElementById('kpi-drawer-dismiss');
    const backdrop = document.getElementById('kpi-drawer-backdrop');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (dismissBtn) dismissBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);
  };
})();
