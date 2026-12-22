// Merge Intervals: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const TOP = 18; // najveći broj na osi
  const code = (t) => `<code>${t}</code>`;
  const show = (a) => code(`[${a[0]}, ${a[1]}]`);
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const count = (n, a, b, c) => `${n} ${plural(n, a, b, c)}`;
  const acc = (n) => count(n, "celinu", "celine", "celina");

  /** Nezavisna provera: oboji osu u polovinama, pa pročitaj obojene delove. */
  function paintAxis(intervals) {
    const on = Array(2 * TOP + 3).fill(false), out = [];
    for (const [s, e] of intervals) for (let x = 2 * s; x <= 2 * e; x++) on[x] = true;
    for (let x = 0, from = -1; x < on.length; x++) {
      if (on[x] && from < 0) from = x;
      if (!on[x] && from >= 0) { out.push([from / 2, (x - 1) / 2]); from = -1; }
    }
    return out;
  }

  // ---------- crtanje ----------
  const U = 37, LEFT = 44, AXIS = 224, ROW = 250, OUT = 292, HEIGHT = 342;
  const X = (v) => LEFT + v * U;
  const label = (a) => (a[0] === a[1] ? `${a[0]}` : `${a[0]}–${a[1]}`);
  /** Traka od početka do kraja; tačka dobije najmanju vidljivu širinu. */
  const span = (a) => { const w = Math.max((a[1] - a[0]) * U, 10); return { x: (X(a[0]) + X(a[1])) / 2 - w / 2, w }; };
  function bar(key, a, y, state, { h = 20, below = false } = {}) {
    const { x, w } = span(a), inside = !below && w >= 60, o = [mark.cell(key, x, y, w, h, inside ? label(a) : "", { size: 14, state, sub: below ? label(a) : "" })];
    const left = a[1] > 15; // uz desnu ivicu natpis ide levo od trake
    if (!below && !inside) o.push(mark.text(key + "t", left ? x - 6 : x + w + 6, y + h / 2 + 5, label(a), { anchor: left ? "end" : "start", cls: "label", size: 13, state: state === "dim" ? "dim" : "idle" }));
    return o;
  }
  function axis(hot) {
    const o = [mark.link("axis", X(0) - 14, AXIS, X(TOP) + 14, AXIS)];
    for (let v = 0; v <= TOP; v++) o.push(mark.text("t" + v, X(v), AXIS + 17, String(v), { anchor: "middle", cls: v === hot ? "strong" : "label", size: 13 }));
    return o;
  }
  const head = (f) => [
    ...(f.count ? [mark.text("count", X(0) - 14, 20, f.count, { cls: "label", size: 14 })] : []),
    ...(f.text ? [mark.text("formula", W / 2 + 20, 20, f.text, { anchor: "middle", cls: "strong", size: 17 })] : []),
  ];
  /**
   * Gore ulazni intervali, jedan po redu (`order` je redosled odozgo), u
   * sredini osa, a dole dosadašnje celine: `merged` je spisak {id, at}.
   */
  function board(f, { intervals }) {
    const n = intervals.length, order = f.order || intervals.map((_, i) => i), o = [...head(f), ...axis(f.hot)];
    order.forEach((i, k) => o.push(...bar("iv" + i, intervals[i], AXIS - 10 - (n - k) * 26, f.done ? "seen" : (f.mark && f.mark[i]) || "idle")));
    (f.merged || []).forEach((g) => o.push(...bar("out" + g.id, g.at, OUT, f.done ? "found" : g.state || "seen", { h: 24, below: true })));
    if (f.merged) o.push(mark.text("ol", X(0) - 14, OUT - 6, "merged", { cls: "label", size: 13 }));
    return o;
  }
  const join = (a, b) => [Math.min(a[0], b[0]), Math.max(a[1], b[1])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: HEIGHT, fromLeft: true,
    lead: "Dat je spisak intervala, u bilo kom redosledu. Spoji sve koji se <b>preklapaju ili dodiruju</b>, tako da ostanu samo razdvojeni.",
    frames({ intervals }) {
      const out = paintAxis(intervals), f = [], merged = out.map((at, id) => ({ id, at }));
      f.push({ say: `Intervala ima ${intervals.length}. Svaki pokriva deo ose od svog početka do kraja, računajući i oba kraja. Nacrtani su jedan ispod drugog samo da bi se videli; važno je šta pokrivaju na osi.` });
      const pairs = intervals.flatMap((a, i) => intervals.slice(i + 1).map((b, k) => [i, i + 1 + k]));
      const touch = pairs.find(([i, j]) => intervals[i][1] === intervals[j][0] || intervals[j][1] === intervals[i][0]);
      const inside = pairs.find(([i, j]) => { const [a, b] = [intervals[i], intervals[j]]; return (a[0] < b[0] && b[1] < a[1]) || (b[0] < a[0] && a[1] < b[1]); });
      if (touch) f.push({ mark: { [touch[0]]: "found", [touch[1]]: "found" }, say: `${show(intervals[touch[0]])} i ${show(intervals[touch[1]])} imaju samo jednu zajedničku tačku. I to je dovoljno: postaju jedan interval.` });
      if (inside) f.push({ mark: { [inside[0]]: "compare", [inside[1]]: "compare" }, say: `Zamka: od ${show(intervals[inside[0]])} i ${show(intervals[inside[1]])} jedan je ceo unutar drugog. Kraj spojenog je zato <b>veći od dva kraja</b>, a ne kraj onog koji počinje kasnije.` });
      f.push({ merged, done: true, answer: out, say: `Rezultat ima ${acc(out.length)}: ${out.map(show).join(", ")}. Dve celine uvek imaju prazan prostor između sebe.` });
      return f;
    },
    draw: board,
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli kalendar u koji više ljudi upisuje zauzeto vreme. Sastanak od 1 do 3 i sastanak od 2 do 6 zajedno znače: zauzeto od 1 do 6. Pitanje je kada je kalendar zauzet, bez ponavljanja.</p>
        <p>Traži se dakle unija: koji delovi ose su pokriveni bar jednim <a href="../../concepts/intervali.html">intervalom</a>. Rezultat je najkraći spisak koji pokriva baš to.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Od 1 do 10.000 intervala.</b> Parova je oko 50 miliona, pa poređenje svakog sa svakim postaje sporo.</li>
        <li><b>Granice su od 0 do 10.000.</b> Brojevi su mali i nisu negativni, pa mogu da budu mesta u tabeli. Jedno rešenje to koristi.</li>
        <li><b>Početak nije veći od kraja</b>, ali mogu da budu jednaki. Interval je tada jedna tačka.</li>
        <li><b>Redosled nije uređen.</b> To je glavna teškoća. Čim se uredi, zadatak postaje lak.</li></ul>`],
      ["Kada se dva intervala dodiruju", `
        <p>Lakše je reći kada se <b>ne</b> dodiruju: kad se jedan završi pre nego što drugi počne. Za intervale <i>a</i> i <i>b</i> to je <code>a.kraj &lt; b.početak</code> ili <code>b.kraj &lt; a.početak</code>. U svim ostalim slučajevima imaju bar jednu zajedničku tačku.</p>
        <p>Znak je strogo manje, jer i zajednička granica spaja. Sa <code>&lt;=</code> bi <code>[1, 4]</code> i <code>[4, 5]</code> ostali razdvojeni.</p>
        <p>Susedni celi brojevi ipak nisu dodir: <code>[1, 2]</code> i <code>[3, 4]</code> ostaju dva intervala, jer je između 2 i 3 prazno.</p>`],
    ],
  };

  // ---------- 1. upijanje ----------
  const absorb = {
    id: "upijanje", tab: "1. Upijanje", name: "Upijanje", file: "absorb", title: "Nov interval upije sve koje dodiruje", height: HEIGHT, fromLeft: true,
    time: "O(n²)", space: "O(1)",
    lead: "Dosadašnje celine su uvek razdvojene. Svaki nov interval se uporedi sa svima, a one koje dodiruje nestanu u njemu.",
    pro: "Ne traži sortiranje; intervali mogu da stižu jedan po jedan", con: "Kad je celina mnogo, svaki nov se poredi sa svima",
    why: [["Prednost", "U svakom trenutku postoji tačan rezultat za sve što je do sada stiglo."], ["Mana", "Bez redosleda se ne zna gde tražiti, pa se gleda svuda."]],
    frames({ intervals }) {
      const f = [];
      let merged = [], asked = 0, saidApart = false, saidJoin = false;
      const snap = (o) => f.push({ merged: merged.map((g) => ({ ...g })), count: `poređenja: ${asked}`, ...o });
      intervals.forEach((iv, i) => {
        let cur = [...iv];
        const now = { [i]: "active" };
        for (let k = 0; k < i; k++) now[k] = "dim";
        snap({ mark: now, cur, hl: ["for mut current in intervals {"], say: i ? `Na redu je ${show(iv)}. ${i === 1 ? "Treba ga uporediti sa svim dosadašnjim celinama, jer ne stoje ni po kakvom redu." : `Poredi se sa svakom dosadašnjom celinom.`}` : `Na redu je ${show(iv)}. Celina još nema, pa nema sa čim da se poredi.` });
        for (const g of [...merged]) {
          asked++;
          const apart = g.at[1] < cur[0] || g.at[0] > cur[1];
          const rest = merged.map((x) => ({ ...x, state: x.id === g.id ? (apart ? "compare" : "found") : "seen" }));
          if (apart) {
            snap({ merged: rest, mark: now, cur: [...cur], hl: ["if other[1] < current[0] || other[0] > current[1] {"], say: `${show(g.at)} je ${g.at[1] < cur[0] ? "ceo levo" : "ceo desno"} od ${show(cur)}.${saidApart ? " Ostaje." : " Nemaju nijednu zajedničku tačku, pa ta celina ostaje kakva jeste."}` });
            saidApart = true;
          } else {
            const next = join(cur, g.at);
            snap({ merged: rest, mark: now, cur: next, hl: ["current[0] = current[0].min(other[0]);", "current[1] = current[1].max(other[1]);"], say: `${show(g.at)} i ${show(cur)} se dodiruju. Uzima se manji početak i veći kraj: ${show(next)}.${saidJoin ? "" : " Stara celina izlazi iz spiska, jer je sada cela sadržana u novoj."}` });
            saidJoin = true;
            cur = next;
            merged = merged.filter((x) => x.id !== g.id);
          }
        }
        merged.push({ id: i, at: cur });
        snap({ merged: merged.map((g) => ({ ...g, state: g.id === i ? "found" : "seen" })), mark: now, hl: ["merged.push(current);"], say: `${show(cur)} ulazi u spisak.${i > 1 ? "" : " Sve što je dodirivao je već u njemu, pa su celine opet razdvojene."}` });
      });
      merged.sort((a, b) => a.at[0] - b.at[0]);
      snap({ done: true, answer: merged.map((g) => g.at), hl: ["merged.sort_unstable();"], say: `Na kraju se celine poređaju s leva nadesno. Rezultat ima ${acc(merged.length)}, a poređenja je bilo ${asked}.` });
      return f;
    },
    draw(f, input) {
      return [...board(f, input), ...(f.cur ? [...bar("cur", f.cur, ROW, "active")] : [])];
    },
    article: [
      ["Ideja", `
        <p>Pravi se spisak celina koje se međusobno ne dodiruju. Za svaki nov interval se pitaju sve: da li imate nešto zajedničko sa mnom? Koja ima, ulazi u njega, i on postaje veći. Na kraju se tako povećan upiše u spisak.</p>
        <p>Na slici je interval koji se trenutno širi odmah ispod ose, a celine su na dnu.</p>`],
      ["Zašto je dovoljan jedan prolaz", `
        <p>Interval raste tokom prolaza. Može li zato da dodirne neku celinu koja je već pregledana i ostavljena? Ne može. On raste samo za one delove koji pripadaju drugim celinama, a one po pravilu ne dodiruju tu ostavljenu. Ni nov interval je nije dodirivao. Dakle ne dodiruje je ni njihov zbir.</p>
        <p>To je korist od pravila da su celine uvek razdvojene: kad bi u spisku bilo preklapanja, morali bismo da ponavljamo prolaz dok se nešto menja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> U najgorem slučaju se nijedan ne spaja, pa se svaki poredi sa svim prethodnim: za 10.000 intervala to je oko 50 miliona poređenja. Kad se skoro svi spajaju, spisak je stalno kratak i posla je mnogo manje.</p>
        <p><b>Memorija, O(1)</b>, ne računajući rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/retain.html">retain</a> ostavlja samo elemente za koje funkcija vrati <code>true</code>. Ovde ta funkcija usput i menja <code>current</code>. To je dozvoljeno, jer <code>retain</code> prima funkciju koja sme da menja ono što je uhvatila.</li>
        <li><code>for mut current in intervals</code> uzima interval u vlasništvo. Na kraju se taj isti <code>Vec</code> preseli u rezultat, bez kopiranja.</li>
        <li>Zadatak ne pominje redosled rezultata. Poslednje sortiranje je tu da odgovor bude isti kao kod ostalih rešenja.</li></ul>`],
    ],
  };

  // ---------- 2. događaji ----------
  const events = {
    id: "dogadjaji", tab: "2. Pokretna linija", name: "Pokretna linija", file: "events", title: "Koliko ih je otvoreno na ovom mestu?", height: HEIGHT, fromLeft: true,
    time: "O(n log n)", space: "O(n)",
    lead: "Uspravna linija ide s leva nadesno i broji otvorene intervale. Celina počinje kad broj poraste sa nule, a završava se kad se na nulu vrati.",
    pro: "Zna i <b>koliko</b> ih se preklapa, a ne samo da li", con: "Sortira dvaput više podataka nego što je potrebno",
    why: [["Prednost", "Isti kod odgovara i na pitanje koliko sala treba za sve sastanke."], ["Zamka", "Na istom mestu početak mora da dođe pre kraja."]],
    frames({ intervals }) {
      const f = [], ev = intervals.flatMap(([s, e], i) => [[s, -1, i], [e, 1, i]]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
      const merged = [], opened = new Set(), closed = new Set();
      let open = 0, start = 0, saidTie = false;
      const marks = () => Object.fromEntries(intervals.map((_, i) => [i, closed.has(i) ? "dim" : opened.has(i) ? "active" : "idle"]));
      const snap = (o) => f.push({ merged: merged.map((g) => ({ ...g })), mark: marks(), count: `open = ${open}`, ...o });
      snap({ hl: [".flat_map(|it| [(it[0], -1), (it[1], 1)])"], say: "Od svakog intervala nastaju dva događaja: na početku se otvara, na kraju se zatvara. Koji početak pripada kom kraju više nije važno." });
      snap({ hl: ["events.sort_unstable();"], say: `Događaji se sortiraju po mestu. Ima ih ${ev.length}, i linija će stati na svakom. Između njih se ništa ne menja, pa se taj prostor preskače.` });
      ev.forEach(([at, kind, i], k) => {
        if (kind < 0) {
          const first = open === 0;
          if (first) start = at;
          open++; opened.add(i);
          snap({ line: at, hot: at, from: start, hl: first ? ["start = at;", "open -= kind;"] : ["open -= kind;"], say: first ? `Na ${at} počinje ${show(intervals[i])}. Do sada ništa nije bilo otvoreno, pa ovde počinje nova celina.` : `Na ${at} počinje i ${show(intervals[i])}. Otvoreno ih je ${open}, i celina se nastavlja.${!saidTie && ev.slice(k + 1).some((x) => x[0] === at && x[1] > 0) ? " Na istom mestu se neki i zatvara, ali početak dolazi prvi. Zato broj ne padne na nulu, i dodir spaja." : ""}` });
          if (ev.slice(k + 1).some((x) => x[0] === at && x[1] > 0) && !first) saidTie = true;
        } else {
          open--; closed.add(i);
          if (!open) merged.push({ id: merged.length, at: [start, at], state: "found" });
          snap({ line: at, hot: at, from: open ? start : null, hl: open ? ["open -= kind;"] : ["merged.push(vec![start, at]);"], say: open ? `Na ${at} se završava ${show(intervals[i])}. Otvoreno je još ${open}, pa celina traje.` : `Na ${at} se završava ${show(intervals[i])}, poslednji otvoren. Broj je pao na nulu, i celina je gotova: ${show([start, at])}.` });
          if (!open) merged.at(-1).state = "seen";
        }
      });
      snap({ done: true, answer: merged.map((g) => g.at), count: "gotovo", hl: ["merged.push(vec![start, at]);"], say: `Linija je prošla sve događaje. Rezultat ima ${acc(merged.length)}, i već je poređan s leva nadesno.` });
      return f;
    },
    draw(f, input) {
      const o = board(f, input);
      if (f.line != null) {
        o.push(mark.link("line", X(f.line), 32, X(f.line), AXIS, { state: "compare" }));
        if (f.from != null && f.line > f.from) o.push(mark.cell("open", X(f.from), ROW, (f.line - f.from) * U, 20, "", { state: "active" }));
      }
      return o;
    },
    article: [
      ["Ideja", `
        <p>Zamisli uspravnu liniju koja klizi preko ose. U svakom trenutku je presečeno nekoliko intervala. Dok ih je bar jedan, mesto je pokriveno. Kad ih nema, tu je rupa između celina.</p>
        <p>Broj presečenih se menja samo na krajevima intervala. Zato linija ne mora da klizi, nego skače od kraja do kraja. Taj postupak se zove <a href="../../concepts/pokretna-linija.html">pokretna linija</a>.</p>
        <pre>intervali   [1, 9]  [2, 4]  [8, 10]
događaji    1+  2+  4−  8+  9−  10−
otvoreno    1   2   1   2   1   0   ->  celina od 1 do 10</pre>`],
      ["Zašto redosled na istom mestu odlučuje", `
        <p>Za <code>[1, 4]</code> i <code>[4, 5]</code> se na mestu 4 dešava i kraj i početak. Ako prvo obradimo kraj, broj padne na nulu i nastaju dve celine. Ako prvo obradimo početak, broj ide sa 1 na 2, pa nazad na 1, i celina se ne prekida.</p>
        <p>Zadatak traži ovo drugo. Početak je zato označen sa <code>−1</code>, a kraj sa <code>1</code>: parovi se porede i po drugom broju, pa manji dolazi prvi. Kod zadatka gde dodir ne sme da spaja, dovoljno je okrenuti te dve oznake.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog sortiranja. Sortira se 2n događaja, a u izabranom rešenju n intervala, pa je posla više nego dvostruko.</p>
        <p><b>Memorija, O(n)</b> za događaje.</p>`],
      ["Šta se dobija za tu cenu", `
        <p>Promenljiva <code>open</code> zna više nego što ovaj zadatak pita. Njena najveća vrednost je najveći broj intervala koji se istovremeno preklapaju. To je odgovor na pitanje koliko je sala potrebno da svi sastanci mogu da se održe.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/flat-map.html">flat_map</a> od jednog intervala napravi dva događaja i sve ih spoji u jedan niz.</li>
        <li>Parovi <code>(i32, i32)</code> se porede redom: prvo mesto, pa oznaka. Nije potrebna nikakva posebna funkcija za sortiranje.</li>
        <li><code>open -= kind</code> radi oba smera: oduzimanje broja −1 povećava.</li></ul>`],
    ],
  };

  // ---------- 3 i 4: zajednički prolaz po uređenim počecima ----------
  /** Vraća funkciju koja obradi jedan interval i doda kadar. */
  function sweepGroups(snap, hlJoin, hlNew) {
    const merged = [];
    let saidJoin = false, saidMax = false, saidGap = false;
    const step = (at, extra) => {
      const last = merged.at(-1), joined = last && at[0] <= last.at[1];
      if (joined) {
        const old = last.at;
        last.at = [old[0], Math.max(old[1], at[1])];
        const inner = at[1] <= old[1];
        snap({ ...extra, merged: merged.map((g) => ({ ...g, state: g === last ? "found" : "seen" })), text: `${at[0]} ≤ ${old[1]} ?  da`, hl: [hlJoin], say: `${show(at)} počinje na ${at[0]}, a poslednja celina traje do ${old[1]}. ${at[0] === old[1] ? "Dodiruju se, pa se spajaju." : "Preklapaju se."} ${inner ? `Kraj ostaje ${old[1]}, jer ${at[1]} nije veće.${saidMax || at[1] === old[1] ? "" : " Bez <code>max</code> bi se celina ovde pogrešno skratila."}` : `Kraj se pomera na ${at[1]}.${saidJoin ? "" : " Početak se ne dira: nijedan sledeći ne može da počne ranije."}`}` });
        if (!inner) saidJoin = true; else if (at[1] < old[1]) saidMax = true;
      } else {
        merged.push({ id: merged.length, at: [...at] });
        snap({ ...extra, merged: merged.map((g) => ({ ...g, state: g === merged.at(-1) ? "found" : "seen" })), text: last ? `${at[0]} ≤ ${last.at[1]} ?  ne` : "", hl: [hlNew], say: last ? `${show(at)} počinje na ${at[0]}, posle kraja poslednje celine, ${last.at[1]}. Između je prazno, pa počinje nova.${saidGap ? "" : " Prethodna je gotova zauvek: svi sledeći počinju još desnije, pa je ne mogu dodirnuti."}` : `${show(at)} je prvi, pa počinje prvu celinu.` });
        if (last) saidGap = true;
      }
    };
    return { merged, step };
  }
  const JOIN = "Some(group) if start <= group[1]", FRESH = "intervals[count].copy_from_slice(&[start, end]);", CUT = "intervals.truncate(count);";

  const reach = {
    id: "tabela", tab: "3. Tabela početaka", name: "Tabela početaka", file: "reach_table", title: "Za svako mesto: dokle stiže onaj koji tu počinje", height: HEIGHT, fromLeft: true,
    time: "O(n + h)", space: "O(h)",
    lead: "Granice su mali brojevi, pa sortiranje nije potrebno. Početak je mesto u tabeli, a u njoj piše najdalji kraj. Tabela se zatim pročita redom.",
    pro: "Bez ijednog poređenja pri uređivanju; najbrže kad je intervala mnogo, a ose malo", con: "Vreme i memorija zavise od veličine brojeva, a ne samo od njihovog broja",
    why: [["Prednost", "Raspoređivanje u tabelu je linearno, a sortiranje nije."], ["Mana", "I za dva intervala mora da se pročita cela osa."]],
    frames({ intervals }) {
      const f = [], top = Math.max(...intervals.map((a) => a[0])), table = Array(top + 1).fill(-1);
      const placed = {};
      let done = [], cells = 0;
      const snap = (o) => f.push({ table: [...table], mark: { ...placed }, merged: [...done], count: `pročitano polja: ${cells}`, ...o });
      snap({ hl: ["let mut reach = vec![-1; last as usize + 1];"], count: `polja: ${top + 1}`, say: `Najveći početak je ${top}, pa tabela ima polja od 0 do ${top}. Prazno polje u kodu ima vrednost −1: tu ne počinje nijedan.` });
      let saidSame = false;
      intervals.forEach((a, i) => {
        const old = table[a[0]];
        table[a[0]] = Math.max(old, a[1]);
        for (const k in placed) placed[k] = "dim";
        placed[i] = "active";
        snap({ cell: a[0], count: "punjenje tabele", hl: ["*far = it[1].max(*far);"], say: old >= 0 ? `${show(a)} počinje na ${a[0]}, a tamo već piše ${old}. Ostaje veći, ${table[a[0]]}: duži interval pokriva kraći sa istim početkom.` : `${show(a)} počinje na ${a[0]}, pa u to polje ide njegov kraj, ${a[1]}.${saidSame ? "" : " Mesto se zna odmah iz broja, bez poređenja sa drugima."}` });
        saidSame = true;
      });
      for (const k in placed) placed[k] = "dim";
      const { merged, step } = sweepGroups(snap, JOIN, FRESH);
      done = merged;
      let gap = 0;
      for (let s = 0; s <= top; s++) {
        cells++;
        if (table[s] < 0) {
          gap++;
          // Uzastopna prazna polja su jedan kadar.
          if (s + 1 <= top && table[s + 1] < 0) continue;
          snap({ cell: s, merged: merged.map((g) => ({ ...g })), hl: ["if end < 0 {"], say: gap === 1 ? `Polje ${s} je prazno, pa se preskače.` : `Polja od ${s - gap + 1} do ${s} su prazna, pa se preskaču. I čitanje praznih je posao.` });
          gap = 0;
          continue;
        }
        gap = 0;
        step([s, table[s]], { cell: s });
      }
      snap({ done: true, answer: merged.map((g) => g.at), merged: merged.map((g) => ({ ...g })), hl: [CUT], say: `Pročitano je svih ${top + 1} polja, a rezultat ima ${acc(merged.length)}. U zadatku osa ima do 10.001 mesto, i toliko bi se čitalo i za jedan jedini interval.` });
      return f;
    },
    draw(f, input) {
      const o = board(f, input);
      f.table.forEach((v, s) => o.push(mark.cell("c" + s, X(s) - 16, ROW - 2, 32, 24, v < 0 ? "" : String(v), { size: 14, state: f.done ? (v < 0 ? "ghost" : "seen") : s === f.cell ? (v < 0 ? "compare" : "found") : v < 0 ? "ghost" : "idle" })));
      return o;
    },
    article: [
      ["Ideja", `
        <p>Za spajanje s leva nadesno intervali treba da budu poređani po početku. Sortiranje to radi poređenjem, a ovde nije neophodno: početak je broj od 0 do 10.000, pa može da bude <b>mesto u tabeli</b>. To je <a href="../../concepts/direktno-adresiranje.html">direktno adresiranje</a>.</p>
        <p>U polju <code>reach[s]</code> piše dokle najdalje stiže interval koji počinje na <code>s</code>. Čitanje tabele od nule naviše daje intervale po redu. Red ispod ose na slici je upravo ta tabela, poravnata sa osom.</p>`],
      ["Zašto je dovoljan jedan broj po polju", `
        <p>Ako dva intervala počinju na istom mestu, kraći je ceo unutar dužeg. Za uniju je važan samo duži, pa se pamti veći kraj. Tako tabela ne zavisi od broja intervala, i ponovljeni početak ne pravi problem.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + h)</b>, gde je h najveći početak. Upis je jedan korak po intervalu, a čitanje jedan korak po mestu na osi.</p>
        <p>Za 10.000 intervala na osi od 10.000 mesta to je oko 20.000 koraka, dok sortiranje traži oko 130.000 poređenja. Ali za 10 intervala i dalje mora da se pročita 10.000 polja, a sortiranje je gotovo posle tridesetak poređenja.</p>
        <p><b>Memorija, O(h)</b> za tabelu: do 40 KB u ovom zadatku.</p>`],
      ["Kada se ne može koristiti", `
        <p>Kad su granice velike, negativne ili decimalne. Za vreme u milisekundama bi tabela za jedan dan imala 86 miliona polja. Sortiranju veličina brojeva ne smeta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0..).zip(reach)</code> broji od nule bez kraja, i staje kad nestane polja. Broj odmah dobija tip <code>i32</code>, koji nam treba. Kod <a href="../../concepts/enumerate.html">enumerate</a> bi bio <code>usize</code>, pa bi trebalo pretvaranje.</li>
        <li><a href="../../concepts/let-else.html">let else</a> rešava prazan ulaz: <code>max</code> tada vraća <code>None</code>. Zadatak prazan ulaz ne daje, ali bi se bez toga program prekinuo.</li></ul>`],
    ],
  };

  const sortMerge = {
    id: "sortiranje", tab: "4. Sortiraj, pa spajaj", name: "Sortiraj, pa spajaj", file: "sort_merge", title: "Kad su poređani, dovoljno je gledati poslednju celinu", height: HEIGHT, fromLeft: true, best: true, technique: ["Sorting"],
    time: "O(n log n)", space: "O(n)",
    lead: "Intervali se poređaju po početku. Svaki sledeći ili dodiruje poslednju celinu, ili počinje novu. Ranije celine se više ne gledaju.",
    pro: "Radi za bilo kakve brojeve, a na malom broju intervala je daleko najbrže", con: "Za hiljade intervala na kratkoj osi je tabela brža",
    why: [["Zašto je izabrano", "Vreme zavisi samo od broja intervala, a ne od toga koliki su brojevi."], ["Ključ", "Kad se pojavi rupa, prethodna celina je završena zauvek."]],
    frames({ intervals }) {
      const f = [], n = intervals.length, order = intervals.map((_, i) => i);
      const state = {};
      const { merged, step } = sweepGroups((o) => f.push({ order: [...order], count: `count = ${merged.length}`, ...o }), JOIN, FRESH);
      f.push({ order: [...order], merged: [], count: `intervala: ${n}`, hl: ["(it[0], it[1])"], say: "Početak i kraj svakog intervala se prepišu u par. Parovi stoje jedan do drugog u memoriji, pa je sortiranje brže nego nad nizom nizova." });
      order.sort((a, b) => intervals[a][0] - intervals[b][0]);
      f.push({ order: [...order], merged: [], count: `intervala: ${n}`, hl: ["pairs.sort_unstable_by_key(|&(start, _)| start);"], say: "Parovi se sortiraju po početku. Kraj nije važan: koji god od dva sa istim početkom dođe prvi, spojiće se. Od sada se ide odozgo nadole." });
      order.forEach((i) => {
        for (const k in state) state[k] = "dim";
        state[i] = "active";
        step(intervals[i], { mark: { ...state } });
      });
      f.push({ order: [...order], done: true, count: "gotovo", merged: merged.map((g) => ({ ...g })), answer: merged.map((g) => g.at), hl: [CUT], say: `Celine su upisivane preko početka ulaznog niza. Prvih ${merged.length} je odgovor, a ostatak se odseče. Posle sortiranja je svaki interval pogledan samo jednom.` });
      return f;
    },
    draw: board,
    article: [
      ["Ideja", `
        <p>Upijanje je bilo sporo jer se za nov interval nije znalo sa kojom celinom da se uporedi. Ako intervali dolaze <b>po početku, s leva nadesno</b>, odgovor je uvek isti: sa poslednjom.</p>
        <p>Za svaki interval se postavlja jedno pitanje: da li počinje pre kraja poslednje celine, ili baš na njemu? Ako da, celina se produži do većeg od dva kraja. Ako ne, tu je rupa, i počinje nova.</p>
        <pre>po početku:    [1, 9]  [2, 4]  [8, 10]  [10, 12]  [14, 16]  [15, 15]
