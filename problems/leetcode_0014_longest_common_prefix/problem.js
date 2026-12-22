// Longest Common Prefix: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const CW = 46, STEP = 52, RH = 48;
  const code = (t) => (t === "" ? "prazan tekst" : `<code>${esc(String(t))}</code>`);
  const show = (t) => (t === "" ? "(prazno)" : t);
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;

  /** Dužina zajedničkog početka dve reči. */
  const shared = (a, b) => { let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++; return k; };
  /** Odgovor po definiciji: najduži početak prve reči koji imaju sve. */
  const answerOf = (strs) => { for (let k = strs[0].length; ; k--) if (strs.every((w) => w.startsWith(strs[0].slice(0, k)))) return strs[0].slice(0, k); };

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", W / 2, 30, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const left = (strs) => (W - Math.max(1, ...strs.map((w) => w.length)) * STEP) / 2 + 30;
  const rowY = (r) => 58 + r * RH;
  /** Reči jedna ispod druge; state(i, j) daje stanje slova, order[i] red reči. */
  function rows(strs, state, { order, label } = {}) {
    const x0 = left(strs), m = [];
    strs.forEach((w, i) => {
      const y = rowY(order ? order[i] : i);
      m.push(mark.text("name" + i, x0 - 16, y + 25, label?.(i) ?? `${i}.`, { anchor: "end", cls: label?.(i) ? "strong" : "label", size: 15 }));
      if (!w) m.push(mark.text("none" + i, x0, y + 25, "prazna reč", { cls: "label", size: 15 }));
      [...w].forEach((c, j) => m.push(mark.cell(`w${i}_${j}`, x0 + j * STEP, y, CW, 40, c, { size: 20, state: state(i, j) })));
    });
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 350,
    lead: "Dat je niz reči <code>strs</code>. Vrati najduži početak koji imaju <b>sve</b> reči. Ako takvog nema, vrati prazan tekst.",
    frames({ strs }) {
      const ans = answerOf(strs), n = strs.length, f = [];
      f.push({ say: n === 1 ? `Ulaz je samo jedna reč, ${code(strs[0])}. I to je dozvoljeno: njen najduži početak je cela reč.` : `Ulaz je ${n} ${plural(n, "reč", "reči", "reči")}, jedna ispod druge. Početak reči, ili <b>prefiks</b>, dobija se kad se od nje uzme prvih nekoliko slova, bez preskakanja. Traži se najduži koji je zajednički za sve.` });
      if (n > 1) {
        const pair = strs.slice(1).reduce((a, w, k) => Math.max(a, shared(strs[0], w)), 0);
        if (pair > ans.length) { const k = strs.findIndex((w, q) => q && shared(strs[0], w) === pair); f.push({ len: pair, only: [0, k], say: `Reči 0 i ${k} imaju zajednički početak ${code(strs[0].slice(0, pair))}. To ipak nije odgovor, jer ga nemaju sve. Svaka nova reč može zajednički početak samo da skrati.` }); }
        const at = strs.map((w) => w[ans.length]), k = at.findIndex((c) => c !== at[0]);
        if (k > 0) {
          const later = [...strs[0]].findIndex((c, j) => j > ans.length && strs[k][j] === c);
          f.push({ len: ans.length, bad: ans.length, say: `${ans.length ? `Prvih ${letters(ans.length)} se poklapa svuda.` : "Već prvo slovo nije svuda isto."} Na mestu ${ans.length} se reči razlikuju: ${at[0] ? `u reči 0 stoji ${code(at[0])}` : "reč 0 je tu već gotova"}, a ${at[k] ? `u reči ${k} ${code(at[k])}` : `reč ${k} je tu već gotova`}. Tu se prefiks završava${later > 0 ? `. Zamka: na mestu ${later} su te dve reči opet iste, ${code(strs[0][later])}, ali to se ne računa, jer prefiks mora da bude neprekidan od početka` : ", šta god da piše dalje"}.` });
        } else f.push({ len: ans.length, say: `Najkraća reč je ${code(ans)}, i njom počinju sve ostale. Duži prefiks ne može da postoji, jer bi bio duži od jedne od reči.` });
      }
      f.push({ len: ans.length, done: true, answer: ans, text: `odgovor: ${show(ans)}`, say: `Odgovor je ${code(ans)}. ${ans ? `Vraćaju se sama slova, a ne njihov broj.` : "Prazan tekst je ispravan odgovor, a ne greška: reči prosto nemaju isti početak."}` });
      return f;
    },
    draw(f, { strs }) {
      return [counter(`reči: ${strs.length}`), ...rows(strs, (i, j) => (f.only && !f.only.includes(i) ? "dim" : f.len == null ? "idle" : j < f.len ? "found" : j === f.bad ? "compare" : f.done ? "dim" : "idle")), ...formula(328, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Poređaj reči jednu ispod druge, sa poravnatim početkom. Koliko kolona sleva ima svuda isto slovo? Te kolone čine odgovor.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>["flower", "flow", "flight"]   ->  "fl"
["dog", "racecar", "car"]      ->  ""</pre>
        <p>U drugom primeru se razlikuju već prva slova, pa je odgovor prazan tekst.</p>`],
      ["Prefiks nije bilo koji zajednički deo", `
        <p>Reči <code>car</code> i <code>racecar</code> imaju zajednički deo <code>car</code>, ali je on u drugoj reči na kraju. Prefiks mora da počne od prvog slova. Zato je zadatak mnogo lakši od traženja zajedničke podniske: početak je poznat, traži se samo <b>dužina</b>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Ima od 1 do 200 reči.</b> Bar jedna uvek postoji, pa sme da se pročita <code>strs[0]</code>.</li>
        <li><b>Svaka reč ima od 0 do 200 slova.</b> Reč dakle može da bude i prazna, i tada je odgovor sigurno prazan.</li>
        <li><b>Slova su mala engleska.</b> Svako zauzima jedan bajt, pa se sme raditi sa bajtovima i seći na bilo kom mestu.</li></ul>`],
      ["Dve osobine na kojima sve počiva", `
        <p><b>Prefiks može samo da se skraćuje.</b> Ako prve tri reči imaju zajednički početak od pet slova, četvrta ga može ostaviti ili skratiti. Nikad ga ne može produžiti.</p>
        <p><b>Dužine su podeljene na „može“ i „ne može“.</b> Ako je zajedničkih pet slova, zajednička su i četiri, i tri. Ako šest nije, nije ni sedam. Zbog toga dužina može da se traži i polovljenjem.</p>`],
      ["Pet načina da se pročita ista tabela", `
        <ol><li>Reč po reč: pamti prefiks i skraćuj ga.</li>
        <li>Kolona po kolona: prvo sva prva slova, pa sva druga.</li>
        <li>Binarna pretraga dužine: pogodi dužinu, pa odbaci pola.</li>
        <li>Trie: spoji iste početke u stablo i gledaj gde se put deli.</li>
        <li>Dve krajnje reči: nađi prvu i poslednju po abecedi i uporedi samo njih.</li></ol>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Kraći redovi.</b> Ako se čita slovo koje reč nema, program prekida rad. Primer je <code>["abc", "ab"]</code>.</li>
        <li><b>Brojanje svih jednakih mesta.</b> Za <code>axcd</code> i <code>abcd</code> se poklapaju tri mesta, ali je prefiks samo <code>a</code>.</li>
        <li><b>Jedna jedina reč.</b> Odgovor je ona sama, a petlja koja počinje od druge reči ne treba ništa da pokvari.</li></ul>`],
    ],
  };

  // ---------- 1. reč po reč ----------
  const shrink = {
    id: "rec_po_rec", tab: "1. Reč po reč", name: "Reč po reč", file: "shrink_prefix", title: "Kreni od cele prve reči, pa je skraćuj", height: 350,
    time: "O(m · n)", space: "O(1)",
    lead: "Na početku je prefiks cela prva reč. Svaka sledeća reč ga ili ostavi ili skrati na deo koji im je zajednički.",
    pro: "Najkraća petlja; reči mogu da stižu jedna po jedna", con: "Čita duge zajedničke početke i kad će ih neka kasnija reč odbaciti",
    why: [["Prednost", "Pamti se samo jedan pogled na prvu reč, a ostale su potrebne samo dok se porede."], ["Mana", "Ako kratak početak ima tek poslednja reč, sav raniji posao je bio uzaludan."]],
    frames({ strs }) {
      const f = [];
      let len = strs[0].length, cmp = 0, said = false;
      f.push({ len, cmp, hl: ["let mut prefix = strs[0].as_str()"], text: `prefix = ${show(strs[0])}`, say: `Dok je viđena samo prva reč, zajednički početak je cela ta reč: ${code(strs[0])}. <code>prefix</code> je pogled na nju, pa skraćivanje ništa ne kopira.` });
      for (let i = 1; i < strs.length; i++) {
        const w = strs[i], k = shared(strs[0].slice(0, len), w), full = k === len, ended = k === w.length;
        cmp += k + (k < len && k < w.length ? 1 : 0);
        f.push({ len, i, k, cmp, hl: [".zip(word.bytes())", ".take_while(|(a, b)| a == b)"], text: `poklapa se: ${k}`,
          say: `Reč ${i} je ${code(w)}. ${full ? `Počinje celim dosadašnjim prefiksom, pa on ostaje isti.` : ended ? `Reč se potrošila posle ${letters(k)}. <code>zip</code> tu staje sam, jer više nema parova.` : `${k ? `Poklapa se ${letters(k)}, a na` : "Na"} mestu ${k} je ${code(strs[0][k])} naspram ${code(w[k])}. ${said ? "Brojanje tu staje." : "<code>take_while</code> staje na prvoj razlici, pa se slova iza nje i ne gledaju, čak i ako su opet ista."}`}` });
        if (!full && !ended) said = true;
        if (!full) {
          len = k;
          f.push({ len, i, cmp, hl: ["prefix = &prefix[..common]"], text: `prefix = ${show(strs[0].slice(0, len))}`, say: `Prefiks se skraćuje na ${code(strs[0].slice(0, len))}. ${i + 1 < strs.length && len ? "Sledeće reči se porede samo sa ovim kraćim delom." : ""}` });
        }
        if (!len) { f.push({ len, i, cmp, stop: true, hl: ["if prefix.is_empty()"], text: "prefix = (prazno)", say: `Prefiks je prazan, a kraći ne postoji. Petlja se prekida${i + 1 < strs.length ? ", i preostale reči se ne čitaju" : ""}.` }); break; }
      }
      const ans = strs[0].slice(0, len);
      f.push({ len, cmp, done: true, answer: ans, hl: ["prefix.to_string()"], text: `odgovor: ${show(ans)}`, say: `Sve što je ostalo od prve reči zajedničko je svima: ${code(ans)}. Poređenja slova je bilo ${cmp}. Tek sada se pravi nov tekst.` });
      return f;
    },
    draw(f, { strs }) {
      return [counter(`poređenja slova: ${f.cmp}`), ...rows(strs, (i, j) => {
        if (f.done) return j < f.len ? "found" : "dim";
        if (i === 0) return j >= f.len ? "dim" : f.k != null && j === f.k ? "compare" : f.k != null && j < f.k ? "found" : "active";
        if (i === f.i && f.k != null) return j < f.k ? "found" : j === f.k && f.k < f.len ? "compare" : "idle";
        return i < (f.i ?? 0) || (i === f.i && f.k == null) ? "dim" : "idle";
      }), ...formula(328, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Zajednički početak za tri reči je isto što i zajednički početak za treću reč i ono što su već imale prve dve. Zato se reči mogu obrađivati jedna po jedna, a pamti se samo dosadašnji rezultat:</p>
        <pre>prefiks(a, b, c) = prefiks(prefiks(a, b), c)</pre>
        <p>Isti oblik imaju zbir i najveći broj u nizu: jedna promenljiva koja se menja prema svakom novom elementu.</p>`],
      ["Zašto je tačno", `
        <p>Posle svake obrađene reči važi: <code>prefix</code> je najduži početak zajednički za sve dosadašnje. Na početku je to očigledno, jer je viđena samo jedna reč.</p>
        <p>Kad stigne nova, zajednički početak svih mora da bude deo starog prefiksa, jer bi inače neka od prethodnih reči smetala. Najduži takav je baš deo u kom se stari prefiks i nova reč poklapaju.</p>`],
      ["Zašto je dovoljno brojati parove", `
        <p>Ne traži se gde je razlika, nego koliko slova ima pre nje. Lanac to kaže skoro rečima: spoji slova u parove, uzimaj dok su jednaka, prebroj.</p>
        <p>Nije potrebna posebna provera dužine. <code>zip</code> daje parove samo dok obe strane imaju elemente, pa kraća reč sama zaustavlja brojanje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>, gde je n broj reči, a m dužina reči. Za 200 reči od po 200 slova to je najviše 40.000 poređenja.</p>
        <p>Najgori slučaj nije samo kad su sve reči iste. Dovoljno je da se sve osim poslednje poklapaju u dugom početku. On se tada poredi iznova za svaku reč, a poslednja ga na kraju odbaci.</p>
        <p><b>Memorija, O(1)</b>, osim rezultata. Prefiks je samo pogled na prvu reč.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>prefix = &prefix[..common]</code> menja na šta promenljiva pokazuje, a ne sam tekst. Zato je <code>let mut prefix</code>, iako je <code>&str</code> nepromenljiv.</li>
        <li><code>&prefix[..common]</code> seče tekst po bajtovima. Kod naših slova rez bi mogao da padne usred slova š, i program bi prekinuo rad. Ovde su slova samo engleska.</li>
        <li><code>for word in &strs[1..]</code> za jednu reč prolazi kroz prazan <a href="../../concepts/isecak.html">isečak</a>, pa poseban slučaj nije potreban.</li></ul>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad reči stižu jedna po jedna, iz datoteke ili sa mreže. Rešenja koja gledaju kolone traže da sve reči budu u memoriji odjednom, a ovom je svaka potrebna samo jednom.</p>`],
    ],
  };

  // ---------- 2. kolona po kolona ----------
  const column = {
    id: "kolone", tab: "2. Kolona po kolona", name: "Kolona po kolona", file: "column_scan", title: "Uporedi isto mesto u svim rečima", height: 350,
    time: "O(m · n)", space: "O(1)",
    lead: "Prvo se proveri prvo slovo svih reči, pa drugo, i tako redom. Prva kolona u kojoj se neka reč razlikuje završava posao.",
    pro: "Nikad ne čita kolone posle kraja odgovora", con: "Za svako slovo skače iz reči u reč, pa su koraci skuplji",
    why: [["Prednost", "Broj pročitanih slova zavisi samo od dužine odgovora, a ne od dužine reči."], ["Mana", "Kad je odgovor dugačak, to je mnogo malih skokova po memoriji."]],
    frames({ strs }) {
      const f = [], a = strs[0];
      let cmp = 0, said = false;
      f.push({ col: 0, cmp, hl: ["let first = strs[0].as_bytes()"], say: `Prva reč, ${code(a)}, služi kao merilo. Prefiks ne može da bude duži od nje, pa je dovoljno proveriti njenih ${letters(a.length)}, jedno po jedno, u svim ostalim rečima.` });
      for (let j = 0; j < a.length; j++) {
        for (let i = 1; i < strs.length; i++) {
          const c = strs[i][j], ok = c === a[j];
          cmp++;
          f.push({ col: j, i, ok, cmp, hl: ok ? [".any(|word| word.as_bytes().get(i) != Some(letter))"] : ["if differs"], text: `${a[j]} ${ok ? "=" : "≠"} ${c ?? "kraj reči"}`,
            say: ok ? `${i === 1 ? `Kolona ${j}, slovo ${code(a[j])}. ` : ""}Reč ${i} na tom mestu ima isto slovo.${i === strs.length - 1 ? ` To je bila poslednja reč, pa je kolona ${j} zajednička.` : ""}`
              : c == null ? `Reč ${i} nema mesto ${j}, jer je kraća. <code>get</code> vraća <code>None</code>, a to nije jednako slovu ${code(a[j])}. Kraj reči tako ne traži posebnu proveru.`
              : `Reč ${i} na mestu ${j} ima ${code(c)} umesto ${code(a[j])}. ${said ? "" : "Metoda <code>any</code> staje čim nađe jednu takvu reč, pa se ostale u ovoj koloni ne čitaju."}` });
          if (!ok) {
            const ans = a.slice(0, j);
            f.push({ col: j, done: true, len: j, cmp, answer: ans, hl: ["return strs[0][..i].to_string()"], text: `odgovor: ${show(ans)}`, say: `Kolona ${j} je prva koja ne valja, pa je zajedničko tačno onoliko slova koliko ima kolona pre nje: ${j}. Odgovor je ${code(ans)}. Poređenja je bilo ${cmp}, a slova posle ove kolone nisu ni pročitana.` });
            return f;
          }
        }
      }
      f.push({ done: true, len: a.length, cmp, answer: a, hl: ["strs[0].clone()"], text: `odgovor: ${show(a)}`, say: `${a ? (strs.length > 1 ? "Nijedna kolona nije odbijena" : "Nema drugih reči koje bi odbile neku kolonu") : "Prva reč je prazna, pa petlja nema nijedan krug"}. Cela prva reč je odgovor: ${code(a)}.` });
      return f;
    },
    draw(f, { strs }) {
      return [counter(`poređenja slova: ${f.cmp}`), ...rows(strs, (i, j) => {
        if (f.done) return j < f.len ? "found" : "dim";
        if (j < f.col) return "found";
        if (j > f.col || f.i == null) return "idle";
        return i === 0 ? "active" : i < f.i ? "seen" : i === f.i ? (f.ok ? "found" : "compare") : "idle";
      }), ...formula(328, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ista tabela slova može da se čita i odozgo nadole umesto sleva nadesno. Kolona je dobra ako u svim rečima ima isto slovo. Prefiks je niz dobrih kolona od početka, pa se staje na prvoj lošoj.</p>`],
      ["Šta se time dobija", `
        <p>Prethodno rešenje ume da pročita dugačak zajednički početak prvih nekoliko reči, pa da ga odbaci zbog poslednje. Ovo to ne može: čim poslednja reč odstupi u prvoj koloni, posao je gotov.</p>
        <p>Ako je odgovor dužine L, pročita se najviše (L + 1) · n slova. Svako rešenje koje samo poredi slova mora da potvrdi bar L · n njih, jer je svako slovo odgovora moralo da se proveri u svakoj reči. Po <b>broju</b> pročitanih slova ovo je zato skoro najbolje moguće.</p>`],
      ["Zašto manje slova ne znači uvek manje vremena", `
        <p>Reči su u memoriji razbacane, svaka na svom mestu. Čitanje po kolonama znači skok na drugu reč za svako slovo, uz proveru dužine. Poređenje dve cele reči ide redom, i procesor ume da uporedi šesnaest i više bajtova odjednom.</p>
        <p>Zato kod dugih zajedničkih početaka rešenja koja porede cele delove reči stignu pre, iako pročitaju isto toliko ili više slova.</p>`],
      ["Zašto je tačno", `
        <p>Kad se stigne do kolone i, sve pre nje su potvrđene, pa je prvih i slova zajedničko. Ako kolona i ne valja, duži prefiks bi morao da je sadrži, što je nemoguće. Ako se potroši cela prva reč, duži prefiks ne postoji jer bi bio duži od nje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b> u najgorem slučaju, kad su sve reči iste. Inače zavisi od dužine odgovora: O(L · n).</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>word.as_bytes().get(i) != Some(letter)</code> jednim poređenjem pokriva dva slučaja: drugačije slovo i prekratku reč. Sa <code>word.as_bytes()[i]</code> bi kratka reč prekinula program.</li>
        <li><code>any</code> vraća <code>true</code> na prvom elementu za koji uslov važi. Za prazan spisak vraća <code>false</code>, pa jedna jedina reč prolazi bez posebnog slučaja.</li>
        <li><code>return</code> unutar petlje i vrednost <code>strs[0].clone()</code> na kraju: petlja se završava prirodno samo ako nijedna kolona nije odbijena.</li></ul>`],
    ],
  };

  // ---------- 3. binarna pretraga ----------
  const binary = {
    id: "binarna", tab: "3. Binarna pretraga", name: "Binarna pretraga dužine", file: "binary_search", title: "Pogodi dužinu, pa odbaci polovinu mogućih", height: 420,
    time: "O(m · n log m)", space: "O(1)",
    lead: "Ako je zajedničko prvih pet slova, zajednička su i prva tri. Dužine su zato podeljene na one koje mogu i one koje ne mogu, i granica se nalazi polovljenjem.",
    pro: "Poredi cele početke odjednom, pa je brža nego što joj složenost kaže", con: "Isti početak proverava više puta",
    why: [["Prednost", "Svaka provera je jedno poređenje bloka memorije po reči."], ["Mana", "Formalno je složenija od običnog čitanja, a ne traži manje slova."]],
    frames({ strs }) {
      const a = strs[0], f = [];
      let low = 0, high = a.length, tries = 0;
      f.push({ low, high, hl: ["let mut high = first.len()"], text: `low = 0, high = ${high}`, say: `Traži se dužina prefiksa, od 0 do ${high}. Dužina 0 uvek može, jer svaka reč počinje praznim tekstom. Duže od prve reči ne može nikako.` });
      while (low < high) {
        const mid = Math.ceil((low + high) / 2), bad = strs.findIndex((w) => !w.startsWith(a.slice(0, mid)));
        tries++;
        f.push({ low, high, mid, hl: ["let middle = (low + high).div_ceil(2)"], text: `middle = (${low} + ${high}) / 2 → ${mid}`, say: `${tries === 1 ? "Prvi pokušaj je srednja dužina" : "Nov pokušaj"}: ${mid}. Pita se da li sve reči počinju sa ${code(a.slice(0, mid))}.${high === low + 1 ? ` Ovde se vidi zašto se zaokružuje <b>naviše</b>: sa ${low} se ne bi saznalo ništa novo, i petlja bi se vrtela zauvek.` : ""}` });
        if (bad < 0) { low = mid; f.push({ low, high, mid, ok: true, hl: ["low = middle;"], text: `low = ${low}, high = ${high}`, say: `Sve reči počinju tako. Dužina ${mid} može, a time i svaka kraća, pa se one više ne proveravaju. ${low < high ? `Ostaje da se vidi može li više, do ${high}.` : "Većih kandidata nema."}` }); }
        else { high = mid - 1; f.push({ low, high, mid, bad, hl: ["high = middle - 1;"], text: `low = ${low}, high = ${high}`, say: `Reč ${bad} ne počinje tako. Dužina ${mid} ne može, pa ne može ni nijedna veća: i one bi sadržale isto neslaganje. ${low < high ? `Ostaje opseg od ${low} do ${high}.` : "Ostala je samo jedna mogućnost."}` }); }
      }
      const ans = a.slice(0, low);
      f.push({ low, high, done: true, answer: ans, hl: ["strs[0][..low].to_string()"], text: `odgovor: ${show(ans)}`, say: `Opseg se sveo na jedan broj, ${low}, pa je odgovor ${code(ans)}. Pokušaja je bilo ${tries}, a mogućih dužina ${a.length + 1}.` });
      return f;
    },
    draw(f, { strs }) {
      const n = strs[0].length + 1, x0 = (W - n * 44) / 2 + 30;
      const m = [counter(f.done ? "dužina je nađena" : `moguća dužina: ${f.low} do ${f.high}`), ...rows(strs, (i, j) => {
        if (f.done) return j < f.low ? "found" : "dim";
        if (f.mid == null || j >= f.mid) return "idle";
        return f.ok ? "found" : f.bad === i ? (j === shared(strs[0], strs[i]) ? "compare" : "seen") : "active";
      })];
      m.push(mark.text("dl", x0 - 14, 336, "dužina", { anchor: "end", cls: "label", size: 15 }));
      for (let k = 0; k < n; k++) m.push(mark.cell("d" + k, x0 + k * 44, 314, 38, 34, k, { size: 16, state: f.done ? (k === f.low ? "found" : "dim") : k < f.low || k > f.high ? (k === f.mid && f.bad != null ? "compare" : "dim") : k === f.mid ? (f.ok ? "found" : "active") : "seen" }));
      return [...m, ...formula(398, f.text)];
    },
    article: [
      ["Ideja", `
        <p><a href="../../concepts/binarna-pretraga.html">Binarna pretraga</a> ne mora da traži broj u nizu. Dovoljno je da se za svaki pokušaj zna u kom smeru je odgovor. Ovde se pogađa <b>dužina</b>, a provera je: da li sve reči počinju sa toliko slova prve?</p>
        <pre>dužina    0   1   2   3   4   5   6
može      da  da  da  da  ne  ne  ne</pre>
        <p>Prvo su sva „da“, pa sva „ne“. Traži se poslednje „da“.</p>`],
      ["Zašto se zaokružuje naviše", `
        <p>Kad uslov važi, piše se <code>low = middle</code>, a ne <code>middle + 1</code>, jer je <code>middle</code> možda baš odgovor. Neka je ostalo <code>low = 3, high = 4</code>. Deljenje zaokruženo naniže daje 3. Provera uspe, <code>low</code> opet postane 3, i petlja se nikad ne završi.</p>
        <p>Zaokruživanje naviše daje 4. Tada ili <code>low</code> poraste ili <code>high</code> opadne. Opšte pravilo: ako se <code>low</code> postavlja na samu sredinu, sredina mora da bude bliža gornjoj granici.</p>`],
      ["Zašto je tačno", `
        <p>Sve vreme važi da je prvih <code>low</code> slova zajedničko, a da više od <code>high</code> nije. Na početku je to tačno, i oba grananja to čuvaju. Kad se granice izjednače, ostaje samo jedna dužina koja ispunjava oba uslova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n log m).</b> Pokušaja ima najviše osam za reči od 200 slova, a svaki može da uporedi i do 200 slova u svakoj reči. U teoriji je to <b>lošije</b> od običnog čitanja. Polovljenje se isplati kad je provera jeftina, a ovde ona sama prolazi kroz sve reči.</p>
        <p>U praksi nije tako crno. <code>starts_with</code> poredi ceo blok bajtova odjednom, a čim jedna reč ne odgovara, provera staje. Izmereno vreme zato ne prati redosled složenosti.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(low + high).div_ceil(2)</code> deli i zaokružuje naviše.</li>
        <li><code>starts_with</code> nad bajtovima sme da dobije i duži početak od same reči. Tada samo vraća <code>false</code>, pa provera dužine nije potrebna.</li>
        <li><code>high = middle - 1</code> ne može ispod nule: <code>middle</code> je zbog zaokruživanja bar 1.</li></ul>`],
      ["Šta poneti iz ovog rešenja", `
        <p>Vredi ga znati zbog obrasca, a ne zbog ovog zadatka: kad se odgovor deli na „može“ i „ne može“, može da se traži polovljenjem. Uz to pokazuje da polovljenje nije besplatno ubrzanje, nego zavisi od cene jedne provere.</p>`],
    ],
  };

  // ---------- 4. trie ----------
  /** Stablo svih reči: čvorovi redom kojim nastaju, sa rasporedom za crtanje. */
  function treeOf(strs) {
    const nodes = [{ ch: "", depth: 0, parent: -1, kids: {}, id: 0 }];
    const paths = strs.map((w) => {
      let at = 0;
      return [...w].map((c) => {
        if (nodes[at].kids[c] == null) { nodes.push({ ch: c, depth: nodes[at].depth + 1, parent: at, kids: {}, id: nodes.length }); nodes[at].kids[c] = nodes.length - 1; }
        return (at = nodes[at].kids[c]);
      });
    });
    let leaf = 0;
    const place = (k) => { const kids = Object.values(nodes[k].kids).map(place); return (nodes[k].row = kids.length ? (kids[0] + kids.at(-1)) / 2 : leaf++); };
    place(0);
    return { nodes, paths, leaves: leaf };
  }
  const trie = {
    id: "trie", tab: "4. Trie", name: "Trie", file: "trie", title: "Spoji iste početke u jedno stablo", height: 430,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Svaka reč je put kroz stablo, slovo po slovo. Reči sa istim početkom dele isti deo puta. Zajednički početak svih je put od korena do prvog mesta kroz koje ne prolaze sve.",
    pro: "Kad se jednom napravi, odgovara i na mnoga druga pitanja o počecima", con: "Za jedno pitanje je preskupo: pravi čvor za svaki novi početak",
    why: [["Prednost", "U stablu ostaju svi počeci, pa je sledeće pitanje skoro besplatno."], ["Mana", "Pročita svako slovo svake reči i za to zauzima mnogo memorije."]],
    frames({ strs }) {
      const t = treeOf(strs), passed = t.nodes.map(() => 0), made = new Set([0]), f = [], n = strs.length;
      const snap = (o) => f.push({ made: new Set(made), passed: [...passed], path: [], ...o });
      snap({ hl: ["let mut nodes = vec![Node::default()]"], say: "Na početku postoji samo koren. On ne nosi slovo, jer predstavlja prazan početak, koji imaju sve reči. Svaki čvor će pamtiti i koliko reči kroz njega prolazi; taj broj je ispod slova." });
      strs.forEach((w, i) => {
        const path = t.paths[i], old = path.filter((k) => made.has(k)), fresh = path.filter((k) => !made.has(k));
        if (!w) return snap({ word: i, text: `reč ${i}: (prazno)`, hl: ["for word in &strs"], say: `Reč ${i} je prazna. Nema nijedno slovo, pa ostaje u korenu i ne menja nijedan broj.` });
        old.forEach((k) => passed[k]++);
        if (old.length) snap({ word: i, path: old, text: `reč ${i}: ${w}`, hl: ["at = nodes[at].children[slot];", "nodes[at].passed += 1"], say: `Reč ${code(w)}: početak ${code(w.slice(0, old.length))} već postoji, pa se samo prolazi kroz njega i svaki broj raste za jedan.${fresh.length ? "" : " Novih čvorova nema, jer cela reč leži na postojećem putu."}` });
        if (fresh.length) {
          fresh.forEach((k) => { made.add(k); passed[k]++; });
          snap({ word: i, path, fresh, text: `reč ${i}: ${w}`, hl: ["nodes.push(Node::default())", "nodes[at].children[slot] = new"], say: `${old.length ? `Za ostatak, ${code(w.slice(old.length))}, puta nema. Na tom mestu se stablo grana` : `Reč ${code(w)} nema nijedan poznat početak`}, pa se ${fresh.length === 1 ? "dodaje nov čvor" : `dodaje čvorova: ${fresh.length}`}, sa brojem 1.` });
        }
      });
      const a = strs[0], walked = [];
      snap({ walk: [0], text: "length = 0", hl: ["let mut length = 0"], say: `Stablo je gotovo i ima ${t.nodes.length - 1} ${plural(t.nodes.length - 1, "čvor", "čvora", "čvorova")} osim korena. Sada se ide putem prve reči, od korena, dok god kroz čvor prolaze sve reči, dakle njih ${n}.` });
      let len = 0;
      for (let j = 0; j < a.length; j++) {
        const k = t.paths[0][j];
        if (passed[k] < n) { snap({ walk: [0, ...walked], bad: k, text: `${passed[k]} < ${n}`, hl: ["if nodes[at].passed < strs.len()"], say: `Kroz čvor ${code(a[j])} prolazi ${passed[k]} od ${n} reči. Bar jedna je pre njega skrenula ili se završila, pa on više nije zajednički.` }); break; }
        walked.push(k); len++;
        snap({ walk: [0, ...walked], text: `length = ${len}`, hl: ["length += 1"], say: `Kroz čvor ${code(a[j])} prolaze sve reči, ${passed[k]} od ${n}. ${j ? "Prefiks je duži za još jedno slovo." : "To znači da svaka počinje ovim slovom."}` });
      }
      const ans = a.slice(0, len);
      snap({ walk: [0, ...walked], done: true, answer: ans, text: `odgovor: ${show(ans)}`, hl: ["strs[0][..length].to_string()"], say: `Put na kom su sve reči zajedno ima ${letters(len)}, pa je odgovor ${code(ans)}. Za to je pročitano svako slovo svake reči, i ona posle prve razlike.` });
      return f;
    },
    draw(f, { strs }) {
      const t = treeOf(strs), deep = Math.max(1, ...t.nodes.map((k) => k.depth)), sx = Math.min(84, 640 / deep), x0 = (W - deep * sx) / 2 - 22;
      const gap = 64, y0 = 62 + (5 - t.leaves) * gap / 2, at = (k) => [x0 + k.depth * sx, y0 + k.row * gap];
      const links = [], cells = [];
      for (const k of t.nodes) {
        if (!f.made.has(k.id)) continue;
        const [x, y] = at(k), walked = f.walk?.includes(k.id);
        const state = k.id === f.bad ? "compare" : f.fresh?.includes(k.id) ? "found" : f.path.includes(k.id) ? "active" : walked ? "found" : f.done ? "dim" : "idle";
        cells.push(mark.cell("k" + k.id, x, y, 44, 36, k.id ? k.ch : "koren", { size: k.id ? 19 : 13, sub: k.id ? f.passed[k.id] : "", state }));
        if (k.id) { const [px, py] = at(t.nodes[k.parent]); links.push(mark.link("l" + k.id, px + 46, py + 18, x - 2, y + 18, { state: f.fresh?.includes(k.id) || walked ? "found" : f.path.includes(k.id) ? "active" : "idle" })); }
      }
      return [counter(`čvorova: ${f.made.size - 1} · reči: ${strs.length}`), ...links, ...cells, ...formula(412, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Kad se u rečniku traži reč, prvo se bira slovo, pa pod njim sledeće. <a href="../../concepts/trie.html">Trie</a> je takvo stablo: svaki korak nadole je jedno slovo, a put od korena do čvora je jedan početak reči.</p>
        <p>Reči sa istim početkom idu istim putem, pa se on čuva samo jednom. Tamo gde se prvi put razlikuju, put se grana.</p>`],
      ["Kako se iz stabla čita odgovor", `
        <p>Uz svaki čvor se broji koliko reči kroz njega prolazi. Ako je broj jednak ukupnom broju reči, njegov početak imaju sve. Zato je dovoljno ići putem bilo koje reči, na primer prve, i stati kod prvog manjeg broja.</p>
        <p>Često se umesto toga proverava da li čvor ima tačno jedno dete. Tada mora da se pazi i na reč koja se tu <b>završava</b>: kod <code>ab</code> i <code>abc</code> čvor <code>b</code> ima jedno dete, ali je odgovor <code>ab</code>. Brojanje tu zamku nema.</p>`],
      ["Zašto je ovde preskupo", `
        <p>Pravljenje stabla čita sva slova, i ona daleko iza prve razlike. Za svaki novi početak nastaje čvor sa 26 mesta za decu, dakle preko 200 bajtova po slovu. Dvesta nasumičnih reči od 200 slova znači skoro 40.000 čvorova i više megabajta memorije, da bi se saznala jedna kratka dužina.</p>
        <p>Trie se isplati kad se <b>jednom</b> napravi, a <b>mnogo puta</b> pita: koje reči počinju sa „pre“, koliko ih ima, da li postoji baš ova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: po jedan korak za svako slovo svake reči. Za razliku od ostalih rešenja, to je uvek toliko, a ne samo u najgorem slučaju.</p>
        <p><b>Memorija, O(m · n)</b>, kad se reči rano razlikuju. Ako su sve iste, čvorova ima samo m.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Svi čvorovi su u jednom <code>Vec&lt;Node&gt;</code>, a deca su indeksi u njemu. Stablo sa pokazivačima (<code>Box</code>) je moguće, ali je šetnja kroz njega uz izmene teža za kompajler.</li>
        <li>Indeks 0 ima dvostruku ulogu: to je mesto korena, pa nijedno dete ne može da ga ima. Zato nula znači „deteta nema“.</li>
        <li><code>#[derive(Default)]</code> pravi prazan čvor: sve nule.</li>
        <li><code>let new = nodes.len();</code> se računa pre dodavanja, jer je to indeks koji će nov čvor dobiti.</li></ul>`],
    ],
  };

  // ---------- 5. dve krajnje reči ----------
  const minMax = {
    id: "krajnje_reci", tab: "5. Krajnje reči", name: "Dve krajnje reči", file: "min_max", best: true, technique: [], title: "Uporedi samo prvu i poslednju po abecedi", height: 350,
    time: "O(m · n)", space: "O(1)",
    lead: "Nađi reč koja je po abecedi prva i onu koja je poslednja. Sve ostale su između njih, pa ono što je zajedničko ovim dvema zajedničko je svima.",
    pro: "Najkraći kod, a slova se porede u velikim blokovima", con: "Pročita sve reči i kad se prve dve odmah razlikuju",
    why: [["Prednost", "Poređenje reči po abecedi je gotova i veoma brza operacija."], ["Cena", "Treba obrazložiti zašto ostale reči ne moraju ni da se pogledaju."]],
    frames({ strs }) {
      const n = strs.length, idx = [...strs.keys()], f = [];
      const before = (i, j) => strs[i] < strs[j] || (strs[i] === strs[j] && i < j);
      const order = idx.map((i) => idx.filter((j) => before(j, i)).length);
      const lo = order.indexOf(0), hi = order.indexOf(n - 1), low = strs[lo], high = strs[hi];
      f.push({ hl: ["let low = strs.iter().min()"], say: n === 1 ? `Reč je samo jedna, pa je ona i prva i poslednja po abecedi.` : `Reči se porede kao u rečniku: odlučuje prvo slovo na kom se razlikuju. Ako je jedna reč početak druge, kraća ide pre. Jednim prolazom se nađe najmanja, a drugim najveća.` });
      f.push({ lo, hl: ["let low = strs.iter().min()"], text: `low = ${show(low)}`, say: `Prva po abecedi je reč ${lo}, ${code(low)}.${n > 1 ? " Reči se pri tome ne premeštaju i ne kopiraju: <code>min</code> vraća samo referencu na jednu od njih." : ""}` });
      f.push({ lo, hi, hl: ["let high = strs.iter().max()"], text: `low = ${show(low)}, high = ${show(high)}`, say: `Poslednja po abecedi je reč ${hi}, ${code(high)}.${low === high && n > 1 ? " Prva i poslednja su jednake, pa su jednake i sve između." : ""}` });
      if (n > 2) f.push({ lo, hi, order, hl: ["let high = strs.iter().max()"], text: "sve ostale su između", say: `Ovako bi reči izgledale poređane. Program ih ne ređa, ovo je samo za objašnjenje. Ako prva i poslednja počinju istim slovima, i svaka reč između njih mora tako da počne: inače bi po abecedi bila pre prve ili posle poslednje.` });
      const k = shared(low, high);
      for (let j = 0; j < k; j++) f.push({ lo, hi, order, k: j, ok: true, hl: [".zip(high.bytes())", ".take_while(|(a, b)| a == b)"], text: `${low[j]} = ${high[j]}`, say: `Mesto ${j}: obe reči imaju ${code(low[j])}. ${j ? "" : n > 2 ? "Bez ijednog novog čitanja znamo da ga imaju i sve ostale." : ""}` });
      if (k < low.length && k < high.length) f.push({ lo, hi, order, k, ok: false, hl: [".take_while(|(a, b)| a == b)"], text: `${low[k]} ≠ ${high[k]}`, say: `Mesto ${k}: ${code(low[k])} i ${code(high[k])} se razlikuju, pa brojanje staje. Duži zajednički početak nemaju ni ove dve reči, a kamoli sve.` });
      else f.push({ lo, hi, order, k, hl: [".zip(high.bytes())"], text: `common = ${k}`, say: `Reč ${code(low)} je potrošena, pa parova više nema i <code>zip</code> staje. Prva po abecedi je cela sadržana na početku poslednje.` });
      const ans = low.slice(0, k);
      f.push({ lo, hi, order, done: true, k, answer: ans, hl: ["low[..common].to_string()"], text: `odgovor: ${show(ans)}`, say: `Zajedničko je prvih ${letters(k)}: ${code(ans)}. Slova su na kraju upoređena samo u dve reči${n > 2 ? `, a ispravnost za preostal${n === 3 ? "u jednu" : `e ${n - 2}`} sledi iz abecednog reda` : ""}.` });
      return f;
    },
    draw(f, { strs }) {
      const edge = (i) => i === f.lo || i === f.hi;
      return [counter(f.order ? "poređano po abecedi" : "redosled iz ulaza"), ...rows(strs, (i, j) => {
        if (f.done) return j < f.k ? "found" : "dim";
        if (f.k != null) return !edge(i) ? (j < f.k ? "seen" : "dim") : j < f.k ? "found" : j === f.k ? (f.ok ? "found" : f.ok === false ? "compare" : "idle") : "idle";
        return i === f.lo ? "active" : i === f.hi ? "compare" : "idle";
      }, { order: f.order, label: (i) => (i === f.lo && i === f.hi ? "prva i posl." : i === f.lo ? "prva" : i === f.hi ? "poslednja" : null) }), ...formula(328, f.text)];
    },
    article: [
      ["Ideja", `
        <p>U rečniku su reči sa istim početkom jedna do druge. Ako strana počinje rečju <code>preko</code>, a završava se rečju <code>prevoz</code>, svaka reč na njoj počinje sa <code>pre</code>. Ne mora nijedna da se pročita.</p>
        <p>Zato nije potrebno porediti sve reči međusobno. Dovoljno je naći dve krajnje po abecedi i uporediti samo njih.</p>`],
      ["Zašto je tačno", `
        <p>Neka prva i poslednja reč imaju zajednički početak P, i neka je w neka reč između njih. Pretpostavimo da w ne počinje sa P. Na prvom mestu gde se razlikuje od P ima manje ili veće slovo, ili se pre toga završila.</p>
        <ul><li>Ako ima manje slovo, ili se završila ranije, po abecedi je pre svake reči koja počinje sa P, pa i pre prve. To je nemoguće.</li>
        <li>Ako ima veće slovo, ona je posle svake reči koja počinje sa P, pa i posle poslednje. I to je nemoguće.</li></ul>
        <p>Dakle sve reči počinju sa P. Duži zajednički početak ne postoji, jer ga nemaju ni krajnje dve.</p>`],
      ["Nije potrebno sortiranje", `
        <p>Isto rešenje se često piše tako što se reči prvo sortiraju, pa se uporede prva i poslednja. Sortiranje međutim uredi i sve između, a to niko ne koristi. Najmanja i najveća reč se nađu u dva obična prolaza, pa je složenost manja: O(m · n) umesto O(m · n log n).</p>`],
      ["Zašto je brzo iako čita sve", `
        <p>Ovo rešenje uvek prođe kroz sve reči, i to dvaput. Ali svako poređenje je jedan poziv gotove funkcije nad dva bloka memorije. Ona poredi mnogo bajtova odjednom i staje na prvoj razlici. Ručna petlja po slovima ide bajt po bajt.</p>
        <p>Kod reči koje se rano razlikuju, poređenje i ovde stane posle nekoliko slova, pa se ne čita više nego što treba.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Dva prolaza, sa po jednim poređenjem reči u svakom koraku. Za 200 reči to je manje od 400 poređenja reči. Najgore je kad su sve iste, jer se tada svako čita do kraja.</p>
        <p><b>Memorija, O(1).</b> Pamte se dve reference.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>min()</code> vraća <code>Option</code>, jer prazan spisak nema najmanji element. Zadatak garantuje bar jednu reč, pa <code>expect</code> sa porukom kaže zašto se to ne može desiti.</li>
        <li><code>String</code> se poredi po bajtovima. Za mala engleska slova je to isto što i abecedni red. Za dokaz nije ni bitno koji je red, samo da se odlučuje na prvom mestu razlike.</li>
        <li><code>low</code> i <code>high</code> su tipa <code>&String</code>. Ništa se ne kopira do poslednjeg reda.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad treba nešto utvrditi za celu grupu, vredi zapitati se da li je dovoljno proveriti <b>krajnje</b> članove. Isto važi i za brojeve: da bi se znalo da li su svi u nekom opsegu, dovoljni su najmanji i najveći.</p>`],
    ],
  };

  LC.start({
    number: 14, title: "Longest Common Prefix", difficulty: "Lako", url: "https://leetcode.com/problems/longest-common-prefix/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: običan prolaz kroz slova, izbor metode ne pravi razliku",
      summary: "Nađi najduži početak koji imaju sve reči.",
      topics: ["Strings"],
      techniques: ["Binary search"],
      structures: ["Trie", "String"],
      rust: ["any and all", "zip", "take_while", "as_bytes", "enumerate"],
    },
    input: {
      fields: [{ id: "strs", label: "strs", size: 34 }],
      presets: [
        { label: "Dva skraćivanja i zamka", values: { strs: "prevoz, prevod, prelaz, preko" } },
        { label: "LeetCode 1", values: { strs: "flower, flow, flight" } },
        { label: "LeetCode 2: ništa zajedničko", values: { strs: "dog, racecar, car" } },
        { label: "Najkraća reč je odgovor", values: { strs: "kosa, kos, kosilica" } },
        { label: "Poslednja kvari sve", values: { strs: "krava, krava, krava, trava" } },
        { label: "Sve su iste", values: { strs: "voda, voda, voda" } },
        { label: "Prazna reč", values: { strs: "more, , mort" } },
        { label: "Samo jedna reč", values: { strs: "oblak" } },
      ],
      parse(v) {
        const strs = v.strs.replace(/["[\]]/g, "").split(",").map((w) => w.trim());
        if (strs.length > 5) throw new Error("Za prikaz je dozvoljeno najviše 5 reči, odvojenih zarezom.");
        for (const w of strs) {
          if (!/^[a-z]*$/.test(w)) throw new Error(`„${w}“: dozvoljena su samo mala engleska slova.`);
          if (w.length > 8) throw new Error(`„${w}“: za prikaz reč sme da ima najviše 8 slova.`);
        }
        return { strs };
      },
      random(rnd) {
        const k = 1 + Math.floor(rnd() * 3), word = (n) => Array.from({ length: n }, () => "abc"[Math.floor(rnd() * k)]).join("");
        const start = word(Math.floor(rnd() * 4));
        return { strs: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => (rnd() < 0.85 ? start : "") + word(Math.floor(rnd() * 5))) };
      },
      /** Nezavisno od scena: ans imaju sve reči, a za jedno slovo duži početak nemaju. */
      valid: ({ strs }, ans) => strs.every((w) => w.startsWith(ans)) && !(strs[0].length > ans.length && strs.every((w) => w.startsWith(strs[0].slice(0, ans.length + 1)))),
    },
    scenes: [task, shrink, column, binary, trie, minMax],
    compare: {
      nLabel: "broj reči",
      layouts: [["same", "sve reči iste"], ["late", "odstupa poslednja"], ["random", "zajednička tri slova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaka reč ima 200 slova, koliko zadatak najviše dozvoljava. Reči najviše sme da bude 200; veći ulaz je tu da se vidi kako vreme raste. Meri se i oslobađanje ulaznih reči.",
      verdictTitle: "Izabrano: dve krajnje reči",
      verdict(bench, num) {
        const at = (layout, n = 200) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const names = ["same", "late", "random"], worst = (f) => Math.max(...names.map((l) => at(l)[f])), x = (f) => round(worst(f) / worst("min_max")), us = (v) => round(v / 1000);
        const late = at("late");
        return `<p>Četiri od pet rešenja imaju istu složenost u najgorem slučaju, O(m · n), pa odlučuje merenje. Za 200 reči od po 200 slova najsporiji raspored kod ovog rešenja traje ${us(worst("min_max"))} µs. Najsporiji raspored za binarnu pretragu je ${x("binary_search")} puta duži, za reč po reč ${x("shrink_prefix")}, a za kolone ${x("column_scan")} puta.</p>
        <ul><li><b>Zašto ne reč po reč:</b> poredi slovo po slovo, i dugačak početak čita iznova za svaku reč. Kad reči stižu jedna po jedna, ipak je najbolji izbor.</li>
        <li><b>Zašto ne kolona po kolona:</b> čita najmanje slova, ali za svako skače u drugu reč.</li>
        <li><b>Zašto ne binarna pretraga:</b> lošija složenost, jer isti početak proverava više puta. Pošto poredi cele blokove, u merenju ipak pretiče rešenja koja idu slovo po slovo kad su reči iste.</li>
        <li><b>Zašto ne trie:</b> pravi čvor za svaki početak, a pitanje je samo jedno. U najgorem rasporedu je ${x("trie")} puta sporiji.</li>
        <li><b>Gde izabrano rešenje gubi:</b> kad odstupa samo poslednja reč, kolone stanu odmah i ${late.column_scan < late.min_max ? `${round(late.min_max / late.column_scan)} puta su brže` : "približno su jednako brze"}. Ovde se sve reči ipak pročitaju.</li></ul>`;
      },
      article: [
        ["Pet redosleda čitanja iste tabele", `
          <p>Sva rešenja gledaju istu tabelu slova. Reč po reč je čita po redovima, kolone po kolonama. Binarna pretraga čita pravougaonike različite širine. Trie je pročita celu i prepiše u stablo. Dve krajnje reči koriste abecedni red da bi preskočile poređenje ostalih.</p>
          <p>Nijedno ne može da izbegne osnovni posao: ako je odgovor dug, svako njegovo slovo mora nekako da se potvrdi u svakoj reči.</p>`],
        ["Blok ili slovo po slovo", `
          <p>Ovo je primer gde ista složenost krije veliku razliku. Kad se porede dve cele reči, biblioteka koristi naredbe procesora koje odjednom obrade šesnaest ili više bajtova. Petlja koja ide slovo po slovo to ne može, jer za svako pita da li je vreme da se stane.</p>
          <p>Zato u rasporedu „sve reči iste“ prednjače dva rešenja koja porede blokove, krajnje reči i binarna pretraga, iako je druga po složenosti najlošija.</p>`],
        ["Kako raspored menja redosled", `
          <p>Izaberi „odstupa poslednja“. Rešenju reč po reč ne pomaže ništa: do poslednje reči ne zna da je sav posao bio uzaludan. Kolone stanu već u prvoj koloni.</p>
          <p>Izaberi „zajednička tri slova“. Tada sva rešenja osim stabla stanu posle nekoliko slova po reči, i razlike skoro nestaju. Krajnje reči su tu čak malo sporije, jer uvek pročitaju niz reči od početka do kraja, pa tek onda porede. Stablo jedino ne zna unapred gde je kraj, pa prepiše sve.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Sve reči su u memoriji:</b> dve krajnje reči.</li>
          <li><b>Reči stižu redom, ili ih je previše za memoriju:</b> reč po reč.</li>
          <li><b>Reči su dugačke, a očekuje se kratak odgovor:</b> kolona po kolona.</li>
          <li><b>Niz je već sortiran:</b> uporedi prvu i poslednju, i gotovo je bez ijednog prolaza.</li>
          <li><b>Mnogo pitanja o počecima istih reči:</b> trie.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sortiranje, pa prva i poslednja reč.</b> Ista ideja kao izabrano rešenje, ali uz O(m · n log n) i uređivanje reči koje niko ne gleda.</li>
          <li><b>Podela na pola.</b> Nađe se prefiks leve i desne polovine reči, pa prefiks ta dva. Broj poređenja je isti kao reč po reč, uz dodatni stek. Korisno je tek ako se polovine obrađuju na više jezgara.</li></ul>`],
      ],
    },
  });
})();
