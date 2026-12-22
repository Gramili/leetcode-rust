// Gray Code: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const bits = (x, n) => x.toString(2).padStart(n, "0");
  const ones = (x) => bits(x, 1).split("1").length - 1;
  const low = (x) => Math.log2(x & -x);
  const gray = (i) => i ^ (i >> 1);

  // ---------- zajedničko crtanje ----------
  const CW = 78, CH = 36, STEP = 86, X0 = (W - 8 * STEP + STEP - CW) / 2, Y0 = 44, RH = 66, H = 378;
  /** Niz koji nastaje, po osam u redu; ispod svakog je njegova vrednost. */
  const grid = (codes, n, state) => range(2 ** n).map((i) => {
    const cols = Math.min(8, 2 ** n), x0 = X0 + ((8 - cols) * STEP) / 2;
    return mark.cell("g" + i, x0 + (i % 8) * STEP, Y0 + Math.floor(i / 8) * RH, CW, CH, i < codes.length ? bits(codes[i], n) : "", { size: 18, sub: i < codes.length ? codes[i] : "", state: i < codes.length ? state(i) : "ghost" });
  });
  /** Red velikih bitova sa natpisom levo; `state(b)` prima težinu bita (0 je najniži). */
  const B = 42, PY = 196;
  const word = (key, line, label, x, n, state) => {
    const y = PY + line * 50, left = W / 2 - (n * (B + 6) - 6) / 2 + 30;
    return [mark.text("t" + key, left - 18, y + 25, label, { anchor: "end", cls: "label", size: 15 }),
      ...range(n).map((i) => mark.cell(`${key}${i}`, left + i * (B + 6), y, B, 38, x >> (n - 1 - i) & 1, { size: 18, state: state(n - 1 - i) }))];
  };
  const note = (text) => (text ? [mark.text("note", W / 2, H - 14, text, { anchor: "middle", cls: "strong", size: 17 })] : []);
  const top = (text) => mark.text("top", W / 2, 24, text, { anchor: "middle", cls: "label", size: 15 });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: H,
    lead: "Poređaj sve brojeve od <b>n bitova</b> tako da se počne nulom i da se svaka dva susedna razlikuju u <b>tačno jednom bitu</b>. To važi i za poslednji i prvi.",
    frames({ n }) {
      const plain = range(2 ** n), f = [];
      let worst = 1;
      for (let i = 1; i < plain.length; i++) if (ones(i ^ (i - 1)) > ones(worst ^ (worst - 1))) worst = i;
      f.push({ codes: plain, say: `Brojeva od ${n} ${plural(n, "bita", "bita", "bitova")} ima 2 na ${n}, dakle ${2 ** n}. Ovo je obično brojanje: 0, 1${n > 1 ? ", 2, 3" : ""}${n > 2 ? "…" : ""} Ispod svakog zapisa je njegova vrednost.` });
      if (n > 1) f.push({ codes: plain, pair: [worst - 1, worst], diff: worst ^ (worst - 1), say: `Obično brojanje ne valja. Između ${worst - 1} i ${worst} menjaju se ${ones(worst ^ (worst - 1))} bita odjednom, a sme samo jedan. Vrednosti su susedne, ali zapisi nisu.` });
      const codes = plain.map(gray);
      f.push({ codes, good: true, pair: [0, 1], diff: codes[0] ^ codes[1], say: `Ovaj redosled je ispravan. Svaki broj je tu tačno jednom, a od levog suseda se razlikuje u jednom bitu.${n > 1 ? " Vrednosti pritom skaču: posle 1 dolazi 3." : ""}` });
      f.push({ codes, good: true, pair: [codes.length - 1, 0], diff: codes.at(-1), answer: codes, say: `Uslov važi i preko ivice: poslednji, ${code(bits(codes.at(-1), n))}, i prvi, ${code(bits(0, n))}, razlikuju se u jednom bitu. Niz je zapravo krug. Ispravnih redosleda ima više, i prihvata se bilo koji.` });
      return f;
    },
    draw(f, { n }) {
      const m = [top(f.good ? "traženi redosled" : "obično brojanje"), ...grid(f.codes, n, (i) => (f.pair?.includes(i) ? (f.good ? "found" : "compare") : "idle"))];
      if (f.pair) for (const [j, i] of f.pair.entries()) m.push(...word("w" + j, j, `mesto ${i}`, f.codes[i], n, (b) => (f.diff >> b & 1 ? (f.good ? "found" : "compare") : "idle")));
      return [...m, ...note(f.pair ? `razlika: ${ones(f.diff)} ${plural(ones(f.diff), "bit", "bita", "bitova")}` : "")];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli n prekidača za svetlo, svi su ugašeni. U svakom koraku smeš da pritisneš tačno jedan. Prođi kroz sve moguće rasporede upaljenih i ugašenih, svaki vidi jednom, i završi tako da te još jedan pritisak vraća na početak.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>n = 2  ->  [0, 1, 3, 2]     u bitovima: 00, 01, 11, 10
n = 1  ->  [0, 1]</pre>
        <p>Za n = 2 je ispravno i <code>[0, 2, 3, 1]</code>. Zadatak prihvata svaki niz koji poštuje pravila.</p>`],
      ["Šta tačno mora da važi", `
        <ul><li>niz ima 2<sup>n</sup> brojeva i počinje nulom;</li>
        <li>svi su između 0 i 2<sup>n</sup> − 1 i nijedan se ne ponavlja;</li>
        <li>svaka dva susedna se razlikuju u tačno jednom bitu;</li>
        <li>poslednji i prvi se takođe razlikuju u tačno jednom bitu.</li></ul>
        <p>n je od 1 do 16, pa je najduži odgovor niz od 65.536 brojeva.</p>`],
      ["Gde je zamka", `
        <p>Susedne <b>vrednosti</b> i susedni <b>zapisi</b> nisu isto. Od 3 do 4 vrednost poraste za jedan, a zapis pređe sa <code>011</code> na <code>100</code>, i sva tri bita se promene. Niz koji se traži zato ne raste.</p>
        <p>Druga zamka je poslednji uslov. Može da se napravi niz u kom su svi susedi ispravni, ali se završi na pogrešnom mestu. Na primer 000, 001, 011, 010, 110, 100, 101, 111: poslednji i prvi se razlikuju u tri bita.</p>`],
      ["Otkud ime", `
        <p>Ovakav redosled se zove ${concept("grejov-kod", "Grejov kod")}, po Frenku Greju. Koristi se tamo gde bi istovremena promena više bitova mogla pogrešno da se pročita, na primer kod točkova koji mere ugao. Na stranici pojma je i objašnjenje kako se iz koda vraća redni broj.</p>`],
      ["Četiri načina", `
        <ol><li>pohlepno: kreni od nule i svaki put uzmi prvi slobodan susedni broj;</li>
        <li>ogledalo: od niza za manje bitova napravi dvaput duži;</li>
        <li>jedan bit: unapred znaj koji se bit menja u svakom koraku;</li>
        <li>formula: izračunaj i-ti broj pravo iz i.</li></ol>
        <p>Svaki sledeći način zna o nizu malo više od prethodnog, i zato mu treba manje posla.</p>`],
    ],
  };

  // ---------- 1. pohlepno ----------
  const greedy = {
    id: "pohlepno", tab: "1. Pohlepno", name: "Pohlepno", file: "greedy_visited", title: "Uzmi prvog slobodnog suseda", height: H,
    time: "O(n · 2ⁿ)", space: "O(2ⁿ)",
    lead: "Kreni od nule. Svaki broj ima n suseda, po jednog za svaki bit. Uzmi prvog koji još nije bio u nizu, gledajući od najnižeg bita.",
    pro: "Ne traži nikakvo znanje o Grejovom kodu, samo pravila iz zadatka", con: "Pamti sve što je bilo, a za svaki broj proba i do n suseda",
    why: [["Prednost", "Može da se smisli bez ikakve formule."], ["Zamka", "Nije očigledno da pohlepan izbor ne vodi u ćorsokak. Ovde ne vodi, ali to treba dokazati."]],
    frames({ n }) {
      const used = new Set([0]), codes = [0], f = [];
      let c = 0, tries = 0;
      const FIND = "while let Some(next)";
      f.push({ codes: [0], hl: ["used[0] = true;"], cur: 0, say: `Zadatak kaže da se počinje nulom. Ona je odmah označena kao iskorišćena, da se niz ne bi vratio na nju pre kraja.` });
      for (let turn = 0; ; turn++) {
        const refused = [];
        let next = -1, bit = 0;
        for (; bit < n; bit++) { tries++; const x = c ^ 1 << bit; if (!used.has(x)) { next = x; break; } refused.push(x); }
        if (next < 0) {
          f.push({ codes: [...codes], cur: c, tries, done: true, answer: [...codes], hl: [FIND], say: `Svi susedi broja ${code(bits(c, n))} su već iskorišćeni, pa ${code("find")} vraća ${code("None")} i petlja staje. U nizu su svi brojevi, njih ${codes.length}, a isprobano je ${tries} suseda.` });
          return f;
        }
        const was = c;
        used.add(next); codes.push(next); c = next;
        f.push({ codes: [...codes], cur: was, next, bit, tries, hl: refused.length ? [FIND] : ["codes.push(next as i32);"], say: refused.length ? `Od ${code(bits(was, n))}: ${refused.map((x) => code(bits(x, n))).join(", ")} ${refused.length === 1 ? "je već bio" : "su već bili"} u nizu. Bit ${bit} daje ${code(bits(next, n))}, a on je slobodan.` : `Od ${code(bits(was, n))}: obrni bit 0, i dobija se ${code(bits(next, n))}. Još ga nije bilo, pa se uzima.${turn ? "" : " Ostali susedi se ni ne gledaju."}` });
      }
    },
    draw: (f, { n }) => [top(`isprobano suseda: ${f.tries ?? 0}`), ...grid(f.codes, n, (i) => (f.done ? "found" : f.codes[i] === (f.next ?? f.cur) ? "active" : f.next != null && f.codes[i] === f.cur ? "compare" : "seen")),
      ...word("w0", 0, "trenutni", f.cur, n, () => "idle"), ...(f.next != null ? word("w1", 1, "sledeći", f.next, n, (b) => (b === f.bit ? "active" : "idle")) : []), ...note(f.next != null ? `obrnut je bit ${f.bit}` : "")],
    article: [
      ["Ideja", `
        <p>Brojeve zamisli kao gradove, a put između dva postoji ako se razlikuju u jednom bitu. Treba obići sve gradove, svaki jednom, i završiti pored početnog. Najprostiji pokušaj: idi u prvi u kom još nisi bio.</p>
        <p>Takvo ${concept("pohlepni-izbor", "pohlepno")} biranje u opštem slučaju ume da zaglavi: stigne u grad čiji su svi susedi već viđeni, a ostali još čekaju. Tada bi moralo da se vraća korak po korak, dakle ${concept("vracanje-unazad", "vraćanje unazad")}. Ovde se to nikad ne dogodi.</p>`],
      ["Zašto ne zaglavi", `
        <p>Pravilo „prvo najniži bit“ znači da se bit k dira tek kad su iskorišćeni svi brojevi koji mogu da se dobiju menjanjem bitova ispod njega. Dok se to ne desi, uvek postoji manji bit koji vodi u nešto novo.</p>
        <p>Dokaz ide po broju bitova. Pretpostavi da za bitove ispod k pravilo obiđe svih 2<sup>k</sup> kombinacija, i stane na kombinaciji kojoj je uključen samo najviši od njih. Tada se prvi put obrne bit k. Donji bitovi su sada opet slobodni, jer sa uključenim bitom k ništa nije viđeno, pa se ista priča ponovi od zatečenog mesta: pravilo vraća iste promene bitova. Time je obiđeno dvaput više brojeva, a niz je završen na kombinaciji sa uključenim samo bitom k.</p>
        <p>Takav poslednji broj ima jednu jedinicu, pa se od nule razlikuje u jednom bitu. Zato je ispunjen i uslov o krugu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ).</b> Za svaki od 2<sup>n</sup> brojeva se isproba najviše n suseda. To je gornja granica. U stvarnosti ih je u proseku oko dva, jer se bit 0 prihvati svaki drugi put, bit 1 svaki četvrti, i tako dalje. Samo na samom kraju se isprobaju svi.</p>
        <p><b>Memorija, O(2ⁿ).</b> Oznaka za svaki broj. Za n = 16 to je 65.536 bajtova, pored samog rezultata.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled bitova.</b> Pravilo mora uvek da bude isto. Ako se bitovi probaju svaki put drugim redom, dokaz ne važi i program može da stane pre kraja.</li>
        <li><b>Provera kraja.</b> Petlja ne broji korake, nego staje kad nema slobodnog suseda. To je ispravno samo zato što se to dogodi tek na kraju.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Susedi se ne prave unapred. <code>(0..n).map(…)</code> računa jednog po jednog, a <code>find</code> staje na prvom slobodnom. Ako ga nema, vraća <code>None</code>, i ${concept("while-let", "while let")} završava petlju.</p>
        <p><code>current ^ 1 &lt;&lt; bit</code> se čita kao <code>current ^ (1 &lt;&lt; bit)</code>, jer ${concept("pomeranje-bitova", "pomeranje")} ima prednost nad XOR. XOR sa jednom jedinicom obrne baš taj bit, a ostale ne dira.</p>`],
    ],
  };

  // ---------- 2. ogledalo ----------
  const mirror = {
    id: "ogledalo", tab: "2. Ogledalo", name: "Ogledalo", file: "mirror", title: "Dopiši isti niz unazad, sa novim bitom", height: H,
    time: "O(2ⁿ)", space: "O(1)",
    lead: "Od niza za k bitova napravi niz za k + 1: prepiši ga još jednom <b>unazad</b>, i svakom prepisanom uključi novi bit.",
    pro: "Lako se pamti i lako dokaže; ne traži nikakvu formulu", con: "Svaki nov broj čita neki raniji, pa se računa jedan po jedan",
    why: [["Ključ", "Na spoju stoje dva ista broja, a razlikuje ih samo novi bit."], ["Zamka", "Ako se prepiše istim redom umesto unazad, na spoju se promeni više bitova."]],
    frames({ n }) {
      const codes = [0], f = [];
      f.push({ codes: [0], hl: ["codes.push(0);"], say: `Za nula bitova postoji samo jedan broj, 0. Odatle se kreće, i svaki krug doda po jedan bit.` });
      for (let bit = 0; bit < n; bit++) {
        const len = codes.length;
        f.push({ codes: [...codes], fold: len, bit, hl: ["for i in (0..codes.len()).rev() {"], say: bit === 0 ? `Novi bit je bit 0. Niz se čita unazad, od poslednjeg ka prvom. Za sada ima samo jedan član.` : `Niz za ${bit} ${plural(bit, "bit", "bita", "bitova")} je gotov i ima ${len} ${plural(len, "član", "člana", "članova")}. Sada ide ogledalo: čita se unazad, a svakom se uključi bit ${bit}.` });
        for (let i = len - 1; i >= 0; i--) {
          codes.push(codes[i] | 1 << bit);
          const first = i === len - 1;
          if (n < 4 || bit < 3 || first || i === 0) f.push({ codes: [...codes], fold: len, bit, from: i, hl: ["codes.push(codes[i] | 1 << bit);"], say: first ? `Poslednji, ${code(bits(codes[i], n))}, čita se prvi. Uz bit ${bit} postaje ${code(bits(codes.at(-1), n))}. Njih dvoje su sada susedi, a razlikuju se <b>samo u novom bitu</b>.` : i === 0 ? `Na kraju dolazi nula: ${code(bits(codes.at(-1), n))}. Zato se poslednji u nizu uvek razlikuje od prvog u jednom bitu.` : `${code(bits(codes[i], n))} postaje ${code(bits(codes.at(-1), n))}.${bit < 2 ? " Novi bit je uključen i kod prethodnog, pa se od njega razlikuje kao i original od svog suseda." : ""}` });
        }
      }
      f.push({ codes: [...codes], done: true, answer: [...codes], hl: ["for bit in 0..n {"], say: `Posle ${n} ${plural(n, "kruga", "kruga", "krugova")} niz ima ${numbers(codes.length)}. Svaki krug ga je udvostručio.` });
      return f;
    },
    draw(f, { n }) {
      const at = f.codes.length - 1;
      const m = [top(f.fold ? `novi bit: ${f.bit}` : ""), ...grid(f.codes, n, (i) => (f.done ? "found" : f.from != null && i === at ? "active" : i === f.from ? "compare" : f.fold && i >= f.fold ? "seen" : "idle"))];
      if (f.from != null) m.push(...word("w0", 0, `mesto ${f.from}`, f.codes[f.from], n, () => "idle"), ...word("w1", 1, `mesto ${at}`, f.codes[at], n, (b) => (b === f.bit ? "active" : "idle")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pretpostavi da je niz za dva bita već tu: <code>00, 01, 11, 10</code>. Za tri bita treba dvaput više brojeva: isti ti sa nulom ispred, i isti ti sa jedinicom ispred.</p>
        <p>Unutar svake polovine susedi su već ispravni, jer dodat bit im je isti. Jedini problem je spoj. Ako se druga polovina poređa <b>unazad</b>, na spoju se sretnu <code>010</code> i <code>110</code>: isti broj, sa različitim novim bitom.</p>
        <pre>000 001 011 010 | 110 111 101 100
 ->  ->  ->     |     <-  <-  <-</pre>
        <p>Zato se ovaj kod zove i odraženi: druga polovina je odraz prve u ogledalu.</p>`],
      ["Zašto je tačno", `
        <p>Treba proveriti četiri vrste suseda:</p>
        <ul><li><b>oba u prvoj polovini:</b> ispravni od ranije;</li>
        <li><b>oba u drugoj polovini:</b> to je ispravan par čitan obrnuto, uz isti novi bit na oba;</li>
        <li><b>spoj:</b> isti broj bez novog bita i sa njim;</li>
        <li><b>poslednji i prvi:</b> poslednji je odraz prvog, dakle nule, pa je to nula sa uključenim novim bitom.</li></ul>
        <p>Ponavljanja nema: prva polovina nema novi bit, druga ga ima, a unutar svake su brojevi različiti.</p>`],
      ["Zašto unazad, a ne istim redom", `
        <p>Da se prepiše istim redom, dobilo bi se <code>00, 01, 10, 11</code>, dakle obično brojanje. Na spoju bi se posle <code>01</code> našlo <code>10</code>, i promenila bi se dva bita. Redosled prepisivanja je jedina razlika između ta dva niza.</p>
        <p>Isto ${concept("udvostrucavanje", "udvostručavanje")}, bez ogledala, pravi sve podskupove u zadatku <a href="../leetcode_0078_subsets/index.html">Subsets</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ).</b> Svaki broj se napravi jednom. Krugovi dodaju 1, 2, 4, … , 2<sup>n−1</sup> brojeva, što je ukupno 2<sup>n</sup> − 1.</p>
        <p><b>Dodatna memorija, O(1).</b> Sve se dešava u nizu koji se i vraća.</p>`],
      ["Detalji u Rustu", `
        <p><code>(0..codes.len()).rev()</code> izračuna dužinu jednom, pre prvog koraka. Zato petlja ne ide u beskraj, iako se niz u njoj produžava.</p>
        <p>Obilazak sa <code>for &amp;x in codes.iter().rev()</code> ne bi mogao da se prevede: dok se niz čita kroz pozajmicu, u njega ne sme da se upisuje. Preko indeksa je svako čitanje zasebno, pa sukoba nema.</p>
        <p>${concept("with-capacity", "with_capacity")} odmah zauzme mesto za svih 2<sup>n</sup> brojeva. Bez toga bi se niz usput više puta selio.</p>`],
    ],
  };

  // ---------- 3. jedan bit ----------
  const flip = {
    id: "jedan_bit", tab: "3. Jedan bit", name: "Jedan bit po koraku", file: "flip_one_bit", title: "U svakom koraku obrni pravi bit", height: H,
    time: "O(2ⁿ)", space: "O(1)",
    lead: "Ako se unapred zna koji se bit menja, nema šta da se pamti. U koraku i to je bit na kom broj i ima svoju <b>najnižu jedinicu</b>.",
    pro: "Uz svaki broj se zna i šta se promenilo, što je korisno kad se nešto održava usput", con: "Svaki broj zavisi od prethodnog, pa se ne mogu računati uporedo",
    why: [["Prednost", "Daje i sam spisak promena: 0, 1, 0, 2, 0, 1, 0…"], ["Mana", "Lanac zavisnosti: sledeći ne može da krene dok prethodni nije gotov."]],
    frames({ n }) {
      const codes = [0], f = [];
      let c = 0;
      f.push({ codes: [0], hl: ["let mut current = 0;"], say: `Niz počinje nulom. Koraci se broje od 1, i svaki obrne po jedan bit.` });
      for (let i = 1; i < 2 ** n; i++) {
        const b = low(i);
        c ^= 1 << b; codes.push(c);
        f.push({ codes: [...codes], i, b, c, hl: ["current ^= 1 << i.trailing_zeros();"], say: i === 1 ? `Korak 1 je u bitovima ${code(bits(1, n))}. Najniža jedinica je na mestu 0, pa se obrće bit 0. Dobija se ${code(bits(c, n))}.` : i === 2 ? `Korak 2 je ${code(bits(2, n))}. Na kraju ima jednu nulu, pa je najniža jedinica na mestu 1. Obrće se bit 1: ${code(bits(c, n))}.` : `Korak ${i}, ${code(bits(i, n))}: ${b ? `nula na kraju ima ${b}, pa se obrće bit ${b}` : "neparan je, pa se obrće bit 0"}. ${c >> b & 1 ? "Bio je ugašen, sada je upaljen" : "Bio je upaljen, sada je ugašen"}: ${code(bits(c, n))}.` });
      }
      f.push({ codes: [...codes], done: true, answer: [...codes], hl: ["for i in 1..1_i32 << n {"], say: `Koraka je bilo ${2 ** n - 1}, po jedan za svaki broj posle prvog. Nijednom nije trebalo pogledati šta je već u nizu.` });
      return f;
    },
    draw: (f, { n }) => [top(f.i ? `korak ${f.i}` : ""), ...grid(f.codes, n, (i) => (f.done ? "found" : i === f.codes.length - 1 ? "active" : "seen")),
      ...(f.i ? [...word("w0", 0, `i = ${f.i}`, f.i, n, (b) => (b === f.b ? "compare" : b < f.b ? "seen" : "idle")), ...word("w1", 1, "current", f.c, n, (b) => (b === f.b ? "active" : "idle"))] : []), ...note(f.i ? `nula na kraju: ${f.b}, obrće se bit ${f.b}` : "")],
    article: [
      ["Ideja", `
        <p>Pogledaj koji se bit menja u nizu iz prethodnog rešenja:</p>
        <pre>korak:  1  2  3  4  5  6  7
bit:    0  1  0  2  0  1  0</pre>
        <p>Bit 0 se menja u svakom neparnom koraku. Bit 1 u koracima 2, 6, 10, dakle svaki četvrti. Bit 2 svaki osmi. To su isti oni razmaci u kojima obično brojanje dobija <b>novu jedinicu</b>: bit koji treba obrnuti je mesto najniže jedinice u broju koraka.</p>`],
      ["Zašto baš taj bit", `
        <p>Sledi iz ogledala. Kad se niz za k bitova udvostruči, spoj je na koraku 2<sup>k</sup>, i tu se menja bit k. Broj 2<sup>k</sup> ima najnižu jedinicu baš na mestu k.</p>
        <p>Koraci posle spoja su odraz koraka pre njega. Na rastojanju d levo i desno od spoja menja se isti bit. I najniža jedinica brojeva 2<sup>k</sup> − d i 2<sup>k</sup> + d je na istom mestu, jer dodavanje i oduzimanje većeg stepena ne dira bitove ispod njega. Pravilo se zato prenosi iz svake polovine u celinu.</p>`],
      ["Kada je ovo najbolji izbor", `
        <p>Kad se uz svaki broj održava i nešto skupo. Na primer, zbir svakog podskupa: pri svakom koraku jedan element uđe ili izađe, pa je dovoljno jedno sabiranje ili oduzimanje. Formula bi dala samo broj, a ne i šta se u odnosu na prethodni promenilo. Primer koda je na stranici ${concept("grejov-kod", "Grejov kod")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ).</b> Po koraku jedno brojanje nula, jedno pomeranje i jedan XOR.</p>
        <p><b>Dodatna memorija, O(1).</b> Pamti se samo poslednji broj.</p>
        <p>Posla je malo, ali svaki broj čeka prethodni. Procesor zato ne može da računa više njih odjednom, kao u sledećem rešenju.</p>`],
      ["Detalji u Rustu", `
        <p>${concept("trailing-zeros-i-count-ones", "trailing_zeros")} broji nule na kraju binarnog zapisa, a to je isto što i mesto najniže jedinice. Za nulu bi vratio 32, jer jedinice nema, pa petlja počinje od 1.</p>
        <p>U <code>1_i32 &lt;&lt; n</code> je tip napisan izričito. Na broju čiji tip još nije poznat ne može da se pozove metoda, pa bi prevodilac inače tražio objašnjenje šta je <code>i</code>.</p>`],
    ],
  };

  // ---------- 4. formula ----------
  const formula = {
    id: "formula", tab: "4. Formula", name: "Formula", file: "formula", title: "Izračunaj svaki broj pravo iz rednog broja", height: H, best: true, technique: [],
    time: "O(2ⁿ)", space: "O(1)",
    lead: "Broj na mestu i je <code>i ^ (i &gt;&gt; 1)</code>. Ne zavisi ni od jednog drugog, pa može da se izračuna bilo kojim redom, i više njih odjednom.",
    pro: "Jedan red koda, bez stanja; najbrže jer se računa po više brojeva odjednom", con: "Iz same formule se ne vidi zašto radi",
    why: [["Zašto je izabrano", "Najmanja moguća složenost, najkraći kod, i najbrže na velikim n."], ["Ključ", "XOR sa pomerenim brojem pita: da li se dva susedna bita razlikuju?"]],
    frames({ n }) {
      const codes = [], f = [], LINE = "(0..1 << n).map(|i| i ^ (i >> 1)).collect()";
      for (let i = 0; i < 2 ** n; i++) {
        codes.push(gray(i));
        const d = i ? gray(i) ^ gray(i - 1) : 0;
        f.push({ codes: [...codes], i, hl: [LINE], say: i === 0 ? `Za i = 0 su svi bitovi nula, pa je i rezultat nula. Niz time odmah počinje kako zadatak traži.` : i === 1 ? `Broj ${code("i")} se napiše, a ispod njega isti broj pomeren za jedno mesto udesno. Pod svakim bitom je sada njegov <b>viši sused</b>. XOR daje 1 tamo gde se razlikuju.` : i === 2 ? `i = 2 je ${code(bits(2, n))}. Razlikuju se oba para, pa je rezultat ${code(bits(3, n))}. U odnosu na prethodni promenio se samo bit ${low(d)}.` : `i = ${i}: ${code(bits(i, n))} i ${code(bits(i >> 1, n))} daju ${code(bits(gray(i), n))}. Promenjen je bit ${low(d)}${ones(i ^ (i - 1)) > 1 ? `, iako se u samom i promenilo ${ones(i ^ (i - 1))}` : ""}.` });
      }
      f.push({ codes: [...codes], done: true, answer: [...codes], hl: [LINE], say: `Izračunato je ${numbers(2 ** n)}, svaki nezavisno od ostalih. Isti niz su dala i prethodna tri rešenja.` });
      return f;
    },
    draw: (f, { n }) => [top(f.done ? "" : `i = ${f.i}`), ...grid(f.codes, n, (i) => (f.done ? "found" : i === f.i ? "active" : "seen")),
      ...(f.done ? [] : [...word("w0", 0, "i", f.i, n, () => "idle"), ...word("w1", 1, "i >> 1", f.i >> 1, n, () => "idle"), ...word("w2", 2, "XOR", gray(f.i), n, (b) => (gray(f.i) >> b & 1 ? "active" : "idle"))])],
    article: [
      ["Ideja", `
        <p>Umesto da se niz gradi, pita se: <b>šta stoji na mestu i?</b> Odgovor je broj čiji svaki bit kaže da li se dva susedna bita broja i razlikuju.</p>
        <pre>i        =  1 1 0     (6)
i >> 1   =  0 1 1
XOR      =  1 0 1     (5)</pre>
        <p>Najviši bit nema višeg suseda, pa se poredi sa nulom i ostaje isti.</p>`],
      ["Zašto se menja tačno jedan bit", `
        <p>Od i do i + 1 promeni se grupa bitova na samom kraju: na primer <code>0111</code> postane <code>1000</code>. Svaki bit od nekog mesta naniže se obrne, a iznad tog mesta ništa.</p>
        <p>Formula gleda samo odnose suseda. Kad se obrnu oba člana para, odnos je isti: jednaki ostaju jednaki, a različiti različiti. Promeni se jedino odnos na <b>ivici</b> grupe, između najvišeg obrnutog bita i prvog iznad njega. Ivica je jedna, pa se promeni jedan bit rezultata.</p>`],
      ["Zašto nema ponavljanja", `
        <p>Iz rezultata se i može vratiti. Najviši bit je isti. Svaki sledeći bit broja i je onaj iznad njega, obrnut ako rezultat tu ima 1. Pošto svaki rezultat potiče od tačno jednog i, dva različita i ne mogu da daju isti broj.</p>
        <p>I krug se zatvara: za poslednji i su svi bitovi jedinice, pa se razlikuje samo najviši od nule ispred sebe. Rezultat je broj sa jednom jedinicom, a on se od nule razlikuje u jednom bitu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ).</b> Za svaki broj jedno pomeranje i jedan XOR. Brže po složenosti ne može, jer je rezultat toliko dugačak.</p>
        <p><b>Dodatna memorija, O(1).</b> Zauzima se samo rezultat.</p>`],
      ["Zašto je najbrže", `
        <p>U petlji nema uslova, a nijedan broj ne zavisi od prethodnog. Prevodilac zato u jednom potezu obradi po nekoliko brojeva, sa naredbama koje rade nad više vrednosti odjednom. Kod rešenja „jedan bit po koraku“ to ne može, jer svaki korak čeka prethodni.</p>
        <p>Dužina opsega je poznata unapred, pa ${concept("extend", "collect")} odmah zauzme tačno koliko treba i upisuje bez provere da li ima mesta.</p>`],
      ["Detalji u Rustu", `
        <p>Tip se nigde ne piše. Funkcija vraća <code>Vec&lt;i32&gt;</code>, pa je <code>i</code> tipa <code>i32</code>. Za n = 16 je najveći broj 65.535, daleko ispod granice tipa.</p>
        <p>I <code>i ^ i &gt;&gt; 1</code> znači isto, jer pomeranje ima prednost. Zagrada je tu samo zbog čitaoca.</p>`],
    ],
  };

  LC.start({
    number: 89, title: "Gray Code", difficulty: "Srednje", url: "https://leetcode.com/problems/gray-code/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: formula od jednog reda, korisna samo uz merne uređaje",
      summary: "Poređaj sve n-bitne brojeve tako da se susedni razlikuju u tačno jednom bitu",
      topics: ["Binary representation", "Gray code", "Math", "Bit manipulation"],
      techniques: ["Greedy", "Symmetry", "Doubling"],
      structures: ["Vec"],
      rust: ["Bit shifts", "rev", "trailing_zeros and count_ones", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [
        { label: "Tri bita", values: { n: "3" } },
        { label: "LeetCode 1: dva bita", values: { n: "2" } },
        { label: "LeetCode 2: jedan bit", values: { n: "1" } },
        { label: "Četiri bita", values: { n: "4" } },
      ],
      parse(v) {
        const t = v.n.trim();
        if (!/^\d+$/.test(t)) throw new Error(`„${t}“ nije prirodan broj.`);
        if (+t < 1 || +t > 4) throw new Error("Za prikaz treba n od 1 do 4 (zadatak dozvoljava do 16).");
        return { n: +t };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 4) }),
      /** Pravila iz zadatka, a ne određen redosled. */
      valid: ({ n }, ans) => ans.length === 2 ** n && ans[0] === 0 && new Set(ans).size === ans.length && ans.every((x, i) => x >= 0 && x < 2 ** n && ones(x ^ ans[(i + 1) % ans.length]) === 1),
    },
    scenes: [task, greedy, mirror, flip, formula],
    compare: {
      nLabel: "broj bitova",
      race: [4, 8, 12, 16],
      layouts: [["any", "svi brojevi od n bitova"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ulaz je samo n, pa postoji jedan raspored. Meri se i zauzimanje i oslobađanje rezultata. Osa n je broj bitova, a rezultat ima 2<sup>n</sup> brojeva.",
      verdictTitle: "Izabrano: formula",
      verdict(bench, num) {
        const rows = bench.any, at = (n) => rows.find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const time = (v) => (v < 1e3 ? `${round(v)} ns` : `${round(v / 1e3)} µs`), t = at(16), x = (a) => num(Math.round((a / t.formula) * 10) / 10);
        const names = { greedy_visited: "pohlepno", mirror: "ogledalo", flip_one_bit: "jedan bit po koraku" };
        const lost = rows.flatMap((r) => Object.keys(names).filter((k) => r.formula > r[k] * 1.05).map((k) => `n = ${r.n}, ${names[k]}: ${time(r.formula)} prema ${time(r[k])}`));
        return `<p>Složenost O(2ⁿ) ne može da se popravi, jer je rezultat toliko dugačak. Među rešenjima koja je dostižu formula je najkraća i najbrža: za n = 16, što je 65.536 brojeva, traje ${time(t.formula)}.</p>
        <ul><li><b>Zašto ne jedan bit po koraku:</b> ${x(t.flip_one_bit)} puta sporije, ${time(t.flip_one_bit)}. Svaki broj čeka prethodni.</li>
        <li><b>Zašto ne ogledalo:</b> ${x(t.mirror)} puta sporije, ${time(t.mirror)}. Vredi ga zapamtiti, jer se iz njega vidi zašto Grejov kod uopšte postoji.</li>
        <li><b>Zašto ne pohlepno:</b> ${x(t.greedy_visited)} puta sporije, ${time(t.greedy_visited)}. Uz to troši dodatnu memoriju.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Isti niz, sve manje posla", `
          <p>Sva četiri rešenja daju <b>isti</b> niz, iako zadatak to ne traži. Razlikuje se samo šta moraju da znaju da bi dobila sledeći broj:</p>
          <table><thead><tr><th>Rešenje</th><th>Za sledeći broj treba</th></tr></thead><tbody>
          <tr><td>Pohlepno</td><td>prethodni broj i spisak svih dosadašnjih</td></tr>
          <tr><td>Ogledalo</td><td>jedan raniji broj, sa odgovarajućeg mesta</td></tr>
          <tr><td>Jedan bit po koraku</td><td>prethodni broj i redni broj koraka</td></tr>
          <tr><td>Formula</td><td>samo redni broj</td></tr></tbody></table>
          <p>Što se manje zavisi od prethodnog, lakše se posao ubrza. Formula bi mogla da se podeli i na više niti.</p>`],
        ["Odakle razlika u vremenu", `
          <p>Tri rešenja imaju istu složenost, i rade po nekoliko operacija za svaki broj. Razlika je u tome da li operacije mogu uporedo. Kod formule svi brojevi mogu da se računaju odjednom, pa ih prevodilac obrađuje u grupama.</p>
          <p>Za sasvim mala n skoro celo vreme ode na zauzimanje memorije za rezultat. Tada su poslednja tri blizu, a pohlepno kasni jer memoriju zauzima i za oznake.</p>`],
        ["Kako čitati grafikon", `
          <p>Osa n ide samo do 16, ali svaki korak udvostručuje posao. Linije zato idu naglo naviše. Na levoj strani su skoro ravne: tu vreme određuje poziv i zauzimanje memorije, a ne broj članova.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Treba ceo niz ili član na određenom mestu:</b> formula.</li>
          <li><b>Uz svaki broj se održava zbir ili stanje:</b> jedan bit po koraku, jer se zna šta se promenilo.</li>
          <li><b>Objašnjavanje na tabli:</b> ogledalo. Formula se lako zaboravi, a ogledalo se izvede za minut.</li>
          <li><b>Pravila su drugačija</b>, na primer neki brojevi su zabranjeni: tada ni pohlepno nije dovoljno, nego pravo vraćanje unazad.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Vraćanje unazad.</b> Isproba suseda, pa ga poništi ako vodi u ćorsokak. Uz redosled „prvo najniži bit“ do poništavanja nikad ne dođe, pa radi isto što i pohlepno rešenje, samo kroz rekurziju duboku 65.536 poziva. Toliko stek ne mora da izdrži.</li>
          <li><b>Rekurzivno ogledalo.</b> Funkcija pozove samu sebe za n − 1, pa dopiše odraz. Ista ideja kao petlja u drugom rešenju.</li>
          <li><b>Promena preko parnosti.</b> Naizmenično se obrće najniži bit, pa bit levo od najniže jedinice. Daje isti niz kao treće rešenje, uz teže pamtljivo pravilo.</li>
          <li><b>Gotova tabela.</b> Za n = 16 bi u kodu stajalo 65.536 brojeva, a formula ih pravi za desetak mikrosekundi.</li></ul>`],
      ],
    },
  });
})();
