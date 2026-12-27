/* ==========================================================================
   SIEME BEE ERP — Audit & Exceptions Screen (Restyled to Figma tokens)
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  window.SB.screens = window.SB.screens || {};

  window.SB.screens['audit'] = function (root) {
    const { store, icon, esc, shell, charts } = window.SB;
    const au = store.audit;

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

      <section class="grid-3">
        <article class="card card-compact">
          <div class="card-head">
            <h2 class="card-title">Rejected Items &amp; BOMs</h2>
            <span class="icon-tile-sm icon-tile-red">${icon('xCircle', 18)}</span>
          </div>
          <div style="margin:2px 0">${charts.renderDotNum(au.rejectedTotal, { height: 34, dotSize: 4.8, gap: 1.5, color: '#D63649' })}</div>
          <div class="chip-row">
            <span class="pill pill-red num">${au.rejectedItems} Items</span>
            <span class="pill pill-red num">${au.rejectedBoms} BOMs</span>
          </div>
        </article>
        <article class="card card-compact">
          <div class="card-head">
            <h2 class="card-title">Deleted Items &amp; BOMs</h2>
            <span class="icon-tile-sm">${icon('trash', 18)}</span>
          </div>
          <div style="margin:2px 0">${charts.renderDotNum(au.deletedTotal, { height: 34, dotSize: 4.8, gap: 1.5, color: '#1A1D21' })}</div>
          <div class="chip-row">
            <span class="pill pill-white num">${au.deletedItems} Items</span>
            <span class="pill pill-white num">${au.deletedBoms} BOMs</span>
            <span class="pill pill-neutral">${icon('lock', 12)} Immutable</span>
          </div>
        </article>
        <article class="card card-compact">
          <div class="card-head">
            <h2 class="card-title">Exceptions this month</h2>
            <span class="icon-tile-sm icon-tile-amber">${icon('alertTriangle', 18)}</span>
          </div>
          <div style="margin:2px 0">${charts.renderDotNum(store.accountability.exceptionsTotal, { height: 34, dotSize: 4.8, gap: 1.5, color: '#9C5A08' })}</div>
          <p class="stat-sub">Purchase approvals account for 70%</p>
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
