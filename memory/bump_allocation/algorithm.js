// Bump allocation: stanja memorije red po red. Crtež pravi LC.memory, a praznine traka bajtova (LC.byteRows) iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, SIZE = 16;
  const START = "pub fn run(n: usize) -> String {", ROOM = "let mut room = vec![b'-'; 16];", BUMP = "let mut bump = Bump { rest: &mut room };";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const page = (path, t) => `<a href="../${path}/index.html">${t}</a>`;
  const BUMPALO = `<a href="https://docs.rs/bumpalo/latest/bumpalo/" target="_blank" rel="noopener">bumpalo</a>`;
  const some = (n) => `${n} ${n === 1 ? "bajt" : (n > 1 && n < 5) || n === 24 ? "bajta" : "bajtova"}`;
  const step = (stack, heap, count, hl, say, o = {}) => ({ stack, heap, count, hl: [hl].flat(), say, ...o });
  const begin = (say, o) => step([run()], [], [0, 0], START, say, o);

  /** Prostor od 16 bajtova: `text` su slova, od mesta `used` je neizdato, a `hot` = [od, do] je istaknuto. */
  const room = (text, used, hot = [0, 0], state = "active") => ({ id: "room", title: "prostor room: 16 bajtova", cells: [...text.padEnd(SIZE, "-")], cap: SIZE, on: Object.fromEntries(Array.from({ length: SIZE }, (_, i) => [i, i >= hot[0] && i < hot[1] ? state : i < used ? "seen" : "ghost"])) });
  const owner = (o) => v("room", "ptr, len 16, cap 16", { to: "room", size: 24, ...o });
  const view = (name, n, o) => v(name, `ptr, len ${n}`, { to: "room", borrow: true, size: 16, ...o });
  const gone = { id: "room", title: "prostor room", ...FREED };

  // ---------- 1. jedan za drugim ----------
  const parts = {
    id: "redom", tab: "1. Jedan za drugim", name: "Jedan za drugim", file: "parts", title: "Izdavanje je jedno poređenje i jedan pomeraj", ...pic(300),
    lead: "Jedan blok od 16 bajtova i pogled na ono što još nije izdato. Svaki zahtev otkine početak tog ostatka. Spiska slobodnih delova nema.",
    pro: "Jedno traženje na heap-u za sve delove, i nijedna pretraga", con: "Jedan deo ne može da se vrati pre ostalih",
    article: [
      ["Šta je ovde izbačeno", `<p>Alokator opšte namene mora da pamti šta je slobodno, da nađe dovoljno velik deo i da pri vraćanju spaja susede. Sve to je na stranici ${page("allocator", "What the allocator does")}. Bump se svega odriče jednim ustupkom: <b>delovi se ne vraćaju pojedinačno</b>. Tada je slobodno uvek jedan komad, na kraju, i dovoljno je znati gde počinje.</p>`],
      ["Zašto se delovi ne preklapaju", `<p>${doc("std/primitive.slice.html#method.split_off_mut", "split_off_mut")} podeli ostatak na dva pogleda, i sebi zadrži samo drugi. Izdat deo više nije u ${code("rest")}, pa ne može da se izda još jednom. Zato tri ${code("&mut")} pogleda na isti blok smeju da postoje istovremeno, i u celom programu nema nijednog ${code("unsafe")}. Test <code>parts_are_next_to_each_other</code> to proverava za slučajne dužine.</p>`],
      ["Kad nema mesta", `<p>Zahtev koji ne staje dobija ${code("None")}, a ostatak je isti kao pre. Probaj primer sa 9 bajtova. Manji zahtev posle toga i dalje može da prođe. Gotovi alokatori ove vrste umesto odbijanja traže još jedan blok i nastavljaju u njemu; tako piše i u dokumentaciji za ${BUMPALO}.</p>`],
      ["Koliko se uštedi", `<p>Broj traženja: test <code>one_block_for_a_thousand_parts</code> izda hiljadu delova iz jednog bloka, a isto preko ${code("Box")}-a traži hiljadu blokova. Vreme ovde nije mereno.</p>`],
    ],
    frames({ n }) {
      const f = [begin(`Trebaju tri dela različite dužine, koji će svi nestati zajedno. Umesto tri bloka tražiće se jedan.`)];
      f.push(step([run(owner(ON))], [room("", 0)], [1, 0], ROOM, `Jedino traženje u celom programu: 16 bajtova.`));
      f.push(step([run(owner(), view("bump.rest", 16, ON))], [room("", 0)], [1, 0], BUMP, `${code("bump")} čuva samo jedan pogled, na ono što još nije izdato. Zasad je to sve.`));
      const out = [];
      let text = "";
      for (const [name, size, hl] of [["a", 2, "let a = bump.alloc(2, b'a');"], ["b", n, "let b = bump.alloc(n, b'b');"], ["c", 6, "let c = bump.alloc(6, b'c');"]]) {
        const at = text.length, ok = at + size <= SIZE;
        if (ok) text += name.repeat(size);
        out.push(ok ? view(name, size) : v(name, "None", { size: 16 }));
        f.push(step([run(owner(), view("bump.rest", SIZE - text.length, ok ? ON : {}), ...out.map((x) => (x.name === name ? { ...x, ...(ok ? ON : BAD) } : x)))], [ok ? room(text, text.length, [at, at + size]) : room(text, text.length, [at, SIZE], "compare")], [1, 0], ok ? [hl, "self.rest.split_off_mut(..size)?;", ...(name === "a" ? ["part.fill(name);"] : [])] : [hl, "self.rest.split_off_mut(..size)?;"],
          !ok ? `Traži se ${some(size)}, a ostalo je ${SIZE - at}. Odgovor je ${code("None")}, i ostatak nije potrošen.`
            : name === "a" ? `Ostatak se podeli: prva 2 bajta su ${code("a")}, a ${code("bump.rest")} je od sada za toliko kraći. Ništa se ne traži i ništa ne pretražuje.`
              : name === "b" ? `Isto to, za ${some(size)}. ${code("b")} počinje tačno tamo gde se ${code("a")} završava, na mestu ${at}.`
                : `${code("c")} počinje na mestu ${at}. ${text.length === SIZE ? "Prostor je pun do poslednjeg bajta." : `Neizdato je još ${SIZE - text.length}.`}`));
      }
      const left = SIZE - text.length, all = n <= 8;
      f.push(step([run(owner(), view("bump.rest", left), ...out.map((x) => ({ ...x, ...ON })), v("all", all))], [room(text, text.length, [0, text.length])], [1, 0], "let all = a.is_some() && b.is_some() && c.is_some();", `${all ? "Sva tri dela" : "Dva izdata dela"} važe u isto vreme, i kroz svaki sme da se piše. Vlasnik je samo jedan: ${code("room")}.`));
      f.push(step([], [gone], [1, 1], 'format!("{all}, slobodno {}", bump.rest.len())', `Jedno oslobađanje vraća sve delove odjednom, ma koliko ih bilo.`, { answer: `${all}, slobodno ${left}` }));
      return f;
    },
  };

  // ---------- 2. praznine ----------
  const top2 = 200, aligned = {
    id: "praznine", tab: "2. Praznine", name: "Praznine", file: "aligned", title: "Broj ne sme odmah iza teksta", height: top2 + 34 + 2 * 52,
    draw: (f) => [...LC.memory(f, top2), ...LC.byteRows(f.bytes, top2)],
    lead: "Bajtovi smeju bilo gde, ali <code>u64</code> traži mesto deljivo sa 8. Pomeraj zato prvo skoči do takvog mesta, a preskočeni bajtovi su izgubljeni.",
    pro: "Isti prostor prima vrednosti različitih tipova", con: "Redosled zahteva određuje koliko se baci",
    article: [
      ["Kako se računa", `<p>${code("next_multiple_of")} zaokruži pomeraj naviše na broj deljiv poravnanjem. Veličina i poravnanje zajedno su ${doc("std/alloc/struct.Layout.html", "Layout")}, i to je isti opis koji ${code("Box")} i ${code("Vec")} predaju pravom alokatoru.</p>`],
      ["Mesto nije isto što i adresa", `<p>Račun važi samo ako i sam blok počinje na adresi deljivoj sa 8. ${code("Vec<u8>")} to ne obećava, jer za bajtove traži poravnanje 1. Zato ovaj program samo računa mesta i ništa tamo ne upisuje. Pravi alokator zaokružuje adresu ili traži blok sa dovoljnim poravnanjem.</p>`],
      ["Kako da praznina bude manje", `<p>Vrednosti sa većim poravnanjem idu prve. Kod jednog para to je razlika između dva reda na slici, a test <code>order_decides_the_gap</code> ima i primer sa tri tipa. Isto se dešava unutar strukture, gde polja ređa prevodilac: ${page("struct_layout", "Struct layout and padding")}. Ovde redosled određuje program, svojim pozivima.</p>`],
      ["Najprostije rešenje", `<p>Jedan prostor za jedan tip. Tada su sve vrednosti iste veličine i istog poravnanja, i praznina nema. Takav je prostor u petom programu.</p>`],
    ],
    frames({ n }) {
      const at = Math.ceil(n / 8) * 8, gap = at - n, used = (name, x, o) => v(name, x, { size: 8, ...o });
      const text = (state) => ({ t: n > 4 ? "tekst" : "a".repeat(n), size: n, state }), num = (state) => ({ t: "u64", size: 8, state });
      const one = (...fields) => ({ name: "first", fields }), two = (...fields) => ({ name: "second", fields }), whole = one(text(), ...(gap ? [{ pad: gap }] : []), num());
      const f = [begin(`Dve vrednosti različitog tipa idu u isti prostor: ${some(n)} teksta i jedan ${code("u64")}. Ovde se samo računa gde bi koja stajala.`, { bytes: [] })];
      f.push(step([run(used("first.used", n, ON))], [], [0, 0], "first.place(text);", `Tekst ima poravnanje 1, pa sme na mesto 0. Prvo slobodno mesto je sada ${n}.`, { bytes: [one(text("active"))] }));
      f.push(step([run(used("first.used", n)), { name: "place", vars: [used("at", at, gap ? BAD : ON)] }], [], [0, 0], ["first.place(number);", "let at = self.used.next_multiple_of(layout.align());"], gap ? `${n} nije deljivo sa 8. Prvo takvo mesto je ${at}, pa se preskače ${some(gap)}.` : `${n} je deljivo sa 8, pa broj sme odmah iza teksta. Ovog puta praznine nema.`, { bytes: [one(text(), ...(gap ? [{ pad: gap }] : []))] }));
      f.push(step([run(used("first.used", at + 8, ON))], [], [0, 0], "self.used = at + layout.size();", `Broj je na mestu ${at}. Potrošeno je ${some(at + 8)}${gap ? `, a korisnih je ${n + 8}` : ", i svi su korisni"}.`, { bytes: [one(text(), ...(gap ? [{ pad: gap }] : []), num("active"))] }));
      f.push(step([run(used("first.used", at + 8), used("second.used", 8, ON))], [], [0, 0], "second.place(number);", `Još jednom, obrnutim redom. Broj ide prvi, na mesto 0, koje je deljivo svime.`, { bytes: [whole, two(num("active"))] }));
      f.push(step([run(used("first.used", at + 8), used("second.used", 8 + n, ON))], [], [0, 0], "second.place(text);", `Tekst sme odmah iza njega, na mesto 8. Praznine nema.`, { bytes: [whole, two(num(), text("active"))] }));
      f.push(step([], [], [0, 0], 'format!("{} {}", first.used, second.used)', gap ? `Iste dve vrednosti: ${at + 8} i ${n + 8}. Razlika je baš praznina.` : `Ovog puta je svejedno, jer je tekst dug tačno 8.`, { bytes: [], answer: `${at + 8} ${n + 8}` }));
      return f;
    },
  };

  // ---------- 3. novi krug ----------
  const rounds = {
    id: "krug", tab: "3. Sve odjednom nazad", name: "Novi krug", file: "rounds", title: "Vraćanje svega je povratak na početak", ...pic(230),
    lead: "Posao se ponavlja u krugovima. Na kraju kruga se ne vraća deo po deo: sledeći krug samo opet dobije ceo prostor.",
    pro: "Vraćanje ne zavisi od broja delova, i blok se koristi ponovo", con: "Jedan deo koji mora da nadživi krug traži kopiju na drugo mesto",
    article: [
      ["Kome ovo odgovara", `<p>Poslu koji ide u fazama: jedan zahtev na serveru, jedna slika u igri, jedan fajl u prevodiocu. U fazi nastane mnogo sitnih vrednosti, na kraju nijedna ne treba. Umesto da se svaka prati, prati se cela faza.</p>`],
      ["Gde je reset", `<p>Nema ga kao funkcije. ${code("bump")} je lokalna promenljiva petlje i drži samo pogled. Kad nestane, pozajmica se završava, i ${code("room")} može opet da se pozajmi ceo. Test <code>a_new_round_asks_for_nothing</code>: sto krugova, nijedno novo traženje.</p>`],
      ["Šta ostaje od prošlog kruga", `<p>Slova se ne brišu. To ovde vidi samo ${code("room")}, jer ${code("alloc")} pre izdavanja ceo deo popuni. Alokator koji preskoči popunjavanje izdaje tuđe stare bajtove, pa to mora i da kaže u svom tipu.</p>`],
      ["Koliko veliko da bude", `<p>Prostor ostaje velik koliko je trebalo najvećem krugu. Ako je jedan krug bio izuzetno velik, ta memorija stoji i dok su svi ostali mali. Isto važi za svaki ${page("vec_reuse", "blok koji se koristi ponovo")}.</p>`],
    ],
    frames({ n }) {
      const one = "a".repeat(n), two = "bb" + one.slice(2), f = [begin(`Dva kruga istog posla. Drugi treba da prođe bez novog traženja.`)];
      const vars = (size, name, left, hot) => [owner(), v("size", size), v("name", `'${name}'`), ...(left === null ? [] : [view("bump.rest", left, hot)])];
      f.push(step([run(owner(ON))], [room("", 0)], [1, 0], ROOM, `Prostor za sve krugove.`));
      f.push(step([run(...vars(n, "a", 16, ON))], [room("", 0)], [1, 0], BUMP, `Prvi krug. Na raspolaganju je ceo prostor.`));
      f.push(step([run(...vars(n, "a", 16 - n, ON))], [room(one, n, [0, n])], [1, 0], "bump.alloc(size, name);", `Izdato: ${some(n)}.`));
      f.push(step([run(owner(ON))], [room(one, 0)], [1, 0], "for (size, name) in [(n, b'a'), (2, b'b')] {", `Kraj kruga: ${code("bump")} nestaje, a sa njim i svi pogledi. Nijedan bajt nije promenjen, i ništa nije oslobođeno. Sve je opet neizdato.`));
      f.push(step([run(...vars(2, "b", 16, ON))], [room(one, 0)], [1, 0], BUMP, `Drugi krug. Opet ceo prostor, od mesta 0. Slova iz prvog kruga su još tu.`));
      f.push(step([run(...vars(2, "b", 14, ON))], [room(two, 2, [0, 2])], [1, 0], "bump.alloc(size, name);", `${code("b")} dobija mesta na kojima je bilo ${code("a")}. ${n > 2 ? `Iza njega se još vidi ostatak prvog kruga: ${some(n - 2)}.` : "Od prvog kruga nije ostalo ništa."}`));
      f.push(step([], [gone], [1, 1], "String::from_utf8_lossy(&room).into_owned()", `Dva kruga, jedno traženje i jedno oslobađanje.`, { answer: two.padEnd(SIZE, "-") }));
      return f;
    },
  };

  // ---------- 4. brojevi umesto pogleda ----------
  const ranges = {
    id: "brojevi", tab: "4. Mesta kao brojevi", name: "Mesta kao brojevi", file: "ranges", title: "Prostor sme da se preseli", ...pic(250),
    lead: "Prostor iz prvog programa ne može da raste dok iko drži deo. Ako se umesto pogleda pamte brojevi, od kog do kog mesta, blok sme da se zameni većim.",
    pro: "Obični String i Vec postaju bump alokator koji raste", con: "Broj ne zna kom prostoru pripada, niti da li je prostor u međuvremenu ispražnjen",
    article: [
      ["Zašto pogled ne može", `<p>Rast znači nov blok na drugoj adresi. Pogled bi ostao na staroj, pa prevodilac ne dozvoljava dopisivanje dok pogled postoji (E0502; pokazano u dokumentaciji ovog paketa, u <code>src/lib.rs</code>). Mesto ${code("0..3")} je isto u oba bloka.</p>`],
      ["Najprostiji oblik za svaki dan", `<p>Mnogo kratkih tekstova u jednom ${code("String")}-u, i niz opsega. Dva bloka umesto po jednog za svaku reč. ${code("all.clear()")} je tada novi krug: dužina je nula, a kapacitet ostaje. Kad su vrednosti strukture, a ne tekst, isto to radi ${code("Vec<T>")} sa rednim brojem: <a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>.</p>`],
      ["Šta se time gubi", `<p>Prevodilac više ne pomaže. Broj zapamćen pre ${code("clear")} posle toga pokazuje na tuđi tekst ili van njega. Prvo prođe bez poruke, a drugo je panika. Kad se pojedina mesta oslobađaju, odgovor je broj generacije: <a href="../../data_structures/slab_generations/index.html">Slab with generations</a>.</p>`],
      ["Treća mogućnost", `<p>Kad ponestane mesta, novi blok se <b>doda</b>, a stari ostane gde jeste. Tada i pogledi ostaju ispravni. Tako radi ${BUMPALO}, a cena je ${code("unsafe")} iznutra i neiskorišćen kraj svakog bloka.</p>`],
    ],
    frames({ n }) {
      const f = [begin(`Opet tri dela, ali prostor na početku ima samo 8 bajtova.`)];
      const all = (len, cap, o) => v("all", `ptr, len ${len}, cap ${cap}`, { to: cap === 8 ? "s" : "t", size: 24, ...o });
      const block = (t, cap, from) => ({ id: cap === 8 ? "s" : "t", title: `prostor all: ${cap} bajtova`, cells: [...t], cap, ...(from == null ? {} : { on: Object.fromEntries(Array.from({ length: t.length - from }, (_, i) => [from + i, "active"])) }) }), old = { id: "s", title: "stari prostor", ...FREED };
      let text = "", cap = 8;
      const heap = (from) => [...(cap === 16 ? [old] : []), block(text, cap, from)], count = () => (cap === 16 ? [2, 1] : [1, 0]), had = [];
      f.push(step([run(all(0, 8, ON))], heap(), count(), "let mut all = String::with_capacity(8);", `Prostor je običan ${code("String")}. Njegova dužina je ujedno i pomeraj: sve iza nje je neizdato.`));
      for (const [name, size, hl] of [["a", 3, "let a = add(&mut all, 'a', 3);"], ["b", n, "let b = add(&mut all, 'b', n);"], ["c", 4, "let c = add(&mut all, 'c', 4);"]]) {
        const at = text.length, grows = at + size > cap;
        text += name.repeat(size); if (grows) cap = 16;
        const r = v(name, `${at}..${text.length}`, { size: 16 });
        f.push(step([run(all(text.length, cap, grows ? ON : {}), ...had, { ...r, ...ON })], heap(at), count(), [hl, "all.extend(std::iter::repeat_n(name, size));", ...(name === "a" ? ["at..all.len()"] : [])],
          grows ? `Treba ${at + size} mesta, a ima ih 8. ${code("String")} se seli u blok od 16. ${had.length > 1 ? `${code("a")} i ${code("b")} su i dalje tačni` : `${code("a")} je i dalje tačan`}: brojevi ne znaju za adresu.` : name === "a" ? `Slova su na kraju teksta, a vraćen je opseg ${code(r.value)}. To su dva broja, i ne vode nikakvu strelicu ka heap-u.` : `Staje bez selidbe. ${code(name)} je opseg ${code(r.value)}.`));
        had.push(r);
      }
      f.push(step([run(all(text.length, cap), ...had.map((x) => ({ ...x, ...ON })))], heap(0), count(), 'format!("{}{}{}", &all[c], &all[b], &all[a])', `Tek pri čitanju se od broja napravi pogled, i to iz trenutnog bloka. Uz to se proveri da je opseg u tekstu.`));
      f.push(step([], cap === 16 ? [old, { id: "t", title: "prostor all", ...FREED }] : [{ id: "s", title: "prostor all", ...FREED }], cap === 16 ? [2, 2] : [1, 1], 'format!("{}{}{}", &all[c], &all[b], &all[a])', cap === 16 ? `Traženja su dva, i to samo zato što je početni kapacitet bio mali.` : `Prostor je bio taman, pa seobe nije bilo.`, { answer: `cccc${"b".repeat(n)}aaa` }));
      return f;
    },
  };

  // ---------- 5. drop se ne zove ----------
  const leak = {
    id: "drop", tab: "5. Drop se ne zove", name: "Drop se ne zove", file: "no_drop", title: "Prostor je vraćen, a slova nisu", ...pic(300),
    lead: "U prostor sada idu <code>String</code>-ovi. Svaki poseduje svoj blok sa slovima. Kad se prostor vrati odjednom, niko ne obiđe vrednosti u njemu.",
    pro: "Vraćanje ostaje jedan korak, ma šta bilo unutra", con: "Ono što vrednosti poseduju izvan prostora ostaje zauzeto",
    article: [
      ["Zašto se to desi", `<p>${doc("std/mem/union.MaybeUninit.html", "MaybeUninit")} je mesto za koje se ne zna da li je popunjeno, pa pri nestajanju ne radi ništa. Baš zato je i pogodan za prostor koji se puni redom: ne mora unapred da se popuni. Ono što zna da je popunjeno, morao bi da pamti alokator.</p>`],
      ["Nije greška u memoriji", `<p>Program je u bezbednom Rustu, i niko ne čita oslobođeno. Slova su samo izgubljena, kao na stranici ${page("memory_leaks", "Memory leaks")}. Gore je kad ${code("Drop")} radi nešto spolja: fajl se ne zatvori, brava se ne pusti. Test <code>letters_stay_behind</code> broji blokove koji ostanu.</p>`],
      ["Šta sme u ovakav prostor", `<p>Sve kome ${code("Drop")} ne treba: brojevi, ${code("&str")}, strukture od njih. To se može i pitati, sa ${doc("std/mem/fn.needs_drop.html", "std::mem::needs_drop")}. Tekst se u prostor stavlja kao bajtovi, kao u prva tri programa, a ne kao ${code("String")}.</p>`],
      ["Kad Drop ipak treba", `<p>Za jedan tip je dovoljan ${code("Vec<T>")} traženog kapaciteta: isto jedan blok, isto puni redom, a pri nestajanju obiđe elemente. Poredi ih test <code>a_vec_does_drop</code>. Time vraćanje opet traje koliko ima vrednosti. ${BUMPALO} po svojoj dokumentaciji ${code("Drop")} ne zove, a za izuzetke nudi sopstveni ${code("Box")} koji ga zove.</p>`],
    ],
    frames({ n }) {
      const A = "a".repeat(n), own = (o) => v("room", "ptr, len 2", { to: "room", size: 16, ...o }), rest = (k, o) => v("bump.rest", `ptr, len ${k}`, { to: "room", borrow: true, size: 16, ...o }), to = (name, o) => v(name, "adresa", { to: "room", borrow: true, size: 8, ...o });
      const box = (k, o) => ({ id: "room", title: "prostor room: 2 × 24 bajta", text: ["prazno | prazno", "String a | prazno", "String a | String b"][k], to: ["la", "lb"].slice(0, k), ...o }), la = (o) => ({ id: "la", title: "slova od a", cells: [...A], ...o }), lb = (o) => ({ id: "lb", title: "slova od b", cells: ["b", "b"], ...o });
      return [
        begin(`Isti način izdavanja, ali vrednosti sada nešto poseduju.`),
        step([run(own(ON))], [box(0)], [1, 0], "let mut room = Box::new_uninit_slice(2);", `Jedan blok, sa mestom za dva ${code("String")}-a. U njemu još nema nijedne vrednosti.`),
        step([run(own(), rest(2, ON))], [box(0)], [1, 0], BUMP, `Neizdata su oba mesta.`),
        step([run(own(), rest(1, ON), to("a", ON))], [box(1), la(ON)], [2, 0], ['let a = bump.alloc("a".repeat(n)).expect("ima mesta");', "Some(slot.write(value))"], `${code("repeat")} traži blok za slova, a ${code("String")} se premešta u prvo mesto. Vlasnik slova je sada <b>vrednost u prostoru</b>, a ${code("a")} je pogled na nju.`),
        step([run(own(), rest(0, ON), to("a"), to("b", ON))], [box(2), la(), lb(ON)], [3, 0], 'let b = bump.alloc("b".repeat(2)).expect("ima mesta");', `Isto za drugi tekst. Prostor je pun, a na heap-u su tri bloka.`),
        step([run(own(), rest(0), to("a", ON), to("b", ON))], [box(2), la(ON), lb(ON)], [3, 0], 'format!("{a}{b}")', `Čitanje radi kao i uvek: od pogleda do ${code("String")}-a, pa do slova.`),
        step([], [box(2, FREED), la(BAD), lb(BAD)], [3, 1], 'format!("{a}{b}")', `Prostor je vraćen jednim oslobađanjem. Slova oba teksta su ostala, a adrese ka njima su nestale zajedno sa prostorom. Niko više ne može da ih oslobodi.`, { answer: `${A}bb` }),
      ];
    },
  };

  // ---------- 6. deo iz prošlog kruga ----------
  const ERR = "E0499: room je već pozajmljen, i a se još koristi";
  const kept = {
    id: "greska", tab: "6. E0499", name: "Deo iz prošlog kruga", file: "kept_part", fails: "E0499", title: "Novi krug dok neko drži staro", ...pic(320),
    lead: "Tipična greška sa ovakvim alokatorom: prostor je vraćen na početak, a jedan deo iz prošlog kruga se još čita. Ovde se to ne prevodi.",
    pro: "Vraćanje prostora prevodilac veže za kraj svih pogleda", con: "I pogled koji bi slučajno ostao netaknut sprečava novi krug",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0499]: cannot borrow \`room\` as mutable more than once at a time</code>. Pokaže prvu pozajmicu, drugu, i red u kome se prva još koristi.</p>`],
      ["Otkud veza između a i room", `<p>Iz potpisa: ${code("alloc")} vraća ${code("Option<&'a mut [u8]>")}, a ${code("'a")} je trajanje pozajmice prostora, a ne poziva. Zato ${code("a")} sme da nadživi i sam ${code("bump")}, ali ne i pozajmicu iz koje je nastao. O tome šta takva oznaka znači je stranica ${page("lifetimes", "Lifetimes")}.</p>`],
      ["Sa brojevima ovo prolazi", `<p>Da se umesto pogleda čuvao opseg ${code("0..3")}, isti program bi se preveo i pročitao tuđa slova. To je isti kvar kao u prvom programu na stranici ${page("allocator", "What the allocator does")}.</p>`],
      ["Kako se popravlja", `<p>Rezultat kruga se prepiše van prostora pre nego što novi krug počne, na primer sa ${code("to_vec()")}. Ako takvih rezultata ima mnogo, to su vrednosti dužeg veka, i traže svoj prostor.</p>`],
    ],
    frames({ n }) {
      const one = "a".repeat(n), two = "bb" + one.slice(2), a = (o) => view("a", n, o);
      return [
        begin(`Počinje kao treći program, samo što se deo iz prvog kruga čuva.`),
        step([run(owner(ON))], [room("", 0)], [1, 0], ROOM, `Prostor od 16 bajtova.`),
        step([run(owner(), view("bump.rest", 16 - n), a(ON))], [room(one, n, [0, n])], [1, 0], [BUMP, "let a = bump.alloc(n, b'a');"], `${code("a")} dobija ${some(n)} sa početka.`),
        step([run({ ...owner(), ...BAD }, view("bump.rest", 16 - n), a())], [room(one, n, [0, n], "compare")], [1, 0], "let mut next = Bump { rest: &mut room };", `Novi krug traži ceo prostor, a ${code("a")} se pominje i u poslednjem redu. Prevodilac staje ovde.`, { error: ERR }),
        step([run(owner(), view("bump.rest", 16 - n), a(), view("next.rest", 14), view("b", 2, ON))], [room(two, Math.max(2, n), [0, 2])], [1, 0], "let b = next.alloc(2, b'b');", `Da se prevede: ${code("b")} bi dobio mesta 0 i 1, ${n === 1 ? `a mesto 0 drži ${code("a")}` : `a oba drži ${code("a")}`}.`, { error: ERR }),
        step([run(owner(), view("bump.rest", 16 - n), a({ bad: true, ...BAD }), view("next.rest", 14), view("b", 2))], [room(two, Math.max(2, n), [0, Math.min(2, n)], "compare")], [1, 0], 'format!("{a:?} {b:?}")', `${code("a")} bi pročitao ${code(two.slice(0, n))} umesto ${code(one)}. Ništa ne bi palo, samo bi podatak bio pogrešan.`, { error: ERR, answer: "ne prevodi se: E0499" }),
      ];
    },
  };

  LC.start({
    title: "Bump allocation", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Delovi se izdaju jedan za drugim iz jednog bloka, a vraćaju svi odjednom: praznine, novi krug, mesta kao brojevi i Drop koji se ne zove.",
    main: { param: "n", arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "dužina drugog dela", size: 4 }],
      presets: [{ label: "Tri bajta", values: { n: "3" } }, { label: "Osam: popuni do kraja, bez praznine", values: { n: "8" } }, { label: "Devet: treći deo ne staje", values: { n: "9" } }],
      parse({ n }) {
        if (!/^\s*[1-9]\s*$/.test(n)) throw new Error("Za prikaz: od 1 do 9 bajtova.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 9) }),
      valid: ({ n }, answer, { id }) => answer === { redom: n > 8 ? `false, slobodno ${14 - n}` : `true, slobodno ${8 - n}`, praznine: `${n > 8 ? 24 : 16} ${n + 8}`, krug: ("bb" + "a".repeat(Math.max(0, n - 2))).padEnd(16, "-"), brojevi: `cccc${"b".repeat(n)}aaa`, drop: `${"a".repeat(n)}bb`, greska: "ne prevodi se: E0499" }[id],
    },
    scenes: [parts, aligned, rounds, ranges, leak, kept],
    compare: {
      tab: "Pravila", verdictTitle: "Za vrednosti koje nestaju zajedno",
      verdict: () => `<table><thead><tr><th>kako se pamti deo</th><th>prostor sme da raste</th><th>pogrešan pristup</th><th>Drop</th></tr></thead><tbody>
        <tr><td>pogled ${code("&mut [u8]")}</td><td>ne</td><td>ne prevodi se</td><td>nije potreban, to su bajtovi</td></tr>
        <tr><td>opseg u ${code("String")}-u</td><td>da</td><td>tuđ tekst ili panika</td><td>nije potreban, to su slova</td></tr>
        <tr><td>broj u ${code("Vec<T>")}</td><td>da</td><td>tuđa vrednost ili panika</td><td>zove se</td></tr>
        <tr><td>pogled u ${code("[MaybeUninit<T>]")}</td><td>ne</td><td>ne prevodi se</td><td><b>ne zove se</b></td></tr></tbody></table>
        <p>Podrazumevano ne treba nijedan: ${code("Box")}, ${code("Vec")} i ${code("String")} su dovoljni. Kad ima mnogo sitnih vrednosti istog veka, prvo probaj opseg u ${code("String")}-u ili broj u ${code("Vec<T>")}-u. Pogledi su bolji kad se najveća veličina zna unapred. Vreme ovde nije mereno, nego samo broj blokova.</p>`,
      article: [
        ["Gde gubi", `<ul><li><b>Vrednosti različitog veka.</b> Jedna dugovečna drži ceo prostor, a sve kratkotrajne oko nje su potrošeno mesto.</li><li><b>Vrednosti koje rastu.</b> Deo iza kog već stoji drugi ne može da se produži. Mora na nov, a stari ostaje neiskorišćen do kraja kruga.</li><li><b>Malo vrednosti.</b> Za desetak ${code("Box")}-ova ušteda je desetak traženja, a program dobija još jedno pravilo o trajanju.</li><li><b>Nepoznata ukupna veličina.</b> Prevelik prostor stoji prazan, a premali odbija zahteve ili se seli.</li></ul>`],
        ["Razlika od opšteg alokatora", `<p>${page("allocator", "Alokator sa spiskom slobodnih")} može da vrati bilo koji deo u bilo kom trenutku, pa zato pretražuje, spaja i ostaje usitnjen. Ovde usitnjenosti nema, jer se u sredini nikad ništa ne oslobađa. Oba rade nad istim običnim blokom; razlika je samo u tome šta je obećano korisniku.</p>`],
        ["Isto to već radi stack", `<p>Okvir funkcije se dodaje pomeranjem jedne adrese, i nestaje vraćanjem iste. Razlika je u trajanju: okvir živi koliko i poziv, a prostor koliko i njegov vlasnik. Vidi ${page("stack_frames", "Function calls and stack frames")}.</p>`],
        ["Povezane stranice", `<ul><li>${page("allocator", "<b>What the allocator does</b>")}: spisak slobodnih, spajanje i usitnjenost.</li><li><a href="../../rust_patterns/arena_indices/index.html"><b>Arena indices</b></a>: ista ideja za stabla i grafove.</li><li>${page("mutable_slices", "<b>Mutable sub-slices</b>")}: kako jedan niz da više odvojenih pogleda za izmenu.</li><li>${page("vec_reuse", "<b>Reusing a Vec</b>")}: jedan blok kroz više krugova.</li><li>${page("struct_layout", "<b>Struct layout and padding</b>")}: ista praznina, unutar jedne strukture.</li><li>${page("memory_leaks", "<b>Memory leaks</b>")}: drugi načini da vlasnik nestane, a blok ostane.</li><li><a href="../allocator/index.html"><b>What the allocator does</b></a>: šta sve radi alokator koji prima delove nazad jedan po jedan.</li><li><a href="../alignment/index.html"><b>Alignment</b></a>: <code>Layout</code> i provera adrese, korak po korak.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/primitive.slice.html#method.split_off_mut", "split_off_mut")}, ${doc("std/alloc/struct.Layout.html", "Layout")}, ${doc("std/mem/union.MaybeUninit.html", "MaybeUninit")} i ${doc("error_codes/E0499.html", "E0499")}.</p>`],
      ],
    },
  });
})();
