// String to Integer (atoi): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const CELL = 42, STEP = 46;
  const MIN = -(2n ** 31n), MAX = 2n ** 31n - 1n;
  const show = (c) => (c === " " ? "␣" : c);
  const q = (c) => `<code>${esc(show(c))}</code>`;
  const qs = (s) => (s === "" ? "prazan tekst" : `<code>${esc([...s].map(show).join(""))}</code>`);
  const dots = (n) => String(n).replace("-", "−").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const isDigit = (c) => c >= "0" && c <= "9" && c.length === 1;

  /** Granice delova teksta: razmaci, znak, cifre, i vrednost pre i posle zadržavanja. */
  function scan(s) {
    let i = 0;
    while (s[i] === " ") i++;
    const spaces = i, sign = s[i] === "+" || s[i] === "-" ? s[i] : "";
    if (sign) i++;
    const from = i;
    while (i < s.length && isDigit(s[i])) i++;
    const digits = s.slice(from, i), exact = BigInt(digits || "0") * (sign === "-" ? -1n : 1n);
    return { spaces, sign, from, to: i, digits, exact, value: exact < MIN ? MIN : exact > MAX ? MAX : exact };
  }
  const stopReason = (s, i) => (i >= s.length ? "Tekst je potrošen." : `Sledeći znak je ${q(s[i])}, a to nije cifra.`);
  const times = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, text) => mark.text(key, x, y, text, { cls: "label", size: 15 });
  const counter = (text) => label("count", 20, 26, text);
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 19 })] : []);
  const left = (n) => Math.max(20, (W - Math.max(1, n) * STEP) / 2);
  const X = (i, n) => left(n) + i * STEP;
  /** Ceo tekst kao polja; `sub` su indeksi. */
  const text = (s, y, state) => [...s].map((c, i) => mark.cell("t" + i, X(i, s.length), y, CELL, 42, show(c), { sub: i, size: 19, state: state(i) }));
  const bigValue = (y, name, value, state = "idle") => [label("vn", W / 2 - 122, y + 27, name), mark.cell("value", W / 2 - 110, y, 220, 42, value, { size: 20, state })].map((m) => (m.key === "vn" ? { ...m, anchor: "end" } : m));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 330,
    lead: "Pročitaj ceo broj sa početka teksta <code>s</code>, po strogo zadatim pravilima, i vrati ga kao <code>i32</code>.",
    frames({ s }) {
      const r = scan(s), f = [];
      f.push({ part: "", say: `Ulaz je ${s === "" ? "prazan tekst" : `tekst od ${times(s.length, "znaka", "znaka", "znakova")}: ${qs(s)}`}. Razmak je nacrtan kao <code>␣</code> da bi se video. U tekstu može da bude bilo čega, a broj se čita samo sa početka.` });
      f.push({ part: "spaces", say: r.spaces ? `<b>Prvo pravilo:</b> razmaci na početku se preskaču. Ovde ih ima ${r.spaces}.` : `<b>Prvo pravilo:</b> razmaci na početku se preskaču. Ovde ih nema.` });
      const next = s[r.from];
      f.push({ part: "sign", say: r.sign ? `<b>Drugo pravilo:</b> zatim sme da stoji najviše jedan znak. Ovde je to ${q(r.sign)}, pa je broj ${r.sign === "-" ? "negativan" : "pozitivan"}.${next === "+" || next === "-" || next === " " ? ` Iza njega je ${q(next)}. Posle znaka mora odmah da dođe cifra, pa će čitanje ovde stati.` : ""}` : `<b>Drugo pravilo:</b> zatim sme da stoji najviše jedan znak, plus ili minus. Ovde ga nema, pa je broj pozitivan.` });
      f.push({ part: "digits", text: r.digits ? `${r.sign === "-" ? "−" : ""}${r.digits}` : "nema cifara", say: r.digits ? `<b>Treće pravilo:</b> čitaju se cifre, sve do prvog drugog znaka. ${stopReason(s, r.to)}${/^0+\d/.test(r.digits) ? " Vodeće nule su dozvoljene i ne menjaju vrednost." : ""}${/\d/.test(s.slice(r.to)) ? " Cifre koje se pojave kasnije ne računaju se." : ""}` : `<b>Treće pravilo:</b> čitaju se cifre, sve do prvog drugog znaka. ${stopReason(s, r.to)} Nije pročitana nijedna cifra, a za takav slučaj je dogovoren odgovor 0.` });
      f.push({ part: "digits", done: true, text: r.exact !== r.value ? `${dots(r.exact)}  →  ${dots(r.value)}` : dots(r.value), answer: String(r.value),
        say: r.exact !== r.value ? `<b>Četvrto pravilo:</b> broj ${dots(r.exact)} ne staje u <code>i32</code>, čiji je opseg od −2.147.483.648 do 2.147.483.647. Vraća se najbliža granica, <b>${dots(r.value)}</b>.`
          : `<b>Četvrto pravilo:</b> ako broj ne staje u <code>i32</code>, vraća se najbliža granica. Ovde staje, pa je odgovor <b>${dots(r.value)}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const r = scan(s), m = [counter(`dužina teksta: ${s.length}`)];
      const order = ["", "spaces", "sign", "digits"].indexOf(f.part);
      m.push(...text(s, 80, (i) => (order === 0 ? "idle" : i < r.spaces ? (order === 1 ? "active" : "dim") : i < r.from ? (order === 2 ? "compare" : order > 2 ? "seen" : "idle") : i < r.to ? (order === 3 ? "found" : "idle") : order === 3 ? "dim" : "idle")));
      if (s === "") m.push(mark.cell("none", X(0, 0), 80, CELL, 42, "", { state: "ghost" }));
      const steps = ["1. razmaci", "2. znak", "3. cifre", "4. granice"], at = f.done ? 3 : order - 1;
      steps.forEach((t, i) => m.push(mark.cell("s" + i, 62 + i * 162, 184, 150, 38, t, { size: 15, state: i === at ? "active" : i < at ? "seen" : "idle" })));
      m.push(...formula(278, f.text));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Tekst počinje brojem, ali iza broja može da stoji bilo šta, a i ispred njega mogu da budu razmaci. Treba pročitati taj broj i zanemariti ostatak. Ime <code>atoi</code> dolazi iz jezika C i znači <i>ASCII to integer</i>.</p>
        <p>Pravila se primenjuju baš ovim redom, i svako samo jednom:</p>
        <ol><li>preskoči razmake;</li><li>pročitaj plus ili minus, ako postoji;</li><li>čitaj cifre dok ih ima;</li><li>ako broj ne staje u <code>i32</code>, vrati najbližu granicu.</li></ol>
        <p>Ako nema nijedne cifre, odgovor je 0.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Dužina je od 0 do 200 znakova.</b> Tekst sme da bude prazan, a broj sme da ima mnogo više cifara nego što staje u bilo koji ugrađeni tip.</li>
        <li><b>Znakovi su engleska slova, cifre, razmak, plus, minus i tačka.</b> Svaki zauzima jedan bajt.</li></ul>`],
      ["Zašto je zadatak teži nego što izgleda", `
        <p>Nijedan korak nije složen, ali ih je više, a ulaz skoro ništa ne obećava. Zato zadatak ima mnogo neuspešnih pokušaja. Evo slučajeva koji najčešće otkriju grešku:</p>
        <table><thead><tr><th>Ulaz</th><th>Odgovor</th><th>Zašto</th></tr></thead><tbody>
        <tr><td><code>"+-12"</code></td><td>0</td><td>Dozvoljen je samo jedan znak</td></tr>
        <tr><td><code>"  +  413"</code></td><td>0</td><td>Posle znaka razmaci više nisu dozvoljeni</td></tr>
        <tr><td><code>"0-1"</code></td><td>0</td><td>Cifra 0 je pročitana, minus prekida čitanje</td></tr>
        <tr><td><code>"words and 987"</code></td><td>0</td><td>Broj nije na početku</td></tr>
        <tr><td><code>"   -042"</code></td><td>−42</td><td>Vodeća nula je dozvoljena</td></tr>
        <tr><td><code>""</code></td><td>0</td><td>Nema nijedne cifre</td></tr>
        <tr><td><code>"-91283472332"</code></td><td>−2147483648</td><td>Ne staje, pa se vraća donja granica</td></tr></tbody></table>`],
      ["Granice nisu simetrične", `
        <p>Tip <code>i32</code> ide od −2.147.483.648 do 2.147.483.647. Negativnih vrednosti ima jednu više. Ko prvo pročita cifre kao pozitivan broj, pa mu tek na kraju promeni znak, mora da pazi na baš taj jedan broj: 2.147.483.648 kao pozitivan ne staje, a kao negativan je ispravan.</p>`],
      ["Tri načina da se isto uradi", `
        <ol><li>Izdvoji se deo teksta koji je broj, pa se pozove gotova metoda <code>parse</code>.</li>
        <li>Napravi se konačni automat, u kom svako pravilo postaje stanje.</li>
        <li>Napiše se jedan prolaz sa indeksom i računa se usput.</li></ol>
        <p>Sva tri su linearna i ne traže dodatnu memoriju. Razlika je u tome koliko je lako proveriti da su pravila ispravno zapisana.</p>`],
    ],
  };

  // ---------- 1. parse ----------
  const library = {
    id: "parse", tab: "1. Isečak i parse", name: "Isečak i parse", file: "library_parse", title: "Pronađi gde je broj, a čitanje prepusti biblioteci", height: 410,
    time: "O(n)", space: "O(1)",
    lead: "Metoda <code>parse</code> ume da pročita broj i da prijavi prekoračenje, ali ne trpi ništa viška. Zato se prvo izdvoji tačno onaj deo teksta koji je broj.",
    pro: "Nema ručnog računanja; razlog greške stiže iz biblioteke", con: "Cifre se čitaju dvaput: prvo se prebroje, pa se pretvaraju",
    why: [["Prednost", "Svaki red radi jednu imenovanu stvar, pa se pravila lako prepoznaju u kodu."], ["Mana", "Mora se znati šta <code>parse</code> tačno prihvata i koje greške vraća."]],
    frames({ s }) {
      const r = scan(s), f = [], t = s.slice(r.spaces), u = s.slice(r.from), n = s.slice(r.spaces, r.to);
      f.push({ rows: 1, hl: ["pub fn my_atoi("], say: `Krećemo od celog teksta. U sledećim koracima se on ne menja i ne kopira. Svaki novi red na crtežu je samo pogled na deo istih bajtova, zato polja ostaju tačno jedno ispod drugog.` });
      f.push({ rows: 2, hl: ["let text = s.trim_start_matches(' ')"], say: r.spaces ? `<code>trim_start_matches(' ')</code> pomera početak za ${times(r.spaces, "razmak", "razmaka", "razmaka")}. Obična metoda <code>trim</code> bi skinula i tabulator i novi red, a zadatak govori samo o razmaku.` : "Razmaka na početku nema, pa <code>text</code> obuhvata isto što i <code>s</code>." });
      f.push({ rows: 3, hl: ["let unsigned = text.strip_prefix("], say: r.sign ? `<code>strip_prefix</code> skida jedan znak, ovde ${q(r.sign)}. Ne skida ih više: ${u[0] === "+" || u[0] === "-" ? `i sledeći znak je ${q(u[0])}, i on ostaje.` : "da iza njega stoji još jedan, ostao bi."}` : "Na početku nema ni plusa ni minusa. <code>strip_prefix</code> tada vraća <code>None</code>, a <code>unwrap_or(text)</code> zadržava ceo tekst." });
      f.push({ rows: 3, count: true, text: `cifara zaredom: ${r.digits.length}`, hl: ["let digits = unsigned.bytes()"], say: r.digits ? `<code>take_while</code> uzima bajtove dok su cifre. ${stopReason(s, r.to)} Izbrojano ih je ${r.digits.length}.` : `<code>take_while</code> staje pre prvog koraka. ${stopReason(s, r.to)} Broj cifara je 0.` });
      f.push({ rows: 4, text: `number = "${n}"`, hl: ["let number = &text[..sign + digits]"], say: n ? `Znak i cifre stoje jedno do drugog, pa je broj običan isečak: prvih ${r.sign ? "1" : "0"} + ${r.digits.length} = ${n.length} bajtova iz <code>text</code>.` : "Nema ni znaka ni cifara, pa je isečak prazan. To nije greška: prazan isečak je sasvim ispravan tekst." });
      const kind = !r.digits ? (n ? "InvalidDigit" : "Empty") : r.exact > MAX ? "PosOverflow" : r.exact < MIN ? "NegOverflow" : null;
      f.push({ rows: 4, done: true, value: String(r.value), text: kind ? `Err(${kind})  →  ${dots(r.value)}` : `Ok(${r.value})`, answer: String(r.value),
        hl: ["match number.parse::<i32>()", kind === "PosOverflow" ? "IntErrorKind::PosOverflow => i32::MAX" : kind === "NegOverflow" ? "IntErrorKind::NegOverflow => i32::MIN" : kind ? "_ => 0," : "Ok(value) => value"],
        say: !kind ? `<code>parse</code> sam razume i znak i vodeće nule i vraća <code>Ok(${r.value})</code>. To je odgovor.`
          : kind.endsWith("Overflow") ? `Broj ${dots(r.exact)} ne staje u <code>i32</code>. <code>parse</code> to ne prećuti, nego vraća grešku vrste <code>${kind}</code>. Iz nje se tačno zna koja je granica prekoračena, pa je odgovor ${dots(r.value)}.`
            : `U isečku nema cifara, pa <code>parse</code> vraća grešku vrste <code>${kind}</code>. Po pravilima zadatka je tada odgovor 0.` });
      return f;
    },
    draw(f, { s }) {
      const r = scan(s), n = s.length, m = [counter("pogledi na isti tekst")], rows = [["s", 0, n], ["text", r.spaces, n], ["unsigned", r.from, n], ["number", r.spaces, r.to]];
      const step = 42, x0 = 112;
      rows.slice(0, f.rows).forEach(([name, a, b], j) => {
        const y = 52 + j * 62;
        m.push(label("n" + j, 20, y + 27, name));
        for (let i = a; i < b; i++) m.push(mark.cell(`r${j}_${i}`, x0 + i * step, y, 38, 40, show(s[i]), { size: 18,
          state: j < f.rows - 1 ? "seen" : j === 3 ? "found" : f.count ? (i < r.to ? "found" : "dim") : "active" }));
        if (a === b) m.push(mark.text("empty" + j, x0, y + 27, "(prazno)", { cls: "label", size: 15 }));
      });
      m.push(...formula(350, f.text));
      if (f.done) m.push(mark.text("ans", W / 2, 388, `vraća se ${dots(r.value)}`, { anchor: "middle", cls: "label", size: 16 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Čitanje broja iz teksta je toliko čest posao da već postoji u standardnoj biblioteci. Metoda <a href="../../concepts/parse.html"><code>parse</code></a> pretvara cifre, razume znak i vodeće nule, i prepoznaje prekoračenje. Nema razloga to pisati ponovo, osim za vežbu.</p>
        <p>Ali <code>parse</code> traži da <b>ceo</b> tekst bude broj. Razmak na početku ili slovo na kraju su za nju greška. Zato je posao ovog rešenja samo da pronađe gde broj počinje i gde se završava.</p>`],
      ["Sve su to pogledi na isti tekst", `
        <p><code>trim_start_matches</code>, <code>strip_prefix</code> i <code>&text[..]</code> ne prave nov tekst. Svaki vraća <code>&str</code>: adresu početka i dužinu, unutar originalnog teksta. Zato je dodatna memorija O(1), iako u kodu postoje četiri promenljive sa tekstom.</p>`],
      ["Kako se dobija dužina znaka", `
        <p>Razlika dužina <code>text.len() - unsigned.len()</code> je 1 ako je znak skinut, a 0 ako nije. Tako nije potrebna posebna promenljiva koja pamti da li je znak postojao.</p>
        <p>Sam znak ne treba ni tumačiti. Ostaje u isečku, i <code>parse</code> ga pročita.</p>`],
      ["Greška kao koristan odgovor", `
        <p>Kad pretvaranje ne uspe, metoda <code>kind()</code> kaže zašto. Ovde su moguće četiri vrste:</p>
        <ul><li><code>PosOverflow</code>: broj je prevelik, odgovor je <code>i32::MAX</code>;</li>
        <li><code>NegOverflow</code>: broj je premali, odgovor je <code>i32::MIN</code>;</li>
        <li><code>Empty</code>: isečak je prazan, odgovor je 0;</li>
        <li><code>InvalidDigit</code>: postoji samo znak, bez cifara, odgovor je opet 0.</li></ul>
        <p>Poslednje dve pokriva zajednička grana <code>_</code>. Ona je i obavezna, jer je tip označen tako da mu se kasnije mogu dodati nove vrste.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Razmaci, brojanje cifara i pretvaranje su tri prolaza, svaki najviše kroz ceo tekst. Pretvaranje može i da se prekine ranije, čim broj prekorači granicu.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>strip_prefix(['+', '-'])</code> prima niz znakova i skida jedan od njih, ma koji. Vraća <code>Option</code>, jer početka možda nema.</li>
        <li><code>take_while(u8::is_ascii_digit)</code> prosleđuje gotovu metodu umesto zatvaranja. Isto bi bilo <code>|b| b.is_ascii_digit()</code>.</li>
        <li>Isečak <code>&text[..sign + digits]</code> broji bajtove. Granica ne može da padne usred znaka, jer su pre nje samo plus, minus i cifre.</li></ul>`],
    ],
  };

  // ---------- 2. automat ----------
  const NODES = { Start: [40, "Start", "razmaci"], Signed: [238, "Signed", "znak"], Number: [436, "Number", "cifre"], End: [634, "kraj", ""] };
  const NW = 94, NY = 226, NH = 46;
  const machine = {
    id: "automat", tab: "2. Konačni automat", name: "Konačni automat", file: "state_machine", title: "Svaki znak pomera čitanje iz stanja u stanje", height: 410,
    time: "O(n)", space: "O(1)",
    lead: "Da li je znak dozvoljen zavisi samo od toga šta je pre njega pročitano. To „šta je pročitano“ ima tri moguće vrednosti, i one su stanja automata.",
    pro: "Sva pravila su na jednom mestu i ne mogu da se preklope", con: "Za ovako mali zadatak deluje opširno",
    why: [["Prednost", "Novo pravilo, recimo decimalna tačka, znači novo stanje, a postojeća ostaju ista."], ["Mana", "Tok čitanja se ne vidi odmah: treba pratiti prelaze."]],
    frames({ s }) {
      const f = [];
      let state = "Start", negative = false, value = 0n;
      const LIMIT = 2n ** 31n;
      f.push({ i: null, to: "Start", neg: false, value: "0", hl: ["let mut state = State::Start"], say: "Automat je uvek u tačno jednom stanju. Na početku je to <code>Start</code>: ništa osim razmaka još nije pročitano. Strelice pokazuju koji znak vodi u koje stanje." });
      let i = 0, stopped = false;
      for (; i < s.length && !stopped; i++) {
        const c = s[i], from = state;
        if (from === "Start" && c === " ") f.push({ i, from, to: "Start", neg: negative, value: String(value), hl: ["(State::Start, b' ') => State::Start"], say: `Razmak u stanju <code>Start</code> ne menja ništa.${i === 0 ? " Isti taj razmak bi u bilo kom drugom stanju prekinuo čitanje, jer za njega tada nema strelice." : ""}` });
        else if (from === "Start" && (c === "+" || c === "-")) { state = "Signed"; negative = c === "-"; f.push({ i, from, to: state, neg: negative, value: String(value), hl: ["negative = byte == b'-'"], say: `Znak ${q(c)} vodi iz <code>Start</code> u <code>Signed</code>, a pamti se da je broj ${negative ? "negativan" : "pozitivan"}. Iz <code>Signed</code> nema strelice za novi znak, pa drugi plus ili minus ne može da prođe.` }); }
        else if (isDigit(c)) {
          const raw = value * 10n + BigInt(c), old = value;
          value = raw > LIMIT ? LIMIT : raw; state = "Number";
          f.push({ i, from, to: state, neg: negative, value: String(value), text: `${old} · 10 + ${c} = ${raw}${raw > LIMIT ? `  →  ${LIMIT}` : ""}`, hl: ["value = (value * 10"],
            say: raw > LIMIT ? `Cifra ${q(c)} bi dala ${dots(raw)}. To je više od 2.147.483.648, pa se vrednost zadržava na toj granici. Koliko god cifara još došlo, ostaće ista.`
              : `Cifra ${q(c)}: dosadašnja vrednost se množi sa 10 i dodaje se ${c}.${from !== "Number" ? ` Stanje prelazi iz <code>${from}</code> u <code>Number</code>.` : " Stanje ostaje <code>Number</code>."}` });
        } else { stopped = true; f.push({ i, from, to: "End", neg: negative, value: String(value), hl: ["_ => break"], say: `Za ${q(c)} iz stanja <code>${from}</code> nema posebne strelice, pa važi grana <code>_</code>: čitanje se prekida.${i + 1 < s.length ? " Ostatak teksta se ne gleda." : ""}` }); break; }
      }
      const signed = negative ? -value : value, v = signed > MAX ? MAX : signed;
      f.push({ i: stopped ? i : null, from: null, to: "End", neg: negative, value: String(v), end: true, text: negative && value ? `−${value}` : signed !== v ? `${signed}  →  ${v}` : "", answer: String(v), hl: ["let signed = if negative", "signed.clamp("],
        say: `${stopped ? "" : "Tekst je potrošen. "}${negative ? "Vrednosti se dodaje minus" : "Broj je pozitivan"}, a <code>clamp</code> ga po potrebi vraća u opseg <code>i32</code>. Rezultat je <b>${dots(v)}</b>.${v === MAX && signed !== MAX ? " Granica 2.147.483.648 je kao pozitivan broj za jedan prevelika." : v === MIN ? " Kao negativan, granični broj 2.147.483.648 tačno staje." : value === 0n && state !== "Number" ? " Nijedna cifra nije pročitana, pa je ostala početna nula." : ""}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.i == null ? (f.end ? "kraj teksta" : "pre prvog znaka") : `znak ${f.i + 1} od ${n}`)];
      m.push(...text(s, 50, (i) => (f.end ? "dim" : f.i == null ? "idle" : i < f.i ? "dim" : i === f.i ? (f.to === "End" ? "compare" : "active") : "idle")));
      const on = (a, b) => (f.from === a && f.to === b ? (b === "End" ? "compare" : "active") : "idle");
      const x = (k) => NODES[k][0], mid = NY + NH / 2;
      const edge = (a, b, t) => { m.push(mark.link(a + b, x(a) + NW + 4, mid, x(b) - 6, mid, { arrow: true, state: on(a, b) }), mark.text(a + b + "t", (x(a) + NW + x(b)) / 2, mid - 10, t, { anchor: "middle", size: 14, cls: on(a, b) === "idle" ? "label" : "strong" })); };
      edge("Start", "Signed", "+ −"); edge("Signed", "Number", "0–9"); edge("Number", "End", "ostalo");
      m.push(mark.arc("SN", x("Start") + NW / 2, x("Number") + NW / 2, NY - 4, { lift: 42, state: on("Start", "Number") }), mark.text("SNt", (x("Start") + x("Number") + NW) / 2, NY - 48, "0–9", { anchor: "middle", size: 14, cls: on("Start", "Number") === "idle" ? "label" : "strong" }));
      m.push(mark.arc("SE", x("Start") + NW / 2, x("End") + NW / 2, NY + NH + 22, { lift: -42, state: on("Start", "End") }), mark.arc("GE", x("Signed") + NW / 2, x("End") + NW / 2 - 14, NY + NH + 22, { lift: -24, state: on("Signed", "End") }), mark.text("SEt", x("Signed") + NW / 2 - 70, NY + NH + 52, "ostalo", { anchor: "middle", size: 14, cls: "label" }));
      for (const [k, [nx, name, sub]] of Object.entries(NODES)) m.push(mark.cell("node" + k, nx, NY, NW, NH, name, { size: 16, sub, state: f.to === k ? (k === "End" ? (f.end ? "found" : "compare") : "active") : "idle" }));
      // Petlje: znak koji ostavlja automat u istom stanju.
      m.push(mark.text("loopS", x("Start") + NW / 2 - 18, NY - 12, "␣ ↻", { anchor: "middle", size: 15, cls: on("Start", "Start") === "idle" ? "label" : "strong" }), mark.text("loopN", x("Number") + NW / 2 + 34, NY - 12, "0–9 ↻", { anchor: "middle", size: 15, cls: on("Number", "Number") === "idle" ? "label" : "strong" }));
      m.push(mark.text("neg", 20, 146, `negative = ${f.neg}`, { size: 15, cls: f.neg ? "strong" : "label" }), mark.text("val", W - 20, 146, `${f.end ? "rezultat" : "value"} = ${f.value}`, { anchor: "end", size: 17, cls: "strong" }));
      m.push(...formula(390, f.text));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Isti znak ima različito značenje zavisno od mesta. Minus je na početku predznak, a posle cifre prekida čitanje. Razmak je na početku dozvoljen, a posle predznaka nije. Umesto da se to rešava nizom promenljivih kao „da li je bio znak“ i „da li je bila cifra“, uvodi se jedna promenljiva: <b>stanje</b>.</p>
        <p>Takvo uređenje se zove <a href="../../concepts/konacni-automat.html">konačni automat</a>: konačan broj stanja i pravila prelaska iz jednog u drugo.</p>`],
      ["Tabela prelaza", `
        <table><thead><tr><th>Stanje</th><th>razmak</th><th>+ ili −</th><th>cifra</th><th>ostalo</th></tr></thead><tbody>
        <tr><td><code>Start</code></td><td>Start</td><td>Signed</td><td>Number</td><td>kraj</td></tr>
        <tr><td><code>Signed</code></td><td>kraj</td><td>kraj</td><td>Number</td><td>kraj</td></tr>
        <tr><td><code>Number</code></td><td>kraj</td><td>kraj</td><td>Number</td><td>kraj</td></tr></tbody></table>
        <p>Cela specifikacija zadatka, osim granica, staje u ovih dvanaest polja. Grane u <code>match</code> su ista tabela zapisana u Rustu: četiri grane pokrivaju sva polja, jer mnoga vode na isto mesto.</p>`],
      ["Zašto su teški slučajevi ovde laki", `
        <p>Za <code>"+-12"</code> prvi znak vodi u <code>Signed</code>, a odatle za minus nema strelice. Čitanje se prekida sa vrednošću 0. Za <code>"  +  413"</code> isto se desi sa razmakom posle plusa. Nijedan od ova dva slučaja nije morao posebno da se predvidi.</p>`],
      ["Zašto se vrednost zadržava na 2³¹", `
        <p>Broj može da ima i 200 cifara, pa ni <code>i64</code> ne bi dugo izdržao. Zato se posle svake cifre vrednost ograniči sa <code>min(LIMIT)</code>. Pre ograničavanja može da bude najviše 2³¹ · 10 + 9, što lako staje u <code>i64</code>.</p>
        <p>Granica je namerno 2³¹, a ne 2³¹ − 1. Kao negativan broj je to baš <code>i32::MIN</code>, a za pozitivan je <code>clamp</code> na kraju spusti na <code>i32::MAX</code>. Kad je granica jednom dostignuta, nove cifre je ne menjaju: 2³¹ · 10 je opet preko nje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki bajt se pogleda jednom i za njega se uradi stalan broj koraka.</p>
        <p><b>Memorija, O(1).</b> Pamte se stanje, predznak i vrednost.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>enum State</code> nabraja sve mogućnosti, pa stanje ne može da dobije besmislenu vrednost, kao što bi broj 7 bio u nekom jeziku sa celobrojnim oznakama.</li>
        <li><code>match (state, byte)</code> istovremeno gleda dve vrednosti. Torka se pravi samo za to poređenje i ne košta ništa.</li>
        <li><code>b'0'..=b'9'</code> je opseg kao uzorak, a <code>b'+' | b'-'</code> znači jedno ili drugo.</li>
        <li><code>break</code> sme da stoji kao vrednost grane. Pošto prekida petlju, ne mora da vrati stanje.</li></ul>`],
    ],
  };

  // ---------- 3. jedan prolaz ----------
  const single = {
    id: "jedan_prolaz", tab: "3. Jedan prolaz", name: "Jedan prolaz", file: "single_pass", best: true, technique: ["Digit by digit"], title: "Jedan indeks, tri koraka, računanje sa zasićenjem", height: 380,
    time: "O(n)", space: "O(1)",
    lead: "Svako pravilo zadatka je jedan kratak deo koda, istim redom kao u opisu. Prekoračenje se ne proverava: aritmetika sama staje na granici.",
    pro: "Kratko, bez pomoćnih tipova, radi i bez šireg tipa od i32", con: "Redosled koraka je bitan i lako ga je poremetiti pri izmeni",
    why: [["Prednost", "Kod se čita isto kao opis zadatka: razmaci, znak, cifre."], ["Na šta paziti", "Negativan broj mora da se gradi oduzimanjem, inače <code>i32::MIN</code> ispadne pogrešan."]],
    frames({ s }) {
      const f = [], r = scan(s), neg = r.sign === "-";
      f.push({ i: 0, phase: 0, value: "0", hl: ["let mut i = 0;"], say: "Indeks <code>i</code> pokazuje na prvi nepročitan bajt. Kretaće se samo udesno, kroz tri dela koda." });
      for (let i = 0; i < r.spaces; i++) f.push({ i: i + 1, at: i, phase: 1, value: "0", hl: ["while bytes.get(i) == Some(&b' ')"], say: i === 0 ? `Na indeksu 0 je razmak, pa se preskače. Petlja ponavlja isto dok god nailazi na razmake.` : `Još jedan razmak, <code>i</code> postaje ${i + 1}.` });
      const c = s[r.spaces];
      f.push({ i: r.from, at: r.sign ? r.spaces : null, phase: 2, value: "0", hl: r.sign ? ["if negative ||"] : ["let negative = bytes.get(i)"],
        say: r.sign ? `Na redu je ${q(r.sign)}, pa je <code>negative = ${neg}</code> i indeks prelazi na ${r.from}. Ovo je <code>if</code>, a ne petlja: najviše jedan znak može da se preskoči.` : c === undefined ? "Bajta na ovom indeksu nema. <code>get</code> zato vraća <code>None</code>, a program ne puca kao što bi sa <code>bytes[i]</code>." : `Na redu je ${q(c)}, što nije ni plus ni minus. Indeks ostaje isti, a broj se smatra pozitivnim.` });
      let v = 0n;
      const clamp = (x) => (x < MIN ? MIN : x > MAX ? MAX : x);
      for (let i = r.from; i < r.to; i++) {
        const d = BigInt(s[i]), old = v, mul = clamp(old * 10n), next = clamp(neg ? mul - d : mul + d), hit = mul !== old * 10n || next !== (neg ? mul - d : mul + d), k = i - r.from;
        v = next;
        const exact = old * 10n + (neg ? -d : d);
        f.push({ i: i + 1, at: i, phase: 3, value: String(v), sat: hit, text: `${old < 0n ? `(${old})` : old} · 10 ${neg ? "−" : "+"} ${d} = ${exact}${hit ? `  →  ${v}` : ""}`, hl: ["value = value.saturating_mul(10)", neg ? "value.saturating_sub(digit)" : "value.saturating_add(digit)"],
          say: hit ? `Tačan rezultat bi bio ${dots(exact)}, a to ne staje u <code>i32</code>. Operacije sa zasićenjem ne prekidaju program i ne daju pogrešan broj, nego ostaju na granici: ${dots(v)}.${i + 1 < r.to ? " Sledeće cifre to više ne mogu da promene." : ""}`
            : k === 0 ? `Prva cifra je ${d}. Vrednost se množi sa 10, pa se cifra ${neg ? "<b>oduzima</b>, jer je broj negativan. Tako vrednost sve vreme ostaje na negativnoj strani" : "dodaje"}.${d === 0n && r.digits.length > 1 ? " Vodeća nula zato ne traži poseban slučaj: 0 · 10 je opet 0." : ""}`
              : `Cifra ${d}: dosadašnje cifre se pomeraju ulevo, a nova dolazi na mesto jedinica. Vrednost je ${dots(v)}.` });
      }
      f.push({ i: r.to, phase: 4, value: String(v), end: true, answer: String(v), hl: ["while let Some(&byte @"], say: `${stopReason(s, r.to)} Uzorak u <code>while let</code> više ne odgovara, pa petlja staje. Vraća se <b>${dots(v)}</b>.${!r.digits ? " Nijedna cifra nije pročitana, pa je ostala početna nula, baš kako zadatak traži." : r.to < s.length ? " Ostatak teksta nije ni pogledan." : ""}` });
      return f;
    },
    draw(f, { s }) {
      const r = scan(s), n = s.length, m = [];
      ["1. razmaci", "2. znak", "3. cifre"].forEach((t, j) => m.push(mark.cell("p" + j, 137 + j * 164, 22, 150, 34, t, { size: 15, state: f.phase === j + 1 ? "active" : f.phase > j + 1 ? "seen" : "idle" })));
      m.push(...text(s, 92, (i) => (i === f.at ? (f.sat ? "compare" : "active") : f.end && i >= r.from && i < r.to ? "found" : i < f.i ? "dim" : "idle")));
      if (n === 0) m.push(mark.cell("none", X(0, 0), 92, CELL, 42, "", { state: "ghost" }));
      m.push(mark.pointer("i", Math.min(W - 20, X(f.i, n) + CELL / 2), 160, "i", { state: f.end ? "found" : "active" }));
      m.push(...bigValue(234, "value", f.value.replace("-", "−"), f.end ? "found" : f.sat ? "compare" : "idle"));
      m.push(label("range", W / 2 + 124, 261, f.sat ? "granica tipa i32" : ""));
      m.push(...formula(322, f.text));
      return m.filter((k) => k.key !== "range" || k.text);
    },
    article: [
      ["Ideja", `
        <p>Opis zadatka je već algoritam: preskoči razmake, pročitaj znak, čitaj cifre. Ovo rešenje ga prati red po red, sa jednim indeksom koji se kreće samo udesno. Svaki deo nastavlja tamo gde je prethodni stao.</p>
        <p>Broj se gradi usput, <a href="../../concepts/cifra-po-cifra.html">cifru po cifru</a>: stara vrednost puta 10, plus nova cifra.</p>`],
      ["Redosled zamenjuje stanja", `
        <p>Automat u prethodnom rešenju pamti dokle se stiglo. Ovde to kaže samo mesto u kodu. Kad se izađe iz petlje za razmake, više se ne može vratiti u nju, pa razmak posle znaka ne može da prođe.</p>
        <p>Zato je bitno da znak proverava <code>if</code>, a ne <code>while</code>. Sa petljom bi <code>"+-12"</code> pogrešno dalo broj.</p>`],
      ["Zasićenje umesto provere", `
        <p>Uobičajen način je da se pre svakog množenja proveri da li je vrednost veća od <code>i32::MAX / 10</code>, a zatim posebno da li je poslednja cifra prevelika. To je mesto na kom se u ovom zadatku najviše greši.</p>
        <p>Metode <a href="../../concepts/saturating-mul.html"><code>saturating_mul</code></a>, <code>saturating_add</code> i <code>saturating_sub</code> rade baš ono što zadatak traži: ako rezultat ne staje u tip, ostaje najbliža granica. Provera ne može da se zaboravi, jer je deo operacije.</p>`],
      ["Zašto granica ostaje tačna i kad ima još cifara", `
        <p>Mora da se proveri i šta se dešava <b>posle</b> zasićenja. Vrednost je tada <code>i32::MAX</code>. Puta 10 je opet preko granice, pa ostaje <code>i32::MAX</code>, i dodavanje cifre ništa ne menja. Stvarni broj je u međuvremenu samo veći, pa je granica i dalje pravi odgovor. Isto važi za donju.</p>
        <p>Granični brojevi koji staju se ne kvare. Za 2.147.483.647 se dobija 214.748.364 · 10 = 2.147.483.640, pa plus 7, i nijednom nije bilo zasićenja.</p>`],
      ["Zašto se kod negativnog broja oduzima", `
        <p>Privlačno je pročitati cifre kao pozitivan broj i na kraju dodati minus. Ali za <code>"-2147483648"</code> bi pozitivna vrednost stala na 2.147.483.647, pa bi rezultat bio −2.147.483.647, za jedan pogrešan.</p>
        <p>Oduzimanjem se sve vreme radi na negativnoj strani, gde taj broj staje. Poslednji korak je −2.147.483.640 − 8 = −2.147.483.648, tačno donja granica.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Indeks se samo povećava, pa sve petlje zajedno imaju najviše n krugova. Ako broj počinje odmah i ima malo cifara, ostatak teksta se i ne čita.</p>
        <p><b>Memorija, O(1).</b> Indeks, predznak i vrednost.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>bytes.get(i)</code> vraća <code>Option</code>, pa uslovi petlji ne moraju da proveravaju kraj teksta. Sa <code>bytes[i]</code> bi prazan tekst prekinuo program.</li>
        <li><code>Some(&byte @ b'0'..=b'9')</code> u jednom potezu proverava da bajt postoji, da je cifra, i daje mu ime. Znak <code>@</code> vezuje ime za vrednost koja odgovara uzorku.</li>
        <li><code>i32::from(byte - b'0')</code> od koda znaka pravi vrednost cifre. Oduzimanje je bezbedno, jer je uzorak već potvrdio da je bajt cifra.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad ulaz ne obećava mnogo, kreni od spiska pravila i napiši po jedan deo koda za svako. Zatim proveri prelaze između delova, jer greške žive tamo.</p>
        <p>Isti način čitanja, sa indeksom koji samo napreduje, koristi se i za izraze (LeetCode 227), verzije programa (165) i svaki drugi zapis koji se čita sleva nadesno.</p>`],
    ],
  };

  LC.start({
    number: 8, title: "String to Integer (atoi)", difficulty: "Srednje", url: "https://leetcode.com/problems/string-to-integer-atoi/",
    meta: {
      date: "2026-12-13",
      card: "čeka: Čitanje brojeva iz nepouzdanog teksta",
      summary: "Pročitaj ceo broj sa početka teksta i zadrži ga u opsegu i32.",
      topics: ["Strings", "Math"],
      techniques: ["Digit by digit", "Finite automaton"],
      structures: ["String"],
      rust: ["saturating_mul", "enum", "parse", "as_bytes", "while let"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 18 }],
      presets: [
        { label: "Razmaci, znak i višak teksta", values: { s: "  -042 kg 7" } },
        { label: "LeetCode 1", values: { s: "42" } },
        { label: "LeetCode 2: vodeća nula", values: { s: "   -042" } },
        { label: "LeetCode 3: slova u sredini", values: { s: "1337c0d3" } },
        { label: "LeetCode 4: minus posle cifre", values: { s: "0-1" } },
        { label: "LeetCode 5: reči pre broja", values: { s: "words and 987" } },
        { label: "Zamka: dva znaka", values: { s: "+-12" } },
        { label: "Zamka: razmak posle znaka", values: { s: "  +  413" } },
        { label: "Zamka: ispod granice", values: { s: "-91283472332" } },
        { label: "Zamka: tačno i32::MIN", values: { s: "-2147483648" } },
        { label: "Zamka: za jedan preveliko", values: { s: "2147483648" } },
        { label: "Prazan tekst", values: { s: "" } },
      ],
      parse(v) {
        if (!/^[A-Za-z0-9 +.-]*$/.test(v.s)) throw new Error("s: dozvoljena su engleska slova, cifre, razmak, plus, minus i tačka.");
        if (v.s.length > 15) throw new Error("s: za prikaz treba najviše 15 znakova.");
        return { s: v.s };
      },
      random(rnd) {
        const pick = (t) => t[Math.floor(rnd() * t.length)], many = (n, t) => Array.from({ length: Math.floor(rnd() * (n + 1)) }, () => pick(t)).join("");
        const digits = rnd() < 0.3 ? pick(["2147483647", "2147483648", "2147483649", "21474836470"]) : many(8, "0123456789");
        return { s: (many(3, " ") + pick(["", "", "+", "-", "-", "+-", "- "]) + digits + many(4, "a. -7")).slice(0, 15) };
      },
      valid: ({ s }, ans) => {
        const m = /^ *([+-]?\d+)/.exec(s), v = m ? BigInt(m[1].replace("+", "")) : 0n;
        return ans === String(v < MIN ? MIN : v > MAX ? MAX : v);
      },
    },
    scenes: [task, library, machine, single],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["zeros", "vodeće nule"], ["nines", "same devetke"], ["spaces", "razmaci"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. „Vodeće nule“ su nule pa 2147483647, „same devetke“ broj koji davno prelazi granicu, a „razmaci“ razmaci pa −42. Zadatak dozvoljava najviše 200 znakova; duži tekstovi su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: jedan prolaz",
      verdict(bench, num) {
        const names = { library_parse: "isečak i <code>parse</code>", state_machine: "konačni automat", single_pass: "jedan prolaz" };
        const at = (layout, n) => bench[layout].find((z) => z.n === n);
        const best = (layout, n) => { const r = at(layout, n), k = Object.keys(names).reduce((a, b) => (r[a] <= r[b] ? a : b)); return `${names[k]} (${num(Math.round(r[k]))} ns)`; };
        const own = (layout, n) => num(Math.round(at(layout, n).single_pass));
        return `<p>Ovaj izbor nije zbog brzine. Sva tri rešenja su O(n) i za tekst kakav se stvarno sreće, od desetak znakova, sva završe za nekoliko desetina nanosekundi. Jedan prolaz je izabran jer prati opis zadatka red po red, nema pomoćnih tipova i prekoračenje rešava sama aritmetika.</p>
        <ul><li><b>Šta kaže merenje:</b> za 100 znakova je na vodećim nulama najbrži ${best("zeros", 100)}, na devetkama ${best("nines", 100)}, a na razmacima ${best("spaces", 100)}. Jedan prolaz je tu izmeren na ${own("zeros", 100)}, ${own("nines", 100)} i ${own("spaces", 100)} ns.</li>
        <li><b>Zašto ne parse:</b> u stvarnom programu je to odličan izbor, jer koristi proverenu biblioteku. Kao vežba preskače ono zbog čega zadatak postoji.</li>
        <li><b>Zašto ne automat:</b> za tri pravila je opširniji nego što treba. Čim pravila bude više, postaje najpregledniji.</li></ul>`;
      },
      article: [
        ["Kako čitati ova tri rešenja", `
          <p>Pravila su svuda ista, a razlikuje se gde su zapisana. Kod prvog su u nazivima metoda iz biblioteke. Kod drugog su u tabeli prelaza. Kod trećeg su u redosledu redova koda.</p>
          <p>Složenost je ista, i ne može da se popravi: broj može da bude na samom kraju dugačkog niza razmaka ili nula, pa se u najgorem slučaju mora pročitati sve.</p>`],
        ["Zašto se redosled menja od ulaza do ulaza", `
          <p>Na grafikonu izaberi „same devetke“. <code>parse</code> tu može da stane čim prekorači granicu, posle desetak cifara, pa mu ostaje samo brojanje cifara. Ostala dva nastavljaju da računaju sa svakom cifrom, iako se vrednost više ne menja.</p>
          <p>Kod „vodećih nula“ te prednosti nema, jer broj do samog kraja staje u tip. Tada se mora obraditi svaka cifra.</p>
          <p>Jedan prolaz bi se mogao ubrzati tako što bi stao kad dostigne granicu. Za tekstove od najviše 200 znakova to ne vredi dodatnog uslova.</p>`],
        ["Cena računanja sa zasićenjem", `
          <p>Jedan prolaz za svaku cifru ima množenje i sabiranje, i oba proveravaju granicu. Automat računa u <code>i64</code>, gde jedno poređenje posle računa pokriva oba. Zato automat na dugačkim nizovima cifara može da bude i brži, iako deluje složenije.</p>
          <p>To je dobar podsetnik: broj redova koda i broj stanja ne govore koliko će program biti brz. To pokazuje tek merenje.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Pišeš stvaran program:</b> <code>parse</code>, uz proveru šta se dešava sa greškom. Obično nije ni poželjno da se loš ulaz prećutno pretvori u nulu.</li>
          <li><b>Format je složeniji</b>, sa decimalama, eksponentom ili jedinicama: konačni automat.</li>
          <li><b>Pravila su kratka i idu jedno za drugim:</b> jedan prolaz.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Regularni izraz.</b> Pravila staju u jedan obrazac, ali je za to potrebna spoljna biblioteka, a broj se posle ipak mora pročitati i ograničiti.</li>
          <li><b>Rekurzija po znakovima.</b> Isti koraci kao u jednom prolazu, uz nepotreban stek.</li></ul>`],
      ],
    },
  });
})();
