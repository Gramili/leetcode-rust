// Range Addition: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const signed = (v) => (v < 0 ? show(v) : `+${v}`);
  const plus = (v) => (v < 0 ? `− ${-v}` : `+ ${v}`);
  const orders = (n) => `${n} ${plural(n, "naredba", "naredbe", "naredbi")}`;
  const MAX_N = 9, MAX_K = 5;

  // ---------- račun ----------
  const valuesOf = (n, ups) => range(n).map((i) => ups.reduce((s, [a, b, v]) => (a <= i && i <= b ? s + v : s), 0));
  const deltasOf = (n, ups) => { const x = valuesOf(n, ups); return x.map((v, i) => v - (i ? x[i - 1] : 0)); };
  const list = (a) => a.map(show).join(", ");

  // ---------- crtanje ----------
  const CW = 72, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const fit = (t) => Math.min(17, Math.floor(((CW - 8) / (String(t).length * 0.6)) * 2) / 2);
  /** Red polja; null je prazno mesto. Ime reda stoji iznad, levo. */
  const row = (key, y, name, values, look) => [label(key + "_", X(0, values.length), y - 8, name), ...values.map((v, i) => mark.cell(key + i, X(i, values.length), y, CW - 4, 38, v == null ? "" : show(v), { size: v == null ? 17 : fit(show(v)), state: v == null ? "ghost" : look(i) }))];
  const index = (n, y) => range(n).map((i) => label("ix" + i, mid(i, n), y, i, { anchor: "middle", size: 12 }));
  /** Naredbe u vrhu scene: „od–do: +v“. */
  const commands = (ups, at) => (ups.length ? [label("cn", 14, 20, "naredbe"), ...ups.map(([a, b, v], i) => mark.cell("c" + i, 14 + i * 147, 28, 140, 32, `${a} do ${b}: ${signed(v)}`, { size: 14, state: at === "all" ? "seen" : i === at ? "active" : i < at ? "seen" : "idle" }))] : [label("cn", 14, 20, "nema nijedne naredbe")]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Naredba menja mnogo vrednosti, a samo dve razlike", height: 330,
    lead: "Niz kreće od samih nula. Svaka naredba kaže od kog do kog mesta i koliko da se doda. Kako izgleda niz posle svih naredbi?",
    frames({ n, ups }) {
      const f = [], end = valuesOf(n, ups);
      f.push({ v: Array(n).fill(0), at: -1, say: `Niz ima ${n} ${plural(n, "mesto", "mesta", "mesta")}, a naredbi je ${ups.length}. Vrednosti se gledaju tek na kraju, kad je sve izvršeno. To je važno: usput niko ništa ne pita.` });
      if (ups.length) {
        const [a, b, v] = ups[0], one = valuesOf(n, [ups[0]]);
        f.push({ v: one, at: 0, from: a, to: b, say: `Prva naredba dodaje ${show(v)} mestima od ${a} do ${b}. <b>Oba kraja pripadaju opsegu</b>, pa je to ${b - a + 1} ${plural(b - a + 1, "mesto", "mesta", "mesta")}, a ne ${b - a}.` });
        f.push({ v: one, d: deltasOf(n, [ups[0]]), at: 0, marks: [a, b + 1], say: `Ispod je za svako mesto razlika prema mestu levo od njega. Unutar opsega su svi porasli isto, pa razlike među njima nema. Promena se vidi samo ${b + 1 < n ? `na mestu ${a}, gde opseg počinje, i na mestu ${b + 1}, <b>odmah iza</b> kraja` : `na mestu ${a}. Opseg ide do kraja niza, pa mesta iza njega nema`}.` });
        if (ups.length > 1) f.push({ v: end, d: deltasOf(n, ups), at: "all", say: `Posle svih naredbi važi isto: svaka je promenila najviše dve razlike, a kad se dve sretnu na istom mestu, saberu se. Redosled naredbi zato nije važan.` });
        const x = end.findIndex((_, i) => i > 0 && deltasOf(n, ups)[i] !== 0), p = x < 0 ? n - 1 : x, d = deltasOf(n, ups).slice(0, p + 1);
        f.push({ v: end, d: deltasOf(n, ups), at: "all", sum: p, say: `A nazad? Vrednost na mestu ${p} je zbir razlika od početka do njega: ${d.map((t, i) => (i ? plus(t) : show(t))).join(" ")} = ${show(end[p])}. Dakle, razlike su dovoljne, i vrednosti se iz njih dobiju jednim prolazom.` });
      }
      f.push({ v: end, at: "all", done: true, answer: end, say: `Odgovor je <b>[${list(end)}]</b>.${ups.length ? "" : " Bez naredbi ostaju same nule."}` });
      return f;
    },
    draw(f, { n, ups }) {
      const inside = (i) => i >= f.from && i <= f.to;
      return [...commands(ups, f.at), ...row("v", 110, "vrednosti", f.v, (i) => (f.done ? "found" : f.sum === i ? "found" : f.from != null && inside(i) ? "compare" : "idle")), ...index(n, 166),
        ...(f.d ? row("d", 206, "razlika od levog suseda", f.d, (i) => (f.sum != null ? (i <= f.sum ? "compare" : "dim") : f.marks?.includes(i) ? "active" : f.d[i] && !f.marks ? "active" : "dim")) : []),
        ...(f.sum != null ? [center("s", 290, `zbir prvih ${f.sum + 1}: ${show(f.v[f.sum])}`)] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dati su dužina niza i spisak naredbi. Naredba ${code("[1, 3, 2]")} znači: mestima 1, 2 i 3 dodaj po 2. Za dužinu 5 i naredbe ${code("[1, 3, 2]")}, ${code("[2, 4, 3]")} i ${code("[0, 2, -2]")} odgovor je ${code("[-2, 0, 3, 5, 3]")}.</p>
        <p>U polju za unos se naredbe razdvajaju tačkom i zarezom, a tri broja razmakom.</p>`],
      ["Ključno zapažanje", `
        <p>Naredba koja menja hiljadu mesta izgleda kao hiljadu izmena. Ali svih hiljadu mesta poraste isto, pa se <b>međusobni odnos</b> suseda unutar opsega ne menja. Menja se samo na dva spoja: gde opseg počinje i gde se završava. Ko pamti razlike suseda umesto vrednosti, za svaku naredbu upiše dva broja, ma koliko opseg bio dug.</p>
        <p>Vrednosti se tako privremeno ne vide. To ovde nije mana, jer ih zadatak traži tek na kraju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina je od 1 do 100.000, a naredbi je od 0 do 10.000.</li>
        <li>Za svaku važi 0 ≤ od ≤ do &lt; dužina, pa opseg nije prazan i ne izlazi iz niza.</li>
        <li>Dodatak je od −1.000 do 1.000. Zbir na jednom mestu je najviše 10 miliona, i staje u ${code("i32")}.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Desni kraj pripada opsegu.</b> Povratak ide na mesto iza njega, ${code("do + 1")}. Kad bi išao na sam kraj, poslednje mesto opsega bi ostalo bez dodatka.</li>
        <li><b>Opseg do kraja niza.</b> Mesto iza njega ne postoji. Ili se taj upis preskoči, ili niz razlika ima jedno mesto više.</li>
        <li><b>Nema naredbi.</b> Odgovor su nule, i nijedno rešenje ne sme da pretpostavi da postoji bar jedna.</li></ul>`],
    ],
  };

  // ---------- 1. doslovno ----------
  const brute = {
    id: "doslovno", tab: "1. Doslovno", name: "Doslovno", file: "brute_force", technique: ["Brute force"], title: "Svaka naredba prođe ceo svoj opseg", height: 270,
    time: "O(k · n)", space: "O(1)",
    lead: "Naredbe se izvršavaju redom, i svaka doda svoj broj na svako mesto svog opsega. Vrednosti su tačne posle svake naredbe, a ne samo na kraju. (n je dužina niza, a k broj naredbi.)",
    pro: "Tri reda koda, i niz je ispravan u svakom trenutku", con: "Dugačak opseg i mnogo naredbi: deset hiljada puta po sto hiljada upisa",
    why: [["Prednost", "Za kratke opsege nema šta da se uštedi: opseg od dva mesta je ionako dva upisa."], ["Mana", "Cena prati zbir dužina svih opsega, a on može da bude k · n."]],
    frames({ n, ups }) {
      const f = [], total = ups.reduce((s, [a, b]) => s + b - a + 1, 0); let writes = 0, saidMore = false;
      f.push({ v: Array(n).fill(0), at: -1, writes, hl: ["let mut values = vec![0; length as usize];"], say: "Na početku su sve nule. Naredbe se izvršavaju tačno redom kojim su zadate." });
      ups.forEach(([a, b, v], k) => {
        const more = k > 0 && !saidMore && ups.slice(0, k).some(([c, d]) => c <= b && a <= d);
        writes += b - a + 1; if (more) saidMore = true;
        f.push({ v: valuesOf(n, ups.slice(0, k + 1)), at: k, from: a, to: b, writes, hl: ["for value in &mut values[from..=to] {", "*value += update[2];"], say: `${k === 0 ? `Mesta od ${a} do ${b}, svako ${signed(v)}. ` : `Od ${a} do ${b}: ${signed(v)}. `}Upisa: ${b - a + 1}.${k === 0 ? " Svaki od njih dodaje isti broj, a ipak se svako mesto pročita i upiše posebno." : more ? " Ima mesta koja su već menjana: svako se menja onoliko puta koliko ga opsega pokriva." : ""}` });
      });
      f.push({ v: valuesOf(n, ups), at: "all", done: true, writes, answer: valuesOf(n, ups), hl: ["pub fn get_modified_array"], say: `Odgovor je <b>[${list(valuesOf(n, ups))}]</b>. ${ups.length ? `Upisa je bilo ${total}, za ${ups.length} ${plural(ups.length, "naredbu", "naredbe", "naredbi")}.` : "Nijedan upis nije bio potreban."}` });
      return f;
    },
    draw: (f, { n, ups }) => [...commands(ups, f.at), ...row("v", 110, "values", f.v, (i) => (f.done ? "found" : f.from != null && i >= f.from && i <= f.to ? "active" : "idle")), ...index(n, 166), center("w", 220, `upisa do sada: ${f.writes}`)],
    article: [
      ["Ideja", `
        <p>${concept("gruba-sila", "Gruba sila")}: uradi šta piše. Služi i kao merilo za ostala rešenja, jer se u njemu nema šta pogrešiti osim desnog kraja.</p>`],
      ["Zašto je brže nego što izgleda", `
        <p>Brojevi stoje u memoriji jedan do drugog, a svima se dodaje isto. Prevodilac zato jednom naredbom procesora obradi po nekoliko njih. Za malo naredbi ili kratke opsege to je dovoljno; koliko tačno, piše u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>: tačnije, zbir dužina svih opsega. U najgorem dozvoljenom slučaju je to 10.000 · 100.000, milijardu upisa. <b>Memorija, O(1)</b> pored niza koji se vraća.</p>`],
      ["Kada je ovo pravi izbor", `
        <ul><li>Opsezi su kratki, po nekoliko mesta.</li>
        <li>Naredbi je tek nekoliko, a niz nije velik.</li>
        <li>Posle svake naredbe neko čita veliki deo niza, pa ga ionako mora biti spremnog.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("values[from..=to]")} je ${concept("isecak", "isečak")} sa oba kraja. Granice se provere jednom, pri pravljenju isečka, a ne u svakom koraku petlje.</li>
        <li>Pretvaranje u ${code("usize")} stoji na jednom mestu, jer indeks u Rustu ne može da bude ${code("i32")}.</li></ul>`],
    ],
  };

  // ---------- 2. Fenvikovo stablo ----------
  const low = (i) => i & -i;
  const climb = (i, n) => { const p = []; for (; i <= n; i += low(i)) p.push(i); return p; };
  const descend = (i) => { const p = []; for (; i > 0; i -= low(i)) p.push(i); return p; };
  const fenwick = {
    id: "fenvik", tab: "2. Fenwick tree", name: "Fenwick tree", file: "fenwick", technique: ["Fenwick tree", "Difference array"], title: "Razlike u stablu, pa vrednost može da se čita i usput", height: 400,
    time: "O((n + k) log n)", space: "O(n)",
    lead: "Pamte se razlike, ali složene u <b>Fenwick tree</b>. Polje čuva zbir razlika za nekoliko uzastopnih mesta. Zato je zbir od početka do bilo kog mesta sastavljen od malo polja, i vrednost je dostupna i između dve naredbe.",
    pro: "Vrednost bilo kog mesta u O(log n), i dok naredbe još stižu", con: "Ovde to niko ne traži, pa je svaki logaritam plaćen uzalud",
    why: [["Prednost", "Jedino od četiri rešenja kod kog su i naredba i čitanje jednog mesta brzi, bilo kojim redom."], ["Mana", "Kad se sve čita tek na kraju, sporije je i od niza razlika i od uređenih događaja."]],
    frames({ n, ups }) {
      const f = [], t = Array(n + 1).fill(0), out = Array(n).fill(null), end = valuesOf(n, ups); let told = false, skipped = false;
      const snap = (o) => f.push({ t: [...t], out: [...out], ...o });
      snap({ at: -1, hl: ["let mut tree = Fenwick(vec![0; n + 1]);"], say: "Svaka traka je jedno polje, a stoji ispod mesta čije razlike sabira. Kraća traka pokriva jedno mesto, duže po dva, četiri ili osam. Za sada je sve nula." });
      ups.forEach(([a, b, v], k) => {
        const p = climb(a + 1, n); p.forEach((i) => (t[i] += v));
        snap({ at: k, path: p, hl: ["tree.add_from(update[0] as usize, update[2]);", "self.0[i] += amount;"], say: `Naredba ${a} do ${b}: razlika na mestu ${a} se menja za ${signed(v)}. ${told ? `Polja koja ga pokrivaju: ${p.join(", ")}.` : `To mesto ulazi u ${p.length > 1 ? `polja ${p.join(", ")}` : `polje ${p[0]}`}, i sva moraju da dobiju isti dodatak. Od ovog trenutka su <b>sva</b> mesta od ${a} do kraja niza veća za ${show(v)}.`}` }); told = true;
        const q = climb(b + 2, n); q.forEach((i) => (t[i] -= v));
        snap({ at: k, path: q, back: true, hl: ["tree.add_from(update[1] as usize + 1, -update[2]);"], say: q.length ? `Iza opsega, od mesta ${b + 1}, dodatak se poništava: ${signed(-v)} u ${q.length > 1 ? "polja" : "polje"} ${q.join(", ")}.` : `Opseg ide do kraja niza. Mesto ${b + 1} ne postoji, pa petlja ne uradi ništa${skipped ? "" : ", i poseban uslov nije potreban"}.` }); if (!q.length) skipped = true;
      });
      end.forEach((v, i) => {
        const p = descend(i + 1); out[i] = v;
        snap({ at: "all", path: p, read: i, hl: ["sum += self.0[i];", "(0..n).map(|at| tree.value(at)).collect()"], say: `Mesto ${i}: ${p.length > 1 ? `polja ${p.join(", ")} zajedno pokrivaju mesta od 0 do ${i}, pa je vrednost ${p.map((x, j) => (j ? plus(t[x]) : show(t[x]))).join(" ")} = ${show(v)}` : `polje ${p[0]} samo pokriva sve do njega, pa je vrednost ${show(v)}`}.${i === 0 ? " Isto čitanje bi radilo i usred naredbi." : ""}` });
      });
      snap({ at: "all", done: true, answer: end, hl: ["pub fn get_modified_array"], say: `Odgovor je <b>[${list(end)}]</b>. Svako mesto je čitano posebno, iako susedna mesta koriste skoro ista polja.` });
      return f;
    },
    draw(f, { n, ups }) {
      const y = (i) => 106 + Math.log2(low(i)) * 38;
      return [...commands(ups, f.at), label("tn", 14, 86, "tree"),
        ...range(n).map((k) => { const i = k + 1, from = i - low(i); return mark.cell("t" + i, X(from, n), y(i), low(i) * CW - 4, 32, show(f.t[i]), { size: 16, state: f.path?.includes(i) ? (f.read != null ? "compare" : "active") : "idle" }); }),
        ...index(n, 98), ...row("o", 288, "vrednosti", f.out, (i) => (f.done || i === f.read ? "found" : "seen")),
        ...(f.path ? [center("p", 368, f.path.length ? `${f.read != null ? "saberi polja" : "dodaj u polja"}: ${f.path.join(", ")}` : "iza kraja niza nema polja", 16)] : [])];
    },
    article: [
      ["Ideja", `
        <p>Vrednost na mestu i je zbir razlika od početka do i. Dakle, traži se zbir početka niza koji se menja, a to je tačno ono što ume ${concept("fenvikovo-stablo", "Fenvikovo stablo")}. Kako je ono sastavljeno iznutra, pokazuje <a href="../../data_structures/fenwick_tree/index.html">posebna stranica</a>.</p>`],
      ["Zašto je tačno", `
        <p>${code("add_from(from, v)")} doda v jednoj razlici. Time svaki zbir koji je uključuje poraste za v, a to su sva mesta od ${code("from")} nadalje. Drugi poziv, na prvom mestu iza opsega, isto toliko oduzme. Zajedno: porastu samo mesta u opsegu.</p>
        <p>Pri čitanju polja na putu naniže pokrivaju delove koji se nastavljaju jedan na drugi, od traženog mesta do početka, bez rupa i preklapanja.</p>`],
      ["Kad ovo vredi", `
        <p>Kad pitanja stižu <b>između</b> naredbi: „kolika je sada vrednost na mestu 40?“. Niz razlika bi za to morao da sabere sve do mesta 40, a doslovno izvršavanje bi sporo menjalo. Ovde je i jedno i drugo najviše 17 koraka za 100.000 mesta. U merenju na ovoj stranici takvih pitanja nema, jer ih nema ni u zadatku.</p>`],
      ["Složenost", `
        <p><b>Vreme, O((n + k) log n)</b>: dva puta po log n za svaku naredbu, i log n za svako čitanje na kraju. <b>Memorija, O(n)</b>: stablo ima jedno polje više od niza, i stoji pored rezultata.</p>`],
      ["Zamka: polja se broje od jedan", `
        <p>Mesto 0 niza je polje 1. Petlja koja bi krenula od polja 0 ne bi se nikad završila, jer nula nema najnižu jedinicu kojom bi se pomerila. Zato se 1 dodaje odmah, u prvom redu obe funkcije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("i & i.wrapping_neg()")} izdvaja najnižu jedinicu. Običan minus za ${code("usize")} se ne prevodi; vidi ${concept("wrapping-neg", "wrapping_neg")}.</li>
        <li>${code("i &= i - 1")} je briše; vidi ${concept("brisanje-najnizeg-bita", "Clearing the lowest set bit")}.</li>
        <li>Struktura i njene metode su napisane unutar funkcije, pa ceo blok može da se prekopira na LeetCode.</li></ul>`],
    ],
  };

  // ---------- 3. uređeni događaji ----------
  const EW = 74;
  const events = {
    id: "dogadjaji", tab: "3. Uređeni događaji", name: "Uređeni događaji", file: "sorted_events", technique: ["Sweep line", "Sorting"], title: "Između dve promene vrednost je ista", height: 330,
    time: "O(n + k log k)", space: "O(k)",
    lead: "Početak i kraj svake naredbe postanu dva događaja: mesto i promena. Uređeni po mestu, dele niz na delove u kojima je vrednost ista, pa se svaki deo popuni odjednom.",
    pro: "Kad je naredbi malo, a niz dugačak, najbrže od svih; dužina ose nije važna za sam račun", con: "Uređivanje: sa hiljadama naredbi je sporije od niza razlika",
    why: [["Prednost", "Isti postupak radi i kad mesta nisu mali celi brojevi, na primer za vreme u milisekundama."], ["Mana", "Dva događaja po naredbi moraju da se urede, a u nizu razlika svaki odmah zna svoje mesto."]],
    frames({ n, ups }) {
      const f = [], ev = [], v = Array(n).fill(null), end = valuesOf(n, ups); let sum = 0, len = 0, empty = false;
      const snap = (o) => f.push({ ev: ev.map((e) => ({ ...e })), v: [...v], sum, ...o });
      snap({ at: -1, hl: ["let mut events = Vec::with_capacity(2 * updates.len());"], say: `Niz se još ne pravi. Prvo se sakupljaju događaji, po dva za svaku naredbu${ups.length ? `, ukupno ${2 * ups.length}` : ", a naredbi nema"}.` });
      ups.forEach(([a, b, d], k) => { ev.push({ id: 2 * k, p: a, d }, { id: 2 * k + 1, p: b + 1, d: -d }); snap({ at: k, on: [2 * k, 2 * k + 1], hl: ["events.push((update[0], update[2]));", "events.push((update[1] + 1, -update[2]));"], say: `Naredba ${a} do ${b}: na mestu ${a} se zbir menja za ${signed(d)}, a na mestu ${b + 1} za ${signed(-d)}.${k === 0 ? " Kraj pripada opsegu, pa je drugi događaj <b>jedno mesto dalje</b>." : b + 1 === n ? ` Mesto ${n} je iza kraja niza, i to ovde ne smeta: služi samo kao granica.` : ""}` }); });
      if (ups.length) { ev.sort((x, y) => x.p - y.p); snap({ at: "all", sorted: true, hl: ["events.sort_unstable_by_key(|event| event.0);"], say: "Događaji se urede po mestu. Oni sa istog mesta mogu da stoje bilo kojim redom, jer se njihove promene ionako saberu pre nego što se išta upiše." }); }
      [...ev].forEach((e) => {
        const from = len; for (; len < e.p; len++) v[len] = sum;
        const old = sum; sum += e.d;
        snap({ at: "all", sorted: true, on: [e.id], from, to: len - 1, hl: ["values.resize(place as usize, sum);", "sum += change;"], say: `${e.p > from ? `Do mesta ${e.p} se ništa ne menja, pa ${e.p - from === 1 ? `mesto ${from} dobija` : `mesta ${from} do ${e.p - 1} dobijaju`} dosadašnji zbir, ${show(old)}.` : from === 0 ? "Pre mesta 0 nema šta da se popuni." : `Opet mesto ${e.p}${empty ? "" : ": deo između dva događaja je prazan i ne upisuje se ništa"}.`} Zatim je zbir ${show(old)} ${plus(e.d)} = ${show(sum)}.` });
        if (e.p === from && from) empty = true;
      });
      const rest = n - len, was = len; for (; len < n; len++) v[len] = 0;
      if (rest) snap({ at: "all", sorted: true, from: was, to: n - 1, hl: ["values.resize(length as usize, 0);"], say: ups.length ? `Događaja više nema, a niz još nije pun. Sve naredbe su završene, pa je zbir nula, i ${rest === 1 ? `mesto ${was} dobija` : `mesta ${was} do ${n - 1} dobijaju`} 0.` : "Događaja nema, pa se ceo niz popuni nulama." });
      snap({ at: "all", sorted: true, done: true, answer: end, hl: ["pub fn get_modified_array"], say: `Odgovor je <b>[${list(end)}]</b>. ${ups.length ? `Zbir je posle poslednjeg događaja nula: svaka promena je na kraju vraćena.` : ""}` });
      return f;
    },
    draw(f, { n, ups }) {
      const count = 2 * ups.length;
      return [...commands(ups, f.at), ...(count ? [label("en", 10, 92, f.sorted ? "events, uređeni po mestu: mesto pa promena" : "events: mesto pa promena")] : []),
        ...f.ev.map((e, i) => mark.cell("e" + e.id, 10 + i * EW, 102, EW - 4, 32, `${e.p}: ${signed(e.d)}`, { size: Math.min(14, Math.floor((EW - 8) / (`${e.p}: ${signed(e.d)}`.length * 0.6))), state: f.on?.includes(e.id) ? "active" : f.done ? "seen" : "idle" })),
        ...row("v", 190, "values", f.v, (i) => (f.done ? "found" : f.from != null && i >= f.from && i <= f.to ? "compare" : "seen")), ...index(n, 246), center("s", 300, `sum = ${show(f.sum)}`)];
    },
    article: [
      ["Ideja", `
        <p>${concept("pokretna-linija", "Pokretna linija")} preko niza: zamišljena granica ide sleva i zastaje samo tamo gde se nešto menja. Događaji su isti brojevi koje niz razlika upisuje na svoja mesta. Razlika je u tome što se ovde pamte samo oni koji postoje, a mesto im odredi uređivanje.</p>`],
      ["Zašto je tačno", `
        <p>U trenutku kad se obrađuje događaj na mestu p, u zbiru su sve promene sa manjih mesta. Između prethodnog događaja i p nijedna naredba ne počinje i ne završava se, pa sva ta mesta pokrivaju iste naredbe i imaju istu vrednost.</p>
        <p>Posle poslednjeg događaja su sve naredbe završene, a svaka je doprinela +v i −v, pa je zbir nula.</p>`],
      ["Kad pobeđuje", `
        <p>Kad je naredbi malo, a niz dugačak. Tada nema skoro ničega da se uređuje, a veliki delovi se popunjavaju istom vrednošću, što procesor radi po nekoliko mesta odjednom. Niz razlika i tada mora da sabira mesto po mesto, jer svaki zbir čeka prethodni.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + k log k)</b>: uređivanje 2k događaja i popunjavanje n mesta. <b>Memorija, O(k)</b>: za 10.000 naredbi 20.000 događaja, 160 KB.</p>`],
      ["Kad niz nije ni potreban", `
        <p>Ako se traže samo mesta promene i zbir posle svake, dužina n nestaje iz računa. Tako se obrađuju zauzeće sala ili potrošnja kroz vreme, gde osa ima milione trenutaka, a zapisa je nekoliko hiljada. Vidi ${problem("0253", "meeting_rooms_2", "", "Meeting Rooms II")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("resize")} doda onoliko istih brojeva koliko nedostaje do zadate <b>dužine</b>. Kad je dužina već tolika, ne radi ništa, pa dva događaja na istom mestu ne traže poseban slučaj. Vidi ${concept("resize", "resize")}.</li>
        <li>${concept("sort-unstable-by-key", "sort_unstable_by_key")} je dovoljan, jer redosled na istom mestu nije važan.</li>
        <li>${concept("with-capacity", "with_capacity")} zauzme niz bez popunjavanja, pa se svako mesto upiše samo jednom.</li></ul>`],
    ],
  };

  // ---------- 4. niz razlika ----------
  const diff = {
    id: "niz_razlika", tab: "4. Niz razlika", name: "Niz razlika", file: "difference_array", best: true, technique: ["Difference array", "Prefix sums", "In-place modification"], title: "Dva upisa po naredbi, pa jedno sabiranje sleva", height: 300,
    time: "O(n + k)", space: "O(1)",
    lead: "Isti niz koji će biti vraćen prvo čuva razlike. Svaka naredba promeni najviše dve, bez obzira na dužinu opsega. Na kraju jedan prolaz sleva svaku razliku zameni zbirom do nje.",
    pro: "Najbolja složenost, bez dodatne memorije, i desetak redova koda", con: "Do kraja u nizu nisu vrednosti; ko ga pročita usput, dobije razlike",
    why: [["Zašto je izabrano", "Svako mesto i svaka naredba se obrade jednom, i to ne zavisi od dužine opsega."], ["Ključ", "Unutar opsega se razlike suseda ne menjaju, pa tamo nema šta da se upiše."]],
    frames({ n, ups }) {
      const f = [], d = Array(n).fill(0), end = valuesOf(n, ups); let met = false;
      const snap = (o) => f.push({ v: [...d], ...o });
      snap({ at: -1, hl: ["let mut values = vec![0; length as usize];"], say: "Sve nule: nijedno mesto se ne razlikuje od svog levog suseda. Za sada u ovom nizu <b>nisu vrednosti, nego razlike</b>." });
      ups.forEach(([a, b, v], k) => {
        const before = [d[a], d[b + 1]]; d[a] += v; if (b + 1 < n) d[b + 1] -= v;
        const again = before[0] ? a : before[1] ? b + 1 : null;
        let say = `Naredba ${a} do ${b}: na mesto ${a} ide ${signed(v)}, a `;
        say += b + 1 < n ? `na mesto ${b + 1}, prvo iza opsega, ${signed(-v)}. ` : `mesta ${b + 1} nema, pa ${code("get_mut")} vrati ${code("None")} i drugi upis se preskoči. `;
        if (k === 0) say += b - a > 1 ? `Mesta između se <b>ne diraju</b>.` : "I za najduži opseg bi bilo isto toliko upisa.";
        else if (again != null && !met) { met = true; say += `Na mestu ${again} je već bilo ${show(again === a ? before[0] : before[1])}, pa se promene saberu: ${show(d[again])}.`; }
        snap({ at: k, on: b + 1 < n ? [a, b + 1] : [a], hl: ["values[from] += update[2];", ...(b + 1 < n ? ["*after -= update[2];"] : ["if let Some(after) = values.get_mut(to + 1) {"])], say });
      });
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const was = d[i], old = sum; sum += was; d[i] = sum;
        snap({ at: "all", done: i, sum, hl: ["sum += *value;", "*value = sum;"], say: i === 0 ? `${ups.length ? "Naredbe su gotove. " : "Naredbi nema. "}Sada prolaz sleva: levo od mesta 0 nema ničega, pa je zbir ${show(sum)}, i to je prva prava vrednost.` : `Mesto ${i}: ${show(old)} ${plus(was)} = ${show(sum)}.${was === 0 ? " Razlika je nula, pa je isto kao levo." : i === 1 || (ups.length && i === ups[0][0]) ? " Razlika više ne treba, pa se vrednost upisuje preko nje." : ""}` });
      }
      snap({ at: "all", done: n, final: true, answer: end, hl: ["pub fn get_modified_array"], say: `Odgovor je <b>[${list(end)}]</b>. ${ups.length ? `${orders(ups.length)[0].toUpperCase()}${orders(ups.length).slice(1)}: najviše ${2 * ups.length} upisa razlika, i ${n} u prolazu.` : "Zbir samih nula je nula."}` });
      return f;
    },
    draw(f, { n, ups }) {
      return [...commands(ups, f.at), ...row("v", 116, f.final ? "values: vrednosti" : f.done == null ? "values: za sada razlike" : "values: levo vrednosti, desno još razlike", f.v, (i) => (f.final ? "found" : f.done != null ? (i === f.done ? "found" : i < f.done ? "seen" : f.v[i] ? "compare" : "dim") : f.on?.includes(i) ? "active" : f.v[i] ? "compare" : "dim")), ...index(n, 172),
        ...(f.sum != null ? [mark.text("sl", W / 2 - 60, 238, "sum", { anchor: "end", cls: "label", size: 16 }), mark.cell("s", W / 2 - 50, 214, 100, 38, show(f.sum), { size: 18, state: "active" })] : [])];
    },
    article: [
      ["Ideja", `
        <p>${concept("niz-razlika", "Niz razlika")} je zamena onoga što se pamti: umesto vrednosti, koliko se svaka razlikuje od prethodne. U tom obliku je dodavanje celom opsegu mala izmena, a povratak na vrednosti je ${concept("prefiksni-zbirovi", "prefiksni zbir")}.</p>`],
      ["Zašto je tačno", `
        <p>U zbir do mesta i ulazi ${code("+v")} ako je početak opsega na mestu i ili pre njega, a ${code("−v")} ako se opseg do tada i završio. Pre opsega je to 0, unutar njega v, a iza njega v − v = 0. Naredbe se samo sabiraju, pa svaka može da se posmatra odvojeno, i redosled nije važan.</p>`],
      ["Zašto sme u istom nizu", `
        <p>Prolaz sleva na mestu i pročita razliku i odmah upiše vrednost preko nje. Ta razlika više nikome ne treba, jer je već u zbiru ${code("sum")}. Mesta desno su još razlike i niko ih nije dirao. Zato je dovoljan niz koji se ionako vraća.</p>`],
      ["Zamke", `
        <ul><li><b>Mesto ${code("to + 1")}, a ne ${code("to")}.</b> Zadatak kaže da desni kraj pripada opsegu.</li>
        <li><b>Kraj niza.</b> Upis na mesto iza poslednjeg bi prekinuo program. Ovde se preskače; drugi način je niz sa jednim mestom više, koje se na kraju odbaci.</li>
        <li><b>Čitanje usput.</b> Pre završnog prolaza u nizu nisu vrednosti. Ako se posle sabiranja jave nove naredbe, za njih treba nov niz razlika.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n + k)</b>: najviše dva upisa po naredbi i jedan prolaz. Najgori slučaj koji doslovnom rešenju daje milijardu upisa ovde je 20.000 upisa i 100.000 sabiranja. <b>Memorija, O(1)</b> pored niza koji se vraća.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("get_mut")} vraća ${code("Option")}, pa je provera kraja niza i upis na jednom mestu, bez posebnog poređenja sa dužinom. Vidi ${concept("get", "get")}.</li>
        <li>${code("for value in &mut values")} daje vezu ka svakom broju, pa se čita i piše sa ${code("*value")}, bez indeksa.</li>
        <li>Prolaz bi mogao da se napiše i sa ${concept("scan", "scan")}, ali bi tada nastao nov niz.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 370, title: "Range Addition", difficulty: "Srednje", url: "https://leetcode.com/problems/range-addition/",
    meta: {
      date: "2026-12-29",
      card: "najvece-istovremeno",
      summary: "Niz nula posle mnogo naredbi oblika „od mesta a do mesta b dodaj v“.",
      topics: ["Array"],
      techniques: ["Brute force", "Difference array", "Fenwick tree", "In-place modification", "Prefix sums", "Sorting", "Sweep line"],
      structures: ["Array", "Fenwick tree", "Vec"],
      rust: ["get", "if let", "impl and methods", "resize", "Slice", "sort_unstable_by_key", "with_capacity", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "n", label: "dužina", size: 3 }, { id: "ups", label: "naredbe (od do koliko)", size: 34 }],
      presets: [
        { label: "Dodir, preklapanje i kraj niza", values: { n: "8", ups: "1 4 3; 3 7 2; 5 6 -4; 0 2 1" } },
        { label: "LeetCode 1", values: { n: "5", ups: "1 3 2; 2 4 3; 0 2 -2" } },
        { label: "Poništavanje", values: { n: "6", ups: "1 4 5; 1 4 -5" } },
        { label: "Uvek ceo niz", values: { n: "9", ups: "0 8 1; 0 8 10; 0 8 100" } },
        { label: "Opseg od jednog mesta", values: { n: "7", ups: "3 3 6" } },
        { label: "Bez naredbi", values: { n: "4", ups: "" } },
      ],
      parse(q) {
        const n = Number(q.n.trim());
        if (!Number.isInteger(n) || n < 1 || n > MAX_N) throw new Error(`dužina: za prikaz treba ceo broj od 1 do ${MAX_N}.`);
        const ups = q.ups.replace(/−/g, "-").replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((s) => s.trim()).filter(Boolean).map((s) => {
          const u = s.split(/[\s,]+/);
          if (u.length !== 3 || u.some((x) => !/^-?\d+$/.test(x))) throw new Error(`naredbe: „${s}“ nisu tri cela broja.`);
          const [a, b, v] = u.map((x) => Number(x) || 0);
          if (a < 0 || a > b || b >= n) throw new Error(`naredbe: u „${s}“ mora da važi 0 ≤ od ≤ do < ${n}.`);
          if (Math.abs(v) > 1000) throw new Error(`naredbe: u „${s}“ dodatak mora da bude od −1000 do 1000.`);
          return [a, b, v];
        });
        if (ups.length > MAX_K) throw new Error(`naredbe: za prikaz ih može biti najviše ${MAX_K}.`);
        return { n, ups };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N), top = [3, 20, 1000][r(3)];
        return { n, ups: Array.from({ length: r(MAX_K + 1) }, () => { const a = r(n), b = r(n); return [Math.min(a, b), Math.max(a, b), r(2 * top + 1) - top]; }) };
      },
      /** Nezavisno od scena: naredbe se izvrše doslovno, mesto po mesto. */
      valid({ n, ups }, ans) {
        const a = Array(n).fill(0);
        for (const [from, to, v] of ups) for (let i = from; i <= to; i++) a[i] += v;
        return ans.length === n && ans.every((v, i) => v === a[i]);
      },
    },
    scenes: [task, brute, fenwick, events, diff],
    compare: {
      nLabel: "dužina niza",
      layouts: [["many", "n / 10 naredbi"], ["few", "tri naredbe"], ["short", "kratki opsezi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. „n / 10 naredbi“ ima opsege sa slučajnim krajevima, u proseku trećinu niza. „Tri naredbe“ su takvi isti opsezi, samo ih je uvek tri. „Kratki opsezi“ su dugi najviše osam mesta, a ima ih n / 10. Svaki poziv u grupi dobija drugačije naredbe. U vreme ulazi i oslobađanje spiska naredbi.",
      verdictTitle: "Izabrano: niz razlika",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, m = at("many", N), w = at("few", N), s = at("short", N);
        const names = { brute_force: "doslovno", fenwick: "Fenwick tree", sorted_events: "uređeni događaji" }, kinds = { many: "n / 10 naredbi", few: "tri naredbe", short: "kratki opsezi" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.difference_array * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.difference_array)}`)));
        return `<p>O(n + k) vremena, bez dodatne memorije pored rezultata. Za ${num(N)} mesta i 10.000 naredbi mu treba ${t(m.difference_array)}.</p>
        <ul><li><b>Zašto ne doslovno:</b> na istom ulazu ${t(m.brute_force)}, ${x(m.brute_force, m.difference_array)} puta duže. Kad su opsezi kratki, razlike skoro nema: ${t(s.brute_force)} prema ${t(s.difference_array)}.</li>
        <li><b>Zašto ne uređeni događaji:</b> sa mnogo naredbi uređivanje košta više od svega ostalog, ukupno ${t(m.sorted_events)}, ${x(m.sorted_events, m.difference_array)} puta duže.</li>
        <li><b>Zašto ne Fenwick tree:</b> ${t(m.fenwick)}, ${x(m.fenwick, m.difference_array)} puta duže. Njegova prednost, čitanje usred naredbi, ovde se ne koristi.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Sa svega nekoliko naredbi skoro sav posao je završni prolaz, a on sabira mesto po mesto.` : "ni na jednom merenom ulazu."}</li>
        <li><b>Pokušaj da se to popravi:</b> prolaz koji preskače po 16 mesta bez ijedne promene je sa tri naredbe i ${num(N)} mesta trajao ${t(w.skip_zeros)} prema ${t(w.difference_array)}, a sa 10.000 naredbi ${t(m.skip_zeros)} prema ${t(m.difference_array)}. Zato je ostao jednostavniji oblik.</li></ul>`;
      },
      article: [
        ["Ko šta plaća", `
          <table><thead><tr><th>rešenje</th><th>jedna naredba</th><th>jedna vrednost usput</th><th>ceo niz na kraju</th></tr></thead><tbody>
          <tr><td>doslovno</td><td>dužina opsega</td><td>1</td><td>već je spreman</td></tr>
          <tr><td>Fenwick tree</td><td>log n</td><td>log n</td><td>n log n</td></tr>
          <tr><td>uređeni događaji</td><td>upis u spisak</td><td>nije dostupna</td><td>k log k + n</td></tr>
          <tr><td>niz razlika</td><td>2 upisa</td><td>sabiranje od početka</td><td>n</td></tr></tbody></table>`],
        ["Kako izabrati", `
          <ul><li><b>Sve naredbe, pa jedno čitanje celog niza:</b> niz razlika.</li>
          <li><b>Naredbi je nekoliko, a niz ogroman:</b> uređeni događaji.</li>
          <li><b>Osa je preduga da bi niz postojao</b> (trenuci u milisekundama): opet događaji, ali bez popunjavanja niza.</li>
          <li><b>Čita se između naredbi, po jedno mesto:</b> Fenwick tree nad razlikama.</li>
          <li><b>Čita se između naredbi, zbir ili najveći u opsegu:</b> ${concept("segmentno-stablo", "segmentno stablo")} koje dodatak ostavi na vrhu dela i spušta ga tek kad zatreba.</li></ul>`],
        ["Isto i obrnuto", `
          <p>Niz razlika i ${problem("0303", "range_sum_query_immutable", "", "zbirovi od početka")} su obrnute radnje. Tamo se niz ne menja, a pita se za zbir mnogih opsega: jedan prolaz unapred, pa dva čitanja po pitanju. Ovde se mnogi opsezi menjaju, a pita se jednom: dva upisa po naredbi, pa jedan prolaz na kraju.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Niz razlika sa jednim mestom više.</b> Isto rešenje bez ${code("if let")}, uz ${concept("truncate", "truncate")} na kraju.</li>
          <li><b>Upis v samo na desni kraj, pa prolaz zdesna.</b> Isti postupak u ogledalu: mesto pre opsega dobija −v. Ništa se ne dobija.</li>
          <li><b>${concept("podela-na-blokove", "Podela na blokove")} od oko √n mesta.</b> Naredba ceo blok obeleži jednim brojem, a pojedinačno menja samo ivice. I naredba je tada O(√n), pa gubi od niza razlika; korisna je kad se usput i čita.</li></ul>`],
      ],
    },
  });
})();
