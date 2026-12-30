// Find the Difference: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 8;

  // ---------- račun ----------
  const times = (w, c) => [...w].filter((x) => x === c).length;
  const alphabet = (s, t) => [...new Set(s + t)].sort();
  /** Nezavisno od scena: jedino slovo kog u t ima više. */
  const extra = (s, t) => alphabet(s, t).find((c) => times(t, c) > times(s, c));
  const at = (c) => c.charCodeAt(0);
  const order = (w) => range(w.length).sort((a, b) => (w[a] < w[b] ? -1 : w[a] > w[b] ? 1 : a - b));
  const bits = (v) => range(8).map((k) => (v >> (7 - k)) & 1);

  // ---------- crtanje ----------
  const X0 = 150, STEP = 58, X = (i) => X0 + i * STEP, CW = 46, H = 42;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 });
  const cell = (key, i, y, c, state, o = {}) => mark.cell(key, X(i), y, CW, H, c, { state, ...o });
  const word = (key, w, y, look, sub) => [label("n" + key, 24, y + 27, w.length ? key : `${key}: prazan`), ...[...w].map((c, i) => cell(key + i, i, y, c, look(i), sub ? { sub: at(c) } : {}))];
  const verdict = (f, y) => (f.answer == null ? [] : [strong("v", y, `dodato: ${f.answer}`)]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koje slovo je dodato", height: 290,
    lead: "Tekst <code>t</code> je nastao od teksta <code>s</code>: slova su ispremeštana, i na slučajno mesto je dodato <b>još jedno</b>. Koje?",
    frames({ s, t }) {
      const f = [{ pairs: [], say: `${s ? `Tekst s je ${code(s)}` : "Tekst s je prazan"}, a t je ${code(t)}. U t je uvek tačno jedno slovo više.` }], pairs = [], used = new Set();
      for (const i of range(s.length)) {
        const j = range(t.length).find((k) => t[k] === s[i] && !used.has(k));
        used.add(j); pairs.push([i, j]);
        f.push({ pairs: [...pairs], at: i, say: i === 0 ? `Svako slovo iz s ima svog para u t. Za ${code(s[i])} je to mesto ${j}.` : `${code(s[i])} se upari sa mestom ${j}.` });
      }
      const left = range(t.length).find((k) => !used.has(k)), c = t[left];
      f.push({ pairs, left, answer: c, say: `Bez para je ostalo ${code(c)} na mestu ${left}, i to je dodato slovo. ${s.includes(c) ? `Slovo ${code(c)} je i pre postojalo u s, pa pitanje „kog slova iz t nema u s“ ovde ne bi dalo odgovor. Zato se i ne vraća mesto: ista slova se ne razlikuju.` : "Ono u s nije ni postojalo, i to je lakši slučaj."}` });
      return f;
    },
    draw(f, { s, t }) {
      const to = new Set(f.pairs.map((p) => p[1])), last = f.pairs.at(-1);
      return [...word("s", s, 35, (i) => (i === f.at ? "active" : i < f.pairs.length ? "seen" : "idle")), ...word("t", t, 165, (i) => (i === f.left ? "found" : f.at != null && i === last[1] ? "active" : to.has(i) ? "seen" : "idle")),
        ...f.pairs.map(([i, j]) => mark.link("l" + i, X(i) + CW / 2, 80, X(j) + CW / 2, 162, { state: i === f.at ? "active" : "seen" })), ...verdict(f, 255)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Neko je uzeo pločice sa slovima, ubacio još jednu i promešao. Treba reći koja je ubačena.</p>
        <pre>s = abcd,  t = abcde  ->  e
s = (prazan), t = y   ->  y</pre>`],
      ["Ključno zapažanje", `<p>Mešanje sakrije <b>mesto</b> dodatog slova, ali ne i razliku u sadržaju. Zato treba uzeti nešto što ne zavisi od redosleda: uređena slova, broj svakog slova, zbir ili XOR. Kad se to izračuna za oba teksta, razlika pokazuje na dodato slovo.</p>`],
      ["Veza sa brojem koji nedostaje", `<p>U zadatku ${problem("0268_missing_number", "Missing Number")} se zna šta je sve trebalo da bude u nizu, a jedan broj fali. Ovde se zna šta je bilo, a jedno slovo je viška. Račun je isti, samo se s gleda kao spisak onoga što se očekuje.</p>`],
      ["Ograničenja", `<ul><li>Tekst s ima od 0 do 1.000 slova. Sme da bude <b>prazan</b>.</li><li>Tekst t ima tačno jedno slovo više.</li><li>Sva slova su mala engleska.</li></ul>`],
      ["Gde su zamke", `
        <ul><li><b>Dodato je slovo koje već postoji.</b> Skup slova iz s i skup slova iz t su tada isti, pa razlika skupova ne vidi ništa.</li>
        <li><b>Dodato slovo je najveće.</b> Posle uređivanja stoji na kraju t, tamo gde s više nema sa čim da se poredi.</li>
        <li><b>Prazan s.</b> Odgovor je jedino slovo iz t, i nijedan prolaz kroz s ne sme da ga pretpostavi.</li></ul>`],
    ],
  };

  // ---------- 1. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "1. Sortiranje", name: "Sortiranje", file: "sorting", technique: ["Canonical form", "Sorting"], title: "Posle uređivanja odstupa na jednom mestu", height: 290,
    time: "O(n log n)", space: "O(1)",
    lead: "Uređeni tekstovi teku isto do dodatog slova. Tu se prvi put razlikuju, i slovo iz <code>t</code> na tom mestu je odgovor.",
    pro: "Radi za sve što ume da se uredi, i kad vrednosti nisu brojevi", con: "Uređuje oba teksta zbog jednog slova",
    why: [["Prednost", "Nema tabele ni računanja sa kodovima."], ["Mana", "Već od desetak slova je u merenju daleko najsporije."]],
    frames({ s, t }) {
      const a = order(s).map((i) => s[i]).join(""), b = order(t).map((i) => t[i]).join(""), miss = range(a.length).find((i) => a[i] !== b[i]), DIFF = "let differs = s.iter().zip(&t).position(|(a, b)| a != b);", f = [];
      f.push({ step: 0, hl: ["let (mut s, mut t) = (s.into_bytes(), t.into_bytes());"], say: "Tekstovi postaju nizovi bajtova, koji smeju da se menjaju u mestu." });
      if (s) f.push({ step: 1, hl: ["s.sort_unstable();"], say: `Tekst s po abecedi: ${code(a)}.` });
      f.push({ step: 2, hl: ["t.sort_unstable();"], say: `Tekst t po abecedi: ${code(b)}.` });
      range(miss ?? a.length).forEach((i) => f.push({ step: 3, i, hl: [DIFF], say: i === 0 ? `Porede se slova na istom mestu. Na mestu 0 je u oba ${code(a[0])}.` : `Mesto ${i}: ${code(a[i])} i ${code(b[i])}, isto.` }));
      if (miss != null) f.push({ step: 3, i: miss, miss, hl: [DIFF], say: `Mesto ${miss}: ${code(a[miss])} prema ${code(b[miss])}. Prva razlika. Od dodatog slova nadalje je sve u t pomereno za jedno mesto.` });
      const k = miss ?? a.length;
      f.push({ step: 4, k, answer: b[k], hl: ["char::from(t[differs.unwrap_or(s.len())])"], say: miss != null ? `Dodato je slovo iz t na tom mestu, ${code(b[k])}.` : `${s ? "Razlike nije bilo, pa je dodato slovo najveće i" : "Tekst s je prazan, nema šta da se poredi. Odgovor"} stoji na mestu ${k}, iza kraja teksta s: ${code(b[k])}.` });
      return f;
    },
    draw(f, { s, t }) {
      const line = (key, w, y, turn) => { const done = f.step >= turn; return [label("n" + key, 24, y + 27, !w ? `${key}: prazan` : done ? `${key}, uređeno` : key), ...(done ? order(w) : range(w.length)).map((j, k) => cell(key + j, k, y, w[j], f.step === 4 ? (key === "t" && k === f.k ? "found" : k < f.k ? "seen" : "idle") : f.step === 3 ? (k === f.miss ? "compare" : k === f.i ? "active" : k < f.i ? "seen" : "idle") : f.step === turn ? "active" : "idle"))]; };
      return [...line("s", s, 45, 1), ...line("t", t, 135, 2), ...verdict(f, 245)];
    },
    article: [
      ["Ideja", `<p>Dva teksta sa istim slovima posle uređivanja su ista (${concept("kanonski-oblik", "kanonski oblik")}). Ovde t ima jedno slovo više, pa su ista samo do njega.</p>`],
      ["Zašto prva razlika pokazuje dodato slovo", `<p>Sva slova manja od dodatog stoje u oba teksta na istim mestima. Prvo mesto koje se razlikuje je zato ono na kom je u t dodato slovo, a u s već sledeće, veće. Kad je dodato slovo jednako nekom postojećem, razlika se pojavi iza cele grupe istih slova, i odgovor je opet to slovo.</p>`],
      ["Kad razlike nema", `<p>Ako je dodato najveće slovo, svih n poređenja prođe. Tada je odgovor poslednje slovo iz t, na mestu <code>s.len()</code>. Taj slučaj pokriva i prazan s.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b> za uređivanje i O(n) za poređenje. <b>Memorija, O(1)</b>: uređuje se u mestu, a tekstovi su već vlasništvo funkcije.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("zip", "zip")} staje kad se kraći potroši, dakle posle n parova. Poslednje slovo iz t zato nikad nije u paru.</li><li>${concept("position", "position")} vraća <code>Option&lt;usize&gt;</code>, a <code>unwrap_or(s.len())</code> pretvori „nema razlike“ u mesto iza kraja.</li></ul>`],
    ],
  };

  // ---------- 2. brojači ----------
  const counts = {
    id: "brojaci", tab: "2. Brojači", name: "Brojači slova", file: "letter_counts", technique: ["Counting", "Direct addressing"], title: "Prvi tekst puni, drugi prazni", height: 310,
    time: "O(n)", space: "O(1)",
    lead: "Za svako od 26 slova se pamti koliko ga je u <code>s</code>. Slova iz <code>t</code> ih troše, a prvo koje zatekne nulu je dodato.",
    pro: "Radi i kad je dodato više slova, uz malu izmenu, i jasno kaže zašto", con: "Za svako slovo čita i menja tabelu, pa se posao ne deli na više bajtova odjednom",
    why: [["Prednost", "Ume da stane pre kraja, i ne zavisi od toga da je dodato baš jedno."], ["Mana", "Sporije od zbira i XOR-a na svakoj merenoj dužini."]],
    frames({ s, t }) {
      const f = [], left = new Map(), snap = () => new Map(left);
      f.push({ left: snap(), hl: ["let mut left = [0_u32; 26];"], say: "Tabela od 26 nula. Crtaju se samo slova koja se ovde javljaju." });
      for (const i of range(s.length)) { const c = s[i], v = (left.get(c) ?? 0) + 1; left.set(c, v); f.push({ left: snap(), si: i, key: c, hl: ["left[usize::from(letter - b'a')] += 1;"], say: i === 0 ? `Prvi tekst puni tabelu: ${code(c)} ima ${v}.` : `${code(c)}: ${v}.` }); }
      for (const j of range(t.length)) {
        const c = t[j], had = left.get(c) ?? 0;
        if (!had) {
          f.push({ left: snap(), si: s.length, ti: j, key: c, bad: true, hl: ["if *count == 0 {"], say: `${code(c)} zatiče nulu. ${s.includes(c) ? `Sva slova ${code(c)} iz s su već potrošena, pa je ovo jedno previše.` : "Tog slova u s nije ni bilo."}` });
          f.push({ left: snap(), si: s.length, ti: j, key: c, answer: c, hl: ["return char::from(letter);"], say: `Odgovor je ${code(c)}. ${j < t.length - 1 ? "Ostatak teksta t se ne čita." : "Bilo je baš na kraju."}` });
          return f;
        }
        left.set(c, had - 1);
        f.push({ left: snap(), si: s.length, ti: j, key: c, hl: ["*count -= 1;"], say: j === 0 ? `Drugi tekst troši: ${code(c)} je bilo ${had}, ostaje ${had - 1}.` : `${code(c)}: ostaje ${had - 1}.` });
      }
      return f;
    },
    draw(f, { s, t }) {
      const look = (p) => (i) => (p == null ? "idle" : i === p ? (f.answer ? "found" : f.bad ? "compare" : "active") : i < p ? "seen" : "idle"), abc = alphabet(s, t);
      return [...word("s", s, 25, look(f.si)), ...word("t", t, 95, look(f.ti)), label("tn", 24, 218, "left"),
        ...abc.flatMap((c, k) => [label("h" + c, X(k) + 23, 186, c, { anchor: "middle" }), mark.cell("c" + c, X(k), 195, CW, 36, f.left.get(c) ?? 0, { size: 16, state: c === f.key ? (f.answer ? "found" : f.bad ? "compare" : "active") : "idle" })]), ...verdict(f, 280)];
    },
    article: [
      ["Ideja", `<p>Isti postupak kao kod ${problem("0242_valid_anagram", "anagrama")}: jedan tekst dodaje, drugi oduzima. Ovde se unapred zna da će tačno jedno slovo biti suvišno, pa se traži koje.</p>`],
      ["Zašto se nula sigurno pojavi", `<p>Tekst t ima jedno slovo više nego što je u tabelu upisano. Ne mogu sva da se potroše iz nje, pa bar jedno mora da zatekne nulu. Zato petlja uvek vrati odgovor, a <code>unreachable!</code> na kraju stoji samo zbog prevodioca.</p>`],
      ["Kad je dodato slovo jedno od postojećih", `<p>U t tada ima, na primer, dva ${code("o")}, a u tabeli je jedno. Prvo prođe, drugo zatekne nulu. Koje je „pravo“ dodato, ne može da se zna, i nije važno: vraća se slovo, a ne mesto.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: ceo s, i t do suvišnog slova. <b>Memorija, O(1)</b>: 26 brojača.</p>`],
      ["Kada je ovo bolji izbor od XOR-a", `<p>Čim pretpostavka „tačno jedno slovo viška“ nije sigurna. Zbir i XOR tada vrate nešto što liči na odgovor, a brojači ili nađu svako suvišno slovo, ili pokažu da ga nema.</p>`],
      ["Detalji u Rustu", `<ul><li><code>unreachable!</code> prekida program uz poruku ako se ipak stigne dovde, na primer kad su tekstovi greškom iste dužine. To je bolje nego vratiti izmišljeno slovo.</li><li>${concept("char-from", "char::from")} pravi <code>char</code> od bajta. Za ASCII slova je to isto slovo.</li></ul>`],
    ],
  };

  // ---------- 3. zbirovi ----------
  const sums = {
    id: "zbir", tab: "3. Razlika zbirova", name: "Razlika zbirova", file: "sums", title: "Slovo je i broj, pa može da se sabere", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Svako slovo ima svoj kod, od 97 za <code>a</code> do 122 za <code>z</code>. Zbir kodova ne zavisi od redosleda, pa je razlika dva zbira tačno kod dodatog slova.",
    pro: "Bez tabele i bez grananja, a račun je svima poznat", con: "Zbir mora da stane u tip, i radi samo kad je dodato tačno jedno slovo",
    why: [["Prednost", "Isti trik kao kod broja koji nedostaje, i lako se proveri na papiru."], ["Mana", "Svaki bajt se prvo proširi na četiri, pa u jednom koraku procesor obradi manje slova nego kod XOR-a."]],
    frames({ s, t }) {
      const SUM = "let sum = |word: &str| word.bytes().map(u32::from).sum::<u32>();", LAST = "char::from((sum(&t) - sum(&s)) as u8)", f = []; let a = 0, b = 0;
      f.push({ a, b, hl: [SUM], say: "Ispod svakog slova je njegov kod. Pravilo za zbir je isto za oba teksta, pa se piše jednom." });
      for (const j of range(t.length)) { b += at(t[j]); f.push({ a, b, ti: j, hl: [LAST], say: j === 0 ? `Prvo tekst t: ${code(t[0])} ima kod ${at(t[0])}.` : `Plus ${at(t[j])} je ${b}.` }); }
      for (const i of range(s.length)) { a += at(s[i]); f.push({ a, b, ti: t.length, si: i, hl: [LAST], say: i === 0 ? `Zatim tekst s: ${code(s[0])} je ${at(s[0])}.` : `Plus ${at(s[i])} je ${a}.` }); }
      const c = extra(s, t);
      f.push({ a, b, ti: t.length, si: s.length, answer: c, hl: [LAST], say: `Razlika je ${b} − ${a} = ${b - a}, a to je kod slova ${code(c)}. Sva ostala slova su i u jednom i u drugom zbiru, pa su se poništila.` });
      return f;
    },
    draw(f, { s, t }) {
      const look = (p) => (i) => (p == null ? "idle" : i === p ? "active" : i < p ? "seen" : "idle");
      return [...word("t", t, 25, look(f.ti), true), ...word("s", s, 115, look(f.si), true), label("sums", W / 2, 215, `zbir t = ${f.b}      zbir s = ${f.a}`, { anchor: "middle", size: 16 }), ...(f.answer ? [strong("v", 260, `${f.b} − ${f.a} = ${f.b - f.a}, dodato: ${f.answer}`)] : [])];
    },
    article: [
      ["Ideja", `<p>Sabiranje ne mari za redosled. Zato mešanje ne menja zbir, a dodavanje slova ga poveća tačno za kod tog slova.</p>`],
      ["Zašto je tačno", `<p>Zbir za t je zbir za s plus kod dodatog slova. Kad se prvi oduzme, ostane kod. Kodovi su različiti za različita slova, pa kod jednoznačno određuje slovo. Slovo koje već postoji nije poseban slučaj: njegov kod se u t samo sabere jednom više.</p>`],
      ["Prelivanje", `<p>Najveći zbir je 1.001 · 122 = 122.122. To staje u <code>u32</code>, a ne bi stalo u <code>u16</code>. Zanimljivo je da bi i prelivanje bilo bezopasno: razlika se računa po istom ostatku, pa zbir u <b>jednom bajtu</b>, uz <code>wrapping_add</code> i <code>wrapping_sub</code>, daje isti kod. Vidi ${concept("wrapping-add", "wrapping_add")}.</p>`],
      ["Kad pogreši", `<p>Kad su dodata dva slova, razlika je zbir njihovih kodova. Dodati ${code("a")} i ${code("d")} daju isto što i ${code("b")} i ${code("c")}, pa se više ne zna koja su.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, jedno sabiranje po slovu, bez grananja. <b>Memorija, O(1)</b>: dva broja.</p>`],
      ["Detalji u Rustu", `<ul><li><code>map(u32::from)</code> proširi bajt pre sabiranja. Bez toga bi zbir bio tipa <code>u8</code> i u razvojnoj verziji bi prekinuo program već kod trećeg slova.</li><li><code>as u8</code> skraćuje broj. Ovde je bezbedno, jer je razlika kod jednog slova. Vidi i ${concept("sum-i-product", "sum")}.</li></ul>`],
    ],
  };

  // ---------- 4. XOR ----------
  const BS = 40, BX = 250;
  const bitRow = (key, y, v, look) => bits(v).map((b, k) => mark.cell(key + k, BX + k * (BS + 4), y, BS, 32, b, { size: 16, state: look(k, b) }));
  const xor = {
    id: "xor", tab: "4. XOR", name: "XOR svih slova", file: "xor", best: true, technique: ["XOR"], title: "Slovo koje ima para samo nestane", height: 370,
    time: "O(n)", space: "O(1)",
    lead: "Oba teksta se čitaju kao jedan niz. Svako slovo iz <code>s</code> ima para u <code>t</code>, a XOR od dva ista slova je nula. Ostaje samo ono bez para.",
    pro: "Jedan bajt memorije, bez tabele, grananja i brige o prelivanju", con: "Kad pretpostavka o jednom dodatom slovu ne važi, vrati besmislicu bez upozorenja",
    why: [["Zašto je izabrano", "Linearno, i u merenju najbrže od četiri na dužim tekstovima, a na kratkim izjednačeno ili bolje."], ["Ključ", "Rezultat nikad ne poraste preko jednog bajta, pa procesor može da obradi mnogo slova odjednom."]],
    frames({ s, t }) {
      const FOLD = ".fold(0, |acc, letter| acc ^ letter);", f = [], all = [...s, ...t]; let acc = 0, paired = false;
      f.push({ acc, prev: 0, hl: [FOLD], say: `Zbirni bajt ${code("acc")} kreće od nule, jer XOR sa nulom ne menja ništa.` });
      all.forEach((c, i) => {
        const prev = acc; acc ^= at(c);
        const inS = i < s.length, open = times(all.slice(0, i).join(""), c) % 2 === 1;
        const say = i === 0 ? `Prvo slovo je ${code(c)}, kod ${at(c)}. ${code("acc")} je bio nula, pa sada ima iste bitove kao ono.`
          : open && !paired ? (paired = true, `${code(c)} se javlja drugi put, i obrne <b>iste</b> bitove kao prvi. Njegov uticaj je nestao, ma šta bilo između.`)
          : open ? `${code(c)} se poništi sa ranijim.`
          : i === s.length ? `Sada tekst t. ${code(c)} je prvo iz njega.`
          : i === 1 && inS ? `${code(c)} obrne bitove u kojima ima jedinicu. ${code("acc")} više ne liči ni na jedno slovo, i to je u redu.`
          : `${code(c)} obrne svoje bitove.`;
        f.push({ acc, prev, c, i, hl: [inS ? "        .bytes()" : ".chain(t.bytes())"], say });
      });
      f.push({ acc, prev: acc, i: all.length, answer: String.fromCharCode(acc), hl: ["char::from(extra)"], say: `Ostalo je ${acc}, a to je kod slova ${code(String.fromCharCode(acc))}. ${s.includes(String.fromCharCode(acc)) ? "To slovo se u oba teksta zajedno javlja neparan broj puta, pa ga jedan primerak preživi, iako je postojalo i u s." : "Samo ono nije imalo para."}` });
      return f;
    },
    draw(f, { s, t }) {
      const look = (off) => (i) => (f.i == null ? "idle" : i + off === f.i ? "active" : i + off < f.i ? "seen" : "idle"), moved = (k) => bits(f.prev)[k] !== bits(f.acc)[k];
      return [...word("s", s, 20, look(0)), ...word("t", t, 85, look(s.length)),
        label("lx", 234, 180, f.c ? `${f.c} = ${at(f.c)}` : "slovo", { anchor: "end" }), ...bitRow("x", 158, f.c ? at(f.c) : 0, (k, b) => (f.c ? (b ? "active" : "idle") : "ghost")),
        label("la", 234, 230, `acc = ${f.acc}`, { anchor: "end" }), ...bitRow("a", 208, f.acc, (k, b) => (f.answer ? (b ? "found" : "idle") : moved(k) ? "compare" : b ? "seen" : "idle")),
        label("lg", W / 2, 275, "uokvireno crvenim: bit koji se upravo obrnuo", { anchor: "middle" }), ...verdict(f, 330)];
    },
    article: [
      ["Ideja", `<p>${concept("xor", "XOR")} poredi bitove: rezultat je 1 gde se razlikuju. Iz toga sledi <code>x ^ x = 0</code> i <code>x ^ 0 = x</code>, a redosled nije važan. Zato slova iz oba teksta mogu u mislima da se poređaju tako da parovi stoje zajedno, i svaki par nestane.</p>`],
      ["Zašto je tačno i kad je dodato postojeće slovo", `<p>Slovo koje se u s javlja k puta, u t se javlja takođe k puta, dakle ukupno 2k, što je paran broj. Dodato slovo ima 2k + 1. Paran broj istih se poništi, a neparan ostavi jedan. Zato je svejedno da li je k nula ili pet.</p>`],
      ["Veza sa zadatkom 136", `<p>Kad se s i t nadovežu, dobija se niz u kom je sve u parovima osim jednog. To je ${problem("0136_single_number", "Single Number")}, a razlika je samo u tome što se ovde neko slovo javlja i četiri ili šest puta. XOR traži samo parnost, pa ne smeta.</p>`],
      ["Zašto ne može da se prelije", `<p>XOR nema prenos u viši bit. Rezultat bajtova je uvek bajt, ma koliko slova bilo. Kod zbira o tome mora da se misli.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: ukupno 2n + 1 slovo, po jedna operacija. <b>Memorija, O(1)</b>: jedan bajt.</p>`],
      ["Kad ne radi", `<ul><li>Dodata su <b>dva</b> slova: ostane njihov XOR, koji nije nijedno od njih. Dva ista dodata slova nestanu potpuno.</li><li>Jedno je dodato, a drugo izbačeno: opet ostane mešavina.</li></ul><p>U tim slučajevima uzmi <a href="#brojaci">brojače</a>.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("chain", "chain")} nadoveže dva iteratora bez pravljenja novog teksta.</li><li>${concept("fold", "fold")} je petlja sa jednom promenljivom koja putuje kroz nju.</li><li>Tip nule se zaključi iz slova: <code>acc</code> je <code>u8</code>, jer je i <code>letter</code> takav.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 389, title: "Find the Difference", difficulty: "Lako", url: "https://leetcode.com/problems/find-the-difference/",
    meta: {
      date: "2026-12-30",
      card: "uparivanje-po-kljucu",
      summary: "Ispremeštanom tekstu je dodato jedno slovo; nađi koje.",
      topics: ["Bit manipulation", "Hash table", "Sorting", "Strings"],
      techniques: ["Canonical form", "Counting", "Direct addressing", "Sorting", "XOR"],
      structures: ["Array", "String", "Vec"],
      rust: ["chain", "char::from", "fold", "position", "sum and product", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 12 }, { id: "t", label: "t", size: 13 }],
      presets: [
        { label: "Dodato postojeće slovo", values: { s: "sova", t: "vosao" } },
        { label: "Dodato novo slovo", values: { s: "more", t: "remzo" } },
        { label: "Isto slovo više puta", values: { s: "banana", t: "nabaana" } },
        { label: "Dodato najveće slovo", values: { s: "lak", t: "kalz" } },
        { label: "LeetCode 1", values: { s: "abcd", t: "abcde" } },
        { label: "LeetCode 2: prazan s", values: { s: "", t: "y" } },
      ],
      parse(q) {
        const s = q.s.trim(), t = q.t.trim();
        for (const [name, w] of [["s", s], ["t", t]]) if (!/^[a-z]*$/.test(w)) throw new Error(`${name}: dozvoljena su samo mala engleska slova.`);
        if (s.length > MAX_N) throw new Error(`s: za prikaz staje najviše ${MAX_N} slova.`);
        if (t.length !== s.length + 1) throw new Error("t mora da ima tačno jedno slovo više od s.");
        if (alphabet(s, t).some((c) => times(t, c) < times(s, c))) throw new Error("t mora da sadrži sva slova iz s, i još jedno.");
        return { s, t };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), abc = 1 + pick(26), any = () => String.fromCharCode(97 + pick(abc)), s = range(pick(MAX_N + 1)).map(any), t = [...s, any()];
        for (let i = t.length - 1; i > 0; i--) { const j = pick(i + 1); [t[i], t[j]] = [t[j], t[i]]; }
        return { s: s.join(""), t: t.join("") };
      },
      valid: ({ s, t }, ans) => ans === extra(s, t),
    },
    scenes: [task, sorting, counts, sums, xor],
    compare: {
      nLabel: "dužina teksta s",
      layouts: [["old", "dodato postojeće slovo"], ["new", "novo slovo, na početku"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije tekstove, a njihovo oslobađanje nije u merenju. Kod prvog rasporeda je dodato slovo na slučajnom mestu, a kod drugog je prvo u t i u s ga nema.",
      verdictTitle: "Izabrano: XOR svih slova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const o = at("old", 1000), w = at("new", 1000), k = at("old", 10), names = { sorting: "sortiranje", letter_counts: "brojači", sums: "razlika zbirova" }, kinds = { old: "postojeće slovo", new: "novo slovo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((s) => q[s] < q.xor * 0.9).map((s) => `<li>${kinds[l]}, n = ${num(q.n)}: ${names[s]}, ${t(q[s])} prema ${t(q.xor)}</li>`)));
        return `<p>Za 1.000 slova treba mu ${t(o.xor)}, uz jedan bajt memorije.</p>
        <ul><li><b>Zašto ne razlika zbirova:</b> ista ideja i ista složenost, ali ${t(o.sums)} za 1.000 slova, ${x(o.sums, o.xor)} puta duže. Za 10 slova je ${t(k.sums)} prema ${t(k.xor)}, i tu je svejedno koje se uzme.</li>
        <li><b>Zašto ne brojači:</b> ${t(o.letter_counts)}, ${x(o.letter_counts, o.xor)} puta duže. Ni kad je dodato slovo prvo u t ne stignu: ${t(w.letter_counts)} prema ${t(w.xor)}, jer ceo s mora prvo da se prebroji.</li>
        <li><b>Zašto ne sortiranje:</b> ${t(o.sorting)}, ${x(o.sorting, o.xor)} puta duže.</li>
        <li><b>Dve varijante koje nisu na stranici:</b> zbir u jednom bajtu ${t(o.byte_sums)}, a XOR oba teksta u istoj petlji ${t(o.xor_loop)}, prema ${t(o.xor)}.</li>
        <li><b>Gde izabrano gubi</b> preko 10 % od ostalih rešenja sa stranice:${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim ulazima nigde."}</li></ul>`;
      },
      article: [
        ["Šta svako rešenje zadrži od teksta", `
          <table><thead><tr><th>rešenje</th><th>od teksta ostane</th><th>dva slova viška</th></tr></thead><tbody>
          <tr><td>sortiranje</td><td>sva slova, uređena</td><td>nađe ih, uz malu izmenu</td></tr>
          <tr><td>brojači</td><td>26 brojeva</td><td>nađe ih, uz malu izmenu</td></tr>
          <tr><td>zbir</td><td>jedan broj</td><td>samo njihov zbir</td></tr>
          <tr><td>XOR</td><td>jedan bajt</td><td>samo njihov XOR</td></tr></tbody></table>
          <p>Što se manje zadrži, to je brže, ali i pretpostavka mora da bude jača. Zbir i XOR smeju da se koriste samo zato što zadatak <b>garantuje</b> tačno jedno dodato slovo.</p>`],
        ["Isto pitanje u programu", `
          <p>„Koja stavka je u drugom spisku viška?“ se pita kad se porede izvod i knjiženja, ili uvoz i izvor. Tu niko ne garantuje da je razlika tačno jedna, pa su pravi izbor brojači, sa ${concept("hashmap", "mapom")} umesto niza. Skup nije dovoljan iz istog razloga kao ovde: uplata proknjižena dvaput već postoji u prvom spisku.</p>`],
        ["Zbir ili XOR", `
          <p>Oba počivaju na tome da se jednake stvari ponište. XOR ne može da se prelije i ne traži širi tip. Zbir je lakše objasniti, i radi i kad se ne traži slovo, nego <b>za koliko</b> se spiskovi razlikuju, na primer iznos koji nedostaje u kasi.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Precrtavanje.</b> Za svako slovo iz t potraži ga u s i izbaci. Kvadratno, a ništa novo ne pokazuje; animirano je u zadatku ${problem("0242_valid_anagram", "Valid Anagram")}.</li>
          <li><b>Zbir u jednom bajtu, sa prelivanjem.</b> Brz koliko i XOR, ali traži objašnjenje zašto prelivanje ne smeta. XOR to pitanje nema.</li>
          <li><b>XOR u jednoj petlji</b> preko oba teksta. U merenju je brži za najviše nekoliko nanosekundi, a poslednje slovo iz t mora posebno da se izdvoji.</li>
          <li><b>Heš mapa.</b> Potrebna tek kad vrednosti nisu mala slova.</li></ul>`],
      ],
    },
  });
})();
