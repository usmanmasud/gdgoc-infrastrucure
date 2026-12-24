import { $ } from "./html.js";

let toastTimer;
function toast(msg, kind = "") {
  const t = $("#toast");
  t.className = `toast show ${kind}`;
  t.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = "toast"), 2600);
}

export { toast };
