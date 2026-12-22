// Find the Celebrity: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak je premium na LeetCode-u; pitanje `knows` ovde stiže kao zatvorenje.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const people = (n) => `${n} ${plural(n, "osoba", "osobe", "osoba")}`;
  const asks = (n) => `${n} ${plural(n, "pitanje", "pitanja", "pitanja")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const yes = (v) => (v ? "da" : "ne");
  const MAX_N = 7;

  // ---------- račun ----------
  /** Po definiciji, pravo iz tabele: ne zna nikoga, a znaju je svi. */
  const famous = (g) => g.findIndex((row, c) => g.every((other, x) => x === c || (other[c] && !row[x])));
  const most = (n) => 3 * (n - 1), log2 = (n) => Math.floor(Math.log2(n));
  /** Jedno rešenje dok radi: pamti šta je pitano i koliko puta. */
  const session = (g) => {
    const s = { known: new Set(), count: 0, again: false };
    s.ask = (a, b) => { s.count++; s.again = s.known.has(`${a},${b}`); s.known.add(`${a},${b}`); return !!g[a][b]; };
    s.shot = (o) => ({ known: new Set(s.known), count: s.count, ...o });
    return s;
  };

  // ---------- crtanje ----------
  const P = 38, C = 34, TX = 76, TY = 76, RX = 420, H = 366;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 17, ...o });
  /**
   * Levo tabela odgovora: red pita, kolona je ona o kojoj se pita; „?“ je nešto što rešenje ne zna.
   * f.q je trenutno pitanje, f.bad da li odgovor obara kandidata, f.good polja koja ga potvrđuju.
   */
  function table(f, g) {
    const n = g.length, m = [label("tr", TX - 48, 26, "red: ko zna"), label("tc", TX + 60, 26, "kolona: koga zna")];
    range(n).forEach((i) => m.push(label("c" + i, TX + i * P + C / 2, TY - 12, i, { anchor: "middle", state: f.who === i ? "active" : undefined }), label("r" + i, TX - 16, TY + i * P + 22, i, { anchor: "middle" })));
    g.forEach((row, a) => row.forEach((v, b) => {
      const key = `${a},${b}`, open = a !== b && (!f.known || f.known.has(key)), now = f.q && f.q[0] === a && f.q[1] === b;
      const state = a === b ? "dim" : now ? (f.bad ? "compare" : "active") : f.good?.has(key) ? "found" : open ? (f.known || !f.pick || a === f.pick || b === f.pick ? "seen" : "dim") : "ghost";
      m.push(mark.cell("t" + key, TX + b * P, TY + a * P, C, C, a === b ? "·" : open ? v : "?", { size: 16, state }));
    }));
    return m;
  }
  /** Desno: broj pitanja, pitanje i odgovor, i red osoba. */
  function panel(f, n) {
    const m = [strong("n", RX, 60, f.count == null ? `osoba: ${n}` : `pitanja: ${f.count}`)];
    if (f.q) m.push(strong("q", RX, 96, `knows(${f.q[0]}, ${f.q[1]}) = ${yes(f.v)}`, { size: 18 }));
    if (f.again) m.push(label("ag", RX, 120, "isto je već pitano ranije"));
    if (f.look) {
      m.push(label("pl", RX, 162, f.row ?? "ko još može da bude slavna osoba"));
      range(n).forEach((i) => m.push(mark.cell("p" + i, RX + i * 46, 174, 40, 40, i, { round: true, size: 17, state: f.look(i) })));
    }
    f.notes?.forEach((t, i) => m.push(label("no" + i, RX, 244 + i * 24, t)));
    return m;
  }
  const draw = (f, { g }) => [...table(f, g), ...panel(f, g.length)];
  const cross = (c, n) => new Set(range(n).filter((x) => x !== c).flatMap((x) => [`${c},${x}`, `${x},${c}`]));
  const verdictFrame = (s, g, c, answer, hl, say) => s.shot({ answer, hl, say, good: answer >= 0 ? cross(answer, g.length) : null, look: (i) => (i === answer ? "found" : "dim"), row: answer >= 0 ? `slavna osoba: ${answer}` : "slavne osobe nema: −1" });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koga znaju svi, a ne zna nikoga", height: H,
    lead: "Na zabavi je n osoba. <b>Slavna</b> je ona koju znaju svi ostali, a ona ne zna nikoga. Jedino dozvoljeno pitanje je <code>knows(a, b)</code>: da li a zna b. Vrati broj slavne osobe, ili −1 ako je nema, uz što manje pitanja. <b>Premium zadatak.</b>",
    frames({ g }) {
      const n = g.length, ans = famous(g), f = [], a = 0, b = 1, v = g[a][b], pick = Math.max(ans, 0);
      f.push({ known: new Set(), say: `Broj osoba je ${n}. Ko koga zna piše u tabeli, ali je <b>rešenje ne vidi</b>. Svako polje mora posebno da pita, a svako pitanje košta.` });
      f.push({ say: "Pogledajmo tabelu otkrivenu. Red govori koga ta osoba zna, a kolona ko zna nju. Poznavanje ne mora da bude uzajamno, pa polja (a, b) i (b, a) mogu da se razlikuju." });
      f.push({ pick, good: ans >= 0 ? cross(ans, n) : null, look: (i) => (i === ans ? "found" : "seen"), row: "osobe", notes: ans >= 0 ? [`red ${ans}: same nule, ne zna nikoga`, `kolona ${ans}: same jedinice, znaju je svi`] : ["nijedna nema red nula i kolonu jedinica"], say: ans >= 0 ? `Osoba ${ans} ima red sa samim nulama i kolonu sa samim jedinicama. Za potvrdu treba baš svih 2 · ${n - 1} = ${2 * (n - 1)} polja: jedan pogrešan odgovor ruši tvrdnju.` : `Nijedna osoba nema red sa samim nulama i kolonu sa samim jedinicama. Slavne osobe ne mora da bude, i to je <b>zamka</b>: odgovor tada mora da bude −1.` });
      f.push({ known: new Set([`${a},${b}`]), q: [a, b], v, bad: true, look: (i) => (i === (v ? a : b) ? "dim" : "idle"), notes: v ? [`${a} zna nekoga: ${a} nije slavna osoba`, `o ${b} se još ne zna ništa`] : [`${b} ne zna baš svako: ${b} nije slavna osoba`, `o ${a} se još ne zna ništa`], say: `<b>Ključ:</b> šta kaže jedno jedino pitanje? ${code(`knows(${a}, ${b})`)} = ${yes(v)}. ${v ? `Osoba ${a} nekoga zna, pa ispada. Da je odgovor „ne“, ispala bi osoba ${b}, jer je ne znaju svi.` : `Osobu ${b} ne znaju svi, pa ispada. Da je odgovor „da“, ispala bi osoba ${a}, jer nekoga zna.`} Uvek ispadne tačno jedna.` });
      f.push({ pick, good: ans >= 0 ? cross(ans, n) : null, answer: ans, look: (i) => (i === ans ? "found" : "dim"), row: ans >= 0 ? `odgovor: ${ans}` : "odgovor: −1", notes: [`svih polja: ${n} · ${n - 1} = ${n * (n - 1)}`, `dovoljno je najviše 3 · ${n - 1} = ${most(n)}`], say: `Odgovor je <b>${ans < 0 ? "−1" : ans}</b>. Pošto svako pitanje izbaci jednu osobu, posle ${asks(n - 1)} ostaje jedna, i samo nju treba proveriti.` });
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Osobe imaju brojeve od 0 do n − 1. Tražena osoba ispunjava <b>oba</b> uslova: svako od ostalih je zna, a ona ne zna nikog od njih. Funkcija ne dobija spisak poznanstava, nego samo mogućnost da pita.</p>
        <p>Na jeziku ${concept("graf", "grafova")}: poznavanje je usmerena grana, a traži se čvor u koji ulaze grane iz svih ostalih, a iz njega ne izlazi nijedna.</p>`],
      ["Najviše jedna", `
        <p>Dve slavne osobe ne mogu da postoje. Prva bi morala da zna drugu, jer drugu znaju svi. Ali prva ne zna nikoga. Zato se vraća jedan broj, i ne postavlja se pitanje koji od više njih.</p>`],
      ["Cena je broj pitanja", `
        <p>Čitanje jednog polja iz niza je skoro besplatno. Ali zadatak ne kaže da je iza pitanja niz. Mogao bi da bude upit ka drugom servisu, i tada jedno pitanje traje duže od celog ostatka programa. Zato se rešenja ovde porede prvo po <b>broju poziva</b>, pa tek onda po nanosekundama.</p>
        <p>Dodatno pitanje iz zadatka to i traži: može li najviše sa 3n poziva?</p>`],
      ["Premium zadatak i Rust potpis", `
        <p>Zadatak je na LeetCode-u zaključan (premium). Tamo <code>knows</code> daje sam sajt, kao metodu istog objekta. Ovde pitanje stiže kao ${concept("impl-fn", "zatvorenje")}:</p>
        <pre>pub fn find_celebrity(
    n: i32,
    knows: impl Fn(i32, i32) -&gt; bool,
) -&gt; i32</pre>
        <p>Za slanje na LeetCode treba izbaciti drugi parametar, dodati <code>&amp;self</code>, i pozive pisati kao <code>self.knows(a, b)</code>.</p>`],
      ["Šta zadatak garantuje, a šta ne", `
        <ul><li>Osoba je od 2 do 100.</li>
        <li>Svako zna samog sebe. To se ne računa u „ne zna nikoga“, pa se sa sobom niko ne poredi.</li>
        <li><b>Slavna osoba ne mora da postoji.</b> Tada je odgovor −1.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Proveri svaku osobu sa svima ostalima", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Redom za svaku osobu: da li ne zna nikoga i da li je svi znaju. Prvi pogrešan odgovor prekida proveru, i prelazi se na sledeću.",
    pro: "Piše tačno definiciju; na slučajnim poznanstvima se loši kandidati odbace posle par pitanja", con: "U najgorem slučaju n² − 1 pitanje, a ista pitanja se postavljaju i dvaput",
    why: [["Prednost", "Nema šta da se dokazuje, i ne treba nikakva dodatna provera na kraju."], ["Mana", "Ono što se o jednoj osobi sazna dok se proverava druga odmah se zaboravi."]],
    frames({ g }) {
      const n = g.length, s = session(g), f = [], out = new Set();
      f.push(s.shot({ look: () => "idle", hl: ["for candidate in 0..n {"], say: `Tabela je zatvorena: „?“ je sve što rešenje ne zna. Kreće se od osobe 0.` }));
      for (let c = 0; c < n; c++) {
        let fail = null, first = true;
        for (const o of range(n).filter((x) => x !== c)) {
          for (const [a, b, bad] of [[c, o, true], [o, c, false]]) {
            const v = s.ask(a, b), broken = v === bad;
            if (broken) { fail = [a, b]; out.add(c); }
            const gone = new Set(out);
            f.push(s.shot({ q: [a, b], v, bad: broken, again: s.again, look: (i) => (gone.has(i) ? "dim" : i === c ? "active" : "idle"), notes: [`proverava se osoba ${c}`], hl: [".all(|x| !knows(candidate, x) && knows(x, candidate));"],
              say: `${first && !broken ? `Kandidat ${c}. ` : ""}${broken ? (bad ? `Osoba ${c} zna osobu ${o}, pa nije slavna. Ostala pitanja o njoj nisu potrebna.` : `Osobu ${c} ne zna osoba ${o}, pa ni ona nije slavna.`) : bad ? `Osoba ${c} ne zna osobu ${o}, i to je dobro.` : `Osoba ${o} zna osobu ${c}, i to je dobro.`}${s.again ? " Ovo polje je već bilo otvoreno, ali se odgovor ne pamti." : ""}` }));
            first = false;
            if (broken) break;
          }
          if (fail) break;
        }
        if (!fail) { f.push(verdictFrame(s, g, c, c, ["return candidate;"], `Osoba ${c} je prošla sva pitanja o sebi, njih ${2 * (n - 1)}, i odgovor je <b>${c}</b>. Ukupno je bilo ${asks(s.count)}.`)); return f; }
      }
      f.push(verdictFrame(s, g, 0, -1, ["    -1"], `Svaka osoba je pala na nekom pitanju. Odgovor je <b>−1</b>, posle ${asks(s.count)}.`));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Definicija ima dva uslova, i oba se provere za svakog redom. ${concept("any-i-all", "all")} staje na prvom odgovoru koji ne valja, a i <code>&amp;&amp;</code> unutar njega: kad osoba zna nekoga, pitanje u drugom smeru se i ne postavlja.</p>`],
      ["Zašto je tačno", `
        <p>Osoba se vraća samo ako je prošla sva pitanja, a to je sama definicija. Pošto je slavna osoba najviše jedna, prva koja prođe je i jedina.</p>`],
      ["Najgori slučaj", `
        <p>Neka svako zna sve posle sebe, i nikoga pre sebe. Osoba c tada prođe sa svima pre nje, po dva pitanja, i padne tek na prvoj posle nje. To je 2c + 1 pitanje, a za poslednju, koja jeste slavna, 2(n − 1). Zbir je tačno n² − 1: za 100 osoba 9.999 pitanja, a izabranom rešenju treba 297.</p>`],
      ["Zašto na slučajnim podacima izgleda dobro", `
        <p>Ako se dvoje poznaje kao da se baca novčić, svako pitanje obori lošeg kandidata u polovini slučajeva. Dovoljna su u proseku dva pitanja po osobi, pa je ukupno oko 3n, skoro kao kod izabranog. Merenje samo na takvim podacima bi navelo na pogrešan zaključak.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> poziva u najgorem slučaju. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>impl Fn(i32, i32) -&gt; bool</code> prima bilo šta što se može pozvati sa dva broja. Zove se mnogo puta i ne menja okolinu, pa je dovoljan <code>Fn</code>.</li>
        <li><code>filter</code> pre <code>all</code> preskače samu osobu. Bez toga bi <code>knows(c, c)</code>, koje je uvek „da“, oborilo svakoga.</li></ul>`],
    ],
  };

  // ---------- 2. sva pitanja, jedan broj po osobi ----------
  const scores = {
    id: "rezultat", tab: "2. Rezultat za svakog", name: "Rezultat za svakog", file: "score_table", technique: ["Counting"], title: "Otvori celu tabelu, i vodi jedan broj po osobi", height: H,
    time: "O(n²)", space: "O(n)",
    lead: "Postavi se svih n(n − 1) pitanja. Svako „da“ onome ko zna oduzme jedan, a onome koga zna doda jedan. Pun rezultat, n − 1, može da ima samo slavna osoba.",
    pro: "Pravi izbor kad poznanstva već stižu kao spisak parova, a ne kao pitanja", con: "Uvek otvara celu tabelu, i kad je odgovor odavno jasan",
    why: [["Prednost", "Red pitanja nije važan, pa se mogu postavljati i uporedo."], ["Mana", "Broj pitanja je n(n − 1) za svaki ulaz, bez izuzetka."]],
    frames({ g }) {
      const n = g.length, s = session(g), f = [], score = Array(n).fill(0);
      const shot = (o) => s.shot({ score: [...score], ...o });
      f.push(shot({ hl: ["let mut score = vec![0; n as usize];"], say: `Svako počinje od nule. Pun rezultat je ${n - 1}: svi ostali je znaju, a ništa nije oduzeto.` }));
      for (let a = 0; a < n; a++) {
        const met = [];
        for (let b = 0; b < n; b++) if (a !== b) {
          const v = s.ask(a, b);
          if (v) { score[a]--; score[b]++; met.push(b); }
          if (a === 0) f.push(shot({ q: [a, b], v, who: b, touched: v ? [a, b] : [], hl: v ? ["score[a as usize] -= 1;", "score[b as usize] += 1;"] : ["if a != b && knows(a, b) {"], say: v ? `Osoba 0 zna osobu ${b}. Osobi 0 se oduzima jedan, jer slavna ne zna nikoga, a osobi ${b} se dodaje.` : `Osoba 0 ne zna osobu ${b}. Ništa se ne menja.` }));
        }
        if (a) f.push(shot({ touched: [a, ...met], row: a, hl: ["for b in 0..n {"], say: `Red ${a}: osoba ${a} ${met.length ? `zna ${met.length === 1 ? "osobu" : "osobe"} ${met.join(", ")}. Osobi ${a} se oduzima ${met.length}, a ${met.length === 1 ? "toj osobi se" : "svakoj od njih se"} dodaje po jedan.` : "ne zna nikoga, pa joj se ništa ne oduzima."}` }));
      }
      const ans = score.indexOf(n - 1);
      f.push(shot({ done: true, ans, answer: ans, good: ans >= 0 ? cross(ans, n) : null, hl: ["let found = score.iter().position(|&s| s == n - 1);"], say: ans >= 0 ? `Pun rezultat ${n - 1} ima osoba <b>${ans}</b>. Ko god nekoga zna, ima bar jedan minus, i ne može da ga stigne. Pitanja je bilo ${n} · ${n - 1} = ${s.count}.` : `Niko nema pun rezultat ${n - 1}, pa je odgovor <b>−1</b>. Pitanja je bilo ${n} · ${n - 1} = ${s.count}.` }));
      return f;
    },
    draw(f, { g }) {
      const n = g.length, m = [...table(f, g), strong("n", RX, 60, `pitanja: ${f.count}`)];
      if (f.q) m.push(strong("q", RX, 96, `knows(${f.q[0]}, ${f.q[1]}) = ${yes(f.v)}`, { size: 18 }));
      m.push(label("sl", RX, 138, `rezultat; potrebno je ${n - 1}`));
      f.score.forEach((v, i) => m.push(mark.cell("s" + i, RX + i * 46, 150, 40, 40, String(v).replace("-", "−"), { size: 16, state: f.done ? (i === f.ans ? "found" : "dim") : f.touched?.includes(i) ? (i === f.touched[0] ? "compare" : "active") : "idle" }), label("si" + i, RX + i * 46 + 20, 208, i, { anchor: "middle" })));
      if (f.done) m.push(label("no", RX, 250, f.ans >= 0 ? `slavna osoba: ${f.ans}` : "slavne osobe nema: −1"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se osobe proveravaju jedna po jedna, pročita se cela tabela i usput se prebroji. Dva uslova staju u jedan broj: koliko njih zna tu osobu, minus koliko ona njih zna.</p>`],
      ["Zašto je jedan broj dovoljan", `
        <p>Osobu može da zna najviše n − 1 drugih. Rezultat n − 1 se zato dobija samo ako su svi „znaju je“ tu, i ako ništa nije oduzeto. Ko zna makar jednog, ima najviše n − 2.</p>`],
      ["Kad je ovo pravi izbor", `
        <p>Kad poznanstva stižu kao <b>spisak parova</b> (a zna b), a ne kao pitanja. Tada nema šta da se štedi: spisak se ionako mora pročitati, jednim prolazom, i ovaj postupak radi u O(n + e), gde je e broj parova. Tako stižu veze između tabela u bazi ili zavisnosti između paketa. Izbacivanje kandidata tu ne pomaže, jer bi za pitanje „da li a zna b“ prvo trebalo napraviti skup parova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: uvek tačno n(n − 1) pitanja, za 100 osoba 9.900. <b>Memorija, O(n)</b> za rezultate.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("position", "position")} vraća <code>Option&lt;usize&gt;</code>. <code>map_or(-1, …)</code> ga u jednom koraku pretvara u broj koji zadatak traži.</li>
        <li>Rezultat ide i ispod nule, pa je <code>i32</code>, a ne <code>usize</code>. Tip se vidi iz poređenja sa <code>n - 1</code>.</li></ul>`],
    ],
  };

  // ---------- 3. izbacivanje pa provera ----------
  const elimination = {
    id: "izbacivanje", tab: "3. Izbacivanje", name: "Izbacivanje, pa provera", file: "eliminate_then_verify", best: true, technique: ["Candidate elimination"], title: "Svako pitanje izbaci jednu osobu", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Drži se jedan kandidat. Pitanje „da li zna sledeću osobu“ izbaci ili njega ili nju. Posle jednog prolaza ostaje jedini koji uopšte može da bude slavan, pa se na kraju proveri samo on.",
    pro: "Najviše 3(n − 1) pitanja, bez ikakve memorije, i u nekoliko redova", con: "Bez provere na kraju je pogrešno; turnir u najgorem slučaju postavi za ⌊log₂ n⌋ pitanja manje",
    why: [["Zašto je izabrano", "Linearan broj pitanja za svaki ulaz, i najmanje vreme na lancu poznanstava, gde gruba sila gubi."], ["Ključ", "Izbačeni se više ne vraćaju: za svakog postoji odgovor koji ga je oborio."]],
    frames({ g }) {
      const n = g.length, s = session(g), f = [], out = new Set(), good = new Set();
      let c = 0;
      f.push(s.shot({ look: (i) => (i ? "idle" : "active"), hl: ["let mut candidate = 0;"], say: "Prvi kandidat je osoba 0, bez ikakvog razloga: od nekoga mora da se krene." }));
      let toldYes = false, toldNo = false;
      for (let o = 1; o < n; o++) {
        const v = s.ask(c, o), old = c;
        out.add(v ? c : o);
        if (v) c = o;
        const gone = new Set(out), now = c;
        f.push(s.shot({ q: [old, o], v, bad: v, look: (i) => (gone.has(i) ? "dim" : i === now ? "active" : "idle"), notes: [v ? `${old} zna nekoga, pa ispada` : `${o} ne znaju svi, pa ispada`, `kandidat: ${now}`], hl: v ? ["candidate = other;"] : ["if knows(candidate, other) {"],
          say: v ? `Osoba ${old} zna osobu ${o}, pa <b>nije slavna</b>. Novi kandidat je ${o}.${toldYes ? "" : ` Zašto sme da se zaboravi sve pre nje? Osobe pre ${o} su već ispale, svaka na svom pitanju.`}` : `Osoba ${old} ne zna osobu ${o}. Slavnu znaju svi, pa <b>osoba ${o} ispada</b>, a kandidat ostaje.${toldNo ? "" : " Nijedan odgovor nije uzaludan: i „da“ i „ne“ izbace po jednu osobu."}` }));
        if (v) toldYes = true; else toldNo = true;
      }
      f.push(s.shot({ check: true, look: (i) => (i === c ? "active" : "dim"), notes: [`ispalo ih je ${n - 1}, posle ${asks(n - 1)}`, "ostaje provera"], hl: ["let confirmed = (0..n).filter(|&other| other != candidate).all(|other| {"], say: `Ostala je samo osoba ${c}. Zna se da <b>niko drugi</b> nije slavan. Ne zna se da ona jeste: možda je neko ne zna${c ? `, ili ona zna nekoga pre sebe` : ""}. Zato sledi provera.` }));
      let ok = true;
      for (const o of range(n).filter((x) => x !== c)) {
        const qs = o > c ? [[o, c, false]] : [[c, o, true], [o, c, false]];
        if (o > c) good.add(`${c},${o}`);
        for (const [a, b, bad] of qs) {
          const v = s.ask(a, b), broken = v === bad;
          if (!broken) good.add(`${a},${b}`);
          f.push(s.shot({ q: [a, b], v, bad: broken, again: s.again, good: new Set(good), look: (i) => (i === c ? "active" : "dim"), notes: [`proverava se osoba ${c}`, ...(o > c ? [`knows(${c}, ${o}) = ne, iz prvog prolaza`] : [])], hl: a === c ? ["let stranger = other > candidate || !knows(candidate, other);"] : ["stranger && knows(other, candidate)"],
            say: broken ? (bad ? `Osoba ${c} zna osobu ${o}. Prvi prolaz to nije mogao da vidi, jer je osoba ${o} ispala pre nego što je ${c} postala kandidat. Provera je zato <b>neophodna</b>.` : `Osobu ${c} ne zna osoba ${o}, pa ni poslednji kandidat nije slavan.`) : bad ? `Prvi prolaz ovo nije pitao. Osoba ${c} ne zna osobu ${o}, u redu.` : o > c ? `Osoba ${o} zna kandidata. Obrnuto pitanje se preskače: ${code(`knows(${c}, ${o})`)} je prvi prolaz već postavio, i odgovor je bio „ne“.` : `Osoba ${o} zna osobu ${c}, u redu.` }));
          if (broken) { ok = false; break; }
        }
        if (!ok) break;
      }
      f.push(verdictFrame(s, g, c, ok ? c : -1, ["if confirmed { candidate } else { -1 }"], ok ? `Potvrđeno: odgovor je <b>${c}</b>. Bilo je ${asks(s.count)}, a granica je 3 · ${n - 1} = ${most(n)}. Cela tabela ima ${n * (n - 1)} polja.` : `Jedini mogući kandidat nije prošao, a svi ostali su ispali ranije. Odgovor je <b>−1</b>, posle ${asks(s.count)}.`));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Gruba sila pita „da li je ova osoba slavna“, i za svaku plati mnogo pitanja. Ovde se pita obrnuto: <b>koga ovaj odgovor isključuje?</b> Jedno pitanje isključi tačno jednu osobu, pa posle n − 1 pitanja ostane jedna. Taj način razmišljanja ima svoju stranicu: ${concept("eliminacija-kandidata", "Candidate elimination")}.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka važi: ko god je izbačen, sigurno nije slavan. Za pitanje <code>knows(c, x)</code> postoje dva slučaja.</p>
        <ul><li><b>Da.</b> c zna nekoga, dakle nije slavna. x postaje kandidat.</li>
        <li><b>Ne.</b> x ne znaju svi, dakle nije slavna. c ostaje.</li></ul>
        <p>Ako slavna osoba postoji, ona ne može da bude izbačena, pa mora da bude ta jedina koja je preostala. Ako ne postoji, preostali je običan gost, i to otkriva samo provera.</p>`],
      ["Zašto provera ne sme da se izostavi", `
        <p>Primer „Nema slavne osobe“ iznad scene to pokazuje. Izbacivanje uvek završi sa nekim, i kad slavne osobe nema. Isto važi i za ${concept("bojer-murovo-glasanje", "Bojer-Murovo glasanje")}: kandidat je jedini <b>mogući</b> odgovor, a ne i dokazan.</p>`],
      ["Pitanje koje se preskače", `
        <p>Kad je kandidat c postavljen, prvi prolaz ga je pitao za svaku osobu posle njega, i svaki put čuo „ne“. Da je čuo „da“, kandidat bi se promenio. Zato provera za <code>other &gt; candidate</code> pita samo u drugom smeru.</p>
        <p>Ukupno je to n − 1 u prvom prolazu, i još 2 · c za osobe pre kandidata i n − 1 − c za one posle: <b>2(n − 1) + c</b>. Najmanje je 2(n − 1), kad je slavna osoba 0, a najviše 3(n − 1), kad je poslednja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše 3(n − 1) pitanja, za 100 osoba 297. To je ispod granice 3n iz dodatnog pitanja. <b>Memorija, O(1)</b>: jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>other &gt; candidate || !knows(…)</code>: <code>||</code> ne računa desnu stranu kad je leva tačna. Ovde to nije sitna ušteda, nego baš ono pitanje manje.</li>
        <li>Promenljiva petlje <code>other</code> posle dodele <code>candidate = other</code> ostaje upotrebljiva, jer je <code>i32</code> ${concept("clone", "Copy")} tip.</li></ul>`],
    ],
  };

  // ---------- 4. turnir ----------
  const LY = 318, tournamentX = (i) => 40 + i * 52;
  const cup = {
    id: "turnir", tab: "4. Turnir", name: "Turnir", file: "tournament", technique: ["Candidate elimination"], title: "Pobednik stigne do kraja sa više odgovora", height: 440,
    time: "O(n)", space: "O(n)",
    lead: "Isto izbacivanje, ali u parovima: pobednici se vraćaju na kraj reda. Ko pobedi, odigrao je bar ⌊log₂ n⌋ parova, a svaki par je jedan odgovor koji provera ne mora ponovo da traži.",
    pro: "Najmanji mogući broj pitanja u najgorem slučaju: 3(n − 1) − ⌊log₂ n⌋", con: "O(n) memorije i duži kod, zbog uštede od nekoliko pitanja",
    why: [["Prednost", "Kad je svako pitanje zaista skupo, svako manje se računa."], ["Mana", "Za 100 osoba granica je 291 umesto 297. Kad je pitanje jeftino, vođenje reda košta više od toga."]],
    frames({ g }) {
      const n = g.length, s = session(g), f = [], line = range(n), good = new Set();
      let at = 0;
      const shot = (o) => s.shot({ line: [...line], at, ...o });
      f.push(shot({ hl: ["let mut line: Vec<i32> = (0..n).collect();"], say: "Sve osobe stanu u red. Prve dve igraju par: jedno pitanje, i jedna ispada, isto kao u prethodnom rešenju." }));
      while (at + 1 < line.length) {
        const [a, b] = [line[at], line[at + 1]], v = s.ask(a, b), won = v ? b : a, k = at / 2;
        line.push(won);
        f.push(shot({ pair: at, q: [a, b], v, bad: v, hl: ["line.push(if knows(a, b) { b } else { a });"], notes: [`ispada ${v ? a : b}, na kraj reda ide ${won}`],
          say: v ? `Osoba ${a} zna osobu ${b}, pa ispada. Osoba ${b} staje na kraj reda.${k ? "" : " Tu će igrati ponovo, sa nekim ko je takođe pobedio."}` : `Osoba ${a} ne zna osobu ${b}, pa ispada osoba ${b}. Osoba ${a} staje na kraj reda.${k ? "" : " Tu će igrati ponovo, sa nekim ko je takođe pobedio."}` }));
        at += 2;
      }
      const w = line[at], told = new Map();
      for (let i = 0; i + 1 < line.length; i += 2) { const [a, b] = [line[i], line[i + 1]]; if (a === w) { told.set(b, "ne zna je"); good.add(`${w},${b}`); } else if (b === w) { told.set(a, "zna je"); good.add(`${a},${w}`); } }
      f.push(shot({ win: w, good: new Set(good), hl: ["for pair in line.chunks_exact(2) {"], notes: [`odigranih parova osobe ${w}: ${told.size}`, "ti odgovori se ne traže ponovo"], say: `Ostala je osoba ${w}. U redu su i dalje zapisani svi parovi, po dva mesta. Broj njenih parova je ${told.size}, pa je toliko polja iz njenog reda i kolone već poznato. U tabeli su zelena.` }));
      let ok = true;
      for (const o of range(n).filter((x) => x !== w)) {
        for (const [a, b, bad] of [[w, o, true], [o, w, false]]) {
          if (good.has(`${a},${b}`)) continue;
          const v = s.ask(a, b), broken = v === bad;
          if (!broken) good.add(`${a},${b}`);
          f.push(shot({ win: w, q: [a, b], v, bad: broken, again: s.again, good: new Set(good), hl: bad ? ["(stranger || !knows(winner, other))"] : ["(fan || knows(other, winner))"], notes: [`proverava se osoba ${w}`], say: broken ? (bad ? `Osoba ${w} zna osobu ${o}, pa nije slavna.` : `Osoba ${o} ne zna osobu ${w}, pa ona nije slavna.`) : `${bad ? `Osoba ${w} ne zna osobu ${o}` : `Osoba ${o} zna osobu ${w}`}, u redu.${told.has(o) ? " Drugi smer je poznat iz turnira." : ""}` }));
          if (broken) { ok = false; break; }
        }
        if (!ok) break;
      }
      f.push(shot({ win: ok ? w : null, done: true, answer: ok ? w : -1, good: ok ? cross(w, n) : null, hl: ["if confirmed { winner } else { -1 }"], notes: [ok ? `slavna osoba: ${w}` : "slavne osobe nema: −1", `granica: 3 · ${n - 1} − ${log2(n)} = ${most(n) - log2(n)}`], say: ok ? `Odgovor je <b>${w}</b>, posle ${asks(s.count)}. Za ${people(n)} nikad ih nije više od ${most(n) - log2(n)}.` : `Pobednik nije prošao proveru, pa je odgovor <b>−1</b>, posle ${asks(s.count)}.` }));
      return f;
    },
    draw(f, { g }) {
      const m = [...table(f, g), ...panel({ ...f, look: null, notes: null }, g.length)];
      f.notes?.forEach((t, i) => m.push(label("no" + i, RX, 164 + i * 24, t)));
      m.push(label("ll", 40, LY + 44, "red: po dva susedna mesta su jedan par"));
      f.line.forEach((v, i) => m.push(mark.cell("l" + i, tournamentX(i) - (i % 2 ? 6 : 0), LY + 56, 42, 38, v, { size: 17, state: v === f.win ? "found" : f.pair != null && (i === f.pair || i === f.pair + 1) ? "active" : i < f.at ? "seen" : "idle" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju poslednja osoba može da postane kandidat na samom kraju. Tada o njoj ne zna ništa osim jednog odgovora, i provera mora da pita skoro sve. Turnir raspoređuje posao ravnomerno: do kraja može da stigne samo onaj ko je igrao više puta.</p>`],
      ["Zašto log₂ n", `
        <p>Red radi kao drvo turnira: na kraj uvek dolazi pobednik, a igraju dvojica sa početka. Broj parova do pobede se zato između osoba razlikuje najviše za jedan, i iznosi bar ⌊log₂ n⌋. Za 100 osoba je to 6 ili 7.</p>
        <p>Svaki odigrani par je jedno pitanje <b>između pobednika i nekog drugog</b>, a baš takva pitanja traži i provera. Zato ih je 2(n − 1) manje bar ⌊log₂ n⌋.</p>`],
      ["Bolje ne može", `
        <p>Za najgori slučaj je u literaturi dokazano da je 3(n − 1) − ⌊log₂ n⌋ pitanja i <b>donja granica</b>: nijedan postupak ne može uvek da prođe sa manje. Dokaz ovde nije izveden; testovi proveravaju samo da rešenje tu granicu dostiže i ne prelazi, za svako n do 100.</p>`],
      ["Kada nije bolje", `
        <p>Granica govori o najgorem slučaju. Kad je slavna osoba među prvima, obično izbacivanje pita manje: sa slavnom osobom 0 je to 2(n − 1), a turnir i tada traži oko 3(n − 1) − log₂ n. U proseku, sa slavnom osobom na slučajnom mestu, izabrano rešenje ima oko 2,5n pitanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>. <b>Memorija, O(n)</b>: red naraste do 2n − 1 mesta, i uz njega stoji po jedan par oznaka za svaku osobu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Red je običan <code>Vec</code> sa pokazivačem na početak, a ne <code>VecDeque</code>. Odigrani parovi tako ostaju zapisani, i iz njih se posle čita.</li>
        <li>${concept("chunks-exact", "chunks_exact")}<code>(2)</code> ide par po par, i sam preskoči poslednje mesto, na kom stoji pobednik.</li></ul>`],
    ],
  };

  const parse = (text) => {
    const rows = text.replace(/\s/g, "").replace(/^\[\[|\]\]$/g, "").split(/\],\[|\//).map((r) => r.replace(/,/g, ""));
    if (rows.length < 2 || rows.length > MAX_N) throw new Error(`tabela: za prikaz treba od 2 do ${MAX_N} redova.`);
    if (rows.some((r) => !/^[01]+$/.test(r) || r.length !== rows.length)) throw new Error("tabela: svaki red ima onoliko nula i jedinica koliko ima redova.");
    return { g: rows.map((r, i) => [...r].map((v, j) => (i === j ? 1 : Number(v)))) };
  };

  LC.start({
    strict: true,
    number: 277, title: "Find the Celebrity", difficulty: "Srednje", url: "https://leetcode.com/problems/find-the-celebrity/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: u programima veze stižu kao spisak parova, pa je dovoljno prebrojati ulazne i izlazne; pitanje po pitanje, bez spiska, skoro se ne sreće",
      summary: "Nađi osobu koju znaju svi, a ona ne zna nikoga, uz najviše 3n pitanja. Premium zadatak.",
      topics: ["Graph"],
      techniques: ["Brute force", "Candidate elimination", "Counting"],
      structures: ["Graph", "Matrix", "Vec"],
      rust: ["any and all", "chunks_exact", "impl Fn", "position"],
    },
    input: {
      fields: [{ id: "graph", label: "ko koga zna", size: 52 }],
      presets: [
        { label: "Šest osoba", values: { graph: "[[1,0,1,1,1,0],[1,1,1,1,1,1],[0,0,1,0,1,1],[0,0,1,1,1,0],[0,0,0,0,1,0],[1,0,1,0,1,1]]" } },
        { label: "LeetCode 1", values: { graph: "[[1,1,0],[0,1,0],[1,1,1]]" } },
        { label: "LeetCode 2: nema je", values: { graph: "[[1,0,1],[1,1,0],[0,1,1]]" } },
        { label: "Zamka: kandidat padne na proveri", values: { graph: "[[1,1,0,1,0],[0,1,1,1,0],[1,1,1,1,1],[0,1,0,1,0],[1,0,0,1,1]]" } },
        { label: "Najgore za grubu silu", values: { graph: "[[1,1,1,1,1],[0,1,1,1,1],[0,0,1,1,1],[0,0,0,1,1],[0,0,0,0,1]]" } },
        { label: "Slavna je prva", values: { graph: "[[1,0,0,0,0],[1,1,0,1,0],[1,1,1,0,0],[1,0,1,1,1],[1,0,0,1,1]]" } },
      ],
      parse: (v) => parse(v.graph),
      random(rnd) {
        const n = 2 + Math.floor(rnd() * (MAX_N - 1)), c = Math.floor(rnd() * n * 1.5), density = 0.15 + rnd() * 0.7;
        return { g: range(n).map((a) => range(n).map((b) => (a === b || b === c || (a !== c && rnd() < density) ? 1 : 0))) };
      },
      valid: ({ g }, ans) => ans === famous(g),
    },
    scenes: [task, brute, scores, elimination, cup],
    compare: {
      nLabel: "broj osoba",
      layouts: [["chain", "svako zna sve posle sebe"], ["random", "slučajna poznanstva"], ["costly", "skupo pitanje"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. U prva dva rasporeda odgovor stoji u nizu, pa pitanje košta oko nanosekunde. U trećem je isti lanac kao u prvom, ali svako pitanje namerno traje mnogo duže. Zadatak ide do 100 osoba; 300 i 1.000 su tu zbog oblika krive.",
      verdictTitle: "Izabrano: izbacivanje, pa provera",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => r1(a / b);
        const t = (v) => (v < 1e3 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1e3)} µs` : `${r1(v / 1e6)} ms`);
        const best = "eliminate_then_verify", names = { brute_force: "gruba sila", score_table: "rezultat za svakog", tournament: "turnir" }, kinds = { chain: "lanac", random: "slučajna poznanstva", costly: "skupo pitanje" };
        const c = at("chain", 100), r = at("random", 100), s = at("costly", 100);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((k) => row[k] < row[best] * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[k])} prema ${t(row[best])}`)));
        const row = (k, name) => `<tr><td>${name}</td><td>${r1(c["calls_" + k])}</td><td>${r1(r["calls_" + k])}</td><td>${t(c[k])}</td><td>${t(s[k])}</td></tr>`;
        return `<p>Najviše 3(n − 1) pitanja za svaki ulaz, bez dodatne memorije. Za 100 osoba:</p>
        <table><thead><tr><th>rešenje</th><th>pitanja, lanac</th><th>pitanja, slučajno (prosek)</th><th>vreme, lanac</th><th>vreme, skupo pitanje</th></tr></thead><tbody>${row("brute_force", "gruba sila")}${row("score_table", "rezultat za svakog")}${row(best, "izbacivanje")}${row("tournament", "turnir")}</tbody></table>
        <ul><li><b>Zašto ne gruba sila:</b> na lancu postavi ${x(c.calls_brute_force, c["calls_" + best])} puta više pitanja, i toliko puta duže traje kad je pitanje skupo (${x(s.brute_force, s[best])} puta).</li>
        <li><b>Zašto ne rezultat za svakog:</b> isti broj pitanja za svaki ulaz, ${num(9900)}, i kad se odgovor nazire odmah.</li>
        <li><b>Zašto ne turnir:</b> na lancu uštedi ${r1(c["calls_" + best] - c.calls_tournament)} pitanja, ali na slučajnim poznanstvima postavi više: ${r1(r.calls_tournament)} prema ${r1(r["calls_" + best])}. Uz to traži memoriju, pa sa jeftinim pitanjem na lancu traje ${t(c.tournament)} prema ${t(c[best])}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "u merenju nigde za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Šta svako rešenje zapamti od jednog odgovora", `
          <table><thead><tr><th>rešenje</th><th>od jednog pitanja ostane</th><th>najviše pitanja</th><th>za 100 osoba</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>samo da li tekući kandidat još stoji</td><td>n² − 1</td><td>9.999</td></tr>
          <tr><td>rezultat za svakog</td><td>dva broja promenjena za jedan</td><td>n(n − 1)</td><td>9.900</td></tr>
          <tr><td>izbacivanje</td><td>jedna osoba zauvek ispada</td><td>3(n − 1)</td><td>297</td></tr>
          <tr><td>turnir</td><td>isto, i odgovor se pamti za proveru</td><td>3(n − 1) − ⌊log₂ n⌋</td><td>291</td></tr></tbody></table>
          <p>Gruba sila može da postavi više pitanja nego što tabela ima polja, jer isto pitanje postavi i za jednog i za drugog kandidata.</p>`],
        ["Kad birati turnir", `
          <p>Kad jedno pitanje traje mnogo duže od svega ostalog, i kad je važan <b>najgori</b> slučaj, a ne prosek. Tada je razlika nekoliko pitanja od nekoliko stotina, oko dva procenta za 100 osoba. Ako je važan prosek, obično izbacivanje je bolje.</p>`],
        ["Isti oblik, drugi zadaci", `
          <p>U zadatku <a href="../leetcode_0169_majority_element/index.html#bojer_mur">Majority Element</a> se izbacuju parovi različitih brojeva, a u <a href="../leetcode_0134_gas_station/index.html#pohlepno">Gas Station</a> jedan neuspeo pokušaj izbaci sve početke koje je prešao. Zajedničko je pitanje: šta sve ovaj jedan podatak isključuje?</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva pokazivača</b>, sa početka i sa kraja: <code>knows(levi, desni)</code> pomeri jedan od njih. Isto izbacivanje, drugi redosled parova.</li>
          <li><b>Stek:</b> skini dve osobe, vrati onu koja nije ispala. Opet isto, uz memoriju koja ničemu ne služi.</li>
          <li><b>Pamćenje svih odgovora</b> u tabeli n × n, da se nijedno pitanje ne ponovi. U grubu silu unosi O(n²) memorije, a najgori slučaj ostaje kvadratan. Izabranom rešenju bi uštedelo najviše jedno pitanje: ono koje je poslednjeg kandidata postavilo na to mesto, i koje provera ponovi. To se oseti samo kad je osoba tri ili četiri.</li></ul>`],
      ],
    },
  });
})();
