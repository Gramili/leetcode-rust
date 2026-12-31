// Hafmanov zapis: dva najređa slova se spajaju. Prolaz, gomila i dva reda. Motor je u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const HEIGHT = 432, MAX_LEN = 60, MAX_K = 8;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const bitsText = (n) => count(n, "bit", "bita", "bitova");
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const show = (ch) => (ch === " " ? "␣" : ch);
  const wire = (key, x1, y1, x2, y2, state) => mark.link(key, x1, y1, x2, y2, { state });

  // ---------- model: isto drvo za sva tri rešenja ----------
  /** Slova po abecedi, spajanja redom, i mesto svakog čvora na slici. */
  function build({ text }) {
    const seen = new Map();
    for (const ch of text) seen.set(ch, (seen.get(ch) || 0) + 1);
    const letters = [...seen].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([ch, c]) => ({ ch, c }));
    const k = letters.length, nodes = letters.map((l, id) => ({ id, w: l.c, ch: l.ch, h: 0, name: show(l.ch) })), merges = [];
    let alive = nodes.map((n) => n.id);
    const less = (a, b) => nodes[a].w - nodes[b].w || a - b;
    while (alive.length > 1) {
      const [a, b] = [...alive].sort(less), id = nodes.length;
      nodes.push({ id, a, b, w: nodes[a].w + nodes[b].w, h: Math.max(nodes[a].h, nodes[b].h) + 1, name: nodes[a].name + nodes[b].name });
      merges.push({ a, b, id });
      alive = alive.filter((x) => x !== a && x !== b).concat(id);
    }
    const total = k === 1 ? text.length : merges.reduce((s, m) => s + nodes[m.id].w, 0);
    if (k === 1) nodes[0].path = "0";
    const order = [];
    const walk = (id, path) => { const n = nodes[id]; n.path = path; if (n.a == null) order.push(id); else { walk(n.a, path + "0"); walk(n.b, path + "1"); } };
    if (k > 1) walk(nodes.length - 1, "");
    return { n: text.length, letters, k, nodes, merges, total, order };
  }
  const wide = (k) => Math.max(1, Math.ceil(Math.log2(Math.max(1, k))));

  /** Prazan tekst i jedno jedino slovo: nema šta da se spaja. */
  function smallFrames(input, hls) {
    const { k, n, letters } = build(input);
    const says = k ? [
      `U tekstu postoji samo slovo ${code(show(letters[0].ch))}, i to ${count(n, "put", "puta", "puta")}.`,
      "Najkraći zapis bi imao nula bitova, jer nema šta da se razlikuje. Ali tada je i ceo izlaz prazan, i iz njega se ne vidi koliko slova je bilo.",
      `Zato jedino slovo dobija zapis od jednog bita. Ukupno ${bitsText(n)}.`]
      : ["Tekst je prazan: nijedno slovo se ne pojavljuje.", "Nema slova, pa nema ni zapisa. Petlja koja spaja traži bar dva čvora, i ne izvrši se nijednom.", "Ukupno 0 bitova. Ovaj slučaj lako prekine program, ako kod pretpostavi da koren stabla uvek postoji."];
    return says.map((say, i) => ({ small: ["idle", "compare", "found"][i], say, hl: hls && hls[k][i], ...(i === 2 ? { answer: String(n) } : {}) }));
  }
  const drawSmall = (f, input) => {
    const { k, n, letters } = build(input);
    return [strong("t", 24, 24, k ? `slovo ${show(letters[0].ch)}, ${count(n, "put", "puta", "puta")}` : "prazan tekst", { size: 17 }),
      mark.cell("z", W / 2 - 120, 150, 240, 60, f.answer ? `ukupno: ${bitsText(n)}` : k ? `${show(letters[0].ch)} = ?` : "nema slova", { size: 18, state: f.small })];
  };

  // ---------- 0. zadatak ----------
  const RY = 74, RP = 38, CX = 150, CB = 22, BX = 330, BW = 400;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kratak zapis za često slovo, ali ne bilo koji", height: HEIGHT,
    lead: "Dat je tekst. Svakom slovu dodeli niz bitova tako da ceo tekst bude što kraći, a da se iz bitova može jednoznačno pročitati.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Računar obično svakom slovu da jednako mnogo bitova. To je rasipanje kad se jedno slovo javlja sto puta, a drugo jednom. Traže se <b>dužine zapisa</b> uz koje je zbir „broj pojavljivanja puta dužina“ najmanji.</p>
        <pre>„abrakadabra“  stalna dužina: 11 · 3 = 33 bita
               različita dužina:        23 bita</pre>
        <p>Rešenja na ovoj stranici primaju broj pojavljivanja svakog slova, a vraćaju dužinu njegovog zapisa. Sami bitovi se iz dužina dobijaju lako, o čemu je tab „Dublje“.</p>`],
      ["Zapažanje prvo: zapis ne sme da bude početak drugog", `
        <p>Primamljivo je dati najčešćem slovu <code>0</code>, sledećem <code>1</code>, pa <code>00</code>, <code>01</code> i tako dalje. Takav tekst je još kraći, ali <b>ne može da se pročita</b>. Dve nule su ili dva puta prvo slovo, ili jednom treće, a između zapisa nema razmaka koji bi to rešio.</p>
        <p>Nevolja nastaje jer je <code>0</code> početak zapisa <code>00</code>. Kad nijedan zapis nije početak drugog, čitanje je jednoznačno: čim se bitovi poklope sa nekim zapisom, to je to slovo, jer duži sa istim početkom ne postoji.</p>
        <p>Takav zapis je isto što i ${concept("binarno-stablo", "binarno stablo")} u kom su slova <b>samo u listovima</b>. Levo je 0, desno je 1, a put od korena do lista je zapis slova.</p>`],
      ["Zapažanje drugo: ko je na dnu", `
        <p>U najboljem stablu su dva najređa slova na najvećoj dubini, i mogu da budu deca istog čvora. Kad bi dublje bilo neko češće slovo, zamena mesta bi skratila tekst.</p>
        <p>Zato njihovi zapisi mogu da se razlikuju samo u <b>poslednjem bitu</b>. Do tog bita se ponašaju kao jedno slovo, koje se javlja onoliko puta koliko oba zajedno. Spoji ih, i ostao je isti zadatak sa jednim slovom manje. To je ceo postupak, a zove se po Dejvidu Hafmanu.</p>`],
      ["Prostor je ograničen", `
        <p>Kratki zapisi se plaćaju. Zapis od jednog bita zauzme polovinu svih mogućih nastavaka, zapis od dva bita četvrtinu, i tako dalje. Zbir <code>1/2^dužina</code> po svim slovima ne sme da pređe 1. To je Kraftova nejednakost. Hafmanovo stablo prostor potroši tačno do kraja, i testovi to proveravaju.</p>`],
    ],
    frames(input) {
      const M = build(input), { k, n, nodes, merges, total } = M;
      if (k < 2) return smallFrames(input);
      const w = wide(k), byCount = nodes.slice(0, k).sort((a, b) => b.w - a.w || a.id - b.id);
      const f = [], fixed = {}, naive = {}, good = {};
      nodes.slice(0, k).forEach((x) => { fixed[x.id] = x.id.toString(2).padStart(w, "0"); good[x.id] = x.path; });
      byCount.forEach((x, i) => { let len = 1, v = i; while (v >= 2 ** len) { v -= 2 ** len; len++; } naive[x.id] = v.toString(2).padStart(len, "0"); });
      const sum = (codes) => nodes.slice(0, k).reduce((s, x) => s + x.w * codes[x.id].length, 0);
      f.push({ say: `Tekst ima ${count(n, "znak", "znaka", "znakova")}, a različitih je ${k}. Najčešći je ${code(byCount[0].name)}, ${count(byCount[0].w, "put", "puta", "puta")}.` });
      f.push({ codes: fixed, sum: sum(fixed), how: "stalna dužina", say: `Stalna dužina: za ${count(k, "slovo", "slova", "slova")} ${w === 1 ? "je dovoljan jedan bit" : `treba ${bitsText(w)} po slovu`}. Ukupno ${n} · ${w} = <b>${bitsText(sum(fixed))}</b>. Traka pokazuje koliko bitova odlazi na koje slovo.` });
      if (k > 2) {
        const [x, , z] = byCount;
        f.push({ codes: naive, sum: sum(naive), how: "kratko, ali nečitljivo", bad: [x.id, z.id], clash: `00: dva puta ${x.name}, ili jednom ${z.name}?`, say: `Prva pomisao: najčešćem ${code("0")}, sledećem ${code("1")}, pa ${code("00")}. Samo ${bitsText(sum(naive))}, ali kad stigne ${code("00")}, ne zna se da li je to dva puta ${code(x.name)} ili jednom ${code(z.name)}. <b>Nijedan zapis ne sme da bude početak drugog.</b>` });
      }
      const save = sum(fixed) - total;
      f.push({ codes: good, sum: total, how: "bez zajedničkog početka", say: `Ovako može: nijedan zapis nije početak drugog, pa se čita bez razmaka. Ukupno <b>${bitsText(total)}</b>${save ? `, dakle ${bitsText(save)} manje nego sa stalnom dužinom` : `. Ovde je to isto kao stalna dužina, jer ${k === 2 ? "kraće od jednog bita ne može" : "nijedno slovo nije dovoljno češće"}`}.` });
      const { a, b } = merges[0];
      f.push({ codes: good, sum: total, how: "bez zajedničkog početka", pair: [a, b], say: `Pogledaj dva najređa slova, ${code(nodes[a].name)} i ${code(nodes[b].name)}: zapisi ${code(good[a])} i ${code(good[b])} se razlikuju <b>samo u poslednjem bitu</b>. Do tada su kao jedno slovo koje se javlja ${count(nodes[a].w + nodes[b].w, "put", "puta", "puta")}. Zato postupak uvek spaja dva najređa.` });
      f.push({ codes: good, sum: total, how: "bez zajedničkog početka", done: true, answer: String(total), say: `Odgovor je ${bitsText(total)}, po slovu ${(total / n).toFixed(2).replace(".", ",")}. Kako se do tih dužina stiže, i koliko brzo, pokazuju tri rešenja.` });
      return f;
    },
    draw(f, input) {
      if (f.small) return drawSmall(f, input);
      const { k, nodes, n } = build(input), m = [strong("t", 24, 24, `${count(n, "znak", "znaka", "znakova")}, različitih ${k}`, { size: 17 })];
      if (f.how) m.push(strong("sum", W - 24, 24, `ukupno: ${bitsText(f.sum)}`, { anchor: "end", size: 17, state: f.done ? "found" : undefined }), label("how", CX, 58, f.how));
      m.push(label("c1", 24, 58, "slovo, broj"));
      const leaves = nodes.slice(0, k), unit = BW / Math.max(...leaves.map((x) => x.w * Math.max(wide(k), x.path.length)));
      leaves.forEach((x, i) => {
        const y = RY + i * RP, hot = (f.bad && f.bad.includes(x.id)) || (f.pair && f.pair.includes(x.id)), state = f.done ? "found" : hot ? "compare" : "idle";
        m.push(mark.cell("l" + i, 24, y, 34, 30, x.name, { size: 16, state }), strong("n" + i, 72, y + 21, `${x.w}×`));
        if (!f.codes) return;
        [...f.codes[x.id]].forEach((b, j, all) => m.push(mark.cell(`b${i}.${j}`, CX + j * CB, y + 3, CB - 3, 24, b, { size: 14, state: f.pair && hot && j === all.length - 1 ? "active" : f.done ? "found" : hot ? "compare" : "seen" })));
        const v = x.w * f.codes[x.id].length, bw = Math.max(4, v * unit);
        m.push(mark.cell("w" + i, BX, y + 6, bw, 18, bw > 34 ? v : "", { size: 13, state: hot ? "compare" : "seen" }));
      });
      if (f.clash) m.push(strong("clash", 24, 410, f.clash, { size: 16 }));
      return m;
    },
  };

  // ---------- crtanje stabla koje raste ----------
  const LEAF = 350, NH = 24, NW = 40;
  function forest(M, f) {
    const { nodes, k, order } = M, m = [], step = Math.min(88, 680 / Math.max(1, k - 1)), x = [];
    order.forEach((id, i) => { x[id] = W / 2 + (i - (k - 1) / 2) * step; });
    nodes.forEach((n) => { if (n.a != null) x[n.id] = (x[n.a] + x[n.b]) / 2; });
    const top = nodes[nodes.length - 1].h, dy = Math.min(46, 226 / top), y = (n) => LEAF - n.h * dy;
    nodes.forEach((n) => {
      if (n.id >= k + f.made) return;
      const pick = f.pick && f.pick.includes(n.id), fresh = f.fresh === n.id, state = f.done ? "found" : pick ? "compare" : fresh ? "active" : n.id < k ? "idle" : "seen";
      if (n.a != null) {
        [[n.a, "0", -1], [n.b, "1", 1]].forEach(([c, bit]) => {
          const side = x[c] < x[n.id] ? -1 : 1, look = fresh ? "active" : "seen";
          m.push(wire(`h${c}`, x[n.id] + side * (NW / 2 + 1), y(n), x[c], y(n), look), wire(`v${c}`, x[c], y(n), x[c], y(nodes[c]) - NH / 2 - 1, look));
          m.push(label(`g${c}`, x[c] + 9 * -side, y(n) - 4, bit, { anchor: "middle", size: 12 }));
        });
        m.push(mark.cell("n" + n.id, x[n.id] - NW / 2, y(n) - NH / 2, NW, NH, n.w, { size: 14, state }));
      } else {
        m.push(mark.cell("n" + n.id, x[n.id] - NW / 2, y(n) - NH / 2, NW, NH, n.name, { size: 15, state }), label("c" + n.id, x[n.id], LEAF + 30, `${n.w}×`, { anchor: "middle" }));
        if (f.done) m.push(strong("p" + n.id, x[n.id], LEAF + 52, n.path, { anchor: "middle", size: 15 }));
      }
    });
    return m;
  }
  const head = (M, f, extra) => [strong("t", 24, 24, `do sada bitova: ${f.bits}`, { size: 17, state: f.done ? "found" : undefined }), label("x", W - 24, 24, extra, { anchor: "end" })];
  /** Red malih polja sa težinama preostalih čvorova. */
  const strip = (M, key, name, ids, y, f) => [label(key + "l", 24, y + 18, name), ...ids.map((id, i) => {
    const n = M.nodes[id];
    return mark.cell("q" + id, 126 + i * 66, y, 60, 26, n.id < M.k ? `${n.name} ${n.w}` : n.w, { size: 14, state: f.pick && f.pick.includes(id) ? "compare" : f.fresh === id ? "active" : n.id < M.k ? "idle" : "seen" });
  })];
  const finish = (M) => {
    const { k, nodes, total, n } = M, leaves = nodes.slice(0, k), long = Math.max(...leaves.map((x) => x.path.length)), short = Math.min(...leaves.map((x) => x.path.length));
    return `Ostao je jedan čvor, i to je koren. Dužina zapisa je dubina slova: ${long === short ? `svako ima ${bitsText(long)}` : `od ${short} do ${long}`}. Ukupno <b>${bitsText(total)}</b> za ${count(n, "znak", "znaka", "znakova")}.`;
  };
  const cost = (M, i) => M.merges.slice(0, i).reduce((s, x) => s + M.nodes[x.id].w, 0);
  const both = (M, a, b) => `${code(M.nodes[a].name)} (${M.nodes[a].w}) i ${code(M.nodes[b].name)} (${M.nodes[b].w})`;
  const USED = "(0..counts.len()).filter(occurs).collect();";
  const JOIN_SAY = (M, i) => {
    const { a, b, id } = M.merges[i], w = M.nodes[id].w;
    return `${M.nodes[a].w} + ${M.nodes[b].w} = <b>${w}</b>. ${i === 0 ? `Svako slovo ispod novog čvora dobija još jedan bit, a tih pojavljivanja je ${w}. Zato je toliko i cena spajanja.` : i === 1 ? "Novi čvor je od sada kao svako drugo slovo." : i === M.merges.length - 1 ? "To je bilo poslednje spajanje." : `Cena raste za ${w}.`}`;
  };

  // ---------- 1. prolaz ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz kroz sve", name: "Prolaz kroz sve", file: "scan", title: "Pred svako spajanje se dva puta pregledaju svi", height: HEIGHT,
    time: "O(k²)", space: "O(k)",
    lead: "Čvorovi bez roditelja stoje u običnom nizu. Dva najređa se nađu prolazom, izbace, i na kraj se doda njihov zbir.",
    pro: "Bez ijedne posebne strukture; za nekoliko slova ne zaostaje za gomilom", con: "Za 4.096 slova pravi oko 16,8 miliona poređenja",
    article: [
      ["Ideja", `
        <p>Ovo je postupak doslovno kako je opisan: nađi dva najređa, spoji ih, ponovi. Ko ga izvodi olovkom na papiru, radi baš ovo.</p>`],
      ["Šta je k, a šta n", `
        <p>Vreme zavisi od broja <b>različitih</b> slova, <code>k</code>, a ne od dužine teksta. Kad su slova bajtovi, <code>k</code> je najviše 256, i to za tekst od kilobajta i za tekst od gigabajta. Samo prebrojavanje zavisi od dužine teksta, i ono je isto za sva rešenja.</p>`],
      ["Zašto je tačno", `
        <p>Posle spajanja najboljih rešenja nije nestalo: u bar jednom su dva najređa slova deca istog čvora. Zato je zadatak sa spojenim slovom samo manji, a ne drugačiji. Dokaz sa slikom je u tabu „Dublje“.</p>`],
      ["Cena se vidi usput", `
        <p>Svako spajanje doda po jedan bit svim slovima ispod novog čvora. Zato je ukupan broj bitova jednak <b>zbiru svih spojenih čvorova</b>, i brojač gore levo ga ima i pre nego što je ijedan zapis poznat.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Stablo se ne pravi od čvorova sa pokazivačima. Dovoljan je niz <code>parent</code>: za svaki čvor, ko mu je roditelj. Roditelj uvek nastane posle deteta, pa jedan prolaz unazad izračuna sve dubine.</li>
        <li><code>swap_remove</code> izbaci element tako što na njegovo mesto stavi poslednji. Redosled se pomeša, ali on ovde i ne znači ništa. Vidi ${concept("swap-remove", "swap_remove")}.</li>
        <li>Porede se parovi <code>(težina, broj čvora)</code>. Kad su težine iste, prednost ima manji broj, dakle čvor koji je ranije nastao. Zato sva tri rešenja daju iste dužine.</li></ul>`],
      ["Složenost", `
        <p>Spajanja ima <code>k − 1</code>, a pred svako se dva puta pregleda sve što je ostalo: <b>O(k²)</b>. Kad se <code>k</code> učetvorostruči, posla je šesnaest puta više.</p>`],
    ],
    frames(input) {
      const M = build(input), { k, nodes, merges } = M;
      if (k < 2) return smallFrames(input, { 0: [["let mut lengths = vec![0; counts.len()];"], ["while alive.len() > 1 {"], ["write_depths(&parent, &used, &mut lengths);"]], 1: [[USED], ["if let [only] = used[..] {"], ["lengths[only] = 1;"]] });
      const f = [], alive = nodes.slice(0, k).map((x) => x.id);
      let looked = 0;
      const snap = (o) => f.push({ alive: [...alive], looked, ...o });
      const drop = (id) => { looked += alive.length - 1; const at = alive.indexOf(id), last = alive.pop(); if (at < alive.length) alive[at] = last; };
      snap({ made: 0, bits: 0, hl: [USED], say: `${count(k, "slovo", "slova", "slova")}, svako sa svojim brojem pojavljivanja. Još ništa nije spojeno, pa je svako za sebe malo stablo.` });
      merges.forEach(({ a, b, id }, i) => {
        const before = [...alive], start = looked;
        drop(a); drop(b);
        f.push({ alive: before, looked, made: i, bits: cost(M, i), pick: [a, b], hl: ["if alive[i] < alive[best] {"], say: `${i === 0 ? "Dva prolaza kroz niz nalaze dva najređa" : "Opet dva prolaza"}: ${both(M, a, b)}. Za to ${plural(looked - start, "je otišlo", "su otišla", "je otišlo")} ${count(looked - start, "poređenje", "poređenja", "poređenja")}${i === 1 ? ", iako je skoro sve već jednom pregledano" : ""}.` });
        alive.push(id);
        snap({ made: i + 1, bits: cost(M, i + 1), fresh: id, hl: ["alive.push((first + second, joined));"], say: JOIN_SAY(M, i) });
      });
      snap({ made: k - 1, bits: M.total, done: true, answer: String(M.total), hl: ["lengths[i] = depth[id];"], say: `${finish(M)} Poređenja je bilo ${looked}.` });
      return f;
    },
    draw(f, input) {
      if (f.small) return drawSmall(f, input);
      const M = build(input);
      return [...head(M, f, `poređenja: ${f.looked}`), ...strip(M, "s", "alive", f.alive, 46, f), ...forest(M, f)];
    },
  };

  // ---------- 2. gomila ----------
  const heap = {
    id: "gomila", tab: "2. Gomila", name: "Gomila", file: "heap", title: "Najređi je uvek na vrhu", height: HEIGHT,
    time: "O(k log k)", space: "O(k)",
    lead: "Isti postupak, samo što preostali čvorovi stoje u gomili. Uzimanje najmanjeg i ubacivanje zbira koštaju O(log k).",
    pro: "Slova mogu da stižu bilo kojim redom, a složenost je dobra za svako k", con: "Svako spajanje dva puta preuređuje gomilu, iako zbirovi već nastaju uređeni",
    article: [
      ["Ideja", `
        <p>Prolaz iz prethodnog rešenja svaki put iznova otkriva ono što je već video. ${concept("binaryheap", "Gomila")} to pamti: najmanji je na vrhu, a posle svake izmene se popravi samo jedan put od vrha do dna. Kako radi iznutra, pokazuje stranica <a href="../../data_structures/binary_heap/index.html">Binary heap</a>.</p>
        <p>Ovo je oblik koji se najčešće sreće u knjigama. Na slici su čvorovi poređani redom kojim bi izašli iz gomile, a ne kako stvarno leže u nizu.</p>`],
      ["Jedno popravljanje manje", `
        <p>Doslovan zapis ima tri koraka: izvadi, izvadi, ubaci. Drugo vađenje i ubacivanje mogu da se spoje. Najmanji ostane na vrhu, i preko njega se upiše zbir, pa gomila potone na mesto jednom umesto da se popravlja dvaput. U Rustu to radi <code>peek_mut</code>: gomila se popravi sama, kad pozajmica prestane.</p>`],
      ["Zamke", `
        <ul><li><b>Pogrešan smer.</b> <code>BinaryHeap</code> na vrhu drži <b>najveći</b>. Bez ${concept("reverse", "Reverse")} bi se spajala najčešća slova, i dobio bi se najduži tekst umesto najkraćeg.</li>
        <li><b>Zbir.</b> Koren je zbir svih pojavljivanja, dakle dužina teksta. U <code>u64</code> staje svaka stvarna dužina, a u <code>u32</code> već ne staje tekst od pet gigabajta.</li></ul>`],
      ["Složenost", `
        <p>Pravljenje gomile je O(k), a svako od <code>k − 1</code> spajanja O(log k). Ukupno <b>O(k log k)</b>.</p>`],
    ],
    frames(input) {
      const M = build(input), { k, nodes, merges } = M;
      if (k < 2) return smallFrames(input, { 0: [["let mut lengths = vec![0; counts.len()];"], ["while heap.len() > 1 {"], ["write_depths(&parent, &used, &mut lengths);"]], 1: [[USED], ["if let [only] = used[..] {"], ["lengths[only] = 1;"]] });
      const f = [], less = (a, b) => nodes[a].w - nodes[b].w || a - b;
      let alive = nodes.slice(0, k).map((x) => x.id).sort(less);
      f.push({ alive, fixes: 0, made: 0, bits: 0, hl: [".map(|(id, &i)| Reverse((counts[i], id)))"], say: `${k === 2 ? "Oba slova idu" : k < 5 ? `Sva ${k} slova idu` : `Svih ${k} slova ide`} u gomilu odjednom. Gore su poređana redom kojim bi izlazila: sleva je najređe.` });
      merges.forEach(({ a, b, id }, i) => {
        f.push({ alive, fixes: 2 * i, made: i, bits: cost(M, i), pick: [a, b], hl: ["let Reverse((first, a)) = heap.pop().unwrap();", "let Reverse((second, b)) = *top;"], say: `${i === 0 ? "Najređi se izvadi, a sledeći se samo pogleda na vrhu" : "Sa vrha dolaze"}: ${both(M, a, b)}.${i === 0 ? " Ostale niko ne pregleda." : ""}` });
        alive = alive.filter((x) => x !== a && x !== b).concat(id).sort(less);
        f.push({ alive, fixes: 2 * i + 2, made: i + 1, bits: cost(M, i + 1), fresh: id, hl: ["*top = Reverse((first + second, joined));"], say: `${JOIN_SAY(M, i)}${alive.length > 1 && i < 2 ? ` Zbir se upiše na vrh, pa ${alive[0] === id ? "tu i ostaje, jer je i dalje najmanji" : "potone na svoje mesto"}.` : ""}` });
      });
      f.push({ alive, fixes: 2 * merges.length, made: k - 1, bits: M.total, done: true, answer: String(M.total), hl: ["lengths[i] = depth[id];"], say: `${finish(M)} Gomila je popravljana ${count(2 * merges.length, "put", "puta", "puta")}, po dvaput za svako spajanje.` });
      return f;
    },
    draw(f, input) {
      if (f.small) return drawSmall(f, input);
      const M = build(input);
      return [...head(M, f, `popravki gomile: ${f.fixes}`), ...strip(M, "s", "heap", f.alive, 46, f), ...forest(M, f)];
    },
  };

  // ---------- 3. dva reda ----------
  const queues = {
    id: "redovi", tab: "3. Dva reda", name: "Dva reda", file: "two_queues", title: "Spojeni parovi nastaju već uređeni", height: HEIGHT, best: true,
    time: "O(k log k)", space: "O(k)",
    lead: "Slova se urede jednom. Zbirovi idu u drugi red, na kraj, i tu su sami od sebe uređeni. Najređi je zato uvek na čelu jednog od dva reda.",
    pro: "Posle uređivanja je sve linearno, bez ijedne popravke; u merenju najbrže za svaki broj slova", con: "Traži da se slova prvo urede, pa ne odgovara kad pojavljivanja stižu usput",
    article: [
      ["Ideja", `
        <p>Gomila služi da se nov element ubaci bilo gde. Ali zbirovi ne dolaze bilo kako: <b>svaki novi je bar koliko prethodni</b>. Zato im ne treba gomila, dovoljno je dopisivati ih na kraj. Slova se urede samo jednom, na početku. Posle toga su dva uređena reda, i najmanji od svih je na čelu jednog od njih, kao kod ${concept("spajanje-sortiranih-nizova", "spajanja sortiranih nizova")}.</p>`],
      ["Zašto su zbirovi uređeni", `
        <p>U svakom koraku se uzimaju dva najmanja, <code>x</code> i <code>y</code>. Sve što posle toga ostane je bar <code>y</code>, a i njihov zbir je bar <code>y</code>. Zato sledeća dva uzeta, <code>x'</code> i <code>y'</code>, nisu manja od <code>y</code>, i važi <code>x' + y' ≥ y + y ≥ x + y</code>. Zbirovi ne mogu da se smanje.</p>`],
      ["Kad su čela jednaka", `
        <p>Prednost ima slovo, a ne spojeni par. Ukupan broj bitova je isti i obrnuto, ali se ovako dobija stablo sa <b>najmanjom najvećom dubinom</b>. To je korisno, jer od nje zavisi veličina tabele za čitanje. Test to proverava probom svih mogućih dužina, na 400 slučajnih malih ulaza.</p>`],
      ["Složenost", `
        <p>Uređivanje je <b>O(k log k)</b>, a sve posle njega O(k). Ako su slova već uređena po učestalosti, ceo posao je linearan. U merenju se to vidi u rasporedu „već uređene“.</p>
        <p>Isti red složenosti kao gomila, ali jednostavniji posao. Uređivanje niza je jedna od najbolje doteranih operacija u biblioteci, a spajanje čita dva niza redom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>Vec::with_capacity(k - 1)</code>: broj spajanja je unapred poznat, pa se red zbirova nikad ne seli.</li>
        <li>Red ovde nije <code>VecDeque</code>, nego <code>Vec</code> i mesto do kog se stiglo. Ništa se ne briše, samo se mesto pomera.</li>
        <li><code>letters</code> nosi i redni broj slova, jer se posle uređivanja više ne zna ko je ko.</li></ul>`],
    ],
    frames(input) {
      const M = build(input), { k, nodes, merges } = M;
      if (k < 2) return smallFrames(input, { 0: [["let mut lengths = vec![0; counts.len()];"], ["let k = letters.len();"], ["if k <= 1 {"]], 1: [["let k = letters.len();"], ["if k <= 1 {"], ["lengths[i] = 1;"]] });
      const f = [], left = nodes.slice(0, k).map((x) => x.id).sort((a, b) => nodes[a].w - nodes[b].w || a - b), pairs = [];
      const snap = (o) => f.push({ left: [...left], pairs: [...pairs], ...o });
      snap({ made: 0, bits: 0, hl: ["letters.sort_unstable();"], say: `Slova se urede po broju pojavljivanja, od najređeg. To je jedino uređivanje u celom postupku. Red spojenih parova je prazan.` });
      let slow = false;
      merges.forEach(({ a, b, id }, i) => {
        const where = [a, b].map((x) => (x < k ? 0 : 1));
        snap({ made: i, bits: cost(M, i), pick: [a, b], hl: ["(Some(letter), Some(&pair)) => letter.0 <= pair,"], say: `Uzimaju se dva najmanja sa čela: ${both(M, a, b)}. ${where[0] !== where[1] ? "Po jedan iz svakog reda." : where[0] ? "Oba su iz reda spojenih." : pairs.length ? "Oba su iz reda slova, jer spojeni parovi nisu manji." : "Oba su slova, jer drugog reda još nema."}` });
        [a, b].forEach((x) => { const q = x < k ? left : pairs; q.splice(q.indexOf(x), 1); });
        pairs.push(id);
        const prev = i ? nodes[merges[i - 1].id].w : 0;
        snap({ made: i + 1, bits: cost(M, i + 1), fresh: id, hl: ["pairs.push(sum);"], say: `${JOIN_SAY(M, i)}${i && !slow ? ` Ide na kraj drugog reda, i to je njegovo pravo mesto: prethodni zbir je bio ${prev}, a manji od njega ne može da nastane.` : ""}` });
        if (i) slow = true;
      });
      snap({ made: k - 1, bits: M.total, done: true, answer: String(M.total), hl: ["lengths[i] = depth[id];"], say: `${finish(M)} Ništa nije pregledano dvaput, i ništa nije moralo da se premešta.` });
      return f;
    },
    draw(f, input) {
      if (f.small) return drawSmall(f, input);
      const M = build(input);
      return [...head(M, f, `spojeno: ${f.made} od ${M.k - 1}`), ...strip(M, "s", "letters", f.left, 38, f), ...strip(M, "p", "pairs", f.pairs, 70, f), ...forest(M, f)];
    },
  };

  // ---------- dublje ----------
  /** Lanac: na svakoj dubini po jedno slovo, a na poslednjoj dva. */
  function chain(levels, f) {
    const m = [], y = (d) => 44 + d * 50, x = (d) => 70 + d * 84;
    m.push(mark.cell("r0", x(0) - 18, y(0) - 13, 36, 26, "", { state: "seen" }));
    levels.forEach(([name, w], i) => {
      const lastTwo = i >= levels.length - 1, d = lastTwo ? levels.length - 1 : i + 1, up = d - 1;
      const px = x(up), left = !lastTwo, cx = left ? px - 40 : px + 84, state = f.hot && f.hot.includes(name) ? "compare" : f.join === name ? "active" : "idle";
      m.push(wire("h" + i, px + (left ? -19 : 19), y(up), cx, y(up), "seen"), wire("v" + i, cx, y(up), cx, y(d) - 15, "seen"));
      m.push(mark.cell("c" + name, cx - 26, y(d) - 14, 52, 28, `${name} ${w}`, { size: 14, state }));
      if (left && d < levels.length - 1) m.push(wire("i" + i, px + 19, y(up), x(d), y(up), "seen"), wire("j" + i, x(d), y(up), x(d), y(d) - 14, "seen"), mark.cell("r" + d, x(d) - 18, y(d) - 13, 36, 26, "", { state: "seen" }));
    });
    return m;
  }
  const EX = [
    { levels: [["x", 2], ["z", 4], ["y", 9], ["w", 3]], cost: 46, say: "Neko je dao slovu x, koje se javlja samo 2 puta, zapis od jednog bita, a slovu y, koje se javlja 9 puta, zapis od tri. Cena je 2·1 + 4·2 + 9·3 + 3·3 = 46." },
    { levels: [["x", 2], ["z", 4], ["y", 9], ["w", 3]], cost: 46, hot: ["x", "y"], say: "Neka zamene mesta. Slovo y postaje dva bita kraće, i to 9 puta. Slovo x postaje dva bita duže, ali samo 2 puta. Razlika je (9 − 2) · (3 − 1) = 14 bitova." },
    { levels: [["y", 9], ["z", 4], ["x", 2], ["w", 3]], cost: 32, hot: ["x", "w"], say: "Cena je 32. Zamena ređeg nadole <b>nikad ne pogorša</b>, pa postoji najbolje stablo u kom su dva najređa slova na dnu, jedno do drugog." },
    { levels: [["y", 9], ["z", 4], ["xw", 5]], cost: 27, join: "xw", say: "Zato smeju da se spoje u jedno slovo sa 5 pojavljivanja. Cena manjeg stabla je 27, a razlika do 32 je uvek 5, kakvo god stablo bilo iznad njih. Najbolje rešenje manjeg zadatka daje najbolje rešenje celog." }];
  const swapFigure = {
    label: "Zamena mesta retkog i čestog slova", height: 230,
    frames: () => EX.map((x, i) => ({ i, say: x.say })),
    draw(f) {
      const x = EX[f.i], m = chain(x.levels, x);
      m.push(strong("cost", 470, 60, `ukupno: ${x.cost} bitova`, { size: 18 }));
      x.levels.forEach(([name, w], i) => { const d = Math.min(i + 1, x.levels.length - 1); m.push(label("k" + i, 470, 92 + i * 24, `${name}: ${w} · ${d} = ${w * d}`)); });
      return m;
    },
  };
  const CAN = [["b", 1, "0"], ["a", 2, "10"], ["c", 3, "110"], ["d", 3, "111"]];
  const CAN_SAY = [
    "Poznate su samo dužine: b ima 1 bit, a ima 2, c i d po 3. Poređaj slova po dužini, a u okviru iste dužine po abecedi.",
    "Prvo slovo dobija same nule. Za b je to 0.",
    "Sledeći zapis je za jedan veći, a kad je duži, dopiše se nula: 0 + 1 = 1, pa 10. To je a.",
    "Opet: 10 + 1 = 11, pa dopisana nula daje 110. To je c.",
    "Slovo d ima istu dužinu kao c, pa je samo za jedan veće: 111. Prostor je popunjen do kraja. Ko zna četiri dužine, zna sve ovo, pa se <b>stablo ne šalje</b>."];
  const canonFigure = {
    label: "Zapisi se dobijaju brojanjem", height: 210,
    frames: () => CAN_SAY.map((say, i) => ({ i, say })),
    draw(f) {
      const m = [label("h1", 40, 28, "slovo"), label("h2", 130, 28, "dužina"), label("h3", 240, 28, "zapis")];
      CAN.forEach(([ch, len, bits], r) => {
        const y = 40 + r * 40;
        m.push(mark.cell("l" + r, 40, y, 40, 32, ch, { size: 16, state: r === f.i - 1 ? "active" : "idle" }), strong("n" + r, 146, y + 22, String(len)));
        if (r < f.i) [...bits].forEach((b, j) => m.push(mark.cell(`b${r}.${j}`, 240 + j * 38, y, 34, 32, b, { size: 16, state: r === f.i - 1 ? "active" : "seen" })));
      });
      return m;
    },
  };
  const TB = "01011010", TEXT = [["b", 1], ["a", 2], ["c", 3], ["a", 2]];
  const TBL = ["b", "b", "b", "b", "a", "a", "c", "d"], LEN = { b: 1, a: 2, c: 3, d: 3 };
  const tableFigure = {
    label: "Tri bita odjednom, a troši se koliko treba", height: 230,
    frames() {
      const f = [{ at: 0, out: "", say: "Najduži zapis ima 3 bita, pa tabela ima 2³ = 8 polja. Slovo b, čiji je zapis 0, zauzima sva četiri polja koja počinju nulom. Slovo a, sa zapisom 10, zauzima dva." }];
      let at = 0, out = "";
      TEXT.forEach(([ch, len], i) => {
        const look = TB.slice(at, at + 3).padEnd(3, "0");
        f.push({ at, look, hit: parseInt(look, 2), len, out: out + ch, say: `Sledeća tri bita su ${code(look)}. U polju ${parseInt(look, 2)} piše <b>${ch}, ${bitsText(len)}</b>. ${i === 0 ? "Troši se samo jedan bit, a ostala dva se čitaju ponovo." : i === 3 ? "Iza kraja su dopisane nule, a broj slova je zapisan posebno, pa se zna da je ovo poslednje." : "Nijedno grananje po bitovima, samo jedno čitanje iz tabele."}` });
        at += len; out += ch;
      });
      return f;
    },
    draw(f) {
      const m = [label("a", 24, 46, "bitovi"), label("b", 24, 126, "tabela"), strong("o", 24, 210, `pročitano: ${f.out || "još ništa"}`, { size: 17 })];
      [...TB].forEach((b, i) => m.push(mark.cell("b" + i, 100 + i * 42, 24, 38, 34, b, { size: 16, state: f.look && i >= f.at && i < f.at + f.len ? "active" : f.look && i >= f.at && i < f.at + 3 ? "compare" : i < f.at ? "dim" : "idle" })));
      TBL.forEach((ch, i) => m.push(mark.cell("t" + i, 100 + i * 78, 104, 72, 36, `${ch}, ${LEN[ch]}`, { size: 15, state: f.hit === i ? "found" : "idle" }), label("i" + i, 136 + i * 78, 160, i.toString(2).padStart(3, "0"), { anchor: "middle" })));
      return m;
    },
  };
  const deep = {
    title: "Od dužina do datoteke, i nazad",
    article: [
      ["Zašto je pohlepno ovde tačno", `
        <p>${concept("pohlepni-izbor", "Pohlepni izbor")} često vara, pa traži dokaz. Ovde ima dva dela.</p>
        <p><b>Zamena.</b> Neka je u nekom najboljem stablu često slovo <code>y</code> dublje od retkog slova <code>x</code>. Kad zamene mesta, cena se promeni za <code>−(broj y − broj x) · (dubina y − dubina x)</code>, što nije veće od nule. Zato dva najređa slova mogu da se dovedu na dno, jedno do drugog.</p>
        <p><b>Svođenje.</b> Kad su dva slova deca istog čvora, taj čvor je kao jedno slovo. Cena celog stabla je cena manjeg stabla plus zbir pojavljivanja ta dva slova. Dodatak ne zavisi od ostatka stabla, pa najmanje manje stablo daje i najmanje celo.</p>
        <p>Obrnut pristup nije tačan. Šenon-Fano <b>deli odozgo</b>: slova uredi po učestalosti i preseče na dve što bliže polovine. Zvuči jednako razumno, ali za učestalosti 15, 7, 6, 6, 5 daje 89 bitova, a Hafman 87. Oba broja su u testu.</p>`],
      ["Kanonski zapis", `
        <p>Levo i desno dete u stablu mogu da se zamene, a da dužine ostanu iste. Zato različitih najboljih zapisa ima mnogo. Dogovoreno je da se uzme jedan određen, <b>kanonski</b>: kraći pre dužih, a među jednakima po abecedi.</p>
        <p>Dobit je što se uz tekst ne šalje stablo, nego samo spisak dužina, a zapisi se iz njega izračunaju. Zato rešenja na ovoj stranici i vraćaju dužine. Format DEFLATE, na kom počivaju gzip i PNG, radi baš tako.</p>
        <pre>// prvi slobodan zapis svake dužine
