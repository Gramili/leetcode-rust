// Iterator chains: memorija i bajtovi, red po red. Crteže prave LC.memory i LC.byteRows iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const START = "pub fn run(nums: &[i32]) -> ", list = (a) => `[${a.join(", ")}]`, FROM = "nums.to_vec();";
  const vec = (name, len, cap, to, o = {}) => v(name, `ptr, len ${len}, cap ${cap}`, { to, ...o });
  const block = (id, title, cells, cap, o = {}) => ({ id, title, cells, cap, ...o });
  const some = (x) => (x === undefined ? "None" : `Some(${x})`), counted = (n) => (n === 1 ? "1 broj" : n < 5 ? `${n} broja` : `${n} brojeva`);
  const LIMIT = 9;

  const lazy = {
    id: "lanac", tab: "1. Lanac i next", name: "map i filter", file: "lazy", title: "Lanac je opis posla, a ne posao", height: 326 + 34 + 3 * 52,
    lead: "<code>v.iter().map(..).filter(..)</code> ne prolazi kroz niz. Napravi malu strukturu na stack-u, koja pamti dokle se stiglo. Brojevi se čitaju tek kad neko pozove <code>next</code>.",
    pro: "Ne traži memoriju, i ne računa ono što niko nije tražio", con: "Dok se lanac koristi, niz iz koga čita ne sme da se menja",
    article: [
      ["Struktura u strukturi", `<p>Svaka metoda uzme prethodni iterator i stavi ga u svoju strukturu: <code>iter()</code> daje <code>Iter</code>, <code>map</code> ga umota u <code>Map</code>, a <code>filter</code> to u <code>Filter</code>. Ceo tip je <code>Filter&lt;Map&lt;Iter&lt;i32&gt;, ..&gt;, ..&gt;</code>. Nijedan sloj nije iza pokazivača; stoje jedan u drugom, kao polja.</p>`],
      ["Koliko koji sloj dodaje", `<p>Onoliko koliko pamti njegovo zatvorenje. <code>|x| x * 2</code> ne pamti ništa, pa <code>Map</code> ne dodaje nijedan bajt. <code>|x| *x &gt; limit</code> pamti gde je <code>limit</code>, pa <code>Filter</code> dodaje 8. Da je umesto <code>limit</code> pisalo 9, i ceo lanac bi imao samo 16. Šta zatvorenje pamti i zašto, objašnjava <a href="../closures/index.html">Closures</a>.</p>`],
      ["Kako putuje jedan zahtev", `<p>Poziv <code>it.next()</code> ide od spoljnog sloja ka unutrašnjem: <code>Filter</code> pita <code>Map</code>, a <code>Map</code> pita <code>Iter</code>. Broj se vraća obrnutim putem. Ako ne zadovolji uslov, <code>Filter</code> odmah pita ponovo. Zato svaki broj prođe kroz ceo lanac pre nego što se uzme sledeći, i nigde nema niza sa međurezultatima.</p>`],
      ["Lanac koji niko ne pozove", `<p>Red <code>v.iter().map(|x| x * 2);</code> sam za sebe ne radi ništa. Prevodilac upozorava: <code>unused \`Map\` that must be used</code>, i dodaje <code>iterators are lazy and do nothing unless consumed</code>. Lanac troše <code>for</code>, <code>sum</code>, <code>count</code>, <code>collect</code>, <code>for_each</code> i slične metode. Test <code>nothing_runs_before_next</code> broji pozive: nula posle pravljenja lanca, dva posle prvog <code>next</code>, tri posle drugog.</p>`],
      ["Brojevi na slici", `<p>Veličine i redosled delova na traci bajtova su izmereni, u testu <code>a_chain_is_a_struct_in_a_struct</code>. Dokumentacija ih ne obećava. Strelica od <code>it</code> prati samo adresu narednog broja; druge dve adrese su na traci.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, V = vec("v", n, n, "v"), L = v("limit", LIMIT), heap = (on = {}) => [block("v", "brojevi od v", a, n, { on })];
      const at = (i) => (i < n ? `ptr: na v[${i}]` : "ptr: na kraju"), cell = (t, o = {}) => ({ t, size: 8, ...o });
      const base = (i, o) => [cell(at(i), o), cell("end: iza niza", o)], row = (name, ...fields) => ({ name, fields });
      const r1 = (o) => row("v.iter()", ...base(0, o)), r2 = (o) => row(".map(..)", ...base(0, o)), whole = (i, o) => row("it, ceo lanac", ...base(i, o), cell("adresa od limit", o));
      const it = (value, size, o = {}) => v("it", `${value}, ptr: adresa`, { size, to: "v", borrow: true, ...o }), IT = it("Filter(Map(Iter))", 24), CHAIN = "let mut it = v.iter().map(|x| x * 2).filter(|x| *x > limit);";
      const f = [
        { stack: [run()], heap: [], count: [0, 0], bytes: [], hl: [START], say: `Treba udvostručiti brojeve i zadržati one veće od ${code(LIMIT)}. Pitanje je kada se to stvarno dešava.` },
        { stack: [run({ ...V, ...ON }, { ...L, ...ON })], heap: heap(), count: [1, 0], bytes: [], hl: [FROM, "let limit = 9;"], say: `Brojevi su na heap-u, a granica je običan broj na stack-u.` },
        { stack: [run(V, L, it("Iter", 16, ON))], heap: heap(), count: [1, 0], bytes: [r1(ON)], hl: [CHAIN], say: `Lanac nastaje iznutra. ${code("v.iter()")} su samo dve adrese: naredni broj i kraj niza.` },
        { stack: [run(V, L, it("Map(Iter)", 16, ON))], heap: heap(), count: [1, 0], bytes: [r1(), r2(ON)], hl: [CHAIN], say: `${code("map")} to umota u svoju strukturu. Zatvorenje ${code("|x| x * 2")} ne pamti ništa iz okoline, pa se ne dodaje nijedan bajt. Nijedan broj nije udvostručen.` },
        { stack: [run(V, L, { ...IT, ...ON })], heap: heap(), count: [1, 0], bytes: [r1(), r2(), row(".filter(..)", ...base(0), cell("adresa od limit", ON))], hl: [CHAIN], say: `${code("filter")} umota i to, a njegovo zatvorenje pamti gde je ${code("limit")}: još 8 bajtova. Ceo lanac ima 24 bajta, sav je na stack-u, i još ništa nije izračunao.` },
      ];
      let i = 0; const got = [];
      for (const [k, name] of ["a", "b"].entries()) {
        const hl = [`let ${name} = it.next();`], have = () => got.map((x, j) => v(["a", "b"][j], some(x)));
        let found;
        while (i < n && found === undefined) {
          const x = a[i], y = x * 2, ok = y > LIMIT, first = i === 0, on = { [i]: "active" };
          i++;
          if (ok) found = y;
          f.push({ stack: [run(V, L, IT, ...have()), { name: "poziv next", vars: [v("broj", x), v("posle map", y, { state: ok ? "found" : "compare" })] }], heap: heap(on), count: [1, 0], bytes: [whole(i)], hl,
            say: `${first ? `Tek sada počinje posao. ${code("filter")} traži broj od ${code("map")}, a ${code("map")} od ${code("iter")}.` : k && f.at(-1).stack.length === 1 ? "Nastavlja se tačno odakle se stalo." : "Isti poziv traži dalje."} Stiže ${code(x)}, posle ${code("map")} je ${code(y)}, i to ${ok ? "prolazi" : `nije veće od ${code(LIMIT)}, pa se odbacuje`}.` });
        }
        got.push(found);
        f.push({ stack: [run(V, L, IT, ...have().map((x, j) => (j === k ? { ...x, ...ON } : x)))], heap: heap(), count: [1, 0], bytes: [whole(i)], hl,
          say: found === undefined && k && got[0] === undefined ? `Lanac je već na kraju, pa ni drugi poziv nema šta da pročita. Opet ${code("None")}.` : found === undefined ? `Brojeva više nema, pa ${code("next")} vraća ${code("None")}.` : i < n ? `${code("next")} se vraća čim nađe jedan: ${code(some(found))}. Lanac pamti da je sledeći na redu ${code(a[i])}, a na heap-u nije nastalo ništa novo.` : `${code("next")} vraća ${code(some(found))}. To je bio poslednji broj u nizu.` });
      }
      const left = a.slice(i);
      f.push({ stack: [], heap: [{ ...heap()[0], ...FREED }], count: [1, 1], bytes: [], answer: `${some(got[0])} ${some(got[1])}`, hl: ['format!("{a:?} {b:?}")'],
        say: `${left.length ? `Nije ni pročitano: ${code(left.join(", "))}. Niko ih nije tražio.` : "Pročitani su svi brojevi, jer se tražilo do kraja."} Memorija je tražena samo jednom, za ${code("v")}.` });
      return f;
    },
    draw: (f) => [...LC.memory(f, 326), ...LC.byteRows(f.bytes, 326)],
  };

  const collecting = {
    id: "collect", tab: "2. collect", name: "collect", file: "collecting", title: "Heap se dira tek kad se rezultat skuplja", height: 360,
    lead: "<code>collect</code> pravi novi niz, pa mora da traži mesto. Pre toga pita lanac koliko će brojeva dati. <code>map</code> to zna tačno, a <code>filter</code> ne.",
    pro: "Kad se broj elemenata zna, mesto se traži jednom i tačno", con: "Posle <code>filter</code> niz raste kao kod <code>push</code>, i može da ostane praznog mesta",
    article: [
      ["Pitanje se zove size_hint", `<p>Svaki iterator ume da kaže donju i gornju granicu. Za pet brojeva <code>map</code> daje <code>(5, Some(5))</code>, jer ne dodaje i ne izbacuje ništa. <code>filter</code> daje <code>(0, Some(5))</code>: može da prođu svi, a može i nijedan. <code>collect</code> mesto traži prema donjoj granici, pa posle <code>filter</code>-a kreće od nule. Oba odgovora proverava test <code>size_hints</code>.</p>`],
      ["Zašto ne po gornjoj granici", `<p>Zato što bi za filter koji od milion propusti tri tražio mesto za milion. Ako ti znaš da će proći skoro svi, reci to sam: <code>Vec::with_capacity(all.len())</code>, pa <code>extend</code>.</p>`],
      ["Međurezultat je ovde suvišan", `<p>Niz <code>all</code> postoji samo da bi se iz njega filtriralo. U jednom lancu, <code>v.iter().map(..).filter(..).collect()</code>, tog niza nema. Test <code>only_collect_asks_for_memory</code> broji traženja memorije: sa međurezultatom dva, u jednom lancu jedno. <code>collect</code> zato stavi na kraj, a ne posle svakog koraka.</p>`],
      ["Kad collect uopšte ne treba", `<p>Za zbir, broj elemenata, najveći ili prvi koji odgovara postoje <code>sum</code>, <code>count</code>, <code>max</code> i <code>find</code>. Nijedan ne traži memoriju za rezultat.</p>`],
      ["Brojevi na slici", `<p>Kapacitete 4 i 8 posle <code>filter</code>-a proverava test <code>capacities</code>. Dokumentacija pravilo rasta ne obećava. Zašto niz raste baš tako, piše na stranici <a href="../vec_growth/index.html">Vec growth and reallocation</a>.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, all = a.map((x) => 2 * x), V = vec("v", n, n, "v"), A = vec("all", n, n, "all"), hv = (on) => block("v", "brojevi od v", a, n, { on }), ha = (on) => block("all", "brojevi od all", all, n, { on });
      const ALL = "v.iter().map(|x| x * 2).collect();", BIG = "all.iter().copied().filter(|x| *x > 9).collect();", full = Array(n).fill("active");
      const col = (hint, rest) => ({ name: "poziv collect", vars: [v("size_hint", hint), rest] });
      const f = [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Isti posao, ali sada rezultat treba da bude niz, a ne jedan po jedan broj." },
        { stack: [run({ ...V, ...ON })], heap: [hv()], count: [1, 0], hl: [FROM], say: `Polazni brojevi su na heap-u.` },
        { stack: [run(V), col(`(${n}, Some(${n}))`, vec("rezultat", 0, n, "all", ON))], heap: [hv(), block("all", "brojevi od all", [], n)], count: [2, 0], hl: [ALL], say: `${code("collect")} prvo pita koliko će ih biti. ${code("map")} ne menja broj elemenata, pa odgovor nije procena nego tačan broj, ${code(n)}. Toliko mesta se i traži, jednom.` },
        { stack: [run(V, { ...A, ...ON })], heap: [hv(), ha(full)], count: [2, 0], hl: [ALL], say: `Lanac se sada troši: svaki broj se pročita, udvostruči i upiše. Nema seljenja ni praznog mesta, i ${code("cap")} je jednak ${code("len")}.` },
        { stack: [run(V, A), col(`(0, Some(${n}))`, v("rezultat", "ptr, len 0, cap 0", ON))], heap: [hv(), ha()], count: [2, 0], hl: [BIG], say: `Drugi ${code("collect")} pita isto, ali ${code("filter")} zna samo da ih neće biti više od ${code(n)}. Najmanje može da ih bude nula, pa se mesto još ne traži.` },
      ];
      const got = []; let cap = 0, asked = 2, freed = 0, old = [];
      const hb = () => (cap ? [...old, block(`b${cap}`, "brojevi od big", [...got], cap)] : []);
      all.forEach((x, i) => {
        const ok = x > LIMIT; let grown = "";
        if (ok) {
          if (got.length === cap) { const was = cap; cap = was ? was * 2 : 4; asked++; if (was) { freed++; old = [{ id: `b${was}`, title: "staro mesto od big", ...FREED }]; } grown = was ? ` Mesta za ${was} više nije dovoljno, pa se traži za ${code(cap)}, a brojevi se prepisuju.` : ` Tek sada se traži mesto, odmah za ${code(cap)}.`; }
          got.push(x);
        }
        f.push({ stack: [run(V, A), col(`(0, Some(${n - i - 1}))`, cap ? vec("rezultat", got.length, cap, `b${cap}`, ok ? ON : {}) : v("rezultat", "ptr, len 0, cap 0"))], heap: [hv(), ha({ [i]: ok ? "found" : "compare" }), ...hb()], count: [asked, freed], hl: [BIG], say: ok ? `${code(x)} prolazi.${grown}` : `${code(x)} nije veće od ${code(LIMIT)}, pa se ne upisuje.` });
      });
      const B = cap ? vec("big", got.length, cap, `b${cap}`, ON) : v("big", "ptr, len 0, cap 0", ON);
      f.push({ stack: [run(V, A, B)], heap: [hv(), ha(), ...hb()], count: [asked, freed], hl: ["all.capacity(), big.capacity()"], say: cap ? `Gotovo. ${code("big")} ima dužinu ${code(got.length)}, a kapacitet ${code(cap)}. Kod ${code("all")} su ta dva broja ista, ${code(n)}.` : `Nijedan broj nije prošao, pa za ${code("big")} memorija nije ni tražena.` });
      f.push({ stack: [], heap: [{ ...hv(), ...FREED }, { ...ha(), ...FREED }, ...hb().map((b) => ({ ...b, ...FREED }))], count: [asked, asked], answer: `${n} ${cap}`, hl: ["all.capacity(), big.capacity()"], say: `Sva mesta se oslobađaju. Da je sve bilo u jednom lancu, za ${code("all")} se memorija ne bi tražila.` });
      return f;
    },
    draw: (f) => LC.memory(f, 360),
  };

  const reusing = {
    id: "into_iter", tab: "3. into_iter", name: "into_iter", file: "reusing", title: "Lanac koji poseduje niz upisuje rezultat preko njega", height: 352,
    lead: "<code>iter</code> gleda tuđe brojeve, a <code>into_iter</code> ih preuzima zajedno sa mestom na heap-u. <code>collect</code> tada može da upisuje rezultat na isto to mesto.",
    pro: "Za rezultat se ne traži nova memorija", con: "Polazni niz više ne postoji, a rezultat zadržava i mesto koje mu ne treba",
    article: [
      ["Zašto sme da piše preko", `<p>Lanac je jedini vlasnik, a broj koji je pročitan više nikome ne treba. Upisuje se uvek na mesto koje je već pročitano ili se upravo čita, jer <code>filter</code> može samo da smanji broj elemenata. Sa <code>v.iter()</code> to nije moguće: niz tada ima vlasnika, koji ga očekuje netaknutog.</p>`],
      ["Da li se na ovo sme računati", `<p>Dokumentacija za <code>Vec</code> ovo navodi kao jednu od mogućih strategija, uz napomenu da nije obećana. Ovde je proverena testom <code>into_iter_reuses_the_place</code>. Kod mora da bude ispravan i bez toga; na adresu se ne oslanjaj.</p>`],
      ["Druga strana: zadržano mesto", `<p>Ako od milion brojeva prođu tri, rezultat drži mesto za milion dokle god živi. Ista dokumentacija na to upozorava, i predlaže <code>shrink_to_fit</code> ili <code>collect</code> u <code>Box&lt;[T]&gt;</code>. O tom obliku je <a href="../array_vec_slice/index.html">Array, Vec and boxed slice</a>.</p>`],
      ["Lanac je sada veći", `<p>Iterator iz <code>v.iter()</code> ima 16 bajtova, a iz <code>v.into_iter()</code> 32. Kao vlasnik mora da pamti i gde mesto počinje i koliki mu je kapacitet, da bi ga na kraju oslobodio.</p>`],
      ["Šta je before", `<p><code>as_ptr</code> daje običan pokazivač, <code>*const i32</code>. Prevodilac ne prati dokle on važi, pa ne smeta što je <code>v</code> premešteno. Ovde se samo poredi, a za čitanje kroz njega bio bi potreban <code>unsafe</code>.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, own = (name, o) => v(name, "Filter(IntoIter), ptr: adresa", { size: 32, to: "v", ...o }), before = v("before", "adresa", { to: "v", borrow: true, size: 8 }), gone = v("v", "", { moved: true }), COLLECT = "let big: Vec<i32> = it.collect();";
      const place = (cells, o) => block("v", `mesto za ${counted(n)}`, cells, n, o);
      const f = [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: `Ovog puta polazni niz posle ne treba. Vidi se šta time može da se uštedi.` },
        { stack: [run(vec("v", n, n, "v", ON))], heap: [place(a)], count: [1, 0], hl: [FROM], say: `Jedno traženje memorije, za ${code("v")}.` },
        { stack: [run(vec("v", n, n, "v"), { ...before, ...ON })], heap: [place(a)], count: [1, 0], hl: ["let before = v.as_ptr();"], say: `Pamti se gde su brojevi, da bi se na kraju proverilo da li su se preselili.` },
        { stack: [run(gone, before, own("it", ON))], heap: [place(a)], count: [1, 0], hl: ["let it = v.into_iter().filter(|x| *x > 4);"], say: `${code("into_iter")} preuzima niz. Vlasnik mesta je sada lanac, puna strelica polazi od ${code("it")}, a ${code("v")} više ne važi. Kao i uvek, još ništa nije pročitano.` },
      ];
      const cells = [...a]; let k = 0;
      a.forEach((x, i) => {
        const ok = x > 4, on = {};
        if (ok) { cells[k] = x; on[i] = "active"; on[k] = "found"; k++; } else on[i] = "compare";
        f.push({ stack: [run(gone, before, v("it", "", { moved: true })), { name: "poziv collect", vars: [own("it"), v("pročitano", i + 1), v("upisano", k, ok ? ON : {})] }], heap: [place([...cells], { on })], count: [1, 0], hl: [COLLECT],
          say: `${i ? "" : `${code("collect")} troši lanac. `}${ok ? (k - 1 === i ? `${code(x)} prolazi, i već stoji gde treba.` : `${code(x)} prolazi i upisuje se na mesto ${code(k - 1)}, preko broja koji je već pročitan.`) : `${code(x)} nije veće od ${code(4)}, pa se samo preskoči.`}` });
      });
      const kept = a.filter((x) => x > 4), big = vec("big", kept.length, n, "v", ON);
      f.push({ stack: [run(gone, before, v("it", "", { moved: true }), big)], heap: [place(kept)], count: [1, 0], hl: [COLLECT], say: `Isto mesto sada pripada nizu ${code("big")}. ${kept.length < n ? `Dužina je ${code(kept.length)}, a kapacitet je ostao ${code(n)}: ostatak je prazno mesto.` : "Prošli su svi, pa je i pun."}` });
      f.push({ stack: [], heap: [{ ...place(kept), ...FREED }], count: [1, 1], answer: `${n} true`, hl: ["big.capacity(), big.as_ptr() == before"], say: `Adresa je ista kao na početku. Dva niza su postojala jedan za drugim, a memorija je tražena jednom.` });
      return f;
    },
    draw: (f) => LC.memory(f, 352),
  };

  const ERR = "E0502: v ne može da se menja dok lanac it gleda u njega";
  const wrong = {
    id: "greska", tab: "4. E0502", name: "push dok lanac čeka", file: "push_while_waiting", fails: "E0502", title: "Ništa nije pročitano, a niz je već zauzet", height: 320,
    lead: "Lanac u ovom trenutku još nije uradio ništa, pa izmena niza deluje bezazleno. Ali njegove dve adrese su zapisane kad je napravljen, i one bi prestale da važe.",
    pro: "Greška se vidi pri prevođenju, uz sva tri reda koja u njoj učestvuju", con: "Zapis izgleda kao da je račun već gotov",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0502]: cannot borrow \`v\` as mutable because it is also borrowed as immutable</code>. Ispod toga pokaže tri mesta: gde je lanac napravljen, gde je <code>push</code>, i gde se lanac kasnije troši.</p>`],
      ["Odakle zabuna", `<p>U jeziku u kome <code>map</code> odmah vraća nov niz, ovaj redosled je ispravan: račun je završen pre dodavanja. Ovde red sa <code>map</code> samo opisuje posao, a posao počinje tek kod <code>sum</code>.</p>`],
      ["Kako se popravlja", `<ul><li>Potroši lanac odmah: <code>let sum: i32 = v.iter().map(|x| x * 2).sum();</code>, pa tek onda <code>push</code>. To je najčešće ono što se i htelo.</li><li>Ako broj 7 treba da uđe u zbir, <code>push</code> ide pre pravljenja lanca.</li><li>Ako rezultat treba da bude niz, <code>collect</code> pre <code>push</code>-a. Košta jedno traženje memorije.</li></ul>`],
      ["Kad se lanac više ne koristi", `<p>Bez poslednjeg reda program bi se preveo. Pozajmica traje do poslednje upotrebe, a ne do kraja bloka. Isto pravilo na običnom pogledu pokazuje <a href="../borrowing/index.html">Shared and exclusive borrows</a>.</p>`],
    ],
    frames({ nums: a }) {
      const n = a.length, cap = Math.max(4, 2 * n), it = (o) => v("it", "Map(Iter), ptr: adresa", { size: 16, to: "v", borrow: true, ...o }), h = (o) => block("v", "brojevi od v", a, n, o), PUSH = "v.push(7);";
      return [
        { stack: [run()], heap: [], count: [0, 0], hl: [START], say: "Zbir udvostručenih brojeva, i još jedan broj koji treba dodati u niz." },
        { stack: [run(vec("v", n, n, "v", ON))], heap: [h()], count: [1, 0], hl: [FROM], say: `Niz je pun: ${code("len")} i ${code("cap")} su isti.` },
        { stack: [run(vec("v", n, n, "v"), it(ON))], heap: [h()], count: [1, 0], hl: ["let it = v.iter().map(|x| x * 2);"], say: `Lanac je napravljen i čeka. Nijedan broj nije pročitan, ali su adrese početka i kraja niza već u njemu.` },
        { stack: [run(vec("v", n, n, "v", BAD), it())], heap: [h()], count: [1, 0], error: ERR, hl: [PUSH], say: `${code("push")} traži pravo izmene, a ${code("it")} se koristi i posle ovog reda. Prevodilac tu staje.` },
        { stack: [run(vec("v", n + 1, cap, "n"), it({ borrow: false, bad: true, ...BAD }))], heap: [{ ...h(FREED), title: "staro mesto od v", ...BAD }, block("n", "novo mesto od v", [...a, 7], cap, { on: { [n]: "active" } })], count: [2, 1], error: ERR, hl: [PUSH], say: `Da se prevede, pun niz bi se preselio. Obe adrese u lancu bi pokazivale na mesto koje više nije naše.` },
        { stack: [run(vec("v", n + 1, cap, "n"), it({ borrow: false, bad: true, ...BAD }), v("zbir", "nepoznat", BAD))], heap: [{ ...h(FREED), title: "staro mesto od v", ...BAD }, block("n", "novo mesto od v", [...a, 7], cap)], count: [2, 1], error: ERR, answer: "ne prevodi se: E0502", hl: ["it.sum()"], say: `Tek ovde bi čitanje počelo, i to sa oslobođenog mesta. Lenjost znači da se posao radi kasnije, pa podaci moraju da važe sve dotle.` },
      ];
    },
    draw: (f) => LC.memory(f, 320),
  };

  const twice = (a) => a.map((x) => 2 * x).filter((x) => x > LIMIT);
  LC.start({
    title: "Iterator chains", group: "Stack", home: "memory/index.html", strict: true,
    summary: "Lanac map i filter je struktura na stack-u koja ne računa ništa dok je neko ne pita. Heap dira tek collect.",
    main: { param: "nums", arg: ({ nums }) => ({ name: "nums", kind: "slice", length: nums.length, lit: list(nums), shown: list(nums), value: list(nums) }) },
    input: {
      fields: [{ id: "nums", label: "brojevi", size: 16 }],
      presets: [{ label: "Pet brojeva", values: { nums: "3, 8, 5, 9, 1" } }, { label: "Svi prolaze, niz raste", values: { nums: "9, 8, 7, 6, 5, 9" } }, { label: "Nijedan ne prolazi", values: { nums: "1, 4, 2" } }],
      parse({ nums }) {
        const a = nums.split(",").map((t) => t.trim()).filter(Boolean);
        if (!a.length || a.length > 6 || !a.every((t) => /^[1-9]$/.test(t))) throw new Error("Od 1 do 6 jednocifrenih brojeva, od 1 do 9, odvojenih zarezom.");
        return { nums: a.map(Number) };
      },
      random: (rnd) => ({ nums: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => 1 + Math.floor(rnd() * 9)) }),
      valid: ({ nums: a }, answer, { id }) => {
        const t = twice(a), k = t.length;
        return answer === { lanac: `${some(t[0])} ${some(t[1])}`, collect: `${a.length} ${k === 0 ? 0 : k <= 4 ? 4 : 8}`, into_iter: `${a.length} true`, greska: "ne prevodi se: E0502" }[id];
      },
    },
    scenes: [lazy, collecting, reusing, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Lanac opisuje, a troši ga onaj ko pozove next",
      verdict: () => `<p>Koliko god slojeva imao, lanac iz ovih primera je jedna vrednost na stack-u. O heap-u odlučuju samo početak i kraj: odakle brojevi dolaze i u šta se skupljaju.</p>
        <table><thead><tr><th>zapis</th><th>ko poseduje brojeve</th><th>traženja memorije</th></tr></thead><tbody>
        <tr><td><code>v.iter().map(..).sum()</code></td><td><code>v</code></td><td>0</td></tr>
        <tr><td><code>v.iter().map(..).collect()</code></td><td><code>v</code>, a rezultat svoje</td><td>1, tačno koliko treba</td></tr>
        <tr><td><code>v.iter().filter(..).collect()</code></td><td><code>v</code>, a rezultat svoje</td><td>raste usput</td></tr>
        <tr><td><code>v.into_iter().filter(..).collect()</code></td><td>lanac, pa rezultat</td><td>0 ovde, ali nije obećano</td></tr></tbody></table>
        <ul><li><b><code>collect</code></b> piši jednom, na kraju, i samo ako ti treba kolekcija.</li>
        <li><b><code>iter</code></b> kad niz treba i posle, <b><code>into_iter</code></b> kad ne treba.</li>
        <li><b>Dok lanac čeka</b>, izvor je pozajmljen isto kao da se upravo čita.</li></ul>`,
      article: [
        ["Kada lanac nije najbolji izbor", `<ul><li><b>Isti rezultat treba više puta.</b> Lanac se svaki put računa iz početka, pa tada jednom <code>collect</code>.</li><li><b>Izvor mora da se menja usput.</b> Lanac ga drži pozajmljenog, a petlja sa indeksom ne.</li><li><b>Koraci zavise jedan od drugog</b>, ima više izlaza ili prekida na pola. Obična petlja je tada čitljivija.</li></ul><p>Brzina ovde nije merena.</p>`],
        ["Lanci različitog tipa", `<p>Pošto tip lanca sadrži sve njegove slojeve, lanac sa <code>filter</code>-om i lanac bez njega nisu isti tip. Funkcija koja uvek vraća isti oblik piše <code>impl Iterator</code>. Ako vraća čas jedan, čas drugi, treba <code>Box&lt;dyn Iterator&gt;</code>, a tada struktura lanca ide na heap; kako izgleda takav pokazivač, pokazuje <a href="../trait_objects/index.html">Box&lt;dyn Trait&gt;</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../for_loop/index.html"><b>for loop: v, &amp;v and &amp;mut v</b></a>: ista tri načina da se dođe do elemenata, u petlji.</li><li><a href="../closures/index.html"><b>Closures</b></a>: šta pamti ono što se predaje u <code>map</code> i <code>filter</code>.</li><li><a href="../../rust_patterns/iterators/index.html"><b>Iterators</b></a>: kako se petlja sa indeksom pretvara u lanac.</li><li><a href="../../concepts/impl-iterator.html"><b>impl Iterator</b></a>, <a href="../../concepts/into-iter.html"><b>into_iter</b></a> i <a href="../../concepts/with-capacity.html"><b>with_capacity</b></a>: kao pojmovi.</li><li><a href="../vec_reuse/index.html"><b>Reusing a Vec</b></a>: isti niz kroz više krugova, umesto novog kod svakog <code>collect</code>.</li><li><a href="../../rust_patterns/return_impl_trait/index.html"><b>impl Trait instead of Box&lt;dyn Iterator&gt;</b></a>: kako se lanac vraća iz funkcije bez kutije.</li><li><a href="../../rust_patterns/lazy_side_effects/index.html"><b>No side effects in map</b></a>: brojač u zatvorenju koje lanac zove otpozadi ili premalo puta.</li><li><a href="../cache_levels/index.html"><b>Cache levels</b></a>: svi koraci nad jednim delom pre sledećeg, i koliko to štedi kad niz ne staje u keš.</li><li><a href="../collect_in_place/index.html"><b>Collect in place</b></a>: koje veličine i poravnanja zadrže isti blok, a koje ne.</li><li><a href="../peak_memory/index.html"><b>Peak memory</b></a>: koliko zauzmu međunizovi koje lanac bez <code>collect</code> ne pravi.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/iter/index.html#laziness" target="_blank" rel="noopener">Laziness</a>, <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.size_hint" target="_blank" rel="noopener">size_hint</a>, <a href="https://doc.rust-lang.org/std/vec/struct.Vec.html#allocation-behavior" target="_blank" rel="noopener">Allocation behavior</a> za <code>collect</code> u <code>Vec</code>, i <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a>.</p>`],
      ],
    },
  });
})();
