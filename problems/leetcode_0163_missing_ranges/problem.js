// Missing Ranges: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const NUM = 38, HOLE = 54, SENT = 48, SP = 6, ROW = 78, OUT = 214;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const holes = (n) => `${n} ${plural(n, "rupa", "rupe", "rupa")}`;
  const pair = (r) => `[${r[0]}, ${r[1]}]`;
  const span = (a, b) => (a === b ? `${a}` : `${a}..${b}`);

  // ---------- zajedničko, nezavisno od scena ----------
  /** Nezavisan odgovor: obiđi svaku vrednost i skupljaj one kojih nema. */
  const answerOf = ({ nums, lower, upper }) => {
    const has = new Set(nums), out = [];
    for (let x = lower; x <= upper; x++) if (!has.has(x)) { const last = out.at(-1); if (last && last[1] === x - 1) last[1] = x; else out.push([x, x]); }
    return out;
  };
  /**
   * Polja na brojevnoj pravoj: svaki broj iz nums je polje, a svaka rupa između njih jedno šire polje.
   * Sa `sentinel` se na kraj dodaje i čuvar upper + 1.
   */
  const slotsOf = ({ nums, lower, upper }, sentinel = false) => {
    const s = []; let next = lower;
    nums.forEach((v, i) => { if (v > next) s.push({ kind: "hole", a: next, b: v - 1, key: "h" + next }); s.push({ kind: "num", a: v, b: v, i, key: "n" + i }); next = v + 1; });
    if (next <= upper) s.push({ kind: "hole", a: next, b: upper, key: "h" + next });
    if (sentinel) s.push({ kind: "sent", a: upper + 1, b: upper + 1, key: "sent" });
    const width = (t) => (t.kind === "num" ? NUM : t.kind === "hole" ? HOLE : SENT), total = s.reduce((w, t) => w + width(t) + SP, -SP);
    let x = (W - total) / 2;
    for (const t of s) { t.x = x; t.w = width(t); x += t.w + SP; }
    return s;
  };
  const slotAt = (slots, v) => slots.find((t) => t.a <= v && v <= t.b);
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 15, ...o });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Brojevna prava: polja, krajevi opsega i zagrada od lower do upper. */
  function line(input, slots, state) {
    const m = [];
    for (const t of slots) {
      const txt = t.kind === "hole" ? span(t.a, t.b) : t.kind === "sent" ? String(t.a) : String(t.a);
      m.push(mark.cell(t.key, t.x, ROW, t.w, 40, txt, { size: txt.length > 8 ? 10 : txt.length > 6 ? 12 : txt.length > 4 ? 14 : 16, state: state(t), sub: t.kind === "sent" ? "čuvar" : t.kind === "hole" ? "" : `[${t.i}]` }));
    }
    const real = slots.filter((t) => t.kind !== "sent");
    if (real.length) {
      m.push(label("lw", real[0].x, ROW - 14, `lower = ${input.lower}`), label("up", real.at(-1).x + real.at(-1).w, ROW - 14, `upper = ${input.upper}`, { anchor: "end" }));
    }
    return m;
  }
  const outRow = (out, state = () => "found") => { const w = 78, x0 = (W - (out.length * (w + 8) - 8)) / 2; return out.map((r, k) => mark.cell("o" + k, x0 + k * (w + 8), OUT, w, 34, pair(r), { size: pair(r).length > 10 ? 12 : 15, state: state(k) })); };
  const outLabel = (out) => (out.length ? label("lo", (W - (out.length * 86 - 8)) / 2, OUT - 10, "out:") : label("lo", W / 2, OUT + 20, "out: prazno", { anchor: "middle" }));
  const counter = (key, x, y, value, sub, state = "idle") => mark.cell(key, x, y, 64, 34, value, { sub, size: 16, state });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta nedostaje između lower i upper?", height: 280,
    lead: "Dat je uređen niz različitih brojeva, svi između lower i upper. Vrati najkraći spisak opsega [a, b] koji pokrivaju tačno one vrednosti iz [lower, upper] kojih u nizu nema.",
    frames(input) {
      const slots = slotsOf(input), ans = answerOf(input), f = [];
      f.push({ on: [], out: [], say: `Vrednosti od ${input.lower} do ${input.upper} su na pravoj. ${input.nums.length ? `Iz niza su tu ${input.nums.join(", ")}` : "Niz je prazan"}; sve između je spojeno u šira polja, rupe.` });
      ans.forEach((r, k) => f.push({ on: [slotAt(slots, r[0]).key], out: ans.slice(0, k + 1), say: k === 0 ? `Prva rupa je ${pair(r)}${r[0] === r[1] ? ": samo jedna vrednost, pa su početak i kraj isti" : ""}. Rupe se zapisuju kao par početak i kraj, oba uključena.` : `Sledeća rupa: ${pair(r)}.${r[1] === input.upper ? " Ide do samog upper, i to je česta zamka: rupa posle poslednjeg broja." : ""}${r[0] === input.lower && k === 0 ? "" : ""}` }));
      f.push({ on: ans.map((r) => slotAt(slots, r[0]).key), out: ans, done: true, answer: ans, say: ans.length ? `Odgovor ima ${holes(ans.length)}, redom. Starija verzija zadatka je istu stvar vraćala kao tekst (${ans.map((r) => `"${r[0] === r[1] ? r[0] : `${r[0]}->${r[1]}`}"`).join(", ")}); ovde je novija, sa parovima brojeva.` : "Sve vrednosti od lower do upper su u nizu, pa je odgovor prazan spisak." });
      return f;
    },
    draw(f, input) {
      const slots = slotsOf(input);
      return [...line(input, slots, (t) => (f.on.includes(t.key) ? "found" : t.kind === "hole" ? "ghost" : "seen")), outLabel(f.out), ...outRow(f.out)];
    },
    article: [
      ["Šta se traži", `
        <p>Vrednosti od lower do upper koje nisu u nizu se skupe u neprekidne delove, i svaki deo se vrati kao [početak, kraj]. Primeri sa LeetCode-a:</p>
        <pre>nums = [0, 1, 3, 50, 75], lower = 0, upper = 99
    ->  [[2, 2], [4, 49], [51, 74], [76, 99]]
nums = [-1], lower = -1, upper = -1
    ->  []</pre>`],
      ["Starija i novija verzija", `
        <p>Zadatak je premium. U starijoj verziji je odgovor bio spisak tekstova: ${code('"2"')} za jednu vrednost i ${code('"4->49"')} za opseg. Novija vraća parove brojeva, ${code("Vec&lt;Vec&lt;i32&gt;&gt;")}, i nju rešavamo ovde. Ideja je ista; menja se samo zapis odgovora.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>−10⁹ ≤ lower ≤ upper ≤ 10⁹, pa opseg ima do dve milijarde vrednosti.</li>
        <li>U nizu je od 0 do 100 brojeva, <b>uređenih i različitih</b>, i svi su između lower i upper.</li>
        <li>Rupe se vraćaju redom, a susedne se ne razdvajaju: [4, 49], a ne [4, 20] i [21, 49].</li></ul>`],
      ["Gde se greši", `
        <ul><li><b>Rupa pre prvog i posle poslednjeg broja.</b> Petlja koja gleda samo parove susednih brojeva ih ne vidi.</li>
        <li><b>Prazan niz.</b> Ceo opseg je jedna rupa.</li>
        <li><b>Za jedan pomeren kraj.</b> Između 3 i 50 nedostaje [4, 49], ne [3, 50].</li>
        <li><b>Prelivanje.</b> ${code("upper + 1")} i ${code("x + 1")} su u granicama za brojeve do 10⁹, ali pri ${code("i32::MAX")} ne bi bili. Rešenja ovde računaju u ${code("i64")}.</li></ul>`],
    ],
  };

  // ---------- 1. svaka vrednost ----------
  const each = {
    id: "svaka_vrednost", tab: "1. Svaka vrednost", name: "Svaka vrednost", file: "value_by_value", title: "Pitaj za svaku vrednost da li je u nizu", height: 280,
    time: "O(R log n)", space: "O(1)",
    lead: "Prođi kroz sve vrednosti od lower do upper i za svaku binarnom pretragom pitaj da li je u nizu. Uzastopne kojih nema čine rupu.",
    pro: "Doslovno prati tekst zadatka", con: "Broj koraka zavisi od širine opsega, a ne od niza: do dve milijarde",
    why: [["Prednost", "Lako se proveri, i ne zavisi od toga kako su brojevi raspoređeni."], ["Mana", "Za lower = −10⁹ i upper = 10⁹ to su sekunde rada i za prazan niz."]],
    frames(input) {
      const slots = slotsOf(input), f = [], out = []; let start = null, asked = 0;
      const snap = (o) => f.push({ out: out.map((r) => [...r]), start, asked, ...o });
      snap({ hl: ["let mut start: Option<i32> = None;"], say: "Ide se kroz svaku vrednost od lower do upper. Promenljiva start pamti početak rupe koja je sada otvorena; na početku je nema." });
      for (const t of slots) {
        if (t.kind === "num") {
          asked++;
          if (start != null) { out.push([start, t.a - 1]); const s = start; start = null; snap({ x: t.a, key: t.key, closed: true, hl: ["(true, Some(a)) => {"], say: `x = ${t.a}: ${code("binary_search")} ga nalazi. Otvorena rupa od ${s} se zatvara na ${t.a - 1}, vrednost pre njega.` }); }
          else snap({ x: t.a, key: t.key, hl: ["let present = nums.binary_search(&x).is_ok();"], say: `x = ${t.a}: ${code("binary_search")} ga nalazi${asked === 1 ? ` za O(log n) koraka, jer je niz uređen` : ""}. Nijedna rupa nije otvorena, pa se ništa ne menja.` });
        } else {
          asked++; start = t.a;
          snap({ x: t.a, key: t.key, hl: ["(false, None) => start = Some(x),"], say: `x = ${t.a}: nema ga u nizu, i nijedna rupa nije otvorena. Ovde počinje nova, start = ${t.a}.` });
          if (t.b > t.a) { asked += t.b - t.a; snap({ x: t.b, key: t.key, skip: t.b - t.a, hl: ["_ => {}"], say: `x = ${t.a + 1}${t.b > t.a + 1 ? ` do ${t.b}` : ""}: ${t.b > t.a + 1 ? `ni njih nema, svaku je trebalo pitati posebno (${t.b - t.a} ${plural(t.b - t.a, "pitanje", "pitanja", "pitanja")}). Ovde su spojena u jedan korak.` : "ni njega nema."} Rupa se samo nastavlja.` }); }
        }
      }
      if (start != null) { out.push([start, input.upper]); start = null; snap({ end: true, hl: ["if let Some(a) = start {"], say: `Petlja je stigla do upper, a rupa je još otvorena. Zatvara se posle petlje, na ${input.upper}. Bez ovog reda bi poslednja rupa nestala.` }); }
      const R = input.upper - input.lower + 1;
      snap({ done: true, answer: out.map((r) => [...r]), hl: ["for x in lower..=upper {"], say: `Gotovo: ${holes(out.length)}. Pitanja je bilo ${asked}, po jedno za svaku od ${R} vrednosti, a brojeva u nizu je samo ${input.nums.length}. Za opseg od dve milijarde vrednosti ovo bi trajalo sekundama.` });
      return f;
    },
    draw(f, input) {
      const slots = slotsOf(input), m = [counter("asked", W - 96, 6, f.asked, "pitanja"), counter("start", 24, 6, f.start ?? "—", "start", f.start != null ? "seen" : "idle")];
      m.push(...line(input, slots, (t) => (t.key === f.key ? (t.kind === "num" ? (f.closed ? "found" : "compare") : "active") : t.kind === "hole" ? "ghost" : "idle")));
      const at = f.key && slots.find((t) => t.key === f.key);
      if (at) m.push(mark.pointer("x", at.x + at.w / 2, ROW + 62, `x = ${f.x}`, { state: "active" }));
      return [...m, outLabel(f.out), ...outRow(f.out, (k) => (k === f.out.length - 1 && (f.closed || f.end) ? "active" : "found"))];
    },
    article: [
      ["Ideja", `
        <p>Najdoslovnije čitanje zadatka: za svaku vrednost od lower do upper proveri da li je u nizu. Kad je nema, a rupa nije otvorena, otvori je. Kad je ima, a rupa je otvorena, zatvori je jednu vrednost ranije.</p>`],
      ["Zašto binarna pretraga", `
        <p>Niz je uređen, pa ${concept("binary-search", "binary_search")} odgovara za O(log n). Sa ${code("contains")} bi svako pitanje čitalo ceo niz. Može i pokazivač koji ide kroz niz uporedo sa x, i tada je pitanje O(1), ali petlja i dalje prolazi kroz svaku vrednost opsega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(R log n)</b>, gde je R = upper − lower + 1 broj vrednosti. Zadatak dozvoljava R do 2 · 10⁹, a niz je najviše 100 brojeva. Već za opseg 30 puta širi od niza je u merenju skoro 10 puta sporije od jednog prolaza.</p>
        <p><b>Memorija, O(1)</b> osim izlaza.</p>`],
      ["Zamke", `
        <ul><li><b>Rupa do kraja.</b> Posle petlje rupa može da ostane otvorena; zatvara je ${code("if let Some(a) = start")}.</li>
        <li><b>Opseg do ${code("i32::MAX")}.</b> ${code("lower..=upper")} radi i tada; ${code("lower..upper + 1")} bi se prelio.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match (present, start)")} bira po paru vrednosti, pa su sva četiri slučaja na jednom mestu; dva koja ništa ne menjaju pokriva ${code("_")}.</li>
        <li>${code("start")} je ${code("Option&lt;i32&gt;")}: „nema otvorene rupe“ je ${code("None")}, a ne neka posebna vrednost broja.</li></ul>`],
    ],
  };

  // ---------- 2. jedan prolaz ----------
  const pass = {
    id: "jedan_prolaz", tab: "2. Jedan prolaz", name: "Jedan prolaz sa čuvarem", file: "one_pass", best: true, technique: [], title: "Rupa je sve između next i sledećeg broja", height: 280,
    time: "O(n)", space: "O(1)",
    lead: "Pamti se next, najmanja vrednost za koju se još ne zna da li postoji. Svaki broj x iz niza kaže: od next do x − 1 nedostaje sve. Čuvar upper + 1 na kraju zatvara i poslednju rupu.",
    pro: "Jedan prolaz kroz niz, bez obzira na širinu opsega", con: "Kad rupa skoro nema, ipak čita svaki broj",
    why: [["Zašto je izabrano", "O(n), najprostije, i najbrže kad rupa ima mnogo."], ["Ključ", "Rupa se ne traži vrednost po vrednost, nego se izračuna iz dva broja."]],
    frames(input) {
      const slots = slotsOf(input, true), f = [], out = []; let next = input.lower;
      const snap = (o) => f.push({ out: out.map((r) => [...r]), next, ...o });
      snap({ hl: ["let mut next = i64::from(lower);"], say: `next je najmanja vrednost za koju se još ne zna da li je u nizu. Na početku je to lower, ${input.lower}. Računa se u ${code("i64")}, da ni upper + 1 ne bi mogao da se prelije.` });
      const xs = [...input.nums.map((v, i) => ({ v, key: "n" + i })), { v: input.upper + 1, key: "sent", sent: true }];
      xs.forEach((x, q) => {
        const gap = x.v > next, from = next;
        if (gap) out.push([from, x.v - 1]);
        next = x.v + 1;
        snap({ key: x.key, at: from, gap, sent: x.sent, hl: [gap ? "out.push(vec![next as i32, (x - 1) as i32]);" : x.sent ? "for x in ends.chain([i64::from(upper) + 1]) {" : "if x > next {"], say: x.sent
          ? `Poslednji je čuvar, upper + 1 = ${x.v}, koji je ${code("chain")} dodao iza niza. ${gap ? `On zatvara rupu posle poslednjeg broja: [${from}, ${input.upper}]. Bez njega bi za nju trebala posebna provera posle petlje.` : "Rupe pred njim nema: niz se završava baš na upper."}`
          : gap ? `x = ${x.v} je veće od next = ${from}, pa sve od ${from} do ${x.v - 1} nedostaje: ${pair([from, x.v - 1])}.${q === 0 ? " Ceo deo se dobija iz dva broja, bez gledanja vrednosti u njemu." : ""} Zatim next = ${x.v + 1}.` : `x = ${x.v} je baš next, pa nema rupe. next = ${x.v + 1}.` });
      });
      snap({ done: true, answer: out.map((r) => [...r]), hl: ["next = x + 1;"], say: `Gotovo posle ${input.nums.length + 1} ${plural(input.nums.length + 1, "koraka", "koraka", "koraka")}: svaki broj jednom, plus čuvar. Širina opsega nije uticala ni na šta. Odgovor ima ${holes(out.length)}.` });
      return f;
    },
    draw(f, input) {
      const slots = slotsOf(input, true), m = [counter("next", 24, 6, f.next, "next", "seen")];
      m.push(...line(input, slots, (t) => (t.key === f.key ? (f.gap ? "active" : "compare") : f.gap && t.kind === "hole" && t.a === f.at ? "found" : t.kind === "sent" ? "ghost" : t.kind === "hole" ? "ghost" : "idle")));
      const at = slotAt(slots, Math.min(f.next, input.upper + 1));
      if (at && !f.done) m.push(mark.pointer("nx", at.x + at.w / 2, ROW + 62, "next", { state: "active" }));
      return [...m, outLabel(f.out), ...outRow(f.out, (k) => (k === f.out.length - 1 && f.gap ? "active" : "found"))];
    },
    article: [
      ["Ideja", `
        <p>Između dva susedna broja a i b iz niza nedostaje tačno [a + 1, b − 1], ako je a + 1 ≤ b − 1. To se izračuna iz dva broja, ma koliko rupa bila široka. Promenljiva ${code("next")} je „a + 1“ prethodnog broja; na početku je lower, kao da je ispred niza stajao broj lower − 1.</p>`],
      ["Čuvar", `
        <p>Rupa posle poslednjeg broja nema desnog suseda. Umesto posebne provere posle petlje, na kraj niza se doda ${code("upper + 1")}: vrednost koja nije u opsegu, ali se ponaša kao sledeći broj. Isti trik je i ${code("next = lower")} na početku. Tako i prazan niz radi bez ijednog posebnog slučaja: jedini korak je čuvar, i rupa je ceo opseg.</p>`],
      ["Zašto je tačno", `
        <p>Pre obrade broja x, sve vrednosti od lower do next − 1 su već razvrstane: ili su u nizu, ili su u nekoj rupi iz ${code("out")}. Brojevi su uređeni i različiti, pa između next i x − 1 nema nijednog broja iz niza. To je dakle jedna cela rupa, a ne dve, i ide u izlaz redom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n + 1 koraka, nezavisno od širine opsega. Za 100 brojeva oko 5 µs kad rupa ima mnogo, od čega je najveći deo pravljenje 101 malog vektora za izlaz.</p>
        <p><b>Memorija, O(1)</b> osim izlaza.</p>`],
      ["Gde gubi", `
        <p>Kad rupa skoro nema, i dalje čita svaki broj. Rešenje ${code("podeli pa vladaj")} tada preskače cele delove niza bez rupa, pa je za 100 brojeva sa dve rupe brže (u merenju oko 160 prema 210 ns). Razlika je desetine nanosekundi. Kad rupa ima mnogo, jedan prolaz je obično brži, za oko 5 do 12 %, a to je do nekoliko stotina nanosekundi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chain", "chain")} spaja dva iteratora u jedan; čuvar je niz od jednog elementa, ${code("[i64::from(upper) + 1]")}.</li>
        <li>${concept("i64-from", "i64::from")} je pretvaranje koje ne može da izgubi ništa, pa ne traži ${code("as")}. Nazad u ${code("i32")} ide sa ${code("as")}, jer su granice rupa uvek između lower i upper.</li></ul>`],
    ],
  };

  // ---------- 3. podeli pa vladaj ----------
  const dc = {
    id: "podeli", tab: "3. Podeli pa vladaj", name: "Podeli pa vladaj", file: "divide_conquer", title: "Preskoči deo u kom su sve vrednosti", height: 300,
    time: "O(n)", space: "O(log n)",
    lead: "Srednji broj deli opseg na levi i desni deo. Ako u delu ima brojeva koliko i vrednosti, rupa u njemu nema, i ne gleda se. Tako se brzo preskaču dugi delovi bez rupa.",
    pro: "Kad je rupa malo, ne čita ceo niz: O(k log n) za k rupa", con: "Rekurzija i deljenje koštaju više kad je rupa mnogo",
    why: [["Prednost", "Najbrže kad rupa skoro nema."], ["Mana", "Kad rupa ima mnogo, posećuje svaki broj, uz više posla po broju."]],
    frames(input) {
      const slots = slotsOf(input), f = [], out = []; let calls = 0;
      const snap = (o) => f.push({ out: out.map((r) => [...r]), calls, ...o });
      snap({ hl: ["walk(&nums, i64::from(lower), i64::from(upper), &mut out);"], say: `${code("walk")} dobija deo niza i opseg vrednosti u kom su baš ti brojevi. Prvi poziv: ceo niz i ceo opseg [${input.lower}, ${input.upper}].` });
      const walk = (s, e, lo, hi, depth) => {
        calls++;
        const base = { s, e, lo, hi, depth };
        if (lo > hi) { snap({ ...base, hl: ["if lo > hi {"], say: `Opseg [${lo}, ${hi}] je prazan: ${lo === input.lower ? "srednji broj je bio baš lower" : hi === input.upper ? "srednji broj je bio baš upper" : "dva broja su jedan do drugog"}, pa između nema vrednosti. Povratak.` }); return; }
        if (s === e) { out.push([lo, hi]); snap({ ...base, push: true, hl: ["out.push(vec![lo as i32, hi as i32]);"], say: `U opsegu [${lo}, ${hi}] nema nijednog broja, pa je ceo opseg jedna rupa.` }); return; }
        if (e - s === hi - lo + 1) { snap({ ...base, full: true, hl: ["if part.len() as i64 == hi - lo + 1 {"], say: `U opsegu [${lo}, ${hi}] ima ${hi - lo + 1} ${plural(hi - lo + 1, "vrednost", "vrednosti", "vrednosti")}, i u delu niza isto toliko brojeva. Brojevi su različiti i unutar opsega, pa je svaka vrednost tu. Rupa nema, i ${e - s > 1 ? "ovi brojevi se ne gledaju pojedinačno" : "nema šta dalje da se gleda"}.` }); return; }
        const m = s + ((e - s) >> 1), x = input.nums[m];
        snap({ ...base, mid: m, hl: ["let mid = part.len() / 2;"], say: `Opseg [${lo}, ${hi}] ima ${hi - lo + 1} vrednosti, a brojeva samo ${e - s}, pa rupa postoji. Srednji broj ${x} je sigurno tu; rupe su levo od njega, u [${lo}, ${x - 1}], ili desno, u [${x + 1}, ${hi}].` });
        walk(s, m, lo, x - 1, depth + 1);
        walk(m + 1, e, x + 1, hi, depth + 1);
      };
      walk(0, input.nums.length, input.lower, input.upper, 0);
      snap({ done: true, answer: out.map((r) => [...r]), hl: ["walk(&part[mid + 1..], x + 1, hi, out);"], say: `Gotovo posle ${calls} ${plural(calls, "poziva", "poziva", "poziva")}. Leva strana se uvek obrađuje pre desne, pa su rupe u izlazu već poređane. Odgovor ima ${holes(out.length)}.` });
      return f;
    },
    draw(f, input) {
      const slots = slotsOf(input), m = [counter("calls", W - 96, 6, f.calls, "poziva")];
      const inPart = (t) => t.kind === "num" && f.s != null && t.i >= f.s && t.i < f.e;
      m.push(...line(input, slots, (t) => (t.kind === "num" && t.i === f.mid ? "active" : inPart(t) ? (f.full ? "found" : "compare") : f.push && t.kind === "hole" && t.a === f.lo ? "found" : t.kind === "hole" ? "ghost" : f.s != null ? "dim" : "idle")));
      if (f.lo != null && f.lo <= f.hi) {
        const a = slotAt(slots, f.lo), b = slotAt(slots, f.hi), y = ROW + 66, st = f.full ? "found" : f.push ? "found" : "compare";
        m.push(mark.link("br", a.x, y, b.x + b.w, y, { state: st }), mark.link("brl", a.x, y - 8, a.x, y, { state: st }), mark.link("brr", b.x + b.w, y - 8, b.x + b.w, y, { state: st }));
        m.push(label("brt", (a.x + b.x + b.w) / 2, y + 20, `[${f.lo}, ${f.hi}], dubina ${f.depth}`, { anchor: "middle", size: 14 }));
      }
      return [...m, outLabel(f.out), ...outRow(f.out, (k) => (k === f.out.length - 1 && f.push ? "active" : "found"))];
    },
    article: [
      ["Ideja", `
        <p>${concept("podeli-pa-vladaj", "Podeli pa vladaj")}: srednji broj niza je sigurno u opsegu, pa rupe mogu biti samo levo i desno od njega. Svaka strana se reši istim postupkom, sa svojim delom niza i svojim opsegom.</p>
        <p>Ključ je ${concept("odsecanje", "odsecanje")}: kad u delu ima brojeva koliko i vrednosti u opsegu, u njemu nema rupa, i ceo deo se preskače jednim poređenjem.</p>`],
      ["Zašto je tačno", `
        <p>Brojevi su različiti i svi unutar opsega. k različitih celih brojeva u opsegu od k vrednosti mora da zauzme svaku vrednost, pa rupa nema. Ako brojeva ima manje, neka vrednost nedostaje, i deljenje se nastavlja. Prazan deo niza znači da je ceo opseg rupa.</p>`],
      ["Složenost", `
        <p><b>Vreme.</b> U najgorem slučaju, kad rupa ima svuda, poseti se svaki broj: O(n). Sa k rupa se odseca sve osim k putanja od korena, pa je O(k log n). Za 1.000 brojeva sa dve rupe je u merenju oko 5 puta brže od jednog prolaza, ali zadatak dozvoljava samo 100 brojeva, gde je razlika mala.</p>
        <p><b>Memorija, O(log n)</b> za stack poziva: srednji broj deli niz na pola.</p>`],
      ["Zamke", `
        <ul><li><b>Prazan opseg.</b> Kad je srednji broj baš lower, levi opseg je [lower, lower − 1]. Provera ${code("lo > hi")} mora da bude pre provere praznog niza, inače bi se upisala nemoguća rupa.</li>
        <li><b>Redosled.</b> Leva strana pre desne, da izlaz bude uređen bez sortiranja.</li>
        <li><b>Odsecanje traži različite brojeve.</b> Sa ponavljanjima bi isti broj brojeva mogao da ostavi rupu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Pomoćna funkcija ${code("walk")} je unutar glavne, da bi rešenje moglo da se kopira na LeetCode kao celina.</li>
        <li>${code("&part[..mid]")} i ${code("&part[mid + 1..]")} su ${concept("isecak", "isečci")}: delovi istog niza, bez kopiranja.</li>
        <li>Granice su u ${code("i64")}, jer ${code("x − 1")} i ${code("x + 1")} pri krajevima ${code("i32")} ne bi stali.</li></ul>`],
    ],
  };

  LC.start({
    number: 163, title: "Missing Ranges", difficulty: "Lako", url: "https://leetcode.com/problems/missing-ranges/",
    meta: {
      date: "2026-12-17",
      card: "spajanje-opsega",
      summary: "Opsezi vrednosti između lower i upper kojih nema u uređenom nizu.",
      topics: ["Intervals", "Array"],
      techniques: ["Binary search", "Brute force", "Pruning", "Divide and conquer", "Recursion"],
      structures: ["Vec"],
      rust: ["binary_search", "chain", "i64::from", "Slice"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 22 }, { id: "lower", label: "lower", size: 5 }, { id: "upper", label: "upper", size: 5 }],
      presets: [
        { label: "Rupe na oba kraja", values: { nums: "-2, -1, 3, 4, 5, 9", lower: "-5", upper: "12" } },
        { label: "LeetCode 1", values: { nums: "0, 1, 3, 50, 75", lower: "0", upper: "99" } },
        { label: "LeetCode 2: bez rupa", values: { nums: "-1", lower: "-1", upper: "-1" } },
        { label: "Prazan niz", values: { nums: "", lower: "1", upper: "9" } },
        { label: "Svi su tu", values: { nums: "4, 5, 6, 7", lower: "4", upper: "7" } },
        { label: "Rupa od jedne vrednosti", values: { nums: "1, 3", lower: "1", upper: "3" } },
      ],
      parse(v) {
        const int = (t, name) => { t = t.trim(); if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${LC.esc(t)}“ nije ceo broj.`); const x = +t; if (Math.abs(x) > 999) throw new Error(`${name}: za prikaz brojevi treba da budu od −999 do 999.`); return x; };
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => int(t, "nums")), lower = int(v.lower, "lower"), upper = int(v.upper, "upper");
        if (nums.length > 6) throw new Error("nums: za prikaz najviše 6 brojeva.");
        if (lower > upper) throw new Error("lower ne sme da bude veće od upper.");
        if (nums.some((x, i) => i && x <= nums[i - 1])) throw new Error("nums: brojevi moraju da budu rastući i različiti.");
        if (nums.some((x) => x < lower || x > upper)) throw new Error("nums: svi brojevi moraju da budu između lower i upper.");
        return { nums, lower, upper };
      },
      random(rnd) {
        const lower = Math.floor(rnd() * 40) - 20, upper = lower + Math.floor(rnd() * (rnd() < 0.3 ? 200 : 14)), all = [];
        for (let x = lower; x <= upper; x++) all.push(x);
        const keep = Math.floor(rnd() * 7), nums = [];
        while (nums.length < Math.min(keep, all.length)) { const x = all[Math.floor(rnd() * all.length)]; if (!nums.includes(x)) nums.push(x); }
        return { nums: nums.sort((a, b) => a - b), lower, upper };
      },
      valid: (input, ans) => JSON.stringify(ans) === JSON.stringify(answerOf(input)),
    },
    scenes: [task, each, pass, dc],
    compare: {
      nLabel: "broj brojeva u nizu",
      layouts: [["every_third", "svaka treća vrednost, n + 1 rupa"], ["few_gaps", "nedostaju samo dve vrednosti"], ["wide", "rasuti po opsegu od 30 · n"]],
      race: [10, 30, 100],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi ulaz iz zalihe od osam. Meri se i pravljenje izlaza i oslobađanje ulaza. Zadatak dozvoljava do 100 brojeva; 1.000 i 10.000 pokazuju samo kako vreme raste.",
      verdictTitle: "Izabrano: jedan prolaz sa čuvarem",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const pct = (a, b) => num(Math.round((a / b - 1) * 100)), cmp = (r) => (r.divide_conquer >= r.one_pass ? `${pct(r.divide_conquer, r.one_pass)} % sporije` : `${pct(r.one_pass, r.divide_conquer)} % brže`);
        const e = at("every_third", 100), g = at("few_gaps", 100), w = at("wide", 100), g3 = at("few_gaps", 1000);
        const NAMES = { every_third: "svaka treća", few_gaps: "dve rupe", wide: "rasuti" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.filter((r) => r.n <= 100 && r.divide_conquer < r.one_pass * 0.97).map((r) => `n = ${r.n}, ${NAMES[l]}: ${num(Math.round(r.divide_conquer))} prema ${num(Math.round(r.one_pass))} ns (${pct(r.one_pass, r.divide_conquer)} % sporije)`));
        return `<p>Jedan prolaz kroz niz, i rupa se izračuna iz dva broja. Za 100 brojeva sa 101 rupom traje ${num(Math.round(e.one_pass))} ns, a najveći deo toga je pravljenje 101 vektora za izlaz.</p>
        <ul><li><b>Zašto ne podeli pa vladaj:</b> ista složenost u najgorem slučaju, O(n), ali kad rupa ima mnogo radi više posla po broju: za 100 brojeva je ${cmp(e)} kod svake treće vrednosti i ${cmp(w)} kod rasutih. Uz to traži rekurziju.</li>
        <li><b>Zašto ne svaka vrednost:</b> vreme zavisi od širine opsega, a ne od niza. Za 100 rasutih brojeva ${x(w.value_by_value, w.one_pass)} puta sporije, a za opseg od 2 · 10⁹ vrednosti, koji zadatak dozvoljava, bile bi to sekunde.</li>
        <li><b>Gde izabrano gubi:</b> kad rupa skoro nema. ${lost.length ? `${lost.join("; ")}.` : "U ovom merenju za n ≤ 100 nigde više od 3 %."} Preko granice zadatka razlika raste: za 1.000 brojeva sa dve rupe ${num(Math.round(g3.divide_conquer))} prema ${num(Math.round(g3.one_pass))} ns. Ako su podaci veliki i skoro bez rupa, uzmi podeli pa vladaj.</li></ul>`;
      },
      article: [
        ["Tri pitanja", `
          <table><thead><tr><th>rešenje</th><th>šta pita</th><th>vreme</th></tr></thead><tbody>
          <tr><td>svaka vrednost</td><td>da li je ova vrednost u nizu?</td><td>O(R log n)</td></tr>
          <tr><td>jedan prolaz</td><td>šta je između dva susedna broja?</td><td>O(n)</td></tr>
          <tr><td>podeli pa vladaj</td><td>ima li u ovom delu ikakve rupe?</td><td>O(n), a O(k log n) za k rupa</td></tr></tbody></table>
          <p>Prvo radi nad vrednostima, ostala nad brojevima. Pošto brojeva ima najviše 100, a vrednosti do dve milijarde, to je cela razlika.</p>`],
        ["Kada bi podeli pa vladaj bilo bolje", `
          <p>Ako je niz dug, a rupa malo (na primer spisak zauzetih brojeva soba u velikom hotelu, ili id-jevi u bazi posle retkih brisanja), odsecanje preskače skoro ceo niz. Prebaci raspored na „nedostaju samo dve vrednosti“: kriva izabranog raste linearno, a podeli pa vladaj ostaje skoro ravna.</p>`],
        ["U stvarnom programu", `
          <p>Isti postupak daje slobodne termine između zauzetih: zauzeto su opsezi, a ne pojedinačni brojevi, i ${code("next")} postaje kraj poslednjeg zauzetog. Kad se zauzeti opsezi preklapaju, prvo ih treba spojiti, kao u zadatku <a href="../leetcode_0056_merge_intervals/index.html">Merge Intervals (56)</a>.</p>`],
        ["Srodni zadaci", `
          <ul><li><a href="../leetcode_0057_insert_interval/index.html"><b>Insert Interval (57)</b></a>: isti uređen spisak opsega, ali se dodaje, a ne traži šta nedostaje.</li>
          <li><a href="../leetcode_0128_longest_consecutive/index.html"><b>Longest Consecutive Sequence (128)</b></a>: suprotno pitanje, najduži deo <b>bez</b> rupe, nad neuređenim nizom.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prolaz kroz parove susednih</b> (${code("windows(2)")}) uz posebne provere za početak i kraj. Isto što i jedan prolaz, samo sa tri mesta gde se pravi rupa umesto jednog.</li>
          <li><b>Jedan prolaz bez čuvara</b>, sa proverom posle petlje. Probno meren, isto vreme; čuvar je izabran jer je kraći.</li>
          <li><b>Svaka vrednost sa pokazivačem</b> umesto binarne pretrage. Pitanje je O(1), ali petlja i dalje ide kroz ceo opseg, pa je i dalje O(R).</li>
          <li><b>Niz oznaka</b> za sve vrednosti opsega. Za 2 · 10⁹ vrednosti bi to bilo 250 MB čak i u bitovima.</li></ul>`],
      ],
    },
  });
})();
