// Reservoir sampling: sačuvaj sve, Algoritam R, Algoritam L, i dve pogrešne verzije. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const X0 = 104, AREA = 640;
  const code = (s) => `<code>${s}</code>`;
  const tok = (s) => code(LC.esc(s));
  const list = (a) => a.map(tok).join(", ");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  /** „prvi ulazi“, „prva 3 ulaze“, „prvih 5 ulazi“. */
  const lead = (k, one, few) => (k === 1 ? `prvi ${one}` : k < 5 ? `prva ${k} ${few}` : `prvih ${k} ${one}`);
  const Lead = (...a) => lead(...a).replace("p", "P");
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const dec = (x, d = 2) => x.toFixed(d).replace(".", ",");
  const pct = (x) => `${Math.round(x * 100)}%`;
  const percent = (x) => `${Math.round(x * 100)} %`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;

  // ---------- generator: isti postupak kao split_mix u src/lib.rs ----------
  const MASK = (1n << 64n) - 1n;
  function splitMix(seed) {
    let state = BigInt(seed), calls = 0;
    const next = () => {
      calls++;
      state = (state + 0x9E3779B97F4A7C15n) & MASK;
      let z = state;
      z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
      z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
      return z ^ (z >> 31n);
    };
    const below = (n) => {
      const big = BigInt(n);
      for (;;) {
        const wide = next() * big, low = wide & MASK;
        if (low >= big || low >= ((1n << 64n) % big)) return Number(wide >> 64n);
      }
    };
    const unit = () => Number((next() >> 11n) + 1n) / 2 ** 53;
    return { below, unit, calls: () => calls };
  }

  // ---------- postupci; elementi su mesta u toku, od 0 ----------
  /** Jedan korak rezervoara: bačeno je j, a stigao je element x. */
  const place = (kept, j, x) => { if (j < kept.length) kept[j] = x; };
  const first = (n, k) => Array.from({ length: Math.min(n, k) }, (_, i) => i);

  // ---------- šanse i provera raspodele ----------
  // Koliko polja ima bacanje kad stigne i-ti element; k njih su mesta u rezervoaru.
  const RULES = { right: (i) => i, half: (i, k) => 2 * k, short: (i) => i - 1 };
  /** Šansa svakog elementa da je u rezervoaru posle i pristiglih. */
  function chances(rule, i, k) {
    const c = [];
    for (let x = 1; x <= i; x++) {
      if (x <= k) { c.push(1); continue; }
      const enter = Math.min(1, k / RULES[rule](x, k));
      c.forEach((p, j) => { c[j] = p * (1 - enter / k); });
      c.push(enter);
    }
    return c;
  }
  /** Prolazi SVA moguća bacanja (sva su jednako verovatna) i broji koliko puta izađe koji skup. */
  function outcomes(rule, n, k) {
    const sets = new Map(), each = Array(n).fill(0);
    let total = 0;
    const go = (kept, x) => {
      if (x === n) {
        total++;
        kept.forEach((e) => each[e]++);
        const s = [...kept].sort((a, b) => a - b).join();
        sets.set(s, (sets.get(s) ?? 0) + 1);
        return;
      }
      for (let j = 0; j < RULES[rule](x + 1, k); j++) { const next = [...kept]; place(next, j, x); go(next, x + 1); }
    };
    go(first(n, k), k);
    return { sets, each: each.map((c) => c / total), total };
  }
  const choose = (n, k) => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
  let checked = false;
  /** Jednom po učitavanju provere: tvrdnje sa stranice, nabrajanjem svih ishoda. */
  function checkDistribution() {
    if (checked) return;
    checked = true;
    const fail = (t) => { throw new Error(`raspodela: ${t}`); };
    for (let k = 1; k <= 3; k++) for (let n = k + 1; n <= 7; n++) {
      for (const rule of Object.keys(RULES)) {
        const { sets, each } = outcomes(rule, n, k), c = chances(rule, n, k);
        if (each.some((p, i) => Math.abs(p - c[i]) > 1e-12)) fail(`${rule} n=${n} k=${k}: stupci se ne slažu sa nabrajanjem`);
        const even = sets.size === choose(n, k) && new Set(sets.values()).size === 1;
        if (even !== (rule === "right" || (rule === "half" && n === 2 * k && k === 1))) fail(`${rule} n=${n} k=${k}: skupovi ${even ? "jesu" : "nisu"} jednako verovatni`);
      }
      // Izvlačenje iz celog niza: prođi sva izvlačenja na isti način.
      const sets = new Map();
      const go = (a, i) => {
        if (i === k) { const s = a.slice(0, k).sort((x, y) => x - y).join(); sets.set(s, (sets.get(s) ?? 0) + 1); return; }
        for (let j = i; j < n; j++) { const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; go(b, i + 1); }
      };
      go(first(n, n), 0);
      if (sets.size !== choose(n, k) || new Set(sets.values()).size !== 1) fail(`sačuvaj sve n=${n} k=${k}`);
    }
  }

  // Drugi put do istog odgovora: isti brojevi, ali bez praćenja rezervoara korak po korak.
  const independent = {
    // Na mestu s je poslednji element čije je bacanje bilo s.
    algorithm_r({ items, k, seed }) {
      const n = items.length, r = splitMix(seed), hits = first(n, n).slice(k).map((x) => [x, r.below(x + 1)]);
      return first(n, k).map((s) => hits.filter(([, j]) => j === s).at(-1)?.[0] ?? s);
    },
    // Izvučeni se vade iz spiska, umesto da zamene mesto.
    save_all({ items, k, seed }) {
      const r = splitMix(seed), rest = first(items.length, items.length), out = [];
      while (out.length < k && rest.length) {
        const j = r.below(rest.length), x = rest[j], head = rest.shift();
        out.push(x);
        if (j > 0) rest[j - 1] = head;
      }
      return out;
    },
    // Preskok bez logaritma: množi šansu promašaja dok ne padne na bačeni broj.
    algorithm_l({ items, k, seed }) {
      const n = items.length, r = splitMix(seed), kept = first(n, k);
      if (n < k) return kept;
      let w = r.unit() ** (1 / k), x = k;
      for (;;) {
        const u = r.unit();
        for (let miss = 1 - w; miss >= u && x < n; miss *= 1 - w) x++;
        if (x >= n) return kept;
        kept[r.below(k)] = x++;
        w *= r.unit() ** (1 / k);
      }
    },
  };
  // Isti ovi uzorci stoje u testu `page_examples` u src/lib.rs.
  const FROM_RUST = {
    "ABCDEFGHIJKL/3/11": { save_all: "DAI", algorithm_r: "AJC", algorithm_l: "AIC" },
    "r1r2r3r4r5r6r7r8/1/4": { save_all: "r4", algorithm_r: "r2", algorithm_l: "r6" },
    "ABCDEFGHIJKL/3/2": { save_all: "HJA", algorithm_r: "ABH", algorithm_l: "FHJ" },
    "ABC/5/1": { save_all: "BCA", algorithm_r: "ABC", algorithm_l: "ABC" },
    "ABCD/4/1": { save_all: "CDBA", algorithm_r: "ABCD", algorithm_l: "ABCD" },
    "ABCDE/4/3": { save_all: "ADBC", algorithm_r: "EBCD", algorithm_l: "ABED" },
  };

  // ---------- zajedničko crtanje ----------
  const step = (n) => Math.min(53, AREA / n);
  const colX = (i, n) => X0 + i * step(n);
  const colMid = (i, n) => colX(i, n) + (step(n) - 6) / 2;
  /** Red toka: look(i) daje { text, state }; nepročitani su „?“. */
  function stream(items, y, look, name = "tok") {
    const n = items.length, w = step(n) - 6;
    return [label("sl", 20, y + 23, name), ...items.map((t, i) => { const o = look(i); return mark.cell("s" + i, colX(i, n), y, w, 36, o.hidden ? "?" : t, { size: 17, state: o.state }); })];
  }
  /** Rezervoar: mesta su uokvirena, a element nosi svoj ključ, pa se vidi kako ulazi i ispada. */
  function reservoir(f, { items, k }, y) {
    const n = items.length, w = step(Math.max(n, k)) - 6, x = (s) => X0 + s * step(Math.max(n, k)), m = [label("rl", 20, y + 23, "rezervoar")];
    for (let s = 0; s < k; s++) if (f.kept[s] == null) m.push(mark.cell("slot" + s, x(s), y, w, 36, "", { state: "ghost" }));
    f.kept.forEach((e, s) => m.push(mark.cell("r" + e, x(s), y, w, 36, items[e], { size: 17, state: f.done ? "found" : f.fresh === e ? "active" : f.danger === s ? "compare" : "seen" })));
    if (f.out != null) m.push(label("ol", 20, y + 69, "izbačen"), mark.cell("r" + f.out, x(f.slot), y + 46, w, 36, items[f.out], { size: 17, state: "compare" }));
    return m;
  }
  const answerText = (kept, items) => kept.map((e) => items[e]).join(", ");

  // ---------- 0. zadatak ----------
  const BASE = 308, TALL = 142;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Zašto su šanse jednake: novi uzme deo, a svi stari plate isto", height: 380,
    lead: "Elementi stižu jedan po jedan, i ne zna se koliko će ih biti. Izaberi <b>k</b> njih tako da na kraju svaki od <b>n</b> pristiglih ima istu šansu, <code>k / n</code>. Dozvoljen je jedan prolaz i memorija za samo k elemenata.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Dnevnik servera teče ceo dan, a treba sto nasumičnih redova za pregled. Koliko će redova biti, niko ne zna unapred, a svi ne staju u memoriju. Čitaju se jednom, redom, i prošli red ne može da se vrati.</p>
        <p>Teškoća je u tome što šansa <code>k / n</code> zavisi od n, a n se sazna tek na kraju. Traži se postupak koji je ispravan u <b>svakom</b> trenutku: kad god tok stane, u rezervoaru je pošten uzorak svega što je dotle stiglo.</p>`],
      ["Ključno zapažanje", `
        <p>Pravilo je jedna rečenica. Kad stigne i-ti element, uzmi ga sa šansom <code>k / i</code>; ako je uzet, izbaci jednog slučajnog iz rezervoara.</p>
        <p>Na prvi pogled deluje nepravedno, i to na obe strane. Poslednji ulazi teško, sa šansom samo <code>k / n</code>, dok su prvi ušli sigurno. Ali prvi moraju da prežive sva kasnija izbacivanja, a poslednjem više ništa ne preti. Stupci na slici pokazuju da se to dvoje poništi tačno, i to posle <b>svakog</b> koraka, a ne tek na kraju.</p>`],
      ["Zašto se poništi", `
        <p>Pretpostavimo da pre i-tog elementa svi imaju šansu <code>k / (i − 1)</code>. Određeni stari element ispada ako je novi uzet (<code>k / i</code>) i ako baš njega pogodi izbor od k mesta (<code>1 / k</code>):</p>
        <pre>ispada     k/i · 1/k            =  1/i
