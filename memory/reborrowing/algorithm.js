// Reborrowing: stanja memorije red po red, i ispod njih ko u kom redu sme da piše (LC.lifeline iz shared/lc.js).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, DIM = { state: "dim" };
  const START = "pub fn run(text: &str) -> String {", MADE = "let mut s = String::with_capacity(text.len() + 2);", FILL = "s.push_str(text);", BORROW = "let r = &mut s;", ASK = "r.push('?');";
  const s = (t, cap, o = {}) => v("s", `ptr, len ${t.length}, cap ${cap}`, { to: "h", ...o });
  const block = (t, cap, o = {}) => ({ id: "h", title: "slova", cells: [...t], cap, ...o });
  // Svaka pozajmica od s vodi do s, i ona napravljena kroz r.
  const ref = (name, o = {}) => v(name, "adresa", { borrow: true, to: "run.s", ...o });
  const back = (t, cap) => [{ name: "pozivalac", vars: [v("rezultat", `ptr, len ${t.length}, cap ${cap}`, { to: "h", state: "found" })] }];
  // Red bez `of`, a sa `parts`: šta to ime sme u kom redu programa. Prazno je dok ga nema, ili kad je pravo predato.
  const W = "piše", R = "čita", Z = "spava", _ = null;
  const TITLE = "ko sme da dira vrednost", LEGEND = "zeleno: sme, sivo: spava, prazno: nema pravo", RED = "zeleno: sme, sivo: spava, crveno: hoće, a ne sme";
  const scene = (o, mem, life, steps) => {
    const rows = life.rows.map(([name, ...parts]) => ({ name, parts })), full = { title: TITLE, legend: LEGEND, ...life, rows };
    return {
      ...o, height: mem + LC.lifeline.height(rows.length),
      frames: (input) => steps(input).map(({ at, ...f }) => ({ ...f, life: { ...full, at } })),
      draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
    };
  };
  const begin = (say) => ({ at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  /** Prva dva koraka su ista svuda gde se u s dopisuju dva znaka. */
  const made = (t, cap) => [
    { at: 0, stack: [run(s("", cap, ON))], heap: [block("", cap)], count: [1, 0], hl: [MADE], say: `Traži se mesto za ${code(cap)} bajtova: tekst i još dva znaka. Zato se slova posle neće seliti, pa na slici gledamo samo pozajmice.` },
    { at: 0, stack: [run(s(t, cap, ON))], heap: [block(t, cap)], count: [1, 0], hl: [FILL], say: `Tekst je upisan. Za sada u ${code("s")} sme da piše samo ${code("s")}.` },
  ];

  const passed = scene({
    id: "poziv", tab: "1. f(r)", name: "Poziv sa &mut", file: "passed", title: "Zašto r i posle poziva važi",
    lead: "<code>&amp;mut</code> nije <code>Copy</code>, pa bi posle <code>mark(r)</code> promenljiva <code>r</code> trebalo da bude potrošena. Nije, jer funkcija i ne dobija <code>r</code>, nego kraću pozajmicu napravljenu kroz njega.",
    pro: "Ista pozajmica prolazi kroz koliko god poziva, i ništa se ne piše", con: "Pravilo se ne vidi u kodu, pa iznenadi kad ne važi",
    article: [
      ["Pitanje", `<p>Vrednost koja nije <code>Copy</code> se pri predaji premešta, i staro ime više ne važi. <code>&amp;mut String</code> nije <code>Copy</code>: da jeste, od jednog prava pisanja bi nastala dva. Ipak se <code>mark(r); r.push('?');</code> prevodi.</p>`],
      ["Odgovor", `<p>Kad parametar ima napisan tip <code>&amp;mut String</code>, prevodilac umesto <code>r</code> preda <code>&amp;mut *r</code>. <code>*r</code> je vrednost do koje <code>r</code> vodi, a <code>&amp;mut</code> ispred nje pravi <b>novu</b> pozajmicu iste vrednosti. To se zove <b>reborrow</b>, pozajmica pozajmljenog.</p>`],
      ["Zašto je to bezbedno", `<p>Dok kraća pozajmica traje, <code>r</code> spava: ne sme ni da piše ni da čita. Kad se kraća poslednji put upotrebi, pravo se vraća. U svakom redu piše najviše jedan, što se i vidi ispod slike: u koloni nikad nema dva puta „piše“.</p>`],
      ["Kuda vodi words", `<p>Pravo do <code>s</code>, a ne do <code>r</code>. Kraća pozajmica nosi istu adresu, pa se kroz deset poziva ne skuplja deset skokova. Test <code>a_reborrow_has_the_same_address</code> to proverava.</p>`],
      ["I r.push('?') je isto to", `<p>Metoda <code>push</code> prima <code>&amp;mut self</code>. Poziv preko <code>r</code> i njoj da kraću pozajmicu. Kad toga ne bi bilo, kroz <code>&amp;mut</code> bi mogla da se pozove samo jedna metoda, jedanput.</p>`],
    ],
  }, 300, { cols: ["let mut s", "let r", "mark(r)", "r.push('?')", "s"], rows: [["s", W, Z, Z, Z, "odlazi"], ["r", _, W, Z, W, _], ["words", _, _, W, _, _]] }, ({ text: t }) => {
    const cap = t.length + 2, one = `${t}!`, two = `${t}!?`, words = { name: "mark", vars: [ref("words", ON)] };
    return [begin(`Prazan okvir. Ispod slike je tabela prava: za svako ime, šta sme u kom redu. Puni se kako program ide.`), ...made(t, cap),
      { at: 1, stack: [run(s(t, cap, DIM), ref("r", ON))], heap: [block(t, cap)], count: [1, 0], hl: [BORROW], say: `Pravo pisanja prelazi na ${code("r")}. ${code("s")} je i dalje vlasnik, ali <b>spava</b>: dok ${code("r")} još treba, ne sme ništa.` },
      { at: 2, stack: [run(s(t, cap, DIM), ref("r", DIM)), words], heap: [block(t, cap)], count: [1, 0], hl: ["mark(r);"], say: `Nova pozajmica, ${code("words")}. Strelica vodi do ${code("s")}, isto kao ona od ${code("r")}. Sada spava i ${code("r")}, ali <b>nije premešten</b>: na slici je i dalje tu, sa svojom adresom.` },
      { at: 2, stack: [run(s(one, cap, DIM), ref("r", DIM)), words], heap: [block(one, cap, { on: { [t.length]: "active" } })], count: [1, 0], hl: ["words.push('!');"], say: `Piše jedini koji je budan. Menjaju se slova i dužina u ${code("s")}.` },
      { at: 3, stack: [run(s(one, cap, DIM), ref("r", ON))], heap: [block(one, cap)], count: [1, 0], hl: ["mark(r);"], say: `Okvir ${code("mark")} je nestao, i kraća pozajmica sa njim. ${code("r")} se budi. Da je bio premešten, ovde bi ostalo prazno mesto.` },
      { at: 3, stack: [run(s(two, cap, DIM), ref("r", ON))], heap: [block(two, cap, { on: { [t.length + 1]: "active" } })], count: [1, 0], hl: [ASK], say: `${code("r")} piše kao da poziva nije ni bilo. Ovo mu je poslednja upotreba.` },
      { at: 4, stack: back(two, cap), heap: [block(two, cap)], count: [1, 0], answer: two, hl: [START], say: `Budi se i ${code("s")}, i odmah odlazi pozivaocu. Pozajmice su se završile obrnuto od reda nastajanja: ${code("words")}, ${code("r")}, pa vlasnik.` },
    ];
  });

  const SHORT = "let short = &mut *r;", LOOK = "let look = &*r;", LEN = "let n = look.len();", END = 'format!("{s} {n}")';
  const shorter = scene({
    id: "rukom", tab: "2. &mut *r", name: "Kraća pozajmica rukom", file: "shorter", title: "Ono što poziv uradi sam, bez poziva",
    lead: "Kraća pozajmica može da se napiše i u istoj funkciji. Traje do poslednje upotrebe, i ne mora da daje isto pravo: kroz <code>&amp;mut</code> može da nastane i pogled koji samo čita.",
    pro: "Vidi se tačno od kog do kog reda ko ima pravo", con: "Retko je potrebno; najčešće to uradi sam prevodilac",
    article: [
      ["Kako se čita &mut *r", `<p>Zdesna: <code>*r</code> je mesto do kog <code>r</code> vodi, dakle <code>s</code>. <code>&amp;mut</code> pravi novu pozajmicu tog mesta. Zvezdica ovde ništa ne iznosi i ne kopira; samo kaže o kom mestu je reč.</p>`],
      ["Dokle traje", `<p>Do poslednje upotrebe, a ne do kraja bloka. <code>short</code> se posle <code>push('!')</code> više ne pominje, pa <code>r</code> u sledećem redu sme da piše, iako je promenljiva <code>short</code> i dalje u okviru.</p>`],
      ["&*r: slabije pravo", `<p>Iz prava pisanja može da se napravi pravo čitanja. Dok <code>look</code> traje, čitati smeju i <code>look</code> i <code>r</code>, a ne piše niko. Obrnuto ne može: <code>&amp;mut *look</code> daje E0596, jer se kroz pogled ne dobija više prava nego što on ima.</p>`],
      ["Zašto s i tada spava", `<p><code>look</code> je nastao kroz <code>r</code>, a <code>r</code> je uzeo <code>s</code> isključivo za sebe. Dok traje bilo šta napravljeno kroz <code>r</code>, traje i ta pozajmica, pa čak i <code>s.len()</code> daje E0502. Oba slučaja su među testovima u <code>lib.rs</code>.</p>`],
      ["let r2 = r nije isto", `<p>Bez napisanog tipa <code>let r2 = r;</code> <b>premešta</b> pozajmicu, i <code>r</code> posle ne važi (E0382). <code>let r2: &amp;mut String = r;</code> i <code>let r2 = &amp;mut *r;</code> prave kraću. Razlika je samo u tome da li prevodilac unapred zna da treba <code>&amp;mut</code>.</p>`],
    ],
  }, 300, { cols: ["let mut s", "let r", "short", "r.push('?')", "look", "format!"], rows: [["s", W, Z, Z, Z, Z, R], ["r", _, W, Z, W, R, _], ["short", _, _, W, _, _, _], ["look", _, _, _, _, R, _]] }, ({ text: t }) => {
    const cap = t.length + 2, one = `${t}!`, two = `${t}!?`, n = two.length, over = v("short", "", { moved: "više ne treba" });
    return [begin("Isti tekst i ista dva znaka, ali bez pomoćne funkcije."), ...made(t, cap),
      { at: 1, stack: [run(s(t, cap, DIM), ref("r", ON))], heap: [block(t, cap)], count: [1, 0], hl: [BORROW], say: `${code("r")} uzima pravo pisanja, ${code("s")} spava.` },
      { at: 2, stack: [run(s(t, cap, DIM), ref("r", DIM), ref("short", ON))], heap: [block(t, cap)], count: [1, 0], hl: [SHORT], say: `Kraća pozajmica, napravljena kroz ${code("r")}. Dve iste adrese stoje jedna ispod druge, ali je budna samo donja.` },
      { at: 2, stack: [run(s(one, cap, DIM), ref("r", DIM), ref("short", ON))], heap: [block(one, cap, { on: { [t.length]: "active" } })], count: [1, 0], hl: ["short.push('!');"], say: `${code("short")} upisuje znak. Posle ovog reda se više ne pominje, i tu joj je kraj.` },
      { at: 3, stack: [run(s(two, cap, DIM), ref("r", ON), over)], heap: [block(two, cap, { on: { [t.length + 1]: "active" } })], count: [1, 0], hl: [ASK], say: `${code("r")} je opet budan i piše. Blok se nije završio; dovoljno je što ${code("short")} više nikom ne treba.` },
      { at: 4, stack: [run(s(two, cap, DIM), ref("r"), over, ref("look", ON))], heap: [block(two, cap)], count: [1, 0], hl: [LOOK], say: `Kroz ${code("r")} sada nastaje pogled za čitanje. ${code("r")} ne spava sasvim: i on sme da čita, ali ne i da piše.` },
      { at: 4, stack: [run(s(two, cap, DIM), ref("r"), over, ref("look"), v("n", n, ON))], heap: [block(two, cap)], count: [1, 0], hl: [LEN], say: `Pročitana je dužina, ${code(n)}. Broj je prepisan, pa više ne zavisi ni od jedne pozajmice.` },
      { at: 5, stack: [run(s(two, cap, ON), v("r", "", { moved: "više ne treba" }), over, v("look", "", { moved: "više ne treba" }), v("n", n, ON))], heap: [block(two, cap)], count: [1, 0], hl: [END], say: `Sve pozajmice su gotove, pa ${code("s")} sme da se čita pod svojim imenom.` },
      { at: 5, stack: [], heap: [block(two, cap, { freed: true })], count: [1, 1], answer: `${two} ${n}`, hl: [END], say: `Oslobađa samo vlasnik. Od četiri imena koja su vodila do ovih slova, vlasnik je bio jedan.` },
    ];
  });

  const FROM = "Iva";
  const fields = scene({
    id: "polja", tab: "3. Polja", name: "Pozajmica polja kroz &mut", file: "fields", title: "Jedno pravo podeljeno na dva dela",
    lead: "Kroz <code>m: &amp;mut Message</code> može da se pozajmi samo jedno polje, ili dva različita odjednom. Dok delovi traju, <code>m</code> kao celina čeka.",
    pro: "Dva polja se menjaju u isto vreme, a imaju jednu pozajmicu iznad sebe", con: "Važi samo dok se polja vide po imenu, u istoj funkciji",
    article: [
      ["Zašto dva puta „piše“ ovde ne smeta", `<p><code>from</code> i <code>body</code> vode na dva različita mesta. Prevodilac prati <b>mesto</b>, a ne samo promenljivu: <code>&amp;mut m.from</code> uspava <code>m.from</code>, a <code>m.body</code> je i dalje slobodno. Dva puta isto polje bi dalo E0499.</p>`],
      ["Šta sme m u međuvremenu", `<p>Ono što nije pozajmljeno. Između prvog i drugog reda sa <code>&amp;mut</code> sme <code>m.body</code>. Kad su oba polja data, ne sme ništa, a pogotovo ne cela struktura, na primer <code>show(m)</code>.</p>`],
      ["Strelica od m", `<p>Na slici vodi do prvog polja, jer je struktura nacrtana kao više redova. U programu je to adresa cele strukture. Red polja u memoriji prevodilac bira sam; vidi <a href="../struct_layout/index.html">Struct layout and padding</a>.</p>`],
      ["Kad ovo ne radi", `<p>Kroz metodu, <code>m.body_mut()</code>, potpis kaže samo „pozajmljeno je nešto iz <code>m</code>“, pa se uspava ceo <code>m</code>. Ne radi ni za dva elementa niza, jer se indeks računa u toku rada. Šta se tada radi piše na stranici <a href="../../rust_patterns/split_borrows/index.html">Split borrows</a>.</p>`],
    ],
  }, 340, { cols: ["let msg", "let m", "let from", "let body", "body.make", "from.make", "m.from", "format!"], rows: [["msg", W, Z, Z, Z, Z, Z, Z, R], ["m", _, W, "samo body", Z, Z, "samo body", W, _], ["from", _, _, W, W, W, W, _, _], ["body", _, _, _, W, W, _, _, _]] }, ({ text: t }) => {
    const big = t.toUpperCase(), BIG = FROM.toUpperCase(), n = t.length;
    const f = (len = 3, o = {}) => v("msg.from", `ptr, len ${len}, cap 3`, { to: "f", ...o }), b = (o = {}) => v("msg.body", `ptr, len ${n}, cap ${n}`, { to: "b", ...o });
    const heap = (x, y, fo = {}, bo = {}) => [{ id: "f", title: "slova od from", cells: [...x], cap: 3, ...fo }, { id: "b", title: "slova od body", cells: [...y], ...bo }];
    const m = (o) => v("m", "adresa", { borrow: true, to: "run.msg.from", ...o }), part = (name, o) => v(name, "adresa", { borrow: true, to: `run.msg.${name}`, ...o }), done = (name) => v(name, "", { moved: "više ne treba" });
    const all = (k) => Object.fromEntries(Array.from({ length: k }, (_x, i) => [i, "active"]));
    return [begin("Ovog puta je pozajmljena struktura sa dva teksta."),
      { at: 0, stack: [run(f(3, ON), b(ON))], heap: heap(FROM, t), count: [2, 0], hl: ["let mut msg = Message {"], say: `${code("msg")} su dva polja na stack-u, svako sa svojim slovima na heap-u.` },
      { at: 1, stack: [run(f(3, DIM), b(DIM), m(ON))], heap: heap(FROM, t), count: [2, 0], hl: ["let m = &mut msg;"], say: `${code("m")} dobija pravo nad celom strukturom. ${code("msg")} spava, sa oba polja.` },
      { at: 2, stack: [run(f(3, DIM), b(DIM), m(), part("from", ON))], heap: heap(FROM, t), count: [2, 0], hl: ["let from = &mut m.from;"], say: `Kraća pozajmica, ali samo jednog polja. ${code("m")} je zadržao ostatak: preko njega se i dalje dolazi do ${code("m.body")}.` },
      { at: 3, stack: [run(f(3, DIM), b(DIM), m(DIM), part("from"), part("body", ON))], heap: heap(FROM, t), count: [2, 0], hl: ["let body = &mut m.body;"], say: `Dat je i drugi deo. Budna su dva imena odjednom, ali im strelice vode na <b>različita</b> mesta, pa jedno drugom ne mogu da pokvare podatak.` },
      { at: 4, stack: [run(f(3, DIM), b(DIM), m(DIM), part("from"), part("body", ON))], heap: heap(FROM, big, {}, { on: all(n) }), count: [2, 0], hl: ["body.make_ascii_uppercase();"], say: `Slova poruke postaju velika, na svom mestu. ${code("from")} za to vreme i dalje važi.` },
      { at: 5, stack: [run(f(3, DIM), b(DIM), m(), part("from", ON), done("body"))], heap: heap(BIG, big, { on: all(3) }), count: [2, 0], hl: ["from.make_ascii_uppercase();"], say: `Zatim drugo polje. Red upotrebe ne mora da prati red pravljenja, jer delovi ne zavise jedan od drugog.` },
      { at: 6, stack: [run(f(1, DIM), b(DIM), m(ON), done("from"), done("body"))], heap: heap("I", big), count: [2, 0], hl: ["m.from.truncate(1);"], say: `Oba dela su gotova, pa je ${code("m")} opet ceo. Skraćuje ime na jedno slovo: menja se samo dužina, a mesto ostaje.` },
      { at: 7, stack: [run(f(1, ON), b(ON), v("m", "", { moved: "više ne treba" }), done("from"), done("body"))], heap: heap("I", big), count: [2, 0], hl: ['format!("{}: {}", msg.from, msg.body)'], say: `Na kraju se budi i ${code("msg")}, i čita se pod svojim imenom.` },
      { at: 7, stack: [], heap: heap("I", big, { freed: true }, { freed: true }), count: [2, 2], answer: `I: ${big}`, hl: ['format!("{}: {}", msg.from, msg.body)'], say: `Dva bloka, dva vlasnika, dva oslobađanja. Pozajmice u tom računu ne učestvuju.` },
    ];
  });

  const OUT = "fn mark(mut out: impl Write) {", PUT = "let _ = out.write_char('!');";
  const out = (o = ON) => ({ name: "mark", vars: [ref("out", o)] });
  const E382 = "E0382: r je premešten u poziv mark(r), a posle se koristi";
  const generic = scene({
    id: "opsti", tab: "4. E0382", name: "Opšti parametar", file: "generic", fails: "E0382", title: "Ovde se r zaista premešta",
    lead: "Isti program kao prvi. Promenjen je samo potpis funkcije: umesto <code>&amp;mut String</code> piše <code>impl Write</code>, i <code>r</code> posle poziva više ne važi.",
    pro: "Prevodilac i sam predloži popravku", con: "Greška je kod pozivaoca, a uzrok je u potpisu funkcije",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0382]: borrow of moved value: \`r\`</code>, i uz to: <code>move occurs because \`r\` has type \`&amp;mut String\`, which does not implement the \`Copy\` trait</code>. Predlog je tačan: <code>consider creating a fresh reborrow of \`r\` here</code>, <code>mark(&amp;mut *r)</code>.</p>`],
      ["Zašto nije napravio kraću sam", `<p>Kraća pozajmica nastaje samo tamo gde se <b>unapred zna</b> da treba <code>&amp;mut</code>. <code>impl Write</code> je isto što i <code>&lt;T: Write&gt;</code>: prima bilo šta. Prevodilac pogleda <code>r</code>, zaključi <code>T = &amp;mut String</code> i preda vrednost kao svaku drugu, premeštanjem.</p>`],
      ["Zašto funkcija uopšte prima &mut String", `<p><code>Write</code> važi i za <code>&amp;mut W</code>, kad važi za <code>W</code>. Zato funkcije koje pišu često primaju <code>impl Write</code> po vrednosti: može da im se preda i sam <code>String</code> i pozajmica. Isto je sa <code>Read</code> i <code>Iterator</code>, pa se tamo ova greška najčešće i sreće.</p>`],
      ["Još tri mesta sa istom greškom", `<ul><li><code>let r2 = r;</code>, bez napisanog tipa.</li><li><code>Some(r)</code>: i <code>Some</code> prima bilo šta.</li><li><code>for x in r</code>: petlja preuzima <code>r</code>. Zato se piše <code>r.iter_mut()</code> ili <code>&amp;mut *r</code>.</li></ul><p>Sva tri su u <code>lib.rs</code>, kao programi koji ne smeju da se prevedu.</p>`],
      ["Kako se popravlja", `<p>Kod poziva: <code>mark(&amp;mut *r)</code>, što je sledeći program. U potpisu, ako je funkcija tvoja: <code>fn mark&lt;W: Write&gt;(out: &amp;mut W)</code>. Tada se <code>&amp;mut</code> vidi, a opšte je samo ono iza njega; test <code>a_generic_behind_mut_reborrows</code>.</p>`],
    ],
  }, 340, { cols: ["let mut s", "let r", "mark(r)", "r.push('?')"], rows: [["s", W, Z, Z, W], ["r", _, W, _, _], ["out", _, _, W, _]] }, ({ text: t }) => {
    const cap = t.length + 2, one = `${t}!`, gone = (o) => v("r", "", { moved: true, ...o });
    return [begin("Početak je isti kao u prvom programu."), ...made(t, cap),
      { at: 1, stack: [run(s(t, cap, DIM), ref("r", ON))], heap: [block(t, cap)], count: [1, 0], hl: [BORROW], say: `${code("r")} uzima pravo pisanja.` },
      { at: 2, stack: [run(s(t, cap, DIM), gone()), out()], heap: [block(t, cap)], count: [1, 0], hl: ["mark(r);", OUT], say: `Uporedi sa prvim programom: tamo je ${code("r")} spavao, a ovde ga <b>nema</b>. Sama pozajmica je prešla u ${code("out")}, i u tabeli je njegov red prazan.` },
      { at: 2, stack: [run(s(one, cap, DIM), gone()), out()], heap: [block(one, cap, { on: { [t.length]: "active" } })], count: [1, 0], hl: [PUT], say: `Funkcija radi isto što i pre. Razlika je samo u tome ko posle ovoga ima pravo.` },
      { at: 3, stack: [run(s(one, cap), gone(BAD))], heap: [block(one, cap)], count: [1, 0], error: E382, hl: [ASK], say: `${code("out")} je nestao, a pravo sa njim. Nema ko da ga vrati u ${code("r")}, pa prevodilac ovde staje.` },
      { at: 3, stack: [run(s(one, cap, ON), gone(BAD))], heap: [block(one, cap)], count: [1, 0], error: E382, answer: "ne prevodi se: E0382", hl: [ASK], say: `Slobodan je vlasnik. Da na ovom mestu piše ${code("s.push('?')")}, program bi se preveo, jer niko više ne drži pozajmicu od ${code("s")}.` },
    ];
  });

  const byHand = scene({
    id: "popravka", tab: "5. mark(&mut *r)", name: "Kraća pozajmica za opšti parametar", file: "by_hand", title: "Odlazi kraća, a r ostaje",
    lead: "Isti potpis, <code>impl Write</code>. U prvom pozivu je kraća pozajmica napisana rukom, a u drugom se predaje sam <code>r</code>, jer posle više ne treba.",
    pro: "Radi za svaku funkciju, i kad je potpis tuđ", con: "Mora da se piše kod svakog poziva osim poslednjeg",
    article: [
      ["Šta se sada premešta", `<p>I dalje se premešta ono što je predato, ali je to privremena pozajmica bez imena. Kad funkcija završi, ona nestane, i <code>r</code> se budi.</p>`],
      ["Kad je dovoljno samo r", `<p>U poslednjoj upotrebi. Premeštanje nečega što više ne treba ne smeta, pa <code>&amp;mut *r</code> tu ništa ne donosi.</p>`],
      ["Kraći zapis za neke tipove", `<p>Biblioteka za isti posao ponegde ima metodu: <code>by_ref()</code> kod iteratora i kod <code>io::Read</code> i <code>io::Write</code>, a <code>as_deref_mut()</code> kad je pozajmica unutar <code>Option</code>-a. O poslednjoj je stranica pojma <a href="../../concepts/as-deref-mut.html">as_deref_mut</a>.</p>`],
    ],
  }, 300, { cols: ["let mut s", "let r", "mark(&mut *r)", "mark(r)", "s"], rows: [["s", W, Z, Z, Z, "odlazi"], ["r", _, W, Z, _, _], ["out", _, _, W, W, _]] }, ({ text: t }) => {
    const cap = t.length + 2, one = `${t}!`, two = `${t}!!`, gone = v("r", "", { moved: true });
    return [begin("Funkcija je ista kao u programu koji se ne prevodi. Menja se samo poziv."), ...made(t, cap),
      { at: 1, stack: [run(s(t, cap, DIM), ref("r", ON))], heap: [block(t, cap)], count: [1, 0], hl: [BORROW], say: `${code("r")} uzima pravo pisanja.` },
      { at: 2, stack: [run(s(t, cap, DIM), ref("r", DIM)), out()], heap: [block(t, cap)], count: [1, 0], hl: ["mark(&mut *r);"], say: `U ${code("out")} je otišla pozajmica napravljena baš za ovaj poziv. ${code("r")} spava, i nije premešten.` },
      { at: 2, stack: [run(s(one, cap, DIM), ref("r", DIM)), out()], heap: [block(one, cap, { on: { [t.length]: "active" } })], count: [1, 0], hl: [PUT], say: `Upisan je prvi znak.` },
      { at: 3, stack: [run(s(one, cap, DIM), gone), out()], heap: [block(one, cap)], count: [1, 0], hl: ["mark(r);"], say: `Drugi poziv dobija sam ${code("r")}. On se premešta, kao u prethodnom programu, ali ga posle ovoga niko ne pominje.` },
      { at: 3, stack: [run(s(two, cap, DIM), gone), out()], heap: [block(two, cap, { on: { [t.length + 1]: "active" } })], count: [1, 0], hl: [PUT], say: `Upisan je i drugi znak. Za funkciju između dva poziva nema nikakve razlike.` },
      { at: 4, stack: back(two, cap), heap: [block(two, cap)], count: [1, 0], answer: two, hl: [START], say: `Pozajmica više nema, pa ${code("s")} sme da ode pozivaocu.` },
    ];
  });

  const E499 = "E0499: *r je već pozajmljen kroz part, a part još treba", PART = "let part = r.as_mut_str();", UP = "part.make_ascii_uppercase();";
  const overlap = scene({
    id: "preklapanje", tab: "6. E0499", name: "Kraća se još koristi", file: "overlap", fails: "E0499", title: "r se budi pre vremena",
    lead: "<code>part</code> gleda pravo u slova, a napravljen je kroz <code>r</code>. Dok on još treba, <code>r</code> hoće da dopiše znak, i pri tome bi preselio slova.",
    pro: "Pogled na oslobođeno mesto ne može da nastane", con: "Mora da se promeni red naredbi",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0499]: cannot borrow \`*r\` as mutable more than once at a time</code>. Pokaže tri reda: prvu pozajmicu, <code>as_mut_str</code>, drugu, <code>push</code>, i mesto gde se prva posle toga još koristi. Baš je taj treći red bitan.</p>`],
      ["I rezultat funkcije drži pozajmicu", `<p><code>as_mut_str(&amp;mut self) -&gt; &amp;mut str</code>: poziv kao i svaki drugi napravi kraću pozajmicu, ali je ovde <b>vraćen</b> pogled napravljen iz nje. Zato <code>r</code> ne spava do kraja poziva, nego do poslednje upotrebe rezultata. O vezi ulaza i rezultata je <a href="../lifetimes/index.html">Lifetimes</a>.</p>`],
      ["Šta bi pošlo naopako", `<p><code>String::from</code> traži tačno onoliko mesta koliko ima slova, pa <code>push</code> mora da nađe veći blok. Stari se oslobodi, a <code>part</code> ostane sa njegovom adresom. Kapacitete sa slike proverava test <code>a_full_string_grows</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Zameni ta dva reda: prvo <code>part.make_ascii_uppercase()</code>, pa <code>r.push('!')</code>. <code>part</code> tada završi pre nego što <code>r</code> zatreba.</li><li>Ne čuvaj pogled, nego ga napravi gde treba: <code>r.make_ascii_uppercase()</code>.</li></ul><p>Još jedna <code>&amp;mut *r</code> ovde ne pomaže: ona bi bila treća pozajmica istog mesta.</p>`],
    ],
  }, 370, { legend: RED, cols: ["let mut s", "let r", "let part", "r.push('!')", "part.make"], rows: [["s", W, Z, Z, Z, Z], ["r", _, W, Z, "čeka", "čeka"], ["part", _, _, W, W, W]] }, ({ text: t }) => {
    const n = t.length, cap = Math.max(8, 2 * n), one = `${t}!`, part = (o) => v("part", `ptr, len ${n}`, { to: "h", borrow: true, ...o });
    const moved = (o) => v("s", `ptr, len ${n + 1}, cap ${cap}`, { to: "h2", ...o }), after = [block(t, n, { freed: true }), { id: "h2", title: "novo mesto", cells: [...one], cap }];
    return [begin(`Ovde mesta za još jedan znak namerno <b>nema</b>.`),
      { at: 0, stack: [run(s(t, n, ON))], heap: [block(t, n)], count: [1, 0], hl: ["let mut s = String::from(text);"], say: `Kapacitet je tačno ${code(n)}, koliko ima i slova.` },
      { at: 1, stack: [run(s(t, n, DIM), ref("r", ON))], heap: [block(t, n)], count: [1, 0], hl: [BORROW], say: `${code("r")} vodi do ${code("s")}, na stack-u.` },
      { at: 2, stack: [run(s(t, n, DIM), ref("r", DIM), part(ON))], heap: [block(t, n)], count: [1, 0], hl: [PART], say: `${code("part")} vodi do <b>slova</b>, na heap-u. Metoda je gotova, ali njen rezultat traje, pa ${code("r")} i dalje spava.` },
      { at: 3, stack: [run(s(t, n, DIM), ref("r", BAD), part())], heap: [block(t, n)], count: [1, 0], error: E499, hl: ["r.push('!');"], say: `${code("r")} hoće da piše, a ${code("part")} će trebati i u sledećem redu. U istoj koloni bi pisala dvojica nad istim slovima. Prevodilac staje ovde.` },
      { at: 3, stack: [run(moved(BAD), ref("r", BAD), part({ bad: true, ...BAD }))], heap: after, count: [2, 1], error: E499, hl: ["r.push('!');"], say: `Da se prevede: mesta nema, pa bi se slova preselila u blok od ${code(cap)} bajtova, a stari bi bio oslobođen. ${code("s")} zna novu adresu, a ${code("part")} ne.` },
      { at: 4, stack: [run(moved(), ref("r", BAD), part({ bad: true, ...BAD }))], heap: after, count: [2, 1], error: E499, answer: "ne prevodi se: E0499", hl: [UP], say: `Upis kroz ${code("part")} bi menjao memoriju koja više nije naša. ${code("s")} bi ostao kakav jeste, a pokvario bi se podatak onoga ko je to mesto u međuvremenu dobio.` },
    ];
  });

  LC.start({
    title: "Reborrowing", group: "Borrowing", home: "memory/index.html", strict: true,
    summary: "Zašto r = &mut s važi i posle poziva f(r), iako &mut nije Copy; kada kraća pozajmica ne nastane sama, i ko u kom redu sme da piše.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Dva slova", values: { text: "ok" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdEFGH"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { poziv: `${t}!?`, rukom: `${t}!? ${t.length + 2}`, polja: `I: ${t.toUpperCase()}`, opsti: "ne prevodi se: E0382", popravka: `${t}!!`, preklapanje: "ne prevodi se: E0499" }[id],
    },
    scenes: [passed, shorter, fields, generic, byHand, overlap],
    compare: {
      tab: "Pravila", verdictTitle: "Pravo pisanja se pozajmljuje dalje i vraća",
      verdict: () => `<p>Kroz <code>r: &amp;mut T</code> može da se napravi kraća pozajmica. Dok ona traje, <code>r</code> spava, a posle nje opet važi. Prevodilac je napravi sam kad unapred zna da treba <code>&amp;mut</code>. Kad to ne zna, premesti <code>r</code>.</p>
        <table><thead><tr><th>red u kodu</th><th>šta se dešava</th><th><code>r</code> posle toga</th></tr></thead><tbody>
        <tr><td><code>f(r)</code>, gde je <code>fn f(x: &amp;mut T)</code></td><td>kraća pozajmica</td><td>važi</td></tr>
        <tr><td><code>f(r)</code>, gde je <code>fn f&lt;W&gt;(x: &amp;mut W)</code></td><td>kraća pozajmica</td><td>važi</td></tr>
        <tr><td><code>r.push(x)</code></td><td>kraća pozajmica</td><td>važi</td></tr>
        <tr><td><code>let r2: &amp;mut T = r;</code></td><td>kraća pozajmica</td><td>važi kad <code>r2</code> završi</td></tr>
        <tr><td><code>Pen { on: r }</code>, polje je <code>&amp;mut T</code></td><td>kraća pozajmica</td><td>važi kad struktura više ne treba</td></tr>
        <tr><td><code>f(r)</code>, gde je <code>fn f(x: impl Write)</code></td><td>premeštanje</td><td>ne važi, E0382</td></tr>
        <tr><td><code>let r2 = r;</code></td><td>premeštanje</td><td>ne važi, E0382</td></tr>
        <tr><td><code>Some(r)</code>, <code>for x in r</code></td><td>premeštanje</td><td>ne važi, E0382</td></tr></tbody></table>`,
      article: [
        ["Treba li to pisati rukom", `<p>Retko. Piši <code>r</code>, a <code>&amp;mut *r</code> dodaj kad prevodilac prijavi E0382 za pozajmicu koja ti još treba. Pisanje svuda „za svaki slučaj“ samo sakrije mesta gde zaista nešto znači.</p>`],
        ["Dve greške, dva različita uzroka", `<p><b>E0382</b>: pozajmica je otišla i neće se vratiti. Pomaže kraća, <code>&amp;mut *r</code>. <b>E0499</b>: kraća postoji i još traje. Pomaže da se njena poslednja upotreba pomeri ispred, a ne još jedna pozajmica.</p>`],
        ["Šta je sa &T", `<p>Deljeni pogled je <code>Copy</code>, pa se ovo pitanje ne postavlja: predaja ga prepiše, i oba primerka važe. Čitalaca sme da bude koliko god.</p>`],
        ["Povezane stranice", `<ul><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: osnovno pravilo, bez pozajmice kroz pozajmicu.</li>
          <li><a href="../take_replace_swap/index.html"><b>Take, replace and swap</b></a>: kroz <code>&amp;mut</code> se piše, ali kako se vrednost iznosi.</li>
          <li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: šta je premeštanje i šta znači <code>Copy</code>.</li>
          <li><a href="../../rust_patterns/split_borrows/index.html"><b>Split borrows</b></a>: polja, metode i delovi niza.</li>
          <li><a href="../../concepts/mut-option.html"><b>&amp;mut Option</b></a>: šetnja kroz listu, gde se pozajmica u svakom koraku menja.</li><li><a href="../../rust_patterns/collect_then_apply/index.html"><b>Collect changes, then apply</b></a>: dva prolaza umesto dve pozajmice koje se preklapaju.</li><li><a href="../two_phase_borrows/index.html"><b>Two-phase borrows</b></a>: kraća pozajmica koja do poziva samo rezerviše vrednost, pa <code>r.push(r.len())</code> radi.</li><li><a href="../borrow_end/index.html"><b>Where a borrow ends</b></a>: dokle traje pogled, i kad tip ima <code>Drop</code>.</li><li><a href="../aliasing_rules/index.html"><b>Aliasing rules</b></a>: šta tačno znači da se od dva <code>&mut</code> u svakom trenutku koristi samo jedan.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/type-coercions.html" target="_blank" rel="noopener">Type coercions</a>, <a href="https://doc.rust-lang.org/std/primitive.reference.html" target="_blank" rel="noopener">reference</a>, <a href="https://doc.rust-lang.org/error_codes/E0382.html" target="_blank" rel="noopener">E0382</a> i <a href="https://doc.rust-lang.org/error_codes/E0499.html" target="_blank" rel="noopener">E0499</a>.</p>`],
      ],
    },
  });
})();
