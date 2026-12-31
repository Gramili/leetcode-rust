// TryFrom instead of as: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const LETTERS = ["a", "b", "c", "d"], MAX = 255, STD_ERROR = "out of range integral type conversion attempted";
  const show = (list) => (list.length ? list.join(", ") : "ništa");
  const problem = (n) => `dužina ${n} nije od 1 do 255`;
  const firstBad = (lengths) => lengths.findIndex((n) => n < 1 || n > MAX);

  // ---------- tok bajtova i čitač ----------
  /** Zaglavlja su ono što je upisano u bajt dužine; tekst poruke i su njena slova. */
  const bytesOf = (lengths, headers) => [...headers.flatMap((h, i) => [h, ...Array(lengths[i]).fill(97 + i)]), 0];
  /** Isto što i decode u src/with_as.rs: komadi { from, to, wanted, got }. */
  const cut = (stream) => {
    const out = [];
    let at = 0;
    while (at < stream.length && stream[at] !== 0) { const wanted = stream[at], to = Math.min(stream.length, at + 1 + wanted); out.push({ from: at, to, wanted, got: to - at - 1 }); at = to; }
    return out;
  };
  const read = (lengths) => cut(bytesOf(lengths, lengths.map((n) => n & 255))).map((p) => p.got);
  const X0 = 16, HEAD = 34, END = 24, WIDE = 728;
  /** Mesto svakog bajta na slici: dužina ima stalnu širinu, a tekst prema broju bajtova. */
  const layout = (lengths) => {
    const sum = lengths.reduce((a, b) => a + b, 0) || 1, filled = lengths.filter(Boolean).length, free = WIDE - END - lengths.length * HEAD - filled * 62;
    const parts = [];
    let x = X0, byte = 0;
    for (const n of lengths) { const w = n ? 62 + (free * n) / sum : 0; parts.push({ x, body: x + HEAD, w, n, byte }); x += HEAD + w; byte += 1 + n; }
    const end = { x, byte };
    /** Leva ivica bajta b. */
    const at = (b) => { if (b >= end.byte) return b > end.byte ? end.x + END : end.x; const p = parts.findLast((q) => q.byte <= b); return b === p.byte ? p.x : p.body + (p.w * (b - p.byte - 1)) / p.n; };
    return { parts, end, at };
  };

  // Gore poruke, u sredini pretvaranje, ispod tok i kako ga čitač seče.
  const FROM = { x: 16, y: 104, w: 150, h: 54 }, OP = { x: 236, y: 104, w: 230, h: 54 }, TO = { x: 536, y: 104, w: 208, h: 54 };
  const messages = (lengths, state) => lengths.map((n, i) => mark.cell(`m${i}`, 16 + i * 122, 32, 112, 36, `${n} × ${LETTERS[i]}`, { size: 14, state: state(i) }));
  const board = (f, { lengths }) => {
    const m = [label("l1", 16, 22, "poruke: broj bajtova i slovo"), ...messages(lengths, (i) => (i === f.at ? (f.bad ? "compare" : "active") : i < (f.written ?? 0) ? "seen" : "idle"))];
    m.push(label("l2", 16, 92, "dužina jedne poruke"));
    m.push(...box("from", FROM, f.at == null ? "len()" : `${lengths[f.at]}`, { lines: ["usize"], size: 16, state: f.at == null ? "idle" : "active" }));
    m.push(...box("op", OP, f.op, { lines: [f.opNote], size: 14, state: f.at == null ? "idle" : f.bad ? "compare" : "active" }));
    m.push(...box("to", TO, f.to?.[0] ?? "?", { lines: [f.to?.[1] ?? "bajt za dužinu"], size: 15, state: f.to ? (f.bad ? "compare" : "found") : "idle" }));
    m.push(...wire("w1", FROM, OP, { state: f.at == null ? "idle" : "active" }), ...wire("w2", OP, TO, { state: f.to ? "active" : "idle" }));
    m.push(label("l3", 16, 190, "upisan tok: dužina, pa tekst"));
    const { parts, end, at } = layout(lengths);
    parts.forEach((p, i) => {
      if (i >= (f.headers?.length ?? 0)) return;
      const wrong = f.headers[i] !== p.n;
      m.push(mark.cell(`h${i}`, p.x, 200, HEAD, 36, f.headers[i], { size: 13, state: wrong ? "compare" : "active" }));
      if (p.w) m.push(mark.cell(`b${i}`, p.body, 200, p.w, 36, `${p.n}${LETTERS[i]}`, { size: 13, state: "seen" }));
    });
    if (f.end) m.push(mark.cell("end", end.x, 200, END, 36, "0", { size: 13, state: "active" }));
    if (f.pieces) {
      m.push(label("l4", 16, 266, "kako čitač seče isti tok"));
      f.pieces.forEach((p, i) => {
        const x = at(p.from), w = Math.max(1, at(p.to) - x), t = String(p.got);
        m.push(mark.cell(`p${i}`, x, 276, w, 36, w > t.length * 9 + 4 ? t : "", { size: 13, state: p.good ? "found" : "compare" }));
      });
      if (!f.pieces.length) m.push(mark.text("p_none", 16, 299, "nijedna poruka", { size: 14 }));
    }
    if (f.out) m.push(mark.cell("out", 16, 330, 728, 36, f.out[0], { size: 14, state: f.out[1] }));
    return m;
  };
  const short = (list) => (list.length > 9 ? `${list.slice(0, 9).join(", ")}, još komada: ${list.length - 9}` : show(list));
  /** Kadrovi čitača: komad po komad, a posle četvrtog svi odjednom. */
  const reading = (f, base, lengths, headers) => {
    const stream = bytesOf(lengths, headers), starts = new Set(layout(lengths).parts.map((p) => p.byte));
    const pieces = cut(stream).map((p) => ({ ...p, letter: p.from ? String.fromCharCode(stream[p.from]) : "", good: starts.has(p.from) && lengths[layout(lengths).parts.findIndex((q) => q.byte === p.from)] === p.got }));
    const steps = Math.min(pieces.length, 4);
    for (let i = 0; i < steps; i++) {
      const p = pieces[i], text = !starts.has(p.from);
      f.push({ ...base, pieces: pieces.slice(0, i + 1), hl: ["let wanted = usize::from(*length);", "rest.split_at(wanted.min(rest.len()))"], say: text
        ? i && !starts.has(pieces[i - 1].from) && p.got === p.wanted ? `Opet slovo „${p.letter}“ na mestu dužine, i opet pogrešan komad: ${code(p.got)} bajtova.` : `Sledeći bajt je slovo „${p.letter}“ iz teksta, a čitač ga uzima kao dužinu: ${code(p.wanted)}. ${p.got < p.wanted ? `Ostalo je samo ${code(p.got)} bajtova, pa uzme njih.` : `Uzme toliko bajtova i ide dalje.`}`
        : p.good ? `Čitač nađe dužinu ${code(p.wanted)} i uzme tačno toliko bajtova. Ova poruka je stigla cela.` : `Čitač nađe dužinu ${code(p.wanted)} i uzme toliko bajtova. Ostatak poruke ostaje u toku, a on za to ne zna.` });
    }
    if (pieces.length > steps) f.push({ ...base, pieces, hl: ["while let [length, rest @ ..] = stream {"], say: `Tako ide do kraja: gde čitač stane, taj bajt mu je dužina. Preostalih komada: ${code(pieces.length - steps)}.` });
    return pieces;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dužina poruke u jednom bajtu", height: 330,
    lead: "Poruke idu jedna za drugom kroz istu vezu. Ispred svake stoji jedan bajt koji kaže koliko je duga, a nula na mestu dužine znači kraj.",
    article: [
      ["Šta se tačno traži", `
        <p>Spisak tekstova treba spakovati u niz bajtova iz kog druga strana može da ih izvadi iste. <code>len()</code> vraća <code>usize</code>, ovde broj od 64 bita, a u protokolu za njega postoji samo 8 bita. Dužine od 1 do 255 mogu da se zapišu. Za sve ostale treba reći <b>koja dužina</b> ne može, i ne poslati ništa.</p>`],
      ["Zašto je baš dužina osetljiva", `
        <p>Pogrešno slovo u tekstu kvari jedno slovo. Pogrešna dužina kvari <b>sve posle sebe</b>, jer čitač po njoj zna gde počinje sledeća poruka. Druge oznake nema.</p>`],
      ["Bajtovi, a ne slova", `
        <p><code>len()</code> broji bajtove. Slovo „č“ u UTF-8 zauzima dva, pa tekst od 200 takvih slova ima dužinu 400. Granica zato pukne na srpskom tekstu ranije nego na engleskom, a proba je obično pisana na engleskom.</p>`],
    ],
    frames({ lengths }) {
      const f = [{ say: `Broj poruka: ${code(lengths.length)}. Svaka je ovde jedno slovo ponovljeno više puta, da bi se na slici videlo čiji je koji bajt.` }];
      lengths.forEach((n, i) => {
        const bits = n.toString(2);
        f.push({ at: i, say: n > MAX ? `${code(n)} u binarnom zapisu ima cifara: ${code(bits.length)}. U bajt ih staje 8, pa za ovu dužinu <b>nema mesta</b>.` : n === 0 ? `Prazna poruka. Nula staje u bajt, ali na tom mestu već znači <b>kraj</b>.` : `${code(n)} staje u 8 bita, i nije nula. Ova dužina može da se zapiše.` });
      });
      const bad = firstBad(lengths), ans = bad < 0 ? show(lengths) : problem(lengths[bad]);
      f.push({ all: true, say: `Čitač ima samo taj bajt. Po njemu zna gde se poruka završava, a time i gde počinje <b>svaka sledeća</b>.` });
      f.push({ all: true, out: [bad < 0 ? `čitač treba da dobije: ${ans}` : ans, "found"], answer: ans, say: bad < 0 ? `Sve dužine su od 1 do 255. Druga strana treba da dobije iste poruke: ${code(ans)}.` : `Ovaj spisak ne može da se pošalje. Ispravan odgovor je razlog: ${code(ans)}.` });
      return f;
    },
    draw(f, { lengths }) {
      const ok = (n) => n > 0 && n <= MAX;
      const m = [label("l1", 16, 22, "poruke: broj bajtova i slovo"), ...messages(lengths, (i) => (f.at === i ? (ok(lengths[i]) ? "active" : "compare") : f.all ? (ok(lengths[i]) ? "seen" : "compare") : i < f.at ? "seen" : "idle"))];
      m.push(label("l2", 96, 108, "ne staje", { anchor: "middle" }), label("l3", 200, 108, "bajt za dužinu"));
      const n = f.at == null ? null : lengths[f.at];
      for (let i = 0; i < 10; i++) {
        const v = 2 ** (9 - i), x = i < 2 ? 36 + i * 62 : 200 + (i - 2) * 66, on = n != null && (n & v) > 0;
        m.push(mark.cell(`v${i}`, x, 142, 56, 48, n == null ? "" : on ? "1" : "0", { size: 20, state: n == null ? "idle" : on ? (i < 2 ? "compare" : "active") : i < 2 ? "ghost" : "idle" }), mark.text(`t${i}`, x + 28, 134, v, { anchor: "middle", size: 13 }));
      }
      if (n != null) m.push(mark.text("sum", 200, 222, n > MAX ? `${n} traži i mesto levo od bajta` : n ? `${n} staje` : "0 staje, ali je zauzeta", { size: 15, cls: "strong" }));
      if (f.all) m.push(...box("r1", { x: 200, y: 212, w: 190, h: 50 }, "od 1 do 255", { lines: ["dužina poruke"], state: "found" }), ...box("r0", { x: 410, y: 212, w: 190, h: 50 }, "0", { lines: ["kraj toka"], state: "active" }));
      if (f.out) m.push(mark.cell("out", 16, 282, 728, 36, f.out[0], { size: 15, state: f.out[1] }));
      return m;
    },
  };

  // ---------- 1. as ----------
  const cast = {
    id: "as", tab: "1. as", name: "len() as u8", file: "with_as", title: "Broj koji ne staje postane neki drugi broj", height: 376,
    lead: "Prevodilac traži <code>u8</code>, a <code>as u8</code> ga uvek da. Kad broj ne staje, viši bitovi se odbace, bez greške i bez upozorenja.",
    pro: "Najkraće, i sasvim ispravno dok je svaka dužina u granicama", con: "Izgubljeni deo se ne vidi ni ovde ni kod čitača; pogreši poruka posle, a ne ova",
    article: [
      ["Šta as uradi sa velikim brojem", `
        <p>Iz šireg celog broja u uži zadrži najniže bitove. Za <code>u8</code> je to ostatak pri deljenju sa 256: 300 postane 44, 511 postane 255, a 256 postane <b>0</b>. Dobijen broj je sasvim običan, pa ga niko ne može prepoznati kao pogrešan.</p>`],
      ["Zašto ne pukne odmah", `
        <p><code>as</code> nije račun nego promena tipa, pa ga provera prekoračenja ne pokriva: ni debug izdanje se ne buni. Čitač dobije ispravan bajt dužine, uzme toliko teksta, i tek onda naiđe na slovo tamo gde očekuje dužinu. Slovo „b“ je bajt 98, pa sledeća „poruka“ ima 98 bajtova.</p>
        <p>Ako se dogodi da neki od tih pogrešnih rezova padne baš na početak prave poruke, ostatak toka se opet pročita kako treba. Zato ovakav kvar ume i da se pojavi i da nestane sam.</p>`],
      ["Najgori slučaj je 256", `
        <p>Tada je upisana nula, a nula znači kraj. Čitač uredno završi posao, bez ijedne poruke od tog mesta nadalje. Probaj primer „Tačno 256“.</p>`],
      ["Drugi smer je bezbedan", `
        <p>U <code>decode</code> stoji <code>usize::from(*length)</code>. Svaki <code>u8</code> staje u <code>usize</code>, i <code>From</code> to potvrđuje: kad bi se tip dužine jednog dana promenio u <code>u64</code>, taj red se ne bi preveo. <code>as usize</code> bi se i tada preveo.</p>`],
    ],
    frames({ lengths }) {
      const headers = lengths.map((n) => n & 255), base = { op: "as u8", opNote: "zadrži niskih 8 bita" }, f = [{ ...base, hl: ["pub fn encode(bodies: &[&str]) -> Vec<u8> {"], say: `U potpisu nema greške: ${code("encode")} obećava da svaki spisak može da se spakuje. Dužinu svake poruke treba pretvoriti iz ${code("usize")} u ${code("u8")}.` }];
      lengths.forEach((n, i) => {
        const bad = n !== headers[i];
        f.push({ ...base, at: i, bad, to: [headers[i], "u8"], written: i, headers: headers.slice(0, i + 1), hl: ["out.push(body.len() as u8);"], say: bad ? `${code(`${n} as u8`)} daje ${code(headers[i])}: od ${code(n)} ostane ostatak pri deljenju sa 256.${headers[i] ? "" : " A nula čitaču znači <b>kraj</b>."} U tok ipak ide svih ${code(n)} bajtova teksta.` : n === 0 ? `${code("0 as u8")} je ${code("0")}. Broj je tačan, ali na mestu dužine nula znači kraj.` : `${code(`${n} as u8`)} je ${code(n)}, jer staje. U tok ide dužina, pa tekst.` });
      });
      const all = { ...base, written: lengths.length, headers, end: true };
      f.push({ ...all, hl: ["out.push(0);"], say: `Na kraj ide nula i pakovanje je gotovo. ${headers.some((h, i) => h !== lengths[i]) ? "Nije bilo ni greške ni upozorenja." : "Svaka upisana dužina je tačna."}` });
      const pieces = reading(f, all, lengths, headers), got = pieces.map((p) => p.got), same = show(got) === show(lengths);
      f.push({ ...all, pieces, out: [`čitač je dobio: ${short(got)}`, same ? "found" : "compare"], answer: show(got), hl: ["pub fn decode(mut stream: &[u8]) -> Vec<&[u8]> {"], say: same ? `Čitač je dobio iste dužine koje su poslate. Dok poruke staju u bajt, ovaj kod nema grešku, pa je probe i ne pokažu.` : got.length ? `Poslate su dužine ${code(show(lengths))}, a stiglo je ${code(short(got))}. Kvar se vidi kod čitača, a nastao je kod pošiljaoca${headers.some((h, i) => h !== lengths[i]) ? `, u jednom ${code("as")}` : `: prazna poruka je zapisana kao kraj toka`}.` : `Prva upisana dužina je nula, pa čitač stane odmah. Poslato je ${code(show(lengths))}, a stiglo <b>ništa</b>, i nijedna strana ne prijavljuje grešku.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. u8::try_from ----------
  const checked = {
    id: "tryfrom", tab: "2. u8::try_from", name: "u8::try_from(len)?", file: "with_try_from", title: "Ili isti broj, ili greška", height: 376,
    lead: "<code>u8::try_from</code> vraća <code>Result</code>. Dužina koja ne staje zaustavi pakovanje, pre nego što prvi pogrešan bajt ode.",
    pro: "Jedan red, bez sopstvenog tipa; izmenjen broj ne može da nastane", con: "Zna samo za granice tipa: nulu propusti, a greška ne kaže ni koji je broj bio",
    article: [
      ["Šta je drugačije", `
        <p><code>as</code> ima jedan ishod, a <code>try_from</code> dva: <code>Ok</code> sa <b>istim</b> brojem ili <code>Err</code>. Treći slučaj, „neki drugi broj“, ne postoji. Upitnik grešku odmah predaje pozivaocu, kao na stranici <a href="../question_mark/index.html">Question mark instead of unwrap</a>.</p>`],
      ["Poruka je siromašna", `
        <p>Tip greške je <code>TryFromIntError</code>, i njegov tekst je uvek isti: <i>${STD_ERROR}</i>. Broj koji nije prošao nije sačuvan. Ko čita dnevnik ne zna ni da je reč o dužini poruke. To može da se dopuni sa <code>map_err</code> na mestu poziva.</p>`],
      ["Šta ova provera ne zna", `
        <p>Proverava se granica <b>tipa</b>, a protokol ima i svoje pravilo: nula je zauzeta. <code>u8::try_from(0)</code> je sasvim ispravno <code>Ok(0)</code>. Primer „Prazna poruka“ zato prođe pakovanje, a čitač stane kod nje.</p>`],
      ["Kako se greška vrati u as", `
        <p><code>u8::try_from(n).unwrap_or(u8::MAX)</code> izgleda kao provera, a upiše 255 uz tekst od 300 bajtova. Tok je opet pomeren, sada za 45 bajtova. Zasićenje je dobro za jačinu zvuka ili boju, a za dužinu nije.</p>`],
    ],
    frames({ lengths }) {
      const base = { op: "u8::try_from", opNote: "Result<u8, TryFromIntError>" }, f = [{ ...base, hl: ["pub fn encode(bodies: &[&str]) -> Result<Vec<u8>, TryFromIntError> {"], say: `Potpis sada kaže da pakovanje može i da ne uspe. Pozivalac to mora da obradi.` }], done = [];
      for (const [i, n] of lengths.entries()) {
        const bad = n > MAX;
        if (!bad) done.push(n);
        if (bad) f.push({ ...base, at: i, written: i, headers: [...done], hl: ["let length = u8::try_from(body.len())?;"], say: `Na redu je dužina ${code(n)}. Pre nego što išta upiše, ${code("try_from")} pita da li je broj između 0 i 255.` });
        f.push({ ...base, at: i, bad, to: bad ? ["Err", "TryFromIntError(())"] : [`Ok(${n})`, "isti broj"], written: i, headers: [...done], hl: ["let length = u8::try_from(body.len())?;", ...(bad ? [] : ["out.push(length);"])], say: bad ? `${code(n)} je preko 255, pa stiže ${code("Err")}. Upitnik izlazi iz funkcije, i do sada spakovani bajtovi se odbace.` : n === 0 ? `Nula staje u ${code("u8")}, pa stiže ${code("Ok(0)")}. O tome da nula znači kraj, tip ${code("u8")} ne zna ništa.` : `${code(n)} staje, pa ${code("Ok")} nosi isti taj broj. Ide u tok.` });
        if (bad) { f.push({ ...base, at: i, bad, to: ["Err", "TryFromIntError(())"], written: i, out: [STD_ERROR, "compare"], answer: STD_ERROR, hl: ["use std::num::TryFromIntError;"], say: `Ništa pogrešno nije poslato. Ali poruka je ista za svaki broj i svaki par tipova: ne vidi se ni ${code(n)}, ni da je to dužina poruke.` }); return f; }
      }
      const all = { ...base, written: lengths.length, headers: lengths, end: true };
      f.push({ ...all, hl: ["out.push(0);"], say: `Sve dužine su stale u bajt, i na kraj ide nula. Tok sada čita isti ${code("decode")} kao u prvom rešenju.` });
      const starts = layout(lengths).parts, pieces = cut(bytesOf(lengths, lengths)).map((p, i) => ({ ...p, good: starts[i].byte === p.from })), got = pieces.map((p) => p.got), same = show(got) === show(lengths);
      f.push({ ...all, pieces, out: [`čitač je dobio: ${show(got)}`, same ? "found" : "compare"], answer: show(got), hl: ["Ok(out)"], say: same ? `Čitač je dobio iste dužine. Svaki bajt dužine je jednak pravoj dužini, jer drugačiji nije ni mogao da nastane.` : `Poslato je ${code(show(lengths))}, a čitač je na praznoj poruci stao. Dobijeno: ${code(show(got))}. Broj je pretvoren tačno, a pravilo protokola je ipak prekršeno.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. sopstveni TryFrom ----------
  const own = {
    id: "dogovor", tab: "3. impl TryFrom", name: "TryFrom za sopstveni tip", file: "own_type", title: "Pretvaranje zna i pravilo protokola", height: 376, best: true,
    lead: "<code>Length</code> je bajt od 1 do 255. U njega se ulazi kroz <code>TryFrom</code>, jer ne mora da uspe, a iz njega izlazi kroz <code>From</code>, jer uvek uspeva.",
    pro: "Obe granice na jednom mestu, i greška kaže koji broj nije prošao", con: "Tip, greška i dva impl bloka oko jednog bajta; suvišno kad su granice tačno granice tipa",
    article: [
      ["Dva smera, dva trait-a", `
        <p>Izbor između <code>From</code> i <code>TryFrom</code> nije stvar ukusa. Pitanje je samo: <b>može li neka ulazna vrednost da ne uspe?</b> Iz <code>usize</code> u <code>Length</code> može, pa <code>TryFrom</code>. Iz <code>Length</code> u <code>u8</code> ne može, pa <code>From</code>. Ako <code>From</code> mora da pozove <code>panic!</code> ili da izmisli vrednost, trebalo je napisati <code>TryFrom</code>.</p>`],
      ["Provera koristi gotovu proveru", `
        <p>U telu ne piše 255. Gornju granicu daje <code>u8::try_from</code>, a rukom je dopisano samo ono što tip ne zna: <code>n != 0</code>. Kad bi dužina jednog dana dobila dva bajta, polje bi postalo <code>u16</code>, i prevodilac bi pokazao gde još treba izmena.</p>`],
      ["Greška nosi broj", `
        <p><code>BadLength(300)</code> čuva ono što nije prošlo, pa <code>Display</code> može da napiše rečenicu koju razume i onaj ko nije pisao kod. Koja je to poruka po redu, zna samo <code>encode</code>; ako i to treba, dodaje se tamo, sa <code>map_err</code>.</p>`],
      ["Šta se dobije besplatno", `
        <p>Uz <code>TryFrom&lt;usize&gt;</code> stiže i <code>try_into()</code>, a uz <code>From&lt;Length&gt;</code> i <code>into()</code>. Funkcija koja prima <code>impl TryInto&lt;Length&gt;</code> radi i sa brojem i sa već gotovim <code>Length</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Privatno polje.</b> Kad bi pisalo <code>pub struct Length(pub u8)</code>, svako bi mogao da napiše <code>Length(0)</code>. Van modula to sada daje grešku: konstruktor je privatan (E0603, a E0423 kad je tip uveden sa <code>use</code>). Zašto je to važno, piše na stranici <a href="../parse_dont_validate/index.html">Parse, don't validate</a>.</li>
        <li><b>Oba trait-a za isti par.</b> Ko ima <code>From&lt;u8&gt;</code>, već ima i <code>TryFrom&lt;u8&gt;</code>. Drugi <code>impl</code> daje E0119.</li>
        <li><b><code>as</code> u telu.</b> <code>impl TryFrom</code> koji unutra piše <code>count as u8</code> pre provere vraća grešku na početak, samo bolje skrivenu.</li></ul>`],
    ],
    frames({ lengths }) {
      const base = { op: "Length::try_from", opNote: "Result<Length, BadLength>" }, f = [{ ...base, hl: ["pub struct Length(u8);", "impl TryFrom<usize> for Length {"], say: `Dogovor sa čitačem sada ima svoj tip. Broj postaje ${code("Length")} samo kroz ${code("try_from")}.` }], done = [];
      for (const [i, n] of lengths.entries()) {
        const bad = n < 1 || n > MAX;
        if (!bad) done.push(n);
        if (bad) f.push({ ...base, at: i, written: i, headers: [...done], hl: ["match u8::try_from(count) {"], say: `Na redu je dužina ${code(n)}. Prvo pitanje je da li staje u bajt, a drugo da li je dogovor dozvoljava.` });
        f.push({ ...base, at: i, bad, to: bad ? ["Err", `BadLength(${n})`] : [`Ok(Length(${n}))`, "u tok ide u8::from"], written: i, headers: [...done], hl: bad ? ["_ => Err(BadLength(count)),"] : ["Ok(n) if n != 0 => Ok(Length(n)),", "out.push(u8::from(length));"], say: bad ? (n ? `${code("u8::try_from")} odbije ${code(n)}, pa se ide na drugu granu. Broj ostaje sačuvan u ${code("BadLength")}.` : `Nula prođe ${code("u8::try_from")}, ali ne i uslov ${code("n != 0")}. Pravilo protokola je ovde deo pretvaranja.`) : i ? `${code(n)} je u granicama, i postaje ${code(`Length(${n})`)}.` : `${code(n)} je od 1 do 255, pa postaje ${code(`Length(${n})`)}. Nazad u bajt ide kroz ${code("u8::from")}, bez nove provere.` });
        if (bad) { const ans = problem(n); f.push({ ...base, at: i, bad, to: ["Err", `BadLength(${n})`], written: i, out: [ans, "found"], answer: ans, hl: ['write!(f, "dužina {} nije od 1 do 255", self.0)'], say: `Pošiljalac odmah zna šta nije u redu: ${code(ans)}. Čitač nije dobio nijedan bajt, pa nema šta ni da pogreši.` }); return f; }
      }
      const all = { ...base, written: lengths.length, headers: lengths, end: true };
      f.push({ ...all, hl: ["out.push(0);"], say: `Nula sa kraja je sada jedina nula na mestu dužine: ${code("Length")} je ne može imati.` });
      const pieces = cut(bytesOf(lengths, lengths)).map((p) => ({ ...p, good: true }));
      f.push({ ...all, pieces, out: [`čitač je dobio: ${show(lengths)}`, "found"], answer: show(lengths), hl: ["Ok(out)"], say: `Čitač je dobio iste dužine koje su poslate. Za svaki tok koji ${code("encode")} vrati to važi uvek, što proverava i test za sve dužine od 0 do 600.` });
      return f;
    },
    draw: board,
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: TryFrom za sopstveni tip",
    verdict: () => `<p>Jedino pokriva oba pravila: dužina mora da stane u bajt, i ne sme da bude nula. <code>as</code> prekrši prvo, a <code>u8::try_from</code> drugo. I jedino u grešci piše koji broj nije prošao.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad nema drugog pravila osim „mora da stane u tip“. Tada je <code>u8::try_from(n)?</code> jedan red, a <code>Length</code> tridesetak redova koji ne dodaju ništa.</li>
      <li><b>Kad je <code>as</code> bolji od oba:</b> kad se odsecanje <i>traži</i>, na primer najniži bajt heša, i kad nema druge mogućnosti, kao kod <code>f64</code> u ceo broj.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Isti spisak, tri ishoda", `
        <table><thead><tr><th>dužine</th><th>as</th><th>u8::try_from</th><th>impl TryFrom</th></tr></thead><tbody>
        <tr><td>5, 12, 8</td><td>stigne isto</td><td>stigne isto</td><td>stigne isto</td></tr>
        <tr><td>5, 300, 8</td><td>stigne 5, 44, 98, 98, 67</td><td>greška, bez broja</td><td>greška, piše 300</td></tr>
        <tr><td>256, 7</td><td>ne stigne ništa</td><td>greška, bez broja</td><td>greška, piše 256</td></tr>
        <tr><td>5, 0, 8</td><td>stigne samo 5</td><td>stigne samo 5</td><td>greška, piše 0</td></tr></tbody></table>`],
      ["Koje pretvaranje kada", `
        <table><thead><tr><th>pitanje</th><th>oblik</th><th>primer</th></tr></thead><tbody>
        <tr><td>svaka vrednost staje?</td><td><code>From</code></td><td><code>u64::from(x)</code> za <code>u32</code></td></tr>
        <tr><td>neka ne staje?</td><td><code>TryFrom</code></td><td><code>usize::try_from(x)</code> za <code>i32</code></td></tr>
        <tr><td>postoji i sopstveno pravilo?</td><td>sopstveni <code>impl TryFrom</code></td><td><code>Length</code></td></tr>
        <tr><td>treba baš niskih k bitova?</td><td><code>as</code></td><td><code>hash as u8</code></td></tr>
        <tr><td>iz <code>f64</code> u ceo broj?</td><td>provera opsega, pa <code>as</code></td><td><code>x as i32</code></td></tr></tbody></table>
        <p>Prevodilac sam čuva prvi red. <code>u8::from(300_usize)</code> se ne prevodi (E0277), pa <code>From</code> ne može da se upotrebi tamo gde može da ne uspe. Umeju da iznenade tri para bez <code>From</code>: <code>u32</code> u <code>usize</code>, jer <code>usize</code> može da ima samo 16 bita; <code>usize</code> u <code>u64</code>, jer standardna biblioteka ne obećava gornju granicu; i <code>u64</code> u <code>f64</code>, jer se gubi tačnost.</p>`],
      ["Kada je as ispravan izbor", `
        <ul><li><b>Odsecanje je cilj.</b> Najniži bajt broja, mešanje bitova, zapis po bajtovima. Kad treba više bajtova, <code>to_le_bytes()</code> to kaže jasnije.</li>
        <li><b>Varijanta <code>enum</code>-a u broj</b>, <code>Level::High as u8</code>, i <code>97_u8 as char</code>.</li>
        <li><b>U <code>const fn</code></b>, gde poziv <code>u64::from</code> na Rustu 1.91 još ne prolazi. Proširivanje kroz <code>as</code> je tu tačno.</li>
        <li><b>Iz <code>f64</code> u ceo broj.</b> <code>TryFrom</code> ne postoji. <code>as</code> odbaci decimale, prevelike brojeve zadrži na granici, a <code>NaN</code> pretvori u 0. Ako to ne želiš, proveri opseg pre pretvaranja.</li></ul>
        <p>U sva četiri slučaja vredi dopisati komentar <i>zašto</i> je <code>as</code> tu u redu. Ko kasnije čita, ne može da razlikuje nameru od previda.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>as</th><th>u8::try_from</th><th>impl TryFrom</th></tr></thead><tbody>
        <tr><td>dužina dobija dva bajta</td><td><code>as u16</code>, i nova granica koju niko ne proverava</td><td><code>u16::try_from</code></td><td>polje, <code>From</code> i tekst greške</td></tr>
        <tr><td>najviše 200 bajtova</td><td>poseban <code>if</code></td><td>poseban <code>if</code></td><td>uslov u istoj grani</td></tr>
        <tr><td>još jedna funkcija šalje poruke</td><td>još jedan <code>as</code></td><td>još jedan <code>try_from</code>, i nula se opet provuče</td><td>ista provera</td></tr>
        <tr><td>poruka za korisnika</td><td>nema je</td><td><code>map_err</code> na svakom mestu</td><td>već postoji</td></tr></tbody></table>`],
      ["Šta kaže clippy", `
        <p>Pušten bez podešavanja (verzija uz Rust 1.91), <code>cargo clippy</code> za <code>n as u8</code> ne kaže ništa. Provere postoje u grupi <code>pedantic</code>, koja je isključena dok se ne zatraži:</p>
        <ul><li><code>cast_possible_truncation</code>: <code>usize</code> u <code>u8</code>, <code>f64</code> u <code>u32</code>.</li>
        <li><code>cast_sign_loss</code>: <code>i32</code> u <code>usize</code>.</li>
        <li><code>cast_possible_wrap</code>: <code>u32</code> u <code>i32</code>.</li>
        <li><code>cast_precision_loss</code>: <code>u64</code> u <code>f64</code>.</li>
        <li><code>cast_lossless</code>: <code>as</code> tamo gde bi radio <code>From</code>.</li></ul>
        <p>Prve četiri mogu da se uključe i same, na primer sa <code>#![warn(clippy::cast_possible_truncation)]</code> na početku paketa. Obrnutu grešku, <code>try_into()</code> tamo gde je dovoljan <code>into()</code>, clippy prijavljuje i bez podešavanja (<code>unnecessary_fallible_conversions</code>).</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>NonZeroU8</code></b> iz standardne biblioteke je baš „bajt koji nije nula“, i ima svoj <code>TryFrom&lt;u8&gt;</code>. Može da stoji u <code>Length</code> umesto <code>u8</code>. Poruka o grešci je i tada opšta.</li>
        <li><b>Ručni <code>if n &gt; 255</code> pa <code>as</code>.</b> Tačno je, ali granica je napisana rukom, i kad se tip promeni, ostaje stara.</li>
        <li><b>Dužina u više bajtova</b>, gde prvi bajt kaže koliko ih još ima. To je drugi protokol, a ne drugi način pretvaranja.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const GIFTS = [["From<u8> for Id", "napisano rukom"], ["Into<Id> for u8", "7_u8.into()"], ["TryFrom<u8> for Id", "Error = Infallible"], ["TryInto<Id> for u8", "7_u8.try_into()"]];
  const chain = {
    label: "Jedan napisan impl, ostali stižu sami", height: 236,
    frames: () => [
      { on: 0, say: "<code>Id</code> je ovde tip koji prima <b>svaki</b> bajt. Ručno se piše samo <code>impl From&lt;u8&gt; for Id</code>." },
      { on: 1, say: "Standardna biblioteka iz toga izvede <code>Into</code>, pa radi i <code>7_u8.into()</code>. Zato se <code>Into</code> ne piše ručno." },
      { on: 2, say: "Izvede i <code>TryFrom</code>. Greška mu je <code>Infallible</code>, tip bez ijedne vrednosti: <code>Err</code> ne može da nastane." },
      { on: 3, say: "Iz njega stiže <code>TryInto</code>. Opšta funkcija koja traži <code>TryInto</code> prima dakle i pretvaranja koja uvek uspevaju." },
      { on: 2, own: true, say: "Kad pretvaranje <b>ne mora</b> da uspe, kao kod <code>Length</code>, ručno se piše <code>TryFrom</code>. <code>From</code> i <code>Into</code> tada ne postoje, pa ih niko ne može pozvati greškom." },
      { on: 2, own: true, clash: true, say: "Oba ručno, za isti par tipova, ne može: <code>TryFrom</code> već postoji zbog <code>From</code>. Prevodilac javlja E0119." },
    ],
    draw(f) {
      const at = [{ x: 30, y: 24 }, { x: 440, y: 24 }, { x: 30, y: 150 }, { x: 440, y: 150 }].map((p) => ({ ...p, w: 240, h: 58 }));
      const names = f.own ? [["From<usize>", f.clash ? "drugi ručni impl" : "ne postoji"], ["Into<Length>", "ne postoji"], ["TryFrom<usize>", "napisano rukom"], ["TryInto<Length>", "300_usize.try_into()"]] : GIFTS;
      const st = (i) => (f.clash ? (i === 0 || i === 2 ? "compare" : "ghost") : f.own ? (i === 2 ? "active" : i === 3 ? "found" : "ghost") : i > f.on ? "ghost" : i === 0 ? "active" : "found");
      const ws = (a) => (a ? "active" : "ghost");
      return [...at.flatMap((b, i) => box(`g${i}`, b, names[i][0], { lines: [names[i][1]], state: st(i) })),
        ...wire("w1", at[0], at[1], { state: ws(!f.own && f.on >= 1) }),
        ...(f.clash ? [mark.text("e", 170, 122, "error[E0119]", { size: 15, cls: "strong" })] : wire("w2", at[0], at[2], { state: ws(!f.own && f.on >= 2) })),
        ...wire("w3", at[2], at[3], { state: ws(f.own ? !f.clash : f.on >= 3) })];
    },
  };
  const LOSSES = [
    ["300", "usize", "u8", "44", "Err", "Uži tip: ostane 8 niskih bitova. Ovo je kvar iz zadatka."],
    ["-1", "i32", "usize", "18446744073709551615", "Err", "Negativan broj u tip bez znaka: isti bitovi, pročitani kao najveći mogući broj. Kao mesto u nizu obori program, i to na sasvim drugom redu."],
    ["9007199254740993", "u64", "f64", "9007199254740992", "ne postoji", "Ceo broj u <code>f64</code>: posle 2<sup>53</sup> ne može svaki da se zapiše, pa se zaokruži. <code>From</code> za ovaj par ne postoji, a nema ni <code>TryFrom</code>."],
    ["-3.9", "f64", "i32", "-3", "ne postoji", "Decimale se odbace, ka nuli."],
    ["NaN", "f64", "i32", "0", "ne postoji", "„Nije broj“ postane nula, dakle sasvim običan broj. Pre ovakvog pretvaranja opseg treba proveriti rukom."],
  ];
  const quiet = {
    label: "Pet pretvaranja u kojima as promeni vrednost", height: 226,
    frames: () => LOSSES.map((l, i) => ({ i, say: `${l[5]}` })),
    draw(f) {
      const [v, a, b, got, tr] = LOSSES[f.i], A = { x: 20, y: 84, w: 200, h: 58 }, B = { x: 480, y: 24, w: 260, h: 58 }, C = { x: 480, y: 144, w: 260, h: 58 };
      return [...box("a", A, v, { lines: [a], size: 15, state: "active" }), ...box("b", B, got, { lines: [b], size: 15, state: "compare" }), ...box("c", C, tr, { lines: [`${b}::try_from`], size: 15, state: tr === "Err" ? "found" : "ghost" }),
        mark.link("w1", 224, 102, 476, 56, { arrow: true, state: "compare" }), mark.link("w2", 224, 126, 476, 172, { arrow: true, state: tr === "Err" ? "active" : "ghost" }), mark.text("t1", 300, 60, "as", { size: 15, cls: "strong" }), mark.text("t2", 280, 182, "try_from", { size: 15, cls: "strong" })];
    },
  };

  LC.start({
    title: "TryFrom instead of as", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true,
    summary: "Pretvaranje koje ne mora da uspe vrati grešku, umesto da as ćutke napravi drugi broj koji pokvari sve posle sebe.",
    input: {
      fields: [{ id: "lengths", label: "dužine poruka", size: 24 }],
      presets: [
        { label: "Jedna predugačka", values: { lengths: "5, 300, 8" } },
        { label: "Tačno 256", values: { lengths: "256, 7" } },
        { label: "Prazna poruka", values: { lengths: "5, 0, 8" } },
        { label: "Sve staju", values: { lengths: "5, 12, 255" } },
        { label: "Dve predugačke", values: { lengths: "40, 260, 511, 9" } },
      ],
      parse({ lengths }) {
        const list = lengths.split(/[\s,]+/).filter(Boolean);
        const bad = list.find((t) => !/^\d{1,3}$/.test(t) || Number(t) > 600);
        if (bad) throw new Error(`„${bad}“ nije dužina od 0 do 600.`);
        if (!list.length || list.length > 4) throw new Error("Od jedne do četiri poruke, razdvojene zarezom.");
        return { lengths: list.map(Number) };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { lengths: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => pick([0, 1, 7, 98, 254, 255, 256, 257, 300, 512, 600, Math.floor(rnd() * 601), Math.floor(rnd() * 256)])) };
      },
      // as i u8::try_from imaju opisane mane; od njih se traži baš ono što bi čitač stvarno dobio.
      valid({ lengths }, answer, scene) {
        if (scene.id === "tryfrom" && lengths.some((n) => n >= 256)) return answer === "out of range integral type conversion attempted";
        if (scene.id === "as" || scene.id === "tryfrom") {
          // Čitač, napisan drugačije: broji koliko bajtova još pripada tekućem komadu.
          const got = [];
          let left = 0, over = false;
          const feed = (b) => { if (over) return; if (left) { left--; got[got.length - 1]++; } else if (b % 256 === 0) over = true; else { left = b % 256; got.push(0); } };
          lengths.forEach((n, i) => { feed(n); for (let k = 0; k < n; k++) feed("abcd".charCodeAt(i)); });
          feed(0);
          return answer === (got.join(", ") || "ništa");
        }
        const wrong = lengths.find((n) => !(n >= 1 && n <= 255));
        return answer === (wrong === undefined ? lengths.join(", ") : `dužina ${wrong} nije od 1 do 255`);
      },
    },
    scenes: [task, cast, checked, own],
    compare,
    deep: {
      title: "TryFrom instead of as, dublje",
      figures: { "Struktura": chain, "Rešenje": quiet },
      article: [
        ["Problem", `
          <p>Tipovi u programu se ne poklapaju sami: dužina je <code>usize</code>, polje u zapisu <code>u8</code>, kolona u bazi <code>i32</code>, a prosek <code>f64</code>. Prevodilac na svakom spoju traži pretvaranje, a najkraće što ga ućutka je <code>as</code>. Isti zapis tada znači tri različite stvari: „sigurno staje“, „odseci višak“ i „nije mi palo na pamet da možda ne staje“. Iz koda se ne vidi koja.</p>`],
        ["Rešenje", `
          <p>Za svaki od ta tri slučaja postoji poseban zapis. <code>From</code> kaže da uvek staje, i to proverava prevodilac. <code>TryFrom</code> kaže da ne mora, i pozivaoca tera da odluči šta tada. <code>as</code> ostaje za namerno odsecanje. Na slici je šta <code>as</code> uradi kad namera nije bila odsecanje.</p>`],
        ["Analogija", `
          <p>Obrazac ima dve kućice za broj stanara, a u zgradi ih je 128. Neko upiše 28, jer toliko staje, i obrazac izgleda ispravno popunjen. To je <code>as</code>. <code>TryFrom</code> je službenik na šalteru koji obrazac vrati: ne staje, uzmite drugi.</p>`],
        ["Struktura", `
          <ul><li><b><code>From&lt;A&gt; for B</code></b>: pretvaranje koje uspeva za svaku vrednost.</li>
          <li><b><code>TryFrom&lt;A&gt; for B</code></b>: pretvaranje sa tipom greške <code>Error</code>.</li>
          <li><b><code>Into</code> i <code>TryInto</code></b>: ista stvar pozvana kao metoda polazne vrednosti. Ne pišu se ručno.</li>
          <li><b>Greška</b>: za brojeve gotova, <code>TryFromIntError</code>; za sopstveni tip svoja, sa vrednošću koja nije prošla.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Broj ide u uži tip, ili iz tipa sa znakom u tip bez znaka: zapis u fajl, mrežni protokol, kolona u bazi, mesto u nizu.</li>
          <li>Broj ili tekst postaje sopstveni tip koji ima pravilo.</li></ul>
          <p>Ne primenjuje se na sam račun. Ako su oba broja <code>u32</code> i njihov zbir ne staje, tip se ne menja, i <code>TryFrom</code> tu nema šta da uradi. O tome je stranica <a href="../explicit_overflow/index.html">Explicit overflow handling</a>.</p>`],
        ["Kako se implementira", `
          <ol><li>Potraži <code>as</code> u kodu. Za svako mesto odgovori: da li svaka vrednost staje?</li>
          <li>Ako staje, zameni ga sa <code>From</code>. Ako se ne prevede, odgovor je bio pogrešan.</li>
          <li>Ako ne mora da stane, uzmi <code>try_from</code> i odluči šta sa greškom. <code>unwrap</code> samo kad bi neuspeh značio grešku u programu.</li>
          <li>Ako se isto pretvaranje sa istim pravilom javlja na više mesta, napravi tip i <code>impl TryFrom</code>.</li>
          <li>Preostalim <code>as</code> dopiši komentar, i uključi clippy provere da nova ne ulaze neprimećena.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> greška nastaje na mestu gde broj prvi put ne staje, a ne kod čitača na drugom kraju veze.</li>
          <li><b>Za:</b> promena tipa u kodu, na primer polja iz <code>u8</code> u <code>u16</code>, ne ostavlja tiha mesta za sobom.</li>
          <li><b>Protiv:</b> <code>encode</code> više ne vraća <code>Vec&lt;u8&gt;</code> nego <code>Result</code>, i to se širi na pozivaoce.</li>
          <li><b>Protiv:</b> u računu sa mnogo mešanih tipova <code>try_from</code> zatrpa formulu. Tada je bolje sve prebaciti u jedan širi tip na početku, i proveriti jednom, na kraju.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../explicit_overflow/index.html"><b>Explicit overflow handling</b></a>: ista tiha greška, ali u računu, bez promene tipa.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: <code>TryFrom</code> je uobičajen zapis za ono što se tamo zove <code>parse</code>, kad ulaz nije tekst.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: tip oko jednog broja, tamo zbog značenja, ovde zbog granica.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: kuda <code>Err</code> ide dalje.</li>
          <li><a href="../../concepts/try-from.html"><b>try_from</b></a>: sve o samoj metodi, sa više primera nad brojevima i isečcima.</li><li><a href="../../memory/integer_bytes/index.html"><b>Numbers in bytes</b></a>: koje bajtove <code>as</code> odbaci, a koje doda.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/convert/trait.TryFrom.html" target="_blank" rel="noopener">std::convert::TryFrom</a>, <a href="https://doc.rust-lang.org/std/convert/trait.From.html" target="_blank" rel="noopener">std::convert::From</a> i <a href="https://doc.rust-lang.org/reference/expressions/operator-expr.html#numeric-cast" target="_blank" rel="noopener">tačna pravila za <code>as</code></a>.</p>`],
      ],
    },
  });
})();
