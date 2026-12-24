let deck = "Cloud map",
  cardIdx = 0;
function cardsTab(el) {
  const known = Store.state.progress.cards;
  const decks = [...new Set(D.cards.map((c) => c.deck))];
  const list = D.cards.filter((c) => c.deck === deck);
  const order = [
    ...list.filter((c) => !known[c.id]),
    ...list.filter((c) => known[c.id]),
  ];
  if (cardIdx >= order.length) cardIdx = 0;
  const c = order[cardIdx];
  const k = list.filter((x) => known[x.id]).length;
  el.innerHTML = `
      <div class="filters">${decks.map((d) => `<button class="filter ${d === deck ? "active" : ""}" data-deck="${d}">${d} <small>${D.cards.filter((x) => x.deck === d && known[x.id]).length}/${D.cards.filter((x) => x.deck === d).length}</small></button>`).join("")}</div>
      <div class="flash-wrap">
        <button class="flash" id="flash" aria-live="polite"><span class="flash-inner"><span class="flash-face front"><small class="muted">${esc(deck)} · ${cardIdx + 1}/${order.length}${known[c.id] ? " · known" : ""}</small><b>${esc(c.front)}</b><small class="muted">Tap to flip</small></span>
        <span class="flash-face back"><small class="muted">Answer</small><span>${esc(c.back)}</span></span></span></button>
        <div class="flash-actions"><button class="btn" data-k="0">${ic("replay")}Again</button><button class="btn primary" data-k="1">${ic("check")}Got it</button></div>
        <div class="muted small center">${k}/${list.length} known in this deck · 2 XP each</div>
      </div>`;
  const f = $("#flash");
  f.onclick = () => f.classList.toggle("flipped");
  $$("[data-deck]", el).forEach(
    (b) =>
      (b.onclick = () => {
        deck = b.dataset.deck;
        cardIdx = 0;
        cardsTab(el);
      }),
  );
  $$("[data-k]", el).forEach(
    (b) =>
      (b.onclick = () => {
        const val = b.dataset.k === "1",
          was = !!known[c.id];
        if (was !== val)
          Store.update((p) => {
            if (val) p.cards[c.id] = true;
            else delete p.cards[c.id];
          });
        // A newly known card moves to the back of the order, so the same index already shows the next card.
        if (!(val && !was)) cardIdx++;
        cardsTab(el);
      }),
  );
}

export { cardsTab };
