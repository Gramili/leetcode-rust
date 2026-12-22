// Validate Binary Search Tree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const list = (ids, val) => code(`[${ids.map((i) => val[i]).join(", ")}]`);

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 36, dy: 54, dx: 48 };
  /** Čvorovi pod rednim brojem iz zapisa, i vrednosti po istom broju. */
  const index = (root) => { const by = {}, val = {}; for (const n of tree.inorder(root)) { by[n.id] = n; val[n.id] = n.val; } return { by, val, order: tree.inorder(root).map((n) => n.id) }; };
  const levels = (n) => (n ? 1 + Math.max(levels(n.left), levels(n.right)) : 0);
  const drawTree = (root, look) => tree.marks(root, { ...PLACE, size: SIZE, look });
  /** Šira polja samo kad ima dugih brojeva, da red stane i na telefon. */
  const cellWidth = (root) => (tree.inorder(root).some((n) => String(n.val).length > 5) ? 56 : 46);
  /** Red polja na stalnim mestima: `slots` je broj mesta, pa se polja ne pomeraju kad red raste. */
  function strip(key, y, label, items, slots, { w = 46, look = () => ({}) } = {}) {
    const step = w + 4, left = (W - slots * step + 4) / 2;
    return [mark.text("l" + key, W / 2, y - 10, label, { anchor: "middle", cls: "label", size: 14 }),
      ...items.map((t, i) => mark.cell(key + i, left + i * step, y, w, 34, t, { size: String(t).length > 6 ? 9 : String(t).length > 3 ? 12 : 16, ...look(i) }))];
  }
  function parseTree(text, low, high, least) {
    let root;
    try { root = tree.parse(text); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
    const all = tree.inorder(root);
    if (all.length < least) throw new Error(`stablo: treba bar ${least} ${plural(least, "čvor", "čvora", "čvorova")}.`);
    if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
    if (levels(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
    if (all.some((n) => n.val < low || n.val > high)) throw new Error(`stablo: vrednosti su od ${low} do ${high}.`);
    return root;
  }
  /** Nasumičan oblik u koji se vrednosti upisuju redom obilaska; zapis je isti kao u polju za unos. */
  function grow(values, rnd, room = MAX_LEVELS) {
    const half = 2 ** (room - 1) - 1, n = values.length;
    if (!n) return null;
    const from = Math.max(0, n - 1 - half), to = Math.min(n - 1, half), at = from + Math.floor(rnd() * (to - from + 1));
    return { val: values[at], left: grow(values.slice(0, at), rnd, room - 1), right: grow(values.slice(at + 1), rnd, room - 1) };
  }

  const MIN = -(2 ** 31), MAX = 2 ** 31 - 1;
  const below = (n) => (n ? [n.id, ...below(n.left), ...below(n.right)] : []);
  const verdictText = (ok, why) => `${ok ? "Stablo je ispravno" : "Stablo nije ispravno"}: ${why}`;
  const look = (f) => (n) => ({ state: f.bad?.includes(n.id) ? "compare" : f.all ? "found" : n.id === f.at ? "active" : f.look?.includes(n.id) ? "compare" : f.ok?.includes(n.id) ? "found" : "idle" });
  const note = (t) => mark.text("note", W / 2, 296, t, { anchor: "middle", cls: "label", size: 15 });

  // ---------- zadatak ----------
  /** Za svaki čvor, odozgo: prvi predak kome je čvor na pogrešnoj strani. */
  function firstBreak(root) {
    const walk = (n, up) => {
      if (!n) return null;
      const hit = up.find(([a, side]) => (side < 0 ? n.val >= a.val : n.val <= a.val));
      return hit ? { node: n, above: hit[0], side: hit[1], parent: up.at(-1)[0] } : walk(n.left, [...up, [n, -1]]) ?? walk(n.right, [...up, [n, 1]]);
    };
    return walk(root, []);
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li je ovo stablo pretrage?", height: 315,
    lead: "U stablu pretrage je levo od svakog čvora sve manje od njega, a desno sve veće. Treba reći da li dato stablo ispunjava to pravilo.",
    frames({ root }) {
      const hit = firstBreak(root), f = [{ hl: [], say: "Pravilo govori o celim podstablima: levo od čvora mora da bude <b>sve</b> manje, a desno <b>sve</b> veće, do poslednjeg unuka. Jednake vrednosti nisu dozvoljene ni na jednoj strani." }];
      const pairs = tree.inorder(root).flatMap((n) => [n.left, n.right].filter(Boolean).map((c) => [n, c])), wrong = pairs.filter(([n, c]) => (c === n.left ? c.val >= n.val : c.val <= n.val));
      f.push({ ok: wrong.length ? [] : below(root), bad: wrong[0]?.map((n) => n.id), hl: [], say: pairs.length === 0 ? "Jedan jedini čvor nema s kim da se poredi, pa je uvek ispravan." : wrong.length ? `Ovde se greška vidi već između roditelja i deteta: ${wrong[0][1].val} je ${wrong[0][1] === wrong[0][0].left ? "levo" : "desno"} od ${wrong[0][0].val}.` : "Prvo ono što se odmah vidi: svako levo dete je manje od svog roditelja, a svako desno veće. Samo to još nije dovoljno." });
      if (hit) f.push({ at: hit.above.id, look: below(hit.side < 0 ? hit.above.left : hit.above.right), hl: [], say: `Ali pogledaj čvor ${hit.above.val}. U njegovom ${hit.side < 0 ? "levom" : "desnom"} podstablu sve mora da bude ${hit.side < 0 ? "manje" : "veće"} od ${hit.above.val}.` });
      f.push({ bad: hit ? [hit.node.id, hit.above.id] : [], all: !hit, answer: !hit, hl: [], say: hit ? `Čvor ${hit.node.val} to ne ispunjava${hit.parent !== hit.above ? `, iako je prema svom roditelju ${hit.parent.val} na pravoj strani` : ""}. Odgovor je ${code("false")}.` : `Nijedan čvor nije na pogrešnoj strani nijednog svog pretka. Odgovor je ${code("true")}.` });
      return f;
    },
    draw(f, { root }) { return [...drawTree(root, look(f)), note(f.answer == null ? "" : f.answer ? "true" : "false")].filter((m) => m.text !== ""); },
    article: [
      ["Šta se traži", `
        <p>${concept("binarno-stablo-pretrage", "Binarno stablo pretrage")} omogućava traženje u kom svako poređenje odbaci celu jednu stranu. To radi samo ako pravilo zaista svuda važi. Ovde treba proveriti da li važi, i vratiti ${code("true")} ili ${code("false")}.</p>`],
      ["Zamka zbog koje je zadatak poznat", `
        <p>Prva ideja je skoro uvek ista: uporedi svaki čvor sa njegovom decom. To <b>nije dovoljno</b>. U početnom primeru je 4 levo dete osmice, i tu je sve u redu. Ali osmica je desno od petice, pa je i 4 desno od petice, a manje je od nje.</p>
        <p>Posledica je stvarna: ko bi tražio 4, od petice bi otišao levo i nikad ga ne bi našao.</p>`],
      ["Dva načina da se gleda", `
        <ul><li><b>Odozgo:</b> svaki predak postavlja granicu svemu ispod sebe. Čvor mora da bude unutar svih tih granica.</li>
        <li><b>Sleva nadesno:</b> ${concept("obilazak-stabla", "obilazak")} levo, čvor, desno kod ispravnog stabla daje strogo rastući niz.</li></ul>
        <p>Oba su dovoljna za odgovor u jednom prolazu, i oba imaju svoju scenu.</p>`],
      ["Još dve zamke", `
        <ul><li><b>Jednake vrednosti.</b> Stablo ${code("2, 2")} nije ispravno. Svako poređenje mora da bude strogo.</li>
        <li><b>Krajevi tipa.</b> Vrednost sme da bude i najmanji i najveći ${code("i32")}. Ko njima označi „nema granice“, pogreši baš na takvom stablu. Vidi ${concept("min-max", "i32::MIN i i32::MAX")}.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 10.000, pa prazno stablo ne postoji.</li>
        <li>Vrednosti su od −2<sup>31</sup> do 2<sup>31</sup> − 1.</li>
        <li>O obliku se ne kaže ništa. Stablo može da bude i lanac dubok 10.000.</li></ul>`],
    ],
  };

  // ---------- 1. po definiciji ----------
  const subtrees = {
    id: "podstabla", tab: "1. Po definiciji", name: "Pregled podstabala", file: "check_subtrees", title: "Za svaki čvor pregledaj sve ispod njega", height: 315,
    time: "O(n²)", space: "O(h)",
    lead: "Definicija se prepiše od reči do reči: sve levo mora da bude manje, sve desno veće, i to isto mora da važi za svaki čvor ispod.",
    pro: "Kod je sama definicija, pa je teško pogrešiti", con: "Isti čvor se poredi sa svakim svojim pretkom posebno",
    why: [["Prednost", "Ispravno je i lako se proverava."], ["Mana", "Dubok čvor se pregleda onoliko puta koliko predaka ima."]],
    frames({ root }) {
      const f = [], ok = [];
      let seen = 0, shown = 0;
      const snap = (o) => f.push({ ok: [...ok], seen, ...o });
      snap({ hl: ["valid(&root)"], say: `Provera kreće od korena, ${root.val}. Svako poređenje vrednosti se broji, da bi se videlo koliko ih ukupno ima.` });
      /** Vraća čvor koji krši uslov, a usput broji poređenja istim redom kao u Rustu. */
      const all = (n, test) => { if (!n) return null; seen++; return test(n.val) ? all(n.left, test) ?? all(n.right, test) : n; };
      const valid = (n) => {
        if (!n) return true;
        for (const [side, word, sign, test, line] of [["left", "levom", "manje", (x) => x < n.val, "all(&node.left, &|x| x < val)"], ["right", "desnom", "veće", (x) => x > n.val, "&& all(&node.right, &|x| x > val)"]]) {
          if (!n[side]) continue;
          const bad = all(n[side], test), part = below(n[side]), many = part.length > 1;
          if (bad) { snap({ at: n.id, bad: [n.id, bad.id], answer: false, hl: [line], say: `U ${word} podstablu čvora ${n.val} sve mora da bude ${sign} od njega, a ${bad.val} nije. ${verdictText(false, `odgovor je ${code("false")}, i dalje se ne traži.`)}` }); return false; }
          snap({ at: n.id, look: part, hl: [line], say: shown++ ? `${many ? `Sve vrednosti u ${word} podstablu čvora ${n.val}, njih ${part.length}, su ${sign} od njega` : `U ${word} podstablu čvora ${n.val} je samo ${n[side].val}, i to je ${sign} od njega`}.` : `Čvor ${n.val}: pregleda se celo ${side === "left" ? "levo" : "desno"} podstablo, ${part.length} ${plural(part.length, "vrednost", "vrednosti", "vrednosti")}. Sve su ${side === "left" ? "manje" : "veće"}, pa je ta strana u redu.` });
        }
        ok.push(n.id);
        if (!n.left && !n.right) snap({ at: n.id, hl: ["let val = node.val;"], say: `Čvor ${n.val} nema dece, pa nema šta ni da prekrši.` });
        return valid(n.left) && valid(n.right);
      };
      if (valid(root)) snap({ all: true, answer: true, hl: ["valid(&root)"], say: `${verdictText(true, `pravilo važi za svaki čvor, pa je odgovor ${code("true")}.`)} Za ${ok.length} ${plural(ok.length, "čvor", "čvora", "čvorova")} je trebalo ${seen} ${plural(seen, "poređenje", "poređenja", "poređenja")}.` });
      return f;
    },
    draw(f, { root }) { return [...drawTree(root, look(f)), note(`poređenja do sada: ${f.seen}`)]; },
    article: [
      ["Ideja", `
        <p>Najsigurniji početak je prepisati definiciju. Pomoćna funkcija ${code("all")} pita da li <b>svaka</b> vrednost u podstablu ispunjava neki uslov. Za levo podstablo je uslov „manje od ovog čvora“, a za desno „veće od ovog čvora“.</p>
        <p>To je ${concept("gruba-sila", "gruba sila")}: ništa se ne pamti između dva čvora, pa se isti posao ponavlja.</p>`],
      ["Zašto je tačno", `
        <p>Funkcija ${code("valid")} proverava tačno ono što definicija traži za jedan čvor, a zatim poziva samu sebe za oba deteta. Tako definicija bude proverena za svaki čvor stabla.</p>`],
      ["Zašto nije dovoljno uporediti decu", `
        <p>Kad bi umesto ${code("all(&node.left, ...)")} stajalo samo poređenje sa levim detetom, početni primer bi prošao kao ispravan. Razlika između ispravnog i pogrešnog koda je samo u tome koliko daleko se gleda.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²) u najgorem slučaju.</b> Čvor se poredi sa svakim svojim pretkom. Kod lanca od 10.000 čvorova to je 9.999 + 9.998 + ... + 1, dakle blizu 50 miliona poređenja.</p>
        <p>Kad je stablo uravnoteženo, predaka je oko 13, pa je ukupno O(n log n). Zato ovo rešenje na slučajnom stablu izgleda podnošljivo, a na lancu ne.</p>
        <p><b>Memorija, O(h)</b>, za otvorene pozive.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Uslov se prosleđuje kao zatvorenje, ${code("&|x| x < val")}. Parametar tipa ${code("&impl Fn(i32) -> bool")} prima bilo koju takvu funkciju. Vidi ${concept("impl-fn", "impl Fn")}.</li>
        <li>Prosleđuje se referenca na zatvorenje, jer ga oba unutrašnja poziva koriste.</li>
        <li>${code("&&")} ne računa desnu stranu ako je leva ${code("false")}, pa se od prve greške ne ide dalje.</li>
        <li>Čvor se samo pozajmljuje, pa nema nijednog ${code("clone")}. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li></ul>`],
    ],
  };

  // ---------- 2. spisak ----------
  const sorted = {
    id: "spisak", tab: "2. Spisak", name: "Spisak po redu", file: "sorted_list", title: "Da li obilazak daje rastući niz?", height: 385,
    time: "O(n)", space: "O(n)",
    lead: "Vrednosti se prepišu redom levo, čvor, desno. Pitanje o stablu tada postaje pitanje o nizu: da li je svaki broj manji od sledećeg?",
    pro: "Dva odvojena, jednostavna koraka", con: "Prepiše se celo stablo i kad je greška na samom početku",
    why: [["Prednost", "Drugi deo je jedan red koji radi nad običnim nizom."], ["Mana", "Pamti sve vrednosti, a potrebna je samo poslednja."]],
    frames({ root }) {
      const { val, order } = index(root), f = [], n = order.length;
      f.push({ got: [], hl: ["let mut values = Vec::new();"], say: "Prvi korak samo prepisuje vrednosti. Redosled je levo podstablo, čvor, desno podstablo, kao u zadatku 94." });
      order.forEach((id, i) => f.push({ got: order.slice(0, i + 1), at: id, hl: ["values.push(node.val);"], say: i === 0 ? `Prvi je ${val[id]}, najlevlji čvor.` : i === n - 1 ? `Poslednji je ${val[id]}. Stablo više nije potrebno.` : `Sledeći po redu je ${val[id]}.` }));
      for (let i = 1; i < n; i++) {
        const a = val[order[i - 1]], b = val[order[i]], good = a < b, all = { got: order, pair: i, hl: ["values.windows(2).all(|pair| pair[0] < pair[1])"] };
        if (!good) { f.push({ ...all, bad: [order[i - 1], order[i]], answer: false, say: `${a} nije manje od ${b}, pa niz ne raste. ${verdictText(false, `odgovor je ${code("false")}.`)}` }); return f; }
        f.push({ ...all, look: [order[i - 1], order[i]], say: i === 1 ? `Drugi korak gleda susedne parove. ${a} je manje od ${b}, u redu je.` : `${a} < ${b}, u redu.` });
      }
      f.push({ got: order, all: true, answer: true, hl: ["values.windows(2).all(|pair| pair[0] < pair[1])"], say: n === 1 ? `Niz od jednog broja nema nijedan par, pa je odgovor ${code("true")}.` : `Svaki broj je manji od sledećeg. ${verdictText(true, `odgovor je ${code("true")}.`)}` });
      return f;
    },
    draw(f, { root }) {
      const { val, order } = index(root);
      return [...drawTree(root, look(f)), ...strip("v", 324, "values", f.got.map((i) => val[i]), order.length, { w: cellWidth(root), look: (i) => ({ state: f.all ? "found" : f.bad && (i === f.pair || i === f.pair - 1) ? "compare" : f.pair ? (i === f.pair || i === f.pair - 1 ? "active" : i < f.pair ? "found" : "idle") : i === f.got.length - 1 ? "active" : "idle" }) })];
    },
    article: [
      ["Ideja", `
        <p>${concept("obilazak-stabla", "Obilazak")} levo, čvor, desno pre svakog čvora zapiše sve što je levo od njega, a posle njega sve desno. Kod ispravnog stabla to znači: pre svakog broja stoje samo manji, a posle samo veći. Takav niz strogo raste.</p>`],
      ["Zašto važi i obrnuto", `
        <p>Pretpostavimo da niz strogo raste. Uzmi bilo koji čvor. Sve iz njegovog levog podstabla je u nizu ispred njega, dakle manje je. Sve iz desnog je iza, dakle veće. To je tačno pravilo, i važi za svaki čvor.</p>
        <p>Zato ova provera nije samo neophodna, nego i dovoljna.</p>`],
      ["Zašto su dovoljni susedni parovi", `
        <p>Ako je svaki broj manji od sledećeg, onda je manji i od svih posle njega, jer se poređenja nadovezuju. Nije potrebno porediti svaki sa svakim.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz kroz stablo i jedan kroz niz. Za 10.000 čvorova najviše 9.999 poređenja.</p>
        <p><b>Memorija, O(n).</b> Niz od 10.000 brojeva zauzima 40 kilobajta, a uz to je i rekurzija duboka O(h).</p>
        <p>Pri tom se uvek obiđe celo stablo. Ako je greška među prva dva čvora, prepisivanje ostatka je bilo uzalud.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("windows(2)")} daje svaka dva susedna elementa kao isečak, bez kopiranja. Vidi ${concept("windows", "windows")}.</li>
        <li>${code("all")} staje na prvom paru koji ne valja, a za niz bez parova vraća ${code("true")}. Vidi ${concept("any-i-all", "any i all")}.</li>
        <li>Postoji i ${code("is_sorted")}, ali on dozvoljava jednake susede. Ovde bi bio potreban ${code("is_sorted_by(|a, b| a < b)")}.</li></ul>`],
    ],
  };

  // ---------- 3. prethodna vrednost ----------
  const previous = {
    id: "prethodni", tab: "3. Prethodna", name: "Prethodna vrednost", file: "previous_value", title: "Od celog niza treba samo poslednji", height: 385,
    time: "O(n)", space: "O(h)",
    lead: "Isti obilazak, ali bez spiska. Svaki čvor se uporedi sa onim koji je obiđen neposredno pre njega, i staje se na prvoj grešci.",
    pro: "Staje čim naiđe na grešku i ne čuva vrednosti", con: "Promenljiva koju svi pozivi dele teže se prati od parametara",
    why: [["Prednost", "Od drugog rešenja razlikuje se samo po tome što ne pamti nepotrebno."], ["Mana", "Do prve vrednosti se stiže tek na dnu, pa se greška pri vrhu kasno vidi."]],
    frames({ root }) {
      const { by, val, order } = index(root), f = [];
      f.push({ prev: null, hl: ["grows(&root, &mut None)"], say: `${code("previous")} je na početku ${code("None")}: pre prvog čvora nema nikoga. To je bolje od nekog vrlo malog broja, jer i najmanji ${code("i32")} sme da stoji u stablu.` });
      for (let i = 0; i < order.length; i++) {
        const b = val[order[i]], a = i ? val[order[i - 1]] : null, n = by[order[i]];
        const o = { prev: a, now: b, at: order[i], ok: order.slice(0, i), look: i ? [order[i - 1]] : [], hl: ["&& previous.replace(node.val).is_none_or(|p| p < node.val)"] };
        if (i && a >= b) { f.push({ ...o, at: null, bad: [order[i - 1], order[i]], answer: false, say: `Prethodni je ${a}, a ovaj ${b}, dakle nije veći. ${verdictText(false, `odgovor je ${code("false")}. Obiđeno je ${i + 1} od ${order.length} čvorova, i dalje se ne ide.`)}` }); return f; }
        f.push({ ...o, say: i === 0 ? `Prvi je ${b}, do kog se stiglo idući stalno levo. Prethodnog nema, pa je u redu, a ${b} postaje prethodni.` : i === 1 ? `Na redu je ${b}. Veći je od prethodnog, ${a}. ${code("replace")} u istom potezu upiše ${b} i vrati ${a} za poređenje.` : `${a} < ${b}, u redu${n.left ? `. Prethodni je ovde najveći u levom podstablu, pa jedno poređenje potvrdi celu tu stranu` : ""}.` });
      }
      f.push({ prev: val[order.at(-1)], ok: order, all: true, answer: true, hl: ["grows(&root, &mut None)"], say: verdictText(true, `svaki čvor je veći od prethodnog, pa je odgovor ${code("true")}.`) });
      return f;
    },
    draw(f, { root }) {
      const bad = !!f.bad, cells = [["previous", f.prev ?? "None"], ["čvor", f.now ?? ""]];
      return [...drawTree(root, look(f)), ...cells.flatMap(([t, v], i) => [mark.text("h" + i, W / 2 + (i ? 70 : -70), 314, t, { anchor: "middle", cls: "label", size: 14 }), mark.cell("p" + i, W / 2 + (i ? 70 : -70) - 55, 324, 110, 38, v, { size: 16, state: bad ? "compare" : i && f.now != null ? "active" : "idle" })]),
        mark.text("sign", W / 2, 349, f.now == null || f.prev == null ? "" : bad ? "≥" : "<", { anchor: "middle", cls: "strong", size: 20 })];
    },
    article: [
      ["Ideja", `
        <p>U drugom rešenju se posle prepisivanja porede samo susedi. Kad vrednost stigne na red, od svih ranijih je, dakle, potrebna samo poslednja. Ostale ne moraju ni da se čuvaju.</p>`],
      ["Zašto je jedno poređenje dovoljno", `
        <p>Kad je čvor na redu, celo levo podstablo je već provereno i raste. Prethodna vrednost je zato <b>najveća</b> od svih na levoj strani. Ako je čvor veći od nje, veći je od svih.</p>
        <p>Isto važi i preko granica podstabla: prvi čvor desnog podstabla se poredi sa čvorom iznad. Tako se u početnom primeru uhvati četvorka, iako joj petica nije roditelj.</p>`],
      ["Rani izlaz", `
        <p>Svaki poziv vraća da li je sve do tada u redu, a ${code("&&")} preskače ostatak čim jedan vrati ${code("false")}. Od mesta greške se zato do korena stiže bez ijedne nove provere.</p>
        <p>Obilazak, ipak, kreće od najlevljeg čvora. Greška među najmanjim vrednostima se nađe odmah, a ona među najvećima tek na kraju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom, sa po jednim poređenjem.</p>
        <p><b>Memorija, O(h)</b>, za otvorene pozive, i jedna vrednost. Za uravnoteženo stablo od 10.000 čvorova to je 14 poziva, a za lanac 10.000.</p>`],
      ["Zamke", `
        <ul><li><b>Početna vrednost.</b> Često se vidi ${code("previous = i32::MIN")}. Tada stablo sa jednim čvorom ${code("-2147483648")} bude proglašeno neispravnim. ${code("Option")} nema taj problem.</li>
        <li><b>Kopija umesto deljenja.</b> Kad bi se ${code("previous")} prosleđivao kao vrednost, izmena iz levog podstabla se ne bi videla iznad. Mora ${code("&mut")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("replace")} nad ${code("Option")} upiše novu vrednost, a vrati staru. Tako jedan red i poredi i pamti. Vidi ${concept("option-replace", "Option::replace")}.</li>
        <li>${code("is_none_or")} je tačno kad vrednosti nema ili kad ispunjava uslov. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and i is_none_or")}.</li></ul>`],
    ],
  };

  // ---------- 4. granice ----------
  const inf = (x) => (x === -Infinity ? "−∞" : x === Infinity ? "+∞" : x);
  const bounds = {
    id: "granice", tab: "4. Granice", name: "Granice odozgo", file: "bounds", title: "Svaki čvor zna u kom intervalu sme da bude", height: 385, best: true, technique: ["Depth-first search", "Recursion"],
    time: "O(n)", space: "O(h)",
    lead: "Koren sme da bude bilo šta. Svaki korak levo spušta gornju granicu, a svaki korak desno podiže donju. Čvor se poredi samo sa te dve.",
    pro: "Svaki čvor se proveri čim se do njega dođe, sa dva poređenja", con: "Granice moraju da budu šireg tipa od samih vrednosti",
    why: [["Prednost", "Dve granice zamenjuju poređenje sa svim precima."], ["Mana", `Sa ${code("i32")} umesto ${code("i64")} bi pogrešilo na krajevima tipa.`]],
    frames({ root }) {
      const f = [], ok = [];
      f.push({ ok: [], lo: -Infinity, hi: Infinity, hl: ["valid(&root, i64::MIN, i64::MAX)"], say: "Iznad korena nema nikoga, pa nema ni granica. U kodu su to krajevi tipa <code>i64</code>, koji su izvan svega što u čvoru može da stoji." });
      let lefts = 0, rights = 0;
      const valid = (n, lo, hi, side, up) => {
        if (!n) return true;
        const good = lo < n.val && n.val < hi, o = { at: n.id, lo, hi, now: n.val };
        const how = !side ? `Koren je ${n.val}, i sme da bude bilo šta.` : side < 0 ? (lefts++ ? `Levo od ${up}: gornja granica je ${up}.` : `Korak levo od ${up}: sve ispod mora da bude manje od ${up}, pa je to nova gornja granica. Donja ostaje kakva je bila.`) : rights++ ? `Desno od ${up}: donja granica je ${up}.` : `Korak desno od ${up}: sve ispod mora da bude veće od ${up}, pa je to nova donja granica. Gornja ostaje ona od ranije, ${inf(hi)}.`;
        const line = !side ? [] : [side < 0 ? "&& valid(&node.left, low, val)" : "&& valid(&node.right, val, high)"];
        if (!good) {
          const from = tree.inorder(root).find((k) => k.val === (n.val <= lo ? lo : hi) && k !== n && below(k).includes(n.id));
          f.push({ ...o, at: null, ok: [...ok], bad: [n.id, from.id], answer: false, hl: [n.val <= lo ? "low < val" : "&& val < high", ...line], say: `${how} Čvor ${n.val} nije ${n.val <= lo ? `veći od ${lo}` : `manji od ${hi}`}. ${from.val !== up ? `Tu granicu nije postavio roditelj ${up}, nego čvor iznad njega. ` : ""}${verdictText(false, `odgovor je ${code("false")}.`)}` });
          return false;
        }
        ok.push(n.id);
        f.push({ ...o, ok: [...ok], hl: ["low < val", "&& val < high", ...line], say: `${how}${side ? ` ${n.val} je unutar granica.` : ""}` });
        return valid(n.left, lo, n.val, -1, n.val) && valid(n.right, n.val, hi, 1, n.val);
      };
      if (valid(root, -Infinity, Infinity)) f.push({ ok: [...ok], all: true, answer: true, hl: ["valid(&root, i64::MIN, i64::MAX)"], say: verdictText(true, `svaki čvor je unutar svojih granica, pa je odgovor ${code("true")}.`) });
      return f;
    },
    draw(f, { root }) {
      const bad = !!f.bad, low = bad && f.now <= f.lo, high = bad && !low, cells = f.lo == null ? [] : [["low", inf(f.lo), low], ["čvor", f.now ?? "", bad], ["high", inf(f.hi), high]];
      return [...drawTree(root, look(f)), ...cells.flatMap(([t, v, wrong], i) => { const x = W / 2 + (i - 1) * 136; return [mark.text("h" + i, x, 314, t, { anchor: "middle", cls: "label", size: 14 }), mark.cell("p" + i, x - 50, 324, 100, 38, v, { size: 16, state: wrong ? "compare" : i === 1 && f.now != null ? "active" : "idle" })]; }),
        ...(cells.length && f.now != null ? [mark.text("s0", W / 2 - 68, 349, low ? "≥" : "<", { anchor: "middle", cls: "strong", size: 20 }), mark.text("s1", W / 2 + 68, 349, high ? "≥" : "<", { anchor: "middle", cls: "strong", size: 20 })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Prvo rešenje svaki čvor poredi sa svim njegovim precima, i to svakog puta iz početka. Ali od svih predaka su važna samo dva: <b>najveći</b> od onih od kojih se otišlo desno i <b>najmanji</b> od onih od kojih se otišlo levo. Ostali su blaži, pa su time već zadovoljeni.</p>
        <p>Ta dva broja su granice. Prenose se naniže kao parametri, i u svakom koraku se menja samo jedan.</p>`],
      ["Zašto je tačno", `
        <p>Vrednost ${code("low")} je uvek poslednji predak od kog se otišlo desno. Pošto je i on sam prošao proveru, veći je od svih ranijih takvih predaka. Zato je ${code("low < val")} isto što i poređenje sa svakim od njih. Za ${code("high")} važi isto, samo obrnuto.</p>
        <p>Obrnuto, ako je stablo ispravno, svaki čvor je veći od predaka kojima je desno i manji od onih kojima je levo, pa nijedna provera ne može da padne.</p>`],
      ["Zašto i64", `
        <p>Granica mora da kaže i „nema granice“. U tipu ${code("i32")} za to nema slobodnog broja: čvor sme da bude i ${code("i32::MIN")} i ${code("i32::MAX")}. Ko ipak upotrebi ${code("i32::MAX")} kao gornju granicu, stablo sa jednim čvorom 2147483647 proglasi neispravnim.</p>
        <p>Drugo rešenje istog problema je ${code("Option<i32>")}. Radi jednako dobro, ali svako poređenje tada mora prvo da pita da li granica postoji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom, sa najviše dva poređenja. Za 10.000 čvorova najviše 20.000, prema 50 miliona u prvom rešenju na lancu.</p>
        <p><b>Memorija, O(h)</b>, za otvorene pozive. Na lancu od 10.000 čvorova to je 10.000 poziva, što staje u uobičajeni stek. Test to proverava na obe strane.</p>`],
      ["Zamke", `
        <ul><li><b>Samo jedna granica.</b> Pri koraku levo menja se gornja, ali donja mora da se prenese dalje. Ko je zaboravi, ne vidi grešku iz početnog primera.</li>
        <li><b>Poređenje sa jednakošću.</b> Granice su isključene. Sa ${code("<=")} bi prošlo stablo ${code("2, 2")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("i64::from(node.val)")} je pretvaranje koje ne može da izgubi podatak, za razliku od ${code("as")}. Vidi ${concept("i64-from", "i64::from")}.</li>
        <li>Ceo odgovor je jedan logički izraz. ${code("&&")} čuva redosled: prvo čvor, pa levo, pa desno, i staje na prvoj grešci.</li>
        <li>Pozajmica ${code("node.borrow()")} traje do kraja poziva. Čvorovi ispod imaju svoje, pa se ne sudaraju. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 98, title: "Validate Binary Search Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/validate-binary-search-tree/",
    meta: {
      date: "2026-12-13",
      card: "stablo",
      summary: "Da li je binarno stablo ispravno stablo pretrage: levo od svakog čvora sve manje, a desno sve veće?",
      topics: ["Binary tree", "Binary search tree", "Recursion"],
      techniques: ["Brute force", "Tree traversal", "Depth-first search", "Recursion"],
      structures: ["Binary tree"],
      rust: ["any and all", "borrow and borrow_mut", "i32::MIN and i32::MAX", "i64::from", "impl Fn", "is_some_and and is_none_or", "let else", "Option::replace", "Rc and RefCell", "windows"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 42 }],
      presets: [
        { label: "Greška kod unuka", values: { t: "10, 5, 15, 2, 8, 12, 20, null, null, 4, 9" } },
        { label: "Ispravno stablo", values: { t: "10, 5, 15, 2, 8, 12, 20, null, null, 6, 9" } },
        { label: "LeetCode 1", values: { t: "2, 1, 3" } },
        { label: "LeetCode 2", values: { t: "5, 1, 4, null, null, 3, 6" } },
        { label: "Jednake vrednosti", values: { t: "2, 2" } },
        { label: "Krajevi tipa i32", values: { t: "0, -2147483648, 2147483647" } },
        { label: "Samo najveći i32", values: { t: "2147483647" } },
        { label: "Lanac, greška na dnu", values: { t: "1, null, 3, null, 5, null, 7, null, 6" } },
      ],
      parse: (q) => ({ root: parseTree(q.t, MIN, MAX, 1) }),
      random(rnd) {
        const values = Array.from({ length: 1 + Math.floor(rnd() * 11) }, () => Math.floor(rnd() * 60)).sort((a, b) => a - b);
        const unique = rnd() < 0.7 ? [...new Set(values)] : values;
        if (rnd() < 0.5) { const i = Math.floor(rnd() * unique.length), j = Math.floor(rnd() * unique.length); [unique[i], unique[j]] = [unique[j], unique[i]]; }
        return { root: tree.parse(tree.format(grow(unique, rnd))) };
      },
      /** Nezavisno od scena: svako podstablo vrati svoj najmanji i najveći broj. */
      valid({ root }, ans) {
        const range = (n) => {
          if (!n) return [Infinity, -Infinity, true];
          const [a, b, x] = range(n.left), [c, d, y] = range(n.right);
          return [Math.min(a, n.val), Math.max(d, n.val), x && y && b < n.val && n.val < c];
        };
        return ans === range(root)[2];
      },
    },
    scenes: [task, subtrees, sorted, previous, bounds],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000],
      layouts: [["valid", "ispravno stablo"], ["chain", "ispravan lanac"], ["broken", "dve vrednosti zamenjene"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačije stablo. Pravljenje i oslobađanje stabla se ne mere. Pregled podstabala na lancu nije meren za 10.000 čvorova, jer bi trajao predugo.",
      verdictTitle: "Izabrano: granice odozgo",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); }, us = (v) => num(v < 1e5 ? Math.round(v / 100) / 10 : Math.round(v / 1000));
        const v = at("valid", 10000), c = at("chain", 3000), b = at("broken", 10000), names = { check_subtrees: "pregled podstabala", sorted_list: "spisak", previous_value: "prethodna vrednost" }, kinds = { valid: "ispravno stablo", chain: "lanac", broken: "zamenjene vrednosti" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r.bounds * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${num(Math.round(r[s]))} prema ${num(Math.round(r.bounds))} ns`)));
        const gap = Math.max(...Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r.n >= 100).map((r) => Math.abs(r.previous_value / r.bounds - 1))));
        return `<p>Ispravno stablo od 10.000 čvorova proveri za ${us(v.bounds)} µs. Jedan prolaz, rani izlaz i samo memorija za otvorene pozive: to ispunjavaju i granice i prethodna vrednost. Izabrane su granice, jer svaki poziv zavisi samo od svojih parametara, a ne od promenljive koju menjaju svi.</p>
        <ul><li><b>Zašto ne prethodna vrednost:</b> ista složenost i skoro ista brzina. Od 100 čvorova naviše se dva rešenja nigde ne razlikuju za više od ${num(Math.ceil(gap * 100))}&nbsp;%. Za ispravno stablo od 10.000 čvorova je odnos ${us(v.previous_value)} prema ${us(v.bounds)} µs, a kad greška postoji ${us(b.previous_value)} prema ${us(b.bounds)} µs. Pošto je razlika mala, jednako je važno i to što je kod sa granicama jednostavniji.</li>
        <li><b>Zašto ne spisak:</b> za ispravno stablo je ${x(v.sorted_list, v.bounds)} puta sporiji, zbog prepisivanja. Kad greška postoji, ${x(b.sorted_list, b.bounds)} puta, jer uvek obiđe sve čvorove.</li>
        <li><b>Zašto ne pregled podstabala:</b> na lancu od 3.000 čvorova traje ${us(c.check_subtrees)} µs, prema ${us(c.bounds)} µs. To je ${x(c.check_subtrees, c.bounds)} puta više, i odnos raste sa dubinom.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Dva pogleda na isto pravilo", `
          <table><thead><tr><th>rešenje</th><th>s čim se čvor poredi</th><th>kada se čvor proverava</th></tr></thead><tbody>
          <tr><td>pregled podstabala</td><td>sa svakim pretkom posebno</td><td>više puta</td></tr>
          <tr><td>spisak</td><td>sa susedom u nizu</td><td>tek kad je sve prepisano</td></tr>
          <tr><td>prethodna vrednost</td><td>sa najvećim od manjih</td><td>kad se završi levo podstablo</td></tr>
          <tr><td>granice</td><td>sa dva najbliža pretka po vrednosti</td><td>odmah pri dolasku</td></tr></tbody></table>
          <p>Granice gledaju odozgo, a obilazak sleva nadesno. Nijedan pogled nije jači od drugog, i oba hvataju tačno ista neispravna stabla.</p>`],
        ["Gde je greška, tamo je i razlika", `
          <p>Granice nađu grešku koja je blizu korena posle nekoliko čvorova. Prethodna vrednost za to mora prvo da siđe levo i da obiđe sve manje vrednosti. Obrnuto je za grešku duboko levo: nju obilazak vidi među prvima.</p>
          <p>Kad je mesto greške nasumično, ta dva slučaja se u proseku skoro izjednače. U merenju granicama ostane mala prednost, jer uz put ne pamte prethodnu vrednost.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Samo da ili ne:</b> granice.</li>
          <li><b>Traži se i nešto o uređenom redosledu</b>, kao k-ti najmanji ili najmanja razlika: prethodna vrednost, jer vrednosti već dolaze redom.</li>
          <li><b>Treba popraviti stablo:</b> isti obilazak, u zadatku <a href="../leetcode_0099_recover_bst/index.html">99</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Obilazak sa sopstvenim stekom.</b> Isto što i prethodna vrednost, samo bez rekurzije. Kako izgleda, vidi se u zadatku <a href="../leetcode_0094_inorder_traversal/index.html#stek">94</a>. Potreban je tek za mnogo dublja stabla.</li>
          <li><b>Morisov obilazak.</b> Memorija O(1), ali ne sme da stane na prvoj grešci, jer bi u stablu ostale niti. Ista zamena za isti obilazak.</li>
          <li><b>Najmanji i najveći iz podstabla.</b> Svaki poziv vrati oba, a roditelj poredi. Takođe O(n), ali odozdo naviše, pa se greška pri vrhu vidi tek na kraju. Tako radi nezavisna provera na ovoj stranici.</li>
          <li><b>Granice kao Option.</b> Varijanta izabranog rešenja, opisana uz njega.</li></ul>`],
      ],
    },
  });
})();
