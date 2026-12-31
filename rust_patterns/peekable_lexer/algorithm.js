// Peekable instead of a flag: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const MAX = 18, X0 = 20, CW = 40;
  const isWord = (c) => /^[A-Za-z0-9]$/.test(c ?? ""), isAngle = (c) => c === "<" || c === ">";
  const named = (c) => (c == null ? "kraj teksta" : c === " " ? "razmak" : c);
  const quoted = (c) => (c === " " ? "razmak" : c == null ? "kraj teksta" : code(c));
  const answer = (out) => out.join(" | ");
  /** Ispravni delovi, sa mestom prvog znaka i mestom iza poslednjeg. */
  const pieces = (text) => {
    const out = [];
    for (let i = 0; i < text.length;) {
      if (text[i] === " ") { i++; continue; }
      let end = i + 1;
      if (isWord(text[i])) while (isWord(text[end])) end++;
      else if (isAngle(text[i]) && text[end] === "=") end++;
      out.push({ from: i, end, t: text.slice(i, end) });
      i = end;
    }
    return out;
  };

  // ---------- zajednički crtež ----------
  /** Tekst znak po znak. `from` do `end` je deo koji se čita, `look` znak na kom se vidi kraj, `lost` pojedeni. */
  const strip = (f, text) => [label("lt", X0, 22, "tekst, znak po znak"), ...[...text].map((c, i) => mark.cell(`c${i}`, X0 + i * CW, 32, CW - 4, 38, c === " " ? "" : c, {
    size: 18, state: f.lost?.includes(i) ? "compare" : i === f.look ? (f.lookState ?? "compare") : i >= f.from && i < f.end ? "active" : i < (f.done ?? f.end ?? 0) ? "seen" : "idle",
  }))];
  const list = (f, title = "delovi do sada") => {
    let x = X0;
    return [label("lo", X0, 222, title), ...f.out.map((t, i) => { const w = t.length * 10 + 18, m = mark.cell(`o${i}`, x, 232, w, 36, t, { size: 15, state: f.good && t !== f.good[i] ? "compare" : f.final ? "found" : "seen" }); x += w + 6; return m; })];
  };
  const reading = (f) => box("tok", { x: X0, y: 104, w: 216, h: 76 }, f.token || "ništa", { lines: ["deo koji se čita (token)"], size: 18, state: f.token ? "active" : "idle" });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gde se završava jedan deo uslova", height: 320,
    lead: "Korisnik u polje za pretragu upiše uslov, na primer <code>cena&gt;=100 kol&lt;5</code>. Pre nego što se uslov razume, treba ga rastaviti na delove: imena, brojeve i znakove poređenja.",
    article: [
      ["Šta se tačno traži", `
        <p>Niz slova i cifara je jedan deo, koliko god bio dugačak. Znakovi <code>&lt;</code> i <code>&gt;</code> su jedan deo zajedno sa znakom <code>=</code>, ako stoji odmah iza njih. Svaki drugi znak je deo sam za sebe. Razmaci samo razdvajaju, i ne moraju da postoje: <code>kol&lt;5</code> i <code>kol &lt; 5</code> daju isto.</p>
        <p>Program koji ovo radi se zove <i>lexer</i>. Računanje izraza, čitanje podešavanja i skoro svaki parser počinju njime.</p>`],
      ["Šta je teško", `
        <p>Reč ne nosi oznaku da je gotova. To se vidi tek na <b>sledećem</b> znaku, a on više nije njen. Čitanje ide samo napred, pa se postavlja pitanje šta sa znakom koji je pročitan, a pripada nekom drugom. O tome je cela stranica.</p>`],
      ["Na slici", `
        <p>Razmak je prazno polje. Narandžasto je znak na kom se videlo da je deo gotov.</p>`],
    ],
    frames({ text }) {
      const all = pieces(text), f = [{ out: [], say: `Znakova: ${code(text.length)}. Čitaju se sleva nadesno, jedan po jedan, i nazad se ne može.` }];
      let borders = 0;
      all.forEach((p, i) => {
        const single = !isWord(p.t[0]) && !(isAngle(p.t[0]) && p.t.length === 1), mine = !single && p.end < text.length && text[p.end] !== " ";
        borders += mine;
        f.push({ from: p.from, end: p.end, look: single ? undefined : p.end, token: p.t, borders, out: all.slice(0, i + 1).map((x) => x.t), say: single
          ? `${code(p.t)} je ceo već posle ${p.t.length > 1 ? "drugog" : "prvog"} znaka, i dalje ne mora da se gleda.`
          : `${code(p.t)}: da je gotovo, vidi se tek kad se pogleda ${quoted(text[p.end])}.${mine ? (borders === 1 ? " Taj znak nije deo ovoga, nego početak sledećeg." : " I on pripada sledećem.") : p.end < text.length ? " Razmak nije ničiji, pa ne bi bila šteta ni da nestane." : ""}` });
      });
      f.push({ done: text.length, borders, out: all.map((x) => x.t), final: true, say: `Delova: ${code(all.length)}. Znakova koji su pogledani zbog jednog dela, a pripadaju drugom: ${code(borders)}.` });
      f.push({ done: text.length, borders, out: all.map((x) => x.t), final: true, ask: true, answer: answer(all.map((x) => x.t)), say: `Iterator nad znakovima ume samo ${code("next")}: uzmi. Ko uzme znak da bi ga pogledao, mora negde i da ga sačuva. Gde?` });
      return f;
    },
    draw(f, { text }) {
      const m = [...strip(f, text), ...reading(f), ...list(f)];
      m.push(...box("q", { x: 400, y: 104, w: 340, h: 76 }, f.ask ? "gde čeka pročitan znak?" : `tuđih znakova: ${f.borders ?? 0}`, { lines: [f.ask ? "next() ga ne vraća nazad" : "pogledani zbog jednog, a pripadaju drugom"], size: 16, state: f.ask ? "active" : f.borders ? "compare" : "idle" }));
      return m;
    },
  };

  // ---------- 1. take_while ----------
  const WORD = "token.extend(rest.take_while(char::is_ascii_alphanumeric));", EQ = "token.extend(chars.by_ref().take_while(|&x| x == '='));";
  const NEXT = "while let Some(c) = chars.next() {", PUSH = "out.push(token);";
  const oneTooMany = {
    id: "take-while", tab: "1. take_while", name: "take_while nad by_ref", file: "one_too_many", title: "Uslov se promeni, a niko se ne požali", height: 320,
    lead: "<code>take_while</code> uzima znakove dok uslov važi. Da bi saznao da više ne važi, mora da uzme i prvi pogrešan. A taj onda nema kome da preda.",
    pro: "Najkraće; tačno je kad iza svakog dela stoji razmak ili kad ostatak nikoga ne zanima", con: "Bez razmaka nestane po jedan znak, i bar 100 tiho postane tačno 100",
    article: [
      ["Šta se desi", `
        <p><code>take_while</code> zove <code>next</code> na izvoru i dobije znak <b>u vlasništvo</b>. Ako znak ne odgovara, iterator se završi, a znak nestane sa njim. <code>by_ref</code> je tu da bi se posle nastavilo istim izvorom, i to radi. Samo je izvor već jedan znak dalje.</p>`],
      ["Zašto prođe neprimećeno", `
        <p>Uz razmake sve radi, jer je pojeden baš razmak. Test <code>spaces_hide_the_bug</code> to potvrđuje: <code>cena &gt;= 100 kol &lt; 5</code> daje ispravne delove. Ko u probi piše uredno, grešku neće videti. Korisnik koji kuca bez razmaka hoće, i to kao pogrešne rezultate pretrage, a ne kao poruku.</p>`],
      ["Najgori ishod nije nestanak", `
        <p>Kad iz <code>&gt;=</code> nestane prvi znak, ono što ostane je <code>=</code>, i dalje ispravan znak poređenja. Sledeći korak programa nema na šta da se požali. Od „bar 100“ je nastalo „tačno 100“.</p>`],
      ["Kada je take_while u redu", `
        <p>Kad se posle njega izvor više ne čita, na primer za početak jednog reda. Ili kad je znak koji zaustavlja samo graničnik, koji bi se ionako bacio: <code>take_while(|&amp;c| c != ',')</code> nad vrednostima odvojenim zarezom pojede baš zarez.</p>`],
    ],
    frames({ text }) {
      const good = pieces(text).map((p) => p.t), out = [], lost = [], f = [{ out: [], lost: [], hl: ["let mut chars = text.chars();"], say: `Običan iterator nad znakovima. Ume samo da da sledeći.` }];
      let pos = 0, told = false, space = 0;
      while (pos < text.length) {
        const skipped = text[pos] === " ";
        while (text[pos] === " ") pos++;
        if (pos >= text.length) break;
        const from = pos, c = text[pos++];
        const fits = isWord(c) ? isWord : isAngle(c) ? (x) => x === "=" : null;
        if (!fits) {
          out.push(c);
          f.push({ from, end: pos, token: c, out: [...out], lost: [...lost], hl: [NEXT, PUSH], say: `${skipped ? "Razmak se preskače. " : ""}${code(c)} je ceo deo${lost.includes(from - 1) && isAngle(text[from - 1]) ? `. A u tekstu je pisalo ${code(text[from - 1] + c)}` : ""}.` });
          continue;
        }
        f.push({ from, end: pos, token: c, out: [...out], lost: [...lost], hl: [NEXT], say: `${skipped ? "Razmak se preskače. " : ""}Počinje nov deo: ${code(c)}.` });
        while (pos < text.length && fits(text[pos])) pos++;
        const token = text.slice(from, pos), stop = text[pos], end = pos;
        if (pos < text.length) { if (stop !== " ") lost.push(pos); pos++; }
        out.push(token);
        f.push({ from, end, done: pos, token, out: [...out], lost: [...lost], ate: stop, look: stop === " " ? end : undefined, lookState: "seen", hl: [isWord(c) ? WORD : EQ, PUSH], say: stop == null ? `${code(token)}, i to je kraj teksta. Ovde nije bilo šta da se pojede.` : stop === " " ? `${code(token)}. ${space++ ? "Uzet je i razmak iza njega." : `${code("take_while")} je uzeo i razmak, da bi video da nije deo ovoga. Za razmakom niko ne žali.`}` : `${code(token)}. Da bi stao, ${code("take_while")} je uzeo i ${code(stop)}${told ? ". Opet nestaje" : ", a nema gde da ga vrati. Znak nestaje"}.` });
        if (stop != null && stop !== " ") told = true;
      }
      const same = answer(out) === answer(good);
      f.push({ done: text.length, out, lost, final: true, good, answer: answer(out), hl: ["pub fn tokens(text: &str) -> Vec<String> {"], say: same ? `Ispravno, ali samo zato što u ovom tekstu iza svakog dela stoji razmak ili kraj.` : `Pojedeno znakova: ${code(lost.length)}. Dobijeno je ${code(out.join(" "))}, a treba ${code(good.join(" "))}. Greške nema, pa pretraga radi nad pogrešnim uslovom.` });
      return f;
    },
    draw(f, { text }) {
      const m = [...strip(f, text), ...reading(f), ...list(f, f.final ? "delovi, narandžasti nisu na svom mestu" : undefined)], bad = f.ate != null && f.ate !== " ";
      m.push(...box("h", { x: 400, y: 104, w: 340, h: 76 }, f.final ? `pojedeno znakova: ${f.lost.length}` : f.ate == null ? "take_while" : `uzet i odbačen: ${named(f.ate)}`, { lines: [f.final ? "bez ijedne poruke" : f.ate == null ? "nema mesto za znak koji ne odgovara" : bad ? "trebalo je da počne sledeći deo" : "razmak se ionako ne čuva"], size: 16, state: bad || (f.final && f.lost.length) ? "compare" : f.ate != null ? "seen" : "idle" }));
      return m;
    },
  };

  // ---------- 2. zastavica ----------
  const withFlag = {
    id: "zastavica", tab: "2. Zastavica", name: "znak u promenljivoj i bool", file: "with_flag", title: "Znak čeka, a zastavica kaže da čeka", height: 320,
    lead: "Znak na kom se videlo da je deo gotov ostaje u promenljivoj <code>c</code>. Pošto ona uvek nešto sadrži, treba još i <code>waiting</code>: da li je to što piše već obrađeno.",
    pro: "Tačno; vidi se svaki korak, i isto se piše u jeziku bez Peekable", con: "Svako mesto koje pročita znak viška mora da postavi i c i zastavicu, a prevodilac ne gleda da li jeste",
    article: [
      ["Ideja", `
        <p>Ovo je ono do čega se dođe kad se ispravi prethodno rešenje. Znak se ne baca, nego ostane u <code>c</code>, a sledeći krug petlje ga ne prepiše novim, jer je <code>waiting</code> tačno.</p>`],
      ["Zašto je tačno", `
        <p>U svakom krugu važi: ili je <code>c</code> obrađen, pa se čita nov, ili čeka, pa se uzima on. Nikad se ne pročita drugi znak preko onoga koji čeka. Test <code>many_texts_agree</code> ovaj oblik poredi sa druga dva na pet hiljada tekstova.</p>`],
      ["Gde se lomi", `
        <p>Zastavica se podiže na dva mesta: iza reči, i iza <code>&lt;</code> ili <code>&gt;</code> kad nema znaka jednakosti. Nova vrsta dela čiji se kraj vidi na tuđem znaku, na primer oznaka <code>#hitno</code>, donosi još jedno. Ko tamo zaboravi <code>waiting = true</code>, vratio se u prvo rešenje. Program se prevodi, i opet je pojeden samo po neki znak.</p>
        <p>Obrnuta greška, zaboravljeno <code>waiting = false</code>, vidi se odmah: petlja vrti isti znak zauvek.</p>`],
      ["Option umesto dve promenljive", `
        <p>Bolji zapis istog je <code>held: Option&lt;char&gt;</code>: <code>held.take().or_else(|| chars.next())</code>. Tada zastavica i znak ne mogu da se raziđu. Ko to napiše, i oko toga strukturu sa metodom <code>next</code>, napisao je <code>Peekable</code>. Tako je on i napravljen, i pokazan na stranici pojma <a href="../../concepts/peekable.html">peekable</a>.</p>`],
    ],
    frames({ text }) {
      const out = [], f = [{ out: [], held: null, set: 0, hl: ["let mut waiting = false;"], say: `Dve promenljive koje idu zajedno: znak ${code("c")} i zastavica ${code("waiting")}, koja kaže da li on još čeka.` }];
      let pos = 0, waiting = false, set = 0, first = true;
      const READ = ["if !waiting {", "Some(next) => c = next,"];
      while (true) {
        const skipped = text[pos] === " ", had = waiting;
        while (text[pos] === " ") { pos++; waiting = false; }
        if (pos >= text.length) break;
        const from = pos, c = text[pos++], was = waiting;
        waiting = false;
        const how = was ? `Zastavica je podignuta, pa se ne čita ništa novo: ${code(c)} već stoji u ${code("c")}. Spušta se.` : skipped ? `${had ? "Čekao je razmak, i on se" : "Razmak se"} preskače. Čita se ${code(c)}.` : `Ništa ne čeka, pa se čita ${code(c)}.`;
        if (!isWord(c) && !isAngle(c)) {
          out.push(c);
          f.push({ from, end: pos, token: c, out: [...out], held: c, set, hl: was ? ["if !waiting {", PUSH] : [...READ, PUSH], say: `${how} To je ceo deo.` });
          continue;
        }
        f.push({ from, end: pos, token: c, out: [...out], held: c, set, hl: was ? ["if !waiting {"] : READ, say: how });
        if (isWord(c)) while (isWord(text[pos])) pos++;
        else if (text[pos] === "=") pos++;
        const token = text.slice(from, pos), full = !isWord(c) && token.length === 2, stop = full ? null : text[pos];
        if (stop != null) { waiting = true; set++; }
        out.push(token);
        f.push({ from, end: pos, look: stop == null ? undefined : pos, token, out: [...out], held: stop ?? c, waiting, set, hl: [full ? "Some('=') => token.push('=')," : isWord(c) ? (stop == null ? "for next in chars.by_ref() {" : "(c, waiting) = (next, true);") : stop == null ? "None => {}" : "Some(other) => (c, waiting) = (other, true),", PUSH],
          say: full ? `Iza ${code(c)} stoji ${code("=")}, pa je deo ${code(token)}. Ništa nije ostalo da čeka.` : stop == null ? `${code(token)}, i kraj teksta. Nema znaka koji bi čekao.` : `${code(token)} se završava na: ${quoted(stop)}. ${first ? "Znak ostaje u promenljivoj, a zastavica se podiže. Bez nje bi ga sledeći krug prepisao" : "Opet se menjaju obe promenljive"}.` });
        if (stop != null) first = false;
      }
      f.push({ done: text.length, out, held: null, set, final: true, answer: answer(out), hl: ["None => return out,"], say: `Tačno, delova: ${code(out.length)}. Zastavica je podignuta puta: ${code(set)}. Menjaju je tri reda na tri mesta, i sva tri moraju da ostanu usklađena.` });
      return f;
    },
    draw(f, { text }) {
      const m = [...strip({ ...f, lookState: "found" }, text), ...reading(f), ...list(f)];
      m.push(label("hl", 400, 98, "dve promenljive koje moraju da se slože"), mark.cell("hc", 400, 108, 160, 40, f.held == null ? "c" : `c: ${named(f.held)}`, { size: 15, state: f.waiting ? "found" : f.held == null ? "ghost" : "idle" }), mark.cell("hw", 572, 108, 168, 40, `waiting: ${f.waiting ? "true" : "false"}`, { size: 15, state: f.waiting ? "found" : "idle" }));
      m.push(mark.text("hn", 400, 176, `podignuta puta: ${f.set}`, { size: 14 }));
      return m;
    },
  };

  // ---------- 3. peekable ----------
  const IF = "while let Some(x) = chars.next_if(char::is_ascii_alphanumeric) {", IFEQ = "token.extend(chars.next_if_eq(&'='));";
  const peeking = {
    id: "peekable", tab: "3. Peekable", name: "Peekable i next_if", file: "peeking", title: "Uzmi znak samo ako je tvoj", height: 320, best: true,
    lead: "<code>peekable()</code> doda iteratoru mesto za jedan znak. <code>next_if</code> pogleda sledeći: ako odgovara, uzme ga, a ako ne, ostavi ga onome ko dođe posle.",
    pro: "Znak koji nije tvoj ne može da nestane; radi nad bilo kojim iteratorom", con: "Vidi samo jedan znak unapred, i isti omotač mora da prođe kroz sve pomoćne funkcije",
    article: [
      ["Ideja", `
        <p>Pitanje „da li je sledeći znak moj“ i uzimanje znaka su spojeni u jedan poziv. <code>next_if</code> vrati <code>Some</code> samo za znak koji je odgovarao. U ruci se zato nikad ne nađe znak koji treba vratiti, pa nema ni šta da se zaboravi.</p>`],
      ["Ko čuva znak", `
        <p>I dalje neko mora. <code>Peekable</code> ima svoje polje, u koje <code>next_if</code> odloži pogledan znak, a <code>next</code> ga odatle uzme pre nego što pita izvor. To je ista ona zastavica, samo napisana jednom, u standardnoj biblioteci, i nedostupna spolja.</p>`],
      ["next_if_eq za znak od dva dela", `
        <p><code>next_if_eq(&amp;'=')</code> uzme znak jednakosti samo ako je baš on sledeći. Vraća <code>Option&lt;char&gt;</code>, a <code>String::extend</code> prima i njega: nula ili jedan znak. Time je <code>&gt;</code> i <code>&gt;=</code> jedan red.</p>`],
      ["Peek kad treba izbor", `
        <p>Kad od sledećeg znaka zavisi u koju se granu ide, a ne samo da li se uzima, čita se <code>chars.peek()</code>. Vraća <code>Option&lt;&amp;char&gt;</code> i ne pomera ništa. Taj pogled je pozajmica, pa ne može da se čuva preko <code>next</code>: prevodilac javlja E0499 (primer je u <code>lib.rs</code>). Za <code>char</code> je lako, <code>chars.peek().copied()</code>.</p>`],
      ["Zamke", `
        <ul><li><b><code>while let Some(x) = chars.peek()</code> bez <code>next</code></b> u telu petlje se vrti zauvek, jer se gleda isti znak. <code>next_if</code> taj problem nema.</li>
        <li><b><code>chars.by_ref().take_while(..)</code> i dalje jede</b>, i kad je <code>chars</code> <code>Peekable</code>. Omotač ne popravlja tuđe metode.</li>
        <li><b>Nov omotač u pomoćnoj funkciji</b> odnese pogledan znak sa sobom. Slika je u tabu „Dublje“.</li></ul>`],
      ["Složenost", `
        <p>Svaki znak se iz izvora pročita jednom, a pogleda najviše dvaput. Dodatna memorija je mesto za jedan znak. Delovi su ovde <code>String</code>, pa svaki traži svoj blok; kako bez toga, piše u „Poređenju“.</p>`],
    ],
    frames({ text }) {
      const out = [], f = [{ out: [], hl: ["let mut chars = text.chars().peekable();"], say: `Isti iterator, sa jednim mestom sa strane. Za sada je prazno: ništa se ne čita unapred dok neko ne pogleda.` }];
      let pos = 0, slot, told = false, back = false, eq = false;
      while (true) {
        const skipped = text[pos] === " ", from0 = slot;
        while (text[pos] === " ") { pos++; slot = undefined; }
        if (pos >= text.length) break;
        const from = pos, c = text[pos++], waited = slot != null;
        slot = undefined;
        const how = waited ? `${code("next")} prvo pogleda u mesto sa strane. Tu čeka ${code(c)}, i ${back ? "uzima se odatle" : "uzima se odatle, kao da nikad nije ni gledan"}.` : skipped ? `${from0 ? "Razmak je čekao, i sada se" : "Razmak se"} preskače. Sledeći je ${code(c)}.` : `Ništa ne čeka, pa ${code("next")} čita iz izvora: ${code(c)}.`;
        if (waited) back = true;
        if (!isWord(c) && !isAngle(c)) {
          out.push(c);
          f.push({ from, end: pos, token: c, out: [...out], hl: [NEXT, PUSH], say: `${how} To je ceo deo.` });
          continue;
        }
        f.push({ from, end: pos, token: c, out: [...out], hl: [NEXT], say: how });
        if (isWord(c)) while (isWord(text[pos])) pos++;
        else if (text[pos] === "=") pos++;
        const token = text.slice(from, pos), full = !isWord(c) && token.length === 2;
        slot = full ? undefined : text[pos] ?? null;
        out.push(token);
        f.push({ from, end: pos, look: slot == null ? undefined : pos, slot, token, out: [...out], hl: [isWord(c) ? IF : IFEQ, PUSH],
          say: full ? `${code("next_if_eq")} gleda sledeći znak. Jeste ${code("=")}, pa ga uzima: ${code(token)}. Mesto ostaje prazno.` : slot === null ? `${code(token)}. Iza njega nema ničega, i to se takođe pamti, pa sledeći ${code("next")} odgovara odatle.` : isWord(c) ? `${code("next_if")} je uzimao dok su slova i cifre, i dobio ${code(token)}. ${told ? `Ostaje: ${quoted(slot)}.` : `Sledeći, ${quoted(slot)}, nije odgovarao, pa je ostao da čeka.`}` : `Iza ${code(c)} nije ${code("=")}, nego ${quoted(slot)}. ${eq ? "Ostaje da čeka." : `Vraćeno je ${code("None")}, a znak ostaje gde je.`}` });
        if (isWord(c)) told = true; else if (!full) eq = true;
      }
      f.push({ done: text.length, out, slot: null, final: true, answer: answer(out), hl: [NEXT], say: `${code("None")}: kraj. Delova: ${code(out.length)}, a svaki znak je pripao tačno jednom od njih, ili je bio razmak.` });
      return f;
    },
    draw(f, { text }) {
      const m = [...strip({ ...f, lookState: "found" }, text), ...reading(f), ...list(f)], held = f.slot !== undefined;
      m.push(...box("p", { x: 400, y: 104, w: 340, h: 76 }, held ? `čeka: ${named(f.slot)}` : "mesto je prazno", { lines: ["mesto za jedan znak, u samom Peekable"], size: 16, state: f.slot ? "found" : held ? "seen" : "idle" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    verdictTitle: "Izabrano: Peekable i next_if",
    verdict: () => `<p>Prvo rešenje je pogrešno čim korisnik ne stavi razmak. Druga dva su tačna i rade isto, a razlikuju se u tome <b>ko brine o znaku koji čeka</b>. Kod zastavice je to svako mesto koje čita, a kod <code>Peekable</code> niko: <code>next_if</code> uzme samo ono što odgovara, pa nema šta da se vraća.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je ceo tekst već u memoriji kao <code>&amp;str</code>, a delovi treba samo da se pogledaju. Tada je <code>rest.find(..)</code> pa <code>rest.split_at(end)</code> bolji: delovi su pogledi u tekst, bez ijednog <code>String</code>-a, i vidi se koliko god treba unapred. Taj oblik je u testovima, funkcija <code>slices</code>.</li>
      <li><b>I gde još:</b> za jedan broj na početku reda <code>take_while</code> je kraći i sasvim tačan, jer se ostatak ne čita istim iteratorom.</li>
      <li><b>Brzina nije merena.</b> Razlog za izbor je greška koja ne može da se napravi.</li></ul>`,
    article: [
      ["Isti uslov, tri ishoda", `
        <table><thead><tr><th>tekst</th><th>take_while</th><th>zastavica</th><th>Peekable</th></tr></thead><tbody>
        <tr><td><code>cena &gt;= 100</code></td><td><code>cena &gt;= 100</code></td><td>isto</td><td>isto</td></tr>
        <tr><td><code>cena&gt;=100</code></td><td><code>cena = 100</code></td><td><code>cena &gt;= 100</code></td><td><code>cena &gt;= 100</code></td></tr>
        <tr><td><code>kol&lt;5</code></td><td><code>kol 5</code></td><td><code>kol &lt; 5</code></td><td><code>kol &lt; 5</code></td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>take_while</th><th>zastavica</th><th>Peekable</th></tr></thead><tbody>
        <tr><td>znak <code>!=</code></td><td>pojede još jedan znak</td><td>grana u uslovu; zastavica već postoji</td><td>grana u uslovu</td></tr>
        <tr><td>tekst u navodnicima</td><td>radi: završni navodnik i treba pojesti</td><td>nova petlja, bez zastavice</td><td><code>by_ref().take_while</code>, namerno</td></tr>
        <tr><td>decimalni broj, <code>1.5</code></td><td>ne može</td><td>treba drugo mesto za čekanje</td><td><code>chars.clone()</code> za pogled dalje</td></tr>
        <tr><td>mesto greške u tekstu</td><td colspan="3"><code>char_indices()</code> umesto <code>chars()</code>, u sva tri</td></tr>
        <tr><td>znaci stižu iz fajla ili sa mreže</td><td>pojede znak i tamo</td><td>radi</td><td>radi, izvor se čita najviše jedan znak ispred</td></tr></tbody></table>`],
      ["Delovi kao enum", `
        <p>Ovde su delovi <code>String</code>, da bi se videlo samo rastavljanje. U pravom programu bi bio <code>enum Token { Name(String), Number(u32), Less, LessEq, .. }</code>, pa sledeći korak bira granu sa <code>match</code> umesto da poredi tekst. Čitanje znakova se zbog toga ne menja. A iterator delova se opet može umotati u <code>peekable()</code>, za isto pitanje jedan nivo više: da li iza broja stoji puta ili plus.</p>`],
      ["U zadacima", `
        <p>Isto rastavljanje, uz računanje, traže <a href="../../problems/leetcode_0227_basic_calculator_2/index.html">Basic Calculator II</a> i <a href="../../problems/leetcode_0224_basic_calculator/index.html">Basic Calculator</a>. Tamo je tekst niz bajtova, pa se umesto čekanja koristi dodat znak na kraju, ili indeks. U <a href="../../problems/leetcode_0284_peeking_iterator/index.html">Peeking Iterator</a> se <code>Peekable</code> piše od nule.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>Option&lt;char&gt;</code> umesto zastavice.</b> Pomenuto uz drugo rešenje: korak bliže, isti posao.</li>
        <li><b>Regularni izrazi.</b> Paket <code>regex</code> bi ovaj uslov rastavio jednim obrascem. Nije korišćen ovde.</li>
        <li><b>Paketi za parsere,</b> kao <code>nom</code>, <code>winnow</code> i <code>logos</code>. Vrede kad jezik ima više od nekoliko vrsta delova. Nisu probani ovde.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const shared = {
    label: "Jedan omotač za sve, ili nov u svakoj funkciji", height: 300,
    frames: () => [
      { k: 0, say: "Tekst je <code>12&lt;5</code>. Broj čita pomoćna funkcija <code>number</code>. Levo dobija <code>&amp;mut Chars</code> i sama pravi <code>peekable()</code>, desno dobija <code>&amp;mut Peekable&lt;Chars&gt;</code>." },
      { k: 1, say: "Obe pročitaju <code>12</code> i pogledaju <code>&lt;</code>. Znak je sada u omotaču: levo u onom koji pripada funkciji, desno u onom koji pripada pozivaocu." },
      { k: 2, say: "Funkcija se završava. Levi omotač nestaje, i odnese znak sa sobom. Desni živi dalje, i znak čeka u njemu." },
      { k: 3, say: "Ono što pozivalac pročita sledeće: levo <code>5</code>, desno <code>&lt;</code>. Levo je opet pojeden jedan znak, iako je korišćen baš <code>Peekable</code>. Test <code>wrapper_must_be_shared</code>." },
    ],
    draw({ k }) {
      const m = [], col = (id, x, title, own) => {
        m.push(label(`${id}t`, x, 22, title));
        m.push(...box(`${id}f`, { x, y: 34, w: 330, h: 56 }, k >= 2 ? "number je završena" : "number(chars)", { lines: [k ? "vraća 12" : "čita cifre"], size: 15, state: k === 2 ? "ghost" : k ? "seen" : "active" }));
        const gone = own && k >= 2;
        m.push(...box(`${id}p`, { x, y: 122, w: 330, h: 56 }, gone ? "omotač je nestao" : k ? (k === 3 ? "mesto je prazno" : "čeka: <") : "mesto je prazno", { lines: [own ? "Peekable, pripada funkciji" : "Peekable, pripada pozivaocu"], size: 15, state: gone ? "compare" : k === 1 || k === 2 ? "found" : "idle" }));
        if (k === 3) m.push(mark.cell(`${id}n`, x, 214, 330, 40, own ? "sledeći znak: 5" : "sledeći znak: <", { size: 15, state: own ? "compare" : "found" }));
        else m.push(mark.cell(`${id}n`, x, 214, 330, 40, "sledeći znak: ?", { size: 15, state: "ghost" }));
        m.push(label(`${id}l`, x, 206, "šta dobije pozivalac"));
      };
      col("l", 20, "nov omotač u funkciji", true);
      col("r", 400, "zajednički omotač", false);
      m.push(mark.text("in", 20, 284, "tekst: 12<5", { size: 14, cls: "strong" }));
      return m;
    },
  };
  const CASES = [["1.5", 3, "tačka pripada broju"], ["1..5", 1, "tačka je početak opsega"]];
  const ahead = {
    label: "Kad jedan znak unapred nije dovoljan", height: 270,
    frames: () => [
      { k: 0, say: "Dva teksta: decimalni broj i opseg. Oba počinju isto, cifrom pa tačkom." },
      { k: 1, say: "Posle cifre 1 oba čitača pogledaju sledeći znak. Oba vide tačku, i iz toga ne mogu da odluče." },
      { k: 2, say: "Odluku donosi znak iza tačke. <code>Peekable</code> ga ne pokazuje, ali se može kopirati: <code>let mut ahead = chars.clone()</code>, pa dvaput <code>next</code> na kopiji. Original se ne pomera." },
      { k: 3, say: "Gore je iza tačke cifra, pa je broj <code>1.5</code>. Dole je još jedna tačka, pa je broj samo <code>1</code>, a <code>..5</code> ostaje za sledeći deo. Test <code>two_ahead</code>." },
    ],
    draw({ k }) {
      const m = [];
      CASES.forEach(([t, len, why], r) => {
        const y = 40 + r * 112;
        m.push(label(`t${r}`, 20, y - 12, r ? "opseg" : "decimalni broj"));
        [...t].forEach((c, i) => m.push(mark.cell(`c${r}_${i}`, 20 + i * 52, y, 46, 46, c, { size: 20, state: k === 3 ? (i < len ? "found" : "idle") : k && i === 0 ? "seen" : k === 1 && i === 1 ? "compare" : k === 2 && i === 2 ? "active" : k === 2 && i === 1 ? "seen" : "idle" })));
        m.push(...box(`b${r}`, { x: 330, y: y - 4, w: 400, h: 56 }, ["još se ne zna", "vidi se tačka: nije dovoljno", r ? "iza tačke je tačka" : "iza tačke je cifra", `broj je ${t.slice(0, len)}`][k], { lines: [["čita se prva cifra", "peek pokazuje samo jedan znak", "pročitano na kopiji iteratora", why][k]], size: 15, state: ["idle", "compare", "active", "found"][k] }));
      });
      return m;
    },
  };

  LC.start({
    title: "Peekable instead of a flag", group: "Iterators", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "next_if uzme sledeći znak samo ako odgovara. take_while pojede jedan previše, pa od bar 100 nastane tačno 100.",
    input: {
      fields: [{ id: "text", label: "uslov", size: 30 }],
      presets: [
        { label: "Bez razmaka", values: { text: "cena>=100 kol<5" } },
        { label: "Sa razmacima", values: { text: "cena >= 9 kol < 5" } },
        { label: "Zagrade", values: { text: "(a<b)&(b<=c)" } },
        { label: "Znak bez para", values: { text: "x<>y>==1" } },
        { label: "Jedna reč", values: { text: "cena" } },
      ],
      parse({ text }) {
        const t = text.trim();
        if (!t) throw new Error("Upiši bar jedan znak koji nije razmak.");
        if (t.length > MAX) throw new Error(`Uslov ima ${t.length} znakova, a na slici staje ${MAX}.`);
        if (!/^[\x20-\x7e]+$/.test(t)) throw new Error("Samo slova engleske abecede, cifre i obični znaci.");
        return { text: t };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        let t = "";
        while (t.length < 1 + Math.floor(rnd() * MAX)) t += pick(["a", "kol", "7", "42", " ", " ", "<", ">", "<=", ">=", "=", "(", ")", "&"]);
        return { text: t.slice(0, MAX).trim() || "a" };
      },
      // Pravilo prvog rešenja: iza svake reči, i iza < ili >, nestane još jedan znak.
      valid({ text }, got, scene) {
        const right = text.match(/[A-Za-z0-9]+|[<>]=?|\S/g);
        if (scene.id !== "take-while") return got === right.join(" | ");
        const eaten = (text.match(/[A-Za-z0-9]+[^]?|[<>]=*[^]?|[^]/g) ?? []).map((p) => (/^[A-Za-z0-9]/.test(p) ? p.match(/^[A-Za-z0-9]+/)[0] : /^[<>]/.test(p) ? p.match(/^[<>]=*/)[0] : p.trim())).filter(Boolean);
        return got === eaten.join(" | ");
      },
    },
    scenes: [task, oneTooMany, withFlag, peeking],
    compare,
    deep: {
      title: "Peekable instead of a flag, dublje",
      figures: { "Struktura": shared, "Rešenje": ahead },
      article: [
        ["Problem", `
          <p>Čitanje u delovima ima pravilo: deo traje <b>dok</b> nešto važi. Da više ne važi, sazna se tek na prvom elementu koji ne odgovara, a on je tada već izvađen iz iteratora. Isto važi za reči u tekstu, za redove dnevnika koji pripadaju istom zahtevu, i za događaje istog dana.</p>`],
        ["Rešenje", `
          <p>Pitati pre uzimanja. <code>Peekable</code> ima mesto za jedan element, a <code>next_if</code> spaja pitanje i uzimanje. Kad element ne odgovara, ostaje na tom mestu i dobije ga sledeći koji pita.</p>
          <p>Jedno mesto ne reši sve. Na slici je broj koji može da ima decimale: tu treba znati i šta je iza tačke. Iterator nad tekstom se jeftino kopira, jer je to par pokazivača, pa se dalje gleda na kopiji.</p>`],
        ["Analogija", `
          <p>Red u pekari i prodavac koji poslužuje porodicu po porodicu. Da bi znao da je porodica gotova, pogleda ko je sledeći. Ako ga prvo pozove do pulta, pa tek onda vidi da je to neko drugi, taj je izgubio mesto u redu.</p>`],
        ["Struktura", `
          <ul><li><b>Izvor</b>: bilo koji iterator, ovde <code>Chars</code>.</li>
          <li><b>Omotač</b>: <code>Peekable</code>, sa jednim odloženim elementom.</li>
          <li><b>Čitač dela</b>: petlja oko <code>next_if</code>, koja uzme svoje i stane.</li>
          <li><b>Glavna petlja</b>: <code>while let Some(c) = chars.next()</code>, po jedan krug za svaki deo.</li></ul>
          <p>Kad se čitači izdvoje u funkcije, svi moraju da dobiju <b>isti</b> omotač. Na slici je šta se desi kad ga jedna od njih napravi za sebe.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Rastavljanje teksta na delove, kad znaci stižu iteratorom.</li>
          <li>Grupisanje uzastopnih elemenata, kad ključ grupe prestane da važi na prvom iz sledeće.</li>
          <li>Spajanje dva uređena toka, gde se gledaju oba sledeća, a uzima manji.</li></ul>
          <p>Ne primenjuje se kad su podaci već niz u memoriji: tada <code>chunk_by</code>, <code>split_at</code> ili <a href="../slice_patterns/index.html">obrazac nad isečkom</a> vide koliko god treba.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Dodaj <code>.peekable()</code> jednom, tamo gde iterator nastaje.</li>
          <li>Svaku petlju „dok važi“ napiši kao <code>while let Some(x) = it.next_if(..)</code>.</li>
          <li>Za tačno određen sledeći element uzmi <code>next_if_eq</code>.</li>
          <li>Pomoćne funkcije neka primaju <code>&amp;mut Peekable&lt;I&gt;</code>.</li>
          <li>U test stavi ulaz <b>bez</b> razmaka između delova. Sa razmacima se pojeden znak ne vidi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> element koji ne odgovara nikad nije u ruci čitača, pa ne može da se izgubi.</li>
          <li><b>Za:</b> nova vrsta dela je nova grana, bez dodatnog stanja.</li>
          <li><b>Protiv:</b> <code>Peekable&lt;Chars&lt;'_&gt;&gt;</code> ulazi u potpis svake pomoćne funkcije.</li>
          <li><b>Protiv:</b> izvor je pročitan jedan element ispred, i ko ga posle koristi mimo omotača, preskočiće ga.</li>
          <li><b>Protiv:</b> samo jedan element unapred.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../concepts/peekable.html"><b>peekable</b></a>: kako je napravljen iznutra, i ostale upotrebe.</li>
          <li><a href="../../concepts/take-while.html"><b>take_while</b></a>: kad je baš on pravi izbor.</li>
          <li><a href="../custom_iterator/index.html"><b>Custom iterator instead of returning a Vec</b></a>: delovi mogu da se daju jedan po jedan, umesto celog <code>Vec</code>-a.</li>
          <li><a href="../slice_patterns/index.html"><b>Slice patterns instead of indexing</b></a>: kad je ceo niz pri ruci.</li>
          <li><a href="../control_flow/index.html"><b>ControlFlow for early exit</b></a>: drugi način da se obilazak zaustavi na pravom mestu.</li>
          <li><a href="../char_boundaries/index.html"><b>Char boundaries instead of byte indices</b></a>: na šta paziti kad se tekst seče umesto da se čita.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/iter/struct.Peekable.html#method.next_if" target="_blank" rel="noopener">Peekable::next_if</a>, <a href="https://doc.rust-lang.org/std/iter/struct.Peekable.html#method.next_if_eq" target="_blank" rel="noopener">Peekable::next_if_eq</a>, <a href="https://doc.rust-lang.org/std/iter/struct.Peekable.html#method.peek" target="_blank" rel="noopener">Peekable::peek</a> i <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.take_while" target="_blank" rel="noopener">Iterator::take_while</a>.</p>`],
      ],
    },
  });
})();
