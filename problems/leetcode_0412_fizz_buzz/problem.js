// Fizz Buzz: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 20;

  // ---------- račun ----------
  const word = (i) => (i % 3 ? "" : "Fizz") + (i % 5 ? "" : "Buzz");
  const textOf = (i) => word(i) || String(i);
  const answers = (n) => range(n).map((k) => textOf(k + 1));
  const quoted = (t) => `„${t}“`;

  // ---------- crtanje ----------
  const CW = 112, X = (k) => (W - 5 * CW) / 2 + (k % 5) * CW, Y = (k) => 44 + Math.floor(k / 5) * 44;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Tabela od po pet u redu; dok odgovor nije upisan, bledo stoji sam broj. */
  const grid = (n, made, look) => [label("g", X(0), 30, "odgovor, po pet u redu; bledo su brojevi koji čekaju"), ...range(n).map((k) => mark.cell("a" + k, X(k), Y(k), CW - 8, 36, k < made ? textOf(k + 1) : k + 1, { size: 17, state: look(k + 1) }))];
  /** Polje sa natpisom iznad. */
  const box = (key, x, w, name, t, state, size = 18) => [label(key + "l", x + w / 2, 256, name, { anchor: "middle" }), mark.cell(key, x, 266, w, 42, t, { size, state })];
  const plainLook = (f) => (i) => (f.done ? "found" : i === f.i ? "active" : i < (f.i ?? 0) ? "seen" : "ghost");
  const last = (n) => `Odgovor ima ${n} ${plural(n, "tekst", "teksta", "tekstova")}, a poslednji je <b>${quoted(textOf(n))}</b>.`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Četiri vrste brojeva", height: 280,
    lead: "Redom za brojeve od 1 do n treba napraviti po jedan tekst. Višekratnici broja 3 postaju „Fizz“, višekratnici broja 5 „Buzz“, zajednički višekratnici „FizzBuzz“, a svi ostali ostaju brojevi.",
    frames({ n }) {
      const both = range(n).map((k) => k + 1).filter((i) => i % 15 === 0);
      return [
        { say: `Ovde je n = ${n}, pa je u odgovoru ${n} ${plural(n, "tekst", "teksta", "tekstova")}. Za sada su to samo brojevi.` },
        { mode: 3, say: `Svaki treći broj je deljiv sa 3. Na njegovo mesto ide ${quoted("Fizz")}.${n < 3 ? " Ovde takvog još nema." : ""}` },
        { mode: 5, say: `Svaki peti je deljiv sa 5, i tu ide ${quoted("Buzz")}. Pošto je u redu po pet brojeva, to je uvek poslednja kolona.${n < 5 ? " Ovde takvog još nema." : ""}` },
        { mode: 15, say: both.length ? `Broj ${both[0]} je u obe grupe. Za njega važi treće pravilo, ${quoted("FizzBuzz")}. Ko prvo pita „da li je deljiv sa 3“ i tu stane, dobije samo ${quoted("Fizz")}. To je jedina prava zamka zadatka.` : `Deljiv i sa 3 i sa 5 je tek svaki petnaesti broj. Za n = ${n} takvog nema, ali rešenje mora da ga predvidi: bez toga bi radilo za svako n do 14, a grešilo od 15.` },
        { done: true, answer: answers(n), say: `Brojevi koji nisu ni u jednoj grupi se samo ispišu kao tekst. ${last(n)}` },
      ];
    },
    draw(f, { n }) {
      const hit = (i) => (f.mode === 15 ? i % 15 === 0 : f.mode && i % f.mode === 0);
      const cells = range(n).map((k) => { const i = k + 1; return mark.cell("a" + k, X(k), Y(k), CW - 8, 36, f.done || (hit(i) && f.mode === 15) ? textOf(i) : i, { size: 17, state: f.done ? (word(i) ? "found" : "seen") : hit(i) ? (f.mode === 5 ? "compare" : "active") : "idle" }); });
      return [label("g", X(0), 30, "brojevi od 1, po pet u redu"), ...cells, center("c", 254, f.done ? "gotov odgovor" : f.mode === 3 ? "deljivi sa 3" : f.mode === 5 ? "deljivi sa 5" : f.mode === 15 ? "deljivi i sa 3 i sa 5" : `brojevi od 1 do ${n}`)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dečja igra: broji se redom, ali se umesto nekih brojeva kaže reč. Za ${code("n = 5")} izlazi ${code('["1", "2", "Fizz", "4", "Buzz"]')}. Vraća se spisak tekstova, pa i običan broj mora da postane tekst.</p>`],
      ["Šta se ovde zaista uči", `
        <p>Računa skoro da nema. Zanimljiva su tri pitanja: kojim redom se postavljaju uslovi, kako kod izgleda kad pravila bude više, i na šta program troši vreme. Odgovor na treće većinu iznenadi: ni ostaci pri deljenju ni grananje nisu skupi, nego <b>pravljenje tekstova</b>. Brojke su na kartici Poređenje.</p>`],
      ["Petnaest brojeva kaže sve", `
        <p>Deljivost sa 3 se ponavlja na svaka tri broja, a sa 5 na svakih pet. Zajedno se ponavljaju na svakih 15, jer je 15 najmanji broj deljiv i sa 3 i sa 5. Među 15 uzastopnih brojeva je uvek 8 običnih, 4 puta „Fizz“, 2 puta „Buzz“ i jednom „FizzBuzz“.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>n je od 1 do 10.000, pa prazan odgovor ne postoji.</li>
        <li>Tekst mora da bude tačan do slova: „FizzBuzz“ je bez razmaka i sa dva velika slova.</li></ul>`],
    ],
  };

  // ---------- 1. ostaci ----------
  const remainders = {
    id: "ostaci", tab: "1. Grananje sa ostacima", name: "Grananje sa ostacima", file: "remainders", best: true, technique: ["Simulation"], title: "Oba ostatka odjednom, pa četiri grane", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Za svaki broj se izračunaju ostaci pri deljenju sa 3 i sa 5. Par ostataka se uporedi sa četiri obrasca, i prvi koji odgovara daje tekst.",
    pro: "Kod je prepis zadatka: četiri pravila, četiri reda", con: "Svako novo pravilo udvostručuje broj grana",
    why: [["Zašto je izabrano", "Sva rešenja imaju istu složenost, a ovo je najkraće i u merenju među najbržima."], ["Zamka", "Grana za oba uslova mora da bude prva."]],
    frames({ n }) {
      const f = [{ i: 0, hl: ["let mut answer = Vec::with_capacity(n as usize);"], say: `Unapred se zna da će tekstova biti ${n}, pa se mesto za njih zauzme odjednom.` }], told = {};
      const HL = { FizzBuzz: '(0, 0) => "FizzBuzz".to_string(),', Fizz: '(0, _) => "Fizz".to_string(),', Buzz: '(_, 0) => "Buzz".to_string(),', "": "_ => i.to_string()," };
      for (let i = 1; i <= n; i++) {
        const w = word(i), first = !told[w];
        told[w] = true;
        const say = !first ? `${i}: ostaci su ${i % 3} i ${i % 5}, dakle ${quoted(textOf(i))}.`
          : w === "FizzBuzz" ? `${i}: oba ostatka su nula. Prvi obrazac ${code("(0, 0)")} odgovara, pa se dalje i ne gleda. Da je ispod obrasca ${code("(0, _)")}, ovde bi izašlo samo ${quoted("Fizz")}.`
          : w === "Fizz" ? `${i}: ostatak pri deljenju sa 3 je nula, a sa 5 nije. Donja crta u ${code("(0, _)")} znači „bilo šta“.`
          : w === "Buzz" ? `${i}: sada je nula samo drugi ostatak. Obrasci se probaju redom odozgo, i odgovara tek treći.`
          : `${i}: ostaci su ${i % 3} i ${i % 5}. Nijedan nije nula, pa ostaje poslednja grana: broj se ispiše kao tekst.`;
        f.push({ i, hl: ["match (i % 3, i % 5) {", HL[w]], say });
      }
      f.push({ i: n, done: true, answer: answers(n), hl: ["pub fn fizz_buzz"], say: `${last(n)} Za svaki broj su bila potrebna dva ostatka i jedan nov tekst.` });
      return f;
    },
    draw(f, { n }) {
      const m = grid(n, f.i, plainLook(f));
      if (!f.i || f.done) return [...m, center("c", 290, f.done ? "gotovo" : "match (i % 3, i % 5)")];
      const w = word(f.i);
      return [...m, ...box("i", 100, 80, "i", f.i, "active"), ...box("r3", 220, 80, "i % 3", f.i % 3, f.i % 3 ? "idle" : "compare"), ...box("r5", 340, 80, "i % 5", f.i % 5, f.i % 5 ? "idle" : "compare"), ...box("w", 460, 200, "tekst", textOf(f.i), w ? "found" : "seen")];
    },
    article: [
      ["Ideja", `
        <p>Broj je deljiv sa 3 tačno kad je ostatak ${code("i % 3")} nula. Dva ostatka daju četiri mogućnosti: nula je oba, samo prvi, samo drugi ili nijedan. Za svaku postoji po jedna grana.</p>`],
      ["Zašto je redosled važan", `
        <p>${concept("match", "match")} uzima <b>prvi</b> obrazac koji odgovara. Par ${code("(0, 0)")} odgovara i obrascu ${code("(0, _)")}, pa uži obrazac mora da stoji iznad šireg. Isto važi i za lanac ${code("if … else if")}. Prevodilac na ovo upozori: grana do koje se nikad ne stiže dobije poruku „unreachable pattern“. Za lanac ${code("if")} takvog upozorenja nema.</p>`],
      ["Zašto je tačno", `
        <p>Četiri grane pokrivaju sve parove, jer poslednja prima sve što je ostalo. Prevodilac to i proverava: bez grane ${code("_")} se program ne bi preveo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: za svaki broj stalan posao. Dužina broja ga malo menja, ali 10.000 ima samo pet cifara. <b>Memorija, O(1)</b> pored odgovora, koji sam zauzima O(n).</p>`],
      ["Deljenje koje nije deljenje", `
        <p>Pravo deljenje je za procesor među najsporijim operacijama. Ali 3 i 5 su poznati pri prevođenju, pa ih prevodilac zameni množenjem i pomeranjem bitova. Zato rešenje bez ostataka, koje sledi, ne može mnogo da uštedi. Da je delilac stigao kao podatak, razlika bi bila veća.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Obrazac nad parom, ${code("match (i % 3, i % 5)")}, zamenjuje ugnježdene uslove i ne traži četvrti ostatak, ${code("i % 15")}.</li>
        <li>${code('"Fizz".to_string()')} zauzme novu memoriju i prepiše četiri slova. Potpis funkcije traži ${code("Vec<String>")}, pa svaki član mora da bude vlasnik svog teksta.</li>
        <li>${code("1..=n")} uključuje i n. Sa ${code("1..n")} bi poslednji broj nedostajao.</li></ul>`],
    ],
  };

  // ---------- 2. delovi ----------
  const parts = {
    id: "delovi", tab: "2. Tekst iz delova", name: "Tekst iz delova", file: "parts", technique: ["Simulation"], title: "Svako pravilo dopiše svoju reč", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Pravila stoje u tabeli: delilac i reč. Za svaki broj se kreće od praznog teksta, a svako pravilo koje važi dopiše svoju reč. Ako tekst ostane prazan, upiše se broj.",
    pro: "Nema grane za „oba“, a novo pravilo je jedan red u tabeli", con: "Dopisivanje i provera praznog teksta malo koštaju",
    why: [["Prednost", "Za tri pravila ovde treba tri reda, a kod grananja osam grana."], ["Zamka", "Red pravila u tabeli je i red reči u tekstu."]],
    frames({ n }) {
      const f = [{ i: 0, a: "", b: "", hl: ['const RULES: [(i32, &str); 2] = [(3, "Fizz"), (5, "Buzz")];'], say: "Oba pravila su podaci, a ne grane u kodu. Petlja ne zna ni koliko ih je ni kako glase reči." }];
      let told = false, toldNumber = false;
      for (let i = 1; i <= n; i++) {
        const a = i % 3 ? "" : "Fizz", b = i % 5 ? "" : "Buzz";
        if (a && b && !told) {
          told = true;
          f.push({ i, a, b: "", part: true, hl: ["text.push_str(word);"], say: `${i}: prvo pravilo važi i upiše ${quoted("Fizz")}. Petlja po pravilima ne staje na prvom koje važi, nego ide dalje.` });
          f.push({ i, a, b, hl: ["if i % divisor == 0 {", "text.push_str(word);"], say: `${i}: važi i drugo, pa se ${quoted("Buzz")} <b>dopiše</b> iza. ${quoted("FizzBuzz")} je nastao sam. Nigde u kodu te reči nema.` });
        } else if (a || b) f.push({ i, a, b, hl: ["if i % divisor == 0 {", "text.push_str(word);"], say: `${i}: ${a && b ? "važe oba pravila" : `važi samo pravilo za ${a ? 3 : 5}`}, i tekst je ${quoted(a + b)}.` });
        else { f.push({ i, a, b, hl: ["if text.is_empty() {", "text = i.to_string();"], say: toldNumber ? `${i}: nijedno pravilo, upisuje se broj.` : `${i}: nijedno pravilo nije dopisalo ništa. Prazan tekst je znak da na to mesto ide sam broj.` }); toldNumber = true; }
      }
      f.push({ i: n, done: true, answer: answers(n), hl: ["pub fn fizz_buzz"], say: `${last(n)} Provera je bilo ${2 * n}, po jedna za svaki broj i svako pravilo.` });
      return f;
    },
    draw(f, { n }) {
      const m = grid(n, f.part ? f.i - 1 : f.i, plainLook(f));
      if (!f.i || f.done) return [...m, center("c", 290, f.done ? "gotovo" : "pravila: 3 → Fizz,  5 → Buzz")];
      const empty = !f.a && !f.b;
      return [...m, ...box("i", 60, 70, "i", f.i, "active"), ...box("p3", 160, 110, "pravilo za 3", f.a, f.a ? "compare" : "ghost"), ...box("p5", 300, 110, "pravilo za 5", f.b, f.b ? "compare" : "ghost"), ...box("w", 460, 200, empty ? "prazno, pa ide broj" : f.part ? "tekst do sada" : "tekst", empty ? f.i : f.a + f.b, empty ? "seen" : f.part ? "active" : "found")];
    },
    article: [
      ["Ideja", `
        <p>„FizzBuzz“ nije treća reč, nego prve dve spojene. Kad svako pravilo samo dopiše svoje, spajanje se desi samo od sebe.</p>`],
      ["Zašto je tačno", `
        <p>Pravila se proveravaju redom iz tabele. Broj deljiv samo sa 3 dobije prvu reč, broj deljiv samo sa 5 drugu, a deljiv sa oba obe, i to baš redom „Fizz“ pa „Buzz“. Tekst je prazan samo kad nijedno ne važi, jer nijedna reč u tabeli nije prazna.</p>`],
      ["Šta kad pravila bude više", `
        <p>Poznato produženje zadatka dodaje: deljivi sa 7 su „Jazz“. Ovde se menja samo tabela:</p>
        <pre>const RULES: [(i32, &amp;str); 3] = [(3, "Fizz"), (5, "Buzz"), (7, "Jazz")];</pre>
        <p>Za 105 sam izađe „FizzBuzzJazz“. Grananje bi za tri pravila imalo osam grana, a za četiri šesnaest. Pravila bi mogla i da stignu iz podešavanja, bez ponovnog prevođenja programa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> dok je pravila stalan broj. Sa r pravila je n · r provera. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("String::new()")} ne zauzima memoriju. Zauzme je tek prvi ${code("push_str")}. Za obične brojeve se prazan tekst zato odbaci bez troška.</li>
        <li>Tabela je ${concept("const", "const")} niz parova, i petlja je rastavlja na ${code("(divisor, word)")}. Niz od dva para se kopira, pa ${code("&")} nije potreban.</li></ul>`],
    ],
  };

  // ---------- 3. brojači ----------
  const counters = {
    id: "brojaci", tab: "3. Brojači", name: "Brojači bez deljenja", file: "counters", technique: ["Simulation"], title: "Koliko je još koraka do reči", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Umesto da se za svaki broj pita da li je deljiv, dva brojača odbrojavaju: jedan od 3, drugi od 5. Kad neki stigne do nule, na redu je njegova reč.",
    pro: "Nema nijednog deljenja ni množenja", con: "Ima stanje koje mora da se vrati na početak, a dobitak se u merenju ne vidi",
    why: [["Prednost", "Korisno tamo gde je deljenje zaista skupo, ili delilac nije poznat unapred."], ["Mana", "Brojevi se moraju obići redom; za jedno zadato i brojač ne pomaže."]],
    frames({ n }) {
      const f = [{ i: 0, a: 3, b: 5, hl: ["let (mut to_fizz, mut to_buzz) = (3, 5);"], say: "Pre prvog broja: do prve reči „Fizz“ su tri koraka, a do prve „Buzz“ pet." }], told = {};
      let a = 3, b = 5;
      for (let i = 1; i <= n; i++) {
        a--; b--;
        const w = word(i), first = !told[w], hl = ["to_fizz -= 1;", "to_buzz -= 1;"];
        told[w] = true;
        if (!a) hl.push("to_fizz = 3;");
        if (!b) hl.push("to_buzz = 5;");
        f.push({ i, a, b, hl, say: w === "FizzBuzz" ? (first ? `${i}: oba brojača su na nuli u istom koraku, prvi put od početka. Tekst je ${quoted(w)}, i oba kreću ispočetka. Odavde se sve ponavlja.` : `${i}: opet oba na nuli, ${quoted(w)}.`)
          : w ? (first ? `${i}: brojač za ${quoted(w)} je stigao do nule. Upiše se reč, a on se odmah vraća na ${a ? 5 : 3}.` : `${i}: ${quoted(w)}, i taj brojač kreće ispočetka.`)
          : first ? `${i}: oba brojača se smanje za jedan. Nijedan nije nula, pa se upisuje broj.` : `${i}: ostalo je još ${a} do ${quoted("Fizz")} i ${b} do ${quoted("Buzz")}.` });
        if (!a) a = 3;
        if (!b) b = 5;
      }
      f.push({ i: n, done: true, answer: answers(n), hl: ["pub fn fizz_buzz"], say: `${last(n)} Nijedan ostatak nije računat, samo ${2 * n} oduzimanja jedinice.` });
      return f;
    },
    draw(f, { n }) {
      const m = grid(n, f.i, plainLook(f));
      if (f.done) return [...m, center("c", 290, "gotovo")];
      const b = [...box("r3", 200, 110, "to_fizz", f.a, f.a ? "idle" : "compare"), ...box("r5", 340, 110, "to_buzz", f.b, f.b ? "idle" : "compare")];
      return [...m, ...b, ...(f.i ? [...box("i", 90, 80, "i", f.i, "active"), ...box("w", 480, 190, "tekst", textOf(f.i), word(f.i) ? "found" : "seen")] : [])];
    },
    article: [
      ["Ideja", `
        <p>Višekratnici broja 3 su na jednakom razmaku. Kad se zna gde je bio prethodni, sledeći se dobija brojanjem do tri. Isto radi i odbrojavanje na semaforu.</p>`],
      ["Zašto je tačno", `
        <p>Pre obrade broja i vrednost ${code("to_fizz")} je razmak od broja i − 1 do sledećeg višekratnika broja 3. Na početku je i − 1 = 0, a sledeći višekratnik 3, pa je razmak 3. Svaki korak ga smanji za jedan. Kad je nula, na višekratniku smo, a do sledećeg je opet tačno 3.</p>`],
      ["Zašto ne donosi mnogo", `
        <p>Deljenje poznatim brojem prevodilac ionako zameni množenjem. Uz to je cela odluka mali deo posla, jer za svaki broj nastaje nov tekst. Poređenje na kraju pokazuje koliko mali.</p>`],
      ["Gde brojači jesu dobri", `
        <ul><li>Na malim procesorima bez naredbe za deljenje, na primer u kućnim uređajima.</li>
        <li>Kad delioci stignu tek dok program radi, pa prevodilac ne može da ih zameni.</li>
        <li>Kad treba uraditi nešto na svakih k zapisa u toku, a ukupan redni broj se ne čuva.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, <b>memorija, O(1)</b> pored odgovora: dva mala broja.</p>`],
      ["Zamka: vraćanje na početak", `
        <p>Brojač se vraća na 3 tek <b>posle</b> odluke o tekstu. Ako se vrati pre nje, nula se nikad ne vidi i nijedna reč se ne upiše. Vraćanje oba mora da bude nezavisno: ${code("else if")} umesto drugog ${code("if")} bi na broju 15 preskočilo drugi brojač. On bi zatim otišao ispod nule, i „Buzz“ se više ne bi pojavio.</p>`],
    ],
  };

  // ---------- 4. obrazac ----------
  const SHORT = { Fizz: "F", Buzz: "B", FizzBuzz: "FB", "": "–" }, PW = 44, PX = (k) => (W - 15 * PW) / 2 + k * PW;
  const pattern = {
    id: "obrazac", tab: "4. Obrazac od 15", name: "Obrazac od 15", file: "pattern", technique: ["Direct addressing"], title: "Odluka doneta unapred, pa se samo ponavlja", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Raspored reči je isti na svakih 15 brojeva. Zato se jednom upiše u tabelu od 15 mesta, a petlja je obilazi ukrug i ništa ne računa.",
    pro: "Nijedan uslov o deljivosti u petlji", con: "Tabela se pravi ručno, a sa pravilom za 7 bi imala 105 mesta",
    why: [["Prednost", "Kad je odluka zaista skupa, ovako se donosi samo 15 puta."], ["Mana", "Iz tabele se ne vidi odakle je, pa se greška u njoj teško primeti."]],
    frames({ n }) {
      const f = [{ i: 0, hl: ["[N, N, F, N, B, F, N, N, F, B, N, F, N, N, FB];"], say: "Tabela za brojeve od 1 do 15: F je „Fizz“, B je „Buzz“, FB oba, a crta je mesto za sam broj (u kodu N)." }];
      let told = false;
      for (let i = 1; i <= n; i++) {
        const w = word(i), at = (i - 1) % 15;
        f.push({ i, hl: w ? [".zip(PATTERN.iter().cycle())", "Some(word) => word.to_string(),"] : [".zip(PATTERN.iter().cycle())", "None => i.to_string(),"],
          say: i === 1 ? `Broj 1 ide uz prvo mesto tabele. Tu je ${code("None")}, pa se upisuje broj.` : i === 16 ? `Tabela je potrošena, a ${code("cycle")} je vraća na početak: broj 16 opet dobija prvo mesto. Reč se ponavlja, a broj ne, pa se on i dalje piše svaki put.` : w ? (told ? `${i}: mesto ${at + 1}, ${quoted(w)}.` : `${i}: na mestu ${at + 1} već piše ${quoted(w)}. Deljivost se ne proverava.`) : `${i}: mesto ${at + 1} je prazno, upisuje se broj.` });
        if (w) told = true;
      }
      f.push({ i: n, done: true, answer: answers(n), hl: ["pub fn fizz_buzz"], say: `${last(n)} ${n > 15 ? "Tabela je pročitana jednom cela, pa ponovo od početka." : `Iz tabele je pročitano ${n} ${plural(n, "mesto", "mesta", "mesta")}.`}` });
      return f;
    },
    draw(f, { n }) {
      return [...grid(n, f.i, plainLook(f)), label("pl", PX(0), 248, "PATTERN"), ...range(15).map((k) => mark.cell("p" + k, PX(k), 256, PW - 4, 36, SHORT[word(k + 1)], { size: 16, state: f.i && !f.done && (f.i - 1) % 15 === k ? "active" : word(k + 1) ? "compare" : "idle", sub: k + 1 }))];
    },
    article: [
      ["Ideja", `
        <p>Da li je broj deljiv sa 3 i sa 5 zavisi samo od njegovog ostatka pri deljenju sa 15. Mogućnosti je zato 15, i sve mogu da se ispišu unapred. To je ${concept("direktno-adresiranje", "direktno adresiranje")}: umesto računa, čitanje sa poznatog mesta.</p>`],
      ["Zašto je tačno", `
        <p>Brojevi i i i + 15 daju iste ostatke i sa 3 i sa 5, jer je 15 deljivo sa oba. Ako je tabela tačna za prvih 15, tačna je za sve.</p>`],
      ["Zašto baš 15", `
        <p>Dužina je najmanji zajednički višekratnik delilaca. Za 3 i 5 je to proizvod, jer nemaju zajednički delilac. Za 4 i 6 bi bila 12, a ne 24. Sa dodatim pravilom za 7 je 105, i tabela više ne može da se piše rukom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>. <b>Memorija, O(1)</b> pored odgovora: tabela ne zavisi od n i nalazi se u samom programu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("cycle", "cycle")} ponavlja iterator bez kraja. Petlja ipak staje, jer ${concept("zip", "zip")} staje čim se potroši kraći, a to su brojevi od 1 do n.</li>
        <li>${code("Option<&str>")} razlikuje „ovde je reč“ od „ovde ide broj“. Prazan tekst bi mogao da ima istu ulogu, ali bi provera lakše bila zaboravljena.</li>
        <li>Red ${code("#[rustfmt::skip]")} čuva tabelu u jednom redu. Bez njega bi je alat za uređivanje koda raširio na petnaest redova.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 412, title: "Fizz Buzz", difficulty: "Lako", url: "https://leetcode.com/problems/fizz-buzz/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: igra sa brojanjem; korisna misao, pravila kao tabela umesto grana, je opisana na stranici, a za karticu je premala",
      summary: "Za brojeve od 1 do n: „Fizz“ za deljive sa 3, „Buzz“ za deljive sa 5, oba za deljive sa 15, inače broj.",
      topics: ["Math", "Strings"],
      techniques: ["Simulation", "Direct addressing"],
      structures: ["Vec", "String"],
      rust: ["match", "const", "cycle", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "Kraj posle prvog ponavljanja", values: { n: "16" } },
        { label: "LeetCode 1", values: { n: "3" } },
        { label: "LeetCode 2", values: { n: "5" } },
        { label: "LeetCode 3", values: { n: "15" } },
        { label: "Zamka: do 14 se greška ne vidi", values: { n: "14" } },
        { label: "Najmanje n", values: { n: "1" } },
      ],
      parse(q) {
        const s = q.n.trim();
        if (!/^\d+$/.test(s) || +s < 1 || +s > MAX_N) throw new Error(`n: za prikaz treba ceo broj od 1 do ${MAX_N}.`);
        return { n: +s };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N) }),
      /** Nezavisno od scena: reči se upišu hodanjem po višekratnicima, bez ostataka. */
      valid({ n }, ans) {
        const want = range(n).map((k) => String(k + 1));
        for (const [step, w] of [[3, "Fizz"], [5, "Buzz"], [15, "FizzBuzz"]]) for (let i = step; i <= n; i += step) want[i - 1] = w;
        return ans.length === n && ans.every((t, k) => t === want[k]);
      },
    },
    scenes: [task, remainders, parts, counters, pattern],
    compare: {
      nLabel: "najveći broj",
      race: [15, 100, 1000, 10000],
      layouts: [["all", "brojevi od 1 do n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije n, do 10 % manje od navedenog, a sat se čita oko celog kruga poziva. Rešenja se mere naizmenično. Vreme uključuje i oslobađanje odgovora, jer ga neko mora platiti.",
      verdictTitle: "Izabrano: grananje sa ostacima",
      verdict(bench, num) {
        const rows = bench.all, at = (n) => rows.find((r) => r.n === n), names = { parts: "tekst iz delova", counters: "brojači", pattern: "obrazac od 15" };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`), pct = (v) => `${num(Math.round(v * 1000) / 10)} %`;
        const big = at(10000), k = at(1000), others = Object.keys(names);
        const wins = rows.flatMap((r) => others.filter((o) => r[o] < r.remainders * 0.97).map((o) => `${names[o]}, n = ${num(r.n)}: ${t(r[o])} prema ${t(r.remainders)}`));
        return `<p>Sva četiri rešenja su O(n) i sva prave iste tekstove. Za 10.000 brojeva: ostaci ${t(big.remainders)}, brojači ${t(big.counters)}, obrazac ${t(big.pattern)}, delovi ${t(big.parts)}. Kad je vreme tako blizu, odlučuje jednostavnost.</p>
        <ul><li><b>Koliko košta sama odluka:</b> ista petlja sa istim grananjem, ali bez ijednog novog teksta, za 10.000 brojeva traje ${t(big.decide)}. To je ${pct(big.decide / big.remainders)} ukupnog vremena. Sve ostalo je pravljenje i oslobađanje tekstova.</li>
        <li><b>Zašto ne brojači ili obrazac:</b> uklanjaju baš taj mali deo. Za 1.000 brojeva: ${t(k.counters)} i ${t(k.pattern)}, prema ${t(k.remainders)} za ostatke.</li>
        <li><b>Zašto ne tekst iz delova:</b> za 10.000 brojeva mu treba ${pct(Math.abs(big.parts / big.remainders - 1))} ${big.parts > big.remainders ? "više" : "manje"} vremena. Čim pravila bude tri ili više, uzmi ipak njega: tada je grananje lošiji kod.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${wins.length ? `${wins.join("; ")}.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Od čega se sastoji vreme", `
          <p>Uz rešenja su izmerena još tri načina, sa istim odlukama ali drugačijim izlazom. Brojke su u <code>bench.json</code>:</p>
          <table><thead><tr><th>ime</th><th>izlaz</th><th>novih tekstova na 15 brojeva</th></tr></thead><tbody>
          <tr><td>${code("remainders")}</td><td>${code("Vec<String>")}, kao što zadatak traži</td><td>15</td></tr>
          <tr><td>${code("borrowed")}</td><td>reči se pozajmljuju iz programa, samo brojevi su novi tekst (${code("Cow<str>")})</td><td>8</td></tr>
          <tr><td>${code("one_text")}</td><td>sve u jednom tekstu, red po red</td><td>jedan za ceo odgovor</td></tr>
          <tr><td>${code("decide")}</td><td>samo gotove reči, bez brojeva</td><td>0</td></tr></tbody></table>
          <p>Vreme pada kako pada broj novih tekstova. Prava ušteda se zato ne krije u računu, nego u obliku izlaza. Ovde ga zadaje potpis funkcije, a u svom programu ga biraš.</p>`],
        ["Kako raste broj grana", `
          <table><thead><tr><th>pravila</th><th>grananje</th><th>tekst iz delova</th><th>brojači</th><th>obrazac</th></tr></thead><tbody>
          <tr><td>3 i 5</td><td>4 grane</td><td>2 reda</td><td>2 brojača</td><td>15 mesta</td></tr>
          <tr><td>još 7</td><td>8 grana</td><td>3 reda</td><td>3 brojača</td><td>105 mesta</td></tr>
          <tr><td>još 11</td><td>16 grana</td><td>4 reda</td><td>4 brojača</td><td>1.155 mesta</td></tr></tbody></table>
          <p>Brojači mogu da se spoje sa pravilima u tabeli: svako pravilo tada nosi i svoj brojač. Grane i dužina obrasca nemaju takav izlaz.</p>`],
        ["Ako te ovo pitaju na razgovoru", `
          <p>Dovoljno je grananje sa ostacima, uz uslov za oba na prvom mestu. Zatim obično stigne „a šta ako dodamo još jedno pravilo“, i tu je pravi odgovor tabela pravila.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code("i % 15 == 0")} kao prvi uslov</b>, pa ${code("i % 3")}, pa ${code("i % 5")}. Isto grananje, samo zapisano kao lanac uslova.</li>
          <li><b>Upis hodanjem po višekratnicima.</b> Prvo svi brojevi, pa „Fizz“ na svako treće mesto, i tako dalje. Neka mesta se upišu i po tri puta, a svaki upis je nov tekst. U testovima služi kao nezavisna provera.</li>
          <li><b>Maska bitova umesto tabele.</b> Obrazac od 15 mesta sa po dva bita staje u jedan broj od 32 bita. To je ista ideja, samo teže čitljiva.</li></ul>`],
      ],
    },
  });
})();
