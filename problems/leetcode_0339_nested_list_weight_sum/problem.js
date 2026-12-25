// Nested List Weight Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const show = (v) => String(v).replace("-", "−");
  const factor = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const verdict = (k) => `Odgovor je <b>${show(k)}</b>.`;

  // ---------- račun ----------
  const MAX_ITEMS = 14, MAX_DEPTH = 5, MAX_COLUMNS = 10;
  /** Stavka je { id, val } ili { id, kids }. `depth` spoljnog spiska je 0, pa su njegove stavke na dubini 1. */
  function parse(text) {
    const t = text.replace(/−/g, "-").replace(/\s/g, "");
    if (!/^\[.*\]$/.test(t)) throw new Error("spisak: zapis počinje sa [ i završava se sa ].");
    let i = 0, id = 0;
    const list = (depth) => {
      const n = { id: id++, depth, kids: [] };
      i++;
      while (t[i] !== "]") {
        if (n.kids.length) { if (t[i] !== ",") throw new Error("spisak: između stavki ide zarez."); i++; }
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
  const items = (root) => all(root).slice(1);
  const numbers = (root) => items(root).filter((n) => !isList(n));
  const deepest = (root) => Math.max(0, ...items(root).map((n) => n.depth));
  const columns = (n) => (n.kids?.length ? n.kids.reduce((s, k) => s + columns(k), 0) : 1);
  const total = (n) => numbers(n).reduce((s, x) => s + x.val * x.depth, 0);
  const textOf = (n) => (isList(n) ? show(format(n)) : show(n.val));

  // ---------- crtanje ----------
  const TOP = 62, ROW = 58, BW = 48, BH = 32;
  /** Broj ili prazan spisak zauzme jednu kolonu, a spisak stoji iznad sredine svojih stavki. */
  function place(root) {
    const step = Math.min(66, 620 / columns(root)), left = 110 + (640 - step * columns(root)) / 2, at = new Map();
    let next = 0;
    const go = (n) => {
      if (n.kids?.length) { n.kids.forEach(go); at.set(n.id, (at.get(n.kids[0].id) + at.get(n.kids.at(-1).id)) / 2); } else at.set(n.id, left + step * (next++ + 0.5));
    };
    go(root);
    return at;
  }
  const head = (t) => mark.text("head", W / 2, 20, t, { anchor: "middle", cls: "label", size: 15 });
  const foot = (y, t, strong) => (t ? [mark.text("foot", W / 2, y, t, { anchor: "middle", cls: strong ? "strong" : "label", size: 16 })] : []);
  /** f.look boji stavke po id, f.value menja natpis u kutiji (zbir umesto spiska), f.rows ističe dubinu. */
  function draw(f, { root }) {
    const at = place(root), y = (n) => TOP + n.depth * ROW, out = [head(f.head)];
    for (let d = 1; d <= deepest(root); d++) out.push(mark.text("d" + d, 14, TOP + d * ROW + 5, `dubina ${d}`, { cls: d === f.row ? "strong" : "label", size: 14 }));
    for (const n of all(root)) for (const k of n.kids ?? []) out.push(mark.link("e" + k.id, at.get(n.id), y(n) + BH / 2, at.get(k.id), y(k) - BH / 2, { state: f.look?.[k.id] === "ghost" ? "ghost" : undefined }));
    for (const n of all(root)) {
      const t = f.value?.[n.id] != null ? show(f.value[n.id]) : isList(n) ? "[ ]" : show(n.val);
      out.push(mark.cell("n" + n.id, at.get(n.id) - BW / 2, y(n) - BH / 2, BW, BH, t, { round: !isList(n), size: t.length > 4 ? 12 : 16, state: f.look?.[n.id] ?? "idle" }));
    }
    return [...out, ...foot(TOP + MAX_DEPTH * ROW + 50, f.foot, f.done)];
  }
  const H = TOP + MAX_DEPTH * ROW + 66;
  const paint = (...groups) => Object.fromEntries(groups.flatMap(([list, state]) => list.map((n) => [n.id, state])));
  const products = (list) => (list.length ? list.map((n, i) => `${i ? factor(n.val) : show(n.val)} · ${n.depth}`).join(" + ") : "0");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Što dublje, to više vredi", height: H,
    lead: "Spisak sadrži brojeve i druge spiskove, a oni opet brojeve i spiskove. Saberi sve brojeve, svaki <b>pomnožen svojom dubinom</b>.",
    frames({ root }) {
      const f = [], nums = numbers(root), lists = items(root).filter(isList), deep = deepest(root), sum = total(root);
      f.push({ head: "[ ] je spisak, a krug je broj", foot: show(format(root)), say: `Ispod slike je zapis, a na slici isti spisak: svaka zagrada je jedna kutija, i ispod nje je ono što sadrži. Na vrhu je spoljni spisak.` });
      const one = nums.reduce((a, b) => (a && a.depth >= b.depth ? a : b), null);
      if (one) { const chain = all(root).filter((n) => isList(n) && all(n).includes(one)); f.push({ look: paint([chain, "compare"], [[one], "active"]), row: one.depth, head: `${show(one.val)} je na dubini ${one.depth}`, foot: `doprinos: ${show(one.val)} · ${one.depth} = ${show(one.val * one.depth)}`, say: `Dubina broja je u koliko je spiskova, <b>računajući i spoljni</b>. Broj ${show(one.val)} je u ${one.depth} ${plural(one.depth, "spisku", "spiska", "spiskova")}, pa zbiru donosi ${show(one.val)} · ${one.depth} = ${show(one.val * one.depth)}.` }); }
      for (let d = 1; d <= deep; d++) {
        const here = nums.filter((n) => n.depth === d);
        if (here.length && f.length < 7) f.push({ look: paint([here, "active"]), row: d, head: `brojevi na dubini ${d}`, foot: `${products(here)} = ${show(here.reduce((s, n) => s + n.val * d, 0))}`, say: `Na dubini ${d} ${plural(here.length, "je", "su", "je")} ${here.map((n) => show(n.val)).join(", ")}. ${here.length > 1 ? `Svi se množe sa ${d}, bez obzira na to u kom su spisku na toj dubini.` : `Množi se sa ${d}.`}` });
      }
      const hollow = lists.filter((n) => !n.kids.length);
      if (hollow.length) f.push({ look: paint([hollow, "compare"]), head: "prazan spisak", foot: "ne donosi ništa", say: `Spisak sme da bude i prazan. On nije broj, pa zbiru ne donosi ništa, ma koliko duboko bio. Bitno je samo da ga kod preživi.` });
      f.push({ look: paint([nums, "found"]), done: true, answer: sum, head: "zbir svih doprinosa", foot: show(sum), say: verdict(sum) });
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Data je lista stavki, a svaka je ili ceo broj ili lista istih takvih stavki. Dubina broja je u koliko je lista. Vrati zbir proizvoda broja i njegove dubine.</p>
        <pre>[[1,1],2,[1,1]]   ->  10     četiri jedinice na dubini 2, dvojka na dubini 1
[1,[4,[6]]]       ->  27     1·1 + 4·2 + 6·3
[0]               ->  0</pre>`],
      ["Kako je zapisano u Rustu", `
        <p>LeetCode daje tip u kom su obe mogućnosti nabrojane:</p>
        <pre>pub enum NestedInteger {
    Int(i32),
    List(Vec&lt;NestedInteger&gt;),
}</pre>
        <p>To je ${concept("enum", "enum")} koji pominje samog sebe. Vrednost je ili ${code("Int")} ili ${code("List")}, i ${concept("match", "match")} mora da obradi obe. U drugim jezicima isti tip ima metode kao ${code("isInteger()")}, pa provera može da se zaboravi.</p>`],
      ["Zamke", `
        <ul><li><b>Od koliko se broji.</b> Stavke spoljnog spiska su na dubini 1, a ne 0. Sa nulom bi svi oni nestali iz zbira.</li>
        <li><b>Prazan spisak</b> ne donosi ništa, ali se u njega ulazi i iz njega izlazi.</li>
        <li><b>Povratak na manju dubinu.</b> Posle dubokog dela mogu da slede plitke stavke. Dubina zato mora i da se smanji, a ne samo da raste.</li>
        <li><b>Negativni brojevi.</b> Zbir ne mora da raste, i nula na kraju ne znači da nije bilo brojeva.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Spoljni spisak ima od 1 do 50 stavki.</li>
        <li>Brojevi su od −100 do 100.</li>
        <li>Najveća dubina je najviše 50.</li></ul>`],
      ["Ovo je stablo", `
        <p>Spisak je unutrašnji čvor, a broj list. Svako rešenje je obilazak tog stabla, i razlikuju se samo po tome <b>odakle znaju dubinu</b> kad naiđu na broj. Postoji i obrnut zadatak, 364, gde se najviše vrednuju najplići brojevi; tamo se dubina celog spiska mora znati pre množenja.</p>`],
    ],
  };

  // ---------- 1. nivoi ----------
  const levels = {
    id: "nivoi", tab: "1. Nivo po nivo", name: "Nivo po nivo", file: "levels", technique: ["Level-order traversal"], title: "Svi sa iste dubine odjednom", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Obrađuje se cela jedna dubina: brojevi se saberu, a sadržaj svih spiskova sa nje se prepiše u jedan nov niz. To je sledeća dubina.",
    pro: "Dubina je broj krugova petlje, i nije važno kolika je", con: "Svaka stavka iz unutrašnjih spiskova se premešta u nov niz",
    why: [["Prednost", "Nema ni rekurzije ni steka, i nivoi se vide redom."], ["Mana", "Najviše memorije: u jednom trenutku postoji ceo nivo."]],
    frames({ root }) {
      const f = [], done = [], rest = () => paint([done, "seen"]);
      let sum = 0, depth = 1, level = root.kids;
      f.push({ look: paint([[root], "compare"], [level, "active"]), row: 1, head: "zbir: 0", foot: `u nizu: ${level.map(textOf).join(" | ") || "ništa"}`, hl: ["let mut level = nested_list;"], say: level.length ? `Prvi nivo je sadržaj spoljnog spiska: ${level.length} ${plural(level.length, "stavka", "stavke", "stavki")}, na dubini 1.` : "Spoljni spisak je prazan, pa petlja neće imati nijedan krug." });
      done.push(root);
      let told = false;
      while (level.length) {
        const nums = level.filter((n) => !isList(n)), lists = level.filter(isList), next = lists.flatMap((n) => n.kids), add = nums.reduce((s, n) => s + n.val * depth, 0);
        sum += add;
        f.push({ look: { ...rest(), ...paint([lists, "compare"], [nums, "found"]) }, row: depth, head: `zbir: ${show(sum)}`, foot: nums.length ? `${products(nums)} = ${show(add)}` : `na dubini ${depth} nema brojeva`, hl: ["sum += number * depth"], say: nums.length ? `Dubina ${depth}: ${plural(nums.length, "broj", "brojevi", "brojevi")} ${nums.map((n) => show(n.val)).join(", ")} ${plural(nums.length, "donosi", "donose", "donose")}${nums.length > 1 ? " ukupno" : ""} ${show(add)}. Zbir je ${show(sum)}.` : `Na dubini ${depth} su samo spiskovi, pa se zbir ne menja.` });
        if (lists.length) f.push({ look: { ...rest(), ...paint([nums, "seen"], [lists, "compare"], [next, "active"]) }, row: depth + 1, head: `zbir: ${show(sum)}`, foot: `sledeći niz: ${next.map(textOf).join(" | ") || "prazan"}`, hl: ["next.extend(inner)"], say: `${lists.length === 1 ? "Spisak se otvara, i njegov sadržaj ide" : `Otvaraju se svi spiskovi sa ove dubine, njih ${lists.length}, i sadržaj ide`} u nov niz.${next.length ? (told || lists.length === 1 ? "" : " Iz kog je spiska koja stavka došla više se ne zna, a i ne treba: sve su na istoj dubini.") : " Nema ničega, pa petlja staje."}` });
        if (lists.length > 1) told = true;
        done.push(...level);
        level = next; depth++;
      }
      f.push({ look: paint([numbers(root), "found"], [all(root).filter(isList), "seen"]), done: true, answer: sum, head: "nema više nivoa", foot: show(sum), hl: ["pub fn depth_sum"], say: `Niz je prazan, dakle dublje nema ničega. ${verdict(sum)}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("obilazak-po-nivoima", "obilazak po nivoima")}. Pošto se dubina menja samo između krugova, dovoljan je jedan broj koji se posle svakog kruga uveća.</p>`],
      ["Zašto je tačno", `
        <p>Na početku kruga ${code("level")} sadrži tačno stavke sa dubine ${code("depth")}. Za prvi krug je to spoljni spisak. Stavke jednog spiska su za jedan dublje od njega samog, pa posle otvaranja svih spiskova niz ${code("next")} sadrži tačno stavke sa sledeće dubine.</p>`],
      ["Kada petlja staje", `
        <p>Kad je nov niz prazan. To se desi i kad na poslednjoj dubini postoje samo prazni spiskovi: otvore se, i iz njih ne izađe ništa.</p>`],
      ["Premeštanje, a ne kopiranje", `
        <p>Ulaz je predat funkciji, dakle njen je. Zato ${code("for item in level")} uzima stavke iz niza, a ${code("extend(inner)")} ih premesti u drugi. Kopira se samo zaglavlje svake stavke, a ne i sve što je u njoj. Kad bi se nivo samo pozajmljivao, niz bi čuvao reference i radilo bi isto, uz jedan korak više do svake stavke.</p>`],
      ["Složenost", `
        <p>n je ukupan broj brojeva i spiskova. <b>Vreme, O(n)</b>: svaka stavka je jednom u nizu. <b>Memorija, O(n)</b>: najširi nivo može da ima skoro sve stavke.</p>
        <p>Jedino ovo rešenje usput i rastavlja strukturu, pa se ni oslobađanje dubokog spiska ne oslanja na rekurziju. Test ga pušta na dubini 100.000.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("extend", "extend")} prima ceo ${code("Vec")} i premešta mu sve elemente.</li>
        <li>Obe grane ${code("match")}-a vraćaju ${code("()")}, jer su ${code("+=")} i ${code("extend")} radnje bez rezultata.</li></ul>`],
    ],
  };

  // ---------- 2. stek otvorenih ----------
  const openLists = {
    id: "stek", tab: "2. Otvoreni spiskovi", name: "Stek otvorenih spiskova", file: "open_lists", technique: ["Depth-first search"], title: "Koliko je otvoreno, tolika je dubina", height: H,
    time: "O(n)", space: "O(d)",
    lead: "Spisak se čita redom. Kad se naiđe na unutrašnji, spoljni ostaje na steku sa zapamćenim mestom, a prelazi se na unutrašnji. Narandžasti su otvoreni.",
    pro: "Bez rekurzije, a pamti samo put do tekućeg mesta", con: "Prekidanje i nastavljanje čitanja mora da se piše ručno",
    why: [["Prednost", "Dubinu ne treba pamtiti: to je dužina steka."], ["Mana", "Tri slučaja umesto dva, jer i kraj spiska mora da se obradi."]],
    frames({ root }) {
      const f = [], open = [{ n: root, at: 0 }], done = [];
      let sum = 0, told = {};
      const snap = (o, extra = []) => f.push({ look: paint([done, "seen"], [open.map((x) => x.n), "compare"], ...extra), row: open.length, head: `otvorenih spiskova: ${open.length}   |   zbir: ${show(sum)}`, ...o });
      snap({ hl: ["let mut open = vec![nested_list.iter()];"], say: "Otvoren je samo spoljni spisak, i čitanje je na njegovom početku. Jedan otvoren znači: sledeća stavka je na dubini 1." });
      while (open.length) {
        const top = open.at(-1), item = top.n.kids[top.at++];
        if (!item) {
          open.pop(); done.push(top.n);
          if (open.length) snap({ hl: ["None => drop(open.pop()),"], foot: `zatvoren: ${show(format(top.n))}`, say: `${top.n.kids.length ? "Spisak je pročitan do kraja, pa se skida" : "Spisak je prazan, pa se odmah i skida"} sa steka.${told.close ? "" : ` Dubina se time sama smanji na ${open.length}, a spoljni nastavlja tamo gde je stao.`}` }), told.close = true;
        } else if (isList(item)) {
          open.push({ n: item, at: 0 });
          snap({ hl: ["open.push(inner.iter())"], foot: `otvoren: ${show(format(item))}`, say: `Sledeća stavka je spisak. ${told.open ? `Otvara se, i dubina je ${open.length}.` : `Onaj oko njega čeka na steku, i pamti dokle je pročitan. Otvorenih je sada ${open.length}, pa je i dubina ${open.length}.`}` });
          told.open = true;
        } else {
          sum += item.val * open.length;
          done.push(item);
          snap({ hl: ["sum += number * open.len() as i32"], foot: `${show(item.val)} · ${open.length} = ${show(item.val * open.length)}`, say: `Broj ${show(item.val)}, a ${plural(open.length, "otvoren je", "otvorena su", "otvoreno je")} ${open.length} ${plural(open.length, "spisak", "spiska", "spiskova")}: ${show(item.val)} · ${open.length} = ${show(item.val * open.length)}. Zbir je ${show(sum)}.` }, [[[item], "active"]]);
        }
      }
      f.push({ look: paint([numbers(root), "found"], [all(root).filter(isList), "seen"]), done: true, answer: sum, head: "otvorenih spiskova: 0", foot: show(sum), hl: ["while let Some(items) = open.last_mut() {"], say: `I spoljni spisak je pročitan do kraja, pa je stek prazan. ${verdict(sum)}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Čita se kao tekst, sleva nadesno. Otvorena zagrada poveća dubinu, zatvorena je smanji. ${concept("stek", "Stek")} čuva sve spiskove u kojima se trenutno nalazimo, od spoljnog do najdubljeg, pa je dubina njegova dužina.</p>`],
      ["Šta je na steku", `
        <p>Ne sami spiskovi, nego <b>iteratori</b> nad njima. Iterator pamti i dokle se stiglo. Zato se posle unutrašnjeg spiska spoljni nastavi od sledeće stavke, a ne od početka.</p>`],
      ["Zašto je tačno", `
        <p>Na steku su u svakom trenutku tačno spiskovi koji sadrže sledeću stavku. Otvaranje doda jedan, zatvaranje skine jedan, a broj ne menja ništa. Zato je u trenutku čitanja broja dužina steka jednaka njegovoj dubini.</p>`],
      ["Kada je potrebno", `
        <p>Rekurzija troši deo ${code("stack")}-a programa po nivou, a ovde je stek običan niz na ${code("heap")}-u. Za dubinu 50 to nije važno. Kad dubinu određuje tuđ ulaz, jeste.</p>
        <p>Pri tome i oslobađanje duboko ugnježdenog spiska ide rekurzivno, i to se dešava samo od sebe na kraju funkcije. Zato test sa dubinom 100.000 ovo rešenje pušta na niti sa većim ${code("stack")}-om. Ko mora da izdrži takav ulaz, rastavlja ga kao prvo rešenje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaka stavka se jednom pročita, a svaki spisak jednom otvori i jednom zatvori. <b>Memorija, O(d)</b>, gde je d najveća dubina, bez obzira na to koliko stavki ima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("last-mut", "last_mut")} daje iterator sa vrha tako da ${code("next()")} može da ga pomeri na mestu.</li>
        <li>Posle ${code("items.next()")} se ${code("open")} sme menjati, iako je ${code("items")} pozajmljen iz njega. Stavka koju je iterator vratio pripada spisku, a ne steku, i ${code("items")} se više ne koristi.</li>
        <li>${code("drop(open.pop())")} odbacuje skinuti iterator, da bi i ta grana vratila ${code("()")} kao ostale.</li></ul>`],
    ],
  };

  // ---------- 3. rekurzija ----------
  const recursion = {
    id: "rekurzija", tab: "3. Rekurzija", name: "Rekurzija sa dubinom", file: "recursion", best: true, technique: ["Depth-first search", "Recursion"], title: "Dubina se nosi naniže", height: H,
    time: "O(n)", space: "O(d)",
    lead: "Funkcija sabere jedan spisak, a dubinu dobije kao parametar. Za unutrašnji spisak pozove samu sebe sa dubinom većom za jedan. Kad se spisak završi, na slici ga zameni njegov zbir.",
    pro: "Kod prati oblik podataka: broj, ili spisak; u merenju najbrže, a na dugim lancima izjednačeno sa stekom", con: "Otvara po jedan poziv za svaki nivo dubine",
    why: [["Zašto je izabrano", "Najmanje memorije uz stek otvorenih, a kraće od njega i brže svuda osim na dugim lancima, gde su izjednačeni."], ["Zamka", "Dubina se prosleđuje kao depth + 1, a ne menja se u tekućem pozivu."]],
    frames({ root }) {
      const f = [], open = [], done = [], value = {};
      let told = {};
      const snap = (o, extra = []) => f.push({ look: paint([done, "seen"], [open.map((x) => x.n), "compare"], ...extra), row: open.length, value: { ...value }, head: `otvorenih poziva: ${open.length}`, ...o });
      const go = (n) => {
        const me = { n, sum: 0 }, depth = n.depth + 1;
        open.push(me);
        snap({ hl: n === root ? ["list_sum(&nested_list, 1)"] : ["list_sum(inner, depth + 1)"], foot: `depth = ${depth}, sum = 0`, say: n === root ? "Prvi poziv dobija ceo spoljni spisak i dubinu 1." : told.call ? `Unutrašnji spisak: nov poziv, sa dubinom ${depth}.` : `Stavka je spisak, pa se za njega postavlja isto pitanje, sa dubinom ${depth}. Tekući poziv čeka odgovor, i njegova dubina ostaje ${depth - 1}.` });
        if (n !== root) told.call = true;
        for (const k of n.kids) {
          if (isList(k)) { const back = go(k); me.sum += back; snap({ hl: ["sum += match item {"], foot: `depth = ${depth}, sum = ${show(me.sum)}`, say: `Unutrašnji spisak je vratio ${show(back)}.${told.back ? "" : " Taj broj je već pomnožen dubinama, pa se samo dodaje."} Na dubini ${depth} je zbir sada ${show(me.sum)}.` }, [[[k], "found"]]); told.back = true; } else {
            me.sum += k.val * depth; done.push(k);
            snap({ hl: ["NestedInteger::Int(number) => number * depth,"], foot: `depth = ${depth}, sum = ${show(me.sum)}`, say: `Broj ${show(k.val)} donosi ${show(k.val)} · ${depth} = ${show(k.val * depth)}. Zbir ovog poziva je ${show(me.sum)}.` }, [[[k], "active"]]);
          }
        }
        open.pop(); done.push(n); value[n.id] = me.sum;
        return me.sum;
      };
      const sum = go(root);
      f.push({ look: paint([numbers(root), "seen"], [all(root).filter(isList), "found"]), value: { ...value }, done: true, answer: sum, head: "otvorenih poziva: 0", foot: show(sum), hl: ["pub fn depth_sum"], say: `U svakoj kutiji je ono što je njen poziv vratio, a u gornjoj je zbir svega. ${verdict(sum)}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Spisak se sastoji od brojeva i manjih spiskova, pa je i zbir spiska sastavljen od brojeva i zbirova manjih spiskova. To je ${concept("rekurzija", "rekurzija")} koju nameće sam tip podataka: koliko mogućnosti ima ${code("enum")}, toliko grana ima ${code("match")}.</p>`],
      ["Ko zna dubinu", `
        <p>Unutrašnji spisak sam ne zna koliko je duboko, to zna onaj ko ga je otvorio. Zato podatak ide <b>naniže</b>, kao parametar. Zbir ide naviše, kao povratna vrednost. O ta dva smera je stranica ${concept("od-dece-ka-roditelju", "Od dece ka roditelju")}.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: poziv vrati zbir proizvoda za sve brojeve u svom spisku, ma koliko duboko bili, ako mu je tačna početna dubina. Za brojeve u samom spisku se vidi iz koda. Za unutrašnje važi jer su njihove stavke za jedan dublje, a baš to dobiju.</p>`],
      ["Zamka: zajednički brojač dubine", `
        <p>Umesto parametra bi mogla da postoji jedna promenljiva koja se pre poziva uveća. Tada mora i da se smanji posle njega. Ko to zaboravi, dobije tačan rezultat dokle god iza unutrašnjeg spiska ne dođe još neka stavka, na primer za ${code("[1,[4,[6]]]")}, a pogrešan za ${code("[[1,1],2,[1,1]]")}. Parametar tu grešku ne dozvoljava: svaki poziv ima svoju dubinu.</p>`],
      ["Složenost", `
        <p>n je ukupan broj brojeva i spiskova, a d najveća dubina. <b>Vreme, O(n)</b>: svaka stavka jednom. <b>Memorija, O(d)</b>: po jedan otvoren poziv za svaki nivo, dakle najviše 50.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija prima ${code("&[NestedInteger]")}, ${concept("isecak", "isečak")}, a ne ${code("Vec")}. Tako isti kod radi i za spoljni spisak i za ${code("inner")}, i ništa se ne premešta.</li>
        <li>${code("item")} je referenca, a obrazac je napisan bez nje. Prevodilac to razume, pa je ${code("number")} tipa ${code("&i32")}, i množenje sa ${code("i32")} radi pravo.</li>
        <li>${code("sum += match item { … }")} radi jer je ${concept("match", "match")} izraz: obe grane daju ${code("i32")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 339, title: "Nested List Weight Sum", difficulty: "Srednje", url: "https://leetcode.com/problems/nested-list-weight-sum/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: zbir otežan dubinom se u programima retko traži, a obilazak ugnježdenih podataka sa dubinom, i bez rekurzije, već daje walk sa kartice stablo",
      summary: "Zbir svih brojeva iz ugnježdenog spiska, svaki pomnožen dubinom na kojoj je.",
      topics: ["Depth-first search", "Recursion"],
      techniques: ["Depth-first search", "Level-order traversal", "Recursion"],
      structures: ["Stack", "Vec"],
      rust: ["enum", "extend", "last_mut", "match", "push and pop", "Slice", "while let"],
    },
    input: {
      fields: [{ id: "s", label: "spisak", size: 40 }],
      presets: [
        { label: "Dubina raste i opada", values: { s: "[[1,4],2,[[6],-3],[]]" } },
        { label: "LeetCode 1", values: { s: "[[1,1],2,[1,1]]" } },
        { label: "LeetCode 2", values: { s: "[1,[4,[6]]]" } },
        { label: "LeetCode 3", values: { s: "[0]" } },
        { label: "Zbir se poništi", values: { s: "[-2,[1]]" } },
        { label: "Samo prazni spiskovi", values: { s: "[[],[[]]]" } },
        { label: "Dubina 5", values: { s: "[[[[[7]]],2],3]" } },
      ],
      parse(q) {
        const root = parse(q.s);
        if (!root.kids.length) throw new Error("spisak: spoljni spisak ima bar jednu stavku.");
        if (items(root).length > MAX_ITEMS) throw new Error(`spisak: za prikaz treba najviše ${MAX_ITEMS} stavki, brojeva i spiskova zajedno.`);
        if (deepest(root) > MAX_DEPTH) throw new Error(`spisak: za prikaz treba najviše ${MAX_DEPTH} nivoa.`);
        if (columns(root) > MAX_COLUMNS) throw new Error(`spisak: za prikaz staje najviše ${MAX_COLUMNS} brojeva i praznih spiskova.`);
        if (numbers(root).some((n) => Math.abs(n.val) > 100)) throw new Error("spisak: brojevi su od −100 do 100.");
        return { root };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n);
        for (;;) {
          let room = 1 + r(MAX_ITEMS);
          const list = (depth) => { const out = []; for (let k = (depth === 1) + r(5); k > 0 && room > 0; k--) { room--; out.push(depth < MAX_DEPTH && r(2) ? list(depth + 1) : r(201) - 100); } return out; };
          const root = parse(JSON.stringify(list(1)));
          if (root.kids.length && columns(root) <= MAX_COLUMNS) return { root };
        }
      },
      /** Nezavisno od scena: iz zapisa se broji koliko je zagrada otvoreno ispred svakog broja. */
      valid({ root }, answer) {
        let depth = 0, sum = 0;
        for (const [t] of format(root).matchAll(/\[|\]|-?\d+/g)) if (t === "[") depth++; else if (t === "]") depth--; else sum += depth * Number(t);
        return answer === sum;
      },
    },
    scenes: [task, levels, openLists, recursion],
    compare: {
      nLabel: "ukupno brojeva", race: [10, 100, 1000, 10000],
      layouts: [["random", "izmešano"], ["flat", "spiskovi od po 50"], ["deep", "lanci dubine 50"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugačiji spisak. Rešenje dobija spisak kao svoj, pa je i njegovo oslobađanje deo vremena, kod svih jednako potrebno. Kod lanaca je na svakom nivou jedan broj i jedan spisak.",
      verdictTitle: "Izabrano: rekurzija sa dubinom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 100) / 100 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { levels: "nivoi", open_lists: "stek otvorenih" }, kinds = { random: "izmešano", flat: "spiskovi od po 50", deep: "lanci" };
        const N = 1000, r = at("random", N), l = at("flat", N), d = at("deep", N);
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((o) => Object.keys(names).filter((s) => o[s] < o.recursion * 0.97).map((s) => `${names[s]}, ${kinds[k]}, n = ${num(o.n)}: ${t(o[s])} prema ${t(o.recursion)}`)));
        return `<p>Sva tri rešenja su O(n) po vremenu. Rekurzija pamti samo put do tekućeg mesta, a za ${num(N)} izmešanih brojeva joj treba ${t(r.recursion)}, zajedno sa oslobađanjem spiska.</p>
        <ul><li><b>Zašto ne nivoi:</b> ista složenost po vremenu, a O(n) memorije. Odnos je ${x(r.levels, r.recursion)} na izmešanim, ${x(l.levels, l.recursion)} na spiskovima od po 50 i ${x(d.levels, d.recursion)} na lancima.</li>
        <li><b>Zašto ne stek otvorenih:</b> isti obilazak i ista memorija, a odnosi su ${x(r.open_lists, r.recursion)}, ${x(l.open_lists, l.recursion)} i ${x(d.open_lists, d.recursion)}. Uzima se kad dubina nije ograničena.</li>
        <li><b>Koliko od toga nije računanje:</b> samo oslobađanje spiska, bez ijednog sabiranja, traje ${t(r.release)} na izmešanim, ${t(l.release)} na spiskovima od po 50 i ${t(d.release)} na lancima. Rekurzija sa tim zajedno traje ${t(r.recursion)}, ${t(l.recursion)} i ${t(d.recursion)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih"}.</li></ul>`;
      },
      article: [
        ["Odakle svako zna dubinu", `
          <table><thead><tr><th>rešenje</th><th>dubina je</th><th>pamti</th><th>redosled čitanja</th></tr></thead><tbody>
          <tr><td>nivo po nivo</td><td>broj krugova petlje</td><td>ceo nivo</td><td>po dubini</td></tr>
          <tr><td>stek otvorenih</td><td>dužina steka</td><td>jedan iterator po nivou</td><td>kao u zapisu</td></tr>
          <tr><td>rekurzija</td><td>parametar poziva</td><td>jedan poziv po nivou</td><td>kao u zapisu</td></tr></tbody></table>`],
        ["Gde se ovakvi podaci sreću", `
          <p>Isti oblik imaju JSON, folderi sa fajlovima i komentari sa odgovorima: vrednost, ili skup istih takvih vrednosti. U Rustu se takav tip skoro uvek piše kao ${concept("enum", "enum")}, a obilazak kao ${code("match")} u rekurziji. Dubina tada najčešće služi za uvlačenje pri ispisu ili kao granica preko koje se ulaz odbija.</p>`],
        ["Kada bez rekurzije", `
          <p>Zadatak garantuje dubinu do 50, i rekurzija je bezbedna. Kad spisak nastaje iz tuđeg teksta, dubinu određuje pošiljalac: ${code("[[[[…]]]]")} sa sto hiljada zagrada je kratak tekst. Najjednostavnije je ograničiti dubinu pri čitanju. Ako to ne sme, stek otvorenih za čitanje, a za oslobađanje rastavljanje u petlji, kao kod nivoa.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zbir po nivoima, sabran više puta.</b> Kad se posle svakog nivoa ukupan zbir doda na odgovor, najplići brojevi se saberu najviše puta. To rešava obrnut zadatak, 364, a ovde bi trebalo ići od najdubljeg nivoa.</li>
          <li><b>Dete vraća par (običan zbir, otežan zbir).</b> Za svaki nivo naviše se otežanom doda običan. Dubina se tada nigde ne nosi, ali se kroz svaki poziv vraćaju dva broja umesto jednog.</li>
          <li><b>Čitanje iz teksta.</b> Dubina je broj otvorenih zagrada. Zadatak ne daje tekst, nego gotovu strukturu; tako radi nezavisna provera na ovoj stranici.</li></ul>`],
      ],
    },
  });
})();
