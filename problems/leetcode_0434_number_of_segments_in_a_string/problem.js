// Number of Segments in a String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 25, STEP = 27, ROW = 62, MAX = 27;
  const left = (i, n) => (W - (n * STEP - 2)) / 2 + i * STEP;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const words = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const concept = (file, text) => `<a href="../../concepts/${file}.html">${text}</a>`;
  const problem = (number, name, scene, text) => `<a href="../leetcode_${number}_${name}/index.html#${scene}">${text}</a>`;

  // ---------- zajedničko ----------
  /** Nezavisno od scena: mesta svih reči. */
  const wordsOf = (s) => [...s.matchAll(/[^ ]+/g)].map((m) => ({ a: m.index, b: m.index + m[0].length, text: m[0] }));
  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 17 })] : []);
  /** Znak po polje; razmak se vidi kao ␣. Redni broj stoji ispod svakog petog. */
  const row = (s, state) => (s ? [...s].map((c, i) => mark.cell("c" + i, left(i, s.length), ROW, S, 36, c === " " ? "␣" : c, { size: 17, sub: i % 5 ? "" : i, state: state(i) }))
    : [mark.cell("none", W / 2 - 70, ROW, 140, 36, "prazan tekst", { size: 14, state: "ghost" })]);
  const plain = (s) => (i) => (s[i] === " " ? "ghost" : "idle");
  const isStart = (s, i) => s[i] !== " " && (i === 0 || s[i - 1] === " ");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko reči ima tekst?", height: 200,
    lead: "Reč je ovde svaki neprekidan niz znakova koji nisu razmak, pa i interpunkcija pripada reči. Vrati koliko takvih nizova ima. Razmaka može da bude više zaredom, i na oba kraja, a tekst može da bude i prazan.",
    frames({ s }) {
      const w = wordsOf(s), f = [], parts = s.split(" ").length, empty = parts - w.length;
      f.push({ say: s ? `Tekst ima ${signs(s.length)}. Razmak je na slici prikazan znakom ␣, da bi se video.` : "Tekst je prazan. Zadatak to dozvoljava, i odgovor mora da bude 0." });
      if (w.length) f.push({ words: true, say: `Sve između razmaka je reč, i kad u njoj ima zareza ili uzvičnika. ${w.length === 1 ? `Ovde je samo jedna: ${code(w[0].text)}` : `Ovde su to ${w.map((x) => code(x.text)).join(", ")}`}.` });
      f.push({ parts, say: `Zamka: ko podeli tekst na <b>svakom</b> razmaku, dobije uvek jedan deo više nego što ima razmaka, ovde ${parts}. ${empty ? `Od toga ${plural(empty, "je", "su", "je")} ${empty} ${plural(empty, "prazan", "prazna", "praznih")}: ${s ? "prazan deo nastaje između dva susedna razmaka, ispred razmaka na početku i iza razmaka na kraju" : "i prazan tekst se podeli na jedan, prazan deo"}.` : "Ovde je to tačno, jer su svi razmaci usamljeni i između reči. Već jedan razmak na kraju bi pokvario broj."}` });
      if (w.length) f.push({ starts: true, say: "Svaka reč, ma koliko duga, ima tačno jedan početak: znak koji nije razmak, a pre njega je razmak ili početak teksta. Zato je broj reči isto što i broj početaka." });
      f.push({ done: true, answer: w.length, say: w.length ? `Odgovor je ${w.length}.` : "Nema nijednog znaka osim razmaka, pa nema ni reči. Odgovor je 0." });
      return f;
    },
    draw(f, { s }) {
      const w = wordsOf(s);
      return [counter(f.done ? `odgovor: ${f.answer}` : s ? `znakova: ${s.length}` : "znakova: 0"),
        ...row(s, (i) => (f.done ? (s[i] === " " ? "dim" : "found") : f.starts ? (isStart(s, i) ? "found" : "dim") : f.parts ? (s[i] === " " ? "compare" : "dim") : f.words && s[i] !== " " ? "active" : plain(s)(i))),
        ...formula(170, f.parts ? `split(' ') daje ${f.parts}, a reči ima ${w.length}` : f.starts ? `početaka: ${w.length}` : f.done ? `reči: ${w.length}` : "")];
    },
    article: [
      ["Zadatak svojim rečima", `<p>Tekst se deli na komade samo razmacima. Treba prebrojati komade u kojima ima bar jedan znak. Zadatak ih zove segmenti, a ovde se piše „reč“, uz napomenu da je i sam zarez reč ako je sa obe strane razmak.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tekst ima od 0 do 300 znakova.</b> Prazan tekst je dozvoljen, i to je razlika u odnosu na srodne zadatke.</li>
        <li><b>Znakovi su slova, cifre i nabrojana interpunkcija</b>, a jedini razmak je običan <code>' '</code>. Zato je svaki znak jedan bajt, a novih redova i tabulatora nema.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Prebroje se razmaci i doda jedan.</b> Važi samo za tekst sa usamljenim razmacima i bez razmaka na krajevima. Za prazan tekst da 1.</li>
        <li><b>Reč se broji na svom kraju, kad naiđe razmak.</b> Tada se izgubi poslednja reč ako iza nje nema razmaka.</li>
        <li><b>Prvi znak.</b> Nema prethodnika, pa <code>text[i - 1]</code> za i = 0 prekida program.</li></ul>`],
      ["Srodni zadaci", `<p>U zadatku ${problem("0058", "length_of_last_word", "zadatak", "Length of Last Word")} treba samo poslednja reč, pa se ne čita ceo tekst. U zadatku ${problem("0151", "reverse_words", "zadatak", "Reverse Words in a String")} trebaju sve reči, i njihov sadržaj. Ovde treba samo broj, pa granice reči nikad ne moraju da se zapamte.</p>`],
    ],
  };

  // ---------- 1. gotova podela ----------
  const split = {
    id: "podela", tab: "1. Gotova podela", name: "Gotova podela", file: "split_words", title: "Biblioteka daje reč po reč, a mi brojimo", height: 200,
    time: "O(n)", space: "O(1)",
    lead: "<code>split_whitespace</code> daje samo neprazne delove, ma koliko razmaka bilo. <code>count</code> ih prebroji, a da ih nigde ne skupi.",
    pro: "Jedan red, i odmah se vidi da je tačno", con: "Za svaku reč nalazi i granice, koje ovde nikome ne trebaju",
    why: [["Prednost", "Svi posebni slučajevi su već rešeni u biblioteci."], ["Mana", "Radi za sve vrste razmaka iz Unicode-a, pa za isti posao troši najviše vremena."]],
    frames({ s }) {
      const w = wordsOf(s), f = [], hl = ["s.split_whitespace().count() as i32"];
      f.push({ k: 0, hl, say: `${code("split_whitespace")} još ništa nije uradio: on daje reči jednu po jednu, kad ih neko zatraži. Traži ih ${code("count")}.` });
      w.forEach((x, i) => { const gap = x.a - (i ? w[i - 1].b : 0); f.push({ k: i + 1, now: x, hl, say: `${gap ? `${gap === 1 ? "Preskače se razmak" : `${plural(gap, "Preskače", "Preskaču", "Preskače")} se ${gap} razmaka, svi odjednom, bez praznog dela između`}, pa` : "Tekst odmah počinje slovom ili znakom, pa"} sledi reč ${code(x.text)}. Brojač je ${i + 1}.${i ? "" : " Sama reč se ne kopira, nego je pogled na deo teksta."}` }); });
      const tail = s.length - (w.at(-1)?.b ?? 0);
      f.push({ k: w.length, done: true, answer: w.length, hl, say: `${tail ? `${w.length ? `Do kraja ${tail === 1 ? "je još samo razmak" : "su još samo razmaci"}` : `U tekstu ${tail === 1 ? "je samo razmak" : "su samo razmaci"}`}, a od toga ne nastaje prazna reč. ` : ""}Više nema šta da se zatraži, i odgovor je ${w.length}.` });
      return f;
    },
    draw(f, { s }) {
      return [counter(f.done ? `odgovor: ${f.answer}` : `reči: ${f.k}`),
        ...row(s, (i) => (f.done ? (s[i] === " " ? "dim" : "found") : f.now && i >= f.now.a && i < f.now.b ? "active" : f.now && i < f.now.a ? "seen" : plain(s)(i))),
        ...formula(170, f.now ? `reč ${f.k}: ${f.now.text}` : f.done ? `ukupno: ${words(f.answer)}` : "")];
    },
    article: [
      ["Ideja", `<p>Gotova funkcija već deli tekst na reči. Pošto se traži samo broj, delovi se ne skupljaju u vektor: <code>count</code> uzima jedan po jedan i odmah ga zaboravlja.</p>`],
      ["Zašto split(' ') ovde greši", `
        <p>${concept("split", "split")} seče na <b>svakom</b> razmaku i ne izbacuje ništa. Delova je zato uvek za jedan više nego razmaka:</p>
        <pre>"a b"     →  "a" "b"           2, tačno
"a  b"    →  "a" "" "b"        3, a reči su 2
" a "     →  "" "a" ""         3, a reč je 1
""        →  ""                1, a reči nema</pre>
        <p>To nije greška u funkciji. Kod zapisa <code>ime;;telefon</code> prazan deo znači prazno polje, i mora da ostane. Ovde može da se popravi sa <code>.filter(|part| !part.is_empty())</code>, a ${concept("split-whitespace", "split_whitespace")} to radi sam.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, jedan prolaz. <b>Memorija, O(1)</b>, jer se reči ne čuvaju.</p>`],
      ["Šta radi više nego što treba", `
        <p>Tekst u Rustu je UTF-8, a razmaka u Unicode-u ima više vrsta. Zato <code>split_whitespace</code> čita znak po znak, i za svaki pita da li je bilo koji od njih. Uz to za svaku reč pravi pogled na njen deo teksta.</p>
        <p><code>split_ascii_whitespace</code> gleda samo ASCII razmake i ide bajt po bajt. Vreme mu je u poređenju na dnu stranice.</p>`],
      ["Isto nije uvek isto", `<p>Obe funkcije kao razmak računaju i tabulator i novi red, a zadatak kaže samo „razmak“. Na dozvoljenim ulazima razlike nema, jer takvih znakova nema. Kad bi ih bilo, ovo i sledeća dva rešenja bi dala različite brojeve, i trebalo bi se dogovoriti šta je tačno.</p>`],
    ],
  };

  // ---------- 2. automat ----------
  const automaton = {
    id: "automat", tab: "2. Dva stanja", name: "Automat sa dva stanja", file: "two_states", title: "Između reči ili unutar reči", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Čita se znak po znak, a pamti samo jedno: da li smo unutar reči. Broji se samo prelaz iz „između“ u „unutar“.",
    pro: "Radi i kad tekst stiže deo po deo; lako se proširi novim pravilima", con: "Po zapisu svaki korak zavisi od prethodnog, pa brzina zavisi od toga da li će prevodilac tu zavisnost da ukloni",
    why: [["Prednost", "Pravila su ispisana jedno ispod drugog, i nijedan slučaj ne može da se preskoči."], ["Mana", "Kod opisuje korak po korak, a da parovi zapravo ne zavise jedan od drugog, mora da otkrije prevodilac."]],
    frames({ s }) {
      const f = [], told = new Set(), once = (id, text) => (told.has(id) ? "" : (told.add(id), text));
      let inside = false, count = 0;
      f.push({ inside, count, hl: ["let mut state = State::Between;"], say: "Pre prvog znaka nema reči, pa je početno stanje „između“. Time je početak teksta isto što i razmak, i prvi znak nije poseban slučaj." });
      [...s].forEach((c, i) => {
        if (c === " ") { const was = inside; inside = false; f.push({ i, inside, count, edge: was ? "out" : null, hl: ["(_, b' ') => State::Between"], say: was ? `Razmak: reč je gotova, i stanje je „između“.${once("out", " Brojač se ne dira, jer je reč uračunata još na početku.")}` : `Razmak, a već smo između reči. Ništa se ne menja.${once("same", " Zato više razmaka zaredom ne smeta.")}` }); return; }
        const start = !inside;
        if (start) { count++; inside = true; }
        f.push({ i, inside, count, edge: start ? "in" : null, hl: start ? ["(State::Between, _) => {", "count += 1;"] : ["(State::Inside, _) => State::Inside"], say: start ? `${code(c)} posle ${i ? "razmaka" : "početka teksta"}: počinje reč broj ${count}.${once("in", " Ovo je jedini prelaz koji broji.")}` : `${code(c)}: ista reč se nastavlja.` });
      });
      f.push({ inside, count, i: s.length, done: true, answer: count, hl: ["for byte in s.bytes() {"], say: `Kraj teksta${s ? "" : ", odmah"}. ${inside ? "Poslednja reč nije završena razmakom, ali je već uračunata. " : ""}Odgovor je ${count}.` });
      return f;
    },
    draw(f, { s }) {
      const m = [counter(f.done ? `odgovor: ${f.answer}` : `count = ${f.count}`)], bw = 130, x1 = W / 2 - 210, x2 = W / 2 + 80, y = 184;
      m.push(...row(s, (i) => (f.done ? (s[i] === " " ? "dim" : "found") : i === f.i ? (s[i] === " " ? "compare" : "active") : f.i != null && i < f.i ? (s[i] === " " ? "dim" : "seen") : plain(s)(i))));
      m.push(mark.cell("between", x1, y, bw, 52, "između", { size: 17, state: f.inside ? "ghost" : "active" }), mark.cell("inside", x2, y, bw, 52, "unutar", { size: 17, state: f.inside ? "found" : "ghost" }));
      m.push(mark.link("in", x1 + bw + 4, y + 14, x2 - 4, y + 14, { arrow: true, state: f.edge === "in" ? "active" : "ghost" }), mark.link("out", x2 - 4, y + 38, x1 + bw + 4, y + 38, { arrow: true, state: f.edge === "out" ? "compare" : "ghost" }));
      m.push(mark.text("tin", W / 2, y + 4, "znak: count + 1", { anchor: "middle", cls: "label", size: 14 }), mark.text("tout", W / 2, y + 60, "razmak", { anchor: "middle", cls: "label", size: 14 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Isti znak znači različito u zavisnosti od toga šta je bilo pre njega: slovo posle razmaka počinje reč, a slovo posle slova je nastavlja. Od svega pročitanog je zato bitno samo jedno, da li smo unutar reči. To je ${concept("konacni-automat", "konačni automat")} sa dva stanja.</p>`],
      ["Zašto se broji na početku reči", `
        <p>Svaka reč se jednom otvori, pa se broj uveća tačno jednom po reči. Kad bi se brojalo na kraju, pri prelazu nazad u „između“, tekst koji se ne završava razmakom bi izgubio poslednju reč. Tada treba još jedna provera posle petlje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, svaki znak jednom. <b>Memorija, O(1)</b>: jedno stanje i jedan broj.</p>`],
      ["Kada je ovo pravo rešenje", `
        <ul><li><b>Tekst stiže u komadima</b>, iz datoteke ili sa mreže. Stanje se prenese iz jednog komada u sledeći, pa ni reč presečena na granici ne bude uračunata dvaput.</li>
        <li><b>Pravila se menjaju.</b> Ako tekst pod navodnicima treba računati kao jednu reč, dodaje se treće stanje, a postojeća ostaju.</li></ul>`],
      ["Šta prevodilac napravi od ovoga", `
        <p><code>match</code> u petlji izgleda kao odluka za svaki znak, a pogrešno pogođena odluka košta procesor desetak i više taktova. Ovde skokova koji zavise od teksta nema. Prevodilac je video da novo stanje zavisi samo od pročitanog bajta, a ne i od starog stanja. Staro stanje je zato isto što i „da li je prethodni bajt razmak“, i petlja je postala poređenje susednih bajtova, po osam odjednom.</p>
        <p>To se vidi u napravljenom mašinskom kodu, a i u merenju: slučajno rasuti razmaci ga ne usporavaju bitno u odnosu na jednu dugu reč. Dovoljno je dodati treće stanje, na primer za navodnike, pa da ova prečica više ne važi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>match (state, byte)</code> gleda oba podatka odjednom. Prevodilac proverava da je svaki par pokriven. Kad bi se jedan red izostavio, kod se ne bi preveo. Vidi ${concept("match", "match")}.</li>
        <li>Prvi red ima <code>_</code> umesto stanja, jer razmak iz oba stanja vodi na isto mesto.</li>
        <li>Umesto <code>enum</code>-a bi radio i <code>bool</code>, ali <code>State::Inside</code> kaže šta znači, a <code>true</code> ne.</li></ul>`],
    ],
  };

  // ---------- 3. počeci reči ----------
  const starts = {
    id: "poceci", tab: "3. Počeci reči", name: "Počeci reči", file: "word_starts", best: true, technique: ["Grouping consecutive runs"], title: "Znak koji nije razmak, a pre njega jeste", height: 230,
    time: "O(n)", space: "O(1)",
    lead: "Reči ima koliko i njihovih početaka. Za svaki susedni par znakova se izračuna 1 ako je levi razmak, a desni nije, inače 0. Zbir je odgovor, uz posebnu proveru prvog znaka.",
    pro: "U samom kodu se ništa ne prenosi iz koraka u korak, a uzan zbir pušta da se obradi 16 bajtova odjednom", con: "Mora da ima ceo tekst; za tekst od nekoliko znakova nema prednosti",
    why: [["Zašto je izabrano", "Ista složenost kao ostala, a na dužem tekstu najbrže u merenju."], ["Zamka", "Prvi znak nema prethodnika i računa se posebno."]],
    frames({ s }) {
      const f = [], told = new Set(), once = (id, text) => (told.has(id) ? "" : (told.add(id), text));
      let sum = 0;
      f.push({ bits: [], hl: ["let text = s.as_bytes();"], say: "Ispod svakog znaka će stajati 1 ako tu počinje reč, a 0 ako ne počinje. Na kraju se samo saberu." });
      if (!s) { f.push({ bits: [], done: true, answer: 0, hl: ["return 0;"], say: `Tekst je prazan, pa ${code("split_first")} vraća ${code("None")}: nema ni prvog znaka. Odgovor je 0.` }); return f; }
      const bits = [];
      [...s].forEach((c, i) => {
        const bit = isStart(s, i) ? 1 : 0, prev = s[i - 1];
        bits.push(bit); sum += bit;
        if (!i) { f.push({ i, bits: [...bits], hl: ["let Some((&first, rest)) = text.split_first() else {", "i32::from(first != b' ')"], say: `Prvi znak nema prethodnika, pa se pita samo da li je razmak. ${bit ? `${code(c)} nije, dakle tu počinje reč.` : "Jeste, dakle 0."}`, text: `prvi: ${c === " " ? "␣" : c} → ${bit}` }); return; }
        f.push({ i, bits: [...bits], hl: ["u16::from((prev == b' ') & (byte != b' '))"], text: `${prev === " " ? "␣" : prev} pa ${c === " " ? "␣" : c} → ${bit}`,
          say: bit ? `Levo je razmak, a ${code(c)} nije: početak reči. ${once("one", "Oba uslova važe, pa par daje 1.")}` : c === " " ? `Desni znak je razmak, pa tu reč ne počinje: 0. ${prev === " " ? once("two", "Dva razmaka zaredom zato ne dodaju ništa.") : ""}` : `${code(prev)} i ${code(c)} su u istoj reči, pa je 0. ${once("mid", "Račun je isti kao za prethodni par: oba uslova se uvek izračunaju, bez preskakanja.")}` });
      });
      f.push({ bits, done: true, answer: sum, hl: ["i32::from(first != b' ') + i32::from(later)"], text: `zbir: ${sum}`, say: `Zbir svih jedinica je ${sum}, i to je odgovor. Nijedan par nije zavisio od drugog, pa procesor sme da ih obradi više odjednom. Na slici idu redom samo da bi se videli.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.done ? `odgovor: ${f.answer}` : `zbir: ${f.bits.reduce((a, b) => a + b, 0)}`)];
      m.push(...row(s, (i) => (f.done ? (f.bits[i] ? "found" : "dim") : i === f.i ? "active" : f.i != null && i === f.i - 1 ? "compare" : f.i != null && i < f.i ? "seen" : plain(s)(i))));
      f.bits.forEach((b, i) => m.push(mark.cell("b" + i, left(i, n), 126, S, 28, b, { size: 15, state: b ? "found" : f.done ? "dim" : "seen" })));
      return [...m, ...formula(196, f.text)];
    },
    article: [
      ["Ideja", `<p>Automat pamti stanje, a ono kaže samo da li je prethodni znak bio razmak. Ali prethodni znak je tu, u tekstu, i može da se pogleda ponovo. Zato stanje ne treba: svaki par suseda sam za sebe kaže da li tu počinje reč. To je ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")} u kom se od svake grupe gleda samo početak.</p>`],
      ["Zašto je tačno", `<p>Reč je najduži neprekidan niz znakova koji nisu razmak. Zato je pre njenog prvog znaka razmak ili početak teksta, a pre svakog drugog njenog znaka je znak iste reči. Svaka reč tako doda tačno jednu jedinicu, a razmaci nijednu.</p>`],
      ["Zašto je brže", `
        <p>Parovi su nezavisni, pa prevodilac petlju pretvori u vektorske naredbe: učita više bajtova, uporedi ih sve odjednom sa razmakom, i sabere rezultate. Uspeva mu to i kod automata, ali tek kad sam otkrije da je stanje suvišno. Ovde to piše u kodu.</p>
        <p>Drugi deo razlike je širina zbira. Registar ima 16 bajtova: u njega staju četiri broja od 32 bita, a osam od 16 bita. Petlja sa <code>u16</code> zato u jednom krugu obradi 16 parova, a automat, sa zbirom u <code>i32</code>, osam.</p>`],
      ["Zašto baš u16", `
        <p>Reč ne može da počne na dva susedna mesta, pa je početaka najviše pola teksta. U <code>u16</code> staje do 65.535, dakle do 131.070 znakova, a zadatak daje 300.</p>
        <p>I <code>u8</code> bi ovde prošao, jer je reči najviše 150, a staje 255. U merenju je za 100 i 300 znakova još brži, ali važi samo do 510 znakova, i posle toga u release izdanju tiho daje pogrešan broj. Za tekst neograničene dužine tekst se deli na komade, a zbirovi komada sabiraju u <code>usize</code>.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>, n − 1 parova. <b>Memorija, O(1).</b> U odnosu na automat posla nije manje, nego se više njega uradi odjednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-first", "split_first")} daje prvi bajt i sve ostale, a za prazan tekst <code>None</code>. Tako prazan tekst i prvi znak reši isti red.</li>
        <li><code>text.iter().zip(rest)</code> spaja svaki bajt sa sledećim, jer je <code>rest</code> isti niz pomeren za jedan. ${concept("zip", "zip")} staje kod kraćeg, pa poslednji bajt nema par i indeksi nisu potrebni.</li>
        <li><code>&amp;</code> umesto <code>&amp;&amp;</code>: drugi uslov se računa i kad prvi ne važi. Bez preskakanja nema skoka.</li>
        <li>Poređenje sa <code>b' '</code> je bezbedno i za tekst sa našim slovima. Nijedan bajt višebajtnog znaka u UTF-8 nema vrednost razmaka.</li></ul>`],
    ],
  };

  LC.start({
    number: 434, title: "Number of Segments in a String", difficulty: "Lako", url: "https://leetcode.com/problems/number-of-segments-in-a-string/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "samo vežba: jedan poziv iz biblioteke, split_whitespace().count()",
      summary: "Koliko reči ima tekst, kad razmaka može da bude više zaredom i na krajevima?",
      topics: ["Strings"],
      techniques: ["Grouping consecutive runs", "Finite automaton"],
      structures: ["String"],
      rust: ["split_whitespace", "split", "split_first and split_last", "zip", "as_bytes", "enum", "match", "let else"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 30 }],
      presets: [
        { label: "Razmaci na krajevima i dupli", values: { s: " Zdravo, ja  sam Ana! " } },
        { label: "LeetCode 1", values: { s: "Hello, my name is John" } },
        { label: "LeetCode 2", values: { s: "Hello" } },
        { label: "Prazan tekst", values: { s: "" } },
        { label: "Samo razmaci", values: { s: "     " } },
        { label: "Zarezi kao reči", values: { s: ", , ,   a, eaefa" } },
      ],
      parse(v) {
        const s = v.s.replace(/^"(.*)"$/, "$1");
        if (s.length > MAX) throw new Error(`s: za prikaz tekst sme da ima najviše ${MAX} znakova.`);
        if (!/^[A-Za-z0-9!@#$%^&*()_+\-=',.: ]*$/.test(s)) throw new Error("s: dozvoljena su engleska slova, cifre, razmak i ! @ # $ % ^ & * ( ) _ + - = ' , . :");
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), n = r(MAX + 1), gap = r(6);
        return { s: Array.from({ length: n }, () => (r(5) < gap ? " " : "abZ09,.!&'"[r(10)])).join("") };
      },
      valid: ({ s }, ans) => ans === s.split(" ").filter(Boolean).length,
    },
    scenes: [task, split, automaton, starts],
    compare: {
      nLabel: "broj znakova", race: [10, 30, 100, 300],
      layouts: [["text", "običan tekst"], ["spaces", "razmaci rasuti slučajno"], ["one", "ceo tekst je jedna reč"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. Pravljenje ulaza i oslobađanje memorije se ne mere: na kratkom tekstu traju duže od samog rešenja. Zadatak daje najviše 300 znakova.",
      verdictTitle: "Izabrano: počeci reči",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), v = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (x) => `${v(x)} ns`;
        const names = { split_words: "gotova podela", two_states: "automat" }, kinds = { text: "običan tekst", spaces: "rasuti razmaci", one: "jedna reč" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).flatMap((s) => { const rows = bench[k].filter((r) => r[s] < r.word_starts * 0.95); return rows.length ? [`${names[s]}, ${kinds[k]}: ${rows.map((r) => `n = ${r.n} (${t(r[s])} prema ${t(r.word_starts)})`).join(", ")}`] : []; }));
        const x = at("text", 300), p = at("spaces", 300), o = at("one", 300);
        return `<p>Sva tri rešenja su O(n) i bez dodatne memorije, pa odlučuje merenje. Za običan tekst od 300 znakova traje ${t(x.word_starts)}.</p>
        <ul><li><b>Zašto ne automat:</b> za isti tekst traje ${t(x.two_states)}, ${v(x.two_states / x.word_starts)} puta duže. I njega je prevodilac pretvorio u poređenje susednih bajtova, ali po osam u krugu, prema šesnaest ovde.</li>
        <li><b>Zašto ne gotova podela:</b> ${t(x.split_words)}, ${v(x.split_words / x.word_starts)} puta duže. Najsporija je kad je reči mnogo: sa rasutim razmacima ${t(p.split_words)}, a kad je ceo tekst jedna reč ${t(o.split_words)}. Podela samo za ASCII razmake traje ${t(x.ascii_split)} na običnom tekstu.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? `${loses.join("; ")}. Na tako kratkom tekstu nema šta da se obradi odjednom, a razlika je nekoliko nanosekundi` : "ni na jednom merenom ulazu"}.</li>
        <li><b>Isto, sa zbirom u <code>u8</code>:</b> ${t(x.byte_sum)} za 300 znakova. Ostavljen je <code>u16</code>, jer <code>u8</code> važi samo do 510 znakova.</li></ul>
        <p>U običnom programu je i najsporije ovde sasvim dovoljno: ${code("s.split_whitespace().count()")} je jedan red koji se ne može pogrešno napisati. Razlika se računa tek kad se broje reči u gigabajtima teksta.</p>`;
      },
      article: [
        ["Koliko se o rečima zapravo sazna", `
          <table><thead><tr><th>rešenje</th><th>za svaku reč zna</th><th>iz koraka u korak prenosi</th></tr></thead><tbody>
          <tr><td>gotova podela</td><td>početak i kraj</td><td>mesto u tekstu</td></tr>
          <tr><td>automat</td><td>da je počela</td><td>stanje</td></tr>
          <tr><td>počeci reči</td><td>da je počela</td><td>ništa, osim zbira</td></tr></tbody></table>
          <p>Što se manje zna i prenosi, to je lakše da se više uradi odjednom. Zadatak traži samo broj, pa je granice reči dovoljno prebrojati, a ne i naći.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Obično:</b> gotova podela. Trebaju li kasnije i same reči, promena je jedna reč koda.</li>
          <li><b>Tekst stiže u komadima ili ima složenija pravila:</b> automat.</li>
          <li><b>Mnogo teksta, a treba samo broj:</b> počeci reči, sa zbirom po komadima. Isto pravilo koristi i <code>wc -w</code>, koji broji reči u datoteci.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>split(' ')</code> i izbacivanje praznih delova.</b> Ista ideja kao gotova podela, uz jedan uslov više. U testovima služi kao prost uzor.</li>
          <li><b>Petlja sa indeksom i <code>if</code>.</b> Isti uslov kao u izabranom rešenju, samo sa skokovima umesto računa.</li>
          <li><b>Regularni izraz <code>[^ ]+</code>.</b> Traži dodatnu biblioteku, a pravilo je prosto.</li>
          <li><b>Osam bajtova u jednom <code>u64</code>, sa maskama.</b> Ručno pisano ono što je prevodilac ovde uradio sam.</li></ul>`],
      ],
    },
  });
})();
