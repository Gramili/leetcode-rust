// False sharing: dva brojača na heap-u, i kod koga je važeća kopija njihove keš linije. Ispod crteža je traka po nitima.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, FREED = { freed: true };
  const START = "pub fn run(rounds: u64) -> u64 {", TWO = ["glavna nit", "druga nit"];
  const upto = (n) => Array.from({ length: n }, (_, i) => i);
  const C = (o) => v("c", "adresa", { to: "h", ...o });
  const eye = (name, o) => v(name, "adresa", { to: "h", borrow: true, ...o });
  const main = (...x) => ({ name: "count", vars: x }), nit = (...x) => ({ name: "nit", thread: "u bloku scope", vars: x });

  // Jedna linija: dva broja od po 8 bajtova, pa 48 praznih bajtova.
  const one = (a, b, who, hot, o = {}) => ({ id: "h", title: "jedna linija od 64 bajta", cells: [a, b], cap: 8, text: `važeća kopija: ${who}`, on: { [hot]: "active" }, ...o });
  // Dve linije: u svakoj jedan broj i 56 praznih bajtova.
  const two = (a, b, second, hot, o = {}) => ({ id: "h", title: "dve linije od po 64 bajta", cells: upto(16).map((i) => (i === 0 ? a : i === 8 ? b : "")), text: `1. kod glavne niti, 2. kod ${second} niti`,
    on: Object.fromEntries(upto(16).map((i) => [i, i % 8 ? "ghost" : i === hot ? "active" : "seen"])), ...o });

  /**
   * Scena od koraka { who, stack, heap, note, hl, say }. U traku ulaze samo koraci sa `who`: šta koja nit tada radi.
   * `note` je broj pored brojača memorije.
   */
  const scene = ({ steps, legend, ...o }) => {
    const mem = Math.max(...steps(3).flatMap((f) => LC.memory({ ...f, count: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))) + 34;
    return { ...o, number: true, height: mem + LC.lifeline.height(2),
      frames({ rounds }) {
        const all = steps(rounds), turns = all.filter((f) => f.who), rows = TWO.map((name, i) => ({ name, parts: turns.map((f) => f.who[i]) }));
        let at = -1;
        return all.map(({ who, note, freed, ...f }) => {
          if (who) at++; else if (at >= 0) at = turns.length;
          return { ...f, count: [f.heap.length, freed ? 1 : 0, note], life: { title: "po koracima", legend, cols: turns.map((_, i) => String(i + 1)), rows, at } };
        });
      },
      draw: (f) => [...LC.memory(f, mem), ...LC.lifeline(f.life, mem)] };
  };
  const st = (stack, heap, hl, say, o = {}) => ({ stack, heap: [heap].flat(), hl: [hl].flat(), say, ...o });
  const run = (...x) => ({ name: "run", vars: x });
  const moved = (k) => `prelazaka linije: ${k}`;
  const ADD = "mine.fetch_add(1, Ordering::Relaxed);", WAITS = "čeka: linija prvo mora da pređe; piše: već je tu";

  const same = scene({
    id: "ista_linija", tab: "1. Ista linija", name: "Ista linija", file: "same_line", title: "Dva brojača, a linija jedna", legend: WAITS,
    lead: "Svaka nit povećava samo svoj brojač, i tuđi nikad ne pogleda. Ipak smetaju jedna drugoj, jer se između jezgara ne nosi broj, nego cela keš linija.",
    pro: "Zauzima najmanje memorije, i rezultat je tačan", con: "Dodavanje druge niti ume da uspori i prvu",
    article: [
      ["Šta se deli kad se ništa ne deli", `<p>Jezgro radi nad kopijom memorije u svom kešu, a kopija se pravi u komadima od 64 bajta. Šta je linija i zašto stiže cela, pokazuje <a href="../cache_lines/index.html">Cache lines</a>. Ovde je važno drugo pravilo: da bi jezgro upisalo makar jedan bajt, mora da bude jedino koje ima važeću kopiju te linije. Kopija kod drugog jezgra tada prestaje da važi.</p><p>Procesor ne zna da su u liniji dva brojača za dve niti. Zna samo da je linija promenjena. Zato se ovo zove <i>false sharing</i>, lažno deljenje: u programu ništa nije zajedničko, a u kešu jeste.</p>`],
      ["Greška koja se ne vidi u rezultatu", `<p>Zbir je uvek tačan, nema trke i prevodilac nema šta da prijavi. Jedini znak je vreme. Zato se lažno deljenje obično otkrije tek kad program sa više niti radi sporije nego što se očekivalo.</p>`],
      ["Šta na slici nije kao u procesoru", `<ul><li>Niti se na slici strogo smenjuju. Pravo jezgro ume da uradi nekoliko koraka dok je linija kod njega, pa je prelazaka manje nego koraka. Koliko to na kraju košta, izmereno je u tabu „Pravila“.</li><li>„Važeća kopija“ pokazuje samo ko sme da piše. Pravila po kojima se jezgra dogovaraju imaju više stanja.</li><li>Program i pravljenje niti traže malo memorije za sebe; u brojaču ispod slike je samo blok sa brojačima.</li></ul>`],
      ["Zašto align(64) ovde ne pomaže", `<p><code>repr(align(64))</code> stoji na <b>celoj strukturi</b>. Time je početak strukture na početku linije, i ništa više: polja su i dalje jedno do drugog. Ovde služi samo da slika bude uvek ista. Bez njega bi struktura od 16 bajtova sa poravnanjem 8 mogla slučajno i da se prelomi na dve linije.</p>`],
      ["Zašto baš atomski brojači", `<p>Da su to obična polja <code>u64</code>, a svaka nit dobije <code>&amp;mut</code> na svoje, prevodilac bi ovu petlju sveo na jedno sabiranje (<code>rustc 1.91.1 -O</code>, <code>--emit asm</code>). Linija bi se tada dirala jednom. Atomski broj mora u memoriju pri svakom koraku. Isto važi i za običan broj čim je petlja dovoljno složena da ga prevodilac ne zadrži u registru.</p>`],
    ],
    steps(n) {
      const base = [run(C()), main(eye("mine")), nit(eye("mine"))];
      return [
        st([run()], [], START, `Dve niti broje, svaka svoje, po ${code(n)} puta. Na kraju se dva broja saberu. Zajedničkog posla nema.`),
        st([run(C(ON))], one(0, 0, "glavna nit", -1), "let c = Box::new(Counters::default());", `Brojači su po 8 bajtova, jedan do drugog, i <b>oba su u istoj keš liniji</b>. Napravila ih je glavna nit, pa je važeća kopija u kešu njenog jezgra. Na heap-u su samo da bi se linija bolje videla; na stack-u bi bilo isto.`, { note: moved(0) }),
        st(base, one(0, 0, "glavna nit", -1), ["scope.spawn(|| count(&c.second, rounds));", "count(&c.first, rounds);"], `Glavna nit dobija pogled na ${code("first")}, a druga na ${code("second")}. Rade na dva različita jezgra.`, { note: moved(0) }),
        ...upto(2 * n).map((i) => {
          const t = i % 2, a = (i >> 1) + 1, b = (i + 1) >> 1;
          const say = i === 0 ? `Glavna nit povećava svoj broj. Linija je kod nje, pa ne čeka.`
            : i === 1 ? `Druga nit hoće da upiše u <b>svoj</b> broj. Ali on je u liniji koju ima samo drugo jezgro. Čeka da cela linija pređe, i tek tada piše. Kopija kod glavne niti više ne važi.`
            : i === 2 ? `Glavna opet hoće samo svoj broj, koji niko nije dirao. Njena kopija ipak više ne važi, pa linija mora <b>nazad</b>.`
            : i === 2 * n - 1 ? `Poslednji korak druge niti, i poslednji prelazak.` : t ? `${code("second")} je sada ${code(b)}. Linija je opet morala da pređe.` : `${code("first")} je sada ${code(a)}, posle još jednog čekanja.`;
          return st(base, one(a, b, TWO[t], t), ADD, say, { who: t ? [null, "čeka"] : [i ? "čeka" : "piše", null], note: moved(i) });
        }),
        st([run(C())], one(n, n, "druga nit", -1, { on: { 0: "found", 1: "found" } }), "c.first.load(Ordering::Relaxed)", `Upisa je bilo ${code(2 * n)}, a linija je prešla ${code(2 * n - 1)} puta. Nijedan od tih prelazaka programu nije trebao: niko nije čitao tuđi broj.`, { note: moved(2 * n - 1) }),
        st([], one(n, n, "", -1, FREED), START, `Zbir je ${code(2 * n)}, i tačan je. Zato se ova greška ne vidi u testovima, nego samo u vremenu.`, { answer: String(2 * n), freed: true, note: moved(2 * n - 1) }),
      ];
    },
  });

  const apart = scene({
    id: "razdvojeni", tab: "2. Svako svoja linija", name: "Svako svoja linija", file: "apart", title: "Isti atribut, ali na svakom brojaču", legend: WAITS,
    lead: "<code>repr(align(64))</code> sada stoji na tipu jednog brojača. Svaki zato počinje na početku linije, i drugi u nju ne staje.",
    pro: "Niti više ne čekaju jedna drugu, a petlja je ista", con: "Broj od 8 bajtova zauzima 64",
    article: [
      ["Zašto to razdvaja polja", `<p>Tip čije je poravnanje 64 mora da ima i veličinu deljivu sa 64, inače drugi član niza ne bi bio poravnat. Zato <code>Own</code> ima 8 bajtova broja i 56 praznih, a cela struktura 128 (test <code>where_the_counters_are</code>). Odakle praznine u strukturama: <a href="../struct_layout/index.html">Struct layout and padding</a>.</p>`],
      ["Koliko to košta memorije", `<p>Osam puta više po brojaču. Za nekoliko brojača, po jedan za svaku nit, to nije ništa. Za niz od milion brojeva jeste, a tu obično i ne treba: opasna su samo mesta u koja <b>stalno pišu različite niti</b>.</p>`],
      ["Niz brojača, po jedan za svaku nit", `<p><code>Vec&lt;AtomicU64&gt;</code>, u kome nit broj <code>i</code> piše na mesto <code>i</code>, je najčešći oblik ove greške. U jednu liniju staje osam brojača, pa do osam niti može da se otima o nju. <code>Vec&lt;Own&gt;</code> svakoj daje njenu liniju (test <code>a_vec_of_counters</code>).</p>`],
      ["64 ili 128", `<p>64 bajta je linija na ovom računaru, a ne deo Rusta. Neki procesori rade sa parom susednih linija, pa paket <code>crossbeam-utils</code> u svom <code>CachePadded</code> za x86-64 uzima 128. O tome, i o redu u kome razmak ne donosi uvek dobitak: <a href="../../data_structures/spsc_queue/index.html">SPSC queue</a>.</p>`],
    ],
    steps(n) {
      const base = [run(C()), main(eye("mine")), nit(eye("mine"))];
      return [
        st([run()], [], START, `Isti posao, po ${code(n)} koraka. Promenjeno je samo gde su brojači.`),
        st([run(C(ON))], two(0, 0, "glavne", -1), "let c = Box::new(Counters::default());", `Blok sada ima 128 bajtova, dakle <b>dve linije</b>. Na početku svake je po jedan brojač, a ostalo je prazno. Obe je napravila glavna nit, pa su za sada kod nje.`, { note: moved(0) }),
        st(base, two(0, 0, "glavne", -1), ["scope.spawn(|| count(&c.second.0, rounds));", "count(&c.first.0, rounds);"], `Glavna nit gleda u prvu liniju, a druga u drugu.`, { note: moved(0) }),
        ...upto(2 * n).map((i) => {
          const t = i % 2, a = (i >> 1) + 1, b = (i + 1) >> 1;
          const say = i === 0 ? `Glavna nit piše u prvu liniju. Kod nje je, pa ne čeka.`
            : i === 1 ? `Druga linija mora jednom da pređe do jezgra druge niti. To je <b>jedini</b> prelazak dok se broji.`
            : i === 2 ? `Prvu liniju niko drugi nije tražio, pa kopija i dalje važi. Nema čekanja.`
            : i === 3 ? `I druga nit svoju liniju zatiče tamo gde ju je ostavila.` : `${code(t ? "second" : "first")} je sada ${code(t ? b : a)}, opet bez čekanja.`;
          return st(base, two(a, b, i ? "druge" : "glavne", 8 * t), ADD, say, { who: t ? [null, i === 1 ? "čeka" : "piše"] : ["piše", null], note: moved(i ? 1 : 0) });
        }),
        st([run(C())], two(n, n, "druge", -1), "c.first.0.load(Ordering::Relaxed)", `Upisa je opet ${code(2 * n)}, a prelazak samo ${code(1)}. Tek ovo čitanje na kraju traži i tuđu liniju, i to je pravo deljenje: broj zaista treba.`, { note: moved(1) }),
        st([], two(n, n, "", -1, FREED), START, `Isti zbir, ${code(2 * n)}. Za to je dato još 64 bajta.`, { answer: String(2 * n), freed: true, note: moved(1) }),
      ];
    },
  });

  const local = scene({
    id: "na_stacku", tab: "3. Broji na svom stack-u", name: "Broji na svom stack-u", file: "local", title: "U zajedničku liniju se piše samo jednom", legend: "svoje: na sopstvenom stack-u; čeka: linija prelazi",
    lead: "Brojači su opet u istoj liniji. Ali svaka nit broji u svojoj promenljivoj, i tek gotov broj upiše na zajedničko mesto.",
    pro: "Ni razmak ni prelazak pri svakom koraku", con: "Dok posao traje, niko spolja ne vidi dokle se stiglo",
    article: [
      ["Zašto stack ne smeta", `<p>Svaka nit ima svoj stack, na drugom mestu u memoriji. Promenljiva <code>own</code> zato nije u liniji koju koristi druga nit. Prevodilac je najčešće ni ne drži u memoriji, nego u registru.</p>`],
      ["Zašto je to obično bolje od razmaka", `<p>Razmak uklanja lažno deljenje, a svaki korak i dalje plaća atomsko sabiranje. Ovde se plati jednom. Uz to ne zavisi od toga kolika je linija na nekom drugom procesoru.</p>`],
      ["Još prostije: vrati broj", `<p>Nit ne mora ništa da upiše. Zatvorenje vrati svoj zbir, a <code>join</code> ga preda, pa zajedničkih brojača i nema. Tako radi primer „Podela posla“ na stranici <a href="../thread_functions/index.html#podela">Thread functions</a>.</p>`],
      ["Kada ne može", `<p>Kad neko mora da vidi broj <b>dok posao traje</b>, na primer da bi prikazao napredak. Tada se u zajedničko upisuje na svakih hiljadu koraka, ili se uzme razmak iz drugog programa.</p>`],
    ],
    steps(n) {
      const base = (k, l, o) => [run(C()), main(eye("mine"), v("own", k, { size: 8, ...o })), nit(eye("mine"), v("own", l, { size: 8, ...o }))];
      return [
        st([run()], [], START, `Isti posao treći put. Pitanje je sada: da li svaki korak uopšte mora u zajedničku memoriju?`),
        st([run(C(ON))], one(0, 0, "glavna nit", -1), "let c = Box::new(Counters::default());", `Raspored je isti kao u prvom programu: jedna linija, dva brojača.`, { note: moved(0) }),
        st(base(0, 0, ON), one(0, 0, "glavna nit", -1), "let mut own = 0;", `Svaka nit na svom stack-u ima ${code("own")}. To su dve promenljive na dva udaljena mesta.`, { note: moved(0) }),
        ...upto(n).map((i) => st(base(i + 1, i + 1, ON), one(0, 0, "glavna nit", -1), "own += 1;", i === 0 ? `Obe broje <b>u isto vreme</b>, i nijedna nema šta da čeka. Zajedničku liniju niko ne dira.` : i === n - 1 ? `Obe su stigle do ${code(n)}, a u liniji su i dalje nule.` : `Korak ${i + 1}, i dalje samo na sopstvenom stack-u.`, { who: ["svoje", "svoje"], note: moved(0) })),
        st(base(n, n), one(n, 0, "glavna nit", 0), "mine.fetch_add(own, Ordering::Relaxed);", `Glavna nit upisuje gotov broj. Linija je kod nje.`, { who: ["piše", null], note: moved(0) }),
        st([run(C()), nit(eye("mine"), v("own", n, { size: 8 }))], one(n, n, "druga nit", 1), "mine.fetch_add(own, Ordering::Relaxed);", `Pa druga. Linija prelazi jednom, umesto pri svakom koraku.`, { who: [null, "čeka"], note: moved(1) }),
        st([run(C())], one(n, n, "druga nit", -1, { on: { 0: "found", 1: "found" } }), "c.first.load(Ordering::Relaxed)", `Upisa u zajedničku liniju je bilo ${code(2)}, a ne ${code(2 * n)}. Taj broj više ne zavisi od broja koraka.`, { note: moved(1) }),
        st([], one(n, n, "", -1, FREED), START, `Isti zbir, ${code(2 * n)}, i bez dodatne memorije.`, { answer: String(2 * n), freed: true, note: moved(1) }),
      ];
    },
  });

  const LIMIT = 5, waited = (k) => `čitanja koja su čekala: ${k}`;
  const reader = scene({
    id: "citalac", tab: "4. Trpi i čitalac", name: "Čitalac pored brojača", file: "reader", title: "Vrednost koja se ne menja, a stalno stiže iznova", legend: "čeka: kopija više ne važi; poništava: upis obara tuđu kopiju",
    lead: "Druga nit samo čita granicu koja se nikad ne menja. Takvo čitanje bi trebalo da bude besplatno, ali pored granice stoji brojač.",
    pro: "Polja koja idu zajedno stoje zajedno, pa je struktura čitljiva", con: "Nit koja ništa ne menja čeka zbog tuđih upisa",
    article: [
      ["Čitanje samo po sebi ne smeta", `<p>Kopiju iste linije sme da ima više jezgara odjednom, dokle god svi samo čitaju. Zato se podešavanja, tabele i <code>Arc</code> sa nepromenljivim sadržajem bez cene čitaju iz mnogo niti. Dovoljan je <b>jedan</b> koji piše u istu liniju, pa da svi ostali posle svakog upisa ostanu bez kopije.</p>`],
      ["Gde se ovo stvarno desi", `<p>U strukturi koju dele sve niti, a u kojoj su izmešana podešavanja i statistika: granica, vreme čekanja, broj zahteva. Statistika se menja pri svakom zahtevu, i sa sobom povuče i podešavanja.</p>`],
      ["Kako se popravlja", `<ul><li>Podešavanje pročitaj jednom, pre petlje, u lokalnu promenljivu. Ovde je to dovoljno, jer se granica ne menja.</li><li>Ono što se stalno menja stavi u zaseban tip sa <code>align(64)</code>, kao u drugom programu.</li><li>Ne oslanjaj se na redosled polja: bez <code>repr(C)</code> prevodilac sme da ih premesti.</li></ul>`],
      ["Šta je na slici uprošćeno", `<p>Upis i čitanje se strogo smenjuju. Pravi čitalac između dva upisa stigne da pročita granicu mnogo puta iz iste kopije, pa ne čeka svaki put.</p>`],
    ],
    steps(n) {
      const base = (seen, o) => [run(C()), main(eye("hits")), nit(eye("limit"), v("seen", seen, { size: 8, ...o }))], L = (a, who, hot, o) => one(a, LIMIT, who, hot, { title: "jedna linija: hits, limit", ...o });
      return [
        st([run()], [], START, `Glavna nit broji ${code(n)} zahteva. Druga za to vreme samo čita granicu, ${code(LIMIT)}, i sabira šta je pročitala.`),
        st([run(C(ON))], L(0, "glavna nit", -1), "let c = Box::new(Shared { hits, limit });", `Brojač ${code("hits")} i granica ${code("limit")} su u istoj liniji.`, { note: waited(0) }),
        st(base(0), L(0, "glavna nit", -1), ["let other = scope.spawn(|| read(&c.limit, rounds));", "count(&c.hits, rounds);"], `Glavna nit ima pogled na brojač, a druga na granicu. Druga u ovu liniju <b>ne upisuje ništa</b>.`, { note: waited(0) }),
        ...upto(2 * n).map((i) => {
          const t = i % 2, k = (i >> 1) + 1;
          if (t) return st(base(LIMIT * k, ON), L(k, "obe niti", 1), "seen += limit.load(Ordering::Relaxed);", i === 1 ? `Druga nit čita granicu. Kopiju još nema, pa čeka da stigne. Posle čitanja <b>obe</b> kopije važe, jer čitanje ničiju ne poništava.` : i > 3 ? `I treće i svako sledeće čitanje prolazi isto: ${code(LIMIT)}, posle čekanja.` : `Opet ista vrednost, ${code(LIMIT)}, i opet čekanje. Ono što se promenilo nije granica, nego njen komšija.`, { who: [null, "čeka"], note: waited(k) });
          return st(base(LIMIT * (k - 1)), L(k, "glavna nit", 0), "hits.fetch_add(1, Ordering::Relaxed);", i === 0 ? `Glavna nit broji prvi zahtev.` : i === 2 ? `Novi zahtev. Da bi upisala, glavna nit mora da ostane jedina sa važećom kopijom. Tako druga nit gubi i ${code("limit")}, iako se on nije promenio.` : `Još jedan zahtev, i kopija druge niti opet ne važi.`, { who: [i ? "poništava" : "piše", null], note: waited(k - 1) });
        }),
        st([run(C(), v("seen", LIMIT * n, { size: 8, ...ON }))], L(n, "obe niti", -1), "other.join().unwrap()", `Čitanja je bilo ${code(n)}, i na slici je svako čekalo. Da je granica u svojoj liniji, čekalo bi samo prvo.`, { note: waited(n) }),
        st([], L(n, "", -1, FREED), "c.hits.load(Ordering::Relaxed) + seen", `Zbir oba rezultata je ${code(n)} + ${code(LIMIT * n)} = ${code((LIMIT + 1) * n)}.`, { answer: String((LIMIT + 1) * n), freed: true, note: waited(n) }),
      ];
    },
  });

  LC.start({
    title: "False sharing", group: "Concurrency", home: "memory/index.html", strict: true, date: "2026-12-31",
    summary: "Dve niti pišu svaka u svoj brojač, a usporavaju jedna drugu jer su brojači u istoj keš liniji: prelasci linije na slici, i izmereno vreme.",
    main: { param: "rounds", number: true, arg: ({ rounds: n }) => ({ name: "rounds", kind: "copy", lit: String(n), shown: String(n), value: n }) },
    input: {
      fields: [{ id: "rounds", label: "koraka po niti", size: 4 }],
      presets: [{ label: "Tri koraka", values: { rounds: "3" } }, { label: "Dva koraka", values: { rounds: "2" } }, { label: "Četiri koraka", values: { rounds: "4" } }],
      parse({ rounds: n }) {
        if (!/^\s*[2-4]\s*$/.test(n)) throw new Error("Za prikaz: od 2 do 4 koraka. Niti su uvek dve.");
        return { rounds: Number(n) };
      },
      random: (rnd) => ({ rounds: 2 + Math.floor(rnd() * 3) }),
      valid: ({ rounds: n }, answer, { id }) => answer === String({ ista_linija: n + n, razdvojeni: n + n, na_stacku: n + n, citalac: n + 5 * n }[id]),
    },
    scenes: [same, apart, local, reader],
    compare: {
      tab: "Pravila", nLabel: "koraka po niti", layouts: [["niti", "dve niti na dva jezgra"]], race: [1000, 100000, 1000000],
      benchNote: "Vreme dok obe niti ne urade po n koraka. Niti su zakucane za dva različita jezgra i već rade kad merenje počne, pa njihovo pravljenje nije uračunato. „Čitalac pored brojača“ radi drugačiji posao: jedna nit piše, a druga čita. Medijana 15 krugova od po najmanje 20 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Nanosekunde važe za ovaj računar; bitni su odnosi.",
      verdictTitle: "Prvo broji kod sebe, a razmak tek ako to ne može",
      verdict(bench, num) {
        const T = bench.niti, big = T.at(-1), r = (x) => num(Math.round(x * 10) / 10), per = (x) => `${r(x / big.n)} ns`, times = (a, b) => `${r(a / b)} ×`;
        return `<table><thead><tr><th>koraka po niti</th><th>ista linija prema razdvojenim</th><th>razdvojeni prema jednoj niti samoj</th><th>čitanje granice: pored brojača prema svojoj liniji</th></tr></thead><tbody>
          ${T.map((x) => `<tr><td>${num(x.n)}</td><td>${times(x.same_line, x.apart)}</td><td>${times(x.apart, x.alone)}</td><td>${times(x.read_near, x.read_far)}</td></tr>`).join("")}</tbody></table>
          <ul><li><b>Cena iste linije:</b> za ${num(big.n)} koraka jedan korak traje ${per(big.same_line)}, a sa razmakom ${per(big.apart)}. Jedna nit, bez ikoga pored sebe, troši ${per(big.alone)}.</li>
          <li><b>Čitalac:</b> dok druga nit bez prestanka piše u istu liniju, jedno čitanje u proseku traje ${per(big.read_near)}, a kad je granica u svojoj liniji ${per(big.read_far)}.</li>
          <li><b>Brojanje na svom stack-u</b> je najbrže, i traje skoro isto za svaki broj koraka: ova petlja je toliko prosta da je prevodilac svede na jedno sabiranje. U stvarnom poslu petlja ostaje, ali u zajedničku liniju se i dalje piše samo jednom.</li>
          <li><b>Razmak ne leči pravo deljenje:</b> kad obe niti povećavaju <i>isti</i> brojač, korak traje ${per(big.one_counter)}. Tu nema šta da se razdvoji, i pomaže samo ređe upisivanje.</li>
          <li><b>Ko sa kim deli jezgro:</b> dve niti na istom jezgru dele i njegov keš, pa linija nigde ne putuje. Prvi program je tada ${per(big.siblings)} po koraku.</li></ul>`;
      },
      article: [
        ["Kako da posumnjaš na lažno deljenje", `<p>Tri uslova moraju da važe zajedno: više niti, bar jedna <b>stalno piše</b>, i podaci su blizu u memoriji. Najbrža proba je da se tip privremeno poravna na 64 i izmeri ponovo. Ako se vreme ne promeni, uzrok je drugde.</p>`],
        ["Kada je svejedno", `<p>Kad se u brojač upiše nekoliko puta u sekundi, kad niti uglavnom rade nad svojim podacima, ili kad je sve u jednoj niti. Razmak tada samo troši memoriju i razređuje podatke, pa i obično čitanje dovlači više linija.</p>`],
        ["Šta je sa isečcima istog niza", `<p>Kad se veliki niz podeli na delove i svaka nit piše u svoj, zajednička može da bude samo linija na granici dva dela. Za velike delove to je zanemarljivo. Za delove od nekoliko brojeva nije, i tada je bolje uzeti veće. Podela na delove je na stranici <a href="../mutable_slices/index.html">Mutable sub-slices</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../cache_lines/index.html"><b>Cache lines</b></a>: ista linija, a jedna nit: redosled čitanja.</li><li><a href="../atomics_ordering/index.html"><b>Atomics and ordering</b></a>: šta druga nit sme da vidi, bez obzira na brzinu.</li><li><a href="../shared_state/index.html"><b>Shared state between threads</b></a>: šta je svoje, a šta zajedničko.</li><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: praznine koje pravi prevodilac.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads</b></a>: zašto niti smeju samo da pozajme brojače.</li><li><a href="../../data_structures/spsc_queue/index.html"><b>SPSC queue</b></a>: red između dve niti u kome je razmak izmeren u pravoj strukturi.</li><li><a href="../../rust_patterns/local_then_merge/index.html"><b>Local results, then merge</b></a>: isto pravilo na celoj mapi umesto na jednom broju, sa spajanjem na kraju i merenjem.</li><li><a href="../mutex_cost/index.html"><b>What a Mutex costs</b></a>: dve različite brave u istoj liniji: niko ne čeka bravu, a obe niti su spore.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/reference/type-layout.html#the-alignment-modifiers" target="_blank" rel="noopener">repr(align)</a> u Rust Reference, <a href="https://doc.rust-lang.org/std/sync/atomic/struct.Atomic.html#method.fetch_add" target="_blank" rel="noopener">AtomicU64::fetch_add</a> i <a href="https://docs.rs/crossbeam-utils/latest/crossbeam_utils/struct.CachePadded.html" target="_blank" rel="noopener">CachePadded</a> iz paketa crossbeam-utils.</p>`],
      ],
    },
  });
})();
