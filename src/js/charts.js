/* Лёгкие SVG-графики для кабинета руководителя: тонкие метки, волосяная сетка, подсказки при наведении. */
(function () {
  'use strict';
  const OM = (window.OM = window.OM || {});

  const GRID = '#E4E6E9';
  const AXIS = '#717171';
  const SURFACE = '#F3F4F6';
  // Последовательная шкала одного оттенка: от светлого к тёмному
  const RAMP = ['#E6E8EB', '#D4EEA0', '#A8D84E', '#76B41F', '#4F8A00'];

  const k = (n) => (Math.abs(n) >= 1000 ? (n / 1000).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' тыс.' : String(n));
  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const m = v / p;
    const step = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
    return step * p;
  }
  // Столбец со скруглённым верхом и прямым основанием
  function colPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h);
    if (h <= 0) return '';
    return `M${x} ${y + h} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h} Z`;
  }

  const charts = {
    RAMP,
    bars(o) {
      const W = 640, H = o.h || 230;
      const L = 56, R = 12, T = 22, B = 30;
      const pw = W - L - R, ph = H - T - B;
      const data = o.data;
      const max = niceMax(Math.max.apply(null, data.map((d) => d[1]).concat(o.ref || 0)) * 1.08);
      const band = pw / data.length;
      const bw = Math.min(24, band * 0.56);
      const y = (v) => T + ph - (v / max) * ph;
      const fmt = o.fmt || OM.fmt;
      let s = '';
      [0, 0.5, 1].forEach((f) => {
        const v = max * f;
        s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${GRID}" stroke-width="1"/>`;
        s += `<text x="${L - 10}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="${AXIS}" class="tnum">${o.tick ? o.tick(v) : k(v)}</text>`;
      });
      if (o.ref) {
        s += `<line x1="${L}" x2="${W - R}" y1="${y(o.ref)}" y2="${y(o.ref)}" stroke="#222" stroke-width="1" opacity=".55"/>`;
        s += `<text x="${L + 6}" y="${y(o.ref) - 6}" font-size="12" fill="#333">${o.refLabel || ''}</text>`;
      }
      const maxI = data.reduce((a, d, i) => (d[1] > data[a][1] ? i : a), 0);
      data.forEach((d, i) => {
        const cx = L + band * i + band / 2;
        const top = y(d[1]);
        const last = i === data.length - 1;
        const fill = o.highlightLast && !last ? (o.mute || '#B9DC7A') : (o.color || '#5E9E00');
        s += `<path d="${colPath(cx - bw / 2, top, bw, T + ph - top, 4)}" fill="${fill}"/>`;
        if (last || i === maxI) s += `<text x="${cx}" y="${top - 7}" text-anchor="middle" font-size="12" font-weight="500" fill="#222" class="tnum">${fmt(d[1])}</text>`;
        s += `<text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="12" fill="${AXIS}">${d[0]}</text>`;
        s += `<rect x="${cx - band / 2}" y="${T}" width="${band}" height="${ph}" fill="transparent" tabindex="0" data-tip="<b>${d[0]}</b><br>${fmt(d[1])}${o.unit ? ' ' + o.unit : ''}"/>`;
      });
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${OM.esc(o.label || '')}">${s}</svg>`;
    },

    line(o) {
      const W = 640, H = o.h || 210;
      const L = 44, R = 64, T = 20, B = 30;
      const pw = W - L - R, ph = H - T - B;
      const data = o.data;
      const max = o.yMax || niceMax(Math.max.apply(null, data.map((d) => d[1])));
      const x = (i) => L + (pw * i) / (data.length - 1);
      const y = (v) => T + ph - (v / max) * ph;
      const color = o.color || '#2F6FAF';
      let s = '';
      [0, 0.5, 1].forEach((f) => {
        const v = max * f;
        s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${GRID}"/>`;
        s += `<text x="${L - 10}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="${AXIS}" class="tnum">${o.tick ? o.tick(v) : v}</text>`;
      });
      if (o.target != null) {
        s += `<line x1="${L}" x2="${W - R}" y1="${y(o.target)}" y2="${y(o.target)}" stroke="#222" opacity=".55"/>`;
        s += `<text x="${W - R + 6}" y="${y(o.target) + 4}" font-size="12" fill="#333">${o.targetLabel || ''}</text>`;
      }
      const pts = data.map((d, i) => `${x(i)},${y(d[1])}`).join(' ');
      s += `<polygon points="${x(0)},${y(0)} ${pts} ${x(data.length - 1)},${y(0)}" fill="${color}" opacity=".1"/>`;
      s += `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      data.forEach((d, i) => {
        if (o.xEvery && i % o.xEvery && i !== data.length - 1) return;
        s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="${AXIS}">${d[0]}</text>`;
      });
      const li = data.length - 1;
      s += `<circle cx="${x(li)}" cy="${y(data[li][1])}" r="5" fill="${color}" stroke="${SURFACE}" stroke-width="2"/>`;
      s += `<text x="${x(li) + 10}" y="${y(data[li][1]) + 4}" font-size="13" font-weight="500" fill="#222">${o.fmt ? o.fmt(data[li][1]) : data[li][1]}</text>`;
      const step = pw / (data.length - 1);
      data.forEach((d, i) => {
        s += `<rect x="${x(i) - step / 2}" y="${T}" width="${step}" height="${ph}" fill="transparent" tabindex="0" data-tip="<b>${d[0]}</b><br>${o.fmt ? o.fmt(d[1]) : d[1]}"/>`;
      });
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${OM.esc(o.label || '')}">${s}</svg>`;
    },

    donut(o) {
      const size = 168, r = 64, sw = 24, C = 2 * Math.PI * r;
      const total = o.data.reduce((a, d) => a + d.value, 0) || 1;
      const gap = 3;
      let acc = 0, s = '';
      o.data.forEach((d) => {
        const len = (d.value / total) * C;
        s += `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${d.color}" stroke-width="${sw}" stroke-dasharray="${Math.max(0, len - gap)} ${C - Math.max(0, len - gap)}" stroke-dashoffset="${-acc}" transform="rotate(-90 ${size / 2} ${size / 2})" data-tip="<b>${d.label}</b><br>${d.value}%" tabindex="0"/>`;
        acc += len;
      });
      s += `<text x="${size / 2}" y="${size / 2 - 2}" text-anchor="middle" font-size="26" font-weight="500" fill="#222">${o.center || ''}</text>`;
      s += `<text x="${size / 2}" y="${size / 2 + 18}" text-anchor="middle" font-size="12" fill="${AXIS}">${o.centerLabel || ''}</text>`;
      return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="${OM.esc(o.label || '')}">${s}</svg>`;
    },

    heat(rows, cols, opt) {
      opt = opt || {};
      const tpl = `minmax(96px, 1.4fr) repeat(${cols.length}, minmax(10px, 1fr))`;
      let h = `<div class="heat" style="grid-template-columns:${tpl}"><div></div>` + cols.map((c, i) => `<div class="heat-head${i === cols.length - 1 ? ' end' : ''}">${c}</div>`).join('');
      rows.forEach((r) => {
        h += `<div class="heat-name">${r.head}</div>`;
        r.values.forEach((v, i) => {
          h += `<div class="heat-cell" style="background:${RAMP[Math.min(4, v)]}" data-tip="<b>${OM.esc(r.name)}</b> · ${cols[i]}<br>${v ? v + ' ' + OM.plural(v, ['признание', 'признания', 'признаний']) : 'нет признания'}" tabindex="0"></div>`;
        });
      });
      h += '</div>';
      h += `<div class="legend mt-12"><span>Меньше</span>${RAMP.map((c) => `<i style="background:${c};width:16px;height:12px"></i>`).join('')}<span>Больше</span></div>`;
      return h;
    },

    table(head, rows) {
      return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${head.map((x, i) => `<th${i ? ' class="num"' : ''}>${x}</th>`).join('')}</tr></thead><tbody>${rows
        .map((r) => `<tr>${r.map((c, i) => `<td${i ? ' class="num"' : ''}>${c}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`;
    },
  };
  OM.charts = charts;
})();
