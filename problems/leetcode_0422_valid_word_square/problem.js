// Valid Word Square: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene = "") => `<a href="../leetcode_${n}_${dir}/index.html${scene && "#" + scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const q = (t) => `„${LC.esc(t)}“`;
  const at = (r, c) => `(${r}, ${c})`;
  const MAX_N = 6, MAX_L = 7, HEIGHT = 340;

  // ---------- račun ----------
  const sideOf = (words) => Math.max(words.length, ...words.map((w) => w.length));
  /** Kolona sa rupama: null je mesto na kom nema slova. */
  const column = (words, c) => words.map((w) => w[c] ?? null);
  const glued = (words, c) => column(words, c).filter(Boolean).join("");
  /** Zašto red k i kolona k nisu isti; null kad jesu. Prvo mesto na kom se razlikuju. */
  const clash = (words, k) => range(sideOf(words)).map((c) => [words[k]?.[c], words[c]?.[k], c]).find(([a, b]) => a !== b) ?? null;

  // ---------- crtanje ----------
  const S = 34, P = 40, X0 = 60, Y0 = 46, RX = 400;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Tabela slova sa svim mestima do pune širine; mesto bez slova je isprekidano. */
  function grid(words, look = () => "idle", empty = () => "ghost") {
    const side = sideOf(words), out = [];
    for (const i of range(side)) out.push(label("c" + i, X0 + i * P + S / 2, Y0 - 10, i, { anchor: "middle", size: 13 }), label("r" + i, X0 - 16, Y0 + i * P + S / 2 + 5, i, { anchor: "middle", size: 13 }));
    for (const r of range(side)) for (const c of range(side)) {
      const v = words[r]?.[c];
      out.push(mark.cell(`g${r}_${c}`, X0 + c * P, Y0 + r * P, S, S, v ?? "", { size: 18, state: v ? look(r, c) : empty(r, c) }));
    }
    return out;
  }
  /** Red slova sa natpisom iznad, u desnoj polovini. */
  const strip = (key, y, name, items, state) => [label(key + "l", RX, y - 8, name), ...items.map((v, i) => mark.cell(key + i, RX + i * P, y, S, S, v ?? "", { size: 18, state: v ? state(i) : "ghost" }))];

  // ---------- zadatak ----------
  const TRAPS = [
    { words: ["kos", "ok"], full: [0, 2], hole: [2, 0], name: "prva reč je duža nego što ima reči", say: "Zamka prva: reč duža od broja reči. Kolona 2 ima slovo „s“, a reda 2 nema. Program koji preko puta samo čita mesto (2, 0) ovde izlazi van niza." },
    { words: ["kos", "o", "sok"], full: [2, 1], hole: [1, 2], name: "kratak red ostavlja rupu", say: "Zamka druga: kratka reč iznad duže. Red 1 je „o“, a kolona 1 ima „o“, pa <b>rupu</b>, pa opet „o“. Dva mesta preko puta nisu ista, jer na jednom nema ničega." },
    { words: ["ko", "ok", "s"], full: [2, 0], hole: [0, 2], name: "reči ima više nego slova u prvoj", say: "Zamka treća: reč previše. Sve u redovima 0 i 1 se slaže, a greška se vidi samo odozdo: slovo na (2, 0) nema para na (0, 2). Ko gleda samo desno od dijagonale, neće je primetiti." },
  ];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Vodoravno isto kao uspravno", height: HEIGHT,
    lead: "Reči se napišu jedna ispod druge. Da li se red 0 čita isto kao kolona 0, red 1 kao kolona 1, i tako do kraja? Reči <b>ne moraju da budu iste dužine</b>.",
    frames({ words }) {
      const f = [], side = sideOf(words), ok = range(side).every((k) => !clash(words, k));
      f.push({ say: `Reči ima ${words.length}, a najduža ima ${letters(Math.max(...words.map((w) => w.length)))}. Isprekidana mesta su prazna: tu reč nema slovo, ili reči uopšte nema.` });
      for (const k of range(side)) {
        const bad = clash(words, k), row = words[k], col = glued(words, k);
        f.push({ k, bad: bad && [k, bad[2]], say: !bad ? `Red ${k} je ${q(row)}, a kolona ${k} odozgo nadole ${q(col)}. Isto.${row.length < side && k ? " Oba se završavaju na istom mestu, pa prazna mesta ne smetaju." : k === 0 ? " Svaka kolona mora da se složi sa redom istog broja." : ""}` : `Red ${k} ${row ? `je ${q(row)}` : "ne postoji"}, a kolona ${k} ${col ? `daje ${q(col)}${column(words, k).slice(0, column(words, k).findLastIndex(Boolean)).includes(null) ? ", i to sa rupom" : ""}` : "je prazna"}. Ne slažu se na mestu ${bad[2]}: ${bad[0] ? `u redu je ${q(bad[0])}` : "u redu nema slova"}, a ${bad[1] ? `u koloni je ${q(bad[1])}` : "u koloni ga nema"}.` });
        if (bad) break;
      }
      const pair = words[0].length > 1 ? [0, 1] : [1, 0];
      f.push({ fold: pair, say: `Red i kolona se sreću oko dijagonale. Slovo j u redu i stoji na mestu (i, j), a slovo j u koloni i na mestu (j, i). Zato je pitanje isto kao: da li je tabela <b>jednaka kad se presavije po dijagonali</b>? Mesto ${at(...pair)} ide na ${at(pair[1], pair[0])}.` });
      TRAPS.forEach((t, i) => f.push({ trap: i, say: t.say }));
      f.push({ done: ok, end: true, answer: ok, say: ok ? "Nazad na zadate reči: svako mesto ima isti par preko puta, a prazno mesto prazan. Odgovor je <b>true</b>." : "Nazad na zadate reči: bar jedno mesto se ne slaže sa onim preko puta, a dovoljno je jedno. Odgovor je <b>false</b>." });
      return f;
    },
    draw(f, { words }) {
      if (f.trap != null) {
        const t = TRAPS[f.trap], hit = ([a, b], r, c) => a === r && b === c;
        return [...grid(t.words, (r, c) => (hit(t.full, r, c) ? "compare" : "seen"), (r, c) => (hit(t.hole, r, c) ? "compare" : "ghost")), label("trap", RX, 60, "drugi primer, odgovor je false"), label("name", RX, 88, t.name)];
      }
      const mine = (r, c) => f.k != null && r === f.k, theirs = (r, c) => f.k != null && c === f.k;
      const wrong = (r, c) => f.bad && ((r === f.bad[0] && c === f.bad[1]) || (c === f.bad[0] && r === f.bad[1]));
      const fold = (r, c) => f.fold && ((r === f.fold[0] && c === f.fold[1]) || (c === f.fold[0] && r === f.fold[1]));
      const out = grid(words, (r, c) => (f.end ? (f.done ? "found" : "seen") : wrong(r, c) ? "compare" : fold(r, c) || mine(r, c) || theirs(r, c) ? "active" : f.fold && r === c ? "seen" : "idle"), (r, c) => (wrong(r, c) ? "compare" : "ghost"));
      if (f.k != null) out.push(...strip("a", 70, `red ${f.k}`, range(sideOf(words)).map((c) => words[f.k]?.[c]).slice(0, 7), (i) => (f.bad?.[1] === i ? "compare" : "active")), ...strip("b", 140, `kolona ${f.k}`, range(sideOf(words)).map((r) => words[r]?.[f.k]), (i) => (f.bad?.[1] === i ? "compare" : "active")), label("v", RX, 212, f.bad ? `razlika na mestu ${f.bad[1]}` : "isto", { size: 16 }));
      if (f.fold) out.push(label("v", RX, 70, "(i, j) i (j, i) su jedno preko puta drugog", { size: 15 }), label("w", RX, 98, "na dijagonali je mesto samo sebi par", { size: 15 }));
      if (f.end) out.push(mark.text("v", RX, 80, f.done ? "true" : "false", { size: 24, cls: "strong" }));
      return out;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli ukrštenicu u kojoj vodoravno i uspravno piše isto. Reči ${q("abcd")}, ${q("bnrt")}, ${q("crmy")}, ${q("dtye")} su takve. Isto važi i za ${q("abcd")}, ${q("bnrt")}, ${q("crm")}, ${q("dt")}: poslednje dve su kraće, ali i kolone 2 i 3 su isto toliko kraće. Kod ${q("ball")}, ${q("area")}, ${q("read")}, ${q("lady")} red 2 je ${q("read")}, a kolona 2 ${q("lead")}, pa je odgovor false.</p>`],
      ["Ključno zapažanje", `
        <p>„Red k je isti kao kolona k“, za svako k, isto je što i „na mestu (i, j) piše isto kao na mestu (j, i)“, za svaka dva broja. Tabela se ogleda u svojoj glavnoj dijagonali. To je ${concept("simetrija", "simetrija")}, i kaže da je tabela jednaka svojoj ${concept("transponovanje", "transponovanoj")}.</p>`],
      ["Prazno mesto je deo zadatka", `
        <p>Kad su sve reči iste dužine i ima ih koliko i slova, ostaje samo poređenje slova. Ovde teškoću pravi oblik. Za svako prazno mesto i mesto preko puta mora da bude prazno. Zato poređenje ima tri ishoda: oba slova ista, oba mesta prazna, i sve ostalo, što je greška.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči ima od 1 do 500, i svaka ima od 1 do 500 malih engleskih slova. Prazna reč ne postoji.</li>
        <li>Broj reči i dužina reči nisu ni u kakvoj vezi. Sve tri zamke iz animacije dolaze odatle.</li></ul>`],
    ],
  };

  // ---------- 1. kolone ----------
  const columns = {
    id: "kolone", tab: "1. Napravi kolone", name: "Napravi kolone", file: "columns", title: "Kolone kao reči, pa poređenje dva spiska", height: HEIGHT, technique: ["Matrix transpose"],
    time: "O(N)", space: "O(N)",
    lead: "Kolone se sastave u nove reči, a zatim se spisak kolona uporedi sa spiskom reči.",
    pro: "Najkraći kod, a dužine i broj reči provere se same, u jednom poređenju", con: "Prepiše ceo ulaz pre nego što išta uporedi, pa i kad je greška u prvom slovu",
    why: [["Prednost", "Nema indeksa, pa nema ni izlaska van niza."], ["Mana", "Druga kopija svih slova, i mnogo malih dodavanja u različite reči."]],
    frames({ words }) {
      const f = [], most = Math.max(...words.map((w) => w.length)), all = range(most).map((c) => glued(words, c));
      f.push({ rows: 0, hl: ["let mut columns = vec![String::new(); longest];"], say: `Kolona ima onoliko koliko i slova u najdužoj reči, dakle ${most}. ${most === words.length ? "Toliko je i reči, ali to nije unapred poznato." : `Broj reči je ${words.length}, pa već to ne može da se složi. Ovaj postupak to ipak otkrije tek na kraju.`} Sve su još prazne.` });
      let gap = false;
      words.forEach((w, r) => {
        const late = !gap && range(w.length).find((c) => words.slice(0, r).some((v) => v.length <= c));
        if (late) gap = true;
        f.push({ rows: r + 1, hl: ["column.push(letter);"], say: `Reč ${q(w)}: ${w.length === 1 ? "jedino slovo ide na kraj kolone 0" : `svako njeno slovo ide na kraj svoje kolone, od 0 do ${w.length - 1}`}.${w.length < most && r < 3 ? ` Kolone od ${w.length} nadalje ne dobijaju ništa.` : ""}${late ? ` Kolona ${late} je imala prazno mesto iznad, a slovo se zalepilo na prethodno. Rupa se više ne vidi. Zašto to ne kvari odgovor, piše ispod.` : ""}` });
      });
      if (most !== words.length) f.push({ rows: words.length, k: -1, bad: true, hl: ["columns == words"], say: `Broj kolona je ${most}, a broj reči ${words.length}. Dva spiska različite dužine nisu jednaka, pa se slova i ne porede.` });
      else for (const k of range(most)) {
        const bad = all[k] !== words[k];
        f.push({ rows: words.length, k, bad, hl: ["columns == words"], say: bad ? `Kolona ${k} je ${q(all[k])}, a reč ${k} ${q(words[k])}. Poređenje staje na prvoj razlici.` : `Kolona ${k} je ${q(all[k])}, kao i reč ${k}.` });
        if (bad) break;
      }
      const ok = f.at(-1).k != null && !f.at(-1).bad, total = words.join("").length;
      f.push({ rows: words.length, done: true, ok, answer: ok, hl: ["pub fn valid_word_square"], say: `Odgovor je <b>${ok}</b>. Za njega je prepisano svih ${letters(total)}.` });
      return f;
    },
    draw(f, { words }) {
      const most = Math.max(...words.map((w) => w.length)), H = 28, out = grid(words, (r, c) => (f.done ? (f.ok ? "found" : "seen") : f.k != null ? (r === f.k ? (f.bad ? "compare" : "active") : "idle") : r === f.rows - 1 ? "active" : r < f.rows ? "seen" : "idle"));
      out.push(label("cl", RX, 30, "columns"));
      for (const c of range(most)) {
        out.push(label("cn" + c, RX, Y0 + c * P + S / 2 + 5, c, { size: 13 }));
        const text = glued(words.slice(0, f.rows), c), last = f.rows && c < words[f.rows - 1].length ? text.length - 1 : -1;
        for (const [i, v] of [...text].entries()) out.push(mark.cell(`k${c}_${i}`, RX + 24 + i * (H + 4), Y0 + c * P + 3, H, H, v, { size: 16, state: f.done ? (f.ok ? "found" : "seen") : f.k != null ? (c === f.k ? (f.bad ? "compare" : "active") : "idle") : i === last ? "active" : "seen" }));
      }
      if (f.k != null) out.push(label("v", RX + 230, 30, f.k < 0 ? `${most} prema ${words.length}` : `kolona ${f.k} i reč ${f.k}`));
      if (f.done) out.push(mark.text("v", RX + 260, 30, String(f.ok), { size: 20, cls: "strong" }));
      return out;
    },
    article: [
      ["Ideja", `<p>Zadatak govori o redovima i kolonama, a u ulazu postoje samo redovi. Zato se kolone naprave: prvo slovo svake reči ide u kolonu 0, drugo u kolonu 1. Posle toga je pitanje samo da li su dva spiska reči jednaka.</p>`],
      ["Da li lepljenje sakrije rupu", `
        <p>Kad je reč 1 kraća od reči 2, kolona ima rupu, a u nizu slova se ona ne vidi. Deluje kao greška: kolona ${q("o")}, rupa, ${q("o")} postane ${q("oo")}. Može li tako zalepljena kolona slučajno da se poklopi sa rečju, a da kvadrat nije ispravan?</p>
        <p>Ne može, ako se slože <b>sve</b>. Pretpostavi da je svaka kolona jednaka reči istog broja. Tada je dužina reči k jednaka broju reči koje su duže od k. Kad k raste, takvih reči ne može da bude više. Zato dužine reči odozgo nadole ne rastu, a tada ispod kraće reči nikad nema duže, pa rupe nema.</p>
        <p>Jedna kolona sama za sebe ne bi bila dovoljna. Zaključak počiva na tome da se porede sve, i da se poredi i njihov broj.</p>`],
      ["Zamka: broj kolona", `<p>Kolona ima koliko i slova u <b>najdužoj</b> reči. Ako se uzme broj reči, kod ${q("kos")}, ${q("ok")} bi se kolona 2 izgubila, a sa njom i jedina greška. Isto tako ne sme da se uzme dužina prve reči, jer duža može da bude i ispod nje.</p>`],
      ["Složenost", `<p>N je ukupan broj slova u ulazu, najviše 250.000. <b>Vreme, O(N)</b>: svako slovo se jednom prepiše i jednom uporedi. <b>Memorija, O(N)</b>, još jedan ceo ulaz.</p>`],
      ["Zašto je sporije nego što izgleda", `<p>Dodavanje slova u ${code("String")} proverava ima li mesta, i povremeno premešta ceo tekst u veći prostor. To se radi za svako slovo posebno, jer svako ide u drugu kolonu. Uz to se prepisuje sve, i kad se već prvo slovo ne slaže.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("zip", "zip")} spaja kolone sa slovima reči i staje kad ponestane kraćeg. Zato kratka reč ne traži poseban uslov.</li>
        <li>${code("columns == words")} poredi dva ${code("Vec<String>")}: prvo dužine, pa reč po reč.</li>
        <li>${code("unwrap_or(0)")} je tu zato što ${code("max")} ne zna da spisak nije prazan. Zadatak to garantuje.</li></ul>`],
    ],
  };

  // ---------- 2. svako slovo ----------
  const MIRROR = "let mirror = words.get(j).and_then(|row| row.as_bytes().get(i));", SAME = "mirror == Some(&letter)";
  const every = {
    id: "svako_slovo", tab: "2. Svako slovo", name: "Svako slovo", file: "every_letter", title: "Šta piše preko puta", height: HEIGHT, technique: ["Matrix transpose"],
    time: "O(N)", space: "O(1)",
    lead: "Kolone se ne prave. Za svako slovo na mestu (i, j) pogleda se mesto (j, i), i ono mora da postoji i da ima isto slovo.",
    pro: "Bez dodatne memorije, i staje na prvoj grešci", con: "Svaki par slova uporedi dvaput, jednom sa svake strane",
    why: [["Prednost", "Jedan uslov pokriva i slova i sve tri zamke sa dužinama."], ["Mana", "Kad je kvadrat ispravan, pola posla je ponavljanje."]],
    frames({ words }) {
      const f = [];
      let count = 0, twice = 0, diag = 0, ok = true;
      f.push({ hl: ["words.iter().enumerate().all(|(i, word)| {"], count, upto: [0, 0], say: "Slova se obilaze redom kojim su napisana. Za svako se postavlja isto pitanje: šta piše na mestu gde su red i kolona zamenili uloge?" });
      outer: for (const [i, w] of words.entries()) for (const [j, letter] of [...w].entries()) {
        count++;
        const other = words[j]?.[i], good = other === letter;
        f.push({ now: [i, j], bad: !good, count, upto: [i, j], hl: count === 1 ? [MIRROR, SAME] : [SAME], say: !good ? `Na ${at(i, j)} je ${q(letter)}. ${!words[j] ? `Preko puta bi trebalo mesto ${at(j, i)}, ali <b>reda ${j} nema</b>. ${code("get")} vraća ${code("None")}, a to nije slovo.` : !other ? `Red ${j} postoji, ali je kraći i <b>nema mesto ${i}</b>. ${code("get")} vraća ${code("None")}.` : `Na ${at(j, i)} je ${q(other)}. Slova su različita.`} Dalje se ne ide.` : i === j ? (diag++ ? `${at(i, i)} je na dijagonali, samo sebi par.` : `Mesto ${at(i, i)} je na dijagonali: zamenom reda i kolone ostaje isto. Poređenje uvek uspe.`) : j < i ? (twice++ ? `${at(i, j)} i ${at(j, i)}: ${q(letter)} je već upoređeno, sa druge strane.` : `Sada je na redu ${at(i, j)}, a preko puta je ${at(j, i)}. Taj par je već upoređen, samo sa druge strane. Svako slovo ispod dijagonale ponavlja takvo poređenje.`) : `${at(i, j)} i ${at(j, i)}: oba mesta postoje i na oba je ${q(letter)}.` });
        if (!good) { ok = false; break outer; }
      }
      const total = words.join("").length, waste = words.reduce((s, w, i) => s + Math.min(w.length, i), 0);
      f.push({ done: true, ok, answer: ok, count, upto: [99, 0], hl: ["pub fn valid_word_square"], say: ok ? `Svih ${letters(total)} ima par, pa je odgovor <b>true</b>. ${waste ? `Od ${count} ${plural(count, "poređenja", "poređenja", "poređenja")} je ${waste} bilo ponovljeno, a ${count - 2 * waste} na dijagonali.` : "Ovde nema slova van dijagonale."}` : `Odgovor je <b>false</b>, posle ${count} ${plural(count, "poređenja", "poređenja", "poređenja")}. Slova ukupno ima ${total}.` });
      return f;
    },
    draw(f, { words }) {
      const isNow = (r, c) => f.now && r === f.now[0] && c === f.now[1], isOther = (r, c) => f.now && r === f.now[1] && c === f.now[0];
      const seen = (r, c) => r < f.upto[0] || (r === f.upto[0] && c < f.upto[1]);
      const out = grid(words, (r, c) => (f.done ? (f.ok ? "found" : "seen") : isNow(r, c) ? "active" : isOther(r, c) ? (f.bad ? "compare" : "found") : seen(r, c) ? "seen" : "idle"), (r, c) => (isOther(r, c) ? "compare" : "ghost"));
      out.push(label("cnt", RX, 300, `poređenja: ${f.count}`));
      if (f.done) return [...out, mark.text("v", RX, 80, String(f.ok), { size: 24, cls: "strong" })];
      if (!f.now) return out;
      const [i, j] = f.now, other = words[j]?.[i];
      return [...out, label("a", RX, 60, `mesto ${at(i, j)}`), mark.cell("av", RX, 70, 60, 40, words[i][j], { size: 22, state: "active" }), label("b", RX + 160, 60, `preko puta ${at(j, i)}`), mark.cell("bv", RX + 160, 70, 60, 40, other ?? "nema", { size: other ? 22 : 16, state: f.bad ? "compare" : "found" }), label("v", RX, 140, f.bad ? "nije isto" : i === j ? "isto mesto" : "isto", { size: 16 })];
    },
    article: [
      ["Ideja", `<p>Kolona k nije ništa drugo nego mesta (0, k), (1, k), (2, k) i tako dalje. Ona su već u ulazu, pa ne moraju da se prepisuju. Dovoljno je da se za svako slovo pogleda njegov par preko dijagonale.</p>`],
      ["Zašto je dovoljno krenuti od slova", `
        <p>Petlja obilazi samo mesta na kojima slovo <b>postoji</b>. Prazna se nikad ne ispituju posebno. Zašto to ništa ne propušta?</p>
        <p>Greška je uvek par mesta koja nisu ista. Bar jedno od njih ima slovo, jer su dva prazna mesta ista. Kad petlja stigne do tog slova, pogleda drugo mesto i vidi grešku. Ako je prazno gore, otkriće je odozdo, i obrnuto. Zato je važno da se obiđu <b>obe</b> strane dijagonale.</p>`],
      ["Zamke sa dužinama", `
        <ul><li><b>Nema reda j.</b> Reč je duža od broja reči. Direktno ${code("words[j]")} bi prekinulo program.</li>
        <li><b>Red j je prekratak.</b> Isto se desi sa ${code("words[j].as_bytes()[i]")}.</li>
        <li><b>Preskakanje umesto odbijanja.</b> Uslov „ako mesto preko puta postoji, uporedi“ ne puca, ali za ${q("kos")}, ${q("ok")} vrati true. Kad mesta nema, to je greška, a ne razlog da se nastavi.</li></ul>`],
      ["Složenost", `<p><b>Vreme, O(N)</b>, gde je N ukupan broj slova; za 500 reči od 500 slova to je 250.000 poređenja. Kad je greška rano, poređenja je mnogo manje. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("get", "get")} umesto uglastih zagrada vraća ${code("Option")}, a ${code("and_then")} nastavlja samo ako red postoji. Tako su dva moguća izlaska van niza jedan isti ishod, ${code("None")}.</li>
        <li>${concept("as-bytes", "as_bytes")} je potreban jer tekst u Rustu nema pristup po rednom broju. Slova su engleska, pa je bajt isto što i slovo.</li>
        <li>${concept("any-i-all", "all")} staje na prvom ${code("false")}, i u unutrašnjoj i u spoljnoj petlji.</li></ul>`],
    ],
  };

  // ---------- 3. svaki par jednom ----------
  const GUARD = "if above != below {";
  const pairs = {
    id: "par_jednom", tab: "3. Svaki par jednom", name: "Svaki par jednom", file: "one_per_pair", title: "Prvo prebroj, pa uporedi jednu stranu", height: HEIGHT, best: true, technique: ["Symmetry", "Counting"],
    time: "O(N)", space: "O(1)",
    lead: "Iz samih dužina se izračuna koliko slova ima iznad, a koliko ispod dijagonale. Ako je isto, dovoljno je uporediti samo slova iznad nje.",
    pro: "Dvostruko manje poređenja, a loš oblik najčešće otpadne pre prvog slova", con: "Bez brojanja bi bio pogrešan, a to se iz koda ne vidi na prvi pogled",
    why: [["Zašto je izabrano", "U ispravnom kvadratu najmanje čitanja slova, bez dodatne memorije."], ["Ključ", "Jednak broj sa obe strane znači da ispod nema slova bez para."]],
    frames({ words }) {
      const f = [], n = words.length;
      let above = 0, below = 0, ok = true, count = 0;
      f.push({ rows: 0, above, below, count, hl: ["let (mut above, mut below) = (0, 0);"], say: "Poređenje samo jedne strane ima rupu u rasuđivanju: slovo ispod dijagonale kome gore niko nije par ostalo bi neprimećeno. Zato se prvo broje slova sa obe strane. Za to su dovoljne dužine reči." });
      words.forEach((w, i) => {
        const b = Math.min(w.length, i), a = Math.max(w.length, i + 1) - i - 1;
        above += a; below += b;
        f.push({ rows: i + 1, above, below, count, hl: ["below += word.len().min(i);", "above += word.len().max(i + 1) - (i + 1);"], say: i === 0 ? `Red 0: levo od dijagonale nema mesta, jedno slovo je na njoj, a desno ih je ${a}.` : `Red ${i} ima ${i} ${plural(i, "mesto", "mesta", "mesta")} levo od dijagonale. Reč ${q(w)} od ${w.length === 1 ? "jednog slova" : letters(w.length)} ${b === i ? (i === 1 ? "ga popuni" : "ih popuni sva") : `popuni ${b}`}, a desno ${a ? `ostavi ${a}` : "ne stigne"}.` });
      });
      f.push({ rows: n, above, below, count, sum: true, hl: [GUARD], say: above === below ? `Iznad je ${letters(above)}, ispod isto toliko. ${above ? "Ako sada svako slovo iznad nađe isto ispod, ona ispod su sva potrošena, i nijedno ne može da ostane samo." : "Sva slova su na dijagonali, a tu nema šta da se uporedi."}` : `Iznad je ${letters(above)}, a ispod ${below}. Parovi se zato ne mogu složiti, i odgovor je poznat <b>pre nego što je ijedno slovo pročitano</b>.` });
      if (above !== below) ok = false;
      else outer: for (const [i, w] of words.entries()) for (let j = i + 1; j < w.length; j++) {
        count++;
        const other = words[j]?.[i], good = other === w[j];
        f.push({ rows: n, above, below, count, now: [i, j], bad: !good, hl: count === 1 ? ["let mut right = word.bytes().enumerate().skip(i + 1);", SAME] : [SAME], say: good ? `${at(i, j)} i ${at(j, i)}: na oba je ${q(w[j])}.${count === 1 ? " Time je par završen, i sa druge strane se neće ni gledati." : j === w.length - 1 && i < n - 1 && words.slice(i + 1).every((v, k) => v.length <= i + k + 2) ? " Ni u jednom redu ispod nema više slova desno od dijagonale." : ""}` : `Na ${at(i, j)} je ${q(w[j])}, a ${words[j] ? (other ? `na ${at(j, i)} ${q(other)}` : `red ${j} nema mesto ${i}`) : `reda ${j} nema`}. ${other ? "Slova se razlikuju, pa se staje." : "Broj slova je bio isti, ali ona ne stoje jedna preko puta drugih. Zato i ovde ostaje provera da li mesto postoji."}` });
        if (!good) { ok = false; break outer; }
      }
      f.push({ rows: n, above, below, count, done: true, ok, answer: ok, hl: ["pub fn valid_word_square"], say: ok ? `Odgovor je <b>true</b>, posle ${count} ${plural(count, "poređenja", "poređenja", "poređenja")}. Kad se gleda svako slovo, bilo bi ih ${words.join("").length}.` : `Odgovor je <b>false</b>, posle ${count} ${plural(count, "poređenja", "poređenja", "poređenja")} slova.` });
      return f;
    },
    draw(f, { words }) {
      const isNow = (r, c) => f.now && r === f.now[0] && c === f.now[1], isOther = (r, c) => f.now && r === f.now[1] && c === f.now[0], counting = !f.now && !f.done;
      const passed = (r, c) => f.now && c > r && (r < f.now[0] || (r === f.now[0] && c < f.now[1]));
      const out = grid(words, (r, c) => (f.done ? (f.ok ? "found" : "seen") : counting ? (r >= f.rows ? "idle" : r === c ? "seen" : c > r ? "active" : "compare") : isNow(r, c) ? "active" : isOther(r, c) ? (f.bad ? "compare" : "found") : passed(r, c) || passed(c, r) ? "seen" : "idle"), (r, c) => (isOther(r, c) ? "compare" : "ghost"));
      out.push(label("al", RX, 60, "above, iznad"), mark.cell("av", RX, 70, 70, 40, f.above, { size: 20, state: counting ? "active" : "seen" }), label("bl", RX + 150, 60, "below, ispod"), mark.cell("bv", RX + 150, 70, 70, 40, f.below, { size: 20, state: counting ? "compare" : "seen" }));
      if (f.sum) out.push(label("v", RX, 140, f.above === f.below ? "isto, pa vredi porediti slova" : "različito: odgovor je false", { size: 16 }));
      if (f.now) out.push(label("v", RX, 140, `${at(...f.now)} prema ${at(f.now[1], f.now[0])}: ${f.bad ? "nije isto" : "isto"}`, { size: 16 }));
      if (f.done) out.push(mark.text("v", RX, 150, String(f.ok), { size: 24, cls: "strong" }));
      return [...out, label("cnt", RX, 300, `poređenja slova: ${f.count}`)];
    },
    article: [
      ["Ideja", `<p>Poređenje je isto sa obe strane: ako je (i, j) jednako (j, i), jednako je i obrnuto. To je ${concept("simetrija", "simetrija")}, i pola posla može da se izostavi. Smeta samo to što jednoj strani može da nedostaje slovo. Zato pre poređenja ide kratko brojanje.</p>`],
      ["Zašto je tačno", `
        <p>Neka iznad dijagonale ima A slova, a ispod B. Drugi deo proveri da svako slovo iznad ima isto takvo ispod. Različita mesta iznad vode na različita mesta ispod, pa je time pokriveno tačno A mesta ispod.</p>
        <p>Ako je A = B, pokrivena su sva. Ispod ne ostaje nijedno slovo bez para, dakle nijedno koje petlja nije videla. Ako je A ≠ B, neko sigurno nema par. Dijagonala je sama sebi par i ne broji se.</p>`],
      ["Zašto brojanje samo nije dovoljno", `<p>Za ${q("a")}, ${q("bcd")} je iznad jedno slovo i ispod jedno. Ali iznad je (1, 2), a ispod (1, 0), i ne stoje jedno preko puta drugog. Zato ${concept("get", "get")} ostaje i u drugom delu: brojanje odbacuje većinu loših oblika, a poslednju reč ima provera da mesto postoji.</p>`],
      ["Zamka: jedna strana bez brojanja", `<p>Najčešća pogrešna verzija poredi samo ${code("j > i")}, jer „druga strana je ista“. Za ${q("ko")}, ${q("ok")}, ${q("s")} ona vrati true: slovo ${q("s")} je ispod dijagonale, i niko ga ne pogleda. Taj primer je među ponuđenim ulazima.</p>`],
      ["Složenost", `<p>N je ukupan broj slova. <b>Vreme, O(N)</b>: brojanje čita samo dužine, po jednu za svaku reč, a poređenja ima najviše koliko i slova iznad dijagonale. Za 500 × 500 je to 124.750 umesto 250.000. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li>Dužine su ${code("usize")}, pa ${code("word.len() - i - 1")} kod kratke reči ne bi dalo negativan broj, nego bi prekinulo program. ${code("max(i + 1)")} pre oduzimanja to sprečava.</li>
        <li>${code("enumerate().skip(i + 1)")}, ovim redom: prvo se dodele redni brojevi, pa se preskače. Obrnuto bi brojanje krenulo od nule usred reči. Vidi ${concept("enumerate", "enumerate")}.</li>
        <li>${code("let mut right")}: ${concept("any-i-all", "all")} pomera iterator dok čita, pa on mora da bude promenljiv.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 422, title: "Valid Word Square", difficulty: "Lako", url: "https://leetcode.com/problems/valid-word-square/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: provera da je tabela jednaka sebi presavijenoj po dijagonali je kratka petlja, a tabela sa redovima različite dužine se u tom obliku retko sreće",
      summary: "Da li se svaki red čita isto kao kolona sa istim brojem, kad reči nisu iste dužine.",
      topics: ["Array", "Strings"],
      techniques: ["Counting", "Matrix transpose", "Symmetry"],
      structures: ["Matrix", "String", "Vec"],
      rust: ["any and all", "as_bytes", "enumerate", "get", "push and pop", "zip"],
    },
    input: {
      fields: [{ id: "words", label: "words", size: 40 }],
      presets: [
        { label: "Reči sve kraće, ispravno", values: { words: "korak, ova, rad, a, k" } },
        { label: "LeetCode 1", values: { words: "abcd, bnrt, crmy, dtye" } },
        { label: "LeetCode 2: kraće na kraju", values: { words: "abcd, bnrt, crm, dt" } },
        { label: "LeetCode 3: jedno slovo", values: { words: "ball, area, read, lady" } },
        { label: "Zamka: reč duža od broja reči", values: { words: "kosa, ok, s" } },
        { label: "Zamka: rupa u koloni", values: { words: "sela, eho, l, ao" } },
        { label: "Zamka: reč previše", values: { words: "ko, ok, s" } },
        { label: "Isti broj sa obe strane, pogrešna mesta", values: { words: "a, bcd" } },
      ],
      parse(v) {
        const words = v.words.replace(/["'[\]]/g, "").split(/[,;\s]+/).filter(Boolean);
        if (!words.length || words.length > MAX_N) throw new Error(`words: za prikaz od 1 do ${MAX_N} reči, odvojenih zarezom.`);
        if (words.some((w) => w.length > MAX_L)) throw new Error(`words: za prikaz najviše ${MAX_L} slova po reči.`);
        if (words.some((w) => !/^[a-z]+$/.test(w))) throw new Error("words: dozvoljena su samo mala slova a–z, kao u zadatku.");
        return { words };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), n = 1 + pick(MAX_N), letter = () => "abc"[pick(3)];
        // Dužine koje se ne menjaju kad se tabela presavije: red i ima onoliko slova koliko je redova dužih od i.
        const steps = range(n).map(() => pick(n)).sort((a, b) => a - b), full = (r, c) => Math.max(r, c) < n && (Math.min(r, c) === 0 || r + c <= n - 1 + steps[n - 1 - Math.max(r, c)]);
        const table = range(n).map((r) => range(n).map((c) => (full(r, c) ? letter() : "")));
        for (const r of range(n)) for (const c of range(r)) table[r][c] = table[c][r];
        const words = table.map((row) => { const end = row.indexOf(""); return row.slice(0, end < 0 ? n : end).join(""); }), r = pick(n);
        const kind = pick(5);
        if (kind === 0) words[r] += letter();
        if (kind === 1 && words[r].length > 1) words[r] = words[r].slice(0, -1);
        if (kind === 2) { const c = pick(words[r].length); words[r] = words[r].slice(0, c) + letter() + words[r].slice(c + 1); }
        return { words };
      },
      /** Nezavisno od scena: puna tabela sa tačkama umesto praznih mesta, red po red protiv kolone. */
      valid({ words }, answer) {
        const side = 8, rows = range(side).map((r) => (words[r] ?? "").padEnd(side, "."));
        return answer === rows.every((row, r) => row === rows.map((x) => x[r]).join(""));
      },
    },
    scenes: [task, columns, every, pairs],
    compare: {
      nLabel: "broj reči",
      layouts: [["full", "ispravan kvadrat"], ["stairs", "reči sve kraće"], ["shape", "loša dužina na kraju"], ["random", "nasumična slova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge reči, a u vreme ulazi i oslobađanje ulaza, jednako za sva rešenja. <b>Ispravan kvadrat:</b> n reči od n slova. <b>Reči sve kraće:</b> takođe ispravno, svaka je za slovo kraća. <b>Loša dužina na kraju:</b> ispravan kvadrat kom poslednjoj reči fale dva slova. <b>Nasumična slova:</b> greška je skoro uvek među prvim slovima. Zadatak dozvoljava do 500 reči.",
      verdictTitle: "Izabrano: svaki par jednom",
      verdict(bench, num) {
        const row = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const a = row("full", 500), b = row("full", 100), s = row("shape", 500), r = row("random", 500);
        const names = { columns: "napravi kolone", every_letter: "svako slovo" }, kinds = { full: "ispravan kvadrat", stairs: "reči sve kraće", shape: "loša dužina na kraju", random: "nasumična slova" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.one_per_pair * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[k])} prema ${t(o.one_per_pair)}`)));
        return `<p>Sva tri rešenja su O(N), gde je N ukupan broj slova. Ovo ne traži dodatnu memoriju, a u ispravnom kvadratu čita najmanje slova. Za ispravan kvadrat od 500 reči mu treba ${t(a.one_per_pair)}.</p>
        <ul><li><b>Zašto ne pravljenje kolona:</b> na istom ulazu je ${x(a.columns, a.one_per_pair)} puta sporije, jer svako slovo prepisuje u novu reč. Na nasumičnim slovima je ${x(r.columns, r.one_per_pair)} puta sporije: grešku vidi tek pošto prepiše sve.</li>
        <li><b>Zašto ne svako slovo:</b> takođe bez dodatne memorije, ali svaki par poredi dvaput. Ispravan kvadrat od 100 reči mu uzme ${t(b.every_letter)} prema ${t(b.one_per_pair)}, a od 500 reči ${t(a.every_letter)} prema ${t(a.one_per_pair)}.</li>
        <li><b>Najveća razlika</b> je kad se slova slažu, a dužine ne: ${t(s.one_per_pair)} prema ${t(s.every_letter)} za 500 reči. Brojanje to vidi iz dužina, bez čitanja slova.</li>
        <li><b>Gde izabrano gubi</b>, za više od 3 %: ${loses.length ? `${loses.join("; ")}` : "ni na jednoj merenoj veličini"}. Kad je greška već među prvim slovima, brojanje dužina je posao više. Za n od 4 do 10 redosled poslednja dva rešenja ume i da se promeni između dva merenja.</li></ul>`;
      },
      article: [
        ["Ista provera, tri mesta za grešku", `
          <table><thead><tr><th>rešenje</th><th>poređenja za ispravan kvadrat 500 × 500</th><th>ko proverava dužine</th></tr></thead><tbody>
          <tr><td>napravi kolone</td><td>250.000, i pre toga 250.000 prepisivanja</td><td>poređenje dva spiska</td></tr>
          <tr><td>svako slovo</td><td>250.000</td><td>${code("get")} koji vraća ${code("None")}</td></tr>
          <tr><td>svaki par jednom</td><td>124.750</td><td>brojanje, pa ${code("get")}</td></tr></tbody></table>`],
        ["Šta bi bilo dovoljno na razgovoru za posao", `
          <p>Drugo rešenje je najbolji prvi odgovor: jedan uslov pokriva sve, i lako se objasni. Treće je njegova dorada, i traži dokaz zašto pola tabele sme da se izostavi. Ako taj dokaz nije jasan, dvostruko manje poređenja nije vredno rizika.</p>`],
        ["Kolona je skok kroz memoriju", `
          <p>Poslednja dva rešenja red čitaju redom, a kolonu tako što za svako slovo odu u drugu reč. Svaka reč je zaseban ${code("String")}, pa se prvo pročita gde je, a tek onda slovo. Isto ograničenje se vidi i kod zadatka ${problem("0048", "rotate_image", "Rotate Image")}, gde se tabela transponuje u mestu. Tamo pomaže rad u malim blokovima, kad je redova mnogo.</p>`],
        ["Srodni zadaci", `
          <ul><li><b>${problem("0425", "word_squares", "Word Squares (425)")}</b> traži da se od reči <b>sastave</b> svi ovakvi kvadrati. Tamo su sve reči iste dužine, pa zamki sa oblikom nema.</li>
          <li><b>${problem("0048", "rotate_image", "Rotate Image (48)", "obrni_transponuj")}</b> koristi isto presavijanje po dijagonali, ali menja tabelu umesto da je proverava.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Puna tabela sa razmacima.</b> Sve reči se dopune do iste dužine, pa se porede sva mesta. Ista ideja kao drugo rešenje, uz memoriju za prazna mesta: za 500 reči od kojih jedna ima 500 slova, a ostale po jedno, to je 250.000 mesta umesto 999.</li>
          <li><b>Kolona po kolona</b>, sa pravljenjem samo jedne kolone u isto vreme. To je prvo rešenje sa manje memorije, a staje čim naiđe na lošu kolonu.</li>
          <li><b>Slova ispod dijagonale umesto iznad.</b> Dokaz je isti. Izabrana je gornja strana, jer se greška u prvom redu tako vidi odmah, a ne tek u poslednjem.</li></ul>`],
      ],
    },
  });
})();
