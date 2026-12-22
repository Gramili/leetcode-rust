// Basic Calculator: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const num = (v) => (v < 0 ? `−${-v}` : String(Math.abs(v)));
  const signed = (v, minus) => `${minus ? "−" : "+"}${v}`;
  const show = (t) => (t === "-" ? "−" : t);
  const MAX_TOKENS = 19, MAX_DEPTH = 4;

  // ---------- račun ----------
  const isNumber = (t) => /^\d/.test(t);
  /** Ispravan izraz kao spisak znakova; broj je jedan znak. Baca grešku koja kaže šta ne valja. */
  function tokenize(text) {
    const bad = /[^\d+\-()\s−]/.exec(text);
    if (bad) throw new Error(`izraz: znak „${bad[0]}“ nije dozvoljen, samo cifre, +, − i zagrade.`);
    if (/\d\s+\d/.test(text)) throw new Error("izraz: između dva broja nema operatora.");
    const tokens = text.replaceAll("−", "-").match(/\d+|[+\-()]/g) ?? [];
    if (!tokens.length) throw new Error("izraz: treba bar jedan broj.");
    if (tokens.length > MAX_TOKENS) throw new Error(`izraz: za prikaz treba najviše ${MAX_TOKENS} brojeva, operatora i zagrada ukupno.`);
    let at = 0;
    const sum = (depth) => {
      if (depth > MAX_DEPTH) throw new Error(`izraz: za prikaz su dozvoljene najviše ${MAX_DEPTH} zagrade jedna u drugoj.`);
      if (tokens[at] === "-") at++;
      for (;;) {
        const t = tokens[at++];
        if (t === "(") { sum(depth + 1); if (tokens[at++] !== ")") throw new Error("izraz: zagrada nije zatvorena."); }
        else if (t == null || !isNumber(t)) throw new Error(`izraz: umesto broja ili zagrade stoji ${t == null ? "kraj" : `„${show(t)}“`}.`);
        else if (t.length > 3) throw new Error("izraz: za prikaz brojevi idu do 999.");
        if (tokens[at] !== "+" && tokens[at] !== "-") return;
        at++;
      }
    };
    sum(0);
    if (at < tokens.length) throw new Error(tokens[at] === ")" ? "izraz: zatvorena zagrada nema svoj par." : "izraz: nedostaje operator.");
    return tokens.map((t) => (isNumber(t) ? String(Number(t)) : t));
  }
  /** Za brojeve i otvorene zagrade: minusi koji na njih deluju. Za zagrade i par i visina onoga što je unutra. */
  function analyse(tokens) {
    const around = [[]], open = [], info = tokens.map(() => ({}));
    let now = [];
    tokens.forEach((t, i) => {
      if (t === "+") now = around.at(-1);
      else if (t === "-") now = [...around.at(-1), i];
      else if (t === "(") { info[i] = { minuses: now, inner: 0 }; open.push(i); around.push(now); }
      else if (t === ")") {
        const o = open.pop(); around.pop(); info[o].close = i; info[i].open = o;
        if (open.length) info[open.at(-1)].inner = Math.max(info[open.at(-1)].inner, info[o].inner + 1);
      } else info[i] = { minuses: now, minus: now.length % 2 === 1 };
    });
    return info;
  }
  /** Vrednost kad se zagrade samo obrišu, bez obrtanja znakova: česta greška. */
  const withoutParens = (tokens) => { let total = 0, sign = 1; for (const t of tokens) { if (t === "+") sign = 1; else if (t === "-") sign = -1; else if (isNumber(t)) total += sign * Number(t); } return total; };
  const opened = (tokens) => { const info = analyse(tokens); return tokens.map((t, i) => [t, i]).filter(([t]) => isNumber(t)).map(([t, i]) => ({ i, v: Number(t), minus: info[i].minus, minuses: info[i].minuses })); };
  const total = (tokens) => opened(tokens).reduce((a, x) => a + (x.minus ? -x.v : x.v), 0);

  // ---------- zajedničko crtanje ----------
  const CH = 36;
  const grid = (n) => { const step = Math.min(46, 716 / n), w = step - 4; return { step, w, x: (i, count = n) => (W - (count * step - 4)) / 2 + i * step }; };
  const fit = (t, w, most = 17) => Math.min(most, Math.floor((w - 2) / (String(t).length * 0.6)));
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const note = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", size: 17, ...o });
  const answerText = (y, v) => mark.text("answer", W / 2, y, `vrednost: ${num(v)}`, { anchor: "middle", cls: "strong", size: 20 });
  const row = (tokens, y, look) => { const g = grid(tokens.length); return tokens.map((t, i) => mark.cell("t" + i, g.x(i), y, g.w, CH, show(t), { size: fit(t, g.w), ...look(i) })); };
  const box = (key, x, y, w, t, state, h = CH) => mark.cell(key, x, y, w, h, t, { size: fit(t, w), state });
  /** Brojevi bez zagrada, svaki sa svojim konačnim znakom. */
  const chips = (list, y, look) => { const step = Math.min(64, 720 / list.length), x = (W - (list.length * step - 6)) / 2; return list.map((c, k) => mark.cell("c" + c.i, x + k * step, y, step - 6, CH, signed(c.v, c.minus), { size: 17, state: look(c) })); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta minus ispred zagrade radi brojevima u njoj", height: 350,
    lead: "Dat je tekst sa brojevima, znacima + i −, zagradama i razmacima. Treba izračunati vrednost, bez gotove funkcije koja izvršava tekst kao program.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Tekst je, na primer, ${code("(1+(4+5+2)-3)+(6+8)")}, i odgovor je 23. Nema množenja ni deljenja, pa nema ni prednosti operatora. Ostaju samo sabiranje, oduzimanje i pitanje šta zagrade menjaju.</p>`],
      ["Šta zagrade stvarno menjaju", `
        <p>Sabirci smeju da se sabiraju bilo kojim redom, pa zagrada iza plusa ne menja ništa: ${code("5 + (3 - 1)")} je isto što i ${code("5 + 3 - 1")}. Zagrada iza minusa obrće znak <b>svakom</b> sabirku u sebi: ${code("5 - (3 - 1)")} je ${code("5 - 3 + 1")}. Oduzima se razlika, a ona je za 1 manja od 3, pa je sa 3 oduzeto za 1 previše i to mora da se vrati.</p>`],
      ["Ukupan znak broja", `
        <p>Kad su zagrade jedna u drugoj, obrtanja se slažu. Na broj deluju njegov sopstveni znak i znak ispred svake zagrade u kojoj se nalazi. Dva minusa se ponište, pa je važno samo da li ih je <b>paran ili neparan</b> broj. Tako svaki izraz iz ovog zadatka postaje običan spisak brojeva sa znakom, bez ijedne zagrade.</p>
        <p>Dokaz ide po dubini: spoljašnja zagrada se otvori po pravilu iznad, i u izrazu je jedna zagrada manje, a vrednost je ista. To se ponavlja dok ih ima.</p>`],
      ["Zamke", `
        <ul><li><b>Samo obrisane zagrade.</b> Za početni primer daju −10 umesto 6. Na primeru bez minusa ispred zagrade greška se ne vidi.</li>
        <li><b>Minus bez broja ispred sebe.</b> ${code("-7")}, ${code("-(2 + 3)")} i ${code("(-1 + 4)")} su ispravni. Minus tu ne oduzima od nečega, nego menja znak. Isto se dobije ako se zamisli nula ispred njega, pa ne treba poseban slučaj.</li>
        <li><b>Broj od više cifara</b> stiže cifru po cifru, a razmaka može biti svuda osim unutar broja.</li>
        <li><b>Poslednji broj.</b> Iza njega ne mora da stoji ništa, pa ga operator neće završiti.</li>
        <li><b>Dubina.</b> U 300.000 znakova staje skoro 150.000 zagrada jedna u drugoj.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 300.000 znakova: cifre, ${code("+ - ( )")} i razmak.</li>
        <li>Izraz je ispravan. Plus se ne javlja kao znak broja, a minus može, i nikad nema dva operatora zaredom.</li>
        <li>Svaki broj i svaki račun staje u ${code("i32")}.</li></ul>
        <p>Ograničenja su napisana po sećanju i nisu proverena na LeetCode-u.</p>`],
    ],
    frames({ tokens }) {
      const info = analyse(tokens), list = opened(tokens), f = [], ans = total(tokens), wrong = withoutParens(tokens);
      const flips = tokens.findIndex((t, i) => t === "(" && tokens[i - 1] === "-");
      f.push({ say: `Zagrada ${tokens.includes("(") ? "je na slici okvir oko onoga što je u njoj" : "ovde nema"}. Traži se vrednost celog izraza.` });
      if (wrong !== ans) f.push({ wrong, say: `Najbrža ideja je da se zagrade obrišu i brojevi saberu sa znakom koji stoji ispred njih. Izađe ${num(wrong)}, a to nije tačno. Negde se izgubio minus ispred zagrade.` });
      if (flips >= 0) f.push({ flip: flips, say: `Ovde se oduzima cela zagrada. Svaki broj koji je u njoj sabran zato smanjuje rezultat, a svaki koji je oduzet ga povećava. <b>Minus ispred zagrade obrće znak svemu u njoj</b>, pa i zagradama dublje.` });
      let told = 0;
      list.forEach((x, k) => {
        const c = x.minuses.length;
        const why = c === 0 ? "nijedan minus ne deluje na njega, pa ostaje plus" : c === 1 ? `deluje jedan minus${isNumber(tokens[x.minuses[0] + 1]) ? ", njegov sopstveni" : ", onaj ispred zagrade"}, pa je znak minus`
          : `${c} ${plural(c, "minus deluje", "minusa deluju", "minusa deluje")} na njega. ${told++ ? "" : "Svaka dva se ponište, pa je važno samo da li ih je paran broj. "}${c % 2 ? "Ovde je neparan: minus" : "Ovde jeste: plus"}`;
        f.push({ upto: k + 1, at: x.i, say: `Broj ${x.v}: ${why}.` });
      });
      f.push({ upto: list.length, done: true, answer: ans, say: `Ostao je spisak brojeva sa znakom, bez zagrada, i njegov zbir je ${num(ans)}. <b>Zagrade se mogu otvoriti čim se za svaki broj zna ukupan znak.</b> Ostaje pitanje kako da program taj znak zna dok čita sleva nadesno.` });
      return f;
    },
    draw(f, { tokens }) {
      const info = analyse(tokens), list = opened(tokens), g = grid(tokens.length), Y = 110, m = [];
      const acts = f.at != null ? info[f.at].minuses : f.flip != null ? [f.flip - 1] : [];
      const span = f.flip != null ? [f.flip, info[f.flip].close] : null;
      tokens.forEach((t, i) => {
        if (t !== "(") return;
        const pad = 10 + 12 * info[i].inner, x = g.x(i) - 3, holds = f.at > i && f.at < info[i].close;
        m.push(mark.cell("g" + i, x, Y - pad, g.x(info[i].close) + g.w + 3 - x, CH + 24 + 2 * pad - 10, "", { state: i === f.flip || (holds && acts.includes(i - 1)) ? "compare" : holds ? "seen" : "idle" }));
      });
      const known = new Map(list.slice(0, f.upto ?? 0).map((c) => [c.i, c.minus ? "−" : "+"]));
      m.push(...row(tokens, Y, (i) => ({ sub: known.get(i) ?? "", state: f.done ? (isNumber(tokens[i]) ? "found" : "dim") : i === f.at ? "active" : acts.includes(i) ? "compare" : span && i > span[0] && i < span[1] && isNumber(tokens[i]) ? "seen" : "idle" })));
      if (f.upto) m.push(label("cl", W / 2, 236, "isto, bez zagrada", { anchor: "middle" }), ...chips(list.slice(0, f.upto), 248, (c) => (f.done ? "found" : c.i === f.at ? "active" : "seen")));
      if (f.wrong != null) m.push(note("t", 270, `samo obrisane zagrade: ${num(f.wrong)}, pogrešno`));
      if (f.flip != null) m.push(note("t", 270, "minus ispred zagrade obrće sve u njoj"));
      if (f.done) m.push(answerText(326, f.answer));
      return m;
    },
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "najdublja", tab: "1. Najdublja prvo", name: "Najdublja zagrada prvo", file: "innermost", technique: ["Brute force"], title: "Zameni zagradu brojem, pa čitaj ispočetka", height: 300,
    time: "O(n²)", space: "O(1)",
    lead: "Kao na papiru: nađe se zagrada u kojoj nema drugih zagrada, izračuna se, i u tekstu se zameni svojom vrednošću. Kad zagrada više nema, ostaje običan zbir.",
    pro: "Svaki korak je ispravan izraz koji se može ispisati i proveriti okom", con: "Posle svake zagrade se ostatak teksta pomera, a pretraga kreće od početka",
    why: [["Prednost", "Nema nikakvog pamćenja zagrada: redosled određuje sam tekst."], ["Mana", "Sa mnogo zagrada vreme raste sa kvadratom dužine."]],
    article: [
      ["Ideja", `
        <p>Zagrade smetaju samo zato što se ne zna odakle početi. Ali uvek postoji bar jedna u kojoj nema drugih, i nju je lako naći: <b>prva zatvorena zagrada u tekstu zatvara poslednju otvorenu ispred sebe</b>. Između te dve nema nijedne druge, jer bi inače neka bila zatvorena ranije.</p>
        <p>Njen sadržaj je običan zbir. Izračuna se, upiše umesto cele zagrade, i izraz ima jednu zagradu manje. To je ${concept("gruba-sila", "gruba sila")}: prepisuje se ceo izraz zbog svake zagrade.</p>`],
      ["Minus minus", `
        <p>Vrednost zagrade može da bude negativna, pa zamena napravi nešto čega u zadatku nema: dva minusa zaredom. Od ${code("5-(2-3)")} nastane ${code("5--1")}. Zato pomoćna funkcija prihvata i niz znakova ispred broja i svaki minus obrne znak. Istim pravilom se obradi i minus na samom početku.</p>`],
      ["Zašto je kvadratno", `
        <p>Svaka zamena skrati tekst, pa sve iza nje mora da se pomeri, a sledeća pretraga opet kreće od prvog znaka. Kod ${code("1-(2-(3-(...)))")} sa n znakova ima n / 4 zagrada, a svaka pretraga prvo pređe sve što je ispred prve zatvorene. Za 300.000 znakova to su milijarde pročitanih znakova.</p>
        <p>Da se levi, već pročitani deo ne čita ponovo, dovoljno je zapamtiti ga. Baš to radi stek u trećem rešenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> kad zagrada ima srazmerno dužini, a O(n) kad ih nema. <b>Memorija, O(1):</b> izmene idu u sam ulazni tekst. Vrednost je uvek kraća od zagrade iz koje je nastala, i kad dobije cifru više: od ${code("(99+1)")} ostane ${code("100")}. Tekst zato nikad ne raste, a posebno se pravi samo kratak zapis te vrednosti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("find(')')")} traži sleva, a ${code("rfind('(')")} zdesna, i to samo u delu pre zatvorene. Vidi ${concept("str-find", "str::find")}.</li>
        <li>${code("replace_range(open..=close, …)")} zameni deo teksta drugim, i različite dužine. Mesta su bajtovi, što je ovde isto što i znakovi.</li>
        <li>Razmake ne treba brisati unapred: ${code("flat")} ih preskače.</li></ul>`],
    ],
    frames({ tokens }) {
      const info = analyse(tokens), f = [];
      let items = tokens.map((t, i) => ({ key: i, t: show(t), raw: t })), moved = 0, first = true;
      const snap = (o) => f.push({ items: items.map((x) => ({ ...x })), moved, ...o });
      const flat = (list) => { let sum = 0, sign = 1; for (const x of list) { if (x.raw === "-") sign = -sign; else if (x.raw !== "+") { sum += sign * Number(x.raw); sign = 1; } } return sum; };
      snap({ hl: ["let mut text = s;"], say: tokens.includes("(") ? "Traži se zagrada u kojoj nema drugih. Samo nju je moguće odmah izračunati." : "Zagrada nema, pa je ceo izraz već običan zbir." });
      for (;;) {
        const close = items.findIndex((x) => x.raw === ")");
        if (close < 0) break;
        const open = items.slice(0, close).findLastIndex((x) => x.raw === "("), inside = items.slice(open + 1, close), v = flat(inside), text = inside.map((x) => x.t).join(" ");
        snap({ pick: [items[open].key, items[close].key], within: inside.map((x) => x.key), formula: `${text} = ${num(v)}`, hl: ["while let Some(close) = text.find(')') {", "let open = text[..close].rfind('(')", "let value = flat(&text[open + 1..close]);"], say: `${first ? `Prva <b>zatvorena</b> zagrada, čitano sleva, zatvara poslednju otvorenu ispred sebe. Između njih zato nema drugih zagrada. ` : "Opet od početka: prva zatvorena i poslednja otvorena ispred nje. "}${code(text)} je ${num(v)}.` });
        const rest = items.length - close - 1, doubled = v < 0 && items[open - 1]?.raw === "-";
        moved += rest;
        items = [...items.slice(0, open), { key: items[open].key, t: num(v), raw: String(v) }, ...items.slice(close + 1)];
        snap({ fresh: items[open].key, hl: ["text.replace_range(open..=close, &value.to_string());"], say: `Cela zagrada postaje ${num(v)}. ${rest ? `Ono iza nje se pomera ulevo${first ? ", i to je cena ovog rešenja" : ""}.` : "Iza nje nema ničega."}${doubled ? ` Sada stoje dva minusa zaredom, i oni se ponište: ${code(`− ${num(v)}`)} je ${code(`+ ${-v}`)}.` : ""}` });
        first = false;
      }
      const ans = flat(items);
      snap({ done: true, answer: ans, hl: ["flat(&text) as i32"], say: `Nema više zagrada, pa se saberu preostali brojevi: ${num(ans)}.${moved ? ` Usput je ${moved} ${plural(moved, "put pomeren", "puta pomeren", "puta pomeren")} neki broj, operator ili zagrada.` : ""}` });
      return f;
    },
    draw(f, { tokens }) {
      const g = grid(tokens.length), n = f.items.length;
      const m = f.items.map((x, i) => mark.cell("t" + x.key, g.x(i, n), 80, g.w, CH, x.t, { size: fit(x.t, g.w), state: f.done ? "found" : f.pick?.includes(x.key) ? "active" : f.within?.includes(x.key) ? "compare" : x.key === f.fresh ? "found" : "idle" }));
      if (f.formula) m.push(note("formula", 170, f.formula));
      m.push(label("moved", W / 2, 215, `pomeranja: ${f.moved}`, { anchor: "middle" }));
      if (f.done) m.push(answerText(265, f.answer));
      return m;
    },
  };

  // ---------- 2. rekurzija ----------
  const HL = { digit: "number = number * 10 + i64::from(byte - b'0')", op: ["total += sign * number;", "sign = if byte == b'-' { -1 } else { 1 };"] };
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", technique: ["Recursive descent parsing", "Recursion"], title: "Zagrada je ceo nov zadatak", height: 350,
    time: "O(n)", space: "O(d)",
    lead: "U zagradi stoji izraz istog oblika kao i ceo tekst. Zato ga računa ista funkcija, a pozivalac rezultat koristi kao da je pročitao broj.",
    pro: "Najkraći zapis, i lako se proširi množenjem ili funkcijama", con: "Svaka zagrada je otvoren poziv; kod najdubljeg ulaza se potroši skoro ceo stack programa",
    why: [["Prednost", "Na kratkom i srednjem izrazu je u merenju ravna ostalima ili brža."], ["Mana", "Dubina zavisi od ulaza. Prepunjen stack ne vraća grešku, nego prekida program."]],
    article: [
      ["Ideja", `
        <p>Pravilo zapisa se poziva na samo sebe: izraz je zbir sabiraka, a sabirak je broj ili <b>izraz u zagradi</b>. ${concept("rastavljanje-po-gramatici", "Rastavljanje po gramatici")} od pravila pravi funkciju, pa i funkcija poziva samu sebe.</p>`],
      ["Zajednički čitač", `
        <p>Svi pozivi čitaju iz istog ${code("Bytes")}, prosleđenog kao ${code("&mut")}. Kad unutrašnji poziv pročita svoju zatvorenu zagradu i vrati se, pozivalac nastavlja od prvog znaka iza nje. Mesto u tekstu se ne prenosi i ne vraća posebno.</p>`],
      ["Minus bez posebnog slučaja", `
        <p>Svaki poziv počinje sa ${code("total = 0")} i ${code("number = 0")}. Kad odmah naiđe minus, u zbir se doda nula, a znak postane minus. ${code("-(2 + 3)")} se tako računa kao ${code("0 - (2 + 3)")}, i isto važi odmah posle otvorene zagrade.</p>`],
      ["Koliko duboko sme", `
        <p>Svaki otvoren poziv zauzima mesto na ${concept("stek", "stack-u poziva")}. U probi na ovom računaru, sa stack-om od 8 MB, optimizovan program je izdržao oko 174.000 zagrada jednu u drugoj, a neoptimizovan oko 52.000. Zadatak dozvoljava skoro 150.000. Znači da tačnost zavisi od toga kako je program preveden i koliki stek ima nit u kojoj radi; nit u Rustu podrazumevano ima samo 2 MB.</p>
        <p>Za tekst koji piše korisnik dubinu treba ograničiti brojačem i vratiti grešku.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> svaki znak pročita tačno jedan poziv. <b>Memorija, O(d)</b>, gde je d najveća dubina zagrada.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(byte) = text.next()")}, a ne ${code("for")}: petlja ${code("for")} bi čitač uzela za sebe, pa unutrašnji poziv ne bi mogao da ga koristi. Vidi ${concept("while-let", "while let")}.</li>
        <li>${code("break")} u grani ${code("match")} prekida petlju oko njega, jer ${code("match")} sam nije petlja.</li></ul>`],
    ],
    frames({ tokens }) {
      const f = [], calls = [{ from: 0, total: 0, sign: 1, number: 0 }], said = new Set();
      const snap = (i, o) => f.push({ i, calls: calls.map((c) => ({ ...c })), ...o });
      const once = (k, long, short) => (said.has(k) ? short : (said.add(k), long));
      snap(-1, { hl: ["sum(&mut s.bytes()) as i32"], say: "Prvi poziv čita od početka. Svaki poziv ima svoj zbir, svoj znak i svoj broj, i kreće od nule." });
      tokens.forEach((t, i) => {
        const c = calls.at(-1);
        if (isNumber(t)) { c.number = Number(t); snap(i, { hl: [HL.digit], say: once("n", `Broj ${t} se sklapa cifru po cifru${t.length > 1 ? `: ${[...t].map((_, k) => t.slice(0, k + 1)).join(", pa ")}` : ""}. U zbir ulazi tek kad ga nešto završi, ali traka već pokazuje šta će izaći: ${num(c.total + c.sign * c.number)}.`, `Broj ${t} ima znak ${c.sign < 0 ? "minus" : "plus"}: u ovom pozivu je za sada ${num(c.total + c.sign * c.number)}.`) }); }
        else if (t === "(") { calls.push({ from: i, total: 0, sign: 1, number: 0 }); snap(i, { hl: ["b'(' => number = sum(text),"], say: once("(", "Otvorena zagrada: počinje <b>nov poziv</b>, sa svojim zbirom od nule. Spoljašnji stoji i čeka, i pamti dokle je stigao. Znak ispred zagrade unutrašnjeg poziva se ne tiče.", "Nov poziv, opet od nule. Spoljašnji čekaju.") }); }
        else if (t === ")") {
          const v = c.total + c.sign * c.number;
          snap(i, { back: v, hl: ["b')' => break,", "total + sign * number"], say: once(")", `Zatvorena zagrada završava poziv. On vraća ${num(v)}, a onome ko je čekao to izgleda kao da je pročitao broj ${num(v)}.`, `Poziv se završava i vraća ${num(v)}.`) });
          calls.pop(); calls.at(-1).number = v;
        } else {
          const empty = i === 0 || tokens[i - 1] === "(";
          c.total += c.sign * c.number; c.number = 0; c.sign = t === "-" ? -1 : 1;
          snap(i, { hl: HL.op, say: empty ? `Ispred ovog minusa nema broja. ${code("number")} je 0, pa se doda nula i račun je isti kao za ${code("0 − …")}. Poseban slučaj nije potreban.` : once("o", `Operator završava ono ispred sebe: zbir u ovom pozivu je ${num(c.total)}. ${t === "-" ? "Minus" : "Plus"} se pamti za ono što tek dolazi.`, `Zbir je ${num(c.total)}, a sledeći ima znak ${t === "-" ? "minus" : "plus"}.`) });
        }
      });
      const c = calls[0], ans = c.total + c.sign * c.number, deepest = Math.max(...f.map((x) => x.calls.length));
      f.push({ i: tokens.length, calls: [{ ...c }], back: ans, done: true, answer: ans, hl: ["while let Some(byte) = text.next() {", "total + sign * number"], say: `Tekst je pročitan. Iza poslednjeg ${isNumber(tokens.at(-1)) ? "broja" : "sabirka"} nije bilo operatora, pa se on dodaje tek sada. Prvi poziv vraća ${num(ans)}. Najviše ${deepest === 1 ? "je bio otvoren jedan poziv" : `poziva odjednom: ${deepest}`}.` });
      return f;
    },
    draw(f, { tokens }) {
      const g = grid(tokens.length), n = tokens.length, upto = Math.min(Math.max(f.i, 0), n - 1), m = [];
      m.push(...row(tokens, 30, (i) => ({ state: f.done || i < f.i ? "dim" : i === f.i ? "active" : "idle" })));
      m.push(label("bl", W / 2, 96, "otvoreni pozivi i njihov zbir do sada; unutrašnji je niže", { anchor: "middle" }));
      f.calls.forEach((c, d) => {
        const x = g.x(c.from), w = g.x(upto) + g.w - x, last = d === f.calls.length - 1, v = c.total + c.sign * c.number;
        const t = last && f.back != null ? (w > 110 ? `vraća ${num(f.back)}` : num(f.back)) : num(v);
        m.push(box("b" + d, x, 108 + d * 36, w, t, last ? (f.back != null ? "found" : "active") : "seen", 30));
      });
      if (f.done) m.push(answerText(326, f.answer));
      return m;
    },
  };

  // ---------- 3. stek zbirova ----------
  const stackSum = {
    id: "zbirovi", tab: "3. Stek zbirova", name: "Stek odloženih zbirova", file: "stack_sum", technique: [], title: "Odloži nedovršen zbir dok se zagrada ne izračuna", height: 350,
    time: "O(n)", space: "O(d)",
    lead: "Ono što je u rekurziji pamtio poziv koji čeka, ovde stoji na steku: zbir ispred zagrade i znak uz nju. Posle zatvorene zagrade račun se nastavlja tačno odatle.",
    pro: "Radi za svaku dubinu, a vrednost svake zagrade je usput poznata", con: "Po otvorenoj zagradi pamti dva broja, 16 bajta",
    why: [["Prednost", "Isto što i rekurzija, samo stek ne može da prekine program."], ["Mana", "Računa vrednost svake zagrade posebno, iako je niko ne traži."]],
    article: [
      ["Ideja", `
        <p>Kad se naiđe na zagradu, dosadašnji račun je prekinut na pola: zna se zbir i znak, a ne zna se šta dolazi iza znaka. Ta dva podatka su sve što treba za nastavak. Odlože se na ${concept("stek", "stek")}, a unutrašnji zbir krene od nule.</p>
        <p>Zagrade se zatvaraju obrnuto od redosleda otvaranja, pa je na vrhu uvek baš onaj račun koji treba nastaviti.</p>`],
      ["Zagrada postaje broj", `
        <p>Pri zatvaranju se vrednost zagrade upiše u ${code("number")}, kao da je pročitana iz teksta. Dalje je ne razlikuje ništa: sledeći operator je dodaje u spoljašnji zbir istim redom koda kao i običan broj. Zato nema zasebnog množenja znakom pri zatvaranju.</p>`],
      ["Odnos prema rekurziji", `
        <p>Koraci su isti, jedan prema jedan. Poziv odgovara ${code("push")}, a povratak ${code("pop")}. Razlika je gde podaci stoje: ${code("Vec")} je u običnoj memoriji i raste po potrebi, a stack poziva ima unapred određenu veličinu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> po znaku najviše jedno stavljanje ili skidanje. <b>Memorija, O(d):</b> dva broja od po 8 bajta za svaku otvorenu zagradu. Za 150.000 otvorenih to je 2,4 MB.</p>`],
      ["Zamke i detalji u Rustu", `
        <ul><li><b>Znak se vraća na plus.</b> Posle ${code("(")} mora i ${code("total = 0")} i ${code("sign = 1")}. Ako se zaboravi drugo, minus ispred zagrade se uračuna dvaput: jednom unutra i jednom pri zatvaranju.</li>
        <li>${code("(total, sign) = outside.pop()…")} dodeljuje dve postojeće promenljive odjednom.</li>
        <li>${code("expect")} je u redu samo zato što zadatak garantuje ispravan izraz. Za tuđ tekst je višak zatvorena zagrada obična greška u unosu, a ne razlog da program stane.</li></ul>`],
    ],
    frames({ tokens }) {
      const f = [], stack = [], said = new Set();
      let sum = 0, sign = 1, number = 0;
      const snap = (i, o) => f.push({ i, sum, sign, number, stack: stack.map((s) => [...s]), ...o });
      const once = (k, long, short) => (said.has(k) ? short : (said.add(k), long));
      snap(-1, { hl: ["let mut outside: Vec<(i64, i64)> = Vec::new();"], say: "Tri vrednosti opisuju gde se stalo: zbir, znak i broj koji se čita. Stek je prazan dok nema otvorenih zagrada." });
      tokens.forEach((t, i) => {
        if (isNumber(t)) { number = Number(t); snap(i, { hot: "number", hl: [HL.digit], say: once("n", `Pročitan je broj ${t}. Čeka u svom polju dok ga ne završi operator, zagrada ili kraj teksta.`, `Broj ${t} čeka.`) }); }
        else if (t === "(") {
          stack.push([sum, sign]); sum = 0; sign = 1;
          const [a, b] = stack.at(-1);
          snap(i, { hot: "push", hl: ["outside.push((total, sign));", "(total, sign) = (0, 1);"], say: once("(", `Račun ${code(`${num(a)} ${b < 0 ? "−" : "+"} …`)} je prekinut na pola, jer se ne zna koliko vredi zagrada. Odlaže se na stek, a zbir počinje od nule i sa plusom.`, `Odlaže se ${code(`${num(a)} ${b < 0 ? "−" : "+"} …`)}, i opet se kreće od nule.`) });
        } else if (t === ")") {
          const inside = sum + sign * number;
          number = inside; [sum, sign] = stack.pop();
          snap(i, { hot: "pop", hl: ["number = total + sign * number;", "(total, sign) = outside.pop()"], say: once(")", `Zagrada vredi ${num(inside)}. Ta vrednost ide u polje za broj, <b>kao da je pročitana iz teksta</b>, a sa steka se vraća račun koji je čekao: ${code(`${num(sum)} ${sign < 0 ? "−" : "+"} …`)}.`, `Zagrada vredi ${num(inside)}, a nastavlja se ${code(`${num(sum)} ${sign < 0 ? "−" : "+"} …`)}.`) });
        } else {
          const before = `${num(sum)} ${sign < 0 ? "−" : "+"} ${number < 0 ? `(${num(number)})` : num(number)}`, empty = i === 0 || tokens[i - 1] === "(";
          sum += sign * number; number = 0; sign = t === "-" ? -1 : 1;
          snap(i, { hot: "sum", hl: HL.op, say: empty ? "Minus bez broja ispred sebe: zbir ostaje nula, a znak postaje minus." : `${once("o", "Operator završava broj ispred sebe. ", "")}Zbir: ${code(before)} = ${num(sum)}. Zapamćen je znak ${t === "-" ? "minus" : "plus"}.` });
        }
      });
      const ans = sum + sign * number;
      snap(tokens.length, { done: true, answer: ans, hl: ["(total + sign * number) as i32"], say: `Kraj teksta: dodaje se i poslednji broj, ${code(`${num(sum)} ${sign < 0 ? "−" : "+"} ${number < 0 ? `(${num(number)})` : num(number)}`)} = ${num(ans)}. Stek je prazan, jer je svaka zagrada zatvorena.` });
      return f;
    },
    draw(f, { tokens }) {
      const m = row(tokens, 30, (i) => ({ state: f.done || i < f.i ? "dim" : i === f.i ? "active" : "idle" })), bw = 92, x = (k) => 226 + k * 108;
      [["zbir", num(f.sum), "sum"], ["znak", f.sign < 0 ? "−" : "+", "sign"], ["broj", num(f.number), "number"]].forEach(([name, v, id], k) => m.push(
        label("l" + id, x(k) + bw / 2, 112, name, { anchor: "middle" }),
        box(id, x(k), 120, bw, v, f.done ? "found" : f.hot === id || (f.hot === "sum" && id === "sign") ? "active" : f.hot === "push" && id !== "number" ? "active" : f.hot === "pop" ? (id === "number" ? "found" : "compare") : "seen")));
      m.push(label("sl", W / 2, 206, "odloženi računi, vrh je desno", { anchor: "middle" }));
      const w = 104, left = (W - (Math.max(1, f.stack.length) * (w + 8) - 8)) / 2;
      f.stack.forEach(([a, b], k) => m.push(box("s" + k, left + k * (w + 8), 216, w, `${num(a)} ${b < 0 ? "−" : "+"} …`, f.hot === "push" && k === f.stack.length - 1 ? "compare" : "seen")));
      if (!f.stack.length) m.push(label("se", W / 2, 240, "prazan", { anchor: "middle", size: 15 }));
      if (f.done) m.push(answerText(310, f.answer));
      return m;
    },
  };

  // ---------- 4. znakovi ----------
  const signs = {
    id: "znakovi", tab: "4. Stek znakova", name: "Stek znakova", file: "signs", best: true, technique: [], title: "Otvori zagrade u hodu", height: 350,
    time: "O(n)", space: "O(d)",
    lead: "Vrednost zagrade nikom ne treba. Dovoljno je znati ukupan znak oko nje, pa svaki broj ide pravo u konačan zbir, kao da zagrada nema.",
    pro: "Za otvorenu zagradu pamti samo jedan znak, i na najdubljem ulazu je u merenju najbrže", con: "Radi samo za + i −: sa množenjem zagrada ne može tako da se otvori",
    why: [["Zašto je izabrano", "Linearno za svaki ulaz, ne može da prepuni stack programa i pamti najmanje."], ["Kada ne", "Čim se pojavi množenje, vrednost zagrade ipak treba, pa se vraća stek zbirova ili rekurzija."]],
    article: [
      ["Ideja", `
        <p>Scena „Zadatak“ pokazuje da je izraz isto što i spisak brojeva sa ukupnim znakom. Ovde se taj znak ne računa za svaki broj ispočetka, nego se održava: ${code("outer")} je znak oko zagrade u kojoj se trenutno čita. Kod operatora nastane znak za ono što dolazi:</p>
        <ul><li>${code("+")} ga prepiše,</li><li>${code("-")} ga obrne.</li></ul>
        <p>Ako iza operatora dođe broj, to je njegov konačan znak. Ako dođe zagrada, to je novi ${code("outer")} za sve u njoj.</p>`],
      ["Zašto treba stek, a ne jedan znak", `
        <p>Kad se zagrada zatvori, mora da se zna znak oko <b>prethodne</b>. On se ne može izvesti iz trenutnog, jer se ne vidi da li je zagrada koja se zatvara imala ispred sebe plus ili minus. Zato se stari znak odloži na ${concept("stek", "stek")} pri otvaranju i skine pri zatvaranju. Kod zatvorene zagrade se zbir uopšte ne dira.</p>`],
      ["Parnost i XOR", `
        <p>Znak je minus ako na broj deluje neparan broj minusa. Za parnost je dovoljan jedan bit, a novi minus ga obrne: ${code("outer ^ (byte == b'-')")}. To je ${concept("xor", "XOR")}: dva jednaka se ponište. Na steku je zato ${code("bool")}, jedan bajt po zagradi, umesto dva broja od po osam.</p>`],
      ["Zamka: zbir usput može da izađe iz i32", `
        <p>Zadatak obećava da svaki račun staje u ${code("i32")}, ali misli na račun <b>sa zagradama</b>. Otvaranjem se redosled promeni. Kod ${code("-2000000000 - (2000000000 - 2000000000)")} je zagrada nula i sve staje. Bez zagrada se prvo računa −2.000.000.000 − 2.000.000.000, i to više ne staje, iako je konačan zbir opet −2.000.000.000.</p>
        <p>Zato je zbir ${code("i64")}. Najviše 150.000 brojeva ispod 2³¹ daje najviše oko 3 · 10¹⁴, pa mesta ima mnogo. Na kraju se vrednost vrati u ${code("i32")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> po znaku jedan korak. <b>Memorija, O(d):</b> jedan bajt po otvorenoj zagradi, za 150.000 zagrada oko 150 KB. Bez zagrada se ne zauzima ništa, jer prazan ${code("Vec")} ne traži memoriju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Minus na početku i odmah posle zagrade ne traži ništa posebno: ${code("number")} je tada 0, pa se doda nula.</li>
        <li>Posle ${code(")")} ostaje stari ${code("minus")}, ali to ne smeta: pre sledećeg broja mora da dođe operator, a on ga postavi. Poslednji broj u zagradi još nije dodat, i baš zato ${code("minus")} pri zatvaranju ne sme da se menja.</li>
        <li>${code("if minus { -number } else { number }")} je izraz, pa može desno od ${code("+=")}.</li></ul>`],
    ],
    frames({ tokens }) {
      const f = [], waiting = [], list = [], said = new Set();
      let outer = false, minus = false, sum = 0, pending = null;
      const snap = (i, o) => f.push({ i, around: [...waiting, outer], minus, sum, pending, list: list.map((c) => ({ ...c })), ...o });
      const once = (k, long, short) => (said.has(k) ? short : (said.add(k), long));
      const name = (b) => (b ? "minus" : "plus"), flush = () => { if (pending != null) { const c = list.at(-1); sum += c.minus ? -c.v : c.v; pending = null; } };
      snap(-1, { hl: ["let (mut outer, mut minus) = (false, false);"], say: "Oko celog izraza se zamišlja plus. Pamte se samo znakovi oko otvorenih zagrada, i konačan zbir. Nijedna zagrada neće dobiti svoj zbir." });
      tokens.forEach((t, i) => {
        if (isNumber(t)) { list.push({ i, v: Number(t), minus }); pending = i; snap(i, { hl: [HL.digit], say: once("n", `Broj ${t} odmah dobija konačan znak, ${name(minus)}, i time mesto u spisku bez zagrada. U zbir ulazi kad ga nešto završi.`, `Broj ${t} ide u spisak sa znakom ${name(minus)}.`) }); }
        else if (t === "(") { waiting.push(outer); outer = minus; snap(i, { hot: "push", hl: ["waiting.push(outer);", "outer = minus;"], say: once("(", `Znak ispred zagrade je ${name(outer)}, i on sada važi za <b>sve u njoj</b>. Stari znak ostaje na steku, levo, da bi se znalo na šta se vratiti.`, `Oko ove zagrade je ukupno ${name(outer)}.`) }); }
        else if (t === ")") { outer = waiting.pop(); snap(i, { hot: "pop", hl: ["b')' => outer = waiting.pop()"], say: once(")", `Zagrada se zatvara: njen znak se skida, i opet važi ${name(outer)}. <b>Zbir se ne menja</b>, jer brojevi iz zagrade već imaju svoje mesto.`, `Znak te zagrade se skida; oko čitanja je opet ${name(outer)}.`) }); }
        else {
          const had = pending != null;
          flush(); minus = outer !== (t === "-");
          snap(i, { hot: "sign", hl: ["total += if minus { -number } else { number };", "minus = outer ^ (byte == b'-');"], say: `${had ? once("f", `Operator završava broj ispred sebe, pa je zbir sada ${num(sum)}. `, `Zbir je ${num(sum)}. `) : i === 0 || tokens[i - 1] === "(" ? "Minus bez broja ispred sebe: zbiru se doda nula. " : ""}${t === "-" ? (outer ? once("mm", "Minus unutar dela sa znakom minus: <b>dva se ponište</b>, pa sledeći broj ide sa plusom.", "Minus obrće minus: sledeći ide sa plusom.") : once("mp", "Oko čitanja je plus, pa minus ostaje minus.", "Sledeći ide sa minusom.")) : outer ? once("pm", "Ovde piše plus, ali je oko zagrade minus. Sledeći broj se zato <b>oduzima</b>.", "Plus prepisuje znak oko zagrade, minus.") : "Plus prepisuje znak oko čitanja: plus."}` });
        }
      });
      flush();
      snap(tokens.length, { done: true, answer: sum, hl: ["(total + if minus { -number } else { number }) as i32"], say: `Kraj teksta završava i poslednji broj: ${num(sum)}. Svaki broj je dodat jednom, a od zagrada je pamćen samo znak.` });
      return f;
    },
    draw(f, { tokens }) {
      const marks = new Map(f.list.map((c) => [c.i, c.minus ? "−" : "+"])), m = row(tokens, 24, (i) => ({ sub: marks.get(i) ?? "", state: f.done || i < f.i ? "dim" : i === f.i ? "active" : "idle" }));
      m.push(label("al", 70, 118, "znak oko zagrada, spolja ka unutra"));
      f.around.forEach((b, k) => m.push(box("a" + k, 70 + k * 48, 128, 42, b ? "−" : "+", k === f.around.length - 1 ? (f.done ? "found" : f.hot === "push" || f.hot === "pop" ? "active" : "compare") : "seen")));
      m.push(label("ml", 560, 118, "znak za sledeći"), box("minus", 560, 128, 42, f.minus ? "−" : "+", f.hot === "sign" ? "active" : "seen"));
      m.push(label("cl", W / 2, 204, "isto, bez zagrada", { anchor: "middle" }));
      if (f.list.length) m.push(...chips(f.list, 214, (c) => (f.done ? "found" : c.i === f.pending ? "active" : "seen")));
      m.push(f.done ? answerText(310, f.answer) : note("sum", 290, `zbir: ${num(f.sum)}`));
      return m;
    },
  };

  LC.start({
    strict: true,
    number: 224, title: "Basic Calculator", difficulty: "Teško", url: "https://leetcode.com/problems/basic-calculator/",
    meta: {
      date: "2026-12-20",
      card: "izraz-iz-teksta",
      summary: "Vrednost izraza zadatog tekstom, sa sabiranjem, oduzimanjem i zagradama.",
      topics: ["Math", "Stack", "Strings"],
      techniques: ["Brute force", "Recursive descent parsing", "Recursion"],
      structures: ["Stack", "String", "Vec"],
      rust: ["i64::from", "match", "push and pop", "str::find", "while let"],
    },
    input: {
      fields: [{ id: "s", label: "izraz", size: 30 }],
      presets: [
        { label: "Minus u minusu", values: { s: "-(3 - (10 - 4) + 2) + 5" } },
        { label: "LeetCode 1", values: { s: "1 + 1" } },
        { label: "LeetCode 2", values: { s: " 2-1 + 2 " } },
        { label: "LeetCode 3", values: { s: "(1+(4+5+2)-3)+(6+8)" } },
        { label: "Najdublje", values: { s: "1-(2-(3-(4-(5))))" } },
        { label: "Minus posle zagrade", values: { s: "7 - (-2 + 12)" } },
        { label: "Zagrada oko broja", values: { s: "((42))" } },
        { label: "Jedan broj", values: { s: "365" } },
      ],
      parse: (v) => ({ tokens: tokenize(v.s) }),
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k);
        const sum = (depth) => {
          const out = r(4) === 0 ? ["-"] : [], parts = 1 + r(3);
          for (let i = 0; i < parts; i++) {
            if (i) out.push(r(2) ? "+" : "-");
            if (depth < MAX_DEPTH && r(5) < 2) out.push("(", ...sum(depth + 1), ")"); else out.push(String(r(r(3) ? 20 : 1000)));
          }
          return out;
        };
        for (;;) { const tokens = sum(0); if (tokens.length <= MAX_TOKENS) return { tokens }; }
      },
      /** Nezavisno od scena: izraz je ispravan i kao JavaScript, pa ga računa sam jezik. Brojevi su već bez vodećih nula. */
      valid: ({ tokens }, ans) => ans === new Function(`return ${tokens.join(" ")}`)(),
    },
    scenes: [task, brute, recursive, stackSum, signs],
    compare: {
      nLabel: "broj znakova u tekstu",
      race: [10, 100, 1000, 10000],
      layouts: [["mixed", "izmešano, do četiri zagrade u dubinu"], ["flat", "bez zagrada"], ["deep", "svaka zagrada u prethodnoj"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji izraz. Pravljenje ulaza i oslobađanje memorije se ne mere. Najduži tekst ima 300.000 znakova, koliko zadatak dozvoljava; gruba sila je merena samo do 10.000.",
      verdictTitle: "Izabrano: stek znakova",
      verdict(bench, fmt) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return fmt(v < 10 ? Math.round(v * 100) / 100 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${fmt(Math.round(v))} ns` : v < 1e6 ? `${fmt(Math.round(v / 100) / 10)} µs` : `${fmt(Math.round(v / 1e5) / 10)} ms`);
        const N = 300000, big = { mixed: at("mixed", N), flat: at("flat", N), deep: at("deep", N) }, brute = at("deep", 10000);
        const names = { innermost: "najdublja prvo", recursive: "rekurzija", stack_sum: "stek zbirova" }, kinds = { mixed: "izmešano", flat: "bez zagrada", deep: "sve u dubinu" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] != null && b[k] < b.signs * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${fmt(b.n)}: ${t(b[k])} prema ${t(b.signs)}`)));
        return `<p>Linearno je, ne zavisi od stack-a programa i pamti samo jedan bajt po otvorenoj zagradi. Najduži dozvoljen tekst, 300.000 znakova, izračuna za ${t(Math.min(...Object.values(big).map((b) => b.signs)))} do ${t(Math.max(...Object.values(big).map((b) => b.signs)))}.</p>
        <ul><li><b>Zašto ne stek zbirova:</b> ista složenost i isti broj koraka, ali na stek ide 16 puta više podataka. Kad su zagrade najdublje, traje ${x(big.deep.stack_sum, big.deep.signs)} puta toliko; bez zagrada, kad je stek prazan, odnos je ${x(big.flat.stack_sum, big.flat.signs)}.</li>
        <li><b>Zašto ne rekurzija:</b> za izmešan tekst je odnos ${x(big.mixed.recursive, big.mixed.signs)}, a za najdublji ${x(big.deep.recursive, big.deep.signs)}. Presudna nije brzina, nego to što najdublji dozvoljen ulaz u neoptimizovanom programu prepuni stack od 8 MB.</li>
        <li><b>Zašto ne najdublja prvo:</b> O(n²). Sa zagradama u dubinu, za 10.000 znakova traje ${t(brute.innermost)}, ${x(brute.innermost, brute.signs)} puta duže od izabranog.</li>
        <li><b>Gde izabrano gubi</b> (za više od 5 %): ${loses.length ? `${loses.join("; ")}.` : "nigde."} Kad je tekst kratak, oseti se prvo zauzimanje memorije za stek, koje rekurzija nema.</li></ul>`;
      },
      article: [
        ["Šta ko pamti o otvorenoj zagradi", `
          <table><thead><tr><th>rešenje</th><th>šta je zapamćeno</th><th>šta se desi pri zatvaranju</th></tr></thead><tbody>
          <tr><td>najdublja prvo</td><td>ništa, traži se ponovo</td><td>tekst se prepiše</td></tr>
          <tr><td>rekurzija</td><td>ceo poziv koji čeka</td><td>poziv vrati vrednost</td></tr>
          <tr><td>stek zbirova</td><td>zbir i znak</td><td>vrednost zagrade uđe u stari zbir</td></tr>
          <tr><td>stek znakova</td><td>samo znak</td><td>vrati se stari znak, zbir se ne dira</td></tr></tbody></table>`],
        ["Zašto poslednje ne važi za množenje", `
          <p>Minus se „raspodeli“ na svaki sabirak: −(a − b) = −a + b, i za to je dovoljan jedan bit. Množenje se takođe raspodeljuje, 3 · (a − b) = 3a − 3b, pa bi se umesto znaka mogao pamtiti činilac. Ali kod (a − b) · 3 činilac dolazi tek <b>posle</b> zagrade, kad su brojevi već u zbiru, a deljenje celih brojeva se uopšte ne raspodeljuje: (1 + 1) / 2 je 1, a 1 / 2 + 1 / 2 je 0.</p>
          <p>Zato opšti kalkulator mora da izračuna vrednost zagrade. Kako se tada vodi računa o prednosti operatora, pokazuje <a href="../leetcode_0227_basic_calculator_2/index.html#zadatak">zadatak 227</a>, a oba problema zajedno rešava kartica <code>izraz-iz-teksta</code>.</p>`],
        ["Veza sa zadacima 20 i 150", `
          <ul><li><a href="../leetcode_0020_valid_parentheses/index.html#stek">Zadatak 20</a> ima isti stek, samo pamti koja je zagrada otvorena. Ovde je vrsta samo jedna, pa se pamti šta ona znači.</li>
          <li><a href="../leetcode_0150_evaluate_rpn/index.html#stek">Zadatak 150</a> dobija izraz kom zagrade i ne trebaju, jer je redosled računanja već zapisan. Ovaj zadatak je ono što se dešava pre toga.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prevod u obrnutu poljsku notaciju.</b> Dva steka, jedan za brojeve i jedan za operatore. Kad su svi operatori iste jačine, drugi stek nema šta da odlučuje. Pravi smisao dobija u <a href="../leetcode_0227_basic_calculator_2/index.html#dva_steka">zadatku 227</a>.</li>
          <li><b>Stek u samom ulaznom tekstu.</b> Otvorenih zagrada nikad nije više nego pročitanih znakova, pa bi znakovi mogli da se upisuju preko pročitanog dela, kao u <a href="../leetcode_0020_valid_parentheses/index.html#u_mestu">zadatku 20</a>. Memorija bi bila O(1), ali je ušteda ovde najviše 150 KB.</li>
          <li><b>Čitanje zdesna nalevo.</b> Isti stek, samo se zagrade otvaraju obrnuto. Broj se tada sklapa od poslednje cifre, što je teže, a ništa se ne dobija.</li></ul>`],
      ],
    },
  });
})();
