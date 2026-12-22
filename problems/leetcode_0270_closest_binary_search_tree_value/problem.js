// Closest Binary Search Tree Value: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  /** Realan broj za prikaz: bez greške u poslednjim decimalama, sa zarezom. */
  const real = (v) => String(Math.round(v * 1e6) / 1e6).replace(".", ",").replace("-", "−");

  // ---------- stablo i račun ----------
  const MAX_NODES = 9, MAX_LEVELS = 4, SIZE = 38, STEP = 62, PLACE = { x: 380, y: 34, dx: STEP, dy: 56 };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const order = (root) => tree.inorder(root);
  const ids = (n) => order(n).map((x) => x.id);
  const paint = (...pairs) => { const out = {}; for (const [list, state] of pairs) for (const i of list) out[i] = state; return out; };
  const away = (x, target) => Math.abs(x.val - target);
  /** Kao poređenje parova (udaljenost, vrednost) u Rustu. */
  const better = (x, y, target) => !y || away(x, target) < away(y, target) || (away(x, target) === away(y, target) && x.val < y.val);

  // ---------- crtanje ----------
  const ROW = 236;
  /** Stablo, ispod njega iste vrednosti u redu, a ispod reda cilj na svom mestu među njima. */
  function scene({ root, target }, f) {
    const at = tree.place(root, PLACE), all = order(root), xs = all.map((n) => at.get(n.id).x), i = all.findIndex((n) => n.val >= target);
    const x = i < 0 ? xs.at(-1) + 40 : all[i].val === target ? xs[i] : i === 0 ? xs[0] - 40 : xs[i - 1] + ((target - all[i - 1].val) / (all[i].val - all[i - 1].val)) * (xs[i] - xs[i - 1]);
    return [
      ...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: f.look?.[n.id] ?? "idle" }) }),
      ...all.map((n) => mark.cell(`v${n.id}`, at.get(n.id).x - 25, ROW, 50, 32, f.row === false ? "" : n.val, { size: 16, state: f.row === false ? "ghost" : f.look?.[n.id] ?? "idle" })),
      ...(f.row === false ? [] : [mark.pointer("target", x, ROW + 36, `cilj ${real(target)}`)]),
      mark.text("note", 380, 340, f.note, { anchor: "middle", cls: "strong", size: 15 }),
    ];
  }
  const H = 356, draw = (f, input) => scene(input, f);
  const best = (x, target) => `najbliža: ${x.val}, udaljena ${real(away(x, target))}`;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najbliža je uvek jedan od dva suseda cilja", height: H,
    lead: "Dato je binarno stablo pretrage i realan broj, cilj. Treba vratiti vrednost iz stabla koja je cilju najbliža. Kad su dve jednako blizu, vraća se manja.",
    frames({ root, target }) {
      const f = [], all = order(root), low = all.filter((x) => x.val <= target).at(-1), high = all.find((x) => x.val > target), two = [low, high].filter(Boolean);
      const win = low && (!high || away(low, target) <= away(high, target)) ? low : high, tie = low && high && away(low, target) === away(high, target);
      f.push({ row: false, look: {}, note: `cilj: ${real(target)}`, say: `Stablo ima ${nodes(all.length)}, a cilj je ${real(target)}. Cilj je realan broj i ne mora da bude u stablu.` });
      f.push({ look: {}, note: "sleva nadesno: od najmanje do najveće", say: "Svaka vrednost se spusti u svoju kolonu. Levo je u stablu sve manje, a desno sve veće, pa je red uređen. Cilj dobije mesto među njima." });
      f.push({ look: { ...paint([ids(root), "dim"], [two.map((x) => x.id), "compare"]) }, note: two.length === 2 ? `susedi cilja: ${low.val} i ${high.val}` : `cilj ima samo jednog suseda: ${two[0].val}`, say: two.length === 2 ? `Levo od ${low.val} je sve još manje, dakle dalje od cilja. Desno od ${high.val} je sve još veće. Zato <b>dolaze u obzir samo dva suseda cilja</b>, ma koliko stablo bilo.` : `Cilj je ${low ? "veći od svih ili jednak najvećoj" : "manji od svih"}, pa sa jedne strane nema suseda. Najbliža je krajnja vrednost, a sve ostale su iza nje.` });
      f.push({ look: { ...paint([ids(root), "dim"], [two.map((x) => x.id), "seen"]), [win.id]: "active" }, note: two.map((x) => `${x.val}: ${real(away(x, target))}`).join(", "), say: two.length === 2 ? `Udaljenosti su ${real(away(low, target))} za ${low.val} i ${real(away(high, target))} za ${high.val}. ${tie ? "<b>Jednake su</b>, i tada po pravilu zadatka važi manja vrednost." : `Bliža je ${win.val}.`}` : `Udaljenost je ${real(away(win, target))}. Nema sa čim da se poredi.` });
      f.push({ answer: win.val, look: { ...paint([ids(root), "dim"]), [win.id]: "found" }, note: `odgovor: ${win.val}`, say: `Odgovor je <b>${win.val}</b>. ${win === root && two.length === 2 ? "To je koren, iako se u stablu do drugog suseda ide sve niže. Najbliža vrednost ne mora da bude pri dnu." : "Ostaje pitanje kako do suseda stići bez pravljenja celog reda."}` });
      return f;
    },
    draw,
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[4, 2, 5, 1, 3],  target = 3.714286  ->  4
[1],              target = 4.428571  ->  1</pre>
        <p>U prvom primeru je 4 udaljeno 0,285714, a 3 udaljeno 0,714286.</p>`],
      ["Ključno zapažanje", `
        <p>Vrednosti iz ${concept("binarno-stablo-pretrage", "stabla pretrage")}, poređane po veličini, cilj deli na dva dela. Iz levog dela je najbliža poslednja, a iz desnog prva. Sve ostale su iza njih. Pitanje „koja je najbliža“ se zato svodi na dve vrednosti: najveću koja nije veća od cilja i najmanju koja jeste.</p>`],
      ["Zamke", `
        <ul><li><b>Jednaka udaljenost daje manju vrednost.</b> Za cilj 3,5 između 3 i 4 odgovor je 3. Ako se pamti samo udaljenost i menja kad je nova strogo manja, pobeđuje ona koja je prva viđena, a to u stablu može da bude i veća.</li>
        <li><b>Poslednji posećen čvor nije obavezno odgovor.</b> Traženje cilja završi u jednom od suseda, a drugi je negde iznad njega.</li>
        <li><b>Cilj van opsega.</b> Tada postoji samo jedan sused.</li>
        <li><b>Zaokruživanje cilja na ceo broj.</b> Za 3,5 bi zaokruženo 4 dalo odgovor 4.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 10<sup>4</sup>, pa odgovor uvek postoji.</li>
        <li>Vrednosti su od 0 do 10<sup>9</sup>, a cilj od −10<sup>9</sup> do 10<sup>9</sup>.</li>
        <li>Da je stablo uravnoteženo se ne obećava. Sme da bude i lanac.</li></ul>`],
      ["Srodni zadaci", `
        <p>Obilazak od najmanje vrednosti koji ume da stane je ${problem("0230", "kth_smallest_element_in_a_bst", "Kth Smallest Element in a BST")}. Silazak koji na svakom čvoru odbaci jednu stranu je i ${problem("0235", "lowest_common_ancestor_of_a_bst", "Lowest Common Ancestor of a BST")}.</p>`],
    ],
  };

  // ---------- 1. celo stablo ----------
  const whole = {
    id: "celo", tab: "1. Celo stablo", name: "Celo stablo", file: "whole_tree", title: "Izmeri udaljenost svake vrednosti", height: H,
    time: "O(n)", space: "O(h)",
    lead: "Obiđi sve čvorove i zapamti onaj sa najmanjom udaljenošću. Red u stablu se ne koristi, pa isto radi i za obično binarno stablo.",
    pro: "Ne zavisi od reda u stablu, pa ne može da pogreši zbog njega", con: "Meri i vrednosti za koje se odmah vidi da su iza boljih",
    why: [["Prednost", "Radi i kad stablo nije uređeno."], ["Mana", "Uvek n poseta, i kad je cilj baš u korenu."]],
    frames({ root, target }) {
      const f = [], seen = [], idle = [], all = order(root), low = all.filter((x) => x.val <= target).at(-1), high = all.find((x) => x.val > target);
      let top = null, told = false;
      f.push({ look: { [root.id]: "active" }, note: "još ništa nije izmereno", hl: ["let mut best = (f64::INFINITY, i32::MAX);"], say: "Na početku je najbolja udaljenost beskonačna, pa će je prva izmerena vrednost sigurno popraviti." });
      const go = (x) => {
        if (!x) return;
        const old = top, wins = better(x, top, target), equal = old && away(x, target) === away(old, target);
        if (wins) top = x;
        seen.push(x.id);
        const useless = x !== low && x !== high;
        if (useless) idle.push(x);
        f.push({ look: { ...paint([seen, "seen"]), [x.id]: "active", ...(top === x ? {} : { [top.id]: "found" }) }, note: best(top, target), hl: ["let away = (f64::from(node.val) - target).abs();", ...(wins ? ["*best = (away, node.val);"] : [])],
          say: `${x.val} je ${away(x, target) ? `udaljena ${real(away(x, target))}` : "jednaka cilju"}. ${!old ? "Prva je, pa je zasad i najbliža." : wins ? (equal ? `Jednako je daleko kao ${old.val}, ali je <b>manja</b>, pa pobeđuje.` : `Bliža je od ${old.val}.`) : equal ? `Jednako je daleko kao ${old.val}, ali je veća, pa ostaje ${old.val}.` : `Ostaje ${old.val}.`} ${useless && !told ? "Ova poseta nije bila potrebna: između nje i cilja postoji još neka vrednost." : ""}` });
        if (useless) told = true;
        go(x.left); go(x.right);
      };
      go(root);
      f.push({ answer: top.val, look: { ...paint([ids(root), "dim"], [idle.map((x) => x.id), "compare"]), [top.id]: "found" }, note: `posećeno: ${seen.length}, odgovor: ${top.val}`, hl: ["best.1"], say: `Odgovor je <b>${top.val}</b>. ${plural(seen.length, "Izmerena je", "Izmerene su", "Izmereno je")} ${seen.length} ${plural(seen.length, "vrednost", "vrednosti", "vrednosti")}. ${idle.length ? `${idle.length === 1 ? "Suvišna je bila" : "Suvišne su bile"} ${join(idle.map((x) => x.val))}: nisu susedi cilja.` : "Ovde nijedna nije bila suvišna."}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Najmanja udaljenost je najmanji broj u nizu udaljenosti, a niz se dobije ${concept("obilazak-stabla", "obilaskom")}. Kojim redom, svejedno je, pa je uzet najkraći za pisanje: čvor, levo, desno.</p>`],
      ["Kako se rešava jednakost", `
        <p>Pamti se par (udaljenost, vrednost), a parovi se porede redom: prvo udaljenost, pa vrednost. Kad su udaljenosti jednake, manja vrednost čini manji par. Tako se pravilo zadatka ne piše kao poseban uslov.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, uvek. <b>Memorija, O(h)</b> za otvorene pozive. Na lancu od 10.000 čvorova je to 10.000 poziva, i toliko staje i u nit sa 2 MB stack-a, čak i bez optimizacije. Više mesta traži rekurzivno oslobađanje takvog lanca: bez optimizacije ono u 2 MB ne staje, pa ga test pušta u većoj niti.</p>`],
      ["Zamke", `
        <ul><li><b>Samo udaljenost, uz znak &lt;.</b> Tada kod jednakih pobeđuje ona koja je prva viđena. U ovom obilasku je to roditelj, a on sme da bude i veći.</li>
        <li><b>Početna vrednost 0.</b> Ako se umesto beskonačnosti krene od neke „obične“ vrednosti, ona može da ispadne odgovor iako nije u stablu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(away, node.val) < *best")} poredi dva para član po član. Za ${concept("f64", "f64")} postoji samo delimičan red, zbog NaN, ali poređenje ${code("<")} radi, a NaN ovde ne može da nastane.</li>
        <li>${code("f64::from(node.val)")} je tačno za svaki ${code("i32")}, jer f64 čuva cele brojeve do 2<sup>53</sup>.</li>
        <li>${concept("let-else", "let else")} na početku odmah vraća za prazno mesto.</li></ul>`],
    ],
  };

  // ---------- 2. po redu ----------
  const stop = {
    id: "po-redu", tab: "2. Po redu", name: "Po redu do cilja", file: "stop_after", title: "Kreni od najmanje i stani čim se cilj pređe", height: H,
    time: "O(h + k)", space: "O(h)",
    lead: "Obilazak levo, čvor, desno daje vrednosti od najmanje ka najvećoj. Prva koja nije manja od cilja je njegov desni sused, a ona pre nje levi. Ostatak stabla se ne gleda.",
    pro: "Nađe oba suseda cilja i sigurno zna da su to oni", con: "Prođe kroz sve što je manje od cilja, a to može da bude celo stablo",
    why: [["Prednost", "Lako se proširi na nekoliko najbližih: samo se nastavi dalje."], ["Mana", "Cena zavisi od toga gde je cilj, a ne od visine stabla."]],
    frames({ root, target }) {
      const f = [], stack = [], past = [], all = order(root);
      let below = null, spot = root;
      const look = (o) => ({ ...paint([past.map((x) => x.id), "seen"], [stack.map((x) => x.id), "compare"], [below ? [below.id] : [], "found"]), ...o });
      const down = () => { while (spot) { stack.push(spot); spot = spot.left; } };
      down();
      f.push({ look: look(), note: `na steku: ${stack.map((x) => x.val).join(", ")}`, hl: ["spot = node.borrow().left.clone();", "stack.push(node);"], say: `Od korena se ide levo dok može, i svaki čvor ostaje na steku. Poslednji, ${stack.at(-1).val}, je najmanja vrednost u stablu.` });
      for (;;) {
        const x = stack.pop();
        if (!x) {
          f.push({ answer: below.val, look: { ...paint([ids(root), "dim"]), [below.id]: "found" }, note: `odgovor: ${below.val}`, hl: ["return below.expect(\"stablo ima bar jedan čvor\");"], say: `Stek je prazan, a nijedna vrednost nije dostigla cilj. Najbliža je poslednja, <b>${below.val}</b>. Posećeno je celo stablo.` });
          return f;
        }
        if (x.val >= target) {
          const left = below && target - below.val <= x.val - target, win = left ? below : x, tie = below && target - below.val === x.val - target, rest = all.length - past.length - 1;
          f.push({ look: { ...look(), [x.id]: "active" }, note: below ? `susedi cilja: ${below.val} i ${x.val}` : `${x.val} je prva, i već nije manja`, hl: ["if f64::from(val) >= target {"], say: `${x.val} ${x.val === target ? "je jednaka cilju" : "je prva veća od cilja"}. ${below ? `Pre nje je bila ${below.val}, pa su to dva suseda.` : "Pre nje nije bilo nijedne, pa levog suseda nema."} ${rest ? `Preostale (${rest}) su još veće, i ne moraju da se gledaju.` : ""}` });
          f.push({ answer: win.val, look: { ...paint([ids(root), "dim"], [[x, below].filter(Boolean).map((y) => y.id), "compare"]), [win.id]: "found" }, note: `odgovor: ${win.val}`, hl: [left ? "Some(b) if target - f64::from(b) <= after => b," : "_ => val,"], say: `${below ? `${below.val} je udaljena ${real(target - below.val)}, a ${x.val} je udaljena ${real(x.val - target)}. ${tie ? "Jednako su daleko, a zbog znaka ≤ pobeđuje manja." : ""} ` : ""}Odgovor je <b>${win.val}</b>. Posećeno je ${past.length + 1} od ${all.length}.` });
          return f;
        }
        const old = below;
        below = x; past.push(x); spot = x.right; down();
        f.push({ look: { ...look(), [x.id]: "active" }, note: `poslednja manja od cilja: ${x.val}`, hl: ["below = Some(val);", "spot = node.borrow().right.clone();"], say: `${x.val} je manja od ${real(target)}, pa je zasad levi sused cilja${old ? `. ${old.val} više nije potrebna` : ". Bolji može da bude samo neki koji dolazi posle"}.${x.right ? ` Sledeća je najmanja iz desnog podstabla, ${stack.at(-1).val}.` : ""}` });
      }
    },
    draw,
    article: [
      ["Ideja", `
        <p>${concept("obilazak-stabla", "Obilazak po redu")} pretvara stablo u uređen niz, a u uređenom nizu je mesto cilja tamo gde se prvi put pojavi vrednost koja nije manja od njega. Niz se pri tom ne zapisuje: potrebna je samo poslednja viđena vrednost.</p>`],
      ["Zašto sme da stane", `
        <p>Sve što dolazi posle je veće od vrednosti na kojoj se stalo, a ona je već desno od cilja. Dakle, sve je dalje. Sve što je bilo pre poslednje manje je manje i od nje, pa je i to dalje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h + k)</b>, gde je k broj vrednosti manjih od cilja: silazak do najmanje, pa jedna po jedna. Kad je cilj ispod svih, gotovo je posle jednog silaska. Kad je iznad svih, obiđe se celo stablo, svih 10.000 čvorova.</p>
        <p><b>Memorija, O(h)</b> za stek.</p>`],
      ["Zamke", `
        <ul><li><b>Cilj veći od svih.</b> Petlja tada ne naiđe ni na jednu vrednost koja je dovoljno velika. Odgovor je poslednja viđena.</li>
        <li><b>Znak kod jednakosti.</b> Levi sused je uvek manji, pa mora da pobedi i kad je jednako daleko. Zato stoji ≤, a ne &lt;.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Option<i32>")} za ${code("below")} čuva i slučaj kad manje vrednosti nema. Sa brojem kao što je −1 bi isto pitanje bilo skriveno u vrednosti.</li>
        <li>Uslov uz šablon, ${code("Some(b) if ...")}, je ${concept("match-sa-uslovom", "match guard")}. Kad ne važi, i kad je ${code("None")}, bira se grana ${code("_")}.</li>
        <li>Stek drži ${concept("rc-i-refcell", "Rc")} veze. Kloniranje samo poveća brojač vlasnika, a podstablo se ne kopira.</li></ul>`],
    ],
  };

  // ---------- 3. silazak ----------
  const descend = {
    id: "silazak", tab: "3. Silazak", name: "Silazak ka cilju", file: "descend", title: "Traži cilj, i usput pamti najbližu", height: H, best: true, technique: ["Binary search"],
    time: "O(h)", space: "O(1)",
    lead: "Ide se kao da se cilj traži u stablu: levo ako je manji od čvora, inače desno. Oba njegova suseda su na tom putu, pa je dovoljno zapamtiti najbližu vrednost sa puta.",
    pro: "Jedan put od korena naniže, bez steka i bez rekurzije", con: "Važi samo za stablo pretrage, a na lancu ne štedi mnogo",
    why: [["Zašto ovo", "Najmanje posećenih čvorova i nikakva dodatna memorija."], ["Kada ne", "Kad treba više najbližih vrednosti: tada treba i put nazad."]],
    frames({ root, target }) {
      const f = [], gone = [], way = [], n = order(root).length;
      let top = null, spot = root;
      f.push({ look: { [root.id]: "active" }, note: `cilj: ${real(target)}`, hl: ["let mut spot = root;"], say: "Kreće se od korena. Nijedna vrednost još nije izmerena." });
      while (spot) {
        const x = spot, old = top, wins = better(x, top, target), equal = old && away(x, target) === away(old, target), left = target < x.val;
        if (wins) top = x;
        const off = left ? x.right : x.left, cut = ids(off);
        spot = left ? x.left : x.right;
        const look = () => ({ ...paint([gone, "dim"], [way.map((y) => y.id), "seen"]), [x.id]: "active", ...(top === x ? {} : { [top.id]: "found" }) });
        f.push({ look: look(), note: best(top, target), hl: ["let away = (val - target).abs();", ...(wins ? ["best = (away, node.val);"] : [])], say: `${x.val} je ${away(x, target) ? `udaljena ${real(away(x, target))}` : "jednaka cilju"}. ${!old ? "Prva je, pa je zasad najbliža." : wins ? (equal ? `Jednako je daleko kao ${old.val}, ali je <b>manja</b>, pa pobeđuje.` : `Bliža je od ${old.val}.`) : equal ? `Jednako je daleko kao ${old.val}, ali je veća, pa ostaje ${old.val}.` : `Ostaje ${old.val}, viđena ranije na putu.`}` });
        gone.push(...cut); way.push(x);
        if (cut.length || spot) f.push({ look: { ...look(), ...(spot ? { [spot.id]: "compare" } : {}) }, note: cut.length ? `otpada: ${order(off).map((y) => y.val).join(", ")}` : `dalje: ${left ? "levo" : "desno"}`, hl: [left ? "node.left.clone()" : "node.right.clone()"],
          say: `Cilj je ${left ? "manji od" : x.val === target ? "jednak" : "veći od"} ${x.val}, pa se ide ${left ? "levo" : "desno"}. ${cut.length ? `${left ? "Desno" : "Levo"} od ${x.val} ${cut.length === 1 ? "je vrednost koja je" : "su vrednosti koje su"} od cilja još dalje nego ${x.val}, pa ${plural(cut.length, "otpada", "otpadaju", "otpada")} ${nodes(cut.length)}. Sama ${x.val} je već izmerena.` : `Na drugoj strani nema ničega.`}${spot ? "" : ` Ali ${left ? "levo" : "desno"} više nema čvorova.`}` });
      }
      f.push({ answer: top.val, look: { ...paint([ids(root), "dim"], [way.map((y) => y.id), "seen"]), [top.id]: "found" }, note: `posećeno ${way.length} od ${n}, odgovor: ${top.val}`, hl: ["best.1"], say: `Put je gotov, a najbliža sa njega je <b>${top.val}</b>. ${top !== way.at(-1) ? `Poslednja posećena, ${way.at(-1).val}, nije odgovor. Zato je pamćenje usput neophodno.` : "Ovde je to i poslednja posećena, ali ne mora uvek da bude."} ${plural(way.length, "Posećen je", "Posećena su", "Posećeno je")} ${nodes(way.length)} od ${n}.` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("binarna-pretraga", "binarna pretraga")} kojoj ne smeta što cilja možda nema. Svaki korak odbaci celo jedno podstablo, a vrednost u kojoj se skrenulo ostaje zapamćena ako je najbliža dosad.</p>`],
      ["Zašto odbačena strana ne može da sadrži odgovor", `
        <p>Neka je cilj manji od tekuće vrednosti v. Sve desno je veće od v, a v je već veća od cilja. Zato je svaka desna vrednost dalje od cilja nego v. Kako je v izmerena pre skretanja, ništa se ne gubi. Za skretanje udesno važi isto, samo okrenuto; tamo su odbačene manje vrednosti, i strogo su dalje, pa ni pravilo o jednakosti ne može da ih vrati.</p>`],
      ["Zašto su oba suseda na putu", `
        <p>Levi sused cilja je poslednja vrednost od koje se skrenulo desno, a desni sused poslednja od koje se skrenulo levo. Put ide između njih sve do praznog mesta, tamo gde bi cilj bio umetnut. Jedan od njih je poslednji čvor puta, a drugi bilo gde iznad, možda i sam koren.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h).</b> U uravnoteženom stablu od 10.000 čvorova je to najviše 14 poseta. U lancu ih je do 10.000, kao i kod ostalih rešenja.</p>
        <p><b>Memorija, O(1):</b> tekući čvor i jedan par brojeva.</p>`],
      ["Zamke", `
        <ul><li><b>Vraćanje poslednjeg čvora.</b> Radi kad je odgovor pri dnu, a pogreši kad je iznad. Početni primer je takav.</li>
        <li><b>Rano stajanje kad udaljenost poraste.</b> Udaljenost na putu ne opada stalno: od 50 za cilj 46 se ide na 20, pa tek onda ka 40.</li>
        <li><b>Jednakost.</b> Prva viđena od dve jednako daleke može da bude veća. Zato se poredi i vrednost.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let node = node.borrow();")} pod istim imenom zameni čvor pozajmicom. Stari ${code("Rc")} i dalje živi do kraja kruga, pa pozajmica ima na šta da pokazuje.</li>
        <li>Vrednost se iz ${code("i32")} pretvara u ${code("f64")}, a ne cilj u ${code("i32")}. Obrnuto bi odsekao decimale, i 3,9 bi postalo 3.</li>
        <li>Rezultat je ${code("best.1")}, sačuvan kao ${code("i32")}, pa nema vraćanja iz realnog u ceo broj.</li></ul>`],
    ],
  };

  LC.start({
    number: 270, title: "Closest Binary Search Tree Value", difficulty: "Lako", url: "https://leetcode.com/problems/closest-binary-search-tree-value/", strict: true,
    meta: {
      date: "2026-12-22",
      card: "opseg-u-uredjenom",
      summary: "Vrednost iz stabla pretrage koja je najbliža zadatom realnom broju; kod jednake udaljenosti manja.",
      topics: ["Binary search tree"],
      techniques: ["Binary search", "Recursion", "Tree traversal"],
      structures: ["Binary search tree", "Stack"],
      rust: ["borrow and borrow_mut", "clone", "f64", "let else", "match guards", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo pretrage, po nivoima", size: 42 }, { id: "target", label: "cilj", size: 9 }],
      presets: [
        { label: "Odgovor je koren", values: { t: "50, 20, 80, 10, 30, 60, 90, null, null, null, 40", target: "46" } },
        { label: "Jednako blizu: važi manja", values: { t: "50, 20, 80, 10, 30, 60, 90, null, null, null, 40", target: "45" } },
        { label: "LeetCode 1", values: { t: "4, 2, 5, 1, 3", target: "3.714286" } },
        { label: "LeetCode 2", values: { t: "1", target: "4.428571" } },
        { label: "Cilj ispod svih", values: { t: "50, 20, 80, 10, 30", target: "-7.5" } },
        { label: "Cilj iznad svih", values: { t: "50, 20, 80, 10, 30, 60, 90", target: "200" } },
        { label: "Lanac udesno", values: { t: "10, null, 20, null, 30, null, 40", target: "25" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = order(root).map((x) => x.val);
        if (!all.length) throw new Error("stablo: treba bar jedan čvor.");
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => x < 0 || x > 9999)) throw new Error("stablo: za prikaz su vrednosti od 0 do 9999.");
        const bad = all.findIndex((x, i) => i && all[i - 1] >= x);
        if (bad > 0) throw new Error(`stablo: nije stablo pretrage, jer obilazak po redu daje ${all[bad - 1]} pre ${all[bad]}.`);
        const text = v.target.trim().replace(",", "."), target = Number(text);
        if (!/^-?\d+(\.\d{1,6})?$/.test(text) || Math.abs(target) > 99999) throw new Error("cilj: broj od -99999 do 99999, sa najviše šest decimala.");
        return { root, target };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_NODES), wide = rnd() < 0.5 ? 14 : 10000, set = new Set();
        while (set.size < n) set.add(Math.floor(rnd() * wide));
        const v = [...set].sort((a, b) => a - b);
        const grow = (from, m, room) => {
          if (!m) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, m - 1 - half), hi = Math.min(m - 1, half), at = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: v[from + at], left: grow(from, at, room - 1), right: grow(from + at + 1, m - 1 - at, room - 1) };
        };
        const i = Math.floor(rnd() * n), kind = rnd();
        // Cilj: baš vrednost, tačna sredina dve susedne, ili bilo gde, i van opsega.
        const target = kind < 0.2 ? v[i] : kind < 0.5 && i ? (v[i] + v[i - 1]) / 2 : Math.round((rnd() * 1.4 - 0.2) * wide * 100) / 100;
        return { root: tree.parse(tree.format(grow(0, n, MAX_LEVELS))), target };
      },
      /** U milionitim delovima, celim brojevima: nijedna vrednost nije bliža, a jednako blizu nije nijedna manja. */
      valid({ root, target }, ans) {
        const goal = Math.round(target * 1e6), far = (x) => Math.abs(x * 1e6 - goal), all = order(root).map((x) => x.val);
        return all.includes(ans) && all.every((x) => far(x) > far(ans) || (far(x) === far(ans) && x >= ans));
      },
    },
    scenes: [task, whole, stop, descend],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["anywhere", "cilj bilo gde"], ["low", "cilj ispod najmanje"], ["chain", "lanac udesno"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme je za jedan poziv. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, nad mnogo različitih ciljeva. Stablo je uravnoteženo, osim lanca, a čvorovi su u memoriji razbacani. Oslobađanje stabla se ne meri.",
      verdictTitle: "Izabrano: silazak ka cilju",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(a / b < 20 ? Math.round((a / b) * 10) / 10 : Math.round(a / b));
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { whole_tree: "celo stablo", stop_after: "po redu do cilja" }, kinds = { anywhere: "cilj bilo gde", low: "cilj ispod najmanje", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.descend).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.descend)}`)));
        const a = at("anywhere", 10000), s = at("anywhere", 10), l = at("low", 10000), c = at("chain", 10000);
        return `<p>Ima najbolju složenost i po vremenu i po memoriji. U uravnoteženom stablu od 10.000 čvorova treba mu ${t(a.descend)}, obilasku po redu ${t(a.stop_after)}, a merenju celog stabla ${t(a.whole_tree)}.</p>
        <ul><li><b>Koliko red u stablu vredi:</b> za 10.000 čvorova ${x(a.whole_tree, a.descend)} puta, a već za 10 čvorova ${x(s.whole_tree, s.descend)} puta.</li>
        <li><b>Najbolji slučaj za obilazak po redu</b> je cilj ispod najmanje vrednosti. Tada i on samo siđe do dna: ${t(l.stop_after)} prema ${t(l.descend)}. Razliku pravi stek, koji silazak nema.</li>
        <li><b>Lanac:</b> tu je i silazak O(n), pa su mu vremena blizu obilaska po redu: ${t(c.descend)} i ${t(c.stop_after)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom rasporedu i veličini"}.</li></ul>`;
      },
      article: [
        ["Koliko svako rešenje zna", `
          <table><thead><tr><th>rešenje</th><th>šta koristi od reda</th><th>koje čvorove poseti</th></tr></thead><tbody>
          <tr><td>celo stablo</td><td>ništa</td><td>sve</td></tr>
          <tr><td>po redu</td><td>posle prve veće su sve veće</td><td>sve manje od cilja i još jednu</td></tr>
          <tr><td>silazak</td><td>na jednoj strani su sve dalje</td><td>jedan put do dna</td></tr></tbody></table>`],
        ["U stvarnom programu", `
          <p>Pitanje „koja ponuđena vrednost je najbliža“ se obično postavlja nad uređenim nizom ili tabelom u bazi, a ne nad sopstvenim stablom. Oblik je isti: nađi mesto cilja, pa uporedi dva suseda.</p>
          <ul><li>U uređenom nizu mesto daje ${concept("partition-point", "partition_point")}.</li>
          <li>U ${code("BTreeMap")}-u su to ${code("range(..=t).next_back()")} i ${code("range(t..).next()")}.</li></ul>
          <p>Koja pobeđuje kad su jednako daleko mora da se odluči unapred, jer dva sasvim ispravna programa tu daju različit odgovor.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva silaska</b>, jedan za najveću vrednost koja nije iznad cilja, drugi za najmanju koja nije ispod. Tačno i jasno, ali oba puta su isti put, pa se posao samo udvostruči.</li>
          <li><b>Rekurzivan silazak.</b> Uporedi tekuću vrednost sa odgovorom iz jednog podstabla. Isti čvorovi, uz memoriju O(h).</li>
          <li><b>Ceo obilazak u niz, pa najmanja udaljenost.</b> Isto što i prvo rešenje, uz još O(n) memorije.</li>
          <li><b>${concept("morisov-obilazak", "Morisov obilazak")}.</b> Smanjio bi memoriju drugog rešenja na O(1), ali menja veze u stablu dok radi, a silazak ima O(1) i bez toga.</li></ul>`],
      ],
    },
  });
})();
