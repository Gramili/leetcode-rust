// Mapa znanja: krug je pojam, linija je veza „srodni pojmovi“, a popunjenost kruga je udeo pređenih
// zadataka koji ga koriste. Podaci su iz catalog.data.js, a pređeno iz LCShell.progress (shell.js).
(() => {
  const { rows, concepts } = window.LC_CATALOG, { progress } = window.LCShell;
  const KINDS = { topics: "Teme", techniques: "Tehnike", structures: "Strukture", rust: "Iz Rusta" };
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else if (v != null && v !== false) n.setAttribute(k, v === true ? "" : v);
    n.append(...kids.flat().filter((c) => c != null));
    return n;
  };
  const byNumber = new Map(rows.map((r) => [r.number, r]));
  const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "dj");

  const nodes = concepts.map((c) => {
    const problems = [...new Set(Object.values(c.problems).flat())].sort((a, b) => a - b);
    return { ...c, id: c.slug, kind: c.groups[0], problems, r: 5 + Math.sqrt(problems.length) * 1.9 };
  });
  const bySlug = new Map(nodes.map((n) => [n.slug, n])), byTitle = new Map(nodes.map((n) => [n.title, n]));
  const edges = [], known = new Set();
  for (const n of nodes) for (const t of n.related) {
    const m = byTitle.get(t), key = m && [n.id, m.id].sort().join("|");
    if (m && m !== n && !known.has(key)) { known.add(key); edges.push({ source: n, target: m }); }
  }
  for (const n of nodes) n.near = new Set(edges.filter((e) => e.source === n || e.target === n).map((e) => (e.source === n ? e.target : e.source)));

  // Raspored se računa odmah i uvek je isti, pa pojam ostaje na istom mestu i sledeći put.
  d3.forceSimulation(nodes)
    .force("link", d3.forceLink(edges).distance(60).strength(0.35))
    .force("charge", d3.forceManyBody().strength(-170).distanceMax(500))
    .force("collide", d3.forceCollide((n) => n.r + 9))
    .force("x", d3.forceX().strength(0.045)).force("y", d3.forceY().strength(0.075))
    .stop().tick(320);

  // ---------- stranica ----------
  const shown = new Set(["topics", "techniques", "structures"]);
  let done = progress.all(), picked = null;
  const share = (n) => n.problems.filter((p) => done.has(p)).length / (n.problems.length || 1);

  const total = el("span", { class: "total", "aria-live": "polite" });
  const list = el("datalist", { id: "names" }, nodes.map((n) => el("option", { value: n.title })));
  const search = el("input", { type: "search", list: "names", placeholder: "Nađi pojam", "aria-label": "Nađi pojam", onchange: () => find(), onkeydown: (e) => { if (e.key === "Enter") find(); } });
  const kinds = Object.entries(KINDS).map(([k, name]) => el("button", { class: "kind", type: "button", style: `--k: var(--k-${k})`, "aria-pressed": shown.has(k), onclick: (e) => {
    if (shown.has(k)) shown.delete(k); else shown.add(k);
    e.currentTarget.setAttribute("aria-pressed", shown.has(k));
    if (picked && !visible(picked)) pick(null);
    filter(); fit();
  } }, el("i"), `${name} (${nodes.filter((n) => n.groups.includes(k)).length})`));
  const canvas = el("div", { class: "canvas" }), side = el("aside", { class: "side", "aria-label": "Izabrani pojam" });

  window.LCShell.bar("../", ["map/index.html"]);
  document.getElementById("app").append(
    el("header", { class: "cover" }, el("div", {}, el("div", { class: "plain" }, el("h1", {}, "Mapa znanja"), el("p", {}, "Krug je pojam, veći ako se češće javlja. Popunjen je onoliko koliko je njegovih zadataka pređeno.")))),
    el("main", {}, el("div", { class: "maptools" }, search, list, kinds, total), el("div", { class: "mapwork" }, canvas, side)));

  // ---------- crtež ----------
  const visible = (n) => n.groups.some((g) => shown.has(g));
  const svg = d3.select(canvas).append("svg").attr("role", "img").attr("aria-label", "Graf pojmova i njihovih veza");
  const world = svg.append("g");
  const edge = world.append("g").selectAll("line").data(edges).join("line").attr("class", "edge").attr("x1", (e) => e.source.x).attr("y1", (e) => e.source.y).attr("x2", (e) => e.target.x).attr("y2", (e) => e.target.y);
  const node = world.append("g").selectAll("g").data(nodes).join("g").attr("class", "node").attr("transform", (n) => `translate(${n.x},${n.y})`).style("--k", (n) => `var(--k-${n.kind})`)
    .on("click", (e, n) => { e.stopPropagation(); pick(n); });
  node.append("circle").attr("class", "back").attr("r", (n) => n.r);
  const part = node.append("path").attr("class", "part");
  const name = node.append("text").text((n) => n.title);
  node.append("title").text((n) => `${n.title}: ${n.summary}`);
  svg.on("click", () => pick(null));

  let scale = 1;
  const zoom = d3.zoom().scaleExtent([0.25, 4]).on("zoom", ({ transform }) => {
    world.attr("transform", transform);
    if (transform.k !== scale) { scale = transform.k; labels(); }
  });
  svg.call(zoom).on("dblclick.zoom", null);
  canvas.append(el("div", { class: "zoom" }, ...[["−", "Umanji", () => svg.transition().duration(200).call(zoom.scaleBy, 1 / 1.5)], ["+", "Uvećaj", () => svg.transition().duration(200).call(zoom.scaleBy, 1.5)], ["Sve", "Prikaži celu mapu", () => fit()]]
    .map(([t, l, f]) => el("button", { class: "btn", type: "button", "aria-label": l, onclick: f }, t))));

  /** Natpis je uvek iste veličine na ekranu. Ispisuje se samo onaj koji ne prelazi preko većeg. */
  function labels() {
    const size = 12 / scale, taken = [];
    name.style("font-size", `${size}px`).style("stroke-width", `${4 / scale}px`).attr("y", (n) => n.r + size * 1.1);
    const hide = new Set();
    for (const n of nodes.filter(visible).sort((a, b) => b.r - a.r || a.title.localeCompare(b.title))) {
      const w = n.title.length * size * 0.58, b = [n.x - w / 2, n.y + n.r, n.x + w / 2, n.y + n.r + size * 1.5];
      if (taken.some((t) => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3])) hide.add(n); else taken.push(b);
    }
    node.classed("mute", (n) => hide.has(n));
  }
  function filter() {
    node.style("display", (n) => (visible(n) ? null : "none"));
    edge.style("display", (e) => (visible(e.source) && visible(e.target) ? null : "none"));
    labels();
  }
  function fit() {
    const all = nodes.filter(visible), { width, height } = canvas.getBoundingClientRect();
    if (!all.length || !width) return;
    const [x0, x1] = d3.extent(all, (n) => n.x), [y0, y1] = d3.extent(all, (n) => n.y), k = Math.max(0.25, Math.min(1.5, width / (x1 - x0 + 160), height / (y1 - y0 + 110)));
    svg.call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
  }
  /** Popunjenost svih krugova, i zbir gore desno. */
  function fill() {
    const pie = d3.arc().innerRadius(0).startAngle(0);
    part.attr("d", (n) => { const s = share(n); return s > 0 && s < 1 ? pie({ outerRadius: n.r, endAngle: s * 2 * Math.PI }) : null; });
    node.classed("full", (n) => n.problems.length > 0 && share(n) === 1);
    const count = rows.filter((r) => done.has(r.number)).length;
    total.replaceChildren("pređeno zadataka: ", el("b", {}, `${count}/${rows.length}`));
  }

  // ---------- izabrani pojam ----------
  function pick(n, move = false) {
    picked = n;
    if (n && !visible(n)) { shown.add(n.kind); kinds[Object.keys(KINDS).indexOf(n.kind)].setAttribute("aria-pressed", true); filter(); }
    world.classed("picked", !!n);
    node.classed("on", (m) => m === n).classed("near", (m) => !!n && n.near.has(m));
    edge.classed("near", (e) => !!n && (e.source === n || e.target === n));
    if (n && move) { const { width, height } = canvas.getBoundingClientRect(); svg.call(zoom.transform, d3.zoomIdentity.translate(width / 2, height / 2).scale(Math.max(scale, 1)).translate(-n.x, -n.y)); }
    try { history.replaceState(null, "", n ? `#${n.slug}` : location.pathname + location.search); } catch { /* file:// u nekim pregledačima */ }
    panel();
    side.scrollTop = 0;
  }
  function find() {
    const q = plain(search.value.trim());
    if (!q) return;
    const n = nodes.find((m) => plain(m.title) === q) ?? nodes.find((m) => plain(m.title).startsWith(q)) ?? nodes.find((m) => plain(m.title).includes(q));
    if (n) pick(n, true);
    search.setCustomValidity(n ? "" : "Nema takvog pojma."); search.reportValidity();
  }
  function mark(numbers, on) {
    const saved = progress.mark(numbers, on);
    done = progress.all();
    fill(); panel(saved ? "" : "Pregledač ne dozvoljava čuvanje, pa oznaka nije zapamćena.");
  }
  function panel(error = "") {
    const err = el("p", { class: "err", role: "alert" }, error);
    if (!picked) return side.replaceChildren(...overview(), err);
    const n = picked, got = n.problems.filter((p) => done.has(p)).length, all = got === n.problems.length;
    side.replaceChildren(
      el("p", { class: "group" }, n.groups.map((g) => KINDS[g]).join(", ")), el("h2", {}, n.title), el("p", {}, n.summary),
      el("p", {}, el("a", { href: `../concepts/${n.slug}.html` }, "Otvori objašnjenje")),
      el("h3", {}, `Pređeno ${got} od ${n.problems.length}`), el("div", { class: "meter" }, el("i", { style: `width: ${share(n) * 100}%` })),
      el("ul", {}, n.problems.map((p) => {
        const r = byNumber.get(p);
        return el("li", {}, el("input", { type: "checkbox", checked: done.has(p), "aria-label": `Pređeno: ${r.title}`, onchange: (e) => { const at = side.scrollTop; mark([p], e.target.checked); side.scrollTop = at; side.querySelector(`[data-n="${p}"]`)?.focus(); }, "data-n": p }), el("a", { href: `../${r.page}` }, `${p}. ${r.title}`), el("span", {}, r.difficulty));
      })),
      el("div", { class: "acts" }, el("button", { class: "btn", type: "button", onclick: () => mark(n.problems, !all) }, all ? "Skini sve oznake" : "Označi sve kao pređeno")),
      n.near.size ? el("h3", {}, "Povezani pojmovi") : "", el("div", { class: "tags" }, [...n.near].sort((a, b) => a.title.localeCompare(b.title)).map((m) => el("button", { class: "tag", type: "button", onclick: () => pick(m, true) }, m.title))), err);
  }
  /** Dok ništa nije izabrano: kako se čita, šta je započeto, i čuvanje oznaka u fajl. */
  function overview() {
    const started = nodes.filter((n) => n.kind !== "rust" && share(n) > 0 && share(n) < 1).sort((a, b) => share(b) - share(a) || b.problems.length - a.problems.length).slice(0, 8);
    const file = el("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: async () => {
      try {
        const data = JSON.parse(await file.files[0].text()), numbers = data?.predjeno;
        if (!Array.isArray(numbers) || !numbers.every((p) => byNumber.has(p))) throw new Error();
        mark(numbers, true);
      } catch { panel("Ovo nije fajl sa oznakama iz mape."); }
    } });
    return [
      el("h2", {}, "Izaberi pojam"), el("p", {}, "Klik na krug otvara njegove zadatke i ističe povezane pojmove. Mapa se prevlači, a točkićem se uvećava; tada se pojavljuju i natpisi manjih krugova."),
      el("p", {}, "Zadatak se označava ovde, ili dugmetom „Označi kao pređeno“ na njegovoj stranici."),
      started.length ? el("h3", {}, "Najbliže kraju") : "", el("ul", {}, started.map((n) => el("li", {}, el("button", { class: "tag", type: "button", onclick: () => pick(n, true) }, n.title), el("span", {}, `${n.problems.filter((p) => done.has(p)).length}/${n.problems.length}`)))),
      el("h3", {}, "Čuvanje oznaka"), el("p", {}, "Oznake su samo u ovom pregledaču i nestaju kad se obrišu njegovi podaci. Fajl ih prenosi na drugi računar; učitavanje dodaje, a ništa ne skida."),
      el("div", { class: "acts" }, el("button", { class: "btn", type: "button", onclick: () => {
        const url = URL.createObjectURL(new Blob([JSON.stringify({ predjeno: [...done].sort((a, b) => a - b) })], { type: "application/json" }));
        el("a", { href: url, download: "predjeni-zadaci.json" }).click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } }, "Sačuvaj u fajl"), el("button", { class: "btn", type: "button", onclick: () => file.click() }, "Učitaj iz fajla"), file)];
  }

  const refresh = () => { done = progress.all(); fill(); panel(); };
  addEventListener("storage", refresh);
  addEventListener("pageshow", (e) => { if (e.persisted) refresh(); });
  const fromHash = () => { const n = bySlug.get(decodeURIComponent(location.hash.slice(1))); if (n) pick(n, true); };
  addEventListener("hashchange", fromHash);
  addEventListener("resize", () => { if (!picked) fit(); });
  fill(); filter(); panel(); fit(); fromHash();
})();
