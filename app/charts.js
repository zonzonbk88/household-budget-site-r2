// charts.js — small canvas charts, no dependencies, no network.
// Every chart reads its data from the caller and draws with plain 2D canvas,
// scaled for high-DPI screens.

function setup(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const h = heightCss;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.height = h + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

const FONT = '13px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const FONT_SM = '11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

// Donut: [{label, value, color}] — centre shows the total.
export function donut(canvas, slices, totalLabel) {
  const { ctx, w, h } = setup(canvas, 220);
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 14, inner = r * 0.62;
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) {
    ctx.fillStyle = '#5b6b62'; ctx.font = FONT; ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let a = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    a += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#22302a'; ctx.font = '700 20px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.fillStyle = '#5b6b62'; ctx.font = FONT_SM;
  ctx.fillText(totalLabel, cx, cy + 16);
}

// Vertical bars: [{label, value}] with a dashed target line.
export function bars(canvas, items, target, targetLabel) {
  const { ctx, w, h } = setup(canvas, 200);
  const padL = 8, padR = 8, padT = 18, padB = 26;
  const max = Math.max(target || 0, ...items.map((i) => i.value)) * 1.08;
  const bw = (w - padL - padR) / items.length;
  const barW = Math.min(44, bw * 0.55);
  const base = h - padB;
  items.forEach((item, i) => {
    const x = padL + i * bw + (bw - barW) / 2;
    const bh = ((h - padT - padB) * item.value) / max;
    const highlight = i === items.length - 1;
    ctx.fillStyle = highlight ? '#c05f2c' : '#1d5c43';
    ctx.beginPath();
    ctx.roundRect(x, base - bh, barW, bh, [4, 4, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#22302a'; ctx.font = '700 12px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('$' + Math.round(item.value).toLocaleString('en-US'), x + barW / 2, base - bh - 5);
    ctx.fillStyle = '#5b6b62'; ctx.font = FONT_SM;
    ctx.fillText(item.label, x + barW / 2, h - 8);
  });
  if (target) {
    const y = base - ((h - padT - padB) * target) / max;
    ctx.strokeStyle = '#b3261e'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#b3261e'; ctx.font = FONT_SM; ctx.textAlign = 'right';
    ctx.fillText(targetLabel + ' $' + target.toLocaleString('en-US'), w - padR, y - 4);
  }
}

// Thin sparkline for the trend card.
export function spark(canvas, values, color) {
  const { ctx, w, h } = setup(canvas, 54);
  if (values.length < 2) return;
  const min = Math.min(...values) * 0.92, max = Math.max(...values) * 1.03;
  const px = (i) => (i / (values.length - 1)) * (w - 8) + 4;
  const py = (v) => h - 6 - ((v - min) / (max - min)) * (h - 12);
  ctx.strokeStyle = color || '#1d5c43'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.beginPath();
  values.forEach((v, i) => (i === 0 ? ctx.moveTo(px(i), py(v)) : ctx.lineTo(px(i), py(v))));
  ctx.stroke();
  ctx.fillStyle = color || '#1d5c43';
  values.forEach((v, i) => { ctx.beginPath(); ctx.arc(px(i), py(v), 3, 0, Math.PI * 2); ctx.fill(); });
}
