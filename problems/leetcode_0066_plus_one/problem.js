// Plus One: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 44, P = 50, C = W / 2, MAX = 12;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nines = (n) => `${n} ${plural(n, "devetka", "devetke", "devetki")}`;
  const list = (d) => code(`[${d.join(", ")}]`);
  /** Koliko devetki ima na kraju. */
  const tail = (v) => { let t = 0; while (t < v.length && v[v.length - 1 - t] === 9) t++; return t; };

  // ---------- zajedničko crtanje ----------
  // Brojevi su poravnati udesno, jer im se tako poklapaju kolone. Levo ima mesta za jednu cifru više.
  const colX = (p, n) => C + ((n + 1) * P) / 2 - (p + 1) * P + (P - S) / 2; // p-to mesto sdesna
  const row = (key, d, y, state = () => "idle", o = {}) => d.flatMap((x, i) => (x == null ? [] : [mark.cell(`${key}${o.fromLeft ? i : d.length - 1 - i}`, colX(d.length - 1 - i, o.n ?? d.length), y, S, S, x, { state: state(i), sub: o.sub?.(i), size: 20 })]));
  const label = (key, y, t) => mark.text("l" + key, 14, y, t, { cls: "label", size: 14 });
  const counter = (t) => mark.text("count", C, 28, t, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, t) => (t ? [mark.text("formula", C, y, t, { anchor: "middle", cls: "strong", size: 18 })] : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250,
    lead: "Broj je zapisan kao niz cifara, od najviše ka najnižoj. Dodaj mu jedan i vrati cifre zbira, opet kao niz.",
    frames({ v }) {
      const n = v.length, t = tail(v), out = String(BigInt(v.join("")) + 1n).split("").map(Number);
      return [
        { say: `Niz ${list(v)} predstavlja broj ${v.join("")}. Poslednji element su jedinice, pa se jedan dodaje tamo.` },
        { t, say: t === 0 ? `Poslednja cifra je ${v[n - 1]}. Nije devetka, pa samo ona raste, a sve ostale ostaju iste.` : t === n ? `Sve cifre su devetke: ${t === 1 ? "jedna jedina" : `ima ih ${t}`}. Prenos će proći kroz ceo broj, i rezultat će imati cifru više.` : `Na kraju ${t === 1 ? "je jedna devetka" : `su ${nines(t)}`}. Devet plus jedan je deset, pa se piše nula, a jedinica prenosi ulevo. Prenos staje tek na cifri ${v[n - 1 - t]}.` },
        { t, out, answer: out, say: `Rezultat je ${list(out)}.${out.length > n ? " Niz je postao duži za jedno mesto, i to je jedini slučaj u kom se dužina menja." : ""}` },
      ];
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(`cifara: ${n}`), label("a", 94, "digits"), ...row("a", v, 66, (i) => (f.t == null ? "idle" : i >= n - f.t ? "compare" : i === n - 1 - f.t ? "active" : "idle"), { n })];
      if (f.out) m.push(label("r", 184, "zbir"), ...row("r", f.out, 156, (i) => (i >= f.out.length - f.t - 1 ? "found" : "idle"), { n }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Brojač kilometara pokazuje 12.499. Posle još jednog kilometra se poslednje dve devetke okrenu na nulu, a cifra ispred njih poraste. Sve levo od nje se ne pomeri. Zadatak traži baš to, za broj zapisan kao niz cifara.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>[1, 2, 3]     ->  [1, 2, 4]
[4, 3, 2, 1]  ->  [4, 3, 2, 2]
[9]           ->  [1, 0]</pre>`],
      ["Zašto se niz ne pretvori u broj", `
        <p>Prva pomisao je da se od cifara sastavi broj, doda jedan i opet rastavi. Cifara ima do 100. U ${code("u64")} staje najviše 20, a u ${code("u128")}, najveći ugrađeni tip u Rustu, 39. Za duži broj bi se račun prelio: program bi se prekinuo ili bi tiho dao pogrešan rezultat.</p>
        <p>Zato se računa cifra po cifra. Vidi ${concept("prenos-cifre", "Prenos cifre")}.</p>`],
      ["Zamke", `
        <ul><li><b>Devetke na kraju.</b> Prenos može da ide preko više mesta, a ne samo na susedno.</li>
        <li><b>Same devetke.</b> 999 + 1 = 1000. Nema cifre koja bi upila prenos, pa niz mora da poraste.</li>
        <li><b>Devetka u sredini.</b> U 1989 prva devetka nije na kraju, i ona ostaje devetka, jer prenos stane pre nje. Ko menja sve devetke u nule, ovde pogreši.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Cifara ima od 1 do 100, i svaka je od 0 do 9.</li>
        <li>Broj nema vodećih nula, osim kad je sam broj nula. Zato prva cifra rezultata nikad ne treba da se briše.</li></ul>`],
    ],
  };

  // ---------- 1. prenos kroz ceo broj ----------
  const through = {
    id: "ceo_broj", tab: "1. Prenos kroz ceo broj", name: "Prenos kroz ceo broj", file: "carry_through", title: "Saberi kao da je drugi broj bilo koji", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Jedinica se posmatra kao prenos koji ulazi u poslednju kolonu. Dalje ide obično sabiranje kroz sve cifre, a rezultat se slaže u nov niz.",
    pro: "Opšti postupak: menja se samo početni prenos ili se doda drugi broj", con: "Prođe kroz sve cifre i kad se promeni samo poslednja",
    why: [["Prednost", "Nema nijednog posebnog slučaja osim poslednjeg prenosa."], ["Mana", "Pravi nov niz i prepisuje cifre koje su već tačne."]],
    frames({ v }) {
      const n = v.length, f = [{ done: 0, carry: 1, res: [], hl: ["let mut carry = 1;"], say: "Prenos na početku nije nula, nego jedan. To je jedinica koju treba dodati, pa za nju ne treba poseban korak." }], res = [];
      let carry = 1;
      for (let p = 0; p < n; p++) {
        const d = v[n - 1 - p], sum = d + carry, was = carry;
        res.push(sum % 10); carry = Math.floor(sum / 10);
        f.push({ p, carry, res: [...res], text: `${d} + ${was} = ${sum}`, hl: ["let sum = digit + carry;", "result.push(sum % 10);", "carry = sum / 10;"], say: p === 0 ? `${d} + ${was} = ${sum}. Upisuje se ${sum % 10}, a prenos je sada ${carry}. Cifre u novi niz ulaze od jedinica, pa je on za sada naopako.` : was ? `${d} + 1 = ${sum}. ${carry ? "Opet se piše nula, a jedinica ide dalje." : "Prenos je potrošen."}` : `${d} + 0 = ${d}. Prenosa nema, pa se cifra samo prepisuje.` });
      }
      if (carry) { res.push(1); f.push({ carry: 0, out: 1, res: [...res], hl: ["result.push(carry);"], say: `Cifara više nema, a prenos je ostao. On je nova najviša cifra, zato rezultat ima ${n + 1} ${plural(n + 1, "cifru", "cifre", "cifara")}.` }); }
      const out = [...res].reverse();
      f.push({ carry: 0, res: [...res], flip: true, answer: out, hl: ["result.reverse();"], say: `Cifre se okrenu u uobičajen redosled: ${list(out)}. ${tail(v) < n - 1 ? `Obrađeno je svih ${n}, iako se promenilo samo ${tail(v) + 1 === 1 ? "poslednja" : `poslednjih ${tail(v) + 1}`}.` : ""}` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, L = f.res.length, m = [counter(`prenos: ${f.carry}`), label("a", 84, "digits"), label("r", 190, "result"), ...row("a", v, 56, (i) => (n - 1 - i === f.p ? "active" : n - 1 - i < (f.p ?? (f.done === 0 ? 0 : n)) ? "seen" : "idle"), { n })];
      f.res.forEach((d, p) => m.push(mark.cell("r" + p, f.flip ? colX(p, n) : colX(n - p, n), 162, S, S, d, { size: 20, state: f.flip ? "found" : p === L - 1 ? "compare" : "idle", sub: f.flip ? L - 1 - p : p })));
      return [...m, ...formula(284, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Dodavanje jedinice je poseban slučaj sabiranja dva broja. Umesto da se drugi broj piše kao 0…01, jedinica uđe kao prenos u poslednju kolonu. Dalje je sve kao u školi: u svakoj koloni se saberu cifra i prenos, jedinica zbira se piše, a desetica ide ulevo.</p>`],
      ["Zašto je tačno", `
        <p>Posle p kolona važi: upisanih p cifara i prenos zajedno vrede tačno koliko poslednjih p cifara ulaza plus jedan. Svaka kolona to održava, jer zbir samo podeli na jedinicu i deseticu. Kad kolone nestanu, ostaje prenos, i on postaje nova cifra.</p>`],
      ["Koliko je od toga potrebno", `
        <p>Čim prenos postane nula, ostatak petlje sabira nule. Kod nasumičnih cifara prenos stane na poslednjoj u devet od deset slučajeva. Za broj od 100 cifara to znači 99 nepotrebnih koraka. Ostala dva rešenja su nastala baš iz ovog zapažanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, i to uvek, jer petlja nikad ne staje ranije. Za 100 cifara je 100 koraka, pa još okretanje.</p>
        <p><b>Memorija, O(n)</b> za nov niz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Vec::with_capacity(digits.len() + 1)")} odmah traži mesto i za moguću cifru više, pa niz ne mora da raste. Vidi ${concept("with-capacity", "with_capacity")}.</li>
        <li>${code("for &digit in digits.iter().rev()")} ide od kraja, a ${code("&")} u obrascu odmah kopira broj iz reference. Vidi ${concept("rev", "rev")}.</li>
        <li>Dodavanje na kraj je kod ${code("Vec")} jeftino, a na početak skupo. Zato se cifre slažu naopako i okrenu jednom, na kraju.</li></ul>`],
      ["Kada je baš ovo pravi izbor", `
        <p>Kad drugi sabirak nije jedinica. Za dva broja u tekstu je to zadatak <a href="../leetcode_0067_add_binary/index.html#cifra_po_cifra">Add Binary</a>, a za brojeve u listama <a href="../leetcode_0002_add_two_numbers/index.html">Add Two Numbers</a>. Petlja je u sva tri ista.</p>`],
    ],
  };

  // ---------- 2. poslednja koja nije devetka ----------
  const search = {
    id: "nije_devetka", tab: "2. Poslednja koja nije 9", name: "Poslednja koja nije 9", file: "last_not_nine", title: "Nađi gde prenos staje, pa upiši odjednom", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Prenos staje na prvoj cifri zdesna koja nije devetka. Kad se ona nađe, zna se sve: ona raste za jedan, a sve iza nje su nule.",
    pro: "Bez petlje i bez prenosa; oba slučaja se vide kao grane", con: "Preko devetki se prolazi dvaput: pri traženju i pri upisu nula",
    why: [["Prednost", "Kod se čita kao opis rezultata, a ne kao postupak računanja."], ["Mana", "Dva prolaza preko istih cifara."]],
    frames({ v }) {
      const n = v.length, t = tail(v), i = n - 1 - t, f = [{ v, from: n, hl: ["pub fn plus_one(mut digits: Vec<i32>)"], say: `Niz je u našem vlasništvu, pa sme da se menja na mestu. Traži se samo jedno: gde prenos staje.` }];
      for (let j = n - 1; j >= Math.max(0, i); j--) f.push({ v, from: j, at: j, hit: v[j] !== 9, hl: ["digits.iter().rposition(|&digit| digit != 9)"], say: v[j] === 9 ? (j === n - 1 ? `Pretraga ide od kraja. Poslednja cifra je devetka, pa nije ona.` : `I ovo je devetka.`) : `Cifra ${v[j]} na mestu ${j} nije devetka. ${code("rposition")} vraća ${code(`Some(${j})`)}: mesto brojano od početka, iako je pretraga išla od kraja.` });
      if (i >= 0) {
        const a = [...v]; a[i]++;
        f.push({ v: a, from: i, up: i, text: `${v[i]} + 1 = ${a[i]}`, hl: ["digits[i] += 1;"], say: `Ta cifra raste sa ${v[i]} na ${a[i]}. Pošto je bila najviše 8, sigurno ostaje jedna cifra, i prenos ovde nestaje.` });
        const b = a.map((x, j) => (j > i ? 0 : x));
        f.push({ v: b, from: i, up: i, zero: i + 1, answer: b, hl: ["digits[i + 1..].fill(0);"], say: t ? `Iza nje su same devetke, i sve postaju nule u jednom pozivu. Rezultat je ${list(b)}.` : `Iza nje nema ničeg, pa je isečak prazan i ${code("fill")} ne radi ništa. To nije poseban slučaj. Rezultat je ${list(b)}.` });
      } else {
        f.push({ v, from: 0, none: true, hl: ["None => {"], say: `Pretraga je prošla sve i vratila ${code("None")}: broj se sastoji samo od devetki. Rezultat je tada uvek jedinica i ${n} ${plural(n, "nula", "nule", "nula")}.` });
        const z = Array(n).fill(0), o = [1, ...z];
        f.push({ v: [1, ...z.slice(1)], from: 0, zero: 1, up: 0, hl: ["digits.fill(0);", "digits[0] = 1;"], say: "Sve cifre postaju nule, a prva jedinica. Još fali jedna nula." });
        f.push({ v: o, grown: true, from: 0, zero: 1, up: 0, answer: o, hl: ["digits.push(0);"], say: `Nule su sve iste, pa se nova dodaje na kraj. To je jeftinije od umetanja jedinice na početak, koje bi pomerilo sve cifre. Rezultat je ${list(o)}.` });
      }
      return f;
    },
    draw(f, { v }) {
      const n = v.length, g = f.grown;
      // Kad niz poraste, nova nula dolazi na desni kraj, pa se ostala polja pomere ulevo.
      const m = [counter(f.up != null ? "upis" : "traženje od kraja"), ...row("a", f.v, 80, (i) => (f.zero != null && i >= f.zero ? "found" : i === f.up ? "found" : f.none || (i >= f.from && f.v[i] === 9) ? "compare" : i === f.at ? "active" : "idle"), { n, sub: (i) => i, fromLeft: true })];
      return [...m, ...(g ? [mark.text("new", colX(0, n) + S / 2, 66, "nova", { anchor: "middle", cls: "label", size: 14 })] : []), ...formula(206, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se računa, pita se kako rezultat izgleda. Svaki broj ima oblik <i>početak, cifra manja od devet, pa nula ili više devetki</i>. Dodavanje jedinice dira samo poslednja dva dela:</p>
        <pre>4 1 | 3 | 9 9
4 1 | 4 | 0 0</pre>
        <p>Dakle, treba naći srednji deo. Jedini izuzetak je broj koji ga nema, a to su same devetke.</p>`],
      ["Zašto je tačno", `
        <p>Deo iza nađene cifre su t devetki, i vredi 10<sup>t</sup> − 1. Sa dodatom jedinicom je 10<sup>t</sup>: t nula, i jedan više na mestu ispred njih. Tamo je cifra od 0 do 8, pa posle uvećanja i dalje staje u jedno mesto.</p>`],
      ["Same devetke", `
        <p>${code("None")} ovde nije greška, nego ravnopravan slučaj. Kompajler traži da ${concept("match", "match")} obradi obe grane, pa se slučaj 999 ne može zaboraviti.</p>
        <p>Zanimljivo je kako niz raste. Treba dobiti 1, 0, 0, 0, pa je prirodno umetnuti jedinicu na početak. Ali pošto su svi ostali nule, svejedno je gde se nova nula doda. Na kraj je jeftinije, jer se ništa ne pomera.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju. U proseku za nasumične cifre pretraga pogleda oko 1,1 cifru: jedna se gleda uvek, druga u desetini slučajeva, treća u stotini.</p>
        <p><b>Memorija, O(1).</b> Menja se ulazni niz. Jedino za same devetke mora da poraste, i tada se obično zauzme nov komad i cifre prepišu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("rposition", "rposition")} ide od kraja, a vraća mesto od početka. Zato rezultat može odmah da se upotrebi kao indeks.</li>
        <li>${concept("fill", "fill")} upisuje istu vrednost u ceo isečak.</li>
        <li>${code("digits[i + 1..]")} je za poslednju cifru prazan isečak, a ne greška: početak sme da bude jednak dužini.</li></ul>`],
    ],
  };

  // ---------- 3. stani kad prenos nestane ----------
  const early = {
    id: "stani_ranije", tab: "3. Stani čim možeš", name: "Stani čim možeš", file: "early_stop", best: true, technique: ["Carry propagation"], title: "Devetka postaje nula, prva druga cifra završava posao", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Ide se od kraja. Devetka postaje nula i ide se dalje. Prva cifra koja nije devetka poraste za jedan, i funkcija se tu završava.",
    pro: "Jedan prolaz, bez nove memorije i bez promenljive za prenos", con: "Da petlja može da izađe i na drugi način, vidi se tek na njenom kraju",
    why: [["Prednost", "Dodirne samo cifre koje se zaista menjaju."], ["Ključ", "Dok petlja traje, prenos je uvek jedan. Čim bi postao nula, posao je gotov."]],
    frames({ v }) {
      const n = v.length, a = [...v], f = [{ v: [...a], hl: ["for digit in digits.iter_mut().rev() {"], say: `Cifre se obilaze od poslednje. Prenos se nigde ne pamti: dok petlja traje, on je sigurno jedan.` }];
      for (let i = n - 1; i >= 0; i--) {
        if (a[i] < 9) {
          a[i]++;
          f.push({ v: [...a], at: i, zero: i + 1, end: true, answer: [...a], text: `${a[i] - 1} + 1 = ${a[i]}`, hl: ["if *digit < 9 {", "*digit += 1;", "return digits;"], say: `Cifra ${a[i] - 1} je manja od devet, pa raste na ${a[i]} i prenos nestaje. ${i ? `${i === 1 ? "Cifra levo od nje je već tačna i ne čita se" : `Cifre levo od nje, njih ${i}, već su tačne i ni ne čitaju se`}. ` : ""}Vraća se ${list(a)}.` });
          return f;
        }
        a[i] = 0;
        f.push({ v: [...a], at: i, zero: i, text: "9 + 1 = 10", hl: ["if *digit < 9 {", "*digit = 0;"], say: i === n - 1 ? `Poslednja cifra je devetka. 9 + 1 = 10: piše se nula, a jedinica ide sledećoj cifri levo.` : `I ovde je devetka, pa isto: nula, i prenos ide dalje.` });
      }
      a[0] = 1;
      f.push({ v: [...a], at: 0, zero: 1, hl: ["digits[0] = 1;"], say: `Petlja je prošla kroz sve cifre a da se nije vratila. To se dešava samo kad su sve bile devetke, i sada su sve nule. Prva postaje jedinica.` });
      a.push(0);
      f.push({ v: [...a], at: 0, zero: 1, grown: true, end: true, answer: [...a], hl: ["digits.push(0);"], say: `Na kraj se doda još jedna nula, pa je rezultat ${list(a)}. Umetanje jedinice na početak dalo bi isto, ali bi pomerilo sve cifre.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length;
      return [counter(f.end ? "gotovo" : "prenos: 1"), ...row("a", f.v, 80, (i) => (i === f.at ? (f.end ? "found" : "active") : f.zero != null && i >= f.zero ? (f.end ? "found" : "seen") : "idle"), { n, sub: (i) => i, fromLeft: true }),
        ...(f.grown ? [mark.text("new", colX(0, n) + S / 2, 66, "nova", { anchor: "middle", cls: "label", size: 14 })] : []), ...formula(206, f.text)];
    },
    article: [
      ["Ideja", `
        <p>U običnom sabiranju se prenos pamti, jer može da bude 0 ili 1. Ovde je dovoljno primetiti šta te dve vrednosti znače. Ako je prenos 1, cifra se menja. Ako je 0, više se ništa ne menja, ni na jednom mestu levo. Zato čim prenos nestane, funkcija može da se završi, a promenljiva za njega nije ni potrebna.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga važi: sve desno od trenutne cifre je već zamenjeno nulama, i na ovu treba dodati jedan. Ako je manja od devet, dodaje se i gotovo je. Ako je devetka, postaje nula, pa isto važi za sledeću levo.</p>
        <p>Ako petlja dođe do kraja, sve cifre su bile devetke. Broj 10<sup>n</sup> − 1 plus jedan je 10<sup>n</sup>: jedinica i n nula.</p>`],
      ["Koliko koraka u proseku", `
        <p>Za nasumične cifre prvi korak je uvek potreban, drugi samo ako je poslednja cifra devetka, dakle u jednom od deset slučajeva, treći u jednom od sto. Ukupno 1 + 0,1 + 0,01 + … ≈ 1,11 koraka, ma koliko broj bio dugačak.</p>
        <p>Najgori slučaj i dalje prolazi kroz sve, pa je složenost O(n). Za brojač koji kreće od nule i stalno se uvećava važi nešto jače: n uvećanja zajedno koštaju manje od 1,12 · n koraka, jer se druga cifra okreće na svakih 10, a treća na svakih 100. To se zove <b>amortizovana</b> cena.</p>`],
      ["Zašto ne insert(0, 1)", `
        <p>${code("digits.insert(0, 1)")} je kraće i čitljivije, i često se tako piše. Ali umetanje na početak pomera sve cifre za jedno mesto. Pošto su tu same nule, isti rezultat se dobija upisom jedinice na prvo mesto i dodavanjem nule na kraj. Vidi ${concept("vec-insert", "Vec::insert")}.</p>
        <p>Potpuno besplatno nije ni ovako. Niz koji je popunjen do kraja pri dodavanju traži veći komad memorije, i cifre se tada prepišu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju, a za nasumične cifre oko jednog koraka.</p>
        <p><b>Memorija, O(1)</b>, osim kad zbir ima cifru više.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("iter_mut()")} daje promenljive reference na elemente, a ${code("rev()")} ih daje od kraja. Nema indeksa, pa nema ni greške za jedno mesto ni brojača koji pada ispod nule.</li>
        <li>${code("*digit")} znači „vrednost na koju referenca pokazuje“. Bez zvezdice bi se poredila referenca sa brojem, i to se ne prevodi.</li>
        <li>${code("return digits")} iz petlje vraća ceo niz, iako je petlja trenutno drži pozajmljenim. Kompajler vidi da se pozajmica posle tog reda više ne koristi.</li></ul>`],
    ],
  };

  LC.start({
    number: 66, title: "Plus One", difficulty: "Lako", url: "https://leetcode.com/problems/plus-one/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: velike brojeve uvećava gotova biblioteka",
      summary: "Dodaj jedan broju koji je zapisan kao niz cifara.",
      topics: ["Math", "Array"],
      techniques: ["Digit by digit", "In-place modification", "Carry propagation"],
      structures: ["Vec"],
      rust: ["fill", "match", "push and pop", "rev", "rposition", "swap and reverse", "with_capacity"],
    },
    input: {
      fields: [{ id: "v", label: "digits", size: 22 }],
      presets: [
        { label: "Devetke u sredini i na kraju", values: { v: "4, 9, 1, 9, 9" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3" } },
        { label: "LeetCode 2", values: { v: "4, 3, 2, 1" } },
        { label: "LeetCode 3: jedna devetka", values: { v: "9" } },
        { label: "Same devetke", values: { v: "9, 9, 9, 9" } },
        { label: "Nula", values: { v: "0" } },
      ],
      parse(q) {
        const t = q.v.replace(/[\s,;[\]]/g, "");
        if (!/^\d+$/.test(t)) throw new Error("digits: upiši cifre, na primer 1, 2, 9.");
        if (t.length > MAX) throw new Error(`digits: za prikaz treba najviše ${MAX} cifara.`);
        if (t.length > 1 && t[0] === "0") throw new Error("digits: broj ne sme da počne nulom.");
        return { v: [...t].map(Number) };
      },
      random: (rnd) => {
        const n = 1 + Math.floor(rnd() * MAX), t = Math.floor(rnd() * (n + 1));
        const v = Array.from({ length: n }, (_, i) => (i >= n - t ? 9 : Math.floor(rnd() * 10)));
        if (n > 1 && v[0] === 0) v[0] = 1;
        return { v };
      },
      /** Nezavisno od scena: BigInt sabira, pa se porede zapisi. */
      valid: ({ v }, ans) => ans.join("") === String(BigInt(v.join("")) + 1n),
    },
    scenes: [task, through, search, early],
    compare: {
      nLabel: "broj cifara",
      layouts: [["random", "nasumične cifre"], ["nines", "same devetke"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge cifre, pa procesor ne može da zapamti gde prenos staje. Pravljenje ulaza i oslobađanje rezultata se ne mere. Zadatak dozvoljava najviše 100 cifara; duži brojevi pokazuju rast.",
      verdictTitle: "Izabrano: stani čim možeš",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => r1(a / b);
        const r = at("random", 100), s = at("nines", 100), t = at("nines", 1), q = r.last_not_nine / r.early_stop;
        const loses = ["random", "nines"].flatMap((l) => bench[l].flatMap((b) => ["carry_through", "last_not_nine"].filter((k) => b[k] < b.early_stop * 0.95).map((k) => `${b.n === 1 ? "za jednu cifru" : `za ${num(b.n)} cifara`} (${l === "nines" ? "same devetke" : "nasumične"}) od rešenja „${k === "carry_through" ? "prenos kroz ceo broj" : "poslednja koja nije 9"}“, ${r1(b[k])} prema ${r1(b.early_stop)} ns`)));
        return `<p>Dodirne samo cifre koje se menjaju, i to jednom. Za 100 nasumičnih cifara traje ${r1(r.early_stop)} ns, a prenos kroz ceo broj ${r1(r.carry_through)} ns, dakle ${x(r.carry_through, r.early_stop)} puta duže.</p>
        <ul><li><b>Zašto ne prenos kroz ceo broj:</b> vreme mu raste sa dužinom i kad se menja samo jedna cifra. Uz to pravi nov niz.</li>
        <li><b>Zašto ne traženje poslednje koja nije 9:</b> za nasumične cifre je ${q > 0.9 && q < 1.1 ? "praktično jednako brzo" : q >= 1.1 ? `${num(Math.round(q * 10) / 10)} puta sporije` : "čak nešto brže"}, i lako može da se izabere i ono. Na samim devetkama prolazi dvaput: za 100 cifara ${r1(s.last_not_nine)} prema ${r1(s.early_stop)} ns.</li>
        <li><b>Najgori slučaj:</b> same devetke, 100 cifara: ${r1(s.early_stop)} ns, prema ${r1(s.carry_through)} ns za ceo broj. Razlika je mala, jer tada svako rešenje mora da pređe sve cifre, a niz mora da poraste. Za jednu devetku je ${r1(t.early_stop)} prema ${r1(t.carry_through)} ns.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `samo u nanosekundama: ${loses.join("; ")}.` : "ni na jednoj merenoj dužini nije sporije od drugih za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Ista složenost, a ogromna razlika", `
          <p>Sva tri rešenja su O(n) u najgorem slučaju. Na nasumičnim ciframa ipak jedna linija na grafikonu raste, a dve skoro da stoje. Najgori slučaj opisuje samo same devetke, a one su retke: kod broja od 100 nasumičnih cifara verovatnoća za njih je 1 prema 10¹⁰⁰.</p>
          <p>Izaberi raspored „same devetke“ i linije se približe. To je dobar primer zašto se uz najgori slučaj gleda i prosečan.</p>`],
        ["Zašto ni kratko rešenje nije besplatno", `
          <p>Na nasumičnim ciframa najbrža dva rešenja dodirnu jednu ili dve cifre, pa je izmereno vreme uglavnom cena samog poziva i prvog čitanja niza iz memorije. Uz to, procesor ne može da pogodi gde će prenos stati, i u jednom od deset poziva se prevari.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Dodaje se jedinica:</b> stani čim možeš.</li>
          <li><b>Dodaje se bilo koji broj:</b> prenos kroz ceo broj, jer drugi sabirak ima svoje cifre.</li>
          <li><b>Bitno je da se iz koda vidi oblik rezultata:</b> poslednja koja nije 9. Obrazac „nađi od kraja, promeni, popravi sve iza“ koristi i <a href="../leetcode_0031_next_permutation/index.html">Next Permutation</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretvaranje u broj.</b> Pada za više od 39 cifara, koliko staje u ${code("u128")}, a zadatak dozvoljava 100. Prvi deo primera na sajtu bi prošao, pa se greška lako previdi.</li>
          <li><b>Rekurzija.</b> Ako je poslednja cifra devetka, reši isti zadatak za broj bez nje, pa dodaj nulu. Isti koraci kao izabrano rešenje, samo uz poziv za svaku devetku.</li>
          <li><b>Blokovi od više cifara.</b> Isplate se kad se obrađuju sve cifre, kao u zadatku <a href="../leetcode_0067_add_binary/index.html#blokovi">Add Binary</a>. Ovde se obično promeni jedna, pa bi priprema koštala više od posla.</li></ul>`],
      ],
    },
  });
})();
