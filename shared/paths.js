// Stranica „Putanje“: gore izbor putanje, ispod njene stanice redom. Podaci su iz paths/paths.data.js,
// a pređeno iz LCShell (shell.js). #<putanja> otvara određenu putanju.
(() => {
  const paths = window.LC_PATHS, shell = window.LCShell;
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else if (v != null && v !== false) n.setAttribute(k, v === true ? "" : v);
    n.append(...kids.flat().filter((x) => x != null));
    return n;
  };
  const LEVELS = ["Lako", "Srednje", "Teško"];
  const href = (p, s) => `../${s.href}?putanja=${p.id}`;
  const count = (p) => p.steps.filter((s) => shell.isDone(s.page)).length;
  const meter = (p) => el("span", { class: "meter" }, el("i", { style: `width: ${(100 * count(p)) / p.steps.length}%` }));

  const picker = el("nav", { class: "paths", "aria-label": "Izbor putanje" }), detail = el("section", { class: "path" });
  shell.bar("../");
  document.getElementById("app").append(
    el("header", { class: "cover" }, el("div", {}, el("div", { class: "plain" }, el("h1", {}, "Putanje"),
      el("p", {}, "Pojmovi i zadaci redom kojim se nadovezuju, sa razlogom zašto je svaki baš na tom mestu.")))),
    el("main", {}, picker, detail));

  // Bez oznake u adresi: započeta a nezavršena putanja, inače prva.
  const started = () => paths.find((p) => count(p) > 0 && count(p) < p.steps.length) ?? paths[0];
  const wanted = () => paths.find((p) => p.id === decodeURIComponent(location.hash.slice(1)));
  let now = wanted() ?? started();

  function station(p, s, i, next) {
    const done = shell.isDone(s.page), level = LEVELS.indexOf(s.difficulty);
    const box = el("input", { type: "checkbox", checked: done, "data-i": i, "aria-label": `Pređeno: ${s.title}`, onchange: () => {
      shell.setDone(s.page, box.checked); draw();
      detail.querySelector(`input[data-i="${i}"]`).focus();
    } });
    return el("li", { class: `${done ? "done" : ""} ${s === next ? "next" : ""}` },
      el("span", { class: "at", "aria-hidden": "true" }, String(i + 1)),
      el("div", {},
        el("div", { class: "top" }, el("a", { href: href(p, s) }, s.title),
          el("span", { class: "kind" }, s.kind),
          level >= 0 ? el("span", { class: `level l${level}` }, LEVELS.map((_, k) => el("i", { class: k <= level ? "on" : "" })), s.difficulty) : null),
        el("p", {}, s.why),
        s.tab ? el("p", { class: "tab" }, "Gledaj tab: ", el("b", {}, s.tab)) : null),
      el("label", {}, box, "Pređeno"));
  }

  function draw() {
    const card = (p) => el("a", { href: `#${p.id}`, "aria-current": p === now ? "true" : null, onclick: (e) => {
      // Veza na istoj stranici: bez ponovnog učitavanja, i kad shell.js doda temu u adresu.
      e.preventDefault(); history.replaceState(null, "", `#${p.id}`); now = p; draw();
      picker.querySelector("[aria-current]").focus({ preventScroll: true }); detail.scrollIntoView();
    } }, el("b", {}, p.title), el("span", {}, p.summary), meter(p), el("small", {}, `${count(p)} od ${p.steps.length}`));
    picker.replaceChildren(...[...new Set(paths.map((p) => p.group))].map((g) => el("section", { "aria-label": g },
      el("h2", {}, g), el("div", {}, paths.filter((p) => p.group === g).map(card)))));

    const next = now.steps.find((s) => !shell.isDone(s.page)), done = count(now);
    detail.replaceChildren(
      el("header", {},
        el("h2", {}, now.title), el("p", { class: "sr" }, now.serbian), el("p", {}, now.intro),
        next ? el("a", { class: "btn primary", href: href(now, next) }, `${done ? "Nastavi" : "Počni"}: ${next.title}`)
          : el("p", { class: "all-done", role: "status" }, "Cela putanja je pređena.")),
      el("ol", {}, now.steps.map((s, i) => station(now, s, i, next))));
    detail.setAttribute("aria-label", now.title);
  }

  addEventListener("hashchange", () => { now = wanted() ?? now; draw(); detail.scrollIntoView(); });
  addEventListener("storage", draw);
  addEventListener("pageshow", (e) => { if (e.persisted) draw(); });
  draw();
  // Iz reda putanje se dolazi sa oznakom: odmah na stanice, a ne na izbor.
  if (wanted()) document.fonts.ready.then(() => detail.scrollIntoView());
})();
