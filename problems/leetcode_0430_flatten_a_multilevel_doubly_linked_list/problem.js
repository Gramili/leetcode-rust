// Flatten a Multilevel Doubly Linked List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (dir, t, scene = "") => `<a href="../leetcode_${dir}/index.html${scene && `#${scene}`}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;

  // ---------- lista ----------
  const MAX_NODES = 12, MAX_LEVELS = 4, SIZE = 34, STEP = 60;
  /**
   * Zapis sa zagradama: "1 2(5 6) 3". Čvorovi dobijaju redni broj kojim su napisani, a to je i njihovo mesto u
   * ravnoj listi, pa svaki ima svoju kolonu. `row` je nivo, `next` i `child` su redni brojevi ili null.
   */
  function parse(text) {
    const tokens = text.replaceAll(",", " ").match(/\d+|[()]|[^\s\d()]+/g) ?? [], nodes = [], open = [];
    let before = null, row = 0;
    for (const t of tokens) {
      if (t === "(") {
        if (before == null || nodes[before].child != null) throw new Error("lista: zagrada mora da stoji odmah iza broja kome podlista pripada.");
        open.push(before); before = null; row++;
        nodes[open.at(-1)].child = nodes.length;
      } else if (t === ")") {
        if (!open.length || before == null) throw new Error("lista: zagrade nisu uparene, ili je podlista prazna.");
        before = open.pop(); row--;
      } else {
        const val = Number(t);
        if (!/^\d+$/.test(t) || val < 1 || val > 100000) throw new Error("lista: vrednosti su celi brojevi od 1 do 100.000.");
        const id = nodes.length;
        nodes.push({ id, val, row, next: null, child: null });
        if (before != null) nodes[before].next = id;
        before = id;
      }
    }
    if (open.length) throw new Error("lista: zagrade nisu uparene.");
    if (nodes.length > MAX_NODES) throw new Error(`lista: za prikaz treba najviše ${MAX_NODES} čvorova.`);
    if (nodes.some((n) => n.row >= MAX_LEVELS)) throw new Error(`lista: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
    return { nodes, text };
  }
  /** Čvorovi jednog nivoa, od datog do kraja njegove liste. */
  const level = (nodes, id) => { const out = []; for (let k = id; k != null; k = nodes[k].next) out.push(k); return out; };
  /** Lista od datog čvora sa svim podlistama ispod nje. */
  const under = (nodes, id) => level(nodes, id).flatMap((k) => [k, ...(nodes[k].child == null ? [] : under(nodes, nodes[k].child))]);
  const vals = (nodes, ids) => ids.map((k) => nodes[k].val).join(", ");
  const answer = (nodes) => `[${nodes.map((n) => n.val).join(",")}]`;

  // ---------- crtanje ----------
  const TOP = 34, ROW = 62, OUT = 296;
  const label = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14, ...o });
  const empty = (f) => [label("none", 110, "prazna lista", { size: 18 }), ...(f.done ? [label("ret", 160, "vraća se None", { size: 18 })] : [])];
  function wire(key, [x1, y1], [x2, y2], state, off = 0) {
    const a = Math.atan2(y2 - y1, x2 - x1), r = SIZE / 2 + 2, nx = -Math.sin(a) * off, ny = Math.cos(a) * off;
    return mark.link(key, x1 + r * Math.cos(a) + nx, y1 + r * Math.sin(a) + ny, x2 - r * Math.cos(a) + nx, y2 - r * Math.sin(a) + ny, { arrow: true, state });
  }
  /**
   * Kadar: `y` je visina svakog čvora, `next` parovi susednih (strelica u oba smera), `kids` parovi čvor i početak
   * njegove podliste, `fresh` par koji je upravo povezan.
   */
  function board(nodes, f) {
    const at = (id) => [W / 2 + (id - (nodes.length - 1) / 2) * STEP, f.y[id]], m = [];
    for (const [a, b] of f.kids) m.push(wire(`c${a}`, at(a), at(b), "compare"));
    for (const [a, b] of f.next) {
      const state = f.done ? "found" : f.fresh?.some(([p, q]) => p === a && q === b) ? "active" : "idle";
      m.push(wire(`f${a}-${b}`, at(a), at(b), state, -5), wire(`b${b}-${a}`, at(b), at(a), state, -5));
    }
    for (const n of nodes) {
      const [x, y] = at(n.id), text = String(n.val);
      m.push(mark.cell(`n${n.id}`, x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, n.val, { round: true, size: text.length > 4 ? 9 : text.length > 3 ? 12 : 15, state: f.done ? "found" : f.look(n.id) }));
    }
    return m;
  }
  const rowY = (row) => TOP + row * ROW;
  /** Stanje liste dok se preslaguje: nivoi, veze next i child. */
  function start(nodes) {
    return { row: nodes.map((n) => n.row), next: nodes.map((n) => n.next), child: nodes.map((n) => n.child) };
  }
  const view = (s) => ({ y: s.row.map(rowY), next: s.next.flatMap((b, a) => (b == null ? [] : [[a, b]])), kids: s.child.flatMap((b, a) => (b == null ? [] : [[a, b]])) });
  /** Prazan ulaz: dva kadra, isti u svakoj sceni. */
  const nothing = (hl1, hl2) => [{ hl: hl1, say: "Lista bez ijednog čvora je dozvoljena. Nema ni prvog čvora od kog bi se krenulo." }, { hl: hl2, done: true, answer: "[]", say: "Vraća se ono što je i dobijeno, prazna veza." }];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Obriši zagrade", height: 270,
    lead: "Čvor dvostruko povezane liste može da ima i svoju <b>podlistu</b>, a čvorovi u njoj opet svoje. Od svega treba napraviti jednu običnu listu: podlista dolazi odmah iza čvora kome pripada.",
    frames({ nodes, text }) {
      if (!nodes.length) return nothing([], []);
      const f = [], s = start(nodes), idle = () => "idle", owner = nodes.find((n) => n.child != null), deep = Math.max(...s.row);
      f.push({ ...view(s), look: idle, say: `Vodoravne strelice su ${code("next")} (gornja) i ${code("prev")} (donja), a kose vode u podlistu, ${code("child")}. ${owner ? `Ista lista zapisana sa zagradama je <b>${text.trim()}</b>.` : "Ovde nijedan čvor nema podlistu, pa je lista već ravna."}` });
      if (owner) {
        const mine = under(nodes, owner.child), rest = owner.next == null ? [] : under(nodes, owner.next);
        f.push({ ...view(s), look: (id) => (id === owner.id ? "active" : mine.includes(id) ? "compare" : rest.includes(id) ? "seen" : "idle"), say: `Primer je čvor ${owner.val}. Iza njega treba da dođe cela njegova podlista (${vals(nodes, mine)})${rest.length ? `, pa tek onda ono što mu je dotad bilo sledeće (${vals(nodes, rest)}).` : ". On je poslednji na svom nivou, pa posle nje nema ničega."}` });
        for (let d = deep; d > 0; d--) {
          nodes.forEach((n) => {
            if (n.child == null || nodes[n.child].row !== d) return;
            const tail = under(nodes, n.child).at(-1);
            if (s.next[n.id] != null) s.next[tail] = s.next[n.id];
            s.next[n.id] = n.child; s.child[n.id] = null;
          });
          const up = nodes.filter((n) => s.row[n.id] === d).map((n) => n.id);
          for (const id of up) s.row[id] = d - 1;
          f.push({ ...view(s), look: (id) => (up.includes(id) ? "active" : "idle"), say: d === deep ? `Najdublji nivo se podigne u onaj iznad: ${vals(nodes, up)}. Čvorovi su nacrtani svaki u svojoj koloni, pa se vidi da je mesto za njih već čekalo. To je isto što i brisanje najdubljih zagrada u zapisu.` : `Zatim sledeći nivo: ${vals(nodes, up)}.` });
        }
        if (owner.next != null) {
          const tail = under(nodes, owner.child).at(-1);
          f.push({ ...view(s), look: (id) => (id === tail ? "compare" : id === owner.next ? "active" : "idle"), fresh: [[tail, owner.next]], say: `Pazi na veze unazad. Pre čvora ${nodes[owner.next].val} je ranije bio ${owner.val}, a sada je ${nodes[tail].val}, poslednji iz podliste. Ko promeni samo ${code("next")}, dobije listu koja je ispravna napred, a pogrešna nazad.` });
        }
      }
      f.push({ ...view(s), done: true, answer: answer(nodes), say: `Rezultat je ${vals(nodes, nodes.map((n) => n.id))}. ${owner ? `Isti brojevi, istim redom kao u zapisu, samo bez zagrada. Nijedan ${code("child")} ne sme da ostane popunjen.` : "Ništa nije moralo da se menja."}` });
      return f;
    },
    draw: (f, { nodes }) => (nodes.length ? board(nodes, f) : empty(f)),
    article: [
      ["Šta se traži", `
        <p>Čvor ima četiri polja: ${code("val")}, ${code("prev")}, ${code("next")} i ${code("child")}. Prva tri čine običnu ${concept("dvostruko-povezana-lista", "dvostruko povezanu listu")}. Četvrto, ako nije prazno, vodi do početka druge takve liste, jedan nivo niže. Posle preslaganja svi čvorovi su na jednom nivou, svaki ${code("child")} je prazan, a ${code("prev")} i ${code("next")} se svuda slažu.</p>
        <p>Redosled je redosled ${concept("pretraga-u-dubinu", "obilaska u dubinu")}: čvor, pa cela njegova podlista, pa ostatak njegovog nivoa.</p>`],
      ["Zapis na ovoj stranici i na LeetCode-u", `
        <p>Ovde se lista piše sa zagradama: podlista stoji odmah iza broja kome pripada. LeetCode je piše po nivoima i praznine popunjava sa ${code("null")}: primer ${code("1 2 3(7 8(11 12) 9 10) 4 5 6")} je kod njih ${code("[1,2,3,4,5,6,null,null,null,7,8,9,10,null,null,11,12]")}. Tri ${code("null")} posle šestice znače: kraj nivoa, pa dva čvora bez podliste, i zato 7 visi ispod trećeg.</p>`],
      ["Veza sa stablom", `
        <p>Ako se ${code("child")} zamisli kao levo dete, a ${code("next")} kao desno, lista postaje binarno stablo, a traženi redosled je čvor, levo, desno. Zato su rešenja srodna onima iz zadatka ${problem("0114_flatten_tree", "114")}. Razlika je što ovde treba održavati i veze unazad. Isto brisanje zagrada, ali sa brojevima u ugnježdenim spiskovima, je zadatak ${problem("0341_flatten_nested_list_iterator", "341")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 1.000.</li><li>Vrednosti su od 1 do 100.000 i smeju da se ponavljaju.</li></ul>
        <p>Broj nivoa nije ograničen, pa u najgorem slučaju svaki čvor visi ispod prethodnog i nivoa je 1.000.</p>
        <p class="note">Tekst i ograničenja su napisani po sećanju, a rešenja nisu slata na LeetCode.</p>`],
      ["Rust na LeetCode-u", `
        <p>LeetCode ovaj zadatak nema u Rustu. Čvor je ovde ${code("MultiNode { val, prev: Option<Weak<RefCell<..>>>, next: Multi, child: Multi }")}, a ${code("Multi")} je isto što i ${code("Option<Rc<RefCell<MultiNode>>>")}. Dugme „Kopiraj za LeetCode“ zato daje kod koji se tamo ne može predati.</p>
        <p>Veza unazad je ${concept("weak", "Weak")}: pokazuje na čvor, ali nije njegov vlasnik. Kad bi i ona bila ${code("Rc")}, dva suseda bi se držala uzajamno i lista se nikad ne bi oslobodila.</p>`],
    ],
  };

  // ---------- 1. stek ----------
  const stacking = {
    id: "stek", tab: "1. Stek ostataka", name: "Stek ostataka", file: "rest_stack", title: "Ostatak nivoa čeka na steku", height: 410, technique: ["Depth-first search"],
    time: "O(n)", space: "O(d)",
    lead: "Skini čvor sa vrha i dodaj ga na kraj nove liste. Pre toga stavi na stek ono iza njega, pa preko toga početak njegove podliste. Podlista je na vrhu, pa dolazi prva.",
    pro: "Svaki čvor ide istim putem, bez obzira na to da li ima podlistu", con: "Svaki čvor prolazi kroz stek, i kad podlista nema",
    why: [["Prednost", "Bez rekurzije, i svaka veza se piše tačno jednom."], ["Zamka", "Ako podlista ode na stek pre ostatka, redosled je pogrešan."]],
    frames({ nodes }) {
      if (!nodes.length) return nothing(["let mut stack: Vec<_> = head.iter().cloned().collect();"], ["while let Some(node) = stack.pop() {"]);
      const f = [], s = start(nodes), out = [], stack = [0];
      let explained = false;
      const snap = (o) => { const v = view(s), now = [...out], st = [...stack]; for (const id of now) v.y[id] = OUT; f.push({ ...v, stack: st, look: (id) => (id === o.at ? "active" : now.includes(id) ? "seen" : st.includes(id) ? "compare" : "idle"), ...o }); };
      snap({ hl: ["let mut stack: Vec<_> = head.iter().cloned().collect();"], say: `Na steku je samo prvi čvor, ${nodes[0].val}. Nova lista se gradi u donjem redu.` });
      while (stack.length) {
        const id = stack.pop(), n = nodes[id], last = out.at(-1);
        s.next[id] = null; s.child[id] = null;
        if (last != null) s.next[last] = id;
        if (n.next != null) stack.push(n.next);
        if (n.child != null) stack.push(n.child);
        out.push(id);
        const both = n.next != null && n.child != null;
        snap({ at: id, fresh: last == null ? [] : [[last, id]], hl: [...(n.next != null ? ["stack.extend(open.next.take());"] : []), ...(n.child != null ? ["stack.extend(open.child.take());"] : []), ...(last == null ? ["if let Some(before) = last.replace(node.clone()) {"] : ["node.borrow_mut().prev = Some(Rc::downgrade(&before));", "before.borrow_mut().next = Some(node);"])],
          say: `${last == null ? `Skida se ${n.val} i postaje početak nove liste.` : `Skida se ${n.val} i veže iza ${nodes[last].val}, u oba smera.`} ${both ? `Na stek idu ${nodes[n.next].val}, pa preko njega početak podliste, ${nodes[n.child].val}. ${explained ? "" : (explained = true, `Čvor ${nodes[n.next].val} predstavlja ceo ostatak nivoa, jer su ostali i dalje okačeni za njega.`)}` : n.child != null ? `Ostatka nema, pa na stek ide samo početak podliste, ${nodes[n.child].val}.` : n.next != null ? `Na stek ide sledeći, ${nodes[n.next].val}.` : stack.length ? `On je poslednji na svom nivou. Na vrhu je sada ono što je čekalo: ${nodes[stack.at(-1)].val}.` : "On je poslednji, i stek je prazan."}` });
      }
      snap({ done: true, answer: answer(nodes), hl: ["while let Some(node) = stack.pop() {"], say: `Stek je prazan. ${nodes.length > 1 ? `Lista je ${vals(nodes, out)}.` : `Lista je samo ${nodes[0].val}.`} Vraća se isti prvi čvor koji je i dobijen.` });
      return f;
    },
    draw(f, { nodes }) {
      if (!nodes.length) return empty(f);
      const w = 46, left = W / 2 - (f.stack.length * w - 6) / 2;
      return [...board(nodes, f), label("ls", 352, f.stack.length ? "stek, vrh je desno" : "stek je prazan"), ...f.stack.map((id, i) => mark.cell(`s${id}`, left + i * w, 364, 40, 32, nodes[id].val, { size: String(nodes[id].val).length > 4 ? 10 : 14, state: i === f.stack.length - 1 ? "compare" : "idle" }))];
    },
    article: [
      ["Ideja", `
        <p>Kad se naiđe na podlistu, ostatak nivoa mora da sačeka. Ako u podlisti opet ima podlista, čeka i njen ostatak, i on treba da dođe na red pre prvog. Poslednji ostavljen je prvi potreban, a to je ${concept("stek", "stek")}.</p>`],
      ["Zašto je tačno", `
        <p>U trenutku kad se čvor skine, iza njega u rezultatu treba da stoji njegova podlista, pa ostatak njegovog nivoa, pa sve što je već čekalo. Baš tim redom, od vrha naniže, to i stoji na steku posle dva dodavanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom dođe na stek i jednom ode.</p>
        <p><b>Memorija, O(d)</b>, gde je d broj nivoa. Na steku je najviše po jedan ostatak za svaki otvoren nivo, i vrh. Za ravnu listu je to uvek samo jedan čvor, a za 500 nivoa sa po dva čvora oko 500.</p>`],
      ["Zamke", `
        <ul><li><b>Obrnut redosled dodavanja.</b> Podlista mora da ide poslednja, jer se sa steka skida ono što je poslednje došlo.</li>
        <li><b>Nepotpuno čišćenje.</b> Ako ${code("child")} ostane popunjen, isti čvor je i sledeći i podlista svog prethodnika, i rezultat se ne priznaje.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("take", "take")} iznosi vezu i ostavlja ${code("None")}, pa je ${code("child")} očišćen samim čitanjem.</li>
        <li>${concept("extend", "extend")} prima ${code("Option")} kao zbirku od nula ili jednog člana, i zato nema provere da li veza postoji.</li>
        <li>Unutrašnje vitičaste zagrade završavaju izmenu čvora pre nego što se on otvori ponovo radi ${code("prev")}. Bez njih bi program stao, jer je isti ${code("RefCell")} već pozajmljen.</li>
        <li>${concept("option-replace", "replace")} upiše novi kraj i vrati prethodni, koji se odmah poveže.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursing = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija koja vraća kraj", file: "return_tail", title: "Poravnaj podlistu i javi gde se završava", height: 275, technique: ["Recursion"],
    time: "O(n)", space: "O(d)",
    lead: "Poziv poravna jednu listu, sa svim podlistama u njoj, i vrati njen <b>poslednji čvor</b>. Na taj čvor se nastavi ostatak nivoa iznad.",
    pro: "Kraj podliste je poznat čim je ona gotova, pa se ne traži", con: "Jedan otvoren poziv za svaki nivo",
    why: [["Prednost", "Svaki čvor se obradi jednom, a u kodu se vidi pravilo iz zadatka."], ["Mana", "Broj nivoa nije ograničen, pa ni dubina rekurzije."]],
    frames({ nodes }) {
      if (!nodes.length) return nothing(["if let Some(node) = &head {"], ["visit(node.clone());"]);
      const f = [], s = start(nodes), done = [], waiting = [];
      let calls = 0, joins = 0, told = false;
      const snap = (o) => { const v = view(s), d = [...done], w = [...waiting]; f.push({ ...v, look: (id) => (id === o.at ? "active" : d.includes(id) ? "seen" : w.includes(id) ? "compare" : "idle"), ...o }); };
      snap({ hl: ["visit(node.clone());"], say: `Poziv kreće od prvog čvora, ${nodes[0].val}. Ići će niz ${code("next")}, a kad naiđe na podlistu, pozvaće samog sebe za nju.`, note: "otvorenih poziva: 1" });
      const visit = (id, depth) => {
        for (;;) {
          const n = nodes[id];
          s.child[id] = null; s.next[id] = null;
          done.push(id);
          let tail = id;
          if (n.child != null) {
            for (const k of under(nodes, n.child)) s.row[k]--;
            s.next[id] = n.child;
            if (n.next != null) waiting.push(n.next);
            snap({ at: id, fresh: [[id, n.child]], note: `otvorenih poziva: ${depth + 1}`, hl: ["connect(&node, &child);", "node = visit(child);"], say: `Čvor ${n.val} ima podlistu. ${calls++ ? "Veže se za nju i silazi se u nov poziv" : `Obe njegove veze se prvo iznesu. Zatim se veže za početak podliste, ${nodes[n.child].val}, i za nju se otvara nov poziv`}${n.next != null ? `, a ${nodes[n.next].val} čeka u ovom pozivu.` : "."}` });
            tail = visit(n.child, depth + 1);
            if (n.next != null) waiting.pop();
            if (n.next != null) {
              s.next[tail] = n.next;
              snap({ at: n.next, last: tail, fresh: [[tail, n.next]], note: `otvorenih poziva: ${depth}`, hl: ["connect(&node, &next);", "return node;"], say: `Poziv za podlistu je gotov i vratio je njen kraj, ${nodes[tail].val}. ${joins++ ? "Na njega se nastavlja" : `Promenljiva ${code("node")} je sada taj kraj, a ne više ${n.val}, pa se na njega nastavlja`} ${nodes[n.next].val}.` });
            } else snap({ at: tail, note: `otvorenih poziva: ${depth}`, hl: ["return node;"], say: `Podlista čvora ${n.val} je gotova, a iza njega na nivou nije bilo ničega. Kraj podliste, ${nodes[tail].val}, je zato i kraj ovog nivoa, i vraća se dalje.` });
          } else {
            if (n.next != null) s.next[id] = n.next;
            snap({ at: id, note: `otvorenih poziva: ${depth}`, hl: n.next != null ? ["node = next;", "connect(&node, &next);"] : ["let Some(next) = next else {", "return node;"], say: n.next != null ? `${n.val} nema podlistu, pa ostaje povezan sa ${nodes[n.next].val}.` : `${n.val} nema ni podlistu ni sledećeg, pa je kraj svog nivoa.${told ? "" : (told = true, depth > 1 ? " Baš njega poziv vraća onome ko ga je pozvao." : "")}` });
          }
          if (n.next == null) return tail;
          id = n.next;
        }
      };
      visit(0, 1);
      snap({ done: true, note: "otvorenih poziva: 0", answer: answer(nodes), hl: ["if let Some(node) = &head {"], say: `Prvi poziv je vratio kraj cele liste, koji ovde više nikome ne treba. Rezultat je ${vals(nodes, nodes.map((n) => n.id))}.` });
      return f;
    },
    draw: (f, { nodes }) => (nodes.length ? [...board(nodes, f), label("nt", 262, f.note)] : empty(f)),
    article: [
      ["Ideja", `
        <p>Da bi se podlista umetnula, potrebna su oba njena kraja. Početak je poznat, to je ${code("child")}. Kraj se ne vidi odmah, a menja se i kad se u podlisti umetnu njene podliste. Zato ga javi onaj ko ju je upravo poravnao: funkcija kao rezultat vraća poslednji čvor.</p>`],
      ["Zašto je petlja, a ne još jedan poziv", `
        <p>Mogao bi da postoji i poziv za ${code("next")}. Tada bi dubina bila broj čvorova, a ne broj nivoa, i ravna lista bi bila najgori slučaj. Ovde se niz nivo ide petljom, a poziva se samo za podlistu.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja je: poziv napravi ravnu listu od svega što se iz datog čvora može dostići i vrati njen poslednji čvor. Bez podlista je to očigledno. Ako važi za podlistu, onda čvor, poravnata podlista i ostatak stoje traženim redom, a petlja nastavlja od ostatka. Na kraju petlje je ${code("node")} čvor iza kog nema ničega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki čvor jednom bude ${code("node")} u petlji. <b>Memorija, O(d)</b>: po jedan otvoren poziv za svaki nivo. Za 1.000 nivoa to staje u stack programa, ali broj nivoa zadatak ne ograničava posebno.</p>`],
      ["Zamke", `
        <ul><li><b>Ostatak okačen na pogrešan čvor.</b> Posle poziva sledeći dolazi iza <b>kraja podliste</b>, a ne iza čvora koji ju je imao. Zato red ${code("node = visit(child)")} menja baš ${code("node")}.</li>
        <li><b>Podlista na poslednjem čvoru.</b> Ostatka nema, pa je kraj podliste kraj celog nivoa. Ko tada vrati čvor od kog je krenuo, izgubi mesto za nastavak na nivou iznad.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("connect")} drži pravilo na jednom mestu: kad se piše ${code("next")}, piše se i ${code("prev")}. Čvorovi se otvaraju jedan za drugim, u dva reda.</li>
        <li>${code("Rc::downgrade(a)")} pravi slabu vezu ka istom čvoru. Vidi ${concept("weak", "Weak")}.</li>
        <li>${concept("let-else", "let else")} izlazi iz funkcije baš tamo gde se vidi da ostatka nema, pa se glavni tok ne uvlači.</li></ul>`],
    ],
  };

  // ---------- 3. umetanje ----------
  const splicing = {
    id: "umetanje", tab: "3. Umetanje na mesto", name: "Umetanje na mesto", file: "splice", title: "Podigni podlistu za jedan nivo", height: 275, best: true, technique: ["In-place modification"],
    time: "O(n)", space: "O(1)",
    lead: "Kad čvor ima podlistu, ona se <b>odmah</b> umetne između njega i sledećeg. Njene podliste za sada ostaju gde jesu: do njih će se stići istim putem, jer su sada na ovom nivou.",
    pro: "Ništa se ne pamti, pa broj nivoa nije važan", con: "Kraj svake podliste iza koje ima nastavka mora da se potraži",
    why: [["Prednost", "Stalna memorija, bez steka i bez rekurzije."], ["Mana", "Čvorovi u podlistama se pregledaju dvaput: jednom u potrazi za krajem, jednom u glavnom prolazu."]],
    frames({ nodes }) {
      if (!nodes.length) return nothing(["let mut current = head.clone();"], ["while let Some(node) = current {"]);
      const f = [], s = start(nodes), done = [];
      let walks = 0, found = 0, quiet = 0, id = 0;
      const snap = (o) => { const v = view(s), d = [...done]; f.push({ ...v, note: `glavni prolaz: ${done.length}, traženje kraja: ${walks}`, look: (k) => (k === o.at ? "active" : o.path?.includes(k) ? "compare" : d.includes(k) ? "seen" : "idle"), ...o }); };
      snap({ hl: ["let mut current = head.clone();"], say: `Pamti se samo tekući čvor, na početku ${nodes[0].val}. Pitanje je uvek isto: ima li podlistu?` });
      while (id != null) {
        const n = nodes[id], child = s.child[id], rest = s.next[id];
        done.push(id);
        if (child != null) {
          const path = []; for (let k = child; k != null; k = s.next[k]) path.push(k);
          const tail = path.at(-1);
          if (rest != null) {
            walks += path.length;
            snap({ at: id, path, hl: ["Some(next) => last = next,"], say: `Čvor ${n.val} ima podlistu, a iza njega je i ${nodes[rest].val}. ${found++ ? "Traži se kraj podliste" : "Da bi se podlista umetnula, traži se njen kraj"}: ${path.length > 1 ? `od ${nodes[child].val} udesno, do ${nodes[tail].val}` : `to je odmah ${nodes[tail].val}`}. ${found === 1 ? "Gleda se samo njen nivo. Dublje podliste se ne diraju." : ""}` });
            s.next[tail] = rest;
          }
          for (const k of under(nodes, child)) s.row[k]--;
          s.next[id] = child; s.child[id] = null;
          snap({ at: id, path: [child, ...(rest != null ? [tail, rest] : [])], fresh: [[id, child], ...(rest != null ? [[tail, rest]] : [])], hl: ["let rest = node.borrow_mut().next.replace(child.clone());", ...(rest != null ? ["last.borrow_mut().next = Some(rest);", "rest.borrow_mut().prev = Some(Rc::downgrade(&last));"] : ["child.borrow_mut().prev = Some(Rc::downgrade(&node));"])],
            say: rest != null ? `Podlista se podiže za jedan nivo. Iza ${n.val} sada dolazi ${nodes[child].val}, a iza ${nodes[tail].val} dolazi ${nodes[rest].val}, i sve je povezano i unazad. Menjaju se veze samo na dva spoja.` : `Čvor ${n.val} ima podlistu, a iza njega nema ničega. Kraj podliste zato ne mora ni da se traži: ona se samo nastavi na ${n.val}.` });
        } else snap({ at: id, hl: ["current = node.borrow().next.clone();"], say: rest != null ? `${n.val} nema podlistu${quiet++ ? "" : ", pa je već na svom mestu"}. Ide se na ${nodes[rest].val}.` : `${n.val} nema ni podlistu ni sledećeg. To je kraj cele liste.` });
        id = s.next[id];
      }
      snap({ done: true, answer: answer(nodes), hl: ["while let Some(node) = current {"], say: `Rezultat je ${vals(nodes, nodes.map((n) => n.id))}. U glavnom prolazu ${plural(nodes.length, "je pregledan", "su pregledana", "je pregledano")} ${nodesOf(nodes.length)}, a pri traženju kraja još ${walks}. Taj drugi broj nikad nije veći od prvog.` });
      return f;
    },
    draw: (f, { nodes }) => (nodes.length ? [...board(nodes, f), label("nt", 262, f.note)] : empty(f)),
    article: [
      ["Ideja", `
        <p>Ostala dva rešenja negde pamte ostatak nivoa dok se podlista ne završi. Ali njegovo konačno mesto je poznato odmah: iza poslednjeg čvora podliste. Ako se tamo i okači, ne mora se pamtiti. Čvor zatim ima običnog sledećeg, i ide se dalje.</p>`],
      ["Zašto podliste u podlisti ne smetaju", `
        <p>Umetne se samo jedan nivo. Ako neki od umetnutih čvorova ima svoju podlistu, ona i dalje visi ispod njega. Glavni prolaz će do tog čvora stići kasnije i umetnuti je na isti način. Kraj koji je nađen možda tada više neće biti pravi kraj, na primer kad i poslednji čvor ima podlistu. I to je u redu: ona će se umetnuti između njega i ostatka koji mu je u međuvremenu okačen.</p>`],
      ["Zašto je tačno", `
        <p>Umetanje ne menja redosled koji se traži: pre njega je to čvor, podlista, ostatak, a posle njega čvor, pa nivo na kom su redom podlista i ostatak. Iza tekućeg čvora sve može da ima podliste, ali do njega više niko nema. Kad prolaz stigne do kraja, nema ih nigde.</p>`],
      ["Zašto je O(n), iako ima petlju u petlji", `
        <p>Unutrašnja petlja ide po čvorovima <b>jedne podliste, na njenom nivou</b>, pre nego što se išta u nju umetne. Svaki čvor pripada tačno jednoj takvoj listi, i ona se umeće tačno jednom. Zato ga traženje kraja sretne najviše jednom, a glavni prolaz tačno jednom. To je najviše 2n pregleda, dakle 2.000 za 1.000 čvorova.</p>
        <p><b>Memorija, O(1)</b>: nekoliko veza, bez obzira na broj nivoa.</p>`],
      ["Zamke", `
        <ul><li><b>Poslednji čvor sa podlistom.</b> Ostatka nema, pa nema ni kome da se upiše ${code("prev")}. Kod koji to ne proveri pristupa praznoj vezi.</li>
        <li><b>Traženje kraja kroz već umetnute delove.</b> Kad bi se išlo od najdubljih podlista ka gore, isti čvorovi bi se prelazili na svakom nivou iznova. Umetanje odozgo to izbegava.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("option-replace", "replace")} u jednom potezu upiše podlistu kao sledeću i vrati stari ostatak.</li>
        <li>${code("let next = last.borrow().next.clone();")} stoji u svom redu, da bi pozajmica prestala pre nego što se ${code("last")} promeni. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>${code("prev")} se piše preko ${code("Rc::downgrade")}, pa broj vlasnika svakog čvora ostaje jedan: njegov prethodnik.</li></ul>`],
    ],
  };

  LC.start({
    number: 430, title: "Flatten a Multilevel Doubly Linked List", difficulty: "Srednje", url: "https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "samo vežba: ugnježdeni podaci se u programu čitaju redom po dubini obilaskom (kartica stablo), a ne prevezivanjem čvorova liste",
      summary: "Dvostruko povezana lista čiji čvorovi imaju podliste postaje jedna ravna lista; podlista dolazi odmah iza svog čvora.",
      topics: ["Depth-first search", "Linked list"],
      techniques: ["Appending to a list tail", "Depth-first search", "In-place modification", "Recursion"],
      structures: ["Doubly linked list", "Stack", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "extend", "if let", "let else", "Option::replace", "Rc and RefCell", "take", "Weak", "while let"],
    },
    input: {
      fields: [{ id: "l", label: "lista, podlista je u zagradi", size: 46 }],
      presets: [
        { label: "Podlista na kraju podliste", values: { l: "1 2(5 6 7(8 9)) 3 4" } },
        { label: "LeetCode 1", values: { l: "1 2 3(7 8(11 12) 9 10) 4 5 6" } },
        { label: "LeetCode 2", values: { l: "1(3) 2" } },
        { label: "Prazna", values: { l: "" } },
        { label: "Jedan čvor", values: { l: "7" } },
        { label: "Bez podlista", values: { l: "1 2 3 4" } },
        { label: "Podlista na poslednjem", values: { l: "1 2 3(4 5)" } },
        { label: "Dve podliste na nivou", values: { l: "1(2 3) 4(5) 6" } },
        { label: "Samo naniže", values: { l: "1(2(3(4)))" } },
      ],
      parse: (q) => parse(q.l),
      random(rnd) {
        let left = Math.floor(rnd() * (MAX_NODES + 1));
        const list = (depth) => {
          const out = [];
          for (let k = 1 + Math.floor(rnd() * 4); k > 0 && left > 0; k--) {
            left--;
            const val = 1 + Math.floor(rnd() * 99);
            out.push(val + (depth < MAX_LEVELS && left > 0 && rnd() < 0.4 ? `(${list(depth + 1)})` : ""));
          }
          return out.join(" ");
        };
        return parse(left ? list(1) : "");
      },
      /** Nezavisno od scena: brojevi redom iz zapisa, kao da zagrada nema. */
      valid: ({ text }, ans) => ans === JSON.stringify((text.match(/\d+/g) ?? []).map(Number)),
    },
    scenes: [task, stacking, recursing, splicing],
    compare: {
      nLabel: "broj čvorova", race: [4, 10, 30, 100, 1000],
      layouts: [["random", "slučajne podliste"], ["flat", "bez podlista"], ["deep", "samo naniže"], ["stairs", "po dva na nivou"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija novu listu. Pravljenje i oslobađanje čvorova se ne mere, a pomoćna memorija rešenja se meri. Zadatak dozvoljava do 1.000 čvorova.",
      verdictTitle: "Izabrano: umetanje na mesto",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { random: "slučajne podliste", flat: "bez podlista", deep: "samo naniže", stairs: "po dva na nivou" }, others = { rest_stack: "stek", return_tail: "rekurzija" };
        const row = (s) => Object.keys(kinds).map((l) => `${kinds[l]} ${t(at(l, 1000)[s])} prema ${t(at(l, 1000).splice)}`).join(", ");
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(others).filter((k) => r[k] < r.splice * 0.9).map((k) => `${others[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.splice)}`)));
        return `<p>Sva tri rešenja su O(n). Umetanje jedino radi sa <b>stalnom memorijom</b>, pa mu ni 1.000 nivoa ne znači ništa. Drugi pregled čvorova u podlistama je cena za to, i na slučajnim podlistama sa 1.000 čvorova ceo posao traje ${t(at("random", 1000).splice)}.</p>
        <ul><li><b>Zašto ne stek:</b> svaki čvor stavlja na stek i skida, i kad podlista nema. Za 1.000 čvorova: ${row("rest_stack")}.</li>
        <li><b>Zašto ne rekurzija:</b> kraj podliste dobija bez traženja, ali za svaki nivo ima otvoren poziv. Za 1.000 čvorova: ${row("return_tail")}.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini i obliku"}.</li></ul>`;
      },
      article: [
        ["Gde čeka ostatak nivoa", `
          <table><thead><tr><th>rešenje</th><th>ostatak čeka</th><th>kraj podliste</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>stek</td><td>na steku</td><td>ne treba: to je poslednji dodat čvor</td><td>do jedne veze po nivou</td></tr>
          <tr><td>rekurzija</td><td>u otvorenom pozivu</td><td>vraća ga poziv</td><td>jedan poziv po nivou</td></tr>
          <tr><td>umetanje</td><td>na svom konačnom mestu</td><td>traži se šetnjom</td><td>ništa</td></tr></tbody></table>`],
        ["Kada je koji oblik najteži", `
          <p>Umetanju je najskuplje kad je mnogo čvorova u podlistama iza kojih ima nastavka, jer se tada skoro svaki pregleda dvaput. Kad su podliste samo na poslednjim čvorovima, šetnje nema. Rekurziji po dubini najteže pada oblik u kom svaki čvor visi ispod prethodnog: tada je otvoreno onoliko poziva koliko ima čvorova.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Broj nivoa nije poznat:</b> umetanje ili stek. Rekurzija dubinu plaća na stack-u programa, a njegovo prepunjavanje ne može da se uhvati.</li>
          <li><b>Lista se ne sme menjati:</b> stek, uz čitanje umesto ${code("take")}, i novu listu kao rezultat.</li>
          <li><b>Treba samo pročitati vrednosti redom:</b> nijedno, dovoljan je obilazak.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Spisak svih čvorova, pa povezivanje.</b> To je stek uz još jedan niz od n veza.</li>
          <li><b>Rekurzija i za ${code("next")}.</b> Isti postupak kao druga scena, ali sa dubinom n i za ravnu listu.</li>
          <li><b>Umetanje od najdubljeg nivoa.</b> Dublje podliste postaju deo onih iznad, pa se njihovi čvorovi prelaze ponovo na svakom nivou. U najgorem slučaju je to O(n²).</li></ul>`],
      ],
    },
  });
})();
