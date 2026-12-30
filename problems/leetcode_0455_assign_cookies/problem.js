// Assign Cookies: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const cookies = (n) => `${n} ${plural(n, "kolač", "kolača", "kolača")}`;
  const MAX_N = 8;

  // ---------- račun ----------
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Mesta, od najmanje vrednosti ka najvećoj. */
  const order = (a) => range(0, a.length).sort((p, q) => a[p] - a[q] || p - q);
  /** Najviše parova [dete, kolač], sa kolačima redom po veličini; mesta su iz ulaza. */
  function best(g, s) {
    const G = order(g), pairs = [];
    for (const j of order(s)) if (pairs.length < G.length && g[G[pairs.length]] <= s[j]) pairs.push([G[pairs.length], j]);
    return pairs;
  }
  /** Svako dete redom uzima prvi slobodan kolač koji mu je dovoljan. */
  function firstFit(g, s) {
    const pairs = [], used = new Set();
    g.forEach((need, i) => { const j = s.findIndex((size, k) => !used.has(k) && size >= need); if (j >= 0) { used.add(j); pairs.push([i, j]); } });
    return pairs;
  }

  // ---------- crtanje ----------
  const CW = 74, X0 = 128, YG = 40, YS = 158, H = 36;
  const X = (i) => X0 + i * CW;
  const row = (key, y, name, a, look) => [mark.text(key + "n", 14, y + 23, name, { cls: "label", size: 14 }), ...a.map((o, i) => mark.cell(key + o.id, X(i), y, CW - 12, H, o.v, { size: 17, state: look(o.id, i) }))];
  /** Deca gore, kolači dole, i spojnice datih parova. `G` i `S` su redosledi mesta. */
  function table({ g, s }, G, S, lookG, lookS, pairs, tryPair = null) {
    const line = ([i, j], key, state) => mark.link(key, X(G.indexOf(i)) + 31, YG + H, X(S.indexOf(j)) + 31, YS, { state });
    return [...row("g", YG, "dete traži", G.map((id) => ({ id, v: g[id] })), lookG), ...row("s", YS, "kolač", S.map((id) => ({ id, v: s[id] })), lookS),
      ...pairs.map((p) => line(p, "p" + p[0], "found")), ...(tryPair ? [line(tryPair, "try", "compare")] : []),
      ...(s.length ? [] : [mark.text("none", X0, YS + 23, "nema nijednog", { cls: "label", size: 14 })])];
  }
  const note = (t, o = {}) => mark.text("note", W / 2, YS + H + 44, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  const HEIGHT = YS + H + 66;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najmanji kolač koji je dovoljan", height: HEIGHT,
    lead: "Svako dete ima najmanju veličinu kolača sa kojom je zadovoljno, i dobija najviše jedan. Kolači se ne lome. Koliko dece najviše može da bude zadovoljno?",
    frames({ g, s }) {
      const f = [], m = g.length, n = s.length, B = best(g, s), k = B.length, FF = firstFit(g, s), G0 = range(0, m), S0 = range(0, n);
      f.push({ G: G0, S: S0, pairs: [], note: `dece ${m}, kolača ${n}`, say: `Gore je najmanje što svako dete traži, a dole su veličine kolača. Dete sme da dobije isti toliki ili veći kolač. Višak se ne vraća, i ne donosi ništa.` });
      if (FF.length < k) {
        const waste = FF.find(([i, j]) => s.some((size, q) => q !== j && size >= g[i] && size < s[j]));
        f.push({ G: G0, S: S0, pairs: FF, note: `prvi dovoljan: zadovoljnih ${FF.length}`, say: `Zamka: svako dete, redom, uzme <b>prvi</b> kolač koji mu je dovoljan.${waste ? ` Dete koje traži ${g[waste[0]]} tako dobije kolač ${s[waste[1]]}, iako postoji i manji koji bi mu odgovarao.` : ""} Zadovoljnih je ${FF.length}, a može više.` });
      }
      const G = order(g), S = order(s);
      if (String(G) !== String(G0) || String(S) !== String(S0)) f.push({ G, S, pairs: [], note: "uređeno po veličini", say: `Ko je gde stajao nije važno: važne su samo veličine. Zato oba reda sme da se urede, najskromnije dete i najmanji kolač levo.` });
      if (k) {
        const [i, j] = B[0];
        f.push({ G, S, pairs: [], first: B[0], note: `najmanji dovoljan za ${g[i]} je ${s[j]}`, say: `Najskromnije dete traži ${g[i]}. Najmanji kolač koji mu je dovoljan je ${s[j]}.${s.some((x) => x < g[i]) ? ` Manji od toga nisu ni za koga, jer svi ostali traže bar ${g[i]}.` : ""} Tvrdnja: postoji najbolja raspodela u kojoj dobija baš taj.` });
        const j2 = S.at(-1), other = G.find((x) => x !== i && s[j] >= g[x]);
        if (j2 !== j && other != null) f.push({ G, S, pairs: [[i, j2], [other, j]], first: B[0], note: "neka je najbolja raspodela drugačija", say: `Neka neko kaže da je bolje da ono dobije ${s[j2]}, a da ${s[j]} dobije dete koje traži ${g[other]}. Zameni im kolače: ${s[j]} je dovoljan za ${g[i]}, a ${s[j2]} je veći od ${s[j]}, pa je dovoljan i drugom. Zadovoljnih je isto.` });
      }
      f.push({ G, S, pairs: B, done: true, answer: k, note: `zadovoljnih: ${k}`, say: k ? `Kad se isto ponovi za sledeće dete, dobije se ova raspodela. Zadovoljnih je <b>${k}</b>${k === m ? ", dakle sva deca" : k === n ? ", a kolača više nema" : ", i više ne može"}.` : n ? `Nijedan kolač nije dovoljan ni najskromnijem detetu. Odgovor je <b>0</b>.` : `Kolača nema, i to je dozvoljen ulaz. Odgovor je <b>0</b>.` });
      return f;
    },
    draw(f, input) {
      const kid = new Set(f.pairs.map((p) => p[0])), cookie = new Set(f.pairs.map((p) => p[1]));
      return [...table(input, f.G, f.S, (i) => (f.first?.[0] === i ? "active" : f.done ? (kid.has(i) ? "found" : "dim") : kid.has(i) ? "compare" : "idle"), (j) => (f.first?.[1] === j ? "active" : f.done ? (cookie.has(j) ? "found" : "dim") : cookie.has(j) ? "compare" : "idle"), f.pairs), note(f.note)];
    },
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>g = [1, 2, 3], s = [1, 1]     -> 1   oba kolača odgovaraju samo prvom detetu
g = [1, 2],    s = [1, 2, 3]  -> 2   sva deca su zadovoljna</pre>
        <p>Vraća se samo broj zadovoljnih, a ne ko je šta dobio.</p>`],
      ["Zašto najskromnije dete i najmanji dovoljan kolač", `
        <p>Neka je A dete koje traži najmanje, a K najmanji kolač koji mu je dovoljan. Uzmi bilo koju najbolju raspodelu. U njoj može da bude:</p>
        <ul><li><b>Ni A ni K nisu iskorišćeni.</b> Tada bi mogao da se doda još jedan par, pa raspodela nije bila najbolja.</li>
        <li><b>A ima drugi kolač, a K je slobodan.</b> Daj mu K umesto onog. Broj je isti.</li>
        <li><b>K je kod drugog deteta, a A nema ništa.</b> Daj K detetu A. Broj je isti.</li>
        <li><b>A ima kolač L, a K je kod deteta B.</b> Zameni im. L je dovoljan za A, a K je najmanji takav, pa je L bar toliki koliki i K. Zato je L dovoljan i za B.</li></ul>
        <p>U svakom slučaju postoji najbolja raspodela u kojoj A dobija K. Sad skloni oboje i primeni isto na ostale. To je dokaz zamenom, opisan i na stranici ${concept("pohlepni-izbor", "Greedy")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dece je od 1 do 30.000, a kolača od 0 do 30.000. <b>Kolača dakle ne mora da bude nijedan.</b></li>
        <li>Veličine i prohtevi su od 1 do 2.147.483.647.</li>
        <li>Nijedan spisak nije uređen, i vrednosti smeju da se ponavljaju.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Prvi dovoljan umesto najmanjeg dovoljnog.</b> Potroši veliki kolač na skromno dete, pa zahtevnije ostane bez ičega.</li>
        <li><b>Više kolača jednom detetu.</b> Dva kolača veličine 1 ne zamenjuju jedan veličine 2.</li>
        <li><b>Jednako je dovoljno.</b> Uslov je ${code("s[j] >= g[i]")}, a ne strogo veće.</li></ul>`],
    ],
  };

  // ---------- 1. svaki kolač traži dete ----------
  const each = {
    id: "svaki_kolac", tab: "1. Kolač traži dete", name: "Svaki kolač traži najzahtevnije dete", file: "each_cookie", technique: ["Greedy", "Repeated passes"], title: "Kome je ovaj kolač dovoljan, a traži najviše?", height: HEIGHT,
    time: "O(m · n)", space: "O(1)",
    lead: "Ništa se ne uređuje. Kolači se nude redom kojim su dati. Od dece koja još čekaju, a kojima je kolač dovoljan, dobija ga ono koje traži najviše.",
    pro: "Radi za bilo koji redosled kolača, i bez uređivanja; brzo kad je kolača samo nekoliko", con: "Za svaki kolač se pregledaju sva deca koja čekaju",
    why: [["Prednost", "Kolači smeju da stižu jedan po jedan, a svaka odluka je odmah konačna."], ["Mana", "30.000 dece i 30.000 kolača su stotine miliona poređenja."]],
    frames({ g, s }) {
      const f = [], pairs = [], n = s.length, G = range(0, g.length), S = range(0, n); let told = false, reads = 0;
      f.push({ pairs: [], used: 0, reads, hl: ["let mut waiting = g;"], say: `Sva deca čekaju. Redosled kolača je onakav kakav je dat${n ? "" : ", a ovde ih nema"}.` });
      s.forEach((size, j) => {
        const wait = G.filter((i) => !pairs.some((p) => p[0] === i)), fits = wait.filter((i) => g[i] <= size); reads += wait.length;
        if (!fits.length) { f.push({ pairs: [...pairs], used: j, now: j, wait, fits, reads, hl: [".filter(|&(_, &need)| need <= size);"], say: wait.length ? `Kolač ${size}: svi koji čekaju traže više. Niko ga ne dobija, i neće ni kasnije.` : `Kolač ${size}: niko više ne čeka.` }); return; }
        const i = fits.reduce((p, q) => (g[q] >= g[p] ? q : p));
        pairs.push([i, j]);
        f.push({ pairs: [...pairs], used: j, now: j, wait, fits, got: i, reads, hl: ["if let Some((child, _)) = fits.max_by_key(|&(_, &need)| need) {", "content += 1;"], say: `Kolač ${size} je dovoljan za ${fits.map((x) => g[x]).join(", ")}. Dobija ga dete koje traži <b>${g[i]}</b>${fits.length > 1 ? `, ${told ? "najzahtevnije od njih" : "a ne skromnije: njemu odgovara i manji kolač, pa će se za njega lakše naći drugi"}` : ""}.` });
        if (fits.length > 1) told = true;
      });
      f.push({ pairs, used: n, done: true, reads, answer: pairs.length, hl: ["pub fn find_content_children(g: Vec<i32>, s: Vec<i32>) -> i32 {"], say: `${n ? "Svi kolači su ponuđeni" : "Nema šta da se nudi"}. Zadovoljnih je <b>${pairs.length}</b>, a prohteva je pročitano ${reads}.` });
      return f;
    },
    draw(f, input) {
      const kid = new Set(f.pairs.map((p) => p[0])), cookie = new Set(f.pairs.map((p) => p[1]));
      return [...table(input, range(0, input.g.length), range(0, input.s.length), (i) => (f.got === i ? "active" : kid.has(i) ? "found" : f.done ? "dim" : f.fits?.includes(i) ? "compare" : "idle"), (j) => (f.now === j ? "active" : cookie.has(j) ? "found" : j < f.used ? "ghost" : "idle"), f.pairs), note(`zadovoljnih: ${f.pairs.length}, pročitano prohteva: ${f.reads}`, f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Ako redosled kolača nije poznat unapred, pitanje se okrene: kad ovaj kolač stigne, kome ga dati? Od svih kojima je dovoljan, onome kome će biti <b>najteže naći drugi</b>. To je dete sa najvećim prohtevom.</p>`],
      ["Zašto je tačno za svaki redosled", `
        <p>Neka je K kolač na redu, a A najzahtevnije dete kome je dovoljan. Ako neka najbolja raspodela daje K detetu B, a detetu A neki kolač L, zameni im: K je dovoljan za A po izboru, a L je dovoljan za A, dakle i za B, koje traži manje ili isto. Ako jedno od dvoje nema par, dovoljno je prebaciti K. Broj ostaje isti.</p>
        <p>U dokazu se nigde ne koristi koji je kolač K. Zato je redosled potpuno slobodan.</p>`],
      ["Kad kolač nikome ne odgovara", `<p>Tada je premali za sve koji čekaju. Oni koji su već zadovoljni ga ne trebaju, pa se odbacuje bez štete.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b> za m dece i n kolača: za svaki kolač jedan prolaz kroz decu koja čekaju. <b>Dodatna memorija, O(1)</b>, jer se menja sam spisak ${code("g")}, koji je funkciji ionako predat.</p>`],
      ["Kad je baš ovo dobro", `<p>Kad je kolača samo nekoliko, a dece mnogo. Nekoliko prolaza je tada jeftinije od uređivanja celog spiska dece.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("max-by-key", "max_by_key")} nad praznim iteratorom vraća ${code("None")}, pa ${concept("if-let", "if let")} pokriva i kolač koji nikome ne odgovara.</li>
        <li>${concept("swap-remove", "swap_remove")} na oslobođeno mesto stavi poslednji element, u O(1). Redosled dece nije važan, pa pomeranje ostalih ne treba.</li></ul>`],
    ],
  };

  // ---------- 2. uređena mapa ----------
  const map = {
    id: "mapa", tab: "2. Uređena mapa", name: "Najmanji dovoljan iz uređene mape", file: "smallest_enough", technique: ["Greedy"], title: "Dete traži najmanji kolač od svoje mere naviše", height: HEIGHT,
    time: "O((m + n) log n)", space: "O(n)",
    lead: "Kolači su u uređenoj mapi: veličina, i koliko takvih ima. Svako dete, kojim god redom, uzima najmanji koji mu je dovoljan.",
    pro: "Deca smeju da dolaze jedno po jedno, i odgovor je odmah konačan", con: "Uređena mapa je sporija od uređenog niza, a ovde su svi podaci poznati unapred",
    why: [["Prednost", "Jedino od tri koje je brzo i kad se zahtevi pojavljuju uživo."], ["Mana", "Svako uzimanje traži silazak kroz mapu, a potrošene veličine i brisanje."]],
    frames({ g, s }) {
      const f = [], pairs = [], G = range(0, g.length), S = order(s); let told = false;
      f.push({ pairs: [], hl: ["*left.entry(size).or_insert(0) += 1;"], say: s.length ? `Kolači su upisani u mapu, pa stoje po veličini. ${new Set(s).size < s.length ? "Jednaki su jedan zapis sa brojem komada; na slici je svaki nacrtan posebno. " : ""}Deca ostaju u datom redosledu.` : `Kolača nema, pa je mapa prazna.` });
      g.forEach((need, i) => {
        const free = S.filter((j) => !pairs.some((p) => p[1] === j)), j = free.find((q) => s[q] >= need), skipped = free.filter((q) => s[q] < need);
        if (j == null) { f.push({ pairs: [...pairs], at: i, skipped, hl: ["if let Some((&size, count)) = left.range_mut(need..).next() {"], say: free.length ? `Dete traži ${need}, a najveći preostali kolač je ${s[free.at(-1)]}. Ostaje bez kolača.` : `Dete traži ${need}, a kolača više nema.` }); return; }
        pairs.push([i, j]);
        f.push({ pairs: [...pairs], at: i, got: j, skipped, hl: ["if let Some((&size, count)) = left.range_mut(need..).next() {", "*count -= 1;"], say: `Dete traži ${need}. Prvi u mapi od ${need} naviše je <b>${s[j]}</b>${skipped.length && !told ? `; manji (${skipped.map((q) => s[q]).join(", ")}) se i ne gledaju` : ""}.${told ? "" : " Veći bi takođe odgovarao, ali će možda trebati nekome ko traži više."}` }); told = true;
      });
      f.push({ pairs, done: true, answer: pairs.length, hl: ["pub fn find_content_children(g: Vec<i32>, s: Vec<i32>) -> i32 {"], say: `Sva deca su bila na redu. Zadovoljnih je <b>${pairs.length}</b>. Nije uvek isto dete ostalo bez kolača kao u drugim rešenjima, ali je broj isti.` });
      return f;
    },
    draw(f, input) {
      const kid = new Set(f.pairs.map((p) => p[0])), cookie = new Set(f.pairs.map((p) => p[1]));
      return [...table(input, range(0, input.g.length), order(input.s), (i) => (f.at === i ? "active" : kid.has(i) ? "found" : f.done || (f.at != null && i < f.at) ? "dim" : "idle"), (j) => (f.got === j ? "active" : cookie.has(j) ? "found" : f.skipped?.includes(j) ? "dim" : "idle"), f.pairs), note(`zadovoljnih: ${f.pairs.length}`, f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Ovo je prethodno rešenje gledano sa druge strane. Tamo kolač bira dete, a ovde dete bira kolač, i uzima <b>najmanji dovoljan</b>. Kad su kolači uređeni, taj je prvi od tražene mere naviše, i nalazi se bez prolaska kroz ostale.</p>`],
      ["Zašto je tačno za svaki redosled dece", `
        <p>Neka dete A bira, i neka je K najmanji kolač koji mu je dovoljan. Ako najbolja raspodela daje A neki veći kolač L, a K daje detetu B, zameni im: L je veći od K, pa je dovoljan i za B. Ako B ne postoji, A samo pređe na K.</p>
        <p>Ako u toj raspodeli A nema ništa, a K je kod B, daj K detetu A. Zadovoljnih je isto toliko. Zato dete koje može da dobije kolač sme odmah da ga dobije.</p>`],
      ["Ko ostaje bez kolača", `<p>Broj zadovoljnih je uvek isti, ali ne i ko su oni. Kad deca biraju po redu dolaska, prvo može da uzme kolač koji bi u uređenom prolazu pripao skromnijem. Zadatak traži samo broj, pa to nije greška.</p>`],
      ["Složenost", `<p><b>Vreme, O((m + n) log n)</b>: n upisa u mapu i m pretraga sa brisanjem. <b>Memorija, O(n)</b> za mapu, najviše jedan zapis po kolaču.</p>`],
      ["Zamka", `<p>Kad broj komada padne na nulu, zapis mora da se obriše. Inače ga pretraga nađe i sledeći put, pa se isti kolač podeli dvaput, a u debug izdanju oduzimanje od nule prekine program.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("range_mut(need..).next()")} daje prvi zapis čiji je ključ bar ${code("need")}, i dozvolu da mu se menja broj. Vidi ${concept("btreemap", "BTreeMap")}.</li>
        <li>Obrazac ${code("Some((&size, count))")} kopira ključ. Zato mapa više nije pozajmljena kad dođe red na ${code("left.remove(&size)")}.</li></ul>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const two = {
    id: "dva_pokazivaca", tab: "3. Dva pokazivača", name: "Uredi oba, pa dva pokazivača", file: "two_pointers", best: true, technique: ["Greedy", "Quickselect", "Sorting", "Two pointers"], title: "Najmanji kolač se nudi najskromnijem detetu", height: HEIGHT,
    time: "O(m + n log n)", space: "O(log n)",
    lead: "Ako je dece više nego kolača, najzahtevnija se odmah odvoje. Oba spiska se urede. Kolači idu od najmanjeg, a na redu je uvek najskromnije nezadovoljeno dete. Ako mu je kolač dovoljan, dobija ga; ako nije, kolač ne treba nikome.",
    pro: "Posle uređivanja jedno poređenje po kolaču, bez ijedne dodatne strukture", con: "Traži da su svi kolači i sva deca poznati unapred",
    why: [["Zašto ovo", "Najkraće je, ne pravi ništa pored ulaza, a kad je kolača malo, uređuje samo onoliko dece koliko ima kolača."], ["Kada ne", "Kad zahtevi stižu uživo: tada je bolja uređena mapa."]],
    frames({ g, s }) {
      const f = [], pairs = [], G = order(g).slice(0, s.length), S = order(s), cut = order(g).slice(s.length); let told = false;
      if (cut.length) f.push({ pairs: [], used: 0, raw: true, hl: ["g.select_nth_unstable(s.len());", "g.truncate(s.len());"], say: s.length ? `Dece je ${g.length}, a kolača ${s.length}. Više od ${s.length} ${plural(s.length, "deteta", "dece", "dece")} ionako ne može da bude zadovoljno, pa ${plural(cut.length, "otpada najzahtevnije", "otpadaju najzahtevnija", "otpadaju najzahtevnija")}: ${cut.map((i) => g[i]).join(", ")}. Za to ne treba uređivanje, nego samo podela na manje i veće.` : `Kolača nema, pa otpadaju sva deca.` });
      if (s.length) f.push({ pairs: [], used: 0, hl: ["g.sort_unstable();", "s.sort_unstable();"], say: `Oba reda su uređena, od najmanjeg. Na redu je dete koje traži ${g[G[0]]}, i kolač ${s[S[0]]}.` });
      for (const [q, j] of S.entries()) {
        const i = G[pairs.length];
        if (i == null) { f.push({ pairs: [...pairs], used: q, now: j, over: true, hl: ["None => break,"], say: `Kolač ${s[j]}: sva deca su već zadovoljna, pa se staje. Višak kolača ne treba nikome.` }); break; }
        if (g[i] <= s[j]) { pairs.push([i, j]); f.push({ pairs: [...pairs], used: q, now: j, kid: i, hl: ["Some(&need) if need <= size => content += 1,"], say: `Kolač ${s[j]} je dovoljan za dete koje traži ${g[i]}. ${told ? "" : "To je najmanji takav, jer su svi manji već ponuđeni. "}Oba pokazivača idu dalje.` }); told = true; }
        else f.push({ pairs: [...pairs], used: q, now: j, kid: i, small: true, hl: ["Some(_) => {}"], say: `Kolač ${s[j]} je premali za dete koje traži ${g[i]}, a sva deca iza njega traže bar toliko. Kolač se preskače, a dete ostaje na redu.` });
      }
      f.push({ pairs, used: s.length, done: true, answer: pairs.length, hl: ["content as i32"], say: `Zadovoljnih je <b>${pairs.length}</b>. Isti broj je i mesto na kom je stao pokazivač na decu, pa poseban brojač nije ni trebao.` });
      return f;
    },
    draw(f, input) {
      const kid = new Set(f.pairs.map((p) => p[0])), cookie = new Set(f.pairs.map((p) => p[1])), all = order(input.g), G = f.raw ? range(0, all.length) : all, S = f.raw ? range(0, input.s.length) : order(input.s), cut = all.slice(input.s.length);
      return [...table(input, G, S, (i) => (cut.includes(i) ? "ghost" : f.raw ? "compare" : f.kid === i ? (f.small ? "compare" : "active") : kid.has(i) ? "found" : f.done ? "dim" : "idle"), (j, q) => (f.now === j ? (f.over ? "compare" : "active") : cookie.has(j) ? "found" : q < f.used ? "ghost" : "idle"), f.pairs), note(`zadovoljnih: ${f.pairs.length}`, f.done ? {} : { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `<p>Dokaz uz zadatak kaže: najskromnijem detetu najmanji kolač koji mu je dovoljan. Kad su oba spiska uređena, oboje su uvek na početku onoga što je ostalo, pa se ništa ne traži. To su ${concept("dva-pokazivaca", "dva pokazivača")}, svaki u svom nizu.</p>`],
      ["Zašto se preskočen kolač ne vraća", `<p>Kolač je premali za dete na redu. Ono traži najmanje od svih koji čekaju, pa kolač nije dovoljan nikome. Oni pre njega su već zadovoljni.</p>`],
      ["Zašto se dete ne preskače", `<p>Dok kolača ima, sledeći je veći ili jednak, pa dete na redu još može da dobije svoj. Preskočiti ga i dati kolač zahtevnijem ne donosi ništa: kolač dovoljan zahtevnijem dovoljan je i njemu.</p>`],
      ["Zašto višak dece sme odmah da otpadne", `<p>Sa n kolača zadovoljnih je najviše n. Ako ih je u nekoj raspodeli k, istih k kolača zadovoljava i k najskromnijih: najmanji kolač ide najskromnijem, i tako redom. Zato je dovoljno gledati n najskromnijih. Njih izdvaja ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")} u O(m), bez uređivanja ostalih.</p>`],
      ["Može i sa druge strane", `<p>Isto se dobija od najvećeg: najveći kolač se nudi najzahtevnijem detetu, a ako mu nije dovoljan, preskače se <b>dete</b>. To je slika u ogledalu, iste složenosti, pa nema svoju scenu.</p>`],
      ["Složenost", `<p><b>Vreme, O(m + n log n)</b> za m dece i n kolača: podela u O(m), pa uređivanje najviše n dece i n kolača. Prolaz je linearan. Uređuje se u samom ulazu, pa je <b>dodatna memorija O(log n)</b>, koliko traži rekurzija unutar uređivanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("select_nth_unstable(k)")} stavi na mesto k broj koji bi tu stajao i posle uređivanja, manje ili jednake levo, a veće ili jednake desno. Mesto mora da postoji, zato stoji uslov da je dece više.</li>
        <li>${code("g.get(content)")} vraća ${code("None")} kad dece više nema. Tako jedan ${code("match")} pokriva sva tri slučaja, bez indeksa van niza.</li>
        <li>${concept("match-sa-uslovom", "Uslov u grani")} odvaja dovoljan kolač od premalog.</li>
        <li>Parametri su ${code("mut g")} i ${code("mut s")}: funkcija je vlasnik oba niza, pa sme da ih uredi bez kopije.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 455, title: "Assign Cookies", difficulty: "Lako", url: "https://leetcode.com/problems/assign-cookies/",
    meta: {
      date: "2026-12-30",
      card: "najmanji-dovoljan",
      summary: "Najveći broj dece koja mogu da dobiju kolač bar onoliki koliki traže.",
      topics: ["Array", "Greedy", "Sorting"],
      techniques: ["Greedy", "Quickselect", "Repeated passes", "Sorting", "Two pointers"],
      structures: ["BTreeMap", "Vec"],
      rust: ["if let", "match guards", "max_by_key", "swap_remove"],
    },
    input: {
      fields: [{ id: "g", label: "deca, g", size: 26 }, { id: "s", label: "kolači, s", size: 26 }],
      presets: [
        { label: "Prvi dovoljan nije dobar", values: { g: "5, 2, 7, 3, 9, 4", s: "8, 5, 1, 4, 3" } },
        { label: "LeetCode 1", values: { g: "1, 2, 3", s: "1, 1" } },
        { label: "LeetCode 2: kolača više", values: { g: "1, 2", s: "1, 2, 3" } },
        { label: "Jednaki prohtevi i kolači", values: { g: "3, 3, 5, 3", s: "3, 2, 5, 3" } },
        { label: "Svi premali", values: { g: "6, 8, 7", s: "5, 2, 4" } },
        { label: "Bez kolača", values: { g: "2, 1", s: "" } },
      ],
      parse(q) {
        const read = (text, name, least) => {
          const items = text.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean);
          if (items.length < least || items.length > MAX_N) throw new Error(`${name}: za prikaz treba od ${least} do ${MAX_N} brojeva.`);
          if (items.some((t) => !/^\d{1,3}$/.test(t) || +t < 1)) throw new Error(`${name}: za prikaz su celi brojevi od 1 do 999.`);
          return items.map(Number);
        };
        return { g: read(q.g, "deca", 1), s: read(q.s, "kolači", 0) };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), top = 1 + r(12), take = (n) => Array.from({ length: n }, () => 1 + r(top));
        return { g: take(1 + r(MAX_N)), s: take(r(MAX_N + 1)) };
      },
      /** Nezavisno od scena: Holov uslov, preko svih granica „traže bar x“. */
      valid: ({ g, s }, ans) => ans === g.length - Math.max(0, ...g.map((x) => g.filter((y) => y >= x).length - s.filter((y) => y >= x).length)),
    },
    scenes: [task, each, map, two],
    compare: {
      nLabel: "broj dece",
      layouts: [["random", "kolača koliko i dece"], ["sorted", "isto, već uređeno"], ["few", "samo četiri kolača"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 11 merenja (kolač traži dete za n = 10.000 i 30.000 tri), <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge brojeve, iz celog dozvoljenog opsega. U vreme ulazi i oslobađanje ulaza, jednako za sva rešenja. „Kolač traži dete“ za 30.000 dece i isto toliko kolača nije mereno.",
      verdictTitle: "Izabrano: dva pokazivača posle uređivanja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n);
        const t = (q) => (q < 1e3 ? `${num(Math.round(q))} ns` : q < 1e6 ? `${num(Math.round(q / 100) / 10)} µs` : `${num(Math.round(q / 1e5) / 10)} ms`);
        const N = 30000, r = at("random", N), o = at("sorted", N), few = at("few", N), mid = at("random", 10000);
        const names = { each_cookie: "kolač traži dete", smallest_enough: "uređena mapa" }, kinds = { random: "kolača koliko i dece", sorted: "već uređeno", few: "samo četiri kolača" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).map((c) => [k, c, bench[k].filter((b) => b[c] != null && b[c] < b.two_pointers * 0.9)])).filter(([, , rs]) => rs.length)
          .map(([k, c, rs]) => { const w = rs.reduce((p, q) => (q[c] / q.two_pointers < p[c] / p.two_pointers ? q : p)); return `${names[c]}, ${kinds[k]}, za n = ${rs.map((b) => num(b.n)).join(", ")}${rs.length > 1 ? `, a najviše za ${num(w.n)}` : ""}: ${t(w[c])} prema ${t(w.two_pointers)}`; });
        return `<p>Najbolja složenost od tri, uz uređivanje u samom ulazu. Za ${num(N)} dece i isto toliko kolača mu treba ${t(r.two_pointers)}, a kad je sve već uređeno ${t(o.two_pointers)}.</p>
        <ul><li><b>Zašto ne kolač traži dete:</b> za ${num(10000)} dece i kolača ${t(mid.each_cookie)} prema ${t(mid.two_pointers)}. Kad su kolača samo četiri, dovoljna su mu četiri prolaza: za ${num(N)} dece ${t(few.each_cookie)} prema ${t(few.two_pointers)}.</li>
        <li><b>Zašto ne uređena mapa:</b> za ${num(N)} ${t(r.smallest_enough)} prema ${t(r.two_pointers)}. Sa samo četiri kolača ${t(few.smallest_enough)} prema ${t(few.two_pointers)}. Vredi kad zahtevi stižu uživo, a ovde su svi poznati.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Ko bira, i šta mora da bude uređeno", `
          <table><thead><tr><th>rešenje</th><th>ko bira</th><th>pravilo</th><th>uređeno je</th></tr></thead><tbody>
          <tr><td>kolač traži dete</td><td>kolač, bilo kojim redom</td><td>najzahtevnije kome je dovoljan</td><td>ništa</td></tr>
          <tr><td>uređena mapa</td><td>dete, bilo kojim redom</td><td>najmanji dovoljan</td><td>kolači</td></tr>
          <tr><td>dva pokazivača</td><td>oba, od najmanjeg</td><td>najmanji najskromnijem</td><td>oboje</td></tr></tbody></table>
          <p>Kad jedna strana dolazi po veličini, pravilo za drugu postane trivijalno. Kad ne dolazi, mora pažljivije da bira.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Obe strane poznate unapred:</b> dva pokazivača.</li>
          <li><b>Zahtevi stižu jedan po jedan</b> (gosti i stolovi, poslovi i serveri): uređena mapa.</li>
          <li><b>Stvari stižu jedna po jedna, a zahtevi čekaju:</b> kolač traži dete, a ako ih je mnogo, zahtevi idu u uređenu mapu.</li></ul>`],
        ["Srodni zadaci", `
          <p>Pohlepni izbor posle uređivanja, sa istom vrstom dokaza, je i u zadatku ${problem("0435", "non_overlapping_intervals", "", "Non-overlapping Intervals")}. Dva pokazivača u dva uređena niza su i u zadatku ${problem("0088", "merge_sorted_array", "", "Merge Sorted Array")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brojanje po veličini.</b> Kad bi veličine bile do nekoliko hiljada, umesto uređivanja bi bila dovoljna dva niza brojača. Ovde idu do preko dve milijarde, pa bi svaki imao toliko mesta.</li>
          <li><b>Od najvećeg ka najmanjem.</b> Slika u ogledalu izabranog rešenja.</li>
          <li><b>Opšte uparivanje u grafu.</b> Našlo bi najveći broj parova za bilo kakav uslov „ovo odgovara ovome“. Ovde je uslov uređen po veličini, pa je dovoljan pohlepni izbor.</li></ul>`],
      ],
    },
  });
})();
