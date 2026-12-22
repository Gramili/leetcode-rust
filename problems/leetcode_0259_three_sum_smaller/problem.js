// 3Sum Smaller: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 50, GAP = 12, ROW = 52, MAX_N = 8;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const triples = (n) => `${n} ${plural(n, "trojka", "trojke", "trojki")}`;
  const show = (v) => String(v).replace("-", "−");
  const par = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const plus = (a) => a.map((v, i) => (i ? par(v) : show(v))).join(" + ");
  const total = (a) => a.reduce((s, v) => s + v, 0);
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const sorted = (nums) => nums.map((v, id) => ({ v, id })).sort((a, b) => a.v - b.v || a.id - b.id);
  /** Nezavisno od scena: broj podskupova od tačno tri mesta sa zbirom ispod cilja, preko bitova. */
  const answerOf = ({ nums, target }) => {
    let count = 0;
    for (let bits = 0; bits < 1 << nums.length; bits++) { const t = nums.filter((_, i) => (bits >> i) & 1); if (t.length === 3 && total(t) < target) count++; }
    return count;
  };

  // ---------- zajedničko crtanje ----------
  const cells = (d, state) => d.map((e, i) => mark.cell("a" + e.id, left(i, d.length), ROW, S, S, show(e.v), { sub: String(i), size: 19, state: state(i) }));
  const head = (count, target) => [mark.text("count", 24, 28, `nađeno: ${count}`, { cls: "strong", size: 16 }), mark.text("target", W - 24, 28, `target = ${show(target)}`, { anchor: "end", cls: "strong", size: 16 })];
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const TW = 52, TH = 28, TY = 262;
  /** Tabela za jedan prvi broj: red je drugi, kolona treći. Red i kolona uvek stoje na istom mestu. */
  function table(name, size, [r0, c0], rows, cols, head, cell) {
    const x = (c) => (W - size * TW) / 2 + (c - c0) * TW + 20, y = (r) => TY + (r - r0) * TH;
    const m = [mark.text("tname", W / 2, TY - 34, name, { anchor: "middle", cls: "label", size: 14 })];
    for (const c of cols) m.push(mark.text("tc" + c, x(c) + TW / 2 - 2, TY - 8, show(head(c)), { anchor: "middle", cls: "label", size: 14 }));
    for (const r of rows) {
      m.push(mark.text("tr" + r, x(c0) - 10, y(r) + 18, show(head(r)), { anchor: "end", cls: "label", size: 14 }));
      for (const c of cols) { const v = cell(r, c); if (v) m.push(mark.cell(`t${r}_${c}`, x(c), y(r), TW - 4, TH - 4, v.t, { size: 14, state: v.state })); }
    }
    return m;
  }
  const upTo = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Zbirovi svih parova iza prvog broja; stanje polja određuje scena. */
  const sums = (d, i, state) => (i < d.length - 2 ? table(`zbir sa prvim brojem ${show(d[i].v)}: red je drugi broj, kolona treći`, d.length - 2, [1, 2], upTo(i + 1, d.length - 1), upTo(i + 2, d.length), (k) => d[k].v, (j, k) => (k > j ? { t: show(d[i].v + d[j].v + d[k].v), state: state(j, k) } : null)) : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko trojki je ispod cilja", height: 450,
    lead: "Dat je niz <code>nums</code> i broj <code>target</code>. Prebroj izbore tri različita mesta <code>i &lt; j &lt; k</code> za koje je zbir brojeva <b>strogo manji</b> od cilja.",
    frames(input) {
      const { nums, target } = input, raw = nums.map((v, id) => ({ v, id })), d = sorted(nums), n = nums.length, f = [], ans = answerOf(input), all = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) all.push({ t: [i, j, k], s: nums[i] + nums[j] + nums[k] });
      const vals = (e) => e.t.map((i) => nums[i]);
      f.push({ d: raw, count: 0, say: n < 3 ? `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Za trojku su potrebna tri mesta.` : `Niz ima ${n} brojeva, a cilj je ${show(target)}. Izbora tri mesta ima ${all.length}. Traži se samo <b>koliko</b> ih je ispod cilja, a ne koji su.` });
      if (n < 3) { f.push({ d: raw, count: 0, done: true, text: "odgovor: 0", answer: 0, say: "Nijedna trojka ne postoji, pa je odgovor 0. Zadatak dozvoljava i prazan niz." }); return f; }
      const good = all.find((e) => e.s < target), equal = all.find((e) => e.s === target);
      if (good) {
        f.push({ d: raw, count: 1, hit: good.t, st: "found", text: `${plus(vals(good))} = ${show(good.s)} < ${show(target)}`, say: `Zbir ${show(good.s)} je manji od ${show(target)}, pa se ova trojka broji.` });
        const twin = all.find((e) => e !== good && e.s < target && String(vals(e).sort()) === String(vals(good).sort()));
        if (twin) f.push({ d: raw, count: 2, hit: twin.t, st: "found", text: `${plus(vals(twin))} = ${show(twin.s)}, druga mesta`, say: `Ista tri broja, ali sa drugih mesta: ${twin.t.join(", ")}. I to se broji. U zadatku <a href="../leetcode_0015_three_sum/index.html">3Sum</a> se takvo ponavljanje izbacivalo, a ovde se broje <b>mesta</b>, a ne vrednosti.` });
      }
      if (equal) f.push({ d: raw, count: f.at(-1).count, hit: equal.t, st: "compare", text: `${plus(vals(equal))} = ${show(target)}, nije manje`, say: `Zamka: zbir je tačno ${show(target)}. Traži se strogo manje, pa ova trojka ne ulazi u rezultat.` });
      f.push({ d, count: 0, i: 0, table: "plain", say: "Uređivanje menja mesta, ali ne i broj trojki: svaka tri broja ostaju tri broja. U tabeli su svi zbirovi sa najmanjim brojem na prvom mestu. Udesno i nadole zbirovi nikad ne opadaju." });
      const row = d.filter((_, k) => k >= 2 && d[0].v + d[1].v + d[k].v < target).length, inTable = upTo(1, n - 1).reduce((s, j) => s + upTo(j + 1, n).filter((k) => d[0].v + d[j].v + d[k].v < target).length, 0);
      f.push({ d, count: inTable, i: 0, table: "marked", say: `Obeleženi su zbirovi manji od ${show(target)}. U svakom redu stoje <b>zajedno, sa leve strane</b>, a granica nadole ide samo ulevo. Zato red ne mora da se broji polje po polje: ${row ? `prvi red ima ${row} ${plural(row, "obeleženo polje", "obeležena polja", "obeleženih polja")}, a to se vidi čim se nađe poslednje.` : "dovoljno je znati gde je granica. Ovde je i prvi red bez ijednog obeleženog polja."}` });
      f.push({ d, count: ans, done: true, text: `odgovor: ${ans}`, answer: ans, say: `Kad se isto uradi za svaki prvi broj, ispod cilja ${plural(ans, "je", "su", "je")} ${triples(ans)} od ${all.length}.` });
      return f;
    },
    draw: (f, { target }) => [...head(f.count, target), ...cells(f.d, (i) => (f.hit?.includes(i) ? f.st : f.i === i ? "active" : f.done ? "seen" : "idle")), ...formula(170, f.text),
      ...(f.table ? sums(f.d, f.i, (j, k) => (f.table === "plain" ? "idle" : f.d[f.i].v + f.d[j].v + f.d[k].v < target ? "found" : "dim")) : [])],
    article: [
      ["Zadatak svojim rečima", `
        <p>Na koliko načina mogu da se izaberu tri stavke tako da zajedno koštaju manje od zadatog iznosa? Dve stavke iste cene su i dalje dve stavke.</p>
        <pre>nums = [-2, 0, 1, 3], target = 2   ->  2    (-2 + 0 + 1  i  -2 + 0 + 3)
nums = [],            target = 0   ->  0
nums = [0],           target = 0   ->  0</pre>`],
      ["Ključno zapažanje", `
        <p>Traži se broj, a ne spisak. Trojke zato ne moraju da se posete jedna po jedna. Kad je niz uređen i zbir sa <b>najvećim</b> trećim brojem je dovoljno mali, isto važi i za sve manje. Jedno poređenje tada prebroji celu grupu.</p>
        <p>Koliko to vredi vidi se po tome što odgovor može da bude veći od milijarde. Ko broji uvećavanjem za jedan, ne može da bude brži od samog odgovora.</p>`],
      ["Zašto sme da se sortira", `
        <p>Uslov <code>i &lt; j &lt; k</code> izgleda kao da vezuje rešenje za redosled. Ali on samo kaže da se svaka tri mesta broje jednom. Zbir ne zavisi od redosleda sabiraka, pa svaki izbor tri mesta u polaznom nizu odgovara tačno jednom izboru u uređenom.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz ima od 0 do 3.500 brojeva.</b> Prazan niz i niz od dva broja su dozvoljeni.</li>
        <li><b>Brojevi i cilj su od −100 do 100.</b> Različitih vrednosti je zato najviše 201, ma koliko niz bio dugačak. Na tome stoji poslednje rešenje.</li>
        <li><b>Rezultat je <code>i32</code>.</b> Izbora iz 3.500 brojeva ima 7.139.709.500, što u taj tip ne staje. Podrazumeva se da ulazi sa takvim odgovorom ne dolaze.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Manje ili jednako</b> umesto strogo manje.</li>
        <li><b>Preskakanje jednakih brojeva</b>, prepisano iz zadatka 3Sum. Ovde se time gube trojke.</li>
        <li><b>Dodavanje jedinice</b> umesto cele grupe: pokazivači prođu ispravno, ali većina trojki ostane neprebrojana.</li>
        <li><b><code>nums.len() - 2</code></b> kao kraj petlje. Za prazan niz se od nule oduzima dva, a <code>usize</code> nema negativnih brojeva.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Saberi svaku trojku", height: 190,
    time: "O(n³)", space: "O(1)",
    lead: "Tri petlje prolaze kroz sve izbore tri mesta. Svaki zbir ispod cilja uveća brojač za jedan.",
    pro: "Bez sortiranja, i za desetak brojeva najbrže od svih", con: "Za 3.500 brojeva je to preko sedam milijardi zbirova",
    why: [["Prednost", "Piše tačno ono što zadatak traži, pa služi za proveru ostalih."], ["Mana", "Svaku trojku posećuje posebno, i kad se unapred zna da je cela grupa ispod cilja."]],
    frames({ nums, target }) {
      const d = nums.map((v, id) => ({ v, id })), n = nums.length, f = [], first = tick();
      let count = 0, tries = 0;
      f.push({ d, count, hl: ["let mut count = 0;"], say: "Brojač kreće od nule. Niz ostaje kakav jeste." });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        const t = [nums[i], nums[j], nums[k]], s = total(t), ok = s < target;
        tries++; if (ok) count++;
        f.push({ d, count, hit: [i, j, k], st: ok ? "found" : "compare", text: `${plus(t)} = ${show(s)}`, hl: [ok ? "count += 1;" : "if nums[i] + nums[j] + nums[k] < target {"],
          say: ok ? (first("ok") ? `Mesta ${i}, ${j} i ${k}: zbir ${show(s)} je manji od ${show(target)}. Brojač je sada ${count}.` : `Zbir ${show(s)}, brojač ${count}.`) : s === target ? (first("eq") ? `Zbir je tačno ${show(target)}. Nije manji, pa se ne broji.` : `Opet tačno ${show(target)}; ne broji se.`) : `Zbir ${show(s)} je ${first("big") ? "veći od cilja, i brojač ostaje isti" : "prevelik"}.` });
      }
      f.push({ d, count, done: true, answer: count, text: `odgovor: ${count}`, hl: ["pub fn three_sum_smaller"], say: tries ? `Sabrano je svih ${tries} ${plural(tries, "izbor", "izbora", "izbora")}, a ispod cilja ${plural(count, "je", "su", "je")} ${count}.` : "Nema tri mesta, pa unutrašnja petlja nije ušla ni jednom. Odgovor je 0, bez posebnog uslova." });
      return f;
    },
    draw: (f, { target }) => [...head(f.count, target), ...cells(f.d, (i) => (f.hit?.includes(i) ? f.st : f.done ? "seen" : "idle")), ...formula(170, f.text)],
    article: [
      ["Ideja", `
        <p>Svaka petlja kreće od mesta iza prethodne, pa je uvek <code>i &lt; j &lt; k</code>. Tako se svaki izbor tri mesta sabere tačno jednom. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Zašto je tačno", `
        <p>Nema šta da se dokazuje: proverava se svaki izbor, uslovom prepisanim iz zadatka. Zato ovo rešenje u testovima služi kao merilo za ostala.</p>`],
      ["Kratki nizovi", `
        <p>Za nula, jedan ili dva broja unutrašnja petlja nema nijedan krug. Rezultat je 0 bez ijedne provere dužine, jer se <code>i + 1..nums.len()</code> ponaša kao prazan opseg i kad je početak iza kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³).</b> Izbora ima n · (n − 1) · (n − 2) / 6. Za 100 brojeva je to 161.700, a za 1.000 već 166 miliona. <b>Memorija, O(1).</b></p>`],
      ["Šta se radi uzalud", `
        <p>Ako su prva dva broja mala, možda je svaki treći dobar. Ovo rešenje ih ipak sabira jedan po jedan. Sledeća tri rešenja redom uklanjaju to ponavljanje: prvo treću petlju, pa traženje granice ispočetka, pa ponovljen rad za jednake brojeve.</p>`],
    ],
  };

  // ---------- 2. binarna pretraga ----------
  const binary = {
    id: "binarna_pretraga", tab: "2. Binarna pretraga", name: "Binarna pretraga trećeg", file: "binary_search", technique: ["Sorting", "Binary search"], title: "Za svaki par nađi granicu", height: 240,
    time: "O(n² log n)", space: "O(1)",
    lead: "Kad su dva broja izabrana, treći mora da bude manji od <code>target − a − b</code>. U uređenom nizu su svi takvi na početku ostatka, pa je dovoljno naći gde prestaju.",
    pro: "Treća petlja je zamenjena jednom pretragom", con: "Svaki par traži granicu ispočetka, iako se ona jedva pomeri",
    why: [["Prednost", "Grupa trećih brojeva se prebroji odjednom."], ["Mana", "Do granice se dolazi polovljenjem, a prethodni par ju je već skoro pokazao."]],
    frames({ nums, target }) {
      const raw = nums.map((v, id) => ({ v, id })), d = sorted(nums), v = d.map((e) => e.v), n = v.length, f = [], first = tick();
      let count = 0, pairs = 0;
      f.push({ d: raw, count, hl: ["let mut count = 0;"], say: "Polovljenje radi samo nad uređenim nizom." });
      if (n) f.push({ d, count, sorted: true, text: "uređen niz", hl: ["nums.sort_unstable();"], say: "Niz je uređen. Broj trojki se time ne menja." });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n - 1; j++) {
        const limit = target - v[i] - v[j], at = v.slice(j + 1).filter((x) => x < limit).length;
        count += at; pairs++;
        const rest = n - 1 - j;
        f.push({ d, count, i, j, at, text: `treći < ${show(target)} − ${par(v[i])} − ${par(v[j])} = ${show(limit)}: ${at}`, hl: [first("hl") ? "let limit = target - nums[i] - nums[j];" : "count += rest.partition_point(|&x| x < limit) as i32;"],
          say: first("one") ? `Prvi par je ${show(v[i])} i ${show(v[j])}. Treći broj mora da bude manji od ${show(limit)}. Gleda se samo desno od drugog, a tamo takvih ima ${at}. ${code("partition_point")} vraća baš taj broj.` : at === rest ? `Par ${show(v[i])} i ${show(v[j])}: granica je ${show(limit)}, i odgovara ceo ostatak, ${at}.` : at === 0 ? `Par ${show(v[i])} i ${show(v[j])}: treći bi morao da bude manji od ${show(limit)}, a u ostatku nema nijednog.${v[j + 1] === limit && first("eq") ? ` Broj ${show(limit)} daje zbir tačno ${show(target)}, pa ne odgovara.` : ""}` : `Par ${show(v[i])} i ${show(v[j])}: manjih od ${show(limit)} ima ${at}, a posle njih granica.` });
      }
      f.push({ d, count, done: true, answer: count, text: `odgovor: ${count}`, hl: ["pub fn three_sum_smaller"], say: pairs ? `${plural(pairs, "Pregledan je", "Pregledana su", "Pregledano je")} ${pairs} ${plural(pairs, "par", "para", "parova")} iza kojih ima bar jedan broj. Ukupno ispod cilja: ${count}.` : "Nema para iza kog postoji treći broj, pa je odgovor 0." });
      return f;
    },
    draw(f, { target }) {
      const n = f.d.length, m = [...head(f.count, target), ...cells(f.d, (k) => (f.i == null ? (f.done || f.sorted ? "seen" : "idle") : k === f.i || k === f.j ? "active" : k < f.j ? "dim" : k <= f.j + f.at ? "found" : "compare"))];
      if (f.i != null) m.push(mark.pointer("i", mid(f.i, n), 130, "i", { state: "active" }), mark.pointer("j", mid(f.j, n), 130, "j", { state: "active" }));
      return [...m, ...formula(215, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Iz <code>a + b + c &lt; target</code> sledi <code>c &lt; target − a − b</code>. Desna strana je za izabrani par poznat broj. U uređenom ostatku niza su svi manji od njega jedan do drugog, na početku, pa je njihov broj isto što i mesto granice. Nju nalazi ${concept("binarna-pretraga", "binarna pretraga")}.</p>`],
      ["Zašto je tačno", `
        <p>Par <code>i &lt; j</code> se bira jednom, a treći broj samo iza <code>j</code>. Svaki izbor tri mesta se tako prebroji tačno jednom, kod svoja dva leva mesta.</p>`],
      ["Strogo manje i jednaki brojevi", `
        <p>Uslov u pretrazi je <code>x &lt; limit</code>, pa granica pada <b>ispred</b> prvog broja koji je jednak. Zbir jednak cilju zato ne ulazi. Kad bi se tražilo „manje ili jednako“, menjao bi se samo taj znak. ${code("binary_search")} tu nije zgodan: među više jednakih vrati bilo koji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² log n).</b> Za 3.500 brojeva ima oko šest miliona parova, a svaka pretraga ima najviše dvanaest koraka. <b>Memorija, O(1)</b>, jer se uređuje u mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "partition_point")} vraća koliko elemenata sa početka ispunjava uslov, dakle odmah ono što se sabira.</li>
        <li><code>&amp;nums[j + 1..]</code> je za poslednje <code>j</code> prazan isečak, a ne greška. Pretraga nad njim vraća 0.</li></ul>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "3. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", technique: ["Sorting", "Two pointers"], title: "Jedno poređenje prebroji ceo red", height: 450,
    time: "O(n²)", space: "O(1)",
    lead: "Prvi broj bira petlja. Drugi i treći traže dva pokazivača sa krajeva ostatka. Kad je zbir dovoljno mali, ne dodaje se 1 nego <code>r − l</code>: toliko trećih brojeva odgovara levom.",
    pro: "Svako poređenje reši ceo red ili celu kolonu tabele; bez dodatne memorije", con: "Za svaki od jednakih brojeva ponavlja isti posao",
    why: [["Prednost", "Granica se ne traži ispočetka, nego se samo pomera ulevo."], ["Ključ", "Zbir sa najvećim trećim brojem odgovara, pa odgovaraju i svi manji."]],
    frames({ nums, target }) {
      const raw = nums.map((v, id) => ({ v, id })), d = sorted(nums), v = d.map((e) => e.v), n = v.length, f = [], first = tick();
      let count = 0, steps = 0;
      f.push({ d: raw, count, hl: ["let mut count = 0;"], say: "Da bi zbir govorio na koju stranu treba ići, niz mora da bude uređen." });
      for (let i = 0; i < n - 2; i++) {
        let l = i + 1, r = n - 1;
        const got = {};
        f.push({ d, count, i, l, r, got: {}, text: `${show(v[i])} + L + R`, hl: i ? ["let (mut l, mut r) = (i + 1, nums.len() - 1);"] : ["nums.sort_unstable();", "let (mut l, mut r) = (i + 1, nums.len() - 1);"], say: i ? `Prvi broj je ${v[i] === v[i - 1] ? `opet ${show(v[i])}, sa drugog mesta. To su nove trojke, pa se ne preskače` : show(v[i])}. Pokazivači kreću sa krajeva ostatka.` : `Niz je uređen, i prvi broj je ${show(v[i])}. L kreće od najmanjeg preostalog, a R od najvećeg. U tabeli je to gornji desni ugao: najveći zbir u svom redu.` });
        while (l < r) {
          const s = v[i] + v[l] + v[r]; steps++;
          if (s < target) {
            count += r - l; got[l] = r;
            f.push({ d, count, i, l, r, ok: true, got: { ...got }, text: `${plus([v[i], v[l], v[r]])} = ${show(s)} < ${show(target)}:  + ${r - l}`, hl: ["count += (r - l) as i32;"], say: first("ok") ? `Zbir ${show(s)} je dovoljno mali. A ${show(v[r])} je najveći preostali treći broj, pa ${r - l === 1 ? "je to jedini mogući treći za ovaj L" : `odgovara i svaki između`}. Odjednom se dodaje r − l = ${r} − ${l} = ${r - l}, ceo red. Broj ${show(v[l])} je time gotov, i L ide udesno.` : `Zbir ${show(s)} odgovara, pa se dodaje ${r - l}. L ide udesno.` });
            l++;
          } else {
            f.push({ d, count, i, l, r, bad: true, got: { ...got }, text: `${plus([v[i], v[l], v[r]])} = ${show(s)}, nije manje od ${show(target)}`, hl: ["r -= 1;"], say: `${s === target && first("eq") ? `Zbir je tačno ${show(target)}, a to se ne broji. ` : `Zbir ${show(s)} je previše. `}${first("bad") ? `Broj ${show(v[l])} je najmanji preostali drugi, pa sa ${show(v[r])} nijedan drugi ne odgovara. Otpada cela kolona, i R ide ulevo.` : "R ide ulevo."}` });
            r--;
          }
        }
      }
      f.push({ d, count, done: true, answer: count, text: `odgovor: ${count}`, hl: ["pub fn three_sum_smaller"], say: n < 3 ? "Za svaki prvi broj uslov <code>l &lt; r</code> odmah ne važi. Odgovor je 0, bez posebne provere dužine." : `Nađeno: ${count}, posle ${steps} ${plural(steps, "poređenja", "poređenja", "poređenja")}. Izbora tri mesta ima ${(n * (n - 1) * (n - 2)) / 6}.` });
      return f;
    },
    draw(f, { target }) {
      const n = f.d.length, m = [...head(f.count, target), ...cells(f.d, (k) => (f.i == null ? (f.done ? "seen" : "idle") : k === f.i ? "active" : k === f.l ? "active" : k === f.r ? (f.ok ? "found" : f.bad ? "compare" : "active") : k < f.l || k > f.r ? "dim" : f.ok ? "found" : "idle"))];
      if (f.i == null) return [...m, ...formula(170, f.text)];
      m.push(mark.pointer("i", mid(f.i, n), 130, "i", { state: "active" }), mark.pointer("l", mid(f.l, n), 130, "L", { state: "active" }), mark.pointer("r", mid(f.r, n), 130, "R", { state: "active" }));
      const look = (j, k) => (f.got[j] != null ? (k <= f.got[j] ? "found" : "dim") : j === f.l && k === f.r ? (f.bad ? "compare" : "active") : k > f.r ? "dim" : "idle");
      return [...m, ...formula(206, f.text), ...sums(f.d, f.i, look)];
    },
    article: [
      ["Ideja", `
        <p>Kostur je isti kao u zadacima <a href="../leetcode_0015_three_sum/index.html#dva_pokazivaca">3Sum</a> i <a href="../leetcode_0016_three_sum_closest/index.html#dva_pokazivaca">3Sum Closest</a>. Nov je samo jedan red: <code>count += r − l</code>. Tamo je zbir na koji pokazivači pokazuju bio jedan kandidat, a ovde je predstavnik cele grupe.</p>`],
      ["Zašto se dodaje baš r − l", `
        <p>Levi broj je na mestu <code>l</code>, a treći sme da bude na bilo kom mestu od <code>l + 1</code> do <code>r</code>. Takvih mesta je r − l. Najveći zbir među njima je onaj na <code>r</code>. Ako je i on ispod cilja, svi su.</p>
        <p>Posle toga je levi broj potpuno rešen: mesta desno od <code>r</code> su već odbačena, a sva levo od njega su prebrojana.</p>`],
      ["Zašto odbačena kolona ništa ne gubi", `
        <p>Kad je zbir prevelik, on je najmanji mogući zbir sa brojem na mestu <code>r</code>, jer je <code>l</code> najmanji preostali. Sa bilo kojim većim levim brojem bi bio još veći ili isti. Nijedan preostali par sa <code>r</code> ne odgovara, pa taj broj sme da otpadne.</p>`],
      ["Kretanje po tabeli", `
        <p>Pokazivači kreću iz gornjeg desnog ugla tabele zbirova. Svaki korak reši ceo red ili celu kolonu, pa koraka ima najviše koliko redova i kolona zajedno. To je ista zamisao kao ${concept("stepenicasta-pretraga", "stepenasta pretraga")} u tabeli uređenoj u oba pravca.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za svaki prvi broj pokazivači zajedno naprave n − i − 2 koraka, ukupno oko n² / 2. Za 3.500 brojeva je to oko šest miliona. <b>Memorija, O(1).</b></p>
        <p>Broj koraka ne zavisi od odgovora: i kad trojki ima milijardu, prebroje se u grupama.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>nums.len() - 1</code> stoji <b>u petlji</b>, a ona se za prazan niz ne izvrši nijednom. Zato oduzimanje ne može da ode ispod nule.</li>
        <li><code>(r - l) as i32</code>: razlika mesta je <code>usize</code> i manja je od 3.500, pa pretvaranje ništa ne odseca.</li>
        <li>Brojač samo raste. Ako konačan odgovor staje u <code>i32</code>, staje i svaki međurezultat.</li></ul>`],
    ],
  };

  // ---------- 4. grupe jednakih ----------
  const groupsOf = (nums) => { const out = []; for (const { v } of sorted(nums)) (out.at(-1)?.v === v ? out.at(-1).c++ : out.push({ v, c: 1 })); return out; };
  /** Na koliko načina se biraju tri broja iz grupa i ≤ l ≤ r. */
  const ways = (g, i, l, r) => { const a = g[i].c, b = g[l].c, c = g[r].c; return i === l && l === r ? (a * (a - 1) * (a - 2)) / 6 : i === l ? ((a * (a - 1)) / 2) * c : l === r ? (a * b * (b - 1)) / 2 : a * b * c; };
  const grouped = {
    id: "grupe", tab: "4. Grupe jednakih", name: "Dva pokazivača nad grupama", file: "grouped_values", best: true, technique: ["Sorting", "Two pointers", "Counting"], title: "Jednaki brojevi idu zajedno", height: 510,
    time: "O(n log n + k²)", space: "O(k)",
    lead: "Vrednosti su samo od −100 do 100, pa ih različitih ima najviše 201. Pokazivači se kreću po različitim vrednostima, a broj izbora iz grupa se izračuna množenjem.",
    pro: "Posle sortiranja posao više ne zavisi od dužine niza, nego od broja različitih vrednosti", con: "Tri slučaja umesto jednog, i pomoćni nizovi koji se kod kratkih ulaza ne isplate",
    why: [["Zašto je izabrano", "Najbolja složenost, i u merenju je za duge nizove daleko ispred ostalih."], ["Ključ", "Hiljadu jednakih brojeva je jedna grupa i jedno množenje, a ne hiljadu prolaza."]],
    frames({ nums, target }) {
      const d = sorted(nums), g = groupsOf(nums), k = g.length, f = [], first = tick();
      const before = [0]; g.forEach((x) => before.push(before.at(-1) + x.c));
      let count = 0, steps = 0;
      f.push({ d: nums.map((v, id) => ({ v, id })), count, hl: ["pub fn three_sum_smaller"], say: "Kad je niz dugačak, a vrednosti malo, mnogo brojeva je jednako. Dva pokazivača bi za svaki od njih ponovila isti posao." });
      if (nums.length) {
        f.push({ d, count, sorted: true, text: "uređen niz", hl: ["nums.sort_unstable();"], say: "Posle uređivanja jednaki brojevi stoje jedan do drugog." });
        f.push({ g, count, text: `before = [${before.join(", ")}]`, hl: ["values.push(group[0]);"], say: `Različitih vrednosti je ${k}. Ispod svake piše koliko puta se javlja. Niz ${code("before")} kaže koliko brojeva stoji pre svake grupe, pa se broj članova bilo kog raspona grupa dobija jednim oduzimanjem.` });
      }
      for (let i = 0; i < k; i++) {
        let l = i, end = k; const got = {}, a = g[i].c;
        while (l < end) {
          const r = end - 1, s = g[i].v + g[l].v + g[r].v; steps++;
          const base = { g, i, l, r }, t = plus([g[i].v, g[l].v, g[r].v]);
          if (s >= target) {
            f.push({ ...base, count, bad: true, got: { ...got }, text: `${t} = ${show(s)}, nije manje od ${show(target)}`, hl: ["if values[i] + values[l] + values[end - 1] >= target {"], say: first("bad") ? `Zbir ${show(s)} nije manji od ${show(target)}. Sa najvećom preostalom vrednošću ${show(g[r].v)} ne odgovara nijedna grupa od L nadalje, pa otpada cela kolona.` : `Zbir ${show(s)}: kolona ${show(g[r].v)} otpada.` });
            end--; continue;
          }
          const more = before[end] - before[l + 1], b = g[l].c; let add, say, hl, text;
          if (l === i) {
            const two = (a * (a - 1)) / 2 * more, three = (a * (a - 1) * (a - 2)) / 6; add = two + three;
            hl = ["count += a * (a - 1) / 2 * more;", "count += a * (a - 1) * (a - 2) / 6;"]; text = `C(${a}, 2) · ${more} + C(${a}, 3) = ${two} + ${three} = ${add}`;
            say = a === 1 ? (first("alone") ? `Prvi i drugi broj bi bili iz iste grupe, ${show(g[i].v)}, a ona ima samo jednog člana. Formule daju 0 same, bez posebne provere.` : `Grupa ${show(g[i].v)} ima jednog člana, pa ne daje dva: dodaje se 0.`) : first("same") ? `Prvi i drugi iz iste grupe: ${show(g[i].v)} se javlja ${a} puta, pa se dva mesta biraju na ${(a * (a - 1)) / 2} ${plural((a * (a - 1)) / 2, "način", "načina", "načina")}. Većih brojeva do R ima ${more}. ${a === 2 ? "Tri iz ove grupe ne mogu, jer ima samo dva člana." : `Sva tri iz grupe: ${three}.`} Dodaje se ${add}.` : `Dva iz grupe ${show(g[i].v)} i jedan od ${more} većih, ili sva tri iz nje: ${add}.`;
          } else {
            const twoB = (b * (b - 1)) / 2; add = a * (b * more + twoB);
            hl = ["count += a * (b * more + b * (b - 1) / 2);"]; text = `${a} · (${b} · ${more} + ${twoB}) = ${add}`;
            say = first("diff") ? `Zbir ${show(s)} odgovara. Prvi broj je iz grupe ${show(g[i].v)}, na ${a} ${plural(a, "način", "načina", "načina")}. Drugi je iz grupe ${show(g[l].v)}: ${more ? `uz jedan od ${more} većih je to ${b} · ${more}` : "većih do R nema, pa taj deo daje 0"}, a oba iz te grupe daju još ${twoB}. Ukupno ${add}.` : `Zbir ${show(s)} odgovara: ceo red odjednom, + ${add}.`;
          }
          count += add; got[l] = r;
          f.push({ ...base, count, ok: true, got: { ...got }, text, hl, say });
          l++;
        }
      }
      f.push({ ...(nums.length ? { g } : { d }), count, done: true, answer: count, text: `odgovor: ${count}`, hl: ["count as i32"], say: k ? `Odgovor je ${count}, posle ${steps} ${plural(steps, "poređenja", "poređenja", "poređenja")}. Da se svaka vrednost javlja hiljadu puta, poređenja bi bilo isto toliko, a samo bi proizvodi bili veći.` : "Prazan niz nema nijednu grupu, i odgovor je 0." });
      return f;
    },
    draw(f, { target }) {
      if (!f.g) return [...head(f.count, target), ...cells(f.d, () => (f.sorted ? "seen" : "idle")), ...formula(170, f.text)];
      const g = f.g, n = g.length, m = [...head(f.count, target), ...g.map((x, k) => mark.cell("g" + k, left(k, n), ROW, S, S, show(x.v), { sub: `× ${x.c}`, size: 19, state: f.i == null ? (f.done ? "seen" : "idle") : k === f.i || k === f.l ? "active" : k > f.r || k < f.l ? "dim" : f.ok ? "found" : k === f.r ? "compare" : "idle" }))];
      if (f.i == null) return [...m, ...formula(170, f.text)];
      const tips = {}; for (const [name, at] of [["i", f.i], ["L", f.l], ["R", f.r]]) (tips[at] ??= []).push(name);
      m.push(...Object.entries(tips).map(([at, names]) => mark.pointer("p" + names[0], mid(+at, n), 130, names.join(" "), { state: "active" })));
      const look = (l, r) => (f.got[l] != null ? (r <= f.got[l] ? "found" : "dim") : l === f.l && r === f.r ? "compare" : r > f.r ? "dim" : "idle");
      return [...m, ...formula(206, f.text), ...table(`broj izbora sa prvim iz grupe ${show(g[f.i].v)}: red je grupa drugog, kolona trećeg`, n, [0, 0], upTo(f.i, n), upTo(f.i, n), (k) => g[k].v, (l, r) => (r >= l ? { t: String(ways(g, f.i, l, r)), state: look(l, r) } : null))];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje jednim poređenjem prebroji sve treće brojeve za jedan levi. Ovo ide korak dalje: ako se levi broj javlja <code>b</code> puta, a prvi <code>a</code> puta, svi oni imaju isti odgovor. Zato se računa jednom, pa pomnoži.</p>
        <p>Uređen niz se svede na različite vrednosti i broj njihovih pojavljivanja. To je ${concept("prebrojavanje", "prebrojavanje")}, a nad dobijenim spiskom rade ista dva pokazivača.</p>`],
      ["Tri slučaja", `
        <p>Neka su grupe prvog, drugog i trećeg broja <code>i ≤ l ≤ r</code>. Kad je izbor iz iste grupe, mesta se ne smeju ponoviti:</p>
        <ul><li><b>prvi i drugi iz iste grupe:</b> a · (a − 1) / 2 načina za njih, puta broj većih;</li>
        <li><b>sva tri iz iste grupe:</b> a · (a − 1) · (a − 2) / 6;</li>
        <li><b>prvi sam, a drugi iz veće grupe:</b> a puta (b puta broj većih, ili dva iz iste grupe, b · (b − 1) / 2).</li></ul>
        <p>To su ${concept("binomni-koeficijenti", "binomni koeficijenti")} C(a, 2) i C(a, 3). Za grupu od jednog člana daju nulu, pa provera nije potrebna.</p>`],
      ["Zašto l kreće od i", `
        <p>Drugi broj sme da ima istu vrednost kao prvi, samo sa drugog mesta. Kad bi <code>l</code> krenuo od <code>i + 1</code>, izgubile bi se sve trojke sa dva ili tri jednaka najmanja broja. Iz istog razloga uslov petlje dozvoljava da <code>l</code> bude poslednja preostala grupa: dva broja mogu da budu iz nje.</p>`],
      ["Zašto se računa u i64", `
        <p>Odgovor staje u <code>i32</code>, ali proizvod pre deljenja možda ne. Za 2.345 jednakih brojeva ima 2.146.453.540 trojki i to još staje, a proizvod koji se deli sa 6 je šest puta veći. Zato su brojevi članova <code>i64</code>, a u <code>i32</code> se vraća tek gotov zbir.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n + k²)</b>, gde je k broj različitih vrednosti. Sortiranje zavisi od n, a pokazivači samo od k. Ovde je k najviše 201, pa posle sortiranja ostaje oko 20.000 koraka, umesto šest miliona za 3.500 brojeva.</p>
        <p>Kad su sve vrednosti različite, k = n i dobija se isti red veličine kao kod prethodnog rešenja. <b>Memorija, O(k)</b>: dva kratka niza.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chunk-by", "chunk_by")} deli uređen niz na isečke jednakih brojeva. Vrednost grupe je njen prvi član, a broj pojavljivanja njena dužina.</li>
        <li><code>end</code> je mesto <b>iza</b> poslednje grupe, a ne sama ta grupa. Kad otpadne i grupa 0, <code>end</code> je 0. Sa <code>r</code> bi se tu od nule oduzimala jedinica.</li>
        <li><code>before</code> su ${concept("prefiksni-zbirovi", "prefiksni zbirovi")} broja članova, sa nulom na početku.</li>
        <li>${concept("with-capacity", "with_capacity")} odmah uzme dovoljno mesta. Bez toga nizovi rastu udvostručavanjem, i kod kratkih ulaza se to vidi.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 259, title: "3Sum Smaller", difficulty: "Srednje", url: "https://leetcode.com/problems/3sum-smaller/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: broj trojki ispod praga se u programima ne traži; pravilo „prebroj grupu odjednom“ je na stranici pojma Two pointers",
      summary: "Prebroj trojke mesta čiji je zbir strogo manji od cilja.",
      topics: ["Array"],
      techniques: ["Binary search", "Brute force", "Counting", "Sorting", "Two pointers"],
      structures: ["Vec"],
      rust: ["chunk_by", "partition_point", "Slice", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }, { id: "target", label: "target", size: 6 }],
      presets: [
        { label: "Jednaki brojevi, i zbir jednak cilju", values: { nums: "2, -1, 3, -1, 0, 2", target: "3" } },
        { label: "LeetCode 1", values: { nums: "-2, 0, 1, 3", target: "2" } },
        { label: "LeetCode 2: prazan niz", values: { nums: "", target: "0" } },
        { label: "Svi jednaki, zbir jednak cilju", values: { nums: "1, 1, 1, 1, 1", target: "3" } },
        { label: "Svaka trojka odgovara", values: { nums: "4, 1, 4, 1, 4, 1, 4", target: "50" } },
        { label: "Sve vrednosti različite", values: { nums: "8, -7, 3, 12, -2, 5", target: "10" } },
      ],
      parse(q) {
        const int = (name, t) => { if (!/^-?\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj.`); return Number(t) || 0; };
        const nums = q.nums.replace(/−/g, "-").split(/[\s,;[\]]+/).filter(Boolean).map((t) => int("nums", t)), target = int("target", q.target.replace(/−/g, "-").trim());
        if (nums.length > MAX_N) throw new Error(`nums: za prikaz najviše ${MAX_N} brojeva.`);
        if (nums.some((x) => Math.abs(x) > 100)) throw new Error("nums: brojevi su od −100 do 100.");
        if (Math.abs(target) > 100) throw new Error("target: od −100 do 100.");
        return { nums, target };
      },
      random(rnd) {
        const n = Math.floor(rnd() * (MAX_N + 1)), top = [1, 4, 20, 100][Math.floor(rnd() * 4)], pick = () => Math.floor(rnd() * (2 * top + 1)) - top;
        return { nums: Array.from({ length: n }, pick), target: pick() };
      },
      valid: (input, ans) => ans === answerOf(input),
    },
    scenes: [task, brute, binary, pointers, grouped],
    compare: {
      nLabel: "broj brojeva",
      layouts: [["random", "nasumične vrednosti"], ["distinct", "sve vrednosti različite"]],
      race: [10, 100],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Vrednosti su od −100 do 100, a cilj je −100, jer sa ciljem oko nule odgovor za 3.500 brojeva ne bi stao u <code>i32</code>. Kad su sve vrednosti različite, niz ima najviše 201 broj. Oslobađanje memorije se ne meri. Gruba sila za 3.500 brojeva nije merena.",
      verdictTitle: "Izabrano: dva pokazivača nad grupama",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const big = at("random", 3500), k = at("random", 1000), d = at("distinct", 201);
        const names = { brute_force: "gruba sila", binary_search: "binarna pretraga", two_pointers: "dva pokazivača" }, kinds = { random: "nasumične", distinct: "različite" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => { const [name, v] = Object.keys(names).filter((s) => r[s] != null).map((s) => [names[s], r[s]]).sort((a, b) => a[1] - b[1])[0]; return v < r.grouped_values * 0.97 ? [`${kinds[l]}, n = ${num(r.n)}: ${name} ${t(v)} prema ${t(r.grouped_values)}`] : []; }));
        return `<p>Za 3.500 brojeva, najviše što zadatak dozvoljava, traje ${t(big.grouped_values)}. Obična dva pokazivača na istom ulazu traju ${t(big.two_pointers)}, dakle ${x(big.two_pointers, big.grouped_values)} puta duže.</p>
        <ul><li><b>Zašto ne gruba sila:</b> već za 1.000 brojeva je ${x(k.brute_force, k.grouped_values)} puta sporija, i raste sa trećim stepenom.</li>
        <li><b>Zašto ne binarna pretraga:</b> za 3.500 brojeva ${t(big.binary_search)}. Od dva pokazivača je sporija ${x(big.binary_search, big.two_pointers)} puta, jer granicu za svaki par traži ispočetka.</li>
        <li><b>Zašto ne obična dva pokazivača:</b> posao im raste sa kvadratom dužine, a grupama samo dok ima novih vrednosti. Kad su sve vrednosti različite, grupisanje nema šta da spoji; za 201 broj je tada ${t(d.grouped_values)} prema ${t(d.two_pointers)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `na kratkim nizovima, jer se dva pomoćna niza ne isplate. ${loses.join("; ")}.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Šta jedno poređenje reši", `
          <table><thead><tr><th>rešenje</th><th>jedan korak reši</th><th>koraka za 3.500 brojeva, oko</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>jednu trojku</td><td>7.100.000.000</td></tr>
          <tr><td>binarna pretraga</td><td>polovinu mogućih mesta granice</td><td>do 73.000.000</td></tr>
          <tr><td>dva pokazivača</td><td>sve treće brojeve za jedan drugi</td><td>6.100.000</td></tr>
          <tr><td>grupe jednakih</td><td>isto to, za sve jednake odjednom</td><td>20.000, i sortiranje</td></tr></tbody></table>
          <p>Svaki red radi isto što i prethodni, samo za veću grupu odjednom.</p>`],
        ["Kad se vrednosti ne ponavljaju", `
          <p>Izabrano rešenje živi od toga što su vrednosti iz malog opsega. Da zadatak dozvoljava brojeve do milijarde, k bi obično bilo jednako n, i grupisanje bi donelo samo dodatni kod. Tada bi razumno rešenje bila obična dva pokazivača. Ona su i ono što se na razgovoru za posao najčešće očekuje.</p>
          <p>Složenost pri tom ni u jednom slučaju nije gora: k je najviše n.</p>`],
        ["Tri slična zadatka", `
          <ul><li><a href="../leetcode_0015_three_sum/index.html">3Sum</a>: sve trojke sa zbirom nula. Traži se spisak, pa se ponavljanja preskaču.</li>
          <li><a href="../leetcode_0016_three_sum_closest/index.html">3Sum Closest</a>: najbliži zbir. Pamti se najbolji, a ponavljanja ne smetaju.</li>
          <li>3Sum Smaller: broj trojki. Ponavljanja se <b>broje</b>, pa se ne smeju preskočiti, ali smeju da se pomnože.</li></ul>
          <p>Petlja sa pokazivačima je u sva tri ista. Razlikuje se samo šta se radi kad zbir odgovara.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rani prekid.</b> Kad je i zbir tri najmanja preostala broja prevelik, dalje nema trojki. To je dodatak koji ubrzava neke ulaze, a ne nov pristup, i mogao bi da se doda svim rešenjima osim gruboj sili.</li>
          <li><b>Tabela po zbiru.</b> Za svaki mogući zbir od −300 do 300 se čuva broj načina da se dobije od jednog, dva ili tri broja, i dopunjava broj po broj. Vreme je O(n · D), gde je D broj mogućih zbirova dva broja, 401. Tako računa uzor u testovima, ali za duge nizove radi više koraka od izabranog.</li>
          <li><b>Jedan prolaz umesto sortiranja.</b> Pošto su vrednosti od −100 do 100, mogu da se prebroje u tabelu od 201 mesta. Time otpada član n log n, ali rešenje tada radi samo za taj opseg. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
