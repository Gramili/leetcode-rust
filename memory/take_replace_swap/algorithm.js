// Take, replace and swap: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", MAKE = "let mut draft = Draft {", CALL = "let out = send(&mut draft);", SENT = "draft.sent += 1;", SHOW = 'format!("{out}|{}|{}", draft.text, draft.sent)';
  const str = (name, len, cap, to, o = {}) => v(name, `ptr, len ${len}, cap ${cap}`, { ...(to ? { to } : {}), ...o });
  // Struktura se crta kao dve promenljive, „draft.text“ i „draft.sent“; pozajmica cele vodi do prve.
  const text = (t, o) => str("draft.text", t.length, t.length, "a", o), sent = (n, o) => v("draft.sent", n, o);
  const block = (id, title, t, cap = t.length, o = {}) => ({ id, title, cells: [...t], cap, ...o });
  const first = (t, o) => block("a", "prvi blok", t, t.length, o);
  const send = (...vars) => ({ name: "send", vars: [v("draft", "adresa", { borrow: true, to: "run.draft.text", ...(vars.length ? {} : ON) }), ...vars] });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const all = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, "active"]));
  /** Početak je isti u prva tri programa: nacrt, poziv, brojač. */
  const opening = (t, say) => [
    { stack: [run()], heap: [], count: [0, 0], hl: [START], say },
    { stack: [run(text(t, ON), sent(0, ON))], heap: [first(t)], count: [1, 0], hl: [MAKE], say: `${code("draft")} je na stack-u: tri reči za tekst i jedan broj. Slova su na heap-u, u prvom bloku.` },
    { stack: [run(text(t), sent(0)), send()], heap: [first(t)], count: [1, 0], hl: [CALL], say: `${code("send")} dobija samo adresu nacrta. Sme sve da menja, ali vlasnik ostaje ${code("run")}, i on će na kraju pustiti <b>ceo</b> nacrt.` },
    { stack: [run(text(t), sent(1, ON)), send()], heap: [first(t)], count: [1, 0], hl: [SENT], say: `Broj se menja kroz pozajmicu, na tuđem okviru. Sa brojem nema problema: stara vrednost se pregazi novom.` },
  ];

  const E507 = "E0507: iz draft.text se ne može izneti, jer je iza &mut", OUTMOVE = "let text = draft.text;";
  const moved = {
    id: "rupa", tab: "1. E0507", name: "Iznošenje iza &mut", file: "moved_out", fails: "E0507", title: "Vlasnik ne zna da mu nešto nedostaje", ...pic(390),
    lead: "Funkcija treba da vrati tekst iz nacrta, a ima samo <code>&amp;mut</code>. Običan red <code>let text = draft.text;</code> se ne prevodi, i slika pokazuje šta bi bilo da se prevede.",
    pro: "Isti blok ne može da se oslobodi dva puta", con: "I ispravna namera traži drugačiji zapis",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0507]: cannot move out of \`draft.text\` which is behind a mutable reference</code>. Predlaže pozajmicu ili <code>clone()</code>. Pozajmica ovde ne pomaže, jer tekst treba da napusti nacrt, a <code>clone</code> bi prepisao slova bez potrebe.</p>`],
      ["Zašto iz promenljive sme, a odavde ne", `<p>Kad iz <b>svoje</b> strukture izneseš polje, prevodilac u istoj funkciji pamti da ga nema i ne pušta ga dva puta; to je <a href="../partial_moves/index.html">Partial moves</a>. Ovde je vlasnik u drugoj funkciji. Iz potpisa <code>send(&amp;mut draft)</code> on ne može da vidi da se polje vratilo prazno, pa se pravilo svodi na jedno: iza <code>&amp;mut</code> uvek mora da ostane ispravna vrednost.</p>`],
      ["Ni odmah popunjena rupa ne prolazi", `<p>I <code>let text = draft.text; draft.text = String::new();</code> daje E0507, iako rupa traje jedan red. Iznošenje i popunjavanje mora da bude <b>jedan</b> poziv. To su <code>take</code>, <code>replace</code> i <code>swap</code>.</p>`],
      ["Šta sme bez njih", `<p>Broj, <code>bool</code> i sve što je <code>Copy</code>: <code>let n = draft.sent;</code> samo prepiše. I dodela, <code>draft.text = novo;</code>, je dozvoljena: stara vrednost se tada pusti, a na mestu je odmah nova.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length;
      return [
        ...opening(t, "Nacrt poruke se šalje: tekst treba da izađe, a nacrt da ostane za sledeću."),
        { stack: [run(text(t, { bad: true, ...BAD }), sent(1)), send(str("text", n, n, "a", ON))], heap: [first(t)], count: [1, 0], error: E507, hl: [OUTMOVE], say: `Prevodilac staje ovde. Da se prevede, tri reči bi bile prepisane u ${code("text")}, a iste bi ostale i u nacrtu. Isti blok bi imao <b>dva vlasnika</b>.` },
        { stack: [run(text(t, { bad: true, ...BAD }), sent(1), str("out", n, n, "a", ON))], heap: [first(t)], count: [1, 0], error: E507, hl: [CALL], say: `Funkcija se vraća, a ${code("run")} ne zna ništa o tome. Za njega je ${code("draft")} ceo, jer je dao samo pozajmicu.` },
        { stack: [run(text(t, { bad: true, ...BAD }), sent(1), v("out", "", { moved: "pušteno" }))], heap: [first(t, FREED)], count: [1, 1], error: E507, answer: "ne prevodi se: E0507", hl: [SHOW], say: `Na kraju prvo nestaje ${code("out")} i oslobađa blok. Zatim bi ${code("draft")} oslobodio <b>isti</b> blok još jednom, a to mesto je možda već nečije.` },
      ];
    },
  };

  const TAKE = "let text = mem::take(&mut draft.text);", MORE = 'draft.text.push_str("ok");';
  const empty = (o) => str("draft.text", 0, 0, null, o);
  const take = {
    id: "take", tab: "2. mem::take", name: "Ostavi praznu", file: "take", title: "Tekst izlazi, prazan String ulazi", ...pic(330),
    lead: "<code>mem::take</code> u jednom potezu pročita staru vrednost i na njeno mesto upiše praznu. Menjaju se samo tri reči na stack-u.",
    pro: "Slova se ne kopiraju, a nacrt ostaje ispravan", con: "Tip mora da ima Default, a mesto na heap-u odlazi zajedno sa tekstom",
    article: [
      ["Šta se prepisuje", `<p>Adresa, dužina i kapacitet. Prvo izađu stare tri reči, pa se na njihovo mesto upišu tri nove: nikakva adresa, 0 i 0. Slova ostaju gde jesu, bilo da ih je pet ili milion. Test <code>take_keeps_the_address</code> proverava adresu.</p>`],
      ["Prazan String ne traži memoriju", `<p>Zato je brojač na slici posle <code>take</code> isti. Prvo mesto se traži tek kad se nešto upiše. Od tog reda na slici su dva bloka: jedan je otišao sa tekstom, drugi je nov.</p>`],
      ["Odakle prazna vrednost", `<p>Iz <code>Default</code>: prazan <code>String</code> i <code>Vec</code>, <code>None</code>, nula, <code>false</code>. Za sopstveni tip se doda <code>#[derive(Default)]</code>. Bez toga <code>take</code> daje E0277, i tada treba <code>replace</code>.</p>`],
      ["Kad ovo nije pravi izbor", `<p>Ako se isti prostor puni u petlji, a sadržaj nikom ne treba u vlasništvo, bolje je <code>clear()</code>: briše slova, a kapacitet zadrži. <code>take</code> svaki put odnese i mesto, pa sledeći upis traži novo.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, out = (o) => str("out", n, n, "a", o), ok = (o) => str("draft.text", 2, 8, "b", o), heap = (o = {}, p = {}) => [first(t, o), block("b", "drugi blok", "ok", 8, p)];
      return [
        ...opening(t, "Isti nacrt i isti posao, ali se tekst iznosi pomoću <code>mem::take</code>."),
        { stack: [run(empty(ON), sent(1)), send(str("text", n, n, "a", ON))], heap: [first(t)], count: [1, 0], hl: [TAKE], say: `Tri reči su prešle u ${code("text")}, a u nacrtu je prazan ${code("String")}. Strelica je i dalje jedna, pa je i vlasnik jedan. Blok na heap-u se nije ni pomerio.` },
        { stack: [run(empty(), sent(1), out(ON))], heap: [first(t)], count: [1, 0], hl: [CALL], say: `Rezultat prelazi u ${code("out")}. ${code("send")} je nestao, a iza sebe je ostavio ceo, ispravan nacrt.` },
        { stack: [run(ok(ON), sent(1), out())], heap: heap({}, { on: all(2) }), count: [2, 0], hl: [MORE], say: `U nacrt se odmah piše dalje. Prazan ${code("String")} nema svoje mesto, pa se sada traži nov blok; kad raste od nule, ${code("String")} odmah uzme bar osam bajtova.` },
        { stack: [run(ok(ON), sent(1, ON), out(ON))], heap: heap(), count: [2, 0], hl: [SHOW], say: `Poslati tekst i novi nacrt su dve nezavisne vrednosti.` },
        { stack: [], heap: heap(FREED, FREED), count: [2, 2], answer: `${t}|ok|1`, hl: [SHOW], say: `${code("out")} oslobađa prvi blok, ${code("draft")} drugi. Svaki jednom.` },
      ];
    },
  };

  const NEXT = 'let next = String::from("Re:");', REPLACE = "let text = mem::replace(&mut draft.text, next);", RE = "Re:";
  const replace = {
    id: "replace", tab: "3. mem::replace", name: "Ostavi zadatu", file: "replace", title: "Na mesto ulazi vrednost koju biraš", ...pic(360),
    lead: "Kad prazno nije ono što treba da ostane, <code>mem::replace</code> prima i novu vrednost. Stara izlazi, nova ulazi, u jednom pozivu.",
    pro: "Radi za svaki tip, i bez Default", con: "Nova vrednost se pravi unapred, i kad možda ne zatreba",
    article: [
      ["Razlika od take", `<p><code>mem::take(x)</code> je isto što i <code>mem::replace(x, Default::default())</code>. <code>replace</code> uzmi kad tip nema praznu vrednost, ili kad treba da ostane nešto određeno: početak odgovora, sledeće stanje, novi niz sa već traženim mestom.</p>`],
      ["Razlika od obične dodele", `<p><code>draft.text = next;</code> takođe ostavi novu vrednost, ali se stara odmah <b>pusti</b>. <code>replace</code> je vrati. Ako ti stara ne treba, dodela je dovoljna i jasnija.</p>`],
      ["Kad nova zavisi od stare", `<p>Tada se nova ne može napraviti pre poziva. Obično se uradi u dva koraka: <code>take</code> ostavi praznu, od stare se napravi nova, pa se dodeli. Ako između može da se izađe sa <code>?</code> ili <code>return</code>, u nacrtu ostaje prazna. Ceo primer sa stanjima je <a href="../../rust_patterns/take_replace/index.html">Take and replace</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, out = (o) => str("out", n, n, "a", o), re = (o) => str("draft.text", 3, 3, "b", o), next = (o) => str("next", 3, 3, "b", o), heap = (o = {}, p = {}) => [first(t, o), block("b", "drugi blok", RE, 3, p)];
      return [
        ...opening(t, "Posle slanja nacrt ne treba da bude prazan, nego da počne sa „Re:“."),
        { stack: [run(text(t), sent(1)), send(next(ON))], heap: heap(), count: [2, 0], hl: [NEXT], say: `Prvo nastaje ono što će ostati. Za sada je to obična promenljiva u ${code("send")}, sa svojim blokom.` },
        { stack: [run(re(ON), sent(1)), send(v("next", "", { moved: true }), str("text", n, n, "a", ON))], heap: heap(), count: [2, 0], hl: [REPLACE], say: `Dve strelice su promenile mesto: ${code("next")} je ušao u nacrt, a stari tekst je izašao u ${code("text")}. Oba bloka stoje gde su i bila.` },
        { stack: [run(re(), sent(1), out(ON))], heap: heap(), count: [2, 0], hl: [CALL], say: `Funkcija vraća stari tekst. Nacrt je za to vreme već spreman za odgovor.` },
        { stack: [run(re(ON), sent(1, ON), out(ON))], heap: heap(), count: [2, 0], hl: [SHOW], say: `Čitaju se oba teksta. Nijedno slovo nije prepisano da bi se do ovoga došlo.` },
        { stack: [], heap: heap(FREED, FREED), count: [2, 2], answer: `${t}|${RE}|1`, hl: [SHOW], say: `Dva bloka, dva vlasnika, dva oslobađanja.` },
      ];
    },
  };

  const IVA = "Iva", A = 'let mut front = String::from("Iva");', B = "let mut back = String::from(text);", TURN = "turn(&mut front, &mut back);", SWAP = "mem::swap(front, back);", CLEAR = "back.clear();", PUSH = 'back.push_str("ok");', BOTH = 'format!("{front}|{back}")';
  const swap = {
    id: "swap", tab: "4. mem::swap", name: "Zameni dva mesta", file: "swap", title: "Strelice se ukrste, blokovi stoje", ...pic(330),
    lead: "<code>mem::swap</code> ne ostavlja ni praznu ni novu vrednost: zameni ono što je na dva mesta. Tako dva niza mogu da se smenjuju bez ijednog novog traženja memorije.",
    pro: "Oba bloka ostaju u upotrebi, sa svojim kapacitetom", con: "Potrebne su dve pozajmice odjednom, i to različitih mesta",
    article: [
      ["Čemu ovo služi", `<p>Kad se od prethodnog reda računa sledeći: izračunaj novi u <code>back</code>, zameni, obriši stari i puni ponovo. Isto rade i igre i ekrani: jedan sadržaj se prikazuje, drugi se za to vreme sprema. Zadaci sa takvim nizovima su na stranici pojma <a href="../../concepts/mem-swap.html">mem::swap</a>.</p>`],
      ["Zašto clear, a ne take", `<p><code>clear</code> stavi dužinu na 0, a kapacitet i blok zadrži. Zato na slici ostaju prazna polja, i <code>push_str</code> upisuje u njih. Posle <code>take</code> bi kapacitet bio 0, i upis bi tražio nov blok. Test <code>swap_keeps_both_blocks</code> proverava adrese i kapacitete.</p>`],
      ["Šta se zameni kod strukture", `<p>Svi njeni bajtovi na mestu gde stoji. Za <code>String</code> i <code>Vec</code> su to tri reči. Za niz <code>[u8; 4096]</code>, koji je ceo na stack-u, zamenjuje se svih 4096 bajtova.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, f = (len, to, o) => (to === "a" ? str("front", len, 3, "a", o) : str("front", len, n, "b", o)), b = (len, to, o) => (to === "a" ? str("back", len, 3, "a", o) : str("back", len, n, "b", o));
      const heap = (x = IVA, o = {}, p = {}) => [block("a", "prvi blok", x, 3, o), block("b", "drugi blok", t, n, p)];
      const turn = (o = {}) => ({ name: "turn", vars: [v("front", "adresa", { borrow: true, to: "run.front", ...o }), v("back", "adresa", { borrow: true, to: "run.back", ...o })] });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Dva teksta, i oba treba da ostanu upotrebljiva." },
        { stack: [run(f(3, "a", ON))], heap: [heap()[0]], count: [1, 0], hl: [A], say: `${code("front")} je ono što se trenutno prikazuje.` },
        { stack: [run(f(3, "a"), b(n, "b", ON))], heap: heap(), count: [2, 0], hl: [B], say: `${code("back")} je ono što je spremljeno sa strane.` },
        { stack: [run(f(3, "a"), b(n, "b")), turn(ON)], heap: heap(), count: [2, 0], hl: [TURN], say: `Funkcija dobija dve pozajmice, svaku za svoje mesto.` },
        { stack: [run(f(n, "b", ON), b(3, "a", ON)), turn()], heap: heap(), count: [2, 0], hl: [SWAP], say: `Zamenjene su tri reči sa tri reči, na okviru funkcije ${code("run")}. Strelice su se ukrstile, a na heap-u se nije promenilo ništa.` },
        { stack: [run(f(n, "b"), b(0, "a", ON)), turn()], heap: heap(""), count: [2, 0], hl: [CLEAR], say: `${code("back")} sada drži prvi blok, i briše ga. Dužina je 0, a sva tri mesta su i dalje njegova.` },
        { stack: [run(f(n, "b"), b(2, "a", ON))], heap: heap("ok", { on: all(2) }), count: [2, 0], hl: [PUSH], say: `Novi tekst staje u postojeće mesto, pa je traženo i dalje samo dva puta. Uporedi sa programom ${code("mem::take")}, gde je isti takav upis tražio nov blok.` },
        { stack: [run(f(n, "b", ON), b(2, "a", ON))], heap: heap("ok"), count: [2, 0], hl: [BOTH], say: `Ono što je bilo spremljeno sada je napred, a iza njega je već sledeće.` },
        { stack: [], heap: heap("ok", FREED, FREED), count: [2, 2], answer: `${t}|ok`, hl: [BOTH], say: `Koliko god puta da se zamene, blokova je dva, i svaki se oslobodi jednom.` },
      ];
    },
  };

  const E499 = "E0499: pair[_] je već pozajmljen za pisanje", PAIR = 'let mut pair = [String::from("Iva"), String::from(text)];', TWO = "mem::swap(&mut pair[0], &mut pair[1]);";
  const elements = {
    id: "elementi", tab: "5. E0499", name: "Dva elementa istog niza", file: "two_elements", fails: "E0499", title: "Dva mesta, a za prevodioca jedno", ...pic(340),
    lead: "Zamena radi za dve promenljive, a za dva elementa niza ne. <code>mem::swap</code> traži dve pozajmice, a indeks ne dokazuje da vode na različita mesta.",
    pro: "Dva prava pisanja nad istim mestom ne mogu da nastanu", con: "Greška se javlja i kad su indeksi očigledno različiti",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0499]: cannot borrow \`pair[_]\` as mutable more than once at a time</code>. Donja crta je suština: prevodilac prati polja strukture po imenu, a elemente niza ne razlikuje po broju. Za njega su <code>pair[0]</code> i <code>pair[1]</code> „neki element“.</p>`],
      ["Kako se popravlja", `<p><code>pair.swap(0, 1)</code>. To je metoda niza: uzima jednu pozajmicu, celog niza, i dva broja. Uradi isto, zameni po tri reči, a radi i kad su brojevi jednaki. Prevodilac je i sam predlaže.</p>`],
      ["Kad baš trebaju dve pozajmice", `<p><code>split_at_mut</code> podeli niz na dva dela koji se ne preklapaju, i iz svakog se uzme po jedna. To je na stranici pojma <a href="../../concepts/split-at-mut.html">split_at_mut</a>. Oba oblika su u testu <code>slice_swap_takes_two_indexes</code>.</p>`],
      ["Iz niza se ni ne iznosi", `<p><code>let a = v[0];</code> kod <code>Vec&lt;String&gt;</code> daje E0507, isto kao polje iza <code>&amp;mut</code>. <code>mem::take(&amp;mut v[0])</code> radi: na mestu ostane prazan <code>String</code>, a dužina niza se ne menja. Ako element treba da nestane i iz niza, tu su <code>remove</code> i <code>swap_remove</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, p0 = (o) => str("pair[0]", 3, 3, "a", o), p1 = (o) => str("pair[1]", n, n, "b", o), heap = [block("a", "prvi blok", IVA), block("b", "drugi blok", t)];
      const args = (...vars) => ({ name: "swap", vars }), x = (o) => v("x", "adresa", { borrow: true, to: "run.pair[0]", ...o }), y = (to, o) => v("y", "adresa", { borrow: true, to, ...o });
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Ista dva teksta, ali kao elementi jednog niza." },
        { stack: [run(p0(ON), p1(ON))], heap, count: [2, 0], hl: [PAIR], say: `Niz od dva ${code("String")}-a stoji ceo na stack-u, jedan element do drugog.` },
        { stack: [run(p0(), p1()), args(x(ON))], heap, count: [2, 0], hl: [TWO], say: `Prva pozajmica, za prvi parametar. ${code("mem::swap")} ih zove ${code("x")} i ${code("y")}. Od sada je zauzet „neki element“ niza.` },
        { stack: [run(p0(), p1()), args(x(), y("run.pair[1]", BAD))], heap, count: [2, 0], error: E499, hl: [TWO], say: `Druga pozajmica. Mi vidimo da vodi na drugo mesto, ali prevodilac vidi samo još jednu pozajmicu istog niza, i staje.` },
        { stack: [run(p0(BAD), p1()), args(x(BAD), y("run.pair[0]", { bad: true, ...BAD }))], heap, count: [2, 0], error: E499, answer: "ne prevodi se: E0499", hl: [TWO], say: `Ovo je slučaj od koga se brani: da su indeksi ${code("m")} i ${code("n")}, a u toku rada ispadnu jednaki, dva prava pisanja bi vodila na isto mesto.` },
      ];
    },
  };

  LC.start({
    title: "Take, replace and swap", group: "Ownership", home: "memory/index.html", strict: true,
    summary: "Iza &mut vrednost ne može da se iznese (E0507): mem::take ostavi praznu, mem::replace zadatu, mem::swap zameni dva mesta, a slova na heap-u ostaju gde jesu.",
    main: { param: "text", arg: ({ text: t }) => ({ name: "word", kind: "string", lit: JSON.stringify(t), shown: t }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Dva slova", values: { text: "ok" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text: t }) {
        if (!/^[a-zA-Z]{1,8}$/.test(t.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: t.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { rupa: "ne prevodi se: E0507", take: `${t}|ok|1`, replace: `${t}|Re:|1`, swap: `${t}|ok`, elementi: "ne prevodi se: E0499" }[id],
    },
    scenes: [moved, take, replace, swap, elements],
    compare: {
      tab: "Pravila", verdictTitle: "Iza &mut uvek ostaje ispravna vrednost",
      verdict: () => `<p>Vrednost iza <code>&amp;mut</code> sme da se zameni, ali ne i da se odnese. Sva tri poziva zato rade isto: iznesu staru i u istom potezu popune mesto. Razlika je samo čime.</p>
        <table><thead><tr><th>poziv</th><th>šta vrati</th><th>šta ostane na mestu</th></tr></thead><tbody>
        <tr><td><code>mem::take(&amp;mut x)</code></td><td>staru</td><td>prazna, iz <code>Default</code></td></tr>
        <tr><td><code>mem::replace(&amp;mut x, nova)</code></td><td>staru</td><td><code>nova</code></td></tr>
        <tr><td><code>mem::swap(&amp;mut x, &amp;mut y)</code></td><td>ništa</td><td>ono što je bilo u <code>y</code>, i obrnuto</td></tr>
        <tr><td><code>opcija.take()</code></td><td>staru</td><td><code>None</code></td></tr>
        <tr><td><code>niz.swap(i, j)</code></td><td>ništa</td><td>elementi su zamenjeni</td></tr>
        <tr><td><code>x = nova;</code></td><td>ništa, stara se pusti</td><td><code>nova</code></td></tr>
        <tr><td><code>x.clear()</code></td><td>ništa, sadržaj se pusti</td><td>prazna, sa istim kapacitetom</td></tr></tbody></table>`,
      article: [
        ["Koji izabrati", `<ul><li>Treba ti stara, a prazna je u redu: <code>take</code>.</li><li>Treba ti stara, a mora da ostane nešto određeno: <code>replace</code>.</li><li>Trebaju ti obe i dalje: <code>swap</code>.</li><li>Stara ti ne treba: obična dodela ili <code>clear</code>.</li></ul>`],
        ["Kad je clone ipak dobar", `<p>Kad stara vrednost treba da ostane i na mestu i kod tebe. Tada zaista postoje dve, i slova moraju da se prepišu. <code>clone</code> je pogrešan samo kad služi da se E0507 ućutka, a original se odmah zatim baci.</p>`],
        ["Kod lančane liste", `<p>Isti potez, <code>head.take()</code>, premešta ceo lanac čvorova jednom adresom. Nacrtan je na stranici <a href="../box_list/index.html">Box and linked nodes</a>. <code>Option::take</code> je isto što i <code>mem::take</code> nad <code>Option</code>-om, samo kraće zapisano.</p>`],
        ["Povezane stranice", `<ul><li><a href="../partial_moves/index.html"><b>Partial moves</b></a>: kad je struktura tvoja, polje sme da ode i bez zamene.</li>
          <li><a href="../reborrowing/index.html"><b>Reborrowing</b></a>: šta sve sme kroz <code>&amp;mut</code>, i dokle.</li>
          <li><a href="../../rust_patterns/take_replace/index.html"><b>Take and replace</b></a>: kao obrazac, na stanjima paketa.</li>
          <li><a href="../../rust_patterns/split_borrows/index.html"><b>Split borrows</b></a>: dve pozajmice iz iste strukture ili niza.</li>
          <li>Pojmovi sa zadacima: <a href="../../concepts/mem-take.html"><b>mem::take</b></a>, <a href="../../concepts/mem-replace.html"><b>mem::replace</b></a> i <a href="../../concepts/mem-swap.html"><b>mem::swap</b></a>.</li><li><a href="../vec_reuse/index.html"><b>Reusing a Vec</b></a>: <code>take</code> ostavi niz bez mesta, a <code>clear</code> ga zadrži.</li><li><a href="../mutable_slices/index.html"><b>Mutable sub-slices</b></a>: dva dela istog niza koja se menjaju istovremeno.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/mem/fn.take.html" target="_blank" rel="noopener">mem::take</a>, <a href="https://doc.rust-lang.org/std/mem/fn.replace.html" target="_blank" rel="noopener">mem::replace</a>, <a href="https://doc.rust-lang.org/std/mem/fn.swap.html" target="_blank" rel="noopener">mem::swap</a>, <a href="https://doc.rust-lang.org/error_codes/E0507.html" target="_blank" rel="noopener">E0507</a> i <a href="https://doc.rust-lang.org/error_codes/E0499.html" target="_blank" rel="noopener">E0499</a>.</p>`],
      ],
    },
  });
})();
