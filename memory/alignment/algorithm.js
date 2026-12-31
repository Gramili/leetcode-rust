// Alignment: stanja memorije red po red (LC.memory), i ispod njih bajtovi od poravnatog početka (LC.byteRows).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, OK = { state: "found" }, FREED = { freed: true };
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const frame = (vars, hl, say, o = {}) => ({ stack: [run(...vars)], heap: [], count: [0, 0], bytes: [], hl: [hl].flat(), say, ...o });
  const end = (answer, hl, say, o = {}) => ({ stack: [], heap: [], count: [0, 0], bytes: [], answer, hl: [hl].flat(), say, ...o });
  const row = (name, ...fields) => ({ name, fields: fields.filter((f) => f.pad !== 0) });

  // ---------- 1. gde sme ----------
  const TYPES = [["u8", 1], ["u16", 2], ["u32", 4], ["u64", 8]];
  const mayStart = {
    id: "gde_sme", tab: "1. Gde sme da počne", name: "Četiri tipa, jedno mesto", file: "may_start", title: "Ista adresa, a svaki tip kaže nešto drugo", ...pic(290, 4),
    lead: "Prvih nekoliko bajtova je zauzeto. Sledeća vrednost bi mogla odmah iza njih, ali svaki tip traži da mu adresa bude deljiva njegovim poravnanjem.",
    pro: "Provera je jedno deljenje sa ostatkom i ne dira memoriju", con: "Odgovor zavisi od adrese, pa ga prevodilac za goli pokazivač ne zna",
    article: [
      ["Šta je poravnanje", `<p>Broj koji kaže na kojim adresama vrednost sme da počne: samo na onima koje su njime deljive. ${code("u8")} ima poravnanje 1, pa sme svuda. ${code("u32")} ima 4, pa sme na 0, 4, 8, 12. Broj se dobija sa ${code("align_of::<T>()")}.</p>`],
      ["Koliko iznosi", `<table><thead><tr><th>tip</th><th>veličina</th><th>poravnanje</th></tr></thead><tbody>
        <tr><td><code>u8</code>, <code>bool</code></td><td>1</td><td>1</td></tr><tr><td><code>u16</code></td><td>2</td><td>2</td></tr><tr><td><code>u32</code>, <code>f32</code>, <code>char</code></td><td>4</td><td>4</td></tr><tr><td><code>u64</code>, <code>f64</code>, <code>usize</code></td><td>8</td><td>8</td></tr>
        <tr><td><code>u128</code></td><td>16</td><td>16</td></tr><tr><td><code>String</code></td><td>24</td><td>8</td></tr><tr><td><code>[u8; 100]</code></td><td>100</td><td>1</td></tr></tbody></table>
        <p>Izmereno na ovom računaru, test <code>sizes_and_alignments</code>. Poslednja dva reda pokazuju da poravnanje nije isto što i veličina: niz i struktura ga nasleđuju od svojih delova. Na drugom procesoru može da bude drugačije, na primer 4 za ${code("u64")} na nekim 32-bitnim.</p>`],
      ["Odakle to pravilo", `<p>Memorija se čita u komadima, a ne bajt po bajt. Poravnata vrednost od osam bajtova je uvek cela unutar jednog komada. Neporavnata može da pređe preko granice dva, pa procesor mora da uzme oba i sastavi vrednost. Neke instrukcije to odbiju: za <code>_mm_load_si128</code>, koja učita 16 bajtova, dokumentacija traži adresu deljivu sa 16.</p>`],
      ["Zašto početak na slici ima repr(align(8))", `<p>Bez toga bi niz bajtova smeo da počne bilo gde, pa bi isti program jednom rekao <code>true</code>, a drugi put <code>false</code>. Ovako je početak sigurno deljiv sa 8, i ostatak adrese je isti kao ostatak mesta u nizu. Adresa se nikad ne ispisuje, jer je pri svakom pokretanju drugačija.</p>`],
      ["Ko o ovome inače vodi računa", `<p>Prevodilac i alokator. Svaka promenljiva, polje i član ${code("Vec")}-a su poravnati bez ičije pomoći, a prazna mesta koja zbog toga nastaju pokazuje <a href="../struct_layout/index.html">Struct layout and padding</a>. O poravnanju se razmišlja tek kad se bajtovi tumače kao nešto drugo, kao u sledeća dva programa.</p>`],
    ],
    frames({ n }) {
      const ROOM = v("room", `${n} zauzeto, 16 ukupno`, { size: 16 }), P = (o) => v("place", "adresa", { to: "run.room", borrow: true, size: 8, off: n, ...o }), NAMES = ["byte", "short", "int", "long"];
      const LINES = ["let byte = place.is_aligned();", "let short = place.cast::<u16>().is_aligned();", "let int = place.cast::<u32>().is_aligned();", "let long = place.cast::<u64>().is_aligned();"];
      const good = TYPES.map(([, a]) => n % a === 0), rows = (k, now) => TYPES.slice(0, k).map(([t, a], i) => row(`${t} od bajta ${n}`, { pad: n }, { t, size: a, ...(good[i] ? OK : BAD), ...(now && i === k - 1 && good[i] ? ON : {}) }));
      const vars = (k, o = {}) => NAMES.slice(0, k).map((x, i) => v(x, String(good[i]), { size: 1, ...(i === k - 1 ? o : {}) }));
      const used = Array.from({ length: n }, () => ({ t: "x", size: 1 })), next = (a) => Math.ceil(n / a) * a;
      return [
        frame([], "pub fn run(n: usize) -> String {", `Zauzeto bajtova: ${code(n)}. Ko sme da počne odmah iza njih?`),
        frame([{ ...ROOM, ...ON }], "let room = Room([0; 16]);", `Šesnaest bajtova na stack-u. Početak je sigurno na adresi deljivoj sa 8, jer to traži ${code("repr(align(8))")} iznad strukture. Zauzeti bajtovi su označeni sa x.`, { bytes: [row("room", ...used, { pad: 16 - n })] }),
        frame([ROOM, P(ON)], "let place = room.0[n..].as_ptr();", `${code("place")} je adresa bajta broj ${n}. Pošto je početak deljiv sa 8, ostatak adrese je isti kao ostatak broja ${n}.`, { bytes: [row("room", ...used, { t: "?", size: 1, ...ON }, { pad: 15 - n })] }),
        ...TYPES.map(([t, a], i) => frame([ROOM, P(), ...vars(i + 1, good[i] ? ON : BAD)], LINES[i], a === 1 ? `${code("u8")} ima poravnanje 1. Svaki broj je deljiv sa 1, pa bajt sme svuda.`
          : good[i] ? `${code(t)} traži adresu deljivu sa ${a}. Bajt ${n} to jeste, pa bi ovde smeo da počne.` : `${code(t)} traži adresu deljivu sa ${a}, a ${n} podeljeno sa ${a} daje ostatak ${n % a}. Mora da sačeka bajt ${next(a)}.`, { bytes: rows(i + 1, true) })),
        end(good.join(" "), 'format!("{byte} {short} {int} {long}")', `Mesta u prostoru ima dovoljno za svaki od ova četiri tipa. Odlučuje samo adresa na kojoj bi vrednost počela.`, { bytes: rows(4) }),
      ];
    },
  };

  // ---------- poruka ----------
  const le = (n) => [n, 0, 0, 0], KIND = { t: "9", size: 1 };
  const msgRow = (n, o = {}) => row("msg", KIND, ...le(n).map((b) => ({ t: String(b), size: 1, ...o })), { pad: 3 });
  const MSG = (n, o) => v("msg", n == null ? "8 nula" : `9, ${le(n).join(" ")}`, { size: 8, ...o });
  const COPY = "msg.0[1..5].copy_from_slice(&n.to_le_bytes());";
  const makeMsg = (n) => [
    frame([], "[u8; 8]", `Poruka stiže kao bajtovi: prvi kaže vrstu, a sledeća četiri su broj. Treba pročitati broj.`),
    frame([MSG(null, ON)], "let mut msg = Msg([0; 8]);", `Mesto za poruku, na adresi deljivoj sa 8.`, { bytes: [row("msg", { t: "sve nule", size: 8 })] }),
    frame([MSG(n, ON)], ["msg.0[0] = 9;", COPY], `Vrsta je na mestu 0, a broj ${code(n)} na mestima 1 do 4, najniži bajt prvi. Zašto tim redom: <a href="../integer_bytes/index.html#redosled">Numbers in bytes</a>.`, { bytes: [msgRow(n, ON)] }),
  ];

  // ---------- 2. pad ----------
  const STOP = "place nije deljivo sa 4", CR = { error: STOP, crash: "misaligned pointer dereference" };
  const wrong = {
    id: "pogresno", tab: "2. Pogrešna adresa", name: "Čitanje sa pogrešne adrese", file: "wrong_place", number: true, crashes: "misaligned pointer dereference: address must be a multiple of 0x4", title: "Bajtovi su tu, a broj se ne sme pročitati", ...pic(236, 2),
    lead: "Adresa bajta se proglasi za adresu broja i pročita. Bajtovi su ispravni i nalaze se u istoj promenljivoj, a program ipak nije ispravan.",
    pro: "U izdanju za razvoj se greška vidi odmah, i to sa tačnim razlogom", con: "U optimizovanom izdanju provere nema, a ponašanje nije određeno",
    article: [
      ["Šta program ispiše", `<p><code>misaligned pointer dereference: address must be a multiple of 0x4 but is 0x…51</code>. Posle toga se proces prekida, bez razmotavanja, pa ni ${code("catch_unwind")} ne pomaže. Proveru dodaje prevodilac dok su uključene provere za razvoj (<code>debug-assertions</code>).</p>`],
      ["Zašto bi bez provere „radilo“", `<p>Ovaj procesor ume da pročita četiri bajta i sa neparne adrese. ${code("rustc")} 1.91 sa ${code("-O")} i za poravnato i za neporavnato čitanje napravi istu instrukciju, <code>movl (%rdi), %eax</code>. Zato ovakav kod često godinama daje tačan broj. Pravilo, međutim, nije pravilo procesora nego jezika: čitanje kroz neporavnatu adresu je u Rust-u nedefinisano ponašanje na svakom računaru.</p>`],
      ["Na šta prevodilac računa", `<p>Uzmi funkciju koja samo pita da li je pozajmica poravnata:</p>
        <pre><code>pub fn aligned(r: &amp;u32) -&gt; bool {
    (r as *const u32 as usize) % 4 == 0
}</code></pre>
        <p>Isto izdanje je prevede u „vrati ${code("true")}“, bez ikakvog računa. Pravilo je već iskorišćeno. Ko napravi neporavnatu pozajmicu, od te funkcije dobija netačan odgovor, a sledeće izdanje sme na isto pravilo da se osloni i negde drugde.</p>`],
      ["cast ništa ne pomera", `<p><code>start.cast::&lt;u32&gt;()</code> menja samo tip pokazivača. Adresa ostaje ista, i to je bezbedno, jer se ništa ne čita. Neispravna je tek zvezdica.</p>`],
      ["Slučaj koji prođe pa padne", `<p>Da ispred broja stoje četiri bajta umesto jednog, isti kod bi bio ispravan. A da ${code("Msg")} nema ${code("repr(align(8))")}, čas bi prošao, čas pao, zavisno od adrese koju niz dobije. Zato se ovakva greška ume pojaviti tek kad se promeni nešto sasvim drugo.</p>`],
    ],
    frames({ n }) {
      const S = (o) => v("start", "adresa", { to: "run.msg", borrow: true, size: 8, off: 1, ...o }), P = (o) => v("place", "adresa", { to: "run.msg", borrow: true, size: 8, off: 1, ...o });
      const want = (o) => row("broj od bajta 1", { pad: 1 }, { t: "u32", size: 4, ...o });
      return [...makeMsg(n),
        frame([MSG(n), S(ON)], "let start = msg.0[1..].as_ptr();", `Adresa bajta 1. Kao adresa bajta je sasvim ispravna.`, { bytes: [msgRow(n)] }),
        frame([MSG(n), S(), P(ON)], "let place = start.cast::<u32>();", `Ista adresa, samo sada piše da je tamo ${code("u32")}. Prevodilac to dozvoljava: adresa još nije iskorišćena.`, { bytes: [msgRow(n), want()] }),
        frame([MSG(n), S(), P({ ...BAD, bad: true })], "unsafe { *place }", `Zvezdica čita, i tu važi pravilo: za ${code("u32")} adresa mora da bude deljiva sa 4, a ova daje ostatak 1. Program se prekida.`, { ...CR, bytes: [msgRow(n), want(BAD)] }),
        frame([MSG(n, ON), S(), P({ bad: true })], "unsafe { *place }", `Broj ${code(n)} je u poruci sve vreme, ceo i na poznatom mestu. Pogrešan je samo način na koji je zatražen.`, { ...CR, bytes: [msgRow(n, OK), want(BAD)], answer: "pada: pogrešna adresa" }),
      ];
    },
  };

  // ---------- 3. kopija ----------
  const copyOut = {
    id: "kopija", tab: "3. Prepiši bajtove", name: "Prepiši, pa sastavi", file: "copy_out", title: "Ista poruka, dva ispravna načina", ...pic(260, 2),
    lead: "Bajtovi smeju da se čitaju sa svakog mesta. Zato se prvo prepišu kao bajtovi, a broj se napravi od kopije. Drugi način je čitanje koje poravnanje i ne traži.",
    pro: "Prvi način nema unsafe i radi isto na svakom procesoru", con: "Dobija se kopija, a ne pogled na broj u samoj poruci",
    article: [
      ["Da li prepisivanje nešto košta", `<p>Kopija postoji u jeziku, ali ne mora u programu. Funkciju koja od bajtova 1 do 4 sastavi ${code("u32")} ${code("rustc")} 1.91 sa ${code("-O")} prevede u jednu instrukciju, <code>movl 1(%rdi), %eax</code>: pročitaj četiri bajta od mesta 1. Vreme ovde nije mereno.</p>`],
      ["Dva načina na delu", `<ul><li>${code("u32::from_le_bytes(...)")}: bez ${code("unsafe")}, i usput je rečeno kojim su redom bajtovi. Ovo je prvi izbor.</li><li>${code("read_unaligned")}: kad postoji samo goli pokazivač. Mora da se zna da su sva četiri bajta naša i upisana, pa treba ${code("unsafe")}. Red bajtova je onaj koji ima procesor; zato na kraju ide ${code("u32::from_le")}.</li></ul>`],
      ["Kad brojeva ima mnogo", `<p><code>bytes.chunks_exact(4)</code> deli niz na četvorke, i svaka se sastavi isto ovako. Ostatak koji nije deljiv sa 4 je u ${code("remainder()")}, i lako se zaboravi. Test: <code>whole_slices</code>.</p>`],
      ["A pogled na ceo niz odjednom", `<p>${code("align_to::<u32>()")} vrati tri dela: bajtove pre prvog poravnatog mesta, sredinu kao ${code("&[u32]")}, i ostatak. Služi za brže prolaze kroz bajtove, a ne za čitanje poruke: u ovoj poruci bi broj koji počinje na mestu 1 bio presečen na pola.</p>`],
    ],
    frames({ n }) {
      const F = (o) => v("four", le(n).join(" "), { size: 4, ...o }), S = (o) => v("safe", n, { size: 4, ...o }), P = (o) => v("place", "adresa", { to: "run.msg", borrow: true, size: 8, off: 1, ...o }), R = (o) => v("raw", n, { size: 4, ...o });
      const four = (o) => row("four", ...le(n).map((b) => ({ t: String(b), size: 1, ...o }))), num = (name, o) => row(name, { t: `u32: ${n}`, size: 4, ...o });
      return [...makeMsg(n),
        frame([MSG(n), F(ON)], "let four = [msg.0[1], msg.0[2], msg.0[3], msg.0[4]];", `Četiri zasebna čitanja, svako po bajt. Bajt ima poravnanje 1, pa je svako od njih ispravno.`, { bytes: [msgRow(n, ON), four(ON)] }),
        frame([MSG(n), F(), S(ON)], "let safe = u32::from_le_bytes(four);", `Od četiri bajta nastaje broj. ${code("safe")} je nova promenljiva, i prevodilac joj je već dao poravnato mesto.`, { bytes: [msgRow(n), num("safe", OK)] }),
        frame([MSG(n), F(), S(), P(ON)], "let place = msg.0[1..].as_ptr().cast::<u32>();", `Drugi način kreće od iste adrese koja je malopre oborila program.`, { bytes: [msgRow(n), row("broj od bajta 1", { pad: 1 }, { t: "u32", size: 4 })] }),
        frame([MSG(n), F(), S(), P(), R(ON)], "let raw = unsafe { place.read_unaligned() };", `${code("read_unaligned")} obećava manje od zvezdice: ne tvrdi da je adresa poravnata. Vrednost prepiše u ${code("raw")}, na poravnato mesto.`, { bytes: [msgRow(n, ON), num("raw", OK)] }),
        end(`${n} ${n}`, 'format!("{safe} {}", u32::from_le(raw))', `Oba načina daju ${code(n)}. Nijedan ne ostavlja pogled na broj unutar poruke, jer takav pogled ovde ne sme da postoji.`),
      ];
    },
  };

  // ---------- 4. Layout ----------
  const block = {
    id: "layout", tab: "4. Layout", name: "Layout", file: "one_block", title: "Veličina i poravnanje, u jednoj vrednosti", ...pic(226, 2),
    lead: "Kad se memorija traži ručno, alokatoru se uvek kaže oboje: koliko bajtova i kakva adresa. To je <code>Layout</code>. Ovde se računa za blok čija se dužina zna tek dok program radi.",
    pro: "Praznine računa biblioteka, i kaže kad zbir ne staje", con: "Samo je račun; memoriju i dalje neko mora da traži i vrati",
    article: [
      ["Čemu ovakav blok", `<p>Zaglavlje i podaci zajedno, da ne bi bila dva zahteva za memorijom. Za strukturu sa poznatom dužinom to uradi prevodilac. Ovde je dužina ${code("n")}, pa mesto podataka mora da se izračuna. Isto rade ${code("Rc<[T]>")} i ${code("Arc<str>")}: brojači i članovi su im u jednom bloku.</p>`],
      ["Zašto brojevi ne počinju na 1", `<p>${code("extend")} doda praznine koje traži poravnanje drugog dela. Vrati dve stvari: raspored celine i mesto na kome drugi deo počinje. To mesto se ne pogađa, nego se koristi pri upisu. Test ${code("the_computed_block_works")} po ovom računu zaista traži memoriju i puni je.</p>`],
      ["Kraj bloka se ne dopunjava sam", `<p>Obrnut redosled, prvo tri broja pa bajt, daje ${code("extend")} veličine 13. Ako takvi blokovi treba da stoje u nizu, jedan do drugog, dodaj ${code("pad_to_align()")}, pa bude 16. Test: <code>the_end_needs_padding_too</code>.</p>`],
      ["Zašto Vec<u8> ne može da postane Vec<u32>", `<p>Pri oslobađanju alokator mora da dobije isti ${code("Layout")} sa kojim je memorija tražena. ${code("Vec<u8>")} je tražio poravnanje 1, a ${code("Vec<u32>")} bi vraćao sa 4. Zato dokumentacija za ${code("Vec::from_raw_parts")} traži <i>jednako</i> poravnanje: ni strože ni blaže ne valja, čak i kad je adresa slučajno deljiva sa 4.</p>`],
      ["Zašto let ... else", `<p>Zbir veličina može da premaši najveći dozvoljen blok. ${code("Layout::array")} i ${code("extend")} tada vrate grešku umesto premalog broja. Kad bi se veličina množila rukom, optimizovan program bi tiho dobio mali broj i tražio premalo memorije.</p>`],
    ],
    frames({ n }) {
      const K = (o) => v("kind", "size 1, align 1", { size: 16, ...o }), N = (o) => v("nums", `size ${4 * n}, align 4`, { size: 16, ...o }), B = (o) => v("block", `size ${4 + 4 * n}, align 4`, { size: 16, ...o }), T = (o) => v("at", 4, { size: 8, ...o });
      const nums = (o) => Array.from({ length: n }, () => ({ t: "u32", size: 4, ...o })), kind = (o) => ({ t: "9", size: 1, ...o }), full = (gap, o) => row("block", kind(), gap, ...nums(o));
      return [
        frame([], "pub fn run(n: usize) -> String {", `U jedan blok treba da stanu bajt za vrstu i brojevi iza njega. Brojeva je ${code(n)}, i to se zna tek sada.`),
        frame([K(ON)], "let kind = Layout::new::<u8>();", `Opis jednog bajta: veličina 1, poravnanje 1. Memorija se nigde ne traži, ovo su samo dva broja.`, { bytes: [row("kind", kind(ON))] }),
        frame([K(), N(ON)], "let Ok(nums) = Layout::array::<u32>(n) else {", `Opis niza: veličina je ${code(`${n} · 4`)}, a poravnanje je i dalje 4. Niz ima poravnanje svog člana, ma koliko bio dug.`, { bytes: [row("kind", kind()), row("nums", ...nums(ON))] }),
        frame([K(), N(), B(ON), T(ON)], "let Ok((block, at)) = kind.extend(nums) else {", `Iza bajta je slobodno mesto 1, a ${code("u32")} tamo ne sme. ${code("extend")} preskoči tri bajta i javi da brojevi počinju od 4.`, { bytes: [row("block", kind(), { pad: 3 }, ...nums(ON))] }),
        frame([K(), N(), B(ON), T()], "block.align()", `Celina ima strože od dva poravnanja, 4. Inače bi blok mogao da počne na neparnoj adresi, pa ni mesto 4 u njemu ne bi bilo deljivo sa 4.`, { bytes: [row("block", kind(ON), { pad: 3 }, ...nums())] }),
        end(`${4 + 4 * n} 4 4`, "block.size()", `Bajtova: ${code(4 + 4 * n)}, poravnanje ${code(4)}, brojevi od mesta ${code(4)}. Ovo se predaje alokatoru, i isto to mu se vraća pri oslobađanju.`, { bytes: [full({ pad: 3 }, OK)] }),
      ];
    },
  };

  // ---------- 5. repr(align) ----------
  const wider = {
    id: "strozije", tab: "5. repr(align)", name: "Strože poravnanje", file: "wider", title: "Tri bajta podataka, šesnaest bajtova mesta", ...pic(226, 3),
    lead: "Poravnanje svog tipa sme da se pooštri. Cena je veličina: ona uvek mora da bude deljiva poravnanjem, jer članovi niza stoje jedan do drugog.",
    pro: "Svaki član niza sigurno počinje na traženoj adresi", con: "Od 16 bajtova 13 je prazno, i to u svakom članu",
    article: [
      ["Zašto raste i veličina", `<p>Drugi član niza počinje tačno tamo gde se prvi završi. Da je ${code("Wide")} ostao na 3 bajta, drugi bi počeo na mestu 3, a ono nije deljivo sa 16. Između članova niza praznina ne postoji, pa mora da bude <i>unutar</i> člana. Sa 17 bajtova podataka veličina bi skočila na 32. Test: <code>every_element_is_aligned</code>.</p>`],
      ["Šta se dobija sa 16", `<p>Neke instrukcije koje obrađuju 16 bajtova odjednom traže baš takvu adresu. Tipovi iz ${code("std::arch")}, na primer ${code("__m128i")}, već imaju to poravnanje, pa ga retko treba pisati rukom.</p>`],
      ["Šta se dobija sa 64", `<p>Toliko je dugačka keš linija na ovom računaru. Vrednost poravnata na 64 je na početku linije i nijedna druga ne može da upadne u nju, a to je važno kad dve niti pišu u susedna mesta. O tome je <a href="../false_sharing/index.html">False sharing</a>, a o samim linijama <a href="../cache_lines/index.html">Cache lines</a>.</p>`],
      ["Naniže ne ide", `<p>${code("repr(align(1))")} na strukturi sa ${code("u64")} je dozvoljeno, ali ništa ne menja: uzima se strože od dva. Blaže poravnanje daje samo ${code("repr(packed)")}, a tada se polja ne smeju pozajmiti: <a href="../packed_transparent/index.html">repr(packed) and repr(transparent)</a>.</p>`],
      ["Može i bez novog tipa", `<p>Ako se memorija traži ručno, ${code("Layout::from_size_align(24, 16)")} traži 24 bajta na adresi deljivoj sa 16. Tada nijedan tip ne mora da poraste.</p>`],
    ],
    frames({ n }) {
      const P = (o) => v("plain", `ptr, len ${n}, cap ${n}`, { to: "p", size: 24, ...o }), W = (o) => v("wide", `ptr, len ${n}, cap ${n}`, { to: "w", size: 24, ...o }), S = (o) => v("small", 3 * n, { size: 8, ...o }), L = (o) => v("large", 16 * n, { size: 8, ...o });
      const pb = (o) => ({ id: "p", title: `${n} × 3 bajta`, cells: Array(n).fill("3"), ...o }), wb = (o) => ({ id: "w", title: `${n} × 16 bajtova`, cells: Array(n).fill("16"), ...o });
      const rgb = (o) => ({ t: "7 7 7", size: 3, ...o }), plain = (o) => row("plain", ...Array.from({ length: n }, () => rgb(o))), wide = (o) => Array.from({ length: Math.min(n, 2) }, (_, i) => row(`wide[${i}]`, rgb(o), { pad: 13 }));
      return [
        frame([], "pub fn run(n: usize) -> String {", `Boja ima tri bajta. Isti niz, od ${code(n)}, pravi se dva puta: običan i sa strožim poravnanjem.`),
        frame([P(ON)], "let plain = vec![[7_u8; 3]; n];", `Obične boje stoje jedna do druge, bez praznina. Poravnanje im je 1, kao i bajtu.`, { heap: [pb()], count: [1, 0], bytes: [plain(ON)] }),
        frame([P(), W(ON)], "let wide = vec![Wide([7; 3]); n];", n === 1 ? `I jedna jedina ${code("Wide")} zauzima 16 bajtova: tri su boja, a trinaest je prazno.` : `Ovde svaka mora da počne na adresi deljivoj sa 16. Zato je i veličina 16: tri bajta boje i trinaest praznih, pa sledeća.${n > 2 ? " Ispod slike su samo prve dve." : ""}`, { heap: [pb(), wb()], count: [2, 0], bytes: [plain(), ...wide(ON)] }),
        frame([P(), W(), S(ON)], "let small = size_of_val(&plain[..]);", `Običan niz: ${code(`${n} · 3 = ${3 * n}`)}.`, { heap: [pb(), wb()], count: [2, 0], bytes: [plain(OK), ...wide()] }),
        frame([P(), W(), S(), L(ON)], "let large = size_of_val(&wide[..]);", `Poravnat niz: ${code(`${n} · 16 = ${16 * n}`)}. Isti podaci, a mesta više od pet puta.`, { heap: [pb(), wb()], count: [2, 0], bytes: [plain(), ...wide(OK)] }),
        end(`${3 * n} ${16 * n}`, 'format!("{small} {large}")', `Pooštri samo kad neko to zaista traži: instrukcija, uređaj ili dve niti koje pišu uporedo.`, { heap: [pb(FREED), wb(FREED)], count: [2, 2] }),
      ];
    },
  };

  // ---------- 6. E0589 ----------
  const ERR = "E0589: 12 nije stepen dvojke";
  const twelve = {
    id: "greska", tab: "6. E0589", name: "Poravnanje 12", file: "twelve", fails: "E0589", title: "Veličina sme da bude 12, poravnanje ne", ...pic(170, 2),
    lead: "Boja od tri <code>f32</code> ima 12 bajtova. Deluje prirodno da i poravnanje bude 12, ali prevodilac prima samo 1, 2, 4, 8, 16 i tako dalje.",
    pro: "Pogrešan broj se otkrije pre ijednog pokretanja", con: "Za tip od 12 bajtova bira se između 4, bez praznina, i 16, sa četiri prazna bajta",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0589]: invalid \`repr(align)\` attribute: not a power of two</code>.</p>`],
      ["Zašto baš stepen dvojke", `<p>Poravnanja tada uvek stoje jedno u drugom: adresa deljiva sa 16 deljiva je i sa 8, 4 i 2. Zato struktura uzme najstrože poravnanje svojih polja, i svako polje je zadovoljno. Uz poravnanja 12 i 8 to ne bi važilo: 12 nije deljivo sa 8.</p>`],
      ["I račun postaje prost", `<p>Ostatak pri deljenju stepenom dvojke su najniži bitovi adrese. Za 16 je to ${code("adresa & 15")}, pa ne treba ni deljenje. Za 12 takve prečice nema.</p>`],
      ["Kako se popravlja", `<ul><li>Bez atributa: ${code("[f32; 3]")} već ima poravnanje 4, i niz boja nema praznina. To je skoro uvek dovoljno.</li><li>${code("align(16)")}: svaka boja dobije još 4 prazna bajta, ukupno 16. Vredi kad drugi kraj, na primer instrukcija ili uređaj, traži baš takav raspored.</li></ul>`],
      ["Isto pravilo važi i dok program radi", `<p>${code("Layout::from_size_align(24, 12)")} vraća grešku. Test: <code>layout_refuses_twelve</code>.</p>`],
    ],
    frames({ n }) {
      const L = "#[repr(align(12))]", MAKE = "let all = vec![Color([1.0; 3]); n];", color = (o) => ["r", "g", "b"].map((t) => ({ t, size: 4, ...o })), one = (o) => row("prva boja", ...color(o)), two = (o) => row("druga boja", { pad: 12 }, ...color(o));
      const nope = (o) => v("all", "nema vrednosti", { size: 24, ...o });
      return [
        frame([], "pub fn run(n: usize) -> usize {", `Funkcija treba da napravi niz boja i kaže koliko bajtova zauzima. Boja u nizu: ${code(n)}.`),
        frame([], "pub struct Color(pub [f32; 3]);", `Tri broja po četiri bajta, ukupno 12. Bez ikakvog atributa poravnanje je 4.`, { bytes: [one(ON)] }),
        frame([], L, `Zamisao: neka svaka boja počne na adresi deljivoj sa 12. Druga bi počela na mestu 12, odmah iza prve, bez praznine.`, { bytes: [one(), two(ON)] }),
        frame([nope(BAD)], L, `Prevodilac staje već kod atributa. Dvanaest nije stepen dvojke, a poravnanje mora da bude.`, { error: ERR, bytes: [one(BAD), two(BAD)] }),
        frame([nope(BAD)], MAKE, `Red koji pravi niz nije kriv. Kad se atribut obriše, boje stoje isto ovako, jedna do druge, i zauzimaju ${code(12 * n)} bajtova.`, { error: ERR, bytes: [one(OK), two(OK)], answer: "ne prevodi se: E0589" }),
      ];
    },
  };

  LC.start({
    title: "Alignment", group: "Layout", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Zašto u64 ne sme da počne na bilo kojoj adresi: provera adrese, čitanje broja usred bajtova, Layout, i šta repr(align) košta.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Četiri", values: { n: "4" } }, { label: "Dva", values: { n: "2" } }],
      parse({ n }) {
        if (!/^\s*[1-5]\s*$/.test(n)) throw new Error("Broj od 1 do 5. U prvom programu je to broj zauzetih bajtova, u drugom i trećem broj u poruci, a dalje dužina niza.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 5) }),
      // Ispisi pravih programa, za svaki dozvoljen ulaz (test `answers_on_the_page`).
      valid: ({ n }, answer, { id }) => answer === {
        gde_sme: ["true false false false", "true true false false", "true false false false", "true true true false", "true false false false"][n - 1],
        pogresno: "pada: pogrešna adresa", kopija: `${n} ${n}`, layout: `${4 + 4 * n} 4 4`, strozije: `${3 * n} ${16 * n}`, greska: "ne prevodi se: E0589",
      }[id],
    },
    scenes: [mayStart, wrong, copyOut, block, wider, twelve],
    compare: {
      tab: "Pravila", verdictTitle: "Adresa deljiva poravnanjem, uvek",
      verdict: () => `<table><thead><tr><th>treba</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>broj iz niza bajtova</td><td><code>u32::from_le_bytes</code></td></tr>
        <tr><td>broj sa golog pokazivača</td><td><code>read_unaligned</code></td></tr>
        <tr><td>provera adrese</td><td><code>is_aligned()</code></td></tr>
        <tr><td>ručno tražena memorija</td><td><code>Layout::new</code>, <code>array</code>, <code>extend</code></td></tr>
        <tr><td>strože poravnanje svog tipa</td><td><code>#[repr(align(N))]</code>, N je stepen dvojke</td></tr></tbody></table>
        <ul><li><b>Bezbedan Rust</b> o poravnanju brine sam. Greška može da nastane samo uz <code>unsafe</code>.</li>
        <li><b>Zvezdica i <code>&amp;</code></b> tvrde da je adresa poravnata. To što procesor ume i drugačije ne menja pravilo.</li>
        <li><b>Veličina je deljiva poravnanjem.</b> Zato strože poravnanje povećava i niz.</li></ul>`,
      article: [
        ["Kada o ovome uopšte razmišljati", `<p>Kad se čita binarni fajl ili poruka sa mreže, kad se memorija deli sa bibliotekom u jeziku C, i kad se piše sopstvena struktura nad golom memorijom. U ostalom kodu poravnanje se vidi samo kao poneki prazan bajt.</p>`],
        ["Kako da se greška nađe", `<p>Testovi u izdanju za razvoj imaju proveru iz drugog programa. Ona hvata čitanja i upise do kojih test zaista stigne; optimizovano izdanje je podrazumevano nema.</p>`],
        ["Povezane stranice", `<ul><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: praznine između polja koje iz ovoga slede.</li><li><a href="../integer_bytes/index.html"><b>Numbers in bytes</b></a>: kojim redom stoje bajtovi jednog broja.</li><li><a href="../union_transmute/index.html"><b>Unions and transmute</b></a>: isti bajtovi pod drugim tipom.</li><li><a href="../bump_allocation/index.html#praznine"><b>Bump allocation</b></a>: preskakanje do poravnatog mesta pri izdavanju memorije.</li><li><a href="../raw_pointers/index.html"><b>Raw pointers</b></a>: šta još zvezdica tvrdi o adresi.</li><li><a href="../../rust_patterns/safe_unsafe/index.html"><b>Safe wrapper around unsafe</b></a>: gde stoji dokaz da je adresa ispravna.</li><li><a href="../collect_in_place/index.html"><b>Collect in place</b></a>: isti broj bajtova, a zbog poravnanja nov blok.</li></ul>`],
        ["Dokumentacija", `<p>${doc("reference/type-layout.html", "Type layout")} i ${doc("reference/behavior-considered-undefined.html", "Behavior considered undefined")} u Rust Reference, ${doc("std/alloc/struct.Layout.html", "Layout")}, ${doc("std/ptr/fn.read_unaligned.html", "read_unaligned")}, ${doc("std/primitive.slice.html#method.align_to", "align_to")}, ${doc("std/vec/struct.Vec.html#method.from_raw_parts", "Vec::from_raw_parts")} i ${doc("error_codes/E0589.html", "E0589")}.</p>`],
      ],
    },
  });
})();
