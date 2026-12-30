// Third Maximum Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const LOW = -2147483648, HIGH = 2147483647, MAX_N = 10;
  /** Na slici su krajnji brojevi tipa MIN i MAX, jer ispisani ne bi stali u polje. */
  const show = (v) => (v === LOW ? "MIN" : v === HIGH ? "MAX" : String(v).replace("-", "−"));
  const list = (a) => (a.length ? a.map(show).join(", ") : "ništa");

  // ---------- račun ----------
  const distinct = (a) => [...new Set(a)].sort((x, y) => y - x);
  const result = (a) => { const d = distinct(a); return d.length > 2 ? d[2] : d[0]; };
  const why = (a) => { const d = distinct(a); return d.length > 2 ? `Različitih brojeva ima bar tri, pa je odgovor treći: <b>${show(d[2])}</b>.` : `${d.length === 1 ? "Postoji samo jedan različit broj" : "Postoje samo dva različita broja"}, pa se vraća najveći: <b>${show(d[0])}</b>.`; };

  // ---------- crtanje ----------
  const CW = 68, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + CW / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const fit = (t, w, top) => Math.min(top, Math.floor(((w - 8) / (String(t).length * 0.6)) * 2) / 2);
  const cell = (key, x, y, v, state, w = CW - 4) => mark.cell(key, x, y, w, 40, v == null ? "" : show(v), { size: v == null ? 17 : fit(show(v), w, 18), state });
  const row = (a, look, y = 44) => a.flatMap((v, i) => [label("ix" + i, mid(i, a.length) - 2, y - 8, i, { anchor: "middle", size: 11 }), cell("a" + i, X(i, a.length), y, v, look(i))]);
  const reading = (f) => (i) => (f.done ? "seen" : i === f.at ? "compare" : i < (f.at ?? 0) ? "seen" : "idle");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Treći među različitima", height: 260,
    lead: "Treba naći treći po veličini broj, pri čemu se jednaki brojevi računaju kao jedan. Ako različitih nema tri, vraća se najveći.",
    frames({ a }) {
      const d = distinct(a), f = [], rep = a.length - d.length;
      f.push({ say: `Niz ima ${a.length} ${plural(a.length, "broj", "broja", "brojeva")}, u proizvoljnom redu.` });
      f.push({ mode: "dup", say: rep ? `Ponovljenih ima ${rep}. Oni ne zauzimaju posebno mesto na rang listi: dve iste vrednosti dele jedno.` : "Ponovljenih brojeva nema, pa je svaki svoje mesto na rang listi." });
      d.slice(0, 3).forEach((v, k) => f.push({ rank: k + 1, say: [`Najveći je ${show(v)}.`, `Drugi različit je ${show(v)}.`, `Treći različit je ${show(v)}. Dalje ne mora da se gleda.`][k] }));
      f.push({ rank: Math.min(3, d.length), done: true, answer: result(a), say: d.length > 2 ? `Odgovor je <b>${show(d[2])}</b>.` : `Trećeg nema, pa po dogovoru iz zadatka odgovor nije ni drugi ni poslednji, nego <b>najveći</b>: <b>${show(d[0])}</b>.` });
      return f;
    },
    draw(f, { a }) {
      const d = distinct(a), at = f.rank ? d[f.rank - 1] : null;
      const m = row(a, (i) => (f.mode ? (a.indexOf(a[i]) < i ? "ghost" : "idle") : f.done ? (a[i] === f.answer ? "found" : "seen") : f.rank ? (a[i] === at ? "active" : a[i] > at ? "seen" : "idle") : "idle"));
      m.push(label("l", W / 2, 130, "različiti, od najvećeg", { anchor: "middle" }));
      for (const k of range(3)) m.push(cell("r" + k, 268 + k * 76, 142, k < (f.rank ?? 0) ? d[k] : null, f.done && d[k] === f.answer ? "found" : k < (f.rank ?? 0) ? "seen" : "ghost", 72), label("rl" + k, 304 + k * 76, 202, ["prvi", "drugi", "treći"][k], { anchor: "middle", size: 13 }));
      if (f.mode) m.push(center("c", 240, `različitih: ${d.length}`));
      if (f.done) m.push(center("c", 240, `odgovor: ${show(f.answer)}`, 19));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <ul><li>${code("[3, 2, 1]")}: treći je 1.</li>
        <li>${code("[1, 2]")}: trećeg nema, pa je odgovor najveći, 2.</li>
        <li>${code("[2, 2, 3, 1]")}: dvojke se računaju jednom. Različiti su 3, 2 i 1, i odgovor je 1. Bez tog pravila bi bio 2.</li></ul>`],
      ["Tri zamke", `
        <ul><li><b>Ponovljeni brojevi.</b> Treće mesto u uređenom nizu nije treći različit broj.</li>
        <li><b>Manje od tri različita.</b> Dužina niza to ne otkriva: ${code("[7, 7, 7, 7]")} ima četiri člana i jednu vrednost. Tada se vraća najveći, a ne najmanji od postojećih.</li>
        <li><b>Najmanji broj tipa.</b> U nizu sme da se pojavi i −2.147.483.648. Ko njime označi „još nema trećeg“, ne razlikuje prazno mesto od pravog broja. Na slikama je taj broj napisan kao MIN, a najveći, 2.147.483.647, kao MAX.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 10.000 brojeva, pa najveći uvek postoji.</li>
        <li>Brojevi su bilo koji iz raspona od 32 bita.</li>
        <li>Dodatno pitanje traži O(n) vremena. Uređivanje je dovoljno brzo za ova ograničenja, ali to pitanje ne ispunjava.</li></ul>`],
      ["Srodni zadaci", `
        <p><a href="../leetcode_0215_kth_largest_element_in_an_array/index.html">Kth Largest Element in an Array</a> traži k-ti po redu, sa ponavljanjem, za bilo koje k. Tamo se podela oko k-tog mesta isplati. Ovde je k uvek tri, pa može mnogo jednostavnije.</p>`],
    ],
  };

  // ---------- 1. uređivanje ----------
  const sorting = {
    id: "uredjivanje", tab: "1. Uređivanje", name: "Uređivanje", file: "sorting", technique: ["Sorting"], title: "Od najvećeg, bez ponovljenih, pa treći", height: 220,
    time: "O(n log n)", space: "O(log n)",
    lead: "Niz se uredi od najvećeg ka najmanjem. Jednaki su tada jedan do drugog, pa se lako izbace. Treći preostali je odgovor.",
    pro: "Tri kratka koraka, i radi za svako k", con: "Uređuje sve brojeve, a potrebna su samo tri",
    why: [["Prednost", "Na već uređenom nizu je vrlo brzo, jer ga sortiranje prepozna."], ["Mana", "Za slučajne brojeve radi mnogo više nego što treba."]],
    frames({ a }) {
      const order = range(a.length).sort((i, j) => a[j] - a[i] || i - j), keep = order.filter((i, k) => !k || a[order[k - 1]] !== a[i]), d = distinct(a), rep = a.length - d.length;
      return [
        { order: range(a.length), name: "nums", hl: ["pub fn third_max"], say: "Funkcija je dobila niz u vlasništvo, pa sme da ga menja." },
        { order, name: "nums, od najvećeg", hl: ["nums.sort_unstable_by(|a, b| b.cmp(a));"], say: `Uređeno od najvećeg: ${list(order.map((i) => a[i]))}. Obrnut redosled se dobija time što su ${code("a")} i ${code("b")} u poređenju zamenili mesta.` },
        { order, dup: true, hl: ["nums.dedup();"], say: rep ? `Jednaki su sada susedi. Od svake grupe ostaje prvi, a ${plural(rep, "jedan broj otpada", "ostali otpadaju", "ostali otpadaju")}, ukupno ${rep}. Na neuređenom nizu ${code("dedup")} to ne bi umeo: on poredi samo susede.` : `Nijedna dva suseda nisu jednaka, pa ${code("dedup")} ne izbacuje ništa.` },
        { order: keep, picked: Math.min(d.length, 3) - 1, look: true, hl: ["nums.get(2)"], say: d.length > 2 ? `Ostalo je ${d.length} različitih. Na mestu 2, brojano od nule, je ${show(d[2])}.` : `Različitih je samo ${d.length}, i mesto 2 ne postoji. ${code("get")} tada vraća ${code("None")}, a ${code("nums[2]")} bi prekinuo program.` },
        { order: keep, done: true, picked: d.length > 2 ? 2 : 0, answer: result(a), hl: ["unwrap_or(&nums[0])"], say: why(a) },
      ];
    },
    draw(f, { a }) {
      const n = f.order.length;
      return [...f.order.flatMap((i, k) => [label("ix" + k, mid(k, n) - 2, 60, k, { anchor: "middle", size: 11 }), cell("a" + i, X(k, n), 68, a[i], f.done && k === f.picked ? "found" : f.dup ? (k && a[f.order[k - 1]] === a[i] ? "ghost" : "active") : f.look ? (k === f.picked ? (k === 2 ? "active" : "compare") : "idle") : f.done ? "seen" : "idle")]), center("c", 170, f.done ? `odgovor: ${show(f.answer)}` : f.look ? "mesto 2" : f.dup ? "jednaki susedi otpadaju" : f.name)];
    },
    article: [
      ["Ideja", `
        <p>„Treći po veličini“ je mesto na rang listi, a uređivanje pravi baš tu listu. Preostaje samo da jednaki brojevi zauzmu jedno mesto umesto više.</p>`],
      ["Zašto je tačno", `
        <p>Posle uređivanja su svi jednaki brojevi zajedno, pa izbacivanje jednakih suseda ostavi svaku vrednost tačno jednom. Redosled ostaje opadajući. Treći član je zato veći od svih različitih, osim dva ispred njega.</p>`],
      ["Kad je ovo dobar izbor", `
        <p>Kad je k promenljivo, ili kad cela uređena lista treba i za nešto drugo. Za nekoliko brojeva razlika u brzini nije važna. Kad se traži samo jedno mesto u velikom nizu, vidi ${concept("izbor-k-tog-elementa", "Quickselect")}; ali on ne izbacuje ponovljene.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>. Izuzetak je niz koji je već uređen, u bilo kom smeru: sortiranje iz standardne biblioteke to primeti i završi u O(n). <b>Memorija, O(log n)</b> za podelu tokom sortiranja; niz se menja u mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("dedup", "dedup")} izbacuje samo <b>susedne</b> jednake, i zato mora da ide posle sortiranja.</li>
        <li>${concept("get", "get(2)")} vraća ${code("Option")}, pa „nema trećeg“ postaje običan slučaj koji ${code("unwrap_or")} pokrije.</li>
        <li>${code("&nums[0]")} se računa i kad nije potreban, ali niz nikad nije prazan, pa to ne smeta.</li></ul>`],
    ],
  };

  // ---------- 2. uređen skup ----------
  const orderedSet = {
    id: "uredjen_skup", tab: "2. Uređen skup", name: "Uređen skup od tri člana", file: "ordered_set", title: "Četvrti izbacuje najmanjeg", height: 300,
    time: "O(n log k)", space: "O(k)",
    lead: "Skup čuva najviše tri broja, uvek uređena. Ponovljen broj sam odbije. Kad ih bude četiri, najmanji ispada.",
    pro: "Ponavljanje rešava skup, a za drugo k se menja samo jedan broj", con: "Struktura napravljena za hiljade članova ovde čuva tri",
    why: [["Prednost", "Lako se produži na k najvećih različitih iz toka podataka."], ["Mana", "Svaki broj prođe kroz ubacivanje i izbacivanje, i onaj koji nema nikakve šanse."]],
    frames({ a }) {
      const f = [{ set: [], hl: ["let mut top = BTreeSet::new();"], say: "Skup je prazan. Brojevi u njemu stoje od najmanjeg ka najvećem." }];
      let set = [], told = {};
      const once = (k, long, short) => (told[k] ? short : ((told[k] = true), long));
      a.forEach((x, at) => {
        if (set.includes(x)) { f.push({ at, set, same: x, hl: ["if top.insert(x) && top.len() > 3 {"], say: once("same", `${show(x)} je već u skupu. ${code("insert")} vraća ${code("false")} i ništa se ne menja: tako nestaje zamka sa ponovljenim brojevima.`, `${show(x)} već postoji, preskače se.`) }); return; }
        const four = [...set, x].sort((p, q) => p - q);
        if (four.length <= 3) { set = four; f.push({ at, set, fresh: x, hl: ["if top.insert(x) && top.len() > 3 {"], say: once("add", `${show(x)} ulazi. U skupu je ${set.length} ${plural(set.length, "broj", "broja", "brojeva")}, pa niko ne ispada.`, `${show(x)} ulazi, sada ih je ${set.length}.`) }); return; }
        set = four.slice(1);
        f.push({ at, set: four, out: four[0], fresh: x, hl: ["top.pop_first();"], say: four[0] === x ? once("self", `${show(x)} uđe, ali je najmanji od četiri, pa odmah i ispada. Posao oko ubacivanja je bio uzaludan.`, `${show(x)} uđe i odmah ispadne.`) : once("evict", `${show(x)} je četvrti, pa ispada najmanji, ${show(four[0])}. Iznad njega su sada tri veća različita broja, i on nikad više ne može da bude treći.`, `${show(x)} ulazi, a ${show(four[0])} ispada.`) });
      });
      f.push({ set, done: true, answer: result(a), hl: set.length === 3 ? ["top.first()"] : ["top.last()"], say: set.length === 3 ? `U skupu su tri najveća različita broja. Treći po veličini je najmanji među njima, dakle prvi u skupu: <b>${show(set[0])}</b>.` : `U skupu ${plural(set.length, "je samo", "su samo", "je samo")} ${set.length}, pa se uzima najveći, dakle poslednji: <b>${show(set.at(-1))}</b>.` });
      return f;
    },
    draw(f, { a }) {
      const m = row(a, reading(f));
      m.push(label("l", W / 2, 142, "skup, od najmanjeg", { anchor: "middle" }));
      for (const k of range(4)) m.push(mark.cell("p" + k, 224 + k * 80, 152, 72, 46, "", { state: k === 3 ? "dim" : "ghost" }));
      f.set.forEach((v, k) => m.push(cell("v" + v, 228 + k * 80, 155, v, f.done ? (v === f.answer ? "found" : "seen") : v === f.out ? "compare" : v === f.fresh ? "active" : v === f.same ? "compare" : "idle", 64)));
      m.push(center("c", 250, f.done ? `odgovor: ${show(f.answer)}` : f.out != null ? `ispada ${show(f.out)}` : f.same != null ? `${show(f.same)} već postoji` : f.fresh != null ? `ulazi ${show(f.fresh)}` : "najviše tri člana"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Od svega pročitanog su važna samo tri najveća različita broja. Skup ih drži uređene i bez ponavljanja, a to su baš dve stvari koje zadatak traži.</p>`],
      ["Zašto se izbačeni ne vraća", `
        <p>Broj ispada samo kad u skupu postoje tri veća od njega. Ta tri mogu da budu zamenjena jedino još većima, pa će uvek postojati bar tri veća. Izbačeni zato ne može da bude odgovor, ma šta kasnije stiglo.</p>`],
      ["Prvi ili poslednji", `
        <p>Sa tri člana je traženi <b>najmanji</b> u skupu, a sa manje od tri <b>najveći</b>. Lako je ovo pomešati. Za niz ${code("[1, 2]")} skup ima dva člana, i ${code("first()")} bi vratio 1 umesto 2.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log k)</b>, gde je k = 3 veličina skupa. Pošto je k stalno, to je O(n), kako dodatno pitanje i traži. <b>Memorija, O(k)</b>, dakle tri broja.</p>
        <p>U merenju je ipak najsporije od tri rešenja na svim merenim nizovima. Složenost ne govori koliko košta jedan korak, a ovde je svaki korak rad sa čvorom stabla.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("btreeset", "BTreeSet::insert")} vraća ${code("true")} samo ako broj nije već postojao.</li>
        <li>${code("&&")} drugu stranu računa samo ako je prva tačna, pa se posle odbijenog broja dužina i ne gleda.</li>
        <li>${code("pop_first")} izbacuje najmanji, a ${code("first")} i ${code("last")} samo gledaju.</li></ul>`],
    ],
  };

  // ---------- 3. tri promenljive ----------
  const BOX = { w: 108, x: (k) => 200 + k * 126 }, NAMES = ["first", "second", "third"];
  const variables = {
    id: "tri_promenljive", tab: "3. Tri promenljive", name: "Tri promenljive", file: "three_variables", best: true, technique: ["Simulation"], title: "Pobedničko postolje sa praznim mestima", height: 310,
    time: "O(n)", space: "O(1)",
    lead: "Pamte se najveći, drugi i treći različit broj do sada. Na početku su sva tri mesta prazna, a „prazno“ je broj manji od svega što ulaz može da sadrži.",
    pro: "Jedan prolaz, tri vrednosti, a za većinu brojeva samo jedno poređenje", con: "Za veće k bi se grane umnožile",
    why: [["Zašto je izabrano", "Najbolja složenost, i na slučajnim nizovima od 100 brojeva naviše višestruko najbrže."], ["Zamka", "Prazno mesto mora da se razlikuje od najmanjeg broja tipa."]],
    frames({ a }) {
      const f = [{ top: [], hl: ["let (mut first, mut second, mut third) = (EMPTY, EMPTY, EMPTY);"], say: `Sva tri mesta su prazna. ${code("EMPTY")} je najmanji broj od 64 bita, manji od svakog broja iz ulaza, pa će prvi broj sigurno proći.` }], told = {};
      const once = (k, long, short) => (told[k] ? short : ((told[k] = true), long));
      let top = [];
      a.forEach((x, at) => {
        const third = top[2];
        if (third != null && x <= third) { f.push({ at, top, act: "skip", hl: ["if x <= third {"], say: x === third ? `${show(x)} je jednak trećem. Isti broj ne zauzima dva mesta, pa se preskače.` : once("skip", `${show(x)} je manji od trećeg, ${show(third)}. Posle ovog jednog poređenja se ide dalje. U dugačkom nizu ovako prolazi skoro svaki broj.`, `${show(x)} je manji od trećeg, dalje.`) }); return; }
        const k = top.indexOf(x);
        if (k >= 0) { f.push({ at, top, act: "same", same: k, hl: ["if x <= third {"], say: once("same", `${show(x)} prolazi prvu proveru, ali je jednak ${k ? "drugom" : "prvom"}. Nijedna od tri grane ne važi: nije ni veći od njega ni manji. Ništa se ne upisuje.`, `${show(x)} je jednak ${k ? "drugom" : "prvom"}, ništa se ne menja.`) }); return; }
        const spot = top.filter((v) => v > x).length, next = [...top.slice(0, spot), x, ...top.slice(spot)], out = next[3];
        top = next.slice(0, 3);
        const low = x === LOW && top[2] === LOW;
        f.push({ at, top, act: "put", spot, hl: [["(first, second, third) = (x, first, second);", "(second, third) = (x, second);", "third = x;"][spot]],
          say: spot === 0 ? once("first", `${show(x)} je veći od prvog mesta. ${at ? `Dosadašnji prvi se pomera na drugo, a drugi na treće.` : "Upisuje se na prvo mesto, a prazna mesta se samo pomere."}`, `${show(x)} je novi najveći. Ostali se pomere za jedno mesto${out != null ? `, a ${show(out)} ispada` : ""}.`)
            : spot === 1 ? once("second", `${show(x)} je manji od prvog, a veći od drugog mesta${top.length === 2 ? ", koje je prazno" : ""}. Prvi ostaje, a drugi se pomera.`, `${show(x)} ide na drugo mesto${out != null ? `, a ${show(out)} ispada` : ""}.`)
            : `${show(x)} je manji od drugog, a ${out != null ? `veći od trećeg, pa ga zamenjuje. ${show(out)} ispada.` : `treće mesto je prazno, pa ide na njega.${low ? " Ovo je najmanji broj koji postoji u 32 bita, a ipak je veći od praznog mesta. Da je „prazno“ bilo zapisano baš tim brojem, a ne brojem od 64 bita, ovde ne bi bilo upisano ništa." : ""}`}` });
      });
      f.push({ top, done: true, answer: result(a), hl: ["if third == EMPTY { first } else { third }"], say: `${why(a)} Treće mesto ${top.length > 2 ? "nije prazno, pa se vraća ono" : "je još prazno, pa se vraća prvo"}.` });
      return f;
    },
    draw(f, { a }) {
      const m = row(a, reading(f));
      for (const k of range(3)) {
        const v = f.top[k];
        m.push(label("n" + k, BOX.x(k) + BOX.w / 2, 144, NAMES[k], { anchor: "middle" }), mark.cell("p" + k, BOX.x(k), 154, BOX.w, 54, v == null ? "EMPTY" : "", { size: 16, state: "ghost" }));
        if (v != null) m.push(cell("v" + v, BOX.x(k) + 6, 161, v, f.done ? (v === f.answer ? "found" : "seen") : f.act === "put" && k === f.spot ? "active" : (f.act === "skip" && k === 2) || (f.act === "same" && k === f.same) ? "compare" : "idle", BOX.w - 12));
      }
      const x = f.at == null ? null : show(a[f.at]);
      m.push(center("c", 262, f.done ? `odgovor: ${show(f.answer)}` : f.act === "skip" ? `${x} ≤ ${show(f.top[2])}, dalje` : f.act === "same" ? `${x} već stoji na postolju` : f.act === "put" ? `${x} ide na ${["prvo", "drugo", "treće"][f.spot]} mesto` : "tri prazna mesta"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zamisli pobedničko postolje. Svaki nov takmičar se uporedi sa onima na njemu, zauzme svoje mesto, a ostali se pomere za jedno niže. Ko ispadne sa trećeg mesta, ne vraća se.</p>`],
      ["Zašto se prvo gleda treće mesto", `
        <p>Većina brojeva ne stigne na postolje. Njima je dovoljno jedno poređenje, sa najnižim mestom. Kad se kreće od najvećeg, isti brojevi prođu kroz sva tri. Oblik koji kreće od vrha je izmeren kao ${code("top_down")} u <code>bench.json</code>, i na dugačkim slučajnim nizovima je nekoliko puta sporiji.</p>
        <p>Koliko je brojeva za koje jedno poređenje nije dovoljno? U slučajnom nizu je broj na mestu i među prva tri sa verovatnoćom oko 3/i, pa ih u 10.000 brojeva bude u proseku tek tridesetak.</p>`],
      ["Čime označiti prazno mesto", `
        <p>Česta greška je početi sa ${code("i32::MIN")} na sva tri mesta, i na kraju pitati da li je treće još uvek ${code("i32::MIN")}. Za ${code("[1, 2, −2147483648]")} odgovor treba da bude baš taj broj, a program bi zaključio da trećeg nema i vratio 2.</p>
        <p>Ovde su mesta tipa ${code("i64")}, a prazno je ${code("i64::MIN")}. To je bezbedno zato što svaki broj iz ulaza ima 32 bita: najmanji mogući je −2<sup>31</sup>, a prazno je −2<sup>63</sup>. Znak za prazno zato nikad nije jednak podatku, a uvek je manji od njega, pa prazna mesta ne traže posebnu granu.</p>
        <p>Pravilo: vrednost sme da znači „nema“ samo ako je <b>tip ulaza</b> ne može sadržati. Da su u nizu brojevi od 64 bita, ovo ne bi važilo. Tada treba ${code("Option")}, gde je ${code("None")} manje od svakog ${code("Some")}. Taj oblik je izmeren i opisan u poređenju.</p>`],
      ["Zašto jednaki brojevi ne prave štetu", `
        <p>Posle prve provere x je veći od trećeg. Ostaju četiri mogućnosti: veći od prvog, između prvog i drugog, između drugog i trećeg, ili jednak prvom ili drugom. Prve tri imaju svoju granu. Za četvrtu nijedan uslov nije tačan, jer su sva poređenja stroga, pa se ne desi ništa.</p>
        <p>Uslov ${code("x < first")} u drugoj grani zato nije suvišan. Bez njega bi broj jednak prvom upao i na drugo mesto.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog broja su na postolju tri najveća različita od pročitanih, ili svi ako ih je manje od tri. Nov broj ili nije među njima, ili se umetne na svoje mesto, a ispadne najniži. Na kraju to važi za ceo niz.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz, najviše nekoliko poređenja po broju. <b>Memorija, O(1)</b>. Rastući niz je najgori slučaj, jer svaki broj pomeri sva tri mesta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(first, second, third) = (x, first, second)")} prvo izračuna celu desnu stranu, pa tek onda upiše. Bez toga bi morala da se pazi na redosled tri upisa.</li>
        <li>${concept("i64-from", "i64::from")} proširi broj bez gubitka, pre prvog poređenja.</li>
        <li>${code("answer as i32")} vraća broj u uži tip. Ovde ne može ništa da odseče: niz nije prazan, pa je prvo mesto popunjeno, a u sva popunjena mesta su upisani samo brojevi iz ulaza.</li>
        <li>${code("EMPTY")} je ${concept("const", "const")} sa imenom, da se u kodu vidi šta taj broj znači.</li></ul>`],
    ],
  };

  const parseNumber = (t) => {
    const s = t.replace(/−/g, "-").toUpperCase();
    if (s === "MIN") return LOW;
    if (s === "MAX") return HIGH;
    if (!/^-?\d+$/.test(s) || +s < LOW || +s > HIGH) throw new Error(`niz: „${t}“ nije ceo broj od 32 bita.`);
    if (+s !== LOW && +s !== HIGH && Math.abs(+s) > 999999) throw new Error("niz: za prikaz treba najviše šest cifara; najmanji i najveći broj tipa smeju, i pišu se MIN i MAX.");
    return +s || 0;
  };

  LC.start({
    strict: true,
    number: 414, title: "Third Maximum Number", difficulty: "Lako", url: "https://leetcode.com/problems/third-maximum-number/",
    meta: {
      date: "2026-12-30",
      card: "najveci-k",
      summary: "Treći po veličini različit broj u nizu; ako različitih nema tri, najveći.",
      topics: ["Array", "Sorting"],
      techniques: ["Sorting", "Simulation"],
      structures: ["Vec", "BTreeSet"],
      rust: ["const", "dedup", "get", "i32::MIN and i32::MAX", "i64::from", "sort_by"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Ponovljeni i zakasneli", values: { a: "5, 3, 5, 1, 2, 3, 8, 6, 8, 4" } },
        { label: "LeetCode 1", values: { a: "3, 2, 1" } },
        { label: "LeetCode 2: samo dva", values: { a: "1, 2" } },
        { label: "LeetCode 3: ponovljena dvojka", values: { a: "2, 2, 3, 1" } },
        { label: "Zamka: najmanji broj tipa", values: { a: "1, 2, MIN, 2" } },
        { label: "Svi isti", values: { a: "7, 7, 7, 7" } },
      ],
      parse(q) {
        const a = q.a.split(",").map((s) => s.trim()).filter(Boolean).map(parseNumber);
        if (!a.length || a.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        return { a };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), kinds = 1 + Math.floor(rnd() * 9);
        return { a: Array.from({ length: n }, () => (rnd() < 0.08 ? LOW : rnd() < 0.05 ? HIGH : Math.floor(rnd() * kinds) - 3)) };
      },
      /** Nezavisno od scena: broj je u nizu, a većih različitih od njega ima tačno dva, ili nijedan kad ih ukupno nema tri. */
      valid: ({ a }, ans) => a.includes(ans) && new Set(a.filter((x) => x > ans)).size === (new Set(a).size > 2 ? 2 : 0),
    },
    scenes: [task, sorting, orderedSet, variables],
    compare: {
      nLabel: "dužina niza",
      race: [10, 100, 1000, 10000],
      layouts: [["random", "slučajni brojevi"], ["rising", "rastući niz"], ["few", "četiri različite vrednosti"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, a sat se čita oko celog kruga poziva. U vreme ulazi i oslobađanje ulaznog niza, jednako za sva rešenja.",
      verdictTitle: "Izabrano: tri promenljive",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const N = 10000, r = at("random", N), u = at("rising", N), w = at("few", N);
        const names = { sorting: "uređivanje", ordered_set: "uređen skup" }, kinds = { random: "slučajni", rising: "rastući", few: "četiri vrednosti" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] < q.three_variables * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[k])} prema ${t(q.three_variables)}`)));
        return `<p>Jedan prolaz i tri vrednosti u memoriji. Za ${num(N)} slučajnih brojeva mu treba ${t(r.three_variables)}.</p>
        <ul><li><b>Zašto ne uređivanje:</b> za ${num(N)} slučajnih brojeva traje ${t(r.sorting)}, ${x(r.sorting, r.three_variables)} puta duže. Kad ima samo četiri različite vrednosti, tu je uređivanje i malo brže: ${t(w.sorting)} prema ${t(w.three_variables)}.</li>
        <li><b>Zašto ne uređen skup:</b> i on je linearan za k = 3, ali za isti slučajan niz traje ${t(r.ordered_set)}, ${x(r.ordered_set, r.three_variables)} puta duže. Svaki broj prvo uđe u skup, pa se tek onda vidi da mu tu nije mesto.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join("; ")}. Niz sa malo različitih vrednosti je za sortiranje lak, a ovde procesor teško pogađa grane.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Isti postupak sa <code>Option</code>:</b> za ${num(N)} brojeva u rastućem nizu traje ${t(u.option)} prema ${t(u.three_variables)}, a u slučajnom ${t(r.option)} prema ${t(r.three_variables)}. Zašto nema svoju scenu, piše u odeljku „Šta je izostavljeno“.</li></ul>`;
      },
      article: [
        ["Tri rešenja jedno pored drugog", `
          <table><thead><tr><th>rešenje</th><th>ponovljeni</th><th>manje od tri različita</th><th>šta se pamti</th></tr></thead><tbody>
          <tr><td>uređivanje</td><td>${code("dedup")}, posle uređivanja</td><td>${code("get(2)")} vraća ${code("None")}</td><td>ceo niz</td></tr>
          <tr><td>uređen skup</td><td>skup ih sam odbija</td><td>dužina skupa</td><td>tri broja u stablu</td></tr>
          <tr><td>tri promenljive</td><td>stroga poređenja</td><td>treće mesto je ${code("EMPTY")}</td><td>tri vrednosti</td></tr></tbody></table>`],
        ["Isti red rasta, a velika razlika", `
          <p>Skup i tri promenljive su oba O(n) kad je k stalno. Razlika je u tome šta se radi sa brojem koji <b>ne</b> ulazi među prva tri. Promenljive ga odbace jednim poređenjem, a skup ga prvo umetne, pa izbaci. Skup bi se popravio kad bi se broj pre ubacivanja uporedio sa najmanjim u njemu.</p>`],
        ["Kad je k veće", `
          <p>Za k do tri ili četiri su promenljive najjednostavnije. Za veće k je bolje:</p>
          <ul><li>k najvećih <b>sa</b> ponavljanjem: gomila od k članova ili podela niza. Vidi <a href="../leetcode_0215_kth_largest_element_in_an_array/index.html">zadatak 215</a>.</li>
          <li>k najvećih <b>različitih</b>: uređen skup kao ovde, uz odbacivanje pre ubacivanja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Ista tri mesta kao ${code("Option<i32>")}</b>, sa ${code("None")} za prazno. Podjednako je tačno, i radi za svaki tip ulaza, ali svako poređenje gleda i da li vrednost postoji. U rastućem nizu od 100 brojeva naviše je zato sporije; brojke su u zaključku na vrhu. To je ista ideja, pa nema svoju scenu. Kad ulaz već ima najširi tip, uzmi baš taj oblik.</li>
          <li><b>Tri prolaza.</b> Prvo najveći, pa najveći manji od njega, pa opet. Tačno je i O(n), i u testovima služi kao provera, ali se niz čita tri puta.</li>
          <li><b>Skup svih različitih</b> (${code("HashSet")}), pa tri puta najveći. Pamti ceo niz da bi upotrebio tri broja.</li>
          <li><b>Podela oko trećeg mesta</b>, ${code("select_nth_unstable")}. Ne razlikuje ponovljene brojeve, pa bi oni prvo morali da se izbace, a za to treba uređivanje ili skup.</li></ul>`],
      ],
    },
  });
})();
