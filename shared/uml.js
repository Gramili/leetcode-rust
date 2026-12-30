// UML dijagrami: klase i sekvence, iz opisa bez položaja u pikselima. Koriste ih tabovi „UML“ i „Primeri“.
//
// Dijagram klasa: { rows: [["receipt", "Price"], ["Base", "Discount"]], classes: { Price: { kind: "trait", role: "Component",
// fields: ["cena: u32"], methods: ["amount(): u32"] } }, relations: [["Base", "implements", "Price"], ["Discount", "owns", "Price", "0"]] }.
// `null` u redu je prazno mesto. Vrste veza su u KINDS. Četvrti član veze je natpis (polje ili broj). Veza ka sebi je petlja.
// Dijagram sekvence: { actors: ["main", "Discount"], messages: [["main", "Discount", "amount()"], ["Discount", "main", "1800", "back"]] }.
(() => {
  const KINDS = {
    implements: { name: "implementira (impl Trait for)", dash: true, end: "triangle" },
    owns: { name: "poseduje (polje, Box, Vec)", start: "diamond full" },
    holds: { name: "drži, a ne poseduje sam (&, Rc, Arc)", start: "diamond" },
    knows: { name: "zna za (ključ, indeks, kanal)", end: "arrow" },
    uses: { name: "koristi (parametar, poziv)", dash: true, end: "arrow" },
    creates: { name: "pravi (vraća nov objekat)", dash: true, end: "arrow", tag: "«create»" },
  };
  const STEREO = { trait: "«trait»", struct: "", enum: "«enum»", fn: "«function»", type: "«type»" };
  const CH = 7.9, LINE = 19, PAD = 12, GAP_X = 36, LANE = 16;
  const width = (t) => String(t).length * CH;

  /** Položaji svih kutija, izlomljenih linija i natpisa. Baca grešku kad crtež ne bi bio čitljiv. */
  function classLayout(uml) {
    const fail = (t) => { throw new Error(`UML: ${t}`); };
    const names = uml.rows.flat().filter(Boolean), boxes = {};
    if (new Set(names).size !== names.length || String([...names].sort()) !== String(Object.keys(uml.classes).sort())) fail(`rows (${names}) i classes (${Object.keys(uml.classes)}) se ne slažu`);
    for (const name of names) {
      const c = uml.classes[name], fields = c.fields ?? [], methods = c.methods ?? [];
      if (!(c.kind in STEREO)) fail(`${name}: nepoznata vrsta „${c.kind}“`);
      const head = [STEREO[c.kind], c.title ?? name, c.role ? `(${c.role})` : ""].filter(Boolean), part = (l) => (l.length ? l.length * LINE + 10 : 0);
      const title = head.length * LINE + 10;
      boxes[name] = { name, ...c, head, fields, methods, title, split: title + part(fields), w: Math.max(110, ...[...head, ...fields, ...methods].map(width)) + 2 * PAD, h: title + part(fields) + part(methods) };
    }
    // Prazno mesto je široko kao prosečna kutija; red se rasporedi po celoj širini.
    const wide = uml.rows.map((r) => r.reduce((s, n) => s + (n ? boxes[n].w : 110), 0) + (r.length - 1) * GAP_X), W = Math.max(640, ...wide) + 40;
    if (W > 1180) fail(`širina ${Math.round(W)} je prevelika (najviše 1180); prebaci neku klasu u drugi red`);
    uml.rows.forEach((r, i) => {
      const room = (W - 40 - wide[i]) / r.length;
      let x = 20 + room / 2;
      for (const n of r) { const w = n ? boxes[n].w : 110; if (n) Object.assign(boxes[n], { x, row: i }); x += w + GAP_X + room; }
    });

    // Više „implements“ ka istom trait-u deli jednu strelicu, kao u knjigama.
    const rel = (uml.relations ?? []).map(([from, kind, to, label], i) => {
      if (!KINDS[kind]) fail(`nepoznata veza „${kind}“`);
      if (!boxes[from] || !boxes[to]) fail(`veza ${from} ${kind} ${to} vodi do klase koje nema`);
      return { from, kind, to, label: label ?? KINDS[kind].tag, group: kind === "implements" ? `i:${to}:${boxes[from].row > boxes[to].row}` : `r${i}` };
    });
    const mid = (n) => boxes[n].x + boxes[n].w / 2, side = rel.filter((r) => boxes[r.from].row === boxes[r.to].row), across = rel.filter((r) => boxes[r.from].row !== boxes[r.to].row);
    // Mesta na gornjoj i donjoj ivici: po jedno za svaku grupu, poređana prema drugom kraju.
    const ports = {};
    for (const r of across) {
      const up = boxes[r.from].row > boxes[r.to].row;
      for (const [me, other, edge] of [[r.from, r.to, up ? "top" : "bottom"], [r.to, r.from, up ? "bottom" : "top"]]) {
        const list = (ports[`${me}|${edge}`] ??= {}), id = `${r.group}`;
        (list[id] ??= []).push(mid(other));
      }
    }
    const portX = {}, taken = [];
    for (const [key, list] of Object.entries(ports)) {
      const [name, edge] = key.split("|"), b = boxes[name], gap = edge === "top" ? b.row - 1 : b.row;
      const order = Object.entries(list).map(([id, xs]) => [id, xs.reduce((a, x) => a + x, 0) / xs.length]).sort((a, c) => a[1] - c[1]);
      order.forEach(([id], i) => {
        let x = b.x + (b.w * (i + 1)) / (order.length + 1);
        // Tuđa uspravna linija na istom mestu u istom razmaku bi se stopila sa ovom.
        for (let n = 0; n < 6 && taken.some((t) => t.gap === gap && t.id !== id && Math.abs(t.x - x) < 9); n++) x += 13;
        if (x > b.x + b.w - 6) fail(`${name}: nema mesta za sve veze na jednoj ivici`);
        taken.push({ gap, id, x });
        portX[`${key}|${id}`] = x;
      });
    }
    const xOf = (n, edge, r) => portX[`${n}|${edge}|${r.group}`];
    const lanes = uml.rows.map(() => []);
    for (const r of across) {
      const up = boxes[r.from].row > boxes[r.to].row;
      r.x1 = xOf(r.from, up ? "top" : "bottom", r); r.x2 = xOf(r.to, up ? "bottom" : "top", r);
      const near = up ? boxes[r.from].row - 1 : boxes[r.from].row, far = up ? boxes[r.to].row : boxes[r.to].row - 1;
      const blocked = (x, a, b) => names.some((n) => boxes[n].row > Math.min(a, b) && boxes[n].row <= Math.max(a, b) && x > boxes[n].x - 6 && x < boxes[n].x + boxes[n].w + 6);
      r.gap = !blocked(r.x2, near, far) ? near : !blocked(r.x1, near, far) ? far : fail(`veza ${r.from} ${r.kind} ${r.to} prolazi kroz red između; pomeri klase`);
      const straight = rel.filter((q) => q.group === r.group).length === 1 && Math.abs(r.x1 - r.x2) < 14;
      if (straight) r.x2 = r.x1 = r.x1 > boxes[r.to].x + 8 && r.x1 < boxes[r.to].x + boxes[r.to].w - 8 ? r.x1 : r.x2;
      r.straight = straight;
      if (!straight && !lanes[r.gap].includes(r.group)) lanes[r.gap].push(r.group);
    }
    let y = 16;
    uml.rows.forEach((r, i) => {
      const tall = Math.max(...r.filter(Boolean).map((n) => boxes[n].h));
      // Klase u redu stoje uz donju ivicu reda kad je red prvi, a inače uz gornju: strelice su tada najkraće.
      for (const n of r) if (n) boxes[n].y = i === 0 ? y + tall - boxes[n].h : y;
      y += tall; lanes[i].top = y; y += 62 + Math.max(0, lanes[i].length - 1) * LANE;
    });
    const H = lanes.at(-1).top + 18, lines = [], labels = [];
    for (const r of across) {
      const a = boxes[r.from], b = boxes[r.to], up = a.row > b.row, y1 = up ? a.y : a.y + a.h, y2 = up ? b.y + b.h : b.y;
      const lane = lanes[r.gap].top + 31 + lanes[r.gap].indexOf(r.group) * LANE;
      lines.push({ kind: r.kind, group: r.group, points: r.straight ? [[r.x1, y1], [r.x1, y2]] : [[r.x1, y1], [r.x1, lane], [r.x2, lane], [r.x2, y2]] });
      if (r.label) labels.push({ x: r.x1 + 9, y: up ? y1 - 9 : y1 + 22, text: r.label, anchor: "start" });
    }
    const pairs = {};
    for (const r of side) {
      const a = boxes[r.from], b = boxes[r.to];
      if (a === b) {
        const x = a.x + a.w, top = a.y + 14, bottom = a.y + Math.min(a.h - 12, 48);
        lines.push({ kind: r.kind, group: r.group, points: [[x, top], [x + 24, top], [x + 24, bottom], [x, bottom]] });
        if (r.label) labels.push({ x: x + 30, y: (top + bottom) / 2 + 4, text: r.label, anchor: "start" });
        continue;
      }
      const key = [r.from, r.to].sort().join("|"), n = (pairs[key] = (pairs[key] ?? 0) + 1) - 1, right = a.x < b.x;
      const low = Math.max(a.y, b.y), high = Math.min(a.y + a.h, b.y + b.h), at = low + Math.min(24, (high - low) / 2) + n * 28;
      if (at > high - 4) fail(`${r.from} i ${r.to}: nema mesta za još jednu vezu`);
      const p = [[right ? a.x + a.w : a.x, at], [right ? b.x : b.x + b.w, at]];
      lines.push({ kind: r.kind, group: r.group, points: p });
      if (r.label) { const room = Math.abs(p[0][0] - p[1][0]); if (width(r.label) > room - 4) fail(`natpis „${r.label}“ ne staje između ${r.from} i ${r.to}`); labels.push({ x: (p[0][0] + p[1][0]) / 2, y: at - 7, text: r.label, anchor: "middle" }); }
    }

    // Provere: linija kroz kutiju, natpis preko kutije, linije ili drugog natpisa, i dve stopljene linije.
    const all = names.map((n) => boxes[n]), segs = lines.flatMap((l) => l.points.slice(1).map((p, i) => ({ l, a: l.points[i], b: p })));
    const rect = (s) => ({ x: Math.min(s.a[0], s.b[0]), y: Math.min(s.a[1], s.b[1]), w: Math.abs(s.a[0] - s.b[0]), h: Math.abs(s.a[1] - s.b[1]) });
    const hit = (p, q, m = 0) => p.x < q.x + q.w - m && q.x < p.x + p.w - m && p.y < q.y + q.h - m && q.y < p.y + p.h - m;
    for (const s of segs) for (const b of all) { const r = rect(s); if (hit({ x: r.x - 0.1, y: r.y - 0.1, w: r.w + 0.2, h: r.h + 0.2 }, b, 2)) fail(`linija (${s.l.group}, ${s.l.kind}) prolazi kroz ${b.name}`); }
    for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) {
      const p = rect(segs[i]), q = rect(segs[j]);
      if (segs[i].l.group === segs[j].l.group || (p.w > 0) !== (q.w > 0)) continue;
      const near = p.w > 0 ? Math.abs(p.y - q.y) < 5 && p.x < q.x + q.w && q.x < p.x + p.w : Math.abs(p.x - q.x) < 5 && p.y < q.y + q.h && q.y < p.y + p.h;
      if (near) fail(`dve veze se stapaju (${segs[i].l.kind} i ${segs[j].l.kind}); promeni redosled klasa`);
    }
    const area = (t) => ({ x: t.anchor === "middle" ? t.x - width(t.text) / 2 : t.x, y: t.y - 11, w: width(t.text), h: 14 });
    labels.forEach((t, i) => {
      const r = area(t);
      if (r.x < 2 || r.x + r.w > W - 2) fail(`natpis „${t.text}“ izlazi sa crteža`);
      if (all.some((b) => hit(r, b))) fail(`natpis „${t.text}“ prelazi preko klase`);
      if (segs.some((s) => { const q = rect(s); return hit(r, { x: q.x - 1, y: q.y - 1, w: q.w + 2, h: q.h + 2 }); })) fail(`linija prelazi preko natpisa „${t.text}“`);
      if (labels.some((o, j) => j > i && hit(r, area(o)))) fail(`natpis „${t.text}“ prelazi preko drugog natpisa`);
    });
    return { W, H, boxes: all, lines, labels, kinds: [...new Set(rel.map((r) => r.kind))] };
  }

  function sequenceLayout({ actors, messages }) {
    const fail = (t) => { throw new Error(`UML sekvenca: ${t}`); };
    if (actors.length < 2 || messages.length < 3) fail("treba bar dva učesnika i tri poruke");
    const at = Object.fromEntries(actors.map((a, i) => [a, i])), gaps = Array(actors.length).fill(60);
    for (let i = 1; i < actors.length; i++) gaps[i] = (width(actors[i]) + width(actors[i - 1])) / 2 + 50;
    for (const [from, to, text, how] of messages) {
      if (at[from] == null || at[to] == null) fail(`poruka „${text}“ nema poznatog učesnika`);
      if (how && how !== "back") fail(`nepoznata vrsta „${how}“`);
      const lo = Math.min(at[from], at[to]), hi = Math.max(at[from], at[to]), need = width(text) + 34;
      if (lo === hi) { if (lo + 1 < actors.length) gaps[lo + 1] = Math.max(gaps[lo + 1], need + 20); continue; }
      const have = gaps.slice(lo + 1, hi + 1).reduce((a, b) => a + b, 0);
      if (need > have) for (let k = lo + 1; k <= hi; k++) gaps[k] += (need - have) / (hi - lo);
    }
    const xs = []; let x = width(actors[0]) / 2 + 34;
    actors.forEach((a, i) => { if (i) x += gaps[i]; xs.push(x); });
    const tail = Math.max(width(actors.at(-1)) / 2 + 34, ...messages.filter(([f, t]) => f === t && f === actors.at(-1)).map((m) => width(m[2]) + 50));
    const W = Math.max(640, x + tail), shift = (W - x - tail) / 2;
    if (W > 1180) fail(`širina ${Math.round(W)} je prevelika; skrati poruke`);
    return { W, H: 74 + messages.length * 34 + 14, actors: actors.map((name, i) => ({ name, x: xs[i] + shift, w: width(name) + 28 })),
      messages: messages.map(([from, to, text, how], i) => ({ x1: xs[at[from]] + shift, x2: xs[at[to]] + shift, y: 84 + i * 34, text, back: how === "back" })) };
  }

  // ---------- crtanje ----------
  const NS = "http://www.w3.org/2000/svg";
  const node = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n; };
  const canvas = (W, H, label) => node("svg", { viewBox: `0 0 ${W} ${H}`, class: "uml", role: "img", "aria-label": label, style: `max-width:${W}px` });
  /** Završetak linije u tački p, okrenut od susedne tačke q. */
  function ending(what, [x, y], [qx, qy]) {
    const len = Math.hypot(x - qx, y - qy) || 1, ux = (x - qx) / len, uy = (y - qy) / len, at = (back, out) => `${x - ux * back - uy * out},${y - uy * back + ux * out}`;
    if (what === "triangle") return node("polygon", { points: `${x},${y} ${at(14, 8)} ${at(14, -8)}`, class: "hollow" });
    if (what === "arrow") return node("polyline", { points: `${at(10, 6)} ${x},${y} ${at(10, -6)}`, class: "wire" });
    return node("polygon", { points: `${x},${y} ${at(9, 5.5)} ${at(18, 0)} ${at(9, -5.5)}`, class: what === "diamond full" ? "full" : "hollow" });
  }
  function classSvg(uml, label = "UML dijagram klasa") {
    const { W, H, boxes, lines, labels } = classLayout(uml), svg = canvas(W, H, label);
    for (const l of lines) {
      const k = KINDS[l.kind], p = l.points;
      svg.append(node("polyline", { points: p.map((q) => q.join(",")).join(" "), class: `wire${k.dash ? " dash" : ""}` }));
      if (k.start) svg.append(ending(k.start, p[0], p[1]));
      if (k.end) svg.append(ending(k.end, p.at(-1), p.at(-2)));
    }
    for (const b of boxes) {
      const g = node("g", { class: `class ${b.kind}`, transform: `translate(${b.x},${b.y})` });
      g.append(node("rect", { width: b.w, height: b.h, rx: 4 }), node("rect", { width: b.w, height: b.title, rx: 4, class: "head" }));
      b.head.forEach((t, i) => g.append(node("text", { x: b.w / 2, y: 19 + i * LINE, "text-anchor": "middle", class: /^[«(]/.test(t) ? "soft" : "name" }, t)));
      for (const [list, top] of [[b.fields, b.title], [b.methods, b.split]]) {
        if (list.length) g.append(node("line", { x1: 0, x2: b.w, y1: top, y2: top }));
        list.forEach((t, i) => g.append(node("text", { x: PAD, y: top + 19 + i * LINE }, t)));
      }
      svg.append(g);
    }
    for (const t of labels) svg.append(node("text", { x: t.x, y: t.y, "text-anchor": t.anchor, class: "soft" }, t.text));
    return svg;
  }
  function sequenceSvg(seq, label = "UML dijagram sekvence") {
    const { W, H, actors, messages } = sequenceLayout(seq), svg = canvas(W, H, label);
    for (const a of actors) {
      svg.append(node("line", { x1: a.x, x2: a.x, y1: 46, y2: H - 6, class: "life" }));
      const g = node("g", { class: "class" });
      g.append(node("rect", { x: a.x - a.w / 2, y: 12, width: a.w, height: 34, rx: 4, class: "head" }), node("text", { x: a.x, y: 34, "text-anchor": "middle", class: "name" }, a.name));
      svg.append(g);
    }
    for (const m of messages) {
      const self = m.x1 === m.x2, p = self ? [[m.x1, m.y - 6], [m.x1 + 24, m.y - 6], [m.x1 + 24, m.y + 8], [m.x1, m.y + 8]] : [[m.x1, m.y], [m.x2, m.y]];
      svg.append(node("polyline", { points: p.map((q) => q.join(",")).join(" "), class: `wire${m.back ? " dash" : ""}` }), ending("arrow", p.at(-1), p.at(-2)),
        node("text", self ? { x: m.x1 + 32, y: m.y + 5 } : { x: (m.x1 + m.x2) / 2, y: m.y - 7, "text-anchor": "middle" }, m.text));
    }
    return svg;
  }
  /** Objašnjenje strelica: samo one koje su na crtežu. */
  function legend(uml) {
    const box = document.createElement("ul");
    box.className = "uml-legend";
    for (const kind of classLayout(uml).kinds) {
      const k = KINDS[kind], li = document.createElement("li"), svg = node("svg", { viewBox: "0 0 60 20", class: "uml", "aria-hidden": "true" });
      svg.append(node("line", { x1: 3, x2: 57, y1: 10, y2: 10, class: `wire${k.dash ? " dash" : ""}` }));
      if (k.start) svg.append(ending(k.start, [3, 10], [57, 10]));
      if (k.end) svg.append(ending(k.end, [57, 10], [3, 10]));
      li.append(svg, k.name);
      box.append(li);
    }
    return box;
  }

  /** Provera uz kod: imena klasa, polja, metoda i poziva postoje, a svaka veza „implementira“ ima svoj `impl`. */
  function check(uml, source) {
    const code = source.replace(/\/\/.*/g, ""), has = (w) => new RegExp(`\\b${w}\\b`).test(code), first = (t) => /[A-Za-z_]\w*/.exec(t)?.[0];
    const fail = (t) => { throw new Error(`UML: ${t}`); };
    classLayout(uml);
    for (const [name, c] of Object.entries(uml.classes)) {
      const word = { trait: "trait", struct: "struct", enum: "enum", fn: "fn", type: "type" }[c.kind];
      if (!new RegExp(`\\b${word}\\s+${name}\\b`).test(code)) fail(`u kodu nema „${word} ${name}“`);
      for (const m of [...(c.fields ?? []), ...(c.methods ?? [])]) { const w = first(m); if (w && !/^\d/.test(m) && !has(w)) fail(`${name}: „${w}“ ne postoji u kodu`); }
      for (const m of c.methods ?? []) if (!new RegExp(`\\bfn\\s+${first(m)}\\b`).test(code)) fail(`${name}: u kodu nema „fn ${first(m)}“`);
    }
    // `impl<T: A> Trait<X> for Tip<T>`: zaglavlje do vitičaste zagrade, u jednom ili više redova.
    const impls = [...code.matchAll(/\bimpl\b([^{;]*?)\bfor\b([^{;]*)\{/g)].map((m) => [m[1], m[2]]);
    for (const [from, kind, to] of uml.relations ?? []) if (kind === "implements" && !impls.some(([t, s]) => new RegExp(`\\b${to}\\b`).test(t) && new RegExp(`\\b${from}\\b`).test(s))) fail(`u kodu nema „impl ${to} for ${from}“`);
  }
  function checkSequence(seq, source) {
    sequenceLayout(seq);
    for (const [, , text, how] of seq.messages) {
      const call = /^(?:\w+(?:::|\.))*(\w+)\(/.exec(text)?.[1];
      if (!how && (!call || !new RegExp(`\\b${call}\\b`).test(source))) throw new Error(`UML sekvenca: poziv „${text}“ ne postoji u kodu (povratna vrednost ima četvrti član "back")`);
    }
  }
  LC.uml = { classLayout, sequenceLayout, classSvg, sequenceSvg, legend, check, checkSequence };
})();
