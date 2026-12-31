// Reuse the read buffer: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const bytes = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "bajt" : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? "bajta" : "bajtova"}`;
  const isErr = (t) => t.startsWith("ERR"), X0 = 16, CW = 12, MAX = 30;
  const total = (lines) => lines.reduce((s, l) => s + l.length + 1, 0);
  /** Kapacitet posle dopisivanja do dužine `need`: isto pravilo proverava test requests_on_the_picture. */
  const grow = (cap, need) => (need > cap ? Math.max(need, 2 * cap, 8) : cap);
  const answer = (n) => `grešaka: ${n}`;

  // ---------- zajednički crtež ----------
  const header = (lines, at, done = at) => {
    let x = X0;
    return [label("lh", X0, 22, "ulaz, red po red"), ...lines.map((l, i) => { const w = Math.max(34, l.length * 9 + 16), m = mark.cell(`w${i}`, x, 32, w, 34, l, { size: 14, state: i === at ? "active" : i < done ? "seen" : "idle" }); x += w + 8; return m; })];
  };
  /** Memorija kao niz bajtova. `from` i `to` su istaknut deo, `old` slova koja su ostala posle clear. */
  const buffer = (key, y, text, cap, { from = 0, to = 0, bad = 0, old = "", state = "idle" } = {}) => Array.from({ length: cap }, (_, i) => {
    const c = i < text.length ? text[i] : old[i] ?? "";
    return mark.cell(`${key}${i}`, X0 + i * CW, y, CW - 1, 34, c === "\n" ? "↵" : c, { size: 12, state: i >= text.length ? "ghost" : i < bad ? "compare" : i >= from && i < to ? "active" : state });
  });
  const counters = (pairs) => pairs.map(([t, v], i) => mark.text(`n${i}`, X0 + i * 270, 300, `${t}: ${v}`, { size: 14, cls: "strong" }));
  const verdict = (ok, wrong) => mark.cell("v", X0, 238, 300, 34, `starts_with("ERR"): ${ok ? "da" : "ne"}`, { size: 14, state: wrong ? "compare" : ok ? "found" : "idle" });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko redova prijavljuje grešku", height: 320,
    lead: "Dnevnik rada stiže red po red, iz fajla ili sa mreže. Broje se redovi koji počinju sa <code>ERR</code>. Kad se red pregleda, više nije potreban.",
    article: [
      ["Šta se tačno traži", `
        <p>Funkcija prima bilo šta što ume da čita redove, <code>impl BufRead</code>, i vraća broj redova koji počinju sa <code>ERR</code>. Dužina ulaza se ne zna unapred: dnevnik može da ima deset redova ili deset miliona.</p>`],
      ["Gde se troši", `
        <p>Sam posao je poređenje tri slova. Ali da bi se uporedila, red prvo mora negde da stoji. Pitanje stranice je samo to: <b>gde red stoji dok se gleda</b>, i šta se sa tim mestom radi kad stigne sledeći.</p>`],
      ["Na slici", `
        <p>Redovi se u polju za unos odvajaju zarezom. U dnevniku se svaki završava znakom za novi red, koji je na slikama nacrtan kao ↵ i zauzima jedan bajt.</p>`],
    ],
    frames({ lines }) {
      const f = [{ at: -1, n: 0, say: `Redova u ovom dnevniku: ${code(lines.length)}. Funkcija to ne zna, nego čita dok ima šta.` }];
      let n = 0;
      lines.forEach((l, i) => { n += isErr(l); f.push({ at: i, n, say: isErr(l) ? `${code(l)} počinje sa ${code("ERR")}. Grešaka do sada: ${code(n)}.` : `${code(l)} nije greška, i odmah može da se zaboravi.` }); });
      const most = Math.max(...lines.map((l) => l.length + 1));
      f.push({ at: lines.length, n, most, say: `U svakom trenutku se gleda samo jedan red. Najduži ima ${code(bytes(most))}, a ceo dnevnik ${code(bytes(total(lines)))}.` });
      f.push({ at: lines.length, n, most, ask: true, answer: answer(n), say: `Dovoljno je mesta za jedan red, najduži. Koliko puta će to mesto biti traženo?` });
      return f;
    },
    draw(f, { lines }) {
      const m = header(lines, f.at), now = lines[f.at];
      if (now) m.push(label("b", X0, 104, "red koji se gleda"), ...buffer("b", 114, `${now}\n`, now.length + 1, { state: isErr(now) ? "found" : "idle" }), verdict(isErr(now)));
      if (f.most) m.push(label("b", X0, 104, `mesto za najduži red, ${bytes(f.most)}`), ...buffer("b", 114, "", f.most));
      if (f.ask) m.push(...box("q", { x: X0, y: 184, w: 300, h: 50 }, "String", { lines: ["jedan, ili po jedan za svaki red?"], state: "active" }));
      return [...m, ...counters([["grešaka", f.n]])];
    },
  };

  // ---------- 1. lines ----------
  const byLines = {
    id: "lines", tab: "1. lines()", name: "lines(), nov String po redu", file: "by_lines", title: "Svaki red dobije svoj blok, pa ga odmah vrati", height: 320,
    time: "O(n)", space: "O(najduži red)",
    lead: "<code>lines()</code> daje redove jedan po jedan, kao <code>String</code> koji je tvoj. Baš zato za svaki mora da nastane nov.",
    pro: "Najkraće i najteže da se pogreši; red sme da se sačuva ili preda dalje", con: "Zahtev za memoriju po redu, i kad se red gleda samo jednom",
    article: [
      ["Zašto mora nov", `
        <p>Tip koji <code>lines()</code> vraća je <code>io::Result&lt;String&gt;</code>. Iterator preda red i više nema ništa sa njim, pa pozivalac sme da ga stavi u <code>Vec</code> i čuva koliko hoće. Da bi to uvek bilo ispravno, svaki red mora da ima svoj blok. Test broji: tačno jedan zahtev po redu, za svih pet dnevnika iz testa.</p>`],
      ["Zašto ne vraća &str", `
        <p>Pogled bi morao da pokazuje u bafer koji se sledećim čitanjem menja. <code>Iterator</code> ne može da kaže „ovo važi samo do sledećeg <code>next</code>“, pa <code>lines()</code> nad čitačem daje vlasnika. <code>str::lines()</code> nad tekstom koji već stoji u memoriji daje poglede, i ne traži ništa.</p>`],
      ["Šta još radi umesto tebe", `
        <p>Skida kraj reda, i <code>\\n</code> i <code>\\r\\n</code>. Greška pri čitanju stiže kao <code>Err</code> u tom krugu, pa je <code>line?</code> obavezno. Red koji nije ispravan UTF-8 je takođe greška, vrste <code>InvalidData</code>.</p>`],
      ["Kada je ovo prvi izbor", `
        <p>Podešavanja, kratki fajlovi, i svaki slučaj kad se redovi ionako čuvaju. Zahtev za memoriju po redu tada nije trošak nego posao.</p>`],
    ],
    frames({ lines }) {
      const f = [{ at: -1, n: 0, made: 0, hl: ["for line in log.lines() {"], say: `${code("lines()")} još ništa ne čita. Svaki krug petlje će zatražiti jedan red.` }];
      let n = 0;
      lines.forEach((l, i) => {
        n += isErr(l);
        f.push({ at: i, n, made: i + 1, cap: grow(0, l.length + 1), prev: lines[i - 1], hl: isErr(l) ? ["for line in log.lines() {", 'if line?.starts_with("ERR") {', "count += 1;"] : ["for line in log.lines() {", 'if line?.starts_with("ERR") {'], say: i ? `Prethodni blok je pušten, a za ${code(l)} se traži nov${isErr(l) ? ". Još jedna greška" : ""}.` : `Nov ${code("String")} za ${code(l)}: traži se blok od ${code(bytes(grow(0, l.length + 1)))}. Kraj reda je pročitan, pa skinut.` });
      });
      f.push({ at: lines.length, n, made: lines.length, end: true, prev: lines.at(-1), answer: answer(n), hl: ["Ok(count)"], say: `Tačno: ${code(answer(n))}. Blokova je bilo ${code(lines.length)}, a nikad više od jednog odjednom.` });
      return f;
    },
    draw(f, { lines }) {
      const m = header(lines, f.at), now = lines[f.at];
      if (now) m.push(label("b", X0, 104, `line, nov String: len ${now.length}, capacity ${f.cap}`), ...buffer("b", 114, now, f.cap, { from: 0, to: now.length }), verdict(isErr(now)));
      if (f.prev) m.push(label("o", X0, 178, "prethodni blok, pušten"), ...buffer("o", 188, "", grow(0, f.prev.length + 1), { old: f.prev }));
      return [...m, ...counters([["grešaka", f.n], ["zahteva za memoriju", f.made]])];
    },
  };

  // ---------- 2. bez clear ----------
  const noClear = {
    id: "bez-clear", tab: "2. Bez clear", name: "read_line, zaboravljen clear", file: "no_clear", title: "Čitanje dopisuje, a ne zamenjuje", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Jedan <code>String</code> za sve redove je dobra zamisao. Ali <code>read_line</code> novi red stavi <b>iza</b> starog, pa se od drugog kruga gleda pogrešan početak.",
    pro: "Nema šta: prevodi se bez upozorenja, a broji pogrešno", con: "Prvi red odlučuje o svima, a bafer naraste na ceo ulaz",
    article: [
      ["Šta se desi", `
        <p>U dokumentaciji <code>read_line</code> piše da se prethodni sadržaj čuva, i da ga pre poziva treba isprazniti. Bez toga <code>starts_with</code> u svakom krugu gleda početak <b>prvog</b> reda. Ako je on greška, broji se svaki red. Ako nije, ne broji se nijedan.</p>`],
      ["Zašto prođe neprimećeno", `
        <p>Nema greške pri prevođenju, nema pada, i rezultat je broj koji deluje moguće. Test sa jednim redom prolazi. Još je gore kad je prvi red ispravan: dnevnik pun grešaka prijavi nulu. To je drugi primer u meniju.</p>`],
      ["Drugi trag: memorija", `
        <p>Bafer koji se ne prazni sadrži ceo dosadašnji ulaz. Nad dnevnikom koji ne prestaje da stiže, program raste dok ga sistem ne ugasi.</p>`],
      ["Zašto uopšte dopisuje", `
        <p>Zato što ponekad to i treba: red koji se nastavlja kosom crtom na kraju, ili zaglavlje koje se čita dok ne naiđe prazan red. Isto se ponašaju <code>read_until</code> i <code>read_to_string</code>. Onaj ko zove zna da li mu treba prazno.</p>`],
    ],
    frames({ lines }) {
      const f = [{ at: -1, n: 0, text: "", cap: 0, made: 0, hl: ["let mut line = String::new();"], say: `Jedan prazan ${code("String")} pre petlje. Još nema svoj blok.` }], start = lines[0];
      let n = 0, cap = 0, text = "", made = 0;
      lines.forEach((l, i) => {
        const from = text.length, next = grow(cap, from + l.length + 1), more = next > cap;
        text += `${l}\n`; cap = next; made += more; n += isErr(text);
        const wrong = isErr(text) !== isErr(l);
        f.push({ at: i, n, text, cap, made, from, wrong, hl: ["while log.read_line(&mut line)? > 0 {", 'if line.starts_with("ERR") {', ...(isErr(text) ? ["count += 1;"] : [])], say: i ? `${code(l)} je dopisan iza starih redova${more ? `, u veći blok od ${code(cap)}` : ""}. Početak je i dalje ${code(start)}, pa se ${isErr(text) ? "broji" : "ne broji"}${wrong ? `. A trebalo je ${isErr(l) ? "da se broji" : "da se preskoči"}` : ", ovaj put slučajno tačno"}.` : `Prvi red, ${code(l)}. Dok je sam u baferu, sve je u redu.` });
      });
      const want = lines.filter(isErr).length;
      f.push({ at: lines.length, n, text, cap, made, end: true, off: want !== n, answer: answer(n), hl: ["Ok(count)"], say: want === n ? `Ovde je ispalo ${code(answer(n))}, i to je slučajno tačno. U baferu je ostao ceo ulaz, ${code(bytes(text.length))}.` : `Vraća se ${code(answer(n))}, a grešaka je ${code(want)}. U baferu je ostao ceo ulaz, ${code(bytes(text.length))}.` });
      return f;
    },
    draw(f, { lines }) {
      const m = [...header(lines, f.at), label("b", X0, 104, `line: len ${f.text.length}, capacity ${f.cap}`)];
      if (f.cap) m.push(...buffer("b", 114, f.text, f.cap, { bad: f.from ? 3 : 0, from: f.from ?? 0, to: f.end ? 0 : f.text.length }));
      else m.push(mark.text("e", X0, 136, "još nema bloka", { size: 14 }));
      if (f.at >= 0 && !f.end) m.push(label("s", X0, 178, f.from ? "gleda se početak, a novi red je istaknut iza njega" : "početak je početak novog reda"), verdict(isErr(f.text), f.wrong));
      if (f.end) m.push(mark.cell("v", X0, 238, 300, 34, f.off ? `treba: ${lines.filter(isErr).length}, dobijeno: ${f.n}` : "slučajno tačno", { size: 14, state: "compare" }));
      return [...m, ...counters([["izbrojano", f.n], ["zahteva za memoriju", f.made]])];
    },
  };

  // ---------- 3. clear ----------
  const reused = {
    id: "clear", tab: "3. clear, pa read_line", name: "read_line u isti String", file: "reused", title: "Jedan blok, a red po red kroz njega", height: 320, best: true,
    time: "O(n)", space: "O(najduži red)",
    lead: "Isti <code>String</code> se pre svakog čitanja isprazni. <code>clear</code> vrati dužinu na nulu, a blok ostane, pa ga sledeći red zatekne spremnog.",
    pro: "Memorija se traži samo kad naiđe red duži od svih dosadašnjih", con: "Kraj reda ostaje u tekstu, red ne sme da preživi krug, a clear se lako zaboravi",
    article: [
      ["Zašto clear na početku petlje", `
        <p>Obično se vidi na kraju kruga. Dok u petlji nema <code>continue</code>, svejedno je. Kad ga neko doda, na primer da preskoči komentare, preskoči se i pražnjenje, i stiže se u prethodno rešenje. Na početku ga ništa ne može zaobići. Slika je u tabu „Dublje“.</p>`],
      ["Kako se zna kraj", `
        <p><code>read_line</code> vraća broj pročitanih bajtova. Prazan red ima jedan, znak za kraj reda, pa se nula pojavi samo na kraju ulaza. Poređenje sa nulom zato razlikuje kraj ulaza od praznog reda (test <code>line_endings</code>).</p>`],
      ["Kraj reda ostaje", `
        <p>Za <code>starts_with</code> ne smeta. Za <code>parse</code> i za poređenje celog reda smeta: <code>"OK\\n"</code> nije <code>"OK"</code>. Tada <code>line.trim_end()</code>, ili <code>trim_end_matches(['\\r', '\\n'])</code> ako su razmaci na kraju važni.</p>`],
      ["Red ne preživi krug", `
        <p>Ko pokuša da sačuva pogled na red, dobije E0502, jer <code>clear</code> menja tekst koji je još pozajmljen. Primer je u <code>lib.rs</code>. Redove koje treba zadržati kopiraj, <code>line.trim_end().to_string()</code>, i to samo njih.</p>`],
      ["Koliko zahteva", `
        <p>Test <code>thousand_lines</code> šalje hiljadu istih redova: <code>lines()</code> traži memoriju bar hiljadu puta, a ovaj oblik najviše triput. Kad redovi postaju sve duži, blok raste bar dvostruko, pa zahteva i tada ima malo.</p>`],
    ],
    frames({ lines }) {
      const f = [{ at: -1, n: 0, text: "", cap: 0, made: 0, hl: ["let mut line = String::new();"], say: `Isti prazan ${code("String")} pre petlje.` }];
      let n = 0, cap = 0, made = 0;
      lines.forEach((l, i) => {
        if (i) f.push({ at: i - 1, n, text: "", old: `${lines[i - 1]}\n`, cap, made, wiped: true, hl: ["line.clear();"], say: i === 1 ? `${code("clear")}: dužina je opet nula, a blok od ${code(cap)} ostaje. Stara slova niko nije brisao, samo se više ne računaju.` : `Opet ${code("clear")}. Blok ostaje.` });
        const next = grow(cap, l.length + 1), more = next > cap, had = cap;
        cap = next; made += more; n += isErr(l);
        f.push({ at: i, n, text: `${l}\n`, old: more ? "" : `${lines[i - 1] ?? ""}\n`, cap, made, hl: ["if log.read_line(&mut line)? == 0 {", 'if line.starts_with("ERR") {', ...(isErr(l) ? ["count += 1;"] : [])], say: more ? (i ? `${code(l)} ne staje u ${code(had)}, pa se traži veći blok, ${code(cap)}. Ubuduće će i ovakvi redovi stati.` : `Prvi red traži blok od ${code(bytes(cap))}. ${isErr(l) ? "To je greška, i broji se." : "Nije greška."}`) : `${code(l)} staje u postojeći blok, i ništa se ne traži. ${isErr(l) ? "Greška, broji se." : "Nije greška."}` });
      });
      f.push({ at: lines.length, n, text: "", old: `${lines.at(-1)}\n`, cap, made, end: true, answer: answer(n), hl: ["return Ok(count);"], say: `Nula pročitanih bajtova: kraj. ${code(answer(n))}, a zahteva za memoriju je bilo ${code(made)} na redova ${code(lines.length)}.` });
      return f;
    },
    draw(f, { lines }) {
      const m = [...header(lines, f.wiped ? -1 : f.at, f.wiped ? f.at + 1 : f.at), label("b", X0, 104, `line: len ${f.text.length}, capacity ${f.cap}`)];
      if (f.cap) m.push(...buffer("b", 114, f.text, f.cap, { to: f.text.length, old: f.old }));
      else m.push(mark.text("e", X0, 136, "još nema bloka", { size: 14 }));
      if (f.wiped) m.push(mark.cell("v", X0, 238, 300, 34, "clear: prazno, blok ostaje", { size: 14, state: "active" }));
      else if (f.end) m.push(mark.cell("v", X0, 238, 300, 34, "read_line vraća 0: kraj", { size: 14, state: "found" }));
      else if (f.at >= 0) m.push(verdict(isErr(f.text)));
      return [...m, ...counters([["grešaka", f.n], ["zahteva za memoriju", f.made]])];
    },
  };

  // ---------- 4. ceo tekst ----------
  const whole = {
    id: "ceo", tab: "4. Ceo tekst", name: "read_to_string, pa str::lines", file: "whole", title: "Sve u memoriju, a redovi su samo pogledi", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Ako ulaz sigurno staje u memoriju, može i odjednom. Tada <code>text.lines()</code> daje <code>&amp;str</code>, i za redove se ne traži ništa.",
    pro: "Nema bafera koji se prazni; pogledi na redove smeju da se čuvaju dok je tekst tu", con: "Zauzima koliko i ceo ulaz, a za ulaz koji ne prestaje da stiže nikad ne vrati odgovor",
    article: [
      ["Isto ime, drugi lines", `
        <p><code>BufRead::lines</code> čita iz izvora i daje <code>String</code>. <code>str::lines</code> ide kroz tekst koji već postoji i daje <code>&amp;str</code>. Drugi zato nema ni <code>?</code>: šta je moglo da ne uspe, već je uspelo.</p>`],
      ["Koliko zahteva", `
        <p>Na slici je izvor deo memorije poznate dužine, pa je zahtev jedan. Kroz <code>BufReader</code> dužina nije poznata, i tekst raste udvostručavanjem: za hiljadu redova test dozvoljava najviše dvadeset zahteva.</p>`],
      ["Kada je ovo bolje", `
        <p>Kad je ulaz mali i njegova veličina ograničena, a redovi se porede međusobno ili sortiraju. Sa jednim baferom bi se za to svaki red ipak kopirao. U merenju je ovo i najbrži oblik za kratke redove.</p>`],
      ["Kada ne sme", `
        <p>Kad veličinu bira neko drugi. Ulaz sa mreže ili fajl od korisnika može da bude veći od memorije. <code>take(limit)</code> na izvoru postavlja granicu.</p>`],
    ],
    frames({ lines }) {
      const text = lines.map((l) => `${l}\n`).join(""), cap = Math.max(8, text.length), f = [{ at: -1, n: 0, text: "", cap: 0, made: 0, hl: ["let mut text = String::new();"], say: `Opet jedan ${code("String")}, ali za ceo ulaz.` }, { at: -1, n: 0, text, cap, made: 1, hl: ["log.read_to_string(&mut text)?;"], say: `Pročitano je sve odjednom, ${code(bytes(text.length))}. Tek sada počinje brojanje.` }];
      let n = 0, from = 0;
      lines.forEach((l, i) => {
        n += isErr(l);
        f.push({ at: i, n, text, cap, made: 1, from, to: from + l.length, hl: ['Ok(text.lines().filter(|line| line.starts_with("ERR")).count())'], say: i ? `Pogled se pomera na ${code(l)}${isErr(l) ? ": greška" : ""}.` : `Prvi red je pogled na ${code(bytes(l.length))} u tom tekstu. ${isErr(l) ? "Počinje sa ERR, broji se." : "Nije greška."}` });
        from += l.length + 1;
      });
      f.push({ at: lines.length, n, text, cap, made: 1, end: true, answer: answer(n), hl: ['Ok(text.lines().filter(|line| line.starts_with("ERR")).count())'], say: `${code(answer(n))}, uz jedan zahtev. Cena je što je do kraja ceo ulaz stajao u memoriji.` });
      return f;
    },
    draw(f, { lines }) {
      const m = [...header(lines, f.at), label("b", X0, 104, `text: len ${f.text.length}, capacity ${f.cap}`)], now = lines[f.at];
      if (f.cap) m.push(...buffer("b", 114, f.text, f.cap, { from: f.from, to: f.to, state: f.end ? "found" : "idle" }));
      else m.push(mark.text("e", X0, 136, "još nema bloka", { size: 14 }));
      if (now) m.push(label("s", X0, 178, `line: &str, ${bytes(now.length)}`), verdict(isErr(now)));
      return [...m, ...counters([["grešaka", f.n], ["zahteva za memoriju", f.made]])];
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj redova", layouts: [["kratki", "redovi od 16 bajtova"], ["dugi", "redovi od 200 bajtova"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Izvor je <code>BufReader</code> nad tekstom u memoriji, dakle <b>bez diska</b>; čitanje sa diska bi svima dodalo isti posao. Oblik bez <code>clear</code> broji pogrešno, a meren je da se vidi da se time ništa i ne dobija.",
    verdictTitle: "Izabrano: jedan String i clear pre čitanja",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), us = (x) => num(Math.round(x / 1000)), s = at(bench.kratki, 10000), l = at(bench.dugi, 10000), big = at(bench.dugi, 100000);
      const side = (a, b) => (a > b * 1.05 ? `sporije je ${r(a / b)} puta` : b > a * 1.05 ? `brže je ${r(b / a)} puta` : "je isto toliko brzo");
      return `<p>Memorija se traži nekoliko puta, a ne po jednom za svaki red, i koliko god redova bilo, dovoljan je blok za najduži. Za 10.000 kratkih redova to je ${us(s.reused)} µs prema ${us(s.by_lines)} µs za <code>lines()</code>, <b>${r(s.by_lines / s.reused)} puta</b> manje. Kod dugih redova odnos je ${r(l.by_lines / l.reused)}, jer veći deo vremena odlazi na sama slova.</p>
        <ul><li><b>Gde izabrano gubi, brzina:</b> od čitanja celog teksta, za 10.000 kratkih redova, ${side(s.reused, s.whole)} (${us(s.reused)} prema ${us(s.whole)} µs). Za 100.000 dugih ${side(big.reused, big.whole)}. Ako ulaz sigurno staje u memoriju, četvrto rešenje je sasvim u redu. Izabrano je ono koje ne zavisi od te pretpostavke.</li>
        <li><b>Gde gubi, kod:</b> <code>lines()</code> je pet redova u kojima nema šta da se zaboravi. Za podešavanja od dvadeset redova uzmi njega.</li>
        <li><b>Gde ne može:</b> kad se redovi čuvaju. Svaki ionako mora da dobije svoj blok, pa je <code>lines()</code> tačno to što treba.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>lines()</th><th>jedan String</th><th>ceo tekst</th></tr></thead><tbody>
        <tr><td>vrati i same redove sa greškom</td><td><code>push(line)</code>, bez kopije</td><td>kopija samo za te redove</td><td>pogledi, dok tekst traje</td></tr>
        <tr><td>preskoči komentare</td><td><code>continue</code></td><td><code>continue</code>, ako je <code>clear</code> na početku</td><td>još jedan <code>filter</code></td></tr>
        <tr><td>ulaz koji ne prestaje da stiže</td><td>radi</td><td>radi</td><td>nikad ne vrati odgovor</td></tr>
        <tr><td>bajtovi koji nisu UTF-8</td><td><code>split(b'\\n')</code></td><td><code>read_until</code> u <code>Vec&lt;u8&gt;</code></td><td><code>read_to_end</code></td></tr>
        <tr><td>red od gigabajta</td><td>zauzme ga, pa pusti</td><td>zauzme ga i zadrži</td><td>zauzme ceo ulaz</td></tr></tbody></table>`],
      ["Ne zaboravi BufReader", `
        <p><code>read_line</code> postoji samo na onome što već ima svoj međubafer, <code>BufRead</code>. Goli <code>File</code> to nije, pa se piše <code>BufReader::new(file)</code>. Time ima dva bafera: jedan puni sistem u velikim komadima, a u drugi se iz njega prepisuje po jedan red. Ova stranica govori o drugom.</p>`],
      ["Dva problema odjednom", `
        <p>Red bez kraja je i pitanje bezbednosti: ko pošalje gigabajt bez ijednog <code>\\n</code>, natera svaki od ovih oblika da ga zauzme. <code>take(limit)</code> oko izvora to ograniči. Uz jedan bafer dodaj i <code>shrink_to</code>, da jedan takav red ne ostane u memoriji zauvek; slika je u tabu „Dublje“.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>fill_buf</code> i <code>consume</code>.</b> Red se gleda pravo u međubaferu, bez drugog bafera. Najmanje prepisivanja, ali red koji pređe granicu bafera mora posebno da se sastavi.</li>
        <li><b>Paket <code>bstr</code>.</b> Njegov <code>for_byte_line</code> radi baš to, za bajtove. Nije proban ovde.</li>
        <li><b><code>mem::take(&amp;mut line)</code>.</b> Kad red treba predati dalje, preda se i blok, pa se sledeći traži iz početka. Isto je i sa <code>Vec</code>; vidi <a href="../../memory/vec_reuse/index.html">Reusing a Vec</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const skip = {
    label: "Gde stoji clear, a gde continue", height: 270,
    frames: () => [
      { k: 0, say: "Dve petlje nad istim ulazom: komentar <code>#</code>, pa <code>ERR</code>. Obe preskaču komentare. Razlika je samo u mestu za <code>clear</code>." },
      { k: 1, say: "Prvi krug: obe pročitaju <code>#</code> i odu na <code>continue</code>. Levo je time preskočen i <code>clear</code>." },
      { k: 2, say: "Drugi krug: levo se <code>ERR</code> dopiše iza komentara, i ceo tekst opet izgleda kao komentar. Desno je bafer prvo ispražnjen." },
      { k: 3, say: "Levo nijedna greška, desno jedna. Test <code>continue_skips_clear</code> ponavlja levi slučaj." },
    ],
    draw({ k }) {
      const m = [], col = (id, x, title, rows, text, res, bad) => {
        m.push(label(`${id}t`, x, 22, title));
        rows.forEach(([t, hot], i) => m.push(mark.cell(`${id}${i}`, x, 34 + i * 38, 340, 32, t, { size: 14, state: k && hot ? hot : "idle" })));
        m.push(label(`${id}b`, x, 176, "bafer pred proveru"), mark.cell(`${id}s`, x, 186, 160, 34, text, { size: 14, state: k < 2 ? "idle" : bad ? "compare" : "found" }));
        if (k === 3) m.push(mark.cell(`${id}r`, x + 180, 186, 160, 34, res, { size: 14, state: bad ? "compare" : "found" }));
      };
      const seen = k === 0 ? "" : k === 1 ? "#↵" : null;
      col("l", 16, "clear na kraju", [["read_line(&mut line)"], ["if komentar { continue }", k === 1 ? "compare" : null], ["line.clear()", k === 1 ? "dim" : null]], seen ?? "#↵ERR↵", "grešaka: 0", true);
      col("r", 400, "clear na početku", [["line.clear()", k === 2 ? "active" : null], ["read_line(&mut line)"], ["if komentar { continue }", k === 1 ? "active" : null]], seen ?? "ERR↵", "grešaka: 1", false);
      m.push(mark.text("in", 16, 256, "ulaz: #, ERR", { size: 14, cls: "strong" }));
      return m;
    },
  };
  const LONG = [["red od 40", 41, 41], ["red od 60", 61, 82], ["red od 5.000", 5001, 5001], ["red od 50", 51, 5001], ["shrink_to(256)", 0, 256]];
  const stays = {
    label: "Jedan dugačak red ostavi veliki blok", height: 290,
    frames: () => [
      { k: 0, say: "Prvi red ima 40 slova i kraj reda, pa je blok od 41 bajta." },
      { k: 1, say: "Red od 60 ne staje. Blok se bar udvostruči: 82." },
      { k: 2, say: "Naiđe jedan red od 5.000 slova. Dvostruko bi bilo premalo, pa se uzme tačno koliko treba, 5.001." },
      { k: 3, say: "Sledeći red ima 50, a blok i dalje 5.001. <code>clear</code> ga ne vraća. Za jedan bafer to nije važno; za deset hiljada veza, sa po jednim baferom, jeste." },
      { k: 4, say: "<code>line.shrink_to(256)</code> posle <code>clear</code> vrati višak, a zadrži dovoljno za obične redove. Samo ako je kapacitet prešao neku granicu, inače se blok stalno smanjuje i raste." },
    ],
    draw({ k }) {
      const m = [label("h0", 16, 22, "šta se desilo"), label("h1", 200, 22, "blok, nije u razmeri")];
      LONG.slice(0, k + 1).forEach(([t, , cap], i) => {
        const w = cap > 1000 ? 440 : cap > 100 ? 130 : 40 + cap / 2;
        m.push(mark.cell(`a${i}`, 16, 34 + i * 48, 168, 36, t, { size: 14, state: i === k ? "active" : "seen" }), mark.cell(`b${i}`, 200, 34 + i * 48, w, 36, String(cap), { size: 14, state: i === 4 ? "found" : cap > 1000 ? "compare" : i === k ? "active" : "seen" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Reuse the read buffer", group: "Strings and memory", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Isti String za svaki red, uz clear pre čitanja: memorija se traži samo za najduži red. Bez clear se broji pogrešno.",
    input: {
      fields: [{ id: "log", label: "redovi", size: 44 }],
      presets: [
        { label: "Greška na početku", values: { log: "ERR disk, OK, OK, ERR mreza, OK" } },
        { label: "Prvi red je ispravan", values: { log: "OK, ERR disk, OK, ERR vrata" } },
        { label: "Sve duži redovi", values: { log: "OK, ERR, ERR disk pun" } },
        { label: "Bez ijedne greške", values: { log: "OK 1, OK 2, OK 3" } },
        { label: "Jedan red", values: { log: "ERR disk" } },
      ],
      parse({ log }) {
        const lines = log.split(",").map((t) => t.trim()).filter(Boolean), bad = lines.find((l) => !/^[\x20-\x7e]{1,14}$/.test(l));
        if (bad) throw new Error(`„${bad}“: red ima najviše 14 znakova engleske abecede, da bi svaki bio jedan bajt.`);
        if (!lines.length || lines.length > 6) throw new Error("Za prikaz: od jednog do šest redova, odvojenih zarezom.");
        if (total(lines) > MAX) throw new Error(`Dnevnik bi imao ${total(lines)} bajtova sa krajevima redova, a na slici staje ${MAX}.`);
        return { lines };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), lines = Array.from({ length: 1 + int(6) }, () => ["OK", "ERR", "OK 12", "ERR disk", "ERROR", "erR", "ERR mreza pala", "x"][int(8)]);
        while (total(lines) > MAX) lines.pop();
        return { lines };
      },
      // Bez clear se u svakom krugu gleda prvi red: broje se svi, ili nijedan.
      valid({ lines }, got, scene) {
        const bad = lines.map((l) => /^ERR/.test(l));
        return got === `grešaka: ${scene.id === "bez-clear" ? (bad[0] ? lines.length : 0) : bad.filter(Boolean).length}`;
      },
    },
    scenes: [task, byLines, noClear, reused, whole],
    compare,
    deep: {
      title: "Reuse the read buffer, dublje",
      figures: { "Struktura": skip, "Rešenje": stays },
      article: [
        ["Problem", `
          <p>Petlja koja obrađuje ulaz deo po deo treba mesto za taj deo. Ako ga pravi u svakom krugu, isti posao traženja i vraćanja memorije ponavlja onoliko puta koliko ima delova, a veličina je skoro uvek ista.</p>`],
        ["Rešenje", `
          <p>Mesto se napravi jednom, <b>ispred</b> petlje, i u svakom krugu isprazni. Čitanje prima <code>&amp;mut String</code>, pa se vidi da puni tuđe mesto. Druga slika pokazuje šta to znači za memoriju: blok ostaje onoliki koliki je bio najduži red.</p>`],
        ["Analogija", `
          <p>Tabla u učionici. Za svaki zadatak se obriše i piše ponovo, umesto da se kupi nova. Ko zaboravi da obriše, dobije dva zadatka jedan preko drugog. A ko želi da sačuva rešenje, mora da ga prepiše u svesku pre brisanja.</p>`],
        ["Struktura", `
          <ul><li><b>Izvor</b>: <code>impl BufRead</code>, sa svojim međubaferom.</li>
          <li><b>Bafer</b>: <code>String</code> ispred petlje. Vlasnik je funkcija, a ne krug.</li>
          <li><b><code>clear</code></b>: prvi red u petlji.</li>
          <li><b>Uslov za kraj</b>: vraćena nula, a ne prazan tekst.</li>
          <li><b>Pogled</b>: <code>&amp;line[..]</code> ili <code>line.trim_end()</code>, važi do kraja kruga.</li></ul>
          <p>Na slici je razlog što <code>clear</code> stoji prvi.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Mnogo redova, a svaki se gleda jednom: brojanje, filtriranje, prepisivanje u izlaz.</li>
          <li>Isto i van čitanja: <code>write!</code> u isti <code>String</code>, ili <code>extend</code> u isti <code>Vec</code>.</li>
          <li>Funkcija koja se zove u petlji: neka primi <code>&amp;mut String</code>, pa bafer drži pozivalac.</li></ul>
          <p>Ne primenjuje se kad se redovi čuvaju, kad ih je malo, niti kad ih obrađuje druga nit.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Izmeri. Ako <code>lines()</code> nije među skupim mestima, ostavi ga.</li>
          <li>Izvuci <code>String</code> ispred petlje, i na njen početak stavi <code>clear</code>.</li>
          <li>Zameni <code>for</code> petljom koja staje na nuli.</li>
          <li>Proveri svako poređenje celog reda: sada je tu i kraj reda.</li>
          <li>Napiši test sa bar dva reda, gde je greška tek u drugom. Sa jednim redom se zaboravljen <code>clear</code> ne vidi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> broj zahteva za memoriju zavisi od najdužeg reda, a ne od broja redova.</li>
          <li><b>Za:</b> prevodilac ne da da pogled na stari red dočeka <code>clear</code>.</li>
          <li><b>Protiv:</b> zaboravljen <code>clear</code> prevodilac ne vidi, i rezultat je tiho pogrešan.</li>
          <li><b>Protiv:</b> petlja više nije <code>for</code>, pa nema ni <code>filter</code> ni <code>count</code>.</li>
          <li><b>Protiv:</b> jedan ogroman red ostavi ogroman blok.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../string_capacity/index.html"><b>Reserve String capacity</b></a>: kad se dužina zna, a ne čita.</li>
          <li><a href="../../memory/vec_reuse/index.html"><b>Reusing a Vec</b></a>: šta <code>clear</code>, <code>shrink_to_fit</code> i <code>mem::take</code> rade sa blokom.</li>
          <li><a href="../../memory/string_building/index.html"><b>String building</b></a>: isti bafer kad se piše, a ne čita.</li>
          <li><a href="../io_traits/index.html"><b>Read and Write instead of File</b></a>: zašto funkcija prima <code>impl BufRead</code>, a ne putanju.</li>
          <li><a href="../retain_drain/index.html"><b>Retain and drain instead of removing in a loop</b></a>: druge izmene u mestu, bez novog niza.</li><li><a href="../cached_sort_key/index.html"><b>Cached sort key</b></a>: drugi posao koji se neprimetno ponavlja, ovde pri ređanju.</li><li><a href="../../memory/vec_shrink/index.html"><b>Shrinking a Vec</b></a>: <code>shrink_to</code> i zašto ne u svakom krugu.</li><li><a href="../../memory/peak_memory/index.html"><b>Peak memory</b></a>: najveće zauzeće kad se čita red po red, prema celoj datoteci.</li><li><a href="../../memory/counting_allocator/index.html"><b>Counting allocator</b></a>: test koji javi čim petlja opet počne da traži memoriju.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/io/trait.BufRead.html#method.read_line" target="_blank" rel="noopener">BufRead::read_line</a>, <a href="https://doc.rust-lang.org/std/io/trait.BufRead.html#method.lines" target="_blank" rel="noopener">BufRead::lines</a>, <a href="https://doc.rust-lang.org/std/string/struct.String.html#method.clear" target="_blank" rel="noopener">String::clear</a>, <a href="https://doc.rust-lang.org/std/string/struct.String.html#method.shrink_to" target="_blank" rel="noopener">String::shrink_to</a> i <a href="https://docs.rs/bstr/latest/bstr/io/trait.BufReadExt.html" target="_blank" rel="noopener">bstr::io::BufReadExt</a>.</p>`],
      ],
    },
  });
})();
