// Recursion and stack overflow: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(n: u64) -> u64 {", H = 520, draw = (f) => LC.memory(f, H);
  const level = (k, ...vars) => ({ name: `sum(${k})`, vars: [v("n", k), ...vars] });
  const descent = {
    id: "okviri", tab: "1. Okvir po pozivu", name: "Rekurzija", file: "descent", title: "Svaki poziv ima svoje n", height: H,
    lead: "Funkcija zove samu sebe, ali to nije ista promenljiva <code>n</code>. Svaki poziv dobija nov okvir na stack-u, a stariji čekaju.",
    pro: "Kod liči na pravilo: zbir do n je n i zbir do n − 1", con: "Mesta na stack-u treba koliko i poziva",
    article: [
      ["Dva smera", `<p>Dok se silazi, ništa se ne sabira: pozivi se samo ređaju. Ceo račun se desi u povratku, kad svaki okvir dobije broj od onog ispod sebe. Zato red <code>n + rest</code> prvo izvrši <b>poslednji</b> poziv.</p>`],
      ["Šta je u okviru", `<p>Parametri, lokalne promenljive i mesto na koje se vraća. Poslednje nije nacrtano. Koliko bajtova je to ukupno, odlučuje prevodilac, i nije isto u običnom i u optimizovanom programu.</p>`],
      ["Zašto mora da postoji kraj", `<p>Grana <code>if n == 0</code> jedina ne zove dalje. Bez nje bi se okviri ređali dok ima mesta; to je treći program, samo iz drugog razloga.</p>`],
    ],
    frames({ n }) {
      const f = [{ stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Prazan okvir. Heap se u ovom programu ne koristi.` }], down = (to) => Array.from({ length: n - to + 1 }, (_, i) => level(n - i));
      for (let k = n; k >= 0; k--) {
        const s = down(k); s[s.length - 1] = { name: `sum(${k})`, vars: [v("n", k, ON)] };
        f.push({ stack: [run(), ...s], heap: [], count: [0, 0], hl: [k === n ? "sum(n)" : k ? "let rest = sum(n - 1);" : "if n == 0 {"],
          say: k === n ? `Prvi poziv. U njegovom okviru ${code("n")} je ${code(k)}.` : k ? `Okvir iznad nije gotov: čeka broj za ${code("rest")}. Ispod njega nastaje nov, sa svojim ${code("n")}, koje je ${code(k)}.` : `Poslednji poziv. Ovde je ${code("n")} nula, pa se ne zove dalje. Okvira za ${code("sum")} je sada ${n + 1}, i to je najviše što će ih biti odjednom.` });
      }
      for (let k = 1, rest = 0; k <= n; rest += k, k++) {
        const s = down(k); s[s.length - 1] = level(k, v("rest", rest, ON));
        f.push({ stack: [run(), ...s], heap: [], count: [0, 0], hl: ["n + rest"], say: k === 1 ? `${code("sum(0)")} je vratio 0 i njegov okvir je nestao. Tek sada počinje sabiranje: 1 + 0.` : `Nestao je još jedan okvir. Ovaj je dobio ${code(rest)}, i vraća ${k} + ${rest} = ${k + rest}.` });
      }
      f.push({ stack: [], heap: [], count: [0, 0], answer: String((n * (n + 1)) / 2), hl: [START], say: `Svi okviri su nestali, obrnutim redom od onog kojim su nastali. Rezultat je ${code((n * (n + 1)) / 2)}.` });
      return f;
    },
    draw,
  };
  const looping = {
    id: "petlja", tab: "2. Petlja", name: "Petlja", file: "looping", title: "Jedan okvir, ma koliko bilo brojeva", height: 230,
    lead: "Isti zbir bez rekurzije. Umesto novih okvira menjaju se iste dve promenljive.",
    pro: "Stalan prostor na stack-u", con: "Za stablo ili zagrade petlja sama nije dovoljna; tada treba četvrti program",
    article: [
      ["Kada rekurzija nije potrebna", `<p>Ovde nijedan poziv nije morao ništa da pamti osim zbira, pa je okvir po broju bio suvišan. Kad poziv posle povratka ima još posla, na primer drugu granu stabla, to što čeka mora negde da stoji.</p>`],
      ["Da li prevodilac to uradi sam", `<p>Ponekad. Isti program iz sledećeg taba, preveden sa <code>rustc -O</code>, na ovom računaru ne padne nego izračuna zbir. Bez <code>-O</code> padne. Rust to ne obećava, pa program ne sme na to da se osloni.</p>`],
    ],
    frames({ n }) {
      const f = [{ stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." }, { stack: [run(v("total", 0, ON))], heap: [], count: [0, 0], hl: ["let mut total = 0;"], say: `${code("total")} je jedno mesto, i ostaje isto do kraja.` }];
      for (let i = 1, t = 1; i <= n; i++, t += i) f.push({ stack: [run(v("total", t, ON), v("i", i))], heap: [], count: [0, 0], hl: ["total += i;"], say: i === 1 ? `Dodaje se 1. Ništa novo nije nastalo, samo je broj prepisan preko starog.` : `${code("i")} je ${i}, a zbir ${code(t)}. Okvir je i dalje jedan.` });
      f.push({ stack: [], heap: [], count: [0, 0], answer: String((n * (n + 1)) / 2), hl: [START], say: `Vraća se ${code((n * (n + 1)) / 2)}. Za milion brojeva slika bi bila ista.` });
      return f;
    },
    draw: (f) => LC.memory(f, 230),
  };
  const FULL = "stack overflow: za sledeći okvir nema mesta", MANY = v("n", "sve manje");
  const overflow = {
    id: "prepunjen", tab: "3. Stack overflow", name: "Prepunjen stack", file: "overflow", crashes: "has overflowed its stack", title: "Ispravna funkcija, a program pada", height: H,
    lead: "Isti <code>sum</code>, pozvan sa milion puta većim brojem. Prevodi se bez upozorenja, jer prevodilac ne računa koliko će duboko pozivi otići.",
    pro: "Program stane odmah, umesto da piše preko tuđe memorije", con: "Ne može da se uhvati kao greška: nema ni Result ni panike",
    article: [
      ["Koliko mesta ima", `<p>Na ovom Linux-u glavna nit dobija 8 MB (<code>ulimit -s</code>), a nit iz <code>std::thread</code> 2 MB, osim ako se traži drugačije. Heap takvu malu granicu nema.</p>`],
      ["Zašto je kraj tako nagao", `<p>Ispod stack-a stoji zaštićena strana memorije. Ko u nju upiše, sistem ga zaustavi. Rust tada samo ispiše <code>has overflowed its stack</code> i prekine ceo program. Za razliku od panike, <code>drop</code> se ne poziva i <code>catch_unwind</code> ne pomaže, jer ni za to nema mesta.</p>`],
      ["Šta da se uradi", `<ul><li>Petlja, kad ništa ne mora da se pamti.</li><li>Sopstveni stek u <code>Vec</code>, kao u sledećem tabu.</li><li>Veći stack za jednu nit: <code>thread::Builder::new().stack_size(...)</code>. Test <code>a_bigger_stack_is_enough</code> tako pušta baš ovaj program, i on tada prođe.</li></ul>`],
      ["Gde se stvarno javlja", `<p>Čitanje podataka koje šalje neko drugi: tekst sa sto hiljada otvorenih zagrada, duboko ugnežđen JSON. I tiho: dugačka lista od <code>Box</code> čvorova se briše rekurzivno, pa padne na <code>drop</code>; vidi <a href="../box_list/index.html#skidanje">Box and linked nodes</a>.</p>`],
    ],
    frames({ n }) {
      const N = n * 1000000, more = { name: "i tako dalje", vars: [MANY] };
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Početak je isti kao u prvom programu." },
        { stack: [run(), { name: `sum(${N})`, vars: [v("n", N, ON)] }], heap: [], count: [0, 0], hl: ["sum(n * 1_000_000)"], say: `Prvi poziv. Da bi bio gotov, ispod njega mora istovremeno da stane još ${code(N)} okvira.` },
        { stack: [run(), level(N), { name: `sum(${N - 1})`, vars: [v("n", N - 1, ON)] }], heap: [], count: [0, 0], hl: ["let rest = sum(n - 1);"], say: `Drugi okvir. Svaki je mali, ali se nijedan ne vraća dok ne stigne do nule.` },
        { stack: [run(), level(N), level(N - 1), { ...more, vars: [{ ...MANY, ...ON }] }], heap: [], count: [0, 0], hl: ["let rest = sum(n - 1);"], say: `Okviri se ređaju dalje. Na slici su zbijeni u jedan; stvarno ih je mnogo, a mesto za stack je unapred određeno.` },
        { stack: [run(), level(N), level(N - 1), { ...more, vars: [{ ...MANY, ...BAD }] }], heap: [], count: [0, 0], error: FULL, crash: "stack overflow", answer: "pada: stack overflow", hl: ["let rest = sum(n - 1);"], say: `Mesta više nema, a ${code("n")} još nije nula. Program se prekida na ovom redu. Nijedan okvir se ne vraća, i nijedan ${code("drop")} se ne poziva.` },
      ];
    },
    draw,
  };
  const own = {
    id: "svoj_stek", tab: "4. Stek na heap-u", name: "Sopstveni stek", file: "own_stack", title: "Ono što čeka stoji u Vec-u", height: 250,
    lead: "Isti silazak i povratak kao u prvom programu, ali brojevi koji čekaju stoje na heap-u. Tamo ih može biti koliko ima memorije.",
    pro: "Dubina nije ograničena stack-om", con: "Duži kod, i mora da se odluči šta tačno treba zapamtiti",
    article: [
      ["Šta je ušteđeno", `<p>U <code>Vec</code> ide samo broj, 8 bajtova. Okvir funkcije uz to nosi povratnu adresu, <code>rest</code> i ono što prevodilac doda. Koliko je to ukupno, ovde nije mereno.</p>`],
      ["Kad je ovo zaista potrebno", `<p>Za zbir je dovoljna petlja. Za obilazak stabla nije, jer posle levog deteta čeka desno. Tada se čvorovi koji čekaju stavljaju u <code>Vec</code>; vidi <a href="../../problems/leetcode_0094_inorder_traversal/index.html#stek">obilazak stabla sa stekom</a>.</p>`],
      ["Zašto kapacitet 4", `<p>Prvi <code>push</code> u prazan <code>Vec</code> brojeva odmah traži mesto za četiri, da sledeći ne bi opet tražili. Test <code>the_first_push_makes_room_for_four</code> to proverava. Kako raste dalje, piše na stranici <a href="../vec_growth/index.html">Vec growth</a>.</p>`],
    ],
    frames({ n }) {
      const vec = (len, o = {}) => v("wait", `ptr, len ${len}, cap 4`, { to: "w", ...o }), box = (cells, o = {}) => ({ id: "w", title: "brojevi od wait", cells, cap: 4, ...o });
      const f = [{ stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Prazan okvir." }, { stack: [run(v("wait", "ptr, len 0, cap 0", ON))], heap: [], count: [0, 0], hl: ["let mut wait = Vec::new();"], say: `Prazan ${code("Vec")} još ne traži memoriju.` }], cells = [];
      for (let k = n; k > 0; k--) { cells.push(String(k)); f.push({ stack: [run(vec(cells.length), v("k", k))], heap: [box([...cells], { on: { [cells.length - 1]: "active" } })], count: [1, 0], hl: ["wait.push(k);"], say: k === n ? `Silazak. Umesto okvira, na heap ide samo broj ${code(k)}.` : `Dopisuje se ${code(k)}. Na stack-u ništa ne raste.` }); }
      for (let k = 1, t = 1; k <= n; k++, t += k) { cells.pop(); f.push({ stack: [run(vec(cells.length), v("total", t, ON))], heap: [box([...cells])], count: [1, 0], hl: ["total += top;"], say: k === 1 ? `Povratak. Skida se poslednji dodat, 1, baš kao što se prvi vratio poslednji poziv.` : `Skinut je ${code(k)}, a zbir je ${code(t)}.` }); }
      f.push({ stack: [], heap: [box([], FREED)], count: [1, 1], answer: String((n * (n + 1)) / 2), hl: [START], say: `Isti rezultat, ${code((n * (n + 1)) / 2)}. ${code("wait")} nestaje i oslobađa svoje mesto.` });
      return f;
    },
    draw: (f) => LC.memory(f, 250),
  };

  LC.start({
    title: "Recursion and stack overflow", group: "Stack", home: "memory/index.html", strict: true,
    summary: "Svaki poziv dobija svoj okvir. Kako se okviri ređaju i nestaju, i šta se desi kad za sledeći nema mesta.",
    main: { param: "n", number: true, arg: ({ n }) => ({ name: "count", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "n", label: "broj n", size: 4 }],
      presets: [{ label: "Tri", values: { n: "3" } }, { label: "Četiri", values: { n: "4" } }, { label: "Jedan", values: { n: "1" } }],
      parse({ n }) {
        if (!/^[1-4]$/.test(n.trim())) throw new Error("Broj od 1 do 4.");
        return { n: Number(n) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 4) }),
      valid: ({ n }, answer, { id }) => answer === (id === "prepunjen" ? "pada: stack overflow" : String([0, 1, 3, 6, 10][n])),
    },
    scenes: [descent, looping, overflow, own],
    compare: {
      tab: "Pravila", verdictTitle: "Dubina poziva je potrošnja memorije",
      verdict: () => `<table><thead><tr><th>oblik</th><th>na stack-u</th><th>na heap-u</th><th>za veliko n</th></tr></thead><tbody>
        <tr><td>rekurzija</td><td>okvir po pozivu</td><td>ništa</td><td>pada</td></tr>
        <tr><td>petlja</td><td>jedan okvir</td><td>ništa</td><td>radi</td></tr>
        <tr><td>stek u <code>Vec</code>-u</td><td>jedan okvir</td><td>po broj za svaki nivo</td><td>radi</td></tr></tbody></table>
        <p>Rekurzija je u redu kad se zna da dubina ostaje mala: uravnoteženo stablo od milion čvorova ima oko 20 nivoa. Nije u redu kad dubinu bira onaj ko šalje podatke.</p>`,
      article: [
        ["Pitanje pre svake rekurzije", `<p>Ne „koliko ima poziva ukupno“, nego „koliko ih čeka u isto vreme“. Obilazak stabla pozove funkciju za svaki čvor, ali istovremeno čekaju samo oni na putu od korena.</p>`],
        ["Povezane stranice", `<ul><li><a href="../../concepts/rekurzija.html"><b>Recursion</b></a>: kao tehnika, sa zadacima.</li><li><a href="../../algorithms/dfs/index.html#stek"><b>Depth-first search</b></a>: obilazak sa sopstvenim stekom.</li><li><a href="../thread_functions/index.html#builder"><b>thread::Builder</b></a>: gde se zadaje veličina stack-a.</li><li><a href="../panic_unwind/index.html"><b>Panic and unwinding</b></a>: panika razmota okvire, a prepunjen stack prekine ceo program.</li><li><a href="../stack_frames/index.html"><b>Function calls and stack frames</b></a>: šta je u jednom okviru, i zašto sledeći poziv dobije isto mesto.</li><li><a href="../large_arrays/index.html"><b>Large arrays and the stack</b></a>: isti pad zbog jednog velikog okvira, umesto mnogo malih.</li><li><a href="../thread_stacks/index.html"><b>Thread stacks</b></a>: zašto ista rekurzija prođe u glavnoj niti, a u drugoj sruši program.</li><li><a href="../future_size/index.html"><b>Future size</b></a>: zašto rekurzija u <code>async fn</code> traži <code>Box::pin</code>.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/thread/index.html#stack-size" target="_blank" rel="noopener">std::thread, Stack size</a> i <a href="https://doc.rust-lang.org/std/thread/struct.Builder.html#method.stack_size" target="_blank" rel="noopener">Builder::stack_size</a>.</p>`],
      ],
    },
  });
})();
