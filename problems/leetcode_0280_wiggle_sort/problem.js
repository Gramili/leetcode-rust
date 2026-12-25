// Wiggle Sort: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 10, MAX_V = 20;

  // ---------- račun ----------
  /** Odnos koji zadatak traži između mesta i i i + 1. */
  const sign = (i) => (i % 2 ? "≥" : "≤");
  const holds = (a, b, i) => (i % 2 ? a >= b : a <= b);
  const wiggles = (a) => a.every((v, i) => !i || holds(a[i - 1], v, i - 1));
  /** Niz kao predmeti: `id` ostaje isti kad se broj preseli, pa stub zaista klizi na novo mesto. */
  const items = (a) => a.map((v, id) => ({ v, id }));
  const sorted = (list) => [...list].sort((x, y) => x.v - y.v || x.id - y.id);
  const swap = (list, i, j) => { const out = [...list]; [out[i], out[j]] = [out[j], out[i]]; return out; };
  const values = (list) => list.map((x) => x.v);
  const show = (list) => `[${values(list).join(", ")}]`;

  // ---------- crtanje ----------
  const P = 70, B = 42, BASE = 200, H = 300;
  const X = (i, n) => (W - (n * P - (P - B))) / 2 + i * P;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  /** Stubovi; ispod je mesto, a između mesta traženi odnos: zelen kad važi, crven kad ne važi. */
  function bars(list, look, signs) {
    const n = list.length, m = [];
    list.forEach(({ v, id }, i) => { const h = 28 + v * 6; m.push(mark.cell("b" + id, X(i, n), BASE - h, B, h, v, { size: 17, state: look(i) })); });
    list.forEach((_, i) => m.push(label("i" + i, X(i, n) + B / 2, BASE + 24, i, { anchor: "middle", size: 13 })));
    for (let i = 0; i + 1 < n; i++) m.push(mark.cell("s" + i, X(i, n) + B + 2, BASE + 8, P - B - 4, 24, sign(i), { size: 16, state: signs(i) }));
    return m;
  }
  const drawBars = (f) => {
    const l = f.list, ok = (i) => holds(l[i].v, l[i + 1].v, i), upto = f.upto ?? -1;
    return [label("tl", 24, 26, f.top, { size: 15 }), ...bars(l, f.look ?? (() => "idle"), (i) => (i < upto ? (ok(i) ? "found" : "compare") : "ghost")), ...(f.text ? [center("tx", 272, f.text)] : [])];
  };
  const ends = (list, say, hl) => ({ list, upto: list.length, look: () => "found", top: "gotovo", text: show(list), answer: values(list), say, hl });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gore, dole, gore, dole", height: H,
    lead: "Preuredi niz <b>u mestu</b> tako da važi <code>nums[0] &lt;= nums[1] &gt;= nums[2] &lt;= nums[3]</code>, i tako dalje. Ispravnih odgovora ima više, i svaki se priznaje. <b>Premium zadatak.</b>",
    frames({ a }) {
      const l = items(a), n = l.length, f = [], bad = range(n - 1).filter((i) => !holds(a[i], a[i + 1], i));
      const up = sorted(l), g = greedy(l), mixed = range(n).map((i) => (i % 2 ? up[Math.ceil(n / 2) + (i - 1) / 2] : up[i / 2]));
      f.push({ list: l, top: `brojeva: ${n}`, say: `Dat je niz ${show(l)}. Znaci ispod kažu kakav odnos treba da bude između suseda: ≤, pa ≥, i tako naizmenično.` });
      f.push({ list: l, upto: n, top: `loših odnosa: ${bad.length}`, look: (i) => (i % 2 ? "active" : "seen"), say: `Neparna mesta (istaknuta) su <b>vrhovi</b>, a parna <b>doline</b>. ${n === 1 ? "Jedan broj nema suseda, pa je već u redu." : bad.length ? `Ovde ${bad.length === 1 ? "je pogrešan 1 odnos" : `${plural(bad.length, "je pogrešan", "su pogrešna", "je pogrešno")} ${bad.length} ${plural(bad.length, "odnos", "odnosa", "odnosa")}`}, i ti su crveni.` : "Ovaj niz već ispunjava sve odnose."}` });
      f.push({ list: up, upto: n, top: "uređen niz", look: () => "seen", say: `<b>Zamka:</b> uređen niz nije odgovor. ${n < 3 ? "Za tri ili više brojeva se to vidi odmah." : "Prvi odnos važi, a drugi traži da niz počne da opada."} Uređenost je i <b>više</b> nego što se traži: ovde je važan samo odnos susednih.` });
      if (String(values(mixed)) !== String(values(g)) || n === 1) f.push({ list: mixed, upto: n, top: "jedan ispravan odgovor", look: (i) => (i % 2 ? "active" : "seen"), text: show(mixed), say: "Jedan ispravan odgovor: manja polovina brojeva u dolinama, veća na vrhovima." });
      f.push({ ...ends(g, `${String(values(mixed)) !== String(values(g)) ? "I ovo je ispravno, a drugačije je" : "Ovo je ispravan odgovor"}: <b>${show(g)}</b>. Pošto se prihvata svaki, sme da se bira onaj do kog se najlakše dolazi.`), top: "ispravan odgovor" });
      return f;
    },
    draw: drawBars,
    article: [
      ["Zadatak svojim rečima", `
        <p>Brojevi treba da se „njišu“: svaki na neparnom mestu nije manji od oba suseda. Ništa se ne vraća, nego se menja sam niz. Jednaki susedi su dozvoljeni, i to zadatak bitno olakšava.</p>`],
      ["Odgovor uvek postoji", `
        <p>Zbog znaka jednakosti ne postoji niz koji se ne može preurediti. Čak i ${code("[4, 4, 4]")} je već ispravan. Zadatak 324, Wiggle Sort II, traži <b>strogo</b> manje i strogo veće. Tamo odgovor ne mora da postoji, a postupci sa ove stranice nisu dovoljni.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 50.000 brojeva, svaki od 0 do 10.000.</li>
        <li>Dodatno pitanje: može li u O(n)?</li>
        <li>Na LeetCode-u je zadatak zaključan (premium). Tekst i ograničenja su ovde napisani po sećanju.</li></ul>`],
      ["Kako se proverava odgovor koji nije jedini", `
        <p>Testovi ne porede sa jednim očekivanim nizom. Proveravaju dve stvari: da svi odnosi važe, i da su brojevi ostali isti. Bez druge provere bi i niz popunjen nulama prošao.</p>`],
    ],
  };
  /** Izabrano rešenje, bez kadrova. */
  function greedy(l) { let out = l; for (let i = 1; i < l.length; i++) if (!holds(out[i - 1].v, out[i].v, i - 1)) out = swap(out, i - 1, i); return out; }

  // ---------- 1. uredi pa zameni ----------
  const sorting = {
    id: "sortiranje", tab: "1. Uredi, pa zameni", name: "Uredi, pa zameni susede", file: "sort_and_swap", technique: ["Sorting", "In-place modification"], title: "Uređen niz, pa razmena u parovima", height: H,
    time: "O(n log n)", space: "O(log n)",
    lead: "Niz se uredi rastuće. Prvi broj ostaje, a u svakom sledećem paru se dva broja zamene, pa veći dođe napred i postane vrh.",
    pro: "Tri reda, i lako se vidi zašto je tačno; na već uređenom nizu je brzo", con: "Uređivanje je skupo, a većina tog reda se odmah pokvari",
    why: [["Prednost", "Isti brojevi uvek daju isti odgovor, bez obzira na početni redosled."], ["Mana", "O(n log n) za nešto što se dobija jednim prolazom."]],
    frames({ a }) {
      const l = items(a), n = l.length, up = sorted(l), f = [];
      f.push({ list: l, top: "početni niz", hl: ["pub fn wiggle_sort"], say: `Polazi se od ${show(l)}.` });
      f.push({ list: up, upto: n, top: "uređeno rastuće", look: () => "seen", hl: ["nums.sort_unstable();"], say: `Uređeno: ${show(up)}. Svi odnosi „≤“ važe. Odnosi „≥“ ne važe, osim gde su susedi jednaki.` });
      let now = up;
      for (let i = 1; i + 1 < n; i += 2) {
        const [x, y] = [now[i].v, now[i + 1].v];
        now = swap(now, i, i + 1);
        f.push({ list: now, upto: i + 2, top: `zamena mesta ${i} i ${i + 1}`, look: (k) => (k === i ? "active" : k === i + 1 ? "compare" : k < i ? "seen" : "idle"), hl: ["pair.swap(0, 1);"], say: i === 1 ? `Prvi broj ostaje. Par na mestima 1 i 2 se zameni: ${y} dolazi na vrh, a ${x} u dolinu. Levo od vrha je ${now[0].v}, najmanji od svih, pa i taj odnos važi.` : `${y} dolazi na vrh, a ${x} u dolinu. Prethodna dolina, ${now[i - 1].v}, nije veća od njih, jer je niz bio uređen.` });
      }
      if (n % 2 === 0 && n > 2) f.push({ list: now, upto: n, top: "poslednji broj nema para", look: (k) => (k === n - 1 ? "active" : "seen"), hl: ["for pair in nums[1..].chunks_exact_mut(2) {"], say: `Na mestu ${n - 1} ostaje najveći broj, ${now[n - 1].v}, bez para. To je neparno mesto, vrh, pa je baš tu gde treba.` });
      f.push(ends(now, `Odgovor je <b>${show(now)}</b>. Od pažljivo uređenog niza je ostalo samo to da su susedi u pravom odnosu.`, ["pub fn wiggle_sort"]));
      return f;
    },
    draw: drawBars,
    article: [
      ["Ideja", `
        <p>U uređenom nizu je svaki odnos poznat unapred. Već je „manji ili jednak“ svuda, a zadatak na svakom drugom mestu traži obrnuto. Zamena dva suseda okreće baš jedan odnos, onaj između njih.</p>`],
      ["Zašto zamena ne kvari ostale odnose", `
        <p>Neka su četiri uzastopna broja u uređenom nizu p ≤ q ≤ r ≤ s, i neka se zamene q i r. Dobija se p, r, q, s. Odnos p ≤ r važi, r ≥ q je ono što se htelo. Posle toga se s zameni sa svojim parom t, a t je bar toliko veliko, pa i odnos q ≤ t važi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog uređivanja. Zamene su O(n). <b>Memorija, O(log n)</b> za stack pri uređivanju u mestu.</p>`],
      ["Kad je ovo ipak brže", `
        <p>Biblioteka prepozna već uređen niz posle jednog prolaza. Tada ostaju samo zamene, i u merenju je ovo rešenje brže i od izabranog. Na nizu bez ikakvog reda je mnogostruko sporije. Pokušaji da se izabrano rešenje na uređenom nizu ubrza (dva mesta po krugu, prethodni broj u promenljivoj) nisu dali merljivu korist.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>nums[1..]</code> je ${concept("isecak", "isečak")} bez prvog broja. Prazan je za niz od jednog broja, pa poseban slučaj ne postoji.</li>
        <li><code>chunks_exact_mut(2)</code> daje parove koji smeju da se menjaju, i sam preskoči poslednji broj bez para. Vidi ${concept("chunks-exact", "chunks_exact")}.</li></ul>`],
    ],
  };

  // ---------- 2. medijana ----------
  const median = {
    id: "medijana", tab: "2. Po medijani", name: "Podela po medijani", file: "median_split", technique: ["Quickselect"], title: "Manja polovina u doline, veća na vrhove", height: 390,
    time: "O(n)", space: "O(n)",
    lead: "Za ovo ne treba uređen niz, dovoljno je znati ko je u manjoj polovini. Brojevi se podele po medijani, pa manji idu na parna mesta, a veći na neparna.",
    pro: "O(n), i daje više nego što se traži: nijedna dolina nije veća ni od jednog vrha", con: "Kopija celog niza, i višestruko sporije od jednog prolaza",
    why: [["Prednost", "Od iste podele polazi i teži zadatak, 324, sa strogim odnosima."], ["Mana", "Traži se samo odnos suseda, a ovde se plaća odnos svih dolina prema svim vrhovima."]],
    frames({ a }) {
      const l = items(a), n = l.length, half = Math.ceil(n / 2), order = new Set(sorted(l).slice(0, half).map((x) => x.id)), f = [];
      const parts = [...l.filter((x) => order.has(x.id)), ...l.filter((x) => !order.has(x.id))], small = parts.slice(0, half), large = parts.slice(half), out = Array(n).fill(null);
      f.push({ parts: l, out: [...out], hl: ["let mut parts = nums.clone();"], say: "Pravi se kopija, jer će se brojevi upisivati nazad u isti niz iz kog bi se inače čitali." });
      f.push({ parts, half, out: [...out], hl: ["parts.select_nth_unstable(half - 1);"], say: `Podela po medijani: ${half === 1 ? "na mestu 0 sada je broj koji nije veći" : `na mestima 0–${half - 1} sada su brojevi koji nisu veći`} ni od jednog ostalog. Unutar polovina nema reda, i nije ni potreban. U stvarnom izvršavanju mogu da stoje i drugačije nego na slici.` });
      small.forEach((x, k) => { out[2 * k] = x; f.push({ parts, half, out: [...out], from: k, to: 2 * k, hl: ["for (slot, &x) in nums.iter_mut().step_by(2).zip(small) {"], say: k ? `${x.v} ide na mesto ${2 * k}.` : `Manja polovina ide na parna mesta: ${x.v} na mesto 0.` }); });
      large.forEach((x, k) => { out[2 * k + 1] = x; f.push({ parts, half, out: [...out], from: half + k, to: 2 * k + 1, hl: ["for (slot, &x) in nums.iter_mut().skip(1).step_by(2).zip(large) {"], say: k ? `${x.v} ide na mesto ${2 * k + 1}.` : `Veća polovina ide na neparna: ${x.v} na mesto 1. Levo i desno od njega je neko iz manje polovine, pa je odnos sigurno dobar, ma koji da su.` }); });
      f.push({ parts, half, out: [...out], done: true, answer: values(out), hl: ["pub fn wiggle_sort"], say: `Odgovor je <b>${show(out)}</b>. ${n > 1 ? `Najveća dolina je ${Math.max(...values(small))}, a najniži vrh ${Math.min(...values(large))}.` : "Jedan broj je već na svom mestu."}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, side = (k) => (f.half == null ? "idle" : k < f.half ? "seen" : "compare"), m = [label("pl", 24, 30, f.half == null ? "parts: kopija niza" : `parts: prvih ${f.half} nisu veći od ostalih`, { size: 15 })];
      f.parts.forEach((x, k) => m.push(mark.cell("p" + x.id, X(k, n), 44, B, 38, x.v, { size: 17, state: f.from === k ? "active" : side(k) })));
      const top = 344, ok = (i) => f.out[i] && f.out[i + 1] && holds(f.out[i].v, f.out[i + 1].v, i);
      m.push(label("ol", 24, 122, "nums", { size: 15 }));
      f.out.forEach((x, i) => {
        const h = x ? 28 + x.v * 6 : 28;
        m.push(mark.cell("o" + i, X(i, n), top - h, B, h, x ? x.v : "", { size: 17, state: !x ? "ghost" : f.done ? "found" : f.to === i ? "active" : i % 2 ? "compare" : "seen" }), label("i" + i, X(i, n) + B / 2, top + 24, i, { anchor: "middle", size: 13 }));
        if (i + 1 < n) m.push(mark.cell("s" + i, X(i, n) + B + 2, top + 8, P - B - 4, 24, sign(i), { size: 16, state: ok(i) ? "found" : "ghost" }));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Uređivanje daje ceo redosled, a koristi se samo jedno: da je svaki broj iz prve polovine manji ili jednak svakom iz druge. To isto daje i ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")}, u linearnom vremenu.</p>`],
      ["Zašto je tačno", `
        <p>Svaka dolina dobija broj iz manje polovine, a svaki vrh iz veće. Susedi su uvek iz različitih polovina, pa svaki odnos važi, bez ijednog poređenja pri upisivanju.</p>
        <p>Dolina ima ⌈n/2⌉, a vrhova ⌊n/2⌋, tačno koliko i brojeva u polovinama.</p>`],
      ["Zašto kopija", `
        <p>Polovine stoje jedna iza druge, a treba ih preplesti. Kad bi se upisivalo u isti niz, prvi upis na mesto 1 bi pregazio broj koji još nije prenet. Preplitanje u mestu postoji, ali je dugačko i sporo, a ovde i nepotrebno: sledeće rešenje ne deli niz uopšte.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: podela je linearna i u najgorem slučaju, po dokumentaciji funkcije. <b>Memorija, O(n)</b>: kopija, za 50.000 brojeva 200 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>select_nth_unstable(k)</code> postavi na mesto k broj koji bi tu stajao u uređenom nizu, manje levo od njega, veće desno.</li>
        <li><code>iter_mut().step_by(2)</code> daje svako drugo mesto, a ${concept("zip", "zip")} ga spaja sa jednom polovinom. Vidi ${concept("step-by", "step_by")}.</li></ul>`],
    ],
  };

  // ---------- 3. pohlepno ----------
  const local = {
    id: "pohlepno", tab: "3. Jedan prolaz", name: "Jedan prolaz, par po par", file: "greedy_swap", best: true, technique: ["Greedy", "In-place modification"], title: "Popravi par, i idi dalje", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Sleva nadesno se gleda po jedan susedni par. Ako odnos nije dobar, dva broja se zamene. Zamena nikad ne pokvari ono što je levo već popravljeno.",
    pro: "Jedan prolaz, bez dodatne memorije, i višestruko brže od ostala dva na nizu bez reda", con: "Odgovor zavisi od početnog redosleda; na već uređenom nizu je uređivanje brže",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, i najmanje vreme na slučajnim brojevima."], ["Ključ", "Kad par nije dobar, broj koji dolazi levo je još bolji za levog suseda nego onaj koji je tu bio."]],
    frames({ a }) {
      let now = items(a); const n = now.length, f = []; let told = false, toldOk = false, swaps = 0;
      f.push({ list: now, top: "zamena: 0", hl: ["pub fn wiggle_sort"], say: n === 1 ? "Jedan broj nema suseda, pa petlja ne napravi nijedan krug." : "Sve pre trenutnog mesta će uvek biti u redu. Na početku je to samo prvi broj, i za njega nema šta da se proverava." });
      for (let i = 1; i < n; i++) {
        const [x, y] = [now[i - 1].v, now[i].v], peak = i % 2 === 1, ok = holds(x, y, i - 1), line = peak ? "(a.min(b), a.max(b))" : "(a.max(b), a.min(b))";
        const before = i > 1 ? now[i - 2].v : null;
        if (!ok) { now = swap(now, i - 1, i); swaps++; }
        f.push({ list: now, upto: i, top: `zamena: ${swaps}`, text: ok ? `${x} ${sign(i - 1)} ${y}, važi` : `${x} ${sign(i - 1)} ${y} ne važi: zamena`, look: (k) => (k === i || k === i - 1 ? (ok ? "active" : "compare") : k < i ? "seen" : "idle"), hl: ["let (a, b) = (nums[i - 1], nums[i]);", line],
          say: ok ? `Mesto ${i} je ${peak ? "vrh" : "dolina"}, i ${x} ${sign(i - 1)} ${y} već važi.${toldOk ? "" : " Upis se ipak obavi, sa istim brojevima: tako nema grananja koje bi procesor morao da pogađa."}`
            : `Mesto ${i} treba da bude ${peak ? "vrh" : "dolina"}, a ${x} ${sign(i - 1)} ${y} ne važi, pa se zamene.${before != null && !told ? ` Kvari li to odnos sa mestom ${i - 2}? Ne: tamo je ${before} ${sign(i - 2)} ${x}, a na mesto ${i - 1} je došao ${peak ? "još manji" : "još veći"} ${y}.` : ""}` });
        if (ok) toldOk = true; else if (before != null) told = true;
      }
      f.push(ends(now, `Odgovor je <b>${show(now)}</b>. ${n > 1 ? `${n - 1} ${plural(n - 1, "poređenje", "poređenja", "poređenja")}, ${swaps} ${plural(swaps, "zamena", "zamene", "zamena")}, jedan prolaz.` : ""}`, ["for i in 1..nums.len() {"]));
      return f;
    },
    draw: drawBars,
    article: [
      ["Ideja", `
        <p>Traži se samo odnos <b>susednih</b> brojeva. Zato je dovoljno gledati susedne: ako par nije dobar, zameni ga. Pitanje je samo da li popravka jednog para pokvari prethodni, i tu je cela lepota zadatka. ${concept("pohlepni-izbor", "Pohlepni izbor")} je ispravan jer se nijedna odluka ne mora poništiti.</p>`],
      ["Zašto zamena ne kvari levo", `
        <p>Neka je na mestu i − 1 vrh, i neka je levo od njega sve u redu: x ≤ y. Sada mesto i treba da bude dolina, y ≥ z. Ako to ne važi, onda je z &gt; y. Posle zamene je na vrhu z, a pošto je z &gt; y ≥ x, i levi odnos x ≤ z važi, čak sa većom razlikom.</p>
        <p>Za dolinu je isto, sa obrnutim znacima. Nepravilnost u jednom paru je uvek u smeru koji prethodnom paru <b>odgovara</b>.</p>`],
      ["Zašto ne sme da se preskoči nijedan par", `
        <p>Kad bi se gledali samo parovi (0, 1), (2, 3), (4, 5), odnosi između njih ne bi bili provereni. Za ${code("[1, 2, 3, 4]")} su oba takva para dobra, a niz nije: 2 ≥ 3 ne važi.</p>`],
      ["Bez grananja", `
        <p>Prirodan oblik je „ako ne valja, zameni“. Kod slučajnih brojeva procesor ne može da pogodi ishod tog uslova, a svaki promašaj ga košta. Zato rešenje ne pita ništa: manji i veći od dva broja se uvek izračunaju i upišu na svoja mesta. Uslov <code>i % 2 == 1</code> ostaje, ali se on menja pravilno, pa ga procesor pogađa. Koliko je to vredelo, piše u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n − 1 par. <b>Memorija, O(1).</b> To je i odgovor na dodatno pitanje iz zadatka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Dodela <code>(nums[i - 1], nums[i]) = …</code> menja dva mesta odjednom. Desna strana je izračunata pre prvog upisa.</li>
        <li><code>a</code> i <code>b</code> su kopije, jer je <code>i32</code> Copy, pa se čitanje i upis u isti niz ne sudaraju.</li>
        <li>Za niz dužine 0 ili 1 opseg <code>1..nums.len()</code> je prazan.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 280, title: "Wiggle Sort", difficulty: "Srednje", url: "https://leetcode.com/problems/wiggle-sort/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: raspored u kom se susedi naizmenično penju i spuštaju se u programima ne traži; korisna je samo ideja da se par popravi u prolazu",
      summary: "Preuredi niz u mestu tako da naizmenično raste i opada. Premium zadatak.",
      topics: ["Array", "Sorting"],
      techniques: ["Greedy", "In-place modification", "Quickselect", "Sorting"],
      structures: ["Vec"],
      rust: ["chunks_exact", "split_at", "step_by", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Sedam brojeva", values: { a: "8, 3, 5, 9, 6, 1, 12" } },
        { label: "LeetCode 1", values: { a: "3, 5, 2, 1, 6, 4" } },
        { label: "LeetCode 2", values: { a: "6, 6, 5, 6, 3, 8" } },
        { label: "Uređen: nije odgovor", values: { a: "1, 2, 3, 4, 5, 6, 7, 8" } },
        { label: "Već se njiše", values: { a: "2, 9, 4, 7, 1, 6" } },
        { label: "Svi jednaki", values: { a: "4, 4, 4, 4, 4" } },
      ],
      parse(q) {
        const list = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!list.length || list.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (list.some((s) => !/^\d+$/.test(s) || +s > MAX_V)) throw new Error(`niz: za prikaz celi brojevi od 0 do ${MAX_V}.`);
        return { a: list.map(Number) };
      },
      random(rnd) { const n = 1 + Math.floor(rnd() * MAX_N), top = 1 + Math.floor(rnd() * MAX_V); return { a: Array.from({ length: n }, () => Math.floor(rnd() * (top + 1))) }; },
      /** Bilo koji raspored istih brojeva u kom svi odnosi važe. */
      valid: ({ a }, ans) => wiggles(ans) && String([...ans].sort((x, y) => x - y)) === String([...a].sort((x, y) => x - y)),
    },
    scenes: [task, sorting, median, local],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajni brojevi"], ["sorted", "uređen niz"], ["done", "već se njiše"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi niz, a pravljenje niza se ne meri. Zadatak ide do 50.000 brojeva; 100.000 je tu zbog oblika krive.",
      verdictTitle: "Izabrano: jedan prolaz",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => r1(a / b);
        const t = (v) => (v < 1e3 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1e3)} µs` : `${r1(v / 1e6)} ms`);
        const N = 50000, r = at("random", N), s = at("sorted", N), d = at("done", N), names = { sort_and_swap: "uredi pa zameni", median_split: "po medijani" }, kinds = { random: "slučajni brojevi", sorted: "uređen niz", done: "već se njiše" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((k) => row[k] < row.greedy_swap * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[k])} prema ${t(row.greedy_swap)}`)));
        return `<p>O(n) vremena i O(1) memorije. Za ${num(N)} slučajnih brojeva mu treba ${t(r.greedy_swap)}.</p>
        <ul><li><b>Zašto ne uređivanje:</b> na istim brojevima traje ${t(r.sort_and_swap)}, dakle ${x(r.sort_and_swap, r.greedy_swap)} puta duže.</li>
        <li><b>Zašto ne podela po medijani:</b> ista složenost po vremenu, ali ${x(r.median_split, r.greedy_swap)} puta sporije, uz kopiju celog niza.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Uređen niz biblioteka prepozna u jednom prolazu, pa ostaju samo zamene.` : "ni na jednoj merenoj veličini i rasporedu."}</li>
        <li><b>Isto rešenje sa <code>if</code>:</b> zamena samo kad treba, na slučajnim brojevima traje ${t(r.branchy)}, ${x(r.branchy, r.greedy_swap)} puta duže. Kad se ishod lako pogađa, razlika je mnogo manja: na uređenom nizu ${t(s.branchy)} prema ${t(s.greedy_swap)}, a na nizu koji se već njiše ${t(d.branchy)} prema ${t(d.greedy_swap)}.</li></ul>`;
      },
      article: [
        ["Koliko reda svako rešenje napravi", `
          <table><thead><tr><th>rešenje</th><th>šta na kraju važi</th><th>vreme</th><th>memorija</th></tr></thead><tbody>
          <tr><td>uredi, pa zameni</td><td>skoro ceo redosled</td><td>O(n log n)</td><td>O(log n)</td></tr>
          <tr><td>po medijani</td><td>svaka dolina ≤ svaki vrh</td><td>O(n)</td><td>O(n)</td></tr>
          <tr><td>jedan prolaz</td><td>samo ono što se traži: odnos suseda</td><td>O(n)</td><td>O(1)</td></tr></tbody></table>
          <p>Pravilo vredi i van ovog zadatka: svaki red koji se napravi, a ne traži se, plaćen je uzalud.</p>`],
        ["Kad treba strogo manje i strogo veće", `
          <p>Tada jedan prolaz nije dovoljan. Za ${code("[2, 2, 1, 1]")} on ostavi niz kakav jeste, a strogo ispravno bi bilo 1, 2, 1, 2. Podela po medijani je dobar početak, uz pažnju da brojevi jednaki medijani ne dospeju jedan do drugog. To je zadatak <a href="../leetcode_0324_wiggle_sort_2/index.html">324</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Najveći od tri na svaki vrh</b>: za svako neparno mesto se zameni sa većim od dva suseda. Ista ideja, sa upola manje koraka, ali složenijim. Izmereno je, i na slučajnim brojevima je sporije od izabranog.</li>
          <li><b>Najmanji, pa najveći od preostalih</b>, naizmenično. Tačno je, ali svako biranje prolazi ceo ostatak, pa je O(n²).</li>
          <li><b>Uređivanje, pa upis sa dva kraja</b> u novi niz. Isto što i prvo rešenje, uz dodatnu memoriju.</li></ul>`],
      ],
    },
  });
})();
