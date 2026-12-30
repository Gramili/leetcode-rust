// Integer Break: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 24;
  const parts = (k) => `${k} ${plural(k, "deo", "dela", "delova")}`;

  // ---------- račun ----------
  const mul = (a) => a.reduce((p, x) => p * x, 1);
  /** best[i] za svako i do n; za 1 je 0, jer ne može da se podeli. */
  function table(n) { const t = [0, 0]; for (let i = 2; i <= n; i++) t.push(Math.max(...range(i - 1).map((j) => (j + 1) * Math.max(i - j - 1, t[i - j - 1])))); return t; }
  /** Podela na k što jednakijih delova, veći prvi. */
  const equal = (n, k) => range(k).map((i) => Math.floor(n / k) + (i < n % k ? 1 : 0));
  /** Podela izabranog rešenja: trojke, pa ostatak od 2 do 4. */
  const threeParts = (n) => { if (n <= 3) return [n - 1, 1]; const t = Math.floor((n - 2) / 3); return [...Array(t).fill(3), n - 3 * t]; };
  const show = (a) => (a.length > 1 ? `${a.join(" · ")} = ${mul(a)}` : String(a[0]));

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Broj kao traka: širina dela je baš njegova vrednost, pa su sve podele istog broja jednako duge. */
  const UNIT = (n) => Math.min(56, 700 / n);
  const bar = (key, y, n, list, look) => { let at = 0; const u = UNIT(n), x0 = (W - n * u) / 2; return list.map((s, i) => { const x = x0 + at * u; at += s; return mark.cell(key + i, x, y, s * u - 3, 42, s, { size: s * u < 34 ? 14 : 18, state: look(s, i) }); }); };
  const fit = (t) => (String(t).length > 3 ? 11 : 14);
  /** Red polja sa oznakom iznad svakog. */
  const P = 30, row = (key, y, first, values, look) => { const x0 = (W - values.length * P + 2) / 2; return values.flatMap((v, i) => [label(`${key}l${i}`, x0 + i * P + 14, y - 7, first + i, { anchor: "middle", size: 12 }), mark.cell(key + i, x0 + i * P, y, 28, 32, v, { size: fit(v), state: look(i) })]); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ista dužina, različit proizvod", height: 290,
    lead: "Ceo broj <b>n</b> treba podeliti na <b>bar dva</b> pozitivna cela sabirka, tako da njihov proizvod bude što veći. Vraća se samo taj proizvod.",
    frames({ n }) {
      const t = table(n), f = [], seen = new Set();
      const add = (list, state, name, say) => { if (seen.has(String([...list].sort()))) return; seen.add(String([...list].sort())); f.push({ list, state, name, say }); };
      const half = equal(n, 2), best = threeParts(n), q = Math.floor(n / 3);
      add([n], "idle", `n = ${n}, još neisečen`, `Broj ${n} je na slici traka dužine ${n}. Rez je deli na sabirke, a zbir dužina uvek ostaje ${n}. Bar jedan rez je obavezan, pa sam broj ${n} nije odgovor.`);
      add([n - 1, 1], "compare", show([n - 1, 1]), `Odsecanje jedinice ne donosi ništa: množenje sa 1 ne menja proizvod, a drugi deo se smanjio.${n > 3 ? " Jedinica je izgubljena dužina." : ""}`);
      add(half, mul(half) === t[n] ? "seen" : "compare", show(half), `${n % 2 ? "Dva približno jednaka dela" : "Dva jednaka dela"} su ${n < 8 ? "bolja" : "mnogo bolja"}: ${show(half)}. ${mul(half) === t[n] ? "Ovde je to i najveće moguće." : "Ali može još više, sa više delova."}`);
      if (n % 3 === 1 && n > 4) add([...Array(q).fill(3), 1], "compare", show([...Array(q).fill(3), 1]), `Same trojke daju ${3 ** q}, ali je ostala jedinica koja ne vredi ništa. To je zamka: poslednja trojka i jedinica zajedno su 4, a kao 3 · 1 vrede samo 3.`);
      add(Array(n).fill(1), "compare", "same jedinice: proizvod 1", `Ni sitnjenje do kraja nije rešenje: proizvod samih jedinica je 1. Najbolja veličina dela je negde između.`);
      add(best, "found", show(best), `Najbolja podela je ${best.join(" + ")}, sa proizvodom ${t[n]}. Zašto baš ovakvi delovi, pokazuje treće rešenje.`);
      f.push({ list: best, state: "found", name: show(best), done: true, answer: t[n], say: `Odgovor je <b>${t[n]}</b>. Traži se samo proizvod, a ne i sama podela.` });
      return f;
    },
    draw: (f, { n }) => [label("n", W / 2, 60, `zbir svih delova je ${n}`, { anchor: "middle" }), ...bar("b", 90, n, f.list, () => f.state), center("t", 190, f.name, f.name.length > 50 ? 15 : 20), ...(f.done ? [center("d", 246, `odgovor: ${f.answer}`, 22)] : [])],
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli štap dužine n koji se seče na komade celih dužina. Vrednost podele je proizvod dužina. Za 2 postoji samo jedna podela, 1 + 1, i odgovor je 1. Za 10 je najbolje 3 + 3 + 4, a odgovor je 36.</p>
        <p>Broj n je od 2 do 58. Gornja granica nije slučajna: odgovor za 58 je 1.549.681.956 i još staje u <code>i32</code>, a za 59 bi bio 2.324.522.934, što više ne staje.</p>`],
      ["Šta se vidi odmah", `
        <ul><li><b>Jedinica je uvek gubitak.</b> Kad se doda bilo kom drugom delu, proizvod poraste.</li>
        <li><b>Preveliki delovi su gubitak.</b> Broj 10 isečen na 5 i 5 vredi 25, a neisečen samo 10.</li>
        <li><b>Najbolji su delovi između.</b> Koliki tačno, pitanje je na koje tri scene odgovaraju na tri načina.</li></ul>`],
      ["Koliko podela ima", `
        <p>Ako redosled delova nije važan, broj 10 ima 41 podelu na bar dva dela, broj 40 ima ih 37.337, a 58 čak 715.219. Isprobavanje svih je moguće samo za male brojeve. U testovima služi kao provera do 40.</p>`],
      ["Dve zamke", `
        <ul><li><b>Bar jedan rez je obavezan.</b> Zato su odgovori za 2 i 3 manji od samih brojeva: 1 i 2. Od 4 naviše najbolja podela vredi bar koliko i ceo broj, pa pravilo više ne smeta.</li>
        <li><b>Ostatak 1.</b> Kad se od 10 seku trojke dok može, ostane 1, i proizvod je 27. Sa 3 + 3 + 4 je 36.</li></ul>`],
    ],
  };

  // ---------- 1. tabela ----------
  const PRODUCT = "let product = first as i32 * best[rest].max(rest as i32);";
  const inTable = {
    id: "tabela", tab: "1. Tabela", name: "Tabela", file: "table", technique: ["Dynamic programming"], title: "Prvi deo, pa najbolje od ostatka", height: 320,
    time: "O(n²)", space: "O(n)",
    lead: "Za svaki broj i od 2 do n probaju se svi prvi delovi. Ostatak je manji broj, pa se za njega već zna koliko najviše vredi.",
    pro: "Ne traži nikakvo zapažanje o trojkama; radi i kad delovi imaju druge cene ili ograničenja", con: "Najsporije, i jedino koje zauzima memoriju",
    why: [["Prednost", "Isti oblik rešava i sečenje štapa sa zadatim cenama komada."], ["Mana", "Za jedan odgovor reši i sve manje brojeve."]],
    frames({ n }) {
      const t = table(n), f = [];
      f.push({ i: 1, hl: ["let mut best = vec![0; n + 1];"], say: "Polje i čuva najveći proizvod kad se broj i podeli na bar dva dela. Brojevi 0 i 1 ne mogu da se podele, pa je tu 0. Ostala polja se popunjavaju redom." });
      for (let i = 2; i <= n; i++) {
        const a = i - 1, all = range(a).map((j) => (j + 1) * Math.max(a - j, t[a - j])), firsts = range(a).filter((j) => all[j] === t[i]).map((j) => j + 1);
        const x = firsts.includes(3) ? 3 : firsts.at(-1), others = firsts.filter((v) => v !== x), rest = i - x, whole = rest >= t[rest];
        const why = `${x} · ${Math.max(rest, t[rest])} = ${t[i]}`;
        f.push({ i, hl: [PRODUCT, "best[i] = best[i].max(product);"], say: i === 2 ? "Broj 2 može samo na 1 + 1. Ostatak 1 ostaje ceo, jer u tabeli za njega piše 0. Zato se u kodu uzima veće od „ostatak ceo“ i „ostatak podeljen“."
          : i === 3 ? "Broj 3: prvi deo 1 i ostatak 2, ili obrnuto. Ostatak 2 vredi više ceo (2) nego podeljen (1). Najbolje je 2."
          : `Broj ${i}: prvi deo ${x}, ostaje ${rest}. ${whole ? `Ostatak ${rest === t[rest] ? "vredi isto ceo i podeljen" : "je bolje ne deliti"}` : `Za ${rest} u tabeli piše ${t[rest]}, više od samog broja ${rest}, pa se deli dalje`}: ${why}.${others.length ? ` Isto toliko ${others.length === 1 ? `daje i prvi deo ${others[0]}` : `daju i prvi delovi ${others.slice(0, -1).join(", ")} i ${others.at(-1)}`}.` : ""}` });
      }
      f.push({ i: n, done: true, answer: t[n], hl: ["best[n]"], say: `U polju ${n} piše <b>${t[n]}</b>. Usput je isprobano ${n * (n - 1) / 2} ${plural(n * (n - 1) / 2, "mogućnost", "mogućnosti", "mogućnosti")}.` });
      return f;
    },
    draw(f, { n }) {
      const t = table(n), m = [label("tl", 14, 26, "best: iznad polja je broj, u polju najveći proizvod")];
      m.push(...row("f", 60, 0, range(n + 1).map((i) => (i <= f.i ? t[i] : "")), (i) => (i > f.i ? "ghost" : f.done && i === n ? "found" : i === f.i && i > 1 ? "active" : "seen")));
      if (f.i > 1 && !f.done) {
        const i = f.i, all = range(i - 1).map((j) => (j + 1) * Math.max(i - 1 - j, t[i - 1 - j]));
        m.push(label("cl", 14, 134, `broj ${i}: iznad polja je prvi deo, u polju proizvod sa najboljim ostatkom`), ...row("c", 168, 1, all, (j) => (all[j] === t[i] ? "found" : "compare")), center("s", 254, `best[${i}] = ${t[i]}`));
      } else m.push(center("s", 220, f.done ? `odgovor: ${f.answer}` : "0 i 1 ne mogu da se podele", f.done ? 22 : 17));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Svaka podela ima neki prvi deo. Kad se on izdvoji, ostatak je isto pitanje za manji broj, uz jednu razliku: ostatak sme i da ostane ceo, jer je obavezan rez već napravljen. Zato je pravilo</p>
        <pre>best[i] = najveće od  first · max(rest, best[rest]),  rest = i − first</pre>
        <p>To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}: odgovor se sklapa od već izračunatih manjih odgovora.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi najbolju podelu broja i, i u njoj prvi deo. Ako je ostatak podeljen, podeljen je najbolje moguće; inače bi i cela podela mogla bolje. Ako nije podeljen, vredi koliko i sam. Petlja proba svaki prvi deo i u oba slučaja uzme veće, pa naiđe i na tu podelu.</p>`],
      ["Zamka: zaboravljen max", `
        <p>Ako se piše samo <code>first * best[rest]</code>, broj 4 daje pogrešan odgovor. Ostatak 2 bi vredeo 1, jer 2 mora da se podeli na 1 + 1, pa bi za 2 + 2 ispalo 2 umesto 4. Tabela čuva odgovor na pitanje „bar jedan rez“, a ostatku rez nije obavezan.</p>`],
      ["Šta tabela otkriva", `
        <p>Prati koji prvi deo pobeđuje. Od broja 5 naviše je među najboljima uvek i trojka. Odgovori od 7 dalje su tačno tri puta veći od onih tri mesta ranije: 12 je 3 · 4, 18 je 3 · 6, 27 je 3 · 9. Tako može da se dođe do trećeg rešenja i bez dokaza, a dokaz onda kaže zašto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²):</b> za broj i ima i − 1 prvih delova. Za n = 58 je to 1.653 množenja. <b>Memorija, O(n):</b> jedan broj po polju, 59 polja za najveće n.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Mesta u nizu su <code>usize</code>, a odgovor <code>i32</code>, zato <code>first as i32</code>. Brojevi su mali, pa se u pretvaranju ništa ne gubi.</li>
        <li><code>vec![0; n + 1]</code> nema napisan tip brojeva. Prevodilac ga nađe sam, jer funkcija vraća <code>best[n]</code> kao <code>i32</code>.</li></ul>`],
    ],
  };

  // ---------- 2. jednaki delovi ----------
  const SPLIT = "let (small, extra) = (n / parts, n % parts);", POW = "(small + 1).pow(extra as u32) * small.pow((parts - extra) as u32)";
  const equalParts = {
    id: "jednaki_delovi", tab: "2. Jednaki delovi", name: "Jednaki delovi", file: "equal_parts", technique: ["Fast exponentiation"], title: "Za svaki broj delova samo jedna podela", height: 330,
    time: "O(n log n)", space: "O(1)",
    lead: "Kad se zna koliko delova ima, najbolje je da budu što jednakiji. Ostaje da se isproba svaki broj delova, od 2 do n.",
    pro: "Bez memorije, i oslanja se na zapažanje koje je lako dokazati", con: "Isproba i brojeve delova koji nemaju nikakve šanse",
    why: [["Prednost", "Zapažanje o jednakim delovima važi i kad je broj delova unapred zadat."], ["Mana", "Ne koristi to što je najbolja veličina dela uvek ista."]],
    frames({ n }) {
      const f = [], got = [];
      f.push({ k: 0, hl: ["pub fn integer_break(n: i32) -> i32 {"], say: "Uzmi dva dela koja se razlikuju bar za 2, na primer 6 i 2. Premesti jedinicu iz većeg u manji: 5 i 3. Zbir je isti, a proizvod je sa 12 porastao na 15. Dok god takav par postoji, podela može bolje, pa se na kraju svi delovi razlikuju najviše za 1." });
      let top = 0;
      for (let k = 2; k <= n; k++) {
        const list = equal(n, k), v = mul(list), extra = n % k, small = Math.floor(n / k), better = v > top;
        const rate = k === 2 ? "Prvi pokušaj, pa je za sada najbolji." : better ? `Bolje od dosadašnjih ${top}.` : v === top ? "Isto kao dosad najbolje." : `Manje od ${top}.`;
        top = Math.max(top, v); got.push(v);
        f.push({ k, list, v, top, better, got: [...got], hl: [SPLIT, POW], say: k === 2 ? `${parts(k)}: ${n} podeljeno sa ${k} je ${small}${extra ? `, i ostane ${extra}. Ostatak se raspodeli po jedan, pa ${plural(extra, "je", "su", "je")} ${extra} ${plural(extra, "deo veći", "dela veća", "delova veće")} za 1` : " bez ostatka, pa su svi delovi isti"}. Proizvod je ${v}. ${rate}` : `${parts(k)}: ${extra ? `${parts(extra)} od ${small + 1} i ${parts(k - extra)} od ${small}` : `svi od ${small}`}. Proizvod je ${v}. ${rate}` });
      }
      f.push({ k: n, list: equal(n, got.indexOf(top) + 2), v: top, top, got, done: true, answer: top, hl: ["(2..=n).map(product).max().unwrap_or(0)"], say: `Najveći od svih proizvoda je <b>${top}</b>, prvi put dobijen za ${parts(got.indexOf(top) + 2)}. ${n > 6 ? "Proizvodi prvo rastu, pa padaju: premalo delova su preveliki, a previše su sitni." : ""}` });
      return f;
    },
    draw(f, { n }) {
      if (!f.k) return [...bar("x", 60, 8, [6, 2], () => "compare"), center("t1", 132, "6 · 2 = 12"), ...bar("y", 170, 8, [5, 3], () => "found"), center("t2", 242, "5 · 3 = 15"), label("n", W / 2, 290, "isti zbir, a jednakiji delovi", { anchor: "middle" })];
      const m = [label("n", W / 2, 40, parts(f.list.length), { anchor: "middle", size: 16 }), ...bar("b", 56, n, f.list, () => (f.done ? "found" : "active")), center("v", 134, `proizvod: ${f.v}`)];
      m.push(label("gl", 14, 178, "iznad polja je broj delova, u polju proizvod"), ...row("g", 210, 2, range(n - 1).map((i) => f.got[i] ?? ""), (i) => (i >= f.got.length ? "ghost" : f.got[i] === f.top ? "found" : !f.done && i === f.got.length - 1 ? "active" : "seen")));
      m.push(center("s", 298, f.done ? `odgovor: ${f.answer}` : `najbolje do sada: ${f.top}`, f.done ? 22 : 17));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Podela na zadat broj delova ima mnogo, ali samo jedna može da bude najbolja: ona u kojoj se delovi razlikuju najviše za 1. Zato se ne biraju podele, nego samo broj delova.</p>`],
      ["Zašto jednaki delovi", `
        <p>Neka su a i b dva dela, i a − b ≥ 2. Posle premeštanja jedinice proizvod je (a − 1)(b + 1) = ab + (a − b) − 1, što je bar za 1 više od ab. Takvo premeštanje se dakle uvek isplati, a pošto proizvod svaki put poraste, mora i da se završi. Na kraju nema više dva dela sa razlikom 2 ili većom.</p>
        <p>Takva podela je samo jedna. Ako je n = parts · small + extra, onda <code>extra</code> delova ima vrednost small + 1, a ostali small.</p>`],
      ["Oblik krive", `
        <p>Za n = 10 proizvodi su redom 25, 36, 36, 32, 16… Prvo rastu, pa padaju. Dva puta 36 nije slučajno: 4 + 3 + 3 i 3 + 3 + 2 + 2 se razlikuju samo po tome što je četvorka isečena na dve dvojke, a 2 · 2 = 4.</p>
        <p>Pošto kriva ima jedan vrh, moglo bi da se stane čim proizvod počne da pada. Time se dobija konstanta, ali ne i bolja složenost: vrh je kod približno n/3 delova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n):</b> n − 1 brojeva delova, a za svaki dva stepena, sa O(log n) množenja. Za n = 58 je to 57 pokušaja. <b>Memorija, O(1).</b></p>`],
      ["Prelivanje", `
        <p>Nijedan međurezultat ne može da izađe iz <code>i32</code>. Svaki od dva stepena je proizvod dela sabiraka jedne ispravne podele, pa nije veći od najboljeg proizvoda, a on za n ≤ 58 staje. Testovi u razvojnoj verziji, koja prelivanje prijavljuje, prolaze za sve dozvoljene n.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>product</code> je zatvorenje (closure): koristi <code>n</code> iz okoline, pa ne mora da ga dobija kao argument.</li>
        <li>Izložilac metode ${concept("pow", "pow")} je uvek <code>u32</code>, bez obzira na tip osnove, zato pretvaranja sa <code>as</code>.</li>
        <li><code>max()</code> vraća <code>Option</code>, jer opseg može da bude prazan. Za n ≥ 2 nikad nije, pa se <code>unwrap_or(0)</code> ne koristi.</li></ul>`],
    ],
  };

  // ---------- 3. trojke ----------
  const threes = {
    id: "trojke", tab: "3. Same trojke", name: "Same trojke", file: "threes", best: true, technique: ["Fast exponentiation", "Greedy"], title: "Trojke dok ne ostane 2, 3 ili 4", height: 330,
    time: "O(log n)", space: "O(1)",
    lead: "Svaki deo od 5 naviše vredi više kad se iseče. Ostaju samo dvojke i trojke, a tri dvojke su lošije od dve trojke. Zato je podela unapred poznata, i treba je samo izmnožiti.",
    pro: "Nema isprobavanja: jedno deljenje i jedan stepen", con: "Traži dokaz, i važi samo za običan proizvod sa celim delovima bilo koje veličine",
    why: [["Zašto je izabrano", "Najbolja složenost, bez memorije, i najbrže od rešenja sa stranice."], ["Kada ne", "Čim delovi imaju cene ili ograničenja, trojka više nije posebna, i ostaje tabela."]],
    frames({ n }) {
      const f = [], t = table(n), EARLY = "if n <= 3 {", T = "let threes = (n - 2) / 3;", L = "let last = n - 3 * threes;", R = "3_i32.pow(threes as u32) * last";
      f.push({ rule: 1, hl: ["pub fn integer_break(n: i32) -> i32 {"], say: "Za svaku veličinu dela uporedi: koliko vredi ceo, a koliko kad mu se odseče trojka. Od 5 naviše je sečenje uvek bolje, na primer 5 daje 3 · 2 = 6. Kod 4 trojka ostavlja jedinicu i kvari proizvod. Zato u najboljoj podeli nema dela većeg od 4." });
      f.push({ rule: 2, hl: ["pub fn integer_break(n: i32) -> i32 {"], say: "Četvorka je isto što i dve dvojke, pa se gleda kao dve dvojke. Jedinica nikad ne pomaže. Ostaju dvojke i trojke, a tri dvojke gube od dve trojke: 8 prema 9. Dvojki je zato najviše dve, a sve ostalo su trojke." });
      if (n <= 3) {
        f.push({ whole: true, hl: [EARLY], say: `Broj ${n} bi najviše vredeo ceo, ali rez je obavezan. To je jedini slučaj, uz ${5 - n}, u kom rez šteti.` });
        f.push({ list: threeParts(n), done: true, answer: n - 1, hl: ["return n - 1;"], say: `Jedina podela je ${n - 1} + 1, i odgovor je <b>${n - 1}</b>.` });
        return f;
      }
      const c = Math.floor((n - 2) / 3), last = n - 3 * c, over = (n - 2) % 3;
      f.push({ units: true, hl: [T], say: `Od ${n} se prvo odvoje dve jedinice dužine. One čuvaju da na kraju ne ostane premalo. Na trojke sme da se seče samo ostatak od ${n - 2}.` });
      f.push({ units: true, cut: c, hl: [T], say: c ? `U ${n - 2} ${plural(c, "staje", "staju", "staje")} ${c} ${plural(c, "trojka", "trojke", "trojki")}${over ? `, i ${plural(over, "preostane", "preostanu", "preostane")} ${over}` : ", bez ostatka"}.${n % 3 === 1 ? ` Da dve jedinice nisu odvojene, stala bi još jedna trojka, a na kraju bi ostala jedinica.` : ""}` : `U ${n - 2} ne staje nijedna trojka.` });
      f.push({ list: threeParts(n), hl: [L], say: `${over ? `Odvojeni i preostali deo se spoje: 2 + ${over} = ${last}.` : "Posle trojki nije preostalo ništa, pa je poslednji deo baš odvojeno 2."} Poslednji deo je uvek 2, 3 ili 4, nikad 1. ${last === 4 ? "Ovde je 4, a to je isto što i dve dvojke." : last === 3 ? "Ovde je i on trojka." : "Ovde je to jedna dvojka."}` });
      f.push({ list: threeParts(n), done: true, answer: t[n], hl: [R], say: `Proizvod je 3<sup>${c}</sup> · ${last} = <b>${t[n]}</b>. Program ne pravi podelu: dovoljni su mu broj trojki i poslednji deo.` });
      return f;
    },
    draw(f, { n }) {
      if (f.rule) {
        const xs = range(8).map((i) => 150 + i * 72), whole = range(8).map((i) => i + 1), split = whole.map((v) => (v > 3 ? 3 * (v - 3) : ""));
        const look = (i, cutRow) => (f.rule === 2 ? (i === 1 || i === 2 ? (cutRow ? "dim" : "found") : "dim") : i < 3 ? (cutRow ? "ghost" : "seen") : cutRow === (i >= 4) ? "found" : "compare");
        const m = [label("w", 20, 65, "deo ceo"), label("s", 20, 125, "3 · (deo − 3)"), ...xs.flatMap((x, i) => [mark.cell("w" + i, x, 40, 60, 40, whole[i], { state: look(i, false) }), mark.cell("s" + i, x, 100, 60, 40, split[i], { state: look(i, true) })])];
        if (f.rule === 1) m.push(center("r", 210, "od 5 naviše je sečenje bolje"));
        else m.push(center("r", 200, "4 = 2 · 2"), center("r2", 240, "2 · 2 · 2 = 8 < 9 = 3 · 3"), center("r3", 280, "ostaju trojke i najviše dve dvojke"));
        return m;
      }
      const u = UNIT(n), x0 = (W - n * u) / 2;
      if (f.whole) return [label("n", W / 2, 60, `n = ${n}`, { anchor: "middle" }), ...bar("b", 90, n, [n], () => "compare"), center("t", 190, "ceo nije dozvoljen")];
      if (f.units) {
        const c = f.cut ?? 0;
        return [label("n", W / 2, 60, `n = ${n}`, { anchor: "middle" }), ...range(c).map((i) => mark.cell("b" + i, x0 + i * 3 * u, 90, 3 * u - 3, 42, 3, { size: 18, state: "active" })), ...range(n - 3 * c).map((j) => { const i = j + 3 * c; return mark.cell("u" + i, x0 + i * u, 90, u - 3, 42, 1, { size: 14, state: i >= n - 2 ? "compare" : "seen" }); }), label("k", x0 + (n - 1) * u, 154, "odvojeno", { anchor: "middle" }), center("t", 210, f.cut == null ? `za trojke ostaje ${n} − 2 = ${n - 2}` : `threes = ${n - 2} / 3 = ${c}`)];
      }
      const m = [label("n", W / 2, 60, `zbir svih delova je ${n}`, { anchor: "middle" }), ...bar("b", 90, n, f.list, (_, i) => (f.done ? "found" : i === f.list.length - 1 ? "active" : "seen"))];
      m.push(center("t", 190, f.done ? show(f.list) : `last = ${n} − 3 · ${f.list.length - 1} = ${f.list.at(-1)}`, f.done && show(f.list).length > 50 ? 15 : 20));
      if (f.done) m.push(center("d", 250, `odgovor: ${f.answer}`, 22));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto traženja najbolje podele, pokaže se šta u njoj <b>ne može</b> da postoji. Kad se izbaci sve nemoguće, ostane samo jedna podela. To je ${concept("pohlepni-izbor", "pohlepni izbor")} za koji postoji dokaz: seci trojke, i pazi na kraj.</p>`],
      ["Dokaz u četiri koraka", `
        <p>Uzmi najbolju podelu broja n ≥ 4, i pretpostavi da u njoj postoji:</p>
        <ul><li><b>deo d ≥ 5.</b> Zameni ga delovima 3 i d − 3. Proizvod 3(d − 3) = 3d − 9 je veći od d čim je 2d &gt; 9, dakle od 5 naviše. Podela nije bila najbolja.</li>
        <li><b>deo 1.</b> Dodaj ga nekom drugom delu a. Umesto a · 1 dobija se a + 1, što je više. (Ako su bila samo dva dela, a i 1, onda je a ≥ 3, i 2 · (a − 1) je veće od a.)</li>
        <li><b>deo 4.</b> Zameni ga sa 2 + 2. Proizvod je isti, pa sme da se kaže da četvorki nema.</li>
        <li><b>tri dvojke.</b> Zameni ih sa dve trojke. Zbir je 6 u oba slučaja, a 9 je više od 8.</li></ul>
        <p>Ostaju trojke i nula, jedna ili dve dvojke. Koliko dvojki, određuje ostatak pri deljenju sa 3, pa je podela samo jedna.</p>`],
      ["Zašto ne ostaje jedinica", `
        <p>Običan postupak „seci trojke dok može“ za 4, 7, 10, 13… na kraju ima jedinicu. Tada se poslednja trojka i jedinica spoje u 4, jer je 4 više od 3 · 1. Kod to ne radi naknadno. Unapred ostavi po strani 2, pa na trojke seče samo n − 2. Ostatak od 0, 1 ili 2 se vrati na te dve, i poslednji deo je 2, 3 ili 4.</p>
        <table><thead><tr><th>n</th><th>trojki</th><th>poslednji deo</th><th>proizvod</th></tr></thead><tbody>
        <tr><td>8</td><td>2</td><td>2</td><td>18</td></tr>
        <tr><td>9</td><td>2</td><td>3</td><td>27</td></tr>
        <tr><td>10</td><td>2</td><td>4</td><td>36</td></tr>
        <tr><td>11</td><td>3</td><td>2</td><td>54</td></tr></tbody></table>`],
      ["Zašto baš trojka, a ne neki drugi broj", `
        <p>Kad delovi ne bi morali da budu celi, n bi se delilo na n/x delova veličine x, i vredelo x<sup>n/x</sup>. To je najveće za x = e ≈ 2,718. Najbliži celi brojevi su 2 i 3, a poređenje 2<sup>1/2</sup> ≈ 1,414 i 3<sup>1/3</sup> ≈ 1,442 kaže da trojka po jedinici dužine donosi više. Dokaz iznad ne koristi ništa od toga, ali ovo objašnjava odakle trojka.</p>`],
      ["Zašto su 2 i 3 izuzetak", `
        <p>Za 2 i 3 je najbolje ne seći, a zadatak to ne dozvoljava. Odgovori su zato 1 i 2, dakle n − 1. Formula bi bez tog uslova za n = 2 vratila 2, a za n = 3 vratila 3. Od 4 naviše rez ne šteti: 2 · 2 je baš 4.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n):</b> metoda ${concept("pow", "pow")} koristi ${concept("brzo-stepenovanje", "brzo stepenovanje")}. Za n = 58 je izložilac 18, a krugova pet. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>3_i32</code> mora da ima napisan tip. Bez njega prevodilac ne zna čiju metodu <code>pow</code> da pozove, i javlja grešku.</li>
        <li>Najveći proizvod, 3<sup>18</sup> · 4 = 1.549.681.956, staje u <code>i32</code>. Za n = 59 bi već trebao <code>i64</code>.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 343, title: "Integer Break", difficulty: "Srednje", url: "https://leetcode.com/problems/integer-break/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: najveći proizvod delova broja se u programima ne traži; srodan stvaran problem je sečenje materijala na komade sa zadatim cenama, a za njega trojke ne važe, nego samo tabela",
      summary: "Podeli broj na bar dva sabirka tako da njihov proizvod bude što veći.",
      topics: ["Dynamic programming", "Math"],
      techniques: ["Dynamic programming", "Fast exponentiation", "Greedy"],
      structures: ["Vec"],
      rust: ["pow"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "LeetCode 2, i zamka: ostaje jedinica", values: { n: "10" } },
        { label: "LeetCode 1: najmanje n", values: { n: "2" } },
        { label: "Obavezan rez šteti", values: { n: "3" } },
        { label: "Rez ne menja ništa", values: { n: "4" } },
        { label: "Jedna dvojka", values: { n: "8" } },
        { label: "Same trojke", values: { n: "12" } },
        { label: "Najveće za prikaz", values: { n: "24" } },
      ],
      parse(q) {
        const s = q.n.trim();
        if (!/^\d+$/.test(s) || +s < 2 || +s > MAX_N) throw new Error(`n: za prikaz treba ceo broj od 2 do ${MAX_N}. Zadatak dozvoljava do 58.`);
        return { n: Number(s) };
      },
      random: (rnd) => ({ n: 2 + Math.floor(rnd() * (MAX_N - 1)) }),
      /** Nezavisno od scena: prođe kroz sve podele, sa delovima od većih ka manjim. */
      valid({ n }, ans) {
        const go = (left, largest, product) => (left === 0 ? product : Math.max(...range(Math.min(left, largest)).map((i) => go(left - i - 1, i + 1, product * (i + 1)))));
        return go(n, n - 1, 1) === ans;
      },
    },
    scenes: [task, inTable, equalParts, threes],
    compare: {
      nLabel: "n",
      race: [4, 10, 30, 58],
      layouts: [["near", "brojevi od n − 5 do n"], ["mixed", "brojevi od 2 do n"]],
      benchNote: "Vreme je za jedan broj. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi slučajan broj iz navedenog opsega, čeka odgovor prethodnog i ide preko pokazivača na funkciju, pa je u vremenu i cena samog poziva. Zadatak dozvoljava n do 58.",
      verdictTitle: "Izabrano: same trojke",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => (v < 1000 ? `${r1(v)} ns` : `${num(Math.round(v / 100) / 10)} µs`), x = (a, b) => `${r1(a / b)} puta`;
        const a = at("near", 58), s = at("near", 4), names = { table: "tabela", equal_parts: "jednaki delovi" }, kinds = { near: "od n − 5 do n", mixed: "od 2 do n" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.threes * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${r.n}: ${ns(r[k])} prema ${ns(r.threes)}`)));
        return `<p>Jedno deljenje i jedan stepen, bez memorije. Za brojeve do 58 mu treba ${ns(a.threes)}, zajedno sa cenom poziva.</p>
        <ul><li><b>Zašto ne tabela:</b> za iste brojeve traje ${ns(a.table)}, ${x(a.table, a.threes)} duže. I za brojeve do 4 je sporija, ${ns(s.table)} prema ${ns(s.threes)}, jer mora da zauzme memoriju.</li>
        <li><b>Zašto ne jednaki delovi:</b> ${ns(a.equal_parts)}, ${x(a.equal_parts, a.threes)} duže, jer isprobaju svaki broj delova.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."} Gubi od unapred izračunatih odgovora: niz od 59 brojeva, upisan u program, odgovori za ${ns(a.ready)}, bez obzira na n. To je moguće samo zato što je n najviše 58, a odgovore opet neko mora da izračuna.</li>
        <li><b>Trojka po trojka:</b> petlja umesto stepena traje ${ns(a.one_by_one)} za brojeve do 58, a ${ns(s.one_by_one)} prema ${ns(s.threes)} za brojeve do 4. Za ovako malo n stepen dakle ne donosi mnogo; prednost bi rasla tek sa većim izložiocem.</li></ul>`;
      },
      article: [
        ["Koliko svako rešenje zna", `
          <table><thead><tr><th>rešenje</th><th>zapažanje</th><th>šta isprobava</th><th>pokušaja za n = 58</th></tr></thead><tbody>
          <tr><td>tabela</td><td>ostatak je isti zadatak</td><td>svaki prvi deo, za svaki manji broj</td><td>1.653</td></tr>
          <tr><td>jednaki delovi</td><td>delovi se razlikuju najviše za 1</td><td>svaki broj delova</td><td>57</td></tr>
          <tr><td>same trojke</td><td>i veličina dela je unapred poznata</td><td>ništa</td><td>1</td></tr></tbody></table>
          <p>Svako sledeće zapažanje izbacuje jednu vrstu isprobavanja.</p>`],
        ["Kad trojke ne važe", `
          <p>Dokaz se oslanja na to da deo vredi baš koliko je dug, i da su sve dužine dozvoljene. Dovoljna je mala promena da padne:</p>
          <ul><li><b>Zadate cene komada.</b> Štap se seče, a komad od 5 vredi, na primer, 13. Tada se cene sabiraju, i radi samo tabela.</li>
          <li><b>Zadat broj delova.</b> Tada odmah važe jednaki delovi, bez petlje.</li>
          <li><b>Najveća ili najmanja dužina dela.</b> Ako trojka nije dozvoljena, četvorke i dvojke postaju važne, a dokaz mora ispočetka.</li></ul>
          <p>Slična razlika je kod zadatka <a href="../leetcode_0279_perfect_squares/index.html">279</a>: teorema radi samo za kvadrate, a tabela za bilo koje sabirke. A kod <a href="../leetcode_0322_coin_change/index.html">kovanica</a> pohlepni izbor uopšte nije tačan.</p>`],
        ["Kako doći do trojki bez dokaza", `
          <p>Ispiši odgovore tabele za prvih petnaestak brojeva: 1, 2, 4, 6, 9, 12, 18, 27, 36, 54, 81, 108… Od 7 naviše je svaki tri puta veći od onog tri mesta ranije. Iz toga se nasluti pravilo, a onda ostaje da se dokaže da mora da važi.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Trojka po trojka.</b> <code>while rest &gt; 4</code> pomnoži sa 3 i oduzmi 3. Ista ideja kao izabrano, u O(n). Izmereno je, i nalazi se u zaključku.</li>
          <li><b>Kraća tabela.</b> Kad se zna da su dovoljni delovi 2 i 3, tabela za svaki broj proba samo njih: O(n) umesto O(n²). Ko zna toliko, zna i treće rešenje.</li>
          <li><b>Rekurzija.</b> Isto pravilo kao tabela. Bez pamćenja se isti ostatak rešava eksponencijalno mnogo puta, a sa pamćenjem je to tabela popunjena drugim redom.</li>
          <li><b>Upisani odgovori.</b> Niz od 59 gotovih brojeva je najbrži, ali ne pokazuje kako se do njih dolazi, i ne radi za veće n.</li></ul>`],
      ],
    },
  });
})();
