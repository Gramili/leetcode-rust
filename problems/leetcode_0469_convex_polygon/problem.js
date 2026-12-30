// Convex Polygon: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const heads = (n) => `${n} ${plural(n, "teme", "temena", "temena")}`;
  const pt = (p) => `(${p[0]}, ${p[1]})`;
  const MAX = 10, REACH = 20;

  // ---------- račun, nezavisan od scena ----------
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  /** Skretanje u temenu b na putu a → b → c. */
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
  const order = (a, b) => a[0] - b[0] || a[1] - b[1];
  const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
  const area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0));
  /** Uglovi omotača, uvijanjem oko temena. */
  function wrap(p) {
    const start = [...p].sort(order)[0], out = [start];
    for (;;) {
      const at = out.at(-1), far = (q) => (q[0] - at[0]) ** 2 + (q[1] - at[1]) ** 2;
      let best = p.find((q) => !eq(q, at));
      for (const q of p) { const t = cross(at, best, q); if (t < 0 || (t === 0 && far(q) > far(best))) best = q; }
      if (eq(best, start)) return out;
      out.push(best);
    }
  }
  function simple(p) {
    const n = p.length, on = (a, b, q) => cross(a, b, q) === 0 && [0, 1].every((k) => q[k] >= Math.min(a[k], b[k]) && q[k] <= Math.max(a[k], b[k])), split = (x, y) => Math.sign(x) * Math.sign(y) < 0;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n];
      if (p.some((q, k) => k !== i && k !== (i + 1) % n && on(a, b, q))) return false;
      for (let j = i + 2; j < n; j++) { const c = p[j], d = p[(j + 1) % n]; if ((j + 1) % n !== i && split(cross(a, b, c), cross(a, b, d)) && split(cross(c, d, a), cross(c, d, b))) return false; }
    }
    return true;
  }
  const convexArea = (p) => area(p) === area(wrap(p));

  // ---------- crtanje ----------
  const X0 = 16, X1 = 452, Y0 = 16, Y1 = 344, PX = 478, H = 360, R = 13;
  function view(points) {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]), [lx, hx, ly, hy] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const unit = Math.min(52, (X1 - X0 - 60) / Math.max(hx - lx, 1), (Y1 - Y0 - 60) / Math.max(hy - ly, 1));
    return (p) => ({ x: (X0 + X1) / 2 + (p[0] - (lx + hx) / 2) * unit, y: (Y0 + Y1) / 2 - (p[1] - (ly + hy) / 2) * unit });
  }
  /** Duž od a do b na ekranu, prekinuta tamo gde bi prešla preko kruga nekog temena. */
  function pieces(key, a, b, circles, o) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), out = [];
    if (len < 1) return out;
    const holes = circles.flatMap((c) => { const t = ((c.x - a.x) * dx + (c.y - a.y) * dy) / len, d = Math.abs((c.x - a.x) * dy - (c.y - a.y) * dx) / len, h = R + 1; return d < h ? [[t - Math.sqrt(h * h - d * d), t + Math.sqrt(h * h - d * d)]] : []; }).sort((p, q) => p[0] - q[0]);
    let from = 0;
    const add = (to) => { if (to - from > 2) out.push([from, to]); };
    for (const [s, e] of holes) { if (e <= 0 || s >= len) continue; add(Math.min(s, len)); from = Math.max(from, e); }
    add(len);
    // Strelica stoji samo na poslednjem komadu.
    return out.map(([s, e], i) => mark.link(`${key}_${i}`, a.x + (dx * s) / len, a.y + (dy * s) / len, a.x + (dx * e) / len, a.y + (dy * e) / len, { ...o, arrow: o.arrow && i === out.length - 1 }));
  }
  /** Prava kroz dve tačke ekrana, odsečena na ivicama crteža. */
  function clip(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y; let t0 = -1e9, t1 = 1e9;
    for (const [p, q] of [[-dx, a.x - X0], [dx, X1 - a.x], [-dy, a.y - Y0], [dy, Y1 - a.y]]) { if (!p) continue; if (p < 0) t0 = Math.max(t0, q / p); else t1 = Math.min(t1, q / p); }
    return [{ x: a.x + t0 * dx, y: a.y + t0 * dy }, { x: a.x + t1 * dx, y: a.y + t1 * dy }];
  }
  const dots = (spots, state) => spots.map((s, i) => mark.cell("v" + i, s.x - R, s.y - R, 2 * R, 2 * R, i, { round: true, size: 13, state: state(i) }));
  /** Stranice poligona; `look(i)` je stanje stranice od temena i do sledećeg. */
  const outline = (spots, look) => spots.flatMap((s, i) => { const o = look(i); return o ? pieces("e" + i, s, spots[(i + 1) % spots.length], spots, o) : []; });
  const list = (lines, y = 60) => lines.map(([t, strong], i) => mark.text("l" + i, PX, y + i * 25, t, { size: 14, cls: strong ? "strong" : "label" }));
  const signText = (v) => (v > 0 ? `+${v}, levo` : v < 0 ? `−${-v}, desno` : "0, pravo");
  const STAR = [[3, 5], [5, 0], [0, 3], [6, 3], [1, 0]];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Poligon bez udubljenja", height: H,
    lead: "Data su temena poligona, redom kojim se obilazi. Poligon je konveksan kad nema nijedno udubljenje: duž između bilo koje dve njegove tačke ostaje u njemu. Da li je ovaj takav?",
    frames({ p }) {
      const n = p.length, f = [], at = (i) => p[(i + n) % n], turns = p.map((b, i) => turn(at(i - 1), b, at(i + 1))), yes = convexArea(p);
      const way = Math.sign(p.reduce((s, a, i) => s + a[0] * at(i + 1)[1] - a[1] * at(i + 1)[0], 0));
      f.push({ p, lines: [[`${heads(n)}`, true], ["broj u krugu je", false], ["mesto u nizu", false]], say: `Poligon ima ${heads(n)}. Stranica spaja svako teme sa sledećim u nizu, a poslednje sa prvim.` });
      const flat = turns.indexOf(0);
      if (flat >= 0) f.push({ p, hot: [flat], lines: [[`teme ${flat}: pravo`, true], ["nije udubljenje", false]], say: `U temenu ${flat} se ide pravo: ono je na sredini stranice. Zadatak to dozvoljava, i konveksnost se time ne kvari.` });
      const dent = turns.findIndex((t) => t * way < 0);
      if (dent >= 0) f.push({ p, hot: [dent], chord: [(dent + n - 1) % n, (dent + 1) % n], lines: [[`teme ${dent}: udubljenje`, true], ["kratka duž preko njega", false], ["izlazi iz poligona", false]], say: `Teme ${dent} je uvučeno. Spoji tačku tik pre njega sa tačkom tik posle njega: ta kratka duž ide spolja. Istaknuta duž između suseda, ${(dent + n - 1) % n} i ${(dent + 1) % n}, pokazuje sa koje strane. Jedno takvo mesto je dovoljno.` });
      else f.push({ p, hot: p.map((_, i) => i).filter((i) => turns[i]), lines: [["nema udubljenja", true], ["svi uglovi su", false], ["okrenuti ka spolja", false]], say: "Svaki ugao je okrenut ka spolja. Koju god duž da povučeš između dve tačke poligona, ostaje u njemu." });
      f.push({ p: STAR, star: true, lines: [["zvezda", true], ["stranice se seku", false], ["ne može da stigne", false]], say: `<b>Šta zadatak ne daje.</b> U ovoj zvezdi se u svakom temenu skreće na istu stranu, a ona ipak nije konveksna: obilazak napravi dva puna kruga i stranice se seku. Zadatak garantuje <b>prost</b> poligon, kod kog se stranice ne seku.` });
      f.push({ p, done: true, answer: yes, lines: [[`odgovor: ${yes}`, true]], say: `Odgovor je <b>${yes}</b>. Oko to vidi odmah, a program ima samo koordinate.` });
      return f;
    },
    draw(f) {
      const at = view(f.p), s = f.p.map(at), st = f.done ? (f.answer ? "found" : "compare") : null;
      return [...outline(s, () => ({ state: f.star ? "compare" : st ?? "seen", arrow: f.star })), ...(f.chord ? pieces("ch", s[f.chord[0]], s[f.chord[1]], s, { state: "active" }) : []), ...dots(s, (i) => st ?? (f.star ? "compare" : f.hot?.includes(i) ? "active" : "idle")), ...list(f.lines)];
    },
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[[0,0],[0,5],[5,5],[5,0]]            ->  true
[[0,0],[0,10],[10,10],[10,0],[5,5]]  ->  false</pre>
        <p>Prvi je kvadrat. U drugom je jedno teme uvučeno u sredinu, pa kvadratu fali parče.</p>`],
      ["Kako se vidi skretanje", `
        <p>Od tri uzastopna temena a, b i c nastaju dva vektora, a → b i b → c. Njihov ${concept("vektorski-proizvod", "vektorski proizvod")} kaže kako se u temenu b skreće:</p>
        <ul><li>pozitivan: ulevo;</li><li>negativan: udesno;</li><li>nula: ide se pravo.</li></ul>
        <p>Ugao se ne računa, nema deljenja ni zaokruživanja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Temena ima od 3 do 10.000, i sva su različita.</li>
        <li>Koordinate su od −10.000 do 10.000.</li>
        <li>Poligon je prost: u svakom temenu se sastaju tačno dve stranice, a inače se stranice ne dodiruju.</li></ul>
        <p>Smer obilaska <b>nije</b> zadat: može biti i u smeru kazaljke i suprotno. Zato se ne sme tražiti baš levo skretanje.</p>`],
      ["Staje li proizvod u i32", `
        <p>Razlika dve koordinate je najviše 20.000, a proizvod dve razlike najviše 400 miliona. Razlika dva takva proizvoda bi na prvi pogled mogla da bude 800 miliona, i to staje u ${code("i32")}, čija je granica oko 2.147 miliona. Zapravo je i manja: vektorski proizvod je dvostruka površina trougla, a trougao u kvadratu 20.000 × 20.000 ne može da zauzme više od polovine.</p>
        <p>Ovde zato ${code("i64")} nije potreban. Kad bi koordinate išle preko oko 16.000, i procena bi prešla granicu, pa bi razliku trebalo ponovo izračunati.</p>`],
      ["Srodni zadaci", `
        <p>${problem("0149", "max_points_on_line", "Max Points on a Line")} istim proizvodom proverava da li su tri tačke na jednoj pravoj. ${problem("0335", "self_crossing", "Self Crossing")} pita da li put seče samog sebe, dakle baš ono što je ovde zagarantovano da se ne dešava.</p>`],
    ],
  };

  // ---------- 1. svaka stranica ----------
  const sides = {
    id: "stranice", tab: "1. Prava kroz svaku stranicu", name: "Prava kroz svaku stranicu", file: "every_side", technique: ["Brute force", "Cross product"], title: "Produži stranicu i pogledaj ko je s druge strane", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Konveksan poligon ceo leži sa jedne strane svake svoje stranice, kad se ona produži u pravu. Za svaku stranicu se zato pogledaju sva temena.",
    pro: "Neposredno sledi iz slike; odbije i zvezdu, koja se sama seče", con: "Za 10.000 temena 100 miliona provera",
    why: [["Prednost", "Odbije i zvezdu, u kojoj se uvek skreće na istu stranu."], ["Mana", "Svaka stranica iznova gleda sva temena."]],
    frames({ p }) {
      const n = p.length, f = [];
      f.push({ lines: [["prava kroz stranicu", true], ["temena levo i desno", false]], hl: ["for i in 0..n {"], say: `Stranica ima ${n}. Kroz svaku se povuče prava, i prebroji se da li ima temena sa obe njene strane.` });
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[(i + 1) % n], side = p.map((q) => Math.sign(cross(a, b, q))), l = side.filter((x) => x > 0).length, r = side.filter((x) => x < 0).length, bad = l > 0 && r > 0;
        const lines = [[`stranica ${i} → ${(i + 1) % n}`, true], [`levo: ${l}`, false], [`desno: ${r}`, false], [`na pravoj: ${n - l - r}`, false]];
        f.push({ i, side, bad, lines, hl: ["let (a, b) = (&points[i], &points[(i + 1) % n]);", "let side = dx * (p[1] - a[1]) - dy * (p[0] - a[0]);", ...(bad ? ["if left && right {"] : [])], say: `Prava kroz temena ${i} i ${(i + 1) % n}: levo od nje je ${l}, desno ${r}.${bad ? " <b>Ima ih sa obe strane</b>, pa prava seče poligon." : i === 0 ? ` ${n - l - r > 2 ? "Teme koje je na samoj pravoj ne smeta. " : ""}Sva ostala su sa iste strane, i ova stranica je u redu.` : " Stranica je u redu."}` });
        if (bad) { f.push({ i, side, bad, done: true, answer: false, lines: [["odgovor: false", true], ...lines], hl: ["return false;"], say: `Poligon nije konveksan. ${n - i - 1 ? `Preostale stranice (${n - i - 1}) nisu ni gledane.` : "To je bila poslednja stranica."}` }); return f; }
      }
      f.push({ done: true, answer: true, lines: [["odgovor: true", true], [`${n} · ${n} = ${n * n} provera`, false]], hl: ["for p in &points {"], say: `Nijedna prava ne seče poligon, pa je konveksan. Za to je trebalo ${n} · ${n} = ${n * n} provera.` });
      return f;
    },
    draw(f, { p }) {
      const at = view(p), s = p.map(at), m = [], n = p.length;
      if (f.i != null) { const [a, b] = clip(s[f.i], s[(f.i + 1) % n]); m.push(...pieces("ln", a, b, s, { state: f.bad ? "compare" : "active" })); }
      return [...m, ...outline(s, (i) => (i === f.i ? null : { state: f.done && f.answer ? "found" : "seen" })), ...dots(s, (i) => (f.done && f.answer ? "found" : !f.side ? "idle" : f.side[i] === 0 ? "active" : f.side[i] > 0 ? "found" : "compare")), ...list(f.lines)];
    },
    article: [
      ["Ideja", `
        <p>Udubljenje znači da neka stranica, kad se produži, prođe kroz unutrašnjost. Tada ima temena i levo i desno od nje. Kod konveksnog poligona se to ne dešava ni kod jedne stranice.</p>`],
      ["Kako se zna strana", `
        <p>Za pravu kroz a i b i neku tačku p, znak proizvoda (b − a) × (p − a) kaže da li je p levo, desno ili na samoj pravoj. Isti ${concept("vektorski-proizvod", "proizvod")} koristi i brzo rešenje, samo za drugo pitanje.</p>`],
      ["Zašto je tačno", `
        <ul><li><b>Ako je poligon konveksan,</b> svaka stranica leži na njegovoj ivici. Kad bi temena bila sa obe strane te prave, duž između njih bi prešla preko prave, i oblik bi se oko stranice širio na obe strane. Ona tada ne bi bila ivica.</li>
        <li><b>Ako su sva temena sa iste strane svake stranice,</b> poligon je baš presek tih poluravni. Poluravan je konveksna, a presek konveksnih oblika je konveksan.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za 10.000 temena je to 100 miliona proizvoda. Kad udubljenja nema, nema ni ranijeg izlaza. <b>Dodatna memorija, O(1)</b>.</p>`],
      ["Zamke", `
        <ul><li><b>Temena na pravoj.</b> Uvek su bar dva, krajevi same stranice. Poređenje mora da bude strogo, inače se svaki poligon proglasi udubljenim.</li>
        <li><b>Poslednja stranica.</b> Ide od poslednjeg temena do prvog. Ko stane na n − 1, može da propusti baš nju.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("left |= side > 0")} dopisuje novi podatak bez grananja: jednom postavljeno ${code("true")} ostaje.</li>
        <li>Izlaz je posle unutrašnje petlje, a ne u njoj. Unutrašnja petlja tako nema nijednu odluku koja zavisi od podataka.</li></ul>`],
    ],
  };

  // ---------- 2. omotač ----------
  const hull = {
    id: "omotac", tab: "2. Konveksni omotač", name: "Konveksni omotač", file: "hull", technique: ["Convex hull", "Sorting", "Cross product"], title: "Zategni gumicu oko temena i vidi ko je ne dodiruje", height: H,
    time: "O(n log n)", space: "O(n)",
    lead: "Omotač je najmanji konveksan oblik koji sadrži sva temena, kao gumica zategnuta oko eksera. Poligon je konveksan tačno kad gumica dodiruje svako teme.",
    pro: "Ne zavisi od toga kojim su redom temena data", con: "Uređivanje i pomoćni niz, samo da bi se na kraju uporedila dva broja",
    why: [["Prednost", "Usput se dobija i sam omotač, koji je u stvarnim programima često ono što treba."], ["Mana", "Baca redosled temena, a baš on u ovom zadatku štedi posao."]],
    frames({ p }) {
      const n = p.length, f = [], idx = p.map((_, i) => i).sort((a, b) => order(p[a], p[b]));
      const names = (xs) => xs.join(", ");
      f.push({ lines: [["temena bez redosleda", true]], hl: ["let mut sorted: Vec<_> = points.iter().map(|p| (p[0], p[1])).collect();"], say: "Redosled obilaska se zaboravlja: ostaje samo skup tačaka." });
      f.push({ sorted: true, lines: [["sleva udesno", true], [names(idx), false]], hl: ["sorted.sort_unstable();"], say: `Tačke se urede po x, a na istom x po y: ${names(idx)}. Od krajnje leve, ${idx[0]}, do krajnje desne, ${idx.at(-1)}, pravi se prvo donja, pa gornja polovina.` });
      const half = (seq, which, done) => {
        const chain = []; let told = false, flat = false;
        for (const k of seq) {
          const out = [];
          while (chain.length > 1 && turn(p[chain.at(-2)], p[chain.at(-1)], p[k]) < 0) out.push(chain.pop());
          const zero = chain.length > 1 && turn(p[chain.at(-2)], p[chain.at(-1)], p[k]) === 0;
          chain.push(k);
          if (chain.length + out.length < 2) continue;
          const say = out.length ? `Stiže ${k}. Preko ${names(out)} bi se skrenulo udesno, pa ${out.length === 1 ? "to teme ispada" : "ta temena ispadaju"} iz polovine.${told ? "" : " Omotač se obilazi samo ulevo ili pravo."}` : zero && !flat ? `Stiže ${k}: ide se pravo, i sva tri temena ostaju. Kad bi se pri nuli izbacivalo, teme na sredini stranice bi pokvarilo brojanje.` : `Stiže ${k}, i nadovezuje se na ${chain.at(-2)}.`;
          if (out.length) told = true; if (zero && !out.length) flat = true;
          f.push({ chain: [...chain], prev: done, now: k, out, lines: [[`${which} polovina`, true], [names(chain), false], ...(out.length ? [[`ispada: ${names(out)}`, false]] : [])], hl: out.length ? ["chain.pop();", "chain.push(p);"] : ["chain.push(p);"], say });
        }
        return chain;
      };
      const lower = half(idx, "donja", null), upper = half([...idx].reverse(), "gornja", lower), total = lower.length + upper.length - 2, ok = total === n;
      const on = [...lower, ...upper];
      f.push({ chain: upper, prev: lower, on, done: true, answer: ok, lines: [[`odgovor: ${ok}`, true], [`${lower.length} + ${upper.length} − 2 = ${total}`, false], [`temena: ${n}`, false]], hl: ["lower + upper - 2 == points.len()"], say: `Donja polovina ima ${lower.length}, a gornja ${upper.length}. Dva krajnja temena su u obe, pa je na omotaču ukupno ${total}, od ${n}. ${ok ? "Gumica dodiruje svako teme: poligon je konveksan." : `Van omotača: ${names(p.map((_, i) => i).filter((i) => !on.includes(i)))}. Poligon nije konveksan.`}` });
      return f;
    },
    draw(f, { p }) {
      const at = view(p), s = p.map(at), path = (key, c, o) => (c ?? []).slice(1).flatMap((k, i) => pieces(`${key}${c[i]}_${k}`, s[c[i]], s[k], s, o));
      return [...path("lo", f.prev, { state: f.done ? "found" : "seen" }), ...path("ch", f.chain, { state: f.done ? "found" : "active" }), ...dots(s, (i) => (f.done ? (f.on.includes(i) ? "found" : "compare") : f.out?.includes(i) ? "compare" : f.now === i ? "active" : f.chain?.includes(i) || f.prev?.includes(i) ? "seen" : f.sorted ? "idle" : "ghost")), ...list(f.lines)];
    },
    article: [
      ["Ideja", `
        <p>${concept("konveksni-omotac", "Konveksni omotač")} skupa tačaka je najmanji konveksan poligon koji ih sve sadrži. Ako je poligon već konveksan, on je sam svoj omotač, i svako teme je na njemu. Ako ima udubljenje, uvučeno teme ostane unutra.</p>`],
      ["Kako se pravi omotač", `
        <p>Postupak se zove monotoni lanac. Tačke se urede sleva udesno, pa se dodaju jedna po jedna. Kad bi poslednje tri skrenule udesno, srednja je iznad donje ivice, pa ne pripada donjoj polovini i izbacuje se. Isto se ponovi zdesna ulevo za gornju polovinu.</p>`],
      ["Zašto je dovoljno prebrojati", `
        <p>Pitanje je da li mogu sva temena da budu na omotaču, a da poligon ipak ide nekim drugim redom. Ne mogu, jer je prost. Uzmi njegovu stranicu koja nije na omotaču: ona preseca omotač na dva dela, i sa obe strane ima temena. Ostatak poligona mora da obiđe i jedna i druga, dakle da negde pređe preko te stranice, a to prost poligon ne sme. Zato su sve stranice na omotaču.</p>
        <p>Test ${code("exhaustive_small")} to proverava na svim prostim poligonima od 3 do 6 temena na mreži 3 × 3, uključujući temena na sredini stranice.</p>`],
      ["Zamka sa temenima na sredini stranice", `
        <p>Uobičajen omotač zadržava samo krajeve stranica, a tačke na sredini stranice izbacuje. Ovde bi to dalo pogrešan odgovor za svaki poligon sa takvim temenom. Zato je uslov za izbacivanje <b>strogo</b> manje od nule.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: uređivanje. Posle njega je sve linearno, jer svaka tačka jednom uđe u polovinu i najviše jednom iz nje ispadne. <b>Memorija, O(n)</b> za uređenu kopiju i za polovinu omotača.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let [.., a, b] = chain[..]")} čita poslednja dva člana i staje kad ih nema dva. Parovi brojeva se kopiraju, pa ${code("chain")} posle toga može da se menja.</li>
        <li>Parovi ${code("(x, y)")} se porede prvo po x, pa po y, što je baš potreban poredak. Vidi ${concept("sortiranje", "sortiranje")}.</li>
        <li>${concept("rev", "rev")} obiđe isti niz unazad, pa jedna funkcija pravi obe polovine.</li></ul>`],
    ],
  };

  // ---------- 3. skretanja ----------
  const turns = {
    id: "skretanja", tab: "3. Znak skretanja", name: "Znak skretanja", file: "turns", best: true, technique: ["Cross product"], title: "Obiđi jednom: da li se skreće uvek na istu stranu?", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Zamisli vožnju po ivici poligona. Kod konveksnog se volan okreće samo na jednu stranu. Čim se jednom skrene levo, a jednom desno, negde je udubljenje.",
    pro: "Jedan prolaz i dva logička podatka; staje čim vidi obe strane", con: "Tačno je samo zato što se stranice ne seku",
    why: [["Zašto je izabrano", "Jedino je linearno, i ne traži dodatnu memoriju."], ["Ključ", "Redosled temena je već dat, pa svako teme treba uporediti samo sa svoja dva suseda."]],
    frames({ p }) {
      const n = p.length, f = [], log = []; let left = false, right = false, zero = false, said = false;
      const lines = () => [[`levo: ${left ? "da" : "ne"}   desno: ${right ? "da" : "ne"}`, true], ...log.map((t) => [t, false])];
      f.push({ lines: lines(), hl: ["let [.., a, b] = &points[..] else { return true };"], say: `Prva stranica koja se gleda je od temena ${n - 2} do ${n - 1}, dakle sa kraja niza. Tako je krug zatvoren od početka, i nijedno teme nije poseban slučaj.` });
      for (let k = 0; k < n; k++) {
        const ia = (k + n - 2) % n, ib = (k + n - 1) % n, [a, b, c] = [p[ia], p[ib], p[k]], t = turn(a, b, c), before = left || right;
        left ||= t > 0; right ||= t < 0; log.push(`teme ${ib}: ${signText(t)}`);
        const bad = left && right, v = [b[0] - a[0], b[1] - a[1]], w = [c[0] - b[0], c[1] - b[1]];
        let say = `U temenu ${ib}, ${pt(b)}, vektori su ${pt(v)} i ${pt(w)}. Proizvod je ${t}: ${t > 0 ? "skreće se ulevo" : t < 0 ? "skreće se udesno" : "ide se pravo"}.`;
        if (t === 0 && !zero) { zero = true; say += " Nula ne govori ni za jednu stranu, pa se ništa ne beleži."; }
        else if (t !== 0 && !before) say += " To je prvo skretanje, i od sada sva moraju da budu na istu stranu.";
        else if (bad) say += " <b>Ranije se skretalo na drugu stranu.</b>";
        else if (t !== 0 && !said) { said = true; say += " Ista strana kao do sada."; }
        f.push({ tri: [ia, ib, k], bad, t, seen: log.length, lines: lines(), hl: ["let turn = x1 * y2 - y1 * x2;", ...(t > 0 ? ["left |= turn > 0;"] : t < 0 ? ["right |= turn < 0;"] : [])], say });
        if (bad) { f.push({ tri: [ia, ib, k], bad, t, done: true, answer: false, lines: [["odgovor: false", true], ...log.map((x) => [x, false])], hl: ["if left && right {"], say: `Bilo je i levih i desnih skretanja, pa poligon nije konveksan. Odgovor je <b>false</b>${n - k - 1 ? `, a ${heads(n - k - 1)} nije ni gledano` : ", i to tek na poslednjem temenu koje je ostalo"}.` }); return f; }
      }
      f.push({ done: true, answer: true, lines: [["odgovor: true", true], ...log.map((x) => [x, false])], hl: ["for c in &points {"], say: `Sva skretanja su ${left ? "ulevo" : "udesno"}${zero ? " ili pravo" : ""}. Poligon je konveksan: <b>true</b>. ${left ? "Obilazak je bio suprotno od kazaljke na satu." : "Obilazak je bio u smeru kazaljke na satu, i to ne smeta."}` });
      return f;
    },
    draw(f, { p }) {
      const at = view(p), s = p.map(at), all = f.done && f.answer, hot = f.tri ? [f.tri[0], f.tri[1]] : [];
      return [...outline(s, (i) => (hot.includes(i) ? { state: f.bad ? "compare" : "active", arrow: true } : { state: all ? "found" : "seen" })), ...dots(s, (i) => (all ? "found" : f.tri?.[1] === i ? (f.bad ? "compare" : "active") : f.tri?.includes(i) ? "seen" : "idle")), ...list(f.lines, 50)];
    },
    article: [
      ["Ideja", `
        <p>Udubljenje je mesto na kom se skrene na suprotnu stranu od ostalih. Zato nijedno teme ne mora da se poredi sa svima, nego samo sa onim pre i onim posle sebe.</p>`],
      ["Zašto je tačno", `
        <p>Pri obilasku prostog poligona ukupno okretanje je tačno jedan pun krug, 360°, na levu ili na desnu stranu.</p>
        <ul><li><b>Ako ima skretanja na obe strane,</b> jedno je suprotno od ukupnog smera. Unutrašnji ugao je tu veći od 180°, pa je to udubljenje.</li>
        <li><b>Ako su sva na istu stranu,</b> nijedan unutrašnji ugao ne prelazi 180°. Prost poligon sa takvim uglovima je konveksan.</li></ul>`],
      ["Zašto zvezda prođe, i zašto to ne smeta", `
        <p>Petokraka nacrtana u jednom potezu skreće u svakom temenu na istu stranu, ali se okrene za 720°, dakle dva kruga. Provera znaka to ne vidi i vraća ${code("true")}. Zvezda nije prost poligon, pa po zadatku ne može da stigne.</p>
        <p>Kad ulaz nije zagarantovan, treba dodati i da je krug samo jedan. Dovoljno je pratiti smer po x: u konveksnom obilasku on se od levog ka desnom i nazad promeni tačno dvaput, a u zvezdi više puta. Odgovori sva tri rešenja za takve oblike su u poređenju.</p>`],
      ["Zamke", `
        <ul><li><b>Pretpostavljen smer.</b> Uslov „sva skretanja levo“ odbije svaki poligon zadat u smeru kazaljke, pa i prvi primer iz zadatka.</li>
        <li><b>Poređenje sa prethodnim znakom.</b> Ako se pamti samo znak prethodnog skretanja, nula ga obriše: posle levo, pravo, desno razlika se ne vidi. Zato se ovde pamte dva odvojena podatka koji se nikad ne brišu.</li>
        <li><b>Zatvaranje kruga.</b> Skretanja u prvom i poslednjem temenu se lako zaborave.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: po jedan proizvod za teme. <b>Dodatna memorija, O(1)</b>. Konveksan poligon se mora pročitati ceo, jer bi svako nepročitano teme moglo da bude udubljenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let [.., a, b] = &points[..] else")} uzima poslednja dva člana, a za kraći niz ima izlaz. Vidi ${concept("let-else", "let else")} i ${concept("isecak", "isečke")}.</li>
        <li>${code("(a, b) = (b, c)")} pomera prozor za jedno teme. To su reference, pa se tačke ne kopiraju.</li>
        <li>Nema ${code("(i + 1) % n")}: deljenje za svako teme bi bilo suvišan posao.</li></ul>`],
    ],
  };

  LC.start({
    number: 469, title: "Convex Polygon", difficulty: "Srednje", url: "https://leetcode.com/problems/convex-polygon/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "samo vežba: rad sa oblicima u programu radi biblioteka za geometriju ili sama baza (PostGIS), koje uz konveksnost provere i da se stranice ne seku; ova provera se na to oslanja, a stvarni podaci to ne garantuju",
      summary: "Da li je prost poligon, zadat redom temena, bez udubljenja?",
      topics: ["Array", "Math"],
      techniques: ["Brute force", "Convex hull", "Cross product", "Sorting"],
      structures: ["Vec"],
      rust: ["let else", "push and pop", "rev", "Slice", "Slice patterns", "while let"],
    },
    input: {
      fields: [{ id: "p", label: "temena redom, x,y razdvojeni razmakom", size: 44 }],
      presets: [
        { label: "Udubljenje na kraju, i jedno teme na stranici", values: { p: "3,0 6,0 6,4 3,5 0,4 1,2 0,0" } },
        { label: "LeetCode 1: kvadrat", values: { p: "0,0 0,5 5,5 5,0" } },
        { label: "LeetCode 2: uvučeno teme", values: { p: "0,0 0,10 10,10 10,0 5,5" } },
        { label: "Trougao", values: { p: "0,0 5,1 2,4" } },
        { label: "Temena na stranicama", values: { p: "0,0 2,0 4,0 4,2 4,4 2,4 0,4 0,2" } },
        { label: "Osmougao", values: { p: "2,0 4,0 6,2 6,3 4,5 2,5 0,3 0,2" } },
        { label: "Strela", values: { p: "0,0 6,2 0,4 2,2" } },
        { label: "Slovo L", values: { p: "0,0 5,0 5,2 2,2 2,5 0,5" } },
      ],
      parse(v) {
        const p = v.p.replace(/[[\]()]/g, " ").trim().replace(/\s*,\s*/g, ",").split(/[\s;]+/).filter(Boolean).map((t) => { if (!/^-?\d+,-?\d+$/.test(t)) throw new Error(`temena: „${t}“ nije oblika x,y.`); return t.split(",").map(Number); });
        if (p.length < 3 || p.length > MAX) throw new Error(`temena: za prikaz treba od 3 do ${MAX}.`);
        if (p.flat().some((x) => Math.abs(x) > REACH)) throw new Error(`temena: za prikaz su koordinate od −${REACH} do ${REACH}.`);
        if (p.some((a, i) => p.slice(i + 1).some((b) => eq(a, b)))) throw new Error("temena: sva moraju da budu različita.");
        if (!simple(p)) throw new Error("temena: stranice se seku ili dodiruju, a zadatak garantuje prost poligon.");
        return { p };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k);
        for (let k = 0; k < 400; k++) {
          const p = [], n = 3 + pick(6);
          while (p.length < n) { const q = [pick(7), pick(6)]; if (!p.some((a) => eq(a, q))) p.push(q); }
          // Uređeno po uglu oko sredine je najčešće prosto; ostalo se odbaci.
          const c = [0, 1].map((i) => p.reduce((s, q) => s + q[i], 0) / n), way = pick(2) ? 1 : -1;
          p.sort((a, b) => way * (Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0])));
          if (simple(p)) return { p };
        }
        return { p: [[0, 0], [4, 0], [0, 4]] };
      },
      /** Nezavisno od scena: ista površina kao omotač znači da nema udubljenja. */
      valid: ({ p }, ans) => ans === convexArea(p),
    },
    scenes: [task, sides, hull, turns],
    compare: {
      nLabel: "broj temena",
      layouts: [["convex", "konveksan"], ["last", "udubljenje na kraju obilaska"], ["first", "udubljenje na početku"]],
      race: [3, 10, 100, 1000],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Poligoni su nasumični, i u grupi različiti; za veliko n deo temena je na sredini stranice, jer toliko stranica različitog pravca ne staje u dozvoljene koordinate. Svaka tačka je poseban <code>Vec</code>, i rešenje ih na kraju sve pusti. Samo vraćanje memorije sistemu se ne meri, ali prolaz kroz tačke se meri, i kod svih je isti. Za n = 3 udubljenja nema, pa su sva tri rasporeda ista.",
      verdictTitle: "Izabrano: znak skretanja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { convex: "konveksan", last: "udubljenje na kraju", first: "udubljenje na početku" }, names = { every_side: "prava kroz svaku stranicu", hull: "omotač" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.turns * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.turns)}`)));
        const r = at("convex", 10000), s = at("convex", 10), f = at("first", 10000);
        return `<p>Provera znaka je jedina linearna i ne troši dodatnu memoriju. Konveksan poligon sa 10.000 temena proveri za ${t(r.turns)}.</p>
        <ul><li><b>Zašto ne prava kroz svaku stranicu:</b> isti poligon traži ${t(r.every_side)}, ${x(r.every_side, r.turns)} puta više. Na 10 temena je odnos ${x(s.every_side, s.turns)}.</li>
        <li><b>Zašto ne omotač:</b> ${t(r.hull)} za 10.000 temena, ${x(r.hull, r.turns)} puta duže, uz uređivanje i dodatnu memoriju.</li>
        <li><b>Rano zaustavljanje:</b> kad je udubljenje na početku, znak skretanja na 10.000 temena završi za ${t(f.turns)}, i skoro sve to je puštanje ulaza, jer su pogledana samo tri temena. Prava kroz stranicu završi za ${t(f.every_side)}, jer i prvu stranicu poredi sa svim temenima. Omotač nema šta da preskoči: ${t(f.hull)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom poligonu."}</li></ul>`;
      },
      article: [
        ["Šta svako rešenje koristi", `
          <ul><li><b>Prava kroz stranicu</b> koristi samo stranice i položaj ostalih temena prema njima.</li>
          <li><b>Omotač</b> koristi samo skup tačaka. Redosled mora da garantuje zadatak.</li>
          <li><b>Znak skretanja</b> koristi samo redosled i po tri susedna temena. Da se stranice ne seku mora da garantuje zadatak.</li></ul>`],
        ["Kad poligon nije prost", `
          <p>Takvi ulazi ne mogu da stignu, ali pokazuju na šta se koje rešenje oslanja. Odgovore proverava test ${code("not_simple")}:</p>
          <table><thead><tr><th>oblik</th><th>prava kroz stranicu</th><th>omotač</th><th>znak skretanja</th></tr></thead><tbody>
          <tr><td>zvezda, dva kruga</td><td>false</td><td>true</td><td>true</td></tr>
          <tr><td>leptir, dve stranice se seku</td><td>false</td><td>true</td><td>false</td></tr>
          <tr><td>put koji se vrati po istoj stranici</td><td>true</td><td>true</td><td>true</td></tr></tbody></table>
          <p>Leptir ima i leva i desna skretanja, pa ga provera znaka odbije. Zvezda ima samo jedna, i prođe. Vraćanje po istoj pravoj daje nulu, i ne vidi ga nijedno rešenje. Dakle, nijedno od ova tri ne proverava da li je poligon prost.</p>`],
        ["Isti račun, tri pitanja", `
          <p>Sva tri rešenja stoje na istom ${concept("vektorski-proizvod", "vektorskom proizvodu")}. Razlikuje se samo koje se tri tačke uzimaju: stranica i svako teme, poslednje dve na omotaču i nova, ili tri uzastopna temena. Posla je najmanje kad se iskoristi ono što je već dato, a to je redosled.</p>`],
        ["U stvarnom programu", `
          <p>Oblici koje crtaju ljudi ili šalju uređaji umeju da imaju ponovljena temena i stranice koje se seku. Tada prvo treba proveriti da je poligon ispravan, pa tek onda da je konveksan. To rade gotove biblioteke za geometriju. Uz to, koordinate su često ${code("f64")}, pa ni nula više nije pouzdana: skoro ravan ugao može da ispadne i levo i desno.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zbir uglova.</b> Računanje svakog ugla pa sabiranje traži trigonometriju i ${code("f64")}, a odgovara na isto pitanje kao znak.</li>
          <li><b>Poređenje površina.</b> Poligon je konveksan kad ima istu površinu kao svoj omotač. Koristi se u testovima kao uzor, a kao rešenje je omotač sa još jednim prolazom.</li>
          <li><b>Omotač uvijanjem.</b> Isti omotač bez uređivanja, ali u najgorem slučaju O(n²).</li></ul>`],
      ],
    },
  });
})();
