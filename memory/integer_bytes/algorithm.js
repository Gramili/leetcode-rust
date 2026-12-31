// Numbers in bytes: stanja memorije red po red (LC.memory), i ispod njih bitovi jednog bajta ili bajtovi broja.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, OK = { state: "found" };
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const frame = (vars, hl, say, o = {}) => ({ stack: [run(...vars)], heap: [], count: [0, 0], hl: [hl].flat(), say, ...o });
  const end = (answer, hl, say, o = {}) => ({ stack: [], heap: [], count: [0, 0], answer, hl: [hl].flat(), say, ...o });

  /**
   * Redovi od osam bitova ispod crteža: { name, value, signed, on, state }. Iznad svakog bita piše koliko to mesto vredi;
   * `on` je spisak istaknutih bitova (7 je prvi sleva), a `true` ističe ceo red.
   */
  const BX = 128, BW = 62;
  const bitRows = (rows, top) => [mark.text("bt", 10, top + 16, "bitovi jednog bajta, iznad svakog je koliko vredi", { cls: "label", size: 14 }),
    ...(rows.length ? [] : [mark.text("b0", 10, top + 50, "još nema broja", { size: 13 })]),
    ...rows.flatMap((r, i) => {
      const y = top + 44 + i * 58, bits = r.value & 255, lit = (b) => r.on === true || r.on?.includes(b);
      return [mark.text(`bn${i}`, 10, y + 18, r.name, { size: 13, cls: "strong" }), mark.text(`be${i}`, BX + 8 * BW + 8, y + 18, `= ${r.value}`, { size: 14, cls: "strong" }),
        ...Array.from({ length: 8 }, (_, k) => 7 - k).flatMap((b) => [
          mark.text(`bw${i}_${b}`, BX + (7 - b) * BW + BW / 2, y - 5, b === 7 && r.signed ? -128 : 1 << b, { cls: "label", size: 12, anchor: "middle" }),
          mark.cell(`b${i}_${b}`, BX + (7 - b) * BW, y, BW - 4, 26, (bits >> b) & 1, { size: 14, state: lit(b) ? r.state ?? "active" : (bits >> b) & 1 ? "seen" : "idle" })])];
    })];
  const withBits = (top, rows) => ({ height: top + 36 + rows * 58, draw: (f) => [...LC.memory(f, top), ...bitRows(f.bits, top)] });
  const withBytes = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const i8 = (x) => (x << 24) >> 24, u8 = (x) => x & 255, bin = (x) => u8(x).toString(2).padStart(8, "0");

  // ---------- 1. minus ----------
  const negative = {
    id: "minus", tab: "1. Negativan broj", name: "Obrni bitove, dodaj 1", file: "negative", title: "Prvo mesto sleva vredi −128", ...withBits(224, 2),
    lead: "Bajt ima osam bitova i nijedno posebno mesto za znak minus. Negativan broj se dobija tako što prvo mesto sleva vredi −128, a sva ostala isto što i kod broja bez znaka.",
    pro: "Nula ima samo jedan zapis, i sabiranje ne mora da zna za znak", con: "Negativnih brojeva je za jedan više nego pozitivnih",
    article: [
      ["Kako se čita", `<p>Saberi vrednosti mesta na kojima je jedinica. Za ${code("11111101")} je to ${code("-128 + 64 + 32 + 16 + 8 + 4 + 1 = -3")}. Isti bitovi kao ${code("u8")} daju ${code("128 + 64 + 32 + 16 + 8 + 4 + 1 = 253")}. Razlika je uvek tačno 256. Zapis se zove <i>two's complement</i>, komplement dvojke.</p>`],
      ["Zašto obrni pa dodaj 1", `<p>Broj i njegovi obrnuti bitovi zajedno daju same jedinice, a to je kod ${code("i8")} −1. Dakle ${code("x + !x = -1")}, pa je ${code("!x + 1 = -x")}. Važi za svih 256 vrednosti; test ${code("flip_and_add_one")} ih prolazi redom.</p>`],
      ["Zašto ne bit za znak", `<p>Moglo je da prvi bit samo kaže „minus“, kao kod decimalnih brojeva: <a href="../float_bits/index.html">Floats in memory</a>. Tada bi postojale dve nule, a sabiranje bi moralo prvo da poredi znakove. Ovako isto kolo sabira i jedne i druge, što pokazuje sledeći program.</p>`],
      ["Najmanji broj nema par", `<p>${code("i8")} ide od −128 do 127. Broj 128 ne postoji, pa ${code("-(-128)")} nema gde da stane: ${code("i8::MIN.checked_neg()")} je ${code("None")}, a ${code("wrapping_neg")} vrati opet −128. Isto važi za ${code("abs")}. Kad treba samo veličina, ${code("unsigned_abs")} vrati ${code("u8")} i uvek uspe.</p>`],
      ["Širi tipovi", `<p>Isto pravilo, samo više mesta: kod ${code("i32")} prvo vredi −2147483648. Broj −1 je u svakom tipu od samih jedinica.</p>`],
    ],
    frames({ n }) {
      const X = (o) => v("x", n, { size: 1, ...o }), F = (o) => v("flipped", ~n, { size: 1, ...o }), M = (o) => v("minus", -n, { size: 1, ...o }), P = (o) => v("plain", 256 - n, { size: 1, ...o });
      const s = (name, value, o = {}) => ({ name, value, signed: true, ...o });
      const list = (signed) => [7, 6, 5, 4, 3, 2, 1, 0].filter((b) => (u8(-n) >> b) & 1).map((b) => (b === 7 && signed ? -128 : 1 << b)).join(" + ");
      return [
        frame([], "pub fn run(n: u8) -> String {", `Kako u osam nula i jedinica napisati ${code(-n)}, kad znak minus nema svoje mesto?`, { bits: [] }),
        frame([X(ON)], "let x = n as i8;", `Prvo pozitivan broj. Mesta na kojima je jedinica daju zbir ${code(n)}. Prvo mesto sleva vredi ${code(-128)}, i kod pozitivnog broja je uvek nula.`, { bits: [s("x", n, { on: true })] }),
        frame([X(), F(ON)], "let flipped = !x;", `${code("!")} obrne svaki bit. Gde je jedan broj imao jedinicu, drugi ima nulu, pa bi zajedno dali same jedinice, a to je ${code(-1)}. Zato je ovo ${code(~n)}.`, { bits: [s("x", n), s("flipped", ~n, { on: true })] }),
        frame([X(), F(), M(ON)], "let minus = flipped + 1;", `Nedostaje još 1 da zbir sa ${code("x")} bude nula. Dobije se ${code(-n)}.`, { bits: [s("flipped", ~n), s("minus", -n, { on: true, ...OK })] }),
        frame([X(), F(), M(), P(ON)], "let plain = minus as u8;", `Isti bajt, ali kao ${code("u8")}. Nijedan bit nije promenjen, samo prvo mesto sada vredi ${code(128)} umesto ${code(-128)}. Zato je broj veći za tačno 256.`, { bits: [s("minus", -n, { on: [7] }), { name: "plain", value: 256 - n, on: [7] }] }),
        end(`-${n} ${256 - n} ${bin(-n)}`, 'format!("{minus} {plain} {plain:08b}")', `Provera: ${code(`${list(true)} = ${-n}`)}. Tip odlučuje kako se bajt čita, a u samom bajtu ne piše da li je negativan.`, { bits: [s("minus", -n, { on: true, ...OK })] }),
      ];
    },
  };

  // ---------- 2. sabiranje ----------
  const adder = {
    id: "sabiranje", tab: "2. Isto sabiranje", name: "Jedno sabiranje, dva tipa", file: "one_adder", title: "Kod u8 i i8 se sabiraju isti bitovi", ...withBits(292, 3),
    lead: "Bajt <code>11111110</code> je 254 ili −2. Kad mu se doda isti broj, oba tipa dobiju iste bitove. Razlikuju se samo po tome gde im je granica.",
    pro: "Procesoru je dovoljna jedna instrukcija za oba tipa", con: "Prekoračenje se iz bitova rezultata ne vidi, nego mora posebno da se pita",
    article: [
      ["Zašto ispadne isto", `<p>Dva čitanja istog bajta razlikuju se za 256, a devetog mesta, koje bi vredelo 256, u bajtu nema. Zato ta razlika nestane, i ostanu isti bitovi. To važi za ${code("+")}, ${code("-")} i ${code("*")}. Test ${code("same_bits_for_both_types")} prolazi svih 65.536 parova.</p>`],
      ["Šta kaže prevodilac", `<p>Dve funkcije, jedna za ${code("u8")} i jedna za ${code("i8")}, sa ${code("wrapping_add")}: ${code("rustc")} 1.91 sa ${code("-O")} napravi kod samo za jednu, a za drugu upiše <code>addu = addi</code>. To su dva imena iste funkcije.</p>`],
      ["Šta nije isto", `<p>Deljenje, poređenje i pomeranje udesno. ${code("254_u8 / 2")} je 127, a ${code("-2_i8 / 2")} je −1. Tu procesor ima posebne instrukcije: za ${code(">>")} kod ${code("u32")} prevodilac uzme <code>shr</code>, koja sleva dodaje nule, a kod ${code("i32")} <code>sar</code>, koja ponavlja prvi bit.</p>`],
      ["Prenos i prekoračenje", `<p>Kod ${code("u8")} granica je između 255 i 0, a kod ${code("i8")} između 127 i −128. Isti zbir može da pređe jednu, a drugu ne. Zato ${code("overflowing_add")} za svaki tip pita nešto drugo, iako su bitovi isti.</p>`],
      ["Šta u svom kodu", `<p>Ovde je svuda ${code("wrapping_add")}, da bi se videli bitovi. Koji način uzeti kad broj nešto znači, i zašto se obično ${code("+")} ponaša drugačije u dva izdanja, piše na stranici <a href="../../rust_patterns/explicit_overflow/index.html">Explicit overflow handling</a>.</p>`],
    ],
    frames({ n }) {
      const A = (o) => v("a", 254, { size: 1, ...o }), B = (o) => v("b", -2, { size: 1, ...o }), X = (o) => v("x", u8(254 + n), { size: 1, ...o }), Y = (o) => v("y", n - 2, { size: 1, ...o }), Z = (o) => v("z", i8(126 + n), { size: 1, ...o }), O = (o) => v("over", String(n > 1), { size: 1, ...o });
      const a = { name: "a: u8", value: 254 }, b = { name: "b: i8", value: -2, signed: true }, x = { name: "x: u8", value: u8(254 + n), on: true }, y = { name: "y: i8", value: n - 2, signed: true, on: true }, plus = { name: "n", value: n };
      return [
        frame([], "pub fn run(n: u8) -> String {", `Istom bajtu se dodaje ${code(n)}, jednom kao broju bez znaka, a jednom kao broju sa znakom.`, { bits: [] }),
        frame([A(ON)], "let a = 254_u8;", `Sedam jedinica i nula na kraju. Kao ${code("u8")} to je ${code(254)}.`, { bits: [{ ...a, on: true }] }),
        frame([A(), B(ON)], "let b = a as i8;", `Isti bajt kao ${code("i8")}: prvo mesto sada vredi ${code(-128)}, pa je broj ${code(-2)}.`, { bits: [a, { ...b, on: [7] }] }),
        frame([A(), B(), X(ON)], "let x = a.wrapping_add(n);", n > 1 ? `Na papiru je ${code(`254 + ${n} = ${254 + n}`)}. Za to treba deveti bit, vredan 256. Njega nema, pa ostaje ${code(254 + n - 256)}.` : `${code("254 + 1 = 255")}, i to još staje: sve su jedinice.`, { bits: [a, plus, x] }),
        frame([A(), B(), X(), Y(ON)], "let y = b.wrapping_add(n as i8);", `${code(`-2 + ${n} = ${n - 2}`)}, tačno i na papiru. Uporedi sa prethodnim redom: <b>isti bitovi</b>. Procesor nije ni znao koji je tip.`, { bits: [x, y] }),
        frame([A(), B(), X(), Y(), Z(n > 1 ? BAD : ON), O(n > 1 ? BAD : ON)], "let (z, over) = 126_i8.overflowing_add(n as i8);", n > 1 ? `Na papiru je to ${code(126 + n)}, a najveći ${code("i8")} je 127. Jedinica je prešla na mesto koje vredi ${code(-128)}, pa je zbir dva pozitivna broja ispao negativan.` : `Zbir je 127, najveći ${code("i8")}. Još jedan više bi prešao na mesto koje vredi ${code(-128)}. Probaj sa tri.`, { bits: [{ name: "126", value: 126, signed: true }, { ...plus, signed: true }, { name: "z: i8", value: i8(126 + n), signed: true, on: [7], ...(n > 1 ? BAD : {}) }] }),
        end(`${u8(254 + n)} ${n - 2} ${i8(126 + n)} ${n > 1}`, 'format!("{x} {y} {z} {over}")', `Bitovi se sabiraju uvek isto. Da li je zbir ispravan, zavisi od tipa: isti bajtovi su u jednom slučaju tačan zbir, a u drugom ne.`, { bits: [x, y] }),
      ];
    },
  };

  // ---------- 3. red bajtova ----------
  const LE = (x) => [0, 8, 16, 24].map((k) => (x >>> k) & 255), BE = (x) => LE(x).reverse();
  const row = (name, list, o = {}, each = () => ({})) => ({ name, fields: list.map((t, i) => ({ t: String(t), size: 1, ...o, ...each(i) })) });
  const order = {
    id: "redosled", tab: "3. Red bajtova", name: "Najviši ili najniži prvi", file: "byte_order", title: "Ista četiri bajta, dva broja", ...withBytes(260, 2),
    lead: "Broj od četiri bajta mora nekim redom da se složi. Ovaj procesor stavlja najniži bajt prvi, a mnogi opisi mrežnih poruka traže najviši. Ko red zaboravi, dobije broj koji izgleda ispravno.",
    pro: "Funkcije nose red bajtova u imenu, pa se vidi šta se htelo", con: "Pogrešno ime se prevede i ne javi ništa",
    article: [
      ["Dva reda, dva imena", `<p><b>Little endian</b>: najniži bajt na najnižoj adresi. Tako radi i procesor ovog računara, x86-64. <b>Big endian</b>: najviši prvi, isto kao što se piše na papiru. Zove se i mrežni red, jer ga koriste zaglavlja protokola IP i TCP.</p>`],
      ["Unutar programa se ne vidi", `<p>${code("len + 1")}, ${code("len >> 8")} i ${code("len as u8")} rade isto na svakom procesoru, jer se odnose na vrednost. Red postoji tek kad se broj pogleda bajt po bajt: pri upisu u fajl, slanju, ili čitanju iz niza bajtova.</p>`],
      ["Zašto ne to_ne_bytes", `<p>${code("ne")} znači „kako ima ovaj procesor“. Za fajl i mrežu to nije dogovor, jer druga strana može da ima drugačiji. Koristi se kad bajtovi ne napuštaju program. Na ovom računaru je isto što i ${code("to_le_bytes")}, pa se greška ovde ne bi ni primetila.</p>`],
      ["Košta li okretanje", `<p>${code("rustc")} 1.91 sa ${code("-O")} za ${code("from_be_bytes")} doda jednu instrukciju, <code>bswap</code>, a za ${code("from_le_bytes")} nijednu. Vreme nije mereno.</p>`],
      ["Kada je najviši prvi koristan", `<p>Bajtovi se u bazama i rečnicima porede redom, od prvog. Kad je napred najviši bajt, takvo poređenje daje isti red kao poređenje brojeva bez znaka, pa ključ sme da se čuva kao običan niz bajtova. Sa najnižim napred ne važi. Test: ${code("big_endian_sorts_like_numbers")}.</p>`],
      ["Kako da se greška prepozna", `<p>Mala dužina odjednom postane ogromna, a u heksadecimalnom zapisu su parovi cifara obrnuti: <code>0x00000103</code> i <code>0x03010000</code>. Primeti se tek na vrednosti kojoj bajtovi nisu isti u oba smera: nula, na primer, uvek prođe.</p>`],
    ],
    frames({ n }) {
      const len = 256 + n, bad = n * 2 ** 24 + 65536, L = (o) => v("len", len, { size: 4, ...o }), I = (o) => v("little", LE(len).join(" "), { size: 4, ...o }), B = (o) => v("big", BE(len).join(" "), { size: 4, ...o }), G = (o) => v("good", len, { size: 4, ...o }), W = (o) => v("bad", bad, { size: 4, ...o });
      const little = (o) => row("little", LE(len), o), big = (o) => row("big", BE(len), o);
      return [
        frame([], "pub fn run(n: u32) -> String {", `Poruka ima ${code(len)} bajtova, i ta dužina se šalje ispred nje, kao četiri bajta.`, { bytes: [] }),
        frame([L(ON)], "let len = 256 + n;", `${code(`${len} = 1 · 256 + ${n}`)}. Dva niža bajta su ${code(n)} i ${code(1)}, a dva viša su nule.`, { bytes: [{ name: "len", fields: [{ t: String(len), size: 4, ...ON }] }] }),
        frame([L(), I(ON)], "let little = len.to_le_bytes();", `Najniži bajt ide prvi. Tako broj i stoji u memoriji ovog računara, pa se ništa ne premešta.`, { bytes: [little(ON)] }),
        frame([L(), I(), B(ON)], "let big = len.to_be_bytes();", `Opis poruke traži najviši bajt prvi. To su iste četiri vrednosti, obrnutim redom.`, { bytes: [little(), big(ON)] }),
        frame([L(), I(), B(), G(ON)], "let good = u32::from_be_bytes(big);", `Druga strana čita istim redom kojim je pisano. Poslednji bajt vredi 1, pretposlednji 256: opet ${code(len)}.`, { bytes: [big(OK)] }),
        frame([L(), I(), B(), G(), W(BAD)], "let bad = u32::from_le_bytes(big);", `Isti bajtovi, pogrešan red. Sada poslednji vredi najviše, 16777216, pa ${code(n)} na tom mestu daje ogroman broj. Greške nema, jer je i to ispravan ${code("u32")}.`, { bytes: [big(BAD)] }),
        end(`${n} ${len} ${bad}`, 'format!("{} {good} {bad}", little[0])', `Ko bi po drugom broju zauzeo mesto, tražio bi više od ${Math.floor(bad / 1048576)} MiB za poruku od ${len} bajtova. Dužinu koja stiže spolja zato uvek uporedi sa najvećom dozvoljenom.`, { bytes: [big()] }),
      ];
    },
  };

  // ---------- 4. as ----------
  const cut = {
    id: "as", tab: "4. as", name: "Uži, isti, širi", file: "cut", title: "as radi nad bajtovima, a ne nad značenjem", ...withBytes(292, 3),
    lead: "<code>as</code> između celih brojeva ima tri slučaja: uži tip odbaci više bajtove, isti ih samo drugačije čita, a širi mora da doda nove. Nijedan ne javi grešku.",
    pro: "Uvek uspe, i pravilo je za svaki par tipova isto", con: "Izgubljen broj se ne razlikuje od ispravnog",
    article: [
      ["Tri pravila", `<ul><li><b>Uži tip</b>: ostaju najniži bajtovi. Rezultat je ostatak pri deljenju sa 256 za ${code("u8")}, sa 65536 za ${code("u16")}.</li><li><b>Ista širina</b>: nijedan bit se ne menja, samo prvo mesto promeni vrednost.</li><li><b>Širi tip</b>: gleda se <i>polazni</i> tip. Bez znaka se dodaju nule, sa znakom se ponavlja prvi bit.</li></ul>`],
      ["Zašto odlučuje polazni tip", `<p>Proširenje treba da zadrži vrednost. Broj −62 u širem tipu i dalje mora da bude −62, pa ispred idu jedinice. Broj 194 mora da ostane 194, pa idu nule. Zato ${code("x as i8 as i32")} i ${code("x as i32")} nisu isto, iako se oba završavaju istim tipom.</p>`],
      ["Kada je as u redu", `<p>Kad se baš hoće najniži bajt, kao kod heša i zapisa u bajtove, ili kad širi tip prima svaku vrednost. Za ovo drugo je bolje ${code("i32::from(low)")}: ako se tipovi kasnije promene tako da vrednost može da se izgubi, to se više ne prevodi.</p>`],
      ["Kada nije", `<p>Kad broj nešto broji ili meri. Tada ${code("try_from")} vrati grešku umesto drugog broja. Ceo primer, sa porukama koje se zbog toga pogrešno iseku, je na stranici <a href="../../rust_patterns/try_from_conversion/index.html">TryFrom instead of as</a>.</p>`],
      ["Od decimalnog broja je drugačije", `<p>${code("450.0_f32 as u8")} je 255, a ne 194. Tu se broj zaustavi na granici, a NAN postane 0. Isti ${code("as")}, a drugo pravilo. Test: ${code("floats_stop_at_the_limit")}.</p>`],
    ],
    frames({ n }) {
      const big = 150 * n, low = u8(big), sign = i8(big), fits = big < 256, neg = sign < 0, W = (o) => v("wide", big, { size: 4, ...o }), L = (o) => v("low", low, { size: 1, ...o }), S = (o) => v("sign", sign, { size: 1, ...o }), Z = (o) => v("zeros", low, { size: 4, ...o }), O = (o) => v("ones", sign, { size: 4, ...o }), F = (o) => v("fits", String(fits), { size: 1, ...o });
      const wide = (o, each) => row("wide: i32", LE(big), o, each), lowR = (o) => row("low: u8", [low], o), signR = (o) => row("sign: i8", [low], o), added = (name, x) => row(name, LE(x), {}, (i) => (i ? ON : {}));
      return [
        frame([], "pub fn run(n: i32) -> String {", `Jedan broj prolazi kroz tri pretvaranja. Prate se njegovi bajtovi, najniži prvi.`, { bytes: [] }),
        frame([W(ON)], "let wide = n * 150;", `${code(`${big} = ${big >> 8} · 256 + ${low}`)}, pa je najniži bajt ${code(low)}, a sledeći ${code(big >> 8)}.`, { bytes: [wide(ON)] }),
        frame([W(), L(fits ? ON : BAD)], "let low = wide as u8;", fits ? `U ${code("u8")} staje samo najniži bajt. Ostala tri su bila nule, pa ovog puta ništa nije izgubljeno.` : `U ${code("u8")} staje samo najniži bajt. U drugom je pisalo ${code(big >> 8)}, i to je odbačeno: od ${code(big)} ostaje ${code(low)}, bez ikakve poruke.`, { bytes: [wide({}, (i) => (i ? (LE(big)[i] ? BAD : {}) : ON)), lowR(ON)] }),
        frame([W(), L(), S(ON)], "let sign = low as i8;", neg ? `Ista širina, isti bajt. Prvi bit mu je 1, a kod ${code("i8")} to mesto vredi −128. Zato je broj sada ${code(sign)}.` : `Ista širina, isti bajt. Prvi bit mu je 0, pa oba tipa čitaju isti broj, ${code(sign)}.`, { bytes: [lowR(), signR(ON)] }),
        frame([W(), L(), S(), Z(ON)], "let zeros = low as i32;", `Sada šire. Fale tri bajta, a ${code("low")} je bez znaka, pa se dodaju nule. Vrednost ostaje ${code(low)}.`, { bytes: [lowR(), signR(), added("zeros: i32", low)] }),
        frame([W(), L(), S(), Z(), O(ON)], "let ones = sign as i32;", neg ? `Polazi se od istog bajta, ali ${code("sign")} ima znak. Ponavlja se njegov prvi bit, jedinica, pa su dodati bajtovi 255. Samo tako vrednost ostaje ${code(sign)}.` : `Polazi se od istog bajta. Ponavlja se prvi bit, a on je ovde nula, pa su i dodati bajtovi nule. Za tri bi bilo drugačije.`, { bytes: [signR(), added("zeros: i32", low), added("ones: i32", sign)] }),
        frame([W(), L(), S(), Z(), O(), F(fits ? ON : BAD)], "let fits = u8::try_from(wide).is_ok();", fits ? `Jedini red koji pita da li broj staje. Ovde staje, pa je i ${code("as")} na početku bio bezbedan.` : `Jedini red koji pita da li broj staje. ${code("try_from")} ovde vraća grešku, umesto broja ${code(low)}.`, { bytes: [wide({}, (i) => (i && LE(big)[i] ? BAD : {}))] }),
        end(`${low} ${low} ${sign} ${fits}`, 'format!("{low} {zeros} {ones} {fits}")', `Od istog bajta nastala su dva ${code("i32")}: ${code(low)} i ${code(sign)}.${neg ? " Razlika je u tome kroz koji tip je bajt prošao." : " Ovog puta su jednaka, jer je prvi bit nula."}`, { bytes: [added("zeros: i32", low), added("ones: i32", sign)] }),
      ];
    },
  };

  // ---------- 5. E0600 ----------
  const ERR = "E0600: u32 nema minus";
  const minus = {
    id: "greska", tab: "5. E0600", name: "Minus ispred u32", file: "minus", fails: "E0600", title: "Bitovi bi postojali, ali ne i broj", ...withBytes(200, 1),
    lead: "Pomeraj udesno je broj bez znaka, a ulevo treba isto toliko sa minusom. Obrnuti bitovi i dodati 1 bi se moglo, ali rezultat u <code>u32</code> ne bi značio ništa negativno.",
    pro: "Ne može da promakne minus koji bi postao ogroman broj", con: "Mora da se odluči u kom tipu se računa, i šta ako ne staje",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0600]: cannot apply unary operator \`-\` to type \`u32\`</code>, i ispod toga <code>unsigned values cannot be negated</code>.</p>`],
      ["Šta bi izašlo", `<p>${code("3_u32.wrapping_neg()")} postoji i daje 4294967293. Bitovi su isti kao kod −3 u ${code("i32")}, ali ih ${code("u32")} čita kao broj blizu gornje granice. Funkcija je tu za kod koji baš to hoće, i zato ima dugačko ime.</p>`],
      ["Kako se popravlja", `<ul><li>Pomeraj koji može da bude i ulevo je od početka ${code("i32")}.</li><li>Pretvaranje na jednom mestu: ${code("i32::try_from(right)")}, pa minus. Pretvaranje može i da ne uspe, jer ${code("i32")} ide samo do 2147483647.</li><li>Položaj ostaje bez znaka, a pomeraj ima znak: ${code("position.checked_add_signed(-3)")} daje ${code("None")} kad bi se otišlo ispod nule.</li></ul>`],
      ["Oduzimanje prolazi", `<p>${code("0 - right")} se prevede, jer je oduzimanje dozvoljeno, ali za ${code("right")} veće od nule ne staje: izdanje za razvoj tu izazove paniku. Prevodilac čuva samo od minusa ispred, a ne i od pogrešnog reda oduzimanja.</p>`],
    ],
    frames({ n }) {
      const R = (o) => v("right", n, { size: 4, ...o }), wrapped = 2 ** 32 - n, b = LE(-n);
      return [
        frame([], "pub fn run(n: u32) -> String {", `Udesno se ide za ${code(n)}. Treba isti toliki korak ulevo.`, { bytes: [] }),
        frame([R(ON)], "let right = n;", `${code("u32")} ima samo nulu i pozitivne brojeve. Nijedno mesto u njemu ne vredi manje od nule.`, { bytes: [row("right: u32", LE(n), ON)] }),
        frame([R(), v("left", "nema vrednosti", BAD)], "let left = -right;", `Prevodilac staje ovde: ${code("-")} ispred broja postoji samo za tipove sa znakom.`, { bytes: [row("right: u32", LE(n))], error: ERR }),
        frame([R(), v("left", "nema vrednosti", BAD)], "let left = -right;", `Ovo bi bili bitovi od „obrni i dodaj 1“. Kao ${code("i32")} su ${code(-n)}, a kao ${code("u32")} ${code(wrapped)}. Zato se minus ne dozvoljava prećutno.`, { bytes: [row("obrni i dodaj 1", b, BAD)], error: ERR }),
        frame([R(OK), v("left", `${-n}, kao i32`, OK)], 'format!("{left} {right}")', `Popravka je tip koji ima negativne brojeve. Bajtovi su isti kao malopre, samo sada tip kaže da prvo mesto vredi manje od nule.`, { bytes: [row("left: i32", b, OK)], error: ERR, answer: "ne prevodi se: E0600" }),
      ];
    },
  };

  LC.start({
    title: "Numbers in bytes", group: "Layout", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Kako bajt zapiše negativan broj, zašto u8 i i8 dele isto sabiranje, kojim redom stoje bajtovi, i šta as odbaci ili doda.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Jedan", values: { n: "1" } }, { label: "Osam", values: { n: "8" } }],
      parse({ n }) {
        if (!/^\s*[1-8]\s*$/.test(n)) throw new Error("Broj od 1 do 8. Prvi program pravi -n, drugi sabira n, treći šalje dužinu 256 + n, a četvrti polazi od 150 · n.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 8) }),
      // Ispisi pravih programa, za svaki dozvoljen ulaz (test `answers_on_the_page`).
      valid: ({ n }, answer, { id }) => answer === {
        minus: `-${n} ${256 - n} ${["11111111", "11111110", "11111101", "11111100", "11111011", "11111010", "11111001", "11111000"][n - 1]}`,
        sabiranje: ["255 -1 127 false", "0 0 -128 true", "1 1 -127 true", "2 2 -126 true", "3 3 -125 true", "4 4 -124 true", "5 5 -123 true", "6 6 -122 true"][n - 1],
        redosled: `${n} ${256 + n} ${[16842752, 33619968, 50397184, 67174400, 83951616, 100728832, 117506048, 134283264][n - 1]}`,
        as: ["150 150 -106 true", "44 44 44 false", "194 194 -62 false", "88 88 88 false", "238 238 -18 false", "132 132 -124 false", "26 26 26 false", "176 176 -80 false"][n - 1],
        greska: "ne prevodi se: E0600",
      }[id],
    },
    scenes: [negative, adder, order, cut, minus],
    compare: {
      tab: "Pravila", verdictTitle: "Bajtovi su isti, tip im daje značenje",
      verdict: () => `<table><thead><tr><th>treba</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>broj u fajl ili na mrežu</td><td><code>to_be_bytes</code> ili <code>to_le_bytes</code>, po dogovoru</td></tr>
        <tr><td>širi tip iste vrednosti</td><td><code>i32::from(x)</code></td></tr>
        <tr><td>uži tip, a broj mora da stane</td><td><code>u8::try_from(x)</code></td></tr>
        <tr><td>baš najniži bajt</td><td><code>x as u8</code></td></tr>
        <tr><td>veličina bez znaka</td><td><code>x.unsigned_abs()</code></td></tr></tbody></table>
        <ul><li><b>Prvi bit</b> kod tipa sa znakom vredi negativno. Sve ostalo je isto.</li>
        <li><b><code>+</code>, <code>-</code> i <code>*</code></b> daju iste bitove za oba tipa, a deljenje, poređenje i <code>&gt;&gt;</code> ne.</li>
        <li><b>Red bajtova</b> postoji samo kad broj izlazi iz programa ili ulazi u njega. Tada mora da piše u imenu funkcije.</li>
        <li><b><code>as</code></b> ne odgovara na pitanje da li broj staje.</li></ul>`,
      article: [
        ["Gde se ovo sretne", `<p>Dužina ispred poruke, zaglavlje slike ili zvučnog fajla, ključ u bazi, kontrolni zbir. U ostalom kodu brojevi su samo vrednosti, i o bajtovima ne treba misliti.</p>`],
        ["Kako da se pogleda", `<p><code>{:08b}</code> ispiše bitove, <code>{:x}</code> heksadecimalne cifre, a kod negativnog broja oba pokažu stvaran zapis: ${code("format!(\"{:b}\", -3_i8)")} je ${code("11111101")}. ${code("to_ne_bytes()")} daje bajtove redom kojim stoje u memoriji.</p>`],
        ["Povezane stranice", `<ul><li><a href="../float_bits/index.html"><b>Floats in memory</b></a>: kako u ista 32 bita stane broj sa zarezom.</li><li><a href="../alignment/index.html#kopija"><b>Alignment</b></a>: broj koji u poruci počinje na neparnom mestu.</li><li><a href="../union_transmute/index.html"><b>Unions and transmute</b></a>: kad isti bajtovi ne smeju da se pročitaju kao svaki tip.</li><li><a href="../utf8_chars/index.html"><b>Chars in UTF-8</b></a>: bajtovi teksta umesto broja.</li><li><a href="../../rust_patterns/explicit_overflow/index.html"><b>Explicit overflow handling</b></a>: šta uraditi kad zbir ne staje.</li><li><a href="../../rust_patterns/try_from_conversion/index.html"><b>TryFrom instead of as</b></a>: pretvaranje koje ume da kaže ne.</li><li><a href="../../rust_patterns/macro_repetition/index.html"><b>macro_rules! only for repetition</b></a>: <code>to_be_bytes</code> za više tipova u istoj poruci, i šta se desi kad jedan ostane na starom redosledu.</li><li><a href="../bit_flags/index.html"><b>Flags in one byte</b></a>: bitovi koji nisu broj, nego osam odvojenih odgovora da ili ne.</li></ul>`],
        ["Dokumentacija", `<p>${doc("reference/expressions/operator-expr.html#numeric-cast", "Numeric cast")} i ${doc("reference/types/numeric.html", "Numeric types")} u Rust Reference, ${doc("std/primitive.u32.html#method.to_be_bytes", "to_be_bytes")}, ${doc("std/primitive.u32.html#method.from_le_bytes", "from_le_bytes")}, ${doc("std/primitive.i8.html#method.overflowing_add", "overflowing_add")}, ${doc("std/primitive.i8.html#method.unsigned_abs", "unsigned_abs")} i ${doc("error_codes/E0600.html", "E0600")}.</p>`],
      ],
    },
  });
})();
