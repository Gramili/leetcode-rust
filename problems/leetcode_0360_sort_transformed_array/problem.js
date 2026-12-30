// Sort Transformed Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const sg = (v) => String(v).replace("-", "−").replace(".", ",");
  const list = (a) => `[${a.map(sg).join(", ")}]`;
  const MAX_N = 9;

  // ---------- račun ----------
  const F = ({ a, b, c }) => (x) => a * x * x + b * x + c || 0;
  const sortedUp = (v) => [...v].sort((x, y) => x - y);
  /** Formula kako se piše: 2x² − 4x + 1. */
  function formula({ a, b, c }) {
    const parts = [[a, "x²"], [b, "x"], [c, ""]].filter(([k]) => k !== 0);
    if (!parts.length) return "0";
    return parts.map(([k, t], i) => `${i ? (k < 0 ? " − " : " + ") : k < 0 ? "−" : ""}${Math.abs(k) === 1 && t ? "" : Math.abs(k)}${t}`).join("");
  }
  const vertex = ({ a, b }) => (a ? -b / (2 * a) : null);
  const inside = (q) => { const v = vertex(q); return v != null && v > q.nums[0] && v < q.nums.at(-1); };

  // ---------- crtanje ----------
  const CW = 68, LX = 128, X = (i) => LX + i * CW;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const row = (key, y, name, a, look, id = (i) => i) => [label(key + "_", 14, y + 23, name), ...a.map((v, i) => mark.cell(key + id(i), X(i), y, CW - 6, 34, v == null ? "" : sg(v), { size: String(v).length > 4 ? 15 : 17, state: v == null ? "ghost" : look(i) }))];
  const PT = 212, PB = 372;
  /** Kriva kroz sve brojeve niza, i tačka za svaki različit broj. */
  function plot(q, look = () => "idle", o = {}) {
    const f = F(q), lo = q.nums[0], hi = q.nums.at(-1), v = vertex(q), m = [], span = hi - lo, N = 32;
    const xs = Array.from({ length: N + 1 }, (_, i) => lo + (span * i) / N), ys = xs.map(f), top = Math.max(...ys), low = Math.min(...ys);
    const px = (x) => (span ? 150 + ((x - lo) / span) * 460 : W / 2), py = (y) => (top === low ? (PT + PB) / 2 : PB - ((y - low) / (top - low)) * (PB - PT));
    if (span) for (let i = 0; i < N; i++) m.push(mark.link("k" + i, px(xs[i]), py(ys[i]), px(xs[i + 1]), py(ys[i + 1]), { state: "seen" }));
    if (inside(q)) m.push(mark.link("tv", px(v), PT - 8, px(v), PB + 10, { state: o.vertex ? "compare" : "ghost" }), label("tt", px(v), PB + 28, `teme: x = ${sg(Math.round(v * 100) / 100)}`, { anchor: "middle", size: 13 }));
    q.nums.forEach((x, i) => { if (i && q.nums[i - 1] === x) return; m.push(mark.cell("d" + x, px(x) - 8, py(f(x)) - 8, 16, 16, "", { round: true, over: true, state: look(i, q.nums.lastIndexOf(x)) })); });
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Uređeno pre računanja, a posle nije", height: 450,
    lead: "Niz je uređen. Na svaki broj se primeni <code>f(x) = ax² + bx + c</code>, a rezultati treba opet da budu uređeni, po mogućstvu bez uređivanja.",
    frames(q) {
      const { nums, a } = q, n = nums.length, v = nums.map(F(q)), up = sortedUp(v), out = [], far = nums.reduce((s, x, i) => (Math.abs(x) >= Math.abs(nums[s]) ? i : s), 0), top = v.indexOf(Math.max(...v));
      const messy = v.some((x, i) => i && x < v[i - 1]), falls = v.every((x, i) => !i || x <= v[i - 1]);
      out.push({ note: `f(x) = ${formula(q)}`, say: `Dat je uređen niz od ${n} ${plural(n, "broja", "broja", "brojeva")} i funkcija f(x) = ${formula(q)}. Kriva ispod je ta funkcija, a tačke su brojevi iz niza.` });
      out.push({ v, note: messy ? "vrednosti nisu uređene" : "vrednosti su uređene", say: `Ispod svakog broja je njegova vrednost. ${!messy ? `Ovog puta su i one uređene rastuće. To zavisi od brojeva a, b i c, i na to ne može da se računa.` : falls ? "Uređene su, ali <b>opadajuće</b>." : "Uređenost je nestala: vrednosti prvo idu u jednom smeru, pa u drugom."}` });
      out.push({ v, vertex: true, ends: true, note: a > 0 ? "a > 0: najveće su na krajevima" : a < 0 ? "a < 0: najmanje su na krajevima" : "a = 0: prava, bez temena", say: a ? `Nije baš sve izgubljeno. Parabola ima teme, i sa svake njegove strane ide samo u jednom smeru. Pošto je a ${a > 0 ? "pozitivno, otvorena je nagore, i <b>najveća</b>" : "negativno, otvorena je nadole, i <b>najmanja</b>"} vrednost je sigurno na jednom od dva kraja niza.` : `Kad je a = 0, kriva je prava i temena nema. Vrednosti idu samo u jednom smeru, pa su i najveća i najmanja na krajevima.` });
      if (a > 0 && v[far] !== v[top] && Math.abs(nums[far]) !== Math.abs(nums[top])) out.push({ v, far, top, note: "daleko od temena, a ne od nule", say: `Zamka: broj ${sg(nums[far])} je najdalji od nule, ali najveću vrednost, ${sg(v[top])}, ima ${sg(nums[top])}. Važno je rastojanje od <b>temena</b>, a ono je u nuli samo kad je b = 0.` });
      out.push({ v, up, done: true, answer: up, note: "odgovor", say: `Odgovor je <b>${list(up)}</b>.` });
      return out;
    },
    draw(f, q) {
      const last = q.nums.length - 1, end = (i, j = i) => i === 0 || j === last;
      const look = (i, j) => (f.far != null ? (i === f.top ? "found" : j === f.far || i === f.far ? "compare" : "seen") : f.ends && end(i, j) ? "active" : f.done ? "seen" : "idle");
      return [...row("x", 14, "nums", q.nums, (i) => look(i)), ...(f.v ? row("v", 58, "f(x)", f.v, (i) => look(i)) : []), ...(f.up ? row("r", 114, "odgovor", f.up, () => "found") : []), ...plot(q, look, f), strong(434, f.note)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Senzor meri veličinu x, a zanima nas f(x). Merenja su već poređana po x; treba ih poređati po f(x). Primeri, oba za niz ${code("[-4, -2, 2, 4]")}:</p>
        <pre>a =  1, b = 3, c = 5   ->   [3, 9, 15, 33]
a = -1, b = 3, c = 5   ->   [-23, -5, 1, 7]</pre>`],
      ["Šta ostaje od uređenosti", `
        <p>Parabola ima najviše jedno mesto na kome menja smer, teme na x = −b / 2a. Levo i desno od njega je monotona. Vrednosti uređenog niza su zato najviše <b>dva</b> uređena dela, zalepljena kod temena: opadajući pa rastući za a &gt; 0, rastući pa opadajući za a &lt; 0.</p>
        <p>Obično uređivanje to ne koristi. Kad se zna, ostaje samo spajanje dva uređena dela, a to je posao za jedan prolaz.</p>`],
      ["Tri oblika krive", `
        <ul><li><b>a &gt; 0</b>: otvorena nagore, najveće vrednosti su na krajevima niza.</li>
        <li><b>a &lt; 0</b>: otvorena nadole, na krajevima su najmanje.</li>
        <li><b>a = 0</b>: prava. Raste za b &gt; 0, opada za b &lt; 0, a za b = 0 su sve vrednosti jednake c. Formula za teme bi ovde delila nulom, pa je bolje rešenje kome teme ne treba.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 200 brojeva, uređenih rastuće, mogu i da se ponavljaju.</li>
        <li>Brojevi i a, b, c su od −100 do 100. Najveća vrednost je 100 · 100² + 100 · 100 + 100 = 1.010.100, i staje u ${code("i32")}.</li>
        <li>Dodatno pitanje traži O(n).</li></ul>`],
      ["Teme ne mora da bude u nizu", `<p>Kad je teme levo ili desno od svih brojeva, jedan od dva dela je prazan, a vrednosti su već uređene, u jednom ili drugom smeru. Rešenje to ne sme da shvati kao poseban slučaj: ko kreće od „srednjeg“ broja niza, tu će pogrešiti.</p>`],
    ],
  };

  // ---------- 1. uređivanje ----------
  const sorting = {
    id: "uredjivanje", tab: "1. Izračunaj i uredi", name: "Izračunaj i uredi", file: "compute_and_sort", technique: ["Sorting"], title: "Zaboravi da je niz bio uređen", height: 450,
    time: "O(n log n)", space: "O(1)",
    lead: "Izračunaju se sve vrednosti, pa se urede. Ovo radi za svaku funkciju, i baš zato ne koristi ništa što se o paraboli zna.",
    pro: "Dva reda koda, i radi za svaku funkciju, a ne samo za parabolu", con: "Ne koristi uređenost ulaza, pa na dužem nizu zaostaje",
    why: [["Prednost", "Nema slučajeva po znaku broja a, i nema pokazivača."], ["Mana", "Dodatno pitanje traži O(n), a ovo to nije."]],
    frames(q) {
      const { nums } = q, v = nums.map(F(q)), order = v.map((x, i) => i).sort((s, t) => v[s] - v[t] || s - t), out = [], MAP = "let mut values: Vec<i32> = nums.iter().map(|x| a * x * x + b * x + c).collect();";
      out.push({ v: [], note: `f(x) = ${formula(q)}`, hl: ["pub fn sort_transformed_array"], say: `Prvi korak ne gleda redosled: za svaki broj se izračuna f(x) = ${formula(q)}.` });
      v.forEach((x, i) => out.push({ v: v.slice(0, i + 1), at: i, note: `f(${sg(nums[i])}) = ${sg(x)}`, hl: [MAP], say: i === 0 ? `f(${sg(nums[0])}) = ${sg(x)}.` : `f(${sg(nums[i])}) = ${sg(x)}. ${x < v[i - 1] ? "Manje je od prethodne." : x > v[i - 1] ? "Veće je od prethodne." : "Jednako prethodnoj."}` }));
      out.push({ v, order, note: "uređeno", hl: ["values.sort_unstable();"], say: `Vrednosti se urede kao bilo koji niz. ${v.length > 1 ? "Poređenja koja se pritom prave uglavnom potvrđuju ono što se iz oblika krive već zna." : "Jedan broj je već uređen."}` });
      out.push({ v, order, done: true, answer: order.map((i) => v[i]), note: "odgovor", hl: ["pub fn sort_transformed_array"], say: `Odgovor je <b>${list(order.map((i) => v[i]))}</b>.` });
      return out;
    },
    draw(f, q) {
      const n = q.nums.length, look = (i, j = i) => (f.done ? "found" : f.at != null && f.at >= i && f.at <= j ? "active" : i < f.v.length ? "seen" : "idle");
      const vals = f.order ? row("v", 58, "values", f.order.map((i) => f.v[i]), () => (f.done ? "found" : "active"), (i) => f.order[i]) : row("v", 58, "values", Array.from({ length: n }, (_, i) => f.v[i]), (i) => (i === f.at ? "active" : "seen"));
      return [...row("x", 14, "nums", q.nums, (i) => (i === f.at ? "active" : "idle")), ...vals, ...plot(q, look), strong(434, f.note)];
    },
    article: [
      ["Ideja", `<p>Zadatak se podeli na dva poznata posla: izračunaj, pa uredi. Vidi ${concept("sortiranje", "Sortiranje")}.</p>`],
      ["Zašto je tačno", `<p>Odgovor je po definiciji uređen niz svih vrednosti, a to se ovde i pravi. Nijedna osobina parabole nije potrebna, pa nema šta ni da se pogreši.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>. <b>Memorija, O(1)</b> pored odgovora: ${code("values")} jeste odgovor, a ${code("sort_unstable")} uređuje u mestu. Za najviše 200 brojeva je i ovo sasvim dovoljno brzo.</p>`],
      ["Zar uređivanje ne prepozna dva dela?", `<p>Jedan uređen deo prepozna. Kad je teme van niza, vrednosti samo rastu ili samo opadaju, pa ih ${code("sort_unstable")} vidi kao gotove ili ih obrne. Stabilno ${code("sort")} je građeno na spajanju uređenih delova, pa bi trebalo da mu dva dela odgovaraju. Na ovako kratkim nizovima to nije pomoglo: izmereno je, i brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("a * x * x")} množi broj i vezu ka broju (${code("&i32")}). Rust to dozvoljava, pa zvezdica nije potrebna.</li><li>Redosled jednakih brojeva se ne vidi, pa stabilno uređivanje ne bi ništa donelo.</li></ul>`],
    ],
  };

  // ---------- 2. od temena ----------
  const mid = {
    id: "od_temena", tab: "2. Od temena", name: "Od temena ka krajevima", file: "from_vertex", technique: ["Binary search", "Merging sorted arrays"], title: "Preseci kod temena, pa spoji dva dela", height: 450,
    time: "O(n)", space: "O(1)",
    lead: "Binarna pretraga nađe gde je teme. Levo i desno od njega su dva uređena dela, i spajaju se kao dva uređena niza, počev od temena.",
    pro: "Pokazuje pravu građu problema: dva uređena dela i jedno spajanje", con: "Presek, dva dela koja mogu da ostanu prazna, i obrtanje na kraju za a < 0",
    why: [["Prednost", "Može da stane posle prvih nekoliko: najbliži temenu izlaze prvi."], ["Mana", "Svaki korak pita i da li je neki deo potrošen, a kod krajeva to nije potrebno."]],
    frames(q) {
      const { nums, a, b } = q, n = nums.length, f = F(q), v = nums.map(f), slope = nums.map((x) => 2 * a * x + b || 0), left = (s) => (a < 0 ? s > 0 : s < 0), cut = slope.filter(left).length, out = [], got = [];
      const CMP = "(Some(l), Some(r)) => (l < r) == (a >= 0),";
      const snap = (o) => out.push({ cut, got: [...got], l, r, ...o });
      let l = cut - 1, r = cut;
      out.push({ slope, got: [], note: "nagib: 2ax + b", hl: ["let slope = 2 * a * x + b;"], say: `Nagib krive kod broja x je 2ax + b, ovde ${formula({ a: 0, b: 2 * a, c: b })}. U drugom redu je izračunat za svaki broj. ${a === 0 ? "Pošto je a = 0, svuda je isti." : "Kod temena menja znak, i to samo jednom."} Zato može da se traži ${concept("binarna-pretraga", "binarnom pretragom")}, a ne mora ni da se izračuna za sve.` });
      out.push({ slope, cut, got: [], note: `levo: ${cut}, desno: ${n - cut}`, hl: ["let cut = nums.partition_point(|x| {"], say: `${code("partition_point")} nađe prvi broj koji više nije levo od temena. Levi deo ima ${cut} ${plural(cut, "broj", "broja", "brojeva")}, desni ${n - cut}.${cut === 0 || cut === n ? " Jedan deo je prazan, i to je ispravan slučaj." : ""}` });
      while (l >= 0 || r < n) {
        const both = l >= 0 && r < n, fromLeft = both ? (v[l] < v[r]) === (a >= 0) : l >= 0, i = fromLeft ? l : r, first = !got.length;
        got.push(v[i]);
        const pair = [l, r];
        if (fromLeft) l--; else r++;
        snap({ took: i, note: both ? `${sg(v[pair[0]])} ili ${sg(v[pair[1]])}: ${a >= 0 ? "manja" : "veća"} je ${sg(v[i])}` : `ostao je samo ${fromLeft ? "levi" : "desni"} deo`, hl: both ? [CMP] : [fromLeft ? "(Some(_), None) => true," : "(None, Some(_)) => false,"], say: both ? (first ? `Najbliži temenu sa leve strane ima vrednost ${sg(v[pair[0]])}, a sa desne ${sg(v[pair[1]])}. Uzima se ${a >= 0 ? "manja" : "veća, jer je teme najviša tačka"}: ${sg(v[i])}.` : `${sg(v[pair[0]])} levo, ${sg(v[pair[1]])} desno. Uzima se ${sg(v[i])}, pa se sa te strane ide korak dalje od temena.`) : `${first ? "Jedan deo je prazan od početka, pa nema šta da se poredi." : "Druga strana je potrošena."} Prepisuje se ${sg(v[i])}.` });
      }
      if (a < 0) { got.reverse(); snap({ note: "obrnuto", hl: ["answer.reverse();"], say: `${got.length > 1 ? "Vrednosti su izlazile od najveće. Još se ceo niz obrne." : "Obrtanje jednog broja ne menja ništa, ali se svejedno izvrši."}` }); }
      snap({ done: true, answer: [...got], note: "odgovor", hl: ["pub fn sort_transformed_array"], say: `Odgovor je <b>${list(got)}</b>.` });
      return out;
    },
    draw(f, q) {
      const n = q.nums.length, v = q.nums.map(F(q)), used = (i) => f.l != null && i > f.l && i < f.r;
      const look = (i, j = i) => (f.done ? "found" : f.took != null && f.took >= i && f.took <= j ? "active" : used(i) && used(j) ? "found" : f.cut == null ? "idle" : i < f.cut ? "compare" : "seen");
      return [...row("x", 14, "nums", q.nums, (i) => look(i)), ...(f.slope ? row("v", 58, "nagib", f.slope, (i) => look(i)) : row("v", 58, "f(x)", v, (i) => look(i))), ...row("r", 114, "answer", Array.from({ length: n }, (_, i) => f.got[i]), (i) => (f.done ? "found" : i === f.got.length - 1 && f.took != null ? "active" : "seen")), ...plot(q, look, { vertex: true }), strong(434, f.note)];
    },
    article: [
      ["Ideja", `<p>Vrednosti su dva uređena dela, zalepljena kod temena. Kad se levi čita unazad, oba kreću od temena i idu u istom smeru. Ostatak je ${concept("spajanje-sortiranih-nizova", "spajanje uređenih nizova")}, kao u zadatku ${problem("0088", "merge_sorted_array", "kopija", "Merge Sorted Array")}.</p>`],
      ["Kako se nađe teme bez deljenja", `<p>Formula −b / 2a deli, i za a = 0 ne postoji. Znak nagiba 2ax + b kaže isto: menja se tačno kod temena. Za a = 0 je nagib svuda b, pa svi brojevi završe na istoj strani, i to na pravoj. Za b &lt; 0 vrednosti opadaju, svi su „levo“, i čitanjem unazad izlaze rastuće.</p>`],
      ["Zašto je tačno", `<p>U svakom koraku su kandidati prvi preostali levo i prvi preostali desno. Svaki je najbliži temenu na svojoj strani, pa je kod a ≥ 0 najmanji u svom delu. Manji od njih dvojice je najmanji od svih preostalih. Za a &lt; 0 isto važi sa „najveći“, i zato se na kraju niz obrne.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: pretraga O(log n), spajanje O(n). <b>Memorija, O(1)</b> pored odgovora, jer se delovi čitaju pravo iz ulaza.</p>`],
      ["Zašto nije izabrano", `<p>Spajanje mora stalno da pita da li je neki deo potrošen. Kad se krene od krajeva, tog pitanja nema: dok ima ijednog broja, oba pokazivača pokazuju na nešto. Ovo rešenje ipak ima jednu prednost: kad treba samo nekoliko vrednosti najbližih temenu, stane čim ih nađe.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "partition_point")} traži mesto na kome uslov prestaje da važi.</li>
        <li>${concept("peekable", "peekable")} dozvoljava da se sledeći član pogleda, a da se ne potroši.</li>
        <li>${code("answer.extend(left.next())")} radi jer se ${code("Option")} ponaša kao niz od nula ili jednog člana. Vidi ${concept("extend", "extend")}.</li></ul>`],
    ],
  };

  // ---------- 3. od krajeva ----------
  const two = {
    id: "dva_pokazivaca", tab: "3. Od krajeva", name: "Dva pokazivača od krajeva", file: "two_pointers", best: true, technique: ["Two pointers", "Merging sorted arrays"], title: "Na jednom od krajeva je uvek sledeća vrednost", height: 450,
    time: "O(n)", space: "O(1)",
    lead: "Kod a ≥ 0 najveća preostala vrednost je na levom ili desnom kraju, pa se odgovor popunjava od kraja. Kod a < 0 je na krajevima najmanja, i popunjava se od početka.",
    pro: "Jedno poređenje po vrednosti, bez traženja temena i bez praznih delova", con: "Smer popunjavanja zavisi od znaka broja a, i lako se obrne",
    why: [["Zašto je izabrano", "Najbolja složenost, i u merenju najbrže kad je teme unutar niza."], ["Ključ", "Prava i konstanta (a = 0) prolaze istim putem, bez posebnog slučaja."]],
    frames(q) {
      const { nums, a } = q, n = nums.length, v = nums.map(F(q)), up = a >= 0, out = [], got = Array(n).fill(null), PICK = "let take_left = (left > right) == up;", PUT = "answer[slot] = if take_left { left } else { right };";
      let l = 0, r = n, told = false;
      out.push({ raw: true, l, r, got: [...got], note: "niz pre računanja", hl: ["pub fn sort_transformed_array"], say: `Ulaz je uređen niz, a funkcija je f(x) = ${formula(q)}.` });
      out.push({ l, r, got: [...got], note: `f(x) = ${formula(q)}`, hl: ["*x = a * *x * *x + b * *x + c;"], say: `Prvo se svaki broj zameni svojom vrednošću, u istom nizu. Sami brojevi više nisu potrebni.` });
      out.push({ l, r, got: [...got], dir: true, note: up ? "piše se od kraja" : "piše se od početka", hl: ["let up = a >= 0;"], say: up ? `a = ${a}, dakle nije negativno. Na krajevima su <b>najveće</b> vrednosti, a njima je mesto na kraju odgovora. Zato se piše zdesna nalevo.` : `a = ${sg(a)} je negativno. Na krajevima su <b>najmanje</b> vrednosti, pa se piše od početka odgovora.` });
      for (let step = 0; step < n; step++) {
        const L = v[l], R = v[r - 1], left = L > R === up, slot = up ? n - 1 - step : step, one = r - l === 1;
        got[slot] = left ? L : R;
        const at = [l, r - 1];
        const why = one ? `Ostala je jedna vrednost, ${sg(R)}. Oba pokazivača su na njoj, pa nije važno koji je uzme.` : L === R ? `Na oba kraja je ${sg(L)}. Kad je jednako, svejedno je sa koje strane se uzme${told ? "" : `: druga ostaje na svom kraju i dolazi odmah sledeća`}.` : `${sg(L)} levo, ${sg(R)} desno. ${up ? "Veća" : "Manja"} je ${sg(got[slot])}, i ide na mesto ${slot}.${step === 0 ? ` Nijedna od preostalih ne može da bude ${up ? "veća" : "manja"}, jer su sve između ova dva kraja.` : ""}`;
        if (L === R && !one) told = true;
        if (left) l++; else r--;
        out.push({ l, r, at, took: left ? at[0] : at[1], slot, got: [...got], note: one ? "poslednja" : `${sg(L)} ${L > R ? ">" : L < R ? "<" : "="} ${sg(R)}`, hl: [PICK, PUT], say: why });
      }
      out.push({ l, r, got: [...got], done: true, answer: [...got], note: "odgovor", hl: ["pub fn sort_transformed_array"], say: `Odgovor je <b>${list(got)}</b>, posle ${n} ${plural(n, "poređenja", "poređenja", "poređenja")}. Teme nigde nije traženo.` });
      return out;
    },
    draw(f, q) {
      const v = q.nums.map(F(q)), n = q.nums.length;
      const look = (i, j = i) => (f.done ? "found" : f.took != null && f.took >= i && f.took <= j ? "active" : f.at && f.at.some((k) => k >= i && k <= j) ? "compare" : i < f.l || j >= f.r ? "dim" : "idle");
      const m = [...row("x", 14, f.raw ? "nums" : "nums: f(x)", f.raw ? q.nums : v, (i) => look(i))];
      if (f.at) m.push(...(f.at[0] === f.at[1] ? [mark.pointer("l", X(f.at[0]) + 31, 52, "l = r − 1")] : [mark.pointer("l", X(f.at[0]) + 31, 52, "l"), mark.pointer("r", X(f.at[1]) + 31, 52, "r − 1")]));
      m.push(...row("r", 114, "answer", f.got, (i) => (f.done ? "found" : i === f.slot ? "active" : "seen")));
      if (f.dir) m.push(label("dir", LX + (n * CW) / 2, 104, q.a >= 0 ? "← od kraja" : "od početka →", { anchor: "middle" }));
      return [...m, ...plot(q, look), strong(434, f.note)];
    },
    article: [
      ["Ideja", `<p>Umesto da se traži teme, kreće se od krajeva niza. Tu su vrednosti najdalje od temena. ${concept("dva-pokazivaca", "Dva pokazivača")} idu jedan ka drugom, i u svakom koraku se uzme onaj kraj koji je na redu.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi a ≥ 0 i bilo koji deo niza od l do r. Kriva u tom delu prvo opada pa raste, ili radi samo jedno od toga. Vrednost u sredini zato ne može da bude veća od obe vrednosti na krajevima. Veći od dva kraja je dakle najveća preostala vrednost, i njeno mesto u odgovoru je tačno određeno: poslednje slobodno.</p>
        <p>Za a &lt; 0 se sve okrene: manji kraj je najmanja preostala, i ide na prvo slobodno mesto.</p>`],
      ["Zašto a = 0 nije poseban slučaj", `<p>Kod prave je na jednom kraju uvek najveća vrednost, pa isti postupak uzima stalno sa iste strane. Kad je i b = 0, sve je jednako i svejedno je odakle se uzima. Prava bi mogla da se obradi i kao a &lt; 0, od početka; važno je samo da se poređenje i smer pisanja menjaju <b>zajedno</b>.</p>`],
      ["Zamka: obrnut smer", `<p>Najčešća greška je popunjavanje od početka i kad je a &gt; 0. Krajevi tada daju najveću vrednost, a ona bi stala na mesto najmanje. Odgovor ispadne uređen, ali opadajuće. Greška se ne vidi na ulazu sa a &lt; 0, pa uvek treba probati oba znaka.</p>`],
      ["Bez grananja", `<p>Sa koje strane dolazi sledeća vrednost praktično je slučajno, i procesor ne može da pogodi ishod običnog ${code("if")}. Zato se ovde uslov pretvara u broj 0 ili 1 i dodaje na pokazivač. Oblik sa ${code("if")} je izmeren uz ostale. Kad je teme van niza, on je brži, jer se tada uvek uzima ista strana i pogađanje uspeva. Isto se sreće i u ${concept("pretraga-bez-grananja", "pretrazi bez grananja")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: n računanja i n poređenja. <b>Memorija, O(1)</b> pored odgovora. Vrednosti se upisuju preko brojeva iz ulaza, koje je funkcija dobila u vlasništvo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("r")} pokazuje <b>iza</b> poslednje preostale. Da pokazuje na nju, posle uzimanja jedine preostale sa mesta 0 bi postao −1, a ${code("usize")} to ne može.</li>
        <li>${code("(left > right) == up")} okreće poređenje kad je a negativno, bez dve odvojene petlje.</li>
        <li>${code("mut nums")} u potpisu menja samo to što funkcija radi sa svojim nizom, a ne i način na koji se poziva.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 360, title: "Sort Transformed Array", difficulty: "Srednje", url: "https://leetcode.com/problems/sort-transformed-array/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: za do nekoliko stotina vrednosti je dovoljno izračunati i urediti, a spajanje dva uređena izvora je već na kartici spajanje-uredjenih",
      summary: "Vrednosti ax² + bx + c za uređen niz, opet uređene, bez uređivanja.",
      topics: ["Array", "Math", "Sorting"],
      techniques: ["Binary search", "Merging sorted arrays", "Sorting", "Two pointers"],
      structures: ["Vec"],
      rust: ["extend", "partition_point", "peekable", "rev", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums (uređen)", size: 26 }, { id: "a", label: "a", size: 3 }, { id: "b", label: "b", size: 3 }, { id: "c", label: "c", size: 3 }],
      presets: [
        { label: "Teme nije u nuli", values: { nums: "-6 -3 -1 2 4 7", a: "2", b: "-4", c: "1" } },
        { label: "LeetCode 1", values: { nums: "-4 -2 2 4", a: "1", b: "3", c: "5" } },
        { label: "LeetCode 2: a < 0", values: { nums: "-4 -2 2 4", a: "-1", b: "3", c: "5" } },
        { label: "a = 0, opada", values: { nums: "-3 0 1 5 8", a: "0", b: "-2", c: "3" } },
        { label: "Teme desno od niza", values: { nums: "1 2 4 5 7", a: "1", b: "-20", c: "0" } },
        { label: "Jednake vrednosti u parovima", values: { nums: "0 1 1 2 3", a: "1", b: "-3", c: "0" } },
        { label: "Jedan broj", values: { nums: "5", a: "-2", b: "1", c: "0" } },
      ],
      parse(q) {
        const nums = q.nums.replace(/[[\]]/g, "").replace(/−/g, "-").split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 20) throw new Error(`nums: „${t}“ nije ceo broj od −20 do 20.`); return +t || 0; });
        if (!nums.length || nums.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (nums.some((x, i) => i && x < nums[i - 1])) throw new Error("nums: niz mora da bude uređen rastuće.");
        const num = (k, top) => { const t = q[k].trim().replace("−", "-"); if (!/^-?\d+$/.test(t) || Math.abs(+t) > top) throw new Error(`${k}: ceo broj od −${top} do ${top}.`); return +t || 0; };
        return { nums, a: num("a", 5), b: num("b", 50), c: num("c", 50) };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), any = (t) => r(2 * t + 1) - t, top = [3, 9, 20][r(3)];
        const nums = Array.from({ length: 1 + r(MAX_N) }, () => any(top)).sort((x, y) => x - y), a = r(5) ? any(5) : 0;
        return { nums, a, b: r(3) ? any(12) : any(50), c: any(50) };
      },
      /** Nezavisno od scena: iste vrednosti, izbrojane, i nijedna manja od prethodne. */
      valid({ nums, a, b, c }, ans) {
        const left = nums.map((x) => (a * x + b) * x + c);
        return ans.length === nums.length && ans.every((x, i) => { const at = left.findIndex((y) => y === x); left.splice(at, 1); return at >= 0 && (!i || ans[i - 1] <= x); });
      },
    },
    scenes: [task, sorting, mid, two],
    compare: {
      nLabel: "dužina niza",
      layouts: [["up", "a > 0, teme u nizu"], ["down", "a < 0, teme u nizu"], ["side", "teme van niza"]],
      race: [10, 50, 100, 200],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz i drugačije a, b i c. Zadatak dozvoljava najviše 200 brojeva, pa se do te dužine i meri. U vreme ulazi i oslobađanje memorije.",
      verdictTitle: "Izabrano: dva pokazivača od krajeva",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const u = at("up", 200), d = at("down", 200), s = at("side", 200), ten = at("up", 10);
        const names = { compute_and_sort: "izračunaj i uredi", from_vertex: "od temena" }, kinds = { up: "a > 0", down: "a < 0", side: "teme van niza" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((f) => r[f] < r.two_pointers * 0.97).map((f) => `${names[f]}, ${LC.esc(kinds[l])}, n = ${num(r.n)}: ${t(r[f])} prema ${t(r.two_pointers)}`)));
        return `<p>O(n), jedno poređenje po vrednosti. Niz od 200 brojeva, sa temenom unutra, reši za ${t(u.two_pointers)}, a za a &lt; 0 za ${t(d.two_pointers)}.</p>
        <ul><li><b>Zašto ne izračunaj i uredi:</b> ${t(u.compute_and_sort)} za 200 brojeva, ${x(u.compute_and_sort, u.two_pointers)} puta duže. Za deset brojeva je razlika mala: ${t(ten.compute_and_sort)} prema ${t(ten.two_pointers)}.</li>
        <li><b>Zašto ne od temena:</b> ista složenost, a ${t(u.from_vertex)}, ${x(u.from_vertex, u.two_pointers)} puta duže, uz više slučajeva u kodu.</li>
        <li><b>Koliko vredi pisanje bez grananja:</b> isti postupak sa običnim ${code("if")} traje ${t(u.branching)}. Kad je teme van niza je obrnuto: ${t(s.branching)} prema ${t(s.two_pointers)}.</li>
        <li><b>Stabilno uređivanje</b>, koje ume da spoji gotove delove: ${t(u.stable_sort)} prema ${t(u.compute_and_sort)} za nestabilno.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Kad je teme van niza, sve dolazi sa jedne strane, i tada procesor uspešno pogađa grananje koje ima rešenje od temena.` : "od rešenja sa stranice ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Od krajeva ili od temena", `
          <table><thead><tr><th></th><th>od temena</th><th>od krajeva</th></tr></thead><tbody>
          <tr><td>šta se prvo nađe</td><td>teme, binarnom pretragom</td><td>ništa</td></tr>
          <tr><td>prazan deo</td><td>mora da se proverava u svakom koraku</td><td>ne postoji dok ima ijednog broja</td></tr>
          <tr><td>a = 0</td><td>svi na jednoj strani</td><td>uzima se sa jedne strane</td></tr>
          <tr><td>a &lt; 0</td><td>obrtanje na kraju</td><td>drugi smer pisanja</td></tr>
          <tr><td>prvo izlaze</td><td>najbliži temenu</td><td>najdalji od temena</td></tr></tbody></table>`],
        ["Isti zahvat na drugom mestu", `<p>I ${problem("0088", "merge_sorted_array", "od_kraja", "Merge Sorted Array")} piše od kraja, jer se tamo zna ko je <b>najveći</b>. Tamo je razlog što na kraju ima praznog mesta, a ovde što su najveće vrednosti na krajevima. U oba slučaja se kreće od strane na kojoj se odgovor pouzdano zna.</p>
          <p>Kvadrati uređenog niza su poseban slučaj ovog zadatka, sa a = 1 i b = c = 0. Tada je teme u nuli i dovoljno je porediti apsolutne vrednosti. Ovde to ne važi.</p>`],
        ["Za koje funkcije ovo važi", `<p>Kvadratna funkcija nije uslov. Dovoljno je da funkcija promeni smer najviše jednom: apsolutna vrednost |x − p|, rastojanje od zadate tačke, cena koja raste kad se udaljava od najbolje veličine. Za funkciju trećeg stepena, sa dve promene smera, najveća vrednost može da bude u sredini, i ostaje samo uređivanje ili spajanje tri dela.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Teme formulom −b / 2a.</b> Isto što i rešenje od temena, uz deljenje i poseban slučaj za a = 0.</li>
          <li><b>Dva pokazivača sa odvojenim petljama za a ≥ 0 i a &lt; 0.</b> Isti postupak napisan dvaput.</li>
          <li><b>Brojanje po vrednosti x.</b> Različitih brojeva ima najviše 201, pa bi ponovljeni mogli da se obrade zajedno. Za najviše 200 brojeva u nizu to ne donosi ništa.</li></ul>`],
      ],
    },
  });
})();
