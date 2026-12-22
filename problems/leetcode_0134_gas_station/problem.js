// Gas Station: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const STEP = 62, S = 44, Y = { gas: 56, cost: 106, gain: 156 }, TANK = 232, CH = [244, 318];
  const origin = (n) => (W - n * STEP) / 2 + 34;
  const mid = (i, n) => origin(n) + i * STEP + STEP / 2;
  const edge = (k, n) => origin(n) + k * STEP;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const stations = (n) => `${n} ${plural(n, "stanica", "stanice", "stanica")}`;
  const signed = (v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
  const minus = (v) => (v < 0 ? `−${-v}` : String(v));
  const gainsOf = ({ gas, cost }) => gas.map((g, i) => g - cost[i]);

  // ---------- zajedničko ----------
  /** Vožnja od stanice s: rezervoar posle svake posećene stanice, i gde je zapelo (ili null). */
  function ride(gains, s) {
    const n = gains.length, tank = Array(n).fill(null), order = [];
    let t = 0;
    for (let k = 0; k < n; k++) {
      const i = (s + k) % n; t += gains[i]; tank[i] = t; order.push(i);
      if (t < 0) return { tank, order, fail: i };
    }
    return { tank, order, fail: null };
  }
  /** Nezavisno od scena: svi početci sa kojih se obiđe krug. */
  const goodStarts = (input) => { const g = gainsOf(input); return g.map((_, s) => s).filter((s) => ride(g, s).fail === null); };

  const counter = (n, t) => mark.text("count", Math.max(12, origin(n) - 74), 24, t, { cls: "label", size: 15 });
  const right = (n, t) => mark.text("right", Math.min(W - 12, origin(n) + n * STEP), 24, t, { anchor: "end", cls: "strong", size: 16 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const label = (key, y, t, n) => mark.text(key, origin(n) - 12, y + 28, t, { anchor: "end", cls: "label", size: 15 });
  const fit = (v) => (String(v).length > 3 ? 14 : 17);
  /** Tri reda: gorivo, potrošnja i razlika. look(i) daje stanje razlike, a dim važi za ceo stupac. */
  function table({ gas, cost }, look = () => "idle") {
    const n = gas.length, out = [label("lg", Y.gas, "gas", n), label("lc", Y.cost, "cost", n), label("ld", Y.gain, "razlika", n)];
    gas.forEach((g, i) => {
      const st = look(i), quiet = st === "dim" ? "dim" : "idle", x = mid(i, n) - S / 2, d = signed(g - cost[i]);
      out.push(mark.text("no" + i, mid(i, n), Y.gas - 10, String(i), { anchor: "middle", cls: "label", size: 13 }));
      out.push(mark.cell("g" + i, x, Y.gas, S, S, g, { size: fit(g), state: quiet }));
      out.push(mark.cell("k" + i, x, Y.cost, S, S, cost[i], { size: fit(cost[i]), state: quiet }));
      out.push(mark.cell("d" + i, x, Y.gain, S, S, d, { size: fit(d), state: st }));
    });
    return out;
  }
  /** Red sa rezervoarom posle svake stanice; null je prazno polje. */
  function tankRow(values, look, n) {
    const out = [label("lt", TANK, "rezervoar", n)];
    values.forEach((v, i) => { if (v != null) out.push(mark.cell("t" + i, mid(i, n) - S / 2, TANK, S, S, minus(v), { size: fit(minus(v)), state: look(i) })); });
    return out;
  }
  const under = (key, i, n, y, text, state = "active") => mark.pointer(key, mid(i, n), y, text, { state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 360,
    lead: "Stanice su na krugu. Na svakoj se natoči <code>gas[i]</code>, a do sledeće se potroši <code>cost[i]</code>. Sa koje stanice, sa praznim rezervoarom, može da se obiđe ceo krug?",
    frames(input) {
      const g = gainsOf(input), n = g.length, total = g.reduce((a, b) => a + b, 0), good = goodStarts(input), f = [];
      f.push({ say: `Na krugu ${n === 1 ? "je jedna stanica" : `su ${stations(n)}`}. Posle stanice ${n - 1} se opet dolazi na stanicu 0. Rezervoar je na početku prazan, a natočiti se sme sve što stanica nudi.` });
      f.push({ gains: true, say: "Važna je samo razlika: koliko goriva ostane u rezervoaru posle točenja na stanici i vožnje do sledeće. Pozitivna razlika puni rezervoar, a negativna ga prazni." });
      const trap = g.map((_, s) => s).find((s) => g[s] >= 0 && !good.includes(s));
      if (trap != null) {
        const r = ride(g, trap);
        f.push({ gains: true, tank: r.tank, fail: r.fail, start: trap, say: `Zamka: stanica ${trap} ima višak ${signed(g[trap])}, pa izgleda kao dobar početak. Ali kod stanice ${r.fail} rezervoar bi pao na ${minus(r.tank[r.fail])}, a to znači da se do sledeće ne stiže. Dobar početak nije onaj sa najviše goriva, nego onaj posle kog nijedan deo puta ne prazni više nego što se natočilo.` });
      }
      f.push({ gains: true, all: true, say: `Zbir svih razlika je ${minus(total)}. ${total < 0 ? "Goriva na krugu ukupno ima manje nego što treba, pa nijedan početak ne može da uspe." : "Goriva ukupno ima dovoljno. Zadatak garantuje da je tada dobar početak samo jedan."}` });
      if (!good.length) f.push({ gains: true, all: true, done: true, answer: -1, text: "−1", say: `Odgovor je ${code("-1")}.` });
      else {
        const s = good[0], r = ride(g, s);
        f.push({ gains: true, tank: r.tank, start: s, done: true, answer: s, text: String(s), say: `Sa stanice ${s} rezervoar nijednom ne padne ispod nule, i krug se zatvori${r.tank[(s + n - 1) % n] === 0 ? `. Na stanicu ${s} se vraća sa praznim rezervoarom, a to je dozvoljeno` : ""}. Odgovor je ${code(String(s))}.` });
      }
      return f;
    },
    draw(f, input) {
      const n = input.gas.length, m = [counter(n, `stanica: ${n}`)];
      m.push(...table(input, (i) => (f.start === i ? "active" : f.gains ? (f.all ? "seen" : "idle") : "idle")));
      if (f.tank) m.push(...tankRow(f.tank, (i) => (i === f.fail ? "compare" : f.done ? "found" : "seen"), n), under("s", f.start, n, TANK + S + 6, "početak"));
      return [...m, ...formula(346, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Auto kreće sa praznim rezervoarom sa jedne stanice i ide uvek u istom smeru, preko svih stanica, dok se ne vrati na početnu. Na svakoj stanici natoči <code>gas[i]</code> litara, a put do sledeće troši <code>cost[i]</code>. Rezervoar je neograničen, ali nikad ne sme da bude prazan pre nego što se stigne do sledeće stanice. Treba vratiti broj početne stanice, ili −1.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Stanica ima od 1 do 100.000</b>, a <code>gas</code> i <code>cost</code> su iste dužine.</li>
        <li><b>Vrednosti su od 0 do 10.000.</b> Zbir svih razlika je zato između −10⁹ i 10⁹ i staje u <code>i32</code>.</li>
        <li><b>Ako rešenje postoji, jedinstveno je.</b> Bez toga bi različita rešenja mogla da vrate različite, a sve tačne stanice.</li></ul>`],
      ["Jedna razlika umesto dva broja", `
        <p>Za vožnju nije važno koliko je goriva natočeno i koliko potrošeno, nego samo njihova razlika, <code>gas[i] − cost[i]</code>. Rezervoar posle k stanica je zbir k razlika od početne. Zato je ovo pitanje o ${concept("prefiksni-zbirovi", "zbirovima uzastopnih delova")} kružnog niza: od kog mesta su svi zbirovi od početka nenegativni?</p>`],
      ["Dve važne činjenice", `
        <ul><li><b>Ako je zbir svih razlika negativan, odgovor je −1.</b> Ma gde se krenulo, posle celog kruga bi u rezervoaru bilo manje od nule.</li>
        <li><b>Ako nije negativan, odgovor postoji.</b> Ovo nije očigledno; dokaz je u sceni <a href="#najniza_tacka">Najniža tačka</a>.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Početak sa najviše goriva</b> ili sa najvećim viškom. Odmah posle njega može da dođe deo koji troši više nego što je on dao.</li>
        <li><b>Zaboravljen prelaz preko kraja niza.</b> Posle stanice n − 1 dolazi stanica 0.</li>
        <li><b>Provera „&gt; 0“ umesto „≥ 0“.</b> Stići na stanicu sa praznim rezervoarom je dozvoljeno.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const DETAIL = 26;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Isprobaj svaki početak", height: 360,
    time: "O(n²)", space: "O(1)",
    lead: "Svaka stanica redom bude početak. Vozi se dok rezervoar ne padne ispod nule ili dok se krug ne zatvori.",
    pro: "Doslovno prati tekst zadatka, i lako se proveri", con: "Kad početak zapne tek pred krajem kruga, ista vožnja se ponavlja skoro n puta",
    why: [["Prednost", "Ne treba nikakav dokaz: isprobano je sve."], ["Mana", "Za 100.000 stanica i do deset milijardi koraka."]],
    frames(input) {
      const g = gainsOf(input), n = g.length, f = [];
      let steps = 0, told = false;
      f.push({ start: 0, tank: Array(n).fill(null), steps, hl: ["'start: for start in 0..n {"], say: "Spoljna petlja bira početnu stanicu, redom od 0. Za svaki početak rezervoar kreće od nule." });
      for (let s = 0; s < n; s++) {
        const r = ride(g, s), detail = f.length + r.order.length < DETAIL || s === n - 1;
        const tank = Array(n).fill(null);
        if (detail) {
          for (const i of r.order) {
            steps++; tank[i] = r.tank[i];
            const fail = r.fail === i;
            f.push({ start: s, at: i, tank: [...tank], fail: fail ? i : null, steps, hl: [fail ? "continue 'start;" : "tank += gas[i] - cost[i];"],
              say: fail ? `Posle stanice ${i} bi u rezervoaru bilo ${minus(tank[i])}. Do sledeće se ne stiže, pa početak ${s} ne valja. ${code("continue 'start")} odmah prelazi na sledeći početak, i sve što je izračunato se zaboravlja.`
                : !told ? (told = true, `Stanica ${i}: natoči se ${input.gas[i]}, do sledeće se potroši ${input.cost[i]}. Razlika ${signed(g[i])} ide u rezervoar, pa je u njemu ${minus(tank[i])}. Nije ispod nule, vožnja se nastavlja.`)
                : `Stanica ${i}: ${signed(g[i])}, u rezervoaru ${minus(tank[i])}.` });
          }
        } else {
          steps += r.order.length;
          f.push({ start: s, tank: r.tank, fail: r.fail, steps, hl: ["for i in (start..n).chain(0..start) {"], say: r.fail === null ? `Početak ${s}: krug se zatvara.` : `Početak ${s}: zapne posle ${r.order.length} ${plural(r.order.length, "stanice", "stanice", "stanica")}. Isto kao gore, samo bez pojedinačnih koraka.` });
        }
        if (r.fail === null) {
          f.push({ start: s, tank: r.tank, steps, done: true, answer: s, text: String(s), hl: ["return start as i32;"], say: `Unutrašnja petlja je prošla svih ${stations(n)} bez pada ispod nule. Vraća se ${code(String(s))}. Ukupno je bilo ${steps} ${plural(steps, "korak", "koraka", "koraka")}.` });
          return f;
        }
      }
      f.push({ start: null, tank: Array(n).fill(null), steps, done: true, answer: -1, text: "−1", hl: ["    -1"], say: `Nijedan početak nije uspeo, pa je odgovor ${code("-1")}. Za ${stations(n)} je bilo ${steps} ${plural(steps, "korak", "koraka", "koraka")}.` });
      return f;
    },
    draw(f, input) {
      const n = input.gas.length, m = [counter(n, `koraka: ${f.steps}`)];
      m.push(...table(input, (i) => (i === f.at ? (f.fail === i ? "compare" : "active") : f.tank[i] != null ? "seen" : "idle")));
      m.push(...tankRow(f.tank, (i) => (i === f.fail ? "compare" : f.done ? "found" : i === f.at ? "active" : "seen"), n));
      if (f.start != null) m.push(under("s", f.start, n, TANK + S + 6, "start", f.done ? "found" : "active"));
      return [...m, ...formula(346, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Za svaku stanicu se odveze krug, tačno kako zadatak opisuje. Prva sa koje rezervoar nijednom ne padne ispod nule je odgovor. Ovo je ${concept("gruba-sila", "gruba sila")} i ujedno ${concept("simulacija", "simulacija")}: ništa se ne zaključuje, sve se proba.</p>`],
      ["Zašto je tačno", `
        <p>Svaki početak se proveri celim krugom, bez skraćivanja. Ako dobar postoji, petlja do njega stiže. Ako ne postoji, svaki pokušaj zapne i vraća se −1.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Početaka je n, a svaka vožnja ima do n koraka. Najgore je kad svaki početak zapne tek pred krajem. Za 100.000 stanica to je do 10¹⁰ koraka, a ograničenje vremena je oko sekunde.</p>
        <p><b>Memorija, O(1).</b> Samo rezervoar i dva brojača.</p>`],
      ["Gde je višak posla", `
        <p>Kad početak s zapne na stanici j, sledeći pokušaj kreće od s + 1 i vozi skoro isti put. Rezervoar je pri tome uvek manji ili jednak nego prvi put, jer mu nedostaje doprinos stanice s, a on je bio nenegativan. Zato će i taj pokušaj zapeti najkasnije na j. To zapažanje pretvara grubu silu u <a href="#pohlepno">pohlepno rešenje</a>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(start..n).chain(0..start)</code> daje stanice redom preko kraja niza, bez računanja ostatka pri deljenju u svakom koraku. Vidi ${concept("chain", "chain")}.</li>
        <li><code>continue 'start</code> nastavlja spoljnu petlju direktno iz unutrašnje. Bez ${concept("oznaka-petlje", "oznake petlje")} bi trebala pomoćna promenljiva „uspelo“.</li></ul>`],
    ],
  };

  // ---------- 2. najniža tačka ----------
  const yOf = (v, sums) => { const lo = Math.min(...sums), hi = Math.max(...sums); return hi === lo ? (CH[0] + CH[1]) / 2 : CH[1] - ((v - lo) / (hi - lo)) * (CH[1] - CH[0]); };
  const sumsOf = (g) => g.reduce((a, x) => [...a, a.at(-1) + x], [0]);
  const low = {
    id: "najniza_tacka", tab: "2. Najniža tačka", name: "Najniža tačka", file: "lowest_point", best: true, technique: ["Greedy", "Prefix sums"], title: "Kreni posle mesta gde je zbir najniži", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Vozi se od stanice 0 kao da rezervoar sme u minus, i prati zbir. Gde je zbir najniži, tu treba krenuti: odatle kriva nikad ne ide niže.",
    pro: "Jedan prolaz, jedno poređenje po stanici, a zašto radi vidi se na slici", con: "Ideja nije očigledna bez crteža",
    why: [["Zašto je izabrano", "Najbolja složenost, i najbrže u merenju na svim rasporedima i dužinama osim najkraćih."], ["Ključ", "Rezervoar od bilo kog početka je razlika dva zbira od stanice 0."]],
    frames(input) {
      const g = gainsOf(input), n = g.length, f = [];
      let sum = 0, lowest = 0, after = 0, told = false;
      f.push({ k: 0, lowest, after, sum, hl: ["let (mut lowest, mut after) = (0, 0);"], say: "Zamisli vožnju od stanice 0 sa rezervoarom koji sme da ode u minus. Kriva dole prati zbir razlika. Na početku je zbir 0, i to je za sada najniža tačka." });
      g.forEach((d, i) => {
        sum += d;
        const better = sum < lowest;
        if (better) { lowest = sum; after = i + 1; }
        f.push({ k: i + 1, at: i, lowest, after, sum, better, hl: better ? ["sum += g - c;", "after = i + 1;"] : ["sum += g - c;"],
          say: better ? `Posle stanice ${i} zbir je ${minus(sum)}, niže nego ikad. Ko bi krenuo pre ove tačke, ovde bi imao najmanje goriva. Pamti se mesto posle stanice ${i}.${told ? "" : (told = true, " Stanice pre njega su sve zajedno potrošile više nego što su dale, pa je bolje preskočiti ih.")}` : `Posle stanice ${i} zbir je ${minus(sum)}. Nije niže od ${minus(lowest)}, pa se ništa ne pamti.` });
      });
      if (sum < 0) f.push({ k: n, lowest, after, sum, done: true, answer: -1, text: `zbir ${minus(sum)} < 0  →  −1`, hl: ["return -1;"], say: `Ceo krug završava zbirom ${minus(sum)}. Goriva ukupno nema dovoljno, pa je odgovor ${code("-1")}, ma gde bila najniža tačka.` });
      else {
        const s = after % n;
        f.push({ k: n, lowest, after, sum, done: true, ok: true, answer: s, text: `start = ${after} mod ${n} = ${s}`, hl: ["(after % gas.len()) as i32"], say: `Zbir celog kruga je ${minus(sum)}, nije negativan. Kreće se sa stanice ${s}: tamo je rezervoar prazan, a kriva odatle do kraja nikad ne ide ispod te tačke. Deo posle kraja niza je kriva od početka, podignuta za ${minus(sum - lowest)}, pa i on ostaje iznad. Odgovor je ${code(String(s))}.` });
      }
      return f;
    },
    draw(f, input) {
      const g = gainsOf(input), n = g.length, sums = sumsOf(g), m = [counter(n, `sum: ${minus(f.sum)}`), right(n, `lowest: ${minus(f.lowest)}`)];
      m.push(...table(input, (i) => (i === f.at ? (f.better ? "found" : "active") : f.done && f.ok && i === f.after % n ? "found" : i < f.k ? "seen" : "idle")));
      m.push(mark.link("zero", edge(0, n), yOf(0, sums), edge(n, n), yOf(0, sums), { state: "ghost" }));
      for (let k = 1; k <= f.k; k++) m.push(mark.link("l" + k, edge(k - 1, n), yOf(sums[k - 1], sums), edge(k, n), yOf(sums[k], sums), { state: f.done && f.ok && k > f.after ? "found" : "seen" }));
      for (let k = 0; k <= f.k; k++) {
        const y = yOf(sums[k], sums), st = k === f.after ? "found" : k === f.k && !f.done ? "active" : "seen";
        m.push(mark.cell("p" + k, edge(k, n) - 7, y - 7, 14, 14, "", { round: true, state: st }));
        m.push(mark.text("v" + k, edge(k, n), y - 12, minus(sums[k]), { anchor: "middle", cls: "label", size: 12 }));
      }
      m.push(mark.pointer("lo", edge(f.after, n), CH[1] + 14, "najniže", { state: "found" }));
      return [...m, ...formula(388, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Zbir razlika od stanice 0 do granice k neka je P[k]; P[0] = 0. To su ${concept("prefiksni-zbirovi", "prefiksni zbirovi")}. Ako se krene sa granice s, rezervoar na granici k (k &gt; s) je P[k] − P[s]. Treba dakle s za koje je P[s] manje ili jednako od svih kasnijih P[k]. To je mesto gde je kriva <b>najniža</b>.</p>`],
      ["Zašto je tačno i posle kraja niza", `
        <p>Do kraja niza kriva od najniže tačke ne ide niže, po izboru te tačke. Posle kraja se vozi preko stanica 0, 1, ... do s. Rezervoar na granici j je tada P[n] − P[s] + P[j]. Pošto je P[n] ≥ 0 (ukupno ima dovoljno goriva), a P[j] ≥ P[s], i to je ≥ 0.</p>
        <p>Odatle i obrnuta tvrdnja iz zadatka: <b>kad je zbir celog kruga nenegativan, dobar početak uvek postoji.</b> Najniža tačka uvek postoji, pa postoji i početak posle nje.</p>`],
      ["Primer", `
        <pre>razlika    +1  −3  +4  −3  +2  −1
P        0   1  −2   2  −1   1   0
                ^ najniže, posle stanice 1  →  start = 2</pre>`],
      ["Zamke", `
        <ul><li><b>Kod jednakih najnižih tačaka</b> svejedno je koja se uzme. To se dešava samo kad je zbir kruga tačno 0 i kriva se vrati na isti nivo, a tada su oba početka dobra. Zadatak takve ulaze isključuje.</li>
        <li><b>Najniža tačka posle poslednje stanice</b> znači početak na stanici 0, otud <code>after % n</code>.</li>
        <li><b>Najniža tačka može da bude i sama P[0] = 0.</b> Tada je odgovor stanica 0; zato <code>lowest</code> kreće od 0, a ne od prvog zbira.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz: jedno sabiranje i jedno poređenje po stanici. Za 100.000 stanica to je oko desetine milisekunde, a ne deset milijardi koraka grube sile.</p>
        <p><b>Memorija, O(1).</b> Tri broja; krivu nije potrebno pamtiti.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>gas.iter().zip(&amp;cost).enumerate()</code> čita oba niza uporedo, bez indeksiranja i provere granica. Vidi ${concept("zip", "zip")}.</li>
        <li><code>&amp;g</code> i <code>&amp;c</code> u šablonu odmah daju brojeve, a ne reference.</li></ul>`],
    ],
  };

  // ---------- 3. dva kraja ----------
  const ends = {
    id: "dva_kraja", tab: "3. Dva kraja", name: "Dva kraja", file: "two_ends", title: "Produži put napred ili početak unazad", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Deo puta počinje od poslednje stanice. Dok ima goriva, produžava se napred. Kad nema, početak se pomera unazad, jer ta stanica donosi svoje gorivo na početak puta.",
    pro: "Jedan prolaz bez provere ukupnog zbira posebno", con: "Dva indeksa koja se pomeraju naizmenično, pa procesor češće pogreši u predviđanju grananja",
    why: [["Prednost", "Na kraju je deo ceo krug, i rezervoar je baš ukupan zbir."], ["Mana", "Kad je pola kruga višak a pola manjak, u merenju je dvaput sporije od najniže tačke."]],
    frames(input) {
      const g = gainsOf(input), n = g.length, f = [];
      let start = n - 1, end = 0, tank = g[start], t1 = false, t2 = false;
      f.push({ start, end, tank, hl: ["let mut tank = gas[start] - cost[start];"], say: `Deo puta je za sada samo stanica ${start}, sa razlikom ${signed(tank)}. Deo se uvek proteže od ${code("start")} preko kraja niza do ${code("end")}, bez nje.` });
      while (end < start) {
        if (tank >= 0) {
          const i = end; tank += g[end]; end++;
          f.push({ start, end, tank, at: i, hl: ["tank += gas[end] - cost[end];"], say: t1 ? `Ima goriva: dodaje se stanica ${i} (${signed(g[i])}), rezervoar ${minus(tank)}.` : (t1 = true, `U rezervoaru je ${minus(tank - g[i])}, nije ispod nule, pa se može dalje. Put se produži napred za stanicu ${i}, sa razlikom ${signed(g[i])}. Rezervoar je sada ${minus(tank)}.`) });
        } else {
          start--; tank += g[start];
          f.push({ start, end, tank, at: start, back: true, hl: ["start -= 1;"], say: t2 ? `Nema goriva: početak ide na stanicu ${start} (${signed(g[start])}), rezervoar ${minus(tank)}.` : (t2 = true, `Rezervoar je ${minus(tank - g[start])}, ispod nule. Ne vredi ići dalje, pa se početak pomeri unazad na stanicu ${start}. Njena razlika ${signed(g[start])} se dodaje celom putu, jer se sada sa njom kreće.`) });
        }
      }
      const ok = tank >= 0;
      f.push({ start, end, tank, done: true, ok, answer: ok ? start : -1, text: ok ? `tank = ${minus(tank)} ≥ 0  →  ${start}` : `tank = ${minus(tank)} < 0  →  −1`, hl: ["if tank >= 0 { start as i32 } else { -1 }"], say: ok ? `Deo je sada ceo krug, a u rezervoaru je ${minus(tank)}. Nijedan međukorak nije ostavio dug koji nije pokriven, pa je odgovor ${code(String(start))}.` : `Deo je sada ceo krug, a ukupno je ${minus(tank)}, ispod nule. Odgovor je ${code("-1")}.` });
      return f;
    },
    draw(f, input) {
      const n = input.gas.length, inside = (i) => i >= f.start || i < f.end, m = [counter(n, `tank: ${minus(f.tank)}`)];
      m.push(...table(input, (i) => (i === f.at ? (f.back ? "compare" : "active") : inside(i) ? (f.done && f.ok ? "found" : "seen") : "idle")));
      m.push(under("start", f.start, n, Y.gain + S + 6, "start", f.done && f.ok ? "found" : "active"));
      if (!f.done) m.push(under("end", f.end, n, Y.gain + S + 6, "end", "compare"));
      return [...m, ...formula(288, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Krug se gradi od jednog dela puta koji raste na oba kraja. Kraj se pomera napred, kao u vožnji. Početak se pomera <b>unazad</b>, i to je ključ: stanica dodata na početak donosi gorivo pre svih ostalih, pa može da pokrije dug koji se skupio. To je oblik tehnike ${concept("dva-pokazivaca", "dva pokazivača")}, samo na krugu.</p>`],
      ["Zašto je tačno", `
        <p>Kad je rezervoar u minusu, produžavanje napred ne može da pomogne posle ovog početka: dug već postoji. Jedina šansa je raniji početak. Kad rezervoar nije u minusu, deo od <code>start</code> do <code>end</code> je prohodan, pa ga vredi produžiti.</p>
        <p>Na kraju je deo ceo krug, a <code>tank</code> je zbir svih razlika. Ako je on nenegativan, početak je dobar: svaki put kad je dug nastao, pokrili su ga početci dodati posle.</p>`],
      ["Koliko koraka", `
        <p>Svaki krug petlje pomeri tačno jedan od dva indeksa, i oni se približavaju. Zato je koraka tačno n − 1, bez obzira na ulaz.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <b>Memorija, O(1).</b> Ipak, u svakom koraku se bira jedan od dva puta, a izbor zavisi od podataka. Kad deo puta dugo ide naizmenično napred i nazad, procesor ne može da pogodi sledeći korak, i to se vidi u merenju na rasporedu „pola višak, pola manjak“.</p>`],
      ["Zamke", `
        <ul><li><b>Početak je poslednja stanica, a ne prva.</b> Tako se deo širi unazad bez računanja ostatka pri deljenju.</li>
        <li><b>Jedna stanica:</b> petlja se ne izvrši ni jednom, a odgovor zavisi samo od njene razlike.</li></ul>`],
    ],
  };

  // ---------- 4. pohlepno ----------
  const greedy = {
    id: "pohlepno", tab: "4. Pohlepno", name: "Pohlepno, ispočetka", file: "reset", title: "Kad nestane goriva, kreni od sledeće", height: 360,
    time: "O(n)", space: "O(1)",
    lead: "Vozi se od stanice 0. Kad rezervoar padne ispod nule, nijedna stanica od dosadašnjeg početka do ove ne valja, pa se kreće od sledeće. Ukupan zbir na kraju kaže da li krug postoji.",
    pro: "Najpoznatije rešenje, i ono koje se najlakše objasni rečima", con: "Dva zbira umesto jednog; u merenju sporije od najniže tačke",
    why: [["Prednost", "Ne treba crtež: pravilo je „kad zapne, preskoči sve do tu“."], ["Mana", "Ista ideja kao najniža tačka, sa malo više posla po stanici."]],
    frames(input) {
      const g = gainsOf(input), n = g.length, f = [], tanks = Array(n).fill(null), failed = new Set;
      let total = 0, tank = 0, start = 0, told = false;
      f.push({ total, tank, start, tanks: [...tanks], failed: [], hl: ["let (mut total, mut tank) = (0, 0);"], say: "Dva zbira: ukupan višak celog kruga, i rezervoar od sadašnjeg početka. Početak je stanica 0." });
      g.forEach((d, i) => {
        total += d; tank += d; tanks[i] = tank;
        f.push({ total, tank, start, at: i, tanks: [...tanks], failed: [...failed], hl: ["let gain = g - c;", "total += gain;", "tank += gain;"], say: tank < 0 ? `Stanica ${i}: ${signed(d)}, i rezervoar od početka ${start} pada na ${minus(tank)}.` : `Stanica ${i}: ${signed(d)}. U rezervoaru ${minus(tank)}, ukupno ${minus(total)}.` });
        if (tank < 0) {
          failed.add(i);
          const old = start; start = i + 1; tank = 0;
          f.push({ total, tank, start, at: i, fail: true, tanks: [...tanks], failed: [...failed], hl: ["start = i + 1;", "tank = 0;"], say: told ? `Opet ispod nule: novi početak je ${start < n ? `stanica ${start}` : "iza poslednje stanice"}.` : (told = true, `Od stanice ${old} se ne stiže dalje od stanice ${i}. Ni sa jedne stanice između se ne stiže dalje: na svaku se od ${old} stiglo sa nenegativnim rezervoarom, a kretanje od nje počinje sa praznim, dakle sa manje goriva. Zato se sve one preskaču, i novi početak je ${start < n ? `stanica ${start}` : "iza poslednje stanice"}.`) });
        }
      });
      const ok = total >= 0;
      f.push({ total, tank, start, tanks: [...tanks], failed: [...failed], done: true, ok, answer: ok ? start : -1, text: ok ? `total = ${minus(total)} ≥ 0  →  ${start}` : `total = ${minus(total)} < 0  →  −1`, hl: ["if total >= 0 { start as i32 } else { -1 }"], say: ok ? `Ukupno ima goriva (${minus(total)}), a od stanice ${start} se bez pada stiglo do kraja niza. Dug sa početka niza nije veći od ovog viška, pa se i ostatak kruga može preći. Odgovor je ${code(String(start))}.` : `Ukupan zbir je ${minus(total)}, ispod nule. Ma gde se krenulo, goriva nema dovoljno. Odgovor je ${code("-1")}.` });
      return f;
    },
    draw(f, input) {
      const n = input.gas.length, m = [counter(n, `total: ${minus(f.total)}`), right(n, `tank: ${minus(f.tank)}`)];
      m.push(...table(input, (i) => (i === f.at ? (f.fail ? "compare" : "active") : f.done && f.ok && i >= f.start ? "found" : i < f.start ? "dim" : f.tanks[i] != null ? "seen" : "idle")));
      m.push(...tankRow(f.tanks, (i) => (f.failed.includes(i) ? "compare" : i < f.start ? "dim" : f.done && f.ok ? "found" : i === f.at ? "active" : "seen"), n));
      if (f.start < n) m.push(under("start", f.start, n, TANK + S + 6, "start", f.done && f.ok ? "found" : "active"));
      return [...m, ...formula(346, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Vozi se od stanice 0. Kad rezervoar ode u minus posle stanice i, ne samo da početak ne valja, nego ne valja ni <b>jedna</b> stanica od početka do i. Sledeći pokušaj zato kreće od i + 1. Ovo je ${concept("pohlepni-izbor", "pohlepni izbor")}: odluka se donosi odmah i nikad se ne preispituje.</p>`],
      ["Zašto se preskaču sve stanice do i", `
        <p>Neka je početak a, i rezervoar padne ispod nule posle stanice i. Za svaku stanicu b između: na nju se od a stiglo sa nenegativnim rezervoarom, jer pre i nije bilo pada. Ko krene od b, kreće sa praznim rezervoarom, dakle sa manje ili jednako goriva nego onaj ko je do b stigao od a. Pa i on padne ispod nule najkasnije posle stanice i.</p>`],
      ["Zašto je poslednji početak dobar", `
        <p>Rezervoar od početka a posle stanice i je P[i + 1] − P[a], gde je P zbir razlika od stanice 0. Pad ispod nule znači P[i + 1] &lt; P[a]: kriva zbirova je dostigla novu najnižu vrednost. Svaki novi početak je zato mesto posle dosadašnje najniže tačke, a poslednji početak je mesto posle najniže tačke cele krive.</p>
        <p>Za to mesto je u sceni <a href="#najniza_tacka">Najniža tačka</a> dokazano da je dobro kad je ukupan zbir ≥ 0. Zato je dovoljna samo jedna provera na kraju, a deo kruga posle kraja niza nije potrebno ponovo voziti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz. <b>Memorija, O(1).</b> Tri broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Uslov <code>total &gt;= 0</code> se proverava na kraju, a ne kad početak pređe n. Početak sme da bude n (kad i poslednja stanica zapne), ali tada je ukupan zbir sigurno negativan, pa se n nikad ne vrati.</li>
        <li>${code("let (mut total, mut tank) = (0, 0);")} je jedna naredba sa dva imena, jer oba zbira kreću od nule.</li></ul>`],
    ],
  };

  LC.start({
    number: 134, title: "Gas Station", difficulty: "Srednje", url: "https://leetcode.com/problems/gas-station/",
    meta: {
      date: "2026-12-17",
      card: "najnize-stanje",
      summary: "Sa koje stanice na kružnom putu, sa praznim rezervoarom, može da se obiđe ceo krug?",
      topics: ["Array"],
      techniques: ["Two pointers", "Brute force", "Greedy", "Prefix sums", "Simulation"],
      structures: ["Vec"],
      rust: ["chain", "enumerate", "Loop labels", "zip"],
    },
    input: {
      fields: [{ id: "gas", label: "gas", size: 24 }, { id: "cost", label: "cost", size: 24 }],
      presets: [
        { label: "Najviše goriva nije početak", values: { gas: "4, 2, 6, 1, 7, 3", cost: "3, 5, 2, 4, 5, 4" } },
        { label: "LeetCode 1", values: { gas: "1, 2, 3, 4, 5", cost: "3, 4, 5, 1, 2" } },
        { label: "LeetCode 2: nema kruga", values: { gas: "2, 3, 4", cost: "3, 4, 3" } },
        { label: "Početak je poslednja", values: { gas: "1, 1, 3", cost: "2, 2, 1" } },
        { label: "Više padova", values: { gas: "2, 5, 1, 4, 0, 6, 3", cost: "3, 1, 4, 2, 3, 1, 5" } },
        { label: "Jedna stanica", values: { gas: "5", cost: "4" } },
      ],
      parse(v) {
        const read = (id) => v[id].split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`${id}: „${LC.esc(t)}“ nije ceo broj od 0 naviše.`); return +t; });
        const gas = read("gas"), cost = read("cost");
        if (!gas.length || gas.length > 9) throw new Error("gas: za prikaz treba od 1 do 9 stanica.");
        if (cost.length !== gas.length) throw new Error(`cost: treba ${gas.length} ${plural(gas.length, "broj", "broja", "brojeva")}, koliko ima i stanica.`);
        if ([...gas, ...cost].some((x) => x > 999)) throw new Error("gas, cost: za prikaz broj sme da bude najviše 999.");
        return { gas, cost };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 9), top = [3, 10, 999][Math.floor(rnd() * 3)], pick = () => Math.floor(rnd() * (top + 1));
        return { gas: Array.from({ length: n }, pick), cost: Array.from({ length: n }, pick) };
      },
      valid: (input, ans) => { const good = goodStarts(input); return good.length ? good.includes(ans) : ans === -1; },
    },
    scenes: [task, brute, low, ends, greedy],
    compare: {
      nLabel: "broj stanica",
      layouts: [["random", "slučajne vrednosti, krug postoji"], ["deficit", "slučajne vrednosti, kruga nema"], ["halves", "pola kruga višak, pola manjak"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije nizove. Pravljenje i oslobađanje ulaza se ne mere. Gruba sila je merena do 3.000 stanica.",
      verdictTitle: "Izabrano: najniža tačka",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10);
        const big = at("random", 100000), half = at("halves", 100000), h3 = at("halves", 3000), all = Object.values(bench).flat();
        const lose = all.filter((r) => r.lowest_point > r.reset).map((r) => r.lowest_point / r.reset), worst = lose.length ? Math.max(...lose) : 0;
        const vsReset = Math.min(...all.filter((r) => r.n >= 1000).map((r) => r.reset / r.lowest_point));
        return `<p>Jedan prolaz sa tri broja. Za 100.000 stanica, najviše što zadatak dozvoljava, traje ${us(big.lowest_point)} µs.</p>
        <ul><li><b>Zašto ne pohlepno:</b> ista ideja i ista složenost, ali dva zbira umesto jednog. Od 1.000 stanica naviše je bar ${x(vsReset)} puta sporije; za 100.000 slučajnih stanica ${us(big.reset)} prema ${us(big.lowest_point)} µs.</li>
        <li><b>Gde izabrano gubi:</b> ${worst > 1 ? `na najkraćim ulazima pohlepno je ponegde brže, najviše ${num(Math.round((worst - 1) * 100))} %, a to je razlika od nekoliko nanosekundi.` : "nigde u ovom merenju."}</li>
        <li><b>Zašto ne dva kraja:</b> takođe O(n), ali grananje koje procesor teško pogađa. Kad je pola kruga višak a pola manjak, za 100.000 stanica traje ${us(half.two_ends)} µs, ${x(half.two_ends / half.lowest_point)} puta duže.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²). Na istom rasporedu već za 3.000 stanica traje ${us(h3.brute_force)} µs, prema ${us(h3.lowest_point)} µs.</li></ul>`;
      },
      article: [
        ["Jedna ideja, tri zapisa", `
          <p>Tri linearna rešenja nalaze istu stanicu. Najniža tačka je kriva zbirova gledana odozgo. Pohlepno rešenje je ista kriva: svaki put kad rezervoar ode u minus, kriva je dostigla novu najnižu tačku. Dva kraja grade isti krug iz suprotnog smera. Razlika je u tome koliko posla rade po stanici, i koliko je to posla predvidljivo za procesor.</p>`],
        ["Kako čitati grafikon", `
          <p>Na rasporedu „pola kruga višak, pola manjak“ gruba sila je najgora: skoro svaki početak iz polovine sa viškom stigne duboko u krug pre nego što zapne. Na slučajnim vrednostima zapne brzo, pa je tamo bliže linearnim rešenjima, ali i dalje raste brže od njih.</p>`],
        ["Kartica za druge projekte", `
          <p>Ovaj zadatak je kružni oblik pitanja koje se u programima često sreće: stanje (novac, zalihe, kapacitet) menja se prilivima i odlivima, i pita se kada je najniže, koliko početnog stanja treba da nikad ne padne ispod nule, ili odakle krenuti u ciklusu. Odgovor je uvek najniža tačka zbira od početka.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gruba sila sa preskakanjem.</b> Kad početak s zapne na j, sledeći pokušaj kreće od j + 1. To je pohlepno rešenje, samo zapisano sa dve petlje.</li>
          <li><b>Niz prefiksnih zbirova, pa traženje najmanjeg.</b> Isto kao najniža tačka, uz n brojeva memorije.</li>
          <li><b>Udvostručen niz i klizni prozor dužine n.</b> Radi, ali traži ili 2n memorije ili računanje ostatka pri deljenju, a ne daje ništa više od najniže tačke.</li></ul>`],
      ],
    },
  });
})();
