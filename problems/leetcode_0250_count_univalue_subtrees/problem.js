// Count Univalue Subtrees: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const readsOf = (n) => `${n} ${plural(n, "čitanje", "čitanja", "čitanja")}`;
  const show = (v) => String(v).replace("-", "−");
  const yes = (ok) => (ok ? "da" : "ne");

  // ---------- račun ----------
  const MAX_NODES = 12, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 62, dy: 54, dx: 48 };
  const kids = (n) => [n.left, n.right].filter(Boolean);
  const listOf = (n) => (n ? [n, ...listOf(n.left), ...listOf(n.right)] : []);
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const uniform = (n) => listOf(n).every((x) => x.val === n.val);
  const goodOf = (root) => listOf(root).filter(uniform).map((n) => n.id);
  /** Pogrešno rešenje: `f(levo) && f(desno)`. Vraća izbrojane i preskočene čvorove. */
  function hasty(root) {
    const counted = [], read = [];
    const go = (n, parent) => { if (!n) return true; read.push(n.id); if (go(n.left, n.val) && go(n.right, n.val)) { counted.push(n.id); return n.val === parent; } return false; };
    go(root, 0);
    return { counted, skipped: listOf(root).map((n) => n.id).filter((id) => !read.includes(id)) };
  }

  // ---------- crtanje ----------
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const note = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 })] : []);
  /** Stablo, i uz čvor po potrebi natpis iz `tags`, sa strane na kojoj nema veze ka roditelju. */
  function drawTree(root, f) {
    const spots = tree.place(root, PLACE), tags = [];
    for (const [id, t] of Object.entries(f.tags ?? {})) {
      const s = spots.get(+id), left = spots.get(s.parent)?.node.left?.id === +id;
      tags.push(mark.text(`h${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 3), s.y - 9, String(t), { anchor: left ? "end" : "start", cls: "strong", size: 13 }));
    }
    const state = (id) => (f.at === id ? "active" : f.skipped?.includes(id) ? "ghost" : f.bad?.includes(id) ? "compare" : f.good?.includes(id) ? "found" : f.seen?.includes(id) ? "seen" : "idle");
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ text: show(n.val), size: show(n.val).length > 4 ? 11 : show(n.val).length > 3 ? 12 : 16, state: state(n.id) }) }), ...tags, ...(root ? [] : [note("none", 130, "prazno stablo")])];
  }
  /** Red polja, uvek oko sredine scene. */
  function strip(key, y, label, items, slots, look = () => "idle") {
    const step = 50, left = (W - slots * step + 4) / 2;
    return [note("l" + key, y - 9, label), ...items.map(({ id, t }, i) => mark.cell(key + id, left + i * step, y, 46, 32, t, { size: String(t).length > 4 ? 13 : 16, state: look(i) }))];
  }
  const verdict = (k) => `Odgovor je <b>${k}</b>.`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko podstabala je od jedne vrednosti", height: 345,
    lead: "Podstablo čine čvor i <b>sve</b> ispod njega. Izbroj ona u kojima svi čvorovi imaju istu vrednost.",
    frames({ root }) {
      const f = [], all = listOf(root), good = goodOf(root);
      if (!root) { f.push({ say: "Stablo bez ijednog čvora je dozvoljeno." }, { done: true, answer: 0, text: "0", say: `Nema čvora, pa nema ni podstabla. ${verdict(0)}` }); return f; }
      f.push({ say: `Stablo ima ${nodesOf(all.length)}, a svaki čvor je vrh jednog podstabla. Zato i podstabala ima tačno ${all.length}, i odgovor ne može da bude veći.` });
      const leaves = all.filter((n) => !kids(n).length).map((n) => n.id);
      f.push({ good: leaves, text: `listova: ${leaves.length}`, say: `List je podstablo od jednog čvora, pa je uvek jednobojno, ma koja vrednost bila u njemu. Listova ovde ima ${leaves.length}, i odgovor je bar toliki.` });
      const high = all.filter((n) => kids(n).length && good.includes(n.id));
      if (high.length) f.push({ good, text: `sa listovima: ${good.length}`, say: `Čvor ${show(high[0].val)}${high.length > 1 ? ", kao i svaki drugi obojen koji nije list," : ""} ima ispod sebe samo svoju vrednost, pa se i on broji.` });
      const broken = all.find((n) => !good.includes(n.id) && kids(n).every((c) => c.val === n.val)), other = all.find((n) => !good.includes(n.id));
      if (broken) { const deep = listOf(broken).find((x) => x.val !== broken.val); f.push({ at: broken.id, bad: [deep.id], good, text: `${show(broken.val)} i ${show(deep.val)}`, say: `Zamka: deca čvora ${show(broken.val)} su ista kao on, a podstablo ipak nije jednobojno, jer niže stoji ${show(deep.val)}. Nije dovoljno uporediti čvor sa decom, važno je sve ispod.` }); }
      else if (other) { const deep = listOf(other).find((x) => x.val !== other.val); f.push({ at: other.id, bad: [deep.id], good, text: `${show(other.val)} i ${show(deep.val)}`, say: `Čvor ${show(other.val)} se ne broji, jer ispod njega stoji ${show(deep.val)}. Ono što je ispod može i dalje da se broji.` }); }
      const h = hasty(root);
      if (h.counted.length !== good.length) f.push({ skipped: h.skipped, good: h.counted, text: `izbrojano ${h.counted.length} umesto ${good.length}`, say: `Zamka u kodu: ${code("proveri(levo) && proveri(desno)")} ne poziva desnu stranu kad je leva odgovorila „ne“. Isprekidani čvorovi tada nisu ni pogledani, a među njima ${plural(good.length - h.counted.length, "je", "su", "je")} i ${good.length - h.counted.length} ${plural(good.length - h.counted.length, "podstablo koje", "podstabla koja", "podstabala koja")} treba izbrojati.` });
      f.push({ done: true, good, answer: good.length, text: String(good.length), say: `Obojeni čvorovi su vrhovi jednobojnih podstabala. ${verdict(good.length)}` });
      return f;
    },
    draw: (f, { root }) => [counter("koliko podstabala ima samo jednu vrednost?"), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Za svaki čvor pitaj: da li su on i svi njegovi potomci iste vrednosti? Odgovor je broj čvorova za koje jesu.</p>
        <pre>[5, 1, 5, 5, 5, null, 5]      ->  4
[]                            ->  0
[5, 5, 5, 5, 5, null, 5]      ->  6</pre>
        <p>U prvom primeru su to tri lista i desni čvor 5. Koren se ne broji, jer mu je levo dete 1.</p>`],
      ["Šta je podstablo", `
        <p>Čvor sa <b>svim</b> potomcima, do dna. Ne može da se uzme čvor sa jednim detetom, a drugo izostavi. Zato svakom čvoru pripada tačno jedno podstablo i nema potrebe da se nabrajaju oblici.</p>`],
      ["Tri zamke", `
        <ul><li><b>Poređenje samo sa decom.</b> Čvor može da se slaže sa oba deteta, a da se razlikuje od unuka. Dete mora da javi stanje celog svog podstabla.</li>
        <li><b>Skraćeno ${code("&&")}.</b> Kad je leva strana „ne“, operator desnu i ne poziva. Kod pitanja sa odgovorom da ili ne to je ušteda, a kod brojanja greška: desna strana ima svoja podstabla.</li>
        <li><b>Prazno mesto.</b> Ono ne kvari ništa, ali se i ne broji. Zato prazno stablo ima odgovor 0.</li></ul>`],
      ["Kad jedno nije dobro, nisu ni ona iznad", `
        <p>Ako podstablo ima dve različite vrednosti, imaju ih i sva veća koja ga sadrže. Loša vest zato ide samo naviše, do korena, a sa strane i naniže ne menja ništa. Na tome počivaju drugo i treće rešenje.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 0 do 1000 čvorova.</li>
        <li>Vrednosti su od −1000 do 1000.</li>
        <li>Oblik nije ograničen, pa stablo može da bude i lanac dubok 1000.</li></ul>`],
    ],
  };

  // ---------- 1. od vrha ----------
  const topDown = {
    id: "od_vrha", tab: "1. Svako iznova", name: "Svako podstablo iznova", file: "top_down", technique: ["Brute force"], title: "Definicija prepisana doslovno", height: 345,
    time: "O(n · h)", space: "O(h)",
    lead: "Za svaki čvor se posebno pregleda sve ispod njega, dok se ne naiđe na drugu vrednost. Broj uz čvor kaže koliko je puta pročitan u tim proverama.",
    pro: "Čita se isto kao zadatak, i ne može da upadne u zamku sa &&", con: "Isti čvor se čita po jednom za skoro svakog pretka iste vrednosti",
    why: [["Prednost", "Brojanje i provera su dve odvojene funkcije, i svaka je jasna sama za sebe."], ["Mana", "Lanac od 1000 istih vrednosti traži 500.500 čitanja."]],
    frames({ root }) {
      const f = [], times = {}, good = [];
      let reads = 0, again = true;
      const snap = (o) => f.push({ reads, good: [...good], tags: Object.fromEntries(Object.entries(times).map(([id, n]) => [id, `${n}×`])), ...o });
      snap({ hl: ["count(&root)"], say: root ? `Brojanje silazi do dna, pa se čvorovi proveravaju od listova naviše. Svaka provera kreće ispočetka.` : "Koren je prazan, pa nema šta da se broji." });
      const go = (n) => {
        if (!n) return;
        go(n.left); go(n.right);
        const read = [], check = (x) => { if (!x) return true; read.push(x); return x.val === n.val && check(x.left) && check(x.right); };
        const ok = check(n), odd = ok ? null : read.at(-1), before = read.some((x) => times[x.id]);
        for (const x of read) { times[x.id] = (times[x.id] ?? 0) + 1; reads++; }
        if (ok) good.push(n.id);
        snap({ at: n.id, seen: read.map((x) => x.id), bad: odd ? [odd.id] : [], text: `${readsOf(read.length)}, ${ok ? "sve isto" : `nađeno ${show(odd.val)}`}`, hl: [ok ? "below + 1" : "if node.val != val {"], say: !kids(n).length ? `List ${show(n.val)}: jedno čitanje, i podstablo se broji.` : `Čvor ${show(n.val)}: ${ok ? `${readsOf(read.length)}, i svuda je ista vrednost. Broji se.` : `posle ${read.length} ${plural(read.length, "čitanja", "čitanja", "čitanja")} se naišlo na ${show(odd.val)}. Provera staje, i ne broji se.`}${before && again ? " Ono ispod njega je već bilo provereno, ali se od te provere sačuvao samo zbir." : ""}` });
        if (kids(n).length && before) again = false;
      };
      go(root);
      snap({ done: true, answer: good.length, text: String(good.length), hl: ["fn count(spot: &Tree) -> i32 {"], say: `${root ? `Za ${nodesOf(listOf(root).length)} ${plural(reads, "je bilo potrebno", "su bila potrebna", "je bilo potrebno")} ${readsOf(reads)}. ` : ""}${verdict(good.length)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`čitanja u proverama: ${f.reads}`), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Ideja", `
        <p>Jedna funkcija odgovara na pitanje „da li je ovde sve jednako broju x“, a druga je poziva za svaki čvor sa njegovom vrednošću i sabira. To je definicija iz zadatka, bez ikakvog zaključivanja.</p>`],
      ["Zašto ovde && ne smeta", `
        <p>Funkcija ${code("all_equal")} samo odgovara sa da ili ne, i ništa ne broji. Čim je odgovor poznat, ostatak zaista nije potreban. Brojanje je u drugoj funkciji, i ona u svaku stranu silazi uvek.</p>
        <p>Zamka iz ostalih rešenja nastaje tek kad se provera i brojanje spoje u isti poziv: tada preskočen poziv znači i preskočeno brojanje.</p>`],
      ["Gde se posao ponavlja", `
        <p>Kad je provereno da je podstablo celo od petica, roditelj sa vrednošću 5 to isto proverava još jednom, pa njegov roditelj opet. Čvor na dubini d može da bude pročitan d + 1 put.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h)</b>, gde je h visina. Najgori je lanac istih vrednosti: 1 + 2 + … + 1000 = 500.500 čitanja. Kad su vrednosti raznolike, skoro svaka provera stane posle jednog ili dva koraka, i vreme je blizu O(n).</p>
        <p><b>Memorija, O(h)</b> za otvorene pozive.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Čvor je u ${code("all_equal")} otvoren sa ${code("borrow()")}, dok ga ${code("count")} još drži otvorenog. Više istovremenih čitanja je dozvoljeno, pa program ne puca. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${concept("let-else", "let else")} obradi prazno mesto na vrhu, i dalje se radi samo sa čvorom.</li></ul>`],
    ],
  };

  // ---------- 2. spisak unazad ----------
  const reverse = {
    id: "unazad", tab: "2. Spisak unazad", name: "Spisak po nivoima, unazad", file: "reverse_levels", technique: ["Level-order traversal", "Bottom-up tree recursion"], title: "Bez rekurzije: dete precrta roditelja", height: 430,
    time: "O(n)", space: "O(n)",
    lead: "Svi čvorovi se zapišu po nivoima, i za svaki se pretpostavi da je dobar. Zatim se spisak čita od kraja, i svako dete koje kvari sliku precrta svog roditelja.",
    pro: "Dubina stabla nije važna, a && nema gde da preskoči", con: "Pamti ceo spisak čvorova i oznaka, i kad je stablo nisko",
    why: [["Prednost", "Radi i za stablo duboko stotine hiljada nivoa."], ["Mana", "Dva pomoćna niza, dužine kao i stablo."]],
    frames({ root }) {
      const f = [], order = root ? [root] : [], parents = [0], cells = () => order.map((n) => ({ id: n.id, t: show(n.val) }));
      let first = true;
      f.push({ phase: 1, order: cells(), cur: -1, hl: root ? ["order.push((root, 0));"] : ["let mut order: Vec<(Rc<RefCell<TreeNode>>, usize)> = Vec::new();"], say: root ? `Na spisku je samo koren, ${show(root.val)}. Uz svaki čvor stoji i mesto roditelja, a koren nema roditelja, pa upisuje sebe.` : "Stablo je prazno, pa je prazan i spisak." });
      for (let at = 0; at < order.length; at++) {
        const n = order[at], c = kids(n);
        c.forEach((x) => { order.push(x); parents.push(at); });
        if (c.length) f.push({ phase: 1, order: cells(), cur: at, fresh: c.map((x) => x.id), at: n.id, hl: ["order.push((child.clone(), at));"], say: `Čvor ${show(n.val)} na kraj spiska dodaje ${c.map((x) => show(x.val)).join(" i ")}.${first ? " Zato je dete uvek iza svog roditelja, i to je sve što je potrebno." : ""}` });
        if (c.length) first = false;
      }
      const ok = order.map(() => true), rows = () => ok.map((v, i) => ({ id: order[i].id, t: yes(v), v })), good = [], bad = [];
      let count = 0, told = false;
      if (root) f.push({ phase: 2, order: cells(), cur: -1, rows: rows(), count, hl: ["let mut uniform = vec![true; order.len()];"], say: "Dok se ne dokaže suprotno, svako podstablo je jednobojno, pa svuda piše „da“." });
      for (let i = order.length - 1; i >= 0; i--) {
        const n = order[i], p = parents[i], same = n.val === order[p].val, spoils = i > 0 && (!ok[i] || !same), was = ok[p];
        if (ok[i]) { count++; good.push(n.id); } else bad.push(n.id);
        if (!ok[i] || !same) ok[p] = false;
        f.push({ phase: 2, order: cells(), cur: i, up: spoils ? p : null, rows: rows(), count, at: n.id, good: good.filter((id) => id !== n.id), bad: bad.filter((id) => id !== n.id), hl: [ok[i] ? "count += 1;" : "if !uniform[at] || !same {", ...(spoils ? ["uniform[*parent] = false;"] : [])], say: `${told ? "" : "Čita se od kraja, pa su sva deca gotova pre roditelja. "}Čvor ${show(n.val)}: ${ok[i] ? "niko ga nije precrtao, i broji se." : "precrtan je, i ne broji se."} ${!i ? "To je koren, iznad njega nema nikoga." : spoils ? `Roditelj ${show(order[p].val)} ${was ? "se precrtava" : "je već precrtan"}, jer ${!same ? "ima drugu vrednost" : "ispod sebe ima nešto što nije isto"}.` : `Isti je kao roditelj, ${show(order[p].val)}, pa mu ne menja ništa.`}` });
        told = true;
      }
      f.push({ phase: 3, order: cells(), cur: -1, rows: root ? rows() : [], count, good, done: true, answer: count, hl: ["pub fn count_unival_subtrees"], say: `${root ? `Svaki čvor je jednom upisan i jednom pročitan. ` : "Nema šta da se broji. "}${verdict(count)}` });
      return f;
    },
    draw(f, { root }) {
      const slots = Math.max(1, f.order.length), state = (i) => (i === f.cur ? "active" : f.fresh?.includes(f.order[i].id) || i === f.up ? "compare" : "idle");
      return [counter(f.phase === 1 ? "pravi se spisak po nivoima" : `izbrojano: ${f.count}`), ...drawTree(root, f), ...strip("o", 332, "order", f.order, slots, state), ...(f.rows ? strip("r", 391, "uniform", f.rows, slots, (i) => (i === f.up ? "compare" : f.rows[i].v ? "found" : "ghost")) : [])];
    },
    article: [
      ["Ideja", `
        <p>Roditelj ne mora da pita decu. Dovoljno je da ona njemu jave lošu vest, a do tada važi da je sve u redu. Loše vesti su dve: dete ni samo nije jednobojno, ili jeste, ali druge vrednosti.</p>
        <p>Potreban je samo redosled u kom deca dolaze pre roditelja. ${concept("obilazak-po-nivoima", "Obilazak po nivoima")} zapiše roditelja pre dece, pa taj spisak, pročitan unazad, daje baš to.</p>`],
      ["Zašto je tačno", `
        <p>Kad čvor dođe na red, sva njegova deca su već obrađena, jer su na spisku iza njega. Ako ga nijedno nije precrtalo, svako je i samo jednobojno i iste vrednosti kao on, pa je i on jednobojan. Ako ga je neko precrtao, ispod njega postoji druga vrednost.</p>`],
      ["Zašto ovde nema zamke", `
        <p>Petlja prolazi kroz ceo spisak, bez obzira na to šta je za koji čvor zaključila. Odgovor jedne strane ne može da utiče na to da li će se druga obići, jer obilazak i zaključivanje nisu isti poziv.</p>`],
      ["Duboko stablo", `
        <p>Rekurzija za svaki nivo troši deo ${code("stack")}-a, a on je ograničen. Ovo rešenje sve drži u nizovima na ${code("heap")}-u. Test ga pušta na lancu od 200.000 čvorova, dvesta puta dubljem nego što zadatak dozvoljava, na niti sa samo 2 MB za ${code("stack")}.</p>
        <p>Pri tom i samo stablo mora da se oslobodi pažljivo. Čvor koji nestaje oslobađa svoju decu, ona svoju, i to je ista takva rekurzija. Test zato decu prvo vadi iz čvorova, u petlji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se jednom upiše i jednom pročita. <b>Memorija, O(n)</b>: za 1000 čvorova spisak od po 16 bajtova i niz oznaka od po jednog, oko 17 KB, uz ono što ostane kad niz raste.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("order[at].0.clone()")} pravi još jednu vezu ka čvoru, a ne kopiju čvora. Bez nje bi otvoren čvor držao ceo spisak, pa u njega ne bi smelo da se dodaje.</li>
        <li>${code("into_iter().flatten()")} nad dva mesta za decu preskoči prazna, jer se ${code("Option")} ponaša kao spisak od nula ili jednog člana.</li>
        <li>${code("enumerate().rev()")} daje i mesto i čvor od kraja. Obrnuto, ${code("rev().enumerate()")}, brojalo bi od nule, a čitalo od kraja, i mesta ne bi odgovarala. Vidi ${concept("enumerate", "enumerate")}.</li></ul>`],
    ],
  };

  // ---------- 3. od dece ka roditelju ----------
  const bottomUp = {
    id: "od_dece", tab: "3. Od dece ka roditelju", name: "Od dece ka roditelju", file: "bottom_up", best: true, technique: ["Bottom-up tree recursion"], title: "Da li je sve kao kod roditelja?", height: 345,
    time: "O(n)", space: "O(h)",
    lead: "Svako podstablo javi roditelju samo jedno: da li su <b>svi</b> čvorovi u njemu jednaki roditelju. Usput se broje jednobojna. Oba deteta se pitaju uvek.",
    pro: "Svaki čvor se čita tačno jednom, a u memoriji je samo put do njega", con: "Otvara onoliko poziva koliko je stablo duboko",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, i najmanje vreme u skoro svim merenjima."], ["Zamka", "Pozivi stoje u dve promenljive. Spojeni sa && bi preskočili desnu stranu."]],
    frames({ root }) {
      const f = [], tags = {}, good = [], bad = [], open = [];
      let reads = 0, first = true, saidBoth = false, saidTwo = false;
      const L = "let left = matches_parent(&node.left, node.val, count);", R = "let right = matches_parent(&node.right, node.val, count);";
      const snap = (o) => f.push({ reads, tags: { ...tags }, good: [...good], bad: [...bad], seen: [...open], ...o });
      snap({ hl: ["matches_parent(&root, 0, &mut count);"], say: root ? "Kreće se od korena. On nema roditelja, pa dobija nulu umesto njegove vrednosti; odgovor korena niko ne koristi." : "Koren je prazan. Prazno mesto odgovara sa „da“, ali se ne broji." });
      const go = (n, parent) => {
        if (!n) return true;
        reads++;
        open.push(n.id);
        if (kids(n).length) snap({ at: n.id, hl: [n.left ? L : R], say: first ? `Čvor ${show(n.val)} prvo pita ${n.left ? "levu" : "desnu"} stranu: da li je tamo sve ${show(n.val)}?` : `Čvor ${show(n.val)} pita ${n.left ? "levo" : "desno, jer je levo prazno"}.` });
        first = false;
        const left = go(n.left, n.val);
        if (n.left && n.right) { snap({ at: n.id, text: `levo: ${yes(left)}`, hl: [R], say: left ? `Levo od ${show(n.val)} je sve isto. Sada desna strana.` : `Levo je odgovor „ne“, pa se zna da se ${show(n.val)} neće brojati. ${saidBoth ? "Desno se ipak pita." : "<b>Desno se ipak pita</b>: tamo može da bude podstabala koja treba izbrojati."}` }); if (!left) saidBoth = true; }
        const right = go(n.right, n.val), ok = left && right, top = n === root, back = ok && n.val === parent;
        open.pop();
        (ok ? good : bad).push(n.id);
        if (!top) tags[n.id] = yes(back);
        const split = ok && !back && !top;
        snap({ at: n.id, text: `izbrojano: ${good.length}`, hl: ok ? ["*count += 1;", ...(top ? [] : ["return node.val == parent;"])] : ["if left && right {"], say: `${!kids(n).length ? `List ${show(n.val)} nema šta da pokvari, pa se broji.` : ok ? `Ispod čvora ${show(n.val)} je sve isto, i on se broji.` : `Čvor ${show(n.val)} se ne broji, jer ispod ima i drugih vrednosti.`} ${top ? "" : back ? `Roditelj je takođe ${show(parent)}, pa mu javlja „da“.` : split ? `Ali roditelj je ${show(parent)}, pa mu javlja „ne“.${saidTwo ? "" : " Da li se čvor broji i šta javlja roditelju su dva različita pitanja."}` : `Roditelju javlja „ne“.`}` });
        if (split) saidTwo = true;
        return back;
      };
      go(root, 0);
      snap({ done: true, answer: good.length, bad: [], text: String(good.length), hl: ["pub fn count_unival_subtrees"], say: `${root ? `${nodesOf(reads)}, i svaki je pročitan jednom. ` : ""}${verdict(good.length)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`čitanja čvorova: ${f.reads}`), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Ideja", `
        <p>Čvor može da odluči o sebi čim zna dve stvari: da li je levo sve jednako njemu, i da li je desno. Zato svakom detetu pošalje svoju vrednost, a dete mu odgovori sa da ili ne. To je tehnika ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}, uz jedan podatak koji ide naniže.</p>`],
      ["Dva pitanja u jednom pozivu", `
        <p>Čvor o sebi zna dve različite stvari:</p>
        <ul><li><b>da li je njegovo podstablo jednobojno</b>, i tada ga broji;</li>
        <li><b>da li je jednobojno i iste vrednosti kao roditelj</b>, i to vraća.</li></ul>
        <p>Drugo je strože. List 1 ispod petice se broji, a petici javlja „ne“. Ko vrati prvi odgovor umesto drugog, izbrojaće i peticu iznad jedinice.</p>`],
      ["Zašto && ovde pravi grešku", `
        <p>Primamljivo je napisati oba poziva u istom uslovu:</p>
        <pre>if matches_parent(&amp;node.left, …) &amp;&amp; matches_parent(&amp;node.right, …) {</pre>
        <p>Kad levi vrati ${code("false")}, vrednost celog izraza je poznata i desni se ne izvrši. Kod zadatka <a href="../leetcode_0110_balanced_tree/index.html">Balanced Binary Tree</a> je to bila ušteda. Ovde poziv ima i drugi posao, da broji, pa preskočen poziv znači premali rezultat. Program se prevodi bez upozorenja, i na mnogim primerima radi tačno.</p>
        <p>Dve promenljive to rešavaju, i razlog se vidi iz koda. Radi i ${code("&")} umesto ${code("&&")}, jer uvek računa obe strane, ali se razlika od jednog znaka lako previdi, i neko je kasnije „ispravi“.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: poziv vraća „da“ tačno onda kad u podstablu nema čvora različitog od ${code("parent")}. Za prazno važi. Ako važi za oba deteta sa ${code("node.val")}, onda oba „da“ znače da je sve ispod jednako ovom čvoru. Tada je podstablo jednobojno, i jednako roditelju ako je to i sam čvor.</p>
        <p>Nula koju dobije koren ne utiče na brojanje. Brojač se uveća pre poređenja sa ${code("parent")}, a vraćena vrednost se odbaci.</p>`],
      ["Složenost i dubina", `
        <p><b>Vreme, O(n)</b>: jedan poziv po čvoru, i po jedan za svako prazno mesto. <b>Memorija, O(h)</b>, za otvorene pozive od korena do tekućeg čvora.</p>
        <p>Najgori je lanac od 1000 čvorova. To je daleko od granice: na ovom računaru, sa 8 MB za ${code("stack")}, isti kod je u razvojnoj verziji pukao tek posle oko 43.000 nivoa, a u ${code("--release")} posle oko 170.000. Testovi ga zato puštaju na niti sa samo 512 KB. Ako dubina nije ograničena, uzmi spisak unazad.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("count: &mut i32")} je jedan brojač za sve pozive. Drugi način je da poziv vrati par, broj i odgovor, pa se brojevi sabiraju.</li>
        <li>Unutrašnja funkcija ne vidi promenljive spoljne, pa brojač mora da se prosledi. Zatvorenje bi ga videlo, ali ne može jednostavno da pozove samo sebe.</li>
        <li>Čvorovi se samo čitaju, pa nema nijednog ${code("clone")}. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 250, title: "Count Univalue Subtrees", difficulty: "Srednje", url: "https://leetcode.com/problems/count-univalue-subtrees/",
    meta: {
      date: "2026-12-22",
      card: "stablo",
      summary: "Izbroj podstabla u kojima svi čvorovi imaju istu vrednost.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Bottom-up tree recursion", "Brute force", "Depth-first search", "Level-order traversal"],
      structures: ["Binary tree", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "enumerate", "if let", "let else", "push and pop", "Rc and RefCell", "rev"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 42 }],
      presets: [
        { label: "Levo ne, a desno ima šta da se broji", values: { t: "5, 5, 5, 5, 3, 5, 5, null, null, null, null, 5" } },
        { label: "LeetCode 1", values: { t: "5, 1, 5, 5, 5, null, 5" } },
        { label: "LeetCode 2: prazno stablo", values: { t: "" } },
        { label: "LeetCode 3", values: { t: "5, 5, 5, 5, 5, null, 5" } },
        { label: "Deca ista, roditelj drugačiji", values: { t: "1, 2, 2, 2, 2, 2, 2" } },
        { label: "Drugačiji je tek unuk", values: { t: "4, 4, 4, 4, 4, 4, 4, null, null, null, null, null, null, null, 9" } },
        { label: "Lanac istih", values: { t: "7, 7, null, 7, null, 7, null, 7" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t.replace(/−/g, "-")); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        const all = tree.inorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > 1000)) throw new Error("stablo: vrednosti su od −1000 do 1000.");
        return { root };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), values = Array.from({ length: 1 + r(3) }, () => r(2001) - 1000), skip = rnd() * 0.4;
        let room = r(MAX_NODES + 1);
        const make = (depth) => ({ val: values[r(values.length)], depth }), root = room ? make(1) : null, waiting = root ? [root] : [];
        room--;
        for (const n of waiting) for (const side of ["left", "right"]) if (room > 0 && n.depth < MAX_LEVELS && rnd() >= skip) { room--; waiting.push(n[side] = make(n.depth + 1)); }
        return { root: tree.parse(tree.format(root)) };
      },
      /** Nezavisno od scena: čvorovi kao putevi od korena; podstablo su svi čiji put tako počinje. */
      valid({ root }, ans) {
        const paths = [];
        (function walk(n, p) { if (n) { paths.push([p, n.val]); walk(n.left, p + "L"); walk(n.right, p + "R"); } })(root, "");
        return ans === paths.filter(([top]) => new Set(paths.filter(([p]) => p.startsWith(top)).map(([, v]) => v)).size === 1).length;
      },
    },
    scenes: [task, topDown, reverse, bottomUp],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 300, 1000],
      layouts: [["equal", "sve iste"], ["groups", "uglavnom iste"], ["random", "nasumične"], ["chain", "lanac istih"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Oblik je nasumičan, osim kod lanca. „Uglavnom iste“ znači da dete u devet od deset slučajeva ima vrednost roditelja.",
      verdictTitle: "Izabrano: od dece ka roditelju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { top_down: "svako iznova", reverse_levels: "spisak unazad" }, kinds = { equal: "sve iste", groups: "uglavnom iste", random: "nasumične", chain: "lanac istih" };
        const N = 1000, e = at("equal", N), r = at("random", N), c = at("chain", N), s = at("equal", 10);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.bottom_up * 0.97).map((k) => `${kinds[l]}, n = ${num(o.n)}, ${names[k]}: ${t(o[k])} prema ${t(o.bottom_up)}`)));
        return `<p>Jedino ima i vreme O(n) i memoriju O(h). Za ${num(N)} čvorova nasumičnog oblika treba mu ${t(e.bottom_up)} kad su sve vrednosti iste, i ${t(r.bottom_up)} kad su nasumične.</p>
        <ul><li><b>Zašto ne svako iznova:</b> što je više jednakih vrednosti, to se više ponavlja. Kad su sve iste, odnos je ${x(e.top_down, e.bottom_up)}, a kod lanca ${x(c.top_down, c.bottom_up)}: ${t(c.top_down)} prema ${t(c.bottom_up)}. Kad su vrednosti nasumične, provere staju odmah i odnos je samo ${x(r.top_down, r.bottom_up)}.</li>
        <li><b>Zašto ne spisak unazad:</b> složenost po vremenu je ista, ali puni dva niza. Za ${num(N)} čvorova je odnos ${x(e.reverse_levels, e.bottom_up)}, a za 10 čvorova ${x(s.reverse_levels, s.bottom_up)}, jer kod malog stabla zauzimanje nizova čini veliki deo vremena.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Kod dugačkog lanca je i samo otvaranje poziva jedan u drugom primetan deo posla.` : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih."}</li></ul>`;
      },
      article: [
        ["Ko kome šta javlja", `
          <table><thead><tr><th>rešenje</th><th>odakle odgovor za čvor</th><th>čitanja čvora</th><th>može li && da pogreši</th></tr></thead><tbody>
          <tr><td>svako iznova</td><td>pregleda sve ispod</td><td>do jednog po pretku, i jedno za sebe</td><td>ne, provera ništa ne broji</td></tr>
          <tr><td>spisak unazad</td><td>deca su ga precrtala ili nisu</td><td>jedno u svakoj petlji</td><td>ne, petlja ide do kraja</td></tr>
          <tr><td>od dece ka roditelju</td><td>dva odgovora dece</td><td>jedno</td><td><b>da</b></td></tr></tbody></table>`],
        ["Poziv sa dva posla", `
          <p>Funkcija koja vraća da ili ne, a usput menja brojač, ima vidljiv i sporedan rezultat. Dokle god se poziva sama, u svom redu, to je u redu. Čim se stavi iza ${code("&&")}, ${code("||")}, u ${code("any")} ili u ${code("all")}, sporedni rezultat nekad izostane.</p>
          <p>Isto se dešava i van stabala: ${code("proveri_ime() && proveri_adresu()")} u obrascu za unos prikaže samo prvu grešku, iako korisnik ima dve. Pravilo: ako poziv radi još nešto osim što odgovara, prvo ga pozovi, pa kombinuj rezultate.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo poznate, razumne dubine:</b> od dece ka roditelju.</li>
          <li><b>Dubina dolazi iz tuđeg unosa, ili su podaci tabela sa brojem roditelja:</b> spisak unazad.</li>
          <li><b>Pitanje za jedan jedini čvor:</b> sama funkcija ${code("all_equal")} iz prvog rešenja, jer staje na prvoj razlici.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dete vraća svoju vrednost ili ${code("None")}.</b> Ista rekurzija: ${code("Some(5)")} znači „ovde je sve 5“. Roditelj tada poredi umesto deteta. Prazno mesto mora da ima treći odgovor, pa je kod duži.</li>
          <li><b>Sopstveni stek, deca pre roditelja.</b> Izabrano rešenje bez rekurzije. Čvor mora da se poseti dvaput i da se negde čuva levi odgovor. Spisak unazad pokriva isti slučaj jednostavnije.</li>
          <li><b>Niz „čvor, pa celo podstablo“.</b> U tom redosledu je svako podstablo neprekidan deo niza. Jednobojno je ako u tom delu nema promene vrednosti, a to daju ${concept("prefiksni-zbirovi", "prefiksni zbirovi")} promena. Takođe O(n), uz tri niza. Isplati se tek kad se nad istim stablom postavlja mnogo pitanja.</li></ul>`],
      ],
    },
  });
})();
