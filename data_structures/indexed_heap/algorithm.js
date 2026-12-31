// Indexed heap: gomila koja za svaki ključ zna gde je, pa mu rok menja na licu mesta. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const LETTERS = "abcdefgh", MOST = 14, HIGH = 99;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;

  // ---------- operacije i odgovor ----------
  // Operacija je { set: ključ, due }, { del: ključ } ili { pop: true }. Ključ je broj, a na slici slovo.
  const L = (k) => LETTERS[k];
  const pair = (e) => `${L(e.k)} ${e.d}`;
  const less = (a, b) => a.d - b.d || a.k - b.k;
  const opText = (o) => (o.pop ? "−" : o.del != null ? `−${L(o.del)}` : `${L(o.set)}:${o.due}`);
  const listOf = (a) => (a.length ? a.map(pair).join(", ") : "ništa");
  const answerOf = (out, rest) => `izašlo: ${listOf(out)}; čeka: ${listOf([...rest].sort(less))}`;
  /** Tačan ishod, bez ijedne strukture: spisak koji se svaki put uredi. */
  function outcome(ops) {
    let now = []; const out = [];
    for (const o of ops) {
      if (o.pop) out.push(now.sort(less).shift());
      else { const k = o.set ?? o.del; now = now.filter((e) => e.k !== k); if (o.set != null) now.push({ k, d: o.due }); }
    }
    return { out, rest: now };
  }
  const answer = (ops) => { const { out, rest } = outcome(ops); return answerOf(out, rest); };
  const keysOf = (ops) => [...new Set(ops.filter((o) => o.set != null).map((o) => o.set))].sort((a, b) => a - b);

  // ---------- gomila sa evidencijom ----------
  const up = (i) => (i - 1) >> 1;
  /** Isti put kao `repair` u Rustu; `see` se zove pre svake odluke i na kraju. */
  function repair(h, at, see = () => {}) {
    const start = at, item = h[at];
    while (at > 0) {
      const p = up(at), stop = less(h[p], item) <= 0;
      see("up", { at, other: p, stop, item });
      if (stop) break;
      [h[at], h[p]] = [h[p], h[at]]; at = p;
    }
    while (at >= start) {
      const kids = [2 * at + 1, 2 * at + 2].filter((i) => i < h.length);
      if (!kids.length) break;
      const other = kids.length > 1 && less(h[kids[1]], h[kids[0]]) < 0 ? kids[1] : kids[0], stop = less(item, h[other]) <= 0;
      see("down", { at, other, kids, stop, item });
      if (stop) break;
      [h[at], h[other]] = [h[other], h[at]]; at = other;
    }
    see("done", { at, start, item });
  }
  const find = (h, k) => h.findIndex((e) => e.k === k);
  function apply(h, o) {
    if (o.set != null) { let at = find(h, o.set); if (at < 0) { at = h.length; h.push(null); } h[at] = { k: o.set, d: o.due }; repair(h, at); return; }
    const at = o.pop ? 0 : find(h, o.del), last = h.pop();
    if (at < h.length) { h[at] = last; repair(h, at); }
  }

  // ---------- crtanje ----------
  const opsRow = (ops, now) => ops.map((o, i) => mark.cell(`op${i}`, W / 2 - (ops.length * 52) / 2 + i * 52, 8, 48, 26, opText(o), { size: 13, state: i < now ? "seen" : i === now ? "active" : "idle" }));
  const head = (f) => [strong("top", 16, 58, f.top), ...(f.right ? [strong("cnt", W - 16, 58, f.right, { anchor: "end" })] : [])];
  const NW = 54, NH = 28, PITCH = 48;
  const spot = (i, y0) => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return { x: ((k + 0.5) * W) / 2 ** d, y: y0 + d * PITCH }; };
  /** Gomila kao stablo; levo od polja piše njegovo mesto u nizu. */
  function drawTree(h, { y0 = 72, look = () => "idle", edge = () => "idle" } = {}) {
    const out = [];
    h.forEach((e, i) => { if (i) { const p = spot(up(i), y0), c = spot(i, y0); out.push(mark.link(`w${i}`, p.x, p.y + NH, c.x, c.y, { state: edge(i) })); } });
    h.forEach((e, i) => { const { x, y } = spot(i, y0); out.push(mark.cell(`t${e.k}`, x - NW / 2, y, NW, NH, pair(e), { size: 14, state: look(i) }), label(`i${i}`, x - NW / 2 - 6, y + 19, String(i), { anchor: "end", size: 12 })); });
    return out;
  }
  const colX = (n, i, w = 76) => (W - n * w) / 2 + i * w;
  /** Po jedno polje za svaki ključ: `text(k)` ili prazno. */
  const byKey = (prefix, keys, y, text, look = () => "idle") => keys.map((k, i) => mark.cell(`${prefix}${k}`, colX(keys.length, i), y, 68, 30, text(k) ?? "–", { size: 15, sub: L(k), state: text(k) == null ? "ghost" : look(k) }));
  const placeOf = (h) => (k) => { const at = find(h, k); return at < 0 ? null : String(at); };
  const drawOut = (out, y) => label("out", 16, y, `izašlo: ${listOf(out)}`);

  // ---------- zadatak ----------
  /** Prva izmena ključa koji već čeka; ako je nema, zamišljena izmena u najpunijem trenutku. */
  function firstChange(ops) {
    const h = []; let best = [];
    for (const o of ops) {
      if (o.set != null && find(h, o.set) >= 0) return { h, k: o.set, due: o.due, real: true };
      apply(h, o);
      if (h.length > best.length) best = h.map((e) => ({ ...e }));
    }
    return { h: best, k: best.at(-1).k, due: best[0].d - 1, real: false };
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Rok se pomera, a gomila ne zna gde je ključ", height: 366,
    lead: "Nalozi čekaju svoj rok, a izlazi uvek onaj sa najranijim. Dok čekaju, rokovi im se pomeraju. Slika pokazuje da popravka posle izmene nije skupa: skupo je to što se ne zna gde je nalog.",
    article: [
      ["Šta se traži", `
        <p>Tri operacije nad ključevima: ${code("set(ključ, rok)")} ubaci ključ, ili mu <b>promeni rok ako već čeka</b>; ${code("remove(ključ)")} ga izbaci; ${code("pop()")} izvadi ključ sa najranijim rokom. Isti ključ nikad ne čeka dvaput.</p>
        <p>Tako izgleda red poslova u kom hitnost raste, spisak mašina uređen po trenutnom opterećenju, i ${page("algorithms/dijkstra", "Dijkstrin algoritam")}, u kom udaljenost čvora pojeftini dok on čeka.</p>
        <p>U polju za unos ${code("a:40")} postavlja rok 40 ključu a, ${code("-a")} ga izbacuje, a samo ${code("-")} vadi najraniji.</p>`],
      ["Zašto se izmena ne može preskočiti", `
        <p>${page("data_structures/binary_heap", "Binary heap")} pravilo održava samo pri ubacivanju i vađenju. Ako se rok promeni mimo toga, element ostane na pogrešnom mestu, i sve posle toga može da izađe pogrešnim redom, bez ijedne greške. Zato ${code("BinaryHeap")} pristup elementu za izmenu daje samo na vrhu, kroz ${code("peek_mut")}.</p>`],
      ["Zašto gomila ne ume da nađe", `
        <p>Pravilo povezuje samo roditelja i dete. O levom i desnom podstablu ne kaže koje šta sadrži, pa se na svakom polju pretraga mora nastaviti na obe strane. ${concept("binarno-stablo-pretrage", "Stablo pretrage")} tu ima pravilo levo manje, desno veće. Gomila ga nema, i zato je jeftinija za sve ostalo.</p>`],
      ["Ključno zapažanje", `
        <p>Kad se mesto <b>zna</b>, ostatak je već poznat posao: sporne su samo veze oko tog polja, i popravlja se jedan put, naviše ili naniže. Dakle, ne treba drugačija gomila, nego odgovor na pitanje „gde je ključ“. Ko pomera elemente, zna gde ih je stavio, pa to može i da zapiše.</p>`],
    ],
    frames({ ops }) {
      const { h, k, due, real } = firstChange(ops), n = h.length, f = [], at = find(h, k), old = h[at].d, keys = keysOf(ops);
      const snap = (o) => f.push({ kind: "tree", h: h.map((e) => ({ ...e })), look: () => "idle", edge: () => "idle", ...o });
      const say0 = n === 1 ? `Čeka samo ${L(k)}, sa rokom ${old}.` : `Čeka ${count(n, "ključ", "ključa", "ključeva")}. Broj uz slovo je rok, a levo od polja je njegovo mesto u nizu. Nijedno dete nema raniji rok od roditelja, pa je najraniji na vrhu: <b>${L(h[0].k)}</b>.`;
      snap({ look: (i) => (i ? "idle" : "found"), top: "gomila po roku", say: say0 });
      const change = `${L(k)}: ${old} → ${due}`;
      snap({ look: (i) => (i ? "compare" : "seen"), top: `izmena: ${change}`, right: "gde je?", say: `${real ? "Stiže izmena" : "U ovom unosu nema izmene, pa zamislimo jednu"}: ključ ${L(k)} umesto roka ${old} dobija <b>${due}</b>. Gomila zna samo ko je na vrhu. O deci polja kaže da nisu ranija od njega, a ne kaže ko je ispod kog.` });
      snap({ look: (i) => (i === at ? "active" : i < at ? "compare" : "dim"), top: "traženje redom", right: `pregledano: ${at + 1} od ${n}`, say: `Ostaje da se gleda polje po polje. ${L(k)} je na mestu ${at}, posle ${count(at + 1, "pogleda", "pogleda", "pogleda")}. U najgorem slučaju je poslednji, pa cena raste sa brojem onih koji čekaju.` });
      h[at] = { k, d: due };
      const p = at ? up(at) : null, kids = [2 * at + 1, 2 * at + 2].filter((i) => i < n), near = (i) => i === p || kids.includes(i), links = (i) => i === at && at > 0 || kids.includes(i);
      const badUp = p != null && less(h[at], h[p]) < 0, badDown = kids.some((i) => less(h[i], h[at]) < 0);
      snap({ look: (i) => (i === at ? "active" : near(i) ? "compare" : "idle"), edge: (i) => (links(i) ? "compare" : "idle"), top: "nov rok je upisan", right: `sporne veze: ${(at ? 1 : 0) + kids.length}`, say: `Kad je polje nađeno, dalje je lako. Sporne su samo veze koje ga dodiruju${n === 1 ? ", a ovde ih nema" : ""}. ${badUp ? `Roditelj ${pair(h[p])} je sada kasniji, pa ${L(k)} mora naviše.` : badDown ? `Jedno dete je sada ranije, pa ${L(k)} mora naniže.` : "Ovde su i sa novim rokom u redu, pa ne treba ništa da se pomera."}` });
      let moves = 0, before = at;
      repair(h, at, (what, o) => { if (what !== "done" && !o.stop) moves++; if (what === "done") before = o.at; });
      snap({ kind: "table", keys, look: (i) => (i === before ? "found" : "idle"), top: "popravljeno, i zapisano gde je ko", right: `pomeranja: ${moves}`, say: `Posle popravke je ${L(k)} na mestu ${before}. Dole je ono što gomili nedostaje: za svaki ključ <b>njegovo mesto</b>. Popravka ionako zna ko je kuda otišao, pa to usput i zapiše. Sledeća izmena čita jedno polje umesto da traži.` });
      f.push({ kind: "bars", n: 1, top: "jedna izmena kad čeka milion ključeva", say: "Na malom primeru je traženje bezazleno. Kad čeka milion ključeva, jedna izmena može da pročita svih milion, iako promeni jedan broj." });
      f.push({ kind: "bars", n: 2, top: "jedna izmena kad čeka milion ključeva", answer: answer(ops), say: `Popravka puta ima najviše <b>19</b> koraka. Rešenja koja slede se razlikuju po tome kako zaobilaze traženje: jedno ne uređuje ništa, drugo stari zapis ne traži, treće traži po uređenom skupu, a četvrto zna mesto. Za unos iznad, ${answer(ops).replace("izašlo:", "izlazi redom").replace("; čeka:", ", a čeka")}.` });
      return f;
    },
    draw(f) {
      if (f.kind === "bars") return [strong("top", 16, 40, f.top), ...[["naći ključ: pregled gomile", 560, "do 1.000.000", "compare"], ["popraviti put posle izmene", 6, "najviše 19", "found"]].slice(0, f.n).flatMap(([name, w, text, state], i) => [label(`bn${i}`, 24, 98 + i * 100, name), mark.cell(`b${i}`, 24, 110 + i * 100, w, 36, "", { state }), strong(`bv${i}`, 36 + w, 134 + i * 100, text)])];
      return [strong("top", 16, 24, f.top), ...(f.right ? [strong("cnt", W - 16, 24, f.right, { anchor: "end" })] : []), ...drawTree(f.h, { y0: 46, look: f.look, edge: f.edge }), ...(f.kind === "table" ? [label("pl", 16, 286, "place: mesto svakog ključa u gomili"), ...byKey("p", f.keys, 298, placeOf(f.h), (k) => (f.look(find(f.h, k)) === "found" ? "found" : "idle"))] : [])];
    },
  };

  const START = (what) => ({ op: -1, top: "na početku", say: `Red je prazan. Iznad su operacije: slovo i broj postavljaju rok, minus vadi najraniji, a minus sa slovom izbacuje taj ključ. ${what}` });

  // ---------- 1. prolaz ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz", name: "Prolaz kroz niz", file: "scan", title: "Niz rokova: izmena je jedan upis, a najraniji se traži", height: 250,
    time: "O(n)", space: "O(n)",
    lead: "Ključ je mesto u nizu, a u polju je njegov rok. Nema nikakvog reda, pa izmena nema šta da pokvari. Sve se plaća pri vađenju.",
    pro: "Izmena i izbacivanje su jedan upis; najmanje memorije i najmanje koda", con: "Svako vađenje pregleda sve ključeve, i one koji ne čekaju",
    article: [
      ["Ideja", `
        <p>${code("Vec<Option<u64>>")}, u kom je mesto ključ. ${code("set")} upiše rok, ${code("remove")} upiše ${code("None")}, a ${code("pop")} prođe kroz sve i uzme najmanji par (rok, ključ).</p>`],
      ["Zašto izmena ništa ne košta", `
        <p>Red među ključevima nigde nije zapisan, pa ne može ni da se pokvari. Baš zato vađenje kreće iz početka: posle prolaza je poznat samo prvi, a sve ostalo što se usput videlo je bačeno.</p>`],
      ["Kad je ovo pravi izbor", `
        <ul><li><b>Ključeva je malo</b>, nekoliko desetina. Prolaz ide redom kroz memoriju i nema šta da promaši.</li>
        <li><b>Izmena je neuporedivo više od vađenja.</b> Hiljadu izmena na jedno vađenje je hiljadu upisa i jedan prolaz.</li>
        <li><b>Gust graf</b> u Dijkstrinom algoritmu: ako iz svakog čvora ionako treba pogledati sve ostale, prolaz ne dodaje novu složenost.</li></ul>`],
      ["Zamka", `
        <p>Prolaz zavisi od broja <b>svih</b> ključeva, a ne od broja onih koji čekaju. Red u kom od sto hiljada ključeva čekaju tri i dalje čita sto hiljada polja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Some(((*due)?, key))")}: upitnik unutar zatvorenja preskoči ključ bez roka, jer ${code("filter_map")} izbaci svaki ${code("None")}.</li>
        <li>Par se poredi prvo po roku, pa po ključu. Zato je rok na prvom mestu, i zato sva četiri rešenja među jednakima vade isti ključ.</li></ul>`],
    ],
    frames({ ops }) {
      const keys = keysOf(ops), due = {}, out = [], f = []; let read = 0;
      const snap = (o) => f.push({ keys, due: { ...due }, out: [...out], right: `pregledano polja: ${read}`, look: () => "idle", ...o });
      snap({ ...START("Uz svaki ključ stoji samo njegov rok."), hl: ["due: Vec<Option<u64>>,"] });
      let changed = false;
      ops.forEach((o, op) => {
        if (o.set != null) {
          const was = due[o.set]; due[o.set] = o.due;
          snap({ op, look: (k) => (k === o.set ? "active" : "idle"), top: was == null ? `ulazi ${L(o.set)}` : `izmena: ${L(o.set)}`, hl: ["self.due[key] = Some(due);"], say: was == null ? `${L(o.set)} dobija rok ${o.due}.${op ? "" : " Jedan upis, i to je ceo posao."}` : `Rok ključa ${L(o.set)} je bio ${was}, a sada je ${o.due}. ${changed ? "Opet samo jedan upis." : "Isti upis kao pri ubacivanju: nigde drugde ne piše da je bio " + was + ", pa nema šta da se ispravlja."}` });
          changed ||= was != null; return;
        }
        if (o.del != null) { const was = due[o.del]; delete due[o.del]; return snap({ op, look: (k) => (k === o.del ? "active" : "idle"), top: `izbacuje se ${L(o.del)}`, hl: ["self.due[key].take()"], say: `${L(o.del)} više ne čeka, i njegov rok ${was} nestaje. Polje ostaje, prazno.` }); }
        const first = keys.filter((k) => due[k] != null).map((k) => ({ k, d: due[k] })).sort(less)[0]; read += keys.length;
        snap({ op, look: (k) => (k === first.k ? "found" : "compare"), top: "vadi se najraniji", hl: [".filter_map(|(key, due)| Some(((*due)?, key)))", ".min()?;"], say: `Gledaju se sva polja, njih ${keys.length}, i prazna. Najraniji je <b>${L(first.k)}</b> sa rokom ${first.d}.` });
        delete due[first.k]; out.push(first);
        snap({ op, top: `izašao je ${pair(first)}`, hl: ["self.due[first.1] = None;"], say: `${L(first.k)} izlazi. Ko je sledeći, ne zna se: pregled je zapamtio samo prvog.` });
      });
      snap({ op: ops.length, look: () => "seen", top: "kraj", right: `ukupno pregledano: ${read}`, answer: answer(ops), hl: ["pub fn pop(&mut self) -> Option<(u64, usize)> {"], say: `Pregledano je ${count(read, "polje", "polja", "polja")}, i sva su potrošena na vađenja. Izmene nisu koštale ništa.` });
      return f;
    },
    draw: (f, { ops }) => [...opsRow(ops, f.op), ...head(f), label("dl", 16, 104, "rok svakog ključa"), ...byKey("d", f.keys, 118, (k) => (f.due[k] == null ? null : String(f.due[k])), f.look), drawOut(f.out, 220)],
  };

  // ---------- zapisi poređani po roku, za drugo i treće rešenje ----------
  const drawRecords = (records, y, look) => records.map((r, i) => mark.cell(`r${r.id}`, 16 + i * 60, y, 56, 30, pair(r), { size: 14, state: look(r) }));
  const drawPairs = (title) => (f, { ops }) => [...opsRow(ops, f.op), ...head(f), label("rl", 16, 98, title), ...(f.records.length ? drawRecords(f.records, 110, f.look) : [label("none", 16, 130, "nema nijednog")]), label("dl", 16, 186, "due: važeći rok svakog ključa"), ...byKey("d", f.keys, 200, (k) => (f.due[k] == null ? null : String(f.due[k])), f.key), drawOut(f.out, 290)];

  // ---------- 2. lenjo brisanje ----------
  const lazy = {
    id: "lenjo", tab: "2. Lenjo brisanje", name: "Lenjo brisanje", file: "lazy", title: "Stari zapis se ne traži, nego se kasnije prepozna", height: 310,
    time: "O(log z)", space: "O(z), z je broj zapisa",
    lead: "Izmena ubaci još jedan zapis u gotovu gomilu iz biblioteke. Sa strane piše koji rok važi, pa se zastareo zapis baci kad stigne na vrh.",
    pro: "Cela gomila je iz standardne biblioteke, a izmena je samo jedno ubacivanje", con: "Gomila pamti svaku izmenu, pa raste sa brojem izmena, a ne sa brojem ključeva",
    article: [
      ["Ideja", `
        <p>Gomila ne ume da nađe stari zapis, pa ga i ne tražimo. Nov zapis se ubaci pored njega, a u nizu ${code("due")} piše koji je rok sada važeći. Kad zapis stigne na vrh, uporedi se sa tim nizom: ako se ne slažu, zapis je ostatak neke ranije izmene i baca se.</p>`],
      ["Zašto je tačno", `
        <p>Za svaki ključ koji čeka u gomili postoji zapis sa važećim rokom, jer ga je ubacila poslednja izmena. Kad on stigne na vrh, svi ostali važeći su kasniji. Zastareli koji su ispred njega se samo preskoče, a oni iza njega više ne mogu da se slože, jer je ključ izašao.</p>
        <p>Neobičan slučaj: rok ode sa 40 na 50, pa se vrati na 40. U gomili su tada dva ista zapisa. Prvi izađe kao važeći i obriše rok, pa drugi više nema sa čim da se složi. Test ${code("back_to_the_same_due")} pokriva i to, i ponovni ulazak sa istim rokom.</p>`],
      ["Kuda ode memorija", `
        <p>Zastareo zapis nestaje tek kad mu dođe red. Ako se rok pomera sa bliskog na dalek, stari zapis brzo izađe. Ako se pomera sa dalekog na bliski, stari ostane na dnu dugo, a svaka sledeća izmena doda još jedan. Bez vađenja se gomila uopšte ne prazni: test ${code("stale_records_pile_up")} posle 10 izmena po ključu nađe 11 zapisa za svaki.</p>`],
      ["Kako se rast zaustavi", `
        <p>Kad zapisa bude dvostruko više nego ključeva, gomila se napravi iznova samo od važećih rokova. Taj prolaz košta O(n), a dolazi tek posle bar n izmena, pa se po izmeni ne oseti. U poređenju je to red „lenjo sa čišćenjem“, a slika je u tabu „Dublje“.</p>`],
      ["Kad je dovoljno", `
        <p>Kad se svaki ključ promeni samo nekoliko puta, ili kad se red na kraju posla baci. Uobičajen oblik ${page("algorithms/dijkstra", "Dijkstrinog algoritma")} je baš ovo, i tamo ne treba ni poseban niz: važeći rok je sama najbolja poznata udaljenost.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("binaryheap", "<code>BinaryHeap</code>")} na vrhu drži najveći, a ${concept("reverse", "<code>Reverse</code>")} okrene poređenje, pa je na vrhu najraniji rok.</li>
        <li>${code("records()")} vraća broj zapisa, a ne broj onih koji čekaju. Ko iz ${code("heap.len()")} čita koliko ključeva čeka, dobija pogrešan broj.</li>
        <li>Iz istog razloga ni ${code("peek")} nije besplatan: na vrhu može da stoji zastareo zapis, pa bi i on prvo morao da ga izbaci.</li></ul>`],
    ],
    frames({ ops }) {
      const keys = keysOf(ops), due = {}, out = [], f = []; let records = [], id = 0, thrown = 0, told = false;
      const live = (r) => due[r.k] === r.d;
      const order = () => [...records].sort((a, b) => less(a, b) || a.id - b.id);
      const snap = ({ hot, look, ...o }) => { const fresh = Object.fromEntries(records.map((r) => [r.id, live(r)])); f.push({ keys, records: order(), due: { ...due }, out: [...out], right: `zapisa: ${records.length}, ključeva: ${Object.keys(due).length}`, look: (r) => (r.id === hot ? look : fresh[r.id] ? "idle" : "ghost"), key: () => "idle", ...o }); };
      snap({ ...START("Gomila je iz biblioteke; na slici su njeni zapisi poređani po roku."), hl: ["heap: BinaryHeap<Reverse<(u64, usize)>>,"] });
      ops.forEach((o, op) => {
        if (o.set != null) {
          const was = due[o.set], k = o.set;
          if (was === o.due) return snap({ op, key: (x) => (x === k ? "active" : "idle"), top: `izmena: ${L(k)}`, hl: ["if self.due[key] != Some(due) {"], say: `${L(k)} već ima rok ${was}, pa se ništa ne ubacuje.` });
          due[k] = o.due; records.push({ id: id++, k, d: o.due });
          snap({ op, hot: id - 1, look: "active", key: (x) => (x === k ? "active" : "idle"), top: was == null ? `ulazi ${L(k)}` : `izmena: ${L(k)}`, hl: ["self.due[key] = Some(due);", "self.heap.push(Reverse((due, key)));"], say: was == null ? `Zapis ${pair({ k, d: o.due })} ide u gomilu, a isti rok se upiše i sa strane.` : `${L(k)} dobija rok ${o.due}, i još jedan zapis. ${told ? `Onaj sa ${was} je od sada zastareo.` : `Stari zapis ${pair({ k, d: was })} <b>ostaje u gomili</b>, isprekidan na slici: za njegovo vađenje bi trebalo znati gde je. Dole sada piše ${o.due}, i po tome će se prepoznati da ne važi.`}` });
          told ||= was != null; return;
        }
        if (o.del != null) { const was = due[o.del]; delete due[o.del]; return snap({ op, key: (k) => (k === o.del ? "active" : "idle"), top: `izbacuje se ${L(o.del)}`, hl: ["self.due[key].take()"], say: `Briše se samo važeći rok. Zapis ${pair({ k: o.del, d: was })} i dalje čeka u gomili, ali više nema sa čim da se složi.` }); }
        for (;;) {
          const r = order()[0], ok = live(r);
          snap({ op, hot: r.id, look: ok ? "found" : "compare", key: (k) => (k === r.k ? (ok ? "found" : "compare") : "idle"), top: "vadi se najraniji", hl: ok ? ["if self.due[key] == Some(due) {", "return Some((due, key));"] : ["while let Some(Reverse((due, key))) = self.heap.pop() {", "if self.due[key] == Some(due) {"], say: ok ? `Na vrhu je ${pair(r)}, a dole za ${L(r.k)} piše ${r.d}. Slaže se, pa izlazi <b>${L(r.k)}</b>.` : `Na vrhu je ${pair(r)}, a dole za ${L(r.k)} ${due[r.k] == null ? "ne piše ništa" : `piše ${due[r.k]}`}. Zapis je <b>zastareo</b>, pa se baca i gleda se sledeći.` });
          records = records.filter((x) => x !== r);
          if (ok) { delete due[r.k]; out.push(r); break; }
          thrown++;
        }
      });
      const stale = records.filter((r) => !live(r)).length;
      snap({ op: ops.length, top: "kraj", answer: answer(ops), hl: ["pub fn records(&self) -> usize {"], say: `Sve je izašlo pravim redom. Zapisa je ubačeno ${id}, a bačenih usput: ${thrown}. ${stale ? `Zastarelih zapisa koji su ostali u gomili: ${stale}. Zauzimaju mesto dok im ne dođe red.` : "Zastarelih na kraju nema."}` });
      return f;
    },
    draw: drawPairs("zapisi u gomili, poređani po roku (isprekidani ne važe)"),
  };

  // ---------- 3. uređen skup ----------
  const tree = {
    id: "skup", tab: "3. BTreeSet", name: "BTreeSet parova", file: "tree", title: "Uređen skup: stari par se nađe i stvarno izbaci", height: 310,
    time: "O(log n)", space: "O(n)",
    lead: "Parovi (rok, ključ) stoje u uređenom skupu. Kad se zna stari rok, zna se ceo par, a uređen skup ume da ga nađe.",
    pro: "Nema zastarelih zapisa; ume i najkasniji, drugi po redu i obilazak po roku", con: "Izmena je dva puta kroz stablo, i kad se rok pomeri za jedan",
    article: [
      ["Ideja", `
        <p>${concept("btreeset", "<code>BTreeSet</code>")} drži parove uređene, pa je najraniji uvek prvi. Za izmenu treba izbaciti stari par, a on se traži po vrednosti. Zato i ovde postoji niz ${code("due")}: bez starog roka par ne bi imao po čemu da se nađe.</p>`],
      ["Zašto ključ mora da bude u paru", `
        <p>Skup ne čuva dva jednaka elementa. Da su u njemu samo rokovi, dva ključa sa istim rokom bi postala jedan, i jedan nalog bi nestao. Sa parom su svi elementi različiti, a među jednakim rokovima odlučuje ključ.</p>`],
      ["Zašto se ne menja na mestu", `
        <p>Element u uređenom skupu ne sme da se promeni dok je unutra: ostao bi na mestu koje odgovara starom roku, i više ga niko ne bi našao. ${code("BTreeSet")} zato i ne daje ${code("&mut")} do elementa. Izmena je izbacivanje pa ubacivanje, dakle dva spuštanja od korena.</p>`],
      ["Kad je baš ovo pravo", `
        <p>Kad iz istog reda treba i nešto osim najranijeg: najkasniji, svi do nekog roka, ili prvi posle nekog trenutka. ${code("range")} i ${code("last")} to daju odmah. Gomila za svako od tih pitanja mora da pregleda sve.</p>`],
      ["Šta je unutra", `
        <p>${page("data_structures/b_tree", "B-tree")}: u jednom čvoru stoji više elemenata, pa je stablo nisko. Par se ipak svaki put traži od korena, i u svakom čvoru se porede i rok i ključ.</p>`],
      ["Zamka", `
        <p>Dva upisa moraju da idu zajedno. Ako se ${code("due")} promeni, a stari par ostane u skupu, ključ će izaći dvaput. Zato su oba polja privatna, i menjaju se samo kroz ${code("set")}, ${code("remove")} i ${code("pop")}.</p>`],
    ],
    frames({ ops }) {
      const keys = keysOf(ops), due = {}, out = [], f = []; let walks = 0, told = false;
      const records = () => Object.entries(due).map(([k, d]) => ({ id: k, k: Number(k), d })).sort(less);
      const snap = ({ hot, look = "active", ...o }) => f.push({ keys, records: records(), due: { ...due }, out: [...out], right: `spuštanja kroz stablo: ${walks}`, look: (r) => (r.k === hot ? look : "idle"), key: (k) => (k === hot ? look : "idle"), ...o });
      snap({ ...START("Skup je uvek uređen po roku."), hl: ["order: BTreeSet<(u64, usize)>,"] });
      ops.forEach((o, op) => {
        if (o.set != null) {
          const k = o.set, was = due[k];
          if (was != null) { walks++; snap({ op, hot: k, look: "compare", top: `izmena: ${L(k)}, prvo stari par`, hl: ["if let Some(old) = self.due[key].replace(due) {", "self.order.remove(&(old, key));"], say: `Dole piše da ${L(k)} ima rok ${was}, dakle traži se par ${pair({ k, d: was })}. ${told ? "Nalazi se i izbacuje." : "Skup je uređen, pa se do njega stiže spuštanjem od korena, a ne pregledom. Izbacuje se."}` }); told = true; }
          due[k] = o.due; walks++;
          return snap({ op, hot: k, top: was == null ? `ulazi ${L(k)}` : `izmena: ${L(k)}, sada nov par`, hl: ["self.order.insert((due, key));"], say: `${was == null ? `Par ${pair({ k, d: o.due })}` : `Nov par, ${pair({ k, d: o.due })},`} dolazi na svoje mesto u redu${was == null ? "." : ". To je drugo spuštanje, iako je u pitanju isti ključ."}` });
        }
        if (o.del != null) { const was = due[o.del]; walks++; snap({ op, hot: o.del, look: "compare", top: `izbacuje se ${L(o.del)}`, hl: ["self.order.remove(&(due, key));"], say: `Od ključa i njegovog roka se sastavi par ${pair({ k: o.del, d: was })}, i on se nađe i izbaci. Iza njega ne ostaje ništa.` }); delete due[o.del]; return; }
        const first = records()[0]; walks++;
        snap({ op, hot: first.k, look: "found", top: "vadi se najraniji", hl: ["let first = self.order.pop_first()?;"], say: `Prvi u redu je <b>${pair(first)}</b>. Sigurno važi, jer u skupu nema starih parova.` });
        delete due[first.k]; out.push(first);
      });
      snap({ op: ops.length, top: "kraj", answer: answer(ops), hl: ["pub fn pop(&mut self) -> Option<(u64, usize)> {"], say: `U skupu je tačno onoliko parova koliko ključeva čeka: ${Object.keys(due).length}. Spuštanja kroz stablo je bilo ${walks}, a operacija ${ops.length}. Skup sve vreme čuva pun redosled, iako se pita samo za prvog.` });
      return f;
    },
    draw: drawPairs("parovi u skupu, uvek uređeni po roku"),
  };

  // ---------- 4. gomila sa evidencijom ----------
  const indexed = {
    id: "evidencija", tab: "4. Indexed heap", name: "Indexed heap", file: "indexed", title: "Gomila koja uz svako pomeranje zapiše ko je gde", height: 384, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Uz gomilu stoji niz <code>place</code>: za svaki ključ njegovo mesto. Izmena pročita mesto, upiše nov rok i popravi jedan put.",
    pro: "Nijedan zastareo zapis i nijedno traženje; memorija zavisi samo od broja ključeva", con: "Gomila mora da se napiše ili uzme iz paketa; ključevi treba da budu mali brojevi",
    article: [
      ["Ideja", `
        <p>To je ista gomila kao na stranici ${page("data_structures/binary_heap", "Binary heap")}, sa najranijim na vrhu, i još jedan niz. ${code("heap[mesto]")} kaže ko je na mestu, a ${code("place[ključ]")} gde je ključ. Jedan je obrnut od drugog, i to je pravilo koje mora stalno da važi: ${code("place[heap[i].1] == i")} za svako i.</p>`],
      ["Kako se evidencija ne pokvari", `
        <p>U gomilu upisuje samo jedna funkcija, ${code("put")}, i ona u istom koraku upiše i mesto. Nijedan drugi red ne stavlja par na novo mesto a da ne prođe kroz nju. Da je evidencija raštrkana po ${code("push")}, ${code("pop")} i popravci, prva zaboravljena bi se primetila tek mnogo kasnije, kao izmena pogrešnog ključa. Slika toga je u tabu „Dublje“.</p>`],
      ["Zašto naviše ili naniže, a nikad oba", `
        <p>Raniji rok može da pokvari samo vezu sa roditeljem, a kasniji samo veze sa decom. ${code("repair")} zato prvo proba naviše. Ako se par popeo, iznad je sve u redu, a ispod njega su sada oni koji su i pre bili ispod nekog kasnijeg. Zato se druga petlja tada preskače. Ako se nije pomerio, proba naniže.</p>
        <p>Isto važi i za izbacivanje iz sredine: na upražnjeno mesto dolazi poslednji par, koji je iz drugog dela stabla, pa može da bude i raniji od novog roditelja i kasniji od nove dece. Ko tu proba samo naniže, ima grešku koja se vidi retko.</p>`],
      ["Rupa umesto zamene", `
        <p>Na slici dva para menjaju mesta. U kodu se par koji se pomera drži sa strane, u ${code("item")}, a kroz gomilu putuje rupa: ostali silaze ili se penju u nju, i na kraju se ${code("item")} upiše jednom. Tako svaki pomeren par ima jedan upis u ${code("heap")} i jedan u ${code("place")}, a ne dva.</p>`],
      ["Složenost", `
        <p>Čitanje mesta je jedan pristup nizu. Popravka ima najviše log₂ n koraka: 9 za hiljadu ključeva, 16 za sto hiljada. ${code("peek")} je O(1), i <b>uvek</b> važi, za razliku od lenjog brisanja. Memorija je 16 bajtova po ključu koji čeka i 8 po svakom ključu, uz prazno mesto koje ${code("Vec")} ostavi za rast.</p>`],
      ["Kad ključevi nisu mali brojevi", `
        <p>${code("place")} je niz, pa ključevi treba da budu od 0 do n. Ako su tekst ili proizvoljan broj, umesto niza ide ${concept("hashmap", "<code>HashMap</code>")}, i svako pomeranje tada računa heš. Bolje je ključeve jednom prevesti u brojeve, na primer kroz ${page("data_structures/slab_generations", "slab")} ili mapu na ulazu, pa unutra raditi samo sa brojevima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("ABSENT")} je ${code("usize::MAX")}: ${code("heap.get(ABSENT)")} vrati ${code("None")}, pa ${code("get")} nema posebnu granu. ${code("Option<usize>")} bi bio jasniji, ali ima 16 bajtova umesto 8.</li>
        <li>${code("self.put(at, self.heap[up])")} prolazi iako ${code("put")} traži ${code("&mut self")}: par je ${code("Copy")}, pa se prvo pročita, a tek onda počne pozajmica za izmenu.</li></ul>`],
    ],
    frames({ ops }) {
      const keys = keysOf(ops), h = [], out = [], f = []; let moves = 0, toldPlace = false, toldChange = false;
      const snap = (o) => f.push({ keys, h: h.map((e) => ({ ...e })), out: [...out], right: `pomeranja: ${moves}`, look: () => "idle", edge: () => "idle", hot: [], ...o });
      const walk = (at, op, top) => repair(h, at, (what, o) => {
        if (what === "done") {
          if (o.at === o.start) return;
          const text = toldPlace ? `${L(o.item.k)} staje na mesto ${o.at}, i to se zapiše.` : `${L(o.item.k)} staje na mesto ${o.at}. Dole su promenjena samo mesta onih koji su se pomerili: svaki upis u gomilu je ujedno i upis u <code>place</code>.`;
          toldPlace = true;
          return snap({ op, top, look: (i) => (i === o.at ? "found" : "idle"), hot: [o.item.k], hl: ["self.put(at, item);", "self.place[item.1] = at;"], say: text });
        }
        const rival = h[o.other], me = L(o.item.k);
        if (!o.stop) moves++;
        const say = what === "up"
          ? (o.stop ? `Roditelj na mestu ${o.other} je ${pair(rival)}, i nije kasniji. Naviše se ne ide.` : `Roditelj ${pair(rival)} ima kasniji rok, pa silazi na mesto ${o.at}, a ${me} ide na mesto ${o.other}.`)
          : `${o.kids.length > 1 ? `Od dece ${o.kids.map((i) => pair(h[i])).join(" i ")} raniji je ${pair(rival)}. ` : `Dete je samo jedno, ${pair(rival)}. `}${o.stop ? `Nije raniji od ${pair(o.item)}, pa se tu staje.` : `Raniji je i od ${pair(o.item)}, pa se penje, a ${me} silazi na mesto ${o.other}.`}`;
        snap({ op, top, right: `pomeranja: ${moves}`, look: (i) => (i === o.at ? "active" : i === o.other ? "compare" : "idle"), edge: (i) => (i === Math.max(o.at, o.other) ? "active" : "idle"), hot: o.stop ? [] : [o.item.k, rival.k], hl: what === "up" ? [o.stop ? "if self.heap[up] <= item {" : "self.put(at, self.heap[up]);"] : [o.stop ? "if item <= self.heap[child] {" : "self.put(at, self.heap[child]);"], say });
      });
      snap({ ...START("Dole će za svaki ključ pisati njegovo mesto u gomili, a crtica znači da ne čeka."), hl: ["place: Vec<usize>,"] });
      ops.forEach((o, op) => {
        if (o.set != null) {
          const k = o.set, was = find(h, k);
          if (was < 0) { h.push({ k, d: o.due }); const at = h.length - 1, top = `ulazi ${L(k)}`; snap({ op, top, look: (i) => (i === at ? "active" : "idle"), hot: [k], hl: ["if at == ABSENT {", "self.heap.push((due, key));"], say: at ? `Za ${L(k)} u evidenciji nema mesta, dakle nov je. Staje na kraj, na mesto ${at}.` : `${L(k)} je prvi, na mestu 0. I to se odmah zapiše dole.` }); return walk(at, op, top); }
          const old = h[was].d, top = `izmena: ${L(k)}, ${old} → ${o.due}`; h[was] = { k, d: o.due };
          snap({ op, top, look: (i) => (i === was ? "active" : "idle"), hot: [k], hl: ["let mut at = self.place[key];", "self.repair(at, (due, key));"], say: `<code>place</code> kaže da je ${L(k)} na mestu ${was}. ${toldChange ? "Rok se menja tu, i popravlja se samo put odatle." : `Jedno čitanje umesto pregleda svih ${h.length}. Umesto ${old} dobija rok ${o.due}, a sporne su samo veze oko tog mesta.`}` });
          toldChange = true; return walk(was, op, top);
        }
        const at = o.pop ? 0 : find(h, o.del), gone = h[at], last = h.at(-1), top = o.pop ? `vadi se ${pair(gone)}` : `izbacuje se ${pair(gone)}`;
        snap({ op, top, look: (i) => (i === at ? "found" : i === h.length - 1 ? "active" : "idle"), hot: [gone.k], hl: o.pop ? ["let first = self.peek()?;", "let last = self.heap.pop()?;"] : ["let at = self.place[key];", "let last = self.heap.pop()?;"], say: `${o.pop ? `Najraniji, <b>${pair(gone)}</b>, je na vrhu.` : `Evidencija kaže da je ${L(gone.k)} na mestu ${at}, pa izlazi bez traženja${at ? ", iako nije na vrhu" : ""}.`} ${last === gone ? "Bio je poslednji u nizu, pa rupe nema." : `Na njegovo mesto dolazi poslednji iz niza, ${pair(last)}.`}` });
        h.pop(); if (o.pop) out.push(gone);
        if (at < h.length) { h[at] = last; snap({ op, top, look: (i) => (i === at ? "active" : "idle"), hot: [last.k], hl: ["self.repair(at, last);"], say: `${pair(last)} je sada na mestu ${at}, a ${L(gone.k)} više nema mesto. ${at ? `Došao je iz drugog dela stabla, pa se proverava i naviše i naniže.` : h.length > 1 ? "Na vrhu je, pa može samo da siđe." : "Ostao je sam, pa nema šta da se popravlja."}` }); walk(at, op, top); }
      });
      snap({ op: ops.length, top: "kraj", right: `ukupno pomeranja: ${moves}`, look: () => "seen", answer: answer(ops), hl: ["pub fn peek(&self) -> Option<(u64, usize)> {"], say: `U gomili je tačno po jedan par za svaki ključ koji čeka: ${h.length}. ${h.length ? `Sledeći je ${pair(h[0])}, i to sigurno važi.` : "Red je prazan."} Ukupno pomeranja: ${moves}, a nijedno traženje.` });
      return f;
    },
    draw: (f, { ops }) => [...opsRow(ops, f.op), ...head(f), ...drawTree(f.h, { y0: 72, look: f.look, edge: f.edge }), label("pl", 16, 278, "place: mesto svakog ključa u gomili"), ...byKey("p", f.keys, 290, placeOf(f.h), (k) => (f.hot.includes(k) ? "active" : "idle")), drawOut(f.out, 366)],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["scan", "prolaz"], ["lazy", "lenjo"], ["tidy", "lenjo sa čišćenjem"], ["tree", "BTreeSet"], ["indexed", "indexed heap"]];
  const compare = {
    nLabel: "broj ključeva koji čekaju",
    layouts: [["izmene", "deset izmena na jedno vađenje"], ["retko", "jedna izmena na deset vađenja"], ["dijkstra", "ceo Dijkstra"]],
    benchNote: "Nanosekunde. U prva dva rasporeda <b>po operaciji</b>, a operacija je izmena, vađenje ili povratak izvađenog; čeka stalno n ključeva, a nov rok je nasumično posle poslednjeg izvađenog, pa se pomera i ranije i kasnije. <b>Ceo Dijkstra</b> je po čvoru, na nasumičnom grafu sa šest ivica iz svakog čvora. Red se pre merenja ustali. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Gde kolona nema broj, prolaz bi trajao predugo. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: indexed heap",
    verdict(bench, num) {
      const K = 1000, B = 100000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns == null ? "nije mereno" : ns < 1e3 ? `${r(ns)} ns` : `${r(ns / 1e3)} µs`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${num(Math.round((other / mine) * 10) / 10)} puta brži` : mine / other >= 1.1 ? `${num(Math.round((mine / other) * 10) / 10)} puta sporiji` : "otprilike jednako brz");
      const many = at(bench.izmene, B), few = at(bench.retko, B), mid = at(bench.retko, K), d = at(bench.dijkstra, B), ds = at(bench.dijkstra, K), mem = at(bench.memorija, B), tiny = at(bench.izmene, 10), hundred = at(bench.izmene, 100);
      const losing = [["izmene", "mnogo izmena"], ["retko", "malo izmena"], ["dijkstra", "Dijkstra"]].flatMap(([key, name]) => bench[key].filter((x) => x.scan != null && x.scan * 1.1 < x.indexed).map((x) => `${name}, n = ${num(x.n)}: ${t(x.scan)} prema ${t(x.indexed)}`));
      const row = (name, x, show) => `<tr><td>${name}</td>${NAMES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      return `<p>Izmena koja zna mesto popravi jedan put i gotova je. Kad čeka ${num(B)} ključeva, a izmena ima deset puta više od vađenja, indexed heap troši ${t(many.indexed)} po operaciji. Prema lenjom brisanju (${t(many.lazy)}) je ${versus(many.indexed, many.lazy)}, a prema skupu (${t(many.tree)}) ${versus(many.indexed, many.tree)}.</p>
        <table><thead><tr><th>n = ${num(B)}</th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${row("mnogo izmena", many, t)}${row("malo izmena", few, t)}${row("Dijkstra, po čvoru", d, t)}${row("bajtova po ključu", mem, r)}</tbody></table>
        <ul><li><b>Gde gubi, malo ključeva:</b> ${losing.length ? `običan prolaz je brži za ${losing.join("; ")}` : "ovde prolaz nije brži ni na jednoj veličini"}. Na 100 ključeva sa mnogo izmena je ${versus(hundred.indexed, hundred.scan)} od prolaza, a na 10 ${versus(tiny.indexed, tiny.scan)}.</li>
        <li><b>Gde ne dobija ništa, malo izmena:</b> na ${num(K)} ključeva i jednoj izmeni na deset vađenja, prema lenjom brisanju je ${versus(mid.indexed, mid.lazy)} (${t(mid.indexed)} prema ${t(mid.lazy)}). Tu presuđuje kod, a lenjo brisanje ga ima manje.</li>
        <li><b>Dijkstra:</b> prema uobičajenom obliku, samo sa ${code("BinaryHeap")} i nizom udaljenosti, na ${num(K)} čvorova je ${versus(ds.indexed, ds.std)} (${t(ds.indexed)} prema ${t(ds.std)}), a na ${num(B)} ${versus(d.indexed, d.std)} (${t(d.indexed)} prema ${t(d.std)}). Za kratak program ta razlika retko vredi još jedne strukture.</li>
        <li><b>Čišćenje:</b> lenjo brisanje koje povremeno izbaci zastarele zapise u prvom rasporedu troši ${t(many.tidy)} umesto ${t(many.lazy)}, i ${r(mem.tidy)} umesto ${r(mem.lazy)} bajtova po ključu. To je najviše što se dobija bez pisanja sopstvene gomile.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U rasporedu sa mnogo izmena linija lenjog brisanja se odvaja zato što mu gomila drži i stare zapise. Svaki od njih će jednom stići na vrh i biti izbačen, a za to vreme čini gomilu višom i širom. Zapisi zauzimaju i memoriju, pa ih sve manje staje u keš.</p>
        <p>Skup plaća nešto drugo: svaka izmena su dva spuštanja od korena, uz poređenja u svakom čvoru. Indexed heap kreće od mesta na kom je ključ, i kod nasumične izmene najčešće stane posle najviše dva koraka.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>red</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>nekoliko desetina ključeva</td><td>niz i prolaz</td></tr>
        <tr><td>rok se ne menja dok ključ čeka</td><td>${code("BinaryHeap")}, vidi ${page("data_structures/binary_heap", "Binary heap")}</td></tr>
        <tr><td>poneka izmena, ili se red na kraju baci</td><td>${code("BinaryHeap")} sa lenjim brisanjem</td></tr>
        <tr><td>mnogo izmena, a ključevi su mali brojevi</td><td>indexed heap</td></tr>
        <tr><td>treba i najkasniji, ili svi do nekog roka</td><td>${code("BTreeSet")} parova</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>prolaz</th><th>lenjo brisanje</th><th>BTreeSet</th><th>indexed heap</th></tr></thead><tbody>
        <tr><td>koliko ključeva čeka</td><td>prebroj</td><td>poseban brojač; ${code("heap.len()")} laže</td><td>${code("order.len()")}</td><td>${code("heap.len()")}</td></tr>
        <tr><td>samo pogledaj najraniji</td><td>ceo prolaz</td><td>prvo izbaci zastarele sa vrha, pa traži ${code("&mut self")}</td><td>${code("first()")}</td><td>${code("peek()")}</td></tr>
        <tr><td>svi sa rokom do 50, bez vađenja</td><td>ceo prolaz</td><td>prolaz kroz gomilu, uz proveru svakog</td><td>${code("range")}</td><td>spuštanje dok je rok do 50</td></tr>
        <tr><td>ključ je tekst</td><td>${code("HashMap")} umesto niza</td><td>${code("HashMap")} umesto ${code("due")}</td><td>${code("HashMap")} umesto ${code("due")}</td><td>prevedi ključeve u brojeve, ili paket</td></tr>
        <tr><td>radi mesecima, uz stalne izmene</td><td>radi</td><td>dodaj čišćenje, inače gomila može da raste bez granice</td><td>radi</td><td>radi</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema gomilu u kojoj se važnost menja. Paket <code>priority-queue</code> je ima: prema njegovoj dokumentaciji, oslanja se na heš mapu, a promena važnosti je O(log n). Ključ tada može da bude bilo šta sa ${code("Hash")} i ${code("Eq")}. Nije meren ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Lenjo brisanje sa čišćenjem.</b> Varijanta drugog rešenja, pa nema svoju scenu; brojke su u tabeli, a slika u tabu „Dublje“.</li>
        <li><b>Četvoro dece umesto dvoje.</b> Penjanje je kraće, a baš ono je najčešće kad se rokovi samo približavaju. Kako to utiče na običnu gomilu, izmereno je na stranici ${page("data_structures/binary_heap", "Binary heap")}; ovde nije mereno.</li>
        <li><b>Fibonačijeva gomila.</b> Približavanje roka joj je O(1) u proseku, ali je puna pokazivača. Nije merena ovde.</li>
        <li><b>Kante po vremenu.</b> Kad je rok trenutak na satu, a većina ključeva se otkaže pre njega, redosled ne treba ni održavati. To je ${page("data_structures/timing_wheel", "Timing wheel")}.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const three = (row, place, o = {}) => ({ row, place, ...o });
  const figures = {
    "Kad se evidencija zaboravi": {
      label: "Rok ključa c ide sa 50 na 10, a mesto se ne zapiše", height: 250,
      frames: () => [
        three(["a 20", "b 30", "c 50"], [0, 1, 2], { say: "Tri ključa. Gore je gomila po mestima, a dole evidencija po ključevima. Slažu se: svaki broj dole vodi na polje sa tim slovom." }),
        three(["c 10", "b 30", "a 20"], [0, 1, 2], { bad: [0, 2], say: "Ključ c dobija rok 10 i menja mesto sa a. Gomila je ispravna, ali je neko zaboravio da upiše nova mesta. Ništa još nije puklo, i <code>pop</code> bi čak vratio pravi ključ." }),
        three(["c 10", "b 30", "a 20"], [0, 1, 2], { ask: 0, hit: 0, say: "Stiže izmena za a: rok 90. Evidencija kaže mesto 0, a tamo je sada <b>c</b>." }),
        three(["a 20", "b 30", "a 90"], [2, 1, 2], { bad: [0, 2], gone: true, say: "Par (90, a) je prepisao c, pa sišao na mesto 2, a gore se popeo stari par (20, a). Ključ <b>c je nestao</b>, a a čeka dvaput. Program nije stao: mesto je bilo ispravan broj, samo tuđe. Zato u ovom kodu nova mesta upisuje samo <code>put</code>." }),
      ],
      draw(f) {
        const X = (i) => 250 + i * 110;
        return [label("l1", 24, 70, "gomila: ko je na mestu"), ...f.row.map((t, i) => mark.cell(`h${i}`, X(i), 48, 96, 34, t, { size: 16, sub: `mesto ${i}`, state: f.hit === i ? "compare" : f.gone && i !== 1 ? "compare" : "idle" })),
          label("l2", 24, 160, "place: gde je ključ"), ...f.place.map((p, i) => mark.cell(`p${i}`, X(i), 138, 96, 34, String(p), { size: 16, sub: "abc"[i], state: f.ask === i ? "active" : f.bad?.includes(i) ? "compare" : "idle" })),
          strong("n", 24, 232, f.gone ? "u gomili: a, b, a" : f.ask != null ? "izmena za a dira c" : f.bad ? "evidencija ne odgovara gomili" : "evidencija odgovara gomili")];
      },
    },
    "Lenjo brisanje sa čišćenjem": {
      label: "Četiri ključa kojima se rokovi stalno menjaju", height: 236,
      frames: () => [
        { n: 4, say: "Četiri ključa i četiri zapisa. Vađenja nema, samo izmene, pa se nijedan zastareo zapis ne izbacuje sam." },
        { n: 8, say: "Posle četiri izmene u gomili je osam zapisa. Četiri važe, a četiri su ostaci. Svaka sledeća izmena bi dodala još jedan." },
        { n: 8, full: true, say: "Zapisa je dvostruko više nego ključeva, i to je granica. Umesto ubacivanja, gomila se pravi iznova: prolaz kroz <code>due</code> uzme samo važeće rokove." },
        { n: 4, fresh: true, say: "Ostala su četiri zapisa. Prolaz je koštao četiri čitanja, a do sledećeg će proći bar četiri izmene. Po izmeni je to <b>jedno čitanje više</b>, ma koliko ključeva bilo." },
      ],
      draw: (f) => [strong("t", 24, 34, `zapisa u gomili: ${f.n}, granica: 8`), ...Array.from({ length: f.n }, (_, i) => mark.cell(`z${i}`, 24 + i * 88, 56, 80, 36, i < f.n - 4 ? "zastareo" : "važi", { size: 14, state: i < f.n - 4 ? (f.full ? "compare" : "ghost") : f.fresh ? "found" : "idle" })),
        label("l", 24, 136, "due: važeći rokovi, uvek četiri"), ...["a", "b", "c", "d"].map((k, i) => mark.cell(`d${k}`, 24 + i * 88, 148, 80, 34, k, { size: 16, state: f.full ? "active" : "idle" }))],
    },
  };
  const deep = {
    title: "Indexed heap: cena znanja gde je ko",
    figures,
    article: [
      ["Čemu služi", `
        <p>Za red u kom se važnost menja dok se čeka: poslovi kojima hitnost raste, mašine uređene po opterećenju koje se posle svakog dodeljenog posla menja, ključevi keša uređeni po broju korišćenja, čvorovi grafa kojima pojeftini put. Zajedničko im je da svaki ključ u redu treba da bude <b>tačno jednom</b>.</p>`],
      ["Dva niza, jedan obrnut od drugog", `
        <p>${code("heap")} preslikava mesto u ključ, a ${code("place")} ključ u mesto. Isti par se sreće i drugde: imenik po imenu i imenik po broju. Svaki od njih odgovara na pitanje koje drugi ne može brzo, a cena je što se svaka izmena upisuje u oba.</p>
        <p>Isti trik ima i ${page("data_structures/lru_cache", "LRU cache")}: mapa kaže gde je zapis u listi, pa se on pomera na početak bez traženja.</p>`],
      ["Kad se evidencija zaboravi", `
        <p>Najopasnija greška ove strukture nije pad programa. Mesto iz stare evidencije je i dalje ispravan broj, pa izmena uredno pogodi tuđ ključ. Test ${code("places_never_lie")} zato posle svake od 20.000 nasumičnih operacija proverava <b>sve</b> ključeve, a ne samo onaj koji je upravo izmenjen.</p>`],
      ["Lenjo brisanje sa čišćenjem", `
        <p>Ako sopstvena gomila nije opcija, ovo je razuman srednji put. Granica „dvostruko više nego ključeva“ se bira tako da prolaz plate izmene koje su ga izazvale. Veća granica znači ređe čišćenje i više memorije.</p>`],
      ["Približavanje i udaljavanje roka", `
        <p>U knjigama se operacija zove ${code("decrease-key")}, jer Dijkstrin algoritam cenu samo smanjuje. Tada je dovoljno penjanje. Čim rok može i da se udalji, treba i silaženje. Lenjo brisanje je na to osetljivo na drugi način: kad se rok <b>približi</b>, stari zapis ostane daleko pozadi i čeka dugo, a kad se udalji, stari izađe ranije, ali pre nego što je potreban, pa se plaća odmah.</p>`],
      ["Analogija", `
        <p>Čekaonica u kojoj se red menja po hitnosti. Kad se nekome stanje pogorša, sestra ga ne traži prozivanjem od stolice do stolice: na kartonu piše na kojoj stolici sedi. To radi samo dok svako premeštanje na drugu stolicu upiše i u karton. Lenji oblik je drugačiji: izda se nov broj, a kad se prozove stari, niko se ne javi.</p>`],
      ["Kako se implementira", `
        <ol><li>Kreni od obične gomile nad parovima (važnost, ključ), da se u poređenju ne ide u drugi niz.</li>
        <li>Dodaj ${code("place")}, i jednu jedinu funkciju koja upisuje u gomilu.</li>
        <li>Napiši popravku koja proba naviše, pa ako se ništa nije pomerilo, naniže. Koriste je i izmena i izbacivanje.</li>
        <li>Neka ${code("pop")} bude izbacivanje ključa sa vrha, da postoji samo jedan put kroz kod.</li>
        <li>Testiraj protiv prolaza kroz niz, sa malim rasponom rokova, da jednakih bude mnogo.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> broj parova u gomili je broj ključeva koji čekaju, pa su i ${code("len")} i ${code("peek")} tačni bez čišćenja.</li>
        <li><b>Za:</b> ključ može da izađe i iz sredine, u O(log n), i iza njega ne ostane ništa.</li>
        <li><b>Protiv:</b> svako pomeranje su dva upisa, a drugi je na nasumičnom mestu u memoriji.</li>
        <li><b>Protiv:</b> ${code("place")} zauzima mesto i za ključeve koji trenutno ne čekaju.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page("data_structures/binary_heap", "Binary heap")}</b>: gomila bez evidencije, i zašto popravka ide jednim putem.</li>
        <li><b>${page("algorithms/dijkstra", "Dijkstra's algorithm")}</b>: najpoznatiji korisnik; tamo je oblik sa lenjim brisanjem.</li>
        <li><b>${page("data_structures/timing_wheel", "Timing wheel")}</b>: isti posao kad je važnost trenutak na satu.</li>
        <li><b>${page("data_structures/slab_generations", "Slab with generations")}</b>: odakle mali brojevi za ključeve kad se zapisi stalno dodaju i brišu.</li>
        <li><a href="../pairing_heap/index.html"><b>Pairing heap</b></a>: kad se redovi stalno spajaju, a važnost se ne menja.</li></ul>`],
    ],
  };

  LC.start({
    title: "Indexed heap", group: "Queues", home: "data_structures/index.html", strict: true,
    summary: "Red po roku u kom se rok menja dok ključ čeka: uz gomilu stoji i niz sa mestom svakog ključa, pa izmena popravi jedan put, bez traženja.",
    input: {
      fields: [{ id: "ops", label: "redom: a:40 postavi rok, - izvadi najraniji, -a izbaci", size: 62 }],
      presets: [
        { label: "Rok se približi, pa se udalji", values: { ops: "a:40 b:55 c:30 d:70 e:60 f:80 f:20 - c:75 - -b -" } },
        { label: "Isti ključ se menja mnogo puta", values: { ops: "a:50 b:60 c:70 c:65 c:55 c:45 c:80 c:40 - -" } },
        { label: "Rok ode, pa se vrati na stari", values: { ops: "a:40 b:45 c:60 a:50 a:40 - - -" } },
        { label: "Izbacivanje iz sredine, pa naviše", values: { ops: "a:10 b:50 c:20 d:60 e:70 f:25 g:30 -d - -" } },
        { label: "Bez izmena: dovoljna je obična gomila", values: { ops: "a:40 b:20 c:60 d:10 e:50 - - -" } },
      ],
      parse(v) {
        const waiting = new Set(); let most = 0;
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          if (/^[-−–]$/.test(s)) { return { pop: true }; }
          let m = /^[-−–]([a-h])$/.exec(s);
          if (m) return { del: LETTERS.indexOf(m[1]) };
          m = /^([a-h]):(\d{1,2})$/.exec(s);
          if (!m || Number(m[2]) < 1) throw new Error(`„${s}“ nije ni rok (a:40, od 1 do ${HIGH}), ni -, ni -a. Ključevi su slova od a do h.`);
          return { set: LETTERS.indexOf(m[1]), due: Number(m[2]) };
        });
        if (ops.length < 3 || ops.length > MOST) throw new Error(`Za prikaz treba od 3 do ${MOST} operacija.`);
        let now = [];
        for (const o of ops) {
          if (o.pop) { if (!now.length) throw new Error("Vadi se iz praznog reda."); now.sort(less).shift(); }
          else if (o.del != null) { if (!now.some((e) => e.k === o.del)) throw new Error(`Ključ ${L(o.del)} u tom trenutku ne čeka, pa ne može da se izbaci.`); now = now.filter((e) => e.k !== o.del); }
          else { now = now.filter((e) => e.k !== o.set); now.push({ k: o.set, d: o.due }); }
          most = Math.max(most, now.length); waiting.add(now.length);
        }
        if (most < 2) throw new Error("U nekom trenutku treba da čekaju bar dva ključa.");
        if (ops.filter((o) => o.set != null).length > 12) throw new Error("Za prikaz najviše 12 postavljanja roka.");
        if (!ops.some((o) => o.pop)) throw new Error("Bar jednom treba nešto izvaditi: dodaj znak -.");
        return { ops };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), high = rnd() < 0.3 ? 4 : HIGH, many = 2 + below(7), ops = [{ set: 0, due: 1 + below(high) }, { set: 1, due: 1 + below(high) }];
        let now = ops.map((o) => ({ k: o.set, d: o.due })), sets = 2;
        for (let left = below(MOST - 2); left > 0; left--) {
          const dice = rnd();
          if (now.length && dice < 0.25) { ops.push({ pop: true }); now.sort(less).shift(); }
          else if (now.length && dice < 0.35) { const { k } = now[below(now.length)]; ops.push({ del: k }); now = now.filter((e) => e.k !== k); }
          else if (sets < 11) { const k = below(many), due = 1 + below(high); sets++; ops.push({ set: k, due }); now = now.filter((e) => e.k !== k); now.push({ k, d: due }); }
        }
        if (!now.length) ops.push({ set: 0, due: 1 + below(high) });
        ops.push({ pop: true });
        return { ops: ops.slice(-MOST).length === ops.length ? ops : [...ops.slice(0, 2), { pop: true }] };
      },
      /** Nezavisno od scena: za svako vađenje se rokovi izračunaju iz svih ranijih operacija. */
      valid({ ops }, ans) {
        const due = new Map(), out = [], first = () => [...due].reduce((a, b) => (b[1] < a[1] || (b[1] === a[1] && b[0] < a[0]) ? b : a)), show = ([k, d]) => `${L(k)} ${d}`;
        for (const o of ops) { if (o.set != null) due.set(o.set, o.due); else if (o.del != null) due.delete(o.del); else { const e = first(); out.push(show(e)); due.delete(e[0]); } }
        const rest = []; while (due.size) { const e = first(); rest.push(show(e)); due.delete(e[0]); }
        return ans === `izašlo: ${out.join(", ") || "ništa"}; čeka: ${rest.join(", ") || "ništa"}`;
      },
    },
    scenes: [task, scan, lazy, tree, indexed], compare, deep,
  });
})();
