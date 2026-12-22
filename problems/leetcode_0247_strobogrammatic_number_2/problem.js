// Strobogrammatic Number II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX_N = 5;

  // ---------- račun ----------
  const PAIRS = [["0", "0"], ["1", "1"], ["6", "9"], ["8", "8"], ["9", "6"]];
  const TURN = Object.fromEntries(PAIRS);
  const turned = (s) => [...s].reverse().map((d) => TURN[d] ?? "×").join("");
  /** Svi brojevi dužine n, uređeni; `inner` dozvoljava nulu na početku. */
  const words = (n, inner = false) => (n === 0 ? [""] : n === 1 ? ["0", "1", "8"] : PAIRS.slice(inner ? 0 : 1).flatMap(([a, b]) => words(n - 2, true).map((w) => a + w + b)));
  const countOf = (n) => (n === 1 ? 3 : 4 * 5 ** (Math.floor(n / 2) - 1) * (n % 2 ? 3 : 1));
  const numbersN = (k) => `${k} ${plural(k, "broj", "broja", "brojeva")}`;

  // ---------- crtanje ----------
  const COLS = 10, GW = 70, GH = 32, GX = (W - COLS * GW) / 2 + 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Brojevi u mreži, po deset u redu. Isti broj kroz kadrove ima isti ključ, pa se premešta. */
  const grid = (list, y, state) => list.map((w, i) => mark.cell("w" + w, GX + (i % COLS) * GW, y + Math.floor(i / COLS) * GH, GW - 4, GH - 4, w === "" ? "prazan" : w, { size: 14, state: state(w, i) }));
  const CW = 58, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const gridHeight = (n) => Math.ceil(countOf(n) / COLS) * GH;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Leva polovina određuje desnu", height: 400,
    lead: "Dat je broj cifara n. Napravi sve brojeve te dužine koji se vide isto i kad se list okrene naopačke. Redosled nije bitan.",
    frames({ n }) {
      const f = [], all = words(n), half = Math.floor(n / 2), ways = [];
      f.push({ step: 0, ways: [], say: `Treba popuniti ${n} ${plural(n, "mesto", "mesta", "mesta")}. Pravilo o parovima je iz ${`<a href="../leetcode_0246_strobogrammatic_number/index.html">prethodnog zadatka</a>`}: dva mesta jednako udaljena od krajeva moraju da se slože kad se okrenu.` });
      for (let i = 0; i < half; i++) {
        ways.push(i ? 5 : 4);
        f.push({ step: i + 1, ways: [...ways], say: i === 0 ? "Prva cifra odmah određuje poslednju, pa se bira <b>par</b>, a ne cifra: 11, 69, 88 ili 96. Par 00 bi se složio, ali broj ne može da počne nulom. Mogućnosti su četiri." : `Par bliže sredini ima pet mogućnosti, jer je unutar broja i 00 dozvoljeno. Do sada: ${ways.join(" · ")} = ${ways.reduce((a, b) => a * b)}.` });
      }
      if (n % 2) { ways.push(3); f.push({ step: half + 1, ways: [...ways], say: `${n === 1 ? "Jedina cifra" : "Srednja cifra"} nema para, i mora da ostane ista kad se okrene. Smeju samo 0, 1 i 8.${n === 1 ? " Nula je ovde u redu: broj 0 ima jednu cifru, i to je jedina dužina u kojoj broj počinje nulom." : ""}` }); }
      f.push({ step: 9, ways: [...ways], list: true, say: `${ways.length > 1 ? `Izbori ne zavise jedan od drugog, pa se množe: ${ways.join(" · ")} = ${all.length}.` : `To je ${numbersN(all.length)}.`} Brojeva sa ${n} ${plural(n, "cifrom", "cifre", "cifara")} ima ${fmt(n === 1 ? 10 : 9 * 10 ** (n - 1))}, a ovakvih samo ${all.length}.` });
      f.push({ step: 9, ways: [...ways], list: true, done: true, answer: all, say: `Odgovor je ovih ${numbersN(all.length)}. Svaki je određen svojom levom polovinom${n % 2 ? " i sredinom" : ""}, pa nema ni pogađanja ni ponavljanja.` });
      return f;
    },
    draw(f, { n }) {
      const half = Math.floor(n / 2), pair = (i) => Math.min(i, n - 1 - i), m = [];
      const text = (p) => (p === half && n % 2 ? "018" : p === 0 ? "1689" : "01689");
      for (let i = 0; i < n; i++) {
        const p = pair(i), on = p < f.step;
        m.push(mark.cell("c" + i, X(i, n), 60, CW - 4, 48, on ? (i > n - 1 - i ? "↺" : "?") : "", { state: f.done ? "found" : p === f.step - 1 ? "active" : on ? "seen" : "ghost" }));
      }
      for (let p = 0; p < half; p++) if (p < f.step) m.push(mark.arc("a" + p, mid(p, n), mid(n - 1 - p, n), 56, { state: p === f.step - 1 ? "active" : "seen", lift: 34 - p * 14 }));
      m.push(label("h", 24, 24, `n = ${n}`));
      if (f.step > 0 && f.step < 9) m.push(center("k", 146, `levo sme: ${[...text(f.step - 1)].join(" ")}`, 16));
      if (f.ways.length) m.push(center("w", 178, f.ways.length > 1 ? `${f.ways.join(" · ")} = ${f.ways.reduce((a, b) => a * b)}` : `mogućnosti: ${f.ways[0]}`));
      if (f.list) m.push(...grid(words(n), 200, () => (f.done ? "found" : "seen")));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za dato n treba vratiti spisak svih strobogramatičnih brojeva sa <b>tačno</b> n cifara, kao tekst. Primeri sa LeetCode-a:</p>
        <pre>n = 1  ->  ["0", "1", "8"]
n = 2  ->  ["11", "69", "88", "96"]</pre>`],
      ["Od provere ka pravljenju", `
        <p>U zadatku ${`<a href="../leetcode_0246_strobogrammatic_number/index.html">246</a>`} se proverava jedan broj. Isto pravilo ovde može da se pročita i obrnuto: umesto „da li je desna cifra prava“, pita se „koja desna cifra ide uz ovu levu“. Odgovor je uvek tačno jedan. Provera se tako pretvara u pravljenje, i nijedan pogrešan broj ne mora ni da nastane.</p>`],
      ["Koliko ih ima", `
        <p>Spoljni par ima 4 mogućnosti, svaki sledeći 5, a srednja cifra, kad postoji, 3. Za n = 14 je to 4 · 5<sup>6</sup> = 62.500, od 90 biliona brojeva sa 14 cifara. Na ovoj stranici je taj broj označen sa K. Svakim novim parom se K poveća pet puta.</p>`],
      ["Zamka: nula", `
        <p>Nula se naopačke vidi isto, pa je u parovima ravnopravna. Smeta samo na početku celog broja. Zato pravilo „nula ne sme“ važi za <b>mesto</b>, a ne za cifru: 1001 je ispravan, 0110 nije. Ko nulu izbaci svuda, za n = 4 dobije 16 brojeva umesto 20.</p>
        <p>I tu postoji izuzetak: za n = 1 je nula ispravan broj.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>n je od 1 do 14.</li><li>Redosled u odgovoru je slobodan.</li></ul>
        <p>Odgovor ima K tekstova po n cifara, i oni moraju da se napišu. Nijedno rešenje zato ne može da bude brže od O(n · K). Razlika je u tome šta se radi preko toga.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Okreni svaki broj te dužine", height: 380,
    time: "O(10ⁿ)", space: "O(1)",
    lead: "Prođi kroz sve brojeve sa n cifara i za svaki proveri da li se okrenut vidi isto. Ko prođe, ide u odgovor.",
    pro: "Ne traži nikakvo zapažanje, pa je dobar uzor za proveru ostalih", con: "Za n = 14 bi pregledala 90 biliona brojeva zbog njih 62.500",
    why: [["Prednost", "Radi za bilo koje pravilo o broju, samo se menja provera."], ["Mana", "Posao raste deset puta sa svakom cifrom, a odgovor pet puta sa svake dve."]],
    frames({ n }) {
      const f = [], all = words(n), first = n === 1 ? 0 : 10 ** (n - 1), total = 10 ** n - first, seen = (v) => v - first + 1;
      if (n > 1) f.push({ at: first, k: 0, hl: ["let first = if n == 1 { 0 } else { 10_u64.pow(n as u32 - 1) };"], say: `Prvi broj sa ${n} ${plural(n, "cifrom", "cifre", "cifara")} je ${first}. Okrenut se vidi kao ${turned(String(first))}, a to nije isto.` });
      else f.push({ at: null, k: 0, hl: ["let first = if n == 1 { 0 } else { 10_u64.pow(n as u32 - 1) };"], say: "Za jednu cifru se kreće od nule, jer je i 0 jednocifren broj. Za sve ostale dužine prvi broj je 10…0." });
      const step = all.length > 20 ? 6 : 1, detailed = 6;
      let was = first - 1;
      for (let k = 0; k < all.length;) {
        const next = k < detailed ? k + 1 : Math.min(all.length, k + step), v = Number(all[next - 1]), gap = v - was - 1;
        f.push({ at: v, k: next, from: k, hl: [".filter(|number| same_turned(*number))"], say: next - k > 1 ? `Do ${v} je nađeno još ${next - k}. Pregledano je ukupno ${fmt(seen(v))}.` : `${gap > 0 && k > 0 ? `Između ${was} i ${v} ${plural(gap, "je", "su", "je")} ${fmt(gap)} ${plural(gap, "broj", "broja", "brojeva")}, bez pogotka. ` : ""}${k < 2 ? `${v} se i okrenut vidi kao ${turned(all[next - 1])}, i ulazi u odgovor.` : `${v} ulazi u odgovor.`}${k === 1 && n > 2 ? " Većina brojeva otpadne već na poslednjoj cifri: 2, 3, 4, 5 i 7 se ne okreću." : ""}` });
        was = v; k = next;
      }
      f.push({ at: null, k: all.length, done: true, answer: all, hl: ["pub fn find_strobogrammatic"], say: `Pregledano je svih ${fmt(total)}, a nađeno ${all.length}. Svaki ${total / all.length > 1.5 ? `${Math.round(total / all.length)}. ` : ""}broj je u proseku bio koristan.` });
      return f;
    },
    draw(f, { n }) {
      const all = words(n), first = n === 1 ? 0 : 10 ** (n - 1), total = 10 ** n - first, m = [];
      const v = f.at == null ? null : String(f.at), ok = v != null && turned(v) === v, done = f.done ? total : v == null ? 0 : f.at - first + 1;
      m.push(label("a", 120, 30, "broj"), mark.cell("v", 120, 40, 200, 46, v ?? "", { state: v == null ? "ghost" : ok ? "found" : "compare" }), label("b", 440, 30, "okrenut"), mark.cell("t", 440, 40, 200, 46, v == null ? "" : turned(v), { state: v == null ? "ghost" : ok ? "found" : "compare" }));
      if (v != null) m.push(mark.text("e", 380, 70, ok ? "=" : "≠", { anchor: "middle", size: 24 }));
      m.push(label("c", 24, 116, `pregledano ${fmt(done)} od ${fmt(total)}`), mark.cell("bar", 24, 126, 712, 12, "", { state: "ghost" }));
      if (done) m.push(mark.cell("fill", 24, 126, Math.max(3, (712 * done) / total), 12, "", { state: "seen" }));
      m.push(label("f", 24, 168, `nađeno: ${f.k}`), ...grid(all.slice(0, f.k), 178, (_, i) => (f.done || i < f.from ? (f.done ? "found" : "seen") : "active")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Provera iz prethodnog zadatka se primeni na svaki broj sa n cifara. Ovde su to pravi brojevi, a ne tekst, pa se cifre skidaju deljenjem: <code>rest % 10</code> je poslednja, i ona okrenuta postaje prva. Vidi ${concept("cifra-po-cifra", "Cifra po cifra")}.</p>`],
      ["Zašto je tačno", `
        <p>Petlja dođe do svakog broja tražene dužine tačno jednom, pa se ništa ne propusti i ništa ne ponovi. <code>turned</code> se gradi istim redom kojim se cifre vide na okrenutom listu.</p>
        <p>Broj koji se završava nulom ne pravi grešku: 10 okrenuto je 01, dakle broj 1, a to nije 10.</p>`],
      ["Zašto nije O(n · 10ⁿ)", `
        <p>Provera staje na prvoj cifri koja se ne okreće, a takva je svaka druga. Polovina brojeva otpadne posle jedne cifre, četvrtina posle dve, osmina posle tri. U proseku se pogledaju manje od dve cifre po broju, pa je ukupno vreme O(10<sup>n</sup>).</p>`],
      ["Koliko je to stvarno", `
        <p>Za n = 6 je to 900.000 brojeva, a traženih je 100. Svaka sledeća cifra množi posao sa deset. Za n = 14 bi, istom brzinom, trajalo više dana.</p>`],
      ["Šta se radi uzalud", `
        <p>Kad je prva cifra 6, poslednja mora da bude 9. Gruba sila ipak pogleda svih deset poslednjih cifara, i isto to ponovi za svaku kombinaciju sredine. Sledeća dva rešenja pogrešan par uopšte ne prave.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Grana <code>same @ (0 | 1 | 8)</code> hvata tri vrednosti i daje im ime, pa ne mora da se piše tri puta.</li>
        <li>Broj je u <code>u64</code>, jer 14 cifara ne staje u 32 bita.</li>
        <li>Tekst se pravi samo za broj koji je prošao, posle <code>filter</code>-a.</li></ul>`],
    ],
  };

  // ---------- 2. slojevi ----------
  const layers = {
    id: "slojevi", tab: "2. Od sredine ka spolja", name: "Od sredine ka spolja", file: "layers", technique: ["Dynamic programming"], title: "Kraći brojevi obloženi parom", height: 400,
    time: "O(n · K)", space: "O(n · K)",
    lead: "Kreni od sredine: praznog teksta ili jedne cifre. U svakom krugu svaki dosadašnji broj dobije po jednu cifru sa obe strane, na sve dozvoljene načine.",
    pro: "Bez rekurzije, i svaki korak je jedna obična petlja", con: "Pravi i sve kraće tekstove, a oni se posle bace",
    why: [["Prednost", "Odnos između dužina se vidi odmah: brojevi od n cifara su brojevi od n − 2 cifre, obloženi."], ["Mana", "Za 14 cifara napravi preko 19.000 tekstova koji ne ulaze u odgovor."]],
    frames({ n }) {
      const f = [];
      let len = n % 2, upper = words(len, true), wasted = 0;
      f.push({ upper, lower: [], len, hl: [n % 2 ? "(1, vec![\"0\".to_string(), \"1\".to_string(), \"8\".to_string()])" : "(0, vec![String::new()])"], say: n % 2 ? `n je neparno, pa u sredini stoji jedna cifra: 0, 1 ili 8.${n === 1 ? " Drugih cifara nema, i petlja se neće izvršiti." : " Oko njih se dodaju parovi."}` : "n je parno, pa je u sredini prazno. Početni sloj je jedan <b>prazan tekst</b>, a ne prazan spisak: iz praznog spiska nikad ništa ne bi nastalo." });
      while (len < n) {
        len += 2;
        const last = len === n, pairs = PAIRS.slice(last ? 1 : 0), lower = [];
        pairs.forEach(([a, b], k) => {
          const made = upper.map((w) => a + w + b), from = lower.length;
          lower.push(...made);
          f.push({ upper, lower: [...lower], from, len, pair: a + b, hl: k === 0 ? ["let pairs = &PAIRS[usize::from(len == n)..];"] : ["longer.push(wrapped);"], say: k === 0 ? (last ? `Ovo je poslednji krug, jer će tekst imati ${n} ${plural(n, "cifru", "cifre", "cifara")}. Par 00 se zato preskače: nula bi stala na početak broja. Prvi je par 11${upper.length > 1 ? `, oko svakog od ${upper.length} tekstova` : ""}.` : `Dužina postaje ${len}. Broj će kasnije dobiti još cifara spolja, pa je i par 00 dozvoljen.`) : `Par ${a}${b}: ${made.length > 1 ? `još ${made.length} ${plural(made.length, "tekst", "teksta", "tekstova")}, od ${made[0]} do ${made.at(-1)}` : made[0]}.${a === "6" && last ? " Levo šestica, desno devetka, jer se jedna okretanjem pretvara u drugu." : ""}` });
        });
        if (last) wasted += upper.length;
        else { wasted += upper.length; f.push({ upper: lower, lower: [], len, moved: true, hl: ["words = longer;"], say: `Novi sloj ima ${lower.length} ${plural(lower.length, "tekst", "teksta", "tekstova")} i postaje polazni. Prethodni se oslobađa. ${lower.length === 5 ? "Tekst 00 sam nije ispravan broj, ali kao sredina jeste." : ""}` }); }
        upper = last ? upper : lower;
        if (last) f.push({ upper: [], lower, len, done: true, answer: lower, hl: ["pub fn find_strobogrammatic"], say: `Gotovo: ${numbersN(lower.length)}. ${wasted > 1 ? `Usput je napravljeno i ${wasted} ${plural(wasted, "kraći tekst", "kraća teksta", "kraćih tekstova")} koji nisu u odgovoru.` : "Od kraćih tekstova je postojao samo prazan."}` });
      }
      if (n === 1) f.push({ upper: [], lower: upper, len, done: true, answer: upper, hl: ["pub fn find_strobogrammatic"], say: "Dužina je već tražena. Odgovor su tri broja, i među njima nula." });
      return f;
    },
    draw(f, { n }) {
      const rows = Math.max(1, Math.ceil(words(Math.max(n % 2, n - 2), true).length / COLS)), y2 = 88 + rows * GH, m = [];
      if (!f.done) m.push(label("u", 24, 30, f.lower.length ? `polazni sloj, dužina ${f.len - 2}` : `polazni sloj, dužina ${f.len}`), ...grid(f.upper, 40, () => (f.moved ? "active" : "seen")));
      if (f.pair) m.push(label("p", W - 24, 30, `par: ${f.pair[0]} … ${f.pair[1]}`, { anchor: "end", size: 16 }));
      if (f.lower.length) m.push(label("l", 24, y2, f.done ? `odgovor, dužina ${f.len}` : `novi sloj, dužina ${f.len}`), ...grid(f.lower, y2 + 10, (_, i) => (f.done ? "found" : i >= f.from ? "active" : "seen")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Skini strobogramatičnom broju prvu i poslednju cifru. Ostatak se i dalje vidi isto kad se okrene. Zato se svi brojevi od n cifara dobijaju iz onih od n − 2, dodavanjem jednog para. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}: odgovor za veće se sastavlja iz odgovora za manje.</p>`],
      ["Zašto se ništa ne ponavlja", `
        <p>Od dva različita teksta ili od dva različita para ne može da nastane isti broj, jer se iz rezultata jednoznačno vidi šta je bilo spolja, a šta unutra. Skup za izbacivanje duplikata nije potreban.</p>`],
      ["Zamka: nula u međusloju", `
        <p>Tekst ${code("00")} nije ispravan broj, ali 1001 jeste, i nastaje baš iz njega. Nula zato sme da se izostavi tek u <b>poslednjem</b> krugu. Ko je izostavi ranije, izgubi sve brojeve sa nulama u sredini. Ko je ne izostavi uopšte, vrati i 0110.</p>`],
      ["Zamka: prazan početak", `
        <p>Za parno n početni sloj ima jedan član, prazan tekst. Prazan spisak nije isto: petlja nad njim se ne izvrši nijednom, i odgovor ostane prazan za svako parno n.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · K).</b> Svaki sloj je pet puta manji od sledećeg, a poslednji pre odgovora četiri puta manji od njega, pa svi zajedno ne dodaju ni trećinu. <b>Memorija, O(n · K)</b> za prethodni sloj, dok nov nastaje.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>usize::from(len == n)</code> pretvara tačno u 1, a netačno u 0, pa isečak <code>PAIRS[1..]</code> preskoči par 00 samo u poslednjem krugu.</li>
        <li>Mesto se uzima odmah za n cifara. Tekst koji raste bi morao da se premešta.</li>
        <li><code>words = longer</code> oslobodi ceo prethodni sloj, tekst po tekst.</li></ul>`],
    ],
  };

  // ---------- 3. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "3. Od krajeva ka sredini", name: "Od krajeva ka sredini", file: "backtracking", best: true, technique: ["Backtracking"], title: "Jedan niz cifara, koji se stalno prepravlja", height: 380,
    time: "O(n · K)", space: "O(n)",
    lead: "Postoji samo jedan radni niz od n cifara. U njega se upiše spoljni par, pa sledeći ka sredini. Kad je pun, prepiše se u odgovor, a onda se poslednji par zameni sledećim.",
    pro: "Ne pravi nijedan tekst koji nije u odgovoru; najbrže za velike n", con: "Dva uslova u petlji, i za najkraće brojeve sporije od slojeva",
    why: [["Zašto je izabrano", "Isto vreme po složenosti kao slojevi, a radna memorija je n cifara umesto celog sloja. Za velike n je i u merenju brže."], ["Ključ", "Na početku broja se zna da nula ne sme, jer se ide od spolja. Ništa se ne odbacuje naknadno."]],
    frames({ n }) {
      const f = [], d = Array(n).fill("0"), found = [], half = Math.ceil(n / 2);
      let told = false, deep = false;
      const snap = (o) => f.push({ d: [...d], found: [...found], ...o });
      snap({ left: 0, idle: true, hl: ["fill(0, &mut [b'0'; 14][..n as usize], &mut found);"], say: `Radni niz ima ${n} ${plural(n, "mesto", "mesta", "mesta")}. Nule u njemu ne znače ništa, sve će biti prepisane. Unapred se zna i da će odgovor imati ${countOf(n)} ${plural(countOf(n), "član", "člana", "članova")}.` });
      const rec = (left, quick) => {
        const right = n - 1 - left;
        for (const [a, b] of PAIRS) {
          if ((a === "0" && left === 0 && n > 1) || (left === right && a !== b)) continue;
          d[left] = a; d[right] = b;
          if (left + 1 < half) {
            const group = n === 5 && left === 1 && deep;
            if (group) {
              const made = ["0", "1", "8"].map((c) => a + c + b);
              for (const c of ["0", "1", "8"]) { d[2] = c; found.push(d.join("")); }
              snap({ left: 1, fresh: 3, hl: ["found.push(text.expect(\"samo cifre\"));"], say: `Unutrašnji par ${a} i ${b}, pa sve tri sredine: ${made.map((w) => d[0] + w + d[4]).join(", ")}.` });
              continue;
            }
            snap({ left, hl: ["digits[left] = front;", "digits[right] = back;"], say: left === 0 ? (a === "1" ? `Spoljni par kreće od 11, jer je 00 preskočen: broj bi počeo nulom. Taj uslov važi samo ovde, na početku.` : a === "6" ? `Sve sa prethodnim spoljnim parom je gotovo. Upisuje se ${a} levo i ${b} desno, <b>preko starih cifara</b>.${n > 2 ? " Unutrašnja mesta još drže staro, ali će i ona biti prepisana." : ""}` : `Sledeći spoljni par: ${a} levo, ${b} desno.`) : `${told ? "" : "Unutra je i 00 dozvoljeno. "}Na mesta ${left} i ${right} ide par ${a} i ${b}.` });
            if (left > 0) told = true;
            rec(left + 1);
            if (left === 1) deep = true;
          } else {
            found.push(d.join(""));
            const center = left === right;
            snap({ left, fresh: 1, hl: ["found.push(text.expect(\"samo cifre\"));"], say: found.length === 1 ? `${center ? `U sredinu ide ${a}. ` : `Par ${a} i ${b} popunjava ${n > 2 ? "poslednja dva" : "oba"} mesta. `}Niz je pun, pa se prepisuje u nov tekst: ${code(found[0])}. Tekst se pravi tek sada, a ne usput.` : found.length === 2 ? `Vraća se za jedan korak i menja se samo ${center ? "srednja cifra" : "poslednji upisan par"}: ${code(found[1])}.${center ? " Šestica i devetka se ovde preskaču, jer okrenute ne ostaju iste." : ""}` : `${code(found.at(-1))}.` });
          }
        }
      };
      rec(0);
      snap({ left: half, done: true, answer: [...found], hl: ["pub fn find_strobogrammatic"], say: `Svi parovi su potrošeni. Odgovor ima ${numbersN(found.length)}, uz jedan jedini radni niz. Izašli su od najmanjeg ka najvećem, jer su i parovi u tabeli tako poređani.` });
      return f;
    },
    draw(f, { n }) {
      const m = [], p = (i) => Math.min(i, n - 1 - i);
      m.push(label("h", 24, 24, "digits, radni niz"));
      for (let i = 0; i < n; i++) m.push(mark.cell("c" + i, X(i, n), 56, CW - 4, 48, f.d[i], { state: f.idle || p(i) > f.left + (f.fresh === 3 ? 1 : 0) ? "ghost" : f.done ? "seen" : p(i) === f.left || f.fresh === 3 && p(i) > f.left ? "active" : "seen" }));
      if (!f.idle && !f.done && f.left !== n - 1 - f.left) m.push(mark.arc("a", mid(f.left, n), mid(n - 1 - f.left, n), 52, { state: "active", lift: 26 }));
      if (!f.done) m.push(label("k", W / 2, 128, f.idle ? "još ništa nije izabrano" : f.fresh ? "pun, prepisuje se u odgovor" : "isprekidano: tek treba da se izabere", { anchor: "middle" }));
      m.push(label("f", 24, 160, `odgovor: ${f.found.length} od ${countOf(n)}`), ...grid(f.found, 170, (_, i) => (f.done ? "found" : i >= f.found.length - (f.fresh ?? 0) ? "active" : "seen")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Izaberi spoljni par, reši sve unutra, pa zameni par sledećim. To je ${concept("vracanje-unazad", "vraćanje unazad")}. Za razliku od slojeva, u memoriji je u svakom trenutku samo jedan nedovršen broj.</p>`],
      ["Zašto nema koraka „vrati nazad“", `
        <p>Obično se izbor posle poziva povuče, na primer sa <code>pop</code>. Ovde se sledeći par upiše na ista dva mesta i sam prebriše prethodni. Unutrašnja mesta u tom trenutku drže stare cifre, ali svaki put do punog niza prođe kroz sva mesta, pa nijedna stara cifra ne stigne u odgovor.</p>`],
      ["Zašto je tačno", `
        <p>Svako mesto u levoj polovini dobije svaku dozvoljenu cifru uz svaku kombinaciju prethodnih, i to jednom. Desna polovina je time određena. Zato se svaki strobogramatičan broj pojavi, i nijedan dvaput.</p>
        <p>Nijedna grana ne propadne: svaki par koji se upiše vodi bar do jednog odgovora. To je retko kod vraćanja unazad, i razlog je zašto ${concept("odsecanje", "odsecanje")} ovde nije potrebno.</p>`],
      ["Zamka: srednja cifra", `
        <p>Kad se <code>left</code> i <code>right</code> poklope, dva upisa idu na isto mesto. Par 6 i 9 bi tu upisao šesticu, pa preko nje devetku, i nastao bi neispravan broj. Zato se na sredini parovi sa različitim ciframa preskaču.</p>`],
      ["Redosled dolazi besplatno", `
        <p>Parovi u tabeli su poređani po levoj cifri, a prvo se bira cifra na početku broja. Brojevi zato izlaze od najmanjeg ka najvećem. Zadatak to ne traži, ali je korisno u ${`<a href="../leetcode_0248_strobogrammatic_number_3/index.html">sledećem</a>`}, gde se brojevi porede sa granicom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · K)</b>: K prepisivanja po n cifara. Upisanih parova ima malo više od K, jer svaki par bliže sredini ima pet puta više pojavljivanja od onog spolja. <b>Memorija, O(n)</b> pored odgovora: radni niz i najviše sedam ugnežđenih poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("from-utf8", "String::from_utf8")} proverava da su bajtovi ispravan tekst. Ovde uvek jesu, pa <code>expect</code> samo kaže zašto greške ne može da bude.</li>
        <li><code>[b'0'; 14]</code> je niz na stack-u. Funkcija dobija isečak dužine n, i ne zna koliko je niz stvarno velik.</li>
        <li>K se zna unapred, pa ${concept("with-capacity", "with_capacity")} uzme mesto jednom. Bez toga bi se spisak od 62.500 članova usput nekoliko puta premeštao.</li></ul>`],
    ],
  };

  let cache = {};
  LC.start({
    strict: true,
    number: 247, title: "Strobogrammatic Number II", difficulty: "Srednje", url: "https://leetcode.com/problems/strobogrammatic-number-ii/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: brojevi koji se isto čitaju naopačke su zagonetka; nabrajanje svih izbora redom već je na kartici za kombinacije",
      summary: "Svi brojevi sa n cifara koji se vide isto i kad se list okrene naopačke.",
      topics: ["Recursion", "Strings"],
      techniques: ["Backtracking", "Brute force", "Dynamic programming"],
      structures: ["String", "Vec"],
      rust: ["Slice", "String::from_utf8", "match", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "Nula samo unutra: 4", values: { n: "4" } },
        { label: "LeetCode 1: 2", values: { n: "2" } },
        { label: "LeetCode 2: 1", values: { n: "1" } },
        { label: "Sa srednjom cifrom: 3", values: { n: "3" } },
        { label: "Pet cifara", values: { n: "5" } },
      ],
      parse(q) {
        const n = Number(q.n.trim());
        if (!/^\d+$/.test(q.n.trim()) || n < 1 || n > MAX_N) throw new Error(`n: za prikaz ceo broj od 1 do ${MAX_N}. Zadatak dozvoljava do 14, ali odgovor tada ima 62.500 članova.`);
        return { n };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N) }),
      /** Nezavisno od scena: svi brojevi te dužine, provera na tekstu. */
      valid({ n }, ans) {
        const flip = { 0: 0, 1: 1, 6: 9, 8: 8, 9: 6 };
        cache[n] ??= range(10 ** n).map(String).filter((s) => s.length === n && [...s].every((d, i) => flip[d] === +s.at(-1 - i)));
        return ans.length === cache[n].length && String([...ans].sort()) === String(cache[n]);
      },
    },
    scenes: [task, brute, layers, back],
    compare: {
      nLabel: "broj cifara",
      race: [2, 4, 6],
      layouts: [["all", "svi brojevi sa n cifara"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje ide u svom procesu, jer su odgovori hiljade malih komada memorije. Oslobađanje odgovora se ne meri. Gruba sila preko šest cifara nije merena. Ulaz je samo jedan broj, pa postoji jedan raspored.",
      verdictTitle: "Izabrano: od krajeva ka sredini",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const a = at(14), b = at(6), names = { brute_force: "gruba sila", layers: "slojevi" };
        const loses = bench.all.flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.backtracking * 0.97).map((k) => `${names[k]}, n = ${r.n}: ${t(r[k])} prema ${t(r.backtracking)}`));
        return `<p>Pravi samo ono što vraća, uz radnu memoriju od n cifara. Svih 62.500 brojeva sa 14 cifara napravi za ${t(a.backtracking)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za šest cifara joj treba ${t(b.brute_force)} prema ${t(b.backtracking)}, dakle ${x(b.brute_force, b.backtracking)} puta više, i taj odnos raste sa svakom cifrom.</li>
        <li><b>Zašto ne slojevi:</b> za 14 cifara ${t(a.layers)}, ${x(a.layers, a.backtracking)} puta više. Svaki broj nastaje spajanjem tri dela, a kraći tekstovi moraju i da se zauzmu i da se oslobode.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Kod kratkih brojeva su ova dva rešenja blizu, jer slojevi imaju malo šta uzalud da naprave.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Tri odnosa prema pogrešnim brojevima", `
          <table><thead><tr><th>rešenje</th><th>šta napravi za n = 14</th><th>koliko od toga vrati</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>90 biliona brojeva</td><td>62.500</td></tr>
          <tr><td>od sredine ka spolja</td><td>62.500 i još 19.531 kraći tekst</td><td>62.500</td></tr>
          <tr><td>od krajeva ka sredini</td><td>62.500</td><td>62.500</td></tr></tbody></table>`],
        ["Smer određuje gde je nula problem", `
          <p>Kad se ide od sredine, ne zna se da li će trenutni kraj ostati kraj, pa nula mora da se pusti i tek u poslednjem krugu zabrani. Kad se ide spolja, prva cifra je prva odluka, i zabrana važi odmah. Isti posao, ali je pravilo jednostavnije tamo gde se ranije zna.</p>`],
        ["Kad su slojevi bolji izbor", `
          <p>Ako trebaju brojevi <b>svih</b> dužina do n, slojevi ih imaju usput: svaki međusloj bez onih koji počinju nulom je odgovor za svoju dužinu. Vraćanje unazad mora da se pozove za svaku posebno.</p>`],
        ["Kad treba samo broj", `
          <p>Ako se ne traže sami brojevi, nego koliko ih je, dovoljna je formula 4 · 5 · 5 … · 3. U zadatku ${`<a href="../leetcode_0248_strobogrammatic_number_3/index.html">248</a>`} se traži broj u opsegu, pa formula mora da se dopuni za granice.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija koja vraća spisak</b> za n − 2, pa ga oblaže. To su isti slojevi, samo napisani kao poziv.</li>
          <li><b>k-ti broj pravo iz k.</b> Izbori parova su cifre broja k u sistemu sa osnovom 5, uz pomeren spoljni par. Radi i bez rekurzije, i dozvoljava da se počne od sredine spiska, ali svaki broj računa ispočetka.</li>
          <li><b>Provera svake leve polovine.</b> Prođi kroz sve polovine od n / 2 cifara i dopuni desnu. Mnogo manje posla od grube sile, ali i dalje pravi polovine sa ciframa 2, 3, 4, 5 i 7.</li></ul>`],
      ],
    },
  });
})();
