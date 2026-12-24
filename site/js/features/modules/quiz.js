export { quizBlock };

const reviewLabel = (s) =>
  ({
    excellent: "Excellent work",
    approved: "Approved",
    "needs-work": "Needs work",
  })[s] || s;

function quizBlock(el, questions, key, onDone) {
  let answers = {},
    result = null;
  const render = () => {
    const score = result ? result.filter(Boolean).length : 0;
    el.innerHTML = `<form class="quiz">${questions
      .map(
        (q, i) => `
        <fieldset class="q ${result ? (result[i] ? "right" : "wrong") : ""}">
          <legend><span class="qn">${i + 1}</span><span>${esc(q.q)}${q.src ? ` <small class="muted">· ${esc(q.src)}</small>` : ""}</span></legend>
          <div class="opts">${q.o
            .map(
              (
                o,
                j,
              ) => `<label class="opt ${result && j === q.a ? "is-answer" : ""} ${result && answers[i] === j && j !== q.a ? "is-wrong" : ""}">
            <input type="radio" name="${key}-${i}" value="${j}" ${answers[i] === j ? "checked" : ""} ${result ? "disabled" : ""}><span>${esc(o)}</span></label>`,
            )
            .join("")}</div>
          ${result ? `<p class="explain">${ic(result[i] ? "check_circle" : "info")}<span>${esc(q.e)}</span></p>` : ""}
        </fieldset>`,
      )
      .join("")}
        <div class="quiz-foot">${
          result
            ? `<span class="score ${score === questions.length ? "perfect" : ""}">${ic(score === questions.length ? "emoji_events" : "insights")}${score}/${questions.length} correct</span><button type="button" class="btn" data-retake>${ic("refresh")}Try again</button>`
            : `<button class="btn primary">Submit answers</button><span class="muted small">${Object.keys(answers).length}/${questions.length} answered</span>`
        }</div></form>`;
    const form = $("form", el);
    form.onchange = (e) => {
      if (e.target.type !== "radio") return;
      answers[Number(e.target.name.split("-").pop())] = Number(e.target.value);
      $(".quiz-foot .muted", el) &&
        ($(".quiz-foot .muted", el).textContent =
          `${Object.keys(answers).length}/${questions.length} answered`);
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      if (Object.keys(answers).length < questions.length) {
        toast("Answer every question first", "error");
        return;
      }

      result = questions.map((q, i) => answers[i] === q.a);
      const sc = result.filter(Boolean).length;
      onDone(sc, questions.length);
      toast(
        sc === questions.length
          ? "Perfect score! 🏆"
          : `You scored ${sc}/${questions.length}`,
        sc === questions.length ? "success" : "",
      );
      render();
    };
    const rt = $("[data-retake]", el);
    if (rt)
      rt.onclick = () => {
        answers = {};
        result = null;
        render();
      };
  };
  render();
}
