// Group Anagrams: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const q = (t) => (t === "" ? "prazna reč" : `„${esc(t)}“`);
  const show = (t) => (t === "" ? "(prazno)" : t);
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const count = (n, a, b, c) => `${n} ${plural(n, a, b, c)}`;
  const sorted = (w) => [...w].sort().join("");
  const alphabet = (words) => [...new Set(words.join(""))].sort();
  const tally = (w, abc) => abc.map((c) => [...w].filter((x) => x === c).length);

  /** Nezavisna provera: dve reči su anagrami ako se slova mogu precrtati. */
  function anagrams(a, b) {
    const left = [...b];
    for (const c of a) { const k = left.indexOf(c); if (k < 0) return false; left.splice(k, 1); }
    return !left.length;
  }
  function grouped(words) {
    const out = [];
    words.forEach((w, i) => { const g = out.find((x) => anagrams(words[x[0]], w)); if (g) g.push(i); else out.push([i]); });
    return out;
  }
  const answerOf = (words, groups) => groups.map((g) => g.map((i) => words[i]));

  // ---------- crtanje ----------
  const WW = 92, GAP = 12, GY = 196, GH = 38, GW = 78, KW = 96;
  const wx = (k, n) => (W - n * (WW + GAP) + GAP) / 2 + k * (WW + GAP);
  const counter = (text) => mark.text("count", W / 2, 26, text, { anchor: "middle", cls: "label", size: 15 });
  const left = (key, x, y, text) => mark.text(key, x, y, text, { anchor: "end", cls: "label", size: 14 });
  /**
   * Reči gore, grupe dole. Reč iz `groups` stoji u svojoj grupi, a na njenom
   * starom mestu ostaje prazno polje. `keys[g]` je natpis levo od grupe.
   */
  function board(words, { groups = [], keys = [], at, rep, hot, answer }, label) {
    const n = words.length, o = [], where = new Map();
    // Ključevi i najduža grupa zajedno stoje u sredini, i na telefonu.
    const GX = (W + KW - Math.max(...grouped(words).map((g) => g.length)) * GW) / 2;
    groups.forEach((g, r) => g.forEach((i, c) => where.set(i, [r, c])));
    words.forEach((w, i) => {
      const spot = where.get(i);
      if (spot) o.push(mark.cell("hole" + i, wx(i, n), 44, WW, 36, "", { state: "ghost" }));
      const x = spot ? GX + spot[1] * GW : wx(i, n), y = spot ? GY + spot[0] * GH : 44;
      o.push(mark.cell("w" + i, x, y, spot ? GW - 6 : WW, spot ? GH - 6 : 36, show(w), { size: w ? 18 : 13, state: answer ? "found" : i === at ? "active" : i === rep ? "compare" : spot ? (spot[0] === hot ? "found" : "seen") : "idle" }));
    });
    groups.forEach((g, r) => keys[r] != null && o.push(mark.cell("k" + r, GX - KW, GY + r * GH, KW - 10, GH - 6, keys[r], { size: 15, state: r === hot ? "found" : "idle" })));
    if (label && groups.length) o.push(left("lk", GX - KW - 12, GY + 21, label));
    return o;
  }
  /** Red slova sa brojevima ispod: `values` po slovima iz `abc`. */
  function letterRow(abc, values, state, name) {
    const CW = 46, x = (k) => (W - abc.length * CW) / 2 + k * CW;
    return [...(name ? [left("ln", x(0) - 14, 140, name)] : []), ...abc.map((c, k) => mark.cell("n" + c, x(k) + 2, 116, CW - 4, 34, String(values[k]), { size: 18, sub: c, state: state(values[k], k) }))];
  }
  const HEIGHT = 432;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: HEIGHT,
    lead: "Dat je spisak reči. Spoji u istu grupu one koje imaju <b>ista slova, isti broj puta</b>. Redosled grupa, i redosled reči u njima, nije važan.",
    frames({ words }) {
      const gs = grouped(words), f = [{ say: `Reči ima ${words.length}. Dve su anagrami ako se jedna može dobiti premeštanjem slova druge. Nijedno slovo ne sme ni da nedostaje ni da pretekne.` }], big = gs.find((g) => g.length > 1);
      const near = words.flatMap((a, i) => words.slice(i + 1).map((b, k) => [i, i + 1 + k])).find(([i, j]) => !anagrams(words[i], words[j]) && [...new Set(words[i])].sort().join() === [...new Set(words[j])].sort().join());
      if (big) f.push({ pair: big.slice(0, 2), good: true, text: sorted(words[big[0]]), say: words[big[0]] === words[big[1]] ? `Reč ${q(words[big[0]])} se javlja više puta. I to je ista grupa, a u rezultatu ostaju svi primerci.` : `${q(words[big[0]])} i ${q(words[big[1]])} su anagrami: i jedna i druga se sastoje od slova ${code([...sorted(words[big[0]])].join(" "))}.` });
      if (near) f.push({ pair: near, text: `${sorted(words[near[0]])}  ≠  ${sorted(words[near[1]])}`, say: `Zamka: ${q(words[near[0]])} i ${q(words[near[1]])} koriste iste vrste slova, ali ne isti broj puta. Nisu anagrami. Skup slova zato nije dovoljan za poređenje.` });
      f.push({ groups: gs, done: true, answer: answerOf(words, gs), say: `${count(gs.length, "grupa", "grupe", "grupa")}. Svaka reč je tačno u jednoj. Reč bez para je sama u svojoj grupi, i ne izostavlja se.` });
      return f;
    },
    draw(f, { words }) {
      const o = board(words, { groups: f.groups, answer: f.done }), n = words.length;
      if (f.pair) { for (const m of o) if (f.pair.some((i) => m.key === "w" + i)) m.state = f.good ? "found" : "compare"; o.push(mark.arc("veza", wx(f.pair[0], n) + WW / 2, wx(f.pair[1], n) + WW / 2, 112, { lift: -46, state: f.good ? "found" : "compare" })); }
      return [counter(f.done ? "grupe" : `reči: ${n}`), ...o, ...(f.text ? [mark.text("formula", W / 2, 190, f.text, { anchor: "middle", cls: "strong", size: 18 })] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Anagram je reč dobijena premeštanjem slova druge reči: <code>kosa</code>, <code>soka</code> i <code>sako</code>. Treba ceo spisak podeliti na grupe, tako da su u istoj grupi tačno one reči koje su anagrami jedna druge.</p>
        <p>Biti anagram se prenosi: ako su <i>a</i> i <i>b</i> anagrami, i <i>b</i> i <i>c</i>, onda su i <i>a</i> i <i>c</i>. Zato grupe nikad ne mogu da se preklope, i dovoljno je poređenje sa jednim predstavnikom grupe.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Od 1 do 10.000 reči.</b> Toliko reči ima oko 50 miliona parova, pa poređenje svake sa svakom postaje primetno sporo.</li>
        <li><b>Reč ima od 0 do 100 slova.</b> Prazna reč je dozvoljena, i sve prazne reči su jedna grupa.</li>
        <li><b>Samo mala engleska slova.</b> Ima ih 26, pa je za brojanje dovoljan mali niz.</li>
        <li><b>Redosled rezultata je slobodan.</b> Zato testovi ovde prvo urede i grupe i reči u njima, pa tek onda porede.</li></ul>`],
      ["Pravo pitanje", `
        <p>Pitanje „da li su ove dve reči anagrami“ poredi dve po dve. Bolje je postaviti pitanje za <b>jednu</b> reč: <i>koja je njena oznaka, takva da je svi njeni anagrami imaju istu, a niko drugi?</i></p>
        <p>Ako takva oznaka postoji, grupisanje je samo razvrstavanje po njoj. Zove se <a href="../../concepts/kanonski-oblik.html">kanonski oblik</a>. Poslednja tri rešenja ga koriste, a razlikuju se po tome kako ga prave i kako po njemu razvrstavaju.</p>`],
    ],
  };

  // ---------- 1. sa svakom grupom ----------
  const pairwise = {
    id: "poredjenje_redom", tab: "1. Sa svakom grupom", name: "Sa svakom grupom", file: "pairwise", title: "Uporedi reč sa predstavnikom svake grupe", height: HEIGHT,
    time: "O(k · n²)", space: "O(1)",
    lead: "Za svaku reč se redom pitaju postojeće grupe: da li tvoja prva reč ima ista slova? Brojevi su razlika u broju slova.",
    pro: "Bez mape i bez ključeva; brzo dok je grupa malo", con: "Kad je grupa mnogo, svaka reč se poredi sa svima",
    why: [["Prednost", "Reči različite dužine se razlikuju bez čitanja ijednog slova."], ["Mana", "Broj poređenja raste sa kvadratom broja reči."]],
    frames({ words }) {
      const abc = alphabet(words), groups = [], f = [];
      let asked = 0, saidLen = false, saidBal = false;
      const snap = (o) => f.push({ groups: groups.map((g) => [...g]), asked, ...o });
      words.forEach((w, i) => {
        let home = -1;
        for (let g = 0; g < groups.length; g++) {
          const rep = words[groups[g][0]];
          asked++;
          if (rep.length !== w.length) {
            snap({ at: i, rep: groups[g][0], hl: ["if a.len() != b.len() {"], say: `${q(w)} i ${q(rep)}: dužine su ${w.length} i ${rep.length}.${saidLen ? " Nisu anagrami." : " Različite dužine ne mogu da budu anagrami, i slova se i ne čitaju."}` });
            saidLen = true;
            continue;
          }
          const a = tally(rep, abc), b = tally(w, abc), bal = a.map((v, k) => v - b[k]), ok = bal.every((v) => !v);
          snap({ at: i, rep: groups[g][0], bal, ok, hl: ok ? ["Some(group) => group.push(word)"] : ["balance.iter().all(|&left| left == 0)"], say: `${q(rep)} dodaje svoja slova, a ${q(w)} ih oduzima. ${ok ? "Sve je na nuli, dakle ista su slova i isti broj puta. Reč ide u tu grupu." : `Nije sve na nuli: ${abc.filter((_, k) => bal[k] > 0).map(esc).join(", ")} je višak u prvoj, a ${abc.filter((_, k) => bal[k] < 0).map(esc).join(", ")} u drugoj.`}${saidBal ? "" : " Razlika se računa u jednom nizu, pa nije potrebno ništa sortirati."}` });
          saidBal = true;
          if (ok) { home = g; break; }
        }
        if (home >= 0) groups[home].push(i);
        else {
          const none = !groups.length;
          groups.push([i]);
          snap({ at: i, hot: groups.length - 1, hl: ["None => groups.push(vec![word])"], say: none ? `Grupa još nema, pa ${q(w)} počinje prvu. Ona je ujedno i njen predstavnik.` : `Nijedna grupa ne odgovara, pa ${q(w)} počinje novu. Da bi se to utvrdilo, morale su da se pitaju sve.` });
        }
      });
      snap({ done: true, answer: answerOf(words, groups), hl: ["None => groups.push(vec![word])"], say: `Nastalo je ${count(groups.length, "grupa", "grupe", "grupa")}, uz ${count(asked, "poređenje", "poređenja", "poređenja")}. Sa 10.000 reči bez ijednog para bilo bi ih oko 50 miliona.` });
      return f;
    },
    draw(f, { words }) {
      return [counter(`poređenja reči: ${f.asked}`), ...board(words, { ...f, answer: f.done }), ...(f.bal ? letterRow(alphabet(words), f.bal, (v) => (v ? "compare" : f.ok ? "found" : "idle"), "razlika") : [])];
    },
    article: [
      ["Ideja", `
        <p>Najdirektnije rešenje: drži spisak grupa, i za svaku novu reč pitaj redom da li kojoj pripada. Ne mora se porediti sa svim rečima u grupi. Sve one imaju ista slova, pa je prva dovoljna.</p>`],
      ["Kako se porede dve reči", `
        <p>Jedan niz od 26 brojeva, svi na nuli. Slova prve reči povećavaju svoj broj, a slova druge ga smanjuju. Ako je na kraju svuda nula, svako slovo se javlja jednak broj puta u obe.</p>
        <p>Dužine se uporede pre toga. To je više od ubrzanja: <a href="../../concepts/zip.html">zip</a> staje na kraćoj reči, pa bi bez te provere <code>ab</code> i <code>abc</code> izgledale isto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n²)</b>, gde je n broj reči, a k najveća dužina. U najgorem slučaju nijedna reč nema par, pa se svaka poredi sa svim prethodnim.</p>
        <p>Ako je grupa samo nekoliko, to je skoro O(k · n). Tada je ovo rešenje čak i najbrže, jer ne pravi nikakav ključ. Vidi raspored „sve u istoj grupi“ u poređenju.</p>
        <p><b>Memorija, O(1)</b>, ne računajući rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>groups.iter_mut().find(...)</code> vraća <code>Option&lt;&mut Vec&lt;String&gt;&gt;</code>: ili grupu koja se može menjati, ili ništa. <code>match</code> obrađuje oba slučaja.</li>
        <li><code>group.push(word)</code> predaje reč grupi. Ništa se ne kopira, seli se samo vlasništvo.</li>
        <li><code>usize::from(x - b'a')</code> pretvara slovo u broj od 0 do 25.</li></ul>`],
    ],
  };

  // ---------- 2. sortiran spisak ----------
  const sortList = {
    id: "sortiran_spisak", tab: "2. Sortiran spisak", name: "Sortiran spisak", file: "sort_list", title: "Neka anagrami dođu jedan do drugog", height: HEIGHT,
    time: "O(k · n log(k · n))", space: "O(k · n)",
    lead: "Svaka reč dobije ključ: svoja slova po abecedi. Zatim se ceo spisak sortira po ključu, pa su jednaki ključevi susedi.",
    pro: "Bez heša; grupe izlaze uvek istim redom", con: "Sortira dva puta: slova u reči, pa ceo spisak",
    why: [["Prednost", "Rezultat je isti pri svakom pokretanju, što mapa ne garantuje."], ["Mana", "Redosled grupa niko nije tražio, a na njega se troši vreme."]],
    frames({ words }) {
      const n = words.length, f = [], keys = Array(n).fill(null);
      let order = words.map((_, i) => i);
      const groups = [], snap = (o) => f.push({ keys: [...keys], order: [...order], groups: groups.map((g) => [...g]), ...o });
      words.forEach((w, i) => { keys[i] = sorted(w); snap({ at: i, hl: ["key.sort_unstable()"], say: `${q(w)} dobija ključ ${code(show(keys[i]))}.${i ? "" : " To su njena slova po abecedi. Anagrami se razlikuju samo po redosledu slova, a sortiranje redosled briše, pa im je ključ isti."}` }); });
      const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
      order.sort((a, b) => cmp(keys[a], keys[b]) || cmp(words[a], words[b]));
      snap({ hl: ["keyed.sort_unstable()"], say: "Spisak se sortira po ključu. Parovi se porede prvo po ključu, a ako je isti, po samoj reči. Svi sa istim ključem su sada jedan do drugog." });
      order.forEach((i, k) => {
        const fresh = !k || keys[order[k - 1]] !== keys[i];
        if (fresh) groups.push([]);
        groups.at(-1).push(i);
        snap({ at: i, hl: fresh ? ["groups.push(Vec::new())"] : ["group.push(word)"], hot: groups.length - 1, say: fresh ? `Ključ ${code(show(keys[i]))} je nov, pa počinje nova grupa.${k ? " Prethodna je gotova: takvog ključa dalje ne može biti, jer je spisak sortiran." : ""}` : `Ključ je isti kao kod prethodne reči, pa ${q(words[i])} ide u istu grupu.` });
      });
      snap({ done: true, hl: ["group.push(word)"], answer: answerOf(words, groups), say: `Jedan prolaz kroz sortiran spisak je dao ${count(groups.length, "grupu", "grupe", "grupa")}. Poredili su se samo susedi.` });
      return f;
    },
    draw(f, { words }) {
      const n = words.length, o = board(words, { groups: f.groups, keys: f.groups.map((g) => show(f.keys[g[0]])), at: f.at, hot: f.hot, answer: f.done }, "");
      const placed = new Set(f.groups.flat());
      for (const m of o) { const hit = /^(w|hole)(\d+)$/.exec(m.key); if (hit && (hit[1] === "hole" || !placed.has(+hit[2]))) m.x = wx(f.order.indexOf(+hit[2]), n); }
      f.keys.forEach((k, i) => k != null && o.push(mark.cell("key" + i, wx(f.order.indexOf(i), n), 92, WW, 32, show(k), { size: k ? 16 : 13, state: placed.has(i) ? "dim" : i === f.at ? "found" : "seen" })));
      return [counter(f.done ? "gotovo" : "gore reči, ispod njih ključevi"), ...o];
    },
    article: [
      ["Ideja", `
        <p>Slova svake reči se poređaju po abecedi. <code>kosa</code>, <code>soka</code> i <code>sako</code> tako postaju isto: <code>akos</code>. Zatim se ceo spisak uredi po tom ključu. Grupa je onda niz uzastopnih reči sa istim ključem, i jedan prolaz je dovoljan.</p>
        <p>Isti obrazac, sortiraj pa <a href="../../concepts/grupisanje-uzastopnih.html">grupiši uzastopne</a>, rešava mnogo zadataka u kojima treba spojiti jednake.</p>`],
      ["Zašto je ključ ispravan", `
        <p>Ako su dve reči anagrami, imaju ista slova, pa je i sortiran oblik isti. Obrnuto, ako je sortiran oblik isti, onda se od njega premeštanjem dobijaju obe, pa su anagrami. Ključ dakle ništa ne propušta i ništa ne spaja greškom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n log(k · n)).</b> Sortiranje slova je O(k log k) po reči. Sortiranje spiska traži O(n log n) poređenja, a svako čita do k slova. Zbir ta dva je k · n · (log k + log n).</p>
        <p><b>Memorija, O(k · n)</b> za ključeve: svaki je dugačak kao i njegova reč.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Par <code>(key, word)</code> se poredi redom, prvo po ključu. Zato <code>sort_unstable</code> ne traži nikakvu funkciju.</li>
        <li><code>current.as_ref() != Some(&key)</code>: poredi se pozajmljeni ključ. Bez <a href="../../concepts/as-mut-i-as-ref.html">as_ref</a> bi poređenje tražilo da se ključ preseli.</li>
        <li><a href="../../concepts/chunk-by.html">chunk_by</a> bi podelio spisak kraće, ali daje samo poglede. Reči bi tada morale da se kopiraju u rezultat, a ovako se sele.</li></ul>`],
    ],
  };

  // ---------- 3 i 4. mapa ----------
  /** Zajednički tok za oba rešenja sa mapom; razlikuje se samo pravljenje ključa. */
  function mapFrames(words, keyOf, makeKey) {
    const groups = [], keys = [], f = [];
    let found = false, fresh = false;
    const snap = (o) => f.push({ groups: groups.map((g) => [...g]), keys: [...keys], ...o });
    words.forEach((w, i) => {
      const key = keyOf(w);
      makeKey(w, i, snap);
      let g = keys.indexOf(key);
      if (g < 0) {
        keys.push(key); groups.push([i]); g = keys.length - 1;
        snap({ at: i, hot: g, key, hl: ["or_default().push(word)"], say: `Ključa ${code(show(key))} nema u mapi. ${fresh ? "Nastaje nova grupa" : "<code>or_default</code> upiše prazan spisak i odmah ga vrati, pa se reč dodaje kao i svaka druga. Nastala je nova grupa"}, sa rečju ${q(w)}.` });
        fresh = true;
      } else {
        groups[g].push(i);
        snap({ at: i, hot: g, key, hl: ["or_default().push(word)"], say: `Ključ ${code(show(key))} već postoji, pa ${q(w)} ide u njegovu grupu.${found ? "" : " Ostale grupe se ne gledaju: heš ključa odmah vodi na pravo mesto."}` });
        found = true;
      }
    });
    snap({ done: true, hl: ["groups.into_values().collect()"], answer: answerOf(words, groups), say: `Ključevi više nisu potrebni. <code>into_values</code> rastavi mapu i preda samo spiskove, bez kopiranja reči. Grupa ima ${groups.length}. <i>Prava mapa ih vraća proizvoljnim redom, a ovde su nacrtane kako su nastajale.</i>` });
    return f;
  }

  const sortedKey = {
    id: "sortirana_slova", tab: "3. Sortirana slova", name: "Sortirana slova kao ključ", file: "sorted_key", title: "Mapa od sređenih slova do spiska reči", height: HEIGHT,
    time: "O(k · n log k)", space: "O(k · n)",
    lead: "Ključ je isti kao u prethodnom rešenju, ali se po njemu ne sortira. Mapa za svaki ključ pamti spisak reči.",
    pro: "Najkraći kod, i radi za bilo koja slova", con: "Za svaku reč zauzima memoriju za ključ i sortira slova",
    why: [["Prednost", "Ne zavisi od toga koliko slova ima azbuka."], ["Mana", "Sortiranje čuva redosled koji nikome ne treba."]],
    frames({ words }) {
      return mapFrames(words, sorted, (w, i, snap) => {
        snap({ at: i, word: w, sort: false, hl: ["let mut key = word.as_bytes().to_vec()"], say: i ? `Sledeća je ${q(w)}. Pravi se kopija njenih slova.` : `Prva reč je ${q(w)}. Njena slova se kopiraju, jer će sama reč ostati kakva jeste.` });
        if (w.length > 1) snap({ at: i, word: w, sort: true, hl: ["key.sort_unstable()"], say: `Slova po abecedi: ${code(sorted(w))}.${i ? "" : " To je oznaka koju dele svi anagrami ove reči, i niko drugi."}` });
      });
    },
    draw(f, { words }) {
      const o = board(words, { ...f, keys: f.keys.map(show), answer: f.done }, "ključ");
      if (f.word != null) {
        const CW = 46, n = f.word.length, idx = [...f.word].map((c, k) => [c, k]), order = f.sort ? [...idx].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])) : idx;
        order.forEach(([c, k], at) => o.push(mark.cell("ch" + k, (W - n * CW) / 2 + at * CW + 2, 112, CW - 4, 40, c, { size: 20, state: f.sort ? "found" : "active" })));
      }
      return [counter(`grupa u mapi: ${f.groups.length}`), ...o];
    },
    article: [
      ["Ideja", `
        <p>Da bi se jednaki ključevi spojili, ne moraju da stoje jedan do drugog. Dovoljna je <a href="../../concepts/hashmap.html">mapa</a>: ključ su sređena slova, a vrednost spisak reči. Svaka reč se obradi jednom, i odmah zna gde pripada.</p>`],
      ["Jedan red umesto četiri", `
        <p><code>groups.entry(key).or_default().push(word)</code> pokriva oba slučaja:</p>
        <ul><li>ključ postoji: <code>or_default</code> vrati spisak koji je već tu;</li>
        <li>ključa nema: upiše prazan spisak, pa vrati njega.</li></ul>
        <p>U oba slučaja sledi isti <code>push</code>. Više o tome na stranicama <a href="../../concepts/entry.html">entry</a> i <a href="../../concepts/or-default.html">or_default</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n log k).</b> Za svaku reč se sortira najviše k slova. Pristup mapi je u proseku stalan, uz čitanje ključa za heš. Broj reči je van logaritma, jer se spisak ne sortira.</p>
        <p><b>Memorija, O(k · n)</b> za ključeve. Ključ se zauzme i za reč čija grupa već postoji, pa se odmah i oslobodi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Ključ je <code>Vec&lt;u8&gt;</code>, a ne <code>String</code>. Bajtovi se sortiraju direktno, a nazad u tekst ih niko ne pretvara.</li>
        <li>Za tekst sa našim slovima bi ključ morao da bude niz znakova, <code>Vec&lt;char&gt;</code>. Sortiranje bajtova bi pokidalo slova koja zauzimaju dva bajta.</li>
        <li>Posle <code>entry(key)</code> ključ pripada mapi. Ako je grupa već postojala, novi primerak se odbacuje.</li></ul>`],
    ],
  };

  const countKey = {
    id: "broj_slova", tab: "4. Broj slova", name: "Broj slova kao ključ", file: "count_key", best: true, technique: ["Canonical form", "Counting"], title: "Koliko puta se javlja svako slovo", height: HEIGHT,
    time: "O(k · n)", space: "O(n)",
    lead: "Ključ je niz od 26 brojeva: koliko ima slova a, koliko b, i tako dalje. Ništa se ne sortira. U prikazu su samo slova koja se u ulazu javljaju.",
    pro: "Svako slovo se pročita jednom; ključ stalne veličine, bez zauzimanja memorije", con: "Samo za malu, unapred poznatu azbuku",
    why: [["Zašto je izabrano", "Najbolja složenost, i najbrže u merenju čim reči ima više od nekoliko desetina."], ["Ključ", "Anagram je tačno to: isti broj svakog slova."]],
    frames({ words }) {
      const abc = alphabet(words);
      return mapFrames(words, (w) => tally(w, abc).join(""), (w, i, snap) => {
        const t = tally(w, abc), twice = abc.findIndex((_, k) => t[k] > 1);
        snap({ at: i, tally: t, hl: ["count[usize::from(letter - b'a')] += 1"], say: `${q(w)}: ${w ? abc.map((c, k) => [c, t[k]]).filter(([, v]) => v).map(([c, v]) => `${esc(c)} ${v}×`).join(", ") : "nijedno slovo, svi brojači su nula"}.${i ? "" : " Jedan prolaz kroz reč. Redosled slova ne utiče na rezultat, pa anagrami daju isti niz."}${twice >= 0 && i ? ` Slovo ${esc(abc[twice])} se broji, a ne samo beleži, pa se reč razlikuje od onih koje ga imaju jednom.` : ""}` });
      });
    },
    draw(f, { words }) {
      return [counter(`grupa u mapi: ${f.groups.length}`), ...board(words, { ...f, answer: f.done }, "ključ"), ...(f.tally ? letterRow(alphabet(words), f.tally, (v) => (v ? "found" : "ghost"), "count") : [])];
    },
    article: [
      ["Ideja", `
        <p>Sortiranje slova uradi više nego što treba: napravi uređen niz, a potrebno je samo znati <b>koliko kojih slova ima</b>. To se dobija <a href="../../concepts/prebrojavanje.html">prebrojavanjem</a>, u jednom prolazu.</p>
        <p>Niz od 26 brojača je sam po sebi dobar ključ. Dve reči imaju isti niz tačno onda kad su anagrami, jer je „isti broj svakog slova“ sama definicija anagrama.</p>`],
      ["Niz kao ključ mape", `
        <p>U mnogim jezicima niz ne može da bude ključ, pa se brojevi prvo spajaju u tekst, nešto kao <code>1#0#2#…</code>. U Rustu je <code>[u8; 26]</code> običan ključ: ume da se poredi i da izračuna svoj heš, jer to umeju i njegovi elementi.</p>
        <p>Pošto je veličina poznata unapred, niz živi na steku i prepisuje se kao i broj. Za ključ se ne traži memorija, i to je primetan deo uštede.</p>`],
      ["Zašto je jedan bajt dovoljan", `
        <p>Reč ima najviše 100 slova, pa nijedan brojač ne prelazi 100. Bajt ide do 255. Ceo ključ tako ima 26 bajtova, umesto 104 sa <code>u32</code>, pa se brže i poredi i hešuje.</p>
        <p>Ako bi reči mogle da budu duže od 255 slova, ovo bi postala greška: brojač bi u običnom prevođenju prekinuo program, a u <code>--release</code> tiho krenuo od nule. Tada uzmi <code>u16</code> ili <code>u32</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n).</b> Svako slovo svake reči se pročita jednom. Heš ključa uvek obradi 26 bajtova, pa je to stalan dodatak po reči. Za vrlo kratke reči je on i veći deo posla.</p>
        <p><b>Memorija, O(n)</b> za mapu: najviše n ključeva od po 26 bajtova, bez obzira na dužinu reči. Same reči se ne kopiraju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for word in strs</code> uzima reči u vlasništvo, pa <code>push(word)</code> samo preseli pokazivač. Nijedno slovo se ne kopira.</li>
        <li><a href="../../concepts/into-values.html">into_values</a> potroši mapu i preda vrednosti. Sa <code>values()</code> bi se dobile samo reference, pa bi sve moralo da se kopira.</li>
        <li><code>word.bytes()</code> čita reč bez pozajmice koja bi trajala, pa posle petlje reč sme da se preda.</li></ul>`],
    ],
  };

  LC.start({
    number: 49, title: "Group Anagrams", difficulty: "Srednje", url: "https://leetcode.com/problems/group-anagrams/",
    meta: {
      date: "2026-12-13",
      card: "grupisanje",
      summary: "Spoji u grupe reči koje imaju ista slova.",
      topics: ["Hash table", "Strings"],
      techniques: ["Canonical form", "Counting", "Sorting", "Grouping consecutive runs", "Brute force"],
      structures: ["HashMap", "Vec", "String"],
      rust: ["any and all", "entry", "or_default", "into_values", "as_bytes", "as_mut and as_ref", "match", "zip"],
    },
    input: {
      fields: [{ id: "words", label: "strs", size: 34 }],
      presets: [
        { label: "Isto slovo dvaput", values: { words: "kosa, osa, kasa, soka, saka, sako" } },
        { label: "LeetCode 1", values: { words: "eat, tea, tan, ate, nat, bat" } },
        { label: "LeetCode 2: prazna reč", values: { words: '""' } },
        { label: "LeetCode 3: jedno slovo", values: { words: "a" } },
        { label: "Niko nema para", values: { words: "ab, abb, aab, b, a" } },
        { label: "Svi u istoj grupi", values: { words: "abc, bca, cab, acb, abc" } },
      ],
      parse(v) {
        const words = v.words.replace(/[[\]]/g, "").split(",").map((w) => w.trim().replace(/^["'„](.*)["'“]$/, "$1"));
        if (words.length > 6) throw new Error("strs: za prikaz treba najviše 6 reči, odvojenih zarezom.");
        for (const w of words) if (!/^[a-z]{0,6}$/.test(w)) throw new Error(`strs: „${w}“ nije reč do 6 malih engleskih slova. Prazna reč se piše "".`);
        if (alphabet(words).length > 9) throw new Error("strs: za prikaz treba najviše 9 različitih slova.");
        return { words };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n);
        return { words: Array.from({ length: 1 + r(6) }, () => Array.from({ length: r(5) }, () => "aabc"[r(4)]).join("")) };
      },
      valid({ words }, ans) {
        const all = ans.flat();
        if ([...all].sort().join() !== [...words].sort().join() || ans.some((g) => !g.length)) return false;
        return ans.every((g, i) => g.every((w) => anagrams(g[0], w)) && ans.every((h, j) => i === j || !anagrams(g[0], h[0])));
      },
    },
    scenes: [task, pairwise, sortList, sortedKey, countKey],
    compare: {
      nLabel: "broj reči",
      layouts: [["short", "kratke reči"], ["long", "dugačke reči"], ["distinct", "bez parova"], ["one_group", "sve u istoj grupi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u posebnom procesu i prolazi kroz više različitih spiskova. Kratke reči imaju od 3 do 8 slova, a dugačke od 60 do 100; u oba rasporeda su u proseku četiri reči po grupi. Pravljenje rezultata se meri, a njegovo oslobađanje ne.",
      verdictTitle: "Izabrano: broj slova",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const t = (ns) => (ns < 1e3 ? `${round(ns)} ns` : ns < 1e6 ? `${round(ns / 1e3)} µs` : `${round(ns / 1e6)} ms`), x = (r, f) => round(r[f] / r.count_key);
        const s = at("short", 10000), l = at("long", 10000), d = at("distinct", 10000), o = at("one_group", 10000), few = at("short", 10);
        return `<p>Svako slovo pročita jednom i ne sortira ništa. Za 10.000 kratkih reči traje ${t(s.count_key)}, a za 10.000 dugačkih ${t(l.count_key)}.</p>
        <ul><li><b>Zašto ne sortirana slova:</b> ista mapa, ali skuplji ključ. Kod kratkih reči je ${x(s, "sorted_key")} puta sporije, a kod dugačkih ${x(l, "sorted_key")} puta, jer sortiranje raste brže od brojanja.</li>
        <li><b>Zašto ne sortiran spisak:</b> uz slova sortira i reči. Za 10.000 kratkih je ${x(s, "sort_list")} puta sporije. Vredi samo ako grupe treba da izađu uvek istim redom.</li>
        <li><b>Zašto ne poređenje sa svakom grupom:</b> kad parova nema, za 10.000 reči traje ${t(d.pairwise)}, dakle ${x(d, "pairwise")} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> kad je grupa malo, poređenje sa svakom grupom je brže, jer ne računa heš. Kad su sve reči u istoj grupi, za 10.000 reči traje ${t(o.pairwise)} prema ${t(o.count_key)}. I za spisak od 10 kratkih reči je ${few.pairwise < few.count_key ? `brže: ${t(few.pairwise)} prema ${t(few.count_key)}` : `izjednačeno: ${t(few.pairwise)} prema ${t(few.count_key)}`}. Te razlike su male, a na drugoj strani je kvadratni rast.</li></ul>`;
      },
      article: [
        ["Dva nezavisna izbora", `
          <p>Svako rešenje odgovara na dva pitanja. <b>Kako prepoznati anagram</b>: poređenjem, sortiranim slovima ili brojem slova. <b>Kako sakupiti iste</b>: pretragom grupa, sortiranjem spiska ili mapom.</p>
          <table><thead><tr><th></th><th>prepoznavanje</th><th>sakupljanje</th></tr></thead><tbody>
          <tr><td>Sa svakom grupom</td><td>razlika u broju slova</td><td>pretraga redom</td></tr>
          <tr><td>Sortiran spisak</td><td>sortirana slova</td><td>sortiranje</td></tr>
          <tr><td>Sortirana slova</td><td>sortirana slova</td><td>mapa</td></tr>
          <tr><td>Broj slova</td><td>broj slova</td><td>mapa</td></tr></tbody></table>
          <p>Moguće su i druge kombinacije. Izabrana uzima najjeftinije iz obe kolone.</p>`],
        ["Kako čitati grafikon", `
          <p>Kod „kratkih reči“ i „bez parova“ linija poređenja sa svakom grupom ima dvostruko veći nagib od ostalih: deset puta više reči, sto puta više vremena. Ostale tri su skoro paralelne.</p>
          <p>U rasporedu „sve u istoj grupi“ i ta linija postaje paralelna, i to ispod svih. Složenost O(k · n²) opisuje najgori slučaj, a ovaj ulaz mu je najbolji mogući: prva grupa je uvek prava.</p>`],
        ["Dužina reči menja odnos", `
          <p>Kod kratkih reči je posao oko ključa, heš i pristup mapi, veći od samog čitanja slova. Zato dva rešenja sa mapom nisu daleko. Kod dugačkih reči sortiranje slova postaje najveći trošak, a brojanje i dalje prođe samo jednom.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Mala engleska slova:</b> broj slova.</li>
          <li><b>Bilo koji tekst, i naša slova:</b> sortirani znakovi kao ključ. Brojača bi bilo previše.</li>
          <li><b>Redosled mora uvek da bude isti</b>, na primer zbog poređenja izlaza: sortiran spisak, ili <code>BTreeMap</code> umesto <code>HashMap</code>.</li>
          <li><b>Treba samo proveriti dve reči:</b> razlika u broju slova, bez ikakve mape.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Proizvod prostih brojeva.</b> Svako slovo dobije prost broj, a ključ je proizvod. Lepa ideja, jer množenje ne zavisi od redosleda. Ali za reč od 100 slova proizvod ne staje ni u jedan ugrađen tip. Kad se prekorači, dve različite reči mogu da dobiju isti ključ, pa rešenje nije ispravno.</li>
          <li><b>Zbir nasumičnih brojeva po slovima.</b> Isto, samo sa sabiranjem. Ključ je mali i brz, ali sudar je moguć, pa bi svako poklapanje trebalo još i proveriti.</li>
          <li><b>Brojevi spojeni u tekst</b>, kao <code>1#0#2</code>. To je isti ključ, samo sporije napravljen. Potreban je u jezicima gde niz ne može da bude ključ.</li>
          <li><b><a href="../../concepts/trie.html">Trie</a> po sortiranim slovima.</b> Grupa je na kraju puta. Ima istu složenost kao sortirana slova, uz mnogo više memorije.</li></ul>`],
      ],
    },
  });
})();
