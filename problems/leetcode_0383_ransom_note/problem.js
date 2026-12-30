// Ransom Note: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_NOTE = 8, MAX_SOURCE = 10;

  // ---------- račun ----------
  const times = (w, c) => [...w].filter((x) => x === c).length;
  /** Nezavisno od scena: svako slovo azbuke prebrojano u oba teksta. */
  const possible = (note, source) => [..."abcdefghijklmnopqrstuvwxyz"].every((c) => times(note, c) <= times(source, c));
  const alphabet = (note, source) => [...new Set(note + source)].sort();
  /** Redni brojevi slova, uređeni po slovu. */
  const order = (w) => range(w.length).sort((a, b) => (w[a] < w[b] ? -1 : w[a] > w[b] ? 1 : a - b));

  // ---------- crtanje ----------
  const X0 = 150, STEP = 56, X = (i) => X0 + i * STEP, CW = 46, H = 42;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  const cell = (key, i, y, c, state) => mark.cell(key, X(i), y, CW, H, c, { state });
  /** Tekst sa imenom levo; `look(i)` daje stanje slova. */
  const word = (key, name, w, y, look) => [label("n" + key, 24, y + 27, name), ...[...w].map((c, i) => cell(key + i, i, y, c, look(i)))];
  const verdict = (f, y = 275) => (f.answer == null ? [] : [mark.text("v", W / 2, y, f.answer ? "može da se sastavi" : "ne može da se sastavi", { anchor: "middle", cls: "strong", size: 18 })]);
  /** Tabela brojača, po jedno polje za svako slovo koje se igde javlja. */
  const table = (name, abc, count, y, look) => [label("tn", 24, y + 23, name), ...abc.flatMap((c, k) => [label("h" + c, 118 + k * 35, y - 9, c, { anchor: "middle" }), mark.cell("c" + c, 102 + k * 35, y, 32, 34, count.get(c) ?? 0, { size: 16, state: look(c) })])];

  const LEN = "if ransom_note.len() > magazine.len() {";
  /** Poruka duža od izvora: sva rešenja stanu na prvom redu. */
  const tooLong = ({ note, source }) => (note.length <= source.length ? null : [
    { short: true, hl: [LEN], say: `Prvo se porede dužine: poruka ima ${letters(note.length)}, a izvor ${source.length}.` },
    { short: true, answer: false, hl: [LEN], say: `Svako slovo izvora sme da posluži jednom, pa od ${source.length} ne može da nastane ${note.length}. Odgovor je <b>false</b>, i nijedno slovo nije pročitano.` },
  ]);
  const drawLong = (f, { note, source }) => {
    const look = () => (f.answer === false ? "compare" : "idle");
    return [...word("p", "poruka", note, 50, look), ...word("i", "izvor", source, 140, look), middle("len", 225, `dužine: ${note.length} i ${source.length}`), ...verdict(f)];
  };
  const scene = (o) => ({ ...o, frames: (e) => tooLong(e) ?? o.frames(e), draw: (f, e) => (f.short ? drawLong(f, e) : o.draw(f, e)) });

  // ---------- 0. zadatak ----------
  const task = scene({
    id: "zadatak", tab: "Zadatak", title: "Isecanje slova iz novina", height: 295,
    lead: "Poruka treba da se sastavi od slova isečenih iz drugog teksta, izvora. Svako slovo izvora može da se iseče <b>samo jednom</b>. Da li ih ima dovoljno?",
    frames({ note, source }) {
      const f = [{ pairs: [], say: `Poruka ${code(note)} ima ${letters(note.length)}, a izvor ${code(source)} ${source.length}. Svako slovo poruke traži svoje slovo u izvoru.` }], pairs = [], used = new Set();
      for (const i of range(note.length)) {
        const c = note[i], j = range(source.length).find((k) => source[k] === c && !used.has(k));
        if (j == null) {
          const have = times(source, c);
          f.push({ pairs: [...pairs], lost: i, answer: false, say: `Slova ${code(c)} više nema. ${have ? `Izvor ga ima ${have} ${plural(have, "put", "puta", "puta")}, a poruci treba ${times(note, c)}. Nije dovoljno da slovo postoji, treba ga <b>dovoljno puta</b>.` : "U izvoru se ne javlja nijednom."} Odgovor je <b>false</b>.` });
          return f;
        }
        used.add(j); pairs.push([i, j]);
        f.push({ pairs: [...pairs], at: i, say: i === 0 ? `Za ${code(c)} se uzima prvo slobodno ${code(c)} iz izvora, na mestu ${j}. To slovo je sada isečeno.` : note.slice(0, i).includes(c) ? `Opet ${code(c)}. Ranije je već isečeno, pa mora drugo, sa mesta ${j}.` : `Slovo ${code(c)} je na mestu ${j}.` });
      }
      const rest = source.length - note.length;
      f.push({ pairs, answer: true, say: `Svako slovo poruke je našlo svoje. ${rest ? `Neiskorišćeno u izvoru: ${letters(rest)}, i to ne smeta.` : "Izvor je potrošen do poslednjeg slova."} Odgovor je <b>true</b>.` });
      return f;
    },
    draw(f, { note, source }) {
      const from = new Set(f.pairs.map((p) => p[0])), to = new Set(f.pairs.map((p) => p[1])), last = f.pairs.at(-1);
      return [...word("p", "poruka", note, 45, (i) => (i === f.lost ? "compare" : i === f.at ? "active" : from.has(i) ? "seen" : "idle")),
        ...word("i", "izvor", source, 185, (i) => (f.at != null && i === last[1] ? "active" : to.has(i) ? "seen" : "idle")),
        ...f.pairs.map(([i, j]) => mark.link("l" + i, X(i) + CW / 2, 45 + H + 3, X(j) + CW / 2, 182, { state: f.answer ? "found" : i === f.at ? "active" : "seen" })), ...verdict(f)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli makaze, novine i poruku koju treba zalepiti slovo po slovo. Odgovor je ${code("true")} ako novine imaju dovoljno svakog slova. Raspored slova u novinama nije važan, jer se svako iseče posebno.</p>
        <pre>poruka = a,   izvor = b    ->  false
poruka = aa,  izvor = ab   ->  false
poruka = aa,  izvor = aab  ->  true</pre>`],
      ["Ključno zapažanje", `
        <p>Slova se međusobno ne ometaju: isečeno ${code("a")} ne utiče na to koliko ima ${code("b")}. Zato se pitanje raspada na 26 malih, po jedno za svako slovo: <b>da li ga izvor ima bar onoliko puta koliko ga traži poruka?</b> Odgovor je „da“ kad je „da“ za svih 26.</p>`],
      ["Razlika prema anagramima", `
        <p>U zadatku ${problem("0242_valid_anagram", "Valid Anagram")} brojevi moraju da budu <b>jednaki</b>. Ovde je dovoljno <b>najmanje toliko</b>, i višak u izvoru ne smeta. Zbog toga odgovor zavisi od toga ko je poruka, a ko izvor: ${code("a")} može od ${code("ab")}, a ${code("ab")} od ${code("a")} ne može.</p>`],
      ["Ograničenja", `
        <ul><li>Oba teksta imaju od 1 do 100.000 slova.</li>
        <li>Slova su mala engleska, dakle samo 26 različitih.</li>
        <li>Poruka sme da bude duža od izvora. Tada je odgovor odmah ${code("false")}.</li></ul>`],
      ["Gde su zamke", `
        <ul><li><b>Provera da li slovo postoji.</b> Za ${code("baba")} i ${code("tabla")} postoje i ${code("a")} i ${code("b")}, ali ${code("b")} ima samo jedno.</li>
        <li><b>Zamenjeni tekstovi.</b> Kad se greškom broji u pogrešnom smeru, primeri sa jednakim dužinama i dalje prođu.</li>
        <li><b>Slova ponestane tek na kraju.</b> Prvih 99.999 slova poruke može da bude u redu, a poslednje ne.</li></ul>`],
    ],
  });

  // ---------- 1. precrtavanje ----------
  const cross = scene({
    id: "precrtavanje", tab: "1. Precrtavanje", name: "Precrtavanje", file: "cross_out", technique: ["Brute force"], title: "Nađi slovo u izvoru i izbaci ga", height: 295,
    time: "O(m · n)", space: "O(m)",
    lead: "Radi se baš ono što piše u zadatku: za svako slovo poruke traži se isto takvo među preostalim slovima izvora, pa se izbaci.",
    pro: "Stane čim nekog slova nema, a izvor pre toga ne mora ni da se prebroji", con: "Kad su tražena slova duboko u izvoru, svako traženje prolazi isti put iznova",
    why: [["Prednost", "Kad poruka već na početku traži slovo kog nema, dovoljan je jedan prolaz kroz izvor."], ["Mana", "Za 100.000 slova može da izvede preko dve milijarde poređenja."]],
    frames({ note, source }) {
      const FIND = "match rest.iter().position(|&other| other == letter) {", OUT = "Some(i) => rest.swap_remove(i),", f = [], rest = range(source.length);
      let steps = 0, moved = false, plain = false;
      f.push({ rest: [...rest], steps, hl: ["let mut rest = magazine.into_bytes();"], say: `Poruka nije duža od izvora, pa vredi tražiti. Izvor postaje spisak preostalih slova, ${code("rest")}, iz kog se izbacuje.` });
      for (const i of range(note.length)) {
        const c = note[i], k = rest.findIndex((j) => source[j] === c);
        if (k < 0) {
          steps += rest.length;
          f.push({ rest: [...rest], at: i, miss: true, steps, answer: false, hl: ["None => return false,"], say: `Pregledana su sva preostala slova (${rest.length}), i nijedno nije ${code(c)}.${source.includes(c) ? " Izvor ga jeste imao, ali je već potrošeno." : ""} Odgovor je <b>false</b>, a ostatak poruke nije ni pogledan.` });
          return f;
        }
        steps += k + 1;
        f.push({ rest: [...rest], at: i, hit: k, steps, hl: [FIND], say: i === 0 ? `Slovo ${code(c)} se traži od početka spiska. Nađeno je na mestu ${k}, posle ${k + 1} poređenja.` : `Slovo ${code(c)}: mesto ${k} u spisku.` });
        const last = rest.pop(), swapped = k < rest.length;
        if (swapped) rest[k] = last;
        const first = swapped ? !moved : !plain;
        if (swapped) moved = true; else plain = true;
        f.push({ rest: [...rest], at: i, steps, hl: [OUT], say: swapped ? (first ? `Izbacuje se, a u rupu dolazi <b>poslednje</b> slovo spiska, ${code(source[last])}. Ostala se ne pomeraju. Red se pokvari, ali on ne utiče na odgovor.` : `Izbačeno; rupu popunjava ${code(source[last])} sa kraja.`) : first ? "Bilo je poslednje u spisku, pa samo nestane." : "Izbačeno sa kraja." });
      }
      f.push({ rest: [...rest], steps, answer: true, hl: ["pub fn can_construct"], say: `Svako slovo poruke je nađeno. ${rest.length ? `Spisak nije prazan (${letters(rest.length)}), i to je u redu.` : "Spisak je prazan."} Odgovor je <b>true</b>, posle ${steps} poređenja.` });
      return f;
    },
    draw(f, { note, source }) {
      return [...word("p", "poruka", note, 40, (i) => (f.answer ? "found" : i === f.at ? (f.miss ? "compare" : "active") : f.at != null && i < f.at ? "seen" : "idle")),
        label("nr", 24, 157, f.rest.length ? "rest" : "rest: prazan"), ...f.rest.map((j, k) => cell("r" + j, k, 130, source[j], f.miss ? "compare" : f.hit == null ? "idle" : k === f.hit ? "found" : k < f.hit ? "compare" : "idle")),
        middle("c", 215, `poređenja slova: ${f.steps}`), ...verdict(f)];
    },
    article: [
      ["Ideja", `<p>${concept("gruba-sila", "Gruba sila")} koja prati makaze: uzmi slovo iz poruke, nađi ga u novinama, iseci. Ako ga nema, gotovo je.</p>`],
      ["Zašto mora da se izbaci", `<p>Bez izbacivanja bi poruka ${code("aa")} mogla od izvora ${code("ab")}: oba puta bi se našlo isto ${code("a")}. Izbacivanjem svako slovo izvora posluži najviše jednom, a to je jedino pravilo zadatka.</p>`],
      ["Zašto je tačno", `<p>Svejedno je koje od više istih slova se uzme, jer su zamenljiva. Zato pohlepno „prvo na koje naiđeš“ ne može da pokvari kasniji izbor. Ako se neko slovo ne nađe, svi njegovi primerci su već potrošeni na ista takva slova poruke, pa ih je zaista premalo.</p>`],
      ["Složenost", `
        <p>Neka je m dužina izvora, a n dužina poruke. <b>Vreme, O(m · n)</b> u najgorem slučaju: izvor počinje sa 50.000 slova ${code("b")}, iza njih je 50.000 slova ${code("a")}, a cela poruka je od ${code("a")}. Svako traženje prvo preskoči sva ${code("b")}, i to je 2,5 milijardi poređenja.</p>
        <p>Na slučajnim tekstovima je mnogo bolje: sa 26 slova se traženo obično nađe među prvih nekoliko desetina. <b>Memorija, O(m)</b>: izvor, koji je funkcija dobila u vlasništvo i troši ga u mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("swap-remove", "swap_remove")} izbacuje u O(1), jer u rupu stavi poslednji član. ${concept("vec-remove", "remove")} bi pomerao sve iza nje.</li>
        <li>${concept("position", "position")} staje na prvom pogotku i vraća <code>Option</code>, pa <code>match</code> mora da obradi i slučaj kad slova nema.</li>
        <li><code>into_bytes</code> pretvara <code>String</code> u <code>Vec&lt;u8&gt;</code> bez prepisivanja.</li></ul>`],
    ],
  });

  // ---------- 2. sortiranje ----------
  const sorting = scene({
    id: "sortiranje", tab: "2. Sortiranje", name: "Sortiranje", file: "sorting", technique: ["Sorting", "Two pointers"], title: "Uredi oba teksta, pa ih čitaj uporedo", height: 295,
    time: "O((m + n) log(m + n))", space: "O(1)",
    lead: "Kad su oba teksta po abecedi, traženje više ne počinje iz početka: ono što je u izvoru jednom preskočeno ne treba ni jednom kasnijem slovu poruke.",
    pro: "Radi za sve što ume da se uredi, bez tabele i bez dodatne memorije", con: "Uređuje se ceo izvor, i kad je poruka od tri slova",
    why: [["Prednost", "Posle uređivanja je dovoljan jedan prolaz, sa dva pokazivača."], ["Mana", "Uređivanje je skuplje od svega što se posle njega radi."]],
    frames({ note, source }) {
      const TAKE = "if source.get(next) != Some(&letter) {", a = order(note), b = order(source), f = [];
      f.push({ step: 0, hl: ["let mut note = ransom_note.into_bytes();", "let mut source = magazine.into_bytes();"], say: "Oba teksta su predata funkciji, pa sme da ih menja. Pretvaraju se u nizove bajtova, jer slova u tekstu ne mogu direktno da se premeštaju." });
      f.push({ step: 1, hl: ["note.sort_unstable();"], say: `Poruka po abecedi: ${code(a.map((i) => note[i]).join(""))}.` });
      f.push({ step: 2, hl: ["source.sort_unstable();"], say: `Izvor po abecedi: ${code(b.map((i) => source[i]).join(""))}. Ista slova su sada jedno do drugog.` });
      let next = 0, skippedOnce = false, tookOnce = false; const taken = [];
      for (const k of range(note.length)) {
        const c = note[a[k]], from = next;
        while (next < source.length && source[b[next]] < c) next++;
        if (next > from) {
          f.push({ step: 3, k, next, from, taken: [...taken], hl: ["while next < source.len() && source[next] < letter {"], say: skippedOnce ? `Do ${code(c)} se preskače još ${letters(next - from)}.` : `Traži se ${code(c)}. Manja slova se preskaču, i to <b>zauvek</b>: ostatak poruke je po abecedi, pa ih niko više neće tražiti.` });
          skippedOnce = true;
        }
        if (next === source.length || source[b[next]] !== c) {
          f.push({ step: 3, k, next, from: next, taken: [...taken], bad: true, answer: false, hl: [TAKE], say: next === source.length ? `Izvor je pročitan do kraja, a poruci još treba ${code(c)}. Odgovor je <b>false</b>.` : `Sledeće slovo izvora je ${code(source[b[next]])}, dakle već iza ${code(c)}. Slova ${code(c)} više nema, i odgovor je <b>false</b>.` });
          return f;
        }
        taken.push(next); next++;
        f.push({ step: 3, k, next, from: next, taken: [...taken], hl: [TAKE], say: tookOnce ? `${code(c)} je nađeno i potrošeno.` : `Mesto ${next - 1} u izvoru je baš ${code(c)}. Potroši se, a ${code("next")} pređe na sledeće, da ga ne bi uzelo još neko.` });
        tookOnce = true;
      }
      f.push({ step: 3, k: note.length, next, from: next, taken, answer: true, hl: ["pub fn can_construct"], say: `Sva slova poruke su našla svoje mesto. Odgovor je <b>true</b>.` });
      return f;
    },
    draw(f, { note, source }) {
      const got = new Set(f.taken ?? []);
      const row = (key, name, w, y, turn, look) => { const sorted = f.step >= turn; return [label("n" + key, 24, y + 27, sorted ? `${name}, uređ.` : name), ...(sorted ? order(w) : range(w.length)).map((j, k) => cell(key + j, k, y, w[j], f.step === 3 ? look(k) : f.step === turn ? "active" : f.step > turn ? "seen" : "idle"))]; };
      return [...row("p", "poruka", note, 45, 1, (k) => (f.answer ? "found" : k === f.k ? (f.bad ? "compare" : "active") : k < f.k ? "seen" : "idle")),
        ...row("i", "izvor", source, 145, 2, (k) => (got.has(k) ? "found" : k >= f.from && k < f.next ? "compare" : k < f.next ? "dim" : f.bad && k === f.next ? "compare" : "idle")),
        ...(f.step === 3 ? [middle("nx", 230, f.next < source.length ? `next = ${f.next}` : `next = ${f.next}, kraj izvora`)] : []), ...verdict(f)];
    },
    article: [
      ["Ideja", `<p>Precrtavanje je sporo zato što svako traženje počinje iz početka. Ako su oba teksta uređena, svako sledeće slovo poruke je veće ili jednako prethodnom, pa se u izvoru ide samo napred. To su ${concept("dva-pokazivaca", "dva pokazivača")}, po jedan za svaki tekst.</p>`],
      ["Zašto je preskakanje bezbedno", `<p>Slovo izvora se preskače samo kad je manje od slova koje se traži. Sva kasnija slova poruke su bar toliko velika, pa ni ona ne mogu da ga iskoriste.</p>`],
      ["Zašto odmah sme „ne“", `<p>Kad se preskoče sva manja slova, na redu je najmanje preostalo koje bi još moglo da posluži. Ako je ono veće od traženog, ili ga nema, traženog slova u ostatku sigurno nema: uređeno je.</p>`],
      ["Složenost", `<p><b>Vreme, O((m + n) log(m + n))</b> za uređivanje, a zatim O(m + n) za prolaz. <b>Memorija, O(1)</b>: <code>sort_unstable</code> radi u mestu, a oba teksta su već vlasništvo funkcije.</p>`],
      ["Kada je ovo pravi izbor", `<p>Kad su spiskovi već uređeni, na primer izvoz iz baze po šifri. Tada nema uređivanja, ostaje samo jedan prolaz, i nijedan spisak ne mora ceo da stane u memoriju. Isti raspored ima zadatak ${problem("0350_intersection_of_two_arrays_2", "Intersection of Two Arrays II")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>source.get(next)</code> vraća <code>None</code> kad je izvor pročitan do kraja, pa jedna provera pokriva i „nema više slova“ i „pogrešno slovo“. Vidi ${concept("get", "get")}.</li>
        <li>U <code>while</code> uslovu redosled je bitan: <code>next &lt; source.len()</code> mora prvo, jer bi <code>source[next]</code> van granica prekinuo program.</li></ul>`],
    ],
  });

  // ---------- 3. brojači izvora ----------
  const bySource = scene({
    id: "izvor", tab: "3. Brojači izvora", name: "Brojači izvora", file: "source_counts", best: true, technique: ["Counting", "Direct addressing"], title: "Prebroj zalihe, pa troši", height: 330,
    time: "O(m + n)", space: "O(1)",
    lead: "Izvor se jednom prebroji u tabelu od 26 mesta. Zatim svako slovo poruke uzme jedno sa zaliha. Kad je zaliha prazna, odgovor je odmah poznat.",
    pro: "Jedan prolaz kroz svaki tekst, i stane na prvom slovu kog ponestane", con: "Izvor uvek pročita do kraja, i kad je poruka od jednog slova",
    why: [["Zašto je izabrano", "Linearno, sa 26 brojača. Od drugog smera brojanja je brže kad su tekstovi iste dužine i kad nekog slova nema."], ["Ključ", "Izvor je zaliha, poruka je potrošač. Provera ide <b>pre</b> oduzimanja."]],
    frames({ note, source }) {
      const f = [], left = new Map(), snap = () => new Map(left), ADD = "left[usize::from(letter - b'a')] += 1;", TAKE = "*count -= 1;";
      f.push({ left: snap(), hl: ["let mut left = [0_u32; 26];"], say: `Tabela ima 26 nula, po jednu za svako slovo. Crtaju se samo slova koja se ovde javljaju; ostalih ${26 - alphabet(note, source).length} ostaje na nuli.` });
      let again = false;
      for (const i of range(source.length)) {
        const c = source[i], v = (left.get(c) ?? 0) + 1; left.set(c, v);
        f.push({ left: snap(), si: i, key: c, hl: [ADD], say: i === 0 ? `Prvo slovo izvora, ${code(c)}, povećava svoj brojač. Indeks je ${code("letter - b'a'")}, ovde ${c.charCodeAt(0) - 97}.` : v > 1 && !again ? (again = true, `Slovo ${code(c)} se javlja ponovo, i sada ih na zalihama ima ${v}.`) : `${code(c)}: ${v}.` });
      }
      for (const i of range(note.length)) {
        const c = note[i], had = left.get(c) ?? 0;
        if (!had) {
          const rest = note.length - i - 1;
          f.push({ left: snap(), si: source.length, ni: i, key: c, bad: true, answer: false, hl: ["if *count == 0 {"], say: `Poruka traži ${code(c)}, a brojač je na nuli: ${source.includes(c) ? "slova je ponestalo" : "izvor ga nije ni imao"}. Odgovor je <b>false</b>${rest ? `, i ${plural(rest, "preostalo", "preostala", "preostalih")} ${letters(rest)} poruke se ne ${plural(rest, "čita", "čitaju", "čita")}` : ""}.` });
          return f;
        }
        left.set(c, had - 1);
        f.push({ left: snap(), si: source.length, ni: i, key: c, hl: [TAKE], say: i === 0 ? `Zalihe su poznate, sada ih poruka troši. Slova ${code(c)} ima ${had}, posle ovog ostaje ${had - 1}.` : `${code(c)}: ostaje ${had - 1}.` });
      }
      f.push({ left: snap(), si: source.length, ni: note.length, answer: true, hl: ["pub fn can_construct"], say: `Nijedna zaliha nije bila prazna kad je zatrebala. Odgovor je <b>true</b>. Ono što je ostalo u tabeli je višak u izvoru.` });
      return f;
    },
    draw(f, { note, source }) {
      const look = (at) => (i) => (at == null ? "idle" : i === at ? (f.bad ? "compare" : "active") : i < at ? "seen" : "idle");
      return [...word("i", "izvor", source, 25, look(f.si)), ...word("p", "poruka", note, 95, look(f.ni)),
        ...table("left", alphabet(note, source), f.left, 195, (c) => (f.answer ? "found" : c === f.key ? (f.bad ? "compare" : "active") : "idle")), ...verdict(f, 290)];
    },
    article: [
      ["Ideja", `<p>Raspored slova u izvoru nije važan, pa ceo izvor može da se zameni sa 26 brojeva: koliko kog slova ima. To je ${concept("prebrojavanje", "prebrojavanje")}, a pošto je slovo odmah i indeks, mapa nije potrebna (${concept("direktno-adresiranje", "direktno adresiranje")}).</p>`],
      ["Zašto je tačno", `<p>U svakom trenutku brojač kaže koliko primeraka tog slova još nije potrošeno. Ako je nula, svi su otišli na ranija ista slova poruke, pa ih izvor ima manje nego što treba. Ako se to nijednom ne desi, svako slovo poruke je dobilo svoj primerak.</p>`],
      ["Rano zaustavljanje", `
        <p>Petlja kroz poruku staje na <b>prvom</b> slovu za koje zalihe nema. To važi i kad je takvo slovo prvo i kad je poslednje. Bez toga bi brojač otišao ispod nule, a sa tipom ${code("u32")} to u razvojnoj verziji prekida program.</p>
        <p>Provera dužine je druga vrsta ranog zaustavljanja. Bez nje bi odgovor bio isti, jer kod duže poruke nekog slova sigurno ponestane. Ali tada bi se ceo izvor prvo prebrojao bez potrebe.</p>`],
      ["Složenost", `<p><b>Vreme, O(m + n)</b>: svaki tekst se čita najviše jednom. <b>Memorija, O(1)</b>: 26 brojača po 4 bajta su 104 bajta, i za izvor od 100.000 slova.</p>`],
      ["Zamka: šta se broji, a šta troši", `<p>Lako se zamene uloge. Kad se prebroji poruka, pa je izvor „troši“ uz isto pravilo „nula znači false“, prvo suvišno slovo izvora pogrešno prekine rad. Ako se broji poruka, pravilo mora da bude drugačije, i to je <a href="#poruka">sledeće rešenje</a>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let count = &amp;mut left[...]</code> jednom izračuna mesto, a zatim se kroz <code>*count</code> i proverava i menja.</li>
        <li><code>u32</code> je dovoljan: najviše 100.000 istih slova. <code>u16</code> ne bi bio, staje samo do 65.535.</li>
        <li><code>b'a'</code> je bajt 97. <code>usize::from</code> ga širi u indeks bez mogućnosti gubitka.</li></ul>`],
    ],
  });

  // ---------- 4. brojači poruke ----------
  const byNote = scene({
    id: "poruka", tab: "4. Brojači poruke", name: "Brojači poruke", file: "note_counts", technique: ["Counting", "Direct addressing"], title: "Prebroj potrebe, pa traži dok se ne ispune", height: 330,
    time: "O(m + n)", space: "O(1)",
    lead: "Uloge su obrnute: tabela kaže šta još <b>treba</b>. Izvor se čita slovo po slovo, a čim se poslednja potreba ispuni, ostatak se ne čita.",
    pro: "Kratku poruku nađe na početku dugačkog izvora, i ostatak ne mora ni da stigne", con: "Kad nekog slova nema, to se sazna tek na kraju izvora",
    why: [["Prednost", "Vreme zavisi od toga gde je poslednje potrebno slovo, a ne od dužine izvora."], ["Mana", "Odgovor <code>false</code> uvek traži ceo izvor, i kad je za to krivo prvo slovo poruke."]],
    frames({ note, source }) {
      const f = [], need = new Map(), snap = () => new Map(need); let missing = note.length;
      f.push({ left: snap(), hl: ["let mut need = [0_u32; 26];"], say: "Opet 26 brojača, ali sada broje šta <b>treba</b>, a ne šta ima." });
      for (const i of range(note.length)) {
        const c = note[i]; need.set(c, (need.get(c) ?? 0) + 1);
        f.push({ left: snap(), ni: i, key: c, hl: ["need[usize::from(letter - b'a')] += 1;"], say: i === 0 ? `Poruka traži jedno ${code(c)}.` : `${code(c)}: treba ${need.get(c)}.` });
      }
      f.push({ left: snap(), ni: note.length, missing, hl: ["let mut missing = ransom_note.len();"], say: `Ukupno treba ${letters(missing)}. Taj zbir se pamti posebno, u ${code("missing")}, da se ne bi posle svakog slova pregledalo svih 26 brojača.` });
      let skipped = false, hit = false;
      for (const j of range(source.length)) {
        const c = source[j], had = need.get(c) ?? 0;
        if (!had) {
          f.push({ left: snap(), ni: note.length, si: j, key: c, extra: true, missing, hl: ["if *count > 0 {"], say: skipped ? `${code(c)} je suvišno.` : `Slovo ${code(c)} ${note.includes(c) ? "više ne treba" : "ne treba"}: brojač je na nuli. To <b>nije</b> greška, izvor sme da ima višak.` });
          skipped = true;
          continue;
        }
        need.set(c, had - 1); missing--;
        if (!missing) {
          const rest = source.length - j - 1;
          f.push({ left: snap(), ni: note.length, si: j, key: c, missing, answer: true, hl: ["if missing == 0 {"], say: `${code(c)} je bilo poslednje što nedostaje. Odgovor je <b>true</b>${rest ? `, a ostatak izvora (${letters(rest)}) se ne čita` : ", baš na kraju izvora"}.` });
          return f;
        }
        f.push({ left: snap(), ni: note.length, si: j, key: c, missing, hl: ["missing -= 1;"], say: hit ? `${code(c)} treba. Ostaje još ${missing}.` : `Slovo ${code(c)} treba, pa se njegov brojač i ${code("missing")} smanje. Ostaje još ${missing}.` });
        hit = true;
      }
      const short = [...need].filter(([, v]) => v).map(([c, v]) => `${code(c)} (${v})`).join(", ");
      f.push({ left: snap(), ni: note.length, si: source.length, missing, answer: false, hl: ["pub fn can_construct"], say: `Izvor je pročitan do kraja, a još nedostaje: ${short}. Odgovor je <b>false</b>.` });
      return f;
    },
    draw(f, { note, source }) {
      const look = (at) => (i) => (at == null ? "idle" : i === at ? (f.extra ? "compare" : "active") : i < at ? "seen" : "idle");
      return [...word("p", "poruka", note, 25, look(f.ni)), ...word("i", "izvor", source, 95, look(f.si)),
        ...table("need", alphabet(note, source), f.left, 195, (c) => (f.answer ? "found" : f.answer === false ? (f.left.get(c) ? "compare" : "idle") : c === f.key ? (f.extra ? "compare" : "active") : "idle")),
        ...(f.missing == null ? [] : [label("ms", 24, 262, `missing = ${f.missing}`)]), ...verdict(f, 300)];
    },
    article: [
      ["Ideja", `<p>Kad je poruka kratka, a izvor dugačak, brojanje celog izvora je uglavnom uzaludno. Zato se prebroji poruka, a izvor se čita samo dok nešto nedostaje.</p>`],
      ["Zašto brojač „missing“", `<p>Gotovo je kad su svi brojači na nuli. Pregledati ih posle svakog slova značilo bi 26 provera po slovu. ${code("missing")} je njihov zbir i smanjuje se zajedno sa njima, pa je dovoljna jedna provera.</p>`],
      ["Kada staje, a kada ne", `<p>Na odgovoru ${code("true")} staje rano, a na ${code("false")} nikad: dok izvor ne prođe do kraja, slovo koje nedostaje bi moglo da se pojavi. Rešenje sa brojačima izvora je suprotno: uvek pročita ceo izvor, ali na poruci stane rano kad je odgovor ${code("false")}.</p>`],
      ["Izvor kao tok", `<p>Kad slova stižu iz fajla ili sa mreže, oba smera brojanja rade bez pamćenja izvora. Razlika je u tome što brojači izvora moraju da dočekaju kraj, a ovde se čitanje prekine čim se skupi sve što treba. Provera dužine tada otpada, jer dužina nije unapred poznata.</p>`],
      ["Složenost", `<p><b>Vreme, O(m + n)</b> u najgorem slučaju, a kad se sva slova nađu rano, srazmerno mestu poslednjeg potrebnog. <b>Memorija, O(1)</b>: 26 brojača i zbir.</p>`],
      ["Detalji u Rustu", `<ul><li>Poslednji red je <code>missing == 0</code>, a ne <code>false</code>: za praznu poruku petlja nikad ne ispuni uslov unutra, a odgovor je ipak <code>true</code>. Zadatak praznu poruku ne dozvoljava, ali funkcija tako ostaje tačna i van njega.</li>
        <li>Proba bez grananja, gde se uvek oduzme 0 ili 1, u jednoj probi, koja nije u tabeli merenja, bila je sporija, pa je ostao običan <code>if</code>.</li></ul>`],
    ],
  });

  LC.start({
    strict: true,
    number: 383, title: "Ransom Note", difficulty: "Lako", url: "https://leetcode.com/problems/ransom-note/",
    meta: {
      date: "2026-12-30",
      card: "grupisanje",
      summary: "Da li se poruka može sastaviti od slova drugog teksta, svako upotrebljeno jednom.",
      topics: ["Hash table", "Sorting", "Strings"],
      techniques: ["Brute force", "Counting", "Direct addressing", "Sorting", "Two pointers"],
      structures: ["Array", "String", "Vec"],
      rust: ["get", "match", "position", "swap_remove"],
    },
    input: {
      fields: [{ id: "note", label: "poruka", size: 12 }, { id: "source", label: "izvor", size: 14 }],
      presets: [
        { label: "Može, i ostane višak", values: { note: "masa", source: "samovar" } },
        { label: "Zamka: slova ima, ali premalo", values: { note: "baba", source: "tabla" } },
        { label: "Ponestane na poslednjem slovu", values: { note: "kotao", source: "toksika" } },
        { label: "Poruka duža od izvora", values: { note: "limun", source: "mul" } },
        { label: "Loše za precrtavanje", values: { note: "aaaa", source: "bbbbbaaaa" } },
        { label: "LeetCode 1", values: { note: "a", source: "b" } },
        { label: "LeetCode 2", values: { note: "aa", source: "ab" } },
        { label: "LeetCode 3", values: { note: "aa", source: "aab" } },
      ],
      parse(q) {
        const note = q.note.trim(), source = q.source.trim();
        for (const [name, w, max] of [["poruka", note, MAX_NOTE], ["izvor", source, MAX_SOURCE]]) {
          if (!/^[a-z]+$/.test(w)) throw new Error(`${name}: potrebno je bar jedno slovo, i samo mala engleska slova.`);
          if (w.length > max) throw new Error(`${name}: za prikaz staje najviše ${max} slova.`);
        }
        return { note, source };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), abc = 1 + pick(26), any = () => String.fromCharCode(97 + pick(abc));
        const source = range(1 + pick(MAX_SOURCE)).map(any), kind = pick(3);
        if (kind === 0) return { note: range(1 + pick(MAX_NOTE)).map(any).join(""), source: source.join("") };
        // poruka od slova izvora, pa u trećini slučajeva jedno zamenjeno
        const bag = [...source], note = range(1 + pick(Math.min(MAX_NOTE, bag.length))).map(() => bag.splice(pick(bag.length), 1)[0]);
        if (kind === 1) note[pick(note.length)] = any();
        return { note: note.join(""), source: source.join("") };
      },
      valid: ({ note, source }, ans) => ans === possible(note, source),
    },
    scenes: [task, cross, sorting, bySource, byNote],
    compare: {
      nLabel: "dužina izvora",
      layouts: [["same", "ista slova, ispremeštana"], ["short", "poruka 10 puta kraća"], ["missing", "prvog slova nema"], ["far", "slova u drugoj polovini"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije tekstove, a njihovo oslobađanje nije u merenju. „Prvog slova nema“ je poruka duga kao izvor, čije se prvo slovo u izvoru ne javlja. „Slova u drugoj polovini“ je poruka od jednog slova, a izvor ga ima tek od polovine; precrtavanje tu nije mereno za 100.000.",
      verdictTitle: "Izabrano: brojači izvora",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, s = at("same", N), k = at("short", N), m = at("missing", N), f = at("far", N), f4 = at("far", 10000), ME = "source_counts";
        const names = { cross_out: "precrtavanje", sorting: "sortiranje", note_counts: "brojači poruke" }, kinds = { same: "ista slova", short: "kratka poruka", missing: "prvog slova nema", far: "slova u drugoj polovini" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((o) => q[o] != null && q[o] < q[ME] * 0.9).map((o) => `<li>${kinds[l]}, n = ${num(q.n)}: ${names[o]}, ${t(q[o])} prema ${t(q[ME])}</li>`)));
        return `<p>O(m + n) vremena i 104 bajta. Za poruku od svih ${num(N)} slova izvora treba mu ${t(s[ME])}.</p>
        <ul><li><b>Zašto ne precrtavanje:</b> na ispremeštanim slovima ${t(s.cross_out)}, a kad su slova u drugoj polovini već za 10.000 slova ${t(f4.cross_out)} prema ${t(f4[ME])}, dakle ${x(f4.cross_out, f4[ME])} puta duže.</li>
        <li><b>Zašto ne sortiranje:</b> ${t(s.sorting)}, ${x(s.sorting, s[ME])} puta duže.</li>
        <li><b>Zašto ne brojači poruke:</b> kad je poruka deset puta kraća, oni su ${t(k.note_counts)} prema ${t(k[ME])}. Ali kad prvog slova nema, moraju da pročitaju ceo izvor i da za svako slovo proveravaju da li treba: ${t(m.note_counts)} prema ${t(m[ME])}. Ako je poruka uvek mnogo kraća, ili izvor stiže kao tok, uzmi njih.</li>
        <li><b>Dve tabele, oba teksta do kraja</b> (nije na stranici): na istim slovima ${t(s.two_tables)} prema ${t(s[ME])}, kad su slova u drugoj polovini ${t(f.two_tables)} prema ${t(f[ME])}, a kad prvog slova nema ${t(m.two_tables)} prema ${t(m[ME])}, jer ne staje ranije.</li>
        <li><b>Gde izabrano gubi</b> preko 10 % od ostalih rešenja sa stranice:${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim ulazima nigde."}</li></ul>`;
      },
      article: [
        ["Dva smera brojanja", `
          <table><thead><tr><th></th><th>brojači izvora</th><th>brojači poruke</th></tr></thead><tbody>
          <tr><td>tabela kaže</td><td>šta još ima</td><td>šta još treba</td></tr>
          <tr><td>nula znači</td><td>ponestalo, kraj</td><td>suvišno slovo, dalje</td></tr>
          <tr><td>rano staje na</td><td>false, usred poruke</td><td>true, usred izvora</td></tr>
          <tr><td>uvek pročita ceo</td><td>izvor</td><td>poruku</td></tr></tbody></table>
          <p>Oba su linearna. Bira se prema tome šta je u podacima verovatnije: mnogo neuspešnih poruka, ili kratke poruke i ogroman izvor.</p>`],
        ["Isto pitanje u programu", `
          <p>„Da li na stanju ima dovoljno za ovu porudžbinu?“ je isti zadatak: porudžbina je poruka, magacin je izvor, a brojači su količine po šifri. U stvarnom programu umesto niza od 26 mesta stoji ${concept("hashmap", "HashMap")}, jer šifre nisu slova. Tada se skoro uvek broji ono što treba, jer je porudžbina mala, a magacin veliki. Korisniku obično treba i <b>šta</b> nedostaje, pa se ne staje na prvom manjku, nego se svi skupe.</p>`],
        ["Kako se rešenja razlikuju", `
          <ul><li><b>Precrtavanje</b> traži od slova samo da se porede na jednakost.</li>
          <li><b>Sortiranje</b> traži i poredak, a zauzvrat se kroz izvor ide samo jednom.</li>
          <li><b>Brojači</b> traže da se od slova dobije mesto u tabeli. Što se o podacima više zna, to je manje posla.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Heš mapa umesto niza.</b> Ista ideja, potrebna tek kad azbuka nije mala i poznata. Poređenje mape i niza je u zadatku ${problem("0242_valid_anagram", "Valid Anagram")}.</li>
          <li><b>Dve tabele u istoj petlji.</b> Kad mora sve da se pročita, brže je od izabranog, ali ne ume da stane ranije i na kratkim tekstovima je sporije. Brojke su iznad.</li>
          <li><b>26 puta prebroj po jedno slovo.</b> ${code("matches(c).count()")} za svako slovo u oba teksta. Kratko je i služi u testovima kao uzor, ali svaki tekst čita 26 puta.</li></ul>`],
      ],
    },
  });
})();
