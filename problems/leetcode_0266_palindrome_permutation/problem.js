// Palindrome Permutation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 9, ABC = "abcdefghijklmnopqrstuvwxyz";

  // ---------- račun ----------
  const times = (s, c) => [...s].filter((x) => x === c).length;
  const alphabet = (s) => [...new Set(s)].sort();
  const oddOf = (s) => alphabet(s).filter((c) => times(s, c) % 2);
  /** Redni brojevi slova, uređeni po slovu. */
  const order = (s) => range(s.length).sort((a, b) => (s[a] < s[b] ? -1 : s[a] > s[b] ? 1 : a - b));
  const list = (cs) => cs.map(code).join(", ").replace(/, ([^,]*)$/, " i $1");
  /** Završna rečenica: isto pravilo u svim scenama. */
  const verdict = (k) => (k === 0 ? "Sva slova imaju para, pa je odgovor <b>true</b>." : k === 1 ? "Jedno slovo bez para staje u sredinu, pa je odgovor <b>true</b>." : `Slova bez para je ${k}, a sredina je samo jedna. Odgovor je <b>false</b>.`);

  // ---------- crtanje ----------
  const CW = 54, STEP = 62, H = 44;
  const X = (i, n) => (W - n * STEP) / 2 + i * STEP + 4;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  const row = (s, y, look) => [...s].map((c, i) => mark.cell("s" + i, X(i, s.length), y, CW, H, c, { state: look(i) }));
  const verdictText = (f, y) => (f.answer == null ? [] : [mark.text("v", W / 2, y, f.answer ? "može palindrom" : "ne može palindrom", { anchor: "middle", cls: "strong", size: 18 })]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Parovi idu na krajeve, a sredina je samo jedna", height: 300,
    lead: "Data je reč od malih engleskih slova. Da li njena slova mogu da se <b>premeste</b> tako da nastane palindrom, reč koja se isto čita sa obe strane?",
    frames({ s }) {
      const n = s.length, at = {}, f = [], odd = oddOf(s);
      f.push({ at: {}, say: `Slova reči ${code(s)} treba rasporediti na ${n} ${plural(n, "mesto", "mesta", "mesta")}. U palindromu su prvo i poslednje mesto ista, drugo i pretposlednje ista, i tako do sredine.` });
      let from = 0;
      for (const c of alphabet(s)) {
        const own = range(n).filter((i) => s[i] === c);
        for (let k = 0; k + 1 < own.length; k += 2) {
          at[own[k]] = from; at[own[k + 1]] = n - 1 - from;
          f.push({ at: { ...at }, now: [own[k], own[k + 1]], say: from === 0 ? `Dva slova ${code(c)} čine par, i staju na dva suprotna kraja.` : k ? `Od slova ${code(c)} ima još jedan par. Ide jedno mesto bliže sredini.` : `Par slova ${code(c)} ide na sledeća dva suprotna mesta.` });
          from++;
        }
      }
      const rest = range(n).filter((i) => at[i] == null), ok = odd.length < 2;
      if (rest.length === 1) at[rest[0]] = from;
      f.push({ at: { ...at }, now: ok ? rest : [], lost: ok ? [] : rest, answer: ok, say: !rest.length ? `Sva slova su u parovima, i sva su smeštena. Odgovor je <b>true</b>.` : ok ? `Ostalo je jedno ${code(s[rest[0]])}, i jedno mesto, u sredini. Ono nema svoje ogledalo, pa sme da primi bilo šta. Odgovor je <b>true</b>.${times(s, s[rest[0]]) > 1 ? ` Zapazi da se ${code(s[rest[0]])} javlja ${times(s, s[rest[0]])} puta: neparan broj ne znači jedan.` : ""}` : `Bez para su ostala slova ${list(odd)}. ${n % 2 ? "Sredina može da primi samo jedno od njih" : "Reč parne dužine nema ni srednje mesto"}, a sva ostala mesta traže dva ista slova. Odgovor je <b>false</b>, ma kako se slova premeštala.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length;
      return [label("a", 24, 24, "slova koja čekaju"), label("b", 24, 134, "mesta u palindromu"),
        ...range(n).map((i) => mark.cell("m" + i, X(i, n), 150, CW, H, "", { state: "ghost" })),
        ...[...s].map((c, i) => mark.cell("s" + i, X(f.at[i] ?? i, n), f.at[i] == null ? 40 : 150, CW, H, c, { state: f.lost?.includes(i) ? "compare" : f.answer ? "found" : f.now?.includes(i) ? "active" : f.at[i] != null ? "seen" : "idle" })), ...verdictText(f, 250)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ne traži se sam palindrom, nego samo da li postoji. Primeri sa LeetCode-a: ${code("code")} je ${code("false")}, ${code("aab")} je ${code("true")} (${code("aba")}), a ${code("carerac")} je ${code("true")}, jer već jeste ${concept("palindrom", "palindrom")}.</p>`],
      ["Ključno zapažanje", `
        <p>Svako mesto osim srednjeg ima ogledalo, i na oba mora da stoji isto slovo. Slova se zato troše <b>po dva</b>. Slovo kog ima paran broj puta potroši se do kraja. Od slova kog ima neparan broj puta uvek ostane jedno, i ono može samo u sredinu.</p>
        <p>Palindrom dakle postoji tačno kad je najviše <b>jedno</b> slovo neparno. Sam broj pojavljivanja nije bitan, nego samo njegova ${concept("parnost", "parnost")}.</p>`],
      ["Zašto važi u oba smera", `
        <ul><li><b>Ako su dva slova neparna, ne može.</b> Od oba ostane po jedno, a mesto bez ogledala je najviše jedno.</li>
        <li><b>Ako je neparno najviše jedno, može.</b> Animacija ga upravo slaže: parovi od krajeva ka sredini, pa preostalo slovo, ako ga ima.</li></ul>`],
      ["Dužina ne mora da se proverava", `
        <p>Zbir svih pojavljivanja je dužina reči. Kad je dužina parna, neparnih slova je 0, 2, 4…, a kad je neparna 1, 3, 5… Zato je uslov „najviše jedno“ dovoljan za obe: kod parne dužine tačno jedno neparno slovo ne može ni da se desi.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Neparno nije isto što i „jednom“.</b> ${code("aaabb")} može: ${code("ababa")}.</li>
        <li><b>Neparno nije ni „bez ijednog para“.</b> U ${code("aaabbb")} oba slova imaju par, a palindroma nema.</li>
        <li><b>Ne proverava se da li je reč palindrom</b>, nego da li od nje može da postane.</li></ul>
        <p>Ograničenja: od 1 do 5000 malih engleskih slova.</p>`],
    ],
  };

  // ---------- 1. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "1. Sortiranje", name: "Sortiranje", file: "sorting", technique: ["Sorting"], title: "Jednaka slova stanu zajedno", height: 260,
    time: "O(n log n)", space: "O(1)",
    lead: "Kad se slova urede po abecedi, jednaka čine neprekidne grupe. Treba samo pogledati koliko grupa ima neparnu dužinu.",
    pro: "Bez tabele, i radi za sve što ume da se uredi", con: "Uređuje cele grupe, a potrebna je samo parnost njihove dužine",
    why: [["Prednost", "Radi za bilo kakve vrednosti koje mogu da se porede, bez pretpostavke o azbuci."], ["Mana", "Na slučajnim slovima je mnogo sporije od svakog brojanja u tabeli."]],
    frames({ s }) {
      const word = order(s).map((i) => s[i]).join(""), f = [], groups = alphabet(s);
      f.push({ sorted: false, done: 0, odd: 0, hl: ["let mut letters = s.into_bytes();"], say: "Reč je predata funkciji, pa sme da je menja. Pretvara se u bajtove, jer se slova u tekstu ne mogu premeštati direktno." });
      f.push({ sorted: true, done: 0, odd: 0, hl: ["letters.sort_unstable();"], say: `Uređena slova: ${code(word)}. Jednaka su sada jedno do drugog${groups.length > 1 ? `, i ima ${groups.length} ${plural(groups.length, "grupa", "grupe", "grupa")}` : ", sva u jednoj grupi"}.` });
      let done = 0, odd = 0;
      groups.forEach((c, k) => {
        const len = times(s, c), bad = len % 2;
        done += len; odd += bad;
        f.push({ sorted: true, done, len, bad, odd, hl: ["let groups = letters.chunk_by(|a, b| a == b);", "filter(|group| group.len() % 2 == 1)"], say: `Grupa ${code(c)} ima ${len} ${plural(len, "slovo", "slova", "slova")}. ${bad ? `To je neparno, pa jedno ostaje bez para${odd > 1 ? `. To je već ${odd}. takvo slovo` : ""}.` : k === 0 ? "To je parno, pa se cela grupa podeli u parove i ne smeta." : "Parno, ne smeta."}` });
      });
      f.push({ sorted: true, done, odd, answer: odd < 2, hl: ["odd <= 1"], say: verdict(odd) });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, o = f.sorted ? order(s) : range(n), bad = oddOf(s);
      return [label("a", 24, 40, f.sorted ? "letters, uređeno" : "letters"), ...o.map((j, k) => mark.cell("s" + j, X(k, n), 60, CW, H, s[j], { state: f.answer != null ? (bad.includes(s[j]) ? (f.answer ? "found" : "compare") : "seen") : f.len && k >= f.done - f.len && k < f.done ? (f.bad ? "compare" : "active") : k < f.done ? "seen" : "idle" })),
        middle("o", 150, `neparnih grupa: ${f.odd}`), ...verdictText(f, 210)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „koliko ima kog slova“ postaje pitanje „koliko je duga koja grupa“, a za to je dovoljan jedan prolaz kroz uređen niz. Isti prvi korak ima i ${problem("0242_valid_anagram", "Valid Anagram")}, ali se tamo porede dve uređene reči, a ovde se jedna deli na grupe.</p>`],
      ["Zašto je tačno", `
        <p>U uređenom nizu između dva jednaka slova ne može da stoji drugačije. Svaka grupa zato sadrži <b>sva</b> pojavljivanja svog slova, i njena dužina je njihov broj.</p>
        <p>Bez uređivanja to ne važi: u ${code("aba")} bi bile tri grupe po jedno slovo, i odgovor bi bio pogrešan.</p>`],
      ["Može i u parovima", `
        <p>Umesto grupa, uređena slova mogu da se čitaju po dva: ako su susedna ista, preskoči oba, a ako nisu, prvo je bez para. Rezultat je isti, a grupe se lakše čitaju u kodu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog sortiranja; prolaz posle njega je O(n). <b>Memorija, O(1)</b>: <code>sort_unstable</code> uređuje u mestu, a reč je već vlasništvo funkcije.</p>
        <p>Vreme mnogo zavisi od ulaza. Već uređena reč ili reč od jednog slova prepozna se u jednom prolazu, pa je tada ovo rešenje uporedivo sa tabelom brojača.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chunk-by", "chunk_by")} deli isečak na najduže delove u kojima za svaka dva <b>susedna</b> važi uslov. Delovi su pogledi u isti niz, ništa se ne kopira.</li>
        <li><code>filter(...).count()</code> prolazi do kraja. Da se stane na drugoj neparnoj grupi, moglo bi <code>.nth(1).is_none()</code>. To je kraće za računar, ali teže za čitanje.</li></ul>`],
    ],
  };

  // ---------- 2. skup ----------
  const set = {
    id: "skup", tab: "2. Skup bez para", name: "Skup bez para", file: "unpaired_set", technique: ["Hash table", "Parity"], title: "Drugo pojavljivanje poništi prvo", height: 300,
    time: "O(n)", space: "O(σ)",
    lead: "U skupu stoje slova koja čekaju svog para. Novo slovo uđe i čeka. Ako isto takvo već čeka, par je potpun i ono izlazi.",
    pro: "Radi za bilo koje znakove, ne samo za a–z", con: "Za svako slovo računa heš, pa je u merenju najsporije",
    why: [["Prednost", "Čita se kao opis pravila, i bez izmene prima Unicode."], ["Mana", "Za 26 poznatih slova skup je mnogo skuplji od jednog broja."]],
    frames({ s }) {
      const f = [], set = [];
      let told = false, back = new Set();
      f.push({ at: -1, set: [], hl: ["let mut unpaired = HashSet::new();"], say: `Skup ${code("unpaired")} je prazan: nijedno slovo još ne čeka par.` });
      [...s].forEach((c, i) => {
        const k = set.indexOf(c);
        if (k < 0) {
          set.push(c);
          f.push({ at: i, set: [...set], now: c, hl: ["if !unpaired.insert(letter) {"], say: i === 0 ? `Slova ${code(c)} u skupu nema. ${code("insert")} ga doda i vrati ${code("true")}. Sada čeka.` : back.has(c) ? `Slovo ${code(c)} je ranije već našlo par i izašlo, pa ovo, ${times(s.slice(0, i + 1), c)}. po redu, ponovo čeka.` : `Slovo ${code(c)} ulazi i čeka par.` });
        } else {
          set.splice(k, 1); back.add(c);
          f.push({ at: i, set: [...set], hl: ["unpaired.remove(&letter);"], say: told ? `Slovo ${code(c)} već čeka. Par je potpun, i ono izlazi.` : `Jedno ${code(c)} već čeka u skupu, pa ${code("insert")} ne doda ništa i vrati ${code("false")}. Ovo mu je par, i slovo izlazi iz skupa.` });
          told = true;
        }
      });
      f.push({ at: s.length, set: [...set], answer: set.length < 2, hl: ["unpaired.len() <= 1"], say: `${set.length ? `Na kraju ${plural(set.length, "čeka", "čekaju", "čeka")}: ${list([...set].sort())}.` : "Skup je na kraju prazan."} ${verdict(set.length)}` });
      return f;
    },
    draw(f, { s }) {
      return [label("a", 24, 30, "s"), ...row(s, 40, (i) => (i === f.at ? "active" : i < f.at ? "seen" : "idle")), label("b", 24, 124, f.set.length ? "unpaired" : "unpaired: prazan"),
        ...f.set.map((c, i) => mark.cell("u" + c, X(i, Math.max(f.set.length, 1)), 140, CW, H, c, { state: f.answer != null ? (f.answer ? "found" : "compare") : c === f.now ? "active" : "idle" })),
        middle("k", 214, `čeka par: ${f.set.length}`), ...verdictText(f, 262)];
    },
    article: [
      ["Ideja", `
        <p>Tačan broj slova nikome ne treba, pa se i ne pamti. Pamti se samo da li je do sada bilo parno (slova nema u skupu) ili neparno (čeka u skupu). Svako novo slovo promeni jedno u drugo.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog pročitanog slova važi: u skupu su <b>tačno</b> ona slova koja su se do tada javila neparan broj puta. Na početku je to prazan skup. Novo slovo menja parnost samo sebi, a baš to radi ulazak ili izlazak. Zato tvrdnja važi i na kraju reči.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <p>Kad slova nisu samo a–z. Petlja ide kroz <code>chars()</code>, pa je ${code("č")} jedno slovo, iako zauzima dva bajta. Rešenje koje broji bajtove bi za reč ${code("č")} našlo dva neparna bajta i pogrešno vratilo ${code("false")}; test u projektu proverava baš to.</p>
        <p>Šta sve može da bude „jedno slovo“ u Unicode-u objašnjeno je uz ${problem("0242_valid_anagram", "zadatak 242")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku, uz dve operacije sa skupom kod svakog drugog slova: neuspeo <code>insert</code>, pa <code>remove</code>. <b>Memorija, O(σ)</b>, gde je σ broj različitih znakova.</p>
        <p>Složenost je bolja nego kod sortiranja, a vreme nije. Na 5000 slova računanje heševa ukupno košta više nego celo sortiranje.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>insert</code> vraća <code>true</code> kad je vrednost nova. Zato ne treba prethodno <code>contains</code>.</li>
        <li><code>remove</code> prima pozajmljenu vrednost, <code>&amp;letter</code>, jer za traženje ne mora da je preuzme. Vidi ${concept("hashset", "HashSet")}.</li></ul>`],
    ],
  };

  // ---------- 3. brojači ----------
  const counts = {
    id: "brojaci", tab: "3. Brojači slova", name: "Brojači slova", file: "letter_counts", technique: ["Counting", "Direct addressing"], title: "Prvo prebroji, pa gledaj parnost", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Tabela od 26 brojača kaže koliko kog slova ima. Tek na kraju se za svaki brojač pita da li je neparan.",
    pro: "Zna i tačne brojeve, koji trebaju već u sledećem zadatku", con: "Pamti više nego što se pita, i mora još jednom kroz tabelu",
    why: [["Prednost", "Isti obrazac kao u drugim zadacima sa slovima, lako se čita i proširuje."], ["Mana", "Kad se isto slovo ponavlja zaredom, svako povećanje čeka prethodno."]],
    frames({ s }) {
      const f = [], abc = alphabet(s), odd = oddOf(s), seen = new Set();
      f.push({ n: 0, hl: ["let mut count = [0_u32; 26];"], say: `Tabela sa 26 nula. Crtaju se samo slova koja postoje u reči; ${26 - abc.length} ostalih do kraja ostaje na nuli, a nula je parna.` });
      [...s].forEach((c, i) => {
        const k = times(s.slice(0, i + 1), c);
        f.push({ n: i + 1, at: i, hl: ["count[usize::from(letter - b'a')] += 1;"], say: i === 0 ? `Slovo ${code(c)} minus ${code("a")} je ${ABC.indexOf(c)}, i to je indeks u tabeli. Brojač postaje 1.` : seen.has(c) ? `${code(c)}: ${k}.` : `Prvo ${code(c)}, brojač je 1.` });
        seen.add(c);
      });
      f.push({ n: s.length, check: true, answer: odd.length < 2, hl: ["count.iter().filter(|&&times| times % 2 == 1).count() <= 1"], say: `Sada se gleda parnost svih 26 brojača. ${odd.length ? `Neparno: ${odd.map((c) => `${code(c)} (${times(s, c)})`).join(", ")}. ` : ""}${verdict(odd.length)}` });
      return f;
    },
    draw(f, { s }) {
      const abc = alphabet(s), k = abc.length;
      return [label("a", 24, 30, "s"), ...row(s, 40, (i) => (i === f.at ? "active" : i < f.n ? "seen" : "idle")), label("b", 24, 124, "count"),
        ...abc.flatMap((c, i) => { const v = times(s.slice(0, f.n), c); return [label("h" + c, X(i, k) + CW / 2, 146, c, { anchor: "middle" }), mark.cell("c" + c, X(i, k), 154, CW, 40, v, { state: f.check ? (v % 2 ? (f.answer ? "found" : "compare") : "seen") : f.at != null && s[f.at] === c ? "active" : "idle" })]; }), ...verdictText(f, 250)];
    },
    article: [
      ["Ideja", `
        <p>${concept("prebrojavanje", "Prebrojavanje")} sa ${concept("direktno-adresiranje", "direktnim adresiranjem")}: slovo se pretvori u broj od 0 do 25 i odmah pokaže svoje mesto. Tabela je ista kao u ${problem("0242_valid_anagram", "zadatku 242")}, samo je pitanje na kraju drugačije: ne da li su dve tabele iste, nego koliko u jednoj ima neparnih.</p>`],
      ["Zašto je tačno", `
        <p>Tabela na kraju sadrži tačan broj svakog slova, a pravilo iz zadatka pita samo koliko je takvih brojeva neparno.</p>`],
      ["Može i u jednom prolazu", `
        <p>Uz svako povećanje može odmah da se popravi i broj neparnih: ako je brojač postao neparan, plus jedan, inače minus jedan. Prolaz kroz tabelu tada nije potreban, ali se svako slovo plaća skuplje. Tabela ima samo 26 mesta, pa se to za duge reči ne isplati.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz kroz reč i 26 provera. <b>Memorija, O(1)</b>: 26 brojeva po 4 bajta, dakle 104 bajta.</p>`],
      ["Zašto uređena reč smeta", `
        <p>U merenju je na uređenoj reči sporije nego na slučajnoj. Verovatno objašnjenje: jednaka slova zaredom povećavaju <b>isti</b> brojač, pa svako povećanje mora da sačeka da prethodno bude upisano. Kod različitih slova procesor može da radi na nekoliko brojača uporedo.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>filter(|&amp;&amp;times| ...)</code>: <code>iter()</code> daje <code>&amp;u32</code>, a <code>filter</code> to još jednom pozajmi. Dva znaka <code>&amp;</code> u obrascu skinu obe pozajmice.</li>
        <li><code>b'a'</code> je bajt 97. Razlika je <code>u8</code>, a <code>usize::from</code> je pretvara u indeks bez mogućnosti gubitka.</li></ul>`],
    ],
  };

  // ---------- 4. maska ----------
  const BW = 27, BX = (W - 26 * BW) / 2, bitX = (k) => BX + (25 - k) * BW;
  const mask = {
    id: "maska", tab: "4. Maska parnosti", name: "Maska parnosti", file: "parity_mask", best: true, technique: ["Bitmask", "Parity", "XOR"], title: "Svako slovo obrne svoj bit", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Od svakog brojača je potreban samo poslednji bit: paran ili neparan. Svih 26 takvih bitova staje u jedan broj, a slovo svoj bit obrne jednom XOR naredbom.",
    pro: "Najbrže od četiri čim reč ima desetak slova, a stanje je jedan broj od 4 bajta", con: "Radi samo za azbuku koja staje u broj, i ne zna koliko kog slova ima",
    why: [["Zašto je izabrano", "Ista složenost kao brojači, a manje posla po slovu. Nema tabele u memoriji ni prolaza kroz nju."], ["Ključ", "Pravilo pita samo za parnost, a parnost je jedan bit."]],
    frames({ s }) {
      const f = [], on = new Set();
      let up = false, down = false;
      f.push({ at: -1, on: [], hl: ["let mut odd = 0_u32;"], say: `Broj ${code("odd")} je nula. Njegov bit 0 pripada slovu ${code("a")}, bit 25 slovu ${code("z")}. Najniži bit je desno, pa su slova na slici ispisana unazad.` });
      [...s].forEach((c, i) => {
        const k = ABC.indexOf(c), was = on.has(c);
        if (was) on.delete(c); else on.add(c);
        f.push({ at: i, on: [...on], bit: k, hl: ["odd ^= 1 << (letter - b'a');"], say: was ? (down ? `Bit ${k}, slovo ${code(c)}: nazad na 0.` : `Bit ${k} je već 1, jer se ${code(c)} javilo neparan broj puta. XOR sa jedinicom ga vrati na 0: ovo pojavljivanje je par.`) : up ? `Slovo ${code(c)}, bit ${k}: 0 postaje 1.` : `Slovo ${code(c)} je bit ${k}. Izraz ${code("1 << " + k)} ima jedinicu samo tu, pa XOR obrne taj bit, a ostalih 25 ne dira. Sada je 1: neparno.` });
        if (was) down = true; else up = true;
      });
      const left = [...on].sort();
      f.push({ at: s.length, on: [...on], answer: on.size < 2, hl: ["odd.count_ones() <= 1"], say: `Broj jedinica je ${on.size}${on.size ? `: ${list(left)}` : ""}. ${verdict(on.size)}` });
      return f;
    },
    draw(f, { s }) {
      return [label("a", 24, 30, "s"), ...row(s, 40, (i) => (i === f.at ? "active" : i < f.at ? "seen" : "idle")), label("b", 24, 122, "odd, 26 bitova"),
        ...range(26).flatMap((k) => { const one = f.on.includes(ABC[k]); return [label("h" + k, bitX(k) + BW / 2 - 1, 150, ABC[k], { anchor: "middle" }), mark.cell("b" + k, bitX(k), 158, BW - 2, 34, one ? 1 : 0, { size: 16, state: f.answer != null && one ? (f.answer ? "found" : "compare") : k === f.bit ? "active" : one ? "seen" : "dim" })]; }),
        middle("k", 222, `jedinica: ${f.on.length}`), ...verdictText(f, 266)];
    },
    article: [
      ["Ideja", `
        <p>Uzmi tabelu brojača i od svakog broja zadrži samo poslednji bit. Ostaje 26 bitova, a oni staju u jedan <code>u32</code>. To je ${concept("bitmaska", "bitmaska")}, skup slova bez para zapisan kao broj: isti skup kao u <a href="#skup">prethodnom rešenju</a>, samo bez heša.</p>`],
      ["Zašto baš XOR", `
        <p>Povećanje broja za jedan uvek obrne njegov poslednji bit: paran postane neparan i obrnuto. ${concept("xor", "XOR")} sa jedinicom radi isto to. Pošto <code>1 &lt;&lt; k</code> ima jedinicu samo na mestu k, drugih 25 bitova ostaje kako je bilo.</p>
        <p>Sabiranje ne bi moglo da ga zameni. Kod drugog slova ${code("a")} bi <code>odd + 1</code> preneo jedinicu na bit slova ${code("b")}.</p>`],
      ["Kraj: broj jedinica", `
        <p><code>count_ones</code> kaže koliko slova nema para. Isto pitanje može i bez brojanja: <code>odd &amp; (odd - 1)</code> briše najnižu jedinicu, pa je rezultat nula tačno kad je jedinica bila najviše jedna. Tu čeka zamka: za <code>odd = 0</code> oduzimanje ode ispod nule i u razvojnoj verziji prekine program. Vidi ${concept("brisanje-najnizeg-bita", "Clearing the lowest set bit")}.</p>`],
      ["Zamka: XOR samih kodova slova", `
        <p>Primamljivo je XOR-ovati same bajtove, kao u zadatku ${problem("0136_single_number", "Single Number")}, i gledati da li je ostala nula ili jedno slovo. To nije tačno. Kodovi slova dele bitove, pa se i različita slova ponište: za ${code("abdg")} je XOR kodova 0, a nijedno slovo nema para. Pomeranje <code>1 &lt;&lt; k</code> svakom slovu da <b>svoj</b> bit, i zato se ne mešaju.</p>`],
      ["Zamka: slovo van a–z", `
        <p>Zadatak garantuje mala slova. Bez te garancije bi veliko ${code("A")} dalo pogrešan pomeraj. Razvojna verzija tada prekine program. Optimizovana ne prekida, nego uzme samo donjih pet bitova pomeraja, i ${code("A")} završi na istom bitu kao ${code("a")}: odgovor stigne, ali možda pogrešan. Tabela brojača bi u istom slučaju bar prijavila indeks van granica.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: oduzimanje, pomeranje i XOR po slovu. <b>Memorija, O(1)</b>: jedan broj, koji sve vreme stoji u registru. Zato nema ni čekanja na memoriju, koje kod tabele nastaje kad se isto slovo ponavlja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1 &lt;&lt; (letter - b'a')</code>: jedinica dobija tip <code>u32</code> od promenljive levo, a pomeraj sme da bude <code>u8</code>. Vidi ${concept("pomeranje-bitova", "Bit shifts")}.</li>
        <li><code>u32</code> ima 32 mesta, dovoljno za 26 slova. Za velika i mala zajedno treba 52, dakle <code>u64</code>.</li>
        <li>Metoda ${concept("trailing-zeros-i-count-ones", "count_ones")} postoji na svim celim brojevima.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 266, title: "Palindrome Permutation", difficulty: "Lako", url: "https://leetcode.com/problems/palindrome-permutation/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: pitanje da li reč može da postane palindrom je zagonetka; brojanje po ključu je već na kartici za grupisanje",
      summary: "Da li se od svih slova reči, u drugom redosledu, može složiti palindrom.",
      topics: ["Bit manipulation", "Palindrome", "Strings"],
      techniques: ["Bitmask", "Counting", "Direct addressing", "Hash table", "Parity", "Sorting", "XOR"],
      structures: ["Array", "HashSet", "String"],
      rust: ["Bit shifts", "chunk_by", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 14 }],
      presets: [
        { label: "Zamka: neparno, a tri puta", values: { s: "caaracr" } },
        { label: "LeetCode 1", values: { s: "code" } },
        { label: "LeetCode 2", values: { s: "aab" } },
        { label: "LeetCode 3", values: { s: "carerac" } },
        { label: "Zamka: dva neparna, oba sa parom", values: { s: "aaabbb" } },
        { label: "Sve u parovima", values: { s: "kopokp" } },
      ],
      parse(q) {
        const s = q.s.trim();
        if (!/^[a-z]+$/.test(s)) throw new Error("s: potrebno je bar jedno slovo, i samo mala engleska slova.");
        if (s.length > MAX_N) throw new Error(`s: za prikaz staje najviše ${MAX_N} slova. Zadatak dozvoljava do 5000.`);
        return { s };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), n = 1 + pick(MAX_N), abc = 1 + pick(pick(3) ? 4 : 26);
        return { s: range(n).map(() => ABC[pick(abc)]).join("") };
      },
      /** Nezavisno od scena: iz uređene reči se izbrišu svi parovi. */
      valid: ({ s }, ans) => ans === [...s].sort().join("").replace(/(.)\1/g, "").length <= 1,
    },
    scenes: [task, sorting, set, counts, mask],
    compare: {
      nLabel: "dužina reči",
      layouts: [["random", "slučajna slova"], ["sorted", "uređena slova"], ["same", "jedno slovo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiju reč. „Jedno slovo“ je isto slovo ponovljeno n puta. U vreme ulazi i oslobađanje reči.",
      verdictTitle: "Izabrano: maska parnosti",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const N = 5000, r = at("random", N), o = at("sorted", N), m = at("same", N), b = at("random", 3);
        const names = { sorting: "sortiranje", unpaired_set: "skup", letter_counts: "brojači" }, kinds = { random: "slučajna slova", sorted: "uređena slova", same: "jedno slovo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] < q.parity_mask * 0.97).map((k) => `<li>${kinds[l]}, n = ${num(q.n)}: ${names[k]}, ${t(q[k])} prema ${t(q.parity_mask)}</li>`)));
        return `<p>O(n) vremena, a celo stanje je jedan broj od 4 bajta. Za ${num(N)} slova treba mu ${t(r.parity_mask)}.</p>
        <ul><li><b>Zašto ne brojači:</b> ${t(r.letter_counts)}, ${x(r.letter_counts, r.parity_mask)} puta duže, a na uređenim slovima ${x(o.letter_counts, o.parity_mask)} puta.</li>
        <li><b>Zašto ne sortiranje:</b> ${t(r.sorting)}, ${x(r.sorting, r.parity_mask)} puta duže. Kad je cela reč jedno slovo, razlika padne na ${x(m.sorting, m.parity_mask)} puta.</li>
        <li><b>Zašto ne skup:</b> ${t(r.unpaired_set)}, ${x(r.unpaired_set, r.parity_mask)} puta duže. On je pravi izbor kad slova nisu samo a–z.</li>
        <li><b>Kratke reči:</b> za tri slova ${t(b.parity_mask)} prema ${t(b.letter_counts)} kod brojača i ${t(b.sorting)} kod sortiranja.</li>
        <li><b>Gde izabrano gubi:</b>${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim ulazima nigde."}</li></ul>`;
      },
      article: [
        ["Šta se pamti o svakom slovu", `
          <table><thead><tr><th>rešenje</th><th>šta zna na kraju</th><th>gde to stoji</th></tr></thead><tbody>
          <tr><td>sortiranje</td><td>sva slova, uređena</td><td>u samoj reči</td></tr>
          <tr><td>brojači</td><td>koliko kog slova ima</td><td>26 brojeva</td></tr>
          <tr><td>skup</td><td>koja slova su bez para</td><td>heš tabela</td></tr>
          <tr><td>maska</td><td>koja slova su bez para</td><td>26 bitova u jednom broju</td></tr></tbody></table>
          <p>Pitanje traži samo treći red tabele. Maska pamti tačno toliko, i ništa preko toga.</p>`],
        ["Zašto se ne može stati ranije", `
          <p>U zadatku 242 petlja može da stane na prvom suvišnom slovu. Ovde ne može: dok ima nepročitanih slova, svako od njih može nekom da bude par. Reč ${code("abcabc")} na polovini ima tri slova bez para, a na kraju nijedno.</p>
          <p>Siguran prekid postoji tek kad je slova bez para više nego preostalih slova uvećanih za jedan. Pošto bez para može da bude najviše 26 slova, to se može desiti samo na poslednjih dvadeset pet slova, pa provera u svakom koraku košta više nego što uštedi.</p>`],
        ["Kad su brojači ipak bolji", `
          <p>Ako odmah posle treba i <b>sastaviti</b> palindrom, sama parnost nije dovoljna: mora da se zna koliko parova ima svako slovo. To je ${problem("0267_palindrome_permutation_2", "sledeći zadatak")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Isprobavanje svih redosleda.</b> Najdoslovnije čitanje zadatka, O(n · n!). Već za 13 različitih slova je to preko šest milijardi redosleda. U testovima služi kao uzor za reči do sedam slova.</li>
          <li><b>Traženje para za svako slovo</b> i precrtavanje, O(n²). Isti postupak je prikazan kod zadatka 242.</li>
          <li><b>26 prolaza kroz reč</b>, po jedan za svako slovo azbuke. Ne treba tabela, ali se reč čita 26 puta.</li>
          <li><b>Mapa brojača</b> umesto tabele. Ima cenu skupa, a zna više nego što se pita.</li></ul>`],
      ],
    },
  });
})();
