// Queue Reconstruction by Height: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const empties = (n) => `${n} ${plural(n, "prazno mesto", "prazna mesta", "praznih mesta")}`;
  const MAX_N = 8;

  // ---------- račun ----------
  const pair = ([h, k]) => `[${h}, ${k}]`;
  const list = (ps) => `[${ps.map(pair).join(", ")}]`;
  /** Za svako mesto reda: koliko ih je ispred bar toliko visoko. Čisto brojanje, po definiciji. */
  const counts = (hs) => hs.map((h, i) => hs.slice(0, i).filter((x) => x >= h).length);
  const lowFirst = (p) => range(p.length).sort((a, b) => p[a][0] - p[b][0] || p[b][1] - p[a][1]);
  const tallFirst = (p) => range(p.length).sort((a, b) => p[b][0] - p[a][0] || p[a][1] - p[b][1]);
  /** Red kao spisak rednih brojeva iz ulaza, ili null ako takav red ne postoji. */
  function solve(p) {
    const q = [];
    for (const i of tallFirst(p)) { if (p[i][1] > q.length) return null; q.splice(p[i][1], 0, i); }
    const c = counts(q.map((i) => p[i][0]));
    return q.every((i, at) => p[i][1] === c[at]) ? q : null;
  }

  // ---------- crtanje ----------
  const CW = 62, STEP = 74, UP = 142, DOWN = 318;
  const X = (i, n) => (W - n * STEP) / 2 + (STEP - CW) / 2 + i * STEP;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 });
  /** Čovek je stub: viši čovek, viši stub. Ispod je k. Isti `key` u oba reda, pa se vidi prelazak. */
  function person(p, i, x, base, state) {
    const ranks = [...new Set(p.map(([h]) => h))].sort((a, b) => a - b), tall = 28 + Math.round((66 * ranks.indexOf(p[i][0])) / Math.max(1, ranks.length - 1));
    return mark.cell("p" + i, x, base - tall, CW, tall, p[i][0], { size: 18, state, sub: `k=${p[i][1]}` });
  }
  const waiting = (p, ids, all, look, title) => [label("tw", 24, 26, title), ...ids.map((i) => person(p, i, X(all.indexOf(i), p.length), UP, look(i)))];
  /** Donji red: mesta 0..n-1; `slots[m]` je redni broj čoveka ili null, a `mark[m]` broj koji se piše u prazno mesto. */
  const line = (p, slots, look, tags = {}, cols = slots.length) => [label("tq", 24, 200, "red, od početka"), ...slots.flatMap((i, m) => [
    i == null ? mark.cell("e" + m, X(m, cols), DOWN - 28, CW, 28, tags[m] ?? "", { size: 14, state: tags[m] == null ? "ghost" : look(null, m) }) : person(p, i, X(m, cols), DOWN, look(i, m)),
    label("ix" + m, X(m, cols) + CW / 2, DOWN + 38, m, { anchor: "middle", size: 12 })])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svako zna koliko bar toliko visokih stoji ispred", height: 396,
    lead: "Red ljudi se raspao. Svako pamti svoju visinu <b>h</b> i broj <b>k</b>: koliko je ljudi ispred bilo <b>bar toliko</b> visoko. Od ispreturanog spiska treba sastaviti isti red.",
    frames({ p }) {
      const q = solve(p), n = p.length, f = [], hs = q.map((i) => p[i][0]);
      f.push({ slots: q.map(() => null), wait: range(n), note: `ljudi: ${n}`, say: `Gore je ulaz, ispreturan. Broj na stubu je visina, a ispod je k. Dole su mesta koja treba popuniti.` });
      const at = counts(hs).reduce((b, c, m) => (c >= counts(hs)[b] ? m : b), 0), ahead = range(at).filter((m) => hs[m] >= hs[at]);
      f.push({ slots: q, wait: [], look: Object.fromEntries([...ahead.map((m) => [m, "compare"]), [at, "active"]]), note: `ispred mesta ${at}, bar ${hs[at]}: ${ahead.length}`, say: `Ovo je traženi red. Provera za mesto ${at}: visina je ${hs[at]}, a ${ahead.length ? `ispred su bar toliko visoki ${join(ahead.map((m) => hs[m]))}` : "ispred nema nikog bar toliko visokog"}. To je ${ahead.length}, baš koliko piše. Niži ispred se ne broje, a <b>jednaki se broje</b>.` });
      const top = Math.max(...hs), low = Math.min(...hs);
      if (low < top) {
        const cut = [...new Set(hs)].sort((a, b) => b - a)[Math.floor(new Set(hs).size / 2)];
        const small = range(n).filter((m) => hs[m] < cut);
        if (small.length) f.push({ slots: q, wait: [], look: Object.fromEntries(range(n).map((m) => [m, small.includes(m) ? "dim" : "found"])), note: `niži od ${cut} ne utiču na zelene`, say: `<b>Ključ:</b> skloni sve niže od ${cut}. Nijednom od preostalih se k ne menja, jer nižeg niko od njih nije ni brojao. Zato visoki mogu da se poređaju prvi, kao da niski ne postoje, a niski se ubace kasnije.` });
        f.push({ slots: q, wait: [], look: Object.fromEntries(range(n).map((m) => [m, hs[m] === top ? "found" : "dim"])), note: `najviši: ${range(n).filter((m) => hs[m] === top).map((m) => `k=${p[q[m]][1]}`).join(", ")}`, say: `Najviši broje samo jedni druge, pa im je k redom 0, 1, 2… Dok se ređaju samo oni, k je prosto mesto u redu. Isto važi za svakog u trenutku kad su prisutni samo oni koje broji.` });
      }
      f.push({ slots: q, wait: [], done: true, answer: q.map((i) => p[i]), note: "svako k se slaže", say: `Odgovor je <b>${list(q.map((i) => p[i]))}</b>. Zadatak garantuje da red postoji, a rešenja pokazuju i da je samo jedan.` });
      return f;
    },
    draw: (f, { p }) => [...waiting(p, f.wait, range(p.length), () => "idle", f.wait.length ? "ulaz, bilo kojim redom" : "gore je sve raspoređeno"), ...line(p, f.slots, (i, m) => (f.done ? "found" : f.look?.[m] ?? "idle")), note(382, f.note)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Ulaz je spisak parova ${code("[h, k]")}, a izlaz isti ti parovi, poređani kako su ljudi stajali. Dva primera:</p>
        <pre>[7,0] [4,4] [7,1] [5,0] [6,1] [5,2]
-> [5,0] [7,0] [5,2] [6,1] [4,4] [7,1]

[6,0] [5,0] [4,0] [3,2] [2,2] [1,4]
-> [4,0] [5,0] [2,2] [3,2] [1,4] [6,0]</pre>`],
      ["Šta tačno znači k", `
        <p>Broje se oni ispred čija je visina <b>veća ili jednaka</b>. Dva čoveka iste visine zato nemaju isto k: onaj iza broji i onog ispred. Tako parovi sa istom visinom odmah kažu svoj međusobni redosled, od najmanjeg k ka najvećem.</p>`],
      ["Ključno zapažanje", `
        <p>Visok čovek ne zna ništa o nižima. Sme da ih dođe koliko god ispred njega, i njegov broj ostaje tačan. Nizak čovek, naprotiv, broji sve više. Iz toga slede dva načina rada:</p>
        <ul><li><b>Od najvišeg:</b> kad neko dođe na red, prisutni su tačno oni koje broji. Staje na mesto k, a kasniji ga smeju pomeriti.</li>
        <li><b>Od najnižeg:</b> kad neko dođe na red, svi koje broji tek dolaze. Ispred sebe mora da ostavi tačno k praznih mesta, i to mesto je konačno.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Ljudi je od 1 do 2.000, a visine su od 0 do 1.000.000.</li>
        <li>k je od 0 do n − 1, i red koji odgovara svim parovima postoji. Ne mora da se proverava da li je ulaz ispravan.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Uređivanje samo po k</b> ne vodi nikud: k = 0 može da ima više ljudi, a njihov redosled zavisi od svih ostalih.</li>
        <li><b>Uređivanje samo po visini</b> nije dovoljno. Kod jednakih visina smer po k mora da odgovara načinu rada: rastuće kad se umeće od najvišeg, opadajuće kad se popunjava od najnižeg. Obrnuto daje pogrešan red, i svako rešenje ispod to pokazuje na brojevima.</li></ul>`],
    ],
  };

  const TIE_LOW = `
        <p>Dva čoveka visine 5, sa k = 0 i k = 2. Onaj sa k = 2 broji i onog drugog, dakle drugi mora da mu bude ispred. Kad se popunjava od najnižeg, prvi na red dolazi onaj sa <b>većim</b> k: drugi još nije stao, njegovo mesto je prazno, i zato je uračunato u praznima.</p>
        <p>Obrnutim redom bi bilo pogrešno. Primer je [5, 0] i [5, 1]. Ako [5, 0] prvi uzme mesto 0, za [5, 1] treba jedno prazno mesto ispred, a ostalo je samo mesto 1, bez praznih ispred. Program bi tražio mesto kog nema.</p>`;

  // ---------- 1. popunjavanje hodanjem ----------
  const fill = {
    id: "prazna_mesta", tab: "1. Prazna mesta", name: "Prazna mesta redom", file: "fill_slots", technique: ["Sorting", "Brute force", "Greedy"], title: "Ostavi ispred sebe tačno k praznih mesta", height: 396,
    time: "O(n²)", space: "O(n)",
    lead: "Ljudi dolaze od najnižeg. Svako prođe kroz red od početka, izbroji k praznih mesta i stane na naredno prazno. Ko jednom stane, više se ne pomera.",
    pro: "Svako mesto je konačno čim se upiše, i ništa se ne pomera", con: "Za svakog se red obilazi od početka, preko već zauzetih mesta",
    why: [["Prednost", "Najlakše se vidi zašto je tačno: prazna mesta su budući viši ljudi."], ["Mana", "Brojanje ide mesto po mesto, a to je tačno ono što stablo iz trećeg rešenja preskače."]],
    frames({ p }) {
      const order = lowFirst(p), n = p.length, slots = p.map(() => null), f = [];
      let looked = 0, tie = false;
      const snap = (o) => f.push({ slots: [...slots], ...o });
      snap({ from: 0, note: "svih mesta je prazno " + n, hl: ["people.sort_unstable_by_key(|p| (p[0], Reverse(p[1])));"], say: `Spisak se uredi od najnižeg. ${new Set(p.map((x) => x[0])).size < n ? "Među jednakima prvo ide onaj sa <b>većim</b> k." : "Jednakih visina ovde nema."} Red je na početku prazan.` });
      order.forEach((i, t) => {
        const [h, k] = p[i], free = range(n).filter((m) => slots[m] == null), at = free[k];
        looked += at + 1;
        const tags = Object.fromEntries(free.slice(0, k).map((m, c) => [m, c + 1])), before = p[order[t - 1]]?.[0] === h;
        if (t < 2 && k) snap({ from: t, cur: i, tags, note: `treba praznih ispred: ${k}`, hl: ["before -= 1;"], say: `Na redu je ${h}, sa k = ${k}. Svi koji tek dolaze su bar toliko visoki, i zauzeće prazna mesta. Zato se broje <b>prazna</b>: ${empties(k)} se preskače.` });
        const past = range(at).filter((m) => slots[m] != null);
        slots[at] = i;
        let say = `${h} staje na mesto ${at}: ispred ${k ? `${plural(k, "ostaje", "ostaju", "ostaje")} ${empties(k)}` : "ne ostaje nijedno prazno mesto"}.`;
        if (past.length) say += ` Preko ${join(past.map((m) => p[slots[m]][0]))} se prelazi bez brojanja, jer ${past.length === 1 ? "je to neko niži" : "su to niži"}.`;
        if (before && !tie) { tie = true; say += ` Prethodni ima istu visinu i veće k, pa ovaj staje ispred njega, na mesto koje mu je ostavljeno.`; }
        snap({ from: t + 1, fresh: at, tags, note: `raspoređeno: ${t + 1}, pregledano mesta: ${looked}`, hl: ["*place = person;"], say });
      });
      snap({ from: n, done: true, answer: slots.map((i) => p[i]), note: `pregledano mesta: ${looked}`, hl: ["pub fn reconstruct_queue"], say: `Red je <b>${list(slots.map((i) => p[i]))}</b>. Pregledano je ${looked} ${plural(looked, "mesto", "mesta", "mesta")} za ${n} ${plural(n, "čoveka", "čoveka", "ljudi")}. Kad je ljudi mnogo, obilazak preko zauzetih mesta postane najveći deo posla.` });
      return f;
    },
    draw(f, { p }) {
      const order = lowFirst(p);
      return [...waiting(p, order.slice(f.from), order, (i) => (i === f.cur ? "active" : "idle"), f.from < p.length ? "čekaju, od najnižeg" : "svi su raspoređeni"), ...line(p, f.slots, (i, m) => (f.done ? "found" : i == null ? "compare" : m === f.fresh ? "active" : "seen"), f.tags), note(382, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Kad se kreće od najnižeg, svako ko još nije stao je bar toliko visok. Dakle, prazno mesto ispred znači „ovde će stati neko koga brojim“, a zauzeto „ovde je neko koga ne brojim“. Uslov „k viših ili jednakih ispred“ postaje „k praznih ispred“, a to se vidi odmah.</p>`],
      ["Zašto je tačno, i zašto je red jedinstven", `
        <p>Posmatraj najnižeg, a među jednakima onog sa najvećim k. Svi ostali koji mu budu ispred su bar toliko visoki i sve ih broji. Zato mora na mesto k; drugog izbora nema.</p>
        <p>Skloni sada njega i njegovo mesto. Preostali ga nisu brojali: viši zato što je nizak, a jednaki zato što im je iza. Ostaje isti zadatak sa jednim čovekom manje, na preostalim mestima. Isti zaključak se ponavlja do kraja, pa je svako mesto iznuđeno. Zato je red samo jedan.</p>`],
      ["Zašto kod istih visina prvo veće k", TIE_LOW],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: svako prođe do svog mesta, a to je u proseku pola reda. Za 2.000 ljudi je to oko dva miliona pogleda. <b>Memorija, O(n)</b> za novi red.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Prazan ${code("Vec")} služi kao znak za slobodno mesto. Pravi čovek uvek ima dva broja, pa zabune nema, a prazan ${code("Vec")} ne zauzima memoriju na heap-u.</li>
        <li><code>*place = person</code> premešta postojeći par, bez kopiranja brojeva.</li>
        <li>${concept("reverse", "Reverse")} u ključu okreće poređenje samo za k, a visina i dalje raste.</li></ul>`],
    ],
  };

  // ---------- 2. umetanje ----------
  const insert = {
    id: "umetanje", tab: "2. Umetanje", name: "Umetanje od najvišeg", file: "insert_tallest", technique: ["Sorting", "Insertion sort", "Greedy"], title: "Prisutni su samo oni koji se broje, pa je mesto baš k", height: 396,
    time: "O(n²)", space: "O(n)",
    lead: "Ljudi dolaze od najvišeg. Svako se umetne na mesto k. Svi iza njega se pomere za jedno, ali njihov broj viših ispred ostaje isti.",
    pro: "Najkraći kod, a pomeranje je jedno kopiranje celog bloka", con: "Kad svi idu na početak, svako umetanje pomera ceo red",
    why: [["Prednost", "Od 20 do 500 ljudi je u merenju najbrže od tri, osim kad svi idu na početak: pomeranje kratkog bloka je jeftinije od hoda kroz stablo."], ["Mana", "Koliko traje zavisi od rasporeda: umetanje na kraj ne pomera nikog, a umetanje na početak sve."]],
    frames({ p }) {
      const order = tallFirst(p), n = p.length, q = [], f = [];
      let moved = 0, tie = false, told = false;
      const snap = (o) => f.push({ q: [...q], ...o });
      snap({ from: 0, note: "red je prazan", hl: ["people.sort_unstable_by_key(|p| (Reverse(p[0]), p[1]));"], say: `Spisak se uredi od najvišeg. ${new Set(p.map((x) => x[0])).size < n ? "Među jednakima prvo ide onaj sa <b>manjim</b> k." : "Jednakih visina ovde nema."}` });
      order.forEach((i, t) => {
        const [h, k] = p[i], push = q.slice(k);
        q.splice(k, 0, i); moved += push.length;
        let say = t === 0 ? `Najviši, ${h}, ima k = 0. Od njega niko nije viši, pa je prvi.` : t < 3 ? `${h} ide na mesto ${k}: u redu su samo oni visoki bar ${h}, a ispred treba baš ${k}.` : `${h} ima k = ${k}, pa ide na mesto ${k}.`;
        if (push.length) say += ` ${join(push.map((x) => p[x][0]))} ${push.length === 1 ? "se pomera" : "se pomeraju"} za jedno.`;
        if (push.length && !told && push.some((x) => p[x][0] > h)) { told = true; say += push.length === 1 ? ` Njegovo k se <b>ne menja</b>, jer je ${h} niže od ${p[push[0]][0]}.` : ` Njihovo k se <b>ne menja</b>, jer ${h} nije više ni od koga u redu, a jednaki sa većim k tek dolaze.`; }
        if (t && p[order[t - 1]][0] === h && !tie) { tie = true; say += ` Prethodni je iste visine i manjeg k, pa je već ispred i uračunat.`; }
        snap({ from: t + 1, fresh: i, push, note: `u redu: ${t + 1}, pomeranja: ${moved}`, hl: ["order.insert(person[1] as usize, i as u32);"], say });
      });
      snap({ from: n, done: true, answer: q.map((i) => p[i]), note: `pomeranja: ${moved}`, hl: ["order.iter().map(take).collect()"], say: `Red je <b>${list(q.map((i) => p[i]))}</b>. Pomeranja je bilo ${moved}, od najviše ${(n * (n - 1)) / 2} mogućih. U kodu se pomeraju samo redni brojevi od 4 bajta, a parovi se na kraju uzmu tim redom.` });
      return f;
    },
    draw(f, { p }) {
      const order = tallFirst(p), slots = range(p.length).map((m) => f.q[m] ?? null);
      return [...waiting(p, order.slice(f.from), order, () => "idle", f.from < p.length ? "čekaju, od najvišeg" : "svi su raspoređeni"), ...line(p, slots, (i) => (f.done ? "found" : i === f.fresh ? "active" : f.push?.includes(i) ? "compare" : "seen")), note(382, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Obrnut smer od prethodnog rešenja. Kad se kreće od najvišeg, u redu su samo oni koji su bar toliko visoki, dakle baš oni koje novi broji. Mesto sa k ljudi ispred je onda mesto k, i nema šta da se traži.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog umetanja važi: svako u redu ima ispred sebe tačno onoliko viših ili jednakih koliko mu piše.</p>
        <ul><li><b>Za novog</b> važi jer staje na mesto k, a svi ispred su bar toliko visoki.</li>
        <li><b>Za one ispred njega</b> se ništa nije promenilo.</li>
        <li><b>Za one iza njega</b> je ispred došao još jedan, ali niži, pa ga ne broje. Jednak ne može da dođe ispred: među jednakima raste k, pa novi ide iza.</li></ul>
        <p>Kad uđu svi, uslov važi za ceo red, a to je ono što se traži.</p>`],
      ["Zašto visina opada, a k raste", `
        <p><b>Visina mora da opada.</b> Kad bi nizak došao pre visokog, visok bi se kasnije umetnuo ispred i pokvario mu broj. Primer: prvo [1, 0], pa [2, 0]. Drugi se umetne na početak, i ispred visine 1 sada stoji neko viši, a piše nula.</p>
        <p><b>Kod istih visina k mora da raste.</b> U početnom primeru su posle visina 7, 7 i 6 na redu dvojica od 5. Ako [5, 2] uđe prvi, staje na mesto 2. Zatim [5, 0] ide na početak i pomeri ga na mesto 3, pa su ispred trojica koja broji, umesto dvojice. Pravim redom [5, 0] je već tu, i mesto 2 ga uračunava.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju, kad svako ide na početak: n · (n − 1) / 2 pomeranja, za 2.000 ljudi oko dva miliona. Ali ${concept("vec-insert", "Vec::insert")} ne pomera jednog po jednog. Ceo blok premesti jednim kopiranjem, po mnogo bajtova odjednom. Zato je kvadratna složenost ovde dugo neprimetna.</p>
        <p><b>Memorija, O(n)</b>: spisak rednih brojeva i novi red.</p>`],
      ["Zašto se umeću redni brojevi, a ne parovi", `
        <p>Prirodno je umetati same parove: ${code("queue.insert(k, person)")}. Par je ovde ${code("Vec<i32>")}, a njegov zapis je 24 bajta: adresa, dužina i kapacitet. Redni broj ${code("u32")} je 4 bajta, pa svako pomeranje premešta šest puta manje. Brojke za oba oblika su u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-take", "mem::take")} uzme par iz spiska i na njegovom mestu ostavi prazan ${code("Vec")}. Svaki se uzima tačno jednom, pa se ništa ne kopira.</li>
        <li>${concept("with-capacity", "with_capacity")} zauzme mesto za ceo red, pa umetanje nikad ne seli niz.</li></ul>`],
    ],
  };

  // ---------- 3. Fenwick tree ----------
  const low = (i) => i & -i;
  const sizeOf = (n) => { let s = 1; while (s < n) s *= 2; return s; };
  const TREE = 368, RH = 30;
  const fenwick = {
    id: "fenwick", tab: "3. Fenwick tree", name: "Fenwick tree", file: "fenwick", best: true, technique: ["Fenwick tree", "Sorting", "Greedy"], title: "Blok sa premalo praznih se preskoči odjednom", height: 498,
    time: "O(n log n)", space: "O(n)",
    lead: "Isti redosled kao kod praznih mesta. Broj praznih se pamti po blokovima od 1, 2, 4… mesta, pa se do mesta sa k praznih ispred stiže u log n skokova, umesto hodanjem.",
    pro: "Najbolja složenost, a vreme zavisi od rasporeda manje nego kod umetanja", con: "Za kratak red, i kad skoro svi idu na kraj, umetanje je najčešće brže",
    why: [["Zašto je izabrano", "Jedino ima O(n log n), a za najveći dozvoljen red je u najgorem merenom rasporedu brže od umetanja."], ["Ključ", "Isti prolaz kroz stablo i nađe mesto i skine ga sa spiska slobodnih."]],
    frames({ p }) {
      const order = lowFirst(p), n = p.length, size = sizeOf(n), slots = p.map(() => null), free = range(size).map(low), f = [];
      let steps = 0;
      const snap = (o) => f.push({ slots: [...slots], free: [...free], ...o });
      const first = n > 1 ? `Najveći pokriva mesta od 0 do ${size / 2 - 1}, i zasad su sva prazna.` : "Za jednog čoveka blokova nema.";
      snap({ from: 0, note: "u svakom bloku: koliko je praznih mesta", hl: ["let mut free: Vec<i32> = (0..size as i32).map(|i| i & -i).collect();"], say: `Redosled je isti: od najnižeg, a među jednakima prvo veće k. Ispod reda su blokovi, i u svakom piše koliko praznih mesta pokriva. ${first}` });
      order.forEach((i, t) => {
        const [h, k] = p[i], path = {}, seen = [];
        let place = 0, before = k;
        for (let step = size / 2; step >= 1; step /= 2) {
          const b = place + step, c = free[b]; steps++;
          const skip = c <= before, from = place;
          if (skip) { before -= c; place += step; path[b] = "seen"; } else { free[b]--; path[b] = "active"; }
          const zone = `${from}${step > 1 ? `–${b - 1}` : ""}`;
          seen.push(skip ? `u ${zone} je praznih ${c}, preskače se` : `u ${zone} ih je bilo ${c}, ulazi se`);
          if (t < 2) snap({ from: t, cur: i, path: { ...path }, note: `skok ${step}, još praznih ispred: ${before}`, hl: skip ? ["before -= *count;", "place += step;"] : ["*count -= 1;"], say: `${step === size / 2 ? `Na redu je ${h}, sa k = ${k}. ` : ""}Blok ${zone} ${skip ? `ima ${empties(c)}, a ispred ih treba ${before + c}. Ceo blok je ispred traženog mesta, pa se <b>preskače</b>. ${before ? `Ostaje da se nađe još ${before}.` : "Sada su nađena sva."}` : `ima ${empties(c)}, a ispred ih treba još ${before}. Mesto je dakle <b>unutra</b>. Pošto će upravo biti zauzeto, broj se odmah smanji na ${c - 1}.`}` });
        }
        slots[place] = i;
        snap({ from: t + 1, fresh: place, path, note: `mesto ${place}, skokova do sada: ${steps}`, hl: ["queue[place] = person;"], say: t < 2 ? `Skokova više nema, i ${h} staje na mesto ${place}. ${n > 1 ? "Umanjeni su tačno oni blokovi koji ga pokrivaju." : ""}` : `${h}, k = ${k}: ${seen.join("; ")}. Mesto je ${place}.` });
      });
      snap({ from: n, done: true, answer: slots.map((i) => p[i]), path: {}, note: `skokova ukupno: ${steps}`, hl: ["pub fn reconstruct_queue"], say: `Red je <b>${list(slots.map((i) => p[i]))}</b>. Za svakog ${plural(steps / n, "je bio", "su bila", "je bilo")} ${steps / n} ${plural(steps / n, "skok", "skoka", "skokova")}, ma gde da je mesto. Za 2.000 ljudi ih je 11, a hodanjem bi bilo i do 2.000 pogleda.` });
      return f;
    },
    draw(f, { p }) {
      const order = lowFirst(p), n = p.length, size = sizeOf(n), m = [...waiting(p, order.slice(f.from), order, (i) => (i === f.cur ? "active" : "idle"), f.from < n ? "čekaju, od najnižeg" : "svi su raspoređeni"), ...line(p, f.slots, (i, at) => (f.done ? "found" : at === f.fresh ? "active" : "seen"), {}, size)];
      let row = 0;
      for (let step = size / 2; step >= 1; step /= 2, row++) for (let b = step; b < size; b += 2 * step) {
        const x = X(b - step, size);
        m.push(mark.cell("t" + b, x, TREE + row * RH, X(b - 1, size) + CW - x, 24, f.free[b], { size: 14, state: f.path?.[b] === "seen" ? "compare" : f.path?.[b] ?? (b - step >= n ? "dim" : "idle") }));
      }
      return [...m, note(484, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Rešenje sa praznim mestima gubi vreme na jednom pitanju: gde je mesto ispred kog je tačno k praznih? ${concept("fenvikovo-stablo", "Fenwick tree")} čuva broj praznih po blokovima. Ako ceo blok nema dovoljno praznih, preskoči se jednim poređenjem.</p>`],
      ["Kako izgledaju blokovi", `
        <p>Polje ${code("free[i]")} pokriva onoliko mesta koliko iznosi najniži uključen bit broja i, i to ona neposredno pre mesta i. Zato ${code("free[4]")} pokriva mesta 0–3, ${code("free[6]")} mesta 4 i 5, a ${code("free[5]")} samo mesto 4. Na početku je sve prazno, pa je početna vrednost baš veličina bloka, ${code("i & -i")}.</p>`],
      ["Zašto silazak nađe pravo mesto", `
        <p>U svakom trenutku važi: ispred mesta ${code("place")} je tačno k − ${code("before")} praznih, a traženo mesto je među narednih ${code("2 · step")}. Gleda se prva polovina tog dela.</p>
        <ul><li>Ima ih najviše ${code("before")}: prazno mesto sa rednim brojem k (od nule) nije u njoj. Preskače se, i ti prazni se odbiju.</li>
        <li>Ima ih više: mesto je u njoj, i ostaje se gde jeste.</li></ul>
        <p>Posle poslednjeg skoka ostaje jedno jedino mesto. Ono mora da bude prazno, jer se preskače i svaki blok sa nula praznih: uslov je ${code("<=")}, a ne ${code("<")}. Sa strogim poređenjem bi čovek sa k = 0 stao na zauzeto mesto.</p>`],
      ["Zašto se usput sme i smanjivati", `
        <p>Obično se mesto prvo nađe, pa se drugim prolazom izbaci iz svih blokova koji ga pokrivaju. Ovde su to isti blokovi. Silazak pogleda po jedan blok svake veličine; preskočeni završavaju pre traženog mesta, a svi u koje se uđe ga sadrže. Drugih blokova sa tim mestom nema: za svaku veličinu ga pokriva najviše jedan, i baš taj je pogledan. Pretraga i izmena su zato jedan prolaz.</p>`],
      ["Zašto kod istih visina prvo veće k", TIE_LOW],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: sortiranje, i log n skokova po čoveku. <b>Memorija, O(n)</b>: jedan broj po mestu, i novi red. Dužina stabla se zaokruži na stepen dvojke, za 2.000 ljudi na 2.048. Mesta preko kraja reda se nikad ne dodele, jer do svakog traženog uvek ima dovoljno praznih pre kraja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("next_power_of_two()")} daje najmanji stepen dvojke koji nije manji od n. Zato ${code("place + step")} nikad ne izlazi iz niza.</li>
        <li>${code("let count = &mut free[place + step]")} uzme polje jednom, a zatim se kroz istu vezu i čita i smanjuje.</li>
        <li>Polje 0 postoji zbog računa, ali se nikad ne čita: najmanji skok je 1.</li></ul>`],
    ],
  };

  LC.start({
    number: 406, title: "Queue Reconstruction by Height", difficulty: "Srednje", url: "https://leetcode.com/problems/queue-reconstruction-by-height/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "samo vežba: red se u stvarnim programima čuva neposredno ili se uređuje po ključu; ne obnavlja se iz broja viših ispred",
      summary: "Sastavi red ljudi ako svako zna svoju visinu i koliko je bar toliko visokih stajalo ispred.",
      topics: ["Array", "Sorting"],
      techniques: ["Brute force", "Fenwick tree", "Greedy", "Insertion sort", "Sorting"],
      structures: ["Fenwick tree", "Vec"],
      rust: ["mem::take", "Reverse", "sort_unstable_by_key", "Vec::insert", "with_capacity"],
    },
    input: {
      fields: [{ id: "p", label: "parovi h k", size: 40 }],
      presets: [
        { label: "LeetCode 1: iste visine", values: { p: "7 0, 4 4, 7 1, 5 0, 6 1, 5 2" } },
        { label: "LeetCode 2", values: { p: "6 0, 5 0, 4 0, 3 2, 2 2, 1 4" } },
        { label: "Najgore za umetanje: svi na početak", values: { p: "3 0, 1 0, 6 0, 2 0, 5 0, 4 0" } },
        { label: "Najbolje za umetanje: svi na kraj", values: { p: "3 3, 1 5, 6 0, 2 4, 5 1, 4 2" } },
        { label: "Svi isti", values: { p: "5 2, 5 0, 5 3, 5 1" } },
        { label: "Jedan čovek", values: { p: "9 0" } },
      ],
      parse(q) {
        const p = q.p.replace(/[[\]]/g, " ").split(/[,;]/).map((s) => s.trim()).filter(Boolean).map((s) => {
          if (!/^\d{1,2}\s+\d$/.test(s)) throw new Error("parovi: svaki je visina od 0 do 99, razmak, pa k; između parova ide zarez.");
          return s.split(/\s+/).map(Number);
        });
        if (!p.length || p.length > MAX_N) throw new Error(`parovi: za prikaz treba od 1 do ${MAX_N} ljudi.`);
        if (!solve(p)) throw new Error("parovi: nijedan red ne odgovara ovim brojevima, a zadatak garantuje da postoji.");
        return { p };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), n = 1 + pick(MAX_N), top = [2, 5, 100][pick(3)], hs = range(n).map(() => pick(top)), c = counts(hs), p = hs.map((h, i) => [h, c[i]]);
        for (let i = n - 1; i > 0; i--) { const j = pick(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
        return { p };
      },
      /** Po definiciji: isti ljudi, i svako k se slaže sa prebrojanim. */
      valid({ p }, ans) {
        const c = counts(ans.map(([h]) => h)), same = (a) => a.map(String).sort().join("|");
        return same(p) === same(ans) && ans.every(([, k], i) => k === c[i]);
      },
    },
    scenes: [task, fill, insert, fenwick],
    compare: {
      nLabel: "broj ljudi",
      layouts: [["random", "nasumične visine"], ["rising", "od najnižeg ka najvišem"], ["falling", "od najvišeg ka najnižem"], ["equal", "deset različitih visina"]],
      race: [5, 20, 100],
      benchNote: "Medijana 15 merenja, a za 20.000 i 100.000 ljudi medijana 5, <code>cargo run --release</code>, Intel i7-3930K. Zadatak dozvoljava do 2.000 ljudi; veće je mereno samo da se vidi gde se redosled menja. Spisak je uvek ispreturan, a naziv rasporeda kaže kako ljudi stoje u traženom redu. U vreme ulazi i oslobađanje ulaza. Prazna mesta iznad 2.000 ljudi nisu merena.",
      verdictTitle: "Izabrano: Fenwick tree",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const kinds = { random: "nasumično", rising: "od najnižeg", falling: "od najvišeg", equal: "deset visina" }, names = { fill_slots: "prazna mesta", insert_tallest: "umetanje" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r.n <= 2000).flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.fenwick * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.fenwick)}`)));
        const N = 2000, all = Object.keys(kinds).map((l) => at(l, N)), span = (k) => `${t(Math.min(...all.map((r) => r[k])))} do ${t(Math.max(...all.map((r) => r[k])))}`;
        const r = at("random", N), u = at("rising", N), d = at("falling", N), big = at("random", 100000);
        return `<p>Jedino ima O(n log n). Za najveći dozvoljen red, 2.000 ljudi, traje od ${span("fenwick")}, zavisno od rasporeda. Umetanje na istim ulazima ide od ${span("insert_tallest")}.</p>
        <ul><li><b>Zašto ne umetanje:</b> zavisi od toga gde se umeće. Kad svi idu na početak, za 2.000 ljudi traži ${t(u.insert_tallest)} prema ${t(u.fenwick)}; na nasumičnim visinama ${t(r.insert_tallest)} prema ${t(r.fenwick)}. Kad svi idu na kraj, umetanje je bolje: ${t(d.insert_tallest)} prema ${t(d.fenwick)}.</li>
        <li><b>Šta bude dalje:</b> za 100.000 nasumičnih ljudi umetanje traje ${t(big.insert_tallest)}, a stablo ${t(big.fenwick)}, dakle ${x(big.insert_tallest, big.fenwick)} puta manje. To je van granica zadatka.</li>
        <li><b>Zašto ne prazna mesta:</b> za 2.000 nasumičnih ljudi ${t(r.fill_slots)}, ${x(r.fill_slots, r.fenwick)} puta sporije.</li>
        <li><b>Umetanje celih parova</b> umesto rednih brojeva, za 2.000 nasumičnih ljudi: ${t(r.insert_people)} prema ${t(r.insert_tallest)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %, do 2.000 ljudi: ${loses.length ? `${loses.join("; ")}.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Dva smera, isti red", `
          <table><thead><tr><th>rešenje</th><th>ko dolazi prvi</th><th>jednaki</th><th>mesto</th><th>šta košta</th></tr></thead><tbody>
          <tr><td>prazna mesta</td><td>najniži</td><td>veće k</td><td>konačno odmah</td><td>brojanje praznih</td></tr>
          <tr><td>umetanje</td><td>najviši</td><td>manje k</td><td>pomera se kasnije</td><td>pomeranje ostalih</td></tr>
          <tr><td>Fenwick tree</td><td>najniži</td><td>veće k</td><td>konačno odmah</td><td>log n skokova</td></tr></tbody></table>
          <p>Drugi redosled je tačno prvi, pročitan unazad. Zato se i smer kod jednakih okreće zajedno sa smerom visina.</p>`],
        ["Zašto kvadratno rešenje dugo drži korak", `
          <p>Umetanje i prazna mesta imaju istu složenost, a u merenju su daleko jedno od drugog. Prazna mesta se gledaju jedno po jedno, i svako traži odluku: zauzeto ili prazno. Pomeranje bloka nema odluka, nego kopira komad memorije. Za 2.000 ljudi je ceo spisak rednih brojeva 8.000 bajtova i staje u najbliži keš procesora.</p>
          <p>Zato je ovde razlika između umetanja i stabla do 2.000 ljudi najčešće mala. Jasna postane tek kod desetina hiljada.</p>`],
        ["Kada koje", `
          <ul><li><b>Do nekoliko stotina ljudi:</b> umetanje. Najmanje koda, a u merenju je na većini rasporeda ispred stabla ili uz njega.</li>
          <li><b>Veličina nije ograničena, ili raspored može da bude nepovoljan:</b> stablo.</li>
          <li><b>Objašnjavanje na papiru:</b> prazna mesta, jer se tu najlakše vidi zašto je red jedinstven.</li></ul>`],
        ["Isti oblik na drugim mestima", `
          <p>Pitanje „koje je k-to slobodno mesto“ rešava i dodelu sedišta ili brojeva kad ne odgovara baš prvi slobodan. Obrnuto pitanje, koliko je manjih posle svakog broja, je zadatak ${problem("0315", "count_of_smaller_numbers_after_self", "Count of Smaller Numbers After Self")}. Tamo se iz reda računaju brojevi, a ovde iz brojeva red.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Segment tree.</b> Isti silazak: levo ako ima dovoljno praznih, inače desno. Zauzima dvostruko više brojeva, a ovde ne donosi ništa preko Fenwick tree-a.</li>
          <li><b>Umetanje u blokove</b> od oko √n ljudi. Svako umetanje pomera samo jedan blok, pa je složenost O(n√n). Vredi kad se stablo ne želi, a red je dugačak.</li>
          <li><b>Slobodna mesta kao bitovi.</b> Praznih u 64 mesta ima onoliko koliko i jedinica u jednom broju, pa se preskače po 64 mesta. I dalje je O(n²), sa malim činiocem. Nije mereno.</li>
          <li><b>Isprobavanje svih redosleda.</b> Za deset ljudi ih je više od tri miliona.</li></ul>`],
      ],
    },
  });
})();
