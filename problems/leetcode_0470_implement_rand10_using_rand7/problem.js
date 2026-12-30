// Implement Rand10() Using Rand7(): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rolls = (n) => `${n} ${plural(n, "bacanje", "bacanja", "bacanja")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 3;

  // ---------- rand7: isti postupak kao `Rand7::roll` u src/lib.rs ----------
  const MASK = (1n << 64n) - 1n;
  function generator(seed) {
    let state = BigInt(seed);
    return () => {
      for (;;) {
        state = (state + 0x9E3779B97F4A7C15n) & MASK;
        let z = state;
        z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
        z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
        z ^= z >> 31n;
        const wide = z * 7n;
        if ((wide & MASK) >= 2n) return Number(wide >> 64n) + 1; // 2^64 mod 7 = 2
      }
    };
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 16, ...o });
  const SHOWN = 16;
  /** Dosadašnja bacanja; ona iz ranijih poziva su prigušena. `fresh` je broj bacanja u tekućem pozivu. */
  const tape = (y, all, fresh) => {
    const from = Math.max(0, all.length - SHOWN);
    return [label("tl", 16, y + 20, from ? "… rand7()" : "rand7()"), ...all.slice(from).map((v, i) => mark.cell("t" + (i + from), 96 + i * 34, y, 30, 30, v, { size: 15, state: i + from === all.length - 1 && fresh ? "active" : i + from >= all.length - fresh ? "seen" : "dim" }))];
  };
  const results = (x, y, n, out) => [label("ol", x, y - 8, "vraćeno"), ...range(n).map((i) => mark.cell("o" + i, x + i * 58, y, 50, 36, out[i] ?? "", { size: 18, state: i < out.length ? "found" : "ghost" }))];
  const CELL = 40, TX = 56, TY = 62, RH = 28, PX = 390;
  /**
   * Tabela ishoda: red je dosadašnja vrednost, kolona je novo bacanje. U polju piše rezultat od 1 do 10,
   * a višak je označen sa ×. `row` i `col` su izabrani.
   */
  const table = (rows, { row, col } = {}) => {
    const fair = rows * 7 - ((rows * 7) % 10);
    return [label("tc", TX, 24, "novo bacanje"), ...range(7).map((c) => mark.text("c" + c, TX + c * CELL + 18, 50, c + 1, { anchor: "middle", cls: c === col ? "strong" : "label", size: 13 })),
      ...range(rows).flatMap((r) => [mark.text("r" + r, TX - 12, TY + r * RH + 17, r, { anchor: "end", cls: r === row ? "strong" : "label", size: 12 }),
        ...range(7).map((c) => { const v = r * 7 + c, ok = v < fair, here = r === row && c === col; return mark.cell(`g${r}_${c}`, TX + c * CELL, TY + r * RH, CELL - 4, RH - 4, ok ? (v % 10) + 1 : "×", { size: 13, state: here ? (ok ? "found" : "compare") : r === row && col == null ? "active" : ok ? "idle" : "ghost" }); })])];
  };
  const panel = (lines) => lines.map((t, i) => (i ? label("p" + i, PX, 66 + i * 26, t, { size: 15 }) : strong("p0", PX, 66, t)));

  // ---------- 0. zadatak ----------
  /** Rezultati po najkraćem postupku, bez kadrova; koriste ih scene koje ne prate bacanja. */
  const play = ({ n, seed }) => { const roll = generator(seed); return range(n).map(() => { for (;;) { const v = (roll() - 1) * 7 + roll() - 1; if (v < 40) return (v % 10) + 1; } }); };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Od sedam jednakih šansi napravi deset", height: 330,
    lead: "Postoji samo funkcija <b>rand7()</b>, koja daje ceo broj od 1 do 7, svaki sa istom šansom. Napravi <b>rand10()</b>, koja isto tako daje broj od 1 do 10. Drugi izvor slučajnosti nije dozvoljen.",
    frames(input) {
      const out = play(input), f = [];
      f.push({ k: 1, say: "Jedno bacanje ima sedam ishoda, a treba deset. Kako god se rezultati podele, tri broja ne bi dobila ništa." });
      f.push({ k: 2, say: "Dva bacanja zajedno imaju 7 · 7 = 49 ishoda. Svaki par, prvo pa drugo, ima istu šansu, 1/49. Sada ishoda ima dovoljno." });
      f.push({ k: 2, four: true, say: "Podeli ih na deset jednakih grupa: po <b>četiri</b> ishoda za svaki rezultat, i to je 40. Preostalih 9 (oznaka ×) ne može da se podeli na deset, i ne sme nikome da se da." });
      f.push({ k: 3, powers: true, say: "Ni više bacanja ne pomaže da se podeli bez ostatka: 7, 49, 343, 2.401… završavaju se na 7, 9, 3 ili 1, nikad na 0. Zato <b>nijedan</b> postupak nema gornju granicu broja bacanja. Pita se samo koliko ih je u proseku." });
      f.push({ k: 3, powers: true, done: true, answer: out, say: `Kad padne višak, baca se dalje. Za ${input.n} ${plural(input.n, "poziv", "poziva", "poziva")} i zadato seme jedan ispravan ishod je <b>${out.join(", ")}</b>. Rešenja se razlikuju po tome šta rade sa viškom.` });
      return f;
    },
    draw(f, { n }) {
      if (f.k === 1) return [label("a", 60, 60, "rand7() daje"), ...range(7).map((i) => mark.cell("a" + i, 60 + i * 60, 72, 52, 40, i + 1, { state: "active" })), label("b", 60, 160, "rand10() treba da daje"), ...range(10).map((i) => mark.cell("b" + i, 60 + i * 60, 172, 52, 40, i + 1, { state: i < 7 ? "idle" : "compare" })), label("c", 60, 250, "za tri rezultata nema ishoda", { size: 16 })];
      if (f.k === 2) {
        const all = range(49);
        return [label("tc", TX, 24, "drugo bacanje"), ...range(7).map((c) => mark.text("c" + c, TX + c * CELL + 18, 50, c + 1, { anchor: "middle", cls: "label", size: 13 })), ...range(7).map((r) => mark.text("r" + r, TX - 12, TY + r * RH + 17, r + 1, { anchor: "end", cls: "label", size: 12 })),
          ...all.map((v) => mark.cell(`g${Math.floor(v / 7)}_${v % 7}`, TX + (v % 7) * CELL, TY + Math.floor(v / 7) * RH, CELL - 4, RH - 4, f.four ? (v < 40 ? (v % 10) + 1 : "×") : v, { size: 13, state: f.four ? (v >= 40 ? "ghost" : v % 10 === 0 ? "found" : "seen") : "idle" })),
          ...panel(f.four ? ["49 = 4 · 10 + 9", "svaki rezultat ima 4 polja", "jedinica je na zelenim poljima", "devet polja je višak"] : ["49 ishoda", "red je prvo bacanje", "u polju je redni broj ishoda"])];
      }
      const rows = [[1, 7], [2, 49], [3, 343], [4, 2401]];
      return [label("h1", 90, 40, "bacanja"), label("h2", 230, 40, "ishoda"), label("h3", 380, 40, "za svaki rezultat"), label("h4", 570, 40, "višak"), ...rows.flatMap(([k, v], i) => [mark.cell("k" + i, 90, 54 + i * 44, 90, 36, k), mark.cell("v" + i, 230, 54 + i * 44, 100, 36, v, { state: "seen" }), mark.cell("q" + i, 380, 54 + i * 44, 130, 36, Math.floor(v / 10), { state: "active" }), mark.cell("w" + i, 570, 54 + i * 44, 90, 36, v % 10, { state: "compare" })]), ...(f.done ? results(290, 264, n, f.answer) : [label("c", W / 2, 270, "višak nikad nije nula", { anchor: "middle", size: 16 })])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Kao da postoji poštena kockica sa sedam strana, a igra traži deset. LeetCode zada broj n, pozove ${code("rand10()")} toliko puta, i proveri da li su rezultati ravnomerni. n je od 1 do 100.000. Tačan niz brojeva nije propisan, jer je slučajan.</p>`],
      ["Ključno zapažanje", `
        <p>Dva bacanja ne treba <b>sabirati</b>, nego <b>poređati</b>: prvo bira red, drugo mesto u redu. Tako se od 7 jednako verovatnih ishoda dobije 49 jednako verovatnih. To je isto kao pisanje broja u osnovi 7, gde je svako bacanje jedna cifra. Vidi ${concept("cifra-po-cifra", "Digit by digit")}.</p>
        <p>Drugi deo: skup jednako verovatnih ishoda sme da se skrati. Ono što ostane i dalje je jednako verovatno. Zato višak može da se odbaci, i to je ${concept("uzorkovanje-odbacivanjem", "Rejection sampling")}.</p>`],
      ["Zašto broj bacanja nema granicu", `
        <p>Pretpostavi da postupak uvek završi posle najviše k bacanja. Produži kraće puteve do k, i dobije se 7<sup>k</sup> jednako verovatnih nizova. Svaki rezultat mora da dobije tačno desetinu, dakle 7<sup>k</sup> mora da bude deljivo sa 10. Nije, jer sedmica nema ni dvojku ni peticu među činiocima.</p>
        <p>Neograničen broj ne znači da se dugo čeka. Kod najjednostavnijeg rešenja posle deset bacanja nije gotovo samo u jednom od oko pet hiljada slučajeva.</p>`],
      ["Šta se meri", `
        <p>Uz zadatak stoje dva dodatna pitanja: koliki je očekivan broj poziva ${code("rand7()")}, i može li da bude manji. Na oba ovde postoji tačan odgovor, bez procene: 2,45 za tabelu sa odbacivanjem i 329/150, oko 2,19, kad se višak ponovo upotrebi. Manje od toga nije moguće.</p>`],
      ["Kako LeetCode daje rand7", `
        <p>Tamo ${code("rand7()")} postoji kao obična funkcija, a potpis je ${code("pub fn rand10() -> i32")}. Ovde ${code("rand7")} stiže kao parametar, da bi test mogao da zada svako bacanje. Pre slanja obriši parametar u zagradi; telo funkcije ostaje isto.</p>`],
    ],
  };

  // ---------- 1. dva puta pet ----------
  const factors = {
    id: "dva_puta_pet", tab: "1. Dva puta pet", name: "Dva puta pet", file: "two_factors", technique: ["Rejection sampling"], title: "Jedno bacanje za polovinu, drugo za mesto u njoj", height: 380,
    time: "O(1)", space: "O(1)",
    lead: "Deset je 2 · 5. Prvo bacanje bira donju ili gornju polovinu, drugo jedan od pet brojeva u njoj. Svako se ponavlja samo za sebe dok ne padne dozvoljen broj.",
    pro: "Svaki korak se proverava napamet; nema množenja ni tabele", con: "U proseku 2,57 poziva, najviše od tri rešenja",
    why: [["Prednost", "Kad se baci pogrešan broj, ponavlja se samo jedno bacanje, a ne oba."], ["Mana", "Drugo bacanje odbacuje dva od sedam ishoda, a to je mnogo."]],
    frames({ n, seed }) {
      const roll = generator(seed), all = [], out = [], f = [], told = {};
      const once = (key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };
      const snap = (o) => f.push({ all: [...all], out: [...out], ...o });
      snap({ fresh: 0, hl: ["pub fn rand10"], say: "Gornji red je prvo bacanje, donji drugo. Brojevi označeni sa × se ne koriste: kad padnu, isto bacanje se ponavlja." });
      for (let c = 0; c < n; c++) {
        let fresh = 0;
        const next = () => { const v = roll(); all.push(v); fresh++; return v; };
        let half = next();
        while (half === 7) { snap({ fresh, half, hl: ["while half == 7 {"], say: `Pala je sedmica. ${once("seven", "Od 1 do 7 ima četiri neparna i tri parna broja, pa bi sa njom gornja polovina bila češća. ")}Baca se ponovo.` }); half = next(); }
        const up = half % 2 === 1;
        snap({ fresh, half, up, hl: ["let mut half = rand7();"], say: `Palo je ${half}, ${up ? "neparno, pa se bira gornja polovina, 6 do 10" : "parno, pa se bira donja polovina, 1 do 5"}.${once("half", " Parnih i neparnih između 1 i 6 ima po tri, dakle šanse su jednake.")}` });
        let fifth = next();
        while (fifth > 5) { snap({ fresh, half, up, fifth, hl: ["while fifth > 5 {"], say: `Drugo bacanje je ${fifth}. ${once("six", "Mesta u polovini ima pet, pa se šestica i sedmica odbacuju. Izabrana polovina ostaje.", "I to se odbacuje.")}` }); fifth = next(); }
        const got = up ? fifth + 5 : fifth;
        out.push(got);
        snap({ fresh, half, up, fifth, got, hl: ["let mut fifth = rand7();", up ? "fifth + 5" : "if half % 2 == 0"], say: `Drugo bacanje je ${fifth}, i to je mesto u polovini. Rezultat je <b>${got}</b>, posle ${fresh} ${plural(fresh, "bacanja", "bacanja", "bacanja")}.` });
      }
      snap({ fresh: 0, done: true, answer: [...out], hl: ["let mut fifth = rand7();"], say: `Gotovo: <b>${out.join(", ")}</b>, ukupno ${rolls(all.length)}. U proseku prvi korak traži 7/6, a drugi 7/5 bacanja, zajedno 77/30, oko 2,57.` });
      return f;
    },
    draw(f, { n }) {
      const x = (i) => 60 + i * 60, box = (key, y, i, t, state) => mark.cell(key + i, x(i), y, 52, 36, t, { size: 17, state });
      const m = [label("a_", 60, 32, "prvo bacanje: koja polovina"), ...range(7).map((i) => box("a", 42, i, i < 6 ? i + 1 : "7 ×", f.half === i + 1 ? (i < 6 ? "active" : "compare") : i === 6 ? "ghost" : "idle")),
        label("b_", 60, 112, "drugo bacanje: mesto u polovini"), ...range(7).map((i) => box("b", 122, i, i < 5 ? i + 1 : `${i + 1} ×`, f.fifth === i + 1 ? (i < 5 ? "active" : "compare") : i > 4 ? "ghost" : "idle")),
        label("c_", 60, 192, "rezultat"), ...range(10).map((i) => box("c", 202, i, i + 1, f.got === i + 1 ? "found" : f.up != null && (i > 4) === f.up ? "seen" : f.up != null ? "dim" : "idle"))];
      return [...m, ...results(60, 276, n, f.out), ...tape(336, f.all, f.fresh)];
    },
    article: [
      ["Ideja", `
        <p>Ako su dva izbora nezavisna i svaki je ravnomeran, ravnomeran je i par. Deset rezultata je par (polovina, mesto): dva puta pet. Zato je dovoljno napraviti pošten izbor od 2 i pošten izbor od 5, a oba su lakša od 10.</p>`],
      ["Pošten izbor od dva", `
        <p>Od brojeva 1 do 7 su četiri neparna. „Parno ili neparno“ zato nije pošteno: 4/7 prema 3/7. Kad se sedmica izbaci, ostaju po tri. Mogla je da se izbaci i bilo koja druga neparna, ali poslednji broj se najlakše proverava.</p>`],
      ["Zašto se polovina ne baca ponovo", `
        <p>Kad drugo bacanje bude 6 ili 7, prvo je već ravnomerno izabrano i nema veze sa drugim. Njegovo ponavljanje bi bilo tačno, ali skuplje.</p>`],
      ["Očekivan broj bacanja", `
        <p>Ako korak uspe sa šansom p, u proseku treba 1/p pokušaja. Prvi uspeva sa 6/7, drugi sa 5/7. Ukupno je 7/6 + 7/5 = <b>77/30</b>, oko 2,57. Zašto baš 1/p, objašnjeno je na stranici ${concept("uzorkovanje-odbacivanjem", "Rejection sampling")}.</p>`],
      ["Kako se prenosi na druge brojeve", `
        <p>Za bilo koji broj koji se rastavlja na činioce ne veće od 7, na primer 12 = 3 · 4 ili 30 = 5 · 6. Za prost broj veći od 7, kao 11, ovaj način ne radi, a tabela iz sledećeg rešenja radi.</p>`],
      ["Složenost i detalji", `
        <p><b>Vreme, O(1)</b> u proseku; gornja granica ne postoji. <b>Memorija, O(1).</b> Parametar ${code("impl FnMut() -> i32")} znači „bilo šta što može da se pozove i pri tom menja svoje stanje“, a generator baš to radi. Zato je uz njega ${code("mut")}.</p>`],
    ],
  };

  // ---------- 2. tabela 7 × 7 ----------
  const reject = {
    id: "odbacivanje", tab: "2. Tabela 7 × 7", name: "Tabela 7 × 7", file: "reject_49", technique: ["Rejection sampling"], title: "Od 49 polja uzmi 40, a za ostala baci iz početka", height: 380,
    time: "O(1)", space: "O(1)",
    lead: "Dva bacanja izaberu polje u tabeli 7 × 7. Prvih 40 polja daje rezultat, po četiri za svaki broj. Ako padne jedno od poslednjih 9, oba bacanja se zaborave i počinje se ponovo.",
    pro: "Jedan izraz i jedan uslov; kad je rand7 vrlo jeftin, i najbrže u merenju", con: "Skoro svaki peti put propadnu oba bacanja, iako višak nije beskoristan",
    why: [["Prednost", "Najkraće rešenje, i najlakše da se dokaže."], ["Mana", "U proseku 2,45 poziva, a moguće je 2,19."]],
    frames({ n, seed }) {
      const roll = generator(seed), all = [], out = [], f = [], told = {};
      const once = (key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };
      const snap = (o) => f.push({ all: [...all], out: [...out], ...o });
      snap({ fresh: 0, lines: ["49 polja", "u polju je rezultat", "× je višak, njih 9"], hl: ["pub fn rand10"], say: "Red bira prvo bacanje, kolonu drugo. Redovi su označeni od 0, jer se od bacanja odmah oduzima 1. Svaki rezultat od 1 do 10 stoji na tačno četiri polja." });
      const CELLS = "let cell = (rand7() - 1) * 7 + rand7() - 1;";
      for (let c = 0; c < n; c++) {
        let fresh = 0;
        for (;;) {
          const a = roll(); all.push(a); fresh++;
          snap({ fresh, row: a - 1, lines: [`prvo bacanje: ${a}`, `red ${a - 1}`], hl: [CELLS], say: `Prvo bacanje je ${a}, dakle red ${a - 1}.${once("row", ` U njemu je sedam polja, od ${(a - 1) * 7} do ${(a - 1) * 7 + 6}.`)}` });
          const b = roll(); all.push(b); fresh++;
          const v = (a - 1) * 7 + b - 1, lines = [`polje ${a - 1} · 7 + ${b} − 1 = ${v}`];
          if (v < 40) { out.push((v % 10) + 1); snap({ fresh, row: a - 1, col: b - 1, lines: [...lines, `${v} % 10 + 1 = ${(v % 10) + 1}`], hl: ["return cell % 10 + 1;"], say: `Drugo bacanje je ${b}. Polje ${v} je među prvih 40, pa je rezultat poslednja cifra plus jedan: <b>${(v % 10) + 1}</b>.${fresh > 2 ? ` Za ovaj broj je trebalo ${rolls(fresh)}.` : ""}` }); break; }
          snap({ fresh, row: a - 1, col: b - 1, lines: [...lines, "višak: baca se iz početka"], hl: ["if cell < 40 {"], say: `Drugo bacanje je ${b}. Polje ${v} nije manje od 40 i <b>odbacuje se</b>. ${once("drop", "Kad bi i ono dalo rezultat, neki brojevi bi imali pet polja, a ostali četiri. Oba bacanja propadaju.", "Opet ispočetka.")}` });
        }
      }
      snap({ fresh: 0, lines: [`ukupno: ${rolls(all.length)}`, "u proseku 2 · 49/40 = 2,45"], done: true, answer: [...out], hl: ["loop {"], say: `Gotovo: <b>${out.join(", ")}</b>, ukupno ${rolls(all.length)}. Pokušaj uspe sa šansom 40/49, pa je u proseku 49/40 pokušaja po dva bacanja, dakle 2,45.` });
      return f;
    },
    draw: (f, { n }) => [...table(7, { row: f.row, col: f.col }), ...panel(f.lines), ...results(PX, 240, n, f.out), ...tape(336, f.all, f.fresh)],
    article: [
      ["Ideja", `
        <p>${code("(a − 1) · 7 + b − 1")} je redni broj polja, od 0 do 48. Svaki broj nastaje iz tačno jednog para bacanja, pa su svi jednako verovatni. Isti izraz služi za mesto u tabeli zapisanoj u jednom nizu: red puta širina plus kolona.</p>`],
      ["Zašto je tačno", `
        <p>Pokušaj koji uspe završi na jednom od 40 polja, svako sa istom šansom. Rezultat r imaju polja r − 1, r + 9, r + 19 i r + 29, uvek četiri. Pokušaj koji ne uspe ne ostavlja nikakav trag, pa sledeći kreće pod istim uslovima. Šansa za svaki rezultat je zato 4/40.</p>`],
      ["Očekivan broj bacanja, tačno", `
        <p>Neka je E traženi prosek. Dva bacanja se uvek potroše. Sa šansom 9/49 se sve ponavlja, i tada treba još E:</p>
        <p><code>E = 2 + 9/49 · E, dakle E = 98/40 = 2,45</code></p>
        <p>Test to potvrđuje brojanjem svih nizova bacanja, a ne merenjem proseka.</p>`],
      ["Zašto baš 40, a ne 10", `
        <p>I granica 10 bi bila poštena: rezultat je tada samo redni broj polja plus jedan. Ali bi uspeo tek svaki peti pokušaj, i bilo bi 9,8 bacanja u proseku. Uzima se <b>najveći</b> umnožak broja 10 koji staje u 49.</p>`],
      ["Dve sitne zamke", `
        <ul><li><b>Bez oduzimanja jedinice.</b> ${code("rand7() * 7 + rand7()")} ide od 8 do 56. I to je 49 različitih vrednosti, ali granica 40 tada seče na pogrešnom mestu.</li>
        <li><b>Isto bacanje dvaput.</b> Ako se rezultat sačuva pa upotrebi i za red i za kolonu, dobije se samo sedam polja na dijagonali. ${code("rand7()")} mora da se pozove dvaput.</li></ul>`],
      ["Složenost i detalji", `
        <p><b>Vreme, O(1)</b> u proseku, <b>memorija, O(1)</b>. Rust garantuje da se izrazi računaju sleva nadesno, pa je prvo bacanje uvek red. Za ispravnost to nije važno, ali jeste za test koji zadaje bacanja redom.</p>`],
    ],
  };

  // ---------- 3. višak se koristi ----------
  const reuse = {
    id: "visak", tab: "3. Višak se koristi", name: "Višak se koristi", file: "reuse_rest", best: true, technique: ["Rejection sampling", "Digit by digit"], title: "Odbačeno polje je novi, manji slučajan broj", height: 380,
    time: "O(1)", space: "O(1)",
    lead: "Počinje isto: 49 polja, uzima se 40. Ali kad padne jedno od 9 polja viška, zna se <b>koje</b>, i svih 9 je jednako verovatno. Sa još jednim bacanjem to je 63 ishoda, od kojih je dobro 60.",
    pro: "Najmanji mogući prosek, 2,19 poziva; isti kod radi za bilo koja dva broja strana", con: "Kad je rand7 vrlo jeftin, dodatno računanje pojede uštedu",
    why: [["Zašto je izabrano", "Zadatak traži najmanje poziva rand7, a dokazano je da manje ne može. Kad poziv košta mnogo više od samog računa, to je i najbrže."], ["Ključ", "Odbacuje se ishod, ali ne i slučajnost u njemu."]],
    frames({ n, seed }) {
      const roll = generator(seed), all = [], out = [], f = [], told = {};
      const once = (key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };
      const snap = (o) => f.push({ all: [...all], out: [...out], ...o });
      snap({ fresh: 0, rows: 7, lines: ["pamte se dva broja", "value: koji je ishod pao", "range: od koliko mogućih"], hl: ["pub fn rand10"], say: `Tabela je ista. Novo je pravilo koje važi u svakom trenutku: ${code("value")} je neki od brojeva od 0 do ${code("range − 1")}, i <b>svi su jednako verovatni</b>.` });
      for (let c = 0; c < n; c++) {
        let value = roll() - 1, size = 7, fresh = 1;
        all.push(value + 1);
        snap({ fresh, rows: 7, row: value, lines: [`bacanje: ${value + 1}`, `value = ${value}, range = 7`], hl: ["let (mut value, mut range) = (rand7() - 1, 7);"], say: `Prvo bacanje je ${value + 1}, pa je value ${value}, od sedam mogućih.${once("first", " Za deset rezultata to nije dovoljno.")}` });
        for (;;) {
          const b = roll(), rows = size, row = value; all.push(b); fresh++;
          value = value * 7 + b - 1; size *= 7;
          const rest = size % 10, fair = size - rest, sizes = [`value = ${row} · 7 + ${b} − 1 = ${value}`, `range = ${rows} · 7 = ${size}`];
          if (value < fair) {
            out.push((value % 10) + 1);
            snap({ fresh, rows, row, col: b - 1, lines: [...sizes, `dobrih ${fair}, višak ${rest}`, `${value} % 10 + 1 = ${(value % 10) + 1}`], hl: ["return value % 10 + 1;"], say: `Bacanje je ${b}, i value je ${value} od ${size}. ${rows === 7 ? "Među prvih 40 je" : `Dobrih je sada ${fair} od ${size}, i ovo je među njima`}, pa je rezultat <b>${(value % 10) + 1}</b>, posle ${fresh} bacanja.` });
            break;
          }
          snap({ fresh, rows, row, col: b - 1, lines: [...sizes, `dobrih ${fair}, višak ${rest}`, "palo je u višak"], hl: ["let rest = range % 10;"], say: fair ? `Bacanje je ${b}, i value je ${value}, a to je višak: dobrih je samo ${fair}. ${once("excess", `Umesto da se sve zaboravi, primeti šta se zna: palo je jedno od ${rest} polja sa oznakom ×, a <b>svako od njih je jednako verovatno</b>.`, `Ostaje izbor od ${rest}.`)}` : `Bacanje je ${b}. Od samo ${size} ishoda ne može na deset delova, pa su svi višak.` });
          value -= fair; size = rest;
          snap({ fresh, rows: size, row: value, lines: [`value = ${value}, range = ${size}`, size === 1 ? "ne zna se više ništa" : `sledeće bacanje: ${size} · 7 = ${size * 7} ishoda`], hl: ["value -= range - rest;", "range = rest;"], say: size === 1 ? "Ostao je jedan jedini mogući ishod, pa u njemu slučajnosti više nema. Odavde se praktično kreće iz početka, ali bez posebnog koda za to." : fair ? `Višak se prebroji od nule: value je ${value}, od ${size} ${plural(size, "mogućeg", "moguća", "mogućih")}. Nova tabela ima ${size} ${plural(size, "red", "reda", "redova")}, a ${once("one", "treba samo <b>jedno</b> novo bacanje, umesto dva", "opet je dovoljno jedno bacanje")}.` : `Zadržava se value = ${value} od ${size}, isto kao posle prvog bacanja.` });
        }
      }
      snap({ fresh: 0, rows: 7, lines: [`ukupno: ${rolls(all.length)}`, "u proseku 329/150, oko 2,19"], done: true, answer: [...out], hl: ["loop {"], say: `Gotovo: <b>${out.join(", ")}</b>, ukupno ${rolls(all.length)}. U proseku ih je 329/150, oko 2,19, i nijedan postupak ne može sa manje.` });
      return f;
    },
    draw: (f, { n }) => [...table(f.rows, { row: f.row, col: f.col }), ...panel(f.lines), ...results(PX, 240, n, f.out), ...tape(336, f.all, f.fresh)],
    article: [
      ["Ideja", `
        <p>Kad se u tabeli 7 × 7 odbaci polje 45, ne zna se samo „nije uspelo“. Zna se i da je palo baš šesto od devet polja viška. To je pošten slučajan broj od 0 do 8, dobijen besplatno. Sledeće bacanje ga proširi na 63 ishoda, a 63 se deli na deset mnogo bolje nego 49: višak je samo 3.</p>`],
      ["Lanac viškova", `
        <table><thead><tr><th>bacanje</th><th>ishoda</th><th>dobrih</th><th>višak</th><th>šansa da se stigne dovde bez rezultata</th></tr></thead><tbody>
        <tr><td>1.</td><td>7</td><td>0</td><td>7</td><td>1</td></tr>
        <tr><td>2.</td><td>7 · 7 = 49</td><td>40</td><td>9</td><td>9/49, oko 18 %</td></tr>
        <tr><td>3.</td><td>9 · 7 = 63</td><td>60</td><td>3</td><td>3/343, ispod 1 %</td></tr>
        <tr><td>4.</td><td>3 · 7 = 21</td><td>20</td><td>1</td><td>1/2.401</td></tr>
        <tr><td>5.</td><td>1 · 7 = 7</td><td>0</td><td>7</td><td>isto kao posle prvog</td></tr></tbody></table>
        <p>Poslednja kolona je šansa da posle tog bacanja još nije gotovo.</p>`],
      ["Očekivan broj bacanja, tačno", `
        <p>Prosek je zbir šansi da je potrebno još jedno bacanje: prvo i drugo su uvek potrebni, treće sa 9/49, četvrto sa 3/343, a zatim se sa 1/2.401 sve ponavlja:</p>
        <p><code>E = 1 + 1 + 9/49 + 3/343 + E/2401</code></p>
        <p>Odatle je E · 2400/2401 = 752/343, dakle <b>E = 329/150</b>, oko 2,193. Prema 2,45 to je oko 10 % manje poziva.</p>`],
      ["Zašto manje nije moguće", `
        <p>Uzmi bilo koji ispravan postupak, i pogledaj ga posle d bacanja. Nizova bacanja je 7<sup>d</sup>, svi jednako verovatni. Rezultat r sme do tada da bude izabran u najviše 7<sup>d</sup>/10 njih, jer bi inače već prešao svoju desetinu. Broj nizova je ceo, pa je to najviše ⌊7<sup>d</sup>/10⌋. Bez rezultata zato ostaje bar 7<sup>d</sup> − 10 · ⌊7<sup>d</sup>/10⌋, dakle ostatak pri deljenju 7<sup>d</sup> sa 10: redom 7, 9, 3, 1.</p>
        <p>To su baš viškovi iz tabele iznad. Ovaj postupak je u svakom trenutku na donjoj granici, pa ni prosek ne može da bude manji. Važi za jedan poziv koji ne pamti ništa od prethodnog.</p>`],
      ["A ako bi smelo da se pamti između poziva", `
        <p>I kad se rezultat vrati, ostane neiskorišćene slučajnosti. Rezultat je određen poslednjom cifrom vrednosti, a cifra ispred nje, od 0 do 3, i dalje je slučajan broj. Kad bi se i to čuvalo za sledeći poziv, prosek bi mogao da se približi broju log 10 / log 7, oko 1,18. Funkcija iz zadatka nema gde da ga sačuva, a uštedu bi platilo složenije računanje.</p>`],
      ["Složenost i detalji", `
        <ul><li><b>Vreme, O(1)</b> u proseku, <b>memorija, O(1)</b>: dva broja. ${code("range")} je najviše 63, pa prelivanja nema.</li>
        <li>Kad je ${code("range")} manji od 10, ${code("range - rest")} je 0 i uslov nije ispunjen, pa se samo baca dalje. Zato kod nema poseban slučaj.</li>
        <li>Za druge kockice se menjaju samo brojevi 7 i 10. Tada vrednosti mogu da porastu, i tip treba da bude dovoljno širok za (cilj − 1) · broj strana.</li></ul>`],
    ],
  };

  // ---------- zamka ----------
  const counts = (fn) => { const c = Array(10).fill(0); for (const a of range(7)) for (const b of range(7)) { const r = fn(a + 1, b + 1); if (r) c[r - 1]++; } return c; };
  const WRONG = {
    sum: counts((a, b) => ((a + b) % 10) + 1),
    stretch: counts((a) => Math.floor((a * 10) / 7)),
    all: counts((a, b) => (((a - 1) * 7 + b - 1) % 10) + 1),
    right: counts((a, b) => { const v = (a - 1) * 7 + b - 1; return v < 40 ? (v % 10) + 1 : 0; }),
  };
  const trap = {
    id: "zamka", tab: "Zamka: prečice", title: "Tri prečice koje izgledaju slučajno, a nisu ravnomerne", height: 350,
    lead: "Svaka daje brojeve od 1 do 10 i nijednom ne odbacuje. Ali dva bacanja imaju samo 49 ishoda, pa se svaka prečica može proveriti do kraja: prebroji koliko ishoda vodi na koji rezultat.",
    frames(input) {
      const f = [], sums = range(13).map((i) => 6 - Math.abs(i - 6) + 1);
      f.push({ bars: sums, from: 2, line: "rand7() + rand7()", say: "Zbir dva bacanja ide od 2 do 14. Zbir 8 nastaje na sedam načina, a zbir 2 samo na jedan. Tako je i sa dve obične kockice: sredina pada mnogo češće." });
      f.push({ bars: WRONG.sum, from: 1, odd: true, line: "(rand7() + rand7()) % 10 + 1", say: `Ostatak pri deljenju samo presavije taj breg, ali ga ne poravna. Rezultat 9 dobija ${WRONG.sum[8]} od 49 ishoda, a rezultat 2 samo ${WRONG.sum[1]}.` });
      f.push({ bars: WRONG.stretch, from: 1, odd: true, line: "rand7() * 10 / 7", say: "Rastezanje jednog bacanja: sedam ishoda ostaje sedam ishoda. Brojevi 3, 6 i 9 ne izađu <b>nikad</b>." });
      f.push({ bars: WRONG.all, from: 1, odd: true, line: "((rand7() - 1) * 7 + rand7() - 1) % 10 + 1", say: "Najpodmuklija: tabela 7 × 7 bez odbacivanja. Devet rezultata ima po 5 ishoda, a desetka 4. Izlazi za petinu ređe od ostalih, i na malom uzorku se to ne vidi." });
      f.push({ bars: WRONG.right, from: 1, line: "isto, ali samo za polja ispod 40", done: true, answer: play(input), say: "Kad se 9 polja viška odbaci, svaki rezultat ima tačno 4 ishoda. Nejednakost je bila samo u višku." });
      return f;
    },
    draw(f) {
      const k = f.bars.length, step = k > 10 ? 52 : 62, x = (i) => (W - k * step) / 2 + i * step, BASE = 270, top = Math.max(...f.bars), low = Math.min(...f.bars);
      return [strong("t", W / 2, 34, f.line, { anchor: "middle" }), mark.link("floor", x(0) - 6, BASE + 2, x(k - 1) + step, BASE + 2),
        ...f.bars.flatMap((v, i) => [...(v ? [mark.cell("b" + i, x(i) + 4, BASE - v * 26, step - 10, v * 26, "", { state: f.done ? "found" : f.odd && v === low ? "compare" : f.odd && v === top ? "active" : "seen" })] : []), mark.text("v" + i, x(i) + step / 2 - 1, BASE - v * 26 - 7, v, { anchor: "middle", size: 15 }), label("n" + i, x(i) + step / 2 - 1, BASE + 20, i + f.from, { anchor: "middle" })]),
        label("l", W / 2, 326, f.done ? "rezultat; iznad je broj ishoda, ukupno 40" : f.from === 2 ? "zbir; iznad je broj ishoda, ukupno 49" : "rezultat; iznad je broj ishoda, ukupno 49", { anchor: "middle" })];
    },
    article: [
      ["Provera bez slučajnosti", `
        <p>Za ovakvu proveru generator nije potreban. Ishoda je 49 i svi su jednako verovatni, pa se prođu redom i prebroji se koliko njih daje koji rezultat. Ako brojevi nisu isti, postupak nije ravnomeran, i nijedan uzorak to ne može da opovrgne.</p>`],
      ["Zašto sabiranje ne radi", `
        <p>Zbir gubi podatak ko je bio prvi: 3 + 5 i 5 + 3 su ista vrednost. Zato različitih zbirova ima samo 13, i nisu jednako verovatni. Izraz sa množenjem čuva oba bacanja, pa ima svih 49 vrednosti.</p>`],
      ["Kad je greška primetna", `
        <p>U tabeli bez odbacivanja desetka ima šansu 4/49, oko 8,2 %, umesto 10 %. Na sto brojeva to ne može da se razlikuje od slučaja. Na 100.000 je očigledno: fali ih oko 1.800, a slučajno odstupanje je oko sto. LeetCode zato poziva funkciju mnogo puta.</p>`],
      ["Ista greška u stvarnom programu", `
        <p>${code("slucajan_bajt % 10")} je ista stvar: bajt ima 256 vrednosti, pa cifre od 0 do 5 dobiju po 26, a od 6 do 9 po 25. Kod lozinki i kodova za potvrdu to je propust koji se zove pristrasnost ostatka. Rešenje je isto, odbaci bajtove od 250 naviše. Vidi ${concept("slucajni-brojevi", "Random numbers")}.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 470, title: "Implement Rand10() Using Rand7()", difficulty: "Srednje", url: "https://leetcode.com/problems/implement-rand10-using-rand7/",
    meta: {
      date: "2026-12-30",
      card: "slucajan-clan",
      summary: "Od funkcije koja daje slučajan broj od 1 do 7 napravi onu koja daje od 1 do 10, svaki sa istom šansom.",
      topics: ["Math", "Random numbers"],
      techniques: ["Digit by digit", "Rejection sampling"],
      structures: ["Matrix"],
      rust: ["impl Fn"],
    },
    input: {
      fields: [{ id: "n", label: "poziva rand10", size: 4 }, { id: "seed", label: "seme", size: 8 }],
      presets: [
        { label: "Višak, pa rezultat", values: { n: "2", seed: "192" } },
        { label: "Bez ijednog odbacivanja", values: { n: "3", seed: "3" } },
        { label: "Dva viška zaredom", values: { n: "1", seed: "98" } },
        { label: "Sva tri viška, pa iz početka", values: { n: "1", seed: "4296" } },
      ],
      parse(q) {
        if (!/^[1-9]\d*$/.test(q.n.trim()) || Number(q.n) > MAX_N) throw new Error(`poziva rand10: za prikaz od 1 do ${MAX_N}.`);
        if (!/^\d{1,6}$/.test(q.seed.trim())) throw new Error("seme: ceo broj od 0 do 999999.");
        return { n: Number(q.n), seed: Number(q.seed) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N), seed: Math.floor(rnd() * 1e6) }),
      /** Rezultat je slučajan, pa se proverava samo broj i opseg; iste vrednosti kao Rust proverava test page_example. */
      valid: ({ n }, got) => got.length === n && got.every((v) => Number.isInteger(v) && v >= 1 && v <= 10),
    },
    scenes: [task, factors, reject, reuse, trap],
    compare: {
      nLabel: "koliko brojeva se traži",
      layouts: [["cheap", "jeftin rand7"], ["costly", "skup rand7"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vreme je za svih n rezultata zajedno. Jeftin <code>rand7</code> je SplitMix64, nekoliko nanosekundi i ugrađen u funkciju. Skup je isti, uz 100 praznih koraka, i zamenjuje spor izvor slučajnosti. Koliko <code>rand7</code> košta na LeetCode-u, nije poznato.",
      verdictTitle: "Izabrano: višak se koristi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), N = 100000, c = at("cheap", N), k = at("costly", N);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const pct = (a, b) => { const p = Math.round((a / b - 1) * 100); return p > 0 ? `${p} % duže` : p < 0 ? `${-p} % kraće` : "isto"; };
        const names = { two_factors: "dva puta pet", reject_49: "tabela 7 × 7" }, kinds = { cheap: "jeftin rand7", costly: "skup rand7" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((q) => r[q] < r.reuse_rest * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[q])} prema ${t(r.reuse_rest)}`)));
        return `<p>U proseku 329/150, oko 2,19 poziva ${code("rand7()")} za jedan rezultat, a dokazano je da manje ne može. Sva tri rešenja su ispravna i O(1) u proseku, pa odlučuje broj poziva, koji zadatak izričito traži da bude što manji.</p>
        <ul><li><b>Kad poziv nešto košta:</b> za ${num(N)} rezultata ${t(k.reuse_rest)}, prema ${t(k.reject_49)} za tabelu 7 × 7 i ${t(k.two_factors)} za dva puta pet.</li>
        <li><b>Kad je poziv skoro besplatan:</b> ${t(c.reuse_rest)}, prema ${t(c.reject_49)} za tabelu i ${t(c.two_factors)} za dva puta pet. Tabela tada traje ${pct(c.reject_49, c.reuse_rest)} od izabranog, iako troši više poziva.</li>
        <li><b>Zašto ne tabela 7 × 7:</b> 2,45 poziva umesto 2,19, jer svaki peti ili šesti pokušaj baci sve što je do tada saznato.</li>
        <li><b>Zašto ne dva puta pet:</b> 77/30, oko 2,57 poziva.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu."}</li></ul>`;
      },
      article: [
        ["Tri rešenja u brojkama", `
          <table><thead><tr><th>rešenje</th><th>očekivan broj poziva</th><th>gotovo posle 2</th><th>gotovo posle 4</th></tr></thead><tbody>
          <tr><td>dva puta pet</td><td>77/30 ≈ 2,567</td><td>30/49 ≈ 61,2 %</td><td>2310/2401 ≈ 96,2 %</td></tr>
          <tr><td>tabela 7 × 7</td><td>49/20 = 2,45</td><td>40/49 ≈ 81,6 %</td><td>2320/2401 ≈ 96,6 %</td></tr>
          <tr><td>višak se koristi</td><td>329/150 ≈ 2,193</td><td>40/49 ≈ 81,6 %</td><td>2400/2401 ≈ 99,96 %</td></tr></tbody></table>
          <p>Prosek je dobijen računom, a test ga proverava prebrojavanjem svih nizova do sedam bacanja.</p>`],
        ["Kako se testira nešto slučajno", `
          <p>Rešenja primaju ${code("rand7")} kao parametar, pa test može da im zada svih 7<sup>7</sup> = 823.543 nizova od sedam bacanja, jedan po jedan. Posle svakog broja bacanja se traži da svih deset rezultata bude dobijeno iz <b>jednako mnogo</b> nizova. Tu nema tolerancije ni sreće: jedan pogrešan znak u granici obara test.</p>
          <p>Pored toga postoji i dug uzorak od milion brojeva, sa stalnim semenom, i hi-kvadrat nad njim. On proverava i sam generator, a pošto je seme stalno, uvek daje isti ishod.</p>`],
        ["Gde se ovo sreće", `
          <ul><li><b>Slučajan broj manji od n</b> u svakoj biblioteci: izvor daje 64 bita, a broj mogućih vrednosti skoro nikad nije deljiv sa n. Mali višak se odbacuje. Tako radi i generator iza primera sa ${problem("0384", "shuffle_an_array", "fiser_jejts", "mešanjem niza")}.</li>
          <li><b>Kodovi za potvrdu i lozinke</b>: slučajan bajt u jedan od 62 znaka.</li>
          <li><b>Tačka u krugu</b>: slučajna tačka u kvadratu, odbačena ako je van kruga. Tu odbacuje geometrija, a ne deljenje.</li></ul>
          <p>Ponovna upotreba viška se isplati kad je izvor spor, na primer hardverski, ili kad je višak velik. Kod 64-bitnog generatora je višak zanemarljiv, pa se tamo jednostavno baci ponovo.</p>`],
        ["Srodni zadaci", `
          <p>U ${problem("0382", "linked_list_random_node", "rezervoar", "Linked List Random Node")} i ${problem("0398", "random_pick_index", "rezervoar", "Random Pick Index")} je izvor slučajnosti gotov, a pazi se da izbor među njima bude pošten. Ovde je obrnuto: pravi se sam izvor. Uzorak iz toka nepoznate dužine je na stranici <a href="../../algorithms/reservoir_sampling/index.html">Reservoir sampling</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Višak ispisan korak po korak</b>, sa posebnim uslovima za 49, 63 i 21. Isti postupak kao izabran, samo bez petlje i vezan za baš ove brojeve.</li>
          <li><b>Tri bacanja odjednom</b>, 343 ishoda i višak 3. Odbacuje se vrlo retko, ali se uvek troše bar tri bacanja, pa je prosek preko 3.</li>
          <li><b>Zbir deset bacanja, pa ostatak.</b> Ravnomernost se tako samo približava, a nikad ne postiže, i troši se deset poziva.</li>
          <li><b>Čuvanje neiskorišćene slučajnosti između poziva.</b> Funkcija iz zadatka ne pamti ništa; vidi odeljak kod izabranog rešenja.</li></ul>`],
      ],
    },
  });
})();
