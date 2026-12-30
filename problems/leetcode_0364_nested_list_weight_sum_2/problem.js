// Nested List Weight Sum II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
  /** Najveća dubina nekog broja; prazni spiskovi je ne menjaju. */
  const numbersDeep = (root) => Math.max(0, ...numbers(root).map((n) => n.depth));
  const total = (root) => numbers(root).reduce((s, x) => s + x.val * (numbersDeep(root) - x.depth + 1), 0);
  const textOf = (n) => (isList(n) ? show(format(n)) : show(n.val));

  // ---------- crtanje ----------
  const TOP = 62, ROW = 62, BW = 48, BH = 32;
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
  /** f.look boji stavke po id, f.under je natpis ispod broja, f.row ističe dubinu, f.weights ispisuje koliko dubina vredi. */
  function draw(f, { root }) {
    const at = place(root), y = (n) => TOP + n.depth * ROW, out = [head(f.head)], top = numbersDeep(root);
    for (let d = 1; d <= deepest(root); d++) {
      out.push(mark.text("d" + d, 14, TOP + d * ROW - 2, `dubina ${d}`, { cls: d === f.row ? "strong" : "label", size: 14 }));
      if (f.weights) out.push(mark.text("w" + d, 14, TOP + d * ROW + 17, d > top ? "nema brojeva" : `težina ${top - d + 1}`, { cls: d === f.row ? "strong" : "label", size: 13 }));
    }
    for (const n of all(root)) for (const k of n.kids ?? []) out.push(mark.link("e" + k.id, at.get(n.id), y(n) + BH / 2, at.get(k.id), y(k) - BH / 2));
    for (const n of all(root)) {
      const t = isList(n) ? "[ ]" : show(n.val);
      out.push(mark.cell("n" + n.id, at.get(n.id) - BW / 2, y(n) - BH / 2, BW, BH, t, { round: !isList(n), size: t.length > 4 ? 12 : 16, state: f.look?.[n.id] ?? "idle", sub: f.under?.[n.id] }));
    }
    return [...out, ...foot(TOP + MAX_DEPTH * ROW + 50, f.foot, f.done)];
  }
  const H = TOP + MAX_DEPTH * ROW + 66;
  const paint = (...groups) => Object.fromEntries(groups.flatMap(([list, state]) => list.map((n) => [n.id, state])));
  const signed = (list) => (list.length ? list.map((v, i) => (i ? (v < 0 ? ` − ${-v}` : ` + ${v}`) : show(v))).join("") : "0");
  const timesOf = (k) => `${k} ${plural(k, "put", "puta", "puta")}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Što pliće, to više vredi", height: H,
    lead: "Spisak sadrži brojeve i druge spiskove, a oni opet brojeve i spiskove. Najdublji brojevi vrede <b>jedan</b> put, a svaki nivo iznad njih po jedan više. Saberi sve brojeve pomnožene tom težinom.",
    frames({ root }) {
      const f = [], nums = numbers(root), top = numbersDeep(root), sum = total(root), under = {};
      f.push({ head: "[ ] je spisak, a krug je broj", foot: show(format(root)), say: "Ispod slike je zapis, a na slici isti spisak: svaka zagrada je jedna kutija, i ispod nje je ono što sadrži. Dubina broja je u koliko je spiskova, računajući i spoljni." });
      const low = nums.filter((n) => n.depth === top);
      if (nums.length) f.push({ look: paint([low, "active"]), row: top, head: `najdublji broj je na dubini ${top}`, foot: `težina = ${top} + 1 − dubina`, say: `Težina se ne broji od vrha, nego <b>od dna</b>. Zato prvo mora da se zna gde je dno: ${low.length > 1 ? "najdublji brojevi su" : "najdublji broj je"} ${low.map((n) => show(n.val)).join(", ")}, na dubini ${top}.` });
      const hollow = items(root).filter((n) => isList(n) && !numbers(n).length);
      if (hollow.length) f.push({ look: paint([hollow, "compare"], [low, "active"]), head: "spiskovi bez ijednog broja", foot: "ne pomeraju dno", say: `${hollow.length > 1 ? "Označeni spiskovi u sebi nemaju" : "Označeni spisak u sebi nema"} nijedan broj. Dno je najveća dubina nekog <b>broja</b>, pa ${hollow.length > 1 ? "oni" : "on"} težine ne ${hollow.length > 1 ? "menjaju" : "menja"}${Math.max(...hollow.map((n) => n.depth)) > top ? ", iako na slici ima spiskova i ispod najdubljeg broja" : ""}.` });
      for (let d = top; d >= 1; d--) {
        const here = nums.filter((n) => n.depth === d), k = top - d + 1;
        for (const n of here) under[n.id] = `${k}×`;
        f.push({ look: paint([here, "active"]), under: { ...under }, weights: true, row: d, head: `dubina ${d}: težina ${k}`, foot: here.length ? `${k} · (${signed(here.map((n) => n.val))}) = ${show(k * here.reduce((s, n) => s + n.val, 0))}` : "nema brojeva", say: here.length ? `${d === top ? "Na dnu je težina 1" : `Jedan nivo više, težina ${k}`}. ${plural(here.length, "Broj", "Brojevi", "Brojevi")} ${here.map((n) => show(n.val)).join(", ")} ${here.length > 1 ? "donose zajedno" : "donosi"} ${show(k * here.reduce((s, n) => s + n.val, 0))}.` : `Na dubini ${d} su samo spiskovi. Ona se ipak računa: sve iznad nje vredi za jedan više.` });
      }
      f.push({ look: paint([nums, "found"]), under, weights: true, done: true, answer: sum, head: "zbir svih doprinosa", foot: show(sum), say: nums.length ? verdict(sum) : `Nema nijednog broja, pa nema ni šta da se sabere. ${verdict(sum)}` });
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Data je lista stavki, a svaka je ili ceo broj ili lista istih takvih stavki. Brojevi na najvećoj dubini imaju težinu 1, oni za jedan pliće 2, i tako do spoljnog spiska. Vrati zbir proizvoda broja i njegove težine.</p>
        <pre>[[1,1],2,[1,1]]   ->  8      četiri jedinice po 1, dvojka po 2
[1,[4,[6]]]       ->  17     1·3 + 4·2 + 6·1</pre>
        <p>U zadatku <a href="../leetcode_0339_nested_list_weight_sum/index.html">339</a> je obrnuto: tamo težina raste sa dubinom.</p>`],
      ["Šta je ovde teže", `
        <p>U zadatku 339 je težina broja poznata čim se do njega stigne. Ovde zavisi od najdubljeg broja u celom spisku, a on može da bude u poslednjoj stavci. Tri rešenja se razlikuju po tome šta rade dok to ne znaju: prođu dvaput, sabiraju po nivoima, ili odlože množenje.</p>`],
      ["Prazni spiskovi na dnu", `
        <p>Šta je najveća dubina za ${code("[3,[[]]]")}? Najdublji spisak je na dubini 2, a jedini broj na dubini 1. Ovde je uzeto da se gledaju <b>samo brojevi</b>: dubina i težina su osobine broja, pa prazan spisak dno ne pomera. Odgovor je 3, a ne 6 ili 9.</p>
        <p>Koliko se sećam, tekst na LeetCode-u kaže isto (najveća dubina bilo kog broja), a uz ograničenja stoji i da praznih spiskova nema. To nije provereno na sajtu. Ako ih zaista nema, oba tumačenja daju isti rezultat.</p>
        <p>Prazan nivo <b>između</b> brojeva se računa. U ${code("[3,[[4]]]")} na dubini 2 nema nijednog broja, ali je četvorka na dubini 3, pa trojka vredi tri puta: 9 + 4 = 13.</p>`],
      ["Zamke", `
        <ul><li><b>Prazni spiskovi</b>, u oba slučaja iznad.</li>
        <li><b>Jedini broj duboko u spiskovima.</b> ${code("[[[7]]]")} daje 7: on je najdublji, pa mu je težina 1.</li>
        <li><b>Negativni brojevi.</b> Zbir nivoa može da bude nula i kad na njemu ima brojeva, pa se po zbiru ne sme zaključiti da je nivo prazan.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Spoljni spisak ima od 1 do 50 stavki.</li>
        <li>Brojevi su od −100 do 100.</li>
        <li>Najveća dubina je najviše 50.</li></ul>`],
    ],
  };

  // ---------- 1. dva prolaza ----------
  const twoPasses = {
    id: "dva_prolaza", tab: "1. Dva prolaza", name: "Prvo dubina, pa zbir", file: "two_passes", technique: ["Depth-first search", "Recursion", "Repeated passes"], title: "Prvo nađi dno, pa sabiraj", height: H,
    time: "O(n)", space: "O(d)",
    lead: "Prvi prolaz samo traži najdublji broj. Drugi je isti kao u zadatku 339, s tim što se sa svakim nivoom težina smanjuje umesto da raste.",
    pro: "Dve jednostavne funkcije, i svaka radi jednu stvar", con: "Kroz celu strukturu se prolazi dvaput",
    why: [["Prednost", "Težina je poznata pre prvog množenja, pa nema nikakvog računa na kraju."], ["Mana", "Drugi prolaz ide kroz iste spiskove, i ponovo otvara sve pozive."]],
    frames({ root }) {
      const f = [], open = [root], seen = [], under = {}, told = {};
      let top = 0, sum = 0;
      const snap = (o, extra = []) => f.push({ look: paint([seen, "seen"], [open, "compare"], ...extra), under: { ...under }, row: open.length, ...o });
      snap({ head: "1. prolaz   |   najveća dubina: 0", foot: "deepest(spoljni spisak, 1)", hl: ["let top = deepest(&nested_list, 1);"], say: "Prvi prolaz brojeve ne sabira. Od svakog uzima samo dubinu. Dok nijedan nije nađen, najveća je 0." });
      const deep = (n) => {
        for (const k of n.kids) {
          if (isList(k)) {
            open.push(k);
            snap({ head: `1. prolaz   |   najveća dubina: ${top}`, foot: `otvoren: ${show(format(k))}`, hl: ["NestedInteger::List(inner) => deepest(inner, depth + 1),"], say: k.kids.length ? `Spisak: nov poziv, za stavke na dubini ${k.depth + 1}.${told.list ? "" : " Sam ulazak u spisak najveću dubinu ne menja; to može samo broj."}` : `Prazan spisak: petlja u njemu nema šta da obiđe, i poziv vraća 0. Najveća dubina ostaje ${top}.` });
            told.list = true;
            deep(k);
            open.pop(); seen.push(k);
          } else {
            const more = k.depth > top;
            top = Math.max(top, k.depth);
            snap({ head: `1. prolaz   |   najveća dubina: ${top}`, foot: `broj ${show(k.val)} je na dubini ${k.depth}`, hl: ["NestedInteger::Int(_) => depth,"], say: `Broj ${show(k.val)} je na dubini ${k.depth}${more ? ", dublje od svih do sada" : ", što nije dublje od nađenog"}.${told.num ? "" : ` Donja crta u ${code("Int(_)")} znači da vrednost nije bitna.`}` }, [[[k], "active"]]);
            told.num = true;
            seen.push(k);
          }
        }
      };
      deep(root);
      seen.length = 0;
      snap({ weights: true, row: 1, head: "2. prolaz   |   zbir: 0", foot: `težina spoljnog spiska: ${top}`, hl: ["list_sum(&nested_list, top)"], say: top ? `Dno je na dubini ${top}. Sada se zna koliko koja dubina vredi, i kreće se opet od početka, sa težinom ${top}.` : "Nijedan broj nije nađen, pa ni drugi prolaz neće imati šta da sabere." });
      const add = (n) => {
        for (const k of n.kids) {
          if (isList(k)) { open.push(k); add(k); open.pop(); seen.push(k); } else {
            const w = top - k.depth + 1;
            sum += w * k.val; under[k.id] = `${w}×`;
            snap({ weights: true, head: `2. prolaz   |   zbir: ${show(sum)}`, foot: `${show(k.val)} · ${w} = ${show(k.val * w)}`, hl: ["NestedInteger::Int(number) => number * weight,"], say: `Broj ${show(k.val)} na dubini ${k.depth} ima težinu ${w} i donosi ${show(k.val * w)}. Zbir je ${show(sum)}.${told.down ? "" : ` Pri ulasku u spisak se prosleđuje ${code("weight - 1")}.`}` }, [[[k], "active"]]);
            told.down = true;
            seen.push(k);
          }
        }
      };
      add(root);
      f.push({ look: paint([numbers(root), "found"], [all(root).filter(isList), "seen"]), under, weights: true, done: true, answer: sum, head: "oba prolaza su gotova", foot: show(sum), hl: ["pub fn depth_sum_inverse"], say: verdict(sum) });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Jedino što nedostaje da bi zadatak bio isti kao 339 jeste dubina dna, D. Kad se ona zna, težina broja na dubini d je D + 1 − d. Zato se D prvo nađe, posebnim obilaskom.</p>`],
      ["Zašto je tačno", `
        <p>${code("deepest")} za broj vraća njegovu dubinu, a za spisak najveću od svojih stavki, pa za ceo spisak vraća D. Drugi prolaz kreće od težine D na dubini 1, i sa svakim nivoom oduzima jedan. Na dubini d je zato težina D − (d − 1), a to je baš D + 1 − d.</p>`],
      ["Prazan spisak", `
        <p>${code("most")} kreće od 0. Kad u spisku nema ničega, vraća se ta nula, i u ${code("max")} ne utiče ni na šta. Ako bi grana za spisak vraćala bar svoju dubinu, prazan spisak bi pomerio dno i svaki broj bi vredeo previše.</p>
        <p>Zato u drugom prolazu težina u spiskovima bez brojeva sme da padne i ispod jedan: tamo nema šta da se pomnoži.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Uvek kad težina nije pravilna kao ovde. Ako bi, na primer, svaki nivo vredeo duplo više od onog ispod, ili se težina čitala iz tabele, dva prolaza rade bez izmene. Trik iz trećeg rešenja tada mora da se smišlja iznova, ili ga nema.</p>`],
      ["Složenost", `
        <p>n je ukupan broj brojeva i spiskova, a d najveća dubina, računajući i spiskove. <b>Vreme, O(n)</b>: svaka stavka se pročita dvaput. <b>Memorija, O(d)</b>: po jedan otvoren poziv za svaki nivo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("most.max(match item { … })")} radi jer je ${concept("match", "match")} izraz, pa može da stoji i kao argument.</li>
        <li>Obe funkcije primaju ${concept("isecak", "isečak")}, ${code("&[NestedInteger]")}. Spisak se samo pozajmljuje, inače drugi prolaz ne bi imao šta da čita.</li></ul>`],
    ],
  };

  // ---------- 2. nivoi ----------
  const levels = {
    id: "nivoi", tab: "2. Nivo po nivo", name: "Zbir koji se dodaje iznova", file: "levels", technique: ["Level-order traversal", "Prefix sums"], title: "Težina nastaje sama, sabiranjem", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Posle svakog nivoa se u odgovor doda zbir <b>svih do sada viđenih</b> brojeva. Brojevi sa vrha su u tom zbiru svaki put, a najdublji samo jednom. Ispod broja piše koliko je puta dodat.",
    pro: "Nema dubine ni težine: ni jedno množenje brojem nivoa", con: "Najviše memorije, i poseban račun za nivoe bez brojeva",
    why: [["Prednost", "Dno ne mora da se zna: kad nivoa više nema, težine su već tačne."], ["Mana", "Sve stavke se premeštaju iz niza u niz, i nivoi bez brojeva traže poseban brojač."]],
    frames({ root }) {
      const f = [], done = [], under = {}, count = {}, met = [], told = {};
      let running = 0, answer = 0, waiting = 0, depth = 1, level = root.kids;
      const status = () => `running: ${show(running)}   |   answer: ${show(answer)}`;
      f.push({ look: paint([[root], "compare"], [level, "active"]), row: 1, head: status(), foot: `u nizu: ${level.map(textOf).join(" | ") || "ništa"}`, hl: ["let mut level = nested_list;"], say: level.length ? `Prvi nivo je sadržaj spoljnog spiska. ${code("running")} je običan zbir svih viđenih brojeva, a ${code("answer")} skuplja odgovor.` : "Spoljni spisak je prazan, pa petlja neće imati nijedan krug." });
      done.push(root);
      while (level.length) {
        const nums = level.filter((n) => !isList(n)), lists = level.filter(isList), next = lists.flatMap((n) => n.kids), here = nums.reduce((s, n) => s + n.val, 0);
        waiting++;
        const back = () => paint([done, "seen"], [lists, "compare"]);
        const give = (k) => { for (const n of met) under[n.id] = `${(count[n.id] = (count[n.id] ?? 0) + k)}×`; };
        if (nums.length) {
          if (waiting > 1 && met.length) {
            answer += running * (waiting - 1); give(waiting - 1);
            f.push({ look: { ...back(), ...paint([met, "found"]) }, under: { ...under }, row: depth, head: status(), foot: `${show(running)} · ${waiting - 1} = ${show(running * (waiting - 1))}`, hl: ["answer += running * (waiting - 1);"], say: `Na dubini ${depth} opet ima brojeva, dakle nivoi bez njih ipak nisu na dnu. Sada se nadoknađuje ono što je kod njih preskočeno: ${show(running)}, ${timesOf(waiting - 1)}.` });
          }
          running += here; met.push(...nums); answer += running; give(1); waiting = 0;
          f.push({ look: { ...back(), ...paint([met, "found"], [nums, "active"]) }, under: { ...under }, row: depth, head: status(), foot: `running: ${show(running - here)} ${here < 0 ? "−" : "+"} ${Math.abs(here)} = ${show(running)}, i to ide u answer`, hl: ["running += here;", "answer += running;"], say: `Dubina ${depth}: ${plural(nums.length, "broj", "brojevi", "brojevi")} ${nums.map((n) => show(n.val)).join(", ")}, zbir ${show(here)}. ${met.length > nums.length ? `${code("running")} je sada ${show(running)} i ceo ide u odgovor, pa se i raniji brojevi dodaju još jednom.` : `${code("running")} je ${show(running)}, i dodaje se u odgovor.`}` });
        } else f.push({ look: back(), under: { ...under }, row: depth, head: status(), foot: `nivoi bez brojeva: ${waiting}`, hl: ["waiting += 1;"], say: `Na dubini ${depth} su samo spiskovi.${told.empty ? "" : ` Možda je ispod njih još neki broj, a možda nije. Zato se u odgovor za sada ne dodaje ništa, nego se nivo samo upiše u ${code("waiting")}.`}` }), told.empty = true;
        if (lists.length) f.push({ look: { ...paint([done, "seen"], [nums, "seen"], [lists, "compare"], [next, "active"]) }, under: { ...under }, row: depth + 1, head: status(), foot: `sledeći niz: ${next.map(textOf).join(" | ") || "prazan"}`, hl: ["NestedInteger::List(inner) => next.extend(inner),"], say: `${lists.length === 1 ? "Spisak se otvara, i njegov sadržaj ide" : `Otvaraju se svi spiskovi sa ove dubine, njih ${lists.length}, i sadržaj ide`} u nov niz.${next.length ? "" : " Nema ničega, pa petlja staje."}` });
        done.push(...level); level = next; depth++;
      }
      f.push({ look: paint([numbers(root), "found"], [all(root).filter(isList), "seen"]), under, done: true, answer, head: "nema više nivoa", foot: show(answer), hl: ["while !level.is_empty() {"], say: `${met.length ? "Brojevi ispod krugova su težine iz zadatka, a nigde nisu izračunate: nastale su od ponovljenog dodavanja." : "Nijedan broj nije nađen."}${waiting && met.length ? ` Poslednji ${plural(waiting, "nivo je bio bez brojeva, i ostao je neuračunat", "nivoi su bili bez brojeva, i ostali su neuračunati", "nivoi su bili bez brojeva, i ostali su neuračunati")}.` : ""} ${verdict(answer)}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Broj sa težinom 3 je isto što i broj dodat tri puta. Ako se posle svakog nivoa u odgovor doda zbir svega do tog nivoa, broj sa dubine d se doda na nivou d, na d + 1, i tako do dna D. To je D − d + 1 dodavanja, tačno koliko mu je težina.</p>
        <p>Zbirovi „sve do ovog nivoa“ su ${concept("prefiksni-zbirovi", "prefiksni zbirovi")} po nivoima, a odgovor je zbir tih zbirova.</p>`],
      ["Primer sa brojevima", `
        <p>Za ${code("[1,[4,[6]]]")} su zbirovi po nivoima 1, 4 i 6:</p>
        <pre>nivo   zbir nivoa   running   answer
1          1            1         1
2          4            5         6
3          6           11        17</pre>`],
      ["Nivoi bez brojeva", `
        <p>Najkraći oblik ovog rešenja dodaje ${code("running")} posle svakog nivoa, bez pitanja. On greši kad je na dnu prazan spisak: za ${code("[3,[[]]]")} otvori i nivo sa dubine 2, na kom je samo prazan spisak, i vrati 6 umesto 3.</p>
        <p>Preskočiti takav nivo takođe nije dobro. U ${code("[3,[[4]]]")} je nivo 2 bez brojeva, a mora da se računa, jer je broj ispod njega. U trenutku kad se nivo čita, ne zna se koji je slučaj. Zato ${code("waiting")} pamti koliko nivoa čeka, a uračunaju se tek kad se dublje nađe broj. Ako se ne nađe, ostanu neuračunati.</p>
        <p>Ako praznih spiskova zaista nema, brojač nije potreban: ispod svakog spiska tada ima bar jedan broj, pa poslednji nivo uvek ima brojeve.</p>`],
      ["Zašto brojeve prati posebna oznaka", `
        <p>${code("has_number")} ne može da se zameni proverom ${code("here != 0")}. Na nivou mogu da budu 5 i −5, sa zbirom nula, a nivo ipak ima brojeve i pomera dno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaka stavka je jednom u nizu. <b>Memorija, O(n)</b>: najširi nivo može da ima skoro sve stavke.</p>
        <p>Usput se struktura i rastavlja, pa ni oslobađanje dubokog spiska ne ide rekurzivno. Test ga pušta na dubini 100.000.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("for item in level")} uzima stavke iz niza koji pripada funkciji, a ${concept("extend", "extend")} ih premešta u sledeći. Ništa se ne kopira duboko.</li>
        <li>${code("level = next;")} na kraju kruga zameni ceo niz, a stari je do tada već potrošen.</li></ul>`],
    ],
  };

  // ---------- 3. jedan prolaz ----------
  const onePass = {
    id: "jedan_prolaz", tab: "3. Jedan prolaz", name: "Zbir, otežan zbir i dubina", file: "one_pass", best: true, technique: ["Depth-first search", "Recursion"], title: "Množenje dnom se odloži do kraja", height: H,
    time: "O(n)", space: "O(d)",
    lead: "U jednom obilasku se skupe tri broja: običan zbir, zbir otežan dubinom i najveća dubina. Odgovor se iz njih izračuna jednim oduzimanjem.",
    pro: "Svaka stavka se čita jednom, i pamti se samo put do nje", con: "Radi zato što težina pravilno opada; formula mora da se izvede",
    why: [["Zašto je izabrano", "Isto malo memorije kao dva prolaza, a kroz strukturu se ide jednom."], ["Zamka", "U formuli je najveća dubina broja, a ne spiska."]],
    frames({ root }) {
      const f = [], open = [root], seen = [], told = {};
      let plain = 0, weighted = 0, top = 0;
      const snap = (o, extra = []) => f.push({ look: paint([seen, "seen"], [open, "compare"], ...extra), row: open.length, head: `plain: ${show(plain)}   |   weighted: ${show(weighted)}   |   deepest: ${top}`, ...o });
      snap({ hl: ["let mut totals = Totals::default();", "collect(&nested_list, 1, &mut totals);"], say: `Tri broja kreću od nule. ${code("plain")} je običan zbir, ${code("weighted")} zbir iz zadatka 339, gde se množi dubinom, a ${code("deepest")} najveća dubina nekog broja.` });
      const go = (n) => {
        for (const k of n.kids) {
          if (isList(k)) {
            open.push(k);
            snap({ foot: `otvoren: ${show(format(k))}`, hl: ["NestedInteger::List(inner) => collect(inner, depth + 1, totals),"], say: k.kids.length ? `Spisak: isti posao za njegove stavke, na dubini ${k.depth + 1}.${told.list ? "" : " Tri broja su zajednička za sve pozive, a dubina je svakom njegova."}` : "Prazan spisak: poziv se odmah završi, i nijedan od tri broja se ne menja." });
            told.list = true;
            go(k);
            open.pop(); seen.push(k);
          } else {
            const more = k.depth > top;
            plain += k.val; weighted += k.val * k.depth; top = Math.max(top, k.depth);
            snap({ foot: `plain ${k.val < 0 ? "−" : "+"} ${Math.abs(k.val)},  weighted ${k.val < 0 ? "−" : "+"} ${Math.abs(k.val)} · ${k.depth}${more ? `,  deepest = ${top}` : ""}`, hl: ["totals.plain += number;", "totals.weighted += number * depth;", "totals.deepest = totals.deepest.max(depth);"], say: `Broj ${show(k.val)} na dubini ${k.depth}: običan zbir je ${show(plain)}, otežan ${show(weighted)}${more ? `, a najveća dubina ${top}` : ""}.${told.num ? "" : " Prava težina se još ne zna, i nije ni potrebna."}` }, [[[k], "active"]]);
            told.num = true;
            seen.push(k);
          }
        }
      };
      go(root);
      const sum = (top + 1) * plain - weighted, under = Object.fromEntries(numbers(root).map((n) => [n.id, `${top + 1}−${n.depth}`]));
      f.push({ look: paint([numbers(root), "active"], [all(root).filter(isList), "seen"]), under, head: `plain: ${show(plain)}   |   weighted: ${show(weighted)}   |   deepest: ${top}`, foot: `(${top} + 1) · ${factor(plain)} − ${factor(weighted)} = ${show(sum)}`, hl: ["(totals.deepest + 1) * totals.plain - totals.weighted"], say: top ? `Sada se zna i dno. Svaki broj treba da vredi ${top + 1} manje svoja dubina, kako piše ispod njega. Zato se uzme ${top + 1} puta običan zbir, pa se oduzme zbir otežan dubinama.` : "Nijedan broj nije nađen, pa su sva tri i dalje nula." });
      f.push({ look: paint([numbers(root), "found"], [all(root).filter(isList), "seen"]), under: Object.fromEntries(numbers(root).map((n) => [n.id, `${top + 1 - n.depth}×`])), done: true, answer: sum, head: "obilazak je završen", foot: show(sum), hl: ["pub fn depth_sum_inverse"], say: verdict(sum) });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Težina broja na dubini d je D + 1 − d. Prvi deo, D + 1, isti je za sve brojeve, a drugi, d, poznat je čim se do broja stigne. Zbir zato može da se rastavi:</p>
        <pre>zbir od x · (D + 1 − d)  =  (D + 1) · (zbir od x)  −  zbir od x · d</pre>
        <p>Desno su samo stvari koje se skupljaju u jednom prolazu, a D se primeni na kraju, jednim množenjem.</p>`],
      ["Zašto je tačno", `
        <p>To je obično izvlačenje zajedničkog činioca ispred zbira. Važi i za negativne brojeve i kad je ukupan zbir nula. Za ${code("[1,[4,[6]]]")}: zbir je 11, otežan zbir 27, a D = 3, pa je 4 · 11 − 27 = 17.</p>`],
      ["Veza sa zadatkom 339", `
        <p>${code("weighted")} je odgovor na <a href="../leetcode_0339_nested_list_weight_sum/index.html">zadatak 339</a>. Za svaki broj se zbir obe težine, d i D + 1 − d, slaže na D + 1. Zato se i odgovori dva zadatka uvek slože na (D + 1) puta običan zbir.</p>`],
      ["Prazan spisak", `
        <p>${code("deepest")} se menja samo u grani za broj. Kad bi se menjao pri ulasku u spisak, ${code("[3,[[]]]")} bi dobio D = 3 i odgovor 9.</p>`],
      ["Kada ovo ne može", `
        <p>Rastavljanje radi zato što je težina <b>razlika</b> jednog zajedničkog i jednog sopstvenog dela. Isto bi radilo i za proizvod, na primer kad svaki nivo vredi duplo više od onog ispod: 2 na (D − d) je 2 na D podeljeno sa 2 na d, ali se tada sabiraju razlomci. Za težine iz proizvoljne tabele nema ničeg zajedničkog, i tada ostaju dva prolaza, ili zbir za svaku dubinu posebno.</p>`],
      ["Složenost", `
        <p>n je ukupan broj brojeva i spiskova, a d najveća dubina, računajući i spiskove. <b>Vreme, O(n)</b>: svaka stavka jednom. <b>Memorija, O(d)</b>: po jedan otvoren poziv za svaki nivo, i još tri broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Totals")} je mala struktura umesto tri parametra ${code("&mut i32")}. Sa ${concept("default", "Default")} sva tri polja kreću od nule.</li>
        <li>Poziv dobija ${code("&mut Totals")} i prosleđuje ga dalje. Rust ga pri tome samo ponovo pozajmi, pa posle unutrašnjeg poziva opet može da se koristi.</li>
        <li>Druga mogućnost je da svaki poziv vrati svoja tri broja, pa da ih roditelj spoji. Radi isto, uz više pisanja.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 364, title: "Nested List Weight Sum II", difficulty: "Srednje", url: "https://leetcode.com/problems/nested-list-weight-sum-ii/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: zbir otežan rastojanjem od najdubljeg broja se u programima ne traži, a obilazak ugnježdenih podataka sa dubinom već daje walk sa kartice stablo",
      summary: "Zbir svih brojeva iz ugnježdenog spiska, gde najdublji vrede jedan put, a svaki nivo iznad po jedan više.",
      topics: ["Depth-first search", "Recursion"],
      techniques: ["Depth-first search", "Level-order traversal", "Prefix sums", "Recursion", "Repeated passes"],
      structures: ["Vec"],
      rust: ["Default", "enum", "extend", "match", "Slice"],
    },
    input: {
      fields: [{ id: "s", label: "spisak", size: 40 }],
      presets: [
        { label: "Prazni spiskovi na dnu", values: { s: "[[1,4],2,[[6],-3],[[[[]]]]]" } },
        { label: "LeetCode 1", values: { s: "[[1,1],2,[1,1]]" } },
        { label: "LeetCode 2", values: { s: "[1,[4,[6]]]" } },
        { label: "Nivoi bez brojeva u sredini", values: { s: "[3,[[[4]]],5]" } },
        { label: "Zbir nivoa je nula", values: { s: "[2,[5,-5]]" } },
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
        let depth = 0;
        const found = [];
        for (const [t] of format(root).matchAll(/\[|\]|-?\d+/g)) if (t === "[") depth++; else if (t === "]") depth--; else found.push([Number(t), depth]);
        const top = Math.max(0, ...found.map(([, d]) => d));
        return answer === found.reduce((s, [v, d]) => s + v * (top - d + 1), 0);
      },
    },
    scenes: [task, twoPasses, levels, onePass],
    compare: {
      nLabel: "ukupno brojeva", race: [10, 100, 1000, 10000],
      layouts: [["random", "izmešano"], ["flat", "spiskovi od po 50"], ["deep", "lanci dubine 50"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugačiji spisak. Rešenje dobija spisak kao svoj, pa je i njegovo oslobađanje deo vremena, kod svih jednako potrebno. Kod lanaca je na svakom nivou jedan broj i jedan spisak.",
      verdictTitle: "Izabrano: jedan prolaz",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 100) / 100 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { two_passes: "dva prolaza", levels: "nivoi" }, kinds = { random: "izmešano", flat: "spiskovi od po 50", deep: "lanci" };
        const N = 1000, r = at("random", N), l = at("flat", N), d = at("deep", N);
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((o) => Object.keys(names).filter((s) => o[s] < o.one_pass * 0.97).map((s) => `${names[s]}, ${kinds[k]}, n = ${num(o.n)}: ${t(o[s])} prema ${t(o.one_pass)}`)));
        return `<p>Sva tri rešenja su O(n) po vremenu. Jedan prolaz pamti samo put do tekućeg mesta, a za ${num(N)} izmešanih brojeva mu treba ${t(r.one_pass)}, zajedno sa oslobađanjem spiska.</p>
        <ul><li><b>Zašto ne dva prolaza:</b> ista složenost i ista memorija, ali se sve čita dvaput. Odnos je ${x(r.two_passes, r.one_pass)} na izmešanim, ${x(l.two_passes, l.one_pass)} na spiskovima od po 50 i ${x(d.two_passes, d.one_pass)} na lancima. Kad je spiskova malo, a brojeva u njima mnogo, drugi prolaz ne košta skoro ništa.</li>
        <li><b>Zašto ne nivoi:</b> O(n) memorije umesto O(d), a odnosi su ${x(r.levels, r.one_pass)}, ${x(l.levels, l.one_pass)} i ${x(d.levels, d.one_pass)}.</li>
        <li><b>Koliko od toga nije računanje:</b> samo oslobađanje spiska, bez ijednog sabiranja, traje ${t(r.release)} na izmešanim, ${t(l.release)} na spiskovima od po 50 i ${t(d.release)} na lancima.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih"}.</li></ul>`;
      },
      article: [
        ["Šta svako radi dok ne zna dno", `
          <table><thead><tr><th>rešenje</th><th>dno sazna</th><th>do tada</th><th>pamti</th></tr></thead><tbody>
          <tr><td>dva prolaza</td><td>posle prvog prolaza</td><td>ništa ne sabira</td><td>put do stavke</td></tr>
          <tr><td>nivo po nivo</td><td>kad nivoa više nema</td><td>dodaje sve viđeno, iznova</td><td>ceo nivo</td></tr>
          <tr><td>jedan prolaz</td><td>na kraju prolaza</td><td>množi dubinom, koju zna</td><td>put do stavke i tri broja</td></tr></tbody></table>`],
        ["Isto pitanje, tri odgovora na prazne spiskove", `
          <p>Dogovor je svuda isti: dno je najdublji broj. Koliko je to teško ispoštovati, zavisi od rešenja. Kod dva prolaza i kod jednog dovoljno je da dubinu javlja samo grana za broj. Kod nivoa podatak „ovo je dno“ ne postoji dok se ne stigne do kraja, pa treba brojač nivoa koji čekaju.</p>
          <p>Kad bi dogovor bio obrnut, da i prazan spisak pomera dno, nivoi bi se pojednostavili, a druga dva rešenja bi dobila po jedan red više.</p>`],
        ["Odlaganje onoga što se još ne zna", `
          <p>Izabrano rešenje je primer opštijeg trika: kad svaki član zavisi od broja koji se sazna tek na kraju, vredi pokušati da se taj broj izvuče ispred zbira. Tako se računa i zbir kvadrata odstupanja od proseka: prosek se sazna na kraju, a dovoljni su broj članova, zbir i zbir kvadrata.</p>`],
        ["Duboki spiskovi", `
          <p>Zadatak garantuje dubinu do 50, i rekurzija je bezbedna. Kad spisak nastaje iz tuđeg teksta, dubinu treba ograničiti pri čitanju. Nivo po nivo je jedino rešenje koje nema granicu, jer strukturu usput i rastavi.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zbir za svaku dubinu posebno.</b> Jedan prolaz upisuje brojeve u niz ${code("sums[depth]")}, a na kraju se svaki zbir pomnoži svojom težinom. To je jedan prolaz bez formule, i radi za bilo kakve težine, uz niz dužine d. Kad težine nisu pravilne, to je bolji izbor od dva prolaza.</li>
          <li><b>Obilazak u širinu sa redom.</b> Isto što i nivo po nivo, samo su stavke u ${code("VecDeque")}, a granica nivoa se prati brojačem.</li>
          <li><b>Stek umesto rekurzije.</b> Isti obilazak kao u izabranom rešenju; prikazan je u <a href="../leetcode_0339_nested_list_weight_sum/index.html#stek">zadatku 339</a>.</li></ul>`],
      ],
    },
  });
})();
