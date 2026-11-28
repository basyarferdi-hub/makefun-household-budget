// charts.js — Hearth & Ledger's charts, drawn as SVG by hand.
//
// No chart library: each function takes plain data and returns an SVG
// string. The donut shows where the money went, compareBars puts each
// category's plan beside what it actually spent, and cashflowChart
// draws six months of money in and money out as paired columns.

import { fmtShort } from './format.js';

// Donut of spending shares. slices: [{label, value, color}]. The hole
// carries the total, written by the caller as centerLabel lines.
export function donutChart(slices, centerTop, centerBottom) {
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const cx = 110;
  const cy = 110;
  const rOuter = 104;
  const rInner = 68;
  let angle = -Math.PI / 2;
  const parts = [];
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    const end = angle + sweep;
    if (sweep > 0.01) {
      const large = sweep > Math.PI ? 1 : 0;
      const x1 = cx + rOuter * Math.cos(angle);
      const y1 = cy + rOuter * Math.sin(angle);
      const x2 = cx + rOuter * Math.cos(end);
      const y2 = cy + rOuter * Math.sin(end);
      const x3 = cx + rInner * Math.cos(end);
      const y3 = cy + rInner * Math.sin(end);
      const x4 = cx + rInner * Math.cos(angle);
      const y4 = cy + rInner * Math.sin(angle);
      parts.push(
        `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} ` +
          `L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" ` +
          `fill="${slice.color}"><title>${slice.label}: ${fmtShort(slice.value)}</title></path>`,
      );
    }
    angle = end;
  }
  return (
    `<svg viewBox="0 0 220 220" class="chart donut" role="img" aria-label="Spending by category">` +
    parts.join('') +
    `<text x="110" y="104" class="donut-top">${centerTop}</text>` +
    `<text x="110" y="128" class="donut-bottom">${centerBottom}</text></svg>`
  );
}

// Horizontal bars, plan against actual, one pair per category.
// rows: [{name, budget, spent, color}]. The spent bar turns the alarm
// colour when it runs past the plan bar's end.
export function compareBars(rows) {
  const width = 640;
  const rowH = 44;
  const barH = 13;
  const labelW = 148;
  const valueW = 86;
  const plotW = width - labelW - valueW;
  const max = Math.max(...rows.map((r) => Math.max(r.budget, r.spent))) || 1;
  const height = rows.length * rowH + 8;
  const parts = [`<svg viewBox="0 0 ${width} ${height}" class="chart compare" role="img" aria-label="Budget against spending by category">`];
  rows.forEach((row, i) => {
    const y = i * rowH + 6;
    const budgetW = Math.max(2, (row.budget / max) * plotW);
    const spentW = Math.max(2, (row.spent / max) * plotW);
    const over = row.spent > row.budget;
    parts.push(
      `<text x="0" y="${y + barH}" class="bar-label">${row.name}</text>` +
        `<rect x="${labelW}" y="${y}" width="${budgetW.toFixed(1)}" height="${barH}" rx="3" class="bar-plan"></rect>` +
        `<rect x="${labelW}" y="${y + barH + 4}" width="${spentW.toFixed(1)}" height="${barH}" rx="3" fill="${over ? '#b3372a' : row.color}"></rect>` +
        `<text x="${labelW + Math.max(budgetW, spentW) + 8}" y="${y + barH + 4}" class="bar-value">${fmtShort(row.spent)}</text>`,
    );
  });
  parts.push('</svg>');
  return parts.join('');
}

// Six months of cash flow: two columns per month, money in (olive) and
// money out (terracotta), with the month's saved amount under its name.
export function cashflowChart(months) {
  const width = 640;
  const height = 250;
  const base = 208;
  const top = 18;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent))) || 1;
  const groupW = width / months.length;
  const colW = 26;
  const scale = (v) => (v / max) * (base - top);
  const parts = [`<svg viewBox="0 0 ${width} ${height}" class="chart cashflow" role="img" aria-label="Income and spending over six months">`];
  parts.push(`<line x1="0" y1="${base}" x2="${width}" y2="${base}" class="axis-line"></line>`);
  months.forEach((m, i) => {
    const gx = i * groupW + groupW / 2;
    const inH = scale(m.income);
    const outH = scale(m.spent);
    parts.push(
      `<rect x="${(gx - colW - 3).toFixed(1)}" y="${(base - inH).toFixed(1)}" width="${colW}" height="${inH.toFixed(1)}" rx="3" class="col-in"><title>${m.month} in: ${fmtShort(m.income)}</title></rect>` +
        `<rect x="${(gx + 3).toFixed(1)}" y="${(base - outH).toFixed(1)}" width="${colW}" height="${outH.toFixed(1)}" rx="3" class="col-out"><title>${m.month} out: ${fmtShort(m.spent)}</title></rect>` +
        `<text x="${gx}" y="${base + 18}" class="axis-label">${m.month}</text>` +
        `<text x="${gx}" y="${base + 36}" class="axis-saved">+${fmtShort(m.income - m.spent)}</text>`,
    );
  });
  parts.push('</svg>');
  return parts.join('');
}
