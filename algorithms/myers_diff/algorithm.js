// Myers diff: najmanje obrisanih i umetnutih redova između dva teksta. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, MAX = 7, H = 390;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const page = (to, t) => `<a href="../${to}/index.html">${t}</a>`;
  const P72 = (scene, t) => `<a href="../../problems/leetcode_0072_edit_distance/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const editsN = (n) => `${n} ${plural(n, "izmena", "izmene", "izmena")}`;
  const linesN = (n) => `${n} ${plural(n, "red", "reda", "redova")}`;
  /** „ostao je 1 red“, „ostala su 2 reda“, „ostalo je 5 redova“; `stem` je deo pre nastavka. */
  const left = (stem, n, end = ["o", "la", "lo"], only = "") => `${stem}${plural(n, end[0], end[1], end[2])} ${plural(n, "je", "su", "je")} ${only}${linesN(n)}`;
  const minus = (n) => String(n).replace("-", "−");
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t, size = 15) => mark.text(key, C, y, t, { anchor: "middle", cls: "strong", size });

  // ---------- račun ----------
  // Izmena je [x, y], kao u Rustu: [x, y] čuva red, [x, null] briše, [null, y] umeće.
  const isEdit = ([x, y]) => x === null || y === null;
  const cost = (s) => s.filter(isEdit).length;
  const show = ([x, y], { a, b }) => (y === null ? `−${a[x]}` : x === null ? `+${b[y]}` : `=${a[x]}`);
  const answer = (s, input) => s.map((e) => show(e, input)).join(" ");
  const look = ([x, y]) => (y === null ? "compare" : x === null ? "found" : "seen");
  /** keep[x][y]: koliko zajedničkih redova mogu da sačuvaju ostaci od x i od y. */
  function table({ a, b }) {
    const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
    for (let x = a.length - 1; x >= 0; x--) for (let y = b.length - 1; y >= 0; y--) t[x][y] = a[x] === b[y] ? t[x + 1][y + 1] + 1 : Math.max(t[x + 1][y], t[x][y + 1]);
    return t;
  }
  function walk(t, { a, b }) {
    const out = [];
    for (let x = 0, y = 0; x < a.length || y < b.length;) {
      if (x < a.length && y < b.length && a[x] === b[y]) out.push([x++, y++]);
      else if (y === b.length || (x < a.length && t[x + 1][y] >= t[x][y + 1])) out.push([x++, null]);
      else out.push([null, y++]);
    }
    return out;
  }
  const shortest = (input) => walk(table(input), input);
  /** Dužine i jednakost dela [x0, x1) × [y0, y1); `back` čita oba teksta od kraja. */
  const part = ({ a, b }, x0, x1, y0, y1) => ({ n: x1 - x0, m: y1 - y0, same: (x, y, back) => (back ? a[x1 - 1 - x] === b[y1 - 1 - y] : a[x0 + x] === b[y0 + y]) });
  /** Jedan korak na dijagonali k u krugu d: odakle, kojom izmenom, i dokle posle zmije. */
  function advance(far, d, k, { n, m, same }, back = false) {
    const left = far.get(k - 1), right = far.get(k + 1), down = k === -d || (k !== d && left < right);
    let x = down ? right : left + 1, y = x - k;
    const start = [x, y], from = d === 0 ? null : down ? [x, y - 1] : [x - 1, y];
    while (x < n && y < m && same(x, y, back)) { x++; y++; }
    far.set(k, x);
    return { d, k, down, from, start, end: [x, y] };
  }
  /** Svi krugovi Majersovog postupka i stanje posle svakog. */
  function waves(input) {
    const p = part(input, 0, input.a.length, 0, input.b.length), far = new Map([[1, 0]]), rounds = [];
    for (let d = 0; ; d++) {
      const steps = [];
      rounds.push({ d, steps });
      for (let k = -d; k <= d; k += 2) {
        steps.push(advance(far, d, k, p));
        const [x, y] = steps.at(-1).end;
        if (x >= p.n && y >= p.m) return rounds;
      }
      rounds.at(-1).after = new Map(far);
    }
  }
  /** Sredina puta za jedan deo, sa svim krugovima oba talasa. */
  function middle(p) {
    const far = [new Map([[1, 0]]), new Map([[1, 0]])], delta = p.n - p.m, rounds = [];
    for (let d = 0; ; d++) {
      const round = { d, ahead: [], back: [] };
      rounds.push(round);
      for (const back of [0, 1]) for (let k = -d; k <= d; k += 2) {
        const s = advance(far[back], d, k, p, !!back), theirs = delta - k, reach = back ? d : d - 1;
        round[back ? "back" : "ahead"].push(s);
        if (Math.abs(theirs) <= reach && (theirs - reach) % 2 === 0 && s.end[0] + far[1 - back].get(theirs) >= p.n) {
          return { rounds, back: !!back, at: back ? [p.n - s.end[0], p.m - s.end[1]] : s.end };
        }
      }
    }
  }

  // ---------- zajedničko crtanje ----------
  // Mreža: stari tekst ide udesno, novi nadole. Tačka (x, y): potrošeno x starih i y novih redova.
  const GX = 76, GY = 52, PW = 52, PH = 40, R = 11;
  const X = (x) => GX + x * PW, Y = (y) => GY + y * PH;
  const SEG = { h: [1, 0], v: [0, 1], g: [1, 1] };
  const seg = (from, to) => `${to[0] === from[0] ? "v" : to[1] === from[1] ? "h" : "g"}${from[0]},${from[1]}`;
  const inside = ([x, y], { a, b }) => x >= 0 && y >= 0 && x <= a.length && y <= b.length;
  /** `points` i `lines` su mape: tačka "x,y" -> { t, state }, duž -> stanje. */
  function graph(input, points, lines) {
    const { a, b } = input, out = [label("ax", GX, 12, "stari tekst →", { size: 13 }), label("ay", 8, 32, "novi ↓", { size: 13 })];
    a.forEach((t, x) => out.push(mark.text(`ha${x}`, X(x) + PW / 2, 32, t, { anchor: "middle", size: 12 })));
    b.forEach((t, y) => out.push(mark.text(`hb${y}`, GX - 15, Y(y) + PH / 2 + 4, t, { anchor: "end", size: 12 })));
    for (let x = 0; x <= a.length; x++) for (let y = 0; y <= b.length; y++) {
      for (const [s, [dx, dy]] of Object.entries(SEG)) {
        if (x + dx > a.length || y + dy > b.length || (s === "g" && a[x] !== b[y])) continue;
        const len = Math.hypot(dx * PW, dy * PH), ux = (dx * PW * (R + 2)) / len, uy = (dy * PH * (R + 2)) / len, key = `${s}${x},${y}`;
        out.push(mark.link(key, X(x) + ux, Y(y) + uy, X(x + dx) - ux, Y(y + dy) - uy, { state: lines.get(key) ?? (s === "g" ? "idle" : "ghost") }));
      }
    }
    for (let x = 0; x <= a.length; x++) for (let y = 0; y <= b.length; y++) {
      const p = points.get(`${x},${y}`), r = p ? R : 3;
      out.push(mark.cell(`p${x},${y}`, X(x) - r, Y(y) - r, 2 * r, 2 * r, p?.t ?? "", { round: true, over: true, size: 12, state: p?.state ?? "ghost" }));
    }
    return out;
  }
  const LX = 500;
  /** Spisak izmena desno, kako raste. */
  const listing = (script, input, title = "spisak izmena") => [label("lt", LX, 20, title), ...script.map((e, i) => mark.cell(`e${e[0] ?? "_"}|${e[1] ?? "_"}`, LX, 32 + i * 22, 150, 20, show(e, input).replace(/^(.)/, "$1 "), { size: 13, state: look(e) }))];
  /** Put kroz mrežu koji odgovara spisku, od tačke `at`. */
  function route(script, at = [0, 0]) {
    const lines = new Map();
    let p = at;
    for (const e of script) { const to = [p[0] + +(e[0] !== null), p[1] + +(e[1] !== null)]; lines.set(seg(p, to), look(e) === "seen" ? "active" : look(e)); p = to; }
    return lines;
  }
  const told = (e, { a, b }) => (e[1] === null ? `obriši ${code(a[e[0]])}` : e[0] === null ? `umetni ${code(b[e[1]])}` : `zadrži ${code(a[e[0]])}`);
  const finish = (script, input) => (cost(script) ? `Ukupno: <b>${editsN(cost(script))}</b>, a ${plural(script.length - cost(script), "sačuvan je", "sačuvana su", "sačuvano je")} ${linesN(script.length - cost(script))}.` : "Tekstovi su isti, pa izmena nema.");

  // ---------- 0. zadatak ----------
  const TW = 150, TA = 150, TB = 460, TY = 52, TP = 40;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži: najmanje obrisanih i umetnutih redova", height: H,
    lead: "Data su dva teksta, stari i novi, podeljena na redove. Nađi najkraći spisak izmena koji od starog pravi novi. Dozvoljeno je samo <b>obriši red</b> i <b>umetni red</b>; ostali redovi se čuvaju. To radi svaki alat koji pokazuje šta je u fajlu promenjeno.",
    frames(input) {
      const { a, b } = input, f = [], n = a.length, m = b.length, best = shortest(input), kept = best.filter((e) => !isEdit(e)), k = kept.length;
      const level = a.map((t, i) => [i, i]).filter(([i]) => i < m), equal = level.filter(([i]) => a[i] === b[i]).length;
      f.push({ pairs: [], say: `Levo je stari tekst, ${linesN(n)}, a desno novi, ${linesN(m)}. Redovi se porede celi: ili su isti ili nisu. Šta je najmanje što treba obrisati levo i umetnuti desno?` });
      f.push({ pairs: level, note: `na istom mestu isto: ${equal} od ${Math.max(n, m)}`, say: `Prvi pokušaj: poredi prvi sa prvim, drugi sa drugim. ${equal === Math.max(n, m) ? "Sve se poklapa, pa izmena nema." : `${equal ? `Od ${Math.max(n, m)} mesta se poklapa samo ${equal}.` : "Ne poklapa se nijedno mesto."} Dovoljan je jedan red viška na početku, pa da se sve ispod njega pomeri i izgleda promenjeno.`}` });
      const greedy = [];
      let from = 0;
      a.forEach((t, x) => { const y = b.indexOf(t, from); if (y >= 0) { greedy.push([x, y]); from = y + 1; } });
      const paid = n + m - 2 * greedy.length, least = n + m - 2 * k;
      const jump = greedy.map(([x, y], i) => [x, y - (i ? greedy[i - 1][1] + 1 : 0)]).reduce((p, q) => (q[1] > p[1] ? q : p), [0, 0]);
      f.push({ pairs: greedy, note: `uzmi prvi isti: ${editsN(paid)}`, say: `Drugi pokušaj: svaki stari red, odozgo, uzme <b>prvi</b> isti red u ostatku novog. ${greedy.length ? `${left("Sačuva", greedy.length, ["n", "na", "no"])}, a izmena ima ${paid}.` : "Nijedan red nema para."} ${paid > least ? `Zvuči razumno, a promaši: ${code(a[jump[0]])} je uzeo prvi isti red i time preskočio ${linesN(jump[1])} iznad njega, a među njima ima onih koji su mogli da se sačuvaju.` : "Ovde je to slučajno i najbolje. Čim je neki red premešten nadole, isto pravilo preskoči sve što je iznad njega."}` });
      const all = a.flatMap((t, x) => b.flatMap((u, y) => (t === u ? [[x, y]] : [])));
      const crossing = all.some(([x, y]) => all.some(([u, v]) => x < u && y > v));
      f.push({ pairs: all, every: true, note: `svi parovi istih redova: ${all.length}`, say: `Ovo su <b>svi</b> parovi istih redova. Sačuvan red je jedna linija, ali ne mogu sve odjednom: redosled mora da ostane, pa se dve izabrane linije <b>ne smeju ukrštati</b>, niti deliti isti red. ${crossing ? "Ovde se neke ukrštaju, pa mora da se bira." : "Ovde se nijedne dve ne ukrštaju."}` });
      f.push({ pairs: kept, note: `najviše linija bez ukrštanja: ${k}`, say: `Red bez linije levo se briše, a desno se umeće. Najviše linija koje se ne ukrštaju ima ${k}. Takav izbor je <b>najduži zajednički podniz</b> dva teksta.` });
      f.push({ pairs: kept, done: true, note: `${n} + ${m} − 2 · ${k} = ${least}`, answer: answer(best, input), say: `Bez ijedne linije bi se sve obrisalo i sve umetnulo: ${n} + ${m} = ${n + m}. Svaka linija uštedi <b>dve</b> izmene, jedno brisanje i jedno umetanje. Zato je najkraći spisak isto što i najviše linija: ${n} + ${m} − 2 · ${k} = <b>${least}</b>.` });
      return f;
    },
    draw(f, { a, b }) {
      const left = new Set(f.pairs.filter(([x, y]) => a[x] === b[y]).map((p) => p[0])), right = new Set(f.pairs.filter(([x, y]) => a[x] === b[y]).map((p) => p[1]));
      const state = (on, i, gone) => (!f.pairs.length ? (f.note ? gone : "idle") : on.has(i) ? "seen" : f.every ? "idle" : gone);
      return [label("la", TA + TW / 2, 30, "stari", { anchor: "middle" }), label("lb", TB + TW / 2, 30, "novi", { anchor: "middle" }),
        ...a.map((t, i) => mark.cell(`a${i}`, TA, TY + i * TP, TW, 32, t, { size: 16, state: state(left, i, "compare") })),
        ...b.map((t, i) => mark.cell(`b${i}`, TB, TY + i * TP, TW, 32, t, { size: 16, state: state(right, i, f.done ? "found" : "compare") })),
        ...f.pairs.map(([x, y]) => mark.link(`l${x},${y}`, TA + TW + 3, TY + x * TP + 16, TB - 3, TY + y * TP + 16, { state: a[x] !== b[y] ? "ghost" : f.every ? "idle" : "active" })),
        ...(f.note ? [strong("note", 372, f.note, 16)] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Funkcija dobija dva spiska redova i vraća spisak parova. Par ${code("(Some(x), Some(y))")} kaže da je stari red x ostao, i da je u novom tekstu na mestu y. ${code("(Some(x), None)")} je brisanje, a ${code("(None, Some(y))")} umetanje. Prazno polje znači da reda u tom tekstu nema.</p>
        <p>Spisak je ispravan ako redom potroši oba teksta. Najkraći je ako brisanja i umetanja zajedno ima najmanje moguće; taj broj se zove <b>D</b>. Najkraćih spiskova često ima više, i svaki je tačan odgovor.</p>`],
      ["Po čemu se razlikuje od rastojanja izmene", `
        <p>${page("edit_distance", "Edit distance")} dozvoljava i <b>zamenu</b>, i zamena tamo košta 1. Ovde je zamenjen red jedno brisanje i jedno umetanje, dakle 2. Zbog toga najjeftiniji spisak ne mora da bude isti.</p>
        <p>Razlog je praktičan. Slovo zamenjeno slovom je obična greška u kucanju, pa ima smisla kao jedan potez. Red zamenjen potpuno drugim redom nije „ispravljen“ red, nego jedan otišao i drugi došao, i tako se u pregledu izmena i prikazuje.</p>`],
      ["Zašto pohlepno ne valja", `
        <p>Pravilo „uzmi prvi isti red“ gleda samo jedan red, a cenu plaćaju oni posle njega. Ako je red sa početka premešten na kraj, uparivanje sa njegovim novim mestom potroši ceo novi tekst, i nijedan od preostalih starih redova više nema sa čim da se upari.</p>
        <p>U prvom primeru ${code("so")} odvuče izbor nadole, pa propadnu ${code("brašno")}, ${code("jaja")} i ${code("mleko")}: 7 izmena umesto 3. Obrnuto pravilo, „nikad ne preskači“, greši na drugi način. Potreban je postupak koji poredi celine.</p>`],
      ["Premešten red", `
        <p>U ovom zadatku premeštanje ne postoji. Red koji je sa početka otišao na kraj je jednom obrisan i jednom umetnut, iako mu je tekst isti. To nije greška algoritma, nego granica pitanja: linije se ne smeju ukrštati. Ko hoće da vidi premeštanja, mora posle da uporedi obrisane i umetnute redove međusobno.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Svaki red je ili sačuvan ili nije. Ako je sačuvanih k, obrisanih je n − k, a umetnutih m − k. Zbir je n + m − 2k, a n i m su zadati. Zato „najmanje izmena“ i „najviše sačuvanih redova“ nisu dva zadatka, nego jedan.</p>
        <p>Sačuvani redovi su ${concept("podniz", "podniz")} oba teksta: isti redosled, uz preskakanje. Prvo rešenje traži najduži takav podniz. Druga dva idu suprotnom stranom i traže najmanji broj izmena, jer je on u praksi mali.</p>`],
    ],
  };

  // ---------- 1. tabela ----------
  const lcs = {
    id: "tabela", tab: "1. Zajednički podniz", name: "Tabela zajedničkog podniza", file: "lcs_table", title: "Koliko redova mogu da sačuvaju ostaci tekstova", height: H,
    time: "O(n · m)", space: "O(n · m)",
    lead: "Za svaki par ostataka se izračuna koliko najviše redova mogu da sačuvaju. Isti redovi na početku se upare, a različiti znače da bar jedan ispada. Zatim se kroz tabelu prođe od početka i pročita spisak.",
    pro: "Prosta, i vreme joj ne zavisi od toga koliko se tekstovi razlikuju", con: "Popunjava celu tabelu i kad je promenjen samo jedan red",
    frames(input) {
      const { a, b } = input, t = table(input), f = [], script = [], n = a.length, m = b.length;
      f.push({ from: n, script: [], hl: ["let mut keep = vec![0_u32; (n + 1) * width];"], say: `Polje (x, y) odgovara na pitanje: koliko redova mogu da sačuvaju ostatak starog teksta od reda x i ostatak novog od reda y? Desna kolona i donji red su prazni ostaci, pa tu piše 0.` });
      for (let x = n - 1; x >= 0; x--) {
        const same = b.flatMap((u, y) => (u === a[x] ? [y] : [])), first = x === n - 1;
        f.push({ from: x, script: [], hl: same.length ? ["keep[at + width + 1] + 1"] : ["keep[at + width].max(keep[at + 1])"], say: `${first ? "Popunjava se s desna ulevo, a u koloni odozdo nagore, da su susedi već gotovi. " : ""}Stari red ${code(a[x])}. ${same.length ? `${first ? "Gde je isti kao novi red, uparuje se: broj ukoso desno dole, plus jedan. " : ""}Isti red postoji ${same.length === 1 ? `na mestu ${same[0]}` : `na mestima ${same.join(", ")}`}, i tu se dodaje 1.` : "U novom tekstu ga nema, pa se samo prepisuje bolji od dva suseda, desnog i donjeg."}` });
      }
      let x = 0, y = 0;
      const path = [[0, 0]];
      f.push({ from: 0, path: [...path], script: [], hl: ["let (mut x, mut y) = (0, 0);"], say: `U uglu piše ${t[0][0]}: toliko redova može da se sačuva. Broj izmena je zato ${n} + ${m} − 2 · ${t[0][0]} = ${n + m - 2 * t[0][0]}. Koje su to izmene, čita se šetnjom od ugla.` });
      const seen = new Set();
      for (const e of walk(t, input)) {
        const kind = look(e), was = [x, y], fresh = !seen.has(kind);
        seen.add(kind);
        const right = x < n ? t[x + 1][y] : null, below = y < m ? t[x][y + 1] : null;
        x += +(e[0] !== null); y += +(e[1] !== null);
        script.push(e); path.push([x, y]);
        const why = kind === "seen" ? (fresh ? "Redovi su isti, i njihovo uparivanje nikad ne kvari ostatak. Ide se ukoso." : "Isti red, ukoso.")
          : right === null || below === null ? `${right === null ? "Stari" : "Novi"} tekst je potrošen, pa izbora nema.`
            : kind === "compare" ? (right === below ? `Desno i dole piše isto, ${right}. Kad je svejedno, prvo ide brisanje.` : `Desno piše ${right}, a dole ${below}: brisanjem se čuva više.`) : `Dole piše ${below}, a desno ${right}: umetanjem se čuva više.`;
        f.push({ from: 0, path: [...path], script: [...script], hl: kind === "seen" ? ["script.push((Some(x), Some(y)));"] : kind === "compare" ? ["script.push((Some(x), None));"] : ["script.push((None, Some(y)));"], say: `Od (${was}): ${told(e, input)}. ${why}` });
      }
      f.push({ from: 0, path: [...path], script: [...script], done: true, answer: answer(script, input), hl: ["Vec::with_capacity(n + m)"], say: `Oba teksta su potrošena. ${finish(script, input)} Popunjeno je ${n} · ${m} = ${n * m} polja, i toliko bi ih bilo i da su tekstovi isti.` });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, t = table(input), on = new Set((f.path ?? []).map(String)), last = String(f.path?.at(-1) ?? "");
      const out = [label("ax", GX, 12, "stari tekst →", { size: 13 }), label("ay", 8, 32, "novi ↓", { size: 13 })];
      a.forEach((s, x) => out.push(mark.text(`ha${x}`, X(x) + 23, 38, s, { anchor: "middle", size: 12 })));
      b.forEach((s, y) => out.push(mark.text(`hb${y}`, GX - 10, 46 + y * 38 + 21, s, { anchor: "end", size: 12 })));
      for (let x = 0; x <= a.length; x++) for (let y = 0; y <= b.length; y++) {
        const ready = x >= f.from || y === b.length, equal = x < a.length && y < b.length && a[x] === b[y], key = `${x},${y}`;
        out.push(mark.cell(`t${key}`, X(x), 46 + y * 38, 47, 32, ready ? t[x][y] : "", { size: 15, state: f.path ? (key === last && !f.done ? "active" : on.has(key) ? "found" : "dim") : !ready ? "ghost" : x === f.from && x < a.length ? (equal ? "compare" : "active") : "seen" }));
      }
      return [...out, ...(f.path ? listing(f.script, input) : []), ...(f.done ? [strong("sum", 380, `izmena: ${cost(f.script)}`)] : [])];
    },
    article: [
      ["Ideja", `
        <p>Pogledaj samo prvi stari i prvi novi red koji još nisu potrošeni. Ako su isti, upari ih. Ako nisu, bar jedan od njih neće biti sačuvan, pa se bira: preskoči stari ili preskoči novi. U oba slučaja ostaje isti zadatak za manje ostatke.</p>
        <p>Različitih parova ostataka ima (n + 1) · (m + 1). Zato se svaki reši jednom i upiše u tabelu, što je obično ${concept("dinamicko-programiranje", "dinamičko programiranje")}. Ovo je zadatak o <b>najdužem zajedničkom podnizu</b> (longest common subsequence, LCS).</p>`],
      ["Zašto je uparivanje istih redova sigurno", `
        <p>Recimo da su prvi redovi isti, a najbolji izbor ih ne uparuje međusobno. Ako nijedan od ta dva reda nema par, uparivanjem se dobije jedna linija više, pa izbor nije bio najbolji. Ako jedan od njih ima par negde dublje, ta linija može da se skrati na prvi par: novih ukrštanja nema, jer iznad prvog reda nema ničega, a broj linija je isti. Oba ne mogu da imaju par dublje, jer bi se te dve linije ukrštale.</p>
        <p>Zato kod istih redova nema poređenja tri mogućnosti, nego se odmah ide ukoso. Isto zapažanje koristi i Majersov postupak, samo mu da ime: <b>zmija</b>.</p>`],
      ["Zašto tabela gleda unapred", `
        <p>Uobičajeno je da polje govori o <b>počecima</b> tekstova, pa se spisak čita od kraja i na kraju obrne. Ovde polje govori o <b>ostacima</b>. Popunjavanje je zato unazad, a čitanje spiska unapred, bez obrtanja. Posao je potpuno isti.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n · m)</b>, uvek. Dva fajla od po 10.000 redova su sto miliona poređenja, čak i kad je promenjen jedan jedini red. <b>Dodatna memorija O(n · m)</b>: sa četiri bajta po polju, isti primer traži oko 400 MB.</p>
        <p>Prava slabost je memorija. ${page("edit_distance", "Edit distance")} pokazuje kako se ona Hiršbergovim postupkom svede na dva reda tabele, uz otprilike dvostruko više računanja. Vreme pri tom ostaje n · m.</p>`],
      ["Kad je ovo dobar izbor", `
        <p>Kad su tekstovi kratki ili potpuno različiti. Petlja nema grananja koje zavisi od prošlih krugova, pa je jedno polje jeftino. U poređenju se vidi da na potpuno različitim tekstovima ova tabela pobeđuje oba složenija postupka.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Jedan ${concept("vec", "Vec")} umesto ${code("Vec<Vec<u32>>")}</b>: polje je na ${code("x * width + y")}, a sused desno na slici je ${code("at + width")}.</li>
        <li><b>${code("u32")}</b> prepolovi memoriju prema ${code("usize")}, a broj redova u njega sigurno stane.</li>
        <li><b>${code("(0..n).rev()")}</b> ide unazad bez opasnosti da indeks padne ispod nule, što se kod ručnog umanjivanja ${code("usize")} lako desi.</li></ul>`],
    ],
  };

  // ---------- 2. Majers sa tragom ----------
  const pointsOf = (steps, input, points, lines, state = () => "active") => {
    for (const s of steps) {
      if (s.from && inside(s.from, input) && inside(s.start, input)) lines.set(seg(s.from, s.start), s.down ? "found" : "compare");
      for (let [x, y] = s.start; x <= s.end[0]; x++, y++) {
        if (!inside([x, y], input)) break;
        if (!points.has(`${x},${y}`)) points.set(`${x},${y}`, { t: s.d, state: state(s) });
        if (x < s.end[0]) lines.set(`g${x},${y}`, "active");
      }
    }
  };
  const trace = {
    id: "majers", tab: "2. Majers", name: "Majersov postupak", file: "myers_trace", title: "Dokle se najdalje stiže sa 0, 1, 2… izmena", height: H,
    time: "O((n + m) · D)", space: "O(n + m + D²)",
    lead: "Isti redovi su besplatan korak ukoso. Umesto cele tabele pamti se samo dokle se na svakoj dijagonali najdalje stiže sa d izmena, za d = 0, 1, 2… Prvi krug koji stigne do donjeg desnog ugla daje najmanji broj izmena.",
    pro: "Posao zavisi od broja izmena, a ne od veličine tabele; najbrži kad je izmena malo", con: "Pamti stanje posle svakog kruga, pa mu memorija raste sa kvadratom broja izmena",
    frames(input) {
      const { a, b } = input, f = [], rounds = waves(input), n = a.length, m = b.length, D = rounds.length - 1;
      f.push({ steps: [], cap: "udesno: obriši, nadole: umetni, ukoso: zadrži", hl: ["let mut far = vec![0_usize; 2 * zero + 1];"], say: `Spisak izmena je put kroz mrežu od gornjeg levog do donjeg desnog ugla. Korak udesno briše stari red, korak nadole umeće novi. <b>Kosa crta postoji samo gde su redovi isti</b>, i ona je besplatna. Traži se put sa najmanje pravih koraka.` });
      const done = [];
      for (const { d, steps } of rounds) {
        const one = d === 1 || d === 2, groups = one ? steps.map((s) => [s]) : [steps];
        const now = [];
        groups.forEach((g, i) => {
          now.push(...g);
          const s = g[0], [x, y] = s.end, slid = x - s.start[0], off = !inside(s.end, input), goal = x === n && y === m;
          let say;
          if (d === 0) say = `Krug 0, bez ijedne izmene: iz ugla se klizi ukoso dok su redovi isti. ${slid ? `Stiže se do (${x}, ${y}), besplatno, za ${linesN(slid)}.` : `Prvi redovi, ${code(a[0])} i ${code(b[0])}, nisu isti, pa se ostaje u (0, 0).`}`;
          else if (one) {
            const alone = s.k === -d || s.k === d, how = s.down ? `umetanjem ${s.start[1] <= m && s.start[1] > 0 ? code(b[s.start[1] - 1]) : ""}`.trim() : `brisanjem ${s.start[0] <= n && s.start[0] > 0 ? code(a[s.start[0] - 1]) : ""}`.trim();
            say = `${d === 1 && i === 0 ? "Dijagonala k su sve tačke sa istom razlikom x − y. Brisanje je povećava za 1, a umetanje smanjuje. Posle jedne izmene se zato stoji na k = −1 ili k = 1. " : ""}Krug ${d}, dijagonala ${minus(s.k)}: stiže se ${how}. ${alone ? "" : `Sa obe strane je sused, pa se kreće od onog koji je <b>dalje</b> stigao. `}${off ? "To je već izvan mreže, pa odatle ne vodi ništa." : slid ? `Zatim zmija: ${linesN(slid)} ukoso, do (${x}, ${y}).` : `Dalje ukoso ne može, ostaje se u (${x}, ${y}).`}`;
          } else {
            const reach = steps.filter((q) => inside(q.end, input)), long = reach.reduce((p, q) => (q.end[0] - q.start[0] > p.end[0] - p.start[0] ? q : p), reach[0] ?? steps[0]);
            say = `Krug ${d}: isto za ${steps.length === d + 1 ? `svih ${steps.length}` : `prvih ${steps.length}`} ${plural(steps.length, "dijagonalu", "dijagonale", "dijagonala")}. Svaka kreće od daljeg suseda iz prošlog kruga, napravi jednu izmenu i klizne. ${long.end[0] > long.start[0] ? `Najduža zmija je na dijagonali ${minus(long.k)}: ${linesN(long.end[0] - long.start[0])}.` : "Nijedna ovog puta ne klizi."}`;
          }
          const hit = steps.at(-1).end[0] === n && steps.at(-1).end[1] === m && g.at(-1) === steps.at(-1);
          if (hit && (goal || !one)) say += ` <b>Donji desni ugao je dostignut</b>, pa je najmanji broj izmena ${d}.`;
          f.push({ steps: [...done, ...now], now: [...now], d, cap: one ? `krug ${d}, dijagonala ${minus(s.k)}` : `krug ${d}`, hl: hit ? ["break 'search;"] : d === 0 ? ["for d in 0..=(n + m) as isize {"] : slid && one ? ["while x < n && y < m && old[x] == new[y] {"] : one ? (s.down ? ["far[slot(k + 1)] // umetanje"] : ["far[slot(k - 1)] + 1 // brisanje"]) : ["for k in (-d..=d).step_by(2) {"], say });
        });
        done.push(...now);
      }
      // Povratak: isti račun kao u Rustu, krug po krug.
      let x = n, y = m;
      const script = [];
      for (let d = D; d > 0; d--) {
        const before = rounds[d - 1].after, k = x - y, down = k === -d || (k !== d && before.get(k - 1) < before.get(k + 1)), start = down ? before.get(k + 1) : before.get(k - 1) + 1, slid = x - start;
        while (x > start) script.unshift([--x, --y]);
        const e = down ? [null, --y] : [--x, null];
        script.unshift(e);
        f.push({ steps: done, script: [...script], at: [x, y], cap: `povratak, krug ${d}`, hl: ["while let Some(before) = rounds.pop() {"], say: `${d === D ? "Zna se broj izmena, a ne i koje su. Zato je posle svakog kruga sačuvano dokle se stiglo, pa se ide unazad i ponovo pita isto pitanje. " : ""}Krug ${d}: ${slid ? `zmija unazad, ${linesN(slid)}, pa ` : ""}${told(e, input)}.` });
      }
      const rest = x;
      while (x > 0) script.unshift([--x, --y]);
      f.push({ steps: done, script: [...script], at: [0, 0], cap: `izmena: ${D}`, done: true, answer: answer(script, input), hl: ["script.reverse();"], say: `${rest ? `Ostala je zmija iz kruga 0: ${linesN(rest)} sa samog početka. ` : "Stiglo se u početni ugao. "}Spisak je pravljen od kraja, pa se obrće. ${finish(script, input)}` });
      return f;
    },
    draw(f, input) {
      const points = new Map(), lines = new Map(), fresh = new Set(f.now ?? []);
      if (f.script) {
        const path = route(f.script, f.at);
        pointsOf(f.steps, input, points, new Map(), () => "dim");
        let p = f.at;
        const light = (q) => points.set(String(q), { t: points.get(String(q))?.t ?? "", state: "found" });
        light(p);
        for (const e of f.script) { p = [p[0] + +(e[0] !== null), p[1] + +(e[1] !== null)]; light(p); }
        return [...graph(input, points, path), ...listing(f.script, input), strong("cap", 380, f.cap)];
      }
      pointsOf(f.steps, input, points, lines, (s) => (fresh.has(s) ? "active" : "seen"));
      return [...graph(input, points, lines), strong("cap", 380, f.cap),
        ...(f.now ? [label("ft", LX, 20, "najdalje mesto u ovom krugu"), ...f.now.map((s, i) => mark.cell(`f${s.k}`, LX, 32 + i * 22, 210, 20, `k = ${minus(s.k)}: (${s.end})${inside(s.end, input) ? "" : " van"}`, { size: 13, state: inside(s.end, input) ? "active" : "ghost" }))] : [label("ft", LX, 20, "broj u tački: krug d")])];
    },
    article: [
      ["Ideja", `
        <p>Tabela pita „koliko košta svaka tačka“. Majers okreće pitanje: „<b>koje tačke se dostižu za d izmena</b>“, prvo za d = 0, pa 1, pa 2. Čim se dostigne donji desni ugao, posao je gotov, a tačke koje bi koštale više niko nikad ne pogleda. To je ${concept("pretraga-u-sirinu", "pretraga u širinu")} u kojoj su kosi koraci besplatni.</p>
        <p>Objavio ga je Judžin Majers 1986. u radu „An O(ND) Difference Algorithm and Its Variations“. Ne treba ga mešati sa ${concept("majersov-postupak", "Majersovim postupkom sa bitovima")} iz 1999, koji računa rastojanje izmene; autor je isti, a ideja sasvim druga.</p>`],
      ["Zašto je dovoljna jedna tačka po dijagonali", `
        <p>U krugu d na istoj dijagonali može biti dostignuto više tačaka. Pamti se samo ona sa najvećim x. Razlog: ko stoji dalje na istoj dijagonali, nije u gorem položaju. Svaki put od bliže tačke do cilja može da se prati od dalje: ide se pravo dok se dva puta ne sretnu, a sresti se moraju, jer cilj leži iza obe. Pravih koraka pri tom nije više.</p>
        <p>Zato krug d ima najviše d + 1 brojeva, umesto cele fronte polja. Klizanje do kraja je sigurno iz istog razloga zbog kog je u tabeli sigurno uparivanje istih redova.</p>`],
      ["Zašto se ide preko jedne dijagonale", `
        <p>Svaka izmena menja k tačno za 1, a kosi korak ga ne menja. Posle parnog broja izmena se stoji na parnoj dijagonali, posle neparnog na neparnoj. Otuda ${code("step_by(2)")}.</p>
        <p>Posledica je zgodna: krug d piše samo u mesta svoje parnosti, a čita samo iz mesta suprotne, u kojima je prošli krug. Jedan niz je dovoljan, i ništa se ne prepiše prerano.</p>`],
      ["Kako se dođe do spiska", `
        <p>Niz ${code("far")} čuva samo poslednji krug, a za povratak su potrebni svi. Zato se posle svakog kruga sačuva njegov deo od −d do d. U povratku se za krug d gleda stanje posle kruga d − 1 i postavlja ista odluka: da li se došlo umetanjem ili brisanjem. Razlika do trenutnog mesta je zmija.</p>
        <p>Uslov mora da bude <b>potpuno isti</b> u oba smera, i kod izjednačenja. Ako se u jednom napiše &lt;, a u drugom ≤, povratak ode stazom kojom se nije došlo.</p>`],
      ["Složenost", `
        <p><b>Vreme O((n + m) · D)</b>: D + 1 krugova, a na jednoj dijagonali se kroz sve krugove zajedno preklizi najviše cela njena dužina. Kad je promenjeno 5 redova od 10.000, izmena je 10, pa je to najviše oko 200.000 koraka umesto sto miliona.</p>
        <p><b>Dodatna memorija O(n + m + D²)</b>: sačuvani krugovi imaju 1 + 3 + 5 + … = D² brojeva. Za D = 100 je to 10.000 brojeva, ništa. Za D = 10.000 je sto miliona, dakle 800 MB sa ${code("usize")}.</p>`],
      ["Kad je razlika velika", `
        <p>Kad tekstovi nemaju ništa zajedničko, D je n + m, i vreme je opet kvadratno, reda (n + m)². Uz to je korak skuplji nego polje tabele: bira se sused, računa se y i skače po dva teksta. Zato na potpuno različitim tekstovima obična tabela bude brža, a po memoriji je ovo rešenje tada najgore od tri.</p>`],
      ["Zamke", `
        <ul><li><b>Izlazak iz mreže.</b> Najdalje mesto sme da ima x = n + 1 ili y veće od m. Petlja za klizanje tada ne radi ništa, a na redove se pristupa tek posle provere granica.</li>
        <li><b>Negativne dijagonale.</b> k ide i ispod nule, a indeks ne. ${code("zero")} pomera sve za n + m + 1.</li>
        <li><b>${code("wrapping_add_signed")}</b> sabira ${code("usize")} i ${code("isize")} bez pretvaranja. Zbir ovde uvek ostaje u opsegu.</li></ul>`],
    ],
  };

  // ---------- 3. sa oba kraja ----------
  const linear = {
    id: "sredina", tab: "3. Sa oba kraja", name: "Majers sa oba kraja", file: "myers_linear", best: true, title: "Nađi samo sredinu puta, pa podeli zadatak", height: H,
    time: "O((n + m) · D)", space: "O(n + m)",
    lead: "Dva talasa krenu istovremeno, jedan od početka i jedan od kraja. Gde se sretnu, tu prolazi najkraći put. Ostatak puta se ne pamti: levi i desni deo se reše istim postupkom.",
    pro: "Memorija ne zavisi od broja izmena; na dugačkim različitim tekstovima i brže od prethodnog", con: "Iste redove čita više puta, pa je kod malo izmena sporije od prethodnog",
    frames(input) {
      const { a, b } = input, f = [], script = [], known = new Map(), fixed = new Set();
      let calls = 0, trims = 0, onlys = 0;
      const snap = (o) => f.push({ script: [...script], known: new Map(known), fixed: new Set(fixed), ...o });
      const lay = (x, y, len) => { for (let i = 0; i <= len; i++) { fixed.add(`${x + i},${y + i}`); if (i < len) known.set(`g${x + i},${y + i}`, "active"); } };
      const name = (x0, x1, y0, y1) => `stari ${x0}..${x1}, novi ${y0}..${y1}`;
      const solve = (x0, x1, y0, y1) => {
        const call = ++calls, box = [x0, x1, y0, y1];
        let head = 0, tail = 0;
        while (x0 + head < x1 && y0 + head < y1 && a[x0 + head] === b[y0 + head]) head++;
        while (x0 + head < x1 - tail && y0 + head < y1 - tail && a[x1 - 1 - tail] === b[y1 - 1 - tail]) tail++;
        if (call === 1) snap({ box, cap: name(...box), hl: ["solve(old, new, (0, 0), &mut far, &mut script);"], say: `Ista mreža kao malopre. Prvi poziv dobija cela oba teksta. Kroz ceo posao se koriste samo dva niza brojeva, po jedan za svaki talas.` });
        if (head) lay(x0, y0, head);
        if (tail) lay(x1 - tail, y1 - tail, tail);
        for (let i = 0; i < head; i++) script.push([x0 + i, y0 + i]);
        const [u0, u1, v0, v1] = [x0 + head, x1 - tail, y0 + head, y1 - tail], inner = [u0, u1, v0, v1];
        if (head || tail) snap({ box: inner, cap: `isti krajevi: ${head} napred, ${tail} nazad`, hl: ["let head = old.iter().zip(new).take_while(same).count();"], say: `Deo ${name(...box)}. ${head ? `Istih redova na početku: ${head}` : "Na početku nema istih redova"}${tail ? `, a na kraju ih je ${tail}` : ""}. ${trims++ ? "To se odmah upisuje kao sačuvano." : "Isti krajevi su sigurno na nekom najkraćem putu, pa se skinu pre svakog računanja."}` });
        const n = u1 - u0, m = v1 - v0;
        if (!n || !m) {
          if (n || m) {
            for (let i = 0; i < n; i++) { script.push([u0 + i, null]); known.set(`h${u0 + i},${v0}`, "compare"); }
            for (let i = 0; i < m; i++) { script.push([null, v0 + i]); known.set(`v${u0},${v0 + i}`, "found"); }
            for (let i = 0; i <= n + m; i++) fixed.add(n ? `${u0 + i},${v0}` : `${u0},${v0 + i}`);
            snap({ box: inner, cap: n ? `samo brisanje: ${n}` : `samo umetanje: ${m}`, hl: [n ? "(Some(left + i), None)" : "(None, Some(top + i))"], say: `${left("Osta", n || m, undefined, "samo ")} ${n ? "starog teksta, i to se briše" : "novog teksta, i to se umeće"}: ${script.slice(-(n + m)).map((e) => code(show(e, input).slice(1))).join(", ")}.${onlys++ ? "" : " Izbora nema, pa se dalje ne deli."}` });
          }
        } else {
          const { rounds, back, at } = middle(part(input, u0, u1, v0, v1)), mid = [u0 + at[0], v0 + at[1]];
          const say = (r) => (r.d === 0 ? `Dva talasa: jedan iz gornjeg levog ugla, drugi iz donjeg desnog, unazad. Krajevi su različiti, pa u krugu 0 nijedan ne klizi.` : `Krug ${r.d}: oba talasa dodaju po jednu izmenu, prvo prednji, pa zadnji. Posle svakog koraka se pita da li je na toj dijagonali drugi talas već prešao isto mesto.`);
          const steps = [];
          rounds.forEach((r, i) => {
            steps.push(r);
            const last = i === rounds.length - 1;
            if (call === 1 || last) {
              const cut = rounds.length * 2 - (back ? 2 : 3);
              snap({ box: inner, steps: [...steps], mid: last ? mid : null, cap: last ? `sredina: (${mid}), izmena u delu: ${cut}` : `krug ${r.d}, sa oba kraja`, hl: last ? ["let (x, y) = middle(old, new, far);"] : ["for from_end in [false, true] {"],
                say: last ? `${call === 1 ? `Krug ${r.d}. ` : `Deo ${name(...inner)}, opet sa oba kraja. `}${back ? "Zadnji" : "Prednji"} talas je stigao do mesta koje je drugi već prešao. <b>Kroz (${mid.join(", ")}) prolazi najkraći put</b> ovog dela, sa ${cut} ${plural(cut, "izmenom", "izmene", "izmena")}. ${call === 1 ? "Šta je bilo pre i posle toga ne piše nigde, i ne mora: levo od te tačke i desno od nje su dva manja, nezavisna zadatka." : "Opet se deli na dva."}` : say(r) });
            }
          });
          solve(u0, mid[0], v0, mid[1]);
          solve(mid[0], u1, mid[1], v1);
        }
        for (let i = 0; i < tail; i++) script.push([u1 + i, v1 + i]);
      };
      solve(0, a.length, 0, b.length);
      if (f.length < 2) snap({ cap: "ništa nije ostalo", hl: ["if old.is_empty() || new.is_empty() {"], say: "Nije ostalo ništa što bi se delilo." });
      snap({ done: true, cap: `izmena: ${cost(script)}`, answer: answer(script, input), hl: ["Vec::with_capacity(old.len() + new.len())"], say: `Svi delovi su rešeni, redom sleva nadesno, pa je spisak odmah u pravom redosledu. ${finish(script, input)} Poziva je bilo ${calls}, a nijedan krug nije sačuvan.` });
      return f;
    },
    draw(f, input) {
      const points = new Map(), lines = new Map();
      if (f.steps) {
        const [x0, x1, y0, y1] = f.box, n = x1 - x0, m = y1 - y0;
        const put = (s, back) => {
          const at = ([x, y]) => (back ? [x1 - x, y1 - y] : [x0 + x, y0 + y]), ok = ([x, y]) => x <= n && y <= m && x >= 0 && y >= 0;
          const line = (p, q, state) => lines.set(back ? seg(at(q), at(p)) : seg(at(p), at(q)), state);
          if (s.from && ok(s.from) && ok(s.start)) line(s.from, s.start, back ? "found" : "compare");
          for (let [x, y] = s.start; x <= s.end[0] && ok([x, y]); x++, y++) {
            const key = String(at([x, y]));
            if (!points.has(key)) points.set(key, { t: s.d, state: back ? "found" : "compare" });
            if (x < s.end[0]) line([x, y], [x + 1, y + 1], back ? "found" : "compare");
          }
        };
        for (const r of f.steps) { r.ahead.forEach((s) => put(s, false)); r.back.forEach((s) => put(s, true)); }
        if (f.mid) points.set(String(f.mid), { t: "S", state: "active" });
      }
      for (const [k, s] of f.known) lines.set(k, s);
      for (const k of f.fixed) if (!points.has(k)) points.set(k, { t: "", state: "seen" });
      const frame = f.box ? [mark.cell("box", X(f.box[0]) - 16, Y(f.box[2]) - 16, (f.box[1] - f.box[0]) * PW + 32, (f.box[3] - f.box[2]) * PH + 32, "", { over: true, state: "ghost" })] : [];
      return [...frame, ...graph(input, points, lines), ...listing(f.script, input), strong("cap", 380, f.cap),
        ...(f.steps ? [label("k1", 660, 44, "prednji talas", { size: 13 }), mark.cell("k1c", 660, 52, 24, 14, "", { state: "compare" }), label("k2", 660, 92, "zadnji talas", { size: 13 }), mark.cell("k2c", 660, 100, 24, 14, "", { state: "found" })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Memoriju u prethodnom rešenju troše sačuvani krugovi, a oni služe samo da bi se našao put unazad. Ako se put ne traži, dovoljan je poslednji krug. Ali šta ako se sazna bar <b>jedna tačka</b> kroz koju najkraći put prolazi? Tada se zadatak raspada na dva manja: od početka do te tačke i od nje do kraja. Svaki se reši isto tako.</p>
        <p>Tu tačku nalaze dva talasa koji se kreću jedan prema drugom. Zadnji je isti postupak, samo oba teksta čita od kraja.</p>`],
      ["Zašto je mesto susreta na najkraćem putu", `
        <p>Neka je prednji talas za d izmena stigao do mesta S, a zadnji za e izmena do istog mesta ili preko njega, na istoj dijagonali. Tada postoji put kroz S sa najviše d + e izmena. Manje ne može: kad bi postojao kraći, talasi bi se sreli u nekom ranijem krugu, jer posle svakog kruga pokrivaju po jednu izmenu više sa svake strane.</p>
        <p>Zato je važno da se provera radi posle <b>svakog</b> koraka, i to naizmenično: prednji krug d, pa zadnji krug d. Parnost dužina n − m unapred kaže koji će talas otkriti susret. Kod to ne koristi posebno, nego kroz uslov da je drugi talas na toj dijagonali uopšte bio.</p>`],
      ["Kako se dijagonale dva talasa slažu", `
        <p>Zadnji talas broji x i y od kraja, pa je njegova dijagonala k ista prava kao prednja dijagonala n − m − k. U kodu je to ${code("delta - k")}. Prednji je prešao x redova od početka, zadnji x′ redova od kraja. Susreli su se kad je x + x′ ≥ n, jer su tada zajedno pokrili ceo stari tekst na toj dijagonali.</p>`],
      ["Zašto se isti krajevi skidaju prvi", `
        <p>To nije samo ubrzanje. Posle skidanja su prvi redovi dela različiti, i poslednji takođe, pa svaki deo koji se dalje deli ima bar dve izmene. Tada sredina nikad nije ugao, oba dela su strogo manja, i ${concept("rekurzija", "rekurzija")} se sigurno završava.</p>
        <p>U stvarnim fajlovima je i ubrzanje veliko: izmene su obično na jednom mestu, a sve pre i posle je isto.</p>`],
      ["Složenost", `
        <p><b>Vreme O((n + m) · D).</b> Talasi se sretnu posle D / 2 krugova svaki, pa zajedno obiđu manje dijagonala nego jedan koji ide do kraja. Dva dela zajedno imaju najviše D izmena, i pola posla, pa ukupno ispada najviše oko dvostruko od prvog nivoa. Klizanje kroz iste redove se, međutim, ponavlja na svakom nivou podele, i to se vidi kad je izmena malo.</p>
        <p><b>Dodatna memorija O(n + m)</b>: dva niza, plus dubina rekurzije. Broj izmena se svakom podelom otprilike prepolovi, pa je dubina oko log₂ D.</p>`],
      ["Odnos prema Hiršbergu", `
        <p>Hiršbergov postupak na stranici ${page("edit_distance", "Edit distance")} radi isto: nađi tačku na najboljem putu, pa podeli. On bira srednji red teksta i računa cele redove tabele. Ovde se bira <b>srednja izmena</b>, a računaju se samo dostignute dijagonale. Zato je i ovde vreme malo kad je razlika mala.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Dva niza za sve pozive.</b> Ne brišu se između poziva: svaki krug čita samo ono što je prošli krug istog poziva upisao, a početno mesto se postavi na nulu.</li>
        <li><b>${code("(&mut *back, &*ahead)")}</b> u svakom prolazu pozajmi jedan niz za pisanje, a drugi za čitanje. Pošto su dva različita polja rastavljena unapred (${code("let [ahead, back] = far")}), prevodilac to dozvoljava.</li>
        <li><b>${code("for d in 0..")}</b> nema gornju granicu, jer se susret uvek desi. ${code("unreachable!")} iza petlje kaže zašto se dotle ne stiže.</li>
        <li><b>Deo teksta je ${concept("isecak", "isečak")}</b>, pa se pri podeli ništa ne kopira. ${code("at")} pamti gde taj deo počinje u celini.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const block = (a, b, script) => ({ a, b, script });
  const SA = ["fn a() {", "  x();", "}"], SB = ["fn a() {", "  x();", "}", "fn b() {", "  y();", "}"];
  const slide = [
    block(SA, SB, [[0, 0], [1, 1], [null, 2], [null, 3], [null, 4], [2, 5]]),
    block(SA, SB, [[0, 0], [1, 1], [2, 2], [null, 3], [null, 4], [null, 5]]),
  ];
  const OA = ["učitaj();", "}", "", "saberi();", "}", "", "ispiši();", "}"], OB = ["poveži();", "}", "", "pošalji();", "}", "", "zatvori();", "}"];
  const zebra = block(OA, OB, shortest({ a: OA, b: OB })), whole = block(OA, OB, [...OA.map((_, i) => [i, null]), ...OB.map((_, i) => [null, i])]);
  const nice = (t) => t || "(prazan red)";
  const column = (key, x, rows, title) => [label(`${key}t`, x, 18, title), ...rows.map(([t, state], i) => mark.cell(`${key}${i}`, x, 28 + i * 21, 200, 19, t, { size: 13, state }))];
  const rowsOf = ({ a, b, script }) => script.map((e) => [`${e[1] === null ? "−" : e[0] === null ? "+" : "="} ${nice(e[0] === null ? b[e[1]] : a[e[0]]).trim()}`, look(e)]);
  const figures = {
    "Isti broj izmena, drugačiji zapis": {
      label: "Dodata je funkcija b", height: 170,
      frames: () => [
        { say: `Iza funkcije ${code("a")} je dodata funkcija ${code("b")}. Tri reda su nova, i kraće od tri izmene ne može. Ali <b>koja</b> tri?` },
        { one: slide[0], say: `Jedan najkraći spisak: umetnuti su kraj prve funkcije i početak druge, a poslednja zagrada je „stara“. Tačno je, a izgleda kao da je neko sekao funkcije napola.` },
        { one: slide[0], two: slide[1], say: `Drugi, isto tako dug: umetnuta je cela funkcija ${code("b")}. Umetnuti deo je samo pomeren za jedan red naniže. To sme uvek kad je prvi umetnuti red isti kao red odmah ispod umetnutog dela, ovde ${code("}")}. Algoritam razliku ne vidi, a čovek odmah.` }],
      draw: (f) => [...column("n", 12, SB.map((t) => [t.trim(), "idle"]), "novi tekst"), ...(f.one ? column("p", 272, rowsOf(f.one), "3 izmene") : []), ...(f.two ? column("q", 532, rowsOf(f.two), "opet 3 izmene") : [])],
    },
    "Najkraći nije uvek najčitljiviji": {
      label: "Tri funkcije zamenjene trima drugim (samo tela i zagrade)", height: 380,
      frames: () => [
        { say: `Stari i novi tekst nemaju veze jedan sa drugim. Zajedničke su im samo zagrade i prazni redovi, a njih ima u svakom programu.` },
        { one: zebra, say: `Najkraći spisak čuva svih ${zebra.script.length - cost(zebra.script)} takvih redova i ima samo ${editsN(cost(zebra.script))}. Čita se kao zebra: stari i novi kod su izmešani, a sačuvani redovi ne znače ništa.` },
        { one: zebra, two: whole, say: `Duži spisak, ${editsN(cost(whole.script))}: sve staro napolje, sve novo unutra. Po broju je mnogo gori, a kaže istinu: ovo je drugi kod. „Najmanje izmena“ je dobra zamena za „najjasnije“, ali nije isto.` }],
      draw: (f) => [...(f.one ? [] : [...column("m", 12, OA.map((t) => [nice(t), "idle"]), "stari"), ...column("n", 272, OB.map((t) => [nice(t), "idle"]), "novi")]), ...(f.one ? column("p", 12, rowsOf(f.one), editsN(cost(f.one.script))) : []), ...(f.two ? column("q", 272, rowsOf(f.two), editsN(cost(f.two.script))) : [])],
    },
  };
  const deep = {
    title: "Šta broj izmena ne vidi", figures,
    article: [
      ["Isti broj izmena, drugačiji zapis", `
        <p>Najkraćih spiskova obično ima više, a algoritam vrati onaj na koji prvi naiđe. Sve tri funkcije sa ove stranice daju isti broj izmena, ali ne nužno iste izmene. Zato testovi ne porede spiskove, nego proveravaju da je spisak ispravan i da je najkraći.</p>
        <p>Neprekidan umetnut ili obrisan deo sme da se pomera gore-dole dok su redovi na ivicama isti. Alati to rade <b>posle</b> algoritma, kao doterivanje: probaju svako dozvoljeno mesto i izaberu ono koje počinje na prirodnoj granici, recimo posle praznog reda.</p>`],
      ["Najkraći nije uvek najčitljiviji", `
        <p>Redovi nisu jednako vredni. Naziv funkcije se javlja jednom, a zatvorena zagrada na svakom koraku. Broj izmena ih meri isto, pa se rado „uhvati“ za slučajne zagrade.</p>
        <p>Otuda drugačiji pristup, poznat kao <b>patience diff</b>: prvo se upare samo redovi koji se u oba teksta javljaju tačno jednom, i među njima se nađe najduži niz bez ukrštanja (isti zadatak kao ${concept("najduzi-rastuci-podniz", "najduži rastući podniz")}). Tek između tih oslonaca se poredi dalje. Spisak ume da bude duži, a delovi koji stoje zajedno češće stvarno pripadaju zajedno.</p>`],
      ["Šta o tome kaže git", `
        <p>Uputstvo za ${code("git diff")} navodi četiri vrednosti za ${code("--diff-algorithm")}. ${code("myers")} je opisan kao osnovni pohlepni postupak, i on se koristi ako se ništa ne navede. ${code("minimal")} „troši dodatno vreme da bi razlika sigurno bila najmanja“. ${code("patience")} koristi postupak iz prethodnog odeljka, a ${code("histogram")} ga proširuje na redove koji se javljaju retko, a ne samo jednom.</p>
        <p>Iz samog postojanja opcije ${code("minimal")} sledi da podrazumevani izlaz ne mora da bude najkraći mogući. Funkcije sa ove stranice uvek daju najkraći, i to na velikim različitim tekstovima plaćaju vremenom.</p>`],
      ["Redovi kao brojevi", `
        <p>Poređenje dva reda je poređenje dva teksta, a radi se mnogo puta. Zato se redovi često unapred zamene brojevima: svaki različit tekst dobije svoj redni broj iz ${concept("hes-tabela", "heš tabele")}, pa se dalje porede samo brojevi. Funkcije ovde to ne rade, da bi se video sam algoritam. Potpis bi mogao da bude i opšti, nad bilo kojim tipom sa ${code("PartialEq")}.</p>
        <p>Uz brojeve je lako i ignorisanje razmaka: isti broj dobiju redovi koji su isti kad se razmaci skinu.</p>`],
      ["Red po red, pa unutar reda", `
        <p>Kad je u dugačkom redu promenjena jedna reč, spisak redova kaže samo „obrisan, umetnut“. Alati zato par susednih izmena uporede još jednom, sada po rečima ili slovima. Postupak je isti, samo su „redovi“ sada reči.</p>`],
      ["Veze sa drugim algoritmima", `
        <ul><li><b>${page("edit_distance", "Edit distance")}</b>: ista pitanja uz zamenu, Hiršbergov postupak i traka oko dijagonale.</li>
        <li><b>${P72("dijagonale", "72. Edit Distance, talasi po dijagonalama")}</b>: isti talas, ali sa tri vrste koraka i samo za broj.</li>
        <li><b>${page("bfs", "Breadth-first search")}</b> i <b>${concept("dvosmerna-pretraga-u-sirinu", "dvosmerna pretraga u širinu")}</b>: opšti oblik drugog i trećeg rešenja.</li>
        <li><b>${page("rabin_karp", "Rabin-Karp")}</b>: kad se traže isti blokovi u velikim fajlovima, a ne najkraći spisak.</li></ul>`],
    ],
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "broj redova u svakom tekstu",
    layouts: [["malo", "promenjen svaki stoti red"], ["petina", "promenjena petina redova"], ["razliciti", "dva različita teksta"]],
    race: [10, 30, 100, 300, 1000, 3000],
    benchNote: "n je broj redova u svakom od dva teksta. Redovi su stvarni, iz objašnjenja pojmova ovog projekta. Izmenjen red (bar jedan) je zamenjen nekim drugim, dakle obično košta dve izmene; „različiti“ su dva nepovezana dela, kojima su zajednički uglavnom prazni redovi. Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 50 ms meren je tri puta. Rešenja sa kvadratnom memorijom nisu merena na 10.000 redova, osim Majersa kad je izmena malo. Nanosekunde važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Majers sa oba kraja",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ms = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`), mb = (x) => (x >= 1e6 ? `${r(x / 1e6)} MB` : `${r(x / 1e3)} kB`);
      const row = (k, n) => bench[k].find((b) => b.n === n), N = 3000, few = row("malo", N), apart = row("razliciti", N);
      const all = compare.layouts.flatMap(([k]) => bench[k]), slow = Math.max(...all.filter((b) => b.myers_trace).map((b) => b.myers_linear / b.myers_trace));
      const loses = [["lcs_table", "tabela"], ["myers_trace", "Majers koji pamti krugove"]].flatMap(([s, what]) => {
        const at = compare.layouts.map(([k, name]) => [name, bench[k].filter((b) => b[s] != null && b[s] * 1.05 < b.myers_linear).map((b) => num(b.n)).join(", ")]).filter(([, n]) => n);
        return at.length ? [`${what} (${at.map(([name, n]) => `${name}, redova ${n}`).join("; ")})`] : [];
      });
      return `<p>Dva teksta od po ${num(N)} redova, vreme i najveće zauzeće memorije:</p>
        <table><thead><tr><th>raspored</th><th>izmena</th><th>tabela</th><th>Majers</th><th>sa oba kraja</th></tr></thead><tbody>
        ${compare.layouts.map(([k, name]) => { const b = row(k, N); return `<tr><td>${name}</td><td>${num(Math.round(b.edits))}</td>${["lcs_table", "myers_trace", "myers_linear"].map((s) => `<td>${ms(b[s])}, ${mb(b[`${s}_mem`])}</td>`).join("")}</tr>`; }).join("")}</tbody></table>
        <p>Sva tri uvek daju najkraći spisak, i sva tri su u najgorem slučaju kvadratna po vremenu. Razdvaja ih <b>memorija</b>: samo izabrano ostaje na O(n + m), kakvi god da su tekstovi.</p>
        <ul><li><b>Gde gubi:</b> brže je od njega ${loses.join("; ")}. Prema Majersu koji pamti krugove je najviše ${r(slow)} puta sporije.</li>
        <li><b>Zašto je ipak izabrano:</b> kad je izmena malo, oba su brza: ${ms(few.myers_linear)} prema ${ms(few.myers_trace)} za ${num(N)} redova, dok tabeli treba ${ms(few.lcs_table)}. Kad je izmena mnogo, pamćenje krugova zauzme ${mb(apart.myers_trace_mem)}, a izabrano ${mb(apart.myers_linear_mem)}, i pri tom je ${r(apart.myers_trace / apart.myers_linear)} puta brže. Koliko će izmena biti, ne zna se unapred.</li>
        <li><b>Različiti tekstovi:</b> tabela je najbrža, ${ms(apart.lcs_table)} prema ${ms(apart.myers_linear)}, ali uz ${mb(apart.lcs_table_mem)} memorije.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Tri rasporeda su tri vrednosti D za isto n. Linija tabele je u sva tri skoro ista, jer ona razliku ne primećuje. Kod oba Majersova rešenja se vreme menja za nekoliko redova veličine: od skoro pravolinijskog kad je izmena malo, do kvadratnog kad su tekstovi različiti.</p>`],
      ["Zašto tabela pobeđuje na različitim tekstovima", `
        <p>Tabela ima n · m polja. Majers u najgorem slučaju ima isto red (n + m)², a svaki korak radi više: poredi dva suseda, računa mesto na dijagonali i čita redove sa mesta koja nisu jedno do drugog. U tabeli su susedna polja susedna i u memoriji, a račun je jedno poređenje i jedan maksimum.</p>`],
      ["Šta košta pamćenje krugova", `
        <p>Krug d ima 2d + 1 sačuvanih brojeva, pa je zbir D². Koraka je u oba Majersova rešenja približno isto: dva talasa do sredine obiđu upola manje, ali se posle toga rešavaju i dve polovine. Kad je D nekoliko hiljada, drugo rešenje uz to upiše i na kraju oslobodi stotinak megabajta, a treće radi u istih nekoliko stotina kilobajta. To je verovatan razlog što se odnos okreće: bez pamćenja je sporije dok je izmena malo, a brže na dugačkim različitim tekstovima.</p>`],
      ["U stvarnom programu", `
        <p>Uzmi gotov paket, recimo ${code("similar")}: uz sam postupak dobijaš i grupisanje izmena sa okolnim redovima i poređenje unutar reda. Nije meren ovde, jer nije u projektu. Standardna biblioteka diff nema.</p>
        <p>Ako podaci imaju ključ (redovi tabele, stavke sa oznakom), diff po redosledu nije pravo pitanje. Upari ih po ključu, u ${concept("hes-tabela", "heš tabeli")}.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Hiršbergov postupak.</b> Ista ušteda memorije nad tabelom; obrađen je na stranici ${page("edit_distance", "Edit distance")}.</li>
        <li><b>Odustajanje na vreme.</b> Kad izmena bude previše, može da se prihvati i spisak koji nije najkraći. Vreme tada ima granicu, a odgovor više nije najmanji.</li>
        <li><b>Patience i histogram</b> traže nešto drugo, čitljiviji umesto najkraćeg spiska. Ideja je u tabu „Dublje“.</li></ul>`],
    ],
  };

  LC.start({
    title: "Myers diff", group: "Strings", strict: true,
    summary: "Najmanje obrisanih i umetnutih redova između dva teksta: talas po dijagonalama koji isto preskače besplatno, pa posao zavisi od broja izmena, a ne od veličine tekstova.",
    input: {
      fields: [{ id: "old", label: "stari redovi", size: 32 }, { id: "new", label: "novi redovi", size: 36 }],
      presets: [
        { label: "Jedan red premešten, jedan dodat", values: { old: "so brašno jaja mleko ulje", new: "brašno jaja mleko so ulje šećer" } },
        { label: "Primer iz Majersovog rada", values: { old: "a b c a b b a", new: "c b a b a c" } },
        { label: "Izmena u sredini", values: { old: "jedan dva tri četiri pet", new: "jedan dva TRI četiri pet" } },
        { label: "Ništa zajedničko", values: { old: "a b c d", new: "x y z" } },
        { label: "Isti tekst", values: { old: "so jaja mleko", new: "so jaja mleko" } },
        { label: "Mnogo istih redova", values: { old: "x x a x x", new: "x a x x a x" } },
      ],
      parse(v) {
        const list = (t, name) => {
          const rows = t.trim().split(/[\s,]+/).filter(Boolean), bad = rows.find((s) => !/^\p{L}{1,7}$/u.test(s));
          if (!rows.length || rows.length > MAX) throw new Error(`Za prikaz ${name} tekst treba da ima od 1 do ${MAX} redova, razdvojenih razmakom.`);
          if (bad) throw new Error(`„${bad}“: red ovde treba da bude jedna reč od 1 do 7 slova.`);
          return rows;
        };
        return { a: list(v.old, "stari"), b: list(v.new, "novi") };
      },
      // Za scripts/dev/build_algorithms.mjs: malo različitih redova, da istih parova bude mnogo.
      random(rnd) {
        const kinds = 1 + Math.floor(rnd() * 5), make = () => Array.from({ length: 1 + Math.floor(rnd() * MAX) }, () => "abcde"[Math.floor(rnd() * kinds)]);
        return { a: make(), b: make() };
      },
      /** Nezavisno od scena: spisak mora da potroši oba teksta, a da izmena bude n + m − 2 · LCS. */
      valid({ a, b }, ans) {
        const items = ans.split(" ").map((t) => [t[0], t.slice(1)]), take = (signs) => items.filter(([s]) => signs.includes(s)).map(([, t]) => t).join(" ");
        const memo = new Map(), common = (i, j) => {
          if (i === a.length || j === b.length) return 0;
          const key = i * 100 + j;
          if (!memo.has(key)) memo.set(key, Math.max(common(i + 1, j), common(i, j + 1), a[i] === b[j] ? 1 + common(i + 1, j + 1) : 0));
          return memo.get(key);
        };
        return take("=−") === a.join(" ") && take("=+") === b.join(" ") && items.filter(([s]) => s !== "=").length === a.length + b.length - 2 * common(0, 0);
      },
    },
    scenes: [task, lcs, trace, linear],
    deep,
    compare,
  });
})();
