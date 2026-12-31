// Indices instead of pointers: stablo pretrage na heap-u (LC.memory), a ispod trake po keš linijama (LC.lifeline) ili bajtovi čvora (LC.byteRows).
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const ON = { state: "active" }, FREED = { freed: true }, LINE = 64, MOST = 5, MEM = 335, START = "pub fn run(keys: &[u32]) -> usize {";
  const span = (n) => Array.from({ length: n }, (_, i) => i), sum = (xs) => xs.reduce((a, b) => a + b, 0);

  /** Isto stablo kao u Rustu: { key, left, right, up, side }, gde su veze redni brojevi ili null. */
  const grow = (keys) => {
    const t = [];
    keys.forEach((key, i) => {
      const node = { key, left: null, right: null, up: null, side: "" };
      for (let at = i ? 0 : null; at != null;) { node.up = at; node.side = key < t[at].key ? "left" : "right"; at = t[at][node.side]; }
      if (i) t[node.up][node.side] = i;
      t.push(node);
    });
    return t;
  };
  /** Mesta kroz koja prođe traženje jednog ključa. */
  const path = (t, key) => { const out = [0]; while (t[out.at(-1)].key !== key) { const n = t[out.at(-1)]; out.push(key < n.key ? n.left : n.right); } return out; };
  /** Linije koje zauzima čvor `i`, od 1. Prvi čvor je na početku linije; isti račun ima test `lines_on_the_picture`. */
  const linesOf = (i, step, size) => { const a = Math.floor((i * step) / LINE), b = Math.floor((i * step + size - 1) / LINE); return a === b ? [a + 1] : [a + 1, b + 1]; };
  /** Sve posete redom: { key (traženi), at, last (nađen), lines, fresh (linije koje tek stižu), known (linije posle ove posete) }. */
  const visits = (t, step, size) => {
    const known = new Set();
    return t.flatMap(({ key }) => path(t, key).map((at, k, all) => {
      const lines = linesOf(at, step, size), fresh = lines.filter((l) => !known.has(l));
      lines.forEach((l) => known.add(l));
      return { key, at, last: k === all.length - 1, lines, fresh, known: new Set(known) };
    }));
  };
  const life = (t, step, size) => {
    const all = visits(t, step, size), count = linesOf(t.length - 1, step, size).at(-1);
    return (at) => ({ life: { title: "po linijama od 64 bajta", legend: "kolona je poseta, broj je ključ čvora; čeka: linija tek stiže", cols: all.map((s) => String(t[s.at].key)), at,
      rows: span(count).map((l) => ({ name: `linija ${l + 1}`, parts: all.map((s) => (!s.lines.includes(l + 1) ? null : s.fresh.includes(l + 1) ? "čeka" : "keš")) })) } });
  };
  const lineCount = (n, step, size) => linesOf(n - 1, step, size).at(-1);
  const word = (n) => (n === 1 ? "1 linija" : n < 5 ? `${n} linije` : `${n} linija`), SIDE = { left: "levo", right: "desno" };
  const total = (t) => sum(t.map(({ key }) => path(t, key).length));
  const route = (t, key) => path(t, key).map((i) => code(t[i].key)).join(" → ");

  // ---------- 1. Box ----------
  const boxNodes = (t, n, o = () => ({})) => {
    const has = (i) => i != null && i < n;
    return t.slice(0, n).map((x, i) => ({ id: `n${i}`, title: "čvor: 24 bajta, komad 32", text: `key ${x.key}, left ${has(x.left) ? "adresa" : "None"}, right ${has(x.right) ? "adresa" : "None"}`, ...(has(x.left) || has(x.right) ? { to: [x.left, x.right].filter(has).map((k) => `n${k}`) } : {}), ...o(i) }));
  };
  const DOWN = "at = if key < node.key {", HIT = "if node.key == key {";
  const boxed = {
    id: "adrese", tab: "1. Adrese", name: "Box i adrese", file: "boxed", title: "Veze su veće od podatka", height: MEM + LC.lifeline.height(lineCount(MOST, 32, 24)), number: true,
    lead: "Stablo pretrage u kome je svaki čvor svoj <code>Box</code>. Ključ ima 4 bajta, a dve adrese dece 16. Traženje čeka na svaku keš liniju u kojoj neki čvor stoji.",
    pro: "Čvor može da se izbaci i odmah oslobodi, a dete se poseduje bez ikakvog niza sa strane", con: "Od 32 potrošena bajta po čvoru, ključ zauzima 4",
    article: [
      ["Odakle 24, pa 32", `<p>Dve veze su po 8 bajtova, ključ je 4. Zbir je 20, ali veličina mora da bude deljiva sa poravnanjem adrese, a to je 8. Zato su 4 bajta prazna i čvor ima 24. Raspored polja je na traci u četvrtom tabu.</p><p>Alokator uz svaki blok čuva i svoje podatke, a veličinu zaokružuje. Na ovom računaru su blokovi od 24 bajta, traženi jedan za drugim, na razmaku od 32. Test: <code>a_boxed_node_takes_32_bytes</code>. Drugi alokator može da ima drugačiji razmak.</p>`],
      ["Šta slika pretpostavlja", `<ul><li>Prvi čvor počinje na početku linije. Stvarni početak bira alokator, pa čvor može da pređe i preko granice.</li><li>Linija koja je jednom stigla ostaje u kešu. Za stablo ove veličine je to tako; za veliko nije, i tu nastaje prava razlika.</li><li>Polje <code>at</code> je pogled na vezu, a strelica je nacrtana pravo do čvora.</li></ul>`],
      ["Ovo je najbolji slučaj za Box", `<p>Program na slici između dva čvora ne traži ništa drugo, pa čvorovi stoje jedan do drugog. Kad program uz svaki čvor traži i nešto što ostaje zauzeto, čvorovi se razmaknu, i svaki je u svojoj liniji. U merenju je to poseban red: „Box, rasuto“.</p>`],
      ["Manji ključ ne bi pomogao", `<p>I sa ključem od jednog bajta čvor ima 24. Mesto troše veze, pa njih treba smanjiti.</p>`],
    ],
    frames({ keys }) {
      const t = grow(keys), n = t.length, all = visits(t, 32, 24), strip = life(t, 32, 24), tree = (o) => v("tree", "Some(adresa)", { to: "n0", ...o }), hl = [DOWN, HIT];
      return [
        { stack: [{ name: "run", vars: [v("tree", "None", ON)] }], heap: [], count: [0, 0], ...strip(-1), hl: ["let mut tree = None;"], say: `Ključeva je ${code(n)}. Svaki će postati čvor, a zatim će se svaki potražiti po jednom. Pitanje je koliko keš linija mora da stigne.` },
        ...t.map((x, i) => ({ stack: [{ name: "run", vars: [tree(i ? {} : ON)] }, { name: "insert", vars: [v("key", x.key, ON)] }], heap: boxNodes(t, i + 1, (k) => (k === i ? ON : {})), count: [i + 1, 0], ...strip(-1), hl: ["*link = Some(Box::new(Node { key, left, right }));"],
          say: i === 0 ? `Prvi čvor je koren. Traži se 24 bajta: ključ od 4, dve veze po 8, i 4 prazna. Na heap-u to zauzme komad od 32.` : `${code(x.key)} ide ${SIDE[x.side]} od ${code(t[x.up].key)}. Nov blok, a u roditelja se upisuje njegova adresa${i === 1 ? ", opet 8 bajtova" : ""}.` })),
        ...all.map((s, i) => ({
          stack: [{ name: "run", vars: [tree()] }, { name: "find", vars: [v("key", s.key, i && all[i - 1].key === s.key ? {} : ON), v("steps", all.slice(0, i + 1).filter((x) => x.key === s.key).length), v("at", "adresa", { to: `n${s.at}`, borrow: true, ...ON })] }],
          heap: boxNodes(t, n, (k) => (k === s.at ? ON : linesOf(k, 32, 24).every((l) => s.known.has(l)) ? { state: "found" } : {})), count: [n, 0], ...strip(i), hl: [s.last ? HIT : DOWN],
          say: this.tell(t, s, i),
        })),
        { stack: [], heap: boxNodes(t, n, () => ({ ...FREED, to: null })), count: [n, n], ...strip(all.length), answer: String(all.length), hl: [START], say: `Poseta: ${code(all.length)}. Linija koje su stigle: ${code(lineCount(n, 32, 24))}, jer u jednu staju samo dva ovakva čvora. Oslobađa se blok po blok: ${n}.` },
      ];
    },
    tell(t, s, i) {
      const here = code(t[s.at].key), next = s.last ? "Ključ je nađen." : `Traženi ${code(s.key)} je ${s.key < t[s.at].key ? "manji, pa se ide levo" : "veći, pa se ide desno"}.`;
      if (i === 0) return `Traži se ${code(s.key)}. Koren nije u kešu, pa se čeka da stigne cela linija. U njoj je i čvor napravljen odmah posle njega. ${next}`;
      if (s.fresh.length) return `Čvor ${here} je u liniji ${s.fresh[0]}, a ona još nije stigla. Opet se čeka. ${next}`;
      return `Čvor ${here} je u liniji ${s.lines[0]}, koja je već tu. ${next}`;
    },
    draw: (f) => [...LC.memory(f, MEM), ...LC.lifeline(f.life, MEM)],
  };

  // ---------- 2, 3 i 4: čvorovi u jednom Vec-u ----------
  /** `none` je zapis prazne veze u polju, `shade(s)` boja čvora, a `after(lookup)` ono što stoji ispod crteža. */
  const block = (t, n, size, none, shade, o = {}) => ({ id: "h", title: `čvorovi po ${size} bajt${size === 24 ? "a" : "ova"}: ${n}, ukupno ${n * size}`, cap: 3 * t.length,
    cells: t.slice(0, n).flatMap((x) => [x.key, ...[x.left, x.right].map((k) => (k != null && k < n ? k : none))]), text: `redom key, left, right${none === "–" ? "; – je NONE" : ""}`,
    on: Object.fromEntries(span(3 * n).map((c) => [c, shade(Math.floor(c / 3), c % 3)])), ...o });
  const inVec = ({ size, none, link, down = DOWN, walk, below, height, tell, begin, room, first, end, ...o }) => ({
    ...o, number: true, height: MEM + height,
    frames({ keys }) {
      const t = grow(keys), n = t.length, strip = below(t), all = visits(t, size, size), owner = (len, o) => v("tree", `ptr, len ${len}, cap ${n}`, { to: "h", ...o });
      const known = (k) => all.filter((s) => keys.indexOf(s.key) <= k).at(-1)?.known ?? new Set();
      return [
        { stack: [{ name: "run", vars: [] }], heap: [], count: [0, 0], ...strip("start"), hl: [START], say: begin(n) },
        { stack: [{ name: "run", vars: [owner(0, ON)] }], heap: [block(t, 0, size, none, () => "seen")], count: [1, 0], ...strip("room"), hl: ["let mut tree = Vec::with_capacity(keys.len());"], say: room(n) },
        ...t.map((x, i) => ({ stack: [{ name: "run", vars: [owner(i + 1)] }, { name: "insert", vars: [v("key", x.key, ON), v("new", i, ON)] }], heap: [block(t, i + 1, size, none, (k) => (k === i ? "active" : "seen"))], count: [1, 0], ...strip("insert", i), hl: [i ? link : "tree.push(Node { key, left, right });"],
          say: i === 0 ? first : `${code(x.key)} ide na mesto ${code(i)}. ${SIDE[x.side] === "levo" ? "Levo" : "Desno"} od ${code(t[x.up].key)} nije bilo ničega, pa se tamo upisuje ${code(i)}.` })),
        ...keys.map((key, k) => {
          const p = path(t, key), at = p.at(-1), seen = known(k);
          return { stack: [{ name: "run", vars: [owner(n)] }, { name: "find", vars: [v("tree", `ptr, len ${n}`, { to: "h", borrow: true }), v("key", key, ON), walk(at), v("steps", p.length, ON)] }],
            heap: [block(t, n, size, none, (i) => (p.includes(i) ? "active" : linesOf(i, size, size).every((l) => seen.has(l)) ? "found" : "seen"))], count: [1, 0], ...strip("find", k), hl: [HIT, down], say: tell(t, key, k, p) };
        }),
        { stack: [], heap: [block(t, n, size, none, () => "seen", { ...FREED, title: `čvorova: ${n}` })], count: [1, 1], ...strip("end"), answer: String(total(t)), hl: [START], say: end(t) },
      ];
    },
  });
  /** Traka po linijama kad je kadar celo traženje: istaknuta je njegova poslednja poseta. */
  const byLines = (size) => (t) => { const at = life(t, size, size), ends = t.map((_, k) => sum(t.slice(0, k + 1).map((x) => path(t, x.key).length)) - 1); return (what, k) => at(what === "find" ? ends[k] : what === "end" ? ends.at(-1) + 1 : -1); };
  const lined = (f) => [...LC.memory(f, MEM), ...LC.lifeline(f.life, MEM)];
  const waiting = (t, size, k) => { const all = visits(t, size, size), mine = all.filter((s) => s.key === t[k].key); return [...new Set(mine.flatMap((s) => s.fresh))]; };

  const wide = inVec({
    id: "usize", tab: "2. Mesta usize", name: "Vec i usize", file: "wide_index", title: "Jedan blok, ali isti čvor", size: 24, none: "–", link: "*link = new;", below: byLines(24), height: LC.lifeline.height(lineCount(MOST, 24, 24)), draw: lined,
    lead: "Svi čvorovi su u jednom <code>Vec</code>-u, a veza je mesto u nizu. Traži se jedan blok umesto po jednog za svaki čvor. Ali <code>usize</code> ima 8 bajtova, tačno kao adresa.",
    pro: "Jedno traženje memorije, i nema viška koji alokator dodaje svakom bloku", con: "Čvor je i dalje 24 bajta, jer je i mesto od 8 bajtova",
    article: [
      ["Šta se ovde dobilo", `<p>Samo raspored: čvorovi su sigurno jedan do drugog, ma šta program između tražio, i nema razmaka od 32. Čvor se nije smanjio ni za bajt. Zato se u merenju ovaj oblik koristi da se jedan uticaj odvoji od drugog.</p>`],
      ["Zamka: Option&lt;usize&gt;", `<p>Prazna veza je ovde poseban broj, <code>NONE</code>. Sa <code>Option&lt;usize&gt;</code> bi čvor imao <b>40</b> bajtova. U <code>usize</code> svaki zapis nešto znači, pa <code>None</code> mora da dobije svoje mesto, i ono se zaokruži na 8. Kod adrese toga nema, jer adresa nikad nije nula. Test: <code>node_sizes</code>.</p>`],
      ["Kako get prepozna kraj", `<p><code>NONE</code> je najveći mogući broj, veći od svake dužine niza. <code>tree.get(at)</code> zato vraća <code>None</code> i za praznu vezu i za mesto van niza. Jedna provera radi oba posla.</p>`],
      ["Čvor preko dve linije", `<p>64 nije deljivo sa 24, pa treći čvor počinje u prvoj liniji a završava u drugoj. Ko ga čita, može da čeka obe.</p>`],
    ],
    walk: (at) => v("at", at, ON),
    begin: (n) => `Isto stablo od ${code(n)} čvorova. Umesto adrese, veza će biti mesto čvora u nizu.`,
    room: (n) => `Jedan zahtev, za sve čvorove odjednom: 24 · ${n} = ${code(24 * n)}. Sa ${code("Box")}-om je zahteva bilo ${n}.`,
    first: `Koren je na mestu ${code(0)}. Dece još nema, pa su obe veze ${code("NONE")}. Svaka zauzima 8 bajtova, kao i adresa.`,
    tell(t, key, k, p) {
      const w = waiting(t, 24, k), way = `Put: ${route(t, key)}.`;
      if (k === 0) return `${way} Stiže prva linija, a u njoj i drugi čvor${t.length > 2 ? ", i veći deo trećeg" : ""}.`;
      if (w.length) return `${way} Usput se čeka linija ${w.join(" i ")}.${p.includes(2) && k === 2 ? ` Čvor na mestu ${code(2)} zauzima bajtove 48–71, pa leži <b>preko dve linije</b>.` : ""}`;
      return `${way} Posećeno čvorova: ${p.length}. Sve potrebne linije su već u kešu.`;
    },
    end: (t) => `Poseta: ${code(total(t))}, linija: ${code(lineCount(t.length, 24, 24))}. Oslobađa se jedan blok. ${t.length === 5 ? `Sa ${code("Box")}-om su za isto stablo stigle 3 linije.` : `Sa ${code("Box")}-om je linija bilo ${code(lineCount(t.length, 32, 24))}.`}`,
  });

  const small = inVec({
    id: "u32", tab: "3. Mesta u32", name: "Vec i u32", file: "small_index", title: "Upola manji čvor, celo stablo u jednoj liniji", size: 12, none: "–", link: "*link = new;", below: byLines(12), height: LC.lifeline.height(1), draw: lined,
    lead: "Mesto u nizu ne mora da ima 8 bajtova. Sa <code>u32</code> su ključ i obe veze po 4, praznine nema, i čvor je 12 bajtova.",
    pro: "U jednu keš liniju staje pet celih čvorova umesto dva", con: "Najviše oko četiri milijarde čvorova, i pretvaranje u usize pri svakom čitanju niza",
    article: [
      ["Zašto se izgubila i praznina", `<p>Poravnanje čvora je najveće poravnanje među poljima. Sa adresom ili <code>usize</code> je 8, a ovde su sva polja od 4 bajta. Zbir je 12, i to je deljivo sa 4. Zato je dobitak veći od same uštede na vezama: 24 prema 12.</p>`],
      ["Granica od četiri milijarde", `<p><code>tree.len() as u32</code> bi preveliko mesto tiho odsekao, i veza bi vodila u pogrešan čvor. Zato <code>insert</code> prvo proveri dužinu i radije stane uz poruku. Isto radi i <code>u32::try_from</code>. Test: <code>too_many_for_u32</code>. Toliko čvorova bi zauzelo oko 48 GiB.</p><p>Za mala stabla može i <code>u16</code>, do 65 535 čvorova. To ovde nije mereno.</p>`],
      ["Pogrešan broj je i dalje broj", `<p>Prevodilac ne zna iz kog je stabla mesto. Mesto iz jednog stabla može da se upotrebi u drugom, i program tada čita pogrešan, ali postojeći čvor. Pomaže poseban tip za mesto: <a href="../../rust_patterns/arena_indices/index.html">Arena indices</a>. Kad se čvorovi i brišu, mesto može da dobije neko drugi; za to služi broj generacije: <a href="../../data_structures/slab_generations/index.html">Slab with generations</a>.</p>`],
      ["Ceo niz sme da se preseli", `<p>Kad <code>Vec</code> poraste, čvorovi se prepišu na drugo mesto, a veze ostanu tačne. Mesto se računa od početka niza, gde god on bio. Adrese u čvorovima bi posle toga vodile u oslobođenu memoriju.</p>`],
    ],
    walk: (at) => v("at", at, ON),
    begin: () => `Isti niz, ista mesta. Menja se samo tip veze: ${code("u32")} umesto ${code("usize")}.`,
    room: (n) => `Opet jedan zahtev, ali od 12 · ${n} = ${code(12 * n)} umesto ${code(24 * n)} bajtova.`,
    first: `Koren je na mestu ${code(0)}. Tri broja po 4 bajta, bez praznine.`,
    tell(t, key, k, p) {
      if (k === 0) return `Put: ${route(t, key)}. Čeka se jedna linija, i sa korenom stiže <b>celo stablo</b>.`;
      if (k === 1) return `Put: ${route(t, key)}. Oba čvora su u istoj liniji, pa se ne čeka.`;
      return p.length > 2 ? `Put: ${route(t, key)}. Poseta: ${p.length}, a nijedno čekanje.` : `Put: ${route(t, key)}. Ista linija.`;
    },
    end: (t) => `Poseta: ${code(total(t))}, linija: ${code(1)}. ${t.length > 2 ? `Sa ${code("Box")}-om je linija bilo ${code(lineCount(t.length, 32, 24))}, a sa ${code("usize")} ${code(lineCount(t.length, 24, 24))}.` : "Ovako malo stablo staje u jednu liniju u svakom obliku; probaj pet čvorova."} Broj koraka je u svakom obliku isti.`,
  });

  // Traka bajtova: mesta polja proverava test `offsets_on_the_picture`.
  const field = (t, size, state) => ({ t, size, state });
  const layouts = (state = {}) => [{ name: "veze Box", fields: [field("left", 8), field("right", 8), field("key", 4), { pad: 4 }] }, { name: "veze Option<u32>", fields: [field("left", 8, state.bad), field("right", 8, state.bad), field("key", 4)] },
    { name: "veze NonZeroU32", fields: [field("key", 4, state.key), field("left", 4, state.left), field("right", 4, state.right)] }];
  const nonzero = inVec({
    id: "nonzero", tab: "4. NonZeroU32", name: "Vec i NonZeroU32", file: "nonzero", title: "Prazna veza koju prevodilac poznaje", size: 12, none: 0, link: "*link = link.or(NonZeroU32::new(new));", down: "next = link.map(|i| &tree[i.get() as usize]);", height: LC.byteRows.height([{ bytes: layouts() }]),
    lead: "Kod <code>NONE</code> prevodilac ne zna da je taj broj poseban, pa provera može da se zaboravi. <code>Option</code> bi je tražio, ali oko običnog <code>u32</code> dodaje 4 bajta. Oko <code>NonZeroU32</code> ne dodaje ništa.",
    pro: "Isti čvor od 12 bajtova, a zaboravljena provera se ne prevodi", con: "Mesto 0 ne može da se zapiše kao veza; ovde to ne smeta, jer je tamo koren",
    article: [
      ["Odakle mesto za None", `<p>Kod <code>u32</code> svaki od četiri milijarde zapisa znači neki broj. Zato <code>Option&lt;u32&gt;</code> ima 8 bajtova. <code>NonZeroU32</code> nikad nije nula, pa prevodilac nulu uzme za <code>None</code>. Isto se dešava i sa adresom u <code>Option&lt;Box&lt;Node&gt;&gt;</code>. Opšte pravilo je na stranici <a href="../enum_size/index.html">Enum size</a>.</p>`],
      ["Zašto ovde nije potrebno plus jedan", `<p>Obično se uz <code>NonZeroU32</code> čuva mesto uvećano za jedan. U stablu je koren na mestu 0 i ničije je dete, pa nijedna veza nikad ne vodi na nulu. U grafu, gde veza sme da vodi na bilo koji čvor, to ne važi. Tada se mesto 0 ostavi prazno ili se dodaje jedan.</p>`],
      ["Šta prevodilac sada traži", `<p>Iz veze ne može da se dobije broj bez <code>match</code>, <code>map</code> ili <code>if let</code>. Kod <code>NONE</code> bi zaboravljena provera u <code>tree[at as usize]</code> pala tek pri pokretanju, i to samo na ulazu koji do nje dođe.</p>`],
      ["Kad je NONE jednostavniji", `<p>Kad je stablo unutrašnjost jednog modula i čita ga nekoliko funkcija, <code>NONE</code> je kraći i jasan. <code>Option</code> vredi kad veza izlazi u javne potpise.</p>`],
    ],
    walk: (at) => v("next", `Some(čvor ${at})`, { to: "h", borrow: true, ...ON }),
    below: (t) => (what, k) => ({ bytes: what === "start" ? layouts().slice(0, 1) : what === "room" ? layouts({ bad: "compare" }).slice(0, 2) : what === "insert" ? layouts(k ? { [t[k].side]: "active" } : { key: "active", left: "active", right: "active" }) : what === "find" ? layouts({ key: "found", ...Object.fromEntries(path(t, t[k].key).slice(1).map((i) => [t[i].side, "found"])) }) : layouts() }),
    begin: () => `Ispod je čvor sa ${code("Box")} vezama: 24 bajta. Prazna veza tu ništa ne košta, jer adresa nikad nije nula. Kako to postići sa brojem od 4 bajta?`,
    room: (n) => `${code("Option<u32>")} je prva ideja, i ona je skuplja nego što izgleda: 8 bajtova po vezi, a čvor 20. Zato se ovde za ${n} traži samo 12 · ${n} = ${code(12 * n)} bajtova, sa ${code("NonZeroU32")}.`,
    first: `Koren je na mestu 0. Obe veze su ${code("None")}, a u memoriji je to <b>nula</b>. Čvor ima 12 bajtova, bez ijednog dodatnog.`,
    tell(t, key, k, p) {
      if (k === 0) return `Put: ${route(t, key)}. Pročitan je samo ključ, i odmah je nađen.`;
      const s = t[p[1]].side, ways = p.slice(1).map((i) => t[i].side);
      if (k === 1) return `Put: ${route(t, key)}. Veza ${code(s)} u korenu je ${code(`Some(${p[1]})`)}. Tek kroz ${code("map")} se dolazi do broja, pa prazna veza ne može da se pročita kao mesto.`;
      return `Put: ${route(t, key)}. Čitane veze: ${ways.map(code).join(", pa ")}.`;
    },
    end: (t) => `Poseta: ${code(total(t))}, kao i u ostala tri programa. Blok ima ${code(12 * t.length)} bajtova, isto kao sa ${code("NONE")}.`,
    draw: (f) => [...LC.memory(f, MEM), ...LC.byteRows(f.bytes, MEM)],
  });

  LC.start({
    title: "Indices instead of pointers", group: "Layout", home: "memory/index.html", strict: true,
    summary: "Stablo čije su veze adrese, mesta usize i mesta u32: koliko čvor zauzima, koliko čvorova staje u keš liniju, i izmereno šta donosi manji čvor a šta jedan blok.",
    main: { param: "keys", number: true, arg: ({ keys }) => ({ name: "values", kind: "slice", length: keys.length, lit: `[${keys.join(", ")}]`, shown: `[${keys.join(", ")}]`, value: `[${keys.join(", ")}]` }) },
    input: {
      fields: [{ id: "keys", label: "ključevi, redom dodavanja", size: 18 }],
      presets: [{ label: "Pet čvorova", values: { keys: "50, 20, 80, 10, 30" } }, { label: "Rastući: stablo je lanac", values: { keys: "10, 20, 30, 40" } }, { label: "Dva čvora", values: { keys: "7, 3" } }],
      parse({ keys }) {
        const a = keys.split(",").map((t) => t.trim()).filter(Boolean);
        if (a.length < 2 || a.length > MOST || !a.every((t) => /^\d{1,2}$/.test(t))) throw new Error("Od 2 do 5 brojeva, od 0 do 99, odvojenih zarezom.");
        const out = a.map(Number);
        if (new Set(out).size < out.length) throw new Error("Svaki ključ sme da se pojavi samo jednom.");
        return { keys: out };
      },
      random(rnd) {
        const out = new Set(), n = 2 + Math.floor(rnd() * 4);
        while (out.size < n) out.add(Math.floor(rnd() * 100));
        return { keys: [...out] };
      },
      // Čvor j je na putu do k ako je dodat ranije, a između njih po veličini nema nijednog dodatog pre j.
      valid: ({ keys }, answer) => answer === String(sum(keys.map((k, i) => 1 + keys.slice(0, i).filter((j, at) => !keys.slice(0, at).some((x) => x > Math.min(j, k) && x < Math.max(j, k))).length))),
    },
    scenes: [boxed, wide, small, nonzero],
    compare: {
      tab: "Pravila", nLabel: "broj čvorova", layouts: [["stablo", "traženje jednog ključa"]], race: [256, 16384, 524288],
      benchNote: "Meri se jedno traženje nasumičnog ključa koji postoji. Stablo je isto u svim oblicima: isti ključevi, dodati istim izmešanim redom. Medijana 15 krugova od po najmanje 20 ms, <code>cargo run --release</code>, svaki oblik u novom procesu. U trci su čvorovi tipa <code>Box</code> jedan do drugog, što je za njih najbolji slučaj; rasuti su u tabeli ispod. Procesor: L1 32 KiB, L2 256 KiB, L3 12 MiB. Nanosekunde važe za ovaj računar; bitni su odnosi.",
      verdictTitle: "u32 kad čvorova ima mnogo, a obilaze se često",
      verdict(bench, num) {
        const T = bench.stablo, big = T.at(-1), low = T[0], r = (x) => num(Math.round(x * 10) / 10), r2 = (x) => num(Math.round(x * 100) / 100), x = (a, b) => `${r2(a / b)} ×`;
        const mem = (bytes) => (bytes < 1 << 20 ? `${r(bytes / 1024)} KiB` : `${r(bytes / (1 << 20))} MiB`), near = (a, b) => Math.abs(a / b - 1) < 0.1;
        const wins = T.filter((t) => t.small_index < 0.9 * t.boxed), even = T.filter((t) => t.small_index >= 0.9 * t.boxed), list = (rows) => rows.map((t) => num(t.n)).join(", ");
        const pair = T.map((t) => t.nonzero / t.small_index), lo = Math.min(...pair), hi = Math.max(...pair);
        const effect = (a, b, less, more) => (near(a, b) ? `gotovo ništa (${x(a, b)})` : a > b ? `${x(a, b)} ${less}` : `${x(b, a)} ${more}`);
        return `<p>Nanosekunde za <b>jedno traženje</b>. U zagradi je koliko čvorovi ukupno zauzimaju:</p>
          <table><thead><tr><th>čvorova</th><th>Box, jedan do drugog</th><th>Vec, usize</th><th>Vec, u32</th><th>Vec, NonZeroU32</th></tr></thead><tbody>${T.map((t) => `<tr><td>${num(t.n)}</td><td>${r(t.boxed)} (${mem(32 * t.n)})</td><td>${r(t.wide_index)} (${mem(24 * t.n)})</td><td>${r(t.small_index)} (${mem(12 * t.n)})</td><td>${r(t.nonzero)} (${mem(12 * t.n)})</td></tr>`).join("")}</tbody></table>
          <p><b>Dva uticaja, odvojeno.</b> Manji čvor i jedan blok obično stižu zajedno, pa se ne vidi šta je šta donelo. Zato su merena sva četiri spoja. „Rasuto“ znači da su čvorovi na razmaku od 80 bajtova, pa dva cela čvora nikad nisu u istoj liniji:</p>
          <table><thead><tr><th>čvorova</th><th>24 bajta, rasuto (Box)</th><th>12 bajtova, rasuto</th><th>24 bajta, u bloku</th><th>12 bajtova, u bloku</th></tr></thead><tbody>${T.map((t) => `<tr><td>${num(t.n)}</td><td>${r(t.scattered)}</td><td>${r(t.small_spread)}</td><td>${r(t.wide_index)}</td><td>${r(t.small_index)}</td></tr>`).join("")}</tbody></table>
          <p>Za ${num(big.n)} čvorova:</p>
          <ul><li><b>Samo jedan blok</b>, čvor ostaje 24 bajta: ${effect(big.scattered, big.wide_index, "brže", "sporije")}.</li>
          <li><b>Samo manji čvor</b>, a i dalje rasut: ${effect(big.scattered, big.small_spread, "brže", "sporije")}.</li>
          <li><b>Manji čvor, kad je već u bloku:</b> ${effect(big.wide_index, big.small_index, "brže", "sporije")}. Tek tada više čvorova staje u istu liniju.</li>
          <li><b>Oba zajedno:</b> ${effect(big.scattered, big.small_index, "brže", "sporije")}.</li>
          <li><b>Prema Box čvorovima koji stoje jedan do drugog:</b> ${effect(big.boxed, big.small_index, "brže", "sporije")}. Koliko se dobija zavisi, dakle, i od toga koliko je heap razbacan.</li></ul>
          ${even.length ? `<p><b>Gde u32 ne donosi brzinu.</b> Za čvorova: ${list(even)}, prema Box-u jedan do drugog, nije brži bar 10 %. ${low.boxed < low.small_index ? `Za ${num(low.n)} je Box čak brži: ${r(low.boxed)} prema ${r(low.small_index)} ns. Tako malo stablo celo staje u L1, pa linije ne odlučuju, a od mesta u nizu tek treba izračunati adresu.` : `Za ${num(low.n)} je ${r(low.small_index)} prema ${r(low.boxed)} ns.`}${wins.length ? ` Bar 10 % brži je za: ${list(wins)}.` : ""}</p>` : `<p>U ovom merenju je u32 bar 10 % brži od Box-a za svaku merenu veličinu.</p>`}
          <p><b>NONE ili NonZeroU32:</b> čvor je iste veličine. Vreme sa NonZeroU32 je od ${r2(lo)} do ${r2(hi)} vremena sa NONE, zavisno od veličine stabla. ${hi < 0.97 ? "Razlika je mala, ali je u ovom merenju za svaku veličinu na strani NonZeroU32. Zašto, nije ispitano." : "Između njih biraj po čitljivosti."}</p>`;
      },
      article: [
        ["Kako odlučiti", `<ol><li><b>Ima li čvorova bar nekoliko hiljada, i da li se kroz njih stalno prolazi?</b> Ako ne, uzmi oblik koji je najlakše napisati.</li><li><b>Da li čvorovi nestaju svi zajedno?</b> Tada je <code>Vec</code> i jednostavniji: jedno oslobađanje, bez rekurzije.</li><li><b>Koliko čvor nosi drugih podataka?</b> Uz naziv i datum od 100 bajtova, ušteda od 8 bajtova po čvoru ne znači mnogo.</li><li><b>Izmeri na svom stablu.</b> Odnos zavisi od veličine keša i od reda kojim su čvorovi dodati.</li></ol>`],
        ["Veličine na jednom mestu", `<table><thead><tr><th>veza</th><th>bajtova po vezi</th><th>čvor sa ključem u32</th></tr></thead><tbody><tr><td><code>Option&lt;Box&lt;Node&gt;&gt;</code></td><td>8</td><td>24, uz alokator 32</td></tr><tr><td><code>usize</code> i <code>NONE</code></td><td>8</td><td>24</td></tr><tr><td><code>Option&lt;usize&gt;</code></td><td>16</td><td>40</td></tr><tr><td><code>Option&lt;u32&gt;</code></td><td>8</td><td>20</td></tr><tr><td><code>u32</code> i <code>NONE</code></td><td>4</td><td>12</td></tr><tr><td><code>Option&lt;NonZeroU32&gt;</code></td><td>4</td><td>12</td></tr></tbody></table><p>Sve veličine proverava test <code>node_sizes</code>, na računaru od 64 bita. Na računaru od 32 bita adresa ima 4 bajta, pa ove uštede nema.</p>`],
        ["Gde mesta u nizu gube", `<ul><li><b>Brisanje jednog čvora.</b> <code>Box</code> se oslobodi odmah. U nizu ostane rupa, i neko mora da pamti slobodna mesta.</li><li><b>Rast.</b> Kad <code>Vec</code> popuni kapacitet, prepisuju se svi čvorovi. Na slici se to ne vidi, jer se mesto traži unapred.</li><li><b>Potpisi.</b> Svaka funkcija traži i niz i mesto, a sam broj ne kaže iz kog je niza.</li><li><b>Delovi stabla.</b> <code>Box</code> grana može da se odvoji i preda drugom vlasniku. Iz niza čvorovi moraju da se prepišu.</li></ul>`],
        ["Isti niz, bolji red", `<p>Čvorovi su ovde redom kojim su dodati, pa roditelj i dete često nisu blizu. Kad se gotovo stablo prepiše tako da susedi po putu budu i susedi u nizu, linija nosi više korisnog. To ovde nije mereno. Krajnji oblik je stablo bez ijedne veze, gde se mesto deteta računa: <a href="../binary_heap_layout/index.html">BinaryHeap in memory</a>. Drugi put je više ključeva u jednom čvoru: <a href="../btree_map_layout/index.html">BTreeMap in memory</a>.</p>`],
        ["Šta merenje ne pokriva", `<p>Merena je samo pretraga. Pravljenje, brisanje i oslobađanje stabla nisu. Velikim blokovima ovaj sistem ume da da strane od 2 MiB umesto 4 KiB, i tada je prevođenje adresa jeftinije. Zato je merenje jednom ponovljeno bez velikih strana, za 131 072 i 524 288 čvorova: svi oblici su bili sporiji, a <code>u32</code> u bloku i dalje brži od <code>usize</code> u bloku.</p>`],
        ["Zašto i rasut čvor ima koristi od manje veličine", `<p>I kad nijedna dva čvora ne dele liniju, čvor od 24 bajta češće leži preko granice dve linije nego čvor od 12. Tada se za jedan čvor čekaju dve. Uz to su rasuti čvorovi od 12 bajtova u merenju razmaknuti unutar jednog velikog niza, a oni od 24 su zasebni blokovi, pa ovaj par nije čist kao druga dva.</p>`],
        ["Povezane stranice", `<ul><li><a href="../cache_lines/index.html"><b>Cache lines</b></a>: zašto uvek stiže 64 bajta.</li><li><a href="../cache_levels/index.html"><b>Cache levels</b></a>: šta košta čekanje, prema tome dokle podaci staju.</li><li><a href="../box_list/index.html"><b>Box and linked nodes</b></a>: ko koga drži kad su veze <code>Box</code>.</li><li><a href="../linked_list_layout/index.html"><b>LinkedList in memory</b></a>: ista cena skoka, kod liste.</li><li><a href="../struct_layout/index.html"><b>Struct layout and padding</b></a>: odakle prazna 4 bajta.</li><li><a href="../../rust_patterns/arena_indices/index.html"><b>Arena indices</b></a>: mesta u nizu zbog vlasništva i veza u oba smera, a ne zbog veličine.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/num/struct.NonZero.html" target="_blank" rel="noopener">NonZero</a>, <a href="https://doc.rust-lang.org/std/option/index.html#representation" target="_blank" rel="noopener">Option: Representation</a> i <a href="https://doc.rust-lang.org/reference/type-layout.html#the-rust-representation" target="_blank" rel="noopener">The Rust representation</a> u Rust Reference.</p>`],
      ],
    },
  });
})();
