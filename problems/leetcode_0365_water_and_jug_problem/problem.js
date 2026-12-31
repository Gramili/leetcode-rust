// Water and Jug Problem: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, MAX = 9;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const yes = (v) => (v ? "da" : "ne");

  // ---------- račun ----------
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const can = (x, y, t) => t === 0 || (t <= x + y && t % gcd(x, y) === 0);
  /** Šest poteza, istim redom kao u Rustu. */
  const moves = ([a, b], x, y) => { const r = Math.min(a, y - b), l = Math.min(b, x - a); return [[x, b], [a, y], [0, b], [a, 0], [a - r, b + r], [a + l, b - l]]; };
  const MOVE = ["napuni prvi", "napuni drugi", "isprazni prvi", "isprazni drugi", "prelij u drugi", "prelij u prvi"];

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, C, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const UNIT = 15, FLOOR = 196;
  /** Sud: okvir do zapremine, voda od dna, i ispod njega natpis. */
  const jug = (key, cx, name, cap, water, state) => {
    const w = 104, h = Math.max(8, cap * UNIT), out = [mark.cell(key, cx - w / 2, FLOOR - h, w, h, "", { state: "idle" })];
    if (water) out.push(mark.cell(key + "w", cx - w / 2 + 4, FLOOR - water * UNIT, w - 8, water * UNIT - 3, "", { state: state ?? "active" }));
    out.push(mark.text(key + "t", cx, FLOOR + 22, `${water} od ${cap} l`, { anchor: "middle", size: 15, cls: "strong" }), label(key + "n", cx, FLOOR + 42, name, { anchor: "middle", size: 13 }));
    return out;
  };
  const jugs = (x, y, a, b, state) => [...jug("jx", 250, "prvi sud", x, a, state), ...jug("jy", 420, "drugi sud", y, b, state)];
  const goal = (t) => [label("gl", 590, 100, "cilj, ukupno", { anchor: "middle" }), mark.cell("goal", 550, 110, 80, 42, `${t} l`, { size: 18, state: "idle" })];
  /** Red malih polja, po `per` u redu. */
  const CELL = 38;
  const strip = (key, y, items, look, w = CELL, per = 18) => items.map((t, i) => { const n = Math.min(per, items.length), x0 = C - (n * w) / 2; return mark.cell(key + i, x0 + (i % per) * w, y + Math.floor(i / per) * 34, w - 4, 30, t, { size: 13, state: look(i) }); });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koje količine uopšte mogu da nastanu", height: 340,
    lead: "Dva suda bez ikakvih oznaka primaju <b>x</b> i <b>y</b> litara, a vode ima koliko treba. Da li u njima, <b>zajedno</b>, može da ostane tačno <b>target</b> litara?",
    frames({ x, y, t }) {
      const g = gcd(x, y), f = [], ok = can(x, y, t), s = (o) => f.push(o);
      s({ a: 0, b: 0, note: "tri vrste poteza: napuni, isprazni, prelij", say: `Sudovi primaju ${x} i ${y} l. Dozvoljena su tri poteza: napuni jedan sud do vrha, isprazni ga do kraja, ili prelij iz jednog u drugi. Prelivanje staje kad se izvor isprazni ili kad se drugi napuni.` });
      s({ a: x, b: 0, note: "„otprilike pola“ se ne računa", say: `Na sudovima nema crtica, pa se „sipaj dok ne bude otprilike pola“ ne računa. Posle svakog poteza je bar jedan sud pun ili prazan, i samo zato se količina zna tačno.` });
      s({ a: x, b: y, full: true, note: `najviše što staje: ${x + y} l`, say: `Cilj je <b>zbir</b> vode u oba suda, pa sme da bude veći od svakog pojedinačno. Najviše što staje je ${x} + ${y} = ${x + y} l.${t > x + y ? ` Traži se ${t}, i to ne staje ni kad su oba puna.` : t > Math.max(x, y) ? ` Traži se ${t}: nijedan sud to sam ne prima, ali oba zajedno primaju.` : ""}` });
      if (g > 0) s({ a: x, b: y, full: true, marks: true, note: g === 1 ? "zajednički delilac je 1, i svaki ceo broj ostaje moguć" : `samo umnošci broja ${g}`, say: g === 1 ? `Koje količine otpadaju? Jedini broj koji deli i ${x} i ${y} je 1, pa po deljivosti ne otpada nijedna. Da li se svaka zaista može i dobiti, tek treba dokazati.` : `Koje količine otpadaju? I ${x} i ${y} su deljivi sa ${g}. Sipanjem, prosipanjem i prelivanjem se samo sabiraju i oduzimaju takve količine, pa je i svaka nova deljiva sa ${g}. <b>Sve ostale su nemoguće.</b>` });
      s({ a: 0, b: 0, marks: g > 0, done: true, answer: ok, note: `odgovor: ${yes(ok)}`, say: `Odgovor je <b>${yes(ok)}</b>. ${t === 0 ? "Nula litara je već tu: oba suda su na početku prazna." : t > x + y ? `Cilj ${t} l je veći od zapremine oba suda zajedno.` : ok ? `Količina ${t} l je umnožak broja ${g} i staje u sudove. Sledeće scene pokazuju da je to dovoljno.` : `Količina ${t} l nije umnožak broja ${g}, pa nijedan niz poteza do nje ne vodi.`}` });
      return f;
    },
    draw(f, { x, y, t }) {
      const g = gcd(x, y);
      return [...jugs(x, y, f.a, f.b, f.full ? "found" : "active"), ...goal(t),
        label("l", C, 268, "ukupne količine, od praznih do punih sudova", { anchor: "middle", size: 13 }),
        ...strip("q", 276, range(x + y + 1), (i) => (f.done && i === t ? (can(x, y, t) ? "found" : "compare") : f.marks ? (i % g ? "ghost" : "active") : i === f.a + f.b ? "active" : "idle"), 36, 19),
        center("c", 332, f.note, 15)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Date su zapremine dva suda i ciljna količina. Treba reći samo „može“ ili „ne može“, a ne i kako. Na primer, za sudove od 3 i 5 litara i cilj 4 odgovor je „može“. Za sudove od 2 i 6 litara i cilj 5 je „ne može“. Za sudove od 1 i 2 litra i cilj 3 je „može“: oba se napune.</p>`],
      ["Šta se računa kao izmereno", `
        <p>Računa se <b>ukupna</b> voda u oba suda na kraju. Zato je cilj x + y uvek moguć, iako takav sud ne postoji. Ko pročita da voda mora da bude u jednom sudu, dobiće pogrešan odgovor baš za ciljeve veće od oba suda pojedinačno. Početni primer je zato 3, 5 i cilj 7.</p>`],
      ["Zašto je bar jedan sud uvek pun ili prazan", `
        <p>Na početku su oba prazna. Punjenje ostavi pun sud, pražnjenje prazan, a prelivanje se završi tek kad je izvor prazan ili odredište puno. Druge mogućnosti nema.</p>
        <p>Zato stanja nema (x + 1) · (y + 1), nego najviše 2 · (x + y): samo ivica te tabele. Na tome počivaju prva dva rešenja.</p>`],
      ["Granični ciljevi", `
        <ul><li><b>Nula</b> je uvek moguća: sudovi su na početku prazni, i ne treba nijedan potez.</li>
        <li><b>x + y</b> je uvek moguće: oba puna.</li>
        <li><b>Više od x + y</b> nikad nije moguće, ma koliko deljivost odgovarala. Za 4 i 6 je 12 umnožak broja 2, ali u sudove staje samo 10.</li></ul>`],
      ["Prazan sud", `
        <p>LeetCode daje zapremine od 1 naviše. Rešenja ovde rade i kad je neka nula, jer se takav ulaz lako pojavi u stvarnom programu. Sud od nula litara ne služi ničemu, pa ostaju samo količine 0 i zapremina drugog suda. Kad su oba nula, moguća je samo nula.</p>`],
    ],
  };

  // ---------- 1. stanja ----------
  const states = {
    id: "stanja", tab: "1. Pretraga stanja", name: "Pretraga stanja u širinu", file: "states", technique: ["Breadth-first search"], title: "Od svakog stanja šest poteza", height: 420,
    time: "O(m + n)", space: "O(m + n)",
    lead: "Stanje je par: koliko vode ima u kom sudu. Od praznih sudova se redom isprobaju svi potezi, i svako novo stanje čeka svoj red.",
    pro: "Ne traži nikakvu matematiku, i daje najmanji broj poteza", con: "Pamti sva stanja, i za velike sudove je hiljadama puta sporije",
    why: [["Prednost", "Isti kod radi i za tri suda, ili kad neki potez nije dozvoljen."], ["Mana", "Kad je odgovor „ne“, mora da pregleda sve što je dostižno."]],
    frames({ x, y, t }) {
      const q = [[0, 0]], from = [-1], how = [""], seen = new Map([["0,0", 0]]), f = [];
      f.push({ q: [[0, 0]], at: -1, note: "u redu je jedno stanje", hl: ["let mut queue = VecDeque::from([(0, 0)]);"], say: "Polazi se od praznih sudova. Red čuva stanja koja još nisu pregledana, a skup sva koja su ikad viđena." });
      for (let i = 0; i < q.length; i++) {
        const [a, b] = q[i], sum = a + b;
        if (sum === t) {
          const path = []; for (let k = i; k >= 0; k = from[k]) path.unshift(k);
          f.push({ q: [...q], at: i, path, done: true, answer: true, note: path.length > 1 ? `${path.length - 1} ${plural(path.length - 1, "potez", "poteza", "poteza")}, ukupno ${t} l` : "nijedan potez nije potreban", hl: ["if a + b == target {"], say: `Stanje (${a}, ${b}): ${a} + ${b} = <b>${t}</b>, i to je cilj. ${path.length > 1 ? `Do njega vodi ${path.length - 1} ${plural(path.length - 1, "potez", "poteza", "poteza")}: ${path.slice(1).map((k) => `${how[k]} (${q[k].join(", ")})`).join("; ")}. Pošto se stanja obilaze po broju poteza, manje ne može.` : "Sudovi su već na početku imali traženu količinu."}` });
          return f;
        }
        const fresh = [];
        moves(q[i], x, y).forEach((s, m) => { const k = s.join(","); if (!seen.has(k)) { seen.set(k, q.length); q.push(s); from.push(i); how.push(MOVE[m]); fresh.push(q.length - 1); } });
        f.push({ q: [...q], at: i, fresh, note: `ukupno ${sum} l, novih stanja: ${fresh.length}`, hl: ["if seen.insert(state) {", "queue.push_back(state);"], say: i === 0 ? `Iz praznih sudova šest poteza daje ${fresh.length} ${plural(fresh.length, "novo stanje", "nova stanja", "novih stanja")}${fresh.length ? `: ${fresh.map((k) => `(${q[k].join(", ")})`).join(" i ")}` : ""}. Ostali potezi ne menjaju ništa, pa vode u već viđeno stanje.` : `Stanje (${a}, ${b}), ukupno ${sum} l, nije cilj. ${fresh.length ? `Novo: ${fresh.map((k) => `${how[k]} (${q[k].join(", ")})`).join("; ")}.` : "Svih šest poteza vodi u stanja koja su već viđena."}` });
      }
      f.push({ q: [...q], at: -1, done: true, answer: false, note: `pregledano stanja: ${q.length}`, hl: ["while let Some((a, b)) = queue.pop_front() {"], say: `Red je prazan. Dostižnih stanja ima ${q.length}, u svima je pregledan zbir, i nijedan nije ${t}. Odgovor je <b>ne</b>.` });
      return f;
    },
    draw(f, { x, y, t }) {
      const [a, b] = f.q[Math.max(0, f.at)], on = new Set(f.path ?? []), fresh = new Set(f.fresh ?? []);
      return [...jugs(x, y, a, b, f.answer ? "found" : "active"), ...goal(t),
        label("l", C, 268, "viđena stanja, redom otkrivanja", { anchor: "middle", size: 13 }),
        ...strip("s", 278, f.q.map((s) => s.join(",")), (i) => (f.path ? (on.has(i) ? "found" : "dim") : i === f.at ? "active" : fresh.has(i) ? "compare" : i < f.at || f.done ? "seen" : "idle"), 56, 12),
        center("c", 408, f.note, 14)];
    },
    article: [
      ["Ideja", `
        <p>Sve što je važno staje u dva broja: voda u prvom i voda u drugom sudu. Kako se do toga stiglo više nije važno. Zato sudovi čine ${concept("graf", "graf")}: stanja su čvorovi, a potezi veze. Pitanje „može li se izmeriti“ postaje „da li se iz (0, 0) stiže do nekog stanja sa traženim zbirom“.</p>`],
      ["Zašto je tačno", `
        <p>${concept("pretraga-u-sirinu", "Pretraga u širinu")} pregleda svako stanje do kog vodi bar jedan niz poteza. Ako nijedno nema traženi zbir, takvo i ne postoji. Ako postoji, prvo na koje se naiđe je i najbliže početku, jer se stanja obilaze redom po broju poteza.</p>`],
      ["Zašto skup viđenih nije ukras", `
        <p>Potezi se mogu i poništiti: napuni, isprazni, napuni… Bez skupa viđenih bi se program vrteo zauvek. Stanje se upisuje čim uđe u red, a ne kad iz njega izađe, da isto stanje ne bi čekalo više puta.</p>`],
      ["Širina ili dubina", `
        <p>Za samo „da“ ili „ne“ je svejedno. Dubina bi umesto reda koristila stek i pregledala ista stanja drugim redom. Rekurzivna verzija ima zamku: put bez ponavljanja može da ima hiljade stanja, pa prepuni stack. Širina uz to daje najmanji broj poteza, i zato je izabrana.</p>`],
      ["Složenost", `
        <p><b>Vreme i memorija, O(m + n)</b>, gde su m i n zapremine. Bar jedan sud je uvek pun ili prazan, pa stanja ima najviše 2 · (m + n), a iz svakog se ispituje šest poteza. Za sudove od hiljadu litara je to do 4.000 stanja i 24.000 provera u ${concept("hashset", "skupu")}. Upravo je skup ono što košta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>VecDeque::from([(0, 0)])</code> pravi red sa jednim članom. ${concept("vecdeque", "VecDeque")} uzima sa početka u stalnom vremenu, a <code>Vec</code> ne bi.</li>
        <li><code>seen.insert(state)</code> vraća <code>true</code> samo kad stanje nije već bilo u skupu. Jedan poziv je i provera i upis.</li>
        <li>Par brojeva može odmah da bude ključ, jer torka ima <code>Hash</code> i <code>Eq</code> kad ih imaju njeni delovi.</li></ul>`],
    ],
  };

  // ---------- 2. jedan smer ----------
  const oneWay = {
    id: "jedan_smer", tab: "2. U jednom smeru", name: "Presipanje u jednom smeru", file: "one_way", technique: ["Simulation"], title: "Puni prvi, prelivaj u drugi, prazni drugi", height: 380,
    time: "O(m + n)", space: "O(1)",
    lead: "Nema biranja: kad je prvi prazan, napuni ga; kad je drugi pun, isprazni ga; između toga uvek prelivaj iz prvog u drugi. Pamti se samo ukupna količina.",
    pro: "Bez ijedne strukture, i pokazuje kako se količina stvarno dobija", con: "Za velike sudove bez zajedničkog delioca prođe kroz sve količine",
    why: [["Prednost", "Iz ovog kruga se vidi zašto je pravilo sa deliocem tačno."], ["Mana", "Smer je unapred zadat, pa broj poteza nije najmanji."]],
    frames({ x, y, t }) {
      const f = [], START = "let mut water = 0;", FILL = "water + x", DROP = "water - y", split = (w) => ({ b: Math.min(w, y), a: w - Math.min(w, y) }), g = gcd(x, y);
      if (t >= x + y) {
        f.push({ a: 0, b: 0, trail: [], note: `zajedno staje ${x + y} l`, hl: ["if target >= x + y {"], say: `Prvo se cilj uporedi sa zapreminom oba suda, ${x} + ${y} = ${x + y}. Krug ispod prolazi samo kroz količine manje od toga.` });
        f.push({ a: x, b: y, trail: [], done: true, answer: t === x + y, note: `odgovor: ${yes(t === x + y)}`, hl: ["return target == x + y;"], say: t === x + y ? `Cilj je baš ${x + y}: oba suda se napune, i odgovor je <b>da</b>.` : `Cilj ${t} je veći od ${x + y}. Odgovor je <b>ne</b>, bez ijednog poteza.` });
        return f;
      }
      const trail = [0]; let w = 0, filled = 0, emptied = 0;
      f.push({ a: 0, b: 0, trail: [0], note: "ukupno 0 l", hl: [START], say: "Oba suda su prazna. Dovoljno je pamtiti ukupnu vodu: pre svake odluke je prelivena u drugi sud koliko staje, pa se zna i raspored." });
      while (w !== t) {
        const fill = w < y, was = split(w), next = fill ? w + x : w - y, now = split(next), first = fill ? !filled : !emptied;
        if (fill) filled++; else emptied++;
        const closes = next === 0;
        if (first && !closes) f.push({ ...(fill ? { a: x, b: was.b } : { a: was.a, b: 0 }), trail: [...trail], coming: next, note: fill ? `prvi je bio prazan: + ${x}` : `drugi je bio pun: − ${y}`, hl: [fill ? FILL : DROP], say: fill ? `Drugi sud nije pun, dakle prvi je prazan. <b>Napuni prvi</b>: ukupno ${w} + ${x} = ${next} l.` : `Drugi sud je pun, i u njega više ništa ne može. <b>Isprazni ga</b>: ukupno ${w} − ${y} = ${next} l, i sve što je ostalo je u prvom.` });
        w = next;
        if (closes) break;
        trail.push(w);
        f.push({ ...now, trail: [...trail], note: `ukupno ${w} l${w === t ? ", a to je cilj" : ""}`, hl: [first ? "if water == target {" : fill ? FILL : DROP], say: `${first ? "Zatim se preliva u drugi, koliko staje. Ukupna količina se pri tome ne menja" : fill ? `Prvi je prazan, pa se puni: ${w - x} + ${x} = ${w} l, i odmah preliva u drugi` : `Drugi je pun, pa se prosipa: ${w + y} − ${y} = ${w} l, i ostatak prelazi u njega`}. Sada je ${now.a} l u prvom i ${now.b} l u drugom.` });
      }
      if (w === t && trail.at(-1) === t) f.push({ ...split(w), trail: [...trail], done: true, answer: true, note: "odgovor: da", hl: ["return true;"], say: `Ukupno je ${t} l, i odgovor je <b>da</b>. ${filled + emptied ? `Prvi sud je napunjen ${filled} ${plural(filled, "put", "puta", "puta")}, a drugi ispražnjen ${emptied} ${plural(emptied, "put", "puta", "puta")}: ${filled} · ${x} − ${emptied} · ${y} = ${t}.` : "Nije bio potreban nijedan potez."}` });
      else f.push({ a: 0, b: 0, trail: [...trail], done: true, answer: false, note: "odgovor: ne, krug se zatvorio", hl: ["if water == 0 {"], say: `Sledeći korak vraća na 0, i dalje bi se sve ponavljalo. Krug je prošao kroz ${trail.length} ${plural(trail.length, "količinu", "količine", "količina")}${trail.length > 1 ? `: sve umnoške broja ${g} manje od ${x + y}` : ""}. Broja ${t} među njima nema, pa je odgovor <b>ne</b>.` });
      return f;
    },
    draw(f, { x, y, t }) {
      const last = f.trail.length - 1;
      const m = [...jugs(x, y, f.a, f.b, f.done && f.answer ? "found" : "active"), ...goal(t)];
      if (f.trail.length) {
        m.push(label("l", C, 276, `ukupne količine redom; svaki korak je + ${x} ili − ${y}`, { anchor: "middle", size: 13 }));
        m.push(...strip("s", 290, f.trail, (i) => (f.done ? (f.answer ? (i === last ? "found" : "seen") : "seen") : i === last && f.coming == null ? "active" : "seen"), 40, 18));
      }
      m.push(center("c", 354, f.note, 16));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pretraga stanja isprobava i poteze koji nikuda ne vode, kao prosipanje onoga što je tek sipano. Kad se smer jednom izabere, u svakom trenutku postoji samo jedan smislen potez. Zato nema šta da se pamti ni da se bira. To je čista ${concept("simulacija", "simulacija")}.</p>`],
      ["Zašto je dovoljan jedan broj", `
        <p>Pre svake odluke je prelivanje završeno. Ako ukupna voda staje u drugi sud, sva je u njemu, a prvi je prazan. Ako ne staje, drugi je pun, a višak je u prvom. Raspored se dakle čita iz zbira: u drugom je manji od brojeva <code>water</code> i <code>y</code>, a ostatak u prvom.</p>`],
      ["Zašto krug prođe kroz sve što je moguće", `
        <p>Količina je uvek od 0 do x + y − 1, i korak je ili + x ili − y. Ali ako se broji ${concept("modularna-aritmetika", "po modulu")} x + y, oduzeti y je <b>isto</b> što i dodati x, jer im je razlika tačno x + y. Svaki korak je zato isti: pomeraj za x po krugu dužine x + y.</p>
        <p>Takvo kretanje obiđe sve umnoške broja d = nzd(x, x + y) i vrati se na nulu. Vidi ${concept("ciklus-i-korak", "Ciklus i korak")}. A nzd(x, x + y) je isto što i nzd(x, y). Dakle, <b>svaki umnožak zajedničkog delioca manji od x + y stvarno se pojavi</b>. Time je dokazano da je pravilo iz trećeg rešenja dovoljno, a ne samo potrebno.</p>`],
      ["Šta sa suprotnim smerom", `
        <p>Ako se puni drugi a prazni prvi, krug je isti, samo se obilazi unazad. Odgovor je isti, ali broj koraka nije. Za sudove 3 i 5 i cilj 7 punjenje prvog traži pet punjenja i pražnjenja, a punjenje drugog samo tri: 5, 2, 7. Zato ovo nije način da se nađe najmanji broj poteza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>: krug ima (x + y) / nzd(x, y) količina. Za 1.000 i 999 litara je to 1.999 koraka, a za 1.000 i 500 samo tri. <b>Memorija, O(1)</b>: jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>loop</code> sa dva izlaza je ovde jasniji od <code>while</code>: jedan je pogodak, drugi zatvoren krug, i nijedan nije na početku.</li>
        <li><code>if</code> je izraz, pa nova količina dobija vrednost iz jedne od dve grane, bez pomoćne promenljive.</li>
        <li>Kad je y = 0, uslov <code>water &lt; y</code> nikad nije tačan. Oduzima se nula, količina ostaje nula, i petlja se odmah završi. Cilj x + 0 je pre toga već prihvaćen. Posebnog slučaja nema.</li></ul>`],
    ],
  };

  // ---------- 3. delilac ----------
  const U = 34, BX = 96;
  const divisor = {
    id: "delilac", tab: "3. Zajednički delilac", name: "Najveći zajednički delilac", file: "common_divisor", best: true, technique: ["Bezout's identity", "Greatest common divisor"], title: "Staje, i deljivo je zajedničkim deliocem", height: 320, fromLeft: true,
    time: "O(log min(m, n))", space: "O(1)",
    lead: "Količina može da se izmeri tačno kad staje u oba suda zajedno i kad je deljiva najvećim zajedničkim deliocem njihovih zapremina.",
    pro: "Nekoliko deljenja, i za sudove od milijardu litara", con: "Kaže samo da li može, a ne i kako",
    why: [["Zašto je izabrano", "Najbolja složenost, bez dodatne memorije, i ubedljivo najbrže na velikim sudovima."], ["Ključ", "Delilac je i potreban i dovoljan. Jedno bez drugog ne bi bilo rešenje."]],
    frames({ x, y, t }) {
      const f = [], g = gcd(x, y), GCD = "(a, b) = (b, a % b);", LAST = "target <= x + y && target % gcd(x, y) == 0", ZERO = "if target == 0 {";
      if (t === 0) {
        f.push({ note: "traži se 0 l", hl: [ZERO], say: "Prvo se proveri cilj nula. Za njega deljivost ne mora ni da se računa." });
        f.push({ note: "odgovor: da", done: true, answer: true, hl: [ZERO, "return true;"], say: `Prazni sudovi već imaju nula litara, pa je odgovor <b>da</b>.${g === 0 ? " Ovde je to i jedini siguran put: delilac brojeva 0 i 0 je 0, a deljenje nulom prekida program." : ""}` });
        return f;
      }
      f.push({ note: `${t} ${t <= x + y ? "≤" : ">"} ${x} + ${y}`, hl: [LAST], say: t <= x + y ? `Cilj nije nula. Prvi uslov: ${t} l staje u sudove, jer zajedno primaju ${x + y}.` : `Cilj nije nula. Prvi uslov: ${t} l ne staje, jer sudovi zajedno primaju samo ${x + y}.` });
      if (t > x + y) {
        f.push({ note: "odgovor: ne", done: true, answer: false, hl: [LAST], say: `Odgovor je <b>ne</b>. Drugi uslov se ne računa: ${code("&&")} staje čim je prvi netačan.${g && t % g === 0 ? ` Sama deljivost bi ovde prevarila, jer je ${t} deljivo sa ${g}.` : ""}` });
        return f;
      }
      const steps = []; let a = x, b = y;
      while (b) {
        const r = a % b; steps.push(`${a} mod ${b} = ${r}`);
        f.push({ steps: [...steps], note: "Euklidov algoritam", hl: [GCD], say: a < b ? `Prvi broj je manji, pa je ${a} mod ${b} = ${r}. Prvi korak ih samo zameni: ostaje par (${b}, ${r}). Zato redosled sudova nije važan.` : steps.length === 1 ? `Zajednički delilac brojeva ${a} i ${b} deli i ostatak ${a} mod ${b} = ${r}. Zato par (${a}, ${b}) sme da se zameni manjim, (${b}, ${r}), a delilac ostaje isti.` : `${a} mod ${b} = ${r}, i ostaje par (${b}, ${r}).${r && steps.length === 2 && x < y ? " Ko deli oba stara broja deli i ostatak, pa zajednički delilac ostaje isti." : ""}` });
        [a, b] = [b, r];
      }
      f.push({ steps, cut: true, note: `najveći zajednički delilac: ${g}`, hl: ["while b != 0 {"], say: `Drugi broj je nula, pa je delilac <b>${g}</b>. ${g === 1 ? "Oba suda se dele samo na komade od po jedan litar." : `Oba suda se mogu iseći na komade od po ${g} l, i tako se ponaša svaka količina u njima: kao da je voda u kockama od ${g} l.`}` });
      const ok = t % g === 0, k = Math.floor(t / g);
      f.push({ steps, cut: true, goal: true, note: `${t} mod ${g} = ${t % g}`, hl: [LAST], say: ok ? `Drugi uslov: ${t} = ${k} · ${g}, bez ostatka. Cilj je sastavljen od celih komada.` : `Drugi uslov: ${t} = ${k} · ${g} + ${t % g}. Ostaje ${t % g} l koje ne čine ceo komad, a manji komad se nikakvim presipanjem ne dobija.` });
      f.push({ steps, cut: true, goal: true, done: true, answer: ok, note: `odgovor: ${yes(ok)}`, hl: [LAST], say: ok ? `Odgovor je <b>da</b>: staje, i deljivo je. Da se takva količina zaista dobija pokazuje ${concept("bezuova-jednakost", "Bezuova jednakost")}, odnosno krug iz prethodne scene.` : `Odgovor je <b>ne</b>. Bez ijednog stanja: ${steps.length} ${plural(steps.length, "deljenje", "deljenja", "deljenja")} za delilac i jedno za cilj.` });
      return f;
    },
    draw(f, { x, y, t }) {
      const g = gcd(x, y);
      const bar = (key, yy, name, v, size, look) => {
        const out = [label(key + "_", 24, yy + 21, name, { size: 14 })], whole = size ? Math.floor(v / size) : 0;
        for (let i = 0; i < whole; i++) out.push(mark.cell(key + i, BX + i * size * U, yy, size * U - 4, 32, size > 1 ? size : 1, { size: 14, state: look(i) }));
        for (let i = 0; i < v - whole * size; i++) out.push(mark.cell(key + "r" + i, BX + (whole * size + i) * U, yy, U - 4, 32, 1, { size: 14, state: "compare" }));
        if (!v) out.push(label(key + "0", BX, yy + 21, "prazno, 0 l"));
        return out;
      };
      const size = f.cut ? g : 1;
      return [...bar("x", 30, `x = ${x}`, x, size, () => (f.cut ? "active" : "idle")), ...bar("y", 84, `y = ${y}`, y, size, () => (f.cut ? "active" : "idle")),
        ...(t <= 18 ? bar("t", 200, `cilj ${t}`, t, f.goal ? g : 1, () => (f.goal ? "found" : "seen")) : [label("t_", 24, 221, `cilj ${t}: ne staje ni na sliku ni u sudove`)]),
        ...(f.steps ?? []).map((s, i) => mark.text("e" + i, 500, 36 + i * 26, s, { size: 16, state: i === f.steps.length - 1 && !f.cut ? "active" : "idle" })),
        center("c", 286, f.note)];
    },
    article: [
      ["Zašto je delilac potreban", `
        <p>Neka d deli i x i y. Na početku je u oba suda 0, a to je umnožak broja d. Svaki potez tu osobinu čuva:</p>
        <ul><li>punjenje postavi količinu na x ili y, a oba su umnošci;</li>
        <li>pražnjenje je postavi na 0;</li>
        <li>prelivanje ostavi 0 u jednom i zbir u drugom, ili pun sud u jednom i razliku u drugom. Zbir i razlika umnožaka su opet umnošci.</li></ul>
        <p>Zato je ukupna voda uvek deljiva sa d. Najstroži takav uslov daje <b>najveći</b> zajednički delilac. Cilj koji njime nije deljiv nikad ne nastaje.</p>`],
      ["Zašto je i dovoljan", `
        <p>${concept("bezuova-jednakost", "Bezuova jednakost")} kaže da postoje celi brojevi p i q za koje je p · x + q · y = nzd(x, y). Pomnoženo sa target / nzd, to daje i sam cilj. Jedan od ta dva broja je obično negativan: jedan sud se puni, a drugi prazni.</p>
        <p>Ostaje pitanje da li sudovi to mogu da izvedu, a da se voda nikad ne prelije preko zapremine. Mogu. U <a href="#jedan_smer">presipanju u jednom smeru</a> količina ne prelazi x + y, a korak je pomeraj za x po krugu dužine x + y. Takav krug obiđe sve umnoške delioca manje od x + y. Poslednji umnožak, sam x + y, su dva puna suda.</p>`],
      ["Zašto su potrebna oba uslova", `
        <ul><li><b>Samo deljivost:</b> za sudove 4 i 6 bi cilj 12 prošao, a staje samo 10.</li>
        <li><b>Samo zapremina:</b> za sudove 2 i 6 bi cilj 5 prošao, a svaka količina je tu parna.</li></ul>`],
      ["Nule", `
        <p>Euklidov algoritam za nzd(0, y) vraća y, i to je tačno: sa jednim sudom se mere samo 0 i njegova zapremina. Jedini opasan par je (0, 0). Delilac je tada 0, a ostatak pri deljenju nulom prekida program. Do njega se ne stiže: cilj 0 je vraćen ranije, a svaki veći cilj padne na prvom uslovu, pa se drugi i ne računa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log min(m, n))</b>. Posle svaka dva koraka veći broj se bar prepolovi. Za sudove do hiljadu litara je koraka najviše petnaestak, a za sve što staje u <code>i32</code> ispod pedeset. Najgori su uzastopni Fibonačijevi brojevi, kao 610 i 987. <b>Memorija, O(1)</b>. Više o algoritmu je na stranici ${concept("najveci-zajednicki-delilac", "Najveći zajednički delilac")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(a, b) = (b, a % b)</code> menja oba broja odjednom. Desna strana se izračuna pre upisa, pa pomoćna promenljiva nije potrebna.</li>
        <li>Funkcija <code>gcd</code> je unutar glavne, da bi ceo kod mogao da se prekopira. Standardna biblioteka je nema.</li>
        <li>Zbir <code>x + y</code> ovde staje, jer su zapremine male. Za proizvoljne <code>i32</code> bi trebalo računati u <code>i64</code>.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 365, title: "Water and Jug Problem", difficulty: "Srednje", url: "https://leetcode.com/problems/water-and-jug-problem/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: merenje sa dva suda se u programima ne sreće; pretraga po stanjima je već na kartici najmanje-koraka, a delilac je nekoliko redova sa stranice pojma Greatest common divisor",
      summary: "Da li se sa dva suda bez oznaka može izmeriti tačno zadata količina vode.",
      topics: ["Math", "Modular arithmetic", "Graph"],
      techniques: ["Bezout's identity", "Breadth-first search", "Greatest common divisor", "Simulation"],
      structures: ["HashSet", "VecDeque"],
      rust: ["while let"],
    },
    input: {
      fields: [{ id: "x", label: "prvi sud", size: 4 }, { id: "y", label: "drugi sud", size: 4 }, { id: "t", label: "cilj", size: 4 }],
      presets: [
        { label: "Cilj veći od oba suda", values: { x: "3", y: "5", t: "7" } },
        { label: "LeetCode 1", values: { x: "3", y: "5", t: "4" } },
        { label: "LeetCode 2: nije deljivo", values: { x: "2", y: "6", t: "5" } },
        { label: "LeetCode 3: oba puna", values: { x: "1", y: "2", t: "3" } },
        { label: "Deljivo, a ne staje", values: { x: "4", y: "6", t: "12" } },
        { label: "Zajednički delilac 3", values: { x: "6", y: "9", t: "12" } },
        { label: "Cilj nula", values: { x: "4", y: "7", t: "0" } },
        { label: "Prazan sud", values: { x: "0", y: "5", t: "3" } },
      ],
      parse(q) {
        const [x, y, t] = [["prvi sud", q.x, MAX], ["drugi sud", q.y, MAX], ["cilj", q.t, 30]].map(([name, v, top]) => {
          const s = v.trim();
          if (!/^\d+$/.test(s) || Number(s) > top) throw new Error(`${name}: za prikaz treba ceo broj od 0 do ${top}.`);
          return Number(s);
        });
        return { x, y, t };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), x = r(MAX + 1), y = r(MAX + 1);
        return { x, y, t: r(x + y + 3) };
      },
      /** Nezavisno od scena: dostižna stanja se šire po celoj tabeli dok ima promene. */
      valid({ x, y, t }, ans) {
        const on = range(x + 1).map(() => Array(y + 1).fill(false)); on[0][0] = true;
        for (let changed = true; changed; ) { changed = false; for (const a of range(x + 1)) for (const b of range(y + 1)) if (on[a][b]) for (const [c, d] of moves([a, b], x, y)) if (!on[c][d]) { on[c][d] = true; changed = true; } }
        return ans === on.some((row, a) => row.some((v, b) => v && a + b === t));
      },
    },
    scenes: [task, states, oneWay, divisor],
    compare: {
      nLabel: "zapremina većeg suda",
      layouts: [["coprime", "bez zajedničkog delioca"], ["even", "parni sudovi, neparan cilj"], ["first", "cilj je prvi sud"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ovde n nije dužina ulaza, nego najveća zapremina: oba suda su slučajna, od n / 2 do n, i svaki poziv dobija druge. LeetCode ide do 1.000; veće vrednosti pokazuju kako vreme raste.",
      verdictTitle: "Izabrano: najveći zajednički delilac",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const c = at("coprime", 1000), e = at("even", 1000), big = at("coprime", 100000), first = at("first", 1000);
        const names = { states: "pretraga stanja", one_way: "jedan smer" }, kinds = { coprime: "bez zajedničkog delioca", even: "parni sudovi" };
        const loses = ["coprime", "even"].flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.common_divisor * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.common_divisor)}`)));
        return `<p>Za sudove do 1.000 litara mu treba ${t(c.common_divisor)}, a za sto puta veće ${t(big.common_divisor)}.</p>
        <ul><li><b>Zašto ne pretraga stanja:</b> za 1.000 litara traje ${t(c.states)}, a kad je odgovor „ne“ ${t(e.states)}. To je ${x(c.states, c.common_divisor)}, odnosno ${x(e.states, e.common_divisor)} puta duže. Vredi samo ako se traži i niz poteza.</li>
        <li><b>Zašto ne jedan smer:</b> za 1.000 litara traje ${t(c.one_way)}, ${x(c.one_way, c.common_divisor)} puta duže, a za 100.000 već ${x(big.one_way, big.common_divisor)} puta. Od pretrage je ipak ${x(c.states, c.one_way)} puta brži, sa istom složenošću, jer nema ni red ni skup.</li>
        <li><b>Gde izabrano gubi:</b> kad je cilj baš zapremina prvog suda. Jednosmerno presipanje ga pogodi posle prvog punjenja, za ${t(first.one_way)}, a delilac se računa u celini, za ${t(first.common_divisor)}.${loses.length ? ` Još: ${loses.join("; ")}.` : ""}</li>
        <li><b>Još brži oblik iste ideje:</b> delilac bez deljenja, samo pomeranjem i oduzimanjem, za 1.000 litara traje ${t(c.binary_gcd)}. Na stranici je Euklidov algoritam jer je kraći i lakše se dokazuje.</li></ul>`;
      },
      article: [
        ["Tri pogleda na isto pitanje", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>koliko koraka</th><th>daje i postupak</th></tr></thead><tbody>
          <tr><td>pretraga stanja</td><td>sve viđene parove</td><td>do 2 · (x + y) stanja</td><td>da, najkraći</td></tr>
          <tr><td>jedan smer</td><td>jedan broj</td><td>do x + y količina</td><td>da, ali ne najkraći</td></tr>
          <tr><td>zajednički delilac</td><td>dva broja</td><td>nekoliko deljenja</td><td>ne</td></tr></tbody></table>`],
        ["Kako jedno rešenje dokazuje drugo", `
          <p>Pretraga pokazuje šta je sve moguće, ali ne i zašto. Jednosmerno presipanje pokazuje da se količine nižu u krug sa stalnim korakom. A kad je korak stalan, zna se koje brojeve krug obilazi i bez obilaska. To je pravilo sa deliocem.</p>
          <p>Isti put vredi i drugde: prvo prost program koji daje tačne odgovore, pa posmatranje šta se u njima ponavlja, pa dokaz. Testovi ovde zato porede sva tri rešenja sa potpunim pregledom svih sudova do 14 litara.</p>`],
        ["Kad se zadatak malo promeni", `
          <ul><li><b>Traži se najmanji broj poteza:</b> pretraga u širinu. Delilac o tome ne govori ništa.</li>
          <li><b>Tri suda ili više:</b> i dalje važi deljivost, sada zajedničkim deliocem svih zapremina. Pretraga radi bez izmene ideje, ali broj stanja brzo raste.</li>
          <li><b>Voda mora da bude u jednom sudu:</b> uslov postaje da cilj nije veći od većeg suda, a deljivost ostaje.</li>
          <li><b>Vode ima ograničeno, pa se samo preliva:</b> ovo pravilo više ne važi, i potrebna je pretraga.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretraga u dubinu.</b> Ista stanja drugim redom. Ne daje najkraći niz poteza, a rekurzivno može da prepuni stack.</li>
          <li><b>Pretraga samo po ukupnoj količini</b>, sa koracima ± x i ± y. Stanja je upola manje, ali mora da se dokaže da sudovi to mogu da izvedu. Kad se to dokaže, jednosmerno presipanje je jednostavnije.</li>
          <li><b>Delilac oduzimanjem i pomeranjem.</b> Izmeren je uz ostala rešenja. Ideja je ista, a kod duži; opisan je na stranici ${concept("najveci-zajednicki-delilac", "Najveći zajednički delilac")}.</li>
          <li><b>Prošireni Euklidov algoritam</b>, koji uz delilac daje i brojeve p i q. Za odgovor „da“ ili „ne“ nisu potrebni. Kod je na stranici ${concept("bezuova-jednakost", "Bezuova jednakost")}.</li>
          <li><b>Tri načina da se nađe delilac</b> stoje jedan uz drugi, korak po korak, na stranici <a href="../../algorithms/euclid/index.html">Euclidean algorithm</a>.</li></ul>`],
      ],
    },
  });
})();
