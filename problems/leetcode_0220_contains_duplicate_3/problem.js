// Contains Duplicate III: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nums = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const minus = (v) => String(v).replace("-", "−");
  const range = (lo, hi) => (lo === hi ? `samo ${minus(lo)}` : `od ${minus(lo)} do ${minus(hi)}`);

  // ---------- račun ----------
  const MAX_N = 10;
  const diff = (x, y) => Math.abs(x - y);
  /** Mesta u prozoru pre i. */
  const back = (i, k) => Array.from({ length: Math.min(i, k) }, (_, m) => i - Math.min(i, k) + m);
  /** Prvo mesto koje zatvara dobar par, i najstariji član para, ili null. */
  const firstHit = ({ a, k, t }) => { for (let i = 1; i < a.length; i++) { const j = back(i, k).find((m) => diff(a[m], a[i]) <= t); if (j != null) return [j, i]; } return null; };

  // ---------- crtanje ----------
  const CW = 60, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, anchor: "middle", ...o });
  const row = (a, y, look) => a.flatMap((v, i) => [mark.cell("a" + i, X(i, a.length), y, CW - 4, 38, minus(v), { size: 17, state: look(i) }), label("i" + i, mid(i, a.length), y - 8, i, { anchor: "middle", size: 11 })]);
  /** Boja u nizu: par, trenutni, prozor, zaboravljeni, nepročitani. */
  const look = (f, k) => (i) => (f.pair?.includes(i) ? "found" : f.done ? "seen" : f.i == null || i > f.i ? "idle" : i === f.i ? "active" : i >= f.i - k ? "compare" : "dim");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva uslova su jedan pravougaonik", height: 380,
    lead: "Postoje li dva različita mesta, udaljena <b>najviše k</b>, čije se vrednosti razlikuju <b>najviše za t</b>? LeetCode ih zove <code>indexDiff</code> i <code>valueDiff</code>.",
    frames({ a, k, t }) {
      const n = a.length, h = firstHit({ a, k, t }), f = [], last = h ? h[1] : n;
      f.push({ say: `Svaki broj je tačka: levo i desno je mesto u nizu, a gore i dole vrednost. Blizu po mestu znači blizu vodoravno, najviše ${k}. Blizu po vrednosti znači blizu uspravno, najviše ${t}.` });
      const s = Math.min(n - 1, k);
      f.push({ i: s, strip: true, say: `Sam uslov o mestu je uspravna traka. Za mesto ${s} to su mesta od ${Math.max(0, s - k)} do ${s - 1}, sve visine. Drugi uslov tu traku skrati: ostaje samo deo od ${minus(a[s] - t)} do ${minus(a[s] + t)}.` });
      const old = a.findIndex((x, i) => i < last && i > k && a.slice(0, i - k).some((y) => diff(x, y) <= t));
      if (old >= 0) { const j = a.findIndex((y) => diff(y, a[old]) <= t); f.push({ i: old, say: `Za ${minus(a[old])} na mestu ${old} pravougaonik obuhvata ${k} ${plural(k, "mesto", "mesta", "mesta")} ulevo i po ${t} nagore i nadole. ${minus(a[j])} na mestu ${j} je na pravoj visini, razlika je ${diff(a[j], a[old])}, ali je predaleko levo. <b>Stari se zaboravljaju</b>, kao u zadatku 219.` }); }
      const near = a.map((x, i) => [i, Math.min(...back(i, k).map((m) => diff(a[m], x)))]).filter(([i, d]) => i < last && i !== old && d < Infinity).sort((p, q) => p[1] - q[1])[0];
      if (near) { const [i, d] = near, j = back(i, k).find((m) => diff(a[m], a[i]) === d); f.push({ i, say: `Za ${minus(a[i])} na mestu ${i} je ${minus(a[j])} u dobrim kolonama, ali je razlika ${d}, više od ${t}. Pravougaonik je prazan. <b>Pita se samo da li u prozoru postoji vrednost ${range(a[i] - t, a[i] + t)}</b>, a ne koja je najbliža ni koliko ih ima.` }); }
      f.push({ i: h ? h[1] : null, pair: h, done: true, answer: !!h, say: h ? `${minus(a[h[1]])} na mestu ${h[1]}: u pravougaoniku je ${minus(a[h[0]])} sa mesta ${h[0]}. Razdaljina ${h[1] - h[0]}, razlika ${diff(a[h[0]], a[h[1]])}. ${h[1] - h[0] === k && diff(a[h[0]], a[h[1]]) === t ? "Tačka je baš u uglu: oba uslova su tačno na granici, i to se računa. " : ""}Odgovor je <b>true</b>.` : `Nijedna tačka u svom pravougaoniku nema drugu: <b>false</b>.` });
      return f;
    },
    draw(f, { a, k, t }) {
      const n = a.length, lo = Math.min(...a), hi = Math.max(...a), TOP = 112, BOT = 352, y = (v) => (hi === lo ? (TOP + BOT) / 2 : BOT - 14 - ((v - lo) / (hi - lo)) * (BOT - TOP - 28)), out = row(a, 40, look(f, k));
      if (f.i != null) { const from = Math.max(0, f.i - k), up = Math.max(TOP - 8, y(a[f.i] + t) - 11), down = Math.min(BOT + 8, y(a[f.i] - t) + 11); const flat = hi === lo || f.strip; out.push(mark.cell("box", X(from, n), flat ? TOP - 8 : up, (f.i - from + 1) * CW - 4, flat ? BOT - TOP + 16 : down - up, "", { state: f.pair ? "found" : "ghost", over: true })); }
      a.forEach((v, i) => out.push(mark.cell("p" + i, mid(i, n) - 8, y(v) - 8, 16, 16, "", { round: true, over: true, state: look(f, k)(i) === "compare" ? "compare" : look(f, k)(i) })));
      if (hi !== lo) out.push(label("hi", 10, y(hi) + 5, minus(hi)), label("lo", 10, y(lo) + 5, minus(lo)));
      return [...out, label("kt", W - 10, 20, `k = ${k}, t = ${t}`, { anchor: "end" })];
    },
    article: [
      ["Šta se traži", `
        <p>Da li postoje različita mesta i i j sa ${code("|i − j| <= indexDiff")} i ${code("|nums[i] − nums[j]| <= valueDiff")}. U tekstu ispod su to kraće k i t:</p>
        <pre>[1, 2, 3, 1],        k = 3, t = 0  ->  true
[1, 5, 9, 1, 5, 9],  k = 2, t = 3  ->  false</pre>
        <p>U prvom je isti broj na razdaljini 3. U drugom se brojevi u prozoru razlikuju za 4 ili 8, a isti su tek na razdaljini 3.</p>`],
      ["Treća stepenica istog problema", `
        <ul><li>${problem("0217", "contains_duplicate", "217")}: da li je <b>ista</b> vrednost bila <b>bilo kad</b>.</li>
        <li>${problem("0219", "contains_duplicate_2", "219")}: da li je <b>ista</b> vrednost bila <b>nedavno</b>.</li>
        <li>220: da li je <b>slična</b> vrednost bila <b>nedavno</b>.</li></ul>
        <p>Zaboravljanje starih se prenosi iz 219 bez izmene. Ne prenosi se heš po vrednosti: 13 i 16 imaju potpuno različit heš, i tabela ne zna da su blizu. Treba ili struktura koja poznaje poredak, ili ključ koji je za slične brojeve isti.</p>`],
      ["Zašto uređivanje cele liste ne rešava", `
        <p>U uređenom nizu su slične vrednosti jedna do druge, pa deluje dovoljno proveriti susede. Nije: za ${code("[1, 3, 50, 2]")}, k = 1, t = 2 uređeno je 1, 2, 3, 50. Susedi 1 i 2 su tri mesta udaljeni, 2 i 3 dva. Dobar par je 1 i 3, a oni nisu susedi. Kod jednakih vrednosti to nije moglo da se desi.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina je od 2 do 100.000, vrednosti od −10⁹ do 10⁹.</li>
        <li>k je od 1 do dužine niza, t od 0 do 10⁹. Par istih mesta ne dolazi u obzir.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Prelivanje.</b> Najveća razlika je 2 · 10⁹. Ona još staje u ${code("i32")}, koji ide do oko 2,147 · 10⁹, ali za malo. Za ceo opseg tipa ne bi: razlika najmanjeg i najvećeg ${code("i32")} je 4,29 · 10⁹. ${concept("abs-diff", "abs_diff")} vraća ${code("u32")} i radi uvek.</li>
        <li><b>Negativni brojevi i deljenje.</b> Vidi scenu 3: obično deljenje pravi jednu kantu dvostruko širom.</li>
        <li><b>t = 0.</b> Tada je ovo zadatak 219. Širina kante mora da bude t + 1, a ne t, inače se deli nulom.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Izračunaj razliku sa k prethodnih", height: 250,
    time: "O(k · n)", space: "O(1)",
    lead: "Za svaki broj se izračuna razlika sa svakim u prozoru. Dobar je prvi kod koga je razlika najviše t.",
    pro: "Bez memorije, i najbrže kad je k desetak", con: "Za veliko k raste sa kvadratom dužine",
    why: [["Prednost", "Nema kanti, deljenja ni granica o kojima treba misliti."], ["Mana", "Za 10.000 brojeva i k od pola niza je to već skoro 40 miliona razlika."]],
    frames({ a, k, t }) {
      const n = a.length, f = []; let total = 0, pair = null;
      f.push({ i: 0, total, d: {}, hl: ["(1..nums.len()).any(|i| {"], say: `Prvi broj nema prethodnika. Kreće se od mesta 1.` });
      for (let i = 1; i < n && !pair; i++) {
        const d = {}; for (const m of back(i, k)) { d[m] = diff(a[m], a[i]); total++; if (d[m] <= t) { pair = [m, i]; break; } }
        const all = Object.entries(d), best = Math.min(...Object.values(d));
        f.push({ i, pair, d, total, hl: [".any(|y| y.abs_diff(nums[i]) <= value_diff as u32)"], say: pair ? `${minus(a[i])} i ${minus(a[pair[0]])} se razlikuju za ${d[pair[0]]}, a dozvoljeno je ${t}. ${all.length < back(i, k).length ? "Ostatak prozora se ne gleda." : ""}` : i === 1 ? `Razlika ${minus(a[1])} i ${minus(a[0])} je ${d[0]}, više od ${t}.` : i === k + 1 ? `Od sada prozor ne počinje od nule: mesto 0 je na razdaljini ${i}. Najmanja razlika je ${best}, i to je previše.` : `Za ${minus(a[i])} ${all.length === 1 ? "je razlika" : "su razlike"} ${all.map((e) => e[1]).join(", ")}. ${all.length > 1 ? `Sve su veće od ${t}.` : "Previše."}` });
      }
      f.push({ i: null, pair, d: {}, total, done: true, answer: !!pair, hl: ["(1..nums.len()).any(|i| {"], say: pair ? `<b>true</b>, posle ${total} ${plural(total, "razlike", "razlike", "razlika")}.` : `<b>false</b>, posle ${total} ${plural(total, "razlike", "razlike", "razlika")}. Isti brojevi su čitani po ${Math.min(k, n - 1)} ${plural(Math.min(k, n - 1), "put", "puta", "puta")}.` });
      return f;
    },
    draw(f, { a, k, t }) {
      const n = a.length, d = Object.entries(f.d);
      return [...row(a, 50, look(f, k)), ...(d.length ? [label("dl", W / 2, 128, `razlika sa ${minus(a[f.i])}`, { anchor: "middle" })] : []), ...d.map(([m, v]) => mark.cell("d" + m, X(+m, n), 140, CW - 4, 32, v, { size: 15, round: true, state: v <= t ? "found" : "compare" })),
        strong("total", W / 2, 218, `k = ${k}, t = ${t}, izračunatih razlika: ${f.total}`)];
    },
    article: [
      ["Ideja", `<p>Pravougaonik iz scene Zadatak se pregleda tačku po tačku. Za svaki broj se pročita najviše k prethodnih i izračuna razlika.</p>`],
      ["Zašto je tačno", `<p>Svaki dobar par ima kasnijeg člana i. Raniji je tada među k prethodnih, pa se njihova razlika sigurno izračuna. Gleda se samo unazad, pa se svaki par računa jednom, a broj se nikad ne poredi sa sobom.</p>`],
      ["Složenost", `<p><b>Vreme, O(k · n)</b>: za 100.000 brojeva i k = 10 oko milion razlika, a za k = 50.000 skoro četiri milijarde. <b>Memorija, O(1).</b></p>`],
      ["Kada je ovo pravi izbor", `<p>Kad je k malo. Oba ostala rešenja za svaki broj menjaju neku strukturu i po njoj traže, a ovde se samo čita nekoliko brojeva koji leže jedan do drugog. Granica je u merenju negde oko stotinu: za niz od 100 brojeva sa k = 50 kante i gruba sila su blizu, a za k = 500 više nisu ni slične.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("abs-diff", "abs_diff")} za dva ${code("i32")} vraća ${code("u32")}, pa ne može da se prelije, ma kakvi da su znaci. Zato se i t pretvara u ${code("u32")}; nije negativno, pa je to bezbedno.</li>
        <li>${code("(x − y).abs()")} bi za vrednosti iz ovog zadatka prošlo, ali za proizvoljne ${code("i32")} bi u režimu sa proverama puklo, a bez njih dalo pogrešan broj.</li></ul>`],
    ],
  };

  // ---------- 2. uređen skup ----------
  const ordered = {
    id: "uredjen_skup", tab: "2. Uređen prozor", name: "Uređen prozor", file: "ordered_window", title: "Prvi koji nije manji od x − t", height: 340,
    time: "O(n log k)", space: "O(k)",
    lead: "Prozor se čuva uređen po veličini. Tada je dovoljan jedan kandidat: najmanji broj koji je bar x − t. Ako je on i najviše x + t, par postoji, a ako nije, nema ga.",
    pro: "Sigurno vreme bez heša, i radi za sve što ume da se poredi", con: "Svaki broj silazi kroz stablo tri puta: upit, upis, brisanje",
    why: [["Prednost", "Ništa se ne deli, pa nema zamki sa negativnim brojevima."], ["Mana", "Čvorovi stabla su rasuti po memoriji, i svaki korak je grananje."]],
    frames({ a, k, t }) {
      const n = a.length, f = [], set = []; let pair = null, outs = 0, misses = 0;
      f.push({ i: null, set: [], hl: ["let mut window = BTreeSet::new();"], say: `Prozor je prazan. Dole je brojevna prava, a na njoj će stajati brojevi iz prozora.` });
      for (let i = 0; i < n && !pair; i++) {
        const v = a[i]; let gone = "";
        if (i > k) { const o = set.findIndex((m) => m === i - k - 1); set.splice(o, 1); gone = `${minus(a[i - k - 1])} sa mesta ${i - k - 1} je predaleko i izlazi. ${outs++ ? "" : "Briše se po vrednosti, a istih u prozoru nema: drugi isti bi već bio odgovor. "}`; }
        const c = set.find((m) => a[m] >= v - t), ok = c != null && a[c] <= v + t; if (ok) pair = [c, i];
        f.push({ i, set: [...set], c: c ?? null, pair, hl: i > k && !ok ? ["window.remove(&nums[i - k - 1]);", "if window.range(low..=high).next().is_some() {"] : ok ? ["if window.range(low..=high).next().is_some() {", "return true;"] : ["let low = x.saturating_sub(value_diff);", "let high = x.saturating_add(value_diff);"],
          say: `${gone}${ok ? `Za ${minus(v)} se traži ${range(v - t, v + t)}. Prvi koji nije manji od ${minus(v - t)} je ${minus(a[c])}, i nije veći od ${minus(v + t)}. Par postoji.` : !set.length ? `${minus(v)} nema sa kim da se uporedi, pa samo ulazi.` : c == null ? `Za ${minus(v)} se traži ${range(v - t, v + t)}. Svi u prozoru su manji od ${minus(v - t)}. Upisuje se i ${minus(v)}.` : `Za ${minus(v)} se traži ${range(v - t, v + t)}. Prvi koji nije manji od ${minus(v - t)} je ${minus(a[c])}, ali je veći od ${minus(v + t)}. ${misses++ ? "Nema para." : "Svi desno od njega su još veći, a levo su svi premali, pa je jedan pogled dovoljan."}`}` });
        if (!pair) { set.push(i); set.sort((p, q) => a[p] - a[q]); }
      }
      f.push({ i: pair ? pair[1] : null, set: pair ? f.at(-1).set : [...set], c: pair ? pair[0] : null, pair, done: true, answer: !!pair, hl: pair ? ["return true;"] : ["for (i, &x) in nums.iter().enumerate() {"], say: pair ? `Vraća se <b>true</b>.` : `Svi su prošli, nijedan opseg nije imao nikoga: <b>false</b>.` });
      return f;
    },
    draw(f, { a, k, t }) {
      const n = a.length, lo = Math.min(...a) - t - 1, hi = Math.max(...a) + t + 1, x = (v) => 40 + ((v - lo) / (hi - lo)) * 680, out = row(a, 50, look(f, k));
      out.push(label("sl", W / 2, 124, f.set.length ? "prozor, uređen po veličini" : "prozor je prazan", { anchor: "middle" }));
      f.set.forEach((m, p) => out.push(mark.cell("s" + m, X(p, n), 136, CW - 4, 36, minus(a[m]), { size: 16, state: f.pair?.includes(m) ? "found" : m === f.c ? "active" : "idle" })));
      out.push(mark.link("axis", 30, 240, 730, 240, {}));
      if (f.i != null) { const l = x(a[f.i] - t) - 9, w = x(a[f.i] + t) + 9 - l; out.push(mark.cell("box", l, 220, w, 40, "", { over: true, state: f.pair ? "found" : "ghost" }), strong("rl", Math.min(660, Math.max(100, l + w / 2)), 284, range(a[f.i] - t, a[f.i] + t))); }
      f.set.forEach((m) => out.push(mark.cell("p" + m, x(a[m]) - 6, 234, 12, 12, "", { round: true, over: true, state: f.pair?.includes(m) ? "found" : m === f.c ? "active" : "compare" })));
      return [...out, label("kt", W / 2, 322, f.done ? (f.pair ? "true" : "false") : `k = ${k}, t = ${t}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `<p>Za broj x treba znati da li u prozoru ima nekog između x − t i x + t. Nad uređenim podacima je to jedno pitanje: nađi prvog koji je bar x − t, pa vidi da li je preterao. ${concept("btreeset", "BTreeSet")} drži podatke uređene i dok se menjaju, a ${code("range")} daje tačno taj upit.</p>`],
      ["Zašto je jedan kandidat dovoljan", `<p>Neka je c najmanji broj u prozoru koji je bar x − t. Svi manji od njega su ispod opsega. Ako je c iznad x + t, i svi veći su iznad. Dakle ili je c u opsegu, ili u njemu nema nikoga.</p>`],
      ["Zašto skup, a ne nešto sa ponavljanjem", `<p>U prozoru ne mogu da budu dva ista broja: kad bi drugi stigao, njegov opseg bi sadržao prvog i petlja bi vratila ${code("true")}. Zato brisanje po vrednosti uvek izbriše baš onaj broj koji treba.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log k)</b>: po broju jedan upit, jedan upis i jedno brisanje. Za k = 50.000 je dubina u poređenjima oko 16. <b>Memorija, O(k).</b></p>
        <p>To važi za svaki ulaz. Kante imaju bolji red veličine, ali u proseku, jer zavise od heša.</p>`],
      ["Kada je ovo bolji izbor", `<p>Kad vrednosti nisu celi brojevi (vreme, novac sa decimalama u sopstvenom tipu, tekst), ili se traži baš najbliži sused, a ne samo da li postoji. Kante na to ne umeju da odgovore.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("range(low..=high)")} vraća iterator i ništa ne prikuplja; ${code(".next()")} uradi jedan silazak kroz stablo.</li>
        <li>${code("range")} pukne ako je donja granica veća od gornje. Ovde ne može, jer t nije negativno.</li>
        <li>${code("saturating_sub")} staje na najmanjem ${code("i32")} umesto da se prelije. Za vrednosti iz zadatka, najmanje −2 · 10⁹, to nije ni potrebno, ali rešenje ovako radi za svaki ${code("i32")}.</li></ul>`],
    ],
  };

  // ---------- 3. kante ----------
  const buckets = {
    id: "kante", tab: "3. Kante", name: "Kante", file: "buckets", title: "Kanta širine t + 1, i još dve pored nje", height: 360, best: true, technique: ["Value buckets", "Sliding window"],
    time: "O(n)", space: "O(k)",
    lead: "Vrednosti se podele na jednake kante. Slični brojevi padnu u istu ili u susednu, pa se umesto poretka koristi broj kante, a on je ključ u običnoj mapi.",
    pro: "Broj koraka ne zavisi ni od k ni od t", con: "Deljenje, heš i tri pogleda u mapu po broju; za malo k gubi od grube sile",
    why: [["Zašto ovo", "Pitanje o blizini se pretvori u tri pitanja o jednakosti."], ["Kada ne", "Kad je k desetak, ili kad vrednosti bira neko spolja."]],
    frames({ a, k, t }) {
      const n = a.length, w = t + 1, b = (v) => Math.floor(v / w), f = [], map = new Map(); let pair = null, outs = 0, negative = false, sideNo = false, empty = false;
      const snap = (o) => f.push({ map: [...map].sort((p, q) => p[0] - q[0]), ...o });
      snap({ i: null, hl: ["let width = value_diff + 1;"], say: `Kanta obuhvata t + 1 = ${w} ${plural(w, "uzastopnu vrednost", "uzastopne vrednosti", "uzastopnih vrednosti")}. Kanta 0 je ${range(0, w - 1)}. Dva broja iz iste kante se razlikuju najviše za ${t}, dakle baš onoliko koliko je dozvoljeno.` });
      for (let i = 0; i < n && !pair; i++) {
        const v = a[i], c = b(v); let text = "";
        if (i > k) { map.delete(b(a[i - k - 1])); text = `${minus(a[i - k - 1])} sa mesta ${i - k - 1} je predaleko, i njegova kanta se prazni. ${outs++ ? "" : "U njoj nije bilo nikog drugog. "}`; }
        const own = map.get(c), sides = [c - 1, c + 1].filter((s) => map.has(s)), good = sides.find((s) => diff(a[map.get(s)], v) <= t);
        if (own != null) pair = [own, i]; else if (good != null) pair = [map.get(good), i];
        map.set(c, i);
        const trap = v < 0 && v % w !== 0 && !negative; if (trap) negative = true;
        text += i === 0 ? `${minus(v)} pada u kantu ${minus(c)}, koja je ${range(c * w, c * w + w - 1)}. Upisuje se u mapu pod brojem kante.`
          : trap ? `${minus(v)} je ${range(c * w, c * w + w - 1)}, dakle u kanti ${minus(c)}. Obično deljenje bi zaokružilo ka nuli, pa bi ${minus(v)} / ${w} bilo ${minus(Math.trunc(v / w))}${Math.trunc(v / w) === 0 ? ` i kanta 0 bi obuhvatala ${range(-(w - 1), w - 1)}` : ""}. Zato ${code("div_euclid")}. `
            : `${minus(v)} je u kanti ${minus(c)}. `;
        if (own != null) text += `Tamo već stoji ${minus(a[own])}. Razlika u istoj kanti je sigurno najviše ${t}, pa se i ne računa.`;
        else if (good != null) text += `U njoj nema nikog, ali u susednoj ${minus(good)} je ${minus(a[map.get(good)])}. Razlika je ${diff(a[map.get(good)], v)}, i to je dovoljno. <b>Bez pogleda u susednu kantu ovaj par bi bio promašen.</b>`;
        else if (i) text += sides.length ? `${sides.length === 2 ? "U obe susedne ima nekog" : `U susednoj ${minus(sides[0])} je ${minus(a[map.get(sides[0])])}`}, ali je razlika ${sides.map((s) => diff(a[map.get(s)], v)).join(" i ")}, više od ${t}. ${sideNo ? "" : ((sideNo = true), "Susedna kanta samo kaže „možda“, pa se tu mora računati.")}`
          : `Susedne su prazne${empty ? "." : ((empty = true), `. Dalje ne treba gledati: između ${minus(v)} i bilo čega dve kante dalje leži cela kanta, pa je razlika bar ${w + 1}.`)}`;
        snap({ i, c, pair, hl: own != null ? ["if buckets.insert(bucket, x).is_some() {"] : i === 0 ? ["let bucket = bucket_of(x);"] : trap ? ["let bucket_of = |x: i32| x.div_euclid(width);"] : good != null || sides.length ? ["let near = |y: &i32| x.abs_diff(*y) <= value_diff as u32;", "if buckets.get(&side).is_some_and(near) {"] : i > k ? ["buckets.remove(&bucket_of(nums[i - k - 1]));", "for side in [bucket - 1, bucket + 1] {"] : ["for side in [bucket - 1, bucket + 1] {"], say: text });
      }
      snap({ i: pair ? pair[1] : null, c: pair ? b(a[pair[1]]) : null, pair, done: true, answer: !!pair, hl: ["for (i, &x) in nums.iter().enumerate() {"], say: pair ? `Vraća se <b>true</b>. Za svaki broj su pogledane najviše tri kante, ma koliki bio prozor.` : `Nijedna kanta nije dobila dva broja, niti je sused bio dovoljno blizu: <b>false</b>.` });
      return f;
    },
    draw(f, { a, k, t }) {
      const n = a.length, w = t + 1, b = (v) => Math.floor(v / w), out = row(a, 50, look(f, k)), BW = 200, bx = (s) => 60 + (s + 1) * 220, where = new Map(f.map);
      if (f.c != null) for (const s of [-1, 0, 1]) {
        const c = f.c + s, two = s === 0 && f.pair && b(a[f.pair[0]]) === c, inside = two ? f.pair : where.has(c) ? [where.get(c)] : [], ok = f.pair && inside.some((i) => f.pair.includes(i));
        out.push(label("n" + s, bx(s) + BW / 2, 134, `kanta ${minus(c)}: ${range(c * w, c * w + w - 1)}`, { anchor: "middle", size: 13 }), mark.cell("b" + s, bx(s), 144, BW, 52, inside.map((i) => minus(a[i])).join("  i  "), { size: 18, state: ok ? "found" : s === 0 ? "active" : inside.length ? "compare" : "ghost" }));
      } else out.push(label("wide", W / 2, 174, f.done ? "svi brojevi su prošli" : `širina kante: ${w}`, { anchor: "middle", size: 16 }));
      out.push(label("ml", W / 2, 236, f.map.length ? "mapa: broj u kanti, a ispod koja je to kanta" : "mapa je prazna", { anchor: "middle" }));
      f.map.forEach(([c, i], p) => out.push(mark.cell("m" + c, X(p, n), 248, CW - 4, 36, minus(a[i]), { size: 16, sub: minus(c), state: f.pair?.includes(i) ? "found" : c === f.c ? "active" : f.c != null && Math.abs(c - f.c) === 1 ? "compare" : "idle" })));
      return [...out, label("kt", W / 2, 344, f.done ? (f.pair ? "true" : "false") : `k = ${k}, t = ${t}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `<p>Heš tabela ume samo da odgovori na „da li postoji <b>isti</b> ključ“. Zato se za ključ ne uzme vrednost, nego ${concept("kante-po-vrednosti", "kanta")} u koju pada: ceo deo od x / (t + 1). Slične vrednosti tada imaju isti ključ, ili za jedan veći ili manji, i blizina se svede na tri obična pitanja.</p>`],
      ["Zašto baš t + 1", `<p>Kanta širine t + 1 sadrži vrednosti od b(t + 1) do b(t + 1) + t. Razlika krajeva je tačno t, pa su <b>svaka</b> dva broja iz nje dovoljno blizu, i ne treba računati.</p>
        <p>Uža kanta, širine t, isto to ima, ali bi onda broj na razdaljini t mogao da bude i dve kante dalje, a za t = 0 bi se delilo nulom. Šira, t + 2, bi u istoj kanti imala i brojeve sa razlikom t + 1, pa „ista kanta“ više ne bi bila dokaz.</p>`],
      ["Zašto su dovoljne tri", `<p>Neka je x u kanti b, a y u kanti b + 2 ili dalje. Između njih leži cela kanta b + 1, sa t + 1 vrednosti. Zato je y − x bar t + 2. Isto važi na drugu stranu. Dobar par je dakle uvek u istoj ili u susednim kantama.</p>
        <p>U susednoj može i da ne bude dobar: 3 i 7 su za t = 3 u kantama 0 i 1, a razlikuju se za 4. Zato se tamo razlika računa.</p>`],
      ["Zašto po kanti samo jedan broj", `<p>Kad bi u kantu stigao drugi, a prvi još važi, to je odgovor i petlja staje. Dok radi, u svakoj kanti je najviše jedan broj iz prozora. Zato je vrednost u mapi jedan broj, a ne spisak, i zato brisanje cele kante briše tačno onog koji je postao predaleko.</p>`],
      ["Negativni brojevi", `<p>Rust operator ${code("/")} zaokružuje ka nuli: ${code("-3 / 4")} je 0, kao i ${code("3 / 4")}. Kanta 0 bi tada bila od −3 do 3, dakle sedam vrednosti umesto četiri, i −3 i 3 bi bili proglašeni za par iako se razlikuju za 6. ${concept("div-euclid", "div_euclid")} sa pozitivnim deliocem uvek zaokružuje naniže, pa je svaka kanta jednako široka.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u proseku: po broju najviše dva deljenja, jedan upis, dva čitanja i jedno brisanje, ma koliki bili k i t. <b>Memorija, O(min(n, k))</b>: po jedan unos za svaki broj iz prozora.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("insert")} vraća stari sadržaj kante, pa su „da li je kanta puna“ i upis jedan poziv. Ako jeste, stari broj je prepisan, ali tada se funkcija ionako završava.</li>
        <li>Heš je isto množenje kao u zadatku ${problem("0217", "contains_duplicate", "217")}. Susedne kante imaju uzastopne brojeve, a množenje ih razbaca po tabeli.</li>
        <li>${code("value_diff + 1")} i ${code("bucket - 1")} su bezbedni u granicama zadatka. Za t jednako najvećem ${code("i32")}, ili za najmanji ${code("i32")} sa t = 0, prelili bi se, i tada treba ${code("i64")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 220, title: "Contains Duplicate III", difficulty: "Teško", url: "https://leetcode.com/problems/contains-duplicate-iii/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "bez-duplikata",
      summary: "Da li postoje dva mesta udaljena najviše k čije se vrednosti razlikuju najviše za t.",
      topics: ["Hash table", "Sliding window", "Array"],
      techniques: ["Brute force", "Value buckets", "Sliding window"],
      structures: ["BTreeSet", "HashMap", "Vec"],
      rust: ["abs_diff", "any and all", "div_euclid", "Hasher and BuildHasherDefault", "is_some_and and is_none_or", "with_capacity"],
    },
    input: {
      fields: [{ id: "k", label: "k", size: 3 }, { id: "t", label: "t", size: 3 }, { id: "a", label: "niz", size: 32 }],
      presets: [
        { label: "Sve na granici, i −3 uz 3", values: { k: "3", t: "3", a: "3, 12, -3, 7, 20, 13, -9, 28, 16, 0" } },
        { label: "LeetCode primer, false", values: { k: "2", t: "3", a: "1, 5, 9, 1, 5, 9" } },
        { label: "t = 0, dakle isti broj", values: { k: "3", t: "0", a: "1, 2, 3, 1" } },
        { label: "Blizu, ali preko granice kante", values: { k: "1", t: "4", a: "-12, -1, 10, 19, 20, 40" } },
        { label: "Oba u istoj kanti", values: { k: "4", t: "9", a: "50, 12, 75, 33, 17, 91" } },
        { label: "Blizu po vrednosti, predaleko po mestu", values: { k: "2", t: "2", a: "10, 40, 70, 11, 41, 71" } },
      ],
      parse(q) {
        const k = q.k.trim(), t = q.t.trim(), items = q.a.split(",").map((s) => s.trim().replace("−", "-")).filter(Boolean);
        if (!/^\d+$/.test(k) || +k < 1 || +k > 99) throw new Error("k: za prikaz treba ceo broj od 1 do 99.");
        if (!/^\d+$/.test(t) || +t > 99) throw new Error("t: za prikaz treba ceo broj od 0 do 99.");
        if (items.length < 2 || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 2 do ${MAX_N} brojeva.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 99)) throw new Error("niz: za prikaz brojevi treba da budu od -99 do 99.");
        return { k: +k, t: +t, a: items.map((s) => Number(s) || 0) };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * (MAX_N - 1)), span = 1 + Math.floor(rnd() * 99);
        return { k: 1 + Math.floor(rnd() * n), t: Math.floor(rnd() ** 2 * 20), a: Array.from({ length: n }, () => Math.floor(rnd() * (2 * span + 1)) - span) };
      },
      /** Nezavisno od scena: svaki par mesta. */
      valid: ({ a, k, t }, ans) => ans === a.some((x, i) => a.some((y, j) => j > i && j - i <= k && Math.abs(x - y) <= t)),
    },
    scenes: [task, brute, ordered, buckets],
    compare: {
      nLabel: "dužina niza",
      layouts: [["wide", "k je pola niza"], ["narrow", "k = 10"], ["start", "prva dva ista"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vrednosti su ravnomerno po celom dozvoljenom opsegu, izmešanim redom, a t je taman toliko malo da nijedan par nije dobar. U trećem rasporedu su prva dva broja ista, a k je pola niza. Pravljenje ulaza nije u vremenu. Gruba sila za 100.000 brojeva i k = 50.000 nije merena.",
      verdictTitle: "Izabrano: kante",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const N = 100000, w = at("wide", N), m = at("wide", 10000), r = at("narrow", N);
        const names = { brute_force: "gruba sila", ordered_window: "uređen prozor" }, kinds = { wide: "k je pola niza", narrow: "k = 10", start: "prva dva ista" };
        // Po rešenju i rasporedu: na kojim dužinama je brže od izabranog, i najviše koliko puta.
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((k) => { const q = bench[l].filter((r) => r[k] != null && r[k] < r["buckets"] * 0.9); return q.length ? [`${names[k]}, ${kinds[l]}, n = ${q.map((r) => num(r.n)).join(", ")}, do ${num(Math.round(Math.max(...q.map((r) => r["buckets"] / r[k])) * 10) / 10)} puta`] : []; }));
        return `<p>Jedino ima broj koraka koji ne zavisi od k. Za ${num(N)} brojeva traje ${t(w.buckets)} kad je k pola niza, i ${t(r.buckets)} kad je k = 10; razliku pravi veličina tabele, a ne broj koraka.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za 10.000 brojeva i k = 5.000 traje ${t(m.brute_force)}, ${x(m.brute_force, m.buckets)} puta duže. Za k = 10 je obrnuto: ${x(r.buckets, r.brute_force)} puta je brža od kanti. Zadatak dozvoljava k do 100.000, pa to ne odlučuje.</li>
        <li><b>Zašto ne uređen prozor:</b> ${x(w.ordered_window, w.buckets)} puta sporiji za veliko k i ${x(r.ordered_window, r.buckets)} puta za k = 10. Zauzvrat mu vreme ne zavisi od heša, i radi i za vrednosti koje ne umeju da se dele.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 % je brže: ${loses.join("; ")}. Tačna vremena su u tabeli merenja.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 10 %."}${bench.start.some((q) => q.ordered_window < q.buckets * 0.9) ? " Kad su prva dva ista, razlika je cena tabele koja se odmah zauzme za ceo prozor." : ""}</li></ul>`;
      },
      article: [
        ["Kako koje rešenje traži sličnog", `
          <table><thead><tr><th>rešenje</th><th>pitanje za broj x</th><th>koliko se pogleda</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>kolika je razlika sa svakim</td><td>do k brojeva</td></tr>
          <tr><td>uređen prozor</td><td>ko je prvi koji nije manji od x − t</td><td>put kroz stablo, oko log₂ k poređenja</td></tr>
          <tr><td>kante</td><td>ima li nekog u kantama b − 1, b, b + 1</td><td>tri mesta u tabeli</td></tr></tbody></table>
          <p>Prozor je u sva tri isti, i stari brojevi izlaze na isti način. Razlikuje se samo to kako se u njemu traži po vrednosti.</p>`],
        ["Poredak ili zaokruživanje", `
          <p>Uređen skup zna više nego što se pita: može da kaže i koji je najbliži, i koliko ih je u opsegu. To znanje se plaća održavanjem poretka. Kante znaju samo za jednu širinu, unapred izabranu prema t. Ako se t menja od upita do upita, kante ne pomažu, a uređen skup radi bez izmene.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>k do nekoliko desetina:</b> gruba sila.</li>
          <li><b>Celi brojevi i jedno t za ceo posao:</b> kante.</li>
          <li><b>Vrednosti bez deljenja, razno t, ili treba baš najbliži:</b> uređen prozor.</li>
          <li><b>Vrednosti bira neko spolja:</b> uređen prozor, ili kante sa podrazumevanim hešom.</li></ul>
          <p>Isti problem se u programima javlja kao „da li je u poslednjih k očitavanja bilo skoro isto“, ili „da li su dve uplate približno istog iznosa stigle jedna za drugom“.</p>`],
        ["Srodni zadaci", `
          <p>Prve dve stepenice su ${problem("0217", "contains_duplicate", "Contains Duplicate")} i ${problem("0219", "contains_duplicate_2", "Contains Duplicate II")}. Kante po vrednosti se koriste i u zadatku ${problem("0164", "maximum_gap", "Maximum Gap")}, ali obrnuto: tamo su toliko uske da odgovor sigurno <b>nije</b> unutar kante, a ovde tako da unutar kante sigurno <b>jeste</b>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređen ${code("Vec")} umesto stabla.</b> Ista ideja: mesto se nađe ${concept("binarna-pretraga", "binarnom pretragom")}, a upis i brisanje pomeraju ostatak. U probnom merenju je do k od oko hiljadu bio brži od ${code("BTreeSet")}, a za k = 100.000 skoro dvadeset puta sporiji, jer je pomeranje O(k).</li>
          <li><b>Uređivanje po vrednosti, pa dva pokazivača.</b> Za svaki broj treba obići sve koji su mu po vrednosti blizu, a predaleko po mestu. Kad su vrednosti guste, a k malo, to je O(n²).</li>
          <li><b>Kante sa podrazumevanim hešom.</b> Isti algoritam, sporiji heš; razlika je izmerena u zadatku ${problem("0217", "contains_duplicate", "217")}.</li></ul>`],
      ],
    },
  });
})();
