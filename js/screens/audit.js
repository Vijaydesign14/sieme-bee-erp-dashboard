/* ==========================================================================
   SIEME BEE ERP — Audit & Exceptions Screen
   Upgraded with distinct, store-derived Teal KPI charts & +2px readability
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  function shortExceptionLabel(name) {
    if (/purchase order/i.test(name)) return 'PO';
    if (/purchase request/i.test(name)) return 'PR';
    if (/quality/i.test(name)) return 'QC';
    if (/invoice/i.test(name)) return 'Inv';
    return String(name || '').slice(0, 5);
  }

  window.SB.screens['audit'] = function (root) {
    const { store, icon, esc, shell, charts } = window.SB;
    const au = store.audit;
    const acct = store.accountability;

    const totalActions = Math.max(1, au.rejectedTotal + au.deletedTotal);
    const rejectedSharePct = Math.round((au.rejectedTotal / totalActions) * 100);
    const deletedSharePct = Math.round((au.deletedTotal / totalActions) * 100);

    const rejectedSegments = [
      { label: 'Items', value: au.rejectedItems, color: '#085446' },
      { label: 'BOMs', value: au.rejectedBoms, color: '#14B8A6' }
    ].filter((s) => s.value > 0);

    const deletedSegments = [
      { label: 'Items', value: au.deletedItems, color: '#0D7A5F' },
      { label: 'BOMs', value: au.deletedBoms, color: '#5EEAD4' }
    ].filter((s) => s.value > 0);

    const excList = acct.exceptions || [];
    const sortedExc = [...excList].sort((a, b) => b.count - a.count);
    const topExc = sortedExc[0] || { name: 'None', count: 0 };
    const poExcSum = excList
      .filter((x) => /purchase/i.test(x.name))
      .reduce((acc, x) => acc + x.count, 0);
    const poExcPct = acct.exceptionsTotal ? Math.round((poExcSum / acct.exceptionsTotal) * 100) : 0;

    const excBars = excList.map((x) => ({
      label: shortExceptionLabel(x.name),
      val: x.count,
      highlight: x.name === topExc.name
    }));
    const excBarMax = Math.max(1, ...excBars.map((d) => d.val)) + 2;

    root.innerHTML = `
      <header class="page-head">
        <div class="page-head-main">
          <h1 class="page-title">Audit &amp; Exceptions</h1>
          <p class="page-sub">Immutable record of rejected items, deleted drafts, and monthly rule exceptions across the plant.</p>
        </div>
        <div class="page-head-right">
          <button type="button" class="btn btn-primary" id="audit-export-btn">${icon('download', 16)} Export audit log</button>
        </div>
      </header>

      <section class="grid-3" aria-label="Audit and exception summary metrics">
        <article class="stat-card pg-reveal" style="--pg-delay:0ms;min-width:0">
          <div class="card-head" style="align-items:center">
            <h2 class="stat-label">Rejected Items &amp; BOMs</h2>
            <span class="pill pill-red">Rejected</span>
          </div>
          <div class="kpi-card-metric" style="margin:2px 0">
            ${charts.renderDotNum(au.rejectedTotal, { height: 32, color: '#085446' })}
            <span class="kpi-card-unit">total</span>
          </div>
          <div class="kpi-viz-slot">
            ${charts.renderStackedBar(
              rejectedSegments.length
                ? rejectedSegments
                : [{ label: 'None', value: 1, display: '0', color: '#CCFBF1' }],
              { ariaLabel: `Rejected audit records: ${au.rejectedItems} items and ${au.rejectedBoms} BOMs` }
            )}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Items / BOMs</span><span class="stat-v is-teal-strong">${au.rejectedItems} / ${au.rejectedBoms}</span></div>
            <div class="stat-row"><span class="stat-k">Share of log</span><span class="stat-v">${rejectedSharePct}%</span></div>
          </div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:50ms;min-width:0">
          <div class="card-head" style="align-items:center">
            <h2 class="stat-label">Deleted Items &amp; BOMs</h2>
            <span class="pill pill-neutral">${icon('lock', 12)} Immutable</span>
          </div>
          <div class="kpi-viz-slot" style="align-items:center;padding:2px 0">
            ${charts.renderDonut(
              deletedSegments.length
                ? deletedSegments
                : [{ label: 'None', value: 1, color: '#CCFBF1' }],
              String(au.deletedTotal),
              'deleted',
              `Deleted records breakdown: ${au.deletedItems} items and ${au.deletedBoms} BOMs`
            )}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Items / BOMs</span><span class="stat-v is-teal-strong">${au.deletedItems} / ${au.deletedBoms}</span></div>
            <div class="stat-row"><span class="stat-k">Share of log</span><span class="stat-v">${deletedSharePct}%</span></div>
          </div>
        </article>

        <article class="stat-card pg-reveal" style="--pg-delay:100ms;min-width:0">
          <div class="card-head" style="align-items:center">
            <h2 class="stat-label">Exceptions this month</h2>
            <span class="pill pill-amber">Monthly</span>
          </div>
          <div class="kpi-card-metric" style="margin:2px 0">
            ${charts.renderDotNum(acct.exceptionsTotal, { height: 32, color: '#085446' })}
            <span class="kpi-card-unit">events</span>
          </div>
          <div class="kpi-viz-slot">
            ${charts.renderMiniPillBars(excBars, {
              max: excBarMax,
              color: '#14B8A6',
              highlightColor: '#085446',
              unit: ' exceptions',
              ariaLabel: `Monthly exceptions by rule category, ${acct.exceptionsTotal} total`
            })}
          </div>
          <div class="stat-rows">
            <div class="stat-row"><span class="stat-k">Purchase share</span><span class="stat-v is-teal-strong">${poExcPct}% (${poExcSum})</span></div>
            <div class="stat-row"><span class="stat-k">Top driver</span><span class="stat-v">${esc(shortExceptionLabel(topExc.name))} (${topExc.count})</span></div>
          </div>
        </article>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Immutable audit entries</h2>
            <p class="card-sub">Entries cannot be edited or deleted once recorded</p>
          </div>
          <span class="pill pill-neutral">${icon('lock', 12)} Locked log</span>
        </div>
        <div class="table-wrap table-wrap-framed">
          <table class="data-table">
            <thead>
              <tr>
                <th>Entry ID</th>
                <th>Action</th>
                <th>Record</th>
                <th>Actor</th>
                <th>Timestamp</th>
                <th>Reason / Note</th>
              </tr>
            </thead>
            <tbody>
              ${au.entries.map((e) => `
                <tr>
                  <td data-label="Entry ID" class="mono" style="font-weight:600">${esc(e.id)}</td>
                  <td data-label="Action"><span class="pill ${e.action === 'Rejected' ? 'pill-red' : 'pill-neutral'}">${esc(e.action)}</span></td>
                  <td data-label="Record"><strong class="mono">${esc(e.object)}</strong><div class="cell-sub">${esc(e.type)}</div></td>
                  <td data-label="Actor">${esc(e.by)}</td>
                  <td data-label="Timestamp" class="num">${esc(e.date)}</td>
                  <td data-label="Reason / Note">${esc(e.note)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById('audit-export-btn').addEventListener('click', () => {
      shell.downloadReportCSV(
        'sieme-bee-audit-log.csv',
        ['Entry ID', 'Action', 'Object', 'Type', 'Actor', 'Date', 'Note'],
        au.entries.map((e) => [e.id, e.action, e.object, e.type, e.by, e.date, e.note])
      );
    });
  };
})();
