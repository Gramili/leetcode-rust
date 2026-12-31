// String building: isti tekst sastavljen na pet načina, sa brojem zahteva za memoriju. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, FREED = { freed: true }, START = "pub fn run(text: &str) -> String {";
  const str = (name, t, cap, to, o) => v(name, `ptr, len ${t.length}, cap ${cap}`, { ...(cap ? { to } : {}), ...o });
  const cells = (t) => [...t].map((c) => (c === " " ? "␣" : c));
  const span = (from, to) => Object.fromEntries(Array.from({ length: to - from }, (_, i) => [from + i, "active"]));
  const block = (id, title, t, cap, o) => ({ id, title: `${title}, mesto za ${cap}`, cells: cells(t), cap, ...o });
  const back = (t, cap, to) => [{ name: "pozivalac", vars: [str("rezultat", t, cap, to, { state: "found" })] }];
  const st = (stack, heap, count, hl, say, o) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  /** Pravilo rasta: bar koliko treba, bar dvostruko, bar 8. Proverava ga test `requests_on_the_picture`. */
  const grown = (cap, need) => (need > cap ? Math.max(need, 2 * cap, 8) : cap);
  const begin = (say) => st([run()], [], [0, 0], START, say);

  const plus = {
    id: "plus", tab: "1. Plus", name: "a + b", file: "plus", title: "Plus ne pravi nov tekst, nego produžava levi", ...pic(270),
    lead: "Izgleda kao da <code>a + \", \"</code> pravi treći tekst od dva. U stvari <code>+</code> preuzme levi, zajedno sa njegovim blokom, i desni dopiše na kraj.",
    pro: "Dok u levom ima mesta, ništa se ne traži", con: "Levi tekst posle toga više ne važi",
    article: [
      ["Šta + zaista radi", `<p>Levo mora da stoji <code>String</code>, a desno <code>&amp;str</code>. Levi se preuzima, na njega se pozove <code>push_str</code>, i isti taj tekst se vrati. Dokumentacija to kaže izričito: levi <code>String</code> se troši, a njegov prostor se koristi ponovo i po potrebi raste. Test <code>plus_keeps_the_block</code> proverava da je adresa slova pre i posle ista.</p>`],
      ["Zašto a posle toga ne važi", `<p>Blok je jedan, pa može da ima samo jednog vlasnika. Pošto je sada u njemu duži tekst, a pripada <code>b</code>, čitanje <code>a</code> bi bilo greška E0382. Ako ti <code>a</code> još treba, piši <code>a.clone() + ", "</code> ili <code>format!</code>. I jedno i drugo traži nov blok.</p>`],
      ["Kada se blok ipak menja", `<p>Kad nema mesta. Tada se traži bar dvostruko veći, slova se prepišu, a stari se pusti. Zato je broj zahteva kod <code>a + b + c + d</code> neizvestan: zavisi od toga koliko mesta ima <code>a</code>. <code>String::from("hvala")</code> ima tačno pet, pa se seli već pri prvom plusu.</p><p>Dodeljivač memorije ponekad ume da produži blok u mestu. Na slici je uvek nacrtano preseljenje, jer program na produženje ne može da računa.</p>`],
      ["Plus u petlji", `<p><code>s = s + word</code> piše u isti blok, isto kao <code>s += word</code> ili <code>push_str</code>. Skupo je tek <code>s = format!("{s}{word}")</code>, jer se tada u svakom krugu ceo dosadašnji tekst prepisuje. Koliko, izmereno je na stranici <a href="../../rust_patterns/string_capacity/index.html">Reserve String capacity</a>.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, ab = `${t}, `, all = ab + t, cap = grown(8, all.length), moved = cap > 8, old = moved ? [{ id: "h", title: "stari blok", ...FREED }] : [], id = moved ? "h2" : "h", A = v("a", "", { moved: true });
      return [
        begin(`Treba napraviti ${code(all)}. Koliko će tekstova pri tome nastati, jedan, dva ili tri?`),
        st([run(str("a", "", 8, "h", ON))], [block("h", "blok", "", 8)], [1, 0], "let mut a = String::with_capacity(8);", `Prazan tekst sa mestom za osam bajtova. Mesto postoji pre slova.`),
        st([run(str("a", t, 8, "h", ON))], [block("h", "blok", t, 8, { on: span(0, n) })], [1, 0], "a.push_str(text);", `Slova se upisuju u blok koji već postoji. Slobodno je još bajtova: ${code(8 - n)}.`),
        st([run(A, str("b", ab, 8, "h", ON))], [block("h", "blok", ab, 8, { on: span(n, n + 2) })], [1, 0], 'let b = a + ", ";', `Zarez i razmak staju u isti blok, pa se dopisuju iza slova. ${code("b")} je <b>stari blok sa novim vlasnikom</b>, a brojač zahteva se nije promenio.`),
        st([{ name: "add", vars: [str("levi", all, cap, id, ON)] }], [...old, block(id, moved ? "nov blok" : "blok", all, cap, { on: span(n + 2, all.length) })], moved ? [2, 1] : [1, 0], "b + text", moved ? `Treba još bajtova: ${code(n)}, a slobodno je ${code(8 - n - 2)}. Zato se <b>sada</b> traži veći blok, za ${code(cap)}. Dosadašnji tekst se prepiše, stari blok se pusti, i tek onda se dopiše ostatak.` : `I drugi put ima mesta: treba ${code(n)}, a slobodno je ${code(8 - n - 2)}. Blok je i dalje onaj prvi.`),
        st(back(all, cap, id), [...old, block(id, moved ? "nov blok" : "blok", all, cap)], moved ? [2, 1] : [1, 0], "b + text", moved ? `Dva plusa, a jedno preseljenje. Prvi je prošao bez zahteva, drugi nije.` : `Dva plusa, a nijedan nov zahtev. Tekst je sve vreme bio samo jedan.`, { answer: all }),
      ];
    },
  };

  const withFormat = {
    id: "format", tab: "2. format!", name: "format!", file: "with_format", title: "Uvek nov tekst, a delovi ostaju čitavi", ...pic(330),
    lead: "<code>format!</code> svoje delove samo čita. Zato rezultat ne može da se smesti u njihov blok, nego uvek dobija svoj.",
    pro: "Svi delovi posle toga važe, a zapis je najčitljiviji", con: "Nov blok pri svakom pozivu, a ponekad i više od jednog",
    article: [
      ["Zašto ne uzme blok od a", `<p>Makro dobije pogled na <code>a</code>, a pogled ne daje pravo da se nešto uzme. Zato u šablonu isto ime može da se javi i dvaput, i posle poziva i dalje važi.</p>`],
      ["Zašto nekad više zahteva", `<p>Dužina umetnutih delova se unapred ne zna. U ovom izdanju Rusta početno mesto se procenjuje samo po stalnom delu šablona:</p><ul><li><code>"{a}, {a}"</code> počinje umetnutim delom, a stalnog teksta je malo, pa se ne traži ništa. Blok nastaje tek pri prvom upisu, i raste po potrebi.</li><li><code>"Zdravo, {a}"</code> počinje sa osam stalnih bajtova, pa se odmah traži 16.</li></ul><p>To je proverio test <code>format_guesses_the_first_block</code>, u izdanju 1.91. Dokumentacija ovo ne obećava, i sme da se promeni.</p>`],
      ["Kada to nije važno", `<p>Skoro uvek. Za jednu poruku, red dnevnika ili ime fajla je zahtev više ili manje nebitan, i tada odlučuje čitljivost. Razlika se skuplja tek u petlji koja se izvrši mnogo puta.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, ab = `${t}, `, all = ab + t, cap = grown(8, all.length), moved = cap > 8, A = str("a", t, n, "a"), old = moved ? [{ id: "o", title: "prvi blok rezultata", ...FREED }] : [], id = moved ? "o2" : "o", FMT = 'let twice = format!("{a}, {a}");', H = (o) => block("a", "slova od a", t, n, o);
      const inside = (s, c, to) => [run(A), { name: "format!", vars: [str("out", s, c, to, ON)] }], done = [...old, block(id, "rezultat", all, cap)], k = moved ? 1 : 0;
      return [
        begin(`Isti cilj, ${code(all)}. Ovog puta delovi treba da prežive.`),
        st([run(str("a", t, n, "a", ON))], [H()], [1, 0], "let a = String::from(text);", `${code("a")} ima tačno onoliko mesta koliko i slova. Tu ionako ništa ne bi moglo da se dopiše.`),
        st(inside("", 0), [H()], [1, 0], FMT, `${code("format!")} iznutra drži sopstveni tekst. On za početak nema blok, jer se ne zna koliko će trebati.`),
        st(inside(t, 8, "o"), [H({ on: span(0, n) }), block("o", "rezultat", t, 8, { on: span(0, n) })], [2, 0], FMT, `Prvi ${code("{a}")}: slova se prepisuju, i tek tada se traži blok. Najmanji je za osam bajtova. ${code("a")} je samo pročitan.`),
        st(inside(ab, 8, "o"), [H(), block("o", "rezultat", ab, 8, { on: span(n, n + 2) })], [2, 0], FMT, `Stalni deo šablona, zarez i razmak. Za njih ima mesta.`),
        st(inside(all, cap, id), [H({ on: span(0, n) }), ...old, block(id, "rezultat", all, cap, { on: span(n + 2, all.length) })], [2 + k, k], FMT, moved ? `Drugi ${code("{a}")} više ne staje: treba ${code(all.length)}, a ima 8. Rezultat se seli u blok za ${code(cap)}. Jedan ${code("format!")}, a <b>dva</b> zahteva.` : `I drugi ${code("{a}")} staje: treba ${code(all.length)}, a ima 8. Za ovako kratak tekst je dovoljan jedan zahtev.`),
        st([run(A, str("twice", all, cap, id, ON))], [H(), ...done], [2 + k, k], FMT, `Gotov tekst izlazi iz ${code("format!")}. Postoje dva teksta, svaki u svom bloku, i oba važe.`),
        st([run(v("a", "", { moved: true }), str("twice", all, cap, id))], [H(FREED), ...done], [2 + k, 1 + k], "drop(a);", `Kad ${code("a")} nestane, rezultat to ne primećuje: nijedno njegovo slovo nije u tom bloku.`),
        st(back(all, cap, id), [H(FREED), ...done], [2 + k, 1 + k], START, `Rezultat odlazi pozivaocu. Slobodnih bajtova u njemu: ${code(cap - all.length)}.`, { answer: all }),
      ];
    },
  };

  const joined = {
    id: "concat", tab: "3. concat", name: "concat", file: "joined", title: "Prvo saberi dužine, pa traži jednom", ...pic(250),
    lead: "Kad su svi delovi poznati pre nego što išta počne da se piše, dužina rezultata nije nepoznata. Dovoljno je sabrati.",
    pro: "Tačno jedan zahtev, i nijedan bajt viška", con: "Svi delovi moraju već da budu tekstovi",
    article: [
      ["Zašto je potreban samo jedan blok", `<p><code>concat</code> i <code>join</code> dobijaju ceo spisak, pa kroz njega prođu dvaput: jednom da saberu dužine, a drugi put da prepišu slova. Prvi prolaz čita samo dužine, koje stoje uz pokazivače, a ne i sama slova. Test <code>requests_on_the_picture</code> proverava da je zahtev jedan i kapacitet tačan.</p>`],
      ["A sa razdvajačem", `<p>Ovde je zarez samo jedan od tri dela. Kad ih je više, isti rezultat daje <code>[text, text].join(", ")</code>, takođe uz jedan zahtev. Opis obe metode je na stranici <a href="../../concepts/join-i-concat.html">join and concat</a>.</p>`],
      ["Kada ne pomaže", `<p>Kad među delovima ima brojeva. Tada se svaki prvo pretvori u tekst, a za svaki od tih tekstova treba blok. Bolje je pisati pravo u rezultat; to je peti program.</p>`],
    ],
    frames({ text: t }) {
      const n = t.length, all = `${t}, ${t}`, len = all.length, P = (o) => v("parts", "3 × (ptr, len)", { size: 48, ...o }), CAT = "parts.concat()", R = (s, on) => [block("h", "rezultat", s, len, { on })];
      const inside = (s, o) => [run(P()), { name: "concat", vars: [v("size", `${n} + 2 + ${n} = ${len}`, { size: 8 }), str("out", s, len, "h", { ...ON, ...o })] }];
      return [
        begin(`Opet ${code(all)}. Može li sa samo jednim zahtevom, a da se dužina ne računa ručno?`),
        st([run(P(ON))], [], [0, 0], 'let parts = [text, ", ", text];', `Tri para „adresa i dužina“, 48 bajtova na stack-u. Slova su ostala tamo gde su i bila.`),
        st([run(P()), { name: "concat", vars: [v("size", `${n} + 2 + ${n} = ${len}`, { size: 8, ...ON })] }], [], [0, 0], CAT, `Prvi prolaz sabira dužine: ${code(len)}. Na heap-u još nema ničega, a već se zna koliko treba.`),
        st(inside(""), R(""), [1, 0], CAT, `Jedan zahtev, tačno za ${code(len)} bajtova.`),
        st(inside(t), R(t, span(0, n)), [1, 0], CAT, `Drugi prolaz prepisuje deo po deo.`),
        st(inside(`${t}, `), R(`${t}, `, span(n, n + 2)), [1, 0], CAT, `Zarez i razmak dolaze odmah iza.`),
        st(inside(all), R(all, span(n + 2, len)), [1, 0], CAT, `Poslednji deo popuni poslednje slobodno mesto. Ništa se nije selilo.`),
        st(back(all, len, "h"), R(all), [1, 0], CAT, `Dužina i kapacitet su isti: ${code(len)}. Rezultat je isti kao kod ${code("format!")}, a za njega je tražen tačno jedan blok.`, { answer: all }),
      ];
    },
  };

  const inBetween = {
    id: "medjutekst", tab: "4. Međutekst", name: "push_str(&format!(…))", file: "in_between", title: "Tekst koji živi jedan red", ...pic(300),
    lead: "Rezultat ima dovoljno mesta od početka. Ipak se u svakom krugu traži još jedan blok, i u istom krugu vraća.",
    pro: "Radi i čita se lako", con: "Po jedan blok u svakom krugu, samo da bi se prepisao",
    article: [
      ["Gde je višak", `<p><code>format!</code> ne zna da će njegov rezultat odmah biti dopisan negde drugde. Zato napravi pun tekst, sa svojim blokom. <code>push_str</code> ga zatim prepiše, i blok više nikom ne treba. Slova su upisana dvaput.</p>`],
      ["Skriveni oblici istog", `<ul><li><code>s += &amp;format!(…)</code></li><li><code>s.push_str(&amp;x.to_string())</code></li><li><code>s = s + &amp;format!(…)</code></li></ul><p>U svakom od njih nastaje tekst koji nema ime ili živi samo jedan red. Clippy za to ima pravilo <code>format_push_string</code>, ali ga ne pušta dok se izričito ne uključi.</p>`],
      ["Rezervacija ovo ne rešava", `<p><code>with_capacity(16)</code> je uklonio preseljenja teksta <code>s</code>. Međutekstovi su drugi blokovi, i na njih to ne utiče.</p>`],
    ],
    frames({ text: t }) {
      const f = [begin(`Pišu se dva reda sa rednim brojem: ${code(`${t}1;`)} i ${code(`${t}2;`)}.`), st([run(str("s", "", 16, "s", ON))], [block("s", "slova od s", "", 16)], [1, 0], "let mut s = String::with_capacity(16);", `Mesta je odmah dovoljno za ceo rezultat.`)];
      let s = "", dead = [];
      for (const i of [1, 2]) {
        const p = `${t}${i};`, was = s, id = `p${i}`, title = `međutekst ${i}`;
        f.push(st([run(str("s", was, 16, "s"), v("i", i, { size: 4 }), str("part", p, 8, id, ON))], [block("s", "slova od s", was, 16), ...dead, block(id, title, p, 8, { on: span(0, p.length) })], [i + 1, i - 1], 'let part = format!("{text}{i};");', i === 1 ? `${code("format!")} pravi nov tekst u novom bloku, iako u ${code("s")} ima mesta. On za ${code("s")} i ne zna.` : `Drugi krug, i opet nov blok. Onaj iz prvog kruga je već pušten, pa mora ponovo da se traži.`));
        s += p;
        f.push(st([run(str("s", s, 16, "s", ON), v("i", i, { size: 4 }), str("part", p, 8, id))], [block("s", "slova od s", s, 16, { on: span(was.length, s.length) }), ...dead, block(id, title, p, 8)], [i + 1, i - 1], "s.push_str(&part);", `Ista slova se prepisuju još jednom, sada na pravo mesto. Za to u ${code("s")} ništa nije moralo da se traži.`));
        dead = [...dead, { id, title, ...FREED }];
        f.push(st([run(str("s", s, 16, "s"))], [block("s", "slova od s", s, 16), ...dead], [i + 1, i], "for i in 1..=2 {", i === 1 ? `Kraj kruga: ${code("part")} nestaje, i blok sa njim.` : `I drugi međutekst je pušten. Za rezultat od njih nije ostalo ništa.`));
      }
      f.push(st(back(s, 16, "s"), [block("s", "slova od s", s, 16), ...dead], [3, 2], START, `Rezultat je u jednom bloku, a traženo ih je tri. Za hiljadu krugova bi samo međutekstova bilo hiljadu.`, { answer: s }));
      return f;
    },
  };

  const written = {
    id: "write", tab: "5. write!", name: "write!", file: "written", title: "Isti šablon, a piše se pravo u tekst", ...pic(210),
    lead: "<code>write!</code> prima isti šablon kao <code>format!</code>, i uz njega mesto u koje se piše. Međutekst nema gde da nastane.",
    pro: "Dok u tekstu ima mesta, nijedan zahtev", con: "Traži <code>use std::fmt::Write</code> i vraća Result",
    article: [
      ["Kako broj postane tekst bez bloka", `<p>Cifre se pripreme u malom nizu na stack-u, pa se odatle dopišu. I poravnanje i decimale rade isto, bez ijednog zahteva; test <code>write_asks_only_when_full</code> proverava <code>{:&gt;5}</code> i <code>{:.2}</code>.</p>`],
      ["Zašto vraća Result", `<p>Isti makro piše i u fajl i na mrežu, gde upis može da ne uspe. Upis u <code>String</code> uvek uspe, pa <code>expect</code> sa kratkim objašnjenjem ovde ne krije nikakvu grešku.</p>`],
      ["Dva traita istog imena", `<p>Za <code>String</code> treba <code>std::fmt::Write</code>, a za fajl <code>std::io::Write</code>. Kad se uveze pogrešan, prevodilac javi E0599, <code>cannot write into \`String\`</code>. Kad u istom fajlu trebaju oba, jedan se uveze kao <code>use std::fmt::Write as _;</code>.</p>`],
      ["Za više krugova", `<p>Isti <code>String</code> može da služi i za sledeći red: <code>clear</code> obriše slova, a blok ostavi (test <code>clear_keeps_the_block</code>). To je ista zamisao kao na stranici <a href="../vec_reuse/index.html">Reusing a Vec</a>.</p>`],
    ],
    frames({ text: t }) {
      const f = [begin(`Isti rezultat kao malopre, ${code(`${t}1;${t}2;`)}, ali bez međuteksta.`), st([run(str("s", "", 16, "s", ON))], [block("s", "slova od s", "", 16)], [1, 0], "let mut s = String::with_capacity(16);", `Isto mesto kao u prethodnom programu.`)], W = 'write!(s, "{text}{i};")';
      let s = "";
      const put = (i, part, say) => { const was = s.length; s += part; f.push(st([run(str("s", s, 16, "s", ON), v("i", i, { size: 4 }))], [block("s", "slova od s", s, 16, { on: span(was, s.length) })], [1, 0], W, say)); };
      put(1, t, `Prvi deo šablona, ${code("{text}")}, ide <b>pravo u blok</b> od ${code("s")}. Drugog bloka nema.`);
      put(1, "1;", `Broj se pretvori u cifre na stack-u i dopiše, a za njim i tačka sa zarezom.`);
      put(2, t, `Drugi krug nastavlja tamo gde je prvi stao.`);
      put(2, "2;", `I to je sve. Brojač zahteva se od početka nije pomerio.`);
      f.push(st(back(s, 16, "s"), [block("s", "slova od s", s, 16)], [1, 0], START, `Jedan zahtev, umesto tri. Broj krugova na to više ne utiče, sve dok u bloku ima mesta.`, { answer: s }));
      return f;
    },
  };

  const ERR = "E0369: &str i &str ne mogu da se saberu, levo treba String";
  const wrong = {
    id: "greska", tab: "6. E0369", name: "&str + &str", file: "two_views", fails: "E0369", title: "Dva pogleda, a nijedan blok", ...pic(330),
    lead: "Desno sme da stoji pogled, a levo ne. Posle prvog programa se vidi i zašto: <code>+</code> dopisuje u levi blok, a pogled ga nema.",
    pro: "Greška odmah kaže da levo treba vlasnik", con: "Poruka ne objašnjava zašto baš levo",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0369]: cannot add \`&amp;str\` to \`&amp;str\`</code>, uz napomenu <code>string concatenation requires an owned \`String\` on the left</code>. Predloži i popravku: <code>hello.to_owned() + text</code>.</p>`],
      ["Zašto + ne napravi blok sam", `<p>Mogao bi, ali se tada u kodu ne bi videlo da se traži memorija. Ovako <code>to_owned</code>, <code>String::from</code> ili <code>format!</code> stoje napisani baš na mestu gde blok nastaje.</p>`],
      ["Šta je najbolje ovde", `<p><code>format!("Zdravo, {text}")</code>. Čita se lakše, i za ovako kratak tekst traži jedan blok, dok <code>to_owned() + text</code> traži dva: prvi ima mesta samo za levi deo.</p>`],
      ["Kad su oba String", `<p><code>a + b</code> je tada druga greška, E0308, jer desno mora da bude pogled: <code>a + &amp;b</code>. Desni se samo čita, pa ne treba ni da se preda.</p>`],
    ],
    frames({ text: t }) {
      const hi = "Zdravo, ", all = hi + t, H = (o) => v("hello", "ptr, len 8", { to: "k", borrow: true, ...o }), K = (o) => ({ id: "k", static: true, title: "tekst upisan u program", cells: cells(hi), cap: 8, ...o }), SUM = "hello + text";
      return [
        st([run()], [K()], [0, 0], START, `Najkraći mogući pozdrav: dva teksta i plus između njih.`),
        st([run(H(ON))], [K()], [0, 0], 'let hello = "Zdravo, ";', `${code("hello")} nije ${code("String")}. To je adresa i dužina, a slova stoje u samom programu. Kapaciteta nema, jer tu ničega slobodnog i nema.`),
        st([run(H({ state: "compare" }))], [K()], [0, 0], SUM, `Levo je pogled. ${code("+")} od levog preuzima blok, a ovde nema šta da se preuzme: ${code("hello")} nije vlasnik ovih slova.`, { error: ERR }),
        st([run(H({ state: "compare" }))], [K({ state: "compare", title: "upisan u program, iza nema mesta" })], [0, 0], SUM, `Da se prevede, ${code(t)} bi moralo da se upiše iza ovih slova. To mesto ne pripada tekstu, a deo programa sa stalnim tekstovima sme samo da se čita.`, { error: ERR }),
        st([run(H(), str("s", all, 16, "n", ON))], [K(), { id: "o", title: "blok od to_owned, mesto za 8", ...FREED }, block("n", "blok", all, 16)], [2, 1], SUM, `Ovako bi bilo sa ${code("hello.to_owned() + text")}: levo je vlasnik sa svojim blokom, pa ima ko da raste. Blok za osam slova je pun, i odmah se seli u veći.`, { error: ERR, answer: "ne prevodi se: E0369" }),
      ];
    },
  };

  LC.start({
    title: "String building", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Plus, format!, concat i write! na istom tekstu: koliko puta se traži memorija, i kada novi tekst ostane u starom bloku.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova: jednom se seli", values: { text: "hvala" } }, { label: "Tri slova: sve staje", values: { text: "dan" } }, { label: "Šest slova", values: { text: "jutros" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,6}$/.test(text.trim())) throw new Error("Od 1 do 6 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === (id === "greska" ? "ne prevodi se: E0369" : ["medjutekst", "write"].includes(id) ? `${t}1;${t}2;` : `${t}, ${t}`),
    },
    scenes: [plus, withFormat, joined, inBetween, written, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Ko daje blok za rezultat?",
      verdict: () => `<p>To pitanje odlučuje o svemu ostalom. Isti rezultat, <code>"hvala, hvala"</code>, od <code>t = "hvala"</code>:</p>
        <table><thead><tr><th>zapis</th><th>zahteva za memoriju</th><th>blok daje</th></tr></thead><tbody>
        <tr><td><code>t.to_string() + &amp;format!(", {t}")</code></td><td>4</td><td>levi tekst, a desni je međutekst</td></tr>
        <tr><td><code>String::from(t) + ", " + t</code></td><td>3</td><td>levi tekst, i dvaput se seli</td></tr>
        <tr><td><code>format!("{t}, {t}")</code></td><td>2</td><td>nov, raste po potrebi</td></tr>
        <tr><td><code>[t, ", ", t].concat()</code></td><td>1</td><td>nov, tačne veličine</td></tr>
        <tr><td><code>[t, t].join(", ")</code></td><td>1</td><td>nov, tačne veličine</td></tr>
        <tr><td><code>with_capacity</code>, pa <code>push_str</code></td><td>1</td><td>nov, koliko je rečeno</td></tr></tbody></table>
        <p>Brojeve proverava test <code>table_in_the_rules</code>, u izdanju 1.91. Važe za ovih pet slova: za druge dužine preseljenja može da bude više ili manje.</p>
        <ul><li><b>Jedna poruka:</b> <code>format!</code>. Čitljivost je važnija od jednog zahteva.</li>
        <li><b>Petlja koja dopisuje:</b> jedan <code>String</code>, pa <code>push_str</code> za gotov tekst i <code>write!</code> za sve što se tek pretvara u tekst.</li>
        <li><b>Gotov spisak delova:</b> <code>concat</code> ili <code>join</code>.</li>
        <li><b>Levi tekst više ne treba:</b> <code>+</code> ili <code>push_str</code>, isti blok i isti posao.</li></ul>`,
      article: [
        ["Kada novi tekst ostane u starom bloku", `<p>Kad su ispunjena oba uslova: neko je <b>predao</b> tekst ili ga dao na izmenu, i u bloku ima <b>slobodnog mesta</b>. Prvi uslov ispunjavaju <code>+</code>, <code>push_str</code> i <code>write!</code>, a <code>format!</code>, <code>concat</code> i <code>join</code> nikad, jer sve delove samo čitaju. Drugi zavisi od kapaciteta, a ne od zapisa.</p>`],
        ["Brzina ovde nije merena", `<p>Broj zahteva nije isto što i vreme. Za duge tekstove preovlada prepisivanje slova, a za kratke zahtevi. Merenje pisanja reda od mnogo reči je na stranici <a href="../../rust_patterns/string_capacity/index.html">Reserve String capacity</a>, i tamo se vidi i kada rezervacija ne pomaže.</p>`],
        ["Kad tekst nije ni trebalo praviti", `<p>Ako se rezultat samo ispisuje, <code>println!("{a}, {b}")</code> piše na izlaz bez međuteksta. <code>println!("{}", format!(…))</code> ga pravi uzalud. Ako se tekst menja samo ponekad, pomaže <a href="../cow_memory/index.html">Cow in memory</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: isto pravilo rasta, na brojevima. <code>String</code> je iznutra <code>Vec&lt;u8&gt;</code>.</li><li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: zašto <code>a</code> posle plusa ne važi.</li><li><a href="../string_slices/index.html"><b>String, &amp;str and bytes</b></a>: šta je pogled, a šta vlasnik.</li><li><a href="../temporaries/index.html"><b>Temporaries</b></a>: koliko živi tekst bez imena.</li><li><a href="../../rust_patterns/string_capacity/index.html"><b>Reserve String capacity</b></a>: kada tražiti mesto unapred, sa merenjem.</li><li><a href="../../concepts/format.html"><b>format!</b></a>, <a href="../../concepts/join-i-concat.html"><b>join and concat</b></a> i <a href="../../concepts/string.html"><b>String</b></a>: kao pojmovi.</li><li><a href="../../rust_patterns/display_fragment/index.html"><b>Return impl Display instead of String</b></a>: kako funkcija da vrati deo teksta, a da ne napravi <code>String</code>.</li><li><a href="../counting_allocator/index.html"><b>Counting allocator</b></a>: kako radi brojač kojim su ovde izbrojani zahtevi.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/string/struct.String.html#impl-Add%3C%26str%3E-for-String" target="_blank" rel="noopener">Add za String</a>, <a href="https://doc.rust-lang.org/std/macro.format.html" target="_blank" rel="noopener">format!</a>, <a href="https://doc.rust-lang.org/std/macro.write.html" target="_blank" rel="noopener">write!</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.concat" target="_blank" rel="noopener">concat</a> i <a href="https://doc.rust-lang.org/error_codes/E0369.html" target="_blank" rel="noopener">E0369</a>.</p>`],
      ],
    },
  });
})();
