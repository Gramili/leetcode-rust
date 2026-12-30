// Line Reflection: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const sg = (v) => String(v).replace("-", "−").replace(".", ",");
  const pt = (p) => `(${sg(p[0])}, ${sg(p[1])})`;
  const dots = (n) => `${n} ${plural(n, "tačka", "tačke", "tačaka")}`;
  const MAX_N = 9;

  // ---------- račun ----------
  const same = (p, q) => p[0] === q[0] && p[1] === q[1];
  const distinct = (a) => a.filter((p, i) => a.findIndex((q) => same(p, q)) === i);
  const ends = (a) => { const xs = a.map((p) => p[0]), left = Math.min(...xs), right = Math.max(...xs); return { left, right, sum: left + right, width: right - left }; };
  const twin = (p, sum) => [sum - p[0], p[1]];
  const has = (a, p) => a.some((q) => same(p, q));
  const lonely = (a) => distinct(a).filter((p) => !has(a, twin(p, ends(a).sum)));

  // ---------- crtanje ----------
  const CW = 80, X = (i) => 24 + i * CW, R = 9, PX = 474;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t) => mark.text(key, PX, y, t, { cls: "strong", size: 15 });
  /** Red polja iznad ravni. Isti `id` kroz kadrove je isto polje, pa se vidi kad se premesti. */
  const strip = (name, items, look) => [label("st", 24, 18, name), ...items.map((it, i) => mark.cell("s" + it.id, X(i), 26, CW - 6, 32, it.t, { size: 15, state: look(it, i) }))];
  const asPoints = (a) => a.map((p, i) => ({ id: i, p, t: `${sg(p[0])}, ${sg(p[1])}` }));
  const view = (a) => {
    const xs = a.map((p) => p[0]), ys = a.map((p) => p[1]), lx = Math.min(...xs), hx = Math.max(...xs), ly = Math.min(...ys), hy = Math.max(...ys);
    const ux = 41, uy = 38, w = (hx - lx) * ux, h = (hy - ly) * uy, x0 = 60 + (380 - w) / 2, y0 = 120 + (190 - h) / 2;
    return { lx, hx, ly, hy, x: (v) => x0 + (v - lx) * ux, y: (v) => y0 + (hy - v) * uy };
  };
  /** Ravan: koordinate po ivici, osa, strelica ka paru i tačke. Tačka koje nema crta se prazna. */
  function plane(a, { axis, from, to, missing, look = () => "idle" }) {
    const v = view(a), m = [], key = (p) => `d${p[0]},${p[1]}`, mid = (v.x(v.lx) + v.x(v.hx)) / 2;
    for (let x = v.lx; x <= v.hx; x++) m.push(label("tx" + x, v.x(x), v.y(v.ly) + 42, sg(x), { anchor: "middle", size: 12 }));
    for (let y = v.ly; y <= v.hy; y++) m.push(label("ty" + y, 42, v.y(y) + 4, sg(y), { anchor: "end", size: 12 }));
    if (axis) m.push(mark.link("axis", mid, v.y(v.hy) - 22, mid, v.y(v.ly) + 24, { state: "compare" }));
    if (from && to && from[0] !== to[0]) { const s = Math.sign(to[0] - from[0]) * (R + 2); m.push(mark.link("mir", v.x(from[0]) + s, v.y(from[1]), v.x(to[0]) - s, v.y(to[1]), { arrow: true, state: missing ? "ghost" : "active" })); }
    for (const p of distinct(a)) {
      const n = a.filter((q) => same(p, q)).length, right = 2 * p[0] >= v.lx + v.hx;
      m.push(mark.cell(key(p), v.x(p[0]) - R, v.y(p[1]) - R, 2 * R, 2 * R, "", { round: true, over: true, state: look(p) }));
      if (n > 1) m.push(mark.text("n" + key(p), v.x(p[0]) + (right ? 9 : -9), v.y(p[1]) - 10, `×${n}`, { size: 11, anchor: right ? "start" : "end" }));
    }
    if (missing) m.push(mark.cell("gone", v.x(to[0]) - R, v.y(to[1]) - R, 2 * R, 2 * R, "", { round: true, over: true, state: "ghost" }));
    return m;
  }
  const lines = (list = []) => list.map((t, i) => (i ? label("l" + i, PX, 130 + i * 26, t, { size: 15 }) : strong("l0", 130, t)));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Krajnje tačke odaju osu", height: 350,
    lead: "Date su tačke u ravni. Da li postoji <b>uspravna</b> prava oko koje se ceo skup preslika u samog sebe?",
    frames({ a }) {
      const f = [], d = distinct(a), { left, right, sum } = ends(a), alone = lonely(a), extra = a.length - d.length;
      const L = d.find((p) => p[0] === left), on = d.filter((p) => 2 * p[0] === sum), mean = a.reduce((s, p) => s + p[0], 0) / a.length;
      f.push({ note: [`tačaka: ${a.length}`, ...(extra ? [`različitih: ${d.length}`] : [])], say: `Na ulazu ${plural(a.length, "je", "su", "je")} ${dots(a.length)}.${extra ? ` Neke su navedene više puta, pa je na slici <b>${d.length}</b> različitih. Preslikava se skup, a u skupu je tačka ili prisutna ili nije, pa broj ponavljanja nije važan.` : ""}` });
      f.push({ axis: true, look: "ends", note: [`zbir krajnjih: ${sg(sum)}`, `najmanje x: ${sg(left)}`, `najveće x: ${sg(right)}`, `osa: x = ${sg(sum / 2)}`], say: `Preslikavanje obrće levo i desno. Zato najlevlja tačka mora da padne na najdešnju, i osa je tačno na sredini između x = ${sg(left)} i x = ${sg(right)}. <b>Drugog kandidata nema</b>, pa ništa ne mora da se isprobava.` });
      const q = twin(L, sum);
      f.push({ axis: true, from: L, to: q, missing: !has(a, q), note: [`x + x' = ${sg(sum)}`, `${sg(L[0])} + ${sg(q[0])} = ${sg(sum)}`, "visina ostaje ista"], say: `Tačka i njen par su jednako daleko od ose, pa im je zbir x uvek isti: ${sg(sum)}. Par tačke ${pt(L)} je dakle ${pt(q)}. ${sum % 2 ? `Sama osa je na ${sg(sum / 2)}, što nije ceo broj, a <b>zbir jeste</b>. Zato se računa sa zbirom.` : "Računa se sa zbirom, a ne sa osom, jer osa ume da bude na pola, a zbir je uvek ceo broj."}` });
      if (on.length) f.push({ axis: true, look: "on", note: ["na samoj osi", `${sg(on[0][0])} + ${sg(on[0][0])} = ${sg(sum)}`], say: `${plural(on.length, "Tačka", "Tačke", "Tačke")} ${on.map(pt).join(", ")} ${plural(on.length, "leži", "leže", "leže")} na samoj osi. Preslikavanje je ne pomera, pa je svaka takva <b>sama sebi par</b>, i nije joj potrebna druga.` });
      if (extra && Math.abs(mean - sum / 2) > 0.01) f.push({ axis: true, look: "twice", note: ["zamka: prosek", `prosek x: ${sg(Math.round(mean * 100) / 100)}`, `osa: ${sg(sum / 2)}`], say: `Osa <b>nije</b> prosek svih x. Ponovljena tačka se u proseku broji više puta i vuče ga na svoju stranu. Krajnje tačke ponavljanje ne pomera.` });
      f.push({ axis: true, look: "all", from: alone[0], to: alone[0] && twin(alone[0], sum), missing: alone.length > 0, answer: !alone.length, note: [alone.length ? "odgovor: ne" : "odgovor: da", ...(alone.length ? [`bez para: ${alone.length}`] : [])], say: alone.length ? `Odgovor je <b>ne</b>. Tački ${pt(alone[0])} nedostaje par na mestu ${pt(twin(alone[0], sum))}. Jedna takva je dovoljna.` : `Odgovor je <b>da</b>: svaka tačka ima par na istoj visini${on.length ? ", ili je na osi" : ""}.` });
      return f;
    },
    draw(f, { a }) {
      const { left, right, sum } = ends(a), hot = (p) => (f.from && same(p, f.from)) || (f.to && same(p, f.to));
      const look = (p) => (f.look === "ends" ? (p[0] === left || p[0] === right ? "active" : "idle") : f.look === "on" ? (2 * p[0] === sum ? "active" : "seen") : f.look === "twice" ? (a.filter((q) => same(p, q)).length > 1 ? "compare" : "seen") : f.look === "all" ? (has(a, twin(p, sum)) ? "found" : "compare") : hot(p) ? "active" : "idle");
      return [...strip("points", asPoints(a), (it) => look(it.p)), ...plane(a, { ...f, look }), ...lines(f.note)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Tačke su ucrtane na providnom papiru. Može li papir da se presavije po uspravnoj liniji, tako da svaka tačka legne na neku tačku? Primeri: ${code("[[1,1],[-1,1]]")} može, po liniji x = 0. ${code("[[1,1],[-1,-1]]")} ne može, jer tačke nisu na istoj visini.</p>`],
      ["Zašto postoji samo jedan kandidat za osu", `
        <p>Preslikavanje oko uspravne ose šalje x u s − x, gde je s dvostruko mesto ose. Što je x manje, s − x je veće. Zato najmanje x celog skupa mora da postane najveće: s − najmanje = najveće, dakle <b>s = najmanje + najveće</b>. Ako skup ne prođe proveru sa tim s, ne prolazi ni sa jednim drugim.</p>
        <p>To je pravi dobitak ovog zadatka. Bez njega bi se kao osa isprobavala sredina svakog para tačaka.</p>`],
      ["Zašto zbir, a ne sredina", `
        <p>Kad su krajnje tačke 0 i 3, osa je na 1,5. Celobrojno deljenje bi dalo 1 i pogrešan odgovor. ${concept("f64", "f64")} bi ovde bio tačan, ali bi se onda poredili decimalni brojevi. Uslov x + x' = s je isti kao uslov „jednako daleko od ose“, samo bez deljenja.</p>`],
      ["Ponovljene tačke i tačke na osi", `
        <ul><li><b>Ponovljene</b> tačke su i dalje jedna tačka skupa. Kad je ${code("(0, 0)")} navedena tri puta, a njen par ${code("(4, 0)")} jednom, odgovor je „da“.</li>
        <li>Tačka <b>na osi</b> je svoj par. Uslov x + x = s to već kaže, pa ne treba poseban slučaj. Grešku pravi onaj ko traži <i>drugu</i> tačku, ili deli tačke u dva jednaka dela.</li>
        <li><b>Jedna</b> tačka je uvek simetrična: osa prolazi kroz nju.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 10.000 tačaka, pa ulaz nije prazan.</li>
        <li>Koordinate su od −10<sup>8</sup> do 10<sup>8</sup>. Zbir dve je najviše 2 · 10<sup>8</sup>, i staje u ${code("i32")}.</li>
        <li>Dodatno pitanje traži vreme bolje od O(n²).</li></ul>`],
      ["Zamka: zbir po redovima nije dovoljan", `
        <p>Privlačno je da se na svakoj visini samo proveri da li je prosek x jednak osi. Za s = 10 red sa x = 1, 4 i 10 ima prosek 5, tačno na osi, a nijedna od te tri tačke nema par. Mora da se proveri svaka tačka.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Za svaku tačku pregledaj sve ostale", height: 350,
    time: "O(n²)", space: "O(1)",
    lead: "Iz krajnjih tačaka se dobije zbir s. Zatim se za svaku tačku (x, y) kroz ceo niz traži tačka (s − x, y).",
    pro: "Ništa ne pamti; kad simetrije nema, često stane već na prvoj tački", con: "Za 10.000 simetričnih tačaka je to pedesetak miliona poređenja",
    why: [["Prednost", "Kratko, bez heša i uređivanja. Na neuređenom ulazu bez simetrije je najbrže od svih."], ["Mana", "Vreme zavisi od odgovora: „da“ je najskuplji slučaj, i raste sa kvadratom broja tačaka."]],
    frames({ a }) {
      const { left, right, sum } = ends(a), f = [{ count: 0, note: [`sum = ${sg(sum)}`], look: "ends", hl: ["let sum = left + right;"], say: `Jedan prolaz nađe najmanje x, ${sg(left)}, i jedan najveće, ${sg(right)}. Njihov zbir je ${sg(sum)}, i to je sve što o osi treba znati.` }];
      let count = 0;
      for (let i = 0; i < a.length; i++) {
        const q = twin(a[i], sum), j = a.findIndex((p) => same(p, q));
        count += j < 0 ? a.length : j + 1;
        const base = { i, from: a[i], to: q, count, hl: ["points.iter().any(|q| q[0] == twin && q[1] == p[1])"] };
        if (j < 0) {
          f.push({ ...base, missing: true, note: ["para nema", `traži se ${pt(q)}`], say: `Tački ${pt(a[i])} treba par ${pt(q)}. Pregledan je ceo niz i nema ga.` });
          f.push({ i, from: a[i], to: q, missing: true, count, done: true, answer: false, note: ["odgovor: ne", `traži se ${pt(q)}`], hl: ["points.iter().all(|p| {"], say: `${code("all")} staje na prvoj tački bez para. Odgovor je <b>ne</b>, posle ${count} ${plural(count, "poređenja", "poređenja", "poređenja")}.${i + 1 < a.length ? ` ${plural(a.length - i - 1, "Preostala tačka nije", "Preostale tačke nisu", "Preostale tačke nisu")} ni pogledane.` : ""}` });
          return f;
        }
        const again = a.slice(0, i).some((p) => same(p, a[i]));
        f.push({ ...base, j, note: [`par: ${pt(q)}`, `nađen na mestu ${j}`], say: same(a[i], q) ? `Tačka ${pt(a[i])} je na osi, pa je njen par ${pt(q)}, <b>ona sama</b>. Pretraga je nađe kao i svaku drugu, bez posebnog slučaja.` : again ? `Tačka ${pt(a[i])} je već bila na redu. Rešenje to ne zna, pa isti par traži ponovo.` : i === 0 ? `Tačka ${pt(a[0])}: par ima x = ${sg(sum)} − ${sg(a[0][0]).replace("−", "(−")}${a[0][0] < 0 ? ")" : ""} = ${sg(q[0])} i istu visinu. Niz se pregleda od početka, i par je na mestu ${j}.` : `Tačka ${pt(a[i])}: par ${pt(q)} je na mestu ${j}.` });
      }
      f.push({ count, done: true, answer: true, note: ["odgovor: da"], hl: ["pub fn is_reflected"], say: `Svaka tačka ima par, pa je odgovor <b>da</b>. Za ${dots(a.length)} je bilo ${count} ${plural(count, "poređenje", "poređenja", "poređenja")}. Kod dvostruko više tačaka bi ih bilo oko četiri puta više.` });
      return f;
    },
    draw(f, { a }) {
      const { left, right, sum } = ends(a), look = (p) => (f.done && f.answer ? "found" : f.look ? (p[0] === left || p[0] === right ? "active" : "idle") : same(p, f.from) ? "active" : same(p, f.to) ? "found" : "idle");
      return [...strip("points", asPoints(a), (_, i) => (f.done && f.answer ? "found" : f.look ? look(a[i]) : i === f.i ? "active" : i === f.j ? "found" : f.missing ? "seen" : i < f.j ? "seen" : "idle")), ...plane(a, { ...f, axis: true, look }), ...lines(f.note), label("cnt", PX, 230, `poređenja do sada: ${f.count}`), label("s", PX, 254, `sum = ${sg(sum)}`)];
    },
    article: [
      ["Ideja", `<p>Pravilo iz zadatka se proveri doslovno: ${code("all")} prolazi kroz tačke, a ${code("any")} za svaku traži par. Vidi ${concept("any-i-all", "any i all")}.</p>`],
      ["Zašto je tačno", `<p>Osa je jedini mogući kandidat. Ako za svaku tačku postoji par, preslikan skup je deo polaznog. Preslikavanje ne spaja dve različite tačke u jednu, pa preslikan skup ima isto toliko članova. Deo koji ima isto toliko članova je ceo skup.</p><p>Zato nije potrebna provera i u drugom smeru, „da li je svaka tačka nečiji par“.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>, kad je odgovor „da“. Tada se za svaku tačku u proseku pregleda pola niza, a za 10.000 tačaka je to oko 50 miliona poređenja. <b>Memorija, O(1)</b>.</p>`],
      ["Kad je najbrže", `<p>Slučajan skup nema simetriju, pa već prva tačka nema par. Posao je tada tri prolaza kroz niz, bez ijednog zauzimanja memorije. Ostala dva rešenja prvo pripreme sve tačke, pa tek onda počnu da proveravaju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("min()")} i ${code("max()")} vraćaju ${code("Option")}, jer prazan niz nema najmanji član. Zadatak prazan ne daje, a ${code("unwrap_or(0)")} ga ipak čini bezopasnim.</li>
        <li>Prvo se poredi ${code("q[0]")}. Kad se x ne slaže, ${code("&&")} ne čita ni y.</li></ul>`],
    ],
  };

  // ---------- 2. uređivanje ----------
  const sorted = {
    id: "uredjivanje", tab: "2. Uređeni redovi", name: "Uređeni redovi", file: "sorted_rows", best: true, technique: ["Sorting", "Two pointers", "Bit packing"], title: "U svakom redu krajevi moraju da se slažu", height: 350,
    time: "O(n log n)", space: "O(n)",
    lead: "Tačke se urede po visini, pa po x. Svaka visina je tada neprekidan red, i dovoljno je porediti prvu sa poslednjom, drugu sa pretposlednjom, i tako ka sredini.",
    pro: "Isto vreme za svaki ulaz, bez heša; u merenju najbrže na velikom simetričnom skupu", con: "Uredi sve tačke i kad bi već prva pokazala da simetrije nema",
    why: [["Zašto je izabrano", "Granica O(n log n) važi u najgorem slučaju, a i u merenju je ispred skupa."], ["Ključ", "Jedna tačka je jedan broj od 64 bita, pa se uređuju obični brojevi, a ne nizovi od dva člana."]],
    frames({ a }) {
      const { left, sum, width } = ends(a), KEY = ".map(|p| i64::from(p[1]) << 32 | i64::from(p[0] - left))", PAIR = "pairs.all(|(&l, &r)| l as u32 + r as u32 == width)";
      const item = (p, id) => ({ id, p, d: p[0] - left, t: `${sg(p[1])} | ${p[0] - left}` }), raw = a.map(item);
      const order = [...raw].sort((s, t) => s.p[1] - t.p[1] || s.d - t.d || s.id - t.id), keys = order.filter((it, i) => !i || !same(it.p, order[i - 1].p));
      const f = [{ items: asPoints(a), name: "points", look: "ends", note: [`width = ${width}`, `left = ${sg(left)}`], hl: ["let width = (right - left) as u32;"], say: `Ovde se x meri od najlevlje tačke, dakle od ${sg(left)}. Najlevlja je na 0, najdešnja na ${width}. Par tačke na rastojanju d mora da bude na ${width} − d. To je isti uslov kao x + x' = ${sg(sum)}, samo bez negativnih brojeva.` }];
      f.push({ items: raw, name: "keys: visina | rastojanje od najlevlje", note: ["y | x − left"], hl: [KEY], say: `Svaka tačka postane jedan ključ: visina u gornja 32 bita, rastojanje u donja. Prva je ${pt(a[0])}, pa je njen ključ „${raw[0].t}“. Običan poredak brojeva tada prvo gleda visinu, a tek kod iste visine rastojanje.` });
      f.push({ items: order, name: "uređeni ključevi", sorted: true, note: ["uređeno"], hl: ["keys.sort_unstable();"], say: `Posle uređivanja tačke iste visine stoje jedna do druge, a u svakom redu idu sleva nadesno.${keys.length < order.length ? " Ponovljene tačke su sada susedne." : ""}` });
      if (keys.length < order.length) f.push({ items: keys, name: "uređeni ključevi", note: ["bez ponavljanja", `uklonjeno: ${order.length - keys.length}`], hl: ["keys.dedup();"], say: `${code("dedup")} izbaci uzastopne jednake. Da su ostali, pomerili bi parove: kraj reda bi se poredio sa pogrešnim početkom.` });
      let checks = 0, first = true;
      for (let s = 0; s < keys.length;) {
        let e = s; while (e < keys.length && keys[e].p[1] === keys[s].p[1]) e++;
        for (let i = 0; i < Math.ceil((e - s) / 2); i++) {
          const l = keys[s + i], r = keys[e - 1 - i], ok = l.d + r.d === width, alone = l === r;
          checks++;
          const base = { items: keys, name: "uređeni ključevi", row: [s, e], l: s + i, r: e - 1 - i, from: l.p, bad: !ok, to: ok ? r.p : twin(l.p, sum), rest: r.p, hl: [PAIR] };
          const calc = `${l.d} + ${r.d} = ${l.d + r.d}`;
          f.push({ ...base, note: [`red na visini ${sg(l.p[1])}`, `${calc}`, ok ? `jednako width = ${width}` : `a treba ${width}`], say: `${first ? "Prvi red. Najlevlja u redu može da bude par samo najdešnjoj u istom redu. " : i === 0 ? `Red na visini ${sg(l.p[1])}. ` : "Oba kraja se pomere za jedno mesto ka sredini. "}${alone ? `${i === 0 ? "U njemu je samo jedna tačka" : "Ostala je jedna tačka"}, pa se poredi sama sa sobom: ${calc}. ${ok ? "To znači da je tačno na osi." : `Nije na osi, jer treba ${width}.`}` : `${calc}${ok ? ", kako i treba." : `, a treba ${width}.`}`}` });
          first = false;
          if (!ok) { f.push({ ...base, done: true, answer: false, note: ["odgovor: ne", `provera: ${checks}`], hl: ["keys.chunk_by(|a, b| a >> 32 == b >> 32).all(|row| {"], say: `Jedan od dva kraja sigurno nema par: svi ostali u redu su između njih, pa zbir sa nekim drugim ne može da nadoknadi razliku. Odgovor je <b>ne</b>.` }); return f; }
        }
        s = e;
      }
      f.push({ items: keys, name: "uređeni ključevi", done: true, answer: true, note: ["odgovor: da", `provera: ${checks}`], hl: ["pub fn is_reflected"], say: `Svi redovi su prošli, pa je odgovor <b>da</b>. Posle uređivanja je bilo dovoljno ${checks} ${plural(checks, "poređenje", "poređenja", "poređenja")}, najviše jedno po tački.` });
      return f;
    },
    draw(f, { a }) {
      const { left, right } = ends(a), ok = f.done && f.answer;
      const at = (i) => (ok ? "found" : f.row == null ? null : i === f.l || i === f.r ? (f.bad ? "compare" : "active") : i < f.row[0] ? "found" : i >= f.row[1] ? "idle" : i > f.r || i < f.l ? "found" : "seen");
      const look = (p) => (ok ? "found" : f.look ? (p[0] === left || p[0] === right ? "active" : "idle") : f.row == null ? "idle" : at(f.items.findIndex((it) => same(it.p, p))) ?? "idle");
      const gone = f.bad && !has(a, f.to);
      return [...strip(f.name, f.items, (it, i) => at(i) ?? (f.look ? look(it.p) : f.sorted ? "seen" : "idle")), ...plane(a, { axis: true, from: f.from, to: f.to, missing: gone, look }), ...lines(f.note)];
    },
    article: [
      ["Ideja", `<p>Preslikavanje ne menja visinu, pa se skup raspada na redove koji nemaju veze jedan sa drugim. U jednom uređenom redu preslikavanje samo okrene redosled: prva ide u poslednju, druga u pretposlednju. To su ${concept("dva-pokazivaca", "dva pokazivača")} sa krajeva.</p>`],
      ["Zašto je tačno", `
        <p>Ako je red simetričan, najlevlja tačka reda se preslika u najdešnju tačku <b>istog</b> reda, i zbir njihovih rastojanja je ${code("width")}. Kad se njih dve sklone, ostatak je opet simetričan. Obrnuto, kad se svi krajevi slažu, svaka tačka je dobila par.</p>
        <p>Osa je ista za sve redove, jer je ${code("width")} izračunat iz celog skupa. Red koji je simetričan oko neke svoje ose, a ne oko zajedničke, padne već na prvom poređenju.</p>`],
      ["Sredina reda", `<p>Red sa neparnim brojem tačaka ima srednju, i ona se poredi sama sa sobom: 2d = ${code("width")} važi samo na osi. Zato je broj poređenja ${code("div_ceil(2)")}, zaokružen <b>naviše</b>. Sa običnom polovinom bi srednja ostala neproverena, i skup ${code("(1,1) (3,1) (1,9)")} bi pogrešno prošao.</p>`],
      ["Tačka kao jedan broj", `
        <p>Par (y, x) bi mogao da se uredi i kao torka. Ovde je ${concept("pakovanje-u-bite", "spakovan")} u jedan ${code("i64")}, pa je svako poređenje jedna instrukcija. Donja polovina ne sme da bude negativna, jer bi njen znak pokvario gornju. Zato se od x prvo oduzme ${code("left")}. Usput nestane i zbir: umesto sa s se poredi sa širinom.</p>
        <p>Isti kod sa torkama je izmeren, i brojke su u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b> od uređivanja; ostalo su prolazi. <b>Memorija, O(n)</b> za ključeve, 80 KB za 10.000 tačaka. Da se uređuju same tačke, nove memorije ne bi bilo, ali bi svako poređenje išlo kroz dva mala niza na drugim mestima u memoriji.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("dedup", "dedup")} uklanja samo <b>susedne</b> jednake, pa ima smisla tek posle uređivanja.</li>
        <li>${concept("chunk-by", "chunk_by")} seče niz tamo gde se gornja polovina ključa promeni. Pomeranje udesno kod ${code("i64")} čuva znak, pa i negativne visine ostaju različite. Vidi ${concept("pomeranje-bitova", "pomeranje bitova")}.</li>
        <li>${code("row.iter().zip(row.iter().rev())")} čita isti red sa oba kraja odjednom: ${concept("zip", "zip")} i ${concept("rev", "rev")}.</li>
        <li>${code("l as u32")} zadrži samo donja 32 bita, a to je baš rastojanje.</li></ul>`],
    ],
  };

  // ---------- 3. skup ----------
  const hash = {
    id: "skup", tab: "3. Heš skup", name: "Heš skup", file: "hash_set", technique: ["Hash table"], title: "Da li je par u skupu", height: 350,
    time: "O(n)", space: "O(n)",
    lead: "Sve tačke idu u <code>HashSet</code>. Zatim se za svaku izračuna par i pita da li je u skupu.",
    pro: "Linearno u proseku, i najkraći put od ideje do koda", con: "Linearno je samo u proseku, a u merenju ga uređivanje pretekne na svakoj veličini",
    why: [["Prednost", "Skup može da raste: nova tačka se doda bez ponovnog uređivanja."], ["Mana", "Dva heširanja po tački i skokovi po memoriji."]],
    frames({ a }) {
      const { left, right, sum } = ends(a), d = distinct(a), f = [{ seen: [], look: "ends", note: [`sum = ${sg(sum)}`], hl: ["let sum = left + right;"], say: `Kao i ranije, najmanje i najveće x daju zbir ${sg(left)} + ${right < 0 ? `(${sg(right)})` : right} = ${sg(sum)}.` }];
      a.forEach((p, i) => {
        const seen = distinct(a.slice(0, i + 1)), again = a.slice(0, i).some((q) => same(p, q));
        f.push({ i, seen, add: p, again, note: [`u skupu: ${seen.length}`], hl: ["points.iter().map(|p| (p[0], p[1])).collect();"], say: again ? `${pt(p)} je već u skupu, pa se ništa ne menja. Ponavljanje je tako rešeno samo od sebe.` : i === 0 ? `Tačka ${pt(p)} ulazi u skup. Slika drži redosled dolaska, a pravi skup redosled nema.` : `Ulazi ${pt(p)}.` });
      });
      for (let i = 0; i < d.length; i++) {
        const q = twin(d[i], sum), ok = has(d, q), base = { i: null, seen: d, from: d[i], to: q, missing: !ok, passed: i };
        f.push({ ...base, note: [ok ? "par postoji" : "para nema", `(${sg(sum)} − ${d[i][0] < 0 ? `(${sg(d[i][0])})` : d[i][0]}, ${sg(q[1])}) = ${pt(q)}`], hl: ["seen.iter().all(|&(x, y)| seen.contains(&(sum - x, y)))"], say: `${i === 0 ? "Sada provera. " : ""}Par tačke ${pt(d[i])} je ${pt(q)}. ${ok ? (same(q, d[i]) ? "To je ista tačka, jer je na osi, i naravno da je u skupu." : i === 0 ? "Skup na to odgovori jednim pitanjem, bez prolaska kroz ostale." : "U skupu je.") : "U skupu ga nema."}` });
        if (!ok) { f.push({ ...base, done: true, answer: false, note: ["odgovor: ne", `traži se ${pt(q)}`], hl: ["pub fn is_reflected"], say: `Prva tačka bez para prekida proveru, i odgovor je <b>ne</b>. Ceo skup je ipak već bio napravljen.` }); return f; }
      }
      f.push({ i: null, seen: d, passed: d.length, done: true, answer: true, note: ["odgovor: da"], hl: ["pub fn is_reflected"], say: `Svih ${d.length} ${plural(d.length, "različita tačka ima", "različite tačke imaju", "različitih tačaka ima")} par. Odgovor je <b>da</b>, posle ${a.length} ${plural(a.length, "upisa", "upisa", "upisa")} i ${d.length} ${plural(d.length, "pitanja", "pitanja", "pitanja")}.` });
      return f;
    },
    draw(f, { a }) {
      const { left, right } = ends(a), ok = f.done && f.answer, is = (p, q) => q && same(p, q);
      const look = (p) => (ok ? "found" : f.look ? (p[0] === left || p[0] === right ? "active" : "idle") : f.add ? (is(p, f.add) ? "active" : has(f.seen, p) ? "seen" : "idle") : is(p, f.from) ? "active" : is(p, f.to) ? "found" : "idle");
      return [...strip("points", asPoints(a), (it, i) => (ok ? "found" : f.look ? look(it.p) : f.add ? (i === f.i ? (f.again ? "compare" : "active") : i < f.i ? "seen" : "idle") : "seen")),
        ...plane(a, { axis: true, from: f.from, to: f.to, missing: f.missing, look }), ...lines(f.note),
        label("sl", PX, 194, "seen"), ...f.seen.map((p, i) => mark.cell("h" + i, PX + (i % 3) * 88, 204 + Math.floor(i / 3) * 38, 82, 32, `${sg(p[0])}, ${sg(p[1])}`, { size: 14, state: ok ? "found" : is(p, f.add) ? (f.again ? "compare" : "active") : is(p, f.from) ? "active" : is(p, f.to) ? "found" : "idle" }))];
    },
    article: [
      ["Ideja", `<p>Gruba sila za svaku tačku pita „postoji li ova druga“. ${concept("hashset", "HashSet")} na to pitanje odgovara u proseku za stalno vreme. Isti korak vodi od grube sile do mape u zadatku ${problem("0001", "two_sum", "", "Two Sum")}: i tamo se traži dopuna do poznatog zbira.</p>`],
      ["Zašto je tačno", `<p>Skup drži svaku tačku jednom. Pita se za svaku, i svaki odgovor „da“ znači da je njen par među datim tačkama. Kao kod grube sile, to je dovoljno i bez provere u drugom smeru.</p>`],
      ["Složenost", `<p><b>Vreme, O(n) u proseku</b>: n upisa i najviše n pitanja. U najgorem slučaju bi svi ključevi pali na isto mesto i bilo bi O(n²). Rust zato pri svakom pokretanju bira slučajan početak heša, pa takav ulaz ne može unapred da se pripremi. <b>Memorija, O(n)</b>.</p>`],
      ["Zašto linearno gubi od n log n", `<p>Heš koji Rust uzima ako se ne kaže drugačije je pravljen da bude otporan na namerno loše ključeve, i nije najbrži. Računa se dva puta po tački. Uz to i upisi i pitanja skaču po memoriji, a uređivanje je čita uglavnom redom. Uređivanje 10.000 običnih brojeva je za to vreme već gotovo. Skup sa prostijim hešom je takođe izmeren, i brojke su u poređenju.</p>`],
      ["Kada baš ovo", `<p>Kad tačke stižu jedna po jedna, a pita se više puta, ili kad je skup ionako potreban za nešto drugo. Uređen niz bi se posle svake nove tačke morao ponovo dopunjavati na pravom mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Ključ je torka ${code("(i32, i32)")}. Heš i poređenje za nju već postoje, pa ne treba ništa pisati.</li>
        <li>${code("collect()")} pravi skup zato što tako piše u tipu promenljive ${code("seen")}.</li>
        <li>Prolazi se kroz ${code("seen")}, a ne kroz ${code("points")}, pa se ponovljena tačka proverava samo jednom.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 356, title: "Line Reflection", difficulty: "Srednje", url: "https://leetcode.com/problems/line-reflection/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: provera simetrije skupa tačaka se retko sreće; koristan deo, pitanje da li uz svaki zapis postoji njegov par, već je na kartici uparivanje-po-kljucu",
      summary: "Da li postoji uspravna prava oko koje se skup tačaka preslika u samog sebe.",
      topics: ["Array", "Hash table", "Math", "Sorting"],
      techniques: ["Bit packing", "Brute force", "Hash table", "Sorting", "Symmetry", "Two pointers"],
      structures: ["HashSet", "Vec"],
      rust: ["any and all", "Bit shifts", "chunk_by", "dedup", "i64::from", "rev", "zip"],
    },
    input: {
      fields: [{ id: "p", label: "tačke (x, y)", size: 48 }],
      presets: [
        { label: "Osa na pola, ponovljena tačka", values: { p: "4, 2; -1, 2; 1, 3; 0, 1; 3, 1; 2, 3; 0, 1" } },
        { label: "LeetCode 1", values: { p: "1, 1; -1, 1" } },
        { label: "LeetCode 2: nije ista visina", values: { p: "1, 1; -1, -1" } },
        { label: "Tačke na samoj osi", values: { p: "1, 0; 3, 0; 2, 0; 2, 3; 0, 2; 4, 2" } },
        { label: "Prosek reda je dobar, a parova nema", values: { p: "0, 0; 6, 0; 1, 1; 2, 1; 6, 1" } },
        { label: "Jedna tačka, tri puta", values: { p: "5, -3; 5, -3; 5, -3" } },
      ],
      parse(q) {
        const parts = q.p.replace(/−/g, "-").replace(/\]\s*,\s*\[/g, ";").replace(/[[\]()]/g, "").split(";").map((s) => s.trim()).filter(Boolean);
        if (!parts.length || parts.length > MAX_N) throw new Error(`tačke: za prikaz treba od 1 do ${MAX_N}, razdvojenih tačkom i zarezom.`);
        const a = parts.map((s) => { const m = /^(-?\d{1,2})[\s,]+(-?\d{1,2})$/.exec(s); if (!m) throw new Error(`tačke: „${s}“ nije par celih brojeva od −99 do 99.`); return [+m[1] || 0, +m[2] || 0]; });
        const span = (k) => Math.max(...a.map((p) => p[k])) - Math.min(...a.map((p) => p[k]));
        if (span(0) > 9) throw new Error("tačke: za prikaz x sme da se razlikuje najviše za 9.");
        if (span(1) > 4) throw new Error("tačke: za prikaz y sme da se razlikuje najviše za 4.");
        return { a };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), wide = 1 + r(6), high = 1 + r(5), low = r(9) - 6, base = r(7) - 4;
        let a = Array.from({ length: 1 + r(4) }, () => [low + r(wide), base + r(high)]);
        if (r(4)) { const sum = 2 * low + wide - 1 + r(4); a = [...a, ...a.map((p) => twin(p, sum))]; }
        if (r(3) === 0) a.push(a[r(a.length)]);
        if (a.length > 1 && r(3) === 0) a.splice(r(a.length), 1);
        for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
        return { a };
      },
      /** Nezavisno od scena: isproba svaku osu oko koje prva tačka uopšte ima par. */
      valid: ({ a }, ans) => ans === a.some((q) => { const s = a[0][0] + q[0], image = a.map((p) => [s - p[0], p[1]]); return a.every((p) => has(image, p)) && image.every((p) => has(a, p)); }),
    },
    scenes: [task, brute, sorted, hash],
    compare: {
      nLabel: "broj tačaka",
      layouts: [["spread", "simetrično, razne visine"], ["rows", "simetrično, deset visina"], ["random", "bez simetrije"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji skup. U vreme ulazi i oslobađanje ulaza, gde je svaka tačka poseban mali niz; koliko ono samo traje, piše u obrazloženju.",
      verdictTitle: "Izabrano: uređeni redovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, s = at("spread", N), k = at("spread", 1000), r = at("random", N);
        const names = { brute_force: "gruba sila", hash_set: "heš skup" }, kinds = { spread: "razne visine", rows: "deset visina", random: "bez simetrije" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((f) => q[f] < q.sorted_rows * 0.97).map((f) => `${names[f]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[f])} prema ${t(q.sorted_rows)}`)));
        return `<p>Najbolja granica za najgori slučaj, O(n log n), i ${t(s.sorted_rows)} za ${num(N)} simetričnih tačaka. Od toga oko ${t(s.only_free)} ode samo na oslobađanje ulaza, što plaća svako rešenje.</p>
        <ul><li><b>Zašto ne gruba sila:</b> isti skup joj treba ${t(s.brute_force)}, ${x(s.brute_force, s.sorted_rows)} puta više.</li>
        <li><b>Zašto ne heš skup:</b> njegovo O(n) važi samo u proseku, a u merenju je ${x(s.hash_set, s.sorted_rows)} puta sporiji za ${num(N)} tačaka i ${x(k.hash_set, k.sorted_rows)} puta za 1.000.</li>
        <li><b>Skup sa prostim hešom</b> umesto podrazumevanog: ${t(s.fast_hash)} na simetričnom i ${t(r.fast_hash)} na slučajnom skupu, prema ${t(s.sorted_rows)} i ${t(r.sorted_rows)}. Razlika je mala, ali prost heš nema zaštitu od namerno loših ključeva.</li>
        <li><b>Koliko vredi pakovanje u jedan broj:</b> isto uređivanje nad torkama traje ${t(s.pairs)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."} Kad simetrije nema, gruba sila stane na prvoj tački, a uređivanje prvo uredi sve. Kad bi se pre uređivanja proverila prva tačka, slučajan skup od ${num(N)} tačaka bi trajao ${t(r.first_checked)}, a simetričan ${t(s.first_checked)} umesto ${t(s.sorted_rows)}.</li></ul>`;
      },
      article: [
        ["Zajedničko je najvažnije", `
          <p>Sva tri rešenja počinju istim zapažanjem: krajnje tačke određuju osu. Razlikuju se samo po tome kako odgovaraju na pitanje „postoji li par“.</p>
          <table><thead><tr><th>rešenje</th><th>kako nađe par</th><th>ponovljene tačke</th><th>kad stane</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>pregleda sve</td><td>proveri ih ponovo</td><td>na prvoj bez para</td></tr>
          <tr><td>uređeni redovi</td><td>par je na drugom kraju reda</td><td>${code("dedup")}</td><td>tek posle uređivanja</td></tr>
          <tr><td>heš skup</td><td>jedno pitanje</td><td>skup ih sam spoji</td><td>tek posle pravljenja skupa</td></tr></tbody></table>`],
        ["Kad se očekuje odgovor „ne“", `
          <p>U skupu slučajnih tačaka simetrije nema, i prva provera to pokaže. Ako su takvi ulazi česti, vredi pre uređivanja običnim prolazom proveriti prvu tačku. To je izmereno, i brojke su gore: „ne“ tada košta koliko i kod grube sile, a „da“ poskupi za taj jedan prolaz. Na stranici je ostao oblik bez toga, jer najgori slučaj ne popravlja, a kod dobija dva puta do odgovora.</p>`],
        ["Osa u drugom pravcu", `
          <p>Za vodoravnu osu se x i y zamene. Za <b>proizvoljnu</b> pravu krajnje tačke više nisu dovoljne, jer se ne zna u kom pravcu su „krajnje“. Osa tada mora da prođe kroz težište različitih tačaka, pa ostaje da se nađe pravac.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Isprobavanje svih osa.</b> Za svaki par tačaka po jedna sredina i cela provera, O(n³) ili gore. Nepotrebno čim se vidi da je kandidat jedan.</li>
          <li><b>Mapa od visine ka skupu x.</b> Isto što i heš skup, sa ključem iz dva koraka i više sitnih skupova.</li>
          <li><b>Uređivanje dve kopije.</b> Uredi se skup, pa i njegova slika, i uporede se. Isti posao dva puta.</li>
          <li><b>Zbir heševa.</b> Zbir slučajnih brojeva dodeljenih tačkama se uporedi sa istim zbirom za sliku. Linearno i bez skupa, ali odgovor je samo skoro sigurno tačan, a ponovljene tačke ipak moraju prvo da se uklone.</li></ul>`],
      ],
    },
  });
})();
