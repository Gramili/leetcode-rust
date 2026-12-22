// Different Ways to Add Parentheses: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const show = (v) => String(v).replace("-", "−");
  const list = (a) => a.map((x) => show(x.v)).join(", ");
  const waysText = (n) => `${n} ${plural(n, "način", "načina", "načina")}`;
  const valuesText = (n) => `${n} ${plural(n, "vrednost", "vrednosti", "vrednosti")}`;
  const MAX_N = 4;

  // ---------- račun ----------
  const apply = (sign, a, b) => (sign === "+" ? (a + b) | 0 : sign === "-" ? (a - b) | 0 : Math.imul(a, b));
  const wrap = (s) => (/^\d+$/.test(s) ? s : `(${s})`);
  /** Jedan način: vrednost i zapis sa zagradama. */
  const join = (sign, a, b) => ({ v: apply(sign, a.v, b.v), s: `${wrap(a.s)}${sign}${wrap(b.s)}` });
  const pairs = (sign, L, R) => L.flatMap((a) => R.map((b) => join(sign, a, b)));
  /** Svi načini za brojeve od lo do hi (hi ne ulazi), redom kojim ih daje rešenje. */
  const values = (e, lo, hi) => (hi - lo === 1 ? [{ v: e.nums[lo], s: String(e.nums[lo]) }] : range(lo + 1, hi).flatMap((cut) => pairs(e.signs[cut - 1], values(e, lo, cut), values(e, cut, hi))));
  const part = (e, lo, hi) => range(lo, hi).map((i) => (i > lo ? e.signs[i - 1] : "") + e.nums[i]).join("");
  /** 1, 1, 2, 5: broj načina za 1, 2, 3 i 4 broja. */
  const WAYS = [0, 1, 1, 2, 5];
  const answerOf = (e) => values(e, 0, e.nums.length).map((x) => x.v);
  const repeated = (a) => a.length !== new Set(a.map((x) => x.v)).size;

  // ---------- crtanje ----------
  const C = W / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t, o = {}) => label(key, C, y, t, { anchor: "middle", ...o });
  /** Ceo izraz: brojevi i znaci. `look(i, isSign)` daje stanje; i je redni broj broja ili znaka. */
  function tokens(e, y, look) {
    const n = 2 * e.nums.length - 1, x0 = C - (n * 54 - 10) / 2;
    return range(0, n).map((t) => { const s = t % 2, i = (t - s) / 2; return mark.cell((s ? "s" : "d") + i, x0 + t * 54 + (s ? 6 : 0), y, s ? 32 : 44, 40, s ? e.signs[i] : e.nums[i], { size: 18, round: !!s, state: look(i, !!s) }); });
  }
  /** Red vrednosti; ispod svake je zapis koji je daje. */
  const RW = 136, RS = 146;
  function row(key, y, items, state, { x = C - (items.length * RS - 10) / 2, sub = (r) => r.s } = {}) {
    return items.map((r, i) => mark.cell(key + i, x + i * RS, y, RW, 34, show(r.v), { size: 16, state: typeof state === "function" ? state(i) : state, sub: sub(r) }));
  }
  /** Stanja izraza podeljenog znakom ispred broja `cut`, unutar dela lo..hi. */
  const splitLook = (lo, hi, cut) => (i, isSign) => {
    const at = isSign ? i + 1 : i;
    if (i < lo || (isSign ? i + 1 >= hi : i >= hi)) return "ghost";
    if (cut == null) return "idle";
    if (isSign && at === cut) return "found";
    return at < cut ? "active" : "compare";
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koji znak se računa poslednji?", height: 280,
    lead: "Dat je izraz sa brojevima i znacima <b>+</b>, <b>-</b> i <b>*</b>. Zagrade smeju da se postave na bilo koji način. Vrati vrednosti za <b>sve</b> načine, bilo kojim redom.",
    frames(e) {
      const n = e.nums.length, all = values(e, 0, n), f = [];
      f.push({ say: n === 1 ? "Izraz je samo jedan broj, pa nema šta da se grupiše." : `Izraz ima ${n} ${plural(n, "broj", "broja", "brojeva")} i ${n - 1} ${plural(n - 1, "znak", "znaka", "znakova")}. Uobičajena prednost množenja ovde ne važi: o redosledu odlučuju samo zagrade.` });
      for (const cut of range(1, n)) {
        const L = values(e, 0, cut), R = values(e, cut, n), sign = e.signs[cut - 1], first = cut === 1;
        f.push({ cut, made: pairs(sign, L, R), say: `${first ? "Ma kako stajale zagrade, tačno jedan znak se računa <b>poslednji</b>. Neka je to prvi" : `Neka je poslednji ${cut}. znak`}, ${code(sign)}. Levo ostaje ${code(part(e, 0, cut))}, a desno ${code(part(e, cut, n))}. ${first ? "Ta dva dela ne utiču jedan na drugi, pa" : "Opet"} ide svaki levi način sa svakim desnim: ${L.length} · ${R.length} = ${L.length * R.length}.` });
      }
      f.push({ done: true, answer: answerOf(e), say: n === 1 ? `Odgovor je <b>[${show(e.nums[0])}]</b>.` : `Ukupno ${waysText(all.length)}: <b>[${list(all)}]</b>. ${repeated(all) ? "Neka vrednost se ponavlja, i <b>ostaje</b> toliko puta, jer do nje vode različite zagrade." : "Zadatak traži vrednost za svaki način, i kad bi neka bila ista."}` });
      return f;
    },
    draw(f, e) {
      const n = e.nums.length, m = [middle("t", 34, "izraz"), ...tokens(e, 46, f.cut ? splitLook(0, n, f.cut) : () => (f.done ? "seen" : "idle"))];
      if (f.cut) m.push(middle("l", 136, "levo, poslednji znak, desno"), middle("k", 170, `načini sa tim znakom na kraju: ${f.made.length}`), ...row("m" + f.cut + "_", 186, f.made, "active"));
      if (f.done) m.push(middle("k", 170, `svi načini: ${WAYS[n]}`), ...row("r", 186, values(e, 0, n), "found"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("2-1-1")} odgovor je ${code("[0, 2]")}: (2-1)-1 je 0, a 2-(1-1) je 2. Za ${code("2*3-4*5")} je pet načina, i odgovor je ${code("[-34, -14, -10, -10, 10]")}. Redosled u nizu nije bitan.</p>`],
      ["Ključno zapažanje", `
        <p>„Svi načini da se stave zagrade“ zvuči kao pitanje o zagradama, ali je lakše kao pitanje o redosledu računanja. U svakom potpuno zagrađenom izrazu postoji tačno jedan znak koji se računa poslednji. On izraz preseče na levi i desni deo. Svaki deo je opet isti zadatak, samo kraći.</p>
        <p>Izbor poslednjeg znaka je zato podela bez preklapanja: dva načina sa različitim poslednjim znakom su sigurno različita, a svaki način ima neki poslednji znak.</p>`],
      ["Koliko načina ima", `
        <p>Za 1, 2, 3, 4, 5 brojeva: 1, 1, 2, 5, 14. To su ${concept("katalanovi-brojevi", "Katalanovi brojevi")}. Isti niz broji stabla pretrage u zadatku ${problem("0095_unique_bst_2", "Unique Binary Search Trees II")}, i to nije slučajno: znak koji se računa poslednji je koren, a levi i desni deo su podstabla.</p>`],
      ["Ograničenja", `
        <ul><li>Izraz ima od 1 do 20 znakova, a brojevi su od 0 do 99. U 20 znakova staje najviše <b>10 brojeva</b>, a tada načina ima 4862.</li>
        <li>Broj nikad nema svoj minus ispred. Zato je svaki ${code("-")} oduzimanje.</li>
        <li>Svaki odgovor staje u 32 bita.</li></ul>
        <p>Na ovoj stranici se crta do ${MAX_N} broja, jer 14 načina više ne staje pregledno. Rešenja rade za svaku dužinu.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Jednake vrednosti ostaju.</b> U primeru ${code("2*3-4*5")} se −10 javlja dvaput. Skup bi jedno izbacio.</li>
        <li><b>Brojevi od dve cifre.</b> Rešenje koje svaki znak teksta uzima kao broj padne na ${code("11")}.</li>
        <li><b>Međurezultat može da ne stane</b>, iako odgovor staje. U ${code("0*99*99*99*99*99")} se jednim od načina prvo računa 99<sup>5</sup>, oko 9,5 milijardi, a na kraju je sve nula. Zato rešenja koriste ${concept("wrapping-add", "<code>wrapping_mul</code>")} i slične metode: one zadržavaju ostatak pri deljenju sa 2<sup>32</sup>, a kod sabiranja, oduzimanja i množenja je ostatak na kraju tačan. Obično množenje bi u razvojnoj verziji prekinulo program.</li></ul>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  /** Koliko puta se u rekurziji traži koji deo; ključ je "lo,hi". */
  function asked(n) { const m = new Map(), go = (a, b) => { m.set(`${a},${b}`, (m.get(`${a},${b}`) ?? 0) + 1); for (const c of range(a + 1, b)) { go(a, c); go(c, b); } }; go(0, n); return m; }
  const recursion = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "split_recursion", technique: ["Divide and conquer", "Recursion"], title: "Svaki znak redom bude poslednji", height: 390,
    time: "O(Cₙ)", space: "O(Cₙ)",
    lead: "Funkcija vraća sve vrednosti zadatog teksta. Za svaki znak pozove samu sebe za tekst levo i tekst desno od njega, pa spoji svaki par.",
    pro: "Najkraći kod, i radi pravo nad tekstom", con: "Iste delove računa iznova: za 10 brojeva ima 19.683 poziva, a različitih delova je 55",
    why: [["Prednost", "Za dva broja je i najbrže, jer ne priprema ništa."], ["Mana", "Svaki poziv pravi svoj spisak, a većina poziva traži nešto što je već izračunato."]],
    frames(e) {
      const n = e.nums.length, f = [], LEFT = "let lefts = values(&text[..i]);", RIGHT = "let rights = values(&text[i + 1..]);", PUSH = "all.push(match sign {", LEAF = "all.push(text.parse().unwrap());";
      if (n === 1) {
        f.push({ lo: 0, hi: 1, depth: 0, all: [], hl: ["values(&expression)"], say: `Poziv dobija ceo tekst, ${code(part(e, 0, 1))}. U njemu nema nijednog znaka, pa petlja ne nađe nijednu podelu.` });
        f.push({ lo: 0, hi: 1, depth: 0, all: values(e, 0, 1), done: true, answer: answerOf(e), hl: [LEAF], say: `Spisak je ostao prazan, a to znači da je tekst jedan broj. On je i jedina vrednost: <b>[${show(e.nums[0])}]</b>.` });
        return f;
      }
      const go = (lo, hi, depth) => {
        const all = [], text = code(part(e, lo, hi));
        f.push({ lo, hi, depth, all: [], hl: depth ? [RIGHT] : ["values(&expression)"], say: depth ? `Pre prvog spajanja mora da se izračuna desni deo. To je nov poziv, za ${text}, i on radi isto što i prvi.` : `Prvi poziv dobija ceo izraz, ${text}. Petlja ide kroz tekst, a cifre preskače.` });
        for (const cut of range(lo + 1, hi)) {
          const L = values(e, lo, cut), R = values(e, cut, hi), sign = e.signs[cut - 1], now = pairs(sign, L, R), base = { lo, hi, depth, cut, L, R };
          if (!depth && cut === 1 && hi - cut > 1) go(cut, hi, 1);
          if (!depth) f.push({ ...base, all: [...all], hl: [LEFT, RIGHT], say: `${cut === 1 && hi - cut > 1 ? "Nazad u prvom pozivu. " : ""}Znak ${code(sign)}${cut > 1 ? ` je sada poslednji` : ""}: levi deo ${code(part(e, lo, cut))} daje ${list(L)}, a desni ${code(part(e, cut, hi))} daje ${list(R)}.${cut === 2 ? " I oni su izračunati novim pozivima." : ""}` });
          all.push(...now);
          f.push({ ...base, all: [...all], fresh: now.length, hl: [PUSH], say: now.length === 1 ? `${depth ? `Znak ${code(sign)}: levo ${code(part(e, lo, cut))}, desno ${code(part(e, cut, hi))}. ` : ""}Jedan par: ${show(L[0].v)} ${sign} ${R[0].v < 0 ? `(${show(R[0].v)})` : R[0].v} = ${show(now[0].v)}.` : `Svaki levi sa svakim desnim, ${L.length} · ${R.length} = ${now.length}. Spisak dobija ${list(now)}.` });
        }
        if (depth) f.push({ lo, hi, depth, all: [...all], back: true, hl: ["fn values(text: &str)"], say: `Nema više znakova. Poziv vraća ${valuesText(all.length)}: ${list(all)}.` });
      };
      go(0, n, 0);
      if (n > 2) {
        const total = [...asked(n).values()].reduce((a, b) => a + b, 0), kinds = asked(n).size;
        f.push({ waste: true, hl: [LEFT, RIGHT], say: `Koliko je puta tražen koji deo. Poziva je bilo ${total}, a različitih delova samo ${kinds}. Sa svakim novim brojem poziva je <b>tri puta više</b>.` });
      }
      f.push({ lo: 0, hi: n, depth: 0, all: values(e, 0, n), done: true, answer: answerOf(e), hl: ["values(&expression)"], say: `Prvi poziv vraća <b>[${list(values(e, 0, n))}]</b>. Podela po poslednjem znaku ne preskače ništa i ne ponavlja nijedan način.` });
      return f;
    },
    draw(f, e) {
      const n = e.nums.length;
      if (f.waste) {
        const all = asked(n), m = [middle("t", 34, "koliko puta je tražen koji deo")];
        for (const len of range(1, n + 1)) for (const lo of range(0, n + 1 - len)) { const k = all.get(`${lo},${lo + len}`); m.push(mark.cell(`w${lo}_${len}`, C - ((n + 1 - len) * 150 - 14) / 2 + lo * 150, 50 + (len - 1) * 78, 136, 38, part(e, lo, lo + len), { size: 15, sub: `${k} ${plural(k, "put", "puta", "puta")}`, state: k > 1 ? "compare" : "seen" })); }
        return m;
      }
      const m = [middle("t", 34, f.done ? "prvi poziv je gotov" : f.depth ? `poziv iz poziva: ${part(e, f.lo, f.hi)}` : `prvi poziv: ${part(e, f.lo, f.hi)}`), ...tokens(e, 46, f.done ? () => "seen" : splitLook(f.lo, f.hi, f.cut))];
      if (f.cut) {
        const wide = (f.L.length + f.R.length) * RS + 50, x = C - wide / 2, s = x + f.L.length * RS + 5;
        m.push(label("ll", x, 130, "lefts"), label("lr", s + 50, 130, "rights"), ...row("L", 142, f.L, "active", { x }), mark.cell("op", s, 143, 32, 32, e.signs[f.cut - 1], { round: true, size: 18, state: "found" }), ...row("R", 142, f.R, "compare", { x: s + 50 }));
      }
      m.push(middle("la", 250, f.all.length ? `all: ${valuesText(f.all.length)}` : "all: još prazan"), ...row(f.depth ? "b" : "a", 264, f.all, (i) => (f.done || f.back ? "found" : f.fresh && i >= f.all.length - f.fresh ? "found" : "seen")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pravilo iz zadatka je prepisano u funkciju. Za svaki znak u tekstu pretpostavi se da je on poslednji. Funkcija pozove samu sebe za tekst levo i za tekst desno, i dobije dva spiska. Svaki član prvog ide sa svakim članom drugog. To je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}, samo što se deli na svakom mogućem mestu, a ne na jednom.</p>`],
      ["Zašto je tačno", `
        <p><b>Ništa ne nedostaje:</b> svaki način ima poslednji znak, a do njega petlja dođe. Njegov levi i desni deo su neki načini za kraće tekstove, i oni su po istom pravilu u spiskovima.</p>
        <p><b>Ništa nije dvaput:</b> dva načina iz spiska se razlikuju po poslednjem znaku, ili po levom, ili po desnom delu. Jednake <i>vrednosti</i> su moguće, i one ostaju.</p>`],
      ["Kako se prepozna jedan broj", `
        <p>Posebna provera na početku nije potrebna. Ako petlja ne nađe nijedan znak, spisak ostane prazan, a to se dešava samo kad je ceo tekst jedan broj. Tako prolaze i brojevi od dve cifre, jer se tekst pretvara ceo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(Cₙ)</b>, gde je Cₙ broj načina. Poziva je 3<sup>n−1</sup> za n brojeva, a broj načina raste skoro četiri puta sa svakim novim brojem, dakle brže. Zato ponavljanje ne kvari složenost, nego samo konstantu.</p>
        <p>Ta konstanta nije mala. Za 10 brojeva rekurzija izvede 26.928 računanja u 19.683 poziva. Svaki poziv zauzme bar jedan novi spisak, i to košta više od samog računanja.</p>
        <p><b>Memorija, O(Cₙ)</b>: sam odgovor, i spiskovi delova koji su trenutno u upotrebi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>&amp;text[..i]</code> i <code>&amp;text[i + 1..]</code> su ${concept("isecak", "isečci")} istog teksta. Ništa se ne kopira. Sečenje po bajtu je ovde bezbedno, jer su svi znaci ASCII.</li>
        <li><code>text.bytes().enumerate()</code> daje mesto i bajt, pa se znak poredi sa <code>b'+'</code>. Vidi ${concept("enumerate", "enumerate")}.</li>
        <li><code>_ =&gt;</code> u ${concept("match", "match")}-u pokriva množenje. Prevodilac ne zna da drugih znakova nema, pa neka grana mora da primi sve ostalo.</li></ul>`],
    ],
  };

  // ---------- 2. stek ----------
  const stack = {
    id: "stek", tab: "2. Stek", name: "Stek i vraćanje unazad", file: "shift_reduce", technique: ["Backtracking"], title: "Uzmi sledeći broj ili izračuna vrh", height: 370,
    time: "O(Cₙ)", space: "O(n)",
    lead: "Izraz se čita sleva nadesno, a brojevi idu na stek. U svakom trenutku postoje najviše dva izbora: uzeti sledeći broj, ili spojiti dva broja sa vrha. Svaki niz izbora je jedan raspored zagrada.",
    pro: "Osim odgovora ne pamti ništa što raste: na steku je najviše n brojeva", con: "Isti deo izraza računa iznova za sve što mu prethodi",
    why: [["Prednost", "Načini izlaze jedan po jedan, pa ne moraju svi da stanu u memoriju."], ["Mana", "Za 10 brojeva izvede 16.795 računanja, i svako ide kroz svoj poziv."]],
    frames(e) {
      const n = e.nums.length, f = [], out = [];
      const PUSH = "stack.values.push(number);", REDUCE = "if let Some(sign) = stack.signs.pop() {", FULL = "all.push(stack.values[0]);";
      const state = (pos, st, sg) => ({ pos, st, sg, out: [...out] });
      const first = [{ v: e.nums[0], s: String(e.nums[0]) }];
      if (n === 1) {
        f.push({ ...state(1, first, []), hl: ["values: vec![numbers.next().unwrap()],"], say: `Prvi i jedini broj odmah ide na stek.` });
        out.push(first[0]);
        f.push({ ...state(1, first, []), done: true, answer: answerOf(e), hl: [FULL], say: `Ništa ne čeka ni u izrazu ni na steku, pa je broj na steku odgovor: <b>[${show(e.nums[0])}]</b>.` });
        return f;
      }
      f.push({ ...state(1, first, []), hl: ["values: vec![numbers.next().unwrap()],"], say: `Broj ${e.nums[0]} odmah ide na stek. Svaki sledeći dolazi zajedno sa znakom ispred sebe, pa na steku uvek ima jedan broj više nego znakova.` });
      let pushed = 0, reduced = false, returned = false;
      const text = (st, sg) => st.map((x, i) => (i ? ` ${sg[i - 1]} ` : "") + (i && x.v < 0 ? `(${show(x.v)})` : show(x.v))).join("");
      const step = (pos, st, sg) => {
        if (pos < n) {
          const st2 = [...st, { v: e.nums[pos], s: String(e.nums[pos]) }], sg2 = [...sg, e.signs[pos - 1]];
          f.push({ ...state(pos + 1, st2, sg2), act: "push", hl: [PUSH], say: pushed === 1 ? `I ovde se prvo isproba uzimanje: ${code(e.signs[pos - 1])} i ${e.nums[pos]} idu na stek.` : pushed ? `Uzimanje: ${code(e.signs[pos - 1])} i ${e.nums[pos]} idu na stek.` : `Prvi izbor je uvek uzimanje. Znak ${code(e.signs[pos - 1])} i broj ${e.nums[pos]} idu na stek, a ništa se još ne računa.` });
          pushed++;
          step(pos + 1, st2, sg2);
        }
        if (sg.length) {
          const st2 = [...st.slice(0, -2), join(sg.at(-1), st.at(-2), st.at(-1))], sg2 = sg.slice(0, -1), full = pos === n && !sg2.length, back = pos < n;
          if (full) out.push(st2[0]);
          const what = `${show(st.at(-2).v)} ${sg.at(-1)} ${st.at(-1).v < 0 ? `(${show(st.at(-1).v)})` : st.at(-1).v} = ${show(st2.at(-1).v)}`;
          f.push({ ...state(pos, st2, sg2), act: "reduce", full, hl: full ? [REDUCE, FULL] : [REDUCE], say: `${back ? `<b>Povratak</b> na stek ${code(text(st, sg))}. ${returned ? "Drugi izbor: " : "Uzimanje je isprobano do kraja, pa sada drugi izbor, spajanje: "}` : reduced ? "" : "Brojeva više nema, pa ostaje samo spajanje. Dva gornja postaju jedan: "}${what}.${full ? ` Na steku je jedan broj i ništa ne čeka: <b>${show(st2[0].v)}</b> ide u odgovor.` : ""}` });
          reduced = true;
          if (back) returned = true;
          step(pos, st2, sg2);
        }
      };
      step(1, first, []);
      f.push({ ...state(n, [], []), done: true, answer: out.map((x) => x.v), hl: ["step(&rest, &mut stack, &mut all);"], say: `Svi izbori su isprobani: <b>[${list(out)}]</b>. Dva različita niza izbora nikad ne daju iste zagrade, pa se nijedan način nije ponovio.` });
      return f;
    },
    draw(f, e) {
      const m = [middle("t", 34, f.done ? "ceo izraz je pročitan" : `pročitano brojeva: ${f.pos} od ${e.nums.length}`), ...tokens(e, 46, (i, isSign) => ((isSign ? i + 1 : i) < f.pos ? "ghost" : "idle"))];
      m.push(label("ls", 24, 130, "stek, vrh je desno"));
      if (!f.st.length) m.push(mark.text("empty", 24, 168, "prazan", { size: 15 }));
      f.st.forEach((r, i) => {
        const x = 24 + i * 180, top = i === f.st.length - 1;
        if (i) m.push(mark.cell("g" + i, x - 38, 143, 32, 32, f.sg[i - 1], { round: true, size: 18, state: "idle" }));
        m.push(mark.cell("v" + i, x, 142, RW, 34, show(r.v), { size: 16, sub: r.s, state: f.full || (f.done && f.st.length) ? "found" : top ? (f.act === "reduce" ? "compare" : "active") : "seen" }));
      });
      m.push(middle("la", 250, `odgovor: ${valuesText(f.out.length)}`), ...row("o", 264, f.out, (i) => (f.done || (f.full && i === f.out.length - 1) ? "found" : "seen")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se izraz seče, može da se čita kao što se računa napamet: broj po broj, sleva nadesno. Brojevi koji čekaju stoje na ${concept("stek", "steku")}, a između njih znaci. Pravila prednosti nema, pa ni za jedan znak nije unapred poznato da li se računa odmah ili kasnije. Zato se isprobaju <b>oba</b>, redom, uz ${concept("vracanje-unazad", "vraćanje unazad")}.</p>`],
      ["Zašto je svaki način tačno jednom", `
        <p>Svaki izraz sa zagradama ima jedan jedini zapis u kome znak stoji iza svoja dva broja. To je ${concept("obrnuta-poljska-notacija", "obrnuta poljska notacija")}: (2*3)-4 je ${code("2 3 * 4 -")}, a 2*(3-4) je ${code("2 3 4 - *")}. Uzimanje dopiše broj, a spajanje dopiše znak. Niz izbora je zato baš taj zapis, slovo po slovo, pa različiti nizovi znače različite zagrade.</p>`],
      ["Nema slepih puteva", `
        <p>Iz svakog stanja može da se stigne do nekog odgovora: uzmi sve što je ostalo, pa spajaj dok ne ostane jedan broj. Zato nikakvo odsecanje nije potrebno, i nijedan korak nije uzaludan. Isti razlog čini brzim ${problem("0022_generate_parentheses", "Generate Parentheses")}, gde su uzimanje i spajanje otvorena i zatvorena zagrada.</p>`],
      ["Kako se stek vrati", `
        <p>Uzimanje se poništava skidanjem. Spajanje je teže poništiti, jer je dva broja zamenio jednim, a iz zbira se ne vide sabirci. Zato ih poziv zadrži u svojim promenljivama <code>a</code> i <code>b</code>, i posle ih vrati. Vraćanje na kraju je obavezno, iako poziv tada više ne radi ništa: stek koristi i onaj ko ga je pozvao.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(Cₙ).</b> Za 10 brojeva je poziva 23.713, a odgovora 4862, dakle oko pet poziva po odgovoru. <b>Memorija, O(n)</b> pored odgovora: stek i dubina rekurzije. To je jedino od četiri rešenja koje ne čuva spiskove međurezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>rest.split_first()</code> daje prvi par i ostatak, ili <code>None</code> kad ničeg nema. Vidi ${concept("split-first", "split_first")}.</li>
        <li>Pre rekurzije se sa steka skida, a posle vraća. ${concept("push-i-pop", "<code>pop</code>")} vraća <code>Option</code>, pa <code>if let Some(sign)</code> ujedno proveri da ima šta da se spoji.</li>
        <li>Oba niza steka su u jednoj strukturi, i pozajmljena su kao celina. Zato funkcija ima tri parametra, a ne četiri.</li></ul>`],
    ],
  };

  // ---------- zajednički crtež za dve tabele ----------
  const TW = 170, TS = 182, TY = (len) => 62 + (len - 1) * 84;
  /** Mesto prvog dela te dužine u zajedničkom nizu. */
  const firstOf = (n, len) => range(1, len).reduce((s, l) => s + (n + 1 - l) * WAYS[l], 0);
  const places = (n, len, lo) => { const a = firstOf(n, len) + lo * WAYS[len], b = a + WAYS[len] - 1; return a === b ? `mesto ${a}` : `mesta ${a}–${b}`; };
  const fit = (t, w, top) => Math.min(top, Math.floor((w - 12) / (Math.max(1, t.length) * 0.6)));
  /** Sve kraće od celog izraza. `cell(lo, len)` daje { text, sub, state }. */
  function triangle(e, cell) {
    const n = e.nums.length;
    return range(1, n).flatMap((len) => range(0, n + 1 - len).flatMap((lo) => {
      const x = C - ((n + 1 - len) * TS - 12) / 2 + lo * TS, c = cell(lo, len);
      return [label(`p${len}_${lo}`, x + TW / 2, TY(len) - 7, part(e, lo, lo + len), { anchor: "middle", size: 13 }), mark.cell(`c${len}_${lo}`, x, TY(len), TW, 34, c.text, { size: fit(c.text, TW, 15), sub: c.sub, state: c.state })];
    }));
  }
  /** Da li je deo (lo, len) levi ili desni deo trenutnog reza. */
  const role = (f, lo, len) => (f.cut == null ? null : lo === f.lo && lo + len === f.cut ? "active" : lo === f.cut && lo + len === f.lo + f.len ? "compare" : null);

  // ---------- 3. tabela ----------
  const table = {
    id: "tabela", tab: "3. Tabela delova", name: "Tabela delova", file: "ranges", best: true, technique: ["Interval DP"], title: "Svaki deo jednom, od kraćih ka dužim", height: 410,
    time: "O(Cₙ)", space: "O(Cₙ)",
    lead: "Prvo se izračunaju svi delovi od dva broja, zatim od tri, i tako do celog izraza. Broj vrednosti svakog dela je poznat unapred, pa sve stoji u jednom nizu, svaki deo na svom mestu.",
    pro: "Svaka vrednost svakog dela se računa samo jednom, a memorija se za sve delove traži odjednom", con: "Za dva do četiri broja priprema tabele košta više od samog računanja",
    why: [["Zašto je izabrano", "Za najduže izraze je u najgorem slučaju najbrže, i ne zavisi od vrednosti brojeva."], ["Ključ", "Koliko vrednosti deo ima zavisi samo od njegove dužine."]],
    frames(e) {
      const n = e.nums.length, f = [], known = {}, id = (lo, len) => `${len}_${lo}`, snap = () => ({ ...known });
      f.push({ known: {}, hl: ["ways.push((1..len).map(|k| ways[k] * ways[len - k]).sum());"], say: n === 1 ? "Jedan broj ima jednu vrednost, pa niz ima samo jedno mesto." : `Pre računanja se zna koliko vrednosti ima koji deo: ${WAYS.slice(1, n + 1).join(", ")} za ${range(1, n + 1).join(", ")} ${plural(n, "broj", "broja", "brojeva")}. Zato svaki deo unapred ima svoja mesta u nizu. Ukupno ih je ${firstOf(n, n) + WAYS[n]}.` });
      for (const i of range(0, n)) known[id(i, 1)] = values(e, i, i + 1);
      f.push({ known: snap(), hl: ["*slot = number.parse().unwrap();"], say: n === 1 ? `Na njega ide ${e.nums[0]}.` : "Delovi od jednog broja su sami brojevi. Od njih se kreće." });
      let seen = false;
      for (const len of range(2, n + 1)) for (const lo of range(0, n + 1 - len)) {
        const all = [];
        for (const cut of range(lo + 1, lo + len)) {
          const L = values(e, lo, cut), R = values(e, cut, lo + len), sign = e.signs[cut - 1], now = pairs(sign, L, R), k = cut - lo;
          all.push(...now);
          known[id(lo, len)] = [...all];
          const work = now.length === 1 ? `${show(L[0].v)} ${sign} ${R[0].v < 0 ? `(${show(R[0].v)})` : R[0].v} = ${show(now[0].v)}` : `${L.length} · ${R.length} para daju ${list(now)}`;
          let why = "";
          if (len === 2 && lo === 0) why = `Deo od dva broja ima samo jedan rez.`;
          else if (len > 2 && !seen) { seen = true; why = `Deo ${code(part(e, lo, lo + len))} ima ${len - 1} reza. Oba potrebna dela su već u tabeli, pa se <b>samo pročitaju</b>.`; }
          else if (len === n && k === 1) why = "Na redu je ceo izraz.";
          f.push({ known: snap(), lo, len, cut, fresh: now.length, hl: ["*slot = join(a, b);"], say: `${why ? why + " " : ""}Rez kod ${code(sign)}: ${code(part(e, lo, cut))} i ${code(part(e, cut, lo + len))}, ${work}.` });
        }
      }
      f.push({ known: snap(), done: true, answer: answerOf(e), hl: ["known.split_off(first[n])"], say: `Ceo izraz je na kraju niza, od mesta ${firstOf(n, n)}. Taj kraj se odvoji i vrati: <b>[${list(values(e, 0, n))}]</b>.${n > 2 ? ` Računanja je bilo ${firstOf(n, n) + WAYS[n] - n}, a rekurzija ih za ovaj izraz izvede ${n === 3 ? 4 : 15}.` : ""}` });
      return f;
    },
    draw(f, e) {
      const n = e.nums.length, all = f.known[`${n}_0`] ?? [], y = TY(n) + 14;
      return [middle("t", 24, "delovi izraza i njihove vrednosti"),
        ...triangle(e, (lo, len) => { const v = f.known[`${len}_${lo}`]; return { text: v ? list(v) : "", sub: places(n, len, lo), state: f.done ? "seen" : !v ? "ghost" : f.lo === lo && f.len === len ? "found" : role(f, lo, len) ?? (f.cut == null ? "active" : "seen") }; }),
        middle("la", y, `ceo izraz, ${places(n, n, 0)}: ${all.length ? valuesText(all.length) : "još ništa"}`), ...row("r", y + 14, all, (i) => (f.done || i >= all.length - (f.fresh ?? 0) ? "found" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Izraz od n brojeva ima samo n · (n + 1) / 2 uzastopnih delova, za n = 10 njih 55. Rekurzija ih traži desetinama hiljada puta. Ako se svaki izračuna jednom i sačuva, ostaje samo spajanje. To je ${concept("dp-po-intervalima", "dinamičko programiranje po intervalima")}: od kraćih ka dužim, jer oba dela svakog reza moraju da budu gotova.</p>`],
      ["Zašto sve staje u jedan niz", `
        <p>Broj načina ne zavisi od brojeva ni od znakova, nego samo od dužine: 1, 1, 2, 5, 14 i tako dalje. Zato se pre računanja tačno zna gde koji deo počinje:</p>
        <p>${code("first[len] + low * ways[len]")}</p>
        <p>Prvi sabirak preskače sve kraće delove, a drugi delove iste dužine koji počinju ranije. Uobičajen oblik je spisak spiskova spiskova. U probnom merenju je bio sporiji, najviše za 4 do 8 brojeva, jer svaki deo posebno traži memoriju, i to više puta dok raste.</p>`],
      ["Zašto redosled petlji mora da bude ovakav", `
        <p>Spoljna petlja ide po dužini. Da ide po početku, deo koji kreće od mesta 0 bi tražio delove koji kreću od 1, a oni još ne bi bili popunjeni. U nizu bi stajale nule, i greška bi prošla bez ikakve poruke.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(Cₙ).</b> Brže ne može, jer je toliko dugačak i sam odgovor. Za 10 brojeva je računanja 9891, a odgovora 4862: svi kraći delovi zajedno koštaju otprilike koliko i poslednji korak.</p>
        <p><b>Memorija, O(Cₙ)</b>: 9901 broj, oko 40 KB, u jednom komadu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Čita se početak niza, a piše u njegov kraj. ${concept("split-at-mut", "<code>split_at_mut</code>")} od jednog niza napravi dva dela koji se ne preklapaju, pa prevodilac dozvoli i jedno i drugo.</li>
        <li>Znak je isti za sve parove jednog reza, pa se ${concept("match", "match")} izvrši jednom, ispred petlji. Funkcija <code>pairs</code> dobija računsku radnju kao parametar i za svaku se prevodi posebno.</li>
        <li><code>i32::wrapping_add</code> je ime metode, i sme da se preda kao obična funkcija od dva broja.</li>
        <li><code>known.split_off(first[n])</code> odvoji kraj u nov niz i vrati ga. Početak se oslobodi na izlasku iz funkcije.</li></ul>`],
    ],
  };

  // ---------- 4. vrednosti sa brojem ----------
  const merged = (all) => { const m = new Map(); for (const x of all) m.set(x.v, (m.get(x.v) ?? 0) + x.w); return [...m].map(([v, w]) => ({ v, w })).sort((a, b) => a.v - b.v); };
  const countedPairs = (sign, L, R) => L.flatMap((a) => R.map((b) => ({ v: apply(sign, a.v, b.v), w: a.w * b.w })));
  const counted = (e, lo, hi) => (hi - lo === 1 ? [{ v: e.nums[lo], w: 1 }] : merged(range(lo + 1, hi).flatMap((cut) => countedPairs(e.signs[cut - 1], counted(e, lo, cut), counted(e, cut, hi)))));
  const ways = (a) => a.map((x) => `${show(x.v)} ×${x.w}`).join(", ");
  const counts = {
    id: "brojanje", tab: "4. Vrednost i broj", name: "Vrednost i broj načina", file: "value_counts", technique: ["Counting", "Interval DP"], title: "Jednake vrednosti se računaju zajedno", height: 410,
    time: "O(n · Cₙ)", space: "O(Cₙ)",
    lead: "Ista tabela po delovima, ali se u njoj ista vrednost čuva jednom, uz broj načina na koje se dobija. Tek na kraju se svaka ispiše onoliko puta koliko treba.",
    pro: "Kad ima malo različitih vrednosti, na primer kod samog sabiranja, posla skoro da nema", con: "Kad su vrednosti različite, uređivanje spiskova je čist dodatak",
    why: [["Prednost", "Za deset sabiraka izvede 165 računanja umesto 9891."], ["Mana", "Dobitak zavisi od ulaza, a u najgorem slučaju je sporije."]],
    frames(e) {
      const n = e.nums.length, f = [], known = {}, id = (lo, len) => `${len}_${lo}`, snap = () => ({ ...known });
      f.push({ known: {}, hl: ["let mut known: Vec<Vec<Counted>> = vec![Vec::new(), single];"], say: "Tabela ima iste delove kao u prethodnom rešenju. Razlika je u onome što se u polje upisuje: parovi <b>vrednost × broj načina</b>." });
      for (const i of range(0, n)) known[id(i, 1)] = counted(e, i, i + 1);
      f.push({ known: snap(), hl: ["let single ="], say: n === 1 ? `Broj ${e.nums[0]} se dobija na jedan način.` : "Svaki broj se sam po sebi dobija na jedan način." });
      let joined = false, plain = false;
      for (const len of range(2, n + 1)) for (const lo of range(0, n + 1 - len)) {
        const all = range(lo + 1, lo + len).flatMap((cut) => countedPairs(e.signs[cut - 1], counted(e, lo, cut), counted(e, cut, lo + len))), done = merged(all), text = code(part(e, lo, lo + len));
        const GATHER = "all.push((value, ways_a * ways_b));", MERGE = "kept.1 += next.1;", SORT = "row.push(merge_equal(all));";
        known[id(lo, len)] = all;
        if (len === 2) f.push({ known: snap(), lo, len, hl: [GATHER], say: `Deo ${text}: jedan rez, i jedna vrednost, ${show(all[0].v)}.` });
        else {
          f.push({ known: snap(), lo, len, hl: [GATHER], say: `Deo ${text}, svi rezovi: ${ways(all)}. ${len === n && all.some((x) => x.w > 1) ? "Brojevi načina se množe: svaki levi ide uz svaki desni." : "Još nisu uređene ni spojene."}` });
          if (done.length < all.length) {
            known[id(lo, len)] = done;
            f.push({ known: snap(), lo, len, joined: true, hl: [MERGE], say: joined ? `Posle spajanja jednakih: ${ways(done)}.` : `Kad se urede, jednake stoje jedna do druge i spoje se: ${ways(done)}. ${len < n ? "Svaki duži deo sada ima manje parova." : "Ovde se to desilo tek na kraju, pa ništa nije ušteđeno."}` });
            joined = true;
          } else if (ways(done) !== ways(all)) {
            known[id(lo, len)] = done;
            f.push({ known: snap(), lo, len, joined: true, hl: [SORT], say: plain ? "Uređeno, i ovde bez jednakih." : "Posle uređivanja se vidi da jednakih nema. Broj parova je ostao isti, a uređivanje je potrošilo vreme." });
            plain = true;
          }
        }
      }
      const all = counted(e, 0, n);
      f.push({ known: snap(), done: true, answer: all.flatMap((x) => Array(x.w).fill(x.v)), hl: ["answer.resize(answer.len() + ways as usize, value);"], say: `Zadatak traži svaki način posebno, pa se brojevi razviju: <b>[${all.flatMap((x) => Array(x.w).fill(show(x.v))).join(", ")}]</b>. Redosled je drugačiji nego u ostalim rešenjima, a to je dozvoljeno.` });
      return f;
    },
    draw(f, e) {
      const n = e.nums.length, all = f.known[`${n}_0`] ?? [], y = TY(n) + 14, open = f.done ? all.flatMap((x) => Array(x.w).fill({ v: x.v })) : all;
      return [middle("t", 24, "delovi izraza: vrednost × broj načina"),
        ...triangle(e, (lo, len) => { const v = f.known[`${len}_${lo}`]; return { text: v ? ways(v) : "", state: f.done ? "seen" : !v ? "ghost" : f.lo === lo && f.len === len ? (f.joined ? "found" : "compare") : "seen" }; }),
        middle("la", y, `ceo izraz: ${open.length ? (f.done ? valuesText(open.length) : `${open.length} ${plural(open.length, "par", "para", "parova")}`) : "još ništa"}`), ...row("r", y + 14, open, f.done || f.joined ? "found" : n === 1 ? "seen" : "compare", { sub: (r) => (f.done ? undefined : `×${r.w}`) })];
    },
    article: [
      ["Ideja", `
        <p>U izrazu ${code("1+1+1+1")} svih pet načina daje 4. Tabela iz prethodnog rešenja bi za deset jedinica 4862 puta upisala isti broj. Dovoljno je zapisati ga jednom i pored njega broj načina. To je ${concept("prebrojavanje", "prebrojavanje")}, samo ugrađeno u svaki korak, a ne tek na kraju.</p>`],
      ["Zašto se brojevi množe", `
        <p>Ako se levo vrednost 6 dobija na dva načina, a desno vrednost 3 na pet, par 6 i 3 može da nastane na 2 · 5 = 10 načina. Kad različiti parovi daju isti rezultat, njihovi brojevi se <b>sabiraju</b>. Na kraju zbir svih brojeva mora da bude Katalanov broj, i to je dobra provera.</p>`],
      ["Kada pomaže, a kada ne", `
        <ul><li><b>Samo sabiranje, ili samo množenje:</b> zagrade ne menjaju ništa, pa svaki deo ima jednu vrednost. Za deset brojeva ostaje 165 računanja.</li>
        <li><b>Sabiranje i oduzimanje malih brojeva:</b> vrednosti su u uskom opsegu, i jednakih ima mnogo.</li>
        <li><b>Naizmenično množenje i oduzimanje:</b> vrednosti se razilaze. U 200 slučajnih izraza te vrste je na kraju bilo prosečno oko 1300 različitih od 4862. Računanja je tada manje, oko pet hiljada, ali svaki spisak mora da se uredi, i to je skuplje od svega što se uštedi.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n · Cₙ)</b> u najgorem slučaju: uređivanje spiska od Cₙ članova dodaje činilac log Cₙ, a on raste kao n. <b>Memorija, O(Cₙ)</b>, a često mnogo manje. Sam odgovor ipak uvek ima svih Cₙ članova.</p>`],
      ["Kad se traži samo broj ili zbir", `
        <p>Čim odgovor ne mora da se ispiše ceo, ovo rešenje dobija pravu prednost. „Na koliko načina se dobija 10?“, „koja je najveća vrednost?“ ili „koliko različitih ima?“ se pročita iz poslednjeg polja, bez razvijanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>dedup_by</code> dobija <b>novi</b> član prvi, a zadržani drugi. Pošto su obe veze promenljive, zadržanom može usput da se doda broj. Vidi ${concept("dedup", "dedup")}.</li>
        <li><code>dedup_by</code> spaja samo susedne jednake, pa uređivanje mora da bude pre njega.</li>
        <li><code>answer.resize(…)</code> dopiše istu vrednost zadati broj puta, bez petlje.</li></ul>`],
    ],
  };

  /** Nezavisno od scena: u svakom koraku se izračuna bilo koji znak, a isti zapisi se odbace. */
  function byAnyOrder(e) {
    const found = new Map(), go = (parts, signs) => {
      if (!signs.length) { found.set(parts[0].s, parts[0].v); return; }
      signs.forEach((g, i) => { const [a, b] = [parts[i], parts[i + 1]], v = g === "+" ? a.v + b.v : g === "-" ? a.v - b.v : a.v * b.v; go([...parts.slice(0, i), { s: `(${a.s}${g}${b.s})`, v }, ...parts.slice(i + 2)], signs.filter((_, k) => k !== i)); });
    };
    go(e.nums.map((v) => ({ s: String(v), v })), e.signs);
    return [...found.values()];
  }

  LC.start({
    strict: true,
    number: 241, title: "Different Ways to Add Parentheses", difficulty: "Srednje", url: "https://leetcode.com/problems/different-ways-to-add-parentheses/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: u programu se zna kojim redom se izraz računa, a nabrajanje svih rasporeda zagrada nema primenu",
      summary: "Vrednosti izraza za sve načine da se u njega postave zagrade.",
      topics: ["Catalan numbers", "Dynamic programming", "Recursion", "Strings"],
      techniques: ["Backtracking", "Counting", "Divide and conquer", "Interval DP", "Recursion"],
      structures: ["Stack", "String", "Vec"],
      rust: ["dedup", "enumerate", "match", "parse", "push and pop", "Slice", "split_at_mut", "split_first and split_last", "wrapping_add", "zip"],
    },
    input: {
      fields: [{ id: "e", label: "izraz", size: 18 }],
      presets: [
        { label: "LeetCode 2: −10 dva puta", values: { e: "2*3-4*5" } },
        { label: "LeetCode 1", values: { e: "2-1-1" } },
        { label: "Sve različito", values: { e: "2-1-1*3" } },
        { label: "Samo sabiranje", values: { e: "1+1+1+1" } },
        { label: "Brojevi od dve cifre", values: { e: "10-99*12" } },
        { label: "Jedan broj", values: { e: "11" } },
      ],
      parse(q) {
        const t = q.e.replace(/\s/g, "").replace(/−/g, "-");
        if (!/^\d+([+\-*]\d+)*$/.test(t)) throw new Error("izraz: brojevi i između njih po jedan znak +, - ili *. Zagrade i minus ispred broja nisu dozvoljeni.");
        const nums = t.split(/[+\-*]/).map(Number), signs = t.replace(/\d/g, "").split("");
        if (nums.some((v) => v > 99)) throw new Error("izraz: brojevi su od 0 do 99.");
        if (nums.length > MAX_N) throw new Error(`izraz: za prikaz staje najviše ${MAX_N} broja.`);
        return { nums, signs };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = [3, 10, 100][Math.floor(rnd() * 3)];
        return { nums: range(0, n).map(() => Math.floor(rnd() * top)), signs: range(1, n).map(() => "+-*"[Math.floor(rnd() * 3)]) };
      },
      valid(e, ans) { const sort = (a) => [...a].sort((x, y) => x - y).join(); return sort(ans) === sort(byAnyOrder(e)); },
    },
    scenes: [task, recursion, stack, table, counts],
    compare: {
      nLabel: "brojeva u izrazu", race: [2, 4, 6, 8, 10],
      layouts: [["mixed", "slučajni znaci"], ["spread", "naizmenično * i -"], ["same", "samo sabiranje"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji izraz od jednocifrenih brojeva. U 20 znakova staje najviše 10 brojeva. U vreme ulazi i oslobađanje odgovora i ulaznog teksta.",
      verdictTitle: "Izabrano: tabela delova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { split_recursion: "rekurzija", shift_reduce: "stek", value_counts: "vrednost i broj" }, kinds = { mixed: "slučajni znaci", spread: "naizmenično * i -", same: "samo sabiranje" };
        const m = at("mixed", 10), s = at("spread", 10), a = at("same", 10);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => { const k = Object.keys(names).filter((q) => r[q] < r.ranges * 0.97).sort((p, q) => r[p] - r[q])[0]; return k ? [`<li>${kinds[l]}, ${r.n} ${plural(r.n, "broj", "broja", "brojeva")}: najbrže je „${names[k]}“, ${t(r[k])} prema ${t(r.ranges)}</li>`] : []; }));
        return `<p>Najbolja moguća složenost, O(Cₙ), jer je toliko dugačak i sam odgovor. Za najduži izraz, 10 brojeva i 4862 odgovora, treba mu ${t(m.ranges)}.</p>
        <ul><li><b>Zašto ne rekurzija:</b> složenost je ista, ali se isti delovi računaju iznova: ${t(m.split_recursion)}, dakle ${x(m.split_recursion, m.ranges)} puta duže.</li>
        <li><b>Zašto ne stek:</b> ${t(m.shift_reduce)}, dakle ${x(m.shift_reduce, m.ranges)} puta duže. Zauzvrat pored odgovora troši samo O(n) memorije.</li>
        <li><b>Zašto ne vrednost i broj:</b> zavisi od ulaza. Kad se naizmenično množi i oduzima, traje ${t(s.value_counts)} prema ${t(s.ranges)}, a kad se samo sabira ${t(a.value_counts)} prema ${t(a.ranges)}.</li>
        <li><b>Rekurzija sa heš mapom</b>, u kojoj je ključ tekst dela, traje ${t(m.text_memo)}, ${x(m.text_memo, m.ranges)} puta duže od tabele. Svaki poziv kopira spisak iz mape i računa heš teksta.</li>
        <li><b>Gde izabrano gubi:</b>${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim veličinama nigde."}</li></ul>`;
      },
      article: [
        ["Isti posao, četiri načina da se ne ponovi", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>računanja za 10 brojeva</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>ništa</td><td>26.928</td></tr>
          <tr><td>stek</td><td>brojeve koji čekaju</td><td>16.795</td></tr>
          <tr><td>tabela delova</td><td>sve vrednosti svakog dela</td><td>9891</td></tr>
          <tr><td>vrednost i broj</td><td>različite vrednosti svakog dela</td><td>od 165 naviše, zavisi od izraza</td></tr></tbody></table>
          <p>Razlika u broju računanja je manja od razlike u vremenu. Ostatak pravi memorija: rekurzija za svaki od 19.683 poziva pravi nov spisak, stek za svako računanje ima svoj poziv, a tabela zauzme jedan niz i kroz njega ide redom.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Traže se svi odgovori:</b> tabela delova.</li>
          <li><b>Odgovori se obrađuju jedan po jedan</b>, i ne moraju svi da se čuvaju: stek.</li>
          <li><b>Traži se broj, najveća ili različite vrednosti:</b> vrednost i broj. Za samo najveću i najmanju je dovoljno u svakom polju čuvati ta dva broja, i tada je sve O(n³) umesto O(Cₙ).</li>
          <li><b>Izraz je kratak, a kod treba da bude što prostiji:</b> rekurzija.</li></ul>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0095_unique_bst_2", "Unique Binary Search Trees II")}: isto rastavljanje, a umesto brojeva se spajaju podstabla.</li>
          <li>${problem("0022_generate_parentheses", "Generate Parentheses")}: iste zagrade, bez brojeva između njih.</li>
          <li>${problem("0224_basic_calculator", "Basic Calculator")} i ${problem("0227_basic_calculator_2", "Basic Calculator II")}: obrnuto pitanje. Tamo je redosled računanja zadat, i traži se jedna vrednost.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Ista ideja kao tabela, popunjena odozgo. Trebaju svi delovi, pa ${concept("memoizacija", "pamćenje")} ne preskače nijedan. Najčešći oblik, sa heš mapom i tekstom kao ključem, izmeren je i naveden gore.</li>
          <li><b>Tabela od posebnih spiskova.</b> Isti račun, a svaki deo ima svoj <code>Vec</code>. U probnom merenju je bila sporija, pa je izabran jedan niz.</li>
          <li><b>Bilo koji znak prvi, pa uklanjanje duplikata.</b> Za 9 znakova ima 362.880 redosleda, a različitih načina je 4862. Uz to se duplikati ne vide po vrednosti, nego samo po zagradama. Tako radi nezavisna provera u testovima, ali na kratkim izrazima.</li></ul>`],
      ],
    },
  });
})();
