// Flatten Nested List Iterator: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbersText = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const show = (v) => String(v).replaceAll("-", "−");

  // ---------- račun ----------
  const MAX_ITEMS = 14, MAX_DEPTH = 4, MAX_COLUMNS = 10, MAX_TEXT = 48;
  /** Stavka je { id, val } ili { id, kids }. Spoljni spisak je na dubini 0, a njegove stavke na dubini 1. */
  function parse(text) {
    const t = text.replace(/−/g, "-").replace(/\s/g, "");
    if (!/^\[.*\]$/.test(t)) throw new Error("spisak: zapis počinje sa [ i završava se sa ].");
    let i = 0, id = 0;
    const list = (depth) => {
      const n = { id: id++, depth, kids: [] };
      i++;
      while (t[i] !== "]") {
        if (n.kids.length) { if (t[i] !== ",") throw new Error("spisak: između stavki ide zarez, i svaka zagrada mora da se zatvori."); i++; }
        if (t[i] === "[") n.kids.push(list(depth + 1));
        else {
          const m = /^-?\d{1,4}/.exec(t.slice(i));
          if (!m) throw new Error("spisak: stavka je ceo broj ili nov spisak u zagradama.");
          n.kids.push({ id: id++, depth: depth + 1, val: Number(m[0]) || 0 });
          i += m[0].length;
        }
      }
      i++;
      return n;
    };
    const root = list(0);
    if (i !== t.length) throw new Error("spisak: iza poslednje zagrade ne sme da stoji ništa.");
    return root;
  }
  const isList = (n) => n.kids != null;
  const format = (n) => (isList(n) ? `[${n.kids.map(format).join(",")}]` : String(n.val));
  const all = (n) => [n, ...(n.kids ?? []).flatMap(all)];
  const numbers = (root) => all(root).filter((n) => !isList(n));
  const columns = (n) => (n.kids?.length ? n.kids.reduce((s, k) => s + columns(k), 0) : 1);
  const textOf = (n) => show(format(n));
  const depthOf = (root) => Math.max(...all(root).map((n) => n.depth));

  // ---------- crtanje ----------
  const TOP = 56, ROW = 50, BW = 46, BH = 30, STATE = 300, OUT = 362, HEIGHT = 420, X0 = 96;
  /** Broj ili prazan spisak zauzme jednu kolonu, a spisak stoji iznad sredine svojih stavki. */
  function place(root) {
    const step = Math.min(66, 700 / columns(root)), left = (W - step * columns(root)) / 2, at = new Map();
    let next = 0;
    const go = (n) => { if (n.kids?.length) { n.kids.forEach(go); at.set(n.id, (at.get(n.kids[0].id) + at.get(n.kids.at(-1).id)) / 2); } else at.set(n.id, left + step * (next++ + 0.5)); };
    go(root);
    return at;
  }
  /** Kutije jedna do druge, svaka široka koliko joj je tekst. */
  function row(key, y, items) {
    let x = X0;
    return items.map(({ id, text, state }) => { const w = Math.max(30, text.length * 7.8 + 12), m = mark.cell(key + id, x, y, w, 32, text, { size: 13, state }); x += w + 4; return m; });
  }
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  /** f.look boji stavke, f.boxes je stanje iteratora ({ id, text, state }), f.out su vraćeni brojevi. */
  function draw(f, { root }) {
    const at = place(root), y = (n) => TOP + n.depth * ROW, m = [mark.text("head", W / 2, 20, f.head, { anchor: "middle", cls: f.done ? "strong" : "", size: 15 })];
    for (const n of all(root)) for (const k of n.kids ?? []) m.push(mark.link("e" + k.id, at.get(n.id), y(n) + BH / 2, at.get(k.id), y(k) - BH / 2));
    for (const n of all(root)) m.push(mark.cell("n" + n.id, at.get(n.id) - BW / 2, y(n) - BH / 2, BW, BH, isList(n) ? "[ ]" : show(n.val), { round: !isList(n), size: 15, state: f.look?.[n.id] ?? "idle" }));
    if (f.boxes) m.push(label("bl", X0, STATE - 9, f.name), ...row("b", STATE, f.boxes), ...(f.boxes.length ? [] : [label("be", X0, STATE + 21, "prazno")]));
    m.push(label("ol", 12, OUT + 21, "vraćeno"), ...f.out.map((v, i) => mark.cell("o" + i, X0 + i * 50, OUT, 46, 32, show(v), { size: 14, state: f.done ? "found" : i === f.out.length - 1 && f.returned ? "active" : "seen" })));
    if ("waiting" in f) m.push(mark.cell("w", 640, OUT, 100, 32, f.waiting == null ? "None" : `Some(${show(f.waiting)})`, { size: 13, sub: "waiting", state: f.waiting == null ? "ghost" : "compare" }));
    return m;
  }
  const paint = (...groups) => Object.fromEntries(groups.flatMap(([list, state]) => list.map((n) => [n.id, state])));
  const closing = (left) => (left ? `Program je tražio samo ${numbersText(left.taken)}` : "");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Brojevi redom, kao da zagrada nema", height: HEIGHT,
    lead: "Stavka spiska je broj ili nov spisak. Napravi iterator koji vraća samo brojeve, redom kojim su zapisani: <code>next()</code> daje sledeći, a <code>has_next()</code> kaže da li ga ima.",
    frames({ root, take }) {
      const f = [], nums = numbers(root), taken = nums.slice(0, take), hollow = all(root).slice(1).filter((n) => isList(n) && !numbers(n).length);
      f.push({ out: [], head: textOf(root), say: `Gore je zapis, a ispod njega isti spisak kao stablo: kutija je spisak, a krug je broj. Ispod svake kutije je ono što je u njoj.` });
      f.push({ out: [], look: paint([nums, "active"]), head: "vraćaju se samo krugovi, sleva nadesno", say: nums.length ? `Ukupno ${plural(nums.length, "je", "su", "je")} ${numbersText(nums.length)}. Dubina za redosled nije važna: brojevi idu onako kako stoje u zapisu.` : "Ovde nema nijednog broja, pa iterator nema šta da vrati." });
      if (hollow.length) f.push({ out: [], look: paint([hollow, "compare"]), head: "spiskovi bez ijednog broja", say: `Označeni spiskovi nemaju nijedan broj. „Ima još stavki“ zato <b>nije isto</b> što i „ima još brojeva“, i ${code("has_next()")} mora da zaviri dublje pre nego što odgovori.` });
      taken.forEach((n, i) => f.push({ out: taken.slice(0, i + 1).map((k) => k.val), returned: true, look: paint([taken.slice(0, i), "seen"], [[n], "active"]), head: `next() → ${show(n.val)}`, say: i ? `Sledeći je ${show(n.val)}.` : `Prvi poziv vraća ${show(n.val)}. Iterator posle toga mora da zapamti gde je stao, jer sledeći poziv dolazi kad program to poželi.` }));
      const rest = nums.length - taken.length;
      f.push({ out: taken.map((n) => n.val), done: true, answer: taken.map((n) => n.val), look: paint([taken, "found"]), head: rest ? "dalje niko nije pitao" : "has_next() → false", say: rest ? `Program je uzeo ${numbersText(taken.length)} i stao, a ${plural(rest, "ostao je još", "ostala su još", "ostalo je još")} ${rest}. Rešenja se razlikuju baš po tome <b>koliko su posla dotle uradila</b>.` : `Brojeva više nema. Rešenja se razlikuju po tome kada otvaraju spiskove, i šta za to vreme pamte.` });
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ${code("NestedIterator")} dobije spisak, a svaka njegova stavka je broj ili opet takav spisak. Spolja treba da izgleda kao običan niz brojeva.</p>
        <pre>[[1,1],2,[1,1]]   ->  1, 1, 2, 1, 1
[1,[4,[6]]]       ->  1, 4, 6</pre>
        <p>Provera na LeetCode-u zove ${code("has_next()")}, pa ${code("next()")}, i tako do kraja.</p>`],
      ["Šta se zna o ulazu", `
        <ul><li>Spoljni spisak ima od 1 do 500 stavki.</li>
        <li>Brojevi su od −10⁶ do 10⁶.</li>
        <li>Najveća dubina u tekstu zadatka nije navedena. Rešenje koje ne zavisi od nje je zato sigurnije.</li></ul>`],
      ["Tip u Rustu", `
        <pre>pub enum NestedInteger {
    Int(i32),
    List(Vec&lt;NestedInteger&gt;),
}</pre>
        <p>Isti ${concept("enum", "enum")} je i u zadatku ${problem("0339", "nested_list_weight_sum", "zadatak", "339")}. Tamo se spisak obilazi odjednom, i rezultat je jedan broj. Ovde obilazak mora da <b>stane posle svakog broja</b> i da se posle nastavi, a u tome je cela težina.</p>`],
      ["Zamke", `
        <ul><li><b>Prazni spiskovi.</b> Za ${code("[[],[[]]]")} odgovor ${code("has_next()")} je odmah ${code("false")}, iako spoljni spisak ima dve stavke.</li>
        <li><b>${code("has_next()")} dvaput zaredom.</b> Pitanje ne sme da potroši broj. Ako ga je pri traženju izvadilo iz spiska, mora i da ga sačuva.</li>
        <li><b>${code("next()")} bez pitanja.</b> Ko zna da brojeva ima, sme da zove samo ${code("next()")}, i dobije isti redosled.</li></ul>`],
      ["Rust i samo čitanje", `
        <p>${code("has_next()")} deluje kao obično pitanje, a u oba rešenja sa stekom otvara spiskove, dakle menja strukturu. Zato traži ${code("&mut self")}. Šablon na LeetCode-u ume da ponudi ${code("&self")}; tu se samo dopiše ${code("mut")}.</p>`],
    ],
  };

  // ---------- 1. sve unapred ----------
  const copyAll = {
    id: "jedan_niz", tab: "1. Sve u jedan niz", name: "Sve u jedan niz", file: "flat_copy", technique: ["Auxiliary array", "Recursion"], title: "Prepiši brojeve, pa zaboravi na spiskove", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Konstruktor rekurzijom prođe kroz ceo spisak i sve brojeve složi u niz. Posle toga su <code>next</code> i <code>has_next</code> čitanje niza.",
    pro: "Najkraće, i kad se čita sve iz plitkih spiskova sa mnogo brojeva, najbrže", con: "Ceo posao uradi pre prvog pitanja, a rekurzija ide duboko koliko i spisak",
    why: [["Prednost", "Posle konstruktora nema nijednog posebnog slučaja."], ["Mana", "Ko uzme pet brojeva, platio je prepisivanje svih."]],
    frames({ root, take }) {
      const f = [], done = [], open = [], values = [], total = numbers(root).length;
      const boxes = (k) => values.map((n, i) => ({ id: n.id, text: show(n.val), state: i < k ? "seen" : "idle" })), told = {};
      const snap = (o, extra = []) => f.push({ out: [], name: "values, prepisani brojevi", boxes: boxes(0), look: paint([done, "seen"], [open, "compare"], ...extra), head: "NestedIterator::new", ...o });
      const go = (n) => {
        open.push(n);
        if (n === root) snap({ hl: ["collect(nested_list, &mut values);"], say: "Konstruktor odmah kreće kroz ceo spisak, iako još niko nije tražio nijedan broj." });
        else snap({ hl: ["NestedInteger::List(inner) => collect(inner, values),"], say: !n.kids.length ? "Prazan spisak: poziv se otvori i odmah završi, a u niz ne dođe ništa." : told.open ? "Opet spisak, dakle opet nov poziv." : `Stavka je spisak, pa ga obrađuje nov poziv. Upisuje u isti niz, i red brojeva ostaje kao u zapisu.` });
        if (n !== root && n.kids.length) told.open = true;
        for (const k of n.kids) {
          if (isList(k)) { go(k); continue; }
          values.push(k); done.push(k);
          snap({ hl: ["NestedInteger::Int(number) => values.push(number),"], say: `Broj ${show(k.val)} ide na kraj niza.` }, [[[k], "active"]]);
        }
        open.pop(); done.push(n);
      };
      go(root);
      f.push({ out: [], name: "values, prepisani brojevi", boxes: boxes(0), look: paint([all(root), "seen"]), head: "konstruktor je gotov", hl: ["NestedIterator { values, next: 0 }"], say: `U nizu ${plural(total, "je", "su", "je")} ${numbersText(total)}, a spiskovi više ne postoje. <b>Tek sada stiže prvo pitanje.</b>` });
      const out = [];
      for (let i = 0; i < Math.min(take, total); i++) {
        out.push(values[i].val);
        f.push({ out: [...out], returned: true, name: "values, prepisani brojevi", boxes: boxes(i + 1), look: paint([all(root), "seen"], [[values[i]], "active"]), head: `next() → ${show(values[i].val)}`, hl: ["let value = self.values[self.next];", "self.next += 1;"], say: i ? `Mesto ${i}: ${show(values[i].val)}.` : `${code("has_next()")} poredi mesto sa dužinom, a ${code("next()")} pročita ${show(values[i].val)} i pomeri se za jedan.` });
      }
      const rest = total - out.length;
      f.push({ out, done: true, answer: out, name: "values, prepisani brojevi", boxes: boxes(out.length), look: paint([all(root), "seen"], [values.slice(0, out.length), "found"]), head: rest ? "dalje niko nije pitao" : "has_next() → false", hl: ["self.next < self.values.len()"], say: rest ? `${closing({ taken: out.length })}, a prepisano ih je ${total}. Za ${rest} je posao bio uzaludan.` : `Mesto je jednako dužini niza, pa brojeva više nema. Uzeto je sve, i ništa nije prepisano uzalud.` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Iterator je težak zato što mora da stane na pola obilaska. Ovde se to izbegne: obilazak se završi odjednom, a rezultat sačuva u ${concept("pomocni-niz", "pomoćnom nizu")}. Isti potez je prvo rešenje i u zadacima ${problem("0173", "bst_iterator", "zadatak", "173")} i ${problem("0251", "flatten_2d_vector", "jedan_niz", "251")}.</p>`],
      ["Zašto je tačno", `<p>${concept("rekurzija", "Rekurzija")} obradi stavke jednog spiska redom. Kad naiđe na unutrašnji, ceo njegov sadržaj se dopiše pre nego što se pređe na sledeću stavku. To je baš redosled u zapisu.</p>`],
      ["Složenost", `<p>n je ukupan broj brojeva i spiskova. <b>Vreme, O(n)</b>, celo u konstruktoru; posle toga je svaki poziv O(1). <b>Memorija, O(n)</b>: po 4 bajta za svaki broj, i još po jedan otvoren poziv za svaki nivo.</p>`],
      ["Zamka: dubina", `<p>Svaki nivo troši deo ${code("stack")}-a programa. Za nekoliko hiljada nivoa to prolazi, a za sto hiljada program pada, i ta greška ne može da se uhvati. Testovi zato takav ulaz daju samo preostalim rešenjima.</p>`],
      ["Kada je dobar izbor", `<p>Kad se sigurno čitaju svi brojevi, i kad je bitno da ${code("has_next()")} radi preko obične reference. Niz uz to može da se čita više puta i sa bilo kog mesta, što iterator ne ume.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija ${code("collect")} prima ${code("Vec")}, a ne referencu: spisak je naš, i svaki njegov deo se oslobodi čim je pročitan.</li>
        <li>${code("&mut Vec<i32>")} ide kroz sve pozive. Kad bi svaki poziv vraćao sopstveni niz, brojevi iz dubine bi se prepisivali na svakom nivou.</li></ul>`],
    ],
  };

  // ---------- 2. stek stavki ----------
  const itemStack = {
    id: "stek_stavki", tab: "2. Stek stavki", name: "Stek stavki", file: "item_stack", technique: ["Depth-first search", "Lazy evaluation"], title: "Spisak na vrhu zameni njegovim sadržajem", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Na steku je sve što još nije vraćeno, a sledeća stavka je na vrhu. Ako je to spisak, skine se, a njegove stavke dođu na isto mesto, otpozadi, da prva opet bude na vrhu.",
    pro: "Kratko, bez rekurzije, i spisak se otvara tek kad stigne na vrh", con: "Otvaranje jednog spiska premešta sve njegove stavke, i one koje niko neće tražiti",
    why: [["Prednost", "Samo jedna struktura: na steku su i brojevi i spiskovi."], ["Mana", "Svaka stavka se jednom upiše na stek i jednom skine."]],
    frames({ root, take }) {
      const f = [], stack = [...root.kids].reverse(), opened = [root], returned = [], out = [], told = {};
      const snap = (o, extra = []) => f.push({ out: [...out], name: "stack, još nevraćeno; vrh je desno", boxes: stack.map((n, i) => ({ id: n.id, text: textOf(n), state: i === stack.length - 1 ? "compare" : "idle" })), look: paint([opened, "seen"], [returned, "seen"], [stack, "compare"], ...extra), ...o });
      f.push({ out: [], name: "stack, još nevraćeno; vrh je desno", boxes: [], look: paint([[root], "active"]), head: "NestedIterator::new", hl: ["let mut stack = nested_list;"], say: "Konstruktor dobije spoljni spisak. Od njegovih stavki nastaje stek." });
      snap({ head: "NestedIterator::new", hl: ["stack.reverse();"], say: `Stavke se okrenu, jer se sa steka uzima s kraja, a prva mora da izađe prva. Unutrašnji spiskovi nisu ni pogledani${stack.length > 1 ? ": svaki je i dalje jedna kutija" : ""}.` });
      let ended = false;
      while (out.length < take) {
        while (stack.length && isList(stack.at(-1))) {
          const top = stack.pop(); opened.push(top); stack.push(...[...top.kids].reverse());
          snap({ head: "has_next()", hl: ["self.stack.extend(inner.into_iter().rev());"], say: !top.kids.length ? "Na vrhu je prazan spisak. Skine se, a umesto njega ne dođe ništa." : told.open ? `Na vrhu je ${code(textOf(top))}: skine se, a dođu njegove stavke.` : `Na vrhu je spisak ${code(textOf(top))}, a pita se za broj. Skine se, i na njegovo mesto dođu njegove stavke, <b>otpozadi</b>, da ${top.kids.length > 1 ? "prva bude na vrhu" : "red ostane isti"}.` }, [[top.kids, "active"]]);
          if (top.kids.length) told.open = true;
        }
        if (!stack.length) { ended = true; break; }
        const n = stack.pop(); returned.push(n); out.push(n.val);
        snap({ returned: true, head: `has_next() → true, next() → ${show(n.val)}`, hl: ["!self.stack.is_empty()", "Some(NestedInteger::Int(number)) => number,"], say: told.next ? `Na vrhu je broj ${show(n.val)}, i on se vraća.` : `Sada je na vrhu broj, pa ${code("has_next()")} odgovara ${code("true")} i ništa ne skida. Tek ${code("next()")} skine ${show(n.val)} i vrati ga.` }, [[[n], "active"]]);
        told.next = true;
      }
      const left = stack.length;
      snap({ done: true, answer: out, head: ended ? "has_next() → false" : "dalje niko nije pitao", hl: ["stack: Vec<NestedInteger>,"], say: ended ? "Stek je prazan, dakle nema ni brojeva ni spiskova. Prazni spiskovi su nestali sami, bez posebne provere." : `${closing({ taken: out.length })}. ${left ? `Na steku ${plural(left, "je ostala", "su ostale", "je ostalo")} ${left} ${plural(left, "stavka", "stavke", "stavki")}${stack.some(isList) ? ", a spiskovi među njima nikad nisu otvoreni" : ""}.` : "Stek je prazan."}` }, [[returned, "found"]]);
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Rekurzija bi stavke obradila istim redom, ali ne ume da stane na pola. Ovde ono što rekurzija drži u otvorenim pozivima stoji u ${concept("stek", "steku")} koji je polje strukture. Zato obilazak može da čeka sledeći poziv koliko god treba.</p>`],
      ["Pravilo koje se čuva", `<p>Stek pročitan od vrha ka dnu je tačno ostatak zapisa koji još nije vraćen. Skidanje broja ga skrati za jedan. Zamena spiska njegovim sadržajem ukloni samo zagrade, a redosled brojeva ne dira.</p>`],
      ["Zašto petlja, a ne jedan if", `<p>Kad se spisak otvori, na vrh može da dođe opet spisak, kao kod ${code("[[[6]]]")}, ili sledeća stavka posle praznog. Otvara se dok na vrhu ne bude broj ili dok se stek ne isprazni.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> za ceo spisak: svaka stavka jednom dođe na stek i jednom ode. Jedan poziv ume da otvori mnogo spiskova, ali se to prosekom raspodeli na O(1). <b>Memorija, O(n)</b>: spisak sa 500 brojeva odmah stavi na stek svih 500.</p>`],
      ["Zašto se okreće", `<p>${code("Vec")} brzo dodaje i skida samo na kraju. Kad bi se stavke stavile redom, na vrhu bi bila poslednja, i brojevi bi izlazili unazad. Zaboravljen ${concept("rev", "rev")} se ne vidi na spiskovima sa po jednom stavkom, pa primer kao ${code("[1,[4],[[6]]]")} prolazi, a već ${code("[1,[4,6]]")} vrati 1, 6, 4.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("last()")} samo pozajmi stavku, a ${code("pop()")} je uzme. Prvo se gleda, pa tek onda skida, jer broj na vrhu mora da ostane.</li>
        <li>${concept("extend", "extend")} i ${concept("into-iter", "into_iter")} premeštaju stavke, po 24 bajta svaku, i ne kopiraju ono što je u unutrašnjim spiskovima.</li></ul>`],
    ],
  };

  // ---------- 3. stek otvorenih spiskova ----------
  const openLists = {
    id: "otvoreni_spiskovi", tab: "3. Otvoreni spiskovi", name: "Stek otvorenih spiskova", file: "open_lists", best: true, technique: ["Depth-first search", "Lazy evaluation"], title: "Za svaki nivo zapamti samo dokle se stiglo", height: HEIGHT,
    time: "O(n)", space: "O(d)",
    lead: "Čita se samo najdublji otvoren spisak, <code>current</code>. Kad se u njemu naiđe na nov spisak, dosadašnji ode na stek sa zapamćenim mestom, i nastavi se kad se unutrašnji završi.",
    pro: "Najmanje memorije, bez rekurzije, i ništa se ne radi pre nego što zatreba", con: "Kad se čita sve iz plitkih spiskova, sporije je od prepisivanja u niz",
    why: [["Zašto ovo", "Isto O(n) za sve brojeve, a pamti samo put do tekućeg mesta."], ["Ključ", "Na steku su iteratori, a ne stavke: svaki zna gde je stao."]],
    frames({ root, take }) {
      const f = [], open = [{ n: root, at: 0 }], closed = [], returned = [], out = [], told = {};
      let waiting = null;
      const rest = (x) => x.n.kids.slice(x.at).map(textOf).join(",") || "kraj";
      const snap = (o, extra = []) => f.push({ out: [...out], waiting, name: "nepročitan ostatak otvorenih spiskova; current je desno", boxes: open.map((x, i) => ({ id: x.n.id, text: rest(x), state: i === open.length - 1 ? "active" : "idle" })), look: paint([closed, "seen"], [returned, "seen"], [open.map((x) => x.n), "compare"], ...extra), ...o });
      snap({ head: "NestedIterator::new", hl: ["current: nested_list.into_iter(),"], say: "Konstruktor samo otvori spoljni spisak. U kutiji dole piše šta je u njemu još nepročitano, a to je zasad sve. <b>Nijedna stavka nije ni pogledana.</b>" });
      let ended = false;
      while (out.length < take) {
        for (;;) {
          const top = open.at(-1), item = top.n.kids[top.at];
          if (!item) {
            if (open.length === 1) { ended = true; break; }
            open.pop(); closed.push(top.n);
            snap({ head: "has_next()", hl: ["None => self.current = self.outer.pop()?,"], say: `${top.n.kids.length ? "Tekući spisak je pročitan do kraja" : "Tekući spisak je prazan"}. ${told.close ? "Nastavlja se onaj oko njega." : "Sa steka se vraća onaj oko njega, i nastavlja tamo gde je stao, a ne od početka."}` });
            told.close = true;
            continue;
          }
          top.at++;
          if (isList(item)) {
            open.push({ n: item, at: 0 });
            snap({ head: "has_next()", hl: ["let around = replace(&mut self.current, inner.into_iter());", "self.outer.push(around);"], say: told.open ? `Sledeća stavka je spisak ${code(textOf(item))}. On postaje tekući, a dosadašnji čeka.` : `Pita se za broj, a sledeća stavka je spisak ${code(textOf(item))}. On postaje tekući, a dosadašnji ide na stek i <b>pamti dokle je pročitan</b>.` });
            told.open = true;
            continue;
          }
          waiting = item.val;
          snap({ head: "has_next() → true", hl: ["Some(NestedInteger::Int(number)) => return Some(number),", "self.waiting = self.find();"], say: told.found ? `Nađen je broj ${show(item.val)}, i čeka u polju.` : `Nađen je broj ${show(item.val)}. Iz spiska je već izvađen, a ${code("has_next()")} sme samo da odgovori, pa broj sačeka u polju ${code("waiting")}.` }, [[[item], "active"]]);
          told.found = true;
          returned.push(item); out.push(item.val); waiting = null;
          snap({ returned: true, head: `next() → ${show(item.val)}`, hl: ["let found = self.waiting.take().or_else(|| self.find());"], say: told.next ? `${code("next()")} uzme ${show(item.val)} iz polja.` : `${code("next()")} uzme ${show(item.val)} iz polja i isprazni ga. Da ${code("has_next()")} nije pozvan, isto traženje bi pokrenuo ${code("next()")}.` }, [[[item], "active"]]);
          told.next = true;
          break;
        }
        if (ended) break;
      }
      const untouched = all(root).filter((n) => isList(n) && !closed.includes(n) && !open.some((x) => x.n === n)).length;
      snap({ done: true, answer: out, head: ended ? "has_next() → false" : "dalje niko nije pitao", hl: ended ? ["self.waiting.is_some()"] : ["outer: Vec<IntoIter<NestedInteger>>,"], say: ended ? "I spoljni spisak je pročitan do kraja, a na steku nema nikoga ko bi nastavio. Ponovljeno pitanje daje isti odgovor." : `${closing({ taken: out.length })}, i obilazak čeka baš na tom mestu. ${untouched ? `${untouched} ${plural(untouched, "spisak", "spiska", "spiskova")} ${plural(untouched, "nikad nije otvoren", "nikad nisu otvorena", "nikad nije otvoreno")}.` : "Svi spiskovi su ovde već bili potrebni."}` }, [[returned, "found"]]);
      return f;
    },
    draw,
    article: [
      ["Ideja", `<p>Kad se čita knjiga sa fusnotama, ne prepisuje se ostatak strane: stavi se prst na mesto i pročita fusnota. Ovde je prst iterator. Za svaki otvoren nivo postoji tačno jedan, a najdublji je u polju ${code("current")}.</p>`],
      ["Zašto je tačno", `<p>Ostatak zapisa je uvek: ono što je nepročitano u ${code("current")}, pa ono što je nepročitano u spisku oko njega, i tako do spoljnog. Otvaranje pomeri jednu stavku iz spoljnog u nov tekući spisak. Zatvaranje uklanja samo prazan ostatak. Nijedna od te dve radnje ne menja redosled brojeva.</p>`],
      ["Zašto postoji waiting", `<p>${code("IntoIter")} ne ume da pokaže sledeću stavku, nego samo da je izvadi. ${code("has_next()")} zato izvadi broj i odloži ga. To je isto polje kao u zadatku ${problem("0284", "peeking_iterator", "na_pitanje", "284")}. Bez njega bi svako pitanje pojelo po jedan broj.</p>`],
      ["Posao tek kad zatreba", `<p>Konstruktor je O(1). Spisak se otvori kad čitanje stigne do njega, i nikad ranije. To je ${concept("lenjo-izracunavanje", "lenjo izračunavanje")}: ko uzme pet brojeva, plati samo put do petog. Oslobađanje nepročitanog ostatka i dalje traži da se on ceo obiđe, ali to važi za svako rešenje.</p>`],
      ["Složenost", `<p>n je ukupan broj brojeva i spiskova, a d najveća dubina. <b>Vreme, O(n)</b> za ceo spisak: svaka stavka se jednom pročita, a svaki spisak jednom otvori i zatvori. Prosek po pozivu je O(1) kad su brojevi česti; jedan poziv ume da preskoči mnogo praznih spiskova. <b>Memorija, O(d)</b>: po 32 bajta za svaki otvoren nivo, ma koliko stavki bilo u njemu.</p>`],
      ["Duboki spiskovi", `<p>Rekurzije nema, pa test bez teškoća prođe dubinu 100.000. Pošto se spisak čitanjem i rastavlja, ni oslobađanje tada nije rekurzivno. Ako se stane ranije, nepročitan ostatak se oslobađa na uobičajen način, a to za toliko dubok ostatak jeste rekurzivno.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-replace", "mem::replace")} u jednom koraku stavi nov iterator u ${code("current")} i vrati stari. Bez njega prevodilac ne dozvoljava da se polje isprazni.</li>
        <li>${concept("operator-upitnik", "Upitnik")} iza ${code("pop()")} završi funkciju sa ${code("None")} kad na steku nema nikoga.</li>
        <li>${concept("take", "take")} uzme broj i ostavi ${code("None")}, a ${code("or_else")} pokrene traženje samo ako broja nije bilo.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 341, title: "Flatten Nested List Iterator", difficulty: "Srednje", url: "https://leetcode.com/problems/flatten-nested-list-iterator/",
    meta: {
      date: "2026-12-29",
      card: "stablo",
      summary: "Iterator koji iz ugnježdenog spiska vraća samo brojeve, redom kojim su zapisani.",
      topics: ["Depth-first search", "Recursion", "Stack"],
      techniques: ["Auxiliary array", "Depth-first search", "Lazy evaluation", "Recursion"],
      structures: ["Stack", "Vec"],
      rust: ["? operator", "enum", "extend", "impl and methods", "into_iter", "match", "mem::replace", "push and pop", "rev", "take", "while let"],
    },
    input: {
      fields: [{ id: "s", label: "spisak", size: 34 }, { id: "k", label: "koliko brojeva uzeti", size: 4 }],
      presets: [
        { label: "Stane se posle tri broja", values: { s: "[[1,4],[],[[6]],2,[5,[7]]]", k: "3" } },
        { label: "LeetCode 1", values: { s: "[[1,1],2,[1,1]]", k: "10" } },
        { label: "LeetCode 2", values: { s: "[1,[4,[6]]]", k: "10" } },
        { label: "Samo prazni spiskovi", values: { s: "[[],[[]],[[],[]]]", k: "3" } },
        { label: "Prazno posle poslednjeg", values: { s: "[[],8,[[],[[]]]]", k: "5" } },
        { label: "Uzmi samo prvi", values: { s: "[3,[1,2,[4,5]],[6,7,8]]", k: "1" } },
      ],
      parse(q) {
        const root = parse(q.s), take = Number(q.k);
        if (!root.kids.length) throw new Error("spisak: spoljni spisak ima bar jednu stavku.");
        if (all(root).length - 1 > MAX_ITEMS) throw new Error(`spisak: za prikaz treba najviše ${MAX_ITEMS} stavki, brojeva i spiskova zajedno.`);
        if (depthOf(root) > MAX_DEPTH) throw new Error(`spisak: za prikaz treba najviše ${MAX_DEPTH} nivoa.`);
        if (columns(root) > MAX_COLUMNS) throw new Error(`spisak: za prikaz staje najviše ${MAX_COLUMNS} brojeva i praznih spiskova.`);
        if (numbers(root).some((n) => Math.abs(n.val) > 999)) throw new Error("spisak: za prikaz su brojevi od −999 do 999.");
        if (format(root).length > MAX_TEXT) throw new Error(`spisak: za prikaz zapis ima najviše ${MAX_TEXT} znakova.`);
        if (!Number.isInteger(take) || take < 1 || take > 20) throw new Error("koliko brojeva uzeti: ceo broj od 1 do 20.");
        return { root, take };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n);
        for (;;) {
          let room = 1 + r(MAX_ITEMS);
          const list = (depth) => { const out = []; for (let k = (depth === 1) + r(5); k > 0 && room > 0; k--) { room--; out.push(depth < MAX_DEPTH && r(2) ? list(depth + 1) : r(1999) - 999); } return out; };
          const root = parse(JSON.stringify(list(1)));
          if (root.kids.length && columns(root) <= MAX_COLUMNS && format(root).length <= MAX_TEXT) return { root, take: 1 + r(12) };
        }
      },
      /** Nezavisno od scena: brojevi se pročitaju iz zapisa, bez gledanja na zagrade. */
      valid: ({ root, take }, got) => JSON.stringify(got) === JSON.stringify([...format(root).matchAll(/-?\d+/g)].map((m) => Number(m[0])).slice(0, take)),
    },
    scenes: [task, copyAll, itemStack, openLists],
    compare: {
      nLabel: "ukupno brojeva", race: [10, 100, 1000, 10000],
      layouts: [["random", "izmešano"], ["flat", "spiskovi od po 50"], ["deep", "lanci dubine 50"], ["first", "izmešano, uzmi prvih pet"]],
      benchNote: "Vreme je za ceo život jednog iteratora: pravljenje, čitanje uz <code>has_next()</code> pre svakog broja, i oslobađanje spiska. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugačiji spisak.",
      verdictTitle: "Izabrano: stek otvorenih spiskova",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { flat_copy: "sve u jedan niz", item_stack: "stek stavki" }, kinds = { random: "izmešano", flat: "spiskovi od po 50", deep: "lanci", first: "prvih pet" };
        const N = 1000, r = at("random", N), l = at("flat", N), d = at("deep", N), p = at("first", N);
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((o) => Object.keys(names).filter((s) => o[s] < o.open_lists * 0.95).map((s) => `${names[s]}, ${kinds[k]}, n = ${num(o.n)}: ${t(o[s])} prema ${t(o.open_lists)}`)));
        return `<p>Sva tri rešenja pročitaju ceo spisak za O(n). Izabrano jedino pamti samo O(d), nema rekurziju, i konstruktor mu ne radi ništa unapred. Za ${num(N)} izmešanih brojeva mu treba ${t(r.open_lists)}, zajedno sa oslobađanjem spiska.</p>
        <ul><li><b>Zašto ne sve u jedan niz:</b> za prvih pet od ${num(N)} brojeva treba ${t(p.flat_copy)}, a izabranom ${t(p.open_lists)}. Od toga samo oslobađanje spiska, koje ne može da se izbegne, traje ${t(p.release)}. Kad se čita sve, odnos prema izabranom je ${x(r.flat_copy, r.open_lists)} na izmešanim, ${x(l.flat_copy, l.open_lists)} na spiskovima od po 50 i ${x(d.flat_copy, d.open_lists)} na lancima.</li>
        <li><b>Zašto ne stek stavki:</b> i on radi tek na pitanje, ali premešta sve stavke otvorenog spiska. Isti odnosi su ${x(r.item_stack, r.open_lists)}, ${x(l.item_stack, l.open_lists)} i ${x(d.item_stack, d.open_lists)}.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}. Niz je u prednosti kad se čita sve, a spiskovi su plitki: jedna petlja prepiše 50 brojeva zaredom, dok iterator pri svakom pozivu mora da proveri i polje i tekući spisak.</li></ul>`;
      },
      article: [
        ["Šta je urađeno i kada", `
          <table><thead><tr><th>rešenje</th><th>konstruktor</th><th>otvaranje spiska</th><th>pamti</th><th>has_next traži</th></tr></thead><tbody>
          <tr><td>sve u jedan niz</td><td>O(n)</td><td>sve unapred</td><td>sve brojeve</td><td>&amp;self</td></tr>
          <tr><td>stek stavki</td><td>okrene spoljni</td><td>na pitanje, sve stavke odjednom</td><td>sve nevraćene stavke otvorenih spiskova</td><td>&amp;mut self</td></tr>
          <tr><td>otvoreni spiskovi</td><td>O(1)</td><td>na pitanje, O(1)</td><td>jedno mesto po nivou</td><td>&amp;mut self</td></tr></tbody></table>`],
        ["Kako bi izgledalo u svom programu", `
          <p>U Rustu ne treba ${code("has_next()")}. Dovoljan je ${concept("impl-iterator", "Iterator")}, čiji ${code("next()")} vraća ${code("Option")}: to je baš funkcija ${code("find")} iz izabranog rešenja. Polje ${code("waiting")} tada nestane, a kome treba pogled unapred, doda ${concept("peekable", "peekable")}.</p>`],
        ["Gde se ovo sreće", `
          <p>Folderi u folderima, kategorije sa potkategorijama, ugnježden JSON: svuda gde se kroz stablo ide redom, a možda se stane ranije. Primeri su pretraga koja staje kod prvog pogotka i prikaz prvih dvadeset redova.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Iterator u iteratoru.</b> Svaki spisak dobije svoj iterator, a on u sebi drži iterator za unutrašnji. Isto to daje ${concept("flat-map", "flat_map")} pozvan iz same sebe, uz ${code("Box<dyn Iterator>")}. Kod je lep, ali svaki broj putuje naviše kroz sve nivoe, pa je najgore vreme O(n · d). Izmeren je kao dodatak; o njemu je poslednji odeljak.</li>
          <li><b>Stek parova (spisak, mesto).</b> Ista ideja kao izabrano, samo se mesto pamti kao broj umesto kao iterator. U jezicima bez ovakvog iteratora to je uobičajen oblik.</li>
          <li><b>Posebna nit</b> koja obilazi rekurzivno i brojeve šalje kroz kanal. Radi, ali predaja svakog broja drugoj niti košta mnogo više od samog čitanja.</li></ul>`],
        ["Zašto dodatak sa iteratorom u iteratoru nije rešenje", `
          <p>Na plitkim spiskovima je brzina uporediva, jer broj prođe samo jedan ili dva nivoa. Na dubini 50 svaki broj sa dna prođe pedeset poziva. Brojke su u ${code("bench.json")} pod imenom ${code("nested")}. Stek otvorenih spiskova je isti taj lanac iteratora, samo složen u niz, pa se do najdubljeg stiže odmah.</p>`],
      ],
    },
  });
})();