for length in 1..=longest {
    next[length] = (next[length - 1] + how_many[length - 1]) &lt;&lt; 1;
}</pre>`],
      ["Čitanje preko tabele", `
        <p>Spuštanje kroz stablo troši jedan korak, i jedno teško predvidivo grananje, po <b>bitu</b>. Tabela troši jedno čitanje po <b>slovu</b>. Pogleda se onoliko bitova koliko ima najduži zapis, i to je indeks. U polju piše slovo i koliko je bitova stvarno njegovo.</p>
        <p>Tabela ima <code>2^najduži</code> polja, i to je razlog da se dužina ograniči. Za 15 bitova je to 32.768 polja, što više ne staje u najbržu memoriju procesora. Zato se u praksi pravi manja tabela za kratke zapise, a dugi idu u drugu.</p>`],
      ["Koliko je blizu najmanjeg mogućeg", `
        <p>Slovo koje čini udeo <code>p</code> teksta nosi <code>log₂(1/p)</code> bitova podatka. Prosek toga je <b>entropija</b>, i nijedan zapis po slovima ne može ispod nje. Hafman je uvek za manje od jednog bita po slovu iznad, a tačno je na njoj kad su svi udeli stepeni broja ½.</p>
        <p>Taj jedan bit nekad znači sve. Ako jedno slovo čini 99 % teksta, ono nosi stoti deo bita, a Hafman mora da mu da <b>ceo</b>. U tabu „Poređenje“ je to poslednji red tabele: izlaz je dvanaestak puta veći od entropije. Tada pomaže spajanje više slova u jedan znak, ili aritmetičko kodiranje, koje ume da potroši i deo bita.</p>
        <p>Drugo ograničenje je što se gleda samo učestalost. Tekst „ababab…“ za Hafmana ima bit po slovu, iako se iz dva slova zna ceo. Zato se on u praksi pušta <b>posle</b> postupka koji nađe ponavljanja.</p>`],
      ["Koliko dugačak može da bude zapis", `
        <p>Najviše <code>k − 1</code> bitova. To se dogodi kad učestalosti rastu kao ${concept("fibonacijevi-brojevi", "Fibonačijevi brojevi")}: 1, 1, 2, 3, 5, 8 daje dužine 5, 5, 4, 3, 2, 1. Zato dužina raste sporo sa tekstom: za zapis od 16 bitova je dovoljan tekst od 4.180 slova, a isti takav tekst sa zapisom od 39 bitova ima ih već 268 miliona.</p>
        <p>DEFLATE dozvoljava najviše 15 bitova, pa ko piše takav format mora da ume i da ograniči dužinu. Prosto odsecanje kvari zapis, jer dugi zapisi više ne staju u prostor. Tačan postupak je <b>package-merge</b>: u svakom od <code>L</code> krugova se susedni parovi spoje u pakete i pomešaju sa slovima. Za 1, 1, 2, 3, 5, 8 i granicu od 3 bita cena je 47 umesto 45. Kod je u testovima, i poredi se sa probom svih mogućnosti.</p>`],
      ["Prazan tekst i jedno slovo", `
        <p>Oba slučaja obično otkriju grešku u tuđem kodu. Jedno slovo je koren i list u isto vreme, pa mu je dubina 0, a zapis prazan. Čitalac tada ne zna kada da stane, ili se vrti ukrug. Ovde dobija jedan bit. Prazan tekst nema ni koren.</p>
        <p>Bez obzira na to, broj slova mora da se zapiše posebno. Izlaz se dopunjava nulama do punog bajta, a nula može da bude i zapis nekog slova.</p>`],
    ],
    figures: { "Zašto je pohlepno ovde tačno": swapFigure, "Kanonski zapis": canonFigure, "Čitanje preko tabele": tableFigure },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const TEXTS = { page: "stranica pojma iz ove zbirke", random: "slučajni bajtovi", few: "svako slovo dvaput ređe od prethodnog", rare: "jedno slovo čini 99 %" };
  const compare = {
    nLabel: "broj različitih slova", race: [16, 64, 256, 1024],
    layouts: [["slucajan", "slučajne učestalosti"], ["zipf", "r-to slovo r puta ređe"], ["uredjen", "već uređene"], ["jednake", "sve jednake"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta. Nanosekunde važe za ovaj računar; bitni su odnosi. Meri se samo računanje dužina iz gotovog brojanja, a svaki krug prolazi kroz više različitih spiskova. Prolaz kroz sve nije meren za 65.536 slova.",
    verdictTitle: "Izabrano: dva reda",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (x) => (x == null ? "nije mereno" : x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e4 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const S = bench.slucajan, tiny = at(S, 4), byte = at(S, 256), sorted = at(bench.uredjen, 256), many = at(S, 4096);
      const worst = compare.layouts.flatMap(([k, name]) => bench[k].map((x) => ({ name, n: x.n, q: x.two_queues / Math.min(x.heap, x.scan ?? Infinity) }))).sort((a, b) => b.q - a.q)[0];
      const d = (x, p) => x.toFixed(p).replace(".", ",");
      const lens = bench.tekst.map((x) => ({ ...x, fixed: Math.max(1, Math.ceil(Math.log2(x.kinds))) })), rare = lens.find((x) => x.text === "rare"), page = lens.find((x) => x.text === "page"), slower = lens.filter((x) => x.by_table > x.by_bit);
      return `<table><thead><tr><th>različitih slova</th><th>prolaz</th><th>gomila</th><th>dva reda</th></tr></thead><tbody>
        ${[4, 16, 64, 256, 4096, 65536].map((n) => { const x = at(S, n); return `<tr><td>${num(n)}</td><td>${t(x.scan)}</td><td>${t(x.heap)}</td><td>${t(x.two_queues)}</td></tr>`; }).join("")}</tbody></table>
        <p>Dva reda imaju istu složenost kao gomila, ali rade manje posla: slova se urede jednom, a zbirovi se samo dopisuju. Za svih 256 bajtova je to ${t(byte.two_queues)} prema ${t(byte.heap)}, dakle ${r(byte.heap / byte.two_queues)} puta brže, a kad su učestalosti već uređene ${r(sorted.heap / sorted.two_queues)} puta. Prolaz kroz sve je za 4 slova u istom redu veličine, a za 4.096 je sporiji od izabranog ${r(many.scan / many.two_queues)} puta.</p>
        <p><b>Gde izabrano gubi:</b> ${worst.q > 1 ? `${worst.name}, ${num(worst.n)} slova: ${num(Math.round((worst.q - 1) * 100))} % sporije od najbržeg` : `u ovim merenjima nigde. Najbliže mu jedno od druga dva dođe za ${worst.n} slova (${worst.name}), i tu je izabrano na ${num(Math.round(worst.q * 100))} % njegovog vremena`}.</p>
        <p>Dužina izlaza je kod sva tri ista. Prema stalnoj dužini i entropiji, u bitovima po slovu, na tekstovima od 100.000 bajtova:</p>
        <table><thead><tr><th>tekst</th><th>različitih bajtova</th><th>stalna</th><th>Hafman</th><th>entropija</th><th>najduži zapis</th><th>čitanje bit po bit</th><th>preko tabele</th></tr></thead><tbody>
        ${lens.map((x) => `<tr><td>${TEXTS[x.text]}</td><td>${x.kinds}</td><td>${x.fixed}</td><td>${d(x.bits, 2)}</td><td>${d(x.entropy, 2)}</td><td>${x.longest}</td><td>${d(x.by_bit, 1)} ns</td><td>${d(x.by_table, 1)} ns</td></tr>`).join("")}</tbody></table>
        <p>Na običnom tekstu je Hafman ${num(Math.round((page.bits / page.entropy - 1) * 1000) / 10)} % iznad entropije, i troši ${num(Math.round((1 - page.bits / 8) * 100))} % manje od 8 bitova po bajtu, ne računajući spisak dužina. Slučajni bajtovi se ne skraćuju. Kad jedno slovo čini 99 %, izlaz je ${r(rare.bits / rare.entropy)} puta veći od entropije. Čitanje preko tabele je na običnom tekstu ${r(page.by_bit / page.by_table)} puta brže${slower.length ? `, ali gubi kod teksta „${TEXTS[slower[0].text]}“: svaki zapis tu ima jedan bit, pa čitanje bit po bit nema šta da ponavlja` : ""}.</p>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Na vodoravnoj osi je broj različitih slova, a ne dužina teksta. Kad se radi sa bajtovima, sve desno od 256 je izmišljeno. Veće azbuke se sreću kad su „slova“ cele reči, ili parovi dužine i razmaka u sažimanju.</p>`],
      ["Kada je ovo uopšte važno", `
        <p>Računanje dužina za jedan blok teksta traje mikrosekunde, a samo pisanje i čitanje bitova mnogo duže. Zato je razlika između gomile i dva reda vidljiva samo kad su blokovi mali i ima ih mnogo. Za jedan veliki tekst je važnije kako se čita, i zato su u poslednjoj tabeli i te brojke.</p>`],
      ["U stvarnom programu", `
        <p>Za sažimanje datoteka se uzima gotova biblioteka, jer ona pre Hafmana nalazi i ponavljanja. Sopstveni Hafman ima smisla za mali, poznat skup znakova sa vrlo različitim učestalostima, i kad zapis treba da se čita od bilo kog poznatog mesta.</p>
        <p>Spajanje dva najmanja radi i van sažimanja. Kad treba spojiti mnogo uređenih datoteka, a spajanje dve košta koliko su obe duge, isti postupak daje <b>najjeftiniji redosled spajanja</b>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Šenon-Fano.</b> Deljenje odozgo nije uvek najbolje, vidi „Dublje“.</li>
        <li><b>Uređivanje po ciframa</b> umesto poređenjem. Prvi korak bi bio linearan, a za 256 slova razlika nije važna. Nije mereno.</li>
        <li><b>Račun u istom nizu.</b> Dužine mogu da se izračunaju bez dodatne memorije, tako što se težine postepeno zamene roditeljima, pa dubinama. Ideja je ista, dva reda, samo gušće zapisana.</li>
        <li><b>Prilagodljivi Hafman</b>, koji stablo menja dok čita. Ne traži brojanje unapred, ali je sporiji i složeniji.</li></ul>`],
    ],
  };

  const rep = (s) => s.replace(/(\S)(\d+)/g, (_, c, n) => c.repeat(Number(n)));
  LC.start({
    title: "Huffman coding", group: "Compression", strict: true,
    summary: "Češća slova dobijaju kraći zapis: dva najređa se spajaju dok ne ostane jedan koren. Prolaz, gomila i dva reda, pa kanonski zapis i čitanje preko tabele.",
    input: {
      fields: [{ id: "text", label: "tekst", size: 34 }],
      presets: [
        { label: "abrakadabra", values: { text: "abrakadabra" } },
        { label: "Sve jednako često", values: { text: "abcdabcd" } },
        { label: "15, 7, 6, 6 i 5 puta", values: { text: rep("a15b7c6d6e5") } },
        { label: "Najdublje stablo (Fibonači)", values: { text: rep("a1b1c2d3e5f8g13h21") } },
        { label: "Sa razmakom", values: { text: "sa svasta za sve sate" } },
        { label: "Dva slova", values: { text: "aaaaaaab" } },
        { label: "Jedno slovo", values: { text: "aaaaa" } },
        { label: "Prazan tekst", values: { text: "" } },
      ],
      parse({ text }) {
        if (text.length > MAX_LEN) throw new Error(`Za prikaz je dozvoljeno najviše ${MAX_LEN} znakova.`);
        if (/[^\x20-\x7ečćžšđČĆŽŠĐ]/.test(text)) throw new Error("Dozvoljena su slova, cifre, razmak i obični znaci.");
        if (new Set(text).size > MAX_K) throw new Error(`Za prikaz je dozvoljeno najviše ${MAX_K} različitih znakova.`);
        return { text };
      },
      random(rnd) {
        const k = 1 + Math.floor(rnd() * MAX_K), power = 1 + rnd() * 2, n = Math.floor(rnd() * 40);
        return { text: Array.from({ length: n }, () => "abcdefgh"[Math.floor(rnd() ** power * k)]).join("") };
      },
      valid({ text }, ans) {
        let list = Object.values([...text].reduce((m, c) => ({ ...m, [c]: (m[c] || 0) + 1 }), {})), sum = list.length === 1 ? list[0] : 0;
        while (list.length > 1) { list.sort((a, b) => a - b); const s = list[0] + list[1]; sum += s; list = [...list.slice(2), s]; }
        return ans === String(sum);
      },
    },
    scenes: [task, scan, heap, queues],
    deep,
    compare,
  });
})();
