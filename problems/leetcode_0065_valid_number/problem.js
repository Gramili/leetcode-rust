// Valid Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const S = 30, STEP = 33, ROW = 52;
  const left = (n) => (W - (n * STEP - (STEP - S))) / 2;
  const isDigit = (c) => c >= "0" && c <= "9", isSign = (c) => c === "+" || c === "-", isE = (c) => c === "e" || c === "E";

  // ---------- zajedničko ----------
  /** Nezavisno od scena: dozvoljeni oblici u jednom izrazu. */
  const GOOD = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const row = (s, state) => [...s].map((c, i) => mark.cell("c" + i, left(s.length) + i * STEP, ROW, S, 38, c, { size: 18, sub: i % 5 ? "" : i, state: state(i) }));
  const at = (i, n, text, state = "active") => mark.pointer("i", left(n) + i * STEP + S / 2, ROW + 64, text, { state });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 17 })] : []);
  const verdictText = (ok) => (ok ? "jeste broj" : "nije broj");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 190,
    lead: "Dat je tekst. Odgovori da li je on, <b>ceo</b>, ispravno zapisan broj. Vrednost broja se ne traži.",
    frames({ s }) {
      const f = [], n = s.length, e = [...s].findIndex(isE), ok = GOOD.test(s), base = e < 0 ? s : s.slice(0, e), power = e < 0 ? "" : s.slice(e + 1);
      f.push({ say: `Tekst ima ${signs(n)}. Dozvoljeni su cifre, plus, minus, tačka i slovo e, a bitno je kojim redom stoje.` });
      if (e >= 0) f.push({ e, say: `Prvo slovo e, na mestu ${e}, deli zapis na dva dela: osnovu ispred i izložilac iza. Zapis ${code("2e10")} znači 2 · 10¹⁰.` });
      const goodBase = /^[+-]?(\d+\.?\d*|\.\d+)$/.test(base);
      f.push({ e, part: "base", good: goodBase, say: `${e < 0 ? "Slova e nema, pa je ceo tekst osnova." : "Osnova:"} ${base ? code(base) : "prazna"}. Sme da bude ceo ili decimalan broj, sa najviše jednim znakom na početku. ${goodBase ? "Ova je ispravna." : "Ova nije ispravna."}` });
      if (e >= 0) { const goodPower = /^[+-]?\d+$/.test(power); f.push({ e, part: "power", good: goodPower, say: `Izložilac: ${power ? code(power) : "prazan"}. On mora da bude <b>ceo</b> broj. ${goodPower ? "Ovaj je ispravan." : power.includes(".") ? "Tačka u izložiocu nije dozvoljena, i to je najčešća zamka ovog zadatka." : "Ovaj nije ispravan."}` }); }
      f.push({ e, done: true, answer: ok, text: `„${s}“  →  ${ok}`, say: ok ? `Svi delovi su ispravni, pa je odgovor ${code("true")}.` : `Dovoljan je jedan neispravan deo da odgovor bude ${code("false")}, ma kako ostatak izgledao.` });
      return f;
    },
    draw(f, { s }) {
      const inPart = (i) => (f.part === "base" ? f.e < 0 || i < f.e : i > f.e);
      return [counter(f.done ? `odgovor: ${f.answer}` : signs(s.length)), ...row(s, (i) => (f.done ? (f.answer ? "found" : "compare") : f.part ? (inPart(i) ? (f.good ? "found" : "compare") : "dim") : f.e === i ? "active" : "idle")), ...formula(160, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Pred tobom je tekst od najviše 20 znakova. Treba reći da li bi ga neko po dogovorenim pravilima pročitao kao broj. Ne računa se koliki je broj, nego samo da li je zapis ispravan.</p>
        <p>Proverava se <b>ceo</b> tekst. U ${code("95a54e53")} ima lepih delova, ali slovo a kvari sve. Po tome se razlikuje od zadatka ${`<a href="../leetcode_0008_atoi/index.html">String to Integer</a>`}, gde se čitanje prekine na prvom lošem znaku, a dotle pročitano ipak važi.</p>`],
      ["Pravila", `
        <ol><li><b>Ceo broj:</b> znak + ili − po želji, pa bar jedna cifra.</li>
        <li><b>Decimalan broj:</b> znak po želji, pa cifre sa tačkom. Cifre smeju da budu samo ispred tačke (${code("4.")}), samo iza nje (${code("-.9")}) ili sa obe strane.</li>
        <li><b>Broj:</b> ceo ili decimalan, a iza njega po želji slovo ${code("e")} ili ${code("E")} i <b>ceo</b> broj.</li></ol>`],
      ["Primeri za proveru", `
        <table><thead><tr><th>Tekst</th><th>Odgovor</th><th>Zašto</th></tr></thead><tbody>
        <tr><td><code>0089</code></td><td>da</td><td>nule na početku ne smetaju</td></tr>
        <tr><td><code>4.</code></td><td>da</td><td>iza tačke ne mora ništa</td></tr>
        <tr><td><code>.</code></td><td>ne</td><td>nema nijedne cifre</td></tr>
        <tr><td><code>-+3</code></td><td>ne</td><td>dva znaka</td></tr>
        <tr><td><code>e3</code></td><td>ne</td><td>ispred e nema broja</td></tr>
        <tr><td><code>1e</code></td><td>ne</td><td>iza e nema broja</td></tr>
        <tr><td><code>99e2.5</code></td><td>ne</td><td>izložilac nije ceo</td></tr>
        <tr><td><code>+6e-1</code></td><td>da</td><td>i izložilac ima pravo na svoj znak</td></tr></tbody></table>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Cifra mora da postoji.</b> Tekstovi ${code("+")}, ${code(".")} i ${code("+.")} imaju samo dozvoljene znakove, na dozvoljenim mestima, a ipak nisu brojevi.</li>
        <li><b>Posle e se pravila menjaju.</b> Cifra se traži iznova, znak je opet dozvoljen, a tačka više nije.</li>
        <li><b>Greška se vidi tek na kraju.</b> ${code("1e-")} je dobar početak dobrog broja. Da nešto nedostaje zna se tek kad se tekst završi.</li></ul>`],
      ["Zašto je zadatak označen kao težak", `
        <p>Algoritam je jednostavan: svaki znak se pogleda jednom. Teško je setiti se svih slučajeva. Kod koji nastaje dodavanjem uslova na uslov brzo postane nepregledan, a uvek nedostaje još jedan.</p>
        <p>Zato se ovde rešenja razlikuju po tome <b>kako su pravila zapisana</b>: u biblioteci, kao definicija, kao tabela ili kao tri zastavice.</p>`],
    ],
  };

  // ---------- 1. biblioteka ----------
  const library = {
    id: "biblioteka", tab: "1. Biblioteka", name: "Biblioteka", file: "library_parse", title: "Izbaci pogrešna slova, pa probaj da pročitaš", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Rust ume da pročita decimalan broj iz teksta, i javlja grešku kad ne uspe. Njegova pravila su skoro ista kao u zadatku, a jedina razlika se ukloni jednom proverom.",
    pro: "Dva reda koda, a pravila je već neko ispitao", con: "Računa i vrednost broja, iako ona nikome ne treba; i treba znati šta biblioteka prihvata",
    why: [["Prednost", "Najkraće rešenje, i najmanje mesta za grešku."], ["Zamka", "Bez prve provere prolaze i <code>inf</code>, <code>infinity</code> i <code>nan</code>."]],
    frames({ s }) {
      const f = [], bad = [...s].findIndex((c) => /[A-Za-z]/.test(c) && !isE(c)), ok = GOOD.test(s), word = /^[+-]?(inf|infinity|nan)$/i.test(s);
      f.push({ step: 0, hl: ["let only_e = |byte: u8|"], say: `Prvo sito: od slova sme da se pojavi samo ${code("e")}, malo ili veliko. Sve što nije slovo ovde prolazi, pa i besmisleni sklopovi kao ${code("+.+")}. Za njih je zaduženo drugo sito.` });
      f.push({ step: 1, bad, hl: ["s.bytes().all(only_e)"], say: bad >= 0 ? `Na mestu ${bad} je ${code(s[bad])}, i ${code("all")} odmah vraća ${code("false")}.${word ? ` Bez ove provere bi odgovor bio pogrešan: ${code(`"${s}".parse::<f64>()`)} uspeva, jer su to reči za beskonačnost i za „nije broj“.` : ""}` : "Drugih slova nema, pa tekst prolazi prvo sito." });
      if (bad >= 0) f.push({ step: 1, bad, done: true, answer: false, hl: ["s.bytes().all(only_e)"], say: `Operator ${code("&&")} ne računa desnu stranu kad je leva ${code("false")}. Do čitanja broja nije ni došlo, i odgovor je ${code("false")}.` });
      else {
        f.push({ step: 2, bad, ok, hl: ["s.parse::<f64>()"], say: ok ? `${code("parse::<f64>()")} je uspeo da pročita ceo tekst i vratio ${code("Ok")}.` : `${code("parse::<f64>()")} vraća ${code("Err")}. Ne govori na kom mestu je greška, ali to ovde nije ni potrebno.` });
        f.push({ step: 2, bad, ok, done: true, answer: ok, hl: ["s.parse::<f64>()"], say: `${code("is_ok()")} od rezultata zadržava samo to da li je čitanje uspelo. Sam broj se baca. Odgovor je ${code(ok)}.` });
      }
      return f;
    },
    draw(f, { s }) {
      const m = [counter(f.done ? `odgovor: ${f.answer}` : signs(s.length))], bad = f.bad ?? -1, one = f.step > 0 ? (bad >= 0 ? "compare" : "found") : "active", two = f.step > 1 ? (f.ok ? "found" : "compare") : f.done ? "dim" : "ghost";
      m.push(...row(s, (i) => (f.done ? (f.answer ? "found" : bad === i || bad < 0 ? "compare" : "dim") : f.step === 1 && bad >= 0 ? (i === bad ? "compare" : i < bad ? "seen" : "dim") : f.step ? "seen" : "idle")));
      const y = 166, w = 190, xs = [70, 330];
      m.push(mark.cell("g1", xs[0], y, w, 48, "samo slovo e?", { size: 16, state: one }), mark.cell("g2", xs[1], y, w, 48, "parse::<f64>()", { size: 16, state: two }), mark.cell("g3", 590, y, 100, 48, f.done ? String(f.answer) : "?", { size: 17, state: f.done ? (f.answer ? "found" : "compare") : "ghost" }));
      m.push(mark.link("a1", xs[0] + w + 8, y + 24, xs[1] - 8, y + 24, { arrow: true, state: f.step > 0 && bad < 0 ? "found" : "idle" }), mark.link("a2", xs[1] + w + 8, y + 24, 582, y + 24, { arrow: true, state: f.step > 1 && f.ok ? "found" : "idle" }));
      m.push(mark.text("n1", xs[0] + w / 2, y + 74, "all", { anchor: "middle", cls: "label", size: 14 }), mark.text("n2", xs[1] + w / 2, y + 74, "Ok ili Err", { anchor: "middle", cls: "label", size: 14 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pitanje „da li je ovo broj“ postavlja svaki program koji čita podatke, pa odgovor već postoji u standardnoj biblioteci. Metoda ${concept("parse", "<code>parse</code>")} pokuša da pročita vrednost traženog tipa, i vrati <code>Ok</code> ili <code>Err</code>.</p>`],
      ["Gde se pravila razlikuju", `
        <p>Za tip ${concept("f64", "<code>f64</code>")} Rust prihvata sve oblike iz zadatka: znak, tačku na bilo kojoj strani, <code>e</code> i <code>E</code>, ceo izložilac. Prihvata i još nešto:</p>
        <pre>assert!("inf".parse::&lt;f64>().is_ok());
assert!("-infinity".parse::&lt;f64>().is_ok());
assert!("NaN".parse::&lt;f64>().is_ok());</pre>
        <p>To su ispravne vrednosti tipa <code>f64</code>: beskonačnost i rezultat računa koji nema smisla. U zadatku to nisu brojevi. Svaka od tih reči ima slovo koje nije e, pa je dovoljno odbiti sva ostala slova.</p>`],
      ["Zašto ogroman izložilac ne smeta", `
        <p>Primer ${code("-123.456e789")} je po zadatku ispravan, a vrednost ne staje u <code>f64</code>. Čitanje ipak uspeva: rezultat je minus beskonačnost, a ne greška. Da je traženo <code>parse::&lt;i32></code>, prevelik broj bi bio <code>Err</code>, i rešenje ne bi valjalo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tekst se pregleda dvaput: jednom zbog slova, a jednom pri čitanju. Na kraju se cifre pretvaraju u vrednost, i to je posao koji druga rešenja nemaju.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Da li je ovo pošteno rešenje", `
        <p>U stvarnom programu jeste, i obično je najbolje: kratko je, a greške u njemu su drugi već našli. Na razgovoru za posao se verovatno očekuje da pravila napišeš bez pomoći biblioteke. I tada vredi pomenuti ga, zajedno sa zamkom oko <code>inf</code> i <code>nan</code>.</p>
        <p>U drugim jezicima zamke su drugačije. Neki na isto pitanje prihvataju i razmake na krajevima, donju crtu ili heksadecimalan zapis.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>only_e</code> je mala bezimena funkcija smeštena u promenljivu. ${concept("any-i-all", "<code>all</code>")} je zove za svaki bajt i staje na prvom <code>false</code>.</li>
        <li>Makro ${concept("matches", "<code>matches!</code>")} pita da li vrednost odgovara obrascu, ovde malom ili velikom e.</li>
        <li>Tip se metodi zadaje u oštrim zagradama, <code>parse::&lt;f64>()</code>, jer ga iz <code>is_ok()</code> prevodilac ne može zaključiti.</li></ul>`],
    ],
  };

  // ---------- 2. definicija ----------
  const grammar = {
    id: "definicija", tab: "2. Deo po deo", name: "Deo po deo", file: "grammar", title: "Definicija prepisana u funkcije", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Zadatak opisuje broj preko manjih delova: ceo broj, decimalan broj, izložilac. Svaki deo dobije svoju kratku funkciju, a tekst se preseče na mestu gde se delovi spajaju.",
    pro: "Kod se čita kao sama definicija, pa se lako proverava i menja", con: "Svaki znak se pregleda do tri puta",
    why: [["Prednost", "Svako pravilo stoji na jednom mestu i ima ime."], ["Zamka", "Provera „sve su cifre“ prolazi i za prazan tekst."]],
    frames({ s }) {
      const f = [], n = s.length, e = [...s].findIndex(isE), end = e < 0 ? n : e, ok = GOOD.test(s);
      const st = { e: null, whole: null, fraction: null, power: null };
      const push = (o) => f.push({ ...st, ...o });
      push({ hl: ["match s.split_once(['e', 'E'])"], say: e < 0 ? `${code("split_once")} traži prvo slovo e, i ne nalazi ga. Vraća ${code("None")}, pa je ceo tekst broj ispred e.` : `${code("split_once")} seče tekst na prvom slovu e, na mestu ${e}. Levo je ${e ? code(s.slice(0, e)) : "prazan tekst"}, desno ${e + 1 < n ? code(s.slice(e + 1)) : "prazan tekst"}, a samo e ne pripada nijednom delu.`, cut: e });
      st.e = e;
      const from = isSign(s[0]) && end > 0 ? 1 : 0, base = s.slice(from, end), dot = base.indexOf("."), whole = dot < 0 ? base : base.slice(0, dot), fraction = dot < 0 ? "" : base.slice(dot + 1);
      push({ focus: [0, end], drop: from ? 0 : -1, hl: ["text.strip_prefix(['+', '-']).unwrap_or(text)"], say: from ? `Sa početka se skida jedan znak, ${code(s[0])}. Da iza njega stoji još jedan, on bi ostao, i kasnije pao jer nije cifra.` : "Na početku nema znaka, pa ostaje sve kako jeste." });
      st.from = from; st.whole = whole; st.fraction = fraction;
      push({ focus: [from, end], drop: dot < 0 ? -1 : from + dot, hl: ["digits.split_once('.')"], say: dot < 0 ? `Tačke nema. Ceo tekst je ${code("whole")}, a ${code("fraction")} je prazan.` : `Prva tačka deli ostatak na ${code("whole")} i ${code("fraction")}. Da ima još neka tačka, ostala bi u drugom delu i tamo bila greška.` });
      const fail = (say, hl) => push({ done: true, answer: false, hl, say });
      const any = whole !== "" || fraction !== "";
      push({ check: "any", good: any, focus: [from, end], hl: ["let any = !whole.is_empty()"], say: any ? "Bar jedna strana tačke nije prazna." : `Obe strane su prazne, dakle nema nijedne cifre. Ova provera je neophodna: ${code("only_digits")} bi za prazan tekst rekao da je sve u redu.` });
      if (!any) { fail(`Osnova nije broj, pa je odgovor ${code("false")}.`, ["Some((base, power)) => decimal(base)", "None => decimal(&s)"].slice(e < 0 ? 1 : 0, e < 0 ? 2 : 1)); return f; }
      const goodBase = /^\d*$/.test(whole) && /^\d*$/.test(fraction);
      push({ check: "digits", good: goodBase, focus: [from, end], hl: ["any && only_digits(whole) && only_digits(fraction)"], say: goodBase ? `Oba dela imaju samo cifre, pa je osnova ispravna.${whole === "" || fraction === "" ? " Prazan deo prolazi, i to je ovde baš ono što treba." : ""}` : `U delu ${code(/^\d*$/.test(whole) ? fraction : whole)} nije sve cifra.` });
      if (!goodBase) { fail(`Osnova nije ispravna, pa se izložilac i ne gleda. Odgovor je ${code("false")}.`, [e < 0 ? "None => decimal(&s)" : "Some((base, power)) => decimal(base)"]); return f; }
      if (e < 0) { push({ done: true, answer: ok, hl: ["None => decimal(&s)"], say: `Izložioca nema, pa je odgovor ${code(ok)}.` }); return f; }
      const pf = e + 1 < n && isSign(s[e + 1]) ? e + 2 : e + 1, power = s.slice(pf);
      st.power = power;
      const goodPower = /^\d+$/.test(power);
      push({ focus: [pf, n], drop: pf > e + 1 ? e + 1 : -1, check: "power", good: goodPower, hl: ["!digits.is_empty() && only_digits(digits)"], say: `Izložilac mora da bude ceo broj. ${pf > e + 1 ? "Znak se skida na isti način. " : ""}${power === "" ? "Cifara nema, pa nije ispravan." : goodPower ? `Ostaje ${code(power)}: ima cifara, i sve su cifre.` : `Ostaje ${code(power)}, a tu nije sve cifra.${power.includes(".") ? " Funkcija za ceo broj tačku ne pominje, pa je time i zabranjena." : ""}`}` });
      push({ done: true, answer: ok, hl: ["Some((base, power)) => decimal(base)"], say: ok ? `Ispravna su oba dela, pa je odgovor ${code("true")}.` : `Osnova je ispravna, ali izložilac nije. Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, { s }) {
      const m = [counter(f.done ? `odgovor: ${f.answer}` : signs(s.length))];
      m.push(...row(s, (i) => (f.done ? (f.answer ? "found" : "compare") : i === f.cut ? "compare" : f.focus ? (i === f.drop ? "compare" : i >= f.focus[0] && i < f.focus[1] ? "active" : "dim") : "idle")));
      const box = (key, k, label, v, state) => { const x = 30 + k * 240; m.push(mark.text(key + "t", x, 154, label, { cls: "label", size: 15 }), mark.cell(key, x, 166, 220, 44, v === null ? "" : v === "" ? "prazno" : v, { size: v === "" ? 14 : 16, state })); };
      const st = (v, on) => (v === null ? "ghost" : on ? (f.good ? "found" : "compare") : "seen");
      const base = f.check === "any" || f.check === "digits";
      const bad = (v) => f.check === "digits" && !/^\d*$/.test(v);
      box("whole", 0, "whole", f.whole, f.check === "digits" && f.whole !== null ? (bad(f.whole) ? "compare" : "found") : st(f.whole, base));
      box("fraction", 1, "fraction", f.fraction, f.check === "digits" && f.fraction !== null ? (bad(f.fraction) ? "compare" : "found") : st(f.fraction, base));
      box("power", 2, "cifre izložioca", f.power, st(f.power, f.check === "power"));
      return [...m, ...formula(248, f.done ? verdictText(f.answer) : "")];
    },
    article: [
      ["Ideja", `
        <p>Pravila iz zadatka već imaju oblik programa. „Broj je ceo ili decimalan, a iza njega po želji e i ceo broj.“ Reč „ceo broj“ se pojavljuje na dva mesta, pa je to funkcija koja se zove iz oba.</p>
        <p>Ovakav opis, u kom se veći deo definiše preko manjih, zove se gramatika, a postupak ${concept("rastavljanje-po-gramatici", "rastavljanje po gramatici")}. Na isti način rade i čitači programskih jezika, samo što je tamo pravila mnogo više.</p>`],
      ["Kako su delovi povezani", `
        <pre>broj      = decimalan | decimalan e ceo
decimalan = znak? cifre* (. cifre*)?     bar jedna cifra ukupno
ceo       = znak? cifre+</pre>
        <p>Ceo broj je i poseban slučaj decimalnog, onaj bez tačke. Zato za osnovu nije potrebna posebna grana: <code>decimal</code> prihvata oba.</p>`],
      ["Zašto seći na prvom e", `
        <p>U ispravnom broju postoji najviše jedno e, pa je prvo ujedno i jedino. Ako ih ima više, drugo ostane u izložiocu, a tamo su dozvoljene samo cifre. Broj tekstova sa dva e tako otpada bez ijednog dodatnog uslova. Isto važi i za drugu tačku.</p>`],
      ["Zamka sa praznim tekstom", `
        <p>${concept("any-i-all", "<code>all</code>")} na praznom nizu vraća <code>true</code>: nema nijednog znaka koji bi prekršio pravilo. Za deo iza tačke to odgovara, jer sme da bude prazan. Za izložilac ne odgovara, jer bi ${code("1e")} prošlo. Zato <code>integer</code> traži i da tekst nije prazan, a <code>decimal</code> da bar jedan od dva dela nije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jednom se traži e, jednom tačka, i jednom se proveravaju cifre. To su tri kratka prolaza umesto jednog.</p>
        <p><b>Memorija, O(1).</b> Delovi su pogledi u isti tekst: adresa i dužina. Ništa se ne kopira.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-once", "<code>split_once</code>")} vraća <code>Option</code> sa dva dela, pa slučaj „nema razdvajača“ ne može da se zaboravi.</li>
        <li>${concept("strip-prefix", "<code>strip_prefix</code>")} skida najviše jedan znak. Da je korišćeno <code>trim_start_matches</code>, skinulo bi sve, i ${code("--6")} bi postalo ispravno.</li>
        <li>Funkcije su unutar glavne, da bi ceo kod mogao odjednom da se prekopira u LeetCode. Redosled nije bitan: <code>decimal</code> sme da zove i funkciju napisanu ispod sebe.</li></ul>`],
    ],
  };

  // ---------- 3. tabela ----------
  const X = 8, NEXT = [[2, 1, 3, X, X], [2, X, 3, X, X], [2, X, 4, 5, X], [4, X, X, X, X], [4, X, X, 5, X], [7, 6, X, X, X], [7, X, X, X, X], [7, X, X, X, X]];
  const NAMES = ["početak", "znak", "cifre", "tačka bez cifre", "tačka i cifra", "slovo e", "znak izložioca", "cifre izložioca"], KINDS = ["cifra", "+ −", ".", "e", "ostalo"], END = [2, 4, 7];
  const kindOf = (c) => (isDigit(c) ? 0 : isSign(c) ? 1 : c === "." ? 2 : isE(c) ? 3 : 4);
  const table = {
    id: "tabela", tab: "3. Tabela stanja", name: "Tabela stanja", file: "state_table", title: "Osam stanja, pet vrsta znakova", height: 390,
    time: "O(n)", space: "O(1)",
    lead: "Sve što treba znati o pročitanom početku staje u jedan broj od 0 do 7, stanje. Tabela za svako stanje i svaku vrstu znaka kaže u koje se stanje prelazi, ili da prelaza nema.",
    pro: "Svi slučajevi se vide odjednom, pa nijedan ne može da se zaboravi", con: "Tabela se teže čita bez crteža, i svaki korak čeka na prethodni",
    why: [["Prednost", "Kad se pravila promene, menja se tabela, a petlja ostaje ista."], ["Zamka", "Nije dovoljno da greške nije bilo: i poslednje stanje mora da bude dozvoljeno."]],
    frames({ s }) {
      const f = [], n = s.length; let state = 0; const told = new Set();
      f.push({ state, hl: ["let mut state = 0;"], say: "Pre prvog znaka je stanje 0. U tom redu tabele piše šta sme da bude prvi znak: cifra, plus ili minus, ili tačka. Krstić znači da prelaza nema." });
      for (let i = 0; i < n; i++) {
        const k = kindOf(s[i]), to = NEXT[state][k], from = state;
        if (to === X) {
          f.push({ i, state: from, k, bad: true, hl: ["if state == BAD {"], say: `Znak ${code(s[i])} je u koloni „${KINDS[k]}“, a u redu ${from} (${NAMES[from]}) tu stoji krstić. Prelaza nema${from > 4 && k === 2 ? ": izložilac mora da bude ceo broj" : ""}.` });
          f.push({ i, state: from, k, bad: true, done: true, answer: false, hl: ["if state == BAD {"], say: `Nijedan nastavak ne može da popravi pogrešan početak, pa se odmah vraća ${code("false")}. ${n - i - 1 ? `Ostatak, ${signs(n - i - 1)}, nije ni pročitan.` : ""}` });
          return f;
        }
        state = to;
        const note = told.has(to) ? "" : { 1: " Iza znaka sme cifra ili tačka, ali ne i još jedan znak.", 2: " Ovo je već ispravan broj, i da se tekst ovde završi, odgovor bi bio da.", 3: " Cifre još nema, pa se tekst ovde ne sme završiti.", 4: from === 2 ? " Cifra je već bila, pa iza tačke ne mora da stoji ništa." : "", 5: " Od sada pravila važe iz početka, samo bez tačke.", 6: " Sada cifra mora da dođe.", 7: " I ovo je ispravan kraj." }[to] ?? "";
        told.add(to);
        f.push({ i, state: from, to, k, hl: ["state = NEXT[usize::from(state)][kind];"], say: from === to ? `Znak ${code(s[i])}: stanje ostaje ${to}, ${NAMES[to]}.` : `Znak ${code(s[i])}, kolona „${KINDS[k]}“: iz stanja ${from} se prelazi u ${to}, ${NAMES[to]}.${note}` });
      }
      const ok = END.includes(state);
      f.push({ i: n, state, done: true, answer: ok, hl: ["GOOD.contains(&state)"], say: `Tekst je pročitan bez greške i automat je u stanju ${state}, ${NAMES[state]}. ${ok ? "To je jedno od tri stanja u kojima broj sme da se završi, pa je odgovor" : "U njemu broj ne sme da se završi, jer nešto još nedostaje. Odgovor je"} ${code(ok)}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.done ? `odgovor: ${f.answer}` : `state = ${f.to ?? f.state}`)], now = f.to ?? f.state;
      m.push(...row(s, (i) => (f.done && f.i === n ? (f.answer ? "found" : "compare") : f.i == null || i > f.i ? (f.done ? "dim" : "idle") : i < f.i ? "seen" : f.bad ? "compare" : "active")));
      const x0 = 284, y0 = 144, w = 62, h = 28;
      KINDS.forEach((t, k) => m.push(mark.text("k" + k, x0 + k * w + w / 2 - 3, y0 - 10, t, { anchor: "middle", size: 14, cls: f.k === k ? "strong" : "label" })));
      NEXT.forEach((line, r) => {
        m.push(mark.text("r" + r, x0 - 14, y0 + r * h + 18, `${NAMES[r]}  ${r}`, { anchor: "end", size: 14, cls: r === f.state ? "strong" : "label" }));
        if (END.includes(r)) m.push(mark.text("ok" + r, x0 + 5 * w + 8, y0 + r * h + 18, "✓ sme kraj", { size: 13, cls: r === now && f.done && !f.bad ? "strong" : "label" }));
        line.forEach((v, k) => m.push(mark.cell(`t${r}_${k}`, x0 + k * w, y0 + r * h, w - 6, h - 5, v === X ? "×" : v, { size: 14, state: f.k === k && r === f.state ? (f.bad ? "compare" : "found") : r === (f.done && f.i === n ? f.state : f.k == null ? f.state : -1) ? "active" : v === X ? "ghost" : "idle" })));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Da bi se odlučilo da li je sledeći znak dozvoljen, nije potrebno pamtiti ceo početak teksta. Posle ${code("-12")} i posle ${code("7")} važe potpuno ista pravila. Svi počeci sa istim pravilima čine jedno <b>stanje</b>, a ovde ih ima osam.</p>
        <p>To je ${concept("konacni-automat", "konačni automat")}. U zadatku <a href="../leetcode_0008_atoi/index.html#automat">String to Integer</a> su prelazi zapisani kroz <code>match</code>. Ovde ih je više, pa su u tabeli.</p>`],
      ["Kako su stanja nađena", `
        <p>Za svaki početak se postavljaju dva pitanja: šta sme da usledi, i da li tekst sme ovde da se završi? Ako su oba odgovora ista, stanje je isto.</p>
        <p>Najlakše se pogreši kod tačke. Posle ${code("4.")} tekst sme da se završi, a posle ${code(".")} ne sme. Zato su to dva stanja, 4 i 3, iako je poslednji znak u oba slučaja tačka. Čim iza tačke stigne cifra, razlika nestaje i oba vode u 4.</p>
        <p>Stanja 6 i 7 imaju isti red u tabeli: dalje sme samo cifra. Ne mogu da se spoje, jer u 7 tekst sme da se završi, a u 6 ne sme.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog znaka važi: broj u <code>state</code> opisuje upravo pročitani početak. Na početku važi, jer stanje 0 opisuje prazan tekst. Svaki red tabele je proveren posebno, pa važi i posle sledećeg znaka. Na kraju stanje opisuje ceo tekst, i ostaje da se pogleda da li je među tri završna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za svaki znak se odredi kolona, i pročita se jedno polje.</p>
        <p><b>Memorija, O(1).</b> Tabela ima 40 bajtova i upisana je u sam program.</p>`],
      ["Zašto tabela nije brža od običnih uslova", `
        <p>Deluje da bi čitanje iz tabele moralo da bude najbrže. Adresa polja zavisi od stanja, a stanje od prethodnog čitanja. Koraci zato čekaju jedan na drugi. Kod zastavica procesor nagađa ishod uslova i nastavlja unapred, a kako su skoro svi znakovi cifre, nagađanje uglavnom uspeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela je ${concept("const", "<code>const</code>")} unutar funkcije. Tip <code>[[u8; 5]; 8]</code> navodi obe dimenzije, pa zaboravljeno polje javlja prevodilac.</li>
        <li><code>usize::from(state)</code> pretvara bajt u indeks. Za razliku od <code>as</code>, ne bi se prevelo kad bi pretvaranje moglo da izgubi deo vrednosti.</li>
        <li><code>GOOD.contains(&amp;state)</code> traži referencu, jer metoda važi i za tipove koji se ne kopiraju.</li></ul>`],
    ],
  };

  // ---------- 4. zastavice ----------
  const flags = {
    id: "zastavice", tab: "4. Tri zastavice", name: "Tri zastavice", file: "flags", best: true, technique: ["Finite automaton"], title: "Da li je već bila cifra, tačka, slovo e?", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Tekst se čita jednom, sleva nadesno. Tri promenljive pamte šta je već viđeno, a svaka vrsta znaka ima jedno kratko pravilo. Na kraju se pita da li je u poslednjem delu bila bar jedna cifra.",
    pro: "Jedan prolaz i tri logičke vrednosti, bez tabele i pomoćnih funkcija", con: "Zastavice važe zajedno, pa se iz koda ne vidi odmah da su pokriveni svi slučajevi",
    why: [["Zašto je izabrano", "U merenju najbrže na ispravnim brojevima, a pravila staju u četiri grane."], ["Zamka", "Kod slova e se <code>digit</code> vraća na <code>false</code>, jer izložilac traži svoju cifru."]],
    frames({ s }) {
      const f = [], n = s.length, v = { digit: false, dot: false, exponent: false }; let told = {};
      const push = (o) => f.push({ ...v, ...o });
      const once = (k, t) => (told[k] ? "" : ((told[k] = true), t));
      push({ hl: ["let (mut digit, mut dot, mut exponent) = (false, false, false);"], say: "Na početku ništa nije viđeno, pa su sve tri zastavice spuštene." });
      for (let i = 0; i < n; i++) {
        const c = s[i], fail = (hl, why) => { push({ i, bad: true, hl, say: why }); push({ i, bad: true, done: true, answer: false, hl, say: `Odgovor je ${code("false")}.${i + 1 < n ? " Ostatak teksta se ne čita." : ""}` }); return f; };
        if (isDigit(c)) { const was = v.digit; v.digit = true; push({ i, set: was ? null : "digit", hl: ["b'0'..=b'9' => digit = true,"], say: was ? `Još jedna cifra, ${code(c)}. Ništa se ne menja.` : v.exponent ? `Cifra ${code(c)}: izložilac je dobio svoju prvu cifru.` : `Cifra ${code(c)}, i ${code("digit")} se podiže. Cifra je dozvoljena na svakom mestu, pa se ništa ne proverava.` }); }
        else if (isSign(c)) {
          if (i > 0 && !isE(s[i - 1])) return fail(["if i > 0 && !matches!(bytes[i - 1]"], `Znak ${code(c)} nije ni na početku ni odmah iza slova e. Ispred njega stoji ${code(s[i - 1])}, pa zapis nije ispravan.`);
          push({ i, hl: ["if i > 0 && !matches!(bytes[i - 1]"], say: i ? `Znak ${code(c)} odmah iza slova e: to je znak izložioca, i dozvoljen je.` : `Znak ${code(c)} na samom početku je dozvoljen.${once("sign", " Nijedna zastavica se ne menja: da li sme još jedan znak, odlučuje samo njegovo mesto.")}` });
        } else if (c === ".") {
          if (v.dot || v.exponent) return fail(["if dot || exponent {"], v.exponent ? `Tačka, a slovo e je već pročitano. Izložilac mora da bude ceo broj, pa zapis nije ispravan.` : "Druga tačka u istom broju. Zapis nije ispravan.");
          v.dot = true; push({ i, set: "dot", hl: ["dot = true;"], say: `Prva tačka, i još nismo u izložiocu. Podiže se ${code("dot")}.${v.digit ? "" : " Cifra još nije viđena, ali može da dođe iza tačke, pa to sada nije greška."}` });
        } else if (isE(c)) {
          if (v.exponent || !v.digit) return fail(["if exponent || !digit {"], v.exponent ? "Drugo slovo e. Zapis nije ispravan." : `Slovo ${code(c)}, a ispred njega nema nijedne cifre. Nema šta da se množi stepenom broja 10.`);
          v.exponent = true; v.digit = false; push({ i, set: "exponent", reset: true, hl: ["exponent = true;", "digit = false;"], say: `Slovo ${code(c)}, prvo i iza bar jedne cifre. Podiže se ${code("exponent")}, a ${code("digit")} se <b>spušta</b>: izložilac mora da ima svoju cifru, i ona ispred e se ne računa.` });
        } else return fail(["_ => return false,"], `Slovo ${code(c)} u broju nema šta da traži.`);
      }
      const d = v.digit;
      push({ i: n, done: true, answer: d, set: "digit", hl: [LAST], say: d ? `Tekst je pročitan do kraja, a ${code("digit")} je podignut: poslednji deo ima bar jednu cifru. Odgovor je ${code("true")}.` : `Nijedan znak nije bio pogrešan, ali je ${code("digit")} spušten. ${v.exponent ? "Iza slova e nema nijedne cifre" : "U celom tekstu nema nijedne cifre"}, pa je odgovor ${code("false")}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.done ? `odgovor: ${f.answer}` : f.i == null ? signs(n) : `znak ${f.i + 1} od ${n}`)];
      m.push(...row(s, (i) => (f.i === n ? (f.answer ? "found" : "compare") : f.i == null || i > f.i ? (f.done ? "dim" : "idle") : i < f.i ? "seen" : f.bad ? "compare" : "active")));
      if (f.i != null && f.i < n) m.push(at(f.i, n, "i", f.bad ? "compare" : "active"));
      [["digit", "bila je cifra"], ["dot", "bila je tačka"], ["exponent", "bilo je e"]].forEach(([k, t], j) => {
        const x = 60 + j * 225;
        m.push(mark.cell(k, x, 184, 190, 42, `${k}: ${f[k] ? "da" : "ne"}`, { size: 16, sub: t, state: f.reset && k === "digit" ? "compare" : f.set === k ? (f.done && !f.answer ? "compare" : f.done ? "found" : "active") : f[k] ? "seen" : "ghost" }));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Čovek koji proverava broj ne pamti sve što je pročitao, nego samo nekoliko činjenica: bila je cifra, bila je tačka, prošao sam slovo e. Od njih i od prethodnog znaka zavisi da li je sledeći znak dozvoljen.</p>
        <table><thead><tr><th>Znak</th><th>Sme ako</th><th>Posle njega</th></tr></thead><tbody>
        <tr><td>cifra</td><td>uvek</td><td><code>digit</code> se podiže</td></tr>
        <tr><td><code>+</code> <code>-</code></td><td>na početku je, ili odmah iza e</td><td>ništa</td></tr>
        <tr><td><code>.</code></td><td>nije bilo tačke ni slova e</td><td><code>dot</code> se podiže</td></tr>
        <tr><td><code>e</code> <code>E</code></td><td>nije bilo e, a bilo je cifre</td><td><code>exponent</code> se podiže, <code>digit</code> se spušta</td></tr>
        <tr><td>ostalo</td><td>nikad</td><td></td></tr></tbody></table>`],
      ["Zašto se digit spušta", `
        <p>Bez toga bi ${code("1e")} prošlo: cifra je viđena, nijedan znak nije pogrešan. Pošto i osnova i izložilac moraju da imaju bar jednu cifru, isto pitanje se postavlja dvaput. Prvi put kad naiđe e, a drugi put na kraju teksta. Između se zastavica vraća na početak.</p>
        <p>Tako jedna provera na kraju, samo <code>digit</code>, pokriva pet različitih grešaka: prazan tekst, ${code("+")}, ${code(".")}, ${code("1e")} i ${code("1e-")}.</p>`],
      ["Zašto se dot ne spušta", `
        <p>U izložiocu tačke ionako nema, pa je svejedno da li je u osnovi postojala. Uslov <code>dot || exponent</code> pokriva oba slučaja jednim pitanjem.</p>`],
      ["Zašto je tačno", `
        <p>Tri zastavice daju osam kombinacija, ali ne nastupaju sve. Uz poslednji pročitani znak opisuju ista stanja kao tabela iz prethodnog rešenja. Na primer, spušten <code>digit</code> i podignut <code>dot</code> znače „tačka bez cifre“, dakle stanje 3.</p>
        <p>U testovima su oba rešenja poređena na svim tekstovima do sedam znakova sastavljenim od cifre, plusa, minusa, tačke, slova e i slova x, što je preko 300.000 tekstova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak se pogleda jednom, a kod znaka + ili − i onaj ispred njega. Za najduži dozvoljen tekst to je 20 koraka.</p>
        <p><b>Memorija, O(1).</b> Tri logičke vrednosti i brojač.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("as-bytes", "<code>as_bytes</code>")} daje pristup po mestu, potreban zbog <code>bytes[i - 1]</code>. Uslov <code>i > 0 &amp;&amp;</code> stoji prvi, pa se za prvi znak levi sused i ne čita.</li>
        <li><code>b'0'..=b'9'</code> je obrazac koji hvata opseg, sa uključenim krajevima.</li>
        <li>${concept("match", "<code>match</code>")} mora da pokrije sve bajtove. Grana <code>_</code> zato ne može da se zaboravi, a ona odbija sva ostala slova, pa i ona iz reči <code>inf</code>.</li></ul>`],
    ],
  };
  // Poslednji red funkcije je samo „digit“, a to se javlja i drugde; ističe se komentar iznad njega.
  const LAST = "poslednji deo je ostao bez cifre";

  LC.start({
    number: 65, title: "Valid Number", difficulty: "Teško", url: "https://leetcode.com/problems/valid-number/",
    meta: {
      date: "2026-12-13",
      card: "čeka: Čitanje brojeva iz nepouzdanog teksta",
      summary: "Da li je ceo tekst ispravno zapisan broj, sa znakom, tačkom i izložiocem po želji?",
      topics: ["Strings"],
      techniques: ["Finite automaton", "Recursive descent parsing", "Simulation"],
      structures: ["Array", "String"],
      rust: ["any and all", "as_bytes", "const", "enumerate", "f64", "match", "matches!", "parse", "split_once", "strip_prefix"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 22 }],
      presets: [
        { label: "Izložilac nije ceo", values: { s: "-4.7e+2.5" } },
        { label: "Ispravan, sa svim delovima", values: { s: "-123.456e789" } },
        { label: "LeetCode 1: 0", values: { s: "0" } },
        { label: "LeetCode 2: e", values: { s: "e" } },
        { label: "LeetCode 3: .", values: { s: "." } },
        { label: "Ništa iza e", values: { s: "62E-" } },
        { label: "Biblioteka kaže da, zadatak ne", values: { s: "-inf" } },
        { label: "Cifre samo iza tačke", values: { s: "+.8" } },
        { label: "Slovo u sredini", values: { s: "95a54e53" } },
      ],
      parse(v) {
        const s = v.s.trim().replace(/^"(.*)"$/, "$1");
        if (!s.length || s.length > 20) throw new Error("s: treba od 1 do 20 znakova.");
        if (!/^[A-Za-z0-9+\-.]*$/.test(s)) throw new Error("s: dozvoljena su engleska slova, cifre, +, − i tačka.");
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), digits = (k) => Array.from({ length: k }, () => r(10)).join(""), sign = () => ["", "", "+", "-"][r(4)];
        if (r(4) === 0) return { s: Array.from({ length: 1 + r(5) }, () => "07+-.eEx"[r(8)]).join("") };
        let s = sign() + [digits(1 + r(5)), digits(1 + r(3)) + ".", "." + digits(1 + r(3)), digits(1 + r(3)) + "." + digits(1 + r(3))][r(4)] + (r(2) ? "eE"[r(2)] + sign() + digits(1 + r(3)) : "");
        // Pokvari jedno mesto: ubaci, izbaci ili zameni znak.
        if (r(2)) { const i = r(s.length); s = s.slice(0, i) + ["", "+", ".", "e", "i"][r(5)] + s.slice(i + r(2)); }
        return { s: s || "." };
      },
      valid: ({ s }, ans) => ans === GOOD.test(s),
    },
    scenes: [task, library, grammar, table, flags],
    compare: {
      nLabel: "broj znakova",
      race: [4, 10, 20],
      layouts: [["valid", "ispravni brojevi"], ["late", "greška na poslednjem znaku"], ["junk", "slučajni znakovi"]],
      benchNote: "Medijana 21 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. Pravljenje ulaza i oslobađanje memorije se ne mere, jer traju duže od samih rešenja. Zadatak dozvoljava do 20 znakova.",
      verdictTitle: "Izabrano: tri zastavice",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), ns = (x) => `${num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x))} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const v = at("valid", 20), names = { library_parse: "biblioteka", grammar: "deo po deo", state_table: "tabela stanja" }, layouts = { valid: "ispravnim brojevima", late: "grešci na kraju", junk: "slučajnim znakovima" };
        const lost = Object.entries(layouts).flatMap(([l, t]) => Object.keys(names).map((k) => { const worse = bench[l].filter((r) => r[k] < r.flags * 0.97); const top = worse.sort((a, b) => a[k] / a.flags - b[k] / b.flags)[0]; return top && `na ${t}, kad je n = ${top.n}, brža je ${names[k]} (${ns(top[k])} prema ${ns(top.flags)})`; })).filter(Boolean);
        return `<p>Sva četiri rešenja su O(n) i bez dodatne memorije, pa odlučuje merenje. Ispravan broj od 20 znakova zastavice provere za ${ns(v.flags)}.</p>
        <ul><li><b>Zašto ne tabela stanja:</b> na istim brojevima traje ${ns(v.state_table)}, ${x(v.state_table, v.flags)} puta duže. Ako je pravila mnogo ili se često menjaju, tabela je ipak bolji izbor.</li>
        <li><b>Zašto ne deo po deo:</b> više kratkih prolaza umesto jednog, ${ns(v.grammar)}. Najlakše se čita i najlakše se proverava prema tekstu zadatka.</li>
        <li><b>Zašto ne biblioteka:</b> uz proveru računa i vrednost, pa traje ${ns(v.library_parse)}, ${x(v.library_parse, v.flags)} puta duže. U stvarnom programu je to ipak prvi izbor, jer vrednost obično i treba.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Ista pravila, četiri zapisa", `
          <p>Nijedno rešenje ne koristi ideju koju druga nemaju. Razlikuju se po tome gde pravila žive:</p>
          <ul><li><b>biblioteka:</b> u tuđem kodu, a ti moraš da znaš tačno šta on prihvata;</li>
          <li><b>deo po deo:</b> u funkcijama koje nose imena iz zadatka;</li>
          <li><b>tabela:</b> u podacima, a petlja o brojevima ne zna ništa;</li>
          <li><b>zastavice:</b> u uslovima, po jedan za svaku vrstu znaka.</li></ul>`],
        ["Kako čitati grafikon", `
          <p>Sve su razlike u desetinama nanosekundi, pa ni najsporije rešenje u običnom programu ne bi smetalo. Za kratke tekstove veliki deo vremena je sam poziv funkcije.</p>
          <p>Kod slučajnih znakova linije su skoro vodoravne. Takav tekst se pokvari već posle nekoliko znakova, pa dužina ostatka nije bitna. Rešenje deo po deo i tada prvo traži slovo e, i zato mu vreme malo raste.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Treba ti i vrednost:</b> <code>parse</code>, uz odluku šta radiš sa <code>inf</code> i <code>nan</code>.</li>
          <li><b>Treba samo provera, po pravilima koja nisu ista kao u Rustu:</b> deo po deo. Novo pravilo je nova kratka funkcija.</li>
          <li><b>Pravila dolaze spolja ili ih je mnogo:</b> tabela, koju mogu da naprave i alati.</li>
          <li><b>Proverava se ogromna količina kratkih tekstova:</b> zastavice.</li></ul>`],
        ["Kako se ovakav zadatak testira", `
          <p>Spisak primera uvek nešto propusti. Bolje je uzeti nekoliko bitnih znakova (cifru, plus, minus, tačku, e i jedno obično slovo), pa napraviti <b>sve</b> tekstove do neke dužine. Svaka greška u pravilima se vidi već na kratkom tekstu. Rešenja se porede i međusobno i sa spiskom dozvoljenih oblika, koji je napisan na sasvim drugi način.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Regularni izraz,</b> <code>^[+-]?(\\d+\\.?\\d*|\\.\\d+)([eE][+-]?\\d+)?$</code>. Cela definicija u jednom redu. Standardna biblioteka Rusta nema regularne izraze, pa na LeetCode-u zavisi od dodatne biblioteke. Iza njega je opet konačni automat. Ova stranica ga koristi da proveri sva rešenja na slučajnim ulazima.</li>
          <li><b>Automat kroz <code>match</code></b> po paru (stanje, znak). Isto što i tabela, samo drugačije zapisano. Tako je rešen zadatak <a href="../leetcode_0008_atoi/index.html#automat">8</a>.</li>
          <li><b>Jedan indeks koji redom preskače delove:</b> znak, cifre, tačku, cifre, e, znak, cifre. To je rastavljanje po istim pravilima, samo bez sečenja teksta.</li></ul>`],
      ],
    },
  });
})();
