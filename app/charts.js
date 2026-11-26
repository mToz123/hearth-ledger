// Charts — hand-rolled canvas, no library. Every chart draws from plain data
// arrays and scales itself to its canvas (with devicePixelRatio for sharpness).

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const widthCss = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  canvas.style.height = heightCss + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, widthCss, heightCss);
  return { ctx, w: widthCss, h: heightCss };
}

function niceMax(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v || 1)));
  return Math.ceil(v / p) * p;
}

// Donut: [{label, value, color}]. Draws slices + a centre total.
export function drawDonut(canvas, slices, centerLabel, centerValue) {
  const { ctx, w, h } = setupCanvas(canvas, 260);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - 14;
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) {
    ctx.fillStyle = '#6b7280';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  // Inner hole + centre text.
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'center';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(centerValue, cx, cy - 2);
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(centerLabel, cx, cy + 18);
}

// Grouped bars: months [{month, income, spending}].
export function drawBars(canvas, months) {
  const { ctx, w, h } = setupCanvas(canvas, 260);
  const padL = 52;
  const padB = 26;
  const padT = 14;
  const max = niceMax(Math.max(...months.map((m) => Math.max(m.income, m.spending))));
  const plotW = w - padL - 12;
  const plotH = h - padT - padB;
  const y = (v) => padT + plotH - (v / max) * plotH;

  ctx.strokeStyle = '#e5ddd0';
  ctx.fillStyle = '#6b7280';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padL, y(v));
    ctx.lineTo(w - 12, y(v));
    ctx.stroke();
    ctx.fillText('$' + Math.round(v).toLocaleString('en-US'), padL - 6, y(v) + 4);
  }
  const slot = plotW / months.length;
  const barW = Math.min(26, slot / 3);
  months.forEach((m, i) => {
    const x0 = padL + i * slot + slot / 2;
    ctx.fillStyle = '#2e7d4f';
    ctx.fillRect(x0 - barW - 2, y(m.income), barW, plotH - (y(m.income) - padT));
    ctx.fillStyle = '#c2703d';
    ctx.fillRect(x0 + 2, y(m.spending), barW, plotH - (y(m.spending) - padT));
    ctx.fillStyle = '#374151';
    ctx.textAlign = 'center';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(m.month, x0, h - 8);
  });
}

// Line: cash flow per month (income − spending).
export function drawLine(canvas, months) {
  const { ctx, w, h } = setupCanvas(canvas, 220);
  const padL = 52;
  const padB = 26;
  const padT = 16;
  const values = months.map((m) => m.income - m.spending);
  const max = niceMax(Math.max(...values));
  const min = Math.min(0, Math.min(...values));
  const plotW = w - padL - 12;
  const plotH = h - padT - padB;
  const y = (v) => padT + plotH - ((v - min) / (max - min || 1)) * plotH;
  const x = (i) => padL + (i / (months.length - 1)) * plotW;

  ctx.strokeStyle = '#e5ddd0';
  ctx.fillStyle = '#6b7280';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 3; i++) {
    const v = min + ((max - min) / 3) * i;
    ctx.beginPath();
    ctx.moveTo(padL, y(v));
    ctx.lineTo(w - 12, y(v));
    ctx.stroke();
    ctx.fillText('$' + Math.round(v).toLocaleString('en-US'), padL - 6, y(v) + 4);
  }
  // Zero line, bolder.
  ctx.strokeStyle = '#9ca3af';
  ctx.beginPath();
  ctx.moveTo(padL, y(0));
  ctx.lineTo(w - 12, y(0));
  ctx.stroke();

  ctx.strokeStyle = '#2f6fb2';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  values.forEach((v, i) => (i === 0 ? ctx.moveTo(x(i), y(v)) : ctx.lineTo(x(i), y(v))));
  ctx.stroke();
  ctx.lineWidth = 1;
  values.forEach((v, i) => {
    ctx.beginPath();
    ctx.arc(x(i), y(v), 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf8';
    ctx.fill();
    ctx.strokeStyle = '#2f6fb2';
    ctx.stroke();
    ctx.fillStyle = '#374151';
    ctx.textAlign = 'center';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(months[i].month, x(i), h - 8);
  });
}
