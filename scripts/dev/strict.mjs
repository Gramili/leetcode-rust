// Stroge provere crteža; koriste ih build.mjs (zadaci) i build_algorithms.mjs (ostale celine).
/**
 * Stroge provere crteža, za stranice sa `strict: true`: nema preklopljenog teksta, strelica ne prolazi
 * kroz tuđu kutiju, i svaki kadar menja nešto na slici. Širina znaka je procena (mono 0,6, sans 0,55).
 */
function drawingProblem(marks) {
  const texts = [], cells = marks.filter((m) => m.type === "cell");
  const box = (t, x, y, size, anchor, k) => { const w = String(t).length * size * k; return { x: anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x, y: y - size * 0.75, w, h: size * 0.95 }; };
  for (const m of marks) {
    if (m.type === "text" && m.text !== "") texts.push({ ...box(m.text, m.x, m.y, m.size ?? 16, m.anchor, /label/.test(m.cls ?? "") ? 0.53 : 0.6), name: m.text, onWire: m.onWire });
    if (m.type === "cell" && m.text !== "" && m.text != null) {
      const b = box(m.text, m.x + m.w / 2, m.y + m.h / 2 + (m.size ?? 20) * 0.35, m.size ?? 20, "middle", 0.6);
      if (b.w > m.w) return `„${m.text}“ ne staje u kutiju ${m.key}`;
      texts.push({ ...b, name: m.text });
    }
    if (m.type === "cell" && m.sub) texts.push({ ...box(m.sub, m.x + m.w / 2, m.y + m.h + 17, 14, "middle", 0.6), name: m.sub });
  }
  const hit = (a, b) => a.x + 1 < b.x + b.w && b.x + 1 < a.x + a.w && a.y + 1 < b.y + b.h && b.y + 1 < a.y + a.h;
  const inside = (a, b) => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;
  for (const t of texts) if (t.x < 0 || t.x + t.w > 760) return `„${t.name}“ izlazi sa scene`;
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) if (hit(texts[i], texts[j])) return `tekstovi „${texts[i].name}“ i „${texts[j].name}“ se preklapaju`;
  for (const t of texts) for (const c of cells) if (hit(t, c) && !inside(t, c)) return `tekst „${t.name}“ prelazi ivicu kutije ${c.key}`;
  for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
    const [a, b] = [cells[i], cells[j]];
    if (!a.over && !b.over && hit(a, b) && !inside(a, b) && !inside(b, a)) return `kutije ${a.key} i ${b.key} se preklapaju`;
  }
  // Duž protiv pravougaonika: odsecanje po obe ose (Liang-Barsky).
  const crosses = (l, r) => {
    let lo = 0, hi = 1;
    for (const [p, q] of [[l.x1 - l.x2, l.x1 - r.x], [l.x2 - l.x1, r.x + r.w - l.x1], [l.y1 - l.y2, l.y1 - r.y], [l.y2 - l.y1, r.y + r.h - l.y1]]) {
      if (p === 0) { if (q < 0) return false; } else if (p < 0) lo = Math.max(lo, q / p); else hi = Math.min(hi, q / p);
    }
    return hi - lo > 0.01;
  };
  const holds = (r, x, y) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
  for (const l of marks.filter((m) => m.type === "link")) {
    for (const c of cells.filter((c) => !c.over)) {
      const r = { x: c.x + 4, y: c.y + 4, w: c.w - 8, h: c.h - 8 };
      if (!holds(c, l.x1, l.y1) && !holds(c, l.x2, l.y2) && crosses(l, r)) return `strelica ${l.key} prolazi kroz kutiju ${c.key}`;
    }
    for (const t of texts) if (!t.onWire && crosses(l, { x: t.x + 2, y: t.y + 2, w: t.w - 4, h: t.h - 4 })) return `strelica ${l.key} prelazi preko teksta „${t.name}“`;
  }
  return null;
}

/** Cela animacija: najmanje kadrova, i nijedan korak koji ništa ne menja na slici. */
export function strictCheck(where, frames, draw, least) {
  if (frames.length < least) throw new Error(`${where}: samo ${frames.length} kadra, treba bar ${least}`);
  let before = "";
  frames.forEach((f, i) => {
    const marks = draw(f), now = JSON.stringify(marks), problem = drawingProblem(marks);
    if (problem) throw new Error(`${where} kadar ${i}: ${problem}`);
    if (now === before) throw new Error(`${where} kadar ${i}: slika je ista kao u prethodnom kadru`);
    before = now;
  });
}
