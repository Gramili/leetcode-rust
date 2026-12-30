// Random Point in Non-overlapping Rectangles: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const dots = (n) => `${n} ${plural(n, "tačka", "tačke", "tačaka")}`;
  const ofDots = (n) => `${n} ${plural(n, "tačke", "tačke", "tačaka")}`;
  const calls = (n) => `${n} ${plural(n, "poziva", "poziva", "poziva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const pct = (v) => `${(100 * v).toFixed(1).replace(".", ",")} %`;
  const total = (a) => a.reduce((s, v) => s + v, 0);
  const NAME = "ABCD", MAX_RECTS = 4, MAX_N = 4, SPAN_X = 12, SPAN_Y = 8;

  // ---------- generator: isti postupak kao u src/*.rs ----------
  const MASK = (1n << 64n) - 1n;
  function generator(seed) {
    let state = BigInt(seed);
    return (n) => {
      const top = BigInt(n);
      for (;;) {
        state = (state + 0x9E3779B97F4A7C15n) & MASK;
        let z = state;
        z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
        z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
        z ^= z >> 31n;
        const wide = z * top, low = wide & MASK;
        if (low >= top || low >= ((1n << 64n) - top) % top) return Number(wide >> 64n);
      }
    };
  }

  // ---------- račun ----------
  const wide = (r) => r[2] - r[0] + 1, tall = (r) => r[3] - r[1] + 1;
  const count = (r) => wide(r) * tall(r), area = (r) => (r[2] - r[0]) * (r[3] - r[1]);
  const pointAt = (r, i) => [r[0] + (i % wide(r)), r[1] + Math.floor(i / wide(r))];
  const beforeOf = (rects) => rects.map((_, i) => total(rects.slice(0, i).map(count)));
  const text = ([x, y]) => `[${show(x)}, ${show(y)}]`;
  /** Redni broj među svim tačkama u [pravougaonik, redni broj u njemu]. */
  const locate = (rects, ticket) => { const b = beforeOf(rects), i = b.filter((v) => v <= ticket).length - 1; return [i, ticket - b[i]]; };
  const byPrefix = ({ rects, n, seed }) => { const below = generator(seed), all = total(rects.map(count)); return range(n).map(() => { const [i, k] = locate(rects, below(all)); return pointAt(rects[i], k); }); };

  // ---------- crtanje ----------
  const PX = 420, PY = 40;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Ravan: okvir oko svakog pravougaonika i sve njegove cele tačke. `look` boji okvir, `dot` tačku. */
  function plane(rects, look, dot = () => "idle") {
    const minX = Math.min(...rects.map((r) => r[0])), maxX = Math.max(...rects.map((r) => r[2])), maxY = Math.max(...rects.map((r) => r[3])), minY = Math.min(...rects.map((r) => r[1]));
    const u = Math.min(30, 330 / (maxX - minX), 240 / (maxY - minY)), x = (v) => 36 + (v - minX) * u, y = (v) => PY + 12 + (maxY - v) * u, m = [];
    rects.forEach((r, i) => {
      m.push(mark.cell("r" + i, x(r[0]) - 9, y(r[3]) - 9, (r[2] - r[0]) * u + 18, (r[3] - r[1]) * u + 18, "", { state: look(i) }));
      range(count(r)).forEach((k) => { const p = pointAt(r, k), state = dot(i, k, p), s = state === "active" || state === "found" ? 12 : 8; m.push(mark.cell(`p${i}_${k}`, x(p[0]) - s / 2, y(p[1]) - s / 2, s, s, "", { round: true, over: true, state })); });
      m.push(mark.text("n" + i, x(r[0]) + u / 2, y(r[1]) - u / 2 + 4, NAME[i], { anchor: "middle", size: 13, cls: "strong" }));
    });
    return m;
  }
  const panel = (lines) => lines.map((t, i) => mark.text("l" + i, PX, 48 + i * 26, t, { cls: i ? "label" : "strong", size: i ? 15 : 16 }));
  const answers = (out, n, y = 210) => [label("ol", PX, y - 10, "vraćene tačke"), ...range(n).map((i) => mark.cell("o" + i, PX + (i % 2) * 160, y + Math.floor(i / 2) * 42, 150, 34, out[i] ? text(out[i]) : "", { size: 15, state: i < out.length ? "found" : "ghost" }))];
  /** Traka: parts su { t, short, v, state }, širine srazmerne v. `at` je redni broj, `ends` ispisuje granice. */
  const SX = 40, SW = 680;
  function strip(key, y, name, parts, { at, ends } = {}) {
    const sum = total(parts.map((p) => p.v)), px = SW / sum, m = [label(key + "n", SX, y - 28, name)];
    let from = 0;
    parts.forEach((p, i) => {
      const w = p.v * px - 2, fits = (t) => String(t).length * 13 * 0.6 + 4 < w;
      m.push(mark.cell(`${key}${i}`, SX + from * px + 1, y, w, 30, fits(p.t) ? p.t : fits(p.short) ? p.short : "", { size: 13, state: p.state }));
      if (ends) m.push(label(`${key}e${i}`, SX + from * px, y + 47, from, { anchor: "middle", size: 12 }));
      from += p.v;
    });
    if (ends) m.push(label(`${key}e`, SX + SW, y + 47, sum, { anchor: "middle", size: 12 }));
    if (at != null) { const x = SX + (at + 0.5) * px; m.push(mark.link(`${key}m`, x, y - 18, x, y - 1, { state: "active", arrow: true })); }
    return m;
  }
  const byCount = (rects, state) => rects.map((r, i) => ({ t: `${NAME[i]}: ${count(r)}`, short: NAME[i], v: count(r), state: state(i) }));
  const rectLines = (rects) => rects.map((r, i) => `${NAME[i]} = [${r.map(show).join(", ")}]`);
  const howMany = (r) => `${wide(r)} · ${tall(r)} = ${count(r)}`;
  const once = (told, key, first, later = "") => { const t = told[key] ? later : first; told[key] = true; return t; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaka cela tačka, ista šansa", height: 420,
    lead: "Zadati su pravougaonici koji se ne preklapaju. Svaki poziv vraća slučajnu tačku sa <b>celim</b> koordinatama iz nekog od njih, a svaka takva tačka, i ona na ivici, mora da ima istu šansu.",
    frames(input) {
      const { rects, n } = input, all = total(rects.map(count)), res = byPrefix(input), f = [], r = rects[0];
      const [i0, k0] = locate(rects, Math.floor(all * 0.6));
      f.push({ lines: ["pravougaonici", ...rectLines(rects)], say: "Svaki pravougaonik je zadat sa četiri broja: donji levi ugao, pa gornji desni. Nacrtane su samo cele tačke, jer se samo one i biraju." });
      f.push({ at: 0, lines: ["koliko tačaka ima A", `po širini: ${show(r[2])} − ${r[0] < 0 ? `(${show(r[0])})` : r[0]} + 1 = ${wide(r)}`, `po visini: ${show(r[3])} − ${r[1] < 0 ? `(${show(r[1])})` : r[1]} + 1 = ${tall(r)}`, `ukupno: ${howMany(r)}`], say: `I ivice pripadaju pravougaoniku, pa u svakom pravcu ima <b>jedna tačka više</b> nego što je strana dugačka. Pravougaonik A ima površinu ${area(r)}, a tačaka ${count(r)}.` });
      f.push({ bar: true, lines: ["tačaka po pravougaoniku", ...rects.map((q, i) => `${NAME[i]}: ${howMany(q)}`)], say: `Ukupno ${plural(all, "je", "su", "je")} ${dots(all)}. Zamisli ih poređane u jedan red: ${rects.length === 1 ? "sve su iz A." : "prvo sve iz A, pa sve iz B, i tako redom."} Svaka dobije redni broj od 0 do ${all - 1}.` });
      f.push({ bar: true, ticket: total(rects.slice(0, i0).map(count)) + k0, hit: [i0, k0], lines: [`redni broj ${total(rects.slice(0, i0).map(count)) + k0}`, `pravougaonik ${NAME[i0]}`, `u njemu redni broj ${k0}`, `tačka ${text(pointAt(rects[i0], k0))}`], say: `Jedan slučajan redni broj određuje sve. Broj ${total(rects.slice(0, i0).map(count)) + k0} pada u deo pravougaonika ${NAME[i0]}, i to na mesto ${k0} od njegovog početka. Red po red, odozdo, to je tačka <b>${text(pointAt(rects[i0], k0))}</b>. Drugo bacanje za mesto u pravougaoniku ne treba.` });
      f.push({ bar: true, done: true, answer: res, lines: ["šansa po pravougaoniku", ...rects.map((q, i) => `${NAME[i]}: ${count(q)} / ${all} = ${pct(count(q) / all)}`)], say: `Pravougaonik se dakle bira po broju tačaka, a ne svaki jednako. Uz zadato seme je jedan ispravan ishod od ${calls(n)} upisan desno.` });
      return f;
    },
    draw(f, { rects, n }) {
      return [...plane(rects, (i) => (f.at === i || f.hit?.[0] === i ? "active" : f.done ? "seen" : "idle"), (i, k) => (f.at === i || (f.hit?.[0] === i && f.hit[1] === k) ? "active" : "seen")), ...panel(f.lines),
        ...(f.bar ? strip("s", 350, "sve tačke u jednom redu", byCount(rects, (i) => (f.hit?.[0] === i ? "active" : i % 2 ? "seen" : "idle")), { at: f.ticket, ends: true }) : []), ...(f.done ? answers(f.answer, n) : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Napravi klasu. Konstruktor dobije spisak pravougaonika ${code("[a, b, x, y]")}, gde je (a, b) donji levi, a (x, y) gornji desni ugao. ${code("pick")} pri svakom pozivu vrati novu celu tačku ${code("[u, v]")} iz nekog od njih.</p>`],
      ["Dva izbora, a jedna šansa", `
        <p>Prirodno je prvo izabrati pravougaonik, pa tačku u njemu. Drugi izbor je lak, jer su sve tačke ravnopravne. Ceo zadatak je u prvom: ako pravougaonik ima dvaput više tačaka, mora dvaput češće da bude izabran. Zove se izbor <b>po težini</b>, a težina je broj tačaka.</p>`],
      ["Zašto je dovoljan jedan slučajan broj", `
        <p>Kad se sve tačke poređaju u red, izbor tačke je izbor rednog broja. Broj koji padne u deo pravougaonika je i <b>unutar tog dela</b> ravnomeran, pa njegov ostatak bira samu tačku. Celobrojno deljenje širinom daje red, a ostatak mesto u redu.</p>`],
      ["Granice iz zadatka", `
        <ul><li>Od 1 do 100 pravougaonika, strane najviše 2.000, koordinate od −10⁹ do 10⁹.</li>
        <li>Tačaka je najviše 100 · 2.001², dakle 400.400.100. Njihov broj staje u 32 bita, ali njihov spisak ne staje u razumnu memoriju.</li>
        <li>Najviše 10.000 poziva.</li></ul>`],
      ["Odakle slučajnost", `
        <p>Standardna biblioteka Rusta nema generator slučajnih brojeva. Struktura zato čuva svoje stanje, u ${code("Cell")}, jer ${code("pick")} dobija samo ${code("&self")}. Kako se od 64 slučajna bita dobije pošten broj manji od n, piše na stranici ${concept("slucajni-brojevi", "Random numbers")}.</p>`],
    ],
  };

  // ---------- 1. spisak svih tačaka ----------
  const list = {
    id: "spisak", tab: "1. Spisak tačaka", name: "Spisak svih tačaka", file: "all_points", technique: [], title: "Zapiši sve, pa izvuci mesto", height: 420,
    time: "O(1)", space: "O(K)",
    lead: "Red u kom su sve tačke se zaista napravi. Svaki poziv je tada jedan slučajan indeks. Radi samo kad je tačaka malo; K je njihov ukupan broj.",
    pro: "Očigledno pošteno, a poziv je jedno čitanje; za male pravougaonike, do hiljadu njih, najbrži poziv od svih", con: "Na najvećem ulazu 400 miliona tačaka, oko 3,2 GB",
    why: [["Prednost", "Nema nijedne računice koja može da se pogreši. U testovima služi kao provera."], ["Mana", "Memorija zavisi od veličine pravougaonika, a ne od njihovog broja."]],
    frames(input) {
      const { rects, n, seed } = input, below = generator(seed), all = total(rects.map(count)), out = [], f = [], told = {};
      f.push({ made: 0, out: [], lines: ["spisak je prazan"], hl: ["let mut points = Vec::new();"], say: "Pravljenje: kroz svaki pravougaonik se prođe red po red, i svaka tačka se upiše u spisak." });
      rects.forEach((r, i) => { const have = total(rects.slice(0, i + 1).map(count)); f.push({ made: i + 1, out: [], lines: [`upisan ${NAME[i]}`, `tačaka: ${howMany(r)}`, `u spisku ukupno: ${have}`], hl: ["points.extend((rect[0]..=rect[2]).map(|x| [x, y]));"], say: `Iz ${NAME[i]} ${plural(count(r), "je upisana", "su upisane", "je upisano")} ${dots(count(r))}, pa ih je u spisku ${have}. ${once(told, "b", "Opseg je sa <code>..=</code>, da uđe i desna ivica.")}` }); });
      for (const c of range(n)) {
        const t = below(all), hit = locate(rects, t), p = pointAt(rects[hit[0]], hit[1]);
        out.push(p);
        f.push({ made: rects.length, out: [...out], ticket: t, hit, lines: [`poziv ${c + 1}`, `slučajan broj od 0 do ${all - 1}: ${t}`, `points[${t}] = ${text(p)}`], hl: ["self.points[ticket as usize]"], say: `Poziv ${c + 1}: izvučen je broj ${t}, a na tom mestu spiska je <b>${text(p)}</b>. ${once(told, "p", "Kom pravougaoniku pripada više nije ni važno.")}` });
      }
      f.push({ made: rects.length, out: [...out], done: true, answer: out, lines: ["gotovo", `poziva: ${n}`, `slučajnih brojeva: ${n}`, `tačaka u memoriji: ${all}`], hl: ["pub fn pick(&self) -> Vec<i32> {"], say: `Gotovo. Za ovaj crtež je zapisano ${dots(all)}. Za jedan pravougaonik 2.000 × 2.000 bilo bi ih preko četiri miliona.` });
      return f;
    },
    draw(f, { rects, n }) {
      return [...plane(rects, (i) => (f.hit?.[0] === i ? "seen" : i < f.made ? "idle" : "dim"), (i, k) => (f.hit?.[0] === i && f.hit[1] === k ? "active" : i < f.made ? "seen" : "dim")), ...panel(f.lines), ...answers(f.out, n),
        ...(f.made ? strip("s", 350, "points: spisak svih tačaka", byCount(rects.slice(0, f.made), (i) => (f.hit?.[0] === i ? "active" : "seen")), { at: f.ticket, ends: true }) : [])];
    },
    article: [
      ["Ideja", `<p>Red iz zadatka više nije zamišljen, nego stoji u memoriji. Slučajan član niza je slučajan indeks, i to je sve.</p>`],
      ["Zašto je tačno", `<p>Pravougaonici se ne preklapaju, pa je svaka tačka u spisku tačno jednom. Svaki indeks ima istu šansu, dakle i svaka tačka. Kad bi dva pravougaonika delila tačku, ona bi u spisku bila dvaput, i češće bi ispadala.</p>`],
      ["Gde prestaje da radi", `<p>Jedna tačka je dva broja od po 4 bajta. Najveći dozvoljen ulaz ima 400.400.100 tačaka, pa spisak traži 3,2 GB, i bar toliko upisa pre prvog poziva. Iz istog razloga je u merenju kod velikih strana samo za jedan pravougaonik.</p>`],
      ["Kad je ipak pravi izbor", `<p>Kad je mogućih ishoda malo, a posebno kad ne mogu da se izračunaju iz rednog broja: slobodna mesta u sali, polja table koja nisu zauzeta, dozvoljeni termini. Tada je spisak najkraće ispravno rešenje.</p>`],
      ["Složenost", `<p><b>Vreme:</b> pravljenje O(K), poziv O(1). <b>Memorija, O(K)</b>, gde je K ukupan broj tačaka.</p>`],
      ["Detalji u Rustu", `<ul><li>U spisku je ${code("[i32; 2]")}, a ne ${code("Vec<i32>")}: osam bajtova bez posebnog zauzimanja memorije za svaku tačku. U ${code("Vec")} se pretvara tek ona koja se vraća, jer tako traži potpis.</li><li>${concept("extend", "extend")} dodaje ceo red odjednom.</li></ul>`],
    ],
  };

  // ---------- 2. rezervoar ----------
  const reservoir = {
    id: "rezervoar", tab: "2. Rezervoar", name: "Rezervoar sa težinama", file: "reservoir", technique: ["Reservoir sampling"], title: "Svaki zameni sačuvanog, prema svojoj težini", height: 420,
    time: "O(n)", space: "O(1)",
    lead: "Bez ikakve pripreme: u svakom pozivu se prođe kroz sve pravougaonike. Svaki zameni do tada sačuvanog sa šansom „njegove tačke kroz sve viđene do sada“.",
    pro: "Nema pripreme ni dodatne memorije, i radi kad ukupan broj tačaka nije poznat unapred", con: "Po jedan slučajan broj za svaki pravougaonik, u svakom pozivu",
    why: [["Prednost", "Pravougaonici mogu da stižu jedan po jedan, i da se menjaju između poziva."], ["Mana", "Za 100 pravougaonika baca 100 puta, a ostala rešenja jednom."]],
    frames(input) {
      const { rects, n, seed } = input, below = generator(seed), out = [], f = [], told = {};
      f.push({ out: [], lines: ["ništa nije pripremljeno", "sačuvan: nijedan"], hl: ["let mut kept = (0, 0);"], say: "Pamti se samo jedan izabrani pravougaonik i mesto u njemu. Ukupan broj tačaka se ne zna, nego se usput sabira." });
      for (const c of range(n)) {
        let seen = 0, kept = null;
        rects.forEach((r, i) => {
          const w = count(r); seen += w;
          const t = below(seen), take = t < w;
          if (take) kept = [i, t];
          f.push({ out: [...out], cur: i, kept, t, w, seen, take, lines: [`poziv ${c + 1}, pravougaonik ${NAME[i]}`, `njegovih tačaka: ${w}`, `viđeno do sada: ${seen}`, `slučajan broj do ${seen - 1}: ${t}`, `sačuvan: ${NAME[kept[0]]}, mesto ${kept[1]}`], hl: ["let ticket = draw(seen);", take ? "kept = (i, ticket);" : "if ticket < points {"], say: i === 0 ? `Poziv ${c + 1}. ${NAME[0]} je prvi, pa je svaki broj manji od ${w} i on se uvek uzme. ${once(told, "a", `Izvučeni broj ${t} se pamti: ako ${NAME[0]} ostane, to je i redni broj tačke u njemu.`, `Izvučen je ${t}.`)}` : take ? `${NAME[i]} treba da pobedi sa šansom ${w} / ${seen}. Izvučen je ${t}, manje od ${w}, pa <b>zamenjuje</b> sačuvanog. ${once(told, "t", `Isti broj je ravnomeran od 0 do ${w - 1}, pa odmah bira i tačku.`)}` : `${NAME[i]} bi pobedio sa šansom ${w} / ${seen}. Izvučen je ${t}, a to nije manje od ${w}, pa ostaje ${NAME[kept[0]]}.` });
        });
        const p = pointAt(rects[kept[0]], kept[1]);
        out.push(p);
        f.push({ out: [...out], end: kept, kept, lines: [`poziv ${c + 1}`, `ostao je ${NAME[kept[0]]}, mesto ${kept[1]}`, `tačka ${text(p)}`], hl: ["point_at(&self.rects[kept.0], kept.1)"], say: `Kraj prolaza: ostao je ${NAME[kept[0]]} sa rednim brojem ${kept[1]}, a to je tačka <b>${text(p)}</b>.` });
      }
      f.push({ out: [...out], done: true, answer: out, lines: ["gotovo", `poziva: ${n}`, `slučajnih brojeva: ${n * rects.length}`], hl: ["pub fn pick(&self) -> Vec<i32> {"], say: `Gotovo: ${calls(n)} po ${rects.length} ${plural(rects.length, "bacanje", "bacanja", "bacanja")}, ukupno ${n * rects.length}.` });
      return f;
    },
    draw(f, { rects, n }) {
      const k = f.kept;
      return [...plane(rects, (i) => (f.cur === i ? "active" : k?.[0] === i ? "found" : f.cur != null && i > f.cur ? "dim" : "idle"), (i, q) => (k?.[0] === i && k[1] === q ? "active" : "seen")), ...panel(f.lines), ...answers(f.out, n),
        ...(f.cur != null ? strip("s", 350, `redni brojevi od 0 do ${f.seen - 1}`, [{ t: `novi ${NAME[f.cur]}: ${f.w}`, short: NAME[f.cur], v: f.w, state: f.take ? "found" : "active" }, ...(f.seen > f.w ? [{ t: `raniji: ${f.seen - f.w}`, short: "", v: f.seen - f.w, state: f.take ? "dim" : "compare" }] : [])], { at: f.t }) : [])];
    },
    article: [
      ["Ideja", `<p>Običan ${concept("rezervoarsko-uzorkovanje", "Reservoir sampling")} daje i-tom članu šansu 1/i. Ovde član nosi težinu w, a do sada je viđeno W zajedno sa njim, pa je šansa w/W. Kad su sve težine 1, to je isto pravilo.</p>`],
      ["Zašto je tačno", `<p>Pravougaonik težine w uđe sa šansom w/W₁, gde je W₁ zbir do njega. Svaki sledeći, težine v, ostavi ga sa šansom W₁/(W₁ + v). U proizvodu se skrate svi međuzbirovi, i ostane w kroz ukupan zbir. Na primer, 4 tačke, pa posle još 24 i 10: 4/4 · 4/28 · 28/38 = 4/38.</p>`],
      ["Jedan broj radi dva posla", `<p>Kad je izvučeni broj manji od w, svaka vrednost od 0 do w − 1 je i dalje podjednako verovatna. Zato nije potrošen: on je redni broj tačke. Bez toga bi na kraju trebalo još jedno bacanje.</p>`],
      ["Kada ga uzeti", `<p>Kad se težine menjaju između poziva, ili kad pravougaonici stižu kao tok, a treba samo jedan izbor. Isto se u zadatku ${problem("0382", "linked_list_random_node", "rezervoar", "Linked List Random Node")} bira iz liste nepoznate dužine.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> po pozivu, uz n slučajnih brojeva. <b>Memorija, O(1)</b> pored samog ulaza.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("pick_with")} prima izvor brojeva kao ${code("impl FnMut(u64) -> u64")}. ${code("pick")} mu daje generator, a test sve moguće kombinacije, pa se ravnomernost proveri bez uzorka.</li><li>${code("rect[..]")} se u ${code("points_in")} rastavlja na četiri imena; ${code("let ... else")} pokriva slučaj da ih nije četiri.</li></ul>`],
    ],
  };

  // ---------- 3. prefiksni zbirovi ----------
  const prefix = {
    id: "prefiksni_zbirovi", tab: "3. Prefiksni zbirovi", name: "Prefiksni zbirovi i binarna pretraga", file: "prefix_sums", technique: ["Prefix sums", "Binary search", "Inverse transform sampling"], title: "Čiji je ovaj redni broj?", height: 420,
    time: "O(log n)", space: "O(n)",
    lead: "Red tačaka se ne pravi, nego se samo zapamti gde čiji deo počinje. Slučajan redni broj binarna pretraga smesti u pravi deo, a ostatak je mesto u pravougaoniku.",
    pro: "Kratko, priprema je jedan prolaz, i lako se dokazuje; za desetak pravougaonika približno ravno sa izabranim", con: "Pretraga raste sa brojem pravougaonika; za 100 je u merenju nešto sporija od izabranog",
    why: [["Prednost", "Najmanje koda od rešenja koja izdrže ceo dozvoljen ulaz."], ["Mana", "Svaki poziv ponovo traži, a odgovor zavisi samo od broja koji je pao."]],
    frames(input) {
      const { rects, n, seed } = input, below = generator(seed), all = total(rects.map(count)), before = beforeOf(rects), out = [], f = [], told = {};
      f.push({ made: 0, out: [], lines: ["zbir je 0"], hl: ["let mut total = 0;"], say: "Priprema: za svaki pravougaonik se zapiše koliko je tačaka u svima <b>ispred</b> njega." });
      rects.forEach((r, i) => f.push({ made: i + 1, out: [], lines: [`dodat ${NAME[i]}`, `ispred njega: ${before[i]}`, `njegovih tačaka: ${howMany(r)}`, `zbir: ${before[i] + count(r)}`], hl: ["before.push(total);", "total += points_in(rect);"], say: `${NAME[i]} počinje od rednog broja ${before[i]} i ima ${dots(count(r))}, pa sledeći počinje od ${before[i] + count(r)}.` }));
      for (const c of range(n)) {
        const t = below(all), [i, k] = locate(rects, t), r = rects[i], p = pointAt(r, k);
        f.push({ made: rects.length, out: [...out], ticket: t, on: i, lines: [`poziv ${c + 1}`, `slučajan broj od 0 do ${all - 1}: ${t}`, `before: ${before.join(", ")}`, `poslednji koji nije veći: ${before[i]}`, `pravougaonik ${NAME[i]}`], hl: ["self.before.partition_point(|&b| b <= ticket) - 1;"], say: `Poziv ${c + 1}: izvučen je ${t}. ${once(told, "s", "Traži se poslednji početak koji nije veći od njega. ")}To je ${before[i]}, dakle pravougaonik <b>${NAME[i]}</b>.` });
        out.push(p);
        f.push({ made: rects.length, out: [...out], ticket: t, on: i, hit: [i, k], lines: [`poziv ${c + 1}`, `u ${NAME[i]}: ${t} − ${before[i]} = ${k}`, `širina: ${wide(r)}`, `red ${Math.floor(k / wide(r))}, mesto ${k % wide(r)}`, `tačka ${text(p)}`], hl: ["point_at(&self.rects[i], ticket - self.before[i])", "vec![rect[0] + index % width, rect[1] + index / width]"], say: `${t} − ${before[i]} = ${k} je redni broj u ${NAME[i]}. Podeljeno širinom ${wide(r)}: red ${Math.floor(k / wide(r))}, mesto ${k % wide(r)}. ${once(told, "r", "Redovi se broje odozdo, a mesta sleva, od nule. ")}Tačka je <b>${text(p)}</b>.` });
      }
      f.push({ made: rects.length, out: [...out], done: true, answer: out, lines: ["gotovo", `poziva: ${n}`, `slučajnih brojeva: ${n}`, `zapamćenih početaka: ${rects.length}`], hl: ["pub fn pick(&self) -> Vec<i32> {"], say: `Gotovo. Tačke su iste kao kod spiska, jer je i redosled isti, a umesto ${ofDots(all)} pamte se samo počeci, njih ${rects.length}.` });
      return f;
    },
    draw(f, { rects, n }) {
      return [...plane(rects, (i) => (f.on === i ? "active" : i < f.made ? "idle" : "dim"), (i, k) => (f.hit?.[0] === i && f.hit[1] === k ? "active" : i < f.made ? "seen" : "dim")), ...panel(f.lines), ...answers(f.out, n),
        ...(f.made ? strip("s", 350, "brojevi ispod trake su počeci: before", byCount(rects.slice(0, f.made), (i) => (f.on === i ? "active" : "seen")), { at: f.ticket, ends: true }) : [])];
    },
    article: [
      ["Ideja", `<p>Iz spiska svih tačaka treba samo odgovor na pitanje „čiji je redni broj t“. Za to su dovoljni počeci delova, a oni su ${concept("prefiksni-zbirovi", "prefiksni zbirovi")} broja tačaka. Počeci rastu, pa se traži ${concept("binarna-pretraga", "binarnom pretragom")}.</p>`],
      ["Zašto je tačno", `<p>Delovi pokrivaju sve brojeve od 0 do K − 1, bez rupa i preklapanja, a svaki je dugačak tačno koliko pravougaonik ima tačaka. Svakom rednom broju zato odgovara tačno jedna tačka, i obrnuto. Isto mesto na lestvici težina traži i ${concept("inverzna-raspodela", "Inverse transform sampling")}, čiji je ovo najčešći slučaj.</p>`],
      ["Znak na granici", `<p>Broj jednak početku pripada delu koji tu <b>počinje</b>, a ne prethodnom. Zato je uslov ${code("b <= ticket")}. Sa ${code("<")} bi prvi broj svakog dela otišao prethodnom, a za broj 0 ne bi bilo nijednog, pa bi ${code("- 1")} prekinulo program.</p>`],
      ["Kad se težine menjaju", `<p>Promena jedne težine pomera sve početke iza nje. ${concept("fenvikovo-stablo", "Fenwick tree")} i promenu i traženje radi u O(log n), pa je tada bolji izbor. Ovde su pravougaonici stalni.</p>`],
      ["Složenost", `<p><b>Vreme:</b> pravljenje O(n), poziv O(log n): za 100 pravougaonika najviše 7 koraka pretrage. <b>Memorija, O(n).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${concept("partition-point", "partition_point")} vraća koliko početaka ispunjava uslov. Prvi početak je 0, pa uvek bar jedan, i oduzimanje jedinice je bezbedno.</li><li>Brojevi tačaka su ${code("u64")}, a redni broj u pravougaoniku se pre deljenja prebaci u ${code("i32")}: najviše je 4.004.000, pa staje, a i koordinate su tog tipa.</li></ul>`],
    ],
  };

  // ---------- 4. alias ----------
  /** Ista priprema kao u Rustu; vraća i korake za prikaz. */
  function prepare(rects) {
    const n = rects.length, left = rects.map((r) => n * count(r)), height = total(left) / n;
    const columns = range(n).map((i) => ({ own: height, other: i, from: 0 })), done = Array(n).fill(false), steps = [];
    const small = range(n).filter((i) => left[i] < height), large = range(n).filter((i) => left[i] >= height);
    while (small.length) {
      const i = small.pop(), rich = large.at(-1), gap = height - left[i];
      left[rich] -= gap;
      columns[i] = { own: left[i], other: rich, from: left[rich] };
      done[i] = true;
      const poor = left[rich] < height;
      if (poor) { large.pop(); small.push(rich); }
      steps.push({ i, rich, gap, poor, left: [...left], columns: columns.map((c) => ({ ...c })), done: [...done] });
    }
    return { n, height, columns, steps, start: rects.map((r) => n * count(r)) };
  }
  const alias = {
    id: "alias", tab: "4. Alias method", name: "Alias method", file: "alias", best: true, technique: ["Alias method"], title: "Stupci iste visine, u svakom najviše dva", height: 420,
    time: "O(1)", space: "O(n)",
    lead: "Kad bi svi pravougaonici imali isto tačaka, izbor bi bio običan slučajan indeks. Zato se težine prerasporede: svaki dobije stubac iste visine, a prazan deo stupca popuni neko ko ima viška.",
    pro: "Poziv O(1): jedan slučajan broj, jedno poređenje, bez pretrage", con: "Priprema je oko pet puta duža nego kod prefiksnih zbirova, a kod je duži",
    why: [["Zašto je izabrano", "Jedino ima poziv O(1) i memoriju koja ne zavisi od veličine pravougaonika. Za 100 pravougaonika, najviše dozvoljeno, u merenju je i najbrže od rešenja koja taj ulaz izdrže."], ["Ključ", "U stupcu nikad nisu više od dva, pa je posle izbora stupca dovoljno jedno poređenje."]],
    frames(input) {
      const { rects, n: times, seed } = input, P = prepare(rects), { n, height, columns } = P, below = generator(seed), out = [], f = [], told = {}, whole = range(n).map((i) => ({ own: P.start[i], other: i, from: 0 }));
      const over = P.start.map((v, i) => [v, i]).filter(([v]) => v > height).map(([, i]) => NAME[i]);
      f.push({ out: [], cols: whole, lines: ["delića po tački: " + n, ...rects.map((r, i) => `${NAME[i]}: ${n} · ${count(r)} = ${P.start[i]}`)], hl: ["let mut left: Vec<u64> = rects.iter().map(|r| n * points_in(r)).collect();"], say: `Svaka tačka se podeli na ${n} ${plural(n, "delić", "delića", "delića")}, koliko ima pravougaonika. Tako ukupan broj delića može tačno da se podeli na ${n} ${plural(n, "stubac", "stupca", "stubaca")}, bez decimala.` });
      f.push({ out: [], cols: whole, high: over, lines: ["visina svakog stupca", `${total(P.start)} / ${n} = ${height}`, over.length ? `viška ima: ${over.join(", ")}` : "nikome ne fali"], hl: ["let height = left.iter().sum::<u64>() / n;"], say: over.length ? `Prosek je ${height}, isto koliko ima i svih tačaka. Neki stupci su viši, a neki niži od crte. Višak treba prebaciti tamo gde fali.` : `Prosek je ${height}. Svi stupci su već tačno te visine, pa nema šta da se prebacuje.` });
      P.steps.forEach((s) => {
        const cols = range(n).map((i) => (s.done[i] ? s.columns[i] : { own: s.left[i], other: i, from: 0 }));
        f.push({ out: [], cols, mark: [s.i, s.rich], lines: [`popunjava se stubac ${NAME[s.i]}`, `fali mu ${height} − ${height - s.gap} = ${s.gap}`, `daje ${NAME[s.rich]}, ostaje mu ${s.left[s.rich]}`], hl: ["left[rich] -= height - left[i];", ...(s.poor ? ["small.push(rich);"] : [])], say: `Stupcu ${NAME[s.i]} fali ${s.gap}, i to daje ${NAME[s.rich]}. ${once(told, "g", "Popunjen stubac se više ne dira, pa su u njemu najviše dva vlasnika.")} ${s.poor ? `Sada i ${NAME[s.rich]} ima manje od ${height}, pa je sledeći na redu za popunjavanje.` : `${NAME[s.rich]} ima ${s.left[s.rich] === height ? "tačno koliko treba" : "i dalje viška"}.`}` });
      });
      for (const c of range(times)) {
        const t = below(n * height), col = Math.floor(t / height), level = t % height, k = columns[col], own = level < k.own, rect = own ? col : k.other, part = own ? level : level - k.own + k.from, index = Math.floor(part / n), p = pointAt(rects[rect], index);
        f.push({ out: [...out], cols: columns, pick: [col, level], ok: own, who: rect, lines: [`poziv ${c + 1}`, `stubac ${NAME[col]}, visina ${level}`, `do visine ${k.own} je ${NAME[col]}`, own ? `${level} je manje: ${NAME[rect]}` : `${level} nije manje: ${NAME[rect]}`], hl: [own ? "if level < part.own {" : "(part.other, level - part.own + part.from)"], say: `Poziv ${c + 1}: jedan slučajan broj daje stubac ${NAME[col]} i visinu ${level} u njemu. ${own ? `To je ispod ${k.own}, pa pripada samom <b>${NAME[rect]}</b>.` : `To je u gornjem delu, koji je poklonio <b>${NAME[rect]}</b>.`} ${once(told, "p", "Drugih mogućnosti nema, pa pretraga ne treba.")}` });
        out.push(p);
        f.push({ out: [...out], cols: columns, pick: [col, level], ok: own, who: rect, hit: [rect, index], lines: [`poziv ${c + 1}`, own ? `delić ${part} pravougaonika ${NAME[rect]}` : `delić ${level} − ${k.own} + ${k.from} = ${part}`, `tačka broj ${part} / ${n} → ${index}`, `tačka ${text(p)}`], hl: ["point_at(&self.rects[rect], part / self.columns.len() as u64)"], say: `${once(told, "d", `Svaki pravougaonik ima svoje deliće numerisane od nule, a za poklonjene se zna od kog broja počinju. `)}Delić ${part} od ${NAME[rect]}, podeljen sa ${n}, daje redni broj tačke ${index}: <b>${text(p)}</b>.` });
      }
      f.push({ out: [...out], cols: columns, done: true, answer: out, lines: ["gotovo", `poziva: ${times}`, `slučajnih brojeva: ${times}`, `stubaca: ${n}`], hl: ["pub fn pick(&self) -> Vec<i32> {"], say: `Gotovo: ${calls(times)}, i svaki je bio jedan slučajan broj i jedno poređenje. Bilo bi isto i sa hiljadu pravougaonika.` });
      return f;
    },
    draw(f, { rects, n }) {
      const P = prepare(rects), U = 190 / Math.max(...P.start.map((v) => v / P.height)), floor = 390, top = floor - U, end = PX + P.n * 72;
      const m = [...plane(rects, (i) => (f.who === i ? "active" : "idle"), (i, k) => (f.hit?.[0] === i && f.hit[1] === k ? "active" : "seen")), ...panel(f.lines)];
      m.push(label("ol", 36, 338, "vraćene tačke"), ...range(n).map((i) => mark.cell("o" + i, 36 + i * 90, 348, 84, 32, f.out[i] ? text(f.out[i]) : "", { size: 13, state: i < f.out.length ? "found" : "ghost" })));
      m.push(mark.link("avg", end + 2, top, end + 14, top, { state: "active" }), label("avgt", end + 17, top + 4, P.height, { size: 12 }));
      const part = (key, i, from, v, who, state) => { const h = (v / P.height) * U; if (v > 0) m.push(mark.cell(key + i, PX + i * 72 + 1, floor - from - h, 68, h, h >= 18 ? `${NAME[who]} ${v}` : "", { size: 13, state })); return h; };
      f.cols.forEach((c, i) => {
        const tone = (own) => (f.pick ? (f.pick[0] !== i ? "dim" : f.ok === own ? "active" : "seen") : f.mark?.[0] === i ? (own ? "found" : "compare") : f.mark?.[1] === i || f.high?.includes(NAME[i]) ? "active" : own ? "idle" : "seen");
        const h = part("co", i, 0, c.own, i, tone(true));
        if (c.other !== i) part("cx", i, h, P.height - c.own, c.other, tone(false));
        m.push(label("cn" + i, PX + i * 72 + 35, floor + 18, NAME[i], { anchor: "middle", size: 13 }));
      });
      return m;
    },
    article: [
      ["Ideja", `<p>Slučajan indeks je najjeftiniji pošten izbor, ali traži iste težine. ${concept("alias-metod", "Alias method")} svaku raspodelu pretvori u takvu: n stubaca iste visine, pa jedan indeks. Cena je da u stupcu ume da bude i tuđi deo, i zato ide još jedno poređenje.</p>`],
      ["Zašto su uvek dovoljna dva po stupcu", `<p>Dok postoji neko ispod proseka, postoji i neko iznad ili tačno na njemu, jer zbir mora da ostane isti. Taj drugi može sam da popuni ceo nedostatak: ima bar ceo prosek, a fali manje od toga. Posle svakog koraka je jedan stubac gotov zauvek, pa ima najviše n − 1 koraka.</p>`],
      ["Zašto je tačno", `<p>Delovi se samo sele, nijedan se ne gubi. Pravougaonik sa w tačaka zato i na kraju ima tačno n · w delića, raspoređenih po svom i tuđim stupcima. Svaki delić ima istu šansu, svaka tačka ima n delića, pa i svaka tačka ima istu šansu. Test ne uzima uzorak, nego prođe <b>sve</b> deliće i proveri da je svaka tačka dobila tačno n.</p>`],
      ["Zašto celi brojevi", `<p>Uobičajen zapis ove metode čuva verovatnoće kao decimalne brojeve. Tada zbog zaokruživanja na kraju ume da ostane stubac kome fali poslednja cifra, i mora posebno da se obradi. Ovde je sve pomnoženo sa n i sve je celo, pa takvog ostatka nema. Najveći broj je 100 · 400.400.100, oko 40 milijardi, i zato je ${code("u64")}.</p>`],
      ["Jedan slučajan broj za stubac i visinu", `<p>Slučajna 64 bita se čitaju kao razlomak od 0 do 1. Puta n: ceo deo je stupac, a ostatak je opet razlomak, i on puta visina daje visinu. To je isti broj kao da je izvučen delić od 0 do n · visina − 1, pa podeljen visinom, samo bez skupog 64-bitnog deljenja. Prvi zapis je delio, i za velike strane, do 100 pravougaonika, nije bio brži od prefiksnih zbirova.</p>`],
      ["Složenost", `<p><b>Vreme:</b> pravljenje O(n), poziv O(1). <b>Memorija, O(n)</b>: 24 bajta po stupcu, za 100 pravougaonika oko 2,4 KB.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("partition", "partition")} jednim prolazom razdvoji one kojima fali od ostalih.</li><li>${concept("while-let", "while let")} uzima iz ${code("small")} dok ima, a u istu gomilu usput sme i da se doda.</li><li>${code("expect")} čuva pravilo iz dokaza: ako nekome fali, ${code("large")} nije prazan.</li><li>${code("&&")} i ${code("%")} u proveri odbacivanja: deljenje se računa samo kad je broj sumnjiv, a to je izuzetno retko.</li></ul>`],
    ],
  };

  // ---------- zamka ----------
  const trap = {
    id: "zamka", tab: "Zamka: površina", title: "Površina nije broj tačaka", height: 450,
    lead: "Izbor pravougaonika po površini izgleda prirodno, i za velike pravougaonike jedva odstupa. Zato greška lako promakne. Na malim se vidi odmah.",
    frames(input) {
      const { rects } = input, C = rects.map(count), S = rects.map(area), K = total(C), T = total(S), f = [], same = rects.every((_, i) => S[i] * K === C[i] * T), equal = new Set(C).size === 1;
      f.push({ lines: ["površina i broj tačaka", ...rects.map((r, i) => `${NAME[i]}: površina ${S[i]}, tačaka ${C[i]}`)], say: "Površina je širina puta visina. Tačaka je u svakom pravcu za jednu više, jer se broje obe ivice. Zato odnos ova dva broja nije isti za svaki pravougaonik." });
      f.push({ bars: 1, lines: ["šansa pravougaonika po površini", ...rects.map((r, i) => `${NAME[i]}: ${S[i]} / ${T} = ${pct(S[i] / T)}`)], say: "Ovako bi se birali po površini. Donja traka će pokazati kako treba." });
      f.push({ bars: 2, lines: ["šansa po broju tačaka", ...rects.map((r, i) => `${NAME[i]}: ${C[i]} / ${K} = ${pct(C[i] / K)}`)], say: rects.length === 1 ? "Sa jednim pravougaonikom razlike nema: on se uvek izabere. Greška se vidi tek kad ih je više." : same ? "Ovde se trake poklapaju, jer su svi pravougaonici istih mera. Greška se zato na ovakvom primeru uopšte ne vidi." : "Trake se razlikuju. Mali i uzani pravougaonici po površini dobijaju premalo, jer im je veliki deo tačaka baš na ivici." });
      f.push({ bars: 2, lines: ["šansa jedne tačke, po površini", ...rects.map((r, i) => `u ${NAME[i]}: ${pct(S[i] / T / C[i])}`)], say: `Svaka pojedinačna tačka treba da ima šansu 1 / ${K}, dakle ${pct(1 / K)}. ${same ? "Ovde je to slučajno ispunjeno i pri izboru po površini." : "Pri izboru po površini tačke iz različitih pravougaonika nemaju istu šansu."}` });
      const edge = total(rects.map((r) => count(r) - area(r)));
      f.push({ edge: true, lines: ["bez + 1 i pri izboru tačke", `nikad ne ispadnu: ${edge} od ${K}`], say: `Ko zaboravi + 1 i u drugom koraku, bira x od leve ivice do <b>ispred</b> desne, i isto tako y. Označene tačke, ${edge} od ${K}, tada ne mogu da budu izabrane nikad.` });
      f.push({ bars: 3, done: true, answer: byPrefix(input), lines: ["šansa kad su svi jednaki", ...rects.map((r, i) => `${NAME[i]}: ${pct(1 / rects.length)}, a treba ${pct(C[i] / K)}`)], say: "Još jedna prečica: slučajan pravougaonik, svaki sa istom šansom, pa slučajna tačka u njemu. Tada tačke iz manjeg pravougaonika ispadaju češće od tačaka iz većeg." + (equal ? " Ovde se to ne vidi, jer svi imaju isto tačaka." : "") });
      return f;
    },
    draw(f, { rects }) {
      const line = (key, y, name, value) => strip(key, y, name, rects.map((r, i) => ({ t: NAME[i], short: NAME[i], v: value(r), state: i % 2 ? "seen" : "idle" })));
      return [...plane(rects, () => "idle", (i, k, p) => (f.edge && (p[0] === rects[i][2] || p[1] === rects[i][3]) ? "compare" : "seen")), ...panel(f.lines),
        ...(f.bars >= 1 ? line("a", 342, f.bars === 3 ? "svi jednako" : "po površini", f.bars === 3 ? () => 1 : area) : []), ...(f.bars >= 2 ? line("c", 412, "po broju tačaka, kako treba", count) : [])];
    },
    article: [
      ["Koliko se greši", `<p>Za kvadrat strane s površina je s², a tačaka je (s + 1)². Za s = 1 to je 1 prema 4, za s = 10 je 100 prema 121, a za s = 2.000 razlika je jedan promil. Na velikim pravougaonicima se greška zato ne vidi u nekoliko hiljada izvlačenja.</p>`],
      ["Kad površina jeste prava težina", `<p>Kad se traži tačka sa <b>decimalnim</b> koordinatama. Tada ivica nema površinu i ništa joj ne pripada, kao u zadatku ${problem("0478", "generate_random_point_in_a_circle", "zadatak", "Generate Random Point in a Circle")}. Ovde su ishodi celi i mogu da se prebroje, pa se broje.</p>`],
      ["Kako proveriti bez uzorka", `<p>Pošto je ishod određen jednim celim brojem, dovoljno je proći sve njegove vrednosti i prebrojati svaku tačku. Pošteno je tačno kad sve dobiju isti broj. Tu nema sreće ni tolerancije, a mali pravougaonici su bolji test od velikih.</p>`],
      ["Ista zamka drugde", `<p>Broj dana između dva datuma, sa oba kraja, je razlika plus jedan. Broj strana od 10. do 20. je jedanaest. Kad god se broje članovi, a ne razmaci, ide + 1.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 497, title: "Random Point in Non-overlapping Rectangles", difficulty: "Srednje", url: "https://leetcode.com/problems/random-point-in-non-overlapping-rectangles/",
    meta: {
      date: "2026-12-30",
      card: "izbor-po-tezini",
      summary: "Klasa koja iz zadatih pravougaonika vraća slučajnu tačku sa celim koordinatama, svaku sa istom šansom.",
      topics: ["Array", "Math", "Random numbers"],
      techniques: ["Alias method", "Binary search", "Inverse transform sampling", "Prefix sums", "Reservoir sampling"],
      structures: ["Vec"],
      rust: ["extend", "impl and methods", "let else", "partition", "partition_point", "while let", "wrapping_add", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "rects", label: "pravougaonici", size: 40 }, { id: "n", label: "poziva", size: 3 }, { id: "seed", label: "seme", size: 7 }],
      presets: [
        { label: "Mali, širok i uzan", values: { rects: "0,0,1,1; 3,0,8,3; 0,3,1,7", n: "3", seed: "535" } },
        { label: "LeetCode primer", values: { rects: "-2,-2,1,1; 2,2,4,6", n: "3", seed: "4" } },
        { label: "Jedan pravougaonik", values: { rects: "0,0,5,3", n: "2", seed: "2" } },
        { label: "Četiri, vrlo različita", values: { rects: "0,0,7,4; 9,0,10,1; 9,3,10,4; 0,6,12,7", n: "4", seed: "9" } },
        { label: "Isti broj tačaka", values: { rects: "0,0,2,3; 4,0,6,3; 8,0,11,2", n: "3", seed: "5" } },
      ],
      parse(q) {
        const rects = q.rects.replace(/−/g, "-").replace(/[[\]]/g, " ").split(";").map((s) => s.trim()).filter(Boolean).map((s) => s.split(/[,\s]+/).filter(Boolean));
        if (!rects.length || rects.length > MAX_RECTS) throw new Error(`pravougaonici: za prikaz od 1 do ${MAX_RECTS}, razdvojenih tačkom i zarezom.`);
        for (const r of rects) if (r.length !== 4 || r.some((t) => !/^-?\d{1,3}$/.test(t))) throw new Error("pravougaonici: svaki ima četiri cela broja, na primer 0,0,1,1.");
        const R = rects.map((r) => r.map((t) => Number(t) || 0));
        for (const [a, b, x, y] of R) if (a >= x || b >= y) throw new Error("pravougaonici: prvo donji levi ugao, pa gornji desni, i strane duže od nule.");
        for (const i of range(R.length)) for (const j of range(i)) if (!(R[i][2] < R[j][0] || R[j][2] < R[i][0] || R[i][3] < R[j][1] || R[j][3] < R[i][1])) throw new Error(`pravougaonici ${NAME[j]} i ${NAME[i]} imaju zajedničku tačku.`);
        const span = (lo, hi) => Math.max(...R.map((r) => r[hi])) - Math.min(...R.map((r) => r[lo]));
        if (span(0, 2) > SPAN_X || span(1, 3) > SPAN_Y) throw new Error(`pravougaonici: da bi stali na sliku, svi zajedno najviše ${SPAN_X} po širini i ${SPAN_Y} po visini.`);
        if (!/^[1-9]$/.test(q.n.trim()) || Number(q.n) > MAX_N) throw new Error(`poziva: za prikaz od 1 do ${MAX_N}.`);
        if (!/^\d{1,6}$/.test(q.seed.trim())) throw new Error("seme: ceo broj od 0 do 999999.");
        return { rects: R, n: Number(q.n), seed: Number(q.seed) };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), rects = [], want = 1 + r(MAX_RECTS), dx = r(40) - 20, dy = r(40) - 20;
        for (let tries = 0; rects.length < want && tries < 60; tries++) {
          const a = r(SPAN_X), b = r(SPAN_Y), x = a + 1 + r(SPAN_X - a), y = b + 1 + r(SPAN_Y - b), big = rects.length === 0 && want > 1 && (x - a > 7 || y - b > 5);
          if (!big && rects.every((q) => x < q[0] || q[2] < a || y < q[1] || q[3] < b)) rects.push([a, b, x, y]);
        }
        return { rects: (rects.length ? rects : [[0, 0, 1, 1]]).map(([a, b, x, y]) => [a + dx, b + dy, x + dx, y + dy]), n: 1 + r(MAX_N), seed: r(1e6) };
      },
      /** Tačke su slučajne, pa se proverava broj i pripadnost; iste vrednosti kao u Rustu čuva test page_example. */
      valid: ({ rects, n }, got) => got.length === n && got.every(([u, v]) => Number.isInteger(u) && Number.isInteger(v) && rects.some(([a, b, x, y]) => a <= u && u <= x && b <= v && v <= y)),
    },
    scenes: [task, list, reservoir, prefix, alias, trap],
    compare: {
      nLabel: "broj pravougaonika",
      layouts: [["small", "pick, strane do 10"], ["large", "pick, strane do 2.000"], ["skewed", "pick, jedan ogroman, ostali 1 × 1"], ["build", "samo pravljenje"], ["session", "pravljenje i 10.000 poziva"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. U prva tri rasporeda se meri samo <code>pick</code>, zajedno sa pravljenjem i oslobađanjem vraćenog <code>Vec</code>-a. Zadatak dozvoljava do 100 pravougaonika; 1.000 i 10.000 pokazuju kuda odnosi idu. Spisak svih tačaka se za velike strane meri samo sa jednim pravougaonikom, zbog memorije.",
      verdictTitle: "Izabrano: Alias method",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const t = (v) => (v < 1e3 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1e3)} µs` : `${r1(v / 1e6)} ms`);
        const N = 100, p = at("large", N), b = at("build", N), s = at("session", N), sm = at("small", N), far = at("large", 10000), ten = at("large", 10);
        const names = { all_points: "spisak", reservoir: "rezervoar", prefix_sums: "prefiksni zbirovi" }, kinds = { small: "strane do 10", large: "strane do 2.000", skewed: "jedan ogroman", session: "pravljenje i 10.000 poziva" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((k) => row[k] != null && row[k] < row.alias * 0.95).map((k) => `<li>${names[k]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[k])} prema ${t(row.alias)}</li>`)));
        const gain = p.prefix_sums - p.alias, pay = gain > 0 ? Math.ceil((b.alias - b.prefix_sums) / gain) : null;
        return `<p>Od rešenja koja izdrže najveći ulaz jedino ima poziv O(1). Za ${N} velikih pravougaonika jedan ${code("pick")} traje ${t(p.alias)}, prema ${t(p.prefix_sums)} za prefiksne zbirove. Sa pravljenjem i 10.000 poziva je ukupno ${t(s.alias)} prema ${t(s.prefix_sums)}.</p>
        <ul><li><b>Zašto ne prefiksni zbirovi:</b> razlika nije velika, a kod im je za trećinu kraći. Za 10 pravougaonika je ${t(ten.prefix_sums)} prema ${t(ten.alias)}. Sa brojem pravougaonika razlika raste: za 10.000, van granica zadatka, ${t(far.prefix_sums)} prema ${t(far.alias)}. U svom programu, sa malo težina, ovo je sasvim dobar izbor.</li>
        <li><b>Priprema se vraća polako:</b> za ${N} pravougaonika traje ${t(b.alias)} prema ${t(b.prefix_sums)}${pay ? `, pa se isplati tek posle oko ${num(pay)} poziva` : ""}.</li>
        <li><b>Zašto ne rezervoar:</b> ${t(p.reservoir)} po pozivu za ${N} pravougaonika, jer za svaki baca posebno. Vredi samo kad pripreme ne sme da bude.</li>
        <li><b>Zašto ne spisak:</b> poziv mu je za male pravougaonike najkraći, ${t(sm.all_points)} prema ${t(sm.alias)} za njih ${N}. Ali najveći ulaz bi zauzeo 3,2 GB, pa ne ispunjava ograničenja.</li>
        <li><b>Bez pretrage, samo redom oduzimanje:</b> jedan slučajan broj, pa broj po broj tačaka dok se ne potroši. Za 10 pravougaonika ${t(ten.scan)}, a za ${N} ${t(p.scan)}. To je varijanta prefiksnih zbirova, i nema svoju scenu.</li>
        <li><b>Gde izabrano gubi</b> (više od 5 %, van samog pravljenja):${loses.length ? `<ul>${loses.join("")}</ul>` : " ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Četiri rešenja uporedo", `
          <table><thead><tr><th>rešenje</th><th>pravljenje</th><th>poziv</th><th>slučajnih brojeva po pozivu</th><th>memorija pored ulaza</th></tr></thead><tbody>
          <tr><td>spisak tačaka</td><td>O(K)</td><td>O(1)</td><td>1</td><td>do 3,2 GB</td></tr>
          <tr><td>rezervoar</td><td>ništa</td><td>O(n)</td><td>n</td><td>ništa</td></tr>
          <tr><td>prefiksni zbirovi</td><td>O(n)</td><td>O(log n)</td><td>1</td><td>8 bajtova po pravougaoniku</td></tr>
          <tr><td>Alias method</td><td>O(n)</td><td>O(1)</td><td>1</td><td>24 bajta po pravougaoniku</td></tr></tbody></table>
          <p>Uz brojeve po pozivu ide i vrlo redak ponovljen pokušaj, kad slučajan broj padne u višak koji ne može ravno da se podeli.</p>`],
        ["Zašto razlika nije veća", `
          <p>Za 100 pravougaonika binarna pretraga ima 7 koraka kroz osamsto bajtova, sve u najbližem kešu. Ostatak poziva je isti za sve: slučajan broj, deljenje širinom, i mali ${code("Vec")} koji potpis traži. Koliko to košta, vidi se po vremenu za jedan pravougaonik, gde nema šta da se bira. O(1) prema O(log n) zato ovde znači nekoliko nanosekundi, a ne red veličine.</p>`],
        ["Kako izabrati u stvarnom programu", `
          <ul><li><b>Do nekoliko desetina težina</b>, server prema jačini ili varijanta oglasa: prefiksni zbirovi, ili samo redom oduzimanje.</li>
          <li><b>Mnogo težina koje se ne menjaju, i mnogo izbora</b>: Alias method.</li>
          <li><b>Težine se često menjaju</b>: ${concept("fenvikovo-stablo", "Fenwick tree")}. I zbirovi i stupci bi se pravili iznova posle svake promene.</li>
          <li><b>Podaci samo prolaze</b>: rezervoar sa težinama.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0398", "random_pick_index", "zadatak", "Random Pick Index")} bira među jednakima, ali samo iz jedne grupe. ${problem("0382", "linked_list_random_node", "zadatak", "Linked List Random Node")} je rezervoar bez težina. U ${problem("0478", "generate_random_point_in_a_circle", "zadatak", "Generate Random Point in a Circle")} tačaka ima beskonačno, pa se umesto brojanja računa površina.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Redom oduzimanje umesto binarne pretrage.</b> Izmereno je iznad.</li>
          <li><b>Odbacivanje iz velikog pravougaonika</b> koji pokriva sve ostale. Pošteno je, ali koordinate idu do milijardu, pa bi dva mala pravougaonika na suprotnim krajevima tražila previše pokušaja.</li>
          <li><b>Dva slučajna broja</b>, jedan za pravougaonik, a drugi za tačku. Ispravno je, samo troši jedan broj više.</li></ul>`],
      ],
    },
  });
})();