preživi    1 − 1/i              =  (i − 1)/i
nova šansa k/(i−1) · (i − 1)/i  =  k/i</pre>
        <p>Imenilac <code>i − 1</code> se skratio, i stari su spali baš na šansu koju je dobio novi. Na početku, posle prvih k, svi imaju šansu 1, pa tvrdnja važi za svaki sledeći korak. To je dokaz indukcijom.</p>
        <p>Isto se vidi i bez računa: rezervoar ima k mesta, pa je zbir svih stubaca uvek k. Novi uzme <code>k / i</code>, a ostali to plate ravnomerno, jer se izbacuje bilo ko od njih.</p>`],
      ["Jednaka šansa pojedinca nije dovoljna", `
        <p>Od elemenata A, B, C, D treba izabrati dva. Baci novčić: pismo daje A i C, glava daje B i D. Svaki element ima šansu 1/2, baš koliko treba, a ipak A i B <b>nikad</b> nisu zajedno. Isto radi i česta prečica „uzmi svaki stoti red, od slučajnog početka“: ako se u dnevniku nešto ponavlja na svakih sto redova, uzorak vidi ili sve takve ili nijedan.</p>
        <p>Pravi zahtev je zato stroži: svaki <b>skup</b> od k elemenata mora da bude jednako verovatan. Algoritam R ima i to. Za n = 4 i k = 2 bacanja su 3 · 4 = 12, sva jednako verovatna, i svaki od 6 parova izađe tačno dvaput. Ova stranica pri svakoj izradi prođe sva moguća bacanja za n do 7 i k do 3, i proveri baš to.</p>
        <p>Dokaz je isti kao gore, samo za skupove. Skup bez novog elementa preživi ako je bacanje promašilo, a to daje <code>1/C(i−1, k) · (i−k)/i = 1/C(i, k)</code>. Skup sa novim nastaje iz svakog od <code>i − k</code> ranijih skupova koji sadrže ostalih <code>k − 1</code>, svaki put sa šansom <code>1/i</code>, i zbir je opet <code>1/C(i, k)</code>.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Tok kraći od k.</b> Uzorak je tada ceo tok. To nije greška, ali pozivalac mora da računa da može da dobije manje od k.</li>
        <li><b>Redosled u rezervoaru nije slučajan.</b> Prvi element može da bude samo na prvom mestu. Ako je važan i redosled, uzorak na kraju treba izmešati.</li>
        <li><b>Seme.</b> Ovde je zadato, da bi se animacija ponavljala. Isto seme uvek daje isti uzorak, što je dobro za test, a loše ako neko ne sme da ga pogodi.</li></ul>`],
    ],
    frames({ items, k, seed }) {
      const n = items.length, r = splitMix(seed), kept = first(n, k), f = [], a = items[0], lastName = (i) => tok(items[i - 1]);
      const snap = (o) => f.push({ kept: [...kept], ...o });
      f.push({ i: 0, kept: [], say: `Tok tek počinje i ne zna se koliko je dugačak. Mesta za uzorak: ${k}. Šta jednom odbacimo, više ne možemo da vratimo.` });
      snap({ i: Math.min(n, k), say: n <= k
        ? `Broj pristiglih je ${n}, a mesta ima ${k}. Svi ulaze, i svako ima šansu 1.`
        : `${Lead(k, "ulazi", "ulaze")} bez pitanja. Stupac je šansa da je element u rezervoaru, uzeta preko <b>svih mogućih bacanja</b>. Zasad je svuda 1. Rezervoar iznad je samo jedno od tih bacanja.` });
      for (let i = k + 1; i <= n; i++) {
        const j = r.below(i), old = kept[j];
        if (i === k + 1) snap({ i, raw: true, say: `Stiže ${lastName(i)}, ${i}. po redu. Da bi svi bili jednaki, i on treba da ima ${code(`${k}/${i}`)}, pa ga uzimamo baš sa tom šansom. Ali stari su i dalje na 1: zbir stubaca je veći od broja mesta, što ne može.` });
        else if (i === k + 2) snap({ i, raw: true, say: `${lastName(i)} ulazi sa šansom ${code(`${k}/${i}`)}. Stari su za trenutak opet viši, na ${code(`${k}/${i - 1}`)}. Da li će opet biti taman?` });
        place(kept, j, i - 1);
        const now = { i, fresh: kept[j] === i - 1 ? i - 1 : undefined, out: j < k ? old : undefined, slot: j };
        if (i === k + 1) snap({ ...now, cut: true, say: `Ako uđe, izbacuje jednog slučajnog. Određeni stari zato ispada sa šansom ${code(`${k}/${i} · 1/${k} = 1/${i}`)}. Isprekidani deo je ono što gubi, i svi spadaju tačno na ${code(`${k}/${i}`)}.` });
        else if (i === k + 2) snap({ ...now, cut: true, say: `Opet svaki stari gubi ${code(`1/${i}`)} onoga što ima: ${code(`${k}/${i - 1} · ${i - 1}/${i} = ${k}/${i}`)}. <b>Imenilac se skrati</b>, pa se stupci izjednače, ma koliko ih već bilo.` });
        else snap({ ...now, cut: true, say: i === n && i > k + 3 ? `${lastName(i)} je poslednji, ali to niko ne zna dok se tok ne završi. Pravilo je isto i stupci su ponovo jednaki.` : `${lastName(i)} donosi ${code(`${k}/${i}`)}, a svi raniji preživljavaju sa ${code(`${i - 1}/${i}`)}. ${i === k + 3 ? `Kad bi tok stao baš ovde, uzorak bi već bio pošten.` : `Svi su na ${code(`${k}/${i}`)}.`}` });
      }
      const ans = n <= k ? "1" : `${k}/${n}`;
      snap({ i: n, done: true, answer: ans, say: n <= k
        ? `Tok je stao pre nego što se rezervoar ${n === k ? "prelio" : "napunio"}. Uzorak je ceo tok, i nijedno bacanje nije bilo potrebno.`
        : `Kraj toka: svih ${n} ima šansu ${code(`${k}/${n}`)}. ${tok(a)} je ušao sigurno, ali mu je posle toga pretilo svako bacanje, ukupno ${n - k}. ${lastName(n)} ulazi sa manjom šansom, i odmah je bezbedan. Nijedan nije u prednosti.` });
      return f;
    },
    draw(f, input) {
      const { items, k } = input, n = items.length, w = step(n) - 6, m = [...stream(items, 16, (i) => ({ hidden: i >= f.i, state: i >= f.i ? "ghost" : f.done ? "seen" : i === f.i - 1 && i >= k ? "active" : "seen" }))];
      m.push(...reservoir({ ...f, out: undefined }, input, 66));
      if (!f.i) return m;
      m.push(label("bl", 20, BASE - 4, "šansa"));
      const i = f.i, share = i <= k ? 1 : k / i, before = i <= k + 1 ? 1 : k / (i - 1);
      for (let e = 0; e < i; e++) {
        const isNew = e === i - 1 && i > k, value = isNew || !f.raw ? share : before, h = value * TALL;
        m.push(mark.cell("b" + e, colX(e, n), BASE - h, w, h, "", { state: f.done ? "found" : f.raw && !isNew ? "compare" : isNew ? "active" : "seen" }));
        const lost = f.cut && !isNew ? (before - share) * TALL : 0;
        if (lost) m.push(mark.cell("c" + e, colX(e, n), BASE - h - lost, w, lost, "", { state: "ghost" }));
        m.push(mark.text("p" + e, colX(e, n) + w / 2, BASE - h - lost - 6, value === 1 ? "1" : value === before && f.raw ? `${k}/${i - 1}` : `${k}/${i}`, { anchor: "middle", size: 13 }));
      }
      if (i > k && !f.raw) {
        // Ceo račun prvog i poslednjeg: kod prvog se skrati sve sem krajeva.
        const factors = Array.from({ length: i - k }, (_, d) => `${k + d}/${k + d + 1}`), shown = factors.length > 7 ? [...factors.slice(0, 2), "…", ...factors.slice(-2)] : factors;
        m.push(mark.text("f1", 20, 340, `${items[0]}: 1 · ${shown.join(" · ")} = ${k}/${i}`, { size: 14 }), mark.text("f2", 20, 366, `${items[i - 1]}: ulazi sa ${k}/${i}, i još nije imao kad da ispadne`, { size: 14 }));
      }
      return m;
    },
  };

  // ---------- zamka: pogrešna pravila ----------
  const PANELS = [["right", "ispravno: šansa k / i", 60], ["half", "pogrešno: uvek 1/2", 178], ["short", "pogrešno: k / (i − 1)", 296]];
  const closed = (n, k) => (n <= k ? [1, 1, 1, 1, 1, 1] : [k / n, k / n, (1 - 1 / (2 * k)) ** (n - k), 1 / 2, (k - 1) / (n - 1), k / (n - 1)]);
  const trap = {
    id: "zamka", tab: "Zamka: neravne šanse", title: "Dva pravila koja izgledaju razumno, a nisu poštena", height: 420,
    lead: "Uzorak je uvek „nekakav slučajan“, pa se pogrešno pravilo ne vidi na jednom pokretanju. Vidi se tek kad se izračuna šansa svakog elementa.",
    article: [
      ["Uvek sa šansom 1/2", `
        <p>„Novi ili stari, neka odluči novčić.“ Poslednji element tada uvek ima šansu 1/2, koliko god da ih je stiglo, a svi raniji posle svakog novog gube još <code>1 / (2k)</code> svoje šanse. Za k = 1 i n = 20 prvi ostane jednom u pola miliona pokušaja. Takav uzorak je zapravo spisak najnovijih, sa malo šuma.</p>
        <p>Ponekad se baš to i želi: skorašnji događaji da vrede više. Onda to treba da bude odluka, a ne greška.</p>`],
      ["Za jedan pogrešna granica", `
        <p>Programeri broje od nule, pa je lako pomešati mesto elementa i broj pristiglih. Element na mestu <code>i</code> je <code>(i + 1)</code>-vi, i bacanje mora da ima <code>i + 1</code> ishoda. Ko napiše <code>below(i)</code>, dao je jedan ishod manje.</p>
        <p>Posledica nije sitna. Prvi posle punjenja rezervoara ulazi <b>sigurno</b>, a prvih k elemenata na kraju imaju <code>(k − 1) / (n − 1)</code> umesto <code>k / (n − 1)</code>. Za k = 1 to je nula: prvi element <b>nikad</b> ne može da bude izabran. Kad se bira jedan slučajan red iz fajla, prvi red tiho nestane.</p>
        <p>U Algoritmu R na ovoj stranici zato stoji ime ${code("seen")}: broj pristiglih, zajedno sa trenutnim. Uvećava se pre bacanja, pa granica ne može da se promaši.</p>`],
      ["Kako se ovakva greška hvata", `
        <p>Test koji gleda samo veličinu uzorka prolazi za sva tri pravila. Pomažu dve provere, i obe su u ovom projektu:</p>
        <ul><li><b>Nabrajanje.</b> Za malo n i k prođu se sva moguća bacanja i prebroji se koliko puta izađe koji skup. Bez slučajnosti, i bez praga koji treba pogađati. Tako su provereni i stupci na slici.</li>
        <li><b>Hi-kvadrat</b>, kad nabrajanje nije moguće. Uzorkuje se 60.000 puta, i za svaki od 20 skupova (n = 6, k = 3) se sabere <code>(dobijeno − očekivano)² / očekivano</code>. Pošten postupak pređe 43,8 jednom u hiljadu. Pogrešna pravila u testu ${code("wrong_rules_fail_the_same_check")} prelaze hiljadu.</li></ul>
        <p>Seme testa je stalno, inače bi i ispravan kod ponekad pao bez razloga.</p>`],
      ["Pristrasnost ostatka", `
        <p>Ista vrsta greške se krije i jedan sloj niže, u samom bacanju. ${code("rand % n")} nije ravnomerno ako n ne deli broj vrednosti koje generator daje. Za generator od 8 bita i n = 100: ostaci 0 do 55 izlaze iz tri različita broja, a 56 do 99 iz dva. Prvi su <b>za polovinu verovatniji</b>.</p>
        <p>Sa 64 bita i malim n razlika je nemerljivo mala, ali raste sa n, a lek je jeftin. Funkcija ${code("below")} množi bacanje sa n i uzme gornja 64 bita. To samo po sebi ne uklanja višak, nego ga rasporedi. Uklanja ga uslov: kad donja polovina proizvoda padne u prvih <code>2⁶⁴ mod n</code> vrednosti, baca se ponovo. Ostane broj ishoda deljiv sa n. Postupak je Lemirov (Daniel Lemire).</p>
        <p>Izraz ${code("n.wrapping_neg() % n")} je baš <code>2⁶⁴ mod n</code>, jer je ${concept("wrapping-add", "sa prelivanjem")} <code>−n</code> isto što i <code>2⁶⁴ − n</code>. Uslov ${code("low >= n")} ispred njega je prečica: ostatak je uvek manji od n, pa se deljenje skoro nikad ne radi.</p>`],
    ],
    frames({ items, k }) {
      const n = items.length, f = [], A = tok(items[0]), Z = tok(items[n - 1]);
      const show = (right, half, short) => ({ right, half, short });
      f.push({ at: show(n, 0, 0), say: n <= k ? `Tok nije duži od ${k}, pa svi ulaze i nema bacanja. Pogrešno pravilo se ovde <b>ne vidi</b>.` : `Merilo: posle celog toka svaki stupac je ${code(`${k}/${n}`)}, oko ${percent(k / n)}. Sada isti tok kroz dva pravila koja se lako napišu umesto ovog.` });
      if (n <= k) {
        f.push({ at: show(n, n, 0), say: `Uvek 1/2: i ovde su svi u rezervoaru. Test sa ovako kratkim tokom bi prošao.` });
        f.push({ at: show(n, n, n), done: true, answer: closed(n, k).map((p) => dec(p, 4)).join(" "), say: `I pomerena granica daje isto. Greška se pokaže tek kad stigne više od k elemenata, i zato test mora da ima duži tok.` });
        return f;
      }
      const stops = [...new Set([k + 1, k + 2, k + 4, n])].filter((i) => i <= n);
      stops.forEach((i, s) => {
        const c = chances("half", i, k);
        f.push({ at: show(n, i, 0), say: s === 0
          ? `Pravilo „uvek 1/2“: ${tok(items[i - 1])} ulazi sa 50 %, a raniji padaju na ${percent(c[0])}.${c[0] > 0.501 ? " Trebalo bi da svi budu isti." : c[0] < 0.499 ? "" : " Ovde se slučajno poklopilo."}`
          : i === n ? `Na kraju toka ${Z} i dalje ima 50 %, a ${A} ${c[0] < 0.01 ? "manje od 1 %" : `samo ${percent(c[0])}`}. Svaki novi ponovo umanji sve stare, a sam ulazi kao da je tok tek počeo. <b>Prednost imaju poslednji.</b>`
          : s === 1 ? `Stigao je ${tok(items[i - 1])}, opet sa 50 %, iako je već ${i}. po redu. Svim ranijima je odneo ${code(`1/${2 * k}`)} njihove šanse, i onima koji su već bili ispod njega.`
          : `Kod ${tok(items[i - 1])} se vidi šta se događa: među onima koji su se borili za ulazak šansa raste ka kraju, kao stepenice. Novi uvek dobije isto, a trebalo bi sve manje.` });
      });
      const s1 = chances("short", k + 1, k), s2 = chances("short", n, k);
      f.push({ at: show(n, n, k + 1), say: `Granica manja za jedan: ${tok(items[k])} je ${k + 1}. po redu, a ishoda bacanja je samo ${k}. Promašaja nema, pa on <b>ulazi sigurno</b>, a ${lead(k, "pada", "padaju")} na ${percent(s1[0])}.` });
      if (n > k + 1) f.push({ at: show(n, n, n), say: `Razlika se kasnije ne popravi: ${lead(k, "ima", "imaju")} ${percent(s2[0])}, a svi ostali ${percent(s2[n - 1])}. ${k === 1 ? `${A} <b>nikad</b> ne može da bude izabran.` : "Nepravda iz jednog koraka ostaje do kraja toka."}` });
      f.push({ at: show(n, n, n), done: true, answer: closed(n, k).map((p) => dec(p, 4)).join(" "), say: `Samo gornji stupci su ravni. Zbir je u sva tri reda isti, ${k}, jer je rezervoar uvek pun. Zato veličina uzorka ne otkriva grešku, nego tek šansa svakog pojedinačno.` });
      return f;
    },
    draw(f, { items, k }) {
      const n = items.length, w = step(n) - 6, m = stream(items, 12, (i) => ({ state: f.done && i === 0 ? "active" : "seen" }));
      for (const [rule, title, y] of PANELS) {
        const i = f.at[rule];
        if (!i) continue;
        const c = chances(rule, i, k), fair = i <= k ? 1 : k / i, base = y + 112;
        m.push(label("t" + rule, 20, y + 12, title));
        c.forEach((p, e) => {
          const h = Math.max(1, p * 74);
          m.push(mark.cell(rule + e, colX(e, n), base - h, w, h, "", { state: Math.abs(p - fair) < 1e-9 ? "found" : p > fair ? "active" : "compare" }));
          m.push(mark.text(`${rule}p${e}`, colX(e, n) + w / 2, base - h - 5, pct(p), { anchor: "middle", size: 12 }));
        });
      }
      return m;
    },
  };

  // ---------- 1. sačuvaj sve ----------
  const all = {
    id: "sve", tab: "1. Sačuvaj sve", name: "Sačuvaj sve", file: "save_all", title: "Sačekaj kraj, pa izvuci kao karte iz špila", height: 250,
    time: "O(n)", space: "O(n)",
    lead: "Ceo tok ide u memoriju. Tek kad se zna koliko ih je, izvlači se k elemenata, svaki među onima koji još nisu izvučeni.",
    pro: "Najlakše se proveri da je tačno; samo k bacanja, i redosled uzorka je slučajan", con: "Memorija raste sa tokom, a uzorak ne postoji dok se tok ne završi",
    article: [
      ["Ideja", `
        <p>Ovo je polazište: kad bi se n znalo, zadatak bi bio lak. Zato ga prvo saznamo, po cenu da sve zapamtimo. Zatim se izvlači kao iz špila karata: prva karta bilo koja od n, druga bilo koja od preostalih n − 1.</p>`],
      ["Zašto je tačno", `
        <p>Izvučeni se zamenom prebacuje napred, pa levo od ${code("i")} stoje izvučeni, a desno svi ostali. Svako izvlačenje je ravnopravno među ostalima. Niz od k izvučenih zato ima <code>1 / (n · (n−1) · … · (n−k+1))</code> šanse, isto za svaki niz, pa i za svaki skup.</p>
        <p>To je mešanje špila (Fišer i Jejts, <i>Fisher–Yates</i>) prekinuto posle k koraka. Pošto su i redosledi jednako verovatni, ovo je jedino rešenje na stranici čiji uzorak ne treba posebno mešati.</p>`],
      ["Zamke", `
        <ul><li><b>${code("j")} se bira od ${code("i")}, a ne od nule.</b> Kad bi svako izvlačenje išlo preko celog niza, već izvučeni bi mogli da se vrate, a šanse ne bi bile jednake.</li>
        <li><b>Izvlačenje sa ponavljanjem</b>, „k puta izaberi bilo koji“, daje duplikate. Za k = 10 od 100 elemenata bar jedan se ponovi u oko 37 % slučajeva.</li>
        <li><b>Beskonačan tok.</b> ${code("collect")} se tada nikad ne završi, a pre toga potroši svu memoriju.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme O(n)</b>, skoro sve ode na čuvanje; izvlačenje je O(k), sa najviše k bacanja.</p>
        <p><b>Memorija O(n).</b> Milion redova dnevnika po 100 bajtova je 100 MB samo za tekst, da bi se zadržalo deset redova.</p>`],
      ["Kada je ipak najbolje", `
        <p>Kad su podaci ionako već u nizu. Tada se ništa ne prepisuje: n se zna, pa je dovoljno izvući k različitih indeksa. Isto važi za tabelu čiji broj redova baza zna. Rezervoar rešava problem <b>nepoznate</b> dužine; kad je dužina poznata, nema šta da rešava.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("impl Iterator&lt;Item = T&gt;")} prima bilo koji tok: redove fajla, poruke iz kanala, elemente niza. Vidi ${concept("impl-iterator", "impl Iterator")}.</li>
        <li>Generator je ${concept("impl-fn", "zatvorenje")} ${code("FnMut() -&gt; u64")}. Zato isto rešenje radi sa pravom slučajnošću, sa stalnim semenom u testu i sa skupim generatorom u merenju.</li>
        <li>${code("truncate")} skraćuje dužinu, ali zauzeta memorija ostaje. Ko uzorak dugo čuva, neka doda ${code("shrink_to_fit")}.</li></ul>`],
    ],
    frames({ items, k, seed }) {
      const n = items.length, r = splitMix(seed), a = first(n, n), take = Math.min(k, n), f = [], names = () => list(a.slice(0, take).map((e) => items[e]));
      const snap = (o) => f.push({ a: [...a], ...o });
      snap({ arrived: 0, picked: 0, hl: ["let mut all: Vec<T> = stream.collect();"], say: `Svaki element se čuva, jer ne znamo da li će trebati. Dok se tok ne završi, ništa ne može da se izabere.` });
      if (n > 2) snap({ arrived: Math.ceil(n / 2), picked: 0, hl: ["let mut all: Vec<T> = stream.collect();"], say: `Do sada ih je stiglo ${Math.ceil(n / 2)} i svi su u memoriji, a uzorka još nema. Šansa treba da bude ${code("k / n")}, a n je i dalje nepoznato.` });
      snap({ arrived: n, picked: 0, hl: ["let k = k.min(all.len());"], say: `Tok je gotov, i tek sada se zna da je ${code(`n = ${n}`)}. ${n < k ? `Traženo je ${k}, pa uzorak može da ima samo ${n}.` : `Svi su u memoriji, a trebaće samo ${take}.`}` });
      for (let i = 0; i < take; i++) {
        const j = i + r.below(n - i);
        [a[i], a[j]] = [a[j], a[i]];
        snap({ arrived: n, picked: i + 1, i, j, hl: ["let j = i + below(rest, &mut next) as usize;", "all.swap(i, j);"], say: i === 0
          ? `Prvo izvlačenje: bilo koji od ${n}, sa istom šansom. Izašlo je mesto ${j}, i ${tok(items[a[i]])} ${i === j ? "ostaje" : "ide"} napred. Levo su izvučeni, desno svi ostali.`
          : `Za sledeće izvlačenje ostalo ih je ${n - i}, pa ${i === 1 ? "izvučeni ne može da izađe ponovo" : "se opet niko ne ponavlja"}. Mesto ${j}: ${tok(items[a[i]])}.` });
      }
      snap({ arrived: n, picked: take, done: true, answer: answerText(a.slice(0, take), items), hl: ["all.truncate(k);"], say: `Uzorak je ${names()}. ${n > k ? `Ostatak se baca (${n - k} od ${n}), iako je sve vreme zauzimao memoriju. Od toga beži rezervoar.` : "U njemu je ceo tok, samo izmešan."}` });
      return f;
    },
    draw(f, { items }) {
      const n = items.length, w = step(n) - 6, m = [label("al", 20, 83, "memorija")];
      f.a.forEach((e, p) => m.push(mark.cell("e" + e, colX(p, n), 60, w, 36, p < f.arrived ? items[e] : "?", { size: 17, state: p >= f.arrived ? "ghost" : f.done ? (p < f.picked ? "found" : "dim") : p === f.i ? "active" : p < f.picked ? "found" : p === f.j ? "compare" : "idle" })));
      if (!f.done && f.i != null) {
        if (f.i === f.j) m.push(mark.pointer("i", colMid(f.i, n), 104, "i = j", { state: "active" }));
        else m.push(mark.pointer("i", colMid(f.i, n), 104, "i", { state: "active" }), mark.pointer("j", colMid(f.j, n), 104, "j", { state: "compare" }));
      }
      m.push(mark.text("mem", 20, 190, `elemenata u memoriji: ${f.arrived}`, { cls: "strong", size: 15 }), mark.text("cnt", 20, 220, `izvučeno: ${f.picked}`, { cls: "strong", size: 15 }));
      return m;
    },
  };

  // ---------- 2. Algoritam R ----------
  const algR = {
    id: "r", tab: "2. Algoritam R", name: "Algoritam R", file: "algorithm_r", title: "Jedno bacanje odlučuje i da li ulazi i koga izbacuje", height: 372, best: true,
    time: "O(n)", space: "O(k)",
    lead: "Kad stigne i-ti element, baci se broj od 0 do i − 1. Ako je manji od k, to je mesto u rezervoaru na koje novi seda. Inače se novi odbacuje.",
    pro: "Dvadesetak redova, samo celi brojevi, potpuno jednake šanse; uzorak je ispravan u svakom trenutku", con: "Baca po jedan broj za svaki element toka, pa skup generator preteže; redosled u uzorku nije slučajan",
    article: [
      ["Ideja", `
        <p>Pravilo iz zadatka ima dve odluke: da li novi ulazi (<code>k / i</code>) i koga izbacuje (<code>1 / k</code>). Algoritam R ih donosi jednim bacanjem. Zamisli i polja, od kojih prvih k stoje iznad rezervoara. Kuglica pada na bilo koje, sa istom šansom. Ako padne među prvih k, pogodila je i mesto. Ako padne dalje, novi je promašio.</p>
        <p>Polja je u svakom koraku za jedno više, a rezervoar ostaje isti. Odatle sve ređi pogoci. Postupak je smislio Alan Voterman (Waterman), a opisao ga je Donald Knut u drugom tomu knjige <i>The Art of Computer Programming</i>.</p>`],
      ["Zašto je tačno", `
        <p>Povoljnih polja je k od i, pa novi ulazi sa <code>k / i</code>. Određeni stari ispada samo ako kuglica padne baš na njegovo polje, a to je <code>1 / i</code>. Ostalo je račun sa stupcima iz <a href="#zadatak">zadatka</a>: preživi sa <code>(i − 1) / i</code>, i svi ostanu jednaki.</p>
        <p>Važno je da petlja u <b>svakom</b> koraku drži ispravan uzorak dotadašnjeg toka. Zato ovaj postupak odgovara i beskonačnom toku: uzorak može da se pročita kad god zatreba, bez čekanja kraja.</p>`],
      ["Koliko često se rezervoar menja", `
        <p>Očekivan broj zamena je zbir šansi: <code>k/(k+1) + k/(k+2) + … + k/n</code>, približno <code>k · ln(n / k)</code>. Za milion elemenata i k = 10 to je oko <b>115 zamena</b>, a bacanja je 999.990. Skoro svako bacanje kaže samo „ne“. Na tome Algoritam L štedi.</p>
        <p>Iz istog razloga je provera ${code("if j &lt; k")} procesoru laka: na dugom toku skoro uvek pogodi da je odgovor „ne“.</p>`],
      ["Zamke", `
        <ul><li><b>Granica.</b> Bacanje ima onoliko ishoda koliko je elemenata stiglo, <b>zajedno</b> sa trenutnim. Šta se desi kad fali jedan, vidi se u sceni <a href="#zamka">Zamka</a>.</li>
        <li><b>Redosled nije slučajan.</b> Element A može da bude samo na mestu 0, jer novi seda tačno na mesto izbačenog. Ko od uzorka uzme „prvih pet“, ne dobija pošten uzorak od pet. Ili izmešaj, ili odmah traži pet.</li>
        <li><b>Tok kraći od k.</b> Petlja se ne izvrši nijednom i vraća se manje od k elemenata.</li>
        <li><b>${code("Vec::with_capacity(k)")} na početku.</b> Deluje korisno, ali k dolazi spolja. Za ogromno k program padne i na toku od tri elementa.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme O(n)</b>, po jedno bacanje i najviše jedna zamena za svaki element. <b>Memorija O(k)</b>, bez obzira na n.</p>
        <p>Brojač ${code("seen")} je ${code("u64")}. I da stiže milijarda elemenata u sekundi, prelio bi se tek posle skoro 600 godina.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("by_ref().take(k)")} uzme prvih k, a tok ostane naš, pa petlja nastavlja od sledećeg. Bez ${code("by_ref")} bi ${concept("take", "take")} progutao ceo tok.</li>
        <li>${code("fuse()")} je tu zbog kratkog toka. ${code("take")} tada stigne do kraja, a petlja zatim još jednom pita za sledeći. Iterator ne mora da ponovi ${code("None")}: prijem poruka, na primer, može kasnije opet da vrati element. ${code("fuse")} pamti da je kraj već viđen.</li>
        <li>Izbačeni se oslobađa pri samoj dodeli ${code("kept[…] = x")}. ${code("T")} zato ne mora da bude ni ${code("Copy")} ni ${code("Clone")}.</li></ul>`],
    ],
    frames({ items, k, seed }) {
      const n = items.length, r = splitMix(seed), kept = [], f = [];
      let calls = 0, hit = false, miss = false, young = false, hits = 0;
      const snap = (o) => f.push({ kept: [...kept], calls, ...o });
      snap({ i: 0, hl: ["let mut stream = stream.fuse();"], say: `Mesta u rezervoaru: ${k}. Više od toga nikad neće biti u memoriji. Dužina toka se ne zna.` });
      kept.push(...first(n, k));
      snap({ i: Math.min(n, k), hl: ["let mut kept: Vec<T> = stream.by_ref().take(k).collect();"], say: `${n < k ? `Broj pristiglih je samo ${n}, i svi ulaze.` : `${Lead(k, "ulazi", "ulaze")} redom: ${list(kept.map((e) => items[e]))}. Tu nema biranja, pa ni bacanja.`}` });
      for (let i = k + 1; i <= n; i++) {
        const j = r.below(i), x = i - 1, name = tok(items[x]);
        calls++;
        if (j < k) {
          const old = kept[j], gone = tok(items[old]);
          if (!hit) snap({ i, j, danger: j, hl: ["let j = below(seen, &mut next);"], say: `Stiže ${name}, ${i}. po redu. Kuglica pada na jedno od polja 0–${i - 1}, a samo ${k === 1 ? "prvo vodi" : lead(k, "vodi", "vode")} u rezervoar: šansa ${code(`${k}/${i}`)}. Palo je na <b>${j}</b>, i to je mesto na kom stoji ${gone}.` });
          kept[j] = x;
          hits++;
          const again = old >= k;
          snap({ i, j, fresh: x, out: old, slot: j, hl: ["kept[j as usize] = x;"], say: !hit
            ? `${name} seda na mesto ${j}, a ${gone} ispada zauvek. Jedno bacanje je odlučilo oboje. Svakom starom je pretila ista šansa, ${code(`1/${i}`)}.`
            : `${name}: palo je ${j}, pa ulazi umesto ${gone}. ${again && !young ? `I ${gone} je stigao kasnije i već bio ušao. <b>Ni ulazak nije trajan</b>, i novi plaćaju isto kao stari.` : `Šansa za ulazak je bila ${code(`${k}/${i}`)}.`}` });
          if (again) young = true;
          hit = true;
        } else {
          snap({ i, j, hl: ["let j = below(seen, &mut next);"], say: miss
            ? `${name}: među poljima 0–${i - 1} palo je ${j}, promašaj. ${i === n ? "Rezervoar ostaje kakav je bio." : `Sledeći će birati među ${i + 1}, a povoljnih je i dalje ${k}.`}`
            : `${name} je ${i}. po redu, i palo je <b>${j}</b>. Mesto ${j} u rezervoaru ne postoji, pa se ${name} odbacuje i više ga nećemo videti.` });
          miss = true;
        }
      }
      snap({ i: n, done: true, answer: answerText(kept, items), hl: ["for x in stream {"], say: n <= k
        ? `Tok je gotov pre prvog bacanja. Uzorak je ceo tok, istim redom: ${list(kept.map((e) => items[e]))}.`
        : `Uzorak je ${list(kept.map((e) => items[e]))}. Bacanja: ${calls}, zamena: ${hits}. ${kept[0] === 0 ? `${tok(items[0])} je preživeo, i može da bude samo na mestu 0: redosled u rezervoaru nije slučajan.` : `Novi seda tačno na mesto izbačenog, pa redosled u rezervoaru nije slučajan.`}` });
      return f;
    },
    draw(f, input) {
      const { items, k } = input, n = items.length, w = step(n) - 6, m = stream(items, 16, (i) => ({ hidden: i >= f.i, state: i >= f.i ? "ghost" : f.done ? (f.kept.includes(i) ? "found" : "dim") : i === f.i - 1 && f.j != null ? "active" : f.kept.includes(i) ? "seen" : "dim" }));
      if (f.j != null) {
        m.push(label("jl", 20, 119, "polja"));
        for (let p = 0; p < f.i; p++) m.push(mark.cell("j" + p, colX(p, n), 100, w, 28, p, { size: 13, state: p === f.j ? (p < k ? "active" : "compare") : p < k ? "seen" : "dim" }));
        m.push(mark.pointer("ball", colMid(f.j, n), 92, "", { down: true, state: f.j < k ? "active" : "compare" }));
        m.push(label("jh", 20, 152, `bačeno ${f.j}: ${f.j < k ? `mesto ${f.j} u rezervoaru` : "nema tog mesta, odbacuje se"}`));
      }
      m.push(...reservoir(f, input, 176));
      m.push(mark.text("cnt", 20, 300, `bačeno brojeva: ${f.calls}`, { cls: "strong", size: 15 }));
      m.push(mark.text("mem", 20, 328, `elemenata u memoriji: ${f.kept.length}`, { cls: "strong", size: 15 }));
      if (f.i > k) m.push(mark.text("ch", 20, 356, `šansa svakog do sada: ${k}/${f.i}`, { cls: "strong", size: 15 }));
      return m;
    },
  };

  // ---------- 3. Algoritam L ----------
  const algL = {
    id: "l", tab: "3. Algoritam L", name: "Algoritam L", file: "algorithm_l", title: "Ne pitaj svakog: jedno bacanje kaže koliko njih preskočiti", height: 400,
    time: "O(n)", space: "O(k)",
    lead: "Na dugom toku Algoritam R skoro uvek dobije „ne“. Ovde se jednim bacanjem odredi koliko će puta zaredom biti „ne“, pa se toliko elemenata preskoči bez ijednog pitanja.",
    pro: "Broj bacanja raste sa logaritmom: O(k(1 + log(n/k))); ako tok ume da preskoči, i vreme je toliko", con: "Koristi logaritme i razlomke, pa je svaka zamena skuplja; kad k nije mnogo manje od n, sporiji je od R",
    article: [
      ["Ideja: zamišljeni ključevi", `
        <p>Umesto da pitamo „da li ovaj ulazi“, zamislimo da svaki element na ulazu dobije slučajan broj iz (0, 1), svoj <b>ključ</b>, i da se čuva k elemenata sa najmanjim ključevima. To je očigledno pošten uzorak: ključevi ne znaju ko je kada stigao, pa je svaki skup od k jednako verovatan.</p>
        <p>Najveći ključ među sačuvanima je prag <code>w</code>. Novi ulazi tačno kad mu je ključ ispod praga, dakle sa šansom <code>w</code>, i izbacuje onog sa najvećim ključem. Prag se time samo spušta, pa su ulasci sve ređi.</p>
        <p>Sada dolazi dobitak: ključevi ne moraju da postoje. Dovoljno je znati prag, a sve ostalo se izračuna. Postupak je objavio Kim-Hung Li 1994. godine.</p>`],
      ["Odakle formula za preskok", `
        <p>Dok se prag ne promeni, svaki sledeći element promašuje sa šansom <code>1 − w</code>, nezavisno od ostalih. Da promaši bar s njih zaredom, šansa je <code>(1 − w)<sup>s</sup></code>. Bacimo jedan broj <code>u</code> iz (0, 1) i uzmemo najveće s za koje je još <code>(1 − w)<sup>s</sup> ≥ u</code>:</p>
        <pre>(1 − w)^s ≥ u
