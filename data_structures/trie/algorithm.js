// Trie: uređen niz reči, stablo slova i zbijeno stablo. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const P208 = `<a href="../../problems/leetcode_0208_implement_trie/index.html">zadatak 208</a>`, STRINGS = `<a href="../../memory/vec_of_strings/index.html">Vec&lt;String&gt;</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const mid = (key, y, t, o = {}) => label(key, 380, y, t, { anchor: "middle", ...o });
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const wordsText = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`, nodesText = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const q = (s) => `„${s}“`;

  // ---------- zajedničko ----------
  const sorted = (words) => [...words].sort();
  const matching = (words, prefix) => sorted(words).filter((w) => w.startsWith(prefix));
  const answerOf = ({ words, prefix }) => { const m = matching(words, prefix); return m.length ? `${m.join(" ")} (${m.length})` : "nema nijedne (0)"; };
  /** Red reči na vrhu: upisane su prigušene, a trenutna istaknuta. */
  const wordsRow = (words, now) => { const w = 752 / 8; return words.map((x, i) => mark.cell(`in${i}`, 380 - (words.length * w) / 2 + i * w, 8, w - 8, 28, x, { size: 14, state: i < now ? "seen" : i === now ? "active" : "idle" })); };

  // ---------- Zadatak ----------
  const GX = 60, GY = 92, CW = 44, RH = 34;
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Skup reči: koje počinju zadatim slovima?", height: 406,
    lead: "Skup treba da kaže da li je reč u njemu, koliko reči počinje zadatim slovima, i koje su prve po abecedi. To je ono što se dešava dok neko kuca u polje za pretragu.",
    article: [
      ["Šta treba da ume", `
        <p>Četiri naredbe: ${code("insert")} dodaje reč, ${code("contains")} pita za celu reč, ${code("count")} broji reči sa zadatim početkom, a ${code("first")} vraća prvih nekoliko, po abecedi. Početak se zove i <b>prefiks</b>.</p>
        <p>${concept("hashset", "HashSet")} odgovara samo na pitanje o celoj reči. Heš reči ${q("puter")} i heš početka ${q("pu")} nemaju nikakve veze, pa bi za početak morale da se pregledaju sve reči.</p>`],
      ["Ključno zapažanje", `
        <p>Kad se reči poređaju po abecedi, sve sa istim početkom stoje <b>jedna do druge</b>. Zašto baš uvek: ako je neka reč između dve reči koje počinju sa ${q("pu")}, ona je veća ili jednaka prvoj i manja ili jednaka drugoj. Prvo slovo joj tada ne može biti ni manje ni veće od „p“, a drugo ni manje ni veće od „u“. Dakle i ona počinje sa ${q("pu")}.</p>
        <p>Svako novo slovo početka zato samo suzi isti komad spiska. To je dovoljno za prvu izvedbu.</p>`],
      ["Drugo zapažanje", `
        <p>Susedne reči dele početke, i ista slova se u spisku pišu iznova. U poslednjem kadru su ta ponovljena slova prigušena. Kad se svaki početak zapiše samo jednom, dobije se stablo: od korena se ide slovo po slovo, a reči sa zajedničkim početkom idu istim putem dok se ne raziđu. To stablo se zove <b>trie</b>.</p>
        <p>Pitanje koliko ovo štedi ima neočekivan odgovor. Slova se zaista uštede, ali svako slovo tada ima svoj čvor, a čvor je mnogo veći od slova. Brojke su u poređenju.</p>`],
    ],
    frames(input) {
      const { words, prefix } = input, rows = sorted(words), out = [];
      out.push({ rows: words, n: 0, say: `${wordsText(words.length)}, redom kojim su upisane. Da bi se našle one koje počinju sa ${q(prefix)}, ovako mora da se pogleda svaka.`, note: "redom upisa" });
      out.push({ rows, n: 0, sorted: true, say: "Iste reči po abecedi. Sada sve sa istim početkom stoje jedna do druge, ma koji početak bio.", note: "po abecedi" });
      for (let n = 1; n <= prefix.length; n++) {
        const p = prefix.slice(0, n), m = rows.filter((w) => w.startsWith(p)), was = rows.filter((w) => w.startsWith(p.slice(0, -1)));
        out.push({ rows, n, sorted: true, say: !m.length ? `Sa ${q(p)} ne počinje nijedna reč, pa dalja slova ne mogu ništa da promene.` : m.length === was.length ? `Početak ${q(p)}: ostaje ${m.length === 1 ? "ista reč" : `istih ${wordsText(m.length)}`}.` : `Početak ${q(p)}: od ${was.length} ${plural(was.length, "reči", "reči", "reči")} ${plural(m.length, "ostaje", "ostaju", "ostaje")} ${m.length}. To je neprekinut komad spiska, unutar prethodnog.`, note: `početak ${q(p)}: ${m.length}` });
        if (!m.length) break;
      }
      const letters = rows.reduce((s, w) => s + w.length, 0), nodes = new Set(rows.flatMap((w) => [...w].map((_, i) => w.slice(0, i + 1)))).size;
      out.push({ rows, n: prefix.length, sorted: true, shared: true, answer: answerOf(input), note: `slova: ${letters} · različitih početaka: ${nodes}`, say: `Prigušena slova ponavljaju početak prethodne reči. Upisano je ${letters} slova, a različitih početaka je ${nodes}${nodes < letters ? ", pa bi toliko čvorova imalo stablo u kome se svaki početak piše jednom" : ": ove reči ne dele ništa, pa stablo ovde ne bi uštedelo nijedno slovo"}. Odgovor: ${answerOf(input)}.` });
      return out;
    },
    draw(f, { prefix }) {
      const m = [mid("note", 30, f.note), label("ask", GX, 70, `traži se početak: ${prefix}`)], p = prefix.slice(0, f.n);
      f.rows.forEach((w, r) => {
        const fits = f.n > 0 && w.startsWith(p), before = f.rows[r - 1] ?? "";
        m.push(label(`no${w}`, 30, GY + r * RH + 20, `${r + 1}.`));
        [...w].forEach((c, i) => {
          const repeated = f.shared && before.startsWith(w.slice(0, i + 1));
          m.push(mark.cell(`${w}_${i}`, GX + i * CW, GY + r * RH, CW - 4, RH - 6, c, { size: 16, state: repeated ? "dim" : fits && i < f.n ? "found" : fits ? "active" : "idle" }));
        });
        if (fits) m.push(label(`y${w}`, GX + 7 * CW + 24, GY + r * RH + 20, "počinje tako"));
      });
      return m;
    },
  };

  // ---------- 1. Uređen niz ----------
  const A = { find: "self.words.binary_search_by(|w| w.as_str().cmp(word))", ins: "self.words.insert(at, word.to_string());", from: ".partition_point(|w| w.as_str() < prefix)", len: "rest.partition_point(|w| w.starts_with(prefix))", cut: "&rest[..len]", count: "self.range(prefix).len()", first: "range[..limit.min(range.len())].to_vec()" };
  const AW = 93, ax = (i) => 8 + i * AW;
  const array = {
    id: "uredjen_niz", tab: "Uređen niz", name: "Uređen niz", file: "sorted", title: "Uređen niz reči i binarna pretraga početka", height: 230,
    time: "upit O(L · log n), dodavanje O(n)", space: "O(slova)",
    lead: "Bez ikakvog stabla: reči po abecedi u jednom nizu, a komad sa zadatim početkom nađu dve binarne pretrage.",
    pro: "Malo memorije, broj pogodaka je razlika dva indeksa, i nema šta da se pokvari.", con: "Dodavanje pomera sve iza sebe, pa punjenje reč po reč postaje kvadratno.",
    article: [
      ["Ideja", `<p>Iz zadatka se zna da je odgovor neprekinut komad uređenog spiska. Njegov početak je prva reč koja nije manja od traženog teksta, a kraj je prva posle toga koja više ne počinje njime. Obe granice nalazi ${concept("binarna-pretraga", "binarna pretraga")}, u Rustu ${code("partition_point")}.</p>`],
      ["Zašto je tačno", `<p>${code("partition_point")} traži da uslov prvo važi, pa od nekog mesta više ne važi. Za prvu granicu je to očigledno, jer je niz uređen. Za drugu važi zato što reči sa istim početkom stoje zajedno: od prve granice prvo idu sve koje počinju tako, a posle njih nijedna.</p>`],
      ["Složenost sa brojevima", `<p>Za 100.000 reči binarna pretraga uradi oko 17 poređenja, ma koliko reč bila dugačka. Svako poređenje gleda najviše L slova, pa je upit O(L · log n). Dodavanje nalazi mesto isto tako brzo, ali pomera u proseku 50.000 reči. Pomeraju se samo njihova zaglavlja na heap-u, po 24 bajta, a to je ipak više od megabajta po jednoj novoj reči.</p>`],
      ["Ako su sve reči poznate unapred", `<p>Tada dodavanje reč po reč nije potrebno: napuni se ${code("Vec")}, jednom se pozove ${code("sort")}, i izbace se ponovljene reči sa ${code("dedup")}. To je O(n log n), i glavna mana ove izvedbe nestaje. Tako radi ${code("PrefixIndex")} iz kartice ${code("pretraga-po-prefiksu")}.</p>`],
      ["Zamke", `<ul><li><b>Gornja granica dopisanim slovom.</b> Traženje do ${code("prefix + \"z\"")} propušta reč ${q("puzzle")} za početak ${q("pu")}, jer je veća od ${q("puz")}. Uslov ${code("starts_with")} nema taj problem.</li>
        <li><b>Abeceda.</b> Poređenje teksta u Rustu ide po bajtovima, pa „č“ dolazi posle „z“. Komad sa istim početkom i dalje je neprekinut, samo redosled nije onaj iz rečnika.</li></ul>`],
      ["Detalji u Rustu", `<p>Svaka reč je ${code("String")}, pa su slova na heap-u na posebnom mestu, a u nizu je zaglavlje sa adresom, dužinom i kapacitetom; slika je na stranici ${STRINGS}. Svako poređenje u pretrazi zato skače na novo mesto u memoriji, i to je razlog što veliki niz usporava više nego što kaže logaritam.</p>`],
    ],
    frames(input) {
      const { words, prefix } = input, out = [], row = [];
      let moved = 0;
      const push = (op, say, hl, look, note, o = {}) => out.push({ op, row: [...row], moved, say, hl, look, note, ...o });
      words.forEach((w, i) => {
        const at = row.filter((x) => x < w).length, behind = row.length - at;
        row.splice(at, 0, w); moved += behind;
        push(i, `${q(w)} po abecedi dolazi na mesto ${at}. ${behind ? `${behind === 1 ? "Jedna reč iza nje se pomera" : `Iza nje ${plural(behind, "se pomera", "se pomeraju", "se pomera")} ${wordsText(behind)}`} za mesto udesno.` : "Iza nje nema nikog, pa se ništa ne pomera."}`, [A.find, A.ins], { ...Object.fromEntries(row.slice(at + 1).map((x) => [x, "compare"])), [w]: "active" }, `dodaje se ${w}`);
      });
      const n = row.length, from = row.filter((x) => x < prefix).length, hits = row.filter((x) => x.startsWith(prefix));
      push(n, `Traži se početak ${q(prefix)}. Prva binarna pretraga nalazi prvu reč koja nije manja od njega: ${from < n ? `mesto ${from}, reč ${q(row[from])}` : "takve nema, pa je granica iza kraja niza"}.`, [A.from], Object.fromEntries(row.slice(0, from).map((x) => [x, "seen"])), `prva granica: ${from}`, { lo: from });
      push(n, `Druga pretraga gleda samo desni deo, i traži prvu reč koja više ne počinje sa ${q(prefix)}. To je mesto ${from + hits.length}.`, [A.len, A.cut], { ...Object.fromEntries(row.map((x) => [x, "seen"])), ...Object.fromEntries(hits.map((x) => [x, "compare"])) }, `granice: od ${from} do ${from + hits.length}`, { lo: from, hi: from + hits.length });
      push(n, `Broj pogodaka je razlika granica: ${from + hits.length} − ${from} = ${hits.length}. ${hits.length ? "Reči su već po abecedi, jer su tako i u nizu." : "Kad su granice iste, nijedna reč ne počinje tako."}`, [A.count, A.first], { ...Object.fromEntries(row.map((x) => [x, "dim"])), ...Object.fromEntries(hits.map((x) => [x, "found"])) }, `pogodaka: ${hits.length}`, { lo: from, hi: from + hits.length, answer: answerOf(input) });
      return out;
    },
    draw(f, { words }) {
      const m = [...wordsRow(words, f.op), mid("note", 64, f.note)];
      f.row.forEach((w, i) => m.push(mark.cell(`w${w}`, ax(i) + 2, 92, AW - 6, 40, w, { size: 15, state: f.look[w] ?? "idle", sub: `[${i}]` })));
      if (f.lo != null) m.push(mark.cell("lo", Math.min(ax(f.lo) - 2, 752), 84, 4, 76, "", { state: "found", over: true }));
      if (f.hi != null && f.hi !== f.lo) m.push(mark.cell("hi", Math.min(ax(f.hi) - 2, 752), 84, 4, 76, "", { state: "found", over: true }));
      m.push(mid("sum", 206, `reči: ${f.row.length} · pomeranja pri dodavanju: ${f.moved}`));
      return m;
    },
  };

  // ---------- crtež stabla: kolona je mesto slova u reči, a red je prva reč ispod čvora ----------
  const TX = 56, TW = 98, TY = 84, TR = 36;
  const rowOf = (all, path) => sorted(all).findIndex((w) => w.startsWith(path));
  /** `nodes` su { path, from, count, ends }: čvor pokriva slova od `from` do kraja puta. */
  function treeMarks(nodes, all, look) {
    const m = [], at = (n) => ({ x: n.path ? TX + n.from * TW : 6, w: n.path ? (n.path.length - n.from) * TW - 34 : 30, y: TY + rowOf(all, n.path) * TR });
    const byPath = new Map(nodes.map((n) => [n.path, n]));
    for (const n of nodes) {
      const b = at(n);
      if (n.path) {
        const p = at(byPath.get(n.path.slice(0, n.from)));
        m.push(mark.link(`l${n.path}`, p.x + p.w + 1, p.y + 14, b.x - 2, b.y + 14, { state: look[n.path] ? "active" : "idle" }));
      }
      m.push(mark.cell(`n${n.path}`, b.x, b.y, b.w, 28, n.path ? `${n.path.slice(n.from)}·${n.count}${n.ends ? "*" : ""}` : String(n.count), { size: 14, state: look[n.path] ?? "idle" }));
    }
    return m;
  }
  const TREE_H = TY + 8 * TR + 34;
  const legend = mid("legend", TREE_H - 10, "slovo·broj reči ispod · zvezdica: tu se završava reč", { size: 13 });

  // ---------- 2. 26 grana ----------
  const L = { reach: "0 => return None,", next: "next => node = &self.nodes[next as usize],", fresh: "self.nodes.push(Node::default());", grow: "self.nodes[at].children[slot] = self.nodes.len() as u32;", count: "self.nodes[at].count += 1;", ends: "self.nodes[at].ends = true;", ask: ".map_or(0, |node| node.count as usize)", walk: "in node.children.iter().enumerate()", found: "out.words.push(path.clone());" };
  const letters = {
    id: "dvadeset_sest", tab: "26 grana", name: "26 grana", file: "letters", title: "Jedan čvor za svako slovo, sa 26 grana", height: TREE_H,
    time: "upit i dodavanje O(L)", space: "O(26 · slova)",
    lead: "Svaki početak ima svoj čvor, a čvor ima po jedno mesto za svako slovo od a do z. Sledeće slovo je jedno čitanje iz niza.",
    pro: "Za kratke reči najbrži odgovor na pitanje da li reč postoji i koliko ih tako počinje. Broj reči u skupu ne ulazi u račun.", con: "Čvor ima 112 bajtova, i skoro svi su prazni. Radi samo sa slovima a–z.",
    article: [
      ["Ideja", `<p>Čvor odgovara jednom početku, a koren praznom. Iz čvora za ${q("pu")} grana „t“ vodi u čvor za ${q("put")}. Sama slova se nigde ne čuvaju: slovo je redni broj grane. Pitanje o početku od L slova je L skokova, bilo da je u skupu sto reči ili sto hiljada.</p>`],
      ["Zašto je tačno", `<p>Od korena do svakog čvora vodi tačno jedan put, i slova na njemu su početak koji taj čvor predstavlja. Dodavanje prolazi baš tim putem i pravi samo čvorove kojih nema. Zato dve reči sa istim početkom sigurno prolaze kroz isti čvor, a reč koje nema ili naiđe na praznu granu ili stigne u čvor bez oznake kraja.</p>`],
      ["Oznaka kraja", `<p>Kad su upisane samo reči ${q("put")} i ${q("puter")}, čvor za ${q("pute")} postoji, ali to nije reč. Razliku pravi polje ${code("ends")}. Bez njega bi ${code("contains")} za svaki početak rekao da je reč.</p>`],
      ["Brojač u čvoru", `<p>Svako dodavanje poveća ${code("count")} u svim čvorovima kroz koje prođe, pa pitanje koliko reči počinje tako ne mora da obilazi ništa ispod. Uslov je da se ista reč ne broji dvaput. Zato ${code("insert")} prvo proveri da li je reč već tu, pa tek onda menja brojeve.</p>`],
      ["Složenost sa brojevima", `<p>Početak od tri slova su tri čitanja, uvek. Memorija je druga strana: čvor je 26 · 4 bajta za grane, četiri za brojač i jedan za oznaku, zaokruženo na 112. Reč koja doda šest novih čvorova zauzme 672 bajta, a njenih šest slova bi u običnom tekstu stalo u šest.</p>`],
      ["Spisak prvih deset", `<p>Reči nigde ne stoje cele, pa se sastavljaju obilaskom podstabla. Grane se gledaju od „a“ do „z“, i u svakom čvoru se prođe svih 26 mesta, i prazna. Zato je ovde spisak najsporiji od svih odgovora, iako se do početka stigne najbrže.</p>`],
      ["Detalji u Rustu", `<p>Čvorovi su u jednom ${code("Vec")}, a grana je njegov indeks tipa ${code("u32")}; nula znači da grane nema, jer na koren niko ne pokazuje. Oblik sa ${code("Option<Box<Node>>")} je poznatiji, ali su mu grane dvaput veće i svaki čvor je posebna alokacija na heap-u. Uporedo su izmereni u rešenju ${P208}.</p>`],
    ],
    frames(input) {
      const { words, prefix } = input, out = [], nodes = new Map([["", { path: "", from: 0, count: 0, ends: false }]]);
      const push = (op, say, hl, look, note, o = {}) => out.push({ op, nodes: [...nodes.values()].map((n) => ({ ...n })), say, hl, look, note, ...o });
      words.forEach((w, i) => {
        const look = {}; let fresh = 0;
        nodes.get("").count++;
        for (let k = 1; k <= w.length; k++) {
          const path = w.slice(0, k);
          if (!nodes.has(path)) { nodes.set(path, { path, from: k - 1, count: 0, ends: false }); fresh++; look[path] = "active"; } else look[path] = "compare";
          nodes.get(path).count++;
        }
        nodes.get(w).ends = true;
        const old = w.length - fresh;
        push(i, `${q(w)}: ${old ? `${old === 1 ? "prvo slovo ide" : old < 5 ? `prva ${old} slova idu` : `prvih ${old} slova ide`} postojećim putem (${q(w.slice(0, old))})` : "nijedno slovo nema put"}, ${fresh ? `a za ${old ? "ostatak" : "svako slovo"} ${plural(fresh, "nastaje", "nastaju", "nastaje")} ${nodesText(fresh)}` : "pa nema novih čvorova, samo poslednji dobija oznaku kraja"}. Brojači na celom putu su veći za jedan.`, fresh ? [L.grow, L.fresh, L.count, L.ends] : [L.count, L.ends], look, `dodaje se ${w} · novih čvorova: ${fresh}`);
      });
      const n = words.length, look = {};
      let path = "", ok = true;
      for (const c of prefix) {
        if (!nodes.has(path + c)) { ok = false; push(n, `Iz čvora ${path ? q(path) : "korena"} nema grane „${c}“. Nijedna reč ne počinje sa ${q(path + c)}, i to se zna bez ijednog poređenja reči.`, [L.reach], { ...look }, `${q(path + c)}: grane nema`); break; }
        path += c; look[path] = "compare";
        push(n, `Grana „${c}“ postoji, pa se prelazi u čvor za ${q(path)}. Ispod njega ${plural(nodes.get(path).count, "je", "su", "je")} ${wordsText(nodes.get(path).count)}.`, [L.next], { ...look, [path]: "active" }, `stiglo se do ${q(path)}`);
      }
      const hits = ok ? matching(words, prefix) : [], shown = { ...look };
      if (ok) for (const x of nodes.values()) if (x.path.startsWith(prefix)) shown[x.path] = x.ends ? "found" : "seen";
      push(n, ok ? `Broj ${hits.length} piše u samom čvoru, i za njega više ništa ne treba. Spisak traži obilazak svega ispod, od „a“ ka „z“: ${hits.join(", ")}.` : "Odgovor je nula, posle najviše onoliko koraka koliko početak ima slova.", ok ? [L.ask, L.walk, L.found] : [L.ask], shown, `pogodaka: ${hits.length} · čvorova u stablu: ${nodes.size}`, { answer: answerOf(input) });
      return out;
    },
    draw: (f, { words }) => [...wordsRow(words, f.op), mid("note", 62, f.note), ...treeMarks(f.nodes, words, f.look), legend],
  };

  // ---------- 3. Zbijeni trie ----------
  const R = { slot: "children.binary_search_by_key(&byte, |child| child.0)", mid: "if let Some(left) = label.strip_prefix(rest)", rest: "rest = rest.strip_prefix(label)?;", text: "self.text.extend_from_slice(rest);", add: "self.add_child(at, slot, leaf);", split: "self.split(at, slot, same as u32)", lower: "lower.from += same;", upper: "children: vec![(first, child)],", ends: "self.nodes[at as usize].ends = true;", count: "self.nodes[at as usize].count as usize", none: "self.slot(at, byte).ok()?", concat: "[prefix.as_bytes(), left].concat()" };
  const common = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
  /** Čvorovi zbijenog stabla za skup reči: koren, sve reči, i svaki početak posle koga se dve reči razilaze. */
  function radixNodes(words) {
    const paths = new Set(["", ...words]), s = sorted(words);
    for (let i = 1; i < s.length; i++) paths.add(s[i].slice(0, common(s[i - 1], s[i])));
    return [...paths].sort().map((path) => {
      let from = 0;
      for (let k = 1; k < path.length; k++) if (paths.has(path.slice(0, k))) from = k;
      return { path, from, count: words.filter((w) => w.startsWith(path)).length, ends: words.includes(path) };
    });
  }
  const radix = {
    id: "zbijeni", tab: "Zbijeni trie", name: "Zbijeni trie", file: "radix", title: "Zbijeni (radix) trie: na grani stoji ceo deo reči", height: TREE_H, best: true,
    time: "upit i dodavanje O(L)", space: "O(slova)",
    lead: "Lanac čvorova bez grananja je samo putovanje bez odluke. Zato se sabije u jednu granu, a čvor ostaje tamo gde se reči razilaze ili završavaju.",
    pro: "Najviše dva čvora po reči, ma koliko reči bile dugačke, i radi sa svakim tekstom.", con: "Najviše koda, i deca se traže po prvom slovu umesto da im se odmah zna mesto.",
    article: [
      ["Ideja", `<p>U stablu slova većina čvorova ima samo jedno dete. Kroz njih nema šta da se bira, a svaki zauzima 112 bajtova. Ovde se takav lanac pretvori u jednu granu sa više slova. Čvor postoji samo iz dva razloga: tu se neka reč završava, ili se iz njega ide na bar dve strane.</p>`],
      ["Zašto čvorova ima malo", `<p>Svaki čvor bez dece je kraj neke reči. Čvor u kome se ništa ne završava ima bar dva deteta, a takvih je u svakom stablu manje nego listova. Zato je ukupno čvorova <b>najviše dva po reči</b>, plus koren. Test to proverava posle 20.000 slučajnih koraka. Dužina reči u tom računu ne učestvuje.</p>`],
      ["Presecanje grane", `<p>Nova reč može da se odvoji usred grane. Tada se grana preseče na mestu razlaza: gornji deo dobija nov čvor, a donji ostaje sa svom svojom decom. Na kraju gornjeg se zatim doda ostatak nove reči. Ako nova reč na tom mestu završava, nema ostatka, i nov čvor samo dobije oznaku kraja.</p>`],
      ["Početak koji se završi usred grane", `<p>Upit ne mora da stane baš u čvoru. Za reč ${q("most")} bez sličnih, početak ${q("mo")} se završi na sredini grane. Sve reči ispod tog mesta i dalje počinju traženim tekstom, pa je odgovor čvor na kraju grane. Razlika je važna samo za ${code("contains")}: tu mora da se stigne tačno do kraja, inače bi i ${q("mo")} bilo proglašeno za reč.</p>`],
      ["Složenost", `<p>Svako slovo upita se poredi najviše jednom. U svakom čvoru se uz to binarnom pretragom nađe dete po prvom bajtu. Dece je najviše 256, pa je to najviše osam-devet poređenja, dakle i dalje O(L). Skokova po memoriji ima onoliko koliko ima grananja na putu, a ne koliko ima slova.</p>`],
      ["Tekst koji nije a–z", `<p>Slova se porede kao bajtovi, pa prolaze i „č“, i razmak, i cifra. Zanimljiv slučaj su „č“ i „ć“: u zapisu ${code("UTF-8")} imaju isti prvi bajt, pa se grana može preseći usred slova. Zato čvor drži bajtove, a ne ${code("str")}, i tek cela reč se vraća u tekst. Test ima baš te dve grane.</p>`],
      ["Detalji u Rustu", `<p>Grana ne drži svoj ${code("String")}, nego dva broja, ${code("from")} i ${code("to")}, u zajedničkom nizu bajtova ${code("text")}. Presecanje zato ne kopira nijedno slovo. Uz svako dete stoji i prvi bajt njegove grane, pa pretraga dece ne mora da skače u čvorove koje neće posetiti.</p>`],
    ],
    frames(input) {
      const { words, prefix } = input, out = [];
      let nodes = radixNodes([]);
      const push = (op, say, hl, look, note, o = {}) => out.push({ op, nodes, say, hl, look, note, ...o });
      words.forEach((w, i) => {
        const before = new Set(nodes.map((n) => n.path)), had = words.slice(0, i);
        nodes = radixNodes(words.slice(0, i + 1));
        const fresh = nodes.filter((n) => !before.has(n.path)).map((n) => n.path), look = {};
        for (const n of nodes) if (n.path && w.startsWith(n.path)) look[n.path] = fresh.includes(n.path) ? "active" : "compare";
        const shared = Math.max(0, ...had.map((x) => common(x, w))), cut = fresh.find((p) => had.some((x) => x.startsWith(p)));
        const lower = cut && nodes.find((n) => n.path !== w && n.from === cut.length && before.has(n.path) && n.path.startsWith(cut));
        if (lower) look[lower.path] = "found";
        const say = cut === w ? `${q(w)} se završava usred postojeće grane. Grana se preseca: gornji deo je cela nova reč, a ${q(lower.path.slice(lower.from))} ostaje ispod njega.`
          : cut ? `${q(w)} se sa postojećom granom slaže do ${q(cut)}. Grana se tu preseca: ${q(lower.path.slice(lower.from))} odlazi ispod novog čvora, a pored njega dolazi ${q(w.slice(cut.length))}.`
            : !fresh.length ? `Čvor za ${q(w)} već postoji, jer se tu druge reči razilaze. Dobija samo oznaku kraja.`
              : `${q(w)}: ${shared ? `posle ${q(w.slice(0, shared))} nema grane na „${w[shared]}“, pa je ceo ostatak ${q(w.slice(shared))} jedna nova grana` : `ništa ne počinje slovom „${w[0]}“, pa je cela reč jedna grana i jedan čvor`}.`;
        push(i, say, cut ? (cut === w ? [R.split, R.lower, R.upper, R.ends] : [R.split, R.lower, R.upper, R.text, R.add]) : fresh.length ? [R.slot, R.text, R.add] : [R.ends], look, `dodaje se ${w} · novih čvorova: ${fresh.length}`);
      });
      const n = words.length, look = {};
      let at = nodes.find((x) => !x.path), ok = true;
      while (at.path.length < prefix.length) {
        const next = nodes.find((x) => x.path && x.from === at.path.length && x.path.startsWith(at.path) && x.path[x.from] === prefix[x.from]);
        if (!next) { ok = false; push(n, `${at.path ? `Iz čvora ${q(at.path)}` : "Iz korena"} nijedna grana ne počinje slovom „${prefix[at.path.length]}“. Takvih reči nema.`, [R.none], { ...look }, "grane nema"); break; }
        const part = next.path.slice(next.from), rest = prefix.slice(next.from);
        if (part.startsWith(rest)) {
          look[next.path] = "active"; at = next;
          push(n, part === rest ? `Grana ${q(part)} se poklapa sa ostatkom, i početak se završio tačno u čvoru ${q(next.path)}.` : `Početak se završio usred grane ${q(part)}: preostalo je još ${q(part.slice(rest.length))}. Sve ispod tog mesta počinje sa ${q(prefix)}, pa važi čvor na kraju grane.`, [R.slot, R.mid], { ...look }, `stiglo se do ${q(next.path)}`);
          break;
        }
        if (!rest.startsWith(part)) { ok = false; push(n, `Grana ${q(part)} počinje istim slovom, ali se sa ostatkom ${q(rest)} ne slaže do kraja. Takvih reči nema.`, [R.slot, R.rest], { ...look, [next.path]: "compare" }, "grana se ne poklapa"); break; }
        look[next.path] = "compare"; at = next;
        push(n, `Cela grana ${q(part)} je potrošena, u jednom skoku. Od početka je ostalo ${q(prefix.slice(next.path.length))}.`, [R.slot, R.rest], { ...look, [next.path]: "active" }, `stiglo se do ${q(next.path)}`);
      }
      const hits = ok ? matching(words, prefix) : [], shown = { ...look };
      if (ok) for (const x of nodes) if (x.path.startsWith(at.path)) shown[x.path] = x.ends ? "found" : "seen";
      const flat = new Set(words.flatMap((w) => [...w].map((_, i) => w.slice(0, i + 1)))).size + 1;
      push(n, `${ok ? `U čvoru piše ${hits.length}, a spisak daje obilazak ispod njega: ${hits.join(", ")}.` : "Odgovor je nula."} Celo stablo ima ${nodesText(nodes.length)}, a sa po jednim čvorom za svako slovo bi ih bilo ${flat}.`, ok ? [R.count, R.concat] : [R.none], shown, `pogodaka: ${hits.length} · čvorova u stablu: ${nodes.length}`, { answer: answerOf(input) });
      return out;
    },
    draw: (f, { words }) => [...wordsRow(words, f.op), mid("note", 62, f.note), ...treeMarks(f.nodes, words, f.look), legend],
  };

  // ---------- poređenje ----------
  const LAYOUTS = [["ima", "reč postoji"], ["nema", "reč ne postoji"], ["dugacke", "dugačke reči sa zajedničkim početkom"], ["broj", "koliko reči počinje sa tri slova"], ["prvih", "prvih deset sa tim početkom"], ["punjenje", "dodavanje, po reči"]];
  const FILES = [["sorted", "uređen niz"], ["letters", "26 grana"], ["radix", "zbijeni trie"], ["std", "BTreeSet"]];
  const compare = {
    nLabel: "broj reči u skupu", layouts: LAYOUTS,
    benchNote: `Svaki broj je vreme za <b>1.000 operacija</b>, medijana 15 krugova od po najmanje 8 ms, svaki u novom procesu, <code>cargo run --release</code>. Reči su izmišljene, od 4 do 10 slova, sa čestim i retkim slogovima. Dugačke počinju jednim od 20 istih početaka od po 40 slova. Svaki upit je druga reč. Reči se dodaju izmešanim redom, jedna po jedna. Nanosekunde važe za ovaj računar; bitni su odnosi.`,
    verdictTitle: "Izabrano: zbijeni trie",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), us = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`);
      const at = (k, n) => bench[k].find((b) => b.n === n), big = bench.ima.at(-1).n, small = 1000;
      const table = (n) => `<table><thead><tr><th>${num(n)} reči</th>${FILES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${LAYOUTS.map(([k, t]) => `<tr><td>${t}</td>${FILES.map(([f]) => `<td>${us(at(k, n)[f])}</td>`).join("")}</tr>`).join("")}<tr><td>bajtova po reči</td>${FILES.map(([f]) => `<td>${r(at("memorija", n)[f])}</td>`).join("")}</tr><tr><td>bajtova po dugačkoj reči</td>${FILES.map(([f]) => `<td>${r(at("memorija_dugacke", n)[f])}</td>`).join("")}</tr></tbody></table>`;
      const where = (test) => { const rows = LAYOUTS.map(([k, t]) => [t, bench[k].filter(test)]).filter(([, bs]) => bs.length); return rows.length ? rows : null; };
      const losses = (file) => { const rows = where((b) => b[file] < b.radix * 0.9); return rows ? rows.map(([t, bs]) => `${t} (reči: ${bs.map((b) => num(b.n)).join("; ")}; najviše ${r(Math.max(...bs.map((b) => b.radix / b[file])))} puta)`).join("; ") : "ni u jednom merenju za više od 10 %"; };
      const wins = (file) => { const rows = where((b) => b.radix < b[file] * 0.9); return rows ? rows.map(([t, bs]) => `${t} (najviše ${r(Math.max(...bs.map((b) => b[file] / b.radix)))} puta)`).join("; ") : "ni u jednom merenju za više od 10 %"; };
      const mem = at("memorija", big);
      return `${table(small)}${table(big)}
        <p>Oba stabla odgovaraju za O(L), bez obzira na broj reči, dok uređen niz pri dodavanju plaća O(n). Između stabala odlučuje celina: zbijeno je brže u jednim merenjima, a sporije u drugim, ali na ${num(big)} reči zauzima ${r(mem.radix)} bajtova po reči, a stablo sa 26 grana ${r(mem.letters)}. To je ${r(mem.letters / mem.radix)} puta manje, i uz to prima svaki tekst, a ne samo a–z.</p>
        <ul><li><b>Gde gubi od 26 grana:</b> ${losses("letters")}. Ako su to jedina pitanja, reči kratke, a memorije ima, stablo sa 26 grana je bolji izbor.</li>
        <li><b>Gde dobija od 26 grana:</b> ${wins("letters")}.</li>
        <li><b>Gde gubi od uređenog niza:</b> ${losses("sorted")}. Po reči niz drži ${r(mem.sorted)} bajtova.</li>
        <li><b>Gde gubi od ${code("BTreeSet")}:</b> ${losses("std")}. Po reči drži ${r(mem.std)} bajtova.</li>
        <li><b>Gde dobija od ${code("BTreeSet")}:</b> ${wins("std")}. Brojanje pogodaka tamo prolazi kroz sve pogotke, jer stablo iz biblioteke ne pamti koliko ih je ispod.</li>
        <li><b>U stvarnom programu</b> prvo probaj ${code("BTreeSet")} ili uređen niz: za dopunjavanje pri kucanju su dovoljno brzi, troše manje memorije i već su napisani. Trie se isplati kad se stalno broje pogoci sa kratkim početkom, ili kad se traži najduži poznat početak zadatog teksta.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>uređen niz</th><th>26 grana</th><th>zbijeni trie</th></tr></thead><tbody>
        <tr><td>sve reči su poznate unapred</td><td>jedno uređivanje, i nema mane</td><td colspan="2">dodaje se isto kao i inače</td></tr>
        <tr><td>velika slova, „č“, razmaci</td><td>radi</td><td>čvor mora da raste, ili mapa umesto niza</td><td>radi</td></tr>
        <tr><td>uz reč ide vrednost</td><td>niz parova</td><td colspan="2">vrednost umesto oznake kraja</td></tr>
        <tr><td>brisanje reči</td><td>pomeranje, O(n)</td><td>brojači manji za jedan, i oznaka se skida</td><td>isto, uz spajanje čvora koji ostane sa jednim detetom</td></tr>
        <tr><td>najduži poznat početak teksta</td><td>nezgodno</td><td colspan="2">jedan silazak, pamti se poslednji kraj reči</td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>Koraci u stablu ne zavise od broja reči, a vreme ipak raste. Razlog je memorija: kad čvorovi više ne staju u keš procesora, svaki skok čeka glavnu memoriju. Stablo sa 26 grana uz to ima jedan skok po slovu, pa ga dugačke reči najviše pogađaju.</p>
        <p>Uređen niz i ${code("BTreeSet")} porede cele reči. Dok se reči razlikuju već u prvih nekoliko slova, to je jeftino. Kad sve imaju dugačak zajednički početak, svako poređenje ga iznova pređe.</p>`],
      ["Veza sa zadatkom 208", `
        <p>${P208.replace("zadatak", "Zadatak")} na LeetCode-u traži samo ${code("insert")}, ${code("search")} i ${code("startsWith")}, dakle pitanja na koja se odgovara sa da ili ne. Tamo su uz uređen skup i stablo sa 26 grana obrađeni i mapa dece i skup svih početaka. Ovde su dodati broj pogodaka, spisak po abecedi i zbijeno stablo, jer se u programima najčešće traži baš spisak.</p>`],
      ["Kartica za druge projekte", `
        <p>Kartica ${code("pretraga-po-prefiksu")} za dopunjavanje pri kucanju preporučuje ${code("BTreeMap")} ili uređen niz, a trie samo za najduži poznat početak. Merenje ovde treba čitati uz nju: pored brzine se gleda i koliko koda i memorije nešto košta.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Mapa dece umesto niza od 26 mesta.</b> Ista ideja kao druga scena, sa manje praznih mesta i sporijim korakom. Obrađena je u zadatku 208.</li>
        <li><b>Trie sa tri grane (ternary search tree).</b> Deca su u malom binarnom stablu po slovu. Štedi prazna mesta, a korak po slovu je duži. Nije meren ovde.</li>
        <li><b>Adaptivno stablo (ART).</b> Zbijeni trie u kome čvor menja oblik prema broju dece: 4, 16, 48 ili 256 mesta. Koriste ga baze u memoriji: <a href="../adaptive_radix_tree/index.html"><b>Adaptive radix tree</b></a>.</li>
        <li><b>Spojeni i završeci reči (DAWG, FST).</b> Deli i krajeve, pa je rečnik još manji, ali se teško menja posle pravljenja. U Rustu je to paket ${code("fst")}, koji ovde nije meren.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const ROUTES = ["38", "381", "38164", "3816499"], DIALED = "381641234";
  function longest() {
    const f = [{ n: 0, best: "", say: "Pozivni brojevi su u stablu, po jedan čvor za cifru. Stiže broj telefona, i treba naći najduži pozivni broj kojim počinje." }];
    let best = "";
    for (let n = 1; n <= DIALED.length; n++) {
      const p = DIALED.slice(0, n), alive = ROUTES.some((x) => x.startsWith(p)), hit = ROUTES.includes(p);
      if (hit) best = p;
      if (!alive) { f.push({ n, best, dead: true, say: `Posle ${q(p.slice(0, -1))} nema grane na ${p.at(-1)}. Silazak staje, a odgovor je poslednji zapamćeni kraj: ${best}.` }); break; }
      f.push({ n, best, say: hit ? `${q(p)} je ceo pozivni broj. Pamti se, ali se ide dalje, jer možda postoji i duži.` : `${q(p)} je samo početak nekog pozivnog broja, pa se ne pamti.` });
    }
    return f;
  }
  const CUT = [
    { text: "putnik", nodes: [["1", 0, 6, "koren"]], say: "Prva reč je cela jedna grana. Slova su u zajedničkom nizu, a čvor pamti samo odakle i dokle: od 0 do 6." },
    { text: "putnik", nodes: [["1", 3, 6, "2"], ["2", 0, 3, "koren"]], hot: ["1", "2"], say: "Dolazi „puter“, koji se slaže do „put“. Gornji deo dobija nov čvor 2 sa slovima od 0 do 3, a čvor 1 sada počinje od 3. Promenjeni su samo brojevi." },
    { text: "putniker", nodes: [["1", 3, 6, "2"], ["2", 0, 3, "koren"], ["3", 6, 8, "2"]], hot: ["3"], say: "Ostatak „er“ se dopisuje na kraj zajedničkog niza, i pokazuje ga čvor 3. Reč „puter“ nigde ne stoji cela: čita se kao „put“ pa „er“." },
    { text: "putnikern", nodes: [["1", 3, 6, "2"], ["2", 2, 3, "4"], ["3", 6, 8, "2"], ["4", 0, 2, "koren"], ["5", 8, 9, "4"]], hot: ["2", "4", "5"], say: "Dolazi „pun“, koji se slaže samo do „pu“. Čvor 2 se preseca na isti način: 4 uzima „pu“, njemu ostaje „t“, a „n“ je nov čvor 5. Decu čvora 2 niko nije dirao." },
  ];
  const deep = {
    title: "Šta se krije iza grane",
    figures: {
      "Najduži poznat početak": {
        label: "pozivni broj za zadati broj telefona", height: 210, frames: longest,
        draw(f) {
          const m = [label("a", 30, 24, "poznati pozivni brojevi")];
          ROUTES.forEach((x, i) => m.push(mark.cell(`r${x}`, 30 + i * 120, 36, 108, 32, x, { size: 16, state: x === f.best ? "found" : f.n && x.startsWith(DIALED.slice(0, f.n)) ? "compare" : "idle" })));
          m.push(label("b", 30, 106, "broj koji je stigao"));
          [...DIALED].forEach((c, i) => m.push(mark.cell(`d${i}`, 30 + i * 60, 118, 52, 36, c, { size: 17, state: i < f.best.length ? "found" : i < f.n ? (f.dead && i === f.n - 1 ? "ghost" : "compare") : "idle" })));
          m.push(label("c", 30, 192, `zapamćeno: ${f.best || "još ništa"}`));
          return m;
        },
      },
      "Kako se grana preseca": {
        label: "brojevi umesto kopiranja slova", height: 250, frames: () => CUT,
        draw(f) {
          const hot = f.nodes.filter(([id]) => f.hot?.includes(id)), m = [label("t", 30, 24, "text: slova svih grana")];
          [...f.text].forEach((c, i) => m.push(mark.cell(`c${i}`, 30 + i * 62, 36, 56, 34, c, { size: 17, sub: String(i), state: hot.some(([, a, b]) => i >= a && i < b) ? "active" : "idle" })));
          m.push(label("n", 30, 126, "nodes: od, do, i šta to znači"));
          f.nodes.forEach(([id, a, b, up], i) => {
            m.push(mark.cell(`n${id}`, 30 + i * 142, 138, 132, 34, `${a}..${b} ${f.text.slice(a, b)}`, { size: 15, sub: `čvor ${id}`, state: f.hot?.includes(id) ? "active" : "idle" }));
            m.push(label(`u${id}`, 96 + i * 142, 218, up === "koren" ? "ispod korena" : `ispod čvora ${up}`, { anchor: "middle", size: 13 }));
          });
          return m;
        },
      },
      "Zašto je čvor sa 26 grana skup": {
        label: "28 polja po četiri bajta", height: 220,
        frames: () => [
          { used: { 15: "1", 12: "10" }, name: "koren", total: "2 od 26", say: "Koren za reči put, putnik, puter, pun i most. Dve grane su zauzete, „m“ i „p“, a 24 mesta stoje prazna." },
          { used: { 20: "2" }, name: "čvor za „p“", total: "1 od 26", say: "Posle „p“ dolazi samo „u“. Čvor zbog jednog broja zauzima istih 112 bajtova." },
          { used: { 4: "7", 13: "4" }, name: "čvor za „put“", total: "2 od 26", say: "Posle „put“ ide „e“ ili „n“. Ovde i stoji oznaka kraja, jer je „put“ reč." },
          { used: {}, name: "čvor za „most“", total: "0 od 26", say: "Na kraju reči nema nijedne grane, a čvor je isti. U celom stablu je 14 čvorova, dakle 364 mesta za grane, a zauzeto je 13." },
        ],
        draw(f) {
          const m = [label("t", 30, 26, f.name), label("s", 730, 26, `zauzeto: ${f.total}`, { anchor: "end" })];
          for (let i = 0; i < 26; i++) m.push(mark.cell(`g${i}`, 30 + (i % 13) * 54, 40 + Math.floor(i / 13) * 62, 48, 32, f.used[i] ?? "", { size: 15, sub: String.fromCharCode(97 + i), state: f.used[i] ? "active" : "dim" }));
          m.push(mark.cell("count", 30, 170, 150, 32, "count: 4 B", { size: 14 }), mark.cell("ends", 192, 170, 150, 32, "ends: 1 B", { size: 14 }), mark.cell("pad", 354, 170, 200, 32, "popuna: 3 B", { size: 14, state: "dim" }));
          return m;
        },
      },
    },
    article: [
      ["Problem", `<p>Skup reči treba da odgovori i na pitanje o delu reči. Heš tabela to ne može, jer heš namerno briše svaku sličnost među ključevima. Uređene strukture mogu, ali porede cele reči i pri svakom poređenju kreću od prvog slova. Trie je treći put: ključ se ne poredi, nego se <b>po njemu hoda</b>.</p>`],
      ["Najduži poznat početak", `<p>Ovo je pitanje za koje je trie najprirodniji izbor, a uređen niz nezgodan. Koji od poznatih pozivnih brojeva je najduži početak ovog telefona? Koje pravilo važi za ovu putanju? Jedan silazak kroz stablo prođe redom sve početke, i dovoljno je pamtiti poslednji koji je i sam ključ.</p>
        <p>Ruteri tako biraju kuda ide paket: poznate su im mreže zadate prvim bitovima adrese, i važi najduža koja se poklapa. Tamo je „slovo“ jedan bit ili nekoliko njih. Opšti oblik u Rustu je ${code("PrefixTrie::longest_prefix_of")} u ${code("crates/methods")}.</p>`],
      ["Kako se grana preseca", `<p>Presecanje zvuči skupo, a u ovoj izvedbi su to dva nova broja i jedan nov čvor. Slova ostaju gde su bila, jer je deo grane opet neprekinut deo istog niza. Deca donjeg čvora se ne pomeraju: ona pokazuju na mesta u nizu čvorova, a ta mesta se ne menjaju.</p>
        <p>Cena je što u zajedničkom nizu ostaju i slova koja se više puta ponavljaju u različitim granama. Njih ukupno nije nikad više od zbira dužina svih reči.</p>`],
      ["Zašto je čvor sa 26 grana skup", `<p>Svaki čvor osim korena ima tačno jednu granu koja vodi u njega. U stablu od n čvorova je zato zauzeto tačno n − 1 grana, a mesta je 26 · n. Popunjeno je uvek manje od četiri odsto, ma kakve reči bile. Nema rečnika za koji bi ova tabela bila puna.</p>
        <p>Tu leži i razlog zašto je brza: prazna mesta su cena za to da se dete nađe bez ijednog poređenja.</p>`],
      ["Analogija", `<p>Telefonski meni: pritisni 1 za prodaju, pa 2 za reklamacije. Svaki pritisak sužava izbor, i niko ne čita ceo spisak odeljenja. Zbijeni trie je meni iz kog su izbačeni koraci sa samo jednom ponuđenom opcijom. Granica poređenja: u meniju je korisnik uvek na kraju neke grane, a ovde upit sme da stane bilo gde.</p>`],
      ["Kad se primenjuje", `<ul><li><b>Najduži poznat početak:</b> rute, pozivni brojevi, pravila po folderima.</li>
        <li><b>Brojanje po početku, često i nad mnogo reči.</b> Broj piše u čvoru.</li>
        <li><b>Igre i provera reči slovo po slovo.</b> Pretraga po tabli može da odustane čim početak ne postoji.</li>
        <li><b>Ne</b> samo za pitanje da li je reč u skupu: za to je ${concept("hashset", "HashSet")} jednostavniji.</li>
        <li><b>Ne</b> za pogodak u sredini reči. Za to služi sufiksno stablo, njegov štedljiviji oblik <a href="../suffix_array/index.html#udvostrucavanje">suffix array</a>, ili indeks po delovima reči.</li></ul>`],
      ["Veze sa drugim strukturama", `<ul><li><a href="../../algorithms/aho_corasick/index.html"><b>Aho-Corasick</b></a>: stablo reči sa vezama za neuspeh, pa se sve reči traže u dugačkom tekstu jednim prolazom.</li><li><a href="../suffix_array/index.html"><b>Suffix array</b></a>: kad se traži bilo gde u tekstu, a ne samo od početka reči.</li><li>${concept("trie", "Trie")} je stranica pojma, sa spiskom zadataka u kojima se koristi.</li>
        <li><a href="../b_tree/index.html">B-stablo</a> bira dete poređenjem celog ključa, a trie jednim njegovim slovom. Zato dubina B-stabla zavisi od broja ključeva, a dubina stabla slova od njihove dužine.</li>
        <li><a href="../hash_map/index.html">Hash map</a> nalazi ceo ključ, ali ne zna ništa o početku ni o redosledu.</li>
        <li>${concept("btreeset", "BTreeSet")} sa opsegom od zadatog početka je gotova zamena za uređen niz kad se reči stalno dodaju.</li>
        <li>Ime je od engleskog „retrieval“ i dao ga je Edward Fredkin 1960. godine. Zbijeni oblik je PATRICIA, Donald Morrison, 1968.</li></ul>`],
    ],
  };

  LC.start({
    title: "Trie", group: "Prefix trees", home: "data_structures/index.html", strict: true,
    summary: "Skup reči u kome se po ključu hoda slovo po slovo: zajednički počeci se pišu jednom, pa broj reči sa zadatim početkom ne zavisi od veličine skupa.",
    input: {
      fields: [{ id: "words", label: "reči", size: 40 }, { id: "prefix", label: "početak", size: 8 }],
      presets: [
        { label: "Put, putnik, puter", values: { words: "putnik puter pun put most", prefix: "put" } },
        { label: "Početak se završi usred grane", values: { words: "most mostar putnik puter", prefix: "mos" } },
        { label: "Takvih reči nema", values: { words: "sat sto stolar stolica", prefix: "stan" } },
        { label: "Ništa zajedničko", values: { words: "auto brod voz kola", prefix: "vo" } },
        { label: "Svaka je početak sledeće", values: { words: "a ab abc abcd abcde", prefix: "abc" } },
        { label: "Osam reči", values: { words: "dan dar dani dom domar drvo dud dugme", prefix: "d" } },
      ],
      parse(v) {
        const words = v.words.trim().toLowerCase().split(/[\s,]+/).filter(Boolean), prefix = v.prefix.trim().toLowerCase();
        if (words.length < 2 || words.length > 8) throw new Error("Za prikaz treba od 2 do 8 reči.");
        if ([...words, prefix].some((w) => !/^[a-z]{1,7}$/.test(w))) throw new Error("Reči i početak imaju od 1 do 7 slova, od a do z.");
        if (new Set(words).size !== words.length) throw new Error("Ista reč je upisana dvaput.");
        return { words, prefix };
      },
      random(rnd) {
        const pick = (max, abc) => Array.from({ length: 1 + Math.floor(rnd() * max) }, () => abc[Math.floor(rnd() * abc.length)]).join("");
        const abc = rnd() < 0.5 ? "ab" : "mnoprst", set = new Set(), n = 2 + Math.floor(rnd() * 7);
        while (set.size < n) set.add(pick(7, abc));
        const words = [...set], from = words[Math.floor(rnd() * n)];
        return { words, prefix: rnd() < 0.7 ? from.slice(0, 1 + Math.floor(rnd() * from.length)) : pick(4, abc) };
      },
      /** Nezavisno od scena: odgovor se čita nazad i poredi sa rečima iz unosa. */
      valid({ words, prefix }, ans) {
        const got = ans === "nema nijedne (0)" ? [] : ans.replace(/ \(\d+\)$/, "").split(" ");
        return ans.endsWith(`(${got.length})`) && got.every((w, i) => words.includes(w) && w.indexOf(prefix) === 0 && (!i || got[i - 1] < w)) && words.every((w) => got.includes(w) === (w.slice(0, prefix.length) === prefix));
      },
    },
    scenes: [task, array, letters, radix],
    compare,
    deep,
  });
})();
