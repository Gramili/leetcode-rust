// Ono što imaju sve stranice: traka sa vezama i izbor teme.
// Tema: svetla ili tamna; dok se ništa ne izabere ("auto"), kao sistem. Učitava se u <head>, da
// stranica ne blesne u pogrešnoj boji pre nego što se tema primeni.
(() => {
  const KEY = "leetcode-tema", NAMES = { light: "Svetla", dark: "Tamna" };
  // Svetla je sunce, tamna mesec; naziv je u natpisu iznad dugmeta.
  const THEME_ICONS = {
    light: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3L19 19M5 19l1.7-1.7M17.3 6.7L19 5",
    dark: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z",
  };
  function icon(d) {
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("class", "ico"); svg.setAttribute("aria-hidden", "true");
    p.setAttribute("d", d); svg.append(p);
    return svg;
  }
  // Tema koja se trenutno vidi; dok ništa nije izabrano, odlučuje sistem.
  const system = matchMedia("(prefers-color-scheme: dark)");
  const seen = () => (theme === "auto" ? (system.matches ? "dark" : "light") : theme);
  const other = () => (seen() === "dark" ? "light" : "dark");
  function showTheme(b) {
    b.replaceChildren(icon(THEME_ICONS[seen()]));
    b.title = `Tema: ${NAMES[seen()]}. Klik: ${NAMES[other()]}`;
    b.setAttribute("aria-label", b.title);
  }
  system.addEventListener("change", () => { const b = document.querySelector(".theme"); if (b) showTheme(b); });
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const valid = (t) => (t in NAMES ? t : null);
  let theme = "auto";

  function apply(t) {
    theme = t;
    if (t === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
    try { localStorage.setItem(KEY, t); } catch { /* bez pamćenja */ }
    const b = document.querySelector(".theme");
    if (b) showTheme(b);
  }
  // Firefox svakom fajlu otvorenom preko file:// daje posebno skladište, pa se
  // izabrana tema tamo prenosi kroz adresu linka (?tema=dark).
  const load = () => apply(valid(new URLSearchParams(location.search).get("tema")) || valid(read()) || "auto");
  load();
  addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || a.protocol !== "file:") return;
    const u = new URL(a.href); u.searchParams.set("tema", theme); a.href = u.href;
  }, true);
  addEventListener("pageshow", (e) => { if (e.persisted) apply(valid(read()) || theme); });

  const PAGES = [
    ["index.html", "Zadaci", "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"],
    ["concepts/teme.html", "Teme", "M3 12V4h8l10 10-8 8zM7.5 8.5h.01"],
    ["concepts/tehnike.html", "Tehnike", "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"],
    ["concepts/strukture.html", "Strukture", "M9 4h6v4H9zM4 16h6v4H4zM14 16h6v4h-6zM12 8v4M7 12v4M17 12v4"],
    ["concepts/rust.html", "Iz Rusta", "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"],
    ["algorithms/index.html", "Algorithms", "M5 19l5-5 4 3 5-7"],
    ["data_structures/index.html", "Data structures", "M3 4h18v5H3zM9 4v5M15 4v5M6 9v5M18 9v5M3 14h6v6H3zM15 14h6v6h-6z"],
    ["patterns/index.html", "Patterns", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"],
    ["rust_patterns/index.html", "Rust patterns", "M13 3L5 14h6l-1 7 8-11h-6z"],
    ["memory/index.html", "Memory", "M4 4h7v5H4zM4 11h7v4H4zM4 17h7v3H4zM15 6h5v12h-5zM11 6.500h4"],
    ["architecture/index.html", "Architecture", "M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M2 9l10-6 10 6"],
    ["paths/index.html", "Putanje", "M6 21a2 2 0 1 0 0-4a2 2 0 1 0 0 4M18 7a2 2 0 1 0 0-4a2 2 0 1 0 0 4M8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8"],
    ["map/index.html", "Mapa", "M5 7a2 2 0 1 0 0-4a2 2 0 1 0 0 4M19 10a2 2 0 1 0 0-4a2 2 0 1 0 0 4M10 21a2 2 0 1 0 0-4a2 2 0 1 0 0 4M7 5.5l10 2M6 7l3.3 10M17.7 9.7L11.4 17.4"],
    ["log/index.html", "Log", "M12 7v5l3 2M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"],
  ];
  // Grupe na traci: prvih pet nastaje iz zadataka, zatim samostalne celine, pa putanje, mapa i log iza uspravne linije.
  // Log je uvek poslednja veza na traci; nova stranica ide ispred njega.
  const GROUPS = [["Iz zadataka", "from-problems", PAGES.slice(0, 5)], ["Samostalne celine", "units", PAGES.slice(5, -3)], ["Pregled", "history", PAGES.slice(-3)]];
  // Ikona ispred svake glavne stranice: putanja iz 24x24 mreže (stil kao ikone tabova u lc.js).

  // Pređeno: spisak u pregledaču, koji postavlja čitalac. Zadaci su brojevi (na zadatku, mapi i putanji), a
  // ostale stranice, npr. "concepts/klizni-prozor", imaju svoj spisak, jer mapa računa samo zadatke.
  const shelf = (key, order) => ({
    all() { try { return new Set(JSON.parse(localStorage.getItem(key)) || []); } catch { return new Set(); } },
    /** Vraća da li je upisano; skladište može da bude zabranjeno. */
    save(set) { try { localStorage.setItem(key, JSON.stringify([...set].sort(order))); return true; } catch { return false; } },
    mark(list, on) { const set = this.all(); for (const n of list) if (on) set.add(n); else set.delete(n); return this.save(set); },
  });
  const progress = shelf("leetcode-predjeno", (a, b) => a - b), pages = shelf("leetcode-predjeno-strane");
  const shelfOf = (page) => (typeof page === "number" ? progress : pages);
  const isDone = (page) => shelfOf(page).all().has(page), setDone = (page, on) => shelfOf(page).mark([page], on);

  /**
   * Red putanje ispod trake, samo na stranici otvorenoj iz putanje (?putanja=<ime>): koja je ovo stanica, zašto je
   * tu, i prethodna i sledeća. Podaci se učitavaju tek tada, pa stranice o putanjama ne moraju da znaju ništa.
   */
  const ROOT = new URL("../", document.currentScript.src), wantedPath = new URLSearchParams(location.search).get("putanja");
  if (wantedPath) addEventListener("DOMContentLoaded", () => {
    const s = document.createElement("script");
    s.src = new URL("paths/paths.data.js", ROOT).href;
    s.onload = () => {
      const p = window.LC_PATHS.find((x) => x.id === wantedPath), at = p?.steps.findIndex((x) => new URL(x.href, ROOT).pathname === location.pathname) ?? -1;
      if (at >= 0) document.querySelector(".bar").after(pathRow(p, at));
    };
    document.head.append(s);
  });
  function pathRow(p, at) {
    const step = p.steps[at], row = document.createElement("nav");
    row.className = "onpath"; row.setAttribute("aria-label", `Putanja ${p.title}`);
    const link = (cls, href, text) => { const a = document.createElement("a"); a.className = cls; a.href = new URL(href, ROOT).href; a.textContent = text; return a; };
    const to = (s, cls, text) => link(cls, `${s.href}?putanja=${p.id}`, text);
    const before = p.steps[at - 1], after = p.steps[at + 1], why = document.createElement("p"), acts = document.createElement("div");
    why.textContent = step.why; acts.className = "acts";
    if (step.scene) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "go"; b.textContent = `Otvori tab: ${step.tab}`;
      b.addEventListener("click", () => { location.hash = step.scene; });
      acts.append(b);
    }
    // Zadatak već ima svoje dugme „Pređeno“ pored naslova.
    if (typeof step.page !== "number") acts.append(window.LCShell.doneButton(step.page));
    if (before) acts.append(to(before, "prev", `← ${before.title}`));
    acts.append(after ? to(after, "next", `${after.title} →`) : link("next", `paths/index.html#${p.id}`, "Kraj putanje"));
    row.append(link("where", `paths/index.html#${p.id}`, `Putanja ${p.title} ${at + 1}/${p.steps.length}`), why, acts);
    return row;
  }

  window.LCShell = {
    progress, isDone, setDone,
    /** Dugme „pređeno“ za zadatak (broj) ili drugu stranicu (npr. "concepts/klizni-prozor"); prati i izmene iz drugih kartica pregledača. */
    doneButton(page) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "mine";
      const sync = () => { const on = isDone(page); b.setAttribute("aria-pressed", on); b.textContent = on ? "✓ Pređeno" : "Označi kao pređeno"; };
      b.addEventListener("click", () => { setDone(page, !isDone(page)); sync(); });
      addEventListener("storage", sync);
      addEventListener("pageshow", sync);
      sync();
      return b;
    },
    /** Traka na vrhu svake stranice. `root` je put do korena projekta, npr. "../../".
     * `sections` su glavne stranice kojima ova pripada, npr. ["concepts/teme.html"]; i one su istaknute. */
    bar(root = "", sections = []) {
      const bar = document.createElement("div"), nav = document.createElement("nav");
      bar.className = "bar"; nav.setAttribute("aria-label", "Glavne stranice");
      for (const [label, cls, pages] of GROUPS) {
        const group = document.createElement("div");
        group.className = `group ${cls}`; group.setAttribute("role", "group"); group.setAttribute("aria-label", label);
        nav.append(group);
        for (const [path, name, d] of pages) group.append(link(path, name, d));
      }
      function link(path, name, d) {
        const a = document.createElement("a");
        a.href = root + path;
        a.append(icon(d), name);
        if (a.pathname === location.pathname) a.setAttribute("aria-current", "page");
        else if (sections.includes(path)) a.setAttribute("aria-current", "true");
        return a;
      }
      bar.append(nav, this.theme());
      document.body.prepend(bar);
    },
    /**
     * Prethodna i sledeća stranica, u zaglavlju i na dnu. Svaki red je jedan spisak:
     * { label, href, at, of, prev: { name, href }, next }. Na kraju spiska je mesto prazno.
     */
    steps(rows) {
      const make = (place) => {
        const box = document.createElement("div");
        box.className = `steps ${place}`;
        for (const r of rows) {
          const nav = document.createElement("nav");
          nav.setAttribute("aria-label", `${r.label}: prethodna i sledeća stranica`);
          const link = (to, cls, text) => {
            const a = document.createElement(to ? "a" : "span");
            a.className = cls;
            if (to) { a.href = to.href; a.append(text(to.name)); if (cls !== "all") a.rel = cls; }
            return a;
          };
          nav.append(link(r.prev, "prev", (n) => `← ${n}`), link({ name: r.label, href: r.href }, "all", (n) => `${n} ${r.at}/${r.of}`), link(r.next, "next", (n) => `${n} →`));
          box.append(nav);
        }
        return box;
      };
      document.querySelector(".cover > div").prepend(make("upper"));
      document.querySelector("main").after(make("lower"));
    },
    /** Jedno dugme: ikona pokazuje svetlu ili tamnu temu, a klik je menja. */
    theme() {
      const b = document.createElement("button");
      b.type = "button"; b.className = "theme";
      showTheme(b);
      b.addEventListener("click", () => {
        // Izbor je noviji od onoga u adresi, pa ga osvežavanje ne sme vratiti.
        const u = new URL(location.href);
        if (u.searchParams.has("tema")) { u.searchParams.delete("tema"); history.replaceState(null, "", u.href); }
        apply(other());
      });
      return b;
    },
  };
})();
