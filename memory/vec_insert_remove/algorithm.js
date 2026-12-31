// Vec insert and remove: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FOUND = { state: "found" }, NUMS = [10, 20, 30, 40, 50];
  const START = "pub fn run(at: usize)", MAKE = "let mut v = vec![10, 20, 30, 40, 50];", GAP = "·";
  const pic = (height) => ({ height, draw: (f) => LC.memory(f, height) });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/${path}" target="_blank" rel="noopener">${t}</a>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const show = (a) => `[${a.join(", ")}]`, numbers = (k) => `${k} ${k === 1 ? "broj" : k < 5 ? "broja" : "brojeva"}`;
  const V = (len, cap = 5, o = {}) => v("v", `ptr, len ${len}, cap ${cap}`, { to: "h", ...o });
  const span = (from, to, state) => Object.fromEntries(Array.from({ length: Math.max(0, to - from) }, (_, i) => [from + i, state]));
  /** Jedini blok. GAP je mesto čiji se sadržaj više ne računa; crta se isprekidano. */
  const block = (cells, cap = 5, on = {}, o = {}) => [{ id: "h", title: `jedan blok, ${cap} × 4 bajta`, cells, cap, on: { ...Object.fromEntries(cells.flatMap((c, i) => (c === GAP ? [[i, "ghost"]] : []))), ...on }, ...o }];
  const at1 = (stack, heap, hl, say, o = {}) => ({ stack, heap, count: [1, 0], hl: [hl].flat(), say, ...o });
  const begin = (say) => at1([run()], [], START, say, { count: [0, 0] });
  const end = (cap, answer, hl, say) => at1([], block([], cap, {}, { freed: true }), hl, say, { count: [1, 1], answer });
  const made = (say) => at1([run(V(5, 5, ON))], block(NUMS), MAKE, say);
  const without = (k) => NUMS.filter((_, i) => i !== k), hole = (k) => NUMS.map((x, i) => (i === k ? GAP : x));

  // ---------- 1. insert ----------
  const inserted = {
    id: "umetanje", tab: "1. insert", name: "insert", file: "inserted", title: "Jedan ulazi, a svi iza se pomere", ...pic(250),
    lead: "U bloku ima tri slobodna mesta, ali su na kraju. Da bi nov broj stao u sredinu, svi od tog mesta nadalje moraju za jedno mesto udesno.",
    pro: "Redosled ostaje, i nov blok nije potreban dok ima mesta", con: "Što bliže početku, to više pomeranja",
    article: [
      ["Zašto rupa ne može da ostane gde jeste", `<p>${code("Vec")} pamti samo početak, dužinu i kapacitet. Element ${code("i")} je uvek na početku plus ${code("i")} veličina elementa. Zato zauzeta mesta moraju da budu jedno do drugog, od prvog do poslednjeg, a slobodna samo iza njih.</p>`],
      ["Šta se tačno pomera", `<p>Od mesta ${code("at")} do kraja, dakle ${code("len - at")} elemenata, svaki tačno jednom. Pomera se ceo komad odjednom, a ne element po element. Kad su elementi tekstovi, pomeraju se po 24 bajta, koliko ${code("String")} ima na tom mestu; slova ostaju gde su. To proverava test <code>letters_do_not_move</code>.</p>`],
      ["Kad mesta nema", `<p>Pun niz prvo mora u veći blok, isto kao kod ${code("push")}; to je stranica <a href="../vec_growth/index.html">Vec growth and reallocation</a>. Zato je ovde kapacitet 8: da se vidi samo pomeranje. Test <code>insert_into_a_full_vec_grows</code> pokazuje i drugi slučaj.</p>`],
      ["Umetanje u petlji", `<p><code>v.insert(0, x)</code> za svaki od n elemenata pomeri ukupno oko n²/2. Isti niz daju ${code("push")} za sve, pa jedan ${code("reverse")} na kraju. Kad se više elemenata umeće na jedno mesto, uzmi ${concept("splice", "splice")}: ostatak se pomeri zajedno.</p>`],
      ["Dozvoljeno mesto", `<p>Od 0 do dužine, uključujući i nju: <code>insert(len, x)</code> je isto što i ${code("push")}. Preko toga je panika <code>insertion index (is 3) should be &lt;= len (is 2)</code>.</p>`],
    ],
    frames({ at }) {
      const open = [...NUMS.slice(0, at), GAP, ...NUMS.slice(at)], done = open.map((x) => (x === GAP ? 5 : x)), before = (o) => v("before", "adresa", { to: "h", borrow: true, ...o }), k = 5 - at;
      const inside = (...o) => ({ name: "insert", vars: [v("index", at, o[0]), v("element", 5, o[1])] });
      return [
        begin(`Na mesto ${code(at)} treba ubaciti broj 5.`),
        at1([run(V(0, 8, ON))], block([], 8), "let mut v = Vec::with_capacity(8);", `Blok sa osam mesta, sva slobodna.`),
        at1([run(V(5, 8, ON))], block(NUMS, 8), "v.extend([10, 20, 30, 40, 50]);", `Pet brojeva, jedan do drugog. Slobodna su poslednja tri mesta.`),
        at1([run(V(5, 8), before(ON))], block(NUMS, 8), "let before = v.as_ptr();", `Pamti se adresa bloka, da bi se na kraju videlo da li se promenila.`),
        at1([run(V(5, 8), before()), inside(ON, ON)], block(NUMS, 8, span(at, 5, "compare")), "v.insert(at, 5);", `Mesto ${code(at)} je zauzeto. Sve od njega do kraja mora da se skloni: ${numbers(k)}.`),
        at1([run(V(5, 8), before()), inside()], block(open, 8, span(at + 1, 6, "active")), "v.insert(at, 5);", `Pomereni su za jedno mesto udesno, u prvo slobodno na kraju. Na mestu ${code(at)} je sada rupa.`),
        at1([run(V(6, 8, ON), before())], block(done, 8, { [at]: "found" }), "v.insert(at, 5);", `U rupu je upisano 5, i dužina je 6. Upisan je jedan broj, a mesto je promenilo ${code(k)}.`),
        at1([run(V(6, 8), before(), v("same", "true", FOUND))], block(done, 8), "let same = v.as_ptr() == before;", `Blok je isti. Traženja memorije nije bilo, pa brojač ispod slike i dalje stoji na 1.`),
        end(8, `${show(done)} true`, 'format!("{v:?} {same}")', `Pomeranje je bilo ceo trošak ove radnje.`),
      ];
    },
  };

  // ---------- 2. remove ----------
  const removed = {
    id: "brisanje", tab: "2. remove", name: "remove", file: "removed", title: "Zapamćeno mesto sada drži suseda", ...pic(250),
    lead: "Pre brisanja je zapamćeno da je 40 na mestu 3. Posle brisanja mesto 3 i dalje postoji, a na njemu je drugi broj. Greške nema.",
    pro: "Redosled ostaje, a izbačeni element dobija pozivalac", con: "Svako zapamćeno mesto iza izbačenog je pogrešno",
    article: [
      ["Obrnuto od insert", `<p>Element se iznese, a svi iza njega se pomere za jedno mesto <b>ulevo</b>, ukupno ${code("len - at - 1")}. Dužina padne za jedan. Kapacitet i adresa se ne menjaju, pa slobodnog mesta na kraju ima više; test <code>the_block_stays</code>.</p>`],
      ["Zašto prevodilac ovo ne vidi", `<p>${code("place")} je običan broj, i ništa ga ne vezuje za niz. Da je umesto njega zapamćen pogled, <code>let x = &amp;v[3];</code>, i pročitan posle brisanja, program se ne bi preveo. Pogled je stroži, ali se zato ne može čuvati dok se niz menja.</p>`],
      ["Šta pamtiti umesto mesta", `<ul><li>Sam element ili njegov ključ, pa ga ponovo potražiti.</li>
        <li>Ključ koji važi i posle brisanja drugih: <a href="../../data_structures/slab_generations/index.html">Slab with generations</a>.</li>
        <li>Ako se briše više njih, idi od većih mesta ka manjim: tada svako brisanje pomera samo ono što je već obrađeno.</li></ul>`],
      ["Brisanje u petlji", `<p>Ista zamka pravi poznatu grešku da se posle brisanja preskoči sused. Nacrtana je korak po korak, zajedno sa rešenjem, na stranici <a href="../../rust_patterns/retain_drain/index.html">Retain and drain instead of removing in a loop</a>.</p>`],
      ["Brisanje sa početka", `<p>${code("remove(0)")} pomera sve preostale. Red iz koga se stalno uzima prvi treba da bude ${code("VecDeque")}, kod koga se tada pomeri samo oznaka početka: <a href="../vec_deque_ring/index.html">VecDeque in memory</a>.</p>`],
    ],
    frames({ at }) {
      const x = NUMS[at], rest = without(at), k = 4 - at, place = (o) => v("place", 3, o), gone = (o) => v("gone", x, o);
      return [
        begin(`Izbaciće se broj sa mesta ${code(at)}.`),
        made(`Pet brojeva u bloku za tačno pet.`),
        at1([run(V(5), place(ON))], block(NUMS, 5, { 3: "found" }), "let place = 3;", `Pamti se mesto broja 40. U promenljivoj je samo broj 3, bez ikakve veze sa nizom.`),
        at1([run(V(5), place()), { name: "remove", vars: [v("index", at, ON), v("ret", x, ON)] }], block(hole(at), 5, span(at + 1, 5, "compare")), "let gone = v.remove(at);", `Vrednost ${code(x)} je izneta. Rupa ne sme da ostane, pa na red dolaze svi iza nje: ${numbers(k)}.`),
        at1([run(V(4, 5, ON), place(), gone(ON))], block(rest, 5, span(at, 4, "active")), "let gone = v.remove(at);", `Pomereni su za jedno mesto ulevo, i dužina je 4. Poslednje mesto je opet slobodno, a blok je isti.`),
        at1([run(V(4), place(BAD), gone())], block(rest, 5, { 3: "compare" }), "v[place]", `Mesto 3 postoji, pa čitanje prolazi. Na njemu je ${code(50)}, a zapamćeno je bilo zbog ${code(40)}. ${at === 3 ? "Broj 40 je baš taj koji je izbačen." : "Broj 40 je sada na mestu 2."}`),
        end(5, `${x} 50`, 'format!("{gone} {}", v[place])', `Da je niz bio kraći za još jedan, isto čitanje bi oborilo program, i greška bi se bar primetila.`),
      ];
    },
  };

  // ---------- 3. swap_remove ----------
  const swapped = {
    id: "zamena", tab: "3. swap_remove", name: "swap_remove", file: "swapped", title: "Rupu popuni poslednji", ...pic(230),
    lead: "Rupa se zatvara i ako se u nju prebaci samo jedan broj, onaj sa kraja. Ostali ne menjaju mesto, ali redosled više nije isti.",
    pro: "Najviše jedan element se pomeri, ma koliki bio niz", con: "Poslednji se nađe usred niza",
    article: [
      ["Zašto baš poslednji", `<p>Samo njegovo odlaženje ne ostavlja rupu: iza njega nema nikoga, pa je dovoljno smanjiti dužinu.</p>`],
      ["Kad je redosled nevažan", `<p>Spisak otvorenih veza, skup kandidata, čestice na ekranu. Tada je ovo pravi izbor i kad je niz kratak, jer kaže da se na redosled ne računa. Ako je niz sortiran, posle ove radnje više nije, i binarna pretraga u njemu daje pogrešne odgovore.</p>`],
      ["Zapamćena mesta", `<p>Od mesta koje je neko zapamtio pogrešna su samo dva: izbačenog i poslednjeg. Zato se mapa „ključ, pa mesto“ uz ovakav niz ispravlja jednim upisom, za premeštenog. Uzor je stranica pojma ${concept("swap-remove", "swap_remove")}.</p>`],
      ["Kad se izbacuje baš poslednji", `<p>Nema koga da popuni rupu, pa je isto što i ${code("pop")}. Razlika je u praznom nizu: ${code("pop")} vraća ${code("None")}, a ${code("swap_remove(0)")} izaziva paniku.</p>`],
    ],
    frames({ at }) {
      const x = NUMS[at], after = hole(at).slice(0, 4).map((c) => (c === GAP ? 50 : c)), gone = (o) => v("gone", x, o);
      return [
        begin(`Opet se izbacuje broj sa mesta ${code(at)}.`),
        made(`Isti niz kao malopre.`),
        at1([run(V(5)), { name: "swap_remove", vars: [v("index", at, ON), v("ret", x, ON)] }], block(hole(at), 5, { 4: "compare" }), "let gone = v.swap_remove(at);", `Vrednost ${code(x)} je izneta, i ostala je rupa. ${code("remove")} bi sada pomerio sve iza nje: ${numbers(4 - at)}.`),
        at1([run(V(4, 5, ON), gone(ON))], block(after, 5, { [at]: "active" }), "let gone = v.swap_remove(at);", `Umesto toga se prebaci samo poslednji, ${code(50)}. Dužina je 4, a ostali brojevi su tamo gde su i bili.`),
        at1([run(V(4), gone())], block(after, 5, span(0, 4, "found")), 'format!("{gone} {v:?}")', `Čita se ceo niz: ${code(show(after))}. ${at === 3 ? "Ovaj put je redosled slučajno ostao isti, jer je rupa bila odmah ispred poslednjeg." : `Broj 50 je ispred broja ${code(after[at + 1])}, iako je bio na kraju.`}`),
        end(5, `${x} ${show(after)}`, "pub fn run(at: usize) -> String {", `Jedno premeštanje, i toliko bi ih bilo i u nizu od milion brojeva.`),
      ];
    },
  };

  // ---------- 4. drain ----------
  const TAKE = "let mut out = v.drain(at..at + 2);";
  const drained = {
    id: "vadjenje", tab: "4. drain", name: "drain", file: "drained", title: "Prvo se skrati niz, a pomera se na kraju", ...pic(250),
    lead: "<code>drain</code> vadi ceo opseg, ali ne odmah. Dok vađenje traje, niz se pravi da je kraći, a brojevi stoje gde su bili. Ostatak se pomeri jednom, kad iterator nestane.",
    pro: "Ostatak se pomeri jednom, ma koliko elemenata izašlo", con: "Dok iterator živi, niz se ne sme dirati",
    article: [
      ["Zašto dužina padne odmah", `<p>Od prvog ${code("next()")} neki elementi pripadaju drugome, a bajtovi su im i dalje u bloku. Kad bi niz tada tvrdio da ima svih pet, isti element bi mogao da ima dva vlasnika. Zato se dužina prvo spusti na početak opsega, a vrati se kad je red uspostavljen.</p>
        <p>To se spolja vidi ako se iterator zaboravi, pa se njegov ${code("drop")} nikad ne izvrši: u nizu ostane samo ono ispred opsega. Test <code>drain_lowers_the_length_first</code> to potvrđuje za ovu verziju Rusta, a dokumentacija kaže samo da tada elementi mogu da budu izgubljeni, i oni van opsega.</p>`],
      ["Šta je sa onima koje niko nije uzeo", `<p>Nestanu iz niza kao i ostali. ${code("drop(out)")} prvo pusti neuzete, pa onda pomeri ostatak. Zato <code>v.drain(..k);</code> bez ičega dalje jednostavno izbaci prvih ${code("k")}.</p>`],
      ["Uporedi sa remove u petlji", `<p>Deset puta ${code("remove(0)")} nad hiljadu elemenata pomeri ih 9.945, a jedan ${code("drain(..10)")} 990. Oba broja su iz testa <code>moves_by_rule</code>.</p>`],
      ["Kapacitet ostaje", `<p>Kao i kod ${code("clear")}, blok se ne smanjuje. To je i svrha: niz se isprazni sa <code>drain(..)</code>, elementi odu dalje, a mesto čeka sledeće. Vidi <a href="../vec_reuse/index.html">Reusing a Vec</a>.</p>`],
    ],
    frames({ at }) {
      const tail = 3 - at, rest = NUMS.filter((_, i) => i < at || i > at + 1), x = NUMS[at], out = (k, o) => v("out", `preostalo ${k}`, { to: "h", off: 4 * (at + 2 - k), borrow: true, ...o }), first = (o) => v("first", `Some(${x})`, o);
      return [
        begin(`Izlaze dva broja, sa mesta ${code(at)} i ${code(at + 1)}.`),
        made(`Isti niz.`),
        at1([run(V(at, 5, ON), out(2, ON))], block(NUMS, 5, { ...span(at, at + 2, "active"), ...span(at + 2, 5, "ghost") }), TAKE, `Još ništa nije izašlo, a dužina je već ${code(at)}. Niz priznaje samo ono ispred opsega. ${tail ? `Iza njega: ${numbers(tail)}, i za ${tail === 1 ? "njega" : "njih"} sada zna samo ${code("out")}.` : `Iza opsega nema ničega.`}`),
        at1([run(V(at), out(1, ON), first(ON))], block(hole(at), 5, { [at + 1]: "active", ...span(at + 2, 5, "ghost") }), "let first = out.next();", `Prvi je iznet: ${code(x)}. Niko se nije pomerio.`),
        at1([run(V(5 - 2, 5, ON), v("out", "", { moved: "nestao" }), first())], block(rest, 5, span(at, 3, "active")), "drop(out);", `Iterator nestaje. ${code(NUMS[at + 1])} niko nije uzeo, pa se samo pušta. ${tail ? `Zatim se ostatak pomeri za dva mesta ulevo, odjednom: ${numbers(tail)}.` : "Iza opsega nema koga da pomeri."} Dužina je opet prava, 3.`),
        at1([run(V(3), v("out", "", { moved: "nestao" }), first())], block(rest, 5, span(0, 3, "found")), 'format!("{first:?} {v:?}")', `Ostalo je ${code(show(rest))}, istim redom kao pre. Slobodna su dva mesta na kraju bloka.`),
        end(5, `Some(${x}) ${show(rest)}`, START, `Dva broja su izašla, a pomeranja je bilo kao da je izašao jedan komad.`),
      ];
    },
  };

  // ---------- 5. E0499 ----------
  const ERR = "E0499: v je pozajmljen dok out ne završi";
  const wrong = {
    id: "greska", tab: "5. E0499", name: "push usred vađenja", file: "push_while_draining", fails: "E0499", number: true, title: "Slobodno mesto koje nije slobodno", ...pic(300),
    lead: "Dok traje <code>drain</code>, dužina je spuštena, a brojevi koji tek treba da izađu stoje baš iza nje. <code>push</code> piše upravo tamo.",
    pro: "Niz se ne može dopuniti dok je u međustanju", con: "Vađenje mora da se završi pre sledeće izmene",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0499]: cannot borrow \`v\` as mutable more than once at a time</code>. Prva pozajmica je u ${code("drain")}, a produžava je red u kome se ${code("out")} čita.</p>`],
      ["Zašto se ovo ne vidi iz potpisa posla", `<p>Rečenica „izvadi dva, dodaj jedan“ zvuči bezazleno, jer se ${code("push")} odnosi na kraj niza. Ali kraj je u ovom trenutku na mestu ${code("at")}, a ne iza poslednjeg broja. To zna samo ${code("drain")}, i zato pozajmicu drži dok ne vrati niz u red.</p>`],
      ["Kako se popravlja", `<ul><li>Prvo završi vađenje: <code>let out: Vec&lt;i32&gt; = v.drain(at..at + 2).collect();</code>, pa ${code("push")}.</li>
        <li>Ako na mesto izvađenih dolaze novi: ${concept("splice", "splice")} radi oba odjednom.</li>
        <li>Ako izvađeni odmah idu u petlju, stavi ${code("push")} iza nje.</li></ul>`],
      ["Druge greške istog oblika", `<p>${code("push")} dok neko gleda element je E0502, i tamo je razlog seljenje bloka: <a href="../vec_growth/index.html#greska">Vec growth</a>. Ovde se blok ne bi selio, i opet ne sme.</p>`],
    ],
    frames({ at }) {
      const sum = NUMS[at] + NUMS[at + 1], bad = NUMS.map((x, i) => (i === at ? 60 : x)), tail = span(at + 2, 5, "ghost"), out = (o) => v("out", "preostalo 2", { to: "h", off: 4 * at, borrow: true, ...o });
      return [
        begin(`Treba izvaditi dva broja, dodati 60, i sabrati izvađene.`),
        made(`Niz je pun: pet brojeva na pet mesta.`),
        at1([run(V(at, 5, ON), out(ON))], block(NUMS, 5, { ...span(at, at + 2, "active"), ...tail }), "let out = v.drain(at..at + 2);", `Dužina je spuštena na ${code(at)}, a brojevi ${code(NUMS[at])} i ${code(NUMS[at + 1])} čekaju da budu uzeti. Zbir treba da bude ${code(sum)}.`),
        at1([run(V(at, 5, BAD), out())], block(NUMS, 5, { [at]: "compare", [at + 1]: "active", ...tail }), "v.push(60);", `${code("push")} traži ${code("&mut v")}, a tu pozajmicu već ima ${code("out")}. Prevodilac staje ovde.`, { error: ERR }),
        at1([run(V(at + 1, 5, BAD), out(BAD))], block(bad, 5, { [at]: "compare", [at + 1]: "active", ...tail }), "out.sum()", `Da se prevede: po dužini je mesto ${code(at)} prvo slobodno, pa bi 60 bilo upisano <b>preko</b> broja ${code(NUMS[at])}, koji još nije izašao. Zbir bi bio ${code(60 + NUMS[at + 1])} umesto ${code(sum)}.`, { error: ERR, answer: "ne prevodi se: E0499" }),
      ];
    },
  };

  LC.start({
    title: "Vec insert and remove", group: "Heap", home: "memory/index.html", strict: true,
    summary: "Ko se pomera unutar bloka kod insert, remove, swap_remove i drain, i zašto zapamćeno mesto posle brisanja pokazuje na drugi element.",
    main: { param: "at", arg: ({ at }) => ({ name: "index", kind: "copy", lit: String(at), shown: String(at), value: at }) },
    input: {
      fields: [{ id: "at", label: "mesto u nizu", size: 4 }],
      presets: [{ label: "Mesto 1", values: { at: "1" } }, { label: "Početak", values: { at: "0" } }, { label: "Mesto 3: pred kraj", values: { at: "3" } }],
      parse({ at }) {
        if (!/^\s*[0-3]\s*$/.test(at)) throw new Error("Mesto od 0 do 3; niz ima pet brojeva, a četvrti program vadi dva zaredom.");
        return { at: Number(at) };
      },
      random: (rnd) => ({ at: Math.floor(rnd() * 4) }),
      valid({ at }, answer, { id }) {
        const put = [...NUMS], cut = [...NUMS], swap = [...NUMS];
        put.splice(at, 0, 5); cut.splice(at, 2);
        const last = swap.pop(); swap[at] = last;
        return answer === { umetanje: `${show(put)} true`, brisanje: `${NUMS[at]} 50`, zamena: `${NUMS[at]} ${show(swap)}`, vadjenje: `Some(${NUMS[at]}) ${show(cut)}`, greska: "ne prevodi se: E0499" }[id];
      },
    },
    scenes: [inserted, removed, swapped, drained, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Blok stoji, a elementi se pomeraju",
      verdict: () => `<table><thead><tr><th>poziv</th><th>menja mesto</th><th>od hiljadu, na početku</th><th>redosled</th></tr></thead><tbody>
        <tr><td>${code("insert(i, x)")}</td><td>svi od ${code("i")}</td><td>1000</td><td>ostaje</td></tr>
        <tr><td>${code("remove(i)")}</td><td>svi iza ${code("i")}</td><td>999</td><td>ostaje</td></tr>
        <tr><td>${code("swap_remove(i)")}</td><td>samo poslednji</td><td>1</td><td>menja se</td></tr>
        <tr><td>${code("drain(a..b)")}</td><td>svi iza ${code("b")}, jednom</td><td>990 za prvih deset</td><td>ostaje</td></tr>
        <tr><td>${code("push")}, ${code("pop")}</td><td>niko, dok ima mesta</td><td>0</td><td>ostaje</td></tr></tbody></table>
        <p>Ako redosled nije važan, uzmi ${code("swap_remove")}. Ako jeste, a izbacuje se više njih, uzmi ${code("drain")} ili ${code("retain")}. Jedan ${code("insert")} ili ${code("remove")} u kratkom nizu nije problem; postaje kad je u petlji.</p>
        <p>Brojke su prebrojane premeštanjem, u testu <code>moves_by_rule</code>. Brzina nije merena ovde.</p>`,
      article: [
        ["Kad je Vec pogrešan izbor", `<ul><li>Uzima se stalno sa početka: <a href="../vec_deque_ring/index.html">VecDeque</a>.</li>
          <li>Umeće se stalno oko istog mesta, kao u editoru teksta: <a href="../../data_structures/gap_buffer/index.html">Gap buffer</a> rupu drži baš tu.</li>
          <li>Umeće se svuda, a niz mora da ostane sortiran i veliki je: ${concept("btreemap", "BTreeMap")}.</li></ul>
          <p>Povezana lista deluje kao odgovor, jer umetanje ne pomera nikoga. Ali do mesta u sredini mora da se dođe čvor po čvor, a svaki čvor je poseban blok; vidi <a href="../box_list/index.html">Box and linked nodes</a>.</p>`],
        ["Šta ostane na slobodnim mestima", `<p>Stari bajtovi. Niko ih ne briše, a dužina kaže da se ne računaju. Zato su na slici prazna i isprekidana: iz bezbednog Rusta se ne mogu pročitati.</p>`],
        ["Povezane stranice", `<ul><li><a href="../vec_growth/index.html"><b>Vec growth and reallocation</b></a>: kad se menja i sam blok.</li>
          <li><a href="../vec_reuse/index.html"><b>Reusing a Vec</b></a>: pražnjenje bez puštanja bloka.</li>
          <li><a href="../take_replace_swap/index.html"><b>Take, replace and swap</b></a>: iznošenje elementa bez pomeranja ostalih.</li>
          <li><a href="../../rust_patterns/retain_drain/index.html"><b>Retain and drain instead of removing in a loop</b></a>: brisanje po uslovu.</li>
          <li>Kao pojmovi: ${concept("vec-insert", "insert")}, ${concept("vec-remove", "remove")}, ${concept("swap-remove", "swap_remove")}, ${concept("drain", "drain")}.</li><li><a href="../linked_list_layout/index.html"><b>LinkedList in memory</b></a>: umetanje bez pomeranja članova, i zašto je ipak sporije.</li></ul>`],
        ["Dokumentacija", `<p>${doc("std/vec/struct.Vec.html#method.insert", "Vec::insert")}, ${doc("std/vec/struct.Vec.html#method.remove", "remove")}, ${doc("std/vec/struct.Vec.html#method.swap_remove", "swap_remove")}, ${doc("std/vec/struct.Vec.html#method.drain", "drain")} i ${doc("error_codes/E0499.html", "E0499")}.</p>`],
      ],
    },
  });
})();
