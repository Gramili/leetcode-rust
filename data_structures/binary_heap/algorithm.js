// Binary heap: red po važnosti kao gomila u nizu. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CAP = 10;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const compares = (n) => `${n} ${plural(n, "poređenje", "poređenja", "poređenja")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const HEAPSORT = "algorithms/heapsort", DIJKSTRA = "algorithms/dijkstra";
  const top = (left, right) => [...(left ? [label("top", 8, 22, left)] : []), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];
  const up = (i) => (i - 1) >> 1;
  const values = (a) => a.map((x) => x.v);
  const textOf = (a) => (a.length ? a.join(" ") : "ništa");
  const answerOf = (out, rest) => `izlazi: ${textOf(out)}; ostaje: ${textOf([...rest].sort((a, b) => a - b))}`;

  // ---------- crtanje ----------
  const CW = 44, CH = 30, PITCH = 58;
  const spot = (i) => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return { x: ((k + 0.5) * W) / 2 ** d, y: 42 + d * PITCH }; };
  /** Niz `a` nacrtan kao stablo; oznake su vezane za element, pa se zamena vidi kao kretanje. */
  function drawTree(a, { look = () => "idle", edge = () => "idle" } = {}) {
    const out = [];
    a.forEach((e, i) => { if (i) { const p = spot(up(i)), c = spot(i); out.push(mark.link("w" + i, p.x, p.y + CH, c.x, c.y, { state: edge(i) })); } });
    a.forEach((e, i) => { const { x, y } = spot(i); out.push(mark.cell("t" + e.id, x - CW / 2, y, CW, CH, String(e.v), { size: 16, state: look(i) })); });
    return out;
  }
  const rowX = (i) => (W - CAP * 62) / 2 + i * 62;
  const drawRow = (a, y, look = () => "idle") => a.map((e, i) => mark.cell("r" + e.id, rowX(i), y, 56, 34, String(e.v), { size: 16, sub: String(i), state: look(i) }));
  const drawOut = (out, y) => label("out", 8, y, `izašlo: ${textOf(out)}`);

  /** Isti postupak kao u Rustu; `seen(what, info)` se zove pre svake promene i posle nje. */
  function sink(a, at, seen = () => {}) {
    for (;;) {
      let child = 2 * at + 1;
      if (child >= a.length) return seen("leaf", { at });
      const kids = [child, child + 1].filter((i) => i < a.length);
      if (kids.length > 1 && a[kids[1]].v > a[child].v) child = kids[1];
      const stop = a[child].v <= a[at].v;
      seen("look", { at, child, kids, stop });
      if (stop) return;
      [a[at], a[child]] = [a[child], a[at]];
      at = child;
    }
  }
  const heapify = (a) => { for (let i = (a.length >> 1) - 1; i >= 0; i--) sink(a, i); return a; };

  // ---------- zadatak ----------
  /** Stanje u kom najviše elemenata čeka. */
  function fullest(ops) {
    let now = [], best = [];
    for (const op of ops) {
      if (op.push != null) now.push(op.push);
      else now.splice(now.indexOf(Math.max(...now)), 1);
      if (now.length > best.length) best = [...now];
    }
    return best;
  }
  const BARS = [["uređen niz: pomeranja", 1000000, "do 1.000.000"], ["neuređen niz: poređenja", 1000000, "999.999"], ["gomila: koraka jednim putem", 19, "najviše 19"]];
  const finish = (ops) => {
    const now = [], out = [];
    for (const op of ops) if (op.push != null) now.push(op.push); else out.push(now.splice(now.indexOf(Math.max(...now)), 1)[0]);
    return answerOf(out, now);
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Za vrh ne treba ceo redosled", height: 384,
    lead: "Elementi stižu i odlaze naizmenično, a odlazi uvek najveći. Slika pokazuje da je uređen niz previše reda, neuređen premalo, a da između postoji raspored u kom se posle svake promene popravlja samo jedan put.",
    article: [
      ["Šta se traži", `
        <p>Red po važnosti (engl. <i>priority queue</i>) ima dve operacije: ${code("push")} ubaci element, a ${code("pop")} izvadi <b>najveći</b> od onih koji trenutno čekaju. Poslovi po hitnosti, događaji po vremenu, putevi po dužini: svuda je pitanje isto, ko je sledeći.</p>
        <p>U polju za unos brojevi ulaze redom kojim su napisani, a ${code("-")} vadi najveći. Odgovor je spisak onog što je izašlo i onog što je ostalo.</p>`],
      ["Zašto nije dovoljno jednom urediti", `
        <p>Da svi stignu pre prvog vađenja, bilo bi dovoljno jedno uređivanje. Ovde se ubacivanja i vađenja <b>smenjuju</b>: posle svakog vađenja može da stigne nešto novo, i to veće od svega što čeka. Zato se cena meri po jednom paru ubacivanja i vađenja.</p>`],
      ["Ključno zapažanje", `
        <p>Uređen niz zna odnos svaka dva elementa. Pitanje „ko je najveći“ toliko ne traži. Dovoljno je da se elementi slože u stablo u kom <b>nijedno dete nije veće od svog roditelja</b>. Tada je najveći na vrhu: od svakog elementa se penjanjem stiže do vrha, a usput vrednost nikad ne opada.</p>
        <p>O dva brata takvo stablo ne kaže ništa, i baš ta neodređenost je ušteda. Isti elementi smeju da stoje na mnogo načina, pa se posle promene ne mora vratiti jedan određen raspored, nego bilo koji ispravan. Najbliži ispravan je uvek na <b>jednom putu</b> između vrha i dna.</p>`],
      ["Zašto baš jedan put", `
        <p>Pravilo povezuje samo roditelja i dete. Kad se promeni jedno polje, sporne su samo veze koje to polje dodiruju. Zamena sa roditeljem ispravi donju vezu, a spornu pomeri za nivo naviše. Veza ka drugom detetu ne može da se pokvari, jer na mesto roditelja dolazi nešto još veće.</p>
        <p>Put ima onoliko koraka koliko stablo ima nivoa ispod vrha. Kad su svi nivoi osim poslednjeg puni, milion elemenata staje u 20 nivoa, pa je koraka najviše 19.</p>`],
    ],
    frames({ ops }) {
      const vals = fullest(ops), n = vals.length, f = [], items = vals.map((v, id) => ({ v, id }));
      const big = Math.max(...vals), low = Math.min(...vals) - 1, most = items.findIndex((e) => e.v === big);
      f.push({ kind: "row", a: items, look: (i) => (i === most ? "active" : "compare"), top: "neuređen niz", right: `za jedno vađenje: ${compares(n - 1)}`, say: `Ovoliko elemenata čeka u najpunijem trenutku, redom kojim su stigli. Najveći je <b>${big}</b>, ali to se zna tek kad se pregledaju svi. Posle vađenja ostali su opet nepoznati, i sledeće vađenje kreće iz početka.` });
      const row = [{ v: low, id: "n" }, ...[...items].sort((a, b) => a.v - b.v)];
      f.push({ kind: "row", a: row, look: (i) => (i ? "compare" : "active"), top: `uređen niz, stigao je ${low}`, right: `pomereno: ${n}`, say: `U uređenom nizu je najveći uvek na kraju i izlazi bez traženja. Zato je skupo ubacivanje: ${low} je manji od svih, pa se svih ${n} pomera za jedno mesto. Održava se pun redosled, a pita se samo za jednog.` });
      const heap = heapify([...items]), sizes = heap.map(() => 1);
      for (let i = n - 1; i > 0; i--) sizes[up(i)] += sizes[i];
      let all = 1; for (let i = 2; i <= n; i++) all *= i;
      const ways = all / sizes.reduce((a, b) => a * b, 1), num = (x) => x.toLocaleString("de-DE");
      f.push({ kind: "tree", a: heap, look: (i) => (i ? "idle" : "found"), top: "nijedno dete nije veće od roditelja", right: `ispravnih rasporeda: ${num(ways)}`, say: `Slabije pravilo: svaki element je najviše koliko i onaj iznad njega. Najveći je zato na vrhu, a o braći se ne zna ništa. ${n} različitih brojeva uređen niz može da složi na jedan način, a ovako na <b>${num(ways)}</b>. Toliko slobode ostaje da popravka bude mala.` });
      const fresh = [...heap, { v: big + 1, id: "n" }], path = []; for (let i = n; ; i = up(i)) { path.push(i); if (!i) break; }
      f.push({ kind: "tree", a: fresh, look: (i) => (i === n ? "active" : path.includes(i) ? "compare" : "idle"), edge: (i) => (path.includes(i) ? "compare" : "idle"), top: `stigao je ${big + 1}`, right: `sporno: ${path.length - 1} od ${n} veza`, say: `Stiže ${big + 1}, veći od svih, i staje na prvo slobodno mesto. Sporan je samo put od njega do vrha, ${path.length - 1} ${plural(path.length - 1, "veza", "veze", "veza")}. Na svim ostalim mestima su isti elementi kao i pre, pa tamo nema šta da se proverava.` });
      const risen = [...fresh]; for (let i = n; i; i = up(i)) [risen[i], risen[up(i)]] = [risen[up(i)], risen[i]];
      f.push({ kind: "tree", a: risen, look: (i) => (i === 0 ? "found" : path.includes(i) ? "seen" : "idle"), edge: (i) => (path.includes(i) ? "active" : "idle"), top: "posle penjanja", right: `zamena: ${path.length - 1}`, say: `Svaki korak ga zameni sa roditeljem. Oni sa puta su sišli za po jedan nivo, a netaknuto je ostalo ${n + 1 - path.length} ${plural(n + 1 - path.length, "polje", "polja", "polja")}. I drugo dete svakog polja sa puta je i dalje ispod većeg od sebe, jer je na to mesto došao neko veći.` });
      f.push({ kind: "bars", upto: 2, top: "najgori slučaj, milion elemenata koji čekaju", right: "", say: "Na malom primeru su razlike male, pa evo računa za milion. Oba niza rade za svakog novog ili za svakog koji izlazi posao veličine celog niza." });
      f.push({ kind: "bars", upto: 3, answer: finish(ops), top: "najgori slučaj, milion elemenata koji čekaju", right: "", say: `Put kroz puno stablo od milion elemenata ima najviše <b>19</b> koraka, jer svaki nov nivo udvostruči broj mesta. Vađenje na svakom koraku poredi dvoje dece, pa je poređenja do 38. Kako se to zapisuje bez ijedne strelice, pokazuje treća scena. Za unos iznad, ${finish(ops).replace(";", ", a").replace("izlazi:", "izlazi").replace("ostaje:", "ostaje")}.` });
      return f;
    },
    draw(f) {
      const out = top(f.top, f.right);
      if (f.kind === "row") { const x0 = (W - f.a.length * 64) / 2; return [...out, ...f.a.map((e, i) => mark.cell("t" + e.id, x0 + i * 64, 150, 58, 42, String(e.v), { size: 18, state: f.look(i) }))]; }
      if (f.kind === "tree") return [...out, ...drawTree(f.a, f), ...drawRow(f.a.slice(0, CAP), 290, f.look)];
      return [...out, ...BARS.slice(0, f.upto).flatMap(([name, v, text], i) => [label("bn" + i, 24, 84 + i * 90, name), mark.cell("b" + i, 24, 96 + i * 90, Math.max(6, (v / 1000000) * 540), 34, "", { state: i < 2 ? "compare" : "found" }), strong("bv" + i, 40 + Math.max(6, (v / 1000000) * 540), 119 + i * 90, text)])];
    },
  };

  // ---------- 1. neuređen niz ----------
  const unsorted = {
    id: "neuredjen", tab: "1. Neuređen niz", name: "Neuređen niz", file: "unsorted", title: "Ubaci bilo gde, pa traži svaki put", height: 250,
    time: "O(n)", space: "O(n)",
    lead: "Novi element ide na kraj, bez ikakvog reda. Cena se plaća pri vađenju: najveći može da bude bilo gde, pa se gledaju svi.",
    pro: "Ubacivanje je jedan upis; pravljenje od gotovog niza ne košta ništa", con: "Svako vađenje pregleda sve koji čekaju, i ništa od toga ne zapamti",
    article: [
      ["Ideja", `
        <p>Ne radi ništa dok neko ne pita. ${code("push")} dopiše na kraj ${code("Vec")}-a, a ${code("pop")} prođe ceo niz, zapamti mesto najvećeg i izvadi ga.</p>`],
      ["Zašto je tačno", `
        <p>Posle prolaza do mesta i, ${code("best")} pokazuje na najveći među prvih i + 1. To važi na početku, kad je pregledan samo prvi, i svaki korak ga održava. Na kraju su pregledani svi.</p>`],
      ["Rupa posle vađenja", `
        <p>${code("remove")} bi pomerio sve iza izvađenog. Pošto redosled ovde ništa ne znači, ${code("swap_remove")} u rupu stavi poslednji element, i to je gotovo u jednom koraku. Pomeranje bi bilo drugi O(n) posao preko prvog.</p>`],
      ["Kad je ovo dovoljno", `
        <p>Kad elemenata ima desetak, pregled je kratak i ide redom kroz memoriju. Isto tako kad se vadi <b>samo jednom</b>: pregled ima n − 1 poređenje, a svaka priprema mora da dodirne sve bar toliko puta. Već za deset vađenja to ne mora da važi; koliko tačno, kaže raspored „deset najvećih“ u poređenju.</p>`],
      ["Zamka", `
        <p>Spor je tek kad red naraste. Program sa pedeset poslova radi jednako dobro, a sa sto hiljada svako vađenje čita ceo niz, i ukupno je O(n²). Ništa u kodu ne upozorava na to.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("swap_remove")} na praznom nizu prekida program, pa se prazan red proverava pre njega.</li>
        <li>Kraći oblik je ${code("iter().enumerate().max_by_key(...)")}, ali ${code("max_by_key")} za jednake vraća poslednji, a petlja ovde prvi. Za broj je svejedno; za zapis koji nosi još nešto nije.</li></ul>`],
    ],
    frames({ ops }) {
      const a = [], out = [], f = []; let total = 0;
      const snap = (o) => f.push({ a: [...a], out: [...out], right: `poređenja: ${total}`, look: {}, ...o });
      ops.forEach((op, id) => {
        if (op.push != null) {
          a.push({ v: op.push, id });
          snap({ look: { [a.length - 1]: "active" }, top: `ubacuje se ${op.push}`, hl: ["self.items.push(item);"], say: id === 0 ? `${op.push} ulazi u prazan red. Za ubacivanje se ništa ne poredi.` : id === 1 ? `${op.push} staje na kraj, ma koliki bio. Nijedan drugi se nije pomerio.` : `${op.push} ide na kraj, na mesto ${a.length - 1}.` });
          return;
        }
        let best = 0; a.forEach((e, i) => { if (e.v > a[best].v) best = i; });
        total += a.length - 1;
        snap({ look: Object.fromEntries(a.map((_, i) => [i, i === best ? "found" : "compare"])), top: "vadi se najveći", hl: ["if self.items[i] > self.items[best] {", "best = i;"], say: a.length === 1 ? `Čeka samo ${a[0].v}, pa je on najveći bez poređenja.` : `Pregledaju se svi: ${compares(a.length - 1)}. Najveći je <b>${a[best].v}</b>, na mestu ${best}.` });
        const gone = a[best], last = a.pop(); if (last !== gone) a[best] = last; out.push(gone.v);
        snap({ look: last === gone ? {} : { [best]: "seen" }, top: `izašao je ${gone.v}`, hl: ["Some(self.items.swap_remove(best))"], say: `${last === gone ? "Bio je poslednji u nizu, pa rupe nema." : `U rupu je došao poslednji, ${last.v}. Ostali stoje gde su bili.`} Ko je sada najveći, ne zna se.` });
      });
      snap({ look: Object.fromEntries(a.map((_, i) => [i, "dim"])), top: "kraj", right: `ukupno poređenja: ${total}`, answer: answerOf(out, values(a)), hl: ["pub fn pop(&mut self) -> Option<T> {"], say: `Izašlo je ${textOf(out)}, uz ukupno ${compares(total)}. Sva su potrošena na vađenja, a svako kreće od nule.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawRow(f.a, 90, (i) => f.look[i] ?? "idle"), drawOut(f.out, 222)],
  };

  // ---------- 2. uređen niz ----------
  const ordered = {
    id: "uredjen", tab: "2. Uređen niz", name: "Uređen niz", file: "sorted", title: "Najveći je uvek na kraju, a ubacivanje pomera", height: 250,
    time: "O(n)", space: "O(n)",
    lead: "Niz je stalno uređen od najmanjeg do najvećeg. Vađenje je skidanje sa kraja, a svaki novi element mora da se uglavi na svoje mesto.",
    pro: "Vađenje je jedan korak; ceo redosled je poznat u svakom trenutku", con: "Ubacivanje pomera sve veće od novog",
    article: [
      ["Ideja", `
        <p>Obrnuto od prethodnog: posao se radi pri ubacivanju. Mesto se nađe ${page("algorithms/binary_search", "polovljenjem")}, pa se sve veće od novog pomeri za jedno polje.</p>`],
      ["Zašto od najmanjeg ka najvećem", `
        <p>Niz je na kraju jeftin, a na početku skup. Najveći izlazi najčešće, pa treba da stoji na kraju. Obrnut redosled bi svako vađenje pretvorio u pomeranje celog niza, i tada bi skupe bile obe operacije.</p>`],
      ["Poređenja nisu isto što i pomeranja", `
        <p>${code("partition_point")} nađe mesto uz oko log₂ n poređenja, dakle skoro besplatno. Skupo je ${code("insert")}, koji mora da napravi mesto. Zato ovde brojač broji pomerene elemente. Pomeranje je kopiranje susednih bajtova, što procesor radi vrlo brzo, pa ovaj oblik izdrži duže nego što O(n) nagoveštava.</p>`],
      ["Kad je baš ovo pravo", `
        <ul><li>Kad treba i nešto osim najvećeg: drugi po redu, sredina, svi iznad neke granice.</li>
        <li>Kad svi stignu pre prvog vađenja: jedno ${code("sort_unstable")} zameni n ubacivanja, i posle toga svako vađenje je jedan korak.</li>
        <li>Kad novi skoro uvek staju blizu kraja, pa se pomera malo.</li></ul>`],
      ["Zamka", `
        <p>${code("binary_search")} vraća ${code("Ok")} ili ${code("Err")}, i oba slučaja nose mesto. Ko obradi samo ${code("Err")}, izgubi element koji već postoji. ${code("partition_point")} nema tu granu: vraća mesto iza svih koji nisu veći.</p>`],
    ],
    frames({ ops }) {
      let a = []; const out = [], f = []; let total = 0;
      const snap = (o) => f.push({ a: [...a], out: [...out], right: `pomereno: ${total}`, look: {}, ...o });
      ops.forEach((op, id) => {
        if (op.push != null) {
          const at = a.filter((e) => e.v <= op.push).length, moved = a.length - at;
          a.splice(at, 0, { v: op.push, id }); total += moved;
          snap({ look: Object.fromEntries(a.map((_, i) => [i, i === at ? "active" : i > at ? "compare" : "idle"])), top: `ubacuje se ${op.push}`, hl: moved ? ["self.items.partition_point(|other| *other <= item);", "self.items.insert(at, item);"] : ["self.items.insert(at, item);"], say: id === 0 ? `${op.push} ulazi u prazan red.` : moved ? `Mesto za ${op.push} je ${at}. Pre toga ${moved === 1 ? "se jedan veći pomerio" : `su se veći pomerili, njih ${moved},`} za jedno polje udesno.` : `${op.push} nije manji ni od jednog, pa staje na kraj i ništa ne pomera.` });
          return;
        }
        const gone = a.pop(); out.push(gone.v);
        snap({ look: a.length ? { [a.length - 1]: "found" } : {}, top: `izašao je ${gone.v}`, hl: ["self.items.pop()"], say: `Najveći, <b>${gone.v}</b>, bio je na kraju. ${a.length ? `Sledeći je odmah poznat: ${a.at(-1).v}.` : "Red je sada prazan."}` });
      });
      snap({ look: Object.fromEntries(a.map((_, i) => [i, "dim"])), top: "kraj", right: `ukupno pomereno: ${total}`, answer: answerOf(out, values(a)), hl: ["pub fn pop(&mut self) -> Option<T> {"], say: `Izašlo je ${textOf(out)}. Pomeranja: ${total}. ${a.length > 1 ? "Elementi koji su ostali su potpuno uređeni, iako to niko nije tražio." : "Sav posao je bio pri ubacivanju."}` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawRow(f.a, 90, (i) => f.look[i] ?? "idle"), drawOut(f.out, 222)],
  };

  // ---------- 3. gomila ----------
  const heapScene = {
    id: "gomila", tab: "3. Gomila", name: "Gomila", file: "heap", title: "Novi se penje, a zamena za vrh tone", height: 384, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Potpuno stablo zapisano u običnom nizu. Ubacivanje popravlja put naviše, vađenje put naniže, a sve ostalo se ne dira.",
    pro: "Obe operacije su O(log n) i u najgorem slučaju; bez ijednog pokazivača, samo niz; pravljenje odjednom je O(n)", con: "Zna se samo najveći: za traženje, drugi po redu ili obilazak po veličini nije napravljena",
    article: [
      ["Ideja", `
        <p>Pravilo je jedno: <b>nijedno dete nije veće od svog roditelja</b>. Novi element staje na kraj niza, pa se menja sa roditeljem dok je veći od njega. Kad vrh izađe, na njegovo mesto dolazi poslednji iz niza, pa se spušta tako što se menja sa većim detetom.</p>`],
      ["Zašto uvek kraj niza", `
        <p>Stablo mora da ostane bez rupa, jer se mesta dece računaju iz mesta roditelja. Jedino polje koje može da se doda ili ukloni bez rupe je poslednje. Zato i ubacivanje i vađenje prvo urade to, a tek onda popravljaju vrednosti.</p>
        <p>Zbog istog razloga stablo ne može da se izrodi u lanac, kao ${page("data_structures/b_tree", "binarno stablo pretrage")}: oblik zavisi samo od broja elemenata, a nikad od redosleda.</p>`],
      ["Zašto je ubacivanje tačno", `
        <p>Pre ubacivanja pravilo važi svuda. Posle njega je sporna samo veza novog i njegovog roditelja. Ako je novi veći, zamena je ispravi. Drugo dete istog roditelja je bilo najviše koliko i stari roditelj, a novi je još veći, pa je i ta veza dobra. Sporna ostaje samo veza jedan nivo više. Petlja staje kad je veza dobra ili kad nema roditelja.</p>`],
      ["Zašto se spušta ka većem detetu", `
        <p>Ko dođe gore, biće roditelj drugom detetu. Ako gore ode manje dete, veće ostane ispod njega i pravilo je prekršeno na drugoj strani. Zato se prvo porede deca, pa tek onda veće od njih sa onim koji tone. To su dva poređenja po nivou, a pri penjanju je jedno.</p>`],
      ["Zašto se vađenje skoro uvek spusti do dna", `
        <p>Na vrh je došao element sa dna, a tamo su uglavnom mali. Zato vađenje najčešće pređe celu visinu. Ubacivanje je obrnuto: nasumičan novi element ima iznad sebe već dobro uređen put i obično stane odmah, posle jedne ili dve provere. U proseku je dakle O(1), a u najgorem O(log n). Test uz kod je izbrojao između 2 i 2,5 poređenja po ubacivanju.</p>`],
      ["Složenost", `
        <p>Nivoa ispod vrha je ⌊log₂ n⌋: za 1.000 elemenata 9, za milion 19. Ubacivanje ima najviše toliko poređenja, a vađenje dvaput toliko. Pogled na vrh je O(1). Memorija je samo niz: nijedan broj deteta, nijedan pokazivač i nijedno posebno zauzimanje po elementu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Za ${code("at = 0")} bi ${code("(at - 1) / 2")} oduzimalo od nule, što u razvojnoj verziji prekida program. Zato je uslov petlje ${code("at > 0")}.</li>
        <li>${code("swap_remove(0)")} radi baš ono što treba: skine prvi i na njegovo mesto stavi poslednji.</li>
        <li>${code("self.items.get(child + 1)")} vrati ${code("None")} kad desnog deteta nema, pa poseban uslov za granicu ne treba.</li>
        <li>Dovoljno je ${code("T: Ord")}: elementi se samo porede i menjaju mesta, ne kopiraju se.</li></ul>`],
    ],
    frames({ ops }) {
      const a = [], out = [], f = []; let total = 0;
      const snap = (o) => f.push({ a: [...a], out: [...out], right: `poređenja: ${total}`, look: {}, wire: null, ...o });
      let climbs = 0, sinks = 0;
      ops.forEach((op, id) => {
        if (op.push != null) {
          a.push({ v: op.push, id });
          let at = a.length - 1; const cap = `ubacuje se ${op.push}`;
          if (!at) return snap({ look: { 0: "active" }, top: cap, hl: ["self.items.push(item);"], say: `${op.push} ulazi u prazan red i odmah je na vrhu.` });
          for (let first = true; at > 0; first = false) {
            const p = up(at), stop = a[at].v <= a[p].v;
            total++;
            const head = first ? `${op.push} staje na kraj niza, mesto ${at}. Roditelj je na mestu (${at} − 1) / 2 = ${p}, i to je ${a[p].v}. ` : `Sada je na mestu ${at}, a roditelj na mestu ${p} je ${a[p].v}. `;
            snap({ look: { [at]: "active", [p]: "compare" }, wire: at, top: cap, hl: [...(first ? ["self.items.push(item);"] : []), stop ? "if self.items[at] <= self.items[up] {" : "self.items.swap(at, up);"], say: head + (stop ? `${op.push} nije veći, pa ostaje tu. Iznad je sve kao i pre.` : `${op.push} je veći, pa menjaju mesta.${at % 2 || climbs++ ? "" : " Drugo dete tog roditelja nije veće ni od njega, pa je za njega ova zamena bezbedna."}`) });
            if (stop) return;
            [a[at], a[p]] = [a[p], a[at]]; at = p;
          }
          return snap({ look: { 0: "found" }, top: cap, hl: ["while at > 0 {"], say: `${op.push} je stigao do vrha: od sada je on najveći koji čeka.` });
        }
        const gone = a[0], last = a[a.length - 1], cap = `vadi se ${gone.v}`;
        snap({ look: { [a.length - 1]: "active", 0: "found" }, top: cap, hl: ["let top = self.items.swap_remove(0);"], say: a.length === 1 ? `Čeka samo ${gone.v}. Izlazi, i red ostaje prazan.` : `Najveći, <b>${gone.v}</b>, je na vrhu i izlazi bez traženja. Da u stablu ne ostane rupa, na njegovo mesto ide poslednji iz niza, ${last.v}.` });
        out.push(gone.v); a.pop();
        if (!a.length) return snap({ top: cap, hl: ["return None;"], say: "Red je prazan. Sledeće vađenje bi vratilo <code>None</code>." });
        a[0] = last;
        let first = true;
        sink(a, 0, (what, o) => {
          if (what === "leaf") { if (first || a.length < 3) snap({ look: { [o.at]: "seen" }, top: cap, hl: ["if child >= self.items.len() {"], say: `${last.v} ispod sebe nema nikoga, pa je popravka gotova.` }); else snap({ look: { [o.at]: "seen" }, top: cap, hl: ["if child >= self.items.len() {"], say: `${last.v} je stigao do dna: ispod mesta ${o.at} nema dece.` }); return; }
          total += o.kids.length;
          const [l, r] = o.kids, pick = r == null ? `Dete je samo jedno, ${a[l].v}.` : a[l].v === a[r].v ? `Deca su jednaka, ${a[l].v}, pa se uzima levo.` : `Od dece ${a[l].v} i ${a[r].v} veće je ${a[o.child].v}.`;
          snap({ look: { ...Object.fromEntries(o.kids.map((k) => [k, k === o.child ? "compare" : "seen"])), [o.at]: "active" }, wire: o.child, top: cap, hl: [...(o.child !== l ? ["child += 1;"] : []), o.stop ? "if self.items[child] <= self.items[at] {" : "self.items.swap(at, child);"], say: `${pick} ${o.stop ? `Ni ono nije veće od ${last.v}, pa ${last.v} ostaje na mestu ${o.at}.` : `Veće je i od ${last.v}, pa ide gore, a ${last.v} na mesto ${o.child}.${sinks++ || r == null ? "" : " Da je gore otišlo manje, veće bi ostalo ispod njega."}`}` });
          first = false;
        });
      });
      snap({ look: Object.fromEntries(a.map((_, i) => [i, i ? "dim" : "found"])), top: "kraj", right: `ukupno poređenja: ${total}`, answer: answerOf(out, values(a)), hl: ["pub fn peek(&self) -> Option<&T> {"], say: `Izašlo je ${textOf(out)}, uz ${compares(total)}. ${a.length ? `Sledeći bi bio ${a[0].v}, i za to ne treba ništa da se računa.` : "Red je prazan."}${a.length > 2 && values(a).some((v, i) => i && a[i - 1].v < v) ? " Niz ispod stabla nije uređen, i ne mora da bude." : ""}` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawTree(f.a, { look: (i) => f.look[i] ?? "idle", edge: (i) => (i === f.wire ? "active" : "idle") }), ...drawRow(f.a, 278, (i) => f.look[i] ?? "idle"), drawOut(f.out, 368)],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata koji čekaju",
    layouts: [["stalno", "stalno n čeka"], ["deset", "deset najvećih od n"], ["talas", "svi uđu, pa svi izađu"]],
    benchNote: "Nanosekunde. <b>Stalno n čeka</b>: jedno vađenje i jedno ubacivanje, zajedno. <b>Deset najvećih</b>: ceo posao, od gotovog niza do desetog izvađenog. <b>Svi uđu, pa svi izađu</b>: ceo posao podeljen sa n. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Elementi su <code>u64</code>, i nov je uvek manji od izvađenog za nasumičan iznos, kao u rasporedu događaja. Gde kolona nema broj, posao je O(n²) i predugo bi trajao. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: gomila",
    verdict(bench, num) {
      const N = 100000, M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns == null ? "nije mereno" : ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other, gen, nom) => (other / mine >= 1.15 ? `${r(other / mine)} puta brža od ${gen}` : mine / other >= 1.15 ? `${r(mine / other)} puta sporija od ${gen}` : `otprilike jednako brza kao ${nom}`);
      const s = at(bench.stalno, N), tiny = at(bench.stalno, 10), ten = at(bench.deset, M), all = at(bench.talas, M), big = at(bench.stalno, M);
      const names = [["unsorted", "neuređen niz"], ["sorted", "uređen niz"], ["heap", "gomila"]];
      const first = names.filter(([k]) => k !== "heap").sort((a, b) => ten[a[0]] - ten[b[0]])[0];
      return `<p>Gomila je jedina od tri sa O(log n) za obe operacije, bez obzira na to kojim redom elementi stižu. Kad stalno čeka ${num(N)} elemenata, par vađenja i ubacivanja traje ${t(s.heap)}: ${versus(s.heap, s.sorted, "uređenog niza", "uređen niz")} (${t(s.sorted)}) i ${versus(s.heap, s.unsorted, "neuređenog", "neuređen")} (${t(s.unsorted)}).</p>
        <ul><li><b>Mali red:</b> kad čeka samo 10 elemenata, gomila je ${versus(tiny.heap, tiny.unsorted, "neuređenog niza", "neuređen niz")} (${t(tiny.heap)} prema ${t(tiny.unsorted)}) i ${versus(tiny.heap, tiny.sorted, "uređenog", "uređen")} (${t(tiny.sorted)}). Na toj veličini odlučuju sitnice, a ne složenost.</li>
        <li><b>Samo nekoliko vađenja:</b> za deset najvećih od ${num(M)}, brži od dva niza je ${first[1]} sa ${t(ten[first[0]])}, a gomila napravljena odjednom troši ${t(ten.heap)}. Deset pregleda je oko 10 · n poređenja, a pravljenje gomile najviše 2 · n, ali uz pomeranje elemenata. Za samo jedno ili dva vađenja računica je zato drugačija.</li>
        <li><b>Sve odjednom:</b> kad svih ${num(M)} uđe, pa svih izađe, gomila troši ${t(all.heap)} po elementu. Ako posle prvog vađenja više ništa ne stiže, isti posao radi jedno ${code("sort_unstable")}, i to je mera sa kojom treba porediti.${bench.talas.filter((r) => r.sorted && r.sorted < r.heap).length ? ` Na malom n tu gubi i od uređenog niza (n = ${bench.talas.filter((r) => r.sorted && r.sorted < r.heap).map((r) => `${num(r.n)}: ${t(r.heap)} prema ${t(r.sorted)}`).join("; ")}).` : ""}</li>
        <li><b>Prema biblioteci:</b> ${code("BinaryHeap")} na ${num(N)} troši ${t(s.std)}, a na ${num(M)} ${t(big.std)}; gomila odavde ${t(s.heap)} i ${t(big.heap)}. U stvarnom programu uzmi gotov tip.</li></ul>
        <p>Isti posao sa četvoro dece umesto dvoje, i pravljenje odjednom prema ubacivanju jednog po jednog:</p>
        <table><thead><tr><th>n</th><th>dvoje dece, par</th><th>četvoro dece, par</th><th>deset najvećih, odjednom</th><th>deset najvećih, jedan po jedan</th></tr></thead><tbody>
        ${[1000, N, M].map((n) => { const a = at(bench.stalno, n), b = at(bench.deset, n); return `<tr><td>${num(n)}</td><td>${t(a.heap)}</td><td>${t(a.four)}</td><td>${t(b.heap)}</td><td>${t(b.one_by_one)}</td></tr>`; }).join("")}</tbody></table>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U rasporedu „stalno n čeka“ obe linije nizova rastu zajedno sa n, jer je posao po paru srazmeran veličini. Linija gomile raste mnogo blaže. Deo tog rasta nije broj koraka nego memorija: dublji nivoi velikog niza više ne staju u brzu memoriju procesora.</p>
        <p>U rasporedu „deset najvećih“ sva tri posla moraju bar jednom da pročitaju ceo niz, pa su nagibi slični, a razlika je u tome koliko se radi po elementu.</p>`],
      ["Najveći ili najmanji", `
        <p>Gomila sa najvećim na vrhu postaje gomila sa najmanjim tako što se obrne poređenje: elementi se umotaju u ${concept("reverse", "Reverse")}. Kod strukture se ne menja. To je uobičajen oblik u ${page(DIJKSTRA, "Dijkstrinom algoritmu")} i u svakom rasporedu po vremenu.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>neuređen niz</th><th>uređen niz</th><th>gomila</th></tr></thead><tbody>
        <tr><td>samo pogledaj najveći</td><td>ceo pregled, ili dodatno polje koje posle vađenja mora da se računa ponovo</td><td>poslednji element</td><td>prvi element</td></tr>
        <tr><td>izbaci element koji nije najveći</td><td>traženje, pa jedna zamena</td><td>polovljenje, pa pomeranje</td><td>traženje u O(n), ili evidencija mesta uz svaki element</td></tr>
        <tr><td>izađi po redu dolaska kad su jednaki</td><td>uzmi prvi nađen, ali ${code("swap_remove")} menja redosled</td><td>novi ide ispred jednakih</td><td>uz vrednost čuvaj i redni broj dolaska</td></tr>
        <tr><td>spoji dva reda</td><td>dopiši jedan na drugi</td><td>${page("algorithms/merge_sort", "spajanje")}, O(n)</td><td>dopiši, pa napravi odjednom, O(n); jednim poređenjem to radi <a href="../pairing_heap/index.html"><b>Pairing heap</b></a></td></tr>
        <tr><td>zadrži samo k najvećih iz toka</td><td>pregled na svakom novom</td><td>pomeranje do k elemenata</td><td>gomila od k sa najmanjim na vrhu, O(log k) po elementu</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Povezana lista</b>, uređena ili ne: ista složenost kao odgovarajući niz, uz skok kroz memoriju za svaki element.</li>
        <li><b>Uređeno stablo.</b> ${page("data_structures/b_tree", "B-tree")} takođe daje najveći u O(log n), a uz to traženje i obilazak po redu. Čuva više nego što ovaj zadatak traži. Uzmi ga kad treba i najmanji i najveći iz istog skupa.</li>
        <li><b>Fibonačijeva gomila.</b> Teorijski smanjuje cenu kad se važnost često menja, ali je složena i puna pokazivača. Nije merena ovde.</li>
        <li><b>Red po kantama.</b> Kad su važnosti mali celi brojevi, dovoljan je po jedan spisak za svaku, i obe operacije su O(1).</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const TEN = [90, 80, 70, 60, 50, 40, 30, 20, 10, 5].map((v, id) => ({ v, id }));
  const FAMILY = [[0, "Prvo polje je vrh. Deca su mu na mestima 2 · 0 + 1 = <b>1</b> i 2 · 0 + 2 = <b>2</b>."], [1, "Polje 1 ima decu na 3 i 4. Formula radi zato što ispred njegove dece stoje vrh i po dva deteta za svako polje pre njega."], [2, "Polje 2 ima decu na 5 i 6. Nivo po nivo, niz je popunjen sleva nadesno, bez rupe."], [4, "Polje 4 bi imalo decu na 9 i 10, a niz se završava na 9. Desnog deteta nema, i to se vidi poređenjem sa dužinom niza."], [6, "Za polje 6 bi prvo dete bilo na 13. To je van niza, dakle polje je <b>list</b>. Listovi su uvek druga polovina niza, od mesta n / 2."]];
  const WIDE = 60;
  const level = (key, y, count, h, look) => { const w = Math.min(46, (W - WIDE - 100) / count), x0 = WIDE + (W - WIDE - count * w) / 2; return Array.from({ length: count }, (_, i) => mark.cell(key + i, x0 + i * w, y, w - 4, h, "", { state: look(i) })); };
  const BIN = [1, 2, 4, 8, 6], FOUR = [1, 4, 16];
  const jobs = (list, y, name) => list.map((j, i) => mark.cell("j" + j.id, 40 + i * 136, y, 124, 40, `${j.name}: ${j.v}`, { size: 16, state: j.st ?? "idle", sub: j.sub }));
  const figures = {
    "Mesta umesto strelica": {
      label: "Isti niz kao stablo: gde su deca polja i", height: 340,
      frames: () => FAMILY.map(([i, say]) => ({ i, say })),
      draw: ({ i }) => { const kids = [2 * i + 1, 2 * i + 2], look = (k) => (k === i ? "active" : kids.includes(k) ? "found" : "idle"); return [...top(`polje ${i}`, kids.map((k) => (k < TEN.length ? k : `${k} (nema)`)).join(" i ")), ...drawTree(TEN, { look, edge: (k) => (kids.includes(k) ? "active" : "idle") }), ...drawRow(TEN, 278, look)]; },
    },
    "Četvoro dece umesto dvoje": {
      label: "Isti broj elemenata, 21, u dva oblika", height: 370,
      frames: () => [
        { b: {}, f: {}, say: "Gore je gomila sa dvoje dece, dole sa četvoro. U obe je 21 element, ali prva ima <b>pet</b> nivoa, a druga <b>tri</b>." },
        { b: [0, 0, 0, 0, 0], f: [0, 0, 0], text: ["penjanje: do 4 poređenja", "penjanje: do 2 poređenja"], say: "Penjanje poredi samo sa roditeljem, po jednom na nivou. Niža gomila je tu uvek u prednosti: najviše 2 poređenja umesto 4. Roditelj polja i je na (i − 1) / 4." },
        { b: [0, [0, 1], [0, 1], [0, 1], [0, 1]], f: [0, [0, 1, 2, 3], [0, 1, 2, 3]], text: ["spuštanje: do 8 poređenja", "spuštanje: do 8 poređenja"], say: "Spuštanje na svakom nivou mora da nađe najveće dete. Dvoje dece je 2 poređenja na 4 nivoa, a četvoro je 4 poređenja na 2 nivoa. Ukupno je <b>isto</b>." },
        { b: [0, 0, 0, 0, 0], f: [0, 0, 0], moves: true, text: ["zamena: do 4", "zamena: do 2"], say: "Razlika je u zamenama i skokovima kroz memoriju: upola manje nivoa znači upola manje mesta na koja treba otići, a četvoro braće stoji jedno do drugog. Da li se to isplati, zavisi od veličine i tipa; tabela u poređenju pokazuje oba oblika." },
      ],
      draw(f) {
        const look = (rows, d, i, st) => { const r = rows[d]; return r == null ? "idle" : (Array.isArray(r) ? r.includes(i) : r === i) ? (i === 0 ? "active" : "compare") : "idle"; };
        return [label("b", 8, 22, "dvoje dece"), ...BIN.flatMap((n, d) => level(`b${d}_`, 36 + d * 32, n, 24, (i) => (f.moves && look(f.b, d, i) === "active" ? "found" : look(f.b, d, i)))),
          label("f", 8, 226, "četvoro dece"), ...FOUR.flatMap((n, d) => level(`f${d}_`, 240 + d * 32, n, 24, (i) => (f.moves && look(f.f, d, i) === "active" ? "found" : look(f.f, d, i)))),
          ...(f.text ? [strong("bt", W - 12, 22, f.text[0], { anchor: "end" }), strong("ft", W - 12, 226, f.text[1], { anchor: "end" })] : [])];
      },
    },
    "Izmena elementa koji već čeka": {
      label: "Posao B postaje hitniji dok čeka: sa 30 na 80", height: 230,
      frames: () => [
        { q: [{ id: "a", name: "A", v: 70 }, { id: "c", name: "C", v: 50 }, { id: "b", name: "B", v: 30 }], out: "", say: "Čekaju tri posla. Posao B postaje hitniji: umesto 30 treba da bude 80. Gomila ne ume da nađe B, jer zna samo ko je na vrhu. Traženje bi bilo pregled svih." },
        { q: [{ id: "b2", name: "B", v: 80, st: "active" }, { id: "a", name: "A", v: 70 }, { id: "c", name: "C", v: 50 }, { id: "b", name: "B", v: 30, st: "ghost", sub: "zastareo" }], out: "", say: "Umesto da se stari zapis traži, ubaci se <b>još jedan</b>, sa novom važnošću. U gomili su sada dva zapisa za B. Sa strane, na primer u nizu po poslu, piše da za B važi 80." },
        { q: [{ id: "a", name: "A", v: 70 }, { id: "c", name: "C", v: 50 }, { id: "b", name: "B", v: 30, st: "ghost", sub: "zastareo" }], out: "B (80)", say: "Na vrh prvi dolazi zapis sa 80, i B se uradi na vreme. Posao se označi kao završen. Stari zapis i dalje čeka, ali nikom ne smeta." },
        { q: [{ id: "b", name: "B", v: 30, st: "compare", sub: "preskače se" }], out: "B (80), A (70), C (50)", say: "Posle A i C na vrh stiže i stari zapis. Pri vađenju se proveri: B je već završen, pa se zapis baci i vadi sledeći. Cena je malo veća gomila: po jedan zapis za svaku izmenu." },
        { q: [], out: "B (80), A (70), C (50)", say: `Red je prazan, a svaki posao je urađen tačno jednom. Ovaj postupak se zove odloženo brisanje, i na njemu počiva uobičajen oblik Dijkstrinog algoritma sa gomilom.` },
      ],
      draw: (f) => [label("q", 40, 40, f.q.length ? "čeka, od najvažnijeg" : "ne čeka više niko"), ...jobs(f.q, 60), strong("o", 40, 190, f.out ? `urađeno: ${f.out}` : "urađeno: ništa")],
    },
  };
  const deep = {
    title: "Binary heap: koliko reda je dovoljno",
    article: [
      ["Dva značenja reči heap", `
        <p>Na engleskom se isto zovu dve stvari. Ova struktura je gomila, red po važnosti u nizu. <b>Heap</b> kao deo memorije je mesto sa kog ${code("Box")} i ${code("Vec")} uzimaju prostor. Veze među njima nema: gomila odavde drži svoje elemente u ${code("Vec")}-u, dakle na heap-u, ali bi jednako radila i u nizu na stack-u.</p>`],
      ["Mesta umesto strelica", `
        <p>Stablo iz ${concept("binarno-stablo-pretrage", "drugih zadataka")} čuva uz svaki čvor veze ka deci. Gomila je potpuno stablo: svi nivoi su puni, osim možda poslednjeg, koji je popunjen sleva. Takvo stablo za dati broj elemenata ima samo jedan oblik, pa oblik ne treba ni pamtiti.</p>
        <p>Račun mesta: ispred polja i ima tačno i polja. Svako od njih ima dvoje dece, i ta deca, zajedno sa vrhom, stoje ispred dece polja i. Zato je prvo dete na mestu 2i + 1. Obrnuto, roditelj je (i − 1) / 2, uz celobrojno deljenje.</p>`],
      ["Pravljenje odjednom", `
        <p>Kad niz već postoji, ne treba ubacivati jedan po jedan. Druga polovina niza su listovi, i oni su ispravne gomile od po jednog elementa. Ide se unazad od poslednjeg roditelja, i svaki potone u svoje podstablo, koje je već ispravno.</p>
        <p>Iako ima oko n / 2 spuštanja, posao je O(n), a ne O(n log n): većina roditelja je pri dnu i ima kuda da tone samo jedan nivo. Zbir n/4 · 1 + n/8 · 2 + n/16 · 3 + ... ne prelazi n. Pri ubacivanju je obrnuto: većina elemenata je pri dnu, a put do vrha im je dugačak. Slika sa brojem koraka po nivou je na stranici <a href="../../${HEAPSORT}/index.html#cena">Heapsort</a>.</p>
        <p>U Rustu je to razlika između ${code("BinaryHeap::from(vec)")} i petlje sa ${code("push")}. Test uz ovaj kod broji poređenja: za 65.536 uzlaznih elemenata prvi oblik ih ima manje od 2 · n, a drugi više od 14 · n. Na nasumičnom redosledu je razlika mnogo manja, jer je tada i ubacivanje u proseku kratko.</p>`],
      ["Četvoro dece umesto dvoje", `
        <p>Ništa ne zahteva baš dvoje dece. Sa D dece su ona na mestima D · i + 1 do D · i + D, a nivoa je log n po osnovi D. Penjanje pojeftini, jer poredi samo sa roditeljem. Spuštanje na svakom nivou pregleda svu decu, pa mu broj poređenja sa četvoro ostane isti, a sa osmoro već poraste.</p>`],
      ["Izmena elementa koji već čeka", `
        <p>Gomila ne zna gde je koji element. Zato se važnost ne menja na mestu, nego se uradi jedno od dva:</p>
        <ul><li><b>Odloženo brisanje</b>, na slici. Najmanje koda, i radi sa gotovim ${code("BinaryHeap")}-om.</li>
        <li><b>Evidencija mesta.</b> Uz gomilu ide niz ili mapa „element → mesto“, koja se ispravlja pri svakoj zameni. Tada se element promeni na mestu i popne ili potone u O(log n). Zapisa nema viška, ali svaka zamena košta više. Taj oblik je napravljen i izmeren na stranici ${page("data_structures/indexed_heap", "Indexed heap")}.</li></ul>
        <p>Nikako ne menjati važnost elementa dok je u gomili, na primer kroz ${page("rust_patterns/interior_mutability", "RefCell")}: pravilo se tada pokvari, a gomila to ne primeti. Dokumentacija za ${code("BinaryHeap")} to navodi kao logičku grešku.</p>`],
      ["Analogija", `
        <p>Turnir u kom pobednik ide u sledeće kolo. Na kraju se zna ko je najbolji, ali ne i ko je drugi: to može da bude svako ko je izgubio baš od pobednika, i u prvom kolu. Kad pobednik ode, ne igra se ceo turnir ponovo, nego samo mečevi na putu kojim je on prošao.</p>`],
      ["Veze sa drugim strukturama", `
        <ul><li><a href="../timing_wheel/index.html"><b>Timing wheel</b></a>: kad je važnost vreme isteka, a većina se otkaže.</li><li><a href="../indexed_heap/index.html"><b>Indexed heap</b></a>: kad se važnost elementa menja i posle ubacivanja.</li><li><b>${concept("binaryheap", "BinaryHeap")}</b> je gotova struktura iz standardne biblioteke, sa najvećim na vrhu.</li>
        <li><b>${page(HEAPSORT, "Heapsort")}</b> koristi istu gomilu da uredi niz u mestu; ${page(DIJKSTRA, "Dijkstra")} kao red po udaljenosti.</li>
        <li><a href="../../algorithms/huffman/index.html"><b>Huffman coding</b></a> iz gomile stalno vadi dva najređa znaka i vraća njihov zbir.</li>
        <li><b>${page("data_structures/ring_buffer", "Ring buffer")}</b> je red po vremenu dolaska: tamo redosled ne zavisi od vrednosti, pa su obe operacije O(1).</li>
        <li><b>${page("data_structures/b_tree", "B-tree")}</b> čuva pun redosled; može sve što i gomila, i više od toga, za veću cenu po operaciji.</li>
        <li>Strukturu je objavio J. W. J. Williams 1964. godine, zajedno sa uređivanjem koje je koristi, a R. W. Floyd iste godine pravljenje odjednom.</li><li><a href="../../rust_patterns/total_order/index.html"><b>Total order for floats</b></a>: kako se <code>f64</code> stavi u gomilu, koja traži <code>Ord</code>.</li><li><a href="../../memory/binary_heap_layout/index.html"><b>BinaryHeap in memory</b></a>: šta <code>BinaryHeap</code> radi sa svojim blokom, i kako <code>peek_mut</code> popravi red.</li><li><a href="../../rust_patterns/multi_key_order/index.html"><b>Multi-key ordering</b></a>: kako napisati <code>Ord</code> kad kod istog prioriteta prvi treba da izađe onaj ko duže čeka.</li></ul>`],
    ],
    figures,
  };

  LC.start({
    title: "Binary heap", group: "Queues", home: "data_structures/index.html", strict: true,
    summary: "Red po važnosti kao stablo u običnom nizu: najveći je uvek na vrhu, a ubacivanje i vađenje popravljaju samo jedan put, pa su O(log n).",
    input: {
      fields: [{ id: "ops", label: "ulazi redom, - vadi najveći", size: 44 }],
      presets: [
        { label: "Ubacivanja i vađenja se smenjuju", values: { ops: "40 70 20 55 90 10 - 60 - 85 -" } },
        { label: "Uzlazno: svaki novi ide do vrha", values: { ops: "10 20 30 40 50 60 70 - -" } },
        { label: "Silazno: niz za uređen niz pomera sve", values: { ops: "70 60 50 40 30 20 10 - -" } },
        { label: "Jednaki elementi", values: { ops: "30 30 50 30 50 - - -" } },
        { label: "Prazni se do kraja", values: { ops: "20 50 10 40 - - - -" } },
      ],
      parse(v) {
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          if (/^[-−–]$/.test(s)) return { pop: true };
          if (!/^\d{1,2}$/.test(s) || Number(s) < 1) throw new Error(`„${s}“ nije ni broj od 1 do 99 ni znak -.`);
          return { push: Number(s) };
        });
        let n = 0, most = 0;
        for (const op of ops) { n += op.pop ? -1 : 1; if (n < 0) throw new Error("Vadi se iz praznog reda."); most = Math.max(most, n); }
        if (ops.length > 14) throw new Error("Za prikaz je dovoljno najviše 14 koraka.");
        if (most < 3 || most > CAP) throw new Error(`U nekom trenutku treba da čeka bar 3, a najviše ${CAP} elemenata.`);
        if (!ops.some((op) => op.pop)) throw new Error("Bar jednom treba nešto izvaditi: dodaj znak -.");
        return { ops };
      },
      random(rnd) {
        const value = () => 1 + Math.floor(rnd() * (rnd() < 0.2 ? 5 : 99)), ops = [{ push: value() }, { push: value() }, { push: value() }];
        let n = 3; const len = 5 + Math.floor(rnd() * 9);
        while (ops.length < len) if (n && (n === CAP || rnd() < 0.42)) { ops.push({ pop: true }); n--; } else { ops.push({ push: value() }); n++; }
        ops.push({ pop: true });
        if (n === 0) ops[ops.length - 1] = { push: value() };
        if (!ops.some((op) => op.pop)) ops[ops.length - 1] = { pop: true };
        return { ops };
      },
      /** Nezavisno od scena: isti koraci nad običnim uređenim spiskom. */
      valid({ ops }, ans) {
        const now = [], out = [];
        for (const op of ops) { if (op.pop) out.push(now.pop()); else { now.push(op.push); now.sort((a, b) => a - b); } }
        return ans === `izlazi: ${out.join(" ")}; ostaje: ${now.join(" ") || "ništa"}`;
      },
    },
    scenes: [task, unsorted, ordered, heapScene],
    compare,
    deep,
  });
})();
