// Distinct Subsequences: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, MAX_S = 8, MAX_T = 6;
  const code = (t) => `<code>${t}</code>`;
  const q = (t) => code(esc(t));
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const ways = (n) => `${n} ${plural(n, "način", "načina", "načina")}`;
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  const at = (i, j) => `(${i}, ${j})`;

  /** Svi izbori mesta u s koji daju t; nezavisno od scena. */
  function choices({ s, t }) {
    const out = [], walk = (i, taken) => {
      if (taken.length === t.length) return out.push(taken);
      for (let k = i; k < s.length; k++) if (s[k] === t[taken.length]) walk(k + 1, [...taken, k]);
    };
    walk(0, []);
    return out;
  }

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, s, o = {}) => mark.text(key, x, y, s, { cls: "label", size: 13, ...o });
  const mid = { anchor: "middle" };
  /** Red ćelija po sredini; look(k) daje dodatke. */
  const word = (key, w, y, look, size = 44) => [...w].map((ch, k) => mark.cell(key + k, C - (w.length * size) / 2 + k * size + 2, y, size - 4, size - 4, ch, { size: 18, ...look(k) }));

  /** Tabela sa slovima u zaglavljima. `cols` i `rows` su natpisi, look(i, j) daje { text, state }. */
  const P = 42, S = 37, RH = 34, TOP = 92;
  const left = (n) => C - (n * P - (P - S)) / 2 + 12;
  function grid(rows, cols, look, { row, col, head } = {}) {
    const x0 = left(cols.length), out = [];
    cols.forEach((ch, j) => out.push(mark.cell("h" + j, x0 + j * P + 3, TOP - 38, S - 6, 28, ch, { size: 15, state: j === col ? "active" : "idle", ...head?.(j) })));
    rows.forEach((ch, i) => {
      out.push(mark.cell("r" + i, x0 - 42, TOP + i * RH + 1, 30, 28, ch, { size: 15, state: i === row ? "active" : "idle" }));
      cols.forEach((_, j) => { const { text = "", state = "ghost" } = look(i, j) ?? {}; out.push(mark.cell(`g${i}_${j}`, x0 + j * P, TOP + i * RH, S, 30, text, { state, size: 15 })); });
    });
    return out;
  }
  const HEIGHT = TOP + (MAX_S + 1) * RH + 30;

  // ---------- zadatak ----------
  const SHOW = 10;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Na koliko načina se briše do zadate reči", height: 290,
    lead: "Iz prve reči se obrišu neka slova, a ostala zadrže redosled. Na koliko različitih načina tako može da ostane druga reč?",
    frames(v) {
      const { s, t } = v, all = choices(v), f = [];
      f.push({ taken: [], n: 0, say: `Duža reč je ${q(s)}, a tražena ${q(t)}. Slova se samo brišu: ne premeštaju se i ne dodaju.` });
      all.slice(0, SHOW).forEach((taken, k) => f.push({ taken, n: k + 1, say: k === 0 ? `Prvi način: ostaju istaknuta slova, a ostala se brišu.` : k === 1 ? `Drugi način. Ostala je <b>ista reč</b>, ali sa drugih mesta, pa se broji posebno. Broje se izbori mesta, a ne različite reči.` : `${k + 1}. način: mesta ${taken.join(", ")}.` }));
      const n = all.length;
      f.push({ taken: [], n, ok: n > 0, bad: !n, answer: n, say: n ? `Odgovor je <b>${n}</b>.${n > SHOW ? ` Prikazano je prvih ${SHOW}.` : " Traži se samo broj, a ne i sami načini."}` : `Nijedan izbor ne daje ${q(t)}, pa je odgovor <b>0</b>.${s.length < t.length ? " Brisanjem reč ne može da postane duža." : " Pored samih slova mora da odgovara i redosled."}` });
      return f;
    },
    draw(f, { s, t }) {
      const on = new Map(f.taken.map((k, j) => [k, j])), x = (w, k) => C - (w.length * 44) / 2 + k * 44 + 22;
      return [label("sl", C, 30, "duža reč", mid), ...word("s", s, 40, (k) => ({ state: on.has(k) ? "active" : f.ok ? "found" : f.bad ? "compare" : f.n ? "dim" : "idle", sub: "" })),
        ...f.taken.map((k, j) => mark.link("l" + j, x(s, k), 84, x(t, j), 152, { arrow: true, state: "active" })),
        ...word("t", t, 156, () => ({ state: f.ok ? "found" : f.bad ? "compare" : f.taken.length ? "active" : "idle" })), label("tl", C, 220, "tražena reč", mid),
        mark.text("n", C, 262, `načina: ${f.n}`, { anchor: "middle", size: 18 })];
    },
    article: [
      ["Šta se traži", `
        <p>Koliko ima različitih izbora mesta u reči ${code("s")}, takvih da slova sa tih mesta, redom, daju reč ${code("t")}. Ono što ostane posle brisanja zove se ${concept("podniz", "podniz")}.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>s = rabbbit, t = rabbit   ->  3
  briše se jedno od tri slova b

s = babgbag, t = bag      ->  5
  ba_g___   ba____g   b____ag   __b__ag   ____bag</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Obe reči imaju od 1 do 1.000 slova.</li>
        <li>Sva slova su engleska, mala i velika, pa je svako tačno jedan bajt.</li>
        <li>Odgovor staje u ceo broj od 32 bita sa znakom. To važi samo za <b>odgovor</b>, a ne i za brojeve koji se usput pojave.</li></ul>`],
      ["Ime zadatka vara", `
        <p>„Distinct subsequences“ zvuči kao da se broje različite reči. Ovde su sve preostale reči iste, sve su ${code("t")}. Različita su <b>mesta</b> sa kojih su slova uzeta. Dva izbora su različita čim se razlikuju bar na jednom mestu.</p>`],
      ["Gde se greši", `
        <ul><li><b>Množenje po slovima.</b> Da je dovoljno prebrojati slova, ${code("rabbbit")} bi sa tri b, od kojih trebaju dva, dao tačno 3. Ali kad se ista slova jave na više strana, redosled pokvari račun: za ${code("babgbag")} i ${code("bag")} proizvod 3 · 2 · 2 = 12 uračuna i izbore u kojima je g ispred a.</li>
        <li><b>Isto slovo dvaput.</b> Tražena reč ima dva ista slova zaredom, a u dužoj je pročitano tek jedno. U tabeli od jednog reda pogrešan smer popunjavanja pravi baš tu grešku.</li>
        <li><b>Prekoračenje.</b> Od hiljadu istih slova se pet stotina njih bira na toliko načina da taj broj ima 300 cifara. Ako posle njih tražena reč ima još neko slovo koje ne dolazi, odgovor je nula, a ogroman broj se svejedno pojavi u računu.</li></ul>`],
      ["Srodni zadaci", `
        <p>Tabela nad dve reči je ista kao u zadacima <a href="../leetcode_0072_edit_distance/index.html">Edit Distance</a> i <a href="../leetcode_0097_interleaving_string/index.html">Interleaving String</a>. Prvi u polju drži najmanji broj izmena, drugi da ili ne, a ovaj broj načina. Kad su sva slova ista, odgovor je ${concept("binomni-koeficijenti", "binomni koeficijent")}: svaki izbor mesta uspeva.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const LIMIT = 38;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svako slovo uzmi ili preskoči", height: 330,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Duža reč se čita slovo po slovo. Slovo koje odgovara sme da se uzme, a svako sme da se preskoči. Rekurzija isproba oba i sabere uspehe.",
    pro: "Kad su slova raznolika a reči kratke, najbrža je: skoro nikad ne može da bira", con: "Sa ponovljenim slovima broj poziva eksplodira",
    why: [["Prednost", "Nema pripreme ni tabele, i iz nje se čita pravilo za sva ostala rešenja."], ["Mana", "Načine broji jedan po jedan, pa nikad ne može da bude brža od samog odgovora."]],
    frames({ s, t }) {
      const f = [], found = [], taken = [], seen = new Set();
      let calls = 0, drawn = 0, hidden = false, toldEnd = false, toldNo = false, toldBack = false, toldAgain = false;
      const snap = (o) => { if (drawn++ < LIMIT) f.push({ taken: [...taken], found: found.map((x) => [...x]), calls, ...o }); else hidden = true; };
      const TAKE = "let taken = if letter == need {", SKIP = "let skipped = count(rest, wanted);";
      const go = (i, j) => {
        calls++;
        if (j === t.length) { found.push([...taken]); snap({ i, j, good: true, hl: ["return 1;"], say: `${found.length}. način: cela tražena reč je sastavljena.${found.length === 1 && i < s.length ? " Ostatak duže reči se prosto obriše, a to je jedan način." : ""}` }); return; }
        if (i === s.length) { snap({ i, j, fail: true, hl: ["return 0;"], say: `Duža reč je potrošena, a još nedostaje ${q(t.slice(j))}. Nula načina.${toldEnd ? "" : " Ovaj put je bio uzaludan, i program se vraća na poslednji izbor."}` }); toldEnd = true; return; }
        const again = seen.has(at(i, j)), rep = again ? (toldAgain ? " Opet stanje koje je već prebrojano." : ` <b>Stanje ${at(i, j)} se ponavlja</b>: isti ostaci obe reči su već jednom prebrojani, i sada se broje iznova.`) : "";
        if (again) toldAgain = true;
        seen.add(at(i, j));
        if (s[i] === t[j]) {
          snap({ i, j, again, hl: [TAKE], say: `Slovo ${q(s[i])} je baš ono koje je na redu. Prvo se proba da se uzme.${rep}` });
          taken.push(i); go(i + 1, j + 1); taken.pop();
          snap({ i, j, skip: true, hl: [SKIP], say: `Povratak na mesto ${i}. Isto ${q(s[i])} se sada preskače${toldBack ? "." : ", jer isto slovo možda dolazi i kasnije."}` });
          toldBack = true;
        } else { snap({ i, j, again, skip: true, hl: [SKIP], say: `Slovo ${q(s[i])} nije ${q(t[j])}, pa može samo da se preskoči.${toldNo ? "" : " Ovde grananja nema."}${rep}` }); toldNo = true; }
        go(i + 1, j);
      };
      go(0, 0);
      const n = found.length;
      f.push({ taken: [], found, calls, i: -1, j: -1, ok: n > 0, bad: !n, answer: n, hl: ["count(s.as_bytes(), t.as_bytes())"], say: `${n ? `Ukupno <b>${ways(n)}</b>` : "Nijedan način, odgovor je <b>0</b>"}, posle ${calls} ${plural(calls, "poziva", "poziva", "poziva")}.${hidden ? " Prikazan je samo početak pretrage." : ""}` });
      return f;
    },
    draw(f, { s, t }) {
      const on = new Set(f.taken), done = f.good ? t.length : f.j, m = 26, shown = f.found.slice(0, 6);
      const out = [label("sl", C, 24, "duža reč", mid), ...word("s", s, 32, (k) => ({ state: f.ok ? "found" : f.bad ? "compare" : on.has(k) ? "found" : k === f.i ? (f.skip ? "compare" : "active") : k < f.i ? "dim" : "idle" })),
        label("tl", C, 100, "tražena reč", mid), ...word("t", t, 108, (k) => ({ state: f.ok ? "found" : f.bad ? "compare" : k < done ? "found" : k === f.j ? (f.fail ? "compare" : "active") : "idle" })),
        label("calls", C - 8, 180, `poziva: ${f.calls}`, { anchor: "end" }), label("ways", C + 8, 180, `načina: ${f.found.length}`)];
      // Nađeni načini, po dva u redu: ista reč sa različitih mesta.
      shown.forEach((way, r) => { const x0 = r % 2 ? C + 8 : C - 8 - s.length * (m - 1), y = 194 + Math.floor(r / 2) * 34; [...s].forEach((ch, k) => out.push(mark.cell(`f${r}_${k}`, x0 + k * (m - 1), y, m - 4, m, way.includes(k) ? ch : "", { size: 13, state: way.includes(k) ? "found" : "ghost" }))); });
      if (f.found.length > 6) out.push(label("more", C, 312, `i još ${f.found.length - 6}`, mid));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Pogledaj prvo slovo duže reči. Postoje dve vrste načina: oni u kojima to slovo ostaje, i oni u kojima se briše. Ako ostaje, mora da bude prvo slovo tražene reči. Broj načina je zbir te dve vrste.</p>
        <pre>načini(s, t) = načini(s bez prvog, t)
             + načini(s bez prvog, t bez prvog)    ako se prva slova poklapaju</pre>`],
      ["Zašto je tačno", `
        <p>Svaki način ili koristi prvo slovo ili ga ne koristi. Trećeg nema, i nijedan nije u obe grupe. Zato se sabira bez straha da će nešto biti preskočeno ili uračunato dvaput. Isti argument važi za svaki ostatak reči, pa i za ceo ${concept("rekurzija", "rekurzivan")} račun.</p>`],
      ["Dva kraja rekurzije", `
        <p>Redosled provera je bitan. Ako su obe reči potrošene u istom trenutku, odgovor je 1, a ne 0. Zato se prvo pita da li je <b>tražena</b> reč gotova, pa tek onda da li je duža potrošena.</p>`],
      ["Gde je skupo", `
        <p>Uspesi se broje jedan po jedan, pa vreme nije manje od samog odgovora, a on sme da bude do dve milijarde. Ni odgovor 0 ne znači da je posao mali: za ${code("aaaaaaaaaaaaaaaaaaaa")} i ${code("aaaaaaaaab")} se obiđu svi izbori, i tek na kraju se vidi da slova b nema.</p>
        <p>Kada su slova raznolika, grananje je retko. Na kratkim rečima zato bude brža od svih ostalih, što se vidi u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ)</b> u najgorem slučaju: po dva izbora za svako slovo duže reči.</p>
        <p><b>Memorija, O(n)</b> za otvorene pozive.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-first", "split_first")} vraća prvo slovo i ostatak, ili ${code("None")} za praznu reč. Uz ${concept("let-else", "let else")} su oba kraja rekurzije po jedan red, bez indeksa.</li>
        <li>Ostaci su ${concept("isecak", "isečci")} istih bajtova, pa se slova nikad ne kopiraju.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", title: "Svaki par ostataka broj samo jednom", height: HEIGHT,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Broj načina zavisi samo od toga koliko je od koje reči ostalo, a ne od toga koja su slova ranije obrisana. Zato se za svaki par ostataka rezultat zapiše.",
    pro: "Pravilo ostaje isto kao u gruboj sili, a vreme postaje proizvod dužina", con: "Cela tabela u memoriji i do hiljadu otvorenih poziva",
    why: [["Prednost", "Računa samo parove ostataka do kojih se stvarno stigne."], ["Mana", "Za najduže reči tabela zauzme nekoliko megabajta, a svako polje plati poziv."]],
    frames({ s, t }) {
      const n = s.length, m = t.length, f = [], known = Array.from({ length: n }, () => Array(m).fill(null)), path = [];
      let calls = 0, drawn = 0, hidden = false, toldHit = false, toldShort = false, toldOne = false, toldSkip = false;
      const snap = (o) => { if (drawn++ < 40) f.push({ known: known.map((r) => [...r]), path: path.map((p) => [...p]), calls, ...o }); else hidden = true; };
      const go = (i, j) => {
        calls++;
        if (j === m) { if (!toldOne) snap({ row: i < n ? i : -1, hl: ["if j == self.wanted.len() {"], say: `Tražena reč je cela sastavljena: <b>jedan način</b>, jer se ostatak samo obriše.` }); toldOne = true; return 1; }
        if (n - i < m - j) { if (!toldShort) snap({ row: i < n ? i : -1, col: j, hl: ["if self.text.len() - i < self.wanted.len() - j {"], say: `Od mesta ${i} je ostalo ${n - i} ${plural(n - i, "slovo", "slova", "slova")}, a treba ${m - j}. Nula načina, bez ikakve pretrage. Takva polja se i ne upisuju.` }); toldShort = true; return 0; }
        path.push([i, j]);
        if (known[i][j] !== null) { snap({ row: i, col: j, now: [i, j], hit: true, hl: ["if let Some(ways) = self.known[i][j] {"], say: `Polje ${at(i, j)} je već prebrojano: <b>${ways(known[i][j])}</b>.${toldHit ? "" : " Dovde se stiglo drugim brisanjem, ali su ostaci isti, pa je i broj isti."}` }); toldHit = true; path.pop(); return known[i][j]; }
        const same = s[i] === t[j];
        if (same || !toldSkip) snap({ row: i, col: j, now: [i, j], hl: ["let mut ways = self.count(i + 1, j);"], say: `Polje ${at(i, j)}: na koliko načina se iz ${q(s.slice(i))} dobija ${q(t.slice(j))}? Prvo se prebroje načini u kojima se ${q(s[i])} preskoči.` });
        if (!same) toldSkip = true;
        const a = go(i + 1, j), b = same ? go(i + 1, j + 1) : 0;
        known[i][j] = a + b;
        snap({ row: i, col: j, now: [i, j], hl: same ? ["ways = ways.wrapping_add(self.count(i + 1, j + 1));", "self.known[i][j] = Some(ways);"] : ["self.known[i][j] = Some(ways);"], say: same ? `${q(s[i])} se poklapa. Kad se preskoči, načina je ${a}, a kad se uzme ${b}. U ${at(i, j)} se upisuje <b>${a + b}</b>.` : `${q(s[i])} nije ${q(t[j])}, pa je jedino preskakanje moguće. U ${at(i, j)} se upisuje <b>${a}</b>.` });
        path.pop();
        return known[i][j];
      };
      const answer = go(0, 0), cells = known.flat().filter((x) => x !== null).length;
      f.push({ known, path: [], calls, done: true, answer, hl: ["words.count(0, 0) as i32"], say: `Odgovor je <b>${answer}</b>. Upisano je ${cells} ${plural(cells, "polje", "polja", "polja")} od ${n * m}, uz ${calls} ${plural(calls, "poziv", "poziva", "poziva")}.${hidden ? " Deo koraka nije prikazan." : ""}` });
      return f;
    },
    draw(f, { s, t }) {
      const on = new Set(f.path.map((p) => p.join("_")));
      return [label("calls", C, 24, `poziva: ${f.calls}`, mid), ...grid([...s], [...t], (i, j) => {
        const v = f.known[i][j], k = i + "_" + j, now = f.now?.join("_") === k;
        return { text: v ?? "", state: f.done ? (k === "0_0" && v !== null ? "found" : v === null ? "ghost" : "seen") : now ? (f.hit ? "compare" : "active") : on.has(k) ? "idle" : v === null ? "ghost" : "seen" };
      }, f), label("line", C, TOP + s.length * RH + 20, "polje: broj načina od tog slova do kraja obe reči", mid)];
    },
    article: [
      ["Ideja", `
        <p>Kad je pročitano i slova duže i sastavljeno j slova tražene reči, ono što sledi ne zavisi od toga <b>koja</b> su slova obrisana. Ostaci su isti, pa je i broj načina isti. Zato se rezultat zapiše uz par (i, j). To je ${concept("memoizacija", "memoizacija")}.</p>`],
      ["Koliko ima različitih pitanja", `
        <p>Gruba sila ima do 2ⁿ poziva, a parova (i, j) ima samo m · n. Za dve reči od po 1.000 slova je to najviše milion. Sve preko toga su ponavljanja.</p>`],
      ["Prerano zaustavljanje", `
        <p>Ako je od duže reči ostalo manje slova nego od tražene, odgovor je nula. To bi rekurzija otkrila i sama, ali bi usput popunila deo tabele nulama. Ista provera pokriva i slučaj kad je duža reč sasvim potrošena, pa čitanje ${code("self.text[i]")} nikad ne izađe iz reči.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svaki par se računa jednom, a pita se za njega najviše dvaput.</p>
        <p><b>Memorija, O(m · n).</b> ${code("Option&lt;u32&gt;")} zauzima 8 bajtova, jer uz broj mora da stoji i oznaka da li postoji. Za 1.000 puta 500 slova to je 4 MB. Uz to ide i do 1.000 otvorenih poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Nula je ovde običan rezultat, pa ne može da znači „nije računato“. Zato tabela drži ${code("Option")}. Ko upotrebi nulu kao oznaku, polja bez ijednog načina broji iznova, i vreme se vrati ka gruboj sili.</li>
        <li>${concept("wrapping-add", "wrapping_add")} dozvoljava da međurezultat premaši 32 bita. Zašto je odgovor i tada tačan objašnjeno je uz <a href="#jedan_red">sledeće rešenje</a>.</li>
        <li>Struktura ${code("Words")} drži sve što pozivi dele, a ${code("<'a>")} je ${concept("zivotni-vek", "životni vek")} reči iz kojih su slova pozajmljena.</li></ul>`],
    ],
  };

  // ---------- tabela po početcima, za poslednja dva rešenja ----------
  const table = ({ s, t }, f, o) => grid(["∅", ...s], ["∅", ...t], (i, j) => {
    const v = f.g[i]?.[j];
    if (v === undefined) return {};
    if (f.done) return { text: v, state: i === s.length && j === t.length ? "found" : "dim" };
    const write = i === f.i && j === f.j, read = i === f.i && j === f.j - 1 && f.j > 0;
    return { text: v, state: write || (f.start && i === 0) ? "active" : read ? "compare" : i === f.i ? "idle" : "dim" };
  }, o);

  // ---------- 3. jedan red ----------
  const row = {
    id: "jedan_red", tab: "3. Jedan red", name: "Jedan red tabele", file: "one_row", title: "Za svako slovo dopuni red otpozadi", height: HEIGHT,
    time: "O(m · n)", space: "O(m)",
    lead: "Za svaki početak tražene reči se pamti na koliko se načina dobija iz dosad pročitanih slova. Novo slovo te brojeve samo uveća, i to od kraja reda ka početku.",
    pro: "Petlja u petlji i jedan niz, najkraće od svih brzih rešenja", con: "Svako slovo poredi sa celom traženom rečju, i kad se nigde ne poklapa",
    why: [["Prednost", "Vreme skoro ne zavisi od slova, a kod se lako pamti."], ["Zamka", "U suprotnom smeru isto slovo posluži dvaput, a program ne prijavi ništa."]],
    frames({ s, t }) {
      const n = s.length, m = t.length, f = [], g = [[1, ...Array(m).fill(0)]], ADD = "ways[j + 1] = ways[j + 1].wrapping_add(ways[j]);";
      let toldNone = false, toldDir = false, toldZero = false;
      const snap = (o) => f.push({ g: g.map((r) => [...r]), ...o });
      snap({ i: 0, start: true, hl: ["ways[0] = 1;"], say: `Ništa još nije pročitano. Prazna reč (∅) se dobija na jedan način, a nijedna duža nijednim.` });
      for (let i = 1; i <= n; i++) {
        g.push([...g[i - 1]]);
        const hits = [...t].flatMap((ch, k) => (ch === s[i - 1] ? [k + 1] : [])).reverse();
        snap({ i, hl: hits.length ? ["for letter in s.bytes() {"] : ["if wanted[j] == letter {"], say: hits.length ? `${i}. slovo je ${q(s[i - 1])}. Ako se obriše, svi brojevi ostaju isti, pa se kreće od prepisanog reda. Ako se zadrži, nešto se dodaje samo ${hits.length > 1 ? "u kolonama" : "u koloni"} gde je ${q(s[i - 1])}: njih ${hits.length}.` : `${i}. slovo je ${q(s[i - 1])}, kog u traženoj reči nema. Može samo da se obriše, pa red ostaje isti.${toldNone ? "" : ` Petlja ga ipak uporedi sa ${m === 1 ? "jedinim slovom" : `svih ${m} slova`}.`}` });
        if (!hits.length) toldNone = true;
        hits.forEach((j, k) => {
          const a = g[i][j], b = g[i][j - 1];
          g[i][j] = a + b;
          const twice = !toldDir && k === 0 && hits.includes(j - 1) ? ` Broj levo je još <b>od pre ovog slova</b>. Da se išlo sleva nadesno, već bi ga sadržao, pa bi jedno ${q(s[i - 1])} poslužilo kao dva.` : "";
          if (twice) toldDir = true;
          snap({ i, j, hl: [ADD], say: `Kolona ${j}, početak ${q(t.slice(0, j))}: bilo je ${a}, a ${q(s[i - 1])} produžava još ${b} ${plural(b, "način", "načina", "načina")} za ${j > 1 ? q(t.slice(0, j - 1)) : "praznu reč"}. Sada je <b>${a + b}</b>.${twice}${!b && !toldZero ? " Nema šta da se produži, pa se ništa ne menja." : ""}` });
          if (!b) toldZero = true;
        });
      }
      snap({ i: n, j: m, done: true, answer: g[n][m], hl: ["ways[wanted.len()] as i32"], say: `Poslednji broj u redu je odgovor: <b>${g[n][m]}</b>. U memoriji je sve vreme bio samo jedan red, a stariji su ovde samo radi pregleda.` });
      return f;
    },
    draw: (f, v) => [label("line", C, 24, "kolona: početak tražene reči; red: pročitano do tog slova", mid), ...table(v, f, { row: f.done ? undefined : f.i, col: f.done ? undefined : f.j })],
    article: [
      ["Ideja", `
        <p>Umesto „na koliko načina od ovog mesta do kraja“ broji se <b>od početka dovde</b>. Polje (i, j) je broj načina da se prvih j slova tražene reči dobije iz prvih i slova duže.</p>
        <pre>načini(i, j) = načini(i − 1, j)                slovo i se briše
             + načini(i − 1, j − 1)            ako je s[i] = t[j], slovo se zadržava</pre>
        <p>Novi red gleda samo prethodni, pa je dovoljan ${concept("jedan-red-tabele", "jedan red tabele")}. Prvi sabirak je broj koji već stoji na tom mestu, i zato se on samo uveća.</p>`],
      ["Zašto otpozadi", `
        <p>Drugi sabirak je polje levo, ali iz <b>starog</b> reda. Ako se ide sleva nadesno, levo polje je već promenjeno, pa sadrži i načine koji upravo ovo slovo koriste. Tada bi se ono upotrebilo dvaput. Za ${code("s = a")} i ${code("t = aa")} bi se dobilo 1 umesto 0.</p>
        <p>Kad se ide otpozadi, promenjena mesta ostaju desno, a ono što se čita je uvek levo i netaknuto. Isti razlog ima i smer u ${concept("problem-ranca", "problemu ranca")}, kad predmet sme da se uzme samo jednom.</p>`],
      ["Tip broja: zašto premotavanje", `
        <p>Odgovor staje u 32 bita, ali brojevi u sredini reda ne moraju. Za ${code("t")} od 200 slova a, pa b, pa c, i dužu reč sa 600 slova a, broj načina za početak od samih slova a ima oko 165 cifara. Širi tip to ne rešava: ni 64 ni 128 bita nije dovoljno.</p>
        <p>Rešenje je da se višak namerno odbaci. ${concept("wrapping-add", "wrapping_add")} računa tačan ostatak pri deljenju sa 2³². Pošto se ovde samo sabira, i krajnji broj je tačan ostatak pravog odgovora. A pravi odgovor je manji od 2³¹, pa je jednak svom ostatku.</p>
        <p>Da se negde poredilo, delilo ili tražio najmanji, ovo ne bi važilo. Običan ${code("+")} bi u probnoj verziji programa prekinuo rad, iako bi odgovor bio ispravan.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog slova važi: ${code("ways[j]")} je broj načina za prvih j slova, iz svega što je pročitano. Novo slovo se ili briše, pa važe svi stari načini, ili se zadržava kao j-to, pa pre njega mora da bude sastavljeno tačno j − 1 slova. Ta dva skupa se ne preklapaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za 1.000 i 500 slova je to pola miliona poređenja, bez obzira na slova. Sa 26 različitih slova u proseku samo svako 26. poređenje uspe, a ostala su uzaludna.</p>
        <p><b>Memorija, O(m)</b>: najviše 1.001 broj od 4 bajta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(0..wanted.len()).rev()")} je raspon otpozadi (${concept("rev", "rev")}). Ručno smanjivanje indeksa tipa ${code("usize")} bi na nuli otišlo ispod nule.</li>
        <li>Red je pomeren za jedno mesto u odnosu na slova: slovo ${code("wanted[j]")} menja ${code("ways[j + 1]")}. Mesto 0 je prazna reč, i nikad se ne menja.</li>
        <li>${code("u32")} umesto ${code("i32")} samo naglašava da je reč o ostatku. Pretvaranje na kraju, ${code("as i32")}, ne menja nijedan bit.</li>
        <li>${code("s.bytes()")} čita bajtove, a ne znakove. Za engleska slova je to isto, a ne traži dekodiranje UTF-8.</li></ul>`],
    ],
  };

  // ---------- 4. mesta slova ----------
  const places = {
    id: "mesta_slova", tab: "4. Mesta slova", name: "Samo mesta tog slova", file: "letter_places", best: true, technique: ["Dynamic programming", "Rolling array", "Direct addressing"], title: "Idi pravo na kolone u kojima je to slovo", height: HEIGHT,
    time: "O(m · n)", space: "O(m)",
    lead: "Novo slovo menja samo kolone u kojima se i samo nalazi. Ako su mesta svakog slova povezana unapred, ostale kolone ne moraju ni da se pogledaju.",
    pro: "Posla ima onoliko koliko ima poklapanja, a beskorisna polja se preskaču", con: "Dve pomoćne tabele, koje se na kratkim rečima ne isplate",
    why: [["Zašto je izabrano", "Isti najgori slučaj kao jedan red, a na raznolikim slovima višestruko manje posla."], ["Zamka", "I mesta istog slova moraju da se čitaju otpozadi, iz istog razloga kao ceo red."]],
    frames({ s, t }) {
      const n = s.length, m = t.length, f = [], g = [[1, ...Array(m).fill(0)]], last = {}, before = Array(m + 1).fill(0);
      let adds = 0, toldNone = false, toldLow = false, toldDir = false, toldAdd = false;
      const snap = (o) => f.push({ g: g.map((r) => [...r]), before: [...before], last: { ...last }, adds, added: 0, ...o });
      if (n < m) return [{ g: [], before, last, adds, added: 0, answer: 0, hl: ["if n < m {"], say: `Duža reč ima ${n} ${plural(n, "slovo", "slova", "slova")}, a tražena ${m}. Brisanjem se reč ne produžava, pa je odgovor <b>0</b>.` }];
      snap({ i: 0, start: true, hl: ["ways[0] = 1;"], say: `Red počinje isto kao ranije: prazna reč na jedan način. Mesta slova tražene reči još nisu povezana, i dodaju se jedno po jedno.` });
      for (let i = 1; i <= n; i++) {
        g.push([...g[i - 1]]);
        const ch = s[i - 1];
        let joined = "";
        if (i <= m) {
          const c = t[i - 1], old = last[c] ?? 0; before[i] = old; last[c] = i;
          joined = `Dodaje se mesto ${i}, slovo ${q(c)}${old ? `, i poveže sa prethodnim ${q(c)} na mestu ${old}` : ""}.${toldAdd ? "" : ` Dalja mesta još nisu potrebna, jer se od ${i === 1 ? "jednog slova" : `${i} slova`} ne može sastaviti više.`} `;
          toldAdd = true;
        }
        const lowest = Math.max(1, m + i - n), all = [];
        for (let j = last[ch] ?? 0; j; j = before[j]) all.push(j);
        const hits = all.filter((j) => j >= lowest), cut = all.length - hits.length;
        const base = { i, added: i <= m ? i : 0, lowest };
        snap({ ...base, hl: [...(i <= m ? ["last[usize::from(added)] = i + 1;"] : []), "let mut j = last[usize::from(letter)];"], say: `${joined}Pročitano je ${q(ch)}. ${hits.length ? `Njegova mesta su ${hits.join(", ")}, pa se menja samo to.` : all.length ? "Nijedno njegovo mesto više nije korisno." : `Njega među mestima nema, pa je posao gotov <b>bez ijednog poređenja</b> po redu.${toldNone ? "" : " Prethodno rešenje je ovde prošlo celu traženu reč."}`}${cut ? ` ${cut === 1 ? "Jedno mesto se preskače" : `Preskaču se ${cut} mesta`}: ${toldLow ? `ispod ${lowest}. se više ne stiže do kraja.` : `posle ovog slova ${n - i === 1 ? "ostaje još jedno" : `ostaje ih još ${n - i}`}, pa početak kraći od ${lowest} ne može da se dopuni do ${m}.`}` : ""}` });
        if (!all.length) toldNone = true;
        if (cut) toldLow = true;
        hits.forEach((j, k) => {
          const a = g[i][j], b = g[i][j - 1];
          g[i][j] = a + b; adds++;
          const dir = !toldDir && k === 0 && hits.length > 1 ? ` Kreće se od poslednjeg mesta, da levi broj još bude star.` : "";
          if (dir) toldDir = true;
          const next = before[j];
          snap({ ...base, j, hl: ["ways[j] = ways[j].wrapping_add(ways[j - 1]);", "j = before[j];"], say: `Mesto ${j}: ${a} + ${b} = <b>${a + b}</b>.${dir} ${next >= lowest ? `Veza vodi na sledeće ${q(ch)}, mesto ${next}.` : next ? `Sledeće je mesto ${next}, ali je ispod granice ${lowest}, pa se staje.` : `Pre njega nema drugog ${q(ch)}.`}` });
        });
      }
      snap({ i: n, j: m, done: true, answer: g[n][m], hl: ["ways[m] as i32"], say: `Odgovor je <b>${g[n][m]}</b>, posle ${adds} ${plural(adds, "sabiranja", "sabiranja", "sabiranja")}. Jedan red je za isti ulaz uporedio svih ${n * m} polja.` });
      return f;
    },
    draw(f, v) {
      const { s, t } = v, x0 = left(t.length + 1), cx = (j) => x0 + j * P + S / 2, linked = new Set(Object.keys(f.last).flatMap((c) => { const out = []; for (let j = f.last[c]; j; j = f.before[j]) out.push(j); return out; }));
      const letter = f.i ? s[f.i - 1] : "", hot = (j) => !f.done && t[j - 1] === letter;
      const head = (j) => ({ state: !j ? "idle" : f.done ? "idle" : j === f.j ? "active" : !linked.has(j) ? "ghost" : hot(j) && j >= (f.lowest ?? 0) ? "compare" : hot(j) ? "dim" : "idle" });
      const arcs = f.before.flatMap((b, j) => (b ? [mark.arc("p" + j, cx(j), cx(b), TOP - 40, { lift: 12 + 2 * (j - b), state: hot(j) ? "active" : "idle" })] : []));
      return [label("line", C, 18, `lukovi: veze između istih slova;  sabiranja: ${f.adds}`, mid), ...arcs, ...table(v, f, { row: f.done ? undefined : f.i, head })];
    },
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju slovo menja samo ona mesta reda gde se poklapa. Ostala poređenja služe samo da se ta mesta nađu. Ali mesta se ne menjaju, pa mogu da se nađu <b>jednom</b>: za svako slovo se zna poslednje mesto u traženoj reči, a za svako mesto prethodno mesto istog slova.</p>
        <pre>t =     a  b  b
mesto   1  2  3

last[a] = 1      before[1] = 0
last[b] = 3      before[3] = 2,  before[2] = 0</pre>
        <p>Niz ${code("last")} je ${concept("direktno-adresiranje", "direktno adresiranje")}: slovo je ujedno i indeks. Lanac ide otpozadi, baš redosledom koji red zahteva.</p>`],
      ["Koja polja nikome ne trebaju", `
        <p>Polje utiče na odgovor samo ako ispunjava dva uslova:</p>
        <ul><li><b>Može da se sastavi.</b> Od i pročitanih slova se ne dobija početak duži od i. Zato se mesta u lanac dodaju jedno po jedno, kako se duža reč čita. Dalja mesta bi samo sabirala nule.</li>
        <li><b>Može da se dovrši.</b> Ako je sastavljeno j slova, a od duže reči ostaje manje od m − j, tražena reč se više ne može dopuniti. Takva mesta su sva na početku reči, a lanac ide otpozadi, pa je dovoljno stati kod prvog.</li></ul>
        <p>Od tabele tako ostaje kosa traka sa m · (n − m + 1) polja. Kad su reči skoro iste dužine, ona je veoma uska. Najšira je kad je tražena reč upola kraća, i tada je to četvrtina od n².</p>`],
      ["Zašto je tačno", `
        <p>Sabiranja su ista kao u jednom redu, i istim redosledom, samo bez onih koja ne mogu da utiču na odgovor. Polja ispod granice ostanu nedovršena, ali se iz njih posle toga više ništa ne čita što bi stiglo do poslednjeg mesta: granica se za svako slovo pomera za najviše jedno mesto, a čita se samo prvo mesto levo, dakle ono koje je do prethodnog slova još bilo iznad granice.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b> u najgorem slučaju, kad su sva slova ista. Inače je srazmerno broju poklapanja. Za slučajna slova od a do z i reči od 1.000 i 500 slova to je oko 10.000 sabiranja, umesto pola miliona poređenja.</p>
        <p><b>Memorija, O(m)</b> za red i lanac, i još 256 brojeva za poslednja mesta, bez obzira na dužinu reči.</p>`],
      ["Premotavanje i dalje važi", `
        <p>Preskakanje beskorisnih polja uklanja deo ogromnih brojeva, ali ne sve. Za ${code("t = a…abc")} i ${code("s = a…abca…a")} početak od samih slova a i dalje može da naraste preko 32 bita, dok je odgovor 1. Zato i ovde stoji ${concept("wrapping-add", "wrapping_add")}, a testovi imaju baš takve ulaze.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Mesta se broje od 1, da bi nula mogla da znači „nema više“. Granica je uvek bar 1, pa petlja na nuli stane sama, bez posebne provere.</li>
        <li>${concept("get", "get(i)")} vraća ${code("None")} kad je tražena reč već cela povezana, pa dodavanje tada prosto izostane.</li>
        <li>${code("(m + i + 1).saturating_sub(n)")}: razlika bi za početna slova bila negativna, a ${code("usize")} to ne ume. Ova metoda tada vrati nulu (srodno sa ${concept("saturating-mul", "saturating_mul")}).</li>
        <li>${code("[0_usize; 256]")} pokriva svaki bajt, pa indeks ${code("usize::from(letter)")} ne može da izađe iz granica, i mala i velika slova rade bez ikakvog preračunavanja.</li></ul>`],
    ],
  };

  LC.start({
    number: 115, title: "Distinct Subsequences", difficulty: "Teško", url: "https://leetcode.com/problems/distinct-subsequences/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: broj načina da se brisanjem dobije reč ne traži se u stvarnim programima",
      summary: "Na koliko načina se iz prve reči mogu obrisati slova tako da ostane druga.",
      topics: ["Subsequence and subarray", "Strings"],
      techniques: ["Dynamic programming", "Direct addressing", "Brute force", "Rolling array", "Memoization", "Recursion"],
      structures: ["Matrix", "String", "Vec"],
      rust: ["as_bytes", "enumerate", "get", "let else", "rev", "split_first and split_last", "wrapping_add", "Lifetimes"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 10 }, { id: "t", label: "t", size: 8 }],
      presets: [
        { label: "Dva ista slova zaredom", values: { s: "abbxb", t: "abb" } },
        { label: "LeetCode 1", values: { s: "rabbbit", t: "rabbit" } },
        { label: "LeetCode 2", values: { s: "babgbag", t: "bag" } },
        { label: "Sve isto", values: { s: "aaaaa", t: "aa" } },
        { label: "Pogrešan redosled", values: { s: "abcab", t: "cba" } },
        { label: "Raznolika slova", values: { s: "kolenka", t: "ola" } },
        { label: "Tražena je duža", values: { s: "ab", t: "abb" } },
      ],
      parse(v) {
        const out = {};
        for (const [k, name, max] of [["s", "Duža", MAX_S], ["t", "Tražena", MAX_T]]) {
          const w = v[k].trim().replace(/^"|"$/g, "");
          if (!/^[a-zA-Z]+$/.test(w)) throw new Error(`${name} reč: potrebno je bar jedno slovo, i to samo od a do z ili od A do Z.`);
          if (w.length > max) throw new Error(`${name} reč: za prikaz treba najviše ${max} slova.`);
          out[k] = w;
        }
        return out;
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), k = 1 + r(3), w = (n) => Array.from({ length: n }, () => "abc"[r(k)]).join("");
        return { s: w(1 + r(MAX_S)), t: w(1 + r(MAX_T)) };
      },
      /** Svaki podskup mesta duže reči. */
      valid({ s, t }, v) {
        let n = 0;
        for (let m = 0; m < 1 << s.length; m++) if ([...s].filter((_, k) => (m >> k) & 1).join("") === t) n++;
        return n === v;
      },
    },
    scenes: [task, brute, memo, row, places],
    compare: {
      nLabel: "slova u dužoj reči; tražena je upola kraća",
      layouts: [["many", "slučajna slova od a do z"], ["few", "samo a i b"], ["same", "samo slovo a"]],
      race: [4, 10, 20],
      benchNote: "Svaki poziv dobija druge reči. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Gruba sila je merena do 20 slova. U drugom i trećem rasporedu broj načina za duge reči ne staje u 32 bita, pa rešenja vraćaju ostatak, ali je posao isti. Zadatak dozvoljava do 1.000 slova.",
      verdictTitle: "Izabrano: samo mesta tog slova",
      verdict(bench, num) {
        const find = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => (v >= 1e6 ? `${num(Math.round(v / 1e5) / 10)} ms` : v >= 1e4 ? `${num(Math.round(v / 1e3))} µs` : v >= 1e3 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v))} ns`);
        const m = find("many", 1000), w = find("few", 1000), a = find("same", 1000), b = find("same", 20);
        const names = { brute_force: "gruba sila", memo: "pamćenje", one_row: "jedan red" };
        const lost = Object.entries(names).flatMap(([k, name]) => {
          const won = Object.values(bench).flat().filter((r) => r[k] != null && r[k] < r.letter_places * 0.95);
          if (!won.length) return [];
          const top = won.reduce((p, r) => (r.letter_places / r[k] > p.letter_places / p[k] ? r : p)), hi = Math.max(...won.map((r) => r.n));
          return `${name} ume da bude ispred dok duža reč ima do ${hi} slova. Najveća razlika je za ${top.n}: ${ns(top[k])} prema ${ns(top.letter_places)}`;
        });
        return `<p>U najgorem slučaju ima istu složenost kao jedan red, a u merenju je na dugim rečima najbrže. Za 1.000 slova od a do z traje ${ns(m.letter_places)}.</p>
        <ul><li><b>Zašto ne jedan red:</b> na istom ulazu traje ${ns(m.one_row)}, dakle ${x(m.one_row / m.letter_places)} puta duže, jer svako slovo poredi sa celom traženom rečju. Sa samo dva slova razlika je ${x(w.one_row / w.letter_places)} puta, a kad su sva ista ${ns(a.one_row)} prema ${ns(a.letter_places)}.</li>
        <li><b>Zašto ne pamćenje:</b> ${x(m.memo / m.letter_places)} puta sporije za 1.000 raznolikih slova, uz tabelu od nekoliko megabajta.</li>
        <li><b>Zašto ne gruba sila:</b> za 20 istih slova traje ${ns(b.brute_force)}, a izabrano ${ns(b.letter_places)}. Svako novo slovo to otprilike udvostruči.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Na kratkim rečima priprema pomoćnih tabela traje duže od samog posla.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Isti zbir, sve manje nepotrebnog posla", `
          <ul><li><b>Gruba sila</b> nabraja načine jedan po jedan.</li>
          <li><b>Pamćenje</b> nabraja parove ostataka, i za svaki sabira samo jednom.</li>
          <li><b>Jedan red</b> radi isto, ali bez poziva i bez tabele. I dalje gleda svako polje.</li>
          <li><b>Mesta slova</b> gledaju samo polja u kojima se nešto sabira.</li></ul>
          <p>Svaki korak zadržava isto pravilo, a izbacuje posao koji na odgovor ne utiče.</p>`],
        ["Kako slova menjaju sliku", `
          <p>Sa <b>slovima od a do z</b> se poklapa tek svako 26. polje, pa je razlika između poslednja dva rešenja najveća. Gruba sila se tu retko grana, i na kratkim rečima ide ispred svih.</p>
          <p>Sa <b>jednim slovom</b> se poklapaju sva polja, i preskakanje ne pomaže. Ostaje samo druga ušteda: polja iz kojih se tražena reč ne može dovršiti. Taj raspored je ujedno i najgori za grubu silu, jer svaki izbor mesta uspeva.</p>`],
        ["Da li je to bolja složenost", `
          <p>Nije. Zapis O(m · n) govori o najgorem slučaju, a on je isti. Razlika je u tome što jedan red taj najgori slučaj plaća <b>uvek</b>, a mesta slova samo kad su slova zaista ista. Kad dva rešenja imaju istu složenost, odlučuje merenje.</p>`],
        ["Kada koje izabrati", `
          <ul><li><b>Na razgovoru:</b> jedan red. Kod staje u desetak redova, a pitanja o smeru i o prekoračenju su tu najjasnija. Mesta slova su dobar odgovor na „može li brže“.</li>
          <li><b>Kad brzina odlučuje:</b> mesta slova, naročito kad je azbuka velika.</li>
          <li><b>Kad treba i spisak načina:</b> gruba sila, uz proveru iz pamćenja da li se sa tog mesta uopšte stiže do kraja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Cela tabela m × n.</b> Isti račun kao jedan red, uz mnogo više memorije. U njoj smer popunjavanja nije bitan, pa je dobra za prvu ispravnu verziju.</li>
          <li><b>Tabela okrenuta na stranu.</b> Spoljna petlja ide po traženoj reči, a unutrašnja po dužoj. Svodi se na ${concept("prefiksni-zbirovi", "prefiksne zbirove")}: isti broj polja, a red je duži.</li>
          <li><b>Jedan red samo sa korisnom trakom.</b> Druga ušteda iz izabranog rešenja može da se doda i jednom redu. Na raznolikim slovima i dalje poredi svako polje trake, pa je tamo mnogo sporiji od izabranog. U probnom merenju je bio brži samo kad su sva slova ista, jer tada nema šta da se preskoči, a čitanje veza košta.</li>
          <li><b>Spisak mesta za svako slovo</b> umesto veza. Ista ideja, a mesta stoje jedno do drugog u memoriji. U probnom merenju je za duge reči sa malo različitih slova bio brži, a za kratke nekoliko puta sporiji, jer svako slovo traži svoj niz.</li>
          <li><b>Formula.</b> Binomni koeficijent važi samo kad su sva slova ista.</li></ul>`],
      ],
    },
  });
})();
