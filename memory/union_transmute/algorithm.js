// Unions and transmute: stanja memorije red po red (LC.memory), i ispod njih bajtovi (LC.byteRows).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, OK = { state: "found" }, START = "pub fn run(n: u8) -> String {";
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const frame = (vars, hl, say, o = {}) => ({ stack: [run(...vars)], heap: [], count: [0, 0], bytes: [], hl: [hl].flat(), say, ...o });
  const end = (answer, hl, say, o = {}) => ({ stack: [], heap: [], count: [0, 0], bytes: [], answer, hl: [hl].flat(), say, ...o });
  /** Red bajtova; `each(i)` daje stanje pojedinog bajta. */
  const row = (name, list, o = {}, each = () => ({})) => ({ name, fields: list.map((t, i) => ({ t: String(t), size: 1, ...o, ...each(i) })) });
  const whole = (name, t, o = {}) => ({ name, fields: [{ t: String(t), size: 4, ...o }] });

  // ---------- 1. unija ----------
  const onePlace = {
    id: "unija", tab: "1. Unija", name: "Dva polja, jedno mesto", file: "one_place", title: "Kratko polje prepiše deo dugačkog", ...pic(190, 2),
    lead: "Polja strukture stoje jedno iza drugog, a polja unije jedno <b>preko</b> drugog. Ko upiše jedno polje, promenio je i bajtove ostalih.",
    pro: "Mesta zauzima koliko i najveće polje, bez oznake šta je unutra", con: "Niko ne pamti koje polje je upisano, pa to mora da zna onaj ko čita",
    article: [
      ["Čemu unija", `<p>Pre svega za razgovor sa bibliotekama u jeziku C, gde su unije česte. U Rust-u za „ili jedno ili drugo“ postoji ${code("enum")}: to je isto ovakvo mesto, i uz njega oznaka koja varijanta je unutra. Za ${code("u32")} ili ${code("u8")} ${code("enum")} zauzima 8 bajtova, a unija 4. Test: <code>sizes</code>.</p>`],
      ["Zašto je čitanje unsafe, a upis nije", `<p>Upis samo prepiše bajtove, i nema šta da pođe po zlu. Čitanje tvrdi da bajtovi na tom mestu imaju smisla kao tip polja, a prevodilac ne zna šta je poslednje upisano. Bez ${code("unsafe")} čitanje daje grešku E0133, a upis se prevede; oba su provera u testovima ove stranice.</p>`],
      ["Zašto je ovde ispravno", `<p>Dva razloga, i oba moraju da važe. Sva četiri bajta su upisana, jer je prvo upisan ceo ${code("num")}. A svaki raspored od 32 bita je neki ${code("u32")}. Da je prvo upisan samo ${code("byte")}, preostala tri bajta ne bi imala vrednost, i čitanje ${code("num")} bi bilo greška: <a href="../uninitialized_memory/index.html">Uninitialized memory</a>.</p>`],
      ["Zašto repr(C)", `<p>Tek uz ${code("repr(C)")} je obećano da sva polja počinju od bajta 0. Bez toga Rust sme da ih rasporedi drugačije, pa račun sa slike ne bi morao da važi.</p>`],
      ["Rezultat zavisi od procesora", `<p>Prvi bajt u memoriji je ovde najniži, pa se menja mali deo broja. Na procesoru sa obrnutim redom promenio bi se najviši bajt. O redu bajtova: <a href="../integer_bytes/index.html#redosled">Numbers in bytes</a>.</p>`],
    ],
    frames({ n }) {
      const num = 768 + n, C = (o) => v("cell", "4 bajta za oba polja", { size: 4, ...o }), S = (o) => v("size", 4, { size: 8, ...o }), N = (o) => v("num", num, { size: 4, ...o });
      const old = [232, 3, 0, 0], now = [n, 3, 0, 0];
      return [
        frame([], START, `Jedno mesto treba da služi i kao broj od četiri bajta i kao jedan jedini bajt.`),
        frame([C(ON)], "let mut cell = Cell { num: 1000 };", `Upisuje se polje ${code("num")}: ${code("1000 = 3 · 256 + 232")}, najniži bajt prvi.`, { bytes: [row("cell kao num", old, ON)] }),
        frame([C(), S(ON)], "let size = size_of_val(&cell);", `Bajtova je ${code(4)}, a ne pet. Polje ${code("byte")} nema svoje mesto, nego deli prvi bajt sa ${code("num")}.`, { bytes: [row("cell kao num", old), row("cell kao byte", [232], ON)] }),
        frame([C(ON), S()], "cell.byte = n;", `Upis u ${code("byte")} menja samo prvi bajt, sa 232 na ${code(n)}. Ostala tri ostaju od broja 1000.`, { bytes: [row("cell kao num", now, {}, (i) => (i ? {} : ON)), row("cell kao byte", [n], ON)] }),
        frame([C(), S(), N(ON)], "let num = unsafe { cell.num };", `Čita se drugo polje, iz istih bajtova: ${code(`3 · 256 + ${n} = ${num}`)}. Ni 1000 ni ${n}, nego mešavina oba upisa.`, { bytes: [row("cell kao num", now, OK)] }),
        end(`4 ${num}`, 'format!("{size} {num}")', `Ovo je ispravan program, jer je svaki raspored četiri bajta neki ${code("u32")}. Kod drugih tipova to ne važi, i o tome je treći program.`),
      ];
    },
  };

  // ---------- 2. transmute ----------
  const same = {
    id: "transmute", tab: "2. transmute", name: "transmute i from_ne_bytes", file: "same_bytes", title: "Ništa se ne računa, samo se promeni tip", ...pic(230, 2),
    lead: "<code>transmute</code> uzme bajtove jedne vrednosti i proglasi ih vrednošću drugog tipa. Proverava samo da je veličina ista. Za brojeve postoji bezbedna funkcija koja radi isto.",
    pro: "Radi za bilo koja dva tipa iste veličine", con: "Baš zato ne štiti ni od čega osim od pogrešne veličine",
    article: [
      ["Prevodilac te sam odgovori", `<p>Bez reda ${code("#[allow(unnecessary_transmutes)]")} stiže upozorenje: <code>unnecessary transmute</code>, i predlog <code>replace this with: \`u32::from_ne_bytes\`</code>. Red je ovde samo da bi se dva načina videla jedan pored drugog.</p>`],
      ["Košta li bezbedna funkcija", `<p>Ne. ${code("from_ne_bytes")} ${code("rustc")} 1.91 sa ${code("-O")} prevede u jedno prepisivanje registra: četiri bajta su već broj.</p>`],
      ["Čime se zamenjuje", `<table><thead><tr><th>iz</th><th>u</th><th>bezbedno</th></tr></thead><tbody>
        <tr><td><code>[u8; 4]</code></td><td><code>u32</code></td><td><code>from_ne_bytes</code>, <code>from_le_bytes</code></td></tr>
        <tr><td><code>f32</code></td><td><code>u32</code></td><td><code>to_bits</code>, nazad <code>from_bits</code></td></tr>
        <tr><td><code>u32</code></td><td><code>char</code></td><td><code>char::from_u32</code>, vraća <code>Option</code></td></tr>
        <tr><td><code>&amp;[u8]</code></td><td><code>&amp;str</code></td><td><code>str::from_utf8</code>, vraća <code>Result</code></td></tr>
        <tr><td><code>u8</code></td><td><code>enum</code></td><td><code>TryFrom</code>, četvrti program</td></tr></tbody></table>
        <p>Prva dva uvek uspeju, jer je svaki raspored bitova dozvoljen. Ostala tri mogu da odbiju, i to je cela razlika.</p>`],
      ["Veličina se proverava, ostalo ne", `<p>Kad veličine nisu iste, program se ne prevodi: <a href="../enum_size/index.html#greska">Option and enum size</a>, greška E0512. Kad jesu, prevodi se i ono što nema smisla, na primer tri polja jedne strukture u tri polja druge, iako bez ${code("repr(C)")} niko ne obećava isti redosled.</p>`],
      ["Kod pokazivača ima još jedan uslov", `<p>Iz ${code("&[u8; 4]")} u ${code("&u32")} veličine su iste, jer su to dve adrese. Ali na adresi mora da bude broj koji tu sme da stoji: <a href="../alignment/index.html#pogresno">Alignment</a>. Još gore je iz ${code("&T")} u ${code("&mut T")}: to je, kaže ${doc("nomicon/transmutes.html", "Rustonomicon")}, uvek nedefinisano ponašanje.</p>`],
    ],
    frames({ n }) {
      const num = 256 + n, B = (o) => v("bytes", `${n} 1 0 0`, { size: 4, ...o }), R = (o) => v("raw", num, { size: 4, ...o }), N = (o) => v("named", num, { size: 4, ...o }), list = [n, 1, 0, 0];
      return [
        frame([], START, `Četiri bajta su stigla kao niz, a treba ih čitati kao jedan broj.`),
        frame([B(ON)], "let bytes = [n, 1, 0, 0];", `Niz od četiri bajta. Isto toliko zauzima i ${code("u32")}.`, { bytes: [row("bytes", list, ON)] }),
        frame([B(), R(ON)], "let raw = unsafe { transmute::<[u8; 4], u32>(bytes) };", `Bajtovi se ne menjaju, samo se od sada čitaju kao broj: ${code(`1 · 256 + ${n} = ${num}`)}. Da je svaki takav broj dozvoljen, tvrdi onaj ko je napisao ${code("unsafe")}.`, { bytes: [row("bytes", list), whole("raw", num, ON)] }),
        frame([B(), R(), N(ON)], "let named = u32::from_ne_bytes(bytes);", `Isti rezultat bez ${code("unsafe")}. Ime kaže i šta se dešava: bajtovi se čitaju redom koji ima ovaj procesor.`, { bytes: [whole("raw", num), whole("named", num, OK)] }),
        end(`${num} ${num}`, 'format!("{raw} {named}")', `Kad postoji funkcija sa imenom, ${code("transmute")} nema šta da doda. Pre njega vredi pogledati tabelu ispod.`),
      ];
    },
  };

  // ---------- 3. pogrešan bajt ----------
  const VARIANTS = [0, 1, 2], CR = { error: "Level nema varijantu sa tim brojem", crash: "trying to construct an enum from an invalid value" };
  const levels = (o) => row("dozvoljeno u Level", VARIANTS, o), TRANS = "let level = unsafe { transmute::<u8, Level>(byte) };";
  const badLevel = {
    id: "pogresan", tab: "3. Pogrešan bajt", name: "Bajt koji nije varijanta", file: "bad_level", crashes: "trying to construct an enum from an invalid value", title: "Veličina je ista, a vrednost ne sme da postoji", ...pic(200, 2),
    lead: "<code>Level</code> ima tri varijante i zauzima jedan bajt. Bajt ima 256 vrednosti. Za ostale 253 <code>transmute</code> pravi vrednost na koju prevodilac nije računao.",
    pro: "U izdanju za razvoj program ovde stane, sa brojem koji ne valja", con: "Optimizovano izdanje nema proveru, i dalje ponašanje nije određeno",
    article: [
      ["Šta program ispiše", `<p><code>trying to construct an enum from an invalid value 0x3</code>, pa se proces prekida. Proveru za ${code("enum")} dodaje prevodilac dok su uključene provere za razvoj. Na nju se ne može osloniti: isti program sa ${code("bool")} umesto ${code("Level")}, sa istim izdanjem, <b>nije</b> prekinut.</p>`],
      ["Greška je već to što vrednost postoji", `<p>Ne mora da se koristi. Rust Reference nabraja: ${code("bool")} mora da bude 0 ili 1, ${code("char")} ne sme da bude iz opsega ${code("0xD800..=0xDFFF")}, a ${code("enum")} mora da ima postojeću varijantu. Napraviti nešto drugo je nedefinisano ponašanje, i kad se posle ne čita.</p>`],
      ["Šta prevodilac od toga ima: match", `<p>Funkcija sa ${code("match")} koji za tri varijante vraća tri teksta postane tabela od tri reda. ${code("rustc")} 1.91 sa ${code("-O")} uzme bajt kao broj reda i pročita, bez pitanja da li je manji od 3. Za bajt 3 bi čitao iza kraja tabele, i dobio adresu koju niko nije upisao.</p>`],
      ["Šta od toga ima: bool", `<p><code>if b { 1 } else { 0 }</code> isto izdanje prevede u „vrati bajt“, jer je on već 1 ili 0. Sa 3 u tom bajtu funkcija koja ume da vrati samo 1 ili 0 vratila bi 3. Instrukcije su pročitane, a program sa takvim bajtom nije pokretan u optimizovanom izdanju, jer njegov ispis ne bi dokazao ništa.</p>`],
      ["I None stoji u neiskorišćenom bajtu", `<p>${code("Option<Level>")} zauzima takođe jedan bajt, a ${code("None")} je u njemu baš 3. Kod ${code("Option<bool>")} je 2. Dakle bajt 3 nije „nijedna varijanta“, nego nešto što već znači drugo. Izmereno testom ${code("none_is_the_first_unused_byte")}; za ${code("Level")} to nije obećano. Kako nastaje: <a href="../enum_size/index.html#rupa">Option and enum size</a>.</p>`],
    ],
    frames({ n }) {
      const B = (o) => v("byte", n, { size: 1, ...o }), L = (o) => v("level", "nema takve", { size: 1, ...o });
      return [
        frame([], START, `Bajt ${code(n)} je stigao iz fajla ili sa mreže. Program očekuje jedan od tri nivoa.`),
        frame([B(ON)], "let byte = n;", `Kao ${code("u8")} je sasvim ispravan: svaka od 256 vrednosti je dozvoljena.`, { bytes: [row("byte", [n], ON)] }),
        frame([B()], ["Low = 0,", "Mid = 1,", "High = 2,"], `Ovo su sve varijante. I ${code("Level")} zauzima jedan bajt, ali od 256 vrednosti koristi tri.`, { bytes: [row("byte", [n]), levels(ON)] }),
        frame([B(BAD), L(BAD)], TRANS, `Veličine su iste, pa se prevodi. Ali varijante ${code(n)} nema. Izdanje za razvoj to ovde primeti i prekine program.`, { ...CR, bytes: [row("byte", [n], BAD), levels()] }),
        frame([B(), L(BAD)], 'format!("{level:?}")', `Dovde se ne stiže. Bez te provere bi ${code("format!")} birao ime po bajtu ${code(n)}, a za njega ime ne postoji. Šta bi uradio, nije određeno.`, { ...CR, bytes: [row("byte", [n]), levels(OK)], answer: "pada: nema varijante" }),
      ];
    },
  };

  // ---------- 4. TryFrom ----------
  const checked = {
    id: "tryfrom", tab: "4. TryFrom", name: "TryFrom sa match", file: "checked_level", title: "Pitanje se postavi jednom, na ulazu", ...pic(210, 2),
    lead: "Bajt se uporedi sa poznatim brojevima, i tek onda postane <code>Level</code>. Za nepoznat broj stiže greška sa samim tim bajtom, a ne vrednost.",
    pro: "Bez unsafe, i pogrešan bajt je običan slučaj koji se obradi", con: "Brojevi varijanti se pišu dva puta, u enum-u i u match-u",
    article: [
      ["Šta provera košta", `<p>Skoro ništa. Istu funkciju, sa ${code("Option")} umesto ${code("Result")}, ${code("rustc")} 1.91 sa ${code("-O")} prevede u jedno poređenje sa 3 i jedan izbor bez skoka. Prevodilac prepozna da je bajt već ispravna varijanta, pa u svojim instrukcijama radi ono zbog čega se poseže za ${code("transmute")}, ali uz proveru. Vreme nije mereno.</p>`],
      ["Kad se doda nova varijanta", `<p>Ovde prevodilac ne pomaže: ${code("match")} nad ${code("u8")} ima granu ${code("other")}, pa zaboravljen red ne javi ništa, nego se nov bajt odbija. Zato vredi test koji za svaku varijantu uradi ${code("Level::try_from(x as u8)")} i uporedi. Uzor: ${code("only_three_bytes_are_levels")}.</p>`],
      ["U drugom smeru je lako", `<p>${code("level as u8")} uvek uspe, bez ${code("unsafe")}, jer je svaka varijanta neki bajt. Zato ${code("as")} iz ${code("enum")}-a u broj postoji, a iz broja u ${code("enum")} ne postoji.</p>`],
      ["Isto za bool", `<p>Prvo se odluči šta znači 3. Ako je „sve osim nule je tačno“, dovoljno je ${code("byte != 0")}. Ako protokol dozvoljava samo 0 i 1, ide ${code("match")} sa granom za grešku.</p>`],
      ["Zašto u greški stoji bajt", `<p>Poruka „nepoznat nivo 3“ kaže šta je stiglo, a „pogrešan ulaz“ ne kaže. U većem programu je bolje da greška ima svoj tip: <a href="../../rust_patterns/error_enum/index.html">Error enum</a>. Kad se provereno jednom više ne proverava: <a href="../../rust_patterns/parse_dont_validate/index.html">Parse, don't validate</a>.</p>`],
    ],
    frames({ n }) {
      const K = (o) => v("known", "Ok(Mid)", { size: 2, ...o }), U = (o) => v("unknown", `Err(${n})`, { size: 2, ...o }), call = (b, ...more) => ({ name: "try_from", vars: [v("byte", b, { size: 1, ...ON }), ...more] });
      const at = (vars, more, hl, say, o) => ({ ...frame(vars, hl, say, o), stack: [run(...vars), ...more] });
      return [
        frame([], START, `Dva bajta: ${code(1)}, koji jeste nivo, i ${code(n)}, koji nije.`),
        at([], [call(1)], ["let known = Level::try_from(1);", "1 => Ok(Level::Mid),"], `Bajt se poredi sa poznatim brojevima. Za 1 postoji grana, i u njoj je varijanta napisana imenom.`, { bytes: [row("byte", [1], ON), levels()] }),
        frame([K(ON)], "let known = Level::try_from(1);", `${code("Level")} je napravljen tek pošto se zna da varijanta postoji.`, { bytes: [row("Level u known", [1], OK), levels()] }),
        at([K()], [call(n)], ["let unknown = Level::try_from(n);", "other => Err(other),"], `Za ${code(n)} grane nema, pa se stiže do poslednje. ${code("Level")} se <b>ne pravi</b>, a bajt se vraća kao greška.`, { bytes: [row("byte", [n], BAD), levels()] }),
        frame([K(), U(ON)], "let unknown = Level::try_from(n);", `U grešci je i dalje običan ${code("u8")}, za koji je ${code(n)} sasvim dozvoljeno. Pogrešan ${code("Level")} nije postojao ni u jednom trenutku.`, { bytes: [row("u8 u unknown", [n], ON), levels()] }),
        end(`Ok(Mid) Err(${n})`, 'format!("{known:?} {unknown:?}")', `Od ovog mesta nadalje svako ko dobije ${code("Level")} zna da je ispravan, i ne proverava ponovo.`),
      ];
    },
  };

  // ---------- 5. E0740 ----------
  const ERR = "E0740: String u uniji nema ko da oslobodi";
  const withText = {
    id: "greska", tab: "5. E0740", name: "Tekst u uniji", file: "with_text", fails: "E0740", number: true, title: "Ko da oslobodi slova, ako se ne zna da li postoje?", height: 200, draw: (f) => LC.memory(f, 200),
    lead: "Vrednost je ili broj ili tekst. Na kraju bloka tekst mora da se oslobodi, a broj ne sme. Unija ne pamti šta je unutra, pa prevodilac ne zna šta da uradi.",
    pro: "Nemoguće je napraviti uniju koja bi sama oslobodila pogrešnu stvar", con: "Za tekst u uniji sve mora ručno, preko ManuallyDrop",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0740]: field must implement \`Copy\` or be wrapped in \`ManuallyDrop&lt;...&gt;\` to be used in a union</code>, i napomena <code>union fields must not have drop side-effects</code>.</p>`],
      ["Kako se popravlja", `<p>Skoro uvek ovako:</p><pre><code>pub enum Value {
    Num(u64),
    Text(String),
}</code></pre><p>${code("enum")} pamti koja je varijanta, pa oslobodi tekst samo kad ga ima, i ${code("match")} ne da da se pročita pogrešna. Nijedno ${code("unsafe")} nije potrebno.</p>`],
      ["Kad mora baš unija", `<p>${code("ManuallyDrop<String>")} je isti tekst koji niko ne oslobađa sam. Tada onaj ko piše pamti šta je unutra i zove ${code("ManuallyDrop::drop")} pre nego što preko teksta upiše broj. Ako zaboravi, slova ostanu zauzeta. Ako pozove dvaput, isto mesto se oslobađa dvaput. Ispravan redosled je u testu ${code("text_in_a_union_must_be_dropped_by_hand")}.</p>`],
      ["Ko ovo stvarno koristi", `<p>Tip ${code("MaybeUninit<T>")} iz standardne biblioteke je unija: jedno polje je prazno, a drugo je ${code("ManuallyDrop<T>")}. Zato on ne oslobađa vrednost i zato ne zna da li je upisana. Šta iz toga sledi: <a href="../uninitialized_memory/index.html">Uninitialized memory</a>.</p>`],
    ],
    frames({ n }) {
      const text = { id: "t", title: "slova", cells: ["A", "n", "a"] }, V = (value, o) => v("value", value, { size: 24, ...o });
      return [
        { ...frame([], "pub fn run(n: u64) -> u64 {", `Na istom mestu treba da stoji ili broj, na primer ${code(n)}, ili tekst.`), bytes: undefined },
        { ...frame([V(`num: ${n}`, ON)], "pub num: u64,", `Kad je unutra broj, na kraju bloka nema šta da se oslobodi. Bajtovi se samo napuste.`), bytes: undefined },
        { ...frame([V("text: ptr, len, cap", { to: "t", ...ON })], "pub text: String,", `Kad je unutra tekst, prvih nekoliko bajtova sadrži adresu slova na heap-u. Na kraju bloka neko mora da ih oslobodi.`), heap: [text], count: [1, 0], bytes: undefined },
        { ...frame([V("num ili text?", BAD)], "pub union Value {", `Na kraju bloka se ne zna šta je unutra. Kad bi se ${code(n)} uzelo za adresu, oslobađalo bi se tuđe mesto. Prevodilac zato staje već kod opisa tipa.`), error: ERR, bytes: undefined },
        { ...frame([V(`Num(${n})`, OK)], "let value = Value { num: n };", `Popravka je ${code("enum")}: uz vrednost stoji i oznaka varijante, pa se na kraju bloka zna da li ima šta da se oslobodi.`), error: ERR, bytes: undefined, answer: "ne prevodi se: E0740" },
      ];
    },
  };

  LC.start({
    title: "Unions and transmute", group: "Layout", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Isti bajtovi pod drugim tipom: unija, transmute i bezbedne zamene, i zašto bajt 3 ne sme da postane bool ili enum sa tri varijante.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "bajt n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Pet", values: { n: "5" } }, { label: "Devet", values: { n: "9" } }],
      parse({ n }) {
        if (!/^\s*[3-9]\s*$/.test(n)) throw new Error("Broj od 3 do 9. Bajtovi 0, 1 i 2 su dozvoljeni nivoi, pa treći i četvrti program na njima ne bi imali šta da pokažu.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 3 + Math.floor(rnd() * 7) }),
      // Ispisi pravih programa, za svaki dozvoljen ulaz (test `page_example`).
      valid: ({ n }, answer, { id }) => answer === { unija: `4 ${768 + n}`, transmute: `${256 + n} ${256 + n}`, pogresan: "pada: nema varijante", tryfrom: `Ok(Mid) Err(${n})`, greska: "ne prevodi se: E0740" }[id],
    },
    scenes: [onePlace, same, badLevel, checked, withText],
    compare: {
      tab: "Pravila", verdictTitle: "Da li je svaki bajt dozvoljen?",
      verdict: () => `<table><thead><tr><th>tip</th><th>koji bajtovi smeju</th></tr></thead><tbody>
        <tr><td><code>u8</code> do <code>u128</code>, <code>i8</code> do <code>i128</code>, <code>f32</code>, <code>f64</code></td><td>svi, ako su upisani</td></tr>
        <tr><td><code>bool</code></td><td>0 i 1</td></tr>
        <tr><td><code>char</code></td><td>do <code>0x10FFFF</code>, bez <code>0xD800..=0xDFFF</code></td></tr>
        <tr><td><code>enum</code></td><td>samo brojevi postojećih varijanti</td></tr>
        <tr><td><code>&amp;T</code>, <code>Box&lt;T&gt;</code></td><td>poravnata adresa ispravne vrednosti, nikad 0</td></tr></tbody></table>
        <ul><li><b>Svi smeju</b>: uzmi funkciju sa imenom, <code>from_ne_bytes</code> ili <code>from_bits</code>.</li>
        <li><b>Ne smeju svi</b>: uzmi onu koja može da odbije, <code>char::from_u32</code>, <code>from_utf8</code> ili svoj <code>TryFrom</code>.</li>
        <li><b>Ili jedno ili drugo</b> je <code>enum</code>. Unija je za razgovor sa jezikom C.</li>
        <li><b><code>transmute</code></b> je poslednji izbor. Tako ga naziva i dokumentacija.</li></ul>`,
      article: [
        ["Kada transmute ipak ostaje", `<p>Kad nema funkcije sa imenom, na primer za pokazivač na funkciju dobijen kao gola adresa iz učitane biblioteke. Tada oba tipa napiši izričito, <code>transmute::&lt;Iz, U&gt;(x)</code>, da kasnija izmena ne bi prećutno promenila šta se pretvara, i iznad napiši zašto je ispravno: <a href="../../rust_patterns/safe_unsafe/index.html">Safe wrapper around unsafe</a>.</p>`],
        ["Podaci koji stižu spolja", `<p>Najopasnije mesto je čitanje cele strukture iz fajla ili sa mreže jednim potezom. Dovoljan je jedan pogrešan bajt u jednom ${code("bool")} polju. Čitaj polje po polje, a tipove sa ograničenim vrednostima proveri.</p>`],
        ["Povezane stranice", `<ul><li><a href="../integer_bytes/index.html"><b>Numbers in bytes</b></a>: bajtovi u broj i nazad, i kojim redom.</li><li><a href="../float_bits/index.html"><b>Floats in memory</b></a>: <code>to_bits</code> na delu.</li><li><a href="../enum_size/index.html"><b>Option and enum size</b></a>: čemu prevodiocu služe nedozvoljeni bajtovi.</li><li><a href="../uninitialized_memory/index.html"><b>Uninitialized memory</b></a>: bajtovi koji nisu ni upisani.</li><li><a href="../alignment/index.html"><b>Alignment</b></a>: zašto ni ispravni bajtovi nisu dovoljni na pogrešnoj adresi.</li><li><a href="../packed_transparent/index.html"><b>repr(packed) and repr(transparent)</b></a>: kada dva tipa sigurno imaju isti raspored.</li></ul>`],
        ["Dokumentacija", `<p>${doc("reference/items/unions.html", "Unions")} i ${doc("reference/behavior-considered-undefined.html#invalid-values", "Invalid values")} u Rust Reference, ${doc("std/mem/fn.transmute.html", "transmute")}, ${doc("std/mem/struct.ManuallyDrop.html", "ManuallyDrop")}, ${doc("std/primitive.char.html#method.from_u32", "char::from_u32")} i ${doc("error_codes/E0740.html", "E0740")}.</p>`],
      ],
    },
  });
})();
