// Same Tree: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const pairsOf = (n) => `${n} ${plural(n, "par", "para", "parova")}`;
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const size = (t) => LC.tree.inorder(t).length;
  const show = (n) => (n ? n.val : "prazno");

  // ---------- zajedničko crtanje ----------
  const TOP = 96, DY = 58;
  const SIDE = { p: { key: "p", x: 190, y: TOP, width: 290, dx: 48, dy: DY }, q: { key: "q", x: 570, y: TOP, width: 290, dx: 48, dy: DY } };
  const counter = (t) => mark.text("count", W / 2, 26, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, x, y, t) => mark.text("l" + key, x, y, t, { cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 15 })] : []);
  /**
   * Oba stabla. `f.seen` i `f.now` su putevi od korena ("" je koren, "L" levo dete, "LR" desno od levog), isti za oba
   * stabla. Prazno mesto se crta samo dok je na redu.
   */
  function trees(f, input) {
    const m = [];
    for (const side of ["p", "q"]) {
      const root = input[side], where = SIDE[side], paths = new Map(), spots = LC.tree.place(root, where);
      (function walk(n, path) { if (n) { paths.set(n.id, path); walk(n.left, path + "L"); walk(n.right, path + "R"); } })(root, "");
      const now = f.now ?? [];
      m.push(mark.text("name" + side, where.x, 60, side, { anchor: "middle", cls: "strong", size: 17 }));
      m.push(...LC.tree.marks(root, { ...where, size: 34, look: (n) => {
        const path = paths.get(n.id);
        return { state: f.done && f.answer ? "found" : now.includes(path) ? (f.bad?.includes(path) ? "compare" : "active") : f.seen?.includes(path) ? "seen" : "idle" };
      } }));
      const step = Math.min(where.dx, spots.size > 1 ? where.width / (spots.size - 1) : where.dx), half = Math.min(24, step / 2);
      const byPath = new Map([...spots].map(([id, s]) => [paths.get(id), s]));
      for (const path of now) {
        if (byPath.has(path)) continue;
        const up = byPath.get(path.slice(0, -1));
        if (path && !up) continue;
        const x = up ? up.x + (path.endsWith("L") ? -half : half) : where.x, y = up ? up.y + DY - 8 : TOP;
        if (up) m.push(mark.link(`${side}g${path}`, up.x + (x - up.x) * 0.4, up.y + 19, x, y - 12, { state: "ghost" }));
        m.push(mark.cell(`${side}v${path}`, x - 11, y - 11, 22, 22, "–", { size: 13, round: true, state: f.bad?.includes(path) ? "compare" : "ghost" }));
      }
    }
    return m;
  }
  /** Mesto u stablu rečima, iz puta. */
  const where = (path) => (path === "" ? "koren" : path.length === 1 ? `${path === "L" ? "levo" : "desno"} dete korena` : `mesto ${[...path].map((c) => (c === "L" ? "levo" : "desno")).join(", ")}`);
  const verdictOf = (ok) => (ok ? "Stabla su ista." : "Stabla nisu ista.");
  const equal = (a, b) => (!a || !b ? !a && !b : a.val === b.val && equal(a.left, b.left) && equal(a.right, b.right));
  /** Zašto par nije isti, rečima. */
  const differ = (a, b) => (a && b ? `${a.val} i ${b.val} nisu isti broj` : `čvor ${show(a || b)} postoji samo u stablu ${a ? "p" : "q"}`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 400, fromLeft: true,
    lead: "Data su dva binarna stabla, <code>p</code> i <code>q</code>. Odgovori da li su ista: isti oblik, i iste vrednosti na istim mestima.",
    frames(input) {
      const { p, q } = input, a = size(p), b = size(q), f = [];
      f.push({ say: `Stablo p ima ${nodesOf(a)}, a q ${nodesOf(b)}. Uporedi ih prvo pogledom: ${a !== b ? "broj čvorova se razlikuje, pa ne mogu biti ista." : "da li su ista?"}` });
      const vals = (t) => { const out = []; (function go(n) { if (n) { out.push(n.val); go(n.left); go(n.right); } })(t); return out.join(", "); };
      const ok = equal(p, q);
      if (!ok && a && vals(p) === vals(q)) f.push({ text: `${vals(p)}`, say: `Ako se vrednosti prepišu redom, prvo čvor, pa levo, pa desno, oba stabla daju isti niz: ${code(vals(p))}. To <b>nije dovoljno</b>, jer se iz niza ne vidi oblik.` });
      let diff = null;
      (function go(x, y, path) { if (diff || (!x && !y)) return; if (!x || !y || x.val !== y.val) { diff = { path, text: differ(x, y) }; return; } go(x.left, y.left, path + "L"); go(x.right, y.right, path + "R"); })(p, q, "");
      if (diff) f.push({ now: [diff.path], bad: [diff.path], text: diff.text, say: `Razlika je na jednom mestu (${where(diff.path)}): ${diff.text}. Jedna razlika je dovoljna.` });
      f.push({ now: diff ? [diff.path] : [], bad: diff ? [diff.path] : [], done: true, answer: ok, text: ok ? "true" : "false", say: ok ? `${a ? "Svaki čvor ima svog para na istom mestu, sa istom vrednošću." : "Oba stabla su prazna, a dva prazna stabla su ista."} Odgovor je ${code("true")}.` : `Odgovor je ${code("false")}.` });
      return f;
    },
    draw: (f, input) => [counter("da li su ista?"), ...trees(f, input), ...formula(385, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli da se jedno stablo prepiše na providan papir i stavi preko drugog, koren na koren. Ista su samo ako se poklopi sve: svaki krug na svoj krug, i svaki broj na svoj broj.</p>
        <p>Primeri sa LeetCode-a, u zapisu po nivoima:</p>
        <pre>[1, 2, 3]   i  [1, 2, 3]       ->  true
[1, 2]      i  [1, null, 2]    ->  false
[1, 2, 1]   i  [1, 1, 2]       ->  false</pre>
        <p>O samoj strukturi piše na stranici ${concept("binarno-stablo", "Binarno stablo")}.</p>`],
      ["Zašto vrednosti nisu dovoljne", `
        <p>U drugom primeru oba stabla imaju iste vrednosti, 1 i 2. U prvom je 2 levo dete, a u drugom desno. U binarnom stablu su levo i desno dve različite stvari, čak i kad dete postoji samo jedno.</p>
        <p>Zato svako rešenje mora da gleda i <b>prazna mesta</b>. Prazno mesto naspram čvora je razlika isto kao i dva različita broja.</p>`],
      ["Četiri slučaja", `
        <p>Kad se uporede dva mesta, moguće je samo ovo:</p>
        <table><thead><tr><th>p</th><th>q</th><th>šta dalje</th></tr></thead><tbody>
        <tr><td>prazno</td><td>prazno</td><td>isto, i ispod nema ničega</td></tr>
        <tr><td>čvor</td><td>prazno</td><td>različito, kraj</td></tr>
        <tr><td>prazno</td><td>čvor</td><td>različito, kraj</td></tr>
        <tr><td>čvor</td><td>čvor</td><td>uporedi vrednosti, pa oba para dece</td></tr></tbody></table>`],
      ["Zamke", `
        <ul><li><b>Prazno stablo.</b> Oba smeju da budu prazna, i tada je odgovor ${code("true")}.</li>
        <li><b>Samo jedno prazno.</b> Kod koji čita vrednost pre te provere prekida program.</li>
        <li><b>Ogledalo.</b> Levo se poredi sa levim, a ne sa desnim. Treći primer ima iste vrednosti, samo sa zamenjenim stranama, i odgovor je ${code("false")}.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Svako stablo ima od 0 do 100 čvorova.</li>
        <li>Vrednosti su od −10.000 do 10.000 i smeju da se ponavljaju.</li>
        <li>Stablo ne mora da bude uravnoteženo. U najgorem slučaju je lanac dubine 100.</li></ul>`],
    ],
  };

  // ---------- 1. zapis u tekst ----------
  const text = {
    id: "zapis", tab: "1. Zapis u tekst", name: "Zapis u tekst", file: "as_text", title: "Opiši oba stabla, pa uporedi opise", height: 430, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Svako stablo se prevede u tekst iz kog se vidi i oblik. Posle toga je dovoljno obično poređenje dva teksta.",
    pro: "Stabla se obrađuju jedno po jedno, pa nema uporednog kretanja", con: "Zapisuje oba stabla do kraja, i kad se razlikuju već u korenu",
    why: [["Prednost", "Zapis može da se sačuva i uporedi sa mnogo drugih stabala."], ["Mana", "Pretvaranje brojeva u tekst je skuplje od njihovog poređenja."]],
    frames({ p, q }) {
      const f = [], out = { p: "", q: "" };
      const snap = (o) => f.push({ ...out, ...o });
      let first = true, firstEmpty = true;
      for (const side of ["p", "q"]) {
        const root = side === "p" ? p : q, seen = [];
        if (!root) { out[side] = "#"; snap({ side, now: [""], seen: [], hl: ["out.push('#');"], say: `Stablo ${side} je prazno, pa je ceo zapis jedan znak ${code("#")}.` }); continue; }
        (function go(n, path) {
          if (!n) return;
          out[side] += `${n.val},`;
          // Prazna mesta koja dolaze odmah iza ovog čvora idu u isti kadar.
          const bare = !n.left ? (!n.right ? "##" : "#") : "";
          out[side] += bare;
          seen.push(path);
          snap({ side, now: [path], seen: [...seen], hl: bare ? ["write!(out, \"{},\", node.val).unwrap();", "out.push('#');"] : ["write!(out, \"{},\", node.val).unwrap();"], say: `${first ? `Zapis stabla ${side} kreće od korena. Prvo ide vrednost, pa zarez, pa levi deo, pa desni. ` : side === "q" && path === "" ? "Sada isto za stablo q, od početka. " : ""}${bare ? `Upisuje se ${n.val}${bare === "##" ? ", a pošto dece nema, iza njega dva znaka <code>#</code>" : ", a za prazno levo mesto <code>#</code>"}.${firstEmpty ? " Taj znak čuva oblik: bez njega se ne bi znalo na kojoj je strani dete." : ""}` : `Upisuje se ${n.val}, pa se prelazi na njegov levi deo.`}` });
          first = false; if (bare) firstEmpty = false;
          go(n.left, path + "L");
          go(n.right, path + "R");
          if (n.left && !n.right) { out[side] += "#"; snap({ side, now: [path + "R"], seen: [...seen], hl: ["describe(&node.right, out);"], say: `Levi deo čvora ${n.val} je zapisan, a desno je prazno, pa ide još jedan ${code("#")}.` }); }
        })(root, "");
      }
      const ok = out.p === out.q;
      let i = 0;
      while (i < out.p.length && out.p[i] === out.q[i]) i++;
      snap({ done: true, answer: ok, diff: ok ? null : i, hl: ["first == second"], say: ok ? `Oba zapisa su ista, znak po znak, pa su ista i stabla. Odgovor je ${code("true")}.` : `Zapisi se prvi put razlikuju na ${i + 1}. znaku: ${code(out.p[i] ?? "kraj")} prema ${code(out.q[i] ?? "kraj")}. Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, input) {
      const m = [counter(f.done ? "uporedi zapise" : `zapisuje se ${f.side}`)], hide = f.side === "p" ? "q" : "p";
      const marks = trees({ ...f, now: f.done ? [] : f.now, seen: f.done ? [] : f.seen }, input);
      // Stablo koje nije na redu ostaje mirno: putevi važe samo za ono koje se zapisuje.
      for (const x of marks) m.push(!f.done && x.type === "cell" && x.key.startsWith(hide) && x.key[1] !== "v" ? { ...x, state: f.side === "q" ? "seen" : "idle" } : x);
      const out = m.filter((x) => f.done || !new RegExp(`^${hide}[vg]`).test(x.key));
      for (const [k, side] of ["p", "q"].entries()) {
        const t = f[side], y = 372 + k * 30;
        out.push(label("t" + side, 24, y, side));
        if (f.diff == null) { if (t) out.push(mark.text("t" + side, 48, y, t, { cls: "strong", size: 14 })); } else {
          out.push(mark.text("t" + side, 48, y, t.slice(0, f.diff), { cls: "strong", size: 14 }));
          out.push(mark.cell("d" + side, 48 + f.diff * 8.45, y - 15, 14, 20, t[f.diff] ?? "", { size: 14, state: "compare" }));
          out.push(mark.text("r" + side, 66 + f.diff * 8.45, y, t.slice(f.diff + 1), { cls: "strong", size: 14 }));
        }
      }
      return out;
    },
    article: [
      ["Ideja", `
        <p>Poređenje dva teksta je gotova operacija. Ako se svako stablo prevede u tekst tako da ista stabla uvek daju isti tekst, a različita uvek različit, zadatak je rešen. Takav prevod je ${concept("kanonski-oblik", "kanonski oblik")}.</p>
        <p>Redosled je: čvor, levi deo, desni deo. Prazno mesto je znak ${code("#")}. Na primer, ${code("[1, 2]")} daje ${code("1,2,###")}, a ${code("[1, null, 2]")} daje ${code("1,#2,##")}.</p>`],
      ["Zašto su prazna mesta neophodna", `
        <p>Bez znaka ${code("#")} oba primera iznad bi dala ${code("1,2,")}. Sam redosled čvorova ne određuje oblik. Sa oznakama za prazna mesta određuje: ko čita zapis, uvek zna da li sledi čvor ili kraj grane, pa može da ponovo napravi isto stablo.</p>`],
      ["Zašto je potreban zarez", `
        <p>Vrednosti nemaju istu dužinu. Bez zareza bi 1 pa 12 i 11 pa 2 dali isti tekst, ${code("112")}. Zato svaku vrednost mora da prati znak koji se ne pojavljuje u broju. Test ${code("digits_do_not_run_together")} proverava baš taj slučaj.</p>`],
      ["Zašto je tačno", `
        <p>Ista stabla se zapisuju istim redom, pa daju isti tekst. U drugom smeru, iz teksta se stablo može jednoznačno vratiti: prvi broj je koren, pa sledi ceo zapis levog dela, pa desnog. Iz istog teksta dakle nastaje isto stablo, i dva različita ne mogu da dele zapis.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor i svako prazno mesto upišu se jednom. Stablo od 100 čvorova ima 101 prazno mesto. Vrednost ima najviše šest znakova.</p>
        <p><b>Memorija, O(n)</b> za dva teksta. Dobrog slučaja nema: zapis se pravi do kraja i kad su koreni različiti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("write!")} dopisuje u postojeći ${code("String")}, pa se za svaki broj ne pravi novi. Za to je potrebno ${code("use std::fmt::Write")}. Vidi ${concept("format", "format!")}.</li>
        <li>${code("write!")} u tekst nikad ne vraća grešku, pa je ${code("unwrap")} bezbedan.</li>
        <li>${code("let Some(node) = tree else")} reši prazno mesto odmah, i ostatak funkcije ne mora da bude uvučen. Vidi ${concept("let-else", "let else")}.</li></ul>`],
    ],
  };

  // ---------- 2. nivo po nivo ----------
  const levels = {
    id: "nivoi", tab: "2. Nivo po nivo", name: "Nivo po nivo", file: "level_by_level", title: "Ceo red odjednom", height: 430, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Uporede se koreni, pa svi čvorovi na prvom nivou, pa na drugom. Čim se neki nivo razlikuje, posao je gotov.",
    pro: "Razlika blizu korena se nađe pre nego što se siđe duboko", con: "Za svaki nivo pravi četiri nova niza",
    why: [["Prednost", "Ne zavisi od dubine stabla, pa lanac nije opasan."], ["Mana", "U memoriji je ceo nivo, a najširi može da bude pola stabla."]],
    frames({ p, q }) {
      const f = [], seen = [];
      let a = [[p, ""]], b = [[q, ""]], depth = 0;
      for (;;) {
        const va = a.map(([n]) => n?.val ?? null), vb = b.map(([n]) => n?.val ?? null), paths = a.map(([, x]) => x);
        const bad = paths.filter((_, i) => va[i] !== vb[i]), ok = !bad.length;
        const at = { depth, va, vb, now: paths, seen: [...seen] };
        if (!ok) {
          const i = paths.indexOf(bad[0]);
          f.push({ ...at, bad, hl: ["if values(&left) != values(&right) {"], say: `${depth}. nivo: redovi se razlikuju na ${i + 1}. mestu, ${va[i] ?? "prazno"} prema ${vb[i] ?? "prazno"}.${va[i] == null || vb[i] == null ? " Prazno mesto je u nizu <code>None</code>, pa se razlika u obliku vidi isto kao razlika u broju." : ""}` });
          f.push({ ...at, bad, done: true, answer: false, hl: ["return false;"], say: `Dublji nivoi se ni ne gledaju. Odgovor je ${code("false")}.` });
          return f;
        }
        f.push({ ...at, hl: ["if values(&left) != values(&right) {"], say: depth === 0 ? `Nulti nivo je samo koren. ${p ? `U oba stabla je ${va[0]}.` : "U oba stabla je prazan."}` : `${depth}. nivo ima ${paths.length} ${plural(paths.length, "mesto", "mesta", "mesta")}, računajući i prazna. Svako je isto u oba stabla.` });
        seen.push(...paths);
        const below = (level) => level.flatMap(([n, x]) => (n ? [[n.left, x + "L"], [n.right, x + "R"]] : []));
        a = below(a); b = below(b);
        if (!a.length) { f.push({ depth, va: [], vb: [], now: [], seen: [...seen], done: true, answer: true, hl: ["while !left.is_empty() {"], say: `Na ovom nivou nema nijednog čvora, pa ispod njega nema ničega. Petlja staje, i odgovor je ${code("true")}.` }); return f; }
        depth++;
        f.push({ depth, va: a.map(([n]) => n?.val ?? null), vb: b.map(([n]) => n?.val ?? null), now: [], seen: [...seen], hl: ["(left, right) = (below(&left), below(&right));"], say: depth === 1 ? `Silazi se za jedan nivo. Svaki čvor daje dva mesta, levo i desno, i prazna se zadržavaju.` : `Sledeći nivo. Prazna mesta nemaju decu, pa se preskaču. Pošto su prethodni nivoi bili isti, oba reda su iste dužine: ${a.length}.` });
      }
    },
    draw(f, input) {
      const m = [counter(f.done ? "gotovo" : `${f.depth}. nivo`), ...trees(f, input)];
      for (const [side, vals, x] of [["p", f.va, 190], ["q", f.vb, 570]]) {
        const w = Math.min(46, 330 / Math.max(1, vals.length)), left = x - (vals.length * w) / 2;
        vals.forEach((v, i) => m.push(mark.cell(`r${side}${i}`, left + i * w + 2, 366, w - 4, 34, v ?? "–", { size: String(v).length > 4 || w < 34 ? 11 : 15, state: f.bad && f.va[i] !== f.vb[i] ? "compare" : f.now.length ? "active" : v == null ? "ghost" : "idle" })));
      }
      return [...m, label("a", 24, 352, "left"), label("b", 404, 352, "right")];
    },
    article: [
      ["Ideja", `
        <p>Stablo se može gledati i po redovima. Nulti red je koren, prvi su njegova deca, i tako dalje. Dva stabla su ista ako su im isti svi redovi, zajedno sa praznim mestima. To je ${concept("pretraga-u-sirinu", "pretraga u širinu")} kroz dva stabla odjednom, a o redosledima uopšte piše na stranici ${concept("obilazak-stabla", "Obilazak stabla")}.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja je: ako su svi redovi do sada bili isti, onda i-to mesto u levom i i-to mesto u desnom redu leže na istom putu od korena. Za koren je to jasno. Ako važi za jedan red, i taj red je isti, onda su čvorovi i prazna mesta na istim položajima, pa deca ulaze u sledeći red istim redosledom.</p>
        <p>Zato jednakost dva niza zaista znači da su ista mesta popunjena istim brojevima.</p>`],
      ["Zašto prazna mesta moraju u niz", `
        <p>Da se u red upisuju samo čvorovi, stabla ${code("[1, 2]")} i ${code("[1, null, 2]")} bi imala iste redove: 1, pa 2. Sa praznim mestima su drugi redovi ${code("2, –")} i ${code("–, 2")}, i razlika se vidi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor i svako prazno mesto su u tačno jednom redu. Za lanac od 100 čvorova redova je 101, a svaki ima najviše dva mesta.</p>
        <p><b>Memorija, O(n).</b> Najširi red potpunog stabla sadrži oko polovine svih čvorova, a red praznih mesta ispod njega još toliko. Kod lanca je dovoljno par mesta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("values")} vraća ${code("Vec&lt;Option&lt;i32&gt;&gt;")}. Takva dva niza se porede običnim ${code("!=")}, i dužina i sadržaj odjednom.</li>
        <li>${code("flatten")} nad nizom vrednosti ${code("Option")} preskače ${code("None")}, a ${concept("flat-map", "flat_map")} od svakog čvora pravi dva mesta.</li>
        <li>${code("node.left.clone()")} pravi još jednu vezu ka istom čvoru, i povećava brojač u njemu. Sam čvor se ne kopira. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("(left, right) = (…, …)")} prvo izračuna oba nova reda, pa tek onda zameni stare.</li></ul>`],
    ],
  };

  // ---------- 3. stek parova ----------
  const stack = {
    id: "stek", tab: "3. Stek parova", name: "Stek parova", file: "pair_stack", title: "Spisak parova koji čekaju", height: 430, fromLeft: true,
    time: "O(n)", space: "O(h)",
    lead: "Na steku su parovi mesta koja tek treba uporediti. Uzme se gornji, uporedi se, i na stek odu parovi njegove dece.",
    pro: "Ne koristi pozive, pa dubina stabla ne može da prekine program", con: "Za svaki čvor pravi nove veze ka deci i posle ih oslobađa",
    why: [["Prednost", "Jedan niz i jedna petlja, i staje na prvoj razlici."], ["Mana", "Brojač u svakom čvoru se povećava i smanjuje."]],
    frames({ p, q }) {
      const f = [], seen = [];
      let pairs = [[p, q, ""]], done = 0;
      const names = () => pairs.map(([a, b, path]) => ({ path, t: `${a?.val ?? "–"} ${b?.val ?? "–"}` }));
      f.push({ stack: names(), done, hl: ["let mut pairs = vec![(p, q)];"], say: "Na početku čeka samo jedan par: dva korena. Ako su oni isti, i ako su isti svi parovi ispod njih, ista su i stabla." });
      let firstEmpty = true, firstPush = true;
      while (pairs.length) {
        const [a, b, path] = pairs.pop();
        done++;
        const at = { now: [path], seen: [...seen] };
        if (!a && !b) { f.push({ ...at, stack: names(), done, hl: ["(None, None) => {}"], say: `${firstEmpty ? `Sa vrha se skida par praznih mesta. Ista su, i iza njih nema ničega, pa na stek ne ide ništa.` : `Opet dva prazna mesta (${where(path)}).`}` }); firstEmpty = false; continue; }
        if (!a || !b || a.val !== b.val) {
          f.push({ ...at, bad: [path], stack: names(), done, hl: [a && b ? "if p.val != q.val {" : "_ => return false,"], say: `Razlika (${where(path)}): ${differ(a, b)}.` });
          f.push({ ...at, bad: [path], stack: names(), done, end: true, answer: false, hl: [a && b ? "if p.val != q.val {" : "_ => return false,"], say: `Vraća se ${code("false")}, odmah. ${pairs.length ? `Na steku ${pairs.length === 1 ? "još čeka jedan par" : `još čeka ${pairsOf(pairs.length)}`}, ali to više nije važno.` : "Stek je usput i ispražnjen."}` });
          return f;
        }
        seen.push(path);
        pairs.push([a.right, b.right, path + "R"], [a.left, b.left, path + "L"]);
        f.push({ ...at, stack: names(), done, hl: ["pairs.push((p.right.clone(), q.right.clone()));", "pairs.push((p.left.clone(), q.left.clone()));"], say: `${path === "" ? "Koreni su isti" : `Čvorovi ${a.val} su isti`}, pa na stek idu parovi dece.${firstPush ? " Desni ide prvi, da bi levi bio na vrhu i prvi došao na red." : ""}` });
        firstPush = false;
      }
      f.push({ stack: [], done, seen, end: true, answer: true, finished: true, hl: ["while let Some(pair) = pairs.pop() {"], say: `Stek je prazan, a nijedan od ${pairsOf(done)} nije bio različit. Odgovor je ${code("true")}.` });
      return f;
    },
    draw(f, input) {
      const m = [counter(`upoređeno parova: ${f.done}`), ...trees({ ...f, done: f.finished }, input), label("s", 24, 352, "pairs (vrh je desno)")];
      f.stack.forEach(({ path, t }, i) => m.push(mark.cell("s" + path, 24 + i * 64, 366, 58, 34, t, { size: t.length > 7 ? 9 : 14, state: i === f.stack.length - 1 ? "active" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Posao je spisak pitanja oblika „da li su ova dva mesta ista“. Svaki odgovor „isti su čvorovi“ donosi dva nova pitanja, za levu i za desnu decu. ${concept("stek", "Stek")} čuva pitanja na koja još nije odgovoreno.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku važi: stabla su ista tačno onda kad su isti svi parovi na steku. Na početku je to očigledno, jer je na steku par korena. Skidanje para praznih mesta ne menja ništa, jer su ista. Skidanje para istih čvorova i dodavanje dece takođe ne menja: dva dela stabla su ista kad su isti koren, levi deo i desni deo.</p>
        <p>Kad se stek isprazni, nema više nijednog para koji bi mogao da se razlikuje.</p>`],
      ["Može i red umesto steka", `
        <p>Redosled nije važan, jer svaki par mora da bude isti. Sa redom (${concept("vecdeque", "VecDeque")}) bi se išlo nivo po nivo. Stek troši manje memorije: za stablo visine h čeka najviše h + 1 parova, a red bi držao ceo nivo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva ista stabla od 100 čvorova daju 201 par: 100 parova čvorova i 101 par praznih mesta. Na prvoj razlici se staje.</p>
        <p><b>Memorija, O(h).</b> Na svakom nivou čeka najviše jedan desni par, uz onaj koji je na redu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Na steku su sami ${code("Option&lt;Rc&lt;…&gt;&gt;")}, a ne reference na njih. Razlog: ${code("p.borrow()")} daje pogled koji nestaje na kraju kruga, pa referenca na njegovo polje ${code("left")} ne bi smela da ostane na steku. Zato je potreban ${concept("clone", "clone")}.</li>
        <li>${code("clone")} nad ${code("Rc")} samo poveća brojač vlasnika, i ne kopira čvor. Pri skidanju sa steka se brojač smanji.</li>
        <li>${code("match")} nad parom pokriva sva četiri slučaja. Poslednja grana, ${code("_")}, obuhvata oba u kojima je prazno samo jedno mesto. Vidi ${concept("match", "match")}.</li></ul>`],
    ],
  };

  // ---------- 4. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "4. Rekurzija", name: "Rekurzija", file: "recursive", best: true, technique: ["Depth-first search", "Recursion"], title: "Isti koren, isti levi deo, isti desni deo", height: 400, fromLeft: true,
    time: "O(n)", space: "O(h)",
    lead: "Stablo je koren i dva manja stabla. Dakle, dva stabla su ista ako su im isti koreni, isti levi delovi i isti desni delovi. Za delove se postavlja isto pitanje.",
    pro: "Kod je prepisana definicija, a čvorovi se samo gledaju", con: "Vrlo dubok lanac, na primer od milion čvorova, potrošio bi stack",
    why: [["Prednost", "Ne zauzima memoriju i ne dira brojače vlasnika."], ["Zamka", "Prvo se proverava da li čvorovi postoje, pa tek onda vrednosti."]],
    frames({ p, q }) {
      const f = [], seen = [];
      let calls = 0, first = true, firstEmpty = true;
      f.push({ open: 0, calls, hl: ["same(&p, &q)"], say: "Pitanje za cela stabla se prosleđuje pomoćnoj funkciji. Ona dobija reference, pa stabla ostaju netaknuta." });
      const go = (a, b, path) => {
        calls++;
        const at = { open: path.length + 1, calls, now: [path], seen: [...seen] };
        if (!a && !b) { f.push({ ...at, hl: ["(None, None) => true,"], say: firstEmpty ? `Oba mesta su prazna, pa su ista. Ovo je kraj grane: dalje nema poziva.` : `Oba su prazna (${where(path)}).` }); firstEmpty = false; return true; }
        if (!a || !b) { f.push({ ...at, bad: [path], hl: ["_ => false,"], say: `Razlika u obliku (${where(path)}): ${differ(a, b)}. Ovaj poziv vraća ${code("false")}.` }); return false; }
        if (a.val !== b.val) { f.push({ ...at, bad: [path], hl: ["p.val == q.val"], say: `Razlika u vrednosti (${where(path)}): ${differ(a, b)}. Deca se ne gledaju, jer ${code("&&")} staje na prvom ${code("false")}.` }); return false; }
        f.push({ ...at, hl: ["p.val == q.val", "&& same(&p.left, &q.left)"], say: first ? `Oba korena postoje i oba su ${a.val}. Sada isto pitanje za njihovu levu decu. Ovaj poziv čeka odgovor.` : `Oba su ${a.val} (${where(path)}). Sledi njihov levi deo.` });
        first = false;
        seen.push(path);
        return go(a.left, b.left, path + "L") && go(a.right, b.right, path + "R");
      };
      const ok = go(p, q, ""), last = f.at(-1);
      f.push({ open: 0, calls, seen, now: ok ? [] : last.now, bad: ok ? [] : last.bad, done: true, answer: ok, hl: ["same(&p, &q)"], say: ok ? `Svi pozivi su vratili ${code("true")}. ${verdictOf(true)} Poziva je bilo ${calls}: po jedan za svaki čvor i za svako prazno mesto.` : `${code("false")} prolazi kroz sve pozive koji su čekali, i nijedan od njih ne pokreće novi. Posle ${calls} ${plural(calls, "poziva", "poziva", "poziva")} je odgovor ${code("false")}.` });
      return f;
    },
    draw: (f, input) => [counter(f.done ? `gotovo, ukupno poziva: ${f.calls}` : `poziv broj ${f.calls}, otvorenih: ${f.open}`), ...trees(f, input), ...(f.done ? formula(385, String(f.answer)) : [])],
    article: [
      ["Ideja", `
        <p>${concept("binarno-stablo", "Binarno stablo")} je ili prazno, ili čvor sa dva manja stabla. Definicija je sama po sebi ${concept("rekurzija", "rekurzivna")}, pa je i poređenje:</p>
        <pre>isto(prazno, prazno)  =  da
isto(čvor, prazno)    =  ne
isto(čvor, čvor)      =  iste vrednosti
                         i isto(levo, levo)
                         i isto(desno, desno)</pre>
        <p>Kod u Rustu je skoro doslovan prepis ovih redova.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po veličini stabla. Za prazna stabla je odgovor očigledan. Za veća pretpostavi da funkcija radi za manja. Levi i desni deo su manji, pa su odgovori za njih tačni. Dva stabla su ista tačno kad se poklapaju koren i oba dela, a to je upravo izraz sa dva ${code("&&")}.</p>`],
      ["Kad staje", `
        <p>${code("&&")} računa desnu stranu samo ako je leva tačna. Zato se prvo porede vrednosti, što je jeftino, a tek onda se silazi u decu. Čim bilo gde iskrsne ${code("false")}, on prođe kroz sve pozive koji čekaju, i nijedan od njih ne pokrene novi. Isto ponašanje bi uz petlju tražilo prekid na pravom mestu.</p>`],
      ["Koliko duboko sme da ide", `
        <p>Otvorenih poziva ima koliko je stablo visoko, plus jedan. Za najviše 100 čvorova je to najviše 101. Testovi proveravaju i lance od 1.000 čvorova.</p>
        <p>Za lanac od milion čvorova bi stek bio potrošen i program prekinut. Tada je bolji stek parova. Ipak, ni on ne bi bio dovoljan: kad se takav lanac od ${code("Rc")} oslobađa, oslobađanje je i samo rekurzivno, pa bi program pao na kraju. Za toliko duboka stabla treba i posebno oslobađanje, ili drugačija struktura.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n),</b> gde je n veličina manjeg stabla. Dva ista stabla od 100 čvorova traže 201 poziv. Ako se razlikuju koreni, dovoljan je jedan.</p>
        <p><b>Memorija, O(h).</b> Za uravnoteženo stablo od 100 čvorova je to osam otvorenih poziva, a za lanac 101.</p>`],
      ["Detalji u Rustu", `
        <ul><li>LeetCode zadaje ${code("Option&lt;Rc&lt;RefCell&lt;TreeNode&gt;&gt;&gt;")}. ${code("Rc")} dozvoljava više vlasnika istog čvora, a ${code("RefCell")} promenu kroz običnu referencu. Za samo gledanje je dovoljno ${code("borrow()")}. Vidi ${concept("rc-i-refcell", "Rc i RefCell")} i ${concept("borrow-i-borrow-mut", "borrow i borrow_mut")}.</li>
        <li>Spoljna funkcija dobija vlasništvo, a unutrašnja radi sa referencama. Kad bi se rekurzivno pozivala spoljna, za svako dete bi morao ${code("clone")}.</li>
        <li>${code("match (p, q)")} nad parom referenci daje u granama reference na ${code("Rc")}, bez posebnog ${code("as_ref")}.</li>
        <li>Pogledi iz ${code("borrow()")} žive do kraja grane, dakle i za vreme poziva za decu. Za dva čitanja istog čvora to nije problem: ${code("RefCell")} dozvoljava više pogleda odjednom, dok god niko ne piše. Zato radi i kad su p i q isto stablo.</li></ul>`],
    ],
  };

  LC.start({
    number: 100, title: "Same Tree", difficulty: "Lako", url: "https://leetcode.com/problems/same-tree/",
    meta: {
      date: "2026-12-13",
      card: "stablo",
      summary: "Proveri da li dva binarna stabla imaju isti oblik i iste vrednosti.",
      topics: ["Binary tree", "Recursion"],
      techniques: ["Canonical form", "Tree traversal", "Depth-first search", "Breadth-first search", "Recursion"],
      structures: ["Binary tree", "Stack", "String", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "flat_map", "format!", "let else", "match", "push and pop", "Rc and RefCell", "while let"],
    },
    input: {
      fields: [{ id: "p", label: "p", size: 22 }, { id: "q", label: "q", size: 22 }],
      presets: [
        { label: "Dete na drugoj strani", values: { p: "1, 2, 3, 4, 5, null, 6", q: "1, 2, 3, 4, 5, 6" } },
        { label: "LeetCode 1", values: { p: "1, 2, 3", q: "1, 2, 3" } },
        { label: "LeetCode 2", values: { p: "1, 2", q: "1, null, 2" } },
        { label: "LeetCode 3", values: { p: "1, 2, 1", q: "1, 1, 2" } },
        { label: "Ista, sa sedam čvorova", values: { p: "4, 2, 6, 1, 3, 5, 7", q: "4, 2, 6, 1, 3, 5, 7" } },
        { label: "Cifre koje se spajaju", values: { p: "1, 12", q: "11, 2" } },
        { label: "Lanac", values: { p: "1, 2, null, null, 3, 4", q: "1, 2, null, null, 3, 4" } },
        { label: "Jedno prazno", values: { p: "", q: "0" } },
        { label: "Oba prazna", values: { p: "", q: "" } },
      ],
      parse(text) {
        const one = (id) => {
          let root;
          try { root = LC.tree.parse(text[id]); } catch (e) { throw new Error(`${id}: ${e.message}.`); }
          const all = LC.tree.inorder(root), depth = (n) => (n ? 1 + Math.max(depth(n.left), depth(n.right)) : 0);
          if (all.length > 9) throw new Error(`${id}: za prikaz treba najviše 9 čvorova.`);
          if (depth(root) > 4) throw new Error(`${id}: za prikaz treba najviše 4 nivoa.`);
          if (all.some((n) => Math.abs(n.val) > 10000)) throw new Error(`${id}: vrednosti su od −10.000 do 10.000.`);
          return root;
        };
        return { p: one("p"), q: one("q") };
      },
      random: (rnd) => {
        let left = 0;
        const grow = (depth) => {
          if (!depth || !left || rnd() < 0.25) return null;
          left--;
          const n = { val: rnd() < 0.05 ? -10000 : Math.floor(rnd() * 4) - 1 };
          n.left = grow(depth - 1); n.right = grow(depth - 1);
          return n;
        };
        const fresh = () => { left = 9; return grow(4); };
        const a = fresh(), p = LC.tree.format(a), kind = rnd();
        let q = p;
        if (kind < 0.3) q = LC.tree.format(fresh());
        else if (kind < 0.6 && a) {
          // Jedna izmena: ili druga vrednost, ili zamenjene strane jednog čvora.
          const all = LC.tree.inorder(a), n = all[Math.floor(rnd() * all.length)];
          if (rnd() < 0.5) n.val++; else [n.left, n.right] = [n.right, n.left];
          q = LC.tree.format(a);
        }
        return { p: LC.tree.parse(p), q: LC.tree.parse(q) };
      },
      /** Nezavisno od scena: zapis po nivoima sa praznim mestima je jednoznačan. */
      valid: ({ p, q }, ans) => ans === (LC.tree.format(p) === LC.tree.format(q)),
    },
    scenes: [task, text, levels, stack, recursive],
    compare: {
      nLabel: "broj čvorova", race: [1, 3, 10, 30, 100, 1000, 10000],
      layouts: [["same", "ista stabla"], ["differ", "jedna različita vrednost"], ["chain", "isti lanci"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija druga stabla. Stabla žive i posle poziva, pa se njihovo oslobađanje ne meri. Zadatak dozvoljava najviše 100 čvorova; veća stabla pokazuju kako vreme raste.",
      verdictTitle: "Izabrano: rekurzija",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); }, t = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const s = at("same", 100), ten = at("same", 10), d = at("differ", 100), names = { same: "ista stabla", differ: "jedna razlika", chain: "lanci" };
        const loses = Object.keys(names).flatMap((l) => bench[l].flatMap((r) => { const best = Math.min(r.as_text, r.level_by_level, r.pair_stack); return best < r.recursive * 0.97 ? [{ n: r.n, t: `${names[l]}, n = ${num(r.n)} (${Math.round((1 - best / r.recursive) * 100)} %)` }] : []; }));
        const allowed = loses.filter((o) => o.n <= 100), beyond = loses.filter((o) => o.n > 100);
        return `<p>Ima najbolju složenost i po vremenu i po memoriji, ne zauzima ništa, a kod je skoro prepisana definicija. Za dva ista stabla od 100 čvorova traje ${t(s.recursive)}.</p>
        <ul><li><b>Zašto ne stek parova:</b> isti posao i ista složenost, ali niz mora da se zauzme, i za svaki čvor se povećavaju i smanjuju brojači. Za 10 čvorova je ${x(ten.pair_stack, ten.recursive)} puta sporiji, a za 100 je odnos ${x(s.pair_stack, s.recursive)}.</li>
        <li><b>Zašto ne nivo po nivo:</b> za svaki nivo pravi četiri niza. Za 100 čvorova traje ${x(s.level_by_level, s.recursive)} puta duže.</li>
        <li><b>Zašto ne zapis u tekst:</b> pretvara brojeve u znakove, pa traje ${x(s.as_text, s.recursive)} puta duže. Ako razlika postoji, gubi još više, ${x(d.as_text, d.recursive)} puta, jer ostali stanu na njoj, a on oba stabla zapiše do kraja.</li>
        <li><b>Gde izabrano gubi:</b> ${allowed.length ? `u granicama zadatka je drugo rešenje brže za više od 3 % ovde: ${allowed.map((o) => o.t).join("; ")}. Razlika je mala i menja se od merenja do merenja, a na manjim stablima je rekurzija ubedljivo ispred.` : "u granicama zadatka, do 100 čvorova, nijedno nije brže za više od 3 %."}${beyond.length ? ` Za veća stabla je stek parova ponegde brži: ${beyond.map((o) => o.t).join("; ")}.` : ""}</li></ul>`;
      },
      article: [
        ["Dva pitanja", `
          <p>Rešenja se razlikuju po odgovoru na dva pitanja: da li se stabla obilaze uporedo, i ko pamti šta je ostalo.</p>
          <table><thead><tr><th>rešenje</th><th>uporedo</th><th>ostatak pamti</th><th>staje na razlici</th></tr></thead><tbody>
          <tr><td>zapis u tekst</td><td>ne</td><td>pozivi, i ceo tekst</td><td>ne</td></tr>
          <tr><td>nivo po nivo</td><td>da</td><td>niz sa celim nivoom</td><td>na kraju nivoa</td></tr>
          <tr><td>stek parova</td><td>da</td><td>niz parova</td><td>odmah</td></tr>
          <tr><td>rekurzija</td><td>da</td><td>otvoreni pozivi</td><td>odmah</td></tr></tbody></table>`],
        ["Rekurzija ili petlja", `
          <p>Često se kaže da je petlja brža od rekurzije. Ovde petlja nije besplatna: na stek moraju da se stave veze ka deci, a svaka nova veza menja brojač u čvoru. To je upis u memoriju tamo gde je dovoljno čitanje. Rekurzija čvorove samo gleda kroz reference, i ne zauzima ništa. Što je stablo veće, to se više vremena troši na samo dohvatanje čvorova, pa se razlika smanjuje.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo razumne dubine:</b> rekurzija.</li>
          <li><b>Stablo može da bude vrlo duboko:</b> stek parova, uz posebno oslobađanje.</li>
          <li><b>Razlika se očekuje blizu korena:</b> nivo po nivo je prva nađe, ali je u merenju ipak sporije zbog nizova.</li>
          <li><b>Jedno stablo se poredi sa mnogo drugih:</b> zapis, pa heš tabela. Tada se svako stablo zapiše jednom, umesto da se porede svi parovi.</li></ul>`],
        ["Veza sa drugim zadacima", `
          <ul><li>Grananje na levo i desno sa istim pitanjem za manji deo se javlja i u zadatku <a href="../leetcode_0087_scramble_string/index.html">Scramble String</a>, ali tamo mesto podele nije poznato.</li>
          <li>Prevođenje u dogovoren zapis pa poređenje je glavna ideja zadatka <a href="../leetcode_0049_group_anagrams/index.html">Group Anagrams</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code("p == q")}.</b> LeetCode-ov ${code("TreeNode")} ima izvedeno poređenje, ${code("#[derive(PartialEq)]")}, pa jedan red rešava zadatak. Kompajler napravi istu rekurziju koju ovde pišemo ručno. Zato nije posebno rešenje, ali je u pravom programu najbolji izbor.</li>
          <li><b>Red umesto steka.</b> Isti kod sa ${code("VecDeque")} i ${code("pop_front")}. Redosled je drugi, a broj poređenja isti kad su stabla ista.</li>
          <li><b>Poređenje dva obilaska bez praznih mesta.</b> Samo jedan obilazak ne određuje oblik. Čak ni dva ne pomažu uvek, jer vrednosti smeju da se ponavljaju.</li>
          <li><b>Morisov obilazak.</b> Radi bez dodatne memorije, ali usput menja veze u stablu i ne vidi prazna mesta, pa bi ih trebalo posebno brojati.</li>
          <li><b>Provera da li je to isti čvor, ${code("Rc::ptr_eq")}.</b> Preskočila bi zajedničke delove dva stabla. LeetCode stabla uvek pravi odvojeno, pa se ovde nikad ne bi isplatila.</li></ul>`],
      ],
    },
  });
})();
