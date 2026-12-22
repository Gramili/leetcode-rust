// Composite (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;

  // ---------- stablo iz unosa ----------
  // Čvor je { id, name, size | kids, depth, up }. Zapis: projekat(README 3, src(main 12)).
  const parse = (text) => {
    const s = text.trim();
    let at = 0, id = 0;
    const skip = () => { while (/\s/.test(s[at] ?? "")) at++; };
    const node = (depth, up) => {
      skip();
      const name = /^[^\s(),]+/.exec(s.slice(at))?.[0];
      if (!name) throw new Error(`Na mestu ${at + 1} treba ime fajla ili foldera.`);
      if ([...name].length > 8) throw new Error(`„${name}“ je predugačko; najviše 8 znakova.`);
      at += name.length; skip();
      // `up` se ne nabraja, da unos može da se ispiše kao JSON bez kruga.
      const n = Object.defineProperty({ id: id++, name, depth }, "up", { value: up });
      if (s[at] !== "(") {
        const size = /^\d{1,3}/.exec(s.slice(at))?.[0];
        if (!size) throw new Error(`„${name}“: fajl traži veličinu, a folder zagrade.`);
        at += size.length;
        n.size = Number(size);
        return n;
      }
      at++; n.kids = []; skip();
      if (s[at] === ")") { at++; return n; }
      for (;;) {
        n.kids.push(node(depth + 1, n)); skip();
        if (s[at] === ",") { at++; continue; }
        if (s[at] === ")") { at++; return n; }
        throw new Error(`Na mestu ${at + 1} treba zarez ili zatvorena zagrada.`);
      }
    };
    const root = node(0, null); skip();
    if (at < s.length) throw new Error("Višak teksta posle stabla.");
    return check(root);
  };
  const all = (n) => [n, ...(n.kids ?? []).flatMap(all)];
  const files = (n) => all(n).filter((x) => !x.kids);
  const slots = (n) => all(n).filter((x) => !x.kids?.length).length;
  const size = (n) => (n.kids ? n.kids.reduce((s, k) => s + size(k), 0) : n.size);
  function check(root) {
    const list = all(root);
    if (!root.kids) throw new Error("Koren treba da bude folder.");
    if (list.length > 12 || slots(root) > 8) throw new Error("Za prikaz najviše 12 stavki, od toga 8 listova.");
    if (list.some((n) => n.depth > 3)) throw new Error("Za prikaz najviše tri nivoa ispod korena.");
    if (!files(root).length) throw new Error("Treba bar jedan fajl.");
    return { root };
  }
  const seenBySum = (n) => n.depth <= 2;
  const flat = (root) => files(root).filter(seenBySum).reduce((s, n) => s + n.size, 0);

  // ---------- crtanje stabla ----------
  const TW = 624, BH = 46, top = (d) => 42 + d * 78;
  const place = (root) => {
    const n = slots(root), gap = TW / n, pos = new Map();
    let next = 0;
    const walk = (x) => {
      const c = x.kids?.length ? (x.kids.map(walk), (pos.get(x.kids[0].id).c + pos.get(x.kids.at(-1).id).c) / 2) : 16 + gap * (next++ + 0.5);
      const w = Math.min(112, gap - 4);
      pos.set(x.id, { c, x: c - w / 2, y: top(x.depth), w, h: BH });
    };
    walk(root);
    return pos;
  };
  /** `look(čvor)` vraća { state, line }: stanje kutije i red ispod imena. */
  const drawTree = (root, look) => {
    const pos = place(root);
    return all(root).flatMap((n) => {
      const r = pos.get(n.id), { state = "idle", line, edge = "idle" } = look(n), p = n.up && pos.get(n.up.id);
      return [...(p ? [mark.link(`e${n.id}`, p.c, p.y + BH + 1, r.c, r.y - 1, { state: edge })] : []), ...box(`n${n.id}`, r, n.name, { size: 13, lines: [line ?? (n.kids ? "folder" : `${n.size} KB`)], state })];
    });
  };
  const RX = 652;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko zauzima folder", height: 340,
    lead: "Folder sadrži fajlove i druge foldere, a oni opet fajlove i foldere. Za bilo koju stavku treba odgovoriti na isto pitanje: koliko zauzima.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je stablo: fajl se piše kao ime i veličina u KB, a folder kao ime i sadržaj u zagradama, <code>src(main 12, test(a 5, b 7))</code>. Folder nema svoju veličinu, pa je njegova veličina zbir svega što je u njemu, ma koliko duboko bilo. Prazan folder zauzima 0.</p>
        <p>Izlaz je veličina korena.</p>`],
      ["Šta je ovde teško", `
        <p>Sabiranje nije. Teško je što unapred ne znamo dubinu. Za jedan nivo je dovoljna petlja, za dva petlja u petlji, i tako dalje. Koliko god ih napišemo, neko može da napravi još jedan podfolder.</p>
        <p>Druga nevolja je što program stalno mora da pita „je li ovo fajl ili folder“. To pitanje se onda ponavlja u brisanju, kopiranju, pretrazi i ispisu.</p>`],
      ["Zapažanje koje rešava zadatak", `
        <p>Pogledaj samo jedan podfolder, bez okoline. Pitanje za njega je isto kao za ceo projekat, samo je stablo manje. Dakle odgovor za folder može da se sklopi od odgovora njegove dece, <b>bez</b> znanja šta su ta deca.</p>`],
    ],
    frames(input) {
      const { root } = input, f = [], byDepth = [1, 2, 3].map((d) => files(root).filter((n) => n.depth === d));
      f.push({ upto: 0, say: `Koliko zauzima ${code(root.name)}? Na samom folderu ne piše ništa: veličinu imaju samo fajlovi.` });
      const deepest = Math.max(...files(root).map((n) => n.depth));
      for (let d = 1; d <= deepest; d++) {
        const here = byDepth[d - 1], sum = here.reduce((s, n) => s + n.size, 0);
        f.push({ upto: d, now: d, say: d === 1
          ? here.length ? `Prvi nivo: fajlova ${here.length}, zajedno ${code(sum)} KB. Ostalo su folderi, u koje tek treba ući.` : `Na prvom nivou nema nijednog fajla, samo folderi. Mora se dublje.`
          : `${d}. nivo: još ${code(sum)} KB. Petlja koja dolazi dovde je ${d === 2 ? "petlja u petlji" : "tri petlje jedna u drugoj"}.` });
      }
      const sub = root.kids.find((k) => k.kids?.length) ?? null;
      if (sub) f.push({ upto: deepest, sub: sub.id, say: `Izdvoj samo ${code(sub.name)}: to je opet folder, sa istim pitanjem, i odgovor je ${code(size(sub))} KB. Veliko stablo je sastavljeno od manjih <b>istog oblika</b>.` });
      f.push({ upto: deepest, sum: true, answer: size(root), say: `Ukupno je ${code(size(root))} KB. Traži se jedno pitanje koje važi i za fajl i za folder, na bilo kojoj dubini, a da pozivalac ne proverava šta drži.` });
      return f;
    },
    draw(f, { root }) {
      const inSub = (n) => n && (n.id === f.sub || inSub(n.up));
      const m = drawTree(root, (n) => {
        if (f.sub != null) return inSub(n) ? { state: "active", edge: n.id === f.sub ? "idle" : "active" } : { state: "dim", edge: "dim" };
        if (f.sum && n === root) return { state: "found", line: `${size(root)} KB` };
        return { state: !n.depth && !f.upto ? "active" : n.kids ? "idle" : n.depth === f.now ? "active" : n.depth <= f.upto ? "seen" : "idle", line: !n.depth ? "? KB" : undefined };
      });
      for (let d = 1; d <= f.upto; d++) {
        const sum = files(root).filter((n) => n.depth === d).reduce((s, n) => s + n.size, 0);
        m.push(mark.text(`l${d}`, RX, top(d) + 18, `${d}. nivo`, { cls: "label", size: 14 }), mark.text(`s${d}`, RX, top(d) + 40, `${sum} KB`, { size: 15, cls: "strong" }));
      }
      return m;
    },
  };

  // ---------- 1. petlja po nivou ----------
  const levels = {
    id: "nivoi", tab: "1. Bez obrasca", name: "Petlja po nivou", file: "levels", title: "Fajlovi i folderi u dva spiska", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Kad je kod pisan, projekat je imao jedan nivo podfoldera. Prva petlja sabira fajlove u korenu, druga ulazi u svaki podfolder. Na tome se stalo.",
    pro: "Bez rekurzije i bez novih tipova; tačno dok je dubina stvarno zauvek poznata", con: "Dubina je upisana u oblik koda, pa se dublji fajlovi tiho ne broje",
    article: [
      ["Zašto se ovako piše", `
        <p>Fajl i folder zaista jesu različite stvari, pa izgleda prirodno da imaju dva tipa i dva spiska. Onda i svako brojanje ima dva dela: prvo jedno, pa drugo. Na primeru sa kojim je kod proban rezultat je tačan.</p>`],
      ["Šta tačno puca", `
        <p>Polje <code>folder.folders</code> postoji, ali ga niko ne čita. Prevodilac na to ne upozorava, jer je polje javno i koristi se pri pravljenju stabla. Rezultat je manji od pravog, a nijedan podatak nije neispravan.</p>
        <p>Treća petlja bi popravila ovaj primer i pomerila granicu za jedan nivo.</p>`],
      ["Može li rekurzija i ovde", `
        <p>Može: <code>total_size(folder)</code> umesto unutrašnje petlje, i zbir je tačan na svakoj dubini. To je pola obrasca. Ostaju dva spiska i dve petlje u svakoj sledećoj operaciji, a sam fajl ne može da se prosledi funkciji koja traži <code>Folder</code>.</p>`],
      ["Složenost", "<p>Prolazi se jednom kroz stavke do drugog nivoa. Brzina nije sporna, nego to što se ostale ne posete.</p>"],
    ],
    frames({ root }) {
      const f = [], seen = [], missed = files(root).filter((n) => !seenBySum(n));
      let sum = 0;
      const push = (n, hl, say) => { sum += n.size; seen.push(n.id); f.push({ now: n.id, seen: [...seen], sum, hl, say }); };
      f.push({ seen: [], sum: 0, hl: ["pub fn total_size(root: &Folder) -> u32 {"], say: `Zbir kreće od nule. Petlje su tačno dve, i to se vidi u samom obliku koda.` });
      root.kids.filter((n) => !n.kids).forEach((n, i) => push(n, ["for file in &root.files {"], `${i ? "" : "Prva petlja, fajlovi u korenu: "}${code(n.name)} dodaje ${code(n.size)}.`));
      for (const d of root.kids.filter((n) => n.kids)) {
        const here = d.kids.filter((n) => !n.kids);
        here.forEach((n, i) => push(n, ["for file in &folder.files {"], `${i ? "Još u" : "Druga petlja ulazi u"} ${code(d.name)}: ${code(n.name)} dodaje ${code(n.size)}.`));
        for (const deep of d.kids.filter((n) => n.kids)) if (files(deep).length) f.push({ now: deep.id, miss: deep.id, seen: [...seen], sum, hl: ["// `folder.folders` ovde niko ne gleda. Kad je pisano, dublje"], say: `${code(deep.name)} je folder u folderu. Za njega <b>nema petlje</b>, pa ${code(size(deep))} KB ostaje neprimećeno.` });
      }
      const want = size(root);
      f.push({ seen: [...seen], sum, want, end: true, answer: sum, hl: ["pub folders: Vec<Folder>,"], say: missed.length
        ? `Dobijeno je ${code(sum)} KB, a treba ${code(want)}. Preskočeno je: ${missed.map((n) => code(n.name)).join(", ")}. Treća petlja bi samo pomerila granicu.`
        : `Dobijeno je ${code(sum)} KB, i to je ovde tačno, jer nema fajlova dublje od drugog nivoa. Probaj primer „Fajlovi na trećem nivou“.` });
      return f;
    },
    draw(f, { root }) {
      const m = drawTree(root, (n) => {
        const missing = !n.kids && !seenBySum(n) && f.end || (f.miss != null && (n.id === f.miss || n.up?.id === f.miss));
        return { state: missing ? "compare" : n.id === f.now ? "active" : f.seen.includes(n.id) ? "seen" : "idle", edge: n.id === f.now && !f.miss ? "active" : "idle" };
      });
      m.push(mark.text("p1", RX, top(1) + 28, "petlja 1", { size: 14 }), mark.text("p2", RX, top(2) + 28, "petlja 2", { size: 14 }));
      if (files(root).some((n) => !seenBySum(n))) m.push(mark.text("p3", RX, top(3) + 28, "nema", { size: 14, cls: "strong" }));
      m.push(mark.cell("sum", RX, 42, 92, 46, f.sum, { size: 18, state: f.end ? (f.sum === f.want ? "found" : "compare") : "active" }), mark.text("sl", RX, 32, "sum", { cls: "label", size: 14 }));
      if (f.end && f.sum !== f.want) m.push(mark.text("want", RX, 108, `treba ${f.want}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- zajednički obilazak za 2. i 3. ----------
  /** Događaji rekurzije: ulazak u folder, list, izlazak; uz svaki stek, gotovi čvorovi i dosadašnji zbirovi. */
  const walk = (root) => {
    const out = [], done = {}, part = {}, stack = [];
    const snap = (kind, n) => out.push({ kind, now: n.id, n, done: { ...done }, part: { ...part }, stack: stack.map((s) => s.id) });
    const go = (n) => {
      stack.push(n);
      if (n.kids) { part[n.id] = 0; snap("enter", n); n.kids.forEach(go); done[n.id] = part[n.id]; } else done[n.id] = n.size;
      snap(n.kids ? "exit" : "leaf", n);
      stack.pop();
      if (n.up) part[n.up.id] += done[n.id];
    };
    go(root);
    return out;
  };
  const treeLook = (f) => (n) => {
    const on = n.id === f.now, sum = f.done[n.id], part = f.part[n.id];
    return { state: on ? (f.kind === "enter" ? "active" : "found") : sum != null ? "seen" : part != null ? "active" : "idle", edge: on ? (f.kind === "enter" ? "active" : "found") : "idle",
      line: n.kids ? (sum != null ? `${sum} KB` : part != null ? `${part} + …` : "folder") : undefined };
  };

  // ---------- 2. trait objekti ----------
  const composite = {
    id: "objekti", tab: "2. Composite", name: "Trait objekti", file: "composite", title: "Folder pita decu, a ne pita šta su", height: 340,
    time: "O(n)", space: "O(h)",
    lead: "Fajl i folder imaju isti trait sa jednim pitanjem, <code>size()</code>. Fajl odgovara brojem, a folder to isto pitanje postavi svakom detetu i sabere odgovore.",
    pro: "Nova vrsta stavke, i iz tuđeg paketa, radi u svakom postojećem folderu", con: "Svaka nova operacija dopunjava trait i sve tipove; dete iz kutije se teško pregleda, poredi ili kopira",
    article: [
      ["Ideja", `
        <p><code>File</code> je list (<i>Leaf</i>), <code>Folder</code> je složena stavka (<i>Composite</i>), a <code>Entry</code> je ono što im je zajedničko (<i>Component</i>). Cela dosetka je u tipu polja: <code>children: Vec&lt;Box&lt;dyn Entry&gt;&gt;</code>. Folder ne drži fajlove i foldere, nego <b>stavke</b>, pa može da drži i drugi folder.</p>`],
      ["Zašto je tačno na svakoj dubini", `
        <p>Po indukciji po visini stabla. List vraća svoju veličinu, i to je tačno po definiciji. Ako svako dete vraća tačan zbir za svoje podstablo, onda je zbir tih odgovora tačan za folder. Dubina se u dokazu nigde ne pominje kao broj, pa je nema ni u kodu.</p>
        <p>Svaka stavka odgovori tačno jednom, jer svaka ima tačno jednog roditelja. To u Rustu garantuje vlasništvo: <code>Box</code> ima jednog vlasnika, pa ne može da bude u dva foldera niti u samom sebi.</p>`],
      ["Zamke", `
        <ul><li><b>Pitanje koje nije zajedničko.</b> <code>add(child)</code> ima smisla za folder, a za fajl ne. Ako ga ipak staviš u <code>Entry</code>, fajl mora da ga odbije tek pri radu. Bolje je da <code>add</code> postoji samo na <code>Folder</code>.</li>
        <li><b>Dubina i stek.</b> Svaki nivo je još jedan poziv. Za foldere je to bezazleno, a za stablo duboko stotine hiljada nivoa puca i obično brisanje, jer i <code>Drop</code> ide istim putem.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Kutija je obavezna. Folder koji bi u sebi imao sasvim nepoznatu stavku ne bi imao veličinu poznatu pri prevođenju, a pokazivač je uvek iste veličine.</p>
        <p>Petlja je namerno napisana korak po korak. Isto radi <code>self.children.iter().map(|c| c.size()).sum()</code>.</p>`],
      ["Složenost", `
        <p>Za n stavki ima n poziva <code>size()</code>. Memorija je stek dubine h, najdužeg puta od korena. Na slici je to desna kolona: nikad nije viša od najdubljeg fajla.</p>`],
    ],
    frames({ root }) {
      const f = [{ kind: "ask", now: -1, done: {}, part: {}, stack: [], hl: ['format!("zauzeto: {} KB", entry.size())'], say: `Klijent postavlja jedno pitanje korenu: ${code("size()")}. Da drži samo jedan fajl, napisao bi isti red.` }];
      for (const e of walk(root)) {
        const { kind, n } = e, v = e.done[n.id];
        f.push({ ...e, hl: [kind === "leaf" ? "impl Entry for File {" : kind === "enter" ? "sum += child.size();" : "impl Entry for Folder {"], say: kind === "enter"
          ? (n.kids.length ? (n.up ? `${code(n.name)} je dobio isto pitanje i prosleđuje ga svojoj deci. ${n.depth === 1 ? "Roditelj ne zna da je ovo folder." : "Ovo je dubina na kojoj su petlje stale."}` : `${code(n.name)} ne zna odgovor, pa pita decu, jedno po jedno.`) : `${code(n.name)} je prazan folder: petlja nema koga da pita.`)
          : kind === "leaf" ? `${code(n.name)} je fajl i odmah vraća ${code(v)}.${n.up && e.part[n.up.id] ? ` ${code(n.up.name)} je do sada sabrao ${code(e.part[n.up.id])}.` : ""}`
            : n.up ? `${code(n.name)} vraća zbir ${code(v)}. Za roditelja je to samo broj, kao i od fajla.` : `Sva deca su odgovorila: ${code(n.name)} zauzima ${code(v)} KB.` });
      }
      const last = f.at(-1), was = flat(root);
      f.push({ ...last, kind: "end", answer: size(root), hl: ["pub children: Vec<Box<dyn Entry>>,"], say: `${code(size(root))} KB${was !== size(root) ? `, a dve petlje su dale ${code(was)}` : ", koliko i dve petlje za ovo plitko stablo"}. Nigde u kodu ne piše ni dubina ni „ako je folder“.` });
      return f;
    },
    draw(f, { root }) {
      const m = drawTree(root, treeLook(f)), list = all(root);
      m.push(mark.text("sk", RX, 32, f.kind === "end" ? "odgovor" : "u toku", { cls: "label", size: 14 }));
      if (f.kind === "ask") m.push(token("ask", RX + 46, 65, "size()", { state: "active" }));
      if (f.kind === "end") m.push(mark.cell("ans", RX, 42, 92, 46, size(root), { size: 18, state: "found" }));
      else f.stack.forEach((id, i) => m.push(mark.cell(`st${i}`, RX, 42 + i * 40, 92, 32, list[id].name, { size: 13, state: i === f.stack.length - 1 ? (f.kind === "enter" ? "active" : "found") : "seen" })));
      return m;
    },
  };

  // ---------- 3. enum ----------
  const ROW = 26;
  const tree = {
    id: "enum", tab: "3. Enum", name: "Enum", file: "tree", title: "Jedan tip, dva oblika", height: 364,
    time: "O(n)", space: "O(h)", best: true,
    lead: "Vrsta stavki ima tačno dve i neće ih izmišljati neko sa strane. Tada su grane jednog <code>enum</code>-a dovoljne, a stablo ostaje običan podatak koji može da se pregleda, uporedi i kopira.",
    pro: "Nova operacija je jedna funkcija na jednom mestu; Clone, poređenje i ispis daje derive", con: "Nova vrsta stavke menja enum i svaki match, i ne može da dođe iz drugog paketa",
    article: [
      ["Po čemu je isto, a po čemu drugačije", `
        <p>Rekurzija je ista: list odgovara sam, folder pita decu. Drugačije je gde stoji odluka. Kod trait objekata je razbijena po tipovima i bira se preko pokazivača, a ovde su oba odgovora jedan ispod drugog, u jednom <code>match</code>.</p>`],
      ["Zašto je ovde izabrano", `
        <p>Pitanje je šta će češće da stiže: nove <b>vrste</b> ili nove <b>operacije</b>. Fajl i folder su iste dve vrste već pedeset godina, a operacija je mnogo: veličina, broj fajlova, pretraga, ispis, kopiranje. <code>enum</code> čini operacije jeftinim, i to je ono što ovde treba.</p>
        <p>U kodu je zato i druga operacija, <code>largest</code>. Dodata je bez ijedne izmene tipa ili funkcije <code>size</code>.</p>`],
      ["Šta pomaže prevodilac", `
        <p>Ako dodaš oblik <code>Link</code>, svaki <code>match</code> bez grane <code>_</code> prestaje da se prevodi dok ga ne dopuniš. To je spisak mesta za izmenu koji kod petlji ne postoji.</p>`],
      ["Detalji u Rustu", `
        <p><code>Vec&lt;Node&gt;</code> unutar <code>Node</code> je dozvoljen bez kutije: <code>Vec</code> već drži decu na gomili, pa je veličina čvora poznata. Deca jednog foldera stoje u memoriji jedno do drugog, dok su kod <code>Box&lt;dyn Entry&gt;</code> razbacana.</p>
        <p><code>Node::size</code> se prosleđuje kao funkcija, bez zatvorenja, jer <code>iter()</code> daje <code>&amp;Node</code>, tačno ono što metoda prima. <code>largest</code> vraća <code>Option</code>, jer prazan folder nema najveći fajl.</p>`],
      ["Složenost", "<p>Isto n poziva i stek dubine h. Trait objekti traže i po jednu kutiju za svaku stavku. Ovde kutija nema: svaki neprazan folder ima jedan blok memorije za svu svoju decu.</p>"],
    ],
    frames({ root }) {
      const f = [{ kind: "ask", now: -1, done: {}, part: {}, stack: [], hl: ["pub enum Node {"], say: `Isto stablo kao običan spisak sa uvlačenjem. Svaki red je ${code("Node")}, a desno je grana koja će ga obraditi.` }];
      for (const e of walk(root)) {
        const { kind, n } = e, v = e.done[n.id];
        f.push({ ...e, hl: [kind === "leaf" ? "Node::File { size, .. } => *size," : "children.iter().map(Node::size).sum()"], say: kind === "enter" ? `${code(n.name)} je ${code("Folder")}: ista funkcija se zove za svako dete.` : kind === "leaf" ? `${code(n.name)} je ${code("File")}: vraća ${code(v)}.` : `${code(n.name)} je sabrao decu: ${code(v)}.` });
      }
      const last = f.at(-1), big = files(root).reduce((a, b) => (b.size >= a.size ? b : a));
      f.push({ ...last, kind: "big", big: big.id, answer: size(root), hl: [".max_by_key(|&(_, kilobytes)| kilobytes),"], say: `Zbir je ${code(size(root))} KB. Nova operacija, najveći fajl, dopisana je kao jedna funkcija i nalazi ${code(big.name)}. Kod trait objekata bi dobila metodu u svakom tipu.` });
      return f;
    },
    draw(f, { root }) {
      const list = all(root), m = [mark.text("h0", 24, 26, "stavka", { cls: "label", size: 14 }), mark.text("h1", 360, 26, "grana u match", { cls: "label", size: 14 }), mark.text("h2", 600, 26, "odgovor", { cls: "label", size: 14 })];
      list.forEach((n, i) => {
        const y = 36 + i * ROW, on = n.id === f.now, sum = f.done[n.id], part = f.part[n.id], x = 24 + n.depth * 34, big = f.big === n.id;
        const state = big ? "found" : f.kind === "big" ? "seen" : on ? (f.kind === "enter" ? "active" : "found") : sum != null ? "seen" : part != null ? "active" : "idle";
        m.push(mark.cell(`r${n.id}`, x, y, 150, 22, n.kids ? `${n.name}/` : `${n.name} ${n.size}`, { size: 13, state }));
        if (on || sum != null || part != null) m.push(mark.text(`a${n.id}`, 360, y + 16, n.kids ? "Folder => zbir dece" : "File => *size", { size: 13 }));
        if (sum != null) m.push(mark.text(`v${n.id}`, 600, y + 16, sum, { size: 14, cls: on || !n.depth ? "strong" : "" }));
        else if (part != null) m.push(mark.text(`v${n.id}`, 600, y + 16, `${part} + …`, { size: 14 }));
        if (big) m.push(mark.text("bg", 650, y + 16, "najveći", { size: 13, cls: "strong" }));
      });
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: enum",
    verdict: () => `<p>Petlje po nivou otpadaju jer ne broje ono što je dublje od njih. Trait objekti i enum su isti obrazac sa istom rekurzijom i istim rezultatom. Odlučuje to što fajl i folder čine zatvoren spisak, a operacije nad njima stalno stižu.</p>
      <ul><li><b>Gde izabrano gubi:</b> ako stavke treba da dodaje neko drugi, na primer dodatak za program sa svojom vrstom arhive, enum to ne može. Tada uzmi <code>Box&lt;dyn Entry&gt;</code>.</li>
      <li><b>Kako da prepoznaš:</b> prebroj poslednjih pet izmena. Ako su uglavnom nove radnje, enum. Ako su uglavnom nove vrste, trait.</li>
      <li><b>Brzina nije merena.</b> Oba prolaze jednom kroz svaku stavku.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>petlja po nivou</th><th>trait objekti</th><th>enum</th></tr></thead><tbody>
        <tr><td>još jedan nivo podfoldera</td><td>nova petlja</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>nova operacija, najveći fajl</td><td>ponovo obe petlje</td><td>metoda u trait-u i u oba tipa</td><td>jedna funkcija</td></tr>
        <tr><td>nova vrsta, arhiva</td><td>treći spisak i petlja u svakoj operaciji</td><td>nov tip</td><td>oblik i grana u svakoj operaciji (ovde 2)</td></tr>
        <tr><td>vrsta iz drugog paketa</td><td>ne može</td><td>može</td><td>ne može</td></tr>
        <tr><td>kopija ili poređenje stabla</td><td>derive</td><td>ručno, kroz nove metode</td><td>derive</td></tr>
        <tr><td>isti kod za fajl i za folder</td><td>ne može</td><td>može</td><td>može</td></tr></tbody></table>`],
      ["Primeri iz standardne biblioteke i poznatih paketa", `
        <p><code>serde_json::Value</code> je treće rešenje: oblici <code>Null</code>, <code>Bool</code>, <code>Number</code> i <code>String</code> su listovi, a <code>Array</code> drži <code>Vec&lt;Value&gt;</code> i <code>Object</code> mapu u kojoj su vrednosti opet <code>Value</code>. JSON ima zatvoren spisak oblika, pa je enum prirodan.</p>
        <p>U standardnoj biblioteci istu rekurziju ima ispis: <code>Debug</code> za <code>Vec&lt;T&gt;</code> traži samo da <code>T</code> ume <code>Debug</code> i pita svaki element. Zato <code>{:?}</code> radi i za vektor vektora, a da ga niko nije posebno napisao. Tu se dubina zna pri prevođenju, pa pokazivači nisu potrebni.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Veza ka roditelju.</b> Knjiga je pominje. U Rustu bi značila <code>Rc</code> i <code>Weak</code>, pa je vredi uvesti samo kad se stvarno ide naviše. Često je dovoljno da se putanja nosi kao argument.</li>
        <li><b>Zapamćen zbir u folderu.</b> Veličina se tada čita odmah, ali svaka izmena mora da popravi sve pretke. Isplati se kad se čita mnogo češće nego što se menja.</li>
        <li><b>Stablo u jednom nizu.</b> Čvorovi u <code>Vec</code>, a deca kao brojevi mesta. Pogodno za velika stabla, ali menja kako se stablo čuva, a ne kako se pitanje postavlja.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 24, y: 24, w: 150, h: 54 }, entry: { x: 300, y: 24, w: 170, h: 54 }, leaf: { x: 200, y: 166, w: 150, h: 54 }, comp: { x: 420, y: 166, w: 220, h: 54 } };
  const structure = {
    label: "Uloge u obrascu Composite i veze među njima", height: 244,
    frames: () => [
      { on: ["client", "entry"], w: "c", say: "<b>Client</b> postavlja jedno pitanje, <code>size()</code>, i ne zna da li drži fajl ili celo stablo." },
      { on: ["leaf", "entry"], w: "l", say: "<b>Leaf</b> je kraj puta. Nema decu, pa odgovor zna sam." },
      { on: ["comp", "entry"], w: "m", say: "<b>Composite</b> je takođe <code>Entry</code>. Zato folder sme da stoji tamo gde i fajl." },
      { on: ["comp", "entry"], w: "h", say: "Njegova deca su opet <code>Entry</code>. Ta strelica nazad pravi stablo. Dekorator ima istu, ali za samo <b>jedno</b> dete." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), go = (k, off = "ghost") => (f.w === k ? "active" : off);
      return [
        ...box("client", S.client, "summary", { lines: ["Client"], state: st("client") }), ...box("entry", S.entry, "trait Entry", { lines: ["size()"], state: st("entry") }),
        ...box("leaf", S.leaf, "File", { lines: ["Leaf"], state: st("leaf") }), ...box("comp", S.comp, "Folder", { lines: ["children: Vec<Entry>"], state: st("comp") }),
        ...wire("c", S.client, S.entry, { state: go("c", "idle") }), mark.link("l", 325, 164, 325, 81, { arrow: true, state: go("l") }), mark.link("m", 445, 164, 445, 81, { arrow: true, state: go("m") }),
        mark.link("h1", 600, 164, 600, 51, { state: go("h", "idle") }), mark.link("h2", 600, 51, 473, 51, { arrow: true, state: go("h", "idle") }), mark.text("hn", 612, 112, "0 ili više dece", { size: 12 }),
      ];
    },
  };
  // Zamka: isti folder pod dva roditelja.
  const P = { root: { x: 270, y: 20, w: 140, h: 48 }, a: { x: 150, y: 112, w: 140, h: 48 }, b: { x: 390, y: 112, w: 140, h: 48 }, p: { x: 270, y: 204, w: 140, h: 48 } };
  const shared = {
    label: "Šta se desi kad ista stavka ima dva roditelja", height: 272,
    frames: () => [
      { step: 0, say: "Obično stablo: folder <code>slike</code> je samo u <code>web</code>. Zbir je 5 + 20 + 3 = 28 KB." },
      { step: 1, say: "Sada ista stavka treba da se vidi i iz <code>app</code>. <code>Box</code> to ne dozvoljava, jer ima jednog vlasnika. <code>Rc</code> dozvoljava, i oblik više nije stablo." },
      { step: 2, say: "Rekurzija to ne primeti. Do <code>slike</code> stigne dvaput i oba puta doda 20, pa je zbir 48, iako je na disku i dalje 28." },
      { step: 3, say: "Lek je skup već posećenih: drugi dolazak vraća 0. Uz <code>Rc</code> je potreban i zbog kruga, kada se obilazak inače nikad ne bi završio." },
    ],
    draw(f) {
      const s = f.step, m = [
        ...box("r", P.root, "projekat", { lines: [`${[28, "?", 48, 28][s]} KB`], state: s === 2 ? "compare" : s === 1 ? "idle" : "found" }),
        ...box("a", P.a, "web", { lines: ["svoje: 5 KB"], state: s === 2 ? "seen" : "idle" }), ...box("b", P.b, "app", { lines: ["svoje: 3 KB"], state: s === 2 ? "seen" : "idle" }),
        ...box("p", P.p, "slike", { lines: ["20 KB"], state: s === 2 ? "compare" : s ? "active" : "idle" }),
        ...wire("ra", P.root, P.a), ...wire("rb", P.root, P.b), ...wire("ap", P.a, P.p, { state: s >= 2 ? "found" : "idle" }),
      ];
      if (s) m.push(...wire("bp", P.b, P.p, { state: s === 2 ? "compare" : s === 1 ? "active" : "ghost" }));
      if (s >= 2) m.push(mark.text("ta", 196, 196, "+ 20", { size: 14, cls: "strong" }), mark.text("tb", 440, 196, s === 2 ? "+ 20" : "+ 0, viđeno", { size: 14, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Composite", group: "Structural", home: "patterns/index.html", strict: true,
    summary: "Deo i celina odgovaraju na isto pitanje, pa se stablo proizvoljne dubine koristi kao jedna stvar.",
    input: {
      fields: [{ id: "tree", label: "stablo", size: 52 }],
      presets: [
        { label: "Fajlovi na trećem nivou", values: { tree: "projekat(README 3, src(main 12, test(a 5, b 7)), slike(logo 20))" } },
        { label: "Plitko stablo", values: { tree: "dokument(pismo 4, plan 9, slike(mapa 30, kuća 25))" } },
        { label: "Sve duboko", values: { tree: "r(a(b(c 8)), x(y(z 1)))" } },
        { label: "Prazan folder", values: { tree: "disk(prazno(), beleške 2)" } },
      ],
      parse: ({ tree: t }) => parse(t),
      random(rnd) {
        for (;;) {
          let left = 11;
          const make = (d) => (left-- > 0 && d < 3 && rnd() < 0.5 ? `f${d}(${Array.from({ length: Math.floor(rnd() * 4) }, () => make(d + 1)).join(", ")})` : `x ${1 + Math.floor(rnd() * 99)}`);
          try { return parse(`r(${make(1)}, ${make(1)}, ${make(1)})`); } catch { /* prevelika ili prazna stabla se preskaču */ }
        }
      },
      // Petlje vide samo dva nivoa, pa se prvo rešenje proverava po tom pravilu.
      valid({ root }, answer, scene) {
        let sum = 0;
        const stack = [root];
        while (stack.length) { const n = stack.pop(); if (n.kids) stack.push(...n.kids); else if (scene.id !== "nivoi" || n.depth < 3) sum += n.size; }
        return answer === sum;
      },
    },
    scenes: [task, levels, composite, tree],
    compare,
    deep: {
      title: "Composite, dublje",
      figures: { "Struktura": structure, "Rešenje": shared },
      article: [
        ["Problem", `
          <p>Stvari su složene od istih takvih stvari: folder od foldera, meni od podmenija, narudžbina od kutija u kojima su opet kutije. Kod koji ih obrađuje mora da zna kako je celina složena, i to znanje se prepisuje u svaku radnju.</p>
          <p>Uz to, pojedinačna stvar i grupa traže različit poziv, pa ko god ih koristi prvo proverava šta je dobio.</p>`],
        ["Rešenje", `
          <p>Pronađi pitanje koje ima smisla i za jedno i za mnogo: koliko zauzima, koliko košta, nacrtaj se. List odgovara sam, a grupa pita svoje članove i spoji odgovore. Pozivalac ne mora da zna sa čim razgovara.</p>
          <p>Uslov je da oblik zaista bude stablo. Na figuri se vidi šta se desi kad ista stavka dobije dva roditelja.</p>`],
        ["Analogija", `
          <p>Merenje kutije na vagi. Ne otvaraš je da sabereš šta je unutra, niti te zanima što su u njoj još tri kutije. Vaga postavlja isto pitanje olovci i punoj kutiji.</p>`],
        ["Struktura", `
          <ul><li><b>Component</b>: <code>trait Entry</code>, ili sam <code>enum Node</code>.</li>
          <li><b>Leaf</b>: <code>File</code>.</li>
          <li><b>Composite</b>: <code>Folder</code>, drži nula ili više stavki.</li>
          <li><b>Client</b>: <code>summary</code>, prima <code>&amp;dyn Entry</code>.</li></ul>
          <p>Kod enuma su Leaf i Composite oblici istog tipa, pa je i Component taj isti tip.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Podaci su već stablo, a dubina nije poznata ili zavisi od korisnika.</li>
          <li>Ista radnja treba nad jednom stavkom i nad grupom: izračunaj cenu, sakrij, izbriši.</li>
          <li>Odgovor grupe se sklapa od odgovora članova: zbir, najveći, svi, bar jedan.</li></ul>
          <p>Ne primenjuje se kad je dubina zauvek dva, kao račun i njegove stavke. Tada su dva tipa jasnija od jednog.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši pitanje i proveri da li za list ima prirodan odgovor. Ako mora da vrati grešku, pitanje nije zajedničko.</li>
          <li>Odluči: zatvoren spisak vrsta ide u <code>enum</code>, otvoren u trait.</li>
          <li>Deca su <code>Vec</code> od zajedničkog tipa: <code>Vec&lt;Node&gt;</code> ili <code>Vec&lt;Box&lt;dyn Entry&gt;&gt;</code>.</li>
          <li>Operaciju napiši kao list plus spajanje. Proveri šta vraća prazna grupa: 0 za zbir, <code>None</code> za najveći.</li>
          <li>Dodavanje i brisanje dece ostavi samo na grupi.</li>
          <li>Testiraj stablo sa bar tri nivoa, i praznu grupu. Dva nivoa ne razlikuju rekurziju od dve petlje.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> fajl na trećem nivou se broji isto kao na prvom, bez ijednog reda koji pominje dubinu.</li>
          <li><b>Za:</b> podstablo može da se izdvoji i obradi samo, jer je i ono cela stavka.</li>
          <li><b>Protiv:</b> pravilo „u <code>slike</code> smeju samo slike“ ne može da se izrazi tipom, jer folder prima svaku stavku.</li>
          <li><b>Protiv:</b> svaka izmena deteta traži put do njega. Sa trait objektima to znači i novu metodu za pretragu, jer se kutija ne može samo otvoriti.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../decorator/index.html"><b>Decorator</b></a> je skoro isti crtež sa jednim detetom. On odgovoru nešto dodaje, a Composite odgovore spaja.</li>
          <li><a href="../visitor/index.html"><b>Visitor</b></a> dodaje operacije stablu trait objekata bez nove metode po operaciji. Uz enum uglavnom nije potreban.</li>
          <li><a href="../iterator/index.html"><b>Iterator</b></a> obilazi isto stablo kad pozivaocu trebaju same stavke, a ne jedan spojen odgovor.</li>
          <li><a href="../flyweight/index.html"><b>Flyweight</b></a> deli listove koji se ponavljaju. Tada važi zamka sa figure: zbir ih broji svaki put.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/composite" target="_blank" rel="noopener">Composite</a>.</p>`],
      ],
    },
  });
})();
