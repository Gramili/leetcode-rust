// Two-phase borrows: stanja memorije korak po korak unutar jednog reda, i ispod njih ko u kom koraku sme šta.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, DIM = { state: "dim" }, FREED = { freed: true };
  const START = "pub fn run(nums: &[usize]) -> String {", MADE = "let mut v = nums.to_vec();", OUT = 'format!("{v:?}")';
  const show = (a) => `[${a.join(", ")}]`;
  // Pun niz pri dodavanju traži dvostruko mesto, a najmanje za četiri broja.
  const grown = (n) => Math.max(4, 2 * n);
  const vec = (len, cap, to, o = {}) => v("v", `ptr, len ${len}, cap ${cap}`, { to, ...o });
  const old = (a, o = {}) => ({ id: "h", title: "brojevi od v", cells: a.map(String), ...o });
  const was = (a, o = {}) => old(a, { title: "staro mesto", freed: true, ...o });
  const fresh = (a, cap, o = {}) => ({ id: "n", title: "novo mesto od v", cells: a.map(String), cap, ...o });
  // Prvi argument je adresa promenljive v; dok se računaju ostali, stoji bez imena u okviru run.
  const first = (o = {}) => v("1. argument", "adresa", { borrow: true, to: "run.v", ...o });
  const W = "piše", R = "čita", Z = "spava", KEPT = "rezervisan", WAIT = "čeka", _ = null;
  const scene = (o, mem, cols, rows, steps) => {
    const life = { title: "ko šta sme, korak po korak", legend: o.fails ? "prazno: ne učestvuje, crveno: hoće, a ne sme" : "rezervisan: za sada samo čita, prazno: ne učestvuje", cols, rows: rows.map(([name, ...parts]) => ({ name, parts })) };
    return {
      ...o, height: mem + LC.lifeline.height(rows.length),
      frames: (input) => steps(input).map(({ at, ...f }) => ({ ...f, life: { ...life, at } })),
      draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)],
    };
  };
  const begin = (say) => ({ at: -1, stack: [run()], heap: [], count: [0, 0], hl: [START], say });
  const made = (a, say) => ({ at: 0, stack: [run(vec(a.length, a.length, "h", ON))], heap: [old(a)], count: [1, 0], hl: [MADE], say });

  const PUSH = "v.push(v.len());";
  const working = scene({
    id: "radi", tab: "1. v.push(v.len())", name: "Kratak zapis", file: "working", title: "Prvo rezerviši, pa tek onda menjaj",
    lead: "<code>push</code> traži <code>&amp;mut v</code>, a <code>v.len()</code> traži <code>&amp;v</code>. Dva pogleda u istom redu, od kojih jedan menja, a program se ipak prevodi. Slika deli taj jedan red na korake.",
    pro: "Uobičajen zapis radi, bez pomoćne promenljive", con: "Važi samo za pozajmicu koju prevodilac napravi sam",
    article: [
      ["Kojim redom se poziv računa", `<p>S leva na desno: prvo ono ispred tačke, pa argumenti, pa tek onda telo metode. <code>v.push(v.len())</code> zato znači: uzmi adresu od <code>v</code> za izmenu, izračunaj <code>v.len()</code>, pozovi <code>push</code>. Pozajmica za izmenu nastaje <b>pre</b> nego što se pročita dužina.</p>`],
      ["Dva koraka", `<p>Kad pozajmicu napravi sam prevodilac, zbog tačke, ona prvo samo <b>rezerviše</b> niz. Dok je rezervisana, važi kao običan <code>&amp;v</code>: i drugi smeju da čitaju. Na početku poziva se <b>aktivira</b>, i od tada je pravi <code>&amp;mut</code>, sam na svetu. U dokumentaciji se to zove <i>two-phase borrow</i>.</p>`],
      ["Zašto je to bezbedno", `<p>Između rezervacije i poziva kroz nju niko ne piše. Argument pročita broj i završi, pa u trenutku kad <code>push</code> krene, čitalaca više nema. Test sa slike: posle poziva su u nizu stari brojevi i dužina od <b>pre</b> dodavanja.</p>`],
      ["Šta to košta", `<p>Ništa dok program radi. Rezervacija postoji samo u proveri; u programu je to jedna ista adresa.</p>`],
      ["Još mesta gde radi", `<p><code>v.insert(v.len(), x)</code>, <code>v.truncate(v.len() - 1)</code> i <code>v.push(v[0])</code>. Radi i kroz <code>r: &amp;mut Vec</code>, ako i argument ide kroz njega: <code>r.push(r.len())</code>. Red <code>v[0] += v.len()</code> prolazi iz drugog razloga: kod brojeva se prvo izračuna desna strana. Sve je u testovima.</p>`],
    ],
  }, 250, ["let mut v", "&mut v", "v.len()", "push", "format!"], [["v", W, R, R, Z, R], ["1. argument", _, KEPT, KEPT, W, _]], ({ nums: a }) => {
    const n = a.length, cap = grown(n), b = [...a, n], call = (o) => ({ name: "push", vars: [v("self", "adresa", { borrow: true, to: "run.v", ...o }), v("value", n, o)] });
    return [begin("Prazan okvir. Kolone u tabeli ispod slike su koraci, a tri srednja su delovi istog reda."),
      made(a, `${code("v")} je kopija ulaza. Mesta ima tačno za ${code(n)}, pa će ${code("push")} morati da traži veće.`),
      { at: 1, stack: [run(vec(n, n, "h"), first(ON))], heap: [old(a)], count: [1, 0], hl: [PUSH], say: `Prvi deo reda: ono ispred tačke. ${code("push")} će menjati niz, pa se uzima njegova adresa. Za sada je samo <b>rezervisana</b>: kroz nju još niko ne piše.` },
      { at: 2, stack: [run(vec(n, n, "h"), first(), v("2. argument", n, ON))], heap: [old(a)], count: [1, 0], hl: [PUSH], say: `Drugi deo: ${code("v.len()")}. Rezervacija dozvoljava čitanje, pa se dobija ${code(n)}. Broj je prepisan i više ne zavisi od niza.` },
      { at: 3, stack: [run(vec(n, n, "h", DIM)), call(ON)], heap: [old(a)], count: [1, 0], hl: [PUSH], say: `Tek sada počinje ${code("push")}. Rezervacija postaje prava pozajmica za izmenu. Niko drugi više ne gleda, jer je argument gotov.` },
      { at: 3, stack: [run(vec(n + 1, cap, "n", DIM)), call()], heap: [was(a), fresh(b, cap, { on: { [n]: "active" } })], count: [2, 1], hl: [PUSH], say: `Niz je bio pun, pa se seli na mesto za ${code(cap)}, i dopisuje se ${code(n)}.` },
      { at: 4, stack: [run(vec(n + 1, cap, "n", ON))], heap: [was(a), fresh(b, cap)], count: [2, 1], hl: [OUT], say: `Red je gotov, i pozajmica sa njim. ${code("v")} se čita pod svojim imenom.` },
      { at: 4, stack: [], heap: [was(a), fresh(b, cap, FREED)], count: [2, 2], answer: show(b), hl: [OUT], say: `Kraj funkcije. Poslednji broj u nizu je dužina od pre dodavanja, jer je pročitana pre poziva.` },
    ];
  });

  const E1 = "E0502: v.len() čita niz, a &mut v već važi", FULL = "Vec::push(&mut v, v.len());";
  const written = scene({
    id: "ispisano", tab: "2. E0502", name: "Napisano &mut", file: "written_out", fails: "E0502", title: "Isti poziv, samo ispisan do kraja",
    lead: "<code>v.push(x)</code> je kraći zapis za <code>Vec::push(&amp;mut v, x)</code>. Program radi potpuno isto, a ne prevodi se: <code>&amp;mut</code> koji je napisan rukom ne ume da čeka.",
    pro: "Napisano &mut znači uvek isto: od ovog mesta niko drugi", con: "Zabranjen je i program koji bi radio ispravno",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0502]: cannot borrow \`v\` as immutable because it is also borrowed as mutable</code>. Pokaže tri dela istog reda: <code>&amp;mut v</code>, zatim <code>v</code> u argumentu, i ime funkcije, uz <code>mutable borrow later used by call</code>.</p>`],
      ["U čemu je razlika", `<p>U tome ko je napravio pozajmicu. Dva koraka dobija samo ona koju doda prevodilac: zbog tačke ispred metode, pri predaji već postojećeg <code>&amp;mut</code> funkciji, i kod <code>+=</code> za tipove koji ga sami definišu. Svako <code>&amp;mut</code> koje stoji u kodu važi odmah.</p>`],
      ["Isto to sa imenom", `<p><code>let r = &amp;mut v; r.push(v.len());</code> daje istu grešku, i to je češći oblik. Tamo je popravka da argument ide istim putem: <code>r.push(r.len())</code>. Pozajmica <code>r</code> je puna, ali ona kraća, koju tačka napravi kroz <code>r</code>, opet ima dva koraka.</p>`],
      ["Gde se sreće", `<p>Kod slobodnih funkcija koje primaju <code>&amp;mut</code>: <code>std::mem::replace(&amp;mut v, vec![v.len()])</code>. Popravka je da se broj izračuna u redu iznad; to je poslednji program na ovoj stranici.</p>`],
    ],
  }, 290, ["let mut v", "&mut v", "v.len()", "push"], [["v", W, Z, WAIT, WAIT], ["1. argument", _, W, W, W]], ({ nums: a }) => {
    const n = a.length, cap = grown(n), b = [...a, n];
    return [begin("Prazan okvir. Isti koraci kao u prvom programu."), made(a, `Isti niz.`),
      { at: 1, stack: [run(vec(n, n, "h", DIM), first(ON))], heap: [old(a)], count: [1, 0], hl: [FULL], say: `Uporedi sa prvim programom: tamo je ovde pisalo „rezervisan“. Napisano ${code("&mut v")} odmah daje pravo izmene, i ${code("v")} od ovog koraka <b>spava</b>.` },
      { at: 2, stack: [run(vec(n, n, "h", BAD), first())], heap: [old(a)], count: [1, 0], error: E1, hl: [FULL], say: `Drugi argument hoće da pročita ${code("v")}, a adresa iz prvog će tek biti upotrebljena. Prevodilac ovde staje.` },
      { at: 2, stack: [run(vec(n, n, "h", BAD), first(), v("2. argument", n, ON))], heap: [old(a)], count: [1, 0], error: E1, hl: [FULL], say: `Da se prevede, pročitala bi se ista dužina, ${code(n)}. Kroz prvi argument još niko nije pisao, pa nema šta da se pokvari.` },
      { at: 3, stack: [run(vec(n + 1, cap, "n", BAD)), { name: "push", vars: [v("self", "adresa", { borrow: true, to: "run.v" }), v("value", n)] }], heap: [was(a), fresh(b, cap)], count: [2, 1], error: E1, answer: "ne prevodi se: E0502", hl: [FULL], say: `I kraj bi bio isti kao u prvom programu. Greška ovde ne sprečava kvar. Ona drži jednostavno pravilo: napisano ${code("&mut")} nema prelazno stanje.` },
    ];
  });

  const E2 = "E0499: v.pop() menja niz, a &mut v je već rezervisan", POP = "v.push(v.pop().unwrap_or(0));";
  const writers = scene({
    id: "dva_pisca", tab: "3. E0499", name: "Argument koji menja", file: "two_writers", fails: "E0499", title: "Rezervacija pušta čitaoce, a ne još jednog pisca",
    lead: "Opet je sve sa tačkom, kao u prvom programu. Razlika je u argumentu: <code>pop</code> ne čita niz, nego mu skida poslednji broj.",
    pro: "Metoda zatekne niz onakav kakav je bio kad je red počeo", con: "Dve izmene ne mogu u jedan red, čak ni kad je redosled jasan",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0499]: cannot borrow \`v\` as mutable more than once at a time</code>. Drugi broj greške, jer se ovde sudaraju dve izmene, a ne izmena i čitanje. Uz to savetuje: <code>try adding a local storing this argument</code>.</p>`],
      ["Zašto ne sme", `<p>Rezervacija važi kao <code>&amp;v</code>. Pod običnim pogledom niz ne sme da se menja, pa ne sme ni ovde. Pravilo je isto kao svuda, samo je trenutak u kome se primenjuje sredina jednog reda.</p>`],
      ["Da li bi nešto puklo", `<p>U ovom programu ne bi. Prvi argument je adresa promenljive <code>v</code>, a ne brojeva na heap-u, pa bi <code>push</code> zatekao novu dužinu. Prevodilac takve razlike ne pravi: isto pravilo mora da važi i za tip čiji <code>&amp;mut</code> vodi pravo do podataka koji bi nestali.</p>`],
      ["Kako se popravlja", `<p><code>let last = v.pop().unwrap_or(0);</code> pa <code>v.push(last);</code>. Dva reda, dve izmene, jedna posle druge. Test <code>pop_then_push</code>.</p>`],
    ],
  }, 290, ["let mut v", "&mut v", "v.pop()", "push"], [["v", W, R, R, Z], ["1. argument", _, KEPT, KEPT, W], ["pop", _, _, WAIT, _]], ({ nums: a }) => {
    const n = a.length, last = a[n - 1], less = a.slice(0, -1);
    return [begin("Prazan okvir. Poslednji broj treba skinuti pa vratiti."), made(a, `Isti niz.`),
      { at: 1, stack: [run(vec(n, n, "h"), first(ON))], heap: [old(a)], count: [1, 0], hl: [POP], say: `Rezervacija, ista kao u prvom programu. Od sada svi smeju da čitaju, a niko da menja.` },
      { at: 2, stack: [run(vec(n, n, "h"), first()), { name: "pop", vars: [v("self", "adresa", { borrow: true, to: "run.v", ...BAD })] }], heap: [old(a)], count: [1, 0], error: E2, hl: [POP], say: `${code("pop")} traži još jedan ${code("&mut v")}. Čitalac bi prošao, a drugi pisac ne. Prevodilac ovde staje.` },
      { at: 2, stack: [run(vec(n - 1, n, "h", BAD), first(), v("2. argument", last, ON))], heap: [old(less, { cap: n })], count: [1, 0], error: E2, hl: [POP], say: `Da se prevede, niz bi se skratio na ${code(n - 1)} dok je prvi argument već spreman. Obećanje dato pri rezervaciji, da se niz u međuvremenu ne menja, bilo bi prekršeno.` },
      { at: 3, stack: [run(vec(n, n, "h", DIM)), { name: "push", vars: [v("self", "adresa", { borrow: true, to: "run.v" }), v("value", last)] }], heap: [old(a, { on: { [n - 1]: "active" } })], count: [1, 0], error: E2, answer: "ne prevodi se: E0499", hl: [POP], say: `Kod ${code("Vec")}-a bi i ovo ispalo dobro: ${code("push")} do dužine dolazi preko ${code("v")}, i vratio bi ${code(last)} na isto mesto. Pravilo ipak važi za svaki tip, i za one kod kojih ne bi.` },
    ];
  });

  const E3 = "E0502: drugi argument gleda u brojeve i dok poziv menja niz", EXT = "v.extend_from_slice(&v);";
  const view = scene({
    id: "pogled", tab: "4. E0502: &v", name: "Argument je pogled", file: "view_argument", fails: "E0502", title: "Čitalac koji ne ode pre poziva",
    lead: "Niz treba dopisati samom sebi. Argument ovog puta nije broj, nego pogled. Rezervacija ga pusti, ali on traje i kad poziv krene, a tada više ne sme da postoji.",
    pro: "Ovde greška sprečava pravi kvar: čitanje oslobođenog mesta", con: "Popravka traži drugu metodu ili kopiju",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0502]: cannot borrow \`v\` as mutable because it is also borrowed as immutable</code>. Redosled reči je obrnut nego u drugom programu: sada smeta čitalac, a zabranjena je izmena. Uz <code>&amp;v</code> piše <code>immutable borrow later used by call</code>.</p>`],
      ["Provera u trenutku aktiviranja", `<p>Kad poziv krene, rezervacija postaje <code>&amp;mut</code>. Tada više ne sme da postoji nijedan drugi pogled. Broj iz prvog programa je prepisan i ne smeta. Pogled <code>&amp;v</code> je predat funkciji i traje dok ona radi.</p>`],
      ["Kako se popravlja", `<ul><li><code>v.extend_from_within(..)</code> radi baš ovo: prvo obezbedi mesto, pa prepiše brojeve unutar istog niza. Kod teksta <code>s.extend_from_within(..)</code> postoji od Rusta 1.87.</li><li><code>v.extend(v.clone())</code> i <code>s.push_str(&amp;s.clone())</code>: argument je poseban niz, uz jedno traženje memorije više.</li></ul>`],
      ["Isti kvar u dva reda", `<p>Pogled u <code>let first = &amp;v[0];</code> pa <code>v.push(…)</code> dok <code>first</code> još treba daje istu sliku. Ona je na stranici <a href="../vec_growth/index.html#greska">Vec growth</a>.</p>`],
    ],
  }, 330, ["let mut v", "&mut v", "&v", "poziv", "čitanje"], [["v", W, R, R, Z, Z], ["1. argument", _, KEPT, KEPT, WAIT, WAIT], ["2. argument", _, _, R, R, R]], ({ nums: a }) => {
    const n = a.length, cap = grown(n), other = (name, o) => v(name, `ptr, len ${n}`, { borrow: true, to: "h", ...o });
    const call = (x, o) => ({ name: "extend_from_slice", vars: [v("self", "adresa", { borrow: true, to: "run.v", ...x }), other("other", o)] });
    return [begin(`Prazan okvir. Od ${code(show(a))} treba da nastane ${code(show([...a, ...a]))}.`), made(a, `Mesta ima samo za ${code(n)}, a trebaće dvaput toliko.`),
      { at: 1, stack: [run(vec(n, n, "h"), first(ON))], heap: [old(a)], count: [1, 0], hl: [EXT], say: `Rezervacija, kao i do sada.` },
      { at: 2, stack: [run(vec(n, n, "h"), first(), other("2. argument", ON))], heap: [old(a)], count: [1, 0], hl: [EXT], say: `Drugi argument vodi <b>pravo do brojeva</b>. To je čitanje, pa ga rezervacija dozvoljava. Do ovog koraka je sve isto kao sa ${code("v.len()")}.` },
      { at: 3, stack: [run(vec(n, n, "h", DIM)), call(BAD, ON)], heap: [old(a)], count: [1, 0], error: E3, hl: [EXT], say: `Poziv počinje, i ${code("self")} treba da postane jedini. Ali je ${code("other")} ušao zajedno sa njim i još nije pročitan. Prevodilac ovde staje.` },
      { at: 3, stack: [run(vec(n, cap, "n", DIM)), call({}, { bad: true, ...BAD })], heap: [was(a, BAD), fresh(a, cap)], count: [2, 1], error: E3, hl: [EXT], say: `Da se prevede: mesta nema, pa bi metoda prvo preselila brojeve u blok za ${code(cap)} i oslobodila stari. ${code("other")} o tome ne zna ništa.` },
      { at: 4, stack: [run(vec(2 * n, cap, "n", DIM)), call({}, { bad: true, ...BAD })], heap: [was(a, BAD), fresh([...a, ...a.map(() => "?")], cap, { on: Object.fromEntries(a.map((_x, i) => [n + i, "compare"])) })], count: [2, 1], error: E3, answer: "ne prevodi se: E0502", hl: [EXT], say: `Zatim bi prepisivala sa starog mesta, iz memorije koja više nije njena. U niz bi ušlo šta god je tamo zatečeno.` },
    ];
  });

  const E4 = "E0502: v.len() čita niz, a isečak za swap već važi", SWAP = "v.swap(0, v.len() - 1);";
  const slice = scene({
    id: "isecak", tab: "5. E0502: swap", name: "Metoda isečka", file: "through_slice", fails: "E0502", title: "Između tačke i metode stoji još jedan poziv",
    lead: "Izgleda isto kao <code>v.push(v.len())</code>, a ne prevodi se. <code>push</code> je metoda tipa <code>Vec</code>, a <code>swap</code> tipa <code>[T]</code>. Da bi do nje došao, prevodilac prvo mora od niza da napravi isečak.",
    pro: "Kad se zna šta tačka radi, greška više nije zagonetka", con: "Iz samog reda se ne vidi kom tipu metoda pripada",
    article: [
      ["Šta se dešava iza tačke", `<p><code>v.swap(0, x)</code> je kraći zapis za <code>&lt;[usize]&gt;::swap(v.deref_mut(), 0, x)</code>. Poziv <code>deref_mut</code> se izvrši <b>pre</b> argumenata, i vrati <code>&amp;mut [usize]</code>. Rezervacija <code>v</code> je aktivirana već tim prvim pozivom, a isečak koji je vratio čeka da ga <code>swap</code> upotrebi.</p>`],
      ["Koje metode su takve", `<p>One koje <code>Vec</code> nema kao svoje, nego ih dobija od isečka: <code>swap</code>, <code>get_mut</code>, <code>rotate_left</code>. I upis <code>v[v.len() - 1] = x</code>, koji ide kroz <code>index_mut</code>. U dokumentaciji <code>Vec</code>-a su pod naslovom „Methods from Deref&lt;Target=[T]&gt;“.</p>`],
      ["Isto i kroz čuvara", `<p>Kad je <code>v</code> čuvar, <code>RefMut&lt;Vec&lt;_&gt;&gt;</code> ili <code>MutexGuard&lt;Vec&lt;_&gt;&gt;</code>, ne prolazi ni sam <code>v.push(v.len())</code>, jer i do <code>push</code> vodi <code>deref_mut</code>. To je razlog što se isti red prevede dok je niz lokalan, a prestane kad se stavi iza brave. Popravka: <code>let v = &amp;mut *guard;</code>, pa dalje po starom. Test <code>a_plain_borrow_out_of_the_guard</code>.</p>`],
      ["Kad je v već isečak", `<p>U funkciji <code>fn ends(v: &amp;mut [usize])</code> red <code>v.swap(0, v.len() - 1)</code> prolazi: nema šta da se pretvara, pa je pozajmica opet samo rezervisana. Test <code>swap_on_a_slice</code>.</p>`],
    ],
  }, 290, ["let mut v", "deref_mut", "v.len()", "swap"], [["v", W, Z, WAIT, WAIT], ["1. argument", _, W, W, W]], ({ nums: a }) => {
    const n = a.length, part = (o) => v("1. argument", `ptr, len ${n}`, { borrow: true, to: "h", ...o }), swapped = a.map((x, i) => (i === 0 ? a[n - 1] : i === n - 1 ? a[0] : x));
    return [begin("Prazan okvir. Prvi i poslednji broj treba da zamene mesta."), made(a, `Isti niz.`),
      { at: 1, stack: [run(vec(n, n, "h", DIM)), { name: "deref_mut", vars: [v("self", "adresa", { borrow: true, to: "run.v", ...ON })] }], heap: [old(a)], count: [1, 0], hl: [SWAP], say: `Pre argumenata radi poziv koji se u kodu ne vidi: ${code("deref_mut")}. On traži ${code("&mut v")} i dobija ga odmah, jer je to već pravi poziv.` },
      { at: 1, stack: [run(vec(n, n, "h", DIM), part(ON))], heap: [old(a)], count: [1, 0], hl: [SWAP], say: `Rezultat je isečak: adresa brojeva i dužina, sa pravom izmene. On je prvi argument za ${code("swap")}, pa mora da potraje. ${code("v")} za to vreme spava.` },
      { at: 2, stack: [run(vec(n, n, "h", BAD), part())], heap: [old(a)], count: [1, 0], error: E4, hl: [SWAP], say: `Sada je na redu ${code("v.len()")}, a ${code("v")} ne sme ni da se čita. Prevodilac ovde staje. Kod ${code("push")}-a je u ovom trenutku postojala samo rezervacija.` },
      { at: 3, stack: [run(vec(n, n, "h", BAD)), { name: "swap", vars: [v("self", `ptr, len ${n}`, { borrow: true, to: "h" }), v("a", 0), v("b", n - 1)] }], heap: [old(swapped, { on: { 0: "active", [n - 1]: "active" } })], count: [1, 0], error: E4, answer: "ne prevodi se: E0502", hl: [SWAP], say: `Čitanje dužine ne bi ništa pokvarilo. Ali isečak nosi <b>svoju</b> dužinu, ${code(n)}. Da je argument mogao i da skrati niz, ${code("swap")} bi i dalje verovao staroj.` },
    ];
  });

  const LAST = "let last = v.len() - 1;", DO = "v.swap(0, last);", LEN = "let n = v.len();", ADD = "Vec::push(&mut v, n);";
  const number = scene({
    id: "broj", tab: "6. Prvo broj", name: "Broj u redu iznad", file: "number_first", title: "Pročitaj, pa menjaj",
    lead: "Drugi i peti program, popravljeni na isti način: ono što se čita iz niza dobije svoj red, iznad izmene. Ne mora da se zna ni kom tipu metoda pripada, ni ko je napravio pozajmicu.",
    pro: "Radi uvek: za isečak, čuvara, slobodnu funkciju", con: "Red i ime više, tamo gde bi kratak zapis prošao",
    article: [
      ["Zašto ovo uvek prolazi", `<p>U redu <code>let last = v.len() - 1;</code> postoji samo čitanje, i ono se završi na kraju reda. Ostaje broj, koji sa nizom više nema veze. U sledećem redu je izmena sama.</p>`],
      ["Isti redosled kao iza kulisa", `<p>Kod <code>v.push(v.len())</code> program u stvari radi ovo isto: pročita dužinu, pa pozove. Rezervacija samo dozvoljava da to stane u jedan red.</p>`],
      ["Kada je kraći zapis bolji", `<p>Kad se prevodi. <code>v.push(v.len())</code> je uobičajen i jasan, i razdvajanje mu ništa ne dodaje. Poseban red vredi kad izraz ima smisla kao pojam, na primer <code>last</code>.</p>`],
      ["Kad je niz prazan", `<p><code>v.len() - 1</code> za prazan niz pada u debug izdanju, jer <code>usize</code> nema negativne brojeve. Ulaz na ovoj stranici zato ima bar jedan broj. O tome je <a href="../../rust_patterns/explicit_overflow/index.html">Explicit overflow</a>.</p>`],
    ],
  }, 310, ["let mut v", "let last", "swap", "let n", "push", "format!"], [["v", W, R, Z, R, Z, R], ["1. argument", _, _, W, _, W, _]], ({ nums: a }) => {
    const n = a.length, cap = grown(n), s = a.map((x, i) => (i === 0 ? a[n - 1] : i === n - 1 ? a[0] : x)), b = [...s, n], last = (o) => v("last", n - 1, o), num = (o) => v("n", n, o);
    return [begin("Prazan okvir. Zamena prvog i poslednjeg, pa dodavanje dužine."), made(a, `Isti niz.`),
      { at: 1, stack: [run(vec(n, n, "h"), last(ON))], heap: [old(a)], count: [1, 0], hl: [LAST], say: `Pročitana je dužina i izračunato poslednje mesto, ${code(n - 1)}. Čitanje je gotovo na kraju ovog reda.` },
      { at: 2, stack: [run(vec(n, n, "h", DIM), last()), { name: "swap", vars: [v("self", `ptr, len ${n}`, { borrow: true, to: "h", ...ON }), v("a", 0), v("b", n - 1)] }], heap: [old(s, { on: { 0: "active", [n - 1]: "active" } })], count: [1, 0], hl: [DO], say: `Isečak nastaje i u ovom redu, ali niko više ne pita ${code("v")} ni za šta. ${n > 1 ? "Prvi i poslednji broj su zamenjeni." : "Broj je samo jedan, pa menja mesto sam sa sobom."}` },
      { at: 3, stack: [run(vec(n, n, "h"), last(), num(ON))], heap: [old(s)], count: [1, 0], hl: [LEN], say: `Opet samo čitanje.` },
      { at: 4, stack: [run(vec(n + 1, cap, "n", DIM), last(), num()), { name: "push", vars: [v("self", "adresa", { borrow: true, to: "run.v", ...ON }), v("value", n)] }], heap: [was(s), fresh(b, cap, { on: { [n]: "active" } })], count: [2, 1], hl: [ADD], say: `Isti poziv koji se u drugom programu nije preveo, sa napisanim ${code("&mut v")}. Sada drugi argument ne dira ${code("v")}, pa je svejedno što pozajmica važi odmah.` },
      { at: 5, stack: [run(vec(n + 1, cap, "n", ON), last(), num())], heap: [was(s), fresh(b, cap)], count: [2, 1], hl: [OUT], say: `Obe izmene su gotove, i ${code("v")} se opet čita.` },
      { at: 5, stack: [], heap: [was(s), fresh(b, cap, FREED)], count: [2, 2], answer: show(b), hl: [OUT], say: `Kraj funkcije. Pomoćni brojevi su bili na stack-u, pa za njih nije tražena nikakva memorija.` },
    ];
  });

  LC.start({
    title: "Two-phase borrows", group: "Borrowing", date: "2026-12-31", home: "memory/index.html", strict: true,
    summary: "Zašto v.push(v.len()) prolazi, a isti poziv sa napisanim &mut v ne, i kada ni kratak zapis ne pomaže.",
    main: { param: "nums", arg: ({ nums }) => ({ name: "nums", kind: "slice", length: nums.length, lit: show(nums), shown: show(nums), value: show(nums) }) },
    input: {
      fields: [{ id: "nums", label: "brojevi", size: 16 }],
      presets: [{ label: "Tri broja", values: { nums: "4, 7, 2" } }, { label: "Jedan broj", values: { nums: "9" } }, { label: "Pet brojeva", values: { nums: "10, 20, 30, 40, 50" } }],
      parse({ nums }) {
        const a = nums.split(",").map((x) => x.trim()).filter(Boolean);
        if (a.length < 1 || a.length > 5 || !a.every((x) => /^\d{1,2}$/.test(x))) throw new Error("Od 1 do 5 brojeva od 0 do 99, odvojenih zarezom.");
        return { nums: a.map(Number) };
      },
      random: (rnd) => ({ nums: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => Math.floor(rnd() * 100)) }),
      valid: ({ nums: a }, answer, { id }) => {
        const s = [...a];
        [s[0], s[s.length - 1]] = [s[s.length - 1], s[0]];
        return answer === { radi: show([...a, a.length]), ispisano: "ne prevodi se: E0502", dva_pisca: "ne prevodi se: E0499", pogled: "ne prevodi se: E0502", isecak: "ne prevodi se: E0502", broj: show([...s, a.length]) }[id];
      },
    },
    scenes: [working, written, writers, view, slice, number],
    compare: {
      tab: "Pravila", verdictTitle: "Pozajmica koju doda prevodilac čeka do poziva",
      verdict: () => `<p>U jednom pozivu se prvo priprema ono ispred tačke, pa argumenti, pa radi metoda. Pozajmica koju prevodilac doda zbog tačke dotle samo rezerviše vrednost: čitati smeju svi, menjati niko. Svako napisano <code>&amp;mut</code> važi odmah.</p>
        <table><thead><tr><th>red u kodu</th><th>prolazi</th><th>zašto</th></tr></thead><tbody>
        <tr><td><code>v.push(v.len())</code></td><td>da</td><td>rezervacija, pa broj</td></tr>
        <tr><td><code>r.push(r.len())</code>, <code>r: &amp;mut Vec</code></td><td>da</td><td>kraća pozajmica kroz <code>r</code></td></tr>
        <tr><td><code>Vec::push(r, r.len())</code></td><td>da</td><td>isto, pri predaji <code>r</code></td></tr>
        <tr><td><code>v[0] += v.len()</code></td><td>da</td><td>prvo se računa desna strana</td></tr>
        <tr><td><code>Vec::push(&amp;mut v, v.len())</code></td><td>E0502</td><td>napisano <code>&amp;mut</code></td></tr>
        <tr><td><code>r.push(v.len())</code></td><td>E0502</td><td><code>r</code> već drži <code>v</code></td></tr>
        <tr><td><code>v.push(v.pop()…)</code></td><td>E0499</td><td>argument menja</td></tr>
        <tr><td><code>v.extend_from_slice(&amp;v)</code></td><td>E0502</td><td>argument je pogled koji traje</td></tr>
        <tr><td><code>v.swap(0, v.len() - 1)</code></td><td>E0502</td><td>prvo <code>deref_mut</code></td></tr>
        <tr><td><code>v[v.len() - 1] = x</code></td><td>E0502</td><td>prvo <code>index_mut</code></td></tr>
        <tr><td><code>guard.push(guard.len())</code></td><td>E0502</td><td>prvo <code>deref_mut</code></td></tr></tbody></table>
        <ul><li><b>Popravka koja uvek radi</b>: broj u svoj <code>let</code>, u redu iznad.</li>
        <li><b>Za čuvara</b>: <code>let v = &amp;mut *guard;</code>, pa dalje kratko.</li></ul>`,
      article: [
        ["Kako se prepoznaje", `<p>Greška je u jednom redu, a poruka pokazuje dva mesta u njemu i ime metode. Pitaj redom: da li je <code>&amp;mut</code> napisano rukom, da li argument nešto menja ili za sobom ostavlja pogled, i da li metoda pripada drugom tipu, do koga se stiže kroz <code>deref_mut</code>. Prvo „da“ je uzrok. Popravka je u svim slučajevima ista: izdvoj argument u svoj red.</p>`],
        ["Jedna greška sprečava kvar, tri drže pravilo", `<p>U četvrtom programu bi metoda čitala oslobođeno mesto. U drugom, trećem i petom bi sve ispalo ispravno. Prevodilac ih ne razlikuje po posledici, nego po pravilu, a pravilo mora da bude dovoljno jednostavno da važi za svaki tip.</p>`],
        ["Povezane stranice", `<ul><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: pravilo koje se ovde primenjuje usred reda.</li><li><a href="../reborrowing/index.html"><b>Reborrowing</b></a>: kraća pozajmica kroz <code>r</code>, bez koje <code>r.push(r.len())</code> ne bi radilo.</li><li><a href="../borrow_end/index.html"><b>Where a borrow ends</b></a>: dokle traje pogled kad je u pitanju više redova.</li><li><a href="../mutable_slices/index.html"><b>Mutable sub-slices</b></a>: isečak sa pravom izmene.</li><li><a href="../refcell_runtime/index.html"><b>RefCell at runtime</b></a>: čuvar kroz koga kratak zapis ne prolazi.</li><li><a href="../../rust_patterns/split_borrows/index.html"><b>Split borrows</b></a>: kad smeta metoda koja zauzme celu strukturu.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://rustc-dev-guide.rust-lang.org/borrow-check/two-phase-borrows.html" target="_blank" rel="noopener">Two-phase borrows</a> u vodiču za razvoj prevodioca, <a href="https://rust-lang.github.io/rfcs/2025-nested-method-calls.html" target="_blank" rel="noopener">RFC 2025, nested method calls</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#method.extend_from_within" target="_blank" rel="noopener">extend_from_within</a>, <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a> i <a href="https://doc.rust-lang.org/error_codes/E0499.html" target="_blank" rel="noopener">E0499</a>.</p>`],
      ],
    },
  });
})();
