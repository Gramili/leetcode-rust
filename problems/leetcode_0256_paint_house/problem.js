// Paint House: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const houses = (n) => `${n} ${plural(n, "kuća", "kuće", "kuća")}`;
  const MAX_N = 7, C = [0, 1, 2];
  const NAME = ["crvena", "plava", "zelena"], OBJ = ["crvenu", "plavu", "zelenu"], AFTER = ["crvene", "plave", "zelene"];
  const others = (c) => C.filter((x) => x !== c);

  // ---------- račun ----------
  const price = (costs, plan) => plan.reduce((s, c, i) => s + costs[i][c], 0);
  const parts = (costs, plan) => plan.map((c, i) => costs[i][c]).join(" + ");
  /** sums[i][c]: najmanje za kuće do i, kad je kuća i boje c. */
  const table = (costs) => {
    const t = [];
    costs.forEach((h, i) => t.push(C.map((c) => h[c] + (i ? Math.min(...others(c).map((o) => t[i - 1][o])) : 0))));
    return t;
  };
  /** Jedan najjeftiniji raspored, pročitan iz tabele unazad. */
  const bestPlan = (costs) => {
    const t = table(costs), plan = [];
    for (let i = costs.length - 1; i >= 0; i--) {
      const may = C.filter((c) => c !== plan[0]);
      plan.unshift(may.reduce((a, b) => (t[i][b] < t[i][a] ? b : a)));
    }
    return plan;
  };
  /** U svakoj kući najjeftinija boja koju prethodna nema. */
  const greedy = (costs) => costs.reduce((plan, h) => [...plan, C.filter((c) => c !== plan.at(-1)).reduce((a, b) => (h[b] < h[a] ? b : a))], []);
  const best = (costs) => price(costs, bestPlan(costs));
  const allPlans = (n) => (n ? allPlans(n - 1).flatMap((p) => C.filter((c) => c !== p.at(-1)).map((c) => [...p, c])) : [[]]);

  // ---------- crtanje ----------
  const CW = 76, LX = 100, X = (i) => LX + i * CW;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Kuće su kolone, boje redovi. `value` i `look` dobijaju (kuća, boja). */
  const grid = (key, y, n, value, look, o = {}) => [
    ...(o.heads === false ? [] : Array.from({ length: n }, (_, i) => label(key + "h" + i, X(i) + 34, y - 8, `kuća ${i}`, { anchor: "middle", size: 13 }))),
    ...C.flatMap((c) => [label(key + "n" + c, LX - 12, y + c * 42 + 23, NAME[c], { anchor: "end" }),
      ...Array.from({ length: n }, (_, i) => mark.cell(`${key}${i}_${c}`, X(i), y + c * 42, 68, 36, value(i, c), { size: 17, state: look(i, c) }))])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najjeftinija boja sada nije uvek dobra", height: 290,
    lead: "Svaka kuća u redu se boji u jednu od tri boje, a svaka boja ima svoju cenu za svaku kuću. Susedne kuće ne smeju da budu iste. Koliko najmanje košta cela ulica?",
    frames({ costs }) {
      const n = costs.length, f = [], cheap = costs.map((h) => C.reduce((a, b) => (h[b] < h[a] ? b : a)));
      const clash = cheap.map((c, i) => (i && c === cheap[i - 1]) || (i < n - 1 && c === cheap[i + 1])), g = greedy(costs), b = bestPlan(costs), gp = price(costs, g), bp = price(costs, b);
      const bad = clash.some(Boolean), diff = g.findIndex((c, i) => c !== b[i]);
      f.push({ say: `${n === 1 ? "Ulica ima 1 kuću" : `Ulica ima ${houses(n)}`}. U koloni su cene te kuće, po jedna za svaku boju. Iz svake kolone se bira tačno jedno polje.` });
      f.push({ plan: cheap, clash, say: `Bez ikakvog uslova bi se iz svake kolone uzela najmanja cena, ukupno ${price(costs, cheap)}. ${bad ? `Istaknuti susedi bi tada bili iste boje, a to nije dozvoljeno.` : n === 1 ? "Suseda nema, pa je to i odgovor." : "Ovde to slučajno i jeste dozvoljeno, jer se susedi razlikuju."}` });
      if (bad) f.push({ plan: g, sum: gp, name: "pohlepno", say: `Prva pomisao: ići redom i svuda uzeti najjeftiniju boju koju prethodna kuća nema. To je ${parts(costs, g)} = <b>${gp}</b>.${gp === bp ? " Ovde je to i najmanje moguće, ali to nije pravilo: probaj početni primer." : ""}` });
      if (bad && gp > bp) f.push({ plan: b, sum: bp, name: "najbolje", vs: gp, say: `A može i za <b>${bp}</b>: ${parts(costs, b)}. ${costs[diff][b[diff]] > costs[diff][g[diff]] ? `Kod kuće ${diff} je uzeta skuplja boja, ${costs[diff][b[diff]]} umesto ${costs[diff][g[diff]]}, da bi ${NAME[g[diff]]} ostala slobodna za sledeću kuću.` : `Rasporedi se prvi put razilaze kod kuće ${diff}, gde dve boje koštaju isto, a važno je koja ostaje za kasnije.`} Pohlepni izbor to ne može da vidi.` });
      if (n > 1) f.push({ plan: b, sum: bp, name: "najbolje", focus: true, say: `Šta sledeća kuća mora da zna o svim prethodnim? Samo <b>boju poslednje</b> i koliko je do tada plaćeno. Raspored pre toga joj ništa ne menja. Zato su dovoljna tri broja: najmanja cena kad je poslednja ${NAME[0]}, ${NAME[1]} ili ${NAME[2]}.` });
      f.push({ plan: b, sum: bp, done: true, name: "odgovor", answer: bp, say: `Najmanja cena je <b>${bp}</b>. ${bad ? "" : "U svakoj kući je uzeta najjeftinija boja. "}Zadatak traži samo cenu, a ne i raspored.` });
      return f;
    },
    draw(f, { costs }) {
      const n = costs.length;
      const m = grid("c", 44, n, (i, c) => costs[i][c], (i, c) => {
        if (!f.plan) return "idle";
        if (f.focus && i < n - 1) return "dim";
        if (f.plan[i] !== c) return "idle";
        return f.clash ? (f.clash[i] ? "compare" : "active") : f.name === "pohlepno" ? "compare" : "found";
      });
      if (f.clash) m.push(center("t", 210, `najmanje iz svake kolone: ${price(costs, f.plan)}`, 17));
      if (f.sum != null) m.push(center("t", 210, f.focus ? `do poslednje kuće: ${f.sum - costs[n - 1][f.plan[n - 1]]}, a sa njom ${f.sum}` : `${f.name}: ${parts(costs, f.plan)} = ${f.sum}`, 17));
      if (f.vs) m.push(label("v", W / 2, 244, `pohlepno je bilo ${f.vs}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ulaz je tabela: za svaku kuću tri cene, redom crvena, plava i zelena. Za ${code("[[17,2,17], [16,16,5], [14,3,19]]")} je odgovor 10: plava za 2, zelena za 5, plava za 3. Prva i treća kuća smeju da budu iste, jer nisu susedi.</p>`],
      ["Zašto pohlepni izbor greši", `
        <p>Uzeti najjeftinije što je trenutno dozvoljeno izgleda razumno, ali jeftina boja zauzima mesto. Ako je sledećoj kući baš ona jedina jeftina, ušteda se vrati sa kamatom. Na slučajnim cenama od 1 do 20 pohlepni izbor je pogrešan u oko 39 % ulica od pet kuća i u oko 65 % ulica od deset. Od sto hiljada ulica od sto kuća nije pogodio skoro nijednu. Tada je u proseku oko 10 % skuplji.</p>`],
      ["Ključno zapažanje", `
        <p>Uslov povezuje samo susede. Kad se zna boja kuće i, ono što je pre nje i ono što je posle nje su dva nezavisna posla. Od svih rasporeda prvih kuća koji se završavaju istom bojom vredi zadržati samo <b>najjeftiniji</b>: svaki nastavak koji može posle skupljeg, može i posle njega.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Kuća ima od 1 do 100, a boja je uvek tačno tri.</li>
        <li>Cene su od 1 do 20, pa je najveći mogući odgovor 2.000 i nema opasnosti od prekoračenja.</li></ul>`],
      ["Šta bi bilo sa dve boje", `
        <p>Sa dve boje izbora skoro da nema: čim se odluči prva kuća, ostale se samo smenjuju. Postoje dva rasporeda, i uzme se jeftiniji. Treća boja je prva koja u svakom koraku ostavlja odluku.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force", "Recursion"], title: "Sva dozvoljena bojenja", height: 300,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Prva kuća ima tri mogućnosti, a svaka sledeća dve. Rekurzija prođe kroz sve i vrati najmanji zbir.",
    pro: "Pravilo zadatka prepisano u kod, bez ijednog zapažanja", con: "Svaka kuća udvostruči posao; za sto kuća ne bi završila nikad",
    why: [["Prednost", "Pouzdan uzor za proveru ostalih rešenja na malim ulicama."], ["Mana", "Isti nastavak ulice računa se iznova za svaki raspored ispred njega."]],
    frames({ costs }) {
      const n = costs.length, plans = allPlans(n), f = [], all = plans.length;
      let min = Infinity, skipped = 0;
      f.push({ k: 0, hl: ["paint(&costs, 3)"], say: `Pre prve kuće nema suseda, pa se kao prethodna boja šalje 3, koja ne postoji. ${n === 1 ? "Mogućnosti su tri." : `Mogućnosti je 3${" · 2".repeat(n - 1)} = ${all}.`}` });
      plans.forEach((p, k) => {
        const sum = price(costs, p), better = sum < min, was = min;
        min = Math.min(min, sum);
        if (k > 1 && !better && k < all - 1) { skipped++; return; }
        const same = k ? p.findIndex((c, i) => c !== plans[k - 1][i]) : 0;
        f.push({ k: k + 1, plan: p, sum, min, better, hl: [k === 0 ? "return 0;" : better ? "totals.min().unwrap_or(0)" : "house[color] + paint(rest, color)"], say: `${skipped ? `${skipped === 1 ? "Preskočen je 1 raspored koji nije bio jeftiniji" : `${plural(skipped, "Preskočen je", "Preskočena su", "Preskočeno je")} ${skipped} ${plural(skipped, "raspored koji nije bio jeftiniji", "rasporeda koja nisu bila jeftinija", "rasporeda koji nisu bili jeftiniji")}`}. ` : ""}${k === 0 ? `Rekurzija prvo ide do kraja ulice: ${p.map((c) => NAME[c]).join(", ")}. Iza poslednje kuće nema šta da se plati, pa je nastavak 0, a zbir ${sum}.` : `${k === 1 && same > 0 ? `Kuće pre kuće ${same} su iste, a ona sada proba ${OBJ[p[same]]}. ` : ""}Raspored ${k + 1}: ${n > 1 ? `${parts(costs, p)} = ` : "cena je "}${sum}${better ? `, manje od ${was}.` : k === all - 1 ? ", i to je poslednji." : `, nije manje od ${min}.`}`}` });
        skipped = 0;
      });
      f.push({ k: all, plan: bestPlan(costs), sum: min, min, done: true, answer: min, hl: ["pub fn min_cost"], say: `Najmanji zbir je <b>${min}</b>. Isprobani su svi dozvoljeni rasporedi, ukupno ${all}.${n > 2 ? ` Cena poslednje dve kuće je za isti par boja sabirana ${all / 6} ${plural(all / 6, "put", "puta", "puta")}.` : ""}` });
      return f;
    },
    draw(f, { costs }) {
      const n = costs.length;
      const m = grid("c", 44, n, (i, c) => costs[i][c], (i, c) => (f.plan?.[i] === c ? (f.done || f.better ? "found" : "compare") : "idle"));
      m.push(center("t", 214, f.plan ? `${parts(costs, f.plan)} = ${f.sum}` : "još nijedan raspored", 17));
      m.push(label("k", 100, 260, f.done ? `gotovo, svih rasporeda: ${f.k}` : `rasporeda do sada: ${f.k}`, { size: 15 }), label("m", 660, 260, f.min == null ? "najmanje: ?" : `najmanje: ${f.min}`, { size: 15, anchor: "end" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Funkcija dobije ostatak ulice i boju kuće pre njega. Za prvu kuću iz ostatka isproba dozvoljene boje, svakoj doda najmanju cenu nastavka, i vrati najmanji zbir. Vidi ${concept("rekurzija", "Rekurzija")}.</p>`],
      ["Zašto je tačno", `
        <p>Svako dozvoljeno bojenje odgovara jednom putu kroz pozive, i svaki put jednom bojenju. Uslov o susedima se proverava kod izbora boje, pa nedozvoljena bojenja ni ne nastaju. Za prazan ostatak cena je nula.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ):</b> rasporeda ima 3 · 2<sup>n − 1</sup>. Za 10 kuća je to 1.536, za 20 oko milion i po, a za 100 broj od trideset jedne cifre. <b>Memorija, O(n)</b> za dubinu rekurzije.</p>`],
      ["Šta se radi uzalud", `
        <p>Poziv ima dva podatka: gde ostatak počinje i koja je boja pre njega. Različitih poziva je zato najviše 3n i još početni, a izvrši ih se eksponencijalno mnogo. Kad bi se rezultat svakog zapamtio (${concept("memoizacija", "memoizacija")}), posao bi pao na O(n). Sledeće rešenje iste brojeve izračuna redom, bez rekurzije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-first", "split_first")} daje prvu kuću i ostatak, a na praznom isečku <code>None</code>, pa <code>let else</code> odmah pokriva kraj ulice.</li>
        <li><code>min()</code> nad iteratorom vraća <code>Option</code>, jer iterator može da bude prazan. Ovde nikad nije: uvek ostaju bar dve boje.</li>
        <li>Boja 3 kao „nema prethodne“ štedi poseban slučaj za prvu kuću. Pošto se koristi samo za poređenje, a ne kao indeks, ne može da izađe iz niza.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const inTable = {
    id: "tabela", tab: "2. Tabela u ulazu", name: "Tabela u ulazu", file: "table", technique: ["In-place modification", "State machine DP"], title: "Cena boje postaje cena cele ulice do tu", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Svakom polju se doda manji od dva zbira iz prethodne kuće, onih druge boje. Polje tada više nije cena jedne kuće, nego najmanja cena svih kuća do nje.",
    pro: "Iz popunjene tabele se vidi i sam raspored, a ne samo cena", con: "Menja ulaz, i piše po memoriji koju tri zbira samo čitaju",
    why: [["Prednost", "Jedino od dva brza rešenja iz kog se raspored može pročitati unazad."], ["Mana", "Kad treba samo cena, stari redovi su višak."]],
    frames({ costs }) {
      const n = costs.length, t = table(costs), f = [], b = bestPlan(costs), last = t[n - 1], min = Math.min(...last), end = b[n - 1];
      f.push({ done: 1, col: 0, upto: 3, hl: ["for i in 1..costs.len() {"], say: `Prva kuća nema prethodnu, pa su njene cene već tačni zbirovi. ${n === 1 ? "Drugih kuća nema, i petlja se ne izvršava." : "Računanje kreće od kuće 1."}` });
      for (let i = 1; i < n; i++) for (const c of C) {
        const [a, d] = others(c), va = t[i - 1][a], vd = t[i - 1][d], from = vd < va ? d : a;
        f.push({ col: i, upto: c + 1, at: c, from, hl: ["*total += before[a].min(before[b]);"], say: i === 1 && c === 0 ? `Kuća 1, ${NAME[0]}: prethodna je mogla da bude ${NAME[a]} (${va}) ili ${NAME[d]} (${vd}). Manje je ${Math.min(va, vd)}, pa je zbir ${costs[i][c]} + ${Math.min(va, vd)} = ${t[i][c]}. Polje „${NAME[0]}“ iz kuće 0 se ne gleda, jer bi susedi bili isti.` : `${c === 0 ? `Kuća ${i}, ${NAME[c]}` : NAME[c][0].toUpperCase() + NAME[c].slice(1)}: ${costs[i][c]} + min(${va}, ${vd}) = ${t[i][c]}.` });
      }
      f.push({ col: n, upto: 0, end, hl: ["row.iter().min()"], say: `Poslednja kolona sadrži najbolje cene cele ulice, po boji poslednje kuće. Najmanja je ${min}${last.filter((v) => v === min).length > 1 ? ", i to na više mesta" : ""}.` });
      f.push({ col: n, upto: 0, plan: b, done: true, answer: min, hl: ["pub fn min_cost"], say: `Odgovor je <b>${min}</b>. ${n > 1 ? `Raspored se čita unazad: od poslednjeg polja uvek na manji od dva zbira druge boje. Ovde je to ${b.map((c) => NAME[c]).join(", ")}. Zadatak ga ne traži, pa ga kod ne ispisuje.` : ""}` });
      return f;
    },
    draw(f, { costs }) {
      const n = costs.length, t = table(costs), ready = (i, c) => i === 0 || i < f.col || (i === f.col && c < f.upto);
      const m = grid("c", 44, n, (i, c) => (ready(i, c) ? t[i][c] : costs[i][c]), (i, c) => {
        if (f.plan) return f.plan[i] === c ? "found" : "seen";
        if (f.end != null) return i === n - 1 ? (c === f.end ? "found" : "compare") : "seen";
        if (f.at != null && i === f.col && c === f.at) return "active";
        if (f.at != null && i === f.col - 1 && c !== f.at) return c === f.from ? "found" : "compare";
        return ready(i, c) ? "seen" : "idle";
      });
      const c = f.at;
      m.push(center("t", 214, f.plan ? parts(costs, f.plan) + ` = ${price(costs, f.plan)}` : f.end != null ? `najmanje u poslednjoj koloni: ${t[n - 1][f.end]}` : c == null ? "prva kolona je gotova" : `${costs[f.col][c]} + ${t[f.col - 1][f.from]} = ${t[f.col][c]}`, 17));
      m.push(label("k", W / 2, 258, f.plan ? "istaknut je jedan najjeftiniji raspored" : "pređena polja su zbirovi do te kuće, ostala su još cene jedne kuće", { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}: polje (kuća, boja) kaže koliko najmanje košta sve do te kuće, ako je ona te boje. Zavisi samo od dva polja iz prethodne kuće. Pošto se originalne cene posle toga više ne čitaju, zbir se upisuje preko njih.</p>`],
      ["Zašto je tačno", `
        <p>Za prvu kuću je zbir njena cena. Ako su zbirovi za prethodnu kuću tačni, najbolji raspored koji se završava bojom c ima ispred sebe najbolji raspored koji se završava nekom drugom bojom. Mogućnosti su dve, i uzme se manja.</p>`],
      ["Kako se čita raspored", `
        <p>Kreni od najmanjeg polja poslednje kuće i idi unazad. U svakoj ranijoj uzmi manji od dva zbira druge boje. Baš taj je iskorišćen kad je polje popunjavano, pa se ništa ne mora posebno pamtiti. Isto je u zadatku <a href="../leetcode_0064_minimum_path_sum/index.html#u_mestu">Minimum Path Sum</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> tri polja po kući, svako jedno poređenje i jedno sabiranje. <b>Memorija, O(1)</b> dodatne, jer je tabela sam ulaz. Kad ulaz ne sme da se menja, potrebna je kopija, dakle O(n).</p>`],
      ["Detalji u Rustu", `
        <ul><li>Čita se jedan red, a menja drugi, u istom <code>Vec</code>. ${concept("split-at-mut", "split_at_mut")} deli tabelu na gotov i preostali deo, i prevodilac tada vidi da se ne preklapaju.</li>
        <li><code>(color + 1) % 3</code> i <code>(color + 2) % 3</code> su druge dve boje. Tako ne treba nijedan <code>if</code>.</li>
        <li><code>costs.last()</code> je <code>Option</code>, pa bi i prazna ulica dala 0, iako je zadatak ne dozvoljava.</li></ul>`],
    ],
  };

  // ---------- 3. tri zbira ----------
  const OX = 200, NX = 400, BW = 92, BH = 44, BY = (c) => 226 + c * 56;
  const three = {
    id: "tri_zbira", tab: "3. Tri zbira", name: "Tri zbira", file: "three_sums", best: true, technique: ["Rolling array", "State machine DP"], title: "Od cele prošlosti ostaju tri broja", height: 410,
    time: "O(n)", space: "O(1)",
    lead: "Pamti se samo koliko najmanje košta ulica do sada, ako je poslednja kuća crvena, plava ili zelena. Svaka nova kuća ta tri broja zameni novima.",
    pro: "Jedan prolaz, tri broja, ulaz ostaje ceo; najbrže na svakoj merenoj dužini", con: "Zna se cena, a raspored više ne može da se pročita",
    why: [["Zašto je izabrano", "Najbolja složenost po vremenu i memoriji, i najmanje vreme u merenju."], ["Kada ne", "Kad treba i raspored: tada tabela, ili uz tri broja i zapis odakle se došlo."]],
    frames({ costs }) {
      const n = costs.length, t = table(costs), f = [], hl = ["(red, blue, green) = ("];
      f.push({ i: -1, shown: 0, hl: ["let (mut red, mut blue, mut green) = (0, 0, 0);"], say: "Pre prve kuće nije plaćeno ništa, i nijedna boja nije zabranjena. Zato su sva tri zbira nula." });
      costs.forEach((h, i) => {
        const old = i ? t[i - 1] : [0, 0, 0];
        if (i === 1) C.forEach((c) => {
          const [a, b] = others(c), from = old[b] < old[a] ? b : a;
          f.push({ i, shown: c + 1, at: c, from, hl: [["r + blue.min(green),", "b + red.min(green),", "g + red.min(blue),"][c]], say: c === 0 ? `Kuća 1 kao ${NAME[0]}: pre nje sme ${NAME[a]} (${old[a]}) ili ${NAME[b]} (${old[b]}). Uzima se manji zbir: ${h[c]} + ${old[from]} = ${t[i][c]}.` : c === 1 ? `Kao ${NAME[c]}: ${h[c]} + min(${old[a]}, ${old[b]}) = ${t[i][c]}. Za ${OBJ[0]} se i dalje čita <b>stari</b> zbir ${old[0]}, a ne upravo izračunati ${t[i][0]}. Zato sve tri vrednosti nastaju u istoj naredbi.` : `Kao ${NAME[c]}: ${h[c]} + min(${old[a]}, ${old[b]}) = ${t[i][c]}. Tek sada novi zbirovi zamenjuju stare.` });
        });
        else f.push({ i, shown: 3, hl, say: i === 0 ? `Kuća 0: stari zbirovi su nule, pa su novi baš njene cene, ${h.join(", ")}.` : `Kuća ${i}: ${C.map((c) => `${h[c]} + ${Math.min(...others(c).map((o) => old[o]))} = ${t[i][c]}`).join(", ")}.` });
      });
      const min = Math.min(...t[n - 1]);
      f.push({ i: n, shown: 3, done: true, answer: min, hl: ["red.min(blue).min(green)"], say: `Poslednja kuća sme da bude bilo koje boje, pa je odgovor najmanji od tri zbira: <b>${min}</b>.` });
      return f;
    },
    draw(f, { costs }) {
      const n = costs.length, t = table(costs), start = f.i < 0;
      const m = grid("c", 40, n, (i, c) => costs[i][c], (i, c) => (i === f.i ? (f.at == null || f.at === c ? "active" : "idle") : i < f.i ? "dim" : "idle"));
      if (f.done) {
        const min = Math.min(...t[n - 1]), win = t[n - 1].indexOf(min);
        m.push(label("nl", NX + BW / 2, 208, "konačni zbirovi", { anchor: "middle" }));
        C.forEach((c) => m.push(label("nn" + c, NX - 14, BY(c) + 27, NAME[c], { anchor: "end" }), mark.cell("new" + c, NX, BY(c), BW, BH, t[n - 1][c], { size: 20, state: c === win ? "found" : "seen" })));
        return m;
      }
      const old = f.i > 0 ? t[f.i - 1] : [0, 0, 0];
      m.push(label("ol", OX + BW / 2, 208, start ? "pre prve kuće" : f.i ? `do kuće ${f.i - 1}` : "pre prve kuće", { anchor: "middle" }));
      C.forEach((c) => m.push(label("on" + c, OX - 14, BY(c) + 27, NAME[c], { anchor: "end" }), mark.cell("old" + c, OX, BY(c), BW, BH, old[c], { size: 20, state: f.at == null ? "seen" : c === f.at ? "ghost" : c === f.from ? "found" : "compare" })));
      if (start) return m;
      m.push(label("nl", NX + BW / 2, 208, `do kuće ${f.i}`, { anchor: "middle" }));
      C.forEach((c) => {
        const ready = c < f.shown, from = others(c).reduce((a, b) => (old[b] < old[a] ? b : a));
        m.push(mark.cell("new" + c, NX, BY(c), BW, BH, ready ? t[f.i][c] : "", { size: 20, state: !ready ? "ghost" : f.at == null || f.at === c ? "active" : "seen" }));
        if (ready) m.push(label("how" + c, NX + BW + 16, BY(c) + 27, `cena ${costs[f.i][c]} + ${old[from]}`, { size: 15 }));
        for (const o of f.at == null ? [from] : f.at === c ? others(c) : []) m.push(mark.link(`l${o}_${c}`, OX + BW + 4, BY(o) + BH / 2, NX - 6, BY(c) + BH / 2, { arrow: true, state: o === from ? "found" : "dim" }));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>U tabeli se uvek čita samo prethodna kolona, pa ostale ne moraju da postoje. Ostaju tri broja. To je ${concept("jedan-red-tabele", "jedan red tabele")}, dugačak koliko i broj boja.</p>`],
      ["Boja kao stanje", `
        <p>Isto se može opisati i kao ${concept("dp-sa-stanjima", "DP sa stanjima")}: posle svake kuće se račun nalazi u jednom od tri stanja, a prelazi su dozvoljeni samo između različitih. Za svako stanje se pamti najmanja cena kojom se do njega stiže. Kod akcija su stanja „drži“ i „ne drži“, a ovde boja poslednje kuće.</p>`],
      ["Zašto se početak postavlja na nulu", `
        <p>Pre prve kuće ne postoji poslednja boja, pa nijedan izbor ne sme da bude ni zabranjen ni skuplji. Sa tri nule svaka boja prve kuće dobije tačno svoju cenu. Poseban slučaj za prvu kuću zato nije potreban.</p>`],
      ["Zamka: redosled upisa", `
        <p>Tri odvojene naredbe bi bile greška. Čim se <code>red</code> promeni, <code>blue</code> bi čitao zbir koji već uključuje ovu kuću, i ona bi bila plaćena dvaput. Za cene (7, 2, 9) pa (6, 1, 8) bi plava dobila 1 + min(8, 9) = 9, umesto 1 + min(7, 9) = 8.</p>
        <p>Dodela celoj trojci izračuna sve tri vrednosti iz starih, pa tek onda upiše.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> po tri sabiranja i tri poređenja za kuću. <b>Memorija, O(1):</b> tri broja, bez obzira na dužinu ulice. Ulaz se samo čita.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>if let [r, b, g] = house[..]</code> proveri dužinu jednom i odmah da imena trima cenama. Bez toga bi svako <code>house[0]</code>, <code>house[1]</code> i <code>house[2]</code> moglo da ima svoju proveru granice. Vidi ${concept("sabloni-isecaka", "Slice patterns")}.</li>
        <li><code>(red, blue, green) = (…)</code> bez <code>let</code> dodeljuje postojećim promenljivama. To Rust dozvoljava od verzije 1.59.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 256, title: "Paint House", difficulty: "Srednje", url: "https://leetcode.com/problems/paint-house/",
    meta: {
      date: "2026-12-22",
      card: "najjeftiniji-put",
      summary: "Najmanja cena bojenja kuća u tri boje, kad susedne ne smeju da budu iste.",
      topics: ["Array", "Dynamic programming"],
      techniques: ["Brute force", "In-place modification", "Recursion", "Rolling array", "State machine DP"],
      structures: ["Matrix", "Vec"],
      rust: ["Slice patterns", "if let", "let else", "split_at_mut", "split_first and split_last"],
    },
    input: {
      fields: [{ id: "costs", label: "cene po kućama", size: 44 }],
      presets: [
        { label: "Zamka: pohlepni izbor", values: { costs: "7 2 9, 6 1 8, 3 9 5, 4 6 2, 8 3 5" } },
        { label: "LeetCode 1", values: { costs: "17 2 17, 16 16 5, 14 3 19" } },
        { label: "LeetCode 2: jedna kuća", values: { costs: "7 6 2" } },
        { label: "Ista jeftina boja svuda", values: { costs: "1 9 9, 1 9 9, 1 9 9, 1 9 9" } },
        { label: "Sve jednako", values: { costs: "5 5 5, 5 5 5, 5 5 5" } },
      ],
      parse(q) {
        const rows = q.costs.split(",").map((r) => r.trim()).filter(Boolean).map((r) => r.split(/\s+/));
        if (!rows.length || rows.length > MAX_N) throw new Error(`cene: za prikaz od 1 do ${MAX_N} kuća, razdvojenih zarezom.`);
        if (rows.some((r) => r.length !== 3)) throw new Error("cene: svaka kuća ima tačno tri cene, razdvojene razmakom.");
        if (rows.flat().some((v) => !/^\d+$/.test(v) || +v < 1 || +v > 20)) throw new Error("cene: celi brojevi od 1 do 20.");
        return { costs: rows.map((r) => r.map(Number)) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = 1 + Math.floor(rnd() * 20);
        return { costs: Array.from({ length: n }, () => C.map(() => 1 + Math.floor(rnd() * top))) };
      },
      /** Nezavisno od scena: svih 3^n bojenja, pa odbacivanje neispravnih. */
      valid({ costs }, ans) {
        let min = Infinity;
        for (let k = 0; k < 3 ** costs.length; k++) {
          const plan = costs.map((_, i) => Math.floor(k / 3 ** i) % 3);
          if (plan.every((c, i) => !i || c !== plan[i - 1])) min = Math.min(min, price(costs, plan));
        }
        return ans === min;
      },
    },
    scenes: [task, brute, inTable, three],
    compare: {
      nLabel: "broj kuća",
      race: [5, 10, 15, 20],
      layouts: [["random", "slučajne cene"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Cene su slučajne, od 1 do 20, i svaki poziv dobija drugačije. Oslobađanje ulaza se ne meri: svaka kuća je poseban mali <code>Vec</code>, i njihovo vraćanje bi sakrilo sam račun. Gruba sila iznad 20 kuća nije merena.",
      verdictTitle: "Izabrano: tri zbira",
      verdict(bench, num) {
        const at = (n) => bench.random.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const h = at(100), ten = at(10), twenty = at(20), one = at(1);
        const names = { brute_force: "gruba sila", table: "tabela u ulazu" };
        const loses = bench.random.flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.three_sums * 0.97).map((k) => `${names[k]}, ${r.n}: ${t(r[k])} prema ${t(r.three_sums)}`));
        return `<p>Jedan prolaz i tri broja: za najdužu dozvoljenu ulicu, 100 kuća, treba mu ${t(h.three_sums)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za 10 kuća traje ${t(ten.brute_force)} prema ${t(ten.three_sums)}, a za 20 već ${t(twenty.brute_force)}. Svaka nova kuća to udvostruči.</li>
        <li><b>Zašto ne tabela u ulazu:</b> ista složenost, a za 100 kuća ${t(h.table)}, dakle ${x(h.table, h.three_sums)} puta sporije. Zbirove upisuje nazad u memoriju, i za svako polje proverava granice.</li>
        <li><b>Kada ipak tabela:</b> kad treba i raspored boja, jer se iz tri broja ne može pročitati.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : `ni na jednoj merenoj dužini, ni za jednu kuću (${t(one.three_sums)} prema ${t(one.table)} i ${t(one.brute_force)}).`}</li></ul>`;
      },
      article: [
        ["Šta se pamti", `
          <table><thead><tr><th>rešenje</th><th>šta zna o prethodnim kućama</th><th>daje i raspored</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>ništa, računa iznova za svaki raspored</td><td>uz malu dopunu</td></tr>
          <tr><td>tabela u ulazu</td><td>po tri zbira za svaku kuću</td><td>da, čitanjem unazad</td></tr>
          <tr><td>tri zbira</td><td>tri zbira za poslednju</td><td>ne</td></tr></tbody></table>`],
        ["Kad boja ima više od tri", `
          <p>Sa k boja se za svako polje traži najmanji od k − 1 zbirova. Doslovno prepisano, to je k · k poređenja po kući. Za tri boje se ne primeti, a za hiljadu je milion.</p>
          <p>Dovoljno je, međutim, znati samo <b>dva najmanja</b> zbira prethodne kuće. Svaka boja uzima najmanji, osim one kojoj baš taj pripada, a ona uzima drugi. Posao tako pada na k po kući. Korak po korak je to prikazano u nastavku ovog zadatka, <a href="../leetcode_0265_paint_house_2/index.html#dva_najmanja">Paint House II</a>.</p>`],
        ["Isti problem van bojenja", `
          <p>Raspored po danima gde ista smena ne sme dvaput zaredom, poslovi na mašini koja posle svakog mora da promeni alat, reklame koje se ne ponavljaju jedna za drugom: svuda se bira po jedna mogućnost u koraku, a zabrana važi samo za susedne korake. Kad promena nije zabranjena nego se plaća, cena prelaza se samo doda uz prethodni zbir.</p>`],
        ["Srodni zadaci", `
          <p>U zadatku <a href="../leetcode_0198_house_robber/index.html">House Robber</a> su takođe kuće u redu i zabrana za susede, ali su stanja dva: opljačkana ili ne. U zadatku <a href="../leetcode_0120_triangle/index.html">Triangle</a> se takođe bira po jedno polje iz svakog reda, a dozvoljena su samo dva susedna.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Isti zbirovi, računati od kraja ka početku, uz tabelu i pozive koji ovde ničemu ne služe.</li>
          <li><b>Posebna tabela umesto ulaza.</b> Kad ulaz mora da ostane, a treba i raspored. Isti račun, i još jedan niz.</li>
          <li><b>Pretraga najkraćeg puta.</b> Polja su čvorovi, a dozvoljeni prelazi grane. Dajkstrin algoritam bi radio, ali se ovde ide samo napred, pa red sa prioritetom nema šta da ubrza.</li>
          <li><b>Podela na polovine.</b> Za svaki deo ulice devet cena, po boji prve i poslednje kuće. Sporije za jedan odgovor, a vredi kad se cene stalno menjaju: tada se popravi samo log n delova.</li></ul>`],
      ],
    },
  });
})();