s · ln(1 − w) ≥ ln(u)
s ≤ ln(u) / ln(1 − w)        znak se okrenuo: ln(1 − w) je negativan
preskok = ⌊ ln(u) / ln(1 − w) ⌋</pre>
        <p>Pogodak „s ili više“ se tako dešava baš kad je <code>u ≤ (1 − w)<sup>s</sup></code>, a za broj iz (0, 1) to ima šansu <code>(1 − w)<sup>s</sup></code>. Dakle preskok ima potpuno istu raspodelu kao da se pitao svaki redom. Za w = 0,01 očekuje se 99 preskočenih, jednim bacanjem umesto sto.</p>`],
      ["Kako pada prag", `
        <p>Kad novi uđe, njegov ključ je slučajan broj ispod <code>w</code>. I ostalih k − 1 sačuvanih su slučajni brojevi ispod <code>w</code>, a najveći je upravo otišao. Dakle posle zamene imamo k ravnopravnih slučajnih brojeva iz (0, w), i novi prag je najveći među njima.</p>
        <p>Najveći od k brojeva iz (0, 1) je ispod x samo ako su svi ispod x, što je <code>x<sup>k</sup></code>. Jedno bacanje <code>u</code> zato daje najveći kao <code>u<sup>1/k</sup></code>, a prag se množi njime. To radi ${code("largest_of")}.</p>
        <p>Ostaje koga izbaciti. Onog sa najvećim ključem, ali ključeve nismo čuvali. Ne mora se ni znati: svi rasporedi ključeva po mestima su jednako verovatni, pa je najveći na slučajnom mestu.</p>`],
      ["Veza sa Algoritmom R", `
        <p>R u i-tom koraku prima sa <code>k / i</code>. Ovde je prag u proseku <code>k / (i + 1)</code> posle i elemenata, što je isti broj za sledećeg. Razlika je što je kod R šansa propisana, a ovde prag luta oko nje. Ukupna raspodela uzorka je ista. Ne i sam uzorak: iz istog semena dva algoritma troše brojeve različito, pa izaberu različite elemente.</p>`],
      ["Složenost", `
        <p><b>Bacanja: O(k(1 + log(n/k))).</b> Zamena je u proseku isto koliko i kod R, oko <code>k · ln(n / k)</code>, a svaka traži tri broja: preskok, mesto i prag. Za n = 1.000.000 i k = 10 test je izbrojao u proseku <b>oko 346 bacanja</b>, prema 999.990 kod R.</p>
        <p><b>Vreme.</b> Elementi i dalje moraju da prođu: ako tok ne ume da skoči, svaki se pročita, i ostaje O(n). Ako ume, kao niz u memoriji ili fajl sa zapisima iste dužine, i vreme je O(k(1 + log(n/k))). <b>Memorija O(k).</b></p>`],
      ["Zamke", `
        <ul><li><b>Nula u logaritmu.</b> Generatori obično daju [0, 1), a <code>ln(0)</code> je −∞. Funkcija ${code("unit")} zato daje (0, 1].</li>
        <li><b>${code("ln(1 − w)")} za malo w.</b> Oduzimanje od jedinice pojede cifre: za w ispod 10<sup>−16</sup> ostane tačno 1, logaritam je nula, i deli se nulom. ${code("ln_1p(−w)")} računa isto bez tog gubitka.</li>
        <li><b>k = 0.</b> Prag bi tražio <code>1 / 0</code>. Funkcija se vraća pre toga.</li>
        <li><b>Kratak tok.</b> Kod R prođe sam od sebe, a ovde bi posle nepunog rezervoara ${code("kept[…]")} mogao da gađa mesto koje ne postoji.</li>
        <li><b>Razlomci nisu tačni.</b> Šanse su jednake do na zaokruživanje, oko šesnaeste cifre. Uzorku to ne smeta, ali R nema ni tu ogradu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("stream.nth(skip)")} je mesto gde se dobitak ostvaruje ili gubi. Iterator nad nizom skače odmah. ${code("lines()")} mora da nađe svaki prelom reda, pa preskoči sadržaj, ali ne i čitanje.</li>
        <li>Pretvaranje ${code("f64")} u ${code("usize")} preko ${code("as")} ne puca: prevelika vrednost postane ${code("usize::MAX")}. Ogroman preskok zato prosto stigne do kraja toka.</li>
        <li>${code("let Some(x) = … else")} završava funkciju čim tok stane. Vidi ${concept("let-else", "let else")}.</li></ul>`],
    ],
    frames({ items, k, seed }) {
      const n = items.length, r = splitMix(seed), kept = [], f = [], read = new Set();
      let w = null;
      const snap = (o) => f.push({ kept: [...kept], read: [...read], w, calls: r.calls(), ...o });
      const names = () => list(kept.map((e) => items[e]));
      snap({ hl: ["let mut stream = stream.fuse();"], say: `Isti tok i isti rezervoar. Ovog puta nećemo bacati broj za svaki element, nego samo kad se nešto menja.` });
      kept.push(...first(n, k)); kept.forEach((e) => read.add(e));
      snap({ hl: ["let mut kept: Vec<T> = stream.by_ref().take(k).collect();"], say: n < k ? `Broj pristiglih je samo ${n}, i svi ulaze.` : `${Lead(k, "ulazi", "ulaze")} redom, kao i ranije.` });
      if (n < k) { snap({ done: true, answer: answerText(kept, items), hl: ["if k == 0 || kept.len() < k {"], say: `Tok je kraći od ${k}, pa je uzorak ceo tok. Nijedan broj nije bačen.` }); return f; }
      w = r.unit() ** (1 / k);
      snap({ hl: ["let mut w = largest_of(k, &mut next);"], say: `Zamisli da je svaki dobio slučajan ključ iz (0, 1) i da rezervoar čuva najmanje ključeve, onoliko koliko ima mesta (${k}). Najveći sačuvan je <b>prag</b>, i ovde je ispao ${code(dec(w))}. Novi ulazi samo ako mu je ključ ispod praga, dakle sa šansom ${dec(w)}.` });
      let x = k, rounds = 0;
      for (;;) {
        const u = r.unit(), skip = Math.floor(Math.log(u) / Math.log1p(-w)), to = x + skip, s = Math.min(skip, n - x);
        const formula = `ln(${dec(u)}) / ln(1 − ${dec(w)})`;
        if (to >= n) {
          const left = n - x;
          snap({ from: x - 1, to: n, hl: ["let skip = (unit(&mut next).ln() / (-w).ln_1p()) as usize;", "let Some(x) = stream.nth(skip) else {"], say: `Bačeno je ${code(dec(u))}: ${code(formula)} kaže da preskočimo ${skip > 999 ? "preko 999" : skip}, a ${left ? `ostalo je još samo ${left}` : "tok je već na kraju"}. Niko više ne ulazi.` });
          break;
        }
        snap({ from: x - 1, to, target: to, hl: ["let skip = (unit(&mut next).ln() / (-w).ln_1p()) as usize;"], say: rounds === 0
          ? `Koliko će ih zaredom promašiti? Jedno bacanje, ${code(dec(u))}, daje ${code(formula)}, zaokruženo naniže <b>${skip}</b>. ${skip ? `Toliko ih prolazi nepogledano, i sledeći koji ulazi je ${to + 1}. po redu.` : `Niko se ne preskače: već sledeći, ${to + 1}. po redu, ulazi.`}`
          : `Prag je ${code(dec(w))}, a bačeno je ${code(dec(u))}: preskačemo <b>${skip}</b>. ${skip ? `Algoritam R bi za ${s === 1 ? "njega bacio svoj broj" : `njih bacio ${numbers(s)}`}; ovde je dovoljan ovaj jedan.` : "Nizak prag samo smanjuje šansu, a pogodak odmah je i dalje moguć."}` });
        const slot = r.below(k), old = kept[slot], before = w;
        kept[slot] = to; read.add(to);
        w *= r.unit() ** (1 / k);
        snap({ fresh: to, out: old, slot, before, hl: ["kept[below(k as u64, &mut next) as usize] = x;", "w *= largest_of(k, &mut next);"], say: rounds === 0
          ? `${tok(items[to])} ulazi sigurno, a izbacuje slučajnog: mesto ${slot}, ${tok(items[old])}. Najveći ključ je time otišao, pa prag pada sa ${code(dec(before))} na ${code(dec(w))}, i <b>sledeći preskoci su u proseku duži</b>.`
          : `${tok(items[to])} ulazi na mesto ${slot} umesto ${tok(items[old])}. ${dec(w) === dec(before) ? `Prag je pao sasvim malo, i dalje je oko ${code(dec(w))}.` : `Prag pada na ${code(dec(w))}.`}` });
        x = to + 1; rounds++;
      }
      const calls = r.calls(), skipped = n - read.size;
      snap({ done: true, answer: answerText(kept, items), hl: ["let Some(x) = stream.nth(skip) else {"], say: `Uzorak je ${names()}. ${skipped ? `Ostalo je upitnika: ${skipped}. Za te elemente nijedan broj nije bačen. ` : ""}Bacanja je ukupno ${calls}, a R ih na istom toku ima ${n - k}. ${calls >= n - k ? "Na kratkom toku se preskakanje <b>ne isplati</b>" : "Razlika raste sa dužinom"}: na milion elemenata za k = 10 odnos je oko 346 prema 999.990.` });
      return f;
    },
    draw(f, input) {
      const { items, k } = input, n = items.length, Y = 76, m = stream(items, Y, (i) => ({ hidden: !f.read.includes(i), state: f.done ? (f.kept.includes(i) ? "found" : f.read.includes(i) ? "dim" : "ghost") : i === f.target || i === f.fresh ? "active" : f.from != null && i > f.from && i < f.to ? "compare" : !f.read.includes(i) ? "ghost" : f.kept.includes(i) ? "seen" : "dim" }));
      if (f.from != null) m.push(mark.arc("jump", colMid(f.from, n), Math.min(f.to < n ? colMid(f.to, n) : colX(n, n) + 6, W - 4), Y - 4, { state: "active" }));
      if (f.w != null) {
        m.push(label("wl", 20, 160, "ključ"), mark.cell("w0", X0, 144, AREA, 22, "", { state: "ghost" }), mark.cell("w1", X0, 144, Math.max(3, AREA * f.w), 22, "", { state: f.before ? "active" : "seen" }));
        m.push(mark.text("wt", X0, 188, `prag w = ${dec(f.w)}: ispod njega se ulazi`, { size: 14 }), label("w9", X0 + AREA, 188, "1", { anchor: "end" }));
      }
      m.push(...reservoir(f, input, 212));
      m.push(mark.text("cnt", 20, 332, `bačeno brojeva: ${f.calls}`, { cls: "strong", size: 15 }));
      m.push(mark.text("rd", 20, 360, `pogledanih elemenata: ${f.read.length}`, { cls: "strong", size: 15 }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata u toku",
    layouts: [["malo_k", "k = 10, niz brojeva"], ["desetina", "k = n / 10"], ["pola", "k = n / 2"], ["skup", "k = 10, skup generator"], ["redovi", "k = 10, redovi teksta"]],
    race: [100, 1000, 10000, 100000, 1000000],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms (5 kad krug traje preko 100 ms), <code>cargo run --release</code>. Nanosekunde važe za ovaj računar; bitni su odnosi. Običan generator je SplitMix64. Skup generator je ceo ChaCha20 blok za svaki broj, kao zamena za generator za ključeve. Niz brojeva ume da preskoči odmah, a redovi teksta moraju da se nađu jedan po jedan.",
    verdictTitle: "Izabrano: Algoritam R",
    verdict(bench, num) {
      const N = 1000000, r = (x) => num(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10), ms = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e3 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const row = (key, n = N) => at(bench[key], n), ratio = (key, n = N) => { const b = row(key, n), q = b.algorithm_r / b.algorithm_l; return q >= 1 ? `L brži ${r(q)} puta` : `R brži ${r(1 / q)} puta`; };
      const small = row("malo_k"), cost = row("skup"), lines = row("redovi"), half = row("pola"), gap = Math.abs(1 - lines.algorithm_l / lines.algorithm_r);
      const from = bench.malo_k.find((b) => b.algorithm_l < b.algorithm_r)?.n;
      return `<p>Na milion elemenata:</p>
        <table><thead><tr><th>ulaz</th><th>sačuvaj sve</th><th>Algoritam R</th><th>Algoritam L</th><th>R prema L</th></tr></thead><tbody>
        ${compare.layouts.map(([key, t]) => `<tr><td>${t}</td><td>${ms(row(key).save_all)}</td><td>${ms(row(key).algorithm_r)}</td><td>${ms(row(key).algorithm_l)}</td><td>${ratio(key)}</td></tr>`).join("")}</tbody></table>
        <p>Zadatak traži O(k) memorije, pa „sačuvaj sve“ otpada bez obzira na vreme. Između R i L nema jednog pobednika. Izabran je R jer je za <b>pravi tok</b>, onaj koji mora da se pročita, razlika mala: na redovima teksta ${ms(lines.algorithm_r)} prema ${ms(lines.algorithm_l)}, oko ${r(gap * 100)} %. Zauzvrat ima kraći kod, samo cele brojeve i potpuno jednake šanse, i ne usporava kad je k veliko.</p>
        <ul><li><b>Gde gubi, skup generator:</b> ${ms(cost.algorithm_r)} prema ${ms(cost.algorithm_l)}. R baca milion brojeva, a L nekoliko stotina. Ovde treba uzeti L.</li>
        <li><b>Gde gubi, tok koji ume da skoči:</b> ${ms(small.algorithm_r)} prema ${ms(small.algorithm_l)} za k = 10${from ? `; L je u ovom merenju brži od n = ${num(from)} naviše` : ""}.</li>
        <li><b>Gde dobija, veliko k:</b> za k = n / 2 je ${ms(half.algorithm_r)} prema ${ms(half.algorithm_l)}. Zamena ima mnogo, a L za svaku računa logaritme i stepen.</li>
        <li><b>„Sačuvaj sve“ je na nizu brojeva često najbrže</b> (${ms(row("malo_k", 10000).save_all)} prema ${ms(row("malo_k", 10000).algorithm_r)} za R na 10.000 elemenata), jer se niz prepisuje odjednom i baca se samo k brojeva. Ali tu je dužina bila poznata, pa tok i nije bio tok.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Svako rešenje ima dva troška: da dođe do elementa i da odluči. Prvi plaćaju svi koji čitaju ceo tok. Algoritam L smanjuje samo drugi.</p>
        <ul><li><b>Niz brojeva, k = 10:</b> do elementa se dolazi besplatno, pa se vidi samo odlučivanje. Linija L je skoro ravna, jer deset puta duži tok dodaje tek dvadesetak zamena.</li>
        <li><b>Skup generator:</b> ista slika, još razvučenija.</li>
        <li><b>Redovi teksta:</b> od hiljadu redova naviše sve tri linije su blizu jedna druge. Vreme ode na traženje krajeva redova, a to niko ne može da preskoči. <b>Preskakanje pomaže samo ako tok može da preskoči.</b></li>
        <li><b>Veliko k:</b> zamena je toliko da se skoro ništa ne preskače.</li></ul>`],
      ["Od kog odnosa vredi L", `
        <p>R plaća jedno jeftino bacanje za svaki element, dakle oko <code>n</code>. L plaća oko <code>k · ln(n / k)</code> zamena, a svaka ima dva logaritma i jedan stepen. Odlučuje odnos <code>n / k</code>, a ne samo n. Zato L na istih milion elemenata pobeđuje za k = 10, a gubi za k = 100.000.</p>`],
      ["Šta uzeti", `
        <table><thead><tr><th>situacija</th><th>izbor</th></tr></thead><tbody>
        <tr><td>podaci su već u nizu, ili je broj redova poznat</td><td>izvuci k različitih indeksa, bez rezervoara</td></tr>
        <tr><td>tok koji se čita red po red</td><td>Algoritam R</td></tr>
        <tr><td>skup generator, a k je mnogo manje od n</td><td>Algoritam L</td></tr>
        <tr><td>tok koji ume da skoči, a dužina se ne zna</td><td>Algoritam L</td></tr>
        <tr><td>elementi nemaju istu težinu</td><td>slučajni ključevi i gomila od k (opisano niže)</td></tr></tbody></table>`],
      ["Gde se koristi", `
        <ul><li><b>Uzorak iz dnevnika.</b> Sto nasumičnih zahteva od danas, dok dnevnik još teče. Uzorak je ispravan u svakom trenutku, pa može da se prikaže i pre kraja dana.</li>
        <li><b>Slučajan red iz fajla</b> je slučaj k = 1: i-ti red zamenjuje dosadašnji sa šansom <code>1 / i</code>. Prečica „skoči na slučajan bajt i uzmi sledeći red“ nije poštena: red posle dugačkog reda ima veću šansu, jer se u dugačak lakše upadne.</li>
        <li><b>Procena nad velikim skupom.</b> Medijana ili udeo grešaka se približno izračunaju iz uzorka stalne veličine, bez čuvanja svega.</li>
        <li><b>Pivot iz uzorka.</b> Slučajan izbor protiv loših ulaza koristi i <a href="../quicksort/index.html#tri_dela">Quicksort</a>; tamo je dužina poznata, pa je dovoljan jedan indeks.</li></ul>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema ni generator ni uzorkovanje. Paket <code>rand</code> ima oboje: <code>IteratorRandom::sample(&amp;mut rng, k)</code> za bilo koji iterator i <code>sample_fill</code> za već zauzet niz (u verziji 0.10; ranije su se zvale <code>choose_multiple</code> i <code>choose_multiple_fill</code>). Dokumentacija i za njih kaže da redosled nije ni stalan ni potpuno slučajan, a da za kraći tok vrate manje. Za isečke je preporučen <code>IndexedRandom::sample</code>, koji zna dužinu. <b>Nije mereno ovde.</b></p>
        <p>Generator na ovoj stranici je SplitMix64: brojač koji svaki put poraste za isti neparan broj, pa tri koraka mešanja bitova.</p>
        <pre>state = state.wrapping_add(0x9E37_79B9_7F4A_7C15);
