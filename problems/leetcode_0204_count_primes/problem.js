// Count Primes: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const primesText = (n) => `${n} ${plural(n, "prost", "prosta", "prostih")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  /** Duži spisak: prva tri i poslednji. */
  const some = (xs) => (xs.length > 5 ? `${xs.slice(0, 3).join(", ")}, …, ${xs.at(-1)}` : join(xs));
  const range = (a, b, by = 1) => Array.from({ length: Math.max(0, Math.ceil((b - a) / by)) }, (_, i) => a + i * by);
  const MAX_N = 100, COLS = 10;

  // ---------- račun ----------
  /** Najmanji činilac veći od 1; prost broj je sam svoj. */
  const least = (m) => range(2, m + 1).find((d) => m % d === 0);
  const prime = (m) => m > 1 && least(m) === m;
  const below = (n) => range(0, n).filter(prime).length;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  const CW = 58, RH = 37, X0 = 66;
  const spot = (i, y0) => [X0 + (i % COLS) * CW, y0 + Math.floor(i / COLS) * RH];
  const cell = (key, i, y0, t, state) => { const [x, y] = spot(i, y0); return mark.cell(key, x, y, CW - 6, RH - 6, t, { size: 16, state }); };
  /** Svi brojevi od 1 do n − 1, i sam n kao isprekidano polje van računa. */
  const all = (n, look) => [...range(1, n).map((m) => cell("m" + m, m - 1, 34, m, look(m))), ...(n > 0 ? [cell("limit", n - 1, 34, n, "ghost")] : [])];
  /** Samo neparni: mesto i je broj 2i + 1. */
  const odds = (n, look, y0 = 34) => range(0, Math.floor(n / 2)).map((i) => cell("o" + i, i, y0, 2 * i + 1, look(2 * i + 1, i)));
  const chips = (key, y, items, w = 48) => items.map(([id, t, state], i) => mark.cell(key + id, X0 + i * (w + 4), y, w, 30, t, { size: 13, state }));
  /** Kratki ulazi, na kojima nijedno rešenje nema šta da radi. */
  const tooSmall = (n) => `Ispod ${n} nema nijednog prostog broja, jer je najmanji 2, a ${n === 2 ? "sama granica se ne broji" : "i on je veći od granice"}.`;
  const tiny = (n, hl, why) => [
    { tiny: 0, hl, say: n === 0 ? "Granica je 0: ispod nje nema nijednog broja koji bi se ispitivao." : `Granica je ${n}. ${tooSmall(n)}` },
    { tiny: 1, done: true, answer: 0, hl, say: `Odgovor je <b>0</b>.${why ? ` ${why}` : ""}` },
  ];
  const drawTiny = (f, n) => [...all(n, () => "idle"), center("c", 150, f.done ? "odgovor: 0" : `prostih ispod ${n} nema`)];

  // ---------- 0. zadatak ----------
  const COLORS = { 2: "compare", 3: "active", 5: "compare", 7: "active" };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Složene brojeve odaju mali činioci", height: 470,
    lead: "Dat je ceo broj <code>n</code>. Vrati koliko ima prostih brojeva <b>strogo manjih</b> od <code>n</code>. Prost broj je veći od 1, i deljiv je samo sa 1 i sa samim sobom.",
    frames({ n }) {
      if (n <= 2) return tiny(n);
      const f = [], ans = below(n), ps = range(2, n).filter((p) => prime(p) && p * p < n), gone = [];
      f.push({ gone: [], say: `Brojevi od 1 do ${n - 1}. Polje ${n} je isprekidano, jer se granica <b>ne broji</b>${prime(n) ? `, iako je ${n} i sam prost` : ""}. Ni 1 se ne broji: prost broj mora da bude veći od 1.` });
      for (const p of ps) {
        const fresh = range(p * p, n, p).filter((m) => !gone.includes(m)), old = range(2 * p, n, p).filter((m) => gone.includes(m));
        f.push({ p, gone: [...gone], fresh, say: p === 2 ? `Svaki umnožak broja 2, osim njega samog, ima činilac 2 i nije prost. To su ${some(fresh)}: odjednom otpada skoro polovina.`
          : `Umnošci broja ${p}. ${fresh.length > 1 ? `Novi su ${some(fresh)}` : `Nov je samo ${fresh[0]}`}, a ${some(old)} ${old.length > 1 ? "su već otpali" : "je već otpao"} sa manjim činiocem. Prvi nov je baš ${p} · ${p} = ${p * p}, jer svaki manji umnožak ima i činilac manji od ${p}.` });
        gone.push(...fresh);
      }
      const next = range(2, 200).find((p) => prime(p) && p * p >= n);
      f.push({ gone: [...gone], stop: next, say: `${next === 2 ? "Najmanji" : "Sledeći"} prost broj je ${next}. Njegov prvi nov umnožak bi bio ${next} · ${next} = ${next * next}, a to nije ispod ${n}. <b>Zato je dovoljno gledati činioce do korena iz n.</b> Ako je m = a · b, oba činioca ne mogu da budu veća od korena.` });
      f.push({ gone: [...gone], done: true, answer: ans, say: `Sve što nije otpalo je prosto: ${some(range(2, n).filter(prime))}. Odgovor je <b>${ans}</b>.${prime(n) ? ` Da je pitanje „do ${n}, uključujući i njega“, bilo bi ${ans + 1}.` : ""}` });
      return f;
    },
    draw(f, { n }) {
      if (n <= 2) return drawTiny(f, n);
      const out = all(n, (m) => (f.fresh?.includes(m) ? COLORS[f.p] : m === f.p ? "found" : f.gone.includes(m) || m === 1 ? "dim" : f.done ? "found" : "idle"));
      out.push(center("c", 446, f.done ? `odgovor: ${f.answer}` : f.stop ? `${f.stop} · ${f.stop} = ${f.stop * f.stop} ≥ ${n}` : f.p ? `umnošci broja ${f.p}, od ${f.p * f.p}` : `n = ${n}`));
      return out;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>n = 10  ->  4   (2, 3, 5, 7)
n = 0   ->  0
n = 1   ->  0</pre>`],
      ["Ključno zapažanje", `
        <p>Da li je <b>jedan</b> broj prost, nije lako videti. Ali <b>umnošci</b> se nabrajaju bez ikakvog računa, samo skakanjem. Zato je lakše izbaciti sve složene brojeve nego tražiti proste. Ono što ostane je odgovor.</p>`],
      ["Dokle treba ići", `
        <p>Ako je m = a · b, manji od ta dva činioca nije veći od korena iz m. Svaki složen broj ispod n zato ima činilac ispod korena iz n. Za n = 5.000.000 je koren oko 2.236, a prostih do njega ima samo 331.</p>`],
      ["Šta zadatak garantuje", `
        <p>${code("0 <= n <= 5 · 10^6")}. Granica je dovoljno velika da se na probnom deljenju gubi vreme, a dovoljno mala da cela tabela stane u memoriju.</p>`],
      ["Zamke", `
        <ul><li><b>Granica je isključena.</b> Za n = 53 je odgovor 15, iako je 53 prost.</li>
        <li><b>n je 0, 1 ili 2.</b> Odgovor je 0. Niz dužine n tada nema mesta 0 i 1, pa bi upis „0 i 1 nisu prosti“ prekinuo program.</li>
        <li><b>Broj 1</b> nije prost.</li>
        <li><b>Kvadrat prostog broja</b>, kao 49, ima samo jedan činilac između 1 i sebe. Ko stane pre korena, proglasi ga prostim.</li></ul>`],
    ],
  };

  // ---------- 1. probno deljenje ----------
  /** Delioci koje petlja isproba za broj k. */
  const tried = (k) => { const out = []; for (let d = 2; d * d <= k; d++) { out.push(d); if (k % d === 0) break; } return out; };
  const trial = {
    id: "deljenje", tab: "1. Probno deljenje", name: "Probno deljenje", file: "trial_division", technique: ["Brute force"], title: "Svaki broj ispitaj posebno", height: 500,
    time: "O(n√n)", space: "O(1)",
    lead: "Za svaki broj ispod granice redom se isprobaju delioci od 2 naviše. Ako nijedan do korena ne deli broj, on je prost.",
    pro: "Ne troši memoriju, i najbolji je kad treba ispitati samo jedan broj", con: "Ništa naučeno o jednom broju ne pomaže sledećem; na granici zadatka traje sekundama",
    why: [["Prednost", "Radi i za broj koji je prevelik da bi sito do njega stalo u memoriju."], ["Mana", "Prosti brojevi su najskuplji: za njih se isproba svaki delilac do korena."]],
    frames({ n }) {
      const LOOP = ["(2..).take_while(|d| d * d <= k).all(|d| k % d != 0)"], COUNT = ["(2..n).filter(|&k| is_prime(k)).count() as i32"];
      if (n <= 2) return tiny(n, COUNT, "Opseg 2..n je prazan, pa poseban uslov nije potreban.");
      const ks = range(2, n), top = ks.filter(prime).at(-1), f = [], cost = (k) => ks.filter((m) => m <= k).reduce((s, m) => s + tried(m).length, 0);
      f.push({ upto: 1, hl: COUNT, say: `${n > 3 ? `Ispituju se redom brojevi od 2 do ${n - 1}, svaki za sebe` : "Ispituje se samo broj 2"}. Dole će stajati isprobani delioci i ostaci.` });
      const show = [...new Set([2, 3, 4, 9, 25, 35, 49, top, n - 1])].filter((k) => k > 1 && k < n).sort((a, b) => a - b);
      let was = 1, squares = 0;
      for (const k of show) {
        const t = tried(k), skip = k - was - 1, ok = prime(k), root = Math.sqrt(k), exact = Number.isInteger(root) && prime(root);
        f.push({ upto: k, k, hl: LOOP, say: `${skip ? `${skip === 1 ? `Broj ${k - 1} je ispitan` : skip === 2 ? `Brojevi ${was + 1} i ${k - 1} su ispitani` : `Brojevi od ${was + 1} do ${k - 1} su ispitani`} na isti način. ` : ""}${!t.length ? (k === 3 ? "Ni za 3 nema delilaca za probu: 2 · 2 je veće i od 3. Prost je." : `Za ${k} nema šta da se proba: već je 2 · 2 = 4 veće od ${k}. Spisak delilaca je prazan, pa je ${k} prost.`)
          : ok ? `Za ${k} ${t.length > 1 ? `su isprobani svi delioci do ${t.at(-1)}, i nijedan ga ne deli` : `je isproban samo ${t[0]}, i ne deli ga`}. Sledeći bi bio ${t.at(-1) + 1}, a ${t.at(-1) + 1} · ${t.at(-1) + 1} je veće od ${k}. Zato je prost.`
            : exact && squares++ ? `${k} = ${root} · ${root}: opet ga nalazi tek poslednji dozvoljeni delilac, baš sam koren.` : exact ? `${k} = ${root} · ${root}. Otkrije ga tek poslednji dozvoljeni delilac. Zato uslov mora da bude ${code("d * d <= k")}: sa znakom ${code("<")} bi ${k} ispao prost.` : `${k} je deljivo sa ${t.at(-1)}${t.length === 1 ? ", već prvim deliocem. Kod složenih brojeva se obično brzo stane." : `. Provera staje posle ${t.length} deljenja.`}`}` });
        was = k;
      }
      f.push({ upto: n - 1, done: true, answer: below(n), hl: COUNT, say: `Odgovor je <b>${below(n)}</b>, posle ukupno ${cost(n - 1)} deljenja. ${n > 6 ? "Deljivost sa 2 je proveravana za svaki broj posebno, iako je unapred jasno da važi za svaki drugi." : ""}` });
      return f;
    },
    draw(f, { n }) {
      if (n <= 2) return drawTiny(f, n);
      const out = all(n, (m) => (m === f.k ? (prime(m) ? "found" : "active") : m > f.upto ? "idle" : prime(m) ? "seen" : "dim"));
      if (f.k) {
        const t = tried(f.k);
        out.push(label("dl", X0, 420, t.length ? `${f.k}: delilac i ostatak` : `${f.k}: nema delilaca za probu`), ...t.map((d, i) => mark.cell("d" + d, X0 + i * 62, 430, 56, 30, d, { size: 15, state: f.k % d ? "compare" : "active", sub: String(f.k % d) })));
      } else out.push(center("c", 446, f.done ? `odgovor: ${f.answer}` : "ispituje se broj po broj"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Pita se za svaki broj posebno: da li ga nešto deli? Najmanji činilac složenog broja nije veći od njegovog korena, pa se dalje ne traži. ${concept("gruba-sila", "Gruba sila")}, ali sa tačnom granicom.</p>`],
      ["Zašto je tačno", `
        <p>Ako je k složen, k = a · b, i a nije veće od b, onda je a · a najviše k. Petlja dođe do a, ili stane i ranije, na manjem deliocu. Ako je k prost, ne deli ga ništa između 1 i njega, pa ${code("all")} prođe do kraja i vrati ${code("true")}.</p>`],
      ["Gde odlazi vreme", `
        <p>Polovina brojeva otpadne na prvom deliocu. Prosti brojevi su skupi: za broj oko 5.000.000 treba preko 2.200 deljenja, a prostih ispod 5.000.000 ima 348.513. Deljenje je uz to jedna od sporijih operacija procesora.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n√n)</b> kao granica: n brojeva, za svaki najviše √n deljenja. Prostih je manje od n, pa je pravi broj manji, ali raste na isti način. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(2..)")} je opseg bez kraja; zaustavlja ga ${concept("take-while", "take_while")}. ${concept("any-i-all", "all")} staje na prvom deliocu.</li>
        <li>${code("d * d <= k")} ne izlazi iz ${code("i32")}, jer je k najviše 5.000.000. Za broj blizu kraja tipa bi trebalo ${code("d <= k / d")}.</li>
        <li>Opseg ${code("2..n")} je prazan za n manje od 3, pa poseban uslov ne treba.</li></ul>`],
    ],
  };

  // ---------- 2. sito ----------
  const sieve = {
    id: "sito", tab: "2. Sito", name: "Sito", file: "sieve", technique: ["Sieve"], title: "Precrtaj umnoške, prebroj ostatak", height: 320,
    time: "O(n log log n)", space: "O(n)",
    lead: "Za svaki prost broj p precrtaju se njegovi neparni umnošci, počev od p · p. Parni brojevi uopšte nemaju mesto u nizu. Na kraju se prebroji ono što nije precrtano.",
    pro: "Samo skakanje i upis, bez ijednog deljenja u petlji; dok niz staje u brzu memoriju, do n oko 65.000, niko nije osetno brži", con: "Ceo niz mora da stoji u memoriji, a skokovi ga stalno obilaze od početka do kraja",
    why: [["Prednost", "Nekoliko redova koda, a na najvećem ulazu stotinama puta brže od probnog deljenja."], ["Mana", "Za n = 5.000.000 niz ima 2,5 MB i ne staje u brzu memoriju procesora."]],
    frames({ n }) {
      if (n <= 2) return tiny(n, ["if n < 3 {"], "Bez ranog izlaza bi za n = 2 ispalo 1: broj 2 bi se ubrojao, iako nije ispod granice.");
      const f = [], crossed = new Set(), half = Math.floor(n / 2), COUNT = ["crossed.iter().filter(|&&gone| !gone).count() as i32"];
      let writes = 0;
      f.push({ crossed: [], hl: ["let mut crossed = vec![false; n / 2];"], say: `Jedini paran prost broj je 2, pa u nizu stoje samo neparni: mesto i je broj 2i + 1. Tako je dovoljno ${half} ${plural(half, "mesto", "mesta", "mesta")} umesto ${n}. Broj 1 nije prost, ali se na kraju broji <b>umesto broja 2</b>.` });
      let p = 3;
      for (; p * p < n; p += 2) {
        if (crossed.has(p)) { f.push({ p, skip: true, crossed: [...crossed], hl: ["if !crossed[p / 2] {"], say: `${p} je precrtan, dakle složen. Svaki njegov umnožak je i umnožak manjeg broja ${least(p)}, i već je precrtan. Preskače se.` }); continue; }
        const hits = range(p * p, n, 2 * p), again = hits.filter((m) => crossed.has(m));
        writes += hits.length;
        if (p === 3) f.push({ p, first: 9, crossed: [], hl: ["while p * p < n {", "if !crossed[p / 2] {"], say: `3 nije precrtan, pa je prost. Precrtavanje kreće od 3 · 3 = 9: 3 · 1 je on sam, a 3 · 2 je paran i nema ga u nizu.` });
        hits.forEach((m) => crossed.add(m));
        f.push({ p, hits, crossed: [...crossed], hl: ["for slot in crossed[p * p / 2..].iter_mut().step_by(p) {"], say: p === 3 ? `Precrtano je ${some(hits)}. Skače se za 3 mesta, a to je za 6 brojeva, pa parni umnošci ne smetaju.`
          : `Za p = ${p} kreće se od ${p * p}, jer je svaki manji umnožak imao manji činilac. Precrtano je ${some(hits)}.${again.length ? ` Od toga ${plural(again.length, "je", "su", "je")} ${some(again)} precrtan${again.length === 1 ? "" : again.length < 5 ? "a" : "o"} drugi put${again.includes(45) && p === 5 ? ": to je jedini suvišan posao" : ""}.` : ""}` });
      }
      f.push({ crossed: [...crossed], stop: p, hl: ["while p * p < n {"], say: `${p} · ${p} = ${p * p} nije manje od ${n}, pa se staje. Svaki neparan složen broj ispod ${n} ima činilac manji od ${p}, i već je precrtan.` });
      f.push({ crossed: [...crossed], done: true, answer: below(n), hl: COUNT, say: `Neprecrtanih je <b>${below(n)}</b>. Među njima je 1, koji nije prost, ali nedostaje 2, koji jeste, pa je broj tačan. Upisa je bilo ${writes}, a deljenja nijedno.` });
      return f;
    },
    draw(f, { n }) {
      if (n <= 2) return drawTiny(f, n);
      const gone = new Set(f.crossed), out = [label("t", X0, 24, "crossed, samo neparni brojevi")];
      out.push(...odds(n, (m) => (m === f.p ? (f.skip ? "compare" : "found") : m === f.first ? "active" : f.hits?.includes(m) ? "active" : gone.has(m) ? "dim" : f.done ? "found" : "idle")));
      out.push(center("c", 260, f.done ? `odgovor: ${f.answer}` : f.stop ? `${f.stop} · ${f.stop} = ${f.stop * f.stop} ≥ ${n}` : f.first ? "prvi umnožak u nizu: 3 · 3 = 9" : f.p ? (f.skip ? `p = ${f.p} je precrtan` : `p = ${f.p}, kreće od ${f.p * f.p}, skok ${f.p} ${plural(f.p, "mesto", "mesta", "mesta")}`) : "mesto i je broj 2i + 1"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>${concept("sito", "Eratostenovo sito")} okreće pitanje. Umesto „šta deli ovaj broj“, pita se „koje brojeve deli ovaj prost“. Odgovor na drugo pitanje je prosto nabrajanje: p · p, pa svaki sledeći umnožak.</p>`],
      ["Zašto je tačno", `
        <ul><li><b>Prost broj nikad nije precrtan.</b> Precrtavaju se samo umnošci p · q sa q bar p, a oni su složeni.</li>
        <li><b>Svaki složen neparan broj jeste.</b> Njegov najmanji činilac p je prost i neparan, p · p nije veće od njega, pa petlja za p prođe i kroz njega.</li>
        <li><b>Kad p dođe na red, o njemu se već zna sve.</b> Da je složen, imao bi manji činilac, i taj bi ga precrtao ranije.</li></ul>`],
      ["Zašto samo neparni", `
        <p>Parni brojevi su polovina niza i skoro polovina upisa, a za njih je odgovor poznat. Bez njih je niz upola kraći, a petlja za p = 2 nestane. U probnom merenju je sito nad svim brojevima za n = 5.000.000 bilo oko tri puta sporije.</p>
        <p>Trik sa jedinicom štedi i poseban slučaj: 1 je na mestu 0, niko je ne precrta, i ona se prebroji umesto dvojke.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log log n).</b> Za svaki prost p ima oko n / 2p upisa. Zbir recipročnih vrednosti prostih brojeva raste izuzetno sporo: za p do 2.236 je oko 2,3, pa je upisa manje od n.</p>
        <p><b>Memorija, O(n):</b> n / 2 bajtova, za najveći ulaz 2,5 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("crossed[p * p / 2..].iter_mut().step_by(p)")}: kad se niz jednom iseče, dalji skokovi nemaju proveru granice. Vidi ${concept("step-by", "step_by")}.</li>
        <li>Mesto ${code("p * p / 2")} uvek postoji: ${code("p * p")} je neparan broj manji od n.</li>
        <li>${code("p * p")} je ${code("usize")}, pa ne može da pređe opseg.</li>
        <li>${code("bool")} zauzima ceo bajt. Sa jednim bitom po broju niz je osam puta manji; vidi odeljak „Šta je izostavljeno“ u poređenju.</li></ul>`],
    ],
  };

  // ---------- 3. linearno sito ----------
  const linear = {
    id: "linearno", tab: "3. Linearno sito", name: "Linearno sito", file: "linear_sieve", technique: ["Sieve"], title: "Svaki složen broj precrta samo njegov najmanji činilac", height: 400,
    time: "O(n)", space: "O(n)",
    lead: "Uz niz se vodi i spisak nađenih prostih brojeva. Svaki broj i precrta i · p za proste p, ali staje čim p podeli i. Tako se nijedan broj ne precrta dvaput.",
    pro: "Najbolja složenost, a usput može da zapiše i najmanji činilac svakog broja", con: "Deljenje posle svakog upisa i skakanje po celom nizu; u merenju više puta sporije od običnog sita",
    why: [["Prednost", "Kad trebaju i činioci, a ne samo odgovor da li je broj prost, ovo je prirodan izbor."], ["Mana", "Upisa je upola manje, ali je svaki mnogo skuplji."]],
    frames({ n }) {
      if (n <= 2) return tiny(n, ["if n < 3 {"], "Bez ranog izlaza bi za n = 2 ispalo 1: broj 2 bi se ubrojao, iako nije ispod granice.");
      const f = [], crossed = new Set(), ps = [];
      f.push({ crossed: [], ps: [], hl: ["let mut odd_primes = Vec::new();"], say: "Isti niz neparnih brojeva, i prazan spisak prostih. Ovde broj i ne precrtava samo svoje umnoške, nego svoje proizvode sa već nađenim prostim brojevima." });
      let i = 3, told = false;
      for (; i * 3 < n; i += 2) {
        const isNew = !crossed.has(i), hits = [];
        if (isNew) ps.push(i);
        let why = null;
        for (const p of ps) { if (i * p >= n) { why = "big"; break; } hits.push([p, i * p]); crossed.add(i * p); if (i % p === 0) { why = p; break; } }
        const skipped = why !== "big" && !isNew ? ps.find((q) => q > why && i * q < n) : null;
        f.push({ i, hits: hits.map((h) => h[1]), crossed: [...crossed], ps: [...ps], hl: [...(isNew ? ["odd_primes.push(i);"] : []), "crossed[i * p / 2] = true;", ...(why !== "big" ? ["if i % p == 0 {"] : [])], say: `${isNew ? `${i} nije precrtan, pa ide u spisak.` : `${i} je složen, ali i on precrtava.`} ${hits.map(([p, m]) => `${i} · ${p} = ${m}`).join(", ")}.${why !== "big" && skipped ? ` Tu se staje, jer ${why} deli ${i}. Sledeći bi bio ${i} · ${skipped} = ${i * skipped}, ali njemu je najmanji činilac ${why}, pa ga precrtava ${(i * skipped) / why} · ${why}.${told ? "" : " <b>Tako svaki broj ima tačno jednog ko ga precrta.</b>"}` : why === "big" ? ` Sledeći proizvod već prelazi ${n - 1}.` : isNew ? ` Staje se na samom broju ${i}.` : ` Tu se staje, jer ${why} deli ${i}.`}` });
        if (skipped) told = true;
      }
      const rest = range(i, n, 2), late = rest.filter((m) => !crossed.has(m));
      if (rest.length) { ps.push(...late); f.push({ rest: true, from: i, crossed: [...crossed], ps: [...ps], hl: ["if i * p >= n {", "odd_primes.push(i);"], say: `Od ${i} nadalje je već i · 3 preveliko, pa se ništa ne precrtava. ${late.length ? `Neprecrtani samo ulaze u spisak: ${some(late)}.` : "Neprecrtanih među njima nema."}` }); }
      f.push({ done: true, crossed: [...crossed], ps: [...ps], answer: ps.length + 1, hl: ["odd_primes.len() as i32 + 1"], say: `U spisku ${plural(ps.length, "je", "su", "je")} ${primesText(ps.length)} neparnih, i još broj 2: odgovor je <b>${ps.length + 1}</b>. ${crossed.size ? `Precrtavanja je bilo ${crossed.size}, svako nad drugim brojem.` : ""}`.replace(/prost neparnih/, "prost neparan").replace(/prosta neparnih/, "prosta neparna").replace(/prostih neparnih/, "neparnih prostih") });
      return f;
    },
    draw(f, { n }) {
      if (n <= 2) return drawTiny(f, n);
      const gone = new Set(f.crossed), out = [label("t", X0, 24, "crossed, samo neparni brojevi")];
      out.push(...odds(n, (m) => (f.hits?.includes(m) ? "active" : m === f.i ? (f.ps.includes(m) ? "found" : "compare") : gone.has(m) ? "dim" : f.ps.includes(m) ? (f.done ? "found" : "seen") : "idle")));
      out.push(label("pl", X0, 244, `odd_primes: ${f.ps.length}`));
      f.ps.forEach((p, k) => out.push(mark.cell("p" + p, X0 + (k % 14) * 43, 254 + Math.floor(k / 14) * 36, 38, 30, p, { size: 14, state: f.done ? "found" : f.i && f.hits.includes(f.i * p) ? "compare" : "seen" })));
      out.push(center("c", 364, f.done ? `odgovor: ${f.answer}` : f.i ? `i = ${f.i}` : f.rest ? `i od ${f.from} do kraja` : "spisak je prazan"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Obično sito neke brojeve precrta više puta: 45 i kao umnožak broja 3 i kao umnožak broja 5. Linearno sito se drži pravila da broj m precrtava samo njegov <b>najmanji</b> činilac p, i to u trenutku kad je i = m / p.</p>`],
      ["Zašto se staje kad p deli i", `
        <p>Neka je p najmanji činilac broja i. Za svaki veći prost q broj i · q takođe je deljiv sa p, pa mu q nije najmanji činilac. Njega će precrtati p, kad na red dođe i · q / p. Zato se petlja tu prekida.</p>`],
      ["Zašto je tačno", `
        <p>Svaki složen neparan m se na jedan jedini način piše kao p · i, gde je p najmanji činilac. Broj i je manji od m, pa dođe na red pre njega, i tada je p već u spisku. Petlja za i ne stane pre p, jer i nema činilac manji od p. Zato se m precrta tačno jednom, i to pre nego što se o njemu odlučuje.</p>`],
      ["Zašto je ipak sporije", `
        <p>Upisa je upola manje: za n = 5.000.000 oko 2,2 miliona, prema 4,3 miliona u običnom situ. Ali za svaki se deli, da bi se proverilo da li p deli i. A uzastopni upisi i · 3, i · 5, i · 7 padaju na mesta koja su daleko jedno od drugog, pa kod velikog niza svaki traži drugi deo memorije. Obično sito ide jednakim skokovima, što procesor ume da predvidi.</p>`],
      ["Kada vredi", `
        <p>Kad se umesto ${code("true")} upiše p, niz na kraju sadrži najmanji činilac svakog broja. Tada se svaki broj rastavlja na činioce sa nekoliko čitanja. O tome piše na stranici ${concept("sito", "Sito")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> svaki složen broj se precrta jednom, a za svako i petlja napravi najviše jedan suvišan korak. <b>Memorija, O(n):</b> niz, i uz njega spisak svih prostih brojeva po osam bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Petlja ${code("for &p in &odd_primes")} čita spisak, a ${code("push")} je pre nje. Dopisivanje unutar petlje prevodilac ne bi dozvolio.</li>
        <li>Provera ${code("i * p >= n")} mora da bude pre upisa; inače bi mesto bilo van niza.</li></ul>`],
    ],
  };

  // ---------- 4. sito po blokovima ----------
  /** Na sceni je blok deset mesta, dakle jedan red; u kodu je 32.768. */
  const BLOCK = 10;
  const segmented = {
    id: "blokovi", tab: "4. Sito po blokovima", name: "Sito po blokovima", file: "segmented_sieve", best: true, technique: ["Sieve"], title: "Isti komad memorije za svaki deo opsega", height: 400,
    time: "O(n log log n)", space: "O(√n)",
    lead: "Opseg se podeli na blokove koji staju u najbržu memoriju procesora. Blok se preseje do kraja, prebroji, obriše i upotrebi za sledeći. Pamti se samo dokle je stigao svaki prost broj.",
    pro: "Na velikom opsegu najbrže, a memorija je desetine kilobajta umesto megabajta", con: "Više koda, i još jedno mesto za grešku: nastavak na granici dva bloka",
    why: [["Zašto je izabrano", "Upisi su isti kao u običnom situ, ali svaki pada u memoriju koja je već pri ruci."], ["Kada ne", "Dok ceo niz staje u blok, n do 65.536, ovo i jeste obično sito. Tada je kraći kod bolji."]],
    frames({ n }) {
      if (n <= 2) return tiny(n, ["if n < 3 {"], "Bez ranog izlaza bi za n = 2 ispalo 1: broj 2 bi se ubrojao, iako nije ispod granice.");
      const half = Math.floor(n / 2), f = [], crossed = new Set(), marks = [], counts = [];
      const snap = (o) => f.push({ crossed: [...crossed], marks: marks.map((m) => [...m]), counts: [...counts], ...o });
      const last = (b) => Math.min(half, (b + 1) * BLOCK) * 2 - 1, name = (at) => 2 * at + 1;
      snap({ b: 0, hl: ["let mut crossed = vec![false; BLOCK.min(half)];"], say: `Svaki red je jedan blok. Ovde ima najviše ${BLOCK} mesta, a u kodu 32.768. U memoriji postoji <b>samo jedan red</b>; ostali su ovde nacrtani da bi se video ceo opseg.` });
      for (let p = 3; p * p < n; p += 2) {
        if (crossed.has(p)) continue;
        let at = (p * p - 1) / 2;
        const hits = [];
        for (; at < Math.min(BLOCK, half); at += p) { hits.push(name(at)); crossed.add(name(at)); }
        marks.push([p, at]);
        snap({ b: 0, p, hits, hl: ["if !crossed[p / 2] {", "marks.push((p, at));"], say: `${p} nije precrtan. ${hits.length ? `U ovom bloku precrtava ${some(hits)}` : `U ovom bloku nema šta da precrta, jer kreće tek od ${p * p}`}. ${name(at) < n ? `Prvi umnožak iza bloka je ${name(at)}, i to se zapiše: odatle se nastavlja.` : `Sledeći umnožak, ${name(at)}, već je iza granice.`}` });
      }
      const left = (b) => range(b * BLOCK, Math.min(half, (b + 1) * BLOCK)).filter((i) => !crossed.has(name(i))).length;
      counts.push(left(0));
      snap({ b: 0, counted: true, hl: ["let mut count = crossed.iter().filter(|&&gone| !gone).count();"], say: `Prvi blok je gotov: ostalo je ${counts[0]}, sa brojem 1 umesto broja 2. ${marks.length ? `Nađeni su i svi prosti brojevi kojima će se precrtavati do kraja: ${join(marks.map((m) => m[0]))}.` : "Nijedan broj ovde nije trebalo precrtati."}` });
      for (let b = 1; b * BLOCK < half; b++) {
        const from = name(b * BLOCK);
        snap({ b, fresh: true, hl: ["block.fill(false);"], say: b === 1 ? `Isti komad memorije se obriše i sada znači brojeve od ${from} do ${last(b)}. ${marks.length ? "Ne počinje se ispočetka: dole piše odakle svaki prost broj nastavlja." : ""}` : `Opet isti blok, sada za brojeve od ${from} do ${last(b)}.` });
        const hits = [];
        for (const m of marks) for (; m[1] < Math.min(half, (b + 1) * BLOCK); m[1] += m[0]) { hits.push(name(m[1])); crossed.add(name(m[1])); }
        counts.push(left(b));
        snap({ b, hits, counted: true, hl: ["block[at] = true;", "*next = start + at;", "count += block.iter().filter(|&&gone| !gone).count();"], say: `${hits.length ? `Precrtano je ${some([...new Set(hits)].sort((x, y) => x - y))}` : "Ovde nema šta da se precrta"}, i ostalo je još ${counts[b]}. ${marks.length ? "Svaki prost broj je zapisao novo mesto za nastavak." : ""}` });
      }
      const ans = counts.reduce((a, b) => a + b, 0);
      snap({ done: true, answer: ans, hl: ["count as i32"], say: `${counts.length > 1 ? `Zbir po blokovima: ${counts.join(" + ")} = <b>${ans}</b>.` : `Ceo opseg je stao u jedan blok. Odgovor je <b>${ans}</b>.`} Precrtano je isto što i u običnom situ, samo drugim redom: blok po blok, a ne prost po prost.` });
      return f;
    },
    draw(f, { n }) {
      if (n <= 2) return drawTiny(f, n);
      const gone = new Set(f.crossed), out = [label("t", X0, 24, "blokovi; u memoriji je samo onaj na redu")];
      out.push(...odds(n, (m, i) => { const b = Math.floor(i / BLOCK); if (f.done) return gone.has(m) ? "dim" : "found"; if (b > f.b) return "ghost"; if (b < f.b) return gone.has(m) ? "dim" : "seen"; return f.hits?.includes(m) ? "active" : m === f.p ? "found" : gone.has(m) ? "dim" : f.counted ? "found" : "idle"; }));
      f.counts.forEach((c, b) => out.push(label("k" + b, X0 + COLS * CW + 10, 34 + b * RH + 21, `+ ${c}`, { size: 16 })));
      out.push(label("ml", X0, 250, "marks: prost broj i odakle nastavlja"));
      f.marks.forEach(([p, at], i) => out.push(mark.cell("mk" + p, X0 + i * 150, 262, 140, 34, `${p} → ${2 * at + 1}`, { size: 16, state: f.p === p ? "found" : f.hits?.length && !f.p ? "active" : "seen" })));
      if (!f.marks.length) out.push(label("me", X0, 284, "prazno", { size: 13 }));
      out.push(center("c", 356, f.done ? `odgovor: ${f.answer}` : f.fresh ? "blok obrisan" : f.counted ? `ukupno do sada: ${f.counts.reduce((a, b) => a + b, 0)}` : f.p ? `p = ${f.p}` : "prvi blok je obično sito"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Obično sito za svaki prost broj prođe ceo niz. Kad niz ima 2,5 MB, a najbrža memorija procesora 32 KB, svaki prolaz ponovo dovlači iste podatke. Ako se prvo završi jedan mali deo opsega, za sve proste brojeve, podaci ostaju pri ruci.</p>`],
      ["Šta se pamti između blokova", `
        <p>Samo jedan broj za svaki prost: mesto prvog umnoška iza bloka. Sledeći blok nastavlja odatle. Prostih brojeva do korena ima malo, za n = 5.000.000 samo 330 neparnih, pa je to nekoliko kilobajta.</p>`],
      ["Zašto je prvi blok poseban", `
        <p>U njemu se prosti brojevi tek traže, pa radi kao obično sito. Dovoljan je jedan takav blok: pokriva brojeve do 65.536, a koren iz najvećeg n je 2.236. Isti raspored bi radio sve dok je koren iz n ispod 65.536, a to važi za svaki ${code("i32")}.</p>`],
      ["Zašto je tačno", `
        <p>Za svaki prost p se precrtavaju ista mesta kao u običnom situ: p · p / 2, pa svako p-to posle njega. Deljenje na blokove menja samo redosled. Broji se tek kad su nad blokom prošli svi prosti do korena, pa je ono što je ostalo konačno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log log n):</b> isti broj upisa, i još za svaki blok po jedna provera za svaki prost broj. Za najveći ulaz je to 77 blokova puta 330, zanemarljivo prema milionima upisa.</p>
        <p><b>Memorija, O(√n):</b> stalan blok od 32 KB, i spisak prostih brojeva do korena. Izmereno je najviše 45.056 bajtova, prema 2.500.000 kod običnog sita.</p>`],
      ["Veličina bloka", `
        <p>Prevelik blok ne staje u najbržu memoriju, a premali troši vreme na prelaze. U probnom merenju su 16 KB i 32 KB bili podjednako brzi, a 128 KB za oko polovinu sporiji. Današnji procesori imaju 32 do 48 KB, ponegde i više, pa je 32 KB bezbedan izbor.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("fill", "fill")} obriše blok bez novog zauzimanja memorije.</li>
        <li>Mesto ${code("at")} je u lokalnoj promenljivoj, a u ${code("marks")} se upiše tek na kraju. U prvoj verziji se menjalo pravo u nizu, posle svakog upisa, i petlja je bila oko tri puta sporija: prevodilac nije smeo da ga drži u registru.</li>
        <li>${code("for (p, next) in &mut marks")} daje veze ka oba polja para, pa se mesto menja u samom spisku.</li>
        <li>${code("(BLOCK..half).step_by(BLOCK)")} je prazan opseg kad sve staje u prvi blok.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 204, title: "Count Primes", difficulty: "Srednje", url: "https://leetcode.com/problems/count-primes/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: prosti brojevi se u programima uzimaju iz gotove biblioteke ili gotove tabele, a retko treba svi do neke granice",
      summary: "Koliko ima prostih brojeva strogo manjih od n?",
      topics: ["Math", "Array"],
      techniques: ["Brute force", "Sieve"],
      structures: ["Vec"],
      rust: ["any and all", "const", "fill", "push and pop", "step_by", "take_while"],
    },
    input: {
      fields: [{ id: "n", label: "n, do 100", size: 8 }],
      presets: [
        { label: "Granica je i sama prosta", values: { n: "53" } },
        { label: "LeetCode 1", values: { n: "10" } },
        { label: "LeetCode 2: nula", values: { n: "0" } },
        { label: "LeetCode 3: jedan", values: { n: "1" } },
        { label: "Dva se ne broji", values: { n: "2" } },
        { label: "Samo broj 2", values: { n: "3" } },
        { label: "Granica je kvadrat", values: { n: "49" } },
        { label: "Sto", values: { n: "100" } },
      ],
      parse(v) {
        const t = v.n.trim();
        if (!/^\d{1,7}$/.test(t)) throw new Error("n: ceo broj od 0 naviše.");
        if (Number(t) > MAX_N) throw new Error(`n: za prikaz treba najviše ${MAX_N}; zadatak dozvoljava do 5.000.000.`);
        return { n: Number(t) };
      },
      random(rnd) { return { n: Math.floor(rnd() * (MAX_N + 1)) }; },
      /** Nezavisno od scena: broj je prost kad ima tačno dva delioca. */
      valid({ n }, ans) { let c = 0; for (let k = 1; k < n; k++) { let d = 0; for (let i = 1; i <= k; i++) if (k % i === 0) d++; if (d === 2) c++; } return ans === c; },
    },
    scenes: [task, trial, sieve, linear, segmented],
    compare: {
      nLabel: "granica",
      layouts: [["time", "granica n"]],
      race: [100, 10000, 1000000, 5000000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K; kad jedan poziv traje duže od 0,2 s, tri merenja. Najbrža memorija ovog procesora ima 32 KB po jezgru, sledeća 256 KB.",
      verdictTitle: "Izabrano: sito po blokovima",
      verdict(bench, num) {
        const at = (n, k, l = "time") => bench[l].find((r) => r.n === n)[k], x = (a, b) => num(Math.round((a / b) * 10) / 10), TOP = 5000000;
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const kb = (v) => (v < 1e6 ? `${num(Math.round(v / 1000))} KB` : `${num(Math.round(v / 1e5) / 10)} MB`), me = at(TOP, "segmented_sieve");
        const loses = bench.time.filter((r) => r.sieve < r.segmented_sieve * 0.95).map((r) => `za n = ${num(r.n)}, ${t(r.sieve)} prema ${t(r.segmented_sieve)}`);
        return `<p>Za n = 5.000.000, najveći ulaz po zadatku, treba mu ${t(me)} i ${kb(at(TOP, "segmented_sieve", "memory"))} memorije.</p>
        <ul><li><b>Zašto ne linearno sito:</b> na papiru je bolje, O(n) prema O(n log log n), i po strogom pravilu bi trebalo da pobedi. Ali log log n je za ovu granicu manje od 3, a linearno sito je ${x(at(TOP, "linear_sieve"), me)} puta sporije i traži ${kb(at(TOP, "linear_sieve", "memory"))}. ${bench.time.every((r) => r.linear_sieve > r.segmented_sieve) ? "Sporije je i na svakoj drugoj merenoj veličini." : ""}</li>
        <li><b>Zašto ne obično sito:</b> posao je isti, ali niz od ${kb(at(TOP, "sieve", "memory"))} ne staje u brzu memoriju. Za n = 1.000.000 je ${x(at(1000000, "sieve"), at(1000000, "segmented_sieve"))} puta sporije, a za 5.000.000 ${x(at(TOP, "sieve"), me)} puta.</li>
        <li><b>Zašto ne probno deljenje:</b> najveći ulaz traje ${t(at(TOP, "trial_division"))}. To je ${num(Math.round(at(TOP, "trial_division") / me))} puta sporije.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `od običnog sita ${loses.join("; ")}. Uz sito tu vodi i spisak za nastavak, koji na malom opsegu nikome ne treba.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 5 %."} Uz to je kod dvaput duži. Dok je n do 65.536, obično sito je razumniji izbor.</li></ul>`;
      },
      article: [
        ["Ko koga pita", `
          <table><thead><tr><th>rešenje</th><th>pitanje</th><th>operacija</th><th>ponavljanje</th></tr></thead><tbody>
          <tr><td>probno deljenje</td><td>šta deli broj k?</td><td>deljenje</td><td>svaki broj ispočetka</td></tr>
          <tr><td>sito</td><td>šta je umnožak broja p?</td><td>upis</td><td>broj sa više činilaca se precrta više puta</td></tr>
          <tr><td>linearno sito</td><td>čiji je p najmanji činilac?</td><td>upis i deljenje</td><td>nijedno</td></tr>
          <tr><td>sito po blokovima</td><td>isto kao sito</td><td>upis u isti blok</td><td>isto kao sito</td></tr></tbody></table>`],
        ["Zašto bolja složenost ovde gubi", `
          <p>Složenost broji korake, a ne koliko korak traje. Linearno sito za najveći ulaz ima upola manje upisa, 2,2 prema 4,3 miliona, i ipak je sporije. Upis u običnom situ je jedan skok unapred za stalan korak. U linearnom je to množenje, upis na udaljeno mesto i ostatak pri deljenju.</p>
          <p>Da bi faktor log log n nadoknadio višestruku razliku, n bi moralo da bude toliko veliko da niz ne bi stao ni u jedan računar.</p>`],
        ["Memorija i brzina zajedno", `
          <p>Blokovi ne smanjuju broj upisa. Smanjuju put podataka: 32 KB stane u memoriju prvog nivoa, a 2,5 MB ne stane ni u drugi. Ista zamisao, „završi jedan komad pre nego što pređeš na sledeći“, pomaže svuda gde se veliki niz obilazi više puta.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sito nad svim brojevima</b>, kako se obično prvo pokaže. Ista zamisao, dvaput duži niz; u probi oko tri puta sporije za najveći ulaz.</li>
          <li><b>Bit umesto bajta po broju.</b> Niz od 2,5 MB postane 312 KB. U probnom merenju je na najvećem ulazu bilo jednako brzo kao bajtovi, a na manjim sporije, jer svaki upis mora prvo da pročita celu reč.</li>
          <li><b>Probno deljenje samo prostim brojevima.</b> U probi oko pet puta brže od ispitivanja svih delilaca, ali i dalje preko pola sekunde na najvećem ulazu.</li>
          <li><b>Preskakanje i umnožaka brojeva 3 i 5.</b> Od svakih trideset brojeva se čuva osam. Štedi još memorije i upisa, uz računicu mesta koja sakrije zamisao. Nije mereno.</li>
          <li><b>Brojanje bez nabrajanja</b> (Mejselov i Lemerov postupak) za ogromne granice. Ne nalazi proste brojeve, nego samo njihov broj, i prevazilazi ovaj zadatak.</li>
          <li><b>Sito po delovima.</b> Za mnogo veće granice niz se obrađuje komad po komad, da uvek stane u keš: <a href="../../algorithms/sieve/index.html">Sieve of Eratosthenes</a>.</li></ul>`],
      ],
    },
  });
})();
