// T-digest: percentili toka bez čuvanja svih vrednosti, naspram uređenog niza, uzorka i dva histograma. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  const dec = (x, d = 1) => x.toFixed(d).replace(".", ",").replace(/,0+$/, "");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const values = (n) => `${n} ${plural(n, "vrednost", "vrednosti", "vrednosti")}`;

  // ---------- isti račun kao u Rustu ----------
  const P = [500, 950, 990], NAME = { 500: "p50", 950: "p95", 990: "p99" };
  const rankOf = (n, p) => Math.max(1, Math.ceil((n * p) / 1000));
  const sortedOf = (a) => [...a].sort((x, y) => x - y);
  const show = (got) => got.map((g, i) => `${NAME[P[i]]} ${g}`).join(", ");
  const exactOf = (a) => { const s = sortedOf(a); return P.map((p) => s[rankOf(a.length, p) - 1]); };

  const KEEP = 10, M64 = (1n << 64n) - 1n;
  /** Algoritam R sa istim generatorom kao u `sample.rs`, seme 1. Vraća mesto u uzorku za svaku vrednost, ili null. */
  function sampleSlots(a) {
    let seed = 1n;
    const random = () => { seed ^= (seed << 13n) & M64; seed ^= seed >> 7n; seed ^= (seed << 17n) & M64; return seed >> 11n; };
    return a.map((_, i) => { if (i < KEEP) return i; const at = Number(random() % BigInt(i + 1)); return at < KEEP ? at : null; });
  }

  const WIDTH = 50, BINS = 10;
  const flatBin = (v) => Math.min(BINS, Math.floor(v / WIDTH));
  const RATIO = 1.2 / 0.8, STEP = Math.log(RATIO), GROW = Math.ceil(Math.log(10000) / STEP) + 1;
  const growBin = (v) => Math.min(GROW - 1, Math.max(0, Math.ceil(Math.log(v) / STEP)));
  const growPoint = (i) => (RATIO ** i * 2) / (1 + RATIO);
  /** Redni broj korpe u kojoj je traženo mesto. */
  const walk = (counts, rank) => { let seen = 0; return counts.findIndex((c) => (seen += c) >= rank); };

  const DELTA = 20, BATCH = 8;
  const limit = (from) => (Math.sin(Math.min(Math.asin(2 * from - 1) + (2 * Math.PI) / DELTA, Math.PI / 2)) + 1) / 2;
  /** Jedno raspoređivanje: vraća uređeno pre spajanja i grupe posle njega. */
  function arrange(groups, fresh) {
    const all = [...groups.map(([m, w]) => ({ m, w, old: true })), ...fresh.map((v) => ({ m: v, w: 1, old: false }))].sort((a, b) => a.m - b.m);
    const n = all.reduce((s, g) => s + g.w, 0), out = [[all[0].m, all[0].w]];
    let before = 0, most = limit(0) * n;
    for (const { m, w } of all.slice(1)) {
      const open = out.at(-1), together = open[1] + w;
      if (before + together <= most) { open[0] += ((m - open[0]) * w) / together; open[1] = together; continue; }
      before += open[1]; most = limit(before / n) * n; out.push([m, w]);
    }
    return { all, out, n };
  }
  function readDigest(groups, n, min, max, p) {
    const place = rankOf(n, p) - 0.5; let left = [0.5, min], before = 0;
    const between = (a, b) => (b[0] <= a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (place - a[0])) / (b[0] - a[0]));
    for (const [i, [m, w]] of groups.entries()) { const right = [before + w / 2, m]; if (place <= right[0]) return { got: between(left, right), i, single: w === 1 && place === right[0] }; left = right; before += w; }
    return { got: between(left, [n - 0.5, max]), i: groups.length - 1, single: false };
  }

  // ---------- zajednički crtež ----------
  const TOP = Math.log(10000);
  /** Vrednosti kao stubovi; visina je logaritamska, da se vide i 30 i 3000. `order` je spisak rednih brojeva u toku. */
  const bars = (a, order, base, tall, look, total = a.length) => { const w = Math.min(24, (W - 32) / total); return order.map((id, i) => { const h = 8 + (tall * Math.log(a[id])) / TOP; return mark.cell(`v${id}`, 16 + i * w, base - h, w - 3, h, "", { state: look(i, id) }); }); };
  const answers = (got, y, now) => P.map((p, i) => mark.cell(`a${p}`, 16 + i * 246, y, 236, 34, `${NAME[p]}: ${got[i] ?? "?"}`, { size: 15, state: got[i] == null ? "ghost" : i === now ? "found" : "seen" }));
  const head = (f) => [strong("top", 16, 24, f.top), ...(f.right ? [strong("cnt", W - 16, 24, f.right, { anchor: "end" })] : [])];
  const chunks = (n) => Array.from({ length: Math.ceil(n / BATCH) }, (_, i) => Math.min(n, (i + 1) * BATCH));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti promašaj, a na kraju košta mnogo više", height: 330,
    lead: "Stižu vremena odgovora servera, u milisekundama, i ne prestaju. Treba reći koliko čeka običan korisnik, a koliko jedan od dvadeset i jedan od sto najgorih: <b>p50</b>, <b>p95</b> i <b>p99</b>.",
    article: [
      ["Šta se traži", `
        <p>${code("add(vrednost)")} za svako merenje, i ${code("percentile(950)")} kad god neko pita. Deo se zadaje u hiljaditima: 500 je p50, 950 je p95, 999 je p99,9. Percentil je ovde <b>najmanja vrednost od koje bar toliki deo svih nije veći</b>. Od 40 merenja p95 je zato 38. po veličini.</p>
        <p>Memorija ne sme da raste sa brojem merenja, najveća moguća vrednost se ne zna unapred, a delovi sa više servera treba da se spoje u jedan odgovor.</p>`],
      ["Zašto prosek nije dovoljan", `
        <p>Tri spora zahteva od četrdeset podignu prosek, a da nijedan korisnik nije čekao baš toliko. Percentil kaže nešto o ljudima: p95 od 880 ms znači da je svaki dvadeseti čekao toliko ili duže.</p>`],
      ["Zašto to nije lako", `
        <p>Zbir i prosek se računaju iz jednog broja koji se pamti. Percentil zavisi od <b>mesta u uređenom nizu</b>, a mesto se menja sa svakom novom vrednošću, pa i sa onom koja tek treba da stigne. Tačan odgovor za svaki percentil u stalnoj memoriji zato ne postoji. Pitanje je samo gde sme da se pogreši.</p>`],
      ["Ključno zapažanje", `
        <p>U sredini su vrednosti guste: susedi se razlikuju za milisekundu ili dve, pa promašaj od nekoliko mesta niko ne primeti. Na kraju su retke, i isti promašaj promeni odgovor nekoliko puta. Dakle, <b>sredina sme da se sažme grubo, a krajevi ne smeju</b>. Od toga polazi t-digest. Drugi način je da se zada dozvoljena greška u samoj vrednosti, i od toga polaze korpe koje rastu.</p>`],
      ["Zamka u računanju mesta", `
        <p>Mesto se računa u celim brojevima, ${code("(n * 70).div_ceil(1000)")}. Sa razlomcima bi za p7 od 100 merenja bilo 0,07 · 100, a to je u ${code("f64")} malo više od 7, pa bi zaokruživanje naviše dalo osmo mesto umesto sedmog.</p>`],
    ],
    frames(a) {
      const n = a.length, s = sortedOf(a), ids = a.map((_, i) => i), byValue = [...ids].sort((x, y) => a[x] - a[y] || x - y), got = exactOf(a), f = [];
      const near = (p) => { const r = rankOf(n, p) - 1; return [Math.max(0, r - 2), Math.min(n - 1, r + 2)]; };
      const span = (p) => { const [l, h] = near(p); return `od ${s[l]} do ${s[h]}`; };
      const push = (o) => f.push({ order: byValue, look: {}, got: [], ...o });
      push({ order: ids, top: "redom kako stižu", right: `merenja: ${n}`, say: `Stiglo je ${n} merenja. Visina stuba je vreme odgovora, i to na logaritamskoj skali, da bi se na istoj slici videli i najkraće (${s[0]}) i najduže (${s.at(-1)}). Iz ovog redosleda se ne vidi ništa o percentilima.` });
      push({ top: "uređeno po veličini", right: `merenja: ${n}`, say: `Kad se urede, percentil je samo mesto u nizu. Najkraće je levo, a najduže desno.` });
      P.forEach((p, i) => { const r = rankOf(n, p); push({ got: got.slice(0, i + 1), now: i, look: { [r - 1]: "found" }, top: `${NAME[p]}: mesto ${r} od ${n}`, say: `${i === 0 ? "Bar polovina merenja ne sme da bude veća od odgovora" : `Bar ${p / 10} od 100 merenja ne sme da bude veće od odgovora`}, pa je traženo mesto ${r}. Tamo je <b>${got[i]}</b>.` }); });
      const wide = (p, i) => { const [l, h] = near(p), r = rankOf(n, p) - 1; push({ got, now: i, look: Object.fromEntries(Array.from({ length: h - l + 1 }, (_, k) => [l + k, l + k === r ? "found" : "compare"])), top: `${NAME[p]}, uz promašaj od dva mesta`, right: span(p), say: i === 0 ? `Šta ako struktura pogreši za dva mesta? Tačno je ${got[0]}, a oko sredine bi i uz promašaj odgovor bio negde ${span(p)}.` : `Ista greška, dva mesta, a oko p95 je odgovor bilo šta ${span(p)}. ${s[near(p)[1]] - s[near(p)[0]] > s[near(500)[1]] - s[near(500)[0]] ? "Ovde su susedi daleko jedan od drugog, pa svako mesto vredi." : "U ovom unosu su i krajevi gusti, pa razlike nema; kod vremena odgovora je to retko."}` }); };
      wide(500, 0); wide(950, 1);
      push({ got, order: byValue, all: true, top: "sve je u memoriji", right: `sačuvano: ${n}`, answer: show(got), say: `Tačan odgovor je ${show(got)}, ali je za njega sačuvano svako merenje, ukupno ${n}. Sa hiljadu merenja u sekundi to je 86 miliona na dan. Ostali pristupi pamte stalnu količinu, i razlikuju se po tome <b>gde</b> greše.` });
      return f;
    },
    draw: (f, a) => [...head(f), ...bars(a, f.order, 250, 190, (i) => (f.all ? "seen" : f.look[i] ?? "idle")), ...answers(f.got, 276, f.now)],
  };

  // ---------- 1. sve vrednosti ----------
  const exact = {
    id: "sve", tab: "1. Sve vrednosti", name: "Sve vrednosti", file: "sorted", title: "Sačuvaj svako merenje, pa uredi kad neko pita", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "Niz koji raste sa svakim merenjem. Uređuje se tek kad stigne pitanje, i odgovor je uvek tačan.",
    pro: "Tačno za svaki percentil i svaki oblik podataka; dodavanje je samo upis na kraj", con: "Memorija raste bez kraja, a pitanje posle svakog novog merenja ponovo uređuje niz",
    article: [
      ["Ideja", `<p>${code("Vec<f64>")} i oznaka da li je uređen. Dodavanje upiše vrednost na kraj i obori oznaku. Prvo pitanje posle toga uredi niz, a sledeća ga samo čitaju.</p>`],
      ["Koliko košta pitanje", `<p>Ako je niz bio uređen, a stiglo je samo nekoliko novih, ${code("sort_by")} prepozna već uređen početak i ne radi sve iz početka. I tada mora da prođe kroz ceo niz, pa cena raste sa brojem merenja.</p>`],
      ["Kad treba samo jedan percentil", `<p>Za jedno pitanje na kraju posla ne treba ni uređivanje: ${code("select_nth_unstable_by")} postavi traženo mesto u linearnom vremenu. Više o tome je na stranici ${concept("izbor-k-tog-elementa", "Quickselect")}.</p>`],
      ["Spajanje dva servera", `<p>Rezultat je tačan, ali server mora da pošalje svako svoje merenje. Percentil izračunat na serveru nije dovoljan; zašto, pokazuje tab „Dublje“.</p>`],
      ["Kad je baš ovo pravi izbor", `<ul><li>Merenja ima konačno i staju u memoriju: test opterećenja, dnevnik za jedan dan.</li><li>Od broja zavisi novac ili ugovor, pa mora da bude tačan i da se ponovi.</li><li>Traži se percentil samo poslednjih N merenja. Tada memorija ne raste, vidi ${`<a href="../../problems/leetcode_0480_sliding_window_median/index.html">zadatak 480</a>`}.</li></ul>`],
      ["Detalji u Rustu", `<p>${code("f64")} nema ${code("Ord")}, zbog NaN, pa ${code("sort()")} ne može. ${code("f64::total_cmp")} daje potpun redosled, u kome NaN stoji na kraju. Više o tome je na stranici ${page("rust_patterns/total_order", "Total order for floats")}.</p>`],
    ],
    frames(a) {
      const n = a.length, ids = a.map((_, i) => i), byValue = [...ids].sort((x, y) => a[x] - a[y] || x - y), got = exactOf(a), f = [];
      let from = 0;
      for (const to of chunks(n)) { const first = from; f.push({ order: ids.slice(0, to), look: (i) => (i >= first ? "active" : "seen"), got: [], top: `stiglo: ${to} od ${n}`, right: `sačuvano: ${to}`, hl: ["self.values.push(value);"], say: first ? `Još ${values(to - first)} na kraj. Ništa se ne poredi i ništa se ne baca.` : `Prvih ${to}. Svaka vrednost se dopiše na kraj, redom kako stiže, i oznaka <code>ready</code> kaže da niz više nije uređen.` }); from = to; }
      f.push({ order: byValue, look: () => "compare", got: [], top: "pitanje: prvo uređivanje", right: `sačuvano: ${n}`, hl: ["self.values.sort_by(f64::total_cmp);"], say: `Neko pita za percentil. Uređuje se ceo niz (${n}), i to samo jednom: sledeća dva pitanja će zateći uređen niz.` });
      P.forEach((p, i) => { const r = rankOf(n, p) - 1; f.push({ order: byValue, look: (k) => (k === r ? "found" : "idle"), got: got.slice(0, i + 1), now: i, top: `${NAME[p]}: mesto ${r + 1} od ${n}`, right: `sačuvano: ${n}`, hl: ["let rank = (self.values.len() * permille).div_ceil(1000);", "self.values.get(rank.saturating_sub(1)).copied()"], say: `${n} · ${p} / 1000, zaokruženo naviše, je ${r + 1}. Na tom mestu je ${got[i]}.` }); });
      f.push({ order: byValue, look: () => "seen", got, top: "kraj", right: `sačuvano: ${n}`, hl: ["values: Vec<f64>,"], answer: show(got), say: `Odgovor je tačan: ${show(got)}. Sačuvano je sve (${n}), a sledeće merenje opet obara <code>ready</code>, pa novo pitanje ponovo prolazi kroz ceo niz.` });
      return f;
    },
    draw: (f, a) => [...head(f), ...bars(a, f.order, 250, 190, f.look), ...answers(f.got, 276, f.now)],
  };

  // ---------- 2. uzorak ----------
  const sample = {
    id: "uzorak", tab: "2. Uzorak", name: "Slučajan uzorak", file: "sample", title: "Deset slučajnih umesto svih", height: 356,
    time: "O(1)", space: "O(k)",
    lead: "Rezervoar stalne veličine: svako merenje ostaje sa istom šansom, a percentil se čita iz onih koja su ostala. Na slici je mesta deset.",
    pro: "Radi za svaku vrstu podataka i svako pitanje, ne samo za percentile", con: "Na kraju uzorka je nekoliko merenja ili nijedno, pa je p99 stvar sreće",
    article: [
      ["Ideja", `<p>Algoritam R, sa stranice ${page("algorithms/reservoir_sampling", "Reservoir sampling")}: prvih k ulazi, a svako sledeće zameni neko staro sa šansom k / n. Tamo je objašnjeno i zašto su šanse jednake. Percentil uzorka je onda procena percentila toka.</p>`],
      ["Zašto je sredina dobra, a kraj loš", `<p>Od hiljadu vrednosti u uzorku, p50 je negde oko petstotog mesta, i sa obe strane ima ih mnogo. Iznad p99 ih je u proseku samo deset. Da li ih je baš deset, ili šest, ili petnaest, zavisi od bacanja, a svako od njih na kraju vredi mnogo.</p>`],
      ["Koliko greši", `<p>Mesto se promaši u proseku za oko √(q · (1 − q) / k), gde je q traženi deo. Za p99 i k = 1.382 to je 0,27 odsto svih mesta. Izgleda malo, ali je iznad p99 ukupno samo jedan odsto. Izmerene greške su u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Kad je baš ovo dobro", `<p>Kad pitanja nisu poznata unapred. Iz uzorka celih zahteva se naknadno računa i prosek po korisniku, i udeo grešaka, i raspodela po satu. Sažeci sa ostalih scena znaju samo percentile.</p>`],
      ["Spajanje", `<p>Dva uzorka ne smeju prosto da se saberu: server sa milion zahteva i server sa hiljadu imaju isto toliko mesta. Vrednost mora da nosi težinu, ili se bira srazmerno. Zato ${code("Sample")} ovde nema ${code("merge")}.</p>`],
      ["Detalji u Rustu", `<p>${code("percentile")} uređuje <b>kopiju</b>. Kad bi uredio sam uzorak, ovaj algoritam bi i dalje bio ispravan, jer bira mesto slučajno, ali bi čitanje tražilo ${code("&mut self")}.</p>`],
    ],
    frames(a) {
      const slots = sampleSlots(a), n = a.length, kept = [], f = []; let skipped = 0, told = false;
      const push = (o) => f.push({ kept: [...kept], got: [], ...o });
      const first = Math.min(KEEP, n); for (let i = 0; i < first; i++) kept[i] = i;
      push({ done: first, hot: null, top: `stiglo: ${first} od ${n}`, right: `u uzorku: ${first}`, hl: ["self.kept.push(value);"], say: `Prvih ${first} ulazi bez pitanja, jer mesta ima. Gore je ceo tok, a istaknuti su oni koji su trenutno u uzorku.` });
      for (let i = first; i < n; i++) {
        if (slots[i] == null) { skipped++; continue; }
        const out = kept[slots[i]]; kept[slots[i]] = i;
        push({ done: i + 1, hot: slots[i], top: `stiglo: ${i + 1} od ${n}`, right: `odbačeno odmah: ${skipped}`, hl: ["let at = self.random() % self.seen;", "self.kept[at as usize] = value;"], say: told ? `${a[i]} ulazi na mesto ${slots[i]}, a ispada ${a[out]}.` : `${skipped ? `Posle ${skipped} ${plural(skipped, "odbačenog", "odbačena", "odbačenih")}, ` : ""}${a[i]} ulazi na mesto ${slots[i]}, a ${a[out]} ispada zauvek. Šansa je bila ${KEEP} od ${i + 1}, i sa svakim novim je manja.` }); told = true;
      }
      if (f.at(-1).done < n) push({ done: n, hot: null, top: `stiglo: ${n} od ${n}`, right: `odbačeno odmah: ${skipped}`, hl: ["if at < self.size as u64 {"], say: `Do kraja toka niko više nije ušao. Odmah je odbačeno ukupno ${skipped}.` });
      const s = [...kept].sort((x, y) => a[x] - a[y] || x - y), got = P.map((p) => a[s[rankOf(s.length, p) - 1]]), real = exactOf(a);
      push({ done: n, kept: s, sorted: true, hot: null, top: "pitanje: uredi kopiju uzorka", hl: ["let mut values = self.kept.clone();", "values.sort_by(f64::total_cmp);"], say: `Uređuje se samo ${s.length}, a ne ${n}. Percentil je opet mesto u nizu, ali u nizu od ${s.length}.` });
      P.forEach((p, i) => { const r = rankOf(s.length, p) - 1; push({ done: n, kept: s, sorted: true, hot: r, read: true, got: got.slice(0, i + 1), now: i, top: `${NAME[p]}: mesto ${r + 1} od ${s.length}`, hl: ["values.get(rank.saturating_sub(1)).copied()"], say: `Mesto ${r + 1} u uzorku drži ${got[i]}. Tačno je ${real[i]}.${p === 990 && rankOf(s.length, 950) === r + 1 ? " To je isto mesto kao za p95: uzorak ovog obima ih ne razlikuje." : ""}` }); });
      const top = Math.max(...a), has = s.some((i) => a[i] === top);
      push({ done: n, kept: s, sorted: true, hot: null, got, top: "kraj", right: `sačuvano: ${s.length}`, hl: ["kept: Vec<f64>,"], answer: show(got), say: `Uzorak kaže ${show(got)}. Najsporije merenje, ${top}, ${n <= KEEP ? "jeste u uzorku, jer je ovde uzorak ceo tok" : has ? "ovog puta jeste ostalo u uzorku, ali to je bila sreća" : "nije u uzorku, i nema traga da je postojalo"}. Šansa da baš ono ostane bila je ${s.length} od ${n}.` });
      return f;
    },
    draw: (f, a) => [...head(f), ...bars(a, a.map((_, i) => i).slice(0, f.done), 170, 110, (i, id) => (f.kept.includes(id) ? "active" : "dim"), a.length), label("kl", 16, 206, f.sorted ? "kopija uzorka, uređena" : "uzorak: deset mesta"), ...f.kept.map((id, i) => mark.cell(`k${i}`, 16 + i * 73, 218, 68, 36, String(a[id]), { size: 15, state: i === f.hot ? (f.read ? "found" : "active") : "idle" })), ...answers(f.got, 300, f.now)],
  };

  // ---------- 3. i 4. histogrami ----------
  function histogramFrames(a, o) {
    const n = a.length, counts = Array(o.bins).fill(0), f = [], real = exactOf(a); let from = 0;
    for (const to of chunks(n)) {
      const now = a.slice(from, to), hot = new Set(now.map(o.bin)); now.forEach((v) => counts[o.bin(v)]++);
      const most = Math.max(...now);
      f.push({ counts: [...counts], look: (i) => (hot.has(i) ? "active" : "idle"), got: [], top: `stiglo: ${to} od ${n}`, right: `brojača: ${o.bins}`, hl: o.addHl, say: from ? `Još ${values(now.length)}: ${now.join(", ")}. ${o.next(most)}` : o.first(now) }); from = to;
    }
    const got = [];
    P.forEach((p, i) => { const r = rankOf(n, p), b = walk(counts, r), sum = counts.slice(0, b + 1).reduce((x, y) => x + y, 0); got.push(o.point(b)); f.push({ counts: [...counts], look: (k) => (k === b ? "found" : k < b ? "seen" : "idle"), got: [...got], now: i, top: `${NAME[p]}: mesto ${r} od ${n}`, right: `nabrojano: ${sum}`, hl: o.readHl(b), say: o.read(b, r, sum, got[i], real[i], i) }); });
    f.push({ counts: [...counts], look: () => "seen", got: [...got], top: "kraj", right: `brojača: ${o.bins}`, hl: ["counts: Vec<u64>,"], answer: show(got), say: o.end(got, real, counts) });
    return f;
  }
  const columns = (f, w, base, tag) => { const most = Math.max(...f.counts, 1); return f.counts.flatMap((c, i) => { const h = c ? 10 + (130 * c) / most : 3; return [mark.cell(`c${i}`, 16 + i * w, base - h, w - 4, h, "", { state: c ? f.look(i) : f.look(i) === "found" ? "found" : "dim" }), ...(c ? [mark.text(`n${i}`, 16 + i * w + (w - 4) / 2, base - h - 6, String(c), { anchor: "middle", size: 13 })] : []), ...(tag(i) ? [label(`g${i}`, 16 + i * w + (w - 4) / 2, base + 18, tag(i), { anchor: "middle", size: 12 })] : [])]; }); };

  const flat = {
    id: "korpe", tab: "3. Iste korpe", name: "Korpe iste širine", file: "histogram", title: "Deset korpi po 50 ms, i jedna za sve ostalo", height: 330,
    time: "O(1)", space: "O(k)",
    lead: "Opseg se podeli na korpe iste širine, i pamti se samo koliko je merenja palo u koju. Same vrednosti se bacaju.",
    pro: "Najbrže dodavanje i čitanje od približnih; spajanje je sabiranje brojača", con: "Opseg i širina moraju da se pogode unapred; sve preko opsega je jedna korpa",
    article: [
      ["Ideja", `<p>Korpa je celobrojni deo od ${code("vrednost / širina")}. Dodavanje je jedno deljenje i jedno uvećanje brojača. Percentil se čita prolazom kroz korpe: sabiraj dok zbir ne stigne do traženog mesta, i odgovor je sredina te korpe.</p>`],
      ["Koliko greši", `<p>Dok je vrednost u opsegu, najviše pola širine korpe, i to se zna unapred. Test ${code("histogram_error_is_half_a_bin")} to proverava. Preko opsega nema nikakve granice: zna se samo „bar 500“.</p>`],
      ["Širina i opseg se svađaju", `<p>Broj korpi je opseg podeljen širinom. Ako je korpa od jedne milisekunde, a najduži zahtev može da traje minut, to je 60.000 brojača. Ako ih je hiljadu, ili je korpa od 60 ms, pa su svi brzi zahtevi u prvoj, ili se vrh odseče.</p>`],
      ["Tiha greška", `<p>Kad je odgovor u poslednjoj korpi, to mora da se vidi. Prikaz koji bi uvek ispisao 500 pokazao bi mirnu, ravnu liniju baš dok se servis guši. Ovde ${code("percentile")} vraća donju granicu, a ko crta grafikon treba da zna da je to „bar toliko“.</p>`],
      ["Kad je baš ovo pravi izbor", `<p>Kad se opseg <b>zna</b>: procenti od 0 do 100, ocene, starost, broj pokušaja. Tada nema šta da se odseče, i ništa nije brže. Za cele brojeve iz malog opsega, sa po jednom korpom za svaki, odgovor je i tačan.</p>`],
      ["Detalji u Rustu", `<p>${code("as usize")} negativan broj i NaN pretvori u 0, a prevelik u najveći ${code("usize")}, bez pada. Zato ${code("add")} nikad ne upiše van niza, ali negativna vrednost tiho završi u prvoj korpi.</p>`],
    ],
    frames: (a) => histogramFrames(a, {
      bins: BINS + 1, bin: flatBin, addHl: ["let bin = (value / self.width) as usize;", "self.counts[bin.min(last)] += 1;"],
      point: (b) => (b === BINS ? `bar ${BINS * WIDTH}` : `oko ${b * WIDTH + WIDTH / 2}`),
      readHl: (b) => (b === BINS ? ["return Some(bin as f64 * self.width);"] : ["Some((bin as f64 + 0.5) * self.width)"]),
      first: (now) => `Prvih ${now.length}: ${now.join(", ")}. Na primer, ${now[0]} / ${WIDTH} je ${dec(now[0] / WIDTH)}, pa ide u korpu ${flatBin(now[0])}. Vrednost se zatim baca, ostaje samo brojač.`,
      next: (most) => (most >= BINS * WIDTH ? `Vrednost ${most} je preko opsega, i pada u poslednju korpu, kao i svaka druga preko ${BINS * WIDTH}.` : "Isto deljenje, i uvećavaju se brojači."),
      read: (b, r, sum, got, real, i) => `Sabiraju se brojači sleva, i zbir ${sum} prvi put stiže do mesta ${r}. ${b === BINS ? `To je korpa bez gornje granice, pa se može reći samo <b>${got}</b>. Tačno je ${real}.` : `Korpa je od ${b * WIDTH} do ${(b + 1) * WIDTH}, i odgovor je njena sredina, ${got.slice(4)}. Tačno je ${real}.${i ? "" : " Greška je najviše pola širine."}`}`,
      end: (got, real, counts) => `Histogram kaže: ${show(got)}. ${counts[BINS] ? `Merenja preko opsega: ${counts[BINS]}. Za njih se ne zna da li su trajala ${BINS * WIDTH} ms ili ceo minut.` : got.every((g, i) => Math.abs(Number(g.slice(4)) - real[i]) <= 0.2 * real[i]) ? "Ovog puta je sve stalo u opseg, i tada je ovo najprostiji dobar odgovor." : "Sve je stalo u opseg, ali su male vrednosti u jednoj korpi, pa se za njih ne vidi ništa sitnije od 50."} Veći opseg uz isti broj korpi bi značio šire korpe, i lošiji p50.`,
    }),
    draw: (f) => [...head(f), ...columns(f, 66, 226, (i) => (i === BINS ? "500 i više" : `${i * WIDTH}`)), ...answers(f.got, 276, f.now)],
  };

  const edge = (i) => { const x = RATIO ** i; return x < 10 ? dec(x) : String(Math.round(x)); };
  const growing = {
    id: "rastuce", tab: "4. Korpe koje rastu", name: "Korpe koje rastu", file: "growing", title: "Svaka korpa je za isti procenat šira od prethodne", height: 330, best: true,
    time: "O(1)", space: "O(k)",
    lead: "Opet samo brojači, ali korpe nisu iste: svaka sledeća je pomnožena istim brojem. Na slici je dozvoljena greška <b>20 %</b>, da bi korpe mogle da se nacrtaju; u merenju je 1 %.",
    pro: "Greška je zadat procenat vrednosti, isti za p50 i p99,9, i to je dokazano; spajanje je sabiranje", con: "Samo za pozitivne vrednosti, i to one kod kojih je greška u procentima dovoljno dobra",
    article: [
      ["Ideja", `<p>Nikog ne zanima da li je zahtev trajao 2.100 ili 2.103 ms, a razlika između 1 i 4 ms je velika. Dozvoljena greška treba da bude <b>procenat</b>, a ne broj milisekundi. Zato se ivice korpi ne sabiraju, nego množe: 1, 1,5, 2,25, 3,4 i tako dalje.</p>`],
      ["Zašto je greška stalna", `<p>Neka je odnos susednih ivica ${code("ratio = (1 + e) / (1 − e)")}. U korpi od <i>x</i> do <i>x · ratio</i> postoji tačka od koje su obe ivice udaljene za tačno <i>e</i> svoje vrednosti: ${code("2 · x · ratio / (1 + ratio)")}. Ma gde da je prava vrednost u korpi, odgovor je promaši najviše za <i>e</i>. To važi za svaki percentil i svaki oblik podataka, dok su vrednosti u opsegu. Test ${code("growing_error_is_relative")} proverava baš to.</p>`],
      ["Zašto je korpi malo", `<p>Množenjem se brzo stiže daleko. Za grešku od 1 % i raspon od hiljaditog dela milisekunde do milijardu milisekundi, što je preko 11 dana, treba 1.383 korpi, oko 11 KB. Sa toliko korpi iste širine od 1 ms opseg bi se završio posle 1,4 sekunde.</p>`],
      ["Kako se nađe korpa", `<p>Logaritam pretvara množenje u sabiranje: broj korpe je ${code("ln(vrednost) / ln(ratio)")}, zaokružen naviše. To je skuplje od deljenja kod korpi iste širine. Postoje izvedbe koje umesto logaritma čitaju eksponent i gornje bitove samog zapisa broja; ovde nisu merene.</p>`],
      ["Gde ne vredi", `<ul><li><b>Vrednosti daleko od nule, a blizu jedna drugoj.</b> Stanje brojila oko milion: 1 % od milion je deset hiljada, a sva merenja se razlikuju za sto. Sve padne u jednu korpu.</li><li><b>Negativne vrednosti.</b> Logaritam ih nema. Može drugi niz korpi za njih, ali oko nule i dalje treba reći šta je dovoljno malo.</li></ul><p>U oba slučaja je t-digest bolji, i zato je i on na ovoj stranici.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("value.max(self.low)")} pokriva i nulu, i negativne, i NaN: ${code("f64::max")} vraća onaj argument koji nije NaN.</li><li>${code("step")} se računa jednom, u ${code("new")}. Logaritam po dodavanju je zato jedan, a ne dva.</li><li>${code("merge")} odbija histogram sa drugačijim korpama. Sabiranje brojača koji ne znače isto prošlo bi bez ikakvog znaka.</li></ul>`],
    ],
    frames: (a) => histogramFrames(a, {
      bins: GROW, bin: growBin, addHl: ["let steps = value.max(self.low).ln() / self.step;", "self.counts[(bin.max(0) as usize).min(last)] += 1;"],
      point: (b) => `oko ${Math.round(growPoint(b))}`,
      readHl: () => ["let high = self.ratio.powi(bin as i32 + self.first);", "Some(high * 2.0 / (1.0 + self.ratio))"],
      first: (now) => `Prvih ${now.length}: ${now.join(", ")}. Ispod korpi piše njihova gornja ivica, i svaka je 1,5 puta veća od prethodne. ${now[0]} je posle ${dec(Math.log(now[0]) / STEP)} takvih množenja, pa ide u korpu ${growBin(now[0])}.`,
      next: (most) => `Najveća, ${most}, ide u korpu do ${edge(growBin(most))}. ${most >= 500 ? "I za nju postoji prava korpa, a ne samo „ostalo“." : "Logaritam kaže koja je."}`,
      read: (b, r, sum, got, real, i) => `Zbir sleva stiže do mesta ${r} u korpi ${b ? `od ${edge(b - 1)} do ${edge(b)}` : `do ${edge(b)}`}. Odgovor je <b>${got}</b>, a tačno je ${real}. ${i ? `Promašaj je ${dec(Math.abs(Math.round(growPoint(b)) / real - 1) * 100, 0)} %.` : "Ma koja vrednost iz korpe bila prava, promašaj je najviše 20 % (i zaokruživanje na ceo broj)."}`,
      end: (got) => `Ovaj histogram kaže: ${show(got)}. Nijedan odgovor nije dalje od 20 %, i to se znalo pre prvog merenja. Sa 1 % umesto 20 % korpi bi za isti opseg bilo dvadesetak puta više, i dalje nezavisno od broja merenja.`,
    }),
    draw: (f) => [...head(f), ...columns(f, 30, 226, (i) => (i % 3 === 0 ? edge(i) : "")), label("ax", 16, 266, "gornja ivica korpe (piše uz svaku treću)", { size: 12 }), ...answers(f.got, 284, f.now)],
  };

  // ---------- 5. t-digest ----------
  const digest = {
    id: "t-digest", tab: "5. T-digest", name: "T-digest", file: "t_digest", title: "Sitne grupe na krajevima, krupne u sredini", height: 372,
    time: "O(log δ)", space: "O(δ)",
    lead: "Susedne vrednosti se spajaju u grupe, a od grupe ostaju samo prosek i broj. Koliko grupa sme da naraste, zavisi od toga <b>gde stoji</b>: na krajevima sme najmanje.",
    pro: "Ne treba znati ni opseg ni jedinicu; radi i za negativne i za vrednosti daleko od nule; spaja se", con: "Greška nije dokazano ograničena, na dugom repu je veća, a kod je najduži",
    article: [
      ["Ideja", `<p>Histogram unapred određuje <b>vrednosti</b> na kojima se seče. T-digest određuje <b>mesta</b>, dakle koliki deo svih merenja sme da stane u jednu grupu, a granice u vrednostima ispadnu same iz podataka. Zato ne mora da zna ni opseg ni jedinicu.</p>`],
      ["Kolika sme da bude grupa", `<p>Zamisli prečnik polukruga dužine 1: levi kraj je najmanje merenje, desni najveće. Luk se podeli na jednake delove i spusti na prečnik. Delovi uz krajeve pokriju mnogo manje od onih u sredini. Grupa sme da pokrije onoliko koliko i jedan deo luka koji počinje na njenom početku. Slika je u tabu „Dublje“, a u kodu je to ${code("limit")}: ${code("asin")} sa mesta na luk, korak, pa ${code("sin")} nazad.</p>`],
      ["Zašto grupa nikad nije mnogo", `<p>Ceo luk ima δ/2 koraka. Dve susedne grupe zajedno uvek pokriju više od jednog koraka, inače bi prva primila i ono što je u drugoj. Zato grupa nema više od δ + 1, ma koliko merenja stiglo. Test ${code("groups_stay_few")} to proverava posle svakog dodavanja.</p>`],
      ["Zašto se nove čuvaju sa strane", `<p>Raspoređivanje jedne vrednosti bi tražilo prolaz kroz sve grupe. Zato se čeka da ih se skupi ${code("batch")}, pa se sve uredi i spoji odjednom. Po vrednosti ostaje uređivanje male gomile, a zaliha je deo memorije koji se lako zaboravi u računu. Pitanje prvo rasporedi i ono što je u zalihi, i zato ${code("percentile")} traži ${code("&mut self")}.</p>`],
      ["Kako se čita", `<p>Prosek grupe se smatra vrednošću na <b>sredini</b> njenih mesta. Traženo mesto je obično između dve takve tačke, i odgovor se uzima sa prave linije između njih. Kad je grupa od jedne vrednosti, tačka je sama ta vrednost, pa je odgovor tačan. Zato su krajevi dobri: najmanja i najveća se uz to pamte posebno.</p>`],
      ["Gde greši", `<p>Prava linija između dva proseka je dobra dok se vrednosti menjaju ravnomerno. Na dugom repu jedna grupa pokrije i 1.200 i 9.000 ms, a prosek joj vuče najveća. Greška u <b>mestima</b> je i tada mala, ali je greška u <b>vrednosti</b> velika. Brojke su u <a href="#poredjenje">poređenju</a>, red p99,9.</p>`],
      ["Detalji u Rustu", `<ul><li>Broj u grupi je ${code("f64")}, jer se stalno množi i deli; celi brojevi su u njemu tačni do 2<sup>53</sup>.</li><li>Spajanje piše preko istog niza iz kog čita: ${code("at")} nikad ne pretekne ${code("i")}, pa novi niz ne treba.</li><li>${code("assert!(value.is_finite())")}: jedan NaN bi pokvario prosek grupe, a onda i svake sa kojom se ona spoji.</li></ul>`],
    ],
    frames(a) {
      const n = a.length, f = [], real = exactOf(a); let groups = [], from = 0, turn = 0;
      const push = (o) => f.push({ groups, fresh: [], row: groups.map(([, w]) => ({ w, s: "seen" })), rowName: "grupe, u pravoj širini", got: [], look: () => "idle", ...o });
      for (const to of chunks(n)) {
        const fresh = a.slice(from, to), full = fresh.length === BATCH, top = `stiglo: ${to} od ${n}`;
        push({ fresh, top, right: `grupa: ${groups.length}`, hl: ["self.fresh.push(value);"], say: turn ? `Sledećih ${fresh.length} čeka u zalihi. Grupe se za to vreme ne diraju.` : `Prvih ${fresh.length} ide u zalihu. Ništa se još ne uređuje, samo se pamte najmanja i najveća.` });
        const { all, out } = arrange(groups, fresh);
        push({ fresh, taken: true, row: all.map((g) => ({ w: g.w, s: g.old ? "seen" : "active" })), rowName: "sve uređeno: stare grupe i nove vrednosti", top, right: full ? "zaliha je puna" : "neko pita", hl: full ? ["if self.fresh.len() == self.batch {", "self.groups.sort_by(|a, b| a.0.total_cmp(&b.0));"] : ["if !self.fresh.is_empty() {", "self.groups.sort_by(|a, b| a.0.total_cmp(&b.0));"], say: turn > 1 && full ? `Zaliha je opet puna: ${fresh.length} novih se umeće među ${groups.length} grupa.` : turn ? `${full ? "Zaliha je puna" : "Tok je stao, a stiže pitanje, pa se rasporedi i nepuna zaliha"}. Nove su se umetnule među stare grupe, po veličini. Širina polja je broj vrednosti u njemu.` : "Zaliha je puna, pa se uredi po veličini. Širina polja je broj vrednosti u njemu, za sada svuda jedna." });
        const was = groups.length; groups = out.map((g) => [...g]);
        const big = Math.max(...out.map((g) => g[1])), firstMost = limit(0) * to, mid = limit(0.5) - 0.5;
        push({ row: out.map(([, w]) => ({ w, s: w === 1 ? "found" : "idle" })), top, right: `grupa: ${out.length}`, look: (i) => (out[i][1] === 1 ? "found" : "idle"), hl: ["if before + together <= most {", "open.0 += (mean - open.0) * size / together;"], say: turn === 0 ? `Sada se ide sleva i spaja dok granica dozvoljava. Prva grupa sme da pokrije ${dec(limit(0) * 100)} % od ${to}, dakle ${dec(firstMost, 2)} vrednosti, pa ostaje sama. Na sredini sme ${dec(mid * 100, 0)} %, a to je ovde ${dec(mid * to, 2)}. ${big === 1 ? "Ni tu ne staju dve, pa se još ništa nije spojilo." : `Najveća grupa sada ima ${big}.`}` : turn === 1 ? `Od ${was + fresh.length} polja ostalo je ${out.length} grupa. Najveća ima ${big}. Zeleno je ono što je ostalo samo: takva grupa pamti <b>tačnu</b> vrednost.` : `Grupa je ${out.length}, a najveća ima ${big}. Merenja je sve više, a grupa ne: rastu one u sredini.` });
        from = to; turn++;
      }
      const s = sortedOf(a), got = [];
      P.forEach((p, i) => { const r = readDigest(groups, n, s[0], s.at(-1), p), v = Math.round(r.got); got.push(`oko ${v}`); push({ row: groups.map(([, w], k) => ({ w, s: k === r.i ? "found" : "seen" })), look: (k) => (k === r.i ? "found" : "idle"), got: [...got], now: i, top: `${NAME[p]}: mesto ${rankOf(n, p)} od ${n}`, right: `grupa: ${groups.length}`, hl: r.single ? ["let right = (before + size / 2.0, mean);", "if place <= right.0 {"] : ["let part = (place - left.0) / (right.0 - left.0);", "left.1 + (right.1 - left.1) * part"], say: r.single ? `Mesto ${rankOf(n, p)} pripada grupi sa samo jednom vrednošću, pa je odgovor tačan: ${v}.` : `Mesto ${rankOf(n, p)} je ${i ? "opet " : ""}između dve poznate tačke, i odgovor se uzima sa prave linije između njih: <b>${v}</b>. Tačno je ${real[i]}.` }); });
      const alone = groups.filter((g) => g[1] === 1).length;
      push({ got, row: groups.map(([, w]) => ({ w, s: w === 1 ? "found" : "seen" })), look: (i) => (groups[i][1] === 1 ? "found" : "seen"), top: "kraj", right: `grupa: ${groups.length}`, hl: ["groups: Vec<(f64, f64)>,"], answer: show(got), say: `T-digest kaže: ${show(got)}. Od ${n} merenja ostalo je ${groups.length} grupa, a onih sa jednom vrednošću je ${alone}. I posle milijardu merenja bi ih ovde bilo najviše ${DELTA + 1}.` });
      return f;
    },
    draw(f) {
      const out = [...head(f), label("fl", 16, 58, `zaliha, ${BATCH} mesta`), ...Array.from({ length: BATCH }, (_, i) => mark.cell(`f${i}`, 16 + i * 62, 68, 58, 32, f.fresh[i] == null ? "" : String(f.fresh[i]), { size: 14, state: f.fresh[i] == null ? "ghost" : f.taken ? "seen" : "active" })), label("rl", 16, 132, f.rowName)];
      const total = f.row.reduce((s, r) => s + r.w, 0), unit = (W - 32) / Math.max(1, total); let x = 16;
      f.row.forEach((r, i) => { out.push(mark.cell(`r${i}`, x, 142, r.w * unit - 2, 28, "", { state: r.s })); x += r.w * unit; });
      if (!f.row.length) out.push(label("rn", 16, 162, "još nema nijedne"));
      const w = Math.min(60, (W - 32) / Math.max(1, f.groups.length));
      out.push(label("gl", 16, 204, "iste grupe: prosek, a ispod broj vrednosti"), ...f.groups.map(([m, c], i) => mark.cell(`g${i}`, 16 + i * w, 214, w - 3, 34, String(Math.round(m)), { size: w < 45 ? 12 : 14, sub: `×${c}`, state: f.look(i) })));
      return [...out, ...answers(f.got, 316, f.now)];
    },
  };

  // ---------- poređenje ----------
  const FILES = [["sorted", "sve"], ["sample", "uzorak"], ["histogram", "iste korpe"], ["growing", "korpe koje rastu"], ["t_digest", "t-digest"]];
  const compare = {
    nLabel: "merenja u toku",
    layouts: [["dodavanje", "dodavanje, po merenju"], ["citanje", "novo merenje, pa p50, p95 i p99"]],
    benchNote: "Nanosekunde. Vrednosti su vremena odgovora: 97 % oko 30 ms, a 3 % preko 200 ms, sa dugim repom. Uzorak ima 1.382 mesta, korpe iste širine su 1.382 po 1 ms, korpe koje rastu imaju grešku 1 % od 0,001 do milijardu, a t-digest δ = 200 i zalihu od 400: svi su između 11 i 13 KB. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano za vremena odgovora: korpe koje rastu",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (x) => (x < 1e3 ? `${r(x)} ns` : x < 1e6 ? `${r(x / 1e3)} µs` : `${r(x / 1e6)} ms`), mem = (b) => (b >= 1e6 ? `${r(b / 1e6)} MB` : `${r(b / 1e3)} KB`), pct = (x) => `${num(Math.round(x * 100) / 100)} %`;
      const N = 1_000_000, row = (rows) => rows.find((x) => x.n === N), add = row(bench.dodavanje), read = row(bench.citanje), me = row(bench.memorija);
      const err = (rows, shape, p) => rows.find((x) => x.oblik === shape && x.p === p), PS = [500, 950, 990, 999], nameOf = (p) => (p === 999 ? "p99,9" : NAME[p]);
      const line = (name, x, f) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${f(x[k])}</td>`).join("")}</tr>`, headRow = (first) => `<thead><tr><th>${first}</th>${FILES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead>`;
      const times = (a, b) => `${num(Math.round((a / b) * 10) / 10)} puta`, G = (p) => err(bench.greska, "odgovori", p), better = PS.filter((p) => G(p).t_digest < G(p).growing).map(nameOf), worse = PS.filter((p) => G(p).t_digest > G(p).growing).map(nameOf);
      const flatWins = PS.filter((p) => G(p).histogram < G(p).growing).map(nameOf), meter = err(bench.mesta, "brojilo", 950);
      return `<p>Za vremena odgovora najbolja struktura <b>nije ona po kojoj se stranica zove</b>. Korpe koje rastu imaju grešku zadatu unapred, isti procenat na svakom percentilu, a dodavanje im je ${t(add.growing)} prema ${t(add.t_digest)} kod t-digesta. Kod im je i kraći.</p>
        <table>${headRow("milion merenja")}<tbody>${line("dodavanje", add, t)}${line("novo merenje i tri percentila", read, t)}${line("memorija", me, mem)}</tbody></table>
        <p>Koliko se odgovor razlikuje od tačne vrednosti, prosek iz 40 tokova od po 100.000 merenja:</p>
        <table>${headRow("vremena odgovora")}<tbody>${PS.map((p) => line(nameOf(p), G(p), pct)).join("")}</tbody></table>
        <p>Isto, ali za stanja brojila između 1.000.000 i 1.000.100, i mereno <b>mestima</b>: za koliko odsto svih merenja je odgovor daleko od traženog mesta.</p>
        <table>${headRow("stanja brojila")}<tbody>${PS.map((p) => line(nameOf(p), err(bench.mesta, "brojilo", p), pct)).join("")}</tbody></table>
        <ul><li><b>Gde izabrano gubi, vrednosti daleko od nule:</b> na stanjima brojila sve padne u istu ili susednu korpu, pa je p95 promašen za ${pct(meter.growing)} svih mesta. T-digest promaši ${pct(meter.t_digest)}. Ako se jedinica i oblik ne znaju, ili vrednosti mogu da budu negativne, uzmi <b>t-digest</b>.</li>
        <li><b>Gde gubi, tačnost u sredini:</b> ${better.length ? `na vremenima odgovora t-digest greši manje za ${better.join(", ")}` : "ovde t-digest nije bolji ni na jednom percentilu"}${worse.length ? `, a više za ${worse.join(", ")}` : ""}. Na p99,9 mu je greška ${pct(G(999).t_digest)}, jer na kraju dugog repa ista grupa drži vrlo različite vrednosti.</li>
        <li><b>Gde gubi, brzina:</b> korpe iste širine dodaju ${times(add.growing, add.histogram)} brže${flatWins.length ? ` i ovde manje greše (${flatWins.join(", ")})` : ""}. Uslov je da se opseg pogodi: ovde staje do 1.382 ms, i sve preko toga je samo „bar toliko“.</li>
        <li><b>Gde gube svi približni:</b> do oko hiljadu merenja niz svih zauzima isto ili manje memorije, a tačan je. Na milion zauzima ${mem(me.sorted)}, i jedno pitanje posle novog merenja traje ${t(read.sorted)}.</li></ul>`;
    },
    article: [
      ["Kako da izabereš", `
        <table><thead><tr><th>podaci</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>nekoliko hiljada merenja, ili sme da se čeka do kraja posla</td><td>niz svih, i tačan odgovor</td></tr>
        <tr><td>opseg je poznat i uzak (procenti, ocene)</td><td>korpe iste širine</td></tr>
        <tr><td>trajanja, veličine fajlova, iznosi: pozitivno, i greška u procentima je u redu</td><td>korpe koje rastu</td></tr>
        <tr><td>oblik se ne zna, ima negativnih, ili su vrednosti daleko od nule</td><td>t-digest</td></tr>
        <tr><td>pitanja još nisu poznata</td><td>uzorak celih zapisa</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sve</th><th>uzorak</th><th>korpe (obe vrste)</th><th>t-digest</th></tr></thead><tbody>
        <tr><td>p99 preko deset servera</td><td>pošalji sva merenja</td><td>uzorci sa težinama</td><td>saberi brojače</td><td>${code("merge")}</td></tr>
        <tr><td>oduzmi prvi sat</td><td>izbaci ta merenja</td><td>ne može</td><td>oduzmi brojače tog sata</td><td>ne može; čuvaj sažetak po satu, pa spajaj</td></tr>
        <tr><td>koliki deo je brži od 200 ms</td><td>prebroj</td><td>udeo u uzorku</td><td>saberi korpe do 200</td><td>isto čitanje, obrnuto</td></tr>
        <tr><td>dvaput manja greška</td><td>već je nema</td><td>četiri puta veći uzorak</td><td>dvaput više korpi</td><td>veće δ</td></tr>
        <tr><td>garancija u ugovoru</td><td>ima je</td><td>samo verovatnoća</td><td>ima je, u opsegu</td><td>nema je</td></tr></tbody></table>`],
      ["Gde se koristi", `
        <p>Redis ima t-digest kao gotov tip: ${code("TDIGEST.ADD")}, ${code("TDIGEST.QUANTILE")} i ${code("TDIGEST.MERGE")}, uz podrazumevanu finoću 100. Elasticsearch ga podrazumevano koristi za percentile, a nudi i HDR histogram, za koji u dokumentaciji piše da ume da bude brži, uz više memorije, da radi samo sa pozitivnim vrednostima i da drži stalnu grešku u procentima. To je ista podela kao na ovoj stranici.</p>
        <p>Standardna biblioteka Rusta nema nijedno. Paket <code>tdigest</code> ima t-digest; nije meren ovde.</p>`],
      ["Kako čitati merenje", `
        <p>Dodavanje u niz izgleda jeftino jer se najveći deo cene plaća kasnije, pri pitanju. Kod t-digesta je obrnuto: svaka 400. vrednost plati raspoređivanje za sve prethodne, a pitanje posle samo jedne nove opet prolazi kroz sve grupe. Uzorak pri pitanju uređuje kopiju od 1.382 vrednosti, pa mu je čitanje skupo i kad je tok kratak.</p>
        <p>Greška u procentima i greška u mestima nisu isto. Na dugom repu se nekoliko stotih delova odsto mesta pretvori u nekoliko odsto vrednosti, a kod brojila su i vrlo pogrešna mesta skoro iste vrednosti. Koja je važna, zavisi od toga šta se sa brojem radi.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Druge skale za t-digest.</b> Autori opisuju i one koje krajeve drže još sitnijim. One bi popravile p99,9, uz grublju sredinu. Ovde je najprostija, sa polukrugom.</li>
        <li><b>T-digest bez zalihe.</b> Svaka vrednost odmah ide u najbližu grupu, koje su u stablu. Ista ideja, a više koda.</li>
        <li><b>Sažeci sa dokazanom greškom u mestima</b> (Greenwald-Khanna, KLL). Kad garancija mora da važi za mesto, a ne za vrednost, to su pravi kandidati. Nisu mereni ovde.</li>
        <li><b>Medijana dvema gomilama.</b> Tačna je, ali pamti sve, i odgovara na samo jedan percentil. Vidi ${`<a href="../../problems/leetcode_0295_find_median_from_data_stream/index.html">zadatak 295</a>`}.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const CX = 380, R = 230, BASE = 262, STEPS = DELTA / 2, angleAt = (i) => Math.PI - (i * Math.PI) / STEPS;
  const pt = (i) => [CX + R * Math.cos(angleAt(i)), BASE - R * Math.sin(angleAt(i))];
  const circle = {
    label: "δ = 20: polukrug podeljen na deset jednakih delova", height: 330,
    frames: () => [
      { n: 1, say: "Luk je podeljen na deset jednakih delova, jer je δ = 20, a koraka je δ/2. Prečnik ispod njega su sva merenja, od najmanjeg do najvećeg." },
      { n: 2, say: "Svaka tačka se spusti pravo na prečnik. Uz krajeve je luk skoro uspravan, pa ceo korak pređe malo po širini. Na vrhu je skoro vodoravan." },
      { n: 3, say: "Razmaci na prečniku su dozvoljene veličine grupa: prva sme da pokrije 2,4 % svih merenja, a srednje po 15,5 %. Kod δ = 200 prva pokriva samo 0,02 %." },
    ],
    draw(f) {
      const arc = Array.from({ length: STEPS }, (_, i) => { const [a, b] = [pt(i), pt(i + 1)]; return mark.link(`s${i}`, ...a, ...b, { state: f.n === 1 ? "active" : "seen" }); });
      const part = (i) => (Math.cos(angleAt(i + 1)) - Math.cos(angleAt(i))) / 2;
      const out = [...arc, mark.link("base", CX - R, BASE, CX + R, BASE, { state: "idle" }), label("l", 16, 24, "najmanje je levo, najveće desno")];
      if (f.n > 1) for (let i = 1; i < STEPS; i++) { const [x, y] = pt(i); out.push(mark.link(`d${i}`, x, y, x, BASE - 2, { state: f.n === 2 ? "active" : "ghost" })); }
      if (f.n > 2) for (let i = 0; i < STEPS; i++) { const [x] = pt(i), [z] = pt(i + 1); out.push(mark.cell(`g${i}`, x + 1, BASE + 6, z - x - 2, 28, z - x > 34 ? dec(part(i) * 100) : "", { size: 12, state: i === 0 || i === STEPS - 1 ? "found" : "idle" })); }
      if (f.n > 2) out.push(label("u", 380, 318, "odsto svih merenja u jednoj grupi", { anchor: "middle" }));
      return out;
    },
  };
  const averages = {
    label: "server A: 90 zahteva po 10 ms; server B: 10 zahteva po 500 ms", height: 270,
    frames: () => [
      { n: 1, say: "Server A je brz i ima mnogo posla, a server B je spor i ima ga malo. Svaki pošalje samo svoj p90: 10 i 500." },
      { n: 2, say: "Prosek ta dva broja je 255. Nijedan zahtev nije trajao toliko, i ne zna se da je A imao devet puta više zahteva." },
      { n: 3, say: "Od svih 100 zahteva, devedeseti po veličini je i dalje brz: pravi p90 je <b>10</b>. Prosek je pogrešio 25 puta." },
      { n: 4, say: "Za p95 je obrnuto: prosek je opet 255, a pravi odgovor je <b>500</b>. Greška ide i na jednu i na drugu stranu, pa ne pomaže ni popravka nekim stalnim brojem. Spajaju se sažeci, pa se percentil čita na kraju." },
    ],
    draw(f) {
      const p = f.n === 4 ? "p95" : "p90", row = (k, i, name, v, state) => [label(`${k}l`, 16, 64 + i * 50, name), mark.cell(`${k}b`, 250, 44 + i * 50, Math.max(4, v * 0.8), 30, "", { state }), strong(`${k}v`, 262 + Math.max(4, v * 0.8), 64 + i * 50, `${v} ms`)];
      return [strong("t", 16, 24, f.n === 4 ? "p95" : "p90"), ...row("a", 0, `server A, ${p}`, 10, "seen"), ...row("b", 1, `server B, ${p}`, 500, "seen"), ...(f.n > 1 ? row("m", 2, "prosek ta dva", 255, "compare") : []), ...(f.n > 2 ? row("r", 3, "svih 100 zajedno", f.n === 4 ? 500 : 10, "found") : [])];
    },
  };
  const wild = {
    label: "jedna grupa: 1, 10, 100, 1000 i 10000", height: 240,
    frames: () => [
      { n: 1, say: "Pet vrednosti, i svaka je deset puta veća od prethodne. Srednja po redu je 100." },
      { n: 2, say: "Spoje se u jednu grupu. Od nje ostaju broj 5 i prosek 11.111 / 5, dakle 2.222." },
      { n: 3, say: "Pri čitanju se prosek smatra vrednošću na <b>sredini</b> grupe, dakle na trećem mestu. A 2.222 je veće od četiri od pet vrednosti. Odgovor je pomeren za skoro dva mesta, a u grupi od pet hiljada bio bi pomeren za skoro dve hiljade." },
    ],
    draw(f) {
      const V = [1, 10, 100, 1000, 10000];
      return [label("l", 16, 34, "vrednosti po redu"), ...V.map((v, i) => mark.cell(`v${i}`, 190 + i * 108, 14, 100, 36, String(v), { size: 16, sub: `mesto ${i + 1}`, state: f.n === 1 && i === 2 ? "found" : f.n === 3 ? (i < 4 ? "compare" : "idle") : "idle" })),
        ...(f.n > 1 ? [label("g", 16, 122, "grupa"), mark.cell("grp", 190, 100, 532, 36, "prosek 2222, vrednosti: 5", { size: 16, state: "active" })] : []),
        ...(f.n > 2 ? [strong("a", 16, 184, "čitanje: na mestu 3 je 2222"), strong("b", 16, 214, "stvarno: na mestu 3 je 100")] : [])];
    },
  };
  const deep = {
    title: "Percentil koji ne pamti merenja",
    figures: { "Zašto polukrug": circle, "Zašto prosek percentila nije percentil": averages, "Podaci na kojima t-digest greši": wild },
    article: [
      ["Problem", `<p>Percentil je pitanje o redosledu, a redosled se ne može sabrati. Zato ne postoji mala tačna zamena za ceo niz, kao što zbir i broj zamenjuju niz kad se traži prosek. Svaki sažetak nešto baca, i od toga šta baca zavisi gde će pogrešiti.</p>`],
      ["Tri mesta na kojima sme da se pogreši", `<p>Korpe iste širine greše najviše za stalan <b>broj</b> milisekundi. Korpe koje rastu greše najviše za stalan <b>procenat</b> vrednosti. T-digest cilja na <b>mesto</b> u redosledu, i to strože na krajevima. Kad se zna koja od tri greške sme, izbor je gotov.</p>`],
      ["Zašto polukrug", `<p>Treba funkcija koja je strma uz krajeve, a ravna u sredini, i koja se lako računa u oba smera. Krug to ima već gotovo. Veličina grupe na delu q je oko π/δ · 2 · √(q · (1 − q)) svih merenja. Na p99 je to pet puta manje nego na sredini.</p><p>Uz sam kraj ima i mana: poslednja grupa sme da pokrije približno (π/δ)² svih merenja, a to je stalan udeo. Od milion merenja uz δ = 200 to je oko 250 u jednoj grupi, pa p99,99 već zavisi od nje.</p>`],
      ["Odakle ideja", `<p>Ted Dunning i Otmar Ertl, „Computing Extremely Accurate Quantiles Using t-Digests“, 2019. Tamo su opisane i druge skale umesto polukruga.</p>`],
      ["Zašto prosek percentila nije percentil", `<p>Česta greška na tablama za praćenje: svaki server javi svoj p95, a tabla prikaže prosek. Isto važi za prosek p95 po minutu, kad se traži p95 za sat. Slika je i test ${code("average_of_percentiles_lies")}. Ispravno je da server šalje <b>brojače ili grupe</b>. Test ${code("merged_is_as_good")} deli tok na deset delova, spaja ih i traži istu granicu greške kao za jedan sažetak.</p>`],
      ["Podaci na kojima t-digest greši", `<p>Kad su vrednosti raširene na mnogo redova veličine, prosek grupe je skoro jednak njenoj najvećoj, a čita se kao srednja. Test ${code("wild_values_hurt")} uzima brojeve od 1 do 10<sup>300</sup>, ravnomerno po eksponentu: odgovor je promašio preko 5 odsto svih mesta, a na običnim podacima promašuje desetinu odsto.</p><p>Cormode, Mishra, Ross i Veselý su 2021. pokazali da se za t-digest može napraviti ulaz sa skoro proizvoljno velikom greškom, i da za to nije potreban ni zlonameran redosled. U istom radu piše da je na podacima koji nisu tako namešteni t-digest ipak tačniji od sažetka sa garancijom.</p>`],
      ["Analogija", `<p>T-digest je mapa na kojoj je centar grada ucrtan grubo, a rubovi do poslednje ulice. Zvuči naopako, ali se pita baš za rubove. Korpe koje rastu su lenjir sa logaritamskom podelom: jednako dobar za milimetar i za kilometar, a neupotrebljiv za razliku između 1.000.000 i 1.000.001.</p>`],
      ["Kako se implementira", `<ol><li>Odredi koja greška sme: broj, procenat ili mesto.</li><li>Za korpe koje rastu: iz greške izračunaj odnos ivica, iz opsega broj korpi, i upiši šta se dešava van opsega.</li><li>Za t-digest: grupe kao (prosek, broj), zaliha, uređivanje i spajanje sleva udesno uz granicu koja zavisi od mesta.</li><li>Najmanju i najveću vrednost pamti posebno.</li><li>Testiraj protiv uređenog niza, i to na više oblika: ravno, dva brega, dug rep, mnogo jednakih. Meri i mesto i vrednost.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za t-digest:</b> dok merenja ima do nekoliko desetina, svako je svoja grupa i odgovor je tačan. Test ${code("exact_while_few")} to proverava do 63 merenja uz δ = 100.</li><li><b>Za t-digest:</b> jedno δ radi za milisekunde, stepene i dinare.</li><li><b>Protiv:</b> odgovor zavisi i od redosleda pristizanja, pa dva servera sa istim merenjima mogu da jave malo različit p95.</li><li><b>Protiv:</b> kad bi neko sa strane birao vrednosti, mogao bi i da pokvari odgovor. Korpe nemaju taj problem.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/hyperloglog", "HyperLogLog")}</b>: isti dogovor, stalna memorija za približan odgovor, ali za broj različitih.</li><li><b>${page("data_structures/count_min_sketch", "Count-Min Sketch")}</b>: približno koliko puta se šta pojavilo.</li><li><b>${page("algorithms/reservoir_sampling", "Reservoir sampling")}</b>: odakle uzorak iz druge scene, i zašto su šanse jednake.</li><li>Pojmovi: ${concept("dva-hipa", "Two heaps")} za tačnu medijanu, ${concept("izbor-k-tog-elementa", "Quickselect")} za jedan percentil gotovog niza.</li></ul>`],
    ],
  };

  LC.start({
    title: "T-digest", group: "Sketches", home: "data_structures/index.html", strict: true,
    summary: "p50, p95 i p99 toka u stalnoj memoriji: grupe su sitne na krajevima, a krupne u sredini. Uz njega i histogrami, uzorak i niz svih vrednosti.",
    input: {
      fields: [{ id: "ms", label: "vremena odgovora u ms, redom", size: 62 }],
      presets: [
        { label: "Tri spora od četrdeset", values: { ms: "31 44 28 52 37 1240 41 35 29 63 38 47 33 40 56 30 45 880 36 42 27 49 34 39 58 32 43 71 46 37 2100 50 35 41 29 54 38 44 33 48" } },
        { label: "Sve je u opsegu: dovoljne su iste korpe", values: { ms: "120 260 75 310 180 95 420 230 150 340 60 280 205 385 110 170 245 330 90 460 135 215 300 190" } },
        { label: "Dva brega: keš i baza", values: { ms: "4 5 310 4 6 5 290 5 4 330 6 5 4 305 5 6 4 5 340 4 5 6 298 5 4 5 6 315 4 5" } },
        { label: "Dug rep: svaki sledeći mnogo sporiji", values: { ms: "12 15 9000 14 22 13 18 4200 16 35 12 60 17 14 1900 13 25 110 15 19 480 14 16 230 13 12 28 21 15 18" } },
        { label: "Samo deset merenja", values: { ms: "20 35 25 900 30 28 22 40 26 31" } },
      ],
      parse(v) {
        const a = v.ms.trim().split(/[\s,;]+/).filter(Boolean).map((s) => { if (!/^\d{1,4}$/.test(s) || Number(s) < 1) throw new Error(`„${s}“: treba ceo broj od 1 do 9999.`); return Number(s); });
        if (a.length < 10 || a.length > 48) throw new Error("Za prikaz treba od 10 do 48 merenja.");
        return a;
      },
      random(rnd) {
        const n = 10 + Math.floor(rnd() * 39), kind = Math.floor(rnd() * 3);
        return Array.from({ length: n }, () => (kind === 0 ? 1 + Math.floor(rnd() * 9999) : kind === 1 ? 1 + Math.floor(rnd() * 5) : Math.min(9999, Math.floor(20 / (rnd() + 0.002)))));
      },
      /** Tačno se računa brojanjem, bez uređivanja; približne scene moraju da budu u granici koju im tekst obećava. */
      valid(a, ans, scene) {
        const real = P.map((p) => Math.min(...a.filter((x) => a.filter((y) => y <= x).length * 1000 >= a.length * p)));
        if (scene.id === "zadatak" || scene.id === "sve") return ans === `p50 ${real[0]}, p95 ${real[1]}, p99 ${real[2]}`;
        const m = ans.match(/^p50 (bar |oko )?([\d.]+), p95 (bar |oko )?([\d.]+), p99 (bar |oko )?([\d.]+)$/); if (!m) return false;
        return real.every((want, i) => {
          const word = m[1 + 2 * i], got = Number(m[2 + 2 * i]);
          if (scene.id === "uzorak") return a.includes(got);
          if (scene.id === "korpe") return want >= 500 ? word === "bar " && got === 500 : Math.abs(got - want) <= 25;
          if (scene.id === "rastuce") return Math.abs(got - want) <= 0.2 * want + 0.5;
          const share = (x) => a.filter(x).length / a.length, part = P[i] / 1000;
          return share((y) => y < got - 0.5) <= part + 0.2 && share((y) => y <= got + 0.5) >= part - 0.2;
        });
      },
    },
    scenes: [task, exact, sample, flat, growing, digest], compare, deep,
  });
})();
