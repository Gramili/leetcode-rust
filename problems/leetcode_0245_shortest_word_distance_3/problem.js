// Shortest Word Distance III: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
    for (const i of placesOf(words, a)) for (const j of placesOf(words, b)) if (i !== j && (!best || Math.abs(i - j) < best.d)) best = { d: Math.abs(i - j), i, j };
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
  const hits = (words, a, b) => range(words.length).filter((i) => words[i] === a || words[i] === b);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta ako su obe reči iste", height: 230,
    lead: "Sve je kao u <a href=\"../leetcode_0243_shortest_word_distance/index.html\">zadatku 243</a>, osim jedne rečenice: dve zadate reči <b>smeju da budu iste</b>. Tada se traže dve različite pojave te reči.",
    frames({ words, a, b }) {
      const f = [], A = placesOf(words, a), best = nearest(words, a, b), same = a === b, all = hits(words, a, b);
      f.push({ say: `Traži se rastojanje između ${code(a)} i ${code(b)}. ${same ? "To je ista reč, navedena dvaput." : "Ovog puta su različite, pa je zadatak isti kao 243."}` });
      f.push({ mark: true, say: same ? `Reč ${code(a)} je na mestima ${A.join(", ")}. Par čine dve <b>različite</b> pojave. Zadatak garantuje da ih ima bar dve.` : `Tražene reči stoje na mestima ${all.join(", ")}. Par čine jedna ${code(a)} i jedna ${code(b)}.` });
      f.push({ mark: true, trap: 1, say: same ? "Zašto rešenje iz zadatka 243 ne radi: svaka pojava je „prva reč“, pa se grana <code>else if</code> za drugu nikad ne izvrši. Njeno mesto ostane prazno, i nijedno rastojanje se ne izmeri." : "Kad bi reči bile iste, rešenje iz zadatka 243 bi svaku pojavu zapisivalo kao prvu reč. Grana <code>else if</code> za drugu se ne bi izvršila, i nijedno rastojanje ne bi bilo izmereno." });
      f.push({ mark: true, trap: 2, say: `Ako se umesto toga napišu dva odvojena <code>if</code>, ${same ? "oba mesta se postave na istu pojavu, i odgovor je 0" : "za iste reči bi se oba mesta postavila na istu pojavu, i odgovor bi bio 0"}. ${same ? "Nijedna od te dve greške se ne vidi u primeru sa različitim rečima." : "U ovom primeru se nijedna od te dve greške ne vidi, jer su reči različite."}` });
      f.push({ pair: [best.i, best.j], state: "found", answer: best.d, say: `Najbliži ispravan par je na mestima ${Math.min(best.i, best.j)} i ${Math.max(best.i, best.j)}. Odgovor je <b>${best.d}</b>.` });
      return f;
    },
    draw(f, { words, a, b }) {
      const n = words.length, m = wordRow(words, (i) => (f.pair ? (f.pair.includes(i) ? "found" : kind(words, a, b)(i) === "idle" ? "idle" : "seen") : f.mark ? kind(words, a, b)(i) : "idle"));
      if (f.pair) m.push(bow("p", ...f.pair, n, "found"));
      if (f.trap) m.push(mark.cell("t1", 60, 176, 300, 36, "else if: last2 ostaje None", { size: 14, state: "compare" }), ...(f.trap > 1 ? [mark.cell("t2", 400, 176, 300, 36, "dva if: |i − i| = 0", { size: 14, state: "compare" })] : []));
      else m.push(mark.text("t", W / 2, 198, f.pair ? `rastojanje ${Math.abs(f.pair[0] - f.pair[1])}` : `traže se: ${a}, ${b}`, { anchor: "middle", cls: "strong", size: 18 }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za spisak ${code('["practice", "makes", "perfect", "coding", "makes"]')} i reči <code>makes</code> i <code>coding</code> odgovor je 1, kao i u zadatku 243. Za <code>makes</code> i <code>makes</code> odgovor je 3: mesta 1 i 4.</p>
        <p>Zadatak je na LeetCode-u zaključan (premium), pa su tekst i ograničenja ovde po sećanju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Spisak ima do 100.000 reči, a svaka od 1 do 10 malih slova.</li>
        <li>Obe reči su u spisku. <b>Kad su iste, predstavljaju dve pojedinačne reči iz spiska</b>, pa se ta reč pojavljuje bar dvaput.</li></ul>`],
      ["Dve greške iz istog razloga", `
        <p>Rešenje zadatka 243 pamti poslednje mesto prve i poslednje mesto druge reči. Kad su iste, to su dva imena za istu stvar.</p>
        <ul><li><b>Sa <code>else if</code>:</b> uslov za prvu reč uvek pobedi, <code>last2</code> ostane <code>None</code>, i <code>best</code> ostane <code>usize::MAX</code>. Pretvoren u <code>i32</code> to je −1.</li>
        <li><b>Sa dva <code>if</code>:</b> oba mesta se postave na i, pa se izmeri 0.</li></ul>
        <p>Ovo je dobar primer za testove: funkcija koja prima dve vrednosti istog tipa treba da bude isprobana i sa dve <b>jednake</b>.</p>`],
      ["Tri načina", `
        <ol><li><b>Gruba sila</b> uz uslov da mesta nisu ista.</li>
        <li><b>Dva slučaja:</b> za iste reči poseban prolaz, za različite onaj iz zadatka 243.</li>
        <li><b>Poslednji pogodak:</b> jedno zapamćeno mesto, i isti postupak za oba slučaja.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Svi parovi, osim mesta sa samim sobom", height: 270,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaku pojavu prve reči ceo spisak se pretraži za drugu. Jedina razlika prema zadatku 243 je uslov <code>i != j</code>.",
    pro: "Jedan dodatni uslov pokriva i iste reči", con: "Za iste reči meri svaki par dvaput; za česte reči je kvadratno",
    why: [["Prednost", "Izmena je mala i očigledno tačna."], ["Mana", "Kad su reči iste, par (p, q) se meri i kao (q, p)."]],
    frames({ words, a, b }) {
      const f = [], B = placesOf(words, b), A = placesOf(words, a);
      let best = null, count = 0, self = false, twice = false;
      f.push({ best, count, hl: ["let mut best = usize::MAX;"], say: `Nijedan par još nije viđen. Prolaz traži prvu reč, ${code(a)}.` });
      A.forEach((i, k) => {
        f.push({ i, best, count, hl: ["for (j, second) in words_dict.iter().enumerate()"], say: `${code(a)} je na mestu ${i}. ${k === 0 ? "Kreće nov prolaz od početka spiska." : "Opet prolaz od početka."}` });
        B.forEach((j) => {
          if (i === j) { if (!self) f.push({ i, j, self: true, best, count, hl: ["if i != j && *second == word2"], say: `Prolaz je stigao do samog mesta ${i}. Reč jeste ${code(b)}, ali to je <b>ista pojava</b>. Bez uslova <code>i != j</code> bi se ovde upisalo 0, i to bi bio odgovor.` }); self = true; return; }
          const d = Math.abs(i - j), better = best == null || d < best; if (better) best = d; count++;
          const again = a === b && j < i && !twice; if (again) twice = true;
          f.push({ i, j, best, count, better, hl: ["best = best.min(i.abs_diff(j));"], say: `Mesta ${i} i ${j}: rastojanje ${d}. ${better ? "Najmanje do sada." : `Ne popravlja ${best}.`}${again ? ` Isti par je već meren kao ${j} i ${i}: kad su reči iste, svaki se meri dvaput.` : ""}` });
        });
      });
      f.push({ best, count, done: true, answer: best, hl: ["best as i32"], say: `Odgovor je <b>${best}</b>, posle ${count} ${plural(count, "izmerenog rastojanja", "izmerena rastojanja", "izmerenih rastojanja")}.` });
      return f;
    },
    draw(f, { words, a, b }) {
      const n = words.length, m = wordRow(words, (i) => (f.self && i === f.i ? "ghost" : i === f.i ? "active" : i === f.j ? (f.better ? "found" : "compare") : f.done && (words[i] === a || words[i] === b) ? "seen" : "idle"));
      if (f.j != null && !f.self) m.push(bow("p", f.i, f.j, n, f.better ? "found" : "compare"));
      return [...m, ...boxes(200, [["best", "best", f.best, f.done || f.better ? "found" : "idle"], ["count", "izmerenih rastojanja", f.count, "seen"]])];
    },
    article: [
      ["Ideja", `<p>Ista kao ${concept("gruba-sila", "gruba sila")} u <a href="../leetcode_0243_shortest_word_distance/index.html#gruba_sila">zadatku 243</a>. Tamo uslov <code>i != j</code> nije bio potreban, jer na jednom mestu ne mogu da stoje dve različite reči.</p>`],
      ["Zašto je tačno", `<p>Pregleda se svaki par različitih mesta na kojima su prva i druga reč. Kad su reči iste, svaki par se vidi iz oba smera, a najmanji broj se od toga ne menja.</p>`],
      ["Zamka: red uslova", `<p>Provera mora da poredi <b>mesta</b>, a ne reči. Uslov „ako su reči iste, preskoči“ bi izbacio baš parove koji se traže.</p>`],
      ["Složenost", `<p>Ako se prva reč pojavljuje p puta, čita se n + p · n reči. <b>Vreme, O(n²)</b> kad je p srazmerno n: za 100.000 reči, od kojih je svaka deseta tražena, to je milijarda poređenja. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<p><code>i != j</code> stoji ispred poređenja teksta. Operator <code>&amp;&amp;</code> desnu stranu računa samo kad je leva tačna, pa se jeftinija provera piše prva.</p>`],
    ],
  };

  // ---------- 2. dva slučaja ----------
  const cases = {
    id: "dva_slucaja", tab: "2. Dva slučaja", name: "Dva slučaja", file: "two_cases", technique: ["Two pointers"], title: "Poseban postupak za iste reči", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Na početku se proveri da li su reči iste. Ako jesu, meri se rastojanje do prethodne pojave. Ako nisu, radi se tačno kao u zadatku 243.",
    pro: "Svaka grana je jednostavna i lako se čita sama za sebe", con: "Dva prolaza u kodu, pa svaka kasnija izmena mora na dva mesta",
    why: [["Prednost", "Grana za različite reči je već proverena u zadatku 243."], ["Mana", "Kod je dvostruko duži, a razlikuje se samo u tome šta se pamti."]],
    frames({ words, a, b }) {
      const f = [], same = a === b;
      let l1 = null, l2 = null, best = null, skipped = false, told = false;
      f.push({ l1, l2, best, hl: ["if word1 == word2 {"], say: same ? `Reči su iste, pa se ulazi u prvu granu. Pamti se jedno mesto, ${code("previous")}: prethodna pojava.` : `Reči su različite, pa se prva grana preskače. Dalje je sve kao u zadatku 243: dva mesta, ${code("last1")} i ${code("last2")}.` });
      words.forEach((w, i) => {
        if (w !== a && w !== b) { f.push({ at: i, l1, l2, best, hl: same ? [] : ["continue;"], say: skipped ? `${code(w)} se preskače.` : `${code(w)} se ne traži, pa se ne menja ništa.` }); skipped = true; return; }
        if (same) {
          const p = l1, d = p == null ? null : i - p, better = d != null && (best == null || d < best);
          if (better) best = d;
          l1 = i;
          f.push({ at: i, other: p, l1, best, better, hl: p == null ? ["previous = Some(i);"] : ["best = best.min(i - p);", "previous = Some(i);"], say: p == null ? `Prva pojava, mesto ${i}. Prethodne nema, pa se samo pamti.` : `Pojava na mestu ${i}, a prethodna je bila na ${p}: rastojanje ${d}. ${better ? "Najmanje do sada." : `Ne popravlja ${best}.`}${told ? "" : " <b>Prvo se meri, pa tek onda pamti</b> novo mesto. Obrnuto bi uvek dalo 0."}` });
          if (p != null) told = true;
          return;
        }
        const one = w === a; if (one) l1 = i; else l2 = i;
        const other = one ? l2 : l1, set = one ? "last1 = Some(i);" : "last2 = Some(i);";
        if (other == null) { f.push({ at: i, l1, l2, best, hl: [set], say: `${code(w)} je na mestu ${i}. Druga reč još nije viđena, pa rastojanja nema.` }); return; }
        const d = i - other, better = best == null || d < best; if (better) best = d;
        f.push({ at: i, other, l1, l2, best, better, hl: [set, "best = best.min(a.abs_diff(b));"], say: `${code(w)} je na mestu ${i}, a poslednja ${code(one ? b : a)} na ${other}: rastojanje ${d}. ${better ? "Najmanje do sada." : `Ne popravlja ${best}.`}` });
      });
      f.push({ l1, l2, best, done: true, answer: best, hl: [same ? "return best as i32;" : "let (mut last1, mut last2) = (None, None);"], say: `Odgovor je <b>${best}</b>. Izvršila se samo ${same ? "grana za iste" : "grana za različite"} reči; druga petlja nije ni počela.` });
      return f;
    },
    draw(f, { words, a, b }) {
      const same = a === b, m = [mark.text("branch", W / 2, 24, same ? "grana: word1 == word2" : "grana: različite reči", { anchor: "middle", cls: "strong", size: 16 }), ...wordRow(words, (i) => (i === f.at ? (f.better ? "found" : kind(words, a, b)(i) === "idle" ? "ghost" : kind(words, a, b)(i)) : i === f.other ? (f.better ? "found" : "compare") : f.done || i < f.at ? "seen" : "idle"))];
      if (f.other != null) m.push(bow("p", f.other, f.at, words.length, f.better ? "found" : "compare"));
      const on = (v) => (f.at != null && f.at === v ? "active" : "idle"), B = ["best", "best", f.best, f.done || f.better ? "found" : "idle"];
      return [...m, ...boxes(214, same ? [["l1", "previous", f.l1, on(f.l1)], B] : [["l1", `last1 (${a})`, f.l1, on(f.l1)], ["l2", `last2 (${b})`, f.l2, on(f.l2)], B])];
    },
    article: [
      ["Ideja", `<p>Kad se novi slučaj ne uklapa u stari postupak, najsigurnije je da dobije svoj. Za iste reči zadatak postaje jednostavniji: dato je nekoliko mesta, i traži se najmanji razmak između dva <b>susedna</b>.</p>`],
      ["Zašto je dovoljno gledati prethodnu", `<p>Između dve pojave koje nisu susedne stoji bar još jedna. Ona je bliža svakoj od njih nego što su one jedna drugoj. Zato najbliži par uvek čine susedne pojave, i dovoljno je pamtiti jednu.</p>`],
      ["Zamka: redosled merenja i pamćenja", `<p>U grani za iste reči prvo se meri do starog mesta, pa se upiše novo. U grani za različite je obrnuto: prvo se upiše, pa se meri, jer se meri prema drugoj promenljivoj. Dve slične petlje sa suprotnim redosledom su mesto na kom se lako pogreši pri prepravci. To je pravi razlog zbog kog je treće rešenje bolje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: izvrši se samo jedna od dve petlje. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li><code>if let Some(p) = previous</code> preskače merenje kod prve pojave. Vidi ${concept("if-let", "if let")}.</li>
        <li><code>i - p</code> ne može da ode ispod nule, jer je <code>p</code> uvek ranije mesto. U drugoj grani se ne zna koje je veće, pa tamo stoji ${concept("abs-diff", "abs_diff")}.</li></ul>`],
    ],
  };

  // ---------- 3. poslednji pogodak ----------
  const lastHit = {
    id: "poslednji_pogodak", tab: "3. Poslednji pogodak", name: "Poslednji pogodak", file: "last_hit", best: true, technique: ["Two pointers"], title: "Jedno zapamćeno mesto za obe reči", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Pogodak je pojava bilo koje od dve reči. Pamti se samo poslednji pogodak i koja je reč to bila. Novi pogodak se meri prema njemu, ako su reči različite ili ako se traže dve iste.",
    pro: "Jedna petlja za oba slučaja, i samo jedno zapamćeno mesto", con: "Da je jedno mesto dovoljno, ne vidi se odmah, nego se dokazuje",
    why: [["Zašto je izabrano", "Ista složenost i približno isto vreme kao dva slučaja, a jedan postupak umesto dva."], ["Ključ", "Najbliži par su uvek dva susedna pogotka."]],
    frames({ words, a, b }) {
      const f = [], same = a === b;
      let last = null, best = null, skipped = false, passed = false, told = false;
      f.push({ last, best, hl: ["let same = word1 == word2;"], say: `Na početku se zapamti da li su reči iste: ${code("same")} je ${code(same ? "true" : "false")}. To je jedino mesto na kom se dva slučaja razlikuju. Pogotka još nema.` });
      words.forEach((w, i) => {
        const one = w === a;
        if (!one && w !== b) { f.push({ at: i, last, best, hl: ["continue;"], say: skipped ? `${code(w)} se preskače.` : `${code(w)} nije pogodak. Ne menja se ništa.` }); skipped = true; return; }
        const old = last; last = { place: i, one };
        if (!old) { f.push({ at: i, last, best, hl: ["last = Some((i, is_first));"], say: `Prvi pogodak: ${code(w)} na mestu ${i}. Nema sa čim da se meri, samo se pamti.` }); return; }
        if (same || one !== old.one) {
          const d = i - old.place, better = best == null || d < best; if (better) best = d;
          f.push({ at: i, other: old.place, last, best, better, hl: ["best = best.min(i - place);", "last = Some((i, is_first));"], say: `Pogodak na mestu ${i}, prethodni na ${old.place}. ${told ? "Rastojanje" : same ? "Traže se dve iste, pa svaka dva susedna pogotka čine par: rastojanje" : "Reči su različite, pa čine par: rastojanje"} ${d}. ${better ? "Najmanje do sada." : `Ne popravlja ${best}.`}` });
          told = true;
        } else {
          f.push({ at: i, other: old.place, last, best, no: true, hl: ["if same || is_first != was_first {", "last = Some((i, is_first));"], say: `Pogodak na mestu ${i} je ista reč kao prethodni, a traže se <b>dve različite</b>. Ne meri se.${passed ? "" : ` Ali novo mesto zamenjuje staro: šta god dođe posle, bliže je mestu ${i} nego mestu ${old.place}.`}` }); passed = true;
        }
      });
      f.push({ last, best, done: true, answer: best, hl: ["best as i32"], say: `Odgovor je <b>${best}</b>. Jedan prolaz i jedno zapamćeno mesto, bez obzira na to da li su reči iste.` });
      return f;
    },
    draw(f, { words, a, b }) {
      const m = wordRow(words, (i) => (i === f.at ? (f.better ? "found" : kind(words, a, b)(i) === "idle" ? "ghost" : "active") : i === f.other ? (f.better ? "found" : f.no ? "dim" : "compare") : f.done || i < f.at ? "seen" : "idle"));
      if (f.other != null && !f.no) m.push(bow("p", f.other, f.at, words.length, f.better ? "found" : "compare"));
      return [...m, ...boxes(200, [["same", "same", a === b ? "true" : "false", "seen"], ["last", "last", f.last && `${f.last.place}, ${f.last.one ? "prva" : "druga"}`, f.at != null && f.last?.place === f.at ? "active" : "idle"], ["best", "best", f.best, f.done || f.better ? "found" : "idle"]])];
    },
    article: [
      ["Ideja", `<p>U zadatku 243 se pamte dva mesta, po jedno za svaku reč. Jedno od ta dva je uvek novije. Pokazuje se da je dovoljno samo ono, uz podatak koja je reč na njemu.</p>`],
      ["Zašto je jedno mesto dovoljno", `<p>Neka je najbliži ispravan par na mestima p &lt; q, i neka između njih postoji još neki pogodak k.</p>
        <ul><li><b>Reči su iste:</b> p i k su takođe ispravan par, a bliži su. To je nemoguće.</li>
        <li><b>Reči su različite:</b> na p i q su različite reči, pa se ona na k razlikuje od jedne od njih. Sa tom rečju čini ispravan par koji je bliži. I to je nemoguće.</li></ul>
        <p>Dakle između p i q pogodaka nema. Kad čitanje stigne do q, poslednji zapamćeni pogodak je baš p.</p>`],
      ["Zamka: ne preskočiti pamćenje", `<p>Kad se traže različite reči, a naiđu dve iste zaredom, ne meri se ništa. Ali novo mesto <b>mora</b> da se zapamti. Red <code>last = Some(…)</code> zato stoji van uslova. Kad bi bio unutra, za spisak <code>so so luk med</code> bi se umesto 2 izmerilo 3.</p>`],
      ["Šta se dešava sa istim rečima", `<p>Promenljiva <code>is_first</code> je tada uvek <code>true</code>, pa <code>is_first != was_first</code> nikad ne važi. Zato je u uslovu i <code>same</code>. Ista promenljiva štedi i jedno poređenje teksta: ako reč nije prva, a prva i druga su iste, nema potrebe pitati i za drugu.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedno čitanje, najviše dva poređenja po reči. <b>Memorija, O(1)</b>: jedno mesto i jedna oznaka.</p>`],
      ["Detalji u Rustu", `<ul><li><code>Option&lt;(usize, bool)&gt;</code> drži mesto i oznaku zajedno, pa ne može da se desi da jedno bude novo a drugo staro.</li>
        <li><code>if let Some((place, was_first)) = last</code> odmah raspakuje par. Vidi ${concept("if-let", "if let")}.</li>
        <li>Mesta stižu rastućim redom, pa je <code>i - place</code> uvek pozitivno.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 245, title: "Shortest Word Distance III", difficulty: "Srednje", url: "https://leetcode.com/problems/shortest-word-distance-iii/",
    meta: {
      date: "2026-12-22",
      card: "najblizi-dogadjaj",
      summary: "Najmanje rastojanje između dve reči u spisku, koje smeju da budu i iste.",
      topics: ["Array", "Strings"],
      techniques: ["Brute force", "Two pointers"],
      structures: ["Vec"],
      rust: ["abs_diff", "enumerate", "if let"],
    },
    input: {
      fields: [{ id: "w", label: "reči", size: 46 }, { id: "a", label: "prva", size: 8 }, { id: "b", label: "druga", size: 8 }],
      presets: [
        { label: "Ista reč dvaput", values: { w: "so luk med sir so med so luk sir so", a: "so", b: "so" } },
        { label: "Različite, sa istim zaredom", values: { w: "so so luk sir med luk so med", a: "so", b: "med" } },
        { label: "LeetCode 1", values: { w: "practice makes perfect coding makes", a: "makes", b: "coding" } },
        { label: "LeetCode 2", values: { w: "practice makes perfect coding makes", a: "makes", b: "makes" } },
        { label: "Zamka: staro mesto", values: { w: "so so luk med", a: "so", b: "med" } },
        { label: "Dve iste reči", values: { w: "so so", a: "so", b: "so" } },
      ],
      parse(q) {
        const words = q.w.toLowerCase().split(/[\s,;"[\]]+/).filter(Boolean), [a, b] = [q.a, q.b].map((s) => s.trim().toLowerCase());
        if (words.length < 2 || words.length > MAX_N) throw new Error(`reči: za prikaz treba od 2 do ${MAX_N} reči, razdvojenih razmakom.`);
        if (words.some((w) => !/^[a-z]{1,10}$/.test(w))) throw new Error("reči: svaka ima od 1 do 10 slova, od a do z.");
        if (fit(words) < 11) throw new Error("reči: predugačke su za prikaz; uzmi kraće reči ili manje njih.");
        for (const w of [a, b]) if (!words.includes(w)) throw new Error(`Reč „${w}“ mora da postoji u spisku.`);
        if (a === b && placesOf(words, a).length < 2) throw new Error(`Reči su iste, pa „${a}“ mora da se pojavi bar dvaput.`);
        return { words, a, b };
      },
      random(rnd) {
        const pool = ["so", "med", "luk", "sir", "caj"], n = 2 + Math.floor(rnd() * (MAX_N - 1)), kinds = 2 + Math.floor(rnd() * 4), b = rnd() < 0.5 ? "so" : "med";
        const words = range(n).map(() => pool[Math.floor(rnd() * kinds)]), at = Math.floor(rnd() * n);
        words[at] = "so"; words[(at + 1 + Math.floor(rnd() * (n - 1))) % n] = b;
        return { words, a: "so", b };
      },
      /** Nezavisno od scena: na razdaljini ans postoji par, a ni na jednoj manjoj ga nema. */
      valid: ({ words, a, b }, ans) => {
        const has = (d) => words.some((w, i) => (w === a && words[i + d] === b) || (w === b && words[i + d] === a));
        return ans > 0 && has(ans) && !range(ans).some((d) => d > 0 && has(d));
      },
    },
    scenes: [task, brute, cases, lastHit],
    compare: {
      nLabel: "broj reči u spisku", race: [10, 100, 1000, 10000],
      layouts: [["different", "različite reči"], ["same", "ista reč, česta"], ["rare", "ista reč, na dva mesta"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji spisak; reči imaju od 3 do 10 slova. Različite reči su svaka na oko 5 % mesta, a česta ista na oko 10 %. Oslobađanje spiska nije uračunato, jer traje duže od traženja. Gruba sila za 100.000 reči je merena samo kad je reč na dva mesta.",
      verdictTitle: "Izabrano: poslednji pogodak",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const N = 100000, d = at("different", N), s = at("same", N), S = at("same", 10000), D = at("different", 10000);
        const names = { brute_force: "gruba sila", two_cases: "dva slučaja" }, kinds = { different: "različite", same: "ista česta", rare: "ista na dva mesta" };
        const rows = Object.keys(kinds).flatMap((l) => bench[l].map((r) => ({ l, r })));
        const loses = rows.flatMap(({ l, r }) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.last_hit * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.last_hit)}`));
        const ratios = rows.map(({ r }) => r.two_cases / r.last_hit);
        return `<p>O(n) vremena i O(1) memorije, jednim postupkom za oba slučaja. Za ${num(N)} reči mu treba ${t(d.last_hit)} kad su reči različite, i ${t(s.last_hit)} kad su iste.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za 10.000 reči i čestu istu reč traje ${t(S.brute_force)}, dakle ${x(S.brute_force, S.last_hit)} puta duže, a za različite ${x(D.brute_force, D.last_hit)} puta.</li>
        <li><b>Zašto ne dva slučaja:</b> složenost je ista, a i vreme je blizu: dva slučaja traju između ${x(Math.min(...ratios), 1)} i ${x(Math.max(...ratios), 1)} vremena izabranog, zavisno od ulaza. Kad brzina ne odlučuje, odlučuje jednostavnost: jedna petlja umesto dve, i jedno zapamćeno mesto.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Šta se pamti", `
          <table><thead><tr><th>rešenje</th><th>različite reči</th><th>iste reči</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>ništa</td><td>ništa, uz uslov <code>i != j</code></td></tr>
          <tr><td>dva slučaja</td><td>poslednje mesto svake</td><td>prethodna pojava, u posebnoj petlji</td></tr>
          <tr><td>poslednji pogodak</td><td>poslednji pogodak i koja je reč</td><td>isto</td></tr></tbody></table>`],
        ["Od posebnog slučaja do opšteg", `
          <p>Drugo rešenje je pošten prvi korak: poseban slučaj se obradi posebno. Treće nastaje kad se postavi pitanje šta je obema petljama zajedničko. Obe mere samo <b>susedne</b> pogotke. Kad se to vidi, razlika između slučajeva stane u jedan uslov.</p>
          <p>Postupak radi i unazad: može da zameni izabrano rešenje <a href="../leetcode_0243_shortest_word_distance/index.html#jedan_prolaz">zadatka 243</a>, gde je <code>same</code> uvek netačno.</p>`],
        ["Isto, zapisano kroz iteratore", `
          <p>Pogoci mogu prvo da se skupe u niz parova (mesto, da li je prva), pa da se susedni porede kroz ${concept("windows", "windows(2)")}. Kod je kraći i čita se kao opis postupka: skupi pogotke, uzmi susedne, zadrži ispravne, nađi najmanji razmak.</p>
          <p>Cena je niz svih pogodaka, dakle O(n) memorije. Izmereno je uz ostala rešenja kao <code>hits_list</code> u <code>bench.json</code>. Zato je ovo varijanta izabranog, a ne poseban pristup.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Mapa reč → mesta</b> iz <a href="../leetcode_0244_shortest_word_distance_2/index.html">zadatka 244</a>. Za jedno pitanje se ne isplati, a i ona za iste reči mora da gleda susedna mesta umesto dva spiska: dva pokazivača na istom spisku bi odmah izmerila 0.</li>
          <li><b>Zamena mesta kod istih reči.</b> Rešenje iz 243 sa dva mesta može da se popravi tako što se pre svakog upisa <code>last2</code> postavi na staro <code>last1</code>. Radi, ali čitaocu ne kaže zašto.</li>
          <li><b>Zaustavljanje kod rastojanja 1.</b> Manje ne postoji, pa sme da se prekine. Najgori slučaj ostaje isti; izmereno je u zadatku 243.</li></ul>`],
      ],
    },
  });
})();
