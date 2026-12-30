// Minimum Number of Arrows to Burst Balloons: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const balloons = (n) => `${n} ${plural(n, "balon", "balona", "balona")}`;
  const arrows = (n) => `${n} ${plural(n, "strela", "strele", "strela")}`;
  const MAX_N = 7, MAX_SPAN = 28;

  // ---------- račun ----------
  const v = (x) => (x < 0 ? `−${-x}` : String(x));
  const span = (m) => `[${v(m.s)}, ${v(m.e)}]`;
  const list = (ms) => ms.map(span).join(", ");
  const on = (m, x) => m.s <= x && x <= m.e;
  const meet = (a, b) => a.s <= b.e && b.s <= a.e;
  const byEnd = (ms) => [...ms].sort((a, b) => a.e - b.e || a.i - b.i);
  const byStart = (ms) => [...ms].sort((a, b) => a.s - b.s || a.i - b.i);
  /** Pravilo iz izabranog rešenja: { shots: mesta strela, by: balon zbog kog je svaka ispaljena }. */
  function shoot(ms) {
    const shots = [], by = [];
    for (const m of byEnd(ms)) if (!shots.length || m.s > shots.at(-1)) { shots.push(m.e); by.push(m); }
    return { shots, by };
  }
  /** Uvek tamo gde se probija najviše preostalih; kod istog broja, najlevlje mesto. */
  function crowded(ms) {
    const shots = []; let left = ms;
    while (left.length) {
      const hits = (x) => left.filter((m) => on(m, x)).length;
      const x = [...new Set(left.map((m) => m.e))].sort((a, b) => a - b).reduce((p, q) => (hits(q) > hits(p) ? q : p));
      shots.push(x); left = left.filter((m) => !on(m, x));
    }
    return shots;
  }
  /** Koliko grupa ispadne kad kraj grupe ostane kraj njenog prvog balona, bez sužavanja. */
  function firstRules(ms) {
    const groups = [];
    for (const m of byStart(ms)) if (groups.length && m.s <= groups.at(-1)[0].e) groups.at(-1).push(m); else groups.push([m]);
    return groups;
  }

  // ---------- crtanje ----------
  const X0 = 104, TOP = 34, LANE = 26;
  const low = (ms) => Math.min(...ms.map((m) => m.s)), high = (ms) => Math.max(...ms.map((m) => m.e));
  const U = (ms) => 620 / (high(ms) - low(ms)), X = (ms, x) => X0 + (x - low(ms)) * U(ms);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  /** Baloni kao trake, svaki u svom redu; `shots` su uspravne strele: broj, ili { x, state }. `extra` je broj redova ispod balona. */
  function board(order, look, shots = [], extra = 0) {
    const base = TOP + (order.length + extra) * LANE, x = (t) => X(order, t);
    return [...order.map((m, row) => mark.cell("m" + m.i, x(m.s), TOP + row * LANE, (m.e - m.s) * U(order), 20, "", { over: true, state: look(m, row) })),
      ...order.map((m, row) => label("n" + m.i, 14, TOP + row * LANE + 15, span(m), { size: 13 })),
      mark.link("axis", X0 - 4, base + 2, X0 + 624, base + 2, {}),
      ...[...new Set(order.flatMap((m) => [m.s, m.e]))].map((t) => mark.text("x" + t, x(t), base + 18, v(t), { anchor: "middle", size: 12, cls: "label" })),
      ...shots.map((s) => (typeof s === "number" ? { x: s } : s)).map((s) => mark.link("s" + s.x, x(s.x), base, x(s.x), TOP - 16, { arrow: true, state: s.state ?? "active" }))];
  }
  const below = (n) => TOP + n * LANE + 28;
  /** Red polja sa imenom levo. */
  const strip = (key, y, name, items, w = 72) => [label(key + "_n", 14, y + 21, name, { size: 13 }), ...items.map((o, i) => mark.cell(key + i, X0 + i * w, y, w - 6, 32, o.t, { size: 16, state: o.state, sub: o.sub }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko razdvojenih balona, toliko strela", height: 300,
    lead: "Svaki balon zauzima deo ose, od početka do kraja. Uspravna strela probija sve balone iznad mesta na kom je ispaljena. Koliko strela je najmanje potrebno da puknu svi?",
    frames({ ms }) {
      const f = [], n = ms.length, { shots, by } = shoot(ms), k = shots.length;
      f.push({ say: `Na slici ${plural(n, "je", "su", "je")} ${balloons(n)}, svaki u svom redu da bi se videli. Visina nije važna: strela ide uspravno i ne staje, pa se bira samo <b>mesto na osi</b>.` });
      const touch = ms.flatMap((a) => ms.filter((b) => a.e === b.s).map((b) => [a, b]))[0];
      if (touch) f.push({ pick: touch, shots: [touch[0].e], note: "dodir je dovoljan", say: `${span(touch[0])} i ${span(touch[1])} dele samo tačku ${v(touch[0].e)}. Krajevi pripadaju balonu, pa strela baš tu probija oba.` });
      const crowd = crowded(ms), hits = ms.filter((m) => on(m, crowd[0]));
      if (crowd.length > k) f.push({ pick: hits, shots: crowd, note: `najgušće prvo: ${arrows(crowd.length)}`, say: `Zamka: gađati prvo tamo gde je <b>najviše</b> balona. Mesto ${v(crowd[0])} probija ${hits.length}, ali preostali su onda razbacani, pa ukupno treba ${arrows(crowd.length)}. Može sa manje.` });
      const groups = firstRules(ms), wrong = groups.find((g) => g.some((a) => g.some((b) => !meet(a, b))));
      if (groups.length < k && wrong) {
        const pair = wrong.flatMap((a) => wrong.filter((b) => a.e < b.s).map((b) => [a, b]))[0];
        f.push({ pick: pair, main: wrong[0], note: `svaki dodiruje ${span(wrong[0])}, a međusobno ne`, say: `Zamka: ${span(wrong[0])} hvata sve iz svoje grupe, pa izgleda da je za nju dovoljna jedna strela. Ali ${span(pair[0])} i ${span(pair[1])} nemaju zajedničku tačku. Važno je šta je zajedničko <b>svima</b>, a ne šta dodiruje prvog.` });
      }
      f.push({ pick: by, low: true, note: `${balloons(k)} bez zajedničke tačke: bar ${arrows(k)}`, say: k === 1 ? `Bar jedna strela uvek treba. Pitanje je da li je dovoljna.` : `${list(by)}: nikoja dva se ne dodiruju. Nijedna strela zato ne može da probije dva od njih, pa treba <b>najmanje ${k}</b>, ma kako se gađalo.` });
      f.push({ pick: by, shots, done: true, answer: k, note: `${arrows(k)}, i manje ne može`, say: `${plural(k, "Strela", "Strele", "Strela")} u ${shots.map(v).join(", ")} ${plural(k, "probija", "probijaju", "probija")} sve balone. Dovoljno je ${k}, a manje od ${k} ne može, pa je odgovor <b>${k}</b>.` });
      return f;
    },
    draw(f, { ms }) {
      const look = (m) => (f.done ? (f.pick.includes(m) ? "found" : "seen") : m === f.main ? "active" : f.pick ? (f.pick.includes(m) ? (f.low ? "found" : "compare") : "dim") : "idle");
      return [...board(ms, look, f.shots ?? []), ...(f.note ? [center("note", below(ms.length) + 26, f.note)] : [])];
    },
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[[10, 16], [2, 8], [1, 6], [7, 12]]  -> 2   na primer u 6 i u 12
[[1, 2], [3, 4], [5, 6], [7, 8]]     -> 4   svaki je za sebe
[[1, 2], [2, 3], [3, 4], [4, 5]]     -> 2   u 2 i u 4, kroz dodire</pre>
        <p>Vraća se samo broj strela. Mesta se ne traže, i obično ih ima više jednako dobrih.</p>`],
      ["Zašto ne može sa manje", `
        <p>Uzmi bilo koju grupu balona od kojih se nikoja dva ne dodiruju. Jedna strela ima jedno mesto, a to mesto ne može da bude u dva takva balona. Svakom zato treba njegova strela. Broj strela je dakle bar koliki i broj balona u <b>najvećoj</b> takvoj grupi.</p>`],
      ["Zašto je toliko i dovoljno", `
        <p>Gledaj balon E sa najranijim krajem. Neka strela mora da ga probije, dakle stoji na kraju E ili levo od njega. Pomeri je nadesno, tačno na kraj E. Nijedan pogođen balon se time ne gubi, jer se nijedan ne završava pre E.</p>
        <p>Izbaci sve što je probijeno. Preostali počinju desno od te strele, pa se nijedan ne dodiruje sa E. Među njima opet uzmi onaj sa najranijim krajem, i tako dalje. Svaka strela je ispaljena zbog jednog balona, a <b>ti baloni se međusobno ne dodiruju</b>.</p>
        <p>Postupak je tako istovremeno našao k strela koje probijaju sve i k razdvojenih balona. Manje od k strela ne može zbog tih balona, a više od k razdvojenih ne može zbog tih strela. Oba broja su zato najbolja, i jednaka su.</p>`],
      ["Blizanac: zadatak 435", `
        <p>${problem("0435", "non_overlapping_intervals", "", "Non-overlapping Intervals")} traži najviše intervala koji mogu zajedno. To je baš grupa razdvojenih iz gornjeg dokaza, i postupak je isti: ${concept("rasporedjivanje-intervala", "Interval scheduling")}.</p>
        <p>Razlika je jedan znak. Tamo dodir ne smeta, pa ${code("[1, 2]")} i ${code("[2, 3]")} mogu zajedno. Ovde ih jedna strela probija, dakle <b>nisu</b> razdvojeni. Uslov za nov izbor je tamo ${code(">=")}, a ovde ${code(">")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Balona je od 1 do 100.000.</li>
        <li>Krajevi su bilo koji brojevi iz ${code("i32")}, od −2.147.483.648 do 2.147.483.647.</li>
        <li>Početak je uvek manji od kraja.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Oduzimanje pri uređivanju.</b> Poređenje oblika ${code("a.kraj - b.kraj")} za ovako velike brojeve prekorači i dobije pogrešan znak. Zadatak ima primer baš za to.</li>
        <li><b>Oznaka „još nijedna strela“.</b> Najmanji ${code("i32")} nije slobodan za to: balon sme da počne baš u njemu, pa bi izgledalo da je već pogođen.</li>
        <li><b>Najgušće mesto prvo</b> zvuči dobro, a početni primer pokazuje da ume da potroši strelu više.</li></ul>`],
    ],
  };

  // ---------- 1. razdvojeni ----------
  const chain = {
    id: "razdvojeni", tab: "1. Najviše razdvojenih", name: "Najviše razdvojenih balona", file: "disjoint_chain", technique: ["Dynamic programming", "Sorting"], title: "Umesto strela broje se baloni koji ne mogu da dele strelu", height: 325,
    time: "O(n²)", space: "O(n)",
    lead: "Najmanje strela je isto što i najviše balona koji se po paru ne dodiruju. Taj broj se računa bez ikakvog pravila izbora: za svaki balon se isprobaju svi koji mogu da stoje pre njega.",
    pro: "Ne gađa se nigde i nema šta da se pogreši u izboru; dobar je uzor za proveru ostalih", con: "Za 100.000 balona je to pet milijardi provera",
    why: [["Prednost", "Nezavisan put do istog broja: proverava i samu tvrdnju o jednakosti."], ["Mana", "Kvadratno, a mesta strela ne daje neposredno."]],
    frames({ ms }) {
      const f = [], S = byEnd(ms), best = [];
      f.push({ best: [], hl: ["spans.sort_unstable_by_key(|span| span.1);"], say: `Baloni su uređeni po kraju. Ko je ceo levo od nekog balona, sigurno je iznad njega na slici, pa se računa odozgo.` });
      S.forEach((m, i) => {
        const fits = S.slice(0, i).map((_, j) => j).filter((j) => S[j].e < m.s), before = Math.max(0, ...fits.map((j) => best[j])), from = fits.find((j) => best[j] === before), touch = S.slice(0, i).find((x) => x.e === m.s);
        best.push(before + 1);
        f.push({ i, fits, from, best: [...best], hl: fits.length ? ["if spans[j].1 < start {", "before = before.max(chain[j]);"] : ["let mut before = 0;"], say: `${span(m)}: ${i === 0 ? "iznad nema nijednog" : fits.length ? `pre ${v(m.s)} se ${plural(fits.length, "završava", "završavaju", "završava")} ${fits.map((j) => `${span(S[j])} (${best[j]})`).join(", ")}, i najbolji broj je ${before}` : `nijedan iznad se ne završava pre ${v(m.s)}`}.${touch ? ` ${span(touch)} se završava baš u ${v(m.s)}: dodiruju se, pa se ne računa.` : ""} Zajedno sa ovim: <b>${before + 1}</b>.` });
      });
      const most = Math.max(...best);
      f.push({ best, done: true, most, answer: most, hl: ["chain.into_iter().max().unwrap_or(0)"], say: `Najviše razdvojenih je ${most}. Svakom treba posebna strela, a dokaz uz zadatak kaže da je toliko i dovoljno. Odgovor je <b>${most}</b>.` });
      return f;
    },
    draw(f, { ms }) {
      const S = byEnd(ms), y = below(ms.length) + 8;
      const look = (m, j) => (f.i == null ? (f.done ? "seen" : "idle") : j === f.i ? "active" : j === f.from ? "found" : f.fits.includes(j) ? "compare" : j < f.i ? "seen" : "dim");
      return [...board(S, look), ...strip("k", y, "chain", S.map((m, j) => ({ t: f.best[j] ?? "", sub: `do ${v(m.e)}`, state: f.done ? (f.best[j] === f.most ? "found" : "seen") : f.i != null && j <= f.i ? look(m, j) : "ghost" })))];
    },
    article: [
      ["Ideja", `<p>Kad je dokazano da su dva broja jednaka, može da se računa onaj koji je lakše napisati bez greške. „Najviše razdvojenih“ je obično ${concept("dinamicko-programiranje", "dinamičko programiranje")}: najduži lanac koji se završava balonom i je za jedan duži od najdužeg lanca pre njega.</p>`],
      ["Zašto je dovoljan poslednji u lancu", `<p>Lanac je uređen sleva nadesno. Ako se novi balon ne dodiruje sa poslednjim, svi raniji se završavaju još levlje, pa se ni sa njima ne dodiruje. Zato se ne proverava ceo lanac, nego samo njegov kraj.</p>`],
      ["Strogo manje", `<p>U zadatku ${problem("0435", "non_overlapping_intervals", "svi_parovi", "435")} je na istom mestu ${code("<=")}, jer tamo dodir ne smeta. Ovde bi ${code("<=")} proglasio dva balona sa zajedničkom tačkom za razdvojene, i broj bi ispao prevelik.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: n(n − 1)/2 provera, za 10.000 balona 50 miliona, a za 100.000 pet milijardi. <b>Memorija, O(n)</b>: parovi i niz ${code("chain")}.</p>`],
      ["Može i brže", `<p>Prethodnik se umesto petljom može naći binarnom pretragom, kao u zadatku ${problem("0435", "non_overlapping_intervals", "binarna", "435")}. To je O(n log n), ali i dalje više posla od jednog poređenja po balonu, koliko traži izabrano rešenje. Ovde je ostavljen najprostiji oblik, jer mu je uloga provera.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Svaki ${code("Vec<i32>")} se prepiše u par ${code("(i32, i32)")}. Parovi stoje jedan do drugog, pa petlja ne skače po memoriji.</li>
        <li>${code("for (i, &(start, _))")} rastavlja par već u zaglavlju. Vidi ${concept("enumerate", "enumerate")}.</li></ul>`],
    ],
  };

  // ---------- 2. ponavljanje ----------
  const scan = {
    id: "ponavljanje", tab: "2. Najraniji kraj, bez uređivanja", name: "Ponovljena potraga za najranijim krajem", file: "repeated_scan", technique: ["Greedy", "Repeated passes"], title: "Nađi najraniji kraj, gađaj, izbaci pogođene", height: 300,
    time: "O(k · n)", space: "O(n)",
    lead: "Pravilo iz dokaza zapisano doslovno. Od preostalih balona se nađe onaj koji se prvi završava, strela ide u njegov kraj, svi pogođeni ispadaju, i sve se ponavlja.",
    pro: "Nema uređivanja: kad je dovoljno nekoliko strela, to je samo nekoliko prolaza", con: "Kad strela treba mnogo, prolaza je isto toliko, pa je kvadratno",
    why: [["Prednost", "Cena zavisi od odgovora: sa malo strela je manja od uređivanja."], ["Mana", "Odgovor se unapred ne zna, a najgori slučaj je n strela."]],
    frames({ ms }) {
      const f = [], gone = new Set(), shots = [];
      f.push({ gone: new Set(), old: [], hl: ["let mut arrows = 0;"], say: `Baloni ostaju u redosledu u kom su dati. Nijedan još nije pogođen.` });
      while (gone.size < ms.length) {
        const left = ms.filter((m) => !gone.has(m)), first = byEnd(left)[0], x = first.e, hit = left.filter((m) => on(m, x));
        f.push({ gone: new Set(gone), old: [...shots], first, hl: ["while let Some(shot) = left.iter().map(|span| span.1).min() {"], say: `${plural(left.length, "Ostao je", "Ostala su", "Ostalo je")} ${balloons(left.length)}. Najranije se završava ${span(first)}, u ${v(x)}. Neka strela mora da ga probije, a desnije od ${v(x)} ne sme.` });
        hit.forEach((m) => gone.add(m)); shots.push(x);
        f.push({ gone: new Set(gone), old: shots.slice(0, -1), hit, shot: x, hl: ["left.retain(|&(start, _)| start > shot);"], say: `Strela u ${v(x)} probija ${hit.length === 1 ? "samo njega" : list(hit)}.${shots.length === 1 ? ` Dovoljno je pogledati početak: niko preostao se ne završava pre ${v(x)}, pa je pogođen svako ko počinje do ${v(x)}.` : ""}` });
      }
      f.push({ gone, old: shots, done: true, answer: shots.length, hl: ["pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {"], say: `Nema više balona. ${plural(shots.length, "Ispaljena je", "Ispaljene su", "Ispaljeno je")} <b>${arrows(shots.length)}</b>, uz isto toliko prolaza kroz preostale balone.` });
      return f;
    },
    draw(f, { ms }) {
      const look = (m) => (f.done ? "found" : m === f.first ? "active" : f.hit?.includes(m) ? "found" : f.gone.has(m) ? "ghost" : "idle");
      return [...board(ms, look, [...f.old.map((x) => ({ x, state: "seen" })), ...(f.shot != null ? [f.shot] : [])]), center("c", below(ms.length) + 26, `strela: ${f.old.length + (f.shot != null ? 1 : 0)}, ostalo balona: ${ms.length - f.gone.size}`, f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Dokaz uz zadatak je već postupak: najraniji kraj, strela, izbaci pogođene, ponovi. Ovde je zapisan bez ijedne prečice.</p>`],
      ["Zašto je tačno", `<p>Balon sa najranijim krajem mora da bude pogođen. Svaka strela koja ga probija sme da se pomeri do njegovog kraja, a da ne izgubi nijedan drugi preostali balon, jer se svi završavaju tu ili kasnije. Zato najbolje rešenje sme da počne baš tom strelom. Ostatak je isti zadatak sa manje balona.</p>`],
      ["Zašto se gleda samo početak", `<p>Balon sadrži strelu ako počinje do nje i završava se od nje nadalje. Drugi uslov ispunjavaju svi preostali, jer je strela baš na najranijem kraju. Ostaje jedno poređenje.</p>`],
      ["Složenost", `<p><b>Vreme, O(k · n)</b>, gde je k broj strela. Kad se skoro svi baloni preklapaju, k je malo i ovo je linearno. Kad su svi razdvojeni, k = n, i to je n²/2 koraka. <b>Memorija, O(n)</b> za parove.</p>`],
      ["Šta se radi uzalud", `<p>Svaki prolaz ispočetka traži najraniji kraj među balonima koje je i prethodni prolaz već gledao. Kad bi se jednom uredili po kraju, sledeći najraniji bi uvek bio prvi nepogođen u nizu. To je izabrano rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("min()")} nad praznim nizom vraća ${code("None")}, pa ${concept("while-let", "while let")} sam stane kad balona nema.</li>
        <li>${concept("retain", "retain")} izbacuje sve pogođene u jednom prolazu i zadržava redosled ostalih.</li></ul>`],
    ],
  };

  // ---------- 3. zajednički deo ----------
  const common = {
    id: "zajednicki_deo", tab: "3. Zajednički deo", name: "Po početku, uz zajednički deo grupe", file: "common_part", technique: ["Greedy", "Sorting"], title: "Grupa traje dok svi imaju nešto zajedničko", height: 325,
    time: "O(n log n)", space: "O(n)",
    lead: "Baloni dolaze redom po početku i skupljaju se u grupu. Pamti se dokle seže deo koji je zajednički svima u grupi. Kad novi balon počne posle njega, grupa dobija strelu i počinje nova.",
    pro: "Odgovara slici u glavi, i ne traži uređivanje kad su podaci već poređani po početku", con: "Kraj grupe se stalno sužava, i baš to se najlakše zaboravi",
    why: [["Prednost", "Uz svaku grupu daje ceo prostor u kom strela sme da stoji, a ne samo jedno mesto."], ["Mana", "Traži sužavanje kraja, dok je kod uređivanja po kraju on odmah konačan."]],
    frames({ ms }) {
      const f = [], S = byStart(ms), shots = []; let until = null, group = [], told = false;
      const snap = (o) => f.push({ shots: [...shots], group: [...group], ...o });
      snap({ hl: ["spans.sort_unstable_by_key(|span| span.0);", "let mut shared_end = None;"], say: `Uređeni su po početku. Grupe još nema, pa nema ni zajedničkog dela.` });
      S.forEach((m, i) => {
        if (until != null && m.s <= until) {
          const was = until; until = Math.min(until, m.e); group.push(m);
          snap({ i, part: [m.s, until], hl: ["Some(until) if start <= until => Some(end.min(until)),"], say: `${span(m)} počinje u ${v(m.s)}, a zajednički deo seže do ${v(was)}${m.s === was ? ", dakle još se dodiruju" : ""}. Ulazi u grupu. ${until < was ? `Završava se ranije, u ${v(m.e)}, pa se zajednički deo <b>skraćuje</b> do ${v(until)}.` : `Završava se ${m.e === was ? "na istom mestu" : `tek u ${v(m.e)}`}, pa kraj ostaje ${v(until)}.`}${told ? "" : ` Leva ivica je ${v(m.s)}: niko u grupi ne počinje kasnije.`}` }); told = true;
        } else {
          const was = until; if (was != null) shots.push(was);
          until = m.e; group = [m];
          snap({ i, part: [m.s, until], hl: ["arrows += 1;", "Some(end)"], say: was == null ? `${span(m)} počinje prvu grupu. Za sada strela sme bilo gde u njemu, do ${v(m.e)}.` : `${span(m)} počinje u ${v(m.s)}, a zajednički deo se završio u ${v(was)}. Prethodna grupa je gotova, i njena strela ide u ${v(was)}. Ovaj balon počinje novu.` });
        }
      });
      shots.push(until);
      snap({ done: true, answer: shots.length, hl: ["pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {"], say: `Balona više nema. Poslednja grupa dobija strelu u ${v(until)}. Grupa je bilo ${shots.length}, pa je i strela <b>${shots.length}</b>. Kod strelu broji čim grupa počne, pa posle petlje nema šta da doda.` });
      return f;
    },
    draw(f, { ms }) {
      const S = byStart(ms), n = S.length, y = TOP + n * LANE;
      const look = (m, j) => (f.done ? "found" : j === f.i ? "active" : f.group.includes(m) ? "compare" : f.i != null && j < f.i ? "seen" : "idle");
      const part = f.part ? [mark.cell("part", X(S, f.part[0]), y, Math.max(4, (f.part[1] - f.part[0]) * U(S)), 20, "", { over: true, state: "found" })] : [];
      return [...board(S, look, f.shots.map((x) => ({ x, state: f.done ? "active" : "seen" })), 1), label("pn", 14, y + 15, "zajedničko", { size: 13 }), ...part, center("c", below(n + 1) + 26, `grupa: ${f.shots.length + (f.part ? 1 : 0)}`, f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Jedna strela probija grupu tačno kad svi iz grupe imaju zajedničku tačku. Presek intervala je opet interval: od <b>najkasnijeg početka</b> do <b>najranijeg kraja</b>. Dok takav deo postoji, strela je jedna.</p>`],
      ["Zašto je dovoljan jedan broj", `<p>Baloni stižu po rastućem početku, pa je najkasniji početak uvek početak poslednjeg. Pamti se samo desna ivica, a novi balon hvata zajednički deo ako počinje do nje.</p>`],
      ["Zašto je tačno", `<p>Kad balon ne uđe u grupu, počinje posle njenog najranijeg kraja. Uzmi iz svake grupe balon koji je taj kraj postavio. Sledeća grupa cela počinje posle njega, pa se ti baloni međusobno ne dodiruju. Ima ih koliko i grupa, i zato manje strela ne može.</p>`],
      ["Zašto se prethodne grupe ne diraju", `<p>Balon koji počinje posle najranijeg kraja neke grupe ne može da je dopuni, a kasniji počinju još desnije. Grupa koja je jednom zatvorena ostaje zatvorena, pa je dovoljan jedan prolaz.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b> za uređivanje i O(n) za prolaz. <b>Memorija, O(n)</b> za parove. Kad su podaci već uređeni po početku, uređivanje samo jednom prođe kroz njih.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno sužavanje.</b> Ako kraj grupe ostane kraj prvog balona, jedan dugačak na početku proguta sve kratke. U početnom primeru bi ispala jedna strela.</li>
        <li><b>${code("max")} umesto ${code("min")}.</b> Sa ${code("max")} se dobija spajanje iz zadatka ${problem("0056", "merge_intervals", "", "Merge Intervals")}: ono pita dokle seže unija, a ovde treba presek.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("match-sa-uslovom", "Uslov u grani")} ${code("Some(until) if start <= until")} spaja dva pitanja: ima li grupe, i hvata li je balon. Sve ostalo ide u ${code("_")}.</li>
        <li>${code("match")} vraća vrednost, pa se ${code("shared_end")} dodeljuje na jednom mestu.</li></ul>`],
    ],
  };

  // ---------- 4. najraniji kraj ----------
  const earliest = {
    id: "najraniji_kraj", tab: "4. Najraniji kraj", name: "Uvek u najraniji kraj", file: "earliest_end", best: true, technique: ["Greedy", "Interval scheduling", "Sorting"], title: "Strela u kraj prvog koji još nije pogođen", height: 300,
    time: "O(n log n)", space: "O(n)",
    lead: "Baloni se urede po kraju. Prvi nepogođen dobija strelu tačno u svoj kraj. Za svaki sledeći se pita samo da li počinje posle poslednje strele.",
    pro: "Jedno uređivanje, jedno poređenje po balonu, i svaka strela je odmah konačna", con: "Kad su podaci već uređeni po početku, ponovo ih uređuje po kraju",
    why: [["Zašto ovo", "Pravilo iz dokaza bez dodatnih koraka: mesto strele se zna čim se balon pročita."], ["Kada ne", "Kad su podaci već poređani po početku, ili kad se unapred zna da je strela malo."]],
    frames({ ms }) {
      const f = [], S = byEnd(ms), shots = [], by = []; let told = false;
      const snap = (o) => f.push({ shots: [...shots], by: [...by], ...o });
      snap({ hl: ["spans.sort_unstable_by_key(|span| span.1);", "let mut shot = None;"], say: `Uređeni su po kraju: na vrhu je onaj koji se prvi završava. Nijedna strela još nije ispaljena.` });
      S.forEach((m, i) => {
        const at = shots.at(-1);
        if (at == null || m.s > at) {
          shots.push(m.e); by.push(m);
          snap({ i, hl: ["if shot < Some(start) {", "shot = Some(end);"], say: at == null ? `${span(m)} ima najraniji kraj. Strela ide tačno u ${v(m.e)}: levije bi pogodila najviše iste balone, a desnije bi njega promašila.` : `${span(m)} počinje u ${v(m.s)}, posle strele u ${v(at)}, pa nije pogođen. Nova strela ide u njegov kraj, ${v(m.e)}.` });
        } else { snap({ i, hl: ["if shot < Some(start) {"], say: `${span(m)} počinje u ${v(m.s)}${m.s === at ? `, baš na mestu strele, pa je pogođen: dodir se računa` : `, a strela je u ${v(at)}. Već je pogođen`}.${told ? "" : ` Kraj ne treba proveravati: u ovom redu niko dole se ne završava pre ${v(at)}.`}` }); told = true; }
      });
      snap({ done: true, answer: shots.length, hl: ["pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {"], say: `${plural(shots.length, "Ispaljena je", "Ispaljene su", "Ispaljeno je")} <b>${arrows(shots.length)}</b>, u ${shots.map(v).join(", ")}. ${shots.length === 1 ? `Balon zbog kog je ispaljena je ${span(by[0])}.` : `Baloni zbog kojih su ispaljene, ${list(by)}, međusobno se ne dodiruju, pa manje nije moguće.`}` });
      return f;
    },
    draw(f, { ms }) {
      const S = byEnd(ms);
      const look = (m, j) => (f.by.includes(m) ? (j === f.i ? "active" : "found") : j === f.i ? "compare" : f.done || (f.i != null && j < f.i) ? "seen" : "idle");
      return [...board(S, look, f.shots.map((x, j) => ({ x, state: f.done || j === f.shots.length - 1 ? "active" : "seen" }))), center("c", below(S.length) + 26, `strela: ${f.shots.length}`, f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Strela mora da probije balon koji se prvi završava, a najkorisnija je kad je što desnije. Najdesnije što sme je njegov kraj. ${concept("pohlepni-izbor", "Pohlepni izbor")} je ovde dokazan, a ne samo razuman.</p>`],
      ["Zašto je tačno", `
        <p><b>Dovoljno je:</b> petlja ne ostavlja nijedan balon koji počinje posle poslednje strele. Onaj koji ne počinje posle nje je pogođen, jer se ne završava pre nje: strela je u kraju nekog ranijeg balona u uređenom nizu.</p>
        <p><b>Manje ne može:</b> svaki balon koji je dobio svoju strelu počinje posle prethodne strele, dakle posle kraja prethodnog takvog balona. Ti baloni su razdvojeni, i svakom treba posebna strela.</p>`],
      ["Isti kraj", `<p>Kad se dva balona završavaju na istom mestu, redosled među njima nije važan: strela u zajednički kraj probija oba. Zato je dovoljno uređivanje samo po kraju.</p>`],
      ["Jedan znak razlike od 435", `<p>U zadatku ${problem("0435", "non_overlapping_intervals", "najraniji_kraj", "435")} se balon zadržava kad je ${code("start >= free_from")}, a ovde nova strela ide kad je ${code("start > shot")}. Broj novih izbora je u oba slučaja veličina najveće grupe; razlikuje se samo da li dodir smeta.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b> za uređivanje i jedno poređenje po balonu. <b>Memorija, O(n)</b>: parovi od po 8 bajtova, za 100.000 balona 800 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("shot")} je ${code("Option<i32>")}. ${code("None")} je u poređenju manje od svakog ${code("Some")}, pa ${code("shot < Some(start)")} važi i pre prve strele, bez posebnog uslova. Sa ${concept("min-max", "i32::MIN")} kao oznakom bi balon koji počinje u najmanjem broju ostao bez strele.</li>
        <li>${concept("sort-unstable-by-key", "sort_unstable_by_key")} poredi ključeve, a ne oduzima ih, pa prekoračenja nema ni za krajnje vrednosti.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 452, title: "Minimum Number of Arrows to Burst Balloons", difficulty: "Srednje", url: "https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/",
    meta: {
      date: "2026-12-30",
      card: "najvece-istovremeno",
      summary: "Najmanji broj uspravnih strela koje probijaju sve balone, zadate početkom i krajem na osi.",
      topics: ["Array", "Greedy", "Intervals"],
      techniques: ["Dynamic programming", "Greedy", "Interval scheduling", "Repeated passes", "Sorting"],
      structures: ["Vec"],
      rust: ["match guards", "retain", "sort_unstable_by_key", "while let"],
    },
    input: {
      fields: [{ id: "m", label: "baloni (početak kraj; …)", size: 52 }],
      presets: [
        { label: "Dve zamke i dodir", values: { m: "1 6; -7 7; -5 -2; 0 5; -2 3; 5 8; -4 1" } },
        { label: "LeetCode 1", values: { m: "10 16; 2 8; 1 6; 7 12" } },
        { label: "LeetCode 2: svaki za sebe", values: { m: "1 2; 3 4; 5 6; 7 8" } },
        { label: "LeetCode 3: lanac dodira", values: { m: "1 2; 2 3; 3 4; 4 5" } },
        { label: "Dugačak preko tri kratka", values: { m: "0 12; 1 3; 5 7; 9 11" } },
        { label: "Jedna strela za sve", values: { m: "0 9; 4 6; 2 5; 5 12; 5 6" } },
      ],
      parse(q) {
        const rows = q.m.replace(/−/g, "-").replace(/\]\s*,?\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((t) => t.trim()).filter(Boolean);
        if (!rows.length || rows.length > MAX_N) throw new Error(`baloni: za prikaz treba od 1 do ${MAX_N}.`);
        const ms = rows.map((t, i) => {
          const p = t.split(/[\s,]+/);
          if (p.length !== 2 || p.some((x) => !/^-?\d{1,2}$/.test(x))) throw new Error(`baloni: „${t}“ treba da bude dva cela broja od −99 do 99, početak i kraj.`);
          const [s, e] = p.map((x) => Number(x) || 0);
          if (s >= e) throw new Error(`baloni: kod „${t}“ početak mora da bude manji od kraja.`);
          return { i, s, e };
        });
        if (high(ms) - low(ms) > MAX_SPAN) throw new Error(`baloni: za prikaz svi moraju da stanu u raspon od ${MAX_SPAN}.`);
        return { ms };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), top = 3 + r(MAX_SPAN - 3), long = 1 + r(top), from = -r(top + 1);
        return { ms: Array.from({ length: 1 + r(MAX_N) }, (_, i) => { const s = r(top); return { i, s: from + s || 0, e: from + Math.min(top, s + 1 + r(long)) || 0 }; }) };
      },
      /** Nezavisno od scena: svaki skup krajeva kao mesta gađanja. */
      valid({ ms }, ans) {
        let least = ms.length;
        for (let set = 1; set < 1 << ms.length; set++) {
          const at = ms.filter((_, i) => (set >> i) & 1).map((m) => m.e);
          if (at.length < least && ms.every((m) => at.some((x) => m.s <= x && x <= m.e))) least = at.length;
        }
        return ans === least;
      },
    },
    scenes: [task, chain, scan, common, earliest],
    compare: {
      nLabel: "broj balona",
      layouts: [["short", "kratki, izmešani"], ["long", "dugi, dovoljno je nekoliko strela"], ["sorted", "kratki, uređeni po početku"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 11 merenja (najviše razdvojenih za n = 10.000 tri), <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge balone, na osi od −2 do 2 milijarde. U vreme ulazi i oslobađanje ulaznog spiska, jednako za sva rešenja. Kvadratna rešenja na 100.000 nisu merena, osim ponovljene potrage kad je strela malo.",
      verdictTitle: "Izabrano: uvek u najraniji kraj",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n);
        const t = (q) => (q < 1e3 ? `${num(Math.round(q))} ns` : q < 1e6 ? `${num(Math.round(q / 100) / 10)} µs` : `${num(Math.round(q / 1e5) / 10)} ms`);
        const N = 100000, s = at("short", N), l = at("long", N), o = at("sorted", N), mid = at("short", 10000);
        const names = { disjoint_chain: "najviše razdvojenih", repeated_scan: "ponovljena potraga", common_part: "zajednički deo" }, kinds = { short: "kratki", long: "dugi", sorted: "uređeni po početku" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).map((r) => [k, r, bench[k].filter((b) => b[r] != null && b[r] < b.earliest_end * 0.9)])).filter(([, , rs]) => rs.length)
          .map(([k, r, rs]) => { const w = rs.reduce((p, q) => (q[r] / q.earliest_end < p[r] / p.earliest_end ? q : p)); return `${names[r]}, ${kinds[k]}, za n = ${rs.map((b) => num(b.n)).join(", ")}${rs.length > 1 ? `, a najviše za ${num(w.n)}` : ""}: ${t(w[r])} prema ${t(w.earliest_end)}`; });
        return `<p>O(n log n) i u najgorem slučaju, i jedno poređenje po balonu posle uređivanja. Za ${num(N)} balona mu treba ${t(s.earliest_end)} kad su kratki, a ${t(l.earliest_end)} kad su dugi.</p>
        <ul><li><b>Zašto ne najviše razdvojenih:</b> za ${num(10000)} kratkih balona ${t(mid.disjoint_chain)} prema ${t(mid.earliest_end)}, a zadatak dozvoljava deset puta više.</li>
        <li><b>Zašto ne ponovljena potraga:</b> cena joj zavisi od broja strela. Za ${num(10000)} kratkih balona ${t(mid.repeated_scan)} prema ${t(mid.earliest_end)}. Kad su dugi pa je strela malo, odnos je obrnut: za ${num(N)} je ${t(l.repeated_scan)} prema ${t(l.earliest_end)}. Najgori slučaj ostaje kvadratan.</li>
        <li><b>Zašto ne zajednički deo:</b> ista složenost i isti broj grupa. Za ${num(N)} kratkih, izmešanih balona ${t(s.common_part)} prema ${t(s.earliest_end)}, a dugih ${t(l.common_part)} prema ${t(l.earliest_end)}. Kad su baloni već uređeni po početku, ${t(o.common_part)} prema ${t(o.earliest_end)}, pa je tada on bolji izbor.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje koristi", `
          <table><thead><tr><th>rešenje</th><th>redosled</th><th>šta pamti</th><th>kad je mesto strele konačno</th></tr></thead><tbody>
          <tr><td>najviše razdvojenih</td><td>po kraju</td><td>broj za svaki balon</td><td>ne računa ga</td></tr>
          <tr><td>ponovljena potraga</td><td>kako su dati</td><td>preostale balone</td><td>posle svakog prolaza</td></tr>
          <tr><td>zajednički deo</td><td>po početku</td><td>kraj zajedničkog dela</td><td>kad se grupa zatvori</td></tr>
          <tr><td>najraniji kraj</td><td>po kraju</td><td>poslednju strelu</td><td>odmah</td></tr></tbody></table>`],
        ["Isti intervali, različita pitanja", `
          <ul><li>${problem("0435", "non_overlapping_intervals", "", "Non-overlapping Intervals")}: najviše onih koji mogu zajedno. Isti prolaz, samo dodir ne smeta.</li>
          <li>${problem("0253", "meeting_rooms_2", "", "Meeting Rooms II")}: najveći broj koji se preklapa na jednom mestu. To je suprotno pitanje: koliko ih najviše <b>jedna</b> strela može da probije.</li>
          <li>${problem("0056", "merge_intervals", "", "Merge Intervals")}: šta je sve pokriveno. Tamo se kraj grupe širi, a ovde sužava.</li></ul>`],
        ["Kada koje rešenje", `
          <ul><li><b>Najmanje obilazaka ili provera koje pokrivaju sve periode:</b> najraniji kraj.</li>
          <li><b>Podaci već stižu po početku, ili se uz strelu traži ceo dozvoljen prostor:</b> zajednički deo.</li>
          <li><b>Skoro svi se preklapaju, a uređivanje je jedini trošak:</b> ponovljena potraga.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Najgušće mesto prvo.</b> Nije tačno; početni primer je protivprimer.</li>
          <li><b>Zdesna nalevo, strela u najkasniji početak.</b> Slika u ogledalu izabranog rešenja.</li>
          <li><b>Tabela krajeva</b> iz zadatka ${problem("0435", "non_overlapping_intervals", "tabela", "435")}. Tamo je raspon 100.000, a ovde ceo ${code("i32")}, pa bi imala preko četiri milijarde mesta.</li>
          <li><b>Najviše razdvojenih sa binarnom pretragom.</b> O(n log n), ali sa pretragom po balonu umesto jednog poređenja.</li></ul>`],
      ],
    },
  });
})();
