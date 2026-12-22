// Palindrome Partitioning: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const S = 56, GAP = 18, TY = 44;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const q = (t) => `„${esc(t)}“`;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const podela = (k) => `${k} ${plural(k, "podela", "podele", "podela")}`;

  // ---------- zajedničko ----------
  const isPal = (t) => t === [...t].reverse().join("");
  /** Nezavisno od scena: sve podele, nabrojane od kraja ka početku. */
  const allParts = (s) => (s === "" ? [[]] : Array.from({ length: s.length }, (_, k) => k + 1).filter((j) => isPal(s.slice(0, j))).flatMap((j) => allParts(s.slice(j)).map((p) => [s.slice(0, j), ...p])));
  const fmt = (parts) => parts.join("|");
  /** Granice delova: [[l, r), ...] iz spiska delova. */
  const spans = (parts) => { let at = 0; return parts.map((p) => [at, (at += p.length)]); };

  const counter = (text) => mark.text("count", W / 2, 22, text, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const letters = (s, state) => [...s].map((c, i) => mark.cell("l" + i, left(i, s.length), TY, S, S, c, { sub: i, size: 22, state: state(i) }));
  /** Podvlaka ispod dela [l, r). */
  const under = (key, l, r, n, state, y = TY + S + 22) => mark.link(key, left(l, n) + 4, y, left(r - 1, n) + S - 4, y, { state });
  /** Rez između slova k − 1 i k. */
  const cut = (k, n, state) => mark.link("cut" + k, left(k, n) - GAP / 2, TY - 8, left(k, n) - GAP / 2, TY + S + 8, { state });
  /** Spisak nađenih podela, u pet kolona. */
  const GX = 24, GW = 136, GY = 176, GH = 28;
  const grid = (items, state, y = GY, cols = 5, x0 = GX, w = GW) => items.map((t, j) => mark.cell("g" + j, x0 + (j % cols) * (w + 8), y + Math.floor(j / cols) * (GH + 4), w, GH, t, { size: t.length > 14 ? 12 : 14, state: state(j) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 420,
    lead: "Dat je tekst <code>s</code>. Podeli ga na uzastopne delove tako da je <b>svaki</b> deo palindrom, i vrati <b>sve</b> takve podele, bilo kojim redom.",
    frames({ s }) {
      const n = s.length, all = allParts(s).map(fmt), f = [];
      f.push({ say: `Tekst ${q(s)} ima ${n} ${plural(n, "slovo", "slova", "slova")}, pa između njih ima ${n - 1} ${plural(n - 1, "razmak", "razmaka", "razmaka")}. Na svakom razmaku se može seći ili ne.` });
      if (n > 1) {
        let bad = null;
        for (let m = 0; m < 1 << (n - 1) && !bad; m++) { const ks = [...Array(n - 1).keys()].filter((k) => (m >> k) & 1).map((k) => k + 1), b = [0, ...ks, n], ps = b.slice(1).map((r, k) => s.slice(b[k], r)); if (ps.some((p) => !isPal(p)) && ps.length > 1) bad = { ks, b, ps }; }
        if (bad) f.push({ cuts: bad.ks, under: bad.b.slice(1).map((r, k) => [bad.b[k], r, isPal(bad.ps[k]) ? "found" : "compare"]), text: fmt(bad.ps), say: `Rezovi na mestima ${bad.ks.join(", ")} daju delove ${bad.ps.map(q).join(", ")}. ${q(bad.ps.find((p) => !isPal(p)))} nije palindrom, pa ova podela ne važi. Mora da važi za <b>svaki</b> deo.` });
      }
      f.push({ cuts: [...Array(n - 1).keys()].map((k) => k + 1), under: [...s].map((_, i) => [i, i + 1, "found"]), items: [all.at(-1)].filter(() => n > 1), text: fmt([...s]), say: "Podela na pojedinačna slova uvek važi: jedno slovo je palindrom. Zato odgovor nikad nije prazan." });
      f.push({ items: all, all: true, done: true, answer: allParts(s), say: `Ukupno ${podela(all.length)}. Vraćaju se svi delovi kao tekstovi, a ne mesta rezova. Za ${n} ${plural(n, "slovo", "slova", "slova")} podela može biti najviše 2<sup>${n - 1}</sup> = ${2 ** (n - 1)}, kad su sva slova ista; tada je i sam odgovor eksponencijalno dug.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`slova: ${n}`), ...letters(s, () => "idle")];
      (f.cuts || []).forEach((k) => m.push(cut(k, n, "active")));
      (f.under || []).forEach(([l, r, st], k) => m.push(under("u" + k, l, r, n, st)));
      if (f.items) m.push(label("lg", GX, GY - 12, f.all ? `sve podele: ${f.items.length}` : "podele"), ...grid(f.items, () => "found"));
      return [...m, ...formula(150, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Tekst treba iseći makazama tako da je svaki komad palindrom, a traži se spisak <b>svih</b> načina da se to uradi.</p>
        <pre>s = "aab"  ->  [["a","a","b"], ["aa","b"]]
s = "a"    ->  [["a"]]</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tekst ima od 1 do 16 slova</b>, samo mala engleska slova.</li>
        <li><b>Redosled podela je slobodan.</b> Redosled delova unutar podele nije: on je redosled u tekstu.</li></ul>`],
      ["Koliko podela ima", `
        <p>Svaki od n − 1 razmaka je rez ili nije, pa svih podela, i dobrih i loših, ima 2<sup>n − 1</sup>. Za 16 slova to je 32.768. Kad su sva slova ista, svaka je dobra, pa i odgovor ima 32.768 spiskova sa ukupno oko 278.000 tekstova. Nijedno rešenje ne može da bude brže od veličine odgovora; razlika je u tome koliko posla rade pored njega.</p>`],
      ["Gde se greši", `
        <ul><li><b>Samo najduži palindromi.</b> Traže se sve podele, a ne jedna.</li>
        <li><b>Čuvanje puta bez kopije.</b> Ako se u rezultat stavi isti vektor koji se posle menja, sve podele ispadnu iste.</li>
        <li><b>Zaboravljena podela na slova.</b> Ona uvek postoji.</li></ul>`],
      ["Četiri puta do odgovora", `
        <ol><li>isprobaj svih 2<sup>n − 1</sup> rasporeda rezova;</li>
        <li>vraćanje unazad: seci samo posle palindroma;</li>
        <li>isto, ali palindromi izračunati unapred u tabeli;</li>
        <li>podele svakog sufiksa, od kraja ka početku.</li></ol>`],
    ],
  };

  // ---------- 1. maske ----------
  const masks = {
    id: "maske", tab: "1. Maske rezova", name: "Maske rezova", file: "cut_masks", title: "Isprobaj svaki raspored rezova", height: 420, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(n)",
    lead: "Bit k u maski kaže da li se seče posle slova k. Svih 2ⁿ⁻¹ maski se redom pretvori u delove, a zadrže se one u kojima je svaki deo palindrom.",
    pro: "Bez rekurzije, i jednostavno se dokaže da ništa ne nedostaje", con: "Pregleda svaki raspored, i kad dobrih skoro nema",
    why: [["Prednost", "Jedna petlja po maski; kad su skoro sve podele dobre, ne gubi ništa."], ["Mana", "Za 16 različitih slova pregleda 32.768 maski da bi našao jednu podelu."]],
    frames({ s }) {
      const n = s.length, total = 2 ** (n - 1), f = [], items = [], first = tick();
      f.push({ items: [], mask: 0, hl: ["for mask in 0..1_u32 << (n - 1) {"], say: `Maski ima 2<sup>${n - 1}</sup> = ${total}. Bit k znači rez posle slova k.` });
      for (let m = 0; m < total; m++) {
        const ks = [...Array(n - 1).keys()].filter((k) => (m >> k) & 1).map((k) => k + 1), b = [0, ...ks, n], ps = b.slice(1).map((r, k) => s.slice(b[k], r)), badAt = ps.findIndex((p) => !isPal(p));
        const und = ps.map((p, k) => [b[k], b[k + 1], badAt < 0 ? "found" : k < badAt ? "seen" : k === badAt ? "compare" : "dim"]);
        if (badAt < 0) items.push(fmt(ps));
        f.push({ mask: m, cuts: ks, under: und, items: [...items], hit: badAt < 0, text: fmt(ps), hl: [badAt < 0 ? "result.push(parts);" : "let good = is_palindrome(start, end);"], say: badAt < 0 ? (first("ok") ? `Maska ${m}: svi delovi su palindromi, pa se podela dodaje. Tek sada se delovi kopiraju u nove tekstove.` : `Maska ${m}: dobra.`) : first("bad") ? `Maska ${m}: deo ${q(ps[badAt])} nije palindrom. ${code("all")} staje na prvom lošem delu, pa se ostali ni ne proveravaju.` : `Maska ${m}: ${q(ps[badAt])} nije palindrom.` });
      }
      f.push({ mask: total - 1, items, all: true, done: true, answer: allParts(s), hl: ["for mask in 0..1_u32 << (n - 1) {"], say: `Pregledano je ${total} ${plural(total, "maska", "maske", "maski")}, a dobrih je ${items.length}. ${items.length < total / 4 ? "Skoro sav posao je otišao na maske koje ne valjaju." : "Ovde je većina maski dobra, pa pregledanje svih nije veliki gubitak."}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`maska = ${f.mask.toString(2).padStart(Math.max(1, n - 1), "0")}`), ...letters(s, () => "idle")];
      (f.cuts || []).forEach((k) => m.push(cut(k, n, f.hit ? "found" : "active")));
      (f.under || []).forEach(([l, r, st], k) => m.push(under("u" + k, l, r, n, st)));
      m.push(label("lg", GX, GY - 12, `dobre podele: ${f.items.length}`), ...grid(f.items, (j) => (f.all || (f.hit && j === f.items.length - 1) ? "found" : "seen")));
      return [...m, ...formula(150, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Podela je potpuno određena skupom razmaka na kojima se seče. Takvih skupova ima 2<sup>n − 1</sup>, i svaki je jedan broj od 0 do 2<sup>n − 1</sup> − 1, zapisan kao ${concept("bitmaska", "bitmaska")}. Petlja ih prođe sve, a ${concept("palindrom", "palindromi")} se proveravaju za svaki deo.</p>`],
      ["Zašto je tačno", `
        <p>Svaka podela ima tačno jednu masku, pa nijedna ne nedostaje i nijedna se ne ponavlja. Zadržavaju se tačno one u kojima prolaze svi delovi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>).</b> Za svaku masku se najviše n puta poredi po slovo. Za 16 slova to je 32.768 maski, kakav god bio tekst.</p>
        <p><b>Memorija, O(n)</b> pored rezultata: spisak krajeva delova.</p>`],
      ["Kada je dobro", `
        <p>Kad su skoro sve podele dobre, kao kod istih slova, i ostala rešenja moraju da ih sve naprave, pa gruba sila ne gubi mnogo. Kad je tekst nasumičan, dobra je obično samo podela na slova, a pregleda se svih 32.768 maski. Tu je na 16 slova oko hiljadu puta sporija.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1_u32 &lt;&lt; (n - 1)</code>: za n = 1 to je 1, pa je jedina maska 0, i ceo tekst je jedan deo.</li>
        <li>${code("all")} sa zatvaranjem koje menja <code>start</code> čita delove redom i staje na prvom lošem.</li>
        <li>Tekstovi se prave tek kad je cela podela dobra, da se ne bi kopiralo uzalud.</li></ul>`],
    ],
  };

  // ---------- zajedničko za vraćanje unazad ----------
  const SHOWN = 34;
  /** Koraci pretrage: provera dela [start, end) ili zapis gotove podele. */
  const walk = (s, ok) => {
    const n = s.length, ev = [], items = [];
    const go = (start, path) => {
      if (start === n) { items.push(fmt(path.map(([l, r]) => s.slice(l, r)))); ev.push({ path: [...path], push: true, items: [...items] }); return; }
      for (let end = start + 1; end <= n; end++) {
        const good = ok(start, end); ev.push({ path: [...path], start, end, good, items: [...items] });
        if (good) go(end, [...path, [start, end]]);
      }
    };
    go(0, []);
    return ev;
  };
  const cap = (ev) => (ev.length > SHOWN + 6 ? [...ev.slice(0, SHOWN), { skip: ev.length - SHOWN - 2, path: [], items: ev[ev.length - 2].items }, ...ev.slice(-2)] : ev);
  const drawWalk = (f, s, m) => {
    const n = s.length;
    f.path.forEach(([l, r], k) => m.push(under("u" + k, l, r, n, f.push ? "found" : "seen"), ...(l ? [cut(l, n, f.push ? "found" : "seen")] : [])));
    if (f.end != null) m.push(under("try", f.start, f.end, n, f.good ? "active" : "compare", TY + S + 40));
    return m;
  };

  // ---------- 2. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "2. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", best: true, technique: ["Backtracking"], title: "Seci samo posle palindroma", height: 420, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(n)",
    lead: "Sa početka ostatka se probaju delovi sve dužine. Kad je deo palindrom, odseče se, a ostatak se deli na isti način. Kad ostatka nema, put je jedna podela.",
    pro: "Ne ulazi u ostatak posle dela koji nije palindrom", con: "Isti ostatak deli iznova, kad god se do njega stigne drugim putem",
    why: [["Zašto je izabrano", "Najbrže ili u okviru nekoliko procenata od najbržeg na svakom merenom ulazu, uz najmanje memorije."], ["Ključ", "Put se drži kao pozajmljeni isečci, a kopira se tek kad je podela gotova."]],
    frames({ s }) {
      const n = s.length, ev = walk(s, (l, r) => isPal(s.slice(l, r))), f = [], first = tick();
      f.push({ path: [], items: [], hl: ["split(&s, 0, &mut Vec::with_capacity(s.len()), &mut out);"], say: "Pretraga kreće od mesta 0, sa praznim putem." });
      for (const e of cap(ev)) {
        if (e.skip) { f.push({ ...e, hl: ["for end in start + 1..=s.len() {"], say: `Dalje se sve odvija isto. Preskočeno je ${e.skip} koraka.` }); continue; }
        const part = e.end != null ? s.slice(e.start, e.end) : "";
        if (e.push) f.push({ ...e, hl: ["out.push(path.iter().map(|part| part.to_string()).collect());"], say: first("push") ? `Ostatka više nema, pa je put jedna podela: ${q(e.items.at(-1))}. Tek sada se delovi kopiraju u nove tekstove; do tada su bili samo isečci originala.` : `Podela ${q(e.items.at(-1))} je gotova.` });
        else if (e.good) f.push({ ...e, hl: ["path.push(&s[start..end]);"], say: first("good") ? `${q(part)} je palindrom, pa se odseče i stavi na put. Ostatak od mesta ${e.end} se deli istim postupkom.` : e.path.length && first("again") ? `${q(part)} od mesta ${e.start}: palindrom, ide na put. Ostatak od ${e.end} se deli iz početka, iako je možda već podeljen ranije.` : `${q(part)}: palindrom.` });
        else f.push({ ...e, hl: ["if is_palindrome(&s.as_bytes()[start..end]) {"], say: first("bad") ? `${q(part)} nije palindrom. Ostatak posle njega se ni ne gleda: to je ${concept("odsecanje", "odsecanje")}, i zbog njega je ovo brže od maski.` : `${q(part)}: nije palindrom.` });
      }
      const items = ev.at(-1).items;
      f.push({ path: [], items, all: true, done: true, answer: allParts(s), hl: ["split(s, end, path, out);"], say: `Sve grane su pregledane. Nađeno je ${podela(items.length)}, a provera palindroma je bilo ${ev.filter((e) => e.end != null).length}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`na putu: ${f.path.length}`), ...letters(s, (i) => (f.end != null && i >= f.start && i < f.end ? (f.good ? "active" : "compare") : f.path.some(([l, r]) => i >= l && i < r) ? (f.push ? "found" : "seen") : "idle"))];
      drawWalk(f, s, m);
      m.push(label("lg", GX, GY - 12, `podele: ${f.items.length}`), ...grid(f.items, (j) => (f.all || (f.push && j === f.items.length - 1) ? "found" : "seen")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prvi deo podele počinje na mestu 0 i može da bude dug 1, 2, ..., n slova. Za svaki koji je palindrom, ostatak teksta je isti zadatak, samo kraći. To je ${concept("vracanje-unazad", "vraćanje unazad")}: put se gradi deo po deo, a posle svakog pokušaja se poslednji deo skine i proba sledeći.</p>`],
      ["Zašto je tačno", `
        <p>Svaka dobra podela ima prvi deo, palindrom, i ostatak koji je dobra podela ostatka teksta. Pretraga proba svaki prvi deo i, za svaki, nalazi sve podele ostatka. Zato nalazi svaku dobru podelu tačno jednom, a lošu nikad, jer nijedan deo na putu nije stavljen bez provere.</p>`],
      ["Odsecanje", `
        <p>Kad deo nije palindrom, sve podele koje počinju njim otpadaju odjednom, i ne pregleda se nijedna. Za nasumičan tekst od 16 slova je to skoro sve: od 32.768 rasporeda rezova pretraga obiđe samo malo više od podele na slova. Maske taj posao rade uzalud.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>)</b> u najgorem slučaju, kad su sva slova ista i dobra je svaka podela. Tada je i odgovor toliki, pa bolje ne može.</p>
        <p><b>Memorija, O(n)</b> pored rezultata: put i dubina rekurzije, najviše n.</p>`],
      ["Zašto put drži isečke", `
        <p>Prva verzija je stavljala <code>String</code> na put i na kraju kopirala ceo put. Svaki deo se tako pravio dvaput. Sa <code>Vec&lt;&amp;str&gt;</code> se odsecanje svodi na dva broja, a tekst se pravi jednom, kad je podela gotova. U probnom merenju je to ubrzalo rešenje za oko trećinu na nasumičnom tekstu i za petinu na istim slovima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Životni vek <code>'a</code> kaže da isečci na putu žive koliko i tekst <code>s</code>. Vidi ${concept("zivotni-vek", "Životni vek")}.</li>
        <li><code>part.iter().eq(part.iter().rev())</code> poredi deo sa obrnutim sobom bez pravljenja kopije.</li>
        <li>Pomoćne funkcije su unutar glavne, da bi kod mogao da se zalepi na LeetCode.</li></ul>`],
    ],
  };

  // ---------- 3. tabela palindroma ----------
  const MX = 24, MS = 26, MY = 178;
  const table = {
    id: "tabela", tab: "3. Tabela palindroma", name: "Tabela palindroma", file: "palindrome_table", title: "Prvo svi palindromi, pa pretraga", height: 470, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(n²)",
    lead: "Da li je deo od i do j palindrom zna se iz krajeva i unutrašnjeg dela. Tabela se popuni jednom, za O(n²), a pretraga onda svaku proveru zameni čitanjem jednog polja.",
    pro: "Svaka provera palindroma je jedno čitanje", con: "Tabela košta n² i kad pretraga koristi samo mali deo",
    why: [["Prednost", "Na tekstu sa mnogo palindroma je često najbrže, za do oko 3 %."], ["Mana", "Na nasumičnom tekstu provere su ionako kratke, pa tabela samo košta."]],
    frames({ s }) {
      const n = s.length, pal = Array.from({ length: n }, () => Array(n).fill(null)), f = [], first = tick();
      const snap = (o) => f.push({ pal: pal.map((r) => [...r]), path: [], items: [], ...o });
      snap({ hl: ["let mut pal = vec![false; n * n];"], say: `Tabela ima ${n} × ${n} polja; koristi se samo gornja polovina, gde je j ≥ i. Red i je početak dela, kolona j kraj.` });
      for (let i = n - 1; i >= 0; i--) {
        const fresh = [];
        for (let j = i; j < n; j++) { pal[i][j] = s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1]); if (pal[i][j] && j > i) fresh.push(s.slice(i, j + 1)); }
        snap({ row: i, hl: ["let inside = j - i < 2 || pal[(i + 1) * n + j - 1];"], say: i === n - 1 ? `Redovi se pune odozdo, jer red i čita red i + 1. Poslednji red ima samo jedno polje, slovo ${q(s[i])}, i ono je palindrom.` : first("row") ? `Red ${i}: deo od ${i} do j je palindrom ako je ${q(s[i])} jednako slovu j, a unutrašnji deo, polje dijagonalno dole levo, je palindrom. ${fresh.length ? `Novi duži palindromi: ${fresh.map(q).join(", ")}.` : "Dužih palindroma ovde nema."}` : `Red ${i}${fresh.length ? `: ${fresh.map(q).join(", ")}` : ": samo slovo"}.` });
      }
      const ev = walk(s, (l, r) => pal[l][r - 1]).filter((e) => e.good || e.push);
      for (const e of cap(ev)) {
        if (e.skip) { snap({ ...e, hl: ["for end in start..n {"], say: `Preskočeno je još ${e.skip} koraka.` }); continue; }
        if (e.push) snap({ ...e, hl: ["out.push(path.iter().map(|part| part.to_string()).collect());"], say: `Podela ${q(e.items.at(-1))}.` });
        else snap({ ...e, read: [e.start, e.end - 1], hl: ["if pal[start * n + end] {"], say: first("read") ? `Pretraga je ista kao u prethodnom rešenju, ali umesto poređenja slova čita polje (${e.start}, ${e.end - 1}). Prikazani su samo pogoci; promašaji su isto po jedno čitanje.` : `Polje (${e.start}, ${e.end - 1}): ${q(s.slice(e.start, e.end))}.` });
      }
      const items = ev.at(-1).items;
      snap({ items, all: true, done: true, answer: allParts(s), hl: ["split(&s, &pal, 0, &mut Vec::with_capacity(n), &mut out);"], say: `Nađeno je ${podela(items.length)}. Tabela je izračunata jednom, za ${(n * (n + 1)) / 2} ${plural((n * (n + 1)) / 2, "polje", "polja", "polja")}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.row != null ? `red tabele: ${f.row}` : `podele: ${f.items.length}`), ...letters(s, (i) => (f.end != null && i >= f.start && i < f.end ? "active" : f.path.some(([l, r]) => i >= l && i < r) ? (f.push ? "found" : "seen") : "idle"))];
      drawWalk(f, s, m);
      m.push(label("lt", MX, MY - 12, "pal[i][j]"));
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const v = f.pal[i][j], reading = f.read && f.read[0] === i && f.read[1] === j;
        m.push(mark.cell(`t${i}-${j}`, MX + j * (MS + 2), MY + i * (MS + 2), MS, MS, j < i ? "" : v == null ? "" : v ? "da" : "", { size: 11, state: j < i ? "ghost" : reading ? "active" : f.row === i ? (v ? "found" : "compare") : v ? "seen" : "idle" }));
      }
      const gx = MX + n * (MS + 2) + 20, gw = 104, cols = Math.max(1, Math.floor((W - gx) / (gw + 8)));
      m.push(label("lg", gx, GY - 12, `podele: ${f.items.length}`), ...grid(f.items, (j) => (f.all || (f.push && j === f.items.length - 1) ? "found" : "seen"), GY, cols, gx, gw));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Deo od i do j je palindrom tačno kad su mu krajevi jednaki, a deo bez krajeva je palindrom, ili ima najviše jedno slovo. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}: polje (i, j) se računa iz polja (i + 1, j − 1). Kad se cela tabela izračuna, pretraga je ista kao u prethodnom rešenju, samo bez poređenja slova.</p>`],
      ["Redosled popunjavanja", `
        <p>Polje (i, j) čita red i + 1, pa se redovi popunjavaju odozdo naviše. Unutar reda redosled nije bitan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>)</b>, kao i ranije: tabela košta n² / 2 koraka, a ostatak je pretraga.</p>
        <p><b>Memorija, O(n²)</b> za tabelu. Za 16 slova to je 256 bajtova, pa ovde ne smeta.</p>`],
      ["Zašto ne pobeđuje ubedljivo", `
        <p>Provera palindroma u prethodnom rešenju je kratka: obično se zaustavi već na prvom paru slova. Tabela je štedi, ali mora da se napravi i za delove koje pretraga nikad ne pita. Na tekstu sa mnogo palindroma je u merenju često brža, za do oko 3 %, a na nasumičnom sporija za desetak procenata.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela je jedan <code>Vec&lt;bool&gt;</code> dužine n · n, a polje (i, j) je na mestu <code>i * n + j</code>. Jedno zauzimanje memorije umesto n.</li>
        <li><code>j - i &lt; 2</code> se proverava pre čitanja tabele, pa se za i = n − 1 nikad ne čita red n, koji ne postoji.</li></ul>`],
    ],
  };

  // ---------- 4. podele sufiksa ----------
  const memo = {
    id: "sufiksi", tab: "4. Podele sufiksa", name: "Podele sufiksa", file: "suffix_memo", title: "Od kraja ka početku, sve podele svakog sufiksa", height: 420, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(n · 2ⁿ)",
    lead: "Podele sufiksa od mesta i nastaju kad se ispred svake podele sufiksa od mesta j stavi palindrom [i, j). Sufiksi se rešavaju od najkraćeg, pa je svaki potreban odgovor već gotov.",
    pro: "Svaki sufiks se deli jednom, bez rekurzije", con: "Čuva podele svih sufiksa i kopira ih, pa troši najviše memorije",
    why: [["Prednost", "Nijedan ostatak se ne deli dvaput."], ["Mana", "Upamćene podele se ne mogu deliti, nego se kopiraju, pa je višestruko sporije od pretrage."]],
    frames({ s }) {
      const n = s.length, ways = Array.from({ length: n + 1 }, () => []), f = [], first = tick();
      ways[n] = [[]];
      f.push({ i: n, ways: ways.map((w) => w.length), items: [], hl: ["ways[n].push(Vec::new());"], say: `Prazan sufiks, od mesta ${n}, ima tačno jednu podelu: praznu. Od nje počinje sve.` });
      for (let i = n - 1; i >= 0; i--) {
        const here = [], from = [];
        for (let j = i + 1; j <= n; j++) if (isPal(s.slice(i, j))) { from.push(j); for (const r of ways[j]) here.push([s.slice(i, j), ...r]); }
        ways[i] = here;
        f.push({ i, from, ways: ways.map((w) => w.length), items: here.map(fmt), hl: ["for rest in &ways[j] {"], say: first("i") ? `Sufiks ${q(s.slice(i))}. Palindromi koji počinju na ${i} završavaju se pre mesta ${from.join(", ")}. Ispred svake podele tih sufiksa stavi se taj palindrom: ${podela(here.length)}.` : `Sufiks ${q(s.slice(i))}: ${from.length === 1 ? "samo slovo" : `palindromi do mesta ${from.join(", ")}`}; ${podela(here.length)}.` });
      }
      const stored = ways.reduce((a, w) => a + w.length, 0);
      f.push({ i: 0, ways: ways.map((w) => w.length), items: ways[0].map(fmt), all: true, done: true, answer: ways[0], hl: ["std::mem::take(&mut ways[0])"], say: `Odgovor je spisak za mesto 0: ${podela(ways[0].length)}. Usput je bilo upamćeno ${stored} ${plural(stored, "podela", "podele", "podela")}, svih sufiksa, i svaka je kopirana iz kraće.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [label("count", 24, 22, `sufiks od mesta ${f.i}`), ...letters(s, (i) => (i >= f.i ? (f.done ? "found" : "active") : "idle"))];
      (f.from || []).forEach((j, k) => m.push(under("u" + k, f.i, j, n, j === n ? "found" : "seen", TY + S + 26 + k * 8)));
      f.ways.forEach((w, i) => i < n && m.push(mark.text("w" + i, left(i, n) + S / 2, TY - 10, `${w}`, { anchor: "middle", size: 13, cls: i === f.i ? "strong" : "label" })));
      m.push(label("lg", GX, GY - 12, `podele sufiksa: ${f.items.length}`), ...grid(f.items, () => (f.done ? "found" : "seen")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pretraga deli isti ostatak teksta svaki put kad do njega stigne. Ovde se svaki sufiks deli jednom, a odgovor se pamti: to je ${concept("memoizacija", "memoizacija")}, samo popunjena od kraja, bez rekurzije. Broj iznad svakog slova je koliko podela ima sufiks od tog mesta.</p>`],
      ["Zašto je tačno", `
        <p>Svaka podela sufiksa od i počinje palindromom [i, j), a ostatak je podela sufiksa od j. Kad se i obrađuje, svi sufiksi od j &gt; i su već gotovi. Spajanjem se dobija svaka podela tačno jednom.</p>`],
      ["Gde se plaća", `
        <p>Upamćene podele se ne mogu deliti između sufiksa, jer je <code>Vec&lt;String&gt;</code> vlasnik svojih tekstova. Svaka nova podela kopira celu kraću. Zato rešenje pravi skoro dvaput više tekstova nego što ih odgovor ima, i čuva podele svih sufiksa do kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>).</b> Kad su sva slova ista, sufiks od i ima 2<sup>n − i − 1</sup> podela, a zbir za sve sufikse je oko 2<sup>n</sup>.</p>
        <p><b>Memorija, O(n · 2<sup>n</sup>)</b>, dvaput više od samog odgovora.</p>`],
      ["Kada bi vredelo", `
        <p>Kad bi se tražio samo <b>broj</b> podela, pamtio bi se po jedan broj po sufiksu, i ovo bi bilo O(n²) rešenje bez ikakvog nabrajanja. Isto važi kad se traži najmanji broj rezova: to je zadatak <a href="../leetcode_0132_palindrome_partitioning_2/index.html">Palindrome Partitioning II</a>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("mem::take(&amp;mut ways[0])")} izvadi gotov spisak bez kopiranja i ostavi prazan na njegovom mestu. Vidi ${concept("mem-take", "mem::take")}.</li>
        <li><code>rest.iter().cloned()</code> kopira svaki tekst ostatka; to je cena o kojoj je reč gore.</li></ul>`],
    ],
  };

  LC.start({
    number: 131, title: "Palindrome Partitioning", difficulty: "Srednje", url: "https://leetcode.com/problems/palindrome-partitioning/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: deljenje teksta na palindrome se u stvarnim programima ne traži",
      summary: "Nabroj sve podele teksta na delove koji su palindromi.",
      topics: ["Palindrome", "Strings"],
      techniques: ["Bitmask", "Dynamic programming", "Memoization", "Pruning", "Backtracking"],
      structures: ["Matrix", "String", "Vec"],
      rust: ["any and all", "mem::take", "Lifetimes"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 12 }],
      presets: [
        { label: "Isti ostatak više puta", values: { s: "aabaa" } },
        { label: "LeetCode 1", values: { s: "aab" } },
        { label: "LeetCode 2: jedno slovo", values: { s: "a" } },
        { label: "Sva slova ista", values: { s: "aaaa" } },
        { label: "Bez dužih palindroma", values: { s: "abcd" } },
        { label: "Ceo tekst je palindrom", values: { s: "abba" } },
      ],
      parse(v) {
        const s = v.s.trim();
        if (!/^[a-z]+$/.test(s)) throw new Error("s: dozvoljena su samo mala engleska slova, bar jedno.");
        if (s.length > 6) throw new Error("s: za prikaz treba najviše 6 slova.");
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 6), k = 1 + Math.floor(rnd() * 3);
        return { s: Array.from({ length: n }, () => "abc"[Math.floor(rnd() * k)]).join("") };
      },
      valid: ({ s }, ans) => { const want = allParts(s).map(fmt).sort(), got = ans.map(fmt).sort(); return want.length === got.length && want.every((t, k) => t === got[k]); },
    },
    scenes: [task, masks, back, table, memo],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["letters", "nasumična od 26 slova"], ["two", "nasumična od 2 slova"], ["same", "sva slova ista"]],
      race: [4, 8, 12, 16],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje u svom procesu. Meri se i pravljenje odgovora, a ne njegovo oslobađanje. Zadatak dozvoljava do 16 slova.",
      verdictTitle: "Izabrano: vraćanje unazad",
      verdict(bench, num) {
        const at = (l, n = 16) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 100) / 100 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10), pct = (a, b) => num(Math.round(Math.abs(a / b - 1) * 100));
        const L = at("letters"), T = at("two"), Sm = at("same");
        const tableBetter = (r) => r.palindrome_table < r.backtracking;
        return `<p>Sva četiri rešenja imaju istu složenost u najgorem slučaju, jer je toliki i sam odgovor. Odlučuje merenje, a vraćanje unazad je na svakom rasporedu prvo ili u okviru nekoliko procenata od prvog, i troši najmanje memorije. Za 16 istih slova, najveći odgovor, traje ${us(Sm.backtracking)} µs.</p>
        <ul><li><b>Zašto ne tabela palindroma:</b> na 16 nasumičnih slova je ${pct(L.palindrome_table, L.backtracking)} % sporija (${us(L.palindrome_table)} prema ${us(L.backtracking)} µs), jer pravi tabelu koju pretraga skoro ne koristi.</li>
        <li><b>Gde izabrano gubi:</b> ${tableBetter(T) || tableBetter(Sm) ? `na tekstu sa mnogo palindroma tabela je ispred za ${tableBetter(Sm) ? `${pct(Sm.backtracking, Sm.palindrome_table)} % kod istih slova` : ""}${tableBetter(Sm) && tableBetter(T) ? " i " : ""}${tableBetter(T) ? `${pct(T.backtracking, T.palindrome_table)} % kod dva slova` : ""}. To je u granicama šuma merenja, a cena je n² memorije.` : "nigde u merenju na 16 slova."}</li>
        <li><b>Zašto ne maske:</b> na 16 nasumičnih slova pregledaju 32.768 rasporeda da nađu jednu podelu: ${x(L.cut_masks / L.backtracking)} puta sporije. Na istim slovima je ${Sm.cut_masks > Sm.backtracking ? `sporije za ${pct(Sm.cut_masks, Sm.backtracking)} %` : "isto brzo"}, jer tamo nema šta da se odseče.</li>
        <li><b>Zašto ne podele sufiksa:</b> kopiraju svaku kraću podelu, pa su na 16 istih slova ${x(Sm.suffix_memo / Sm.backtracking)} puta sporije i drže sve podele svih sufiksa.</li></ul>`;
      },
      article: [
        ["Kad je odgovor eksponencijalan", `
          <p>Kod istih slova svako rešenje mora da napravi 32.768 spiskova, pa se linije na grafikonu skoro poklope. Razlike tada dolaze samo iz toga koliko se teksta kopira. Zato je najveće ubrzanje vraćanja unazad došlo kad je put prestao da drži kopije, a ne od pametnije pretrage.</p>`],
        ["Kad je odgovor mali", `
          <p>Na nasumičnom tekstu postoji skoro samo podela na slova. Tada odlučuje koliko se posla radi oko odgovora. Maske ne znaju unapred koja je podela dobra i pregledaju sve. Vraćanje unazad odbaci svaku granu čim prvi deo nije palindrom, pa radi skoro linearno. Izaberi raspored „nasumična od 26 slova“: linija maski se penje strmo, a ostale su skoro ravne.</p>`],
        ["Tabela ili provera na licu mesta", `
          <p>Tabela palindroma je klasičan savet za ovaj zadatak. U merenju nije donela ništa merljivo: provera para slova se obično prekine na prvom poređenju, pa je skoro jednako jeftina kao čitanje tabele. Tabela vredi tek kad su palindromi dugi i provere se mnogo puta ponavljaju, a ovde su tekstovi kratki.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela napravljena širenjem iz centra.</b> Ista tabela, drugim redom popunjavanja.</li>
          <li><b>Vraćanje unazad sa pamćenjem po sufiksu, ali rekurzivno.</b> To je četvrto rešenje, popunjeno odozgo.</li>
          <li><b>Pretraga u širinu po putevima.</b> Pravi iste podele, ali drži sve nedovršene puteve u redu, pa troši više memorije bez ikakve dobiti.</li></ul>`],
      ],
    },
  });
})();