celina:        1–9     1–9     1–10     1–12      1–12 | 14–16
pitanje:               2 ≤ 9   8 ≤ 9    10 ≤ 10   14 ≤ 12 ne      15 ≤ 16</pre>`],
      ["Zašto ranije celine nisu potrebne", `
        <p>Nova celina počinje samo kad je početak sadašnjeg intervala <b>iza</b> kraja prethodne. Svi sledeći intervali počinju još desnije, ili na istom mestu. Zato nijedan od njih ne može da dodirne tu prethodnu celinu, i ona je završena.</p>
        <p>Iz istog razloga se početak celine nikad ne menja: prvi u njoj ima najmanji početak.</p>`],
      ["Najjednostavniji oblik", `
        <p>Ako pišeš napamet, ista ideja staje u nekoliko redova. Sortiraju se sami intervali, a spojeni idu u nov niz:</p>
        <pre>intervals.sort_unstable_by_key(|it| it[0]);
let mut merged: Vec&lt;Vec&lt;i32&gt;&gt; = Vec::new();
for it in intervals {
    match merged.last_mut() {
        Some(group) if it[0] &lt;= group[1] =&gt; group[1] = group[1].max(it[1]),
        _ =&gt; merged.push(it),
    }
}
merged</pre>
        <p>Izabrani oblik radi to isto, ali sortira parove brojeva. Kod <code>Vec&lt;Vec&lt;i32&gt;&gt;</code> je svaki interval poseban komad memorije, pa svako poređenje pri sortiranju skače na drugo mesto. U probnom merenju je oblik sa parovima na nasumičnom ulazu bio do dva puta brži.</p>`],
      ["Zamke", `
        <ul><li><b>Interval unutar drugog.</b> Posle <code>[1, 9]</code> dolazi <code>[2, 4]</code>. Bez <code>max</code> bi kraj postao 4, i sledeći koji počinje na 8 bi pogrešno počeo novu celinu. To je najčešća greška u ovom zadatku.</li>
        <li><b>Dodir.</b> Uslov je <code>&lt;=</code>, jer zajednička granica spaja.</li>
        <li><b>Sortiranje po kraju.</b> Deluje jednako dobro, ali nije: kasniji interval tada može da počne vrlo rano i da spoji nekoliko gotovih celina.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog sortiranja: za 10.000 intervala oko 130.000 poređenja. Prolaz posle toga je O(n).</p>
        <p><b>Memorija, O(n)</b> za parove, 8 bajtova po intervalu, dakle 80 KB za najveći ulaz. Jednostavniji oblik za sortiranje ne traži dodatnu memoriju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/last-mut.html">last_mut</a> vraća <code>Option&lt;&amp;mut Vec&lt;i32&gt;&gt;</code>: poslednju celinu koja se može menjati, ili ništa ako je nema. Zato za prvi interval nije potreban poseban slučaj.</li>
        <li><a href="../../concepts/match-sa-uslovom.html">Uslov u grani</a> <code>Some(group) if …</code> spaja dva pitanja: ima li poslednje, i dodiruje li se. Sve ostalo pokriva jedna grana <code>_</code>.</li>
        <li><code>intervals[..count]</code> je deo koji je već gotov. Upis preko ulaza je bezbedan, jer su svi brojevi ranije prepisani u parove.</li>
        <li><code>truncate</code> skrati niz na prvih <code>count</code> i oslobodi ostatak.</li></ul>`],
    ],
  };

  LC.start({
    number: 56, title: "Merge Intervals", difficulty: "Srednje", url: "https://leetcode.com/problems/merge-intervals/",
    meta: {
      date: "2026-12-13",
      card: "spajanje-opsega",
      summary: "Spoji sve intervale koji se preklapaju ili dodiruju.",
      topics: ["Intervals", "Array"],
      techniques: ["Sorting", "Sweep line", "Direct addressing", "Greedy", "Brute force"],
      structures: ["Vec"],
      rust: ["last_mut", "match guards", "sort_unstable_by_key", "flat_map", "retain", "let else", "zip"],
    },
    input: {
      fields: [{ id: "intervals", label: "intervals", size: 38 }],
      presets: [
        { label: "Jedan unutar drugog", values: { intervals: "8-10, 1-9, 14-16, 2-4, 10-12, 15-15" } },
        { label: "LeetCode 1", values: { intervals: "1-3, 2-6, 8-10, 15-18" } },
        { label: "LeetCode 2: dodir", values: { intervals: "1-4, 4-5" } },
        { label: "Ništa se ne spaja", values: { intervals: "12-13, 3-4, 9-10, 0-1, 6-7" } },
        { label: "Poslednji spaja sve", values: { intervals: "0-2, 4-6, 8-10, 12-14, 1-13" } },
        { label: "Isti početak", values: { intervals: "5-6, 5-9, 5-5, 11-11" } },
      ],
      parse(v) {
        if (!/^[\d\s,;[\]()–-]*$/.test(v.intervals)) throw new Error("intervals: piši ih kao 1-3, 2-6 ili [1,3],[2,6], bez negativnih brojeva.");
        const x = (v.intervals.match(/\d+/g) || []).map(Number);
        if (!x.length || x.length % 2) throw new Error("intervals: svaki interval ima početak i kraj, a treba bar jedan.");
        if (x.length > 14) throw new Error("intervals: za prikaz treba najviše 7 intervala.");
        if (x.some((t) => t > TOP)) throw new Error(`intervals: za prikaz brojevi treba da budu od 0 do ${TOP}.`);
        const intervals = Array.from({ length: x.length / 2 }, (_, k) => [x[2 * k], x[2 * k + 1]]);
        const bad = intervals.find(([a, b]) => a > b);
        if (bad) throw new Error(`intervals: početak ne sme da bude veći od kraja (${bad[0]}-${bad[1]}).`);
        return { intervals };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), len = 1 + r(7);
        return { intervals: Array.from({ length: 1 + r(7) }, () => { const s = r(TOP + 1); return [s, Math.min(TOP, s + r(len))]; }) };
      },
      valid: ({ intervals }, ans) => JSON.stringify(ans) === JSON.stringify(paintAxis(intervals)),
    },
    scenes: [task, absorb, events, reach, sortMerge],
    compare: {
      nLabel: "broj intervala",
      layouts: [["apart", "uglavnom razdvojeni"], ["overlap", "mnogo preklapanja"], ["sorted", "razdvojeni, već uređeni"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u posebnom procesu i prolazi kroz više različitih ulaza. Granice su uvek od 0 do 10.000, najviše što zadatak dozvoljava, i toliko mesta ima i tabela početaka. Oslobađanje ulaza se meri, a oslobađanje rezultata ne.",
      verdictTitle: "Izabrano: sortiraj, pa spajaj",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const t = (ns) => (ns < 1e3 ? `${round(ns)} ns` : ns < 1e6 ? `${round(ns / 1e3)} µs` : `${round(ns / 1e6)} ms`), x = (r, f) => round(r[f] / r.sort_merge);
        const few = at("apart", 10), mid = at("apart", 100), a = at("apart", 10000), o = at("overlap", 10000), s = at("sorted", 10000);
        const first = (l) => bench[l].find((r) => r.reach_table < r.sort_merge), wins = [["apart", "razdvojenih"], ["overlap", "onih koji se preklapaju"]].filter(([l]) => first(l)).map(([l, w]) => `od ${num(first(l).n)} ${w}`);
        return `<p>Vreme zavisi samo od broja intervala, i radi za bilo kakve granice. Za 10 intervala traje ${t(few.sort_merge)}, za 100 intervala ${t(mid.sort_merge)}, a za 10.000, najviše što zadatak dozvoljava, ${t(a.sort_merge)}.</p>
        <ul><li><b>Zašto ne tabela početaka:</b> i za nekoliko intervala mora da pročita celu osu, pa je za 10 intervala sporija ${x(few, "reach_table")} puta, a za 100 intervala ${x(mid, "reach_table")} puta. Uz to traži male brojeve koji nisu negativni.</li>
        <li><b>Gde izabrano gubi:</b> ${wins.length ? `kad ih je mnogo na kratkoj osi, tabela je brža: u merenju ${wins.join(" i ")}. Za 10.000 traje ${t(a.reach_table)} prema ${t(a.sort_merge)}, odnosno ${t(o.reach_table)} prema ${t(o.sort_merge)} kad ima mnogo preklapanja. Ako uvek radiš sa hiljadama intervala i malim brojevima, uzmi nju` : "u merenju nigde"}.</li>
        <li><b>Zašto ne pokretna linija:</b> sortira dvostruko više podataka, i za 10.000 je ${x(a, "events")} puta sporija. Vredi kad treba znati i koliko ih se preklapa.</li>
        <li><b>Zašto ne upijanje:</b> raste sa kvadratom: za 10.000 razdvojenih traje ${t(a.absorb)}, dakle ${x(a, "absorb")} puta duže.</li>
        <li><b>Kad je ulaz već uređen</b>, sortiranje to prepozna i samo ga pročita. Za 10.000 intervala tada traje ${t(s.sort_merge)}.</li></ul>`;
      },
      article: [
        ["Sva rešenja rešavaju isti problem: redosled", `
          <p>Samo spajanje je svuda isto, manji početak i veći kraj. Razlika je u tome kako se nađe <b>sa kim</b> treba spojiti:</p>
          <table><thead><tr><th></th><th>kako dolazi do reda</th><th>sa čim poredi</th></tr></thead><tbody>
          <tr><td>Upijanje</td><td>nikako</td><td>sa svim celinama</td></tr>
          <tr><td>Pokretna linija</td><td>sortira krajeve</td><td>ni sa čim, broji otvorene</td></tr>
          <tr><td>Tabela početaka</td><td>početak je mesto u tabeli</td><td>sa poslednjom celinom</td></tr>
          <tr><td>Sortiraj, pa spajaj</td><td>sortira intervale</td><td>sa poslednjom celinom</td></tr></tbody></table>
          <p>Poslednja dva imaju isti završni deo. Razlikuje se samo uređivanje.</p>`],
        ["O(n + h) nije uvek bolje od O(n log n)", `
          <p>Na prvi pogled je tabela pobednik, jer nema logaritma. Ali h ne zavisi od n. Za 10 intervala je n log n oko 30, a h može da bude 10.000. Za 10.000 intervala je obrnuto: n log n je oko 130.000, a n + h oko 20.000.</p>
          <p>Nijedna složenost dakle nije bolja za svaki ulaz. Presudilo je to što sortiranje nema ulaz na kom se loše ponaša: na malim je daleko ispred, na najvećim zaostaje, ali umereno. Tabela na malim ulazima gubi višestruko.</p>`],
        ["Kako čitati grafikon", `
          <p>Linija tabele je na početku skoro vodoravna. To je cena čitanja cele ose, i ona je ista za 10 i za 100 intervala. Tek kad intervala bude uporedivo sa brojem mesta, počinje da raste.</p>
          <p>Kod upijanja uporedi prva dva rasporeda. Kad ima mnogo preklapanja, celina je malo, pa se nov interval poredi sa malo njih. Kad su razdvojeni, celina je onoliko koliko i intervala.</p>
          <p>U trećem rasporedu je ulaz već uređen. Tabela i pokretna linija od toga skoro ništa ne dobijaju, a izabrano rešenje se primetno ubrza.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Opšti slučaj i razgovor za posao:</b> sortiraj, pa spajaj, u <a href="#sortiranje">najjednostavnijem obliku</a>.</li>
          <li><b>Treba i broj istovremenih:</b> pokretna linija.</li>
          <li><b>Spisak je uvek uređen, a dodaje se jedan po jedan:</b> to je sledeći zadatak, <a href="../leetcode_0057_insert_interval/index.html">Insert Interval</a>.</li>
          <li><b>Veoma mnogo intervala na kratkoj osi:</b> tabela početaka.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sortiranje samih intervala</b>, bez parova. Ista ideja i kraći kod, prikazan uz <a href="#sortiranje">izabrano rešenje</a>. U probnom merenju je bio sporiji na nasumičnom ulazu, a malo brži na već uređenom.</li>
          <li><b><code>dedup_by</code>.</b> Posle sortiranja može da spaja susede u samom nizu, jer funkcija sme da menja element koji ostaje. Kratko je, ali se iz imena metode ne vidi šta radi.</li>
          <li><b>Posebno sortirani počeci i krajevi.</b> Celina se završava na i-tom kraju ako je sledeći početak veći od njega. To je pokretna linija bez brojača.</li>
          <li><b>Graf.</b> Intervali su čvorovi, a dodir je veza. Celine su povezani delovi grafa. Ispravno je, ali već sama gradnja veza traži O(n²).</li>
          <li><b>Bojenje svakog mesta na osi.</b> Za dugačke intervale bi se isto mesto bojilo mnogo puta, pa je najgori slučaj O(n · h).</li></ul>`],
      ],
    },
  });
})();
