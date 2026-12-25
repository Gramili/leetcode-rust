// House Robber III: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const houses = (n) => `${n} ${plural(n, "kuća", "kuće", "kuća")}`;
  const housesAcc = (n) => `${n} ${plural(n, "kuću", "kuće", "kuća")}`;
  const sum = (xs) => xs.reduce((s, x) => s + x, 0);
  const vals = (list) => sum(list.map((n) => n.val));
  const plus = (xs) => xs.join(" + ");
  const adds = (list) => (list.length > 1 ? `${plus(list.map((n) => n.val))} = ${vals(list)}` : String(vals(list)));

  // ---------- stablo i račun ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 38, PLACE = { x: 380, y: 34, dx: 62, dy: 50 }, ROW = 286;
  const kids = (n) => [n.left, n.right].filter(Boolean);
  const grandkids = (n) => kids(n).flatMap(kids);
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const preorder = (n) => (n ? [n, ...preorder(n.left), ...preorder(n.right)] : []);
  const postorder = (n) => (n ? [...postorder(n.left), ...postorder(n.right), n] : []);
  /** Dva zbira za svako podstablo: { id: [bez kuće, sa kućom] }. */
  const pairs = (root) => { const p = {}; for (const n of postorder(root)) p[n.id] = [sum(kids(n).map((k) => Math.max(...p[k.id]))), n.val + sum(kids(n).map((k) => p[k.id][0]))]; return p; };
  /** Koje su kuće uzete u najboljem planu; kad je svejedno, kuća se preskače. */
  const plan = (root) => { const p = pairs(root), out = []; const go = (n, may) => { const take = may && p[n.id][1] > p[n.id][0]; if (take) out.push(n); for (const k of kids(n)) go(k, !take); }; go(root, true); return out; };
  const paint = (list, state, base = {}) => { const out = { ...base }; for (const n of list) out[n.id] = state; return out; };

  // ---------- crtanje ----------
  const note = (y, t, more) => [mark.text("note", 380, y, t ?? "", { anchor: "middle", cls: "strong", size: 15 }), mark.text("more", 380, y + 24, more ?? "", { anchor: "middle", cls: "label", size: 14 })];
  const drawTree = (f, root) => tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: f.look?.[n.id] ?? "idle" }) });
  /** Stablo, a ispod svakog čvora po jedno polje u svakom redu: f.rows[i] su brojevi, f.cells[i] boje. */
  const under = (names) => (f, { root }) => {
    const at = tree.place(root, PLACE), all = tree.inorder(root);
    return [...drawTree(f, root), ...names.flatMap((name, i) => {
      const y = ROW + i * 58;
      return [mark.text("row" + i, 380, y - 8, name, { anchor: "middle", cls: "label", size: 14 }), ...all.map((n) => {
        const v = f.rows?.[i]?.[n.id];
        return mark.cell(`v${i}_${n.id}`, at.get(n.id).x - 24, y, 48, 30, v ?? "", { size: 15, state: v == null ? "ghost" : f.cells?.[i]?.[n.id] ?? "seen" });
      })];
    }), ...note(ROW + names.length * 58 + 4, f.note, f.more)];
  };
  const tall = (rows) => ROW + rows * 58 + 40;
  /** Poslednji kadar: uzete kuće su nađene, ostale prigušene. */
  const finish = (root, more) => { const win = plan(root); return { answer: Math.max(...pairs(root)[root.id]), look: paint(win, "found", paint(preorder(root), "dim")), note: win.length ? `uzeto: ${adds(win)}` : "uzeto: ništa, 0", ...more }; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Roditelj i dete ne smeju oba", height: 340,
    lead: "Kuće su čvorovi binarnog stabla, a broj je iznos u kući. Dve kuće spojene granom ne smeju obe da budu uzete. Treba vratiti <b>najveći zbir</b>.",
    frames({ root }) {
      const f = [], all = preorder(root), n = all.length, best = Math.max(...pairs(root)[root.id]), depth = {};
      (function walk(x, d) { depth[x.id] = d; for (const k of kids(x)) walk(k, d + 1); })(root, 0);
      f.push({ note: houses(n), say: `U stablu ${plural(n, "je", "su", "je")} ${houses(n)}. Svaka grana je jedna zabrana: ako se uzme roditelj, dete se preskače, i obrnuto. Kuće koje nisu spojene ne smetaju jedna drugoj, pa ni dva deteta istog roditelja.` });
      if (n > 1) {
        const parts = [0, 1].map((r) => all.filter((x) => depth[x.id] % 2 === r)), good = parts.reduce((a, b) => (vals(b) > vals(a) ? b : a));
        f.push({ look: paint(good, "active", paint(all, "dim")), note: `svaki drugi nivo: ${vals(good)}`, say: `Prva pomisao: uzmi svaki drugi nivo. Parni nivoi daju ${vals(parts[0])}, a neparni ${vals(parts[1])}. ${vals(good) < best ? "To je dozvoljeno, ali nije najbolje." : "Ovde je to slučajno i najbolje."}` });
        const up = {}, got = new Set();
        for (const x of all) for (const k of kids(x)) up[k.id] = x;
        for (const x of [...all].sort((a, b) => b.val - a.val)) if (!got.has(up[x.id]) && !kids(x).some((k) => got.has(k))) got.add(x);
        const greedy = [...got];
        f.push({ look: paint(greedy, "compare", paint(all, "dim")), note: `uvek najveća slobodna: ${adds(greedy)}`, say: `Druga pomisao: uvek uzmi najveći iznos koji je još dozvoljen. Redom su to ${greedy.map((x) => x.val).join(", ")}, ukupno ${vals(greedy)}. ${vals(greedy) < best ? "Ni to nije najbolje: velika kuća ume da isključi više manjih koje zajedno vrede više od nje." : "Ovde prolazi, ali ne uvek: velika kuća ume da isključi više manjih koje zajedno vrede više od nje."}` });
        const look = paint([root], "active");
        if (root.left) Object.assign(look, paint(preorder(root.left), "compare"));
        if (root.right) Object.assign(look, paint(preorder(root.right), "seen"));
        f.push({ look, note: kids(root).length > 1 ? "leva i desna strana se ne dodiruju" : "sve ostalo je ispod jednog deteta", say: `Ključno zapažanje: ${kids(root).length > 1 ? "leva i desna strana su spojene samo preko korena. Kad se za koren odluči, svaka se rešava za sebe" : "ostatak stabla je sa korenom spojen samo jednom granom"}. O detetu treba znati samo jedno: <b>da li sme da bude uzeto</b>. Isto važi za svaki čvor, ne samo za koren.` });
      }
      const win = plan(root), skipped = all.find((x) => !win.includes(x) && kids(x).some((k) => !win.includes(k)));
      f.push(finish(root, { say: `Najbolje je <b>${best}</b>${win.length > 1 ? `, kao ${adds(win)}` : ""}. ${!best ? "Svi iznosi su nula, pa je svejedno šta se uzme." : skipped ? `Kuća ${skipped.val} i njeno dete ${kids(skipped).find((k) => !win.includes(k)).val} preskočeni su zajedno. Zabrana kaže šta ne sme zajedno, a ne da se mora uzimati naizmenično.` : ""}` }));
      return f;
    },
    draw: (f, { root }) => [...drawTree(f, root), ...note(300, f.note, f.more)],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[3, 2, 3, null, 3, null, 1]  ->  7   (3 + 3 + 1)
[3, 4, 5, 1, 3, null, 1]     ->  9   (4 + 5)</pre>
        <p>U drugom primeru se preskače koren, jer dva deteta zajedno vrede više nego on i unuci. Vraća se samo zbir, a ne i spisak kuća.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 10<sup>4</sup>, a oblik je bilo kakav, pa i lanac dubine 10.000.</li>
        <li>Iznosi su od 0 do 10<sup>4</sup>. Ceo zbir je najviše sto miliona, pa ${code("i32")} staje.</li>
        <li>Nema negativnih iznosa, pa preskakanje svega nikad nije bolje od uzimanja bar jedne kuće.</li></ul>`],
      ["Isto pitanje, treći put", `
        <p>U zadatku ${problem("0198", "house_robber", "", "House Robber")} su kuće bile u nizu, a u ${problem("0213", "house_robber_2", "", "House Robber II")} u krugu. Lanac je stablo u kome svaki čvor ima najviše jedno dete, pa je prvi zadatak poseban slučaj ovog. Novo je račvanje: ispod uzete kuće može da ostane više nezavisnih delova.</p>`],
      ["Ključno zapažanje", `
        <p>Neka je v bilo koja kuća. Ono ispod nje i ono iznad nje spaja samo ona sama. Zato se za podstablo ispod v može unapred izračunati odgovor, bez znanja o ostatku. Sa jednim izuzetkom: ostatak mora da zna da li je v uzeta, jer od toga zavisi roditelj. Dva odgovora po čvoru su dakle dovoljna, i to je ${concept("dp-na-stablu", "DP na stablu")}.</p>`],
      ["Zamke", `
        <ul><li><b>Svaki drugi nivo.</b> Daje dozvoljen plan, ali ume da bude mnogo lošiji. Dve preskočene kuće jedna ispod druge su sasvim u redu.</li>
        <li><b>Najveća prva.</b> Pohlepni izbor ovde nije tačan, što početni primer i pokazuje.</li>
        <li><b>Pomešati „ne uzima se“ i „ne sme da se uzme“.</b> Kad se roditelj preskoči, dete <b>sme</b> da bude uzeto, ali ne mora.</li>
        <li><b>Prepoznavanje čvora po iznosu.</b> Iznosi se ponavljaju, pa ko pamti odgovore mora da ih veže za sam čvor.</li></ul>`],
    ],
  };

  // ---------- 1. svaki plan ----------
  const every = {
    id: "svaki_plan", tab: "1. Svaki plan", name: "Svaki plan", file: "every_plan", technique: ["Brute force", "Recursion"], title: "Ili kuća i unuci, ili samo deca", height: tall(2),
    time: "O(1,6ⁿ)", space: "O(h)",
    lead: "Za svaku kuću dva predloga: preskoči je i pitaj decu, ili je uzmi i pitaj unuke. Bolji pobeđuje. Pravilo je tačno, ali se unuci pitaju dvaput: jednom preko dece, jednom direktno.",
    pro: "Pravilo iz zadatka prepisano u kod, i lako se proverava", con: "Kuća na dubini d se pita sve češće kako d raste; dugačak lanac ne bi završio nikad",
    why: [["Prednost", "Polazna tačka: naredno rešenje je isti ovaj kod i jedna mapa."], ["Mana", "Ne poštuje ograničenja: lanac od 100 kuća bi tražio više od 10<sup>21</sup> poziva."]],
    frames({ root }) {
      const f = [], p = pairs(root), asked = {}, best = {}, order = postorder(root), n = order.length;
      const again = (x) => { asked[x.id] = (asked[x.id] ?? 0) + 1; return 1 + sum(kids(x).map(again)) + sum(grandkids(x).map(again)); };
      const total = () => sum(Object.values(asked));
      const snap = (o) => f.push({ rows: [{ ...asked }, { ...best }], more: `kuće su pitane ukupno ${total()} ${plural(total(), "put", "puta", "puta")}`, ...o });
      snap({ look: { [root.id]: "active" }, hl: ["best(&root)"], more: "", say: "Pitanje je: koliko najviše može iz podstabla ispod ove kuće? Prvo se postavi za koren. Da bi odgovorio, on pita decu, a ona svoju, pa prvi odgovori stižu od listova." });
      let told = false;
      for (const x of order) {
        asked[x.id] = (asked[x.id] ?? 0) + 1;
        const g = grandkids(x), extra = sum(g.map(again)), [skip, take] = p[x.id];
        best[x.id] = Math.max(skip, take);
        const look = { [x.id]: "active" };
        for (const y of g) Object.assign(look, paint(preorder(y), "compare"));
        const cells = [paint(g.flatMap(preorder), "compare", { [x.id]: "active" }), { [x.id]: "active" }];
        if (!kids(x).length) snap({ look, cells, hl: ["let mut take = node.val;", "skip.max(take)"], note: `uzmi ${x.val}`, say: `${x.val} je list. Preskakanje daje 0, a uzimanje ${x.val}.` });
        else if (!g.length) snap({ look, cells, hl: ["let skip = best(&node.left) + best(&node.right);", "skip.max(take)"], note: `preskoči: ${skip}   ili uzmi: ${take}`, say: `Kuća ${x.val}: ako se preskoči, ${kids(x).length > 1 ? "deca daju" : "dete daje"} ${kids(x).length > 1 ? `${plus(kids(x).map((k) => best[k.id]))} = ${skip}` : skip}. Ako se uzme, unuka nema, pa ostaje ${take}. Bolje je ${best[x.id]}.` });
        else { snap({ look, cells, hl: ["let skip = best(&node.left) + best(&node.right);", "take += best(&child.left) + best(&child.right);", "skip.max(take)"], note: `preskoči: ${skip}   ili uzmi: ${plus([x.val, ...g.map((y) => best[y.id])])} = ${take}`, say: `Kuća ${x.val}: preskakanje daje ${skip}. Za uzimanje se pitaju unuci, a oni to pitanje dobijaju <b>po drugi put</b>. ${told ? `Istaknuti deo se računa ispočetka: još ${extra} ${plural(extra, "pitanje", "pitanja", "pitanja")}.` : `Ništa nije zapamćeno, pa se ceo istaknuti deo računa ispočetka, i to je još ${extra} ${plural(extra, "pitanje", "pitanja", "pitanja")}.`} Bolje je ${best[x.id]}.` }); told = true; }
      }
      const top = order.reduce((a, b) => (asked[b.id] > asked[a.id] ? b : a));
      snap(finish(root, { hl: ["best(&root)"], cells: [paint([top], "compare"), { [root.id]: "found" }], say: `Odgovor je <b>${best[root.id]}</b>. Za ${housesAcc(n)} je pitanje postavljeno ${total()} ${plural(total(), "put", "puta", "puta")}${asked[top.id] > 1 ? `, a kući ${top.val} ${asked[top.id] > 2 ? "čak " : ""}${asked[top.id]} puta. Što je kuća dublje, to je gore` : ". Ovako plitko stablo nema šta da ponovi"}.` }));
      return f;
    },
    draw: under(["koliko puta je kuća pitana", "najviše iz podstabla"]),
    article: [
      ["Ideja", `
        <p>O svakoj kući postoje samo dve odluke:</p>
        <ul><li><b>Preskoči je.</b> Tada za decu nema zabrane, i svako podstablo daje svoj najbolji zbir.</li>
        <li><b>Uzmi je.</b> Deca otpadaju, a za unuke opet nema zabrane.</li></ul>
        <pre>best(v) = max( best(levo) + best(desno),
               iznos(v) + zbir best(unuk) )</pre>`],
      ["Zašto je tačno", `
        <p>Svaki dozvoljen plan za podstablo ili sadrži v ili ne sadrži. Ako ne sadrži, sastoji se od plana za levo i plana za desno dete, bez ikakve veze između njih. Ako sadrži, u njemu nema dece, a ostatak su planovi za unuke. Oba slučaja su pokrivena, pa veći od dva zbira ne može da promaši.</p>`],
      ["Koliko pitanja", `
        <p>Kuću pitaju roditelj i deda. Zato je broj pitanja za nju zbir njihovih, i duž svakog puta naniže raste kao ${concept("fibonacijevi-brojevi", "Fibonačijevi brojevi")}: 1, 1, 2, 3, 5, 8. U lancu od n kuća to je oko 1,6ⁿ.</p>
        <p>Kod plitkog stabla je mnogo bolje: potpuno stablo od 1.000 kuća ima samo deset nivoa, pa se nijedna kuća ne pita više od 55 puta. O brzini odlučuje dubina, a ne broj kuća.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1,6ⁿ)</b> u najgorem slučaju, za lanac. <b>Memorija, O(h)</b>, samo otvoreni pozivi, gde je h visina stabla.</p>`],
      ["Zamka", `
        <p>Uz kuću koja se preskoči ne sme da stoji „dakle uzmi decu“. Pitanje je šta je najbolje <b>iz podstabla deteta</b>, a tamo odgovor može da bude i da se dete preskoči. Kod koji uzima decu bezuslovno zapravo računa svaki drugi nivo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[&node.left, &node.right].into_iter().flatten()")} prolazi samo kroz decu koja postoje: ${code("Option")} se u petlji ponaša kao spisak od nula ili jednog člana.</li>
        <li>${concept("let-else", "let else")} za prazno mesto odmah vraća 0.</li>
        <li>Dete se pozajmi još jednom, dok njegov roditelj još drži svoju pozajmicu. ${concept("borrow-i-borrow-mut", "borrow")} to dozvoljava, jer su sve pozajmice samo za čitanje.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Pamćenje", file: "memo", technique: ["Memoization", "Recursion"], title: "Isto pravilo, a svaki odgovor se zapiše", height: tall(1),
    time: "O(n)", space: "O(n)",
    lead: "Pravilo ostaje isto. Kad se odgovor za kuću izračuna, upiše se u mapu, pa svako sledeće pitanje za istu kuću samo pročita broj.",
    pro: "Iz sporog rešenja se dobije dodavanjem nekoliko redova", con: "Mapa ima upis za svaku kuću i više čitanja, a to je mnogo skuplje od samog računa",
    why: [["Prednost", "Ne traži da se smisli novi podatak: pamti se baš ono što se i pitalo."], ["Mana", "Odgovori ostaju zapisani do kraja, iako svaki treba samo roditelju i dedi."]],
    frames({ root }) {
      const f = [], p = pairs(root), known = {}, order = postorder(root), n = order.length;
      let reads = 0;
      const snap = (o) => f.push({ rows: [{ ...known }], more: `u mapi: ${Object.keys(known).length}, pročitano iz nje: ${reads}`, ...o });
      snap({ look: { [root.id]: "active" }, hl: ["best(&root, &mut HashMap::new())"], say: "Mapa je na početku prazna. Pre svakog računa se prvo pogleda da li je odgovor za tu kuću već zapisan. Ključ je adresa čvora, jer dve kuće mogu da imaju isti iznos." });
      let told = false;
      for (const x of order) {
        const g = grandkids(x), [skip, take] = p[x.id];
        reads += g.length;
        known[x.id] = Math.max(skip, take);
        const look = { [x.id]: "active", ...paint(g, "compare") }, cells = [{ [x.id]: "active", ...paint(g, "compare") }];
        if (!kids(x).length) snap({ look, cells, hl: ["known.insert(Rc::as_ptr(rc), answer);"], note: `zapisano: ${x.val}`, say: `List ${x.val}: odgovor je ${x.val}, i upisuje se u mapu.` });
        else snap({ look, cells, hl: g.length ? ["take += best(&child.left, known) + best(&child.right, known);", "let answer = skip.max(take);"] : ["let skip = best(&node.left, known) + best(&node.right, known);", "let answer = skip.max(take);"], note: `preskoči: ${skip}   ili uzmi: ${g.length ? `${plus([x.val, ...g.map((y) => known[y.id])])} = ` : ""}${take}`, say: g.length ? `Kuća ${x.val}: ${told ? "unuci su opet samo pročitani" : "za uzimanje trebaju unuci, a <b>njihovi odgovori već pišu u mapi</b>, jer su ih izračunali pozivi za decu. Ispod njih se više ne silazi"}. Veće od ${skip} i ${take} je ${known[x.id]}.` : `Kuća ${x.val}: ${kids(x).length > 1 ? "deca daju" : "dete daje"} ${skip}, a ona sama ${take}. Upisuje se ${known[x.id]}.` });
        if (g.length) told = true;
      }
      snap(finish(root, { hl: ["best(&root, &mut HashMap::new())"], cells: [{ [root.id]: "found" }], say: `Odgovor je <b>${known[root.id]}</b>. Svaka od ${n} ${plural(n, "kuće", "kuće", "kuća")} je izračunata tačno jednom, a ${reads ? `${reads} ${plural(reads, "ponovljeno pitanje je završeno", "ponovljena pitanja su završena", "ponovljenih pitanja je završeno")} čitanjem iz mape` : "ponovljenih pitanja nije ni bilo"}.` }));
      return f;
    },
    draw: under(["mapa: odgovor za podstablo"]),
    article: [
      ["Ideja", `
        <p>Različitih pitanja ima samo n, po jedno za svaku kuću. ${concept("memoizacija", "Memoizacija")} se zato isplati odmah: pre računa se pogleda u mapu, a posle računa se u nju upiše.</p>`],
      ["Zašto se sme pamtiti", `
        <p>Odgovor za podstablo ne zavisi od toga ko pita. I roditelj i deda pitaju isto: koliko najviše može odavde naniže, bez ikakve zabrane. Da pitanje zavisi i od toga da li je roditelj uzet, to bi moralo da uđe u ključ.</p>`],
      ["Zašto je ključ adresa", `
        <p>Iznosi se ponavljaju, pa ne mogu da budu ključ. LeetCode ne daje redni broj čvora, a adresa je jedinstvena sve dok čvor postoji. Pošto stablo živi duže od mape, dve kuće nikad ne dobiju istu.</p>`],
      ["Ko koga pita", `
        <p>Kuća dobija najviše dva pitanja: prvo od roditelja, i tada se računa, pa od dede, i tada se čita. Zato je pitanja najviše 2n, umesto eksponencijalno mnogo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, uz očekivano stalno vreme mape. <b>Memorija, O(n)</b> za mapu i O(h) za pozive.</p>
        <p>U merenju je ipak višestruko sporije od naredna tri rešenja. Čvor se obradi u nekoliko sabiranja, a mapa za svaku operaciju računa heš, i usput više puta raste i prepisuje se.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Rc::as_ptr")} daje adresu sadržaja. Služi samo za poređenje i ništa se kroz nju ne čita, pa ${code("unsafe")} ne treba.</li>
        <li>${code("known")} se prosleđuje kao ${code("&mut")} kroz sve pozive. Zato se odgovor prvo pročita i kopira (${code("Some(&answer)")}), da pozajmica mape ne bi trajala predugo.</li></ul>`],
    ],
  };

  // ---------- 3. dva zbira ----------
  const two = {
    id: "dva_zbira", tab: "3. Dva zbira", name: "Dva zbira", file: "two_sums", best: true, technique: ["Bottom-up tree recursion", "DP on trees", "Recursion"], title: "Dete javi oba odgovora, pa unuci više ne trebaju", height: tall(2),
    time: "O(n)", space: "O(h)",
    lead: "Svako podstablo vrati dva broja: najviše <b>bez</b> svoje kuće i najviše <b>sa</b> njom. Roditelj iz ta dva para napravi svoj, i nikad ne silazi do unuka.",
    pro: "Svaka kuća se obradi jednom, a pamti se samo ono što je trenutno otvoreno", con: "Rekurzija je duboka koliko i stablo",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, a u merenju najbrže ili u samom vrhu."], ["Ključ", "Zbir bez deteta već sadrži najbolje od unuka."]],
    frames({ root }) {
      const f = [], p = pairs(root), skip = {}, take = {}, order = postorder(root), n = order.length;
      const snap = (o) => f.push({ rows: [{ ...skip }, { ...take }], ...o });
      snap({ look: { [root.id]: "active" }, hl: ["let (skip, take) = sums(&root);"], say: "Poziv za koren odmah pita decu, a ona svoju. Prvi se završavaju listovi, i od njih brojevi kreću naviše. Ispod svake kuće će stajati oba njena odgovora." });
      let leaf = false, inner = false;
      for (const x of order) {
        const k = kids(x), [s, t] = p[x.id], one = k.length === 1;
        if (!k.length) {
          skip[x.id] = s; take[x.id] = t;
          snap({ look: { [x.id]: "active" }, cells: [{ [x.id]: "active" }, { [x.id]: "active" }], hl: ["let take = node.val + left_skip + right_skip;"], note: `bez: 0   sa: ${x.val}`, say: `List ${x.val}: ${leaf ? `0 bez kuće, ${x.val} sa njom.` : `bez svoje kuće ima 0, a sa njom ${x.val}. Prazna mesta ispod njega su javila (0, 0).`}` });
          leaf = true;
          continue;
        }
        skip[x.id] = s;
        const look = { [x.id]: "active", ...paint(k, "compare") }, better = [{}, {}];
        for (const c of k) better[p[c.id][1] > p[c.id][0] ? 1 : 0][c.id] = "compare";
        snap({ look, cells: [{ [x.id]: "active", ...better[0] }, better[1]], hl: ["let skip = left_skip.max(left_take) + right_skip.max(right_take);"], note: `bez kuće ${x.val}: ${one ? "" : `${plus(k.map((c) => Math.max(...p[c.id])))} = `}${s}`, say: `Kuća ${x.val} se preskače: ${one ? "dete daje svoj" : "svako dete daje svoj"} <b>veći</b> broj, ma koji bio. ${one ? `To je ${s}.` : `To je ${plus(k.map((c) => Math.max(...p[c.id])))} = ${s}.`}` });
        take[x.id] = t;
        snap({ look, cells: [{ [x.id]: "seen", ...paint(k, "compare") }, { [x.id]: "active" }], hl: ["let take = node.val + left_skip + right_skip;"], note: `sa kućom ${x.val}: ${plus([x.val, ...k.map((c) => p[c.id][0])])} = ${t}`, say: `Kuća ${x.val} se uzima: ${one ? "dete ne sme, pa se od njega uzima" : "deca ne smeju, pa se od njih uzima"} broj iz gornjeg reda. Zbir je ${plus([x.val, ...k.map((c) => p[c.id][0])])} = ${t}.${inner || !grandkids(x).length ? "" : ` U ${one ? "tom broju deteta" : "tim brojevima dece"} je već ono najbolje od unuka, pa do njih ne mora da se silazi.`}` });
        if (grandkids(x).length) inner = true;
      }
      const [s, t] = p[root.id];
      snap(finish(root, { cells: [t > s ? {} : { [root.id]: "found" }, t > s ? { [root.id]: "found" } : {}], hl: ["skip.max(take)"], say: `Koren nema roditelja, pa bira veći od svoja dva broja: ${s} bez njega, ${t} sa njim. Odgovor je <b>${Math.max(s, t)}</b>, posle ${n === 1 ? "jednog poziva" : `po jednog poziva za svaku od ${n} ${plural(n, "kuće", "kuće", "kuća")}`}.` }));
      return f;
    },
    draw: under(["bez svoje kuće", "sa svojom kućom"]),
    article: [
      ["Ideja", `
        <p>Unuci se u prvom rešenju pitaju posebno samo zato što dete ume da kaže najbolji zbir, ali ne i da li je u njemu ono samo. Ako dete vrati <b>oba</b> slučaja, roditelju ne treba ništa više:</p>
        <pre>bez(v) = max(bez(levo), sa(levo)) + max(bez(desno), sa(desno))
sa(v)  = iznos(v) + bez(levo) + bez(desno)</pre>
        <p>To je ${concept("dp-na-stablu", "DP na stablu")}: stanja su „kuća je uzeta“ i „nije“, a tabela se popunjava ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}.</p>`],
      ["Zašto je tačno", `
        <p>Za prazno mesto su oba broja 0. Neka su brojevi oba deteta tačni. Kad se v preskoči, planovi levo i desno su nezavisni i svaki sme da bude najbolji mogući, dakle veći od dva broja. Kad se v uzme, jedini dozvoljeni planovi su oni bez dece, a najbolji među njima je baš ${code("skip")}. Drugih mogućnosti nema, pa su i brojevi za v tačni.</p>`],
      ["Zašto se ne pamti ništa", `
        <p>Par broj-broj treba samo roditelju. Čim ga on iskoristi, par nestaje zajedno sa pozivom koji ga je vratio. Mapa iz prethodnog rešenja čuva iste podatke do kraja, iako ih niko više neće čitati.</p>`],
      ["Zamka", `
        <p>U ${code("skip")} ide veći broj deteta, a ne uvek ${code("take")}. „Roditelj je preskočen, dakle dete se uzima“ je pogrešno: u početnom primeru su kuće 1 i 2 preskočene jedna ispod druge, jer ispod njih čekaju 9 i 8.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> jedan poziv po kući i nekoliko sabiranja. <b>Memorija, O(h):</b> samo otvoreni pozivi, za uravnoteženo stablo od 10.000 kuća njih 14.</p>
        <p>Za lanac je otvoreno svih 10.000. Glavnoj niti to nije mnogo, ali nit sa malim stekom može da padne. Tada služi rešenje otpozadi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Dve vrednosti se vraćaju kao par ${code("(i32, i32)")}, a na mestu poziva se odmah raspakuju u dva imena. Zato se ne može pomešati koji je koji, kao kod niza od dva broja.</li>
        <li>${concept("let-else", "let else")} daje ${code("(0, 0)")} za prazno mesto, pa list nije poseban slučaj.</li>
        <li>Prosleđuje se ${code("&Option<Rc<…>>")}, pa se nijedan ${concept("rc-i-refcell", "Rc")} ne kopira.</li></ul>`],
    ],
  };

  // ---------- 4. višak ----------
  const surplus = {
    id: "visak", tab: "4. Višak", name: "Višak", file: "surplus", technique: ["Bottom-up tree recursion", "Recursion"], title: "Jedan broj: koliko kuća vredi više od dece", height: tall(1),
    time: "O(n)", space: "O(h)",
    lead: "Od dva zbira roditelju zapravo treba samo njihova <b>razlika</b>: koliko se gubi ako dete ne sme da bude uzeto. Taj višak se vraća, a zbir svih viškova je odgovor.",
    pro: "Vraća se jedan broj, a odgovor se skuplja usput", con: "Manje je očigledno zašto je tačno, a uz to nije i brže",
    why: [["Prednost", "Lepo se vidi šta je cena jedne odluke: ono što zbog nje otpada."], ["Mana", "Odgovor za jedno podstablo se više ne vidi, jer je zbir zajednički za celo stablo."]],
    frames({ root }) {
      const f = [], extra = {}, order = postorder(root), n = order.length;
      let total = 0, zero = false, paid = false;
      const snap = (o) => f.push({ rows: [{ ...extra }], more: `total = ${total}`, ...o });
      snap({ look: { [root.id]: "active" }, hl: ["surplus(&root, &mut total);"], say: `Višak kuće je ono što se dobije kad i ona sme da se uzme, u odnosu na to kad ne sme. Zbir ${code("total")} kreće od nule, i raste sa svakim viškom.` });
      for (const x of order) {
        const k = kids(x), lost = sum(k.map((c) => extra[c.id])), e = Math.max(0, x.val - lost);
        extra[x.id] = e; total += e;
        const o = { look: { [x.id]: "active", ...paint(k, "compare") }, cells: [{ [x.id]: "active", ...paint(k, "compare") }], note: `${x.val} − ${k.length > 1 ? `(${plus(k.map((c) => extra[c.id]))})` : lost}${x.val < lost ? ", manje od nule, dakle 0" : ` = ${e}`}` };
        if (!k.length) snap({ ...o, hl: ["*total += extra;"], say: `List ${x.val} nikoga ne isključuje, pa je ceo iznos višak. Zbir je ${total}.` });
        else if (x.val > lost) { snap({ ...o, hl: ["let extra = (node.val - lost).max(0);", "*total += extra;"], say: !lost ? `Kuća ${x.val}: ${k.length > 1 ? "deci je višak 0, pa ne gube" : "detetu je višak 0, pa ne gubi"} ništa kad se ova kuća uzme. Ceo iznos kuće je višak, i zbir je ${total}.` : `Kuća ${x.val}: ${k.length > 1 ? "zbog nje bi deca izgubila" : "zbog nje bi dete izgubilo"} ${lost}. Vredi više od toga, za ${e}, i zbir je ${total}. ${!paid ? `Broj ${lost} je već u zbiru, pa se dodaje samo razlika: kao da je zamena plaćena.` : ""}` }); if (lost) paid = true; }
        else { snap({ ...o, hl: ["let lost = surplus(&node.left, total) + surplus(&node.right, total);", "let extra = (node.val - lost).max(0);"], say: `Kuća ${x.val}: ${k.length > 1 ? "deca bi zbog nje izgubila" : "dete bi zbog nje izgubilo"} ${lost}, a ona ne donosi više od toga. Ne isplati se, pa je višak 0.${zero ? "" : " Nula znači i da roditelj ove kuće zbog nje ne gubi ništa."}` }); zero = true; }
      }
      const list = order.map((x) => extra[x.id]).filter(Boolean);
      snap(finish(root, { hl: ["surplus(&root, &mut total);"], cells: [paint(order.filter((x) => extra[x.id]), "found")], say: `Zbir svih viškova je ${list.length > 1 ? `${plus(list)} = ` : ""}<b>${total}</b>, i to je odgovor. ${list.length && list.length !== plan(root).length ? "Višak nije isto što i uzeta kuća: neke su dodate, pa kasnije zamenjene roditeljem. Uzete su one istaknute u stablu." : `Broj poziva: ${n}, po jedan za svaku kuću.`}` }));
      return f;
    },
    draw: under(["višak kuće"]),
    article: [
      ["Ideja", `
        <p>Neka je ${code("best(v)")} najveći zbir iz podstabla, a ${code("bez(v)")} najveći bez same kuće v. Višak je njihova razlika, i nikad nije negativan. Kad roditelj odlučuje da li da bude uzet, zanima ga samo koliko deca zbog toga gube, a to je zbir njihovih viškova.</p>
        <pre>višak(v) = max(0, iznos(v) − višak(levo) − višak(desno))</pre>`],
      ["Zašto je tačno", `
        <p>Iz prethodnog rešenja znamo dve stvari: ${code("bez(v)")} je zbir ${code("best")} za decu, a ${code("sa(v)")} je iznos plus zbir ${code("bez")} za decu. Pošto je ${code("bez = best − višak")}, sledi:</p>
        <pre>sa(v) − bez(v) = iznos(v) − višak(levo) − višak(desno)</pre>
        <p>Ako je to pozitivno, kuća se isplati i to je njen višak. Inače se preskače, i višak je 0. Uz to je ${code("best(v)")} = zbir ${code("best")} dece + ${code("višak(v)")}. Kad se to razmota do listova, ${code("best(koren)")} je zbir svih viškova u stablu.</p>`],
      ["Kako da se zamisli", `
        <p>Kao kupovina uz zamenu. Listovi se uzmu odmah. Kuća iznad njih može da ih otkupi: vrati njihov višak, a uzme svoj iznos. Ako je u dobitku, razlika se upiše. Pohlepni izbor „najveća prva“ greši jer ne ume da vrati ono što je uzeo, a ovde povratak postoji.</p>`],
      ["Šta se gubi", `
        <p>Ovaj oblik radi samo zato što zanima najveći zbir, i što se dva stanja razlikuju za jedan broj. Ako kuća može da bude u tri stanja, ili se broji koliko planova ima, ${code("dva zbira")} se prošire, a višak ne.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, <b>memorija, O(h)</b>, isto kao dva zbira. Povratna vrednost je upola manja, ali svaki čvor menja i zajednički zbir u memoriji, pa merenje ne pokazuje dobitak.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("*total += extra")} menja broj koji je na stack-u glavne funkcije; svi pozivi dele istu ${code("&mut")} vezu, jedan po jedan.</li>
        <li>${code("(node.val - lost).max(0)")}: razlika sme da bude negativna, pa tip mora da ima znak. Sa ${code("u32")} bi trebalo ${code("saturating_sub")}.</li></ul>`],
    ],
  };

  // ---------- 5. otpozadi ----------
  const BH = 500;
  const backward = {
    id: "otpozadi", tab: "5. Otpozadi", name: "Niz, pa otpozadi", file: "backward", technique: ["DP on trees", "Tree traversal"], title: "Roditelj ispred dece, pa čitaj unazad", height: BH,
    time: "O(n)", space: "O(n)",
    lead: "Isti račun bez rekurzije. Kuće se prvo poređaju u niz u kome je roditelj uvek ispred dece. Zatim se niz pređe od kraja, i svaka kuća svoja dva broja doda roditelju.",
    pro: "Dubina nije važna: nijedna nit ne može da ostane bez steka", con: "Niz od n redova i dva prolaza, pa je sporije od rekurzije",
    why: [["Prednost", "Radi za stablo bilo koje dubine. Kad su podaci već redovi sa roditeljem, prvi prolaz i ne treba."], ["Mana", "Svaka kuća se upiše, pa kasnije ponovo pročita."]],
    frames({ root }) {
      const f = [], list = [], waiting = [[root, 0]];
      const copy = () => list.map((r) => ({ ...r }));
      const snap = (o) => f.push({ list: copy(), ...o });
      while (waiting.length) {
        const [x, parent] = waiting.pop(), i = list.length;
        list.push({ x, parent, skip: 0, take: x.val });
        for (const k of kids(x)) waiting.push([k, i]);
        const wait = waiting.map(([y]) => y);
        snap({ at: i, phase: "build", look: paint(wait, "compare", paint(list.map((r) => r.x), "seen")), hot: x.id, hl: ["sums.push((parent, 0, node.val));", "waiting.push((child.clone(), here));"], note: `na steku ${plural(wait.length, "čeka", "čekaju", "čeka")}: ${wait.length ? wait.map((y) => y.val).join(", ") : "niko"}`, say: i === 0 ? `Koren ide na mesto 0. Za početak svaka kuća ima samo svoje: 0 ako se preskoči, ${x.val} ako se uzme. ${kids(x).length ? `${kids(x).length > 1 ? "Deca čekaju" : "Dete čeka"} na steku, uz mesto roditelja.` : ""}` : `Sa steka silazi ${x.val} i dobija mesto ${i}, a roditelj joj je na mestu ${parent}.${i === 1 ? " Dete stiže na stek tek kad je roditelj upisan, pa mu je mesto uvek veće." : ""}` });
      }
      let told = false;
      for (let i = list.length - 1; i > 0; i--) {
        const { x, parent, skip, take } = list[i], up = list[parent];
        up.skip += Math.max(skip, take); up.take += skip;
        snap({ at: i, to: parent, phase: "back", look: { [x.id]: "active", [up.x.id]: "compare" }, hl: ["sums[parent].1 += skip.max(take);", "sums[parent].2 += skip;"], note: `mesto ${parent}: bez + ${Math.max(skip, take)}, sa + ${skip}`, say: `Mesto ${i}, kuća ${x.val}: ${told ? "r" : "sva njena deca su iza nje, pa su već javila svoje i brojevi su konačni. R"}oditelju ${up.x.val} u zbir bez njega ide veći broj, ${Math.max(skip, take)}, a u zbir sa njim ${skip}.` });
        told = true;
      }
      const { skip, take } = list[0];
      snap(finish(root, { phase: "done", hl: ["sums.first().map_or(0, |&(_, skip, take)| skip.max(take))"], say: `Na mestu 0 su dva konačna broja za ceo grad: ${skip} bez korena i ${take} sa njim. Odgovor je <b>${Math.max(skip, take)}</b>.` }));
      return f;
    },
    draw(f, { root }) {
      const n = preorder(root).length, X = (i) => 424 + (i - (n - 1) / 2) * 56, rows = [["kuća", (r) => r.x.val], ["roditelj", (r, i) => (i ? r.parent : "–")], ["bez kuće", (r) => r.skip], ["sa kućom", (r) => r.take]];
      const m = drawTree({ look: { ...f.look, ...(f.hot != null ? { [f.hot]: "active" } : {}) } }, root);
      rows.forEach(([name, get], j) => {
        const y = 288 + j * 40;
        m.push(mark.text("r" + j, 16, y + 20, name, { cls: "label", size: 14 }));
        for (let i = 0; i < n; i++) {
          const r = f.list[i], state = !r ? "ghost" : f.phase === "done" ? (i === 0 && j > 1 && get(r) === Math.max(r.skip, r.take) ? "found" : "seen") : i === f.at ? "active" : i === f.to && j > 1 ? "compare" : f.phase === "back" && i > f.at ? "dim" : "idle";
          m.push(mark.cell(`c${j}_${i}`, X(i) - 25, y, 50, 32, r ? get(r, i) : "", { size: 15, state }));
        }
      });
      for (let i = 0; i < n; i++) m.push(mark.text("i" + i, X(i), 280, i, { anchor: "middle", cls: "label", size: 12 }));
      return [...m, ...note(470, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Rekurzija je služila samo da deca dođu na red pre roditelja. Isto se dobija iz niza u kome je roditelj ispred dece, kad se čita unazad. Vidi ${concept("od-dece-ka-roditelju", "Od dece ka roditelju")}.</p>
        <p>Roditelj ovde ne pita decu, nego deca javljaju njemu. Zato red u nizu ne mora da zna gde su deca, nego samo gde je roditelj.</p>`],
      ["Zašto je tačno", `
        <p>Kad na red dođe mesto i, sva njegova deca su na većim mestima, dakle već obrađena. Ona su u njegova dva zbira dodala sve što treba: u „bez“ svoj veći broj, a u „sa“ svoj zbir bez sebe. Početne vrednosti, 0 i iznos, su ono što bi kuća imala da dece nema.</p>`],
      ["Koji je obilazak", `
        <p>Svejedno je, dok je roditelj pre dece. Ovde je ${concept("stek", "stek")}, pa se ide u dubinu. ${concept("obilazak-po-nivoima", "Obilazak po nivoima")} bi dao drugačiji niz i isti odgovor.</p>`],
      ["Kada je ovo pravo rešenje", `
        <p>U stvarnim programima stablo često stiže kao redovi (id, roditelj), a ne kao povezani čvorovi. Tada je niz već tu, i ostaje samo drugi prolaz. Druga prilika je dubina koju zadaje neko spolja: rekurzija tada može da obori program.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, dva prolaza. <b>Memorija, O(n):</b> red od 16 bajtova po kući, i stek onih koje čekaju. Za 10.000 kuća je to oko 160 KB samih redova, bez obzira na oblik; pošto niz raste udvostručavanjem, zauzeto bude i više.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Vec::from_iter(root.map(…))")} pravi stek sa jednim članom ili prazan, bez posebnog uslova.</li>
        <li>${code("let (parent, skip, take) = sums[i];")} kopira tri broja, pa posle toga sme da se menja drugi red istog niza.</li>
        <li>${code("child.clone()")} pravi novog vlasnika čvora, a ne kopiju podstabla. Vidi ${concept("clone", "clone")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 337, title: "House Robber III", difficulty: "Srednje", url: "https://leetcode.com/problems/house-robber-iii/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "stablo",
      summary: "Najveći zbir čvorova binarnog stabla, a da roditelj i dete nikad nisu izabrani zajedno.",
      topics: ["Binary tree", "Dynamic programming", "Recursion"],
      techniques: ["Bottom-up tree recursion", "Brute force", "DP on trees", "Memoization", "Recursion", "Tree traversal"],
      structures: ["Binary tree", "HashMap", "Stack"],
      rust: ["borrow and borrow_mut", "clone", "into_iter", "let else", "Rc and RefCell", "rev", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 50 }],
      presets: [
        { label: "Obe prečice greše", values: { t: "6, 7, 1, 6, 5, null, 2, null, null, null, null, 9, 8" } },
        { label: "LeetCode 1", values: { t: "3, 2, 3, null, 3, null, 1" } },
        { label: "LeetCode 2: koren se preskače", values: { t: "3, 4, 5, 1, 3, null, 1" } },
        { label: "Lanac: dve preskočene zaredom", values: { t: "4, 1, null, 2, null, 3" } },
        { label: "Sve isto", values: { t: "5, 5, 5, 5, 5, 5, 5" } },
        { label: "Same nule", values: { t: "0, 0, 0" } },
        { label: "Jedna kuća", values: { t: "7" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = preorder(root);
        if (!all.length) throw new Error("stablo: treba bar jedan čvor.");
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => x.val < 0 || x.val > 999)) throw new Error("stablo: za prikaz su iznosi od 0 do 999.");
        for (const x of all) x.val = x.val || 0;
        return { root };
      },
      random(rnd) {
        const top = [2, 10, 1000][Math.floor(rnd() * 3)];
        const grow = (n, room) => {
          if (!n) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, n - 1 - half), hi = Math.min(n - 1, half), left = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: Math.floor(rnd() * top), left: grow(left, room - 1), right: grow(n - 1 - left, room - 1) };
        };
        return { root: tree.parse(tree.format(grow(1 + Math.floor(rnd() * MAX_NODES), MAX_LEVELS))) };
      },
      /** Nezavisno od scena: svi podskupovi čvorova, bez onih sa roditeljem i detetom. */
      valid({ root }, ans) {
        const all = preorder(root), edges = all.flatMap((x, i) => kids(x).map((k) => (1 << i) | (1 << all.indexOf(k))));
        let most = 0;
        for (let set = 0; set < 1 << all.length; set++) if (!edges.some((e) => (set & e) === e)) most = Math.max(most, sum(all.map((x, i) => ((set >> i) & 1) * x.val)));
        return ans === most;
      },
    },
    scenes: [task, every, memo, two, surplus, backward],
    compare: {
      nLabel: "broj kuća",
      race: [10, 30, 100, 1000],
      layouts: [["random", "nasumičan oblik"], ["full", "potpuno stablo"], ["chain", "lanac"]],
      benchNote: "Vreme je za jedan poziv. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Svaki plan je meren do 1.000 kuća, a na lancu samo do 30, jer za 100 ne bi završio.",
      verdictTitle: "Izabrano: dva zbira",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { every_plan: "svaki plan", memo: "pamćenje", surplus: "višak", backward: "otpozadi" }, kinds = { random: "nasumičan oblik", full: "potpuno stablo", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] != null && o[k] < o.two_sums * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[k])} prema ${t(o.two_sums)}`)));
        const N = 10000, r = at("random", N), u = at("full", N), c = at("chain", N), s = at("chain", 30), m = at("random", 1000);
        return `<p>Jedan prolaz i ništa zapisano osim otvorenih poziva. Najveće dozvoljeno stablo, ${num(N)} kuća, reši za ${t(r.two_sums)} kad je oblik nasumičan, a za ${t(c.two_sums)} kad je lanac.</p>
        <ul><li><b>Zašto ne svaki plan:</b> lanac od samo 30 kuća traje ${t(s.every_plan)}, prema ${t(s.two_sums)}. Na nasumičnom stablu od 1.000 kuća je ${x(m.every_plan, m.two_sums)} puta sporiji.</li>
        <li><b>Zašto ne pamćenje:</b> ista složenost po vremenu, ali ${x(r.memo, r.two_sums)} puta sporije za ${num(N)} kuća, i sa mapom koja raste sa brojem kuća.</li>
        <li><b>Zašto ne višak:</b> ista složenost i skoro isto vreme: odnos višak prema dva zbira za ${num(N)} kuća je ${num(Math.round((r.surplus / r.two_sums) * 100) / 100)} (nasumičan oblik), ${num(Math.round((u.surplus / u.two_sums) * 100) / 100)} (potpuno stablo) i ${num(Math.round((c.surplus / c.two_sums) * 100) / 100)} (lanac). Kad je tako blizu, prednost ima oblik koji se lakše čita i proširuje.</li>
        <li><b>Zašto ne otpozadi:</b> O(n) memorije umesto O(h), i ${x(r.backward, r.two_sums)} puta duže na nasumičnom obliku, a ${x(c.backward, c.two_sums)} na lancu. Vredi kad dubina nije ograničena.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom obliku i veličini."}</li></ul>`;
      },
      article: [
        ["Šta čvor javlja naviše", `
          <table><thead><tr><th>rešenje</th><th>šta se vraća</th><th>ko ga koristi</th><th>gde stoji</th></tr></thead><tbody>
          <tr><td>svaki plan</td><td>najbolji zbir</td><td>roditelj i deda, svaki put ispočetka</td><td>nigde</td></tr>
          <tr><td>pamćenje</td><td>najbolji zbir</td><td>roditelj i deda</td><td>mapa, do kraja</td></tr>
          <tr><td>dva zbira</td><td>zbir bez kuće i zbir sa njom</td><td>samo roditelj</td><td>povratna vrednost</td></tr>
          <tr><td>višak</td><td>razlika ta dva</td><td>samo roditelj</td><td>povratna vrednost, i zajednički zbir</td></tr>
          <tr><td>otpozadi</td><td>zbir bez kuće i zbir sa njom</td><td>samo roditelj</td><td>niz, na mestu roditelja</td></tr></tbody></table>
          <p>Glavni korak je sa drugog na treći red: umesto da se odgovori čuvaju za dedu, dete odmah kaže sve što će ikome trebati.</p>`],
        ["Kad treba i spisak kuća", `
          <p>Dva zbira nisu dovoljna, jer nestanu čim se iskoriste. Treba ih zapisati za svaku kuću, na primer u niz iz petog rešenja. Zatim se ide odozgo naniže: kuća se uzima ako roditelj nije uzet i ako joj je zbir „sa“ veći od zbira „bez“. Kod je na stranici ${concept("dp-na-stablu", "DP na stablu")}.</p>`],
        ["Gde se ovakav izbor sreće", `
          <p>Kad se u hijerarhiji bira, a izbor na jednom nivou isključuje susedni: folder ili njegovi podfolderi za zasebnu rezervnu kopiju, rukovodilac ili neko od neposredno podređenih u istoj komisiji. Pravilo se menja, a oblik ostaje: po jedan broj za svako stanje čvora, i jedan prolaz od listova.</p>`],
        ["Zašto baš stablo", `
          <p>Izbor čvorova bez susednih, sa najvećim zbirom, je u opštem grafu težak problem, za koji se ne zna brz tačan postupak. U stablu je lak jer svaki čvor odvaja ono ispod od onoga iznad. Čim postoji krug, ta podela nestaje; jedan krug se još može rešiti sa dva prolaza, kao u ${problem("0213", "house_robber_2", "", "zadatku 213")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Parametar „da li je roditelj uzet“.</b> ${code("best(v, sme)")} umesto pitanja unucima. Bez pamćenja je i dalje eksponencijalno, a sa pamćenjem ima dva ključa po kući. Kad se oba odgovora vrate odjednom, dobiju se dva zbira.</li>
          <li><b>Obilazak po nivoima umesto steka</b> u petom rešenju. Isti račun, samo drugačiji red u nizu.</li>
          <li><b>Svi podskupovi čvorova.</b> O(n · 2ⁿ); služe samo kao nezavisna provera, na stranici i u testovima.</li></ul>`],
      ],
    },
  });
})();
