// Binary Search Tree Iterator: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- stablo i račun ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 36, dy: 54, dx: 48 };
  const levels = (n) => (n ? 1 + Math.max(levels(n.left), levels(n.right)) : 0);
  const index = (root) => { const by = {}, val = {}; for (const n of tree.inorder(root)) { by[n.id] = n; val[n.id] = n.val; } return { by, val, order: tree.inorder(root).map((n) => n.id) }; };
  /** Čvorovi od datog mesta stalno levo. */
  const spine = (n) => { const out = []; for (; n; n = n.left) out.push(n.id); return out; };
  /** Koji čvorovi čekaju posle prvih `i` vraćenih: oni od kojih se otišlo levo. */
  const waiting = (root, i) => {
    const { by } = index(root), stack = spine(root);
    for (; i > 0; i--) stack.push(...spine(by[stack.pop()].right));
    return stack;
  };

  // ---------- zajedničko crtanje ----------
  const STRIP = 50;
  /** Red polja na stalnim mestima: `slots` je broj mesta, pa se polja ne pomeraju kad red raste. */
  function strip(key, y, label, items, slots) {
    const left = (W - slots * STRIP + 4) / 2;
    return [mark.text("l" + key, W / 2, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...(items.length ? items.map((o, i) => mark.cell(key + i, left + i * STRIP, y, 46, 34, o.text, { size: String(o.text).length > 3 ? 12 : 16, state: o.state, sub: o.sub })) : [mark.text("e" + key, W / 2, y + 23, "prazno", { anchor: "middle", size: 14 })])];
  }
  /**
   * Cela slika: poziv, stablo, šta iterator pamti i šta je vraćeno.
   * f.work je posao po pozivu: prvi broj je za new, a dalje po jedan za svaki next.
   */
  function board(f, { root }, { memory, slots, work }) {
    const { val, order } = index(root);
    const look = (n) => ({ state: f.done ? (f.out.includes(n.id) ? "found" : "idle") : n.id === f.at ? "active" : f.wait?.includes(n.id) ? "compare" : f.out.includes(n.id) ? "seen" : "idle" });
    const given = [{ text: "new", sub: f.work[0], state: !f.out.length && !f.done ? "active" : "idle" },
      ...f.out.map((id, i) => ({ text: val[id], sub: f.work[i + 1], state: f.done ? "found" : f.fresh && i === f.out.length - 1 ? "active" : "seen" })),
      ...(f.drop != null ? [{ text: "drop", sub: f.drop, state: "active" }] : [])];
    return [...(f.call ? [mark.text("call", 16, 26, f.call, { size: 14, cls: "strong" }), mark.text("ret", 16, 48, f.ret != null ? `→ ${f.ret}` : "…", { size: 14 })] : []),
      ...tree.marks(root, { ...PLACE, size: SIZE, look }),
      ...strip("m", 306, f.memory ?? memory, f.mem, slots(root, order.length)),
      ...strip("o", 386, `vraćeno; ispod je posao tog poziva: ${work}`, given, order.length + 2)];
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Obilazak koji ume da stane", height: 450,
    lead: "Iterator nad stablom pretrage vraća vrednosti od najmanje ka najvećoj, ali po jednu: svaki poziv <code>next()</code> daje sledeću, a <code>has_next()</code> kaže da li je ima. Pitanje je šta mora da zapamti između dva poziva.",
    frames({ root, k }) {
      const { by, val, order } = index(root), n = order.length, f = [];
      const rest = (i) => order.slice(i);
      f.push({ i: 0, say: `Stablo pretrage je već uređeno: levo od čvora je sve manje, a desno sve veće. Na slici je svaki čvor u svojoj koloni, pa ${code("next()")} treba da ih vraća sleva nadesno: ${order.map((id) => val[id]).join(", ")}.` });
      f.push({ i: 1, lost: true, say: `Prvi poziv vrati ${val[order[0]]}, i <b>funkcija je gotova</b>. Običan obilazak bi sada nastavio dalje, jer bi na stack-u programa pisalo dokle je stigao. Ovde je taj stek nestao zajedno sa pozivom, pa iterator sam mora da zapamti gde je.` });
      let most = waiting(root, 0).length;
      for (let i = 1; i <= k; i++) {
        const wait = waiting(root, i), left = n - i, at = by[order[i - 1]];
        most = Math.max(most, wait.length);
        const hang = wait.map((id) => by[id]).filter((x) => x.right);
        const why = !left ? "Više nema šta da se vrati, pa nema ni šta da se pamti."
          : i === 1 ? `Preostalo je ${nodes(left)}, ali nije potrebno pamtiti ih sve. ${wait.length === 1 ? `Dovoljan je ${val[wait[0]]}, jer je on sledeći. ${hang.length ? "Sve ostalo visi desno od njega, pa ne može da se izgubi." : ""}` : `Dovoljni su ${join(wait.map((id) => val[id]))}: od njih se otišlo levo, a nisu vraćeni. ${hang.length ? "Sve ostalo visi desno od nekog od njih, pa ne može da se izgubi." : "Desno od njih ničega ni nema."}`}`
          : at.right ? `${val[at.id]} je imao desno podstablo, i ono je sada na redu. Njegov najmanji je ${val[spine(at.right).at(-1)]}, a ${spine(at.right).length === 1 ? "na putu do njega nema nikog drugog" : `na putu do njega ${spine(at.right).length === 2 ? "ostaje" : "ostaju"} ${join(spine(at.right).slice(0, -1).map((id) => val[id]))}`}.`
            : `Desno od ${val[at.id]} nema ničega, pa je sledeći ${val[wait.at(-1)]}, najmanji od onih koji već čekaju. Ništa novo ne mora da se traži.`;
        f.push({ i, say: `Vraćeno: ${i}. ${why}` });
      }
      f.push({ i: k, done: true, answer: order.slice(0, k).map((id) => val[id]), say: `Nikad ih nije čekalo više od <b>${most}</b>, a stablo ima ${nodes(n)} i ${levels(root)} ${plural(levels(root), "nivo", "nivoa", "nivoa")}. Oni koji čekaju uvek leže na jednom putu od korena naniže, pa ih ne može biti više nego nivoa. To je granica koju zadatak traži: memorija O(h), a ne O(n).` });
      return f;
    },
    draw(f, { root }) {
      const { val, order } = index(root), wait = f.lost ? [] : waiting(root, f.i), left = order.slice(f.i), out = order.slice(0, f.i);
      const look = (n) => ({ state: f.done && out.includes(n.id) ? "found" : n.id === out.at(-1) && !f.done ? "active" : wait.includes(n.id) && f.i ? "compare" : out.includes(n.id) ? "seen" : "idle" });
      return [...tree.marks(root, { ...PLACE, size: SIZE, look }),
        ...strip("m", 306, "šta još treba vratiti", left.map((id) => ({ text: val[id], state: f.i && wait.includes(id) ? "compare" : "idle" })), order.length),
        ...strip("o", 386, f.lost ? "šta iterator pamti: ?" : "šta je dovoljno zapamtiti", (f.i && !f.lost ? wait : []).map((id) => ({ text: val[id], state: "compare" })), Math.max(1, levels(root)))];
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("BSTIterator")} sa tri funkcije: ${code("new(root)")} dobije ${concept("binarno-stablo-pretrage", "stablo pretrage")}, ${code("next()")} vrati sledeću vrednost po veličini, a ${code("has_next()")} kaže da li sledeća postoji.</p>
        <pre>BSTIterator([7, 3, 15, null, null, 9, 20])
next() -> 3    next() -> 7    has_next() -> true
next() -> 9    next() -> 15   next() -> 20    has_next() -> false</pre>
        <p>Redosled je poznat iz zadatka ${problem("0094", "inorder_traversal", "Binary Tree Inorder Traversal")}: levo podstablo, čvor, desno podstablo. Novo je to što obilazak mora da stane posle svake vrednosti i da kasnije nastavi sa istog mesta.</p>`],
      ["Zašto rekurzija ovde ne pomaže", `
        <p>${concept("rekurzija", "Rekurzija")} pamti put nazad na stack-u programa. Taj stek živi dok traje poziv, a ${code("next()")} mora da se završi da bi vratio vrednost. Zato se stanje obilaska premešta u samu strukturu: u polja koja ostaju i kad nijedna njena funkcija ne radi.</p>
        <p>Sva četiri rešenja odgovaraju na isto pitanje, šta piše u tim poljima: sve vrednosti, čvorovi koji čekaju, jedan čvor, ili samo poslednji vraćen broj.</p>`],
      ["Ključno zapažanje", `
        <p>Čvor koji još nije vraćen je ili onaj od kog se otišlo levo, ili visi desno od takvog. Prvi moraju da se pamte, jer veze u stablu vode samo naniže i do njih se odozdo ne može. Drugi ne moraju: do njih vodi desna veza zapamćenog čvora.</p>
        <p>Zapamćeni leže na jednom putu od korena naniže, pa ih je najviše koliko i nivoa. Uravnoteženo stablo od 100.000 čvorova ima 17 nivoa.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 10⁵, a poziva najviše 10⁵.</li>
        <li>Vrednosti su od 0 do 10⁶.</li>
        <li>${code("next()")} se zove samo kad sledeća vrednost postoji.</li></ul>
        <p>Dodatno pitanje uz zadatak: mogu li ${code("next()")} i ${code("has_next()")} u proseku da budu O(1), uz memoriju O(h)?</p>`],
      ["Zamke", `
        <ul><li><b>„U proseku“ nije „svaki put“.</b> Jedan ${code("next()")} sme da siđe kroz ceo levi lanac. Početni primer to pokazuje posle desetke.</li>
        <li><b>Lanac.</b> Ništa ne garantuje da je stablo uravnoteženo. Sa 10⁵ nivoa rekurzija može da prepuni stack.</li>
        <li><b>${code("has_next()")} ne sme da troši.</b> Dva uzastopna poziva moraju da daju isti odgovor, i ne smeju da preskoče vrednost.</li>
        <li><b>Odustajanje na pola.</b> Niko ne obećava da će se uzeti sve vrednosti. Posao urađen unapred je tada bačen, a stablo mora da ostane ispravno.</li></ul>`],
    ],
  };

  // ---------- 1. sve unapred ----------
  const allFirst = {
    id: "unapred", tab: "1. Sve unapred", name: "Sve unapred", file: "all_first", title: "Prepiši stablo u niz, pa čitaj niz", height: 450,
    time: "O(n)", space: "O(n)",
    lead: "Konstruktor obiđe celo stablo i složi vrednosti u niz. Posle toga je <code>next()</code> samo čitanje sledećeg mesta.",
    pro: "Svaki <code>next()</code> je zaista O(1), a kod ne može biti prostiji", con: "Sav posao i sva memorija se plate pre prve vrednosti; rekurzija zavisi od dubine stabla",
    why: [["Prednost", "Kad se ionako uzimaju sve vrednosti, na većim nasumičnim stablima je ovo najbrže."], ["Mana", "Za prvih pet vrednosti se obiđe svih n čvorova."]],
    frames({ root, k }) {
      const { val, order } = index(root), n = order.length, f = [], out = [];
      let filled = 0;
      const state = (i) => (i < out.length ? "seen" : "idle");
      const snap = (o) => f.push({ out: [...out], work: [filled, ...out.map(() => 0)], mem: order.slice(0, filled).map((id, i) => ({ text: val[id], state: o.read === i || o.wrote === i ? "active" : state(i) })), ...o });
      snap({ call: "new(root)", hl: ["let mut values = Vec::new();"], say: `Iterator se tek pravi. Niko još nije tražio nijednu vrednost, ali će konstruktor ipak obići celo stablo.` });
      order.forEach((id, i) => { filled++; snap({ call: "new(root)", at: id, wrote: i, hl: ["out.push(node.val);"], say: `${i === 0 ? `Prvi u niz ide najlevlji čvor, ${val[id]}.` : `U niz ide i ${val[id]}.`} ${i === 0 ? "Za ovaj obilazak se koristi obična rekurzija: sme, jer se unutar konstruktora odvija od početka do kraja, bez prekida." : i === n - 1 ? `Tek sada je konstruktor gotov: ${nodes(n)}, a vraćeno još ništa.` : `Popunjeno je ${i + 1} od ${n}.`}` }); });
      for (let i = 0; i < k; i++) {
        out.push(order[i]);
        snap({ call: "next()", ret: val[order[i]], at: order[i], fresh: true, read: i, hl: ["let value = self.values[self.next];", "self.next += 1;"], say: i === 0 ? `${code("next()")} pročita mesto ${i} i pomeri brojač. Stablo više nikome ne treba, pa je posao ovog poziva 0 čvorova.` : `Mesto ${i}: ${val[order[i]]}. Opet samo čitanje.` });
      }
      const more = k < n;
      snap({ call: "has_next()", ret: String(more), hl: ["self.next < self.values.len()"], say: `${code("has_next()")} uporedi brojač sa dužinom niza: ${k} ${more ? "je manje od" : "nije manje od"} ${n}.` });
      snap({ done: true, answer: out.map((id) => val[id]), hl: ["visit(&root, &mut values);"], say: more ? `Vraćeno je ${k}, a obiđeno i zapamćeno svih ${n}. Posao za ${more ? n - k : 0} ${plural(n - k, "vrednost", "vrednosti", "vrednosti")} je bačen.` : `Sve je vraćeno. Ukupan posao je ${nodes(n)}, ali je ceo pao na ${code("new")}, i niz je sve vreme držao ${n} ${plural(n, "broj", "broja", "brojeva")}.` });
      return f;
    },
    draw: (f, input) => board(f, input, { memory: "iterator pamti: ceo niz values", slots: (_, n) => n, work: "koliko čvorova je obišao" }),
    article: [
      ["Ideja", `
        <p>Ako je teško zapamtiti gde je obilazak stao, neka ne staje. Konstruktor ga uradi do kraja i rezultat spremi u niz, a iterator nad nizom je jedan broj: mesto sledećeg elementa.</p>`],
      ["Zašto je tačno", `
        <p>${concept("obilazak-stabla", "Obilazak")} levo, čvor, desno u stablu pretrage daje rastući niz. Stablo se za vreme rada iteratora ne menja, pa niz i dalje odgovara stablu.</p>
        <p>Ta pretpostavka je i granica rešenja: niz je snimak. Ko bi između dva poziva dodao čvor, ovaj iterator ga ne bi video.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> za konstruktor, a O(1) za svaki ${code("next()")}, i to zaista za svaki, a ne u proseku.</p>
        <p><b>Memorija, O(n).</b> Za 100.000 čvorova to je 400.000 bajtova za same brojeve. Zadatak u dodatnom pitanju traži O(h), pa ovo rešenje na njega ne odgovara.</p>`],
      ["Zamka: dubina", `
        <p>Rekurzija otvori onoliko poziva koliko stablo ima nivoa. Lanac od 100.000 čvorova, koji zadatak dozvoljava, prepuni stack niti od 2 MB (toliko Rust daje novoj niti), a na 8 MB prođe. Provereno je na ovom računaru, u verziji ${code("--release")}. Prepunjen stack ne može da se uhvati kao greška: ceo program stane.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad se vrednosti svakako uzimaju sve, stablo nije preduboko, a ${code("next()")} mora uvek da traje jednako. Na nasumičnim stablima od 1.000 i više čvorova je za ceo obilazak bilo najbrže u merenju, iako ne mnogo: rekurzija samo čita reference i ne dira brojače vlasnika.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija ${code("visit")} je unutar ${code("new")}, pa se strukturi spolja vide samo tri tražene funkcije.</li>
        <li>Parametar je ${code("&Option<...>")}: mesto koje može da bude i prazno, pa poziv za dete ne mora prvo da proveri da li dete postoji.</li>
        <li>${code("root")} se na kraju konstruktora oslobađa. Iterator ne drži stablo, i to je razlika u odnosu na ostala tri.</li></ul>`],
    ],
  };

  // ---------- 2. stek sa levim putem ----------
  const leftPath = {
    id: "stek", tab: "2. Levi put na steku", name: "Levi put na steku", file: "left_path", title: "Pamte se samo oni koji čekaju", height: 450, best: true, technique: ["Tree traversal"],
    time: "O(n)", space: "O(h)",
    lead: "Na steku su čvorovi od kojih se otišlo levo. Vrh je uvek sledeći na redu, a kad se skine, na stek ide levi put njegovog desnog podstabla.",
    pro: "Prva vrednost stiže posle jednog silaska; memorija prati visinu, a ne broj čvorova", con: "Pojedinačan <code>next()</code> može da siđe kroz ceo lanac",
    why: [["Zašto ovo", "Jedino ima i ukupno vreme O(n), i memoriju O(h), i ne dira stablo."], ["Kada ne", "Kad se uvek uzima sve, a memorije ima: tada je niz nešto brži."]],
    frames({ root, k }) {
      const { by, val, order } = index(root), n = order.length, f = [], out = [], stack = [], work = [0];
      const snap = (o) => f.push({ out: [...out], work: [...work], wait: [...stack], mem: stack.map((id, i) => ({ text: val[id], state: i === stack.length - 1 ? "active" : "compare" })), ...o });
      let calls = 0, plain = 0, told = false;
      const push = (from, call, ret, first) => {
        const ids = spine(from);
        ids.forEach((id, j) => {
          stack.push(id); work[work.length - 1]++;
          const down = by[id].left;
          const say = first
            ? (j === 0 && !down ? `Traži se najmanji. Koren ${val[id]} nema nikoga levo, dakle to je on. Ide na stek, i konstruktor tu staje: ${n > 1 ? `${nodes(n - 1)} nije ni dotakao.` : "drugih čvorova i nema."}` : j === 0 ? `Traži se najmanji, a to je stalno levo. Koren ${val[id]} nije na redu dok se levo od njega sve ne vrati, pa ostaje na steku da čeka.` : down ? `I ${val[id]} čeka, iz istog razloga. Dalje levo, na ${val[down.id]}.` : `Levo od ${val[id]} nema nikoga, dakle on je najmanji. Konstruktor ovde staje: ${work[0] < n ? `${nodes(n - work[0])} nije ni dotakao.` : "ovo stablo drugih čvorova nema."}`)
            : `${j === 0 ? `Desno je podstablo sa korenom ${val[id]}. Njegov najmanji je sledeći, pa se opet ide levo, i ${val[id]} ide na stek.` : `Na stek ide i ${val[id]}.`} ${down ? `Levo od njega je ${val[down.id]}, dakle još nije kraj.` : `Levo od njega nema nikoga, pa je on sledeći.${work.at(-1) > 2 && !told ? ` Ovaj poziv je na stek stavio ${nodes(work.at(-1))}, više nego ijedan ${code("next()")} pre njega.` : ""}`}`;
          if (!first && !down && work.at(-1) > 2) told = true;
          snap({ call, ret, at: id, fresh: !first, hl: [first && j === 0 ? "iterator.push_left(root);" : "self.stack.push(node);", ...(!first && j === 0 ? ["self.push_left(node.right.clone());"] : [])], say });
        });
      };
      snap({ call: "new(root)", hl: ["let mut iterator = BSTIterator { stack: Vec::new() };"], say: `Iterator ima jedno polje: prazan stek. U njemu će između poziva stajati samo čvorovi koji čekaju svoj red.` });
      push(root, "new(root)", null, true);
      snap({ call: "has_next()", ret: "true", hl: ["!self.stack.is_empty()"], say: `${code("has_next()")} samo pogleda da li je stek prazan. Ništa ne skida, pa sme da se zove koliko god puta.` });
      for (let i = 0; i < k; i++) {
        const id = stack.pop(), node = by[id];
        out.push(id); work.push(0); calls++;
        snap({ call: "next()", ret: val[id], at: id, fresh: true, hl: ["let node = self.stack.pop()?;", "Some(node.val)"], say: `Sa vrha se skida ${val[id]}. ${calls === 1 ? (stack.length ? "Svi ispod njega su mu preci, dakle veći, a manjih od njega nema. " : "Manjih od njega nema. ") : node.right ? "Pre povratka treba pripremiti sledeći poziv. " : ""}${node.right ? `Ima desno podstablo: ono je veće od ${val[id]}, ${stack.length ? "a manje od svih koji čekaju" : "a niko drugi ne čeka"}.` : stack.length ? `${plain++ ? `Desno nema ničega, sledeći je ${val[stack.at(-1)]}.` : `Desno nema ničega, pa je posao ovog poziva nula: sledeći, ${val[stack.at(-1)]}, već je na vrhu.`}` : "Desno nema ničega, i stek je prazan."}` });
        if (node.right) push(node.right, "next()", val[id], false);
      }
      const total = work.reduce((a, b) => a + b, 0), most = Math.max(...work.slice(1));
      snap({ call: "has_next()", ret: String(stack.length > 0), hl: ["!self.stack.is_empty()"], say: stack.length ? `Još ih ima, jer stek nije prazan. Iterator može i da se odbaci: stablo nije menjano, pa nema šta da se popravlja.` : `Stek je prazan, pa sledećeg nema.` });
      snap({ done: true, answer: out.map((id) => val[id]), hl: ["while let Some(node) = spot {"], say: `Saberi brojeve ispod: ${work.join(" + ")} = <b>${total}</b>. ${k === n ? `Toliko ima i čvorova: svaki je na stek stavljen tačno jednom.` : `Od ${nodes(n)} je dotaknuto samo toliko.`} Najskuplji ${code("next()")} je stavio ${most}, ali zbir ne može da pređe broj čvorova. To znači „u proseku O(1)“.` });
      return f;
    },
    draw: (f, input) => board(f, input, { memory: "iterator pamti: stek, vrh je desno", slots: (root) => levels(root), work: "koliko čvorova je stavio na stek" }),
    article: [
      ["Ideja", `
        <p>Ovo je drugo rešenje zadatka ${problem("0094", "inorder_traversal", "94")}, presečeno na pola. Tamo je ${concept("stek", "stek")} bio promenljiva unutar petlje. Ovde je polje strukture, pa petlja može da stane posle svake vrednosti, a da se ništa ne izgubi.</p>
        <p>Posao je podeljen na dve radnje. <b>Siđi levo</b> i sve usput ostavi na steku: to radi ${code("push_left")}. <b>Skini vrh</b> i siđi levo kroz njegovo desno podstablo: to radi ${code("next")}.</p>`],
      ["Zašto je na vrhu uvek sledeći", `
        <p>Pre svakog poziva važi: na steku su tačno oni nevraćeni čvorovi čije je levo podstablo već vraćeno, ili je upravo na redu, a najmanji je na vrhu. Svaki čvor na steku je u levom podstablu onoga ispod sebe, pa je od njega manji.</p>
        <p>Kad se vrh skine, sledeći je najmanji iz njegovog desnog podstabla, ako postoji. Sve tamo je veće od skinutog, a manje od ostalih na steku, jer i ono leži u njihovom levom podstablu. Ako desnog nema, sledeći je novi vrh. U oba slučaja pravilo posle poziva opet važi.</p>`],
      ["Zašto je next u proseku O(1)", `
        <p>Jedan poziv može da stavi na stek ceo levi lanac, dakle najviše h čvorova. Ali svaki čvor u životu iteratora uđe na stek jednom i izađe jednom. Za n čvorova to je 2n radnji, raspoređenih na n poziva i konstruktor: najviše dve po pozivu.</p>
        <p>Ovakav prosek se zove <b>amortizovana</b> cena. Ne zavisi od sreće ni od oblika stabla: važi za svaki ulaz, ali za zbir poziva, a ne za svaki poseban. Kome smeta povremeni duži poziv (na primer u programu koji crta sliku 60 puta u sekundi), taj mora da računa sa O(h).</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> za sve vrednosti, a O(h + k) za prvih k. <b>Memorija, O(h).</b> Najgori je lanac ulevo, gde posle konstruktora na steku čekaju svi. Na lancu udesno čeka najviše jedan.</p>`],
      ["Zamke", `
        <ul><li><b>Silazak u has_next.</b> Ako se levi put spušta tek kad neko pita, ${code("has_next()")} menja stanje i mora da bude ${code("&mut self")}. Ovde je stek uvek spreman, pa je dovoljno pogledati da li je prazan.</li>
        <li><b>Desno dete bez silaska.</b> Na stek ne ide samo desno dete, nego ceo njegov levi put. Bez toga bi posle 10 bilo vraćeno 20, a preskočeni 12 i 15.</li>
        <li><b>Promena stabla.</b> Stek drži čvorove iz trenutka silaska. Ako neko usput doda ili obriše čvor, redosled više nije zagarantovan.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Rust već ima dogovor za ovakve strukture: trait ${concept("impl-iterator", "Iterator")}, čiji ${code("next")} vraća ${code("Option")}. Zato je posao napisan tamo, a LeetCode-ov ${code("next")} samo otpakuje rezultat. Uz to struktura radi sa ${code("for")}, ${code("take")} i ${code("collect")}.</li>
        <li>Dve funkcije se zovu isto. Kad se napiše ${code("iterator.next()")}, prednost ima ona iz samog tipa, pa se druga zove punim imenom, ${code("Iterator::next(self)")}.</li>
        <li>${code("self.stack.pop()?")}: ${concept("operator-upitnik", "upitnik")} na praznom steku odmah vraća ${code("None")}, a to je baš znak za kraj.</li>
        <li>${code("clone()")} kopira vezu, a ne podstablo, i poveća brojač u ${concept("rc-i-refcell", "Rc")}. Upravo ti brojači su cena u odnosu na niz.</li></ul>`],
    ],
  };

  // ---------- 3. Moris ----------
  /** Nit od prethodnika do čvora. Susedne su kolone, pa između njih nema nikoga; malo je odmaknuta od grane. */
  function thread(root, from, to, state) {
    const at = tree.place(root, PLACE), a = at.get(from), b = at.get(to), t = Math.atan2(b.y - a.y, b.x - a.x), r = SIZE / 2 + 2, s = 0.5;
    return mark.link(`t${from}`, a.x + r * Math.cos(t + s), a.y + r * Math.sin(t + s), b.x - r * Math.cos(t - s), b.y - r * Math.sin(t - s), { arrow: true, state });
  }
  /** Jedan next() Morisovog iteratora nad { cur, threads }. Na svakom bitnom koraku zove `see`. Vraća { id, steps }. */
  function morrisNext(by, st, see) {
    let steps = 0;
    for (;;) {
      const id = st.cur, n = by[id], right = () => st.threads[id] ?? n.right?.id ?? null;
      let cut = null;
      if (n.left) {
        const walk = [n.left.id]; steps++;
        while (by[walk.at(-1)].right) { walk.push(by[walk.at(-1)].right.id); steps++; }
        const last = walk.at(-1);
        if (st.threads[last] == null) {
          see?.({ kind: "find", id, walk, last, steps });
          st.threads[last] = id; st.cur = n.left.id; steps++;
          see?.({ kind: "thread", id, last, steps });
          continue;
        }
        delete st.threads[last]; cut = last;
      }
      const by_thread = st.threads[id] != null;
      st.cur = right(); if (st.cur != null) steps++;
      return { id, steps, cut, by_thread };
    }
  }
  const morris = {
    id: "moris", tab: "3. Morisove niti", name: "Morisove niti", file: "morris", title: "Put nazad piše u samom stablu", height: 450,
    time: "O(n)", space: "O(1)",
    lead: "Iterator pamti jedan čvor. Pre silaska levo, poslednji čvor levog podstabla dobije privremenu vezu nazad, i ona zamenjuje stek. Ko odustane na pola, mora te veze da obriše.",
    pro: "Memorija ne zavisi ni od broja čvorova ni od dubine", con: "Stablo je između dva poziva izmenjeno, a odustajanje posle prve vrednosti košta kao ceo obilazak",
    why: [["Prednost", "Radi i na najdubljem lancu, uz jedno polje."], ["Mana", "Dok iterator postoji, stablo niko drugi ne sme da čita."]],
    frames({ root, k }) {
      const { by, val, order } = index(root), n = order.length, f = [], out = [], work = [0];
      const st = { cur: root.id, threads: {} };
      const snap = (o) => f.push({ out: [...out], work: [...work], threads: { ...st.threads }, mem: st.cur == null ? [] : [{ text: val[st.cur], state: "active" }], ...o });
      snap({ call: "new(root)", at: st.cur, hl: ["BSTIterator { current: root }"], say: `Konstruktor ne radi ništa, samo zapamti koren. Polje ${code("current")} je sve što iterator ima: jedan čvor od kog nastavlja.` });
      let found = 0, threaded = 0, viaThread = 0, cuts = 0;
      for (let i = 0; i < k; i++) {
        work.push(0);
        const r = morrisNext(by, st, (e) => {
          work[work.length - 1] = e.steps;
          if (e.kind === "find" && !found++) snap({ call: "next()", at: e.id, wait: e.walk, hl: ["let mut last = left.clone();", "Some(to) if !Rc::ptr_eq(&to, &node) => last = to,"], say: `${val[e.id]} ima levo podstablo, pa nije na redu. Kad se levo sve vrati, trebaće put nazad do njega. Poslednji koji će se tamo vratiti je najdesniji, ${val[e.last]}, i njegova desna veza je sigurno prazna.` });
          if (e.kind === "thread") snap({ call: "next()", at: st.cur, wait: [e.last], use: e.last, hl: ["last.borrow_mut().right = Some(node);", "self.current = Some(left);"], say: threaded++ ? `${val[e.id]} takođe ima levo. Najdesniji u levom podstablu je ${val[e.last]}, i on dobija nit ka ${val[e.id]}. Silazi se na ${val[st.cur]}.` : `U tu praznu vezu se upiše nit: ${val[e.last]} → ${val[e.id]}. Put nazad je sačuvan u stablu, a ne u iteratoru, pa sme da se siđe levo, na ${val[st.cur]}.` });
        });
        out.push(r.id); work[work.length - 1] = r.steps;
        const to = st.cur == null ? null : val[st.cur];
        snap({ call: "next()", ret: val[r.id], at: r.id, fresh: true, use: r.by_thread ? r.id : null, hl: [...(r.cut != null ? ["last.borrow_mut().right = None;"] : []), "self.current = node.right.clone();", "return node.val;"], say: `${r.cut != null ? `${cuts++ ? `Nit od ${val[r.cut]} ka ${val[r.id]} postoji, dakle levo je gotovo.` : `Opet se traži najdesniji levo od ${val[r.id]}, i nalazi se ${val[r.cut]}, ali njegova desna veza sada vodi baš u ${val[r.id]}. To znači: levo je sve vraćeno.`} Nit se briše i vraća se ${val[r.id]}.` : `Levo od ${val[r.id]} nema ničega, pa je on na redu.`} ${to == null ? "Desno nema ničega: kraj." : r.by_thread ? (viaThread++ ? `Njegova nit vodi u ${to}.` : `Njegova desna veza nije dete nego nit, i ona vodi nazad u ${to}. Tako se bez steka stiglo naviše.`) : `Sledeći poziv kreće od desnog deteta, ${to}.`}` });
      }
      snap({ call: "has_next()", ret: String(st.cur != null), hl: ["self.current.is_some()"], say: `${code("has_next()")} gleda samo da li ${code("current")} pokazuje na neki čvor: ${st.cur != null ? "da." : "ne, obilazak je gotov."}` });
      const keys = Object.keys(st.threads);
      if (st.cur != null) {
        if (keys.length) snap({ call: "drop", at: st.cur, wait: keys.map(Number), hl: ["impl Drop for BSTIterator {"], say: `Pozivalac je uzeo ${k} i odustao. U stablu ${keys.length === 1 ? "je ostala nit" : `su ostale niti (${keys.length})`}: ${keys.map((x) => `${val[x]} → ${val[st.threads[x]]}`).join(", ")}. Sledeći ko bi obilazio stablo vrteo bi se ukrug, a ${code("Rc")} čvorove u krugu nikad ne bi oslobodio.` });
        let drop = 0; while (st.cur != null) drop += morrisNext(by, st).steps;
        snap({ call: "drop", drop, hl: ["while self.has_next() {"], say: `Zato iterator pri gašenju sam dovrši obilazak, i usput obriše svaku nit. To je još ${drop} ${plural(drop, "pređena veza", "pređene veze", "pređenih veza")} za vrednosti koje niko nije tražio.` });
      }
      const total = work.reduce((a, b) => a + b, 0) + (f.at(-1).drop ?? 0);
      snap({ done: true, drop: f.at(-1).drop, answer: out.map((id) => val[id]), hl: ["let left = node.borrow().left.clone();"], say: `Nema nijedne niti, stablo je isto kao na početku. Veza u stablu ima ${n - 1}, a prelazaka preko veza i niti je ukupno bilo ${total}. ${threaded ? "Kroz čvor sa levim detetom se prolazi dvaput, i svaki put se traži njegov prethodnik." : "Niko nema levo dete, pa nijedna nit nije ni bila potrebna."}` });
      return f;
    },
    draw(f, input) {
      const { val } = index(input.root), keys = Object.keys(f.threads);
      return [...board({ ...f, memory: `iterator pamti samo current; niti u stablu: ${keys.length ? keys.map((x) => `${val[x]} → ${val[f.threads[x]]}`).join(", ") : "nema"}` }, input, { slots: () => 1, work: "koliko veza je prešao" }),
        ...keys.map((x) => thread(input.root, +x, f.threads[x], +x === f.use ? "active" : "compare"))];
    },
    article: [
      ["Ideja", `
        <p>Stek pamti put nazad. ${concept("morisov-obilazak", "Morisov obilazak")} ga umesto toga upiše u stablo, u desnu vezu koja je ionako prazna. Iteratoru onda ostaje jedan podatak: čvor od kog nastavlja.</p>
        <p>Za obilazak koji radi od početka do kraja to je opisano uz zadatak ${problem("0094", "inorder_traversal", "94")}. Ovde je zanimljivo ono čega tamo nema: obilazak <b>staje sa nitima u stablu</b>.</p>`],
      ["Zašto je tačno", `
        <p>Nit od prethodnika ka čvoru postoji od silaska levo do trenutka kad se taj čvor vrati. Iz levog podstabla se izlazi samo preko najdesnijeg čvora, a baš on ima nit. Zato se do svakog čvora koji čeka stigne u pravom trenutku.</p>
        <p>Prvi i drugi dolazak se razlikuju po istoj vezi: prazna znači „siđi levo“, a nit znači „levo je gotovo, obriši me“.</p>`],
      ["Šta se dešava kad neko odustane", `
        <p>Dok je iterator živ, stablo sadrži krugove. Ako bi nestao bez čišćenja, ostala bi dva kvara: sledeći obilazak se ne bi završio, a čvorovi u krugu od ${code("Rc")} veza se nikad ne bi oslobodili.</p>
        <p>Zato ${concept("drop", "Drop")} dovrši obilazak. To je ispravno, ali skupo: i prva jedna vrednost na kraju košta O(n). U merenju „samo prvih pet“ se zato ovo rešenje ponaša kao prvo, a ne kao stek. Probaj primer „Samo prve dve“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> ukupno, i u proseku O(1) po pozivu. Svaka desna veza se pri traženju prethodnika pređe najviše dvaput. <b>Memorija, O(1)</b>: jedna veza.</p>`],
      ["Zamke", `
        <ul><li><b>Uslov za kraj silaska.</b> Petlja za prethodnika mora da stane i na niti, inače se kroz nju vrati u isti čvor i vrti se ukrug.</li>
        <li><b>Deljeno stablo.</b> Dva ovakva iteratora nad istim stablom bi jedan drugom brisala niti. Dva steka bi radila bez problema.</li>
        <li><b>Stablo samo za čitanje.</b> Ko je dobio običnu referencu, ovo rešenje ne može ni da napiše; ovde prolazi samo zato što je svaki čvor u ${code("RefCell")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("self.current.take()")} uzme čvor, a na mestu ostavi ${code("None")}. Tako iterator ni u jednom trenutku ne drži dva vlasnika istog čvora bez potrebe.</li>
        <li>Nit se pravi sa ${code("Some(node)")}, bez kopiranja: vlasništvo koje je držao iterator prelazi u stablo.</li>
        <li>${code("Rc::ptr_eq")} pita da li je to isti čvor. Znak ${code("==")} bi poredio sadržaj, dakle cela podstabla, a kroz niti bi se vrteo bez kraja.</li>
        <li>${code("let next = last.borrow().right.clone();")} stoji u svom redu da bi se pozajmica završila pre nego što ${code("borrow_mut")} zatraži isti čvor. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li></ul>`],
    ],
  };

  // ---------- 4. od korena ----------
  const fromRoot = {
    id: "od_korena", tab: "4. Svaki put od korena", name: "Svaki put od korena", file: "from_root", title: "Pamti se poslednji broj, a ne mesto", height: 450,
    time: "O(n · h)", space: "O(1)",
    lead: "Sledeća vrednost je najmanja veća od poslednje vraćene. U stablu pretrage se nalazi jednim silaskom od korena, pa mesto u stablu ne mora ni da se pamti.",
    pro: "Bez steka i bez diranja stabla; nastavlja ispravno i ako se stablo u međuvremenu promeni", con: "Svaki <code>next()</code> plaća ceo silazak, a na lancu je ukupno vreme kvadratno",
    why: [["Prednost", "Jedino koje ne drži nijedan čvor iz sredine stabla."], ["Mana", "Na lancu ulevo od 10.000 čvorova ceo obilazak ima oko 50 miliona poređenja."]],
    frames({ root, k }) {
      const { by, val, order } = index(root), n = order.length, f = [], out = [], work = [0];
      let best = null, upcoming = null;
      const snap = (o) => f.push({ out: [...out], work: [...work], mem: upcoming == null ? [] : [{ text: val[upcoming], state: "active" }], ...o });
      /** Silazak: najmanja vrednost veća od last. Prva dva puta se vidi svako poređenje. */
      const seek = (last, call, ret, slow) => {
        const path = []; best = null;
        for (let x = root; x;) {
          path.push(x.id); work[work.length - 1]++;
          const bigger = last == null || x.val > last;
          if (bigger) best = x.id;
          const to = bigger ? x.left : x.right;
          if (slow) snap({ call, ret, at: x.id, wait: path.slice(0, -1), fresh: ret != null, mem: best == null ? [] : [{ text: val[best], state: "compare" }], memory: "najbolji kandidat do sada", hl: ["if Some(node.val) > last {", bigger ? "spot = node.left.clone();" : "spot = node.right.clone();"], say: last == null ? `${x === root ? `Još ništa nije vraćeno, pa je svaki čvor kandidat. Manji od ${x.val} može da bude samo levo.` : to ? `${x.val} je bolji kandidat. Opet levo.` : `${x.val} je najbolji, jer levo od njega nema nikoga. To je prva vrednost.`}` : bigger ? `${x.val} je veći od ${last}, pa je kandidat. ${to ? "Bolji može da bude samo levo." : "Levo nema boljeg, silazak je gotov."}` : `${x.val} nije veći od ${last}: već je vraćen, kao i sve levo od njega. ${to ? "Zato desno." : (best == null ? "Desno nema ničega, a kandidata nije bilo: to je kraj." : `Desno nema ničega, pa ostaje kandidat ${val[best]}.`)}` });
          x = to;
        }
        upcoming = best;
        return path;
      };
      snap({ call: "new(root)", hl: ["upcoming: None,"], say: `Iterator drži koren i jedan broj, ${code("upcoming")}. Ne pamti gde je u stablu, nego samo dokle je stigao po veličini.` });
      seek(null, "new(root)", null, true);
      snap({ call: "new(root)", hl: ["iterator.upcoming = iterator.smallest_above(None);"], say: `Prva vrednost, ${val[upcoming]}, nađena je unapred. Zato će ${code("has_next()")} moći da odgovori bez traženja.` });
      for (let i = 0; i < k; i++) {
        const id = upcoming;
        out.push(id); work.push(0);
        if (i < 2) {
          snap({ call: "next()", ret: val[id], at: id, fresh: true, hl: ["let value = self.upcoming.expect(\"next samo kad ima još\");"], say: `Vraća se pripremljeni broj, ${val[id]}. Sada treba naći sledeći, a jedini trag je sam taj broj. Kreće se ispočetka, od korena.` });
          seek(val[id], "next()", val[id], true);
        } else {
          const path = seek(val[id], "next()", val[id], false);
          snap({ call: "next()", ret: val[id], at: id, wait: path.filter((x) => x !== id), fresh: true, hl: ["self.upcoming = self.smallest_above(Some(value));"], say: `Vraća se ${val[id]}. Novi silazak: ${path.map((x) => val[x]).join(" → ")}. ${upcoming == null ? "Većih nema, pa sledećeg nema." : `Najmanji veći je ${val[upcoming]}.`}` });
        }
      }
      snap({ call: "has_next()", ret: String(upcoming != null), hl: ["self.upcoming.is_some()"], say: `${code("has_next()")} pogleda pripremljeni broj: ${upcoming != null ? `tu je, ${val[upcoming]}.` : "nema ga."}` });
      const total = work.reduce((a, b) => a + b, 0);
      snap({ done: true, answer: out.map((id) => val[id]), hl: ["let mut spot = self.root.clone();"], say: `Ukupno ${total} ${plural(total, "poređenje", "poređenja", "poređenja")}: ${work.join(" + ")}. Stek je za iste vrednosti dotakao ${nodes([spine(root).length, ...order.slice(0, k).map((id) => spine(by[id].right).length)].reduce((a, b) => a + b, 0))}. Ovde nijedan poziv nije jeftin, jer se isti gornji deo puta prelazi svaki put.` });
      return f;
    },
    draw: (f, input) => board(f, input, { memory: "iterator pamti: koren i upcoming", slots: () => 1, work: "koliko čvorova je poredio" }),
    article: [
      ["Ideja", `
        <p>${concept("sledbenik-u-stablu", "Sledbenik")} broja x je najmanji broj u stablu veći od x. Da bi se našao, ne treba znati gde je x: dovoljan je sam broj. Od korena se silazi, i svaki čvor se uporedi sa x:</p>
        <ul><li>veći je: kandidat, a bolji može da bude samo levo;</li><li>nije veći: ni on ni bilo šta levo od njega ne dolazi u obzir, pa desno.</li></ul>`],
      ["Zašto je tačno", `
        <p>Svaki korak odbaci deo stabla u kom sledbenika sigurno nema. Kod kandidata su desno samo veći od njega, dakle lošiji. Kod premalog su levo samo još manji. Na kraju puta je najbolji kandidat zato najmanji od svih većih. To je ${concept("binarna-pretraga", "binarna pretraga")}, samo po stablu umesto po nizu.</p>`],
      ["Kad je baš ovo pravi izbor", `
        <p>Zamisli spisak u bazi koji se prikazuje po 20 redova. Između dve strane prođe minut, neko doda i obriše redove. Stek sa čvorovima bi tada pokazivao na staro stanje. Poslednji prikazani ključ i dalje znači isto, pa se sledeća strana traži sa ${code("WHERE id > 120 ORDER BY id LIMIT 20")}. Indeks je stablo, a upit je ovaj silazak.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h)</b> po pozivu, i tu nema amortizacije: ništa se ne pamti, pa se ništa ni ne uštedi. Ukupno O(n · h). Uravnoteženo stablo od 100.000 čvorova ima 17 nivoa, pa je to najviše 1,7 miliona poređenja. Za lanac iste veličine je oko 5 milijardi.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Jednaki brojevi.</b> Traži se strogo veći, pa bi od dva ista bio vraćen samo jedan. Stablo pretrage iz zadatka jednakih nema.</li>
        <li><b>Početak.</b> Pre prve vrednosti ne postoji „poslednja“. Broj poput −1 bi ovde prošao, jer su vrednosti od nule naviše, ali bi bio zakucan u pravila ovog zadatka.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Some(node.val) > last")} poredi dva ${code("Option")}. Po dogovoru je ${code("None")} manje od svakog ${code("Some")}, pa početak ne traži poseban slučaj.</li>
        <li>${code("smallest_above(&self, ...)")} ne menja iterator. Zato je ista funkcija upotrebljiva i u konstruktoru i u ${code("next")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 173, title: "Binary Search Tree Iterator", difficulty: "Srednje", url: "https://leetcode.com/problems/binary-search-tree-iterator/", strict: true,
    meta: {
      date: "2026-12-19",
      card: "stablo",
      summary: "Iterator nad stablom pretrage: next vraća vrednosti redom po veličini, po jednu, a između poziva pamti što manje.",
      topics: ["Binary search tree", "Stack"],
      techniques: ["Morris traversal", "Tree traversal", "Recursion", "Tree successor"],
      structures: ["Binary search tree", "Stack", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "Drop", "impl and methods", "impl Iterator", "? operator", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo pretrage, po nivoima", size: 40 }, { id: "k", label: "koliko uzeti (prazno: sve)", size: 4 }],
      presets: [
        { label: "Skup poziv usred jeftinih", values: { t: "10, 4, 20, 2, 7, 15, 25, null, null, null, null, 12", k: "" } },
        { label: "LeetCode primer", values: { t: "7, 3, 15, null, null, 9, 20", k: "" } },
        { label: "Samo prve dve", values: { t: "10, 4, 20, 2, 7, 15, 25, null, null, null, null, 12", k: "2" } },
        { label: "Lanac ulevo", values: { t: "5, 4, null, 3, null, 2, null, 1", k: "" } },
        { label: "Lanac udesno", values: { t: "1, null, 2, null, 3, null, 4, null, 5", k: "" } },
        { label: "Jedan čvor", values: { t: "0", k: "" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        const all = tree.inorder(root);
        if (!all.length) throw new Error("stablo: treba bar jedan čvor.");
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (levels(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => n.val < 0 || n.val > 9999)) throw new Error("stablo: za prikaz vrednosti treba da budu od 0 do 9999.");
        if (all.some((n, i) => i && n.val <= all[i - 1].val)) throw new Error("stablo: ovo nije stablo pretrage. Levo mora da bude manje, desno veće, bez jednakih.");
        const k = q.k.trim() === "" ? all.length : /^\d+$/.test(q.k.trim()) ? Number(q.k) : 0;
        if (k < 1 || k > all.length) throw new Error(`koliko uzeti: broj od 1 do ${all.length}, ili prazno.`);
        return { root, k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_NODES), set = new Set();
        while (set.size < n) set.add(Math.floor(rnd() * 10 ** (2 + Math.floor(rnd() * 3))));
        const grow = (v, room) => {
          if (!v.length) return null;
          const half = 2 ** (room - 1) - 1, from = Math.max(0, v.length - 1 - half), to = Math.min(v.length - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
          return { val: v[at], left: grow(v.slice(0, at), room - 1), right: grow(v.slice(at + 1), room - 1) };
        };
        const root = tree.parse(tree.format(grow([...set].sort((a, b) => a - b), MAX_LEVELS)));
        return { root, k: rnd() < 0.5 ? n : 1 + Math.floor(rnd() * n) };
      },
      /** Nezavisno od scena: sve vrednosti pokupljene nivo po nivo, pa sortirane. */
      valid({ root, k }, ans) {
        const want = [], queue = [root];
        for (const n of queue) if (n) { want.push(n.val); queue.push(n.left, n.right); }
        return String(ans) === String(want.sort((a, b) => a - b).slice(0, k));
      },
    },
    scenes: [task, allFirst, leftPath, morris, fromRoot],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["all", "nasumično stablo, uzmi sve"], ["first", "nasumično, uzmi prvih pet"], ["new", "nasumično, samo napravi"], ["chain", "lanac ulevo, uzmi sve"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme je za ceo život jednog iteratora: pravljenje, svi pozivi <code>next()</code> i odbacivanje. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo; pravljenje i rastavljanje stabla se ne meri. Traženje od korena na lancu nije mereno za 100.000 čvorova, jer bi trebalo oko 5 milijardi koraka.",
      verdictTitle: "Izabrano: levi put na steku",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, a = at("all", N), p = at("first", N), c = at("chain", 10000), cc = at("chain", N);
        const names = { all_first: "sve unapred", morris: "Moris", from_root: "od korena" }, kinds = { all: "sve vrednosti", first: "prvih pet", new: "samo pravljenje", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] != null && b[s] < b.left_path * 0.9).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.left_path)}`)));
        return `<p>Zadatak traži O(1) u proseku i memoriju O(h), i stek ispunjava oba, a da stablo ne dira. Prvih pet vrednosti iz stabla od ${num(N)} čvorova daje za ${t(p.left_path)}.</p>
        <ul><li><b>Zašto ne sve unapred:</b> za istih pet vrednosti mu treba ${t(p.all_first)}, dakle ${x(p.all_first, p.left_path)} puta više, jer uvek obiđe sve. Memorija mu je O(n). Kad se zaista uzmu sve, razlika je mala: steku treba ${t(a.left_path)}, a nizu ${t(a.all_first)}.</li>
        <li><b>Zašto ne Moris:</b> troši najmanje memorije, ali menja stablo dok radi. Za sve vrednosti traje ${x(a.morris, a.left_path)} puta duže od steka, a za prvih pet ${x(p.morris, p.left_path)} puta, jer pri gašenju mora da dovrši obilazak.</li>
        <li><b>Zašto ne od korena:</b> za sve vrednosti nasumičnog stabla je ${x(a.from_root, a.left_path)} puta sporije. Na lancu od 10.000 čvorova je to ${x(c.from_root, c.left_path)} puta: ${t(c.from_root)} prema ${t(c.left_path)}.</li>
        <li><b>Lanac ulevo:</b> tu je stek brži i od niza, ${t(cc.left_path)} prema ${t(cc.all_first)} za ${num(N)} čvorova. Rekurzija tu otvori po jedan poziv za svaki nivo.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Četiri odgovora na pitanje „gde sam stao“", `
          <table><thead><tr><th>rešenje</th><th>između poziva pamti</th><th>prva vrednost</th><th>najgori <code>next()</code></th><th>stablo</th></tr></thead><tbody>
          <tr><td>sve unapred</td><td>sve vrednosti</td><td>O(n)</td><td>O(1)</td><td>više ne treba</td></tr>
          <tr><td>levi put na steku</td><td>čvorove koji čekaju</td><td>O(h)</td><td>O(h)</td><td>samo se čita</td></tr>
          <tr><td>Morisove niti</td><td>jedan čvor</td><td>O(n), i još O(n) pri gašenju</td><td>O(n)</td><td>menja se i vraća</td></tr>
          <tr><td>od korena</td><td>jedan broj</td><td>O(h)</td><td>O(h)</td><td>samo se čita</td></tr></tbody></table>
          <p>Što se manje pamti, to se više računa ponovo. Stek je mesto gde se to dvoje izjednači: pamti taman ono do čega se odozdo ne može doći.</p>`],
        ["Zašto niz ipak ume da pobedi", `
          <p>Na papiru su prva tri rešenja jednaka, O(n) za ceo obilazak. Razlika je u onome što se radi po čvoru. Rekurzija dobija reference i samo čita, a stek za svaki čvor napravi još jednog vlasnika: brojač u ${code("Rc")} se poveća i kasnije smanji.</p>
          <p>Deo te razlike je otklonjen u kodu: kad desnog deteta nema, ${code("push_left")} se i ne zove. U stablu koje nije lanac takvih čvorova ima mnogo.</p>`],
        ["Prosek, najgori slučaj i ceo posao", `
          <p>„O(1) u proseku“ kod steka i „O(1)“ kod niza nisu isto obećanje. Niz ga daje za svaki ${code("next()")}, ali je pre toga konstruktor naplatio ceo obilazak. Stek isti posao razvuče po pozivima, i onaj ko stane ranije plati samo svoj deo.</p>
          <p>Zato pitanje nije samo koliko traje sve, nego i koliko vrednosti će se zaista uzeti.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Opšti slučaj, i kad se ne zna koliko vrednosti će trebati:</b> stek.</li>
          <li><b>Uvek sve vrednosti, više puta, plitko stablo:</b> niz.</li>
          <li><b>Podaci se između poziva menjaju, ili iterator treba da se sačuva na disk:</b> poslednja vrednost, pa od korena. Jedan broj može da se zapiše, a stek čvorova ne.</li>
          <li><b>Memorije nema ni za visinu stabla, a stablo je samo naše:</b> Moris.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Veza ka roditelju.</b> Sa njom bi sledbenik mogao da se nađe bez steka i bez korena, idući naviše. Čvor iz zadatka je nema.</li>
          <li><b>Stek parova (vrednost, desno podstablo).</b> Ista ideja kao drugo rešenje, sa drugačijim sadržajem steka.</li>
          <li><b>Oba smera.</b> Iterator koji ume i ${code("prev()")} ima dva steka, za levi i za desni put.</li></ul>`],
      ],
    },
  });
})();
