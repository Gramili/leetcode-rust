// Palindrome Permutation II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX_N = 7;

  // ---------- račun ----------
  const times = (s, c) => [...s].filter((x) => x === c).length;
  const alphabet = (s) => [...new Set(s)].sort();
  const oddOf = (s) => alphabet(s).filter((c) => times(s, c) % 2);
  const sorted = (s) => [...s].sort().join("");
  const halfOf = (s) => alphabet(s).map((c) => c.repeat(times(s, c) >> 1)).join("");
  const flip = (s) => [...s].reverse().join("");
  /** Mesta i i j sledećeg koraka po abecedi, ili null kad je redosled poslednji. */
  function rise(w) {
    let i = w.length - 2;
    while (i >= 0 && w[i] >= w[i + 1]) i--;
    if (i < 0) return null;
    let j = w.length - 1;
    while (w[j] <= w[i]) j--;
    return [i, j];
  }
  function next(w, [i, j]) { const a = [...w]; [a[i], a[j]] = [a[j], a[i]]; return a.slice(0, i + 1).join("") + a.slice(i + 1).reverse().join(""); }
  const orders = (w) => { const all = [w]; for (let r; (r = rise(w));) all.push(w = next(w, r)); return all; };
  const palindromes = (s) => (oddOf(s).length > 1 ? [] : orders(halfOf(s)).map((h) => h + (oddOf(s)[0] ?? "") + flip(h)));
  const palN = (k) => `${k} ${plural(k, "palindrom", "palindroma", "palindroma")}`;
  const list = (cs) => cs.map(code).join(", ").replace(/, ([^,]*)$/, " i $1");
  const memo = {};
  /** Svi različiti redosledi cele reči i mesta palindroma među njima. */
  const allOrders = (s) => (memo[sorted(s)] ??= (() => { const all = orders(sorted(s)); return { all, hits: range(all.length).filter((k) => all[k] === flip(all[k])) }; })());

  // ---------- crtanje ----------
  const CW = 54, STEP = 62, H = 44, X = (i, n) => (W - n * STEP) / 2 + i * STEP + 4, mid = (i, n) => X(i, n) + CW / 2;
  const GW = 112;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  const strong = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 });
  const cells = (key, w, y, look) => [...w].map((c, i) => mark.cell(key + i, X(i, w.length), y, CW, H, c === " " ? "" : c, { state: look(i, c) }));
  /** Nađeni palindromi: najviše šest, u jednom redu. */
  const found = (all, y, total, look) => [label("f", 24, y - 12, `odgovor: ${all.length}${total == null ? "" : ` od ${total}`}`), ...all.map((w, i) => mark.cell("w" + w, 44 + i * GW, y, GW - 8, 34, w, { size: 17, state: look(i) }))];
  const none = (y) => strong("no", y, "nema palindroma: [ ]");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Bira se samo leva polovina", height: 340,
    lead: "Data je reč. Vrati <b>sve različite</b> palindrome koji se dobijaju premeštanjem svih njenih slova, u bilo kom redu. Ako nema nijednog, vrati prazan spisak.",
    frames({ s }) {
      const n = s.length, abc = alphabet(s), odd = oddOf(s), h = halfOf(s), all = palindromes(s), f = [];
      f.push({ step: 0, say: `Od slova reči ${code(s)} treba složiti sve palindrome. Da li ijedan postoji, zna se iz ${problem("0266_palindrome_permutation", "prethodnog zadatka")}: najviše jedno slovo sme da se javi neparan broj puta.` });
      if (odd.length > 1) {
        f.push({ step: 1, say: `Neparan broj puta se javljaju ${list(odd)}.` });
        f.push({ step: 1, answer: [], say: "Sva ta slova bi htela u sredinu, a tamo staje najviše jedno. Odgovor je <b>prazan spisak</b>, i to se zna pre bilo kakvog slaganja." });
        return f;
      }
      f.push({ step: 1, say: odd.length ? `Neparno je samo ${code(odd[0])}, pa palindroma ima. ${times(s, odd[0]) > 1 ? `Javlja se ${times(s, odd[0])} puta: jedno ide u sredinu, a ostala i dalje čine parove.` : "Ono nema izbora: ide u sredinu."}` : "Sva slova su parna, pa palindroma ima, a srednjeg slova nema." });
      if (h) {
        f.push({ step: 2, say: `Od svakog para jedno slovo ide levo, a drugo na ogledalo desno. Levu polovinu čine slova ${list([...h])}, i samo njihov redosled se bira.` });
        f.push({ step: 3, say: `Na primer, levo ${code(h)}. Desna strana je time potpuno određena: ${code(flip(h))}. Nema šta da se bira ni da se proverava.` });
      }
      const reps = alphabet(h).map((c) => times(h, c)).filter((k) => k > 1), full = range(h.length).reduce((a, i) => a * (i + 1), 1);
      f.push({ step: 4, note: h.length > 1 ? `${h.length}!${reps.length ? ` / ${reps.length > 1 ? "(" : ""}${reps.map((k) => k + "!").join(" · ")}${reps.length > 1 ? ")" : ""}` : ""} = ${all.length}` : "1 redosled", say: h.length > 1 ? `Od ${h.length} slova ima ${full} ${plural(full, "redosled", "redosleda", "redosleda")}.${reps.length ? ` Ali zamena dva ista slova ne daje ništa novo, pa se to deli i ostaje ih ${all.length}.` : " Slova su različita, pa su i svi redosledi različiti."} Cela reč, poređenja radi, ima ${fmt(allOrders(s).all.length)} ${plural(allOrders(s).all.length, "redosled", "redosleda", "redosleda")}.` : `Leva polovina ima ${h.length ? "samo jedno slovo" : "nula slova"}, pa postoji jedan jedini redosled.` });
      f.push({ step: 5, answer: all, say: `Odgovor: ${palN(all.length)}, po jedan za svaki redosled leve polovine.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, abc = alphabet(s), h = halfOf(s), odd = oddOf(s), half = n >> 1, m = [];
      const bad = odd.length > 1;
      m.push(label("a", 24, 24, "koliko kog slova ima"), ...abc.map((c, i) => mark.cell("c" + c, X(i, abc.length) - 2, 34, STEP - 4, 36, f.step ? `${c}:${times(s, c)}` : c, { size: 17, state: f.step && odd.includes(c) ? (bad ? "compare" : "active") : f.step ? "seen" : "idle" })));
      if (f.answer && bad) return [...m, none(170)];
      for (const i of range(n)) {
        const center = n % 2 && i === half, left = i < half, k = Math.min(i, n - 1 - i);
        const t = center ? (f.step ? odd[0] : "") : f.step >= 3 ? h[k] : f.step === 2 ? (left ? "?" : "↺") : "";
        m.push(mark.cell("p" + i, X(i, n), 138, CW, H, bad ? "" : t, { state: f.step >= 4 ? (left || center ? "seen" : "dim") : t === "" || bad ? "ghost" : center ? (f.step === 1 ? "active" : "seen") : left ? "active" : f.step === 3 ? "seen" : "ghost" }));
      }
      if (f.step === 3) for (const k of range(half)) m.push(mark.arc("r" + k, mid(k, n), mid(n - 1 - k, n), 134, { state: k ? "seen" : "active", lift: 38 - k * 12 }));
      if (f.note) m.push(strong("n", 224, f.note));
      if (f.step === 5) m.push(...found(f.answer, 280, null, () => "found"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a: ${code("aabb")} daje ${code('["abba", "baab"]')}, a ${code("abc")} prazan spisak. Reč ima od 1 do 16 malih engleskih slova.</p>`],
      ["Od pitanja „da li“ do pitanja „koji“", `
        <p>${problem("0266_palindrome_permutation", "Zadatak 266")} utvrđuje da palindrom postoji tako što ga složi: parovi na krajeve, preostalo slovo u sredinu. Tu je bilo svejedno koji par ide na koji kraj. Ovde je baš to pitanje, i svaki redosled parova daje drugi palindrom.</p>`],
      ["Koliko ih ima", `
        <p>Leva polovina ima ⌊n/2⌋ slova, pa redosleda ima (n/2)!, podeljeno faktorijelom broja ponavljanja svakog slova u njoj. Taj broj je na stranici označen sa K. Najviše ih je za osam različitih parova: 8! = 40.320.</p>
        <p>Cela reč tada ima preko 81 milijardu različitih redosleda. Izbor polovine umesto cele reči je ovde razlika između izvodljivog i neizvodljivog.</p>`],
      ["Zamka: srednje slovo", `
        <p>Slovo koje se javlja neparan broj puta ne mora da bude <b>samo</b> u sredini. U ${code("aaabb")} jedno ${code("a")} ide u sredinu, a druga dva su običan par: ${code("ababa")} i ${code("baaab")}. Ko sva neparna slova stavi u sredinu, dobije ${code("baaab")} i propusti ${code("ababa")}.</p>`],
      ["Zamka: ponovljena slova", `
        <p>Traže se <b>različiti</b> palindromi. Kad u levoj polovini ima jednakih slova, njihova međusobna zamena daje isti tekst. Rešenje mora da to spreči ili da duplikate izbaci. Najgori primer je šesnaest istih slova: polovina ima 40.320 zamena, a odgovor samo jedan tekst.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "filter_all", technique: ["Brute force"], title: "Svi redosledi cele reči, pa provera", height: 330,
    time: "O(n · n!)", space: "O(1)",
    lead: "Uredi slova, pa idi redom kroz sve različite redoslede cele reči. Svaki proveri, i zadrži one koji se isto čitaju sa obe strane.",
    pro: "Najmanje razmišljanja, i ne traži ni proveru da li palindrom uopšte postoji", con: "Za šesnaest slova u parovima bi pregledala 81 milijardu redosleda zbog njih 40.320",
    why: [["Prednost", "Za reč od dva slova, ili od jednog istog slova ma koliko puta, u merenju je najbrža."], ["Mana", "Kad palindroma nema, svejedno prođe kroz sve redoslede."]],
    frames({ s }) {
      const { all, hits } = allOrders(s), P = all.length, f = [], IS = "if word.iter().eq(word.iter().rev()) {", KEEP = "found.push(text.expect(\"samo slova\"));", STEPS = ["word.swap(i, j);", "word[i + 1..].reverse();"];
      const bad = (w) => range(w.length >> 1).find((i) => w[i] !== w[w.length - 1 - i]);
      const miss = (w) => `mesta ${bad(w)} i ${w.length - 1 - bad(w)} su ${code(w[bad(w)])} i ${code(w.at(-1 - bad(w)))}`;
      f.push({ k: null, seen: 0, got: 0, hl: ["word.sort_unstable();"], say: `Uređena reč ${code(all[0])} je prvi redosled po abecedi. Različitih redosleda ima ${fmt(P)}.` });
      const show = [...new Set([0, 1, ...hits])].filter((k) => k < P).sort((a, b) => a - b);
      let was = -1, got = 0;
      for (const k of show) {
        const ok = hits.includes(k), gap = k - was - 1;
        if (ok) got++;
        f.push({ k, seen: k + 1, got, hl: ok ? [IS, KEEP] : k ? [...STEPS, IS] : [IS], say: `${gap ? `${plural(gap, "Preskočen je", "Preskočena su", "Preskočeno je")} ${fmt(gap)} ${plural(gap, "redosled koji nije palindrom", "redosleda koja nisu palindromi", "redosleda koji nisu palindromi")}. ` : ""}${ok ? `${code(all[k])} se isto čita sa obe strane${got === 1 ? ", i ide u odgovor" : ""}.` : k ? `Sledeći redosled je ${code(all[k])}: ${miss(all[k])}. Ni on.` : `Prvi redosled: ${miss(all[k])}, pa nije palindrom.`}` });
        was = k;
      }
      f.push({ k: null, end: true, seen: P, got, answer: hits.map((k) => all[k]), hl: ["let Some(i) = rise else {"], say: `Sledećeg redosleda nema. Pregledano je ${fmt(P)}, a ${got ? `zadržano ${got}` : "nije zadržan nijedan: palindrom od ovih slova ne postoji"}.` });
      return f;
    },
    draw(f, { s }) {
      const { all, hits } = allOrders(s), P = all.length, n = s.length, w = all[f.k ?? (f.end ? P - 1 : 0)], ok = w === flip(w), m = [];
      const b = range(n >> 1).find((i) => w[i] !== w[n - 1 - i]);
      m.push(label("a", 24, 30, "word"), ...cells("s", w, 44, (i) => (f.k == null ? (f.end ? "dim" : "idle") : ok ? "found" : i === b || i === n - 1 - b ? "compare" : "idle")));
      m.push(label("c", 24, 128, `pregledano ${fmt(f.seen)} od ${fmt(P)}`), mark.cell("bar", 24, 138, 712, 12, "", { state: "ghost" }));
      if (f.seen) m.push(mark.cell("fill", 24, 138, Math.max(3, (712 * f.seen) / P), 12, "", { state: "seen" }));
      if (f.end && !f.got) return [...m, none(230)];
      return [...m, ...found(hits.slice(0, f.got).map((k) => all[k]), 206, null, (i) => (f.end || (ok && i === f.got - 1) ? "found" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Doslovno čitanje zadatka: napravi sve premeštaje i zadrži palindrome. Redosledi se obilaze korakom iz zadatka ${problem("0031_next_permutation", "Next Permutation")}: od svakog se pređe na sledeći po abecedi, dok ih ima.</p>`],
      ["Zašto nema duplikata", `
        <p>Svaki sledeći redosled je strogo veći od prethodnog, pa se nijedan tekst ne pojavi dvaput, ni kad ima jednakih slova. Isti razlog je objašnjen kod zadatka ${problem("0047_permutations_2", "Permutations II")}. Zato ne treba skup za izbacivanje ponovljenih.</p>`],
      ["Koliko je to stvarno", `
        <p>Za deset slova u pet parova ima 10! / 2⁵ = 113.400 redosleda, a palindroma je 120. Za šesnaest slova u osam parova odnos je dva miliona prema jedan. Provera je jeftina, jer najčešće padne već na prvom paru slova. Skupo je to što se loši redosledi uopšte prave.</p>`],
      ["Šta se radi uzalud", `
        <p>Čim su prvo i poslednje slovo različiti, ništa između njih ne može da popravi reč. Gruba sila ipak prođe kroz sve rasporede sredine. Druga dva rešenja takvu reč nikad i ne započnu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!)</b> u najgorem slučaju, kad su sva slova različita; tada je odgovor pritom prazan. Provera iz zadatka 266 na početku bi taj slučaj odmah rešila, ali ne i reč sa osam parova. <b>Memorija, O(1)</b> pored odgovora: sve se radi u bajtovima same reči.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>word.iter().eq(word.iter().rev())</code> poredi niz sa samim sobom čitanim unazad, bez kopije. Poredi i drugu polovinu, iako je ona posle prve suvišna.</li>
        <li><code>word.clone()</code> se pravi samo za pogodak. ${concept("from-utf8", "String::from_utf8")} preuzima taj niz i ne kopira ga ponovo.</li></ul>`],
    ],
  };

  // ---------- 2. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "2. Isto slovo na oba kraja", name: "Isto slovo na oba kraja", file: "both_ends", technique: ["Backtracking", "Counting"], title: "Par po par, od spolja ka sredini", height: 370,
    time: "O(n · d · K)", space: "O(n)",
    lead: "Za svako slovo se zna koliko parova ima. Na spoljna dva mesta dolazi redom svako slovo koje još ima par, pa isto to jedno mesto bliže sredini.",
    pro: "Nijedna grana ne propadne, a uslov po mestu lako se dopuni", con: "Rekurzija i spisak parova, a u merenju sporije od koraka na sledeću polovinu",
    why: [["Prednost", "Kad postoji dodatno pravilo, na primer da dva ista slova ne smeju da budu susedna, cela grana se odbaci na vreme."], ["Mana", "Za svako mesto prolazi kroz sva slova, i ona koja su potrošena."]],
    frames({ s }) {
      const n = s.length, half = n >> 1, odd = oddOf(s), pairs = alphabet(s).map((c) => [c, times(s, c) >> 1]).filter((p) => p[1]), word = Array(n).fill(" "), got = [], f = [];
      const ENDS = ["word[from] = pairs[k].0;", "word[mirror] = pairs[k].0;"], PUSH = "found.push(text.expect(\"samo slova\"));";
      const snap = (o) => f.push({ word: word.join(""), pairs: pairs.map((p) => [...p]), got: [...got], from: 0, ...o });
      snap({ start: true, hl: ["for group in letters.chunk_by(|a, b| a == b) {"], say: `Slova se urede i podele na grupe jednakih. ${pairs.length ? `Parova: ${pairs.map(([c, k]) => `${code(c)} ${k}`).join(", ")}.` : "Nijedno slovo nema par."}` });
      if (odd.length > 1) { snap({ bad: true, answer: [], hl: ["if odd <= 1 {"], say: `Bez para su ${list(odd)}. To je više od jednog, pa se slaganje i ne započinje, a vraća se prazan spisak.` }); return f; }
      if (odd.length) { word[half] = odd[0]; snap({ mid: true, hl: ["word[letters.len() / 2] = group[0];"], say: `Grupa ${code(odd[0])} je neparna, pa jedno njeno slovo odmah ide u sredinu. Tu ostaje do kraja, u svakom palindromu.` }); }
      let told = false, undone = false;
      (function fill(from) {
        if (from === half) { got.push(word.join("")); snap({ from, leaf: true, hl: [PUSH], say: "Nema nijednog para, pa je reč već gotova." }); return; }
        for (const [k, p] of pairs.entries()) {
          if (!p[1]) continue;
          p[1]--; word[from] = word[n - 1 - from] = p[0];
          for (let i = from + 1; i < half; i++) word[i] = word[n - 1 - i] = " ";
          const again = undone; undone = false;
          const lead = again ? (told ? "Vraćanje. " : "Vraćanje: poslednji parovi se vrate u spisak, a njihova mesta se prepisuju. ") : "";
          if (again) told = true;
          if (from + 1 < half) {
            snap({ from, now: k, hl: ENDS, say: `${lead}Par ${code(p[0])} ide na mesta ${from} i ${n - 1 - from}.${from === 0 && !got.length ? " Oba se popune odjednom, pa reč ni u jednom trenutku ne može da prestane da bude palindrom." : ""}` });
            fill(from + 1);
          } else {
            got.push(word.join(""));
            snap({ from, now: k, leaf: true, hl: [...ENDS, PUSH], say: `${lead}Par ${code(p[0])} popunjava poslednja dva mesta. Reč ${code(got.at(-1))} je gotova i ide u odgovor${got.length === 1 ? ", bez ikakve provere" : ""}.` });
          }
          p[1]++; undone = true;
        }
      })(0);
      snap({ from: half, done: true, answer: [...got], hl: ["fill(0, &mut pairs, &mut word, &mut found);"], say: `Isprobano je svako slovo na svakom mestu. Nađeno: ${palN(got.length)}.${pairs.some((p) => p[1] > 1) ? " Duplikata nema, jer se bira <b>koje slovo</b>, a ne koji primerak." : ""}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, half = n >> 1, m = [label("a", 24, 26, f.pairs.length ? "pairs" : "pairs: prazan"), ...f.pairs.map(([c, k], i) => mark.cell("p" + c, X(i, f.pairs.length) - 2, 34, STEP - 4, 36, `${c}:${k}`, { size: 17, state: f.done ? "dim" : i === f.now ? "active" : k ? "idle" : "dim" }))];
      if (f.bad) return [...m, none(180)];
      m.push(label("w", 24, 122, "word"), ...cells("s", f.word, 152, (i, c) => { const k = Math.min(i, n - 1 - i); return c === " " ? "ghost" : f.done ? "dim" : f.leaf ? "found" : f.mid || (k === f.from && f.now != null) ? "active" : "seen"; }));
      if (f.now != null) m.push(mark.arc("r", mid(f.from, n), mid(n - 1 - f.from, n), 148, { state: "active", lift: 34 }));
      return [...m, ...found(f.got, 262, oddOf(s).length > 1 ? null : palindromes(s).length, (i) => (f.done || (f.leaf && i === f.got.length - 1) ? "found" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se palindrom traži među svim rečima, gradi se tako da drugačiji i ne može da ispadne: svaki korak upiše <b>isto slovo na dva suprotna mesta</b>. Isti okvir ima ${problem("0247_strobogrammatic_number_2", "zadatak 247")}, gde se umesto istog slova upisuje par cifara koji se okretanjem slaže. Razlika je u zalihi: tamo svaka cifra može bilo koliko puta, a ovde svako slovo ima ograničen broj parova.</p>`],
      ["Zašto nema duplikata", `
        <p>Petlja ide kroz <b>različita</b> slova, a ne kroz primerke. Na jednom mestu se isto slovo zato proba samo jednom. Tako radi i brojanje vrednosti iz ${problem("0047_permutations_2", "zadatka 47")}, samo je ovde jedinica zalihe par, a ne jedno slovo.</p>`],
      ["Zašto nijedna grana ne propadne", `
        <p>Zbir svih parova je tačno broj mesta u levoj polovini. Dok ima praznog mesta, ima i neutrošenog para, pa svaki započet raspored stigne do kraja. Jedino mesto gde može da zapne je sredina, a to je provereno pre prvog poziva.</p>`],
      ["Zamka: neparna grupa sa više od jednog slova", `
        <p>Grupa od tri slova daje <b>i</b> sredinu <b>i</b> jedan par. Zato su u kodu dva odvojena <code>if</code>, a ne <code>if</code> i <code>else</code>. Sa <code>else</code> bi za ${code("aaabb")} nedostajao par ${code("a")}, i reč bi ostala nepopunjena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · d · K)</b>, gde je d broj slova koja imaju par: do svakog palindroma vodi najviše n/2 poziva, a svaki prođe kroz d slova. To je gornja granica, jer palindromi sa istim početkom dele pozive. Za osam različitih parova ima 109.600 poziva sa upisom na 40.320 palindroma, manje od tri po palindromu.</p>
        <p><b>Memorija, O(n)</b> pored odgovora: radna reč, spisak parova i najviše osam ugnežđenih poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Unutrašnja funkcija <code>fill</code> ne vidi promenljive oko sebe, pa sve dobija kao parametre. Pozajmice <code>&amp;mut</code> se pri svakom pozivu samo privremeno proslede dalje.</li>
        <li>Upis u reč se ne poništava: sledeći izbor ga prepiše. Vraća se samo brojač parova.</li>
        <li><code>letters.chunk_by</code> daje isečke, pa je <code>group[0]</code> slovo, a <code>group.len()</code> koliko ga ima. Vidi ${concept("chunk-by", "chunk_by")}.</li></ul>`],
    ],
  };

  // ---------- 3. sledeća polovina ----------
  const half = {
    id: "polovina", tab: "3. Sledeća polovina", name: "Sledeća leva polovina", file: "next_half", best: true, technique: ["Lexicographic order", "Parity", "Symmetry"], title: "Redosledi polovine, a desna strana je ogledalo", height: 340,
    time: "O(n · K)", space: "O(n)",
    lead: "Od svakog para jedno slovo ide u levu polovinu. Polovina se uredi, pa se od svakog njenog redosleda pređe na sledeći po abecedi. Desna strana se svaki put samo prepiše unazad.",
    pro: "Bez rekurzije i bez spiska parova; za duže reči najbrže u merenju", con: "Kad je odgovor samo jedan ili dva teksta, priprema košta više nego gruba sila",
    why: [["Zašto je izabrano", "Najbolja složenost, i najbrže čim palindroma ima više. Broj palindroma se izračuna unapred, pa se mesto za spisak zauzme jednom."], ["Ključ", "Palindrom je određen svojom polovinom, a sledeći redosled sam preskače duplikate."]],
    frames({ s }) {
      const n = s.length, half = n >> 1, f = [], placed = [], wait = new Set();
      const snap = (o) => f.push({ left: placed.join(""), wait: [...wait].sort(), at: n, ...o });
      snap({ at: -1, hl: ["let (mut odd, mut placed) = (0_u32, 0);"], say: `Reč se čita jednom. Maska ${code("odd")} iz prethodnog zadatka pamti koja slova čekaju par.` });
      let first = true;
      [...s].forEach((c, i) => {
        if (wait.has(c)) {
          wait.delete(c); placed.push(c);
          snap({ at: i, fresh: placed.length - 1, hl: ["if odd & bit == 0 {", "word[placed] = letter;"], say: first ? `Slovo ${code(c)} je već čekalo, pa mu se bit vraća na 0: par je potpun. Jedno od ta dva slova ide na prvo slobodno mesto <b>leve</b> polovine. Drugo će nastati samo, kao ogledalo.` : `Potpun je i par ${code(c)}. Jedno slovo ide levo.` });
          first = false;
        } else { wait.add(c); snap({ at: i, hl: ["odd ^= bit;"], say: i ? `Slovo ${code(c)} čeka par.` : `Slovo ${code(c)} je prvo, i čeka par.` }); }
      });
      const odd = [...wait].sort();
      if (odd.length > 1) { snap({ bad: true, answer: [], hl: ["_ => return Vec::new(),"], say: `Na kraju čekaju ${list(odd)}. Sva bi htela u sredinu, pa palindroma nema, i vraća se prazan spisak.` }); return f; }
      if (odd.length) snap({ mid: odd[0], midNow: true, hl: ["1 => word[half] = b'a' + odd.trailing_zeros() as u8,"], say: `Čeka samo ${code(odd[0])}, i ono ide u sredinu. ${code("trailing_zeros")} kaže koji je to bit, a bit je redni broj slova.` });
      const mid = odd[0] ?? "", all = palindromes(s), got = [], base = { mid, read: true };
      let w = [...placed].sort().join("");
      f.push({ ...base, left: w, got: [], total: all.length, sort: true, hl: ["word[..half].sort_unstable();", "Vec::with_capacity(total);"], say: `${w !== placed.join("") ? `Leva polovina se uredi: ${code(w)}.` : half > 1 ? `Leva polovina ${code(w)} je već uređena.` : `Leva polovina ima ${half ? "jedno slovo" : "nula slova"}, pa nema šta da se uredi.`} ${half > 1 ? "To je njen prvi redosled po abecedi. " : ""}Izračuna se i koliko će palindroma biti: ${all.length}.` });
      let told = false;
      for (;;) {
        got.push(w + mid + flip(w));
        f.push({ ...base, left: w, right: true, got: [...got], total: all.length, hl: ["word[n - 1 - i] = word[i];", "found.push(String::from_utf8(word.clone()).expect(\"samo slova\"));"], say: got.length === 1 ? (half ? `Desna strana se prepiše kao ogledalo leve, i ${code(got[0])} ide u odgovor.` : `Nema šta da se preslika: ${code(got[0])} ide u odgovor.`) : `Sada je levo ${code(w)}. Ogledalo daje ${code(got.at(-1))}.` });
        const r = rise(w);
        if (!r) break;
        const [i, j] = r, to = next(w, r);
        f.push({ ...base, left: w, right: true, swap: r, got: [...got], total: all.length, hl: ["left.swap(i, j);", "left[i + 1..].reverse();"], say: `${told ? "" : "Traži se sledeći redosled, samo leve polovine. "}Mesto ${i} je poslednje iza kog stoji veće slovo. ${code(w[i])} se menja sa ${code(w[j])}, najmanjim većim${j !== i + 1 || i + 2 < w.length ? `, a sve iza mesta ${i} se obrne` : ""}: ${code(to)}.` });
        told = true; w = to;
      }
      f.push({ ...base, left: w, right: true, done: true, got: [...got], total: all.length, answer: [...got], hl: ["let Some(i) = rise else {"], say: `${half > 1 ? `U ${code(w)} nijedno slovo nema iza sebe veće, pa je to poslednji redosled.` : "Drugog redosleda nema."} Odgovor: ${palN(got.length)}, tačno koliko je izračunato unapred.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, half = n >> 1, m = [];
      if (!f.read) m.push(label("a", 24, 26, "s"), ...cells("s", s, 34, (i) => (i === f.at ? "active" : i < f.at ? "seen" : "idle")), middle("o", 104, `odd, čekaju par: ${f.wait.join(" ") || "niko"}`));
      if (f.bad) return [...m, none(200)];
      m.push(label("w", 24, 146, "word"));
      for (const i of range(n)) {
        const center = n % 2 && i === half, left = i < half, t = center ? f.mid : left ? f.left[i] : f.right ? f.left[n - 1 - i] : "";
        const state = t == null || t === "" ? "ghost" : f.done ? "found" : center ? (f.midNow ? "active" : "seen") : f.swap ? (left && f.swap.includes(i) ? "compare" : left ? "idle" : "dim") : left ? (f.fresh === i || f.sort || f.right ? "active" : "seen") : "seen";
        m.push(mark.cell("p" + i, X(i, n), 156, CW, H, t ?? "", { state }));
      }
      if (f.swap) m.push(mark.arc("x", mid(f.swap[0], n), mid(f.swap[1], n), 152, { state: "compare", lift: 26 }));
      if (f.got) m.push(...found(f.got, 262, f.total, (i) => (f.done || (!f.swap && i === f.got.length - 1) ? "found" : "seen")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zadatak se razdvaja na dva koja su već rešena. Prvo, od svih slova se uzme po jedno iz svakog para. Drugo, nabroje se svi različiti ${concept("permutacije", "redosledi")} te polovine. Ogledalo i sredina se zatim samo dopišu.</p>`],
      ["Zašto je tačno", `
        <p>Svaki palindrom od ovih slova ima u levoj polovini tačno po jedno slovo iz svakog para, u nekom redosledu. Obrnuto, svaki takav redosled daje palindrom. Različite polovine daju različite reči. Zato palindroma ima tačno koliko i redosleda polovine, i svaki izađe jednom.</p>`],
      ["Odakle to da nema duplikata", `
        <p>Korak na sledeći redosled uvek daje strogo veći niz. Kad su dva slova jednaka, njihova zamena ne daje veći niz, pa se nikad ni ne desi. Zašto korak ne preskače nijedan redosled, objašnjeno je u zadatku ${problem("0031_next_permutation", "Next Permutation")}.</p>
        <p>Zato mora da se krene od <b>najmanjeg</b> redosleda. Bez uređivanja polovine bi svi manji redosledi bili izgubljeni.</p>`],
      ["Broj palindroma unapred", `
        <p>${concept("faktorijel", "Faktorijel")} polovine se podeli faktorijelom broja ponavljanja svakog slova. U kodu se množi i deli naizmenično. Deljenje je svaki put bez ostatka, jer je svaki međurezultat i sam broj redosleda za deo slova. Tako ni brojevi ne porastu više nego što moraju.</p>
        <p>Spisak time odmah dobije mesto za sve članove. Bez toga bi se, dok raste, nekoliko puta selio na veće mesto. Koliko to vredi, piše u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Zamka: srednje mesto", `
        <p>Sredina ne sme da učestvuje u redosledima. Zato se sledeći redosled traži u <code>word[..half]</code>, a ne u prvih <code>half + 1</code> slova. Kod neparne dužine bi inače slovo iz sredine odlutalo u polovinu, i ogledalo više ne bi imalo ista slova kao polazna reč.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · K)</b>: za svaki palindrom jedno preslikavanje, jedna kopija i jedan korak, svaki po najviše n slova. Manje ne može, jer toliko slova ima sam odgovor. <b>Memorija, O(n)</b> pored odgovora: jedna radna reč.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>placed</code> nikad ne pređe <code>half</code>, jer je potpunih parova najviše n/2. Zato upis sredine posle petlje ne prepisuje ništa.</li>
        <li><code>let left = &amp;mut word[..half]</code> je ${concept("isecak", "isečak")}: <code>swap</code> i <code>reverse</code> kroz njega menjaju samu reč, a ne mogu da dodirnu desnu stranu.</li>
        <li>Isečak nastaje iznova u svakom krugu. Dok on postoji, <code>word</code> ne može da se kopira, a prevodilac to i proverava.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 267, title: "Palindrome Permutation II", difficulty: "Srednje", url: "https://leetcode.com/problems/palindrome-permutation-ii/",
    meta: {
      date: "2026-12-22",
      card: "sve-kombinacije",
      summary: "Svi različiti palindromi koji se mogu složiti od svih slova reči.",
      topics: ["Factorial", "Palindrome", "Permutations", "Strings"],
      techniques: ["Backtracking", "Brute force", "Counting", "Lexicographic order", "Parity", "Symmetry"],
      structures: ["String", "Vec"],
      rust: ["Slice", "String::from_utf8", "chunk_by", "let else", "rposition", "swap and reverse", "trailing_zeros and count_ones", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 12 }],
      presets: [
        { label: "Ponovljena slova i sredina", values: { s: "abcbbab" } },
        { label: "LeetCode 1", values: { s: "aabb" } },
        { label: "LeetCode 2: nema ih", values: { s: "abc" } },
        { label: "Zamka: sredina ima i par", values: { s: "aaabb" } },
        { label: "Tri različita para", values: { s: "cabbac" } },
        { label: "Sva slova ista", values: { s: "aaaaaa" } },
      ],
      parse(q) {
        const s = q.s.trim();
        if (!/^[a-z]+$/.test(s)) throw new Error("s: potrebno je bar jedno slovo, i samo mala engleska slova.");
        if (s.length > MAX_N) throw new Error(`s: za prikaz staje najviše ${MAX_N} slova. Zadatak dozvoljava do 16.`);
        return { s };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), abc = 1 + pick(5), any = () => String.fromCharCode(97 + pick(abc));
        let a = range(1 + pick(MAX_N)).map(any);
        // Tri od četiri ulaza imaju bar jedan palindrom.
        if (pick(4)) { const h = range(pick(4)).map(any); a = [...h, ...h]; if (!a.length || pick(2)) a.push(any()); }
        for (let i = a.length - 1; i > 0; i--) { const j = pick(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
        return { s: a.join("") };
      },
      /** Nezavisno od scena: sve moguće polovine nad slovima reči, pa provera sastava. */
      valid({ s }, ans) {
        const abc = [...new Set(s)], n = s.length, want = [...s].sort().join("");
        let halves = [""];
        for (let i = 0; i < n >> 1; i++) halves = halves.flatMap((h) => abc.map((c) => h + c));
        const good = halves.flatMap((h) => (n % 2 ? abc : [""]).map((m) => h + m + [...h].reverse().join(""))).filter((w) => [...w].sort().join("") === want);
        return ans.length === good.length && String([...ans].sort()) === String(good.sort());
      },
    },
    scenes: [task, brute, back, half],
    compare: {
      nLabel: "dužina reči",
      race: [4, 6, 8],
      layouts: [["distinct", "svako slovo dvaput"], ["fours", "svako slovo četiri puta"], ["same", "jedno slovo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje ide u svom procesu, jer je odgovor mnogo malih komada memorije; oslobađanje odgovora se ne meri. Kad je n deljivo sa 2, ali ne i sa 4, u drugom rasporedu poslednje slovo dolazi samo dvaput. Gruba sila preko deset slova je merena samo za jedno isto slovo.",
      verdictTitle: "Izabrano: sledeća leva polovina",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const d = at("distinct", 16), d10 = at("distinct", 10), q = at("fours", 16), one = at("same", 16);
        const names = { filter_all: "gruba sila", both_ends: "isto slovo na oba kraja" }, kinds = { distinct: "svako slovo dvaput", fours: "svako slovo četiri puta", same: "jedno slovo" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((k) => {
          const rows = bench[l].filter((r) => r[k] != null && r[k] < r.next_half * 0.97), most = [...rows].sort((a, b) => a[k] / a.next_half - b[k] / b.next_half)[0];
          return rows.length ? [`<li>${kinds[l]}, n = ${rows.map((r) => r.n).join(", ")}: ${names[k]}; najviše za n = ${most.n}, ${t(most[k])} prema ${t(most.next_half)}</li>`] : [];
        }));
        return `<p>Pravi samo ono što vraća, bez rekurzije. Najveći odgovor, 40.320 palindroma od 16 slova, napravi za ${t(d.next_half)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za deset slova u parovima ${t(d10.filter_all)} prema ${t(d10.next_half)}, dakle ${x(d10.filter_all, d10.next_half)} puta duže, i odnos raste sa svakim parom.</li>
        <li><b>Zašto ne isto slovo na oba kraja:</b> za 16 slova ${t(d.both_ends)}, ${x(d.both_ends, d.next_half)} puta duže, a kad svako slovo dolazi četiri puta ${x(q.both_ends, q.next_half)} puta.</li>
        <li><b>Koliko donosi unapred zauzeto mesto:</b> isto rešenje bez računanja broja palindroma treba ${t(d.growing)} za 16 slova, prema ${t(d.next_half)}. Kad je odgovor samo jedan tekst, račun se ne isplati: ${t(one.growing)} bez njega, ${t(one.next_half)} sa njim.</li>
        <li><b>Šta košta izbacivanje duplikata skupom:</b> sve zamene polovine, pa skup, za 16 istih slova traju ${t(one.half_set)}, a odgovor je jedan tekst.</li>
        <li><b>Gde izabrano gubi:</b>${loses.length ? `<ul>${loses.join("")}</ul>Odgovor u tim slučajevima ima najviše nekoliko tekstova, pa priprema čini veći deo vremena.` : " na merenim ulazima nigde."}</li></ul>`;
      },
      article: [
        ["Šta je čemu izbor", `
          <table><thead><tr><th>rešenje</th><th>šta se nabraja</th><th>za osam različitih parova</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>redosledi cele reči</td><td>81.729.648.000</td></tr>
          <tr><td>isto slovo na oba kraja</td><td>parovi, mesto po mesto</td><td>40.320, uz 109.600 upisa para</td></tr>
          <tr><td>sledeća leva polovina</td><td>redosledi polovine</td><td>40.320</td></tr></tbody></table>
          <p>Razlika između prvog reda i ostala dva nije u boljem programu, nego u tome što simetrija polovinu slova unapred određuje.</p>`],
        ["Kad je vraćanje unazad bolji izbor", `
          <p>Kad ne trebaju svi. Ako postoji pravilo koje zavisi od početka reči, vraćanje unazad celu granu preskoči čim početak ne valja, a korak na sledeći redosled bi prošao kroz sve njene članove. Kad se traže svi, nema šta da se preskoči.</p>`],
        ["Ako treba samo jedan po jedan", `
          <p>Izabrano rešenje između dva palindroma pamti samo radnu reč. Zato lako može da postane iterator koji daje sledeći palindrom na zahtev, bez spiska od 40.320 tekstova. Rekurzija bi za to morala da se prepravi u petlju sa sopstvenim stekom.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sve zamene polovine, pa skup.</b> Isto razdvajanje na polovinu i ogledalo, ali se duplikati prave, pa izbacuju. Bez jednakih slova je tačno i jednostavno, a sa njima radi uzalud; brojke su iznad.</li>
          <li><b>Preskakanje jednakih slova oznakama</b> i <b>zamene bez ponavljanja</b>. To su drugi načini da se nabroje redosledi polovine, i svi su upoređeni u zadatku 47.</li>
          <li><b>Od sredine ka spolja</b>, sloj po sloj, kao u zadatku 247. Ovde uz svaki tekst mora da se pamti i koliko je kojih parova ostalo, pa međuslojevi postaju skupi.</li></ul>`],
      ],
    },
  });
})();
