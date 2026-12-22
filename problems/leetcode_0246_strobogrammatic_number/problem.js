// Strobogrammatic Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 15;

  // ---------- račun ----------
  const TURN = { 0: "0", 1: "1", 6: "9", 8: "8", 9: "6" };
  /** Kako se cifra vidi naopačke; null kad to nije cifra. */
  const turn = (d) => TURN[d] ?? null;
  const turnedText = (s) => [...s].reverse().map((d) => turn(d) ?? "×").join("");
  /** Prvi par, spolja ka sredini, koji ne odgovara; −1 kad svi odgovaraju. */
  const badPair = (s) => range(Math.ceil(s.length / 2)).find((i) => turn(s[i]) !== s[s.length - 1 - i]) ?? -1;

  // ---------- crtanje ----------
  const CW = 44, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Red cifara; null je prazno mesto. Ime reda stoji iznad, levo, ili ispod kad iznad ide strelica. */
  const row = (key, y, name, items, state, under = false) => [label(key + "_", 24, under ? y + 60 : y - 10, name), ...items.map((v, i) => mark.cell(key + i, X(i, items.length), y, CW - 4, 40, v ?? "", { state: v == null ? "ghost" : state(i) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Okreni list naopačke", height: 330,
    lead: "Broj je napisan na listu papira. List se okrene naopačke, za pola kruga. Da li se i dalje čita isti broj?",
    frames({ s }) {
      const n = s.length, f = [], none = [...s].filter((d) => turn(d) == null), ok = badPair(s) < 0;
      f.push({ step: 0, say: `Broj je ${code(s)}. Dat je kao tekst, jer može da ima i 50 cifara, a toliko ne staje ni u jedan ugrađen tip.` });
      f.push({ step: 1, say: none.length ? `Okretanje prvo promeni same cifre: 0, 1 i 8 ostaju iste, a 6 i 9 se pretvaraju jedna u drugu. Cifra ${none[0]} naopačke nije nijedna cifra, i tu je kraj.` : "Okretanje prvo promeni same cifre. Cifre 0, 1 i 8 ostaju iste, a <b>6 postaje 9 i obrnuto</b>. Ostale naopačke ne liče ni na jednu cifru." });
      if (!none.length) {
        f.push({ step: 2, say: `Druga promena se lako zaboravi: okrene se i <b>redosled</b>. Ono što je bilo krajnje levo sada je krajnje desno. Tek ovaj red je broj koji se vidi: ${code(turnedText(s))}.` });
        if (n > 1) f.push({ step: 2, link: true, say: "Obe promene zajedno daju jednostavno pravilo: prva cifra, kad se okrene, mora da bude jednaka poslednjoj. Druga pretposlednjoj, i tako do sredine." });
      }
      f.push({ step: none.length ? 1 : 2, done: true, answer: ok, say: ok ? `Gornji i donji red su isti, pa je odgovor ${code(true)}.` : none.length ? `Odgovor je ${code(false)}. Dovoljna je jedna takva cifra, ma gde bila.` : `Vidi se ${code(turnedText(s))}, a ne ${code(s)}. Odgovor je ${code(false)}.${s === [...s].reverse().join("") ? " Broj je palindrom, ali to nije isto: palindrom samo menja redosled, a ne i cifre." : ""}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, d = [...s], t = [...turnedText(s)], ok = badPair(s) < 0;
      const m = row("a", 40, "broj", d, (i) => (f.done ? (ok ? "found" : f.step === 2 && t[i] !== d[i] ? "compare" : "seen") : f.link && i === 0 ? "active" : f.link && i === n - 1 ? "active" : "idle"));
      if (f.step > 0) m.push(...row("b", 130, "svaka cifra okrenuta, na istom mestu", d.map((c) => turn(c) ?? "×"), (i) => (turn(d[i]) == null ? "compare" : turn(d[i]) !== d[i] ? "active" : "seen")));
      if (f.step > 1) m.push(...row("c", 220, "i redosled obrnut: ovo se vidi", t, (i) => (f.done ? (t[i] === d[i] ? "found" : "compare") : f.link && (i === 0 || i === n - 1) ? "active" : "seen")));
      if (f.done) m.push(center("t", 306, `odgovor: ${ok}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dat je broj kao tekst. Treba reći da li izgleda isto kad se okrene za 180 stepeni. Takav broj se zove <i>strobogramatičan</i>. Primeri sa LeetCode-a:</p>
        <pre>"69"   ->  true
"88"   ->  true
"962"  ->  false</pre>`],
      ["Dve promene, a ne jedna", `
        <p>Okretanje lista radi dve stvari odjednom: menja izgled svake cifre i obrće njihov redosled. Većina grešaka dolazi od toga što se jedna od njih izostavi.</p>
        <table><thead><tr><th>broj</th><th>samo cifre</th><th>samo redosled</th><th>obe, dakle tačno</th></tr></thead><tbody>
        <tr><td>69</td><td>96</td><td>96</td><td>69, isti</td></tr>
        <tr><td>66</td><td>99</td><td>66, isti</td><td>99</td></tr>
        <tr><td>18</td><td>18, isti</td><td>81</td><td>81</td></tr></tbody></table>`],
      ["Nije isto što i palindrom", `
        <p>${concept("palindrom", "Palindrom")} traži da simetrična mesta imaju <b>istu</b> cifru. Ovde moraju da imaju cifre koje se okretanjem pretvaraju jedna u drugu. Broj 66 je palindrom a nije strobogramatičan, a 69 je obrnuto. Oba svojstva ima broj samo od nula, jedinica i osmica, na primer 181.</p>`],
      ["Zamke", `
        <ul><li><b>Srednja cifra.</b> Kod neparne dužine ona ostaje na svom mestu, pa mora da bude jednaka sebi okrenutoj. Tu smeju samo 0, 1 i 8. U ${code("16691")} su spoljni parovi ispravni, a šestica u sredini nije.</li>
        <li><b>Jedna cifra.</b> Ona je ujedno i srednja: 8 je u redu, a 6 nije.</li>
        <li><b>Dvojka i petica.</b> Na digitalnom satu dvojka naopačke liči na dvojku. Ovde ne važe, kao ni 3, 4 i 7.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina je od 1 do 50, i u tekstu su samo cifre.</li>
        <li>Nema vodećih nula, osim za sam broj 0.</li></ul>
        <p>Ovo je prvi od tri povezana zadatka. Sledeći, ${`<a href="../leetcode_0247_strobogrammatic_number_2/index.html">247</a>`}, traži da se svi ovakvi brojevi naprave, a treći, ${`<a href="../leetcode_0248_strobogrammatic_number_3/index.html">248</a>`}, da se u velikom opsegu samo prebroje.</p>`],
    ],
  };

  // ---------- 1. okrenuta kopija ----------
  const copy = {
    id: "kopija", tab: "1. Okrenuta kopija", name: "Okrenuta kopija", file: "rotated_copy", technique: ["Simulation"], title: "Napiši šta se vidi, pa uporedi", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Broj se čita od poslednje cifre ka prvoj, svaka se okrene i dopiše na nov tekst. Na kraju se dva teksta uporede.",
    pro: "Radi baš ono što piše u zadatku, pa se lako proverava", con: "Zauzima memoriju za kopiju, i neslaganje primeti tek kad je cela gotova",
    why: [["Prednost", "Obe promene se vide u kodu: <code>rev</code> obrće redosled, a <code>match</code> okreće cifru."], ["Mana", "Kopija treba samo za poređenje, a posle se baci."]],
    frames({ s }) {
      const f = [], n = s.length, out = [];
      f.push({ out: [], hl: ["let mut turned = String::with_capacity(num.len());"], say: "Nov tekst je prazan. Mesto za sve cifre se uzima odmah, jer se dužina zna: okretanje ne dodaje cifre." });
      for (let i = n - 1; i >= 0; i--) {
        const d = s[i], t = turn(d), first = i === n - 1;
        if (t == null) {
          f.push({ out: [...out], at: i, bad: true, answer: false, hl: ["_ => return false,"], say: `Cifra ${d} naopačke nije cifra. Odgovor je ${code(false)}, i ostatak broja se ne gleda.` });
          return f;
        }
        out.push(t);
        f.push({ out: [...out], at: i, hl: [t === d ? "'0' | '1' | '8' => digit," : d === "6" ? "'6' => '9'," : "'9' => '6',"], say: first ? `Kreće se od kraja, jer poslednja cifra naopačke dođe na početak. ${t === d ? `Cifra ${d} ostaje ${d}` : `Cifra ${d} postaje ${t}`}.` : t === d ? `${d} ostaje ${d}.` : `${d} postaje ${t}.` });
      }
      const seen = out.join(""), ok = seen === s;
      f.push({ out: [...out], done: true, answer: ok, hl: ["turned == num"], say: ok ? `Kopija je gotova i jednaka početnom broju: ${code(seen)}. Odgovor je ${code(true)}.` : `Kopija je ${code(seen)}, a broj ${code(s)}. Odgovor je ${code(false)}.${n > 2 && badPair(s) === 0 ? " To je moglo da se vidi već po prvoj i poslednjoj cifri." : ""}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, ok = f.done && f.answer;
      const m = [...row("a", 46, "num, čita se zdesna", [...s], (i) => (f.done ? (ok ? "found" : f.out[i] !== s[i] ? "compare" : "seen") : i === f.at ? (f.bad ? "compare" : "active") : f.at != null && i > f.at ? "seen" : "idle")),
        ...row("t", 156, "turned, popunjava se sleva", range(n).map((i) => f.out[i] ?? null), (i) => (f.done ? (f.out[i] === s[i] ? "found" : "compare") : i === f.out.length - 1 && !f.bad ? "active" : "seen"), true)];
      if (f.at != null && !f.bad) m.push(mark.link("l", mid(f.at, n), 90, mid(n - 1 - f.at, n), 152, { arrow: true, state: "active" }));
      if (f.done || f.bad) m.push(center("r", 270, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Računar ne ume da „pogleda naopačke“, ali može da zapiše šta bi se videlo. To je ${concept("simulacija", "simulacija")}: obe promene se izvedu, pa se rezultat uporedi sa početkom.</p>`],
      ["Zašto se čita od kraja", `
        <p>Naopačke okrenut list ima kraj broja levo. Ko ide od početka, dobije cifre u pogrešnom redosledu i ${code("69")} pretvori u ${code("96")}. Druga mogućnost je da se ide od početka, a na kraju obrne ceo tekst; <code>rev</code> to uradi usput.</p>`],
      ["Zašto je tačno", `
        <p>Posle k koraka <code>turned</code> sadrži prvih k cifara koje se vide na okrenutom listu. Kad se pročitaju sve, to je ceo okrenut broj. Pitanje iz zadatka je tada jedno poređenje.</p>
        <p>Srednja cifra nema poseban slučaj: šestica u sredini postane devetka na istom mestu, i poređenje to primeti.</p>`],
      ["Kad staje ranije", `
        <p>Cifra koja se ne okreće odmah prekida posao. Pogrešan par, kao kod broja 16, ne: 6 postane 9, 1 ostane 1, i tek poređenje kaže da ${code("91")} nije ${code("16")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz i jedno poređenje. <b>Memorija, O(n)</b> za kopiju. Za najviše 50 cifara je to jedan mali komad memorije, ali se i on mora zatražiti i osloboditi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>chars().rev()</code> radi bez pomoćnog niza, jer tekst ume da se čita i sa kraja. Vidi ${concept("rev", "rev")}.</li>
        <li>${concept("match", "match")} je izraz: vraća cifru koja ide u <code>push</code>. Grana <code>_ => return false</code> ne vraća cifru nego izlazi iz cele funkcije, i prevodilac to prihvata.</li>
        <li>${concept("with-capacity", "with_capacity")} uzme tačnu dužinu. Bez toga bi tekst rastao u nekoliko koraka.</li></ul>`],
    ],
  };

  // ---------- 2. sa oba kraja ----------
  const TABLE = "01....9.86";
  const ends = {
    id: "krajevi", tab: "2. Sa oba kraja", name: "Sa oba kraja", file: "two_ends", best: true, technique: ["Two pointers", "Direct addressing"], title: "Prva okrenuta mora da bude poslednja", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Cifra na jednom kraju, kad se okrene, mora da bude jednaka cifri na drugom. Ide se od krajeva ka sredini, i staje na prvom paru koji ne odgovara.",
    pro: "Bez kopije, sa pola koraka, i neslaganje vidi čim dođe do njega; brže u svakom merenju", con: "Srednja cifra se lako zaboravi ako petlja stane korak ranije",
    why: [["Zašto je izabrano", "Isti red vremena, a bez dodatne memorije. Brže je i na ispravnim i na nasumičnim brojevima."], ["Ključ", "Kopija služi samo za poređenje, a poređenje može i bez nje: svaka njena cifra se izračuna kad zatreba."]],
    frames({ s }) {
      const f = [], n = s.length;
      f.push({ hl: ["const TURNED: &[u8; 10] = b\"01....9.86\";"], say: `Tabela kaže kako se svaka cifra vidi naopačke. Na mestu 6 stoji 9, a na mestu 9 stoji 6. Tačka stoji kod cifara koje se naopačke ne čitaju.` });
      for (let i = 0; i < Math.ceil(n / 2); i++) {
        const j = n - 1 - i, d = s[i], t = TABLE[d], center = i === j, ok = t === s[j];
        if (i < 2) f.push({ i, look: true, hl: ["let turned = TURNED[usize::from(digits[left] - b'0')];"], say: center ? `Mesto ${i} je sredina, pa su levi i desni kraj <b>ista cifra</b>. Naopačke ostaje tu gde je. U tabeli za ${d} piše ${code(t)}.` : i === 0 ? `Levo je cifra ${d}. U tabeli za nju piše ${code(t)}. Toliko mora da stoji na drugom kraju.` : `Sledeći par je za jedno mesto bliže sredini. Za ${d} u tabeli piše ${code(t)}.` });
        const text = center ? (ok ? `Sredina: ${d} okrenuta je opet ${d}.` : t === "." ? `U sredini je ${d}, a ona se naopačke ne čita.` : `U sredini je ${d}, a naopačke bi se tu videlo ${t}. Zato na sredini smeju samo 0, 1 i 8.`)
          : ok ? `Na drugom kraju je ${s[j]}, ${i < 2 ? "baš ono što treba. Par je u redu, i više se ne gleda" : "kako i treba"}.` : t === "." ? `Tačka nije jednaka nijednoj cifri, pa ni ovoj. Za cifru koja se ne čita zato nije potreban poseban uslov.` : `Na drugom kraju je ${s[j]}, a treba ${t}. Par ne odgovara.`;
        f.push({ i, ok, hl: ["if turned != digits[n - 1 - left] {"], say: text });
        if (!ok) { f.push({ i, ok, done: true, answer: false, hl: ["return false;"], say: `Odgovor je ${code(false)}, posle ${i + 1} ${plural(i + 1, "para", "para", "parova")}. ${i < Math.ceil(n / 2) - 1 ? "Ostali se ne gledaju." : "To je bio poslednji."}` }); return f; }
      }
      const pairs = Math.floor(n / 2);
      f.push({ i: Math.ceil(n / 2), done: true, answer: true, hl: ["true"], say: `Svi parovi odgovaraju${pairs ? `: ${pairs} ${plural(pairs, "par", "para", "parova")}${n % 2 ? " i srednja cifra" : ""}` : ", a jedina cifra je sama sebi par"}. Odgovor je ${code(true)}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, j = n - 1 - f.i, at = f.i != null && f.i < Math.ceil(n / 2), m = [];
      const state = (i) => { const p = Math.min(i, n - 1 - i); if (f.i == null) return "idle"; if (f.done && f.answer) return "found"; return p < f.i ? "found" : p > f.i ? "idle" : f.look ? (i === f.i ? "active" : "idle") : f.ok ? "found" : "compare"; };
      m.push(...row("a", 78, "num", [...s], state));
      if (at && f.i !== j) m.push(mark.arc("p", mid(f.i, n), mid(j, n), 74, { state: f.look ? "active" : f.ok ? "found" : "compare", lift: 26 }));
      const T = 10, cw = 52, x0 = (W - T * cw) / 2, on = at ? Number(s[f.i]) : -1;
      m.push(label("tl", x0, 176, "TURNED: šta se vidi naopačke"));
      for (let k = 0; k < T; k++) m.push(mark.cell("t" + k, x0 + k * cw, 186, cw - 4, 40, TABLE[k], { sub: k, state: k === on ? (f.look || f.ok ? "active" : "compare") : TABLE[k] === "." ? "ghost" : "idle" }));
      m.push(center("c", 290, f.done ? `odgovor: ${f.answer}` : f.i == null ? "ide se od krajeva ka sredini" : f.look ? `${s[f.i]} okrenuto je ${TABLE[on]}` : `${TABLE[on]} ${f.ok ? "=" : "≠"} ${s[j]}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>U okrenutoj kopiji na mestu n − 1 − i stoji okrenuta cifra sa mesta i. Kopija zato ne mora da se napravi: za svako mesto se zna šta bi na njemu pisalo. Dovoljno je uporediti dva kraja, i približavati se sredini. To je isti obilazak kao kod palindroma, vidi ${concept("dva-pokazivaca", "Dva pokazivača")}, samo je poređenje drugačije.</p>`],
      ["Zašto je pola parova dovoljno", `
        <p>Tabela radi u oba smera: ako je b okrenuto a, onda je a okrenuto b. Kad par prođe gledan sleva, prošao bi i gledan zdesna. Zato se svaki gleda jednom.</p>`],
      ["Zamka: srednja cifra", `
        <p>Petlja <code>while left &lt; right</code> je kod palindroma ispravna, jer je srednji znak uvek jednak sebi. Ovde nije: šestica u sredini se vidi kao devetka. Zato se polovina zaokružuje <b>naviše</b>, i srednja cifra dođe na red kao par sa samom sobom. Tabela tada traži da bude jednaka sebi okrenutoj, a to važi samo za 0, 1 i 8.</p>`],
      ["Zamka: broj manji od nule", `
        <p>Oblik sa dva pokazivača i uslovom <code>left &lt;= right</code> u Rustu ima još jednu zamku. Za jednu cifru se posle provere radi <code>right -= 1</code> kad je <code>right</code> već 0, a <code>usize</code> nema negativne vrednosti. U razvojnoj verziji program tu prekine rad. Kad se desno mesto računa iz levog, <code>n - 1 - left</code>, to ne može da se desi.</p>`],
      ["Zašto tabela, a ne match", `
        <p>Pet dozvoljenih parova može da se nabroji i u <code>match</code>-u. Broj koraka je isti, ali svaka cifra vodi u drugu granu, a procesor pokušava da pogodi u koju. Sa tabelom je jedino grananje „da li se slažu“, i ono je kod ispravnog broja uvek isto. Razlika je izmerena i stoji u poređenju. Tabela koja se čita po vrednosti je ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše 25 poređenja za 50 cifara, a često jedno. <b>Memorija, O(1)</b>: tabela od deset bajtova je deo programa.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>b"01....9.86"</code> je niz od deset bajtova, zapisan kao tekst. Tip ${code("&[u8; 10]")} tera prevodilac da proveri dužinu.</li>
        <li>${concept("as-bytes", "as_bytes")} je ovde ispravan, jer su sve cifre po jedan bajt. Indeksiranje samog teksta, <code>num[left]</code>, Rust ne dozvoljava.</li>
        <li><code>div_ceil</code> deli i zaokružuje naviše.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 246, title: "Strobogrammatic Number", difficulty: "Lako", url: "https://leetcode.com/problems/strobogrammatic-number/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: da li se broj isto čita naopačke je zagonetka; poređenje sa oba kraja je već u zadacima sa palindromima",
      summary: "Da li se broj, dat kao tekst, vidi isto i kad se list okrene naopačke.",
      topics: ["Strings"],
      techniques: ["Direct addressing", "Simulation", "Two pointers"],
      structures: ["String"],
      rust: ["as_bytes", "const", "match", "rev", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "broj", size: 20 }],
      presets: [
        { label: "Sve što sme: 1680891", values: { s: "1680891" } },
        { label: "LeetCode 1", values: { s: "69" } },
        { label: "LeetCode 2", values: { s: "88" } },
        { label: "LeetCode 3", values: { s: "962" } },
        { label: "Zamka: šestica u sredini", values: { s: "16691" } },
        { label: "Zamka: palindrom", values: { s: "9669" } },
        { label: "Cifra koja se ne okreće", values: { s: "18281" } },
        { label: "Jedna cifra", values: { s: "8" } },
      ],
      parse(q) {
        const s = q.s.trim();
        if (!/^\d+$/.test(s) || s.length > MAX_N) throw new Error(`broj: za prikaz treba od 1 do ${MAX_N} cifara.`);
        if (s.length > 1 && s[0] === "0") throw new Error("broj: zadatak ne daje vodeće nule.");
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), pick = (t) => t[Math.floor(rnd() * t.length)], kind = rnd();
        const d = range(n).map(() => pick(kind < 0.2 ? "0123456789" : "01689"));
        if (kind > 0.4) for (let i = 0; i < Math.ceil(n / 2); i++) d[n - 1 - i] = turn(d[i]);
        if (n > 1 && d[0] === "0") { d[0] = "1"; if (d[n - 1] === "0") d[n - 1] = "1"; }
        return { s: d.join("") };
      },
      /** Nezavisno od scena: jednake cifre u paru smeju da budu samo 0, 1 i 8, a različite samo 6 i 9 (zbir 15). */
      valid: ({ s }, ans) => ans === (/^[01689]+$/.test(s) && [...s].every((d, i) => { const e = s.at(-1 - i); return d === e ? "018".includes(d) : +d + +e === 15; })),
    },
    scenes: [task, copy, ends],
    compare: {
      nLabel: "broj cifara",
      race: [5, 20, 50],
      layouts: [["yes", "ispravan broj"], ["any", "nasumične cifre"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi broj. U vreme ulazi i oslobađanje teksta koji funkcija dobije, jednako za sva rešenja. Ispravan broj se uvek pregleda ceo, a nasumičan obično otpadne na prvoj ili drugoj cifri.",
      verdictTitle: "Izabrano: sa oba kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), t = (v) => `${num(Math.round(v))} ns`;
        const y = at("yes", 50), s = at("yes", 5), a = at("any", 50);
        const loses = Object.keys(bench).flatMap((l) => bench[l].filter((r) => r.rotated_copy < r.two_ends * 0.97).map((r) => `n = ${r.n}: ${t(r.rotated_copy)} prema ${t(r.two_ends)}`));
        return `<p>Vreme O(n) i nimalo dodatne memorije. Ispravan broj od 50 cifara proveri za ${t(y.two_ends)}.</p>
        <ul><li><b>Zašto ne okrenuta kopija:</b> za 50 cifara joj treba ${t(y.rotated_copy)}, dakle ${x(y.rotated_copy, y.two_ends)} puta više, a za pet cifara ${x(s.rotated_copy, s.two_ends)} puta. Kod kratkih brojeva je najveći deo razlike sama memorija za kopiju.</li>
        <li><b>Nasumične cifre:</b> ${t(a.rotated_copy)} prema ${t(a.two_ends)} za 50 cifara. Oba rešenja stanu rano, ali kopija dotle već zauzme svoje mesto.</li>
        <li><b>Koliko znači tabela:</b> isti obilazak sa parovima nabrojanim u <code>match</code>-u traje ${t(y.match_pairs)} umesto ${t(y.two_ends)}, i tada je na dugačkom ispravnom broju ${y.match_pairs > y.rotated_copy ? "sporiji i od okrenute kopije" : "bliži okrenutoj kopiji"}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Isti račun, sa kopijom i bez nje", `
          <table><thead><tr><th>rešenje</th><th>gde je okrenut broj</th><th>cifara obrađeno, 50 cifara, ispravan</th><th>kad vidi pogrešan par</th></tr></thead><tbody>
          <tr><td>okrenuta kopija</td><td>u memoriji, ceo</td><td>50, pa poređenje</td><td>na kraju</td></tr>
          <tr><td>sa oba kraja</td><td>nigde, računa se cifra po cifra</td><td>25 parova</td><td>kad stigne do njega</td></tr></tbody></table>`],
        ["Kad se zadatak malo promeni", `
          <ul><li><b>Cifre na digitalnom ekranu.</b> Tu se i 2 i 5 vide kao cifre: naopačke ostaju iste. Menja se samo tabela.</li>
          <li><b>Ogledalo umesto okretanja.</b> Redosled se obrće isto, a cifre se menjaju drugačije. Opet druga tabela.</li>
          <li><b>Jednaki parovi.</b> Kad tabela svakoj vrednosti dodeli nju samu, ostaje obična provera palindroma, kao u ${`<a href="../leetcode_0125_valid_palindrome/index.html">zadatku 125</a>`}.</li></ul>
          <p>Zato vredi odvojiti obilazak od pravila o paru: obilazak ostaje isti.</p>`],
        ["Od provere do pravljenja", `
          <p>Pravilo o paru ne služi samo za proveru. Ko zna levu polovinu, zna ceo broj, jer je desna njom određena. Zato ovakvih brojeva ima mnogo manje nego svih brojeva iste dužine, i mogu odmah da se naprave: to je zadatak ${`<a href="../leetcode_0247_strobogrammatic_number_2/index.html">247</a>`}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poređenje teksta sa obrnutim</b>, preko <code>zip</code> i <code>all</code>, u jednom izrazu. Najkraći zapis, i srednju cifru proveri sam od sebe, ali svaki par gleda dvaput.</li>
          <li><b>HashMap sa parovima.</b> Isto što i tabela, samo se za svaku cifru računa heš, a ključeva je pet.</li>
          <li><b>Pretvaranje u broj.</b> Cifre mogu da se skidaju deljenjem sa 10, ali 50 cifara ne staje ni u <code>u128</code>.</li></ul>`],
      ],
    },
  });
})();
