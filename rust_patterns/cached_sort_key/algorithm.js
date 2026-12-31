// Cached sort key: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const MAX = 6, X0 = 16, CW = 122, TICK = 24;
  const cut = (name) => { const i = name.search(/\d/); return i < 0 ? [name, 0] : [name.slice(0, i), Number(name.slice(i))]; };
  const key = (name) => { const [w, n] = cut(name); return [w.toLowerCase(), n]; };
  const compareKeys = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]);
  const show = ([w, n]) => `(${w}, ${n})`;
  const sign = (c) => (c < 0 ? "<" : c > 0 ? ">" : "=");
  const answer = (names) => names.join(", ");
  /** Svako ime dobija oznaku mesta, da bi se i dva ista razlikovala dok se pomeraju. */
  const marked = (names) => names.map((t, id) => ({ t, id }));

  /** Umetanje, kakvo sort radi za kratke nizove; broj poređenja proverava test keys_on_the_picture. */
  const insertion = (names) => {
    const now = marked(names), steps = [];
    for (let i = 1; i < now.length; i++) for (let at = i; at > 0; at--) {
      const a = now[at], b = now[at - 1], c = compareKeys(key(a.t), key(b.t));
      steps.push({ rows: [...now], a, b, c });
      if (c >= 0) break;
      [now[at - 1], now[at]] = [a, b];
    }
    return { steps, rows: now };
  };

  // ---------- zajednički crtež ----------
  /** Imena u trenutnom redu; ispod svakog koliko je ključeva do sada napravljeno za njega. */
  const names = (f, title = "imena, u trenutnom redu") => [label("ln", X0, 22, title), ...f.rows.map((r, i) => mark.cell(`n${r.id}`, X0 + i * CW, 32, CW - 8, 38, r.t, {
    size: 14, sub: f.made ? `×${f.made[r.id]}` : undefined, state: f.look?.(r, i) ?? (r.id === f.a?.id ? "active" : r.id === f.b?.id ? "compare" : "idle"),
  }))];
  /** Red kvadratića: svaki je jedan napravljen ključ (ili jedno čitanje imena). */
  const ticks = (count, fresh, title, state = "compare") => [label("lk", X0, 244, title), ...Array.from({ length: count }, (_, i) => mark.cell(`k${i}`, X0 + i * TICK, 254, TICK - 4, 24, "", { state: i >= count - fresh ? "active" : state }))];
  /** Dva ključa i znak između njih. */
  const pair = (f, title) => {
    const m = [label("lp", X0, 118, title)];
    if (!f.a) return [...m, mark.text("p_none", X0, 156, f.idle ?? "još nema poređenja", { size: 14 })];
    m.push(...box("ka", { x: X0, y: 130, w: 250, h: 60 }, show(f.keys[0]), { lines: [f.a.t], size: 16, state: "active" }), mark.cell("ks", 282, 140, 46, 40, sign(f.c), { size: 18, state: "found" }), ...box("kb", { x: 344, y: 130, w: 250, h: 60 }, show(f.keys[1]), { lines: [f.b.t], size: 16, state: "compare" }));
    m.push(mark.text("kv", 610, 165, f.c < 0 ? "menjaju mesta" : "ostaju", { size: 14 }));
    return m;
  };
  const outcome = (c, a, b) => (c < 0 ? `${code(a)} ide ispred ${code(b)}` : c > 0 ? `${code(a)} ostaje iza ${code(b)}` : `ključevi su isti, pa ${code(a)} ostaje iza ${code(b)}`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Redosled koji bi napravio čovek", height: 300,
    lead: "Spisak fajlova treba poređati tako da <code>slika2</code> bude ispred <code>slika10</code>, a velika i mala slova da se ne razlikuju. Tekst sam po sebi se ne poredi tako.",
    article: [
      ["Šta se tačno traži", `
        <p>Ime je reč, i iza nje možda broj. Prvo odlučuje reč, bez razlike između velikih i malih slova, a kad su reči iste, odlučuje broj, kao broj. Imena bez broja idu ispred onih sa brojem. Kad je i to isto, ostaje red u kom su stigla.</p>`],
      ["Zašto treba ključ", `
        <p>Poređenje po znakovima stavlja <code>1</code> ispred <code>2</code>, pa je <code>slika10</code> ispred <code>slika2</code>. Velika slova su u tabeli znakova ispred malih, pa je <code>Slika2</code> ispred <code>logo</code>. Zato se od imena pravi <b>ključ</b>, par <code>(slika, 10)</code>, koji se poredi kako treba.</p>`],
      ["O čemu je stranica", `
        <p>Da bi ključ nastao, treba naći prvu cifru, prepisati reč malim slovima u nov tekst i pročitati broj. To je mnogo više posla nego uporediti dva gotova ključa. Pitanje je koliko puta se taj posao uradi.</p>`],
    ],
    frames({ list }) {
      const rows = marked(list), plain = [...rows].sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)), good = insertion(list).rows, same = answer(plain.map((r) => r.t)) === answer(good.map((r) => r.t));
      const f = [{ rows, note: "red u kom su stigla", say: `Imena: ${code(list.length)}, onako kako ih je dao disk.` }];
      f.push({ rows: plain, note: "običan sort, po znakovima", look: (r, i) => (r.t === good[i].t ? "idle" : "compare"), say: same ? `Običan ${code("sort")} poredi znak po znak. Kod ovih imena je i to dobro, ali samo slučajno.` : `Običan ${code("sort")} poredi znak po znak. Velika slova su ispred malih, a cifra ${code("1")} ispred ${code("2")}, ma koliko broj bio dugačak. Istaknuta imena nisu na svom mestu.` });
      f.push({ rows, note: "ključ: reč malim slovima, pa broj", first: 1, look: (r, i) => (i ? "idle" : "active"), say: `Zato se poredi ključ. Od ${code(list[0])} nastaje ${code(show(key(list[0])))}.` });
      f.push({ rows, note: "ključ: reč malim slovima, pa broj", first: list.length, look: () => "seen", say: `Tako i za ostala. Prave se redom: nađi prvu cifru, prepiši reč, pročitaj broj.` });
      f.push({ rows: good, note: "po ključu", first: list.length, look: () => "found", say: `Po ključu je red onakav kakav se traži.` });
      f.push({ rows: good, note: "po ključu", first: list.length, look: () => "found", ask: true, answer: answer(good.map((r) => r.t)), say: `Sortiranje će neka imena uporediti više puta. Hoće li se i ključ svaki put praviti iznova?` });
      return f;
    },
    draw(f) {
      const m = [...names(f, f.note), label("lk", X0, 118, "ključ")];
      f.rows.forEach((r, i) => m.push(mark.cell(`q${r.id}`, X0 + i * CW, 128, CW - 8, 38, i < (f.first ?? 0) ? show(key(r.t)) : "", { size: 13, state: i < (f.first ?? 0) ? "seen" : "ghost" })));
      if (f.ask) m.push(mark.cell("ask", X0, 214, 380, 44, "koliko puta se pravi jedan ključ?", { size: 15, state: "active" }));
      return m;
    },
  };

  // ---------- 1. sort_by_key ----------
  const everyCompare = {
    id: "svaki-put", tab: "1. sort_by_key", name: "sort_by_key", file: "every_compare", title: "Dva nova ključa za svako poređenje", height: 300,
    time: "O(m · n log n)", space: "O(n)",
    lead: "<code>sort_by_key</code> ključ ne pamti. Kad treba da uporedi dva imena, pozove zatvorenje za jedno i za drugo, pa oba ključa baci.",
    pro: "Najkraće, i najbrže kad je ključ samo čitanje polja", con: "Isti ključ se pravi iznova u svakom poređenju u kom ime učestvuje",
    article: [
      ["Šta se dešava iznutra", `
        <p>U standardnoj biblioteci je to jedan red: <code>stable_sort(self, |a, b| f(a).lt(&amp;f(b)))</code>. Dakle dva poziva za svako poređenje. Poređenja je srazmerno <code>n log n</code>, pa je i ključeva.</p>`],
      ["Koliko je to", `
        <p>Test <code>keys_grow</code> broji na slučajnim imenima: za 10 imena preko 30 ključeva, za 100 preko 900, za 1000 preko 14.000. Svaki od njih je i zahtev za memoriju, zbog <code>to_lowercase</code>.</p>`],
      ["Zašto se ne vidi", `
        <p>Ime metode ne govori da se ključ pravi više puta, a na deset imena u testu sve je trenutno. Sporost se pojavi tek sa pravim spiskom, i tada izgleda kao da je sortiranje sporo, a ne ključ.</p>`],
      ["Kada je ovo prvi izbor", `
        <p>Kad je ključ polje ili računica od nekoliko operacija: <code>sort_by_key(|p| p.price)</code>. Pamćenje bi tu samo dodalo poseban niz. U merenju ispod, raspored „jeftin ključ“, ovo je nekoliko puta brže od pamćenja.</p>`],
      ["Već uređen spisak", `
        <p>Tada je poređenja samo <code>n - 1</code>, pa je ključeva oko dva po imenu. Razlika prema pamćenju je tada mnogo manja (test <code>sorted_input</code>).</p>`],
    ],
    frames({ list }) {
      const { steps, rows } = insertion(list), made = list.map(() => 0), f = [{ rows: marked(list), made: [...made], count: 0, hl: ["names.sort_by_key(|name| key(name));"], say: `Jedan red. Ispod svakog imena piše koliko je puta za njega napravljen ključ.` }];
      steps.forEach((s, i) => {
        made[s.a.id]++; made[s.b.id]++;
        const again = [s.a, s.b].filter((r) => made[r.id] > 1), top = again.sort((x, y) => made[y.id] - made[x.id])[0];
        f.push({ ...s, keys: [key(s.a.t), key(s.b.t)], made: [...made], count: 2 * (i + 1), hl: i ? ["names.sort_by_key(|name| key(name));"] : ["(word.to_lowercase(), number.parse().unwrap_or(0))"],
          say: `${i ? "" : "Prvo poređenje: nastaju dva ključa. "}${outcome(s.c, s.a.t, s.b.t).replace(/^k/, "K")}.${top ? ` Ključ za ${code(top.t)} je napravljen ${code(made[top.id])}. put.` : i ? "" : " Posle poređenja se oba bacaju."}` });
      });
      const most = Math.max(...made), n = 2 * steps.length;
      f.push({ rows, made: [...made], count: n, look: () => "found", done: true, answer: answer(rows.map((r) => r.t)), hl: ["pub fn sort(names: &mut [&str]) {"], say: `Tačno. Imena je ${code(list.length)}, a ključeva je napravljeno ${code(n)}${most > 2 ? `, za jedno ime čak ${code(most)}` : ""}.` });
      return f;
    },
    draw: (f) => [...names(f), ...pair({ ...f, idle: f.done ? "poređeno" : undefined }, "poređenje, sa upravo napravljenim ključevima"), ...ticks(f.count, f.a ? 2 : 0, `napravljeno ključeva: ${f.count}`)],
  };

  // ---------- 2. bez ključa ----------
  const borrowed = {
    id: "bez-kljuca", tab: "2. Bez novog teksta", name: "sort_by nad delovima imena", file: "borrowed", title: "Nema novog teksta, ali se ime čita iznova", height: 300,
    time: "O(m · n log n)", space: "O(n)",
    lead: "Ako je skupo to što ključ traži memoriju, neka je ne traži. Ime se podeli na dva pogleda, a slova se smanjuju jedno po jedno, dok se ne nađe razlika.",
    pro: "Nijedan zahtev za memoriju za ključeve; poređenje staje na prvom različitom slovu", con: "Traženje cifre, čitanje broja i smanjivanje slova se i dalje ponavljaju",
    article: [
      ["Ideja", `
        <p><code>sort_by</code> dobija oba imena i vraća samo <code>Ordering</code>, pa delovi mogu da budu pogledi u ime. Umesto <code>to_lowercase()</code>, koji pravi nov <code>String</code>, slova daje iterator, a <code>Iterator::cmp</code> staje na prvom koje se razlikuje.</p>`],
      ["Zašto ovo ne može kroz sort_by_key", `
        <p>Za <code>Vec&lt;String&gt;</code> ključ ne sme da pokazuje u element: <code>sort_by_key(|s| s.as_str())</code> daje <code>lifetime may not live long enough</code>. Primer je u <code>lib.rs</code>. Zato poređenje bez kopije ide kroz <code>sort_by</code>.</p>`],
      ["Zašto nije pomoglo", `
        <p>Deluje kao očigledna popravka, a u merenju je već od sto imena naviše sporije i od prvog rešenja. Imena koja se često porede počinju istom rečju, pa iterator retko stane rano, a slovo po slovo kroz <code>char::to_lowercase</code> je sporije nego ceo tekst odjednom. Brojke su u „Poređenju“.</p>
        <p>Pouka je da memorija nije bila jedini trošak. Broj ponavljanja je ostao isti.</p>`],
      ["Kada je ovo dobro", `
        <p>Kad razlika obično padne na početku, ili kad se poredi samo nekoliko elemenata. I kad se ključ <i>već</i> nalazi u elementu, samo ga treba uporediti: <code>a.name.cmp(&amp;b.name)</code>.</p>`],
    ],
    frames({ list }) {
      const { steps, rows } = insertion(list), made = list.map(() => 0), f = [{ rows: marked(list), made: [...made], count: 0, hl: ["names.sort_by(|a, b| {"], say: `Ovde se ništa ne pravi, pa se ispod imena broji koliko je puta pročitano iz početka.` }];
      const alike = (a, b) => { const [x, y] = [key(a)[0], key(b)[0]]; let i = 0; while (i < x.length && x[i] === y[i]) i++; return i; };
      steps.forEach((s, i) => {
        made[s.a.id]++; made[s.b.id]++;
        const n = alike(s.a.t, s.b.t), [x, y] = [key(s.a.t), key(s.b.t)], whole = x[0] === y[0];
        f.push({ ...s, keys: [x, y], made: [...made], count: 2 * (i + 1), hl: ["let ((a, i), (b, j)) = (parts(a), parts(b));", "lower(a).cmp(lower(b)).then(i.cmp(&j))"],
          say: whole ? `Reči su iste do kraja, istih slova: ${code(n)}. ${s.c ? `Odluku donosi broj: ${code(x[1])} ${LC.esc(sign(s.c))} ${code(y[1])}.` : `I broj je isti, ${code(x[1])}, pa ${code(s.a.t)} ostaje iza ${code(s.b.t)}.`}` : n ? `Istih slova na početku: ${code(n)}. Tek posle njih se vidi razlika, i ${outcome(s.c, s.a.t, s.b.t)}.` : `Već prvo slovo se razlikuje, ${code(x[0][0])} i ${code(y[0][0])}. ${outcome(s.c, s.a.t, s.b.t)}.` });
      });
      const n = 2 * steps.length;
      f.push({ rows, made: [...made], count: n, look: () => "found", done: true, answer: answer(rows.map((r) => r.t)), hl: ["pub fn sort(names: &mut [&str]) {"], say: `Tačno, i bez ijednog novog teksta. Ali su imena pročitana iz početka ${code(n)} puta, isto onoliko koliko je malopre napravljeno ključeva.` });
      return f;
    },
    draw: (f) => [...names(f), ...pair({ ...f, idle: f.done ? "poređeno" : undefined }, "poređenje, delovi pročitani iz imena"), ...ticks(f.count, f.a ? 2 : 0, `čitanja imena: ${f.count}, novih tekstova: 0`, "seen")],
  };

  // ---------- 3. zapamćen ključ ----------
  const HL = "names.sort_by_cached_key(|name| key(name));";
  const cached = {
    id: "zapamcen", tab: "3. sort_by_cached_key", name: "sort_by_cached_key", file: "cached", title: "Prvo svi ključevi, pa onda ređanje", height: 300, best: true,
    time: "O(m · n + n log n)", space: "O(n)",
    lead: "Isti ključ i isti poziv, samo druga metoda. Ključevi nastanu jednom i stoje u posebnom nizu, svaki uz broj mesta svog imena.",
    pro: "Tačno jedan ključ po elementu, ma koliko bilo poređenja", con: "Poseban niz sa svim ključevima; za jeftin ključ je nekoliko puta sporije",
    article: [
      ["Šta radi iznutra", `
        <ol><li>Napravi <code>Vec</code> parova <code>(ključ, mesto)</code>.</li>
        <li>Poređa te parove. Imena se za to vreme ne diraju.</li>
        <li>Prođe kroz parove i zamenama dovede svako ime na njegovo mesto.</li></ol>
        <p>Isto se nekad pisalo ručno: <code>map</code> u parove, <code>sort</code>, pa <code>map</code> nazad.</p>`],
      ["Zašto čuva zatečeni red", `
        <p>Mesto je drugi član para, pa dva ista ključa odlučuje mesto: ko je bio ranije, ostaje ranije. Zato metoda sme da koristi nestabilno sortiranje parova, a rezultat je ipak stabilan. U unos upiši <code>Plan7, plan7, PLAN7</code>.</p>`],
      ["Cena", `
        <p>Svi ključevi su istovremeno u memoriji. Za milion imena to je milion malih tekstova. Dokumentacija i sama kaže da je za jednostavne ključeve verovatno brži <code>sort_by_key</code>, a merenje ispod to potvrđuje.</p>`],
      ["Kad ključ može da ne uspe", `
        <p>Zatvorenje vraća ključ, a ne <code>Result</code>. Ako se ključ čita iz fajla, pa čitanje može da ne uspe, izračunaj ključeve ručno: <code>collect::&lt;Result&lt;Vec&lt;_&gt;, _&gt;&gt;()?</code> u parove <code>(ključ, element)</code>, pa <code>sort</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Nema nestabilne varijante</b> sa pamćenjem; <code>sort_unstable_by_key</code> ključ pravi za svako poređenje, kao i <code>sort_by_key</code>.</li>
        <li><b>Broj poziva je „najviše jedan“.</b> Za prazan niz i niz od jednog elementa ključ se i ne pravi, pa na sporedne efekte u zatvorenju ne računaj.</li>
        <li><b>Pamti samo tokom jednog poziva.</b> Drugo sortiranje pravi ključeve ispočetka. Kad se ređa često, ključ sačuvaj uz element.</li></ul>`],
    ],
    frames({ list }) {
      const start = marked(list), { steps, rows } = insertion(list), made = list.map(() => 0), f = [{ rows: start, made: [...made], count: 0, keysFor: [], hl: [HL], say: `Ime metode kaže šta radi: ključ se pamti. Ispod imena opet piše koliko je ključeva za njega napravljeno.` }];
      start.forEach((r, i) => { made[r.id] = 1; f.push({ rows: start, made: [...made], count: i + 1, fresh: 1, a: undefined, look: (x) => (x.id === r.id ? "active" : "idle"), pairs: start.slice(0, i + 1), on: [r.id], hl: i ? [HL] : ["(word.to_lowercase(), number.parse().unwrap_or(0))"], say: i ? `Ključ za ${code(r.t)}, i mesto ${code(i)}.` : `Pre ijednog poređenja, ime po ime: ${code(show(key(r.t)))}. Uz ključ se zapisuje i mesto, ${code(0)}.` }); });
      steps.forEach((s, i) => f.push({ rows: start, made: [...made], count: list.length, pairs: s.rows, on: [s.a.id, s.b.id], look: () => "idle", c: s.c, hl: [HL], say: `${i ? "" : "Sada se ređaju parovi, a imena miruju. "}${s.c < 0 ? `${code(show(key(s.a.t)))} ide ispred ${code(show(key(s.b.t)))}` : s.c > 0 ? `${code(show(key(s.a.t)))} ostaje iza ${code(show(key(s.b.t)))}` : `Ključevi su isti, a mesto ${code(s.b.id)} je manje od ${code(s.a.id)}, pa red ostaje`}.${i ? "" : " Oba ključa već postoje."}` }));
      f.push({ rows, made: [...made], count: list.length, pairs: rows, look: () => "found", final: true, answer: answer(rows.map((r) => r.t)), hl: ["pub fn sort(names: &mut [&str]) {"], say: `Imena se premeste na mesta iz parova. Ključeva je napravljeno ${code(list.length)}, a u prvom rešenju ${code(2 * steps.length)}.` });
      return f;
    },
    draw(f) {
      const m = [...names(f, f.final ? "imena, na svojim mestima" : "imena, još nepomerena"), label("lp", X0, 118, "parovi: ključ, i mesto imena")];
      (f.pairs ?? []).forEach((r, i) => m.push(...box(`p${r.id}`, { x: X0 + i * CW, y: 130, w: CW - 8, h: 62 }, show(key(r.t)), { lines: [`mesto ${r.id}`], size: 13, state: f.final ? "found" : f.on?.includes(r.id) ? (f.on[0] === r.id ? "active" : "compare") : "seen" })));
      if (!f.pairs) m.push(mark.text("p_none", X0, 156, "još nijedan", { size: 14 }));
      return [...m, ...ticks(f.count, f.fresh ?? 0, `napravljeno ključeva: ${f.count}`, "found")];
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj imena", layouts: [["imena", "izmešana imena"], ["uredjena", "već uređena imena"], ["jeftin", "jeftin ključ, samo dužina"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Svaki poziv dobija drugi raspored imena. U rasporedu „jeftin ključ“ se ista imena ređaju samo po dužini, istim trima metodama, ali sa ključem <code>name.len()</code>; tu su prva dva oblika praktično isti program, pa je razlika između njih šum.",
    verdictTitle: "Izabrano: sort_by_cached_key",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), us = (x) => num(x < 1e5 ? Math.round(x / 100) / 10 : Math.round(x / 1000));
      const s = at(bench.imena, 1000), l = at(bench.imena, 100000), c = at(bench.jeftin, 1000), o = at(bench.uredjena, 1000);
      const side = (a, b, slow, fast) => (a > b * 1.1 ? `${slow} ${r(a / b)} puta` : b > a * 1.1 ? `${fast} ${r(b / a)} puta` : "otprilike isto");
      return `<p>Ključ je ovde skup, a pravi se samo jednom po imenu. Za 1000 izmešanih imena to je ${us(s.cached)} µs prema ${us(s.every_compare)} µs za <code>sort_by_key</code>, <b>${r(s.every_compare / s.cached)} puta</b> manje, a za 100.000 je odnos ${r(l.every_compare / l.cached)}. Izmena je jedna reč u imenu metode.</p>
        <ul><li><b>Bez novog teksta</b> nije isto što i bez posla: poređenje delova je za 1000 imena prema <code>sort_by_key</code> ${side(s.borrowed, s.every_compare, "sporije", "brže")}, a za 100.000 ${side(l.borrowed, l.every_compare, "sporije", "brže")}.</li>
        <li><b>Gde izabrano gubi:</b> kad je ključ jeftin. Za 1000 imena po dužini pamćenje traje ${us(c.cached)} µs, a <code>sort_by_key</code> ${us(c.every_compare)} µs: ${side(c.cached, c.every_compare, "sporije je", "brže je")}. Poseban niz se pravi i popunjava, a nema šta da uštedi.</li>
        <li><b>Gde dobija manje:</b> na već uređenom spisku. Tada <code>sort_by_key</code> pravi samo oko dva ključa po imenu, pa je odnos ${r(o.every_compare / o.cached)}.</li>
        <li><b>Memorija:</b> svi ključevi postoje istovremeno. Kod <code>sort_by_key</code> su u svakom trenutku živa najviše dva.</li></ul>`;
    },
    article: [
      ["Kako odlučiti", `
        <p>Pogledaj zatvorenje. Ako pravi <code>String</code> ili <code>Vec</code>, prolazi kroz ceo tekst, računa heš ili čita sa diska, pamti. Ako čita polje, množi ili poziva <code>len()</code>, ne pamti. Između toga izmeri, jer granica zavisi i od broja elemenata.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sort_by_key</th><th>delovi imena</th><th>sort_by_cached_key</th></tr></thead><tbody>
        <tr><td>opadajući red</td><td><code>Reverse(key(..))</code></td><td>zameni <code>a</code> i <code>b</code></td><td><code>Reverse(key(..))</code></td></tr>
        <tr><td>ključ se čita sa diska</td><td>čita se iznova u svakom poređenju</td><td>isto</td><td>jedno čitanje po fajlu</td></tr>
        <tr><td>ključ se menja dok se ređa</td><td>red bez smisla ili panika</td><td>isto</td><td>sve po jednom snimku</td></tr>
        <tr><td>isti spisak se ređa svaki čas</td><td>sve iznova</td><td>sve iznova</td><td>iznova za svaki poziv; ključ premesti u strukturu</td></tr>
        <tr><td>treba samo prvo ime</td><td colspan="3"><code>min_by_key</code>, u sva tri: po jedan ključ za svako ime, bez ređanja</td></tr></tbody></table>`],
      ["Iz dokumentacije", `
        <p>Za <code>sort_by_key</code> piše <i>O(m · n · log n)</i>, a za <code>sort_by_cached_key</code> <i>O(m · n + n · log n)</i>, gde je <i>m</i> cena jednog ključa. Razlika je samo u tome da li <i>m</i> množi i logaritam.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Ručno pravljenje parova.</b> Isto što i <code>sort_by_cached_key</code>, uz više koda. Potrebno je kad ključ može da ne uspe, ili kad ključevi trebaju i posle.</li>
        <li><b>Ključ kao polje strukture.</b> Najbolje kad se ređa često, ali se mora osvežiti svaki put kad se ime promeni.</li>
        <li><b>Uporedno ređanje.</b> Paket <code>rayon</code> ima metodu <code>par_sort_by_cached_key</code>. Nije merena ovde.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const GROW = [["10 imena", "10", "više od 30", 40, 60], ["100 imena", "100", "više od 900", 60, 190], ["1000 imena", "1000", "više od 14.000", 90, 420]];
  const grows = {
    label: "Koliko ključeva nastane", height: 260,
    frames: () => [
      { k: 0, say: "Deset imena: zapamćenih ključeva je 10, a bez pamćenja preko 30. Kod ovako malog spiska se još ništa ne primeti." },
      { k: 1, say: "Sto imena. Zapamćenih je deset puta više, tačno 100. Bez pamćenja više od 900, jer sada svako ime ulazi i u više poređenja." },
      { k: 2, say: "Hiljadu imena: 1000 prema više od 14.000. Odnos nije stalan, nego raste zajedno sa spiskom. Zato se na malom primeru ne vidi. Granice proverava test <code>keys_grow</code>." },
    ],
    draw({ k }) {
      const m = [label("h0", 16, 22, "spisak"), label("h1", 136, 22, "ključeva, gore sa pamćenjem, dole bez njega (dužine nisu u razmeri)")];
      GROW.slice(0, k + 1).forEach(([n, a, b, wa, wb], i) => {
        const y = 36 + i * 74;
        m.push(mark.cell(`n${i}`, 16, y, 106, 60, n, { size: 14, state: i === k ? "active" : "seen" }), mark.cell(`a${i}`, 136, y, wa, 28, a, { size: 13, state: "found" }), mark.cell(`b${i}`, 136, y + 32, Math.max(wb, 130), 28, b, { size: 13, state: "compare" }));
      });
      return m;
    },
  };
  const MOVES = [
    { l: ["a", "c", "b"], r: ["a", "c", "b"], lt: "još ništa nije pročitano", rt: "još ništa nije pročitano", say: "Tri fajla se ređaju po veličini, koja se čita sa diska: <code>a</code> ima 5, <code>c</code> 7, a <code>b</code> 3. Ali u <code>b</code> neko upravo upisuje." },
    { l: ["a", "b", "c"], r: ["a", "c", "b"], lt: "b je 3, manje od c", rt: "snimak: a 5, c 7, b 3", say: "Levo <code>sort_by_key</code> poredi <code>b</code> i <code>c</code>: pročita 3, pa <code>b</code> ide napred. Desno se sve tri veličine pročitaju odmah, i više se ne čitaju." },
    { l: ["a", "b", "c"], r: ["b", "a", "c"], lt: "b je sada 9, veće od a", rt: "po snimku: b 3, a 5, c 7", bad: true, say: "Fajl <code>b</code> je u međuvremenu narastao na 9. Levo se pri poređenju sa <code>a</code> čita ponovo, i <code>b</code> ostaje iza njega. Desno se ređa po snimku." },
    { l: ["a", "b", "c"], r: ["b", "a", "c"], lt: "ni po 3, ni po 9", rt: "tačno za trenutak čitanja", bad: true, end: true, say: "Levo je <code>b</code> u sredini, a to ne važi ni za staru ni za novu veličinu: sa 3 bi bio prvi, sa 9 poslednji. Desno je red tačan za trenutak kad je pročitan. Test <code>key_that_changes</code>." },
  ];
  const changing = {
    label: "Ključ koji se promeni usred ređanja", height: 240,
    frames: () => MOVES,
    draw(f) {
      const m = [], col = (id, x, title, list, note, state) => {
        m.push(label(`${id}t`, x, 22, title));
        list.forEach((t, i) => m.push(mark.cell(`${id}${t}`, x + i * 112, 36, 104, 56, t, { size: 20, state: t === "b" ? state : f.end && id === "r" ? "found" : "idle" })));
        m.push(mark.cell(`${id}n`, x, 128, 328, 46, note, { size: 15, state: f.end ? state : "idle" }));
      };
      col("l", 16, "sort_by_key, čita svaki put", f.l, f.lt, f.bad ? "compare" : "active");
      col("r", 408, "sort_by_cached_key, čita jednom", f.r, f.rt, f.end ? "found" : "active");
      m.push(mark.text("sz", 16, 218, `veličina fajla b na disku: ${f.bad ? 9 : 3}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Cached sort key", group: "Iterators", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "sort_by_key pravi po dva ključa za svako poređenje, a sort_by_cached_key po jedan za svaki element. Kad je ključ jeftin, pamćenje gubi.",
    input: {
      fields: [{ id: "names", label: "imena", size: 48 }],
      presets: [
        { label: "Izmešana imena", values: { names: "slika10, Slika2, logo, slika1, Plan3, plan12" } },
        { label: "Već uređena", values: { names: "a1, a2, a3, a4, a5, a6" } },
        { label: "Obrnut red", values: { names: "a6, a5, a4, a3, a2, a1" } },
        { label: "Isti ključ", values: { names: "Plan7, plan7, PLAN7" } },
        { label: "Dva imena", values: { names: "b2, a10" } },
      ],
      parse({ names: text }) {
        const list = text.split(",").map((t) => t.trim()).filter(Boolean), bad = list.find((t) => !/^[A-Za-z]{1,6}\d{0,3}$/.test(t));
        if (bad) throw new Error(`„${bad}“: ime je reč od najviše 6 slova engleske abecede, i iza nje broj do tri cifre.`);
        if (list.length < 2 || list.length > MAX) throw new Error(`Za prikaz: od dva do ${MAX} imena, odvojenih zarezom.`);
        return { list };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n);
        return { list: Array.from({ length: 2 + int(MAX - 1) }, () => ["a", "A", "slika", "Slika", "plan", "racuni"][int(6)] + (int(5) ? int(120) : "")) };
      },
      // Nezavisno: ista imena, svaki sused u redu, a uz isti ključ i zatečeni red.
      valid({ list }, got) {
        const parts = (t) => /^([a-z]+)(\d*)$/.exec(t.toLowerCase()), left = [...list], out = got.split(", ");
        const places = out.map((t) => { const i = left.indexOf(t); if (i >= 0) left[i] = null; return i; });
        return out.length === list.length && !places.includes(-1) && out.every((t, i) => {
          if (!i) return true;
          const [, w0, n0] = parts(out[i - 1]), [, w1, n1] = parts(t);
          return w0 < w1 || (w0 === w1 && (+n0 < +n1 || (+n0 === +n1 && places[i - 1] < places[i])));
        });
      },
    },
    scenes: [task, everyCompare, borrowed, cached],
    compare,
    deep: {
      title: "Cached sort key, dublje",
      figures: { "Struktura": grows, "Rešenje": changing },
      article: [
        ["Problem", `
          <p>Poređenje po izvedenoj vrednosti traži da se ta vrednost negde napravi. Sortiranje svaki element poredi više puta, a zatvorenju za ključ ne kaže da ga je za isti element već pitalo. Trošak se tako krije u pozivu koji izgleda kao da se desi jednom.</p>`],
        ["Rešenje", `
          <p>Ključevi se izračunaju unapred, svaki jednom, i sortiraju se oni. Pored uštede, time ključ postaje <b>snimak</b>: sve odluke se donose po istim vrednostima.</p>
          <p>To se vidi kad ključ ne zavisi samo od elementa, nego od nečega što se menja: veličine fajla, vremena, brojača koji uvećava druga nit. Tada <code>sort_by_key</code> dobija odgovore koji se međusobno ne slažu. Red je tada besmislen, a dokumentacija dozvoljava i paniku, jer poredak nije potpun.</p>`],
        ["Analogija", `
          <p>Red učenika po visini. Može se svako poređenje raditi metrom: izmeri dvoje, uporedi, zaboravi. Ili se svako izmeri jednom i dobije papirić sa brojem, pa se porede papirići. Ako se ređaju samo po tome ko nosi kapu, papirići su suvišan posao.</p>`],
        ["Struktura", `
          <ul><li><b>Element</b>: ono što se ređa. Na svoje mesto stiže tek na kraju.</li>
          <li><b>Funkcija ključa</b>: skupa, i ne zavisi od drugih elemenata.</li>
          <li><b>Niz parova</b>: ključ i mesto elementa, živi samo tokom sortiranja.</li></ul>
          <p>Na slici je zašto se isplati baš kad je spisak dugačak.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Ključ pravi nov tekst: mala slova, bez kvačica, spojeno ime i prezime.</li>
          <li>Ključ se računa iz celog sadržaja, ili se čita iz fajla ili baze.</li>
          <li>Ključ može da se promeni dok sortiranje traje.</li></ul>
          <p>Ne primenjuje se kad je ključ polje, kad je spisak već skoro uređen, ni kad memorije nema za još jedan niz.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi <code>sort_by_key</code> čije zatvorenje pravi <code>String</code> ili zove skupu funkciju.</li>
          <li>Zameni ga sa <code>sort_by_cached_key</code>. Zatvorenje ostaje isto.</li>
          <li>Izmeri na spisku prave veličine, pre i posle.</li>
          <li>Ako se isti spisak ređa više puta, premesti ključ u strukturu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> broj ključeva je broj elemenata, i ne zavisi od rasporeda.</li>
          <li><b>Za:</b> zatečeni red jednakih ostaje, kao i kod <code>sort_by_key</code>.</li>
          <li><b>Za:</b> sve odluke koriste iste vrednosti.</li>
          <li><b>Protiv:</b> poseban niz, i svi ključevi odjednom u memoriji.</li>
          <li><b>Protiv:</b> za ključ koji je običan broj, sporije je.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../multi_key_order/index.html"><b>Multi-key ordering</b></a>: kako se sastavi pravilo sa više ključeva, i kad je bolje bez ključa.</li>
          <li><a href="../buffer_reuse/index.html"><b>Reuse the read buffer</b></a>: druga petlja u kojoj se isti posao ponavlja bez potrebe.</li>
          <li><a href="../total_order/index.html"><b>Total order for floats</b></a>: ključ koji uopšte nema <code>Ord</code>.</li>
          <li><a href="../iterators/index.html"><b>Iterators instead of index loop</b></a>: <code>min_by_key</code> i srodne, kad ređanje ne treba.</li>
          <li><a href="../../algorithms/insertion_sort/index.html"><b>Insertion sort</b></a>: ređanje sa ovih slika, kakvo <code>sort</code> koristi za kratke nizove.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by_cached_key" target="_blank" rel="noopener">slice::sort_by_cached_key</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by_key" target="_blank" rel="noopener">slice::sort_by_key</a>, <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by" target="_blank" rel="noopener">slice::sort_by</a> i <a href="https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.min_by_key" target="_blank" rel="noopener">Iterator::min_by_key</a>.</p>`],
      ],
    },
  });
})();
