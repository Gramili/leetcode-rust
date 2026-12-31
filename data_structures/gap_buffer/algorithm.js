// Gap buffer: tekst sa slobodnim prostorom na mestu gde se kuca. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });

  // ---------- tekst iz unosa: `|` je nov red ----------
  const size = (c) => (c.codePointAt(0) < 128 ? 1 : 2);
  const bytes = (list) => list.reduce((s, x) => s + size(x.c ?? x), 0);
  const glyph = (c) => (c === "|" ? "⏎" : c === " " ? "␣" : c);
  const named = (c) => (c === "|" ? "prelom reda" : c === " " ? "razmak" : c);
  const answer = (chars) => `„${chars.map((x) => x.c).join("")}“`;
  const start = (text) => [...text].map((c, i) => ({ id: i, c }));
  const apply = ({ text, steps }) => { const t = [...text]; let at = 0; for (const s of steps) { if (s.go != null) at = s.go; else if (s.type) t.splice(at++, 0, s.type); else t.splice(--at, 1); } return `„${t.join("")}“`; };
  /** Izmene bez skokova: mesto, koliko bajtova je iza njega, i da li je na istom mestu kao prethodna. */
  const edits = ({ text, steps }) => {
    const t = [...text], out = []; let at = 0, group = -1, jumped = true;
    for (const s of steps) {
      if (s.go != null) { jumped ||= s.go !== at; at = s.go; continue; }
      if (jumped) group++;
      jumped = false;
      if (s.type) { out.push({ from: bytes(t.slice(0, at)), tail: bytes(t.slice(at)), group, name: `+ ${glyph(s.type)}` }); t.splice(at++, 0, s.type); }
      else { const c = t[at - 1]; out.push({ from: bytes(t.slice(0, at - 1)), tail: bytes(t.slice(at)), group, name: `− ${glyph(c)}` }); t.splice(--at, 1); }
    }
    return out;
  };

  // ---------- crtež: znak je širok koliko ima bajtova ----------
  const U = 25, X0 = 16;
  const cells = (list, x, y, look, from = 0, idx = true) => { let b = from; return list.map((ch) => { const w = size(ch.c) * U, m = mark.cell(`c${ch.id}`, x + (b - from) * U, y, w - 2, 36, glyph(ch.c), { size: 16, ...(idx ? { sub: String(b) } : {}), state: look(ch) }); b += size(ch.c); return m; }); };
  const head = (f) => [label("top", X0, 24, f.top), strong("cnt", 744, 24, `prepisano bajtova: ${f.moved}`, { anchor: "end" })];

  // ---------- Zadatak ----------
  const BX = 140, BU = 27, ROW = 24;
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Jedno slovo, a pomera se sve iza njega", height: 366,
    lead: "Tekst je niz bajtova, a kuca se usred njega. Za svako slovo mora da se napravi mesto. Slika pokazuje koliko se pri tom pomeri, i zašto se skoro sve to pomera uzalud.",
    article: [
      ["Šta se traži", `
        <p>Tekst sa kursorom, kao u svakom uređivaču, i tri operacije: pomeri kursor, ukucaj znak, obriši znak levo od kursora. U polju za unos ${code("@8")} stavlja kursor iza osmog znaka, ${code("+ćic")} kuca tri slova, a ${code("-")} briše jedno (${code("-3")} tri). Uspravna crta ${code("|")} je prelom reda, a donja crta ${code("_")} razmak pri kucanju.</p>
        <p>O tekstu se ne zna ništa unapred: može da ima milion redova, a može i da bude jedan red od milion znakova, kao datoteka koju je napravio program.</p>`],
      ["Zašto je umetanje skupo", `
        <p>U nizu nema praznog mesta u sredini. Da bi stalo jedno slovo, svi bajtovi iza kursora se pomere za njegovu širinu, a pri brisanju se vrate. Isto važi i za ${concept("vec-insert", "<code>Vec::insert</code>")}. Zbir svih pomeranja je broj otkucanih slova puta dužina ostatka.</p>`],
      ["Ključno zapažanje", `
        <p>Izmene nisu razbacane. Ko kuca, kuca slovo do slova, pa posle prvog pomeranja ostatak teksta stoji baš gde treba i za sledeće slovo, samo za jedno mesto previše levo. Kad bi se ostatak odmah pomerio <b>dalje nego što treba</b>, sledeća slova ne bi pomerala ništa.</p>`],
      ["Znak i bajt nisu isto", `
        <p>U ${concept("string", "<code>String</code>")}-u je tekst zapisan kao UTF-8: slova engleske abecede imaju jedan bajt, a č, ć, š, ž i đ dva. Na slici je zato znak širok koliko ima bajtova. Broj ispod je mesto njegovog prvog bajta, i to je broj koji Rust prima. „Osmi znak“ i „bajt 8“ su isto samo dok se ne pojavi prvo naše slovo.</p>`],
    ],
    frames(input) {
      const chars = start(input.text), all = edits(input), total = all.reduce((s, e) => s + e.tail, 0), groups = all.at(-1).group + 1, f = [];
      const first = all.reduce((m, e) => (m[e.group] == null ? { ...m, [e.group]: e.tail } : m), {}), needed = Object.values(first).reduce((a, b) => a + b, 0);
      f.push({ kind: "text", chars, note: `znakova: ${chars.length}, bajtova: ${bytes(chars)}`, say: `Tekst pre izmena. Znakova je ${chars.length}, a bajtova ${bytes(chars)}. ${bytes(chars) > chars.length ? "Slova od dva bajta su dvostruko šira." : "Ovde su isti brojevi, jer još nema naših slova. Prvo koje se ukuca zauzeće dva mesta."}` });
      f.push({ kind: "bars", n: 1, note: `prva izmena pomera bajtova: ${all[0].tail}`, say: `Prva izmena je na bajtu ${all[0].from}. ${all[0].tail ? `Traka je ostatak teksta iza nje, bajtova: ${all[0].tail}. Svi moraju da se pomere, iako se menja samo jedan znak.` : "Iza nje nema ničega, pa se ništa ne pomera. To je najpovoljniji slučaj."}` });
      if (all.length > 1) f.push({ kind: "bars", n: all.length, note: `izmena: ${all.length}, ukupno pomereno bajtova: ${total}`, say: `Svaka sledeća izmena pomera svoj ostatak iz početka. Ukupno ${total}, a tekst ima samo ${bytes(chars)} bajtova.` });
      f.push({ kind: "bars", n: all.length, groups: true, note: `mesta na kojima se kucalo: ${groups}`, say: all.length > groups ? `Izmena je ${all.length}, ali se kucalo samo na ${groups} ${groups === 1 ? "mestu" : "mesta"}. Istaknute su prve izmene na novom mestu. Sve ostale pomeraju ostatak koji je upravo već pomeren.` : "Ovde je svaka izmena na novom mestu. To je nepovoljan slučaj, i vredi ga zapamtiti: nijedno rešenje koje se oslanja na kucanje na istom mestu tu ne dobija." });
      f.push({ kind: "cost", n: 1, say: "Isto u knjizi od milion bajtova, sa kursorom u sredini: 1.000 otkucanih slova pomeri pola milijarde bajtova." });
      f.push({ kind: "cost", n: 2, needed, say: "Kad bi se ostatak pomerio samo jednom po mestu, za istih 1.000 slova bilo bi dovoljno oko pola miliona. Kucanje je na jednom mestu, pa se to i plati jednom." });
      f.push({ kind: "bars", n: all.length, done: true, groups: true, note: `na kraju treba da piše ${apply(input)}`, answer: apply(input), say: `Tekst na kraju mora da bude ${apply(input)}, i sva rešenja ga dobijaju. Razlikuju se samo po tome koliko su bajtova usput prepisala.` });
      return f;
    },
    draw(f, input) {
      if (f.kind === "text") return [label("t", X0, 90, "širina znaka je broj bajtova, a broj ispod je mesto prvog bajta"), ...cells(f.chars, X0, 120, () => "idle"), strong("note", X0, 220, f.note)];
      if (f.kind === "cost") return [strong("t", 24, 40, "1.000 slova u sredini teksta od milion bajtova"), ...[["ostatak se pomera za svako slovo", 560, "500.000.000", "compare"], ["ostatak se pomera jednom", 4, "oko 500.000", "found"]].slice(0, f.n).flatMap(([name, w, t, state], i) => [label(`n${i}`, 24, 96 + i * 96, name), mark.cell(`b${i}`, 24, 108 + i * 96, w, 36, "", { state }), strong(`v${i}`, 34 + w, 132 + i * 96, t)])];
      const all = edits(input), m = [label("t", X0, 24, "izmena"), label("t2", BX, 24, "ostatak teksta koji se pomera, u bajtovima")];
      all.slice(0, f.n).forEach((e, i) => {
        const y = 38 + i * ROW, fresh = i === 0 || all[i - 1].group !== e.group;
        m.push(mark.text(`n${i}`, X0, y + 16, `${i + 1}. ${e.name}`, { size: 14 }), mark.cell(`b${i}`, BX + e.from * BU, y, Math.max(3, e.tail * BU), ROW - 4, e.tail ? String(e.tail) : "", { size: 13, state: f.done ? (fresh ? "found" : "dim") : f.groups ? (fresh ? "active" : "compare") : "seen" }));
      });
      m.push(strong("note", X0, 354, f.note));
      return m;
    },
  };

  // ---------- 1. String ----------
  const string = {
    id: "string", tab: "1. String", name: "String", file: "string", title: "Jedan niz bajtova, bez ijednog praznog mesta u sredini", height: 210,
    time: "O(n)", space: "O(n)",
    lead: "Tekst je običan <code>String</code>, a kursor je broj. Skok kursora ne košta ništa, a svaka izmena pomera ceo ostatak.",
    pro: "Ceo tekst je u svakom trenutku jedan <code>&str</code>, spreman za pretragu i ispis", con: "Svako slovo pomera sve iza kursora",
    article: [
      ["Ideja", `<p>${code("String::insert")} i ${code("String::remove")} rade tačno ono što treba. Uz tekst se pamti samo mesto kursora, u bajtovima.</p>`],
      ["Šta se dešava unutra", `<p>${code("insert")} pomeri ostatak udesno za širinu znaka, jednim kopiranjem memorije, pa upiše znak. Kopiranje je veoma brzo, na desetine bajtova odjednom, i zato se na kratkom tekstu ne primeti ništa. Dokumentacija ipak piše O(n), i na velikom tekstu se to vidi.</p>`],
      ["Kad je dovoljno", `<ul><li>Polje za unos, poruka, komentar: nekoliko hiljada bajtova.</li><li>Kuca se samo na kraju. Tada je ostatak prazan, pa je i ${concept("push-i-pop", "<code>push</code>")} O(1).</li><li>Tekst se mnogo češće čita nego što se menja.</li></ul>`],
      ["Zamka: mesto usred znaka", `<p>Mesto je u bajtovima, i sme da stoji samo između dva znaka. ${code("insert")} na bajtu 1 u reči „šuma“ prekida program. Zato ${code("move_to")} proverava ${code("is_char_boundary")}, a brisanje prvo sazna koji je znak levo, pa se vrati za <b>njegovu</b> širinu, a ne za jedan.</p>`],
    ],
    frames(input) {
      const t = start(input.text), f = []; let at = 0, moved = 0, id = t.length, typed = false, erased = false;
      const snap = (o) => f.push({ t: [...t], at, moved, hot: null, tail: false, ...o });
      snap({ top: "na početku", hl: ["text: text.to_string(),"], say: `Tekst stoji u jednom komadu, ${bytes(t)} bajtova, bez praznina. Kursor je na početku.` });
      input.steps.forEach((s) => {
        if (s.go != null) { at = s.go; return snap({ top: `kursor iza znaka br. ${s.go}`, hl: ["self.cursor = at;"], say: `Kursor prelazi na bajt ${bytes(t.slice(0, at))}. Menja se jedan broj, a tekst se ne dira.` }); }
        const tail = bytes(t.slice(at)); moved += tail;
        if (s.type) { t.splice(at++, 0, { id, c: s.type }); snap({ top: `kuca se: ${named(s.type)}`, hot: id++, tail: true, hl: ["self.text.insert(self.cursor, c);", "self.cursor += c.len_utf8();"], say: `${tail ? `Iza kursora je bilo bajtova: ${tail}. Svi su pomereni udesno za ${size(s.type)}, pa je upisano ${named(s.type)}.` : `Iza kursora nema ničega, pa je ovo samo dodavanje na kraj.`}${typed ? "" : ` Kursor ide za ${size(s.type)}, koliko taj znak ima bajtova.`}` }); typed = true; }
        else { const [gone] = t.splice(--at, 1); snap({ top: `briše se: ${named(gone.c)}`, tail: true, hl: ["before.chars().next_back()", "self.text.remove(self.cursor);"], say: `Levo od kursora je ${named(gone.c)}, širine ${size(gone.c)}. ${tail ? `Da ne ostane rupa, svih ${tail} bajtova iza njega ide ulevo.` : "Iza njega nema ničega, pa se tekst samo skrati."}${erased || !tail ? "" : " A sledeće slovo će ih vratiti nazad."}` }); erased = true; }
      });
      snap({ top: "kraj", done: true, answer: answer(t), hl: ["pub fn text(&self) -> String {"], say: `Dobijeno je ${answer(t)}. Prepisano je bajtova: ${moved}, za tekst od ${bytes(t)}.` });
      return f;
    },
    draw(f) {
      const x = X0 + bytes(f.t.slice(0, f.at)) * U, after = new Set(f.t.slice(f.at).map((c) => c.id));
      return [...head(f), ...cells(f.t, X0, 80, (c) => (f.done ? "found" : c.id === f.hot ? "active" : f.tail && after.has(c.id) ? "compare" : "idle")), mark.cell("cur", x - 2, 66, 3, 58, "", { state: "active", over: true }), label("cl", X0, 178, `kursor je na bajtu ${bytes(f.t.slice(0, f.at))} · bajtova u tekstu: ${bytes(f.t)}`)];
    },
  };

  // ---------- 2. niz redova ----------
  const lines = {
    id: "redovi", tab: "2. Niz redova", name: "Niz redova", file: "lines", title: "Svaki red je svoj String, pa se pomera samo ostatak reda", height: 330,
    time: "O(dužina reda + broj redova)", space: "O(n)",
    lead: "Tekst se podeli na mestima preloma. Izmena dira samo jedan red, a skok u drugi red ne pomera ništa.",
    pro: "I kucanje i skakanje su brzi dok su redovi kratki, a red po broju se nalazi odmah", con: "Jedan ogroman red vraća sve na staro; svaki red je posebno zauzeta memorija",
    article: [
      ["Ideja", `<p>Tekst koji ljudi pišu ima redove od po nekoliko desetina znakova. Ako je svaki svoj ${code("String")}, „sve iza kursora“ znači do kraja reda, a ne do kraja knjige. Mesto se tada zadaje kao red i mesto u redu, što je ionako ono što se vidi na ekranu.</p>`],
      ["Prelom reda", `<p>Znak za nov red se nigde ne čuva: on je granica između dva elementa niza. Kad se ukuca, red se podeli sa ${code("split_off")}, a svi redovi ispod se u nizu pomere za jedan. Pomeraju se samo njihovi opisi (pokazivač, dužina i kapacitet, 24 bajta po redu), a ne slova. Brisanje preloma radi obrnuto i spoji dva reda.</p>`],
      ["Zašto je dobro za skakanje", `<p>Skok na drugo mesto promeni dva broja, i ništa ne mora da se prenese sa starog mesta. Zato je ovo najbolje rešenje kad se izmene rade svuda po tekstu, i to se jasno vidi u <a href="#poredjenje">merenju</a>.</p>`],
      ["Zamka: tekst bez preloma", `<p>JSON ili JavaScript koji je napravio program često je ceo u jednom redu. Tada je niz redova običan ${code("String")} sa jednim elementom. Obrnut slučaj, mnogo kratkih redova, troši memoriju na opise. Uređivač VS Code je baš zbog toga 2018. napustio niz redova: autori opisuju datoteku od 35 MB sa 13,7 miliona redova, koja je u memoriji zauzela oko 600 MB.</p>`],
      ["Zamka: mesto u celom tekstu", `<p>Pretraga ili kompajler često kažu „bajt 120.000“. Da bi se od toga dobio red, sabiraju se dužine svih redova ispred. U ${code("gap")} i u ${code("String")}-u je to već gotovo mesto.</p>`],
    ],
    frames(input) {
      const t = start(input.text), f = []; let at = 0, moved = 0, id = t.length, first = true;
      const rows = () => { const out = [[]]; for (const c of t) if (c.c === "|") out.push([]); else out.at(-1).push(c); return out; };
      const spot = () => { let row = 0, from = 0; for (let i = 0; i < at; i++) if (t[i].c === "|") { row++; from = i + 1; } return { row, col: at - from }; };
      const snap = (o) => f.push({ rows: rows(), ...spot(), moved, hot: null, tail: false, ...o });
      const rest = () => { const { row, col } = spot(); return bytes(rows()[row].slice(col)); };
      snap({ top: "na početku", hl: ["rows: text.split('\\n').map(str::to_string).collect(),"], say: `Tekst je podeljen na mestima preloma. Redova: ${rows().length}. Prelom se ne čuva kao znak, nego je granica između dva reda.` });
      input.steps.forEach((s) => {
        if (s.go != null) { at = s.go; const { row } = spot(); return snap({ top: `kursor iza znaka br. ${s.go}`, hl: ["(self.row, self.col) = (row, col);"], say: `Kursor prelazi u red ${row}. Pamte se dva broja: red i bajt u njemu.` }); }
        const tail = rest(); moved += tail;
        if (s.type === "|") { const { row } = spot(), below = rows().length - row - 1; t.splice(at++, 0, { id: id++, c: "|" }); return snap({ top: "kuca se: prelom reda", tail: true, hl: ["split_off(self.col);", "self.rows.insert(self.row, rest);"], say: `Red ${row} se deli kod kursora: ostatak, ${tail} bajtova, postaje nov red. Redova ispod koji se u nizu pomeraju za jedno mesto: ${below}. Njihova slova se ne diraju.` }); }
        if (s.type) { t.splice(at++, 0, { id, c: s.type }); snap({ top: `kuca se: ${named(s.type)}`, hot: id++, tail: true, hl: ["self.rows[self.row].insert(self.col, c);"], say: `Pomera se samo ostatak ovog reda, bajtova: ${tail}.${first ? " Ostali redovi su na drugim mestima u memoriji i ništa ne primećuju." : ""}` }); first = false; return; }
        const { row, col } = spot(), before = rows();
        if (col === 0) { const joined = bytes(before[row]); moved += joined - tail; t.splice(--at, 1); return snap({ top: "briše se: prelom reda", tail: true, hl: ["let rest = self.rows.remove(self.row);", "push_str(&rest);"], say: `Kursor je na početku reda ${row}, pa se briše prelom. Red ${row} se dopisuje na kraj prethodnog, bajtova: ${joined}.` }); }
        const [gone] = t.splice(--at, 1);
        snap({ top: `briše se: ${named(gone.c)}`, tail: true, hl: ["self.rows[self.row].remove(self.col);"], say: `Briše se ${named(gone.c)}. Ulevo ide samo ostatak reda ${row}, bajtova: ${tail}.` });
      });
      snap({ top: "kraj", done: true, answer: answer(t), hl: ["self.rows.join(\"\\n\")"], say: `Kad zatreba ceo tekst, redovi se spoje: ${answer(t)}. Pri izmenama je prepisano bajtova: ${moved}.` });
      return f;
    },
    draw(f) {
      const m = head(f);
      f.rows.forEach((r, i) => {
        const y = 52 + i * 64, after = new Set(i === f.row ? r.slice(f.col).map((c) => c.id) : []);
        m.push(label(`r${i}`, X0, y + 23, `red ${i}`), ...(r.length ? [] : [mark.cell(`e${i}`, 80, y, 60, 36, "", { state: "ghost" })]), ...cells(r, 80, y, (c) => (f.done ? "found" : c.id === f.hot ? "active" : f.tail && after.has(c.id) ? "compare" : "idle")));
        if (i === f.row) m.push(mark.cell("cur", 78 + bytes(r.slice(0, f.col)) * U, y - 8, 3, 50, "", { state: "active", over: true }));
      });
      return m;
    },
  };

  // ---------- 3. gap buffer ----------
  const MIN_GAP = 4;
  const HG = { bring: "fn bring_gap(&mut self) {", left: "self.buf.copy_within(at..start, end - count);", right: "self.buf.copy_within(end..end + count, start);", write: "copy_from_slice(bytes);", grow: "let gap = MIN_GAP + self.len() / 4;", copy: "bigger.resize(self.start + gap, 0);", go: "pub fn move_to(&mut self, at: usize) {", back: "rposition(|&b| starts_char(b))" };
  const gap = {
    id: "gap", tab: "3. Gap buffer", name: "Gap buffer", file: "gap", title: "Prazan prostor stoji tamo gde se kuca", height: 226, best: true,
    time: "O(1) amortizovano, O(n) posle skoka", space: "O(n)",
    lead: "Tekst je u jednom nizu, ali podeljen na dva dela, a između je rupa. Slovo samo zauzme početak rupe. Kad se kuca negde drugde, rupa se prvo dovede tamo.",
    pro: "Kucanje na jednom mestu ne pomera ništa, ma kakav tekst bio; ceo tekst je u samo dva dela", con: "Skok pa izmena prepisuje sve između starog i novog mesta",
    article: [
      ["Ideja", `<p>Tekst je ${code("buf[..start]")}, pa ${code("buf[end..]")}. Između je rupa, i njen sadržaj nikoga ne zanima. Kucanje upiše bajtove na ${code("start")} i pomeri ${code("start")}. Brisanje samo vrati ${code("start")}: bajtovi ostanu gde su bili, ali sada pripadaju rupi.</p>`],
      ["Zašto je tačno", `<p>Pravilo je da su levo od rupe svi bajtovi pre mesta izmene, a desno svi posle, istim redom. ${code("bring_gap")} čuva to pravilo: ono što je između starog i novog mesta pređe na drugu stranu rupe, a redosled se ne menja. Test ${code("same_as_vec_of_chars")} kroz 30 puta po 2.000 koraka poredi ceo tekst sa običnim ${code("Vec<char>")}.</p>`],
      ["Kursor nije rupa", `<p>Kad se kursor pomeri, rupa ostaje gde jeste. Kreće tek pri prvoj izmeni. Zato šetnja strelicama ili pregled teksta ne košta ništa, a skok napred pa nazad bez izmene takođe. Isto radi i Emacs, u čijem uputstvu piše da se rupa pomera tek pri umetanju ili brisanju, i da zato prva izmena daleko od prethodne ume osetno da zakasni.</p>`],
      ["Rast rupe", `<p>Kad se rupa popuni, pravi se nov niz sa rupom od četvrtine teksta. Da je uvek ista, recimo 16 bajtova, na svakih 16 slova bi se prepisao ceo tekst. Pošto raste sa tekstom, prepisivanje se podeli na sve više slova, pa je slovo u proseku O(1), kao ${concept("udvostrucavanje", "udvostručavanje")} kod ${code("Vec")}-a. Računica je na slici u tabu „Dublje“.</p>`],
      ["Znakovi od više bajtova", `<p>Rupa sme da stoji samo između dva znaka. Za kucanje to važi samo od sebe, jer ${concept("char-from", "<code>char</code>")} kroz ${code("encode_utf8")} uvek da ceo znak, od jednog do četiri bajta. Pri brisanju se ide ulevo dok se ne naiđe na bajt kojim znak počinje: u UTF-8 svaki nastavak ima oblik ${code("10xxxxxx")}.</p>`],
      ["Detalji u Rustu", `<ul><li>Niz je ${code("Vec<u8>")}, a ne ${code("String")}: u rupi su stari bajtovi, i deo njih ume da bude pola znaka, što ${code("String")} ne dozvoljava.</li>
        <li>${concept("copy-within", "<code>copy_within</code>")} pomera deo niza unutar istog niza i dozvoljava preklapanje. Sa dva isečka to ne bi prošlo: isti niz bi bio pozajmljen i za čitanje i za pisanje.</li>
        <li>${code("halves")} vraća oba dela bez kopije, i to je dovoljno za upis u datoteku. ${code("text")} ih spoji, a ${concept("from-utf8", "<code>String::from_utf8</code>")} zatim proveri ceo tekst.</li></ul>`],
    ],
    frames(input) {
      let t = start(input.text), at = 0, g = 0, room = MIN_GAP, moved = 0, id = t.length, erased = false, walked = 0, brought = 0; const f = [];
      const snap = (o) => f.push({ before: t.slice(0, g), after: t.slice(g), room, at, moved, hot: null, went: [], ...o });
      snap({ top: "na početku", hl: ["let mut buf = vec![0; MIN_GAP];"], say: `Rupa od ${MIN_GAP} bajta stoji ispred teksta. Isprekidana mesta su prazna: ono što u njima piše nije deo teksta.` });
      const bring = () => {
        if (at === g) return false;
        const went = at < g ? t.slice(at, g) : t.slice(g, at), n = bytes(went), left = at < g; g = at; moved += n;
        snap({ top: "rupa dolazi do kursora", went: went.map((c) => c.id), hl: [HG.bring, left ? HG.left : HG.right], say: `Pre izmene rupa mora do kursora. Samo ono što je između, bajtova: ${n}, prelazi na ${left ? "desnu" : "levu"} stranu rupe.${brought++ ? "" : " Ostatak teksta se ne dira."}` });
        return true;
      };
      input.steps.forEach((s, k) => {
        if (s.go != null) { at = s.go; return snap({ top: `kursor iza znaka br. ${s.go}`, hl: [HG.go, "self.cursor = at;"], say: at === g ? `Kursor je tačno kod rupe, na bajtu ${bytes(t.slice(0, at))}.` : `Kursor prelazi na bajt ${bytes(t.slice(0, at))}, a rupa <b>ostaje gde jeste</b>.${walked++ ? "" : " Možda će kursor otići dalje pre nego što se išta izmeni."}` }); }
        bring();
        if (s.type) {
          const w = size(s.type);
          if (room < w) { const n = bytes(t); room = MIN_GAP + Math.floor(n / 4); moved += n; snap({ top: "rupa je premala", went: t.map((c) => c.id), hl: [HG.grow, HG.copy], say: `Za ${named(s.type)} treba bajtova: ${w}, a toliko praznih nema. Pravi se nov niz, sa rupom od ${room}, i ceo tekst se prepisuje. Zato rupa raste sa tekstom: da se ovo dešava retko.` }); }
          t.splice(g, 0, { id, c: s.type }); g++; at = g; room -= w;
          const again = k > 0 && input.steps[k - 1].type;
          return snap({ top: `kuca se: ${named(s.type)}`, hot: id++, hl: [HG.write, "self.start = after;"], say: again ? `Sledi ${named(s.type)}, odmah iza prethodnog znaka. Opet nijedan bajt ostatka nije pomeren; prazno je još ${room}.` : `U početak rupe se upisuje ${named(s.type)}, bajtova: ${w}. Ostatak teksta stoji: rupa se samo suzila na ${room}.` });
        }
        const [gone] = t.splice(--g, 1); at = g; room += size(gone.c);
        snap({ top: `briše se: ${named(gone.c)}`, hl: [HG.back, "(self.start, self.cursor) = (at, at);"], say: `Briše se ${named(gone.c)}: rupa se proširi ulevo za ${size(gone.c)}, na ${room}.${erased ? "" : " Ništa se ne pomera, pa čak ni ne briše: isti bajtovi sada pripadaju rupi."}` }); erased = true;
      });
      snap({ top: "kraj", done: true, answer: answer(t), hl: ["pub fn halves(&self) -> (&[u8], &[u8]) {"], say: `Dva dela zajedno daju ${answer(t)}. Prepisano je bajtova: ${moved}, i to samo dok je rupa dolazila do kursora ili rasla. Samo kucanje i brisanje nisu pomerili ništa.` });
      return f;
    },
    draw(f) {
      const look = (c) => (f.done ? "found" : c.id === f.hot ? "active" : f.went.includes(c.id) ? "compare" : "idle"), b = bytes(f.before), y = 84, shift = f.at <= f.before.length ? bytes(f.before.slice(0, f.at)) : b + f.room + bytes(f.after.slice(0, f.at - f.before.length));
      const m = [...head(f), ...cells(f.before, X0, y, look)];
      for (let i = 0; i < f.room; i++) m.push(mark.cell(`g${i}`, X0 + (b + i) * U, y, U - 2, 36, "", { sub: String(b + i), state: "ghost" }));
      m.push(...cells(f.after, X0 + (b + f.room) * U, y, look, b + f.room), mark.cell("cur", X0 + shift * U - 2, y - 14, 3, 58, "", { state: "active", over: true }));
      m.push(label("cl", X0, 184, `rupa: od ${b} do ${b + f.room}, bajtova ${f.room} · tekst: ${b + bytes(f.after)}`));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "bajtova u tekstu",
    layouts: [["kucanje", "kucanje na jednom mestu"], ["skakanje", "skok pre svake izmene"], ["jedan_red", "kucanje, sve u jednom redu"], ["citanje", "ceo tekst kao String"]],
    benchNote: "Prva tri rasporeda su vreme za <b>1.000 izmena</b>, a četvrti za jedno pravljenje celog teksta. Kuca se po 16 slova pa se 16 obriše, u sredini teksta; kod skakanja je svaka izmena na nasumičnom mestu. Redovi imaju od 40 do 80 bajtova, a otprilike svako petnaesto slovo je č ili š. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: gap buffer",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`), one = (x) => t(x / 1000);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brži` : mine / other >= 1.15 ? `${r(mine / other)} puta sporiji` : "otprilike jednako brz");
      const M = 1000000, S = 1000, FILES = [["string", "String"], ["lines", "niz redova"], ["gap", "gap buffer"]];
      const line = (name, row, show) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${show(row[k])}</td>`).join("")}</tr>`;
      const ty = at(bench.kucanje, M), ju = at(bench.skakanje, M), ol = at(bench.jedan_red, M), rd = at(bench.citanje, M), mem = at(bench.memorija, M), sm = at(bench.kucanje, S);
      return `<p>Tekst od ${num(M)} bajtova, vreme po jednoj izmeni:</p>
        <table><thead><tr><th></th>${FILES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${line("kucanje na jednom mestu", ty, one)}${line("isto, sve u jednom redu", ol, one)}${line("skok pre svake izmene", ju, one)}${line("ceo tekst kao String", rd, t)}${line("bajtova memorije po bajtu teksta", mem, (x) => num(Math.round(x * 100) / 100))}</tbody></table>
        <p>Gap buffer je jedini kod koga kucanje ne zavisi ni od dužine teksta ni od toga kako je podeljen na redove. Prema ${code("String")}-u je pri kucanju ${versus(ty.gap, ty.string)}, a prema nizu redova ${versus(ty.gap, ty.lines)}. Kad preloma nema, od niza redova je ${versus(ol.gap, ol.lines)}.</p>
        <ul><li><b>Gde gubi, skakanje:</b> kad je svaka izmena na drugom kraju teksta, gap buffer troši ${one(ju.gap)}, a niz redova ${one(ju.lines)}, dakle ${r(ju.gap / ju.lines)} puta manje. Prema ${code("String")}-u je tada ${versus(ju.gap, ju.string)}. Za tekst sa običnim redovima i izmenama svuda po njemu, na primer zamenu reči na hiljadu mesta, niz redova je bolji izbor.</li>
        <li><b>Gde gubi, ceo tekst odjednom:</b> ${t(rd.gap)} prema ${t(rd.string)} za ${code("String")}. Same dve kopije traju ${t(rd.raw)}; ostalo je provera da su bajtovi ispravan UTF-8. Za upis u datoteku ona nije potrebna.</li>
        <li><b>Kratak tekst:</b> na ${num(S)} bajtova jedno slovo u ${code("String")} košta ${one(sm.string)}, a u gap buffer ${one(sm.gap)}. Obe brojke su mnogo manje od onoga što osoba koja kuca može da primeti, pa je za polje za unos ${code("String")} sasvim dovoljan.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Kod kucanja linija ${code("String")}-a raste srazmerno sa tekstom, jer se pomera pola teksta za svako slovo. Druge dve su ravne. Kod skakanja ravna ostaje samo linija niza redova: rupa mora do novog mesta, a dva nasumična mesta su u proseku udaljena za trećinu teksta. To nije mnogo manje od polovine koju pomera ${code("String")}.</p>
        <p>Gap buffer dakle ne ubrzava izmenu uopšte, nego <b>sledeću izmenu na istom mestu</b>. Dobitak je tačno onoliki koliko se puta kuca pre sledećeg skoka.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>tekst i rad sa njim</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>kratak, ili se piše samo na kraju</td><td>${code("String")}</td></tr>
        <tr><td>kuca se na jednom mestu, oblik teksta nepoznat</td><td>gap buffer</td></tr>
        <tr><td>običan tekst u redovima, izmene svuda, prikaz po redovima</td><td>niz redova</td></tr>
        <tr><td>veoma velik tekst, mnogo kursora, poništavanje izmena</td><td>${page("data_structures/rope", "rope")} ili ${page("data_structures/piece_table", "piece table")}; gotov paket <code>ropey</code> (nije meren ovde)</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>String</th><th>niz redova</th><th>gap buffer</th></tr></thead><tbody>
        <tr><td>nađi reč</td><td>${code("find")}</td><td>${code("find")} u svakom redu; reč preko preloma traži posebno</td><td>pretraži oba dela, i posebno šav između njih; ili prvo pomeri rupu na kraj</td></tr>
        <tr><td>idi na red 5.000</td><td>broj prelome od početka</td><td>odmah</td><td>broj prelome, ili uz tekst čuvaj početke redova</td></tr>
        <tr><td>dva kursora odjednom</td><td>dve izmene</td><td>dve izmene, svaka u svom redu</td><td>rupa putuje između njih za svako slovo</td></tr>
        <tr><td>nalepi 100 KB</td><td>jedno ${code("insert_str")}</td><td>podeli na redove, pa ${code("splice")}</td><td>jednom proširi rupu, pa upiši</td></tr>
        <tr><td>poništi izmenu</td><td colspan="3">spisak izmena sa strane, isti za sva tri; vidi ${page("patterns/command", "Command")}</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema gap buffer. Najbliži je ${concept("vecdeque", "<code>VecDeque</code>")}: i njemu je slobodan prostor usred niza, ali se dodaje samo na krajeve teksta, a ne na mesto kursora. Za velike tekstove postoji paket <code>ropey</code>, rope nad UTF-8 tekstom (nije meren ovde).</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Dva steka.</b> Levo od kursora jedan niz, desno drugi, okrenut naopako. To je gap buffer u dva komada memorije: isti broj prepisanih bajtova, a desni deo ne može da se pročita kao tekst dok se ne okrene. Kako radi, vidi se u pojmu ${concept("dva-steka", "Dva steka")}.</li>
        <li><b>${page("data_structures/rope", "Rope")}.</b> Stablo malih komada teksta. Svaka izmena je O(log n), ma gde bila, ali je koda mnogo više i kursor pri čitanju ide kroz stablo. Ima svoju stranicu, i tamo je i ovaj gap buffer izmeren na istim izmenama.</li>
        <li><b>Piece table.</b> Tekst se nikad ne pomera, nego se pamti spisak delova. Slika je u tabu „Dublje“, a izvedba na stranici ${page("data_structures/piece_table", "Piece table")}.</li>
        <li><b>${code("Vec<char>")}.</b> Znak je uvek četiri bajta, pa nema brige o granicama, ali je memorije do četiri puta više, a pomeranje ostatka ostaje.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const HEX = [["6B", "k"], ["75", "u"], ["C4", "ć"], ["87", "ć"], ["61", "a"]];
  const utf = {
    label: "reč „kuća“ u bajtovima, i kursor iza slova ć", height: 236,
    frames: () => [
      { hot: [], cur: 4, say: "Četiri slova, pet bajtova. Slovo ć su dva bajta, C4 i 87. Kursor stoji iza njega, na bajtu 4." },
      { hot: [3], cur: 3, bad: true, say: "Naivno brisanje vrati kursor za jedan bajt. Nestao je 87, a C4 je ostao sam: pola slova, što nije ispravan tekst. <code>from_utf8</code> to prijavi tek kasnije, kad neko zatraži ceo tekst." },
      { hot: [3], cur: 4, bits: 3, say: "Ispravno: gleda se kako bajt počinje. 87 je binarno 10000111. Početak 10 znači „nastavak znaka“, pa se ide još jedan ulevo." },
      { hot: [2, 3], cur: 2, bits: 2, ok: true, say: "C4 je 11000100. Ne počinje sa 10, dakle ovde znak počinje. Oba bajta prelaze u rupu, a tekst je i dalje ispravan." },
    ],
    draw(f) {
      const m = HEX.map(([h, c], i) => mark.cell(`b${i}`, 120 + i * 100, 70, 92, 46, h, { size: 18, sub: `${i}: ${c}`, state: f.bad && i === 3 ? "ghost" : f.bad && i === 2 ? "compare" : f.ok && f.hot.includes(i) ? "ghost" : f.hot.includes(i) ? "active" : "idle" }));
      m.push(mark.cell("cur", 114 + f.cur * 100, 54, 4, 76, "", { state: "active", over: true }), strong("t", 120, 32, `kursor je na bajtu ${f.cur}`));
      m.push(strong("n", 120, 196, f.bad ? "ostalo je pola slova" : f.ok ? "C4 = 11000100, početak znaka: tu se staje" : f.bits ? "87 = 10000111, nastavak znaka: ide se dalje" : "znakova: 4, bajtova: 5"));
      return m;
    },
  };
  /** Koliko se bajtova prepiše dok se u tekst od 1.000 bajtova ukuca još 1.000 slova. */
  const copied = (next) => { let len = 1000, room = 0, total = 0, times = 0; for (let k = 0; k < 1000; k++) { if (!room) { total += len; times++; room = next(len); } room--; len++; } return { total, times }; };
  const GROW = [["uvek 16 bajtova", copied(() => 16)], ["uvek 64 bajta", copied(() => 64)], ["četvrtina teksta", copied((n) => MIN_GAP + Math.floor(n / 4))]];
  const dots = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const growth = {
    label: "1.000 bajtova teksta, pa još 1.000 otkucanih slova", height: 256,
    frames: () => [
      `Rupa uvek od 16 bajtova: popuni se ${GROW[0][1].times} puta, i svaki put se prepiše ceo tekst. Ukupno ${dots(GROW[0][1].total)} bajtova za hiljadu slova.`,
      `Četiri puta veća rupa, četiri puta manje posla: ${dots(GROW[1][1].total)}. Ali za deset puta duži tekst opet je deset puta gore, jer svako prepisivanje košta više, a dešava se jednako često.`,
      `Rupa od četvrtine teksta popuni se samo ${GROW[2][1].times} puta, uz ${dots(GROW[2][1].total)} prepisanih bajtova. Što je tekst duži, to je duža i pauza do sledećeg prepisivanja, pa je cena po slovu uvek ista.`,
    ].map((say, i) => ({ n: i + 1, say })),
    draw: (f) => GROW.slice(0, f.n).flatMap(([name, g], i) => { const w = Math.max(3, (g.total / GROW[0][1].total) * 470); return [label(`n${i}`, 20, 40 + i * 74, `rupa: ${name}`), mark.cell(`b${i}`, 20, 50 + i * 74, w, 32, "", { state: i === 2 ? "found" : "compare" }), strong(`v${i}`, 30 + w, 72 + i * 74, `${dots(g.total)}, prepisivanja: ${g.times}`)]; }),
  };
  const piece = {
    label: "piece table: tekst „zuta kuca“ koji postaje „žuta kućica“", height: 300,
    frames: () => [
      { add: "", parts: [["o", 0, 9]], say: "Tekst iz datoteke se učita jednom i više se <b>nikad ne menja</b>. Ono što se kuca ide u drugi niz, uvek na kraj. Tekst koji se vidi je spisak delova, za sada samo jedan." },
      { add: "ž", parts: [["a", 0, 1], ["o", 1, 9]], say: "Umesto z treba ž. Slovo ž je dopisano u drugi niz, a spisak sada kaže: jedno slovo odande, pa izvorni tekst od mesta 1." },
      { add: "žćic", parts: [["a", 0, 1], ["o", 1, 7], ["a", 1, 4], ["o", 8, 9]], say: "Umesto drugog c dolazi ćic. Deo izvornog teksta se podelio na dva. Nijedno slovo nije pomereno, a delova je četiri." },
      { add: "žćic", parts: [["a", 0, 1], ["o", 1, 7], ["a", 1, 4], ["o", 8, 9]], all: true, say: "Poništavanje izmena je vraćanje starog spiska, jer oba niza i dalje sadrže sve što je ikad otkucano. Cena je da se mesto u tekstu traži po spisku, pa se delovi u praksi drže u stablu." },
    ],
    draw(f) {
      const SRC = "zuta kuca", used = (k, i) => f.parts.some(([w, a, b]) => w === k && i >= a && i < b), c = (k, s, y) => [...s].map((ch, i) => mark.cell(`${k}${i}`, 180 + i * 40, y, 36, 34, glyph(ch), { size: 16, state: used(k, i) ? (k === "a" ? "active" : "idle") : "dim" }));
      const m = [label("l1", 20, 42, "izvorni tekst"), ...c("o", SRC, 20), label("l2", 20, 102, "otkucano"), ...(f.add ? c("a", f.add, 80) : [label("none", 180, 102, "još ništa")]), label("l3", 20, 166, "spisak delova, redom")];
      let x = 20;
      f.parts.forEach(([k, a, b], i) => { const s = [...(k === "o" ? SRC : f.add)].slice(a, b).map(glyph).join(""), w = Math.max(60, s.length * 13 + 22); m.push(mark.cell(`p${i}`, x, 180, w, 40, s, { size: 17, sub: k === "o" ? "izvor" : "otk.", state: f.all ? "found" : k === "a" ? "active" : "idle" })); x += w + 12; });
      m.push(strong("t", 20, 282, `delova: ${f.parts.length}, pomerenih slova: 0`));
      return m;
    },
  };
  const deep = {
    title: "Gap buffer: granice znakova, rast i rođaci",
    figures: { "Znak od dva bajta": utf, "Zašto rupa raste sa tekstom": growth, "Tekst koji se nikad ne pomera": piece },
    article: [
      ["Čemu služi", `<p>Za svaki niz u koji se mnogo puta zaredom umeće na isto mesto, a to mesto se povremeno promeni. Tekst u uređivaču je najpoznatiji slučaj: Emacs svoj tekst i danas drži ovako. Isti oblik radi i za spisak koraka u montaži ili redova u tabeli, dok se menja jedno po jedno mesto.</p>`],
      ["Analogija", `<p>Polica puna knjiga, na koju treba ubaciti deset novih na isto mesto. Može se za svaku pomeriti sve desno za širinu jedne knjige. A može se jednom napraviti širok razmak, pa deset knjiga samo spustiti u njega. Kad zatreba drugo mesto na polici, prenosi se samo ono što stoji između starog i novog razmaka.</p>`],
      ["Znak od dva bajta", `<p>Sva mesta u kodu su bajtovi, a ljudi broje slova. Greška se ne vidi dok neko ne ukuca č. Test ${code("inside_a_character")} zato traži da kursor usred slova prekine program odmah, a ne tek pri čuvanju. Znak za oko ume da bude i sastavljen: zastava ili slovo sa posebno dodatom kvačicom su više od jednog ${code("char")}, i standardna biblioteka ih ne spaja. Uređivač za to uzima paket kao što je <code>unicode-segmentation</code>.</p>`],
      ["Zašto rupa raste sa tekstom", `<p>Četvrtina je izbor, a ne zakon. Svaki stalan udeo daje O(1) po slovu; veći troši više memorije, a manji češće prepisuje. ${code("Vec")} i ${code("String")} udvostručuju, pa im posle rasta polovina prostora ume da bude prazna; to se vidi i u izmerenoj memoriji.</p>`],
      ["Tekst koji se nikad ne pomera", `<p>Piece table ide korak dalje: ni skok ne pomera ništa. VS Code je 2018. prešao sa niza redova na piece table čiji su delovi u uravnoteženom stablu, i u objavi naveo razloge: manje memorije i brže otvaranje velikih datoteka. Za program u kome je tekst samo jedan od podataka, to je znatno više koda od stotinak redova gap buffer-a.</p>`],
      ["Kako se implementira", `<ol><li>Drži ${code("Vec<u8>")} i dve granice rupe. Kursor čuvaj posebno.</li><li>Svaka izmena prvo pozove ${code("bring_gap")}. Nijedna druga funkcija ne pomera tekst.</li><li>Rupu širi srazmerno tekstu, a novi niz odmah napravi sa rupom na pravom mestu, da se ostatak ne prepisuje dvaput.</li><li>Pri brisanju traži početak znaka, a ne prethodni bajt.</li><li>Testiraj prema ${code("Vec<char>")}, sa našim slovima i sa znakovima od tri i četiri bajta.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> jedan komad memorije i dva dela teksta; čitanje redom je prolaz kroz dva isečka.</li><li><b>Za:</b> nema lošeg oblika teksta: jedan red ili milion redova, isto je.</li><li><b>Protiv:</b> prva izmena posle dalekog skoka se oseti na velikom tekstu.</li><li><b>Protiv:</b> ceo tekst kao ${code("&str")} ne postoji dok se rupa ne skloni na kraj.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/ring_buffer", "Ring buffer")}</b>: i tamo je slobodan prostor na posebnom mestu u nizu, ali se on kreće ukrug i dodaje se samo na krajevima.</li><li><b>${page("rust_patterns/string_capacity", "Reserve String capacity")}</b>: prazan prostor na kraju, unapred, kad se piše samo na kraju.</li><li><b>${page("data_structures/b_tree", "B-tree")}</b>: i rope može da se napravi kao takvo stablo, čiji su listovi komadi teksta.</li><li>Pojmovi: ${concept("string", "String")}, ${concept("copy-within", "copy_within")}, ${concept("from-utf8", "from_utf8")}, ${concept("vec-insert", "Vec::insert")}.</li>
        <li><a href="../piece_table/index.html"><b>Piece table</b></a>: tekst se ne pomera, nego se menja spisak komada; stari spisak je ujedno i undo.</li><li><a href="../../rust_patterns/model_tests/index.html"><b>Test against a simple model</b></a>: kako se struktura proverava prostijom verzijom, i kako se dugačak niz izmena koji pada svede na nekoliko.</li></ul>`],
    ],
  };

  const MAX = 20;
  LC.start({
    title: "Gap buffer", group: "Text buffers", home: "data_structures/index.html", strict: true,
    summary: "Tekst sa praznim prostorom na mestu gde se kuca: slovo ne pomera ništa, a rupa se prenosi tek kad se kuca negde drugde.",
    input: {
      fields: [{ id: "text", label: "tekst (| je nov red)", size: 24 }, { id: "ops", label: "redom: @mesto, +kucaj, -briši", size: 34 }],
      presets: [
        { label: "Dve ispravke, na dva mesta", values: { text: "zuta kuca|reka", ops: "@1 - +ž @8 - +ćic" } },
        { label: "Sve na jednom mestu", values: { text: "dan|noć", ops: "@3 +_i_sada" } },
        { label: "Skok pre svakog slova", values: { text: "aaaa|bbbb", ops: "@9 +x @0 +y @10 +z @1 +w" } },
        { label: "Prelom reda: deli, pa spaja", values: { text: "prvi drugi|treći", ops: "@5 - +| @10 +x @5 -" } },
        { label: "Samo na kraju: String je dovoljan", values: { text: "šum", ops: "@3 +ovi" } },
      ],
      parse(v) {
        const text = v.text.toLowerCase();
        if (!/^[a-zčćžšđ0-9 |]*$/.test(text) || !text) throw new Error("Tekst: slova, cifre, razmak i | za nov red; bar jedan znak.");
        const steps = [], now = [...text]; let at = 0;
        const check = () => { if (bytes(now) > MAX) throw new Error(`Za prikaz tekst najviše ${MAX} bajtova; č, ć, š, ž i đ su po dva.`); if (now.filter((c) => c === "|").length > 3) throw new Error("Za prikaz najviše četiri reda."); };
        check();
        for (const s of v.ops.trim().toLowerCase().split(/\s+/).filter(Boolean)) {
          let m;
          if ((m = /^@(\d+)$/.exec(s))) { at = Number(m[1]); if (at > now.length) throw new Error(`„${s}“: tekst tada ima znakova ${now.length}.`); if (steps.at(-1)?.go != null) steps.pop(); steps.push({ go: at }); continue; }
          if ((m = /^[-−](\d?)$/.exec(s))) { for (let k = Number(m[1] || 1); k > 0; k--) { if (!at) throw new Error(`„${s}“: levo od kursora nema toliko znakova.`); now.splice(--at, 1); steps.push({ erase: true }); } continue; }
          if (!/^\+[a-zčćžšđ0-9_|]+$/.test(s)) throw new Error(`„${s}“ nije ni @mesto, ni +slova, ni -broj. Razmak se kuca kao _.`);
          for (const c of s.slice(1).replaceAll("_", " ")) { now.splice(at++, 0, c); steps.push({ type: c }); check(); }
        }
        if (!steps.some((s) => s.go == null)) throw new Error("Bar jedna izmena, na primer +a.");
        if (steps.length > 13) throw new Error("Za prikaz najviše 13 koraka; svako slovo je jedan.");
        return { text, steps };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), CH = "abcčdešžk |", ch = () => CH[below(CH.length)];
        for (;;) {
          const now = Array.from({ length: 1 + below(12) }, ch), text = now.join(""), steps = []; let at = 0, ok = true;
          for (let k = 2 + below(11); k > 0; k--) {
            const what = rnd();
            if (what < 0.3) { at = below(now.length + 1); if (steps.at(-1)?.go != null) steps.pop(); steps.push({ go: at }); }
            else if (what < 0.5 && at) { now.splice(--at, 1); steps.push({ erase: true }); }
            else { const c = ch(); now.splice(at++, 0, c); steps.push({ type: c }); }
            ok &&= bytes(now) <= MAX && now.filter((c) => c === "|").length <= 3;
          }
          if (ok && steps.some((s) => s.go == null)) return { text, steps };
        }
      },
      /** Nezavisno od scena: levi i desni deo kao dva teksta. */
      valid({ text, steps }, ans) {
        let left = "", right = text;
        for (const s of steps) {
          if (s.go != null) { const all = [...(left + right)]; left = all.slice(0, s.go).join(""); right = all.slice(s.go).join(""); }
          else if (s.type) left += s.type;
          else left = [...left].slice(0, -1).join("");
        }
        return ans === `„${left}${right}“`;
      },
    },
    scenes: [task, string, lines, gap], compare, deep,
  });
})();
