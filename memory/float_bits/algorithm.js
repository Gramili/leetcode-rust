// Floats in memory: stanja memorije red po red (LC.memory), i ispod njih 32 bita broja ili bajtovi (LC.byteRows).
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" };
  const START = "pub fn run(n: u32) -> String {", f32 = Math.fround;
  const frame = (vars, hl, say, o = {}) => ({ stack: [run(...vars)], heap: [], count: [0, 0], hl, say, ...o });
  const end = (answer, hl, say, o = {}) => ({ stack: [], heap: [], count: [0, 0], answer, hl, say, ...o });
  /** Bitovi broja, onako kako ih daje to_bits. */
  const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, x); return d.getUint32(0); };
  const bits64 = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
  const hex = (b) => `0x${b.toString(16).padStart(8, "0")}`;

  /**
   * Redovi od 32 bita ispod crteža: { name, bits, on }, gde `on` kaže koji su delovi istaknuti ("s", "e", "f") ili,
   * kao spisak, koji bitovi (31 je prvi sleva).
   */
  const PART = (bit) => (bit === 31 ? "s" : bit > 22 ? "e" : "f"), BX = 96, BW = 20;
  const bitRows = (rows, top) => [mark.text("bt", 10, top + 16, "bitovi broja, f32", { cls: "label", size: 14 }),
    ...(rows.length ? [] : [mark.text("b0", 10, top + 46, "još nema broja", { size: 13 })]),
    ...rows.flatMap((r, i) => {
      const y = top + 28 + i * 58, mid = (from, n) => BX + (from + n / 2) * BW, exp = (r.bits >>> 23) & 0xff, on = r.on ?? "";
      return [mark.text(`bn${i}`, 10, y + 18, r.name, { size: 13, cls: "strong" }),
        ...Array.from({ length: 32 }, (_, k) => { const bit = 31 - k, part = PART(bit), lit = Array.isArray(on) ? on.includes(bit) : on.includes(part);
          return mark.cell(`b${i}_${bit}`, BX + k * BW, y, BW - 1, 26, (r.bits >>> bit) & 1, { size: 13, state: lit ? r.state ?? "active" : { s: "compare", e: "found", f: "seen" }[part] }); }),
        mark.text(`bs${i}`, mid(0, 1), y + 42, "znak", { cls: "label", size: 12, anchor: "middle" }),
        mark.text(`be${i}`, mid(1, 8), y + 42, `izložilac: ${exp}`, { cls: "label", size: 12, anchor: "middle" }),
        mark.text(`bf${i}`, mid(9, 23), y + 42, "značajni deo, 23 bita", { cls: "label", size: 12, anchor: "middle" })];
    })];
  const withBits = (top, rows) => ({ height: top + 32 + rows * 58, draw: (f) => [...LC.memory(f, top), ...bitRows(f.bits, top)] });

  // ---------- 1. tri dela ----------
  const partsOf = (n) => { const x = -n / 2, bits = bitsOf(x), exp = (bits >>> 23) & 0xff, frac = bits & 0x7fffff; return { x, bits, exp, frac, size: 1 + frac / 2 ** 23, power: exp - 127 }; };
  const parts = {
    id: "delovi", tab: "1. Tri dela", name: "Tri dela", file: "parts", title: "Znak, izložilac i značajni deo", ...withBits(330, 1),
    lead: "Decimalan broj se u memoriji ne čuva kao cifre pre i posle zareza, nego kao ± 1,nešto puta stepen dvojke. Od 32 bita svaki deo ima svoje mesto.",
    pro: "Isti zapis pokriva i vrlo male i vrlo velike brojeve", con: "Tačno mogu da se zapišu samo zbirovi stepena dvojke, i to sa ograničenim brojem bitova",
    article: [
      ["Kao zapis sa stepenom desetice", `<p>U fizici se umesto 0,00025 piše 2,5 · 10⁻⁴. Ovo je isto, samo sa dvojkom: prvo koliko, pa koji stepen. Zato se zarez „pomera“, i otuda ime <i>floating point</i>.</p>`],
      ["Zašto se jedinica ne čuva", `<p>U binarnom zapisu je prva značajna cifra uvek 1, jer druge nenulte cifre nema. Zato se ne upisuje, i time se dobija jedan bit više: u memoriji su 23, a računa se sa 24. Izuzetak su nula i brojevi najbliži njoj, kod kojih je izložilac 0, pa se jedinica ne podrazumeva.</p>`],
      ["Zašto se oduzima 127", `<p>Izložilac mora da bude i negativan, za brojeve manje od 1. Umesto posebnog znaka čuva se uvećan za 127. Zbog toga pozitivni brojevi, poređani po veličini, imaju i bitove poređane kao obični celi brojevi. To se koristi u trećem programu: sledeći broj ima bitove veće za jedan.</p>`],
      ["Kako stoji u memoriji", `<p>Četiri bajta, na ovom procesoru od najnižeg ka najvišem. Broj -1.5 je <code>0xbfc00000</code>, a bajtovi redom <code>00 00 c0 bf</code>. Test: <code>bytes_in_memory</code>. Na slici su bitovi poređani kako se pišu, od najvišeg.</p>`],
      ["to_bits nije as", `<p><code>1.5_f32 as u32</code> daje 1: vrednost se pretvori u ceo broj. <code>1.5_f32.to_bits()</code> daje <code>0x3fc00000</code>: vrednost se ne pretvara, nego se isti bitovi pročitaju kao <code>u32</code>. Nazad vodi <code>f32::from_bits</code>. Test: <code>cast_is_not_to_bits</code>.</p>`],
      ["Kod f64", `<p>Isti raspored, samo šire: 1 bit za znak, 11 za izložilac i 52 za značajni deo, a oduzima se 1023.</p>`],
    ],
    frames({ n }) {
      const p = partsOf(n), X = (o) => v("x", p.x, { size: 4, ...o }), B = (o) => v("bits", hex(p.bits), { size: 4, ...o }), S = (o) => v("sign", 1, { size: 4, ...o }), E = (o) => v("exp", p.exp, { size: 4, ...o }), F = (o) => v("frac", p.frac, { size: 4, ...o }), Z = (o) => v("size", p.size, { size: 4, ...o }), P = (o) => v("power", p.power, { size: 4, ...o });
      const row = (on) => ({ bits: [{ name: "x", bits: p.bits, on }] });
      return [frame([], [START], `Broj ${code(p.x)} staje u četiri bajta. Šta u njima piše?`, { bits: [] }),
        frame([X(ON)], ["let x = n as f32 / -2.0;"], `${code("x")} je ceo na stack-u. Boje na bitovima odvajaju tri dela: jedan bit, osam bitova i dvadeset tri.`, row("")),
        frame([X(), B(ON)], ["let bits = x.to_bits();"], `${code("to_bits")} ništa ne računa: ista četiri bajta sada čitamo kao ${code("u32")}, da bismo mogli da ih sečemo.`, row("sef")),
        frame([X(), B(), S(ON)], ["let sign = bits >> 31;"], `Prvi bit je znak. Jedinica znači minus. Broj ${code(-p.x)} bi imao potpuno iste ostale bitove.`, row("s")),
        frame([X(), B(), S(), E(ON)], ["let exp = (bits >> 23) & 0xff;"], `Sledećih osam bitova čuva stepen dvojke, uvećan za 127. Ovde piše ${code(p.exp)}.`, row("e")),
        frame([X(), B(), S(), E(), F(ON)], ["let frac = bits & 0x7f_ffff;"], p.frac ? `Ostatak su cifre iza zareza, u binarnom zapisu. Prva vredi polovinu, druga četvrtinu, i tako dalje.` : `Ostatak su cifre iza zareza, u binarnom zapisu. Ovde su sve nule, jer je broj tačan stepen dvojke.`, row("f")),
        frame([X(), B(), S(), E(), F(), Z(ON)], ["let size = 1.0 + frac as f32 / (1 << 23) as f32;"], `Ispred zareza se podrazumeva jedinica, pa je ovaj deo ${code(p.size)}. Uvek je najmanje 1, a manji od 2.`, row("f")),
        frame([X(), B(), S(), E(), F(), Z(), P(ON)], ["let power = exp as i32 - 127;"], `Stepen je ${code(`${p.exp} - 127 = ${p.power}`)}.`, row("e")),
        end(`-${p.size} * 2^${p.power}`, ['format!("{minus}{size} * 2^{power}")'], `Provera: ${code(`${p.size} · ${2 ** p.power} = ${-p.x}`)}, sa minusom ispred.`, row("sef"))];
    },
  };

  // ---------- 2. desetine ----------
  const sumOf = (n) => { let s = 0; for (let i = 0; i < n; i++) s += 0.1; return s; };
  /** Bajtovi f64 od najnižeg; `o` je stanje prvog bajta. */
  const bytes = (name, x, first = {}) => ({ name, fields: Array.from({ length: 8 }, (_, i) => ({ t: Number((bits64(x) >> BigInt(8 * i)) & 255n).toString(16).padStart(2, "0"), size: 1, ...(i ? {} : first) })) });
  const pic64 = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const tenths = {
    id: "desetine", tab: "2. Desetine", name: "Desetine", file: "tenths", title: "Zašto 0,1 + 0,1 + 0,1 nije 0,3", ...pic64(250, 2),
    lead: "Jedna desetina se binarno ne može zapisati do kraja. Čuva se najbliži broj koji postoji, i svako sabiranje opet zaokruži na najbliži.",
    pro: "Greška je uvek mala i uvek ista za isti račun", con: "Poređenje sa == čas uspe, čas ne uspe",
    article: [
      ["Šta je stvarno upisano", `<p>Umesto 0,1 u <code>f64</code> stoji tačno</p><p><code>0.1000000000000000055511151231257827021181583404541015625</code></p><p>a umesto 0,3 broj malo manji od 0,3. Rust pri ispisu bira najkraći zapis koji se nazad čita kao isti broj, pa se to ne vidi dok se ne traži: <code>{:.55}</code>. Test: <code>what_is_really_stored</code>.</p>`],
      ["Zašto desetina nema kraj", `<p>Konačan binarni zapis imaju samo razlomci čiji je imenilac stepen dvojke: polovina, četvrtina, tri osmine. Desetina ima u imeniocu peticu, pa se cifre ponavljaju u nedogled, kao trećina u decimalnom zapisu.</p>`],
      ["Varljivo je to što ume i da se poklopi", `<p>Od jedne do osam desetina, ovaj program kaže <code>true</code> za 1, 2, 4, 5, 6 i 7, a <code>false</code> za 3 i 8. Zaokruživanja se nekad ponište. Zato test na jednom primeru ne dokazuje da je <code>==</code> bezbedno. Test: <code>sometimes_equal</code>.</p>`],
      ["Šta umesto ==", `<ul><li>Dozvoli malu razliku, srazmernu veličini brojeva. Funkcija je na stranici <a href="../../concepts/f64.html">f64</a>.</li><li>Za novac i druge vrednosti sa stalnim brojem decimala računaj u najmanjim jedinicama, celim brojem.</li><li>Umesto da sabiraš korake, izračunaj: <code>i as f64 / 10.0</code> zaokruži jednom, a ne <code>i</code> puta.</li></ul>`],
      ["Šta znači steps", `<p>Bitovi susednih brojeva istog znaka se razlikuju za jedan. Zato razlika bitova kaže koliko je koraka između dva broja, i to bez obzira na njihovu veličinu. Razlika od jednog koraka je najmanja moguća, a za <code>==</code> je i to previše.</p>`],
    ],
    frames({ n }) {
      const S = (k, o) => v("sum", String(sumOf(k)), { size: 8, ...o }), want = n / 10, sum = sumOf(n), equal = sum === want, steps = Number(bits64(sum) > bits64(want) ? bits64(sum) - bits64(want) : bits64(want) - bits64(sum));
      const W = (o) => v("want", String(want), { size: 8, ...o }), Q = (o) => v("equal", String(equal), { size: 1, ...o }), T = (o) => v("steps", steps, { size: 8, ...o });
      const two = (o) => ({ bytes: [bytes("sum", sum, o), bytes("want", want, o)] });
      const f = [frame([], [START], `Po jedna desetina, ${n} puta. Da li je to isto što i ${code(`${n} / 10`)}?`, { bytes: [] }),
        frame([v("sum", 0, { size: 8, ...ON })], ["let mut sum = 0.0_f64;"], `Nula je tačna: svih osam bajtova je nula. Bajtovi su redom kojim stoje u memoriji, od najnižeg.`, { bytes: [bytes("sum", 0)] })];
      for (let k = 1; k <= n; k++) f.push(frame([S(k, ON)], ["sum += 0.1;"], k === 1 ? `${code("0.1")} nema konačan binarni zapis, pa je već ovo zaokružen broj. Cifre ${code("9")} bi se ponavljale u nedogled, a poslednja je zaokružena na ${code("a")}.`
        : sumOf(k) === k / 10 ? `Zbir se opet zaokruži na najbliži broj koji postoji. Dobije se ${code(sumOf(k))}, i to je isto što i zapis ${code(k / 10)}.` : `Zbir ne pada tačno na postojeći broj, pa se zaokruži. Ovog puta na <b>susedni</b>: ${code(sumOf(k))}.`, { bytes: [bytes("sum", sumOf(k), ON)] }));
      f.push(frame([S(n), W(ON)], ["let want = f64::from(n) / 10.0;"], `Ovde se zaokružuje samo jednom, pa je ${code(want)} najbliži mogući broj.`, { bytes: [bytes("sum", sum), bytes("want", want, ON)] }));
      f.push(frame([S(n), W(), Q(equal ? ON : BAD)], ["let equal = sum == want;"], equal ? `Ovog puta je svih osam bajtova isto, pa je i odgovor ${code("true")}. Greške su se poništile, ali na to se ne može računati: probaj tri.` : `Razlika je samo u prvom bajtu, a za ${code("==")} je dovoljna i ona.`, two(equal ? { state: "found" } : BAD)));
      f.push(frame([S(n), W(), Q(), T(ON)], ["let steps = sum.to_bits().abs_diff(want.to_bits());"], equal ? `Koraka između njih: ${code(0)}. To je isti broj.` : `Između njih je korak: ${code(steps)}. To su dva susedna broja, bliža ne postoje.`, two({})));
      f.push(end(`${sum} ${equal} ${steps}`, ['format!("{sum} {equal} {steps}")'], equal ? `Zbir i količnik se poklapaju za ovaj broj desetina.` : `Nijedan red nije pogrešan. Pogrešno je samo očekivanje da se decimalne cifre čuvaju tačno.`, { bytes: [] }));
      return f;
    },
  };

  // ---------- 3. razmak ----------
  const BIG = 2 ** 24;
  const gap = {
    id: "razmak", tab: "3. Razmak", name: "Razmak do sledećeg", file: "gap", title: "Broj kome se dodaje 1, a on se ne menja", ...withBits(280, 2),
    lead: "Značajnih bitova je uvek isti broj, pa su veliki brojevi ređi. Od 16.777.216 naviše <code>f32</code> ima samo svaki drugi ceo broj.",
    pro: "Greška je srazmerna broju, a ne stalna", con: "Mali sabirak uz veliki zbir nestane bez ikakve greške",
    article: [
      ["Odakle 16.777.216", `<p>To je 2²⁴. Sa 24 značajna bita svaki ceo broj do te granice staje tačno. Za sledeći bi trebalo 25 bitova, a poslednji nema gde da se upiše. Kod <code>f64</code> ista granica je 2⁵³, dakle 9.007.199.254.740.992.</p>`],
      ["Kako se zaokružuje na sredini", `<p>Zbir 16.777.217 je tačno između dva postojeća broja. Pravilo je da se tada bira onaj čiji je poslednji bit 0, a to je ovde polazni. Zato petlja stoji u mestu, ma koliko puta se ponovila.</p>`],
      ["Gde se ovo sretne", `<p>Brojač u <code>f32</code> koji raste po jedan stane na 16.777.216. Isto se dešava sa vremenom igre u sekundama koje se sabira u <code>f32</code>: što duže radi, to je najmanji korak veći.</p>`],
      ["Šta se radi", `<ul><li>Broji celim brojem, a u decimalan pretvori na kraju.</li><li>Sabiraj u <code>f64</code>, i kad su ulaz i izlaz <code>f32</code>.</li><li>Prvo saberi male brojeve među sobom, pa tek onda sa velikim. Program pokazuje zašto to pomaže.</li></ul>`],
      ["Razmak oko drugih brojeva", `<p>Oko 1 razmak je <code>f32::EPSILON</code>, oko 0,00000012. Od 8.388.608 je tačno 1, a kod milijarde je već 64. Test: <code>the_gap_grows</code>.</p>`],
    ],
    frames({ n }) {
      const big = v("big", BIG, { size: 4 }), G = (o) => v("gap", 2, { size: 4, ...o }), S = (o) => v("slow", BIG, { size: 4, ...o }), once = f32(BIG + n), O = (o) => v("once", once, { size: 4, ...o }), b = bitsOf(BIG);
      const base = { name: "big", bits: b }, last = Array.from({ length: 31 }, (_, i) => i).filter((i) => ((b ^ bitsOf(once)) >>> i) & 1);
      const f = [frame([], [START], `Velikom broju treba dodati ${code(n)}: jednom po jedan, a jednom odjednom.`, { bits: [] }),
        frame([{ ...big, ...ON }], ["let big = 16_777_216.0_f32;"], `Ovo je 2²⁴, tačan stepen dvojke. Sva 23 bita značajnog dela su nule.`, { bits: [base] }),
        frame([big, G(ON)], ["let gap = big.next_up() - big;"], `Sledeći broj koji ${code("f32")} ima dobija se promenom <b>poslednjeg bita</b>. Taj bit ovde ne vredi 1, nego 2: broja ${code(BIG + 1)} nema.`, { bits: [base, { name: "next_up", bits: b + 1, on: [0] }] }),
        frame([big, G(), S(ON)], ["let mut slow = big;"], `Polazi se od istog broja, i dodaje se po jedan.`, { bits: [base, { name: "slow", bits: b }] })];
      for (let i = 0; i < Math.min(n, 2); i++) f.push(frame([big, G(), S(i ? ON : BAD)], ["slow += 1.0;"], i ? `Svaki sledeći prolaz polazi od istog broja, pa se i isto završi. Ni posle ${code(n)} dodavanja se ne menja nijedan bit.` : `Tačan zbir je ${code(BIG + 1)}, na pola puta između dva broja. Zaokruži se nazad na ${code(BIG)}, pa je sabirak <b>nestao</b>.`, { bits: [base, { name: "slow", bits: b, ...(i ? {} : { on: [0], ...BAD }) }] }));
      f.push(frame([big, G(), S(), O(ON)], ["let once = big + n as f32;"], `Isto toliko, ali odjednom. Tačan zbir je ${code(BIG + n)}${once === BIG + n ? ", i takav broj postoji." : once === BIG ? `, na pola puta, pa se opet vrati na ${code(BIG)}.` : `. Njega nema, pa se bira sused: ${code(once)}.`}`, { bits: [base, { name: "once", bits: bitsOf(once), on: last }] }));
      f.push(end(`2 ${BIG} ${once}`, ['format!("{gap} {slow} {once}")'], once === BIG ? `Sa jednim sabirkom nema razlike. Probaj sa više.` : `Isti sabirci, drugačiji red, drugačiji zbir. Ovde nema ni panike ni upozorenja.`, { bits: [] }));
      return f;
    },
  };

  // ---------- 4. NaN ----------
  const NAN = 0x7fc00000, INF = 0x7f800000;
  const nan = {
    id: "nan", tab: "4. NaN", name: "NaN", file: "nan", title: "Isti bitovi, a nisu jednaki", ...withBits(355, 2),
    lead: "Izložilac od samih jedinica je ostavljen za posebne vrednosti. Ako je značajni deo nula, to je beskonačno, a ako nije, to je NaN, „nije broj“. Na slici piše NAN, kao u imenu konstante.",
    pro: "Račun ne pada, a rezultat bez smisla se prepozna", con: "Jedna takva vrednost pokvari ceo zbir, a poređenje je ne nalazi",
    article: [
      ["Zašto nije jednak ni sebi", `<p>Tako propisuje standard za ove brojeve, IEEE 754, i Rust ga prati. NaN stoji umesto rezultata koji ne postoji, pa ni za dva takva nema razloga da se tvrdi da su isti. Zato se proverava sa <code>is_nan()</code>, a nikad sa <code>== f32::NAN</code>, što je uvek <code>false</code>.</p>`],
      ["Mnogo različitih NaN-ova", `<p>Dovoljno je da izložilac bude od jedinica, a u značajnom delu bar jedan bit 1. Zato NaN nije jedna vrednost, nego mnogo njih, i svaka može da ima i znak. Dokumentacija ne obećava koji će od njih izaći iz računa. Ne upoređuj zato bitove dva NaN-a dobijena računanjem; ovde je <code>copy</code> obična kopija.</p>`],
      ["Širi se kroz zbir, ali ne i kroz max", `<p>Svaki račun sa NaN daje NaN, pa se greška vidi na kraju. Izuzetak je <code>f32::max</code>, i isto tako <code>min</code>: ako je jedan od dva broja NaN, vrate drugi. Korisno kad se prazna merenja preskaču, a opasno kad treba da se primete.</p>`],
      ["Nula sa minusom", `<p>I ona ima svoj zapis: <code>-0.0</code> je <code>0x80000000</code>, samo bit za znak. Tu je obrnuto: bitovi su različiti, a <code>-0.0 == 0.0</code> je <code>true</code>. Test: <code>special_values</code>.</p>`],
      ["Uređivanje i ključevi", `<p>Pošto poređenje nema odgovor za svaki par, <code>f32</code> i <code>f64</code> nemaju <code>Ord</code>, <code>Eq</code> ni <code>Hash</code>. Kako se niz ipak uredi pokazuje <a href="../../rust_patterns/total_order/index.html">Total order for floats</a>.</p>`],
    ],
    frames({ n }) {
      const N = (o) => v("nan", "NAN", { size: 4, ...o }), C = (o) => v("copy", "NAN", { size: 4, ...o }), E = (o) => v("equal", "false", { size: 1, ...o }), S = (o) => v("same", "true", { size: 1, ...o }), U = (o) => v("sum", "NAN", { size: 4, ...o }), L = (o) => v("lost", "true", { size: 1, ...o }), T = (o) => v("top", n, { size: 4, ...o });
      const row = (name, bits, on, o) => ({ name, bits, on, ...o }), two = (on, o) => ({ bits: [row("nan", NAN, on, o), row("copy", NAN, on, o)] });
      return [frame([], [START], `Za poređenje, prvo beskonačno: izložilac je ${code(255)}, najveći mogući, a iza njega same nule.`, { bits: [row("beskonačno", INF, "e")] }),
        frame([N(ON)], ["let nan = f32::NAN;"], `NAN ima isti izložilac, ali u značajnom delu ima bar jednu jedinicu. Samo po tome se razlikuje.`, { bits: [row("beskonačno", INF, "e"), row("nan", NAN, [22])] }),
        frame([N(), C(ON)], ["let copy = nan;"], `Obična kopija: ista četiri bajta.`, two("")),
        frame([N(), C(), E(BAD)], ["let equal = nan == copy;"], `Pa ipak, ${code("==")} kaže ${code("false")}. Poređenje ne gleda bitove, nego pravilo: NAN nije jednak ničemu, ni samom sebi.`, two("e", BAD)),
        frame([N(), C(), E(), S(ON)], ["let same = nan.to_bits() == copy.to_bits();"], `Kao obični ${code("u32")} su jednaki, jer tu nema posebnih vrednosti.`, two("sef")),
        frame([N(), C(), E(), S(), U(BAD)], ["let sum = n as f32 + nan;"], `U zbiru je dovoljan jedan: ${code(`${n} + NAN`)} je opet NAN, i sve što se posle doda ostaje takvo.`, { bits: [row(`${n}.0`, bitsOf(n), "")] }),
        frame([N(), C(), E(), S(), U(), L(ON)], ["let lost = sum.is_nan();"], `Prepoznaje se ovako: ${code("is_nan")} pita za oblik bitova. ${code("sum == f32::NAN")} bi i ovde bilo ${code("false")}.`, { bits: [row("nan", NAN, [30, 29, 28, 27, 26, 25, 24, 23, 22])] }),
        frame([N(), C(), E(), S(), U(), L(), T(ON)], ["let top = nan.max(n as f32);"], `${code("max")} radi suprotno: NAN preskoči i vrati broj. Prazno merenje se ovde ne primeti.`, { bits: [row("top", bitsOf(n), "ef")] }),
        end(`false true true ${n}`, ['format!("{equal} {same} {lost} {top}")'], `Četiri pitanja o istoj vrednosti, i nijedan odgovor ne važi za obične brojeve.`, { bits: [] })];
    },
  };

  // ---------- 5. greška ----------
  const ERR = "E0369: f32 nema operaciju >>";
  const wrong = {
    id: "greska", tab: "5. E0369", name: "Pomeranje decimalnog broja", file: "shift", fails: "E0369", title: "Bitovi postoje, ali >> nad brojem ne", ...withBits(230, 1),
    lead: "Znak je najviši bit, pa bi <code>x &gt;&gt; 31</code> trebalo da ga da. Prevodilac to odbija, jer <code>x</code> nije ceo broj.",
    pro: "Ne može da se pobrka račun nad vrednošću i račun nad bitovima", con: "Za pristup bitovima treba jedan poziv više",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0369]: no implementation for \`f32 &gt;&gt; {integer}\`</code>.</p>`],
      ["Zašto je dobro što ne prolazi", `<p>Kod celih brojeva pomeranje za jedno mesto znači deljenje sa dva. Kod decimalnih bi pomerilo izložilac u značajni deo, i dobio bi se broj bez veze sa polaznim. Kad neko to stvarno hoće, neka se vidi u kodu.</p>`],
      ["Kako se popravlja", `<ul><li>Bitovi: <code>x.to_bits() &gt;&gt; 31</code>.</li><li>Samo znak: <code>x.is_sign_negative()</code>. Za razliku od <code>x &lt; 0.0</code>, razlikuje i <code>-0.0</code>.</li><li>Deljenje sa dva: <code>x / 2.0</code>.</li></ul>`],
      ["Zašto ne transmute", `<p><code>to_bits</code> daje isto, a ne traži <code>unsafe</code>. Svaki <code>u32</code> je ispravan <code>f32</code> i obrnuto, pa ova zamena ne može da napravi neispravnu vrednost.</p>`],
    ],
    frames({ n }) {
      const p = partsOf(n), X = (o) => v("x", p.x, { size: 4, ...o }), row = (on, o) => ({ bits: [{ name: "x", bits: p.bits, on, ...o }] }), LINE = ["let sign = x >> 31;"];
      return [frame([], [START], `Treba samo znak broja, bez ostatka.`, { bits: [] }),
        frame([X(ON)], ["let x = n as f32 / -2.0;"], `Broj je isti kao u prvom programu.`, row("")),
        frame([X()], LINE, `Traženi bit je tu, prvi sleva. Pomeranje za 31 mesto bi ostavilo samo njega.`, row("s")),
        frame([X(BAD)], LINE, `Ali ${code("x")} je ${code("f32")}. Operacija ${code(">>")} postoji samo za cele brojeve, i prevodilac staje ovde.`, { ...row("sef", BAD), error: ERR }),
        frame([X(), v("sign", "nema vrednosti", BAD)], ['format!("{sign}")'], `Popravka je jedna reč više: ${code("x.to_bits() >> 31")}. Time je rečeno da se misli na bitove, a ne na vrednost.`, { ...row("s"), error: ERR, answer: "ne prevodi se: E0369" })];
    },
  };

  LC.start({
    title: "Floats in memory", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Znak, izložilac i značajni deo u 32 bita: zašto 0,1 + 0,1 + 0,1 nije 0,3, kada + 1 ne promeni broj, i zašto NaN nije jednak sebi.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Pet", values: { n: "5" } }, { label: "Osam", values: { n: "8" } }],
      parse({ n }) {
        if (!/^\s*[1-8]\s*$/.test(n)) throw new Error("Broj od 1 do 8. U prvom programu se rastavlja -n / 2, a u drugom i trećem se sabira n puta.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 8) }),
      // Ispisi pravih programa, za svaki dozvoljen ulaz (test `answers_on_the_page`).
      valid: ({ n }, answer, { id }) => answer === {
        delovi: ["-1 * 2^-1", "-1 * 2^0", "-1.5 * 2^0", "-1 * 2^1", "-1.25 * 2^1", "-1.5 * 2^1", "-1.75 * 2^1", "-1 * 2^2"][n - 1],
        desetine: ["0.1 true 0", "0.2 true 0", "0.30000000000000004 false 1", "0.4 true 0", "0.5 true 0", "0.6 true 0", "0.7 true 0", "0.7999999999999999 false 1"][n - 1],
        razmak: `2 16777216 ${[16777216, 16777218, 16777220, 16777220, 16777220, 16777222, 16777224, 16777224][n - 1]}`,
        nan: `false true true ${n}`, greska: "ne prevodi se: E0369",
      }[id],
    },
    scenes: [parts, tenths, gap, nan, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Najbliži broj koji postoji",
      verdict: () => `<table><thead><tr><th></th><th><code>f32</code></th><th><code>f64</code></th></tr></thead><tbody>
        <tr><td>bajtova</td><td>4</td><td>8</td></tr>
        <tr><td>znak, izložilac, značajni deo</td><td>1 + 8 + 23 bita</td><td>1 + 11 + 52 bita</td></tr>
        <tr><td>svaki ceo broj je tačan do</td><td>16.777.216</td><td>9.007.199.254.740.992</td></tr></tbody></table>
        <ul><li><b>Vrednost</b> decimalnog broja je skoro uvek zaokružena. Tačni su celi brojevi do granice iz tabele i razlomci sa stepenom dvojke u imeniocu, dok staju u značajni deo.</li>
        <li><b>Ne poredi</b> rezultat računa sa <code>==</code>. Dozvoli malu razliku ili računaj celim brojevima.</li>
        <li><b>Ne sabiraj</b> mnogo malih brojeva u veliki <code>f32</code>.</li>
        <li><b>NaN</b> se traži sa <code>is_nan()</code>, nikad poređenjem.</li>
        <li><b>Bitove</b> čita <code>to_bits</code>, a <code>as</code> menja vrednost.</li></ul>`,
      article: [
        ["Koji od dva tipa uzeti", `<p>Bez posebnog razloga <code>f64</code>; to je i tip koji Rust sam izabere za literal sa zarezom. <code>f32</code> vredi kad brojeva ima mnogo, jer zauzima upola manje mesta, a sedam cifara je dovoljno: boje, zvuk, položaji na slici. Brzina ovde nije merena.</p>`],
        ["Mešanje dva tipa", `<p>Isti zapis <code>0.1</code> daje dva različita broja: <code>f64::from(0.1_f32)</code> nije <code>0.1_f64</code>. Pretvaranje u širi tip je tačno, ali ne vraća cifre koje su već izgubljene. Test: <code>what_is_really_stored</code>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../../concepts/f64.html"><b>f64</b></a>: računanje, poređenje i gotove funkcije.</li><li><a href="../../rust_patterns/total_order/index.html"><b>Total order for floats</b></a>: uređivanje niza u kome ima NaN.</li><li><a href="../../rust_patterns/hash_eq_contract/index.html"><b>Hash and Eq that agree</b></a>: zašto ključ mora da bude jednak sam sebi.</li><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: bajtovi cele strukture.</li><li><a href="../utf8_chars/index.html"><b>Chars in UTF-8</b></a>: još jedan slučaj gde isti bajtovi znače ono što im tip kaže.</li><li><a href="../integer_bytes/index.html"><b>Numbers in bytes</b></a>: kako isti bitovi zapisuju negativan ceo broj, i kojim redom stoje bajtovi.</li><li><a href="../../rust_patterns/from_str_display/index.html"><b>FromStr and Display round trip</b></a>: iznos kao ceo broj para, i njegov zapis bez gubitka.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/primitive.f32.html#method.to_bits" target="_blank" rel="noopener">to_bits</a>, <a href="https://doc.rust-lang.org/std/primitive.f32.html#method.next_up" target="_blank" rel="noopener">next_up</a>, <a href="https://doc.rust-lang.org/std/primitive.f32.html#nan-bit-patterns" target="_blank" rel="noopener">NaN bit patterns</a>, <a href="https://doc.rust-lang.org/std/primitive.f32.html#method.max" target="_blank" rel="noopener">f32::max</a> i <a href="https://doc.rust-lang.org/error_codes/E0369.html" target="_blank" rel="noopener">E0369</a>.</p>`],
      ],
    },
  });
})();
