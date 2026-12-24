function heroArt() {
  return `<svg viewBox="0 0 320 260" class="art">
      <rect x="20" y="30" width="280" height="206" rx="14" class="art-win"/>
      <rect x="20" y="30" width="280" height="30" rx="14" class="art-bar"/>
      <rect x="20" y="46" width="280" height="14" class="art-bar"/>
      <circle cx="40" cy="45" r="5" fill="var(--red)"/><circle cx="56" cy="45" r="5" fill="var(--yellow)"/><circle cx="72" cy="45" r="5" fill="var(--green)"/>
      <text x="38" y="92" class="art-mono"><tspan fill="var(--green)">$</tspan> docker compose up -d</text>
      <text x="38" y="116" class="art-mono art-dim">✔ campusboard-db   started</text>
      <text x="38" y="138" class="art-mono art-dim">✔ campusboard-api  started</text>
      <text x="38" y="166" class="art-mono"><tspan fill="var(--green)">$</tspan> gcloud run deploy</text>
      <text x="38" y="190" class="art-mono"><tspan fill="var(--blue)">→</tspan> https://campusboard.run.app</text>
      <text x="38" y="216" class="art-mono"><tspan fill="var(--green)">$</tspan></text>
      <rect x="52" y="204" width="8" height="15" fill="var(--blue)" class="blink"/>
    </svg>`;
}

export { heroArt };
