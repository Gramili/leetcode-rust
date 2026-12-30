// Zajednički motor za sve zadatke: tabovi, plejer, scena, Rust kod, poređenje.
//
// Ideja: rešenje je niz kadrova (frames), a svaki kadar je POTPUN opis stanja.
// draw(frame, input) vraća spisak oznaka (marks) za taj kadar; motor sam animira
// razliku između dva kadra. Zato korak unazad i skok na bilo koji kadar rade
// bez ikakvog dodatnog koda. Opis formata je u CLAUDE.md.
(() => {
  const W = 760;
  const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DUR = reduced ? 0 : 420;
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "html") n.innerHTML = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids.filter((k) => k != null));
    return n;
  };

  // ---------- oznake ----------
  // Konstruktori vraćaju obične objekte; `key` povezuje isti predmet kroz kadrove.
  const mark = {
    cell: (key, x, y, w, h, text, o = {}) => ({ type: "cell", key, x, y, w, h, text, ...o }),
    /** Šestougao u kutiji w × h, sa ravnim vrhom i dnom (za jezgro heksagonalne arhitekture). */
    hex: (key, x, y, w, h, text, o = {}) => ({ type: "hex", key, x, y, w, h, text, ...o }),
    text: (key, x, y, text, o = {}) => ({ type: "text", key, x, y, text, ...o }),
    pointer: (key, x, y, text, o = {}) => ({ type: "pointer", key, x, y, text, ...o }),
    arc: (key, x1, x2, y, o = {}) => ({ type: "arc", key, x: 0, y: 0, x1, x2, y1: y, ...o }),
    link: (key, x1, y1, x2, y2, o = {}) => ({ type: "link", key, x: 0, y: 0, x1, y1, x2, y2, ...o }),
  };
  const cls = (m) => `mark ${m.type} ${m.type === "arc" || m.type === "link" ? "line" : ""} s-${m.state || "idle"} ${m.cls || ""}`;
  const path = (m) => {
    if (m.type === "link") {
      const line = `M${m.x1},${m.y1}L${m.x2},${m.y2}`;
      if (!m.arrow) return line;
      const a = Math.atan2(m.y2 - m.y1, m.x2 - m.x1), tip = (d) => `${m.x2 - 8 * Math.cos(a + d)},${m.y2 - 8 * Math.sin(a + d)}`;
      return `${line}M${tip(0.55)}L${m.x2},${m.y2}L${tip(-0.55)}`;
    }
    const lift = m.lift ?? Math.min(64, 22 + Math.abs(m.x2 - m.x1) * 0.12);
    return `M${m.x1},${m.y1}C${m.x1},${m.y1 - lift * 1.3} ${m.x2},${m.y1 - lift * 1.3} ${m.x2},${m.y1}`;
  };

  // ---------- binarno stablo ----------
  // Čvor je { id, val, left, right }; id ostaje isti dok se stablo menja, pa služi i kao key.
  const tree = {
    /** LeetCode zapis po nivoima, npr. "1, null, 2, 3". Vraća koren ili null. */
    parse(text) {
      const items = text.replace(/[[\]\s]/g, "").split(",").filter(Boolean).map((t) => {
        if (t === "null") return null;
        if (!/^-?\d+$/.test(t)) throw new Error(`"${t}" nije ceo broj ni null`);
        return Number(t);
      });
      if (!items.length || items[0] === null) { if (items.length > 1) throw new Error("Prazan koren ne može da ima decu"); return null; }
      let next = 0;
      const node = () => { const val = items[next++]; return val == null ? null : { id: next - 1, val, left: null, right: null }; };
      const root = node(), waiting = [root];
      for (const n of waiting) for (const side of ["left", "right"]) if ((n[side] = node())) waiting.push(n[side]);
      if (next < items.length) throw new Error("Višak vrednosti: nema čvora kome bi pripale");
      return root;
    },
    /** Obrnuto od parse, bez praznih mesta na kraju. */
    format(root) {
      const out = [], waiting = [root];
      for (const n of waiting) { out.push(n ? n.val : null); if (n) waiting.push(n.left, n.right); }
      while (out.length && out.at(-1) === null) out.pop();
      return out.map(String).join(", ");
    },
    /** Čvorovi redom obilaska levo, koren, desno. */
    inorder: (n) => (n ? [...tree.inorder(n.left), n, ...tree.inorder(n.right)] : []),
    /**
     * Mesta čvorova: svaki dobija svoju kolonu po redu obilaska, pa se nikad ne preklapaju, a kod
     * stabla pretrage su vrednosti sleva nadesno uređene. Vraća Map id -> { node, x, y, depth, parent }.
     */
    place(root, { x = W / 2, y = 40, width = W - 80, dx = 56, dy = 62 } = {}) {
      const order = tree.inorder(root), step = Math.min(dx, order.length > 1 ? width / (order.length - 1) : dx);
      const column = new Map(order.map((n, i) => [n.id, x + (i - (order.length - 1) / 2) * step])), out = new Map();
      const walk = (n, depth, parent) => { if (!n) return; out.set(n.id, { node: n, x: column.get(n.id), y: y + depth * dy, depth, parent }); walk(n.left, depth + 1, n.id); walk(n.right, depth + 1, n.id); };
      walk(root, 0, null);
      return out;
    },
    /** Oznake za celo stablo. `look(node)` vraća dodatke za čvor: { state, sub, edge }. `key` razdvaja više stabala. */
    marks: (root, options) => treeMarks(tree.place, root, options),
  };
  function treeMarks(place, root, { key = "", size = 36, look = () => ({}), ...where } = {}) {
    const spots = place(root, where), edges = [], nodes = [];
    for (const { node, x, y, parent } of spots.values()) {
      const { edge, ...o } = look(node), p = spots.get(parent);
      if (p) {
        const a = Math.atan2(y - p.y, x - p.x), r = size / 2 + 1;
        edges.push(mark.link(`${key}e${node.id}`, p.x + r * Math.cos(a), p.y + r * Math.sin(a), x - r * Math.cos(a), y - r * Math.sin(a), { state: edge }));
      }
      nodes.push(mark.cell(`${key}n${node.id}`, x - size / 2, y - size / 2, size, size, node.val, { round: true, size: String(node.val).length > 3 ? 12 : 16, ...o }));
    }
    return [...edges, ...nodes];
  }

  // ---------- stablo sa proizvoljnim brojem dece ----------
  // Čvor je { id, val, children }; isti oblik zapisa kao na LeetCode-u: posle korena i posle dece svakog čvora ide null.
  const nary = {
    /** Npr. "1, null, 3, 2, 4, null, 5, 6". Vraća koren ili null. */
    parse(text) {
      const items = text.replace(/[[\]\s]/g, "").split(",").filter(Boolean).map((t) => {
        if (t === "null") return null;
        if (!/^-?\d+$/.test(t)) throw new Error(`"${t}" nije ceo broj ni null`);
        return Number(t);
      });
      if (!items.length) return null;
      if (items[0] === null) throw new Error("Prazan koren ne može da ima decu");
      if (items.length > 1 && items[1] !== null) throw new Error("Posle korena ide null");
      let id = 0;
      const node = (val) => ({ id: id++, val, children: [] }), root = node(items[0]), waiting = [root];
      let at = 0;
      for (const val of items.slice(2)) {
        if (val === null) { at++; continue; }
        if (!waiting[at]) throw new Error("Višak vrednosti: nema čvora kome bi pripale");
        const child = node(val);
        waiting[at].children.push(child); waiting.push(child);
      }
      return root;
    },
    /** Obrnuto od parse, bez praznih mesta na kraju. */
    format(root) {
      if (!root) return "";
      const out = [root.val, null], waiting = [root];
      for (const n of waiting) { for (const c of n.children) { out.push(c.val); waiting.push(c); } out.push(null); }
      while (out.at(-1) === null) out.pop();
      return out.map(String).join(", ");
    },
    /** Čvorovi po nivoima: [[koren], [deca], ...]. */
    levels(root) {
      const out = [];
      for (let level = root ? [root] : []; level.length; level = level.flatMap((n) => n.children)) out.push(level);
      return out;
    },
    /** Svaki list dobija svoju kolonu, a roditelj stoji na sredini svoje dece. Vraća isto što i tree.place. */
    place(root, { x = W / 2, y = 40, width = W - 80, dx = 56, dy = 62 } = {}) {
      const out = new Map(), columns = new Map();
      let leaves = 0;
      const column = (n) => {
        const own = n.children.map(column), at = own.length ? (own[0] + own.at(-1)) / 2 : leaves++;
        columns.set(n.id, at);
        return at;
      };
      if (root) column(root);
      const step = Math.min(dx, leaves > 1 ? width / (leaves - 1) : dx);
      const walk = (n, depth, parent) => {
        out.set(n.id, { node: n, x: x + (columns.get(n.id) - (leaves - 1) / 2) * step, y: y + depth * dy, depth, parent });
        for (const c of n.children) walk(c, depth + 1, n.id);
      };
      if (root) walk(root, 0, null);
      return out;
    },
    /** Oznake kao tree.marks, sa istim `look`, `key` i `size`. */
    marks: (root, options) => treeMarks(nary.place, root, options),
  };

  /** Tačke šestougla: ravni vrh i dno, šiljci levo i desno, u kutiji w × h. */
  const hexPoints = (w, h) => [[w / 4, 0], [(3 * w) / 4, 0], [w, h / 2], [(3 * w) / 4, h], [w / 4, h], [0, h / 2]].map((p) => p.join(",")).join(" ");
  function render(svg, marks, animate) {
    const t = d3.transition().duration(animate ? DUR : 0).ease(d3.easeCubicOut);
    const at = (m) => `translate(${m.x},${m.y})`;
    const sel = svg.selectAll("g.mark").data(marks, function (m) { return m ? m.type + ":" + m.key : this.dataset.k; });
    sel.exit().transition(t).style("opacity", 0).remove();
    const enter = sel.enter().append("g").attr("data-k", (m) => m.type + ":" + m.key)
      .attr("transform", (m) => (m.from ? at(m.from) : at(m))).style("opacity", 0);
    enter.each(function (m) {
      const g = d3.select(this);
      if (m.type === "cell") { g.append("rect").attr("class", "shape").attr("rx", m.round ? m.h / 2 : 6).attr("width", m.w).attr("height", m.h); g.append("text").attr("class", "val"); g.append("text").attr("class", "sub"); }
      if (m.type === "hex") { g.append("polygon").attr("class", "shape"); g.append("text").attr("class", "val"); g.append("text").attr("class", "sub"); }
      if (m.type === "text") g.append("text");
      if (m.type === "pointer") { g.append("path").attr("class", "shape"); g.append("text"); }
      if (m.type === "arc" || m.type === "link") g.append("path").attr("class", "shape").attr("d", path(m));
    });
    const all = enter.merge(sel).order().attr("class", cls);
    all.transition(t).attr("transform", at).style("opacity", (m) => (m.state === "dim" ? 0.38 : 1));
    all.each(function (m) {
      const g = d3.select(this);
      if (m.type === "cell") {
        g.select("rect").transition(t).attr("width", m.w).attr("height", m.h);
        g.select(".val").attr("x", m.w / 2).attr("y", m.h / 2).attr("dy", ".35em").attr("text-anchor", "middle")
          .style("font-size", (m.size || 20) + "px").style("font-weight", 600).text(m.text);
        g.select(".sub").attr("x", m.w / 2).attr("y", m.h + 17).attr("text-anchor", "middle").text(m.sub ?? "");
      } else if (m.type === "hex") {
        g.select("polygon").transition(t).attr("points", hexPoints(m.w, m.h));
        g.select(".val").attr("x", m.w / 2).attr("y", m.h / 2).attr("dy", ".35em").attr("text-anchor", "middle")
          .style("font-size", (m.size || 20) + "px").style("font-weight", 600).text(m.text);
        g.select(".sub").attr("x", m.w / 2).attr("y", m.h + 17).attr("text-anchor", "middle").text(m.sub ?? "");
      } else if (m.type === "text") {
        g.select("text").attr("text-anchor", m.anchor || "start").style("font-size", (m.size || 16) + "px").text(m.text);
      } else if (m.type === "pointer") {
        const s = m.down ? -1 : 1;
        g.select("path").attr("d", `M0,0L-8,${13 * s}L8,${13 * s}Z`);
        g.select("text").attr("text-anchor", "middle").attr("y", m.down ? -20 : 30).style("font-size", "15px").style("font-weight", 700).text(m.text);
      } else g.select("path").transition(t).attr("d", path(m));
    });
  }

  // ---------- Rust ----------
  const TOKEN = /(\/\/.*)|("(?:[^"\\]|\\.)*"|\bb'(?:[^'\\]|\\.)'|'(?:[^'\\]|\\.)')|\b(use|pub|fn|let|mut|for|in|if|else|while|loop|match|return|impl|struct|enum|const|break|continue|as|mod|move|ref|self|Self|true|false)\b|\b([A-Z]\w*|i8|i16|i32|i64|i128|u8|u16|u32|u64|usize|isize|bool|char|str|f64)\b|\b(\d[\d_]*)\b/g;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const paint = (line) => {
    let out = "", last = 0;
    for (const m of line.matchAll(TOKEN)) {
      const c = m[1] ? "com" : m[2] ? "num" : m[3] ? "kw" : m[4] ? "ty" : "num";
      out += esc(line.slice(last, m.index)) + `<span class="t-${c}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + esc(line.slice(last));
  };
  // SQL: ključne reči bez obzira na veličinu slova, stringovi, komentari i brojevi.
  const SQL_TOKEN = /(--.*)|('(?:[^']|'')*')|\b(select|from|where|join|left|right|inner|outer|on|as|and|or|not|null|is|in|order|by|group|having|limit|offset|distinct|desc|asc|with|case|when|then|else|end|over|partition|union|all|exists|between|like|function|returns|return|begin|create|if|count|max|min|sum|avg|dense_rank|rank|row_number|lead|lag)\b|\b(\d+)\b/gi;
  const paintSql = (line) => {
    let out = "", last = 0;
    for (const m of line.matchAll(SQL_TOKEN)) {
      const c = m[1] ? "com" : m[2] ? "ty" : m[3] ? "kw" : "num";
      out += esc(line.slice(last, m.index)) + `<span class="t-${c}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + esc(line.slice(last));
  };
  // Shell: komentari (#), stringovi, naredbe i ključne reči, promenljive i brojevi.
  const SH_TOKEN = /(#.*)|("(?:[^"\\]|\\.)*"|'[^']*')|\b(if|then|else|elif|fi|for|in|do|done|while|until|case|esac|function|return|exit|local|read|echo|printf|cat|tr|sort|uniq|awk|sed|grep|head|tail|cut|paste|wc|seq|set|shift|NR|NF)\b|(\$\w+|\b\d+\b)/g;
  const paintSh = (line) => {
    let out = "", last = 0;
    for (const m of line.matchAll(SH_TOKEN)) {
      const c = m[1] ? "com" : m[2] ? "ty" : m[3] ? "kw" : "num";
      out += esc(line.slice(last, m.index)) + `<span class="t-${c}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + esc(line.slice(last));
  };
  /**
   * SQL tabele. Ulaz je „Ime: red | red ; Ime2: red“; schema je { Ime: [[kolona, "int" ili "text"], ...] }.
   * Tekst nema razmaka, a „null“ je NULL. Tabela se crta kao mreža polja, kao matrica u zadatku 0097.
   */
  const sql = {
    parse(text, schema) {
      const out = {};
      for (const part of text.split(";").map((s) => s.trim()).filter(Boolean)) {
        const i = part.indexOf(":"), name = i < 0 ? "" : part.slice(0, i).trim(), cols = schema[name];
        if (!cols) throw new Error(`„${part.slice(0, 24)}“: tabela mora da bude Ime: redovi; imena su ${Object.keys(schema).join(", ")}`);
        if (out[name]) throw new Error(`tabela ${name} je navedena dva puta`);
        out[name] = part.slice(i + 1).split("|").map((r) => r.trim()).filter(Boolean).map((r) => {
          const cells = r.split(/\s+/);
          if (cells.length !== cols.length) throw new Error(`${name}: red „${r}“ ima ${cells.length} vrednosti, a tabela ima ${cols.length} kolona`);
          return cells.map((v, k) => {
            if (v === "null") return null;
            if (cols[k][1] === "int") { if (!/^-?\d+$/.test(v)) throw new Error(`${name}.${cols[k][0]}: „${v}“ nije ceo broj`); return Number(v); }
            return v;
          });
        });
      }
      for (const name of Object.keys(schema)) out[name] ??= [];
      return out;
    },
    /** Tabela kao oznake: naslov, imena kolona, pa redovi. `look(r)` daje { state } za red r. Visina: sql.height(n). */
    table(key, x, y, name, cols, rows, { look = () => ({}), cw = 96 } = {}) {
      const RH = 30, out = [mark.text(key + "t", x, y, name, { cls: "label", size: 14 })];
      cols.forEach(([c], k) => out.push(mark.text(`${key}h${k}`, x + k * cw + (cw - 4) / 2, y + 22, c, { anchor: "middle", cls: "label", size: 12 })));
      rows.forEach((row, r) => row.forEach((v, k) => out.push(mark.cell(`${key}${r}_${k}`, x + k * cw, y + 30 + r * RH, cw - 4, RH - 4, v == null ? "null" : String(v), { size: 13, state: look(r).state ?? "idle" }))));
      return out;
    },
    height: (n) => 36 + n * 30,
  };
  /**
   * Shell: ulaz i izlaz su redovi teksta (file.txt, stdout). Jedan red je jedna ćelija širine w; prazan red piše „(prazan)“.
   * `look(r)` daje { state } za red r. Visina: text.height(n).
   */
  const text = {
    lines(key, x, y, name, rows, { look = () => ({}), w = 330 } = {}) {
      const RH = 24, out = [mark.text(key + "t", x, y, name, { cls: "label", size: 14 })];
      rows.forEach((v, r) => out.push(mark.cell(`${key}${r}`, x, y + 20 + r * RH, w, RH - 4, v === "" ? "(prazan)" : String(v), { size: 13, state: look(r).state ?? "idle" })));
      return out;
    },
    height: (n) => 36 + n * 26,
  };
  /**
   * Kutije i strelice za obrasce i arhitekturu. Tekst koji ne staje u kutiju je greška, a ne ružna slika.
   * Širina znaka je 0,6 visine slova (JetBrains Mono).
   */
  const diagram = {
    width: (t, size = 14) => String(t).length * size * 0.6,
    /** Kutija sa naslovom i, po potrebi, redovima ispod njega. `b` je { x, y, w, h }. Vraća spisak oznaka. */
    box(key, b, title, { lines = [], size = 14, small = 12, ...o } = {}) {
      for (const [t, z] of [[title, size], ...lines.map((l) => [l, small])]) if (diagram.width(t, z) > b.w - 10) throw new Error(`kutija ${key}: „${t}“ ne staje u širinu ${b.w}`);
      if (!lines.length) return [mark.cell(key, b.x, b.y, b.w, b.h, title, { size, ...o })];
      const step = small + 6, top = b.y + (b.h - size - 4 - lines.length * step) / 2 + size;
      if (top - size < b.y) throw new Error(`kutija ${key}: ${lines.length} redova ne staje u visinu ${b.h}`);
      return [mark.cell(key, b.x, b.y, b.w, b.h, "", o),
        mark.text(`${key}_t`, b.x + b.w / 2, top, title, { anchor: "middle", size, cls: "strong", state: o.state === "dim" ? "dim" : undefined }),
        ...lines.map((l, i) => mark.text(`${key}_l${i}`, b.x + b.w / 2, top + 4 + (i + 1) * step - 2, l, { anchor: "middle", size: small, state: o.state === "dim" ? "dim" : undefined }))];
    },
    /** Strelica od ivice kutije `a` do ivice kutije `b`. `shift` je pomera uporedo (za poziv i povratak); `label` stoji na sredini. */
    wire(key, a, b, { label, shift = 0, labelSize = 12, labelDy, arrow = true, ...o } = {}) {
      const c = (r) => [r.x + r.w / 2, r.y + r.h / 2], [ax, ay] = c(a), [bx, by] = c(b), len = Math.hypot(bx - ax, by - ay) || 1;
      const ux = (bx - ax) / len, uy = (by - ay) / len, sx = -uy * shift, sy = ux * shift;
      const edge = (r, dx, dy) => Math.min(dx ? (r.w / 2 - Math.sign(dx) * sx) / Math.abs(dx) : Infinity, dy ? (r.h / 2 - Math.sign(dy) * sy) / Math.abs(dy) : Infinity);
      const ta = edge(a, ux, uy) + 2, tb = edge(b, -ux, -uy) + 3;
      const x1 = ax + sx + ux * ta, y1 = ay + sy + uy * ta, x2 = bx + sx - ux * tb, y2 = by + sy - uy * tb;
      return [mark.link(key, x1, y1, x2, y2, { arrow, ...o }),
        ...(label ? [mark.text(`${key}_n`, (x1 + x2) / 2, (y1 + y2) / 2 + (labelDy ?? (Math.abs(uy) < 0.35 ? -8 : 4)), label, { anchor: "middle", size: labelSize, onWire: true })] : [])];
    },
    /** Mala poruka koja putuje scenom (isti `key` kroz kadrove); x i y su sredina. */
    token: (key, x, y, t, { size = 13, ...o } = {}) => { const w = diagram.width(t, size) + 16; return mark.cell(key, x - w / 2, y - 13, w, 26, t, { size, round: true, over: true, ...o }); },
  };
  // ---------- primeri ----------
  /**
   * Tab „Primeri“ (`examples.js` pored `algorithm.js`): celi programi koji se pokreću, sa crtežom po koracima.
   * Primer je { file, title, lead, height, nodes, wires, steps, article }. Čvor je { at: [x, y, w, h], title, lines, hidden },
   * ili { at: [x, y], text } za tekst bez kutije; strelica je { from, to, label, shift, labelDy, dashed, hidden }. Korak je
   * { say, hl, out, on, bad, ok, old, dim, show, hide, set, token }: `on`, `bad`, `ok`, `old` i `dim` su stanja čvorova i
   * strelica i važe samo u tom koraku, a `show`, `hide`, `set` ({ čvor: { title, lines, text } }) i `out` (nov ispis) ostaju do kraja.
   * Strelica se vidi kad se vide oba njena kraja. Ispis svih koraka zajedno mora da bude isti kao kod pravog programa.
   */
  const LOOK = { on: "active", bad: "compare", ok: "found", old: "seen", dim: "dim" };
  const exampleScene = (ex) => {
    const parts = { ...ex.nodes, ...ex.wires };
    const known = (k) => { if (!parts[k]) throw new Error(`primer ${ex.file}: „${k}“ nije ni čvor ni strelica`); return k; };
    if (Object.keys(ex.nodes).some((k) => ex.wires?.[k])) throw new Error(`primer ${ex.file}: isto ime za čvor i strelicu`);
    for (const w of Object.values(ex.wires ?? {})) for (const k of [w.from, w.to]) if (!ex.nodes[k]) throw new Error(`primer ${ex.file}: strelica vodi do nepoznatog čvora „${k}“`);
    const hidden = new Set(Object.keys(parts).filter((k) => parts[k].hidden)), now = {}, out = [], frames = [];
    for (const s of ex.steps) {
      for (const k of Object.keys(s)) if (!["say", "hl", "out", "show", "hide", "set", "token", ...Object.keys(LOOK)].includes(k)) throw new Error(`primer ${ex.file}: korak nema polje „${k}“`);
      for (const k of s.show ?? []) hidden.delete(known(k));
      for (const k of s.hide ?? []) hidden.add(known(k));
      for (const [k, v] of Object.entries(s.set ?? {})) { if (!ex.nodes[k]) throw new Error(`primer ${ex.file}: set menja nepoznat čvor „${k}“`); now[k] = { ...now[k], ...v }; }
      out.push(...(s.out ?? []));
      const look = {};
      for (const [k, state] of Object.entries(LOOK)) for (const id of s[k] ?? []) {
        if (hidden.has(known(id))) throw new Error(`primer ${ex.file}: „${id}“ je istaknut, a ne vidi se`);
        look[id] = state;
      }
      frames.push({ say: s.say, hl: s.hl, out: [...out], look, hidden: new Set(hidden), now: structuredCloneOf(now), token: s.token });
    }
    const draw = (f) => {
      const seen = (k) => !f.hidden.has(k), rect = (k) => { const [x, y, w, h] = ex.nodes[k].at; return { x, y, w, h }; };
      return [
        ...Object.entries(ex.wires ?? {}).filter(([k, w]) => seen(k) && seen(w.from) && seen(w.to)).flatMap(([k, { from, to, dashed, hidden: _, ...o }]) =>
          diagram.wire(k, rect(from), rect(to), { ...o, state: f.look[k] ?? (dashed ? "ghost" : "idle") })),
        ...Object.keys(ex.nodes).filter(seen).flatMap((k) => {
          const n = { ...ex.nodes[k], ...f.now[k] }, state = f.look[k] ?? "idle";
          return n.at.length === 2 ? [mark.text(k, n.at[0], n.at[1], n.text, { anchor: "middle", size: n.size ?? 13, state })] : diagram.box(k, rect(k), n.title, { lines: n.lines, state });
        }),
        ...(f.token ? [diagram.token("token", ...f.token, { state: "active" })] : []),
      ];
    };
    return { id: "primeri", title: ex.title, lead: ex.lead, file: ex.file, height: ex.height, article: ex.article, uml: ex.uml, frames: () => frames, draw, example: true };
  };
  const structuredCloneOf = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { ...v }]));
  // `uml` je { file, classes, rows, relations, note, sequence, sequenceNote }: dijagram osnovnog primera sa stranice, za tab „UML“.
  let exampleList = null, mainUml = null;
  const examples = ({ uml, list }) => { exampleList = list.map(exampleScene); mainUml = uml; return { uml, list: exampleList }; };

  // ---------- stack i heap ----------
  /**
   * Crtež memorije iz opisa stanja. `s` je { stack, heap, count: [traženo, oslobođeno], note, error }.
   * Okvir na steku: { name, vars, gone }, promenljiva: { name, type, value, to, borrow, bad, moved, state }. `to` je
   * "okvir.promenljiva" ili id bloka. Blok na hipu: { id, title, cells, cap, text, to, weak, freed, state, on }, gde je
   * `on` spisak istaknutih polja. Promenljiva sa `vt` je pokazivač od dva dela (`value: "adresa, metode"`): `to` vodi do
   * podatka, a `vt` do bloka sa tabelom metoda. `size` je veličina u bajtovima, za izmišljene adrese. Puna strelica je vlasnik, isprekidana pozajmica, a `bad` pokazivač koji ne sme da postoji.
   */
  /** Brava na bloku (`lock`: ko je drži, ili "slobodna"), u visini naslova bloka, uz desnu ivicu. */
  const lockMark = (b, right, y) => (b.lock && !b.freed ? [mark.cell(`lk_${b.id}`, right - 134, y, 134, 18, `brava: ${b.lock}`, { size: 11, state: b.lock === "slobodna" ? "dim" : "active" })] : []);
  const memory = (s, height) => {
    const m = [], at = new Map(), X = 10, VW = 306, HX = 436, HW = 296, mono = (t, z) => String(t).length * z * 0.6;
    m.push(mark.text("st", X, 18, "stack", { cls: "label", size: 14 }), mark.text("lg", HX + (s.heap.some((b) => b.static) ? 52 : 40), 18, "puna: vlasnik, isprekidana: pozajmica", { cls: "label", size: 12 }));
    let y = 28;
    for (const f of s.stack) {
      if (f.thread) { m.push(mark.text(`th_${f.name}`, X, y + 14, `stack druge niti: ${f.thread}`, { cls: "label", size: 13 })); y += 22; }
      const h = 26 + Math.max(1, f.vars.length) * 34, ghost = f.gone ? "ghost" : undefined;
      m.push(mark.cell(`f_${f.name}`, X, y, VW, h, "", { state: ghost }), mark.text(`fn_${f.name}`, X + 8, y + 17, f.gone ? `${f.name}, više ne postoji` : f.name, { cls: "label", size: 13 }));
      f.vars.forEach((v, i) => {
        const key = `${f.name}.${v.name}`, b = { x: X + 8, y: y + 24 + i * 34, w: VW - 16, h: 28 }, name = v.type ? `${v.name}: ${v.type}` : v.name, value = v.moved ? (v.moved === true ? "premešteno" : v.moved) : String(v.value ?? "");
        if (mono(name, 13) + mono(value, 13) + 24 > b.w) throw new Error(`memorija: „${name}“ i „${value}“ ne staju u red`);
        m.push(mark.cell(`v_${key}`, b.x, b.y, b.w, b.h, "", { state: v.state ?? (v.moved || f.gone ? "ghost" : "idle") }), mark.text(`vn_${key}`, b.x + 8, b.y + 19, name, { size: 13, cls: "strong" }));
        if (value) m.push(mark.text(`vv_${key}`, b.x + b.w - 8, b.y + 19, value, { size: 13, anchor: "end" }));
        at.set(key, b);
      });
      y += h + 8;
    }
    if (!s.stack.length) m.push(mark.text("se", X, 46, "prazan", { size: 13 }));
    // Blokovi sa `static: true` su deo programa: stoje iznad heap-a i ne računaju se u brojač.
    const fixed = s.heap.filter((b) => b.static), rest = s.heap.filter((b) => !b.static);
    const heading = (key, at, t) => m.push(mark.text(key, HX, at, t, { cls: "label", size: 14 }));
    heading(fixed.length ? "sp" : "hp", 18, fixed.length ? "static" : "heap");
    y = 28;
    for (const b of [...fixed, ...rest]) {
      if (fixed.length && b === rest[0]) { heading("hp", y + 14, "heap"); y += 24; }
      const cells = b.freed ? null : b.cells, h = 24 + (b.cells ? 36 : 0) + (b.text ? 20 : 0), r = { x: HX, y, w: HW, h }, title = b.freed ? `${b.title}: ${b.freed === true ? "oslobođeno" : b.freed}` : b.title;
      m.push(mark.cell(`h_${b.id}`, HX, y, HW, h, "", { state: b.state ?? (b.freed ? "ghost" : "idle") }), mark.text(`ht_${b.id}`, HX + 8, y + 17, title, { size: 12 }), ...lockMark(b, HX + HW - 4, y + 4));
      if (cells) {
        const cap = Math.max(1, b.cap ?? cells.length), w = Math.min(34, (HW - 12) / cap);
        for (let i = 0; i < cap; i++) m.push(mark.cell(`h_${b.id}_${i}`, HX + 6 + i * w, y + 24, w - 1, 28, cells[i] ?? "", { size: w > 24 ? 14 : 12, state: b.on?.[i] ?? (i < cells.length ? "seen" : "ghost") }));
      }
      if (b.text && !b.freed) m.push(mark.text(`hx_${b.id}`, HX + 8, y + (b.cells ? 70 : 35), b.text, { size: 12 }));
      at.set(b.id, r); r.heap = true;
      y += h + 10;
    }
    if (fixed.length && !rest.length) { heading("hp", y + 14, "heap"); m.push(mark.text("he", HX, y + 36, "prazan", { size: 13 })); }
    if (!s.heap.length) m.push(mark.text("he", HX, 46, "prazan", { size: 13 }));
    let lane = 0;
    for (const f of s.stack) for (const v of f.vars) if (v.to) {
      const a = at.get(`${f.name}.${v.name}`), b = at.get(v.to), key = `p_${f.name}.${v.name}`, state = v.bad ? "compare" : v.borrow ? "ghost" : "active", y1 = a.y + 14;
      if (!b) throw new Error(`memorija: ${f.name}.${v.name} pokazuje na „${v.to}“, a toga nema`);
      if (v.vt) m.push(mark.link(`${key}v`, a.x + a.w + 2, y1 - 5, HX - 4, at.get(v.vt).y + 34, { arrow: true, state: "ghost" }));
      if (b.heap) { m.push(mark.link(key, a.x + a.w + 2, y1 + (v.vt ? 6 : 0), HX - 4, b.y + (b.h > 40 ? 38 : 14), { arrow: true, state })); continue; }
      const gx = X + VW + 18 + lane++ * 12, y2 = b.y + 14 + lane * 3;
      m.push(mark.link(`${key}a`, a.x + a.w + 2, y1, gx, y1, { state }), mark.link(`${key}b`, gx, y1, gx, y2, { state }), mark.link(key, gx, y2, b.x + b.w + 3, y2, { arrow: true, state }));
    }
    let out = 0;
    const wires = s.heap.reduce((n, b) => n + (b.to && b.freed !== true ? [b.to].flat().length : 0), 0), gap = Math.min(6, 18 / Math.max(1, wires - 1));
    for (const b of s.heap) if (b.to && !(b.freed === true)) for (const to of [b.to].flat()) {
      const a = at.get(b.id), t = at.get(to), state = b.weak?.includes(to) ? "ghost" : "active", gx = HX + HW + 8 + out * gap, up = t.y > a.y, y1 = a.y + a.h / 2 + (up ? 8 : -8) + (out % 4) * 2, y2 = t.y + t.h / 2 + (up ? -8 : 8);
      out++;
      m.push(mark.link(`q_${b.id}_${to}a`, HX + HW + 2, y1, gx, y1, { state }), mark.link(`q_${b.id}_${to}b`, gx, y1, gx, y2, { state }), mark.link(`q_${b.id}_${to}`, gx, y2, HX + HW + 3, y2, { arrow: true, state }));
    }
    if (s.error) m.push(mark.cell("er", X, height - 64, W - 20, 30, s.error, { size: 13, state: "compare" }));
    if (s.count) m.push(mark.text("ct", X, height - 10, `memorija na heap-u: traženo ${s.count[0]}, oslobođeno ${s.count[1]}${s.count[2] ? `, ${s.count[2]}` : ""}`, { size: 13, cls: "strong" }));
    return m;
  };

  /**
   * Traka trajanja ispod crteža memorije. Kadar nosi `life`: { cols, rows, at }, gde su `cols` redovi programa, `at` onaj
   * na kome smo (-1 pre početka), a red je { name, from, to, of, unknown }. Red bez `of` je vlasnik; `of` su imena vlasnika
   * u koje pogled može da gleda. Red sa `parts` je nit: šta radi u kom koraku (null dok ne postoji); tu se budućnost ne
   * crta, jer se redosled niti ne zna unapred. `title` i `legend` tada menjaju natpise. Deo pogleda posle kraja vlasnika je crven, i to od prvog kadra: prevodilac to zna unapred.
   */
  const tooLong = (life, r, c) => !!r.unknown || (r.of ?? []).some((o) => c > life.rows.find((x) => x.name === o).to);
  const lifeline = (life, top) => {
    const NX = 10, CX = 136, n = life.cols.length, cw = (W - 10 - CX) / n, m = [mark.text("lt", NX, top + 16, life.title ?? "trajanje po redovima programa", { cls: "label", size: 14 }), mark.text("lh", W - 10, top + 16, life.legend ?? "puno: prošlo, isprekidano: tek dolazi, crveno: predugo", { cls: "label", size: 12, anchor: "end" })];
    life.cols.forEach((t, c) => m.push(mark.cell(`lc${c}`, CX + c * cw, top + 26, cw - 3, 24, t, { size: 12, state: c === life.at ? "active" : "dim" })));
    life.rows.forEach((r, i) => {
      const y = top + 56 + i * 27;
      m.push(mark.text(`ln${i}`, NX, y + 16, r.name, { size: 13, cls: "strong" }));
      if (r.parts) { r.parts.forEach((t, c) => { if (t && c <= life.at) m.push(mark.cell(`ls${i}_${c}`, CX + c * cw, y, cw - 3, 22, t, { size: 11, state: { brava: "active", "čeka": "compare", panika: "compare", spava: "seen", parkirana: "seen" }[t] ?? "found" })); }); return; }
      for (let c = r.from; c <= r.to; c++) m.push(mark.cell(`ls${i}_${c}`, CX + c * cw, y, cw - 3, 22, c === r.from ? (r.of ? "pogled" : "vlasnik") : c === r.to && !r.of ? "nestaje" : "", { size: 11, state: tooLong(life, r, c) ? "compare" : c > life.at ? "ghost" : r.of ? "found" : "seen" }));
    });
    return m;
  };
  lifeline.height = (rows) => 62 + rows * 27;

  /**
   * Traka bajtova ispod crteža memorije, do 24 bajta u redu. Kadar nosi `bytes`: spisak redova { name, fields }, a polje je
   * { t, size, state }, ili { pad: n } za prazne bajtove. Broj ispod polja je njegovo mesto od početka vrednosti.
   */
  const byteRows = (rows, top) => {
    const CX = 176, cw = 24, m = [mark.text("bt", 10, top + 16, "bajtovi jedne vrednosti", { cls: "label", size: 14 }), mark.text("bh", W - 10, top + 16, "isprekidano: prazno, broj ispod: mesto od početka", { cls: "label", size: 12, anchor: "end" })];
    if (!rows.length) m.push(mark.text("b0", 10, top + 46, "trenutno se ne gleda nijedna vrednost", { size: 13 }));
    rows.forEach((r, i) => {
      const y = top + 28 + i * 52;
      m.push(mark.text(`bn${i}`, 10, y + 17, r.name, { size: 13, cls: "strong" }));
      let at = 0;
      for (const f of r.fields) {
        const n = f.pad ?? f.size;
        if (f.pad) for (let k = 0; k < n; k++) m.push(mark.cell(`bc${i}_${at + k}`, CX + (at + k) * cw, y, cw - 2, 25, "", { state: "ghost" }));
        else m.push(mark.cell(`bc${i}_${at}`, CX + at * cw, y, n * cw - 2, 25, f.t, { size: 12, state: f.state ?? "seen" }), mark.text(`bo${i}_${at}`, CX + at * cw + 2, y + 39, at, { size: 11, cls: "label" }));
        at += n;
      }
      if (at > 24) throw new Error(`bajtovi: ${r.name} ima ${at}, a staje 24`);
    });
    return m;
  };
  byteRows.height = (frames) => (frames[0].bytes ? 34 + Math.max(...frames.map((f) => f.bytes.length)) * 52 : 0);

  /**
   * Isti program pozvan iz `main`-a. `spec.main` opisuje šta se predaje: `param` (ime u funkciji) i `arg(input)` =
   * { name, kind, lit, shown, value }, gde je `kind` "string", "copy" ili "slice", `lit` zapis u kodu, a `shown` ono što
   * println! ispiše. Kod je u main/main.rs celine, sa vrednošću prvog primera. Kadrove scene ne menja, nego ih umetne
   * između početka i kraja `main`-a; generator pušta ceo program i poredi ispis sa slikom. Scena sa `crashes` (deo poruke
   * na stderr) pada dok radi: poslednji kadrovi nose `crash`, a kraja `main`-a nema.
   */
  const mainSource = (text, source, spec, input) => {
    const first = spec.main.arg(spec.input.parse(spec.input.presets[0].values)), now = spec.main.arg(input);
    const line = (a) => `let ${a.name} = ${a.kind === "string" ? `String::from(${a.lit})` : a.lit};`;
    if (text.split(line(first)).length !== 2) throw new Error(`main.rs: red "${line(first)}" mora da postoji tačno jednom`);
    const uses = source.split("\n").filter((l) => l.startsWith("use ")), rest = source.split("\n").filter((l) => !l.startsWith("use ")).join("\n").trim();
    return [...uses, ...(uses.length ? [""] : []), text.replace(line(first), () => line(now)).trim(), "", rest, ""].join("\n");
  };
  const withMain = (scene, spec, input) => {
    const base = scene.frames(input);
    if (!base.every((f) => f.stack)) return null; // scena sa sopstvenim crtežom
    const code = (t) => `<code>${esc(String(t))}</code>`, a = spec.main.arg(input), fails = !!scene.fails, text = a.kind === "string", answer = base.at(-1).answer, number = scene.number ?? spec.main.number, fixedOf = (f) => f.heap.filter((b) => b.static), loose = (f) => f.heap.filter((b) => !b.static);
    let fixed = fixedOf(base[0]);
    const bytes = (t) => [...t].reduce((n, c) => n + (c.codePointAt(0) < 128 ? 1 : c.codePointAt(0) < 2048 ? 2 : 3), 0);
    // Rezultat je pravljen dopisivanjem, pa mu kapacitet može biti i veći od dužine.
    const owner = (name, t, o) => ({ name, value: `ptr, len ${bytes(t)}, cap ${name === "result" ? "≥" : ""}${bytes(t)}`, to: `m.${name}`, ...o }), letters = (name, t, o) => ({ id: `m.${name}`, title: `slova od ${name}`, text: `„${t}“`, ...o });
    // Traka trajanja pripada funkciji: dok radi `main`, stoji na početku ili na kraju.
    const life = base[0].life, bytes0 = base[0].bytes ? { bytes: [] } : {}; let at = -1;
    const FREED = { freed: true }, on = { state: "active" }, START = "fn main() {", call = `let result = run(${a.kind === "copy" ? "" : "&"}${a.name});`;
    const name = (o) => owner("name", "Ana", o), year = (o) => ({ name: "year", value: 2026, ...o }), spare = (o) => ({ name: "_spare", value: 7, ...o });
    const arg = (o) => (text ? owner(a.name, a.shown, o) : { name: a.name, value: a.value, ...o });
    const param = text ? { name: spec.main.param, value: `ptr, len ${bytes(a.shown)}`, to: `m.${a.name}`, borrow: true }
      : a.kind === "slice" ? { name: spec.main.param, value: `ptr, len ${a.length}`, to: `main.${a.name}`, borrow: true } : { name: spec.main.param, value: a.value };
    const vars = [name(), year(), spare(), arg()], heap = [letters("name", "Ana"), ...(text ? [letters(a.name, a.shown)] : [])], own = heap.length, out = [];
    const frame = (v, h, count, hl, say, o) => ({ stack: v ? [{ name: "main", vars: v }] : [], heap: [...fixed, ...h], count, hl: [hl].flat(), say, out: [...out], fails, ...(life ? { life: { ...life, at } } : {}), ...bytes0, ...o });
    const f = [
      frame([], [], [0, 0], START, fails ? `Program počinje od ${code("main")}. Ovaj se <b>ne prevodi</b>, pa se u stvari ni ne pokrene; slika pokazuje šta bi se desilo da se prevede.` : `Svaki program počinje od ${code("main")}. I ${code("main")} je funkcija, pa i ona dobija svoj okvir na stack-u.`),
      frame([name(on)], [heap[0]], [1, 0], 'let name = String::from("Ana");', `${code("name")} je na stack-u, a slova su na heap-u. Primer koji nas zanima još nije ni pozvan.`),
      frame([name(), year(on), spare(on)], [heap[0]], [1, 0], ["let year = 2026;", "let _spare = 7;"], `Dva broja, cela na stack-u. ${code("_spare")} niko neće pročitati, ali mesto ima. Donja crta na početku imena samo utišava upozorenje prevodioca; optimizovan program sme takvu promenljivu i da izbaci.`),
      frame([name(), year(), spare(), arg(on)], heap, [own, 0], `let ${a.name} = `, text ? `${code(a.name)} je ono što će funkcija dobiti.` : `${code(a.name)} je ono što će funkcija dobiti. Cela vrednost je na stack-u, bez heap-a.`),
    ];
    if (!fails) { out.push("Zdravo, Ana!"); f.push(frame([name(on), ...vars.slice(1)], heap, [own, 0], 'println!("Zdravo, {name}!");', `${code("println!")} samo pogleda ${code("name")} i ne preuzima ga. Zato makro dobija ime bez ${code("&")}, a ${code("name")} i posle toga važi.`)); }
    const passed = text ? `Parametar ${code(param.name)} pokazuje pravo na slova od ${code(a.name)}, a vlasnik ostaje ${code("main")}.` : a.kind === "slice" ? `Parametar ${code(param.name)} pokazuje na ${code(a.name)} u okviru ${code("main")}.` : `Parametar ${code(param.name)} je kopija vrednosti ${code(a.name)}.`;
    base.forEach((b, i) => {
      const given = b.stack.find((x) => x.name === "pozivalac");
      const stack = b.stack.filter((x) => x !== given).map((x) => (x.name === "run" ? { ...x, vars: [param, ...x.vars] } : x));
      const back = given ? [{ ...given.vars[0], name: "result" }] : [];
      f.push({ ...b, out: [...out], fails, stack: [{ name: "main", vars: [...vars, ...back] }, ...stack], heap: [...fixedOf(b), ...heap, ...loose(b)], count: [own + (b.count?.[0] ?? 0), b.count?.[1] ?? 0, b.count?.[2]], hl: i ? b.hl : [...new Set([call, ...b.hl])],
        say: i ? b.say : `${code("main")} poziva primer. Novi okvir dolazi <b>ispod</b> njegovog, a promenljive iz ${code("main")} čekaju na svom mestu. ${passed}` });
    });
    if (life) at = life.cols.length;
    if (!fails && !scene.crashes) {
      const last = base.at(-1), given = last.stack.find((x) => x.name === "pozivalac")?.vars[0], left = loose(last).filter((b) => !b.freed), lost = left.filter((b) => b.id !== given?.to), made = !given && !number;
      fixed = fixedOf(last);
      const all = [own + last.count[0] + (made ? 1 : 0), last.count[1]], extra = last.count[2];
      const result = (o) => (given ? { ...given, name: "result", state: undefined, ...o } : made ? owner("result", answer, o) : { name: "result", value: answer, ...o });
      const back = given ? left.filter((b) => b.id === given.to) : made ? [letters("result", answer)] : [], now = [...heap, ...back, ...lost];
      if (!given) f.push(frame([...vars, result(on)], now, [...all, extra], call, made ? `Povratak u ${code("main")}. Tekst je napravljen u funkciji, na kraju, a sada mu je vlasnik ${code("result")}. Slova pri povratku nisu prepisana. Kapacitet je bar koliko i dužina; tačan zavisi od toga kako je tekst dopisivan. ${lost.length ? "Ali nije nestalo sve: izgubljeni blokovi su i dalje na heap-u." : "Sve ostalo iz funkcije je nestalo."}` : `Povratak u ${code("main")}. Okvir funkcije je nestao, a broj je prepisan u ${code("result")}.`));
      out.push(`${a.shown} -> ${answer}`);
      f.push(frame([...vars.slice(0, 3), arg(on), result(on)], now, [...all, extra], "-> {result}", `Ispisuju se i ulaz i rezultat. ${text ? `${code(a.name)} je samo bio pozajmljen, pa i dalje važi.` : `${code(a.name)} i posle poziva važi.`}`));
      out.push("Ana, 2026");
      f.push(frame([name(on), year(on), ...vars.slice(2), result()], now, [...all, extra], 'println!("{name}, {year}");', `Promenljive od pre poziva su iste kao na početku. ${code("_spare")} nije pročitan nijednom, a mesto drži sve vreme.`));
      const gone = heap.map((b) => ({ ...b, ...FREED }));
      const end = own - 1 + back.length;
      if (end) f.push(frame(vars.slice(0, 3), [heap[0], ...gone.slice(1), ...back.map((b) => ({ ...b, ...FREED })), ...lost], [all[0], all[1] + end, extra], START, `Kraj ${code("main")}-a, unazad od reda pravljenja: ${back.length ? `prvo ${code("result")}` : `${code("result")} je broj`}, pa ${code(a.name)}.`));
      f.push(frame(null, [...gone, ...back.map((b) => ({ ...b, ...FREED })), ...lost], [all[0], all[1] + end + 1, extra], START, `Zatim ${code("name")}, i program je gotov. ${lost.length ? "Na heap-u je ostalo ono što je funkcija izgubila. Tek sistem uzima tu memoriju nazad, kad se program ugasi." : "Koliko je memorije traženo, toliko je i oslobođeno."}`, { answer }));
    }
    // Visina je ista kroz sve kadrove, da slika ne skače: najviši kadar, pa red sa brojačem i ispis programa.
    const low = Math.max(...f.map((x) => Math.max(...memory({ ...x, error: null, count: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))));
    const top = low + (f.some((x) => x.error) ? 76 : 32), height = top + 98 + (life ? lifeline.height(life.rows.length) : 0) + byteRows.height(f);
    const draw = (x) => [...memory(x, top), ...printed(x, top), ...(x.life ? lifeline(x.life, top + 98) : []), ...(x.bytes ? byteRows(x.bytes, top + 98) : [])];
    return { frames: f, draw, height };
  };

  /** Mali terminal ispod crteža, za prikaz „Sa main“. */
  const printed = (x, top) => [mark.cell("tm", 10, top + 8, W - 20, 82, "", {}), mark.text("tl", 20, top + 25, "ispis programa", { cls: "label", size: 13 }),
    ...(x.fails ? ["nema ga: program se ne prevodi"] : [...x.out, ...(x.crash ? [`program pada: ${x.crash}`] : [])]).map((t, i) => mark.text(`t${i}`, 20, top + 43 + i * 18, t, { size: 13 }))];

  /**
   * Drugi izgledi iste memorije, iz istih kadrova: "detaljno" (polja ptr, len i cap, boja po vlasniku, premeštanje kao
   * kretanje) i "adrese" (tabele sa izmišljenim adresama, bez strelica). Dobija sve kadrove odjednom, jer boja i adresa
   * moraju da ostanu iste kroz celu animaciju. Vraća { draw, height }.
   */
  const memoryView = (frames, kind) => {
    const SX = 6, SW = 368, HX = 436, HW = 318, BX = HX + 10, BW = 276, RIGHT = SX + SW - 16, detail = kind === "detaljno", mono = (t, z) => String(t).length * z * 0.6;
    const blocks = [...new Set(frames.flatMap((f) => f.heap.map((b) => b.id)))], fixedIds = new Set(frames.flatMap((f) => f.heap.filter((b) => b.static).map((b) => b.id))), tone = (id) => (blocks.includes(id) && !fixedIds.has(id) ? `tone t${blocks.indexOf(id) % 5}` : "");
    // Adrese: stack ide naniže, redom okvira; heap naviše. Vrednosti su izmišljene, a razmaci prate veličine.
    const where = new Map(), hex = (n) => `0x${n.toString(16)}`, names = [...new Set(frames.flatMap((f) => f.stack.map((x) => x.name)))];
    let low = 0x7ff0, up = 0x5010;
    for (const name of names) {
      const vars = new Map();
      const sizes = new Map();
      for (const f of frames) for (const v of f.stack.find((x) => x.name === name)?.vars ?? []) { if (v.size) sizes.set(v.name, v.size); if (!vars.get(v.name)) vars.set(v.name, v.moved ? "" : String(v.value)); }
      for (const [v, value] of vars) { low -= sizes.has(v) ? sizes.get(v) : /cap/.test(value) ? 24 : /Item/.test(value) ? 32 : /zatvorenje.*ptr/.test(value) ? 24 : /len|,/.test(value) ? 16 : 8; where.set(`${name}.${v}`, low); }
      low -= 32;
    }
    let still = 0x2010;
    for (const id of blocks) if (fixedIds.has(id)) { where.set(id, still); still += 0x10; } else { where.set(id, up); up += 0x20; }
    const point = (v) => (where.has(v.to) ? hex(where.get(v.to) + (v.off ?? 0)) : "prazno");
    // Ko je od koga preuzeo vrednost: polja novog vlasnika nastavljaju ista, pa se premeštanje vidi kao kretanje.
    const tokens = [], copies = [];
    frames.forEach((f, i) => {
      const now = new Map(), before = tokens[i - 1] ?? new Map(), used = new Set(), all = f.stack.flatMap((x) => x.vars.map((v) => [`${x.name}.${v.name}`, v])), alive = new Map(all.filter(([, v]) => !v.moved));
      for (const [k] of alive) if (before.has(k)) { now.set(k, { ...before.get(k), to: alive.get(k).to }); used.add(before.get(k).id); }
      for (const [k, v] of alive) if (!now.has(k)) {
        const from = !v.borrow && v.to ? [...before].find(([b, t]) => t.to === v.to && !t.borrow && !alive.has(b) && !used.has(t.id)) : null;
        let id = from ? from[1].id : k;
        while (used.has(id)) id += "'";
        now.set(k, { id, to: v.to, borrow: v.borrow }); used.add(id);
      }
      tokens.push(now);
      const old = i ? frames[i - 1].heap.filter((b) => !b.freed && b.cells?.length) : [], c = new Map();
      for (const b of f.heap) if (i && b.cells?.length && !b.freed && !frames[i - 1].heap.some((x) => x.id === b.id)) {
        const same = (a) => { let n = 0; while (n < a.cells.length && String(a.cells[n]) === String(b.cells[n])) n++; return n; }, best = old.map((a) => [same(a), a.id]).sort((x, y) => y[0] - x[0])[0];
        if (best?.[0]) c.set(b.id, best);
      }
      copies.push(c);
    });
    /** Od čega se sastoji vrednost na stack-u: [ime polja, sadržaj]. Pokazivač je poslednji, da strelica krene sa ivice. */
    const fields = (v) => {
      const t = String(v.value ?? ""), s = /^ptr, len (\d+)(?:, cap (≥?\d+))?$/.exec(t);
      if (s) return [["len", s[1]], ...(s[2] ? [["cap", s[2]]] : []), ["ptr", "●"]];
      if (v.vt) return [["metode", "●"], ["podatak", "●"]];
      if (t === "adresa" && v.to) return [["adresa", "●"]];
      if (t === "Some(adresa)") return [["", "Some"], ["adresa", "●"]];
      // Struktura sa jednim poljem koje se crta: „Item, name: ptr“ ili zatvorenje, „zatvorenje, s: adresa“.
      const part = /^(.+), (\w+): (.+)$/.exec(t);
      if (part) return [["", part[1]], [part[2], /^(ptr|adresa)$/.test(part[3]) ? "●" : part[3]]];
      return [["", t]];
    };
    // Prostor „static“ je iznad heap-a, iste visine kroz celu animaciju.
    const split = fixedIds.size ? 40 + Math.max(...frames.map((f) => f.heap.filter((b) => b.static).reduce((h, b) => h + (detail ? 62 : 52), 0))) + 4 : 0;
    const paintOne = (f) => {
      const i = frames.indexOf(f), m = [], at = new Map(), ends = [], links = [];
      let y = 40;
      for (const x of f.stack) {
        if (x.thread) { m.push(mark.text(`th_${x.name}`, SX + 12, y + 18, `STACK druge niti: ${x.thread}`, { cls: "strong", size: 14 })); y += 28; }
        const tall = (v) => (detail ? (!v.moved && fields(v).some(([l]) => l) ? 48 : 34) : 28), h = 26 + Math.max(x.vars.length ? 0 : 24, x.vars.reduce((s, v) => s + tall(v), 0)) + 4;
        m.push(mark.cell(`f_${x.name}`, SX + 8, y, SW - 16, h, "", { state: x.gone ? "ghost" : undefined, cls: "frame" }), mark.text(`fn_${x.name}`, SX + 16, y + 18, x.gone ? `${x.name}, više ne postoji` : x.name, { cls: "label", size: 14 }));
        let top = y + 26;
        for (const v of x.vars) {
          const key = `${x.name}.${v.name}`, row = tall(v), state = v.state ?? (v.moved || x.gone ? "ghost" : undefined), owns = !v.moved && !v.borrow ? tone(v.to) : "", gone = v.moved === true ? "premešteno" : v.moved;
          if (detail) {
            const parts = v.moved ? [["", gone]] : fields(v), by = top + (row > 34 ? 18 : 4), id = v.moved ? `${key}.x` : tokens[i].get(key).id;
            let right = RIGHT;
            for (const [k, [label, text]] of [...parts.entries()].reverse()) {
              const w = text === "●" ? 48 : label ? 44 : Math.max(44, mono(text, 13) + 18);
              right -= w;
              m.push(mark.cell(`c_${id}_${k}`, right, by, w, 26, text, { size: 13, state, cls: owns }));
              if (label) m.push(mark.text(`cl_${id}_${k}`, right + w / 2, by - 4, label, { cls: "label", size: 11, anchor: "middle" }));
            }
            m.push(mark.text(`vn_${key}`, SX + 18, by + 18, v.name, { size: 14, cls: "strong" }));
            at.set(key, { x: right, y: by, w: RIGHT - right, h: 26 });
          } else {
            const value = v.moved ? gone : (v.to || /^ptr, len 0/.test(v.value) ? String(v.value).replace(/^ptr|adresa|ptr$/, () => point(v)).replace("metode", () => (v.vt ? hex(where.get(v.vt)) : "metode")) : String(v.value ?? ""));
            m.push(mark.cell(`r_${key}`, SX + 12, top, SW - 24, 25, "", { state, cls: owns }), mark.text(`ra_${key}`, SX + 20, top + 17, hex(where.get(key)), { size: 12 }),
              mark.text(`vn_${key}`, SX + 74, top + 17, v.name, { size: 13, cls: "strong" }), mark.text(`rv_${key}`, SX + SW - 20, top + 17, value, { size: 13, anchor: "end" }));
            if (mono(v.name, 13) + mono(value, 13) + 100 > SW) throw new Error(`adrese: „${v.name}“ i „${value}“ ne staju u red`);
          }
          if (v.to && !v.moved && detail) ends.push([key, v]);
          top += row;
        }
        y += h + 10;
      }
      let bottom = y;
      y = 40;
      for (const b of [...f.heap.filter((x) => x.static), ...f.heap.filter((x) => !x.static)]) {
        if (!b.static && y < split + 40) y = split + 40;
        const cap = b.cells ? Math.max(1, b.cap ?? b.cells.length) : 0, title = b.title, color = tone(b.id), state = b.state ?? (b.freed ? "ghost" : undefined);
        m.push(mark.text(`ht_${b.id}`, BX, y + 12, title, { cls: "label", size: 12 }), ...lockMark(b, BX + (detail ? BW : HW - 20), y - 2));
        if (!detail) {
          const text = b.freed ? (b.freed === true ? "oslobođeno" : b.freed) : b.cells ? Array.from({ length: cap }, (_, k) => b.cells[k] ?? "·").join(" ") : typeof b.to === "string" ? String(b.text).replace(/adresa|ptr/, () => hex(where.get(b.to))) : String(b.text ?? "");
          const size = [12, 11, 10].find((z) => mono(text, z) + 66 <= HW - 20), lit = Object.values(b.on ?? {}).find((x) => x !== "seen");
          if (!size) throw new Error(`adrese: „${text}“ ne staje u red`);
          m.push(mark.cell(`r_${b.id}`, BX, y + 18, HW - 20, 25, "", { state: state ?? lit, cls: b.freed ? "" : color }), mark.text(`ra_${b.id}`, BX + 8, y + 35, hex(where.get(b.id)), { size: 12 }), mark.text(`rv_${b.id}`, BX + 60, y + 35, text, { size }));
          y += 52; continue;
        }
        const w = cap ? Math.min(34, BW / cap) : 0, r = { x: BX, y: y + 18, h: 30, w: b.freed ? Math.max(170, cap * w) : cap ? cap * w : Math.max(120, mono(b.text, 12) + 20), heap: true };
        if (b.freed) m.push(mark.cell(`h_${b.id}`, BX, r.y, r.w, 30, b.freed === true ? "oslobođeno" : b.freed, { size: 12, state }));
        else {
          const copy = copies[i].get(b.id);
          for (let k = 0; k < cap; k++) {
            const from = copy && k < copy[0] ? at.get(copy[1]) : null;
            m.push(mark.cell(`h_${b.id}_${k}`, BX + k * w, r.y, w, 30, b.cells[k] ?? "", { size: w > 24 ? 15 : 12, state: b.on?.[k] ?? b.state ?? (k < b.cells.length ? undefined : "ghost"), cls: color, ...(from ? { from: { x: from.x + k * Math.min(34, w), y: from.y } } : {}) }));
          }
          if (b.text) { if (cap) r.h += 30; m.push(mark.cell(`hx_${b.id}`, BX, r.y + (cap ? 34 : 0), Math.max(120, mono(b.text, 12) + 20), 30, b.text, { size: 12, state, cls: color })); }
        }
        at.set(b.id, r);
        y += 18 + r.h + 14;
      }
      bottom = Math.max(bottom, y, split + 90, 120);
      let lane = 0, out = 0;
      const wires = f.heap.reduce((n, b) => n + (b.to && b.freed !== true ? [b.to].flat().length : 0), 0), gap = Math.min(6, 18 / Math.max(1, wires - 1));
      for (const [key, v] of ends) {
        const a = at.get(key), b = at.get(v.to), y1 = a.y + 13, state = v.bad ? "compare" : v.borrow ? "ghost" : undefined, o = { state, cls: v.bad || v.borrow ? "" : tone(v.to) }, id = tokens[i].get(key).id;
        if (!b) throw new Error(`memorija: ${key} pokazuje na „${v.to}“, a toga nema`);
        if (v.vt) { const t = at.get(v.vt); links.push(mark.link(`p_${id}v`, RIGHT + 2, y1 - 6, BX - 4, t.y + t.h / 2, { arrow: true, state: "ghost" })); }
        if (b.heap) { links.push(mark.link(`p_${id}`, RIGHT + 2, y1 + (v.vt ? 6 : 0), BX - 4, b.y + b.h / 2, { arrow: true, ...o })); continue; }
        const gx = SX + SW + 8 + lane++ * 12, y2 = b.y + 13 + (lane % 2 ? 5 : -5);
        links.push(mark.link(`p_${id}a`, RIGHT + 2, y1, gx, y1, o), mark.link(`p_${id}b`, gx, y1, gx, y2, o), mark.link(`p_${id}`, gx, y2, RIGHT + 3, y2, { arrow: true, ...o }));
      }
      if (detail) for (const b of f.heap) if (b.to && b.freed !== true) for (const to of [b.to].flat()) {
        const a = at.get(b.id), t = at.get(to), gx = BX + BW + 8 + out * gap, down = t.y > a.y, y1 = a.y + a.h / 2 + (down ? 7 : -7) + (out % 3) * 2, y2 = t.y + t.h / 2 + (down ? -7 : 7), o = b.weak?.includes(to) ? { state: "ghost" } : { cls: tone(to) };
        out++;
        links.push(mark.link(`q_${b.id}_${to}a`, a.x + a.w + 2, y1, gx, y1, o), mark.link(`q_${b.id}_${to}b`, gx, y1, gx, y2, o), mark.link(`q_${b.id}_${to}`, gx, y2, t.x + t.w + 3, y2, { arrow: true, ...o }));
      }
      return { m: [...m, ...links], bottom };
    };
    const made = new Map(frames.map((f) => [f, paintOne(f)])), base = Math.max(...[...made.values()].map((x) => x.bottom)) + 4, error = frames.some((f) => f.error), top = base + (error ? 66 : 28), terminal = frames.some((f) => f.out);
    const draw = (f) => [
      mark.cell("zs", SX, 2, SW, base - 2, "", { cls: "zone stack" }), mark.cell("zh", HX, split + 2, HW, base - split - 2, "", { cls: "zone heap" }),
      ...(split ? [mark.cell("zt", HX, 2, HW, split - 4, "", { cls: "zone static" }), mark.text("ss", HX + 10, 25, "STATIC", { cls: "strong", size: 16 }), mark.text("sn", HX + HW - 12, 24, "deo programa", { cls: "label", size: 12, anchor: "end" })] : []),
      mark.text("st", SX + 10, 25, "STACK", { cls: "strong", size: 16 }), mark.text("hp", HX + 10, split + 25, "HEAP", { cls: "strong", size: 16 }),
      mark.text("sl", SX + SW - 12, 24, detail ? "puna strelica: vlasnik" : "adresa, ime, vrednost", { cls: "label", size: 12, anchor: "end" }),
      mark.text("hl", HX + HW - 12, split + 24, detail ? "isprekidana: pozajmica" : "adresa, sadržaj", { cls: "label", size: 12, anchor: "end" }),
      ...(f.stack.length ? [] : [mark.text("se", SX + 12, 60, "prazan", { size: 13 })]), ...(f.heap.some((b) => !b.static) ? [] : [mark.text("he", HX + 12, split + 60, "prazan", { size: 13 })]),
      ...made.get(f).m, ...(f.error ? [mark.cell("er", 10, base + 8, W - 20, 30, f.error, { size: 13, state: "compare" })] : []),
      ...(f.count ? [mark.text("ct", 10, top - 8, `memorija na heap-u: traženo ${f.count[0]}, oslobođeno ${f.count[1]}${f.count[2] ? `, ${f.count[2]}` : ""}`, { size: 13, cls: "strong" })] : []),
      ...(detail ? [] : [mark.text("cn", W - 10, top - 8, "adrese su izmišljene", { cls: "label", size: 12, anchor: "end" })]),
      ...(terminal ? printed(f, top) : []), ...(f.life ? lifeline(f.life, top + (terminal ? 98 : 4)) : []), ...(f.bytes ? byteRows(f.bytes, top + (terminal ? 98 : 4)) : []),
    ];
    return { draw, height: top + (terminal ? 98 : 4) + (frames[0].life ? lifeline.height(frames[0].life.rows.length) : 0) + byteRows.height(frames) };
  };

  /** Redovi koje kadar ističe: `hl` je deo teksta reda koji se javlja tačno jednom. */
  const findLines = (source, hl) => (hl || []).map((needle) => {
    const hits = source.split("\n").flatMap((l, i) => (l.includes(needle) ? [i] : []));
    if (hits.length !== 1) throw new Error(`hl "${needle}" se u kodu javlja ${hits.length} puta, a mora tačno jednom`);
    return hits[0];
  });
  /**
   * Koliko scena treba da bude pomerena da se istaknuto vidi. Pomera se taman koliko treba; ako sve ne
   * staje, prednost ima aktivno. `view` i `now` su u pikselima, a `k` je broj piksela po jedinici scene. Koristi je i scripts/dev/check_phone.mjs.
   */
  const scrollFor = (marks, view, now, k) => {
    for (const states of [["active", "compare", "found"], ["active", "compare"], ["active"], ["found"]]) {
      const on = marks.filter((m) => (m.type === "cell" || m.type === "pointer") && states.includes(m.state));
      if (!on.length) continue;
      const from = Math.max(0, Math.min(...on.map((m) => m.x - (m.w ? 0 : 20))) * k - 14), to = Math.max(...on.map((m) => m.x + (m.w ?? 20))) * k + 14;
      if (to - from > view) continue;
      return from < now ? from : to > now + view ? to - view : now;
    }
    return now;
  };

  /**
   * Oblik koji se lepi u LeetCode: `use` redovi na vrh, funkcija u `impl Solution`.
   * Tipove iz leetcode_types (ListNode...) sajt dodaje sam. Pomoćne funkcije
   * moraju da budu unutar glavne, jer bi inače postale metode i tražile Self::.
   * Zadatak sa klasom (LRUCache, MinStack...) ima svoju strukturu na početku
   * reda; ona i njen `impl` idu kako jesu, bez `impl Solution`.
   */
  const forLeetCode = (source, lang = "rust") => {
    if (lang !== "rust") return source; // SQL i shell se lepe kakvi jesu
    const lines = source.split("\n");
    const rest = lines.filter((l) => !l.startsWith("use ")).join("\n").trim();
    const body = /^(pub )?struct /m.test(rest) ? rest.split("\n") : ["impl Solution {", ...rest.split("\n").map((l) => (l ? "    " + l : l)), "}"];
    const uses = lines.filter((l) => l.startsWith("use ") && !l.startsWith("use leetcode_types"));
    return [...uses, ...(uses.length ? [""] : []), ...body, ""].join("\n");
  };

  /** Opširan tekst: spisak [naslov, html]. */
  const article = (parts) => parts && el("div", { class: "article" },
    ...parts.map(([title, html]) => el("section", {}, el("h3", {}, title), el("div", { html }))));

  /** Veze ka objašnjenjima pojmova iz ovog zadatka; spisak pravi build.mjs. */
  const conceptLinks = () => ["Pojmovi u ovom zadatku", window.LC_DATA.concepts.map(([label, terms]) =>
    `<div class="terms"><span>${label}</span><div class="tags">${terms.map(([name, page]) => `<a class="tag" href="../../concepts/${page}">${esc(name)}</a>`).join("")}</div></div>`).join("")];

  // ---------- stranica ----------
  function start(spec) {
    // Algoritam nema broj zadatka ni vezu ka LeetCode-u; traka i zaglavlje su drugačiji.
    const algo = spec.number == null;
    const { sources, bench } = window.LC_DATA;
    // lang: "rust" (podrazumevano), "sql" ili "sh". Shell i SQL nemaju merenje i prikazuju se kakvi jesu.
    const lang = window.LC_DATA.lang ?? "rust", paintCode = { sql: paintSql, sh: paintSh }[lang] ?? paint;
    const app = document.getElementById("app");
    document.title = algo ? spec.title : `${spec.number}. ${spec.title}`;
    let values = { ...spec.input.presets[0].values };
    let input = spec.input.parse(values);
    let player = null;

    const tabs = [...spec.scenes.map((s) => ({ id: s.id, label: s.tab, best: s.best, icon: s.icon ?? (["zadatak", "problem"].includes(s.id) ? "question" : s.file ? "code" : "play") })),
      ...(spec.scenes.filter((s) => s.file).length > 1 ? [{ id: "uporedo", label: "Uporedo", icon: "pair" }] : []),
      ...(exampleList ? [{ id: "primeri", label: "Primeri", icon: "play" }, { id: "uml", label: "UML", icon: "boxes" }] : []),
      ...(spec.deep ? [{ id: "dublje", label: spec.deep.tab ?? "Dublje", icon: "book" }] : []), { id: "poredjenje", label: spec.compare.tab ?? "Poređenje", icon: spec.compare.tab ? "book" : "chart" }];
    const nav = el("div", { class: "tabs", role: "tablist" });
    const bar = el("form", { class: "input", onsubmit: (e) => { e.preventDefault(); apply(); } });
    // Ikona uz svaki tab: pitanje za zadatak, kod za rešenje, ploča za animaciju, knjiga za Dublje, grafikon za poređenje.
    const ICON = {
      question: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01",
      code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
      play: "M7 5v14l12-7z",
      pair: "M3 5h7v14H3zM14 5h7v14h-7z",
      boxes: "M8 3h8v5H8zM3 16h7v5H3zM14 16h7v5h-7zM12 8v4M6.5 16v-4h11v4",
      book: "M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z",
      chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
    };
    const tabIcon = (name) => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("class", "ico"); svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", ICON[name] ?? ICON.play);
      svg.append(path);
      return svg;
    };

    const main = el("main");
    const level = ["Lako", "Srednje", "Teško"].indexOf(spec.difficulty);
    const digits = algo ? "" : String(spec.number).padStart(4, "0"), zeros = digits.match(/^0*/)[0].length;
    window.LCShell.bar("../../", [algo ? spec.home ?? "algorithms/index.html" : "index.html"]);
    app.append(
      el("header", { class: "cover" }, el("div", {},
        el("div", { class: "head" },
          algo ? null : el("div", { class: "no", role: "img", "aria-label": `Zadatak ${spec.number}` }, ...[...digits].map((d, i) => el("span", { class: i < zeros ? "lead0" : "" }, d))),
          el("div", { class: "name" }, el("h1", {}, spec.title),
            el("div", { class: "meta" }, ...(algo ? [spec.group] : [el("span", { class: `level l${level}` }, ...[0, 1, 2].map((i) => el("i", { class: i <= level ? "on" : "" })), spec.difficulty), " · ", el("a", { href: spec.url, target: "_blank", rel: "noopener" }, "LeetCode"), window.LCShell.doneButton(spec.number)]))),
          bar),
        nav)),
      main);
    if (!algo) {
      const { rows } = window.LC_CATALOG, at = rows.findIndex((r) => r.number === spec.number);
      const neighbour = (r) => r && { name: `${r.number}. ${r.title}`, href: `../../${r.page}` };
      window.LCShell.steps([{ label: "Zadaci", href: "../../index.html", at: at + 1, of: rows.length, prev: neighbour(rows[at - 1]), next: neighbour(rows[at + 1]) }]);
    } else if (window.LC_NAV) {
      // Celine bez zadataka: prethodna i sledeća stranica iz nav.data.js te celine.
      const { items, title } = window.LC_NAV, at = items.findIndex((r) => location.pathname.endsWith(`/${r.page}`));
      const neighbour = (r) => r && { name: r.title, href: `../${r.page}` };
      if (at >= 0) window.LCShell.steps([{ label: title, href: "../index.html", at: at + 1, of: items.length, prev: neighbour(items[at - 1]), next: neighbour(items[at + 1]) }]);
    }

    for (const t of tabs) nav.append(el("button", { role: "tab", type: "button", "data-id": t.id, onclick: () => show(t.id) }, tabIcon(t.icon), t.label, t.best ? el("span", { class: "star" }, "✓ izabrano") : null));

    const fields = {};
    const err = el("span", { class: "err", role: "alert" });
    const preset = el("select", { "aria-label": "Primer ulaza", onchange: () => { const p = spec.input.presets[preset.value]; if (p) { for (const k in fields) fields[k].value = p.values[k]; apply(true); } } },
      ...spec.input.presets.map((p, i) => el("option", { value: i }, p.label)), el("option", { value: "x", hidden: true }, "sopstveni ulaz"));
    bar.append(el("label", {}, "Primer", preset));
    for (const f of spec.input.fields) {
      fields[f.id] = el("input", { value: values[f.id], size: f.size || 10, spellcheck: "false", autocomplete: "off" });
      bar.append(el("label", {}, f.label, fields[f.id]));
    }
    bar.append(el("button", { class: "btn" }, "Primeni"), err);

    function apply(fromPreset) {
      const next = Object.fromEntries(Object.entries(fields).map(([k, n]) => [k, n.value]));
      try { input = spec.input.parse(next); } catch (e) { err.textContent = e.message; return; }
      err.textContent = ""; values = next;
      if (!fromPreset) preset.value = "x";
      show(current);
    }

    // Izbori u celini Memory: izgled crteža i da li se vidi i `main`. Pamte se, i važe za sve njene stranice.
    const kept = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
    const keep = (key, value) => { try { localStorage.setItem(key, value); } catch { /* bez pamćenja */ } };
    let wantMain = kept("leetcode-main") === "da", wantView = ["detaljno", "adrese"].find((v) => v === kept("leetcode-prikaz")) ?? "sazeto";
    const choice = (label, options, now, set) => el("div", { class: "choice", role: "group", "aria-label": label },
      ...options.map(([value, name]) => el("button", { type: "button", "aria-pressed": String(value === now), onclick: () => { if (value !== now) set(value); } }, name)));
    let current = null, whichExample = 0;
    const figureStops = [];
    function show(id, frame = 0, autoplay = true) {
      // `primeri-2` je drugi primer; tab je isti za sve.
      const nth = /^primeri-(\d+)$/.exec(id);
      if (nth) { id = "primeri"; whichExample = Math.min(exampleList.length, Math.max(1, +nth[1])) - 1; }
      player?.stop(); player = null; current = id;
      for (const b of nav.children) b.setAttribute("aria-selected", b.dataset.id === id);
      const tab = nav.querySelector('[aria-selected="true"]');
      nav.scrollLeft = tab.offsetLeft - nav.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
      try { history.replaceState(null, "", "#" + id + (id === "primeri" && whichExample ? `-${whichExample + 1}` : "")); } catch { /* file:// u nekim pregledačima */ }
      main.replaceChildren();
      const scene = spec.scenes.find((s) => s.id === id);
      const drawn = scene || id === "uporedo";
      bar.hidden = !drawn; bar.style.display = drawn ? "" : "none";
      if (scene) player = sceneView(scene, frame, autoplay);
      else if (id === "uporedo") player = pairView(frame, autoplay);
      else if (id === "primeri") {
        main.append(el("div", { class: "examples" }, choice("Primer", exampleList.map((e, k) => [k, `${k + 1}. ${e.title}`]), whichExample, (k) => show(`primeri-${k + 1}`))));
        player = sceneView(exampleList[whichExample], frame, autoplay);
      }
      else if (id === "uml") umlTab();
      else if (id === "dublje") deepView();
      else compareView();
    }

    function sceneView(scene, first, autoplay) {
      // Celina Memory nudi isti program i pozvan iz `main`-a; izbor važi za sve njene stranice.
      const wrapped = spec.main && scene.file ? withMain(scene, spec, input) : null, whole = wrapped && wantMain ? wrapped : null;
      const code = (scene.example ? window.LC_DATA.examples : sources)[scene.file];
      const source = scene.file && (whole ? mainSource(window.LC_DATA.main, code, spec, input) : code);
      const frames = whole ? whole.frames : scene.frames(input), view = wrapped && wantView !== "sazeto" ? memoryView(frames, wantView) : null, paintFrame = view ? view.draw : whole ? whole.draw : scene.draw;
      let i = Math.min(first, frames.length - 1), timer = null;

      const svgNode = el("div", { class: "draw" });
      const svg = d3.select(svgNode).append("svg").attr("viewBox", `0 0 ${W} ${view?.height ?? whole?.height ?? (scene.height || 360)}`).attr("role", "img").attr("aria-label", scene.title).classed("mem", !!view);
      const say = el("div", { class: "say", "aria-live": "polite" });
      // Ispis programa u primerima; mesto za sve redove je zauzeto od početka, da se ništa ne pomera.
      const printed = scene.example ? el("pre", { class: "printed", "aria-label": "Ispis programa", style: `--rows:${frames.at(-1).out.length}` }) : null;
      // Na stranicama celine Memory su slike visoke, pa isti red dugmadi stoji i gore, pored naslova.
      const controls = () => {
        const play = el("button", { class: "btn primary", type: "button", onclick: () => toggle() });
        const prev = el("button", { class: "btn", type: "button", "aria-label": "Korak nazad", onclick: () => step(-1) }, "◀");
        const next = el("button", { class: "btn", type: "button", "aria-label": "Korak napred", onclick: () => step(1) }, "▶");
        const range = el("input", { type: "range", min: 0, max: frames.length - 1, "aria-label": "Korak", oninput: () => { stop(); go(+range.value); } });
        const count = el("span", { class: "count" });
        const speed = el("select", { "aria-label": "Brzina", onchange: () => { speedValue = +speed.value; for (const b of bars) b.speed.value = speed.value; } },
          ...[0.5, 1, 2, 4].map((v) => el("option", { value: v, selected: v === speedValue }, `${v}×`)));
        return { play, prev, next, range, count, speed, node: el("div", { class: "controls" }, play, prev, next, range, count, speed) };
      };
      const bars = [controls(), ...(spec.main ? [controls()] : [])];

      const lines = [];
      let right = null;
      if (source) {
        const pre = el("pre");
        for (const l of source.trimEnd().split("\n")) { const n = el("span", { class: "ln", html: paintCode(l) || " " }); lines.push(n); pre.append(n); }
        const copy = el("button", { class: "btn", type: "button", onclick: async () => {
          try { await navigator.clipboard.writeText(algo ? source : forLeetCode(source, lang)); copy.textContent = "Kopirano"; } catch { copy.textContent = "Kopiranje nije uspelo"; }
          setTimeout(() => (copy.textContent = algo ? "Kopiraj kod" : "Kopiraj za LeetCode"), 1600);
        } }, algo ? "Kopiraj kod" : "Kopiraj za LeetCode");
        right = el("div", {},
          el("div", { class: "code" }, el("header", {}, whole ? `main.rs + ${scene.file}.rs` : lang === "rust" ? `${scene.example ? "examples" : scene.fails ? "fail" : "src"}/${scene.file}.rs` : `${lang}/${scene.file}.${lang}`, copy), pre));
        if (scene.why) right.append(el("dl", { class: "why" }, ...scene.why.flatMap(([k, v]) => [el("dt", {}, k), el("dd", { html: v })])));
      }
      main.append(
        bars[1] ? el("div", { class: "intro-bar" }, el("div", { class: "intro" }, el("h2", {}, scene.title), el("p", { html: scene.lead })), bars[1].node)
        : el("div", { class: "intro" }, el("h2", {}, scene.title),
          scene.time ? el("div", { class: "big-o", html: `<span>vreme</span> ${scene.time} &nbsp; <span>memorija</span> ${scene.space}` }) : null,
          el("p", { html: scene.lead })),
        wrapped ? el("div", { class: "pickers" },
          choice("Izgled crteža", [["sazeto", "Sažeto"], ["detaljno", "Detaljno"], ["adrese", "Adrese"]], wantView, (v) => { wantView = v; keep("leetcode-prikaz", v); show(current, i, false); }),
          choice("Koji deo programa se prikazuje", [[false, "Samo funkcija"], [true, "Sa main"]], wantMain, (v) => { wantMain = v; keep("leetcode-main", v ? "da" : "ne"); show(current); })) : null,
        el("div", { class: "work" + (right ? "" : " solo") },
          el("div", { class: "stage" }, svgNode, say, printed, bars[0].node), right),
        scene.uml ? classFigure(scene.uml) : null,
        article(source ? scene.article : [...scene.article, ...(window.LC_DATA.concepts?.length ? [conceptLinks()] : [])]));

      // Mesto za najduže objašnjenje, da dugmad ne skaču između kadrova.
      let tallest = 0;
      for (const f of frames) { say.innerHTML = f.say; tallest = Math.max(tallest, say.offsetHeight); }
      say.style.minHeight = tallest + "px";

      function go(n, animate = true) {
        i = Math.max(0, Math.min(frames.length - 1, n));
        const f = frames[i];
        const marks = paintFrame(f, input);
        render(svg, marks, animate);
        follow(marks, animate && !reduced);
        say.innerHTML = f.say;
        if (printed) printed.textContent = f.out.join("\n");
        const on = source ? findLines(source, f.hl) : [];
        lines.forEach((n, k) => n.classList.toggle("on", on.includes(k)));
        if (on.length) reveal(lines[Math.min(...on)], lines[Math.max(...on)], animate && !reduced);
        for (const b of bars) { b.range.value = i; b.count.textContent = `${i + 1}/${frames.length}`; b.prev.disabled = i === 0; b.next.disabled = i === frames.length - 1; }
        label();
      }
      /** Na telefonu je scena šira od ekrana: pomeri je da se vidi istaknuto. */
      function follow(marks, smooth) {
        const view = svgNode.clientWidth, now = svgNode.scrollLeft;
        if (svgNode.scrollWidth <= view + 1) return;
        const left = scrollFor(marks, view, now, svgNode.scrollWidth / W);
        if (left !== now) svgNode.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
      }
      /** Pomera samo panel sa kodom, nikad celu stranicu. */
      function reveal(from, to, smooth) {
        const pre = from.parentNode, pad = 60;
        if (from.offsetTop - pad >= pre.scrollTop && to.offsetTop + to.offsetHeight + pad <= pre.scrollTop + pre.clientHeight) return;
        pre.scrollTo({ top: (from.offsetTop + to.offsetTop - pre.clientHeight) / 2, behavior: smooth ? "smooth" : "auto" });
      }
      const label = () => { for (const b of bars) b.play.textContent = timer ? "Pauza" : i === frames.length - 1 ? "Ponovo" : "Pusti"; };
      const tick = () => {
        // Duži tekst stoji duže, da stigne da se pročita.
        const wait = (1100 + say.textContent.length * 42) / speedValue;
        timer = setTimeout(() => { if (i >= frames.length - 1) return stop(); go(i + 1); if (i < frames.length - 1) tick(); else stop(); }, wait);
      };
      function stop() { clearTimeout(timer); timer = null; label(); }
      function toggle() { if (timer) return stop(); if (i === frames.length - 1) go(0); tick(); label(); }
      function step(d) { stop(); go(i + d); }
      go(i, false);
      svgNode.scrollLeft = scene.fromLeft ? 0 : (svgNode.scrollWidth - svgNode.clientWidth) / 2;
      follow(paintFrame(frames[i], input), false);
      if (autoplay && !reduced) toggle();
      return { stop, toggle, step };
    }
    let speedValue = 1;

    /**
     * Tab „Uporedo“: dva rešenja na istom ulazu, sa zajedničkim dugmadima. Izbor (`pair`) ostaje kad se
     * promeni ulaz. Kraće rešenje na kraju čeka, a pored njega piše da je gotovo.
     */
    let pair = null;
    function pairView(first, autoplay) {
      const sols = spec.scenes.filter((s) => s.file), best = sols.find((s) => s.best) ?? sols.at(-1);
      pair ??= [sols.find((s) => s !== best), best];
      let i = 0, timer = null, last = 0;
      const side = (k) => {
        const svgNode = el("div", { class: "draw" }), say = el("div", { class: "say" }), count = el("span", { class: "count" }), now = el("pre", { class: "now" });
        const pick = el("select", { "aria-label": k ? "Desno rešenje" : "Levo rešenje", onchange: () => {
          const next = sols[+pick.value];
          // Isto rešenje na obe strane ne govori ništa: tada zamene mesta.
          if (next === pair[1 - k]) pair[1 - k] = pair[k];
          pair[k] = next;
          stop(); load(); go(0, false);
        } }, ...sols.map((s, n) => el("option", { value: n }, s.name + (s.best ? " ✓" : ""))));
        return { pick, svgNode, say, count, now, node: el("section", { class: "stage" }, el("header", {}, pick, count), svgNode, say, now) };
      };
      const sides = [side(0), side(1)];
      const play = el("button", { class: "btn primary", type: "button", onclick: () => toggle() });
      const prev = el("button", { class: "btn", type: "button", "aria-label": "Korak nazad", onclick: () => step(-1) }, "◀");
      const next = el("button", { class: "btn", type: "button", "aria-label": "Korak napred", onclick: () => step(1) }, "▶");
      const range = el("input", { type: "range", min: 0, "aria-label": "Korak", oninput: () => { stop(); go(+range.value); } });
      const count = el("span", { class: "count" });
      const speed = el("select", { "aria-label": "Brzina", onchange: () => { speedValue = +speed.value; } },
        ...[0.5, 1, 2, 4].map((v) => el("option", { value: v, selected: v === speedValue }, `${v}×`)));
      main.append(
        el("div", { class: "intro" }, el("h2", {}, "Dva rešenja na istom ulazu"),
          el("p", {}, "Obe animacije idu kadar po kadar. Broj kadrova nije brzina: jedan kadar može da bude jedno poređenje ili ceo prolaz. Izmerena vremena i složenost su u tabu „Poređenje“.")),
        el("div", { class: "pair" }, ...sides.map((s) => s.node)),
        el("div", { class: "controls" }, play, prev, next, range, count, speed));

      function load() {
        sides.forEach((s, k) => {
          s.scene = pair[k]; s.frames = s.scene.frames(input); s.pick.value = sols.indexOf(s.scene);
          s.source = sources[s.scene.file];
          s.svgNode.replaceChildren();
          s.svg = d3.select(s.svgNode).append("svg").attr("viewBox", `0 0 ${W} ${s.scene.height || 360}`).attr("role", "img").attr("aria-label", s.scene.title);
          // Mesto za najduže objašnjenje i najviše istaknutih redova, da se ništa ne pomera između kadrova.
          let tallest = 0;
          s.say.style.minHeight = "";
          for (const f of s.frames) { s.say.innerHTML = f.say; tallest = Math.max(tallest, s.say.offsetHeight); }
          s.say.style.minHeight = tallest + "px";
          s.now.style.setProperty("--rows", Math.max(1, ...s.frames.map((f) => (f.hl || []).length)));
        });
        last = Math.max(...sides.map((s) => s.frames.length)) - 1;
        range.max = last;
      }
      function go(n, animate = true) {
        i = Math.max(0, Math.min(last, n));
        for (const s of sides) {
          const at = Math.min(i, s.frames.length - 1), f = s.frames[at], code = s.source.split("\n");
          render(s.svg, s.scene.draw(f, input), animate);
          s.say.innerHTML = f.say;
          s.count.textContent = `${at + 1}/${s.frames.length}${i >= s.frames.length - 1 ? ", gotovo" : ""}`;
          s.node.classList.toggle("done", i >= s.frames.length - 1);
          s.now.replaceChildren(...[...new Set(findLines(s.source, f.hl))].sort((a, b) => a - b).map((r) => el("span", { class: "ln", html: `<i>${r + 1}</i>${paintCode(code[r].trim()) || " "}` })));
        }
        range.value = i; count.textContent = `${i + 1}/${last + 1}`;
        prev.disabled = i === 0; next.disabled = i === last;
        label();
      }
      const label = () => { play.textContent = timer ? "Pauza" : i === last ? "Ponovo" : "Pusti"; };
      const tick = () => {
        // Čitaju se dva objašnjenja, pa se čeka zbir oba, ali ne i ono koje već stoji na kraju.
        const chars = sides.reduce((sum, s) => sum + (i < s.frames.length ? s.say.textContent.length : 0), 0);
        timer = setTimeout(() => { go(i + 1); if (i < last) tick(); else stop(); }, (1100 + chars * 42) / speedValue);
      };
      function stop() { clearTimeout(timer); timer = null; label(); }
      function toggle() { if (timer) return stop(); if (i === last) go(0); if (i < last) tick(); label(); }
      function step(d) { stop(); go(i + d); }
      load(); go(first, false);
      if (autoplay && !reduced) toggle();
      return { stop, toggle, step };
    }

    // ---------- poređenje ----------
    const fmt = (ns) => {
      if (ns == null) return "nije mereno";
      const [v, u] = ns < 1e3 ? [ns, "ns"] : ns < 1e6 ? [ns / 1e3, "µs"] : ns < 1e9 ? [ns / 1e6, "ms"] : [ns / 1e9, "s"];
      return `${v.toLocaleString("sr-Latn", { maximumSignificantDigits: 3 })} ${u}`;
    };
    const num = (n) => n.toLocaleString("sr-Latn");

    /** Tab „Dublje“: dublje objašnjenje, sa malim animacijama uz odeljke (d.figures, po naslovu odeljka). */
    function deepView() {
      const d = spec.deep, figs = d.figures ?? {};
      figureStops.length = 0;
      main.append(el("div", { class: "deep" }, el("h2", {}, d.title),
        el("div", { class: "article" }, ...d.article.map(([t, h]) =>
          el("section", {}, el("h3", {}, t), el("div", {}, el("div", { html: h }), figs[t] ? figureView(figs[t]) : null))))));
      player = { stop() { figureStops.splice(0).forEach((f) => f()); }, toggle() {}, step() {} };
    }

    /** UML dijagram klasa sa objašnjenjem strelica i napomenom. */
    const classFigure = (uml, title = "UML dijagram klasa") => el("section", { class: "uml-figure" }, el("h3", {}, title),
      el("div", { class: "panel" }, LC.uml.classSvg(uml), LC.uml.legend(uml)), uml.note ? el("p", { html: uml.note }) : null);
    /** Tab „UML“: klase i sekvenca osnovnog primera; primeri imaju svoje dijagrame u tabu „Primeri“. */
    function umlTab() {
      main.append(el("div", { class: "intro" }, el("h2", {}, `${spec.title} u UML-u`),
        el("p", {}, `Dijagram je nacrtan prema fajlu src/${mainUml.file}.rs. U zagradi je uloga iz knjige. Dijagrami za ostale programe su u tabu „Primeri“.`)),
      classFigure(mainUml, "Dijagram klasa"),
      el("section", { class: "uml-figure" }, el("h3", {}, "Dijagram sekvence"), el("div", { class: "panel" }, LC.uml.sequenceSvg(mainUml.sequence)), el("p", { html: mainUml.sequenceNote })));
      player = { stop() {}, toggle() {}, step() {} };
    }

    /** Mala animacija unutar teksta: kadrovi i crtanje kao kod scene, bez koda i bez brojača poteza. */
    function figureView(fig) {
      const frames = fig.frames(input);
      let i = 0, timer = null;
      const node = el("div", { class: "draw" });
      const svg = d3.select(node).append("svg").attr("viewBox", `0 0 ${W} ${fig.height}`).attr("role", "img").attr("aria-label", fig.label ?? "animacija");
      const say = el("div", { class: "say", "aria-live": "polite" });
      const play = el("button", { class: "btn primary", type: "button", onclick: () => (timer ? stop() : start()) }, "Pusti");
      const prev = el("button", { class: "btn", type: "button", "aria-label": "Korak nazad", onclick: () => { stop(); go(i - 1); } }, "◀");
      const next = el("button", { class: "btn", type: "button", "aria-label": "Korak napred", onclick: () => { stop(); go(i + 1); } }, "▶");
      const box = el("div", { class: "work solo" }, el("div", { class: "stage" }, node, say, el("div", { class: "controls" }, play, prev, next)));
      function go(n, animate = true) {
        i = Math.max(0, Math.min(frames.length - 1, n));
        const f = frames[i];
        render(svg, fig.draw(f, input), animate);
        say.innerHTML = f.say;
        prev.disabled = i === 0; next.disabled = i === frames.length - 1;
      }
      function start() {
        if (i >= frames.length - 1) go(0);
        play.textContent = "Pauza";
        timer = setInterval(() => { if (i >= frames.length - 1) return stop(); go(i + 1); }, 1800);
      }
      function stop() { clearInterval(timer); timer = null; play.textContent = "Pusti"; }
      figureStops.push(stop);
      // Prvi kadar tek kad je figura u stranici: d3 prelazi na nevezanom čvoru javljaju grešku.
      setTimeout(() => go(0, false), 0);
      return box;
    }

    /** Tabela osobina; kolona koju nijedno rešenje nema se ne prikazuje. */
    function traits(sols) {
      const cols = [["Vreme", "time"], ["Memorija", "space"], ["Dobro", "pro"], ["Loše", "con"]].filter(([, k]) => sols.some((s) => s[k]));
      if (!cols.length) return null;
      return el("div", {}, el("h3", {}, cols[0][1] === "time" ? "Složenost i osobine" : "Osobine"), el("div", { class: "scroll" }, el("table", {},
        el("thead", {}, el("tr", {}, ...["Rešenje", ...cols.map(([h]) => h)].map((h) => el("th", {}, h)))),
        el("tbody", {}, ...sols.map((s) => el("tr", { class: s.best ? "best" : "" }, el("td", {}, s.name + (s.best ? " ✓" : "")), ...cols.map(([, k]) => el("td", { html: s[k] ?? "" }))))))));
    }

    function compareView() {
      const c = spec.compare;
      const sols = spec.scenes.filter((s) => s.file).map((s, i) => ({ ...s, color: `var(--c${i + 1})` }));
      const layouts = Object.keys(bench);
      // SQL nema merenje (zavisi od alata), pa ostaju tekst, tabela složenosti i poređenje po jasnoći.
      if (!layouts.length) {
        main.append(el("div", { class: "cmp" },
          el("div", { class: "verdict" }, el("h2", {}, c.verdictTitle), el("div", { html: c.verdict(bench, num) })),
          traits(sols),
          article(c.article)));
        player = { stop() {}, toggle() {}, step() {} };
        return;
      }
      let layout = layouts[0], cancelRace = () => {};

      const seg = (label, opts, get, set) => {
        const box = el("span", { class: "seg", role: "group", "aria-label": label });
        for (const [v, t] of opts) box.append(el("button", { type: "button", onclick: () => { set(v); sync(); } }, t));
        const sync = () => [...box.children].forEach((b, i) => b.setAttribute("aria-pressed", opts[i][0] === get()));
        sync(); return box;
      };

      // trka
      const raceSizes = c.race || bench[layouts[0]].filter((r) => sols.every((s) => r[s.file] != null)).map((r) => r.n).filter((n) => Number.isInteger(Math.log10(n)));
      let n = raceSizes.at(-1);
      const lanes = sols.map((s) => {
        const fill = el("div", { class: "fill", style: `background:${s.color}` }), time = el("b");
        return { s, fill, time, node: el("div", { class: "lane" }, el("div", { class: "top" }, el("span", {}, s.name), time), el("div", { class: "track" }, fill)) };
      });
      const raceNote = el("p", { class: "note" });
      function race() {
        cancelRace();
        const row = bench[layout].find((r) => r.n === n);
        const worst = Math.max(...sols.map((s) => row[s.file])), total = 5000;
        const best = sols.reduce((a, b) => (row[a.file] <= row[b.file] ? a : b));
        raceNote.textContent = `Usporeno tako da najsporije rešenje traje 5 sekundi. Najbrže ovde: ${best.name}, ${num(Math.round((worst / row[best.file]) * 10) / 10)} puta brže od najsporijeg.`;
        const finish = () => lanes.forEach((l) => { l.fill.style.width = "100%"; l.time.textContent = fmt(row[l.s.file]); });
        if (reduced) return finish();
        const t = d3.timer((e) => {
          for (const l of lanes) {
            const p = Math.min(1, e / ((row[l.s.file] / worst) * total));
            l.fill.style.width = p * 100 + "%";
            l.time.textContent = fmt(row[l.s.file] * p) + (p === 1 ? " ✓" : "");
          }
          if (e > total) t.stop();
        });
        cancelRace = () => t.stop();
      }

      const chart = el("div", { class: "chart" }), table = el("div", { class: "scroll" });
      const refresh = () => { drawChart(chart, bench[layout], sols); fillTable(table, bench[layout], sols); race(); };
      const legend = el("div", { class: "legend" }, ...sols.map((s) => el("span", {}, el("i", { style: `background:${s.color}` }), s.name)));

      main.append(el("div", { class: "cmp" },
        el("div", { class: "verdict" }, el("h2", {}, c.verdictTitle), el("div", { html: c.verdict(bench, num) })),
        el("div", {}, el("h3", {}, "Izmereno u Rustu"), el("p", { class: "note", html: c.benchNote }),
          el("div", { class: "row" }, "Raspored ulaza", seg("Raspored ulaza", c.layouts, () => layout, (v) => { layout = v; refresh(); })),
          el("div", { class: "split" },
            el("div", { class: "panel" }, el("h3", {}, "Trka"),
              el("div", { class: "row" }, "n =", seg("Veličina ulaza", raceSizes.map((v) => [v, num(v)]), () => n, (v) => { n = v; race(); }), el("button", { class: "btn", type: "button", onclick: race }, "Ponovo")),
              raceNote, ...lanes.map((l) => l.node)),
            el("div", { class: "panel" }, el("h3", {}, "Vreme po pozivu za razne n"), el("p", { class: "note" }, "Obe ose su logaritamske: manji nagib znači sporiji rast."), legend, chart,
              el("details", {}, el("summary", {}, "Tabela sa merenjima"), table)))),
        traits(sols),
        article(c.article)));
      refresh();
      player = { stop: () => cancelRace(), toggle: race, step() {} };
    }

    function fillTable(box, rows, sols) {
      box.replaceChildren(el("table", {}, el("thead", {}, el("tr", {}, el("th", { class: "num" }, "n"), ...sols.map((s) => el("th", { class: "num" }, s.name)))),
        el("tbody", {}, ...rows.map((r) => el("tr", {}, el("td", { class: "num" }, num(r.n)), ...sols.map((s) => el("td", { class: "num" }, fmt(r[s.file]))))))));
    }

    function drawChart(box, rows, sols) {
      box.replaceChildren();
      const w = 560, h = 320, m = { t: 10, r: 38, b: 40, l: 62 };
      const x = d3.scaleLog(d3.extent(rows, (r) => r.n), [m.l, w - m.r]);
      const all = rows.flatMap((r) => sols.map((s) => r[s.file]).filter((v) => v != null));
      const y = d3.scaleLog([10 ** Math.floor(Math.log10(d3.min(all))), 10 ** Math.ceil(Math.log10(d3.max(all)))], [h - m.b, m.t]);
      const svg = d3.select(box).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("role", "img").attr("aria-label", "Vreme po pozivu u zavisnosti od n");
      const pow = (d) => Math.abs(Math.log10(d) % 1) < 1e-9;
      const ys = y.ticks().filter(pow), tens = x.ticks().filter(pow);
      // Dugačke oznake (milioni, milijarde) bi se preklopile, pa ostaje svaka druga.
      // Na kratkoj osi (n od 1 do 8) stepena desetice nema dovoljno, pa se ispisuju izmerena n.
      const xs = tens.length > 6 ? tens.filter((_, i) => i % 2) : tens.length < 2 ? rows.map((r) => r.n) : tens;
      svg.append("g").attr("class", "grid").selectAll("line").data(ys).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
      svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickValues(ys).tickFormat(fmt).tickSize(0).tickPadding(8)).select(".domain").remove();
      svg.append("g").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickValues(xs).tickFormat(num).tickSize(0).tickPadding(8));
      svg.append("text").attr("x", (m.l + w - m.r) / 2).attr("y", h - 4).attr("text-anchor", "middle").text(`n, ${spec.compare.nLabel}`);
      const cross = svg.append("line").attr("y1", m.t).attr("y2", h - m.b).attr("stroke", "var(--line-strong)").style("display", "none");
      for (const s of sols) {
        const pts = rows.filter((r) => r[s.file] != null);
        svg.append("path").attr("fill", "none").attr("stroke-width", 2).attr("stroke-linejoin", "round").attr("stroke-linecap", "round").style("stroke", s.color)
          .attr("d", d3.line((r) => x(r.n), (r) => y(r[s.file]))(pts));
        const e = pts.at(-1);
        svg.append("circle").attr("cx", x(e.n)).attr("cy", y(e[s.file])).attr("r", 4.5).style("fill", s.color).style("stroke", "var(--surface)").attr("stroke-width", 2);
      }
      const tip = el("div", { class: "tip", hidden: true }); box.append(tip);
      let k = rows.length - 1;
      const hover = (idx) => {
        k = Math.max(0, Math.min(rows.length - 1, idx));
        const r = rows[k]; cross.style("display", null).attr("x1", x(r.n)).attr("x2", x(r.n));
        tip.hidden = false;
        tip.replaceChildren(el("div", {}, `n = ${num(r.n)}`), ...sols.map((s) => el("div", {}, el("i", { style: `background:${s.color}` }), el("b", {}, fmt(r[s.file])), el("span", {}, s.name))));
        const px = (x(r.n) / w) * box.clientWidth;
        tip.style.left = px > box.clientWidth / 2 ? "auto" : px + 12 + "px";
        tip.style.right = px > box.clientWidth / 2 ? box.clientWidth - px + 12 + "px" : "auto";
      };
      const hide = () => { tip.hidden = true; cross.style("display", "none"); };
      svg.attr("tabindex", 0).on("pointermove", (e) => hover(d3.leastIndex(rows, (r) => Math.abs(x(r.n) - d3.pointer(e)[0]))))
        .on("pointerleave", hide).on("focus", () => hover(k)).on("blur", hide)
        .on("keydown", (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); hover(k + (e.key === "ArrowLeft" ? -1 : 1)); } });
    }

    document.addEventListener("keydown", (e) => {
      if (e.target.closest("input, select") || e.ctrlKey || e.metaKey || e.altKey || !player) return;
      if (e.key === " " && !e.target.closest("button, summary, a")) { e.preventDefault(); player.toggle(); }
      if (e.key === "ArrowRight") player.step(1);
      if (e.key === "ArrowLeft") player.step(-1);
    });

    // #id ili #id:kadar (drugi oblik otvara tačno taj kadar, bez puštanja)
    const fromHash = () => {
      const [id, f] = location.hash.slice(1).split(":");
      const ok = tabs.some((t) => t.id === id) || (exampleList && /^primeri-\d+$/.test(id));
      show(ok ? id : tabs[0].id, ok && f ? +f : 0, !f);
    };
    addEventListener("hashchange", fromHash);
    fromHash();
  }

  globalThis.LC = { W, mark, tree, nary, diagram, memory, memoryView, lifeline, byteRows, tooLong, withMain, mainSource, start, findLines, forLeetCode, scrollFor, paint, paintSql, paintSh, sql, text, esc, examples };
})();
