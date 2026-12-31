// Cow in memory: stanja memorije red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true }, GONE = { moved: true };
  const mem = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  // Crtež memorije i ispod njega traka bajtova; visina zavisi od broja redova u traci.
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const START = "pub fn run(text: &str) -> String {", FROM = "let s = String::from(text);", VIEW = "let view: Cow<str> = Cow::Borrowed(&s);", READY = 'let ready: Cow<str> = Cow::Owned(String::from("nov"));', WEAR = "let mut c: Cow<str> = Cow::Borrowed(&s);";
  const every = (n, state) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, state]));
  const letters = (id, title, t, o = {}) => ({ id, title, cells: [...t], ...o });
  // String, i dva oblika Cow-a. Oba Cow-a su 24 bajta; Borrowed kapacitet nema, jer slova nisu njegova.
  const text = (name, len, cap, to, o) => v(name, `ptr, len ${len}, cap ${cap}`, { to, ...o });
  const lent = (name, len, to, o) => v(name, `ptr, len ${len}`, { type: "Borrowed", size: 24, to, borrow: true, ...o });
  const owned = (name, len, cap, to, o) => text(name, len, cap, to, { type: "Owned", ...o });
  const s = (n, o) => text("s", n, n, "s", o), sl = (t, o) => letters("s", "slova od s", t, o);
  const begin = (say, o = {}) => ({ stack: [run()], heap: [], count: [0, 0], hl: [START], say, ...o });
  const page = (path, t) => `<a href="../${path}/index.html">${t}</a>`;

  const forms = {
    id: "oblici", tab: "1. Dva oblika", name: "Borrowed i Owned", file: "two_forms", title: "Pogled ili vlasnik, u ista 24 bajta", ...pic(232, 3),
    lead: "Promenljiva tipa <code>Cow&lt;str&gt;</code> nekad drži tuđa slova, a nekad svoja. Pri čitanju se razlika ne vidi. Gde se onda vidi, i po čemu program na kraju zna da li slova treba osloboditi?",
    pro: "Jedan tip za oba slučaja, a čitanje je isto", con: "Pogled u Cow-u je 24 bajta, a običan &str 16",
    article: [
      ["Oblik je zapisan u samoj promenljivoj", `<p><code>Cow</code> je običan <code>enum</code> sa dve varijante. <code>Borrowed</code> nosi <code>&amp;str</code>, dakle adresu i dužinu, a <code>Owned</code> ceo <code>String</code>. Oznaka varijante je podatak na stack-u, pa se oblik zna tek dok program radi. Prevodilac za obe vidi isti tip.</p>`],
      ["Zašto 24, a ne 32", `<p>Najveća varijanta je <code>String</code>, 24 bajta, a uz nju treba i oznaka. Dodatnog bajta ipak nema: kapacitet nikad ne ide preko polovine opsega svog tipa, pa veće vrednosti ostaju slobodne. Na ovom prevodiocu <code>Borrowed</code> na mestu kapaciteta ima broj 2<sup>63</sup>, koji nijedan <code>String</code> ne može da ima. To čita test <code>the_tag_sits_where_cap_would_be</code>. Raspored nije obećan, pa se na njega ne oslanjaj. Isti trik je objašnjen na stranici ${page("enum_size", "Option and enum size")}.</p>`],
      ["Šta se dešava na kraju", `<p>Kad <code>Cow</code> nestane, pogleda se oznaka. Kod <code>Owned</code> nestaje i <code>String</code>, pa se slova oslobađaju. Kod <code>Borrowed</code> se ne oslobađa ništa: slova pripadaju nekom drugom, i on će ih osloboditi.</p>`],
      ["Pravljenje ne košta memoriju", `<p><code>Cow::Borrowed(&amp;s)</code> prepiše adresu i dužinu. I <code>Cow::Owned(s)</code> od postojećeg <code>String</code>-a ne traži ništa, jer se <code>s</code> samo premesti. U ovom programu drugi blok nastaje zbog <code>String::from</code>, a ne zbog <code>Cow</code>-a. Oba slučaja su u testu <code>making_a_cow_is_free</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, part = (x, o = {}) => ({ t: x, size: 8, ...o }), view = (o) => lent("view", n, "s", o), own = (o) => owned("own", n, n, "o", o), ol = (o) => letters("o", "slova od own", t, o), same = (o) => v("same", "true", { size: 1, ...o });
      const rowS = { name: "s: String", fields: [part(`cap ${n}`), part("ptr"), part(`len ${n}`)] }, rowV = (o) => ({ name: "view: Borrowed", fields: [part("oznaka", o), part("ptr"), part(`len ${n}`)] }), rowO = (o) => ({ name: "own: Owned", fields: [part(`cap ${n}`, o), part("ptr"), part(`len ${n}`)] });
      return [
        begin("Prazan okvir.", { bytes: [] }),
        { stack: [run(s(n, ON))], heap: [sl(t)], count: [1, 0], bytes: [rowS], hl: [FROM], say: `Običan ${code("String")}: tri broja na stack-u, slova na heap-u. Ispod slike je kako su ta tri broja poređana na ovom prevodiocu.` },
        { stack: [run(s(n), view(ON))], heap: [sl(t)], count: [1, 0], bytes: [rowS, rowV(ON)], hl: [VIEW], say: `${code("view")} pokazuje na ista slova, isprekidano, jer im nije vlasnik. Na heap-u se ništa nije promenilo. Tamo gde ${code("String")} drži kapacitet, ovde je <b>oznaka</b> da su slova tuđa.` },
        { stack: [run(s(n), view(), own(ON))], heap: [sl(t), ol()], count: [2, 0], bytes: [rowS, rowV(), rowO(ON)], hl: ["let own: Cow<str> = Cow::Owned(String::from(text));"], say: `${code("String::from")} pravi drugi tekst, a ${code("Owned")} ga preuzima. Bajtovi su isti kao kod običnog ${code("String")}-a: ispravan kapacitet ujedno znači „ovo je ${code("Owned")}“.` },
        { stack: [run(s(n), view(), own(), same(FOUND))], heap: [sl(t, { on: every(n, "active") }), ol({ on: every(n, "active") })], count: [2, 0], bytes: [rowS, rowV(), rowO()], hl: ["let same = view == own;"], say: `Porede se slova, a ne oblik. Od obe promenljive se do slova stiže jednim skokom, pa ostatak programa ne mora da zna šta je u njima.` },
        { stack: [], heap: [sl(t, FREED), ol(FREED)], count: [2, 2], bytes: [], answer: "true 24 24", hl: ['format!("{same} {} {}", size_of_val(&view), size_of_val(&own))'], say: `Tri promenljive nestaju, a oslobađanja su dva. ${code("own")} pušta svoja slova i ${code("s")} svoja, a ${code("view")} ništa, jer ništa nije ni imao.` },
      ];
    },
  };

  const LOOP = "for at in 0..s.len() {", EDIT = 'c.to_mut().replace_range(at..at + 1, "-");';
  const onWrite = {
    id: "to_mut", tab: "2. to_mut", name: "Kopija pri prvoj izmeni", file: "on_write", title: "Drugi blok nastane tek kad mora", ...mem(250),
    lead: "Svaka donja crta treba da postane crtica, a <code>s</code> mora da ostane kakav jeste. Koliko novih blokova nastane zavisi od teksta: probaj i primer bez ijedne donje crte.",
    pro: "Bez izmene nema bloka, a sa njom je tačno jedan", con: "Prva izmena kopira ceo tekst, i kad se menja samo jedan znak",
    article: [
      ["Šta to_mut uradi", `<p>Pogleda oznaku. Ako je <code>Borrowed</code>, napravi <code>String</code> od tih slova i upiše ga u istu promenljivu kao <code>Owned</code>. Zatim u oba slučaja vrati <code>&amp;mut String</code>. Menja se dakle i sadržaj na stack-u: 24 bajta su ista, ali sada znače drugo.</p>`],
      ["Zašto s sme da se čita usred petlje", `<p><code>c</code> je pozajmio <code>s</code> samo za čitanje, a za čitanje može više pogleda odjednom. Pozicije se zato traže u <code>s</code>, a menja se <code>c</code>. Pošto je zamena iste dužine, mesta se u oba teksta poklapaju.</p>`],
      ["Traži se izmena, a ne razlika", `<p><code>to_mut</code> ne zna šta će se sa slovima uraditi. Ko ga pozove pa upiše isti znak, dobio je kopiju koja se ne razlikuje od originala; to pokazuje test <code>asking_is_enough_to_copy</code>. Zato <code>if</code> stoji <b>ispred</b> poziva, a ne iza njega.</p>`],
      ["Stari pogled ostaje u tipu", `<p>Posle kopije <code>c</code> više ne pokazuje na <code>s</code>, ali <code>drop(s)</code> pre poslednje upotrebe <code>c</code> i dalje daje E0505. Prevodilac prati tip, a u njemu piše životni vek pozajmice. Primer je u <code>lib.rs</code>, a više o tome ima ${page("../rust_patterns/cow", "Cow instead of always cloning")}, tab „Dublje“.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, spots = [...t].flatMap((c, i) => (c === "_" ? [i] : [])), changed = (upTo) => [...t].map((c, i) => (c === "_" && i <= upTo ? "-" : c)).join("");
      const cl = (x, o) => letters("c", "slova od c", x, o), at = (i) => v("at", i, { size: 8 }), end = changed(n);
      const f = [
        begin("Prazan okvir."),
        { stack: [run(s(n, ON))], heap: [sl(t)], count: [1, 0], hl: [FROM], say: `Tekst koji ne sme da se promeni.` },
        { stack: [run(s(n), lent("c", n, "s", ON))], heap: [sl(t)], count: [1, 0], hl: [WEAR], say: `${code("c")} počinje kao pogled. ${code("mut")} znači da promenljiva sme da dobije drugi sadržaj, a slova su i dalje od ${code("s")}.` },
      ];
      spots.forEach((i, k) => {
        if (!k) f.push({ stack: [run(s(n), owned("c", n, n, "c", ON), at(i))], heap: [sl(t), cl(t, { on: every(n, "active") })], count: [2, 0], hl: [EDIT], say: `Na mestu ${code(i)} je prva donja crta. ${code("to_mut")} zatiče ${code("Borrowed")}, pa prvo traži nov blok i prepisuje ceo tekst (bajtova: ${code(n)}). ${code("c")} je od sada ${code("Owned")}, sa svojim kapacitetom.` });
        f.push({ stack: [run(s(n), owned("c", n, n, "c"), at(i))], heap: [sl(t), cl(changed(i), { on: { [i]: "active" } })], count: [2, 0], hl: [EDIT], say: k ? `Mesto ${code(i)}: ${code("to_mut")} zatiče ${code("Owned")} i samo vrati pristup. Nema novog bloka, menja se jedan bajt.` : `Tek sada se menja znak, i to u kopiji. ${code("s")} je netaknut.` });
      });
      if (!spots.length) f.push({ stack: [run(s(n), lent("c", n, "s"))], heap: [sl(t, { on: every(n, "active") })], count: [1, 0], hl: [LOOP], say: `Pregledano je svako slovo, i nijedno nije donja crta. ${code("to_mut")} nije pozvan nijednom, pa kopije nema.` });
      const c = spots.length ? owned("c", n, n, "c") : lent("c", n, "s"), heap = [sl(t), ...(spots.length ? [cl(end)] : [])];
      f.push({ stack: [run(s(n), c, v("owned", String(!!spots.length), { size: 1, ...FOUND }))], heap, count: [heap.length, 0], hl: ["let owned = matches!(c, Cow::Owned(_));"], say: `Oznaka u ${code("c")} kaže šta se desilo: ${spots.length ? `kopija je napravljena, i to samo jedna. Broj izmena: ${code(spots.length)}.` : `i dalje je pogled.`}` });
      f.push({ stack: [], heap: heap.map((b) => ({ ...b, ...FREED })), count: [heap.length, heap.length], answer: `${end} ${!!spots.length}`, hl: ['format!("{c} {owned}")'], say: spots.length ? `Dva vlasnika, dva oslobađanja: ${code("c")} pušta kopiju, a ${code("s")} original.` : `Ceo posao je završen sa jednim blokom. Sa ${code("s.replace('_', \"-\")")} bi i ovde nastao drugi.` });
      return f;
    },
  };

  const PUSH = "copy.push('!');";
  const thenPush = {
    id: "push", tab: "3. to_mut pa push", name: "Dopisivanje na kopiju", file: "then_push", title: "Kopija po meri, pa odmah seoba", ...mem(290),
    lead: "Na tuđ tekst treba dopisati jedan znak. <code>to_mut</code> napravi kopiju, a ona je velika tačno koliko i original. Gde onda ide taj znak?",
    pro: "Kratko i ispravno, i s ostaje netaknut", con: "Dva traženja memorije i dva prepisivanja, za jedan nov tekst",
    article: [
      ["Odakle dva bloka", `<p>Prvi traži <code>to_mut</code>, za kopiju. On ne zna da će se nešto dopisivati, pa uzima tačno po meri. Drugi traži <code>push</code>, jer kopija nema slobodnog mesta. Test <code>push_after_to_mut_needs_a_second_block</code> broji oba traženja.</p>`],
      ["Kako sa jednim", `<p>Kad se unapred zna da se tekst produžava, mesto se traži odjednom:</p>
<pre><code>let mut out = String::with_capacity(s.len() + 1);
out.push_str(&amp;s);
out.push('!');
let c: Cow&lt;str&gt; = Cow::Owned(out);</code></pre>
        <p>Isti test potvrđuje da je ovo jedan blok od pet bajtova za reč <code>mapa</code>.</p>`],
      ["Seoba je nacrtana kao nov blok", `<p>Biblioteka traži od alokatora da poveća blok. On sme i da ga proširi na mestu, pa se slova tada ne prepisuju. Slika pokazuje slučaj u kome se sele. Zašto novi kapacitet nije samo za jedan veći, piše na stranici ${page("vec_growth", "Vec growth and reallocation")}.</p>`],
      ["Kada ovo ne smeta", `<p>Kad se dopisuje retko, ili kad se posle prvog dopisuje još mnogo: seoba tada ostavi slobodno mesto, i sledeći znakovi ga koriste.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, cap = Math.max(8, 2 * n), full = `${t}!`, copy = (o) => v("copy", "adresa", { to: "run.c", borrow: true, ...o }), before = v("before", n), small = (o) => letters("c", "slova od c", t, o), old = letters("c", "prvo mesto od c", t, FREED), big = (o) => letters("d", "slova od c", full, { cap, ...o }), c1 = owned("c", n, n, "c"), c2 = owned("c", n + 1, cap, "d");
      return [
        begin("Prazan okvir."),
        { stack: [run(s(n), lent("c", n, "s", ON))], heap: [sl(t)], count: [1, 0], hl: [FROM, WEAR], say: `Polazi se isto kao malopre: jedan tekst i pogled na njega.` },
        { stack: [run(s(n), c1, copy(ON))], heap: [sl(t), small({ on: every(n, "active") })], count: [2, 0], hl: ["let copy: &mut String = c.to_mut();"], say: `Nov blok i prepisana slova. ${code("copy")} pokazuje na ${code("String")} koji sada stoji <b>unutar</b> ${code("c")}, na stack-u.` },
        { stack: [run(s(n), c1, copy(), { ...before, ...BAD })], heap: [sl(t), small()], count: [2, 0], hl: ["let before = copy.capacity();"], say: `Kapacitet je ${code(n)}, isto koliko i slova. Slobodnog mesta nema.` },
        { stack: [run(s(n), { ...c2, ...ON }, copy(), before)], heap: [sl(t), old, big({ on: { [n]: "active" } })], count: [3, 1], hl: [PUSH], say: `Zato se tek napravljen blok odmah napušta. Slova se sele u veći, i tek tu staje ${code("!")}.` },
        { stack: [run(s(n), c2, copy(), before, v("after", cap, FOUND))], heap: [sl(t), old, big()], count: [3, 1], hl: ["let after = copy.capacity();"], say: `Sada je kapacitet ${code(cap)}, pa sledeći znak ne bi tražio ništa. Ali ovaj jedan je platio dva bloka.` },
        { stack: [], heap: [sl(t, FREED), old, letters("d", "drugo mesto od c", full, { cap, ...FREED })], count: [3, 3], answer: `${full} ${n} ${cap}`, hl: ['format!("{c} {before} {after}")'], say: `Tri tražena bloka za dva teksta. Kad se zna da će se dopisivati, bolje je tražiti dovoljno mesta odmah.` },
      ];
    },
  };

  const INTO = "let b: String = ready.into_owned();";
  const intoOwned = {
    id: "into_owned", tab: "4. into_owned", name: "Od Cow do String", file: "into_owned", title: "Isti poziv: jednom kopija, jednom samo predaja", ...mem(330),
    lead: "Rezultat treba da nadživi <code>s</code>, pa od <code>Cow</code>-a mora da nastane <code>String</code>. Od dva poziva <code>into_owned</code>, samo jedan traži memoriju.",
    pro: "Ono što je već svoje se ne kopira", con: "Od pogleda uvek nastane kopija, pa ušteda od Cow-a nestaje",
    article: [
      ["Zašto može bez kopije", `<p><code>into_owned</code> uzima ceo <code>Cow</code>, a ne pogled na njega. Kad je unutra <code>String</code>, tri broja sa stack-a pređu novom vlasniku, i slova niko ne dira. To je isto premeštanje kao na stranici ${page("moves", "Move, clone and copy")}.</p>`],
      ["to_string radi više", `<p><code>c.to_string()</code> samo pozajmljuje <code>c</code>, pa ne sme da mu uzme slova. Zato kopira i <code>Owned</code>. Test <code>into_owned_copies_only_a_view</code> broji blokove za oba poziva.</p>`],
      ["Od sada nema veze sa s", `<p><code>String</code> u tipu nema životni vek. Zato <code>drop(s)</code> prolazi, a sa <code>view</code> umesto <code>a</code> u poslednjem redu ne bi prošao.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, view = (o) => lent("view", n, "s", o), ready = (o) => owned("ready", 3, 3, "r", o), a = (o) => text("a", n, n, "a", o), b = (o) => text("b", 3, 3, "r", o), r = (who, o) => letters("r", `slova od ${who}`, "nov", o), al = (o) => letters("a", "slova od a", t, o), gone = (name) => v(name, "", GONE);
      return [
        begin("Prazan okvir."),
        { stack: [run(s(n), view(ON))], heap: [sl(t)], count: [1, 0], hl: [FROM, VIEW], say: `Tekst i pogled na njega.` },
        { stack: [run(s(n), view(), ready(ON))], heap: [sl(t), r("ready")], count: [2, 0], hl: [READY], say: `Drugi ${code("Cow")} odmah ima svoj tekst. Tip mu je isti kao tip od ${code("view")}.` },
        { stack: [run(s(n), gone("view"), ready(), a(ON))], heap: [sl(t), r("ready"), al({ on: every(n, "active") })], count: [3, 0], hl: ["let a: String = view.into_owned();"], say: `${code("view")} nema šta da preda, jer slova nisu njegova. Zato se traži nov blok i prepisuju se.` },
        { stack: [run(s(n), gone("view"), gone("ready"), a(), b(ON))], heap: [sl(t), r("b"), al()], count: [3, 0], hl: [INTO], say: `${code("ready")} ima svoj ${code("String")} i samo ga preda. Blok je isti, na istoj adresi, a brojač traženja se nije pomerio.` },
        { stack: [run(v("s", "", { moved: "pušteno" }), gone("view"), gone("ready"), a(), b())], heap: [sl(t, FREED), r("b"), al()], count: [3, 1], hl: ["drop(s);"], say: `Original sme da nestane: niko više ne gleda u njega. ${code("a")} ima svoju kopiju.` },
        { stack: [], heap: [sl(t, FREED), r("b", FREED), al(FREED)], count: [3, 3], answer: `${t} nov`, hl: ['format!("{a} {b}")'], say: `Ako se svaki ${code("Cow")} ionako završi sa ${code("into_owned")}, kopija nije izbegnuta, samo je napravljena kasnije.` },
      ];
    },
  };

  const cloning = {
    id: "clone", tab: "5. clone", name: "Kopija Cow-a", file: "cloning", title: "clone zadržava oblik, a cena zavisi od njega", ...mem(350),
    lead: "Struktura sa poljem <code>Cow&lt;str&gt;</code> se kopira, na primer uz <code>#[derive(Clone)]</code>. Da li se prepisuju i slova? Iz tipa se to ne vidi.",
    pro: "Kopija pogleda ne dira heap", con: "Kopija od Owned prepisuje sva slova, a isti red koda to ne pokazuje",
    article: [
      ["Pravilo", `<p>Od <code>Borrowed</code> nastaje <code>Borrowed</code>, sa istom adresom. Od <code>Owned</code> nastaje <code>Owned</code>, sa svojim slovima, jer dva vlasnika istog bloka ne smeju da postoje. Prepisuju se samo slova: slobodno mesto na kraju originala se ne kopira. Sve to je u testu <code>clone_keeps_the_form</code>.</p>`],
      ["Jeftina kopija od Owned", `<p>Ako original ostaje živ dok kopija traje, umesto <code>ready.clone()</code> može <code>Cow::Borrowed(ready.as_ref())</code>. To je pogled na slova koja drži <code>ready</code>, i heap se ne dira.</p>`],
      ["Kad mora mnogo vlasnika", `<p><code>Cow</code> nema brojač, pa ne ume da deli vlasništvo. Za tekst koji treba da drži više njih, bez jednog glavnog, tu je <code>Rc&lt;str&gt;</code>: njegov <code>clone</code> uvek samo uveća brojač. Vidi ${page("shared_strings", "Rc&lt;str&gt;, Box&lt;str&gt; and String")}.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, view = lent("view", n, "s"), ready = owned("ready", 3, 3, "r"), v2 = (o) => lent("view2", n, "s", o), r2 = (o) => owned("ready2", 3, 3, "q", o), r = (o) => letters("r", "slova od ready", "nov", o), q = (o) => letters("q", "slova od ready2", "nov", o), sv = v("same_view", "true", { size: 1 }), sr = v("same_ready", "false", { size: 1 });
      return [
        begin("Prazan okvir."),
        { stack: [run(s(n), { ...view, ...ON }, { ...ready, ...ON })], heap: [sl(t), r()], count: [2, 0], hl: [FROM, VIEW, READY], say: `Isti polazak kao malopre: jedan pogled i jedan vlasnik, oba tipa ${code("Cow<str>")}.` },
        { stack: [run(s(n), view, ready, v2(ON))], heap: [sl(t), r()], count: [2, 0], hl: ["let view2 = view.clone();"], say: `Prepisana su samo 24 bajta sa stack-a. Oba pogleda pokazuju na slova od ${code("s")}.` },
        { stack: [run(s(n), view, ready, v2(), r2(ON))], heap: [sl(t), r(), q({ on: every(3, "active") })], count: [3, 0], hl: ["let ready2 = ready.clone();"], say: `Isti poziv, a sada nastaje nov blok. Da je prepisana samo adresa, isti blok bi na kraju bio oslobođen dvaput.` },
        { stack: [run(s(n), view, ready, v2(), r2(), { ...sv, ...FOUND }, { ...sr, ...BAD })], heap: [sl(t), r(), q()], count: [3, 0], hl: ["let same_view = view2.as_ptr() == view.as_ptr();", "let same_ready = ready2.as_ptr() == ready.as_ptr();"], say: `Adrese slova to potvrđuju: kod pogleda su iste, a kod vlasnika različite.` },
        { stack: [], heap: [sl(t, FREED), r(FREED), q(FREED)], count: [3, 3], answer: "true false", hl: ['format!("{same_view} {same_ready}")'], say: `Pet promenljivih sa tekstom, a tri oslobađanja: ${code("s")}, ${code("ready")} i ${code("ready2")}. Dva pogleda ne oslobađaju ništa.` },
      ];
    },
  };

  const ERR = "E0596: kroz Cow se bez to_mut samo čita", CAPS = "c.make_ascii_uppercase();";
  const wrong = {
    id: "greska", tab: "6. E0596", name: "Izmena bez to_mut", file: "no_to_mut", fails: "E0596", title: "Slova možda nisu njegova", ...mem(270),
    lead: "<code>c</code> je <code>mut</code>, a <code>make_ascii_uppercase</code> ne menja dužinu. Ipak se ne prevodi, jer bi se preko <code>c</code> promenio <code>s</code>.",
    pro: "Tuđa slova ne mogu da se promene slučajno", con: "to_mut mora da se piše i kad je sigurno da je unutra Owned",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0596]: cannot borrow data in dereference of \`Cow&lt;'_, str&gt;\` as mutable</code>, i ispod: <code>trait \`DerefMut\` is required to modify through a dereference, but it is not implemented for \`Cow&lt;'_, str&gt;\`</code>. Za čitanje <code>Cow</code> ima <code>Deref</code>, a za izmenu nema ništa slično.</p>`],
      ["Zašto to nije skriveno", `<p>Izmena može da napravi kopiju celog teksta. Zato mora da se napiše <code>c.to_mut().make_ascii_uppercase()</code>, pa se mesto gde se memorija možda traži vidi u kodu.</p>`],
      ["Ni sa Owned nije drugačije", `<p>Prevodilac ne zna koji je oblik unutra, pa pravilo važi za oba. Drugi primer u <code>lib.rs</code> počinje od <code>Cow::Owned</code> i daje istu grešku. Kad se tekst sigurno menja, <code>Cow</code> nije ni potreban: uzmi <code>String</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, up = t.toUpperCase(), c = (o) => lent("c", n, "s", o);
      return [
        begin("Prazan okvir."),
        { stack: [run(s(n, ON))], heap: [sl(t)], count: [1, 0], hl: [FROM], say: `${code("s")} nije ${code("mut")}: njegov tekst ne treba da se menja.` },
        { stack: [run(s(n), c(ON))], heap: [sl(t)], count: [1, 0], hl: [WEAR], say: `${code("c")} jeste ${code("mut")}, ali se to odnosi na njegova 24 bajta na stack-u, a ne na slova.` },
        { stack: [run(s(n), c(BAD))], heap: [sl(t)], count: [1, 0], error: ERR, hl: [CAPS], say: `Za izmenu slova treba ${code("&mut str")}, a ${code("Cow")} daje samo ${code("&str")}. Prevodilac staje.` },
        { stack: [run(s(n, BAD), c())], heap: [sl(up, { on: every(n, "compare") })], count: [1, 0], error: ERR, answer: "ne prevodi se: E0596", hl: ['format!("{c} {s}")'], say: `Da se prevede, velika slova bi dobio i ${code("s")}, a njega u tom redu niko ne pominje.` },
      ];
    },
  };

  LC.start({
    title: "Cow in memory", group: "Smart pointers", home: "memory/index.html", strict: true,
    summary: "Isti tip jednom pokazuje na tuđa slova, a jednom drži svoja: šta je na stack-u, kada nastane drugi blok, i šta rade to_mut, into_owned i clone.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Dve donje crte", values: { text: "a_b_c" } }, { label: "Nijedna", values: { text: "mapa" } }, { label: "Na početku", values: { text: "_x" } }],
      parse({ text }) {
        if (!/^[a-z_]{1,6}$/.test(text.trim())) throw new Error("Od 1 do 6 znakova: mala slova bez kvačica i donja crta; svaki je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcd__"[Math.floor(rnd() * 6)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { oblici: "true 24 24", to_mut: `${t.replaceAll("_", "-")} ${t.includes("_")}`, push: `${t}! ${t.length} ${Math.max(8, 2 * t.length)}`, into_owned: `${t} nov`, clone: "true false", greska: "ne prevodi se: E0596" }[id],
    },
    scenes: [forms, onWrite, thenPush, intoOwned, cloning, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Čija su slova, piše u promenljivoj",
      verdict: () => `<p><code>Cow&lt;str&gt;</code> je na stack-u uvek 24 bajta. Da li iza njega stoji poseban blok, i ko ga oslobađa, zavisi od oblika koji je trenutno unutra.</p>
        <table><thead><tr><th>poziv</th><th>kad je Borrowed</th><th>kad je Owned</th></tr></thead><tbody>
        <tr><td>čitanje</td><td>ništa</td><td>ništa</td></tr>
        <tr><td><code>to_mut()</code></td><td>nov blok, postaje Owned</td><td>ništa</td></tr>
        <tr><td><code>into_owned()</code></td><td>nov blok</td><td>predaje svoj</td></tr>
        <tr><td><code>clone()</code></td><td>ništa, opet pogled</td><td>nov blok</td></tr>
        <tr><td><code>to_string()</code></td><td>nov blok</td><td>nov blok</td></tr>
        <tr><td>kraj života</td><td>ništa</td><td>oslobađa blok</td></tr></tbody></table>
        <p>U tabeli je šta se dešava na heap-u; svaki red osim čitanja i kraja života ima test koji broji blokove.</p>`,
      article: [
        ["Kad je prostiji oblik bolji", `<ul><li><b>Tekst se menja uvek.</b> Kopija je tada sigurna, pa <code>Cow</code> samo dodaje pitanje čiji je. Uzmi <code>String</code>, i odmah traži dovoljno mesta.</li>
          <li><b>Tekst se ne menja nikad.</b> <code>&amp;str</code> je 16 bajtova umesto 24, i nema šta da se proverava.</li>
          <li><b>Rezultat se uvek čuva duže od ulaza.</b> Svaki pogled na kraju prođe kroz <code>into_owned</code>, pa kopija nastane svejedno.</li></ul>
          <p>Vreme ovde nije mereno; tvrdnje su o broju blokova i bajtova.</p>`],
        ["Cow i Rc::make_mut", `<p>Oba odlažu kopiju do prve izmene, ali na različita pitanja. <code>Cow</code> pita da li su slova njegova, i odgovor čita iz oznake na stack-u. <code>Rc::make_mut</code> pita da li ima još vlasnika, i odgovor čita iz brojača na heap-u; o tome je ${page("rc_make_mut", "Rc::make_mut and copy on write")}.</p>`],
        ["Nije samo za tekst", `<p><code>Cow&lt;[T]&gt;</code> ima oblike <code>&amp;[T]</code> i <code>Vec&lt;T&gt;</code>, a <code>Cow&lt;Path&gt;</code> <code>&amp;Path</code> i <code>PathBuf</code>. I oni su na ovom prevodiocu po 24 bajta, a tako je i <code>Option&lt;Cow&lt;str&gt;&gt;</code>; proverava test <code>sizes_on_the_stack</code>.</p>`],
        ["Povezane stranice", `<ul><li>${page("../rust_patterns/cow", "<b>Cow instead of always cloning</b>")}: kada ga uzeti, i kako izgleda potpis funkcije.</li>
          <li>${page("string_slices", "<b>String, &amp;str and bytes</b>")}: dva oblika od kojih je sastavljen.</li>
          <li>${page("enum_size", "<b>Option and enum size</b>")}: gde stane oznaka varijante.</li>
          <li>${page("static_memory", "<b>Static memory</b>")}: pogled na tekst koji je deo programa, za <code>Cow&lt;'static, str&gt;</code>.</li>
          <li>${page("shared_strings", "<b>Rc&lt;str&gt;, Box&lt;str&gt; and String</b>")}: kad isti tekst ima više vlasnika.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/borrow/enum.Cow.html" target="_blank" rel="noopener">std::borrow::Cow</a>, <a href="https://doc.rust-lang.org/std/borrow/enum.Cow.html#method.to_mut" target="_blank" rel="noopener">to_mut</a>, <a href="https://doc.rust-lang.org/std/borrow/enum.Cow.html#method.into_owned" target="_blank" rel="noopener">into_owned</a> i <a href="https://doc.rust-lang.org/error_codes/E0596.html" target="_blank" rel="noopener">E0596</a>.</p>`],
      ],
    },
  });
})();
