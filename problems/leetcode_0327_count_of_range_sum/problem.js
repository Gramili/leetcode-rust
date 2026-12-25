// Count of Range Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const parts = (n) => `${n} ${plural(n, "deo", "dela", "delova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const signed = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const list = (a) => `[${a.map(show).join(", ")}]`;
  const MAX_N = 7, TOP = 99;

  // ---------- račun ----------
  const total = (a) => a.reduce((s, v) => s + v, 0);
  const sumsOf = (a) => a.reduce((p, x) => [...p, p.at(-1) + x], [0]);
  /** Svi delovi [od, do) sa zbirom u opsegu, po početku. */
  const goodParts = ({ a, lower, upper }) => range(a.length).flatMap((i) => range(a.length - i).map((d) => [i, i + d + 1])).filter(([i, j]) => { const s = total(a.slice(i, j)); return lower <= s && s <= upper; });
  const low = (i) => i & -i;

  // ---------- crtanje ----------
  const P = 80, S = 60;
  const X = (i, n) => (W - n * P) / 2 + i * P + (P - S) / 2, edge = (i, n) => (W - n * P) / 2 + i * P;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const row = (a, look, y = 40) => [label("nl", 24, y - 10, "nums"), ...a.map((v, i) => mark.cell("a" + i, X(i, a.length), y, S, 38, show(v), { size: 17, state: look(i) }))];
  /** Prefiksni zbirovi stoje na granicama; null je zbir koji još nije izračunat. */
  const borders = (sums, n, look, y = 116) => [label("sl", 24, y - 10, "zbir levo od granice"), ...range(n + 1).map((i) => mark.cell("s" + i, edge(i, n) - 26, y, 52, 32, sums[i] == null ? "" : show(sums[i]), { size: 15, sub: i, state: sums[i] == null ? "ghost" : look(i) }))];
  const span = (key, from, to, n, y, t, state) => [mark.link(key, X(from, n), y, X(to - 1, n) + S, y, { state }), label(key + "t", (X(from, n) + X(to - 1, n) + S) / 2, y + 18, t, { anchor: "middle", size: 13 })];
  const between = (x, y) => (x === y ? `tačno ${show(x)}` : `od ${show(x)} do ${show(y)}`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko delova ima zbir u opsegu", height: 290,
    lead: "Prebroj <b>neprekidne</b> delove niza čiji je zbir u opsegu od <code>lower</code> do <code>upper</code>, sa oba kraja. Traži se samo broj, ne i sami delovi.",
    frames(input) {
      const { a, lower, upper } = input, n = a.length, good = goodParts(input), sums = sumsOf(a), f = [];
      f.push({ say: `Niz ima ${numbers(n)}, pa ima ${n} · ${n + 1} / 2 = ${n * (n + 1) / 2} neprekidnih delova. Broje se oni sa zbirom ${between(lower, upper)}.` });
      const longestFirst = [...good].sort((p, q) => q[1] - q[0] - (p[1] - p[0]) || p[0] - q[0]);
      const picked = [...new Set([good.find((p) => p[1] - p[0] === 1), longestFirst[0], longestFirst[1]].filter(Boolean))];
      for (const [i, j] of picked) { const s = sums[j] - sums[i]; f.push({ part: [i, j], text: `zbir ${show(s)}`, say: `${j - i === 1 ? `Sam broj ${show(a[i])} je deo dužine 1` : `Deo od mesta ${i} do mesta ${j - 1} ima zbir ${show(s)}`}, i računa se.${s === lower || s === upper ? ` Zbir je baš na ivici opsega, a obe ivice su uključene.` : ""}` }); }
      const bad = range(n).map((i) => [i, i + 1]).find(([i]) => a[i] < lower || a[i] > upper);
      if (bad) f.push({ part: bad, bad: true, text: `zbir ${show(a[bad[0]])}, van opsega`, say: `Sam broj ${show(a[bad[0]])} je van opsega. Ali duži deo koji ga sadrži može da bude dobar, jer drugi brojevi vraćaju zbir. Zato se ništa ne sme odbaciti unapred.` });
      f.push({ sums, text: "zbir dela = razlika dva zbira", say: `Na svakoj granici neka piše zbir svega levo od nje. Zbir dela je razlika dva takva broja, pa se zapravo broje <b>parovi granica</b>: raniji zbir r i kasniji s, sa s − r ${between(lower, upper)}.` });
      f.push({ sums, done: true, answer: good.length, text: `odgovor: ${good.length}`, say: `Odgovor je <b>${good.length}</b>.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, inside = (i) => f.part && i >= f.part[0] && i < f.part[1], state = f.bad ? "compare" : "found";
      const m = row(a, (i) => (!f.part ? "idle" : inside(i) ? state : "dim"));
      if (f.sums) m.push(...borders(f.sums, n, () => (f.done ? "seen" : "idle")));
      if (f.part) m.push(...span("p", ...f.part, n, 98, `dužina ${f.part[1] - f.part[0]}`, state));
      if (f.text) m.push(center("t", 250, f.text));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[-2, 5, -1]")} i opseg od −2 do 2 odgovor je 3: sam broj −2, sam broj −1, i ceo niz, čiji je zbir 2. Dva dela sa istim zbirom se broje posebno ako su na različitim mestima.</p>`],
      ["Od delova do parova", `
        <p>${concept("prefiksni-zbirovi", "Prefiksni zbirovi")} pretvaraju pitanje o delu u pitanje o paru. Za kasniji zbir s, raniji zbir r je dobar kad važi lower ≤ s − r ≤ upper, a to je isto što i:</p>
        <pre>s − upper  ≤  r  ≤  s − lower</pre>
        <p>Granice su zamenile mesta: ${code("upper")} daje donju, a ${code("lower")} gornju. To je najčešća greška u ovom zadatku.</p>`],
      ["Dva uslova odjednom", `
        <p>Raniji zbir mora da bude <b>levo</b> i u <b>opsegu</b>. Isto kao u zadatku ${`<a href="../leetcode_0315_count_of_smaller_numbers_after_self/index.html">Count of Smaller Numbers After Self</a>`}, jedan uslov se potroši redosledom obrade, a drugi ostaje da se prebroji. Tamo je drugi uslov „manji od“, a ovde „između dva broja“.</p>`],
      ["Granice iz zadatka", `
        <ul><li>Od 1 do 100.000 brojeva, svaki bilo koji 32-bitni.</li>
        <li>Granice opsega su od −100.000 do 100.000, i lower ≤ upper.</li>
        <li>Odgovor sigurno staje u 32 bita.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Prelivanje.</b> Zbir 100.000 brojeva od po dve milijarde je 2 · 10¹⁴. Zbirovi moraju da budu ${code("i64")}, iako su i ulaz i izlaz ${code("i32")}.</li>
        <li><b>Prazan početak.</b> Delovima od mesta 0 odgovara raniji zbir 0, pre prvog broja. Ko ga ne uključi, izgubi sve takve delove.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Svaki početak, pa svaki kraj", height: 230,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki početak se deo produžava za po jedan broj i zbir se dopunjava. Svaki zbir se uporedi sa opsegom.",
    pro: "Bez dodatne memorije; za desetak brojeva niko nije brži", con: "Za 100.000 brojeva je to pet milijardi sabiranja",
    why: [["Prednost", "Prepisan tekst zadatka, pa u testovima služi kao provera."], ["Mana", "Posao raste sa kvadratom dužine, ma kakav bio ulaz."]],
    frames({ a, lower, upper }) {
      const n = a.length, f = [], ok = (s) => lower <= s && s <= upper;
      let count = 0, adds = 0;
      f.push({ count, adds, hl: ["let mut count = 0;"], say: `Broji se od nule. Dobar je svaki zbir ${between(lower, upper)}.` });
      for (let i = 0; i < n; i++) {
        let sum = 0; const before = count, good = [];
        for (let j = i; j < n; j++) {
          sum += a[j]; adds++;
          if (ok(sum)) { count++; good.push(sum); }
          if (i === 0) f.push({ count, adds, part: [0, j + 1], sum, hit: ok(sum), hl: ["count += i32::from(wanted.contains(&sum));"], say: `Od mesta 0 do ${j}: zbir je ${show(sum)}, ${ok(sum) ? `u opsegu. Do sada ${count}.` : "van opsega."}${j === 0 ? " Sledeći deo je duži samo za jedan broj, pa se ne sabira iznova." : ""}` });
        }
        if (i > 0) f.push({ count, adds, part: [i, n], sum, hit: good.length > 0, hl: ["for start in 0..nums.len() {"], say: `Početak ${i}: ${n - i === 1 ? "samo jedan deo" : `${parts(n - i)}, sve do kraja niza`}. ${good.length ? `U opsegu ${plural(good.length, "je zbir", "su zbirovi", "su zbirovi")} ${good.map(show).join(", ")}: ${before} + ${good.length} = ${count}.` : "Nijedan nije u opsegu."}` });
      }
      f.push({ count, adds, done: true, answer: count, hl: ["pub fn count_range_sum"], say: `Odgovor je <b>${count}</b>, posle ${n} · ${n + 1} / 2 = ${adds} sabiranja.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, m = row(a, (i) => (f.done ? "seen" : !f.part ? "idle" : i >= f.part[0] && i < f.part[1] ? (f.hit ? "found" : "active") : i < f.part[0] ? "dim" : "idle"));
      if (f.part) m.push(...span("p", ...f.part, n, 98, `zbir ${show(f.sum)}`, f.hit ? "found" : "active"));
      return [...m, center("b", 170, `dobrih delova: ${f.count}`), label("c", W / 2, 204, `sabiranja: ${f.adds}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Kad je početak stalan, a kraj se pomera za jedno mesto, novi zbir je stari plus jedan broj. Svaki deo je zato jedno sabiranje i jedna provera opsega.</p>`],
      ["Zašto se ne može ranije stati", `
        <p>Brojevi mogu da budu negativni. Zbir koji je prešao ${code("upper")} može ponovo da padne u opseg, pa se svaki početak mora ispratiti do kraja niza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: n · (n + 1) / 2 sabiranja. Za 10.000 brojeva 50 miliona, za 100.000 pet milijardi. <b>Memorija, O(1).</b></p>`],
      ["Zašto je na desetak brojeva ipak najbrže", `
        <p>Nema nijednog zauzimanja memorije ni sortiranja. Za 10 brojeva je to 55 sabiranja, a ostala rešenja za to vreme jedva da pripreme svoje nizove.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("lower..=upper")} je opseg sa oba kraja, a ${code("contains")} proverava oba poređenja.</li>
        <li>${code("i32::from(bool)")} daje 0 ili 1, pa se sabira bez grananja.</li>
        <li>${concept("i64-from", "i64::from")} proširuje svaki broj pre sabiranja, a ne posle.</li></ul>`],
    ],
  };

  // ---------- 2. uređen spisak ----------
  const sorted = {
    id: "uredjen_spisak", tab: "2. Uređen spisak", name: "Uređen spisak zbirova", file: "sorted_list", technique: ["Prefix sums", "Binary search"], title: "Broj zbirova u opsegu je razlika dva mesta", height: 340,
    time: "O(n²)", space: "O(n)",
    lead: "Raniji zbirovi se drže uređeni. Oni koji su u traženom opsegu tada stoje jedan do drugog, pa se ne broje: dve binarne pretrage nađu gde počinju i gde se završavaju.",
    pro: "Najkraći put do ideje, i radi dok brojevi stižu jedan po jedan", con: "Ubacivanje pomera sve iza sebe, pa je najgori slučaj i dalje kvadratan",
    why: [["Prednost", "Kad su svi brojevi pozitivni, svaki novi zbir ide na kraj i ništa se ne pomera."], ["Mana", "Na dugačkom nizu bez reda pomeranje proguta sve što je pretraga uštedela."]],
    frames({ a, lower, upper }) {
      const f = [], sums = [0];
      let seen = [{ s: 0, id: 0 }], count = 0, sum = 0, moved = 0, told = false;
      f.push({ seen, sums: [...sums], count, moved, put: 0, hl: ["seen.push(0);"], say: "U spisku je na početku samo 0: zbir pre prvog broja." });
      a.forEach((x, i) => {
        sum += x; sums.push(sum);
        const from = seen.filter((e) => e.s < sum - upper).length, to = seen.filter((e) => e.s <= sum - lower).length, k = to - from;
        count += k;
        f.push({ seen, sums: [...sums], count, moved, at: i + 1, from, to, hl: ["count += to - from;"], say: `Zbir je ${show(sum)}. Raniji treba da bude ${lower === upper ? `tačno ${show(sum)} − ${signed(lower)} = ${show(sum - lower)}` : `od ${show(sum)} − ${signed(upper)} = ${show(sum - upper)} do ${show(sum)} − ${signed(lower)} = ${show(sum - lower)}`}. ${k ? `Takvih je ${to} − ${from} = ${k}.` : `Takvih nema: obe pretrage su stale na mestu ${from}.`}${i === 0 ? " Svaki takav je početak jednog dobrog dela koji se završava ovde." : ""}` });
        const at = seen.filter((e) => e.s < sum).length, push = seen.length - at;
        moved += push;
        seen = [...seen.slice(0, at), { s: sum, id: i + 1 }, ...seen.slice(at)];
        f.push({ seen, sums: [...sums], count, moved, at: i + 1, put: at, hl: ["seen.insert(at, sum);"], say: push ? `${show(sum)} se ubacuje na mesto ${at}, a ${push} iza njega ${plural(push, "se pomera", "se pomeraju", "se pomera")} udesno.${told ? "" : " To je skupi deo ovog rešenja."}` : `${show(sum)} ide na kraj spiska, pa se ništa ne pomera.` });
        told ||= push > 0;
      });
      f.push({ seen, sums: [...sums], count, moved, done: true, answer: count, hl: ["pub fn count_range_sum"], say: `Odgovor je <b>${count}</b>. Ukupno pomeranja: ${moved}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, m = [...row(a, (i) => (i === f.at - 1 ? "active" : f.done || i < f.at ? "seen" : "idle")), ...borders(f.sums, n, (i) => (i === f.at ? "active" : "seen"))];
      m.push(label("vl", 24, 210, "seen: raniji zbirovi, uređeno"));
      for (const p of range(n + 1)) if (p >= f.seen.length) m.push(mark.cell("e" + p, edge(p, n) - 26, 220, 52, 34, "", { state: "ghost" }));
      f.seen.forEach(({ s, id }, p) => m.push(mark.cell("v" + id, edge(p, n) - 26, 220, 52, 34, show(s), { size: 15, state: f.from != null ? (p >= f.from && p < f.to ? "found" : "seen") : f.put === p ? "active" : f.put != null && p > f.put ? "compare" : "seen" })));
      return [...m, center("b", 292, `dobrih delova: ${f.count}`), label("c", W / 2, 322, `pomeranja: ${f.moved}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Obilazak sleva potroši uslov „raniji“: u spisku su samo zbirovi koji su već prošli. Ostaje pitanje koliko ih je u opsegu. U uređenom spisku je to neprekidan deo, pa je broj razlika njegovog kraja i početka. Oba nalazi ${concept("binarna-pretraga", "binarna pretraga")}.</p>`],
      ["Jedno poređenje strogo, drugo ne", `
        <p>Početak je prvo mesto na kom više ne važi ${code("s < sum - upper")}, a kraj prvo mesto na kom više ne važi ${code("s <= sum - lower")}. Obe ivice opsega su uključene, i zato su znaci različiti. Ko u oba stavi isti znak, izgubi zbirove jednake jednoj ivici.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. Pretrage su O(log n), ali ubacivanje pomera sve iza sebe, u proseku pola spiska. Pomeranje je kopiranje celog bloka memorije, pa je do stotinak brojeva gotovo neprimetno. Za 100.000 brojeva spisak ima 800 KB, i vidi se jasno.</p>
        <p><b>Memorija, O(n).</b></p>`],
      ["Može li uređen skup iz biblioteke", `
        <p>${concept("btreeset", "BTreeSet")} ubacuje u O(log n), ali ne ume da kaže koliko je elemenata u opsegu, osim da prođe kroz sve. Osim toga čuva svaku vrednost samo jednom, a ovde isti zbir sme da se ponovi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "partition_point")} radi sa proizvoljnim uslovom, pa ista funkcija daje i strogu i blagu ivicu. ${code("binary_search")} bi kod ponovljenih zbirova smeo da vrati bilo koji od njih.</li>
        <li>${concept("vec-insert", "Vec::insert")} na mesto jednako dužini je isto što i ${code("push")}.</li></ul>`],
    ],
  };

  // ---------- 3. Fenvikovo stablo ----------
  const fenwick = {
    id: "fenwick", tab: "3. Fenvikovo stablo", name: "Fenvikovo stablo", file: "fenwick", technique: ["Prefix sums", "Fenwick tree", "Coordinate compression"], title: "Evidencija viđenih zbirova, bez pomeranja", height: 420,
    time: "O(n log n)", space: "O(n)",
    lead: "Svi zbirovi su poznati unapred, pa svaki dobije redni broj po veličini. Fenvikovo stablo za te brojeve pamti koliko je viđeno, i zbir bilo kog početka daje u nekoliko čitanja.",
    pro: "O(n log n) za svaki ulaz, a između koraka odmah zna broj za svaki kraj", con: "Za svaki zbir tri binarne pretrage i tri prolaza kroz stablo, sve po razbacanim mestima u memoriji",
    why: [["Prednost", "Ubacivanje menja nekoliko brojača, umesto da pomera pola spiska."], ["Mana", "Na dugačkom nizu je sporije od spajanja, koje memoriju čita redom."]],
    frames({ a, lower, upper }) {
      const sums = sumsOf(a), known = [...new Set(sums)].sort((x, y) => x - y), m = known.length, tree = Array(m + 1).fill(0), f = [];
      const snap = (o) => f.push({ known, tree: [...tree], ...o }), path = (k) => { const p = []; for (; k > 0; k &= k - 1) p.push(k); return p; }, seen = (p) => total(p.map((k) => tree[k]));
      let count = 0, told = false;
      snap({ from: 0, count, bare: true, hl: ["known.dedup();"], say: `Svi zbirovi se izračunaju unapred, urede, i ponovljeni izbace. Ostaje ${m} ${plural(m, "različit zbir", "različita zbira", "različitih zbirova")}: ${list(known)}. Redni broj u tom spisku zamenjuje sam zbir.` });
      snap({ from: 0, count, hl: ["let mut tree = vec![0; known.len() + 1];"], say: `Stablo ima po jedno polje za svaki različit zbir. Svako broji viđene zbirove iz opsega koji pokriva. Još ništa nije viđeno.` });
      sums.forEach((s, i) => {
        const lo = known.filter((v) => v < s - upper).length, hi = known.filter((v) => v <= s - lower).length, A = path(hi), B = path(lo), x = seen(A), y = seen(B);
        count += x - y;
        snap({ from: i, at: i, count, plus: A, minus: B, span: [lo, hi], hl: ["count += seen(&tree, to) - seen(&tree, from);"], say: `Granica ${i}, zbir ${show(s)}. Traže se raniji zbirovi ${between(s - upper, s - lower)}. ${hi === lo ? "Takvog zbira nema ni među svima, pa se ništa ne dodaje." : `Do gornje ivice je viđeno ${x}, ispod donje ${y}, pa se dodaje ${x} − ${y} = ${x - y}.`}${i === 0 ? " Ništa još nije zabeleženo, pa je i to 0." : ""}` });
        const put = []; for (let k = known.indexOf(s) + 1; k <= m; k += low(k)) put.push(k);
        for (const k of put) tree[k]++;
        snap({ from: i + 1, at: i, count, put, hl: ["tree[i] += 1;", "i += i & i.wrapping_neg();"], say: told ? `Beleži se ${show(s)}: ${plural(put.length, "uvećava", "uvećavaju", "uvećava")} se ${put.length} ${plural(put.length, "polje", "polja", "polja")}.` : `Tek posle pitanja se beleži ${show(s)}, da ne bi brojao sam sebe kada je 0 u opsegu. ${put.length > 1 ? "Uvećavaju se sva polja" : "Uvećava se polje"} čiji opseg sadrži taj zbir.` });
        told = true;
      });
      snap({ from: sums.length, count, done: true, answer: count, hl: ["pub fn count_range_sum"], say: `Odgovor je <b>${count}</b>. Nijedan zbir nije pomeren, samo su uvećavani brojači.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, sums = sumsOf(a), m = f.known.length, cw = 84, x0 = (W - m * cw) / 2;
      const out = [label("sl", 24, 30, "sums, po granicama"), ...sums.map((s, i) => mark.cell("s" + i, edge(i, n) - 26, 40, 52, 34, show(s), { size: 15, sub: i, state: i === f.at ? "active" : i < f.from ? "seen" : "idle" }))];
      out.push(label("tl", 24, 130, "tree: svako polje pokriva zbirove ispod sebe"));
      for (let i = 1; i <= m; i++) {
        const plus = f.plus?.includes(i), minus = f.minus?.includes(i);
        out.push(mark.cell("t" + i, x0 + (i - low(i)) * cw + 2, 252 - Math.log2(low(i)) * 36, low(i) * cw - 4, 32, f.bare ? "" : f.tree[i], { size: 15, state: f.bare ? "ghost" : plus && minus ? "dim" : plus ? "found" : minus ? "compare" : f.put?.includes(i) ? "active" : f.tree[i] ? "seen" : "idle" }));
      }
      f.known.forEach((v, r) => out.push(mark.cell("k" + r, x0 + r * cw + 14, 298, cw - 28, 30, show(v), { size: 15, state: f.span && r >= f.span[0] && r < f.span[1] ? "found" : f.put && v === sums[f.at] ? "active" : "idle" })));
      out.push(label("kl", W / 2, 350, "known: različiti zbirovi, uređeno", { anchor: "middle", size: 13 }), center("b", 396, `dobrih delova: ${f.count}`));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Isto pitanje kao kod uređenog spiska, ali se viđeni zbirovi ne ređaju, nego broje. ${concept("fenvikovo-stablo", "Fenvikovo stablo")} i upis i zbir početka radi u O(log n). Broj viđenih u opsegu je razlika dva takva početka.</p>`],
      ["Zašto redni brojevi", `
        <p>Zbirovi idu do 2 · 10¹⁴, pa ne mogu da budu mesta u nizu. Različitih ima najviše n + 1. ${concept("sazimanje-koordinata", "Sažimanje koordinata")} svakom dodeli redni broj, a redosled ostane isti, i to je jedino što poređenje sa opsegom traži. Ivice opsega se obično ne nalaze među zbirovima, pa se i one prevedu binarnom pretragom.</p>`],
      ["Zašto prvo pitanje, pa upis", `
        <p>Kad opseg sadrži 0, zbir s je i sam u svom opsegu. Da je već upisan, brojao bi se i prazan deo, i to po jednom za svaku granicu.</p>`],
      ["Na slici", `
        <p>Zelena polja se sabiraju, narandžasta oduzimaju, a polje koje je u oba puta je prigušeno, jer se poništi. Kako struktura radi iznutra, korak po korak je na stranici <a href="../../data_structures/fenwick_tree/index.html">Fenwick tree</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: sortiranje, pa za svaki zbir tri pretrage i tri prolaza kroz stablo, svaki do 17 koraka. <b>Memorija, O(n)</b>: dva niza zbirova i stablo, za 100.000 brojeva 2 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("seen")} je unutrašnja funkcija, a ne zatvorenje. Tabelu dobija kao parametar, pa između dva poziva sme da se menja.</li>
        <li>${code("dedup")} izbacuje samo susedne iste, zato ide tek posle sortiranja. Vidi ${concept("dedup", "dedup")}.</li>
        <li>${code("i & i.wrapping_neg()")} je najniža jedinica rednog broja; vidi ${concept("wrapping-neg", "wrapping_neg")}.</li></ul>`],
    ],
  };

  // ---------- 4. sortiranje spajanjem ----------
  const merge = {
    id: "spajanje", tab: "4. Sortiranje spajanjem", name: "Sortiranje spajanjem", file: "merge_sort", best: true, technique: ["Prefix sums", "Merge sort", "Two pointers"], title: "Prebroj između polovina, pa ih spoji", height: 270,
    time: "O(n log n)", space: "O(n)",
    lead: "Zbirovi se sortiraju spajanjem. Pre svakog spajanja su obe polovine uređene, a cela leva je od ranijih granica. Zato se dobri parovi između njih prebroje jednim prolazom sa dva pokazivača.",
    pro: "O(n log n) za svaki ulaz, najbrže na dugačkom nizu, i memoriju čita redom", con: "Mora da ima ceo niz unapred; na nizu do stotinak brojeva ga prostija rešenja stižu ili prestižu",
    why: [["Zašto je izabrano", "Ima najbolju složenost u najgorem slučaju i najkraće vreme na dugačkim nizovima, u sva tri merena rasporeda."], ["Ključ", "Kad su obe polovine uređene, traženi opseg se od jednog do drugog desnog zbira pomera samo udesno."]],
    frames({ a, lower, upper }) {
      let now = sumsOf(a).map((s, id) => ({ s, id }));
      const n = now.length, f = [], told = {};
      let half = 1, count = 0;
      const snap = (o) => f.push({ list: now, half, count, ...o });
      snap({ hl: ["sum += i64::from(x);"], say: `Prvo se izračunaju zbirovi po granicama, njih ${n}. Traže se parovi: raniji r i kasniji s, sa razlikom s − r ${between(lower, upper)}. Ispod svakog je njegova granica.` });
      while (half < n) {
        snap({ open: true, hl: ["while half < sums.len() {"], say: half === 1 ? "Delovi od po jednog zbira su sami po sebi uređeni. Uzimaju se dva po dva: levi i desni." : `Uređeni su delovi od po ${half}. Uzimaju se dva po dva. Unutar delova je sve već prebrojano, ostaju samo parovi <b>između</b> levog i desnog.` });
        for (let start = 0; start < n; start += 2 * half) {
          const L = now.slice(start, start + half), R = now.slice(start + half, start + 2 * half), block = [start, start + L.length, start + L.length + R.length];
          if (!R.length) { snap({ block, alone: true, hl: ["block.split_at(half.min(block.len()));"], say: `Ostatak nema desnu polovinu, pa nema ni parova za brojanje.` }); continue; }
          let from = 0, to = 0;
          R.forEach((r, q) => {
            const old = [from, to];
            while (from < L.length && L[from].s < r.s - upper) from++;
            while (to < L.length && L[to].s <= r.s - lower) to++;
            count += to - from;
            snap({ block, right: q, win: [from, to], hl: ["count += to - from;"], say: `Desni ${show(r.s)}: levi treba da bude ${between(r.s - upper, r.s - lower)}. ${to > from ? `${plural(to - from, "Takav je", "Takva su", "Takvih je")} ${to - from}: ${L.slice(from, to).map((e) => show(e.s)).join(", ")}.` : "Takvog nema."}${q > 0 && !told.move ? ` Pošto je ${show(r.s)} ${r.s > R[q - 1].s ? "veće od" : "jednako kao"} ${show(R[q - 1].s)}, obe ivice su nastavile odatle gde su stale (${old[0]} i ${old[1]}), bez vraćanja na početak.` : ""}` });
            if (q > 0) told.move = true;
          });
          const merged = [...L, ...R].sort((x, y) => x.s - y.s);
          now = [...now.slice(0, start), ...merged, ...now.slice(start + merged.length)];
          snap({ block, sorted: true, hl: ["block.sort();"], say: told.sort ? `Dve polovine se spoje: ${list(merged.map((e) => e.s))}.` : `Kad su parovi prebrojani, polovine se spoje u jedan uređen deo: ${list(merged.map((e) => e.s))}. Brojanje mora da bude <b>pre</b> toga, jer se posle više ne zna ko je bio levo.` });
          told.sort = true;
        }
        half *= 2;
      }
      snap({ done: true, answer: count, hl: ["pub fn count_range_sum"], say: `Svi zbirovi su u jednom uređenom delu. Odgovor je <b>${count}</b>, posle ${Math.ceil(Math.log2(n))} ${plural(Math.ceil(Math.log2(n)), "prolaza", "prolaza", "prolaza")}. Svaki par granica je bio na proveri tačno jednom.` });
      return f;
    },
    draw(f, { lower, upper }) {
      const n = f.list.length, cw = 88, x0 = (W - n * cw) / 2, [s, mid, e] = f.block ?? [-1, -1, -1], m = [label("l", 24, 34, "sums: zbir, ispod je granica")];
      f.list.forEach(({ s: v, id }, p) => {
        const inside = p >= s && p < e, state = f.done ? "found" : f.open ? (Math.floor(p / f.half) % 2 ? "compare" : "active") : !f.block ? "idle" : !inside ? "dim" : f.sorted || f.alone ? "seen" : p < mid ? (p - s >= f.win[0] && p - s < f.win[1] ? "found" : "seen") : p === mid + f.right ? "active" : "compare";
        m.push(mark.cell("v" + id, x0 + p * cw + 12, 50, cw - 24, 40, show(v), { size: 17, sub: `gr. ${id}`, state }));
      });
      if (f.block) {
        const line = (key, p, q, t) => [mark.link(key, x0 + p * cw + 14, 124, x0 + q * cw - 14, 124), label(key + "t", x0 + (p + q) * cw / 2, 144, t, { anchor: "middle", size: 13 })];
        m.push(...(f.sorted ? line("lw", s, e, "spojeno") : f.alone ? line("lw", s, e, "sam") : [...line("lw", s, mid, "levi"), ...line("rw", mid, e, "desni")]));
      }
      const r = f.right != null && f.block && !f.sorted ? f.list[mid + f.right].s : null;
      m.push(center("w", 194, r != null ? `levi ${between(r - upper, r - lower)}: ima ih ${f.win[1] - f.win[0]}` : f.done ? "gotovo" : f.open ? `spajaju se delovi dužine ${f.half}` : f.block ? "bez brojanja" : "zbirovi po granicama"), label("b", W / 2, 236, `dobrih delova: ${f.count}`, { anchor: "middle", size: 15 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("sortiranje-spajanjem", "Sortiranje spajanjem")} u svakom prolazu ima dva uređena dela, a sve iz levog je od ranijih granica nego sve iz desnog. Uslov „raniji“ je time ispunjen za ceo deo odjednom. Ostaje da se za svaki desni zbir prebroji koliko je levih u opsegu, a levi su uređeni, pa su dobri jedan do drugog.</p>`],
      ["Zašto brojanje ima svoj prolaz", `
        <p>Kod ${concept("inverzije", "inverzija")} se broji usput, dok se spaja, jer je pitanje „ko je manji“ isto ono po kom se i sortira. Ovde uslov nije isti: traži se razlika u opsegu. Zato prvo ide poseban prolaz koji samo broji, a tek onda spajanje.</p>`],
      ["Zašto se ivice nikad ne vraćaju", `
        <p>Desni zbirovi rastu, pa rastu i ${code("sum - upper")} i ${code("sum - lower")}. Levi koji je bio premali za jedan desni zbir je premali i za svaki sledeći. Zato ${code("from")} i ${code("to")} zajedno naprave najviše dvaput onoliko koraka koliko ima levih, a ne za svaki desni iznova.</p>`],
      ["Zašto se svaki par broji tačno jednom", `
        <p>Dve granice su na početku u različitim delovima, a na kraju u istom. Postoji tačno jedno spajanje u kom je jedna u levom, a druga u desnom. Tada se proveri njihova razlika, i nikad više.</p>`],
      ["Spajanje preko sort", `
        <p>Umesto ručnog spajanja stoji ${code("block.sort()")}. Stabilno sortiranje iz biblioteke prvo potraži delove koji su već uređeni, i njih samo spoji. Ovde su to baš dve polovine, pa je posao linearan. Izmereno je ovako bar jednako brzo kao ručno pisana petlja, a kod je kraći. ${code("sort_unstable")} ne bi bio dobra zamena, jer nije napravljen da koristi dva uređena dela.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: za 100.000 brojeva 17 prolaza, a u svakom se svaki zbir pogleda nekoliko puta. <b>Memorija, O(n)</b>: zbirovi od po 8 bajtova, 800 KB, i pomoćni prostor za spajanje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("chunks_mut(2 * half)")} daje delove koji smeju da se menjaju, a poslednji ume da bude kraći. Bez ${code("half.min(block.len())")} bi ${concept("split-at", "split_at")} na njemu prekinuo program.</li>
        <li>${code("left")} i ${code("right")} su pozajmice iz ${code("block")}. Poslednji put se koriste u petlji, pa je ${code("block.sort()")} posle nje dozvoljen, bez ikakvog dodatnog bloka.</li>
        <li>Brojač je ${code("usize")}, a u ${code("i32")} se pretvara tek na kraju; zadatak garantuje da staje.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 327, title: "Count of Range Sum", difficulty: "Teško", url: "https://leetcode.com/problems/count-of-range-sum/",
    meta: {
      date: "2026-12-25",
      card: "neslaganje-redosleda",
      summary: "Prebroj neprekidne delove niza čiji je zbir u zadatom opsegu.",
      topics: ["Array", "Inversions", "Sorting", "Subsequence and subarray"],
      techniques: ["Binary search", "Brute force", "Coordinate compression", "Fenwick tree", "Merge sort", "Prefix sums", "Two pointers"],
      structures: ["Fenwick tree", "Vec"],
      rust: ["chunks", "dedup", "i64::from", "partition_point", "split_at", "Vec::insert", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 30 }, { id: "lower", label: "lower", size: 6 }, { id: "upper", label: "upper", size: 6 }],
      presets: [
        { label: "Sedam brojeva", values: { a: "2, -3, 4, -1, -2, 5, -4", lower: "-1", upper: "2" } },
        { label: "LeetCode 1", values: { a: "-2, 5, -1", lower: "-2", upper: "2" } },
        { label: "LeetCode 2: jedan broj", values: { a: "0", lower: "0", upper: "0" } },
        { label: "Tačno jedan zbir", values: { a: "1, 2, -3, 3, 0, -2, 2", lower: "3", upper: "3" } },
        { label: "Same nule: svi delovi", values: { a: "0, 0, 0, 0", lower: "0", upper: "0" } },
        { label: "Nijedan deo", values: { a: "10, 20, 30, 40", lower: "-5", upper: "5" } },
      ],
      parse(q) {
        const clean = (s) => s.replace(/−/g, "-").trim(), items = clean(q.a).split(",").map((s) => s.trim()).filter(Boolean), ends = [clean(q.lower), clean(q.upper)];
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > TOP)) throw new Error(`niz: za prikaz celi brojevi od −${TOP} do ${TOP}.`);
        if (ends.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 999)) throw new Error("lower i upper: za prikaz celi brojevi od −999 do 999.");
        const [lower, upper] = ends.map((s) => Number(s) || 0);
        if (lower > upper) throw new Error("lower ne sme da bude veće od upper.");
        return { a: items.map((s) => Number(s) || 0), lower, upper };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = [1, 4, 20, TOP][Math.floor(rnd() * 4)], pick = () => Math.floor(rnd() * (2 * top + 1)) - top, [x, y] = [pick(), pick()];
        return { a: range(n).map(pick), lower: Math.min(x, y), upper: Math.max(x, y) };
      },
      /** Nezavisno od scena: svaki deo se sabere iznova. */
      valid: (input, ans) => ans === goodParts(input).length,
    },
    scenes: [task, brute, sorted, fenwick, merge],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "bilo koji 32-bitni"], ["small", "od −1.000 do 1.000"], ["positive", "od 1 do 1.000"]],
      race: [100, 1000, 10000],
      benchNote: "Medijana 15 merenja (za spora rešenja 3), <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, a opseg je od −1.000 do 1.000. U vreme ulazi i oslobađanje ulaznog niza. Gruba sila za 100.000 brojeva nije merena.",
      verdictTitle: "Izabrano: sortiranje spajanjem",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => r1(a / b);
        const t = (v) => (v < 1e3 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1e3)} µs` : v < 1e9 ? `${r1(v / 1e6)} ms` : `${r1(v / 1e9)} s`);
        const N = 100000, r = at("random", N), s = at("small", N), p = at("positive", N), b = at("random", 10000), k = at("random", 10), names = { brute_force: "gruba sila", sorted_list: "uređen spisak", fenwick: "Fenvikovo stablo" }, kinds = { random: "bilo koji 32-bitni", small: "od −1.000 do 1.000", positive: "od 1 do 1.000" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((q) => row[q] != null && row[q] < row.merge_sort * 0.95).map((q) => `<li>${names[q]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[q])} prema ${t(row.merge_sort)}</li>`)));
        return `<p>Za ${num(N)} bilo kojih brojeva traje ${t(r.merge_sort)}, za male ${t(s.merge_sort)}, a za pozitivne ${t(p.merge_sort)}.</p>
        <ul><li><b>Zašto ne Fenvikovo stablo:</b> ista složenost, ali na istim nizovima traje ${t(r.fenwick)}, ${t(s.fenwick)} i ${t(p.fenwick)}, dakle ${x(r.fenwick, r.merge_sort)}, ${x(s.fenwick, s.merge_sort)} i ${x(p.fenwick, p.merge_sort)} puta duže.</li>
        <li><b>Zašto ne uređen spisak:</b> za ${num(N)} bilo kojih brojeva ${t(r.sorted_list)}. Kad su svi pozitivni, ništa se ne pomera i traje ${t(p.sorted_list)}, ali ulaz ne biramo mi.</li>
        <li><b>Zašto ne gruba sila:</b> već za 10.000 brojeva ${t(b.brute_force)} prema ${t(b.merge_sort)}.</li>
        <li><b>Gde izabrano gubi</b> (više od 5 %):${loses.length ? `<ul>${loses.join("")}</ul>` : " ni na jednoj merenoj veličini i rasporedu."}</li>
        <li><b>Kad se kreće od delova od po 16 zbirova</b>, rešenih grubom silom: ${t(k.blocks)} umesto ${t(k.merge_sort)} za 10 brojeva, a ${t(r.blocks)} umesto ${t(r.merge_sort)} za ${num(N)}. Na malom nizu se vidi, na velikom jedva.</li></ul>`;
      },
      article: [
        ["Kako se troše dva uslova", `
          <table><thead><tr><th>rešenje</th><th>„raniji“</th><th>„u opsegu“</th><th>najskuplji korak</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>početak pre kraja</td><td>provera svakog zbira</td><td>n · (n + 1) / 2 sabiranja</td></tr>
          <tr><td>uređen spisak</td><td>obilazak sleva</td><td>dve binarne pretrage</td><td>pomeranje pri ubacivanju</td></tr>
          <tr><td>Fenvikovo stablo</td><td>obilazak sleva</td><td>razlika dva početka</td><td>pretrage i čitanja po razbacanim mestima</td></tr>
          <tr><td>sortiranje spajanjem</td><td>leva polovina je ranija</td><td>dva pokazivača</td><td>spajanje, log₂ n puta</td></tr></tbody></table>`],
        ["Zašto je ovde izabrano obrnuto nego u zadatku 315", `
          <p>U zadatku ${`<a href="../leetcode_0315_count_of_smaller_numbers_after_self/index.html#fenwick">315</a>`} je izabrano Fenvikovo stablo, a spajanje je sporije. Razlike su dve. Tamo su vrednosti mali brojevi i same služe kao mesta u stablu; ovde su zbirovi ogromni, pa svaki prvo mora da se traži binarnom pretragom. Tamo uz svaku vrednost putuje i njeno mesto, jer se odgovor traži za svako mesto posebno; ovde se traži samo ukupan broj, pa se premeštaju goli zbirovi.</p>`],
        ["Kad je opseg jedna vrednost", `
          <p>Ako je lower = upper, dovoljno je pamtiti koliko puta je viđen svaki zbir, i pitati za jedan: O(n), kao u zadatku ${`<a href="../leetcode_0325_maximum_size_subarray_sum_equals_k/index.html">325</a>`}, samo sa brojanjem umesto prvog mesta. Za širok opseg to ne pomaže, jer bi trebalo pitati za svaku vrednost u njemu.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Početak od delova od po 16.</b> Ista ideja, sa grubom silom za najmanje delove. Izmereno je iznad. Dobitak na dugačkom nizu je mali, a rešenje dobija još jednu petlju i jedan broj koji treba objasniti.</li>
          <li><b>Fenvikovo stablo sa unapred izračunatim rednim brojevima.</b> Pretrage se mogu zameniti sa dva pokazivača kroz uređene zbirove. Čitanja iz stabla i dalje skaču po memoriji. Nije mereno.</li>
          <li><b>Uravnoteženo stablo sa veličinama podstabala.</b> Radi isto što i uređen spisak, bez pomeranja, ali Rust takvu strukturu u biblioteci nema, a napisana ručno je najduža od svih.</li></ul>`],
      ],
    },
  });
})();
