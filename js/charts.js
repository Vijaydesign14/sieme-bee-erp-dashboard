/* ==========================================================================
   SIEME BEE ERP — Medora OS SVG Dot-Matrix Engine & Charts
   Includes 5x7 dot-matrix glyphs, aura histograms, solar waveforms,
   trajectory ribbon spline, radial dot dial, thermal pill & pump schematic.
   ========================================================================== */
(function () {
  window.SB = window.SB || {};
  const { esc } = window.SB;

  // 1. Solid Urbanist Tabular Numerals (replaces 5x7 dot-matrix glyphs)
  function renderDotNum(text, options = {}) {
    const str = String(text ?? '').trim();
    const color = options.color || '#1A1D21';
    const height = options.height || 34;
    const fontSize = Math.round(height * 1.08);
    const cls = options.className ? `kpi-num-solid ${options.className}` : 'kpi-num-solid';

    return `<span class="${cls}" style="font-size:${fontSize}px;line-height:1;color:${color}">${esc(str)}</span>`;
  }

  // 2. Green Aura Vertical Dot Histogram (Plant Readiness Card)
  function renderDotHistogram(values, ariaLabel) {
    const cols = values && values.length ? values : [76, 82, 79, 86, 84, 91, 88, 93, 88, 85, 90, 88];
    const W = 204, H = 56;
    const rows = 6;
    const colGap = W / cols.length;
    const dots = [];

    cols.forEach((v, c) => {
      const filled = Math.max(1, Math.round((v / 100) * rows));
      for (let r = 0; r < rows; r += 1) {
        const y = H - 6 - r * 8.5;
        const x = c * colGap + colGap / 2;
        const active = r < filled;
        const fill = active
          ? (c === cols.length - 1 ? '#DCF72B' : 'rgba(255,255,255,0.92)')
          : 'rgba(255,255,255,0.22)';
        dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${active ? 2.6 : 2.1}" fill="${fill}"/>`);
      }
    });

    return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ariaLabel || 'Plant readiness dot histogram')}">${dots.join('')}</svg>`;
  }

  // 3. Solar Aura Waveform (Live PPV Spend Card)
  function renderSolarWaveform(series, ariaLabel) {
    const vals = (series && series.length ? series.map((d) => d.val) : [2.6, 2.9, 3.0, 3.1, 3.2, 3.2, 3.56]);
    const W = 204, H = 56;
    const min = Math.min(...vals) * 0.85;
    const max = Math.max(...vals) * 1.08;
    const step = W / (vals.length - 1);
    const pts = vals.map((v, i) => ({
      x: i * step,
      y: H - 10 - ((v - min) / (max - min || 1)) * (H - 20)
    }));

    let pathD = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i += 1) {
      const mx = (pts[i - 1].x + pts[i].x) / 2;
      pathD += ` C ${mx.toFixed(1)},${pts[i - 1].y.toFixed(1)} ${mx.toFixed(1)},${pts[i].y.toFixed(1)} ${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];

    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ariaLabel || 'Live PPV spend waveform')}">
        <line x1="0" y1="${(H * 0.36).toFixed(1)}" x2="${W}" y2="${(H * 0.36).toFixed(1)}" stroke="rgba(255,255,255,0.38)" stroke-width="1" stroke-dasharray="3 4"/>
        <path d="${pathD}" fill="none" stroke="rgba(255,255,255,0.95)" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="5" fill="#DCF72B" stroke="#16181C" stroke-width="1.5"/>
      </svg>
    `;
  }

  // 4. Trajectory Ribbon Spline Plot (Zone 2 Hero Ribbon)
  function renderTrajectoryRibbonPlot(series, planVal) {
    const W = 430, H = 56;
    const padL = 8, padR = 14, padT = 12, padB = 14;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const min = Math.min(planVal - 1.1, ...series.map((d) => d.val)) * 0.96;
    const max = Math.max(planVal + 0.3, ...series.map((d) => d.val)) * 1.04;
    const x = (i) => padL + (series.length > 1 ? (i / (series.length - 1)) * plotW : plotW / 2);
    const y = (v) => padT + plotH - ((v - min) / (max - min || 1)) * plotH;
    const planY = y(planVal);

    let lineD = `M ${x(0).toFixed(1)},${y(series[0].val).toFixed(1)}`;
    for (let i = 1; i < series.length; i += 1) {
      const mx = (x(i - 1) + x(i)) / 2;
      lineD += ` C ${mx.toFixed(1)},${y(series[i - 1].val).toFixed(1)} ${mx.toFixed(1)},${y(series[i].val).toFixed(1)} ${x(i).toFixed(1)},${y(series[i].val).toFixed(1)}`;
    }
    const lastIdx = series.length - 1;
    const areaD = `${lineD} L ${x(lastIdx).toFixed(1)},${H - padB + 4} L ${x(0).toFixed(1)},${H - padB + 4} Z`;

    const nodes = series.map((d, i) => {
      const isLast = i === lastIdx;
      const cx = x(i);
      const cy = y(d.val);
      return `
        <g>
          ${isLast ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8" fill="rgba(220,247,43,0.55)"/>` : ''}
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${isLast ? 4 : 2.6}" fill="${d.over ? '#F25E21' : '#1A1D21'}" stroke="#FFFFFF" stroke-width="1.2">
            <title>${esc(d.label)}: ₹${d.val.toFixed(2)} L/day</title>
          </circle>
        </g>
      `;
    }).join('');

    return `
      <svg class="ribbon-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily PPV spend trajectory against plan">
        <defs>
          <linearGradient id="medora-ribbon-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3AA832" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#3AA832" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <line x1="${padL}" y1="${planY.toFixed(1)}" x2="${W - padR}" y2="${planY.toFixed(1)}" stroke="#A5ABB4" stroke-width="1" stroke-dasharray="3 4"/>
        <path d="${areaD}" fill="url(#medora-ribbon-area)"/>
        <path d="${lineD}" fill="none" stroke="#1A1D21" stroke-width="1.8" stroke-linecap="round"/>
        ${nodes}
      </svg>
    `;
  }

  // 5. 32-Spoke Radial Dot Dial (Traceability Coverage Vital Card)
  function renderRadialDotDial(pct, ariaLabel) {
    const size = 92, cx = 46, cy = 46, spokes = 28;
    const filledCount = Math.round((Math.max(0, Math.min(100, pct)) / 100) * spokes);
    const items = [];

    for (let i = 0; i < spokes; i += 1) {
      const angle = ((i / spokes) * 360 - 90) * (Math.PI / 180);
      const rOuter = 38;
      const rInner = 28;
      const x1 = cx + Math.cos(angle) * rInner;
      const y1 = cy + Math.sin(angle) * rInner;
      const x2 = cx + Math.cos(angle) * rOuter;
      const y2 = cy + Math.sin(angle) * rOuter;
      const active = i < filledCount;
      const stroke = active
        ? (i >= filledCount - 3 ? '#3AA832' : '#124E54')
        : '#DDE2E6';
      items.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`);
    }

    return `
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(ariaLabel || `${pct}% coverage`)}" style="flex-shrink:0">
        ${items.join('')}
        <circle cx="${cx}" cy="${cy}" r="18" fill="#FFFFFF"/>
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#1A1D21">${pct}%</text>
      </svg>
    `;
  }

  // 6. Mini Spline (Inventory Accuracy Vital Card)
  function renderMiniSpline(values, color = '#124E54', ariaLabel = 'Accuracy trend') {
    const vals = values && values.length ? values : [97.4, 97.9, 98.1, 97.8, 98.4, 98.5];
    const W = 128, H = 48;
    const min = Math.min(...vals) - 0.6;
    const max = Math.max(...vals) + 0.5;
    const step = W / (vals.length - 1);
    const pts = vals.map((v, i) => ({
      x: 4 + i * ((W - 8) / (vals.length - 1)),
      y: H - 8 - ((v - min) / (max - min || 1)) * (H - 16)
    }));
    let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i += 1) {
      const mx = (pts[i - 1].x + pts[i].x) / 2;
      d += ` C ${mx.toFixed(1)},${pts[i - 1].y.toFixed(1)} ${mx.toFixed(1)},${pts[i].y.toFixed(1)} ${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    return `
      <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="${esc(ariaLabel)}">
        <path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="4" fill="#DCF72B" stroke="#1A1D21" stroke-width="1.3"/>
      </svg>
    `;
  }

  // 7. Vertical Thermal Pill Gauge (QC / Blocked Stock Vital Card)
  function renderThermalPill(fillPct = 58, label = '4 lots') {
    const pct = Math.max(18, Math.min(92, fillPct));
    return `
      <div class="thermal-pill" role="img" aria-label="Blocked stock pressure ${esc(label)}">
        <div class="thermal-fill" style="height:${pct}%"></div>
        <div class="thermal-dot"></div>
      </div>
    `;
  }

  // 8. Industrial Cutaway Pump Focus Graphic (Zone 3 Spatial Focus Canvas)
  function renderPumpFocusGraphic() {
    return `
      <svg class="pump-focus-svg" viewBox="0 0 280 230" role="img" aria-label="Industrial centrifugal pump schematic SP5-1042">
        <defs>
          <radialGradient id="pump-halo" cx="50%" cy="48%" r="48%">
            <stop offset="0%" stop-color="#124E54" stop-opacity="0.16"/>
            <stop offset="55%" stop-color="#DCF72B" stop-opacity="0.12"/>
            <stop offset="100%" stop-color="#F4F5F6" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="pump-casing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2D333B"/>
            <stop offset="52%" stop-color="#1A1D21"/>
            <stop offset="100%" stop-color="#0F1215"/>
          </linearGradient>
          <linearGradient id="pump-motor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4A5462"/>
            <stop offset="50%" stop-color="#252A31"/>
            <stop offset="100%" stop-color="#181C20"/>
          </linearGradient>
        </defs>
        <!-- Soft ambient glow -->
        <circle cx="140" cy="116" r="102" fill="url(#pump-halo)"/>
        <!-- Floor shadow -->
        <ellipse cx="142" cy="196" rx="88" ry="11" fill="#1A1D21" opacity="0.10"/>
        <!-- Base skid plate -->
        <rect x="44" y="176" width="194" height="12" rx="6" fill="#2A3038"/>
        <rect x="64" y="164" width="22" height="14" rx="3" fill="#3B434E"/>
        <rect x="176" y="164" width="26" height="14" rx="3" fill="#3B434E"/>
        <!-- Motor body -->
        <rect x="132" y="76" width="96" height="90" rx="18" fill="url(#pump-motor)"/>
        <!-- Motor cooling fins -->
        <line x1="148" y1="84" x2="212" y2="84" stroke="#6B7482" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
        <line x1="148" y1="98" x2="212" y2="98" stroke="#6B7482" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
        <line x1="148" y1="112" x2="212" y2="112" stroke="#6B7482" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
        <line x1="148" y1="126" x2="212" y2="126" stroke="#6B7482" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
        <line x1="148" y1="140" x2="212" y2="140" stroke="#6B7482" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
        <line x1="148" y1="154" x2="212" y2="154" stroke="#6B7482" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
        <!-- Terminal box on motor -->
        <rect x="164" y="56" width="38" height="22" rx="6" fill="#1A1D21" stroke="#6B7482" stroke-width="1"/>
        <!-- Shaft coupling -->
        <rect x="112" y="106" width="24" height="30" rx="5" fill="#124E54"/>
        <line x1="124" y1="106" x2="124" y2="136" stroke="#DCF72B" stroke-width="2" stroke-dasharray="3 3"/>
        <!-- Discharge vertical flange -->
        <rect x="74" y="34" width="34" height="38" rx="6" fill="#232830"/>
        <rect x="66" y="28" width="50" height="10" rx="5" fill="#3B434E"/>
        <!-- Suction volute casing -->
        <circle cx="88" cy="121" r="50" fill="url(#pump-casing)" stroke="#3B434E" stroke-width="2"/>
        <circle cx="88" cy="121" r="35" fill="none" stroke="#124E54" stroke-width="3"/>
        <circle cx="88" cy="121" r="24" fill="#124E54" opacity="0.35"/>
        <!-- Impeller vanes inside cutaway -->
        <g stroke="#DCF72B" stroke-width="2.2" stroke-linecap="round">
          <path d="M88 121 C88 108 98 102 108 103"/>
          <path d="M88 121 C100 121 106 131 104 141"/>
          <path d="M88 121 C88 134 78 140 68 139"/>
          <path d="M88 121 C76 121 70 111 72 101"/>
        </g>
        <circle cx="88" cy="121" r="8" fill="#DCF72B"/>
        <circle cx="88" cy="121" r="3.2" fill="#16181C"/>
        <!-- Suction port flange -->
        <rect x="24" y="106" width="18" height="30" rx="5" fill="#3B434E"/>
        <!-- Sensor callout dots -->
        <circle cx="92" cy="36" r="4" fill="#DCF72B" stroke="#16181C" stroke-width="1.5"/>
        <circle cx="124" cy="108" r="4" fill="#3AA832" stroke="#FFFFFF" stroke-width="1.5"/>
        <circle cx="183" cy="67" r="4" fill="#E55A73" stroke="#FFFFFF" stroke-width="1.5"/>
      </svg>
    `;
  }

  // Helper: rounded top-only SVG rectangle path
  function topRoundedBarPath(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h);
    if (h <= 0) return '';
    return `M ${x.toFixed(1)},${(y + h).toFixed(1)} L ${x.toFixed(1)},${(y + rad).toFixed(1)} Q ${x.toFixed(1)},${y.toFixed(1)} ${(x + rad).toFixed(1)},${y.toFixed(1)} L ${(x + w - rad).toFixed(1)},${y.toFixed(1)} Q ${(x + w).toFixed(1)},${y.toFixed(1)} ${(x + w).toFixed(1)},${(y + rad).toFixed(1)} L ${(x + w).toFixed(1)},${(y + h).toFixed(1)} Z`;
  }

  // 9. PPV Bar Chart (Medora Palette)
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
      <line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${W - padR}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? '#A5ABB4' : '#E3E7EC'}" stroke-width="1"/>
      <text x="${padL - 10}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#7B828D" font-weight="400">${v}</text>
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
          <path d="${topRoundedBarPath(bx, by, barW, bh, 12)}" fill="${fill}">
            <title>${esc(d.label)}: ₹${d.val.toFixed(2)} L ${d.over ? '(above plan)' : '(below plan)'}</title>
          </path>
          <text x="${cx.toFixed(1)}" y="${(by + (d.over ? 20 : 18)).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#FFFFFF">${esc(labelTxt)}</text>
          <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" font-weight="400" fill="#7B828D">${esc(d.label)}</text>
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
              <stop offset="0%" stop-color="#3AA832"/>
              <stop offset="100%" stop-color="#124E54"/>
            </linearGradient>
            <linearGradient id="sb-ppv-orange" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#F25E21"/>
              <stop offset="100%" stop-color="#E55A73"/>
            </linearGradient>
          </defs>
          <text x="${padL}" y="14" font-size="11" fill="#7B828D" font-weight="400">₹ lakh per day</text>
          ${gridLines}
          ${bars}
          <line x1="${padL}" y1="${planY.toFixed(1)}" x2="${dashEndX.toFixed(1)}" y2="${planY.toFixed(1)}" stroke="#1A1D21" stroke-width="1.2" stroke-dasharray="4 4"/>
          <circle cx="${dashEndX.toFixed(1)}" cy="${planY.toFixed(1)}" r="2.5" fill="#1A1D21"/>
        </svg>
      </div>
    `;
  }

  // 10. Donut Chart (130x130px Medora style)
  function renderDonut(segments, centerMain, centerSub, ariaLabel) {
    const size = 130, cx = 65, cy = 65, r = 52, sw = 15;
    const circ = 2 * Math.PI * r;
    const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
    let offset = 0;

    const arcs = segments.map((seg) => {
      const len = (seg.value / total) * circ;
      const gap = segments.length > 1 ? 2.8 : 0;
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
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ECEEF0" stroke-width="${sw}"/>
          ${arcs}
          <text x="${cx}" y="${cy - (isNumberBig ? 1 : 2)}" text-anchor="middle" font-size="${mainSize}" font-weight="${isNumberBig ? 700 : 600}" fill="#1A1D21">${esc(centerMain)}</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11.5" font-weight="400" fill="#7B828D">${esc(centerSub)}</text>
        </svg>
      </div>
    `;
  }

  // 11. Clean 64x64 Health Ring
  function renderRing(pct, color, ariaLabel) {
    const clamped = Math.max(0, Math.min(100, pct));
    const size = 64, cx = 32, cy = 32, r = 26, sw = 6;
    const circ = 2 * Math.PI * r;
    const filled = (clamped / 100) * circ;

    return `
      <div class="ring-box">
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(ariaLabel)}">
          <title>${esc(ariaLabel)}</title>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E3E7EC" stroke-width="${sw}"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"
            stroke-dasharray="${filled.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>
          <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12" font-weight="600" fill="#1A1D21">${pct}%</text>
        </svg>
      </div>
    `;
  }

  // 12. Production WIP Area Line Chart (Medora Teal/Green)
  function renderAreaChart(series, unitLabel, ariaLabel) {
    const W = 516, H = 192;
    const padL = 44, padR = 32, padT = 32, padB = 34;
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
      <line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${W - padR}" y2="${y(v).toFixed(1)}" stroke="#E3E7EC" stroke-width="1"/>
      <text x="${padL - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#7B828D">${v}</text>
    `).join('');

    const dots = series.map((d, i) => {
      const cx = x(i), cy = y(d.val);
      const isLast = i === series.length - 1;
      const xLabel = d.sub ? `${d.label} · ${d.sub}` : d.label;
      return `
        <g class="chart-bar-g">
          ${isLast ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8" fill="rgba(220,247,43,0.5)"/>` : ''}
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4" fill="${isLast ? '#DCF72B' : '#FFFFFF'}" stroke="#1A1D21" stroke-width="1.8">
            <title>${esc(d.label)}: ₹${d.val.toFixed(1)} L (${esc(d.sub || '')})</title>
          </circle>
          <text x="${(i === 0 ? cx + 6 : cx).toFixed(1)}" y="${(cy - 12).toFixed(1)}" text-anchor="${i === 0 ? 'start' : 'middle'}" font-size="11.5" font-weight="${isLast ? 700 : 600}" fill="#1A1D21">${d.val.toFixed(1)}</text>
          <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="#7B828D">${esc(xLabel)}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="chart-wrap">
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ariaLabel)}">
          <title>${esc(ariaLabel)}</title>
          <defs>
            <linearGradient id="sb-wip-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3AA832" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#124E54" stop-opacity="0.02"/>
            </linearGradient>
          </defs>
          <text x="${padL}" y="14" font-size="11" fill="#7B828D">${esc(unitLabel)}</text>
          ${grid}
          <path d="${areaD}" fill="url(#sb-wip-area)"/>
          <path d="${lineD}" fill="none" stroke="#124E54" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
          ${dots}
        </svg>
      </div>
    `;
  }

  // 13. Capsule Bar Chart with Hatched Historical Bars (Quality & Procurement)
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
      <line x1="${padL}" y1="${y(v).toFixed(1)}" x2="${W - padR}" y2="${y(v).toFixed(1)}" stroke="#E3E7EC" stroke-width="1"/>
      <text x="${padL - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#7B828D">${v}</text>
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
        const pillW = Math.max(42, txt.length * 7.2 + 16);
        const pillH = 20;
        const pillX = Math.min(W - padR - pillW, Math.max(padL, cx - pillW / 2));
        const pillY = Math.max(4, by - pillH - 12);
        topLabel = `
          <rect x="${pillX.toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW.toFixed(1)}" height="${pillH}" rx="10" fill="#DCF72B"/>
          <text x="${(pillX + pillW / 2).toFixed(1)}" y="${(pillY + 13.5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="600" fill="#1A1D21">${esc(txt)}</text>
          <circle cx="${cx.toFixed(1)}" cy="${(by - 5).toFixed(1)}" r="2.5" fill="#1A1D21"/>
        `;
      }

      return `
        <g class="chart-bar-g">
          <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${rx}" fill="${fill}">
            <title>${esc(d.label)}: ${d.val}${esc(suffix)}</title>
          </rect>
          ${topLabel}
          <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" font-weight="${d.highlight ? 600 : 400}" fill="${d.highlight ? '#1A1D21' : '#7B828D'}">${esc(d.label)}</text>
        </g>
      `;
    }).join('');

    return `
      <div class="chart-wrap">
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(options.ariaLabel || 'Bar chart')}">
          <title>${esc(options.ariaLabel || 'Bar chart')}</title>
          <defs>
            <linearGradient id="sb-cap-teal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3AA832"/>
              <stop offset="100%" stop-color="#124E54"/>
            </linearGradient>
            <pattern id="sb-cap-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
              <rect width="7" height="7" fill="#ECEEF0"/>
              <line x1="0" y1="0" x2="0" y2="7" stroke="#CBD2D9" stroke-width="2"/>
            </pattern>
          </defs>
          ${grid}
          ${bars}
        </svg>
      </div>
    `;
  }

  // 14. Horizontal Stacked Pill Bar with Optional Inline Legend
  function renderStackedBar(segments, options = {}) {
    const items = (segments || []).filter((s) => Number(s.value) > 0);
    const total = items.reduce((acc, s) => acc + Number(s.value), 0) || 1;
    const showLegend = options.showLegend !== false;
    const ariaLabel = options.ariaLabel || 'Breakdown stacked bar';

    const segsHtml = items.map((s) => {
      const pct = Math.max(4, (Number(s.value) / total) * 100);
      const disp = s.display !== undefined ? s.display : s.value;
      return `<span class="viz-stacked-seg" style="flex:${Number(s.value)} 0 0;background:${s.color}" title="${esc(s.label)}: ${esc(disp)} (${Math.round((Number(s.value) / total) * 100)}%)"></span>`;
    }).join('');

    const legendHtml = showLegend ? `
      <div class="viz-stacked-legend">
        ${items.map((s) => {
          const disp = s.display !== undefined ? s.display : s.value;
          return `<span class="viz-legend-item"><span class="viz-legend-dot" style="background:${s.color}"></span>${esc(s.label)} <strong class="num">${esc(disp)}</strong></span>`;
        }).join('')}
      </div>
    ` : '';

    return `
      <div class="viz-stacked" role="img" aria-label="${esc(ariaLabel)}">
        <div class="viz-stacked-track">${segsHtml}</div>
        ${legendHtml}
      </div>
    `;
  }

  // 15. Compact Mini Spark Area Chart (for KPI stat cards)
  function renderMiniSparkArea(values, options = {}) {
    const raw = (values && values.length ? values : [2, 3, 3, 4, 4, 5]);
    const data = raw.map((d, i) => (typeof d === 'number'
      ? { label: `P${i + 1}`, val: d }
      : { label: d.label || `P${i + 1}`, val: Number(d.val) || 0 }));
    const W = 180, H = 44;
    const padL = 6, padR = 8, padT = 8, padB = 8;
    const nums = data.map((d) => d.val);
    const minV = Math.min(...nums);
    const maxV = Math.max(...nums);
    const span = Math.max(1, maxV - minV);
    const lo = minV - span * 0.2;
    const hi = maxV + span * 0.2;
    const x = (i) => padL + (data.length > 1 ? (i / (data.length - 1)) * (W - padL - padR) : (W - padL - padR) / 2);
    const y = (v) => padT + (H - padT - padB) - ((v - lo) / (hi - lo || 1)) * (H - padT - padB);
    const color = options.color || '#3AA832';
    const gradId = options.gradId || 'sb-mini-spark-grad';
    const suffix = options.suffix || '';

    let lineD = `M ${x(0).toFixed(1)},${y(data[0].val).toFixed(1)}`;
    for (let i = 1; i < data.length; i += 1) {
      const mx = (x(i - 1) + x(i)) / 2;
      lineD += ` C ${mx.toFixed(1)},${y(data[i - 1].val).toFixed(1)} ${mx.toFixed(1)},${y(data[i].val).toFixed(1)} ${x(i).toFixed(1)},${y(data[i].val).toFixed(1)}`;
    }
    const lastIdx = data.length - 1;
    const areaD = `${lineD} L ${x(lastIdx).toFixed(1)},${(H - padB + 4).toFixed(1)} L ${x(0).toFixed(1)},${(H - padB + 4).toFixed(1)} Z`;

    const dots = data.map((d, i) => {
      const cx = x(i), cy = y(d.val);
      const isLast = i === lastIdx;
      return isLast
        ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.5" fill="rgba(220,247,43,0.55)"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.6" fill="#DCF72B" stroke="#16181C" stroke-width="1.4"><title>${esc(d.label)}: ${d.val}${esc(suffix)}</title></circle>`
        : `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.2" fill="#FFFFFF" stroke="${color}" stroke-width="1.3"><title>${esc(d.label)}: ${d.val}${esc(suffix)}</title></circle>`;
    }).join('');

    const labels = data.length >= 2
      ? `<text x="${padL}" y="${H - 1}" font-size="8.5" fill="#7B828D">${esc(data[0].label)}</text><text x="${W - padR}" y="${H - 1}" text-anchor="end" font-size="8.5" font-weight="600" fill="#1A1D21">${esc(data[lastIdx].label)}</text>`
      : '';

    return `
      <svg class="viz-mini-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(options.ariaLabel || 'Trend sparkline')}">
        <defs>
          <linearGradient id="${esc(gradId)}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.26"/>
            <stop offset="100%" stop-color="${color}" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <path d="${areaD}" fill="url(#${esc(gradId)})"/>
        <path d="${lineD}" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round"/>
        ${dots}
        ${labels}
      </svg>
    `;
  }

  // 16. Compact Vertical Pill Bars with Background Tracks (for KPI stat cards)
  function renderMiniPillBars(items, options = {}) {
    const list = items && items.length ? items : [];
    const W = 180, H = 44;
    const padT = 3, padB = 12, padX = 4;
    const chartH = H - padT - padB;
    const maxV = options.max || Math.max(1, ...list.map((d) => Number(d.val) || 0)) * 1.15;
    const slotW = (W - padX * 2) / (list.length || 1);
    const barW = Math.min(18, Math.max(8, slotW * 0.56));
    const unit = options.unit || '';
    const baseColor = options.color || '#124E54';
    const hiColor = options.highlightColor || '#DCF72B';

    const bars = list.map((d, i) => {
      const val = Math.max(0, Number(d.val) || 0);
      const x = padX + i * slotW + (slotW - barW) / 2;
      const cx = x + barW / 2;
      const fh = Math.max(4, (val / maxV) * chartH);
      const fy = padT + chartH - fh;
      const fill = d.color || (d.highlight ? hiColor : baseColor);
      return `
        <g>
          <title>${esc(d.label)}: ${val}${esc(unit)}</title>
          <rect x="${x.toFixed(1)}" y="${padT}" width="${barW.toFixed(1)}" height="${chartH}" rx="4" fill="#ECEEF0"/>
          <rect x="${x.toFixed(1)}" y="${fy.toFixed(1)}" width="${barW.toFixed(1)}" height="${fh.toFixed(1)}" rx="4" fill="${fill}"/>
          <text x="${cx.toFixed(1)}" y="${H - 1}" text-anchor="middle" font-size="8.2" font-weight="${d.highlight ? 700 : 400}" fill="${d.highlight ? '#1A1D21' : '#7B828D'}">${esc(d.label)}</text>
        </g>
      `;
    }).join('');

    return `
      <svg class="viz-mini-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(options.ariaLabel || 'Bar chart')}">
        ${bars}
      </svg>
    `;
  }

  // 17. Threshold Gauge Bar (e.g. PO Value vs CEO Approval Limit)
  function renderThresholdBar(current, limit, options = {}) {
    const W = 180, H = 36;
    const padX = 2;
    const trackW = W - padX * 2;
    const maxV = options.max || Math.max(limit * 1.4, current * 1.15, 1);
    const curVal = Math.max(0, Number(current) || 0);
    const limVal = Math.max(0.1, Number(limit) || 1);
    const unit = options.unit || '';
    const prefix = options.prefix || '';
    const limX = padX + Math.min(1, limVal / maxV) * trackW;
    const curW = Math.min(trackW, (curVal / maxV) * trackW);
    const over = curVal > limVal;
    const baseW = over ? Math.min(curW, limX - padX) : curW;
    const overW = over ? Math.max(0, curW - (limX - padX)) : 0;

    return `
      <svg class="viz-mini-svg" style="height:36px" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(options.ariaLabel || `${prefix}${curVal}${unit} vs limit ${prefix}${limVal}${unit}`)}">
        <rect x="${padX}" y="9" width="${trackW}" height="10" rx="5" fill="#ECEEF0"/>
        ${baseW > 0 ? `<rect x="${padX}" y="9" width="${baseW.toFixed(1)}" height="10" rx="5" fill="${over ? '#124E54' : '#3AA832'}"/>` : ''}
        ${overW > 0 ? `<rect x="${limX.toFixed(1)}" y="9" width="${overW.toFixed(1)}" height="10" rx="4" fill="#E69A32"/>` : ''}
        <line x1="${limX.toFixed(1)}" y1="4" x2="${limX.toFixed(1)}" y2="23" stroke="#1A1D21" stroke-width="1.6" stroke-dasharray="2.5 2"/>
        <text x="${padX}" y="33" font-size="9" font-weight="600" fill="${over ? '#9C5A08' : '#1E6D23'}">${esc(prefix)}${curVal.toFixed(2)} ${esc(unit)}</text>
        <text x="${limX.toFixed(1)}" y="33" text-anchor="middle" font-size="8.5" fill="#7B828D">Cap ${esc(prefix)}${limVal.toFixed(1)}${esc(unit)}</text>
      </svg>
    `;
  }

  // 18. SLA Hand-Over Comparison Bar (target dashed marker)
  function renderSlaCompareBar(days, targetDays = 5, maxDays = 10, tone = 'green') {
    const val = Math.max(0, Number(days) || 0);
    const pct = Math.min(100, Math.round((val / maxDays) * 100));
    const targetPct = Math.min(96, Math.round((targetDays / maxDays) * 100));
    const fillCls = tone === 'red' ? 'fill-red' : tone === 'amber' ? 'fill-amber' : 'fill-green';
    return `
      <div class="sla-bar-wrap" role="img" aria-label="${val} days compared to ${targetDays}-day target">
        <div class="sla-bar-fill ${fillCls}" style="width:${pct}%"></div>
        <span class="sla-bar-target" style="left:${targetPct}%" title="Target: ${targetDays} days"></span>
      </div>
    `;
  }

  // 19. Goal Progress Bar (e.g. On-Time % vs Target %)
  function renderGoalBar(pct, targetPct = 85, options = {}) {
    const W = 180, H = 36;
    const padX = 2;
    const trackW = W - padX * 2;
    const val = Math.max(0, Math.min(100, Number(pct) || 0));
    const target = Math.max(10, Math.min(100, Number(targetPct) || 85));
    const fillW = (val / 100) * trackW;
    const targetX = padX + (target / 100) * trackW;
    const fillColor = val >= target ? '#3AA832' : val >= 55 ? '#E69A32' : '#D63649';
    const textColor = val >= target ? '#1E6D23' : val >= 55 ? '#9C5A08' : '#D63649';

    return `
      <svg class="viz-mini-svg" style="height:36px" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(options.ariaLabel || `${val}% actual vs ${target}% target`)}">
        <rect x="${padX}" y="9" width="${trackW}" height="10" rx="5" fill="#ECEEF0"/>
        ${fillW > 0 ? `<rect x="${padX}" y="9" width="${fillW.toFixed(1)}" height="10" rx="5" fill="${fillColor}"/>` : ''}
        <line x1="${targetX.toFixed(1)}" y1="4" x2="${targetX.toFixed(1)}" y2="23" stroke="#1A1D21" stroke-width="1.5" stroke-dasharray="2.5 2"/>
        <text x="${padX}" y="33" font-size="9" font-weight="600" fill="${textColor}">${val}% actual</text>
        <text x="${Math.min(W - padX, targetX + 12).toFixed(1)}" y="33" text-anchor="end" font-size="8.5" fill="#7B828D">Goal ${target}%</text>
      </svg>
    `;
  }

  window.SB.charts = {
    renderDotNum,
    renderDotHistogram,
    renderSolarWaveform,
    renderTrajectoryRibbonPlot,
    renderRadialDotDial,
    renderMiniSpline,
    renderThermalPill,
    renderPumpFocusGraphic,
    renderPPVBarChart,
    renderDonut,
    renderRing,
    renderAreaChart,
    renderSimpleBarChart,
    renderStackedBar,
    renderMiniSparkArea,
    renderMiniPillBars,
    renderThresholdBar,
    renderSlaCompareBar,
    renderGoalBar
  };
})();
