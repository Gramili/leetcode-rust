// Ugly Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const fmt = (n) => (n < 0 ? "−" : "") + String(n).replace("-", "").replace(/\B(?=(\d{3})+$)/g, ".");
  const MIN = -(2 ** 31), MAX = 2 ** 31 - 1, ALL = 3n ** 19n * 5n ** 13n;
  const yes = (v) => `<b>${v}</b>`;

  // ---------- račun ----------
  /** Svi prosti činioci pozitivnog broja, od najmanjeg. */
  const primes = (n) => {
    const out = [];
    for (let d = 2; d * d <= n; d++) while (n % d === 0) { out.push(d); n /= d; }
    if (n > 1) out.push(n);
    return out;
  };
  const allowed = (p) => p <= 5;
  const product = (a) => a.reduce((x, y) => x * y, 1);
  const powers = (a) => [...new Set(a)].map((p) => { const k = a.filter((x) => x === p).length; return k > 1 ? `${fmt(p)}<sup>${k}</sup>` : fmt(p); }).join(" · ") || "1";

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const wide = (p) => Math.max(22, fmt(p).length * 9 + 10);
  /** Činioci u redu; `look(p, i)` je stanje. */
  const chips = (key, x, y, list, look) => list.map((p, i) => { const at = x + list.slice(0, i).reduce((s, q) => s + wide(q) + 2, 0); return mark.cell(key + i, at, y, wide(p), 30, fmt(p), { size: 15, state: look(p, i) }); });
  const big = (key, x, y, w, t, state) => mark.cell(key, x, y, w, 46, t, { size: 20, state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dozvoljeno levo, ostatak desno", height: 300,
    lead: "Broj je ružan ako je pozitivan i ako su mu prosti činioci samo 2, 3 i 5. Za dati broj treba odgovoriti da ili ne.",
    frames({ n }) {
      const f = [];
      f.push({ line: true, say: "Prvih dvadeset brojeva, a istaknuti su ružni. Početak je skoro pun: do 6 su ružni svi. Prvi koji ispadne je 7, jer je i sam prost. Zatim 11, pa 13. Broj 14 je paran, ali ima i sedmicu, pa ispada i on." });
      if (n <= 0) {
        f.push({ bad: true, say: n === 0 ? "Nula je poseban slučaj. Deljiva je i sa 2, i sa 3, i sa 5, i uvek opet ostane nula. Ružni brojevi su po definiciji pozitivni, pa ona nije među njima." : `Broj ${fmt(n)} je negativan, a ružni brojevi su po definiciji pozitivni. Činioci se zato i ne gledaju.` });
        f.push({ bad: true, done: true, answer: false, say: `Odgovor je ${yes(false)}. Taj uslov mora da se proveri pre svega ostalog.` });
        return f;
      }
      const p = primes(n), good = p.filter(allowed), rest = p.filter((x) => !allowed(x)), ok = !rest.length;
      f.push({ p, say: p.length ? `${fmt(n)} se rastavlja na proste činioce na samo jedan način: ${powers(p)}. ${ok ? "Svi su dozvoljeni." : `Dozvoljeni su 2, 3 i 5, a ovde postoji i ${fmt(rest.at(-1))}.`}` : "Jedinica nema nijedan prost činilac. Nema dakle ni zabranjeni, i zato <b>jeste</b> ružna." });
      f.push({ p, split: true, say: `Činioci se razdvoje na dve gomile. Leva daje ${fmt(product(good))}, a desna ${fmt(product(rest))}. ${ok ? "Prazna gomila je proizvod ničega, dakle 1." : "Dozvoljeni činioci desnu gomilu nikako ne mogu da smanje."}` });
      f.push({ p, split: true, rule: true, say: "Pitanje je zato jednostavnije nego što zvuči. Ne moraju da se nađu <b>svi</b> prosti činioci. Dovoljno je saznati da li je desna gomila prazna, a to znači da je njen proizvod 1." });
      f.push({ p, split: true, rule: true, done: true, answer: ok, say: ok ? `Desno je 1, i odgovor je ${yes(true)}.` : `Desno je ${fmt(product(rest))}, i odgovor je ${yes(false)}. ${good.length ? "To što broj ima i dozvoljenih činilaca ne pomaže." : "Nijedan dozvoljen činilac nije ni postojao."}` });
      return f;
    },
    draw(f, { n }) {
      if (f.line) return [label("a", 30, 60, "brojevi od 1 do 20"), ...range(20).map((i) => mark.cell("u" + (i + 1), 30 + i * 35, 74, 32, 36, i + 1, { size: 15, state: primes(i + 1).every(allowed) ? "found" : "ghost" })), ...range(20).flatMap((i) => { const r = primes(i + 1).filter((p) => !allowed(p)); return r.length ? [label("w" + i, 46 + i * 35, 134, r[0], { anchor: "middle" })] : []; }), center("c", 190, "ispod je činilac koji smeta", 16)];
      if (f.bad) return [label("a", 270, 80, "n"), big("n", 270, 90, 220, fmt(n), "compare"), center("c", 190, n === 0 ? "0 / 2 = 0, bez kraja" : `${fmt(n)} < 1`), ...(f.done ? [center("d", 250, "odgovor: false", 20)] : [])];
      const good = f.p.filter(allowed), rest = f.p.filter((x) => !allowed(x)), m = [label("a", 20, 30, `prosti činioci broja ${fmt(n)}`)];
      m.push(...(f.p.length ? chips("p", 20, 42, f.p, (p) => (allowed(p) ? "found" : "compare")) : [label("no", 20, 64, "nema ih")]));
      if (f.split) m.push(label("gl", 60, 118, "proizvod dozvoljenih"), big("g", 60, 128, 280, fmt(product(good)), "found"), center("x", 158, "·", 24), label("rl", 420, 118, "proizvod ostalih"), big("r", 420, 128, 280, fmt(product(rest)), rest.length ? "compare" : "found"));
      if (f.rule) m.push(center("c", 220, "ružan je tačno kad je desno 1", 17));
      if (f.done) m.push(center("d", 264, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za 6 je odgovor da, jer je 6 = 2 · 3. Za 1 je takođe da. Za 14 je ne, jer je 14 = 2 · 7. Matematičari takve brojeve zovu ${concept("glatki-brojevi", "glatki")}: svi prosti činioci su im mali.</p>`],
      ["Zašto je 1 ružan", `
        <p>Definicija kaže da broj ne sme da ima <b>drugih</b> prostih činilaca osim 2, 3 i 5. Jedinica nema nijedan, pa uslov ne može da prekrši. Isto kaže i račun: 2<sup>0</sup> · 3<sup>0</sup> · 5<sup>0</sup> = 1.</p>`],
      ["Ključno zapažanje", `
        <p>Rastavljanje na proste činioce je jedinstveno. Svaki pozitivan broj je zato 2<sup>a</sup> · 3<sup>b</sup> · 5<sup>c</sup> · r, gde r nije deljivo nijednim od ta tri. Broj je ružan tačno kad je r = 1. Ostatak r ne mora da se rastavlja: dok god nije 1, u njemu je bar jedan zabranjen činilac, a koji je to nije važno.</p>`],
      ["Šta zadatak garantuje", `
        <p>Samo tip: n je bilo koji <code>i32</code>, od −2.147.483.648 do 2.147.483.647. Nula i negativni brojevi stižu kao ulaz, i odgovor za njih je uvek ne.</p>`],
      ["Zamke", `
        <ul><li><b>Nula.</b> 0 % 2 je 0, a 0 / 2 je opet 0. Petlja „deli dok može“ za nju nikad ne staje.</li>
        <li><b>Negativni.</b> Deljenje u Rustu za njih radi: −6 % 2 je 0, a −6 / 2 je −3. Skidanje činilaca bi ih i samo odbilo, jer ostatak ostane negativan. Druga dva rešenja bi bez uslova za −6 pogrešno rekla da.</li>
        <li><b>„Deljiv sa 2, 3 ili 5“ nije isto.</b> 14 je paran, a nije ružan. A 1 nije deljiv nijednim, a jeste.</li></ul>`],
    ],
  };

  // ---------- 1. rastavljanje ----------
  const factorize = {
    id: "rastavljanje", tab: "1. Rastavljanje", name: "Rastavljanje", file: "factorize", technique: ["Brute force", "Trial division"], title: "Nađi proste činioce, pa ih uporedi sa 5", height: 300,
    time: "O(√n)", space: "O(1)",
    lead: "Definicija prepisana u kod. Broj se rastavlja probanjem delilaca redom, a čim se nađe činilac veći od 5, odgovor je ne.",
    pro: "Radi za svaku granicu, i usput saznaje koji činilac smeta", con: "Za veliki prost broj proba više od 46.000 delilaca da bi rekla ono što se vidi posle tri",
    why: [["Prednost", "Ista petlja rešava i opštije pitanje: koji je najveći prost činilac."], ["Mana", "Traži sve činioce, a zadatak pita samo za tri."]],
    frames({ n }) {
      const f = [];
      if (n <= 0) {
        f.push({ rest: n, d: null, out: [], tries: 0, hl: ["if n <= 0 {"], say: `${n === 0 ? "Nula nije pozitivna" : `Broj ${fmt(n)} nije pozitivan`}, a to se proverava pre svega ostalog.` });
        f.push({ rest: n, d: null, out: [], tries: 0, done: true, answer: false, hl: ["if n <= 0 {"], say: `Vraća se ${yes(false)}, bez ijedne probe.` });
        return f;
      }
      let rest = n, d = 2, tries = 0, skipped = 0;
      const out = [], snap = (o) => f.push({ rest, d, out: [...out], tries, ...o });
      snap({ hl: ["let mut d = 2;"], say: `Broj je pozitivan. Ostatak kreće od ${fmt(n)}, a prvi delilac koji se proba je 2.` });
      while (d <= Math.floor(rest / d)) {
        tries++;
        if (rest % d) {
          if (d <= 5) snap({ no: true, hl: ["d += 1;"], say: `${fmt(rest)} nije deljivo sa ${d}${d === 4 ? ". Četvorka i ne može da prođe: sve dvojke su već izvađene. Proba je uzaludna, ali ne kvari ishod" : ""}. Sledeći delilac je ${d + 1}.` });
          else skipped++;
          d++;
          continue;
        }
        const jump = skipped ? `Od 6 do ${fmt(d - 1)} nijedan broj ne deli ${fmt(rest)}: ${skipped} ${plural(skipped, "proba", "probe", "proba")}, a našlo se ništa. ` : "";
        if (d > 5) {
          snap({ bad: d, hl: ["if d > 5 {"], say: `${jump}Sa ${fmt(d)} deljenje uspe, a ${fmt(d)} je veće od 5. Pronađen je zabranjen činilac, pa ostalo nije važno.` });
          snap({ bad: d, done: true, answer: false, hl: ["return false; // pronađen je nedozvoljen činilac"], say: `Odgovor je ${yes(false)}, posle ${tries} ${plural(tries, "probe", "probe", "proba")}.` });
          return f;
        }
        let k = 0;
        while (rest % d === 0) { rest /= d; out.push(d); k++; if (k === 1) snap({ hl: ["rest /= d;"], say: `Deljivo je sa ${d}. Činilac se izvadi, i ostatak je ${fmt(rest)}.` }); }
        if (k > 1) snap({ hl: ["rest /= d;"], say: k === 2 ? `Još jednom deljivo sa ${d}: ostatak je ${fmt(rest)}.` : `Još ${k - 1} ${plural(k - 1, "put", "puta", "puta")} deljivo sa ${d}: ostatak je ${fmt(rest)}.` });
        d++;
      }
      snap({ stop: true, hl: ["while d <= rest / d {"], say: `${skipped ? `Od 6 do ${fmt(d - 1)} nijedan broj ne deli ${fmt(rest)}, posle ${fmt(skipped)} ${plural(skipped, "probe", "probe", "proba")}. ` : ""}Sledeći delilac je ${fmt(d)}, a ${fmt(d)} · ${fmt(d)} je veće od ${fmt(rest)}. Petlja staje: ${rest === 1 ? "ostala je jedinica i nema više šta da se deli" : `${fmt(rest)} nema manjeg delioca, pa je i sam prost`}.` });
      const ok = rest <= 5;
      snap({ stop: true, done: true, answer: ok, hl: ["rest <= 5"], say: ok ? `Ostatak ${fmt(rest)} ${rest === 1 ? "je prazan proizvod" : "je dozvoljen činilac"}, a svi pre njega su bili još manji. Odgovor je ${yes(true)}.` : `Poslednji prost činilac je ${fmt(rest)}, a to je više od 5. Odgovor je ${yes(false)}.` });
      return f;
    },
    draw(f) {
      const m = [label("rl", 60, 40, "rest"), big("rest", 60, 50, 240, fmt(f.rest), f.done ? (f.answer ? "found" : "compare") : f.stop ? "compare" : "active")];
      if (f.d != null) m.push(label("dl", 400, 40, "delilac d"), big("d", 400, 50, 120, fmt(f.d), f.bad ? "compare" : f.no ? "ghost" : "idle"), label("t", 560, 78, `proba: ${fmt(f.tries)}`, { size: 16 }));
      m.push(label("ol", 60, 134, "izvađeni činioci"), ...(f.out.length ? chips("o", 20, 146, f.out, () => "seen") : [label("no", 60, 168, "nijedan")]));
      if (f.done) m.push(center("d", 262, `odgovor: ${f.answer}`, 20));
      else if (f.d != null) m.push(center("c", 226, f.bad ? `${fmt(f.bad)} > 5` : f.stop ? `${fmt(f.d)} · ${fmt(f.d)} > ${fmt(f.rest)}` : f.no ? `${fmt(f.rest)} % ${f.d} = ${f.rest % f.d}` : f.out.length ? `${fmt(f.rest * f.d)} / ${f.d} = ${fmt(f.rest)}` : "kreće se od najmanjeg prostog broja"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("probno-deljenje", "probno deljenje")}: delioci se probaju redom, i svaki koji uspe odmah se izvadi. Pošto se ide od najmanjeg, izvađeni su uvek prosti brojevi. Poslednji koji ostane je i najveći, pa je na kraju dovoljno njega uporediti sa 5.</p>`],
      ["Zašto se staje kod korena", `
        <p>Ako ostatak ima delilac d, ima i njegov par rest / d. Manji od ta dva ne prelazi koren. Kad ni jedan broj do korena ne deli ostatak, on je prost ili je 1.</p>`],
      ["Zašto je završni uslov dovoljan", `
        <p>Unutar petlje svaki izvađeni činilac veći od 5 odmah prekida rad. Kad se dođe do kraja, izvađeni su dakle samo 2, 3 i 5. Preostali je 1 ili prost broj, i jedino on još može da smeta.</p>`],
      ["Zamka: d · d ne staje", `
        <p>Za n blizu 2<sup>31</sup> petlja stigne do 46.341, a kvadrat tog broja je 2.147.488.281 i prelazi <code>i32</code>. Uslov <code>d &lt;= rest / d</code> znači isto, a ne može da se prelije. Skoro ništa ne košta, jer isti količnik daje i ostatak koji sledeći red traži.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(√n)</b>: najgori je prost broj, na kom se ništa ne izvadi. Najveći <code>i32</code>, 2.147.483.647, baš je prost i traži 46.339 proba. Ružan broj se naprotiv brzo smanji, pa petlja završi posle nekoliko. <b>Memorija, O(1).</b></p>`],
      ["Šta se radi uzalud", `
        <p>Posle petice je sve odlučeno. Ako ostatak nije 1, broj nije ružan, i potpuno je svejedno da li je u njemu 7 ili 2.147.483.647. Sve probe od šestice naviše traže odgovor na pitanje koje niko nije postavio.</p>`],
    ],
  };

  // ---------- 2. skidanje ----------
  const P = [2, 3, 5], ROW = (r) => 116 + r * 42;
  const divideOut = {
    id: "skidanje", tab: "2. Skidanje činilaca", name: "Skidanje činilaca", file: "divide_out", technique: ["Trial division"], title: "Izvadi sve dozvoljeno i pogledaj šta je ostalo", height: 320,
    time: "O(log n)", space: "O(1)",
    lead: "Broj se deli sa 2 dok je deljiv, zatim sa 3, pa sa 5. Ako ostane 1, ničega drugog nije ni bilo.",
    pro: "Kratko, jasno i dovoljno brzo; spisak dozvoljenih činilaca se menja u jednom redu", con: "Broj krugova zavisi od ulaza, pa su baš ružni brojevi najsporiji",
    why: [["Prednost", "Ovako bi izgledao i kod u stvarnom programu: ništa ne mora da se dokazuje."], ["Mana", "Procesor teško predviđa posle koliko krugova petlja staje."]],
    frames({ n }) {
      const f = [];
      if (n <= 0) {
        f.push({ rest: n, out: [[], [], []], hl: ["if n <= 0 {"], say: n === 0 ? "Bez ovog uslova bi petlja za nulu radila zauvek: 0 % 2 = 0, a 0 / 2 = 0." : `Broj ${fmt(n)} je negativan, a ružni brojevi su pozitivni.` });
        f.push({ rest: n, out: [[], [], []], done: true, answer: false, hl: ["return false;"], say: `Vraća se ${yes(false)}, bez ijednog deljenja.` });
        return f;
      }
      let rest = n;
      const out = [[], [], []], snap = (o) => f.push({ rest, out: out.map((x) => [...x]), ...o });
      snap({ hl: ["let mut rest = n;"], say: `Ostatak kreće od ${fmt(n)}. Iz njega će redom izaći dvojke, trojke i petice.` });
      P.forEach((p, r) => {
        let k = 0;
        while (rest % p === 0) { rest /= p; out[r].push(p); k++; if (k <= 2) snap({ r, hl: ["rest /= p;"], say: k === 1 ? `Deljivo je sa ${p}: ostaje ${fmt(rest)}.` : `Opet deljivo sa ${p}: ostaje ${fmt(rest)}.` }); }
        if (k > 2) snap({ r, hl: ["rest /= p;"], say: `Još ${k - 2} ${plural(k - 2, "krug", "kruga", "krugova")} sa ${p}, i ostaje ${fmt(rest)}.` });
        snap({ r, stop: true, hl: ["while rest % p == 0 {"], say: `${fmt(rest)} ${k ? "više " : ""}nije deljivo sa ${p}: ostatak pri deljenju je ${rest % p}. ${r < 2 ? `Prelazi se na ${P[r + 1]}, a na ${p} se ne vraća, jer deljenje drugim brojem ne može da napravi nov činilac ${p}.` : "Dozvoljenih činilaca više nema."}` });
      });
      const ok = rest === 1;
      snap({ done: true, answer: ok, hl: ["rest == 1"], say: ok ? `Ostala je jedinica: broj je bio sastavljen samo od 2, 3 i 5. Odgovor je ${yes(true)}.` : `Ostalo je ${fmt(rest)}. U tome je bar jedan činilac veći od 5, i ne mora da se zna koji. Odgovor je ${yes(false)}.` });
      return f;
    },
    draw(f, { n }) {
      const m = [label("rl", 60, 36, "rest"), big("rest", 60, 46, 240, fmt(f.rest), f.done ? (f.answer ? "found" : "compare") : f.stop ? "compare" : "active")];
      if (n <= 0) return [...m, center("c", 180, n === 0 ? "0 / 2 = 0, pa opet 0 / 2" : `${fmt(n)} < 1`), ...(f.done ? [center("d", 262, "odgovor: false", 20)] : [])];
      if (f.r != null) m.push(mark.text("c", 340, 76, f.stop ? `${fmt(f.rest)} % ${P[f.r]} = ${f.rest % P[f.r]}` : `${fmt(f.rest * P[f.r])} / ${P[f.r]} = ${fmt(f.rest)}`, { size: 18, cls: "strong" }));
      P.forEach((p, r) => {
        const x = f.out[r];
        // najviše dvojki je 30, pa red mora da stane u širinu
        m.push(label("n" + p, 20, ROW(r) + 21, `${p}:`, { size: 16 }), ...x.map((_, i) => mark.cell(`o${p}_${i}`, 46 + i * 23, ROW(r), 21, 30, p, { size: 14, state: f.done && f.answer ? "found" : r === f.r && !f.stop ? "active" : "seen" })));
        if (!x.length) m.push(label("z" + p, 46, ROW(r) + 21, f.r == null && !f.done ? "još ništa" : f.done || r < f.r || (r === f.r && f.stop) ? "nijedna" : "još ništa"));
      });
      const s = f.out.map((x, r) => `${P[r]}^${x.length}`).join(" · ");
      m.push(center("e", 270, `${fmt(n)} = ${s} · ${fmt(f.rest)}`, 17));
      if (f.done) m.push(center("d", 304, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Od ${concept("probno-deljenje", "probnog deljenja")} su ostala samo tri delioca koja nešto znače. Sve što posle njih ostane po definiciji je zabranjeno, pa se dalje ne traži.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku važi n = 2<sup>a</sup> · 3<sup>b</sup> · 5<sup>c</sup> · rest, gde su a, b i c brojevi do sada izvađenih činilaca. Deljenje prebaci jedan činilac iz ostatka ulevo, a proizvod se ne menja. Na kraju ostatak nije deljiv ni sa 2, ni sa 3, ni sa 5. Ako je 1, n je ružan. Ako nije, ima prost činilac veći od 5.</p>`],
      ["Zašto redosled nije važan", `
        <p>Deljenjem sa 3 broj ne može da postane deljiv sa 2 ako već nije bio. Svaka petlja zato mora da se izvrši samo jednom, i mogu da idu bilo kojim redom. Dvojke se obično stavljaju prve, jer ih brojevi najčešće imaju, pa se ostatak najbrže smanji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: svako deljenje bar prepolovi broj, pa ih za <code>i32</code> ima najviše 30, za 2<sup>30</sup>. Broj koji nije deljiv nijednim od tri je gotov posle tri provere. <b>Memorija, O(1).</b></p>
        <p>Za slučajan broj je krugova malo: polovina brojeva nije parna, dve trećine nisu deljive sa 3, a četiri petine sa 5. Prosek je ispod dva deljenja.</p>`],
      ["Ista funkcija u zadatku koji sledi", `
        <p>U zadatku <a href="../leetcode_0264_ugly_number_2/index.html#provera">Ugly Number II</a> se traži n-ti ružan broj po redu. Ova provera se tamo može pozivati za svaki broj, i to je početno rešenje, ali preskupo: brojevi se brzo prorede, a proveravaju se svi. Bolja rešenja ružne brojeve <b>prave</b>, umesto da ih prepoznaju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for p in [2, 3, 5]</code> ide pravo kroz niz, bez <code>iter()</code> i bez zauzimanja memorije.</li>
        <li>Pošto su delioci poznati pri prevođenju, prevodilac petlju razvije na tri, a deljenja zameni množenjem i pomeranjem. Nijedna prava naredba za deljenje ne ostane.</li></ul>`],
    ],
  };

  // ---------- 3. jedan ostatak ----------
  const PX = (i) => 18 + i * 22.6;
  const parts = (n) => { let a = 0; while (n % 2 === 0) { n /= 2; a++; } const odd = n; let b = 0, c = 0; while (n % 3 === 0) { n /= 3; b++; } while (n % 5 === 0) { n /= 5; c++; } return { a, odd, b, c, r: n }; };
  const DIV = "ALL % i64::from(odd) == 0";
  const one = {
    id: "jedan_ostatak", tab: "3. Jedan ostatak", name: "Jedan ostatak", file: "one_remainder", best: true, technique: [], title: "Svi ružni neparni brojevi dele jedan isti broj", height: 330,
    time: "O(1)", space: "O(1)",
    lead: "Dvojke se skinu odjednom, pomeranjem bitova. Ono što ostane sme da ima samo trojke i petice, a to znači da mora da deli proizvod svih trojki i petica koje u <code>i32</code> uopšte mogu da stanu.",
    pro: "Bez petlje: najviše jedno pravo deljenje, ma koliko činilaca broj imao", con: "Tačnost zavisi od veličine tipa i od toga da su 3 i 5 prosti; to se iz koda ne vidi",
    why: [["Zašto je izabrano", "Najbolja složenost u najgorem slučaju, i najbrže na slučajnim brojevima."], ["Kada ne", "Kad se spisak činilaca menja. Tada je skidanje jedno po jedno jasnije i dovoljno brzo."]],
    frames({ n }) {
      const f = [];
      if (n <= 0) {
        f.push({ bad: true, hl: ["if n <= 0 {"], say: n === 0 ? "Nula u binarnom zapisu nema nijednu jedinicu, pa sve do kraja ima 32 nule. Pomeranje za 32 mesta u <code>i32</code> nije ni dozvoljeno." : `Broj ${fmt(n)} je negativan i odmah otpada.` });
        f.push({ bad: true, done: true, answer: false, hl: ["return false;"], say: `Vraća se ${yes(false)}, pre bilo kakvog računa.` });
        return f;
      }
      const q = parts(n), ok = q.r === 1;
      f.push({ step: 0, hl: ["const ALL: i64 = 3_i64.pow(19) * 5_i64.pow(13);"], say: "U <code>i32</code> staje najviše 19 trojki, jer je 3<sup>20</sup> već preveliko, i najviše 13 petica. Proizvod svih njih je jedan stalan broj, izračunat još pri prevođenju." });
      f.push({ step: 1, hl: ["let odd = n >> n.trailing_zeros();"], say: `Binarni zapis broja ${fmt(n)} se završava sa ${q.a} ${plural(q.a, "nulom", "nule", "nula")}. ${q.a ? `Svaka je jedna dvojka, pa se sve skinu jednim pomeranjem. Ostaje ${fmt(q.odd)}.` : "Broj je već neparan, pa se ništa ne pomera."}` });
      const cheap = q.odd % 3 && q.odd % 5;
      if (cheap) {
        f.push({ step: 2, hl: ["if odd % 3 != 0 && odd % 5 != 0 {"], say: `${fmt(q.odd)} nije deljivo ni sa 3 ni sa 5. Jedini takav ružan broj je 1, pa pravo deljenje nije ni potrebno. Tako prođe više od polovine neparnih brojeva.` });
        f.push({ step: 2, done: true, answer: ok, hl: ["return odd == 1;"], say: ok ? `Ostala je baš jedinica: broj ${q.a ? "su činile samo dvojke" : "nema nijedan prost činilac"}. Odgovor je ${yes(true)}.` : `Ostalo je ${fmt(q.odd)}, a ne 1. Odgovor je ${yes(false)}.` });
        return f;
      }
      f.push({ step: 2, hl: ["if odd % 3 != 0 && odd % 5 != 0 {"], say: `${fmt(q.odd)} jeste deljivo sa ${q.odd % 3 === 0 ? 3 : 5}, pa ima izgleda da bude ružan. Odlučuje pravo deljenje.` });
      f.push({ step: 3, hl: [DIV], say: `Deljenje stalnog broja ostatkom je precrtavanje parova. ${q.b && q.c ? "Trojke i petice nađu svoje parove gore" : q.b ? "Trojke nađu svoje parove gore" : "Petice nađu svoje parove gore"}${ok ? ", i dole ne ostane ništa neprecrtano." : `, ali za ${fmt(q.r)} para nema: gore su samo trojke i petice.`}` });
      const rem = ALL % BigInt(q.odd);
      f.push({ step: 4, rem: String(rem), hl: [DIV], say: ok ? "Količnik je ceo, dakle ostatak je 0. Procesor ne zna ništa o parovima, on samo izračuna taj jedan ostatak." : `Količnik nije ceo: ostatak je ${fmt(rem)}, a ne 0. Same činioce niko nije tražio.` });
      f.push({ step: 4, rem: String(rem), done: true, answer: ok, hl: [DIV], say: `Odgovor je ${yes(ok)}. Skidanje činilaca bi za isti broj ${q.a + q.b + q.c === 1 ? "imalo 1 krug" : `imalo ${q.a + q.b + q.c} ${plural(q.a + q.b + q.c, "krug", "kruga", "krugova")}`}, a ovde je deljenje jedno.` });
      return f;
    },
    draw(f, { n }) {
      if (f.bad) return [label("a", 270, 80, "n"), big("n", 270, 90, 220, fmt(n), "compare"), center("c", 190, n === 0 ? "0 nema poslednju jedinicu" : `${fmt(n)} < 1`), ...(f.done ? [center("d", 250, "odgovor: false", 20)] : [])];
      const q = parts(n), ok = q.r === 1, used = f.step >= 3;
      const m = [label("al", 18, 24, `ALL = 3^19 · 5^13 = ${fmt(ALL)}`), ...range(32).map((i) => { const t = i < 19, mine = t ? i < q.b : i - 19 < q.c; return mark.cell("t" + i, PX(i), 34, 21, 28, t ? 3 : 5, { size: 14, state: used ? (mine ? "found" : "seen") : f.step === 0 ? "active" : "idle" }); })];
      if (!f.step) return [...m, center("c", 130, "19 trojki i 13 petica", 17)];
      const bin = n.toString(2);
      m.push(label("nl", 18, 92, `n = ${fmt(n)}, binarno`), ...[...bin].map((b, i) => mark.cell("b" + (bin.length - i), W - 18 - (bin.length - i) * 22, 100, 20, 26, b, { size: 13, state: bin.length - i <= q.a ? "ghost" : f.step === 1 ? "active" : "seen" })));
      m.push(label("ol", 18, 156, `odd = ${fmt(q.odd)}`));
      if (f.step >= 3) {
        m.push(...range(q.b).map((i) => mark.cell("x" + i, PX(i), 168, 21, 28, 3, { size: 14, state: "found" })), ...range(q.c).map((i) => mark.cell("y" + i, PX(19 + i), 168, 21, 28, 5, { size: 14, state: "found" })));
        if (!ok) { const w = wide(q.r); m.push(mark.cell("bad", PX(q.b) + 8, 168, w, 28, fmt(q.r), { size: 14, state: "compare" }), label("np", PX(q.b) + 8, 214, "nema para")); }
      } else if (f.step === 2) m.push(mark.text("t3", 200, 192, `${fmt(q.odd)} % 3 = ${q.odd % 3}`, { anchor: "middle", cls: "strong" }), mark.text("t5", 560, 192, `${fmt(q.odd)} % 5 = ${q.odd % 5}`, { anchor: "middle", cls: "strong" }));
      if (f.step >= 4) m.push(center("c", 254, `ALL % ${fmt(q.odd)} = ${fmt(BigInt(f.rem))}`));
      if (f.done) m.push(center("d", 300, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>U zadatku <a href="../leetcode_0231_power_of_two/index.html#deljivost">Power of Two</a> se stepen dvojke prepoznaje po tome što deli najveći stepen dvojke u tipu. Ovde je isto, samo sa više činilaca. Broj sastavljen od trojki i petica deli svaki broj koji i jednih i drugih ima bar toliko.</p>`],
      ["Zašto je tačno", `
        <p>Neparan deo ružnog <code>i32</code> je 3<sup>b</sup> · 5<sup>c</sup>, gde b ne prelazi 19, a c ne prelazi 13. Zato deli 3<sup>19</sup> · 5<sup>13</sup>. Obrnuto, delilac tog proizvoda može da ima samo trojke i petice, jer je rastavljanje na proste činioce jedinstveno. Uslov dakle nije samo potreban nego i dovoljan.</p>`],
      ["Zašto se dvojke skidaju posebno", `
        <p>Sa dvojkama bi stalni broj bio 2<sup>30</sup> · 3<sup>19</sup> · 5<sup>13</sup>, a to ima 91 bit. Tip <code>i128</code> bi ga primio, ali se tada ostatak računa kroz pomoćnu funkciju, a ne jednom naredbom. Bez dvojki broj ima 61 bit i staje u <code>i64</code>.</p>`],
      ["Čemu provera pre deljenja", `
        <p>Deljenje broja od 64 bita je ovde najskuplja naredba. Od 15 uzastopnih neparnih brojeva njih 8 nije deljivo ni sa 3 ni sa 5, a za njih je odgovor poznat: ružan je samo 1. Provera deljivosti stalnim brojem je jedno množenje, pa se isplati. Bez nje bi na prostim brojevima ovo rešenje bilo višestruko sporije od skidanja činilaca; brojke su u poređenju.</p>`],
      ["Zamka: nula", `
        <p><code>trailing_zeros</code> za nulu vraća 32, a pomeranje <code>i32</code> za 32 mesta je greška: razvojna verzija prekine program. Kad bi i prošlo, ostalo bi deljenje nulom. Uslov <code>n &lt;= 0</code> mora da bude prvi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: jedno pomeranje, dve provere deljivosti i najviše jedno deljenje. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("trailing-zeros-i-count-ones", "trailing_zeros")} broji nule na kraju zapisa jednom naredbom procesora.</li>
        <li><code>3_i64.pow(19)</code> u ${concept("const", "const")} se računa pri prevođenju. Da proizvod ne staje, program se ne bi ni preveo.</li>
        <li>${concept("i64-from", "i64::from")} proširi delilac na isti tip bez mogućnosti gubitka.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 263, title: "Ugly Number", difficulty: "Lako", url: "https://leetcode.com/problems/ugly-number/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: takvi brojevi su u programima važni samo kao dužine za brzu Furijeovu transformaciju, a tada se traži prva pogodna dužina, i biblioteke za to imaju gotovu funkciju",
      summary: "Da li broj nema drugih prostih činilaca osim 2, 3 i 5.",
      topics: ["Math", "Smooth numbers"],
      techniques: ["Brute force", "Trial division"],
      structures: ["Binary representation"],
      rust: ["Bit shifts", "const", "i64::from", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 16 }],
      presets: [
        { label: "Zamka: sve ide do sedmice", values: { n: "1260" } },
        { label: "LeetCode 1: 6", values: { n: "6" } },
        { label: "LeetCode 2: 1", values: { n: "1" } },
        { label: "LeetCode 3: 14", values: { n: "14" } },
        { label: "Nula", values: { n: "0" } },
        { label: "Negativan", values: { n: "-6" } },
        { label: "Najveći ružan i32", values: { n: "2125764000" } },
        { label: "Najveći i32, prost", values: { n: "2147483647" } },
      ],
      parse(q) {
        const s = q.n.trim().replace(/−/g, "-").replace(/\./g, "");
        if (!/^-?\d+$/.test(s) || +s < MIN || +s > MAX) throw new Error(`n: ceo broj od ${fmt(MIN)} do ${fmt(MAX)}.`);
        return { n: Number(s) || 0 };
      },
      random(rnd) {
        const kind = rnd(), pick = (k) => Math.floor(rnd() * k);
        if (kind < 0.1) return { n: -pick(2 ** 31) };
        if (kind < 0.3) return { n: 1 + pick(MAX) };
        if (kind < 0.5) return { n: 1 + pick(200) };
        for (;;) {
          const n = 2 ** pick(31) * 3 ** pick(20) * 5 ** pick(14) * [1, 1, 7, 11, 49][pick(5)];
          if (n <= MAX) return { n };
        }
      },
      /** Nezavisno od scena: da li je broj među svim proizvodima stepena. */
      valid({ n }, ans) {
        let ugly = false;
        for (let c = 1; c <= MAX; c *= 5) for (let b = c; b <= MAX; b *= 3) for (let a = b; a <= MAX; a *= 2) if (a === n) ugly = true;
        return ans === ugly;
      },
    },
    scenes: [task, factorize, divideOut, one],
    compare: {
      nLabel: "broj bitova u ulazu",
      race: [5, 10, 15, 20, 25, 31],
      layouts: [["ugly", "ružni brojevi"], ["random", "slučajni brojevi"], ["prime", "prosti brojevi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vreme je za jedan broj. n je broj bitova: za 31 su to brojevi od 2<sup>30</sup> do 2<sup>31</sup>. Svaki poziv dobija drugačiji broj, i čeka odgovor prethodnog.",
      verdictTitle: "Izabrano: jedan ostatak",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v * 10) / 10)} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const u = at("ugly", 31), r = at("random", 31), p = at("prime", 31), k = "one_remainder";
        const names = { factorize: "rastavljanje", divide_out: "skidanje činilaca" }, kinds = { ugly: "ružni", random: "slučajni", prime: "prosti" };
        const gaps = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((s) => q[s] < q[k]).map((s) => ({ what: `${names[s]}, ${kinds[l]}, ${q.n} ${plural(q.n, "bit", "bita", "bitova")}`, a: q[s], b: q[k] }))));
        const text = (g) => `${g.what}: ${t(g.a)} prema ${t(g.b)}`, big = gaps.filter((g) => g.a < g.b * 0.9), small = gaps.filter((g) => g.a >= g.b * 0.9).sort((g, h) => g.a / g.b - h.a / h.b)[0];
        const loses = big.length ? `${big.map(text).join("; ")}. Ostali zaostaci su ispod 10 %.` : small ? `nigde za 10 % ili više. Najveći zaostatak: ${text(small)}.` : "od rešenja sa stranice ni na jednoj merenoj veličini.";
        return `<p>O(1) u najgorem slučaju. Za ružan broj od 31 bita mu treba ${t(u[k])}, za slučajan ${t(r[k])}, a za prost ${t(p[k])}.</p>
        <ul><li><b>Zašto ne rastavljanje:</b> za prost broj od 31 bita traje ${t(p.factorize)}, a izabrano ${t(p[k])}. Na ružnim brojevima je razlika manja, ${x(u.factorize, u[k])} puta.</li>
        <li><b>Zašto ne skidanje činilaca:</b> na ružnim brojevima od 31 bita je ${x(u.divide_out, u[k])} puta sporije (${t(u.divide_out)}), jer za svaki činilac ima jedan krug. Na slučajnim je razlika mala: ${t(r.divide_out)} prema ${t(r[k])}.</li>
        <li><b>Šta donosi provera pre deljenja:</b> kad se svaki broj deli bez nje, prost broj od 31 bita traje ${t(p.only_divide)} umesto ${t(p[k])}. Za ružan je obrnuto, ${t(u.only_divide)} prema ${t(u[k])}, jer tada provera ništa ne uštedi.</li>
        <li><b>Gde izabrano gubi:</b> ${loses} Skidanje činilaca u kom dvojke skida <code>trailing_zeros</code>, opisano ispod, na slučajnim brojevima od 31 bita traje ${t(r.shift_loop)} prema ${t(r[k])}, a na ružnim ${t(u.shift_loop)} prema ${t(u[k])}.</li></ul>
        <p>Sve ovo su nanosekunde. U programu u kom se ne proveravaju milioni brojeva, skidanje činilaca je razuman izbor zato što se odmah vidi šta radi.</p>`;
      },
      article: [
        ["Tri pitanja umesto jednog", `
          <table><thead><tr><th>rešenje</th><th>šta zapravo pita</th><th>kad staje</th></tr></thead><tbody>
          <tr><td>rastavljanje</td><td>koji su svi prosti činioci?</td><td>kod korena ostatka, ili kod prvog zabranjenog</td></tr>
          <tr><td>skidanje činilaca</td><td>šta ostane bez 2, 3 i 5?</td><td>kad se istroše 2, 3 i 5</td></tr>
          <tr><td>jedan ostatak</td><td>da li broj deli 3<sup>19</sup> · 5<sup>13</sup>?</td><td>odmah</td></tr></tbody></table>
          <p>Svako sledeće pita manje od prethodnog, pa manje i računa. Zadatak traži samo da ili ne, pa je sve što se usput sazna preko toga višak.</p>`],
        ["Zašto su ružni brojevi najsporiji za petlju", `
          <p>Slučajan broj ima malo malih činilaca, i petlje brzo stanu. Ružan broj je ceo sastavljen od njih, pa svaki prođe kroz petlju. Uz to procesor ne može da pogodi posle koliko krugova petlja staje, i svaki pogrešan pokušaj košta desetak i više taktova.</p>`],
        ["Šta ako se spisak činilaca promeni", `
          <p>Kod skidanja se dopiše broj u niz. Kod jednog ostatka mora ponovo da se izračuna koliko puta svaki činilac staje u tip, i da se proveri da proizvod staje u 64 bita. Sa sedmicom bi to već bilo previše: 3<sup>19</sup> · 5<sup>13</sup> · 7<sup>11</sup> ima 92 bita.</p>`],
        ["Nastavak", `
          <p>Sledeći zadatak, <a href="../leetcode_0264_ugly_number_2/index.html">Ugly Number II</a>, traži n-ti ružan broj. Tamo se pokaže da je prepoznavanje pogrešan smer: ružni brojevi se mnogo lakše prave jedan od drugog.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dvojke preko <code>trailing_zeros</code>, trojke i petice petljom.</b> Ista ideja kao skidanje činilaca, sa jednom petljom manje. Na slučajnim brojevima je u merenju i najbrže, ali petlje za ružne ostaju. Vreme je u poređenju iznad.</li>
          <li><b>Rekurzija.</b> <code>is_ugly(n / 2)</code> ako je paran, i tako redom. Isti koraci, zapisani pozivima.</li>
          <li><b>Tabela svih ružnih brojeva.</b> Ima ih samo 1.691 do najvećeg <code>i32</code>, pa bi binarna pretraga imala 11 koraka. Tabela mora prvo da se napravi, a za to služi sledeći zadatak.</li>
          <li><b>Najveći zajednički delilac.</b> Deli broj sa gcd(n, 30) dok može. Svaki krug skine do tri različita činioca, ali gcd sam ima petlju.</li></ul>`],
      ],
    },
  });
})();
