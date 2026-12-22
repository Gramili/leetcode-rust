// Shortest Word Distance: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 12;

  // ---------- račun ----------
  const placesOf = (words, w) => range(words.length).filter((i) => words[i] === w);
  const nearest = (words, a, b) => {
    let best = null;
    for (const i of placesOf(words, a)) for (const j of placesOf(words, b)) if (!best || Math.abs(i - j) < best.d) best = { d: Math.abs(i - j), i, j };
    return best;
  };

  // ---------- crtanje ----------
  const cw = (n) => Math.min(88, Math.floor((W - 32) / n));
  const X = (i, n) => (W - n * cw(n)) / 2 + i * cw(n) + 2, mid = (i, n) => X(i, n) + (cw(n) - 4) / 2;
  const fit = (words) => Math.min(16, Math.floor(((cw(words.length) - 10) / (Math.max(...words.map((w) => w.length)) * 0.6)) * 2) / 2);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const ROW = 84;
  /** Spisak reči sa mestima ispod. */
  const wordRow = (words, look) => words.flatMap((w, i) => [mark.cell("w" + i, X(i, words.length), ROW, cw(words.length) - 4, 40, w, { size: fit(words), state: look(i) }), label("ix" + i, mid(i, words.length), ROW + 58, i, { anchor: "middle", size: 12 })]);
  const bow = (key, i, j, n, state) => mark.arc(key, mid(i, n), mid(j, n), ROW - 4, { state, lift: 34 });
  /** Kutije sa natpisom iznad: [ključ, natpis, vrednost, stanje]. */
  const boxes = (y, list, w = 170) => list.flatMap(([key, t, v, state], k) => {
    const x = (W - list.length * (w + 20) + 20) / 2 + k * (w + 20);
    return [label(key + "l", x + w / 2, y - 8, t, { anchor: "middle" }), mark.cell(key, x, y, w, 40, v == null ? "nema" : String(v), { size: 18, state: v == null ? "ghost" : state ?? "idle" })];
  });
  const kind = (words, a, b) => (i) => (words[i] === a ? "active" : words[i] === b ? "compare" : "idle");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve najbliže pojave", height: 210,
    lead: "Dat je spisak reči i dve <b>različite</b> reči iz njega. Svaka sme da se pojavi više puta. Traži se najmanje rastojanje između neke pojave prve i neke pojave druge.",
    frames({ words, a, b }) {
      const f = [], A = placesOf(words, a), B = placesOf(words, b), best = nearest(words, a, b), first = Math.abs(A[0] - B[0]);
      f.push({ show: 0, say: `Spisak ima ${words.length} ${plural(words.length, "reč", "reči", "reči")}. Rastojanje dve reči je razlika njihovih mesta, pa su susedne na rastojanju 1.` });
      f.push({ show: 1, say: `Prva tražena reč, ${code(a)}, stoji na ${A.length === 1 ? "mestu" : "mestima"} ${A.join(", ")}.` });
      f.push({ show: 2, say: `Druga, ${code(b)}, stoji na ${B.length === 1 ? "mestu" : "mestima"} ${B.join(", ")}. Broj parova za poređenje je ${A.length} · ${B.length} = ${A.length * B.length}.` });
      f.push({ show: 2, pair: [A[0], B[0]], state: "compare", say: `Prva pojava jedne i prva pojava druge: mesta ${A[0]} i ${B[0]}, rastojanje ${first}. ${first > best.d ? "To <b>nije</b> odgovor. Neka kasnija pojava može da bude mnogo bliža, pa traženje prve pojave svake reči ne rešava zadatak." : A.length * B.length === 1 ? "Par je samo jedan, pa je to i najmanje." : "Ovde je to i najmanje, ali samo slučajno: to se ne zna dok se ne pogledaju i ostale pojave."}` });
      f.push({ show: 2, pair: [best.i, best.j], state: "found", answer: best.d, say: `Najbliže su na mestima ${best.i} i ${best.j}. Odgovor je <b>${best.d}</b>. Redosled reči nije bitan: računa se i kad druga stoji ispred prve.` });
      return f;
    },
    draw(f, { words, a, b }) {
      const n = words.length, m = wordRow(words, (i) => (f.pair ? (f.pair.includes(i) ? f.state : kind(words, a, b)(i) === "idle" ? "idle" : "seen") : (f.show > 0 && words[i] === a) || (f.show > 1 && words[i] === b) ? kind(words, a, b)(i) : "idle"));
      if (f.pair) m.push(bow("p", ...f.pair, n, f.state));
      m.push(mark.text("t", W / 2, 186, f.pair ? `|${f.pair[0]} − ${f.pair[1]}| = ${Math.abs(f.pair[0] - f.pair[1])}` : `traže se: ${a}, ${b}`, { anchor: "middle", cls: "strong", size: 18 }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za spisak ${code('["practice", "makes", "perfect", "coding", "makes"]')} i reči <code>coding</code> i <code>practice</code> odgovor je 3, jer stoje na mestima 3 i 0. Za <code>makes</code> i <code>coding</code> odgovor je 1: reč <code>makes</code> postoji na mestima 1 i 4, a bliža je ona na mestu 4.</p>
        <p>Zadatak je na LeetCode-u zaključan (premium), pa su tekst i ograničenja ovde po sećanju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Spisak ima od 2 do 30.000 reči, a svaka od 1 do 10 malih slova.</li>
        <li><b>Obe reči postoje u spisku.</b> Zato odgovor uvek postoji.</li>
        <li><b>Reči su različite.</b> Na tome počiva grana <code>else if</code> u izabranom rešenju. Šta se pokvari kad to ne važi, pokazuje <a href="../leetcode_0245_shortest_word_distance_3/index.html">Shortest Word Distance III</a>.</li></ul>`],
      ["Ključno zapažanje", `
        <p>Najbliži par nema nijednu od dve tražene reči između sebe. Kad bi je imao, ona bi sa jednim od krajeva pravila još bliži par. Zato je za svaku pojavu dovoljno znati <b>poslednju</b> pojavu druge reči pre nje. Sve ranije su dalje.</p>`],
      ["Zamka: prva pojava", `
        <p>Primamljivo je naći prvu pojavu jedne, prvu pojavu druge, i oduzeti. Ili, malo opreznije, od prve pojave jedne tražiti najbližu drugu. Oba postupka gledaju samo deo parova. U početnom primeru prvi par daje 4, a odgovor je 2.</p>`],
      ["Isti spisak, mnogo pitanja", `
        <p>Ovde je pitanje samo jedno. Kad ih za isti spisak ima na hiljade, isplati se prvo zapisati gde je koja reč. To je <a href="../leetcode_0244_shortest_word_distance_2/index.html">Shortest Word Distance II</a>.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Svaka pojava prve sa svakom pojavom druge", height: 270,
    time: "O(n²)", space: "O(1)",
    lead: "Kad se nađe prva reč, ceo spisak se pročita ispočetka i traži se druga. Najmanja razlika mesta se pamti.",
    pro: "Doslovno ono što zadatak kaže; za retke reči nije ni sporo", con: "Kad su obe reči česte, broj parova raste sa kvadratom",
    why: [["Prednost", "Nema šta da se dokazuje: svi parovi su pregledani."], ["Mana", "Druga reč se traži iznova za svaku pojavu prve, a stoji uvek na istim mestima."]],
    frames({ words, a, b }) {
      const f = [], n = words.length, B = placesOf(words, b);
      let best = null, read = 0;
      f.push({ best, read, hl: ["let mut best = usize::MAX;"], say: `Nijedan par još nije viđen, pa je ${code("best")} na početku najveći mogući broj.` });
      placesOf(words, a).forEach((i, k) => {
        read += (k ? i - placesOf(words, a)[k - 1] : i + 1);
        f.push({ i, best, read, hl: ["for (j, second) in words_dict.iter().enumerate()"], say: k === 0 ? `${code(a)} je na mestu ${i}. Za nju kreće nov prolaz, od početka spiska, jer ${code(b)} sme da stoji i <b>levo</b> od nje.` : `Sledeća pojava, mesto ${i}. I za nju se ceo spisak čita ispočetka, iako su mesta reči ${code(b)} već jednom nađena.` });
        read += n;
        B.forEach((j) => { const d = Math.abs(i - j), better = best == null || d < best; if (better) best = d; f.push({ i, j, best, read, better, hl: ["best = best.min(i.abs_diff(j));"], say: `Mesta ${i} i ${j}: rastojanje ${d}. ${better ? "Najmanje do sada." : `Ne popravlja ${best}.`}` }); });
      });
      read += n - 1 - placesOf(words, a).at(-1);
      f.push({ best, read, done: true, answer: best, hl: ["best as i32"], say: `Odgovor je <b>${best}</b>. Ukupno je pročitano ${read} reči, a spisak ih ima ${n}.` });
      return f;
    },
    draw(f, { words, a, b }) {
      const n = words.length, m = wordRow(words, (i) => (i === f.i ? "active" : i === f.j ? (f.better ? "found" : "compare") : f.done && (words[i] === a || words[i] === b) ? "seen" : "idle"));
      if (f.j != null) m.push(bow("p", f.i, f.j, n, f.better ? "found" : "compare"));
      return [...m, ...boxes(200, [["best", "best", f.best, f.done || f.better ? "found" : "idle"], ["read", "pročitano reči", f.read, "seen"]])];
    },
    article: [
      ["Ideja", `<p>Dve petlje, kao u svakoj ${concept("gruba-sila", "gruboj sili")} nad parovima. Spoljna traži prvu reč. Unutrašnja se pokreće samo kad je nađena, pa se za ostale mesta ne gubi vreme.</p>`],
      ["Zašto je tačno", `<p>Svaki par (pojava prve, pojava druge) bude upoređen tačno jednom. Pošto su reči različite, <code>i</code> i <code>j</code> ne mogu da budu isto mesto, pa se rastojanje 0 nikad ne pojavi.</p>`],
      ["Zamka: samo udesno", `<p>Česta prečica je unutrašnja petlja od <code>i + 1</code>, kao kod parova u kojima redosled nije važan. Ovde bi to bila greška: unutrašnja petlja traži samo <b>drugu</b> reč, pa bi parovi u kojima je druga ispred prve ostali nepregledani.</p>`],
      ["Složenost", `<p>Ako se prva reč pojavljuje p puta, pročita se n + p · n reči. Kad je p mali broj, to je O(n). Kad je p srazmerno n, <b>vreme je O(n²)</b>: za 30.000 reči, od kojih je pola jedna a pola druga, to je oko 450 miliona poređenja. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${concept("abs-diff", "abs_diff")} računa rastojanje dva <code>usize</code> bez obzira na to koji je veći. Obično oduzimanje bi za <code>i &lt; j</code> prekinulo program.</li>
        <li><code>*first != word1</code> poredi <code>String</code> sa <code>String</code>: prvo dužine, pa tek onda slova. Zato je većina poređenja gotova odmah.</li></ul>`],
    ],
  };

  // ---------- 2. dva spiska ----------
  const lists = {
    id: "dva_spiska", tab: "2. Dva spiska mesta", name: "Dva spiska mesta", file: "two_lists", technique: ["Two pointers"], title: "Izdvoji mesta, pa hodaj kroz oba spiska", height: 410,
    time: "O(n)", space: "O(n)",
    lead: "Jednim čitanjem se izdvoje mesta prve reči, a drugim mesta druge. Oba spiska su uređena, pa najmanju razliku nalaze dva pokazivača: uvek se pomera onaj na manjem mestu.",
    pro: "Razdvaja traženje reči od računanja; spiskovi mogu da se sačuvaju za sledeće pitanje", con: "Dva čitanja spiska i dodatna memorija, a za jedno pitanje to nije potrebno",
    why: [["Prednost", "Drugi deo radi za bilo koja dva uređena niza, ne samo za mesta reči."], ["Mana", "Mesta se prvo zapišu, pa pročitaju, a svako je potrebno samo jednom."]],
    frames({ words, a, b }) {
      const f = [], A = placesOf(words, a), B = placesOf(words, b);
      let i = 0, j = 0, best = null, step = 0;
      f.push({ a: 0, b: 0, best, hl: ["let places = |wanted: &str| -> Vec<usize>"], say: `Zatvorenje ${code("places")} za zadatu reč vraća sva njena mesta. Biće pozvano dvaput.` });
      f.push({ a: 1, b: 0, best, hl: ["let (a, b) = (places(&word1), places(&word2));"], say: `Reč ${code(a)}: ${A.length === 1 ? "mesto" : "mesta"} ${A.join(", ")}. Spisak se čita sleva nadesno, pa su mesta odmah uređena i ne moraju da se sortiraju.` });
      f.push({ a: 1, b: 1, best, i, j, start: true, hl: ["let (mut i, mut j) = (0, 0);"], say: `Reč ${code(b)}: ${B.length === 1 ? "mesto" : "mesta"} ${B.join(", ")}. Reči više nisu potrebne, ostali su samo brojevi. Oba pokazivača kreću od početka.` });
      while (i < A.length && j < B.length) {
        const d = Math.abs(A[i] - B[j]), better = best == null || d < best, left = A[i] < B[j];
        if (better) best = d;
        const why = step++ === 0 ? ` Manje mesto je ${left ? A[i] : B[j]}, i ono se napušta: sva ostala mesta u drugom spisku su još dalje desno, pa sa njim boljeg para nema.` : ` Napušta se manje, ${left ? A[i] : B[j]}.`;
        f.push({ a: 1, b: 1, i, j, best, better, hl: ["best = best.min(a[i].abs_diff(b[j]));", left ? "i += 1;" : "j += 1;"], say: `|${A[i]} − ${B[j]}| = ${d}. ${better ? "Najmanje do sada." : `Ne popravlja ${best}.`}${why}` });
        if (left) i++; else j++;
      }
      f.push({ a: 1, b: 1, i, j, best, done: true, answer: best, hl: ["best as i32"], say: `${i === A.length ? "Gornji" : "Donji"} spisak je potrošen, pa novih parova nema. Odgovor je <b>${best}</b>. Poređenja mesta je bilo ${step}, a svih parova ima ${A.length * B.length}.` });
      return f;
    },
    draw(f, { words, a, b }) {
      const A = placesOf(words, a), B = placesOf(words, b), at = f.done || f.start || f.j == null ? [] : [A[f.i], B[f.j]];
      const m = wordRow(words, (k) => (at.includes(k) ? (f.better ? "found" : kind(words, a, b)(k)) : (f.a && words[k] === a) || (f.b && words[k] === b) ? "seen" : "idle"));
      if (at.length) m.push(bow("p", at[0], at[1], words.length, f.better ? "found" : "compare"));
      const list = (key, y, name, items, on, cur) => [label(key + "l", 60, y - 8, name), ...(on ? items.map((v, k) => mark.cell(key + k, 60 + k * 50, y, 46, 38, v, { size: 17, state: f.done ? "seen" : k < cur ? "dim" : k === cur ? (f.better ? "found" : key === "a" ? "active" : "compare") : "idle" })) : [mark.cell(key + "e", 60, y, 46, 38, "", { state: "ghost" })])];
      m.push(...list("a", 186, `a: mesta reči ${a}`, A, f.a, f.i ?? -1), ...list("b", 262, `b: mesta reči ${b}`, B, f.b, f.j ?? -1));
      return [...m, ...boxes(346, [["best", "best", f.best, f.done || f.better ? "found" : "idle"]])];
    },
    article: [
      ["Ideja", `<p>Kad se reči jednom zamene svojim mestima, zadatak više nije o rečima. Data su dva uređena niza brojeva, i traže se jedan iz prvog i jedan iz drugog koji su najbliži. To je hod kao kod ${concept("spajanje-sortiranih-nizova", "spajanja sortiranih nizova")}, samo što se ništa ne spaja, nego se u svakom koraku meri razlika.</p>`],
      ["Zašto je tačno", `<p>Neka je <code>a[i]</code> manje od <code>b[j]</code>. Svi sledeći članovi niza <code>b</code> su veći od <code>b[j]</code>, dakle još dalje od <code>a[i]</code>. Raniji članovi niza <code>b</code> su već napušteni, a sa njima je <code>a[i]</code> ili upoređeno, ili su bili dalje. Zato <code>a[i]</code> sme da se napusti bez gubitka. Obrnut slučaj je isti. Vidi ${concept("dva-pokazivaca", "Dva pokazivača")}.</p>`],
      ["Zamka: pomeriti pogrešan", `<p>Ako bi se pomerio onaj na <b>većem</b> mestu, razlika bi samo rasla, a preskočio bi se par koji je tek dolazio. Pravilo je lako zapamtiti: onaj ko zaostaje, taj ide.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: dva čitanja spiska, pa najviše onoliko koraka koliko mesta ima ukupno. <b>Memorija, O(n)</b> u najgorem slučaju, kad je svaka reč jedna od dve tražene: za 30.000 reči oko 240 KB.</p>`],
      ["Kada je ovo bolje", `<p>Kad pitanja ima više. Spisak mesta jedne reči zavisi samo od nje, pa može jednom da se napravi i posle samo čita. Baš to radi <a href="../leetcode_0244_shortest_word_distance_2/index.html#dva_pokazivaca">zadatak 244</a>.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("enumerate", "enumerate")} daje mesto uz reč, <code>filter</code> zadrži traženu, a <code>map</code> ostavi samo mesto.</li>
        <li><code>-&gt; Vec&lt;usize&gt;</code> stoji uz zatvorenje zato što <code>collect</code> mora da zna šta pravi. Telo zatvorenja sa navedenim tipom mora da bude u vitičastim zagradama.</li></ul>`],
    ],
  };

  // ---------- 3. jedan prolaz ----------
  const onePass = {
    id: "jedan_prolaz", tab: "3. Jedan prolaz", name: "Jedan prolaz", file: "one_pass", best: true, technique: ["Two pointers"], title: "Za svaku reč pamti samo poslednje mesto", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Spisak se čita jednom. Kad naiđe jedna od dve reči, zapiše se njeno mesto i odmah izmeri rastojanje do poslednje pojave druge.",
    pro: "Jedno čitanje i dva zapamćena mesta; radi i kad reči stižu jedna po jedna", con: "Za sledeće pitanje mora sve ispočetka",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, i najmanje vreme na svim merenim ulazima sa ove stranice."], ["Ključ", "Najbliža pojava sa leve strane je uvek poslednja viđena."]],
    frames({ words, a, b }) {
      const f = [];
      let l1 = null, l2 = null, best = null, skipped = false, waited = false;
      f.push({ l1, l2, best, hl: ["let (mut last1, mut last2) = (None, None);"], say: `Nijedna od dve reči još nije viđena, pa su oba mesta ${code("None")}. Broj 0 ovde ne bi valjao: to je pravo mesto u spisku.` });
      words.forEach((w, i) => {
        if (w !== a && w !== b) { f.push({ at: i, l1, l2, best, hl: ["continue;"], say: skipped ? `${code(w)} se preskače.` : `${code(w)} nije nijedna od dve tražene reči. Ne menja se ništa.` }); skipped = true; return; }
        const one = w === a, old = one ? l1 : l2;
        if (one) l1 = i; else l2 = i;
        const other = one ? l2 : l1, set = one ? "last1 = Some(i);" : "last2 = Some(i);";
        const kept = old == null ? "" : ` Ranije mesto ${old} se zaboravlja: sve što dolazi je desno, i biće bliže mestu ${i}.`;
        if (other == null) { f.push({ at: i, l1, l2, best, hl: [set], say: `${code(w)} je na mestu ${i}.${kept}${waited ? "" : " Druga reč još nije viđena, pa rastojanja nema."}` }); waited = true; return; }
        const d = i - other, better = best == null || d < best;
        if (better) best = d;
        f.push({ at: i, other, l1, l2, best, better, hl: [set, "best = best.min(a.abs_diff(b));"], say: `${code(w)} je na mestu ${i}, a poslednja ${code(one ? b : a)} na mestu ${other}: rastojanje ${d}. ${better ? "Najmanje do sada." : `Ne popravlja ${best}.`}${kept}` });
      });
      f.push({ l1, l2, best, done: true, answer: best, hl: ["best as i32"], say: `Odgovor je <b>${best}</b>. Svaka od ${words.length} reči je pročitana jednom.` });
      return f;
    },
    draw(f, { words, a, b }) {
      const m = wordRow(words, (i) => (i === f.at ? (f.better ? "found" : kind(words, a, b)(i) === "idle" ? "ghost" : kind(words, a, b)(i)) : i === f.other ? (f.better ? "found" : kind(words, a, b)(i)) : f.done || i < f.at ? "seen" : "idle"));
      if (f.other != null) m.push(bow("p", f.other, f.at, words.length, f.better ? "found" : "compare"));
      return [...m, ...boxes(200, [["l1", `last1 (${a})`, f.l1, f.at != null && f.at === f.l1 ? "active" : "idle"], ["l2", `last2 (${b})`, f.l2, f.at != null && f.at === f.l2 ? "active" : "idle"], ["best", "best", f.best, f.done || f.better ? "found" : "idle"]])];
    },
    article: [
      ["Ideja", `<p>Iz prethodnog rešenja se vidi da se svako mesto iz spiska upotrebi jednom i odmah napusti. Zato spiskovi ne moraju da postoje. Dovoljno je pamtiti po jedno mesto za svaku reč, ono poslednje.</p>`],
      ["Zašto je tačno", `<p>Neka je najbliži par na mestima p &lt; q. Kad čitanje stigne do q, zapamćeno mesto druge reči je njena poslednja pojava pre q. To je baš p: kad bi između postojala još neka, bila bi bliža, a p i q su već najbliži. Zato se pravo rastojanje sigurno izmeri. Manje od pravog se ne može izmeriti, jer se uvek mere stvarne pojave.</p>`],
      ["Prvo upis, pa merenje", `<p>Mesto se zapiše pre računanja, pa su u oba slučaja <code>last1</code> i <code>last2</code> stvarno poslednja mesta, i jedna formula važi za obe grane. To radi samo zato što su reči <b>različite</b>. Kad bi bile iste, grana <code>else if</code> se nikad ne bi izvršila. Tu zamku rešava <a href="../leetcode_0245_shortest_word_distance_3/index.html">zadatak 245</a>.</p>`],
      ["Zamka: početna vrednost", `<p>Uobičajeno je da se na početku upiše −1 ili neki ogroman broj. Sa −1 se mora pamtiti da to nije mesto, inače se izmeri lažno rastojanje. Sa ogromnim brojem razlika može da se prelije. <code>Option</code> rešava oba: dok nema mesta, nema ni računa.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: svaka reč se poredi najviše sa dve tražene. Dužina reči je najviše 10, pa je to stalna cena. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li><code>if let (Some(a), Some(b)) = (last1, last2)</code> prolazi samo kad postoje oba mesta. Vidi ${concept("if-let", "if let")}.</li>
        <li><code>best</code> kreće od <code>usize::MAX</code>. Pošto obe reči sigurno postoje, na kraju je pravi broj, pa je pretvaranje u <code>i32</code> bezbedno.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 243, title: "Shortest Word Distance", difficulty: "Lako", url: "https://leetcode.com/problems/shortest-word-distance/",
    meta: {
      date: "2026-12-22",
      card: "najblizi-dogadjaj",
      summary: "Najmanje rastojanje između dve različite reči u spisku.",
      topics: ["Array", "Strings"],
      techniques: ["Brute force", "Two pointers"],
      structures: ["Vec"],
      rust: ["abs_diff", "enumerate", "if let"],
    },
    input: {
      fields: [{ id: "w", label: "reči", size: 46 }, { id: "a", label: "prva", size: 8 }, { id: "b", label: "druga", size: 8 }],
      presets: [
        { label: "Najbliži par je u sredini", values: { w: "so luk sir luk med luk so sir luk med sir", a: "so", b: "med" } },
        { label: "LeetCode 1", values: { w: "practice makes perfect coding makes", a: "coding", b: "practice" } },
        { label: "LeetCode 2", values: { w: "practice makes perfect coding makes", a: "makes", b: "coding" } },
        { label: "Samo na krajevima", values: { w: "med luk luk sir luk luk so", a: "so", b: "med" } },
        { label: "Obe reči česte", values: { w: "so so so luk sir med med so med", a: "so", b: "med" } },
        { label: "Najkraći spisak", values: { w: "so med", a: "med", b: "so" } },
      ],
      parse(q) {
        const words = q.w.toLowerCase().split(/[\s,;"[\]]+/).filter(Boolean), [a, b] = [q.a, q.b].map((s) => s.trim().toLowerCase());
        if (words.length < 2 || words.length > MAX_N) throw new Error(`reči: za prikaz treba od 2 do ${MAX_N} reči, razdvojenih razmakom.`);
        if (words.some((w) => !/^[a-z]{1,10}$/.test(w))) throw new Error("reči: svaka ima od 1 do 10 slova, od a do z.");
        if (fit(words) < 11) throw new Error("reči: predugačke su za prikaz; uzmi kraće reči ili manje njih.");
        if (a === b) throw new Error("Prva i druga reč moraju da budu različite; iste su dozvoljene u zadatku 245.");
        for (const w of [a, b]) if (!words.includes(w)) throw new Error(`Reč „${w}“ mora da postoji u spisku.`);
        return { words, a, b };
      },
      random(rnd) {
        const pool = ["so", "med", "luk", "sir", "caj"], n = 2 + Math.floor(rnd() * (MAX_N - 1)), kinds = 2 + Math.floor(rnd() * 4);
        const words = range(n).map(() => pool[Math.floor(rnd() * kinds)]), at = Math.floor(rnd() * n);
        words[at] = "so"; words[(at + 1 + Math.floor(rnd() * (n - 1))) % n] = "med";
        return rnd() < 0.5 ? { words, a: "so", b: "med" } : { words, a: "med", b: "so" };
      },
      /** Nezavisno od scena: na razdaljini ans postoji par, a ni na jednoj manjoj ga nema. */
      valid: ({ words, a, b }, ans) => {
        const has = (d) => words.some((w, i) => (w === a && words[i + d] === b) || (w === b && words[i + d] === a));
        return ans > 0 && has(ans) && !range(ans).some((d) => d > 0 && has(d));
      },
    },
    scenes: [task, brute, lists, onePass],
    compare: {
      nLabel: "broj reči u spisku", race: [10, 100, 1000, 10000],
      layouts: [["rare", "obe reči retke"], ["common", "svaka na 5 % mesta"], ["halves", "pola jedna, pola druga"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji spisak; reči imaju od 3 do 10 slova. Kod „obe retke“ svaka od dve reči je na samo jednom mestu. Oslobađanje spiska nije uračunato, jer traje duže od traženja. Gruba sila za 30.000 reči u rasporedu pola-pola nije merena.",
      verdictTitle: "Izabrano: jedan prolaz",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 30000, r = at("rare", N), c = at("common", N), h = at("halves", 10000), H = at("halves", N);
        const names = { brute_force: "gruba sila", two_lists: "dva spiska" }, kinds = { rare: "obe retke", common: "svaka na 5 % mesta", halves: "pola-pola" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] != null && q[k] < q.one_pass * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[k])} prema ${t(q.one_pass)}`)));
        return `<p>O(n) vremena i O(1) memorije. Za ${num(N)} reči, među kojima je svaka od dve tražene na oko 5 % mesta, treba mu ${t(c.one_pass)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> kad su reči česte, za isti spisak traje ${t(c.brute_force)}, dakle ${x(c.brute_force, c.one_pass)} puta duže. Pola-pola već za 10.000 reči traje ${t(h.brute_force)} prema ${t(h.one_pass)}.</li>
        <li><b>Gde gruba sila skoro ne zaostaje:</b> kad je svaka reč na jednom mestu, spisak se pročita dvaput umesto jednom, i za ${num(N)} reči je to ${t(r.brute_force)} prema ${t(r.one_pass)}.</li>
        <li><b>Zašto ne dva spiska:</b> ista složenost po vremenu, a ${x(c.two_lists, c.one_pass)} puta sporije kod čestih reči i ${x(H.two_lists, H.one_pass)} puta kod pola-pola, uz dodatnu memoriju.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."} Brža je njegova varijanta koja stane kod rastojanja 1, opisana ispod: ${t(c.early_exit)} prema ${t(c.one_pass)} kod čestih reči.</li></ul>`;
      },
      article: [
        ["Šta se pamti", `
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>čita spisak</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>ništa</td><td>jednom, i još jednom za svaku pojavu prve reči</td></tr>
          <tr><td>dva spiska</td><td>sva mesta obe reči</td><td>dvaput</td></tr>
          <tr><td>jedan prolaz</td><td>po jedno mesto</td><td>jednom</td></tr></tbody></table>`],
        ["Stani kad ne može bolje", `
          <p>Dve različite reči ne mogu da budu bliže od 1. Zato posle merenja sme da stoji <code>if best == 1 { break; }</code>. Kad su reči česte, susedne se nađu rano i ostatak spiska se ne čita. U najgorem slučaju, kad susednih nema, dobitka nema, a složenost je ista. Zato je varijanta samo izmerena, a nije dobila svoju scenu.</p>`],
        ["Zašto razlike nisu veće", `
          <p>Sva tri rešenja najviše vremena troše na isto: da dođu do svake reči. Svaki <code>String</code> čuva slova na heap-u, na svojoj adresi, pa je čitanje spiska niz skokova po memoriji. Račun sa mestima je pored toga jeftin. Zato je za retke reči drugo čitanje mnogo manje primetno nego što bi se očekivalo: reči su već u kešu, i većina poređenja se završi na dužini.</p>`],
        ["U stvarnom programu", `
          <p>Isto pitanje se javlja kad se traži koliko su dva događaja blizu: poslednja izmena podešavanja pre greške, ili dve reči upita u istom dokumentu. Ako događaji već stižu redom, izabrano rešenje radi i nad tokom koji ne staje u memoriju.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Jedno zapamćeno mesto umesto dva.</b> Dovoljno je pamtiti poslednju pojavu bilo koje od dve reči i koja je to bila. Ta varijanta ima svoju scenu u <a href="../leetcode_0245_shortest_word_distance_3/index.html#poslednji_pogodak">zadatku 245</a>, jer tamo rešava i slučaj istih reči.</li>
          <li><b>Mapa reč → mesta.</b> Za jedno pitanje pravi spiskove i za reči koje niko ne traži. Isplati se tek uz više pitanja, i to je zadatak 244.</li>
          <li><b>Dva prolaza u suprotnim smerovima</b>, koji za svako mesto računaju rastojanje do najbliže prve reči sleva i zdesna. Potrebno je kad se traži odgovor za svako mesto, a ovde se traži samo najmanji.</li></ul>`],
      ],
    },
  });
})();
