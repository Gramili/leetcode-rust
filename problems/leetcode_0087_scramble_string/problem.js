// Scramble String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const code = (t) => `<code>${t}</code>`;
  const q = (t) => code(`"${esc(t)}"`);
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const calls = (n) => `${n.toLocaleString("sr-Latn")} ${plural(n, "poziv", "poziva", "poziva")}`;
  const splits = (n) => `${n} ${plural(n, "podela", "podele", "podela")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const sorted = (t) => [...t].sort().join("");

  // ---------- zajedničko crtanje ----------
  const X0 = 24, SX = 84, P = 54, S = 46, YA = 34, YB = 118;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 15, ...o });
  /**
   * Dva teksta jedan ispod drugog. `at` je [i, j, n], deo o kome je reč, a `cut` je [k, zamena].
   * Levi deo prvog teksta je plav, desni narandžast, a iste boje imaju i mesta u drugom gde treba da se nađu.
   */
  function pair({ a, b }, { at, cut, verdict }) {
    const [i0, j0, n] = at, out = [label("s1", X0, YA + 29, "s1"), label("s2", X0, YB + 29, "s2")];
    const look = (inside, left) => (!inside ? "dim" : verdict === "yes" ? "found" : verdict === "no" ? "ghost" : !cut ? "idle" : left ? "active" : "compare");
    range(a.length).forEach((i) => out.push(mark.cell("a" + i, SX + i * P, YA, S, S, a[i], { size: 21, state: look(i >= i0 && i < i0 + n, cut && i < i0 + cut[0]) })));
    range(b.length).forEach((j) => out.push(mark.cell("b" + j, SX + j * P, YB, S, S, b[j], { size: 21, state: look(j >= j0 && j < j0 + n, cut && (cut[1] ? j >= j0 + n - cut[0] : j < j0 + cut[0])) })));
    if (cut && !verdict) {
      const [k, swap] = cut, mid = (from, len) => SX + (from + len / 2) * P - (P - S) / 2;
      out.push(mark.link("L", mid(i0, k), YA + S + 4, mid(swap ? j0 + n - k : j0, k), YB - 5, { arrow: true, state: "active" }));
      out.push(mark.link("R", mid(i0 + k, n - k), YA + S + 4, mid(swap ? j0 : j0 + k, n - k), YB - 5, { arrow: true, state: "compare" }));
    }
    return out;
  }
  const part = ({ a, b }, [i, j, n]) => [a.slice(i, i + n), b.slice(j, j + n)];

  // ---------- 0. zadatak ----------
  /** Sve što može da nastane od reči, po pravilima zadatka; služi i za proveru odgovora. */
  const known = new Map();
  function reachable(word) {
    if (known.has(word)) return known.get(word);
    const out = new Set([word]);
    for (let k = 1; k < word.length; k++) for (const x of reachable(word.slice(0, k))) for (const y of reachable(word.slice(k))) { out.add(x + y); out.add(y + x); }
    known.set(word, out);
    return out;
  }
  /** Jedno stablo podela koje od a pravi b, ili null. */
  function plan(a, b) {
    if (a === b) return { a, b };
    for (let k = 1; k < a.length; k++) for (const swap of [false, true]) {
      const bl = swap ? b.slice(b.length - k) : b.slice(0, k), br = swap ? b.slice(0, b.length - k) : b.slice(k);
      if (reachable(a.slice(0, k)).has(bl) && reachable(a.slice(k)).has(br)) return { a, b, k, swap, left: plan(a.slice(0, k), bl), right: plan(a.slice(k), br) };
    }
    return null;
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250,
    lead: "Reč se podeli na dva neprazna dela, delovi po želji zamene mesta, pa se isto uradi sa svakim delom posebno, sve do pojedinačnih slova. Može li tako od <code>s1</code> da nastane <code>s2</code>?",
    frames({ a, b }) {
      const f = [{ word: [...a].map((_, i) => i), cut: null, say: `Reč ${q(a)} treba pretvoriti u ${q(b)}. ${a.length > 1 ? "Može da se podeli na bilo kom mestu, ali oba dela moraju da imaju bar jedno slovo." : "Od jednog slova nema šta da se deli, pa je dovoljno uporediti."}` }];
      const answer = reachable(a).has(b), same = sorted(a) === sorted(b);
      if (answer) {
        // Podele se primenjuju jedna po jedna; word je spisak mesta slova iz a u trenutnom redosledu.
        let word = range(a.length);
        const go = (p, from) => {
          if (!p.k) return;
          const n = p.a.length, l = word.slice(from, from + p.k), r = word.slice(from + p.k, from + n);
          f.push({ word: [...word], from, n, k: p.k, say: `Deo ${q(p.a)} se deli na ${q(p.a.slice(0, p.k))} i ${q(p.a.slice(p.k))}.${p.swap ? " Delovi će zameniti mesta." : " Ovog puta ostaju gde jesu."}` });
          if (p.swap) { word = [...word.slice(0, from), ...r, ...l, ...word.slice(from + n)]; f.push({ word: [...word], from, n, k: n - p.k, flip: true, say: `Posle zamene reč glasi ${q(word.map((i) => a[i]).join(""))}. Od sada se svaki deo sređuje za sebe, i slova više ne mogu da pređu iz jednog u drugi.` }); }
          go(p.swap ? p.right : p.left, from); go(p.swap ? p.left : p.right, from + (p.swap ? n - p.k : p.k));
        };
        go(plan(a, b), 0);
        f.push({ word, done: "found", answer: "true", say: `Dobijeno je ${q(b)}, dakle odgovor je ${code("true")}. Dovoljno je da postoji jedan takav niz podela.` });
      } else {
        f.push({ word: range(a.length), target: true, say: same ? `Obe reči imaju <b>ista slova</b>. To je neophodno, jer podele i zamene ne dodaju i ne brišu slova. Ali nije dovoljno, i to je glavna zamka ovog zadatka.` : `Reči nemaju ista slova. Podele i zamene ne dodaju i ne brišu slova, pa odgovor ne može da bude „da“.` });
        if (same) f.push({ word: range(a.length), target: true, say: `Od ${q(a)} po pravilima može da nastane ${reachable(a).size} ${plural(reachable(a).size, "različita reč", "različite reči", "različitih reči")}. ${q(b)} nije među njima: gde god da se napravi prva podela, neki deo bi morao da sadrži slova kojih u njemu nema, ili da se dalje složi na nemoguć način.` });
        f.push({ word: range(a.length), target: true, done: "compare", answer: "false", say: `Odgovor je ${code("false")}.` });
      }
      return f;
    },
    draw(f, { a, b }) {
      const x0 = W / 2 - (a.length * P - (P - S)) / 2;
      return [label("s1", 60, 73, f.word.some((v, i) => v !== i) ? "sada" : "s1"), label("s2", 60, 183, "s2"),
        ...f.word.map((v, i) => mark.cell("a" + v, x0 + i * P, 44, S, S, a[v], { size: 21, state: f.done ?? (f.k == null ? "idle" : i < f.from || i >= f.from + f.n ? "dim" : (i < f.from + f.k) !== !!f.flip ? "active" : "compare") })),
        ...[...b].map((c, i) => mark.cell("b" + i, x0 + i * P, 154, S, S, c, { size: 21, state: f.done ?? "seen" }))];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli voz od vagona sa slovima. Na jednom mestu ga raskačiš, i dva dela mogu da zamene mesta. Posle toga je veza između njih <b>trajna</b>: dalje se svaki deo sređuje za sebe, opet jednim raskačivanjem, i tako do pojedinačnih vagona. Pitanje je da li tako može da se dobije traženi redosled.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>s1 = "great", s2 = "rgeat"  ->  true
s1 = "abcde", s2 = "caebd"  ->  false
s1 = "a",     s2 = "a"      ->  true</pre>`],
      ["Kako nastaje „rgeat“", `
        <pre>great  ->  gr | eat        podela, bez zamene
gr     ->  g | r   ->  rg  podela, sa zamenom
eat    ->  ostaje
rgeat</pre>
        <p>Zamena je dozvoljena na svakom nivou, ali nije obavezna.</p>`],
      ["Glavna zamka: ista slova nisu dovoljna", `
        <p>Dva ili tri različita slova mogu da se dovedu u bilo koji redosled. Sa četiri to prestaje da važi: od 24 redosleda reči <code>abcd</code> nemoguća su dva, <code>bdac</code> i <code>cadb</code>. U njima nijedna dva slova koja su bila susedna nisu ostala jedno do drugog, pa nema od čega da se počne.</p>
        <p>Sa dužinom se odnos brzo kvari: od pet različitih slova može da nastane 90 od 120 redosleda, a od šest 394 od 720.</p>`],
      ["Druga zamka: podela nije proizvoljan raspored", `
        <p>Iz prve podele nastaju dva dela koja se više nikad ne mešaju. Ne može se jedno slovo iz levog dela kasnije ubaciti u desni. Ko to previdi, svede zadatak na poređenje slova i dobije „da“ tamo gde treba „ne“.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Reči su iste dužine</b>, od 1 do 30 slova, pa to ne mora da se proverava.</li>
        <li><b>Samo mala engleska slova.</b> Zato slovo može da bude redni broj od 0 do 25.</li>
        <li><b>Najviše 30.</b> Premalo da bi veličina tabele bila problem, a previše za isprobavanje svega. Usput, skup mesta u reči staje u bitove jednog <code>u32</code>.</li></ul>`],
      ["Četiri puta do odgovora", `
        <ol><li>isprobaj svaku podelu, sa zamenom i bez nje;</li>
        <li>isto, ali preskoči podele u kojima se slova ne poklapaju;</li>
        <li>isto, uz pamćenje već nađenih odgovora;</li>
        <li>bez rekurzije, od kratkih delova ka dugim, sa skupovima mesta u bitovima.</li></ol>`],
    ],
  };

  // ---------- rekurzija za prva tri rešenja ----------
  const MAX = 30;
  /** Jedna pretraga za tri rešenja; razlikuju se po tome da li proveravaju slova (prune) i da li pamte (memo). */
  function search(input, { prune, memo, hl }) {
    const { a, b } = input, f = [], stack = [], failed = new Map(), first = tick();
    let count = 0, skipped = 0, reads = 0, shown = 0;
    const snap = (o) => { if (f.length < MAX) { f.push({ stack: stack.map((s) => [...s]), failed: [...failed.values()], count, ...o }); shown = count; } };
    const rec = (i, j, n) => {
      count++;
      const at = [i, j, n], [x, y] = part(input, at), key = String(at);
      stack.push(at);
      const leave = (r) => { stack.pop(); return r; };
      if (memo && failed.has(key)) { const [, , , r] = failed.get(key); reads++; snap({ at, verdict: r ? "yes" : "no", read: key, hl: hl.read, say: `Pitanje ${q(x)} → ${q(y)} je već postavljeno, i odgovor je bio „${r ? "da" : "ne"}“. Samo se <b>pročita</b>. Do istog para se stiglo drugim podelama, ali odgovor ne zavisi od toga kako se do njega stiglo.` }); return leave(r); }
      const save = (r) => { if (memo) failed.set(key, [i, j, n, r]); };
      if (x === y) { save(true); snap({ at, verdict: "yes", hl: hl.equal, say: first("eq") ? `${q(x)} i ${q(y)} su isti, pa je odgovor „da“ bez ijedne podele.` : `${q(x)} je već isto.` }); return leave(true); }
      if (n === 1) { save(false); snap({ at, verdict: "no", hl: hl.equal, say: first("one") ? `Jedno slovo ne može da se podeli, a ${q(x)} nije ${q(y)}. Petlja nema nijedan korak, pa je odgovor „ne“.` : `${q(x)} nije ${q(y)}.` }); return leave(false); }
      let bad = 0;
      for (let k = 1; k < n; k++) for (const swap of [false, true]) {
        const jl = swap ? j + n - k : j, jr = swap ? j : j + k, left = a.slice(i, i + k), right = a.slice(i + k, i + n);
        if (prune && sorted(left) !== sorted(b.slice(jl, jl + k))) {
          bad++; skipped++;
          if (first("skip" + swap)) snap({ at, cut: [k, swap], hl: hl.skip, say: swap ? `Sa zamenom bi ${q(left)} morao da postane ${q(b.slice(jl, jl + k))}, kraj drugog dela. Ni tu se slova ne poklapaju.` : `Podela ${q(left)} | ${q(right)}, bez zamene. Levi deo bi morao da postane ${q(b.slice(jl, jl + k))}, a slova nisu ista. Grana se preskače pre ijednog poziva.` });
          continue;
        }
        snap({ at, cut: [k, swap], hl: swap ? hl.swap : hl.keep, say: first("split" + swap) ? (swap ? `Ista podela, ali <b>sa zamenom</b>: levi deo ${q(left)} treba da se nađe na kraju, kao ${q(b.slice(jl, jl + k))}, a desni ${q(right)} na početku, kao ${q(b.slice(jr, jr + n - k))}. Dužine moraju da se slažu, pa je granica u drugoj reči na drugom mestu.` : `Podela ${q(left)} | ${q(right)}, <b>bez zamene</b>. ${prune ? "Slova se poklapaju, pa se pita dalje:" : "Pita se"} da li ${q(left)} može da postane ${q(b.slice(jl, jl + k))}, i ${q(right)} da postane ${q(b.slice(jr, jr + n - k))}.`) : `${q(left)} | ${q(right)}, ${swap ? "sa zamenom" : "bez zamene"}: ${q(left)} → ${q(b.slice(jl, jl + k))} i ${q(right)} → ${q(b.slice(jr, jr + n - k))}.` });
        if (rec(i, jl, k) && rec(i + k, jr, n - k)) { save(true); snap({ at, verdict: "yes", hl: swap ? hl.swap : hl.keep, say: `Oba dela su uspela, pa i ${q(x)} može da postane ${q(y)}. Ostale podele se ne gledaju.${memo ? " I „da“ se zapisuje." : ""}` }); return leave(true); }
      }
      save(false);
      snap({ at, verdict: "no", hl: hl.fail, say: bad === 2 * (n - 1) ? `Za ${q(x)} → ${q(y)} nijedna od ${2 * (n - 1)} mogućnosti ne prolazi proveru slova. Odgovor je „ne“, bez ijednog novog poziva.${memo ? " Zapisuje se." : ""}` : `Sve podele za ${q(x)} → ${q(y)} su isprobane i nijedna ne uspeva.${memo ? " Odgovor „ne“ se <b>zapisuje</b>." : ""}` });
      return leave(false);
    };
    const r = rec(0, 0, a.length), rest = count - shown;
    if (rest > 0) f.push({ at: [0, 0, a.length], stack: [], failed: [...failed.values()], count, hl: hl.keep, say: `Dalje ide na isti način, još ${calls(rest)}. Ovde se preskače pravo na kraj.` });
    return { f, r, count, skipped, reads, failed };
  }
  function drawSearch(f, input, memo) {
    const out = [label("c", W - X0, 24, `poziva: ${f.count}`, { anchor: "end" }), ...pair(input, f), label("o", X0, 206, "otvoreni pozivi")];
    f.stack.forEach((s, d) => out.push(mark.cell("o" + d, X0 + d * 119, 216, 112, 32, part(input, s).join(" → "), { size: s[2] > 5 ? 11.5 : 13, state: d === f.stack.length - 1 ? (f.verdict === "yes" ? "found" : "active") : "seen" })));
    if (memo) {
      out.push(label("m", X0, 284, `zapisano odgovora: ${f.failed.length}, zeleno „da“, isprekidano „ne“`));
      f.failed.slice(-12).forEach((s) => { const i = f.failed.indexOf(s) - Math.max(0, f.failed.length - 12); out.push(mark.cell("m" + s.slice(0, 3), X0 + (i % 6) * 119, 294 + Math.floor(i / 6) * 38, 112, 30, part(input, s).join(" → "), { size: s[2] > 5 ? 11.5 : 13, state: f.read === String(s.slice(0, 3)) ? "active" : s[3] ? "found" : "ghost" })); });
    }
    return out;
  }
  const finish = (s, input, hl, say) => [...s.f, { at: [0, 0, input.a.length], verdict: s.r ? "yes" : "no", stack: [], failed: [...s.failed.values()], count: s.count, answer: String(s.r), hl, say }];

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Isprobaj svaku podelu, sa zamenom i bez nje", height: 270, fromLeft: true,
    time: "O(5ⁿ)", space: "O(n)",
    lead: "Pravilo zadatka je rekurzivno, pa može doslovno da se prepiše: za svako mesto podele postavi isto pitanje za dva kraća para.",
    pro: "Prepisano pravilo zadatka, pa se lako proverava da je tačno", con: "Za 30 slova ne bi završila nikad",
    why: [["Prednost", "Iz nje se vidi ceo zadatak, i služi kao provera ostalih rešenja na kratkim rečima."], ["Mana", "Isti par delova ispituje ogroman broj puta."]],
    frames(input) {
      const s = search(input, { hl: { equal: ["if a == b {"], keep: ["let kept = same(left"], swap: ["kept || (same(left"], fail: ["(1..n).any(|k| {"] } });
      return finish(s, input, ["same(s1.as_bytes(), s2.as_bytes())"], `Odgovor je ${code(s.r)}, posle ${calls(s.count)}. ${s.count > 60 ? "Reč ima samo " + input.a.length + " slova, a broj poziva već izmiče." : "Reč je kratka ili se odgovor brzo našao, pa se slabost još ne vidi."}`);
    },
    draw: (f, input) => drawSearch(f, input),
    article: [
      ["Ideja", `
        <p>Neka je <code>a</code> deo prve reči, a <code>b</code> deo druge, iste dužine n. Ako su jednaki, gotovo je. Ako nisu, mora da postoji prva podela, na nekom mestu k. Za nju ima samo dve mogućnosti:</p>
        <ul><li><b>bez zamene:</b> prvih k slova od <code>a</code> postaje prvih k slova od <code>b</code>, a ostatak postaje ostatak;</li>
        <li><b>sa zamenom:</b> prvih k slova od <code>a</code> postaje <b>poslednjih</b> k slova od <code>b</code>, a ostatak postaje početak.</li></ul>
        <p>Svaka mogućnost su dva ista, ali manja pitanja. To je ${concept("rekurzija", "rekurzija")} u najčistijem obliku.</p>`],
      ["Zašto je tačno", `
        <p>Program ne pogađa, nego prolazi kroz <b>sve</b> prve podele, a za svaku kroz sve sledeće. Ako postoji bilo kakav niz podela koji daje drugu reč, on negde počinje, i taj početak je među isprobanim. Ako ne postoji, svaka grana negde dođe do dva različita slova.</p>
        <p>Delovi su uvek kraći od celine, jer k ide od 1 do n − 1. Zato rekurzija sigurno staje.</p>`],
      ["Zamka: granica u drugoj reči", `
        <p>Kod zamene se prva reč seče posle k slova, a druga posle <b>n − k</b>. Levi deo ima k slova i mora da se uporedi sa isto toliko, a ta slova su sada na kraju. Najčešća greška je da se i tu stavi k. Na delovima jednake dužine to prođe neprimećeno.</p>`],
      ["Koliko to košta", `
        <p>Poziv za dužinu n postavi po dva pitanja za svaku podelu, sa zamenom i bez nje, i svako ima dva dela. Kad se to sabere, svako dodato slovo povećava posao do <b>pet puta</b>, dakle O(5ⁿ). Za 30 slova je to broj od 21 cifre.</p>
        <p>U praksi je manje, jer <code>&&</code> ne postavlja drugo pitanje ako je prvo palo. Ipak, broj poziva i tako raste eksponencijalno.</p>`],
      ["Odakle toliko poziva", `
        <p>Različitih pitanja uopšte nema mnogo. Deo prve reči je određen početkom i dužinom, a deo druge još jednim početkom. Za 30 slova je to najviše 9.455 parova. Sve preko toga je ponavljanje, i to je mesto gde sledeća rešenja štede.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Delovi se prenose kao ${concept("isecak", "isečci")} <code>&[u8]</code>: adresa i dužina, bez kopiranja slova.</li>
        <li><code>split_at(k)</code> vraća oba dela odjednom, pa se granica piše na jednom mestu.</li>
        <li><code>(1..n).any(…)</code> staje čim neka podela uspe. Za n = 1 opseg je prazan i vraća <code>false</code>, pa jedno slovo nije poseban slučaj (${concept("any-i-all", "any i all")}).</li>
        <li><code>==</code> nad isečcima poredi dužinu, pa sadržaj.</li></ul>`],
    ],
  };

  // ---------- 2. provera slova ----------
  const balance = {
    id: "slova", tab: "2. Provera slova", name: "Provera slova", file: "letter_balance", title: "U podelu uđi samo ako delovi imaju ista slova", height: 270, fromLeft: true,
    time: "O(5ⁿ)", space: "O(n)",
    lead: "Mešanje ne menja slova. Zato deo koji treba da postane drugi mora da ima tačno ista slova, a to se proverava mnogo brže nego samo pitanje.",
    pro: "Na običnim rečima odseče skoro sve, uz nekoliko redova koda", con: "Kad se slova mnogo ponavljaju, odsecanje popušta i vreme opet raste eksponencijalno",
    why: [["Prednost", "Na običnim rečima do desetak slova najbrže od svih, a nema nikakve tabele."], ["Mana", "Najgori slučaj je i dalje eksponencijalan, pa za 30 slova nema garancije."]],
    frames(input) {
      const s = search(input, { prune: true, hl: { equal: ["if a == b {"], keep: ["kept += weight", "kept == 0 && keeps()"], swap: ["swapped += weight", "let swaps = || {"], skip: ["kept == 0 && keeps()"], fail: ["(1..n).any(|k| {"] } });
      return finish(s, input, ["same(s1.as_bytes(), s2.as_bytes())"], `Odgovor je ${code(s.r)}, posle ${calls(s.count)}. Provera slova je preskočila ${splits(s.skipped)}.`);
    },
    draw: (f, input) => drawSearch(f, input),
    article: [
      ["Ideja", `
        <p>Pre nego što se postavi skupo pitanje „može li ovaj deo da postane onaj“, postavi se jeftino: „imaju li ista slova“. Ako je odgovor „ne“, skupo pitanje ne treba ni postavljati. To je ${concept("odsecanje", "odsecanje")}.</p>
        <p>Dovoljno je proveriti levi deo. Ako cele reči imaju ista slova, i levi delovi takođe, onda i desnima ostaje isto.</p>`],
      ["Provera bez ponovnog brojanja", `
        <p>Prosto rešenje bi za svako k iznova brojalo slova u oba dela. Ovde se vodi samo <b>razlika</b>: slova početka prve reči se dodaju, a slova druge oduzimaju. Za sledeće k u oba dela ulazi po jedno novo slovo, pa je to jedno sabiranje i jedno oduzimanje. Kad je razlika nula, slova su ista.</p>
        <p>Vode se dve razlike, jer se početak prve reči poredi i sa početkom druge (bez zamene) i sa njenim krajem (sa zamenom).</p>`],
      ["Svih 26 brojača u jednom broju", `
        <p>Razlika bi mogla da bude niz od 26 brojeva. Ovde je to jedan <code>i128</code>: slovu a pripadaju četiri najniža bita, slovu b sledeća četiri, i tako redom. Dodavanje slova je sabiranje jedinice na pravom mestu, a provera „da li su svi brojači nula“ je jedno poređenje.</p>
        <p>U četiri bita staje do 15, a slova može da bude i 30. Tada prelazak u susedni brojač može da prevari: sedamnaest slova b teži isto kao šesnaest slova a i jedno c. To <b>ne kvari odgovor</b>. Provera samo odlučuje da li se ulazi u granu, a grana posle toga sama utvrdi da ne može. Greška u drugom smeru, da se preskoči dobra podela, nije moguća: ista slova uvek daju nulu.</p>`],
      ["Zašto granica ostaje O(5ⁿ)", `
        <p>Provera pomaže onoliko koliko su slova različita. Kad ih je malo i ponavljaju se, mnogi delovi imaju ista slova, a ipak ne mogu da se slože. Tada pretraga opet ulazi u isto pitanje sa raznih strana.</p>
        <p>U merenju se to vidi na rasporedu „teški blokovi“: do desetak slova je ovo rešenje najbrže, a onda linija naglo krene naviše.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(5ⁿ)</b> kao gornja granica. Za reči od različitih slova je posao jednog poziva O(n), i poziva je malo.</p>
        <p><b>Memorija, O(n)</b>: najviše n otvorenih poziva, a svaki drži po dva broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>keeps</code> i <code>swaps</code> su zatvorenja bez parametara. Pišu se pre uslova, ali se izvrše tek kad se pozovu, dakle samo ako je razlika nula.</li>
        <li><code>kept</code> i <code>swapped</code> se menjaju unutar zatvorenja koje dobija <code>any</code>. To sme, jer <code>any</code> prima i zatvorenje koje menja okolinu.</li>
        <li><code>1 << (4 * …)</code>: tip jedinice je <code>i128</code> zato što funkcija vraća <code>i128</code>. Sa <code>i32</code> bi pomeranje za više od 31 mesta prekinulo program.</li></ul>`],
    ],
  };

  // ---------- 3. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "3. Pamćenje", name: "Pamćenje", file: "memo", title: "Isto pitanje se ne postavlja dvaput", height: 376, fromLeft: true,
    time: "O(n⁴)", space: "O(n³)",
    lead: "Pitanje je određeno sa tri broja: gde deo počinje u prvoj reči, gde u drugoj, i koliko je dug. Kad se odgovor jednom nađe, zapiše se, i sledeći put se samo pročita.",
    pro: "Na uobičajenim rečima najbrže za 30 slova, jer većinu pitanja nikad ni ne postavi", con: "Na teškim rečima postavi mnogo pitanja, a svako košta poziv, proveru i upis",
    why: [["Prednost", "Garantovano završava brzo, a od prethodnog se razlikuje za jednu tabelu."], ["Zamka", "Dužina mora da bude deo ključa. Isti počeci sa drugom dužinom su drugo pitanje."]],
    frames(input) {
      const s = search(input, { prune: true, memo: true, hl: { equal: ["let answer = a == b"], read: ["if let Some(answer) = search.known[place] {"], keep: ["kept == 0 && part"], swap: ["|| swapped == 0"], skip: ["kept == 0 && part"], fail: ["search.known[place] = Some(answer);"] } });
      return finish(s, input, ["same(&mut search, 0, 0, n)"], `Odgovor je ${code(s.r)}, posle ${calls(s.count)}${s.reads ? `, od kojih je ${s.reads} samo ${plural(s.reads, "pročitao", "pročitala", "pročitalo")} zapisan odgovor` : ". Ovde se nijedno pitanje nije ponovilo, pa tabela nije ni zatrebala"}.`);
    },
    draw: (f, input) => drawSearch(f, input, true),
    article: [
      ["Ideja", `
        <p>Odgovor na pitanje „može li ovaj deo da postane onaj“ zavisi samo od ta dva dela, a ne od toga kako se do njih stiglo. Kad se isto pitanje pojavi ponovo, dovoljno je setiti se odgovora. To je ${concept("memoizacija", "memoizacija")}.</p>
        <p>U početnom primeru se sa kraja reči mogu skinuti jednaka slova na više načina, i svaki vodi do istog, kraćeg para.</p>`],
      ["Prvo tabela, pa poređenje", `
        <p>Pre nego što se uporede slova, gleda se da li je odgovor već zapisan. Redosled je bitan za granicu: poređenje dva dela može da pročita svih n slova, a čitanje iz tabele je jedan korak. Ovako se svaki par uporedi najviše jednom.</p>
        <p>Pamte se i „da“ i „ne“. Deluje da je „da“ suvišno, jer uspeh obično završi celu pretragu. Ali levi deo može da uspe, a desni da propadne, i tada bi se isti uspeh tražio ponovo iz druge podele.</p>`],
      ["Koliko pitanja ima", `
        <p>Za dužinu n i početke i i j, parova ima najviše n · n · n. Tačno ih je zbir kvadrata, za 30 slova 9.455. Za svaki se prolazi najviše n − 1 podela. Zato je <b>vreme O(n⁴)</b>, a <b>memorija O(n³)</b>.</p>
        <p>To je gornja granica. Provera slova iz prethodnog rešenja ostaje, i zbog nje se na običnim rečima postavi tek mali deo tih pitanja.</p>`],
      ["Zajedničko stanje", `
        <p>Tabela i obe reči su potrebne u svakom pozivu. Umesto tri posebna parametra, stavljene su u strukturu <code>Search</code>, koja se prenosi kao <code>&mut</code>.</p>
        <p>Reči su u njoj samo pozajmljene. Zato struktura ima ${concept("zivotni-vek", "životni vek")} <code>'a</code>: prevodiocu kaže da ne sme da nadživi tekstove na koje pokazuje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela je jedan ravan <code>Vec&lt;Option&lt;bool&gt;&gt;</code>, a tri broja se spajaju u jedno mesto: <code>(n * total + i) * total + j</code>. Jedno zauzimanje memorije, umesto vektora vektora.</li>
        <li><code>part</code> je zatvorenje koje skraćuje četiri skoro ista poziva. Drži <code>search</code> pozajmljen za menjanje, pa se <code>search.known</code> opet koristi tek posle petlje.</li>
        <li>Isečci <code>a</code> i <code>b</code> ostaju upotrebljivi i dok se <code>search</code> menja, jer pokazuju na tekstove, a ne na samu strukturu.</li></ul>`],
      ["Ili od kratkih ka dugim", `
        <p>Pamćenje ide odozgo: od cele reči ka delovima, i računa samo ono što zatreba. Ista pitanja mogu da se reše i odozdo, po dužini. To izgleda kao više posla, ali otvara mogućnost koju rekurzija nema, i nju koristi sledeće rešenje.</p>`],
    ],
  };

  // ---------- 4. tabela sa bitovima ----------
  const GX = 106, CW = 106, GY = 124, RH = 37;
  const bitText = (m, n) => range(n).map((j) => (m >> j) & 1).join("");
  const table = {
    id: "bitovi", tab: "4. Tabela sa bitovima", name: "Tabela sa bitovima", file: "bit_rows", best: true, technique: ["Bitmask", "Interval DP"], title: "Za svaki deo, odjednom svi počeci u drugoj reči", height: 356, fromLeft: true,
    time: "O(n⁴ / 64)", space: "O(n²)",
    lead: "Umesto pitanja „može li ovaj deo da postane baš onaj“, pita se „na kojim sve mestima druge reči“. Odgovor je skup mesta, a skup do 30 mesta staje u bitove jednog broja.",
    pro: "Vreme uvek isto, ma kakva da su slova; bez rekurzije", con: "Uvek popuni celu tabelu, i kad bi se odgovor video odmah",
    why: [["Zašto je izabrano", "Najbolja granica za najgori slučaj: ne postoji reč koja ga usporava."], ["Kada ne", "Kad su reči uglavnom lake, pamćenje sa proverom slova završi ranije."]],
    frames({ a, b }) {
      const n = a.length, fits = [null], f = [], first = tick(), has = (m) => range(n).filter((j) => (m >> j) & 1);
      const snap = (o) => f.push({ rows: fits.slice(1).map((r) => [...r]), ...o });
      fits[1] = range(n).map((i) => range(n).reduce((m, j) => m | (a[i] === b[j]) << j, 0));
      snap({ base: true, hl: ["fits[1][i] |= u32::from(x == y) << j;"], say: `Prvi red: delovi od jednog slova. Za slovo ${q(a[0])} piše ${code(bitText(fits[1][0], n))}: jedinica na mestu j znači da je ${n > 1 ? "to slovo" : "ono"} u drugoj reči baš na mestu j. Bitovi su ovde nacrtani sleva nadesno, kao i sama reč.` });
      for (let len = 2; len <= n; len++) {
        fits[len] = [];
        for (let i = 0; i <= n - len; i++) {
          let m = 0; const good = [];
          for (let k = 1; k < len; k++) {
            const l = fits[k][i], r = fits[len - k][i + k], keep = l & (r >> k), swap = r & (l >> (len - k));
            if (keep & ~m) good.push([k, false, keep]);
            m |= keep;
            if (swap & ~m) good.push([k, true, swap]);
            m |= swap;
          }
          fits[len].push(m);
          const x = a.slice(i, i + len), g = good[0], w = n - len + 1;
          const from = g ? [[g[0], i], [len - g[0], i + g[0]]] : range(len - 1).flatMap((k) => [[k + 1, i], [len - k - 1, i + k + 1]]);
          let say;
          if (!g) say = first("none") ? `Deo ${q(x)}. Spojene su sve njegove podele, i nijedna ne daje nijedno mesto. Takvih slova jedno do drugog u ${q(b)} nema, pa je skup prazan.` : `${q(x)}: nijedno mesto.`;
          else {
            const [k, swap, bitsNow] = g, j = has(bitsNow)[0];
            say = first("swap" + swap)
              ? swap ? `Deo ${q(x)}, podela posle ${k}, <b>sa zamenom</b>. Desni deo ${q(a.slice(i + k, i + len))} staje na mesto ${j}, a levi ${q(a.slice(i, i + k))} odmah iza njega, na ${j + len - k}. Skup levog se pomeri za ${len - k}, pa jedno <code>&</code> proveri sva mesta odjednom.`
                : `Deo ${q(x)}, podela posle ${k}, <b>bez zamene</b>. Levi deo ${q(a.slice(i, i + k))} staje na mesto ${j}, a desni ${q(a.slice(i + k, i + len))} odmah iza, na ${j + k}. Skup desnog se pomeri za ${k}, da bi ta dva bita došla jedan ispod drugog.`
              : `${q(x)} može da stane na ${has(m).length === 1 ? "mesto" : "mesta"} ${has(m).join(", ")}, kao ${has(m).slice(0, 2).map((z) => q(b.slice(z, z + len))).join(" ili ")}.`;
          }
          snap({ now: [len, i], from, m, cut: g?.[0], w, hl: !g ? ["for k in 1..len {"] : g[1] ? ["*starts |= right & (left >> (len - k));"] : ["*starts |= left & (right >> k);"], say });
        }
      }
      const r = !!(fits[n][0] & 1);
      snap({ done: true, now: [n, 0], from: [], m: fits[n][0], answer: String(r), hl: ["fits[n][0] & 1 == 1"], say: `Cela prva reč može da stane samo na mesto 0, pa je odgovor u jednom jedinom bitu: ${code(fits[n][0] & 1)}, dakle ${code(r)}. Popunjeno je ${n * (n + 1) / 2} ${plural(n * (n + 1) / 2, "polje", "polja", "polja")}, ma kakve da su reči.` });
      return f;
    },
    draw(f, { a, b }) {
      const n = a.length, [len, i] = f.now ?? [0, 0], hot = f.m ? range(n).filter((j) => (f.m >> j) & 1) : [], out = [];
      [...a].forEach((c, p) => out.push(mark.cell("a" + p, GX + p * 40, 8, 34, 34, c, { size: 18, state: !f.now ? "idle" : p < i || p >= i + len ? "dim" : f.done ? (f.m & 1 ? "found" : "idle") : f.cut && p >= i + f.cut ? "compare" : "active" })));
      [...b].forEach((c, p) => out.push(mark.cell("b" + p, GX + p * 40, 62, 34, 34, c, { size: 18, state: hot.includes(p) ? "found" : "idle", sub: p })));
      out.push(label("s1", X0, 31, "s1"), label("s2", X0, 85, "s2"));
      if (f.now) out.push(label("t", GX + n * 40 + 24, 31, `deo „${a.slice(i, i + len)}“`, { size: 16 }), label("u", GX + n * 40 + 24, 85, hot.length ? `počeci: ${hot.join(", ")}` : "počeci: nema", { size: 16 }));
      for (let l = 1; l <= n; l++) {
        out.push(label("l" + l, X0, GY + (l - 1) * RH + 21, `dužina ${l}`, { size: 14 }));
        for (let p = 0; p <= n - l; p++) {
          const v = f.rows[l - 1]?.[p], now = len === l && i === p, src = f.from?.some(([x, y]) => x === l && y === p);
          out.push(mark.cell(`f${l}_${p}`, GX + p * CW, GY + (l - 1) * RH, CW - 8, 31, v == null ? "" : bitText(v, n - l + 1), { size: 15, state: v == null ? "ghost" : now ? (f.done && v & 1 ? "found" : "active") : src ? "compare" : f.base ? "idle" : "seen" }));
        }
      }
      return out;
    },
    article: [
      ["Ideja", `
        <p>Polje <code>fits[len][i]</code> opisuje deo prve reči koji počinje na i i ima len slova. U njemu nije „da“ ili „ne“, nego <b>skup</b>: sva mesta u drugoj reči na kojima taj deo, posle mešanja, može da stoji. Skup je ${concept("bitmaska", "bitmaska")}, gde bit j odgovara mestu j.</p>
        <p>Duži deo se sastavlja od dva kraća, pa se tabela puni po dužini: prvo jedno slovo, pa dva, i tako do cele reči. Takvo popunjavanje se zove ${concept("dp-po-intervalima", "dinamičko programiranje po intervalima")}.</p>`],
      ["Jedno & umesto petlje po mestima", `
        <p>Bez zamene, celina staje na mesto j ako levi deo staje na j, a desni na j + k. Za jedno j su to dva bita, na mestima j i j + k. Kad se skup desnog dela pomeri udesno za k, bit j + k dođe na mesto j. Obično <code>&</code> tada odgovori za <b>svih 30 mesta odjednom</b>.</p>
        <p>Sa zamenom je desni deo prvi i dug je len − k, pa se za toliko pomera skup levog. Rezultati svih podela se sabiraju sa <code>|=</code>, jer je dovoljno da bilo koja uspe.</p>
        <p>Isti trik, skup mogućih mesta koji se pomera, koristi i ${concept("shift-and", "Shift-And")} za traženje reči u tekstu.</p>`],
      ["Zašto je tačno", `
        <p>Prvi red je tačan po definiciji: jedno slovo stoji samo tamo gde je isto slovo. Za duže delove, svako mešanje počinje nekom podelom na k, sa zamenom ili bez nje, a delovi su kraći. Njihovi skupovi su već izračunati, jer se ide po dužini.</p>
        <p>Bitovi koji bi izašli preko kraja reči ne smetaju. Deo koji tu ne staje nema jedinicu na tom mestu, jer nju nije mogao da dobije ni od kraćih delova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n⁴ / 64).</b> Parova (dužina, početak) ima oko n² / 2, a podela najviše n, dakle oko n³ / 6 koraka. Za 30 slova je to 4.495 koraka, sa po nekoliko operacija nad bitovima. Četvrto n je nestalo u širini broja, i važi dok reč staje u jedan broj. Za duže reči bi skup bio niz brojeva.</p>
        <p><b>Memorija, O(n²)</b>: po jedan <code>u32</code> za dužinu i početak. Za 30 slova oko 3,7 KB, dok pamćenje drži 27.900 bajtova.</p>`],
      ["Redosled petlji", `
        <p>Prirodno bi bilo uzeti jedno polje, pa proći sve podele. Ovde je obrnuto: za jednu podelu k obrade se sva polja reda. Tada se u unutrašnjoj petlji čitaju susedni brojevi i svi se pomeraju za isto toliko mesta, pa prevodilac može da obradi po nekoliko polja odjednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>split_at_mut(len)</code> deli tabelu na gotove redove i ostatak. Bez toga prevodilac ne bi dozvolio da se jedan red menja dok se drugi čitaju (${concept("split-at-mut", "split_at_mut")}).</li>
        <li>${concept("zip", "zip")} ide kroz red, leve i desne delove uporedo i staje sa najkraćim, pa nema provera granica.</li>
        <li>Red je <code>[u32; 30]</code>, niz stalne dužine, jer zadatak garantuje najviše 30 slova. Zato je cela tabela jedan komad memorije.</li>
        <li><code>u32::from(x == y)</code> pretvara <code>bool</code> u 0 ili 1.</li></ul>`],
    ],
  };

  LC.start({
    number: 87, title: "Scramble String", difficulty: "Teško", url: "https://leetcode.com/problems/scramble-string/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: takvo mešanje slova nema primenu",
      summary: "Može li reč da nastane od druge ponavljanjem podele na dva dela i zamene mesta",
      topics: ["Bit manipulation", "Recursion", "Strings"],
      techniques: ["Bitmask", "Dynamic programming", "Interval DP", "Brute force", "Memoization", "Pruning", "Counting", "Recursion"],
      structures: ["Array", "String", "Vec"],
      rust: ["any and all", "as_bytes", "enumerate", "Slice", "Bit shifts", "split_at_mut", "zip", "Lifetimes"],
    },
    input: {
      fields: [{ id: "a", label: "s1", size: 8 }, { id: "b", label: "s2", size: 8 }],
      presets: [
        { label: "Ista slova, a ne može", values: { a: "acbddd", b: "cdabdd" } },
        { label: "LeetCode 1: great", values: { a: "great", b: "rgeat" } },
        { label: "LeetCode 2: abcde", values: { a: "abcde", b: "caebd" } },
        { label: "LeetCode 3: jedno slovo", values: { a: "a", b: "a" } },
        { label: "Najkraća nemoguća", values: { a: "abcd", b: "bdac" } },
        { label: "Može, a zapisuje se usput", values: { a: "cadbcc", b: "cdcabc" } },
      ],
      parse(v) {
        const [a, b] = [v.a.trim(), v.b.trim()];
        for (const t of [a, b]) if (!/^[a-z]{1,6}$/.test(t)) throw new Error("Za prikaz treba od 1 do 6 malih slova a–z (zadatak dozvoljava do 30).");
        if (a.length !== b.length) throw new Error("Reči moraju da budu iste dužine.");
        return { a, b };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 6), letters = 1 + Math.floor(rnd() * 5), word = () => Array.from({ length: n }, () => "abcde"[Math.floor(rnd() * letters)]);
        const a = word(), kind = rnd();
        if (kind < 0.1) return { a: a.join(""), b: word().join("") };
        if (kind < 0.5) { const all = [...reachable(a.join(""))]; return { a: a.join(""), b: all[Math.floor(rnd() * all.length)] }; }
        const b = [...a];
        for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
        return { a: a.join(""), b: b.join("") };
      },
      /** Nezavisno od pretraga: skup svih reči koje po pravilima mogu da nastanu. */
      valid: ({ a, b }, ans) => ans === String(reachable(a).has(b)),
    },
    scenes: [task, brute, balance, memo, table],
    compare: {
      nLabel: "dužina reči",
      race: [4, 8, 10],
      layouts: [["scrambled", "pravo mešanje"], ["shuffled", "nasumičan redosled"], ["blocks", "teški blokovi"]],
      benchNote: "Prosek na 512 različitih ulaza, medijana 15 krugova, <code>cargo run --release</code>, Intel i7-3930K. Azbuka ima šest slova, a u teškim blokovima deset, jer je to od isprobanih veličina pamćenju najteže. Pravo mešanje: druga reč je nastala po pravilima. Nasumičan redosled: ista slova, ispreturana bez pravila. Teški blokovi: svaka četiri slova su u redosledu koji je za različita slova nemoguć. Gruba sila je merena do 10 slova, a provera slova bez pamćenja do 20.",
      verdictTitle: "Izabrano: tabela sa bitovima",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const time = (v) => (v < 1e3 ? `${round(v)} ns` : v < 1e6 ? `${round(v / 1e3)} µs` : `${round(v / 1e6)} ms`), x = (p, r) => num(p / r < 10 ? Math.round((p / r) * 10) / 10 : Math.round(p / r));
        const hard = at("blocks", 30), easy = at("shuffled", 30), mixed = at("scrambled", 30), b20 = at("blocks", 20), s10 = at("shuffled", 10);
        return `<p>Tabela je izabrana zbog <b>najgoreg slučaja</b>, a ne zato što je uvek najbrža. Za 30 slova traje skoro isto ma kakve da su reči: ${time(mixed.bit_rows)}, ${time(easy.bit_rows)} i ${time(hard.bit_rows)} na tri rasporeda. Pamćenje se na istim rasporedima kreće od ${time(Math.min(mixed.memo, easy.memo))} do ${time(hard.memo)}, a granica mu je lošija.</p>
        <ul><li><b>Gde izabrano gubi:</b> na običnim rečima, a takvih je većina. Za 30 slova u nasumičnom redosledu pamćenje završi za ${time(easy.memo)}, dakle ${x(easy.bit_rows, easy.memo)} puta brže, a kod pravog mešanja ${x(mixed.bit_rows, mixed.memo)} puta. Provera slova tada odmah odbaci skoro sve podele, a tabela se i dalje popunjava cela.</li>
        <li><b>Teški blokovi:</b> u proseku su blizu, ${time(hard.memo)} za pamćenje prema ${time(hard.bit_rows)} za tabelu. Prosek krije razliku među ulazima: u posebnoj probi sa 300 takvih reči najteža je pamćenju uzela oko 34 µs, a tabeli je svejedno koja je reč.</li>
        <li><b>Zašto ipak tabela:</b> na lakim rečima gubi nekoliko mikrosekundi, a na teškim ne može da iznenadi. Ko zna da su mu reči obične, neka uzme pamćenje.</li>
        <li><b>Zašto ne samo provera slova:</b> na običnim rečima do desetak slova je najbrža od svih. Ali za 20 slova u teškim blokovima prosek joj je ${time(b20.letter_balance)}, ${x(b20.letter_balance, b20.bit_rows)} puta više od tabele, a dalje raste eksponencijalno.</li>
        <li><b>Zašto ne gruba sila:</b> već za 10 slova u nasumičnom redosledu traje ${time(s10.brute_force)}, ${x(s10.brute_force, s10.bit_rows)} puta duže od tabele.</li></ul>`;
      },
      article: [
        ["Kako se rešenja nadovezuju", `
          <p>Sva četiri koriste isto pravilo: prva podela, sa zamenom ili bez nje. Razlikuju se po tome šta rade sa pitanjima koja iz njega nastaju.</p>
          <table><thead><tr><th>Rešenje</th><th>Pitanje</th><th>Ponavljanje</th></tr></thead><tbody>
          <tr><td>Gruba sila</td><td>postavlja svako</td><td>računa iznova</td></tr>
          <tr><td>Provera slova</td><td>postavlja samo moguća</td><td>računa iznova</td></tr>
          <tr><td>Pamćenje</td><td>postavlja samo moguća</td><td>čita zapisano</td></tr>
          <tr><td>Tabela sa bitovima</td><td>rešava sva, po 30 odjednom</td><td>ne postoji</td></tr></tbody></table>`],
        ["Retko, a skupo, ili uvek isto", `
          <p>Pamćenje i tabela su dva lica ${concept("dinamicko-programiranje", "dinamičkog programiranja")}. Pamćenje ide odozgo i dodiruje samo ono što zatreba. Na običnim rečima to je mali deo od 9.455 mogućih pitanja.</p>
          <p>Tabela ne ume da preskače, ali ni ne mora da odlučuje. Nema poziva, nema provere da li je nešto već poznato, a jedna operacija rešava ceo red mesta. Zato joj je vreme stalno, dobro na najtežim ulazima, a nepotrebno veliko na lakim.</p>`],
        ["Kako čitati grafikon", `
          <p>Na <b>pravom mešanju</b> se podela koja uspeva obično brzo nađe. Na <b>nasumičnom redosledu</b> provera slova skoro odmah kaže „ne“. Na <b>teškim blokovima</b> slova prolaze proveru, a podele ne uspevaju, pa pretrage rade najviše.</p>
          <p>Linija tabele je na sva tri rasporeda ista. Linija provere slova na teškim blokovima od dvanaestak slova kreće naglo naviše.</p>`],
        ["Šta izabrati u praksi", `
          <ul><li><b>Razgovor za posao:</b> pamćenje sa proverom slova. Lako se izvodi iz pravila i lako se objašnjava.</li>
          <li><b>Reči do 30 ili 64 slova i stroga granica vremena:</b> tabela sa bitovima, jer ne postoji ulaz koji je usporava.</li>
          <li><b>Mnogo duže reči:</b> pamćenje, jer tabela tada mora da popuni sve, a skup mesta više ne staje u jedan broj.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela sa <code>bool</code> u tri dimenzije.</b> Isto popunjavanje po dužini, samo bez bitova: četiri petlje umesto tri. To je uobičajeno rešenje u knjigama, a izabrano je njegova brža verzija.</li>
          <li><b>Pamćenje u <code>HashMap</code> po tekstu delova.</b> Kraće se piše, ali se za svako pitanje prave i porede tekstovi, umesto tri broja.</li>
          <li><b>Provera slova sortiranjem oba dela.</b> Ista ideja kao drugo rešenje, sa više posla po podeli.</li>
          <li><b>Postupci za različita slova.</b> Kad se nijedno slovo ne ponavlja, pitanje se rešava u jednom prolazu sa stekom, spajanjem susednih delova. Sa ponovljenim slovima to ne radi, jer se ne zna koje je koje.</li></ul>`],
      ],
    },
  });
})();
