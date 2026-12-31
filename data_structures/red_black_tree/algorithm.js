// Crveno-crno stablo: pravilo o bojama drži visinu, a popravlja se samo okolina izmene. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const times = (n) => `${n} ${plural(n, "poređenje", "poređenja", "poređenja")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const sorted = (keys) => [...keys].sort((a, b) => a - b);
  const top = (left, right) => [...(left ? [label("top", 8, 22, left)] : []), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];
  const added = ({ ops }) => sorted(new Set(ops.filter((o) => o > 0)));
  const left = ({ ops }) => { const s = new Set(); for (const o of ops) if (o > 0) s.add(o); else s.delete(-o); return sorted(s); };
  const answerOf = (input) => `${left(input).join(" ")}; ${input.find}: ${left(input).includes(input.find) ? "ima" : "nema"}`;
  const lowest = (n) => Math.ceil(Math.log2(n + 1));

  // ---------- stabla, isti postupci kao u Rustu ----------
  /** Zajedničko za sva tri: čvor 0 stoji umesto deteta kog nema. */
  function base() {
    const t = { nodes: [{ key: 0, kids: [0, 0], up: 0, red: false }], root: 0 };
    t.side = (at) => (t.nodes[t.nodes[at].up].kids[1] === at ? 1 : 0);
    t.hang = (up, side, at) => { t.nodes[at].up = up; if (up) t.nodes[up].kids[side] = at; else t.root = at; };
    t.path = (key) => { const p = []; let at = t.root; while (at) { p.push(at); const k = t.nodes[at].key; if (k === key) break; at = t.nodes[at].kids[key > k ? 1 : 0]; } return p; };
    t.attach = (key, red) => { const up = t.path(key).at(-1) ?? 0; t.nodes.push({ key, kids: [0, 0], up: 0, red }); const at = t.nodes.length - 1; t.hang(up, up && key > t.nodes[up].key ? 1 : 0, at); return at; };
    /** Skida čvor sa najviše jednim detetom; ako ima dva, na mesto dolazi prvi veći ključ. */
    t.detach = (key) => {
      let at = t.path(key).at(-1), next = null;
      if (t.nodes[at].kids.every(Boolean)) { const goal = at; at = t.nodes[at].kids[1]; while (t.nodes[at].kids[0]) at = t.nodes[at].kids[0]; next = t.nodes[at].key; t.nodes[goal].key = next; }
      const { kids, up, red } = t.nodes[at], kid = kids[0] || kids[1];
      t.hang(up, t.side(at), kid);
      return { kid, red, next, spot: next ?? key };
    };
    t.live = () => { const out = []; const go = (at, depth) => { if (!at) return; out.push({ at, depth, ...t.nodes[at] }); go(t.nodes[at].kids[0], depth + 1); go(t.nodes[at].kids[1], depth + 1); }; go(t.root, 0); return out; };
    t.height = () => Math.max(0, ...t.live().map((n) => n.depth + 1));
    t.blacks = () => { let n = 0; for (let at = t.root; at; at = t.nodes[at].kids[0]) n += t.nodes[at].red ? 0 : 1; return n; };
    t.shape = () => ({ live: t.live().map((n) => ({ ...n, kids: [...n.kids] })) });
    return t;
  }

  /** `seen(vrsta, podaci)` se zove posle svake promene. */
  function redBlack(seen = () => {}) {
    const t = base(), n = t.nodes, key = (at) => n[at].key;
    const rotate = (low, side) => { const high = n[low].kids[1 - side], middle = n[high].kids[side], up = n[low].up, place = t.side(low); t.hang(low, 1 - side, middle); t.hang(up, place, high); t.hang(high, side, low); };
    t.insert = (k) => {
      let at = t.attach(k, true);
      if (at === t.root) n[at].red = false;
      seen("put", { at, up: key(n[at].up), clash: n[n[at].up].red });
      while (n[n[at].up].red) {
        let up = n[at].up; const above = n[up].up, side = t.side(up), uncle = n[above].kids[1 - side];
        if (n[uncle].red) {
          n[up].red = n[uncle].red = false; n[above].red = above !== t.root;
          at = above;
          seen("recolor", { at, a: key(up), b: key(uncle), root: at === t.root, clash: n[at].red && n[n[at].up].red });
          continue;
        }
        if (t.side(at) !== side) { rotate(up, side); seen("inner", { at, key: key(at), low: key(up) }); up = at; }
        n[up].red = false; n[above].red = true; rotate(above, 1 - side);
        seen("outer", { at: up, key: key(up), low: key(above) });
        break;
      }
    };
    t.remove = (k) => {
      const { kid, red, next, spot } = t.detach(k);
      let at = kid;
      const gap = () => ({ at, up: n[at].up, spot });
      seen("cut", { key: k, next, red, kid: kid ? key(kid) : null, gap: red || at === t.root || n[at].red ? null : gap(), empty: !t.root });
      if (red) return;
      while (at !== t.root && !n[at].red) {
        const up = n[at].up, side = t.side(at); let other = n[up].kids[1 - side];
        if (n[other].red) { n[other].red = false; n[up].red = true; rotate(up, side); n[at].up = up; const was = other; other = n[up].kids[1 - side]; seen("red", { gap: gap(), key: key(was), other: key(other) }); }
        const near = n[other].kids[side], far = n[other].kids[1 - side];
        if (!n[near].red && !n[far].red) {
          n[other].red = true; at = up;
          const done = n[up].red; if (done) n[up].red = false;
          seen("give", { key: key(other), up: key(up), done, root: up === t.root, gap: done || up === t.root ? null : gap() });
          if (done) return;
          continue;
        }
        if (!n[far].red) { n[near].red = false; n[other].red = true; rotate(other, 1 - side); n[at].up = up; seen("near", { gap: gap(), key: key(near), other: key(other) }); other = near; }
        const last = n[other].kids[1 - side], was = n[up].red;
        n[other].red = was; n[up].red = false; n[last].red = false; rotate(up, side);
        return seen("far", { key: key(other), up: key(up), far: key(last), red: was });
      }
      if (at && n[at].red) { n[at].red = false; seen("paint", { at, key: key(at) }); }
    };
    return t;
  }

  // ---------- crtanje ----------
  const colX = (i, n) => (W - (n * 72 - 28)) / 2 + i * 72;
  /** Kolone su mesta po veličini u `all`, pa se ključ pomera samo gore i dole. */
  function drawTree(shape, all, { look = () => "idle", colors = false, halo = [], gap = null, y0 = 50, pitch = 62, h = 30, lift = () => 0, wires = () => "idle" } = {}) {
    const by = new Map(shape.live.map((n) => [n.at, n])), x = (key) => colX(all.indexOf(key), all.length), y = (n) => y0 + (n.depth - lift(n)) * pitch, out = [];
    for (const n of shape.live) if (halo.includes(n.at)) out.push(mark.cell("h" + n.key, x(n.key) - 6, y(n) - 6, 56, h + 12, "", { state: "active" }));
    for (const n of shape.live) {
      const up = by.get(n.up);
      if (up && y(up) < y(n)) out.push(mark.link("w" + n.key, x(up.key) + 22, y(up) + h, x(n.key) + 22, y(n), { state: wires(n) }));
      out.push(mark.cell("k" + n.key, x(n.key), y(n), 44, h, colors && n.red ? `${n.key} c` : String(n.key), { size: 15, state: colors ? (n.red ? "compare" : "seen") : look(n) }));
    }
    if (gap) {
      const n = by.get(gap.at);
      if (n) out.push(mark.cell("gap", x(n.key) + 48, y(n) + 5, 22, 20, "−1", { size: 12, state: "active", over: true }));
      else { const up = by.get(gap.up), gx = x(gap.spot), gy = y(up) + pitch; out.push(mark.link("wgap", x(up.key) + 22, y(up) + h, gx + 22, gy, { state: "ghost" }), mark.cell("gap", gx, gy, 44, h, "−1", { size: 15, state: "active" })); }
    }
    return out;
  }
  const LEGEND = "narandžasto, uz slovo c: crven čvor; sivo: crn";

  // ---------- zadatak ----------
  /** Ravnomerno stablo: sredina je koren. */
  const balanced = (keys) => { const t = base(), s = sorted(keys), half = (a) => { if (!a.length) return; const m = a.length >> 1; t.attach(a[m], false); half(a.slice(0, m)); half(a.slice(m + 1)); }; half(s); return t; };
  const grown = (keys) => { const t = base(); for (const k of keys) t.attach(k, false); return t; };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko pravila je potrebno da stablo ostane nisko", height: 392,
    lead: "Isti ključevi daju i nisko stablo i običnu listu, zavisno od redosleda. Slika pokazuje zašto je uporno održavanje najnižeg oblika preskupo, i koje je slabije pravilo dovoljno.",
    article: [
      ["Šta se traži", `
        <p>Uređen skup brojeva u koji se ključevi dodaju i iz koga se brišu, a pretraga mora da ostane brza <b>za svaki redosled</b>. U polju za unos broj dodaje ključ, a broj sa minusom ga briše; na kraju se traži jedan ključ. Odgovor su preostali ključevi po veličini, i da li traženi postoji.</p>
        <p>Isti posao u standardnoj biblioteci radi ${concept("btreeset", "BTreeSet")}. Ovde se gleda drugi put do istog cilja, sa po jednim ključem u čvoru.</p>`],
      ["Odakle kvar", `
        <p>U ${concept("binarno-stablo-pretrage", "binarnom stablu pretrage")} nov ključ uvek postaje list, a niko od starih se ne pomera. Oblik je zato zapis redosleda. Uzlazni ključevi, dakle redni brojevi, datumi i sve što je pročitano iz uređenog fajla, daju lanac.</p>`],
      ["Zašto ne najniže moguće", `
        <p>Prva pomisao je zahtevati savršen oblik posle svake izmene. Ali savršen oblik je krut: jedan nov najmanji ključ pomeri sredinu, a sa njom sredine svih polovina. Slika to broji. Popravka je tada O(n), isto kao pomeranje u uređenom nizu.</p>`],
      ["Ključno zapažanje", `
        <p>Nije potrebno najniže stablo, nego stablo koje je <b>najviše nekoliko puta više</b>. Dvaput više od 20 nivoa je 40, i to je i dalje ništa prema milion. Slabije pravilo ostavlja prostor: većina izmena ga ne prekrši, a kad ga prekrši, dovoljno je pomeriti nekoliko čvorova.</p>
        <p>Pravilo treba da se proverava lokalno, bez računanja visina celog stabla. Crveno-crno stablo za to koristi jedan bit po čvoru:</p>
        <ol><li>koren je crn;</li><li>crven čvor nema crveno dete;</li><li>svaki put od korena do dna ima <b>isti broj crnih</b> čvorova.</li></ol>
        <p>Najkraći mogući put ima samo crne. Najduži ima isto toliko crnih, i između njih najviše po jedan crven, dakle najviše je dvaput duži.</p>`],
    ],
    frames(input) {
      const all = added(input), n = all.length, f = [], chain = grown(all), best = balanced(all), low = all[0] - 1, bigger = balanced([low, ...all]);
      const rb = redBlack(); for (const k of all) rb.insert(k);
      const where = (t) => new Map(t.live().map((x) => [x.key, `${x.depth}/${x.up ? t.nodes[x.up].key : "-"}`])), before = where(best), after = where(bigger), moved = all.filter((k) => before.get(k) !== after.get(k));
      const paths = rb.live().filter((x) => x.kids.some((k) => !k)).map((x) => { const p = []; for (let at = x.at; at; at = rb.nodes[at].up) p.push(at); return p; }).sort((a, b) => a.length - b.length), short = paths[0], long = paths.at(-1);
      f.push({ shape: chain.shape(), flat: true, look: () => "compare", top: "ključevi stižu uzlazno", right: `visina: ${chain.height()}`, say: `Ključevi iz unosa, ali ovog puta redom od najmanjeg. Svaki je veći od svih pre sebe, pa ide desno od poslednjeg. Stablo je lista, i do najvećeg se stiže za ${times(n)}.` });
      f.push({ shape: best.shape(), look: () => "found", top: "isti ključevi, drugi redosled", right: `visina: ${best.height()}`, say: `Isti ključevi, dodati tako da sredina stigne prva. Nijedan ključ nije drugačiji, a visina je ${best.height()} umesto ${n}. Kvar je samo u obliku, i oblik bi trebalo popravljati usput.` });
      f.push({ shape: bigger.shape(), wide: true, low, look: (x) => (x.key === low ? "active" : moved.includes(x.key) ? "compare" : "idle"), top: `dodat je ${low}, a oblik mora da ostane najniži`, right: `pomereno: ${moved.length} od ${n}`, say: `Prva ideja: uvek držati najniži mogući oblik. Dodaje se samo ${low}, a sredine se pomere. Čvorova koji su dobili drugog roditelja ili drugu dubinu: <b>${moved.length}</b> od ${n}. Njihov broj raste srazmerno sa veličinom stabla, pa je takva popravka O(n) po dodavanju.` });
      f.push({ shape: rb.shape(), colors: true, halo: short, top: "slabije pravilo: na svakom putu isti broj crnih", right: `crnih na putu: ${rb.blacks()}`, say: `Zato slabije pravilo. Svaki čvor je crven ili crn, dva crvena ne smeju jedan ispod drugog, a na svakom putu od korena do dna je isti broj crnih. Istaknut je jedan od najkraćih puteva: čvorova na njemu ${short.length}, a crnih ${rb.blacks()}.` });
      f.push({ shape: rb.shape(), colors: true, halo: long, top: "najduži put", right: `čvorova na putu: ${long.length}`, say: `Jedan od najdužih puteva: čvorova ${long.length}, a crnih opet ${rb.blacks()}. ${long.length > short.length ? "Duži je samo za crvene, a oni stoje najviše između svaka dva crna." : "Ovde je isti kao najkraći."} Zato nijedan put ne može da bude više nego <b>dvaput</b> duži od drugog, i stablo je nisko i kad nije savršeno.` });
      f.push({ bars: true, answer: answerOf(input), top: "milion ključeva, najviše čvorova na putu", right: "", say: `Za milion ključeva savršeno stablo ima 20 nivoa, a pravilo sa bojama dozvoljava najviše 39. Ta razlika je prostor u kome popravka može da ostane mala. Za unos iznad odgovor je ${answerOf(input)}.` });
      return f;
    },
    draw(f, input) {
      const out = top(f.top, f.right), all = added(input);
      if (f.bars) return [...out, ...[["lanac", 540, "1.000.000", "compare"], ["dva crvena nikad zaredom, crnih svuda isto", 12, "39", "found"], ["najniže moguće", 6, "20", "seen"]].flatMap(([name, w, text, state], i) => [label("bn" + i, 24, 80 + i * 90, name), mark.cell("b" + i, 24, 92 + i * 90, w, 34, "", { state }), strong("bv" + i, 40 + w, 115 + i * 90, text)])];
      const cols = f.wide ? [f.low, ...all] : all;
      return [...out, ...drawTree(f.shape, cols, f.flat ? { look: f.look, pitch: 34, h: 23, y0: 44 } : { look: f.look, colors: f.colors, halo: f.halo }), ...(f.colors ? [label("lg", 8, 380, LEGEND)] : [])];
    },
  };

  const downHl = (key, find) => (key === find ? "Ordering::Equal => return true," : find < key ? "Ordering::Less => node.kids[0]," : "Ordering::Greater => node.kids[1],");

  // ---------- 1. bez ispravljanja ----------
  const plain = {
    id: "lanac", tab: "1. Bez ispravljanja", name: "Bez ispravljanja", file: "search_tree", title: "Niko se ne pomera, pa se lanac samo produžava", height: 392,
    time: "O(n)", space: "O(n)",
    lead: "Nov ključ se okači na kraj puta kojim bi ga pretraga tražila. Najkraći kod, i sasvim dobar dok ključevi stižu izmešano.",
    pro: "Najmanje koda i čvor od 12 bajtova; na nasumičnom redosledu brzo i pri dodavanju i pri brisanju", con: "Uzlazan ili silazan ulaz ga pretvori u listu, i to bez ikakvog upozorenja",
    article: [
      ["Ideja", `
        <p>Levo od čvora su manji ključevi, desno veći. Dodavanje i pretraga idu istim putem, i na njegovom kraju se okači nov čvor. Opširnije je na stranici ${page("data_structures/b_tree", "B-tree")}, gde je isto stablo druga scena. Ovde je dodato brisanje.</p>`],
      ["Brisanje", `
        <p>Čvor sa najviše jednim detetom se samo preskoči: dete dolazi na njegovo mesto. Čvor sa dva deteta ne može da nestane, jer razdvaja dve strane. Zato na njegovo mesto dolazi <b>prvi veći ključ</b>, najlevlji u desnom podstablu. On sigurno nema levo dete, pa se njegov čvor skida na prvi, lak način.</p>
        <p>Redosled ostaje ispravan: između obrisanog i prvog većeg nema nijednog drugog ključa, pa sve što je bilo levo ostaje manje, a sve desno veće.</p>`],
      ["Kvar", `
        <p>Pravilo o redosledu ne govori ništa o visini. Kad ključevi stižu uzlazno, svako dodavanje prođe ceo lanac, i pravljenje skupa je O(n²). Test uz kod dodaje 10.000 uzastopnih brojeva i dobija visinu 10.000.</p>
        <p>Nezgodno je što program radi ispravno i brzo na izmešanim podacima, i uspori tek kad prvi put dobije uređene.</p>`],
      ["Kad je dovoljno", `
        <p>Kad je redosled sigurno nasumičan, na primer kad su ključevi dobro izmešani hash brojevi. Očekivana dubina je tada O(log n), a ništa se ne popravlja. Ako ključeve bira neko sa strane, to ne važi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Čvorovi su u jednom nizu, a veze su redni brojevi, kao na stranici ${page("rust_patterns/arena_indices", "Arena indices")}. Obrisana mesta čekaju u ${code("free")} i koriste se ponovo.</li>
        <li>${code("impl Index&lt;u32&gt; for Nodes")} dozvoljava ${code("self.nodes[at]")} sa brojem od četiri bajta, bez ${code("as usize")} na svakom koraku.</li>
        <li>Pretraga i obilazak su petlje. Rekurzija bi na lancu od milion čvorova prepunila stack.</li></ul>`],
    ],
    frames(input) {
      const { ops, find } = input, all = added(input), t = base(), f = []; let total = 0;
      const snap = (o) => f.push({ shape: t.shape(), right: `visina: ${t.height()}`, ...o });
      ops.forEach((op, i) => {
        if (op > 0) {
          const path = t.path(op), at = t.attach(op, false); total += path.length;
          const h = t.height(), line = h === t.live().length;
          return snap({ focus: [at], path, top: `dodaje se ${op}`, hl: ["self.hang(up, side, new);"], say: i === 0 ? `Prvi ključ, ${op}, postaje koren.` : `${times(path.length)}, i ${op} staje ispod ${t.nodes[path.at(-1)].key}. ${line && h > 2 ? (h === 3 ? "Do sada je svaki ključ produžio isti krak." : "I dalje jedan krak.") : i === 1 ? "Ništa drugo se ne menja." : "Ostali su gde su i bili."}` });
        }
        const { next, kid } = t.detach(-op);
        snap({ focus: next ? t.live().filter((x) => x.key === next).map((x) => x.at) : [], path: [], top: `briše se ${-op}`, hl: [next ? "self.nodes[goal].key = self.nodes[at].key;" : "self.hang(up, side, if left == NONE { right } else { left });"], say: next ? `${-op} ima dva deteta, pa na njegovo mesto dolazi prvi veći ključ, ${next}. Njegov stari čvor izlazi iz stabla.` : kid ? `${-op} ima samo jedno dete, ${t.nodes[kid].key}, i ono dolazi na njegovo mesto. Sve ispod se penje za jedan nivo.` : `${-op} je list, i samo se skine.` });
      });
      const path = t.path(find), hit = path.length > 0 && t.nodes[path.at(-1)].key === find, h = t.height(), n = left(input).length;
      snap({ focus: [], path, hit, done: true, top: `traži se ${find}: ${hit ? "postoji" : "ne postoji"}`, right: `visina: ${h}, najmanja moguća: ${lowest(n)}`, hl: [downHl(t.nodes[path.at(-1)].key, find)], answer: answerOf(input), say: `Pretraga za ${find} prolazi označenim putem: ${times(path.length)}. Dodavanja su ih pre toga imala ukupno ${total}. ${h > lowest(n) ? `Visina je ${h}, a isti ključevi staju u ${lowest(n)}.` : "Ovaj redosled je stablu odgovarao, i niže ne može."}` });
      return f;
    },
    draw: (f, input) => [...top(f.top, f.right), ...drawTree(f.shape, added(input), { pitch: 34, h: 23, y0: 44, look: (x) => (f.focus.includes(x.at) ? "active" : f.path.includes(x.at) ? (f.hit && x.key === input.find ? "found" : "active") : f.done ? "dim" : "idle"), wires: (x) => (f.done && f.path.includes(x.at) ? "active" : "idle") })],
  };

  // ---------- 2. pravljenje iznova ----------
  const rebuilt = {
    id: "iznova", tab: "2. Pravljenje iznova", name: "Pravljenje iznova", file: "rebuilt", title: "Kad postane previsoko, sve se složi iz početka", height: 392,
    time: "O(n)", space: "O(n)",
    lead: "Isto stablo, uz jednu proveru: ako je nov ključ dospeo dublje od dvostruke najmanje visine, svi ključevi se pročitaju redom i od njih se napravi savršeno stablo.",
    pro: "Pretraga je uvek O(log najvećeg broja ključeva); popravka je kratka i laka za proveru, a posle nje je stablo savršeno", con: "Pojedinačno dodavanje ume da traje O(n), a na uzlaznom ulazu se to ponavlja na svakih oko log n dodavanja",
    article: [
      ["Ideja", `
        <p>Obilazak levo, čvor, desno daje ključeve po veličini. Od uređenog niza se najniže stablo pravi ${concept("podeli-pa-vladaj", "polovljenjem")}: srednji ključ je koren, a polovine su deca. Oba koraka su O(n).</p>
        <p>Da se to ne bi radilo stalno, popravka čeka da se prekrši granica: dubina veća od <b>dvostruke najmanje visine</b>. Najmanja visina za n ključeva je broj binarnih cifara broja n, pa je provera jedno poređenje.</p>`],
      ["Zašto je pretraga sigurna", `
        <p>Nijedan ključ ne može da ostane dublje od granice, jer se provera radi baš za onaj koji je upravo dodat, a samo dodavanje produžava put. Brisanje put ne produžava, ali smanjuje n, pa granica važi prema najvećem broju ključeva od poslednjeg pravljenja.</p>`],
      ["Gde puca", `
        <p>Savršeno stablo od n ključeva ima oko log₂ n nivoa, a granica je dvaput toliko. Uzlazni ključevi idu uvek u isti krak i svaki ga produži za jedan. Prostor se zato potroši posle oko log₂ n dodavanja, i onda se ponovo slaže svih n. Po dodavanju to je O(n / log n): mnogo bolje od lanca u pretrazi, a skoro isto tako loše u dodavanju.</p>
        <p>Pokvaren je samo desni krak, a popravlja se celo stablo. Popravka koja bi dirala samo taj krak bila bi dovoljna, i to radi treća scena.</p>`],
      ["Kad je dobro", `
        <p>Kad se skup napuni, pa se posle toga uglavnom čita. Tada je dovoljno i jedno pravljenje na kraju, bez ikakve provere. Na nasumičnom redosledu se granica ređe pređe, a savršen oblik ubrzava pretragu tek na velikom skupu: u merenju se to vidi od 100.000 ključeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("usize::BITS - count.leading_zeros()")} je broj binarnih cifara, dakle najmanja visina, bez računanja logaritma.</li>
        <li>${code("nodes.clear()")} zadržava zauzetu memoriju, pa pravljenje iznova ne traži novu za čvorove. Spisak ključeva je privremen ${concept("vec", "Vec")}.</li>
        <li>Rekurzija u ${code("plant")} je bezbedna: duboka je koliko i savršeno stablo.</li></ul>`],
    ],
    frames(input) {
      const { ops, find } = input, all = added(input), f = []; let t = base(), moved = 0, seen = 0;
      const snap = (o) => f.push({ shape: t.shape(), right: `preslaganja: ${moved}`, path: [], focus: [], ...o });
      for (const op of ops) {
        if (op < 0) {
          const { next } = t.detach(-op);
          snap({ focus: next ? t.live().filter((x) => x.key === next).map((x) => x.at) : [], top: `briše se ${-op}`, hl: [next ? "self.nodes[goal].key = self.nodes[at].key;" : "self.hang(up, side, if left == NONE { right } else { left });"], say: `${-op} izlazi iz stabla${next ? `, a na njegovo mesto dolazi prvi veći ključ, ${next}` : ""}. Brisanje nijedan put ne produžava, pa se granica ne proverava.` });
          continue;
        }
        const at = t.attach(op, false), depth = t.path(op).length, n = t.live().length, limit = 2 * lowest(n), over = depth > limit;
        snap({ focus: [at], bad: over, top: `dodaje se ${op}`, hl: ["if depth > 2 * lowest {"], say: over ? `${op} je na dubini ${depth}, a za ${n} ključeva granica je ${limit}. <b>Predugo</b>, pa sledi popravka.` : `${op} je na dubini ${depth}${n > 2 ? `, a granica za ${n} ${plural(n, "ključ", "ključa", "ključeva")} je ${limit}.` : `. Najmanja visina za ${n} ${plural(n, "ključ", "ključa", "ključeva")} je ${lowest(n)}, a dozvoljeno je dvaput toliko, ${limit}.`} ${n > 1 && depth === n ? "Lanac raste, ali se još trpi." : "Ostaje kako jeste."}` });
        if (over) { t = balanced(t.live().map((x) => x.key)); moved += n; seen++; snap({ focus: t.live().map((x) => x.at), top: "pravi se iznova", hl: ["let keys = self.to_vec();", "self.root = self.plant(&keys);"], say: `Svih ${n} ključeva se pročita po redu, srednji postane koren, a isto se ponovi za obe polovine. Visina je sada ${t.height()}, najmanja moguća. Zbog jednog ključa ponovo je složeno <b>celo</b> stablo.` }); }
      }
      const path = t.path(find), hit = path.length > 0 && t.nodes[path.at(-1)].key === find;
      snap({ path, hit, done: true, top: `traži se ${find}: ${hit ? "postoji" : "ne postoji"}`, hl: [downHl(t.nodes[path.at(-1)].key, find)], answer: answerOf(input), say: `Pretraga za ${find}: ${times(path.length)}. ${seen ? `Stablo je ponovo pravljeno ${seen === 1 ? "jednom" : `${seen} puta`}, i pri tom je složeno čvorova: ${moved}. Uzlazni ključevi bi isto tražili iznova na svakih nekoliko dodavanja.` : "Granica nije pređena, pa stablo nije pravljeno iznova. Na ovom ulazu je isto kao ono bez ispravljanja."}` });
      return f;
    },
    draw: (f, input) => [...top(f.top, f.right), ...drawTree(f.shape, added(input), { pitch: 34, h: 23, y0: 44, look: (x) => (f.focus.includes(x.at) ? (f.bad ? "compare" : "active") : f.path.includes(x.at) ? (f.hit && x.key === input.find ? "found" : "active") : f.done ? "dim" : "idle"), wires: (x) => (f.done && f.path.includes(x.at) ? "active" : "idle") })],
  };

  // ---------- 3. crveno-crno ----------
  const TELL = {
    /** Tekst i istaknuti redovi za svaku promenu; `first` je true pri prvom pojavljivanju. */
    put: (o, k, first) => ({ hl: ["self.hang(up, side, new);"], say: !o.up ? `Prvi ključ, ${k}, postaje koren, a koren je uvek crn.` : `${k} staje ispod ${o.up} i <b>crven</b> je${first ? ", jer crven čvor ne menja broj crnih ni na jednom putu" : ""}. ${o.clash ? `Ali i ${o.up} je crven, a dva crvena zaredom nisu dozvoljena.` : first ? "Roditelj je crn, pa nema šta da se popravlja." : "Roditelj je crn, i sve je u redu."}` }),
    recolor: (o, k, first) => ({ hl: ["self.nodes[uncle].red = false;", "at = top;"], say: `${first ? `Crveni su i roditelj i stric, ${o.a} i ${o.b}. Njihov roditelj im <b>spusti svoju crnu boju</b>: oni pocrne` : `Opet su i roditelj i stric crveni, pa ${o.a} i ${o.b} pocrne`}, ${o.root ? `a ${k} bi pocrveneo, ali je koren i ostaje crn. Svi putevi su dobili po jedan crni.` : `a on sam, ${k}, pocrveni. Broj crnih na putevima je isti. ${o.clash ? "Sada su on i njegov roditelj dva crvena zaredom, pa se nastavlja odatle." : "Nijedan čvor se nije pomerio."}`}` }),
    inner: (o, k, first) => ({ hl: ["if self.side(at) != side {", "up = at;"], say: `${o.key} je po veličini <b>između</b> roditelja i dede. ${first ? `Jedna rotacija oko dede ne bi pomogla, pa se prvo rotira oko ${o.low}: dva crvena sada stoje na istoj strani.` : `Opet prvo rotacija oko ${o.low}, da oba crvena stanu na istu stranu.`}` }),
    outer: (o, k, first) => ({ hl: ["self.rotate(top, 1 - side);"], say: `${first ? `Stric je crn ili ga nema, pa prebojavanje nije dovoljno. <b>Rotacija</b>: ${o.key} se penje i pocrni, a ${o.low} silazi i pocrveni. Na vrhu je opet jedan crni, kao i pre, pa iznad ne mora ništa da se menja.` : `Rotacija: ${o.key} se penje i pocrni, a ${o.low} silazi i pocrveni. Gotovo, jer je na vrhu opet crn čvor.`}` }),
    cut: (o, k, first) => ({ hl: [o.next ? "self.nodes[goal].key = self.nodes[at].key;" : "self.hang(up, side, kid);", ...(o.gap ? ["self.fix_missing_black(kid);"] : [])], say: `${o.next ? `${o.key} ima dva deteta, pa na njegovo mesto dolazi prvi veći ključ, ${o.next}, a iz stabla izlazi njegov stari čvor.` : `${o.key} izlazi iz stabla${o.kid ? `, a na njegovo mesto dolazi ${o.kid}` : ""}.`} ${o.empty ? "Stablo je prazno." : o.red ? "Taj čvor je bio crven, pa se broj crnih nigde nije promenio." : o.gap ? `Taj čvor je bio <b>crn</b>, pa putevima kroz to mesto sada fali jedan crni, što je na slici −1.` : o.kid ? "Taj čvor je bio crn, ali je dete crveno." : "Bio je crn, ali i koren, pa su svi putevi podjednako kraći."}` }),
    paint: (o) => ({ hl: ["self.nodes[at].red = false;"], say: `${o.key} je bio crven. Dovoljno je da pocrni, i manjak je nadoknađen.` }),
    red: (o) => ({ hl: ["self.nodes[other].red = false;"], say: `Brat mesta kome fali crni, ${o.key}, je crven i ne može direktno da pomogne. Posle rotacije je on gore, a nov brat, ${o.other}, je crn. Manjak je ostao gde je bio, ali sada važi jedan od sledećih slučajeva.` }),
    give: (o, k, first) => ({ hl: ["at = up;", ...(o.done ? ["self.nodes[at].red = false;"] : [])], say: `Brat, ${o.key}, je crn i nema crveno dete, pa nema višak. Zato i <b>on pocrveni</b>: sada obema stranama ispod ${o.up} fali po jedan. ${o.done ? `${o.up} je bio crven, pa samo pocrni i time nadoknadi obe strane.` : o.root ? `${o.up} je koren, pa svim putevima fali podjednako. To znači da su svi jednaki, i manjka više nema.` : `Manjak se penje na ${o.up}, i traži se dalje odatle.`}` }),
    near: (o) => ({ hl: ["self.rotate(other, 1 - side);"], say: `Brat ima crveno dete, ali na bližoj strani: ${o.key}. Prvo se ono podigne iznad brata, ${o.other}, pa crveno dođe na dalju stranu.` }),
    far: (o) => ({ hl: ["self.nodes[other].red = self.nodes[up].red;", "self.nodes[far].red = false;"], say: `Brat, ${o.key}, na daljoj strani ima crveno dete, i to je <b>višak</b> koji može da pređe. ${o.up} silazi na stranu kojoj fali i pocrni, ${o.key} dolazi na njegovo mesto i uzima njegovu boju, a ${o.far} pocrni umesto brata. Svi putevi su opet jednaki.` }),
  };
  /** Kadrovi za niz izmena; koristi ih i scena i figura. */
  function record(ops) {
    const f = [], told = {}; let op = 0, count = 0;
    const t = redBlack((kind, o) => {
      if (["inner", "outer", "red", "near", "far"].includes(kind)) count++;
      const k = kind === "recolor" ? t.nodes[o.at].key : Math.abs(op), spots = { put: [o.at], recolor: [o.at], inner: [o.at], outer: [o.at], paint: [o.at] }[kind] ?? t.live().filter((x) => x.key === (kind === "cut" ? o.next : o.key)).map((x) => x.at);
      f.push({ kind, shape: t.shape(), halo: spots, gap: o.gap ?? null, top: `${op > 0 ? "dodaje se" : "briše se"} ${Math.abs(op)}`, right: `rotacija: ${count}, visina: ${t.height()}`, ...TELL[kind](o, k, !told[kind] && !(kind === "put" && !o.up)) });
      if (kind !== "put" || o.up) told[kind] = true;
    });
    for (op of ops) if (op > 0) t.insert(op); else t.remove(-op);
    return { t, f, count };
  }
  const colored = {
    id: "crveno-crno", tab: "3. Red-black tree", name: "Red-black tree", file: "red_black", title: "Prebojavanje se penje, rotacija završava", height: 392, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Nov čvor je crven. Ako smeta, popravlja se samo na putu ka korenu: prebojavanjem dok može, a onda sa najviše dve rotacije. Brisanje isto to radi sa manjkom crnih, uz najviše tri.",
    pro: "O(log n) za dodavanje, brisanje i pretragu, za svaki redosled; popravka ne dira ništa daleko od puta", con: "Mnogo slučajeva, najviše u brisanju; čvor ima jedan ključ, pa je skokova kroz memoriju koliko i poređenja",
    article: [
      ["Ideja", `
        <p>Tri pravila: koren je crn, crven nema crveno dete, i na svakom putu od korena do dna je isti broj crnih. Nov čvor je <b>crven</b>, jer crn bi odmah pokvario treće pravilo na celom putu, a crven može da pokvari samo drugo, i to na samo jednom mestu: između njega i roditelja.</p>`],
      ["Dodavanje: tri slučaja", `
        <ul><li><b>Stric je crven.</b> Deda preda svoju crnu boju obojici, a sam pocrveni. Ništa se ne pomera, ali sada deda može da smeta svom roditelju, pa se nastavlja dva nivoa više.</li>
        <li><b>Stric je crn, a čvor je spoljni unuk.</b> Jedna ${concept("rotacija-stabla", "rotacija")} oko dede: roditelj dođe na vrh i pocrni. Vrh je crn kao i pre, pa iznad njega niko ne primeti promenu.</li>
        <li><b>Stric je crn, a čvor je unutrašnji unuk.</b> Rotacija oko roditelja ga prvo prebaci na spoljnu stranu, a onda važi prethodni slučaj.</li></ul>
        <p>Penje se samo prebojavanje. Čim dođe do rotacije, posao je gotov, i zato su najviše dve po dodavanju.</p>`],
      ["Brisanje: manjak crnog", `
        <p>Skidanje crvenog čvora ne menja ništa. Skidanje crnog ostavlja manjak na svim putevima kroz to mesto, i on se nadoknađuje preko <b>brata</b>:</p>
        <ul><li>brat je crven: rotacija ga skloni, i novi brat je crn;</li>
        <li>brat je crn, bez crvene dece: i on pocrveni, pa manjak pređe na roditelja. Ako je roditelj crven, samo pocrni i gotovo;</li>
        <li>brat ima crveno dete na bližoj strani: rotacija ga prebaci na dalju;</li>
        <li>brat ima crveno dete na daljoj strani: rotacija oko roditelja prebaci jedan crni čvor na stranu kojoj fali.</li></ul>
        <p>Penje se opet samo prebojavanje, a rotacija je najviše tri. Zašto baš ovi slučajevi, vidi se tek kad se crveni čvorovi priključe roditeljima: slika je u tabu „Dublje“.</p>`],
      ["Zašto je visina najviše 2 · log₂(n + 1)", `
        <p>Neka na svakom putu ima b crnih. Kad se crveni izostave, ostaje stablo čiji je svaki put dužine b, pa čvorova ima bar 2ᵇ − 1. Zato je b najviše log₂(n + 1). Crvenih na putu nema više nego crnih, jer nikad nisu dva zaredom, a koren je crn. Test ovu granicu, i sva tri pravila, proverava posle <b>svake</b> izmene.</p>`],
      ["Složenost sa brojevima", `
        <p>Za milion ključeva put ima najviše 39 čvorova. Čvor je 20 bajtova: ključ, dva deteta, roditelj i boja, koja zbog poravnanja zauzme četiri. Uz memoriju čvorova ide i ${code("free")}, spisak obrisanih mesta.</p>`],
      ["Zamke", `
        <ul><li><b>Ko je na putu posle rotacije.</b> Unutrašnja rotacija zameni uloge deteta i roditelja; bez ${code("up = at")} boji se pogrešan čvor.</li>
        <li><b>Dete kog nema.</b> Posle brisanja manjak često stoji na praznom mestu, a algoritmu treba njegov roditelj. Zato je čvor 0 pravi čvor: ${code("hang")} mu upiše roditelja kao i svakom drugom.</li>
        <li><b>Test samo redosleda ključeva.</b> Sa pogrešnom popravkom skup i dalje daje tačne odgovore, samo je previsok. Greška se vidi jedino ako test proverava boje.</li>
        <li><b>Čvor nije trajna adresa ključa.</b> Brisanje čvora sa dva deteta premesti ključ u drugi čvor. Ko spolja čuva redne brojeve čvorova, mora umesto toga da preveže veze.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><b>Leva i desna strana su broj 0 ili 1.</b> ${code("rotate(low, side)")} je zato jedna funkcija, a svaki slučaj je napisan jednom, a ne u dva ogledala.</li>
        <li><b>Veza ka roditelju</b> bi sa ${code("Box")} tražila dva vlasnika. Sa rednim brojevima u jednom nizu je obično polje; vidi ${page("rust_patterns/arena_indices", "Arena indices")}.</li>
        <li><b>${code("hang")} je jedino mesto koje menja veze.</b> Uvek upiše obe, i naniže i naviše, pa ne mogu da se raziđu.</li></ul>`],
    ],
    frames(input) {
      const { ops, find } = input, { t, f, count } = record(ops);
      const path = t.path(find), hit = path.length > 0 && t.nodes[path.at(-1)].key === find, thin = base();
      for (const op of ops) if (op > 0) thin.attach(op, false); else thin.detach(-op);
      f.push({ shape: t.shape(), halo: path, gap: null, top: `traži se ${find}: ${hit ? "postoji" : "ne postoji"}`, right: `crnih na svakom putu: ${t.blacks()}`, hl: [downHl(t.nodes[path.at(-1)].key, find)], answer: answerOf(input), say: `Pretraga boje i ne gleda: ${times(path.length)}, a u stablu bez ispravljanja ${thin.path(find).length}. Visina je ${t.height()}, prema ${thin.height()}. Sve izmene zajedno su tražile rotacija: ${count}.` });
      return f;
    },
    draw: (f, input) => [...top(f.top, f.right), ...drawTree(f.shape, added(input), { colors: true, halo: f.halo, gap: f.gap }), label("lg", 8, 380, LEGEND)],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj ključeva u skupu",
    layouts: [["uzlazno", "dodavanje, uzlazan red"], ["dodavanje", "dodavanje, nasumičan red"], ["trazenje", "pretraga"], ["smena", "jedan izlazi, drugi ulazi"]],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svaki skup u novom procesu. Ključevi su <code>i32</code>; pretraga je nad skupom dodavanim nasumičnim redom, i pola traženih ne postoji. Dodavanje je vreme pravljenja celog skupa podeljeno brojem ključeva. Gde kolona nema broj, dodavanje je predugo trajalo. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: red-black tree",
    verdict(bench, num) {
      const M = 1000000, T = 10000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brže` : mine / other >= 1.15 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const up = at(bench.uzlazno, T), rnd = at(bench.dodavanje, 1000), find = at(bench.trazenje, M), swap = at(bench.smena, M);
      const row = (name, key) => `<tr><td>${name}</td>${["uzlazno", "dodavanje", "trazenje", "smena"].map((l) => { const v = at(bench[l], M)[key]; return `<td>${v == null ? "—" : r(v)}</td>`; }).join("")}</tr>`;
      return `<p>Jedino od tri rešenja kod kog je <b>svaka</b> operacija O(log n) za svaki redosled. Na ${num(T)} ključeva koji stižu uzlazno troši ${r(up.red_black)} ns po dodavanju, ${versus(up.red_black, up.search_tree)} od stabla bez ispravljanja (${r(up.search_tree)} ns) i ${versus(up.red_black, up.rebuilt)} od pravljenja iznova (${r(up.rebuilt)} ns).</p>
        <ul><li><b>Gde gubi, nasumičan redosled:</b> na ${num(1000)} ključeva dodavanje traje ${r(rnd.red_black)} ns, a u stablu bez ispravljanja ${r(rnd.search_tree)} ns (${versus(rnd.red_black, rnd.search_tree)}). Popravke tada malo donose, a plaćaju se.</li>
        <li><b>Gde gubi, pretraga:</b> na ${num(M)} ključeva dodatih nasumično pretraga traje ${r(find.red_black)} ns, a u stablu koje se pravi iznova ${r(find.rebuilt)} ns (${versus(find.red_black, find.rebuilt)}). Ono posle pravljenja ima najmanju visinu, a levo dete mu je u memoriji odmah iza roditelja.</li>
        <li><b>Gde gubi, smena:</b> kad se na istom skupu nasumično briše i dodaje, crveno-crno troši ${r(swap.red_black)} ns, stablo bez ispravljanja ${r(swap.search_tree)} ns, a ono koje se pravi iznova ${r(swap.rebuilt)} ns. Prednost ovog stabla je granica za najgori redosled, a ne brzina na nasumičnom.</li>
        <li><b>Gde gubi, B-tree:</b> ${code("BTreeSet")} na ${num(M)} ključeva traži za ${r(find.std)} ns (${versus(find.std, find.red_black)}), a smena košta ${r(swap.std)} prema ${r(swap.red_black)} ns (${versus(swap.std, swap.red_black)}). U stvarnom programu uzmi njega.</li></ul>
        <p>Na ${num(M)} ključeva, u nanosekundama; B-tree je sa ${page("data_structures/b_tree", "svoje stranice")} i ne ume da briše:</p>
        <table><thead><tr><th>skup</th><th>dodavanje, uzlazno</th><th>dodavanje, nasumično</th><th>pretraga</th><th>smena</th></tr></thead><tbody>
        ${row("bez ispravljanja", "search_tree")}${row("pravljenje iznova", "rebuilt")}${row("red-black tree", "red_black")}${row("B-tree, M = 16", "b_tree")}${row("BTreeSet", "std")}</tbody></table>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Raspored „uzlazan red“ je razlog zbog kog ova struktura postoji: dve linije rastu sa n, a treća skoro da ne raste. U ostalim rasporedima su razlike mnogo manje, jer nasumičan redosled i sam pravi dovoljno nisko stablo.</p>
        <p>Izabrano je zato ono koje nema loš raspored, a ne ono koje je najbrže na dobrom.</p>`],
      ["Zašto Rust ima BTreeMap, a ne ovo", `
        <p>Broj poređenja je u oba slučaja srazmeran log n. Razlika je u memoriji: ovde svako poređenje čita drugi čvor, a kod ${page("data_structures/b_tree", "B-tree")} je u čvoru više ključeva jedan do drugog. Kad skup ne staje u brzu memoriju, to je glavni deo cene.</p>`],
      ["Kada se ipak uzima", `
        <ul><li><b>Kad čvor nosi podatak o celom podstablu</b>, na primer broj ključeva u njemu, za pitanje „koji je po redu“. ${code("BTreeMap")} to ne nudi, a ovde se popravlja u ${code("rotate")} i na putu naviše.</li>
        <li><b>Kad objekti već postoje i sami nose veze</b>, pa uređivanje ne sme da ih kopira ni da zauzima memoriju. Tako radi jezgro Linuksa: ${code("rb_node")} je polje unutar strukture koja se uređuje.</li>
        <li><b>Kad se radi u jeziku čija biblioteka nudi baš to.</b> Java dokumentacija za ${code("TreeMap")} izričito kaže da je to crveno-crno stablo.</li></ul>
        <p><a href="https://docs.kernel.org/core-api/rbtree.html">rbtree u jezgru Linuksa</a>, <a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html">TreeMap</a>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bez ispravljanja</th><th>pravljenje iznova</th><th>red-black tree</th></tr></thead><tbody>
        <tr><td>vrednost uz ključ</td><td>polje u čvoru</td><td>polje u čvoru, i slaže se sa ključem</td><td>polje u čvoru, i premešta se sa ključem pri brisanju</td></tr>
        <tr><td>k-ti po veličini</td><td>broj potomaka, na putu naviše</td><td>isto, i pri pravljenju</td><td>isto, i u svakoj rotaciji</td></tr>
        <tr><td>svako dodavanje mora da bude kratko</td><td>ne može</td><td>ne može, povremeno je O(n)</td><td>već jeste</td></tr>
        <tr><td>svi ključevi od a do b</td><td>obilazak dela stabla</td><td>obilazak dela stabla</td><td>obilazak, ili od čvora do sledećeg preko roditelja</td></tr>
        <tr><td>skup se više ne menja</td><td>jedno pravljenje iznova</td><td>jedno pravljenje, pa bez provere</td><td>uređen niz je tada i manji i brži</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>AVL stablo.</b> Ista ideja, sa strožim pravilom: visine dece se razlikuju najviše za jedan. Niže je, do oko 1,44 · log₂ n prema 2 · log₂ n, ali brisanje ume da traži rotaciju na svakom nivou. Pravilo je opisano u pojmu ${concept("uravnotezeno-stablo", "uravnoteženo stablo")}. Nije mereno ovde.</li>
        <li><b>Stablo nagnuto ulevo.</b> Crveno dete sme da bude samo levo, pa slučajeva u kodu ima manje. Nije mereno ovde.</li>
        <li><b>Nasumične visine.</b> ${page("data_structures/skip_list", "Skip list")} isto postiže novčićem, bez ijednog pravila koje se popravlja, ali samo u očekivanju.</li>
        <li><b>Popravka u silasku.</b> Čvorovi se prebojavaju već na putu naniže, pa veza ka roditelju ne treba. Kod je kraći, ali ga je teže pratiti.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const TEN = [10, 20, 30, 40, 50, 60, 70, 80, 15, 65];
  const figures = {
    "Crveni čvor pripada roditelju": {
      label: "Isto stablo, samo su crveni podignuti uz svoje roditelje", height: 300,
      frames: () => {
        const { t } = record(TEN), shape = t.shape(), all = sorted(TEN);
        return [
          { shape, all, say: "Crveno-crno stablo od deset ključeva. Dubine listova su različite, i teško je videti u čemu je ravnoteža." },
          { shape, all, lift: true, say: "Sada se svaki crveni čvor podigne na visinu svog roditelja. Nijedna veza nije promenjena, samo crtež." },
          { shape, all, lift: true, group: true, say: "Crn čvor i njegova crvena deca su <b>jedan širok čvor</b>, sa jednim do tri ključa. Svi listovi su u istom redu. Pravilo „na svakom putu isti broj crnih“ znači baš to." },
          { shape, all, lift: true, group: true, full: true, say: "Čvor sa tri ključa je pun. Kad u njega dođe još jedan, crn i oba crvena se <b>prebojavaju</b>: to je deljenje, a srednji ključ koji pocrveni prešao je u roditelja. Rotacija samo namesti koji od ključeva u širokom čvoru je crn." },
        ];
      },
      draw(f) {
        const by = new Map(f.shape.live.map((n) => [n.at, n])), rank = (n) => { let r = 0; for (let x = n; x; x = by.get(x.up)) if (x.red) r++; return r; }, out = [];
        if (f.group) for (const n of f.shape.live) if (!n.red) {
          const members = [n, ...n.kids.map((k) => by.get(k)).filter((k) => k?.red)], xs = members.map((m) => colX(f.all.indexOf(m.key), f.all.length)), lo = Math.min(...xs), hi = Math.max(...xs);
          out.push(mark.cell("g" + n.key, lo - 7, 50 + (n.depth - rank(n)) * 84 - 7, hi - lo + 58, 44, "", { state: f.full && members.length === 3 ? "active" : "found" }));
        }
        return [...out, ...drawTree(f.shape, f.all, { colors: true, pitch: f.lift ? 84 : 62, lift: f.lift ? rank : () => 0 })];
      },
    },
    "Najkraći i najduži put": {
      label: "Dva puta u istom stablu, sa po tri crna čvora", height: 210,
      frames: () => [
        { a: 3, b: 0, say: "Najkraći mogući put sa tri crna čvora: samo oni. Kraći ne može, jer svaki put mora da ima sva tri." },
        { a: 3, b: 3, say: "Drugi put u istom stablu takođe ima tačno tri crna. Sme da bude duži samo za crvene." },
        { a: 3, b: 6, say: "Crveni ne smeju zaredom, a koren je crn, pa ispod svakog crnog staje najviše jedan crven: šest čvorova. Dužina je <b>najviše dvostruka</b>, ma koliko stablo bilo veliko." },
      ],
      draw: (f) => [label("la", 24, 40, "najkraći"), ...Array.from({ length: f.a }, (_, i) => mark.cell("a" + i, 130 + i * 90, 18, 70, 36, "crn", { size: 14, state: "seen" })), label("lb", 24, 130, "najduži"), ...(f.b === 3 ? [0, 1, 2].map((i) => mark.cell("b" + i * 2, 130 + i * 180, 108, 70, 36, "crn", { size: 14, state: "seen" })) : Array.from({ length: f.b }, (_, i) => mark.cell("b" + i, 130 + i * 90, 108, 70, 36, i % 2 ? "crven" : "crn", { size: 14, state: i % 2 ? "compare" : "seen" })))],
    },
    "Kad fali crni čvor": {
      label: "Četiri slučaja brisanja, svaki na svom malom stablu", height: 350,
      frames: () => EXAMPLES.flatMap(([kind, name, ops]) => {
        const { f } = record(ops), i = f.findIndex((x) => x.kind === kind), all = sorted(new Set(ops.filter((o) => o > 0)));
        return [{ ...f[i - 1], all, top: name, right: `briše se ${-ops.at(-1)}` , say: `<b>${name[0].toUpperCase()}${name.slice(1)}.</b> ${f[i - 1].say}` }, { ...f[i], all, top: name, right: "posle popravke" }];
      }),
      draw: (f) => [...top(f.top, f.right), ...drawTree(f.shape, f.all, { colors: true, halo: f.halo, gap: f.gap })],
    },
  };
  const EXAMPLES = [
    ["give", "brat nema višak", [40, 20, 60, 70, -70, -20]],
    ["far", "višak na daljoj strani", [40, 20, 60, 70, -20]],
    ["near", "višak na bližoj strani", [40, 20, 60, 50, -20]],
    ["red", "crven brat", [10, 20, 30, 40, 50, 60, -10]],
  ];
  const deep = {
    title: "Boje su širina čvora", figures,
    article: [
      ["Čemu služi", `
        <p>Uređen skup ili mapa kod kojih nijedna operacija ne sme da bude spora, ma kojim redom podaci stizali: rokovi za izvršavanje, zauzeti opsezi memorije, nalozi po ceni. Kad treba samo „ima ili nema“, bez redosleda, dovoljna je ${page("data_structures/hash_map", "Hash map")}.</p>`],
      ["Crveni čvor pripada roditelju", `
        <p>Crveno-crno stablo je ${page("data_structures/b_tree", "B-tree")} sa najviše tri ključa po čvoru, zapisan u običnim binarnim čvorovima. Svako pravilo i svaki slučaj iz treće scene ima tamo svoj par:</p>
        <table><thead><tr><th>red-black tree</th><th>B-tree sa najviše tri ključa</th></tr></thead><tbody>
        <tr><td>nema dva crvena zaredom</td><td>čvor ima najviše tri ključa</td></tr>
        <tr><td>isti broj crnih na svakom putu</td><td>svi listovi su na istoj dubini</td></tr>
        <tr><td>prebojavanje kad je stric crven</td><td>deljenje punog čvora, srednji ključ ide gore</td></tr>
        <tr><td>koren ponovo pocrni</td><td>nov koren, stablo je više za jedan</td></tr>
        <tr><td>rotacija pri dodavanju</td><td>premeštanje ključeva unutar čvora</td></tr>
        <tr><td>brat pocrveni</td><td>spajanje dva čvora</td></tr>
        <tr><td>rotacija ka mestu kome fali</td><td>pozajmica od suseda preko roditelja</td></tr></tbody></table>`],
      ["Najkraći i najduži put", `
        <p>Pravilo ne traži jednake visine, nego jednak broj crnih. Zato levo i desno podstablo smeju dosta da se razlikuju, i zato većina izmena prođe bez ijedne rotacije. Cena je stablo koje može da bude do dvaput više od najkraćeg puta u njemu.</p>`],
      ["Kad fali crni čvor", `
        <p>Slučajevi izgledaju proizvoljno dok se ne postavi pravo pitanje: <b>ima li neko pored višak?</b> Crveno dete brata je višak, jer može da pocrni i tako nadoknadi čvor koji pređe na drugu stranu. Ako viška nema, brat se odrekne svog crnog, pa obema stranama fali podjednako, i pitanje se ponovi nivo više. Crven brat se prvo skloni, jer iza njega stoji pravi, crni.</p>`],
      ["Kako se proverava da radi", `
        <p>Odgovori nisu dovoljan dokaz: stablo sa pogrešnom popravkom i dalje nađe svaki ključ. Test zato posle svake izmene obiđe celo stablo i proveri boje, broj crnih, veze ka roditelju i granicu visine. Izmene su nasumične, a uz njih idu i svi redosledi brisanja šest ključeva, za dvadeset različitih redosleda dodavanja.</p>`],
      ["Analogija", `
        <p>Red vožnje sa brzim i sporim stanicama. Na svakoj liniji mora da bude isti broj velikih stanica, a između dve velike sme da se umetne najviše jedna mala. Linije tada nisu iste dužine, ali nijedna ne može da bude više nego dvostruko duža od druge. Nova stanica se uvek otvara kao mala, jer velika bi pokvarila račun za celu liniju.</p>`],
      ["Veze sa drugim strukturama", `
        <ul><li><a href="../interval_tree/index.html"><b>Interval tree</b></a>: stablo pretrage kome svaki čvor pamti i najveći kraj ispod sebe.</li><li><b>${page("data_structures/b_tree", "B-tree")}</b>: ista ravnoteža sa širim čvorovima, i manje skokova kroz memoriju.</li>
        <li><b>${page("data_structures/skip_list", "Skip list")}</b>: ravnoteža iz slučajnosti umesto iz pravila.</li>
        <li><b>${page("data_structures/segment_tree", "Segment tree")}</b>: uz svako podstablo stoji gotov odgovor. Ista ideja može da se doda i ovde, kad treba i ubacivanje u sredinu.</li>
        <li><b>${concept("rotacija-stabla", "Rotacija stabla")}</b> i ${concept("uravnotezeno-stablo", "uravnoteženo stablo")}: korak i cilj, objašnjeni nezavisno od boja.</li>
        <li><a href="../treap/index.html"><b>Treap</b></a>: visinu čuva slučajna važnost, pa nema pravila o bojama ni posebnih slučajeva.</li></ul>`],
    ],
  };

  LC.start({
    title: "Red-black tree", group: "Ordered sets", home: "data_structures/index.html", strict: true,
    summary: "Binarno stablo pretrage koje se samo ispravlja: jedan bit boje po čvoru i najviše tri rotacije po izmeni drže O(log n) za svaki redosled, i pri brisanju.",
    input: {
      fields: [{ id: "ops", label: "redom", size: 40 }, { id: "find", label: "traži se", size: 4 }],
      presets: [
        { label: "Uzlazno, pa dva brisanja", values: { ops: "10 20 30 40 50 60 70 80 75 -10 -30", find: "80" } },
        { label: "Izmešano: popravke su retke", values: { ops: "50 20 80 10 30 70 90 60 -20", find: "60" } },
        { label: "Unutrašnji unuk: dve rotacije", values: { ops: "30 10 20 50 40", find: "40" } },
        { label: "Brisanje do poslednjeg reda", values: { ops: "40 20 60 10 30 50 70 -10 -30 -20 -50", find: "70" } },
        { label: "Silazno, a ključa nema", values: { ops: "90 80 70 60 50 40 30 20 10", find: "45" } },
      ],
      parse(v) {
        const bad = () => { throw new Error("Ključevi su celi brojevi od 2 do 99; broj sa minusom briše ključ."); };
        const has = new Set(), ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          const m = /^([−-])?(\d{1,2})$/.exec(s), k = m ? Number(m[2]) : 0;
          if (k < 2) bad();
          if (m[1]) { if (!has.delete(k)) throw new Error(`Ključ ${k} ne može da se obriše, jer u tom trenutku nije u skupu.`); return -k; }
          if (has.has(k)) throw new Error(`Ključ ${k} je već u skupu.`);
          has.add(k); return k;
        });
        const all = new Set(ops.filter((o) => o > 0));
        if (all.size < 2 || all.size > 9) throw new Error("Za prikaz treba od 2 do 9 različitih ključeva.");
        if (ops.length > 14) throw new Error("Za prikaz je dovoljno najviše 14 izmena.");
        if (!has.size) throw new Error("Na kraju bar jedan ključ treba da ostane u skupu.");
        const find = v.find.trim();
        if (!/^\d{1,2}$/.test(find) || Number(find) < 2) bad();
        return { ops, find: Number(find) };
      },
      random(rnd) {
        const pool = new Set(), want = 2 + Math.floor(rnd() * 8);
        while (pool.size < want) pool.add(2 + Math.floor(rnd() * 98));
        let keys = [...pool]; if (rnd() < 0.4) keys = sorted(keys);
        const has = [], ops = [];
        for (const k of keys) { ops.push(k); has.push(k); if (has.length > 1 && rnd() < 0.15) ops.push(-has.splice(Math.floor(rnd() * has.length), 1)[0]); }
        while (has.length > 1 && ops.length < 14 && rnd() < 0.7) ops.push(-has.splice(Math.floor(rnd() * has.length), 1)[0]);
        return { ops, find: rnd() < 0.6 ? has[Math.floor(rnd() * has.length)] : 2 + Math.floor(rnd() * 98) };
      },
      /** Nezavisno od scena: ključ ostaje ako mu je poslednja izmena bila dodavanje. */
      valid({ ops, find }, ans) {
        const stays = [...Array(100).keys()].filter((k) => k && ops.lastIndexOf(k) > ops.lastIndexOf(-k));
        return ans === `${stays.join(" ")}; ${find}: ${stays.includes(find) ? "ima" : "nema"}`;
      },
    },
    scenes: [task, plain, rebuilt, colored],
    compare,
    deep,
  });
})();
