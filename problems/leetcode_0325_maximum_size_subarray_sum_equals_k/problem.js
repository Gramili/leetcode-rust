// Maximum Size Subarray Sum Equals k: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const signed = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const add = (a) => a.map((v, i) => (i ? signed(v) : show(v))).join(" + ");
  const list = (a) => `[${a.map(show).join(", ")}]`;
  const MAX_N = 7, TOP = 99;

  // ---------- račun ----------
  const sumsOf = (a) => a.reduce((p, x) => [...p, p.at(-1) + x], [0]);
  /** Svi delovi [od, do) sa zbirom k, po kraju. */
  const parts = (a, k) => range(a.length).flatMap((j) => range(j + 1).filter((i) => a.slice(i, j + 1).reduce((s, x) => s + x, 0) === k).map((i) => [i, j + 1]));
  const longest = (a, k) => Math.max(0, ...parts(a, k).map(([i, j]) => j - i));

  // ---------- crtanje ----------
  const P = 80, S = 60;
  const X = (i, n) => (W - n * P) / 2 + i * P + (P - S) / 2;
  /** Granica ispred broja i; granica n je iza poslednjeg. */
  const edge = (i, n) => (W - n * P) / 2 + i * P;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const row = (a, look, y = 40) => [label("nl", 24, y - 10, "nums"), ...a.map((v, i) => mark.cell("a" + i, X(i, a.length), y, S, 38, show(v), { size: 17, state: look(i) }))];
  /** Prefiksni zbirovi stoje na granicama; null je zbir koji još nije izračunat. */
  const borders = (sums, n, look, y = 116) => [label("sl", 24, y - 10, "zbir levo od granice"), ...range(n + 1).map((i) => mark.cell("s" + i, edge(i, n) - 26, y, 52, 32, sums[i] == null ? "" : show(sums[i]), { size: 15, sub: i, state: sums[i] == null ? "ghost" : look(i) }))];
  /** Traka ispod dela [od, do). */
  const span = (key, from, to, n, y, t, state) => [mark.link(key, X(from, n), y, X(to - 1, n) + S, y, { state }), label(key + "t", (X(from, n) + X(to - 1, n) + S) / 2, y + 18, t, { anchor: "middle", size: 13 })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najduži deo sa zadatim zbirom", height: 280,
    lead: "Vrati dužinu najdužeg <b>neprekidnog</b> dela niza čiji je zbir tačno <code>k</code>. Ako takvog dela nema, vrati 0. Brojevi mogu da budu i negativni. <b>Premium zadatak.</b>",
    frames({ a, k }) {
      const n = a.length, all = parts(a, k), best = longest(a, k), sums = sumsOf(a), f = [];
      f.push({ say: `Niz ima ${numbers(n)}, a traži se zbir ${show(k)}. Deo je neprekidan: počinje na nekom mestu i ide redom, bez preskakanja.` });
      const shown = all.length > 4 ? [...all.filter((p) => p[1] - p[0] < best).slice(0, 3), all.find((p) => p[1] - p[0] === best)] : all;
      shown.forEach(([i, j], q) => f.push({ part: [i, j], text: `${add(a.slice(i, j))}${j - i > 1 ? ` = ${show(k)}` : ""}`, say: `${j - i === 1 ? `Sam broj ${show(a[i])}` : `Deo od mesta ${i} do mesta ${j - 1}`} ima zbir ${show(k)}, a dužinu ${j - i}.${q === 0 && best > j - i ? " Prvi nađen ne mora da bude i najduži, pa se ide dalje." : j - i === best ? " Dužeg nema." : ""}` }));
      if (!all.length) f.push({ none: true, text: "nijedan deo", say: `Nijedan neprekidan deo nema zbir ${show(k)}, pa je odgovor 0. Prazan deo se ne računa.` });
      f.push({ sums, text: "zbir dela = razlika dva zbira", say: `Neka na svakoj granici piše koliki je zbir svega <b>levo</b> od nje. Zbir dela je tada razlika dva takva broja: iza njegovog kraja, manje ispred njegovog početka.` });
      const pick = all.find((p) => p[1] - p[0] === best);
      if (pick) f.push({ sums, part: pick, ends: pick, text: `${show(sums[pick[1]])} − ${signed(sums[pick[0]])} = ${show(k)}`, say: `Najduži deo: ${show(sums[pick[1]])} − ${signed(sums[pick[0]])} = ${show(k)}. Zadatak zato postaje: nađi dve granice čiji se brojevi razlikuju za ${show(k)}, a koje su što dalje jedna od druge.` });
      f.push({ sums, part: pick, done: true, answer: best, text: `odgovor: ${best}`, say: `Odgovor je <b>${best}</b>.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, inside = (i) => f.part && i >= f.part[0] && i < f.part[1];
      const m = row(a, (i) => (f.none ? "seen" : !f.part ? "idle" : inside(i) ? "found" : "dim"));
      if (f.sums) m.push(...borders(f.sums, n, (i) => (f.ends || f.done ? (f.part?.includes(i) ? "active" : "seen") : "idle")));
      if (f.part) m.push(...span("p", ...f.part, n, 192, `dužina ${f.part[1] - f.part[0]}`, "found"));
      if (f.text) m.push(center("t", 250, f.text));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[1, -1, 5, -2, 3]")} i k = 3 odgovor je 4, jer je 1 − 1 + 5 − 2 = 3. Za ${code("[-2, -1, 2, 1]")} i k = 1 odgovor je 2: to je −1 + 2. Traži se dužina, a ne sam deo.</p>`],
      ["Zašto ne klizni prozor", `
        <p>Kad su svi brojevi pozitivni, prozor je dovoljan: zbir raste kad se proširi, opada kad se skrati. Tako radi ${`<a href="../leetcode_0209_minimum_size_subarray_sum/index.html">Minimum Size Subarray Sum</a>`}. Sa negativnim brojevima duži prozor može da ima i manji zbir, pa se više ne zna na koju stranu treba pomeriti kraj.</p>`],
      ["Od dela do para", `
        <p>Neprekidnih delova ima n · (n + 1) / 2, a granica samo n + 1. ${concept("prefiksni-zbirovi", "Prefiksni zbir")} svake granice se izračuna u jednom prolazu. Posle toga se ne traži deo, nego <b>par</b> brojeva sa razlikom k, od kojih je umanjilac levo.</p>`],
      ["Granice iz zadatka", `
        <ul><li>Od 1 do 200.000 brojeva, svaki od −10.000 do 10.000.</li>
        <li>k je od −1.000.000.000 do 1.000.000.000.</li>
        <li>Zbir svih je najviše dve milijarde po apsolutnoj vrednosti, pa staje u ${code("i32")}. Razlika zbira i k ne mora da stane.</li>
        <li>Na LeetCode-u je zadatak zaključan (premium). Tekst i ograničenja su ovde napisani po sećanju.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Prvi nađen nije najduži.</b> Ni za isti početak se ne sme stati kod prvog pogotka: posle njega može da dođe grupa brojeva čiji je zbir 0.</li>
        <li><b>Deo od samog početka niza.</b> Njemu odgovara granica 0, sa zbirom 0. Ko je zaboravi, promaši upravo najduže delove.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Svaki početak, pa svaki kraj", height: 230,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki početak se deo produžava za po jedan broj, i zbir se dopunjava. Svaki put kad je zbir jednak k, dužina se uporedi sa najboljom.",
    pro: "Bez dodatne memorije; za desetak brojeva niko nije brži", con: "Za 200.000 brojeva je to dvadeset milijardi sabiranja",
    why: [["Prednost", "Prepisan tekst zadatka, u kom nema šta da se pogreši."], ["Mana", "Isti zbirovi se računaju iznova za svaki početak."]],
    frames({ a, k }) {
      const n = a.length, f = [];
      let best = 0, count = 0;
      f.push({ best, count, hl: ["let mut best = 0;"], say: "Najbolja dužina kreće od 0, i to je odgovor ako se nijedan deo ne nađe." });
      for (let i = 0; i < n; i++) {
        let sum = 0; const hits = [];
        for (let j = i; j < n; j++) {
          sum += a[j]; count++;
          const hit = sum === k, better = hit && j - i + 1 > best;
          if (better) best = j - i + 1;
          if (hit) hits.push(j - i + 1);
          if (i === 0) f.push({ best, count, part: [0, j + 1], sum, hit, hl: hit ? ["best = best.max(length);"] : ["sum += x;"], say: `Od mesta 0 do ${j}: zbir je ${show(sum)}${hit ? `, tačno k. Dužina ${j + 1} je ${better ? "najbolja do sada" : "ne bolja od zapisane"}, ali se <b>ne prekida</b>.` : `, a treba ${show(k)}.${j === 0 ? " Sledeći deo je duži samo za jedan broj, pa se ne sabira iznova." : ""}`}` });
        }
        if (i > 0) f.push({ best, count, part: [i, n], sum, hit: hits.length > 0, hl: ["for start in 0..nums.len() {"], say: `Početak ${i}: ${n - i === 1 ? "samo jedan deo" : `${n - i} ${plural(n - i, "deo", "dela", "delova")}, sve do kraja niza`}. ${hits.length ? `Zbir ${show(k)} ${hits.length === 1 ? "ima deo dužine" : "imaju delovi dužina"} ${hits.join(", ")}. Najbolje je ${best}.` : `Nijedan nema zbir ${show(k)}.`}` });
      }
      f.push({ best, count, done: true, answer: best, hl: ["pub fn max_sub_array_len"], say: `Odgovor je <b>${best}</b>, posle ${count} ${plural(count, "sabiranja", "sabiranja", "sabiranja")}: ${n} · ${n + 1} / 2.` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length, m = row(a, (i) => (f.done ? "seen" : !f.part ? "idle" : i >= f.part[0] && i < f.part[1] ? (f.hit ? "found" : "active") : i < f.part[0] ? "dim" : "idle"));
      if (f.part) m.push(...span("p", ...f.part, n, 98, `zbir ${show(f.sum)}`, f.hit ? "found" : "active"));
      return [...m, center("b", 170, `traži se ${show(k)}, najduži do sada: ${f.best}`), label("c", W / 2, 204, `sabiranja: ${f.count}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Deo je određen početkom i krajem. Kad je početak stalan, a kraj se pomera za jedno mesto, novi zbir je stari plus jedan broj. Zato je svaki deo jedno sabiranje i jedno poređenje, a ne novo sabiranje celog dela.</p>`],
      ["Zašto se ne prekida kod pogotka", `
        <p>U ${code("[3, 0, 0, 4]")} za k = 3 i deo dužine 1 i delovi dužine 2 i 3 imaju dobar zbir. Isto se dešava sa ${code("2, −2")} umesto nula. Prekid kod prvog pogotka bi vratio najkraći za taj početak.</p>`],
      ["Moguće skraćenje", `
        <p>Početak i može da da najviše dužinu n − i. Čim je to manje od najbolje zapisane, dalje ne mora da se ide. Kad je odgovor velik, to mnogo uštedi, ali kad odgovora nema, ne uštedi ništa, pa najgori slučaj ostaje isti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: n · (n + 1) / 2 sabiranja. Za 10.000 brojeva 50 miliona, za 200.000 dvadeset milijardi. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(1..).zip(…)")} broji dužinu od 1, u tipu koji traži povratna vrednost, pa nema pretvaranja iz ${code("usize")}. Vidi ${concept("zip", "zip")}.</li>
        <li>Zbir je ${code("i32")}: 200.000 puta 10.000 je dve milijarde, malo ispod granice od 2.147.483.647.</li></ul>`],
    ],
  };

  // ---------- 2. uređeni zbirovi ----------
  const sorting = {
    id: "uredjeni_zbirovi", tab: "2. Uređeni zbirovi", name: "Uređeni zbirovi", file: "sorted_sums", technique: ["Prefix sums", "Sorting", "Two pointers"], title: "Parovi sa razlikom k u uređenom spisku", height: 270,
    time: "O(n log n)", space: "O(n)",
    lead: "Svaki prefiksni zbir se zapiše zajedno sa svojom granicom, pa se spisak uredi po zbiru. Parovi sa razlikom k se tada nađu jednim prolazom, sa dva pokazivača.",
    pro: "Bez heširanja, i ista granica vremena za svaki ulaz; najbrže kad su svi brojevi pozitivni", con: "Na nizu bez reda sortiranje košta više od jednog prolaza sa tabelom",
    why: [["Prednost", "Vreme ne zavisi od toga kako se vrednosti rasporede po tabeli, jer tabele nema."], ["Mana", "Ceo niz mora da se pročita i uredi pre prvog odgovora."]],
    frames({ a, k }) {
      const sums = sumsOf(a).map((s, at) => ({ s, at })), f = [];
      let best = 0, j = 0, told = false;
      f.push({ items: sums, best, hl: ["sums.push((sum, at));"], say: `Zbirovi po granicama, od 0 do ${a.length}. Uz svaki zbir ide i njegova granica, jer će se redosled pokvariti.` });
      const up = [...sums].sort((x, y) => x.s - y.s || x.at - y.at);
      f.push({ items: up, ready: true, best, hl: ["sums.sort_unstable();"], say: "Uređeno po zbiru, a kod istog zbira po granici. Isti zbirovi su sada jedan do drugog, i najranija granica je prva." });
      for (let i = 0; i < up.length;) {
        let end = i; while (end < up.length && up[end].s === up[i].s) end++;
        const { s, at } = up[i], want = s + k, hits = [], old = best, before = j;
        while (j < up.length && up[j].s <= want) { if (up[j].s === want) { hits.push(j); best = Math.max(best, up[j].at - at); } j++; }
        const lens = hits.map((q) => up[q].at - at), dup = end - i > 1 ? ` Zbir ${show(s)} ima ${end - i} granice, a za početak se uzima najranija, ${at}.` : "";
        f.push({ items: up, ready: true, best, group: [i, end], hits, j, want, hl: hits.length ? ["best = best.max(sums[j].1 - start);"] : ["let wanted = i64::from(low) + i64::from(k);"],
          say: `Početak na granici ${at}, zbir ${show(s)}. Kraj treba da ima ${show(s)} + ${signed(k)} = ${show(want)}. ${hits.length ? `Takve su granice: ${hits.map((q) => up[q].at).join(", ")}. ${lens.every((v) => v <= 0) ? "Nijedna nije <b>posle</b> početka, pa je razlika nula ili negativna i ne menja ništa." : best > old ? `Najduže je ${Math.max(...lens)}, bolje od ${old}.` : `Dužina ${Math.max(...lens)} nije bolja od ${old}.`}` : "Takvog nema."}${dup}${told ? "" : ` ${j > before ? "Pokazivač j je prešao sve što nije veće od toga, i više se ne vraća, jer sledeći početak traži samo veći zbir." : ""}`}` });
        told ||= j > before;
        i = end;
      }
      f.push({ items: up, ready: true, best, done: true, answer: best, hl: ["pub fn max_sub_array_len"], say: `Odgovor je <b>${best}</b>. Posle sortiranja je svaki zbir pregledan najviše dvaput: jednom kao početak, jednom kao kraj.` });
      return f;
    },
    draw(f) {
      const n = f.items.length, cw = 90, x0 = (W - n * cw) / 2;
      const m = [label("l", 24, 34, f.ready ? "sums: uređeno po zbiru, ispod je granica" : "sums: zbir, ispod je granica")];
      f.items.forEach(({ s, at }, p) => {
        const hit = f.hits?.includes(p), start = f.group && p === f.group[0];
        m.push(mark.cell("s" + at, x0 + p * cw + 11, 56, cw - 22, 40, show(s), { size: 17, sub: `gr. ${at}`, state: hit ? "found" : start ? "active" : f.group && p > f.group[0] && p < f.group[1] ? "compare" : f.done || (f.j != null && p < f.j) ? "seen" : "idle" }));
      });
      if (f.j != null && f.j < n) m.push(mark.pointer("j", x0 + f.j * cw + cw / 2, 128, "j", { state: "compare" }));
      m.push(center("w", 204, f.want != null ? `traži se zbir ${show(f.want)}` : f.done ? "gotovo" : f.ready ? "uređeno" : "redom po granicama"), label("b", W / 2, 240, `najduži do sada: ${f.best}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Traže se dva zbira sa razlikom k. U uređenom spisku se takvi parovi nalaze sa ${concept("dva-pokazivaca", "dva pokazivača")}: kad prvi zbir poraste, poraste i traženi drugi, pa se nijedan pokazivač ne vraća.</p>`],
      ["Šta je sa redosledom granica", `
        <p>Sortiranje pokvari redosled, pa kraj može da ispadne ispred početka. Tada je ${code("sums[j].1 - start")} negativno, i ${code("max")} ga odbaci. Kad je k = 0, zbir nađe samog sebe, sa razlikom 0, i ni to ne smeta: deo dužine 0 nije bolji od početne nule.</p>`],
      ["Zašto je dovoljna najranija granica", `
        <p>Kad više granica ima isti zbir, za svaki kraj je najduži deo onaj koji počinje najranije. Zato se od svake grupe istih kao početak uzima samo prva. Kao krajevi se gledaju sve, ali po jednom, pa se posao ne množi. U ${code("[0, 0, 0, …]")} su svi zbirovi isti, i to je i dalje jedan prolaz.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog ${concept("sortiranje", "sortiranja")}; prolaz posle njega je O(n). <b>Memorija, O(n)</b>: za 200.000 brojeva 1,6 MB.</p>
        <p>Kad su svi brojevi pozitivni, zbirovi su već uređeni. Biblioteka to prepozna u jednom prolazu, pa je ceo postupak linearan i brži od tabele.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Parovi se porede prvo po prvom članu, pa po drugom. Zato ${code("sort_unstable()")} bez ikakvog dodatka daje tačno potreban redosled.</li>
        <li>${concept("chunk-by", "chunk_by")} deli uređen spisak na grupe istih zbirova, bez kopiranja.</li>
        <li>${concept("i64-from", "i64::from")} kod traženog zbira: dve milijarde plus milijarda ne staje u 32 bita.</li></ul>`],
    ],
  };

  // ---------- 3. mapa ----------
  const map = {
    id: "mapa", tab: "3. Mapa prvih mesta", name: "Mapa prvih mesta", file: "first_seen", technique: ["Prefix sums", "Complement lookup"], title: "Gde sam prvi put imao zbir − k?", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Ide se sleva i pamti tekući zbir. Deo koji se ovde završava ima zbir k ako je pre njega zbir bio za k manji. Mapa kaže gde se taj manji zbir prvi put pojavio.",
    pro: "Jedan prolaz i desetak redova; odgovor je gotov čim stigne poslednji broj", con: "Podrazumevana heš funkcija ovde je skuplja od svega ostalog zajedno",
    why: [["Prednost", "Najjasniji oblik linearnog rešenja, i prvi koji treba napisati."], ["Mana", "Za svaki broj dva heširanja funkcijom koja štiti od napada, a ovde nema od koga."]],
    frames({ a, k }) {
      const n = a.length, first = new Map([[0, 0]]), sums = [0], f = [];
      let sum = 0, best = 0, toldDup = false, toldMiss = false;
      const snap = (o) => f.push({ map: [...first], sums: [...sums], best, ...o });
      snap({ put: 0, hl: ["first.insert(0, 0);"], say: "Pre prvog broja zbir je 0, na granici 0. Bez ovog zapisa se delovi koji kreću od početka niza ne bi našli." });
      a.forEach((x, i) => {
        const at = i + 1; sum += x; sums.push(sum);
        const known = first.has(sum);
        if (!known) first.set(sum, at);
        snap({ at, put: known ? null : sum, keep: known ? sum : null, hl: ["first.entry(sum).or_insert(at);"], say: known ? `Zbir je sada ${show(sum)}, a to je već bio na granici ${first.get(sum)}. Zapis se <b>ne menja</b>.${toldDup ? "" : ` Svaki deo koji bi počeo na granici ${at} može da počne i na ${first.get(sum)}, sa istim zbirom, i duži je.`}` : `${show(x)} dolazi, zbir je ${show(sum)}. Prvi put se vidi, pa se pamti granica ${at}.` });
        toldDup ||= known;
        const rest = sum - k, start = first.get(rest), old = best;
        if (start != null) best = Math.max(best, at - start);
        snap({ at, ask: rest, hit: start, hl: start != null ? ["best = best.max(at - start);"] : ["sum.checked_sub(k).and_then(|rest| first.get(&rest));"], say: start == null ? `Traži se ${show(sum)} − ${signed(k)} = ${show(rest)}. Nije u mapi${toldMiss ? "." : ", pa se nijedan deo sa zbirom k ne završava ovde."}` : start === at ? `Traži se ${show(rest)}, i to je ovaj isti zbir. Dužina je 0, pa se ništa ne menja.` : `Traži se ${show(sum)} − ${signed(k)} = ${show(rest)}, a to je bilo na granici ${start}. Dužina je ${at} − ${start} = ${at - start}, ${best > old ? "najbolja do sada" : `a već ima ${old}`}.` });
        toldMiss ||= start == null;
      });
      snap({ done: true, answer: best, hl: ["pub fn max_sub_array_len"], say: `Odgovor je <b>${best}</b>. U mapi je ${first.size} ${plural(first.size, "zbir", "zbira", "zbirova")}, za ${n + 1} ${plural(n + 1, "granicu", "granice", "granica")}.` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length, part = f.hit != null && f.hit < f.at ? [f.hit, f.at] : null, cw = 84;
      const m = [...row(a, (i) => (part && i >= part[0] && i < part[1] ? "found" : f.done || (f.at && i < f.at - 1) ? "seen" : i === f.at - 1 ? "active" : "idle")), ...borders(f.sums, n, (i) => (i === f.at ? "active" : i === f.hit ? "found" : "seen"))];
      m.push(label("ml", 24, 202, "first: zbir, ispod je prva granica"));
      const x0 = (W - (n + 1) * cw) / 2;
      f.map.forEach(([s, at], p) => m.push(mark.cell("m" + s, x0 + p * cw + 10, 214, cw - 20, 34, show(s), { size: 16, sub: `gr. ${at}`, state: f.ask === s ? "found" : f.put === s ? "active" : f.keep === s ? "compare" : "seen" })));
      m.push(center("c", 296, f.done ? "gotovo" : f.ask != null ? `${show(f.sums.at(-1))} − ${signed(k)} = ${show(f.ask)}: ${f.hit == null ? "nema" : `granica ${f.hit}`}` : f.at ? `zbir je ${show(f.sums.at(-1))}` : "prazan početak"), label("b", W / 2, 320, `najduži do sada: ${f.best}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("trazenje-dopune", "traženje dopune")}: umesto da se isprobavaju svi počeci, izračuna se koliki je zbir tražen početak morao da ima, i pita mapa. Isto pitanje, ali sa brojem delova umesto najdužeg, pominje se na stranici ${concept("prefiksni-zbirovi", "Prefix sums")}.</p>`],
      ["Zašto se pamti samo prvo mesto", `
        <p>Za stalan kraj je deo duži što mu je početak raniji. Ako su dve granice sa istim zbirom, ranija je uvek bar isto toliko dobra, za svaki budući kraj. Kasnija nikad neće zatrebati. Kad bi se tražio <b>najkraći</b> deo, bilo bi obrnuto: pamtilo bi se poslednje mesto.</p>`],
      ["Zašto je redosled dva koraka nebitan", `
        <p>Ovde se prvo upiše sadašnji zbir, pa se tek onda traži. Za k = 0 to nađe samu sadašnju granicu, sa dužinom 0, koja ne menja najbolju. Kad bi se delovi <b>brojali</b>, morao bi da ide obrnut redosled, inače bi se brojali i prazni delovi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> očekivano: po jedan upis i jedno traženje za svaki broj. <b>Memorija, O(n)</b>: najviše n + 1 zbir.</p>
        <p>Podrazumevana heš funkcija je zaštićena slučajnim ključem, pa niko ne može unapred da smisli ulaz na kom se svi ključevi sudaraju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("entry(sum).or_insert(at)")} upiše samo ako ključa nema. Vidi ${concept("entry", "entry")}. Običan ${code("insert")} bi pregazio prvo mesto poslednjim.</li>
        <li>${code("checked_sub")} daje ${code("None")} kad razlika ne staje u ${code("i32")}. Takav zbir ne postoji, pa je odgovor isti kao kad ga nema u mapi.</li>
        <li>${code("with_capacity")} odmah uzme mesta za sve, pa se mapa usput ne premešta. Vidi ${concept("with-capacity", "with_capacity")}.</li></ul>`],
    ],
  };

  // ---------- 4. sopstvena tabela ----------
  const table = {
    id: "tabela", tab: "4. Sopstvena tabela", name: "Sopstvena heš tabela", file: "open_addressing", best: true, technique: ["Prefix sums", "Complement lookup"], title: "Ista mapa, napisana kao običan niz", height: 390,
    time: "O(n)", space: "O(n)",
    lead: "Postupak je isti kao sa mapom. Promenjena je samo tabela: niz dvaput duži od broja zbirova, mesto se dobija jednim množenjem, a kod sudara se ide na sledeće.",
    pro: "Najbrže na slučajnim brojevima, od stotinak brojeva pa nadalje", con: "Petnaestak redova više; stalna heš funkcija nema zaštitu od zlonamerno izabranog ulaza",
    why: [["Zašto je izabrano", "Linearno je kao i mapa, a na dugačkom slučajnom nizu višestruko brže od nje i od sortiranja."], ["Ključ", "Ključ je jedan mali broj, broj ključeva se zna unapred, i ništa se ne briše. Za takav slučaj opšta mapa radi više nego što treba."]],
    frames({ a, k }) {
      const n = a.length, bits = Math.ceil(Math.log2(2 * n + 2)), size = 2 ** bits, slots = Array(size).fill(null), sums = [0], f = [];
      const home = (s) => Math.imul(s, 0x9e3779b9) >>> (32 - bits);
      const find = (s) => { const path = [home(s)]; while (slots[path.at(-1)] && slots[path.at(-1)].s !== s) path.push((path.at(-1) + 1) % size); return path; };
      let best = 0, sum = 0; const told = {};
      const snap = (o) => f.push({ slots: [...slots], sums: [...sums], best, path: [], ...o });
      snap({ hl: ["let mut table = vec![(0, 0); size];"], say: `Zbirova će biti najviše ${n + 1}, a tabela ima ${size} mesta: bar dvaput više, i stepen dvojke. Uz zbir se pamti redni broj granice, od 1. Zato 0 može da znači „prazno“.` });
      let path = find(0); slots[path[0]] = { s: 0, at: 1 };
      snap({ path, put: true, hl: ["table[slot] = (0, 1);"], say: `Pre prvog broja zbir je 0. Nula puta bilo šta je nula, pa ide na mesto 0, kao granica broj 1.` });
      const steps = (p) => (p.length === 1 ? `mesto ${p[0]}` : `mesto ${p[0]} je zauzeto drugim zbirom, pa se ide dalje, do mesta ${p.at(-1)}`);
      a.forEach((x, i) => {
        const at = i + 2; sum += x; sums.push(sum);
        path = find(sum);
        const end = path.at(-1), known = slots[end];
        if (!known) slots[end] = { s: sum, at };
        snap({ at: i + 1, path, put: !known, keep: !!known, hl: known ? ["if table[slot].1 == 0 {"] : ["table[slot] = (sum, at);"], say: known ? `Zbir ${show(sum)}: ${steps(path)}. Tu je već isti zbir, sa granicom broj ${known.at}. Ranija je bolja, pa se ništa ne upisuje.` : `Zbir ${show(sum)}: ${steps(path)}. Prazno je, pa se upisuje granica broj ${at}.${path.length > 1 && !told.hop ? " Ko bude tražio ovaj zbir, proći će isti put." : ""}` });
        if (path.length > 1) told.hop = true;
        const rest = sum - k; path = find(rest);
        const hit = slots[path.at(-1)], old = best;
        if (hit) best = Math.max(best, at - hit.at);
        snap({ at: i + 1, path, ask: rest, hit: hit ? hit.at - 1 : null, hl: hit ? ["best = best.max(at - start);"] : ["let (_, start) = table[find(&table, rest)];"], say: hit ? `Traži se ${show(rest)}: ${steps(path)}. ${hit.at === at ? "To je baš ovaj zbir, dužina je 0." : `Tu je, sa granicom broj ${hit.at}. Dužina je ${at} − ${hit.at} = ${at - hit.at}, ${best > old ? "najbolja do sada" : `a već ima ${old}`}.`}` : `Traži se ${show(rest)}: ${steps(path)}. Prazno je${told.miss ? ", nema ga." : ". Da je taj zbir ikad upisan, stajao bi ovde ili ranije na ovom putu, pa ga sigurno nema."}` });
        if (!hit) told.miss = true;
      });
      snap({ done: true, answer: best, hl: ["pub fn max_sub_array_len"], say: `Odgovor je <b>${best}</b>. Isti koraci kao sa mapom, ali bez ijednog poziva u biblioteku.` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length, part = f.hit != null && f.hit < f.at ? [f.hit, f.at] : null, size = f.slots.length, cw = 46, x0 = (W - size * cw) / 2, last = f.path.at(-1);
      const m = [...row(a, (i) => (part && i >= part[0] && i < part[1] ? "found" : f.done || (f.at && i < f.at - 1) ? "seen" : i === f.at - 1 ? "active" : "idle")), ...borders(f.sums, n, (i) => (i === f.at ? "active" : i === f.hit ? "found" : "seen"))];
      m.push(label("tl", 24, 206, "table: mesto, zbir, broj granice"));
      f.slots.forEach((c, p) => {
        const state = p === last ? (f.ask != null ? (c ? "found" : "active") : f.keep ? "compare" : "active") : f.path.includes(p) ? "compare" : c ? "seen" : "ghost";
        m.push(label("i" + p, x0 + p * cw + cw / 2, 232, p, { anchor: "middle", size: 12 }), mark.cell("t" + p, x0 + p * cw + 2, 240, cw - 4, 34, c ? show(c.s) : "", { size: 14, sub: c ? c.at : 0, state }));
      });
      m.push(center("c", 334, f.done ? "gotovo" : f.ask != null ? `${show(f.sums.at(-1))} − ${signed(k)} = ${show(f.ask)}: ${f.hit == null ? "nema" : "nađeno"}` : f.at ? `zbir je ${show(f.sums.at(-1))}` : f.put ? "prazan početak" : "prazna tabela"), label("b", W / 2, 366, `najduži do sada: ${f.best}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("hashmap", "HashMap")} mora da radi za svaki tip ključa, da raste, da briše i da izdrži napad. Ovde je ključ jedan ${code("i32")}, broj ključeva je poznat, brisanja nema. Dovoljna je ${concept("hes-tabela", "heš tabela")} u najprostijem obliku: niz parova, i pravilo „ako je zauzeto, probaj sledeće“. To pravilo se zove otvoreno adresiranje.</p>`],
      ["Kako se dobija mesto", `
        <p>Zbir se pomnoži stalnim neparnim brojem ${code("0x9E37_79B9")}, a od rezultata se uzmu <b>gornji</b> bitovi, tačno onoliko koliko tabela ima bitova mesta. Množenje prenosi uticaj svakog bita samo naviše, pa su gornji bitovi izmešani, a donji nisu. Broj je 2³² podeljeno zlatnim presekom; uz njega se i uzastopni zbirovi rasporede daleko jedan od drugog.</p>`],
      ["Zašto je traženje ispravno", `
        <p>Upis i traženje polaze sa istog mesta i idu istim putem. Pošto se ništa ne briše, na putu između početnog mesta i upisanog zbira nikad ne nastane rupa. Zato prvo prazno mesto znači da zbira nema. Petlja sigurno stane, jer je bar polovina tabele uvek prazna.</p>`],
      ["Trik sa rednim brojem od 1", `
        <p>Tabela kreće puna nula, a zbir 0 je i sam ispravan ključ. Ko bi prazno mesto prepoznavao po zbiru, pomešao bi ta dva slučaja. Zato prazno mesto kaže <b>granica</b>, i ona se broji od 1. Dužina je razlika dve granice, pa se početak brojanja poništi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> očekivano. <b>Memorija, O(n)</b>: za 200.000 brojeva tabela ima 524.288 mesta po 8 bajtova, oko 4 MB.</p>
        <p>U najgorem slučaju, kad bi neko namerno izabrao brojeve čiji zbirovi padaju na isto mesto, bilo bi O(n²). Kad ulaz stiže od nepoznatog korisnika, uzmi običnu mapu ili sortiranje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sum as u32")} čuva bitove negativnog broja, a ${code("wrapping_mul")} množi bez provere prelivanja, koje je ovde poželjno.</li>
        <li>${code("% size")} sa stepenom dvojke bi mogao da bude i ${code("& (size - 1)")}. Izvršava se samo kod sudara, pa razlike nema.</li>
        <li>${code("find")} dobija tabelu kao parametar. Kad bi je zatvorenje hvatalo, pozajmica bi trajala do kraja, i upis ne bi bio dozvoljen.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 325, title: "Maximum Size Subarray Sum Equals k", difficulty: "Srednje", url: "https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/",
    meta: {
      date: "2026-12-25",
      card: "najduzi-deo",
      summary: "Nađi dužinu najdužeg neprekidnog dela niza čiji je zbir tačno k. Premium zadatak.",
      topics: ["Array", "Subsequence and subarray"],
      techniques: ["Brute force", "Complement lookup", "Prefix sums", "Sorting", "Two pointers"],
      structures: ["HashMap", "Hash table", "Vec"],
      rust: ["chunk_by", "entry", "i64::from", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 30 }, { id: "k", label: "k", size: 6 }],
      presets: [
        { label: "Isti zbir dvaput", values: { a: "-3, 2, -4, -3, 5, 5, 6", k: "5" } },
        { label: "LeetCode 1", values: { a: "1, -1, 5, -2, 3", k: "3" } },
        { label: "LeetCode 2", values: { a: "-2, -1, 2, 1", k: "1" } },
        { label: "Zbir 0", values: { a: "4, -2, 2, 3, -3, 1", k: "0" } },
        { label: "Nema takvog dela", values: { a: "2, 4, 6, 8", k: "7" } },
        { label: "Svi pozitivni", values: { a: "1, 2, 1, 1, 3, 1, 2", k: "5" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").split(",").map((s) => s.trim()).filter(Boolean), k = q.k.replace(/−/g, "-").trim();
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > TOP)) throw new Error(`niz: za prikaz celi brojevi od −${TOP} do ${TOP}.`);
        if (!/^-?\d+$/.test(k) || Math.abs(+k) > 999) throw new Error("k: za prikaz ceo broj od −999 do 999.");
        return { a: items.map((s) => Number(s) || 0), k: Number(k) || 0 };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = [1, 4, 20, TOP][Math.floor(rnd() * 4)], pick = () => Math.floor(rnd() * (2 * top + 1)) - top, a = range(n).map(pick), i = Math.floor(rnd() * n);
        return { a, k: rnd() < 0.3 ? pick() : a.slice(i, i + 1 + Math.floor(rnd() * n)).reduce((s, x) => s + x, 0) };
      },
      /** Nezavisno od scena: svaki deo se sabere iznova. */
      valid: ({ a, k }, ans) => ans === longest(a, k),
    },
    scenes: [task, brute, sorting, map, table],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajni brojevi"], ["steps", "samo −1, 0 i 1"], ["positive", "svi pozitivni"]],
      race: [100, 1000, 10000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, a k je 7. U vreme ulazi i oslobađanje ulaznog niza. Gruba sila za 200.000 brojeva nije merena.",
      verdictTitle: "Izabrano: sopstvena heš tabela",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => r1(a / b);
        const t = (v) => (v < 1e3 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1e3)} µs` : `${r1(v / 1e6)} ms`);
        const N = 200000, r = at("random", N), s = at("steps", N), p = at("positive", N), b = at("random", 10000), names = { brute_force: "gruba sila", sorted_sums: "uređeni zbirovi", first_seen: "mapa" }, kinds = { random: "slučajni brojevi", steps: "samo −1, 0 i 1", positive: "svi pozitivni" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((q) => row[q] != null && row[q] < row.open_addressing * 0.95).map((q) => `<li>${names[q]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[q])} prema ${t(row.open_addressing)}</li>`)));
        return `<p>Za ${num(N)} slučajnih brojeva traje ${t(r.open_addressing)}, a kad se isti zbirovi često ponavljaju ${t(s.open_addressing)}.</p>
        <ul><li><b>Zašto ne mapa iz biblioteke:</b> isti postupak na istim brojevima traje ${t(r.first_seen)}, ${x(r.first_seen, r.open_addressing)} puta duže. Kraća je, i kad brzina nije važna, ona je pravi izbor.</li>
        <li><b>Zašto ne uređeni zbirovi:</b> ${t(r.sorted_sums)}, ${x(r.sorted_sums, r.open_addressing)} puta duže. Prednost im je što nemaju loš ulaz: O(n log n) je granica za svaki niz.</li>
        <li><b>Zašto ne gruba sila:</b> već za 10.000 brojeva ${t(b.brute_force)} prema ${t(b.open_addressing)}.</li>
        <li><b>Gde izabrano gubi</b> (više od 5 %):${loses.length ? `<ul>${loses.join("")}</ul>` : " ni na jednoj merenoj veličini i rasporedu."}</li>
        <li><b>Svi pozitivni:</b> zbirovi su tada već uređeni, pa sortiranje samo jednom pređe preko njih: ${t(p.sorted_sums)} prema ${t(p.open_addressing)} za ${num(N)} brojeva.</li>
        <li><b>Mapa sa jednim množenjem</b> umesto podrazumevane heš funkcije: ${t(r.fast_hasher)} za ${num(N)} slučajnih brojeva. Najveći deo razlike prema običnoj mapi je, dakle, samo heš funkcija.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje pamti", `
          <table><thead><tr><th>rešenje</th><th>kako nađe početak</th><th>vreme</th><th>memorija</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>isproba sve</td><td>O(n²)</td><td>O(1)</td></tr>
          <tr><td>uređeni zbirovi</td><td>pokazivač kroz uređen spisak</td><td>O(n log n)</td><td>O(n)</td></tr>
          <tr><td>mapa</td><td>pita mapu za zbir − k</td><td>O(n) očekivano</td><td>O(n)</td></tr>
          <tr><td>sopstvena tabela</td><td>isto pitanje, prostija tabela</td><td>O(n) očekivano</td><td>O(n)</td></tr></tbody></table>`],
        ["Srodna pitanja, ista tabela", `
          <ul><li><b>Najkraći</b> deo sa zbirom k: pamti se poslednja granica sa svakim zbirom, ne prva.</li>
          <li><b>Koliko</b> delova ima zbir k: pamti se broj granica sa svakim zbirom.</li>
          <li><b>Najduži deo sa jednako nula i jedinica</b>: nula se broji kao −1, a traži se zbir 0.</li>
          <li><b>Zbir u opsegu</b>, umesto tačno k: tabela više ne pomaže, jer traženih zbirova ima mnogo. To je ${`<a href="../leetcode_0327_count_of_range_sum/index.html">Count of Range Sum</a>`}.</li></ul>`],
        ["Kad su svi brojevi pozitivni", `
          <p>Tada ne treba ni tabela ni sortiranje. ${concept("klizni-prozor", "Klizni prozor")} nađe odgovor u jednom prolazu, bez dodatne memorije. Ovde nije posebna scena, jer zadatak dozvoljava negativne brojeve i prozor bi na njima grešio.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Radiks sortiranje zbirova.</b> Zbirovi staju u 32 bita, pa tri prolaza po 11 bita daju O(n) bez heširanja, i za najgori ulaz. U probi je na dugačkom slučajnom nizu bilo brže od običnog sortiranja, a sporije od izabranog. Vidi ${concept("radiks-sortiranje", "Radix sort")}.</li>
          <li><b>Niz sa po jednim mestom za svaki mogući zbir.</b> Bez heširanja, ali zbirovi idu do dve milijarde, pa bi takav niz tražio gigabajte.</li></ul>`],
      ],
    },
  });
})();
