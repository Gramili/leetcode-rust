// Reconstruct Original Digits from English: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const times = (n) => (n === 1 ? "jednom" : n === 2 ? "dvaput" : n === 3 ? "triput" : `${n} puta`);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  const LETTERS = [..."efghinorstuvwxz"], MAX_DIGITS = 6;
  const STEPS = [[0, "z"], [2, "w"], [4, "u"], [6, "x"], [8, "g"], [3, "h"], [5, "f"], [7, "s"], [1, "o"], [9, "i"]];

  // ---------- račun ----------
  const countOf = (t) => Object.fromEntries(LETTERS.map((c) => [c, [...t].filter((x) => x === c).length]));
  const NEEDS = WORDS.map(countOf);
  const minus = (left, d, many = 1) => Object.fromEntries(LETTERS.map((c) => [c, left[c] - many * NEEDS[d][c]]));
  const empty = (left) => LETTERS.every((c) => left[c] === 0);
  /** Sve cifre teksta, po jedinstvenim slovima; null kad tekst nije nastao od celih reči. */
  function solve(s) {
    let left = countOf(s);
    const many = Array(10).fill(0);
    for (const [d, own] of STEPS) { many[d] = left[own]; left = minus(left, d, many[d]); if (LETTERS.some((c) => left[c] < 0)) return null; }
    return empty(left) ? many.map((n, d) => String(d).repeat(n)).join("") : null;
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const note = (y, t, size = 16) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Petnaest brojača, po jedan za svako slovo koje se javlja u nazivima cifara. */
  const counters = (y, left, look) => LETTERS.map((c, i) => mark.cell("c" + c, 22 + i * 48, y, 44, 40, left[c], { size: 18, sub: c, state: look(c) }));
  /** Deset polja, po jedno za svaku cifru; null je još nepoznato. */
  const results = (y, many, look) => range(10).flatMap((d) => [mark.cell("r" + d, 22 + d * 72, y, 66, 42, many[d] ?? "", { size: 19, sub: `${d} ${WORDS[d]}`, state: many[d] == null ? "ghost" : look(d) })]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koje reči su dale ova slova", height: 356,
    lead: "Neko je ispisao nekoliko cifara engleskim rečima (<code>zero</code>, <code>one</code>, … <code>nine</code>), pa izmešao sva slova. Vrati te cifre, uređene rastuće.",
    frames({ s, digits }) {
      const f = [];
      f.push({ letters: true, note: `slova: ${s.length}`, say: `Tekst ima ${s.length} slova, a redosled im ne znači ništa. Važno je samo koliko kojih ima. Zadatak garantuje da su sva od celih reči, i da nijedno nije suvišno.` });
      f.push({ note: "koje slovo ima koja reč", say: `Svaki red je jedna reč, a svaka kolona jedno slovo. Broj je koliko se puta to slovo javlja u reči. Nazivi cifara koriste samo ${LETTERS.length} slova, i <b>to što su neka retka</b> rešava zadatak.` });
      f.push({ gone: [], own: STEPS.slice(0, 5), note: "z, w, u, x, g: samo jedna reč", say: `Pet kolona ima samo jedan broj: ${code("z")}, ${code("w")}, ${code("u")}, ${code("x")} i ${code("g")}. Koliko ima slova ${code("z")}, tačno toliko puta je ispisano ${code("zero")}, jer ga nijedna druga reč ne može dati. Tako se odmah znaju 0, 2, 4, 6 i 8.` });
      f.push({ gone: [0, 2, 4, 6, 8], own: STEPS.slice(5, 8), note: "bez parnih: h, f, s", say: `Kad se pet poznatih reči skloni sa svim svojim slovima, tabela je manja. Sada je ${code("h")} samo u ${code("three")}, ${code("f")} samo u ${code("five")}, a ${code("s")} samo u ${code("seven")}. Ranije nisu bili jedinstveni, i <b>zato je redosled važan</b>.` });
      f.push({ gone: [0, 2, 3, 4, 5, 6, 7, 8], own: STEPS.slice(8), note: "ostale su dve reči: o, i", say: `Ostaju samo ${code("one")} i ${code("nine")}. Prvu odaje ${code("o")}, drugu ${code("i")}. Nijedan korak nije bio pogađanje, pa <b>drugog odgovora ne može da bude</b>.` });
      f.push({ letters: true, done: true, note: `odgovor: ${digits}`, answer: digits, say: `Za ovaj tekst je odgovor <b>${digits}</b>: ${[...new Set(digits)].map((d) => `${WORDS[d]}${digits.split(d).length > 2 ? ` ${times(digits.split(d).length - 1)}` : ""}`).join(", ")}.` });
      return f;
    },
    draw(f, { s, digits }) {
      if (f.letters) {
        const w = 24, x0 = (W - s.length * w) / 2, m = [label("sl", W / 2, 60, "slova teksta", { anchor: "middle" }), ...[...s].map((c, i) => mark.cell("s" + i, x0 + i * w, 74, w - 2, 34, c, { size: 15, state: f.done ? "seen" : "idle" }))];
        if (f.done) m.push(label("wl", W / 2, 160, "reči od kojih su nastala", { anchor: "middle" }), ...[...digits].map((d, i) => mark.cell("w" + i, (W - digits.length * 116) / 2 + i * 116, 174, 110, 44, `${d} ${WORDS[d]}`, { size: 16, state: "found" })));
        return [...m, note(290, f.note, 18)];
      }
      const X = (i) => 114 + i * 42, m = LETTERS.map((c, i) => mark.text("h" + c, X(i) + 18, 24, c, { anchor: "middle", size: 15, cls: "strong" }));
      WORDS.forEach((word, d) => {
        const y = 34 + d * 28, out = f.gone?.includes(d), own = f.own?.find(([k]) => k === d);
        m.push(mark.cell("wd" + d, 14, y, 88, 24, `${d} ${word}`, { size: 13, state: out ? "dim" : own ? "found" : "idle" }));
        LETTERS.forEach((c, i) => { if (NEEDS[d][c]) m.push(mark.cell(`m${d}${c}`, X(i), y, 36, 24, NEEDS[d][c], { size: 13, state: out ? "dim" : own?.[1] === c ? "found" : "seen" })); });
      });
      return [...m, note(346, f.note)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <pre>"owoztneoer"  ->  "012"    (zero, one, two)
"fviefuro"    ->  "45"     (four, five)</pre>
        <p>Odgovor je tekst, a cifre u njemu idu od najmanje. Ista cifra se ponavlja onoliko puta koliko je ispisana.</p>`],
      ["Zašto redosled postoji", `
        <p>Prvo se nađu slova koja ima samo jedna reč. To su parne cifre: z, w, u, x i g. Kad se te reči uklone, neka slova koja su bila zajednička postanu jedinstvena:</p>
        <table><thead><tr><th>slovo</th><th>u kojim je rečima</th><th>posle uklanjanja ostaje</th></tr></thead><tbody>
        <tr><td>h</td><td>three, eight</td><td>three</td></tr>
        <tr><td>f</td><td>four, five</td><td>five</td></tr>
        <tr><td>s</td><td>six, seven</td><td>seven</td></tr>
        <tr><td>o</td><td>zero, one, two, four</td><td>one</td></tr>
        <tr><td>i</td><td>five, six, eight, nine</td><td>nine</td></tr></tbody></table>
        <p>Prva četiri reda čekaju samo parne cifre. Poslednji čeka i <code>five</code>. Zato je 9 posle 5, a sve ostalo unutar iste grupe može da se zameni.</p>`],
      ["Zašto je odgovor jedinstven", `
        <p>Neka dve grupe cifara daju ista slova. Imaju isti broj slova z, pa i isti broj nula. Isto važi za 2, 4, 6 i 8. Kad se te reči uklone iz obe, ostaju ista slova, pa je i broj slova h isti, dakle i broj trojki. Tako redom do devetke. Broj svake cifre je isti, pa su i grupe iste.</p>
        <p>To što odgovor uopšte postoji ne sledi iz slova, nego ga garantuje zadatak.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 100.000 slova, samo onih iz naziva cifara.</li><li>Tekst je <b>ispravan</b>: nastao je od celih reči. Rešenja to ne proveravaju.</li></ul>
        <p>Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Zamka", `<p>Prirodno je krenuti redom i skidati reči koje mogu da se slože. Ali od slova reči ${code("two")} i ${code("nine")} može da se složi ${code("one")}, iako jedinice nema. Ostatak je tada ${code("t, w, n, i")}, od čega nema nijedne reči. To što reč može da se složi ne znači da je u odgovoru.</p>`],
    ],
  };

  // ---------- 1. vraćanje unazad ----------
  const search = {
    id: "vracanje", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking", "Counting"], title: "Skini reč, a kad zapne, vrati je", height: 300,
    time: "O(n⁹)", space: "O(n)",
    lead: "Od slova se skida jedna po jedna reč, od najmanje cifre. Ako preostala slova ne mogu da daju nijednu reč, poslednja skinuta se vraća i proba se sledeća.",
    pro: "Ne traži nikakvo zapažanje o slovima; radi za bilo koji spisak reči", con: "Već za dvadeset slučajnih cifara je oko hiljadu puta sporije od ostalih rešenja",
    why: [["Prednost", "Isti kod bi radio i za reči kod kojih zgodna slova ne postoje."], ["Mana", "Pogrešna reč na početku se otkrije tek kad se probaju svi nastavci iza nje."]],
    frames({ s, digits }) {
      const f = [], LIMIT = 30;
      let left = countOf(s), taken = [], steps = 0, back = 0, done = false, skipped = 0, told = false, toldBack = false;
      const push = (o) => { if (f.length <= LIMIT || o.force) f.push({ left: { ...left }, taken: [...taken], ...o }); else skipped++; };
      const text = () => LETTERS.filter((c) => left[c]).flatMap((c) => Array(left[c]).fill(c)).join("");
      push({ hl: ["let mut left = letters(&s);"], say: "Slova se prebroje. Dalje se radi samo sa brojačima, jer redosled u tekstu ništa ne znači." });
      const walk = (from) => {
        if (empty(left)) return true;
        for (let d = from; d < 10; d++) {
          if (LETTERS.some((c) => left[c] < NEEDS[d][c])) continue;
          steps++;
          left = minus(left, d); taken.push(d);
          push({ on: d, hl: ["left.iter_mut().zip(need).for_each(|(l, n)| *l -= n);"], say: `${code(WORDS[d])} može da se složi, pa njena slova odlaze.${empty(left) ? " Ne ostaje nijedno." : told ? "" : (told = true, " Reč se bira samo zato što može, a ne zato što je sigurno tačna. Cifre se uzimaju neopadajuće, da se isti skup ne bi probao u više redosleda.")}` });
          if (walk(d)) return true;
          const stuck = text(), last = WORDS.slice(d).every((_, k) => LETTERS.some((c) => left[c] < NEEDS[d + k][c]));
          left = minus(left, d, -1); taken.pop(); back++;
          push({ off: d, hl: ["left.iter_mut().zip(need).for_each(|(l, n)| *l += n);"], say: last ? `Ostala su slova ${code(stuck)}, a od njih se ne može složiti ${d ? `nijedna reč za cifru od ${d} naviše` : "nijedna reč"}. ${code(WORDS[d])} se <b>vraća</b>.${toldBack ? "" : (toldBack = true, " Greška je možda i ranija, ali to se iz ovoga ne vidi.")}` : `Svi nastavci iza ${code(WORDS[d])} su probani i nijedan nije uspeo, pa se i ona vraća.` });
        }
        return false;
      };
      done = walk(0);
      if (skipped) f.push({ left: { ...left }, taken: [...taken], jump: true, hl: ["if take(digit, needs, left, digits)"], say: `Tako još ${skipped} ${plural(skipped, "korak", "koraka", "koraka")}, koji ovde nisu nacrtani. Na kraju je svaka reč na svom mestu.` });
      push({ force: true, done, answer: digits, hl: ["pub fn original_digits"], say: `Slova su potrošena: <b>${digits}</b>. Skinuto je ${steps} ${plural(steps, "reč", "reči", "reči")}, a ${back ? `${back} od njih ${plural(back, "je vraćena", "su vraćene", "je vraćeno")}. Odgovor ima samo ${digits.length} ${plural(digits.length, "cifru", "cifre", "cifara")}` : "nijedna nije vraćena. Ovde je pretraga imala sreće"}.` });
      return f;
    },
    draw(f) {
      const m = [label("cl", 22, 34, "preostala slova"), ...counters(46, f.left, (c) => (f.on != null && NEEDS[f.on][c] ? "active" : f.off != null && NEEDS[f.off][c] ? "compare" : f.left[c] ? "idle" : "ghost"))];
      m.push(label("tl", 22, 150, "skinute reči"));
      f.taken.forEach((d, i) => m.push(mark.cell("t" + i, 22 + i * 120, 162, 114, 44, `${d} ${WORDS[d]}`, { size: 16, state: f.done ? "found" : f.on != null && i === f.taken.length - 1 ? "active" : "seen" })));
      if (f.off != null) m.push(mark.cell("t" + f.taken.length, 22 + f.taken.length * 120, 162, 114, 44, `${f.off} ${WORDS[f.off]}`, { size: 16, state: "compare" }));
      if (!f.taken.length && f.off == null) m.push(mark.cell("t0", 22, 162, 114, 44, "", { state: "ghost" }));
      return [...m, note(262, f.done ? "sva slova su potrošena" : f.jump ? "još koraka, bez slike" : f.off != null ? `vraća se ${WORDS[f.off]}` : f.on != null ? `skida se ${WORDS[f.on]}` : "početak")];
    },
    article: [
      ["Ideja", `<p>Pravi se niz cifara, od manjih ka većim. U svakom trenutku se uzme prva reč koja može da se složi od preostalih slova. Kad se zapne, vraća se korak. To je ${concept("vracanje-unazad", "vraćanje unazad")}, isto kao kod slaganja zbira u zadatku ${problem("0039", "combination_sum", "39")}.</p>`],
      ["Zašto je tačno", `<p>Pretraga ide kroz sve neopadajuće nizove cifara čija slova staju u tekst. Pravi odgovor je jedan od njih, pa će biti nađen. Staje se tek kad nema nijednog slova viška. Pošto je takav odgovor samo jedan, nije važno kojim se redom traži.</p>`],
      ["Koliko pogrešnih puteva ima", `<p>Pošto cifre ne opadaju, svaki put kroz pretragu je određen time koliko je kojih uzeto. Broj nula je uvek pogođen odmah, zbog slova z, a za svaku od ostalih devet cifara ima najviše n/3 + 1 mogućnost. Zato je gornja granica reda n<sup>9</sup>. Stvarni broj je mnogo manji, ali i dalje raste jako brzo: u merenju je dvadeset slučajnih cifara trajalo nekoliko desetina puta duže od deset.</p>`],
      ["Složenost", `<p><b>Vreme, najviše O(n⁹)</b>, uz deset poređenja po 26 brojača na svakom koraku. <b>Memorija, O(n)</b>: rekurzija je duboka koliko odgovor ima cifara.</p>`],
      ["Zamka: dubina rekurzije", `<p>Kad su sve reči ${code("zero")}, pretraga nikad ne pogreši, pa bi i 100.000 slova moglo brzo da prođe. Ali tada je to 25.000 poziva jedan u drugom, i u merenju je program na toj veličini prekinut jer je ponestalo stack-a. Vidi ${concept("rekurzija", "Rekurzija")}.</p>`],
      ["Detalji u Rustu", `<ul><li><code>WORDS.map(letters)</code> od niza reči pravi niz brojača iste dužine, bez zauzimanja memorije na heap-u.</li><li>Brojači se menjaju u mestu i vraćaju istim ${concept("zip", "zip")}-om, samo sa plusom. Kopija za svaki poziv bi takođe radila, i tada se ništa ne bi moglo zaboraviti da se vrati.</li></ul>`],
    ],
  };

  // ---------- 2. jedinstvena slova ----------
  const unique = {
    id: "jedinstvena_slova", tab: "2. Skidanje po slovu", name: "Skidanje po jedinstvenom slovu", file: "unique_letters", technique: ["Counting", "Direct addressing"], title: "Sve iste reči odjednom, bez pogađanja", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Za svaku cifru, u unapred utvrđenom redosledu, broj njenog jedinstvenog slova je i broj njenih pojavljivanja. Sve te reči se skidaju odjednom.",
    pro: "Redosled je u tabeli, pa se lako proverava i menja", con: "Skida i slova koja više niko neće pitati, pa je za kratke tekstove sporije",
    why: [["Prednost", "Kod prati dokaz red po red: slovo, broj, skidanje reči."], ["Mana", "Od petnaest različitih slova za računanje je potrebno samo deset."]],
    frames({ s, digits }) {
      const f = [], many = Array(10).fill(null);
      let left = countOf(s);
      f.push({ left, many: [...many], hl: ["left[slot(letter)] += 1;"], say: `Prebrojano je svih ${s.length} slova. To je jedini deo koji zavisi od dužine teksta; dalje je uvek tačno deset koraka.` });
      STEPS.forEach(([d, own], i) => {
        const n = left[own], before = left;
        left = minus(left, d, n); many[d] = n;
        const others = WORDS.map((w, k) => k).filter((k) => k !== d && NEEDS[k][own]), why = i < 5 ? `Slovo ${code(own)} ima samo ${code(WORDS[d])}` : others.length === 1 ? `Slovo ${code(own)} ima i ${code(WORDS[others[0]])}, ali je ta reč već skinuta` : `Slovo ${code(own)} imaju i ${others.map((k) => code(WORDS[k])).join(", ")}, ali su te reči već skinute`;
        f.push({ left, before, many: [...many], at: d, own, n, hl: ["let many = left[slot(own)];", "left[slot(letter)] -= many;"], say: `${why}. ${n ? `U brojaču je ${n}, pa se cifra ${d} javlja <b>${times(n)}</b>. ${n > 1 ? `Svako slovo te reči se smanjuje za ${n}, odjednom.` : "Skidaju se sva slova te reči."}` : `U brojaču je 0, pa nema ni cifre ${d}.`}${i === 4 ? " Pet reči je gotovo, a tek sada druga slova postaju jedinstvena." : ""}` });
      });
      f.push({ left, many: [...many], done: true, answer: digits, hl: ["String::from_utf8(digits).unwrap()"], say: `Svi brojači su na nuli, što potvrđuje da je tekst bio ispravan. Cifre se ispišu redom od 0 do 9, svaka onoliko puta koliko treba: <b>${digits}</b>.` });
      return f;
    },
    draw(f, { digits }) {
      return [label("cl", 22, 30, "preostala slova"), ...counters(42, f.left, (c) => (f.done ? "ghost" : c === f.own ? "active" : f.at != null && f.n && NEEDS[f.at][c] ? "compare" : f.left[c] ? "idle" : "ghost")),
        label("rl", 22, 144, "koliko puta se javlja cifra"), ...results(156, f.many, (d) => (f.done ? (f.many[d] ? "found" : "seen") : d === f.at ? "active" : "seen")),
        note(258, f.done ? `odgovor: ${digits}` : f.at == null ? "početak" : `${f.own}: ${f.n}, dakle ${WORDS[f.at]} × ${f.n}`)];
    },
    article: [
      ["Ideja", `<p>Umesto pitanja „koja reč može da se složi“ postavlja se pitanje „koja reč <b>mora</b> da bude tu“. Slovo koje ima samo jedna reč na to odgovara odmah, i to za sva njena pojavljivanja. Kad se ona skinu, pojavi se novo takvo slovo. Zašto se uvek pojavi, pokazano je na prvoj sceni.</p>`],
      ["Zašto je tačno", `<p>Pre svakog koraka u brojačima su tačno slova reči koje još nisu obrađene. Među njima slovo ${code("own")} ima samo jedna, i to jednom. Zato je broj tih slova jednak broju tih reči. Kad se skinu sa svim svojim slovima, tvrdnja važi i za sledeći korak.</p>`],
      ["Slovo mora da se javlja jednom u reči", `<p>Slovo ${code("v")} bi za sedmicu bilo jednako dobro kao ${code("s")}, kad se petica skloni. Ali ${code("e")} ne bi: ${code("seven")} ga ima dvaput, pa bi broj trebalo deliti. Isto važi za ${code("n")} u reči ${code("nine")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedno čitanje teksta, 40 oduzimanja, i ispis najviše n/3 cifara. <b>Memorija, O(1)</b>: 26 brojača, bez samog odgovora.</p>`],
      ["Detalji u Rustu", `<ul><li>Tabela ${code("STEPS")} je ${concept("const", "const")}, pa je deo programa i ništa se ne računa pri pokretanju.</li><li>Brojači su bez znaka. Kad bi tekst bio neispravan, oduzimanje bi u razvojnoj verziji prekinulo program, umesto da tiho vrati pogrešan odgovor.</li><li>${concept("resize", "resize")} dopisuje mnogo istih bajtova jednim pozivom, umesto cifru po cifru.</li></ul>`],
    ],
  };

  // ---------- 3. rešen sistem ----------
  const FORMULAS = [[0, "z", []], [2, "w", []], [4, "u", []], [6, "x", []], [8, "g", []], [3, "h", [8]], [5, "f", [4]], [7, "s", [6]], [1, "o", [0, 2, 4]], [9, "i", [5, 6, 8]]];
  const LINES = { 0: "times[0] = of(b'z');", 2: "times[2] = of(b'w');", 4: "times[4] = of(b'u');", 6: "times[6] = of(b'x');", 8: "times[8] = of(b'g');", 3: "times[3] = of(b'h') - times[8];", 5: "times[5] = of(b'f') - times[4];", 7: "times[7] = of(b's') - times[6];", 1: "times[1] = of(b'o') - times[0] - times[2] - times[4];", 9: "times[9] = of(b'i') - times[5] - times[6] - times[8];" };
  const system = {
    id: "resen_sistem", tab: "3. Rešen sistem", name: "Rešen sistem jednačina", file: "solved_system", best: true, technique: ["Counting", "Direct addressing"], title: "Deset formula, a reči nema ni u kodu", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Broj svakog slova je zbir brojeva cifara koje ga sadrže. To je sistem jednačina, i može da se reši unapred, na papiru. U kodu ostaju samo gotove formule nad deset brojača.",
    pro: "Najmanje posla posle brojanja, i najbrže za kratke tekstove", con: "Iz koda se ne vidi odakle formule, pa greška u jednoj lako prođe neopaženo",
    why: [["Zašto je izabrano", "Ista složenost kao skidanje, a bez četrdeset oduzimanja, što se vidi na kratkim tekstovima."], ["Ključ", "Slova koja nisu ključna ne moraju da se skidaju, jer ih niko više ne pita."]],
    frames({ s, digits }) {
      const f = [], many = Array(10).fill(null), counts = countOf(s);
      f.push({ many: [...many], counts, hl: ["counts[usize::from(letter - b'a')] += 1;"], say: "Slova se prebroje isto kao malopre. Ovoga puta se <b>brojači više ne menjaju</b>: sve se računa iz početnih vrednosti." });
      FORMULAS.forEach(([d, own, less], i) => {
        many[d] = counts[own] - less.reduce((t, k) => t + many[k], 0);
        const eq = `${[counts[own], ...less.map((k) => many[k])].join(" − ")}${less.length ? ` = ${many[d]}` : ""}`;
        f.push({ many: [...many], counts, at: d, own, less, eq, hl: [LINES[d]], say: !less.length ? (i === 0 ? `Jednačina za ${code("z")} ima jednu nepoznatu: broj slova z je broj nula. Dakle ${eq}.` : `Isto i za ${code(own)}: cifra ${d} se ${many[d] ? `javlja ${times(many[d])}` : "ne javlja"}.`) : `Slovo ${code(own)} imaju ${[d, ...less].map((k) => code(WORDS[k])).join(", ")}. ${less.length === 1 ? "Drugi broj je" : "Sva tri druga su"} već ${less.length === 1 ? "poznat" : "poznata"}, pa ostaje ${eq}.${i === 5 ? " Oduzima se samo od <b>ovog</b> slova; ostala slova reči se ne diraju." : ""}` });
      });
      f.push({ many: [...many], counts, done: true, answer: digits, hl: ["String::from_utf8(digits).unwrap()"], say: `Odgovor je <b>${digits}</b>. Iskorišćeno je deset brojača od ${LETTERS.length}. Slova ${["e", "n", "r", "t", "v"].map(code).join(", ")} nisu ni pogledana, jer ih ostala potpuno određuju.` });
      return f;
    },
    draw(f, { digits }) {
      const keys = STEPS.map(([, own]) => own);
      return [label("cl", 22, 30, "slova teksta, ne menjaju se"), ...counters(42, f.counts, (c) => (c === f.own ? "active" : !keys.includes(c) ? "ghost" : f.done ? "seen" : "idle")),
        label("rl", 22, 144, "koliko puta se javlja cifra"), ...results(156, f.many, (d) => (f.done ? (f.many[d] ? "found" : "seen") : d === f.at ? "active" : f.less?.includes(d) ? "compare" : "seen")),
        note(258, f.done ? `odgovor: ${digits}` : f.at == null ? "početak" : `broj cifre ${f.at}: ${f.eq}`)];
    },
    article: [
      ["Ideja", `<p>Neka je n<sub>d</sub> koliko puta se javlja cifra d. Tada je, na primer, broj slova h jednak n<sub>3</sub> + n<sub>8</sub>, a broj slova o jednak n<sub>0</sub> + n<sub>1</sub> + n<sub>2</sub> + n<sub>4</sub>. Petnaest slova daje petnaest jednačina sa deset nepoznatih. Deset od njih, pravim redom, ima po samo jednu novu nepoznatu.</p>`],
      ["Zašto je ovo isto što i skidanje", `<p>Kad skidanje stigne do trojke, od brojača h je već oduzet broj osmica. Formula ${code("h − n₈")} radi baš to, samo ne dira ostala slova reči ${code("eight")}. Redosled je isti, i iz istog razloga: svaka formula koristi samo ono što je izračunato iznad nje.</p>`],
      ["Zašto je tačno", `<p>Svako ključno slovo se u svakoj reči javlja najviše jednom. Zato je broj tog slova običan zbir, bez množenja. Kad se od njega oduzmu poznati sabirci, ostaje jedini nepoznat. Sistem je trouglast, pa uvek ima tačno jedno rešenje: to je i dokaz da odgovor nije mogao da bude drugačiji.</p>`],
      ["Zamka: jedno slovo previše", `<p>Lako je zaboraviti da ${code("i")} ima i ${code("six")}, ili da ${code("o")} ima i ${code("zero")}. Takva greška prolazi na primerima u kojima tih cifara nema. Zato testovi puštaju svake dve cifre zajedno i svih deset odjednom.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedno čitanje teksta i deset kratkih računa. <b>Memorija, O(1)</b>. Za dugačak tekst skoro sve vreme odlazi na brojanje, pa je razlika prema skidanju tada mala.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("of")} je mala funkcija bez imena koja samo gleda u brojače. Dok postoji, brojači ne mogu da se menjaju, a ovde i ne treba.</li><li><code>(b'0'..).zip(times)</code> spaja cifru sa njenim brojem; ${concept("zip", "zip")} staje kod kraćeg, dakle posle deset.</li><li>${concept("from-utf8", "String::from_utf8")} proverava bajtove i preuzima isti niz, bez kopiranja.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 423, title: "Reconstruct Original Digits from English", difficulty: "Srednje", url: "https://leetcode.com/problems/reconstruct-original-digits-from-english/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: zagonetka o slovima engleskih naziva cifara; formule važe samo za tih deset reči",
      summary: "Od izmešanih slova engleskih naziva cifara vrati te cifre, uređene rastuće.",
      topics: ["Math", "Strings"],
      techniques: ["Backtracking", "Counting", "Direct addressing"],
      structures: ["Array", "String", "Vec"],
      rust: ["any and all", "const", "resize", "String::from_utf8", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "slova", size: 34 }],
      presets: [
        { label: "Zamka: „one“ može, a nema ga", values: { s: "einogufnrheiowtt" } },
        { label: "LeetCode 1", values: { s: "owoztneoer" } },
        { label: "LeetCode 2", values: { s: "fviefuro" } },
        { label: "Ista cifra triput", values: { s: "ennennniinei" } },
        { label: "Samo neparne", values: { s: "eieeninsvnoreeetefhvn" } },
        { label: "Jedna cifra", values: { s: "xsi" } },
      ],
      parse(q) {
        const s = q.s.trim().toLowerCase();
        if (!s) throw new Error("slova: tekst ima bar tri slova.");
        const bad = [...s].find((c) => !LETTERS.includes(c));
        if (bad) throw new Error(`slova: „${bad}“ nema ni u jednom nazivu cifre.`);
        const digits = s.length > 60 ? null : solve(s);
        if (digits == null) throw new Error("slova: ovo ne može da se rastavi na cele nazive cifara, a zadatak garantuje da može.");
        if (digits.length > MAX_DIGITS) throw new Error(`slova: za prikaz je dozvoljeno najviše ${MAX_DIGITS} cifara.`);
        return { s, digits };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_DIGITS), kinds = 1 + Math.floor(rnd() * 10);
        const s = range(n).flatMap(() => [...WORDS[Math.floor(rnd() * kinds)]]);
        for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
        return { s: s.join(""), digits: solve(s.join("")) };
      },
      /** Nezavisno od računa: cifre su uređene, a njihove reči imaju baš ta slova. */
      valid: ({ s }, ans) => [...ans].sort().join("") === ans && [...ans].flatMap((d) => [...WORDS[d]]).sort().join("") === [...s].sort().join(""),
    },
    scenes: [task, search, unique, system],
    compare: {
      nLabel: "broj cifara u odgovoru",
      layouts: [["mixed", "slučajne cifre"], ["zeros", "samo nule"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst, sa izmešanim slovima. Cifra je u proseku četiri slova, pa je 25.000 cifara oko 100.000 slova. Vraćanje unazad za više od 20 slučajnih cifara nije mereno, a za 25.000 nula prepuni stack.",
      verdictTitle: "Izabrano: rešen sistem jednačina",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { backtracking: "vraćanje unazad", unique_letters: "skidanje po slovu" }, kinds = { mixed: "slučajne cifre", zeros: "samo nule" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.solved_system * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.solved_system)}`)));
        const a = at("mixed", 1), b = at("mixed", 10), c = at("mixed", 20), z = at("mixed", 25000);
        return `<p>O(n) vremena i 26 brojača. Za 25.000 slučajnih cifara, oko 100.000 slova, treba mu ${t(z.solved_system)}.</p>
        <ul><li><b>Zašto ne skidanje po slovu:</b> ista složenost i isti redosled. Za jednu cifru je ${x(a.unique_letters, a.solved_system)} puta sporije, za deset ${x(b.unique_letters, b.solved_system)} puta, a za 25.000 odnos je ${x(z.unique_letters, z.solved_system)}, jer tada skoro sve vreme odlazi na brojanje slova. Čitljivije je, i ko ga izabere ne greši.</li>
        <li><b>Zašto ne vraćanje unazad:</b> za deset slučajnih cifara traje ${t(b.backtracking)}, a za dvadeset ${t(c.backtracking)}, dakle ${x(c.backtracking, c.solved_system)} puta duže od izabranog.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije za više od 3 %."} Gubi u čitljivosti: formule važe samo za ovih deset reči, i iz njih se ne vidi zašto.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje pita", `
          <table><thead><tr><th>rešenje</th><th>pitanje</th><th>posle brojanja</th><th>za druge reči</th></tr></thead><tbody>
          <tr><td>vraćanje unazad</td><td>koja reč može da se složi</td><td>pretraga, raste sa brojem cifara</td><td>radi za svaki spisak</td></tr>
          <tr><td>skidanje po slovu</td><td>koja reč mora da bude tu</td><td>10 koraka, 40 oduzimanja</td><td>nova tabela, ako redosled postoji</td></tr>
          <tr><td>rešen sistem</td><td>koliko je n<sub>d</sub></td><td>10 formula, 9 oduzimanja</td><td>nove formule</td></tr></tbody></table>`],
        ["Kad reči nisu ovako zgodne", `
          <p>Redosled sa jedinstvenim slovima ne postoji za svaki spisak reči. Za srpske nazive bi se moralo proveriti ispočetka. Ako takvog slova nema, sistem jednačina može i dalje da ima jedno rešenje, ali se do njega dolazi opštim postupkom, Gausovom eliminacijom. Ako rešenja ima više, na primer kad su dve reči od istih slova, ostaje samo pretraga.</p>
          <p>Redosled može i da se <b>nađe programom</b>: dok ima neobrađenih reči, nađi slovo koje ima samo jedna od njih, i ukloni je. To je isto kao ${concept("topolosko-sortiranje", "topološko sortiranje")}: reč dolazi na red kad su sklonjene sve koje joj smetaju.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretraga koja prvo bira reč sa jedinstvenim slovom.</b> Čim se u vraćanje unazad doda to pravilo, nikad se ne pogreši, i postaje skidanje po slovu.</li>
          <li><b>Precrtavanje slova u samom tekstu.</b> Traženje svakog slova prolazi kroz tekst, pa je O(n²), a brojači rade isto bez toga.</li>
          <li><b>Opšta Gausova eliminacija</b> pri svakom pokretanju. Sistem je uvek isti, pa je dovoljno rešiti ga jednom, a rešenje su formule iz izabranog koda.</li></ul>`],
      ],
    },
  });
})();
