/* ==========================================================================
   SIEME BEE ERP — Figma-Matched Responsive Inline SVG Charts
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  const { esc } = window.SB;

  // Helper: rounded top-only SVG rectangle path
  function topRoundedBarPath(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h);
    if (h <= 0) return '';
    return `M ${x.toFixed(1)},${(y + h).toFixed(1)} L ${x.toFixed(1)},${(y + rad).toFixed(1)} Q ${x.toFixed(1)},${y.toFixed(1)} ${(x + rad).toFixed(1)},${y.toFixed(1)} L ${(x + w - rad).toFixed(1)},${y.toFixed(1)} Q ${(x + w).toFixed(1)},${y.toFixed(1)} ${(x + w).toFixed(1)},${(y + rad).toFixed(1)} L ${(x + w).toFixed(1)},${(y + h).toFixed(1)} Z`;
  }

  // 1. PPV Bar Chart (Teal/Orange gradients, top-rounded, white inside labels)
  function renderPPVBarChart(series, planVal) {
    const W = 612, H = 204;
    const padL = 36, padR = 24, padT = 30, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxV = Math.max(4.0, planVal + 0.5, ...series.map((d) => d.val + 0.4));
    const y = (v) => padT + plotH - (v / maxV) * plotH;
    const planY = y(planVal);
    const slotW = plotW / series.length;
    const barW = Math.min(43, slotW * 0.58);
    const baseY = padT + plotH;

    const gridLines = [0, 1, 2, 3, 4].filter((v) => v <= maxV).map((v) => `
      <line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${W - padR}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? '#7E7E7E' : '#E5E7EB'}" stroke-width="1"/>
      <text x="${padL - 10}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6B7280" font-weight="400">${v}</text>
    `).join('');

    const overIdx = series.findIndex((d) => d.over);
    const dashEndX = overIdx >= 0
      ? padL + overIdx * slotW + (slotW - barW) / 2 - 4
      : W - padR;

    const bars = series.map((d, idx) => {
      const bx = padL + idx * slotW + (slotW - barW) / 2;
      const cx = bx + barW / 2;
      const by = y(d.val);
      const bh = Math.max(18, baseY - by);
      const fill = d.over ? 'url(#sb-ppv-orange)' : 'url(#sb-ppv-teal)';
      const labelTxt = d.over ? d.val.toFixed(2) : d.val.toFixed(1);

      return `
        <g class="chart-bar-g">
          <path d="${topRoundedBarPath(bx, by, barW, bh, 10)}" fill="${fill}">
            <title>${esc(d.label)}: ₹${d.val.toFixed(2)} L ${d.over ? '(above plan)' : '(below plan)'}</title>
          </path>
          <text x="${cx.toFixed(1)}" y="${(by + (d.over ? 20 : 18)).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#FFFFFF">${esc(labelTxt)}</text>
          <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" font-weight="400" fill="#6B7280">${esc(d.label)}</text>
        </g>
      `;
    }).join('');

    const summary = `Purchase spend bar chart comparing ${series.length} periods against the ₹${planVal.toFixed(1)} L per day plan line.`;

    return `
      <div class="chart-wrap">
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(summary)}">
          <title>Purchase spend per day vs plan</title>
          <desc>${esc(summary)}</desc>
          <defs>
            <linearGradient id="sb-ppv-teal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0C7F70"/>
              <stop offset="100%" stop-color="#095A60"/>
            </linearGradient>
            <linearGradient id="sb-ppv-orange" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FE9B23"/>
              <stop offset="100%" stop-color="#FD6920"/>
            </linearGradient>
          </defs>
          <text x="${padL}" y="14" font-size="11" fill="#6B7280" font-weight="400">₹ lakh per day</text>
          ${gridLines}
          ${bars}
          <line x1="${padL}" y1="${planY.toFixed(1)}" x2="${dashEndX.toFixed(1)}" y2="${planY.toFixed(1)}" stroke="#6C6D6E" stroke-width="1.2" stroke-dasharray="4 4"/>
          <circle cx="${dashEndX.toFixed(1)}" cy="${planY.toFixed(1)}" r="2.5" fill="#6C6D6E"/>
        </svg>
      </div>
    `;
  }

  // 2. Donut Chart (130x130px clean ring matching Figma)
  function renderDonut(segments, centerMain, centerSub, ariaLabel) {
    const size = 130, cx = 65, cy = 65, r = 52, sw = 15;
    const circ = 2 * Math.PI * r;
    const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
    let offset = 0;

    const arcs = segments.map((seg) => {
      const len = (seg.value / total) * circ;
      const gap = segments.length > 1 ? 2.5 : 0;
      const dash = `${Math.max(1, len - gap).toFixed(2)} ${circ.toFixed(2)}`;
      const el = `<circle class="chart-bar-g" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="${sw}" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"><title>${esc(seg.label)}: ${esc(seg.valueText || seg.value)}</title></circle>`;
      offset += len;
      return el;
    }).join('');

    const isNumberBig = String(centerMain).length <= 3;
    const mainSize = isNumberBig ? 20 : 14;

    return `
      <div class="donut-svg-box">
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(ariaLabel)}">
          <title>${esc(centerMain)} ${esc(centerSub)}</title>
          <desc>${esc(ariaLabel)}</desc>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#EBEFEF" stroke-width="${sw}"/>
          ${arcs}
          <text x="${cx}" y="${cy - (isNumberBig ? 1 : 2)}" text-anchor="middle" font-size="${mainSize}" font-weight="${isNumberBig ? 700 : 600}" fill="#111827">${esc(centerMain)}</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11.5" font-weight="400" fill="#6B7280">${esc(centerSub)}</text>
        </svg>
      </div>
    `;
  }

  // 3. Clean 64x64 Health Ring (No outer ticks)
  function renderRing(pct, color, ariaLabel) {
    const clamped = Math.max(0, Math.min(100, pct));
    const size = 64, cx = 32, cy = 32, r = 26, sw = 6;
    const circ = 2 * Math.PI * r;
    const filled = (clamped / 100) * circ;

    return `
      <div class="ring-box">
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(ariaLabel)}">
          <title>${esc(ariaLabel)}</title>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E5E7EB" stroke-width="${sw}"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"
            stroke-dasharray="${filled.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>
          <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12" font-weight="600" fill="#111827">${pct}%</text>
        </svg>
      </div>
    `;
  }

  // 4. Production WIP Area Line Chart
  function renderAreaChart(series, unitLabel, ariaLabel) {
    const W = 516, H = 192;
    const padL = 36, padR = 32, padT = 32, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxV = Math.max(15, ...series.map((d) => d.val + 2.4));
    const stepX = series.length > 1 ? plotW / (series.length - 1) : plotW;
    const x = (i) => padL + i * stepX;
    const y = (v) => padT + plotH - (v / maxV) * plotH;
    const baseY = padT + plotH;

    const lineD = series.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)},${y(d.val).toFixed(1)}`).join(' ');
    const areaD = `${lineD} L ${x(series.length - 1).toFixed(1)},${baseY} L ${padL},${baseY} Z`;

    const grid = [0, 5, 10, 15].filter((v) => v <= maxV).map((v) => `
      <line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${W - padR}" y2="${y(v).toFixed(1)}" stroke="#E5E7EB" stroke-width="1"/>
      <text x="${padL - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6B7280">${v}</text>
    `).join('');

    const dots = series.map((d, i) => {
      const cx = x(i), cy = y(d.val);
      const isLast = i === series.length - 1;
      const xLabel = d.sub ? `${d.label} · ${d.sub}` : d.label;
      return `
        <g class="chart-bar-g">
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4" fill="#FFFFFF" stroke="#0D7A5F" stroke-width="2">
            <title>${esc(d.label)}: ₹${d.val.toFixed(1)} L (${esc(d.sub || '')})</title>
          </circle>
          <text x="${cx.toFixed(1)}" y="${(cy - 10).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="${isLast ? 700 : 600}" fill="#111827">${d.val.toFixed(1)}</text>
          <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#6B7280">${esc(xLabel)}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="chart-wrap">
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ariaLabel)}">
          <title>${esc(ariaLabel)}</title>
          <defs>
            <linearGradient id="sb-wip-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0D7A5F" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="#0D7A5F" stop-opacity="0.02"/>
            </linearGradient>
          </defs>
          <text x="${padL}" y="14" font-size="11" fill="#6B7280">${esc(unitLabel)}</text>
          ${grid}
          <path d="${areaD}" fill="url(#sb-wip-area)"/>
          <path d="${lineD}" fill="none" stroke="#0D7A5F" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
          ${dots}
        </svg>
      </div>
    `;
  }

  // 5. Capsule Bar Chart with Hatched Historical Bars (Quality & Procurement)
  function renderSimpleBarChart(series, options = {}) {
    const W = 516, H = 206;
    const padL = 34, padR = 16, padT = 36, padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const suffix = options.suffix || '';
    const maxV = options.max || Math.max(...series.map((d) => d.val)) * 1.18;
    const y = (v) => padT + plotH - (v / maxV) * plotH;
    const slotW = plotW / series.length;
    const barW = Math.min(36, slotW * 0.5);
    const baseY = padT + plotH;

    const gridSteps = options.steps || [];
    const grid = gridSteps.map((v) => `
      <line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${W - padR}" y2="${y(v).toFixed(1)}" stroke="#E5E7EB" stroke-width="1"/>
      <text x="${padL - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6B7280">${v}</text>
    `).join('');

    const bars = series.map((d, i) => {
      const bx = padL + i * slotW + (slotW - barW) / 2;
      const cx = bx + barW / 2;
      const by = y(d.val);
      const bh = Math.max(barW, baseY - by);
      const rx = (barW / 2).toFixed(1);
      const fill = d.highlight ? 'url(#sb-cap-teal)' : 'url(#sb-cap-hatch)';

      let topLabel = '';
      if (d.highlight) {
        const txt = `${d.val}${suffix}`;
        const pillW = Math.max(40, txt.length * 7.2 + 16);
        const pillH = 20;
        const pillX = Math.min(W - padR - pillW, Math.max(padL, cx - pillW / 2));
        const pillY = Math.max(4, by - pillH - 12);
        topLabel = `
          <rect x="${pillX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW.toFixed(1)}" height="${pillH}" rx="10" fill="#E6F4EE"/>
          <text x="${(pillX + pillW / 2).toFixed(1)}" y="${(pillY + 13.5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#0B5E49">${esc(txt)}</text>
          <circle cx="${cx.toFixed(1)}" cy="${(by - 5).toFixed(1)}" r="2.5" fill="#0B6B5A"/>
        `;
      }

      return `
        <g class="chart-bar-g">
          <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${rx}" fill="${fill}">
            <title>${esc(d.label)}: ${d.val}${esc(suffix)}</title>
          </rect>
          ${topLabel}
          <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" font-weight="${d.highlight ? 700 : 400}" fill="${d.highlight ? '#111827' : '#6B7280'}">${esc(d.label)}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="chart-wrap">
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(options.ariaLabel || 'Bar chart')}">
          <title>${esc(options.ariaLabel || 'Bar chart')}</title>
          <defs>
            <linearGradient id="sb-cap-teal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0C7F70"/>
              <stop offset="100%" stop-color="#095A60"/>
            </linearGradient>
            <pattern id="sb-cap-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
              <rect width="7" height="7" fill="#E6F3F0"/>
              <line x1="0" y1="0" x2="0" y2="7" stroke="#A8CFC6" stroke-width="2"/>
            </pattern>
          </defs>
          ${grid}
          ${bars}
        </svg>
      </div>
    `;
  }

  window.SB.charts = {
    renderPPVBarChart,
    renderDonut,
    renderRing,
    renderAreaChart,
    renderSimpleBarChart
  };
})();