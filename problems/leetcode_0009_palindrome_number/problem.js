// Palindrome Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 46, STEP = 54;
  const yes = (s) => s === [...s].reverse().join("");
  const answer = (x) => String(yes(String(x)));
  const code = (v) => `<code>${v}</code>`;

  // ---------- zajedničko crtanje ----------
  const label = (key, y, text) => mark.text(key, 20, y, text, { cls: "label", size: 15 });
  const counter = (text) => mark.text("count", 20, 28, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 19 })] : []);
  /** Levi početak reda od n polja; pomeren udesno, da ostane mesta za natpise. */
  const start = (n) => (W - (n * STEP - STEP + CW)) / 2 + 24;
  const cell = (key, c, n, y, text, state, o = {}) => mark.cell(key, start(n) + c * STEP, y, CW, 46, text, { state, ...o });
  const minus = (n, y) => mark.text("minus", start(n) - 18, y + 31, "−", { anchor: "middle", cls: "strong", size: 24 });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 290,
    lead: "Dat je ceo broj <code>x</code>. Da li se njegov zapis isto čita sleva nadesno i zdesna nalevo?",
    frames({ x }) {
      const t = String(x), n = t.length, half = Math.floor(n / 2), bad = Array.from({ length: half }, (_, i) => i).find((i) => t[i] !== t[n - 1 - i]), f = [];
      f.push({ pairs: 0, say: `Ulaz je broj ${code(t)}. Traži se odgovor <code>true</code> ili <code>false</code>: da li bi se pročitao isto i kad bi se krenulo od poslednje cifre.` });
      if (n > 1) f.push({ pairs: 1, at: 0, say: `Da bi se broj isto čitao sa obe strane, prvi znak mora da bude jednak poslednjem. Ovde su to ${code(t[0])} i ${code(t[n - 1])}${t[0] === t[n - 1] ? ", i to je u redu." : ". Razlikuju se, pa broj nije palindrom."}` });
      if (n > 1 && bad !== 0) f.push({ pairs: bad == null ? half : bad + 1, at: bad, say: bad == null
        ? `Isto važi za svaki sledeći par, sve do sredine.${n % 2 ? ` Cifara ima neparan broj, pa srednja, ${t[half]}, nema para i može da bude bilo šta.` : " Cifara ima paran broj, pa svaka ima svoj par."}`
        : `Dalje se poredi par po par. Kod znakova ${code(t[bad])} i ${code(t[n - 1 - bad])} jednakost prestaje, pa ostale nije ni potrebno gledati.` });
      const why = x < 0 ? "Minus stoji samo sa leve strane, pa nijedan negativan broj nije palindrom."
        : bad != null && t.endsWith("0") ? "Broj koji se završava nulom morao bi nulom i da počinje, a zapis broja ne počinje nulom. Jedini izuzetak je sama nula."
          : bad == null ? (n === 1 ? "Jedna cifra nema sa čime da se poredi, pa je svaki jednocifren broj palindrom. To važi i za nulu." : "Svi parovi su jednaki.") : "Dovoljan je jedan različit par.";
      f.push({ pairs: bad == null ? half : bad + 1, at: bad, done: true, answer: answer(x), say: `${why} Odgovor je ${code(answer(x))}.` });
      return f;
    },
    draw(f, { x }) {
      const t = String(x), n = t.length, m = [label("lx", 169, "x")];
      const used = (i) => Math.min(i, n - 1 - i) < f.pairs && i !== n - 1 - i;
      for (let i = 0; i < f.pairs; i++) m.push(mark.arc("p" + i, start(n) + i * STEP + CW / 2, start(n) + (n - 1 - i) * STEP + CW / 2, 136, { state: i === f.at && t[i] !== t[n - 1 - i] ? "compare" : "found", lift: 26 + (n - 1 - 2 * i) * 7 }));
      [...t].forEach((d, i) => m.push(cell("d" + i, i, n, 140, d === "-" ? "−" : d, used(i) ? (f.at === Math.min(i, n - 1 - i) && t[i] !== t[n - 1 - i] ? "compare" : "found") : f.done && answer(x) === "true" ? "found" : "idle", { sub: i })));
      m.push(...formula(260, f.done ? `odgovor: ${f.answer}` : ""));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Palindrom je niz koji se isto čita sa obe strane. Ovde je taj niz decimalni zapis broja. Za 121 je odgovor <code>true</code>, za 123 je <code>false</code>.</p>
        <p>Osim toga, u opisu stoji i dodatno pitanje: može li bez pretvaranja broja u tekst? Upravo ono pravi razliku između prvog i preostala dva rešenja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Ulaz je <code>i32</code></b>, dakle između −2.147.483.648 i 2.147.483.647. Cifara ima najviše deset.</li>
        <li><b>Može da bude negativan.</b> Opis zadatka objašnjava da −121 nije palindrom, jer bi zdesna nalevo pisalo <code>121-</code>.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Nula na kraju.</b> Broj 10 nije palindrom: obrnuto je 01, a to je drugačiji zapis. Rešenje koje obrće brojeve mora o tome da vodi računa, jer se vodeća nula gubi.</li>
        <li><b>Sama nula.</b> Ona jeste palindrom, iako se završava nulom. Pravilo „završava se nulom, dakle nije“ ima taj jedan izuzetak.</li>
        <li><b>Neparan broj cifara.</b> Srednja cifra nema para. Ko deli broj na dve polovine mora da odluči šta sa njom.</li>
        <li><b>Prekoračenje.</b> Obrnut broj ne mora da staje u <code>i32</code>, iako početni staje. To je cela poenta zadatka 7, a ovde se lako previdi.</li></ul>`],
      ["Tri puta do odgovora", `
        <ol><li>Zapisati broj kao tekst i porediti znakove sa oba kraja.</li>
        <li>Obrnuti ceo broj računanjem i uporediti ga sa početnim.</li>
        <li>Obrnuti samo polovinu cifara i uporediti je sa drugom polovinom.</li></ol>
        <p>Sva tri rade O(log n) koraka, gde je <b>n vrednost broja</b>, a log n približno broj cifara. Razlikuju se po tome koliko posla imaju za svaku cifru i koliko cifara stvarno dodirnu.</p>`],
    ],
  };

  // ---------- 1. tekst ----------
  const text = {
    id: "tekst", tab: "1. Preko teksta", name: "Preko teksta", file: "string_compare", title: "Zapiši broj kao tekst i poredi krajeve", height: 300,
    time: "O(log n)", space: "O(log n)",
    lead: "Kad je broj zapisan kao tekst, zadatak postaje obična provera palindroma: jedan pokazivač kreće sleva, drugi zdesna.",
    pro: "Negativni brojevi i nule na kraju rade bez ijednog posebnog uslova", con: "Pravi tekst, iako su potrebne samo cifre",
    why: [["Prednost", "Minus i vodeće nule su samo znakovi kao i svi ostali, pa posebni slučajevi ne postoje."], ["Mana", "Zauzima memoriju na heap-u, a to traje duže od samog poređenja."]],
    frames({ x }) {
      const t = String(x), n = t.length, f = [];
      f.push({ l: -1, r: n, ok: 0, hl: ["let text = x.to_string();", "let digits = text.as_bytes();"], say: `<code>to_string</code> pravi tekst ${code(`"${t}"`)}, a <code>as_bytes</code> daje pristup znakovima po indeksu. ${x < 0 ? "Minus je prvi znak tog teksta, ravnopravan sa ciframa." : "Svaka cifra je jedan bajt."}` });
      let l = 0, r = n - 1;
      f.push({ l, r, ok: 0, hl: ["let (mut l, mut r) = (0, digits.len() - 1);"], say: `<code>l</code> pokazuje na prvi znak, a <code>r</code> na poslednji.${l === r ? " Znak je samo jedan, pa pokazuju na isto mesto." : " Kretaće se jedan ka drugom."}` });
      for (; l < r; l++, r--) {
        if (t[l] !== t[r]) {
          f.push({ l, r, ok: l, bad: true, text: `${t[l]} ≠ ${t[r]}`, hl: ["if digits[l] != digits[r]"], say: `Znakovi ${code(t[l])} i ${code(t[r])} se razlikuju.${x < 0 ? " Na početku je minus, a na kraju cifra, i tako svaki negativan broj otpada već u prvom poređenju." : ""}` });
          f.push({ l, r, ok: l, bad: true, text: "odgovor: false", answer: "false", hl: ["return false;"], say: `Jedan različit par je dovoljan, pa funkcija odmah vraća <code>false</code>.${r - l > 2 ? " Znakovi između pokazivača nisu ni pročitani." : ""}` });
          return f;
        }
        f.push({ l, r, ok: l, text: `${t[l]} = ${t[r]}`, hl: ["if digits[l] != digits[r]", "l += 1;", "r -= 1;"], say: l === 0 ? `Prvi i poslednji znak su jednaki: ${code(t[l])}. Ovaj par je rešen, pa se oba pokazivača pomeraju za jedno mesto ka sredini.` : `I sledeći par je jednak: ${code(t[l])}.` });
      }
      f.push({ l, r, ok: l, end: true, answer: "true", text: "odgovor: true", hl: ["while l < r"], say: `${l === r ? `Pokazivači su se sreli na srednjem znaku, ${code(t[l])}. On nema para, pa se ni ne proverava.` : "Pokazivači su se mimoišli, pa su svi parovi provereni."} Nijedan se nije razlikovao, i odgovor je <code>true</code>.` });
      return f;
    },
    draw(f, { x }) {
      const t = String(x), n = t.length, m = [counter(`jednakih parova: ${f.end ? Math.floor(n / 2) : f.ok}`), label("lx", 119, "digits")];
      [...t].forEach((d, i) => m.push(cell("d" + i, i, n, 90, d === "-" ? "−" : d, f.end ? "found" : i < f.ok || i > n - 1 - f.ok ? "found" : !f.end && (i === f.l || i === f.r) ? (f.text ? (f.bad ? "compare" : "found") : "active") : "idle", { sub: i })));
      if (f.l >= 0) {
        const at = (i) => start(n) + i * STEP + CW / 2;
        if (f.l === f.r) m.push(mark.pointer("l", at(f.l), 166, "l = r", { state: "active" }));
        else m.push(mark.pointer("l", at(f.l), 166, "l", { state: "active" }), mark.pointer("r", at(f.r), 166, "r", { state: "compare" }));
      }
      m.push(...formula(260, f.text));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Palindrom je osobina zapisa, a ne vrednosti. Zato je najprirodnije prvo napraviti zapis, pa u njemu porediti prvi znak sa poslednjim, drugi sa pretposlednjim, i tako do sredine.</p>
        <p>Ovo je ista tehnika kao u zadatku sa sortiranim nizom, samo se pokazivači ovde uvek pomeraju zajedno. Opisana je na stranici <a href="../../concepts/dva-pokazivaca.html">Dva pokazivača</a>.</p>`],
      ["Zašto je tačno", `
        <p>Zapis je palindrom tačno onda kada je na svakom mestu i isti znak kao na mestu n − 1 − i. Uslov za i i uslov za n − 1 − i je isti, pa je dovoljno proveriti prvu polovinu. Petlja radi dok je <code>l < r</code>, i time obuhvati svaki par tačno jednom.</p>`],
      ["Posebni slučajevi koji to nisu", `
        <ul><li><b>Negativan broj:</b> prvi znak je minus, a poslednji cifra. Razlikuju se u prvom poređenju.</li>
        <li><b>Nula na kraju:</b> prva cifra zapisa nikad nije nula, osim kod samog broja 0. Opet otpada u prvom poređenju.</li>
        <li><b>Jedna cifra:</b> <code>l</code> i <code>r</code> su jednaki, petlja se ne izvrši i odgovor je <code>true</code>.</li></ul>
        <p>To je najveća prednost ovog rešenja. Druga dva te slučajeve moraju da pomenu u kodu ili da paze na njih u obrazloženju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>, gde je n vrednost broja. Pravljenje teksta prođe kroz sve cifre, a poređenje kroz najviše polovinu parova. Za broj od deset cifara to je pet poređenja.</p>
        <p><b>Memorija, O(log n).</b> Tekst ima po jedan bajt za svaku cifru i eventualno jedan za minus, najviše 11.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>text.as_bytes()</code> ništa ne kopira. Potrebno je zato što tekst nema indeks: <code>text[0]</code> se ne prevodi.</li>
        <li><code>digits.len() - 1</code> je ovde bezbedno, jer zapis broja ima bar jedan znak. Kod proizvoljnog teksta bi prazan ulaz na tom mestu prekinuo program.</li>
        <li><code>x.to_string().as_bytes()</code> u jednom redu se ne bi prevelo kad se rezultat čuva u promenljivoj. Tekst bi bio oslobođen na kraju reda, a pogled na njega bi ostao. Zato <code>text</code> ima svoje ime.</li></ul>`],
    ],
  };

  // ---------- skidanje cifara: zajedničko crtanje ----------
  /**
   * Gore je ostatak broja, dole obrnut deo, oba poravnata ulevo. Cifra zadržava
   * ključ kad pređe iz gornjeg u donji red, pa se vidi kako se seli.
   */
  function movingRows(f, { x }, name, yA, yB, stateA, stateB) {
    const t = String(Math.abs(x)), n = t.length, m = [label("lx", yA + 29, name[0]), label("lr", yB + 29, name[1])];
    if (x < 0) m.push(minus(n, yA));
    for (let i = 0; i < n; i++) {
      const moved = n - 1 - i < f.k;
      if (moved) m.push(cell("g" + i, i, n, yA, t[i], f.full ? stateA(i) : "dim"));
      else m.push(cell("d" + i, i, n, yA, t[i], stateA(i)));
      if (moved) m.push(cell("d" + i, n - 1 - i, n, yB, t[i], stateB(n - 1 - i)));
    }
    if (f.k === 0 && x >= 0) m.push(cell("zero", 0, n, yB, 0, "ghost"));
    return m;
  }

  // ---------- 2. ceo broj ----------
  const whole = {
    id: "ceo_broj", tab: "2. Obrni ceo broj", name: "Obrni ceo broj", file: "reverse_all", title: "Obrni sve cifre, pa uporedi dva broja", height: 330,
    time: "O(log n)", space: "O(1)",
    lead: "Palindrom je broj koji je jednak svom obrnutom zapisu. Obrnut broj se dobija skidanjem cifara sa kraja, kao u zadatku 7.",
    pro: "Bez teksta, i vrlo lako da se proveri", con: "Obrće i onu polovinu koja nije potrebna; traži tip veći od ulaza",
    why: [["Prednost", "Svodi se na već poznat postupak i jedno poređenje."], ["Mana", "Prolazi kroz sve cifre čak i kad se prva i poslednja razlikuju."]],
    frames({ x }) {
      if (x < 0) return [{ k: 0, hl: ["if x < 0"], bad: true, say: "Broj je negativan. Minus stoji samo sa leve strane, pa ne može da se čita isto sa obe." }, { k: 0, bad: true, text: "odgovor: false", answer: "false", hl: ["return false;"], say: "Funkcija odmah vraća <code>false</code>. Bez ove provere petlja ne bi ni počela, pa bi se na kraju broj poredio sa nulom. I to bi dalo <code>false</code>, ali slučajno, a ne namerno." }];
      const t = String(x), n = x === 0 ? 0 : t.length, back = [...t].reverse(), f = [];
      const rev = (k) => Number(back.slice(0, k).join("") || 0);
      f.push({ k: 0, hl: ["let mut reversed: i64 = 0;", "let mut rest = x;"], text: `rest = ${x}, reversed = 0`, say: "Broj nije negativan. Cifre će se skidati sa kopije <code>rest</code>, jer je početni <code>x</code> potreban za poređenje na kraju. Obrnut broj je tipa <code>i64</code>, pošto u <code>i32</code> možda ne staje." });
      for (let k = 0; k < n; k++) {
        const rest = Math.floor(x / 10 ** (k + 1));
        f.push({ k: k + 1, text: `rest = ${rest}, reversed = ${rev(k + 1)}`, hl: ["reversed = reversed * 10 + i64::from(rest % 10);", "rest /= 10;"],
          say: k === 0 ? `Poslednja cifra, ${back[0]}, prelazi u <code>reversed</code>. Pošto je prva stigla, posle svih množenja sa 10 završiće na najvišem mestu.${back[0] === "0" ? " Ovde je to nula, pa vrednost ostaje nula: vodeće nule ne postoje." : ""}`
            : k === n - 1 ? `Prebačena je i poslednja cifra. <code>rest</code> je nula, pa petlja staje.`
              : k + 1 === Math.ceil(n / 2) ? `Cifra ${back[k]}. Ovde je prebačena polovina cifara. Za odgovor više nije potrebna, ali ovo rešenje to ne koristi i nastavlja do kraja.` : `Cifra ${back[k]} prelazi na kraj obrnutog broja.` });
      }
      const same = rev(n) === x;
      let at = [...t].findIndex((d, i) => d !== back[i]);
      f.push({ k: n, full: true, cmp: true, at, bad: !same, text: `${rev(n)} ${same ? "=" : "≠"} ${x}  →  ${same}`, answer: String(same), hl: ["reversed == i64::from(x)"],
        say: same ? `Obrnut broj je ${code(rev(n))}, isto koliko i <code>x</code>.${x === 0 ? " Petlja se nije ni izvršila, jer nula nema cifara za skidanje." : ""} Odgovor je <code>true</code>.`
          : `Obrnut broj je ${code(rev(n))}, a <code>x</code> je ${code(x)}. Nisu jednaki, pa je odgovor <code>false</code>.${back[0] === "0" ? " Vodeća nula se izgubila, ali poređenje je ipak tačno: obrnut broj ima manje cifara, pa ne može da bude jednak." : ""}${rev(n) > 2147483647 ? " Obrnut broj ne bi stao u <code>i32</code>. Zbog takvih ulaza je izabran širi tip." : ""}` });
      return f;
    },
    draw(f, input) {
      const { x } = input, n = String(Math.abs(x)).length;
      const st = (c) => (!f.cmp ? null : f.at >= 0 ? (c < f.at ? "seen" : c === f.at ? "compare" : "idle") : "found");
      const m = [counter(x < 0 ? "negativan broj" : `skinuto cifara: ${f.k}`), ...movingRows(f, input, ["x", "reversed"], 64, 168,
        (i) => (f.bad && x < 0 ? "compare" : st(i) ?? (i === n - 1 - f.k ? "active" : "idle")), (c) => st(c) ?? (c === f.k - 1 ? "active" : "seen"))];
      m.push(...formula(290, f.text));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ako se broj isto čita sa obe strane, onda je jednak broju koji se dobije obrtanjem cifara. Obrtanje je rešeno u zadatku 7: skini poslednju cifru deljenjem, dodaj je na kraj drugog broja množenjem.</p>
        <pre>reversed = reversed * 10 + rest % 10
rest     = rest / 10</pre>`],
      ["Zašto je tačno i kad se izgube nule", `
        <p>Obrtanje broja 120 daje 021, a to je kao broj 21. Nula se izgubila, pa poređenje više nije poređenje zapisa. Ipak ne može da pogreši. Ako se <code>x</code> završava nulom, a nije nula, obrnut broj ima bar jednu cifru manje, i sigurno je različit. Ako se ne završava nulom, ništa se nije ni izgubilo.</p>`],
      ["Zašto je potreban širi tip", `
        <p>Početni broj staje u <code>i32</code>, ali obrnut ne mora. Za 1.999.999.999 se dobija 9.999.999.991, skoro pet puta preko granice.</p>
        <p>Zanimljivo je da bi i prekoračenje sa premotavanjem ovde dalo tačan odgovor. Kod pravog palindroma je obrnut broj jednak početnom, pa uvek staje i ništa se ne premotava. Ako nije palindrom, morala bi da se dokaže i druga strana: da premotana vrednost nikad ne pogodi baš <code>x</code>. Širi tip to pitanje uklanja, i zato je izabran.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>, gde je n vrednost broja. Krugova ima tačno onoliko koliko i cifara, bez obzira na to kakav je odgovor.</p>
        <p><b>Memorija, O(1).</b> Dva cela broja.</p>`],
      ["Šta se ovde radi uzalud", `
        <p>Kad se prebaci polovina cifara, u <code>reversed</code> je desna polovina broja, obrnuta, a u <code>rest</code> leva. To je već dovoljno da se uporede. Druga polovina petlje samo pravi broj koji će se porediti sa nečim što se i ovako zna. Sledeće rešenje staje baš na tom mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let mut rest = x;</code> pravi kopiju. Za cele brojeve je dodela uvek kopiranje, pa <code>x</code> ostaje nepromenjen.</li>
        <li>Brojevi različitih tipova ne mogu direktno da se porede: <code>reversed == x</code> se ne prevodi. Pretvaranje <code>i64::from(x)</code> je izričito i uvek uspeva.</li></ul>`],
    ],
  };

  // ---------- 3. polovina ----------
  const halfScene = {
    id: "polovina", tab: "3. Obrni polovinu", name: "Obrni samo polovinu", file: "reverse_half", best: true, technique: ["Digit by digit"], title: "Obrni drugu polovinu i uporedi je sa prvom", height: 330,
    time: "O(log n)", space: "O(1)",
    lead: "Cifre se sele sa kraja broja sve dok desni deo ne sustigne levi. Tada su to dve polovine, i dovoljno je jedno poređenje.",
    pro: "Dvaput manje koraka, bez teksta i bez većeg tipa", con: "Traži dva posebna uslova i pažnju oko srednje cifre",
    why: [["Prednost", "Obrnuta polovina ima najviše šest cifara, pa ni <code>i32</code> ne može da prekorači."], ["Cena", "Nula na kraju mora da se odbaci unapred, jer bi inače neki brojevi lažno prošli."]],
    frames({ x }) {
      const t = String(x), f = [];
      if (x < 0 || (x % 10 === 0 && x !== 0)) return [
        { k: 0, bad: true, hl: ["if x < 0 || (x % 10 == 0 && x != 0)"], say: x < 0 ? "Broj je negativan, a minus stoji samo sa leve strane. Takav broj ne može da bude palindrom." : "Poslednja cifra je nula. Palindrom bi onda i počinjao nulom, a zapis broja nikad ne počinje nulom, osim kod same nule." },
        { k: 0, bad: true, answer: "false", text: "odgovor: false", hl: ["return false;"], say: x < 0 ? "Funkcija vraća <code>false</code>, i petlja se ne izvršava." : `Funkcija vraća <code>false</code> bez petlje. Ova provera nije samo ubrzanje. Bez nje bi za 10 petlja stala na <code>x = 0</code>, <code>half = 1</code>, a kako je <code>1 / 10 = 0</code>, broj bi lažno prošao.` }];
      const n = t.length;
      let left = x, half = 0, k = 0;
      f.push({ k, text: `x = ${left}, half = 0`, hl: ["let mut half = 0;"], say: `Broj nije negativan i ne završava se nulom${x === 0 ? ", osim što je sam nula, a to je dozvoljen izuzetak" : ""}. U <code>half</code> će se skupljati cifre sa kraja, obrnutim redom.` });
      while (left > half) {
        const d = left % 10;
        half = half * 10 + d; left = Math.floor(left / 10); k++;
        const go = left > half, extra = go && 2 * k >= n;
        f.push({ k, text: `x = ${left}, half = ${half}`, hl: ["half = half * 10 + x % 10;", "x /= 10;", ...(k === 1 ? ["while x > half"] : [])],
          say: k === 1 ? `Poslednja cifra, ${d}, prelazi sa <code>x</code> u <code>half</code>. ${go ? `Levi deo, ${left}, još je veći od desnog, ${half}, pa sredina nije dostignuta.` : `Levi deo više nije veći od desnog, pa petlja staje.`}`
            : extra ? `Cifra ${d}. Sada su oba dela iste dužine, ali je ${left} veće od ${half}, pa petlja pravi još jedan korak. To se dešava samo kad polovine nisu jednake, dakle kad broj sigurno nije palindrom, i odgovor time ne može da se pokvari.`
              : go ? `Cifra ${d}. ${left} je i dalje veće od ${half}, pa se nastavlja.`
                : `Cifra ${d}. Sada je <code>x = ${left}</code>, a <code>half = ${half}</code>: levi deo više nije veći, pa petlja staje. ${k === 1 ? "" : `Skinuto je ${k} od ${n} cifara.`}` });
      }
      const even = left === half, odd = !even && left === Math.floor(half / 10), ok = even || odd, middle = 2 * k > n;
      f.push({ k, cmp: true, middle, bad: !ok, text: even ? `${left} = ${half}  →  true` : `${left} ${odd ? "=" : "≠"} ${half} / 10 = ${Math.floor(half / 10)}  →  ${ok}`, answer: String(ok), hl: ["x == half || x == half / 10"],
        say: even ? `${x === 0 ? "Oba dela su nula" : `Cifara ima paran broj, i polovine su jednake: ${left}`}. Odgovor je <code>true</code>.`
          : odd ? (n === 1 ? `Jedina cifra je prešla u <code>half</code>, a u <code>x</code> je ostala nula. Cifra je ujedno i srednja, pa je deljenje sa 10 skida: ${half} / 10 = 0. Odgovor je <code>true</code>.` : `Cifara ima neparan broj, pa je srednja, ${half % 10}, završila na kraju desnog dela. Ona nema para, i deljenje sa 10 je skida: ${half} / 10 = ${Math.floor(half / 10)}. To je jednako levom delu, pa je odgovor <code>true</code>.`)
            : `Za paran broj cifara porede se ${left} i ${half}, a za neparan ${left} i ${Math.floor(half / 10)}, bez srednje cifre. Ne važi ni jedno ni drugo, pa je odgovor <code>false</code>.` });
      return f;
    },
    draw(f, input) {
      const { x } = input, n = String(Math.abs(x)).length;
      const m = [counter(f.bad && f.k === 0 ? "bez petlje" : `skinuto cifara: ${f.k} od ${n}`), ...movingRows(f, input, ["x", "half"], 64, 168,
        (i) => (f.k === 0 && f.bad ? (x < 0 || i === n - 1 ? "compare" : "idle") : f.cmp ? (f.bad ? "compare" : "found") : i === n - 1 - f.k ? "active" : "idle"),
        (c) => (f.cmp ? (f.bad ? "compare" : f.middle && c === f.k - 1 ? "ghost" : "found") : c === f.k - 1 ? "active" : "seen"))];
      m.push(...formula(290, f.text));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ceo obrnut broj nije potreban. Palindrom se sastoji od leve polovine i iste te polovine unazad. Dovoljno je obrnuti desnu i uporediti je sa levom.</p>
        <p>Cifre se skidaju sa kraja broja i dodaju u <code>half</code>. Levi deo se tako smanjuje, a desni raste. Kad se sretnu, svaki drži svoju polovinu.</p>`],
      ["Kako se prepoznaje sredina", `
        <p>Broj cifara nije poznat, a ne mora ni da se računa. Uslov <code>x > half</code> je dovoljan: dok levi deo ima više cifara, on je i veći. Petlja zato sigurno ne staje pre sredine.</p>
        <p>Kod parnog broja cifara delovi u jednom trenutku imaju istu dužinu. Ako je levi tada veći, petlja napravi još jedan korak i „promaši“ sredinu. To nije greška: ako je levi veći, polovine nisu jednake, pa broj nije palindrom. Posle tog koraka levi deo ima dve cifre manje od desnog, pa nijedno od dva poređenja na kraju ne može da uspe.</p>`],
      ["Srednja cifra", `
        <p>Kod neparnog broja cifara srednja pređe u <code>half</code>, i to kao poslednja. Za 12321 je na kraju <code>x = 12</code>, a <code>half = 123</code>. Deljenje sa 10 skida trojku i ostaje 12.</p>
        <p>Zato se vraća <code>x == half || x == half / 10</code>: prvi uslov je za paran broj cifara, drugi za neparan.</p>`],
      ["Zašto nula na kraju mora da se odbaci unapred", `
        <p>Uzmi broj 10. Petlja skine nulu: <code>x = 1</code>, <code>half = 0</code>. Pošto je 1 > 0, skine i jedinicu: <code>x = 0</code>, <code>half = 1</code>. Na kraju je <code>half / 10 = 0</code>, što je jednako <code>x</code>, i funkcija bi pogrešno vratila <code>true</code>.</p>
        <p>Uzrok je to što <code>half</code> na početku gubi nulu, pa ima manje cifara nego što je skinuto. Provera na početku takve brojeve uklanja. Sama nula je izuzetak, jer ona jeste palindrom, i petlja se za nju ni ne izvrši.</p>`],
      ["Zašto ne može da prekorači", `
        <p>Petlja staje najkasnije jedan korak posle sredine. Za deset cifara to je najviše šest skinutih, pa je <code>half</code> manje od milion. Zato nisu potrebni ni <code>i64</code> ni provera prekoračenja, koja je u zadatku 7 bila glavni posao.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>, gde je n vrednost broja. Krugova ima otprilike upola manje nego cifara: za deset cifara pet ili šest, umesto deset.</p>
        <p><b>Memorija, O(1).</b> Dva broja od po 32 bita.</p>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad se porede dve strane nečega, vredi proveriti da li je potrebna cela druga strana. Ista zamisao, obrni polovinu i uporedi, rešava i palindrom u povezanoj listi (zadatak 234). Tamo se sredina nalazi pomoću sporog i brzog pokazivača, a obrće se druga polovina liste.</p>`],
    ],
  };

  LC.start({
    number: 9, title: "Palindrome Number", difficulty: "Lako", url: "https://leetcode.com/problems/palindrome-number/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: provera je jedan red nad tekstom broja",
      summary: "Proveri da li se broj isto čita sleva nadesno i zdesna nalevo.",
      topics: ["Math", "Palindrome"],
      techniques: ["Digit by digit", "Two pointers"],
      structures: ["String"],
      rust: ["as_bytes"],
    },
    input: {
      fields: [{ id: "x", label: "x", size: 14 }],
      presets: [
        { label: "Neparan broj cifara", values: { x: "1234321" } },
        { label: "LeetCode 1", values: { x: "121" } },
        { label: "LeetCode 2: negativan", values: { x: "-121" } },
        { label: "LeetCode 3: nula na kraju", values: { x: "10" } },
        { label: "Paran broj cifara", values: { x: "123321" } },
        { label: "Korak preko sredine", values: { x: "5231" } },
        { label: "Obrnuto ne staje u i32", values: { x: "1999999999" } },
        { label: "Nula", values: { x: "0" } },
      ],
      parse(v) {
        const t = v.x.replace(/[\s._]/g, "").replace("−", "-");
        if (!/^[-+]?\d+$/.test(t)) throw new Error("x mora da bude ceo broj.");
        const x = Number(t);
        if (x < -2147483648 || x > 2147483647) throw new Error("x mora da bude između -2147483648 i 2147483647.");
        return { x: x || 0 };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10), kind = rnd();
        let d = Array.from({ length: n }, (_, i) => Math.floor(rnd() * (kind < 0.3 ? 2 : i === 0 && n === 10 ? 2 : 10)));
        if (d[0] === 0 && n > 1) d[0] = 1;
        // Polovina ulaza su palindromi, a neki od njih sa jednom promenjenom cifrom.
        if (kind > 0.4) d = d.map((v, i) => d[Math.min(i, n - 1 - i)]);
        if (kind > 0.85) { const i = 1 + Math.floor(rnd() * (n - 1)); if (i < n) d[i] = (d[i] + 1) % 10; }
        let x = Number(d.join(""));
        if (x > 2147483647) x = 2147447412;
        return { x: rnd() < 0.1 && x ? -x : x };
      },
      // Nezavisno od kadrova: poredi broj sa njegovim obrnutim ciframa.
      valid({ x }, ans) {
        let back = 0;
        for (let rest = x; rest > 0; rest = Math.floor(rest / 10)) back = back * 10 + (rest % 10);
        return ans === String(x >= 0 && back === x);
      },
    },
    scenes: [task, text, whole, halfScene],
    compare: {
      nLabel: "broj cifara ulaza",
      layouts: [["palindromes", "palindromi"], ["random", "slučajni brojevi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Jedan poziv traje samo nekoliko nanosekundi, pa se meri prolaz kroz 4096 brojeva sa istim brojem cifara, nasumično poređanih, i deli sa njihovim brojem. Tako procesor ne može da zapamti ishod grananja za jedan te isti ulaz. Ovde je n broj cifara, a ne vrednost broja.",
      verdictTitle: "Izabrano: obrni samo polovinu",
      verdict(bench, num) {
        const r = bench.palindromes.find((q) => q.n === 10), x = (v) => num(Math.round(v * 10) / 10);
        const slower = bench.random.filter((q) => q.reverse_half > q.reverse_all * 1.05).map((q) => q.n);
        return `<p>Dodirne samo polovinu cifara, ne pravi tekst i ne traži veći tip. Za palindrome od deset cifara traje ${x(r.reverse_half)} ns po pozivu, ${x(r.reverse_all / r.reverse_half)} puta manje od obrtanja celog broja i ${x(r.string_compare / r.reverse_half)} puta manje od teksta.</p>
        <ul><li><b>Zašto ne preko teksta:</b> to je rešenje koje je najteže pogrešiti, ali ne odgovara na dodatno pitanje iz zadatka, kako bez pretvaranja u tekst.</li>
        <li><b>Zašto ne ceo broj:</b> radi duplo više koraka i mora da računa u <code>i64</code>.</li>
        <li><b>Gde izbor nije očigledan:</b> ${slower.length ? `kod slučajnih brojeva sa malo cifara je obrtanje celog broja u ovom merenju bilo brže (broj cifara: ${slower.join(", ")}). Razlog je objašnjen ispod.` : "kod kratkih brojeva su razlike zanemarljive."} Ako brzina nije bitna, i tekst je dobar izbor.</li></ul>`;
      },
      article: [
        ["U čemu se rešenja razlikuju", `
          <p>Sva tri porede levu i desnu stranu zapisa. Prvo to radi nad znakovima, druga dva nad brojevima. Drugo pre poređenja obrne ceo broj, a treće samo polovinu.</p>
          <p>Složenost vremena je svuda O(log n), gde je n vrednost broja. Najviše deset cifara znači da se meri cena jednog koraka i cena pripreme, a ne brzina rasta.</p>`],
        ["Zašto je linija za tekst skoro ravna", `
          <p>Najveći deo vremena odlazi na zauzimanje i oslobađanje memorije za tekst, a to ne zavisi od broja cifara. Samo poređenje je toliko kratko da se uz tu cenu jedva vidi. Zato rešenje preko teksta za jednu cifru traje skoro isto koliko za deset.</p>`],
        ["Zašto polovina kod slučajnih brojeva nije uvek brža", `
          <p>Izaberi raspored „slučajni brojevi“ i pogledaj parne dužine. Kad oba dela imaju isti broj cifara, petlja odlučuje po tome koji je veći. Kod slučajnog broja je to kao bacanje novčića, pa procesor ne može da predvidi da li će biti još jednog kruga. Svako pogrešno predviđanje ga košta petnaestak taktova, koliko i nekoliko krugova petlje.</p>
          <p>Kod neparnih dužina te neizvesnosti nema: jedan deo uvek ima cifru više. Nema je ni kod palindroma, gde su polovine jednake. Obrtanje celog broja uvek ima tačno onoliko krugova koliko i cifara, pa grananja za istu dužinu pogađa.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Traži se bez teksta:</b> obrni polovinu, i ne zaboravi nulu na kraju.</li>
          <li><b>Broj je već stigao kao tekst:</b> poredi znakove. Pretvaranje u broj samo da bi se cifre ponovo vadile nema smisla.</li>
          <li><b>Može i druga osnova, recimo binarna:</b> oba računska rešenja rade ako se 10 zameni tom osnovom.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poređenje prve i poslednje cifre računom.</b> Prva cifra se dobija deljenjem najvećim stepenom desetice. Tačno je i bez dodatne memorije, ali traži skidanje cifara sa obe strane i pažnju oko nula u sredini, a ne radi manje od obrtanja polovine.</li></ul>`],
      ],
    },
  });
})();
