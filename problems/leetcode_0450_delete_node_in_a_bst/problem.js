// Delete Node in a BST: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const levels = (n) => `${n} ${plural(n, "nivo", "nivoa", "nivoa")}`;
  const list = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- stablo i račun ----------
  const MAX_NODES = 12, MAX_LEVELS = 4, SIZE = 38, PLACE = { x: 380, y: 34, dx: 54, dy: 50 };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const order = (n) => tree.inorder(n);
  const ids = (n) => order(n).map((x) => x.id);
  const show = (root) => `[${tree.format(root)}]`;
  const copy = (n) => (n ? { id: n.id, val: n.val, left: copy(n.left), right: copy(n.right) } : null);
  const paint = (...pairs) => { const out = {}; for (const [xs, state] of pairs) for (const i of xs) out[i] = state; return out; };
  /** Silazak od korena: čvorovi puta, i čvor sa ključem ako postoji. */
  function search(root, key) { const way = []; let x = root; while (x && x.val !== key) { way.push(x); x = key < x.val ? x.left : x.right; } return { way, target: x }; }
  /** Od desnog deteta levo dokle ide. */
  function leftward(n) { const out = [n]; while (out.at(-1).left) out.push(out.at(-1).left); return out; }
  /** Stablo bez ključa. `how`: relink prevezuje sledbenika, hang kači levo podstablo ispod njega. */
  function without(source, key, how) {
    const root = copy(source), { way, target } = search(root, key);
    if (!target) return root;
    let top = target.left ?? target.right;
    if (target.left && target.right) {
      const down = leftward(target.right), next = down.at(-1);
      if (how === "hang") { next.left = target.left; top = target.right; } else {
        if (down.length > 1) { down.at(-2).left = next.right; next.right = target.right; }
        next.left = target.left; top = next;
      }
    }
    if (!way.length) return top;
    way.at(-1)[key < way.at(-1).val ? "left" : "right"] = top;
    return root;
  }

  // ---------- crtanje ----------
  const ROW = 330, H = 404;
  /**
   * Stablo, i ispod njega iste vrednosti u redu, svaka u koloni svog čvora.
   * Kadar: root, look (boje čvorova), edge (boje veza, po donjem čvoru), cut (veze koje su raskinute), note.
   */
  function draw(f) {
    const out = [];
    if (f.root) out.push(...tree.marks(f.root, { ...PLACE, size: SIZE, look: (n) => ({ state: f.look?.[n.id] ?? "idle", edge: f.edge?.[n.id] }) }).filter((m) => m.type !== "link" || !f.cut?.includes(Number(m.key.slice(1)))));
    else out.push(mark.text("none", 380, 60, "prazno stablo: None", { anchor: "middle", size: 15 }));
    const at = tree.place(f.root, PLACE);
    for (const n of order(f.root)) out.push(mark.cell(`v${n.id}`, at.get(n.id).x - 25, ROW, 50, 32, n.val, { size: String(n.val).length > 4 ? 13 : 16, state: f.look?.[n.id] ?? "idle" }));
    out.push(mark.text("note", 380, 390, f.note, { anchor: "middle", cls: "strong", size: 15 }));
    return out;
  }
  const last = (after, o) => ({ root: after, answer: show(after), ...o });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Vrednosti ostaju iste, a oblik sme da se promeni", height: H,
    lead: "Dato je stablo pretrage i broj key. Treba izbaciti čvor sa tom vrednošću i vratiti koren onoga što ostane. Rezultat mora da bude stablo pretrage, ali ne mora da liči na početno.",
    frames({ root, key }) {
      const f = [], { target } = search(root, key), rest = order(root).filter((x) => x.val !== key).map((x) => x.val);
      f.push({ root, look: target ? { [target.id]: "active" } : {}, note: `key = ${key}`, say: `${root ? "Ispod stabla su iste vrednosti u redu. Kod stabla pretrage je taj red uvek uređen, jer je levo od svakog čvora sve manje, a desno sve veće." : "Stablo je prazno."} Treba izbaciti ${key}.` });
      if (!target) {
        f.push(last(copy(root), { look: paint([ids(root), "found"]), note: "ključa nema: ništa se ne menja", say: `Vrednosti ${key} u stablu nema. To nije greška: vraća se isto stablo, ${code(show(root))}.` }));
        return f;
      }
      const kids = [target.left, target.right].filter(Boolean);
      f.push({ root, look: { ...paint([kids.map((x) => x.id), "compare"]), [target.id]: "active" }, cut: [target.id, ...kids.map((x) => x.id)], note: `${key} ima ${["nijedno dete", "jedno dete", "dva deteta"][kids.length]}`,
        say: kids.length === 2 ? `Kad ${key} ode, za njim ostaju <b>dva</b> podstabla, a mesto iznad njih je samo jedno. To je teži slučaj: njih treba spojiti u jedno stablo.` : kids.length ? `Kad ${key} ode, za njim ostaje samo jedno podstablo. Ono može celo da pređe na njegovo mesto.` : `${key} je list. Ispod njega nema ničega, pa njegovo mesto samo ostane prazno.` });
      if (kids.length === 2) {
        const all = order(root), i = all.indexOf(target), [low, high] = [all[i - 1], all[i + 1]];
        f.push({ root, look: { [target.id]: "active", [low.id]: "found", [high.id]: "found" }, note: `susedi u redu: ${low.val} i ${high.val}`, say: `Ako oba podstabla treba da ostanu ispod tog mesta, levo i desno, na njega smeju samo dva čvora: <b>susedi ključa u uređenom redu</b>, ${low.val} i ${high.val}. Samo su oni veći od svega što ostaje levo i manji od svega što ostaje desno.` });
      }
      const a = without(root, key, "relink"), b = without(root, key, "hang"), same = show(a) === show(b);
      f.push({ root: a, look: paint([ids(a), "found"]), note: a ? "ispravan odgovor" : "ostalo je prazno stablo", ...(same ? { answer: show(a) } : {}),
        say: `${a ? `U redu je ostalo ${rest.join(", ")}: iste vrednosti, bez ${key}, i dalje uređene.` : "Obrisan je jedini čvor."} ${same ? `Vraća se ${code(show(a))}.` : `Ovo je jedan ispravan odgovor. Na mesto obrisanog je došao sledeći po veličini.`}` });
      if (!same) f.push(last(b, { look: paint([ids(b), "found"]), note: "i ovo je ispravan odgovor", say: `I ovo je ispravno: red ispod je potpuno isti, samo su veze drugačije. Zadatak prihvata svaki takav oblik. Prvi ima ${levels(height(a))}, a ovaj ${height(b)}. ${height(b) > height(a) ? "Rešenja se razlikuju baš po tome šta rade sa visinom." : "U većem stablu ta razlika ume da bude velika."}` }));
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Funkcija dobija koren ${concept("binarno-stablo-pretrage", "stabla pretrage")} i broj ${code("key")}. Čvor sa tom vrednošću treba izbaciti i vratiti koren stabla koje ostane.</p>
        <pre>[5, 3, 6, 2, 4, null, 7],  key = 3  ->  [5, 4, 6, 2, null, null, 7]
[5, 3, 6, 2, 4, null, 7],  key = 0  ->  isto stablo
[],                        key = 0  ->  []</pre>
        <p>U prvom primeru se priznaje i ${code("[5, 2, 6, null, 4, null, 7]")}. Tamo je na mesto trojke došao prethodnik umesto sledbenika.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10<sup>4</sup>, a vrednosti i ključ su od −10<sup>5</sup> do 10<sup>5</sup>.</li>
        <li>Sve vrednosti su različite, i ulaz je stablo pretrage.</li>
        <li>Ne obećava se da je stablo uravnoteženo.</li>
        <li>Dodatno pitanje traži vreme O(h), gde je h visina.</li></ul>`],
      ["Tri slučaja", `
        <ul><li><b>List:</b> mesto ostaje prazno.</li>
        <li><b>Jedno dete:</b> dete se popne na mesto obrisanog. Celo njegovo podstablo je već bilo sa prave strane svih predaka, pa se ništa ne kvari.</li>
        <li><b>Dva deteta:</b> dva podstabla treba spojiti u jedno. Samo se ovde rešenja razlikuju.</li></ul>`],
      ["Kako se proverava odgovor", `
        <p>Pošto ispravnih oblika ima više, ne može da se poredi sa jednim očekivanim stablom. Dovoljna je jedna provera: ${concept("obilazak-stabla", "obilazak")} levo, čvor, desno mora da da početne vrednosti bez ključa, <b>u rastućem redu</b>. Rastući red u obilasku je isto što i „ovo je stablo pretrage“, kao u zadatku ${problem("0098", "validate_bst", "", "98")}. Tako rade testovi i provera ove stranice.</p>`],
      ["Zamke", `
        <ul><li><b>Briše se koren.</b> Tada se vraća drugi čvor. Ko uvek vrati početni ${code("root")}, vrati baš ono što je trebalo izbaciti.</li>
        <li><b>Ključa nema.</b> Stablo mora da ostane netaknuto.</li>
        <li><b>Sledbenik ima desno dete.</b> Ono ne sme da se izgubi kad se sledbenik pomeri.</li>
        <li><b>Sledbenik je baš desno dete.</b> Tada nema čvora između njih, i opšti postupak bi ga vezao za samog sebe.</li></ul>`],
    ],
  };

  /** Kadrovi silaska do ključa. `hl` po ishodu poređenja; vraća isto što i `search`. */
  function descend(f, root, key, hl, missing) {
    const found = search(root, key), { way, target } = found;
    if (hl.start) f.push({ root, look: root ? { [root.id]: "compare" } : {}, note: hl.loop === false ? `remove(root, ${key})` : "spot = root, parent = None", hl: hl.start, say: `Kreće se od korena. ${hl.loop === false ? (root ? "Poziv dobija celo stablo, a vraća ga bez ključa. Svaki sledeći poziv radi isto to za manje podstablo." : "Ovde je on prazno mesto.") : root ? "Uz tekući čvor se pamti i onaj iznad njega, parent, jer će tamo trebati upisati novu vezu. Koren iznad sebe nema nikoga." : "On je ovde prazno mesto."}` });
    way.forEach((x, i) => f.push({ root, look: { ...paint([way.slice(0, i).map((y) => y.id), "seen"]), [x.id]: "active" }, note: `${key} ${key < x.val ? "<" : ">"} ${x.val}: ${key < x.val ? "levo" : "desno"}`, hl: key < x.val ? hl.less : hl.more, say: `${key} je ${key < x.val ? "manje" : "veće"} od ${x.val}, pa može da bude samo ${key < x.val ? "levo" : "desno"}.${i ? "" : " Druga strana se ne gleda."}` }));
    if (!target) f.push(last(copy(root), { look: paint([way.map((x) => x.id), "seen"]), note: "ključa nema", hl: missing, say: `${root ? `Na tom mestu nema čvora, dakle ${key} nije u stablu.` : "Stablo je prazno."} Ništa nije promenjeno, i vraća se ${code(show(root))}.` }));
    return found;
  }

  // ---------- 1. prepis vrednosti ----------
  const copyValue = {
    id: "prepis", tab: "1. Prepis vrednosti", name: "Prepis vrednosti", file: "copy_value", title: "Čvor ostaje, a dobija tuđu vrednost", height: H, technique: ["Recursion", "Tree successor"],
    time: "O(h)", space: "O(h)",
    lead: "Funkcija vraća isto podstablo bez ključa, a roditelj samo upiše šta je dobio. Kod čvora sa dva deteta se u njega prepiše sledeća veća vrednost, pa se ona obriše sa starog mesta.",
    pro: "Nema roditelja ni posebnog slučaja za koren; svaki poziv odgovara samo za svoje podstablo", con: "Menja vrednost u čvoru na koji možda pokazuje neko drugi; dubina poziva prati visinu",
    why: [["Prednost", "Teži slučaj se svede na lakši: sledbenik nema levo dete."], ["Mana", "Obrisan je drugi čvor, a ne onaj koji je nosio ključ."]],
    frames({ root, key }) {
      const f = [], { way, target } = descend(f, root, key, { start: ["remove(root, key)"], loop: false, less: ["node.left = remove(node.left.take(), key);"], more: ["node.right = remove(node.right.take(), key);"] }, ["let link = spot?;"]);
      if (!target) return f;
      const seen = way.map((x) => x.id), base = paint([seen, "seen"]);
      if (!target.left || !target.right) {
        const kid = target.left ?? target.right, after = without(root, key, "relink");
        f.push({ root, look: { ...base, ...(kid ? { [kid.id]: "compare" } : {}), [target.id]: "active" }, note: `${key} je nađen`, hl: [target.left ? "return node.left.take();" : "return node.right.take();"], say: kid ? `Nađen je ${key}, i nema ${target.left ? "desno" : "levo"} dete. Poziv umesto njega vraća ono drugo, ${kid.val}, sa svime ispod.` : `Nađen je ${key}, i nema levo dete. Poziv vraća desno, a i ono je prazno. List tako ne traži poseban slučaj.` });
        f.push(last(after, { look: { ...base, ...(kid ? { [kid.id]: "found" } : {}) }, edge: kid ? { [kid.id]: "found" } : {}, note: way.length ? `${way.at(-1).val} upisuje šta je dobio` : "vraćen je nov koren", hl: way.length ? ["Some(link)"] : ["remove(root, key)"], say: way.length ? `Čvor ${way.at(-1).val} upisuje vraćeno podstablo${kid ? "" : ", dakle ništa,"} na isto mesto. Svaki poziv iznad vraća svoj čvor. Rezultat je ${code(show(after))}.` : `Obrisan je koren, pa je rezultat ono što je poziv vratio: ${code(show(after))}.` }));
        return f;
      }
      const down = leftward(target.right), next = down.at(-1);
      f.push({ root, look: { ...base, [target.id]: "active", [target.left.id]: "compare", [target.right.id]: "compare" }, note: `${key}: dva deteta`, hl: ["} else if let Some(right) = &node.right {"], say: `Nađen je ${key}, i ima oba deteta. Zato se čvor ne vadi, nego mu se traži nova vrednost. Mora da bude veća od svega levo i manja od svega ostalog desno: to je <b>najmanja vrednost desno</b>.` });
      down.forEach((x, i) => f.push({ root, look: { ...base, ...paint([down.slice(0, i).map((y) => y.id), "compare"]), [target.id]: "active", [x.id]: x === next ? "found" : "compare" }, note: x === next ? `sledbenik je ${next.val}` : `${x.val}, ima levo dete`, hl: ["node.left.as_ref().map_or(node.val, smallest)"], say: x === next ? `${x.val} nema levo dete, pa ${i ? "" : "odmah "}znamo da je najmanji. U redu ispod stoji tik iza ${key}, i zove se sledbenik.` : `${i ? `Od ${down[i - 1].val} levo` : `Desno od ${key}`} je ${x.val}. Ima levo dete, dakle postoji i manji.` }));
      const twice = copy(root); search(twice, key).target.val = next.val;
      f.push({ root: twice, look: { ...base, [target.id]: "active", [next.id]: "compare" }, note: `${next.val} je privremeno na dva mesta`, hl: ["node.val = next;"], say: `U čvor se upiše ${next.val}, i ${key} više ne postoji. Red ispod je i dalje uređen, ali je ${next.val} u njemu dvaput. Donji primerak je višak.` });
      f.push({ root: twice, look: { ...base, [target.id]: "seen", ...paint([down.map((x) => x.id), "seen"]), [next.id]: "active", ...(next.right ? { [next.right.id]: "compare" } : {}) }, note: `sada se briše ${next.val} iz desnog podstabla`, hl: ["node.right = remove(node.right.take(), next);"], say: `Isti postupak se pozove za desno podstablo i vrednost ${next.val}. ${next.val} nema levo dete, pa je to lak slučaj: na njegovo mesto dolazi ${next.right ? `desno dete, ${next.right.val}` : "prazno mesto"}.` });
      const after = copy(twice), at = search(after, next.val).target, line = leftward(at.right), low = line.at(-1);
      if (line.length === 1) at.right = low.right; else line.at(-2).left = low.right;
      f.push(last(after, { look: { ...paint([ids(after), "idle"]), [target.id]: "found", ...(next.right ? { [next.right.id]: "compare" } : {}) }, edge: next.right ? { [next.right.id]: "found" } : {}, note: `gotovo: ${key} je zamenjen sa ${next.val}`, hl: ["remove(root, key)"], say: `Rezultat je ${code(show(after))}. U memoriji je oslobođen čvor koji je nosio ${next.val}, a onaj koji je nosio ${key} i dalje živi, sa drugom vrednošću.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Funkcija ima jedno obećanje: primi podstablo i vrati ga bez ključa, a i dalje uređeno. Tada je kod svakog čvora posao mali. Ako je ključ manji, levo dete zameni onim što vrati poziv za levo. Ako je veći, isto to desno. Vidi ${concept("rekurzija", "rekurziju")}.</p>
        <p>Pošto poziv <b>vraća</b> novi vrh, nikome ne treba veza ka roditelju, a brisanje korena nije poseban slučaj.</p>`],
      ["Zašto baš sledbenik", `
        <p>Na mesto ključa mora da dođe vrednost veća od svega u levom podstablu i manja od svega što ostane u desnom. Najmanja iz desnog, ${concept("sledbenik-u-stablu", "sledbenik")}, ispunjava oba uslova. Isto važi i za prethodnika, najveću iz levog.</p>
        <p>Sledbenik nema levo dete, jer bi ono bilo još manje. Zato drugo brisanje uvek završi u lakom slučaju, i rekurzija po dva deteta se ne ponavlja.</p>`],
      ["Šta se vidi spolja", `
        <p>Rezultat je ispravan, ali način ima posledicu. Ako neki drugi deo programa drži vezu ka čvoru sa vrednošću 60, posle brisanja 50 taj čvor više nije u stablu, a 60 stoji u drugom. Ko je držao čvor sa 50, sada u njemu čita 60. Kad čvorovi nose velik sadržaj, i samo prepisivanje košta. Tada se prevezuje, kao u trećem rešenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h).</b> Silazak do ključa, pa do sledbenika, pa još jednom do sledbenika radi brisanja. Ukupno najviše dva puta visina. <b>Memorija, O(h)</b> za otvorene pozive. Na lancu od 10.000 čvorova je to u prevodu sa ${code("--release")} oko 0,5 MB stack-a, a bez optimizacija oko 3,6 MB, više nego što nova nit u Rustu ima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.left.take()")} izvadi dete i ostavi ${code("None")}, pa ga poziv dobija kao jedini vlasnik. Vidi ${concept("take", "take")}.</li>
        <li>${code("borrow_mut()")} čvora traje dok poziv ispod radi. To sme, jer je svaki čvor svoj ${code("RefCell")}, a poziv ispod nikad ne dira pretka.</li>
        <li>${code("node.borrow_mut().left = remove(node.borrow_mut().left.take(), key)")} se prevede, ali padne dok radi. Prva pozajmica traje do kraja naredbe, pa druga na istom čvoru javi grešku. Zato je pozajmica ovde jedna, u promenljivoj ${code("node")}.</li>
        <li>${code("drop(node)")} vraća pozajmicu pre nego što se ${code("link")} vrati. Bez toga prevodilac prijavljuje da je vrednost još pozajmljena.</li></ul>`],
    ],
  };

  // ---------- 2. kačenje levog ----------
  const hang = {
    id: "kacenje", tab: "2. Kačenje levog", name: "Kačenje levog podstabla", file: "hang_left", title: "Najmanje posla sada, dublje stablo kasnije", height: H, technique: ["Tree successor"],
    time: "O(h)", space: "O(1)",
    lead: "Desno podstablo se celo popne na mesto obrisanog. Levo se celo okači ispod najmanjeg čvora u desnom. Upišu se samo dve veze, ali stablo sme da postane mnogo dublje.",
    pro: "Dve izmenjene veze i nijedan poseban slučaj za sledbenika", con: "Visina raste: posle mnogo izmena je sve sporije, i to za svaku operaciju",
    why: [["Prednost", "Najkraće spajanje dva podstabla, i vrednosti se ne diraju."], ["Mana", "Levo podstablo siđe za onoliko nivoa koliko je dug put do najmanjeg."]],
    frames({ root, key }) {
      const f = [], { way, target } = descend(f, root, key, { start: ["let mut spot = root.clone();"], less: ["spot = if key < inner.val {"], more: ["spot = if key < inner.val {"] }, ["let Some(node) = spot else { return root };"]);
      if (!target) return f;
      const base = paint([way.map((x) => x.id), "seen"]), after = without(root, key, "hang"), up = way.at(-1), h = [height(root), height(after)];
      const write = up ? [key < up.val ? "parent.left = top;" : "parent.right = top;"] : ["return top; // obrisan"], where = up ? `${key < up.val ? "levo" : "desno"} od ${up.val}` : "na mesto korena";
      f.push({ root, look: { ...base, [target.id]: "active", ...paint([[target.left, target.right].filter(Boolean).map((x) => x.id), "compare"]) }, cut: [target.left, target.right].filter(Boolean).map((x) => x.id), note: `${key} je nađen`, hl: ["break (inner.left.take(), inner.right.take());"], say: `Nađen je ${key}. ${target.left || target.right ? "Njegove veze ka deci se odmah izvade" : "Dece nema"}${up ? `, a zapamćen je i roditelj, ${up.val}` : ". Roditelja nema, jer je to koren"}.` });
      if (!target.right) {
        f.push(last(after, { look: { ...base, ...(target.left ? { [target.left.id]: "found" } : {}) }, edge: target.left ? { [target.left.id]: "found" } : {}, note: "desnog podstabla nema", hl: write, say: `Desno nema ničega, pa ${where} dolazi ${target.left ? `levo podstablo, sa vrhom ${target.left.val}` : "prazno mesto"}. Rezultat je ${code(show(after))}.` }));
        return f;
      }
      const down = leftward(target.right), next = down.at(-1), hung = target.left ? ids(target.left) : [];
      down.forEach((x, i) => f.push({ root, cut: [target.id, target.left?.id, target.right.id], look: { ...base, ...paint([hung, "compare"], [down.slice(0, i).map((y) => y.id), "seen"]), [target.id]: "dim", [x.id]: x === next ? "found" : "active" }, note: x === next ? `najmanji desno je ${x.val}` : `${x.val}: ima levo dete`, hl: [x === next ? "let Some(lower) = lowest.borrow().left.clone() else {" : "lowest = lower;"], say: x === next ? `${x.val} nema levo dete. To je prvo slobodno mesto na levoj ivici desnog podstabla.` : `Traži se najmanji u desnom podstablu, idući samo levo. ${x.val} ima levo dete, pa se ide dalje.` }));
      f.push(last(after, { look: { ...base, ...paint([hung, "compare"]), [target.right.id]: "found", [next.id]: "found" }, edge: { ...(target.left ? { [target.left.id]: "found" } : {}), [target.right.id]: "found" }, note: `visina: ${h[0]} pre, ${h[1]} posle`, hl: ["lowest.borrow_mut().left = left;", ...write],
        say: `${target.left ? `Celo levo podstablo, sa vrhom ${target.left.val}, okačeno je levo od ${next.val}. Sve u njemu je manje od ${key}, dakle i od ${next.val}, pa je red ostao uređen.` : `Levog podstabla nije bilo, pa nema šta da se okači.`} ${target.right.val} je došao ${where}. ${h[1] > h[0] ? `Ali stablo je imalo ${levels(h[0])}, a sada ima ${h[1]}, iako u njemu ima jedan čvor manje.` : `Visina je ovog puta ${h[1] === h[0] ? "ostala ista" : "manja"}, ali to ne važi uvek.`} Rezultat je ${code(show(after))}.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Sve levo od ključa je manje od svega desno. Dva takva podstabla se spajaju na jednom mestu: levo ide ispod najmanjeg u desnom, i to kao njegovo levo dete, koje on sigurno nema.</p>`],
      ["Zašto je tačno", `
        <p>Okačeno podstablo treba da bude manje od svakog čvora pored kog se silazi do njega sa leve strane. Taj put čine samo čvorovi desnog podstabla, a oni su svi veći od ključa. Preci iznad ključa su zadovoljni od ranije, jer su oba podstabla već bila sa iste strane.</p>`],
      ["Šta se plaća", `
        <p>Vrh levog podstabla je bio jedan nivo ispod ključa. Sada je ispod najmanjeg iz desnog, dakle na dnu leve ivice. Celo podstablo siđe za toliko nivoa. Sledeće brisanje blizu vrha to ponovi, i dubina se <b>sabira</b>.</p>
        <p>Izmereno u testu: stablo nastaje dodavanjem 10.000 vrednosti nasumičnim redom, i visoko je od 30 do 34 nivoa. Posle brisanja nasumične polovine kačenje daje visinu od 125 do 230, a druga dva rešenja od 28 do 30. Kad se u stablu od 1.000 vrednosti 10.000 puta jedna zameni drugom, visina sa 24 poraste na 385, a kod druga dva je 22.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h). Memorija, O(1).</b> Složenost jednog brisanja je ista kao kod ostalih, ali h više nije isti broj. Spora postaje i svaka naredna pretraga, i svako dodavanje.</p>`],
      ["Kada je ipak dobro", `
        <p>Kad se briše jednom ili nekoliko puta, pa se stablo više ne menja. Tada je i brzo, jer upisuje najmanje veza. To se najbolje vidi kad se uvek briše koren: traženja nema, pa ostaje samo spajanje. Brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(lower) = lowest.borrow().left.clone()")} se ne prevodi. Pozajmica iz uslova traje kroz celo telo petlje, a tu se ${code("lowest")} menja. ${code("let ... else")} je vrati odmah posle čitanja. Vidi ${concept("let-else", "let else")}.</li>
        <li>${code("clone()")} pravi drugu vezu ka istom čvoru, ne kopiju podstabla. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("drop(inner)")} pre ${code("parent = Some(node)")} vraća pozajmicu, jer pozajmljen čvor ne može da se premesti.</li></ul>`],
    ],
  };

  // ---------- 3. prevezivanje ----------
  const relink = {
    id: "prevezivanje", tab: "3. Prevezivanje", name: "Prevezivanje sledbenika", file: "relink", best: true, title: "Sledbenik dolazi lično, a vrednosti se ne diraju", height: H, technique: ["Tree successor", "In-place modification"],
    time: "O(h)", space: "O(1)",
    lead: "Petlja silazi do ključa i pamti roditelja. Ako ključ ima dva deteta, sledbenik se izvadi sa svog mesta i dobije decu obrisanog. Nijedna vrednost se ne prepisuje, i nema rekurzije.",
    pro: "O(1) memorije, visina ne raste, a svaki preostali čvor zadrži svoju vrednost", con: "Najviše veza koje treba upisati pravim redom; dva posebna slučaja: koren, i sledbenik koji je odmah desno dete",
    why: [["Zašto ovo", "Isti oblik kao kod prepisa, bez otvorenih poziva i bez diranja vrednosti."], ["Kada ne", "Kad je kratak kod važniji od svega, a stablo sigurno plitko: tada prepis."]],
    frames({ root, key }) {
      const f = [], { way, target } = descend(f, root, key, { start: ["let mut spot = root.clone();"], less: ["spot = if key < inner.val {"], more: ["spot = if key < inner.val {"] }, ["let Some(node) = spot else { return root };"]);
      if (!target) return f;
      const base = paint([way.map((x) => x.id), "seen"]), after = without(root, key, "relink"), up = way.at(-1), kids = [target.left, target.right].filter(Boolean);
      const write = up ? [key < up.val ? "parent.left = top;" : "parent.right = top;"] : ["return top; // obrisan"], where = up ? `${key < up.val ? "levo" : "desno"} od ${up.val}` : "na mesto korena";
      const all = { ...base, ...(up ? { [up.id]: "compare" } : {}) };
      f.push({ root, look: { ...all, [target.id]: "active" }, cut: kids.map((x) => x.id), note: up ? `${key} je nađen, roditelj je ${up.val}` : `${key} je koren, roditelja nema`, hl: ["break (inner.left.take(), inner.right.take());"], say: `Nađen je ${key}. ${up ? `Zapamćen je i njegov roditelj, ${up.val}, jer tamo treba upisati novu vezu.` : "To je koren, pa će funkcija morati da vrati neki drugi čvor."}${kids.length ? ` ${kids.length === 1 ? "Veza ka detetu se izvadi" : "Veze ka deci se izvade"} iz čvora.` : ""}` });
      if (kids.length < 2) {
        const kid = kids[0];
        f.push(last(after, { look: { ...all, ...(kid ? { [kid.id]: "found" } : {}) }, edge: kid ? { [kid.id]: "found" } : {}, note: kid ? `${kid.val} se popeo` : "mesto je prazno", hl: ["(left, right) => left.or(right),", ...write], say: `${kid ? `Dete je samo jedno, ${kid.val}, pa ono dolazi ${where}, sa svime ispod sebe.` : `Dece nema, pa ${where} dolazi prazno mesto.`} Rezultat je ${code(show(after))}.` }));
        return f;
      }
      const down = leftward(target.right), next = down.at(-1), above = down.at(-2), cut = [target.id, target.left.id, target.right.id];
      down.forEach((x, i) => { if (x === next) return; f.push({ root, cut, look: { ...all, [target.id]: "dim", ...paint([down.slice(0, i).map((y) => y.id), "seen"]), [x.id]: "active" }, note: `${x.val} ima levo dete, ide se dalje`, hl: i ? ["next = lower;"] : ["let mut above = Rc::clone(&right);"], say: i ? `Ni ${x.val} nije najmanji, jer i on ima levo dete. Pamti se kao čvor iznad.` : `Najmanji u desnom podstablu se traži od ${x.val}, idući levo. Uz njega se pamti i čvor iznad, jer će se ta veza menjati.` }); });
      if (above) f.push({ root, cut: [...cut, next.id, next.right?.id], look: { ...all, [target.id]: "dim", [above.id]: "active", ...(next.right ? { [next.right.id]: "compare" } : {}), [next.id]: "found" }, note: `sledbenik je ${next.val}, iznad njega je ${above.val}`, hl: ["above.borrow_mut().left = next.borrow_mut().right.take();"], say: `${next.val} nema levo dete, pa je najmanji. Vadi se sa svog mesta. ${next.right ? `Iza njega ostaje desno dete, ${next.right.val}: ono će preći levo od ${above.val}. Kad bi se ova veza zaboravila, ${ids(next.right).length > 1 ? "celo to podstablo bi nestalo" : `${next.right.val} bi nestao iz stabla`}.` : `Desno dete nema, pa levo od ${above.val} ostaje prazno.`}` });
      else f.push({ root, cut, look: { ...all, [target.id]: "dim", [next.id]: "found" }, note: `sledbenik je odmah desno dete, ${next.val}`, hl: ["let Some(mut next) = right.borrow().left.clone() else {"], say: `Desno dete, ${next.val}, nema levo, pa je ono samo sledbenik. Nije potrebno vaditi ga: njegovo desno podstablo ostaje gde jeste.` });
      f.push(last(after, { look: { ...all, [next.id]: "found", ...(above && next.right ? { [next.right.id]: "compare" } : {}) }, edge: { [next.id]: "found", [target.left.id]: "found", ...(above ? { [target.right.id]: "found" } : {}), ...(above && next.right ? { [next.right.id]: "compare" } : {}) }, note: `visina: ${height(root)} pre, ${height(after)} posle`, hl: above ? ["next.borrow_mut().left = Some(left);", "next.borrow_mut().right = Some(right);", ...write] : ["right.borrow_mut().left = Some(left);", ...write],
        say: `${next.val} dobija ${above ? `decu obrisanog, ${target.left.val} i ${target.right.val}` : `levo podstablo obrisanog, sa vrhom ${target.left.val}`}, i dolazi ${where}. Rezultat je ${code(show(after))}. Nijedan čvor nije sišao dublje nego što je bio, pa visina ne može da poraste.` }));
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Oblik na kraju je isti kao kod prepisa vrednosti. Razlika je šta se pomera: tamo broj, a ovde ceo čvor. Zato svako ko drži vezu ka nekom preostalom čvoru i dalje gleda istu vrednost, a iz stabla je izašao baš čvor sa ključem.</p>`],
      ["Redosled upisa", `
        <ol><li>Iz obrisanog se izvade levo i desno dete.</li>
        <li>Nađe se sledbenik ${code("next")}, uz čvor iznad njega, ${code("above")}.</li>
        <li>Desno dete od ${code("next")} prelazi levo od ${code("above")}.</li>
        <li>${code("next")} dobija oba izvađena deteta.</li>
        <li>Roditelj obrisanog dobija ${code("next")}, ili se on vraća kao nov koren.</li></ol>
        <p>Treći korak mora pre četvrtog, jer četvrti prepisuje ${code("next.right")}.</p>`],
      ["Zašto je tačno", `
        <p>Sledbenik je veći od svega levo i manji od svega ostalog desno, pa sme da stoji između njih. Njegovo desno dete je bilo u levom podstablu čvora ${code("above")}, dakle manje je od njega, i tu i ostaje. Preci obrisanog čvora na istoj strani vide iste vrednosti, bez jedne.</p>`],
      ["Zašto visina ne raste", `
        <p>Sledbenik se penje, njegovo desno podstablo se penje za jedan nivo, a svi ostali ostaju na svojoj dubini. Niko ne silazi. U testu je posle brisanja polovine od 10.000 vrednosti visina pala sa 30 do 34 na 28 do 30.</p>
        <p>To ne znači da je stablo uravnoteženo. Uz dodavanja se oblik ipak polako kvari, jer se uvek uzima sledbenik, nikad prethodnik. Garanciju daje tek ${concept("uravnotezeno-stablo", "uravnoteženo stablo")}, koje posle brisanja radi i rotacije; vidi <a href="../../data_structures/red_black_tree/index.html">Red-black tree</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h).</b> Jedan silazak do ključa i nastavak do sledbenika čine jedan put od korena naniže. <b>Memorija, O(1)</b>: nekoliko veza, bez obzira na dubinu. Lanac od 10.000 čvorova zato ne traži veći stack.</p>`],
      ["Zamke i RefCell", `
        <ul><li><b>Sledbenik je desno dete.</b> Tada bi ${code("next.right = right")} čvor vezalo za njega samog. Krug u ${code("Rc")} vezama se nikad ne oslobodi, a obilazak se ne završi. Zato je to prvi slučaj u ${code("join")}.</li>
        <li><b>Dve pozajmice u jednoj naredbi.</b> U ${code("above.borrow_mut().left = next.borrow_mut().right.take()")} su to dva različita čvora. Da su isti, program bi pao dok radi.</li>
        <li><b>${code("let ... else")}</b> vraća pozajmicu pre nego što uđe u ${code("else")}. Zato tamo sme ponovo ${code("right.borrow_mut()")}.</li>
        <li>Deca obrisanog se vade sa ${code("take()")}, a ne sa ${code("clone()")}. Zato obrisani čvor na kraju ne drži ničije podstablo, i oslobodi se sam. Pri silasku je obrnuto: tamo se veza kopira, jer mora da ostane i na svom mestu.</li></ul>`],
    ],
  };

  LC.start({
    number: 450, title: "Delete Node in a BST", difficulty: "Srednje", url: "https://leetcode.com/problems/delete-node-in-a-bst/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "stablo",
      summary: "Izbaci jednu vrednost iz stabla pretrage tako da ono ostane stablo pretrage.",
      topics: ["Binary search tree", "Recursion"],
      techniques: ["Binary search", "In-place modification", "Recursion", "Tree successor"],
      structures: ["Binary search tree"],
      rust: ["? operator", "as_mut and as_ref", "borrow and borrow_mut", "clone", "let else", "match", "Rc and RefCell", "take"],
    },
    input: {
      fields: [{ id: "t", label: "stablo pretrage, po nivoima", size: 46 }, { id: "key", label: "key", size: 6 }],
      presets: [
        { label: "Koren sa dva deteta", values: { t: "50, 30, 70, 20, 40, 60, 90, 10, null, null, null, null, 65", key: "50" } },
        { label: "LeetCode 1", values: { t: "5, 3, 6, 2, 4, null, 7", key: "3" } },
        { label: "LeetCode 2: ključa nema", values: { t: "5, 3, 6, 2, 4, null, 7", key: "0" } },
        { label: "LeetCode 3: prazno stablo", values: { t: "", key: "0" } },
        { label: "Sledbenik duboko", values: { t: "20, 10, 80, 5, 15, 60, 90, null, null, null, null, 40, 70", key: "20" } },
        { label: "List", values: { t: "50, 30, 70, 20, 40", key: "20" } },
        { label: "Jedno dete", values: { t: "50, 30, 70, 20, null, null, 90, 10", key: "30" } },
        { label: "Jedini čvor", values: { t: "7", key: "7" } },
        { label: "Lanac udesno", values: { t: "-5, null, 0, null, 5, null, 9", key: "-5" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = order(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => Math.abs(x.val) > 9999)) throw new Error("stablo: za prikaz su vrednosti od -9999 do 9999.");
        const bad = all.findIndex((x, i) => i && all[i - 1].val >= x.val);
        if (bad > 0) throw new Error(`stablo: nije stablo pretrage, jer je ${all[bad - 1].val} levo od ${all[bad].val}.`);
        if (!/^\s*-?\d+\s*$/.test(v.key) || Math.abs(Number(v.key)) > 9999) throw new Error("key: treba ceo broj od -9999 do 9999.");
        for (const x of all) x.val = x.val || 0; // -0 iz unosa je obična nula
        return { root, key: Number(v.key) || 0 };
      },
      random(rnd) {
        const n = Math.floor(rnd() * (MAX_NODES + 1)), wide = rnd() < 0.5 ? 30 : 19999, set = new Set();
        while (set.size < n) set.add(Math.floor(rnd() * wide) - (wide >> 1));
        const v = [...set].sort((a, b) => a - b);
        const grow = (from, m, room) => {
          if (!m) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, m - 1 - half), hi = Math.min(m - 1, half), at = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: v[from + at], left: grow(from, at, room - 1), right: grow(from + at + 1, m - 1 - at, room - 1) };
        };
        const root = tree.parse(tree.format(grow(0, n, MAX_LEVELS)));
        return { root, key: n && rnd() < 0.85 ? v[Math.floor(rnd() * n)] : Math.floor(rnd() * 40) - 20 };
      },
      /** Oblika ima više: obilazak mora da da početne vrednosti bez ključa, strogo rastuće. */
      valid({ root, key }, a) {
        const got = order(tree.parse(a)).map((x) => x.val), want = order(root).map((x) => x.val).filter((v) => v !== key);
        return got.length === want.length && got.every((v, i) => v === want[i] && (!i || got[i - 1] < v));
      },
    },
    scenes: [task, copyValue, hang, relink],
    compare: {
      nLabel: "broj čvorova na početku",
      layouts: [["few", "malo brisanja"], ["half", "briše se polovina"], ["root", "uvek koren"], ["used", "posle n zamena"], ["chain", "lanac udesno"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme je za jedno brisanje, sa traženjem ključa i oslobađanjem izbačenog čvora. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. Stablo nastaje dodavanjem vrednosti nasumičnim redom, osim lanca. „Posle n zamena“ znači da je isto rešenje pre merenja n puta obrisalo nasumičnu vrednost, a svaki put je dodata nova.",
      verdictTitle: "Izabrano: prevezivanje sledbenika",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { copy_value: "prepis", hang_left: "kačenje" }, kinds = { few: "malo brisanja", half: "polovina", root: "uvek koren", used: "posle n zamena", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.relink * 0.9).map((k) => `${kinds[l]}, n = ${num(o.n)}, ${names[k]}: ${t(o[k])} prema ${t(o.relink)}`)));
        const u = at("used", 10000), c = at("chain", 10000), w = at("few", 10000);
        return `<p>Sva tri rešenja rade u O(h). Odlučuje šta se dešava sa samim h, i koliko se memorije troši.</p>
        <ul><li><b>Kačenje levog otpada zbog visine.</b> Posle 10.000 zamena u stablu od 10.000 čvorova jedno brisanje traje ${t(u.hang_left)}, prema ${t(u.relink)} za prevezivanje: ${x(u.hang_left, u.relink)} puta više. Na svežem stablu iste veličine, kad se briše samo desetina, odnos je ${t(w.hang_left)} prema ${t(w.relink)}.</li>
        <li><b>Prepis vrednosti</b> daje isti oblik, ali troši O(h) memorije na otvorene pozive. Na lancu od 10.000 čvorova traje ${t(c.copy_value)}, prema ${t(c.relink)}. Uz to menja sadržaj čvora koji ostaje.</li>
        <li><b>Prevezivanje</b> ima O(1) memorije, i visina mu ne raste.</li>
        <li><b>Gde izabrano gubi bar 10 % u brzini:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom rasporedu i veličini"}.</li>
        <li><b>Gde gubi inače:</b> kod je najduži od tri, i ima najviše mesta na kojima redosled upisa može da se pogreši.</li></ul>`;
      },
      article: [
        ["Šta se dešava sa visinom", `
          <table><thead><tr><th>ogled</th><th>pre</th><th>prepis i prevezivanje</th><th>kačenje levog</th></tr></thead><tbody>
          <tr><td>10.000 vrednosti, obrisana nasumična polovina</td><td>30–34</td><td>28–30</td><td>125–230</td></tr>
          <tr><td>10.000 vrednosti, 5.000 puta obrisan koren</td><td>30–34</td><td>27–31</td><td>47–59</td></tr>
          <tr><td>1.000 vrednosti, 10.000 zamena</td><td>24</td><td>22</td><td>385</td></tr></tbody></table>
          <p>Prva dva reda su raspon iz pet nasumičnih stabala, a treći je jedno stablo. Zamena je jedno brisanje i jedno dodavanje. Ovo proveravaju testovi zadatka.</p>`],
        ["Šta svako rešenje menja", `
          <table><thead><tr><th>rešenje</th><th>vrednosti</th><th>koji čvor nestaje</th><th>visina</th></tr></thead><tbody>
          <tr><td>prepis vrednosti</td><td>jedna se prepiše</td><td>sledbenik</td><td>ne raste</td></tr>
          <tr><td>kačenje levog</td><td>ne diraju se</td><td>onaj sa ključem</td><td>raste</td></tr>
          <tr><td>prevezivanje</td><td>ne diraju se</td><td>onaj sa ključem</td><td>ne raste</td></tr></tbody></table>`],
        ["U stvarnom programu", `
          <p>Za uređen skup sa brisanjem prvi izbor je ${concept("btreemap", "BTreeMap")} ili ${concept("btreeset", "BTreeSet")}. Posle svakog brisanja sami održavaju ravnotežu, pa ni jedan redosled izmena ne može da ih pretvori u lanac. Sopstveno stablo ima smisla kad čvor mora da pamti nešto što oni ne nude, na primer broj čvorova ispod sebe, kao u zadatku ${problem("0230", "kth_smallest_element_in_a_bst", "", "230")}.</p>
          <p>Kad se piše sopstveno, prevezivanje je važno: na čvorove obično pokazuje još neko, na primer lista po vremenu ili tabela po imenu.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prethodnik umesto sledbenika.</b> Najveći iz levog podstabla, sve ostalo u ogledalu. Naizmenično uzimanje jednog i drugog usporava krivljenje stabla posle mnogo izmena.</li>
          <li><b>Rekurzija koja prevezuje.</b> Prvo rešenje, samo što vraća izvađenog sledbenika umesto da prepiše vrednost. Oblik je isti, a poziva je i dalje O(h).</li>
          <li><b>Oznaka „obrisan“.</b> Čvor ostaje, a pretraga ga preskače. Brisanje je tada samo traženje, ali stablo ne postaje manje, i povremeno mora da se napravi iznova. Vidi ${concept("lenjo-brisanje", "Lazy deletion")}.</li>
          <li><b>Obilazak u niz, pa novo stablo.</b> Daje savršeno uravnotežen oblik, ali je O(n) za jedno brisanje.</li></ul>`],
      ],
    },
  });
})();