let mut z = state;
z = (z ^ (z &gt;&gt; 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
z = (z ^ (z &gt;&gt; 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
z ^ (z &gt;&gt; 31)</pre>
        <p>Dobar je za uzorke, animacije i testove, a <b>nije za tajne</b>: iz jednog broja se izračuna stanje, pa i svi sledeći.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Slučajan ključ i gomila od k.</b> Svakom elementu daj ključ i čuvaj k najmanjih u ${concept("binaryheap", "gomili")}, kao kod <a href="../../problems/leetcode_0215_kth_largest_element_in_an_array/index.html">k najvećih</a>. To je Algoritam L u kom ključevi zaista postoje. Za jednake šanse radi više posla, ali ume dve stvari koje R i L ne umeju. <b>Težine:</b> za element težine w ključ je <code>u<sup>1/w</sup></code>, i čuva se k najvećih (Efraimidis i Spirakis). <b>Spajanje:</b> uzorci sa više servera se spoje tako što se iz svih zadrži k najboljih ključeva. Dva gola rezervoara ne smeju samo da se pomešaju, jer jedan server možda predstavlja deset puta više redova.</li>
        <li><b>Algoritmi X i Z.</b> Stariji postupci sa preskakanjem (Viter, <i>Vitter</i>). Ideja je ista kao kod L, a računanje preskoka je složenije.</li>
        <li><b>Klizni prozor.</b> Pošten uzorak samo iz poslednjeg sata. Rezervoar to ne ume, jer bi izabrani zastareli, a odbačeni se ne vraćaju.</li>
        <li><b>Percentil iz uzorka.</b> p99 iz malog uzorka zavisi od nekoliko izabranih vrednosti. Sažeci namenjeni percentilima su na stranici <a href="../../data_structures/t_digest/index.html"><b>T-digest</b></a>.</li>
        <li><b>Svaki n-ti red.</b> Jednostavno i ravnomerno raspoređeno, ali nije pošteno za skupove; primer je u <a href="#zadatak">zadatku</a>.</li></ul>`],
    ],
  };

  const inputKey = ({ items, k, seed }) => `${items.join("")}/${k}/${seed}`;
  LC.start({
    title: "Reservoir sampling", group: "Randomized", strict: true,
    summary: "Pošten uzorak od k elemenata iz toka nepoznate dužine: i-ti ulazi sa šansom k/i i izbacuje slučajnog, pa su posle svakog koraka sve šanse jednake. Jedan prolaz, O(k) memorije.",
    input: {
      fields: [{ id: "items", label: "tok", size: 28 }, { id: "k", label: "k", size: 3 }, { id: "seed", label: "seme", size: 6 }],
      presets: [
        { label: "12 elemenata, uzorak od 3", values: { items: "A B C D E F G H I J K L", k: "3", seed: "11" } },
        { label: "Jedan slučajan red iz fajla (k = 1)", values: { items: "r1 r2 r3 r4 r5 r6 r7 r8", k: "1", seed: "4" } },
        { label: "Isti tok, drugo seme", values: { items: "A B C D E F G H I J K L", k: "3", seed: "2" } },
        { label: "Tok kraći od k", values: { items: "A B C", k: "5", seed: "1" } },
        { label: "Tok dugačak tačno k", values: { items: "A B C D", k: "4", seed: "1" } },
        { label: "Samo jedan više od k", values: { items: "A B C D E", k: "4", seed: "3" } },
      ],
      parse({ items, k, seed }) {
        const a = items.split(/[\s,;]+/).filter(Boolean);
        if (a.length < 1 || a.length > 12) throw new Error("Za prikaz treba između 1 i 12 elemenata, razdvojenih razmakom.");
        const long = a.find((s) => [...s].length > 2);
        if (long) throw new Error(`„${long}“ je predugačak: element ima najviše 2 znaka.`);
        if (!/^[1-8]$/.test(k.trim())) throw new Error("k je ceo broj od 1 do 8.");
        if (!/^\d{1,6}$/.test(seed.trim())) throw new Error("Seme je ceo broj od 0 do 999999.");
        return { items: a, k: Number(k), seed: Number(seed) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 12);
        return { items: Array.from({ length: n }, (_, i) => "ABCDEFGHIJKL"[i]), k: 1 + Math.floor(rnd() * 8), seed: Math.floor(rnd() * 1e6) };
      },
      valid(input, ans, scene) {
        checkDistribution();
        const { items, k } = input, n = items.length;
        if (scene.id === "zadatak") return ans === (n <= k ? "1" : `${k}/${n}`) && chances("right", n, k).every((p) => Math.abs(p - Math.min(1, k / n)) < 1e-12);
        if (scene.id === "zamka") { const c = ["right", "half", "short"].flatMap((rule) => { const p = chances(rule, n, k); return [p[0], p[n - 1]]; }); return ans === c.map((p) => dec(p, 4)).join(" "); }
        const rust = FROM_RUST[inputKey(input)];
        return ans === answerText(independent[scene.file](input), items) && (!rust || rust[scene.file] === ans.replaceAll(", ", ""));
      },
    },
    scenes: [task, trap, all, algR, algL],
    compare,
  });
})();
