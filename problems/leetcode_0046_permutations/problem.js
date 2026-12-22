// Permutations: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const ordersN = (n) => `${n} ${plural(n, "redosled", "redosleda", "redosleda")}`;
  const show = (list) => list.join(", ");
  const box = (list) => code(`[${show(list)}]`);
  const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko crtanje ----------
  const HEIGHT = 304, CW = 64, STEP = 74;
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  const left = (n) => (W - n * STEP + STEP - CW) / 2;
  const mid = (i, n) => left(n) + i * STEP + CW / 2;
  /** Niz u sredini; ključ je vrednost, pa se zamena vidi kao kretanje. */
  const strip = (nums, y, state) => nums.map((x, i) => mark.cell("v" + x, left(nums.length) + i * STEP, y, CW, 44, x, { state: state(i), sub: String(i) }));
  /** Zamena dva mesta: luk iznad niza. */
  const swapArc = (a, b, n, y, state = "active") => (a === b ? [] : [mark.arc("sw", mid(a, n), mid(b, n), y - 5, { state, lift: 26 + 8 * Math.abs(a - b) })]);
  /** Svi nađeni redosledi, dole, po šest u redu; hot je redni broj istaknutog. */
  const grid = (found, hot, total, title = "nađeno") => [label("gn", 20, 190, `${title}: ${found.length}${total ? ` od ${total}` : ""}`),
    ...found.map((p, k) => mark.cell("f" + show(p), 20 + (k % 6) * 121, 200 + Math.floor(k / 6) * 25, 115, 21, show(p), { size: 13, state: hot === true || hot === k ? "found" : "seen" }))];
  /** Red polja sa natpisom levo, za spiskove koji se pune. */
  const slots = (key, title, y, n, list, state) => [label(key + "l", 20, y + 23, title), ...Array.from({ length: n }, (_, i) => mark.cell(key + "_" + i, 130 + i * 62, y, 56, 34, "", { state: "ghost" })), ...list.map((x, i) => mark.cell(key + x, 130 + i * 62, y, 56, 34, x, { size: 18, state: state(i) }))];

  /** Nezavisno od scena: prvi broj, pa svi redosledi ostalih. */
  const all = (nums) => (nums.length < 2 ? [[...nums]] : nums.flatMap((x, i) => all(nums.filter((_, k) => k !== i)).map((r) => [x, ...r])));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: HEIGHT,
    lead: "Dat je niz <b>različitih</b> brojeva. Vrati sve redoslede u kojima oni mogu da stoje. Redosled samog spiska nije propisan.",
    frames({ nums }) {
      const n = nums.length, f = [], sols = all(nums);
      f.push({ order: nums, at: -1, found: [], say: `${n === 1 ? "Dat je 1 broj" : `Data su ${n} broja`.replace(/Data su (\d+) broja/, (_, k) => `${k < 5 ? "Data su" : "Dato je"} ${k} ${k < 5 ? "broja" : "brojeva"}`)}, svi različiti. Menja se samo ko gde stoji: ništa se ne dodaje i ništa ne izostavlja.` });
      let ways = 1;
      for (let i = 0; i < n; i++) { ways *= n - i; f.push({ order: nums, at: i, found: [], say: `Na mesto ${i} može da dođe ${i ? `bilo koji od ${plural(n - i, "preostalog", "preostala", "preostalih")} ${n - i}` : `bilo koji od ${n}`}. ${i ? `Svaki raniji izbor se nastavlja na toliko načina, pa ih je ukupno ${ways}.` : `To je ${ways} ${plural(ways, "način", "načina", "načina")} da se počne.`}` }); }
      for (let i = 0; i < n; i++) { const upTo = (i + 1) * factorial(n - 1); f.push({ order: sols[upTo - 1], at: 0, found: sols.slice(0, upTo), hot: upTo - 1, say: `Svi redosledi koji počinju sa ${nums[i]}. Ima ih ${factorial(n - 1)}, koliko i redosleda ostalih brojeva.` }); }
      f.push({ order: nums, at: -1, found: sols, hot: true, answer: sols, say: `Ukupno ${Array.from({ length: n }, (_, i) => n - i).join(" · ")} = ${ordersN(sols.length)}. Taj proizvod se zove faktorijel i piše ${n}!. Bilo koji raspored spiska je ispravan odgovor.` });
      return f;
    },
    draw: (f, { nums }) => [...strip(f.order, 76, (i) => (f.hot === true ? "found" : i === f.at ? "active" : i < f.at ? "seen" : "idle")), ...grid(f.found, f.hot, factorial(nums.length))],
    article: [
      ["Zadatak svojim rečima", `
        <p>Nekoliko ljudi staje u red. Na koliko načina to može, i koji su to načini? Ne traži se najbolji redosled, nego svi.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [1,2,3]  ->  [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]
nums = [0,1]    ->  [[0,1],[1,0]]
nums = [1]      ->  [[1]]</pre>`],
      ["Koliko ih ima", `
        <p>Redosleda ima <a href="../../concepts/faktorijel.html">n!</a>, a svaki ima n brojeva. Sam rezultat je dakle dugačak n · n!, i nijedno rešenje ne može da bude brže od toga: toliko brojeva mora da upiše.</p>
        <pre>n         1   2   3    4     5     6
n!        1   2   6   24   120   720
n · n!    1   4  18   96   600  4320</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva je od 1 do 6.</b> Najviše je dakle 720 redosleda. Tako mala granica odmah kaže da se traži nabrajanje.</li>
        <li><b>Vrednosti su od −10 do 10 i sve su različite.</b> Zato se dva redosleda nikad ne poklope. Kad brojevi mogu da se ponavljaju, to je sledeći zadatak iz ove porodice, <a href="../leetcode_0047_permutations_2/index.html">Permutations II</a>.</li>
        <li><b>Rezultat sme da bude u bilo kom redosledu.</b> To je više slobode nego što izgleda: najbrže rešenje je iskoristi.</li></ul>`],
      ["Pet puta do istog spiska", `
        <ol><li>umetanje: novi broj u svaki kraći redosled, na sva mesta;</li>
        <li>vraćanje unazad sa oznakama: mesto po mesto, od neuzetih brojeva;</li>
        <li>vraćanje unazad zamenama: isto, ali u samom nizu;</li>
        <li>sledeći redosled: od najmanjeg do najvećeg, bez rekurzije;</li>
        <li>Hipov algoritam: jedna zamena po redosledu.</li></ol>
        <p>Svih pet ima istu složenost. Razlikuju se po tome koliko posla urade <b>između</b> dva redosleda.</p>`],
      ["Zamka", `
        <p>Svako rešenje osim prvog ima jedan radni niz koji stalno menja. U rezultat mora da ide njegova <b>kopija</b>. U jezicima u kojima je spisak referenca lako se desi da rezultat na kraju sadrži n! puta isti niz. U Rustu to ne može: <code>found.push(nums)</code> bi predao niz u vlasništvo, pa prevodilac odbije sledeću upotrebu.</p>`],
    ],
  };

  // ---------- 1. umetanje ----------
  const insert = {
    id: "umetanje", tab: "1. Umetanje", name: "Umetanje", file: "insert_everywhere", title: "Novi broj na svako mesto", height: HEIGHT, fromLeft: true,
    time: "O(n · n!)", space: "O(n!)",
    lead: "Brojevi se uvode jedan po jedan. Od svakog redosleda kraćeg za jedan nastaje više novih: novi broj se umetne na početak, između svaka dva i na kraj.",
    pro: "Bez rekurzije i bez vraćanja: svaki korak samo dodaje", con: "Čuva i sve kraće redoslede, a svaki novi zauzima memoriju i pomera brojeve",
    why: [["Prednost", "Najlakše se objasni, i radi sa listom koja se gradi postepeno."], ["Mana", "Kraći redosledi se naprave, prepišu i bace."]],
    frames({ nums }) {
      const n = nums.length, f = [], first = tick();
      let orders = [[]];
      const snap = (o) => f.push({ came: 0, order: [], next: [], list: [], ...o });
      snap({ list: [], hl: ["let mut orders = vec![Vec::new()];"], say: "Kreće se od jednog praznog redosleda. To nije isto što i prazan spisak: od nula brojeva postoji tačno jedan redosled, onaj bez ičega. Da je spisak prazan, ni u jednom krugu ne bi imalo u šta da se umetne." });
      nums.forEach((x, count) => {
        const longer = [];
        for (const order of orders) for (let at = 0; at <= count; at++) {
          const next = [...order.slice(0, at), x, ...order.slice(at)];
          longer.push(next);
          snap({ came: count + 1, order, next, at, list: [...longer], hot: longer.length - 1, total: factorial(count + 1), hl: ["next.insert(at, x);"], say: `${count ? `Broj ${x} ulazi u ${box(order)} na mesto ${at}.` : `Prvi broj, ${x}, ima samo jedno mesto.`} ${count && first("at") ? `U redosledu od ${count} ${plural(count, "broja", "broja", "brojeva")} ima ${count + 1} ${plural(count + 1, "mesto", "mesta", "mesta")}: ispred svakog i iza poslednjeg.` : ""}${count && at === count && first("end") ? " Kraj je takođe mesto, pa petlja ide zaključno sa count." : ""}${at < count && first("shift") ? " Sve od tog mesta nadalje se pomera udesno." : ""}` });
        }
        orders = longer;
        snap({ came: count + 1, list: orders, hot: true, total: orders.length, done: count === n - 1, ...(count === n - 1 ? { answer: orders } : {}), hl: ["orders = longer;"], say: count === n - 1 ? `Svi brojevi su uvedeni. Nastalo je ${ordersN(orders.length)}, i to je rezultat.` : `Gotovi su svi redosledi od ${count + 1} ${plural(count + 1, "broja", "broja", "brojeva")}: ${orders.length}. Oni postaju polazni, a kraći se bacaju.` });
      });
      return f;
    },
    draw: (f, { nums }) => [
      ...slots("n", "nums", 14, nums.length, nums, (i) => (i < f.came - 1 ? "seen" : i === f.came - 1 ? (f.done ? "seen" : "active") : "idle")),
      ...slots("o", "order", 66, nums.length, f.order, () => "idle"),
      ...slots("x", "next", 118, nums.length, f.next, (i) => (i === f.at ? "found" : "idle")),
      ...grid(f.list, f.hot, f.total, "longer")],
    article: [
      ["Ideja", `
        <p>Pretpostavi da su svi redosledi brojeva 3 i 1 već napisani: <code>[3, 1]</code> i <code>[1, 3]</code>. Gde u njima može da stoji 2? Na početku, u sredini ili na kraju. To je po tri nova redosleda od svakog starog, ukupno šest.</p>
        <pre>[3, 1]  ->  [2, 3, 1]  [3, 2, 1]  [3, 1, 2]
[1, 3]  ->  [2, 1, 3]  [1, 2, 3]  [1, 3, 2]</pre>`],
      ["Zašto je tačno", `
        <p>Iz svakog redosleda svih brojeva izbaci poslednji uvedeni. Ostane tačno jedan kraći redosled, i tačno jedno mesto sa kog je broj izbačen. Zato svaki dugi redosled nastane <b>na jedan jedini način</b>: nijedan ne promakne i nijedan se ne ponovi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!).</b> Poslednji krug pravi n! redosleda od po n brojeva. Svi raniji krugovi zajedno su manji od toga: za n = 6 to je 1 + 2 + 6 + 24 + 120 = 153 kraća redosleda, prema 720 u poslednjem krugu.</p>
        <p><b>Memorija, O(n!)</b> preko rezultata. Dok nastaje poslednji krug, još postoje svi redosledi od n − 1 brojeva, a njih je (n − 1)! sa po n − 1 brojeva. Ostala rešenja pamte samo jedan radni niz.</p>`],
      ["Zamke", `
        <ul><li><b>Početak.</b> <code>vec![Vec::new()]</code> je spisak sa jednim praznim redosledom. Sa <code>Vec::new()</code> bi rezultat uvek bio prazan.</li>
        <li><b>Kraj opsega.</b> Mesta ima <code>count + 1</code>, pa opseg ide do <code>count</code> zaključno, <code>0..=count</code>. Bez znaka <code>=</code> novi broj nikad ne bi bio poslednji.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/vec-insert.html">insert</a> ubacuje broj na mesto i pomera ostatak udesno. Mesto jednako dužini je dozvoljeno i znači dodavanje na kraj.</li>
        <li><code>order.clone()</code> bi zauzeo prostor tačno za stare brojeve, pa bi <code>insert</code> odmah morao da traži veći. Zato se prostor za <code>count + 1</code> broj uzme unapred, a stari se prepišu sa <code>extend_from_slice</code>.</li>
        <li>Dodela <code>orders = longer</code> oslobađa sve kraće redoslede odjednom.</li></ul>`],
    ],
  };

  // ---------- 2. oznake ----------
  const marks = {
    id: "oznake", tab: "2. Oznake", name: "Oznake uzetih", file: "used_marks", title: "Mesto po mesto, od neuzetih", height: HEIGHT, fromLeft: true,
    time: "O(n · n!)", space: "O(n)",
    lead: "Redosled se gradi sleva nadesno. Na svako mesto dolazi redom svaki broj koji još nije uzet, a posle toga se izbor poništi i proba sledeći.",
    pro: "Najpoznatiji oblik: isti kostur rešava mnogo drugih zadataka", con: "Na svakom mestu ponovo pregleda sve brojeve, i one koji su uzeti",
    why: [["Prednost", "Niz se ne menja, a uslovi se lako dodaju u petlju."], ["Mana", "Na poslednjem mestu je slobodan samo jedan broj, a pregleda se svih n."]],
    frames({ nums }) {
      const n = nums.length, f = [], used = Array(n).fill(false), chosen = [], found = [], first = tick();
      let undone = [];
      const snap = (o) => f.push({ used: [...used], chosen: [...chosen], found: [...found], ...o });
      snap({ hl: ["let mut used = vec![false; nums.len()];"], say: `Za svaki broj se pamti da li je uzet. Na početku nije nijedan, i spisak ${code("chosen")} je prazan.` });
      (function extend() {
        for (let i = 0; i < n; i++) {
          if (used[i]) continue;
          const back = undone; undone = [];
          if (back.length) snap({ now: i, hl: ["chosen.pop();", "used[i] = false;"], say: `${back.length === 1 ? `Broj ${back[0]} se vraća` : `Vraćaju se redom ${back.join(", ")}`} i ponovo ${plural(back.length, "je slobodan", "su slobodni", "su slobodni")}. ${first("back") ? "Poništi se i spisak i oznaka, pa je sve isto kao pre tog izbora. Bez toga bi sledeći krug mislio da je broj još uzet." : ""} Na mesto ${chosen.length} sledeći dolazi ${nums[i]}.` });
          const skipped = nums.filter((_, k) => k < i && used[k]);
          used[i] = true; chosen.push(nums[i]);
          if (chosen.length < n) {
            snap({ now: i, hl: ["used[i] = true;", "chosen.push(nums[i]);"], say: `Na mesto ${chosen.length - 1} dolazi ${nums[i]}, prvi slobodan broj koji tu još nije bio.${skipped.length ? ` ${plural(skipped.length, "Preskočen je", "Preskočeni su", "Preskočeni su")} ${skipped.join(", ")}, jer ${plural(skipped.length, "je već uzet", "su već uzeti", "su već uzeti")}.` : ""} ${first("down") ? "Sada se isti postupak ponavlja za sledeće mesto." : ""}` });
            extend();
          } else {
            found.push([...chosen]);
            snap({ now: i, leaf: true, hot: found.length - 1, hl: ["found.push(chosen.clone());"], say: `Ostao je samo ${nums[i]}, i redosled je pun: ${box(chosen)}. ${first("leaf") ? "U rezultat ide kopija, jer se spisak chosen odmah zatim menja." : ""}` });
          }
          undone.push(chosen.pop()); used[i] = false;
        }
      })();
      snap({ hot: true, answer: found, hl: ["extend(&nums, &mut used, &mut chosen, &mut found);"], say: `Svi brojevi su bili na svakom mestu, i svi su vraćeni. Nađeno je ${ordersN(found.length)}.` });
      return f;
    },
    draw: (f, { nums }) => [
      label("nl", 20, 50, "nums"), ...nums.map((x, i) => mark.cell("n" + i, 130 + i * 70, 24, 64, 40, x, { state: i === f.now ? "active" : f.used[i] ? "seen" : "idle", sub: f.used[i] ? "uzet" : "" })),
      ...slots("c", "chosen", 108, nums.length, f.chosen, () => (f.leaf ? "found" : "active")),
      ...grid(f.found, f.hot, factorial(nums.length))],
    article: [
      ["Ideja", `
        <p>Tako bi redoslede pisao i čovek. Izaberi prvi broj. Od ostalih izaberi drugi. Kad brojevi ponestanu, zapiši redosled, vrati poslednji broj i probaj sledeći. To je <a href="../../concepts/vracanje-unazad.html">vraćanje unazad</a>.</p>
        <p>Da bi se znalo šta je „od ostalih“, uz svaki broj stoji oznaka da li je već uzet.</p>`],
      ["Zašto je tačno", `
        <p>Svaki redosled određuje tačno jedan niz izbora: koji je broj prvi, koji drugi, i tako redom. Petlja na svakom mestu isproba svaki slobodan broj, pa se do svakog redosleda stigne, i to samo jednim putem.</p>
        <p>Bitno je i da se posle povratka sve vrati na staro. Poziv <code>extend</code> ostavi <code>used</code> i <code>chosen</code> kakve ih je zatekao, pa sledeći krug petlje kreće iz istog stanja.</p>`],
      ["Gde se gubi vreme", `
        <p>Na mestu k je k brojeva već uzeto, ali ih petlja ipak pregleda. Najgore je na poslednjem mestu, gde je slobodan samo jedan, a tu se dolazi n! puta. To je n pregledanja za jedan koristan izbor, a ishod provere procesor ne može da pogodi, jer se uzeti stalno menjaju.</p>
        <p>Zato rešenja koja neuzete brojeve drže na okupu rade brže.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!).</b> Do punog redosleda se stigne n! puta, a svaki traži kopiju od n brojeva i petlju od n koraka. Poziva na manjim dubinama je manje: za n = 6 ih je ukupno 1 + 6 + 30 + 120 + 360 + 720 + 720 = 1.957.</p>
        <p><b>Memorija, O(n)</b>: oznake, spisak u izradi i rekurzija duboka n + 1.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Oznake se predaju kao <code>&amp;mut [bool]</code>, jer funkciji ne treba da menja dužinu, a spisak kao <code>&amp;mut Vec&lt;i32></code>, jer na njega dodaje. Vidi <a href="../../concepts/push-i-pop.html">push i pop</a>.</li>
        <li><code>(1..=nums.len()).product()</code> računa n!, pa spisak rezultata odmah dobija pravu veličinu i nikad se ne seli. Vidi <a href="../../concepts/sum-i-product.html">sum i product</a>.</li></ul>`],
    ],
  };

  // ---------- 3. zamene ----------
  const DOWN = "nums.swap(from, i); // dovedi izabranog", UP = "nums.swap(from, i); // vrati kako je bilo";
  const swaps = {
    id: "zamene", tab: "3. Zamene", name: "Zamene u mestu", file: "swap_in_place", title: "Levo izabrano, desno preostalo", height: HEIGHT,
    time: "O(n · n!)", space: "O(n)",
    lead: "Niz je podeljen na dva dela. Levo su izabrani brojevi, desno oni koji čekaju. Izabrati broj znači zameniti ga sa prvim iz desnog dela.",
    pro: "Nema oznaka: slobodni brojevi su uvek jedan do drugog", con: "Svaka zamena mora da se poništi, pa ih je dvostruko više",
    why: [["Prednost", "Petlja ide samo kroz slobodne brojeve, i niz je sam svoj spisak izbora."], ["Mana", "Redosledi ne izlaze po veličini, iako na početku tako izgleda."]],
    frames({ nums: input }) {
      const nums = [...input], n = nums.length, f = [], found = [], first = tick();
      const snap = (o) => f.push({ nums: [...nums], found: [...found], ...o });
      snap({ from: 0, hl: ["arrange(&mut nums, 0, &mut found);"], say: "Granica from je na početku: ništa još nije izabrano, i svi brojevi čekaju u desnom delu." });
      (function arrange(from) {
        if (from + 1 >= n) {
          found.push([...nums]);
          snap({ from: n, hot: found.length - 1, hl: ["found.push(nums.clone());"], say: `Desno je ostao samo ${nums[n - 1]}, pa nema šta da se bira. ${box(nums)} ide u rezultat.${first("leaf") ? " Zato uslov staje jedno mesto pre kraja: poslednji broj bi se menjao samo sa samim sobom." : ""}` });
          return;
        }
        for (let i = from; i < n; i++) {
          [nums[from], nums[i]] = [nums[i], nums[from]];
          snap({ from: from + 1, sw: [from, i], hl: [DOWN], say: i === from ? `Na mestu ${from} prvo ostaje broj koji je već tu, ${nums[from]}. ${first("stay") ? "I to je izbor. Zamena mesta sa samim sobom ne menja ništa, pa ne treba poseban slučaj." : ""}` : `Na mesto ${from} dolazi ${nums[from]}, a ${nums[i]} odlazi na njegovo, mesto ${i}. ${first("go") ? "Granica se pomera udesno, pa je izabrani sada u levom delu, a svi ostali i dalje stoje zajedno." : ""}` });
          arrange(from + 1);
          [nums[from], nums[i]] = [nums[i], nums[from]];
          if (i !== from) snap({ from, sw: [from, i], back: true, hl: [UP], say: `Ista zamena još jednom: ${nums[from]} se vraća na mesto ${from}, a ${nums[i]} na mesto ${i}. ${first("undo") ? "Sledeći krug petlje računa na to da broj na mestu i stoji tamo gde je stajao na početku. Bez vraćanja bi neki redosledi izašli dvaput, a neki nijednom." : ""}` });
        }
      })(0);
      snap({ from: 0, hot: true, answer: found, hl: ["arrange(&mut nums, 0, &mut found);"], say: `Niz je na kraju isti kao na početku, a u rezultatu je ${ordersN(found.length)}.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      return [...strip(f.nums, 70, (i) => (f.hot != null ? "found" : f.sw?.includes(i) ? (f.back ? "compare" : "active") : i < f.from ? "seen" : "idle")),
        ...(f.sw ? swapArc(...f.sw, n, 70, f.back ? "compare" : "active") : []),
        ...(f.hot == null ? [label("lft", mid(0, n) - CW / 2 - 16, 98, f.from ? "izabrano" : "", "end"), label("rgt", mid(n - 1, n) + CW / 2 + 16, 98, f.from < n ? "čeka" : ""), mark.link("cut", left(n) + f.from * STEP - 5, 62, left(n) + f.from * STEP - 5, 140, { state: "active" })] : []),
        ...grid(f.found, f.hot, factorial(n))];
    },
    article: [
      ["Ideja", `
        <p>Oznake iz prethodnog rešenja služe samo da se slobodni brojevi razlikuju od uzetih. Ako uzeti uvek stoje levo, a slobodni desno, dovoljna je <b>jedna granica</b>.</p>
        <p>Izabrani broj se zameni sa prvim iz desnog dela, i granica se pomeri. Posle toga je na mestu <code>from</code> izabrani, a desno su opet tačno svi slobodni.</p>`],
      ["Zašto je tačno", `
        <p>Petlja ide kroz ceo desni deo, pa na mesto <code>from</code> redom dođe svaki slobodan broj. Raspored desnog dela pritom nije bitan: koji god da je, sledeći poziv isproba sve njegove redoslede.</p>
        <p>Ono što jeste bitno je da se zamena posle poziva poništi. Druga zamena istih mesta vraća niz u polazno stanje, pa se može dokazati da <code>arrange</code> uvek ostavi niz kakav je zatekao.</p>`],
      ["Može li bez vraćanja", `
        <p>Vraćanje je polovina svih zamena. Ako se samo izostavi, rezultat je pogrešan. Ali ako se zamene biraju po posebnom pravilu, posle svake odmah sledi nov redosled i ništa se ne vraća. To je <a href="#hip">Hipov algoritam</a>.</p>`],
      ["Redosled rezultata", `
        <p>Za <code>[1, 2, 3]</code> rezultat počinje kao u rečniku, ali se na kraju pokvari: <code>[3, 2, 1]</code> stiže pre <code>[3, 1, 2]</code>. Zamena 1 i 3 je 1 poslala na kraj, pa desni deo više nije po veličini. Ovaj zadatak to dozvoljava. Ako treba rečnički poredak, koristi oznake ili sledeći redosled.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!).</b> Najviše posla je kopiranje n! redosleda od n brojeva. Samih zamena je manje od 2 · n! · 1,72, jer je na svakoj manjoj dubini višestruko manje poziva.</p>
        <p><b>Memorija, O(n)</b>, samo zbog rekurzije. Radni niz je onaj koji je funkcija dobila.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/swap-i-reverse.html">swap</a> sa dva ista mesta ne radi ništa, pa <code>i == from</code> ne traži poseban slučaj.</li>
        <li><code>mut nums: Vec&lt;i32></code>: funkcija je vlasnik niza, pa sme da ga menja bez kopije.</li>
        <li>Uslov je <code>from + 1 >= nums.len()</code>, a ne <code>from == nums.len() - 1</code>. Drugi bi za prazan niz oduzeo jedan od nule i prekinuo program.</li></ul>`],
    ],
  };

  // ---------- 4. sledeći redosled ----------
  const next = {
    id: "sledeci", tab: "4. Sledeći redosled", name: "Sledeći redosled", file: "next_order", title: "Od najmanjeg do najvećeg", height: HEIGHT,
    time: "O(n · n!)", space: "O(1)",
    lead: "Niz se sortira, pa se stalno traži sledeći redosled po veličini, kao u zadatku 31. Kad niz ceo opada, nema većeg i posao je gotov.",
    pro: "Bez rekurzije i bez ikakve dodatne memorije, a rezultat je uređen", con: "Da bi našao sledeći, svaki put mora da pregleda rep",
    why: [["Prednost", "Radi bez izmene i kad ima jednakih brojeva."], ["Mana", "Nekoliko zamena po redosledu umesto jedne."]],
    frames({ nums: input }) {
      const nums = [...input].sort((a, b) => a - b), n = nums.length, f = [], found = [], first = tick();
      const snap = (o) => f.push({ nums: [...nums], found: [...found], ...o });
      f.push({ nums: [...input], found: [], hl: ["pub fn permute(mut nums: Vec<i32>) -> Vec<Vec<i32>> {"], say: "Brojevi stoje kako su zadati. Da bi se pošlo od najmanjeg redosleda, prvo ih treba sortirati." });
      for (;;) {
        found.push([...nums]);
        let i = n - 2;
        while (i >= 0 && nums[i] > nums[i + 1]) i--;
        snap({ hot: found.length - 1, hl: found.length === 1 ? ["nums.sort_unstable();", "found.push(nums.clone());"] : ["found.push(nums.clone());"], say: found.length === 1 ? `Sortiran niz ${box(nums)} je najmanji redosled, i prvi ide u rezultat.` : `${box(nums)} je sledeći po veličini.` });
        if (i < 0) { snap({ hot: true, answer: found, hl: ["return found;"], say: `Nijedan broj nema većeg iza sebe, dakle niz ceo opada. Većeg redosleda nema. Ukupno ih je ${found.length}, i poređani su od najmanjeg do najvećeg.` }); return f; }
        snap({ i, tail: true, hl: ["let rise = nums.windows(2).rposition(|pair| pair[0] < pair[1]);"], say: `Zdesna, ${nums[i]} je prvi broj iza kog stoji veći, ${nums[i + 1]}. ${first("rise") ? `Sve iza mesta ${i} opada, pa od tih brojeva veći redosled ne može da se napravi. Zato mora da poraste baš ovo mesto.` : `Raste mesto ${i}.`}` });
        let j = n - 1; while (nums[j] < nums[i]) j--;
        [nums[i], nums[j]] = [nums[j], nums[i]];
        snap({ i, j, hl: ["let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();", "nums.swap(i, j);"], say: `Na mesto ${i} dolazi ${nums[i]}, najmanji broj iz repa koji je veći od ${nums[j]}. ${first("swap") ? "Rep opada, pa je to prvi veći zdesna." : ""}` });
        const tail = nums.slice(i + 1).reverse(); nums.splice(i + 1, tail.length, ...tail);
        if (tail.length > 1) snap({ i, rev: true, hl: ["nums[i + 1..].reverse();"], say: `Rep se obrne, pa sada raste. ${first("rev") ? "Iza broja koji je porastao treba da stoji najmanji mogući redosled ostalih. Rep je i posle zamene opadao, pa je obrtanje isto što i sortiranje." : ""}` });
      }
    },
    draw(f) {
      const n = f.nums.length;
      return [...strip(f.nums, 70, (k) => (f.hot != null ? "found" : k === f.i ? (f.rev ? "seen" : "active") : k === f.j ? "compare" : f.i != null && k > f.i ? (f.rev ? "found" : "idle") : f.i != null ? "seen" : "idle")),
        ...(f.j != null ? swapArc(f.i, f.j, n, 70) : []),
        ...(f.i != null ? [label("tail", (mid(f.i + 1, n) + mid(n - 1, n)) / 2, 160, f.rev ? "rep, obrnut" : "rep", "middle")] : []),
        ...grid(f.found, f.hot, factorial(n))];
    },
    article: [
      ["Ideja", `
        <p>Redosledi mogu da se poređaju po veličini, kao reči u rečniku. Ako znamo da od jednog pređemo na sledeći, dovoljno je krenuti od prvog i stati kad sledećeg nema.</p>
        <p>Taj prelaz je ceo zadatak <a href="../leetcode_0031_next_permutation/index.html#obrtanje">Next Permutation</a>: nađi poslednje mesto koje može da poraste, stavi na njega najmanji veći broj iz repa, i obrni rep.</p>`],
      ["Zašto je tačno", `
        <p>Korak uvek daje <b>prvi</b> veći redosled, bez preskakanja. Sortiran niz je najmanji od svih, a niz koji ceo opada najveći. Između ta dva se zato obiđe svaki tačno jednom.</p>`],
      ["Koliko košta jedan korak", `
        <p>U najgorem slučaju se pregleda ceo niz. Ali najčešće raste pretposlednje mesto i rep ima samo jedan broj. To se dešava u svakom drugom redosledu. Rep od bar tri broja se javlja u svakom šestom, od bar četiri u svakom dvadeset četvrtom.</p>
        <p>U proseku je zato <b>traženje</b> sledećeg redosleda O(1), koliko god n bio. Ostaje kopiranje n brojeva u rezultat, koje je isto kod svih rešenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!)</b>, zbog kopiranja. Sortiranje na početku je prema tome zanemarljivo.</p>
        <p><b>Memorija, O(1).</b> Ne treba ni rekurzija ni oznake. Iz jednog redosleda se zna sve što treba za sledeći, pa posao može da se prekine i nastavi kasnije.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>loop</code> nema uslov. Izlazi se iz sredine, kad <a href="../../concepts/let-else.html">let else</a> ne dobije mesto koje može da poraste.</li>
        <li><a href="../../concepts/rposition.html">rposition</a> traži zdesna, a vraća mesto brojano sleva.</li>
        <li>Za niz od jednog broja <code>windows(2)</code> nema nijedan par, pa se odmah izlazi sa jednim redosledom.</li></ul>`],
    ],
  };

  // ---------- 5. Hipov algoritam ----------
  const FROM = "let from = if i % 2 == 1 { turns[i] } else { 0 };";
  const heap = {
    id: "hip", tab: "5. Hipov algoritam", name: "Hipov algoritam", file: "heap", title: "Jedna zamena, jedan nov redosled", height: HEIGHT, best: true, technique: ["Heap's algorithm"],
    time: "O(n · n!)", space: "O(n)",
    lead: "Svaka zamena odmah daje redosled kog još nije bilo, i nijedna se ne poništava. Brojači kažu koje mesto je na redu, a parnost mesta sa kim se menja.",
    pro: "Najmanje mogućih zamena: po jedna za svaki novi redosled", con: "Pravilo o parnosti nije očigledno, i lako se pogreši napamet",
    why: [["Zašto je izabrano", "Ista složenost, a najmanje posla između dva redosleda, pa je i najbrže."], ["Ključ", "Neparno mesto uzima broj redom, a parno uvek sa početka."]],
    frames({ nums: input }) {
      const nums = [...input], n = nums.length, f = [], found = [[...nums]], turns = Array(n).fill(0), first = tick();
      const snap = (o) => f.push({ nums: [...nums], turns: [...turns], found: [...found], ...o });
      snap({ hot: 0, hl: ["let mut turns = vec![0; n];"], say: `Polazni niz je već jedan redosled, pa odmah ide u rezultat. Brojač ${code("turns[i]")} pamti koliko puta je mesto i dobilo nov broj.` });
      let i = 1;
      while (i < n) {
        if (turns[i] === i) {
          const done = i; turns[i] = 0; i++;
          snap({ i: done, reset: true, hl: ["turns[i] = 0;"], say: `Kroz mesto ${done} je prošlo svih ${done + 1} ${plural(done + 1, "broj", "broja", "brojeva")} sa mesta 0 do ${done}, pa je taj deo iscrpljen. ${first("reset") ? "Njegov brojač se vraća na nulu, jer će sve to morati da se ponovi kad se promeni mesto desno od njega." : ""} ${i < n ? `Na redu je mesto ${i}.` : "Desno više nema mesta."}` });
          continue;
        }
        const from = i % 2 ? turns[i] : 0;
        [nums[from], nums[i]] = [nums[i], nums[from]];
        found.push([...nums]); turns[i]++;
        const odd = i % 2;
        snap({ i, sw: [from, i], hot: found.length - 1, hl: [FROM, "nums.swap(from, i);"], say: `Mesto ${i} je ${odd ? "neparno" : "parno"}, pa uzima broj ${odd ? `sa mesta ${from}, koliko mu kaže brojač` : "sa početka"}. Dolazi ${nums[i]}, i to je nov redosled. ${first("swap") ? "Jedna zamena, i ništa se neće vraćati." : i > 1 && first("big") ? `Sada se sa novim brojem na mestu ${i} ponovo vrti sve levo od njega, od mesta 1.` : ""}` });
        i = 1;
      }
      snap({ hot: true, answer: found, hl: ["while i < n {"], say: `Sva mesta su iscrpljena. Bilo je ${found.length - 1} ${plural(found.length - 1, "zamena", "zamene", "zamena")} za ${ordersN(found.length)}, a manje od toga ne može: prvi je dat, a svaki sledeći traži bar jednu.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length;
      return [...strip(f.nums, 60, (k) => (f.hot === true || (f.hot === 0 && f.i == null) ? "found" : f.sw?.includes(k) ? "active" : f.i != null && k < f.i ? "idle" : "seen")),
        ...(f.sw ? swapArc(...f.sw, n, 60, "active") : []),
        label("tl", left(n) - 16, 150, "turns", "end"),
        ...f.turns.map((t, k) => mark.cell("t" + k, left(n) + k * STEP, 132, CW, 26, t, { size: 15, state: k === 0 ? "ghost" : f.i === k ? (f.reset ? "compare" : "active") : "idle" })),
        ...grid(f.found, f.hot, factorial(n))];
    },
    article: [
      ["Ideja", `
        <p>Susedni redosledi mogu da se razlikuju samo na dva mesta. Ako se nađe put kroz svih n! redosleda u kom je svaki korak jedna zamena, ništa ne mora da se vraća. <a href="../../concepts/hipov-algoritam.html">Hipov algoritam</a> je takav put.</p>
        <p>Zasniva se na delovima niza sa početka. Da bi se obišli svi redosledi prvih <code>i + 1</code> mesta, na mesto <code>i</code> treba redom dovesti svaki od njihovih brojeva, i svaki put obići sve redoslede mesta levo od njega.</p>`],
      ["Zašto parnost", `
        <p>Pitanje je samo sa kim zameniti mesto <code>i</code>, a da svaki put dođe broj koji tu nije bio. Odgovor zavisi od toga kako levi deo izgleda <b>pošto je obišao sve svoje redoslede</b>, a to zavisi od njegove dužine:</p>
        <pre>1 2 3       ->  3 2 1          dužina 3: zamenjeni krajevi
1 2 3 4     ->  2 3 4 1        dužina 4: svi su se pomerili
1 2 3 4 5   ->  5 2 3 4 1      dužina 5: zamenjeni krajevi</pre>
        <ul><li><b>Levi deo neparne dužine</b> na kraju samo zameni krajeve. Njegovi brojevi uglavnom stoje gde su i bili, pa ih mesto <code>i</code> uzima redom: 0, 1, 2… To je slučaj kad je <code>i</code> neparno.</li>
        <li><b>Levi deo parne dužine</b> se na kraju ispremešta, i na početak sam dovede drugi broj. Zato je dovoljno uvek uzeti prvi. To je slučaj kad je <code>i</code> parno.</li></ul>
        <p>Da je pravilo obrnuto, isti broj bi na mesto <code>i</code> došao dvaput, i neki redosledi bi nedostajali.</p>`],
      ["Brojači umesto rekurzije", `
        <p>Postupak se prirodno piše rekurzivno. Ovde je rekurzija zamenjena nizom <code>turns</code>, koji radi kao brojčanik na kilometar-satu: najbrže se okreće mesto 1, a kad se jedno mesto iscrpi, vraća se na nulu i pomera sledeće.</p>
        <p>Posle svake zamene se kreće ispočetka od mesta 1, jer sve levo od promenjenog mora ponovo da se obiđe.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!).</b> Zamena ima tačno n! − 1: za n = 6 to je 719. Resetovanja brojača je manje od toga, pa je prelaz na sledeći redosled u proseku O(1). Ostaje kopiranje n brojeva.</p>
        <p><b>Memorija, O(n)</b>, za brojače. Rešenje bez ikakve memorije je <a href="#sledeci">sledeći redosled</a>, ali ono radi više zamena.</p>`],
      ["Zamke", `
        <ul><li><b>Parnost zavisi od načina brojanja.</b> U knjigama se često broji od jedan, ili se gleda dužina dela umesto mesta, pa je uslov naizgled obrnut. Proveri bar na n = 4: ako mesto uvek uzima sa početka, za n = 3 je sve tačno, a za n = 4 izađe samo 18 različitih redosleda od 24.</li>
        <li><b>Jednaki brojevi.</b> Algoritam ne gleda vrednosti, pa bi za <code>[1, 1]</code> vratio dva ista redosleda. Za takve ulaze služi <a href="../leetcode_0047_permutations_2/index.html">sledeći zadatak</a>.</li>
        <li><b>Redosled rezultata</b> nema nikakvo očigledno pravilo. Ako je važan, ovo nije pravo rešenje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>while i &lt; n</code> pokriva i n = 1 i prazan niz: petlja se ne izvrši nijednom, a polazni redosled je već u rezultatu.</li>
        <li><code>turns[0]</code> se ne koristi, jer se broji od mesta 1. Jedno polje viška je jeftinije od oduzimanja u svakom pristupu.</li></ul>`],
    ],
  };

  LC.start({
    number: 46, title: "Permutations", difficulty: "Srednje", url: "https://leetcode.com/problems/permutations/",
    meta: {
      date: "2026-12-13",
      card: "sve-kombinacije",
      summary: "Svi redosledi u kojima mogu da stoje dati različiti brojevi.",
      topics: ["Factorial", "Array", "Permutations"],
      techniques: ["Heap's algorithm", "In-place modification", "Recursion", "Sorting", "Backtracking"],
      structures: ["Vec"],
      rust: ["clone", "let else", "push and pop", "rposition", "sum and product", "swap and reverse", "Vec::insert", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 14 }],
      presets: [
        { label: "Tri broja, izmešana", values: { nums: "3, 1, 2" } },
        { label: "LeetCode 1", values: { nums: "1, 2, 3" } },
        { label: "LeetCode 2: dva broja", values: { nums: "0, 1" } },
        { label: "LeetCode 3: jedan broj", values: { nums: "1" } },
        { label: "Četiri broja", values: { nums: "1, 2, 3, 4" } },
        { label: "Negativni brojevi", values: { nums: "-5, 10, 0" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return +t + 0; });
        if (!nums.length || nums.length > 4) throw new Error("nums: za prikaz treba od 1 do 4 broja (za 5 bi bilo 120 redosleda).");
        if (nums.some((x) => Math.abs(x) > 10)) throw new Error("nums: brojevi su između −10 i 10.");
        if (new Set(nums).size < nums.length) throw new Error("nums: brojevi moraju da budu različiti. Za jednake je zadatak 47.");
        return { nums };
      },
      random(rnd) {
        const nums = [], n = 1 + Math.floor(rnd() * 4);
        while (nums.length < n) { const x = Math.floor(rnd() * 21) - 10; if (!nums.includes(x)) nums.push(x); }
        return { nums };
      },
      /** Nezavisno od scena: n! različitih, i svaki sortiran daje isto što i ulaz. */
      valid({ nums }, ans) {
        const key = (p) => String([...p].sort((a, b) => a - b));
        return ans.length === factorial(nums.length) && new Set(ans.map(String)).size === ans.length && ans.every((p) => key(p) === key(nums));
      },
    },
    scenes: [task, insert, marks, swaps, next, heap],
    compare: {
      nLabel: "broj elemenata",
      race: [3, 4, 5, 6],
      layouts: [["all", "različiti brojevi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u krugu dobija drugačiji niz, a svako merenje teče u zasebnom procesu. Pravljenje rezultata se meri, a oslobađanje ne. Zadatak dozvoljava najviše 6 brojeva; 7 i 8 su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: Hipov algoritam",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10);
        const s = at(6), one = at(1), pct = (a, b) => num(Math.round((a / b - 1) * 100)), names = { insert_everywhere: "umetanje", used_marks: "oznake", swap_in_place: "zamene", next_order: "sledeći redosled" };
        const lost = bench.all.flatMap((r) => { const b = Object.keys(names).reduce((a, k) => (r[k] < r[a] ? k : a)); return r[b] < r.heap * 0.97 ? [`za n = ${r.n} ${names[b]} traje ${round(r[b])} ns, a Hipov algoritam ${round(r.heap)} ns`] : []; });
        return `<p>Svih pet rešenja je O(n · n!), jer toliko brojeva ima sam rezultat. Odlučuje posao između dva redosleda, a ovde je to jedna zamena. Za 6 brojeva, najviše što zadatak dozvoljava, svih 720 redosleda nastane za ${us(s.heap)} µs.</p>
        <ul><li><b>Zašto ne sledeći redosled:</b> najbliži je, za n = 6 ${s.next_order > s.heap ? `sporiji ${pct(s.next_order, s.heap)} %` : `čak brži ${pct(s.heap, s.next_order)} %`}. Ne traži dodatnu memoriju i daje uređen rezultat, pa je odličan izbor ako ti je poredak važan ili ne želiš da pamtiš pravilo o parnosti.</li>
        <li><b>Zašto ne zamene sa vraćanjem:</b> svaka zamena se radi dvaput, i za n = 6 je to ${pct(s.swap_in_place, s.heap)} % više vremena. Na razgovoru za posao je ipak dobar izbor, jer se lako izvede iz glave.</li>
        <li><b>Zašto ne umetanje:</b> svaki redosled se gradi od kraćeg koji se posle baci. Za n = 6 je sporije ${pct(s.insert_everywhere, s.heap)} %.</li>
        <li><b>Zašto ne oznake:</b> na svakom mestu pregleda i uzete brojeve, pa je za n = 6 sporije ${pct(s.used_marks, s.heap)} %.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Tu zauzimanje brojača košta više od celog posla.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Šta je zajedničko, a šta ne", `
          <p>Svako rešenje mora n! puta da zauzme memoriju i prepiše n brojeva. Kod malih n je to najveći deo posla, i isti je za sve. Zato razlike nisu ogromne, iako neka rešenja rade višestruko manje koraka između dva redosleda.</p>
          <p>Da se redosledi ne čuvaju, nego samo obilaze, razlika bi bila veća.</p>`],
        ["Posao između dva redosleda", `
          <table><thead><tr><th>rešenje</th><th>da bi se stiglo do sledećeg</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>umetanje</td><td>prepiši kraći redosled, pomeri deo udesno</td><td>svi kraći redosledi</td></tr>
          <tr><td>oznake</td><td>vrati izbore, pa pregledaj sve brojeve</td><td>oznake, spisak, rekurzija</td></tr>
          <tr><td>zamene</td><td>poništi zamenu, pa uradi novu</td><td>rekurzija</td></tr>
          <tr><td>sledeći redosled</td><td>nađi rep, jedna zamena, obrni rep</td><td>ništa</td></tr>
          <tr><td>Hipov algoritam</td><td>jedna zamena</td><td>brojači</td></tr></tbody></table>`],
        ["Kako čitati grafikon", `
          <p>Osa n je kratka, a vreme ipak raste hiljadama puta. Svaki novi broj množi posao sa n, pa je korak sa 7 na 8 osam puta duži. Zato nema svrhe pitati koje rešenje radi za n = 20: nijedno. Dvadeset brojeva ima oko 2,4 · 10<sup>18</sup> redosleda.</p>
          <p>Linije su skoro paralelne, jer je složenost svih pet ista.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Samo svi redosledi, bilo kojim redom:</b> Hipov algoritam.</li>
          <li><b>Rezultat po veličini, ili ima jednakih brojeva:</b> sledeći redosled.</li>
          <li><b>Postoje uslovi</b>, na primer da dva broja ne smeju da budu susedi: oznake ili zamene. Samo vraćanje unazad može rano da odseče grane iz kojih nema rešenja. Vidi <a href="../../concepts/odsecanje.html">Odsecanje</a>.</li>
          <li><b>Redosledi se troše jedan po jedan:</b> sledeći redosled, jer ne pamti ništa osim samog niza.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Vraćanje unazad sa proverom <code>chosen.contains(&amp;x)</code></b> umesto oznaka. Isto rešenje kao drugo, samo se uzeti brojevi traže u spisku.</li>
          <li><b>Džonson-Troterov algoritam.</b> I on menja po jedan par, i to uvek susede. Uz svaki broj pamti smer kretanja, pa ima više posla od Hipovog, a ovde susedstvo ništa ne donosi.</li>
          <li><b>Redni broj redosleda.</b> Za svako k od 0 do n! − 1 može da se izračuna k-ti redosled, deljenjem sa faktorijelima. Korisno je kad treba samo jedan od njih. Za sve je sporije, jer se svaki računa ispočetka.</li>
          <li><b>Gotova biblioteka.</b> U praksi se često uzima <code>permutations</code> iz paketa <code>itertools</code>. LeetCode ga ne nudi, a ovde bi sakrio ono što se uči.</li></ul>`],
      ],
    },
  });
})();
