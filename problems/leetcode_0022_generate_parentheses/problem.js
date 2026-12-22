// Generate Parentheses: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const wordsN = (n) => `${n} ${plural(n, "zapis", "zapisa", "zapisa")}`;
  const pairsN = (n) => `${n} ${plural(n, "par", "para", "parova")}`;
  const CATALAN = [1, 1, 2, 5, 14];

  /** Svi ispravni zapisi po abecedi, jer je ( ispred ). */
  const solve = (n, open = n, close = n, text = "") => (close === 0 ? [text] : [...(open ? solve(n, open - 1, close, text + "(") : []), ...(close > open ? solve(n, open, close - 1, text + ")") : [])]);
  const opens = (t) => [...t].filter((c) => c === "(").length;
  /** Prvo mesto na kom dubina padne ispod nule, ili -1. */
  const failAt = (t) => { let d = 0; for (let i = 0; i < t.length; i++) if ((d += t[i] === "(" ? 1 : -1) < 0) return i; return -1; };

  // ---------- zajedničko crtanje ----------
  const CW = 50, STEP = 56;
  const counter = (text) => mark.text("count", W / 2, 30, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const X = (i, len) => (W - (len * STEP - 6)) / 2 + i * STEP;
  /** Mesta za znakove; neispisana su prazna. */
  const cells = (text, len, y, state) => Array.from({ length: len }, (_, i) => mark.cell("c" + i, X(i, len), y, CW, 44, text[i] ?? "", { size: 22, state: i < text.length ? state(i) : "ghost" }));
  /** Dubina kao brdo: ( je korak gore, a ) korak dole. Nula je isprekidana osnova. */
  function hill(text, len, base, bad = -1) {
    const H = Math.min(21, 120 / len), m = [mark.text("d0", 14, base + 5, "dubina 0", { cls: "label", size: 14 })];
    for (let i = 0; i < len; i++) m.push(mark.link("b" + i, X(i, len) + 18, base, X(i, len) + 32, base, { state: "dim" }));
    let d = 0;
    [...text].forEach((c, i) => {
      const next = d + (c === "(" ? 1 : -1);
      m.push(mark.link("m" + i, X(i, len) - 3, base - d * H, X(i + 1, len) - 3, base - next * H, { state: i === bad ? "compare" : "active" }));
      d = next;
    });
    return m;
  }
  /** Nađeni zapisi, po sedam u redu; ključ je sam zapis. */
  const list = (words, y, state) => words.map((w, k) => mark.cell("w" + w, 20 + (k % 7) * 104, y + Math.floor(k / 7) * 42, 98, 34, w, { size: 16, state: state(w, k) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 370,
    lead: "Dat je broj <code>n</code>. Vrati <b>sve</b> ispravne zapise koji se mogu složiti od n parova okruglih zagrada.",
    frames({ n }) {
      const all = solve(n), f = [], bad = ")" + "(".repeat(n) + ")".repeat(n - 1);
      f.push({ text: "", words: [], say: `Na raspolaganju je ${pairsN(n)} zagrada, dakle ${2 * n} ${plural(2 * n, "znak", "znaka", "znakova")}: ${n} ${plural(n, "otvorena", "otvorene", "otvorenih")} i isto toliko zatvorenih. Pitanje je kojim redom mogu da stoje.` });
      f.push({ text: all[0], words: [], say: `Na primer ovako: ${code(all[0])}. Ispod se vidi <b>dubina</b>, to jest koliko je zagrada u tom trenutku otvoreno. Otvorena zagrada je korak gore, a zatvorena korak dole. Ispravan zapis je brdo koje nikad ne silazi ispod osnove i na kraju se na nju vrati.` });
      f.push({ text: bad, bad: 0, words: [], say: `A ovako ne može: ${code(bad)}. Broj zagrada je dobar, ali prva zatvara nešto što nije ni otvoreno, pa dubina padne ispod nule. <b>Jednak broj</b> otvorenih i zatvorenih dakle nije dovoljan, bitan je i redosled.` });
      f.push({ text: "", words: all, answer: all, sum: `ukupno: ${all.length}`, say: `Za n = ${n} ${plural(all.length, "postoji", "postoje", "postoji")} ${wordsN(all.length)}. Redosled u rezultatu nije propisan, pa svako rešenje sme da ih vrati svojim redom, ali nijedan ne sme da nedostaje niti da se ponovi.` });
      return f;
    },
    draw: (f, { n }) => [counter(`n = ${n}`), ...cells(f.text, 2 * n, 54, (i) => (i === f.bad ? "compare" : "idle")), ...hill(f.text, 2 * n, 222, f.bad), ...list(f.words, 268, () => "found"), ...formula(362, f.sum)],
    article: [
      ["Zadatak svojim rečima", `
        <p>U izrazu kao što je (a + b) · ((c + d) · e) obriši sve osim zagrada. Ostaje <code>()(())</code>. Koliko se različitih ostataka može dobiti sa n parova, i koji su?</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>n = 3   ->  ["((()))","(()())","(())()","()(())","()()()"]
n = 1   ->  ["()"]</pre>`],
      ["Kad je zapis ispravan", `
        <p>Čitaj sleva nadesno i vodi računa samo o jednom broju, dubini. Otvorena zagrada ga poveća za jedan, a zatvorena smanji. Zapis je ispravan ako važe dva uslova:</p>
        <ul><li>dubina <b>nikad</b> nije manja od nule;</li>
        <li>na kraju je tačno nula.</li></ul>
        <p>Stek, kao u zadatku <a href="../leetcode_0020_valid_parentheses/index.html">Valid Parentheses</a>, ovde nije potreban. Tamo je bilo tri vrste zagrada, pa se moralo pamtiti koja je otvorena. Kad je vrsta samo jedna, dovoljan je broj.</p>`],
      ["Koliko zapisa ima", `
        <p>Brojevi su 1, 2, 5, 14, 42, 132, 429, 1430 za n od 1 do 8. To su <a href="../../concepts/katalanovi-brojevi.html">Katalanovi brojevi</a> i obeležavaju se sa C<sub>n</sub>. Svaki sledeći je skoro četiri puta veći od prethodnog, pa je rast eksponencijalan.</p>
        <p>To se ne može izbeći, jer se traže svi zapisi. Najmanji mogući posao je n · C<sub>n</sub>: toliko znakova treba upisati u rezultat. Dobro rešenje zato ne pravi ništa što neće ostati u rezultatu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>n je od 1 do 8.</b> Zapisa je najviše 1430, a svaki ima do 16 znakova.</li>
        <li><b>Redosled zapisa nije bitan.</b> U testovima se zato porede sortirani spiskovi.</li>
        <li><b>Nema drugih znakova</b>, samo okrugle zagrade.</li></ul>`],
      ["Četiri puta do istog spiska", `
        <ol><li>gruba sila: napravi sve tekstove, pa odbaci neispravne;</li>
        <li>rastavljanje: složi duže zapise od već gotovih kraćih;</li>
        <li>sledeći po redu: od jednog zapisa napravi prvi veći po abecedi;</li>
        <li>vraćanje unazad: dodaj znak po znak, ali samo onaj koji sme.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Napravi sve tekstove i zadrži ispravne", height: 370,
    time: "O(n · 4ⁿ)", space: "O(n)",
    lead: "Na svakom od 2n mesta stoji jedna od dve zagrade. Svi takvi tekstovi se mogu prebrojati kao binarni brojevi, a svaki se zatim proveri.",
    pro: "Nema šta da se promaši: proveravaju se apsolutno svi tekstovi", con: "Ogromna većina napravljenih tekstova se odmah baci",
    why: [["Prednost", "Dovoljno je znati proveriti zapis, a ne i kako se pravi."], ["Mana", "Već za n = 8 pravi 65.536 tekstova zbog njih 1430."]],
    frames({ n }) {
      const len = 2 * n, total = 1 << len, f = [], words = [];
      const textOf = (x) => Array.from({ length: len }, (_, i) => (x >> (len - 1 - i) & 1 ? ")" : "(")).join("");
      f.push({ text: "", words: [], done: 0, sum: `2^${len} = ${total}`, hl: ["for mask in 0..1_u32 << length"], say: `Mesta ima ${len}, a na svakom su dve mogućnosti, pa je tekstova ${Array(len).fill(2).join(" · ")} = ${total}. Redni broj svakog od njih se zapiše binarno: cifra 0 je otvorena, a 1 zatvorena zagrada.` });
      let saidBad = false, saidOpen = false, saidGood = false;
      for (let x = 0; x < total;) {
        const text = textOf(x), bad = failAt(text), depth = 2 * opens(text) - len;
        if (bad < 0 && depth === 0) {
          words.push(text);
          f.push({ text, words: [...words], hit: true, done: x + 1, sum: `${x} = ${x.toString(2).padStart(len, "0")}`, hl: ["if is_valid(&text)", "found.push(text)"], say: `Broj ${x} daje ${code(text)}. ${saidGood ? "Ispravan je, pa se čuva." : "Dubina nije pala ispod nule, a na kraju je nula. Zapis je ispravan i ide u rezultat."}` });
          saidGood = true; x++; continue;
        }
        // Uzastopni neispravni iz istog razloga staju u jedan kadar.
        let y = x + 1;
        if (bad >= 0) while (y < total && textOf(y).startsWith(text.slice(0, bad + 1))) y++;
        else while (y < total && failAt(textOf(y)) < 0 && 2 * opens(textOf(y)) !== len) y++;
        const many = y - x, range = many > 1 ? `brojevi ${x} – ${y - 1}` : `${x} = ${x.toString(2).padStart(len, "0")}`;
        if (bad >= 0) {
          f.push({ text, words: [...words], bad, done: y, sum: range, hl: ["if depth < 0", "return false;"], say: `${many > 1 ? `${many} ${plural(many, "tekst", "teksta", "tekstova")} zaredom ${plural(many, "počinje", "počinju", "počinje")} sa ${code(text.slice(0, bad + 1))}` : `Tekst je ${code(text)}`}, a tu je dubina već pala ispod nule. ${saidBad ? "Nijedan ne valja." : `Nastavak to ne može da popravi.${many > 1 ? " Ovde su skupljeni u jedan korak, ali program svaki od njih pravi i proverava posebno." : ""}`}` });
          saidBad = true;
        } else {
          f.push({ text, words: [...words], open: true, done: y, sum: range, hl: ["depth == 0"], say: `${many > 1 ? `${many} ${plural(many, "tekst", "teksta", "tekstova")} zaredom, od ${code(text)},` : `Tekst ${code(text)}`} ima više otvorenih nego zatvorenih zagrada. ${saidOpen ? "Na kraju dubina nije nula." : "Dubina nigde nije pala ispod nule, ali na kraju nije nula, pa se to vidi tek kad se pročita ceo tekst."}` });
          saidOpen = true;
        }
        x = y;
      }
      f.push({ text: "", words, done: total, all: true, answer: words, sum: `${words.length} od ${total}`, hl: ["let mut found = Vec::new()"], say: `Provereno je svih ${total}, a ${plural(words.length, "ispravan je samo", "ispravna su samo", "ispravno je samo")} ${words.length}. Sav ostali rad je bačen, i taj odnos je sve gori što je n veće.` });
      return f;
    },
    draw: (f, { n }) => [counter(`provereno: ${f.done} od ${4 ** n}`), ...cells(f.text, 2 * n, 54, (i) => (i === f.bad ? "compare" : f.hit ? "found" : f.bad != null && i > f.bad ? "dim" : "idle")), ...hill(f.bad != null ? f.text.slice(0, f.bad + 1) : f.text, 2 * n, 222, f.bad), ...list(f.words, 268, (w, k) => (f.all || (f.hit && k === f.words.length - 1) ? "found" : "seen")), ...formula(362, f.sum)],
    article: [
      ["Ideja", `
        <p>Kad se ne zna kako se prave samo ispravni zapisi, mogu da se naprave svi, pa da se neispravni odbace. Potrebne su dve stvari: način da se nijedan tekst ne preskoči i provera ispravnosti.</p>`],
      ["Brojanje umesto petlji", `
        <p>Tekst od dva moguća znaka i binarni broj su ista stvar. Za n = 2 mesta ima četiri, pa redni brojevi idu od 0 do 15:</p>
        <pre> 3 = 0011  ->  (())   ispravan
 5 = 0101  ->  ()()   ispravan
 6 = 0110  ->  ())(   dubina padne ispod nule
 7 = 0111  ->  ()))   dubina padne ispod nule</pre>
        <p>Svaki broj daje drugi tekst, a svaki tekst ima svoj broj. Zato nema ni propusta ni ponavljanja. Isti postupak služi i za nabrajanje svih podskupova: bit tada kaže da li je element uzet.</p>`],
      ["Zašto je tačno", `
        <p>Svaki ispravan zapis je jedan od 2<sup>2n</sup> tekstova, dakle sigurno dođe na red. Provera propušta tačno one kojima dubina ostaje nenegativna i završi na nuli, a to je i definicija ispravnog zapisa.</p>`],
      ["Gde se gubi vreme", `
        <p>Pogledaj koliko neispravnih tekstova deli isti loš početak. Čim tekst krene sa <code>)</code>, propao je, a takva je cela polovina. Program to ipak otkriva iznova za svaki od njih. Vraćanje unazad popravlja baš ovo: lošu zagradu uopšte ne doda, pa nijedan od tih tekstova ne nastane.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 4<sup>n</sup>).</b> Tekstova je 2<sup>2n</sup> = 4<sup>n</sup>, a svaki ima 2n znakova. Za n = 8 to je 65.536 tekstova, a ispravnih je 1430, dakle svaki četrdeset šesti.</p>
        <p><b>Memorija, O(n)</b> bez rezultata: u svakom trenutku postoji samo jedan tekst.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1_u32 &lt;&lt; length</code> je 2 na stepen <code>length</code>. Za n = 8 je to 2<sup>16</sup>. Za n = 16 bi bilo 2<sup>32</sup>, što ne staje u <code>u32</code>, ali bi i bez toga trajalo predugo.</li>
        <li><code>mask >> bit & 1</code> izdvaja jedan bit. U Rustu se pomeranje i <code>&</code> računaju pre poređenja, pa zagrade nisu potrebne. U jeziku C je obrnuto, i to je tamo česta greška.</li>
        <li><code>collect()</code> od iteratora znakova pravi <code>String</code>. Tip se vidi iz <code>let text: String</code>.</li></ul>`],
    ],
  };

  // ---------- 2. rastavljanje po prvom paru ----------
  const firstPair = {
    id: "prvi_par", tab: "2. Rastavljanje", name: "Rastavljanje po prvom paru", file: "by_first_pair", title: "Svaki zapis je (A)B, a A i B su kraći", height: 370,
    time: "O(n · Cₙ)", space: "O(n · Cₙ)",
    lead: "Prva zagrada negde ima svoj par. Ono što je između njih je ispravan zapis, i ono što je iza njih je ispravan zapis. Zato se duži slažu od gotovih kraćih.",
    pro: "Ne pravi nijedan neispravan tekst i objašnjava zašto ih ima baš toliko", con: "Čuva sve kraće zapise, a svaki duži sklapa od četiri dela",
    why: [["Prednost", "Isto rastavljanje važi i za stabla i za izraze, pa vredi da se zapamti."], ["Mana", "Dok se prave najduži, u memoriji stoje i svi kraći."]],
    frames({ n }) {
      const by = [[""]], f = [], show = (w) => (w === "" ? "prazno" : code(w));
      const snap = (o) => f.push({ by: by.map((l) => [...l]), ...o });
      snap({ hl: ["let mut by_count = vec![vec![String::new()]]"], at: 0, say: "Sa nula parova postoji tačno jedan ispravan zapis: prazan tekst. Deluje kao sitnica, ali od njega kreće sve ostalo. Kad bi spisak za nulu bio prazan, ni ostali ne bi imali od čega da nastanu." });
      for (let pairs = 1; pairs <= n; pairs++) {
        by.push([]);
        snap({ at: pairs, hl: ["for pairs in 1..=n as usize", "let mut current = Vec::new()"], say: pairs === 1 ? "Zapisi sa jednim parom: taj par je prvi, i za unutra i iza njega ne ostaje ništa." : `Zapisi sa ${pairs} para. Jedan je potrošen na prvi par, a ${pairs - 1 === 1 ? "preostali može da bude unutar njega ili iza njega" : `preostala ${pairs - 1} se dele na ona unutar njega i ona iza njega`}. Svaka podela daje drugačije zapise.` });
        for (let inside = 0; inside < pairs; inside++) for (const [ia, a] of by[inside].entries()) for (const [ib, b] of by[pairs - 1 - inside].entries()) {
          const w = `(${a})${b}`, first = ia === 0 && ib === 0;
          by[pairs].push(w);
          snap({ at: pairs, a, b, inside, hl: ['current.push(["(", a, ")", b].concat())', ...(first ? ["let behind = pairs - 1 - inside"] : [])],
            say: `${first ? `Unutra ${inside}, iza ${pairs - 1 - inside}: ` : ""}unutra ide ${show(a)}, iza ${show(b)}, i dobija se ${code(w)}.${first && pairs === n && inside && inside < pairs - 1 ? " Oba dela su uzeta iz već gotovih spiskova." : ""}` });
        }
      }
      snap({ at: n, done: true, answer: [...by[n]], hl: ["by_count.pop().unwrap()"], say: `Spisak za ${pairsN(n)} je gotov i ima ${wordsN(by[n].length)}. ${n > 1 ? `Broj se slaže sa računom: ${Array.from({ length: n }, (_, i) => `${CATALAN[i]} · ${CATALAN[n - 1 - i]}`).join(" + ")} = ${CATALAN[n]}.` : "Tu nije bilo šta da se bira."} Kraći spiskovi su odigrali svoju ulogu.` });
      f.forEach((x) => (x.say = x.say[0].toUpperCase() + x.say.slice(1)));
      return f;
    },
    draw(f) {
      const m = [counter(f.done ? "gotovo" : f.at ? `zapisi sa ${pairsN(f.at).replace(/par$/, "parom").replace(/para$|parova$/, "para")}` : "polazište")];
      if (f.a != null) {
        const wa = Math.max(44, f.a.length * 14 + 20), wb = Math.max(44, f.b.length * 14 + 20), total = 40 + wa + 40 + wb + 18, x = (W - total) / 2;
        m.push(mark.cell("p1", x, 50, 40, 46, "(", { size: 22, state: "active" }), mark.cell("pa", x + 46, 50, wa, 46, f.a, { size: 20, state: "compare", sub: "A, unutra" }),
          mark.cell("p2", x + 52 + wa, 50, 40, 46, ")", { size: 22, state: "active" }), mark.cell("pb", x + 98 + wa, 50, wb, 46, f.b, { size: 20, state: "found", sub: "B, iza" }));
      }
      f.by.forEach((words, k) => {
        const y = 134 + k * 40;
        m.push(mark.text("k" + k, 14, y + 22, `k = ${k}`, { cls: "label", size: 15 }));
        words.forEach((w, i) => {
          const now = k === f.at && f.a != null && i === words.length - 1, isA = f.a != null && k === f.inside && w === f.a, isB = f.a != null && k === f.at - 1 - f.inside && w === f.b;
          m.push(mark.cell("w" + w, 76 + (i % 7) * 97, y + Math.floor(i / 7) * 39, 91, 33, w || "prazno", { size: w ? 15 : 13, state: f.done && k === f.at ? "found" : now ? "active" : isA ? "compare" : isB ? "found" : "seen" }));
        });
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Svaki neprazan ispravan zapis počinje otvorenom zagradom, a ona negde ima svoj par. Taj par deli zapis na dva dela:</p>
        <pre>( A ) B</pre>
        <p>A je ono što je unutar prvog para, a B ono što je iza njega. Oba su ispravni zapisi, možda prazni, i oba su kraća od celine. Ako su svi kraći već poznati, duži se dobijaju prostim spajanjem.</p>`],
      ["Zašto je tačno", `
        <p>Treba proveriti dve stvari: da ništa ne nedostaje i da se ništa ne ponavlja.</p>
        <ul><li><b>Ništa ne nedostaje.</b> Bilo koji ispravan zapis može da se preseče na mestu gde se zatvara prva zagrada. Delovi A i B koji se tako dobiju su u spiskovima za kraće zapise, pa program jednom naiđe na baš taj spoj.</li>
        <li><b>Ništa se ne ponavlja.</b> Prva zagrada ima samo jedan par, pa se zapis može preseći na samo jedan način. Dva različita para (A, B) zato nikad ne daju isti tekst.</li></ul>`],
      ["Zamka: spajanje bilo čega sa bilo čim", `
        <p>Često se pokuša ovako: od svakog kraćeg zapisa napravi <code>()X</code>, <code>(X)</code> i <code>X()</code>, pa izbaci ponovljene. To prolazi za n = 3, a za n = 4 tiho promaši <code>(())(())</code>. Taj zapis se ne dobija dodavanjem jednog para spolja ili na ivicu, nego spajanjem dva dela. Rastavljanje po <b>prvom paru</b> takvu rupu nema.</p>`],
      ["Veza sa Katalanovim brojevima", `
        <p>Ako A ima i parova, B ih ima n − 1 − i. Svako A ide sa svakim B, pa se brojevi množe, a po svim podelama se sabiraju:</p>
        <pre>C(3) = C(0)·C(2) + C(1)·C(1) + C(2)·C(0)
     =   1·2     +   1·1     +   2·1     = 5</pre>
        <p>Program dakle radi tačno ono što kaže formula, samo umesto brojeva slaže same zapise. Više o tome je na stranici <a href="../../concepts/katalanovi-brojevi.html">Katalanovi brojevi</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · C<sub>n</sub>).</b> Svaki zapis se pravi jednim spajanjem, a ono prepiše najviše 2n znakova. Svi kraći spiskovi zajedno imaju manje zapisa od poslednjeg: za n = 8 ih je 626 prema 1430.</p>
        <p><b>Memorija, O(n · C<sub>n</sub>)</b> i bez rezultata, jer se svi kraći spiskovi čuvaju do kraja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>["(", a, ")", b].concat()</code> prvo sabere dužine, pa zauzme memoriju jednom. <code>format!("({a}){b}")</code> bi dao isti tekst, ali ne zna dužinu unapred, pa ume da zauzima memoriju više puta.</li>
        <li>U nizu su zajedno <code>&str</code> i <code>&String</code>. To prolazi jer je prvi element <code>&str</code>, pa se ostali sami pretvore u isti tip.</li>
        <li><code>&by_count[inside]</code> i <code>&by_count[behind]</code> mogu da budu isti spisak. Obe reference samo čitaju, pa to nije problem.</li>
        <li><code>by_count.pop().unwrap()</code> iznosi poslednji spisak bez kopiranja. Ostali se oslobode na kraju funkcije.</li></ul>`],
    ],
  };

  // ---------- 3. sledeći po redu ----------
  const next = {
    id: "sledeci", tab: "3. Sledeći po redu", name: "Sledeći po redu", file: "next_in_order", title: "Od svakog zapisa napravi prvi veći", height: 400,
    time: "O(n · Cₙ)", space: "O(n)",
    lead: "Zapisi se mogu poređati po abecedi, gde je otvorena zagrada ispred zatvorene. Ako se zna kako se od jednog dolazi do sledećeg, dovoljno je krenuti od prvog.",
    pro: "Bez rekurzije; u svakom trenutku postoji jedan jedini tekst, i u svakom krugu nastane ceo zapis", con: "Pravilo za sledeći zapis se teže smisli i lako pogreši za jedan",
    why: [["Prednost", "Može da se stane posle bilo kog zapisa i kasnije nastavi, bez ičega osim tog zapisa."], ["Zamka", "Ostatak posle izmene mora da bude najmanji mogući, inače se neki zapisi preskoče."]],
    frames({ n }) {
      const len = 2 * n, f = [], words = [];
      let text = "(".repeat(n) + ")".repeat(n), said = 0;
      f.push({ text, words: [], hl: ["let mut text = [vec![b'('; n], vec![b')'; n]].concat()"], say: `Otvorena zagrada je po abecedi ispred zatvorene. Najmanji zapis zato ima sve otvorene na početku: ${code(text)}.` });
      for (;;) {
        words.push(text);
        let i = len, open = 0, ok = false;
        while (i > 0) { i--; if (text[i] === "(") { open++; if (len - i - open > open) { ok = true; break; } } }
        if (!ok) {
          f.push({ text, words: [...words], all: true, answer: [...words], sum: "nijedna ( ne sme da postane )", hl: ["if i == 0", "return found;"], say: `Zapis ${code(text)} je sačuvan, a u njemu nijedna otvorena zagrada ne sme da postane zatvorena: ispred svake je dubina nula. Većeg zapisa nema, pa je ovo kraj. Nađeno je ${wordsN(words.length)}, i to odmah po abecedi.` });
          return f;
        }
        const close = len - i - open;
        f.push({ text, words: [...words], i, sum: `od mesta ${i}: otvorenih ${open}, zatvorenih ${close}`, hl: ["found.push(String::from_utf8(text.clone()).unwrap())", "if close > open"],
          say: said === 0 ? `Zapis se čuva, pa se traži sledeći. Gleda se zdesna, jer izmena bliže kraju manje povećava zapis. Prva otvorena na koju se tako naiđe, a koja sme da postane zatvorena, na mestu je ${i}: od nje do kraja ima ${close} ${plural(close, "zatvorena", "zatvorene", "zatvorenih")} i ${open} ${plural(open, "otvorena", "otvorene", "otvorenih")}. Pošto je zatvorenih više, neka zagrada ispred nje čeka svoj par.` : `Sačuvan je ${code(text)}. Zdesna je prva pogodna na mestu ${i}${open > 1 ? `. Otvorene desno od nje ne dolaze u obzir, jer je ispred svake dubina nula` : ""}.` });
        text = text.slice(0, i) + ")" + "(".repeat(open) + ")".repeat(close - 1);
        f.push({ text, words: [...words], i, from: i, sum: `) pa ${open} × ( pa ${close - 1} × )`, hl: ["text[i] = b')'", "text[i + 1..][..open].fill(b'(')", "text[i + 1 + open..].fill(b')')"],
          say: said === 0 ? `Na mestu ${i} sada stoji zatvorena, pa je zapis sigurno veći od prethodnog. Desno od nje ostaje isti broj otvorenih kao pre, ${open}, i za jednu manje zatvorenih. Slažu se tako da ostatak bude <b>najmanji</b> mogući: prvo sve otvorene. Tako se ništa ne preskače.` : `Mesto ${i} postaje zatvorena, a ostatak se složi od početka: prvo otvorene, pa zatvorene. Dobija se ${code(text)}.` });
        said++;
      }
    },
    draw: (f, { n }) => [counter(`sačuvano: ${f.words.length} od ${CATALAN[n]}`), ...cells(f.text, 2 * n, 54, (i) => (i === f.i ? "compare" : f.from != null && i > f.from ? "active" : "idle")).map((c, i) => ({ ...c, sub: i })),
      ...hill(f.text, 2 * n, 246, f.i), ...list(f.words, 290, (w, k) => (f.all || k === f.words.length - 1 ? "found" : "seen")), ...formula(388, f.sum)],
    article: [
      ["Ideja", `
        <p>Brojač ne pamti sve brojeve kroz koje je prošao. Dovoljan mu je trenutni i pravilo kako se dobija sledeći. Isto može i sa zagradama, ako se zapisi poređaju po abecedi. Znak <code>(</code> je u tabeli znakova ispred <code>)</code>, pa red izgleda ovako:</p>
        <pre>((()))  (()())  (())()  ()(())  ()()()</pre>`],
      ["Pravilo za sledeći zapis", `
        <ol><li>Idi zdesna i nađi prvu otvorenu zagradu koja sme da postane zatvorena.</li>
        <li>Pretvori je u zatvorenu. Sve levo od nje ostaje isto.</li>
        <li>Ostatak složi tako da bude najmanji: preostale otvorene, pa preostale zatvorene.</li></ol>
        <p>Isti oblik ima i poznatiji zadatak 31, sledeća permutacija: nađi najdesnije mesto koje može da poraste, povećaj ga, a sve iza njega vrati na najmanji raspored.</p>`],
      ["Kada otvorena sme da postane zatvorena", `
        <p>Sme ako je ispred nje dubina bar jedan, jer tada ima šta da zatvori. Dubina se ovde ne računa od početka, nego se vidi sa desne strane. Ceo zapis završava na nuli, pa je dubina ispred mesta i jednaka višku zatvorenih od i do kraja. Uslov je dakle <code>close > open</code>, a oba broja se vode usput.</p>`],
      ["Zašto je tačno", `
        <p>Sledeći zapis mora da se od trenutnog razlikuje prvi put na nekom mestu gde <code>(</code> postaje <code>)</code>. Što je to mesto dalje udesno, zapis je manji, pa se uzima najdesnije moguće. Iza njega je dozvoljen svaki ispravan nastavak, a najmanji je onaj sa svim otvorenim napred. Između starog i novog zapisa zato ne može da postoji nijedan treći.</p>
        <p>Kreće se od najmanjeg i staje kad većeg nema, pa se obiđu svi, svaki jednom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · C<sub>n</sub>).</b> Za svaki zapis se prepiše 2n znakova u rezultat. Traženje mesta u najgorem slučaju pređe ceo tekst, ali obično stane blizu kraja, jer se kraj menja najčešće.</p>
        <p><b>Memorija, O(n)</b> bez rezultata: jedan tekst i dva brojača. Nema ni steka za rekurziju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Radi se nad <code>Vec&lt;u8&gt;</code>, jer <code>String</code> ne dozvoljava izmenu znaka po indeksu. <code>b'('</code> je bajt tog znaka.</li>
        <li><code>[a, b].concat()</code> spaja dva niza u jedan.</li>
        <li><code>fill</code> upisuje istu vrednost u ceo isečak. <code>text[i + 1..][..open]</code> su dva isečka jedan za drugim: prvo sve iza i, pa od toga prvih <code>open</code>. Vidi <a href="../../concepts/isecak.html">Isečak</a>.</li>
        <li><code>String::from_utf8</code> proverava da li su bajtovi ispravan tekst, pa vraća <code>Result</code>. Ovde su uvek ispravni, i <code>unwrap</code> je bezbedan.</li></ul>`],
    ],
  };

  // ---------- 4. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "4. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", best: true, technique: ["Backtracking"], title: "Dodaj samo zagradu koja sme", height: 370,
    time: "O(n · Cₙ)", space: "O(n)",
    lead: "Tekst se gradi znak po znak. Pre svakog dodavanja se proveri da li zagrada na tom mestu sme da stoji, pa neispravan zapis ne može ni da nastane.",
    pro: "Dva kratka uslova zamenjuju celu proveru; nijedan korak nije uzaludan", con: "Rekurzija, i obaveza da se svaka dodata zagrada skloni",
    why: [["Prednost", "Svaki započet tekst može da se završi, pa nema slepih ulica."], ["Zamka", "Uslov je „zatvorenih je ostalo više“, a ne „zatvorenih je ostalo“."]],
    frames({ n }) {
      const f = [], words = [];
      let text = "", popped = 0, seen = { open: false, close: false, leaf: false, pop: false, only: false };
      const snap = (o) => f.push({ text, open: n - opens(text), close: n - (text.length - opens(text)), words: [...words], ...o });
      snap({ hl: ["extend(n, n, &mut String::with_capacity"], say: `Tekst je na početku prazan, a ostalo je da se napiše ${n} otvorenih i ${n} zatvorenih zagrada. Funkcija <code>extend</code> treba da ga dopuni na sve ispravne načine.`.replace("1 otvorenih i 1 zatvorenih zagrada", "jedna otvorena i jedna zatvorena zagrada") });
      const undo = () => {
        if (!popped) return;
        snap({ hl: ["text.pop(); // skloni otvorenu", "text.pop(); // skloni zatvorenu"], undo: true, say: `${seen.pop ? "" : "Posle poslednjeg znaka pozivi se vraćaju, i svaki skloni zagradu koju je dodao. To je <b>vraćanje unazad</b>. "}${popped === 1 ? "Sklonjen je jedan znak" : `Sklonjeno je ${popped} ${plural(popped, "znak", "znaka", "znakova")}`}, i ostaje ${text ? code(text) : "prazan tekst"}. ${seen.pop ? "I ovde može i zatvorena." : "Ovo je prvo mesto, gledano od kraja, na kom postoji i druga mogućnost: umesto otvorene može i zatvorena."}` });
        popped = 0; seen.pop = true;
      };
      const go = (open, close) => {
        if (close === 0) {
          words.push(text);
          snap({ leaf: true, hl: ["if close == 0", "found.push(text.clone())"], say: `Sve je napisano, pa je ${code(text)} gotov zapis. ${seen.leaf ? "" : "Posebna provera nije potrebna: svaka zagrada je bila dozvoljena kad je dodata. U rezultat ide kopija, jer će se <code>text</code> i dalje menjati."}` });
          seen.leaf = true;
          return;
        }
        if (open > 0) {
          const both = close > open;
          text += "(";
          snap({ hl: ["if open > 0", "text.push('(')"], say: `${seen.open ? `Dodaje se otvorena, i tekst je ${code(text)}.` : `Otvorenih ima još, pa se dodaje jedna. Za nju nema drugog uslova: otvoriti se može uvek, dok ih ima.`}${!both && text.length > 1 && !seen.only ? ` Zatvorena ovde nije ni dolazila u obzir: ostalo je jednako obe vrste, ${open} i ${close}, dakle ništa nije otvoreno.` : ""}` });
          if (!both && text.length > 1) seen.only = true;
          seen.open = true;
          go(open - 1, close);
          text = text.slice(0, -1); popped++;
        }
        if (close > open) {
          undo();
          text += ")";
          snap({ hl: ["if close > open", "text.push(')')"], say: seen.close ? `Dodaje se zatvorena: ${code(text)}.` : `${open === 0 ? "Otvorenih više nema. " : ""}Zatvorenih je ostalo ${close}, a otvorenih ${open}. Pošto ih je više, bar jedna otvorena čeka svoj par, pa zatvorena sme.` });
          seen.close = true;
          go(open, close - 1);
          text = text.slice(0, -1); popped++;
        }
      };
      go(n, n);
      snap({ all: true, answer: [...words], hl: ["let mut found = Vec::new()"], say: `Svi pozivi su se vratili i tekst je opet prazan. Nađeno je ${wordsN(words.length)}, a nijedan započet tekst nije propao. Gruba sila bi ih za n = ${n} napravila ${4 ** n}.` });
      return f;
    },
    draw: (f, { n }) => [counter(`ostalo: otvorenih ${f.open}, zatvorenih ${f.close}`), ...cells(f.text, 2 * n, 54, (i) => (f.leaf ? "found" : i === f.text.length - 1 && !f.undo ? "active" : "idle")), ...hill(f.text, 2 * n, 222), ...list(f.words, 268, (w, k) => (f.all || (f.leaf && k === f.words.length - 1) ? "found" : "seen")), ...formula(362, f.all ? `ukupno: ${f.words.length}` : `nađeno: ${f.words.length} od ${CATALAN[n]}`)],
    article: [
      ["Ideja", `
        <p>Gruba sila prvo napravi ceo tekst, pa pita da li valja. Ovde se pita pre svakog znaka. Kad se loša zagrada ne doda, ne nastane ni nijedan od tekstova koji bi njome počinjali. To je <b>odsecanje</b>, glavna snaga postupka <a href="../../concepts/vracanje-unazad.html">vraćanje unazad</a>.</p>`],
      ["Dva uslova", `
        <ul><li><b>Otvorena sme dok ih ima</b>, <code>open > 0</code>. Ona nikad ne kvari zapis, samo mora da ostane mesta da se kasnije zatvori, a o tome vodi računa broj zatvorenih.</li>
        <li><b>Zatvorena sme samo ako ih je ostalo više nego otvorenih</b>, <code>close > open</code>. Na početku ih je jednako. Višak nastaje kad se neka zagrada otvori, a još nije zatvorena. Razlika <code>close − open</code> je zato baš trenutna dubina.</li></ul>
        <p>Drugi uslov usput pokriva i slučaj kad zatvorenih više nema: tada ne može da ih bude više nego otvorenih.</p>`],
      ["Zašto nema slepih ulica", `
        <p>Kod mnogih zadataka sa vraćanjem unazad se tek duboko dole vidi da izbor nije valjao. Ovde ne: posle svakog dozvoljenog koraka tekst može da se završi, na primer tako što se dodaju sve preostale otvorene, pa sve zatvorene. Svaki poziv zato vodi do bar jednog zapisa u rezultatu.</p>`],
      ["Zašto je tačno", `
        <p><b>Svaki nađen zapis je ispravan:</b> dubina ne može da padne ispod nule zbog drugog uslova, a na kraju je nula jer je obe vrste potrošeno po n.</p>
        <p><b>Svaki ispravan zapis je nađen:</b> na svakom njegovom mestu je odgovarajući uslov ispunjen, pa postoji grana koja dodaje baš taj znak. <b>Nijedan se ne ponavlja,</b> jer se dve grane iz istog poziva razlikuju na tom mestu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · C<sub>n</sub>).</b> Zapisa je C<sub>n</sub>, a put do svakog ima 2n koraka. Zapravo je koraka manje, jer se zajednički počeci pišu jednom. Za n = 8 je poziva nekoliko hiljada, a gruba sila upiše preko milion znakova.</p>
        <p><b>Memorija, O(n)</b> bez rezultata: jedan tekst od 2n znakova i najviše 2n poziva na steku.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>String::with_capacity(2 * n as usize)</code> odmah zauzme mesto za ceo zapis, pa <code>push</code> nikad ne traži novu memoriju.</li>
        <li><code>2 * n as usize</code>: <code>as</code> je jače od množenja, pa se prvo pretvara n, a zatim množi.</li>
        <li><code>extend</code> je unutar glavne funkcije, ali ne vidi njene promenljive. Zato se <code>text</code> i <code>found</code> predaju kao promenljive reference.</li>
        <li><code>text.pop()</code> vraća skinut znak. Ovde nije potreban, pa se ne koristi. Vidi <a href="../../concepts/push-i-pop.html">push i pop</a>.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Pitanje koje vredi postaviti kod svakog nabrajanja: <b>koliko rano se vidi da delimično rešenje ne valja?</b> Ovde odmah, pa se posao svodi na samo onoliko koliko je potrebno da se rezultat ispiše. Isto razmišljanje vodi ka rešenjima za <a href="../leetcode_0037_sudoku_solver/index.html">sudoku (37)</a> i <a href="../leetcode_0051_n_queens/index.html">raspored dama na tabli (51)</a>.</p>`],
    ],
  };

  LC.start({
    number: 22, title: "Generate Parentheses", difficulty: "Srednje", url: "https://leetcode.com/problems/generate-parentheses/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: nabrajanje ispravnih zagrada nema primenu",
      summary: "Napiši sve ispravne rasporede od n parova zagrada.",
      topics: ["Catalan numbers", "Recursion", "Strings"],
      techniques: ["Dynamic programming", "Brute force", "Recursion", "Backtracking"],
      structures: ["String", "Vec"],
      rust: ["Slice", "push and pop", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 3 }],
      presets: [
        { label: "LeetCode 1: tri para", values: { n: "3" } },
        { label: "LeetCode 2: jedan par", values: { n: "1" } },
        { label: "Dva para", values: { n: "2" } },
        { label: "Četiri para", values: { n: "4" } },
      ],
      parse(v) {
        if (!/^[1-4]$/.test(v.n.trim())) throw new Error("n: za prikaz treba broj od 1 do 4. Zadatak dozvoljava do 8, ali tada zapisa ima 1430.");
        return { n: +v.n };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 4) }),
      /** Nezavisno od scena i od redosleda: tačan broj, bez ponavljanja, a brisanje susednih parova svaki zapis svede na prazan. */
      valid({ n }, ans) {
        const empty = (w) => { while (w.includes("()")) w = w.replace("()", ""); return w === ""; };
        return ans.length === CATALAN[n] && new Set(ans).size === ans.length && ans.every((w) => w.length === 2 * n && empty(w));
      },
    },
    scenes: [task, brute, firstPair, next, back],
    compare: {
      nLabel: "broj parova",
      layouts: [["all", "svi zapisi sa n parova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Meri se i pravljenje svih zapisa u rezultatu, a oslobađanje rezultata ne. Zadatak dozvoljava najviše 8 parova; 9 i 10 su tu da se vidi kako vreme raste. Ulaz je samo jedan broj, pa postoji jedan raspored.",
      verdictTitle: "Izabrano: vraćanje unazad",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at(8), s = at(3), us = (v) => round(v / 1000), r = a.next_in_order / a.backtracking;
        const near = r > 0.95 && r < 1.05 ? "praktično isto" : r < 1 ? `${Math.round((1 - r) * 100)} % manje` : `${Math.round((r - 1) * 100)} % više`;
        return `<p>Pravi samo ono što ostaje u rezultatu, a od dodatne memorije traži jedan tekst. Za n = 8, što je granica zadatka, traje ${us(a.backtracking)} µs. To je ${round(a.brute_force / a.backtracking)} puta brže od grube sile i ${round(a.by_first_pair / a.backtracking)} puta brže od rastavljanja po prvom paru.</p>
        <ul><li><b>Zašto ne gruba sila:</b> svaki novi par četiri puta povećava broj tekstova, a skoro svi se bace.</li>
        <li><b>Zašto ne rastavljanje:</b> čuva i sve kraće zapise, a svaki duži sklapa od četiri dela.</li>
        <li><b>Gde izbor nije očigledan:</b> sledeći po redu ima istu složenost i istu memoriju. Za n = 8 traži ${us(a.next_in_order)} µs, dakle ${near}, a za tri para ${round(s.next_in_order)} prema ${round(s.backtracking)} ns. Pošto su ovako blizu, presudila je jednostavnost: dva uslova se lakše smisle i provere nego pravilo za sledeći zapis.</li></ul>`;
      },
      article: [
        ["Dve vrste posla", `
          <p>Svako rešenje mora da upiše n · C<sub>n</sub> parova znakova u rezultat. Razlika je u onome što radi preko toga. Gruba sila pravi i proverava neispravne tekstove. Rastavljanje pravi i čuva kraće zapise. Druga dva rešenja drže jedan tekst i menjaju samo njegov kraj.</p>`],
        ["Isti redosled, dva načina", `
          <p>Vraćanje unazad i sledeći po redu daju potpuno isti spisak, istim redom. Oba uvek prvo probaju otvorenu zagradu. Razlika je u tome gde se pamti dokle se stiglo. Rekurzija to drži na steku, a drugo rešenje sve pročita iz samog zapisa.</p>
          <p>Zato sledeći po redu može da se prekine i nastavi kasnije, ili da daje zapise jedan po jedan, bez spiska. Kad je potreban takav izvor, on je bolji izbor.</p>`],
        ["Kako čitati grafikon", `
          <p>Osa za vreme je logaritamska, a vreme raste eksponencijalno sa n. Linija grube sile se zato stalno udaljava od ostalih: ona raste sa 4<sup>n</sup>, a broj ispravnih zapisa nešto sporije. Ostala tri rešenja idu jedno uz drugo, jer rade isti nužni posao.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Trebaju svi zapisi:</b> vraćanje unazad.</li>
          <li><b>Zapisi se troše jedan po jedan, ili se posao prekida i nastavlja:</b> sledeći po redu.</li>
          <li><b>Trebaju svi zapisi za sve brojeve do n, ili samo njihov broj:</b> rastavljanje. Za broj je dovoljna ista petlja nad brojevima, bez ijednog teksta.</li>
          <li><b>Provera drugih rešenja u testovima:</b> gruba sila, jer ne pretpostavlja ništa o obliku zapisa.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Red po red.</b> Kreni od praznog teksta i u svakom krugu produži sve dosadašnje početke za jedan dozvoljen znak. Uslovi su isti kao u izabranom rešenju, ali se svi počeci kopiraju i čuvaju odjednom. Taj oblik je prikazan u zadatku <a href="../leetcode_0017_letter_combinations/index.html#red_po_red">Letter Combinations</a>.</li>
          <li><b>Dodavanje para na sva mesta.</b> U svaki kraći zapis se na svako mesto ubaci <code>()</code>, a ponovljeni se izbace skupom. Tačno je, ali isti zapis nastaje više puta.</li>
          <li><b>Rastavljanje rekurzijom sa pamćenjem.</b> Isto rastavljanje kao drugo rešenje, samo se kraći spiskovi računaju kad zatrebaju.</li></ul>`],
      ],
    },
  });
})();
