// Russian Doll Envelopes: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const envelopes = (n) => `${n} ${plural(n, "koverta", "koverte", "koverti")}`;
  const MAX_N = 8, TOP = 9;

  // ---------- račun ----------
  // Koverta je { id, w, h }; id je mesto u ulazu, pa se kroz kadrove kreće isti predmet.
  const items = (list) => list.map(([w, h], id) => ({ id, w, h }));
  const show = (e) => `${e.w} × ${e.h}`;
  const names = (a) => a.map(show).join(", ");
  const fits = (a, b) => a.w < b.w && a.h < b.h;
  /** Po širini, a iste širine po visini: `up` rastuće, inače opadajuće. Jednake ostaju redom iz ulaza. */
  const ordered = (list, up = false) => items(list).sort((a, b) => a.w - b.w || (up ? a.h - b.h : b.h - a.h) || a.id - b.id);
  /** Za svako mesto najveći broj na koji se nastavlja, i odakle; `ok(a, b)` kaže da b sme posle a. */
  function endings(a, ok) {
    const count = [], prev = [];
    a.forEach((x, i) => { let best = 0, from = -1; for (let j = 0; j < i; j++) if (ok(a[j], x) && count[j] > best) { best = count[j]; from = j; } count.push(best + 1); prev.push(from); });
    return { count, prev };
  }
  function longest(a, ok) {
    const { count, prev } = endings(a, ok), out = [];
    for (let i = count.indexOf(Math.max(...count)); i >= 0; i = prev[i]) out.unshift(a[i]);
    return out;
  }
  const chainOf = (list) => longest(ordered(list), fits);
  const ids = (a) => new Set(a.map((e) => e.id));

  // ---------- crtanje ----------
  const HEIGHT = 336, SLOT = 92, UNIT = 8, BASE = 112;
  const slotX = (k, n) => (W - n * SLOT) / 2 + k * SLOT + SLOT / 2;
  const label = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14, ...o });
  const note = (t) => mark.text("note", W / 2, 322, t, { anchor: "middle", cls: "strong", size: 16 });
  /** Koverte jedna do druge, u pravoj razmeri i na istoj osnovi; ispod piše širina × visina. */
  const shelf = (order, look, title) => [label("title", 22, title), ...order.map((e, k) => mark.cell("e" + e.id, slotX(k, order.length) - (e.w * UNIT) / 2, BASE - e.h * UNIT, e.w * UNIT, e.h * UNIT, "", { state: look(e, k), sub: show(e) }))];
  /** Red malih polja ispod koverti; `null` je prazno. */
  const under = (key, y, title, values, look) => [label(key + "l", y - 10, title), ...values.map((v, k) => mark.cell(key + k, slotX(k, values.length) - 22, y, 44, 32, v == null ? "" : String(v), { size: 17, state: v == null ? "ghost" : look(k) }))];
  /** Red polja sa mestima ispod, na sredini scene. */
  const strip = (key, y, title, values, look, sub) => { const step = 58, left = (W - values.length * step + 8) / 2; return [label(key + "l", y - 10, title), ...values.map((v, k) => mark.cell(key + k, left + k * step, y, 50, 34, v == null ? "" : String(v), { size: 17, state: v == null ? "ghost" : look(k), sub: sub(k) }))]; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko koverti staje jedna u drugu", height: HEIGHT,
    lead: "Koverta staje u drugu samo ako je <b>i uža i niža</b>, strogo. Okretanje nije dozvoljeno. Koliko ih najviše može da bude složeno, jedna u drugoj, kao ruske lutke?",
    frames({ list }) {
      const a = items(list), n = a.length, f = [], pairs = a.flatMap((x, i) => a.slice(i + 1).map((y) => [x, y]));
      f.push({ note: envelopes(n), say: `Svaka koverta je par brojeva, širina × visina, i nacrtana je u pravoj razmeri. ${n === 1 ? "Ovde je samo jedna." : "Redosled u ulazu ne znači ništa: smeju da se slažu kojim god redom."}` });
      const yes = pairs.map(([x, y]) => (fits(x, y) ? [x, y] : fits(y, x) ? [y, x] : null)).find(Boolean);
      if (yes) f.push({ pick: yes, ok: true, note: `${show(yes[0])} staje u ${show(yes[1])}`, say: `Koverta ${show(yes[0])} staje u ${show(yes[1])}: ${yes[0].w} &lt; ${yes[1].w} i ${yes[0].h} &lt; ${yes[1].h}. Potrebna su oba uslova.` });
      const same = pairs.find(([x, y]) => x.w === y.w && x.h !== y.h) ?? pairs.find(([x, y]) => x.w === y.w);
      if (same) f.push({ pick: same, note: "iste širine: ne staje nijedna", say: `Koverte ${show(same[0])} i ${show(same[1])} su jednako široke. Nijedna ne staje u drugu${same[0].h !== same[1].h ? ", iako je jedna niža" : ""}. <b>To je glavna zamka ovog zadatka.</b>` });
      const cross = pairs.map(([x, y]) => (x.w < y.w && x.h > y.h ? [x, y] : x.w > y.w && x.h < y.h ? [y, x] : null)).find(Boolean);
      if (cross) f.push({ pick: cross, note: "jedna uža, druga niža: ne staje nijedna", say: `Koverta ${show(cross[0])} je uža od ${show(cross[1])}, ali je viša. Ni ovde nijedna ne staje u drugu, pa „veća“ i „manja“ koverta uopšte ne mora da postoji.` });
      const best = chainOf(list);
      f.push({ pick: best, ok: true, nest: best, answer: best.length, note: `odgovor: ${best.length}`, say: best.length === 1 ? "Nijedna koverta ne staje ni u jednu drugu, pa je odgovor <b>1</b>: svaka je slaganje od jedne." : `Najviše ih je <b>${best.length}</b>: ${names(best)}, od unutrašnje ka spoljnoj. Traži se samo broj, a ne i koje su.` });
      return f;
    },
    draw(f, { list }) {
      const a = items(list), on = ids(f.pick ?? []), big = 13;
      return [...shelf(a, (e) => (on.has(e.id) ? (f.nest ? "found" : f.ok ? "active" : "compare") : f.pick ? "dim" : "idle"), "koverte, redom iz ulaza"),
        ...(f.nest ? [label("nl", 164, "složene jedna u drugu"), ...[...f.nest].reverse().map((e, k) => mark.cell("s" + e.id, W / 2 - (e.w * big) / 2, 236 - (e.h * big) / 2, e.w * big, e.h * big, "", { state: k % 2 ? "idle" : "found" }))] : []), note(f.note)];
    },
    article: [
      ["Šta se traži", `
        <p>Dat je spisak parova ${code("[širina, visina]")}, a vraća se najveći broj koverti koje mogu da budu jedna u drugoj. Za ${code("[5, 4], [6, 4], [6, 7], [2, 3]")} odgovor je 3: 2 × 3 staje u 5 × 4, a ona u 6 × 7. Za tri iste koverte 1 × 1 odgovor je 1.</p>`],
      ["Zašto nije dovoljno urediti po veličini", `
        <p>Brojevi se uvek mogu poređati, a koverte ne. Od koverti 3 × 6 i 5 × 4 nijedna nije „manja“: prva je uža, a druga niža. Uređivanje po površini ne pomaže, jer koverta 9 × 2 ima veću površinu od 3 × 5, a ova ipak ne staje u nju.</p>`],
      ["Ključno zapažanje", `
        <p>Jedan od dva uslova može da se reši samim redosledom. Ako se koverte urede po širini, unutrašnja je uvek ispred spoljne. Ostaje da se izabere što više njih tako da i <b>visine</b> rastu, a to je ${concept("najduzi-rastuci-podniz", "najduži rastući podniz")} iz zadatka ${problem("0300", "longest_increasing_subsequence", "", "Longest Increasing Subsequence")}.</p>
        <p>Ostaje samo pitanje šta sa kovertama iste širine. Svako od tri rešenja ga rešava, i to na dva različita načina.</p>`],
      ["Šta zadatak garantuje", `
        <p>Koverti je od 1 do 100.000, a obe mere su od 1 do 100.000. Parova koverti je tada oko pet milijardi, pa rešenje koje poredi svaku sa svakom nije dovoljno brzo. Traži se O(n log n).</p>`],
      ["Zamke", `
        <ul><li><b>Strogo manje, u obe mere.</b> Jednaka širina ili jednaka visina ne prolazi.</li>
        <li><b>Bez okretanja.</b> Koverta 8 × 3 ne sme da se posmatra kao 3 × 8.</li>
        <li><b>Iste koverte.</b> Više primeraka iste koverte vredi kao jedan.</li></ul>`],
    ],
  };

  /** Zajednički početak: koverte iz ulaza, pa uređene. */
  const TITLE = { in: "koverte, redom iz ulaza", down: "po širini, a iste širine od najviše", up: "po širini, a iste širine od najniže" };

  // ---------- 1. tabela ----------
  const table = {
    id: "tabela", tab: "1. Tabela", name: "Tabela po spoljnoj koverti", file: "best_ending_here", technique: ["Dynamic programming", "Sorting"], title: "Koliko ih staje ako je baš ova spolja", height: HEIGHT,
    time: "O(n²)", space: "O(n)",
    lead: "Koverte se urede po širini. Za svaku se onda računa koliko ih najviše može da se složi tako da je <b>ona spoljna</b>: pogledaju se sve ranije niže, i uzme se najbolja.",
    pro: "Lako se menja: radi i sa tri mere, i sa dodatnim uslovima", con: "Za 100.000 koverti poredi pet milijardi parova",
    why: [["Prednost", "Uslov između dve koverte može da bude bilo šta."], ["Mana", "Na najvećem ulazu traje sekunde, a ne milisekunde."]],
    frames({ list }) {
      const a = ordered(list), n = a.length, lower = (x, y) => x.h < y.h, { count, prev } = endings(a, lower), f = [];
      f.push({ order: items(list), title: "in", made: 0, hl: ["envelopes.iter().map(|e| (e[0], e[1])).collect();"], note: envelopes(n), say: "Koverte su u redosledu iz ulaza, koji ništa ne znači." });
      f.push({ order: a, title: "down", made: 0, hl: ["sizes.sort_unstable_by_key(|&(w, h)| (w, Reverse(h)));"], note: "unutrašnja je uvek levo od spoljne", say: "Uređene su po širini, a od jednako širokih je prva najviša. Sve što može da stane u neku kovertu sada je levo od nje." });
      a.forEach((e, i) => {
        const inside = a.slice(0, i).filter((x) => lower(x, e)), twin = a.slice(0, i).find((x) => x.w === e.w);
        f.push({ order: a, title: "down", made: i + 1, at: i, inside: inside.map((x) => x.id), from: prev[i], hl: ["best.max(if lower < h { count } else { 0 })", "counts.push(inside + 1);"], note: prev[i] < 0 ? "nijedna ranija nije niža: 1" : `${count[prev[i]]} + 1 = ${count[i]}`,
          say: `${show(e)}: ${i === 0 ? "prva je, pa u njoj nema nijedne. Slaganje je samo ona, 1." : !inside.length ? "levo od nje nema niže, pa je slaganje samo ona, 1." : inside.length === 1 ? `levo od nje je niža samo ${show(inside[0])}, sa ${count[prev[i]]}, pa je ovde <b>${count[i]}</b>.` : `levo od nje su niže ${names(inside)}. Najbolja među njima je ${show(a[prev[i]])}, sa ${count[prev[i]]}, pa je ovde <b>${count[i]}</b>.`}${twin ? ` Jednako široka ${show(twin)} je levo od nje, ali nije niža, pa sama otpada.` : ""}` });
      });
      const top = Math.max(...count), best = longest(a, lower);
      f.push({ order: a, title: "down", made: n, pick: best.map((e) => e.id), answer: top, hl: ["counts.into_iter().max().unwrap_or(0)"], note: `odgovor: ${top}`, say: `Odgovor je <b>najveći</b> broj u tabeli, ${top}${count[n - 1] < top ? `, a ne poslednji, koji je ${count[n - 1]}: najšira koverta ne mora da bude u najboljem slaganju` : ""}. ${best.length > 1 ? `Jedno takvo slaganje je ${names(best)}.` : ""}` });
      return f;
    },
    draw(f, { list }) {
      const { count } = endings(ordered(list), (x, y) => x.h < y.h), on = new Set(f.pick ?? []), inside = new Set(f.inside ?? []);
      return [...shelf(f.order, (e, k) => (on.has(e.id) ? "found" : k === f.at ? "active" : inside.has(e.id) ? "compare" : f.pick || (f.at != null && k < f.at) ? "dim" : "idle"), TITLE[f.title]),
        ...under("c", 190, "counts: koliko ih je složeno kad je ova spolja", f.order.map((_, k) => (k < f.made ? count[k] : null)), (k) => (f.pick ? (on.has(f.order[k].id) ? "found" : "dim") : k === f.at ? "active" : k === f.from ? "compare" : "seen")), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("dinamicko-programiranje", "dinamičko programiranje")} po poslednjem članu. „Koliko ih najviše staje“ nije dovoljno za nastavak, jer se ne zna koja je spolja. Zato se pita za svaku kovertu posebno: koliko ih je najviše ako je baš ona spoljna.</p>`],
      ["Zašto je tačno", `
        <p>Kad se iz najboljeg slaganja sa spoljnom kovertom X izvadi X, ostane slaganje čija spoljna staje u X. Ona je uža, pa je u uređenom nizu ranije, i njen broj je već izračunat. Najveći od takvih brojeva, uvećan za jedan, je tačan broj za X.</p>`],
      ["Zašto se proverava samo visina", `
        <p>Levo od koverte su samo uže i jednako široke. Uže su u redu, a jednako široke su namerno poređane <b>od najviše ka najnižoj</b>, pa nijedna jednako široka levo nije niža. Uslov na visini zato izbaci i njih. Ceo dokaz je uz <a href="#repovi">treće rešenje</a>.</p>
        <p>Ovde bi moglo i drugačije: svaki put uporediti obe mere, i redosled jednako širokih tada nije važan. To je u merenju vidno sporije, jer se za svaki par čita dvostruko više podataka.</p>`],
      ["Zamka: poslednji broj nije odgovor", `
        <p>Najšira koverta može da bude vrlo niska i da ne primi nijednu. Zato se na kraju uzima najveći broj iz cele tabele.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: n · (n − 1) / 2 poređenja, bez obzira na ulaz. Za 1.000 koverti je to pola miliona, a za 100.000 pet milijardi. <b>Memorija, O(n)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("reverse", "Reverse")} u ključu obrće poređenje samo za visinu, pa jedan ${concept("sort-unstable-by-key", "sort_unstable_by_key")} uređuje obe mere.</li>
        <li>Visine se prepišu u svoj niz. Unutrašnja petlja tada čita samo ono što joj treba, i prevodilac može da obrađuje po četiri broja odjednom.</li>
        <li>U ${concept("fold", "fold")} uslov bira vrednost (${code("count")} ili 0), a ne putanju, što je preduslov za to.</li></ul>`],
    ],
  };

  // ---------- 2. Fenvikovo stablo ----------
  const low = (i) => i & -i;
  const readPath = (h) => { const out = []; for (let i = h - 1; i > 0; i -= low(i)) out.push(i); return out; };
  const writePath = (h, top) => { const out = []; for (let i = h; i <= top; i += low(i)) out.push(i); return out; };
  const fenwick = {
    id: "stablo", tab: "2. Stablo po visini", name: "Fenvikovo stablo po visini", file: "fenwick_by_height", technique: ["Fenwick tree", "Sorting"], title: "Prvo pročitaj celu grupu, pa je tek onda upiši", height: HEIGHT,
    time: "O(R + n log(n · R))", space: "O(n + R)",
    lead: "Isto pitanje kao u tabeli, „koji je najveći broj među nižima“, ali odgovor daje <b>Fenvikovo stablo</b> po visini, u nekoliko čitanja. Koverte iste širine se obrađuju zajedno, da ne bi videle jedna drugu.",
    pro: "Može da se dopuni i da broji slaganja, ili da sabira vrednosti umesto komada", con: "Zauzima mesto za svaku visinu do najveće, i kad je koverti pet",
    why: [["Prednost", "Zamka sa istom širinom je rešena redosledom rada, a ne trikom u uređivanju."], ["Mana", "Više koda i više memorije za isti odgovor."]],
    frames({ list }) {
      const a = ordered(list, true), n = a.length, top = Math.max(...a.map((e) => e.h)), f = [], tree = Array(top + 1).fill(0), count = Array(n).fill(null); let told = false;
      const snap = (o) => f.push({ order: a, title: "up", tree: [...tree], count: [...count], ...o });
      snap({ order: items(list), title: "in", hl: ["let mut tree = vec![0; highest + 1];"], note: `najviša je visoka ${top}`, say: `Stablo ima po jedno polje za svaku visinu od 1 do ${top}. U njemu će biti brojevi već obrađenih koverti, raspoređeni po visini.` });
      snap({ hl: ["sizes.sort_unstable();"], note: "grupe iste širine se obrađuju zajedno", say: "Uređene su po širini. Redosled među jednako širokima ovde nije važan, jer se obrađuju kao jedna grupa." });
      for (let from = 0; from < n; ) {
        let to = from; while (to < n && a[to].w === a[from].w) to++;
        const group = a.slice(from, to), many = group.length > 1, reads = [...new Set(group.flatMap((e) => readPath(e.h)))];
        group.forEach((e, k) => { count[from + k] = 1 + Math.max(0, ...readPath(e.h).map((i) => tree[i])); });
        const got = (e, k) => { const p = readPath(e.h); return `za ${show(e)} ${p.length ? `${plural(p.length, "polje", "polja", "polja")} ${p.join(", ")}` : "nema nižih visina, pa se ne čita ništa"}: ${count[from + k]}`; };
        snap({ from, to, reads, hl: ["inside = tree[i].max(inside);", "counts.push(inside + 1);"], note: `čitanje, širina ${group[0].w}: ${count.slice(from, to).join(", ")}`, say: `Širina ${group[0].w}, <b>čitanje</b>: najveći broj među strogo nižima, plus jedan. ${group.map(got).join("; ").replace(/^z/, "Z")}.${many && !told ? " Nijedna iz grupe još nije upisana, pa jedna drugu ne vide." : ""}` });
        const writes = [...new Set(group.flatMap((e) => writePath(e.h, top)))].sort((x, y) => x - y);
        group.forEach((e, k) => writePath(e.h, top).forEach((i) => { tree[i] = Math.max(tree[i], count[from + k]); }));
        snap({ from, to, writes, hl: ["tree[i] = count.max(tree[i]);"], note: `upis, širina ${group[0].w}: ${plural(writes.length, "polje", "polja", "polja")} ${writes.join(", ")}`, say: `<b>Upis</b>: ${many ? "tek sada cela grupa ulazi u stablo" : `broj ${count[from]} ulazi na visinu ${a[from].h}`}, ${f.some((x) => x.writes) ? `${plural(writes.length, "polje", "polja", "polja")} ${writes.join(", ")}.` : "u svako polje koje tu visinu pokriva. Polje čuva veći od starog i novog broja."}${many && !told ? " Da je prva upisana pre nego što je druga pročitana, viša bi brojala i nižu iste širine." : ""}` });
        if (many) told = true;
        from = to;
      }
      const best = Math.max(...count);
      snap({ done: true, answer: best, hl: ["most = most.max(count);"], note: `odgovor: ${best}`, say: `Odgovor je najveći broj koji se pojavio, <b>${best}</b>. Umesto pregleda svih ranijih koverti, za svaku je pročitano najviše onoliko polja koliko visina ima binarnih cifara.` });
      return f;
    },
    draw(f) {
      const inGroup = (k) => f.from != null && k >= f.from && k < f.to, most = Math.max(...f.count.map((c) => c ?? 0)), reads = new Set(f.reads ?? []), writes = new Set(f.writes ?? []);
      return [...shelf(f.order, (e, k) => (f.done ? (f.count[k] === most ? "found" : "dim") : inGroup(k) ? "active" : f.count[k] != null ? "seen" : "idle"), TITLE[f.title]),
        ...under("c", 170, "koliko ih je složeno kad je ova spolja", f.count, (k) => (f.done ? (f.count[k] === most ? "found" : "dim") : inGroup(k) ? "active" : "seen")),
        ...strip("t", 238, "tree, po visini", f.tree.slice(1), (k) => (writes.has(k + 1) ? "active" : reads.has(k + 1) ? "compare" : f.done ? "dim" : "idle"), (k) => String(k + 1)), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>Za svaku kovertu tabela pita isto: koji je najveći broj među kovertama nižim od h? To je pitanje o početku niza uređenog po visini, a ${concept("fenvikovo-stablo", "Fenvikovo stablo")} na takva pitanja odgovara u O(log R). Obično čuva zbirove, a ovde <b>najveće vrednosti</b>. To sme zato što brojevi u njemu samo rastu.</p>`],
      ["Kako stablo deli visine", `
        <p>Polje i pokriva visine od i − (najniži bit od i) + 1 do i. Polje 6 pokriva 5 i 6, polje 8 sve od 1 do 8, a polje 7 samo sebe. Zato se visine od 1 do 7 pročitaju u tri koraka: 7, 6 i 4. Upis ide u suprotnom smeru, u sva polja koja sadrže tu visinu.</p>`],
      ["Drugo rešenje iste zamke", `
        <p>Druga dva rešenja koverte iste širine poređaju tako da ne mogu da se nastave jedna na drugu. Ovde se do istog dolazi vremenom: dok se čita grupa širine 6, u stablu su samo koverte uže od 6. Upis dolazi tek kad je cela grupa pročitana.</p>
        <p>Oba načina rade i zajedno i odvojeno. Ovaj je lakše objasniti nekom drugom, jer uslov „strogo uža“ postoji u kodu, a ne samo u redosledu.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: uređivanje je O(n log n), a stablo O(n log R), gde je R najveća visina. Tome se dodaje O(R) za pravljenje praznog stabla. Za R = 100.000 je to najviše 17 koraka po čitanju. <b>Memorija, O(n + R)</b>.</p>`],
      ["Kada je ovo bolje od repova", `
        <p>Kad se ne traži samo dužina. Ako koverte imaju cenu i traži se najskuplje slaganje, ili se pita koliko različitih najdužih slaganja postoji, niz repova više nije dovoljan. U stablu se tada samo promeni šta polje čuva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chunk-by", "chunk_by")} deli uređen niz na uzastopne grupe iste širine, bez prepisivanja.</li>
        <li>${code("i &= i - 1")} skida najniži bit, a ${code("i & i.wrapping_neg()")} ga izdvaja. ${concept("wrapping-neg", "wrapping_neg")} je potreban jer neoznačen broj nema običan minus.</li>
        <li>${code("counts.clear()")} zadrži zauzetu memoriju, pa se za svaku grupu koristi isti niz.</li></ul>`],
    ],
  };

  // ---------- 3. repovi ----------
  const SORT = "sizes.sort_unstable();", FIND = "let at = tails.partition_point(|&tail| tail < h);", PUSH = "tails.push(h);", SET = "tails[at] = h;";
  const tails = {
    id: "repovi", tab: "3. Repovi", name: "Uređivanje i repovi", file: "tails", best: true, technique: ["Binary search", "Longest increasing subsequence", "Sorting"], title: "Širina raste, a kod istih širina visina opada", height: HEIGHT,
    time: "O(n log n)", space: "O(n)",
    lead: "Posle pravog uređivanja širine više nisu potrebne: odgovor je najduži rastući podniz visina. Za svaku dužinu se pamti samo <b>najniža moguća spoljna koverta</b>.",
    pro: "Najbolja složenost, malo koda, i najbrže na velikom ulazu", con: "Daje samo broj; za spisak koverti moraju da se pamte i prethodnici",
    why: [["Zašto je izabrano", "Jedno uređivanje i jedna binarna pretraga po koverti."], ["Ključ", "Opadajuće visine pri istoj širini: rastući podniz tada ne može da uzme dve jednako široke."]],
    frames({ list }) {
      const a = ordered(list), wrong = ordered(list, true), lower = (x, y) => x.h < y.h, f = [], t = []; let told = {};
      f.push({ order: items(list), title: "in", tails: [], hl: ["envelopes.iter().map(|e| (e[0], Reverse(e[1]))).collect();"], note: envelopes(a.length), say: "Koverte iz ulaza. Prvo treba naći redosled u kom je dovoljno gledati samo visine." });
      const bad = longest(wrong, lower), best = longest(a, lower), twins = bad.filter((e) => bad.some((x) => x !== e && x.w === e.w));
      if (bad.length > best.length) f.push({ order: wrong, title: "up", tails: [], pick: bad.map((e) => e.id), twins: twins.map((e) => e.id), hl: [SORT], note: `pogrešno: ${bad.length} umesto ${best.length}`, say: `<b>Zamka:</b> da su i visine rastuće, podniz visina ${bad.map((e) => e.h).join(", ")} bi imao ${bad.length} ${plural(bad.length, "člana", "člana", "članova")}. Ali među njima su i jednako široke, ${names(twins)}, a one ne staju jedna u drugu.` });
      f.push({ order: a, title: "down", tails: [], hl: [SORT], note: "visine: " + a.map((e) => e.h).join(", "), say: `Zato jednako široke idu <b>od najviše</b>. Rastući podniz visina od njih može da uzme najviše jednu, jer posle više dolazi niža. Od sada se gledaju samo visine: ${a.map((e) => e.h).join(", ")}.` });
      a.forEach((e, i) => {
        const at = t.filter((v) => v < e.h).length, old = t[at], grows = at === t.length, twin = i > 0 && a[i - 1].w === e.w && a[i - 1].h !== e.h;
        f.push({ order: a, title: "down", read: i, at: i, slot: at, find: true, tails: [...t], hl: [FIND], note: `nižih repova: ${at}, dakle mesto ${at}`, say: !t.length ? `${show(e)}: repova još nema, pa je mesto 0.` : `${show(e)}: ${at === 0 ? "nijedan rep nije niži, pa u ovu ne staje ništa." : `strogo ${plural(at, "niži je", "niža su", "nižih je")} ${at} ${plural(at, "rep", "repa", "repova")}, pa u ovu ${plural(at, "staje", "staju", "staje")} ${envelopes(at)}.`}${told.find ? "" : " Repovi su uređeni, pa se mesto nalazi polovljenjem."}` });
        if (t.length) told.find = true;
        t[at] = e.h;
        f.push({ order: a, title: "down", read: i + 1, at: i, slot: at, wrote: true, tails: [...t], hl: [grows ? PUSH : SET], note: `složeno do sada: ${t.length}`, say: grows ? t.length === 1 ? "Prvi rep: slaganje od jedne koverte postoji uvek." : `Viša je od svih repova, pa niz raste: najveće slaganje sada ima <b>${envelopes(t.length)}</b>, a ova je spolja.` : old === e.h ? `Tu već stoji ${old}. Jednako visoka ne menja ništa.` : `Umesto ${old} dolazi ${e.h}. Slaganje od ${at ? `${at + 1} ${plural(at + 1, "koverte", "koverte", "koverti")}` : "jedne koverte"} sada može da ima <b>nižu</b> spoljnu, pa će sledeće lakše da je prime.${twin && !told.twin ? ` Broj nije porastao, iako je ${show(a[i - 1])} upravo obrađena: jednako široke dele isto mesto ili idu ranije.` : ""}` });
        if (twin && !grows) told.twin = true;
      });
      let k = 0; a.forEach((e) => { if (e.h === t[k]) k++; });
      f.push({ order: a, title: "down", read: a.length, tails: [...t], done: true, pick: best.map((e) => e.id), answer: t.length, hl: ["tails.len() as i32"], note: `odgovor: ${t.length}`, say: `Odgovor je broj repova, <b>${t.length}</b>. ${best.length > 1 ? `Jedno takvo slaganje je ${names(best)}.` : "Nijedna ne staje u drugu."}${k < t.length ? ` Sami repovi, ${t.join(", ")}, <b>nisu</b> to slaganje: upisivani su u različito vreme, i tačan je samo njihov broj.` : ""}` });
      return f;
    },
    draw(f) {
      const on = new Set(f.pick ?? []), twins = new Set(f.twins ?? []), slots = Math.max(1, f.tails.length, f.find ? f.slot + 1 : 0);
      return [...shelf(f.order, (e, k) => (twins.has(e.id) ? "compare" : on.has(e.id) ? (f.done ? "found" : "active") : f.pick ? "dim" : k === f.at ? "active" : k < f.read ? "dim" : "idle"), TITLE[f.title]),
        ...under("h", 170, "visine", f.order.map((e) => e.h), (k) => (twins.has(f.order[k].id) ? "compare" : on.has(f.order[k].id) ? (f.done ? "found" : "active") : f.pick ? "dim" : k === f.at ? "active" : k < f.read ? "dim" : "idle")),
        ...strip("r", 238, "tails: najniža spoljna, a ispod je broj složenih", Array.from({ length: slots }, (_, k) => f.tails[k] ?? null), (k) => (f.done ? "found" : f.wrote && k === f.slot ? "active" : f.find && k < f.slot ? "compare" : "seen"), (k) => String(k + 1)), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>Od dva slaganja sa istim brojem koverti bolje je ono čija je spoljna niža: sve što prima drugo prima i prvo. Zato je za svaki broj dovoljna jedna visina, <b>rep</b>. To je postupak iz zadatka ${problem("0300", "longest_increasing_subsequence", "repovi", "Longest Increasing Subsequence")}, a novo je samo uređivanje pre njega.</p>`],
      ["Dokaz: zašto visine opadaju pri istoj širini", `
        <p>Treba pokazati da su, u ovom redosledu, <b>slaganja koverti i strogo rastući podnizovi visina jedno te isto</b>.</p>
        <p><b>Slaganje je rastući podniz.</b> U slaganju širine strogo rastu od unutrašnje ka spoljnoj, pa su koverte u uređenom nizu baš tim redom. Visine takođe strogo rastu. Dakle, čine rastući podniz.</p>
        <p><b>Rastući podniz je slaganje.</b> Neka su X i Y susedni članovi podniza, X pre Y, i visina X je manja od visine Y. Zbog uređivanja širina X nije veća od širine Y. Kad bi bile <b>jednake</b>, X bi kao ranija morala da bude viša od Y ili jednako visoka, a niža je. Dakle, širina X je strogo manja, i X staje u Y.</p>
        <p>Pošto su to iste grupe koverti, i najveća među njima je ista. Drugi deo dokaza koristi opadajuće visine na tačno jednom mestu, i bez njih ne važi.</p>`],
      ["Šta bi se desilo sa rastućim visinama", `
        <p>Za koverte 6 × 5 i 6 × 7 bi visine bile 5, 7. Taj podniz raste, a koverte ne staju jedna u drugu, pa bi odgovor bio prevelik. Greška je uvek na tu stranu: broj može da bude veći od tačnog, a nikad manji. Primer bez istih širina je ne otkriva.</p>`],
      ["Zašto repovi rade", `
        <p>Rep za k + 1 koverti je viši od repa za k: iz najboljeg slaganja od k + 1 izvadi spoljnu, i ostane slaganje od k sa nižom spoljnom. Niz repova je zato uređen, i ${concept("binarna-pretraga", "binarna pretraga")} nalazi koliko ih je strogo niže od h. Toliko koverti staje u novu.</p>`],
      ["Kad treba i spisak koverti", `
        <p>Uz svaki rep se pamti i koja je to koverta, a uz svaku kovertu ona koja je pri upisu bila rep za jedno mesto manje. Od poslednjeg repa se zatim ide unazad. Kod je na stranici ${concept("najduzi-rastuci-podniz", "Longest increasing subsequence")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: uređivanje, pa po jedna binarna pretraga za svaku kovertu. Za 100.000 koverti je pretraga najviše 17 koraka. <b>Memorija, O(n)</b>: prepisane mere i niz repova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tip ${code("(i32, Reverse<i32>)")} već ima traženi redosled, pa je dovoljan običan ${code("sort_unstable()")}, bez funkcije za poređenje. ${concept("reverse", "Reverse")} je samo omotač, i ne zauzima dodatnu memoriju.</li>
        <li>Ulaz je niz nizova, a svaki par je na svom mestu na heap-u. Prepisivanje u jedan niz parova plati se jednom, a uređivanje posle toga ne skače po memoriji. Uređivanje samog ulaza je u merenju za veliko n sporije preko dva puta.</li>
        <li>${concept("partition-point", "partition_point")} sa uslovom ${code("tail < h")} daje prvi rep koji nije niži. Sa ${code("<=")} bi i jednako visoke koverte ulazile jedna u drugu.</li>
        <li>${concept("with-capacity", "with_capacity")} uzme mesto za najduži mogući odgovor, pa se niz repova ne seli dok raste.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 354, title: "Russian Doll Envelopes", difficulty: "Teško", url: "https://leetcode.com/problems/russian-doll-envelopes/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: slaganje po dve mere odjednom se u programima retko sreće, a sam najduži rastući podniz je na kartici najmanje-premestanja",
      summary: "Koliko najviše koverti može da stane jedna u drugu, ako unutrašnja mora da bude i uža i niža.",
      topics: ["Binary search", "Dynamic programming", "Sorting"],
      techniques: ["Binary search", "Dynamic programming", "Fenwick tree", "Longest increasing subsequence", "Sorting"],
      structures: ["Fenwick tree", "Vec"],
      rust: ["chunk_by", "fold", "partition_point", "Reverse", "sort_unstable_by_key", "with_capacity", "wrapping_neg", "zip"],
    },
    input: {
      fields: [{ id: "e", label: "koverte, širina x visina", size: 44 }],
      presets: [
        { label: "Iste širine kao zamka", values: { e: "6x5, 2x3, 8x8, 6x7, 5x4, 3x6, 9x2" } },
        { label: "LeetCode 1", values: { e: "5x4, 6x4, 6x7, 2x3" } },
        { label: "LeetCode 2: sve iste", values: { e: "1x1, 1x1, 1x1" } },
        { label: "Sve jednako široke", values: { e: "4x2, 4x5, 4x9, 4x3" } },
        { label: "Sve staju", values: { e: "7x8, 1x2, 5x5, 3x3, 9x9" } },
        { label: "Nijedna ne staje", values: { e: "2x9, 4x7, 6x5, 8x3" } },
      ],
      parse(q) {
        const parts = q.e.split(",").map((s) => s.replace(/\s/g, "")).filter(Boolean);
        if (!parts.length || parts.length > MAX_N) throw new Error(`za prikaz treba od 1 do ${MAX_N} koverti, razdvojenih zarezom.`);
        return { list: parts.map((s) => { const m = /^(\d+)[x×](\d+)$/i.exec(s); if (!m || [m[1], m[2]].some((v) => +v < 1 || +v > TOP)) throw new Error(`„${LC.esc(s)}“: koverta se piše kao 5x4, a mere su za prikaz od 1 do ${TOP}.`); return [+m[1], +m[2]]; }) };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), top = [3, 6, TOP][r(3)];
        return { list: Array.from({ length: 1 + r(MAX_N) }, () => [1 + r(top), 1 + r(top)]) };
      },
      /** Nezavisno od scena: svaki izbor koverti u kom svake dve staju jedna u drugu, bez uređivanja. */
      valid({ list }, ans) {
        let best = 0;
        for (let bits = 1; bits < 1 << list.length; bits++) {
          const t = list.filter((_, i) => (bits >> i) & 1), nested = (a, b) => (a[0] < b[0] && a[1] < b[1]) || (b[0] < a[0] && b[1] < a[1]);
          if (t.every((x, i) => t.slice(i + 1).every((y) => nested(x, y)))) best = Math.max(best, t.length);
        }
        return ans === best;
      },
    },
    scenes: [task, table, fenwick, tails],
    compare: {
      nLabel: "broj koverti",
      race: [10, 100, 1000],
      layouts: [["random", "slučajne mere"], ["nested", "sve staju jedna u drugu"], ["few_widths", "samo deset širina"]],
      benchNote: "Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji ulaz, a svako rešenje se meri u novom procesu. U vreme ulazi i oslobađanje ulaza. 100.000 koverti je najviše što zadatak dozvoljava; tabela je na toj veličini merena jednom, a za 10.000 pet puta. „Samo deset širina“ ima mnogo jednako širokih, pa je odgovor najviše deset.",
      verdictTitle: "Izabrano: uređivanje i repovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b, w = v < 10 ? Math.round(v * 10) / 10 : Math.round(v); return `${num(w)} ${w % 10 === 1 && w % 100 !== 11 ? "put" : "puta"}`; };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const names = { best_ending_here: "tabela", fenwick_by_height: "stablo po visini" }, kinds = { random: "slučajne mere", nested: "sve staju", few_widths: "deset širina" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r.tails * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.tails)}`)));
        const N = 100000, r = at("random", N), k = at("random", 1000), s = at("random", 5), e = at("nested", N);
        return `<p>O(n log n) vremena i O(n) memorije. Za ${num(N)} slučajnih koverti, najviše što zadatak dozvoljava, treba mu ${t(r.tails)}.</p>
        <ul><li><b>Zašto ne tabela:</b> za isti ulaz traje ${t(r.best_ending_here)}, dakle ${x(r.best_ending_here, r.tails)} duže. Za 1.000 koverti je razlika još ${x(k.best_ending_here, k.tails)}.</li>
        <li><b>Zašto ne stablo po visini:</b> ista složenost, ali za ${num(N)} slučajnih traje ${t(r.fenwick_by_height)}, a za ${num(N)} koje sve staju ${t(e.fenwick_by_height)} prema ${t(e.tails)}. Za pet slučajnih koverti pravi stablo za sve visine do najveće, pa traje ${t(s.fenwick_by_height)} prema ${t(s.tails)}.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu."}</li>
        <li><b>Obe mere u jednom broju:</b> širina u gornjoj polovini ${code("u64")}, a obrnuti bitovi visine u donjoj. Uređuju se obični brojevi, i za ${num(N)} slučajnih koverti to traje ${t(r.packed)}. Ista je ideja, samo se kod teže čita, pa je na stranici ostao ${code("Reverse")}.</li>
        <li><b>Uređivanje samog ulaza</b>, bez prepisivanja mera: ${t(r.in_place)}, jer se za svako poređenje skače na drugo mesto u memoriji.</li></ul>`;
      },
      article: [
        ["Tri načina da se izbegnu iste širine", `
          <table><thead><tr><th>način</th><th>gde se vidi uslov „strogo uža“</th><th>radi sa repovima</th></tr></thead><tbody>
          <tr><td>visine opadaju pri istoj širini</td><td>u redosledu</td><td>da</td></tr>
          <tr><td>prvo cela grupa čita, pa upisuje</td><td>u toku rada</td><td>da, ako se i mesta u repovima prvo nađu za celu grupu</td></tr>
          <tr><td>porede se obe mere za svaki par</td><td>u uslovu</td><td>ne, samo u tabeli</td></tr></tbody></table>`],
        ["Isti trik u drugim zadacima", `
          <p>„Uredi po jednoj meri, pa rešavaj po drugoj“ radi kad god se dva uslova traže odjednom: koji zapis je i jeftiniji i brži, koji događaj je i počeo ranije i trajao kraće. Prvi uslov se tada više ne proverava, ali se <b>jednake vrednosti</b> moraju posebno promisliti. Srodna ideja je ${concept("pareto-front", "Pareto front")}.</p>`],
        ["Šta ako su mere tri", `
          <p>Za kutije sa širinom, visinom i dubinom uređivanje reši samo jednu meru, a ostale dve opet ne daju redosled. Repovi tada ne važe, jer „najniža spoljna“ više nije jedna. Ostaje tabela u O(n²), ili složenije podele. Zato tabela nije samo sporija verzija istog, nego rešenje za širi zadatak.</p>`],
        ["Veza sa slojevima", `
          <p>Odgovor može da se nađe i ljuštenjem: skloni sve koverte u koje ne staje nijedna druga, pa ponovi sa ostalima. Broj krugova je jednak broju koverti u najvećem slaganju, jer svaka koverta iz slaganja mora da ode u različitom krugu. Broj repova nižih od nove koverte, uvećan za jedan, je baš njen krug.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sva slaganja redom</b> („uzmi ili preskoči“). Tačno, ali eksponencijalno; isti oblik je prikazan u zadatku ${problem("0300", "longest_increasing_subsequence", "uzmi_ili_preskoci", "Longest Increasing Subsequence")}.</li>
          <li><b>Rekurzija sa pamćenjem ili najduži put u grafu.</b> Koverte su čvorovi, a strelica znači „staje u“. Isti račun kao tabela, uz više memorije.</li>
          <li><b>Ljuštenje slojeva.</b> Broj krugova je sam odgovor, pa je u najgorem slučaju O(n²).</li>
          <li><b>Segmentno stablo</b> umesto Fenvikovog. Radi isto, sa više memorije; potrebno je tek kad se pita za raspon visina koji ne počinje od najniže.</li></ul>`],
      ],
    },
  });
})();
