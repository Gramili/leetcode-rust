// Clone Graph: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const SIZE = 38, CY = 140, SIDES = { o: 270, c: 490 };
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const list = (a) => (a.length ? a.join(", ") : "nijedan");
  const rows = (adj) => `[${adj.map((r) => `[${r.join(",")}]`).join(",")}]`;
  /** Grane bez ponavljanja, kao parovi [manji, veći]. */
  const edges = (adj) => adj.flatMap((row, i) => row.filter((u) => u > i + 1).map((u) => [i + 1, u]));

  // ---------- zajedničko crtanje ----------
  // Čvorovi stoje na krugu, original levo, kopija desno; čvor 1 je na vrhu.
  const radius = (n) => (n <= 1 ? 0 : n === 2 ? 55 : 85);
  const spot = (side, v, n) => {
    const a = -Math.PI / 2 + ((v - 1) * 2 * Math.PI) / n;
    return { x: SIDES[side] + radius(n) * Math.cos(a), y: CY + radius(n) * Math.sin(a) };
  };
  /** Duž između dva čvora, skraćena da ne ulazi u krugove. */
  const line = (key, side, a, b, n, o = {}) => {
    const p = spot(side, a, n), q = spot(side, b, n), t = Math.atan2(q.y - p.y, q.x - p.x), r = SIZE / 2 + 2;
    return mark.link(key, p.x + r * Math.cos(t), p.y + r * Math.sin(t), q.x - r * Math.cos(t), q.y - r * Math.sin(t), o);
  };
  const ball = (key, side, v, n, text, state) => {
    const p = spot(side, v, n);
    return mark.cell(key, p.x - SIZE / 2, p.y - SIZE / 2, SIZE, SIZE, text, { round: true, size: 17, state });
  };
  const label = (key, x, y, t, o = {}) => mark.text("l" + key, x, y, t, { cls: "label", size: 14, ...o });
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });

  /**
   * Oba grafa. `f.made` su vrednosti koje već imaju kopiju, `f.wired` one čija kopija već ima
   * susede, `f.cur` čvor koji se obrađuje, `f.look` sused koji se gleda, `f.edge` grana kojom se
   * stiglo. Grana kopije je strelica dok je upisana samo kod jednog kraja, a duž kad je kod oba.
   */
  function graphs(f, adj) {
    const n = adj.length, made = new Set(f.made || []), wired = new Set(f.wired || []), m = [];
    const onEdge = (a, b) => f.edge && ((f.edge[0] === a && f.edge[1] === b) || (f.edge[0] === b && f.edge[1] === a));
    m.push(label("o", SIDES.o, 24, "original", { anchor: "middle" }), label("c", SIDES.c, 24, "kopija", { anchor: "middle" }));
    for (const [a, b] of edges(adj)) {
      m.push(line(`o${a}-${b}`, "o", a, b, n, { state: onEdge(a, b) ? "active" : "idle" }));
      const ab = wired.has(a), ba = wired.has(b);
      if (ab && ba) m.push(line(`c${a}-${b}`, "c", a, b, n, { state: "found" }));
      else if (ab || ba) m.push(line(`c${a}-${b}`, "c", ab ? a : b, ab ? b : a, n, { arrow: true, state: "seen" }));
    }
    for (let v = 1; v <= n; v++) {
      // Aktivan je samo jedan od dva čvora: kopija kad se radi na njoj (`f.mine`), inače original.
      m.push(ball("o" + v, "o", v, n, v, v === f.cur ? (f.mine ? "compare" : "active") : v === f.look ? "compare" : made.has(v) ? "seen" : "idle"));
      if (made.has(v)) m.push(ball("c" + v, "c", v, n, v, v === f.cur ? (f.mine ? "active" : "compare") : v === f.look ? "compare" : wired.has(v) ? "found" : "idle"));
    }
    return m;
  }
  /** Red malih polja ispod grafova: mapa, stack poziva ili red. */
  function strip(key, y, name, items, look = () => "seen", text = (v) => v, w = 44) {
    const m = [label(key, 150, y + 20, name, { anchor: "end" })];
    items.forEach((v, i) => m.push(mark.cell(key === "s" ? `s${i}` : `${key}${v}`, 160 + i * (w + 8), y, w, 30, text(v), { size: 14, state: look(v, i) })));
    return m;
  }
  const mapRow = (f) => strip("m", 296, "copies", f.made || [], (v) => (v === f.cur || v === f.look ? "active" : "seen"), (v) => `${v} → ${v}′`, 62);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 290,
    lead: "Dat je jedan čvor povezanog neusmerenog grafa. Treba vratiti njegovu duboku kopiju: nove čvorove, sa istim vrednostima i istim granama, bez ijednog zajedničkog čvora sa originalom.",
    frames({ adj }) {
      const n = adj.length, all = Array.from({ length: n }, (_, i) => i + 1);
      if (!n) return [{ say: "Graf je prazan, pa nema ni čvora koji bi bio predat. Funkcija dobija <code>None</code> i vraća <code>None</code>.", answer: [] }];
      const f = [];
      f.push({ say: `Graf ima ${nodes(n)}. Zapis ${code(rows(adj))} kaže ko je kome sused: red i su susedi čvora i. Funkcija ne dobija taj zapis, nego samo čvor 1, i do ostalih stiže preko suseda.` });
      const [a, b] = edges(adj)[0] || [1, 1];
      if (edges(adj).length) f.push({ cur: a, look: b, edge: [a, b], say: `Grana je neusmerena, pa je zapisana dvaput: ${b} je među susedima čvora ${a}, i ${a} među susedima čvora ${b}. ${edges(adj).length >= n ? "Grana ima bar koliko i čvorova, pa graf sigurno ima krug. Ko kopira bez pamćenja, vrteće se po krugu zauvek." : "Ovaj graf nema krug, ali kopija koja ne pamti šta je već napravila ipak bi se vratila preko svake grane nazad."}` });
      f.push({ made: all, say: `Kopija mora da ima ${nodes(n)}, po jednu za svaki original. Ako bi se čvor kopirao svaki put kad se do njega stigne, ${n > 1 ? `čvor ${adj[0][0]} bi dobio po jednu kopiju za svaku granu kojom se do njega stigne` : "to ovde ne bi smetalo, ali u većem grafu bi"}.` });
      f.push({ made: all, wired: all, answer: adj.map((r) => [...r]), say: `Gotova kopija: iste grane, istim redom suseda, ali nijedan čvor nije zajednički sa originalom. LeetCode to proverava: zapis kopije je opet ${code(rows(adj))}.` });
      return f;
    },
    draw(f, { adj }) {
      return adj.length ? graphs(f, adj) : [label("e", W / 2, 150, "prazan graf: None", { anchor: "middle" })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dobija se jedan čvor grafa, a vraća se isti takav graf napravljen od novih čvorova. Svaki čvor ima vrednost i spisak suseda, a susedi su opet čvorovi. Primeri sa LeetCode-a, zapisani kao spisak suseda:</p>
        <pre>[[2,4],[1,3],[2,4],[1,3]]   ->  ista četiri čvora u krug, nova
[[]]                        ->  jedan čvor bez suseda
[]                          ->  prazan graf</pre>`],
      ["Šta je teško", `
        <p>Kopija stabla je laka, jer do svakog čvora vodi jedan put. U ${concept("graf", "grafu")} vodi više puteva, i obično ima krugova. Dve greške su zato prirodne:</p>
        <ul><li><b>Beskonačna petlja.</b> Kopiraj 1, pa njegovog suseda 2, pa njegovog suseda 1, pa opet 2...</li>
        <li><b>Višestruke kopije.</b> Ako se krug nekako prekine, ali čvor kopira svaki put kad se do njega stigne, kopija ima više čvorova nego original.</li></ul>
        <p>Oba problema rešava isto: pamti se koji je original već dobio kopiju, i koja je to. To je ${concept("mapa-starih-na-nove", "mapa starih na nove")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 100, a vrednosti su od 1 do 100, različite. Čvor sa vrednošću i je i-ti red u zapisu.</li>
        <li>Graf je neusmeren i povezan: iz čvora 1 se stiže do svih.</li>
        <li>Nema grane od čvora do njega samog, ni dve iste grane.</li>
        <li>Predaje se čvor 1, ili ništa kad je graf prazan.</li></ul>`],
      ["Rust na LeetCode-u", `
        <p>LeetCode ovaj zadatak nema u Rustu. Ovde je čvor prevod njegovog: ${code("GraphNode { val, neighbors: Vec&lt;Rc&lt;RefCell&lt;GraphNode&gt;&gt;&gt; }")}, a potpis je ${code("fn clone_graph(node: Graph) -> Graph")}, gde je ${code("Graph")} isto što i ${code("Option&lt;Rc&lt;RefCell&lt;GraphNode&gt;&gt;&gt;")}. Dugme „Kopiraj za LeetCode“ zato daje kod koji se tamo ne može predati.</p>
        <p>Jedna posledica tog oblika: susedi su jake veze (${concept("rc-i-refcell", "Rc")}), pa graf sa krugom ne nestaje sam kad ga niko više ne koristi. Testovi i merenje ga posle upotrebe raskidaju funkcijom ${code("graph_free")}. U pravom programu bi se za takav graf uzeo niz čvorova sa indeksima, ili ${concept("weak", "Weak")} za veze unazad.</p>`],
    ],
  };

  // ---------- 1. pretraga u dubinu ----------
  const dfs = {
    id: "dubina", tab: "1. U dubinu", name: "U dubinu, sa mapom", file: "dfs_map", title: "Kopiraj čvor, pa rekurzijom njegove susede", height: 390,
    time: "O(n + e)", space: "O(n)",
    lead: "Kopija čvora prvo ulazi u mapu, pa se za svakog suseda pozove ista funkcija. Ko je već u mapi, odmah vraća svoju kopiju, i tu se krug prekida.",
    pro: "Najkraći kod: cela ideja stane u jednu rekurzivnu funkciju", con: "Poziv po čvoru na steku, i heš za svaku granu",
    why: [["Prednost", "Kopija čvora i kopije suseda nastaju istim pozivom, pa je redosled prirodan."], ["Mana", "Na grafu oblika duge putanje rekurzija ide onoliko duboko koliko ima čvorova."]],
    frames({ adj }) {
      const n = adj.length, f = [], made = [], wired = [], stack = [];
      const snap = (o) => f.push({ made: [...made], wired: [...wired], stack: [...stack], ...o });
      if (!n) return [{ hl: ["node.map(|root| copy(&root, &mut copies))"], say: "Nema čvora: <code>node</code> je <code>None</code>, pa <code>map</code> vraća <code>None</code> i ne poziva ništa.", answer: [] }];
      snap({ hl: ["let mut copies = HashMap::new();"], say: `Mapa ${code("copies")} vodi iz vrednosti originala u njegovu kopiju. Vrednosti su različite, pa vrednost služi kao ime čvora. Na početku je prazna.` });
      const seen = new Set();
      const copy = (v, from) => {
        stack.push(v);
        if (seen.has(v)) {
          snap({ cur: v, mine: true, edge: [from, v], hl: ["return Rc::clone(done);"], say: `Iz čvora ${from} se stiglo do ${v}, ali ${v} je već u mapi. Poziv odmah vraća postojeću kopiju i ništa novo ne pravi. ${stack.slice(0, -1).includes(v) ? `Poziv za ${v} je još otvoren, pa je ovo krug: bez provere bi se iz ${v} opet išlo u ${from}, i tako zauvek.` : `Kopija ${v}′ je već gotova, pa se samo uzima.`}` });
          stack.pop();
          return;
        }
        seen.add(v);
        made.push(v);
        snap({ cur: v, mine: true, edge: from ? [from, v] : null, hl: ["copies.insert(val, Rc::clone(&fresh));"], say: made.length === 1 ? `Čvor ${v} dobija kopiju, i ona <b>odmah</b> ulazi u mapu, pre suseda. Susedi ${list(adj[v - 1])} će se vratiti ovamo, i tada je moraju naći.` : `${v} je prvi put viđen${from ? `, preko grane iz ${from}` : ""}. Nova kopija, i odmah u mapu. ${adj[v - 1].length ? `Sledi poziv za svakog suseda: ${list(adj[v - 1])}.` : "Suseda nema."}` });
        for (const u of adj[v - 1]) copy(u, v);
        wired.push(v);
        snap({ cur: v, mine: true, hl: ["fresh.borrow_mut().neighbors = neighbors;"], say: `Svi pozivi za susede čvora ${v} su se vratili, svaki sa kopijom. Kopija ${v}′ dobija spisak ${list(adj[v - 1].map((u) => u + "′"))}, istim redom. ${wired.length === 1 ? "Strelica znači da je grana upisana samo na jednom kraju; duž, kad i drugi kraj dobije svoj spisak." : ""}` });
        stack.pop();
      };
      copy(1, null);
      snap({ done: true, answer: adj.map((r) => [...r]), hl: ["node.map(|root| copy(&root, &mut copies))"], say: `Prvi poziv se vratio sa kopijom čvora 1, i ona je rezultat. ${n > 1 ? `Svaki čvor je kopiran tačno jednom, a mapa je ${f.filter((x) => x.hl[0].startsWith("return")).length} ${plural(f.filter((x) => x.hl[0].startsWith("return")).length, "put", "puta", "puta")} sprečila drugu kopiju.` : "Graf ima jedan čvor bez suseda."}` });
      return f;
    },
    draw(f, { adj }) {
      if (!adj.length) return [label("e", W / 2, 150, "prazan graf: None", { anchor: "middle" })];
      return [...graphs(f, adj), ...mapRow(f), ...strip("s", 346, "pozivi", f.stack || [], (v, i) => (i === f.stack.length - 1 ? "active" : "seen"))];
    },
    article: [
      ["Ideja", `
        <p>Kopija čvora je nov čvor sa istom vrednošću, čiji su susedi <b>kopije</b> suseda originala. To je rekurzivna definicija, i kod je prati: ${code("copy(node)")} napravi čvor, pa pozove ${code("copy")} za svakog suseda. To je ${concept("pretraga-u-dubinu", "pretraga u dubinu")}: od čvora 1 se ide što dalje može, pa se vraća.</p>
        <p>Rekurzija na grafu sa krugom bi trajala zauvek. Zato postoji ${concept("mapa-starih-na-nove", "mapa starih na nove")}: pre nego što se napravi kopija, pita se mapa da li već postoji.</p>`],
      ["Zašto u mapu pre suseda", `
        <p>Redosled dva reda je cela tajna rešenja. Kopija ulazi u mapu <b>pre</b> nego što se krene ka susedima. Grana je neusmerena, pa prvi sused odmah pokušava da se vrati: 1 → 2 → 1. Ako je 1 već u mapi, poziv vraća njegovu kopiju i krug se zatvara. Ako bi se kopija upisala tek na kraju, posle suseda, provera ne bi ništa našla i rekurzija ne bi stala.</p>
        <p>Posledica: kopija u mapi neko vreme nema susede. Ko je u tom trenutku dobije, dobija adresu čvora koji će biti dovršen kasnije. To je u redu, jer se pamti adresa, a ne sadržaj.</p>`],
      ["Zašto je tačno", `
        <ul><li><b>Svaki čvor dobija tačno jednu kopiju:</b> kopija nastaje samo kad vrednost nije u mapi, i odmah ulazi u nju.</li>
        <li><b>Svaki čvor dobija kopiju:</b> graf je povezan, a rekurzija iz svakog kopiranog čvora poziva sve susede.</li>
        <li><b>Grane su iste:</b> spisak kopije nastaje iz spiska originala, član po član, istim redom.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e)</b>, gde je e broj zapisa u spiskovima suseda. Svaki zapis izazove jedan poziv i jedno pitanje mapi. Za najveći graf, 100 čvorova svaki sa svakim, to je 9.900 poziva.</p>
        <p><b>Memorija, O(n).</b> Mapa ima n parova. Pozivi su otvoreni najviše onoliko koliko je dug najduži put kojim pretraga ide; za put od 100 čvorova to je 100 poziva, što je daleko od granice steka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("copy")} je funkcija <b>unutar</b> funkcije, jer zatvarač ne može da pozove samog sebe. Mapa joj se zato predaje kao ${code("&mut")} parametar.</li>
        <li>${code("Rc::clone(&fresh)")} ne kopira čvor, nego dodaje još jednog vlasnika istog čvora: jedan je mapa, drugi onaj ko dobije rezultat. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>Original je pozajmljen sa ${code("borrow()")} sve dok rekurzija ide kroz njegove susede. To sme, jer i drugi pozivi koji stignu do istog originala samo čitaju. Kopija se, naprotiv, menja tek posle ${code("collect")}: da je ${code("borrow_mut()")} držan za vreme rekurzije, poziv koji se vrati do nje bi pao. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${code("node.map(...)")} pokriva prazan graf bez posebne grane.</li></ul>`],
    ],
  };

  // ---------- 2. pretraga u širinu ----------
  const bfs = {
    id: "sirina", tab: "2. U širinu", name: "U širinu, sa mapom", file: "bfs_map", title: "Red čvorova koji čekaju susede", height: 390,
    time: "O(n + e)", space: "O(n)",
    lead: "Kopija nastaje čim se original prvi put vidi, i original tada staje u red. Kad izađe iz reda, njegova kopija dobija spisak suseda, a svi oni u tom trenutku već imaju kopije.",
    pro: "Bez rekurzije, pa dubina grafa ne igra ulogu", con: "Uz mapu i red, i heš za svaku granu; skoro svuda najsporije od tri",
    why: [["Prednost", "Stack programa se ne troši ni na grafu oblika dugačke putanje."], ["Mana", "Radi isti posao kao rekurzija, i još održava red."]],
    frames({ adj }) {
      const n = adj.length, f = [], made = [], wired = [], queue = [];
      const snap = (o) => f.push({ made: [...made], wired: [...wired], queue: [...queue], ...o });
      if (!n) return [{ hl: ["let root = node?;"], say: "Nema čvora: <code>node?</code> odmah vraća <code>None</code>.", answer: [] }];
      made.push(1); queue.push(1);
      snap({ cur: 1, hl: ["let mut copies = HashMap::from([(val, Rc::clone(&first))]);"], say: `Čvor 1 dobija kopiju, ona ulazi u mapu, a original u red. Pravilo je: ko je u mapi, već je viđen i već je u redu, pa se nikad ne stavlja dvaput.` });
      while (queue.length) {
        const v = queue.shift();
        snap({ cur: v, hl: ["while let Some(node) = queue.pop_front() {"], say: `${v} izlazi iz reda. Sada se prolazi kroz njegove susede, ${list(adj[v - 1])}, i za svakog se nađe kopija.` });
        for (const u of adj[v - 1]) {
          if (!made.includes(u)) {
            made.push(u); queue.push(u);
            snap({ cur: v, look: u, edge: [v, u], hl: ["queue.push_back(Rc::clone(next));"], say: `${u} nije u mapi: vidi se prvi put. ${code("or_insert_with")} napravi kopiju ${u}′, a original ide na kraj reda. Kopija ${u}′ je odmah i sused kopije ${v}′, iako sama još nema susede.` });
          } else snap({ cur: v, look: u, edge: [v, u], hl: ["neighbors.push(Rc::clone(copy));"], say: `${u} je već u mapi, pa se uzima postojeća kopija ${u}′. ${wired.includes(u) ? `Kopija ${u}′ je već dobila svoj spisak, pa ova grana sada postaje potpuna.` : "Red se ne menja."}` });
        }
        wired.push(v);
        snap({ cur: v, mine: true, hl: ["copies[&node.val].borrow_mut().neighbors = neighbors;"], say: `Kopija ${v}′ dobija ceo spisak ${list(adj[v - 1].map((u) => u + "′"))} odjednom. ${queue.length ? `U redu čekaju ${list(queue)}.` : "Red je prazan."}` });
      }
      snap({ done: true, answer: adj.map((r) => [...r]), hl: ["Some(first)"], say: `Red je prazan, a svaki original je prošao kroz njega tačno jednom. Vraća se kopija čvora 1, napravljena na samom početku.` });
      return f;
    },
    draw(f, { adj }) {
      if (!adj.length) return [label("e", W / 2, 150, "prazan graf: None", { anchor: "middle" })];
      return [...graphs(f, adj), ...mapRow(f), ...strip("q", 346, "queue", f.queue || [], () => "seen")];
    },
    article: [
      ["Ideja", `
        <p>Umesto rekurzije, ${concept("pretraga-u-sirinu", "pretraga u širinu")}: originali čekaju u redu (${concept("vecdeque", "VecDeque")}), a obrađuju se redom kojim su viđeni. Kopija se pravi u trenutku kad se original <b>prvi put vidi</b>, ne kad dođe na red. Zato, kad bilo koji čvor izađe iz reda, svi njegovi susedi već imaju kopiju ili je dobiju u istom koraku.</p>`],
      ["Mapa je i spisak viđenih", `
        <p>Uobičajena pretraga u širinu ima poseban skup viđenih čvorova. Ovde ga ne treba: ${concept("mapa-starih-na-nove", "mapa starih na nove")} već sadrži tačno one čvorove koji su viđeni. ${code("entry(val).or_insert_with(...)")} jednim traženjem i proveri i, ako treba, upiše. Unutar istog zatvarača original staje u red, pa se to dešava samo za nove čvorove.</p>`],
      ["Zašto je tačno", `
        <p>Svaki original uđe u red tačno jednom, kad dobije kopiju, i izađe jednom. Pri izlasku se njegova kopija poveže sa kopijama svih suseda. Graf je povezan, pa red ne može da se isprazni pre nego što svi čvorovi prođu. Dakle svaka kopija dobije svoj ceo spisak, i nijedan čvor ne dobije dve kopije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e).</b> Po jedno pitanje mapi za svaki zapis suseda, i po jedan ulazak u red za svaki čvor.</p>
        <p><b>Memorija, O(n).</b> Mapa i red, svaki najviše n članova. Stack programa se ne troši.</p>
        <p>U merenju je ovo skoro svuda najsporije rešenje, za nekoliko procenata iza rekurzije (samo na najvećem prstenu je za dlaku ispred nje): posao je isti, a red je još jedna struktura koju treba puniti i prazniti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node?")} na početku vraća ${code("None")} za prazan graf. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>Zatvarač u ${code("or_insert_with")} sme da menja ${code("queue")}, jer mapa i red su dve različite promenljive. Vidi ${concept("entry", "entry")}.</li>
        <li>${code("let node = node.borrow();")} zakloni ime ${code("Rc")}-a pozajmicom, a sam ${code("Rc")} i dalje živi do kraja kruga.</li>
        <li>Spisak suseda kopije se slaže u običnom ${code("Vec")} sa ${concept("with-capacity", "with_capacity")} i upiše odjednom. Tako se ${code("borrow_mut")} na kopiji uzima jednom po čvoru, a ne po grani.</li></ul>`],
    ],
  };

  // ---------- 3. dva prolaza sa nizom ----------
  const two = {
    id: "dva_prolaza", tab: "3. Dva prolaza", name: "Dva prolaza, niz", file: "two_passes", best: true, technique: ["Old-to-new map"], title: "Prvo svi čvorovi, pa sve grane", height: 390,
    time: "O(n + e)", space: "O(n)",
    lead: "Graf je skup čvorova i skup grana, pa se i kopira tim redom. Prvi prolaz nađe sve čvorove i svakom napravi praznu kopiju. Drugi samo prepiše spiskove suseda. Kopija se traži u nizu, jer je vrednost ujedno i indeks.",
    pro: "Bez heša: kopija suseda je jedno čitanje iz niza", con: "Oslanja se na to da su vrednosti mali različiti brojevi",
    why: [["Prednost", "U drugom prolazu nema nijedne provere: svaka kopija sigurno postoji."], ["Uslov", "Radi zato što zadatak garantuje vrednosti od 1 do n bez ponavljanja. Za opšti graf bi ključ bila adresa, u mapi."]],
    frames({ adj }) {
      const n = adj.length, f = [], made = [], wired = [], originals = [];
      let at = 0;
      const snap = (o) => f.push({ made: [...made], wired: [...wired], originals: [...originals], at, ...o });
      if (!n) return [{ hl: ["let root = node?;"], say: "Nema čvora: <code>node?</code> odmah vraća <code>None</code>.", answer: [] }];
      made.push(1); originals.push(1);
      snap({ cur: 1, hl: ["fresh(&mut copies, root.borrow().val);"], say: `Niz ${code("copies")} ima mesto za svaku vrednost. Čvor 1 dobija praznu kopiju na mestu 1, i postaje prvi u nizu ${code("originals")}. Taj niz je ujedno i red čekanja: ${code("at")} pokazuje prvi nepregledan.` });
      while (at < originals.length) {
        const v = originals[at];
        for (const u of adj[v - 1]) {
          if (!made.includes(u)) {
            made.push(u); originals.push(u);
            snap({ phase: 1, cur: v, look: u, edge: [v, u], hl: ["originals.push(Rc::clone(next));"], say: `Sused ${u} čvora ${v}: mesto ${u} u nizu je prazno, pa ${code("fresh")} tu napravi kopiju i vrati ${code("true")}. Original ${u} ide na kraj niza ${code("originals")}.` });
          } else snap({ phase: 1, cur: v, look: u, edge: [v, u], hl: ["if fresh(&mut copies, next.borrow().val) {"], say: `Sused ${u}: na mestu ${u} već stoji kopija, pa ${code("fresh")} vraća ${code("false")}. Jedno čitanje iz niza, bez heša.` });
        }
        at++;
      }
      snap({ phase: 2, hl: ["let copy_of = |val: i32| copies[val as usize].clone().unwrap();"], say: `Prvi prolaz je gotov: ${nodes(n)}, svaki sa praznom kopijom, i nijedna grana. Od sada niko ne mora da proverava da li kopija postoji.` });
      for (const v of originals) {
        wired.push(v);
        snap({ phase: 2, cur: v, mine: true, hl: ["copy_of(node.val).borrow_mut().neighbors = neighbors.collect();"], say: `Kopija ${v}′ dobija ${list(adj[v - 1].map((u) => u + "′"))}: za svakog suseda samo čitanje sa njegovog mesta u nizu.` });
      }
      snap({ done: true, phase: 2, answer: adj.map((r) => [...r]), hl: ["Some(copy_of(first))"], say: `Sve grane su prepisane. Vraća se kopija prvog originala, čvora 1.` });
      return f;
    },
    draw(f, { adj }) {
      if (!adj.length) return [label("e", W / 2, 150, "prazan graf: None", { anchor: "middle" })];
      const n = adj.length, made = new Set(f.made), slots = Array.from({ length: n }, (_, i) => i + 1);
      const m = [...graphs(f, adj), counter(f.done ? "gotovo" : f.phase === 2 ? "2. prolaz: grane" : "1. prolaz: čvorovi")];
      m.push(...strip("m", 296, "copies", slots, (v) => (!made.has(v) ? "ghost" : v === f.cur || v === f.look ? "active" : "seen"), (v) => (made.has(v) ? `${v}′` : v)));
      m.push(...strip("q", 346, "originals", f.originals, (v, i) => (v === f.cur ? "active" : i < f.at ? "dim" : "seen")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prva dva rešenja rade dve stvari odjednom: dok traže čvorove, već prave grane. Zato za svakog suseda pitaju „postoji li već kopija“. Ovde su ta dva posla razdvojena:</p>
        <ol><li><b>Čvorovi.</b> Obilazak u širinu nađe sve originale i svakom napravi kopiju bez suseda.</li>
        <li><b>Grane.</b> Za svaki original, spisak suseda kopije je spisak kopija njegovih suseda. Sve one sada sigurno postoje.</li></ol>`],
      ["Niz umesto mape", `
        <p>Zadatak kaže da su vrednosti od 1 do n i da se ne ponavljaju. Onda vrednost može da bude i indeks: kopija čvora 7 stoji na mestu 7. To je ${concept("direktno-adresiranje", "direktno adresiranje")}, i ono je ovde ${concept("mapa-starih-na-nove", "mapa starih na nove")} bez heša. Pitanje „postoji li kopija“ postaje jedno čitanje iz niza.</p>
        <p>Isti niz ${code("originals")} služi dvaput: u prvom prolazu je red čekanja (indeks ${code("at")} je početak reda, ${code("push")} je kraj), a u drugom je spisak svih čvorova. Zato ${code("VecDeque")} ne treba.</p>`],
      ["Zašto je tačno", `
        <p>Prvi prolaz je obična pretraga u širinu, sa nizom kao oznakom viđenih: čvor ulazi u ${code("originals")} tačno onda kad mu nastane kopija, dakle jednom. Graf je povezan, pa uđu svi. U drugom prolazu se svaki spisak suseda prepisuje član po član, istim redom.</p>`],
      ["Kada ne radi", `
        <p>Kad vrednosti nisu različite ili nisu mali brojevi, vrednost više ne može da bude indeks. Tada se uzima mapa po <b>adresi</b> čvora (${code("Rc::as_ptr")}), kao u rešenju zadatka <a href="../leetcode_0138_copy_random_list/index.html#mapa">Copy List with Random Pointer</a>. Ostatak rešenja, dva prolaza, ostaje isti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + e).</b> Prvi prolaz pogleda svaki zapis suseda jednom, drugi još jednom. Za najveći graf to je 2 × 9.900 čitanja iz niza.</p>
        <p><b>Memorija, O(n).</b> Dva niza od po n adresa. Za 100 čvorova to je oko 1,6 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Vec&lt;Option&lt;Link&gt;&gt;")}: prazno mesto je ${code("None")}. ${code("resize")} produži niz kad stigne veća vrednost, pa kod ne zavisi od toga koliko je čvorova.</li>
        <li>${code("Rc::clone(&originals[at])")} je potreban jer se u istom krugu na niz dodaje. Pozajmica člana niza ne sme da traje dok se niz menja.</li>
        <li>${code("copies[val as usize].clone()")} kopira ${code("Option&lt;Rc&gt;")}, dakle samo poveća brojač.</li>
        <li>U drugom prolazu se original čita, a kopija piše. To su različiti čvorovi, pa se ${code("borrow")} i ${code("borrow_mut")} nikad ne sudare.</li></ul>`],
    ],
  };

  LC.start({
    number: 133, title: "Clone Graph", difficulty: "Srednje", url: "https://leetcode.com/problems/clone-graph/",
    meta: {
      date: "2026-12-17",
      card: "kopija-sa-vezama",
      summary: "Napravi duboku kopiju povezanog neusmerenog grafa.",
      topics: ["Graph"],
      techniques: ["Direct addressing", "Old-to-new map", "Depth-first search", "Breadth-first search", "Recursion"],
      structures: ["Graph", "HashMap", "Vec", "VecDeque"],
      rust: ["? operator", "Rc and RefCell", "borrow and borrow_mut", "entry", "with_capacity"],
    },
    input: {
      fields: [{ id: "adj", label: "spisak suseda", size: 34 }],
      presets: [
        { label: "Trougao i kvadrat", values: { adj: "[[2,3,5],[1,3],[1,2,4],[3,5],[1,4]]" } },
        { label: "LeetCode 1", values: { adj: "[[2,4],[1,3],[2,4],[1,3]]" } },
        { label: "LeetCode 2", values: { adj: "[[]]" } },
        { label: "LeetCode 3", values: { adj: "[]" } },
        { label: "Zvezda", values: { adj: "[[2,3,4,5],[1],[1],[1],[1]]" } },
        { label: "Put", values: { adj: "[[2],[1,3],[2,4],[3]]" } },
        { label: "Svaki sa svakim", values: { adj: "[[2,3,4,5],[1,3,4,5],[1,2,4,5],[1,2,3,5],[1,2,3,4]]" } },
      ],
      parse(q) {
        let adj;
        try { adj = JSON.parse(q.adj.trim()); } catch { throw new Error("spisak suseda: zapis treba da izgleda kao [[2,4],[1,3],[2,4],[1,3]]."); }
        if (!Array.isArray(adj) || !adj.every((r) => Array.isArray(r) && r.every(Number.isInteger))) throw new Error("spisak suseda: treba niz redova, a u svakom celi brojevi.");
        const n = adj.length;
        if (n > 7) throw new Error("spisak suseda: za prikaz treba najviše 7 čvorova.");
        adj.forEach((row, i) => row.forEach((u, k) => {
          if (u < 1 || u > n) throw new Error(`red ${i + 1}: sused ${u} ne postoji, čvorovi su od 1 do ${n}.`);
          if (u === i + 1) throw new Error(`red ${i + 1}: čvor ne sme da bude sam sebi sused.`);
          if (row.indexOf(u) !== k) throw new Error(`red ${i + 1}: sused ${u} je naveden dvaput.`);
          if (!adj[u - 1].includes(i + 1)) throw new Error(`Graf je neusmeren: ${u} je sused čvora ${i + 1}, pa i ${i + 1} mora da bude sused čvora ${u}.`);
        }));
        const reach = new Set(n ? [1] : []);
        for (const v of reach) adj[v - 1].forEach((u) => reach.add(u));
        if (reach.size !== n) throw new Error("Graf mora da bude povezan: iz čvora 1 se stiže do svih.");
        return { adj };
      },
      random: (rnd) => {
        const n = Math.floor(rnd() * 8), adj = Array.from({ length: n }, () => []);
        const add = (a, b) => { if (a !== b && !adj[a].includes(b + 1)) { adj[a].push(b + 1); adj[b].push(a + 1); } };
        for (let b = 1; b < n; b++) add(Math.floor(rnd() * b), b);
        for (let k = Math.floor(rnd() * n); k > 0; k--) add(Math.floor(rnd() * n), Math.floor(rnd() * n));
        return { adj };
      },
      /** Nezavisno od scena: kopija ima isti spisak suseda, istim redom. */
      valid: ({ adj }, ans) => JSON.stringify(ans) === JSON.stringify(adj),
    },
    scenes: [task, dfs, bfs, two],
    compare: {
      nLabel: "broj čvorova", race: [4, 10, 30, 100],
      layouts: [["ring", "krug"], ["sparse", "retka mreža"], ["dense", "svaki sa svakim"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje grafa i oslobađanje oba grafa se ne mere. Zadatak dozvoljava najviše 100 čvorova; redovi sa 300 i 1.000 pokazuju kako vreme raste.",
      verdictTitle: "Izabrano: dva prolaza sa nizom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 10) / 100);
        const names = { ring: "krug", sparse: "retka mreža", dense: "svaki sa svakim" };
        const d = at("dense", 100), s = at("sparse", 100), r4 = at("ring", 4);
        const loses = Object.keys(names).flatMap((l) => bench[l].filter((r) => r.n <= 100).flatMap((r) => { const best = Math.min(r.dfs_map, r.bfs_map); return best < r.two_passes * 0.97 ? [`${names[l]}, n = ${r.n} (${Math.round((1 - best / r.two_passes) * 100)} %)`] : []; }));
        return `<p>Sva tri rešenja imaju istu složenost, O(n + e), pa odlučuje merenje. Dva prolaza su najbrža na svakom obliku grafa, jer kopiju suseda nalaze jednim čitanjem iz niza, bez heša. Za najveći graf koji zadatak dozvoljava, 100 čvorova svaki sa svakim, traju ${us(d.two_passes)} µs.</p>
        <ul><li><b>Zašto ne u dubinu:</b> za svaku granu pita heš mapu. Na najvećem grafu je to ${x(d.dfs_map, d.two_passes)} puta sporije, a na retkoj mreži od 100 čvorova ${x(s.dfs_map, s.two_passes)} puta. Na malim grafovima je razlika mala: za krug od 4 čvora ${num(Math.round(r4.dfs_map))} prema ${num(Math.round(r4.two_passes))} ns.</li>
        <li><b>Zašto ne u širinu:</b> isti heš, i još red. Na najvećem grafu ${x(d.bfs_map, d.two_passes)} puta sporije, i skoro uvek nešto sporije i od rekurzije.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na ovim ulazima: ${loses.join("; ")}.` : "ni na jednom merenom ulazu do 100 čvorova nije sporije od drugih za više od 3 %."} Prednost važi samo zato što su vrednosti mali različiti brojevi; za opšti graf bi i ono moralo da uzme mapu.</li></ul>`;
      },
      article: [
        ["Tri rešenja, jedno pitanje", `
          <p>Svako rešenje za svaku granu mora da odgovori: „koja je kopija ovog suseda, i postoji li već?“ Razlikuju se po tome kada i gde se to pita:</p>
          <table><thead><tr><th>rešenje</th><th>obilazak</th><th>gde je kopija</th><th>kada nastaju grane</th></tr></thead><tbody>
          <tr><td>u dubinu</td><td>rekurzija</td><td>HashMap</td><td>pri povratku iz poziva</td></tr>
          <tr><td>u širinu</td><td>red</td><td>HashMap</td><td>kad čvor izađe iz reda</td></tr>
          <tr><td>dva prolaza</td><td>niz kao red</td><td>niz, po vrednosti</td><td>posle svih čvorova</td></tr></tbody></table>`],
        ["Gde odlazi vreme", `
          <p>Pravljenje čvorova je isto u sva tri rešenja: n zauzimanja memorije i e kopija ${code("Rc")}-a. Razlika je u traženju kopije. Heš mapa za svaku granu izračuna heš ključa i pogleda u tabelu, a niz samo pročita jedno mesto. Na gustom grafu grana ima mnogo više nego čvorova, pa tu razlika najviše raste.</p>
          <p>Rekurzija i red se po brzini malo razlikuju: rekurzija plaća pozive, a red punjenje i pražnjenje. Ni jedno ni drugo nije bitno u odnosu na heš.</p>`],
        ["Strelice u kopiji", `
          <p>Na slikama je grana kopije prvo strelica, pa tek onda duž. Neusmerena grana se u ovom obliku čuva dvaput, kod svakog kraja. Rešenja je upisuju u različito vreme: u dubinu pri povratku, pa grane ka čvorovima bliže početku ostaju strelice najduže; u širinu i u dva prolaza redom kojim su čvorovi nađeni.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Vrednosti su mali različiti brojevi, ili čvorovi već imaju indeks:</b> dva prolaza sa nizom.</li>
          <li><b>Opšti graf objekata:</b> mapa po adresi čvora. Ako je graf dubok, u širinu; inače u dubinu, jer je kraće.</li>
          <li><b>Graf je u nizu čvorova sa indeksima umesto pokazivača:</b> kopija je obično ${code("clone()")} tog niza. Indeksi ostaju tačni, jer pokazuju mesto, a ne adresu.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>U dubinu sa sopstvenim stekom.</b> Isti red radnji kao u širinu, samo sa ${code("Vec")} umesto ${code("VecDeque")}. Menja redosled obilaska, a ne posao.</li>
          <li><b>Mapa po adresi (${code("Rc::as_ptr")}) umesto po vrednosti.</b> Opštije, ali ovde ne menja ništa: i adresa i vrednost se heširaju za isto vreme. Taj oblik je u zadatku 138.</li>
          <li><b>U širinu sa nizom umesto mape, u jednom prolazu.</b> Spaja ideje drugog i trećeg rešenja; dobitak dolazi od niza, pa se ne razlikuje bitno od dva prolaza.</li>
          <li><b>Kopija preko zapisa.</b> Pretvori graf u spisak suseda, pa napravi nov graf iz spiska. To je u stvari treće rešenje sa jednim suvišnim međukorakom.</li></ul>`],
      ],
    },
  });
})();
