// Small string optimization: memorija i bajtovi, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, FREED = { freed: true };
  const START = "pub fn run(text: &str) -> String {", MAIL = "@primer.test", ROOM = 15;
  const pic = (top, rows) => ({ height: top + 34 + rows * 52, draw: (f) => [...LC.memory(f, top), ...LC.byteRows(f.bytes, top)] });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const page = (name, t) => `<a href="../${name}/index.html">${t}</a>`;
  const some = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "bajt" : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? "bajta" : "bajtova"}`;
  const fits = (t) => t.length <= ROOM;

  /** Promenljiva tipa Small: ili su slova u njoj, ili pokazuje na blok `to`. */
  const small = (name, t, o = {}, cap = t.length, to = "h") => (fits(t) && !o.heap ? v(name, `Inline, len ${t.length}`, { size: 24, ...o }) : v(name, `ptr, len ${t.length}, cap ${cap}`, { size: 24, to, ...o, heap: undefined }));
  const letters = (t, o = {}, cap = t.length, id = "h", title = "slova") => (cap > 18 ? { id, title: `${title}: ${t.length} od ${cap} bajta`, text: `„${t}“`, ...o } : { id, title, cells: [...t], cap, ...o });
  const three = (name, state) => ({ name, fields: ["kapacitet", "adresa", "dužina"].map((t) => ({ t, size: 8, state })) });
  /** Bajtovi jedne vrednosti Small; `hot` je mesto od kog su slova nova. */
  const inside = (name, t, { state, hot = t.length } = {}) => (fits(t) ? { name, fields: [{ t: "oznaka", size: 8, state }, { t: String(t.length), size: 1, state: state ?? (hot < t.length ? "active" : undefined) }, ...[...t].map((c, i) => ({ t: c, size: 1, state: i >= hot ? "active" : state })), ...(t.length < ROOM ? [{ pad: ROOM - t.length }] : [])] } : three(name, state));
  const step = (stack, heap, count, bytes, hl, say, o = {}) => ({ stack, heap, count, bytes, hl: [hl].flat(), say, ...o });
  const begin = (say) => step([run()], [], [0, 0], [], START, say);

  // ---------- 1. String ----------
  const plain = {
    id: "string", tab: "1. String", name: "String", file: "plain", title: "24 bajta da bi se našlo nekoliko slova", ...pic(200, 1),
    lead: "Kratko ime u <code>String</code>-u: na stack-u tri broja, a na heap-u poseban blok u kome je manje bajtova nego u ta tri broja.",
    pro: "Jedan oblik za svaku dužinu, i slova pri premeštanju ostaju gde jesu", con: "I za jedno slovo se traži blok na heap-u",
    article: [
      ["Pitanje", `<p>${code("String")} na stack-u ima 24 bajta, i u njima nema nijednog slova. Ime od šest slova bi u ta 24 bajta stalo četiri puta. Može li tekst da stoji baš tu, bez heap-a?</p>`],
      ["Zašto String iz std to ne radi", `<p>Dokumentacija kaže da je ${code("String")} sastavljen od ${doc("std/string/struct.String.html#representation", "pokazivača, dužine i kapaciteta")}, i da je blok uvek na heap-u. Iznutra je to ${code("Vec<u8>")}, a za njega izričito piše da neće praviti ${doc("std/vec/struct.Vec.html#guarantees", "takvo skraćivanje")}. Dva razloga stoje na istom mestu: bilo bi teže ispravno pisati ${code("unsafe")} kod, jer sadržaj pri premeštanju ne bi ostao na istoj adresi, i svaki pristup bi plaćao još jedno grananje.</p>`],
      ["Prazan tekst je izuzetak", `<p>${code("String::new()")} i ${code('String::from("")')} ne traže ništa. Već jedno slovo traži blok. Oba slučaja proverava test <code>std_string_always_asks</code>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, s = (o) => v("s", `ptr, len ${n}, cap ${n}`, { to: "h", ...o });
      return [
        begin(`Treba zapamtiti kratak tekst i videti koliko mesta zauzima, i gde.`),
        step([run(s(ON))], [letters(t, ON)], [1, 0], [three("s")], "let s = String::from(text);", `Traži se blok od ${some(n)} i u njega idu slova. U promenljivoj su adresa, dužina i kapacitet. Traka ispod slike pokazuje sva 24 njena bajta: nijedno slovo nije među njima.`),
        step([run(s(), v("here", 24, ON))], [letters(t)], [1, 0], [three("s", "active")], "let here = size_of_val(&s);", `Sama promenljiva zauzima 24 bajta. Taj broj je isti za svaki tekst.`),
        step([run(s(), v("here", 24), v("there", n, ON))], [letters(t, ON)], [1, 0], [three("s")], "let there = s.capacity();", `Na heap-u je još ${some(n)}. Uz to ide i jedno traženje, jedno oslobađanje i skok po adresi pri svakom čitanju.`),
        step([], [letters(t, FREED)], [1, 1], [], 'format!("{s}: {here} + {there}")', `Blok se oslobađa. ${n <= ROOM ? "Slova je bilo manje nego bajtova kojima se do njih dolazi." : "Ovaj tekst je duži, i za njega je ovakav raspored razuman."}`, { answer: `${t}: 24 + ${n}` }),
      ];
    },
  };

  // ---------- 2. Small ----------
  const inline = {
    id: "u_vrednosti", tab: "2. Slova u vrednosti", name: "Small", file: "inline", title: "Ista 24 bajta, a u njima slova", ...pic(260, 1),
    lead: "<code>Small</code> je enum sa dva oblika. Do 15 bajtova slova stoje u samoj vrednosti. Duži tekst ide u običan <code>String</code>.",
    pro: "Kratak tekst ne traži heap, a tip nije veći od String-a", con: "Svako čitanje prvo mora da pita koji je oblik",
    article: [
      ["Zašto baš 15", `<p>${code("String")} ima vrednosti koje kapacitet nikad ne uzima, pa prevodilac jednu od njih koristi kao oznaku za ${code("Inline")}. Isto to radi ${page("enum_size", "Option oko Box-a")}. Oznaka zauzme prvih osam bajtova, a ostaje ih 16: jedan za dužinu i 15 za slova. Čim se traži jedan bajt više, ceo tip poraste:</p>
        <table><thead><tr><th>mesta za slova</th><th>veličina vrednosti</th></tr></thead><tbody><tr><td>15</td><td>24</td></tr><tr><td>16 do 30</td><td>32</td></tr><tr><td>31</td><td>40</td></tr></tbody></table>
        <p>Granice proverava test <code>sizes_from_the_page</code>. Raspored bajtova sa slike je pročitan testom <code>the_bytes_on_the_picture</code>. Prevodilac ga ne obećava, pa program sme da se osloni samo na ${code("match")}.</p>`],
      ["Zašto se piše i dužina", `<p>Iza slova su nule, ali nula je i ispravan znak u tekstu. Bez dužine se ne bi znalo da li je tekst kraći, ili se završava znakom ${code("\\0")}. Dovoljan je jedan bajt, jer dužina ne prelazi 15.</p>`],
      ["Granica je u bajtovima", `<p>Reč sa 15 slova staje samo ako je svako slovo jedan bajt. Slovo š zauzima dva; vidi ${page("utf8_chars", "stranicu o UTF-8")}.</p>`],
      ["Cena čitanja", `<p>${code("as_str")} prvo gleda oblik. U obliku ${code("Inline")} ovde se još proverava i da su bajtovi ispravan UTF-8, jer je ${code("from_utf8")} jedini put bez ${code("unsafe")}. Ta provera nikad ne padne, pošto u ${code("Small")} ulazi samo ceo ${code("&str")}. Sa takvim obećanjem provera sme i da se preskoči, uz ${code("unsafe")} i dokaz.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, short = fits(t), h = (o) => (short ? [] : [letters(t, o)]), c = short ? 0 : 1, s = (o) => small("s", t, o), L = "let s = Small::new(text);", vars = [v("here", 24), v("there", short ? 0 : n)];
      return [
        begin(`Isti posao, sa drugim tipom. Prvo se gleda dužina teksta.`),
        ...(short ? [
          step([run(), { name: "new", vars: [v("n", n, ON)] }], [], [0, 0], [], "if n > 15 {", `Bajtova je ${n}, a granica je 15. Tekst staje, i blok na heap-u se ne traži.`),
          step([run(s(ON))], [], [0, 0], [inside("s", t, { hot: 0 })], [L, "buf[..n].copy_from_slice(text.as_bytes());", "Small::Inline { len: n as u8, buf }"], `Slova su upisana <b>u samu promenljivu</b>, od bajta 9. Ispred njih je dužina, a na početku oznaka da je ovo oblik ${code("Inline")}. Strelice nema, jer nema ni bloka.`),
        ] : [
          step([run(), { name: "new", vars: [v("n", n, BAD)] }], [], [0, 0], [], "if n > 15 {", `Bajtova je ${n}, a granica je 15. Jedan previše, i ne može ni delom da stane.`),
          step([run(s(ON))], h(ON), [1, 0], [inside("s", t, ON)], [L, "return Small::Heap(String::from(text));"], `Oblik je ${code("Heap")}, a u njemu običan ${code("String")}. Bajtovi su isti kao u prvom programu: ispravan kapacitet ujedno znači „ovo nije ${code("Inline")}“.`),
        ]),
        step([run(s(), v("here", 24, ON))], h(), [c, 0], [inside("s", t, ON)], "let here = size_of_val(&s);", `Vrednost ima 24 bajta, isto koliko i ${code("String")}. Za drugi oblik se nije platilo nijednim bajtom.`),
        step([run(s(), vars[0], { ...vars[1], ...ON })], h(ON), [c, 0], [inside("s", t)], short ? "Small::Inline { .. } => 0," : "Small::Heap(h) => h.capacity(),", short ? `Na heap-u nema ničega.` : `Na heap-u je ${some(n)}, kao i kod ${code("String")}-a. Dugačak tekst ovim nije ništa dobio.`),
        step([run(s(FOUND), ...vars), { name: "as_str", vars: [v("self", "adresa", { to: "run.s", borrow: true, ...ON })] }], h(FOUND), [c, 0], [inside("s", t, short ? { hot: 0 } : {})], short ? ["let used = &buf[..*len as usize];", "std::str::from_utf8(used)"] : "Small::Heap(h) => h,", short ? `Za ispis treba ${code("&str")}. Oblik je ${code("Inline")}, pa pogled vodi u samu promenljivu: od bajta 9, dužine ${n}.` : `Za ispis treba ${code("&str")}. Oblik je ${code("Heap")}, pa se dalje ide po adresi iz ${code("String")}-a.`),
        step([], h(FREED), [c, c], [], 'format!("{}: {here} + {there}", s.as_str())', short ? `Kraj funkcije. Okvir nestaje i slova sa njim. Nije bilo nijednog traženja, pa ni oslobađanja.` : `Kraj funkcije. Blok oslobađa ${code("String")} koji je bio unutra.`, { answer: `${t}: 24 + ${short ? 0 : n}` }),
      ];
    },
  };

  // ---------- 3. dopisivanje ----------
  const growing = {
    id: "dopisivanje", tab: "3. Dopisivanje", name: "Dopisivanje", file: "growing", title: "Šesnaesti bajt menja oblik", ...pic(290, 1),
    lead: "Na ime se dopisuje <code>@primer.test</code>, još 12 bajtova. Ako zbir pređe 15, slova iz promenljive moraju da odu na heap.",
    pro: "Pozivalac ne vidi prelaz, a tekst sme da bude bilo koje dužine", con: "Pri prelazu se prepisuju sva dotadašnja slova",
    article: [
      ["Tri puta kroz isti red", `<ul><li><b>Staje:</b> slova se dopišu iza postojećih i promeni se dužina. Bez heap-a.</li><li><b>Ne staje više:</b> nov blok, prepisuje se staro, pa novo, i vrednost menja oblik.</li><li><b>Već je na heap-u:</b> posao preuzima ${code("String")}, sa svojim pravilima rasta.</li></ul><p>Probaj sva tri primera iz menija. Broj traženja za svaki proverava test <code>blocks_while_growing</code>.</p>`],
      ["Nazad se ne vraća samo", `<p>Kad je vrednost jednom ${code("Heap")}, nijedan red u ovom kodu je ne vraća u ${code("Inline")}, čak ni ako se tekst kasnije skrati. Povratak bi značio novo prepisivanje i oslobađanje bloka, a tekst koji raste i skraćuje se oko granice bi to radio stalno.</p>`],
      ["Koliko mesta tražiti", `<p>Ovde se traži tačno po meri. Ako se posle dopisuje još, već sledeći znak traži nov blok, i to pokazuje test <code>a_second_push_moves_again</code>. Tip kome se tekst gradi deo po deo treba da traži više odjednom. Tada je često još bolje graditi u ${code("String")}-u, a u ${code("Small")} staviti gotov tekst.</p>`],
      ["Zašto je *self = dozvoljeno", `<p>${code("self")} je pozajmljen kao ${code("&mut")}, pa se cela vrednost sme zameniti drugom. ${code("len")} i ${code("buf")} se posle prepisivanja više ne koriste, i zato pozajmica koju je napravio ${code("match")} tu već prestaje.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, all = t + MAIL, m = all.length, PUSH = "s.push_str(\"@primer.test\");", self = (o) => v("self", "adresa", { to: "run.s", borrow: true, ...o }), was = fits(t);
      const push = (...vars) => ({ name: "push_str", vars: [self(), ...vars] }), f = [begin(`Kreće se od kratkog teksta, a na njega se dopisuje još 12 bajtova.`)];
      f.push(step([run(small("s", t, ON))], was ? [] : [letters(t)], [was ? 0 : 1, 0], [inside("s", t)], "let mut s = Small::new(text);", was ? `${some(n)}: slova su u promenljivoj. Slobodno je još ${15 - n}.` : `${some(n)}, pa je tekst od početka na heap-u.`));
      let moved = true, blocks = 1, cap = m, old = [];
      if (!was) {
        cap = Math.max(2 * n, m); blocks = 2; old = [letters(t, FREED, n, "h", "staro mesto")];
        f.push(step([run(small("s", all, ON, cap, "h2")), push()], [...old, letters(all, ON, cap, "h2")], [2, 1], [inside("s", all, ON)], [PUSH, "Small::Heap(h) => h.push_str(more),"], `Oblik je ${code("Heap")}, pa posao preuzima ${code("String")}. Mesta nema, i on se seli u veći blok, od ${some(cap)}. Od ${code("Small")}-a ovde nema nikakve koristi.`));
      } else {
        const over = m > ROOM;
        f.push(step([run(small("s", t)), push(v("new", `${n} + 12 = ${m}`, over ? BAD : ON))], [], [0, 0], [inside("s", t)], [PUSH, "let new = old + more.len();", "if new <= 15 {"], over ? `Bilo bi ih ${m}, a mesta je 15. Ne može deo teksta da ostane ovde, a deo da ode: ${code("&str")} mora da gleda u bajtove koji su zaredom.` : `Biće ih ${m}, a mesta je 15. ${m === ROOM ? "Staje, do poslednjeg bajta." : "Staje."}`));
        if (over) {
          const out = (o) => v("out", `ptr, len ${o.len}, cap ${m}`, { to: "h", ...ON });
          f.push(step([run(small("s", t)), push(v("new", m), out({ len: 0 }))], [letters("", {}, m)], [1, 0], [inside("s", t)], "let mut out = String::with_capacity(new);", `Traži se blok za ceo novi tekst. ${code("s")} još nije dirnut.`));
          f.push(step([run(small("s", t)), push(v("new", m), out({ len: m }))], [letters(all, { on: Object.fromEntries([...t].map((_, i) => [i, "active"])) }, m)], [1, 0], [inside("s", t, { hot: 0 })], ["out.push_str(self.as_str());", "out.push_str(more);"], `Prepisuju se slova iz promenljive, pa iza njih dopisano. ${n === 1 ? "Prvo slovo postoji" : `Prvih ${n} slova postoji`} na trenutak na dva mesta.`));
          f.push(step([run(small("s", all, ON)), push(v("new", m), v("out", "", { moved: true }))], [letters(all)], [1, 0], [inside("s", all, ON)], "*self = Small::Heap(out);", `Vrednost menja oblik. Bajtovi u kojima su bila slova sada su adresa i dužina. Vlasnik bloka je ${code("s")}.`));
        } else {
          moved = false; blocks = 0;
          f.push(step([run(small("s", all, ON)), push(v("new", m))], [], [0, 0], [inside("s", all, { hot: n })], ["buf[old..new].copy_from_slice(more.as_bytes());", "*len = new as u8;"], `Slova su dopisana iza postojećih, i dužina je sada ${m}. Heap nije dirnut.`));
        }
      }
      const to = was ? "h" : "h2", heap = (o) => (moved ? [...old, letters(all, o, cap, to)] : []);
      f.push(step([run(small("s", all, {}, cap, to), v("moved", moved, ON))], heap(), [blocks, blocks ? blocks - 1 : 0], [inside("s", all)], "let moved = matches!(s, Small::Heap(_));", moved ? `Od sada je ovo običan ${code("String")} sa oznakom. Ni skraćivanje teksta ga ne bi samo vratilo nazad.` : `Oblik je i dalje ${code("Inline")}. Već sledeće slovo bi ga promenilo.`));
      f.push(step([], heap(FREED), [blocks, blocks], [], 'format!("{} {moved}", s.as_str())', moved ? `Traženja: ${blocks}. ${was ? "Isti red koda za kraće ime ne bi tražio nijedno." : ""}` : `Dva teksta spojena, a heap nije korišćen.`, { answer: `${all} ${moved}` }));
      return f;
    },
  };

  // ---------- 4. niz ----------
  const many = {
    id: "niz", tab: "4. Niz kratkih", name: "Niz kratkih tekstova", file: "many", title: "Jedan blok umesto četiri", ...pic(230, 3),
    lead: "Ovde ideja ima smisla: mnogo kratkih tekstova u jednom nizu. Slova su u samom nizu, pa se za svaki element ne traži poseban blok.",
    pro: "Kratki tekstovi i njihova slova su jedan do drugog", con: "Svaki element drži 24 bajta i kad su mu tri slova",
    article: [
      ["Isto sa String-om", `<p>${code("Vec<String>")} sa ova tri kratka teksta traži četiri bloka: jedan za niz i po jedan za svaka slova. Ovde je jedan. Oba broja proverava test <code>a_list_is_one_block</code>, a kako izgleda onaj sa četiri je na stranici ${page("vec_of_strings", "Vec of Strings")}.</p>`],
      ["Ko se izdvoji", `<p>Jedan dugačak tekst dobije svoj blok, a ostali to ne osete. Zato je važno kakvih je tekstova <b>najviše</b>, a ne koliki je najduži. Probaj primer sa 16 slova.</p>`],
      ["Kada je i ovo previše", `<p>Za reči od tri slova 24 bajta su mnogo. Ako se niz posle ne menja, jedan ${code("String")} sa svim slovima i niz početaka ima dva bloka i ne troši prazna mesta. Ako se iste reči ponavljaju, bolje je da se dele: ${page("shared_strings", "Rc&lt;str&gt;, Box&lt;str&gt; and String")}.</p>`],
      ["Rast niza seli i slova", `<p>Kad ${code("Vec")} pređe u veći blok, prepisuje svoje elemente, po 24 bajta. To je isto kao za ${code("String")}, samo što su ovde u tim bajtovima i slova. Zato se menja i njihova adresa, i to je poslednji program.</p>`],
    ],
    frames({ text: t }) {
      const words = [t, "tri", "niz"], sum = words.join("").length, short = fits(t), c = short ? 1 : 2, names = words.map((_, i) => `list[${i}]`);
      const list = (o) => v("list", "ptr, len 3, cap 3", { to: "v", ...o }), rows = (hot) => words.map((w, i) => inside(names[i], w, i === hot ? ON : {}));
      const heap = (o = {}, p = {}) => [{ id: "v", title: "niz list: 3 × 24 = 72 bajta", text: words.map((w) => (fits(w) ? w : "adresa")).join(" | "), ...(short || o.freed ? {} : { to: "h" }), ...o }, ...(short ? [] : [letters(t, p)])];
      const f = [begin(`Tri kratke oznake u nizu. Koliko blokova na heap-u to traži?`),
        step([run(list(ON))], heap(ON), [c, 0], rows(), ["let list = vec![", "Small::new(text),"], short ? `Jedan blok, od 72 bajta. U njemu su sva tri elementa, <b>sa slovima</b>. Traka pokazuje svaki element posebno.` : `Dva bloka. Prvi tekst je prešao granicu i ima svoj, a druga dva su sa slovima u samom nizu.`)];
      let total = 0;
      words.forEach((w, i) => { total += w.length; f.push(step([run(list(), v("total", total, ON)), { name: "byte_len", vars: [v("self", "adresa", { to: "v", borrow: true })] }], heap(), [c, 0], rows(i), fits(w) ? ["total += s.byte_len();", "Small::Inline { len, .. } => *len as usize,"] : ["total += s.byte_len();", "Small::Heap(h) => h.len(),"], i === 0 ? `${code(names[i])}: prvo se gleda oblik, pa se odatle čita dužina, ${w.length}. ${fits(w) ? "Sve je u istom bloku." : "I ona je u nizu; po slova bi se išlo na drugo mesto."}` : `${code(names[i])}: sledeća 24 bajta, dužina ${w.length}. Opet isto pitanje o obliku.`)); });
      f.push(step([], heap(FREED, FREED), [c, c], [], 'format!("bajtova: {total}")', short ? `Jedno traženje i jedno oslobađanje za sva tri teksta.` : `Dva oslobađanja: blok dugačkog teksta, pa niz.`, { answer: `bajtova: ${sum}` }));
      return f;
    },
  };

  // ---------- 5. slova se sele ----------
  const ERR = "E0505: s se premešta, a view još gleda u njega";
  const moved = {
    id: "greska", tab: "5. E0505", name: "Pogled na odseljena slova", file: "moved_away", fails: "E0505", title: "Premeštanje nosi i slova", ...pic(270, 1),
    lead: "Kod <code>String</code>-a premeštanje ne pomera slova. Kod oblika <code>Inline</code> slova su deo vrednosti, pa odu sa njom. Pogled na njih bi ostao da gleda u napušteno mesto.",
    pro: "Isto pravilo pokriva oba oblika, bez posebnog slučaja", con: "Kod koji pamti adresu slova sa ovim tipom ne radi",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0505]: cannot move out of \`s\` because it is borrowed</code>. Ista poruka stiže i za ${code("String")}. Tamo bi slova ostala na istoj adresi, ali prevodilac gleda samo potpis ${code("as_str")}: rezultat gleda u ${code("self")}, a gde tačno, ne zna.</p>`],
      ["Provereno", `<p>Test <code>a_move_takes_the_letters_along</code> poredi adresu prvog slova pre i posle premeštanja na heap, u ${code("Box")}. Kod ${code("String")}-a je ista. Kod ${code("Small")}-a je ista samo u obliku ${code("Heap")}.</p>`],
      ["Kome ovo zaista smeta", `<p>Kodu sa sirovim pokazivačima, koji računa da slova stoje dok god postoji vlasnik. To važi za ${code("String")}, i baš zato se u dokumentaciji ${code("Vec")}-a navodi kao razlog da toga u std nema. Zamena jednog tipa drugim tada pokvari program bez poruke; vidi ${page("self_reference", "strukturu koja gleda u sebe")}.</p>`],
      ["Kako se popravlja", `<p>Pogled se pravi posle premeštanja: ${code("let view = list[0].as_str();")}. Ako tekst treba nezavisno od niza, kopira se.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, short = fits(t), L = "let list = vec![s];", view = (o) => v("view", `ptr, len ${n}`, { to: short ? "run.s" : "h", borrow: true, ...o }), h = short ? [] : [letters(t)], c = short ? 0 : 1;
      const block = (o = {}) => ({ id: "v", title: "niz list: 1 × 24 bajta", text: short ? t : "adresa, dužina, kapacitet", ...(short ? {} : { to: "h" }), ...o }), gone = v("s", "", { moved: true, size: 24 });
      return [
        begin(`Tekst, pogled na njega, i onda premeštanje u niz.`),
        step([run(small("s", t, ON))], h, [c, 0], [inside("s", t)], "let s = Small::new(text);", short ? `Slova su u promenljivoj ${code("s")}.` : `Tekst je dugačak, pa su slova na heap-u.`),
        step([run(small("s", t), view(ON))], h, [c, 0], [inside("s", t, { hot: 0 })], "let view = s.as_str();", short ? `${code("view")} pokazuje <b>na stack</b>, u sredinu promenljive ${code("s")}.` : `${code("view")} pokazuje na slova, na heap-u.`),
        step([run({ ...small("s", t), ...BAD }, view())], h, [c, 0], [inside("s", t)], L, `Vrednost treba da pređe u niz, a ${code("view")} se čita i posle toga. Prevodilac staje ovde.`, { error: ERR }),
        step([run(gone, v("list", "ptr, len 1, cap 1", { to: "v" }), view({ bad: short, ...(short ? BAD : {}) }))], [...h, block(ON)], [c + 1, 0], [inside("list[0]", t, ON)], L, short ? `Da se prevede: 24 bajta su prepisana u niz, a sa njima i slova. ${code("view")} i dalje gleda u ${code("s")}, gde više nema vrednosti.` : `Da se prevede: u niz bi prešla samo adresa, a slova bi ostala gde jesu. Ovaj put bi ${code("view")} bio ispravan, ali to zavisi od dužine teksta.`, { error: ERR }),
        step([run(gone, v("list", "ptr, len 1, cap 1", { to: "v" }), view({ bad: short, ...BAD }))], [...h, block()], [c + 1, 0], [inside("list[0]", t)], 'format!("{} {view}", list.len())', short ? `Ovde bi se čitalo sa napuštenog mesta. Možda bi slova još bila tu, a možda ne.` : `Prevodilac dužinu ne zna unapred, pa pravilo mora da važi za oba oblika.`, { error: ERR, answer: "ne prevodi se: E0505" }),
      ];
    },
  };

  LC.start({
    title: "Small string optimization", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Kratak tekst u samoj vrednosti, bez heap-a: sopstveni tip od 24 bajta, prelaz na heap kod šesnaestog, i zašto se slova tada sele.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 18 }],
      presets: [{ label: "Šest slova: staje, a posle dopisivanja ne", values: { text: "marija" } }, { label: "Tri slova: staje i posle dopisivanja", values: { text: "ana" } }, { label: "Šesnaest: odmah na heap-u", values: { text: "aleksandra.savic" } }],
      parse({ text }) {
        if (!/^[a-z.]{1,16}$/.test(text.trim())) throw new Error("Od 1 do 16 malih slova bez kvačica, ili tačaka; svako je tada jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 16) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { string: `${t}: 24 + ${t.length}`, u_vrednosti: `${t}: 24 + ${t.length > 15 ? t.length : 0}`, dopisivanje: `${t}@primer.test ${t.length > 3}`, niz: `bajtova: ${t.length + 6}`, greska: "ne prevodi se: E0505" }[id],
    },
    scenes: [plain, inline, growing, many, moved],
    compare: {
      tab: "Pravila", verdictTitle: "Za mnogo kratkih tekstova koji se ne dopisuju",
      verdict: () => `<table><thead><tr><th></th><th>String</th><th>Small</th></tr></thead><tbody>
        <tr><td>veličina vrednosti</td><td>24</td><td>24</td></tr>
        <tr><td>blokova za tekst do 15 bajtova</td><td>1</td><td>0</td></tr>
        <tr><td>blokova za duži tekst</td><td>1</td><td>1</td></tr>
        <tr><td>pri svakom čitanju</td><td>skok po adresi</td><td>grananje, pa ponekad i skok</td></tr>
        <tr><td>adresa slova posle premeštanja</td><td>ista</td><td>kod kratkog druga</td></tr></tbody></table>
        <p>Podrazumevano uzmi ${code("String")}. Kratak oblik ima smisla kad se vidi da program troši vreme ili memoriju na veliki broj malih tekstova: ključeve, oznake, reči. Vreme na ovoj stranici nije mereno, izmeren je samo broj blokova.</p>`,
      article: [
        ["Gde ne pomaže", `<ul><li><b>Tekstovi su uglavnom duži od granice.</b> Svaki tada ima blok kao i ranije, a uz njega i grananje.</li><li><b>Tekst se gradi deo po deo.</b> Na granici se sve prepiše, a zatim raste kao običan ${code("String")}.</li><li><b>Tekst se samo čita.</b> Tada je dovoljan ${code("&str")}, i nema nijedne kopije.</li><li><b>Biblioteka traži String.</b> Pretvaranje ${code("Inline")} oblika u ${code("String")} traži blok koji je izbegnut.</li></ul>`],
        ["Gotov paket umesto svog", `<p>Ovaj tip je za učenje. ${`<a href="https://docs.rs/compact_str/latest/compact_str/" target="_blank" rel="noopener">compact_str</a>`} po svojoj dokumentaciji u ista 24 bajta na 64-bitnom računaru smešta do 24 bajta teksta. Tamo oznaka i dužina dele poslednji bajt sa samim tekstom. Za to treba ${code("unsafe")} i ručno zadat raspored, a naš enum to ostavlja prevodiocu i gubi devet bajtova. Paket nije meren ovde.</p>`],
        ["Isto za druge nizove", `<p>Ideja nije vezana za tekst: nekoliko elemenata u samoj vrednosti, a heap tek kad ih bude više. Kad se zna da ih nikad neće biti više, dovoljan je običan ${page("array_vec_slice", "niz stalne veličine")}, bez drugog oblika i bez grananja.</p>`],
        ["Povezane stranice", `<ul><li>${page("string_slices", "<b>String, &amp;str and bytes</b>")}: vlasnik i pogled, od kojih je sve ovo napravljeno.</li><li>${page("shared_strings", "<b>Rc&lt;str&gt;, Box&lt;str&gt; and String</b>")}: druga dva načina da tekst košta manje.</li><li>${page("enum_size", "<b>Option and enum size</b>")}: odakle prevodiocu besplatna oznaka.</li><li>${page("cow_memory", "<b>Cow in memory</b>")}: isti trik sa kapacitetom, a drugi oblik je pogled.</li><li>${page("vec_of_strings", "<b>Vec of Strings</b>")}: niz u kome svaki tekst ima svoj blok.</li><li><a href="../string_building/index.html"><b>String building</b></a>: koliko blokova traži tekst koji se sastavlja.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/string/struct.String.html#representation", "String: Representation")}, ${doc("std/vec/struct.Vec.html#guarantees", "Vec: Guarantees")} i ${doc("error_codes/E0505.html", "E0505")}.</p>`],
      ],
    },
  });
})();
