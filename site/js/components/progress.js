// ---------- ui helpers ----------
const bar = (pct, color = "blue") =>
  `<div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, pct)}%;background:var(--${color})"></i></div>`;
function ring(pct, size = 64, color = "blue") {
  const r = (size - 8) / 2,
    c = 2 * Math.PI * r;
  return `<div class="ring" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" style="stroke:var(--${color})" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.min(100, pct) / 100)).toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
      </svg><span>${pct}%</span></div>`;
}

export { bar, ring };
