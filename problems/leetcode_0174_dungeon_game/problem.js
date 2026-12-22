// Dungeon Game: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  /** Broj sa pravim znakom minus, i ∞ za polje na koje se ne ide. */
  const sg = (v) => (v === Infinity ? "∞" : v < 0 ? `−${-v}` : String(v));
  const spot = (r, c) => `(${r}, ${c})`;
  const size = (g) => [g.length, g[0].length];
  const has = (list, r, c) => !!list?.some(([a, b]) => a === r && b === c);

  // ---------- račun ----------
  /** Jedan put: zbirovi posle svakog polja, ukupan zbir, najniža tačka (nula pre starta) i potrebno zdravlje. */
  function follow(g, way) {
    let sum = 0, low = 0;
    const sums = way.map(([r, c]) => { sum += g[r][c]; low = Math.min(low, sum); return sum; });
    return { way, sums, sum, low, need: 1 - low };
  }
  function allPaths(g, to = [g.length - 1, g[0].length - 1]) {
    const out = [], walk = (r, c, way) => {
      const here = [...way, [r, c]];
      if (r === to[0] && c === to[1]) return out.push(follow(g, here));
      if (r < to[0]) walk(r + 1, c, here);
      if (c < to[1]) walk(r, c + 1, here);
    };
    walk(0, 0, []);
    return out;
  }
  /** Dolasci od kojih nijedan nije u svemu bolji od drugog; po zbiru naniže. */
  const front = (pairs) => { let top = -Infinity; return [...pairs].sort((a, b) => b.sum - a.sum || b.low - a.low).map((p) => { const keep = p.low > top; top = Math.max(top, p.low); return { ...p, keep }; }); };

  // ---------- zajedničko crtanje ----------
  const S = 62, P = 66, X = 44, Y = 44, H = 400, PX = 404;
  /** Mreža; look(r, c) daje { text, state }. Sa corner stoji vrednost polja u uglu. */
  function table(g, look, corner) {
    const [m, n] = size(g), out = [];
    for (let c = 0; c < n; c++) out.push(mark.text("c" + c, X + c * P + S / 2, Y - 10, c, { anchor: "middle", cls: "label", size: 13 }));
    for (let r = 0; r < m; r++) {
      out.push(mark.text("r" + r, X - 12, Y + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      for (let c = 0; c < n; c++) {
        const { text = sg(g[r][c]), state = "idle", small } = look(r, c);
        out.push(mark.cell(`v${r},${c}`, X + c * P, Y + r * P, S, S, text, { state, size: small ?? 18 }));
        if (corner) out.push(mark.text(`k${r},${c}`, X + c * P + 6, Y + r * P + 15, sg(g[r][c]), { cls: "label", size: 12 }));
      }
    }
    return out;
  }
  const label = (key, y, t) => mark.text(key, PX, y, t, { cls: "label", size: 14 });
  /** Red polja desno od mreže, po jedno za svaki korak puta. */
  const track = (key, y, name, items) => [label(key + "l", y - 9, name), ...items.map((o, i) => mark.cell(key + i, PX + i * 43, y, 40, 30, o.text, { size: String(o.text).length > 3 ? 12 : 14, state: o.state ?? "idle" }))];
  /** Mala tabela desno od mreže: zaglavlje i redovi { cells, state }. */
  const sheet = (y, heads, rows, w = 68) => [
    ...heads.map((h, j) => mark.text("h" + j, PX + j * (w + 2) + w / 2, y, h, { anchor: "middle", cls: "label", size: 11 })),
    ...rows.flatMap((row, i) => row.cells.map((t, j) => mark.cell(`s${i}_${j}`, PX + j * (w + 2), y + 8 + i * 32, w, 28, t, { size: 13, state: row.look?.[j] ?? row.state ?? "idle" })))];
  const line = (key, y, t, strong) => mark.text(key, PX, y, t, { size: 15, cls: strong ? "strong" : "" });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najniža tačka, a ne zbir", height: H,
    lead: "Vitez ide od gornjeg levog do donjeg desnog polja, samo udesno i nadole. Svako polje mu promeni zdravlje, a ono nigde ne sme da padne ispod 1. Sa koliko najmanje mora da krene?",
    frames({ g }) {
      const [m, n] = size(g), all = allPaths(g), f = [];
      const rich = [...all].sort((a, b) => b.sum - a.sum || a.need - b.need)[0], good = [...all].sort((a, b) => a.need - b.need || b.sum - a.sum)[0], ans = good.need;
      f.push({ say: `Mreža ${m} × ${n}. Negativno polje skida zdravlje, a pozitivno (čarobna kugla) ga dodaje. Princeza je u donjem desnom uglu, i njeno polje se takođe računa. Puteva ima ${all.length}.` });
      const lowAt = (p) => (p.low < 0 ? p.sums.indexOf(p.low) : -1);
      f.push({ path: rich, say: `${all.length > 1 ? `Prva pomisao je put sa najvećim zbirom. To je ovaj, sa zbirom ${sg(rich.sum)}.` : `Put je samo jedan, sa zbirom ${sg(rich.sum)}.`} ${rich.low < 0 ? `Ali vitez umire usput, a ne na kraju: najniži zbir na putu je ${sg(rich.low)}, pa na početku mora da ima ${rich.need}.` : "Usput zbir nigde ne padne ispod nule, pa je dovoljno da krene sa 1. Tako dobro ne prolazi uvek."}` });
      if (good.need < rich.need) f.push({ path: good, say: `Ovaj put ima <b>${good.sum < rich.sum ? "manji" : "isti"}</b> zbir, ${sg(good.sum)}, a traži manje: najniža tačka mu je ${sg(good.low)}, pa je dovoljno ${good.need}. Meri se, dakle, najniža tačka. Zbir na kraju ne govori ništa.` });
      f.push({ path: good, from: ans, say: `Provera: sa početnih ${ans} zdravlje je redom ${good.sums.map((s) => s + ans).join(", ")}. ${good.low < 0 ? "Na najgorem mestu ostane tačno 1." : "Nigde nije ispod 1."}` });
      if (ans > 1) f.push({ path: good, from: ans - 1, dead: true, say: `Sa jednim manje, ${ans - 1}, na istom mestu padne na 0 i vitez je mrtav.${good.way.slice(good.sums.indexOf(good.low) + 1).some(([r, c]) => g[r][c] > 0) ? " Kugla koja je dalje na putu ne pomaže: do nje ne stiže." : ""}` });
      // Polje u koje se stiže na dva načina, a nijedan nije u svemu bolji.
      let clash = null;
      for (let r = 0; r < m && !clash; r++) for (let c = 0; c < n && !clash; c++) if ((r < m - 1 || c < n - 1)) { const fr = front(allPaths(g, [r, c])).filter((p) => p.keep); if (fr.length > 1) clash = { at: [r, c], a: fr[0], b: fr[1] }; }
      if (clash) {
        const { at, a, b } = clash, t = b.sum - a.low + 2, needs = (p, loss) => Math.max(1 - p.low, loss - p.sum + 1);
        f.push({ clash, show: "a", say: `Zašto se to ne računa polje po polje, od početka? Pogledaj polje ${spot(...at)}. Jedan dolazak, A, ima zbir ${sg(a.sum)} i najnižu tačku ${sg(a.low)}.` });
        f.push({ clash, show: "b", say: `Drugi dolazak u isto polje, B, ima manji zbir, ${sg(b.sum)}, ali i višu najnižu tačku, ${sg(b.low)}. Koji od njih treba zapamtiti?` });
        f.push({ clash, show: "b", loss: t, needs: [a, b].map((p) => [needs(p, 0), needs(p, t)]), say: `Zavisi od onoga što tek dolazi. Ako dalje nema gubitka, B traži ${needs(b, 0)}, a A ${needs(a, 0)}. Ako dalje čeka gubitak od ${t}, obrnuto je: A traži ${needs(a, t)}, a B ${needs(b, t)}. Jedan broj po polju ovde nije dovoljan.` });
        f.push({ rest: at, say: `Zato okreni pitanje. Ne „sa čime se dovde stiže“, nego „koliko treba imati na ulasku u polje ${spot(...at)} da se odavde stigne do cilja“. Odgovor zavisi samo od označenih polja, a ne od toga kako je vitez došao. Tu je jedan broj dovoljan.` });
      } else f.push({ rest: [0, 0], say: "U ovoj mreži nema polja u kom bi dva dolaska bila neuporediva. U opštem slučaju ih ima (probaj početni primer), i zato je lakše računati od cilja ka početku." });
      f.push({ path: good, from: ans, done: true, answer: ans, say: `Odgovor je <b>${ans}</b>. ${ans === 1 ? "Manje od 1 ne može, ma koliko kugli bilo na putu: vitez mora da bude živ i pre prvog polja." : "Traži se samo taj broj, a ne i put."}` });
      return f;
    },
    draw(f, { g }) {
      const [m, n] = size(g), out = [];
      const p = f.path, lowAt = p && p.low < 0 ? p.sums.indexOf(p.low) : -1;
      const way = p ? p.way : f.clash ? f.clash[f.show].way : [];
      out.push(...table(g, (r, c) => {
        const i = way.findIndex(([a, b]) => a === r && b === c);
        if (f.rest) return { state: r >= f.rest[0] && c >= f.rest[1] ? "compare" : "dim" };
        if (f.clash) return { state: r === f.clash.at[0] && c === f.clash.at[1] ? "active" : i >= 0 ? "compare" : "idle" };
        if (f.dead && i > lowAt) return { state: "dim" };
        return { state: i < 0 ? "idle" : f.done ? "found" : i === lowAt ? "active" : "compare" };
      }));
      if (p) {
        out.push(...track("p", 60, "polja na putu", p.way.map(([r, c], i) => ({ text: sg(g[r][c]), state: i === lowAt ? "active" : "idle" }))),
          ...track("q", 130, "zbir do tog polja", p.sums.map((s, i) => ({ text: sg(s), state: i === lowAt ? "active" : "idle" }))));
        if (f.from == null) out.push(line("a", 200, `zbir celog puta: ${sg(p.sum)}`), line("b", 226, `najniže: ${sg(p.low)}`), line("c", 252, `treba na početku: ${p.need}`, true));
        else out.push(...track("z", 200, `zdravlje, sa početnih ${f.from}`, p.sums.slice(0, f.dead ? lowAt + 1 : undefined).map((s, i) => ({ text: s + f.from, state: i === lowAt ? (f.dead ? "compare" : "found") : "idle" }))),
          ...(f.dead ? [line("c", 264, "0 zdravlja: kraj", true)] : f.done ? [line("c", 264, `odgovor: ${f.from}`, true)] : []));
      }
      if (f.clash) {
        const rows = ["a", "b"].slice(0, f.show === "a" ? 1 : 2).map((k, i) => {
          const x = f.clash[k], w = f.needs, win = (j) => (w[i][j] < w[1 - i][j] ? "found" : "idle");
          return { cells: [k.toUpperCase(), sg(x.sum), sg(x.low), ...(w ? w[i] : [])], look: ["idle", "idle", "idle", ...(w ? [win(0), win(1)] : [])] };
        });
        out.push(label("cl", 60, `dolasci u polje ${spot(...f.clash.at)}`), ...sheet(88, ["dolazak", "zbir", "najniže", ...(f.needs ? ["bez gubitka", `gubitak ${f.loss}`] : [])], rows));
        if (f.needs) out.push(label("cm", 190, "poslednje dve kolone: koliko treba na početku"));
      }
      if (f.rest) out.push(line("a", 84, "novo pitanje za svako polje:"), line("b", 112, "koliko treba na ulasku,", true), line("c", 136, "da bi se stiglo do cilja?", true));
      return out;
    },
    article: [
      ["Šta se traži", `
        <p>Najmanje početno zdravlje sa kojim vitez može da stigne do princeze. Vitez sam bira put, a korak je udesno ili nadole. Zdravlje mora da bude bar 1 na početku i posle svakog polja, uključujući prvo i poslednje.</p>
        <pre>-2  -3   3
-5 -10   1   ->  7     put desno, desno, dole, dole
10  30  -5</pre>
        <p>I ovaj primer sa LeetCode-a ima istu klopku kao početni. Put preko polja 10 i 30 ima zbir 28, a traži 8. Put sa zbirom −6 traži 7.</p>`],
      ["Kako se meri jedan put", `
        <p>Sabiraj polja redom. Najniži zbir koji se pojavi, računajući i nulu pre starta, kaže koliko zdravlja put u najgorem trenutku oduzme. Na to se doda 1, jer vitez mora da ostane živ:</p>
        <pre>treba = 1 − najniži zbir</pre>
        <p>Kad je ceo put znan, to je problem najnižeg salda na računu. Teško je samo to što puteva ima previše: za 200 × 200 njihov broj ima 119 cifara.</p>`],
      ["Zašto ne može kao kod najmanjeg zbira", `
        <p>U zadatku <a href="../leetcode_0064_minimum_path_sum/index.html">Minimum Path Sum</a> je svako polje pamtilo jedan broj. Smelo je, jer je jeftiniji dolazak bio bolji za svaki nastavak. Ovde dolazak ima dve mere: koliko zdravlja <b>sada</b> ima u odnosu na početak (zbir) i koliko je <b>već tražio</b> (najniža tačka). Jedan dolazak može da bude bolji po prvoj, a drugi po drugoj, i pobednika odlučuje nastavak koji još nije viđen.</p>
        <p>U početnom primeru greše oba prečaca. Ko u polju čuva samo dolazak sa najvećim zbirom, dobije 4. Ko čuva samo onaj sa najvišom najnižom tačkom, dobije 8. Tačno je 3.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 200 redova i od 1 do 200 kolona.</li>
        <li>Vrednosti od −1000 do 1000.</li></ul>
        <p>Put ima najviše 200 + 200 − 1 = 399 polja, pa je zbir po apsolutnoj vrednosti najviše 399.000, a odgovor najviše 399.001. Tip ${code("i32")} ide do oko 2,1 milijarde, dakle ima mesta pet hiljada puta više.</p>`],
      ["Zamke", `
        <ul><li><b>Najmanje 1, a ne 0.</b> I kad su sva polja pozitivna, odgovor je 1.</li>
        <li><b>Kugla ne važi unazad.</b> Dobitak posle najgoreg mesta ne spasava, a dobitak pre njega da.</li>
        <li><b>Prvo polje.</b> I na njemu se zdravlje menja. Za mrežu od jednog polja −200 odgovor je 201.</li></ul>`],
    ],
  };

  // ---------- 1. unapred, svi dobri parovi ----------
  const MAX_ROWS = 7;
  const pareto = {
    id: "parovi", tab: "1. Unapred, parovi", name: "Unapred, svi dobri parovi", file: "pareto_forward", title: "Polje pamti svaki dolazak koji još može da pobedi", height: H,
    time: "O(m · n · K)", space: "O(n · K)",
    lead: "Ako jedan broj nije dovoljan, pamti ih više. Svako polje čuva parove (zbir, najniža tačka), a izbacuje samo one koje neki drugi nadmaši u obe mere. K je najveći broj parova u jednom polju.",
    pro: "Ide prirodnim smerom i tačno pokazuje šta je problem; na slučajnim mrežama polje skoro uvek ima jedan par", con: "Na nezgodnoj mreži broj parova raste, i tada je najsporije",
    why: [["Prednost", "Isto pravilo radi za bilo koje dve mere, i kad obrtanje smera ne pomaže."], ["Mana", "Nema dobre garancije: ulaz napravljen protiv njega ga uspori mnogostruko."]],
    frames({ g }) {
      const [m, n] = size(g), f = [], count = g.map((r) => r.map(() => null)), fronts = g.map((r) => r.map(() => null));
      const snap = (o) => f.push({ count: count.map((r) => [...r]), ...o });
      let told = false, dropped = false, most = 1;
      snap({ hl: ["best[0].push((0, 0));"], say: "Pre starta postoji jedan dolazak: zbir 0, najniže 0. Ništa nije ni dobijeno ni izgubljeno." });
      for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) {
        const from = [...(r ? fronts[r - 1][c].map((p) => ({ ...p, from: "odozgo" })) : []), ...(c ? fronts[r][c - 1].map((p) => ({ ...p, from: "sleva" })) : [])];
        if (!from.length) from.push({ sum: 0, low: 0, from: "start" });
        const v = g[r][c], list = front(from.map((p) => ({ from: p.from, sum: p.sum + v, low: Math.min(p.low, p.sum + v) }))), kept = list.filter((p) => p.keep), out = list.filter((p) => !p.keep);
        fronts[r][c] = kept; count[r][c] = kept.length; most = Math.max(most, kept.length);
        const intro = `${spot(r, c)}, vrednost ${sg(v)}.`;
        let say;
        if (list.length === 1) say = `${intro} ${r || c ? `Dovde vodi samo jedan dolazak.` : "Vrednost se doda na zbir, a najniža tačka se pomeri ako je zbir pao ispod nje."} Sada je zbir ${sg(kept[0].sum)}, najniže ${sg(kept[0].low)}.`;
        else if (kept.length === 1) { say = `${intro} Stiže ih ${list.length}, a ostaje jedan: ${sg(kept[0].sum)} i ${sg(kept[0].low)}. ${dropped ? "Ostali su lošiji ili jednaki u obe mere." : "Onaj drugi nema ni veći zbir ni višu najnižu tačku. Ma kakav bio nastavak, ne može da završi bolje, pa sme da se zaboravi."}`; dropped = true; }
        else { say = `${intro} ${told ? `Ostaju ${kept.length} neuporediva para${out.length ? `, a ${out.length === 1 ? "jedan je odbačen" : `odbačeno ih je ${out.length}`}` : ""}.` : `Prvi ima veći zbir (${sg(kept[0].sum)} prema ${sg(kept[1].sum)}), a drugi višu najnižu tačku (${sg(kept[1].low)} prema ${sg(kept[0].low)}). Nijedan ne sme da se odbaci, pa polje pamti <b>${kept.length} ${plural(kept.length, "par", "para", "parova")}</b>.`}`; told = true; }
        if (kept.length > 4) say = say.replace("Ostaju", "Ostaje").replace("neuporediva para", "neuporedivih parova");
        snap({ at: [r, c], rows: list, hl: list.length > 1 ? ["pairs.append(&mut left);", "let keep = low > top;"] : ["*sum += value;", "*low = (*low).min(*sum);"], say });
      }
      const end = fronts[m - 1][n - 1], win = end.at(-1), ans = 1 - win.low;
      snap({ at: [m - 1, n - 1], done: true, rows: end.map((p) => ({ ...p, win: p === win })), answer: ans, hl: ["1 - low"], say: `Na cilju više nema nastavka, pa zbir ne znači ništa i gleda se samo najniža tačka. Najviša je ${sg(win.low)}, i odgovor je 1 − ${win.low < 0 ? `(${sg(win.low)})` : win.low} = <b>${ans}</b>.${most > 1 ? ` Najviše parova u jednom polju bilo je ${most}.` : ""}` });
      return f;
    },
    draw(f, { g }) {
      const shown = (f.rows ?? []).slice(0, MAX_ROWS), more = (f.rows?.length ?? 0) - shown.length;
      return [...table(g, (r, c) => {
        const k = f.count[r][c], here = f.at && f.at[0] === r && f.at[1] === c;
        return { text: k == null ? "" : `${k} ${plural(k, "par", "para", "parova")}`, small: 12, state: here ? (f.done ? "found" : "active") : f.at && !f.done && ((r === f.at[0] - 1 && c === f.at[1]) || (r === f.at[0] && c === f.at[1] - 1)) ? "compare" : k == null ? "idle" : "seen" };
      }, true),
      mark.text("foot", X, Y + g.length * P + 20, "u uglu je vrednost polja", { cls: "label", size: 13 }),
      ...(f.rows ? [label("cl", 60, f.done ? "parovi na cilju" : `dolasci u ${spot(...f.at)}, od najvećeg zbira`),
        ...sheet(88, ["dolazak", "zbir", "najniže", f.done ? "treba" : "odluka"], shown.map((p) => ({ cells: [p.from, sg(p.sum), sg(p.low), f.done ? 1 - p.low : p.keep ? "ostaje" : "odbačen"], state: f.done ? (p.win ? "found" : "idle") : p.keep ? "active" : "dim" })), 78),
        ...(more > 0 ? [label("more", 88 + 8 + MAX_ROWS * 32 + 16, `i još ${more}`)] : [])] : [label("cl", 60, "pre starta"), ...sheet(88, ["dolazak", "zbir", "najniže"], [{ cells: ["start", 0, 0], state: "active" }], 78)])];
    },
    article: [
      ["Ideja", `
        <p>Tabela unapred propada jer dolazak ima dve mere. Popravka je da se ne bira dok se ne mora: zapamte se <b>svi</b> dolasci koji još mogu da pobede. Skup rešenja u kom nijedno nije u svemu bolje od drugog zove se ${concept("pareto-front", "Pareto front")}.</p>
        <p>Isto se radi kad se bira let: skuplji i sporiji od nekog drugog odmah otpada, a jeftin i spor i skup i brz ostaju oba, dok se ne zna šta je važnije.</p>`],
      ["Zašto sme da se odbacuje", `
        <p>Neka je dolazak A bar toliko dobar kao B i po zbiru i po najnižoj tački. Dodaj obojici isti nastavak: A u svakom trenutku ima bar toliki zbir, pa mu ni nova najniža tačka nije niža. B zato ne može da završi bolje ni sa jednim nastavkom.</p>
        <p>Obrnuto, par koji ostane se ne sme izbaciti: uvek postoji nastavak u kom baš on pobeđuje. To pokazuje scena „Zadatak“.</p>`],
      ["Kako se nalaze neuporedivi", `
        <p>Kad se parovi poređaju po zbiru naniže, svaki ima bar tolike zbirove ispred sebe. Ostaje samo ako ima višu najnižu tačku od svih ispred. Zato je dovoljan jedan prolaz sa najvećom dosadašnjom vrednošću.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · K)</b>, gde je K najveći broj parova u jednom polju. Najniže tačke preživelih parova su sve različite, pa K ne može da pređe broj mogućih najnižih tačaka, ali to je slaba uteha: i taj broj je do 399.000.</p>
        <p>Provereno na mrežama 200 × 200: kod slučajnih vrednosti polje u proseku ima između 1 i 1,2 para, a najviše ih je viđeno 4. Kod mreže napravljene od prolaza između zidova bilo ih je do 100.</p>
        <p><b>Memorija, O(n · K)</b>, jer se čuva jedan red polja.</p>`],
      ["Zamke", `
        <ul><li><b>Odbacivanje po jednoj meri.</b> Ko zadrži samo najveći zbir, u početnom primeru dobije 4 umesto 3.</li>
        <li><b>Jednaki parovi.</b> Dva ista dolaska moraju da se svedu na jedan, inače se spisak duplira na svakom polju. Zato je uslov strogo veće, ${code("low > top")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("std::mem::take(cell)")} uzme spisak iz reda i na mestu ostavi prazan, pa se isti ${code("Vec")} dalje menja bez kopiranja. Vidi ${concept("mem-take", "mem::take")}.</li>
        <li>${code("sort_by_key")} po dokumentaciji koristi delove koji su već uređeni, a ovde su to baš dva spiska: odozgo i sleva. Zato nema posebnog koda za spajanje.</li>
        <li>${concept("retain", "retain")} obilazi elemente redom, pa zatvorena funkcija sme da nosi ${code("top")} kao promenljivu koja se menja.</li>
        <li>${concept("reverse", "Reverse")} okreće ceo par, pa su i kod istog zbira ispred oni sa višom najnižom tačkom.</li></ul>`],
    ],
  };

  // ---------- 2. polovljenje ----------
  const halving = {
    id: "polovljenje", tab: "2. Polovljenje", name: "Polovljenje po odgovoru", file: "halving", title: "Pogodi početak, pa proveri", height: H,
    time: "O(m · n · log H)", space: "O(n)",
    lead: "Kad je početno zdravlje zadato, pitanje „stiže li živ“ rešava se unapred, sa jednim brojem po polju. Odgovor se zato traži polovljenjem raspona mogućih početaka. H je gornja granica odgovora.",
    pro: "Provera je ista i za složenija pravila; vreme ima garanciju", con: "Ista mreža se prelazi iznova za svaki pokušaj",
    why: [["Prednost", "Dobro kad „koliko je potrebno“ ne ume da se izračuna, a „da li je ovo dovoljno“ ume."], ["Mana", "Za 200 × 200 i vrednost −1000 u mreži ima do 19 punih prolaza."]],
    frames({ g }) {
      const [m, n] = size(g), f = [], worst = Math.min(0, ...g.flat()), top = 1 - worst * (m + n - 1), log = [];
      let low = 1, high = top, probe = 0;
      const snap = (o) => f.push({ low, high, log: [...log], ...o });
      const run = (start) => { const t = g.map((r) => r.map(() => 0)); for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) { const before = r || c ? Math.max(r ? t[r - 1][c] : 0, c ? t[r][c - 1] : 0) : start; t[r][c] = before > 0 ? Math.max(0, before + g[r][c]) : 0; } return t; };
      snap({ hl: ["let (mut low, mut high) = (1, 1 - worst * steps);"], say: worst ? `Odgovor je negde od 1 do ${top}. Gornja granica je gruba: najgore polje je ${sg(worst)}, a put ima ${m + n - 1} ${plural(m + n - 1, "polje", "polja", "polja")}, pa je sa ${top} prolaz siguran.` : "U mreži nema nijednog gubitka. Gornja granica je zato odmah 1, i nema šta da se polovi." });
      while (low < high) {
        const mid = low + Math.floor((high - low) / 2), t = run(mid), ok = t[m - 1][n - 1] > 0;
        probe++;
        if (probe === 1) {
          for (let r = 0; r < m; r++) {
            const dead = t[r].filter((v) => !v).length;
            snap({ mid, t, upto: r, hl: r ? ["let before = left.max(*above);"] : ["health[0] = start;"], say: r === 0 ? `Pokušaj sa ${mid}. Broj u polju je najviše zdravlje sa kojim se iz njega izlazi. Ovde je jedan broj po polju dovoljan: početak je isti za sve, pa je onaj ko je živ i ima više zdravlja bolji za svaki nastavak.` : `Red ${r}: u svako polje se ulazi iz boljeg od gornjeg i levog. ${dead ? `Znak × znači da dovde niko ne stiže živ, i takvih je ${dead}.` : "Svuda se stiže živ."}` });
          }
        }
        const from = [low, high];
        log.push({ mid, ok });
        if (ok) high = mid; else low = mid + 1;
        snap({ mid, t, upto: m - 1, verdict: ok, hl: [ok ? "high = middle;" : "low = middle + 1;"], say: `${mid} ${ok ? `<b>prolazi</b>, do cilja stigne sa ${t[m - 1][n - 1]}` : "<b>ne prolazi</b>: na cilju je ×"}. ${ok ? probe === 1 || !log.slice(0, -1).some((x) => x.ok) ? `Svaki veći početak bi tada takođe prošao${low < high ? ", pa ostaje da se vidi može li manje" : ""}.` : low < high ? "Probaj manje." : "Manji od njega su već otpali." : !log.slice(0, -1).some((x) => !x.ok) ? `Tada ne prolazi ni jedan manji, pa se odbacuju svi do ${mid}.` : "Manji ne dolaze u obzir."} Raspon je bio ${from[0]}–${from[1]}, a sada je ${low}–${high}.` });
      }
      const t = run(low);
      snap({ t, upto: m - 1, done: true, answer: low, hl: ["while low < high {"], say: `Raspon se sveo na jedan broj: <b>${low}</b>. ${probe ? `Mreža je pređena ${probe} ${plural(probe, "put", "puta", "puta")}, a broj mogućih početaka je bio ${top}.` : "Nije bio potreban nijedan pokušaj."} U tabeli je zdravlje kad se krene baš sa tim brojem.` });
      return f;
    },
    draw(f, { g }) {
      const [m, n] = size(g);
      return [...table(g, (r, c) => {
        const on = f.t && r <= f.upto, v = on ? f.t[r][c] : null, goal = r === m - 1 && c === n - 1;
        return { text: v == null ? "" : v || "×", state: v == null ? "idle" : f.done ? (goal ? "found" : v ? "seen" : "dim") : goal && f.verdict != null ? (f.verdict ? "found" : "compare") : f.verdict == null && r === f.upto ? (v ? "active" : "dim") : v ? "seen" : "dim" };
      }, true),
      mark.text("foot", X, Y + m * P + 20, "veliki broj: zdravlje na izlasku iz polja", { cls: "label", size: 13 }),
      label("rl", 51, "raspon mogućih odgovora"), mark.cell("lo", PX, 62, 78, 34, f.low, { size: 16, state: f.done ? "found" : "idle", sub: "low" }),
      mark.cell("mi", PX + 90, 62, 78, 34, f.mid ?? "", { size: 16, state: f.mid ? "active" : "ghost", sub: "middle" }), mark.cell("hi", PX + 180, 62, 78, 34, f.high, { size: 16, state: f.done ? "found" : "idle", sub: "high" }),
      ...f.log.map((x, i) => mark.text(`g${i}`, PX, 146 + i * 22, `${i + 1}. pokušaj, ${x.mid}: ${x.ok ? "prolazi" : "ne prolazi"}`, { size: 14, cls: i === f.log.length - 1 ? "strong" : "" }))];
    },
    article: [
      ["Ideja", `
        <p>Umesto „koliko treba“ pita se „da li je ${code("start")} dovoljno“. Ako jeste, dovoljno je i svako veće: vitez na istom putu svuda ima više. Ako nije, nije ni manje. Odgovori su zato niz oblika ne, ne, ne, da, da, da, a traži se prvo „da“. To je posao za ${concept("binarna-pretraga", "binarnu pretragu")}, iako nikakvog niza nema.</p>`],
      ["Zašto provera unapred ovde radi", `
        <p>Prepreka su bile dve mere, zbir i najniža tačka. Kad je početak zadat, druga mera nestaje: dolazak je ili živ ili mrtav, i mrtvi se odbacuju odmah. Među živima je bolji onaj sa više zdravlja, za svaki nastavak. Jedan broj po polju je opet dovoljan.</p>`],
      ["Odakle gornja granica", `
        <p>Put ima m + n − 1 polja, i nijedno ne skida više od najgoreg u mreži. Sa tolikim zdravljem plus 1 se sigurno prolazi. Granica ne mora da bude tesna: svako udvostručenje raspona košta samo jedan pokušaj više.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · log H).</b> Za najveću mrežu i polje od −1000 je H = 399.001, a to je najviše 19 pokušaja po 40.000 polja. <b>Memorija, O(n)</b>, jedan red po pokušaju.</p>`],
      ["Zamke", `
        <ul><li><b>Oživljavanje.</b> Bez provere ${code("before > 0")} bi mrtav vitez na polju +50 nastavio da hoda. Nula mora da ostane nula.</li>
        <li><b>${code("high = middle")}, bez minus jedan.</b> Pokušaj koji prođe može da bude baš odgovor, pa ostaje u rasponu.</li>
        <li><b>Sredina.</b> ${code("low + (high - low) / 2")} ne može da prelije broj. Ovde bi i običan zbir stao, ali je navika dobra.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Provera je funkcija unutar funkcije. Dobija ${code("&[Vec<i32>]")}, dakle mrežu samo pozajmljuje, pa ista može da se proverava više puta.</li>
        <li>${code("iter().flatten()")} pretvori redove u jedan niz vrednosti, a ${concept("fold", "fold")} iz njega izvuče najgoru, uz nulu kao početak. Zato gubitak ne može da ispadne pozitivan.</li></ul>`],
    ],
  };

  // ---------- 3. unazad ----------
  const needs = (g) => {
    const [m, n] = size(g), t = g.map((r) => r.map(() => 0));
    for (let r = m - 1; r >= 0; r--) for (let c = n - 1; c >= 0; c--) t[r][c] = Math.max(1, (r === m - 1 && c === n - 1 ? 1 : Math.min(r < m - 1 ? t[r + 1][c] : Infinity, c < n - 1 ? t[r][c + 1] : Infinity)) - g[r][c]);
    return t;
  };
  const backward = {
    id: "unazad", tab: "3. Unazad od cilja", name: "Unazad od cilja", file: "backward", best: true, technique: ["Backward DP", "Rolling array"], title: "Koliko treba na ulasku u polje", height: H,
    time: "O(m · n)", space: "O(n)",
    lead: "Svako polje dobije jedan broj: najmanje zdravlje sa kojim se u njega sme ući, pa da se stigne do cilja. Računa se od princeze ka početku, a pamti se samo jedan red.",
    pro: "Jedan prolaz i jedan broj po polju; najbrže u merenju na svakoj veličini", con: "Ne kaže koliko zdravlja vitez ima na kraju, niti koji je put",
    why: [["Zašto ovo", "Nastavak puta ne zavisi od dolaska, pa je jedan broj po polju dovoljan."], ["Kada ne", "Kad pravilo gleda i na prošlost, na primer „najviše tri kugle ukupno“."]],
    frames({ g }) {
      const [m, n] = size(g), f = [], t = g.map((r) => r.map(() => null)), need = Array(n).fill(Infinity), RULE = "right = (next - value).max(1);";
      const snap = (o) => f.push({ t: t.map((r) => [...r]), need: [...need], ...o });
      need[n - 1] = 1;
      snap({ hl: ["let mut need = vec![i32::MAX; cols];", "need[cols - 1] = 1;"], say: `Zamisli još jedan red ispod mreže. Ispod princeze stoji 1, jer toliko vitez mora da ima kad izađe iz njenog polja. Ostalo je ∞: tamo se ne ide, pa taj smer nikad neće biti izabran.` });
      let clamp = 0, plus = 0, minus = 0, both = 0;
      for (let r = m - 1; r >= 0; r--) {
        let right = Infinity;
        for (let c = n - 1; c >= 0; c--) {
          const below = need[c], side = right, next = Math.min(side, below), v = g[r][c], raw = next - v, val = Math.max(1, raw);
          right = val; need[c] = val; t[r][c] = val;
          const goal = r === m - 1 && c === n - 1;
          const pick = goal ? "Posle princeze treba da ostane 1." : side === Infinity ? `Može samo nadole, a tamo treba ${below}.` : below === Infinity ? `Može samo udesno, a tamo treba ${side}.` : side === below ? `I desno i dole treba ${side}.` : `Desno treba ${side}, a dole ${below}. Vitez bira sam, pa ${next === side ? "ide desno" : "ide dole"}.${both++ ? "" : " Bira se manje, jer se traži najmanji početak."}`;
          const calc = v < 0 ? `Polje skida ${-v}, pa pre njega treba ${next} + ${-v} = ${raw}.${minus++ ? "" : " Minus minus daje plus: gubitak povećava potrebu."}` : v > 0 ? `Polje dodaje ${v}, pa pre njega treba ${next} − ${v} = ${sg(raw)}.${plus++ ? "" : " Dobitak smanjuje potrebu."}` : `Polje ne menja ništa, pa treba isto, ${next}.`;
          const cut = raw < 1 ? (clamp++ ? ` Manje od 1 ne sme, pa piše <b>1</b>.` : ` Ali sa ${sg(raw)} zdravlja se ne može ući ni u jedno polje: vitez je tada već mrtav. Zato piše <b>1</b>. Višak sa ove kugle se ne prenosi na polja pre nje.`) : "";
          snap({ at: [r, c], calc: { side, below, next, v, raw, val, goal }, hl: ["let next = right.min(need[col]);", RULE], say: `${spot(r, c)}: ${pick} ${calc}${cut}` });
        }
      }
      const way = [[0, 0]];
      for (let r = 0, c = 0; r < m - 1 || c < n - 1;) { if (c === n - 1 || (r < m - 1 && t[r + 1][c] < t[r][c + 1])) r++; else c++; way.push([r, c]); }
      const ans = t[0][0], p = follow(g, way);
      snap({ way, path: p, done: true, answer: ans, hl: ["need[0]"], say: `U početnom polju piše odgovor: <b>${ans}</b>. ${way.length > 1 ? `Uz celu tabelu bi se i put pročitao odmah: uvek na suseda koji traži manje. Vitez koji krene sa ${ans} ima redom ${p.sums.map((s) => s + ans).join(", ")}, i nigde manje od 1.` : "Polje je samo jedno, pa nema šta da se bira."}` });
      return f;
    },
    draw(f, { g }) {
      const [m, n] = size(g), [ar, ac] = f.at ?? [-9, -9], y = Y + m * P + 26, k = f.calc, low = f.path ? f.path.low : 0;
      return [...table(g, (r, c) => {
        const v = f.t[r][c], here = r === ar && c === ac;
        return { text: v ?? "", state: f.done ? (has(f.way, r, c) ? "found" : "dim") : here ? "active" : (r === ar + 1 && c === ac) || (r === ar && c === ac + 1) ? "compare" : v == null ? "idle" : r > ar + 1 || (r === ar + 1 && c > ac) ? "dim" : "seen" };
      }, true),
      mark.text("foot", X, y - 8, "need, jedini red u memoriji:", { cls: "label", size: 13 }),
      ...f.need.map((v, c) => mark.cell(`w${c}`, X + c * P, y, S, 34, sg(v), { size: 16, state: f.done ? (c ? "idle" : "found") : !f.at ? (v === 1 ? "active" : "idle") : c === ac ? "active" : c === ac + 1 ? "compare" : "idle" })),
      ...(k ? [label("cl", 60, `polje ${spot(ar, ac)}, vrednost ${sg(k.v)}`), line("a", 92, k.goal ? "posle princeze: 1" : `desno ${sg(k.side)}, dole ${sg(k.below)}`), line("b", 120, `manje od ta dva: ${k.next}`), line("c", 148, `${k.next} − ${k.v < 0 ? `(${sg(k.v)})` : k.v} = ${sg(k.raw)}`), line("d", 176, `max(1, ${sg(k.raw)}) = ${k.val}`, true)] : []),
      ...(f.done ? [...track("p", 60, "polja na putu", f.path.way.map(([r, c]) => ({ text: sg(g[r][c]) }))), ...track("z", 130, `zdravlje, sa početnih ${f.answer}`, f.path.sums.map((s) => ({ text: s + f.answer, state: s === low && low < 0 ? "found" : "idle" })))] : []),
      ...(!k && !f.done ? [line("a", 92, "∞: tamo se ne ide"), line("b", 120, "1: toliko mora da ostane")] : [])];
    },
    article: [
      ["Ideja", `
        <p>Neka ${code("need")} za polje bude najmanje zdravlje sa kojim se u njega sme <b>ući</b>. Za polje posle kog ide sused sa potrebom ${code("next")} važi: posle polja mora da ostane bar ${code("next")}, a polje promeni zdravlje za ${code("value")}. Zato pre njega treba ${code("next − value")}.</p>
        <pre>need(r, c) = max(1, min(need(r + 1, c), need(r, c + 1)) − value(r, c))</pre>
        <p>Ovakav račun od cilja ka početku se zove ${concept("dp-unazad", "DP unazad")}.</p>`],
      ["Zašto je unazad dovoljan jedan broj", `
        <p>Unapred dolazak ima dve mere, jer se ne zna šta sledi. Unazad se zna sve što sledi, a ono što je bilo pre nije ni važno: sa kolikim god zbirom da je vitez stigao, u polje sme da uđe tačno onda kad ima bar ${code("need")}. Veće zdravlje nikad ne smeta, pa je prag potpun odgovor.</p>`],
      ["Šta radi max(1, …)", `
        <p>Ovo je mesto gde se najlakše pogreši. Neka posle polja treba 3, a polje daje 8. Račun kaže 3 − 8 = −5: „mogao bi da uđe i sa −5“. Ne može, mrtav je. Zato se potreba podigne na 1.</p>
        <p>Bez toga bi se višak sa kugle preneo na polja <b>pre</b> nje i pokrio gubitke koji se dese ranije. Za put −10, 50 bi ispalo 1 − 50 = −49, pa −49 + 10 = −39, a tačan odgovor je 11: prvo treba preživeti −10. Sa ${code("max")} je −49 podignuto na 1, i onda 1 + 10 = 11.</p>`],
      ["Beskonačno i jedinica ispod cilja", `
        <p>Na ivici jedan smer ne postoji. Nula bi tu bila pogrešna, jer bi se uvek birao izlazak iz mreže. Najveći broj, ${code("i32::MAX")}, u poređenju uvek izgubi, pa ivice ne traže posebne grane.</p>
        <p>Da li ${code("i32::MAX − value")} može da prelije broj, kad je ${code("value")} negativan? Ne, jer se to nikad ne računa: u svakom polju bar jedan sused ima pravu vrednost. Za sam cilj je to zamišljena jedinica ispod njega. Najveća prava vrednost je 1 + 399 · 1000 = 399.001. Test sa 200 × 200 polja od −1000 dobije baš toliko.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: jedno poređenje suseda, jedno oduzimanje i jedno poređenje sa 1 po polju, najviše 40.000 polja. Manje ne može, jer svako polje može da promeni odgovor.</p>
        <p><b>Memorija, O(n)</b>: ${concept("jedan-red-tabele", "jedan red")} od najviše 200 brojeva. Dok se red obrađuje s desna ulevo, levo od tekućeg mesta su još vrednosti reda ispod, a desno već nove.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code(".iter().enumerate().rev()")} daje kolonu i vrednost od poslednje ka prvoj. Redosled je važan: ${code(".rev().enumerate()")} bi brojao od nule, dakle pogrešne kolone. Vidi ${concept("rev", "rev")}.</li>
        <li>Prva verzija je umesto toga spajala dva niza sa ${code("zip")} i okretala par. Isti račun, a na mrežama sa slučajnim vrednostima je u probi bio preko dva puta sporiji. Razlika se ne vidi u kodu, pa vredi meriti.</li>
        <li>Promenljiva ${code("right")} nosi upravo izračunatu potrebu u sledeće polje, pa ne mora ponovo da se čita iz niza.</li></ul>`],
    ],
  };

  LC.start({
    number: 174, title: "Dungeon Game", difficulty: "Teško", url: "https://leetcode.com/problems/dungeon-game/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "najnize-stanje",
      summary: "Najmanje početno zdravlje sa kojim se kroz mrežu stiže do cilja, a da nigde ne padne ispod 1.",
      topics: ["Dynamic programming", "Grid traversal"],
      techniques: ["Binary search", "Backward DP", "Rolling array", "Pareto front"],
      structures: ["Matrix", "Vec"],
      rust: ["enumerate", "fold", "i32::MIN and i32::MAX", "mem::take", "retain", "rev", "Reverse", "zip"],
    },
    input: {
      fields: [{ id: "g", label: "mreža, redovi se razdvajaju sa ;", size: 42 }],
      presets: [
        { label: "Obe prečice greše", values: { g: "4 1 -8 3; 1 -5 -2 8; 3 -2 -6 -7" } },
        { label: "LeetCode 1", values: { g: "-2 -3 3; -5 -10 1; 10 30 -5" } },
        { label: "Kugla posle gubitka", values: { g: "-10 50 -20 5" } },
        { label: "Sve pozitivno", values: { g: "3 5 1; 2 4 6" } },
        { label: "Same zamke", values: { g: "-5 -5 -5; -5 -5 -5; -5 -5 -5" } },
        { label: "LeetCode 2: jedno polje", values: { g: "0" } },
      ],
      parse(v) {
        const g = v.g.replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").replace(/−/g, "-").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 99) throw new Error(`mreža: „${t}“ nije ceo broj od -99 do 99.`); return +t; })).filter((r) => r.length);
        if (!g.length) throw new Error("mreža: potrebno je bar jedno polje.");
        if (g.length > 4 || g[0].length > 5) throw new Error("mreža: za prikaz treba najviše 4 reda i 5 kolona.");
        if (g.some((r) => r.length !== g[0].length)) throw new Error("mreža: svi redovi moraju da budu iste dužine.");
        return { g };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), m = 1 + r(4), n = 1 + r(5), top = [3, 10, 99][r(3)]; return { g: Array.from({ length: m }, () => Array.from({ length: n }, () => r(2 * top + 1) - top)) }; },
      /** Nezavisno od scena: prvi početak sa kojim rekurzija preživi. */
      valid({ g }, ans) {
        const [m, n] = size(g);
        const alive = (r, c, h) => { if (r === m || c === n) return false; h += g[r][c]; if (h < 1) return false; return (r === m - 1 && c === n - 1) || alive(r + 1, c, h) || alive(r, c + 1, h); };
        return alive(0, 0, ans) && (ans === 1 || !alive(0, 0, ans - 1));
      },
    },
    scenes: [task, pareto, halving, backward],
    compare: {
      nLabel: "broj redova i kolona",
      layouts: [["random", "od −1000 do 1000"], ["demons", "od −1000 do 200"], ["small", "od −3 do 3"], ["shafts", "prolazi između zidova"]],
      race: [10, 30, 100, 200],
      benchNote: "Mreža je n × n. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Pozivi se smenjuju kroz više različitih mreža. Pravljenje ulaza se ne meri, a oslobađanje da, isto za sva rešenja. „Prolazi između zidova“ je mreža napravljena protiv prvog rešenja: u donjoj polovini se sastaje po jedan dobar par iz svakog prolaza.",
      verdictTitle: "Izabrano: unazad od cilja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 200), s = at("shafts", 200);
        const names = { pareto_forward: "parovi", halving: "polovljenje" }, kinds = { random: "od −1000 do 1000", demons: "od −1000 do 200", small: "od −3 do 3", shafts: "prolazi" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] < b.backward).map((k) => `${names[k]}, ${kinds[l]}, n = ${b.n}: ${t(b[k])} prema ${t(b.backward)}`)));
        return `<p>Jedan prolaz, jedan broj po polju i jedan red memorije. Mrežu 200 × 200 sa slučajnim vrednostima reši za ${t(r.backward)}.</p>
        <ul><li><b>Zašto ne polovljenje:</b> isti broj polja prelazi iznova za svaki pokušaj. Za istu mrežu mu treba ${t(r.halving)}, dakle ${x(r.halving, r.backward)} puta više.</li>
        <li><b>Zašto ne parovi unapred:</b> na slučajnoj mreži 200 × 200 su ${r.pareto_forward < r.halving ? `brži od polovljenja (${t(r.pareto_forward)})` : `sporiji od polovljenja (${t(r.pareto_forward)})`}, jer polje skoro uvek ima samo jedan par, ali su i tada ${x(r.pareto_forward, r.backward)} puta sporiji od izabranog. Na prolazima između zidova spiskovi narastu i traje ${t(s.pareto_forward)}, a izabranom treba ${t(s.backward)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini i ni na jednom rasporedu."}</li></ul>`;
      },
      article: [
        ["Tri načina da se izađe na kraj sa dve mere", `
          <p>Sva tri rešenja polaze od iste prepreke: dolazak u polje ima i zbir i najnižu tačku, a pobednika određuje nastavak.</p>
          <table><thead><tr><th>rešenje</th><th>šta radi sa dve mere</th><th>cena</th></tr></thead><tbody>
          <tr><td>parovi unapred</td><td>čuva obe, za sve neuporedive dolaske</td><td>spisak u svakom polju</td></tr>
          <tr><td>polovljenje</td><td>početak zada, pa ostane samo zdravlje</td><td>ceo prolaz po pokušaju</td></tr>
          <tr><td>unazad</td><td>pita za potrebu, a ona zavisi samo od nastavka</td><td>nema je</td></tr></tbody></table>`],
        ["Kako prepoznati da treba krenuti od kraja", `
          <p>Napiši šta bi polje moralo da pamti kad se ide unapred. Ako je to više od jednog broja, a tiče se uslova koji mora da važi <b>usput</b>, probaj obrnuto pitanje: koliko treba imati ovde da bi se ostatak završio. Uslov na usputno stanje, gledan sa kraja, postaje običan prag.</p>
          <p>Isto važi van mreža: koliko goriva treba u svakom gradu, koliko gotovine na početku svakog meseca, koliko vremena mora da ostane pre poslednjeg voza.</p>`],
        ["Teorija i merenje", `
          <p>Po oznakama bi parovi trebalo da budu najgori, jer za njih ne postoji dobra gornja granica. Na slučajnim mrežama se to ne vidi, jer se neuporedivi dolasci retko sreću. Zato je u merenje dodat raspored napravljen da ih bude mnogo. Bez njega bi se lako zaključilo pogrešno.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gruba sila.</b> Svaki put posebno, kao u zadatku <a href="../leetcode_0064_minimum_path_sum/index.html#gruba_sila">64</a>. Za 10 × 10 ima 48.620 puteva. Ovde služi samo testovima kao uzor.</li>
          <li><b>Rekurzija sa pamćenjem.</b> Isti račun kao treće rešenje, samo pozvan od početka. Svako polje se izračuna jednom, ali uz celu tabelu i stek dubok do 399 poziva.</li>
          <li><b>Upis u samu mrežu.</b> Potreba može da se upiše preko vrednosti polja, jer posle računa više nije potrebna. Štedi red od najviše 200 brojeva, a uništi ulaz.</li>
          <li><b>Pokušaji redom 1, 2, 3…</b> Polovljenje bez polovljenja: do 399.001 prolaza.</li></ul>`],
      ],
    },
  });
})();
