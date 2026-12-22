// Length of Last Word: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 25, STEP = 27, ROW = 70;
  const left = (i, n) => (W - (n * STEP - 2)) / 2 + i * STEP;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const blanks = (n) => `${n} ${plural(n, "razmak", "razmaka", "razmaka")}`;

  // ---------- zajedničko ----------
  /** Nezavisno od scena: mesta svih reči. */
  const wordsOf = (s) => [...s.matchAll(/[^ ]+/g)].map((m) => ({ a: m.index, b: m.index + m[0].length, text: m[0] }));
  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Znak po polje; razmak se vidi kao ␣. Redni broj stoji ispod svakog petog. */
  const row = (s, state) => [...s].map((c, i) => mark.cell("c" + i, left(i, s.length), ROW, S, 36, c === " " ? "␣" : c, { size: 17, sub: i % 5 ? "" : i, state: state(i) }));
  const range = (a, b, n, state) => mark.link("range", left(a, n), 136, left(b - 1, n) + S, 136, { state });
  const at = (key, i, n, state = "active") => mark.pointer(key, left(i, n) + S / 2, 144, key, { state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 200,
    lead: "Dat je tekst od reči i razmaka. Vrati koliko slova ima poslednja reč. Iza nje može da bude još razmaka.",
    frames({ s }) {
      const w = wordsOf(s), last = w.at(-1), f = [], tail = s.length - last.b;
      f.push({ say: `Tekst ima ${s.length} ${plural(s.length, "znak", "znaka", "znakova")}. Razmak je na slici prikazan znakom ␣, da bi se video.` });
      if (w.length > 1) f.push({ words: true, say: `Reč je niz slova bez razmaka unutra. Ovde ih je ${w.length}. Između dve reči sme da bude i više razmaka.` });
      if (tail) f.push({ tail: last.b, say: `Zamka: tekst se ne završava slovom, nego ${tail === 1 ? "razmakom" : `sa ${blanks(tail)}`}. Ko traži deo iza poslednjeg razmaka, dobije prazan tekst i dužinu 0.` });
      f.push({ done: true, answer: last.b - last.a, text: `„${last.text}“  →  ${last.b - last.a}`, say: `Poslednja reč je ${code(last.text)}, i ima ${letters(last.b - last.a)}. Vraća se samo dužina.` });
      return f;
    },
    draw(f, { s }) {
      const w = wordsOf(s), last = w.at(-1), n = s.length;
      return [counter(f.done ? `odgovor: ${f.answer}` : `znakova: ${n}`), ...row(s, (i) => (f.done ? (i >= last.a && i < last.b ? "found" : "dim") : f.words ? (s[i] === " " ? "ghost" : "active") : f.tail != null ? (i >= f.tail ? "compare" : "idle") : s[i] === " " ? "ghost" : "idle")), ...(f.done ? [range(last.a, last.b, n, "found")] : []), ...formula(178, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Nađi poslednju reč u tekstu i prebroj joj slova. Sama reč se ne vraća, ni njeno mesto.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tekst ima od 1 do 10.000 znakova</b>, i to samo engleska slova i razmake. Zato je svaki znak jedan bajt, i dužina u bajtovima je dužina u slovima.</li>
        <li><b>Postoji bar jedna reč.</b> Slučaj bez reči ne mora da se obrađuje posebno, ali je dobro znati šta bi rešenje tada vratilo.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Razmaci na kraju.</b> To je cela težina ovog zadatka.</li>
        <li><b>Više razmaka između reči.</b> Podela na svakom razmaku daje i prazne „reči“.</li>
        <li><b>Samo jedna reč, bez razmaka.</b> Ko traži poslednji razmak, mora da zna šta radi kad ga nema.</li></ul>`],
      ["Šta ovde uopšte može da se uporedi", `
        <p>Zadatak je lak, i svako rešenje je tačno. Razlika je u količini posla: da li se čita ceo tekst ili samo njegov kraj, i da li se usput nešto pravi.</p>`],
    ],
  };

  // ---------- 1. sve reči ----------
  const all = {
    id: "sve_reci", tab: "1. Sve reči", name: "Sve reči", file: "all_words", title: "Napravi spisak reči i uzmi poslednju", height: 230,
    time: "O(n)", space: "O(n)",
    lead: "Tekst se podeli na reči, a one se skupe u vektor. Poslednji element vektora je tražena reč.",
    pro: "Dva reda koda, a razmake rešava biblioteka", con: "Pravi spisak svih reči da bi iskoristio samo jednu",
    why: [["Prednost", "Vidi se šta radi, bez ijednog indeksa."], ["Mana", "Čita ceo tekst i zauzima memoriju, iako je odgovor na kraju."]],
    frames({ s }) {
      const w = wordsOf(s), f = [], n = s.length;
      f.push({ k: 0, hl: ["let words: Vec<&str> = s.split_whitespace().collect();"], say: `${code("split_whitespace")} ide sleva, preskače razmake i daje reč po reč. ${code("collect")} ih stavlja u vektor.` });
      w.forEach((x, i) => f.push({ k: i + 1, now: x, hl: ["let words: Vec<&str> = s.split_whitespace().collect();"], say: `Reč ${code(x.text)}, na mestima ${x.a} do ${x.b - 1}. ${i === 0 ? "U vektor ide samo pogled na taj deo teksta: gde počinje i koliko je dug. Slova se ne kopiraju." : x.a - w[i - 1].b > 1 ? `Pre nje su ${blanks(x.a - w[i - 1].b)}, a računaju se kao jedan razdvajač.` : "I ona ide na kraj vektora."}` }));
      const last = w.at(-1);
      f.push({ k: w.length, now: last, done: true, answer: last.b - last.a, hl: ["words.last().map_or(0, |word| word.len() as i32)"], say: `${n > last.b ? `Razmaci na kraju ne prave praznu reč. ` : ""}Poslednji element je ${code(last.text)}, pa je odgovor ${last.b - last.a}. ${w.length > 1 ? `Ostalih ${w.length - 1} u vektoru nije bilo potrebno.` : ""}` });
      return f;
    },
    draw(f, { s }) {
      const w = wordsOf(s), n = s.length, m = [counter(f.done ? `odgovor: ${f.answer}` : `reči: ${f.k}`)];
      m.push(...row(s, (i) => (f.now && i >= f.now.a && i < f.now.b ? (f.done ? "found" : "active") : f.done ? "dim" : f.now && i < f.now.a ? "seen" : s[i] === " " ? "ghost" : "idle")), label("lw", 152, "words"));
      let x = 24; w.slice(0, f.k).forEach((q, i) => { const width = Math.max(40, q.text.length * 11 + 18); m.push(mark.cell("w" + i, x, 164, width, 36, q.text, { size: 16, state: i === f.k - 1 ? (f.done ? "found" : "active") : "seen" })); x += width + 8; });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Većina jezika ima gotovu podelu teksta na reči. Kad su reči u spisku, poslednja se samo pročita.</p>`],
      ["Zašto split_whitespace, a ne split", `
        <p><code>split(' ')</code> seče na <b>svakom</b> razmaku, pa dva razmaka zaredom daju praznu reč između, a razmak na kraju praznu reč na kraju. Za tekst <code>"ab  "</code> bi poslednji deo bio prazan.</p>
        <p><a href="../../concepts/split-whitespace.html"><code>split_whitespace</code></a> uzastopne razmake računa kao jedan, i one na krajevima izostavlja. Prazne reči zato ne postoje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak se pregleda, i za svaku reč se upiše po jedan zapis u vektor.</p>
        <p><b>Memorija, O(n).</b> Zapis je 16 bajtova, adresa i dužina, a reč može da bude i jedno slovo. Spisak tada zauzme više mesta nego sam tekst.</p>`],
      ["Spisak nije neophodan", `
        <p>Umesto <code>collect</code> pa <code>last</code>, moglo bi da se pozove <code>s.split_whitespace().last()</code>, ili <code>next_back()</code>. Iterator ume da krene i od kraja, pa pročita samo poslednju reč. To je već ideja iz trećeg rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>Vec&lt;&amp;str&gt;</code> je vektor pogleda u tekst <code>s</code>. Dok postoji, tekst ne sme da se menja ni oslobodi, i to proverava prevodilac.</li>
        <li><code>last()</code> vraća <code>Option</code>, jer vektor može da bude prazan. <code>map_or(0, …)</code> za taj slučaj daje nulu.</li></ul>`],
    ],
  };

  // ---------- 2. sleva ----------
  const forward = {
    id: "sleva", tab: "2. Prolaz sleva", name: "Prolaz sleva", file: "forward_count", title: "Broj slova reči koja se upravo čita", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Čita se znak po znak. Brojač raste na slovu, a na razmaku se vraća na nulu. Posebno se pamti dužina poslednje viđene reči.",
    pro: "Radi i kad tekst stiže deo po deo, pa se ne može krenuti od kraja", con: "Uvek pročita ceo tekst",
    why: [["Prednost", "Jedino rešenje kome nije potreban ceo tekst odjednom."], ["Zamka", "Na razmaku se sme poništiti samo brojač, a ne i rezultat."]],
    frames({ s }) {
      const f = [], n = s.length; let current = 0, length = 0, told = 0, told2 = 0;
      f.push({ current, length, hl: ["let (mut current, mut length) = (0, 0)"], say: `Dva broja: ${code("current")} je dužina reči u kojoj smo, a ${code("length")} dužina poslednje viđene.` });
      [...s].forEach((c, i) => {
        if (c === " ") { const was = current; current = 0; f.push({ i, current, length, hl: ["current = 0;"], say: was ? `Razmak, pa je reč gotova. ${code("current")} se vraća na nulu, a ${code("length")} ostaje ${length}.${told++ ? "" : " Ne zna se da li iza razmaka ima još reči, pa se rezultat ne sme obrisati."}` : length ? "Još jedan razmak. Ništa se ne menja." : "Razmak na početku. Nema reči koja bi se završila." }); }
        else { current++; length = current; f.push({ i, current, length, hl: ["length = current;"], say: current === 1 ? `Slovo ${code(c)} posle ${i ? "razmaka" : "početka"}: nova reč, i oba broja su 1.${told2++ ? "" : " Dužina prethodne reči više nije važna."}` : `Slovo ${code(c)}. Reč za sada ima ${letters(current)}.` }); }
      });
      f.push({ i: n, current, length, done: true, answer: length, hl: ["for letter in s.bytes() {"], say: `Tekst je pročitan do kraja, svih ${n} ${plural(n, "znak", "znaka", "znakova")}. Poslednja viđena reč ima ${letters(length)}, i to je odgovor.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, w = wordsOf(s).at(-1), m = [counter(f.done ? `odgovor: ${f.answer}` : `pročitano: ${f.i == null ? 0 : f.i + 1}`)];
      m.push(...row(s, (i) => (f.done ? (i >= w.a && i < w.b ? "found" : "dim") : i === f.i ? (s[i] === " " ? "compare" : "active") : f.i != null && i < f.i ? (f.current && i > f.i - f.current ? "found" : "dim") : s[i] === " " ? "ghost" : "idle")));
      [["current", f.current, "active"], ["length", f.length, "found"]].forEach(([t, v, st], k) => m.push(mark.text("t" + k, W / 2 - 150 + k * 170, 189, t, { cls: "label", size: 15 }), mark.cell("v" + k, W / 2 - 84 + k * 170, 164, 50, 40, v, { size: 20, state: st })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prolazi se jednom sleva. U svakom trenutku se zna dužina reči koja se čita. Kad se tekst završi, poslednja viđena dužina je odgovor.</p>`],
      ["Zašto dva broja", `
        <p>Sa jednim brojačem koji se na razmaku vraća na nulu, tekst sa razmakom na kraju bi dao 0. Sa drugim brojem se pamti šta je bilo pre toga. On se menja samo na slovu, pa razmaci na kraju na njega ne utiču.</p>
        <p>Druga mogućnost je da se brojač poništi tek na <b>prvom slovu</b> nove reči. Tada je jedan broj dovoljan, ali treba pamtiti da li je prethodni znak bio razmak.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak tačno jednom, bez obzira na to gde je poslednja reč.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Kada je ovo pravo rešenje", `
        <p>Kad se tekst ne može čitati od kraja: stiže preko mreže, iz komande, ili iz fajla koji se čita deo po deo. Dva broja se tada samo prenesu iz jednog dela u sledeći.</p>`],
      ["Detalji u Rustu", `
        <p><code>bytes()</code> daje bajt po bajt, i poredi se sa <code>b' '</code>, dakle kodom razmaka. Za tekst sa našim slovima bi trebalo <code>chars()</code>, jer slova kao što je ž zauzimaju dva bajta.</p>`],
    ],
  };

  // ---------- 3. od kraja ----------
  const backward = {
    id: "od_kraja", tab: "3. Od kraja", name: "Od kraja", file: "backward_count", title: "Preskoči razmake, pa broj slova", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Poslednja reč je na kraju, pa se odatle i čita. Prvo se preskoče razmaci, a zatim se broje slova do sledećeg razmaka. Sve levo od njega se ne čita.",
    pro: "Na običnom tekstu pročita samo nekoliko znakova, ma koliko bio dug", con: "Ide bajt po bajt, pa je na vrlo dugoj reči sporije od ugrađene pretrage",
    why: [["Prednost", "Nema indeksa, pa nema ni greške za jedan."], ["Mana", "Reč od hiljadu slova čita u hiljadu koraka."]],
    frames({ s }) {
      const f = [], n = s.length, w = wordsOf(s).at(-1);
      f.push({ i: n, count: 0, hl: [".rev()"], say: `${code("rev")} okreće redosled: prvi će biti pročitan znak na mestu ${n - 1}.` });
      for (let i = n - 1; i >= w.b; i--) f.push({ i, count: 0, skip: true, hl: [".skip_while(|&letter| letter == b' ')"], say: i === n - 1 ? `Na kraju je razmak. ${code("skip_while")} izbacuje razmake dok traju, i oni se ne broje.` : "Još jedan razmak, i on se preskače." });
      for (let i = w.b - 1; i >= w.a; i--) { const c = w.b - i; f.push({ i, count: c, hl: [".take_while(|&letter| letter != b' ')"], say: c === 1 ? `Prvo slovo zdesna je ${code(s[i])}. Od sada ${code("skip_while")} više ništa ne preskače, a ${code("take_while")} propušta znakove dok su slova.` : `Slovo ${code(s[i])}, ukupno ${letters(c)}.` }); }
      const c = w.b - w.a, read = n - w.a + (w.a ? 1 : 0);
      f.push({ i: w.a - 1, count: c, done: true, answer: c, hl: [".count();"], say: `${w.a ? `Na mestu ${w.a - 1} je razmak, i ${code("take_while")} tu staje.` : "Stiglo se do početka teksta, pa je cela reč prebrojana."} Odgovor je ${c}. Pročitano je ${read} od ${n} ${plural(n, "znaka", "znaka", "znakova")}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, w = wordsOf(s).at(-1), m = [counter(f.done ? `odgovor: ${f.answer}` : `slova: ${f.count}`)];
      m.push(...row(s, (i) => (i >= w.a && i < w.b && i >= f.i ? (i === f.i ? "active" : "found") : i === f.i ? "compare" : i > f.i ? "dim" : s[i] === " " ? "ghost" : "idle")));
      if (f.i >= 0 && f.i < n) m.push(at(f.done ? "stani" : f.skip ? "preskoči" : "broj", f.i, n, f.done || f.skip ? "compare" : "active"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pitanje je o kraju teksta, pa nema razloga da se čita početak. Čitanje zdesna prolazi kroz dve faze: razmaci iza reči, pa sama reč. Prvi razmak posle toga je kraj posla.</p>`],
      ["Zašto skip_while ne preskače i kasnije razmake", `
        <p><code>skip_while</code> pita samo dok uslov važi. Kad jednom naiđe na slovo, propušta sve što dolazi, i više ne pita. <a href="../../concepts/take-while.html"><code>take_while</code></a> radi obrnuto: propušta dok uslov važi, a na prvom neuspehu zauvek staje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u najgorem slučaju,</b> kad je ceo tekst jedna reč, ili kad je pun razmaka na kraju. Tačnije je reći O(razmaci na kraju + dužina poslednje reči). Za običan tekst je to desetak koraka, bez obzira na njegovu dužinu.</p>
        <p><b>Memorija, O(1).</b> Iteratori ništa ne skupljaju. Svaki znak prođe kroz ceo lanac pre nego što se zatraži sledeći.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>bytes().rev()</code> radi u stalnom vremenu, jer se bajtu pristupa pravo po mestu. I <code>chars()</code> ume unazad, ali pritom mora da traži gde znak počinje.</li>
        <li>Funkcija u <code>skip_while</code> i <code>take_while</code> dobija referencu na element. Zapis <code>|&amp;letter|</code> je odmah raspakuje.</li>
        <li><code>count()</code> vraća <code>usize</code>, a traži se <code>i32</code>. Tekst ima najviše 10.000 znakova, pa je <code>as i32</code> bezbedno.</li></ul>`],
    ],
  };

  // ---------- 4. odseci i nađi ----------
  const cut = {
    id: "odseci", tab: "4. Odseci i nađi", name: "Odseci i nađi", file: "cut_and_find", best: true, technique: ["Grouping consecutive runs"], title: "Bez razmaka na kraju, gde je poslednji razmak?", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Prvo se tekst skrati za razmake na kraju. Tada se završava slovom, pa poslednja reč počinje odmah iza poslednjeg preostalog razmaka.",
    pro: "Ugrađena pretraga gleda više bajtova odjednom, pa ni duga reč nije skupa", con: "Na sasvim kratkoj reči je nekoliko nanosekundi sporije od prostog brojanja",
    why: [["Zašto je izabrano", "Čita samo kraj teksta, i ima najkraći najgori slučaj u merenju."], ["Zamka", "Kad razmaka nema, ceo tekst je jedna reč."]],
    frames({ s }) {
      const f = [], n = s.length, w = wordsOf(s).at(-1), tail = n - w.b;
      f.push({ end: n, hl: ["pub fn length_of_last_word(s: String) -> i32 {"], say: `Tekst ima ${n} ${plural(n, "znak", "znaka", "znakova")}. Kad bi se odmah tražio poslednji razmak, ${tail ? `našao bi se onaj na mestu ${n - 1}, iza svih reči` : "ovde bi to i uspelo, ali ne bi kad bi iza reči bilo razmaka"}.` });
      f.push({ end: w.b, cut: true, hl: ["let text = s.trim_ascii_end();"], say: tail ? `${code("trim_ascii_end")} odseca ${blanks(tail)} sa kraja. Tekst se ne menja i ne kopira: ${code("text")} je pogled na prvih ${w.b} ${plural(w.b, "znak", "znaka", "znakova")}.` : `Na kraju nema razmaka, pa ${code("trim_ascii_end")} vraća pogled na ceo tekst.` });
      f.push({ end: w.b, space: w.a - 1, hl: ["let start = text.rfind(' ').map_or(0, |space| space + 1);"], say: w.a ? `${code("rfind")} traži zdesna i nalazi razmak na mestu ${w.a - 1}. Reč počinje odmah iza njega, na mestu ${w.a}.` : `${code("rfind")} ne nalazi nijedan razmak i vraća ${code("None")}. Tada ${code("map_or")} daje 0: cela preostala reč počinje na početku teksta.` });
      f.push({ end: w.b, space: w.a - 1, start: w.a, done: true, answer: w.b - w.a, text: `${w.b} − ${w.a} = ${w.b - w.a}`, hl: ["(text.len() - start) as i32"], say: `Reč ide od mesta ${w.a} do kraja skraćenog teksta. Njena dužina je razlika, ${w.b} − ${w.a} = ${w.b - w.a}. Slova se nisu ni brojala.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.done ? `odgovor: ${f.answer}` : f.cut || f.space != null ? `text: ${f.end} ${plural(f.end, "znak", "znaka", "znakova")}` : `s: ${n} ${plural(n, "znak", "znaka", "znakova")}`)];
      m.push(...row(s, (i) => (i >= f.end ? (f.cut ? "compare" : "dim") : f.start != null && i >= f.start ? "found" : f.space != null && i === f.space ? "compare" : f.space != null && i < f.space ? "dim" : f.cut || f.space != null ? "active" : s[i] === " " ? "ghost" : "idle")));
      if (f.start != null) m.push(range(f.start, f.end, n, "found"));
      else if (f.cut) m.push(range(0, f.end, n, "active"));
      else if (f.space >= 0) m.push(at("space", f.space, n, "compare"));
      return [...m, ...formula(200, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Jedina neprijatnost u zadatku su razmaci na kraju. Kad se oni prvo uklone, ostaje lako pitanje: gde je poslednji razmak? Dužina reči je tada razlika dva mesta.</p>
        <pre>"   fly me   to   the moon  "
"   fly me   to   the moon"        posle odsecanja, 25 znakova
                     ^ razmak na mestu 20, reč počinje na 21
25 − 21 = 4</pre>`],
      ["Zašto je brže od brojanja", `
        <p>Brojanje pita za svaki bajt: da li je razmak? <code>rfind</code> za običan jednobajtni znak koristi ugrađenu pretragu koja odjednom ispituje po 16 bajtova. Na reči od nekoliko slova to ne znači ništa, a priprema košta koju nanosekundu. Na dugačkoj reči je razlika višestruka.</p>
        <p>Odsecanje razmaka i dalje ide bajt po bajt, pa mnogo razmaka na kraju košta približno isto kao kod prethodnog rešenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u najgorem slučaju,</b> kad je ceo tekst jedna reč ili je pun razmaka na kraju. Na običnom tekstu se pročita samo kraj.</p>
        <p><b>Memorija, O(1).</b> <code>text</code> je pogled na isti tekst, dakle adresa i dužina.</p>`],
      ["Zamke", `
        <ul><li><b>Razmaka nema.</b> <code>rfind</code> vraća <code>None</code>. Ko bi ovde pozvao <code>unwrap</code>, prekinuo bi program za tekst od jedne reči.</li>
        <li><b>Plus jedan.</b> Reč počinje <b>iza</b> razmaka.</li>
        <li><b>Dužina skraćenog teksta</b>, a ne početnog. Zato se oduzima od <code>text.len()</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/trim.html"><code>trim_ascii_end</code></a> gleda samo ASCII razmake i radi na bajtovima. Poznatiji <code>trim_end</code> prepoznaje i sve ostale vrste razmaka iz Unicode-a, pa mora da čita znak po znak.</li>
        <li><code>map_or(0, |space| space + 1)</code> pokriva oba slučaja u jednom izrazu: nulu kad razmaka nema, a mesto iza njega kad ga ima.</li>
        <li>Da se traži sama reč, bilo bi dovoljno <code>&amp;text[start..]</code>.</li></ul>`],
    ],
  };

  LC.start({
    number: 58, title: "Length of Last Word", difficulty: "Lako", url: "https://leetcode.com/problems/length-of-last-word/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: jedan red sa split_whitespace",
      summary: "Koliko slova ima poslednja reč u tekstu?",
      topics: ["Strings"],
      techniques: ["Grouping consecutive runs"],
      structures: ["String", "Vec"],
      rust: ["split_whitespace", "trim", "str::find", "rev", "take_while", "as_bytes"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 28 }],
      presets: [
        { label: "LeetCode 2: razmaci na kraju", values: { s: "   fly me   to   the moon  " } },
        { label: "LeetCode 1", values: { s: "Hello World" } },
        { label: "LeetCode 3", values: { s: "luffy is still joyboy" } },
        { label: "Samo jedna reč", values: { s: "knjiga" } },
        { label: "Jedna reč, pa razmaci", values: { s: "more     " } },
        { label: "Poslednja reč od jednog slova", values: { s: "plan a " } },
      ],
      parse(v) {
        const s = v.s.replace(/^"(.*)"$/, "$1");
        if (s.length > 27) throw new Error("s: za prikaz tekst sme da ima najviše 27 znakova.");
        if (!/^[A-Za-z ]*$/.test(s)) throw new Error("s: dozvoljena su samo engleska slova i razmaci.");
        if (!/[A-Za-z]/.test(s)) throw new Error("s: treba bar jedna reč.");
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), n = 1 + r(27), gap = 1 + r(4);
        let s = Array.from({ length: n }, () => (r(5) < gap ? " " : "abcdefgh"[r(8)])).join("");
        if (!s.trim()) s = "a" + s.slice(1);
        return { s };
      },
      valid: ({ s }, ans) => ans === s.trim().split(/ +/).at(-1).length,
    },
    scenes: [task, all, forward, backward, cut],
    compare: {
      nLabel: "broj znakova",
      layouts: [["text", "običan tekst"], ["one", "ceo tekst je jedna reč"], ["spaces", "pola teksta su razmaci na kraju"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. Pravljenje ulaza i oslobađanje memorije se ne mere: na kratkom tekstu traju duže od samog rešenja.",
      verdictTitle: "Izabrano: odseci i nađi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), v = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1000 ? `${v(ns)} ns` : `${v(ns / 1000)} µs`);
        const x = at("text", 10000), s = at("text", 100), o = at("one", 10000), p = at("spaces", 10000), worst = (f) => Math.max(...Object.values(bench).flat().map((r) => r[f]));
        return `<p>Čita samo kraj teksta, i ni u najgorem merenom slučaju ne traje duže od ${t(worst("cut_and_find"))}. Za tekst od 100 znakova traje ${t(s.cut_and_find)}.</p>
        <ul><li><b>Zašto ne od kraja, slovo po slovo:</b> na običnom tekstu je ${s.backward_count < s.cut_and_find ? "čak malo brže" : "praktično isto"}, ${t(s.backward_count)} prema ${t(s.cut_and_find)} za 100 znakova. Ali reč od 10.000 slova broji ${t(o.backward_count)}, a izabrano rešenje je nađe za ${t(o.cut_and_find)}, ${v(o.backward_count / o.cut_and_find)} puta brže.</li>
        <li><b>Zašto ne prolaz sleva:</b> uvek pročita sve. Za običan tekst od 10.000 znakova traje ${t(x.forward_count)}, prema ${t(x.cut_and_find)}.</li>
        <li><b>Zašto ne sve reči:</b> uz čitanje celog teksta pravi i spisak reči. Za isti tekst traje ${t(x.all_words)}, ${v(x.all_words / x.cut_and_find)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> od brojanja od kraja, za nekoliko nanosekundi kad je poslednja reč kratka, i ${v((p.cut_and_find / p.backward_count - 1) * 100)} % kad je pola teksta od 10.000 znakova razmak na kraju: ${t(p.cut_and_find)} prema ${t(p.backward_count)}.</li></ul>`;
      },
      article: [
        ["Sva su O(n), a razlika je ogromna", `
          <p>Složenost opisuje najgori slučaj, a on je za sva četiri rešenja isti: tekst koji je cela jedna reč mora da se pređe. Na običnom tekstu se razdvajaju na dve grupe. Dva rešenja čitaju sve, a dva samo poslednju reč.</p>
          <p>Prebaci raspored na „običan tekst“ i uporedi nagib linija. Rešenja koja kreću od kraja rade isto toliko koraka za sto i za deset hiljada znakova.</p>`],
        ["Zašto i njihova linija na kraju raste", `
          <p>Broj koraka je isti, ali mnogo dugačkih tekstova ne staje u najbrži deo keša. Kraj svakog sledećeg teksta mora da se dovuče iz sporije memorije. Raste dakle cena prvog čitanja, a ne broj koraka.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Treba dužina ili sama reč, a tekst je u memoriji:</b> odseci i nađi, ili još kraće <code>s.split_whitespace().next_back()</code>.</li>
          <li><b>Tekst stiže deo po deo:</b> prolaz sleva.</li>
          <li><b>Trebaju i druge reči:</b> spisak.</li>
          <li><b>Tekst sa našim slovima:</b> podela na reči radi ispravno, ali dužinu broj sa <code>word.chars().count()</code>, jer <code>len()</code> vraća bajtove.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poslednja reč iz iteratora,</b> <code>s.trim_end().rsplit(' ').next()</code> ili <code>s.split_whitespace().next_back()</code>. Ista ideja kao izabrano rešenje, uz nešto više pripreme.</li>
          <li><b>Petlja sa indeksom od kraja.</b> Isto što i „od kraja“, samo sa ručnim pomeranjem mesta i proverom da ne ode ispod nule.</li>
          <li><b>Regularni izraz.</b> Traži dodatnu biblioteku, a za ovako prosto pitanje nema nikakve prednosti.</li></ul>`],
      ],
    },
  });
})();
