// Stranice sa tabelom: pretraga, filteri, sortiranje, kolone, strane.
// Podaci (window.LC_CATALOG) dolaze iz scripts/dev/build.mjs.
// LCCatalog.problems() crta glavnu stranicu, LCCatalog.concepts("topics", ...) spisak pojmova.
(() => {
  // Na stranicama bez zadataka (algoritmi, obrasci) nema ove tabele; tada su prazni.
  const { rows: problems = [], concepts = [], difficulty = [], complexity = [] } = window.LC_CATALOG ?? {};
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids.filter((k) => k != null));
    return n;
  };
  // „resenje“ nalazi „rešenje“, a „n2“ nalazi „n²“.
  const plain = (s) => String(s).toLowerCase().replace(/đ/g, "dj").normalize("NFKD").replace(/[̀-ͯ]/g, "");
  const pad = (n) => String(n).padStart(4, "0");
  const collator = new Intl.Collator("sr-Latn", { numeric: true, sensitivity: "base", ignorePunctuation: true });

  // Jezik rešenja: kolona „Jezik“ i oznaka uz naziv (samo za zadatke bez Rust-a).
  const LANG = { rust: "Rust", sql: "SQL", sh: "shell" };
  const pageOf = Object.fromEntries(concepts.map((c) => [c.title, `concepts/${c.slug}.html`]));
  // kind: text = polje za kucanje, pick = jedna vrednost, tags = spisak vrednosti.
  // order: zadati redosled vrednosti za sortiranje i padajući spisak.
  // href(v) = oznaka vodi na stranicu; bez njega klik na oznaku filtrira po njoj.
  const problemColumns = () => [
    { id: "number", label: "Br.", kind: "text", show: true, text: (r) => pad(r.number), sort: (r) => r.number, cls: "mono" },
    { id: "title", label: "Zadatak", kind: "text", show: true, fixed: true, text: (r) => `${r.title} ${r.summary}`, sort: (r) => r.title,
      cell: (r) => [el("a", { class: "title", href: r.page, title: r.summary }, r.title), r.lang !== "rust" ? el("span", { class: "lang", title: "Rešeno bez Rusta" }, LANG[r.lang]) : null, el("div", { class: "sum" }, r.summary)] },
    { id: "difficulty", label: "Težina", kind: "pick", show: true, order: difficulty,
      cell: (r) => [el("span", { class: `level l${difficulty.indexOf(r.difficulty)}` }, ...difficulty.map((_, i) => el("i", { class: i <= difficulty.indexOf(r.difficulty) ? "on" : "" })), r.difficulty)] },
    { id: "topics", label: "Teme", kind: "tags", show: true, href: (v) => pageOf[v] },
    { id: "techniques", label: "Tehnike", kind: "tags", show: true, href: (v) => pageOf[v], chosen: (r, v) => r.chosen.includes(v) },
    { id: "structures", label: "Strukture", kind: "tags", show: true, href: (v) => pageOf[v] },
    { id: "best", label: "Izabrano rešenje", kind: "text", show: true },
    { id: "lang", label: "Jezik", kind: "pick", show: true, values: (r) => [LANG[r.lang]], order: Object.values(LANG), sort: (r) => Object.values(LANG).indexOf(LANG[r.lang]) },
    { id: "chosen", label: "Izabrana tehnika", kind: "tags", show: false, href: (v) => pageOf[v], chosen: () => true, empty: "—" },
    { id: "time", label: "Vreme", kind: "pick", show: true, order: complexity, cls: "mono" },
    { id: "space", label: "Memorija", kind: "pick", show: true, order: complexity, cls: "mono" },
    { id: "rust", label: "Iz Rusta", kind: "tags", show: false, href: (v) => pageOf[v] },
    { id: "solutions", label: "Sva rešenja", kind: "tags", show: false },
    { id: "date", label: "Dodato", kind: "text", show: false, text: (r) => r.date.split("-").reverse().map(Number).join(".") + ".", sort: (r) => r.date, cls: "nowrap" },
    { id: "url", label: "LeetCode", kind: "none", show: false, cell: (r) => [el("a", { href: r.url, target: "_blank", rel: "noopener" }, "otvori")] },
  ];
  /** Crta tabelu u #app. `head` je sadržaj zaglavlja, `first` kolona po kojoj je na početku sortirano (`newest`: opadajuće). */
  function table({ rows, columns: COLUMNS, head, first, store: STORE, nothing, newest = false }) {
    for (const c of COLUMNS) {
      c.values ??= (r) => [r[c.id]].flat();
      c.text ??= (r) => c.values(r).join(" ");
      c.sort ??= c.order ? (r) => c.order.indexOf(r[c.id]) : (r) => c.text(r);
    }
    const byId = Object.fromEntries(COLUMNS.map((c) => [c.id, c]));
    const SIZES = [10, 25, 50, 100];
    const index = new Map(rows.map((r) => [r, plain(COLUMNS.map((c) => (c.kind === "none" ? "" : c.text(r))).join(" "))]));

    // Izbor kolona i veličina strane se pamte u pregledaču; pretraga, filteri i
    // sortiranje su u adresi, pa rade dugme „nazad“ i obeleživači.
    const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } })();
    // Redosled kolona: zadati niz id-ova; kolone koje nedostaju u sačuvanom nizu idu na kraj, po redu iz COLUMNS.
    const orderFrom = (ids) => {
      const known = Array.isArray(ids) ? ids.filter((id) => byId[id]) : [];
      return [...new Set([...known, ...COLUMNS.map((c) => c.id)])];
    };
    const state = {
      shown: new Set(COLUMNS.filter((c) => c.fixed || (saved.columns?.[c.id] ?? c.show)).map((c) => c.id)),
      size: SIZES.includes(saved.size) ? saved.size : 25,
      order: orderFrom(saved.order),
      q: "", filters: {}, sort: first, desc: newest, page: 1,
    };
    const remember = () => { try { localStorage.setItem(STORE, JSON.stringify({ columns: Object.fromEntries(COLUMNS.map((c) => [c.id, state.shown.has(c.id)])), order: state.order, size: state.size })); } catch { /* bez pamćenja */ } };
    // Opis uz ime je jedan izbor za sve tabele, pa ima svoje mesto.
    const SUMMARY = "leetcode-opis";
    let summary = (() => { try { return localStorage.getItem(SUMMARY) !== "ne"; } catch { return true; } })();
    function showSummary(on) {
      summary = on;
      tablebox.classList.toggle("nosum", !on);
      try { localStorage.setItem(SUMMARY, on ? "da" : "ne"); } catch { /* bez pamćenja */ }
    }
    function readAddress() {
      const p = new URLSearchParams(location.hash.slice(1));
      state.q = p.get("q") || "";
      state.filters = {};
      for (const c of COLUMNS) if (c.kind !== "none" && p.get(c.id)) { state.filters[c.id] = p.get(c.id); state.shown.add(c.id); }
      const s = p.get("sort") || (newest ? "-" : "") + first;
      state.desc = s.startsWith("-");
      state.sort = byId[s.replace("-", "")] ? s.replace("-", "") : first;
      state.page = Math.max(1, parseInt(p.get("strana"), 10) || 1);
    }
    function writeAddress() {
      const p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      for (const [k, v] of Object.entries(state.filters)) p.set(k, v);
      if (state.sort !== first || state.desc !== newest) p.set("sort", (state.desc ? "-" : "") + state.sort);
      if (state.page > 1) p.set("strana", state.page);
      history.replaceState(null, "", p.size ? "#" + p : location.pathname + location.search);
    }

    function selected() {
      const words = plain(state.q).split(/\s+/).filter(Boolean);
      const tests = Object.entries(state.filters).map(([id, v]) => {
        const c = byId[id];
        if (c.kind !== "text") return (r) => c.values(r).includes(v);
        const w = plain(v).split(/\s+/).filter(Boolean);
        return (r) => { const t = plain(c.text(r)); return w.every((x) => t.includes(x)); };
      });
      const key = byId[state.sort].sort, dir = state.desc ? -1 : 1;
      return rows.filter((r) => words.every((w) => index.get(r).includes(w)) && tests.every((t) => t(r)))
        .sort((a, b) => {
          const x = key(a), y = key(b);
          return dir * (typeof x === "number" ? x - y : collator.compare(x, y)) || rows.indexOf(a) - rows.indexOf(b);
        });
    }

    // ---------- stalni delovi ----------
    const search = el("input", { type: "search", placeholder: "Pretraži sve kolone", "aria-label": "Pretraži sve kolone", oninput: () => { state.q = search.value; changed(); } });
    const found = el("span", { class: "found", role: "status" });
    const clear = el("button", { class: "btn", type: "button", onclick: reset }, "Poništi filtere");
    const menu = el("div", { class: "menu" });
    const cols = el("details", { class: "cols" }, el("summary", { class: "btn" }, "Kolone ▾"), menu);
    const edit = el("button", { class: "btn", type: "button", "aria-haspopup": "dialog", onclick: openEditor }, "Uredi kolone");
    const thead = el("thead"), tbody = el("tbody"), pager = el("div", { class: "pager" });
    const tablebox = el("div", { class: "tablebox" }, el("table", {}, thead, tbody));
    const more = el("button", { class: "btn more", type: "button", "aria-expanded": "false", onclick: () => more.setAttribute("aria-expanded", String(tablebox.classList.toggle("open"))) }, "Filteri i redosled");

    showSummary(summary);
    document.getElementById("app").append(
      el("header", { class: "cover" }, el("div", {}, head)),
      el("div", { class: "sheet" }, el("div", { class: "tools" }, search, cols, edit, more, clear, found), tablebox, pager));
    // composedPath, jer pomeranje kolone iscrta meni ponovo, pa kliknuto dugme više nije u njemu.
    document.addEventListener("click", (e) => { if (!e.composedPath().includes(cols)) cols.open = false; });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && cols.open) { cols.open = false; cols.firstChild.focus(); }
      if (e.key === "/" && !e.target.closest("input, select")) { e.preventDefault(); search.focus(); }
    });

    function reset() { state.q = ""; state.filters = {}; state.page = 1; search.value = ""; drawHead(); draw(); }
    function changed() { state.page = 1; draw(); }
    function setFilter(id, value) { if (value) state.filters[id] = value; else delete state.filters[id]; changed(); }

    /** Skrivena kolona ne sme da filtrira ni da sortira, jer se to više ne vidi. */
    function hide(id) {
      state.shown.delete(id);
      delete state.filters[id];
      if (state.sort === id) { state.sort = first; state.desc = newest; }
    }

    /** Prozor u kom se kolone prevlače i uključuju. Redovi u njemu su radna kopija: tabela se menja tek na „Sačuvaj“. */
    function openEditor() {
      cols.open = false;
      const list = el("ul", { class: "rows" });
      const sum = el("input", { type: "checkbox", checked: summary });
      const fill = (order, shown) => list.replaceChildren(...order.map((id) => {
        const c = byId[id];
        const row = el("li", { "data-id": id },
          el("button", { class: "grip", type: "button", "aria-label": `Premesti: ${c.label} (strelice, Home, End)`, title: "Prevuci", onkeydown: (e) => {
            const to = { ArrowUp: row.previousElementSibling, ArrowDown: row.nextElementSibling?.nextElementSibling ?? null, Home: list.firstChild, End: null };
            if (!(e.key in to)) return;
            e.preventDefault();
            if (e.key !== "ArrowUp" || to.ArrowUp) list.insertBefore(row, to[e.key]);
            e.currentTarget.focus();
          } }, "⠿"),
          el("label", {}, el("input", { type: "checkbox", checked: shown.has(id), disabled: c.fixed }), c.label));
        return row;
      }));

      // Mišem se vuče ceo red, a prstom samo ručica, da bi spisak mogao da se lista.
      let drag = null, dragged = false;
      const place = () => {
        const box = list.getBoundingClientRect();
        if (drag.y < box.top + 24) list.scrollTop -= 8;
        else if (drag.y > box.bottom - 24) list.scrollTop += 8;
        const next = [...list.children].find((n) => {
          const b = n.getBoundingClientRect();
          return n !== drag.row && drag.y < b.top + b.height / 2;
        }) ?? null;
        if (next !== drag.row.nextElementSibling) list.insertBefore(drag.row, next);
      };
      // Petlja radi i dok pokazivač miruje, pa se spisak lista dok se red drži uz ivicu.
      const follow = () => { if (drag?.on) { place(); requestAnimationFrame(follow); } };
      const drop = () => { drag?.row.classList.remove("drag"); drag = null; };
      list.addEventListener("pointerdown", (e) => {
        dragged = false;
        const row = e.target.closest("li");
        if (!row || e.button !== 0 || (e.pointerType !== "mouse" && !e.target.closest(".grip"))) return;
        drag = { row, id: e.pointerId, from: e.clientY, y: e.clientY, on: false };
      });
      list.addEventListener("pointermove", (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        if (!e.buttons) return drop();
        drag.y = e.clientY;
        if (drag.on || Math.abs(drag.y - drag.from) < 5) return;
        drag.on = dragged = true;
        list.setPointerCapture(e.pointerId);
        drag.row.classList.add("drag");
        follow();
      });
      list.addEventListener("pointerup", () => { if (drag?.on) place(); drop(); });
      list.addEventListener("pointercancel", drop);
      // Puštanje posle prevlačenja nije klik na kućicu.
      list.addEventListener("click", (e) => { if (dragged) { e.preventDefault(); dragged = false; } }, true);

      const save = () => {
        state.order = [...list.children].map((n) => n.dataset.id);
        for (const n of list.children) {
          if (n.querySelector("input").checked) state.shown.add(n.dataset.id);
          else hide(n.dataset.id);
        }
        showSummary(sum.checked);
        remember(); drawMenu(); drawHead(); changed();
        dialog.close();
      };
      const dialog = el("dialog", { class: "editor", "aria-labelledby": "editor-title", onclose: () => dialog.remove() },
        el("h2", { id: "editor-title" }, "Uredi kolone"),
        el("p", {}, "Prevuci red na željeno mesto, a kućicom uključi ili isključi kolonu."),
        list,
        byId.title ? el("label", { class: "extra" }, sum, "Opis uz ime") : null,
        el("div", { class: "actions" },
          el("button", { class: "btn", type: "button", onclick: () => { fill(orderFrom(null), new Set(COLUMNS.filter((c) => c.show || c.fixed).map((c) => c.id))); sum.checked = true; } }, "Početni izbor"),
          el("button", { class: "btn", type: "button", onclick: () => dialog.close() }, "Otkaži"),
          el("button", { class: "btn primary", type: "button", onclick: save }, "Sačuvaj")));
      fill(state.order, state.shown);
      document.body.append(dialog);
      dialog.showModal();
    }

    function drawMenu() {
      const sum = el("input", { type: "checkbox", checked: summary, onchange: () => showSummary(sum.checked) });
      // Strelice pomeraju kolonu za jedno mesto, a strelice sa crtom na početak ili kraj;
      // redosled se pamti kao i izbor kolona.
      const move = (c, to) => {
        state.order.splice(state.order.indexOf(c.id), 1);
        state.order.splice(to, 0, c.id);
        remember(); drawMenu(); drawHead(); draw();
      };
      menu.replaceChildren(...state.order.map((id) => byId[id]).flatMap((c) => {
        const i = state.order.indexOf(c.id);
        const box = el("input", { type: "checkbox", checked: state.shown.has(c.id), disabled: c.fixed, onchange: () => {
          if (box.checked) state.shown.add(c.id);
          else hide(c.id);
          remember(); drawHead(); changed();
        } });
        const last = state.order.length - 1;
        const button = (name, sign, to, off, cls = "") => el("button", { class: "move" + cls, type: "button", "aria-label": `${name}: ${c.label}`, title: name, disabled: off, onclick: () => move(c, to) }, el("span", {}, sign));
        const moves = [
          button("Pomeri na početak", "▲", 0, i === 0, " first"),
          button("Pomeri gore", "▲", i - 1, i === 0),
          button("Pomeri dole", "▼", i + 1, i === last),
          button("Pomeri na kraj", "▼", last, i === last, " last"),
        ];
        const item = el("div", { class: "row" }, el("label", {}, box, c.label), ...moves);
        return c.id === "title" ? [item, el("label", { class: "inner" }, sum, "Opis uz ime")] : [item];
      }), el("button", { class: "btn", type: "button", onclick: () => {
        state.shown = new Set(COLUMNS.filter((c) => c.show || state.filters[c.id]).map((c) => c.id));
        state.order = orderFrom(null);
        showSummary(true); remember(); drawMenu(); drawHead(); draw();
      } }, "Početni izbor"));
    }

    function filterControl(c) {
      if (c.kind === "none") return null;
      const label = `Filter: ${c.label}`;
      if (c.kind === "text") {
        const input = el("input", { value: state.filters[c.id] || "", "aria-label": label, "data-filter": c.id, placeholder: "sadrži…", oninput: () => setFilter(c.id, input.value.trim()) });
        return input;
      }
      const counts = new Map();
      for (const r of rows) for (const v of new Set(c.values(r))) counts.set(v, (counts.get(v) || 0) + 1);
      const values = [...counts.keys()].sort(c.order ? (a, b) => c.order.indexOf(a) - c.order.indexOf(b) : collator.compare);
      const select = el("select", { "aria-label": label, "data-filter": c.id, onchange: () => setFilter(c.id, select.value) },
        el("option", { value: "" }, "sve"), ...values.map((v) => el("option", { value: v }, `${v} (${counts.get(v)})`)));
      select.value = state.filters[c.id] || "";
      return select;
    }

    const visible = () => state.order.map((id) => byId[id]).filter((c) => state.shown.has(c.id));
    function drawHead() {
      thead.replaceChildren(
        el("tr", {}, ...visible().map((c) => el("th", { scope: "col", "data-col": c.id }, c.kind === "none" ? c.label : el("button", { class: "sort", type: "button", onclick: () => {
          if (state.sort === c.id) state.desc = !state.desc; else { state.sort = c.id; state.desc = false; }
          changed();
        } }, c.label, el("span", { "aria-hidden": "true" }))))),
        el("tr", { class: "filters" }, ...visible().map((c) => el("th", { "data-l": c.kind === "none" ? null : c.label }, filterControl(c)))));
    }

    function cell(c, r) {
      const attrs = { class: c.cls, "data-l": c.label, "data-col": c.id };
      if (c.cell) return el("td", attrs, el("div", {}, ...c.cell(r)));
      if (c.kind !== "tags") return el("td", attrs, c.text(r));
      const values = c.values(r);
      if (!values.length && c.empty) return el("td", attrs, el("span", { class: "none", title: "Nijedna tehnika iz spiska ne opisuje izabrano rešenje" }, c.empty));
      return el("td", attrs, el("div", { class: "tags" }, ...values.map((v) => {
        const page = c.href?.(v);
        const mine = c.chosen?.(r, v);
        if (page) return el("a", { class: "tag" + (mine ? " chosen" : ""), href: page, title: mine ? "Tehnika izabranog rešenja" : null }, v);
        const on = state.filters[c.id] === v;
        return el("button", { class: "tag" + (on ? " on" : ""), type: "button", "aria-pressed": String(on), title: on ? "Ukloni filter" : "Prikaži samo ovakve", onclick: () => {
          setFilter(c.id, on ? "" : v);
          thead.querySelector(`[data-filter="${c.id}"]`).value = on ? "" : v;
        } }, v);
      })));
    }

    function draw() {
      const list = selected(), pages = Math.max(1, Math.ceil(list.length / state.size));
      state.page = Math.min(state.page, pages);
      const from = (state.page - 1) * state.size, part = list.slice(from, from + state.size);
      for (const th of thead.querySelectorAll("[data-col]")) {
        const on = th.dataset.col === state.sort, arrow = th.querySelector(".sort span");
        if (on) th.setAttribute("aria-sort", state.desc ? "descending" : "ascending"); else th.removeAttribute("aria-sort");
        if (arrow) arrow.textContent = on ? (state.desc ? "↓" : "↑") : "↕";
      }
      for (const n of thead.querySelectorAll("[data-filter]")) n.classList.toggle("on", !!state.filters[n.dataset.filter]);
      tbody.replaceChildren(...(part.length ? part.map((r) => el("tr", {}, ...visible().map((c) => cell(c, r))))
        : [el("tr", {}, el("td", { class: "empty", colspan: visible().length }, nothing, el("button", { class: "btn", type: "button", onclick: reset }, "Poništi filtere")))]));
      const active = state.q || Object.keys(state.filters).length;
      clear.disabled = !active;
      found.textContent = list.length ? `${from + 1}–${from + part.length} od ${list.length}${active ? ` (ukupno ${rows.length})` : ""}` : `0 od ${rows.length}`;
      drawPager(pages);
      writeAddress();
    }

    function drawPager(pages) {
      const go = (n) => { state.page = n; draw(); };
      const size = el("select", { onchange: () => { state.size = +size.value; remember(); changed(); } }, ...SIZES.map((n) => el("option", { value: n, selected: n === state.size }, n)));
      const p = state.page, near = [...new Set([1, p - 1, p, p + 1, pages])].filter((n) => n >= 1 && n <= pages);
      const buttons = near.flatMap((n, i) => [
        i && n - near[i - 1] > 1 ? "…" : null,
        el("button", { class: "btn", type: "button", "aria-current": n === p ? "page" : null, "aria-label": `Strana ${n}`, onclick: () => go(n) }, n)]);
      pager.replaceChildren(el("label", {}, "Redova po strani", size),
        ...(pages > 1 ? [el("button", { class: "btn", type: "button", disabled: p === 1, onclick: () => go(p - 1) }, "Prethodna"), ...buttons.filter(Boolean), el("button", { class: "btn", type: "button", disabled: p === pages, onclick: () => go(p + 1) }, "Sledeća")] : []));
    }

    function refresh() { readAddress(); search.value = state.q; drawMenu(); drawHead(); draw(); }
    addEventListener("hashchange", refresh);
    refresh();
  }

  /** Po jedan kvadratić za svaki broj zadatka, u stotinama u kojima ima urađenih. */
  function maps() {
    const done = new Map(problems.map((r) => [r.number, r]));
    return el("div", { class: "maps" }, ...[...new Set(problems.map((r) => Math.floor((r.number - 1) / 100)))].sort((a, b) => a - b).map((h) =>
      el("figure", {}, el("div", { class: "map" }, ...Array.from({ length: 100 }, (_, i) => {
        const n = h * 100 + i + 1, r = done.get(n);
        // Iza hiljade ceo broj ne staje u kvadratić, pa su tu poslednje dve cifre.
        // Boja kvadratića je težina, ista kao u koloni „Težina“.
        const label = r && `${n}. ${r.title} (${r.difficulty})`;
        return r ? el("a", { class: `l${difficulty.indexOf(r.difficulty)}`, href: r.page, title: label, "aria-label": label }, n > 999 ? String(n).slice(-2) : n) : el("span", { "aria-hidden": "true" });
      })), el("figcaption", {}, `Zadaci ${h * 100 + 1}–${h * 100 + 100}`))));
  }
  window.LCCatalog = {
    problems() {
      window.LCShell.bar();
      table({
        rows: problems, columns: problemColumns(), first: "number", store: "leetcode-tabela", nothing: "Nijedan zadatak ne odgovara pretrazi.",
        head: el("div", { class: "plain" }, el("h1", {}, "LeetCode u Rustu"),
          el("p", {}, "Svaki zadatak je objašnjen animacijom, rešen na više načina i izmeren.")),
      });
      // Ispod tabele, da zaglavlje ostane nisko i kad stotina bude više.
      document.querySelector(".sheet").append(maps());
    },
    /**
     * Tabela bez zadataka (algoritmi, obrasci): ista pretraga, filteri, sortiranje, kolone i strane kao u glavnoj.
     * `data` je { title, lead, store, rows, order }, a `order` je redosled složenosti za sortiranje.
     * `root` je put do korena, a `section` glavna stranica kojoj ova pripada (istaknuta na traci).
     */
    list(data, root, section) {
      window.LCShell.bar(root, [section]);
      const order = data.order ?? [];
      table({
        rows: data.rows, first: "title", store: data.store, nothing: "Nijedan red ne odgovara pretrazi.",
        columns: [
          { id: "title", label: "Naziv", kind: "text", show: true, fixed: true, text: (r) => `${r.title} ${r.summary}`, sort: (r) => r.title,
            cell: (r) => [el("a", { class: "title", href: r.page, title: r.summary }, r.title), el("div", { class: "sum" }, r.summary)] },
          { id: "group", label: "Grupa", kind: "pick", show: true },
          { id: "time", label: "Vreme", kind: "pick", show: true, order, cls: "mono" },
          { id: "space", label: "Memorija", kind: "pick", show: true, order, cls: "mono" },
          { id: "solutions", label: data.count ?? "Rešenja", kind: "text", show: true, cls: "mono", text: (r) => String(r.solutions), sort: (r) => r.solutions },
          { id: "best", label: "Izabrano", kind: "text", show: true },
        ].filter((c) => !data.skip?.includes(c.id)),
        head: el("div", { class: "plain" }, el("h1", {}, data.title), el("p", {}, data.lead)),
      });
    },
    /**
     * Log: jedan red po zahtevu, a kolone su glavne stranice sa trake. `data` je { tabs, rows }, gde je
     * `tabs` spisak [id, naziv], a red ima { when, done, title, summary, session, links: { id: [{ name, label, href }] } }.
     */
    log(data, root, section) {
      window.LCShell.bar(root, [section]);
      const date = (iso) => { const [d, t] = iso.split(" "); return `${d.split("-").reverse().map(Number).join(".")}. ${t}`; };
      const links = (r, id) => r.links[id] ?? [];
      table({
        rows: data.rows, first: "when", newest: true, store: "leetcode-log", nothing: "Nijedan zahtev ne odgovara pretrazi.",
        columns: [
          { id: "when", label: "Datum i vreme", kind: "text", show: true, fixed: true, text: (r) => date(r.when), sort: (r) => r.when, cls: "nowrap" },
          { id: "title", label: "Zahtev", kind: "text", show: true, fixed: true, cls: "wrap", text: (r) => `${r.title} ${r.summary}`, sort: (r) => r.title,
            cell: (r) => [el("div", { class: "title" }, r.title), el("div", { class: "sum" }, r.summary)] },
          ...data.tabs.map(([id, label]) => ({
            id, label, kind: "text", show: true, cls: "wrap", text: (r) => links(r, id).map((l) => l.name).join(" "), sort: (r) => links(r, id).length,
            cell: (r) => (links(r, id).length ? [el("div", { class: "tags" }, ...links(r, id).map((l) => el("a", { class: "tag", href: l.href, title: l.name }, l.label)))] : []),
          })),
          { id: "done", label: "Završeno", kind: "text", show: false, text: (r) => date(r.done), sort: (r) => r.done, cls: "nowrap" },
          { id: "session", label: "Sesija", kind: "pick", show: true, cls: "mono" },
        ],
        head: el("div", { class: "plain" }, el("h1", {}, "Log"), el("p", {}, "Šta je kad dodato: svaki zahtev je jedan red, a kolone vode na stranice koje su tada nastale.")),
      });
    },
    /** Spisak pojmova jedne grupe: "topics", "techniques", "structures" ili "rust". */
    concepts(group, title, text, column) {
      window.LCShell.bar("../");
      const rows = concepts.filter((c) => c.groups.includes(group));
      const name = new Map(problems.map((p) => [p.number, `${p.number}. ${p.title}`]));
      const page = new Map(problems.map((p) => [name.get(p.number), `../${p.page}`]));
      table({
        rows, first: "title", store: `leetcode-${group}`, nothing: "Nijedan pojam ne odgovara pretrazi.",
        columns: [
          { id: "title", label: column, kind: "text", show: true, fixed: true, text: (r) => `${r.title} ${r.serbian ?? ""} ${r.summary}`, sort: (r) => rows.indexOf(r), // spisak već stiže po abecedi
            cell: (r) => [el("a", { class: "title" + (group === "rust" ? " rs" : ""), href: `${r.slug}.html`, title: r.summary }, r.title), el("div", { class: "sum" }, r.serbian ? `${r.serbian}. ${r.summary}` : r.summary)] },
          { id: "problems", label: "Zadaci", kind: "tags", show: true, values: (r) => r.problems[group].map((n) => name.get(n)), href: (v) => page.get(v) },
          { id: "count", label: "Broj zadataka", kind: "text", show: true, cls: "mono", text: (r) => String(r.problems[group].length), sort: (r) => r.problems[group].length },
          { id: "related", label: "Srodni pojmovi", kind: "tags", show: true, href: (v) => pageOf[v].replace("concepts/", "") },
        ],
        head: el("div", { class: "plain" }, el("h1", {}, title), el("p", {}, text)),
      });
    },
  };
})();
