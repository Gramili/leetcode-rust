// Valid Anagram: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 8;

  // ---------- račun ----------
  const times = (w, c) => [...w].filter((x) => x === c).length;
  /** Nezavisno od scena: svako slovo azbuke prebrojano u obe reči. */
  const isAnagram = (s, t) => [..."abcdefghijklmnopqrstuvwxyz"].every((c) => times(s, c) === times(t, c));
  const alphabet = (s, t) => [...new Set(s + t)].sort();
  /** Redni brojevi slova, uređeni po slovu. */
  const order = (w) => range(w.length).sort((a, b) => (w[a] < w[b] ? -1 : w[a] > w[b] ? 1 : a - b));

  // ---------- crtanje ----------
  const C = W / 2, X0 = 170, STEP = 58, X = (i) => X0 + i * STEP, CW = 46, H = 42;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t, o = {}) => label(key, C, y, t, { anchor: "middle", ...o });
  const strong = (key, y, t) => mark.text(key, C, y, t, { anchor: "middle", cls: "strong", size: 18 });
  const cell = (key, i, y, t, state) => mark.cell(key, X(i), y, CW, H, t, { state });
  /** Reč sa imenom levo; `look(i)` daje stanje. */
  const word = (key, w, y, look) => [label("n" + key, 24, y + 27, key), ...[...w].map((c, i) => cell(key + i, i, y, c, look(i)))];
  const verdictText = (f) => (f.answer == null ? [] : [strong("v", f.vy ?? 270, f.answer ? "jesu anagrami" : "nisu anagrami")]);

  const LEN = "if s.len() != t.len() {";
  /** Različite dužine: sva rešenja stanu na prvom redu. */
  const unequal = ({ s, t }) => (s.length === t.length ? null : [
    { short: true, hl: [LEN], say: `Prvo se porede dužine: ${s.length} i ${t.length}.` },
    { short: true, answer: false, hl: [LEN], say: `Dužine su različite, pa premeštanje ne može da pomogne: jedna reč ima slovo viška. Odgovor je <b>false</b>, a nijedno slovo nije pročitano.` },
  ]);
  const drawUnequal = (f, { s, t }) => [...word("s", s, 50, () => (f.answer === false ? "compare" : "idle")), ...word("t", t, 130, () => (f.answer === false ? "compare" : "idle")), middle("len", 220, `dužine: ${s.length} i ${t.length}`), ...verdictText(f)];
  const scene = (o) => ({ ...o, frames: (e) => unequal(e) ?? o.frames(e), draw: (f, e) => (f.short ? drawUnequal(f, e) : o.draw(f, e)) });

  // ---------- 0. zadatak ----------
  const task = scene({
    id: "zadatak", tab: "Zadatak", title: "Svako slovo ima svog para", height: 300,
    lead: "Date su dve reči od malih engleskih slova. Da li se druga dobija <b>premeštanjem</b> slova prve? Svako slovo mora da se upotrebi tačno jednom.",
    frames({ s, t }) {
      const f = [{ pairs: [], say: `Reči ${code(s)} i ${code(t)} imaju po ${letters(s.length)}. Traži se da svako slovo prve dobije svoje mesto u drugoj.` }], pairs = [], used = new Set();
      for (const i of range(s.length)) {
        const j = range(t.length).find((k) => t[k] === s[i] && !used.has(k));
        if (j == null) {
          const total = times(t, s[i]);
          f.push({ pairs: [...pairs], lost: i, answer: false, say: `Za slovo ${code(s[i])} nema para. ${total ? `U drugoj reči ga ima samo ${total} ${plural(total, "put", "puta", "puta")}, a u prvoj ${times(s, s[i])}. Nije dovoljno da slovo postoji, mora ga biti <b>isto toliko</b>.` : "U drugoj reči ga nema."} Odgovor je <b>false</b>.` });
          return f;
        }
        used.add(j); pairs.push([i, j]);
        f.push({ pairs: [...pairs], at: i, say: i === 0 ? `Prvo ${code(s[i])} se veže za prvo slobodno ${code(s[i])} u drugoj reči. To mesto je sada zauzeto.` : s.slice(0, i).includes(s[i]) ? `Opet ${code(s[i])}. Ranije mesto je zauzeto, pa mora sledeće.` : `${code(s[i])} se veže za mesto ${j}.` });
      }
      f.push({ pairs, answer: true, say: `Svako slovo ima para, a dužine su iste, pa ni u drugoj reči ništa nije ostalo. Odgovor je <b>true</b>. Zapazi šta nije bilo važno: <b>gde</b> slova stoje. Važno je samo koliko kojih ima.` });
      return f;
    },
    draw(f, { s, t }) {
      const from = new Set(f.pairs.map((p) => p[0])), to = new Set(f.pairs.map((p) => p[1])), last = f.pairs.at(-1);
      return [...word("s", s, 50, (i) => (i === f.lost ? "compare" : i === f.at ? "active" : from.has(i) ? "seen" : "idle")), ...word("t", t, 180, (i) => (f.at != null && i === last[1] ? "active" : to.has(i) ? "seen" : "idle")),
        ...f.pairs.map(([i, j]) => mark.link("p" + i, X(i) + CW / 2, 50 + H + 3, X(j) + CW / 2, 177, { state: f.answer ? "found" : i === f.at ? "active" : "seen" })), ...verdictText(f)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Reči ${code("anagram")} i ${code("nagaram")} imaju ista slova, samo drugačije poređana, pa je odgovor ${code("true")}. Za ${code("rat")} i ${code("car")} je ${code("false")}: slovo ${code("t")} nema kome da pripadne.</p>`],
      ["Ključno zapažanje", `
        <p>Raspored slova ne utiče na odgovor. Zato reč može da se zameni nečim u čemu rasporeda nema: uređenim slovima, ili tabelom „koje slovo, koliko puta“. Dve takve slike se zatim porede običnom jednakošću. To je ${concept("kanonski-oblik", "kanonski oblik")}.</p>`],
      ["Ograničenja", `
        <ul><li>Reči imaju od 1 do 50.000 slova.</li>
        <li>Slova su mala engleska, dakle samo 26 različitih.</li>
        <li>Dopuna pita šta se menja ako su dozvoljeni <b>Unicode</b> znaci. Odgovor je uz <a href="#mapa">rešenje sa mapom</a> i u odeljku o Unicode-u u <a href="#poredjenje">poređenju</a>.</li></ul>`],
      ["Gde su zamke", `
        <ul><li><b>Skup slova nije dovoljan.</b> ${code("aab")} i ${code("abb")} imaju isti skup, a nisu anagrami.</li>
        <li><b>Ni zbir kodova.</b> ${code("ad")} i ${code("bc")} imaju isti zbir.</li>
        <li><b>Ni ${concept("xor", "XOR")}.</b> Svako slovo koje se javi paran broj puta nestane, pa ${code("aa")} i ${code("bb")} daju isto, nulu.</li>
        <li><b>Različite dužine.</b> Ako se proveri samo da svako slovo prve reči postoji u drugoj, ${code("ab")} i ${code("abc")} prođu.</li></ul>`],
    ],
  });

  // ---------- 1. precrtavanje ----------
  const cross = scene({
    id: "precrtavanje", tab: "1. Precrtavanje", name: "Precrtavanje", file: "cross_out", technique: ["Brute force"], title: "Nađi slovo u drugoj reči i izbaci ga", height: 300,
    time: "O(n²)", space: "O(n)",
    lead: "Za svako slovo prve reči traži se isto takvo među preostalim slovima druge. Nađeno se izbaci, da ne bi moglo da posluži dvaput.",
    pro: "Radi za sve što ume da se poredi, bez uređivanja i bez brojača", con: "Kad su ista slova na suprotnim krajevima, svako traženje prođe pola reči",
    why: [["Prednost", "Kad se reči razlikuju već na prvom slovu, stane posle jednog traženja."], ["Mana", "Za 50.000 slova može da izvede preko 600 miliona poređenja."]],
    frames({ s, t }) {
      const FIND = "match rest.iter().position(|&other| other == letter) {", OUT = "Some(i) => rest.swap_remove(i),", f = [], rest = range(t.length);
      let steps = 0, moved = false, plain = false;
      f.push({ rest: [...rest], steps, hl: ["let mut rest = t.into_bytes();"], say: `Druga reč postaje spisak preostalih slova, ${code("rest")}. Iz njega će se izbacivati.` });
      for (const i of range(s.length)) {
        const k = rest.findIndex((j) => t[j] === s[i]);
        if (k < 0) {
          steps += rest.length;
          f.push({ rest: [...rest], at: i, seen: rest.length, steps, answer: false, hl: ["None => return false,"], say: `${rest.length === 1 ? "Preostalo je jedno slovo, i to nije" : `Pregledano je svih ${rest.length} preostalih slova, i nijedno nije`} ${code(s[i])}. Odgovor je <b>false</b>.${t.includes(s[i]) ? " Druga reč ga jeste imala, ali je već precrtano." : ""}` });
          return f;
        }
        steps += k + 1;
        f.push({ rest: [...rest], at: i, hit: k, steps, hl: [FIND], say: i === 0 ? `Slovo ${code(s[i])} se traži od početka. Nađeno je na mestu ${k}, posle ${k + 1} ${plural(k + 1, "poređenja", "poređenja", "poređenja")}.` : `Slovo ${code(s[i])}: mesto ${k}.` });
        const last = rest.pop(), swapped = k < rest.length;
        if (swapped) rest[k] = last;
        const first = swapped ? !moved : !plain;
        if (swapped) moved = true; else plain = true;
        f.push({ rest: [...rest], at: i, steps, gone: true, hl: [OUT], say: swapped ? (first ? `Izbacuje se, a na upražnjeno mesto dolazi <b>poslednje</b> slovo. Tako se ostala ne pomeraju. Red se time pokvari, ali on ovde ništa ne znači.` : `Izbačeno; ${code(t[last])} sa kraja popunjava rupu.`) : first ? `To je bilo poslednje slovo spiska, pa samo nestane.` : "Izbačeno sa kraja." });
      }
      f.push({ rest: [], steps, answer: true, hl: ["pub fn is_anagram"], say: `Svako slovo je našlo para, a dužine su iste, pa je spisak prazan. Odgovor je <b>true</b>, posle ${steps} ${plural(steps, "poređenja", "poređenja", "poređenja")}.` });
      return f;
    },
    draw(f, { s, t }) {
      return [...word("s", s, 50, (i) => (f.answer ? "found" : i === f.at ? (f.answer === false ? "compare" : "active") : f.at != null && i < f.at ? "seen" : "idle")),
        label("nrest", 24, 157, f.rest.length ? "rest" : "rest: prazan"), ...f.rest.map((j, k) => cell("r" + j, k, 130, t[j], f.seen ? "compare" : f.hit == null ? "idle" : k === f.hit ? "found" : k < f.hit ? "compare" : "idle")),
        middle("c", 220, `poređenja slova: ${f.steps}`), ...verdictText(f)];
    },
    article: [
      ["Ideja", `
        <p>Ovako se proverava olovkom: uzmi slovo iz prve reči, nađi ga u drugoj i precrtaj. Ako neko slovo nema šta da precrta, reči nisu anagrami.</p>`],
      ["Zašto mora da se izbaci", `
        <p>Bez izbacivanja bi ${code("aab")} i ${code("abb")} prošle: oba ${code("a")} iz prve reči bi našla isto ${code("a")} u drugoj. Izbacivanjem svako slovo druge reči posluži najviše jednom.</p>`],
      ["Zašto na kraju nema provere", `
        <p>Dužine su iste, i svako od n slova je izbacilo po jedno. Izbačeno je dakle n slova, a toliko ih je i bilo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. On izgleda ovako: ${code("aaaabbbb")} i ${code("bbbbaaaa")}. Svako ${code("a")} se traži preko svih ${code("b")}. Za 50.000 slova je to oko 25.000 · 25.000 poređenja.</p>
        <p>Na <b>slučajnim</b> rečima je mnogo brže, jer ima samo 26 slova: traženo se u proseku nađe među prvih tridesetak. Zato gruba sila tu ne izgleda loše, a na nezgodnom ulazu se uspori više od sto puta. <b>Memorija, O(n)</b>: druga reč, koju je funkcija dobila u vlasništvo i menja je u mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("swap-remove", "swap_remove")} izbacuje u O(1): na mesto izbačenog stavi poslednji. Običan ${concept("vec-remove", "remove")} bi pomerao sve iza.</li>
        <li>${concept("position", "position")} staje na prvom pogotku i vraća mesto, ili <code>None</code>.</li>
        <li><code>into_bytes</code> pretvara <code>String</code> u <code>Vec&lt;u8&gt;</code> bez kopiranja. Funkcija je vlasnik teksta, pa sme.</li></ul>`],
    ],
  });

  // ---------- 2. sortiranje ----------
  const sorting = scene({
    id: "sortiranje", tab: "2. Sortiranje", name: "Sortiranje", file: "sorting", technique: ["Canonical form", "Sorting"], title: "Uređeni anagrami su ista reč", height: 300,
    time: "O(n log n)", space: "O(1)",
    lead: "Slova obe reči se urede po abecedi. Raspored tako nestane, a ostane samo koja slova postoje i koliko ih je. Zatim je dovoljna obična jednakost.",
    pro: "Pet redova koda, i radi za sve što ume da se uredi", con: "Uređuje slova, a red slova nikome ne treba",
    why: [["Prednost", "Nema tabele, ni pretpostavke o tome koja slova postoje."], ["Mana", "Radi više nego što pitanje traži, i u merenju je mnogo sporije od brojača."]],
    frames({ s, t }) {
      const a = order(s).map((i) => s[i]).join(""), b = order(t).map((i) => t[i]).join(""), miss = range(a.length).find((i) => a[i] !== b[i]), f = [];
      f.push({ step: 0, hl: ["let (mut s, mut t) = (s.into_bytes(), t.into_bytes());"], say: `Reči su predate funkciji, pa ih sme menjati. Pretvaraju se u nizove bajtova, jer se slova u tekstu ne mogu premeštati direktno.` });
      f.push({ step: 1, hl: ["s.sort_unstable();"], say: `Prva reč po abecedi: ${code(a)}. Ista slova su sada jedno do drugog.` });
      f.push({ step: 2, hl: ["t.sort_unstable();"], say: `Druga: ${code(b)}.${miss == null ? " Već se vidi da je ista." : ""}` });
      if (miss !== 0) f.push({ step: 3, upto: 0, hl: ["s == t"], say: `Porede se slova na istom mestu. Na mestu 0 je u obe ${code(a[0])}.` });
      f.push({ step: 3, upto: miss ?? a.length, miss, answer: miss == null, hl: ["s == t"], say: miss == null ? `Sva mesta su ista. Odgovor je <b>true</b>.` : `Na mestu ${miss} su ${code(a[miss])} i ${code(b[miss])}. Ostatak ne mora ni da se gleda. Odgovor je <b>false</b>.` });
      return f;
    },
    draw(f, { s, t }) {
      const line = (key, w, y, turn) => { const o = f.step >= turn ? order(w) : range(w.length); return [label("n" + key, 24, y + 27, f.step >= turn ? `${key}, uređeno` : key), ...o.map((j, k) => cell(key + j, k, y, w[j], f.step === 3 ? (k === f.miss ? "compare" : k <= f.upto ? "found" : "idle") : f.step === turn ? "active" : f.step > turn ? "seen" : "idle"))]; };
      return [...line("s", s, 50, 1), ...line("t", t, 130, 2), ...verdictText(f)];
    },
    article: [
      ["Ideja", `
        <p>Svaka grupa anagrama ima jednog predstavnika: slova poređana po abecedi. Reči ${code("anagram")} i ${code("nagaram")} imaju istog, ${code("aaagmnr")}. Pitanje „da li su anagrami“ postaje pitanje „da li su uređene reči iste“.</p>`],
      ["Zašto je tačno", `
        <p>Uređivanje samo premešta slova, pa se njihov broj ne menja. Ako su uređene reči iste, i polazne imaju ista slova. Obrnuto, ista slova mogu da se poređaju po abecedi na samo jedan način.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>. <b>Memorija, O(1)</b>: <code>sort_unstable</code> uređuje u mestu, a reči su već vlasništvo funkcije. Da funkcija dobija <code>&amp;str</code>, morala bi da ih prepiše, i to bi bilo O(n).</p>`],
      ["Kada je baš ovo pravi izbor", `
        <p>Kad se ne porede dve reči, nego ih ima hiljadu i treba ih podeliti u grupe. Uređena reč tada postaje ključ u mapi, i svaka se uređuje samo jednom. To je zadatak ${problem("0049_group_anagrams", "Group Anagrams")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>sort_unstable</code> ne čuva redosled jednakih članova. Jednaka slova se ionako ne razlikuju, pa se time ništa ne gubi. Vidi ${concept("sortiranje", "Sorting")}.</li>
        <li><code>s == t</code> poredi dva <code>Vec&lt;u8&gt;</code>: prvo dužine, pa sadržaj.</li></ul>`],
    ],
  });

  // ---------- 3. mapa ----------
  const map = scene({
    id: "mapa", tab: "3. Heš mapa", name: "Heš mapa", file: "hash_map", technique: ["Counting", "Hash table"], title: "Brojač za svaki znak koji se pojavi", height: 310,
    time: "O(n)", space: "O(σ)",
    lead: "Prva reč puni brojače, druga ih prazni. Brojači su u mapi, pa ne mora unapred da se zna koji znaci postoje. Zato radi i za Unicode.",
    pro: "Jedino od četiri koje na Unicode tekstu broji cele znakove", con: "Za svako slovo računa heš, pa je za mala engleska slova sporije i od sortiranja",
    why: [["Prednost", "Odgovor na dopunu iz zadatka, bez ijedne izmene."], ["Mana", "Za 26 poznatih slova je to skup način da se nađe indeks od 0 do 25."]],
    frames({ s, t }) {
      const f = [], m = new Map(), snap = () => [...m];
      f.push({ m: [], hl: ["let mut spare: HashMap<char, u32> = HashMap::new();"], say: `Mapa ${code("spare")} će za svaki znak pamtiti koliko ga još ima na raspolaganju. Na početku je prazna.` });
      let again = false;
      range(s.length).forEach((i) => {
        const had = m.get(s[i]) ?? 0; m.set(s[i], had + 1);
        f.push({ m: snap(), si: i, key: s[i], hl: ["*spare.entry(letter).or_default() += 1;"], say: i === 0 ? `Slova ${code(s[i])} u mapi nema. ${code("entry")} mu napravi mesto sa nulom, pa se odmah doda jedan.` : had ? (again ? `${code(s[i])}: ${had + 1}.` : (again = true, `Slovo ${code(s[i])} već postoji, pa mu se broj samo poveća na ${had + 1}.`)) : `Novo slovo ${code(s[i])}.` });
      });
      for (const i of range(t.length)) {
        const c = t[i], had = m.get(c) ?? 0;
        if (!had) {
          f.push({ m: snap(), si: s.length, ti: i, key: c, bad: true, answer: false, hl: ["_ => return false,"], say: `${m.has(c) ? `Slova ${code(c)} više nema na raspolaganju: brojač je 0` : `Slova ${code(c)} u mapi nema`}. Druga reč ga ima previše, pa je odgovor <b>false</b>, bez čitanja ostatka.` });
          return f;
        }
        m.set(c, had - 1);
        f.push({ m: snap(), si: s.length, ti: i, key: c, hl: ["Some(count) if *count > 0 => *count -= 1,"], say: i === 0 ? `Sada druga reč troši. Za ${code(c)} je na raspolaganju ${had}, ostaje ${had - 1}.` : `${code(c)}: ostaje ${had - 1}.` });
      }
      f.push({ m: snap(), si: s.length, ti: t.length, answer: true, hl: ["pub fn is_anagram"], say: `Nijednog slova nije bilo previše. Pošto su dužine iste, ničeg nema ni premalo, i svi brojači su na nuli. Odgovor je <b>true</b>.` });
      return f;
    },
    draw(f, { s, t }) {
      const look = (at, c) => (i) => (at == null ? "idle" : i === at ? (f.bad ? "compare" : c) : i < at ? "seen" : "idle");
      return [...word("s", s, 40, look(f.si, "active")), ...word("t", t, 110, look(f.ti, "active")),
        label("nm", 24, 209, "spare"), ...(f.m.length ? [] : [mark.text("me", X(0), 209, "prazna mapa", { size: 15 })]),
        ...f.m.map(([c, k], i) => mark.cell("m" + c, X0 + i * 70, 184, 62, 40, `${c}: ${k}`, { size: 16, state: f.answer ? "found" : c === f.key ? (f.bad ? "compare" : "active") : "idle" })), ...verdictText(f)];
    },
    article: [
      ["Ideja", `
        <p>Za svaki znak se pamti razlika između dve reči. Prva dodaje, druga oduzima. Mapa pravi brojač tek kad se znak prvi put pojavi, pa joj je svejedno da li je azbuka od 26 slova ili od sto hiljada znakova. Osnovna ideja je ${concept("prebrojavanje", "prebrojavanje")}.</p>`],
      ["Zašto je dovoljno paziti na suvišno", `
        <p>Provera staje čim neko slovo druge reči nema šta da potroši. Ako se to ne desi, druga reč je sva potrošena iz prve. Dužine su iste, pa u prvoj nije ostalo ništa. Zato na kraju ne mora da se prolazi kroz mapu.</p>`],
      ["Šta sa Unicode-om", `
        <p>Petlja ide kroz <code>chars()</code>, a ne kroz bajtove, i to je suština. Slovo ${code("č")} zauzima dva bajta. Kad se broje bajtovi, dešava se ovo: ${code("čš")} su bajtovi C4 8D C5 A1, a ${code("ġō")} su C4 A1 C5 8D. Isti bajtovi, isti broj, a nijedno zajedničko slovo. Test u projektu proverava baš taj par: sortiranje bajtova pogrešno kaže da su anagrami, a mapa tačno da nisu.</p>
        <p>Poređenje dužina na početku je i dalje ispravno, iako je <code>len()</code> u bajtovima. Isti znaci zauzimaju isto bajtova, pa različita dužina sigurno znači „ne“. Obrnuto ne važi: ${code("éa")} i ${code("abc")} imaju po tri bajta, i to razreši brojanje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku, jer je jedan pristup mapi u proseku O(1). <b>Memorija, O(σ)</b>, gde je σ broj različitih znakova.</p>
        <p>Dobra složenost ovde ne znači i dobro vreme. Računanje heša i pretraga mape koštaju više od deset nanosekundi po slovu, pa je u merenju sortiranje brže i na 50.000 slova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("entry", "entry")} sa ${concept("or-default", "or_default")} u jednom koraku nađe brojač ili ga napravi sa nulom.</li>
        <li><code>Some(count) if *count &gt; 0</code> je ${concept("match-sa-uslovom", "grana sa uslovom")}. Slovo kog nema i slovo koje je potrošeno tako završe u istoj grani <code>_</code>.</li>
        <li>Brojač je <code>u32</code>. Kad se ne bi prvo proverilo da je veći od nule, oduzimanje bi u razvojnoj verziji prekinulo program.</li></ul>`],
    ],
  });

  // ---------- 4. brojači ----------
  const counts = scene({
    id: "brojaci", tab: "4. Brojači slova", name: "Brojači slova", file: "letter_counts", best: true, technique: ["Counting", "Direct addressing"], title: "Slovo je indeks u tabeli", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Mogućih slova je samo 26, pa mapa nije potrebna: slovo se pretvori u broj od 0 do 25 i odmah pokaže svoje mesto u nizu. Obe reči se čitaju u istoj petlji, svaka u svoju tabelu.",
    pro: "Po slovu samo jedno sabiranje, a memorija je uvek 52 broja", con: "Uvek pročita obe reči do kraja, i kad se razlikuju već na početku",
    why: [["Zašto je izabrano", "Najbolja složenost, i najbrže od četiri kad mora da se pročita sve."], ["Ključ", "Tabele su male i stalne veličine, pa se na kraju porede jednim <code>==</code>."]],
    frames({ s, t }) {
      const f = [], abc = alphabet(s, t), at = (c) => c.charCodeAt(0) - 97, ok = isAnagram(s, t), bad = abc.filter((c) => times(s, c) !== times(t, c));
      f.push({ n: 0, hl: ["let (mut in_s, mut in_t) = ([0_u32; 26], [0_u32; 26]);"], say: `Dve tabele, svaka sa 26 nula. Crtaju se samo slova koja se javljaju u rečima; ostalih ${26 - abc.length} do kraja ostaje na nuli.` });
      range(s.length).forEach((i) => f.push({ n: i + 1, at: i, hl: ["in_s[usize::from(a - b'a')] += 1;", "in_t[usize::from(b - b'a')] += 1;"], say: i === 0 ? `Čita se po jedno slovo iz obe reči. ${code(s[0])} minus ${code("a")} je ${at(s[0])}, i to je indeks u ${code("in_s")}. Iz druge reči ${code(t[0])} povećava mesto ${at(t[0])} u ${code("in_t")}.` : i === 1 ? `Zatim ${code(s[1])} i ${code(t[1])}. Tabele se usput razlikuju, i to ništa ne znači dok reči nisu pročitane do kraja.` : `${code(s[i])} u prvu, ${code(t[i])} u drugu.` }));
      f.push({ n: s.length, answer: ok, hl: ["in_s == in_t"], say: ok ? `Tabele su iste u svih 26 polja. Odgovor je <b>true</b>.` : `Tabele se razlikuju, na primer kod slova ${code(bad[0])}: ${times(s, bad[0])} prema ${times(t, bad[0])}. Odgovor je <b>false</b>.` });
      return f;
    },
    draw(f, { s, t }) {
      const abc = alphabet(s, t), look = (i) => (i === f.at ? "active" : i < f.n ? "seen" : "idle"), x = (k) => 100 + k * 40;
      const line = (key, w, y) => [label("n" + key, 24, y + 22, key), ...abc.map((c, k) => mark.cell(key + "_" + c, x(k), y, 36, 34, times(w.slice(0, f.n), c), { size: 16, state: f.answer != null ? (times(s, c) === times(t, c) ? "found" : "compare") : f.at != null && w[f.at] === c ? "active" : "idle" }))];
      return [...word("s", s, 20, look), ...word("t", t, 80, look), ...abc.map((c, k) => label("h" + c, x(k) + 18, 168, c, { anchor: "middle" })), ...line("in_s", s, 178), ...line("in_t", t, 222), ...verdictText({ ...f, vy: 300 })];
    },
    article: [
      ["Ideja", `
        <p>Mapa iz slova računa heš, pa iz heša mesto. Ovde je mesto već poznato: ${code("a")} je 0, ${code("b")} je 1, ${code("z")} je 25. To je ${concept("direktno-adresiranje", "direktno adresiranje")}. Tabela „koje slovo, koliko puta“ sadrži sve što je za odgovor važno.</p>`],
      ["Zašto je tačno", `
        <p>Dve reči su anagrami tačno kad se svako slovo u obe javlja isti broj puta. Tabele to zapisuju za svih 26 slova, pa je jednakost tabela isto što i odgovor.</p>`],
      ["Zašto dve tabele, a ne jedna", `
        <p>Poznatiji oblik ima jednu tabelu: prva reč dodaje, druga oduzima, a petlja stane čim nešto padne ispod nule. Ima 26 brojeva manje, i staje ranije kad reči nisu anagrami. Ali kad jesu, mora da ih pročita jednu za drugom, i u merenju je tada sporiji. Brojke su u <a href="#poredjenje">poređenju</a>.</p>
        <p>Verovatno objašnjenje: dva brojača u istom krugu ne zavise jedan od drugog, pa ih procesor obrađuje uporedo. Kod jedne tabele su dva odvojena prolaza, i u drugom još jedna provera po slovu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz, i na kraju 26 poređenja. <b>Memorija, O(1)</b>: 52 broja po 4 bajta, 208 bajtova, ma koliko reči bile dugačke.</p>`],
      ["Zamka: znak van a–z", `
        <p>Za veliko slovo bi ${code("a - b'a'")} otišlo ispod nule. U razvojnoj verziji to prekida program. U optimizovanoj se broj prelije na veliku vrednost, pa ga zaustavi provera granica niza. Pogrešnog odgovora dakle nema, ali nema ni odgovora. Zadatak garantuje mala slova. Bez te garancije uzmi tabelu od 256 mesta za bajtove, ili mapu za znakove.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("zip", "zip")} spaja slova na istom mestu. Staje kad se kraća reč potroši, pa je provera dužine na početku neophodna, a ne samo ubrzanje.</li>
        <li><code>b'a'</code> je bajt 97, i njegov tip je <code>u8</code>. <code>usize::from</code> ga pretvara u indeks bez mogućnosti gubitka.</li>
        <li>Nizovi stalne dužine se porede sa <code>==</code>, član po član.</li></ul>`],
    ],
  });

  LC.start({
    strict: true,
    number: 242, title: "Valid Anagram", difficulty: "Lako", url: "https://leetcode.com/problems/valid-anagram/",
    meta: {
      date: "2026-12-22",
      card: "grupisanje",
      summary: "Da li se jedna reč dobija premeštanjem slova druge.",
      topics: ["Hash table", "Sorting", "Strings"],
      techniques: ["Brute force", "Canonical form", "Counting", "Direct addressing", "Hash table", "Sorting"],
      structures: ["Array", "HashMap", "String", "Vec"],
      rust: ["entry", "match", "match guards", "or_default", "position", "swap_remove", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 12 }, { id: "t", label: "t", size: 12 }],
      presets: [
        { label: "LeetCode 1", values: { s: "anagram", t: "nagaram" } },
        { label: "LeetCode 2", values: { s: "rat", t: "car" } },
        { label: "Zamka: isti skup slova", values: { s: "aab", t: "abb" } },
        { label: "Zamka: isti zbir kodova", values: { s: "ad", t: "bc" } },
        { label: "Loše za precrtavanje", values: { s: "aaaabbbb", t: "bbbbaaaa" } },
        { label: "Različite dužine", values: { s: "voda", t: "dovoz" } },
      ],
      parse(q) {
        const [s, t] = [q.s.trim(), q.t.trim()];
        for (const [name, w] of [["s", s], ["t", t]]) {
          if (!/^[a-z]+$/.test(w)) throw new Error(`${name}: potrebno je bar jedno slovo, i samo mala engleska slova.`);
          if (w.length > MAX_N) throw new Error(`${name}: za prikaz staje najviše ${MAX_N} slova.`);
        }
        return { s, t };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), n = 1 + pick(MAX_N), abc = 1 + pick(26), any = () => String.fromCharCode(97 + pick(abc)), s = range(n).map(any);
        const t = [...s];
        for (let i = n - 1; i > 0; i--) { const j = pick(i + 1); [t[i], t[j]] = [t[j], t[i]]; }
        const kind = pick(4);
        if (kind === 0) t[pick(n)] = any();
        if (kind === 1) for (const i of range(n)) t[i] = any();
        if (kind === 2 && pick(3) === 0 && n < MAX_N) t.push(any());
        return { s: s.join(""), t: t.join("") };
      },
      valid: ({ s, t }, ans) => ans === isAnagram(s, t),
    },
    scenes: [task, cross, sorting, map, counts],
    compare: {
      nLabel: "dužina reči",
      layouts: [["random", "slučajni anagrami"], ["blocks", "dva slova, obrnuto"], ["early", "bez zajedničkog slova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije reči. „Dva slova, obrnuto“ je reč čija je prva polovina jedno slovo a druga drugo, i ista ta reč unazad. U vreme ulazi i oslobađanje obe reči.",
      verdictTitle: "Izabrano: brojači slova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 50000, r = at("random", N), b = at("blocks", N), e = at("early", N), k = at("random", 100);
        const names = { cross_out: "precrtavanje", sorting: "sortiranje", hash_map: "heš mapa" }, kinds = { random: "slučajni anagrami", blocks: "dva slova, obrnuto", early: "bez zajedničkog slova" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((s) => q[s] < q.letter_counts * 0.97).map((s) => `<li>${kinds[l]}, n = ${num(q.n)}: ${names[s]}, ${t(q[s])} prema ${t(q.letter_counts)}</li>`)));
        return `<p>O(n) vremena i stalna memorija od 208 bajtova. Za dva anagrama od ${num(N)} slova treba mu ${t(r.letter_counts)}.</p>
        <ul><li><b>Zašto ne precrtavanje:</b> na slučajnim rečima ${t(r.cross_out)}, a na nezgodnim ${t(b.cross_out)} prema ${t(b.letter_counts)}, dakle ${x(b.cross_out, b.letter_counts)} puta duže.</li>
        <li><b>Zašto ne sortiranje:</b> ${t(r.sorting)}, ${x(r.sorting, r.letter_counts)} puta duže.</li>
        <li><b>Zašto ne heš mapa:</b> ${t(r.hash_map)}, ${x(r.hash_map, r.letter_counts)} puta duže. Ona je pravi izbor tek kad slova nisu samo a–z.</li>
        <li><b>Jedna tabela umesto dve:</b> kad jesu anagrami ${t(r.one_table)} prema ${t(r.letter_counts)}, a kad se razlikuju na prvom slovu ${t(e.one_table)} prema ${t(e.letter_counts)}, jer stane čim naiđe na suvišno slovo.</li>
        <li><b>Osam tabela po reči:</b> za ${num(N)} slova ${t(r.by_eight)} prema ${t(r.letter_counts)}, ali za 100 slova ${t(k.by_eight)} prema ${t(k.letter_counts)}. Zato nije izabrano.</li>
        <li><b>Gde izabrano gubi</b> od ostalih rešenja sa stranice:${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim ulazima nigde."}</li></ul>`;
      },
      article: [
        ["Dopuna: šta ako su dozvoljeni Unicode znaci", `
          <p>Kratak odgovor: tabelu od 26 mesta zameni mapom, a umesto bajtova broji <code>char</code>. To je <a href="#mapa">treće rešenje</a>, bez izmena. Duži odgovor počinje pitanjem šta je jedno slovo.</p>
          <ul><li><b>Bajt nije znak.</b> U UTF-8 zapisu znak ima od jednog do četiri bajta. Uređivanje ili brojanje bajtova zato može da proglasi anagramima reči bez ijednog zajedničkog slova, kao ${code("čš")} i ${code("ġō")}.</li>
          <li><b>Znak nije uvek slovo.</b> Isto ${code("š")} može da bude jedan <code>char</code> (U+0161), ili ${code("s")} iza kog stoji kvačica (U+030C). Izgledaju isto, a mapa ih vidi kao različite. Još gore, od ${code("ša")} u drugom zapisu premeštanjem kvačice nastaje ${code("sǎ")}, i mapa kaže da su to anagrami.</li>
          <li><b>Lek je normalizacija.</b> Obe reči se prvo prevedu u isti zapis, najčešće NFC, u kome je ${code("š")} uvek jedan znak. Standardna biblioteka to nema; postoji paket <code>unicode-normalization</code> (nije meren ovde).</li>
          <li><b>Neka „slova“ nemaju jedan znak ni posle toga</b>, na primer zastave i porodice među emotikonima. Tada se broje grupe znakova, uz paket <code>unicode-segmentation</code> (nije meren ovde), a ključ u mapi je <code>&amp;str</code>.</li>
          <li><b>Pravila jezika</b> nijedna biblioteka ne pogađa sama. Srpsko ${code("nj")} je jedno slovo, a u latinici su to najčešće dva znaka. Da li je ${code("nj")} jedno ili dva slova u anagramu, mora da se dogovori.</li></ul>
          <p>Tabela za sve moguće znakove bi imala preko milion mesta, dakle oko 4,5 MB brojača. Popunjavanje nulama bi trajalo mnogo duže od čitanja kratke reči, pa je mapa tu bolja.</p>`],
        ["Kako se rešenja razlikuju", `
          <table><thead><tr><th>rešenje</th><th>čime se reč zameni</th><th>šta mora da se zna o slovima</th></tr></thead><tbody>
          <tr><td>precrtavanje</td><td>ničim</td><td>da li su dva ista</td></tr>
          <tr><td>sortiranje</td><td>uređenim slovima</td><td>koje je ispred kog</td></tr>
          <tr><td>heš mapa</td><td>brojem po znaku</td><td>heš i jednakost</td></tr>
          <tr><td>brojači slova</td><td>nizom od 26 brojeva</td><td>da su sva između a i z</td></tr></tbody></table>
          <p>Što se više zna o podacima, to je rešenje brže. Isto važi i van ovog zadatka: mapa je dobar početak, a kad se pokaže da je vrednosti malo i da su poznate, zameni je niz.</p>`],
        ["Isto pitanje u programu", `
          <p>„Da li dva spiska imaju isti sadržaj, bez obzira na redosled?“ pita se često: da li izvoz ima iste redove kao baza, da li je test dobio očekivane zapise, da li se korpa promenila. Skup ni tu nije dovoljan ako zapisi smeju da se ponove. Opšti oblik je mapa brojača, a kad spiskovi smeju da se menjaju, uredi oba i uporedi.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Osam tabela.</b> Uzastopna slova idu u različite tabele, pa isto slovo zaredom ne čeka samo sebe. Na dugačkim rečima je brže od izabranog, a na kratkim mnogo sporije, jer se osam tabela svaki put popuni nulama i sabere. Kod je i duži. Za reči do 50.000 slova razlika je dvadesetak mikrosekundi.</li>
          <li><b>Proizvod prostih brojeva.</b> Svako slovo dobije prost broj, a reč njihov proizvod. Lepo, ali proizvod ne staje ni u 128 bita već za nekoliko desetina slova, a sa prelivanjem više nije sigurno tačno.</li>
          <li><b>Zbir slučajnih brojeva po slovu.</b> Isto, sa sabiranjem: brzo, ali može da pogreši. Ima smisla samo kao brza prva provera.</li>
          <li><b>Stablo umesto mape</b> (<code>BTreeMap</code>). Radi isto kao mapa, uz uređene ključeve koji ovde ničemu ne služe.</li></ul>`],
      ],
    },
  });
})();
