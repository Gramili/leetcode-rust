// Pairing heap: spajanje dva reda je jedno poređenje, a red se pravi tek pri vađenju, u dva prolaza. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const compared = (n) => count(n, "poređenje", "poređenja", "poređenja");
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const top = (left, right) => [label("top", 8, 22, left), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];
  const drawOut = (out, y) => label("out", 8, y, `izašlo: ${out.length ? out.join(" ") : "ništa"}`);
  const sorted = (a) => [...a].sort((x, y) => x - y);
  const answerOf = ({ a, b, pops }) => { const all = sorted([...a, ...b]); return `izlazi: ${all.slice(0, pops).join(" ")}; ostaje: ${all.slice(pops).join(" ") || "ništa"}`; };
  /** Isti element ima isti `id` kroz sve scene. Oni iz reda B su na slici sivi. */
  const items = (list, from) => list.map((v, i) => ({ v, id: from + i }));
  const ofB = (n) => n.id[0] === "b";
  const base = (n) => (ofB(n) ? "seen" : "idle");

  // ---------- gomila iz biblioteke: isti postupci kao u BinaryHeap ----------
  const up = (i) => (i - 1) >> 1;
  function rise(h, i) { let c = 0; while (i) { c++; const p = up(i); if (h[p].v <= h[i].v) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } return c; }
  function sink(h, i) {
    let c = 0;
    for (;;) {
      let k = 2 * i + 1; if (k >= h.length) return c;
      if (k + 1 < h.length) { c++; if (h[k + 1].v < h[k].v) k++; }
      c++; if (h[i].v <= h[k].v) return c;
      [h[i], h[k]] = [h[k], h[i]]; i = k;
    }
  }
  const heapOf = (list) => { const h = []; for (const x of list) { h.push(x); rise(h, h.length - 1); } return h; };
  /** Kad biblioteka radije pravi celu gomilu iznova nego da diže jednog po jednog. */
  const fromScratch = (start, tail) => start < tail || 2 * (start + tail) < tail * Math.floor(Math.log2(start));

  // ---------- leftist heap ----------
  const rank = (n) => (n ? n.rank : 0);
  function meld(a, b, see = () => {}) {
    if (!a || !b) { if (a || b) see({ rest: a ?? b }); return a ?? b; }
    const [t, low] = b.v < a.v ? [b, a] : [a, b];
    see({ t, low });
    const right = meld(t.r, low, see), out = { ...t, r: right };
    if (rank(out.l) < rank(out.r)) { [out.l, out.r] = [out.r, out.l]; see({ swapped: out }); }
    out.rank = rank(out.r) + 1; return out;
  }
  const leftistOf = (list) => list.reduce((h, x) => meld(h, { ...x, rank: 1, l: null, r: null }), null);
  /** Kolone su redosled obilaska levo, čvor, desno; `from` je prva slobodna kolona. */
  function placeBinary(n, from, depth = 0, parent = null) {
    if (!n) return [];
    const left = placeBinary(n.l, from, depth + 1, n.id), col = from + left.length;
    return [...left, { id: n.id, v: n.v, rank: n.rank, col, depth, up: parent }, ...placeBinary(n.r, col + 1, depth + 1, n.id)];
  }

  // ---------- pairing heap: { v, id, kids }, prvo dete je poslednje dodato ----------
  const link = (a, b) => { const [t, low] = b.v < a.v ? [b, a] : [a, b]; return { ...t, kids: [low, ...t.kids] }; };
  const pairingOf = (list) => list.map((x) => ({ ...x, kids: [] })).reduce((h, x) => (h ? link(h, x) : x), null);
  const firstPass = (kids) => { const out = []; for (let i = 0; i < kids.length; i += 2) out.push(i + 1 < kids.length ? link(kids[i], kids[i + 1]) : kids[i]); return out; };
  const pull = (root) => firstPass(root.kids).reduceRight((done, x) => (done ? link(x, done) : x), null);
  /** Šuma: svaki list ima svoju kolonu, a roditelj je iznad sredine svoje dece. */
  function placeForest(trees, gap = 0) {
    const out = []; let col = 0;
    const go = (n, depth, parent) => {
      const own = { id: n.id, v: n.v, depth, up: parent }; out.push(own);
      if (!n.kids.length) own.col = col++; else { const cols = n.kids.map((k) => go(k, depth + 1, n.id)); own.col = (cols[0] + cols.at(-1)) / 2; }
      return own.col;
    };
    trees.forEach((t, i) => { if (i) col += gap; go(t, 0, null); });
    return out;
  }

  // ---------- crtanje ----------
  const CW = 40, H = 23;
  /** Crta čvorove sa kolonom i dubinom, na sredini scene. */
  function drawNodes(nodes, { look = base, wires = () => "idle", note, y0 = 46, pitch = 48, room = 258 } = {}) {
    if (!nodes.length) return [];
    const cols = Math.max(...nodes.map((n) => n.col)) + 1, deep = Math.max(1, ...nodes.map((n) => n.depth)), step = Math.min(64, (W - 16) / cols), dy = Math.min(pitch, Math.floor(room / deep));
    const by = new Map(nodes.map((n) => [n.id, n])), x = (n) => (W - cols * step) / 2 + n.col * step + (step - CW) / 2 - (note ? 8 : 0), y = (n) => y0 + n.depth * dy;
    return nodes.flatMap((n) => [
      ...(n.up != null && by.has(n.up) ? [mark.link("w" + n.id, x(by.get(n.up)) + CW / 2, y(by.get(n.up)) + H, x(n) + CW / 2, y(n), { state: wires(n) })] : []),
      mark.cell(n.id, x(n), y(n), CW, H, String(n.v), { size: 15, state: look(n) }),
      ...(note ? [label("p" + n.id, x(n) + CW + 3, y(n) + 16, String(note(n)), { size: 12 })] : []),
    ]);
  }
  /** Stanja se računaju odmah: spiskovi iz kojih se čitaju se menjaju u sledećem koraku. */
  const frozen = (o) => {
    const all = [...(o.nodes ?? o.h), ...(o.b ?? [])], look = new Map(all.map((n) => [n.id, o.look(n)])), wires = new Map(all.map((n) => [n.id, o.wires?.(n) ?? "idle"]));
    return { ...o, look: (n) => look.get(n.id), wires: (n) => wires.get(n.id) };
  };
  const NOTE = "sivo: došli iz reda B";
  const HEIGHT = 380;
  const frameOf = (draw) => (f) => [...top(f.top, f.right), ...draw(f), ...(f.names ? [label("na", 8, 44, "A", { size: 12 }), label("nb", W - 20, 44, "B", { size: 12 })] : []), drawOut(f.out, 352), label("lg", W - 12, 352, NOTE, { anchor: "end", size: 12 })];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva reda postaju jedan", height: HEIGHT,
    lead: "Server B se gasi, a njegov red poslova prelazi na server A. Najhitniji i dalje mora da izađe prvi. Slika pokazuje koliko se zaista mora znati u trenutku spajanja, i šta ostane da se plati kasnije.",
    article: [
      ["Šta se traži", `
        <p>Red po važnosti sa četiri operacije: ${code("push")}, ${code("peek")}, ${code("pop")} i ${code("append")}, koja <b>ceo drugi red</b> pretoči u ovaj. Manji broj je hitniji. U unosu su dva reda, redom kojim su ubacivani, i broj vađenja posle spajanja.</p>
        <p>Spajanje redova se sreće kad se posao seli: server se gasi, nit koja je ostala bez posla preuzima tuđ, dva dela grafa se spajaju pa se spajaju i njihove ivice koje čekaju.</p>`],
      ["Zašto običnoj gomili to teško pada", `
        <p>${page("data_structures/binary_heap", "Binary heap")} nema veze, nego računa mesta: deca polja i su na 2i + 1 i 2i + 2. Zbog toga je mala i brza, ali se ne može nadovezati na drugu. Svaki pridošli element mora da dobije svoje mesto u nizu.</p>`],
      ["Ključno zapažanje", `
        <p>Posle spajanja se zna samo jedno novo: ko je prvi. A prvi je manji od dva dosadašnja prva, dakle <b>jedno poređenje</b>. Sve ostalo može da ostane kako jeste, ako struktura dozvoljava da se jedan red okači ispod drugog.</p>
        <p>To traži stablo u kom roditelj sme da ima <b>proizvoljno mnogo dece</b>. Pravilo je isto kao u gomili, nijedno dete nije manje od roditelja, ali se oblik ne propisuje.</p>`],
      ["Šta se odlaže", `
        <p>Okačeni redovi se gomilaju kao deca korena. Kad koren ode, svako dete je kandidat za novog prvog. Taj posao se ne može izbeći, ali može da se uradi tako da od sadašnjih kandidata sledeći put bude najviše polovina, zaokruženo naviše. Kako, pokazuje treća scena.</p>`],
    ],
    frames(input) {
      const a = items(input.a, "a"), b = items(input.b, "b"), n = a.length + b.length, f = [], all = [...a, ...b];
      const best = (l) => l.reduce((x, y) => (y.v < x.v ? y : x)), pa = best(a), pb = best(b), first = pb.v < pa.v ? pb : pa;
      const row = (list, y) => list.map((x, i) => ({ ...x, x: 60 + i * 56, y }));
      const two = [...row(a, 90), ...row(b, 190)], sort = [...all].sort((x, y) => x.v - y.v);
      f.push({ cells: two, names: true, look: (x) => (x === pa.id || x === pb.id ? "found" : "idle"), top: "dva reda, redom dolaska", right: "", say: `Red A ima ${count(a.length, "posao", "posla", "poslova")}, red B ${count(b.length, "posao", "posla", "poslova")}. Svaki za sebe zna ko je najhitniji: ${pa.v} u prvom, ${pb.v} u drugom.` });
      f.push({ cells: row(sort, 140), look: () => "compare", top: "prva pomisao: jedan uređen spisak", right: `prepisano: ${n}`, say: `Najsigurnije je sve složiti u jedan uređen spisak. Ali tada se prepiše svih ${n}, i oni koji neće izaći još dugo. Kad je u redovima po pola miliona poslova, prepiše se milion.` });
      f.push({ cells: two, names: true, look: (x) => (x === pa.id || x === pb.id ? "active" : "dim"), top: "šta zaista mora da se zna", right: "poređenja: 1", say: `Pita se samo ko sada izlazi prvi. To može da bude samo jedan od dva dosadašnja prva: ${pa.v} ili ${pb.v}. Manji je <b>${first.v}</b>. O svima ostalima ne mora ništa da se odluči.` });
      const A = pairingOf(a), B = pairingOf(b), all1 = link(A, B), low = all1.kids[0];
      f.push({ nodes: placeForest([all1]), look: (x) => (x.id === all1.id ? "found" : x.id === low.id ? "active" : base(x)), wires: (x) => (x.id === low.id ? "active" : "idle"), top: "jedan red se okači ispod drugog", right: "novih veza: 1", say: `Ako stablo sme da ima koliko god dece, spajanje je jedna veza: ${low.v} postaje dete od ${all1.v}, a sve što je bilo ispod njega ide sa njim. Veza znači samo „nije hitniji od“.` });
      const kids = new Set(all1.kids.map((k) => k.id));
      f.push({ nodes: placeForest(all1.kids), look: (x) => (kids.has(x.id) ? "compare" : "dim"), top: `${all1.v} izlazi`, right: `kandidata: ${kids.size}`, say: `Račun stiže pri vađenju. Kad ${all1.v} ode, sledeći je neko od njegove dece: kandidata je ${kids.size}. Ko samo ubacuje i spaja, može da ih ima skoro koliko i elemenata.` });
      const next = pull(all1), left = new Set(next.kids.map((k) => k.id).filter((id) => kids.has(id)));
      f.push({ nodes: placeForest([next]), look: (x) => (x.id === next.id ? "found" : left.has(x.id) ? "compare" : base(x)), top: `prvi je ${next.v}`, right: `ranijih kandidata odmah ispod: ${left.size}`, answer: answerOf(input), say: `Zato vađenje ne sme samo da nađe najmanjeg, nego mora i da <b>upamti nešto o ostalima</b>. Od ranijih kandidata, njih ${kids.size}, ${kids.size === 1 ? "nije ostao nijedan, jer je baš on novi prvi" : `odmah ispod novog prvog ostalo je ${left.size}, a drugi su pali dublje i sledeći put se i ne gledaju`}. Za unos iznad, ${answerOf(input).replace("izlazi:", "izlazi redom").replace("; ostaje:", ", a ostaje")}.` });
      return f;
    },
    draw(f) {
      if (f.cells) return [...top(f.top, f.right), ...(f.names ? [strong("na", 20, 114, "A"), strong("nb", 20, 214, "B")] : []), ...f.cells.map((c) => mark.cell(c.id, c.x, c.y, 46, 36, String(c.v), { size: 17, state: f.look(c.id) }))];
      return [...top(f.top, f.right), ...drawNodes(f.nodes, { look: f.look, wires: f.wires }), label("lg", W - 12, 364, NOTE, { anchor: "end", size: 12 })];
    },
  };

  // ---------- 1. BinaryHeap ----------
  const spot = (i) => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return { x: (k + 0.5) / 2 ** d, d }; };
  const drawHeap = (h, from, width, look) => {
    const X = (i) => from + spot(i).x * width - CW / 2, Y = (i) => 60 + spot(i).d * 62;
    return h.flatMap((n, i) => [...(i ? [mark.link("w" + n.id, X(up(i)) + CW / 2, Y(up(i)) + H, X(i) + CW / 2, Y(i))] : []), mark.cell(n.id, X(i), Y(i), CW, H, String(n.v), { size: 15, state: look(n, i) })]);
  };
  const binary = {
    id: "biblioteka", tab: "1. BinaryHeap", name: "BinaryHeap", file: "binary", title: "Pridošli moraju da nađu svoja mesta", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Gotova gomila iz standardne biblioteke. Pri spajanju se manji red dopiše na kraj većeg niza, a onda se mesta poprave.",
    pro: "Najbrži običan red: bez veza i bez zauzimanja memorije po elementu", con: "Spajanje dva jednaka reda dira sve pridošle elemente",
    article: [
      ["Ideja", `
        <p>${concept("binaryheap", "<code>BinaryHeap</code>")} drži najveći na vrhu, a ovde treba najmanji, pa je svaki element umotan u ${concept("reverse", "<code>Reverse</code>")}. Kako gomila radi iznutra, objašnjava ${page("data_structures/binary_heap", "Binary heap")}.</p>`],
      ["Šta radi append", `
        <p>U izvornom kodu biblioteke (Rust 1.91.1) su tri koraka: ako je drugi red veći, zamene se; manji se dopiše na kraj većeg; pa se popravi rep. Popravka bira jeftiniji od dva načina: ili diže jednog po jednog pridošlog, ili napravi celu gomilu iznova.</p>
        <p>Drugi način ima najviše oko 2 · n poređenja za sve elemente zajedno, pa je spajanje <b>O(n)</b>, a ne O(n log n). Ali ni ispod toga ne može: elementi su u dva odvojena niza, i bar manji mora da se prekopira.</p>`],
      ["Kad je ovo pravi izbor", `
        <ul><li><b>Redovi se spajaju retko.</b> Kao običan red je u merenju najbrži od tri.</li>
        <li><b>Mali red ulazi u veliki.</b> Tada se diže samo nekoliko pridošlih, i to je blizu jeftinog.</li>
        <li><b>Spajanje je na kraju posla</b>, na primer kad niti vrate svoje rezultate. Jedan prolaz kroz sve se tada ne primeti.</li></ul>`],
      ["Zamka", `
        <p>Spajanje petljom ${code("while let Some(x) = other.pop()")} vadi redom ono čiji redosled nikom ne treba, i troši O(log n) po elementu. ${code("append")} radi isto bez vađenja, i ostavi drugi red praznim ali upotrebljivim.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("append(&mut self, other: &mut Self)")} uzima drugi red po pozajmici, a ne po vrednosti. Memorija većeg niza ostaje, i koristi se dalje.</li>
        <li>${code("|Reverse(item)| item")} raspakuje omotač pravo u parametru zatvorenja.</li></ul>`],
    ],
    frames(input) {
      let a = heapOf(items(input.a, "a")), b = heapOf(items(input.b, "b")), total = 0; const f = [], out = [];
      const snap = (o) => f.push(frozen({ h: [...a], out: [...out], look: base, right: `poređenja: ${total}`, ...o }));
      snap({ b: [...b], names: true, top: "dva odvojena niza", hl: ["items: BinaryHeap<Reverse<T>>,"], say: `Red A levo, red B desno. Strelice su samo na slici: u memoriji su to dva niza, i dete se nalazi računanjem mesta.` });
      const swap = a.length < b.length; if (swap) [a, b] = [b, a];
      const start = a.length, tail = b.length, fresh = new Set(b.map((x) => x.id)); a = [...a, ...b];
      snap({ look: (n) => (fresh.has(n.id) ? "compare" : base(n)), top: "manji se dopiše iza većeg", right: `prekopirano: ${tail}`, hl: ["self.items.append(&mut other.items);"], say: `${swap ? "Red B je veći, pa se A dopisuje iza njega" : start === tail ? "Redovi su jednaki, pa se B dopisuje iza A" : "Red A je veći, pa se B dopisuje iza njega"}. Prekopira se ${count(tail, "element", "elementa", "elemenata")}, a mesta na koja su pali su slučajna: pravilo o roditelju i detetu tu još ne važi.` });
      if (fromScratch(start, tail)) {
        for (let i = (a.length >> 1) - 1; i >= 0; i--) total += sink(a, i);
        snap({ top: "gomila se pravi iznova", hl: ["self.items.append(&mut other.items);"], say: `Pridošlih je mnogo prema onima koji su već tu, pa biblioteka popravlja ceo niz odjednom, od poslednjeg roditelja ka vrhu. Za to je trebalo ${compared(total)}.` });
      } else for (let i = start; i < a.length; i++) {
        const x = a[i], c = rise(a, i); total += c;
        snap({ look: (n) => (n.id === x.id ? "active" : fresh.has(n.id) && a.indexOf(n) > i ? "compare" : base(n)), top: `na svoje mesto ide ${x.v}`, hl: ["self.items.append(&mut other.items);"], say: `${x.v} se poredi sa roditeljem i penje dok je manji: ${compared(c)}. ${i === start ? "Tako mora svaki pridošli, jedan po jedan." : i === a.length - 1 ? `Poslednji. Za spajanje je ukupno trebalo ${compared(total)}.` : `Čeka ih još ${a.length - 1 - i}.`}` });
      }
      for (let i = 0; i < input.pops; i++) {
        const x = a[0], last = a.pop(); let c = 0; out.push(x.v);
        if (a.length) { a[0] = last; c = sink(a, 0); } total += c;
        snap({ look: (n) => (a.length && n.id === last.id && last !== x ? "active" : base(n)), top: `izlazi ${x.v}`, hl: ["self.items.pop().map(|Reverse(item)| item)"], say: `Izlazi <b>${x.v}</b>. ${a.length ? `Na vrh dolazi poslednji iz niza, ${last.v}, i tone do svog mesta: ${compared(c)}.` : "Red je prazan."}` });
      }
      snap({ look: () => "seen", top: "kraj", answer: answerOf(input), hl: ["pub fn append(&mut self, other: &mut Self) {"], say: `Ukupno ${compared(total)}. Vađenja su ovde jeftina i ostaju jeftina, a spajanje je platilo za svakog pridošlog.` });
      return f;
    },
    draw: frameOf((f) => (f.b ? [...drawHeap(f.h, 10, 350, f.look), ...drawHeap(f.b, 400, 350, f.look)] : drawHeap(f.h, 0, W, f.look))),
  };

  // ---------- 2. leftist ----------
  const leftist = {
    id: "leftist", tab: "2. Leftist heap", name: "Leftist heap", file: "leftist", title: "Silazi se samo kraćom stranom", height: HEIGHT,
    time: "O(log n)", space: "O(n)",
    lead: "Binarno stablo u kom je desna ivica uvek kratka, a levo sme da bude duboko koliko hoće. Dva takva stabla se spajaju silazeći samo niz desne ivice.",
    pro: "O(log n) za svaku pojedinačnu operaciju, bez proseka i bez odloženog posla", con: "Svako ubacivanje je spajanje sa silaskom, a u čvoru stoje dve veze i još jedan broj",
    article: [
      ["Ideja", `
        <p>Koren je manji od dva korena. On ostaje gore, a <b>njegovo desno podstablo se spaja sa drugim stablom</b>, na isti način. Svaki korak siđe za jedan niz jednu od dve desne ivice, pa je posao najviše njihova zajednička dužina.</p>`],
      ["Zašto je desna ivica kratka", `
        <p>Uz čvor stoji ${code("rank")}: broj čvorova na njegovoj desnoj ivici. Pravilo je da levo dete nema manji rang od desnog; kad se to pri povratku pokvari, deca zamene strane.</p>
        <p>Ako čvor ima rang r, bar toliko imaju i svi putevi ispod njega, pa u stablu ima bar 2ʳ − 1 čvorova. Rang zato ne prelazi log₂(n + 1): za 50.000 elemenata najviše 15.</p>`],
      ["Ubacivanje i vađenje su isto to", `
        <p>${code("push")} spaja stablo sa stablom od jednog čvora. ${code("pop")} skine koren i spoji njegova dva deteta. Cela struktura ima samo jednu pravu operaciju.</p>`],
      ["Zamka: leva strana", `
        <p>Levo nema nikakve granice. Kad elementi stižu silazno, stablo je lanac ulevo, i rekurzivno oslobađanje bi prepunilo stack. Zato ${code("Drop")} ima petlju: levo dete se podigne iznad čvora, i tako dok levo ne ostane prazno.</p>`],
      ["Kad je ovo pravi izbor", `
        <p>Kad nijedna operacija ne sme da odskoči, a redovi se često spajaju. Pairing heap je u merenju brži, ali mu pojedinačno vađenje sme da traje O(n).</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Option<Box<Node<T>>>")} se u ${code("match")} raspakuje sa oba stabla odjednom, a ${code("a.or(b)")} pokriva sva tri slučaja u kojima je bar jedno prazno.</li>
        <li>${code("take()")} izvadi dete i ostavi ${code("None")}, pa čvor ni u jednom trenutku nema dva vlasnika.</li>
        <li>Rekurzija u ${code("merge")} je bezbedna, jer je duboka najviše koliko obe desne ivice zajedno.</li></ul>`],
    ],
    frames(input) {
      let a = leftistOf(items(input.a, "a")), b = leftistOf(items(input.b, "b")), total = 0; const f = [], out = [];
      const both = (x, y) => { const p = placeBinary(x, 0); return [...p, ...placeBinary(y, p.length + (x && y ? 1 : 0))]; };
      const snap = (o) => f.push(frozen({ out: [...out], look: base, right: `poređenja: ${total}`, ...o }));
      /** Spaja x i y; pri `detail` je svaki korak silaska svoj kadar. */
      const join = (x, y, detail, hl) => {
        const nodes = both(x, y), kept = new Set(); let steps = 0, swaps = 0;
        const res = meld(x, y, (s) => {
          if (s.swapped) return void swaps++;
          if (s.rest) { if (detail && steps) snap({ nodes, look: (n) => (kept.has(n.id) ? "found" : n.id === s.rest.id ? "active" : base(n)), top: "jedna desna strana je prazna", hl: ["(a, b) => return a.or(b),"], say: `Desno od ${[...kept].length ? nodes.find((n) => n.id === [...kept].at(-1)).v : ""} nema više nikoga, pa tu dolazi ${s.rest.v} sa svime ispod sebe. Silazak je gotov.` }); return; }
          steps++; total++; kept.add(s.t.id);
          if (detail) snap({ nodes, look: (n) => (n.id === s.t.id ? "found" : kept.has(n.id) ? "found" : n.id === s.low.id ? "active" : base(n)), top: "silazak niz desne ivice", hl: ["top.right = Self::merge(top.right.take(), Some(low));"], say: `Porede se ${Math.min(s.t.v, s.low.v)} i ${Math.max(s.t.v, s.low.v)}. ${s.t.v} ostaje gore, a ${s.low.v} se dalje spaja sa njegovom <b>desnom</b> stranom. ${steps === 1 ? "Leva strana se i ne gleda." : ""}` });
        });
        return { res, steps, swaps };
      };
      snap({ nodes: both(a, b), names: true, top: "dva stabla nagnuta ulevo", hl: ["rank: u32,"], say: "Red A levo, red B desno. Desno od svakog čvora piše njegov rang: koliko ima čvorova kad se ide samo desno. Levo dete nikad nema manji rang od desnog." });
      const first = join(a, b, true); a = first.res;
      snap({ nodes: placeBinary(a, 0), top: "spojeno", hl: ["if Self::rank(&top.left) < Self::rank(&top.right) {"], say: `Pri povratku naviše se rangovi ponovo izračunaju. ${first.swaps ? `Gde je desno postalo duže od levog, deca su zamenila strane, broj puta: ${first.swaps}.` : "Nigde desno nije postalo duže od levog, pa se strane ne menjaju."} Poređenja je bilo ${first.steps}, koliko i koraka niz desne ivice.` });
      for (let i = 0; i < input.pops; i++) {
        const x = a, { l, r } = x; out.push(x.v);
        const { res, steps } = join(l, r, false); a = res;
        snap({ nodes: placeBinary(a, 0), look: (n) => (n.id === a?.id ? "found" : base(n)), top: `izlazi ${x.v}`, hl: ["self.root = Self::merge(node.left, node.right);"], say: `Izlazi <b>${x.v}</b>. ${l && r ? `Ostaju njegova dva deteta, ${l.v} i ${r.v}, i spoje se kao i dva reda: ${compared(steps)}.` : l ? `Imao je samo levo dete, ${l.v}, i ono postaje koren.` : "Red je prazan."}` });
      }
      snap({ nodes: placeBinary(a, 0), look: () => "seen", top: "kraj", answer: answerOf(input), hl: ["pub fn append(&mut self, other: &mut Self) {"], say: `Ukupno ${compared(total)}. Spajanje i vađenje su ista operacija, i nijedna ne može da bude duža od dve desne ivice.` });
      return f;
    },
    draw: frameOf((f) => drawNodes(f.nodes, { look: f.look, note: (n) => n.rank, y0: 52 })),
  };

  // ---------- 3. pairing ----------
  const pairing = {
    id: "pairing", tab: "3. Pairing heap", name: "Pairing heap", file: "pairing", title: "Okači odmah, uredi tek kad neko izlazi", height: HEIGHT, best: true,
    time: "O(log n) amortizovano", space: "O(n)",
    lead: "Spajanje i ubacivanje su jedno poređenje i jedna veza. Kad koren izađe, njegova deca se spoje u dva prolaza: prvo susedni po dvoje, pa svi parovi od poslednjeg ka prvom.",
    pro: "Spajanje je jedno poređenje, ma koliki redovi bili; jedna jedina pomoćna funkcija, i nijedan broj za održavanje", con: "Pojedinačno vađenje sme da traje O(n); elementi su razbacani po memoriji, pa je kao običan red sporiji od BinaryHeap",
    article: [
      ["Ideja", `
        <p>Čvor ima proizvoljno mnogo dece, i jedino pravilo je da nijedno nije manje od roditelja. ${code("link")} poredi dva korena i veći okači ispod manjeg. ${code("push")} je ${code("link")} sa stablom od jednog čvora, a ${code("append")} je ${code("link")} dva cela reda.</p>`],
      ["Vađenje: dva prolaza", `
        <p>Kad koren ode, ostane spisak njegove dece.</p>
        <ol><li><b>Prvi prolaz</b>, sleva nadesno: prvo i drugo dete se spoje, treće i četvrto, i tako dalje. Stabala je sada upola manje.</li>
        <li><b>Drugi prolaz</b>, zdesna nalevo: poslednji par se spoji sa pretposlednjim, rezultat sa onim pre njega, i tako do prvog.</li></ol>
        <p>Ako korenu ostane d dece, to je ukupno d − 1 poređenje. Manje i ne može: svako dete osim jednog mora bar jednom da izgubi.</p>`],
      ["Zašto se to isplati", `
        <p>Vađenje posle n ubacivanja sme da ima n − 1 kandidata. Ali u prvom prolazu svaki drugi nestane iz spiska, pa od nekadašnje braće najviše polovina (zaokruženo naviše) završi odmah ispod novog korena. Test ${code("first_pop_pays_for_the_pushes")}: posle 1.000 ubacivanja uzlaznim redom prvo vađenje ima 998 poređenja, drugo najviše 500, a svih hiljadu zajedno manje od 14.000.</p>
        <p>Dokazano je da je vađenje O(log n) amortizovano. Zašto jedan prolaz nije dovoljan, vidi se u tabu „Dublje“.</p>`],
      ["Šta znači amortizovano", `
        <p>Zbir je ograničen, a pojedinačna operacija nije. Red u koji je ubačeno milion elemenata, a ništa nije vađeno, prvo vađenje plaća sa milion koraka. Ako neko u tom trenutku čeka odgovor, to se oseti; tada je bolji leftist heap.</p>`],
      ["Zamka: duboko stablo", `
        <p>Kad elementi stižu silazno, svaki nov je manji od korena i postane novi koren. Stablo je tada lanac dubok koliko ima elemenata. Rust bi ga sam oslobađao rekurzivno, dete iz roditelja, i sa milion elemenata program padne uz ${code("has overflowed its stack")}. Zato postoji ${code("Drop")} sa petljom; slika je u tabu „Dublje“, a test ${code("deep_trees_are_freed_without_recursion")} oslobodi milion čvorova i prebroji ih.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Prvo dete i sledeći brat.</b> Umesto ${code("Vec")}-a dece, čvor ima dve veze: ka prvom detetu i ka sledećem bratu. Okačiti novo dete je tada izmena dve veze.</li>
        <li><b>Spisak parova se gradi unazad.</b> Svaki gotov par ide na početak, pa je na kraju prvi baš poslednji par. Drugi prolaz zato ide zdesna nalevo, a ne treba ni ${code("Vec")} ni veza unazad.</li>
        <li>${code("let root = *self.root.take()?")} premesti ceo čvor iz ${code("Box")}-a, pa se iz njega mogu odvojeno uzeti ${code("child")} i ${code("item")}. To sme jer ${code("Drop")} ima samo ${code("PairingHeap")}, a ne i ${code("Node")}.</li></ul>`],
    ],
    frames(input) {
      const A = pairingOf(items(input.a, "a")), B = pairingOf(items(input.b, "b")), f = [], out = []; let total = 1, told = false;
      const snap = (o) => f.push(frozen({ out: [...out], look: base, right: `poređenja: ${total}`, ...o }));
      snap({ nodes: placeForest([A, B], 0.5), names: true, right: "poređenja: 0", top: "dva stabla", hl: ["child: Link<T>,"], say: `Red A levo, red B desno. Svako ubacivanje je bilo jedno poređenje sa korenom: veći se okači ispod manjeg, kao prvo dete. Koren A ima ${count(A.kids.length, "dete", "deteta", "dece")}, koren B ${B.kids.length}.` });
      let root = link(A, B); const low = root.kids[0];
      snap({ nodes: placeForest([root]), look: (n) => (n.id === root.id ? "found" : n.id === low.id ? "active" : base(n)), wires: (n) => (n.id === low.id ? "active" : "idle"), top: "spajanje: jedno poređenje", hl: ["(Some(a), Some(b)) => Some(Self::link(a, b)),"], say: `Porede se samo dva korena. ${low.v} nije hitniji od ${root.v}, pa postaje njegovo prvo dete, sa svime ispod sebe. To je <b>celo spajanje</b>, i ne zavisi od toga koliko je elemenata u redovima.` });
      for (let i = 0; i < input.pops; i++) {
        const { v, kids } = root, d = kids.length; out.push(v);
        if (!d) { root = null; snap({ nodes: [], top: `izlazi ${v}`, hl: ["Some(root.item)"], say: `Izlazi <b>${v}</b>. Nije imao dece, pa je red prazan.` }); continue; }
        const set = new Set(kids.map((k) => k.id));
        snap({ nodes: placeForest(kids), look: (n) => (set.has(n.id) ? "compare" : "dim"), top: `izlazi ${v}`, hl: ["let mut rest = root.child;"], say: `Izlazi <b>${v}</b>. ${d === 1 ? `Imao je samo jedno dete, ${kids[0].v}, i ono je novi koren bez ijednog poređenja.` : `Ostaju njegova deca bez roditelja, njih ${d}: ${kids.map((k) => k.v).join(", ")}. Svako može da bude sledeći.`}` });
        if (d === 1) { root = kids[0]; continue; }
        const pairs = firstPass(kids), heads = new Set(pairs.map((k) => k.id)), hung = new Set(pairs.filter((p, j) => 2 * j + 1 < d).map((p) => p.kids[0].id)); total += hung.size;
        const what = kids.flatMap((k, j) => (j % 2 ? [] : kids[j + 1] ? [`${k.v} i ${kids[j + 1].v}`] : []));
        const detail = !told; told = true;
        if (detail || pairs.length > 1) snap({ nodes: placeForest(pairs), look: (n) => (heads.has(n.id) ? "active" : hung.has(n.id) ? "compare" : base(n)), wires: (n) => (hung.has(n.id) ? "active" : "idle"), top: "prvi prolaz: po dvoje, sleva nadesno", hl: ["a = Self::link(a, b);"], say: `${detail ? "Prvi prolaz spaja susedne: " : "Prvi prolaz: "}${what.join("; ")}.${d % 2 ? ` ${kids.at(-1).v} nema para i ostaje sam.` : ""} ${pairs.length === 1 ? "To je bio jedini par, pa je red već opet jedno stablo." : `Stabala je sada ${pairs.length} umesto ${d}.`}` });
        else if (pairs.length === 1) snap({ nodes: placeForest(pairs), look: (n) => (n.id === pairs[0].id ? "found" : base(n)), wires: (n) => (hung.has(n.id) ? "active" : "idle"), top: `prvi je ${pairs[0].v}`, hl: ["a = Self::link(a, b);"], say: `Samo jedan par, ${what[0]}. Manji je ${pairs[0].v}, i on je novi koren.` });
        let done = pairs.pop();
        while (pairs.length) {
          const p = pairs.pop(), lost = done, joined = link(p, lost), hang = joined.kids[0]; done = joined; total++;
          if (!detail && pairs.length) continue;
          snap({ nodes: placeForest([...pairs, done]), look: (n) => (n.id === done.id ? (pairs.length ? "active" : "found") : n.id === hang.id ? "compare" : base(n)), wires: (n) => (n.id === hang.id ? "active" : "idle"), top: "drugi prolaz: od poslednjeg ka prvom", hl: ["Some(done) => Self::link(pair, done),"], say: `${detail ? `Spajaju se ${p.v} i ono što je do sada skupljeno, ${lost.v}: gore ostaje ${done.v}.` : "Drugi prolaz spoji sve parove, od poslednjeg ka prvom."} ${pairs.length ? `Preostalo stabala: ${pairs.length + 1}.` : `Novi koren je <b>${done.v}</b>. Odmah ispod njega je od nekadašnje braće ostalo ${done.kids.filter((k) => set.has(k.id)).length}, a bilo ih je sa njim ${d}.`}` });
        }
        root = done;
      }
      snap({ nodes: root ? placeForest([root]) : [], look: () => "seen", top: "kraj", answer: answerOf(input), hl: ["pub fn append(&mut self, other: &mut Self) {"], say: `Ukupno ${compared(total)} posle punjenja, od toga samo jedno za spajanje. Sve ostalo su platila vađenja, i svako je usput uredilo deo onih koji ostaju.` });
      return f;
    },
    draw: frameOf((f) => drawNodes(f.nodes, { look: f.look, wires: f.wires, y0: 52 })),
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata",
    layouts: [["spajanje", "spajanje dva reda i jedno vađenje"], ["skupljanje", "mnogo malih redova u jedan"], ["red", "običan red"], ["sve", "svi uđu, pa svi izađu"]],
    benchNote: "Nanosekunde. <b>Spajanje</b>: dva reda od po n / 2, koja su već radila, spoje se i izvadi se jedan element; vreme je za to dvoje zajedno. <b>Mnogo malih redova</b>: redovi od po 16 elemenata se spajaju dva po dva dok ne ostane jedan, pa izađe 16; vreme po elementu. <b>Običan red</b>: stalno čeka n, izlazi najraniji i ulazi kasniji; vreme za taj par. <b>Svi uđu, pa svi izađu</b>: po elementu. Elementi su <code>u64</code>. Medijana do 9 krugova, <code>cargo run --release</code>, svako merenje u novom procesu; punjenje i oslobađanje se ne mere. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: pairing heap",
    verdict(bench, num) {
      const K = 1000, B = 100000, M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${r(other / mine)} puta brže` : mine / other >= 1.1 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const cols = [["binary", "BinaryHeap"], ["leftist", "leftist heap"], ["pairing", "pairing heap"]];
      const join = at(bench.spajanje, B), small = at(bench.spajanje, K), many = at(bench.skupljanje, B), queue = at(bench.red, B), big = at(bench.red, M), all = at(bench.sve, B), mem = at(bench.memorija, M);
      const row = (name, x, show = t) => `<tr><td>${name}</td>${cols.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      const lost = compare.layouts.slice(0, 2).flatMap(([key, name]) => bench[key].filter((x) => x.binary * 1.1 < x.pairing).map((x) => `„${name}“, n = ${num(x.n)} (${t(x.binary)} prema ${t(x.pairing)})`));
      // Koliko parova „izađi pa uđi“ poništi ono što je jedno spajanje uštedelo.
      const even = Math.round((join.binary - join.pairing) / (queue.pairing - queue.binary) / 100) * 100;
      return `<p>Posao je red koji se spaja sa drugim redom, i tu je razlika u složenosti: jedno poređenje umesto O(n). Dva reda sa ukupno ${num(B)} elemenata se spoje i daju prvog za ${t(join.pairing)}; ${code("BinaryHeap")} za to troši ${t(join.binary)}, a leftist heap ${t(join.leftist)}. Pairing heap ovde radi ${versus(join.pairing, join.binary)} od gomile iz biblioteke i ${versus(join.pairing, join.leftist)} od leftist heap-a.</p>
        <table><thead><tr><th>n = ${num(B)}</th>${cols.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${row("spajanje i jedno vađenje", join)}${row("mnogo malih redova, po elementu", many)}${row("običan red, izađe pa uđe", queue)}${row("svi uđu, pa izađu, po elementu", all)}${row(`bajtova po elementu, n = ${num(M)}`, mem, r)}</tbody></table>
        <ul><li><b>Gde gubi, običan red:</b> bez spajanja je pairing heap ${versus(queue.pairing, queue.binary)} od ${code("BinaryHeap")}-a na ${num(B)} elemenata (${t(queue.pairing)} prema ${t(queue.binary)}), i ${versus(big.pairing, big.binary)} na ${num(M)}. Tu razlika raste, jer je svaki čvor zaseban komad na heap-u.</li>
        <li><b>Koliko često mora da se spaja:</b> po ovim brojkama, jedno spajanje na ${num(B)} elemenata uštedi onoliko koliko se izgubi na oko ${num(even)} parova „izađe pa uđe“. Ko spaja ređe od toga, bolje prolazi sa ${code("BinaryHeap")}-om i njegovim ${code("append")}.</li>
        <li><b>Mali redovi:</b> na ${num(K)} elemenata je spajanje ${versus(small.pairing, small.binary)} od ${code("BinaryHeap")}-a. ${lost.length ? `${code("BinaryHeap")} pobeđuje i u spajanju za ${lost.join("; ")}.` : "U spajanju pairing heap ne gubi ni na jednoj merenoj veličini."}</li>
        <li><b>Prema leftist heap-u:</b> on ima bolju granicu za jednu operaciju, O(log n) svaki put, a pairing heap samo u zbiru. Izabran je ipak pairing, jer se red ocenjuje po ukupnom poslu, a tu je granica ista. Običan red mu traje ${t(queue.pairing)} prema ${t(queue.leftist)}. Ako nijedno vađenje ne sme da odskoči, izbor je obrnut.</li>
        <li><b>Memorija:</b> pairing heap traži ${r(mem.pairing)} bajta po elementu od 8 bajtova, a gomila u nizu ${r(mem.binary)}. Alokator uz svaki zaseban čvor dodaje i nešto svoje, što ovde nije uračunato.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U prvom rasporedu linija ${code("BinaryHeap")}-a raste skoro srazmerno broju elemenata, a druge dve mnogo sporije. Kod pairing heap-a skoro sve vreme odlazi na vađenje, a ne na spajanje: samo spajanje je jedno poređenje.</p>
        <p>U trećem i četvrtom se vidi druga strana. Broj poređenja je kod sva tri sličnog reda, ali gomila u nizu ide po zbijenoj memoriji, a druge dve strukture sa čvora na čvor, i svaki element jednom zauzmu i jednom oslobode.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>posao</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>jedan red, bez spajanja</td><td>${code("BinaryHeap")}</td></tr>
        <tr><td>povremeno mali red ulazi u veliki</td><td>${code("BinaryHeap::append")}</td></tr>
        <tr><td>veliki redovi se stalno spajaju</td><td>pairing heap</td></tr>
        <tr><td>isto, a svako vađenje mora da bude kratko</td><td>leftist heap</td></tr>
        <tr><td>važnost elementa se menja dok čeka</td><td>${page("data_structures/indexed_heap", "Indexed heap")}</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>BinaryHeap</th><th>leftist heap</th><th>pairing heap</th></tr></thead><tbody>
        <tr><td>broj elemenata, ${code("len()")}</td><td>već postoji</td><td>brojač, sabira se pri spajanju</td><td>brojač, sabira se pri spajanju</td></tr>
        <tr><td>element postaje hitniji dok čeka</td><td>još jedan zapis, stari se kasnije baci</td><td>veza ka roditelju i popravka rangova</td><td>iseci podstablo i spoji ga sa korenom; treba veza unazad</td></tr>
        <tr><td>ispiši sve, bez reda</td><td>${code("iter()")} kroz niz</td><td>obilazak bez rekurzije</td><td>obilazak bez rekurzije</td></tr>
        <tr><td>napravi od gotovog spiska</td><td>${code("from")}, O(n)</td><td>spajanje dva po dva, O(n)</td><td>n puta ${code("push")}, O(n)</td></tr>
        <tr><td>jedno vađenje najviše toliko i toliko</td><td>O(log n)</td><td>O(log n)</td><td>ne može, samo u zbiru</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Binomna gomila.</b> Šuma stabala veličine 1, 2, 4, 8..., a spajanje je kao sabiranje binarnih brojeva, sa prenosom. I ona ima O(log n) za svaku operaciju, kao leftist heap, uz više koda. Nije merena ovde.</li>
        <li><b>Skew heap.</b> Leftist heap bez ranga: strane se menjaju uvek. Čvor je manji, a granica postaje amortizovana. Nije meren ovde.</li>
        <li><b>Fibonačijeva gomila.</b> Približavanje roka joj je O(1) amortizovano, ali čvor nosi više veza i oznaka. Nije merena ovde.</li>
        <li><b>Čvorovi u jednom nizu</b>, kao u ${page("rust_patterns/arena_indices", "Arena indices")}. Memorija se ne bi zauzimala za svaki element posebno, ali bi spajanje dva reda tražilo da se jedan niz prepiše u drugi, dakle O(n), osim ako svi redovi dele isti niz.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const fan = () => ({ v: 1, id: "a0", kids: [2, 3, 4, 5, 6, 7, 8, 9].map((v) => ({ v, id: "a" + (v - 1), kids: [] })) });
  const onePass = (root) => root.kids.reduce((done, x) => (done ? link(done, x) : x), null);
  const tiny = () => { const n = (v, ...kids) => ({ v, id: "a" + v, kids }); return [n(10, n(20, n(40)), n(30))]; };
  /** Isti koraci kao u `Drop`: spisak je `next` lanac, a na početku je čvor koji se obrađuje. */
  function freeing() {
    const row = tiny(), gone = [], f = [];
    const snap = (o) => f.push({ nodes: placeForest(row, 0.4), at: row[0]?.id, gone: [...gone], ...o });
    snap({ say: "Red od četiri elementa. Rekurzivno oslobađanje bi iz 10 ušlo u 20, pa u 40, i svaki započeti čvor bi čekao na stack-u. Petlja drži samo jednu vezu: ka čvoru koji je na redu." });
    let told = false;
    while (row.length) {
      const n = row[0];
      if (n.kids.length) {
        const kid = n.kids.shift(); row.unshift(kid);
        snap({ say: `${n.v} ima dete, pa se prvo dete, ${kid.v}, <b>izvuče ispred njega</b>. ${told ? `Sada je ${kid.v} na redu.` : `Roditelj mu postane sledeći u spisku, dakle upiše se u vezu koja je do tada vodila ka bratu. Nova memorija nije potrebna.`}` });
        told = true;
      } else { row.shift(); gone.push(n.v); snap({ say: `${n.v} nema dece, pa se oslobađa. ${row.length ? `Na redu je ${row[0].v}.` : "Spisak je prazan i posao je gotov. Svaka veza je pređena jednom, a dubina stabla nije bila važna."}` }); }
    }
    return f;
  }
  const figures = {
    "Zašto dva prolaza": {
      label: "Koren 1 izlazi, a imao je osmoro dece", height: 280,
      frames() {
        const start = fan(), one = onePass(start), one2 = onePass(one), two = pull(start), two2 = pull(two);
        const c = (n) => n.kids.length - 1;
        return [
          { nodes: placeForest([start]), top: "pre vađenja", say: "Osmoro dece istog korena. Kad 1 izađe, treba od njih napraviti jedno stablo. Najmanje je sedam poređenja, kako god da se radi. Pitanje je kakvo stablo ostane." },
          { nodes: placeForest([one]), root: one.id, top: "jedan prolaz, sleva nadesno", right: `poređenja: ${c(start)}`, say: `Najprostije: jedan prolaz koji pamti najmanjeg i kači ostale ispod njega. Prvi je 2, i <b>svi ostali su opet njegova deca</b>, njih ${one.kids.length}.` },
          { nodes: placeForest([one2]), root: one2.id, top: "jedan prolaz, i drugo vađenje", right: `poređenja: ${c(start) + c(one)}`, say: `Sledeće vađenje zato opet pregleda skoro sve, i opet ostavi istu sliku. Za n elemenata je to O(n) po vađenju, isto kao niz bez ikakvog reda.` },
          { nodes: placeForest([two]), root: two.id, top: "dva prolaza", right: `poređenja: ${c(start)}`, say: `Isti početak, ali prvo po dvoje, pa od poslednjeg para ka prvom. Poređenja je isto toliko, ${c(start)}, a koren sada ima samo ${count(two.kids.length, "dete", "deteta", "dece")}.` },
          { nodes: placeForest([two2]), root: two2.id, top: "dva prolaza, i drugo vađenje", right: `poređenja: ${c(start) + c(two)}`, say: `Drugo vađenje je sada jeftino: ukupno ${c(start) + c(two)} prema ${c(start) + c(one)}. Poređenja iz prvog vađenja nisu bačena, nego su ostala zapisana u obliku stabla.` },
        ];
      },
      draw: (f) => { const under = new Set(f.nodes.filter((n) => n.depth === 1).map((n) => n.id)); return [...top(f.top, f.right), ...drawNodes(f.nodes, { room: 200, look: (n) => (n.id === f.root ? "found" : under.has(n.id) ? "compare" : "idle") })]; },
    },
    "Oslobađanje bez rekurzije": {
      label: "Šta radi Drop, korak po korak", height: 250,
      frames: freeing,
      draw: (f) => [...top(f.nodes.length ? "na redu je prvi u spisku" : "sve je oslobođeno", ""), ...drawNodes(f.nodes, { room: 130, look: (n) => (n.id === f.at ? "active" : "idle") }), label("gone", 8, 236, `oslobođeno: ${f.gone.length ? f.gone.join(", ") : "ništa"}`)],
    },
  };
  const deep = {
    title: "Pairing heap: posao se odlaže, ali ne ponavlja", figures,
    article: [
      ["Čemu služi", `
        <p>Za redove koji se <b>spajaju</b>: raspoređivač koji preuzima tuđe poslove, simulacija u kojoj se dva dela sistema povežu, algoritmi nad grafom u kojima se spajaju grupe čvorova zajedno sa svojim ivicama. Za sve ostale redove prva pomisao ostaje ${concept("binaryheap", "<code>BinaryHeap</code>")}.</p>`],
      ["Zašto dva prolaza", `
        <p>Naći najmanjeg među d dece uvek košta d − 1 poređenje. Razlika je u tome šta od tih poređenja ostane upamćeno. Ko ih sve potroši na jednog pobednika, o ostalima ne zna ništa novo. U parovima svako poređenje kaže nešto o dvoje koji dotad nisu bili poređeni, i to ostane u stablu.</p>
        <p>Drugi prolaz ide od poslednjeg ka prvom. Deca se dodaju na početak, pa su na kraju spiska najstarija.</p>`],
      ["Oslobađanje bez rekurzije", `
        <p>Rust oslobađa ${code("Box")} tako što prvo oslobodi ono što je u njemu. Za lanac od milion čvorova to je milion ugnježdenih poziva, i program padne pri izlasku iz bloka, u redu u kom ne piše ništa. Ista zamka čeka svaku strukturu od ${code("Box")}-ova: ${concept("povezana-lista", "listu")}, stablo koje je slučajno postalo lanac, i leftist heap iz druge scene.</p>
        <p>Petlja iz ${code("Drop")} koristi veze koje čvorovi već imaju. Svaki korak ili skine jedno dete sa čvora ili oslobodi čvor bez dece, pa ih je za n čvorova ukupno 2n − 1.</p>`],
      ["Šta se dokazano zna", `
        <p>Strukturu su objavili Fredman, Sedgewick, Sleator i Tarjan 1986. godine, kao jednostavniju zamenu za Fibonačijevu gomilu, i dokazali O(log n) amortizovano za vađenje. Dokaz je srodan onom za ${page("data_structures/splay_tree", "splay tree")}: ako se prvo dete čita kao levo, a sledeći brat kao desno, pairing heap je binarno stablo, a dva prolaza liče na njegovo dizanje po dva nivoa.</p>`],
      ["Analogija", `
        <p>Dve firme se spajaju. Dva direktora se dogovore ko je glavni, i drugi mu postane podređen, sa celim svojim odeljenjem: jedan razgovor. Kad glavni ode, njegovi direktno podređeni se prvo dogovaraju po dvoje, pa pobednici redom. Niko ne razgovara sa ljudima iz odeljenja.</p>`],
      ["Kako se implementira", `
        <ol><li>Napiši ${code("link")}: poredi dva korena, i veći upiši kao prvo dete manjeg.</li>
        <li>${code("push")} i ${code("append")} su po jedan ${code("link")}.</li>
        <li>U ${code("pop")} rastavi spisak dece, spoji po dvoje, i gotove parove slaži unazad. Drugi prolaz tada samo čita taj spisak.</li>
        <li>Pazi na ${code("next")}: koren koji je izašao iz spiska braće ne sme da ga zadrži. Zato ga ovde čita uvek ${code("take()")}.</li>
        <li>Napiši ${code("Drop")} pre prvog merenja, i testiraj ga na silaznom ulazu.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> spajanje ne zavisi od veličine redova.</li>
        <li><b>Za:</b> sve je izvedeno iz jedne funkcije od desetak redova; nema rangova ni boja koje mogu da se pokvare.</li>
        <li><b>Protiv:</b> svaki element je posebno zauzet komad memorije, i to se u običnom redu plaća stalno.</li>
        <li><b>Protiv:</b> prvo vađenje posle mnogo ubacivanja je O(n), i dolazi baš kad neko čeka odgovor.</li></ul>`],
      ["Veze sa drugim strukturama", `
        <ul><li><b>${page("data_structures/binary_heap", "Binary heap")}</b>: isto pravilo o roditelju i detetu, a oblik je propisan, pa veze nisu potrebne.</li>
        <li><b>${page("data_structures/indexed_heap", "Indexed heap")}</b>: kad se važnost menja dok element čeka.</li>
        <li><b>${page("data_structures/splay_tree", "Splay tree")}</b>: isti način plaćanja, skup korak usput popravi oblik.</li>
        <li><b>${page("data_structures/union_find", "Union-Find")}</b>: i tamo se dve grupe spoje jednom vezom između korena.</li></ul>`],
    ],
  };

  LC.start({
    title: "Pairing heap", group: "Queues", home: "data_structures/index.html", strict: true, date: "2026-12-30",
    summary: "Red po važnosti koji se sa drugim redom spaja jednim poređenjem: veći koren postane dete manjeg. Posao se plaća pri vađenju, kad se deca spoje u dva prolaza.",
    input: {
      fields: [{ id: "a", label: "red A", size: 18 }, { id: "b", label: "red B", size: 18 }, { id: "pops", label: "vadi posle spajanja", size: 2 }],
      presets: [
        { label: "Dva reda slične veličine", values: { a: "50 60 20 30", b: "10 45 80 25 90", pops: "3" } },
        { label: "Mali red ulazi u veliki", values: { a: "15 40 25 60 35 50", b: "20 10", pops: "2" } },
        { label: "Silazno: stablo je lanac", values: { a: "50 40 30 20", b: "55 45 35 25", pops: "2" } },
        { label: "Uzlazno: koren ima svu decu", values: { a: "10 20 30 40 50 60", b: "15 25 35", pops: "3" } },
        { label: "Jednaki elementi", values: { a: "30 30 10", b: "10 30 20", pops: "4" } },
      ],
      parse(v) {
        const read = (text, name) => {
          const list = text.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s) || Number(s) < 1) throw new Error("Elementi su celi brojevi od 1 do 99."); return Number(s); });
          if (list.length < 2 || list.length > 6) throw new Error(`Za prikaz red ${name} treba da ima od 2 do 6 elemenata.`);
          return list;
        };
        const a = read(v.a, "A"), b = read(v.b, "B"), pops = Number(v.pops.trim()), most = Math.min(4, a.length + b.length);
        if (!Number.isInteger(pops) || pops < 1 || pops > most) throw new Error(`Broj vađenja je od 1 do ${most}.`);
        return { a, b, pops };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), high = rnd() < 0.2 ? 5 : 99, order = rnd();
        const make = () => { const l = Array.from({ length: 2 + below(5) }, () => 1 + below(high)); return order < 0.2 ? sorted(l) : order < 0.4 ? sorted(l).reverse() : l; };
        const a = make(), b = make();
        return { a, b, pops: 1 + below(4) };
      },
      /** Nezavisno od scena: izlazi onaj od kog je manjih manje od broja vađenja, a jednaki se broje redom. */
      valid({ a, b, pops }, ans) {
        const left = [...a, ...b], out = [];
        for (let i = 0; i < pops; i++) out.push(...left.splice(left.indexOf(Math.min(...left)), 1));
        const rest = []; while (left.length) rest.push(...left.splice(left.indexOf(Math.min(...left)), 1));
        return ans === `izlazi: ${out.join(" ")}; ostaje: ${rest.join(" ") || "ništa"}`;
      },
    },
    scenes: [task, binary, leftist, pairing],
    compare,
    deep,
  });
})();
