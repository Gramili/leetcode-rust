// String Compression: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  /** „a, 3 puta zaredom“ ili „samo jedno a“. */
  const many = (r) => (r.len > 1 ? `${code(r.c)}, ${r.len} puta zaredom` : `samo jedno ${code(r.c)}`);
  const MAX = 16;

  // ---------- račun ----------
  /** Grupe istih susednih znakova: { c, at, len, out }, gde je out zapis te grupe. */
  const groups = (s) => {
    const g = [];
    s.forEach((c, i) => { const last = g.at(-1); if (last?.c === c) last.len++; else g.push({ c, at: i, len: 1 }); });
    return g.map((r) => ({ ...r, out: [r.c, ...(r.len > 1 ? String(r.len) : "")] }));
  };
  const packed = (s) => groups(s).flatMap((r) => r.out);

  // ---------- crtanje ----------
  const CW = 44, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const box = (key, i, n, y, c, state) => mark.cell(key, X(i, n), y, CW - 4, 40, c, { size: 18, state });
  const index = (n, y) => Array.from({ length: n }, (_, i) => label("ix" + i, mid(i, n), y, i, { anchor: "middle", size: 11 }));
  const tone = (k) => (k % 2 ? "compare" : "active");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Znak, pa koliko ga ima zaredom", height: 270,
    lead: "Svaku grupu istih susednih znakova zameni znakom i njenom dužinom. Zapis mora da završi <b>u istom nizu</b>, od početka, a vraća se njegova dužina.",
    frames({ s }) {
      const n = s.length, g = groups(s), out = packed(s), f = [], ones = g.filter((r) => r.len === 1), big = g.find((r) => r.len > 9);
      f.push({ say: `Niz ima ${signs(n)}. Svaki znak je u svom polju, a dodatni niz iste veličine nije dozvoljen.` });
      f.push({ split: true, say: `Gledaju se samo susedi. Gde se znak promeni, počinje nova grupa. Ovde ${plural(g.length, "je", "su", "je")} ${g.length} ${plural(g.length, "grupa", "grupe", "grupa")}.` });
      f.push({ split: true, under: true, say: `Ispod svake grupe je njen zapis.${ones.length ? ` Grupa od jednog znaka ostaje bez broja: ${code(ones[0].c)}, a ne ${code(ones[0].c + "1")}.` : ""}${big ? ` Dužina ${big.len} zauzima dva polja, po jedno za svaku cifru.` : ""}` });
      f.push({ split: true, under: true, fits: true, say: "Nijedan zapis nije širi od svoje grupe. Zato svi zajedno sigurno staju u niz, i to je ono što omogućava rad u mestu." });
      f.push({ done: true, answer: out.join(""), say: `Zapisi se sastave do početka: ${code(out.join(""))}, i vraća se ${out.length}.${n > out.length ? ` Šta stoji na ${n - out.length === 1 ? "preostalom mestu" : `preostalih ${n - out.length} mesta`}, nije važno.` : " Niz je ostao iste dužine."}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, g = groups(s), out = packed(s), m = [label("a", 24, 28, "chars")];
      g.forEach((r, k) => { for (let i = r.at; i < r.at + r.len; i++) m.push(box("a" + i, i, n, 40, s[i], f.split ? tone(k) : f.done ? "seen" : "idle")); });
      m.push(...index(n, 98));
      if (f.under) g.forEach((r, k) => r.out.forEach((c, j) => m.push(box(`o${k}_${j}`, r.at + j, n, 130, c, tone(k)))));
      if (f.fits) m.push(center("c", 215, "zapis grupe ≤ dužina grupe"));
      if (f.done) { let at = 0; g.forEach((r, k) => r.out.forEach((c, j) => m.push(box(`o${k}_${j}`, at++, n, 130, c, "found")))); m.push(center("c", 215, `dužina zapisa: ${out.length}`)); }
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Umesto da se isti znak ponavlja, napiše se jednom, a iza njega koliko ga ima. Funkcija menja niz koji je dobila i vraća koliko prvih mesta sada važi.</p>
        <pre>a a b b c c c               ->  a 2 b 2 c 3    vraća 6
a                           ->  a              vraća 1
a b b b b b b b b b b b b   ->  a b 1 2        vraća 4</pre>
        <p>Ovakav zapis se zove i kodiranje dužinom niza, engleski <i>run-length encoding</i>. Opisan je na stranici ${concept("grupisanje-uzastopnih", "Grouping consecutive runs")}, a u zadatku ${problem("0038", "count_and_say", "", "Count and Say")} se primenjuje iznova na sopstveni rezultat.</p>`],
      ["Zašto se sve vrti oko mesta", `
        <p>Sastaviti zapis je lako kad ima gde da se piše. Ovde se piše preko ulaza, pa svaki upis briše nešto. Pitanje je samo jedno: <b>da li je ono što se briše već pročitano?</b></p>`],
      ["Zašto grupa od jednog znaka nema broj", `
        <p>Nije to samo ulepšavanje. Kad bi se pisalo i ${code("a1")}, niz ${code("abc")} bi dao ${code("a1b1c1")}: šest znakova tamo gde ima mesta za tri. Pravilo „bez jedinice“ je baš ono što garantuje da zapis nije duži od ulaza.</p>`],
      ["Zamke", `
        <ul><li><b>Dužina od 10 naviše.</b> Broj 12 su dva znaka, ${code("1")} i ${code("2")}, svaki u svom polju.</li>
        <li><b>Isti znak u dve grupe.</b> ${code("aabaa")} postaje ${code("a2ba2")}, a ne ${code("a4b")}. Redosled mora da ostane.</li>
        <li><b>Poslednja grupa.</b> Iza nje nema drugog znaka koji bi javio da je gotova.</li>
        <li><b>Znak sme da bude i cifra.</b> Zapis je i tada ispravan, ali se ne može uvek jednoznačno vratiti: ${code("a12")} je i dvanaest slova a, i slovo a iza kog su dve jedinice.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 2.000 znakova, pa broj ima najviše četiri cifre.</li>
        <li>Znakovi su mala i velika slova engleske abecede, cifre i simboli.</li>
        <li>Dodatna memorija treba da bude stalna.</li></ul>`],
    ],
  };

  // ---------- 1. zamena u nizu ----------
  const splice = {
    id: "zamena", tab: "1. Zamena u nizu", name: "Zamena u nizu", file: "splice", technique: ["Grouping consecutive runs", "In-place modification", "Shifting values"], title: "Višak se izbaci, a rep se pomeri", height: 250,
    time: "O(n²)", space: "O(1)",
    lead: "Kad se nađe grupa, njeni znakovi posle prvog se zamene ciframa. Niz se odmah skrati, a sve iza grupe se pomeri ulevo.",
    pro: "Posle svakog koraka je niz ceo i ispravan, bez zastarelih mesta", con: "Isti rep niza se pomera za svaku grupu iznova",
    why: [["Prednost", "Jedan indeks i gotova metoda <code>splice</code>."], ["Mana", "Kad je grupa mnogo, broj pomeranja raste sa kvadratom dužine."]],
    frames({ s }) {
      const f = [], items = s.map((c, id) => ({ id, c }));
      let start = 0, moved = 0, done = 0;
      const snap = (o) => f.push({ items: items.map((x) => ({ ...x })), start, moved, done, ...o });
      snap({ hl: ["let mut start = 0;"], say: `Niz ima ${signs(s.length)}, a ${code("start")} je na prvoj grupi. Radi se na samom nizu, i on će se usput skraćivati.` });
      let told = false, fresh = 1000;
      while (start < items.length) {
        const c = items[start].c; let run = 1;
        while (items[start + run]?.c === c) run++;
        if (run === 1) {
          snap({ from: start, to: start + 1, hl: ["let run = same.count();"], say: `${code(c)} je samo jedno. Broj se ne piše i ništa se ne pomera, samo se ide dalje.` });
          start++; done = start;
          continue;
        }
        snap({ from: start, to: start + run, hl: ["let run = same.count();"], say: `Od mesta ${start} stoji ${code(c)}, ${run} puta zaredom. Prvi znak ostaje, a umesto ${run === 2 ? "drugog" : `ostalih ${run - 1}`} dolazi broj.` });
        const digits = String(run), tail = items.length - start - run, shift = run - 1 !== digits.length;
        items.splice(start + 1, run - 1, ...[...digits].map((d) => ({ id: fresh++, c: d })));
        if (shift) moved += tail;
        const from = start; start += 1 + digits.length;
        snap({ from, to: start, wrote: true, hl: ["chars.splice(start..start + run - 1, digits.chars());"], say: `${digits.length === 1 ? "Upisana je cifra" : "Upisane su cifre"} ${[...digits].map(code).join(" i ")}. ${!tail ? "Iza ove grupe nema ničega, pa nema ni pomeranja." : !shift ? "Broj izbačenih i umetnutih je isti, pa rep ostaje gde jeste." : `Zato se ${tail === 1 ? "jedini preostali znak pomera" : `ceo rep, ${signs(tail)}, pomera`} ulevo${told ? ", i to ne prvi put" : ""}.`}` });
        if (tail && shift) told = true;
        done = start;
      }
      const out = items.map((x) => x.c).join("");
      snap({ end: true, answer: out, hl: ["chars.len() as i32"], say: `Niz je sada baš zapis, ${code(out)}, pa je odgovor njegova dužina, ${items.length}. Pomeranja: ${moved}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, inside = (i) => f.from != null && i >= f.from && i < f.to;
      const m = [label("a", 24, 28, "chars"), label("mv", W - 24, 28, `pomeranja: ${f.moved}`, { anchor: "end" }), ...f.items.map((x, i) => box("a" + x.id, i, n, 60, x.c, f.end ? "found" : inside(i) ? (f.wrote && i > f.from ? "found" : "active") : i < f.done ? "seen" : "idle"))];
      m.push(...index(n, 118));
      if (!f.end) m.push(mark.pointer("start", mid(Math.min(f.start, n - 1), n), 128, f.start >= f.items.length ? "kraj" : "start", { state: "active" }));
      m.push(center("c", 215, `dužina niza: ${f.items.length}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Najdirektniji put: nađi grupu, izbaci višak, umetni broj, pa nastavi iza njega. Niz je u svakom trenutku spoj gotovog zapisa i netaknutog ostatka.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: sve ispred ${code("start")} je gotov zapis, a sve od njega nadalje je nepromenjen deo ulaza. Umetnute cifre ostaju ispred ${code("start")}, pa se nikad ne čitaju kao ulaz. To je važno, jer i ulaz sme da ima cifre: iz dvanaest slova a nastane ${code("a12")}, i jedinica i dvojka ne smeju da se broje kao nove grupe.</p>`],
      ["Koliko se pomera", `
        <p>Kad se broj izbačenih i umetnutih znakova razlikuje, ceo rep mora da se pomeri. Najgore je kad ima mnogo kratkih grupa. Za 2.000 znakova u grupama od po tri, grupa je oko 667, a prosečan rep ima 1.000 znakova. To je oko 667.000 pomeranja za niz od 2.000 znakova.</p>
        <p>Grupa od dva znaka je izuzetak: jedan znak se izbaci, jedna cifra se umetne, i rep stoji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: do n grupa, a za svaku se pomera do n znakova. Pomeranje je kopiranje celog bloka memorije, pa je u praksi brže nego što zvuči; brojke su u poređenju. <b>Memorija, O(1)</b>: osim kratkog teksta sa brojem.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("splice", "splice")} zameni opseg drugim znakovima, i to različite dužine. Kad je zamena kraća, kao ovde, rep se pomeri jednom.</li>
        <li>${concept("take-while", "take_while")} stane na prvom drugačijem znaku, pa ${code("count()")} daje dužinu grupe. Na kraju niza stane sam, bez provere granice.</li>
        <li>Potpis mora da bude ${code("&mut Vec<char>")}: isečak ${code("&mut [char]")} ne ume da se skrati.</li></ul>`],
    ],
  };

  // ---------- 2. nov tekst ----------
  const newText = {
    id: "nov_tekst", tab: "2. Nov tekst", name: "Nov tekst, pa prepis", file: "new_text", technique: ["Auxiliary array", "Grouping consecutive runs"], title: "Sastavi sa strane, pa prepiši", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Niz se podeli na isečke sa <code>chunk_by</code>, za svaki se dopiše znak i broj u nov tekst, i tek se na kraju sve vrati u niz.",
    pro: "Čitanje i pisanje su razdvojeni, pa nema šta da se pregazi", con: "Nov tekst raste sa ulazom, a zadatak traži stalnu memoriju",
    why: [["Prednost", "Najkraći kod, i poslednja grupa nije poseban slučaj."], ["Mana", "Ne ispunjava uslov zadatka, a za svaki broj pravi još jedan mali tekst."]],
    frames({ s }) {
      const f = [], g = groups(s), out = packed(s);
      f.push({ made: 0, hl: ["let mut text = String::new();"], say: "Zapis se sastavlja u novom tekstu, koji je na početku prazan. Niz se za to vreme samo čita." });
      f.push({ made: 0, split: true, hl: ["for run in chars.chunk_by(|a, b| a == b) {"], say: `${code("chunk_by")} seče niz svuda gde se dva suseda razlikuju. ${plural(g.length, "Nastaje", "Nastaju", "Nastaje")} ${g.length} ${plural(g.length, "isečak", "isečka", "isečaka")}, i nijedan znak se ne kopira.` });
      let made = 0;
      g.forEach((r, k) => {
        made += r.out.length;
        f.push({ made, split: true, at: k, hl: r.len > 1 ? ["text.push(run[0]);", "text.push_str(&run.len().to_string());"] : ["text.push(run[0]);"], say: r.len > 1 ? `U isečku je ${many(r)}. Dopisuje se znak, pa broj ${r.len}${r.len > 9 ? `, kao ${String(r.len).length} odvojene cifre` : ""}.` : `U isečku je ${many(r)}, pa se broj ne dopisuje.` });
      });
      f.push({ made, copied: true, hl: ["for (slot, c) in chars.iter_mut().zip(text.chars()) {", "*slot = c;"], say: `Tekst je gotov i prepisuje se na početak niza. ${s.length > out.length ? "Stari znakovi iza njega ostaju, ali se više ne računaju." : "Zauzeo je ceo niz."}` });
      f.push({ made, copied: true, end: true, answer: out.join(""), hl: ["let mut len = 0;"], say: `Zapis je ${code(out.join(""))}, a vraća se broj prepisanih znakova, ${out.length}. Za to vreme je pored niza postojao i ceo tekst iste dužine.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, g = groups(s), out = packed(s), m = [label("a", 24, 28, "chars"), label("t", 24, 150, "text, nov u memoriji")];
      g.forEach((r, k) => { for (let i = r.at; i < r.at + r.len; i++) { const now = f.copied && i < out.length; m.push(box("a" + i, i, n, 40, now ? out[i] : s[i], now ? "found" : f.copied ? "ghost" : f.at === k ? "active" : f.at != null && k < f.at ? "seen" : f.split ? (k % 2 ? "compare" : "idle") : "idle")); } });
      m.push(...index(n, 98));
      const fresh = f.at == null ? out.length : f.made - g[f.at].out.length;
      out.slice(0, f.made).forEach((c, i) => m.push(box("t" + i, i, n, 162, c, f.end ? "dim" : i >= fresh ? "found" : "seen")));
      if (!f.made) m.push(mark.cell("none", X(0, n), 162, 90, 40, "prazan", { size: 14, state: "ghost" }));
      m.push(center("c", 260, f.end ? `vraća se ${out.length}` : f.at != null ? `run.len() = ${g[f.at].len}` : f.copied ? "text → chars" : f.split ? `isečaka: ${g.length}` : "čitanje odvojeno od pisanja"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Kad se piše na drugo mesto, ne mora da se misli šta je već pročitano. Ostaje samo podela na grupe, a nju daje ${concept("chunk-by", "chunk_by")}: vraća isečke polaznog niza u kojima su svi susedi jednaki.</p>`],
      ["Zašto je tačno", `
        <p>Isečci pokrivaju ceo niz, redom i bez preklapanja, i svaki je najduža moguća grupa. Za svaki se dopiše tačno ono što zadatak traži. Pošto zapis nikad nije duži od niza, na kraju ima mesta za svaki njegov znak.</p>`],
      ["Zašto ovo nije rad u mestu", `
        <p>Isečci iz ${code("chunk_by")} su pozajmljeni od niza, pa kompajler ne dozvoljava da se u isti niz piše dok traje petlja. To nije smetnja nego upozorenje: ono ne zna da je pisanje iza čitanja, i to mora da se dokaže. Sledeće rešenje to radi pomoću dva broja, bez pozajmica.</p>`],
      ["Kad je baš ovo pravi izbor", `
        <p>U stvarnom programu ulaz obično treba da ostane netaknut, a zapis ide u fajl ili u drugi niz. Tada je oblik sa ${code("chunk_by")} jednostavniji i nema mane koju ovde ima. Dovoljno je izostaviti poslednju petlju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: niz se pročita jednom, zapis jednom prepiše. <b>Memorija, O(n)</b>: nov tekst. Kad su svi susedni znakovi različiti, dug je koliko i niz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Jedan ${code("char")} u nizu zauzima 4 bajta, a u ${code("String")} obično slovo zauzima jedan. Tekst je zato četiri puta manji od niza.</li>
        <li>${concept("zip", "zip")} stane kad se potroši kraći, a to je ovde tekst. Zato ne treba provera dužine.</li>
        <li>${code("to_string()")} za svaki broj zauzme i oslobodi memoriju. ${code("write!(text, \"{}\", …)")} bi upisao cifre pravo u ${code("text")}, uz jedan ${code("use std::fmt::Write")}.</li></ul>`],
    ],
  };

  // ---------- 3. čitanje i pisanje ----------
  const inPlace = {
    id: "citanje_i_pisanje", tab: "3. Čitanje i pisanje", name: "Čitanje i pisanje", file: "read_write", best: true, technique: ["Grouping consecutive runs", "In-place modification", "Read and write pointers", "Two pointers"], title: "Pisanje ide iza čitanja, i nikad ga ne pretekne", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Jedan indeks čita celu grupu, a drugi za njim upisuje znak i cifre. Pošto zapis grupe nije duži od nje, piše se samo preko onoga što je već pročitano.",
    pro: "Jedan prolaz, bez ijednog dodatnog niza; radi i za isečak", con: "Zašto je bezbedno se ne vidi iz koda, nego mora da se dokaže",
    why: [["Zašto je izabrano", "Jedino od tri ima i O(n) vremena i O(1) memorije."], ["Ključ", "Grupa se pročita cela pre nego što se išta upiše."]],
    frames({ s }) {
      const f = [], n = s.length, now = [...s], g = groups(s);
      let write = 0, read = 0;
      const snap = (o) => f.push({ now: [...now], read, write, ...o });
      snap({ hl: ["let (mut read, mut write) = (0, 0);"], say: `Oba indeksa kreću od nule. ${code("read")} prolazi kroz ulaz, a ${code("write")} pamti dokle je zapis složen.` });
      let gapTold = false;
      g.forEach((r, k) => {
        read = r.at + r.len;
        snap({ from: r.at, to: read, note: `run = ${r.len}`, hl: ["let mut run = same.count();", "read += run;"], say: `${k ? "Sledeća grupa" : "Prva grupa"} je ${many(r)}. ${code("read")} je prešao preko cele grupe${k ? "" : ", a još ništa nije upisano. Znak je zapamćen sa strane, pa sme da se piše i preko njega"}.` });
        now[write] = r.c; const at = write; write++;
        snap({ wrote: [at], note: `run = ${r.len}`, hl: ["chars[write] = letter;"], say: at === r.at ? `Znak ${code(r.c)} se upisuje na mesto ${at}, gde je već i bio. ${r.len === 1 ? "Grupa ima jedan znak, pa broja nema." : `Slobodno je još ${r.len - 1} ${plural(r.len - 1, "mesto", "mesta", "mesta")} iste grupe.`}` : `Znak ${code(r.c)} ide na mesto ${at}. To mesto je davno pročitano.${r.len === 1 ? " Grupa ima jedan znak, pa broja nema." : ""}` });
        if (r.len > 1) {
          const d = String(r.len);
          for (let j = d.length - 1; j >= 0; j--) {
            now[write + j] = d[j];
            const first = j === d.length - 1;
            if (j === 0) { const w0 = write; write += d.length; snap({ wrote: [w0], note: `${r.len} → „${d}“`, hl: d.length > 1 ? ["*slot = char::from(b'0' + (run % 10) as u8);", "write += digits;"] : ["let digits = run.ilog10() as usize + 1;", "*slot = char::from(b'0' + (run % 10) as u8);"], say: `${d.length > 1 ? `Zatim ${code(d[0])} na mesto levo od nje. Broj je gotov, i ${code("write")} prelazi iza njega.` : `Broj ${r.len} ima jednu cifru, i ona ide na mesto ${w0}.`} ${read - write > 0 ? `Između ${code("write")} i ${code("read")} ${plural(read - write, "je", "su", "je")} ${read - write} ${plural(read - write, "pročitano mesto", "pročitana mesta", "pročitanih mesta")}${gapTold ? "" : ", i taj razmak se nikad ne smanjuje"}.` : `${code("write")} je stigao ${code("read")}, ali ga nije pretekao.`}` }); if (read > write) gapTold = true; } else snap({ wrote: [write + j], note: `${r.len} → „${d}“`, hl: ["let digits = run.ilog10() as usize + 1;", "for slot in chars[write..write + digits].iter_mut().rev() {"], say: `Broj ${r.len} ima ${d.length} cifre, pa mu trebaju ${d.length} mesta. ${first ? `Deljenjem sa 10 se prvo dobija poslednja cifra, ${code(d[j])}, i zato se mesta pune otpozadi.` : ""}` });
          }
        }
      });
      const out = now.slice(0, write).join("");
      snap({ end: true, answer: out, note: `vraća se ${write}`, hl: ["write as i32"], say: `Ulaz je pročitan. Važi samo ono ispred ${code("write")}: ${code(out)}, i vraća se ${write}.${n > write ? ` ${n - write === 1 ? "Na poslednjem mestu je ostao stari znak" : `Na poslednjih ${n - write} mesta su ostali stari znakovi`}, i to je dozvoljeno.` : ""}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, last = (i) => mid(Math.min(i, n - 1), n) + (i >= n ? 14 : 0);
      const look = (i) => (f.wrote?.includes(i) ? "found" : f.end ? (i < f.write ? "found" : "ghost") : f.from != null && i >= f.from && i < f.to ? "active" : i < f.write ? "seen" : i < f.read ? "ghost" : "idle");
      const m = [mark.pointer("write", last(f.write), 74, "write", { down: true, state: "found" }), ...f.now.map((c, i) => box("a" + i, i, n, 80, c, look(i))), ...index(n, 138), mark.pointer("read", last(f.read), 146, "read", { state: "active" })];
      m.push(center("c", 220, f.note ?? "čitanje i pisanje od istog mesta"), label("k", W / 2, 262, f.end ? "isprekidano: ostatak starog ulaza" : "isprekidano: pročitano, sme da se prepiše", { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("citanje-i-pisanje", "čitanje i pisanje")}, kao u zadatku ${problem("0026", "remove_duplicates", "citanje_i_pisanje", "Remove Duplicates")}. Razlika je što se tamo za svaki pročitan član upiše najviše jedan, a ovde se za celu grupu upiše znak i još nekoliko cifara. Zato „pisanje ne pretiče čitanje“ ovde nije očigledno.</p>`],
      ["Dokaz da pisanje ne pretekne čitanje", `
        <p>Neka grupa ima L znakova. Njen zapis ima:</p>
        <table><thead><tr><th>L</th><th>zapis</th><th>mesta</th><th>ostaje slobodno</th></tr></thead><tbody>
        <tr><td>1</td><td>znak</td><td>1</td><td>0</td></tr>
        <tr><td>2</td><td>znak i jedna cifra</td><td>2</td><td>0</td></tr>
        <tr><td>3 do 9</td><td>znak i jedna cifra</td><td>2</td><td>1 do 7</td></tr>
        <tr><td>10 do 99</td><td>znak i dve cifre</td><td>3</td><td>7 do 96</td></tr>
        <tr><td>100 do 999</td><td>znak i tri cifre</td><td>4</td><td>96 do 995</td></tr>
        <tr><td>1.000 do 2.000</td><td>znak i četiri cifre</td><td>5</td><td>995 do 1.995</td></tr></tbody></table>
        <p>Uopšte, broj sa d cifara je bar 10<sup>d − 1</sup>, a to za L od 2 naviše nikad nije manje od d + 1. Dakle, <b>zapis grupe staje u njenih L mesta</b>.</p>
        <p>Ostatak je indukcija. Pre grupe je ${code("write")} najviše na njenom početku. Kad se grupa pročita, ${code("read")} poraste za L, a ${code("write")} zatim za najviše L. Zato ni posle nje nije ispred. Svaki upis je na mestu levo od ${code("read")}, dakle na već pročitanom.</p>`],
      ["Zašto se prvo pročita cela grupa", `
        <p>Znak bi mogao da se upiše čim grupa počne, a broj kad se završi. Ali cifre ne smeju pre kraja grupe, jer se dužina ne zna. Kad se cela grupa pročita prva, dokaz ima samo jedan korak po grupi. Znak se pamti u ${code("letter")}, pa ne mora da se traži u nizu koji se menja.</p>`],
      ["Gde bi puklo", `
        <p>Kad bi se pisala i jedinica, grupa od jednog znaka bi tražila dva mesta. Za ${code("abc")} bi posle prvog slova na mesto 1 došla cifra ${code("1")}, i slovo b bi bilo izgubljeno pre čitanja. Rezultat ne bi bio samo predugačak, nego pogrešan.</p>`],
      ["Cifre broja", `
        <p>Ostatak pri deljenju sa 10 daje poslednju cifru, pa se cifre dobijaju zdesna. ${code("ilog10")} unapred kaže koliko ih je: za 9 vraća 0, za 10 vraća 1, i na to se doda jedan. Onda se tačno toliko mesta popuni unazad. Drugi način je upisati ih naopako, pa taj deo obrnuti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svako mesto se čita najviše dvaput kao deo svoje grupe, i jednom kad zaustavi prethodnu. Upisa nema više od n. <b>Memorija, O(1)</b>: nekoliko brojeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("take-while", "take_while")} stane na prvom drugačijem znaku, a na kraju niza sam od sebe, pa ni poslednja grupa nije poseban slučaj.</li>
        <li>${code("b'0' + (run % 10) as u8")} je bajt cifre, a ${concept("char-from", "char::from")} od njega pravi znak.</li>
        <li>Funkciji bi bio dovoljan i ${code("&mut [char]")}, jer dužinu niza ne menja. Potpis sa ${code("Vec")} propisuje LeetCode.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 443, title: "String Compression", difficulty: "Srednje", url: "https://leetcode.com/problems/string-compression/",
    meta: {
      date: "2026-12-30",
      card: "grupisanje",
      summary: "Zameni svaku grupu istih susednih znakova znakom i dužinom, u istom nizu.",
      topics: ["Strings"],
      techniques: ["Auxiliary array", "Grouping consecutive runs", "In-place modification", "Read and write pointers", "Shifting values", "Two pointers"],
      structures: ["String", "Vec"],
      rust: ["char::from", "chunk_by", "rev", "splice", "take_while", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "znakovi", size: 24 }],
      presets: [
        { label: "Jedan, tri i deset istih", values: { s: "aaabccccccccccdd" } },
        { label: "LeetCode 1", values: { s: "aabbccc" } },
        { label: "LeetCode 2: jedan znak", values: { s: "a" } },
        { label: "LeetCode 3: dvanaest istih", values: { s: "abbbbbbbbbbbb" } },
        { label: "Bez ponavljanja", values: { s: "abcab" } },
        { label: "Isto slovo u dve grupe", values: { s: "aabaaa" } },
        { label: "Cifre u ulazu", values: { s: "a11122" } },
      ],
      parse(q) {
        const s = [...q.s.replace(/[\s,"'[\]]/g, "")];
        if (!s.length || s.length > MAX) throw new Error(`znakovi: za prikaz treba od 1 do ${MAX}, bez razmaka.`);
        if (s.some((c) => !/^[!-~]$/.test(c))) throw new Error("znakovi: dozvoljena su slova engleske abecede, cifre i simboli.");
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX), stay = rnd(), s = [];
        while (s.length < n) s.push(s.length && rnd() < stay ? s.at(-1) : "abZ17#"[Math.floor(rnd() * 6)]);
        return { s };
      },
      /** Nezavisno od scena: grupe nalazi regularni izraz. */
      valid: ({ s }, answer) => answer === s.join("").replace(/(.)\1*/g, (g) => g[0] + (g.length > 1 ? g.length : "")),
    },
    scenes: [task, splice, newText, inPlace],
    compare: {
      nLabel: "dužina niza", race: [10, 100, 500, 2000],
      layouts: [["distinct", "bez ponavljanja"], ["short", "grupe od 1 do 4"], ["long", "grupe od 10 do 40"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, a pravljenje i oslobađanje ulaza se ne mere. Najveća veličina, 2.000, je i granica iz zadatka.",
      verdictTitle: "Izabrano: čitanje i pisanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { splice: "zamena u nizu", new_text: "nov tekst" }, kinds = { distinct: "bez ponavljanja", short: "grupe od 1 do 4", long: "grupe od 10 do 40" };
        const [d, s, l] = Object.keys(kinds).map((k) => at(k, 2000));
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((r) => Object.keys(names).filter((q) => r[q] < r.read_write * 0.97).map((q) => `${names[q]}, ${kinds[k]}, n = ${num(r.n)}: ${t(r[q])} prema ${t(r.read_write)}`)));
        return `<p>Jedino rešenje koje ima i O(n) vremena i O(1) dodatne memorije. Za 2.000 znakova u kratkim grupama mu treba ${t(s.read_write)}.</p>
        <ul><li><b>Zašto ne zamena u nizu:</b> vreme raste sa kvadratom kad je grupa mnogo. Za 2.000 znakova je ${x(s.splice, s.read_write)} puta sporija na kratkim grupama i ${x(l.splice, l.read_write)} puta na dugim. Kad ponavljanja nema, ništa se ne pomera, i vremena su ${t(d.splice)} prema ${t(d.read_write)}.</li>
        <li><b>Zašto ne nov tekst:</b> ne poštuje uslov o stalnoj memoriji. Za 2.000 znakova je odnos ${x(d.new_text, d.read_write)} bez ponavljanja, ${x(s.new_text, s.read_write)} na kratkim i ${x(l.new_text, l.read_write)} na dugim grupama.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih"}.</li></ul>`;
      },
      article: [
        ["Gde se piše, i šta se time rizikuje", `
          <table><thead><tr><th>rešenje</th><th>piše se</th><th>zašto se ulaz ne izgubi</th><th>cena</th></tr></thead><tbody>
          <tr><td>zamena u nizu</td><td>u niz, odmah</td><td>ostatak se pomeri, a ne prepiše</td><td>pomeranje repa za svaku grupu</td></tr>
          <tr><td>nov tekst</td><td>sa strane</td><td>ulaz se do kraja ne dira</td><td>memorija koja raste sa n</td></tr>
          <tr><td>čitanje i pisanje</td><td>u niz, iza čitanja</td><td>zapis grupe nije duži od nje</td><td>jedan dokaz</td></tr></tbody></table>`],
        ["Kad zapis uopšte skraćuje", `
          <p>Grupa od jednog i od dva znaka ne štedi ništa. Štednja počinje od tri. Zato je ovaj zapis dobar za podatke koji dugo miruju: jednobojne površine na slici, stanje uređaja iz sekunde u sekundu, dnevnik u kom se ista poruka ponovi sto puta. Za običan tekst je skoro beskoristan.</p>`],
        ["Kad zapis treba i da se vrati", `
          <p>Zadatak traži samo sažimanje. U programu obično treba i suprotan smer, a ovde on nije jednoznačan čim ulaz sme da ima cifre. Tada se vrednost i broj drže odvojeno, kao parovi ${code("(char, u32)")}, ili se dužina piše ispred, sa znakom koji je odvaja. Isti problem rešava ${problem("0271", "encode_decode_strings", "", "Encode and Decode Strings")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brojač umesto granica grupe.</b> Pamti se poslednji znak i koliko ga je bilo, a zapis se dopiše kad stigne drugačiji. Ista ideja, ali poslednju grupu mora da zatvori poseban kod posle petlje. Potreban je kad znakovi stižu jedan po jedan.</li>
          <li><b>Upis broja preko ${code("to_string")}.</b> Isti prolaz u mestu, samo se cifre dobiju iz malog teksta. Kraće je, a svaki broj zauzme i oslobodi memoriju.</li>
          <li><b>Izbacivanje jednog po jednog znaka</b> sa ${code("remove")}. Kao zamena u nizu, samo se rep pomera za svaki suvišan znak, a ne za svaku grupu.</li></ul>`],
      ],
    },
  });
})();
