// The Skyline Problem: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const houses = (n) => `${n} ${plural(n, "zgrada", "zgrade", "zgrada")}`;
  const points = (n) => `${n} ${plural(n, "tačka", "tačke", "tačaka")}`;

  // ---------- račun ----------
  const MAX_N = 6, MAX_X = 30, MAX_H = 15;
  const edgesOf = (bs) => [...new Set(bs.flatMap((b) => [b.l, b.r]))].sort((a, b) => a - b);
  const aliveAt = (bs, x) => bs.filter((b) => b.l <= x && x < b.r);
  const heightAt = (bs, x) => Math.max(0, ...aliveAt(bs, x).map((b) => b.h));
  const list = (ps) => ps.map(([x, h]) => `[${x}, ${h}]`).join(", ");
  const hs = (bs) => bs.map((b) => b.h).join(", ");
  /** „Na mestu x“ se ništa ne menja: zašto. */
  function unchanged(bs, x, h) {
    const start = bs.filter((b) => b.l === x), end = bs.filter((b) => b.r === x);
    if (start.length && end.some((b) => b.h === h) && !aliveAt(bs, x).some((b) => b.l < x && b.h === h)) return `Jedna zgrada visine ${h} se ovde završava, a druga iste visine baš ovde počinje. Izdaleka su jedna cela, pa tačke nema.`;
    if (start.length) return `Zgrada koja ovde počinje (visina ${hs(start)}) nije viša od ${h}, pa se iza najviše ne vidi.`;
    return `Ovde se završava zgrada visine ${hs(end)}, ali visina ${h} još traje i pokriva je.`;
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const X0 = 46, scaleX = (bs) => { const k = 680 / Math.max(...bs.map((b) => b.r)); return (x) => X0 + x * k; };
  /** Zgrade, osa sa ivicama i visine levo. Niža stoji ispred više, da se svaki krov vidi. */
  function city(bs, look, { base = 216, tall = 170, tick = () => "label" } = {}) {
    const X = scaleX(bs), u = tall / Math.max(...bs.map((b) => b.h));
    return [...bs.map((b) => b).sort((a, b) => b.h - a.h || a.i - b.i).map((b) => mark.cell("b" + b.i, X(b.l), base - b.h * u, X(b.r) - X(b.l), b.h * u, "", { over: true, state: look(b) })),
      mark.link("ground", X0 - 4, base, W - 30, base, {}),
      ...edgesOf(bs).map((x) => mark.text("x" + x, X(x), base + 17, x, { anchor: "middle", size: 12, cls: tick(x) })),
      ...[...new Set(bs.map((b) => b.h))].sort((a, b) => b - a).reduce((keep, h) => (keep.length && (keep.at(-1) - h) * u < 13 ? keep : [...keep, h]), []).map((h) => label("h" + h, X0 - 10, base - h * u + 4, h, { anchor: "end", size: 11 }))];
  }
  const lineAt = (bs, x, { base = 216, tall = 170 } = {}) => [mark.link("line", scaleX(bs)(x), base - tall - 14, scaleX(bs)(x), base, { state: "active" })];
  /** Obris kao izlomljena linija kroz date tačke; `until` je dokle je poznat. */
  function trace(key, bs, ps, { base = 216, tall = 170, state = "found", until = null } = {}) {
    const X = scaleX(bs), u = tall / Math.max(...bs.map((b) => b.h)), out = []; let h = 0;
    ps.forEach(([x, to], i) => {
      out.push(mark.link(`${key}v${i}`, X(x), base - h * u, X(x), base - to * u, { state }));
      const end = ps[i + 1]?.[0] ?? until;
      if (to && end != null && end > x) out.push(mark.link(`${key}h${i}`, X(x), base - to * u, X(end), base - to * u, { state }));
      h = to;
    });
    return out;
  }
  const outlineRow = (ps, y, fresh, t = "obris") => [label("ot", X0 - 4, y - 8, t), ...ps.map(([x, h], i) => mark.cell("o" + i, X0 - 4 + i * 57, y, 53, 30, `${x}, ${h}`, { size: 14, state: fresh === "all" ? "found" : i === fresh ? "active" : "seen" }))];
  /** Zgrade u strukturi: visina, pa dokle traje. */
  const held = (entries, y, t) => [label("ht", X0 - 4, y - 8, t), ...(entries.length ? entries.map((e, j) => mark.cell("e" + e.b.i, X0 - 4 + j * 106, y, 100, 30, `${e.b.h} do ${e.b.r}`, { size: 14, state: e.state })) : [label("empty", X0 - 4, y + 20, "prazno, dakle visina 0")])];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Između dve ivice se ništa ne dešava", height: 320,
    lead: "Zgrade su pravougaonici koji stoje na istom tlu. Izdaleka se vidi samo njihov zajednički obris. Zapiši ga kao tačke na kojima se visina menja.",
    frames({ bs }) {
      const f = [], edges = edgesOf(bs), out = [];
      f.push({ out: [], say: `Ima ${houses(bs.length)}. Svaka je zadata levom ivicom, desnom ivicom i visinom. Pita se samo za gornju liniju cele grupe, a delovi zaklonjeni višim zgradama se ne vide.` });
      let gap = 0;
      edges.forEach((x, i) => { if (i + 1 < edges.length && edges[i + 1] - x > edges[gap + 1] - edges[gap]) gap = i; });
      const [a, b] = [edges[gap], edges[gap + 1]], here = aliveAt(bs, a);
      f.push({ out: [], band: [a, b], say: `Pogledaj deo od ${a} do ${b}. Tu nijedna zgrada ne počinje i ne završava se. ${here.length ? `Ko tu stoji, stoji celom dužinom (visina ${hs(here)}), pa je i najviša svuda ista: ${heightAt(bs, a)}.` : "Tu nema nijedne zgrade, pa je visina svuda 0."} <b>Obris može da se promeni samo na ivici.</b>` });
      f.push({ out: [], marked: true, say: `Zato je dovoljno pogledati ${edges.length} ${plural(edges.length, "mesto", "mesta", "mesta")}, koliko ima različitih ivica, umesto svake tačke na osi.` });
      let prev = 0;
      edges.forEach((x) => {
        const h = heightAt(bs, x), changed = h !== prev;
        if (changed) out.push([x, h]);
        f.push({ out: [...out], at: x, fresh: changed ? out.length - 1 : null, until: x, say: `Mesto ${x}: levo od njega je visina ${prev}, desno ${h}. ${changed ? `${h > prev ? "Raste" : h ? "Opada" : "Pada na tlo"}, pa se upisuje tačka [${x}, ${h}].` : `Nema promene. ${unchanged(bs, x, h)}`}` });
        prev = h;
      });
      f.push({ out: [...out], done: true, answer: out.map((p) => [...p]), say: `Obris je <b>${list(out)}</b>. Ivica ima ${edges.length}, a tačaka ${out.length}${edges.length > out.length ? ": na ostalima se najveća visina nije promenila" : ""}. Između dve tačke se podrazumeva ravna linija, a posle poslednje je tlo.` });
      return f;
    },
    draw(f, { bs }) {
      const on = f.at != null ? new Set(aliveAt(bs, f.at).map((b) => b.i)) : null, X = scaleX(bs);
      return [...(f.band ? [mark.cell("band", X(f.band[0]), 30, X(f.band[1]) - X(f.band[0]), 186, "", { over: true, state: "active" })] : []),
        ...city(bs, (b) => (on ? (on.has(b.i) ? "compare" : "dim") : f.done ? "dim" : "idle"), { tick: (x) => (f.marked || x === f.at ? "strong" : "label") }),
        ...(f.marked ? edgesOf(bs).map((x) => mark.link("m" + x, X(x), 34, X(x), 216, { state: "compare" })) : []),
        ...trace("s", bs, f.out, { until: f.until }), ...(f.at != null ? lineAt(bs, f.at) : []),
        ...(f.out.length ? outlineRow(f.out, 270, f.done ? "all" : f.fresh) : [])];
    },
    article: [
      ["Šta se traži", `
        <p>Svaka zgrada je ${code("[leva ivica, desna ivica, visina]")}. Rezultat su tačke ${code("[mesto, nova visina]")}, sleva nadesno:</p>
        <pre>[2,9,10] [3,7,15] [5,12,12] [15,20,10] [19,24,8]
->  [2,10] [3,15] [7,12] [12,0] [15,10] [20,8] [24,0]</pre>
        <p>Tačka [12, 0] kaže da je od 12 do 15 praznina. Poslednja uvek ima visinu 0, jer se tu završava poslednja zgrada.</p>`],
      ["Zašto samo ivice", `
        <p>Visina obrisa na nekom mestu je visina najviše zgrade koja tu stoji. Taj skup zgrada se menja samo kad neka počne ili se završi. Između dve susedne ivice skup je isti, pa je i najviša ista. Ovo pretvara osu sa dve milijarde mesta u spisak od najviše 2n.</p>`],
      ["Zašto ne svaka ivica", `
        <p>Promena skupa ne mora da promeni <b>najveću</b> visinu. Tri su slučaja: nova zgrada je niža od najviše, završila se neka skrivena iza više, ili je jedna zamenila drugu iste visine. Zato se tačka upisuje tek kad se nova visina razlikuje od prethodno upisane, i time sve tri provere postaju jedna.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 10.000 zgrada, već uređenih po levoj ivici.</li>
        <li>Ivice idu do 2<sup>31</sup> − 1, pa niz po svim mestima ose ne dolazi u obzir.</li>
        <li>Svaka zgrada je široka i visoka bar 1.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Dodir.</b> Kad se jedna zgrada završava tačno tamo gde druga počinje, desna ivica više ne pripada prvoj. Sve što se dešava na istom mestu mora da se obradi zajedno, inače se upiše lažan pad na tlo.</li>
        <li><b>Isti početak.</b> Dve zgrade sa istom levom ivicom daju najviše jednu tačku, sa većom visinom.</li>
        <li><b>Ista visina.</b> Dve zgrade iste visine jedna do druge, ili preklopljene, izgledaju kao jedna. Dve tačke sa istom visinom zaredom su greška.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Svaka ivica, sve zgrade", name: "Gruba sila po ivicama", file: "brute_force", title: "Na svakoj ivici pitaj sve zgrade", height: 320,
    time: "O(n²)", space: "O(n)",
    lead: "Skupi sve ivice, uredi ih i na svakoj nađi najvišu zgradu koja tu stoji. To je zapažanje iz zadatka, prevedeno u kod bez ikakve dorade.",
    pro: "Jedan filter i jedan maksimum; redosled zgrada na ulazu nije bitan", con: "Za svaku ivicu se ponovo pitaju sve zgrade, i one davno završene",
    why: [["Prednost", "Odmah se vidi da je tačno, pa služi za proveru ostalih."], ["Mana", "Za 10.000 zgrada oko 200 miliona provera."]],
    frames({ bs }) {
      const f = [], edges = edgesOf(bs), out = []; let checks = 0, told = false;
      f.push({ out: [], checks, hl: ["edges.dedup();"], say: `Svih ${2 * bs.length} ivica je uređeno, a ponovljene su izbačene. Ostalo ih je ${edges.length}.` });
      edges.forEach((x) => {
        const on = aliveAt(bs, x), h = heightAt(bs, x), last = out.at(-1)?.[1] ?? 0, changed = h !== last; checks += bs.length;
        if (changed) out.push([x, h]);
        const ended = bs.filter((b) => b.r === x), note = ended.length && !told ? ` Zgrada do ${x} se više ne računa, jer je uslov ${code("x < b[1]")}, strogo manje.` : "";
        if (ended.length) told = true;
        f.push({ out: [...out], at: x, until: x, checks, fresh: changed ? out.length - 1 : null, hl: [changed ? "outline.push(vec![x, height]);" : "let height = buildings"], say: `Mesto ${x}: ${on.length ? `${plural(on.length, "stoji", "stoje", "stoji")} ${on.length} od ${bs.length}, a najviša ima ${h}.` : `ne stoji nijedna, pa je visina 0.`}${note} ${changed ? `Do sada je bilo ${last}, dakle nova tačka.` : "Isto kao do sada, pa se ne upisuje."}` });
      });
      f.push({ out: [...out], checks, done: true, answer: out.map((p) => [...p]), hl: ["let mut outline: Vec<Vec<i32>> = Vec::new();"], say: `Obris ima ${points(out.length)}. Provera je bilo ${edges.length} · ${bs.length} = ${checks}. Od ivice do ivice se skup zgrada promeni za jednu ili dve, a ovde se svaki put pravi ispočetka.` });
      return f;
    },
    draw(f, { bs }) {
      const top = f.at != null ? heightAt(bs, f.at) : null;
      return [...city(bs, (b) => (f.at == null ? (f.done ? "dim" : "idle") : b.l <= f.at && f.at < b.r ? (b.h === top ? "active" : "compare") : "dim"), { tick: (x) => (x === f.at ? "strong" : "label") }),
        ...trace("s", bs, f.out, { until: f.until }), ...(f.at != null ? lineAt(bs, f.at) : []), label("c", W - 34, 20, `provera: ${f.checks}`, { anchor: "end" }),
        ...(f.out.length ? outlineRow(f.out, 270, f.done ? "all" : f.fresh) : [])];
    },
    article: [
      ["Ideja", `<p>Dve petlje: spoljna ide po ivicama, a unutrašnja po zgradama. Zgrada stoji na mestu x ako je ${code("left <= x")} i ${code("x < right")}. Od takvih se uzme najveća visina.</p>`],
      ["Zašto je tačno", `<p>Obris se menja samo na ivicama, a na svakoj se visina računa doslovno po definiciji. Poređenje sa poslednjom upisanom visinom izbaci mesta na kojima se ništa nije promenilo.</p>`],
      ["Poluotvoren interval", `<p>Strogo „manje“ na desnoj ivici rešava dodir. Na mestu gde se prva zgrada završava a druga počinje, računa se samo druga, pa se pad na tlo nikad ne pojavi. Sa ${code("x <= b[1]")} bi prva na tom mestu još stajala i obris bi kasnio. Vidi ${concept("intervali", "Intervali")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: do 2n ivica puta n zgrada. Za 1.000 zgrada to su dva miliona provera, a za 10.000 dve stotine miliona. <b>Memorija, O(n)</b> za spisak ivica.</p>`],
      ["Šta se radi uzalud", `<p>Na susednoj ivici stoje skoro iste zgrade. Dva naredna rešenja zato nose skup zgrada sa sobom i samo ga popravljaju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("flat_map(|b| [b[0], b[1]])")} od svake zgrade napravi dva broja. Vidi ${concept("flat-map", "flat_map")}.</li>
        <li>${code("max()")} nad praznim nizom vraća ${code("None")}, a to je mesto bez zgrada. ${code("unwrap_or(0)")} ga pretvori u tlo.</li></ul>`],
    ],
  };

  // ---------- 2. uređen skup ----------
  const ordered = {
    id: "skup", tab: "2. Uređen skup", name: "Linija sa uređenim skupom", file: "ordered_set", title: "Nosi sa sobom zgrade koje linija seče", height: 380,
    time: "O(n log n)", space: "O(n)",
    lead: "Linija klizi sleva i staje na svakoj ivici. Leva ivica ubacuje zgradu u skup, desna je odmah briše. Skup je uređen po visini, pa je najviša uvek na kraju.",
    pro: "Skup u svakom trenutku sadrži tačno one zgrade koje tu stoje, što vredi i za druga pitanja", con: "Uređuje 2n događaja i iz uređenog stabla briše svaku zgradu, i onu koja nikad nije bila najviša",
    why: [["Prednost", "Najbliže opisu „šta linija sada seče“. Radi i kad zgrade nisu uređene."], ["Mana", "Najsporije od tri rešenja sa O(n log n) u svakom merenju."]],
    frames({ bs }) {
      const f = [], out = [], alive = []; let told = false;
      const put = (b) => { alive.push(b); alive.sort((p, q) => q.h - p.h || q.i - p.i); };
      f.push({ out: [], alive: [], hl: ["events.sort_unstable();"], say: `Svaka zgrada daje dva događaja, početak i kraj, ukupno ${2 * bs.length}. Kad se urede po mestu, linija može da ide od jednog do drugog.` });
      for (const x of edgesOf(bs)) {
        const start = bs.filter((b) => b.l === x), end = bs.filter((b) => b.r === x), last = out.at(-1)?.[1] ?? 0;
        for (const b of end) alive.splice(alive.indexOf(b), 1);
        if (start.length && end.length) f.push({ out: [...out], alive: [...alive], at: x, until: x, hl: ["alive.remove(&(b[2], i));"], say: `Mesto ${x}: ovde se ${end.length === 1 ? "jedna zgrada završava" : `${end.length} zgrade završavaju`}, a ${start.length === 1 ? "jedna počinje" : `${start.length} počinju`}. Posle brisanja je najviša ${alive[0]?.h ?? 0}. <b>To se još ne upisuje</b>, jer na istom mestu ima još događaja.` });
        start.forEach(put);
        const h = alive[0]?.h ?? 0, changed = h !== last;
        if (changed) out.push([x, h]);
        const what = [end.length && !start.length ? `izlazi ${hs(end)}` : "", start.length ? `ulazi ${hs(start)}` : ""].filter(Boolean).join(", ");
        f.push({ out: [...out], alive: [...alive], at: x, until: x, fresh: changed ? out.length - 1 : null, hl: [changed ? "outline.push(vec![x, height]);" : start.length ? "alive.insert((b[2], i));" : "alive.remove(&(b[2], i));"], say: `${start.length && end.length ? "Sada" : `Mesto ${x}:`} ${what}. ${alive.length ? `Najviša je ${h}.` : "Skup je prazan, pa je visina 0."} ${changed ? `Do sada je bilo ${last}, dakle nova tačka.` : `I do sada je bilo ${last}, pa se ništa ne upisuje.${end.length && !start.length && !told ? " Ipak je cena brisanja plaćena." : ""}`}` });
        if (!changed && end.length) told = true;
      }
      f.push({ out: [...out], alive: [], done: true, answer: out.map((p) => [...p]), hl: ["for stop in events.chunk_by(|a, b| a.0 == b.0) {"], say: `Događaja više nema. Obris ima ${points(out.length)}. Svaka zgrada je jednom ušla i jednom izašla, ma koliko bila visoka.` });
      return f;
    },
    draw(f, { bs }) {
      const on = new Set(f.alive.map((b) => b.i));
      return [...city(bs, (b) => (f.done ? "dim" : on.has(b.i) ? (b === f.alive[0] ? "active" : "compare") : f.at != null && b.r <= f.at ? "dim" : "idle"), { tick: (x) => (x === f.at ? "strong" : "label") }),
        ...trace("s", bs, f.out, { until: f.until }), ...(f.at != null ? lineAt(bs, f.at) : []),
        ...held(f.alive.map((b, j) => ({ b, state: j === 0 ? "active" : "compare" })), 268, "skup, najviša prva (visina, dokle traje)"), ...(f.out.length ? outlineRow(f.out, 334, f.done ? "all" : f.fresh) : [])];
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("pokretna-linija", "pokretna linija")} koja uz sebe nosi strukturu umesto brojača. Skup se od ivice do ivice menja za jednu zgradu, pa je dovoljno da struktura ume tri stvari: ubaci, obriši i nađi najveći. ${concept("btreeset", "BTreeSet")} sve tri radi u O(log n).</p>`],
      ["Zašto je tačno", `<p>Posle obrade svih događaja na mestu x skup sadrži baš zgrade za koje je left ≤ x &lt; right. Visina obrisa je najveća među njima. Upis ide samo kad se razlikuje od poslednje upisane.</p>`],
      ["Zašto se sve na istom mestu radi zajedno", `<p>${code("chunk_by")} deli uređene događaje u grupe sa istim mestom. Da se visina gleda posle svakog događaja, na dodiru bi se upisalo „pad na nižu visinu“ pa odmah „skok“. Drugi način je da se početci stave ispred krajeva i da viši početak ide ispred nižeg. I to radi, ali pravilo je skriveno u redosledu i lako se pokvari.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: uređivanje 2n događaja, pa 2n izmena skupa. <b>Memorija, O(n)</b>.</p>`],
      ["Zamke", `
        <ul><li><b>Dve iste visine.</b> Skup ne čuva duplikate. Da u njemu stoji samo visina, kraj prve zgrade bi obrisao i drugu. Zato uz visinu ide redni broj zgrade. Drugi izlaz je mapa visina → koliko ih je.</li>
        <li><b>Brisanje pogrešne.</b> Par za brisanje mora da bude tačno onaj koji je ubačen.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Parovi se porede prvo po visini, pa po broju, i zato ${code("last()")} daje najvišu.</li>
        <li>Da li je događaj početak ili kraj ne mora da se pamti: ako je mesto jednako levoj ivici zgrade, to je početak. Zgrada je široka bar 1, pa zabune nema.</li>
        <li>${concept("chunk-by", "chunk_by")} vraća isečke istog niza, bez kopiranja.</li></ul>`],
    ],
  };

  // ---------- 3. podeli pa vladaj ----------
  const halves = {
    id: "polovine", tab: "3. Spajanje polovina", name: "Podeli pa vladaj", file: "merge_halves", title: "Dva obrisa se spajaju kao dva uređena niza", height: 420,
    time: "O(n log n)", space: "O(n)",
    lead: "Obris jedne zgrade se zna odmah: dve tačke. Dva gotova obrisa se spajaju jednim prolazom, pa se polovine rešavaju posebno i sklapaju nagore.",
    pro: "Bez gomile i bez stabla; redosled zgrada nije bitan, a polovine mogu da se računaju uporedo", con: "Svaka tačka se prepiše na svakom nivou, oko log n puta",
    why: [["Prednost", "Drugi pogled na isti zadatak: spajanje kao kod sortiranja, samo što se od dve visine uzima veća."], ["Mana", "Najviše koda, a na svakom merenom ulazu sporije od linije sa gomilom."]],
    frames({ bs }) {
      const f = [], end = Math.max(...bs.map((b) => b.r));
      const merge = (a, b, step) => {
        const m = []; let i = 0, j = 0, ha = 0, hb = 0;
        while (i < a.length || j < b.length) {
          const x = Math.min(a[i]?.[0] ?? Infinity, b[j]?.[0] ?? Infinity), both = a[i]?.[0] === x && b[j]?.[0] === x, from = a[i]?.[0] === x ? "a" : "b";
          if (a[i]?.[0] === x) ha = a[i++][1];
          if (b[j]?.[0] === x) hb = b[j++][1];
          const h = Math.max(ha, hb), last = m.at(-1)?.[1] ?? 0, changed = h !== last;
          if (changed) m.push([x, h]);
          step?.({ x, ha, hb, h, changed, both, from, last, m: [...m] });
        }
        return m;
      };
      const span = (from, to) => (to - from === 1 ? `${from + 1}. zgrada` : `zgrade ${from + 1}–${to}`);
      f.push({ from: 0, to: bs.length, hl: ["fn outline_of(buildings: &[Vec<i32>]) -> Outline {"], say: `Zgrade su deljene napola dok ne ostane po jedna. ${bs.length === 1 ? "Ovde je samo jedna." : `Crta između je posle ${Math.floor(bs.length / 2)}. zgrade, a podela je po redu u spisku, ne po mestu na osi.`}`, cut: bs.length >> 1 });
      const solve = (from, to) => {
        if (to - from === 1) {
          const b = bs[from], a = [[b.l, b.h], [b.r, 0]];
          f.push({ from, to, m: a, hl: ["return vec![(b[0], b[2]), (b[1], 0)];"], say: `${from + 1}. zgrada sama: skok na ${b.h} i pad na tlo. Obris su dve tačke.` });
          return a;
        }
        const mid = from + ((to - from) >> 1), a = solve(from, mid), b = solve(mid, to), root = to - from === bs.length;
        const base = { from, to, a, b };
        if (root) f.push({ ...base, m: [], hl: ["let (mut height_a, mut height_b) = (0, 0);"], say: `Poslednje spajanje, korak po korak. Levi obris je od zgrada 1–${mid}, desni od ostalih. Pamte se dve trenutne visine, po jedna za svaki, i obe kreću od 0.` });
        let n = 0;
        const m = merge(a, b, !root ? null : ((s) => {
          n++;
          f.push({ ...base, m: s.m, at: s.x, ha: s.ha, hb: s.hb, hl: [s.changed ? "merged.push((x, height));" : "let height = height_a.max(height_b);"], say: `Mesto ${s.x}: ${s.both ? "menjaju se oba obrisa" : `menja se ${s.from === "a" ? "levi" : "desni"}`}, pa su visine ${s.ha} i ${s.hb}. Veća je ${s.h}. ${s.changed ? "Nova tačka." : `I do sada je bilo ${s.last}, pa se ne upisuje.`}${n === 1 ? " Drugi obris tu još nema nijednu tačku, i za njega važi 0." : ""}` });
        }));
        if (!root) f.push({ ...base, m, hl: ["merge(&outline_of(a), &outline_of(b))"], say: `Spojene su ${span(from, to)}: od ${a.length} + ${b.length} tačaka ${plural(m.length, "je ostala", "su ostale", "je ostalo")} ${m.length}. Na svakom mestu važi veća od dve visine.` });
        return m;
      };
      const ans = solve(0, bs.length);
      f.push({ from: 0, to: bs.length, m: ans, done: true, until: end, answer: ans.map((p) => [...p]), hl: ["outline.into_iter().map(|(x, h)| vec![x, h]).collect()"], say: `Gotovo: ${list(ans)}. ${bs.length > 1 ? "Na spoju se nigde nije gledalo koja zgrada daje visinu, dovoljan je bio obris." : "Nije bilo šta da se spaja."}` });
      return f;
    },
    draw(f, { bs }) {
      const top = { base: 176, tall: 130 }, low = { base: 320, tall: 90, until: f.at ?? null };
      const out = [...city(bs, (b) => (b.i < f.from || b.i >= f.to ? "dim" : f.cut != null ? (b.i < f.cut ? "compare" : "active") : f.done ? "dim" : "idle"), { ...top, tick: (x) => (x === f.at ? "strong" : "label") })];
      if (f.a) out.push(...trace("a", bs, f.a, { ...top, state: "compare" }), ...trace("b", bs, f.b, { ...top, state: "active" }), label("la", X0, 22, f.ha == null ? "levi i desni obris" : `levi: ${f.ha}`), ...(f.ha == null ? [] : [label("lb", X0 + 100, 22, `desni: ${f.hb}`), label("lm", X0 + 210, 22, `veća: ${Math.max(f.ha, f.hb)}`, { cls: "strong" })]));
      if (f.at != null) out.push(...lineAt(bs, f.at, top));
      if (f.m) out.push(label("mt", X0 - 4, 216, f.done ? "obris cele grupe" : f.a ? "spojeno" : "obris jedne zgrade"), mark.link("ground2", X0 - 4, 320, W - 30, 320, {}), ...trace("m", bs, f.m, low), ...f.m.map(([x, h], i) => mark.cell("o" + i, X0 - 4 + i * 57, 372, 53, 30, `${x}, ${h}`, { size: 14, state: f.done ? "found" : "seen" })), label("ot", X0 - 4, 362, "tačke"));
      return out;
    },
    article: [
      ["Ideja", `<p>Obris je uređen spisak tačaka, a dva uređena spiska se spajaju jednim prolazom, kao u ${concept("sortiranje-spajanjem", "sortiranju spajanjem")}. Razlika je u tome šta se zapisuje: ne manji od dva elementa, nego veća od dve <b>trenutne</b> visine.</p>`],
      ["Zašto je tačno", `<p>Na svakom mestu je najviša zgrada cele grupe ili najviša iz leve polovine, ili najviša iz desne. Zato je visina zajedničkog obrisa max(levi, desni). Ta vrednost može da se promeni samo na tački jednog od dva obrisa, pa je dovoljno obići njih.</p>`],
      ["Zašto se pamte obe visine", `<p>Tačka kaže samo visinu <b>svog</b> obrisa. Kad levi padne na 0, desni možda još stoji na 4, i ispravna visina je 4. Ko bi upisao visinu iz tačke, dobio bi rupu koja ne postoji.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: log n nivoa, a na svakom se prođe najviše 2n tačaka. <b>Memorija, O(n)</b>: spiskovi jednog nivoa, i rekurzija duboka log n, što je za 10.000 zgrada 14.</p>
        <p>Kad se obrisi mnogo preklapaju, tačke nestaju usput i gornji nivoi su kraći.</p>`],
      ["Zamke", `
        <ul><li><b>Isto mesto u oba.</b> Moraju da se pomere oba pokazivača pre poređenja visina. Inače na dodiru nastaju dve tačke sa istim mestom.</li>
        <li><b>Provera prethodne visine</b> je i ovde potrebna, jer pri spajanju niži obris ume da se menja skriven iza višeg.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("if let [b] = buildings")} hvata isečak sa tačno jednom zgradom i odmah joj da ime. Vidi ${concept("sabloni-isecaka", "Šabloni isečaka")}.</li>
        <li>Rezultat zadatka je ${code("Vec<Vec<i32>>")}, a unutra se radi sa parovima. Da se i međurezultati drže kao ${code("Vec")} od dva broja, svaka tačka bi na svakom nivou tražila svoj komad memorije.</li></ul>`],
    ],
  };

  // ---------- 4. gomila ----------
  const sweep = {
    id: "gomila", tab: "4. Linija sa gomilom", name: "Linija sa gomilom", file: "heap_sweep", best: true, technique: ["Lazy deletion", "Sweep line"], title: "Zanimljiv je samo kraj najviše", height: 380,
    time: "O(n log n)", space: "O(n)",
    lead: "Dok najviša zgrada stoji, kraj bilo koje niže ne menja ništa. Zato linija staje samo na početku nove zgrade i na kraju trenutno najviše. Završene se brišu tek kad dospeju na vrh.",
    pro: "Ne uređuje događaje i preskače krajeve skrivenih zgrada; najbrže na svakom merenom ulazu", con: "Traži zgrade uređene po levoj ivici, što zadatak daje",
    why: [["Zašto ovo", "Isto O(n log n), a najmanje posla: jedna gomila, bez uređivanja i bez brisanja iz sredine."], ["Kada ne", "Kad treba spisak zgrada koje u datom trenutku stoje: u gomili ima i završenih."]],
    frames({ bs }) {
      const f = [], out = []; let heap = [], next = 0, told = false, stops = 0; const visited = new Set();
      const order = () => heap.sort((p, q) => q.h - p.h || q.r - p.r || p.i - q.i);
      f.push({ out: [], heap: [], at: null, hl: ["let mut coming = buildings.iter().peekable();"], say: `Zgrade stižu po levoj ivici. Gomila je prazna. Za desne ivice se ne pravi nikakav spisak.` });
      while (next < bs.length || heap.length) {
        const top = heap[0], b = bs[next], x = b && top ? Math.min(top.r, b.l) : b ? b.l : top.r, last = out.at(-1)?.[1] ?? 0; stops++; visited.add(x);
        const why = !top ? `${stops === 1 ? "Prva stanica je početak prve zgrade" : "Gomila je prazna, pa je sledeća stanica početak sledeće zgrade"}, ${x}.`
          : !b || top.r < b.l ? `Sledeća stanica je ${x}, kraj najviše${b ? `, jer nova počinje tek na ${b.l}` : "; novih zgrada više nema"}.`
          : top.r === b.l ? `Sledeća stanica je ${x}: tu se najviša završava, a nova počinje.` : `Sledeća stanica je ${x}, početak nove. Najviša traje do ${top.r}.`;
        const came = []; while (next < bs.length && bs[next].l === x) came.push(bs[next++]);
        heap.push(...came); order();
        let dead = 0; while (dead < heap.length && heap[dead].r <= x) dead++;
        const gone = heap.slice(0, dead), rest = heap.slice(dead), h = rest[0]?.h ?? 0, changed = h !== last;
        const verdict = changed ? `Visina je ${h}, a bila je ${last}: nova tačka.` : `Visina je i dalje ${h}, pa se ništa ne upisuje.`;
        const hidden = rest.filter((e) => e.r <= x);
        const note = hidden.length && !told ? ` Ispod vrha ima završenih (${hs(hidden)}), ali dok su ispod, ne smetaju.` : "";
        const write = () => { if (changed) out.push([x, h]); };
        if (came.length) {
          if (!dead) write();
          f.push({ out: [...out], heap: [...heap], at: x, until: x, fresh: !dead && changed ? out.length - 1 : null, hl: [!dead && changed ? "outline.push(vec![x, height]);" : "heap.push((b[2], b[1]));"], say: `${why} ${came.length === 1 ? `Ulazi ${came[0].h}, do ${came[0].r}.` : `Ulaze sve koje tu počinju: ${hs(came)}.`} ${dead ? "Na vrhu je sada završena zgrada." : verdict + note}` });
          if (!dead && note) told = true;
        }
        if (dead) {
          if (!came.length) f.push({ out: [...out], heap: [...heap], at: x, until: x, hl: [b ? "(Some(b), Some(&(_, right))) => right.min(b[0])," : "(None, Some(&(_, right))) => right,"], say: `${why} Na vrhu je zato završena zgrada.` });
          heap = rest; write();
          f.push({ out: [...out], heap: [...heap], at: x, until: x, fresh: changed ? out.length - 1 : null, hl: ["heap.pop();"], say: `${gone.length === 1 ? `Vrh se skida: ${gone[0].h} do ${gone[0].r}.` : `Skida se redom ${gone.map((g) => `${g.h} do ${g.r}`).join(", ")}: ${gone.some((g) => g.r < x) ? "sve su već završene, neke i ranije, samo su čekale da dođu na vrh." : "sve se završavaju ovde."}`} ${rest.length ? `Prva živa je ${h}.` : "Gomila je prazna."} ${verdict}` });
          if (gone.length > 1) told = true;
        }
      }
      const skipped = edgesOf(bs).filter((x) => !visited.has(x));
      f.push({ out: [...out], heap: [], done: true, answer: out.map((p) => [...p]), skipped, hl: ["(None, None) => return outline,"], say: `Nema ni novih zgrada ni živih. Obris ima ${points(out.length)}. ${skipped.length ? `Od ${edgesOf(bs).length} ivica linija je stala na ${stops}. ${skipped.length === 1 ? `Ivica ${skipped[0]} nije ni pogledana, jer je tu stajala zgrada bar iste visine.` : `Ivice ${skipped.join(", ")} nisu ni pogledane, jer je na njima stajala zgrada bar iste visine.`}` : "Ovde su sve ivice bile važne, pa ništa nije preskočeno."}` });
      return f;
    },
    draw(f, { bs }) {
      const on = new Set(f.heap.map((b) => b.i)), x = f.at;
      return [...city(bs, (b) => (f.done ? "dim" : b === f.heap[0] ? (b.r <= x ? "compare" : "active") : x != null && b.r <= x ? "dim" : on.has(b.i) ? "compare" : "idle"), { tick: (t) => (t === x ? "strong" : "label") }),
        ...trace("s", bs, f.out, { until: f.until }), ...(x != null ? lineAt(bs, x) : []),
        ...held(f.heap.map((b, j) => ({ b, state: b.r <= x ? "ghost" : j === 0 ? "active" : "compare" })), 268, "gomila, najviša prva (visina, dokle traje); isprekidane su završene"), ...(f.out.length ? outlineRow(f.out, 334, f.done ? "all" : f.fresh) : [])];
    },
    article: [
      ["Ideja", `<p>${concept("binaryheap", "Gomila")} u svakom trenutku zna najvišu zgradu, ali ne ume da obriše iz sredine. To nije problem: zgrada koja se završila ispod više ionako ne utiče na obris. Neka ostane. Kad dođe na vrh, prepozna se po desnoj ivici i baci. To je ${concept("lenjo-brisanje", "lenjo brisanje")}.</p>`],
      ["Gde linija mora da stane", `<p>Najveća visina može da poraste samo kad počne nova zgrada. Može da opadne samo kad se završi ona koja je najviša, a njena desna ivica stoji na vrhu gomile. Zato je sledeća stanica manja od ta dva broja. Svi ostali krajevi se preskoče, i zato događaji ne moraju ni da se prave ni da se uređuju.</p>`],
      ["Zašto prvo ulaze, pa izlaze", `<p>Na dodiru se jedna zgrada završava, a druga počinje na istom mestu. Obe petlje završe posao pre nego što se visina pročita, pa se pad između njih ne vidi. Redosled petlji time nije bitan za tačnost. Ali ako se visina čita između njih, jeste.</p>`],
      ["Zašto je tačno", `<p>Posle druge petlje je na vrhu najviša zgrada sa desnom ivicom iza x. Sve više od nje su izbačene, a izbačene su samo završene. U gomili su sve započete, pa je to zaista najviša od onih koje na x stoje.</p>
        <p>Kraj je takođe siguran: kad novih nema, stanica je uvek kraj najviše, pa se u svakom krugu skine bar jedna i petlja mora da stane. Poslednja skinuta ostavlja praznu gomilu i upisuje visinu 0.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: svaka zgrada jednom uđe i jednom izađe, svaki put O(log n). <b>Memorija, O(n)</b>: završene zgrade mogu da se nagomilaju ispod jedne visoke i duge, ali ih nikad nema više od n.</p>`],
      ["Zamke", `
        <ul><li><b>Zgrade nisu uređene.</b> Tada linija ide unazad i rezultat je pogrešan bez ikakve greške u radu. Van ovog zadatka prvo ${code("sort_unstable_by_key(|b| b[0])")}.</li>
        <li><b>${code("right <= x")}, a ne ${code("right < x")}.</b> Sa strogim poređenjem bi najviša ostala na vrhu i na mestu svog kraja, pa bi petlja stalno birala istu stanicu i nikad ne bi stala.</li>
        <li><b>Samo jedno skidanje.</b> Ispod završene može da bude još završenih, kao u početnom primeru na mestu 14. Zato ${code("while")}, a ne ${code("if")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("peekable", "peekable")} dozvoljava da se sledeća zgrada pogleda, a ne uzme. ${code("next_if")} je uzme samo ako počinje baš ovde.</li>
        <li>Par (visina, desna ivica) se poredi prvo po visini. Kod istih visina je gore ona koja duže traje, što smanjuje broj stanica.</li>
        <li>${code("is_some_and")} spaja „postoji vrh“ i „završen je“ u jedan uslov. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 218, title: "The Skyline Problem", difficulty: "Teško", url: "https://leetcode.com/problems/the-skyline-problem/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "najvece-istovremeno",
      summary: "Zajednički obris preklopljenih zgrada: tačke na kojima se najveća visina menja.",
      topics: ["Intervals", "Array"],
      techniques: ["Brute force", "Lazy deletion", "Divide and conquer", "Sweep line", "Merging sorted arrays"],
      structures: ["BinaryHeap", "BTreeSet", "Vec"],
      rust: ["BinaryHeap", "chunk_by", "dedup", "flat_map", "is_some_and and is_none_or", "match", "peekable", "split_at", "while let", "Slice patterns"],
    },
    input: {
      fields: [{ id: "b", label: "zgrade (levo desno visina; …)", size: 52 }],
      presets: [
        { label: "Dodir, isti početak, ista visina", values: { b: "2 7 6; 4 8 5; 4 10 10; 10 14 10; 13 17 4" } },
        { label: "LeetCode 1", values: { b: "2 9 10; 3 7 15; 5 12 12; 15 20 10; 19 24 8" } },
        { label: "LeetCode 2", values: { b: "0 2 3; 2 5 3" } },
        { label: "Piramida", values: { b: "0 15 2; 2 13 4; 4 11 6; 6 9 8" } },
        { label: "Sve skriveno iza jedne", values: { b: "0 20 9; 2 5 3; 4 8 7; 10 12 5; 15 18 8" } },
        { label: "Jedna zgrada", values: { b: "3 8 5" } },
      ],
      parse(q) {
        const rows = q.b.replace(/\]\s*,?\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((t) => t.trim()).filter(Boolean);
        if (!rows.length || rows.length > MAX_N) throw new Error(`zgrade: za prikaz treba od 1 do ${MAX_N}.`);
        const bs = rows.map((t) => {
          const p = t.split(/[\s,]+/);
          if (p.length !== 3 || p.some((s) => !/^\d{1,2}$/.test(s))) throw new Error(`zgrade: „${t}“ treba da bude tri cela broja, levo desno visina.`);
          const [l, r, h] = p.map(Number);
          if (l >= r || r > MAX_X) throw new Error(`zgrade: kod „${t}“ leva ivica mora da bude pre desne, a desna najviše ${MAX_X}.`);
          if (h < 1 || h > MAX_H) throw new Error(`zgrade: visina u „${t}“ mora da bude od 1 do ${MAX_H}.`);
          return { l, r, h };
        });
        // Zadatak obećava redosled po levoj ivici, pa ga i prikaz uvek ima.
        return { bs: bs.sort((a, b) => a.l - b.l).map((b, i) => ({ ...b, i })) };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), wide = [12, MAX_X][r(2)], high = [3, MAX_H][r(2)];
        return { bs: Array.from({ length: 1 + r(MAX_N) }, () => { const l = r(wide - 1); return { l, r: l + 1 + r(wide - l - 1), h: 1 + r(high) }; }).sort((a, b) => a.l - b.l).map((b, i) => ({ ...b, i })) };
      },
      /** Nezavisno od scena: oboji svaki jedinični deo ose, pa očitaj promene. */
      valid({ bs }, ans) {
        const ground = Array(MAX_X + 1).fill(0), want = [];
        for (const b of bs) for (let x = b.l; x < b.r; x++) if (b.h > ground[x]) ground[x] = b.h;
        ground.forEach((h, x) => { if (h !== (x ? ground[x - 1] : 0)) want.push([x, h]); });
        return JSON.stringify(want) === JSON.stringify(ans);
      },
    },
    scenes: [task, brute, ordered, halves, sweep],
    compare: {
      nLabel: "broj zgrada",
      layouts: [["few", "uske zgrade, malo preklapanja"], ["many", "široke, mnogo preklapanja"], ["pyramid", "piramida, svaka ivica je tačka"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge zgrade. U vreme ulazi i oslobađanje ulaznog spiska, jednako za sva rešenja. Gruba sila za 10.000 zgrada nije merena.",
      verdictTitle: "Izabrano: linija sa gomilom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const r = a / b; return num(r < 10 ? Math.round(r * 10) / 10 : Math.round(r)); };
        const t = (r) => (r < 1e3 ? `${num(Math.round(r))} ns` : r < 1e6 ? `${num(Math.round(r / 100) / 10)} µs` : `${num(Math.round(r / 1e5) / 10)} ms`);
        const N = 10000, kinds = { few: "malo preklapanja", many: "mnogo preklapanja", pyramid: "piramida" }, names = { brute_force: "gruba sila", ordered_set: "uređen skup", merge_halves: "spajanje polovina" };
        const ratio = (key) => { const r = Object.keys(kinds).flatMap((l) => bench[l].filter((q) => q[key] != null && q.n >= 100).map((q) => q[key] / q.heap_sweep)); return `${num(Math.round(Math.min(...r) * 10) / 10)} do ${num(Math.round(Math.max(...r) * 10) / 10)}`; };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.heap_sweep * 0.9).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.heap_sweep)}`)));
        const f = at("few", N), p = at("pyramid", N), b = at("few", 1000);
        return `<p>Tri rešenja imaju isto O(n log n), pa odlučuje merenje. Za ${num(N)} zgrada ovom treba ${t(f.heap_sweep)} kad je preklapanja malo, a ${t(p.heap_sweep)} kod piramide, gde je svaka ivica tačka obrisa.</p>
        <ul><li><b>Zašto ne uređen skup:</b> ista linija, ali staje na svakoj ivici i svaku zgradu uredno briše. Od 100 zgrada naviše je sporiji ${ratio("ordered_set")} puta.</li>
        <li><b>Zašto ne spajanje polovina:</b> od 100 zgrada naviše sporije ${ratio("merge_halves")} puta, uz najviše koda. Ne traži uređene zgrade, ali ovde one to već jesu.</li>
        <li><b>Zašto ne gruba sila:</b> za 1.000 zgrada traje ${t(b.brute_force)}, ${x(b.brute_force, b.heap_sweep)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu nije sporije od drugih za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Gde koje rešenje staje i šta nosi", `
          <table><thead><tr><th>rešenje</th><th>gde gleda visinu</th><th>kako nađe najvišu</th><th>završene zgrade</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>na svakoj ivici</td><td>pita sve zgrade</td><td>preskače, svaki put iznova</td></tr>
          <tr><td>uređen skup</td><td>na svakoj ivici</td><td>poslednja u skupu</td><td>briše odmah</td></tr>
          <tr><td>spajanje polovina</td><td>na tačkama dva obrisa</td><td>veća od dve visine</td><td>ne vidi ih, ima samo obrise</td></tr>
          <tr><td>linija sa gomilom</td><td>na početku nove i kraju najviše</td><td>vrh gomile</td><td>ostavlja dok ne dođu na vrh</td></tr></tbody></table>`],
        ["Zašto gomila pobeđuje skup", `
          <p>Obe strukture daju najveći u istom redu veličine. Gomila je običan niz u komadu, a ubacivanje u nju u proseku staje posle nekoliko koraka. Skup je stablo čvorova u kom i ubacivanje i brisanje traže mesto od korena. Uz to skup zahteva uređen spisak svih 2n događaja, a gomila koristi to što su zgrade već uređene.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Treba samo najveća vrednost kroz vreme:</b> linija sa gomilom.</li>
          <li><b>Treba i drugo o zgradama koje stoje</b>, na primer druga po visini ili koliko ih je: uređen skup, jer u njemu nema završenih.</li>
          <li><b>Obrisi već postoje i treba ih spojiti:</b> korak spajanja iz trećeg rešenja, bez rekurzije.</li>
          <li><b>Treba samo koliko ih se najviše preklapa:</b> visine nisu potrebne, dovoljan je brojač. Vidi ${concept("pokretna-linija", "Pokretna linija")}.</li></ul>`],
        ["Isti zadatak van zgrada", `
          <p>Umesto visine može da stoji bilo koja vrednost koja važi u nekom periodu: najveći popust koji važi u datom trenutku, najviši prioritet otvorenog incidenta, najstroža mera na snazi. Obris je tada vremenska linija „šta važi od kada“. Spajanje samih perioda, bez vrednosti, je zadatak ${problem("0056", "merge_intervals", "", "Merge Intervals")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gomila sa svim ivicama kao događajima.</b> Najčešći zapis ovog rešenja. Ista ideja, samo uređuje 2n događaja i staje i na krajevima skrivenih zgrada.</li>
          <li><b>Mapa visina → broj zgrada</b> umesto skupa parova. Ista linija, drugi način da se razlikuju dve iste visine.</li>
          <li><b>Segmentno stablo nad svim ivicama.</b> O(n log n), ali za jedan obris traži više pripreme. Ima smisla kad se zgrade dodaju jedna po jedna i pita se između.</li></ul>`],
      ],
    },
  });
})();
