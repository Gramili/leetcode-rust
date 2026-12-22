// Best Time to Buy and Sell Stock IV: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const deals = (n) => `${n} ${plural(n, "trgovina", "trgovine", "trgovina")}`;
  /** Uz „plan“: sa jednom trgovinom, sa 2 trgovine, bez ijedne trgovine. */
  const using = (n) => (n === 0 ? "bez ijedne trgovine" : n === 1 ? "sa jednom trgovinom" : `sa ${deals(n)}`);
  const sg = (v) => (v < 0 ? `−${-v}` : String(v));
  const signed = (v) => (v < 0 ? `(${sg(v)})` : String(v));

  // ---------- račun ----------
  const sum = (p, plan) => plan.reduce((s, [b, e]) => s + p[e] - p[b], 0);
  /** Svaki deo cene bez pada, kao [dan kupovine, dan prodaje]. */
  function rises(p) {
    const out = [];
    for (let i = 0; i < p.length; i++) { const b = i; while (i + 1 < p.length && p[i + 1] >= p[i]) i++; if (p[i] > p[b]) { let s = b; while (p[s + 1] === p[b]) s++; out.push([s, i]); } }
    return out;
  }
  /** plans[t]: najbolji plan sa najviše t trgovina, i to sa što manje njih. */
  function plans(p, top) {
    let row = p.map(() => ({ sum: 0, list: [] }));
    const out = [row.at(-1)];
    for (let t = 1; t <= top; t++) {
      const next = [];
      p.forEach((price, d) => {
        let best = row[d];
        if (d && next[d - 1].sum > best.sum) best = next[d - 1];
        for (let b = 0; b < d; b++) { const s = row[b].sum + price - p[b]; if (s > best.sum) best = { sum: s, list: [...row[b].list, [b, d]] }; }
        next.push(best);
      });
      row = next; out.push(row.at(-1));
    }
    return out;
  }
  /** Najbolja trgovina, pa najbolja u onome što je ostalo, i tako k puta. */
  function greedy(p, k) {
    let free = [[0, p.length - 1]], plan = [];
    for (let t = 0; t < k; t++) {
      let best = null;
      for (const part of free) for (let b = part[0]; b <= part[1]; b++) for (let e = b + 1; e <= part[1]; e++) if (p[e] > p[b] && (!best || p[e] - p[b] > best.win)) best = { win: p[e] - p[b], at: [b, e], part };
      if (!best) break;
      plan.push(best.at);
      free = free.flatMap((x) => (x === best.part ? [[x[0], best.at[0]], [best.at[1], x[1]]] : [x]));
    }
    return plan.sort((a, b) => a[0] - b[0]);
  }

  // ---------- zajedničko crtanje ----------
  const CW = 34, CH = 24;
  /** Grafik cene: tačke po danima, spojene linijama. */
  function board(p, { x0, width, y0, h }) {
    const n = p.length, step = n > 1 ? Math.min(70, width / (n - 1)) : 0, lo = Math.min(...p), hi = Math.max(...p);
    const X = (i) => x0 + i * step, Y = (i) => y0 + (hi === lo ? h / 2 : ((hi - p[i]) / (hi - lo)) * h);
    return {
      X,
      marks: (look = () => "idle", held = () => "idle") => [
        ...p.slice(1).map((_, i) => {
          // linija ide od ivice do ivice tačaka, da ne pređe preko cene
          const dx = step, dy = Y(i + 1) - Y(i), cut = Math.min(CW / 2 / dx, dy ? CH / 2 / Math.abs(dy) : Infinity);
          return mark.link("g" + i, X(i) + dx * cut, Y(i) + dy * cut, X(i + 1) - dx * cut, Y(i + 1) - dy * cut, { state: held(i) });
        }),
        ...p.map((v, i) => mark.cell("p" + i, X(i) - CW / 2, Y(i) - CH / 2, CW, CH, v, { size: 14, round: true, state: look(i) })),
        ...p.map((_, i) => mark.text("d" + i, X(i), y0 + h + 32, i, { anchor: "middle", cls: "label", size: 11 }))],
      /** Trgovina kao traka od dana kupovine do dana prodaje. */
      bar: (key, [b, e], y, text, state) => mark.cell(key, X(b) - 13, y, X(e) - X(b) + 26, 24, text, { size: 13, state }),
    };
  }
  const look = (plan, buy = "active", sell = "found") => (i) => (plan.some(([b]) => b === i) ? buy : plan.some(([, e]) => e === i) ? sell : "idle");
  const held = (plan, state = "active") => (i) => (plan.some(([b, e]) => i >= b && i < e) ? state : "dim");
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  const strong = (key, x, y, t) => mark.text(key, x, y, t, { cls: "strong", size: 16 });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko košta jedna trgovina manje", height: 420,
    lead: "Poznate su cene po danima. Kupuje se pa prodaje najviše <code>k</code> puta, i nova trgovina počinje tek kad se prethodna završi. Kolika je najveća ukupna zarada?",
    frames({ k, p }) {
      const all = rises(p), m = all.length, table = plans(p, m), use = Math.min(k, m), best = table[use], f = [], put = (o) => f.push(o);
      put({ title: `k = ${k}`, say: `Cene za ${p.length} ${plural(p.length, "dan", "dana", "dana")}. Broj ispod tačke je dan, a k = ${k} znači najviše ${deals(k)}. Ne moraju se sve iskoristiti.` });
      if (!m) put({ title: "cena nikad ne raste", say: "Cena nijednog dana nije viša nego prethodnog. Ko kupi, može da proda samo jeftinije ili isto, pa je najbolje ne raditi ništa." });
      else {
        put({ title: `svaki rast posebno: ${deals(m)}, zarada ${sum(p, all)}`, plan: all, say: `Da ograničenja nema, kupovalo bi se na dnu i prodavalo na vrhu svakog rasta. Takvih rasta je ${m}, i zajedno donose ${sum(p, all)}.${m <= k ? ` Dozvoljeno ih je ${k}, pa ograničenje ovde ne smeta.` : ` Dozvoljeno ih je samo ${k}.`}` });
        if (m > k) {
          const top = [...all].sort((a, b) => p[b[1]] - p[b[0]] - (p[a[1]] - p[a[0]])).slice(0, k).sort((a, b) => a[0] - b[0]), g = greedy(p, k), [st, sgr] = [sum(p, top), sum(p, g)];
          put({ title: `${k === 1 ? "najveći rast" : `${k} najveća rasta`.replace(/najveća rasta/, plural(k, "najveći rast", "najveća rasta", "najvećih rasta"))}: ${st}`, plan: top, say: `Prva pomisao: od tih rasta uzmi ${k === 1 ? "najveći" : `${k} najveća`.replace(/najveća/, plural(k, "najveći", "najveća", "najvećih"))}. Zarada je ${st}.${st < best.sum ? " Nije najbolje." : " Ovde je to slučajno i najbolje."}` });
          if (k > 1) put({ title: `najbolja, pa najbolja u ostatku: ${sgr}`, plan: g, say: `Druga pomisao: uzmi najbolju moguću trgovinu, pa najbolju u danima koji su ostali. Zarada je ${sgr}.${sgr < best.sum ? " Ni to nije najbolje: prva, pohlepna trgovina je prekrila dane koji bi se bolje iskoristili podeljeni." : " Ovde je i to slučajno najbolje."}` });
          put({ title: `najbolji plan: ${best.sum}`, plan: best.list, say: `Najviše što može je <b>${best.sum}</b>. ${best.sum > Math.max(st, sgr) ? "Nijedna od dve prečice ga ne nalazi." : "Na drugim cenama bi prečice pogrešile; probaj početni primer."}` });
          const long = best.list.find(([b, e]) => all.filter(([x, y]) => x >= b && y <= e).length > 1);
          if (long) { const inner = all.filter(([x, y]) => x >= long[0] && y <= long[1]), [a, b] = inner, loss = p[a[1]] - p[b[0]]; put({ title: `spajanje košta ${p[a[1]]} − ${p[b[0]]} = ${loss}`, plan: [long], inner, say: `Pogledaj trgovinu od dana ${long[0]} do dana ${long[1]}. Ona pokriva ${inner.length === 2 ? "dva rasta" : `${inner.length} ${plural(inner.length, "rast", "rasta", "rasta")}`} i pad${inner.length === 2 ? "" : "ove"} između. Dva rasta spojena u jednu trgovinu štede jednu trgovinu, a gube samo pad između njih, ovde ${loss}.` }); }
        }
        put({ title: "zarada prema broju trgovina", plan: best.list, table, use, say: `${m > k ? "Zato jedna" : "Da je dozvoljeno manje trgovina: svaka"} trgovina manje košta samo ono što je najjeftinije: izostavljen rast ili pad koji se pretrpi. Donji red kaže koliko donosi svaka sledeća trgovina: ${table.slice(1).map((x, i) => x.sum - table[i].sum).join(", ")}. ${m > 1 ? "Svaka donosi najviše koliko i prethodna, i na tome počivaju drugo i treće rešenje." : "Ovde je samo jedna."}` });
      }
      put({ title: `odgovor: ${best.sum}`, plan: best.list, table: m ? table : null, use, done: true, answer: best.sum, say: `Odgovor je <b>${best.sum}</b>${m ? `, ${using(best.list.length)}` : ""}. Traži se samo zarada, a ne i dani.` });
      return f;
    },
    draw(f, { p }) {
      const n = p.length, width = Math.min(70 * (n - 1), 620), b = board(p, { x0: 380 - width / 2, width, y0: 66, h: 130 }), plan = f.plan;
      const out = [mark.text("title", 380, 28, f.title, { anchor: "middle", size: 16, cls: "strong" }), ...b.marks(plan ? look(plan) : undefined, plan ? held(plan) : undefined)];
      if (plan) out.push(...plan.map((x) => b.bar("b" + x[0], x, 244, `+${p[x[1]] - p[x[0]]}`, f.done ? "found" : "active")));
      if (f.inner) out.push(...f.inner.map((x) => b.bar("n" + x[0], x, 276, `+${p[x[1]] - p[x[0]]}`, "compare")), label("in", 380, 324, "isti dani, svaki rast posebno", { anchor: "middle" }));
      if (f.table) {
        const w = 62, x = (j) => 250 + j * w;
        out.push(label("r0", 230, 312, "broj trgovina", { anchor: "end" }), label("r1", 230, 343, "najveća zarada", { anchor: "end" }), label("r2", 230, 379, "donosi poslednja", { anchor: "end" }));
        f.table.forEach((t, j) => {
          const on = j === f.use;
          out.push(label("h" + j, x(j) + 26, 312, j, { anchor: "middle" }), mark.cell("s" + j, x(j), 324, 52, 28, t.sum, { size: 15, state: on ? "found" : "idle" }));
          if (j) out.push(mark.cell("g" + j, x(j), 360, 52, 28, `+${t.sum - f.table[j - 1].sum}`, { size: 14, state: j <= f.use ? "active" : "dim" }));
        });
      }
      return out;
    },
    article: [
      ["Šta se traži", `
        <p>Najveća zbirna zarada od najviše ${code("k")} trgovina. Trgovina je kupovina jednog dana i prodaja nekog kasnijeg. U svakom trenutku se drži najviše jedna akcija.</p>
        <pre>k = 2, cene 2 4 1          ->   2
k = 2, cene 3 2 6 5 0 3   ->   7   (2 → 6, pa 0 → 3)</pre>`],
      ["Opšti oblik tri ranija zadatka", `
        <p>Za k = 1 je to <a href="../leetcode_0121_best_time_stock/index.html">zadatak 121</a>, za k = 2 <a href="../leetcode_0123_best_time_stock_3/index.html">123</a>, a bez ograničenja <a href="../leetcode_0122_best_time_stock_2/index.html">122</a>. Ovde je k deo ulaza, pa broj promenljivih ne može da se upiše u kod unapred.</p>`],
      ["Zašto prečice greše", `
        <p>U početnom primeru su rasti 3, 4, 7 i 4. Dva najveća daju 11. Najbolja pojedinačna trgovina je 1 → 9 i donosi 8, a posle nje ostaje još samo 0 → 4, ukupno 12. Najbolji plan je 1 → 7 i 2 → 9, dakle 6 + 7 = 13.</p>
        <p>Prva prečica ne vidi da spajanje malih rasta može da vredi više od velikog. Druga uzme najduži zalet, pa više ne može da ga preseče na najdubljem padu.</p>`],
      ["Ključno zapažanje", `
        <p>Krene se od plana koji uzima svaki rast. Broj trgovina se smanjuje za jedan na dva načina: ili se izostavi ceo rast, ili se dva susedna spoje i pretrpi se pad između njih. U oba slučaja se gubi neki iznos, i bira se najmanji. Zato zarada, gledana prema broju trgovina, raste sve sporije: 8, 13, 17, 18. Razlike su 8, 5, 4, 1.</p>
        <p>Pažnja: to ne znači da je plan za dve trgovine nastavak plana za jednu. Za k = 1 se drži od 1 do 9, a za k = 2 se taj isti period preseče. <b>Iznosi</b> se ređaju lepo, a <b>dani</b> ne.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>k je od 1 do 100, dana je od 1 do 1.000, a cene od 0 do 1.000.</li>
        <li>Svaka korisna trgovina troši bar dva dana, pa ih nikad nema više od polovine broja dana. Za k ≥ n/2 ograničenje ne postoji.</li>
        <li>Zarada je najviše 100 · 1.000 = 100.000, pa je ${code("i32")} dovoljan.</li></ul>`],
      ["Zamke", `
        <ul><li><b>„Najviše“, a ne „tačno“.</b> Kad cena samo pada, odgovor je 0.</li>
        <li><b>Veliko k.</b> Za k = 100 i deset dana ne treba praviti sto stanja.</li>
        <li><b>Prodaja i kupovina istog dana.</b> Dozvoljena je, ali nikad ne pomaže: to je isto što i držati dalje.</li></ul>`],
    ],
  };

  // ---------- 1. stanja ----------
  const states = {
    id: "stanja", tab: "1. Stanja", name: "Stanja po broju trgovina", file: "states", title: "Kupio prvu, prodao prvu, kupio drugu…", height: 440,
    time: "O(n · min(k, n/2))", space: "O(min(k, n/2))",
    lead: "Svakog dana se zna koliko je trgovina završeno i da li se akcija drži. Za svaki takav položaj se pamti najviše novca koje je do sada moglo da se ima. Novi dan menja svaki broj najviše jednom.",
    pro: "Kratko, i lako se menja kad pravila dobiju proviziju ili pauzu; za k = 2 najbrže", con: "Vreme raste sa k, iako dodatne trgovine donose sve manje",
    why: [["Prednost", "Ista petlja rešava i varijante na kojima zapažanje o dobicima ne važi."], ["Mana", "Za k = 100 svaki dan menja 200 brojeva, a većina se ne promeni."]],
    frames({ k, p }) {
      const trades = Math.min(k, p.length >> 1), f = [], hold = Array(trades).fill(null), free = Array(trades + 1).fill(0), t = [];
      const snap = (o) => f.push({ t: t.map((c) => ({ ...c })), trades, ...o });
      snap({ hl: ["let trades = (k as usize).min(prices.len() / 2);"], say: trades ? `Dana ima ${p.length}, a trgovina troši bar dva, pa je dovoljno pratiti ${deals(trades)}${k > trades ? `, a ne ${k}` : ""}. Svaka ima dva reda: „drži“ posle kupovine i „prodao“ posle prodaje. Pre prvog dana je na računu 0.` : "Jedan dan nije dovoljan ni za jednu trgovinu, pa nema nijednog reda. Ostaje samo početnih 0." });
      let soldOnce = 0, boughtOnce = 0, splitOnce = 0;
      p.forEach((price, d) => {
        const col = {}, from = {}; t.push(col);
        const sold = [];
        for (let i = 0; i < trades; i++) { const now = hold[i] == null ? -Infinity : hold[i] + price; if (now > free[i + 1]) { sold.push([i, hold[i], now]); free[i + 1] = now; from["s" + i] = true; } col["s" + i] = free[i + 1]; }
        if (trades) snap({ d, part: "sell", from: { ...from }, hl: ["*cash = (*cash).max(held + price);"], say: `Dan ${d}, cena ${price}, prodaja. ${sold.length ? `${sold.slice(0, 2).map(([i, h, v]) => `Trgovina ${i + 1}: ${sg(h)} + ${price} = ${v}`).join(". ")}${sold.length > 2 ? `, i još ${sold.length - 2} ${plural(sold.length - 2, "bolja prodaja", "bolje prodaje", "boljih prodaja")}` : ""}. ${soldOnce++ ? "Više je nego do juče, pa se upisuje." : "To je više nego do sada, pa se broj menja. Strelica pokazuje iz kog je reda stigao novac."}` : d === 0 ? "Još se ništa ne drži, pa nema šta da se proda." : "Nijedna prodaja nije bolja od dosadašnjih, pa se svi brojevi prepisuju."}` });
        const got = [];
        for (let i = 0; i < trades; i++) { const now = free[i] - price; if (hold[i] == null || now > hold[i]) { got.push([i, free[i], now]); hold[i] = now; from["h" + i] = true; } col["h" + i] = hold[i]; }
        const rich = got.find(([i, cash]) => i && cash > 0);
        if (trades) snap({ d, part: "buy", from: { ...from }, hl: ["*held = (*held).max(cash - price);"], say: `Dan ${d}, cena ${price}, kupovina. ${got.length ? `${got.slice(0, 2).map(([i, c, v]) => `Trgovina ${i + 1}: ${c} − ${price} = ${sg(v)}`).join(". ")}${got.length > 2 ? `, i još ${got.length - 2}` : ""}. ${!boughtOnce++ ? "Broj je stanje na računu dok se drži, pa sme da bude negativan." : rich && !splitOnce++ ? `Trgovina ${rich[0] + 1} kreće od novca koji je donela prethodna.` : "Bolje je od dosadašnjeg."}` : "Ranije je kupljeno povoljnije, pa kupovina danas ne menja ništa."}` });
      });
      const ans = free[trades], plan = plans(p, trades)[trades].list, way = {};
      plan.forEach(([b, e], i) => { for (let d = b; d < e; d++) way[`h${i},${d}`] = 1; const until = plan[i + 1]?.[0] ?? p.length; for (let d = e; d < until; d++) way[`s${i},${d}`] = 1; });
      snap({ way, done: true, answer: ans, hl: ["free[trades]"], say: `Odgovor je poslednji broj u poslednjem redu: <b>${ans}</b>. ${plan.length ? `Istaknuta polja su jedan takav plan: ${plan.map(([b, e]) => `kupi po ${p[b]}, prodaj po ${p[e]}`).join(", pa ")}.${plan.length < trades ? " Preostale trgovine nisu iskorišćene; njihovi redovi su samo preuzeli isti broj." : ""}` : "Nijedna kupovina se nije isplatila."}` });
      return f;
    },
    draw(f, { p }) {
      const CX = 120, SX = Math.min(64, 600 / p.length), w = SX - 14, RY = 36, y0 = 62, out = [label("pr", 108, 40, "cena", { anchor: "end" })];
      const y = (r) => y0 + r * RY, x = (d) => CX + d * SX, size = 13;
      p.forEach((v, d) => out.push(mark.cell("p" + d, x(d), 22, w, 26, v, { size: 14, round: true, state: f.d === d ? "active" : "idle" })));
      for (let i = 0; i < f.trades; i++) {
        out.push(label("lh" + i, 108, y(2 * i) + 17, `drži ${i + 1}.`, { anchor: "end" }), label("ls" + i, 108, y(2 * i + 1) + 17, `prodao ${i + 1}.`, { anchor: "end" }));
        p.forEach((_, d) => [["h", 2 * i], ["s", 2 * i + 1]].forEach(([kind, r]) => {
          const name = kind + i, v = f.t[d]?.[name], now = f.d === d && f.part === (kind === "s" ? "sell" : "buy"), hit = now && f.from[name];
          out.push(mark.cell(`${name},${d}`, x(d), y(r), w, 24, v == null ? "" : sg(v), { size, state: f.done ? (f.way[`${name},${d}`] ? "found" : "dim") : hit ? "active" : v == null ? "ghost" : now ? "compare" : f.d === d ? "seen" : "idle" }));
          if (hit && kind === "s") out.push(mark.link("a" + name, x(d - 1) + w + 1, y(r - 1) + 14, x(d) - 2, y(r) + 8, { arrow: true, state: "active" }));
          if (hit && kind === "h" && i) out.push(mark.link("a" + name, x(d) + w / 2, y(r) - 11, x(d) + w / 2, y(r) - 1, { arrow: true, state: "active" }));
        }));
      }
      if (!f.trades) out.push(strong("none", 120, 90, f.done ? "odgovor: 0" : "free = [0]"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Šta se sme sutra zavisi od dve stvari: koliko je trgovina završeno i da li se akcija drži. Takvih položaja ima 2k. Za svaki je dovoljno pamtiti najveći mogući iznos na računu, jer dve istorije u istom položaju imaju potpuno iste mogućnosti nadalje. To je ${concept("dp-sa-stanjima", "DP sa stanjima")}, sa lancem iz <a href="../leetcode_0123_best_time_stock_3/index.html#stanja">zadatka 123</a> produženim na k karika.</p>
        <pre>0 → drži 1. → prodao 1. → drži 2. → prodao 2. → …</pre>`],
      ["Šta tačno piše u polju", `
        <p>${code("hold[t]")} je najviše novca ako se upravo drži akcija iz trgovine t + 1, a ${code("free[t]")} ako je završeno <b>najviše</b> t trgovina. Zbog tog „najviše“ je dovoljno na kraju pročitati samo poslednji broj, bez traženja najvećeg.</p>`],
      ["Zašto smeju iste ćelije za juče i danas", `
        <p>Prodaja menja ${code("free")}, a kupovina zatim čita već promenjeno ${code("free")}. To dozvoljava da se istog dana proda i ponovo kupi. Takav par ne donosi ni gubitak ni dobitak u odnosu na držanje, pa ne kvari najveći iznos. Kad bi postojala provizija ili obavezna pauza, ovo bi moralo da se promeni.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · min(k, n/2)).</b> Za 1.000 dana i k = 100 ima 1.000 · 200 = 200.000 malih koraka. <b>Memorija, O(min(k, n/2))</b>: najviše 201 broj.</p>
        <p>Bez ograničenja ${code("min")} bi za k = 100 i 10 dana radilo deset puta više posla nego što treba. Ograničenje vredi i radi zaštite: k može da bude proizvoljan broj, a memorija zavisi od njega.</p>`],
      ["Zamke", `
        <ul><li><b>Početna vrednost.</b> ${code("hold")} pre prvog dana ne sme da bude 0, jer bi to bila akcija dobijena besplatno. Mora da bude „nemoguće“.</li>
        <li><b>Prelivanje.</b> Ovde se od „nemoguće“ nikad ne oduzima, pa bi prošao i ${code("i32::MIN")}. Polovina je navika koja štiti kad se doda provizija.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Dve odvojene petlje, umesto jedne koja menja oba niza, dozvoljavaju prevodiocu da više polja obradi jednom naredbom: u svakoj petlji broj zavisi samo od drugog niza.</li>
        <li>${concept("zip", "zip")} spaja ${code("free[1..]")} sa ${code("hold")}, pa je pomak za jedan napisan na jednom mestu, i nema ni indeksa ni provera granica.</li></ul>`],
    ],
  };

  // ---------- 2. kazna ----------
  const fee = {
    id: "kazna", tab: "2. Kazna po trgovini", name: "Kazna po trgovini", file: "fee_search", title: "Umesto brojanja, naplati", height: 440,
    time: "O(n log C)", space: "O(1)",
    lead: "Zaboravi na k i naplati svaku trgovinu. Što je kazna veća, to se manje trgovina isplati. Polovljenjem se nađe najmanja kazna kod koje ih ostane najviše k, pa se naplaćeno vrati. C je najveća cena.",
    pro: "Ne pamti ništa, a vreme ne zavisi od k", con: "Traži dokaz da svaka sledeća trgovina donosi najviše koliko prethodna",
    why: [["Prednost", "Radi i kad se jedan izbor računa komplikovano, samo ako umeš da ga rešiš bez ograničenja broja."], ["Mana", "Jedanaest prolaza sa grananjem koje procesor teško pogađa, pa je ovde najsporije ili blizu toga."]],
    frames({ k, p }) {
      const m = rises(p).length, table = plans(p, m), f = [], log = [];
      let low = 0, high = Math.max(0, ...p), probes = 0;
      const pick = (c) => { let j = 0; table.forEach((x, i) => { if (x.sum - c * i > table[j].sum - c * j) j = i; }); return j; };
      const snap = (o) => f.push({ low, high, log: [...log], ...o });
      snap({ table, hl: ["let (mut low, mut high) ="], say: `Kazna je između 0 i najveće cene, ${high}: tolika kazna pojede svaku zaradu. Tabela dole služi samo objašnjenju. Program te brojeve ne zna, jer bi onda odgovor već bio poznat.` });
      while (low < high) {
        const c = low + ((high - low) >> 1), j = pick(c), net = table[j].sum - c * j, tie = table.findLastIndex((x, i) => x.sum - c * i === net);
        snap({ c, j, table, hl: ["hold = hold.max((free.0 - price - fee, free.1 - 1));"], say: `Kazna ${c}. ${probes === 0 ? `U jednom prolazu, sa samo dva stanja (drži, ne drži), nađe se plan koji posle kazne ostavlja najviše. To je plan ${using(j)}, i ostavlja ${net}. Red „ostaje“ pokazuje zašto: svaka trgovina se sada računa ${c} manje.` : `Najviše ostavlja plan ${using(j)}: ${net}.`}${tie > j ? ` Isto toliko ostavlja i plan sa ${tie}. Kad je svejedno, uzima se manji broj.` : ""}` });
        const ok = j <= k, was = [low, high];
        if (ok) high = c; else low = c + 1;
        log.push({ c, j, ok }); probes++;
        snap({ c, j, table, verdict: ok, hl: [ok ? "high = fee;" : "low = fee + 1;"], say: ok ? `Plan ${using(j)} je dozvoljen, jer je k = ${k}. ${low < high ? "Možda je dovoljna i manja kazna" : "Manje kazne su već otpale"}, pa je raspon sa ${was[0]}–${was[1]} spao na ${low}–${high}.` : `Plan ${using(j)} prelazi dozvoljeno, jer je k = ${k}. Manja kazna bi dozvolila bar isto toliko, pa otpadaju sve do ${c}. Ostaje ${low}–${high}.` });
      }
      const j = pick(low), net = table[j].sum - low * j, ans = net + low * k;
      snap({ c: low, j, table, done: true, answer: ans, hl: ["with_fee(&prices, low).0 + low * k"], say: low ? `Najmanja dovoljna kazna je ${low}. Posle nje ostaje ${net}, a vraća se kazna za k = ${k}: ${net} + ${low} · ${k} = <b>${ans}</b>.${j < k ? ` Nađeni plan ima samo ${j}, ali sa ovom kaznom jednako ostavlja i plan sa tačno ${k}, pa se vraća za ${k}.` : ""}` : `Dovoljna je i kazna 0: i bez nje se ne isplati više od ${deals(j)}, a dozvoljeno je ${k}. Nema šta da se vrati, pa je odgovor <b>${ans}</b>.` });
      return f;
    },
    draw(f, { p }) {
      const b = board(p, { x0: 40, width: 420, y0: 46, h: 110 }), plan = f.j != null ? f.table[f.j].list : null, c = f.c, RX = 510, out = [...b.marks(plan ? look(plan) : undefined, plan ? held(plan) : undefined)];
      if (plan) out.push(...plan.map((x) => b.bar("b" + x[0], x, 200, `${p[x[1]] - p[x[0]]}−${c}`, f.done ? "found" : "active")));
      // tabela za objašnjenje
      const w = 56, x = (j) => 130 + j * w, rows = [["zarada", (t) => t.sum], ...(c != null ? [["kazna", (_, j) => sg(-c * j)], ["ostaje", (t, j) => sg(t.sum - c * j)]] : [])];
      out.push(label("tj", 116, 272, "trgovina", { anchor: "end" }), ...f.table.map((_, j) => label("tj" + j, x(j) + 24, 272, j, { anchor: "middle" })));
      rows.forEach(([name, get], r) => { out.push(label("tl" + r, 116, 301 + r * 36, name, { anchor: "end" })); f.table.forEach((t, j) => out.push(mark.cell(`t${r},${j}`, x(j), 282 + r * 36, 48, 28, get(t, j), { size: 13, state: j === f.j ? (f.done ? "found" : "active") : "idle" }))); });
      out.push(label("tn", 130, 410, "tabela je samo za čitaoca, program je ne pravi"));
      // raspon i pokušaji
      out.push(label("rl", RX, 36, "raspon mogućih kazni"), mark.cell("lo", RX, 46, 70, 30, f.low, { size: 15, sub: "low", state: f.done ? "found" : "idle" }), mark.cell("mi", RX + 80, 46, 70, 30, f.done || c == null ? "" : c, { size: 15, sub: "fee", state: f.done || c == null ? "ghost" : "active" }), mark.cell("hi", RX + 160, 46, 70, 30, f.high, { size: 15, sub: "high", state: f.done ? "found" : "idle" }),
        ...f.log.map((g, i) => mark.text("q" + i, RX, 124 + i * 20, `kazna ${g.c}: ${deals(g.j)}, ${g.ok ? "dovoljna" : "premala"}`, { size: 13, cls: i === f.log.length - 1 ? "strong" : "" })));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Smeta uslov „najviše k“. Bez njega je zadatak lak: <a href="../leetcode_0122_best_time_stock_2/index.html#stanja">dva stanja</a> i jedan prolaz. Zato se uslov skine, a umesto njega se uvede cena: svaka trgovina košta ${code("fee")}. Trgovina koja donosi manje od toga se više ne isplati, pa se njihov broj sam smanji.</p>
        <p>Ovaj postupak se zove ${concept("kazna-umesto-ogranicenja", "kazna umesto ograničenja")}.</p>`],
      ["Zašto se na kraju dobije tačan odgovor", `
        <p>Neka ${code("best(j)")} bude najveća zarada sa najviše j trgovina, a ${code("ostaje(fee)")} najveća vrednost ${code("best(j) − fee · j")}.</p>
        <ul><li>Najbolji plan sa najviše k trgovina plati najviše ${code("fee · k")}, pa je ${code("ostaje(fee) + fee · k ≥ best(k)")} za <b>svaku</b> kaznu. Dobijeni broj nikad nije premali.</li>
        <li>Jednako je kad je baš plan sa k trgovina među najboljima za tu kaznu. To važi za najmanju kaznu kod koje je dovoljno najviše k. Kazna za jedan manja traži više od k trgovina, dakle sledeća trgovina donosi bar koliko i ova kazna, a pošto su cene celi brojevi, između te dve kazne nema ničega.</li></ul>
        <p>Drugi deo traži da dobici od svake sledeće trgovine ne rastu. Ovde su 8, 5, 4, 1, i kazna 4 ostavlja tačno one veće od nje: 8 i 5.</p>`],
      ["Šta kad je nerešeno", `
        <p>Za cene 0 3 0 3 0 3 svaka od tri trgovine donosi 3. Sa kaznom 2 se isplate sve tri, a sa kaznom 3 nijedna više ništa ne donosi: plan sa 0, 1, 2 i 3 trgovine ostavlja isto, 0. Nijedna kazna ne daje baš k = 2. Zato se ne gleda koliko je trgovina nađeno, nego se vrati kazna za k: 0 + 3 · 2 = 6.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log C).</b> Za cene do 1.000 ima najviše 10 pokušaja i jedan završni prolaz, svaki kroz svih n dana. Broj k se ne pojavljuje. <b>Memorija, O(1)</b>: dva para brojeva.</p>`],
      ["Zamke", `
        <ul><li><b>Vraćanje za pogrešan broj.</b> Vraća se ${code("fee · k")}, a ne kazna za pronađeni broj trgovina. Kad ima jednakih dobitaka, to nije isto.</li>
        <li><b>Bez pravila za nerešeno.</b> Ako se kod iste zarade broj trgovina bira proizvoljno, uslov polovljenja ume da laže. Ovde se uvek uzima najmanji.</li>
        <li><b>Korišćenje bez dokaza.</b> Kad dobici mogu i da porastu, neki broj k ne može da se dobije nijednom kaznom, i rezultat je pogrešan bez ikakve greške u radu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Parovi se porede redom: prvo zarada, pa drugi broj. Pošto je broj trgovina zapisan kao negativan, običan ${code("max")} kod iste zarade sam bira manje trgovina.</li>
        <li>Oba broja mogu da stanu i u jedan ${code("i32")}: zarada puta 1.024 minus broj trgovina. U probi je to bilo oko 1,8 puta brže za 1.000 dana i k = 100, ali i dalje sporije od dolina i vrhova, pa je ostavljen čitljiviji oblik.</li></ul>`],
    ],
  };

  // ---------- 3. doline i vrhovi ----------
  const valley = {
    id: "doline", tab: "3. Doline i vrhovi", name: "Doline i vrhovi", file: "valley_peak", best: true, technique: ["Monotonic stack", "Quickselect"], title: "Rastavi zaradu na nezavisne dobitke", height: 440,
    time: "O(n)", space: "O(n)",
    lead: "Jedan prolaz pretvori cene u spisak dobitaka, tako da je zarada sa najviše k trgovina jednostavno zbir k najvećih. Trgovine koje još mogu da se produže čekaju na steku.",
    pro: "Linearno, i vreme gotovo ne zavisi od k; isti spisak dobitaka daje odgovor za svako k", con: "Za k = 2 sporije od stanja; tačnost se ne vidi iz koda, mora da se dokaže",
    why: [["Zašto ovo", "Jedino je O(n) i u najgorem slučaju, a sa k = 100 je u merenju najbrže."], ["Kada ne", "Kad svaka prodaja povlači pauzu ili neko drugo pravilo: tada dobici nisu nezavisni, a stanja i dalje rade."]],
    frames({ k, p }) {
      const f = [], open = [], gains = [], n = p.length;
      const snap = (o) => f.push({ open: open.map((x) => [...x]), gains: gains.map((x) => ({ ...x })), ...o });
      snap({ hl: ["let mut days = prices.into_iter().peekable();"], say: "Cena se čita kao niz dolina i vrhova. Ispod grafika će stajati stek otvorenih trgovina, a desno spisak dobitaka koji su već sigurni." });
      let merged = 0, closed = 0, nested = 0, d = 0;
      while (d < n) {
        let b = d; while (d + 1 < n && p[d + 1] <= p[d]) d++;
        b = d; while (d + 1 < n && p[d + 1] >= p[d]) d++;
        const e = d++; let from = b;
        snap({ pair: [b, e], hl: ["let mut peak = valley;"], say: b === e ? `Cena do kraja samo pada, do ${p[b]}. Dolina i vrh su ista tačka, pa je dobitak 0 i neće smetati.` : `Sledeća dolina je ${p[b]} (dan ${b}), a vrh posle nje ${p[e]} (dan ${e}).` });
        while (open.length && p[open.at(-1)[0]] >= p[b]) {
          const t = open.pop(), win = p[t[1]] - p[t[0]];
          gains.push({ win, why: `${p[t[1]]} − ${p[t[0]]}, cela`, kind: "whole" });
          snap({ pair: [b, e], fresh: true, hl: ["gains.push(high - low);"], say: `Trgovina ${p[t[0]]} → ${p[t[1]]} je završena. ${closed++ ? `Dolina ${p[b]} nije viša od ${p[t[0]]}, pa se od ${p[t[0]]} više ne isplati držati.` : `Nova dolina, ${p[b]}, nije viša od njene. Za svaku kasniju prodaju je bolje kupiti sada, pa se stara trgovina više nikad ne produžava.`} Dobitak ${win} ide u spisak.` });
        }
        while (open.length && p[open.at(-1)[1]] <= p[e]) {
          const t = open.pop(), win = p[t[1]] - p[from];
          gains.push({ win, why: `${p[t[1]]} − ${p[from]}, prekid`, kind: "cut" });
          const say = merged++ ? `I ovde je novi vrh viši: ${p[t[0]]} → ${p[t[1]]} i ${p[from]} → ${p[e]} postaju ${p[t[0]]} → ${p[e]}, a prekid na padu vredi ${p[t[1]]} − ${p[from]} = ${win}.` : `Vrh ${p[e]} je bar kao stari vrh ${p[t[1]]}, a dolina ${p[from]} je viša od stare, ${p[t[0]]}. Jedna trgovina bi išla ${p[t[0]]} → ${p[e]}. Dve bi donele još ${p[t[1]]} − ${p[from]} = ${win}, jer ne trpe pad između. Zato se zapisuju dva nezavisna dobitka: duga trgovina ostaje otvorena, a prekid ${win} je siguran.`;
          from = t[0];
          snap({ pair: [from, e], fresh: true, hl: ["gains.push(high - valley);", "valley = low;"], say });
        }
        const inside = open.length;
        open.push([from, e]);
        snap({ top: true, hl: ["open.push((valley, peak));"], say: inside ? `${p[from]} → ${p[e]} ide na stek, iznad ${p[open.at(-2)[0]]} → ${p[open.at(-2)[1]]}.${nested++ ? "" : " Dolina joj je viša, a vrh niži, pa je cela unutar raspona cena stare. Nijedna još ne može da se zatvori: obe mogu da se produže ako cena ponovo poraste."}` : `${p[from]} → ${p[e]} ${merged || closed || d > 5 ? "ide na stek." : "čeka na steku. Ako kasnije dođe viši vrh, trgovina će se produžiti."}` });
      }
      while (open.length) { const t = open.shift(); gains.push({ win: p[t[1]] - p[t[0]], why: `${p[t[1]]} − ${p[t[0]]}, cela`, kind: "whole" }); }
      snap({ fresh: true, hl: ["gains.extend(open.iter().map(|(low, high)| high - low));"], say: `Dana više nema, pa se i otvorene trgovine završavaju onakve kakve jesu. Zbir svih dobitaka je ${gains.reduce((s, g) => s + g.win, 0)}, isto što i zbir svih rasta: ništa nije izgubljeno, samo je drugačije podeljeno.` });
      const order = gains.map((g, i) => [g.win, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, k), chosen = order.map(([, i]) => i), ans = order.reduce((s, [v]) => s + v, 0), plan = plans(p, Math.min(k, n))[Math.min(k, n)].list;
      snap({ chosen, plan, done: true, answer: ans, hl: k < gains.length ? ["gains.select_nth_unstable_by(k, |a, b| b.cmp(a));"] : ["gains.iter().sum()"], say: `${k < gains.length ? (k === 1 ? "Uzima se najveći dobitak" : `${k % 10 >= 2 && k % 10 <= 4 ? "Uzimaju" : "Uzima"} se ${k} ${plural(k, "najveći", "najveća", "najvećih")}`) : "Dobitaka nema više od k, pa se uzimaju svi"}: ${order.map(([v]) => v).join(" + ")}${order.length > 1 ? ` = <b>${ans}</b>` : `, dakle <b>${ans}</b>`}.${chosen.some((i) => gains[i].kind === "cut") ? " Uzet prekid znači da se duga trgovina na tom padu deli na dve." : ""}${plan.length ? ` Stvarne trgovine su ispod grafika: ${plan.map(([b, e]) => `${p[b]} → ${p[e]}`).join(", ")}.` : ""}` });
      return f;
    },
    draw(f, { p }) {
      const b = board(p, { x0: 40, width: 420, y0: 46, h: 130 }), RX = 510, focus = f.plan ?? (f.pair ? [f.pair] : []);
      const out = [...b.marks(f.plan ? look(f.plan) : f.pair ? look([f.pair], "active", "compare") : undefined, focus.length ? held(focus) : undefined)];
      out.push(label("sl", 24, 246, f.done ? "trgovine" : "stek otvorenih trgovina (dno je gore)"));
      if (f.done) out.push(...f.plan.map((x, i) => b.bar("o" + i, x, 258, `${p[x[0]]}→${p[x[1]]}`, "found")));
      else out.push(...f.open.map((x, i) => b.bar("o" + i, x, 258 + i * 30, x[0] === x[1] ? "0" : `${p[x[0]]}→${p[x[1]]}`, f.top && i === f.open.length - 1 ? "active" : "seen")));
      out.push(label("gl", RX, 36, "dobici"), ...f.gains.flatMap((g, i) => [
        mark.cell("g" + i, RX, 48 + i * 38, 54, 30, g.win, { size: 16, state: f.done ? (f.chosen.includes(i) ? "found" : "dim") : f.fresh && i === f.gains.length - 1 ? "active" : "seen" }),
        mark.text("w" + i, RX + 66, 68 + i * 38, g.why, { cls: "label", size: 13, state: f.done && !f.chosen.includes(i) ? "dim" : undefined })]));
      if (f.done) out.push(strong("sum", RX, 300, `zbir: ${f.answer}`));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Da su trgovine nezavisne, uzelo bi se k najvećih i posao bi bio gotov. Nisu, jer se susedni rasti mogu spajati. Ali može da se napravi drugi spisak, u kom brojevi <b>jesu</b> nezavisni. U njemu su dve vrste dobitaka:</p>
        <ul><li><b>cela trgovina</b>, od doline do najvišeg vrha do kog se isplati držati;</li>
        <li><b>prekid</b>: koliko se dobije ako se duga trgovina preseče na padu, dakle proda pre pada i kupi posle njega.</li></ul>
        <pre>1 → 4, 3 → 7   =   1 → 7 (dobitak 6)   i   prekid 4 − 3 (dobitak 1)
   3 + 4       =          6            +            1</pre>`],
      ["Zašto spajanje ništa ne kvari", `
        <p>Neka je stara trgovina L₁ → H₁, a nova L₂ → H₂, i neka je L₁ &lt; L₂ i H₁ ≤ H₂. Nad tim danima je najbolja jedna trgovina L₁ → H₂, a najbolje dve su obe posebno. Razlika je</p>
        <pre>(H₁ − L₁) + (H₂ − L₂) − (H₂ − L₁) = H₁ − L₂</pre>
        <p>To je vrednost prekida. On nije veći od duge trgovine, jer je L₁ &lt; L₂ i H₁ ≤ H₂, pa se među k najvećih nikad ne nađe prekid bez trgovine koju preseca. Ostatku niza se par predstavlja samo svojom najnižom dolinom i najvišim vrhom, i to je sve što kasnije može da zatreba.</p>`],
      ["Kada je trgovina konačno završena", `
        <p>Kad se pojavi dolina koja nije viša od njene. Za svaku prodaju posle nove doline je kupovina u njoj bar jednako dobra kao kupovina po L₁. Zato se dobitak H₁ − L₁ odmah zapisuje.</p>
        <p>Treći slučaj je dolina viša od stare, a vrh niži. Tada ni jedno pravilo ne važi i nova trgovina se stavi preko stare. Na steku su zato doline odozdo naviše sve više, a vrhovi sve niži. To je ${concept("monotoni-stek", "monotoni stek")}, samo sa parovima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki dan se pročita jednom. Svaki par dolina–vrh jednom uđe na stek i najviše jednom izađe, a parova ima najviše oko n/2. Izbor k najvećih ne traži ${concept("sortiranje", "sortiranje")}: ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")} je linearan, u standardnoj biblioteci i u najgorem slučaju.</p>
        <p><b>Memorija, O(n)</b>: za 1.000 dana najviše 500 parova na stack-u i 500 dobitaka, dakle 6 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Koja se dolina oduzima.</b> Prekid je stari vrh minus <b>nova</b> dolina. Posle spajanja se dolina pomeri na staru, pa sledeće spajanje u istoj petlji računa sa njom.</li>
        <li><b>Redosled dve petlje.</b> Prvo se izbacuju završene, pa se onda spaja. Obrnuto bi se spojilo sa trgovinom čija je dolina viša, i ne bi važio račun od malopre.</li>
        <li><b>Jednake cene.</b> Ravan deo pripada i padu i rastu. Zato u obe petlje stoji poređenje sa jednakošću.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("peekable", "next_if")} uzima sledeću cenu samo ako odgovara uslovu. Cena koja ne odgovara ostaje za narednu petlju, pa nema ni indeksa ni provere kraja.</li>
        <li>${code("pop_if")} isto to radi na vrhu steka. Postoji od Rusta 1.86; u starijem se piše ${code("last")}, provera, pa ${code("pop")}.</li>
        <li>${code("select_nth_unstable_by(k, …)")} rasporedi niz tako da je ispred mesta k tačno k najvećih. Traži da mesto k postoji, pa se poziva samo kad je k manje od broja dobitaka.</li></ul>`],
    ],
  };

  LC.start({
    number: 188, title: "Best Time to Buy and Sell Stock IV", difficulty: "Teško", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "najveci-rast",
      summary: "Najveća zarada na poznatim cenama sa najviše k kupovina i prodaja.",
      topics: ["Dynamic programming", "Array"],
      techniques: ["Binary search", "State machine DP", "Quickselect", "Lagrangian relaxation", "Monotonic stack"],
      structures: ["Stack", "Vec"],
      rust: ["extend", "fold", "i32::MIN and i32::MAX", "peekable", "push and pop", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "k", label: "k", size: 4 }, { id: "p", label: "prices", size: 28 }],
      presets: [
        { label: "Obe prečice greše", values: { k: "2", p: "6 1 4 3 7 2 9 0 4" } },
        { label: "LeetCode 2", values: { k: "2", p: "3 2 6 5 0 3" } },
        { label: "Trgovina unutar trgovine", values: { k: "2", p: "1 9 3 6 4 5 2 8" } },
        { label: "Jednaki dobici", values: { k: "2", p: "0 3 0 3 0 3" } },
        { label: "Veliko k", values: { k: "100", p: "6 1 4 3 7 2 9 0 4" } },
        { label: "Samo pad", values: { k: "3", p: "9 7 4 1" } },
        { label: "LeetCode 1", values: { k: "2", p: "2 4 1" } },
      ],
      parse(v) {
        const k = Number(v.k.trim()), p = v.p.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t) || +t > 99) throw new Error(`prices: „${t}“ nije ceo broj od 0 do 99.`); return +t; });
        if (!Number.isInteger(k) || k < 1 || k > 100) throw new Error("k: potreban je ceo broj od 1 do 100.");
        if (!p.length || p.length > 10) throw new Error("prices: za prikaz treba od 1 do 10 cena.");
        return { k, p };
      },
      random(rnd) { const r = (x) => Math.floor(rnd() * x), top = [3, 10, 100][r(3)]; return { k: r(8) ? 1 + r(4) : 100, p: Array.from({ length: 1 + r(10) }, () => r(top)) }; },
      /** Nezavisno od scena: svaka odluka svakog dana, rekurzijom. */
      valid({ k, p }, ans) {
        const go = (d, hold, left) => { if (d === p.length) return hold ? -Infinity : 0; const skip = go(d + 1, hold, left); return Math.max(skip, hold ? p[d] + go(d + 1, false, left) : left ? go(d + 1, true, left - 1) - p[d] : -Infinity); };
        return ans === go(0, false, k);
      },
    },
    scenes: [task, states, fee, valley],
    compare: {
      nLabel: "broj dana",
      layouts: [["k100", "k = 100, slučajne cene"], ["k10", "k = 10, slučajne cene"], ["k2", "k = 2, slučajne cene"], ["walk", "k = 100, slučajan hod"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije cene. Pravljenje ulaza i oslobađanje memorije se ne mere. Slučajan hod menja cenu za najviše 30 dnevno. Merenje ide do 1.000 dana, jer zadatak ne dozvoljava više.",
      verdictTitle: "Izabrano: doline i vrhovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const r = at("k100", 1000), two = at("k2", 1000);
        const names = { states: "stanja", fee_search: "kazna" }, kinds = { k100: "k = 100", k10: "k = 10", k2: "k = 2", walk: "slučajan hod i k = 100" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).map((k) => {
          const worse = bench[l].filter((b) => b[k] < b.valley_peak), most = Math.max(...worse.map((b) => b.valley_peak / b[k]));
          return worse.length ? `${names[k]} za ${kinds[l]}, n = ${worse.map((b) => num(b.n)).join(", ")}, najviše ${x(most, 1)} puta brže` : null;
        })).filter(Boolean);
        return `<p>Jedino je linearno bez obzira na k. Za najveći ulaz, 1.000 dana i k = 100, traje ${t(r.valley_peak)}.</p>
        <ul><li><b>Zašto ne stanja:</b> posao raste sa k. Na istom ulazu im treba ${t(r.states)}, ${x(r.states, r.valley_peak)} puta više. Za k = 2 im treba ${t(two.states)}, prema ${t(two.valley_peak)}.</li>
        <li><b>Zašto ne kazna:</b> ni ona ne zavisi od k i ne troši memoriju, ali cene prelazi desetak puta. Za 1.000 dana i k = 100 traje ${t(r.fee_search)}, ${x(r.fee_search, r.valley_peak)} puta duže od izabranog.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Tri odgovora na „najviše k“", `
          <table><thead><tr><th>rešenje</th><th>šta radi sa ograničenjem</th><th>posao</th></tr></thead><tbody>
          <tr><td>stanja</td><td>broji: poseban broj za svako t do k</td><td>n · k</td></tr>
          <tr><td>kazna</td><td>zameni ga cenom po trgovini</td><td>n po pokušaju</td></tr>
          <tr><td>doline i vrhovi</td><td>ostavi ga za kraj: uzmi k najvećih</td><td>n</td></tr></tbody></table>
          <p>Poslednja dva počivaju na istoj činjenici: svaka sledeća trgovina donosi najviše koliko prethodna. Kazna je samo koristi, a doline i vrhovi nađu baš te brojeve.</p>`],
        ["Kada ipak uzeti stanja", `
          <p>Na razgovoru za posao i u programu gde je k malo, stanja su razuman prvi izbor. Kraća su, dokaz je jedna rečenica, i preživljavaju promenu pravila: proviziju, obaveznu pauzu, najviše dve akcije u ruci. Kod dolina i vrhova bi provizija značila samo izbacivanje malih dobitaka, ali pauza ruši ceo račun.</p>`],
        ["Šta je sa prečicom za veliko k", `
          <p>Čest savet je da se za k ≥ n/2 pređe na zbir svih dnevnih rasta. Tačan je, jer tada ograničenje ne postoji, i stanjima štedi najviše posla baš kad su najsporija. Ali ne menja slučaj k = 100 i 1.000 dana, koji zadatak dozvoljava. U stanjima je ovde zato samo ograničen broj trgovina na n/2, a dolinama i vrhovima prečica ne treba: kad je dobitaka manje od k, uzmu se svi.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela po danima i trgovinama.</b> Isti račun kao stanja, samo red po red, sa O(n) memorije. Prikazana je u zadatku <a href="../leetcode_0123_best_time_stock_3/index.html#tabela">123</a>.</li>
          <li><b>Spajanje najjeftinijih, pomoću hipa.</b> Krene se od svih rasta i najmanji gubitak se spaja dok ih ne ostane k. Ista zamisao kao doline i vrhovi, ali O(n log n), uz listu suseda.</li>
          <li><b>Hip umesto izbora k-tog.</b> Dobici bi mogli da se vade iz ${code("BinaryHeap")}, najveći prvi. Izbor k-tog elementa je linearan i ne traži drugu strukturu.</li>
          <li><b>Svi planovi redom.</b> Eksponencijalno; služi samo proveri animacije.</li></ul>`],
      ],
    },
  });
})();
