// Sum Root to Leaf Numbers: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  /** Prvi put vraća true, kasnije false; za objašnjenja koja se ne ponavljaju. */
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko crtanje ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 62, dy: 54, dx: 48 };
  const index = (root) => { const by = {}, up = {}; (function walk(n, p) { if (n) { by[n.id] = n; up[n.id] = p; walk(n.left, n); walk(n.right, n); } })(root, null); return { by, up }; };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const isLeaf = (n) => !n.left && !n.right;
  const pathTo = (up, n) => (n ? [...pathTo(up, up[n.id]), n] : []);
  const numberOf = (path) => path.reduce((s, n) => s * 10 + n.val, 0);
  /** Listovi sleva nadesno, svaki kao put od korena. */
  const pathsOf = (root) => { const { up } = index(root); return tree.inorder(root).filter(isLeaf).map((n) => pathTo(up, n)); };
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const note = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 })] : []);
  /** Stablo, i uz čvor po potrebi broj iz `tags`. Broj stoji sa strane na koju ne ide veza ka roditelju. */
  function drawTree(root, f) {
    const spots = tree.place(root, PLACE), { up } = index(root), tags = [];
    for (const [id, t] of Object.entries(f.tags ?? {})) {
      const s = spots.get(+id), left = up[id]?.left?.id === +id;
      tags.push(mark.text(`h${id}`, s.x + (left ? -1 : 1) * (SIZE / 2 + 3), s.y - 9, String(t), { anchor: left ? "end" : "start", cls: "strong", size: String(t).length > 3 ? 12 : 15 }));
    }
    const state = (id) => (f.hit?.includes(id) ? "found" : f.at === id ? "active" : f.wait?.includes(id) ? "compare" : f.seen?.includes(id) ? "seen" : "idle");
    return [...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: state(n.id) }) }), ...tags];
  }
  /** Red polja, uvek oko sredine scene. */
  function strip(key, y, label, items, look = () => "idle") {
    const step = 62, left = (W - Math.max(1, items.length) * step + 4) / 2;
    return [note("l" + key, y - 10, label), ...items.map(({ id, t }, i) => mark.cell(key + id, left + i * step, y, 58, 34, t, { size: String(t).length > 6 ? 12 : 15, state: look(i) }))];
  }
  const verdict = (v) => `Odgovor je ${code(v)}.`;
  const ids = (path) => path.map((n) => n.id);
  const sumText = (nums) => (nums.length > 1 ? `${nums.join(" + ")} = ${nums.reduce((a, b) => a + b, 0)}` : String(nums[0] ?? 0));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki put je jedan broj", height: 345,
    lead: "U svakom čvoru je cifra. Put od korena do lista se čita kao broj, cifra po cifra. Vrati zbir tih brojeva za sve listove.",
    frames({ root }) {
      const f = [], all = pathsOf(root), nums = all.map(numberOf), first = tick();
      f.push({ at: root.id, say: `Svaki broj počinje cifrom korena, ${root.val}, i završava se na listu. Listova ima ${all.length}, pa i brojeva ima ${all.length}.` });
      const shown = [];
      all.forEach((p, i) => {
        shown.push(nums[i]);
        const zero = p[0].val === 0 && first("lead");
        f.push({ wait: ids(p), at: p.at(-1).id, text: sumText(shown), say: `Put do lista ${p.at(-1).val}: ${p.map((n) => n.val).join(" → ")}, a to je broj ${nums[i]}.${zero ? " Nula na početku ne piše ništa, kao i u običnom zapisu broja." : ""}${p.some((n, k) => k && n.val === 0) && first("mid") ? " Nula u sredini je prava cifra: pomera ostale za jedno mesto." : ""}${i === 0 && p.length > 1 && first("one") ? " Čvor sa jednim detetom nije list, pa se broj ne završava na njemu." : ""}` });
      });
      const total = nums.reduce((a, b) => a + b, 0);
      f.push({ done: true, answer: total, hit: tree.inorder(root).filter(isLeaf).map((n) => n.id), text: sumText(nums), say: `Zbir svih ${all.length} ${plural(all.length, "broja", "broja", "brojeva")}. ${verdict(total)}` });
      return f;
    },
    draw: (f, { root }) => [counter("put od korena do lista je broj"), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Svaki ${concept("put-od-korena-do-lista", "put od korena do lista")} je zapis jednog broja: koren je prva cifra, list poslednja. Saberi sve te brojeve.</p>
        <pre>[1, 2, 3]        ->  12 + 13 = 25
[4, 9, 0, 5, 1]  ->  495 + 491 + 40 = 1026</pre>`],
      ["Kako se broj gradi", `
        <p>Kad se cifri doda još jedna, sve što je već napisano se pomera za mesto ulevo, a to je množenje sa 10. Zato je broj do čvora jednak broju do roditelja puta 10, plus cifra čvora. Ovo je ista računica kao kod ${code("parse")} ili zadatka ${concept("cifra-po-cifra", "cifra po cifra")}, samo što ovde cifre dolaze iz stabla.</p>`],
      ["Zamke", `
        <ul><li><b>Samo listovi završavaju broj.</b> Čvor sa jednim detetom nije list: put kroz njega ide dalje.</li>
        <li><b>Nula.</b> Na početku ne menja ništa (${code("0 → 7")} je 7), a u sredini je cifra kao svaka druga (${code("9 → 0 → 9")} je 909).</li>
        <li><b>Prazno mesto nije list.</b> Kod koji kaže „stigao sam do ${code("None")}, dodaj broj“ broji isti broj dvaput kod lista i pogrešno kod čvora sa jednim detetom.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 1 do 1000 čvorova, a dubina nije veća od 10.</li>
        <li>Odgovor staje u 32-bitni broj. Zato ni nijedan pojedinačan broj ne prelazi ${code("i32::MAX")}, iako bi deset devetki bilo veće od njega.</li></ul>`],
    ],
  };

  // ---------- 1. od listova ----------
  const upward = {
    id: "od_listova", tab: "1. Od listova", name: "Od listova, sa težinom", file: "from_leaves", title: "Dete javlja zbir i koliko vredi cifra ispred", height: 400,
    time: "O(n)", space: "O(h)",
    lead: "Svaki čvor vrati dva broja: zbir brojeva koji se čitaju od njega do listova ispod, i zbir mesnih vrednosti na koje bi došla cifra dopisana ispred. Roditelj doda svoju cifru svima odjednom, jednim množenjem.",
    pro: "Smer od dece ka roditelju, a ipak linearno, jer se brojevi ne nose pojedinačno", con: "Teže se vidi zašto je tačno, a težina može da preraste i32",
    why: [["Prednost", "Roditelj ne mora da zna koliko je dug svaki broj ispod; dovoljan mu je jedan zbir."], ["Zamka", "List ima težinu 1, a prazno mesto 0. Ko to pomeša, broji nepostojeće puteve."]],
    frames({ root }) {
      const f = [], seen = [], ready = {}, first = tick();
      const snap = (o) => f.push({ seen: [...seen], tags: Object.fromEntries(Object.entries(ready).map(([id, [s, w]]) => [id, `${s}·${w}`])), ...o });
      snap({ hl: ["root.as_ref().map_or(0, |root| below(root).0 as i32)"], say: `Koren pita decu, ona svoju decu, i tako do listova. Uz obrađen čvor piše ${code("zbir·težina")}.` });
      const go = (n) => {
        const kids = [n.left, n.right].filter(Boolean).map((k) => [k, go(k)]);
        let sum = kids.reduce((a, [, [s]]) => a + s, 0), weight = kids.reduce((a, [, [, w]]) => a + w * 10, 0);
        const leaf = weight === 0;
        if (leaf) weight = 1;
        const out = [sum + n.val * weight, weight];
        for (const [k] of kids) delete ready[k.id];
        ready[n.id] = out;
        snap({ at: n.id, wait: kids.map(([k]) => k.id), hl: leaf ? ["weight = 1;"] : ["weight += child_weight * 10;", "(sum + i64::from(node.val) * weight, weight)"], say: leaf ? `${n.val} je list: broj ispod njega je samo njegova cifra, na mestu jedinica. ${first("leaf") ? "Težina 1 znači: cifra dopisana ispred bi bila desetica, kad se pomnoži sa 10. " : ""}Vraća ${code(`(${out[0]}, 1)`)}.` : `${n.val}: deca javljaju ${kids.map(([k, [s, w]]) => `${code(`(${s}, ${w})`)} od ${k.val}`).join(" i ")}. ${first("w") ? `Ispod ovog čvora je svaki broj za cifru duži nego ispod deteta, pa se težine množe sa 10: ${weight}. ` : `Težina ${weight}. `}Cifra ${n.val} ide ispred svih brojeva odjednom: ${code(`${sum} + ${n.val}·${weight} = ${out[0]}`)}.` });
        seen.push(n.id);
        return out;
      };
      const [total] = go(root);
      snap({ done: true, answer: total, hit: tree.inorder(root).filter(isLeaf).map((n) => n.id), text: `odgovor: ${total}`, hl: ["root.as_ref().map_or(0, |root| below(root).0 as i32)"], say: `Koren je vratio zbir svih brojeva. Svaki čvor je obrađen jednom, i nijedan broj nije nošen posebno. ${verdict(total)}` });
      return f;
    },
    draw: (f, { root }) => [counter("uz čvor: zbir · težina"), ...drawTree(root, f), ...formula(345, f.text)],
    article: [
      ["Ideja", `
        <p>Smer ${concept("od-dece-ka-roditelju", "od dece ka roditelju")} ovde na prvi pogled ne radi: cifra korena je najviša, a dodaje se poslednja. Kad bi svaki čvor vraćao spisak brojeva ispod sebe, roditelj bi morao da zna dužinu svakog, da bi znao koliko vredi cifra ispred. To bi bilo O(n · h), kao zbirovi od listova u zadatku <a href="../leetcode_0112_path_sum/index.html#zbirovi">Path Sum</a>.</p>
        <p>Ali spisak nije potreban, jer se traži samo zbir. Cifra c dopisana ispred broja od k cifara dodaje c · 10<sup>k</sup>. Ispred svih brojeva ispod čvora ona dodaje c · Σ 10<sup>k</sup>. Taj zbir mesnih vrednosti je težina, i i ona se sabira odozdo.</p>`],
      ["Formule", `
        <pre>list:   zbir = cifra,                       težina = 1
čvor:   težina = 10 · (težina levog + težina desnog)
        zbir   = zbir levog + zbir desnog + cifra · težina</pre>
        <p>Prazno mesto ne vraća ništa, pa ne doprinosi ni zbiru ni težini. Zato težina čvora koji nije list nikad nije nula, a nula posle dece znači da je čvor list.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: ${code("below(node)")} vraća zbir brojeva čitanih od ${code("node")} do svakog lista ispod, i zbir 10<sup>k</sup> po tim listovima, gde je k broj cifara ispod ${code("node")}. Za list je k = 0. Za čvor je svaki put ispod produžen za jednu cifru u odnosu na put ispod deteta, pa se težina množi sa 10, a cifra čvora dobija upravo tu mesnu vrednost na svakom od puteva.</p>`],
      ["Veličina brojeva", `
        <p>Zadatak obećava da odgovor staje u ${code("i32")}, ali ne i težina. Kod korena sa nulom težina može da bude ogromna, dok cifra 0 ne doda ništa. Zato se računa u ${code("i64")}, gde 500 listova na dubini 10 daje najviše oko 5 · 10<sup>11</sup>. Na kraju se samo odgovor pretvara u ${code("i32")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan poziv po čvoru, dva množenja i dva sabiranja.</p>
        <p><b>Memorija, O(h).</b> Najviše 10 otvorenih poziva, jer je dubina ograničena.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[&node.left, &node.right].into_iter().flatten()")} prolazi samo kroz decu koja postoje. Vidi ${concept("flat-map", "flat_map")} za isto ponašanje ${code("Option")}-a.</li>
        <li>${code("i64::from(node.val)")} širi broj bez gubitka. Vidi ${concept("i64-from", "i64::from")}.</li>
        <li>${code("below(root).0 as i32")}: ${code(".0")} je prvi član para.</li></ul>`],
    ],
  };

  // ---------- 2. stek sa brojem ----------
  const stacked = {
    id: "stek", tab: "2. Stek sa brojem", name: "Stek sa brojem", file: "number_stack", title: "Uz čvor stoji broj napisan iznad njega", height: 400,
    time: "O(n)", space: "O(h)",
    lead: "Na stek se, uz svaki čvor, stavlja broj koji su napisali njegovi preci. Kad se čvor skine, dopiše svoju cifru; list taj broj doda u zbir, a ostali ga daju deci.",
    pro: "Ne zavisi od stack-a programa, i nema šta da se poništava", con: "Svaki čvor prođe kroz niz i dobije novog vlasnika",
    why: [["Prednost", "Broj je mala vrednost, pa svako dete dobija svoju kopiju."], ["Mana", "Više posla po čvoru nego rekurzija."]],
    frames({ root }) {
      const f = [], stack = [[root, 0]], seen = [], tags = {}, first = tick(), found = [];
      let total = 0;
      const snap = (o) => f.push({ stack: stack.map(([n, a]) => ({ id: n.id, t: `${n.val}: ${a}` })), wait: stack.map(([n]) => n.id), seen: [...seen], tags: { ...tags }, total, ...o });
      snap({ hl: ["stack.extend(root.map(|root| (root, 0)));"], say: `Na stek ide koren ${root.val}, i uz njega 0: iznad korena još ništa nije napisano. Iza dvotačke je broj od cifara predaka.` });
      while (stack.length) {
        const [n, above] = stack.pop(), number = above * 10 + n.val;
        seen.push(n.id); tags[n.id] = number;
        const kids = [n.left, n.right].filter(Boolean);
        if (!kids.length) { total += number; found.push(number); snap({ at: n.id, text: sumText(found), hl: ["total += number;"], say: `Skida se ${n.val}: ${code(`${above} · 10 + ${n.val} = ${number}`)}. To je list, pa je broj gotov i ide u zbir.${first("next") && stack.length ? " Sledeći sa steka već ima svoj broj; ništa ne mora da se briše." : ""}` }); continue; }
        for (const k of [n.right, n.left]) if (k) stack.push([k, number]);
        snap({ at: n.id, text: sumText(found), hl: ["let number = above * 10 + node.val;", "stack.push((child.clone(), number));"], say: `Skida se ${n.val}: ${code(`${above} · 10 + ${n.val} = ${number}`)}. ${kids.map((k) => k.val).join(" i ")} ${kids.length === 1 ? "ide" : "idu"} na stek sa brojem ${number}.${kids.length === 2 && first("order") ? " Levo dete ide poslednje, da bi bilo na vrhu." : ""}` });
      }
      snap({ done: true, answer: total, text: sumText(found), hit: tree.inorder(root).filter(isLeaf).map((n) => n.id), hl: ["while let Some((node, above)) = stack.pop() {"], say: `Stek je prazan. ${verdict(total)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`total = ${f.total}`), ...drawTree(root, f), ...strip("s", 330, "stack, vrh je desno", f.stack, (i) => (i === f.stack.length - 1 && !f.done ? "active" : "compare")), ...formula(392, f.text)],
    article: [
      ["Ideja", `
        <p>Broj se gradi odozgo, pa je prirodno da putuje naniže. Umesto poziva, uz svaki čvor na steku stoji broj koji su napisali njegovi preci. To je isti kostur kao stek sa ostatkom u zadatku <a href="../leetcode_0112_path_sum/index.html#stek">Path Sum</a>; tamo se oduzimalo, ovde se množi sa 10 i dodaje.</p>`],
      ["Zašto ništa ne mora da se poništi", `
        <p>Kad se pređe u drugu granu, ne treba „skidati“ cifre. Svaki član na steku nosi svoju kopiju broja, izračunatu od svog roditelja. Broj je jedan ${code("i32")}, pa je kopija jeftina.</p>`],
      ["Zašto je tačno", `
        <p>Uz svaki čvor na steku stoji broj od cifara svih njegovih predaka. Za koren je to 0. Kad se čvor skine, dopiše svoju cifru i deci predaje taj broj, pa važi i za njih. Svaki list se skine tačno jednom, i tada je ${code("number")} baš njegov broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom uđe na stek i jednom izađe.</p>
        <p><b>Memorija, O(h).</b> Na svakom nivou čeka najviše jedan brat, pa je na steku najviše oko 11 članova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("stack.extend(root.map(…))")} stavlja koren samo ako postoji. Vidi ${concept("extend", "extend")}.</li>
        <li>${code("child.clone()")} kopira ${code("Rc")}, ne čvor: broj vlasnika poraste za jedan. Vidi ${concept("rc-i-refcell", "Rc i RefCell")} i ${concept("while-let", "while let")}.</li></ul>`],
    ],
  };

  // ---------- 3. Moris ----------
  function thread(root, from, to, state) {
    const at = tree.place(root, PLACE), a = at.get(from), b = at.get(to), t = Math.atan2(b.y - a.y, b.x - a.x), r = SIZE / 2 + 2, s = 0.5;
    return mark.link(`t${from}`, a.x + r * Math.cos(t + s), a.y + r * Math.sin(t + s), b.x - r * Math.cos(t - s), b.y - r * Math.sin(t - s), { arrow: true, state });
  }
  const morris = {
    id: "moris", tab: "3. Moris", name: "Morisov obilazak", file: "morris", title: "Jedan broj, kome se pri povratku skidaju cifre", height: 345,
    time: "O(n)", space: "O(1)",
    lead: "Put nazad se privremeno upiše u prazne desne veze. Postoji samo jedan broj. Pri silasku mu se dopisuje cifra, a pri povratku kroz nit se deli sa 10 onoliko puta koliko je nivoa preskočeno.",
    pro: "Stalna memorija, bez steka i poziva", con: "Svaku desnu vezu prolazi dvaput i piše po stablu",
    why: [["Prednost", "Memorija ne zavisi od oblika."], ["Zamka", "List se ne vidi dok kroz njega prolazi nit; broji se na drugom kraju niti."]],
    frames({ root }) {
      const { by } = index(root), f = [], threads = {}, seen = [], first = tick(), found = [];
      let cur = root.id, number = 0, total = 0;
      const snap = (o) => f.push({ number, total, threads: { ...threads }, seen: [...seen], text: sumText(found), ...o });
      snap({ hl: ["let mut current = root;"], say: `Kreće se od korena ${root.val}, sa brojem 0.` });
      while (cur != null) {
        const n = by[cur];
        if (!n.left) {
          const nit = threads[cur] != null, to = threads[cur] ?? n.right?.id ?? null, was = number;
          number = number * 10 + n.val;
          const last = to == null;
          if (last) { total += number; found.push(number); }
          seen.push(cur);
          snap({ at: cur, use: nit ? cur : null, hl: last ? ["if right.is_none() {"] : ["let Some(left) = left else {"], say: `Levo od ${n.val} nema nikoga: ${code(`${was} · 10 + ${n.val} = ${number}`)}. ${nit ? `Desna veza je nit ka ${by[to].val}${first("leafnit") ? ", pa se ovde ne vidi da li je ovo list. To se proverava na drugom kraju niti" : ""}.` : last ? `Nema ni desne veze: ovo je list i poslednji čvor obilaska. ${number} ide u zbir.` : `Desno je dete ${by[to].val}.`}` });
          cur = to;
          continue;
        }
        const walk = [n.left.id];
        while (by[walk.at(-1)].right && by[walk.at(-1)].right.id !== cur && threads[walk.at(-1)] == null) walk.push(by[walk.at(-1)].right.id);
        const last = by[walk.at(-1)];
        if (threads[last.id] == null) {
          const was = number;
          threads[last.id] = cur;
          number = number * 10 + n.val;
          snap({ at: cur, wait: walk, use: last.id, hl: ["last.borrow_mut().right = Some(node.clone());"], say: `${n.val} ima levo podstablo. ${first("thread") ? `Najdesniji u njemu je ${last.val}, i u njegovu praznu desnu vezu se upiše nit ka ${n.val}.` : `Nit ide iz ${last.val} ka ${n.val}.`} ${code(`${was} · 10 + ${n.val} = ${number}`)}, i silazi se levo.` });
          cur = n.left.id;
        } else {
          const leaf = !last.left, was = number, shift = 10 ** walk.length;
          if (leaf) { total += number; found.push(number); }
          delete threads[last.id];
          seen.push(cur);
          number = Math.floor(number / shift);
          const nit = threads[cur] != null, to = threads[cur] ?? n.right?.id ?? null;
          snap({ at: cur, wait: walk, hl: ["number /= shift;"], say: `Povratak u ${n.val} kroz nit. ${leaf ? `${last.val} je list, i ${was} ide u zbir.` : `${last.val} ima levo dete, pa nije list.`} Između ${n.val} i ${last.val} ${walk.length === 1 ? "je jedan nivo" : `su ${walk.length} nivoa`}, pa se ${was} deli sa ${shift}: ostaje ${number}, broj do ${n.val}.${to == null ? " Desno nema nikoga." : nit ? ` Desna veza je opet nit, ka ${by[to].val}.` : ` Ide se desno, u ${by[to].val}.`}` });
          cur = to;
        }
      }
      snap({ over: true, done: true, answer: total, hit: tree.inorder(root).filter(isLeaf).map((n) => n.id), hl: ["while let Some(node) = current {"], say: `Nema više kuda. Sve niti su obrisane, i stablo je isto kao na početku. ${verdict(total)}` });
      return f;
    },
    draw(f, { root }) {
      const { by } = index(root), keys = Object.keys(f.threads);
      return [counter(`${f.over ? "" : `number = ${f.number}, `}total = ${f.total}`), ...drawTree(root, f), ...keys.map((k) => thread(root, +k, f.threads[k], +k === f.use ? "active" : "compare")),
        note("threads", 300, keys.length ? `niti: ${keys.map((k) => `${by[k].val} → ${by[f.threads[k]].val}`).join(", ")}` : "u stablu nema nijedne niti"), ...formula(330, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("morisov-obilazak", "Morisov obilazak")} prolazi kroz stablo bez steka i poziva: pre silaska levo, najdesniji čvor levog podstabla dobije privremenu vezu nazad. Osnovni postupak je u zadatku <a href="../leetcode_0094_inorder_traversal/index.html#moris">Binary Tree Inorder Traversal</a>, a sa zbirom umesto broja u zadatku <a href="../leetcode_0112_path_sum/index.html#moris">Path Sum</a>.</p>`],
      ["Kako se broj popravlja", `
        <p>Kroz nit se iz čvora ${code("last")} skoči pravo u pretka ${code("node")}. U broju su tada sve cifre do ${code("last")}. Ispod ${code("node")} su još levo dete i niz desnih veza do ${code("last")}; kroz njih se ionako prolazi da bi se nit našla. Za svaki se ${code("shift")} pomnoži sa 10, i deljenje skine baš te cifre:</p>
        <pre>broj do node  =  broj do last / 10^(broj nivoa između)</pre>
        <p>U zadatku Path Sum se na istom mestu oduzimao zbir; ovde se deli, jer su cifre dopisivane množenjem.</p>`],
      ["Gde se proverava list", `
        <p>Dok kroz čvor prolazi nit, on izgleda kao da ima desno dete. Zato se list broji pri povratku kroz nit (tada je sigurno da je desna veza bila prazna, pa se gleda samo leva), ili kod poslednjeg čvora obilaska, jedinog bez desne veze koji nit nema.</p>`],
      ["Veličina brojeva", `
        <p>${code("shift")} je najviše 10<sup>9</sup>, jer između dva čvora nema više od 9 nivoa kad je dubina najviše 10. U ${code("number")} su uvek cifre nekog stvarnog puta, pa je i on manji od odgovora. Bez ograničenja dubine ovo bi se prelilo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaka desna veza se pri traženju niti prolazi najviše dvaput.</p>
        <p><b>Memorija, O(1).</b> Nekoliko promenljivih, bez obzira na oblik.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Rc::ptr_eq")} pita da li je to isti čvor, a ne da li ima istu cifru. Cifre se ovde često ponavljaju, pa je to presudno. Vidi ${concept("match-sa-uslovom", "match sa uslovom")}.</li>
        <li>Sve tri veze se pročitaju pre petlje, pa nijedna pozajmica ne smeta upisu preko ${code("borrow_mut")}. Vidi ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li></ul>`],
    ],
  };

  // ---------- 4. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "4. Rekurzija", name: "Rekurzija naniže", file: "recursive", best: true, technique: ["Root-to-leaf path", "Digit by digit"], title: "Dete dobija broj napisan iznad njega", height: 345,
    time: "O(n)", space: "O(h)",
    lead: "Svaki poziv dobije broj od cifara predaka, dopiše svoju cifru i isto prosledi deci. List vrati gotov broj, a ostali vrate zbir onoga što su vratila deca.",
    pro: "Najkraći kod, i nijedan čvor ne dobija novog vlasnika", con: "Za duboko stablo bi otvorilo mnogo poziva, ali ovde je dubina najviše 10",
    why: [["Prednost", "Broj je parametar, pa svaki poziv ima svoj."], ["Zamka", "Broj se vraća samo sa lista; prazno mesto vraća nulu."]],
    frames({ root }) {
      const f = [], open = [], tags = {}, seen = [], first = tick(), found = [];
      const snap = (o) => f.push({ wait: [...open], tags: { ...tags }, seen: [...seen], text: sumText(found), ...o });
      const start = "root.as_ref().map_or(0, |root| sum(root, 0))";
      snap({ at: root.id, hl: [start], say: `Poziv za koren ${root.val}, sa brojem 0: iznad korena nema cifara. Uz čvor će pisati broj zaključno sa njim.` });
      const go = (n, above) => {
        const number = above * 10 + n.val;
        open.push(n.id); tags[n.id] = number;
        if (isLeaf(n)) {
          found.push(number);
          snap({ at: n.id, hl: ["return number;"], say: `${n.val} je list: ${code(`${above} · 10 + ${n.val} = ${number}`)}. ${first("leaf") ? "Broj je gotov, i vraća se pozivaocu." : `Vraća ${number}.`}` });
          open.pop(); seen.push(n.id);
          return number;
        }
        snap({ at: n.id, hl: ["let number = above * 10 + node.val;"], say: `${n.val}: ${code(`${above} · 10 + ${n.val} = ${number}`)}.${first("shift") ? " Množenje sa 10 pomera sve napisane cifre za mesto ulevo." : ""} ${n.left ? `Levo dete ${n.left.val} dobija ${number}.` : `Levo je prazno, što daje 0.${n.right ? ` Desno dete ${n.right.val} dobija ${number}.` : ""}`}` });
        const a = n.left ? go(n.left, number) : 0;
        let b = 0;
        if (n.right) { if (n.left) snap({ at: n.id, hl: ["left + node.right.as_ref().map_or(0, |next| sum(next, number))"], say: `Levo od ${n.val} je vraćeno ${a}. ${first("back") ? `Broj ovog poziva je i dalje ${number}, jer su pozivi ispod menjali svoje kopije. ` : ""}Desno dete ${n.right.val} dobija ${number}.` }); b = go(n.right, number); }
        open.pop(); seen.push(n.id); tags[n.id] = a + b;
        snap({ at: n.id, hl: ["left + node.right.as_ref().map_or(0, |next| sum(next, number))"], say: `${n.val} vraća zbir onoga što su vratila deca: ${code(`${a} + ${b} = ${a + b}`)}.` });
        return a + b;
      };
      const total = go(root, 0);
      snap({ done: true, answer: total, hit: tree.inorder(root).filter(isLeaf).map((n) => n.id), hl: [start], say: `Zbir je prošao kroz sve pozive do vrha. ${verdict(total)}` });
      return f;
    },
    draw: (f, { root }) => [counter(f.done ? "gotovo" : `otvorenih poziva: ${f.wait.length}`), ...drawTree(root, f), ...formula(330, f.text)],
    article: [
      ["Ideja", `
        <p>Broj se piše odozgo naniže, pa i podatak treba da putuje naniže: svaki poziv dobije ono što su preci već napisali. Kada taj smer ima prednost, piše na stranici ${concept("put-od-korena-do-lista", "Put od korena do lista")}.</p>
        <pre>zbir(list, iznad)   =  iznad · 10 + cifra
zbir(čvor, iznad)   =  zbir(levo, b) + zbir(desno, b),   b = iznad · 10 + cifra</pre>`],
      ["Zašto je tačno", `
        <p>${code("above")} je broj od cifara svih predaka, jer ga je roditelj izračunao pre poziva. Svaki put do lista ide kroz levo ili desno dete, pa je zbir čvora zbir dva manja zbira. Prazno mesto nema nijedan list, pa doprinosi nulom.</p>`],
      ["Zašto se broj ne vraća na staro", `
        <p>Kad desno dete dođe na red, u levom podstablu su dopisane i obrisane mnoge cifre, ali ovaj poziv to ne vidi: ${code("number")} je njegova promenljiva, a deca su dobila kopije. Moris na istom mestu mora da deli, jer ima samo jedan broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan poziv po čvoru, prazna mesta ne dobijaju poziv.</p>
        <p><b>Memorija, O(h).</b> Dubina je najviše 10, pa ni najgori slučaj nije opasan za stek.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("node.left.as_ref().map_or(0, |next| sum(next, number))")}: za prazno mesto 0, inače poziv. ${code("as_ref")} je potreban da se čvor ne izvadi iz stabla. Vidi ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>Koren prolazi kroz isti ${code("map_or")}, pa ni prazno stablo, kad bi bilo dozvoljeno, ne bi tražilo poseban uslov.</li></ul>`],
    ],
  };

  LC.start({
    number: 129, title: "Sum Root to Leaf Numbers", difficulty: "Srednje", url: "https://leetcode.com/problems/sum-root-to-leaf-numbers/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: podatak koji se nosi naniže do lista je na kartici stablo već pokriven zadacima 98 i 113, a brojevi sastavljeni od cifara na putu se u stvarnim programima ne sreću",
      summary: "Saberi brojeve koje čitaju putevi od korena do svakog lista, gde je svaki čvor jedna cifra.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Digit by digit", "Morris traversal", "Bottom-up tree recursion", "Depth-first search", "Root-to-leaf path", "Recursion"],
      structures: ["Binary tree", "Stack", "Vec"],
      rust: ["as_mut and as_ref", "borrow and borrow_mut", "extend", "i64::from", "let else", "match guards", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 38 }],
      presets: [
        { label: "Nule i jedno dete", values: { t: "4, 9, 0, 5, 1, null, 7, null, null, 0" } },
        { label: "LeetCode 1", values: { t: "1, 2, 3" } },
        { label: "LeetCode 2", values: { t: "4, 9, 0, 5, 1" } },
        { label: "Nula na vrhu", values: { t: "0, 1, 2, null, 3" } },
        { label: "Lanac", values: { t: "9, 0, null, 0, null, 9" } },
        { label: "Jedan čvor", values: { t: "7" } },
        { label: "Puno stablo", values: { t: "1, 2, 3, 4, 5, 6, 7" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        if (!root) throw new Error("stablo: zadatak traži bar jedan čvor.");
        const all = tree.inorder(root);
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => n.val < 0 || n.val > 9)) throw new Error("stablo: svaka vrednost mora da bude cifra od 0 do 9.");
        return { root };
      },
      random(rnd) {
        let room = 1 + Math.floor(rnd() * MAX_NODES);
        const grow = (depth, top) => { if (!depth || !room || (!top && depth < MAX_LEVELS && rnd() < 0.3)) return null; room--; const n = { val: Math.floor(rnd() * 10) }; n.left = grow(depth - 1); n.right = grow(depth - 1); return n; };
        return { root: tree.parse(tree.format(grow(MAX_LEVELS, true))) };
      },
      /** Nezavisno od scena: od svakog lista ka korenu, cifre kao tekst. */
      valid({ root }, ans) {
        const { by, up } = index(root);
        return ans === Object.values(by).filter(isLeaf).reduce((s, n) => { let t = ""; for (let x = n; x; x = up[x.id]) t = x.val + t; return s + Number(t); }, 0);
      },
    },
    scenes: [task, upward, stacked, morris, recursive],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000],
      layouts: [["random", "nasumičan oblik"], ["full", "potpuno stablo"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo. Pravljenje i oslobađanje stabla se ne mere. Dubina je najviše 10, kao u zadatku. Cifre su nasumične, ali dok zbir ne staje u i32, gornji nivoi dobijaju nule, pa svaki ulaz ispunjava obećanje iz zadatka.",
      verdictTitle: "Izabrano: rekurzija naniže",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 10000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const a = at("random", 1000), b = at("full", 1000), names = { from_leaves: "od listova", number_stack: "stek sa brojem", morris: "Moris" }, kinds = { random: "nasumičan oblik", full: "potpuno stablo" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.recursive * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.recursive)} (${Math.round((1 - r[s] / r.recursive) * 100)} %)`)));
        return `<p>Sva četiri rešenja su O(n). Rekurzija za 1000 čvorova nasumičnog oblika traje ${t(a.recursive)}, a za potpuno stablo ${t(b.recursive)}. Dubina je najviše 10, pa njena jedina mana, broj otvorenih poziva, ovde ne postoji.</p>
        <ul><li><b>Zašto ne od listova:</b> isti broj poziva, ali dva broja po čvoru i ${code("i64")}. Za 1000 čvorova odnos je ${x(a.from_leaves, a.recursive)} za nasumičan oblik i ${x(b.from_leaves, b.recursive)} za potpuno stablo. Razlika je mala: u ranijim merenjima je na ovoj veličini pobednik bio čas jedan, čas drugi, a na manjim stablima je rekurzija ispred tek za nekoliko procenata. Kad su ovako blizu, odlučuje jednostavnost: rekurzija nosi jedan broj i ništa ne može da se prelije.</li>
        <li><b>Zašto ne stek sa brojem:</b> svaki čvor prođe kroz niz i promeni brojač vlasnika: odnos ${x(a.number_stack, a.recursive)}.</li>
        <li><b>Zašto ne Moris:</b> stalna memorija ne vredi ništa kad je stek ograničen na 10 poziva, a prolazi kroz desne veze dvaput i piše po stablu: odnos ${x(a.morris, a.recursive)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % ovde: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini i obliku nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Gde stoji broj", `
          <table><thead><tr><th>rešenje</th><th>smer</th><th>koliko brojeva postoji</th><th>pri povratku</th></tr></thead><tbody>
          <tr><td>od listova</td><td>naviše</td><td>po par (zbir, težina) za otvoren poziv</td><td>sabira i množi</td></tr>
          <tr><td>stek sa brojem</td><td>naniže</td><td>po jedan za čvor koji čeka</td><td>ništa</td></tr>
          <tr><td>Moris</td><td>naniže</td><td>jedan</td><td>deli sa 10^k</td></tr>
          <tr><td>rekurzija</td><td>naniže</td><td>po jedan za otvoren poziv</td><td>ništa</td></tr></tbody></table>`],
        ["Sestra zadatka Path Sum", `
          <p>U zadatku <a href="../leetcode_0112_path_sum/index.html#poredjenje">Path Sum</a> se naniže nosio ostatak, a ovde broj. Razlika je u smeru naviše: tamo su zbirovi od listova morali da putuju pojedinačno, pa je to rešenje bilo O(n · h). Ovde se traži samo zbir, pa se svi brojevi ispod čvora mogu sažeti u dva broja. Korisno pitanje: <i>da li roditelju treba svaki rezultat deteta, ili samo neki zbir od njih?</i></p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Dubina je mala ili ograničena:</b> rekurzija.</li>
          <li><b>Dubina dolazi spolja:</b> stek sa brojem.</li>
          <li><b>Potreban je zbir po podstablima, za svaki čvor:</b> od listova, jer svaki čvor usput dobije svoj zbir.</li>
          <li><b>Memorije nema, a stablo je samo naše:</b> Moris.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Red umesto steka.</b> Obilazak po nivoima sa brojem uz čvor: isti kod, drugi redosled, a u redu je ceo nivo.</li>
          <li><b>Put kao tekst.</b> Skupi cifre u ${code("String")}, pa na listu ${code("parse")}. Ispravno, ali pravi tekst za svaki list; koristi se samo kao provera u testovima.</li>
          <li><b>Upisivanje broja u čvorove.</b> Svako dete dobije broj umesto cifre, pa se na listovima samo sabere. Malo memorije, ali uništava ulaz.</li></ul>`],
      ],
    },
  });
})();
