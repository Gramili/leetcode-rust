// Reserve String capacity: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const CW = 22, X0 = 28, MAX = 32;
  const total = (words) => words.reduce((s, w) => s + w.length + 1, 0);
  const lineOf = (words) => words.map((w) => `${w},`).join("");
  const bytes = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "bajt" : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? "bajta" : "bajtova"}`;

  /** Memorija kao niz bajtova: napisani deo, pa prazan do kapaciteta. */
  const buffer = (key, y, text, cap, { state = "idle", fresh = 0, copied = 0 } = {}) => Array.from({ length: cap }, (_, i) => mark.cell(`${key}${i}`, X0 + i * CW, y, CW - 1, 34, text[i] ?? "", { size: 13, state: state === "ghost" ? "ghost" : i >= text.length ? "ghost" : i < copied ? "compare" : i >= text.length - fresh ? "active" : state }));
  /** Reči na vrhu, sa istaknutom tekućom. */
  const header = (words, at) => {
    let x = X0;
    return words.map((w, i) => { const wide = w.length * 10 + 22, m = mark.cell(`w${i}`, x, 34, wide, 32, w, { size: 14, state: i === at ? "active" : i < at ? "seen" : "idle" }); x += wide + 10; return m; });
  };
  const counters = (pairs) => pairs.map(([t, v], i) => mark.text(`n${i}`, X0 + i * 320, 300, `${t}: ${v}`, { size: 15, cls: "strong" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Od reči jedan red", height: 320,
    lead: "Reči treba sastaviti u jedan red, svaku sa zarezom iza. Posao je samo prepisivanje slova. Pitanje je koliko puta se isto slovo prepiše.",
    article: [
      ["Šta se tačno traži", `
        <p>Od <code>zora, reka, most</code> treba <code>zora,reka,most,</code>. Zarez stoji i iza poslednje reči, jer tako svaka reč ima isti oblik, pa se red lako dopunjava.</p>`],
      ["Najmanji mogući posao", `
        <p>Svako slovo mora da se prepiše jednom, iz reči u red. Manje od toga ne može. Sve preko toga je cena nečeg drugog: pomeranja već napisanog teksta na novo mesto. Tri rešenja pišu ista slova, a razlikuju se samo po tome koliko puta sele ono što je već napisano.</p>`],
      ["Zašto se tekst uopšte seli", `
        <p>Tekst u memoriji stoji u jednom komadu. Iza njega može već da bude nešto tuđe, pa ga nije uvek moguće samo produžiti. Kad nema mesta, traži se veći komad, staro se prepiše, i prethodni komad se vrati.</p>`],
    ],
    frames(input) {
      const { words } = input, f = [], all = total(words);
      f.push({ at: -1, text: "", say: `Reči ima ${code(words.length)}. Svaka već stoji negde u memoriji, na svom mestu.` });
      words.forEach((w, i) => f.push({ at: i, text: lineOf(words.slice(0, i + 1)), fresh: w.length + 1, say: `${code(w)} i zarez: ${bytes(w.length + 1)}. Red sada ima ${code(total(words.slice(0, i + 1)))}.` }));
      f.push({ at: words.length, text: lineOf(words), sum: true, say: `Ukupno ${code(bytes(all))}. Toliko mora da se napiše, i to je najmanji mogući posao.` });
      f.push({ at: words.length, text: lineOf(words), sum: true, ask: true, say: `Red raste, a na početku niko nije rekao koliki će biti. Koliko mesta tražiti, i šta kad ponestane?` });
      f.push({ at: words.length, text: lineOf(words), sum: true, ask: true, done: true, answer: lineOf(words), say: `Odgovor je skriven u ulazu: dužine reči se znaju pre prvog upisa.` });
      return f;
    },
    draw(f, input) {
      const { words } = input, m = [label("a", X0, 24, "reči"), ...header(words, f.at), label("b", X0, 118, "red"), ...buffer("b", 130, f.text, Math.max(f.text.length, 1), { fresh: f.fresh ?? 0, state: f.done ? "found" : "idle" })];
      if (f.sum) m.push(mark.text("s", X0, 206, `${words.map((w) => `${w.length}+1`).join(" + ")} = ${total(words)}`, { size: 16, cls: f.done ? "strong" : "" }));
      if (f.ask) m.push(...box("q", { x: X0, y: 232, w: 300, h: 56 }, f.done ? `String::with_capacity(${total(words)})` : "String::new()", { lines: [f.done ? "dovoljno od početka" : "za početak 0 bajtova"], size: 14, state: f.done ? "found" : "compare" }));
      return m;
    },
  };

  // ---------- 1. format ----------
  const format = {
    id: "format", tab: "1. Nov tekst", name: "format! u petlji", file: "with_format", title: "Za svaku reč ceo red iz početka", height: 320,
    time: "O(n²)", space: "O(n)",
    lead: "<code>line = format!(\"{line}{word},\")</code> izgleda kao dopisivanje. U stvari pravi potpuno nov tekst, sa svim starim slovima, i baca prethodni.",
    pro: "Čita se kao rečenica; za jedan jedini red je sasvim u redu", con: "Svako slovo se prepisuje u svakom sledećem krugu, pa vreme raste sa kvadratom",
    article: [
      ["Gde se krije kvadrat", `
        <p>U krugu broj i prepisuje se sve što je napisano u prethodnih i − 1. Za n reči dužine d to je oko d·n²/2 prepisanih slova. Za deset hiljada reči od 8 slova to je preko 400 miliona, da bi se dobio red od devedeset hiljada.</p>`],
      ["Zašto + nije isto", `
        <p>Često se čuje da je „sabiranje tekstova“ u petlji sporo. U Rustu <code>line = line + word</code> <b>nije</b> ova greška: <code>+</code> uzme levi <code>String</code> u vlasništvo i dopiše na njegov kraj, isto kao <code>push_str</code>. Nov tekst prave <code>format!</code> i <code>line.clone() + word</code>.</p>
        <p>U jezicima gde se tekst ne može menjati, i običan <code>+</code> pravi nov. Otuda savet, koji se onda prepisuje i tamo gde ne važi.</p>`],
      ["Zašto se lako previdi", `
        <p>Na deset reči je kašnjenje hiljaditi deo milisekunde. Na deset hiljada je desetina milisekundi. Test je skoro uvek prvi slučaj, a rad drugi.</p>`],
      ["Popravka bez razmišljanja", `
        <p><code>use std::fmt::Write;</code> pa <code>write!(line, "{word},")</code>. Isti zapis kao kod <code>format!</code>, ali piše na kraj postojećeg teksta.</p>`],
    ],
    frames(input) {
      const { words } = input, f = [];
      let old = "", moved = 0;
      f.push({ at: -1, text: "", moved: 0, made: 0, hl: ["let mut line = String::new();"], say: `Red je prazan i nema svoju memoriju.` });
      words.forEach((w, i) => {
        const now = `${old}${w},`;
        moved += old.length;
        f.push({ at: i, old, text: now, copied: old.length, moved, made: i + 1, hl: ['line = format!("{line}{word},");'], say: i ? `Pravi se nov tekst od ${code(now.length)}. Pre reči ${code(w)} u njega se prepisuje i svih ${code(old.length)} starih, pa se stari baca.` : `Prvi krug: nema šta da se prepiše, piše se samo ${code(`${w},`)}.` });
        old = now;
      });
      f.push({ at: words.length, text: old, moved, made: words.length, done: true, answer: old, hl: ["pub fn line(words: &[&str]) -> String {"], say: `Red ima ${code(bytes(old.length))}, a ponovo prepisanih je ${code(moved)}. Napravljeno je tekstova: ${code(words.length)}, a treba jedan.` });
      return f;
    },
    draw(f, input) {
      const m = [label("a", X0, 24, "reči"), ...header(input.words, f.at)];
      if (f.old != null) m.push(label("o", X0, 106, "stari tekst, baca se"), ...buffer("o", 116, f.old, Math.max(1, f.old.length), { state: "ghost" }));
      m.push(label("b", X0, 190, "novi tekst"), ...buffer("b", 200, f.text, Math.max(1, f.text.length), { copied: f.copied ?? 0, fresh: f.copied == null ? 0 : f.text.length - f.copied, state: f.done ? "found" : "idle" }), ...counters([["ponovo prepisano", f.moved], ["napravljeno tekstova", f.made]]));
      return m;
    },
  };

  // ---------- 2. push ----------
  const push = {
    id: "dopisivanje", tab: "2. Dopisivanje", name: "push_str bez rezervacije", file: "with_push", title: "Jedan tekst koji po potrebi pređe u veći prostor", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Piše se na kraj istog teksta. Kad mesta ponestane, <code>String</code> sam traži bar dvostruko više, pa seljenja ima malo.",
    pro: "Nema računanja unapred; radi i kad se ne zna koliko će reči stići", con: "Nekoliko seljenja na početku, a na kraju i do polovine zauzetog prostora stoji prazno",
    article: [
      ["Dužina i kapacitet", `
        <p><code>String</code> pamti tri broja: gde je tekst, koliko je dugačak (<code>len</code>) i koliko ima mesta (<code>capacity</code>). Dok je <code>len</code> manji, upis je običan prepis. Tek kad reč ne stane, traži se veći prostor.</p>`],
      ["Zašto dvostruko", `
        <p>Da se prostor svaki put poveća taman koliko treba, selilo bi se pri svakom upisu, i opet bismo dobili kvadrat. Sa udvostručavanjem je svako seljenje bar dvostruko veće od prethodnog, pa sva ranija zajedno ne dostižu poslednje udvostručeno. Zbir svih prepisa je zato manji od dvostruke konačne dužine, i vreme je O(n).</p>`],
      ["Tačno pravilo", `
        <p>Novi kapacitet je najveći od tri broja: dvostruki stari, koliko treba, i 8. Test <code>growth_rule</code> to proverava na 300 upisa različitih dužina. Pravilo nije obećano u dokumentaciji, pa na njega ne treba oslanjati program; obećano je samo da je upis u proseku O(1).</p>`],
      ["Seljenje nekad nije prepis", `
        <p>Memorija se povećava pozivom <code>realloc</code>. Ako je iza teksta slobodno, on ga samo produži, i ništa se ne prepisuje. Kod velikih tekstova sistem može i da premesti stranice memorije bez diranja sadržaja. Zato brojač na slici kaže „najviše“, i zato su seljenja velikih tekstova u merenju jeftina.</p>`],
    ],
    frames(input) {
      const { words } = input, f = [];
      let text = "", cap = 0, moved = 0, jumps = 0;
      f.push({ at: -1, text, cap, moved, jumps, hl: ["let mut line = String::new();"], say: `Prazan tekst ima kapacitet ${code(0)}. Memorija se traži tek pri prvom upisu.` });
      words.forEach((w, i) => {
        for (const piece of [w, ","]) {
          const need = text.length + piece.length, comma = piece === ",";
          if (need > cap) {
            const old = text, next = Math.max(need, cap * 2, 8);
            moved += old.length; jumps++; 
            f.push({ at: i, old, oldCap: cap, text, cap: next, copied: old.length, moved, jumps, hl: [comma ? "line.push(',');" : "line.push_str(word);"], say: cap ? `Za ${comma ? "zarez" : code(w)} treba ukupno ${code(need)}, a ima mesta za ${code(cap)}. Traži se dvostruko, ${code(next)}, i staro se seli: najviše ${code(bytes(old.length))}.` : `Prvi upis traži prostor. Najmanje što ${code("String")} uzme je ${code(8)}.` });
            cap = next;
          }
          text += piece;
          if (comma || text.length === cap) f.push({ at: i, text, cap, moved, jumps, fresh: comma && f.at(-1).text === text.slice(0, -1) && !f.at(-1).old ? 1 : comma ? w.length + 1 : w.length, hl: [comma ? "line.push(',');" : "line.push_str(word);"], say: comma ? `${code(`${w},`)} stoji na kraju. Zauzeto ${code(text.length)} od ${code(cap)}${text.length === cap ? ", pa je prostor pun" : ""}.` : `${code(w)} je popunio prostor do kraja, a fali još zarez.` });
        }
      });
      f.push({ at: words.length, text, cap, moved, jumps, done: true, answer: text, hl: ["pub fn line(words: &[&str]) -> String {"], say: `Gotovo: prostor je tražen ${code(jumps)} puta, a ponovo prepisano najviše ${code(bytes(moved))}. Prazno ostaje ${code(cap - text.length)} od ${code(cap)}.` });
      return f;
    },
    draw(f, input) {
      const m = [label("a", X0, 24, "reči"), ...header(input.words, f.at)];
      if (f.old != null && f.oldCap) m.push(label("o", X0, 106, `stari prostor, ${f.oldCap}`), ...buffer("o", 116, f.old, f.oldCap, { state: "ghost" }));
      if (f.cap) m.push(label("b", X0, 190, `len ${f.text.length}, capacity ${f.cap}`), ...buffer("b", 200, f.text, f.cap, { copied: f.copied ?? 0, fresh: f.fresh ?? 0, state: f.done ? "found" : "idle" }));
      else m.push(label("b", X0, 190, "len 0, capacity 0"), mark.text("e", X0, 222, "još nema memorije", { size: 15 }));
      m.push(...counters([["ponovo prepisano, najviše", f.moved], ["traženja prostora", f.jumps]]));
      return m;
    },
  };

  // ---------- 3. rezervacija ----------
  const reserve = {
    id: "rezervacija", tab: "3. Rezervacija", name: "with_capacity", file: "with_reserve", title: "Prvo saberi dužine, pa traži mesto jednom", height: 320,
    time: "O(n)", space: "O(n)", best: true,
    lead: "Dužine reči su poznate, pa je poznata i dužina reda. Prostor se traži jednom, tačno koliki treba.",
    pro: "Jedno traženje prostora i nijedno seljenje; na kraju ništa ne stoji prazno", con: "Reči se obilaze dvaput; kad ih je mnogo, to košta više nego retka seljenja",
    article: [
      ["Ideja", `
        <p>Program često zna koliko će izlaz biti dugačak, samo mu niko ne kaže da to iskoristi. Jedan prolaz kroz dužine, i <code>String</code> od početka ima dovoljno mesta. Petlja ispod je potpuno ista kao u prethodnom rešenju.</p>`],
      ["Šta ako se pogreši u računu", `
        <p>Ništa loše. Kapacitet je savet, a ne granica. Ako je premali, <code>String</code> će se proširiti kao i inače. Ako je prevelik, višak stoji prazan. Zato ne mora da bude tačno: i gruba procena, kao „oko 20 po redu“, ukloni većinu seljenja.</p>`],
      ["Bajtovi, a ne slova", `
        <p><code>len()</code> broji bajtove. <code>"šuma".len()</code> je 5, jer <code>š</code> zauzima dva. Za kapacitet je to baš ono što treba. <code>chars().count()</code> bi dao premalo.</p>`],
      ["Kako to radi biblioteka", `
        <p><code>words.join(",")</code> i <code>words.concat()</code> rade isto ovo: prvo saberu dužine, pa jednom zauzmu prostor. Zato za običan spisak uzmi njih. Ovde nisu glavno rešenje samo zato što <code>join</code> ne stavlja poslednji zarez, i zato što se u njima ne vidi šta se dešava.</p>`],
      ["Zamke", `
        <ul><li><b>Prevelika rezervacija iz tuđeg broja.</b> Ako dužina stiže sa mreže, <code>with_capacity(n)</code> sa ogromnim n može da obori program. Ograniči je.</li>
        <li><b><code>reserve</code> u petlji, po jednu reč.</b> To je u redu, jer i on udvostručuje. Ali <code>reserve_exact</code> u petlji ne udvostručuje, i vraća kvadrat.</li></ul>`],
    ],
    frames(input) {
      const { words } = input, f = [], cap = total(words);
      f.push({ at: -1, text: "", cap: 0, hl: ["pub fn line(words: &[&str]) -> String {"], say: `Pre nego što se išta napiše, treba saznati koliko će red biti dugačak.` });
      f.push({ at: words.length, text: "", cap: 0, sum: true, hl: ["let bytes = words.iter().map(|word| word.len() + 1).sum();"], say: `Saberu se dužine, i po jedan zarez: ${code(cap)}. Slova se ne gledaju, jer svaka reč već zna svoju dužinu.` });
      f.push({ at: -1, text: "", cap, sum: true, hl: ["let mut line = String::with_capacity(bytes);"], say: `Prostor za ${code(bytes(cap))} traži se odjednom. To je jedino traženje.` });
      let text = "";
      words.forEach((w, i) => { text += `${w},`; f.push({ at: i, text, cap, fresh: w.length + 1, sum: true, hl: ["line.push_str(word);"], say: i ? `${code(`${w},`)} ide na kraj. Zauzeto ${code(text.length)} od ${code(cap)}.` : `${code(`${w},`)} ide na početak. Mesto već postoji, pa je ovo samo prepis.` }); });
      f.push({ at: words.length, text, cap, sum: true, done: true, answer: text, hl: ["let mut line = String::with_capacity(bytes);"], say: `Dužina i kapacitet su isti, ${code(cap)}. Ponovo prepisano: ${code(0)}. Prazno: ${code(0)}.` });
      return f;
    },
    draw(f, input) {
      const { words } = input, m = [label("a", X0, 24, "reči"), ...header(words, f.at)];
      if (f.sum) m.push(mark.text("s", X0, 118, `${words.map((w) => `${w.length}+1`).join(" + ")} = ${total(words)}`, { size: 16 }));
      m.push(label("b", X0, 190, `len ${f.text.length}, capacity ${f.cap}`));
      if (f.cap) m.push(...buffer("b", 200, f.text, f.cap, { fresh: f.fresh ?? 0, state: f.done ? "found" : "idle" }));
      else m.push(mark.text("e", X0, 222, "još nema memorije", { size: 15 }));
      m.push(...counters([["ponovo prepisano", 0], ["traženja prostora", f.cap ? 1 : 0]]));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj reči", layouts: [["kratke", "reči od 8 bajtova"], ["duge", "reči od 64 bajta"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Nanosekunde važe za ovaj računar; bitni su odnosi. <code>format!</code> nije meren za 100.000 reči, jer bi trajao predugo.",
    verdictTitle: "Izabrano: rezervacija unapred",
    verdict(bench, num) {
      const a = at(bench.kratke, 10), b = at(bench.kratke, 100), c = at(bench.kratke, 10000), d = at(bench.kratke, 100000), r = (x) => num(Math.round(x * 10) / 10);
      return `<p>Najveći dobitak je napuštanje <code>format!</code>: za 10.000 kratkih reči ${num(Math.round(c.with_format / 1e6))} ms prema ${num(Math.round(c.with_reserve / 1000))} µs, oko <b>${num(Math.round(c.with_format / c.with_reserve / 100) * 100)} puta</b>. Rezervacija je korak posle toga, i najviše znači kod kratkih redova.</p>
        <ul><li><b>Gde dobija:</b> za 10 reči ${num(Math.round(a.with_reserve))} ns prema ${num(Math.round(a.with_push))} ns bez rezervacije, ${r(a.with_push / a.with_reserve)} puta. Za 100 reči ${r(b.with_push / b.with_reserve)} puta. A takvih kratkih redova u programu obično ima mnogo.</li>
        <li><b>Gde izabrano gubi:</b> za 10.000 i 100.000 kratkih reči dopisivanje bez rezervacije je <b>brže</b>, ${num(Math.round(d.with_push / 1000))} prema ${num(Math.round(d.with_reserve / 1000))} µs za sto hiljada. Seljenja su tada retka i jeftina, a prolaz kroz sve dužine nije besplatan.</li>
        <li><b>Memorija:</b> rezervacija uzme tačno koliko treba, a dopisivanje na kraju drži i do dvostruko. To važi i tamo gde je sporija.</li></ul>`;
    },
    article: [
      ["Biblioteka prema ručnom", `
        <p>Merenje sadrži i <code>words.join(",")</code>, mada nije posebno rešenje: daje isti red, samo bez poslednjeg zareza. Na 100 kratkih reči traje oko 450 ns, prema oko 400 za ručnu rezervaciju, a na 100.000 oko 420 µs. Dakle, skoro isto. <b>Ako ti zarez na kraju ne treba, piši <code>join</code>.</b></p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>format!</th><th>dopisivanje</th><th>rezervacija</th></tr></thead><tbody>
        <tr><td>broj reči nije poznat</td><td>radi</td><td>radi</td><td>gruba procena, ili bez nje</td></tr>
        <tr><td>brojevi umesto reči</td><td>radi</td><td><code>write!(line, "{x},")</code></td><td>isto, uz procenu dužine</td></tr>
        <tr><td>mnogo redova zaredom</td><td>sve iz početka</td><td>isti <code>String</code>, uz <code>clear()</code></td><td>isti <code>String</code>, uz <code>clear()</code></td></tr>
        <tr><td>red ide pravo u fajl</td><td>pravi se uzalud</td><td><code>write!</code> u <code>BufWriter</code></td><td>nije potreban ni <code>String</code></td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>Linija za <code>format!</code> se odvaja: deset puta više reči, a vreme i preko sto puta duže. Ostale su uporedne i skoro se poklapaju od hiljadu reči naviše. Zato pravilo „uvek rezerviši“ ne stoji kao pravilo o brzini velikih tekstova. Stoji za mnogo malih.</p>
        <p>Zašto drugi prolaz košta: dužina svake reči stoji u zaglavlju te reči, pa se ceo niz zaglavlja čita dvaput. Koliko bi se uštedelo na drugom računaru, sa drugačijom memorijom, nije mereno.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Lanac <code>map(…).collect::&lt;String&gt;()</code> sa <code>format!</code> unutra.</b> Nije kvadratan, ali pravi po jedan mali tekst za svaku reč. Bolje je <code>flat_map(|w| [w, ","])</code> pa <code>collect</code>.</li>
        <li><b><code>line = line + word + ","</code>.</b> Isto što i dopisivanje, samo drugačije napisano.</li>
        <li><b>Niz komada, <code>Vec&lt;String&gt;</code>, pa spajanje na kraju.</b> Savet iz drugih jezika. Ovde dodaje posao, jer <code>String</code> već raste kako treba.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const three = {
    label: "Tri broja: gde, koliko, i koliko ima mesta", height: 220,
    frames: () => [
      { t: "", cap: 0, say: "<code>String::new()</code>. Na stack-u tri broja, a u memoriji još ništa." },
      { t: "reka", cap: 8, say: "<code>push_str(\"reka\")</code>. Dobio je mesto za 8, a koristi 4. Razlika je prostor za sledeći upis." },
      { t: "reka,more", cap: 16, say: "Devet ne staje u osam, pa je prešao u prostor od 16. Adresa je možda drugačija; zato niko ne sme da drži pogled na tekst dok se u njega piše." },
      { t: "", cap: 16, say: "<code>clear()</code> vraća dužinu na 0, a <b>prostor ostaje</b>. Isti <code>String</code> za sledeći red ne traži ništa novo." },
      { t: "", cap: 0, shrink: true, say: "<code>shrink_to_fit()</code> vraća nepotreban prostor. Ima smisla samo ako će tekst dugo stajati." },
    ],
    draw(f) {
      const m = [label("s", 20, 26, "stack"), label("h", 250, 26, "heap")];
      [["ptr", f.cap ? "→" : "nigde"], ["len", f.t.length], ["capacity", f.cap]].forEach(([n, v], i) => m.push(mark.text(`n${i}`, 20, 64 + i * 46, n, { size: 14 }), mark.cell(`v${i}`, 100, 42 + i * 46, 80, 34, v, { size: 15, state: i === 2 ? "active" : "idle" })));
      for (let i = 0; i < f.cap; i++) m.push(mark.cell(`c${i}`, 250 + i * 30, 42, 28, 34, f.t[i] ?? "", { size: 14, state: i < f.t.length ? "found" : "ghost" }));
      if (f.cap) m.push(mark.link("p", 183, 59, 246, 59, { arrow: true, state: "active" }));
      else m.push(mark.text("e", 250, 64, f.shrink ? "prostor je vraćen" : "ništa nije zauzeto", { size: 14 }));
      return m;
    },
  };
  const CAPS = [8, 16, 32, 64, 128];
  const doubling = {
    label: "Zašto udvostručavanje daje O(n)", height: 260,
    frames: () => CAPS.map((c, i) => {
      const moved = CAPS.slice(0, i).reduce((s, x) => s + x, 0);
      return { i, moved, say: i ? `Puno je ${c / 2}, prelazi se u ${c}. Prepisano najviše ${c / 2}, a ukupno do sada ${moved}. To je i dalje manje od ${c}.` : "Prvi prostor ima mesta za 8. Pretpostavimo najgori slučaj: pri svakom seljenju se sve prepiše." };
    }).concat([{ i: 4, moved: 120, done: true, say: "Svi prepisi zajedno, 8 + 16 + 32 + 64 = 120, staju u poslednji prostor od 128. Zato je prosek po slovu stalan broj, koliko god tekst bio dugačak." }]),
    draw(f) {
      const m = [];
      CAPS.slice(0, f.i + 1).forEach((c, i) => {
        const y = 16 + i * 38, scale = 4.4;
        m.push(mark.cell(`b${i}`, 110, y, c * scale, 28, c, { size: 14, state: i === f.i ? "active" : "seen" }), mark.text(`t${i}`, 96, y + 19, i ? `prepis ${c / 2}` : "početak", { anchor: "end", size: 13 }));
      });
      if (f.done) { let x = 110; CAPS.slice(0, 4).forEach((c, i) => { m.push(mark.cell(`s${i}`, x, 212, c * 4.4 - 1, 28, c, { size: 13, state: "found" })); x += c * 4.4; }); m.push(mark.text("st", 96, 231, "svi prepisi", { anchor: "end", size: 13 })); }
      else m.push(mark.text("su", 110, 231, `ukupno prepisano: ${f.moved}`, { size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Reserve String capacity", group: "Strings and memory", home: "rust_patterns/index.html", strict: true,
    summary: "Kad se dužina teksta može izračunati, prostor se traži jednom, a ne pomalo, dok tekst raste.",
    input: {
      fields: [{ id: "words", label: "reči", size: 40 }],
      presets: [
        { label: "Šest reči", values: { words: "zora, reka, most, ulica, grad, more" } },
        { label: "Dve reči", values: { words: "zora, reka" } },
        { label: "Duge reči", values: { words: "planina, jezero, polje, vetar" } },
        { label: "Zarez ne staje", values: { words: "ab, cd, ef, reka, i" } },
        { label: "Jedna reč", values: { words: "reka" } },
      ],
      parse({ words }) {
        const list = words.split(/[\s,]+/).filter(Boolean), bad = list.find((w) => !/^[A-Za-z]{1,7}$/.test(w));
        if (bad) throw new Error(`„${bad}“: reč ima od 1 do 7 slova engleske abecede, da bi svako bilo jedan bajt.`);
        if (!list.length || list.length > 7) throw new Error("Za prikaz treba od 1 do 7 reči.");
        if (total(list) > MAX) throw new Error(`Red bi imao ${total(list)} bajtova, a na slici staje ${MAX}.`);
        return { words: list };
      },
      random(rnd) {
        const words = [];
        do { words.push(Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("")); } while (words.length < 7 && rnd() < 0.8);
        while (total(words) > MAX) words.pop();
        return { words };
      },
      valid: ({ words }, answer) => answer === words.join(",") + ",",
    },
    scenes: [task, format, push, reserve],
    compare,
    deep: {
      title: "Reserve String capacity, dublje",
      figures: { "Struktura": three, "Rešenje": doubling },
      article: [
        ["Problem", `
          <p>Tekst koji raste mora negde da stane, a niko mu ne kaže koliki će biti. Ako se za svako povećanje pravi nov, posao raste sa kvadratom. Ako raste sam, radi dobro, ali na početku nekoliko puta traži prostor koji je mogao da dobije odjednom.</p>`],
        ["Rešenje", `
          <p>Dva odvojena koraka, i ne treba ih mešati. <b>Prvi:</b> piši na kraj istog teksta, a ne u nov. To uklanja kvadrat, i dovoljno je u većini programa. <b>Drugi:</b> ako znaš dužinu, reci je unapred. To uklanja seljenja, i vredi tamo gde se pravi mnogo kratkih tekstova.</p>`],
        ["Analogija", `
          <p>Selidba. Ko za svaku novu knjigu kupi policu za jednu više i sve preseli, ne radi ništa drugo. Ko uvek uzme dvostruko veću policu, seli se retko. A ko prvo prebroji knjige, kupi jednu policu. Brojanje takođe traje, pa se kod jako velike biblioteke može desiti da se nekoliko selidbi više isplati.</p>`],
        ["Struktura", `
          <ul><li><code>String::new()</code>: bez memorije do prvog upisa.</li>
          <li><code>String::with_capacity(n)</code>: mesto za bar n bajtova odmah.</li>
          <li><code>reserve(n)</code>: bar još n, uz udvostručavanje.</li>
          <li><code>clear()</code>: sadržaj nestaje, prostor ostaje.</li></ul>
          <p>Isto važi za <code>Vec</code>, <code>HashMap</code> i <code>VecDeque</code>. <code>String</code> je u stvari <code>Vec&lt;u8&gt;</code> sa obećanjem da je sadržaj ispravan UTF-8.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Dužina se zna ili lako izračuna, a tekstova je mnogo.</li>
          <li>Ograničena memorija, pa prazna polovina smeta.</li>
          <li>Isti tekst se puni iznova: tada je <code>clear()</code> još bolji od rezervacije.</li></ul>
          <p>Ne primenjuje se kad bi računanje dužine bilo teže od pisanja, niti na mestu koje se izvrši jednom.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>format!</code> koji u petlji dodeljuje istoj promenljivoj koju i čita. To popravi prvo.</li>
          <li>Pogledaj da li <code>join</code>, <code>concat</code> ili <code>collect</code> već rade ceo posao.</li>
          <li>Ako je mesto i dalje sporo, izmeri, pa dodaj <code>with_capacity</code>.</li>
          <li>Izmeri ponovo. Ako se ništa nije promenilo, obriši računanje dužine.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> jedan red koda, bez promene ostatka petlje.</li>
          <li><b>Za:</b> predvidljiva memorija, tačno koliko treba.</li>
          <li><b>Protiv:</b> račun dužine mora da prati petlju. Ako se petlja promeni, a račun ne, program i dalje radi, ali dobitak tiho nestane.</li>
          <li><b>Protiv:</b> kod velikih tekstova može da bude i sporije, što se vidi u poređenju.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: najbrži tekst je onaj koji nije ni napravljen.</li>
          <li><a href="../../patterns/builder/index.html"><b>Builder</b></a>: i <code>String</code> se gradi korak po korak.</li>
          <li><a href="../iterators/index.html"><b>Iterators instead of index loop</b></a>: <code>collect</code> sam rezerviše kad iterator zna koliko ih ima.</li><li><a href="../../memory/vec_reuse/index.html"><b>Reusing a Vec</b></a>: jedan bafer koji se prazni i puni ponovo.</li><li><a href="../../memory/string_building/index.html"><b>String building</b></a>: koliko zahteva za memoriju traže plus, <code>format!</code>, <code>concat</code> i <code>write!</code>.</li><li><a href="../buffer_reuse/index.html"><b>Reuse the read buffer</b></a>: kad se tekst čita red po red: jedan bafer i <code>clear</code>.</li><li><a href="../display_fragment/index.html"><b>Return impl Display instead of String</b></a>: kad delove pišu druge funkcije: vraćaju <code>impl Display</code>, pa međutekstova nema ni između njih.</li><li><a href="../../memory/counting_allocator/index.html"><b>Counting allocator</b></a>: kako se proveri koliko je puta tekst stvarno tražio memoriju.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/string/struct.String.html#method.with_capacity" target="_blank" rel="noopener">String::with_capacity</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#capacity-and-reallocation" target="_blank" rel="noopener">Capacity and reallocation</a> i <a href="https://doc.rust-lang.org/std/fmt/trait.Write.html" target="_blank" rel="noopener">std::fmt::Write</a>.</p>`],
      ],
    },
  });
})();
