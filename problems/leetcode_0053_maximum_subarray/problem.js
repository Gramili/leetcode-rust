// Maximum Subarray: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 52, STEP = 68;
  const left = (i, n) => (W - (n * STEP - (STEP - S))) / 2 + i * STEP;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const sg = (v) => (v < 0 ? `−${-v}` : `${v}`);
  const par = (v) => (v < 0 ? `(−${-v})` : `${v}`);
  const plus = (a, v) => `${sg(a)} ${v < 0 ? "−" : "+"} ${Math.abs(v)}`;
  const minus = (a, v) => `${sg(a)} ${v < 0 ? "+" : "−"} ${Math.abs(v)}`;

  // ---------- zajedničko ----------
  /** Nezavisno od scena: svi delovi, zbir iz početka. Vraća prvi najbolji. */
  const solve = (nums) => {
    let out = null;
    for (let a = 0; a < nums.length; a++) for (let b = a; b < nums.length; b++) {
      const sum = nums.slice(a, b + 1).reduce((x, y) => x + y, 0);
      if (!out || sum > out.sum) out = { a, b, sum };
    }
    return out;
  };
  const ROW = 66;
  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const label = (key, y, text, x = 24) => mark.text(key, x, y, text, { cls: "label", size: 15 });
  const formula = (y, text, key = "formula") => (text ? [mark.text(key, W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (nums, state) => nums.map((v, i) => mark.cell("c" + i, left(i, nums.length), ROW, S, S, sg(v), { sub: i, size: 20, state: state(i) }));
  const range = (a, b, n, y, state, key = "range") => mark.link(key, left(a, n), y, left(b, n) + S, y, { state });
  const inside = (r, i) => r && i >= r.a && i <= r.b;
  const where = (r) => (r.a === r.b ? `samo broj na mestu ${r.a}` : `mesta od ${r.a} do ${r.b}`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 230,
    lead: "Dat je niz celih brojeva, i pozitivnih i negativnih. Nađi <b>neprekidan</b> deo sa najvećim zbirom i vrati taj zbir.",
    frames({ nums }) {
      const n = nums.length, r = solve(nums), all = nums.reduce((a, b) => a + b, 0), f = [];
      f.push({ say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Deo može da počne i da se završi bilo gde, ali između ne sme ništa da se preskoči. Mora da ima bar jedan broj.` });
      f.push({ r: { a: 0, b: n - 1 }, state: "compare", text: `zbir celog niza: ${sg(all)}`, say: all === r.sum ? `Ceo niz ima zbir ${sg(all)}. Ovde bolje od toga ne može.` : `Ceo niz ima zbir ${sg(all)}. To nije najbolje: negativni brojevi na krajevima samo smanjuju zbir.` });
      const top = nums.indexOf(Math.max(...nums));
      if (r.a !== r.b) f.push({ r: { a: top, b: top }, state: "compare", text: `najveći broj: ${sg(nums[top])}`, say: `Ni sam najveći broj nije najbolji. Sa susedima se dobija više.` });
      const neg = nums.slice(r.a, r.b + 1).filter((v) => v < 0);
      f.push({ r, state: "found", done: true, answer: r.sum, text: `${nums.slice(r.a, r.b + 1).map((v, i) => (i ? (v < 0 ? ` − ${-v}` : ` + ${v}`) : sg(v))).join("")}${r.a === r.b ? "" : ` = ${sg(r.sum)}`}`, say: r.sum < 0 ? `Svi brojevi su negativni, pa je najbolji deo samo jedan broj, najveći od njih: ${sg(r.sum)}. Prazan deo, sa zbirom 0, nije dozvoljen.` : `Najbolji deo ${r.a === r.b ? `je ${where(r)}` : `su ${where(r)}`}, sa zbirom ${code(sg(r.sum))}.${neg.length ? ` U njemu je i ${neg.map(sg).join(", ")}: negativan broj vredi uzeti kad spaja dva dobra dela.` : ""} Vraća se samo zbir.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      return [counter(f.done ? `odgovor: ${sg(f.answer)}` : `brojeva: ${n}`), ...row(nums, (i) => (inside(f.r, i) ? f.state : f.done ? "dim" : "idle")), ...(f.r ? [range(f.r.a, f.r.b, n, 156, f.state)] : []), ...formula(196, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli dnevnu zaradu: nekad plus, nekad minus. Pita se u kom neprekidnom periodu je ukupna zarada bila najveća, i kolika je. Loš dan unutar perioda se ne može izostaviti.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva ima od 1 do 100.000.</b> Delova je tada oko pet milijardi, pa se ne mogu svi pregledati.</li>
        <li><b>Vrednosti su od −10.000 do 10.000.</b> Najveći mogući zbir je milijarda, i staje u <code>i32</code>.</li>
        <li><b>Deo ima bar jedan broj.</b> Kad su svi brojevi negativni, odgovor je najveći od njih, a ne nula.</li></ul>`],
      ["Zašto nije očigledno", `
        <p>Da su svi brojevi pozitivni, odgovor bi bio ceo niz. Negativni brojevi postavljaju pitanje: da li isplati preći preko njih? To zavisi od toga koliko se dobija sa druge strane.</p>
        <pre>4  −1  2  1      preko −1 se isplati, jer iza njega dolazi 3
1  −3  4         preko −3 se ne isplati, jer se pre njega skupilo samo 1</pre>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Početna vrednost rezultata je 0.</b> Za <code>[−3, −1, −2]</code> se tada vrati 0, a treba −1.</li>
        <li><b>Prekida se kod svakog negativnog broja.</b> Deo se prekida tek kad zbir dovde postane negativan, a ne kad je negativan jedan broj.</li>
        <li><b>Meša se sa podskupom.</b> Brojevi ne smeju da se biraju sa više strana; moraju da budu jedan do drugog.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Za svaki početak probaj svaki kraj", height: 270,
    time: "O(n²)", space: "O(1)",
    lead: "Izabere se početak, pa se brojevi dodaju jedan po jedan. Posle svakog se zbir uporedi sa najboljim do sada. Zatim se početak pomeri za jedan.",
    pro: "Pregleda svaki deo, pa nema šta da se previdi", con: "Za 100.000 brojeva je to pet milijardi sabiranja",
    why: [["Prednost", "Dobra za proveru bržih rešenja na malim nizovima."], ["Mana", "Susedni počeci skoro sve sabiraju ponovo."]],
    frames({ nums }) {
      const n = nums.length, f = []; let best = -Infinity, adds = 0, r = null;
      f.push({ best, adds, hl: ["let mut best = i32::MIN"], say: "Najbolji zbir kreće od najmanjeg <code>i32</code>, a ne od nule. Da je nula, niz samih negativnih brojeva bi dao pogrešan odgovor." });
      for (let a = 0; a < n; a++) {
        const sums = []; let s = 0, up = false, at = a;
        for (let b = a; b < n; b++) { s += nums[b]; adds++; sums.push(s); if (s > best) { best = s; r = { a, b }; up = true; } if (s > sums[at - a]) at = b; }
        const top = sums[at - a];
        f.push({ a, sums, at, best, adds, up, r, hl: ["best = best.max(sum)"], say: a === 0 ? `Početak je mesto 0. Donji red pokazuje zbir posle svakog dodatog broja: prvo ${sg(sums[0])}${n > 1 ? `, pa ${plus(sums[0], nums[1])} = ${sg(sums[1])}, i tako do kraja` : ""}. Od svih je najveći ${sg(top)}. Iz prethodnog zbira se novi dobija jednim sabiranjem, pa treća petlja nije potrebna.` : `Početak je mesto ${a}, gde je ${sg(nums[a])}. Najveći zbir odavde je ${sg(top)}${at > a ? `, do mesta ${at}` : ""}. ${up ? "To je bolje od svega do sada." : `Najbolji ostaje ${sg(best)}.`}` });
      }
      f.push({ best, adds, r, done: true, answer: best, hl: ["for start in 0..nums.len()"], say: `Isprobani su svi počeci. Najveći zbir je ${code(sg(best))}: ${where(r)}. Bilo je ${adds} ${plural(adds, "sabiranje", "sabiranja", "sabiranja")} za ${n} ${plural(n, "broj", "broja", "brojeva")}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`sabiranja: ${f.adds}`), mark.text("best", W - 24, 28, `best: ${isFinite(f.best) ? sg(f.best) : "najmanji i32"}`, { anchor: "end", cls: "strong", size: 16 })];
      m.push(...row(nums, (i) => (f.done ? (inside(f.r, i) ? "found" : "dim") : f.a == null ? "idle" : i < f.a ? "dim" : i === f.a ? "active" : "idle")));
      if (f.sums) m.push(label("ls", 168, "sum: zbir od početka do tog mesta"), ...f.sums.map((v, k) => mark.cell("s" + (f.a + k), left(f.a + k, n), 182, S, 42, sg(v), { size: 18, state: f.a + k === f.at ? (f.up ? "found" : "compare") : "seen" })));
      if (f.done) m.push(range(f.r.a, f.r.b, n, 156, "found"), ...formula(200, `odgovor: ${sg(f.answer)}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Deo niza je određen početkom i krajem. Dve petlje prođu kroz sve parove. Zbir se pritom ne računa iz početka, nego se na prethodni doda još jedan broj.</p>`],
      ["Najsporija varijanta", `
        <p>Kad bi se za svaki par zbir računao iz početka, bila bi potrebna i treća petlja, i vreme bi bilo O(n³). Ta ušteda, da se iz starog rezultata jednim korakom dobije novi, ovde je mala, ali se u sledećim rešenjima koristi do kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Delova ima n · (n + 1) / 2. Za 1.000 brojeva je to pola miliona, a za 100.000 pet milijardi.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Gde je višak posla", `
        <p>Uporedi dva susedna kadra. Zbirovi u donjem redu su isti, samo su svi pomereni za broj koji je ispao sa početka. Najveći među njima je zato uvek na istom mestu, ili je ispao zajedno sa početkom. Računaju se iznova, a ništa novo se ne sazna.</p>`],
      ["Detalji u Rustu", `
        <p><code>&amp;nums[start..]</code> je <a href="../../concepts/isecak.html">isečak</a> od početka do kraja niza. <code>for &amp;x in</code> odmah raspakuje referencu, pa je <code>x</code> običan broj.</p>`],
    ],
  };

  // ---------- 2. podeli pa vladaj ----------
  const LV = 40, TOPY = 146;
  const divide = {
    id: "podeli", tab: "2. Podeli pa vladaj", name: "Podeli pa vladaj", file: "divide", title: "Polovinu opisuju četiri broja", height: 400,
    time: "O(n)", space: "O(log n)",
    lead: "Niz se preseče na pola. Za svaku polovinu se vrate zbir, najbolji početak, najbolji kraj i najbolji deo unutra. Iz dve četvorke se jednim računom dobije četvorka celine.",
    pro: "Polovine su nezavisne, pa mogu da se računaju istovremeno, ili da se zapamte", con: "Više računa po broju, i rekurzija",
    why: [["Prednost", "Posle promene jednog broja popravlja se samo log n četvorki."], ["Mana", "Za jedan prolaz kroz niz je višestruko sporije."]],
    frames({ nums }) {
      const n = nums.length, f = [], nodes = [];
      const depth = (k) => (k <= 1 ? 0 : 1 + depth(k - Math.floor(k / 2))), H = depth(n);
      const snap = (o) => f.push({ nodes: nodes.map((x) => ({ ...x })), H, ...o });
      snap({ a: 0, b: n - 1, hl: ["fn solve(nums: &[i32]) -> Part {"], say: "Funkcija dobije deo niza, a vrati četiri broja: zbir svega, najbolji zbir od leve ivice, najbolji zbir do desne ivice, i najbolji bilo gde unutra." });
      let first = true, merges = 0;
      const walk = (a, b, d) => {
        if (a === b) {
          const x = nums[a], p = { a, b, total: x, prefix: x, suffix: x, best: x };
          if (first) { first = false; snap({ a, b, leaf: true, now: p, hl: ["if let &[x] = nums {"], say: `Deljenjem se stigne do jednog broja, ${sg(x)}. Deo mora da ima bar jedan broj, pa je odgovor na sva četiri pitanja on sam, i kad je negativan.` }); }
          return p;
        }
        const m = a + Math.floor((b - a + 1) / 2), l = walk(a, m - 1, d + 1), r = walk(m, b, d + 1);
        const p = { a, b, d, total: l.total + r.total, prefix: Math.max(l.prefix, l.total + r.prefix), suffix: Math.max(r.suffix, r.total + l.suffix), best: Math.max(l.best, r.best, l.suffix + r.prefix) };
        const cross = l.suffix + r.prefix, over = cross > l.best && cross > r.best; nodes.push(p); merges++;
        snap({ a, b, m, l, r, now: p, hl: ["best: l.best.max(r.best).max(l.suffix + r.prefix)"], say: `${merges === 1 ? "Spajaju se dve polovine. Najbolji deo je ili u levoj, ili u desnoj, ili prelazi preko sredine. Ako prelazi, sastoji se od najboljeg kraja leve i najboljeg početka desne. " : ""}Mesta ${a} do ${b}: levo ${sg(l.best)}, desno ${sg(r.best)}, preko sredine ${plus(l.suffix, r.prefix)} = ${sg(cross)}. Najbolje je ${sg(p.best)}${over ? ", preko sredine" : ""}.` });
        return p;
      };
      const all = walk(0, n - 1, 0), r = solve(nums);
      snap({ a: 0, b: n - 1, range: r, done: true, answer: all.best, now: all, hl: ["solve(&nums).best"], say: `Za ceo niz je najbolji zbir ${code(sg(all.best))}: ${where(r)}. Ostala tri broja su bila potrebna samo usput, za spajanje. Spajanja je bilo ${merges}, uvek za jedno manje nego brojeva.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.done ? `odgovor: ${sg(f.answer)}` : "broj u okviru: najbolji deo unutra")], end = TOPY + f.H * LV;
      m.push(...row(nums, (i) => (f.done ? (inside(f.range, i) ? "found" : "dim") : i < f.a || i > f.b ? "dim" : f.m == null ? "active" : i < f.m ? "active" : "compare")));
      for (const p of f.nodes) { const on = !f.done && f.now && p.a === f.now.a && p.b === f.now.b; m.push(mark.cell(`n${p.a}-${p.b}`, left(p.a, n), TOPY + (f.H - 1 - p.d) * LV, left(p.b, n) + S - left(p.a, n), 32, sg(p.best), { size: 17, state: on || (f.done && p.d === 0) ? "found" : f.l && ((p.a === f.a && p.b === f.m - 1) || (p.a === f.m && p.b === f.b)) ? (p.a === f.a ? "active" : "compare") : "seen" })); }
      const line = (k, name, p, y, state) => [label("z" + k, y, name, 60), ...[["zbir", p.total], ["početak", p.prefix], ["kraj", p.suffix], ["najbolji", p.best]].map(([t, v], q) => mark.text(`z${k}${q}`, 190 + q * 130, y, `${t}: ${sg(v)}`, { cls: state, size: 16 }))];
      if (f.l) m.push(...line("l", "levo", f.l, end + 28, "label"), ...line("r", "desno", f.r, end + 52, "label"));
      if (f.now) m.push(...line("x", f.leaf ? "jedan broj" : "zajedno", f.now, end + 78, "strong"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ovo je <a href="../../concepts/podeli-pa-vladaj.html">podeli pa vladaj</a>. Najbolji deo celog niza je na jednom od tri mesta: ceo u levoj polovini, ceo u desnoj, ili prelazi preko sredine. Prva dva slučaja reši rekurzija.</p>
        <p>Deo koji prelazi preko sredine se sastoji od dva nezavisna komada: najboljeg koji se završava na desnoj ivici leve polovine, i najboljeg koji počinje na levoj ivici desne. Njihov zbir je treći kandidat.</p>`],
      ["Zašto baš četiri broja", `
        <p>Za spajanje su potrebni najbolji početak i najbolji kraj. Ali i njih neko mora da izračuna za spojeni deo. Najbolji početak celine ili ostaje u levoj polovini, ili pređe <b>celu</b> levu i nastavi u desnu. Zato treba i zbir leve.</p>
        <pre>total  = l.total + r.total
prefix = max(l.prefix, l.total + r.prefix)
suffix = max(r.suffix, r.total + l.suffix)
best   = max(l.best, r.best, l.suffix + r.prefix)</pre>
        <p>Sa ta četiri broja krug je zatvoren: iz dve četvorke se dobija treća, i više ništa o polovinama ne treba pamtiti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Spajanja ima n − 1, i svako ima stalan broj računa. To je višestruko više posla po broju nego u rešenjima sa jednim prolazom, pa je i sporije.</p>
        <p><b>Memorija, O(log n).</b> Toliko je duboka rekurzija: 17 nivoa za 100.000 brojeva.</p>
        <p>Poznatija varijanta vraća samo najbolji zbir, a deo preko sredine traži petljom od sredine ka krajevima. Ona je O(n log n), jer se na svakom nivou ponovo pročita ceo niz.</p>`],
      ["Kada se isplati", `
        <p>Četvorke mogu da se sačuvaju u stablu. Kad se promeni jedan broj, ponovo se računaju samo četvorke delova koji ga sadrže, a njih je oko log n. Isto tako se brzo odgovara i na pitanje za bilo koji odsečak niza. Takva struktura se zove segmentno stablo. Jedan prolaz kroz niz to ne ume.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>if let &amp;[x] = nums</code> je <a href="../../concepts/sabloni-isecaka.html">šablon isečka</a>: odgovara samo isečku sa tačno jednim elementom, i odmah ga daje.</li>
        <li><code>split_at</code> vraća dva pogleda u isti niz. Ništa se ne kopira.</li>
        <li>Struktura i pomoćna funkcija su unutar glavne, pa se rešenje može nalepiti na sajt bez izmena.</li></ul>`],
    ],
  };

  // ---------- 3. Kadane ----------
  const kadane = {
    id: "kadane", tab: "3. Kadane", name: "Kadaneov algoritam", file: "kadane", title: "Nastavi prethodni deo ili kreni ispočetka", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Za svako mesto se računa najbolji zbir dela koji se završava <b>baš tu</b>. Ako je prethodni takav zbir negativan, odbacuje se i kreće se od sadašnjeg broja.",
    pro: "Najpoznatije rešenje, i lako se menja za srodne zadatke", con: "Svaki zbir čeka prethodno poređenje, pa je malo sporije od razlike zbirova",
    why: [["Prednost", "Jedno pitanje po broju: da li ono iza mene pomaže?"], ["Zamka", "Rezultat ne sme da krene od nule."]],
    frames({ nums }) {
      const n = nums.length, f = [], e = []; let best = -Infinity, ending = 0, from = 0, r = null;
      f.push({ e: [], best, hl: ["let start = (i32::MIN, 0)"], say: "Kroz niz se nose dva broja. Prvi je najbolji zbir do sada, i još ga nema. Drugi je najbolji zbir koji se završava na prethodnom mestu. Pre prvog broja je on 0." });
      let kept = 0, reset = 0;
      nums.forEach((x, i) => {
        const before = ending, cut = before < 0 || i === 0; if (before < 0) from = i;
        ending = Math.max(before, 0) + x; e.push(ending);
        const up = ending > best; if (up) { best = ending; r = { a: from, b: i }; }
        const text = before < 0 ? `prethodni je ${sg(before)} < 0, kreni od ${sg(x)}` : i ? `${plus(before, x)} = ${sg(ending)}` : `${sg(ending)}`;
        const why = i === 0 ? `Prvi broj je ${sg(x)}. Iza njega nema ničega, pa je to i zbir koji se tu završava.` : before < 0 ? `Prethodni zbir je ${sg(before)}. ${reset++ ? "Opet bi samo smetao" : `Sa njim bi se dobilo ${plus(before, x)} = ${sg(before + x)}, a bez njega ${sg(x)}. Negativan zbir samo odmaže, ma šta došlo posle`}, pa novi deo počinje na mestu ${i}.` : `Prethodni zbir je ${sg(before)}${before === 0 ? ", pa ne smeta" : ", dakle pomaže"}. Deo se nastavlja i zbir je ${sg(ending)}.${x < 0 && ending >= 0 && !kept++ ? " Broj je negativan, ali zbir nije pao ispod nule, pa se deo ne prekida." : ""}`;
        f.push({ i, from, e: [...e], best, up, cut, r: { a: from, b: i }, text, hl: ["let ending = ending.max(0) + x"], say: `${why} ${up ? `Najbolji zbir je sada ${sg(best)}.` : ""}` });
      });
      f.push({ e, best, r, done: true, answer: best, text: `odgovor: ${sg(best)}`, hl: ["let (best, _) = nums.iter().fold(start, |(best, ending), &x| {"], say: `Najbolji deo mora negde da se završi, a pregledan je najbolji za svaki mogući kraj. Najveći od njih je ${code(sg(best))}: ${where(r)}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.done ? `odgovor: ${sg(f.answer)}` : `best: ${isFinite(f.best) ? sg(f.best) : "još ga nema"}`)];
      m.push(...row(nums, (i) => (f.done ? (inside(f.r, i) ? "found" : "dim") : i === f.i ? "active" : inside(f.r, i) ? "compare" : f.i != null && i < f.i ? "dim" : "idle")));
      if (f.r) m.push(range(f.r.a, f.r.b, n, 156, f.done ? "found" : "compare"));
      m.push(label("le", 184, "ending: najbolji zbir koji se završava na tom mestu"));
      nums.forEach((_, i) => m.push(mark.cell("e" + i, left(i, n), 198, S, 42, f.e[i] == null ? "" : sg(f.e[i]), { size: 18, state: f.e[i] == null ? "ghost" : f.done ? (i === f.r.b ? "found" : "seen") : i === f.i ? (f.up ? "found" : "active") : "seen" })));
      return [...m, ...formula(274, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se odmah traži najbolji deo, postavlja se uže pitanje: koliki je najbolji zbir dela koji se završava <b>baš na ovom mestu</b>? Za to postoje samo dve mogućnosti: deo je sam sadašnji broj, ili je sadašnji broj dodat na najbolji deo koji se završava na prethodnom mestu.</p>
        <pre>ending[i] = max(ending[i − 1], 0) + nums[i]</pre>
        <p>Odgovor je najveći od tih brojeva, jer svaki deo negde mora da se završi. Ovo je <a href="../../concepts/kadaneov-algoritam.html">Kadaneov algoritam</a>.</p>`],
      ["Zašto sme da se odbaci negativan zbir", `
        <p>Neka je najbolji zbir do prethodnog mesta negativan. Bilo koji deo koji bi ga uključio imao bi manji zbir nego isti taj deo bez njega. To važi bez obzira na brojeve koji tek dolaze, pa se odluka nikad ne popravlja.</p>
        <p>Obrnuto, dok je zbir nula ili više, odbacivanje ne može da donese ništa.</p>`],
      ["Odakle dolazi", `
        <p>Može da se gleda kao <a href="../../concepts/dinamicko-programiranje.html">dinamičko programiranje</a> u kom je tabela svedena na jedan broj, jer svako polje zavisi samo od prethodnog. Donji red na slici je ta tabela. U kodu se ne čuva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za svaki broj dva poređenja i jedno sabiranje. Bolje ne može: svaki broj mora da se pročita bar jednom.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/fold.html"><code>fold</code></a> nosi stanje kroz ceo niz. Stanje je ovde par, pa funkcija dobije stari par i broj, a vrati novi par.</li>
        <li><code>ending.max(0) + x</code> je kraće od <code>if</code>, i prevodilac ga prevede bez grananja.</li>
        <li><code>let (best, _)</code> uzima prvi broj iz konačnog para. Drugi više nije potreban.</li>
        <li>Isto može i običnom petljom sa dve promenljive.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Najbolji od nule.</b> Za niz samih negativnih brojeva bi ispalo 0.</li>
        <li><b>Kad treba i sam deo</b>, a ne samo zbir, pamti se gde je poslednji put krenulo ispočetka, i to mesto se zapiše kad se nađe bolji zbir.</li></ul>`],
    ],
  };

  // ---------- 4. najmanji zbir pre ----------
  const bound = (k, n) => left(0, n) + k * STEP - (STEP - S) / 2;
  const prefix = {
    id: "najmanji_pre", tab: "4. Razlika zbirova", name: "Razlika zbirova", file: "lowest_prefix", best: true, technique: ["Prefix sums"], title: "Zbir dovde, bez najgoreg početka", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Zbir dela je razlika dva zbira od početka niza. Zato je za svaki kraj dovoljno znati najmanji zbir pre njega, i taj oduzeti.",
    pro: "Dva nezavisna lanca računa, pa procesor radi oba istovremeno", con: "Zbir raste sa celim nizom, pa kod većih vrednosti pre izađe iz opsega tipa",
    why: [["Zašto je izabrano", "Ista složenost i memorija kao kod Kadanea, a u merenju najbrže."], ["Zamka", "Najmanji zbir se popravlja tek posle računanja, inače bi deo mogao da bude prazan."]],
    frames({ nums }) {
      const n = nums.length, f = [], p = [0]; let sum = 0, low = 0, at = 0, best = -Infinity, r = null, cheap = 0;
      f.push({ p: [0], at: 0, low, best, hl: ["let (mut sum, mut lowest) = (0, 0)"], say: "Donji red su zbirovi od početka, i stoje <b>između</b> brojeva. Pre prvog broja zbir je 0. To je za sada i najmanji." });
      nums.forEach((x, i) => {
        sum += x; p.push(sum); const cand = sum - low, up = cand > best, used = at; if (up) { best = cand; r = { a: at, b: i }; }
        const lower = sum < low, old = low; if (lower) { low = sum; at = i + 1; }
        f.push({ i, p: [...p], used, at: used, low: old, best, up, r: { a: used, b: i }, text: `${minus(sum, old)} = ${sg(cand)}`, hl: ["best = best.max(sum - lowest)", ...(lower ? ["lowest = lowest.min(sum)"] : [])],
          say: `${i === 0 ? `Posle broja ${sg(x)} zbir od početka je ${sg(sum)}. ` : `Zbir dovde je ${sg(sum)}. `}${i === 0 ? `Oduzima se najmanji zbir pre njega, ${sg(old)}, i ostaje ${sg(cand)}: zbir dela koji se ovde završava.` : `Najmanji ranije je ${sg(old)}${used ? `, posle mesta ${used - 1}` : ", sa samog početka"}, pa je najbolji deo koji se ovde završava ${minus(sum, old)} = ${sg(cand)}.`} ${up ? `To je najbolje do sada.` : `Najbolji ostaje ${sg(best)}.`}${lower ? ` ${cheap++ ? `Novi najmanji zbir je ${sg(sum)}.` : `Zbir ${sg(sum)} je manji od svih ranijih, pa postaje najmanji. Deo koji kreće odavde odbacuje sve levo.`}` : ""}` });
      });
      f.push({ p, at: r.a, done: true, best, answer: best, r, text: `${minus(p[r.b + 1], p[r.a])} = ${sg(best)}`, hl: ["for x in nums {"], say: `Najveća razlika je ${code(sg(best))}, između zbira ${sg(p[r.a])} i kasnijeg zbira ${sg(p[r.b + 1])}. Između njih ${r.a === r.b ? "je samo broj" : "su mesta od"} ${r.a === r.b ? `na mestu ${r.a}` : `${r.a} do ${r.b}`}. Nijedan zbir nije morao da se čuva, dovoljan je bio najmanji.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.done ? `odgovor: ${sg(f.answer)}` : `best: ${isFinite(f.best) ? sg(f.best) : "još ga nema"}`)], now = f.done ? f.r.b + 1 : f.i == null ? 0 : f.i + 1;
      m.push(...row(nums, (i) => (f.done ? (inside(f.r, i) ? "found" : "dim") : inside(f.r, i) ? (i === f.i ? "active" : "compare") : f.i != null && i < f.i ? "dim" : "idle")));
      if (f.r) m.push(range(f.r.a, f.r.b, n, 156, f.done || f.up ? "found" : "compare"));
      m.push(label("lp", 184, "sum: zbir svih brojeva levo od tog mesta"));
      for (let k = 0; k <= n; k++) { const v = f.p[k]; m.push(mark.cell("p" + k, bound(k, n) - 24, 198, 48, 40, v == null ? "" : sg(v), { size: 17, state: v == null ? "ghost" : k === f.at && (k !== now || !f.i) ? "compare" : k === now ? (f.done || f.up ? "found" : "active") : "seen" })); }
      m.push(mark.pointer("lowest", bound(f.at, n), 244, "lowest", { state: "compare" }));
      return [...m, ...formula(308, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Neka je <code>P[k]</code> zbir prvih k brojeva. Zbir dela od mesta a do mesta b je razlika dva takva zbira, jer se zajednički početak poništi:</p>
        <pre>niz            −2   1  −3   4  −1   2   1  −5   4
P           0  −2  −1  −4   0  −1   1   2  −3   1
                        ^               ^
deo  4 −1 2 1   =   P[7] − P[3]   =   2 − (−4)   =   6</pre>
        <p>To su <a href="../../concepts/prefiksni-zbirovi.html">prefiksni zbirovi</a>. Najveći zbir dela je dakle najveća razlika između jednog zbira i nekog <b>ranijeg</b>.</p>`],
      ["Zašto je dovoljan najmanji", `
        <p>Za izabran kraj je prvi sabirak razlike određen. Razlika je najveća kad se oduzme najmanji raniji zbir. On se održava usput, jednim poređenjem po broju, pa se zbirovi ne moraju čuvati u nizu.</p>
        <p>Isti postupak rešava i zadatak „kupi pa prodaj“: cena je zbir, a traži se najveća razlika između kasnije i ranije cene.</p>`],
      ["Veza sa Kadaneom", `
        <p>Dva rešenja računaju istu stvar. U svakom trenutku je <code>ending = sum − lowest</code>. Kad Kadane odbaci negativan zbir i krene ispočetka, ovde <code>sum</code> postane novi najmanji.</p>
        <p>Razlika je u tome šta se nosi iz koraka u korak. Kadane nosi jedan broj i za njega radi poređenje, pa sabiranje, i svaki korak čeka oba. Ovde su <code>sum</code> i <code>lowest</code> odvojeni. Sledeći zbir čeka samo prethodno sabiranje, a poređenja idu pored njega.</p>`],
      ["Redosled naredbi", `
        <p>Prvo se računa razlika, pa se tek onda popravlja najmanji. Obrnuto bi od zbira moglo da se oduzme on sam. To je prazan deo sa zbirom 0, i za niz samih negativnih brojeva bi odgovor bio pogrešan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedno sabiranje, jedno oduzimanje i dva poređenja po broju.</p>
        <p><b>Memorija, O(1).</b> Pamte se tri broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for x in nums</code> troši vektor i daje same brojeve, bez referenci.</li>
        <li>Zbir od početka može da bude veći od svakog zbira dela. Ovde je najviše milijarda po apsolutnoj vrednosti, a razlika isto toliko, pa <code>i32</code> dostaje. Za veće vrednosti bi trebalo <code>i64</code>.</li></ul>`],
    ],
  };

  LC.start({
    number: 53, title: "Maximum Subarray", difficulty: "Srednje", url: "https://leetcode.com/problems/maximum-subarray/",
    meta: {
      date: "2026-12-13",
      card: "najduzi-deo",
      summary: "Nađi neprekidan deo niza sa najvećim zbirom.",
      topics: ["Array"],
      techniques: ["Brute force", "Divide and conquer", "Recursion", "Dynamic programming", "Kadane's algorithm", "Prefix sums"],
      structures: ["Vec"],
      rust: ["fold", "Slice", "Slice patterns", "i32::MIN and i32::MAX"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }],
      presets: [
        { label: "LeetCode 1", values: { nums: "-2, 1, -3, 4, -1, 2, 1, -5, 4" } },
        { label: "Dva dobra dela, loš most", values: { nums: "5, 2, -9, 3, 1, 4, -2" } },
        { label: "Dva dobra dela, isplativ most", values: { nums: "5, 2, -4, 3, 1, 4, -2" } },
        { label: "Svi negativni", values: { nums: "-8, -3, -6, -2, -5, -4" } },
        { label: "LeetCode 3: skoro ceo niz", values: { nums: "5, 4, -1, 7, 8" } },
        { label: "Samo jedan broj", values: { nums: "-7" } },
      ],
      parse(v) {
        const nums = v.nums.replaceAll("−", "-").split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); if (Math.abs(+t) > 99) throw new Error("nums: za prikaz treba brojevi između −99 i 99."); return +t + 0; });
        if (!nums.length || nums.length > 9) throw new Error("nums: za prikaz treba od 1 do 9 brojeva.");
        return { nums };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), low = r(3) ? 9 : 12;
        return { nums: Array.from({ length: 1 + r(9) }, () => r(13) - low + (low === 9 ? 3 : 0)) };
      },
      valid: ({ nums }, ans) => ans === solve(nums).sum,
    },
    scenes: [task, brute, divide, kadane, prefix],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["random", "nasumične vrednosti"], ["rising", "većina pozitivna"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje i oslobađanje ulaza se ne mere. Gruba sila je merena do 10.000 brojeva.",
      verdictTitle: "Izabrano: razlika zbirova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const r = at("random", 100000), m = at("random", 10000), pct = Math.round((r.kadane / r.lowest_prefix - 1) * 100);
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.filter((q) => q.kadane < q.lowest_prefix * 0.97).map((q) => `${num(q.n)} brojeva, ${l === "random" ? "nasumične vrednosti" : "većina pozitivna"}: ${x(q.kadane)} prema ${x(q.lowest_prefix)} ns`));
        return `<p>Jedan prolaz i tri broja u memoriji. Za 100.000 brojeva, koliko zadatak dozvoljava, traje ${us(r.lowest_prefix)} µs.</p>
        <ul><li><b>Zašto ne Kadane:</b> ista složenost, ista memorija i ista dužina koda. Za 100.000 brojeva traje ${us(r.kadane)} µs, dakle ${pct > 0 ? `${pct} % duže` : "praktično isto"}. To je jedini razlog. Kadane je poznatiji i lakše se prilagođava, pa je na razgovoru za posao jednako dobar odgovor.</li>
        <li><b>Zašto ne podeli pa vladaj:</b> i ono je O(n), ali sa mnogo više računa po broju, pa je ${x(r.divide / r.lowest_prefix)} puta sporije. Isplati se tek kad se niz menja, a pitanje ponavlja.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²). Za 10.000 brojeva traje ${x(m.brute_force / 1e6)} ms, ${num(Math.round(m.brute_force / m.lowest_prefix / 100) * 100)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `od Kadanea na: ${lost.join("; ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Isti broj koraka, različito vreme", `
          <p>Kadane i razlika zbirova rade skoro iste operacije: jedno sabiranje i dva poređenja, odnosno jednu operaciju više. Ipak ono sa više operacija nije sporije.</p>
          <p>Procesor obrađuje više naredbi istovremeno, ali samo ako jedna ne čeka rezultat druge. Kod Kadanea svaki korak čeka prethodni <code>ending</code>, a da bi se on dobio treba i poređenje i sabiranje. Taj lanac određuje najkraće moguće vreme. Kod razlike zbirova lanci su kraći i idu jedan pored drugog.</p>`],
        ["Da li raspored vrednosti menja nešto", `
          <p>Prebaci raspored iznad grafikona: linije ostaju skoro iste. Nijedno od četiri rešenja nema grananje koje zavisi od vrednosti, jer se <code>max</code> i <code>min</code> prevode u naredbe bez skoka. Zato ovde nema ulaza koji je „težak“.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Samo zbir, jednom:</b> razlika zbirova ili Kadane, svejedno.</li>
          <li><b>Srodni zadaci:</b> Kadane. Na primer za najveći proizvod dela (zadatak 152) se uz najveći pamti i najmanji, a za kružni niz (918) se traži i najmanji zbir.</li>
          <li><b>Delovi sa zadatim uslovom</b>, na primer zbirom tačno k (zadatak 560) ili dužinom bar k: prefiksni zbirovi, uz mapu ili red.</li>
          <li><b>Niz se menja, a pitanje ponavlja:</b> četiri broja po delu, u stablu.</li>
          <li><b>Obrada na više jezgara:</b> podeli pa vladaj, jer su polovine nezavisne.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tri petlje, O(n³).</b> Gruba sila koja svaki zbir računa iz početka. Ista ideja, samo sa više posla.</li>
          <li><b>Podeli pa vladaj sa petljom preko sredine, O(n log n).</b> To je oblik koji se najčešće viđa u knjigama. Prikazan je bolji, sa četiri broja.</li>
          <li><b>Kadane sa tabelom.</b> Čuva <code>ending</code> za svako mesto, pa na kraju traži najveći. Ista ideja, uz O(n) memorije.</li>
          <li><b>Prefiksni zbirovi u nizu.</b> Prvo se izračunaju svi, pa se traži najveća razlika. Ovde je to spojeno u jedan prolaz.</li></ul>`],
      ],
    },
  });
})();
