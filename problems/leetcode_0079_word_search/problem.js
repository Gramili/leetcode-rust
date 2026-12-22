// Word Search: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const S = 46, P = 62, BY = 112, WY = 20, HEIGHT = 384;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const WAYS = [[0, 1], [1, 0], [0, -1], [-1, 0]], NAMES = ["desno", "dole", "levo", "gore"];
  const spot = (b, id) => `(${Math.floor(id / b[0].length)}, ${id % b[0].length})`;
  const at = (b, id) => b[Math.floor(id / b[0].length)][id % b[0].length];
  const all = (b) => b.flatMap((row, r) => row.map((_, c) => r * row.length + c));
  /** Susedi redom desno, dole, levo, gore; null je ivica table. */
  const sides = (b, id) => WAYS.map(([dr, dc]) => { const r = Math.floor(id / b[0].length) + dr, c = (id % b[0].length) + dc; return r < 0 || c < 0 || r >= b.length || c >= b[0].length ? null : r * b[0].length + c; });
  const near = (b, id) => sides(b, id).filter((x) => x != null).sort((x, y) => x - y);

  /** Odgovor nezavisno od scena: svi putevi, slovo po slovo. */
  function pathsOf({ board: b, word }, repeat = false) {
    let paths = all(b).filter((id) => at(b, id) === word[0]).map((id) => [id]);
    for (const letter of word.slice(1)) paths = paths.flatMap((p) => near(b, p.at(-1)).filter((id) => at(b, id) === letter && (repeat || !p.includes(id))).map((id) => [...p, id])).slice(0, repeat ? 400 : Infinity);
    return paths;
  }
  /** Duge pretrage se skrate u sredini; svaki kadar je potpun, pa to sme. */
  const squeeze = (f, most = 40) => {
    if (f.length <= most) return f;
    const head = f.slice(0, most - 16), tail = f.slice(-15), n = f.length - most + 1;
    return [...head, { ...head.at(-1), say: `Ovde je preskočeno ${n} ${plural(n, "korak", "koraka", "koraka")} iste vrste: polje odgovara ili ne, pa napred ili nazad. Nastavlja se od kraja pretrage.` }, ...tail];
  };

  // ---------- zajedničko crtanje ----------
  const MAIN = 220, SIDE = 590;
  const left = (b, mid, step, size) => mid - (b[0].length * step - (step - size)) / 2;
  /** Reč na vrhu; `done` slova su pročitana, `cur` se traži. */
  function wordRow(word, f, letters = word) {
    const x0 = W / 2 - (word.length * 38 - 6) / 2;
    return [...letters].map((c, i) => mark.cell("w" + i, x0 + i * 38, WY, 32, 34, c, { size: 18, state: i < (f.done ?? 0) ? "found" : i === f.done && !f.answer && f.answer !== false ? "active" : "idle" }));
  }
  /** Tabla sa putem. `look(id)` vraća stanje ili { state, text }. */
  function grid(b, mid, f, look) {
    const x0 = left(b, mid, P, S), out = [], path = f.path ?? [], cols = b[0].length;
    for (let c = 0; c < cols; c++) out.push(mark.text("col" + c, x0 + c * P + S / 2, BY - 9, c, { anchor: "middle", cls: "label", size: 13 }));
    b.forEach((_, r) => out.push(mark.text("row" + r, x0 - 14, BY + r * P + S / 2 + 5, r, { anchor: "middle", cls: "label", size: 13 })));
    const xy = (id) => [x0 + (id % cols) * P, BY + Math.floor(id / cols) * P];
    for (const id of all(b)) {
      const l = look?.(id), o = typeof l === "string" ? { state: l } : l ?? {}, [x, y] = xy(id);
      out.push(mark.cell("c" + id, x, y, S, S, o.text ?? at(b, id), { size: 20, state: o.state ?? (path.includes(id) ? (f.win ? "found" : id === path.at(-1) ? "active" : "seen") : id === f.bad ? "compare" : "idle") }));
    }
    path.slice(1).forEach((to, i) => {
      const [x1, y1] = xy(path[i]), [x2, y2] = xy(to), dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1), h = S / 2;
      out.push(mark.link("p" + i, x1 + h + dx * (h + 2), y1 + h + dy * (h + 2), x2 + h - dx * (h + 2), y2 + h - dy * (h + 2), { arrow: true, state: f.win ? "found" : "active" }));
    });
    return out;
  }
  /** Mala tabla sa strane: `value(r, c)` daje [tekst, stanje]. */
  function small(b, label, value, guard = false) {
    const T = 34, Q = 38, cols = b[0].length + (guard ? 1 : 0), x0 = SIDE - (cols * Q - 4) / 2;
    const out = [mark.text("sl", SIDE, BY - 9, label, { anchor: "middle", cls: "label", size: 14 })];
    b.forEach((row, r) => { for (let c = 0; c < cols; c++) { const [text, state] = value(r, c); out.push(mark.cell(`s${r}_${c}`, x0 + c * Q, BY + r * Q, T, T, text, { size: 15, state })); } });
    return out;
  }
  const note = (text, x = W / 2) => (text ? [mark.text("note", x, HEIGHT - 12, text, { anchor: "middle", cls: "strong", size: 17 })] : []);

  const END = (b, word, yes) => (yes ? `Reč ${code(word)} postoji na tabli.` : `Reč ${code(word)} ne može da se pročita, pa je odgovor ${code("false")}.`);

  /**
   * Pretraga u dubinu kao niz događaja: ulazak u polje i povlačenje.
   * `tell` daje tekst i istaknute redove, a razlikuje se od scene do scene.
   */
  function walk({ board: b, word }, tell) {
    const f = [], path = [];
    let checks = 0, firstDead = true, firstBack = true;
    const push = (o) => f.push({ path: [...path], done: path.length, checks, ...o });
    const search = (id, k) => {
      if (k === word.length) return true;
      checks++;
      if (id == null || at(b, id) !== word[k] || path.includes(id)) return false;
      path.push(id);
      if (k + 1 === word.length) { push({ ...tell.enter(id, k), hl: tell.hl.enter, say: `Na ${spot(b, id)} je i poslednje slovo, ${code(word[k])}. Ostatak reči je prazan, pa sledeći poziv odmah vraća ${code("true")}.` }); return true; }
      push({ hl: tell.hl.enter, say: `${k ? "" : `Reč može da počne na polju ${spot(b, id)}. `}Slovo ${code(word[k])} odgovara. ${tell.enter(id, k, k < 2 && f.length < 4)} Sledeće se traži ${code(word[k + 1])} na susednim poljima.` });
      if (sides(b, id).some((x) => search(x, k + 1))) return true;
      const why = sides(b, id).map((x, i) => `${NAMES[i]} ${x == null ? "je ivica" : path.includes(x) ? `je ${tell.used}` : `je ${code(at(b, x))}`}`).join(", ");
      const dead = sides(b, id).every((x) => x == null || at(b, x) !== word[k + 1] || path.includes(x));
      path.pop();
      push({ bad: id, hl: tell.hl.leave, say: `${dead ? `Od ${spot(b, id)} se ne može dalje: ${why}, a traži se ${code(word[k + 1])}.` : `Iscrpljeni su svi nastavci preko ${spot(b, id)}.`} ${(dead ? firstDead : firstBack) ? tell.back(id) : `Polje se oslobađa i pretraga se vraća ${k ? "korak unazad" : "na izbor početka"}.`}` });
      if (dead) firstDead = false; else firstBack = false;
      return false;
    };
    push({ hl: tell.hl.start, say: tell.start });
    const yes = all(b).some((id) => search(id, 0));
    push({ win: yes, answer: yes, done: yes ? word.length : 0, text: `odgovor: ${yes}`, hl: tell.hl.start, say: `${yes ? "Put je nađen, pa se ništa dalje ne pretražuje." : "Probana su sva polja kao početak, i nijedno ne vodi do cele reči."} ${END(b, word, yes)} Provereno je ${checks} ${plural(checks, "polje", "polja", "polja")}, računajući i ona van table.` });
    return squeeze(f);
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pročitaj reč idući sa polja na polje", height: HEIGHT,
    lead: "Data je tabla slova <code>board</code> i reč <code>word</code>. Kreni od bilo kog polja i idi gore, dole, levo ili desno. Može li tako da se pročita cela reč, a da se <b>nijedno polje ne upotrebi dvaput</b>?",
    frames(input) {
      const { board: b, word } = input, good = pathsOf(input)[0], f = [];
      f.push({ path: [], done: 0, say: `Traži se reč ${code(word)}. Slova moraju da budu na susednim poljima, a ukoso se ne ide. Početak nije zadat, kao ni smer.` });
      // Najduži put koji propadne, da se vidi zašto mora da postoji povratak.
      let dead = [];
      const go = (p) => { const next = near(b, p.at(-1)).filter((id) => at(b, id) === word[p.length] && !p.includes(id)); if (!next.length && p.length < word.length && p.length > dead.length) dead = p; if (p.length < word.length) next.forEach((id) => go([...p, id])); };
      all(b).filter((id) => at(b, id) === word[0]).forEach((id) => go([id]));
      if (dead.length > 1) f.push({ path: dead, done: dead.length, say: `Zamka: ovaj put ima ${dead.length} ${plural(dead.length, "dobro slovo", "dobra slova", "dobrih slova")}, ali pored ${spot(b, dead.at(-1))} nema slobodnog polja sa slovom ${code(word[dead.length])}. ${good ? "To ne znači da reči nema, nego da negde ranije treba skrenuti drugačije." : "Pre odgovora treba isprobati i sve ostale puteve."}` });
      if (good) for (let k = word.length <= 5 ? 1 : 2; ; k = Math.min(word.length, k + (word.length <= 5 ? 1 : 2))) { f.push({ path: good.slice(0, k), done: k, win: k === word.length, say: k === word.length ? `Svih ${k} slova je pročitano, a nijedno polje nije upotrebljeno dvaput.` : `Dobar put: do sada ${code(word.slice(0, k))}, poslednje polje je ${spot(b, good[k - 1])}.` }); if (k === word.length) break; }
      else {
        const loop = pathsOf(input, true)[0];
        if (loop) { const i = loop.findIndex((id, j) => loop.indexOf(id) !== j); f.push({ path: loop.slice(0, i), bad: loop[i], clash: loop[i], done: i, say: `Kad bi polja smela da se ponove, reč bi postojala: posle ovog puta bi slovo ${code(word[i])} opet bilo na ${spot(b, loop[i])}. To pravilo zabranjuje.` }); }
      }
      f.push({ path: good ?? [], win: !!good, done: good ? word.length : 0, answer: !!good, text: `odgovor: ${!!good}`, say: `${END(b, word, good)} Traži se samo ${code("true")} ili ${code("false")}, ne i sam put.` });
      return f;
    },
    draw: (f, { board: b, word }) => [...wordRow(word, f), ...grid(b, W / 2, f, f.clash != null ? (id) => (id === f.clash ? "compare" : undefined) : undefined), ...note(f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Ovo je osmosmerka u kojoj reč sme da skreće. Staviš prst na neko polje, pa ga pomeraš na susedno, i tako slovo po slovo pročitaš reč. Prst ne sme da se vrati na polje preko kog je već prešao.</p>
        <p>Primeri sa LeetCode-a, svi na istoj tabli:</p>
        <pre>A B C E
S F C S        "ABCCED"  ->  true
A D E E        "SEE"     ->  true
               "ABCB"    ->  false</pre>
        <p>U trećem primeru bi poslednje B moralo da bude ono isto B sa početka, a to nije dozvoljeno.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tabla ima najviše 6 redova i 6 kolona</b>, dakle do 36 polja. To je malo, i dva rešenja to koriste.</li>
        <li><b>Reč ima od 1 do 15 slova.</b></li>
        <li><b>Slova su mala i velika engleska</b>, i razlikuju se: <code>a</code> nije <code>A</code>.</li></ul>
        <p>LeetCode uz zadatak dodaje i pitanje: kako ubrzati pretragu za veće table? Poslednje rešenje je odgovor na to.</p>`],
      ["Zašto ne može pohlepno", `
        <p>Kad pored trenutnog polja ima više polja sa pravim slovom, ne vidi se koje vodi do kraja. Razlika može da se pokaže tek mnogo koraka kasnije. Zato se bira jedno, ide se do kraja, i ako ne uspe, vraća se do poslednjeg raskršća.</p>
        <p>To je ${concept("pretraga-u-dubinu", "pretraga u dubinu")} sa ${concept("vracanje-unazad", "vraćanjem unazad")}. Sva četiri rešenja rade tako. Razlikuju se po tome kako pamte iskorišćena polja i koliko puteva ni ne započnu.</p>`],
      ["Četiri rešenja", `
        <ol><li>Tabela posećenih: posebna tabela pamti gde je put već prošao.</li>
        <li>Oznaka u tabli: slovo na putu se privremeno zameni tačkom.</li>
        <li>Tabla kao broj: svako polje je jedan bit, pa se sva slobodna susedna polja sa pravim slovom nađu odjednom.</li>
        <li>Prvo dostižna polja: pre pretrage se izbace polja sa kojih se do kraja reči sigurno ne stiže.</li></ol>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Polje se ne oslobodi pri povratku.</b> Tada drugi put ne sme preko njega, iako bi smeo, i odgovor ume da bude pogrešno <code>false</code>.</li>
        <li><b>Polja se pamte zauvek, kao kod običnog obilaska.</b> Kad se samo pita da li se do nekog polja stiže, jedno posećivanje je dovoljno. Ovde je bitan <b>ceo put</b>, pa isto polje može da bude loše na jednom putu, a dobro na drugom.</li>
        <li><b>Provera kraja posle provere polja.</b> Ako je reč pročitana na poslednjem slobodnom polju, dalje nema kuda. Prvo treba pitati da li je reč gotova.</li></ul>`],
    ],
  };

  // ---------- 1. tabela posećenih ----------
  const visited = {
    id: "tabela", tab: "1. Tabela posećenih", name: "Tabela posećenih", file: "visited_table", title: "Idi dok može, pa se vrati", height: HEIGHT,
    time: "O(m · n · 3ᵏ)", space: "O(m · n)",
    lead: "Od svakog polja se krene u potragu za rečju. Posebna tabela istog oblika kao tabla pamti preko kojih polja trenutni put prelazi.",
    pro: "Tabla ostaje nepromenjena, a ideja se vidi iz koda", con: "Još jedna tabela, i dve provere po polju",
    why: [["Prednost", "Najbliže opisu: tabla, put i pravilo o ponavljanju stoje odvojeno."], ["Mana", "Za svako polje se čitaju dve tabele."]],
    frames: (input) => walk(input, {
      hl: { start: [".any(|start| search("], enter: ["visited[r][c] = true;", "search(board, visited, next, rest)"], leave: ["visited[r][c] = false;"] },
      used: "već na putu",
      start: `Reč može da počne bilo gde, pa se polja probaju redom, red po red. <code>any</code> staje na prvom od kog se stigne do kraja. Desno je tabela posećenih, i na početku je prazna.`,
      enter: (id, k, first) => (first ? `U tabeli posećenih to polje dobija oznaku, da ga isti put ne bi upotrebio dvaput.` : ""),
      back: () => `Oznaka se briše, jer neki drugi put sme preko tog polja. Bez ovog reda bi polje ostalo zauvek zauzeto.`,
    }),
    draw: (f, { board: b, word }) => [...wordRow(word, f), ...grid(b, MAIN, f), ...small(b, "visited", (r, c) => { const on = f.path.includes(r * b[0].length + c); return [on ? "✓" : "", on ? (f.win ? "found" : "active") : "idle"]; }), mark.text("cnt", SIDE, BY + 4 * 38 + 24, `provereno: ${f.checks}`, { anchor: "middle", cls: "label", size: 15 }), ...note(f.text, SIDE)],
    article: [
      ["Ideja", `
        <p>Pitanje „može li reč da se pročita od ovog polja“ ima jednostavan odgovor: može ako je na polju prvo slovo, i ako od nekog suseda može da se pročita <b>ostatak</b>. Ostatak je kraća reč, pa je to ${concept("rekurzija", "rekurzija")}.</p>
        <p>Funkcija <code>search</code> dobija polje i ostatak reči. Kad je ostatak prazan, sve je pročitano.</p>`],
      ["Pravilo o ponavljanju", `
        <p>Bez njega bi se reč <code>ABA</code> pročitala na samo dva polja, tamo pa nazad. Zato svako polje na putu ima oznaku u tabeli <code>visited</code>.</p>
        <p>Oznaka važi samo dok je polje <b>na trenutnom putu</b>. Čim se pokaže da preko njega ne ide, briše se. Posle povratka je tabela tačno onakva kakva je bila pre ulaska, i sledeći pokušaj kreće čist.</p>`],
      ["Zašto je tačno", `
        <p>Svaki ispravan put počinje na nekom polju i u svakom koraku ide na jednog od četiri suseda. Pretraga proba svaki početak i svakog suseda, a preskače samo polja koja pravilo zabranjuje: van table, sa pogrešnim slovom ili već na putu. Dakle, ako put postoji, biće nađen.</p>`],
      ["Složenost", `
        <p>Neka tabla ima m redova i n kolona, a reč k slova. <b>Vreme, O(m · n · 3ᵏ).</b> Početaka ima m · n. Iz svakog polja na putu se može na najviše <b>tri</b> strane, jer je četvrta ona sa koje se došlo.</p>
        <p>Za tablu 6 × 6 i 15 slova to je na papiru 36 · 3¹⁴, oko 170 miliona. U stvarnosti je mnogo manje: ivice table i pogrešna slova odseku skoro sve. Najgore je kad tabla ima mnogo istih slova, a reč se razlikuje tek na kraju.</p>
        <p><b>Memorija, O(m · n)</b>, za tabelu posećenih. Rekurzija je duboka najviše k.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let [first, rest @ ..] = rest else</code> je ${concept("sabloni-isecaka", "šablon isečka")}: odvoji prvo slovo, a ako ga nema, reč je gotova.</li>
        <li>${concept("get", "<code>get</code>")} vraća <code>None</code> za polje van table, pa granice ne moraju posebno da se proveravaju. <code>and_then</code> nastavlja sa kolonom samo ako red postoji.</li>
        <li>Indeksi su <code>usize</code> i nemaju −1. <code>0.wrapping_sub(1)</code> daje najveći mogući broj, a on je sigurno van table. Obično <code>0 - 1</code> bi u razvojnom režimu prekinulo program.</li>
        <li><code>letter != Some(first)</code> odjednom pokriva i „nema polja“ i „drugo slovo“. Tek ako to prođe, sme da se čita <code>visited[r][c]</code>, i zato je redosled uslova bitan.</li>
        <li>${concept("any-i-all", "<code>any</code>")} prestaje čim jedan smer uspe.</li></ul>`],
    ],
  };

  // ---------- 2. oznaka u tabli ----------
  const marked = {
    id: "oznaka", tab: "2. Oznaka u tabli", name: "Oznaka u tabli", file: "mark_in_board", title: "Pređeno polje postane tačka", height: HEIGHT,
    time: "O(m · n · 3ᵏ)", space: "O(k)",
    lead: "Ista pretraga, ali bez tabele posećenih. Slovo na polju se dok je na putu zameni tačkom. Tačka nije nijedno slovo, pa se polje samo od sebe više ne poklapa.",
    pro: "Jedna tabela i jedna provera po polju; najkraći kod", con: "Menja tablu, pa je mora i uredno vratiti",
    why: [["Prednost", "Pitanja „je li pravo slovo“ i „je li slobodno“ postaju jedno."], ["Mana", "Tri od četiri smera se i dalje proveravaju uzalud."]],
    frames: (input) => walk(input, {
      hl: { start: [".any(|start| search("], enter: ["*cell = '.';", "search(board, next, rest)"], leave: ["board[r][c] = *first;"] },
      used: "tačka",
      start: `Isti redosled kao malopre, ali se tabla sada i menja. Funkcija je dobila tablu u vlasništvo (<code>mut board</code>), pa to sme.`,
      enter: (id, k, first) => (first ? `Umesto njega se upisuje tačka. Kad put kasnije naiđe na to polje, ono neće biti nijedno slovo iz reči, pa otpada bez posebnog uslova.` : "Postaje tačka."),
      back: () => `Slovo se vraća na svoje mesto, iz reference <code>first</code>. Ne mora nigde da se čuva: pošto se polje poklopilo, na njemu je stajalo baš to slovo.`,
    }),
    draw: (f, { board: b, word }) => [...wordRow(word, f), ...grid(b, W / 2, f, (id) => (f.path.includes(id) && f.answer == null ? { text: "·", state: id === f.path.at(-1) ? "active" : "seen" } : undefined)), mark.text("cnt", 24, HEIGHT - 12, `provereno: ${f.checks}`, { cls: "label", size: 15 }), ...note(f.text)],
    article: [
      ["Ideja", `
        <p>Tabela posećenih i tabla imaju isti oblik, i uvek se čitaju zajedno. Zato mogu da se spoje: polje koje je na putu privremeno dobije vrednost koju nijedno slovo nema.</p>
        <p>Provera je posle toga samo jedna: da li na polju stoji traženo slovo. Za polje na putu je odgovor uvek ne, jer tamo stoji tačka.</p>`],
      ["Zašto slovo ne mora da se zapamti", `
        <p>Uobičajen kod pre upisa sačuva staro slovo u promenljivu. Ovde nije potrebno. Do upisa se stiže samo ako je na polju bilo traženo slovo <code>first</code>, pa se pri povratku upiše baš ono.</p>`],
      ["Zašto tačka, a ne nešto drugo", `
        <p>Zadatak kaže da su u tabli i u reči samo slova, pa bilo koji drugi znak može da posluži. Da reč sme da ima i tačke, ovo bi bila greška koja se retko vidi. Kad se uvodi posebna vrednost, uvek treba proveriti da nije dozvoljena u ulazu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · 3ᵏ)</b>, isto kao sa tabelom. Putevi su isti, samo je svaki korak jeftiniji: ${concept("izmena-u-mestu", "izmena u mestu")} štedi jedno čitanje i jedan upis u drugu tabelu.</p>
        <p><b>Memorija, O(k)</b>. Ostaje samo rekurzija, duboka koliko i reč, dakle najviše petnaestak poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>get_mut</code> vraća <code>Option&lt;&amp;mut char&gt;</code>, dakle mesto na koje sme da se piše.</li>
        <li><code>cell.filter(|cell| **cell == *first)</code> zadrži polje samo ako je na njemu pravo slovo. Dve zvezdice idu kroz dve reference: <code>filter</code> daje referencu na ono što je u <code>Option</code>, a to je već referenca.</li>
        <li>Posle <code>*cell = '.'</code> se <code>cell</code> više ne koristi. Zato tabla sme da se preda dalje kao <code>board</code>, iako je <code>cell</code> pokazivao u nju. Kompajler gleda do kog reda se referenca stvarno koristi.</li>
        <li>Pri povratku se polje ponovo nađe preko <code>board[r][c]</code>. Stara referenca ne bi mogla da preživi rekurzivne pozive.</li></ul>`],
      ["Kada ovo ne sme", `
        <p>Ako tablu istovremeno čita još neko, privremene tačke bi videli svi. U Rustu se to vidi već iz potpisa: funkciji treba <code>mut board</code> ili <code>&amp;mut</code>. Kad je tabla zajednička, ostaje tabela posećenih ili sledeće rešenje.</p>`],
    ],
  };

  // ---------- bitovi: zajedničko za 3 i 4 ----------
  /** Pretraga po skupovima. `masks` je spisak skupova polja za svako slovo. */
  function bitWalk(b, letters, masks, f, base, hlStart) {
    const path = [], hl = ["let mut spots = from & mask & free;"], ids = all(b);
    let calls = 0, told = 0;
    const search = (k, from) => {
      if (k === letters.length) { return true; }
      calls++;
      const spots = ids.filter((id) => from.includes(id) && masks[k].includes(id) && !path.includes(id));
      const used = from.filter((id) => masks[k].includes(id) && path.includes(id));
      f.push({ ...base, path: [...path], from: k ? from : [], spots, k, done: k, calls, hl: spots.length ? [...hl, "let spot = spots & spots.wrapping_neg();"] : hl,
        say: `${k ? `Susedi polja ${spot(b, path.at(-1))} su svi bitovi u <code>from</code>.` : "Na početku je dozvoljeno svako polje."} Slovo ${code(letters[k])}${used.length ? ` bi bilo i na ${used.map((id) => spot(b, id)).join(", ")}, ali je to polje već iskorišćeno. ` : " "}${spots.length ? `${used.length ? "Ostaje" : "je na"} ${spots.map((id) => spot(b, id)).join(", ")}.${told++ < 1 ? " Sve tri provere, susedno, pravo slovo i slobodno, urađene su jednim izrazom." : ""} Uzima se ${spots.length > 1 ? "prvo" : "to polje"}${spots.length > 1 ? `, ${spot(b, spots[0])}` : ""}.` : `${used.length ? "Ne ostaje nijedno polje" : "nije ni na jednom od njih"}. Skup je prazan, pa se petlja ni ne izvrši i pretraga se vraća.`}` });
      for (const id of spots) { path.push(id); if (search(k + 1, near(b, id))) return true; path.pop(); }
      return false;
    };
    const yes = search(0, ids);
    return { yes, path, calls, hlStart };
  }
  const bitSide = (b, f) => small(b, f.label, (r, c) => { const id = r * b[0].length + c; if (c === b[0].length) return ["·", "ghost"]; const on = f.set?.includes(id) ?? f.spots?.includes(id); return [on ? "1" : "0", on ? (f.win ? "found" : "compare") : "idle"]; }, true);

  const bits = {
    id: "bitovi", tab: "3. Tabla kao broj", name: "Tabla kao broj", file: "bit_board", title: "Svako polje je jedan bit", height: HEIGHT,
    time: "O(m · n · 3ᵏ)", space: "O(k)",
    lead: "Tabla ima najviše 36 polja, pa skup polja staje u jedan broj od 64 bita. Sva slobodna susedna polja sa pravim slovom dobijaju se sa nekoliko operacija, bez petlje po smerovima.",
    pro: "Pogrešni susedi se ne posećuju; nema tabele za vraćanje", con: "Radi samo dok tabla staje u broj",
    why: [["Prednost", "Posao se plaća samo za polja koja stvarno odgovaraju."], ["Mana", "Još uvek ulazi u puteve za koje se unapred moglo znati da propadaju."]],
    frames(input) {
      const { board: b, word } = input, cells = (c) => all(b).filter((id) => at(b, id) === c), masks = [...word].map(cells), f = [];
      f.push({ path: [], done: null, set: masks[0], label: `maska za ${word[0]}`, calls: 0, hl: ["cells_of[cell as usize] |= 1 << bit;"], say: `Jednim prolazom kroz tablu za svako slovo nastane broj: jedinica stoji na poljima gde je to slovo. Desno je maska za ${code(word[0])}. Tačke su dodatni bit na kraju svakog reda, koji je uvek nula.` });
      const g = [], { yes, path, calls } = bitWalk(b, word, masks, g, { label: "spots" });
      f.push(...squeeze(g, 34));
      f.push({ path, win: yes, done: yes ? word.length : 0, answer: yes, spots: path, label: yes ? "put" : "spots", calls, text: `odgovor: ${yes}`, hl: ["search(&masks, !0, !0, width)"], say: `${yes ? "Posle poslednjeg slova nema više maski, pa je put potpun." : "Svi skupovi su iscrpljeni."} ${END(b, word, yes)} Bilo je ${calls} ${plural(calls, "poziv", "poziva", "poziva")}, a nijedan za pogrešno polje.` });
      return f;
    },
    draw: (f, { board: b, word }) => [...wordRow(word, f), ...grid(b, MAIN, f, f.answer == null ? (id) => (f.set ? (f.set.includes(id) ? "compare" : undefined) : f.spots?.includes(id) ? "compare" : undefined) : undefined), ...bitSide(b, f), mark.text("cnt", SIDE, BY + 4 * 38 + 24, f.calls ? `poziva: ${f.calls}` : "", { anchor: "middle", cls: "label", size: 15 }), ...note(f.text, SIDE)],
    article: [
      ["Ideja", `
        <p>Prethodna rešenja za svako polje pitaju četiri suseda, jednog po jednog, i najčešće dobiju „ne“. Ovde se radi sa <b>celim skupom</b> polja. Skup je broj tipa <code>u64</code> u kom bit 1 znači „polje je u skupu“.</p>
        <p>Presek dva skupa je tada običan <code>&amp;</code>. Tri pitanja za svakog suseda postaju jedan izraz: <code>from &amp; mask &amp; free</code>.</p>`],
      ["Susedi kao pomeranje", `
        <p>Polja su poređana red za redom, pa je desni sused za jedan bit dalje, a donji za širinu reda:</p>
        <pre>near = spot << 1 | spot >> 1 | spot << width | spot >> width</pre>
        <p>Tu je i zamka. Bez dodatka bi kraj jednog reda i početak sledećeg bili susedni bitovi, pa bi put mogao da „procuri“ oko ivice. Zato svaki red ima <b>jedan bit više</b>. Na njemu nikad nema slova, pa ga svaka maska izbaci. Gornja i donja ivica nemaju taj problem: tamo bitovi ispadnu ili padnu na mesta bez slova.</p>`],
      ["Zašto nema vraćanja", `
        <p>Skup slobodnih polja se ne menja u mestu, nego se sledećem pozivu preda nova vrednost, <code>free ^ spot</code>. Pozivalac zadržava svoju. Kad se poziv vrati, nema šta da se popravlja. To je jeftino jer je ceo skup jedan broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · 3ᵏ)</b>, jer najgori slučaj ima isto toliko puteva. Manji je samo posao po koraku: petlja se izvrši onoliko puta koliko ima polja koja odgovaraju, a često nijednom.</p>
        <p><b>Memorija, O(k)</b>, za maske slova i rekurziju. Tabela <code>cells_of</code> ima uvek 128 brojeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>spots &amp; spots.wrapping_neg()</code> ostavi samo najnižu jedinicu. Zašto, objašnjeno je na stranici ${concept("trailing-zeros-i-count-ones", "trailing_zeros i count_ones")}.</li>
        <li><code>!0</code> je broj sa svim jedinicama: na početku su sva polja dozvoljena i sva slobodna.</li>
        <li><code>(0..).step_by(width)</code> daje prvi bit svakog reda, a <code>row.iter().zip(at..)</code> redne brojeve bitova unutar reda. Sa ${concept("zip", "<code>zip</code>")} nema ručnog računanja indeksa.</li>
        <li><code>assert!</code> na početku jasno kaže dokle rešenje važi. Uz dodatni bit po redu staje tabla do 7 × 8, a zadatak dozvoljava 6 × 6.</li></ul>`],
      ["Isti trik na drugom mestu", `
        <p>Ovako rade i programi za šah: 64 polja su tačno jedan <code>u64</code>, a potezi figura su pomeranja. U ovoj zbirci isto rade <a href="../leetcode_0051_n_queens/index.html">dame</a>, samo što se tamo pamte zauzete kolone i dijagonale.</p>`],
    ],
  };

  // ---------- 4. prvo dostižna polja ----------
  const reach = {
    id: "dostizna", tab: "4. Prvo dostižna polja", name: "Prvo dostižna polja", file: "reachable_first", best: true, technique: ["Depth-first search", "Backtracking", "Pruning"], title: "Izbaci polja sa kojih se ne stiže do kraja", height: HEIGHT,
    time: "O(m · n · 3ᵏ)", space: "O(k)",
    lead: "Pre pretrage se zaboravi pravilo o ponavljanju i od kraja reči unazad izračuna sa kojih polja se uopšte stiže do kraja. Pretraga posle toga gleda samo ta polja.",
    pro: "Većina nemogućih reči otpadne bez ijednog koraka pretrage", con: "Više koda, i radi samo dok tabla staje u broj",
    why: [["Zašto je izabrano", "Najgora granica je ista, ali u merenju skoro ne zavisi od rasporeda slova."], ["Zamka", "Dostižna polja su samo neophodan uslov. Pretraga je i dalje potrebna, jer put bez ponavljanja možda ne postoji."]],
    frames(input) {
      const { board: b, word } = input, cells = (c) => all(b).filter((id) => at(b, id) === c), f = [];
      const kinds = [...new Set(word)].map((c) => ({ c, have: cells(c).length, need: [...word].filter((x) => x === c).length }));
      const lack = kinds.find((x) => x.need > x.have), base = { path: [], letters: word, kinds };
      f.push({ ...base, done: null, hl: ["cells_of[cell as usize] |= 1 << bit;"], say: "Kao i malopre, za svako slovo se zapamti skup polja na kojima stoji. Desno piše koliko puta reč traži slovo i koliko ga tabla ima." });
      if (lack) return [...f, { ...base, lack: lack.c, done: null, answer: false, text: "odgovor: false", hl: ["if *cells == 0 {"], say: `Slovo ${code(lack.c)} treba ${lack.need} ${plural(lack.need, "put", "puta", "puta")}, a tabla ga ima ${lack.have ? `samo ${lack.have}×` : "nijednom"}. ${END(b, word, false)} Nijedan put nije ni započet.` }];
      f.push({ ...base, done: null, ok: true, hl: ["*cells &= *cells - 1;"], say: `Prva provera: svako slovo reči potroši po jedan bit iz svog skupa. Svih slova ima dovoljno, pa reč na osnovu broja slova može da postoji.` });
      const a = cells(word[0]).length, z = cells(word.at(-1)).length, turned = z < a, letters = turned ? [...word].reverse().join("") : word;
      f.push({ ...base, letters, done: null, hl: ["if letters.last().map(rarity)", ...(turned ? ["letters.reverse();"] : [])], say: turned ? `Prvo slovo ${code(word[0])} je na ${a} ${plural(a, "polju", "polja", "polja")}, a poslednje ${code(word.at(-1))} na ${z}. Isti put pročitan unazad daje obrnutu reč, pa se traži ${code(letters)}: manje je početaka.` : `Prvo slovo nije češće od poslednjeg (${a} prema ${z}), pa reč ostaje kako jeste. U suprotnom bi se tražila unazad, jer isti put važi u oba smera.` });
      const masks = []; let next = null;
      for (let k = letters.length - 1; k >= 0; k--) {
        const mine = cells(letters[k]), keep = next ? mine.filter((id) => near(b, id).some((x) => next.includes(x))) : mine, out = mine.filter((id) => !keep.includes(id));
        masks[k] = keep;
        f.push({ ...base, letters, done: k, back: k, set: keep, out, hl: ["let cells = cells_of[usize::from(letter)] & reach;", "reach = around(cells, width);"], say: next ? `Slovo ${code(letters[k])}: zadržavaju se samo polja pored nekog dobrog polja za sledeće slovo. ${keep.length ? `Ostaje ${keep.map((id) => spot(b, id)).join(", ")}.` : "Ne ostaje nijedno, pa su prazni i svi skupovi pre ovog."}${out.length ? ` Otpada ${out.map((id) => spot(b, id)).join(", ")}${f.some((x) => x.out?.length) ? "." : ": odatle se do kraja reči ne stiže ni kad bi polja smela da se ponavljaju."}` : ""}` : `Druga provera ide od poslednjeg slova unazad. Za ${code(letters[k])} su dobra sva polja na kojima stoji: ${keep.map((id) => spot(b, id)).join(", ")}. Njihovi susedi su jedina mesta na kojima sme da bude slovo pre njega.` });
        next = keep;
      }
      const g = [], { yes, path, calls } = masks[0].length ? bitWalk(b, letters, masks, g, { ...base, letters }) : { yes: false, path: [], calls: 0 };
      f.push(...squeeze(g, 24));
      f.push({ ...base, letters, path, calls, win: yes, done: yes ? word.length : null, answer: yes, text: `odgovor: ${yes}`, hl: ["search(&masks, !0, !0, width)"], say: `${yes ? `${turned ? "Nađen je obrnut put, a to je isti put." : "Put je potpun."}` : calls ? "Pretraga nije našla put bez ponavljanja." : "Prva maska je prazna, pa pretraga staje na prvom pozivu."} ${END(b, word, yes)}${calls ? ` Bilo je ${calls} ${plural(calls, "poziv", "poziva", "poziva")}.` : ""}` });
      return f;
    },
    draw(f, { board: b, word }) {
      const look = f.answer != null ? undefined : (id) => (f.set ? (f.set.includes(id) ? "found" : f.out.includes(id) ? "compare" : "dim") : f.spots?.includes(id) ? "compare" : undefined);
      const row = f.back == null ? wordRow(word, f, f.letters) : wordRow(word, { done: null }, f.letters).map((m, i) => ({ ...m, state: i === f.back ? "active" : i > f.back ? "seen" : "idle" }));
      return [...row, ...grid(b, MAIN, f, look), mark.text("sl", SIDE, BY - 9, "slovo: treba / ima", { anchor: "middle", cls: "label", size: 14 }),
        ...f.kinds.slice(0, 6).map(({ c, need, have }, i) => mark.cell("k" + i, SIDE - 70, BY + i * 37, 140, 31, `${c}:  ${need} / ${have}`, { size: 16, state: c === f.lack ? "compare" : f.ok ? "found" : "idle" })), ...note(f.text ?? (f.calls ? `poziva: ${f.calls}` : ""), SIDE)];
    },
    article: [
      ["Ideja", `
        <p>Ono što ovaj zadatak čini teškim je pravilo da se polje ne sme ponoviti. Kad bi smelo, rešenje bi bilo lako: za svako slovo reči bi se pamtio skup polja na kojima može da se stoji, i išlo bi se od slova do slova.</p>
        <p>Zato prvo rešimo <b>lakši zadatak</b>, bez tog pravila. Ako ni tada nema puta, nema ga ni sa pravilom. A ako ga ima, znamo koja polja su uopšte korisna, i prava pretraga gleda samo njih.</p>`],
      ["Tri posla pre pretrage", `
        <ol><li><b>Brojanje.</b> Ako reč ima pet slova A, a tabla četiri, odgovor je odmah <code>false</code>.</li>
        <li><b>Izbor kraja.</b> Put od prvog do poslednjeg slova je isti kao put od poslednjeg do prvog. Kreće se od slova kojeg na tabli ima manje, jer je početaka tada manje.</li>
        <li><b>Dostižnost.</b> Od poslednjeg slova unazad: polje je dobro ako na njemu stoji pravo slovo i ako je pored nekog dobrog polja za sledeće slovo.</li></ol>`],
      ["Zašto dostižnost ide unazad", `
        <p>Pretraga ide napred, pa joj u svakom koraku treba odgovor na pitanje „stiže li se odavde do kraja“. Taj odgovor zavisi od slova koja tek dolaze. Zato se računa od kraja, a pretraga ga posle samo čita.</p>
        <p>Posle toga svako polje iz maske ima bar jednog dobrog suseda za sledeće slovo. Pretraga može da se zaglavi jedino ako je taj sused <b>već iskorišćen</b>.</p>`],
      ["Skrivena provera parnosti", `
        <p>Oboji tablu kao šahovsku. Svaki korak menja boju, pa je posle parnog broja koraka boja ista kao na početku. Ako su prvo i poslednje slovo svako na samo jednom polju, dužina puta između njih ima unapred određenu parnost.</p>
        <p>Obična pretraga to ne zna, i isproba sve puteve pre nego što odustane. Ovde se skupovi sami ređaju po bojama: ako parnost nije dobra, prva maska ostane prazna. U poređenju je to raspored „krajevi zadati“, i tu je razlika najveća.</p>`],
      ["Zašto pretraga i dalje treba", `
        <p>Na tabli <code>AB</code> bi reč <code>ABA</code> prošla dostižnost da brojanje ne postoji: A, B, pa nazad na isto A. Brojanje hvata taj slučaj, ali ne i sve slične. Sa više slova A na drugim krajevima table obe provere prođu, a put ipak ne postoji.</p>
        <p>Zato su provere samo neophodan uslov. One smeju da kažu „sigurno ne“, a „da“ sme da kaže samo pretraga.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · 3ᵏ)</b> u najgorem slučaju. Nijedna poznata provera ga ne uklanja u potpunosti, i za table na kojima se putevi stalno sudaraju sami sa sobom pretraga i dalje može da bude duga. Same provere koštaju O(m · n + k), dakle zanemarljivo.</p>
        <p><b>Memorija, O(k)</b>, za maske i rekurziju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>*cells &amp;= *cells - 1</code> skida najnižu jedinicu. Tako se skup koristi kao brojač: kad je prazan, slova više nema.</li>
        <li><code>letters.last().map(rarity) &lt; letters.first().map(rarity)</code> poredi dva <code>Option</code>. Za praznu reč su oba <code>None</code>, pa nema posebnog slučaja.</li>
        <li><code>count_ones</code> broji polja u skupu, najčešće jednom naredbom procesora.</li>
        <li>Zatvorenje u <code>map</code> menja spoljnu promenljivu <code>reach</code>. To je dozvoljeno, jer je <code>map</code> lenj, a <code>collect</code> ga izvršava redom, po jedno slovo.</li>
        <li>Maske nastaju od kraja, pa ih <code>masks.reverse()</code> vrati u red u kom pretraga čita.</li></ul>`],
    ],
  };

  LC.start({
    number: 79, title: "Word Search", difficulty: "Srednje", url: "https://leetcode.com/problems/word-search/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: reč na tabli slova je igra",
      summary: "Može li reč da se pročita idući po susednim poljima table, bez ponavljanja polja?",
      topics: ["Grid traversal", "Bit manipulation", "Recursion", "Strings"],
      techniques: ["Bitmask", "In-place modification", "Pruning", "Depth-first search", "Backtracking"],
      structures: ["Matrix", "Vec"],
      rust: ["any and all", "flat_map", "get", "let else", "Bit shifts", "Slice patterns", "step_by", "trailing_zeros and count_ones", "wrapping_add", "zip"],
    },
    input: {
      fields: [{ id: "board", label: "board", size: 24 }, { id: "word", label: "word", size: 11 }],
      presets: [
        { label: "Pogrešno skretanje", values: { board: "ACBB, ACAA, AAAC", word: "CAAABB" } },
        { label: "LeetCode 1", values: { board: "ABCE, SFCS, ADEE", word: "ABCCED" } },
        { label: "LeetCode 2", values: { board: "ABCE, SFCS, ADEE", word: "SEE" } },
        { label: "LeetCode 3: polje dvaput", values: { board: "ABCE, SFCS, ADEE", word: "ABCB" } },
        { label: "Kraj reda nije sused", values: { board: "XXA, BXX, XXX", word: "AB" } },
        { label: "Pogrešna parnost", values: { board: "CAA, AAA, AAB", word: "CAAAAB" } },
        { label: "Nema dovoljno slova", values: { board: "AB, BC", word: "ABCBA" } },
      ],
      parse(v) {
        const board = v.board.replace(/["'[\]]/g, "").split(/[,;\s]+/).filter(Boolean).map((r) => [...r]), word = v.word.trim().replace(/"/g, "");
        if (!board.length || board.length > 4 || board[0].length > 5) throw new Error("board: za prikaz od 1 do 4 reda sa najviše 5 slova, odvojena zarezom.");
        if (board.some((r) => r.length !== board[0].length)) throw new Error("Svi redovi table moraju da budu iste dužine.");
        if (!board.flat().every((c) => /[a-zA-Z]/.test(c))) throw new Error("board: dozvoljena su samo engleska slova.");
        if (!/^[a-zA-Z]{1,10}$/.test(word)) throw new Error("word: za prikaz je potrebno od 1 do 10 engleskih slova.");
        return { board, word };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), a = "ABc".slice(0, 1 + int(3)), letter = () => a[int(a.length)];
        const rows = 1 + int(4), cols = 1 + int(5), board = Array.from({ length: rows }, () => Array.from({ length: cols }, letter));
        let word = Array.from({ length: 1 + int(8) }, letter).join("");
        if (rnd() < 0.5) { // reč pročitana sa table
          const path = [int(rows * cols)];
          while (path.length < 8) { const next = near(board, path.at(-1)).filter((id) => !path.includes(id)); if (!next.length) break; path.push(next[int(next.length)]); }
          word = path.map((id) => at(board, id)).join("");
        }
        return { board, word };
      },
      valid: (input, ans) => ans === pathsOf(input).length > 0,
    },
    scenes: [task, visited, marked, bits, reach],
    compare: {
      nLabel: "dužina reči",
      race: [5, 9, 15],
      layouts: [["planted", "obična tabla"], ["corner", "cilj u uglu"], ["ends", "krajevi zadati"]],
      benchNote: "Medijana 9 merenja na istih 500 tabli, <code>cargo run --release</code>, Intel i7-3930K. Tabla je uvek 6 × 6, najveća dozvoljena. <b>Cilj u uglu:</b> skoro sve su A, a traži se AA…AB, sa jednim B u uglu. <b>Krajevi zadati:</b> traži se CA…AB, a put te dužine između C i B ne postoji. <b>Obična tabla:</b> nasumična slova od A do F, a reč postoji.",
      verdictTitle: "Izabrano: prvo dostižna polja",
      verdict(bench, num) {
        const rows = (l) => bench[l], at = (l, n) => rows(l).find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => `${num(v < 1e4 ? Math.round(v / 10) / 100 : Math.round(v / 1e3))} µs`;
        const c = at("corner", 15), e = at("ends", 15), p = at("planted", 15), x = (row, k) => round(row[k] / row.reachable_first);
        const label = { corner: "cilj u uglu", ends: "krajevi zadati", planted: "obična tabla" };
        const names = { visited_table: "tabela posećenih", mark_in_board: "oznaka u tabli", bit_board: "tabla kao broj" };
        const lost = Object.keys(bench).flatMap((l) => rows(l).flatMap((r) => Object.keys(names).filter((k) => r[k] < r.reachable_first * 0.95).map((k) => `${names[k]} za ${r.n} slova, raspored „${label[l]}“ (${round(r[k])} prema ${round(r.reachable_first)} ns)`)));
        return `<p>Sva četiri rešenja imaju istu granicu u najgorem slučaju, pa odlučuje merenje. Na teškim tablama ono najviše dobija: za reč od 15 slova i cilj u uglu traje ${us(c.reachable_first)}, a oznaka u tabli ${us(c.mark_in_board)}, što je ${x(c, "mark_in_board")} puta više.</p>
        <ul><li><b>Zašto ne tabela posećenih:</b> ista pretraga uz skuplji korak. Na običnoj tabli je ${x(p, "visited_table")} puta sporija, a kad put ne postoji ${x(e, "visited_table")} puta.</li>
        <li><b>Zašto ne oznaka u tabli:</b> najkraći je kod i na običnoj tabli je sasvim dovoljna (${round(p.mark_in_board)} prema ${round(p.reachable_first)} ns). Ali kad put ne postoji, isproba sve puteve: ${us(e.mark_in_board)} umesto ${us(e.reachable_first)}.</li>
        <li><b>Zašto ne samo tabla kao broj:</b> brži korak pomaže, ali broj puteva ostaje isti. Za zadate krajeve je još uvek ${x(e, "bit_board")} puta sporija.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde."} Njegova stvarna cena je duži kod i ograničenje na table koje staju u 64 bita.</li></ul>`;
      },
      article: [
        ["Dva načina da se pretraga ubrza", `
          <p><b>Jeftiniji korak.</b> Od prvog do trećeg rešenja broj puteva se ne menja. Menja se samo cena provere jednog polja: dve tabele, jedna tabela, pa nekoliko operacija nad brojem. Takva dobit je uvek samo nekoliko puta.</p>
          <p><b>Manje koraka.</b> Četvrto rešenje preskače puteve koji ne mogu da uspeju. Tu dobit nema gornju granicu i raste sa dužinom reči. Zato se kod ${concept("odsecanje", "odsecanja")} prvo pita koliko grana može da se izbegne, a tek onda koliko brzo se obilaze.</p>`],
        ["Šta pokazuju tri rasporeda", `
          <p>Na <b>običnoj tabli</b> pogrešno slovo odseče skoro svaki put posle koraka ili dva. Tu sva rešenja imaju malo posla, i razlikuju se najviše nekoliko puta.</p>
          <p>Kad su <b>skoro sva slova ista</b>, slovo više ne odseca ništa. Broj puteva raste sa svakim dodatim slovom, i linije prva tri rešenja idu naglo naviše. Izuzetak je 11 slova: put tačno te dužine vodi pravo iz prvog isprobanog ugla do B, pa se često nađe odmah. Izabrano rešenje kreće od jedinog B i odmah ima samo jedan početak.</p>
          <p>Kad su <b>oba kraja zadata</b>, ni to ne bi pomoglo, jer put ne postoji. Dostižnost to vidi bez pretrage.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Razgovor za posao:</b> oznaka u tabli, uz napomenu da se unapred može prebrojati i krenuti od ređeg kraja. Te dve provere imaju malo koda, a na teškim tablama mnogo štede.</li>
          <li><b>Tabla se ne sme menjati:</b> tabela posećenih ili tabla kao broj.</li>
          <li><b>Veća tabla:</b> iste provere, ali sa skupovima kao nizovima brojeva ili običnim tabelama. Ideja ne zavisi od toga da li skup staje u jedan broj.</li>
          <li><b>Mnogo reči na istoj tabli:</b> reči se stave u ${concept("trie", "trie")}, pa se tabla obiđe jednom za sve.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Obilazak u širinu.</b> Mogu da se drže svi delimični putevi odjednom, ali svaki mora da pamti svoja iskorišćena polja. Memorija tada raste kao broj puteva, a ništa se ne dobija. Tako rade provere u testovima.</li>
          <li><b>Samo brojanje ili samo izbor kraja.</b> To su delovi četvrtog rešenja, a ne posebne ideje.</li>
          <li><b>${concept("memoizacija", "Memoizacija")}.</b> Da li se od polja stiže do kraja zavisi i od toga koja su polja već iskorišćena. Trebalo bi pamtiti odgovor za svaku trojku polje, slovo i skup iskorišćenih, a takvih ima previše i retko se ponove.</li>
          <li><b>Dinamičko programiranje.</b> Bez pravila o ponavljanju bi radilo. Upravo to je provera dostižnosti.</li></ul>`],
      ],
    },
  });
})();
