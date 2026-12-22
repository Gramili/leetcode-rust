// Paint House II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 5, MAX_K = 6;
  const houses = (n) => `${n} ${plural(n, "kuća", "kuće", "kuća")}`, colors = (n) => `${n} ${plural(n, "boja", "boje", "boja")}`;

  // ---------- račun ----------
  const least = (row, not = -1) => row.reduce((b, v, c) => (c !== not && (b < 0 || v < row[b]) ? c : b), -1);
  /** sums[i][c]: najmanje za kuće do i, kad je kuća i boje c. */
  const table = (costs) => costs.reduce((t, h, i) => [...t, h.map((v, c) => v + (i ? t[i - 1][least(t[i - 1], c)] : 0))], []);
  const bestPlan = (costs) => { const t = table(costs), plan = []; for (let i = costs.length - 1; i >= 0; i--) plan.unshift(least(t[i], plan[0])); return plan; };
  const greedy = (costs) => costs.reduce((p, h) => [...p, least(h, p.at(-1))], []);
  const price = (costs, plan) => plan.reduce((s, c, i) => s + costs[i][c], 0);
  const parts = (costs, plan) => plan.map((c, i) => costs[i][c]).join(" + ");

  // ---------- crtanje ----------
  const GX = 76, RY = (c) => 60 + c * 40, mid = (c) => RY(c) + 16;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Cene: kuće su kolone, boje redovi. */
  const grid = (costs, look) => [label("gh", GX - 10, 48, "kuća", { anchor: "end", size: 13 }),
    ...costs.map((_, i) => label("h" + i, GX + i * 46 + 21, 48, i, { anchor: "middle", size: 13 })),
    ...costs[0].flatMap((_, c) => [label("c" + c, GX - 10, RY(c) + 21, `boja ${c}`, { anchor: "end", size: 13 }), ...costs.map((h, i) => mark.cell(`g${i}_${c}`, GX + i * 46, RY(c), 42, 32, h[c], { size: 16, state: look(i, c) }))])];
  const column = (key, x, title, values, look, w = 56) => [label(key + "t", x + w / 2, 48, title, { anchor: "middle", size: 13 }), ...values.map((v, c) => mark.cell(key + c, x, RY(c), w, 32, v ?? "", { size: 17, state: v == null ? "ghost" : look(c) }))];
  const BX = 400, NX = 620;
  const wire = (from, to, state) => mark.link(`l${from}_${to}`, BX + 60, mid(from), NX - 6, mid(to), { arrow: true, state });
  const bottom = (costs) => RY(costs[0].length);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Skoro sve boje čitaju isti broj", height: 380,
    lead: "Kao u zadatku Paint House: kuće stoje u redu, i susedne ne smeju da budu iste boje. Boja sada ima k, a ne tri. Koliko najmanje košta cela ulica?",
    frames({ costs }) {
      const n = costs.length, k = costs[0].length, f = [], plan = bestPlan(costs), sum = price(costs, plan), g = price(costs, greedy(costs));
      f.push({ say: `Kolona je kuća, red je boja, a u polju je cena. ${n > 1 ? `Ovde ${plural(n, "je", "su", "je")} ${houses(n)} i ${colors(k)}.` : `Kuća je jedna, a boja je ${k}.`} Iz svake kolone se bira po jedno polje, a dva susedna izbora ne smeju da budu u istom redu.` });
      if (n > 1) {
        const s = costs[0], a = least(s), b = least(s, a);
        f.push({ at: 0, say: `Pravilo iz prethodnog zadatka važi i ovde. Kuća 1 u boji 0 košta svoju cenu i najmanji zbir kuće 0 među <b>ostalim</b> bojama. Za to se ${plural(k - 1, "pročita", "pročitaju", "pročita")} ${k - 1} ${plural(k - 1, "zbir", "zbira", "zbirova")}.` });
        f.push({ at: 1, say: `Za boju 1 se čita skoro isto: zbir boje 0 je ušao, zbir boje 1 je izašao. ${k > 2 ? `Ostalih ${k - 2} ${plural(k - 2, "zbir je pročitan", "zbira su pročitana", "zbirova je pročitano")} po drugi put.` : ""} Za svih ${k} boja je to ${k} · ${k - 1} = ${k * (k - 1)} čitanja, i to za svaku kuću.` });
        f.push({ all: true, a, b, say: `A šta se tim čitanjem dobije? Najmanji zbir, ${s[a]}, pripada boji ${a}. Njega uzimaju <b>sve boje osim boje ${a}</b>. Jedino ona ne sme svoj, pa uzima drugi po veličini, ${s[b]}, od boje ${b}. Od cele prošle kuće su važna samo ta dva broja.` });
      }
      f.push({ plan, done: true, answer: sum, say: `Najmanja cena je <b>${sum}</b>${n > 1 ? `: ${parts(costs, plan)}` : ""}. ${g > sum ? `Uzimanje najjeftinije dozvoljene boje redom bi dalo ${g}, i zato nije dovoljno.` : ""}` });
      return f;
    },
    draw(f, { costs }) {
      const k = costs[0].length, m = grid(costs, (i, c) => (f.plan ? (f.plan[i] === c ? "found" : "idle") : f.at != null || f.all ? (i === 0 ? "seen" : i === 1 && (f.all || c === f.at) ? "active" : "dim") : "idle"));
      if (f.done) return [...m, center("d", bottom(costs) + 34, `${parts(costs, f.plan)}${costs.length > 1 ? ` = ${f.answer}` : ""}`, 20)];
      if (f.at == null && !f.all) return m;
      const s = costs[0];
      if (f.all) {
        m.push(...column("b", BX, "zbirovi kuće 0", s, (c) => (c === f.a ? "found" : c === f.b ? "compare" : "seen")), ...column("n", NX, "kuća 1", costs[1].map((v, c) => v + s[c === f.a ? f.b : f.a]), () => "active"));
        m.push(...range(k).map((c) => wire(c === f.a ? f.b : f.a, c, c === f.a ? "compare" : "found")), center("q", bottom(costs) + 34, `najmanji ${s[f.a]}, drugi ${s[f.b]}`));
      } else {
        m.push(...column("b", BX, "zbirovi kuće 0", s, (c) => (c === f.at ? "ghost" : "compare")), ...column("n", NX, "kuća 1", s.map((_, c) => (c === f.at ? "?" : null)), () => "active"));
        m.push(...range(k).filter((c) => c !== f.at).map((c) => wire(c, f.at, "compare")), center("q", bottom(costs) + 34, `boja ${f.at}: najmanji od ${s.filter((_, c) => c !== f.at).join(", ")}`));
      }
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ulaz je tabela od n kuća i k boja. Za ${code("[[1,5,3], [2,9,4]]")} je odgovor 5: prva kuća boja 0 za 1, druga boja 2 za 4, ili prva boja 2 za 3 i druga boja 0 za 2. Sa tačno tri boje je to zadatak <a href="../leetcode_0256_paint_house/index.html">Paint House</a>. Tamo je objašnjeno zašto pohlepni izbor greši i zašto je za svaku boju dovoljan jedan zbir. Ovde se to koristi kao poznato.</p>`],
      ["Šta je ovde novo", `
        <p>Sa tri boje svaka bira između dve, i to su dva čitanja. Sa k boja su to k − 1 čitanja za svaku od k boja. Broj kuća više nije problem, nego broj boja. LeetCode uz zadatak zato pita: može li u O(n · k)?</p>`],
      ["Ključno zapažanje", `
        <p>Pitanje „koliki je najmanji od svih osim mog“ ima samo dva moguća odgovora. Ako najmanji nije moj, to je on. Ako jeste moj, to je drugi najmanji. Zato k pitanja ne traži k prolaza, nego jedan prolaz koji nađe dva broja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Kuća ima od 1 do 100, a boja od 2 do 20. Cene su od 1 do 20.</li>
        <li>Najveći mogući odgovor je 2.000, pa zbirovi staju u svaki tip.</li>
        <li>Pošto su boje bar dve, drugi najmanji zbir uvek postoji.</li></ul>`],
      ["Sa jednom bojom", `
        <p>Da je k = 1, dve kuće ne bi mogle da se oboje. Zadatak taj slučaj isključuje. U stvarnom programu bi trebalo da vrati „nema rešenja“, a ne broj.</p>`],
    ],
  };

  // ---------- 1. svi prethodni ----------
  const all = {
    id: "svi", tab: "1. Svi prethodni zbirovi", name: "Svi prethodni zbirovi", file: "all_previous", technique: ["Rolling array", "State machine DP"], title: "Za svaku boju ponovo kroz celu prošlu kuću", height: 380,
    time: "O(n · k²)", space: "O(k)",
    lead: "Isto što i tri zbira iz zadatka 256, samo sa petljom umesto tri napisana reda. Za svaku boju se traži najmanji među zbirovima svih ostalih.",
    pro: "Pravilo zadatka bez ikakvog dodatnog zapažanja; za dve ili tri boje ne zaostaje mnogo", con: "Isti zbirovi se čitaju k puta, pa vreme raste sa kvadratom broja boja",
    why: [["Prednost", "Radi i kad cena prelaza zavisi od obe boje, a ne samo od toga da li su iste."], ["Mana", "Za 20 boja je to 380 čitanja po kući umesto 20."]],
    frames({ costs }) {
      const n = costs.length, k = costs[0].length, t = table(costs), f = [], hl = ["now[color] = price + low(left).min(low(right));"];
      let reads = 0;
      f.push({ i: 0, old: costs[0].map(() => 0), now: costs[0].map(() => null), reads, hl: ["let (mut before, mut now) = (vec![0; k], vec![0; k]);"], say: "Dva niza: zbirovi do prethodne kuće i zbirovi do ove. Pre prve kuće ništa nije plaćeno, pa su stari zbirovi nule." });
      costs.forEach((h, i) => {
        const old = i ? t[i - 1] : h.map(() => 0);
        if (i !== 1) {
          reads += k * (k - 1);
          f.push({ i, old, now: t[i], from: i ? h.map((_, c) => least(old, c)) : null, reads, hl, say: i === 0 ? `Kuća 0: na nule se dodaju cene, pa su novi zbirovi ${h.join(", ")}.` : `Kuća ${i}, isto tako: ${h.map((v, c) => `${v} + ${old[least(old, c)]}`).join(", ")}. Još ${k * (k - 1)} čitanja.` });
          return;
        }
        h.forEach((v, c) => {
          reads += k - 1;
          const p = least(old, c);
          f.push({ i, old, now: t[i].map((x, j) => (j <= c ? x : null)), at: c, from: [p], reads, hl, say: c === 0 ? `Kuća 1, boja 0. Pregledaju se svi stari zbirovi osim njenog: ${old.filter((_, j) => j !== 0).join(", ")}. Najmanji je ${old[p]}, pa je nov zbir ${v} + ${old[p]} = ${t[i][c]}.` : c === least(old) ? `Boja ${c} ima najmanji stari zbir, ali baš ona ne sme da ga uzme. Od ostalih je najmanji ${old[p]}: ${v} + ${old[p]} = ${t[i][c]}.` : `Boja ${c}: opet svi osim jednog, i opet je najmanji ${old[p]}. Zbir je ${v} + ${old[p]} = ${t[i][c]}.` });
        });
      });
      const ans = Math.min(...t[n - 1]);
      f.push({ i: n, old: t[n - 1], done: true, reads, answer: ans, hl: ["low(&before)"], say: `Poslednja kuća sme da bude bilo koje boje, pa je odgovor najmanji zbir: <b>${ans}</b>. Za ${houses(n)} i ${colors(k)} je pročitano ${reads} ${plural(reads, "zbir", "zbira", "zbirova")}.` });
      return f;
    },
    draw(f, { costs }) {
      const m = grid(costs, (i, c) => (i === f.i ? (f.at == null || f.at === c ? "active" : "idle") : i < f.i ? "dim" : "idle"));
      if (f.done) { const w = least(f.old); return [...m, ...column("b", BX, "konačni zbirovi", f.old, (c) => (c === w ? "found" : "seen")), center("d", bottom(costs) + 34, `odgovor: ${f.answer}`, 20), label("r", W / 2, bottom(costs) + 66, `pročitanih zbirova: ${f.reads}`, { anchor: "middle" })]; }
      m.push(...column("b", BX, f.i ? `do kuće ${f.i - 1}` : "pre prve kuće", f.old, (c) => (f.at == null ? "seen" : c === f.at ? "ghost" : c === f.from[0] ? "found" : "compare")));
      m.push(...column("n", NX, `do kuće ${f.i}`, f.now, (c) => (f.at == null || c === f.at ? "active" : "seen")));
      if (f.at != null) m.push(...range(f.old.length).filter((c) => c !== f.at).map((c) => wire(c, f.at, c === f.from[0] ? "found" : "dim")));
      else if (f.from) m.push(...f.from.map((p, c) => wire(p, c, "found")));
      m.push(label("r", W / 2, bottom(costs) + 34, `pročitanih zbirova: ${f.reads}`, { anchor: "middle", size: 16 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("dp-sa-stanjima", "DP sa stanjima")}, gde je stanje boja poslednje kuće. Stanja ima k, a u svako se može doći iz svakog drugog. Dovoljan je ${concept("jedan-red-tabele", "jedan red tabele")}, ali uz njega mora da postoji još jedan: novi zbirovi se računaju iz <b>svih</b> starih, pa stari ne smeju da nestanu pre vremena.</p>`],
      ["Zašto je tačno", `
        <p>Najjeftiniji raspored koji se završava bojom c ima pre nje najjeftiniji raspored koji se završava nekom drugom bojom. Sve druge boje se pregledaju, pa nijedan slučaj nije propušten.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · k²)</b>: za svaku od k boja k − 1 čitanja, za svaku kuću. Za 100 kuća i 20 boja je to 38.000 čitanja, a za hiljadu boja bi bilo skoro sto miliona. <b>Memorija, O(k)</b>: dva niza.</p>`],
      ["Kada je ovo ipak pravi oblik", `
        <p>Kad prelaz nije samo dozvoljen ili zabranjen, nego ima cenu koja zavisi od obe boje. Ako pranje mašine sa crne na belu košta 50, a sa bele na crnu 5, „najmanji osim mog“ više nije dovoljno: za svaku boju je najbolji prethodnik neki drugi, i moraju da se pogledaju svi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>&amp;before[..color]</code> i <code>&amp;before[color + 1..]</code> su dva ${concept("isecak", "isečka")}, levo i desno od zabranjenog mesta. Tako u unutrašnjoj petlji nema provere <code>if other != color</code>. Za poslednju boju je drugi isečak prazan, i to je dozvoljeno.</li>
        <li>${concept("fold", "fold")} za prazan isečak vrati početnu vrednost, <code>i32::MAX</code>. Drugi isečak tada nije prazan, jer su boje bar dve, pa se taj broj nikad ne sabere.</li>
        <li>${concept("mem-swap", "mem::swap")} zameni uloge nizova bez prepisivanja. Prva verzija ovog rešenja je za svaku kuću pravila nov niz, i sa malo boja je bila više puta sporija.</li></ul>`],
    ],
  };

  // ---------- 2. sa obe strane ----------
  const SX = 370, QX = 480;
  const sides = {
    id: "sa_obe_strane", tab: "2. Sa obe strane", name: "Sa obe strane", file: "both_sides", technique: ["Forward and backward passes", "Rolling array"], title: "Najmanji pre mene i najmanji posle mene", height: 430,
    time: "O(k · n)", space: "O(k)",
    lead: "„Svi osim mene“ su svi pre mene i svi posle mene. Najmanji od poslednjih se zapišu unapred, prolazom od kraja, a najmanji od prvih se vodi usput.",
    pro: "Radi za svaku operaciju koja spaja dva dela, ne samo za najmanji", con: "Dva prolaza po kući i dodatni niz, za nešto što staje u dva broja",
    why: [["Prednost", "Ne treba pamtiti čiji je najmanji zbir, pa nema posebnog slučaja."], ["Mana", "Uz zbirove piše i čita još jedan niz iste dužine."]],
    frames({ costs }) {
      const n = costs.length, k = costs[0].length, f = [];
      let sums = [...costs[0]], right = Array(k + 1).fill(Infinity), left = null;
      const show = (v) => (v === Infinity ? "nema" : v), snap = (o) => f.push({ sums: [...sums], right: o.right ?? [...right], left, ...o });
      snap({ i: 0, right: null, hl: ["sums.copy_from_slice(house);"], say: "Prva kuća nema prethodnu, pa su njene cene odmah i zbirovi." });
      for (let i = 1; i < n; i++) {
        const h = costs[i], fill = Array(k + 1).fill(null);
        fill[k] = Infinity; left = null;
        for (let c = k - 1; c >= 0; c--) {
          fill[c] = Math.min(fill[c + 1], sums[c]);
          if (i === 1) snap({ i, right: [...fill], fill: c, hl: ["right[c] = right[c + 1].min(sums[c]);"], say: c === k - 1 ? `Prolaz od kraja. Na mestu ${c} stoji najmanji zbir od boje ${c} do kraja, a to je samo njen: ${fill[c]}. Mesto iza poslednje boje znači „nema nijedne“.` : `Od boje ${c} do kraja: manji od ${sums[c]} i ${fill[c + 1]} je ${fill[c]}.` });
        }
        right = fill;
        if (i > 1) snap({ i, fill: -1, hl: ["right[c] = right[c + 1].min(sums[c]);"], say: `Kuća ${i}. Opet prvo prolaz od kraja, preko zbirova prethodne kuće.` });
        left = Infinity;
        for (let c = 0; c < k; c++) {
          const was = sums[c], L = left, best = Math.min(left, right[c + 1]);
          left = Math.min(left, was);
          sums[c] = h[c] + best;
          if (i === 1) snap({ i, at: c, was: L, hl: c ? ["sums[c] = house[c] + best;"] : ["let best = left.min(right[c + 1]);", "sums[c] = house[c] + best;"], say: c === 0 ? `Prolaz od početka. Pre boje 0 nema ničega, a posle nje je najmanji ${show(right[1])}, zapisan jedno mesto <b>niže</b>. Zbir je ${h[0]} + ${best} = ${sums[0]}. Stari zbir ${was} je pre upisa ušao u ${code("left")}.` : `Boja ${c}: ${L === Infinity ? "pre nje nema ničega" : `pre nje je najmanji ${L}`}, a ${right[c + 1] === Infinity ? "posle nje nema ničega" : `posle nje ${right[c + 1]}`}. Uzima se ${best}, pa je zbir ${h[c]} + ${best} = ${sums[c]}.` });
        }
        if (i > 1) snap({ i, at: k, hl: ["sums[c] = house[c] + best;"], say: `Pa prolaz od početka. Novi zbirovi su ${sums.join(", ")}.` });
      }
      const ans = Math.min(...sums);
      f.push({ i: n, sums: [...sums], right: null, left: null, done: true, answer: ans, hl: ["sums.into_iter().min().unwrap_or(0)"], say: `Najmanji od konačnih zbirova je <b>${ans}</b>. ${n > 1 ? `Svaki zbir je po kući pročitan dvaput, umesto ${k - 1} ${plural(k - 1, "put", "puta", "puta")}.` : "Nijedan prolaz nije ni bio potreban."}` });
      return f;
    },
    draw(f, { costs }) {
      const k = costs[0].length, show = (v) => (v === Infinity ? "nema" : v), y = RY(k + 1) + 24;
      const m = grid(costs, (i, c) => (i === f.i ? (f.at == null ? (f.i ? "idle" : "active") : f.at === c || f.at === k ? "active" : "idle") : i < f.i ? "dim" : "idle"));
      const w = f.done ? least(f.sums) : -1;
      m.push(...column("s", SX, "zbir", f.sums, (c) => (f.done ? (c === w ? "found" : "seen") : f.at === c || f.at === k ? "active" : f.fill === c ? "compare" : f.at != null && c < f.at ? "found" : "seen")));
      if (f.done) return [...m, center("d", y, `odgovor: ${f.answer}`, 20)];
      if (f.right) {
        m.push(...column("r", QX, "od ove do kraja", f.right.map((v) => (v == null ? null : show(v))), (c) => (f.fill === c || f.fill === -1 ? "active" : f.at != null && c === f.at + 1 ? "compare" : "seen")));
        if (f.at != null && f.at < k) m.push(mark.link("lr", QX - 4, mid(f.at + 1), SX + 60, mid(f.at), { arrow: true, state: "compare" }));
      }
      if (f.at != null) m.push(label("ll", 600, 48, "left", { size: 13 }), mark.cell("left", 600, 60, 80, 32, show(f.left), { size: 17, state: "active" }), ...(f.at < k ? [label("lw", 600, 122, `pre upisa: ${show(f.was)}`, { size: 13 })] : []));
      m.push(center("q", y, f.right == null ? "zbirovi prve kuće" : f.at == null ? "prolaz od kraja" : "prolaz od početka"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Isto je kao u zadatku <a href="../leetcode_0238_product_of_array_except_self/index.html#u_mestu">Product of Array Except Self</a>. Tamo je tražen proizvod svih osim jednog, a deljenje nije bilo dozvoljeno. Ovde se traži najmanji od svih osim jednog, a ni najmanji ne može da se „oduzme“. U oba slučaja pomaže ${concept("dva-prolaza-u-suprotnim-smerovima", "prolaz iz oba smera")}.</p>`],
      ["Zašto je tačno", `
        <p>Boje pre c i boje posle c zajedno su sve osim c, i nijedna nije u oba dela. Najmanji od svih njih je zato manji od dva najmanja. Kad je jedan deo prazan, njegova vrednost je toliko velika da nikad ne pobedi.</p>`],
      ["Zašto sme da se piše preko starih zbirova", `
        <p>Drugi prolaz na mestu c čita tri stvari: svoj stari zbir, <code>left</code> i <code>right[c + 1]</code>. Stari zbirovi desno od njega su već sažeti u <code>right</code>, a levi u <code>left</code>. Kad jednom uđe u <code>left</code>, stari zbir više nikome ne treba.</p>`],
      ["Zamka: velika vrednost umesto „nema“", `
        <p>Za praznu stranu bi se nametnuo <code>i32::MAX</code>. Ovde se on nikad ne sabere, jer su boje bar dve i jedna strana uvek ima bar jednu. Ali čim se pravilo malo promeni, <code>house[c] + i32::MAX</code> se prelije. Zato je upisana polovina najvećeg broja: ostaje dovoljno velika, a sabiranje je bezbedno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>: dva prolaza po bojama za svaku kuću. <b>Memorija, O(k)</b>: zbirovi i najmanji sa desne strane.</p>`],
      ["Kada je ovo bolji alat", `
        <p>Kad operacija nije najmanji ni najveći. Za najmanji su dovoljna dva broja, jer „bez jednog“ menja samo jedan od njih. Za najveći zajednički delilac, proizvod sa ostatkom ili spajanje podešavanja takvog skraćenja nema, a dva prolaza rade isto.</p>`],
    ],
  };

  // ---------- 3. dva najmanja ----------
  const KX = 350, PX = 470, CX = 625;
  const two = {
    id: "dva_najmanja", tab: "3. Dva najmanja", name: "Dva najmanja", file: "two_smallest", best: true, technique: ["Rolling array", "State machine DP"], title: "Od cele kuće ostaju dva zbira i jedna boja", height: 380,
    time: "O(k · n)", space: "O(1)",
    lead: "Za svaku kuću se pamti samo najmanji zbir, čiji je, i koliki je drugi najmanji. Sledeća kuća iz toga izračuna sve svoje zbirove, i usput nađe svoja dva.",
    pro: "Jedan prolaz kroz cene i tri promenljive, bez ijednog niza", con: "Radi samo zato što je svaki prelaz osim jednog dozvoljen i besplatan",
    why: [["Zašto je izabrano", "Najbolja složenost po vremenu i po memoriji, i za većinu dozvoljenih brojeva boja najkraće vreme."], ["Kada ne", "Kad cena prelaza zavisi od obe boje. Tada moraju da se pregledaju svi zbirovi."]],
    frames({ costs }) {
      const n = costs.length, k = costs[0].length, f = [];
      const SUM = "let sum = price + if color == owner { second } else { first };", NEXT = "next = next.min(sum.max(low));", MOVE = "(first, second, owner) = (low, next, at);";
      let first = 0, second = 0, owner = null;
      f.push({ i: 0, old: [0, 0, null], now: null, sums: costs[0].map(() => null), hl: ["let (mut first, mut second, mut owner) = (0, 0, usize::MAX);"], say: "Pre prve kuće ništa nije plaćeno: i najmanji i drugi zbir su 0. Vlasnik najmanjeg ne postoji, pa nijedna boja nije zabranjena." });
      costs.forEach((h, i) => {
        let low = null, next = null, at = null;
        const old = [first, second, owner], sums = h.map(() => null), slow = i < 2;
        h.forEach((v, c) => {
          const add = c === owner ? second : first, sum = v + add, was = [low, next];
          sums[c] = sum;
          const big = low == null ? null : Math.max(sum, low);
          next = big == null ? next : next == null ? big : Math.min(next, big);
          if (low == null || sum < low) { low = sum; at = c; }
          if (!slow) return;
          const how = `${v} + ${add} = ${sum}`;
          f.push({ i, old, now: [low, next, at], sums: [...sums], at: c, hl: c === owner || c === 0 ? [SUM] : [NEXT], say: `${c === owner && i ? `Boja ${c} je vlasnik najmanjeg zbira, i jedino ona mora da uzme drugi: ${how}.` : i && c < 2 && owner !== c ? `Boja ${c} nije vlasnik, pa uzima najmanji: ${how}.` : `Boja ${c}: ${how}.`} ${was[0] == null ? "To je prvi zbir, pa je za sada najmanji." : sum < was[0] ? `To je novi najmanji, a dotadašnji ${was[0]} <b>ne nestaje</b>, nego postaje drugi.` : was[1] == null || sum < was[1] ? `Nije manji od ${was[0]}${sum === was[0] ? ", ali je jednak, pa je drugi isti toliki" : ", ali jeste novi drugi"}.` : `Ništa se ne menja, jer su ${was[0]} i ${was[1]} bar jednako dobri.`}` });
        });
        [first, second, owner] = [low, next, at];
        if (slow) f.push({ i, old: [first, second, owner], now: null, sums: [...sums], moved: true, hl: [MOVE], say: `Kuća ${i} je gotova. Od ${k} ${plural(k, "zbira", "zbira", "zbirova")} ostaju dva i podatak čiji je manji: ${first} i ${second}, boja ${owner}. Ostali se zaboravljaju${i ? "" : ", iako su upravo izračunati"}.` });
        else f.push({ i, old: [first, second, owner], now: null, sums: [...sums], moved: true, hl: [SUM, MOVE], say: `Kuća ${i}: boja ${old[2]} dodaje ${old[1]}, a sve ostale ${old[0]}. Zbirovi su ${sums.join(", ")}, i od njih ostaju ${first} (boja ${owner}) i ${second}.` });
      });
      f.push({ i: n, old: [first, second, owner], now: null, sums: null, done: true, answer: first, hl: ["pub fn min_cost_ii"], say: `Najmanji zbir poslednje kuće je i odgovor: <b>${first}</b>. Pregledano je ${n * k} cena, svaka jednom, a pamćena su stalno samo tri podatka.` });
      return f;
    },
    draw(f, { costs }) {
      const m = grid(costs, (i, c) => (i === f.i ? (f.at == null || f.at === c ? "active" : c < f.at ? "seen" : "idle") : i < f.i ? "dim" : "idle"));
      const show = (v) => (v == null ? "nema" : v), y = bottom(costs) + 34;
      const box = (key, x, r, name, v, state) => [label(key + "l", x, 78 + r * 66, name, { size: 13 }), mark.cell(key, x, 84 + r * 66, 90, 36, show(v), { size: 18, state })];
      const own = f.old[2], uses = f.at == null ? null : f.at === own;
      if (f.sums) { const [lo, ne] = f.now ?? f.old, kept = (f.now ?? f.old)[2]; m.push(...column("s", KX, `do kuće ${f.i}`, f.sums, (c) => (c === f.at ? "active" : c === kept ? "found" : f.moved && f.sums[c] === ne && ne !== lo ? "compare" : "seen"))); }
      m.push(label("ot", PX, 48, f.done ? "na kraju" : f.moved || f.i === 0 && !f.now ? "pamti se" : "prošla kuća", { size: 13 }), ...box("f", PX, 0, "first", f.old[0], f.done ? "found" : uses === false || f.moved ? "active" : "seen"), ...box("e", PX, 1, "second", f.old[1], uses || f.moved ? "active" : "seen"), ...box("o", PX, 2, "owner", own == null ? null : `boja ${own}`, f.moved || uses ? "active" : "seen"));
      if (f.now) m.push(label("nt", CX, 48, "ova kuća", { size: 13 }), ...box("l", CX, 0, "low", f.now[0], "found"), ...box("x", CX, 1, "next", f.now[1], "compare"), ...box("a", CX, 2, "at", `boja ${f.now[2]}`, "seen"));
      if (f.done) m.push(center("d", Math.max(y, 318), `odgovor: ${f.answer}`, 20));
      else if (f.at != null) m.push(center("d", Math.max(y, 318), `boja ${f.at}: ${costs[f.i][f.at]} + ${uses ? f.old[1] : f.old[0]} = ${f.sums[f.at]}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da svaka boja traži svog najboljeg prethodnika, prethodna kuća unapred spremi odgovor za sve. Potrebna su tri podatka: najmanji zbir, boja kojoj pripada i drugi najmanji.</p>`],
      ["Zašto je tačno", `
        <p>Neka je najmanji zbir boje m. Za svaku drugu boju c je m dozvoljen prethodnik, a boljeg nema. Za boju m on nije dozvoljen, a najbolji od svih ostalih je po definiciji drugi najmanji. Drugih slučajeva nema.</p>`],
      ["Jednaki zbirovi", `
        <p>Ako najmanji zbir imaju dve boje, drugi najmanji je <b>jednak</b> prvom, a ne prva sledeća veća vrednost. Za zbirove 2, 2, 9 su to 2 i 2. Tada nijedna boja ništa ne gubi, i svejedno je koja od njih je upisana kao vlasnik. Greška bi nastala kad bi se jednaka vrednost preskočila, pa drugi bio 9.</p>`],
      ["Zamka: dotadašnji najmanji", `
        <p>Kad stigne novi najmanji, stari ne sme da se izgubi: on je sada drugi. Zato se <code>next</code> računa <b>pre</b> nego što se <code>low</code> promeni. Izraz <code>sum.max(low)</code> je veći od ova dva, dakle baš onaj koji nije najmanji, bez obzira na to koji je od njih nov.</p>`],
      ["Zašto bez grananja", `
        <p>Uobičajen zapis je <code>if sum &lt; low { … } else if sum &lt; next { … }</code>. Kad su cene slučajne, procesor ne može da pogodi koja grana sledi, i svaki promašaj košta. Sa <code>min</code> i <code>max</code> se uvek rade iste naredbe. Oba oblika su izmerena; brojke su u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>: svaka cena se pročita jednom, a manje od toga ne može, jer svaka može da odluči. <b>Memorija, O(1)</b>: tri podatka o prošloj kući i tri o trenutnoj.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>usize::MAX</code> za vlasnika znači „niko“: takva boja ne postoji, pa poređenje nikad ne uspe. Vrednost se samo poredi, a ne koristi kao indeks.</li>
        <li><code>if</code> je u Rustu izraz, pa sme da stoji usred sabiranja: <code>price + if color == owner { second } else { first }</code>.</li>
        <li>${concept("enumerate", "enumerate")} uz cenu daje i broj boje, bez provere granica niza.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 265, title: "Paint House II", difficulty: "Teško", url: "https://leetcode.com/problems/paint-house-ii/",
    meta: {
      date: "2026-12-22",
      card: "najjeftiniji-put",
      summary: "Najmanja cena bojenja kuća u k boja, kad susedne ne smeju da budu iste.",
      topics: ["Array", "Dynamic programming"],
      techniques: ["Forward and backward passes", "Rolling array", "State machine DP"],
      structures: ["Matrix", "Vec"],
      rust: ["Slice", "copy_from_slice", "enumerate", "fold", "mem::swap"],
    },
    input: {
      fields: [{ id: "costs", label: "cene po kućama", size: 44 }],
      presets: [
        { label: "Zamka: isti najmanji dvaput", values: { costs: "9 7 4 1 3, 5 4 9 1 6, 9 2 8 4 6, 2 6 3 4 5" } },
        { label: "LeetCode 1", values: { costs: "1 5 3, 2 9 4" } },
        { label: "LeetCode 2: dve boje", values: { costs: "1 3, 2 4" } },
        { label: "Dva jednaka najmanja", values: { costs: "2 2 9 5, 1 7 7 7, 3 3 3 3" } },
        { label: "Ista boja svuda najjeftinija", values: { costs: "1 9 9 8, 1 9 9 8, 1 9 9 8, 1 9 9 8" } },
        { label: "Jedna kuća", values: { costs: "8 3 6" } },
      ],
      parse(q) {
        const rows = q.costs.split(",").map((r) => r.trim()).filter(Boolean).map((r) => r.split(/\s+/));
        if (!rows.length || rows.length > MAX_N) throw new Error(`cene: za prikaz od 1 do ${MAX_N} kuća, razdvojenih zarezom.`);
        if (rows[0].length < 2 || rows[0].length > MAX_K) throw new Error(`cene: za prikaz svaka kuća ima od 2 do ${MAX_K} cena, razdvojenih razmakom.`);
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("cene: sve kuće moraju da imaju isti broj cena.");
        if (rows.flat().some((v) => !/^\d+$/.test(v) || +v < 1 || +v > 20)) throw new Error("cene: celi brojevi od 1 do 20.");
        return { costs: rows.map((r) => r.map(Number)) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), k = 2 + Math.floor(rnd() * (MAX_K - 1)), top = 1 + Math.floor(rnd() * 20);
        return { costs: Array.from({ length: n }, () => Array.from({ length: k }, () => 1 + Math.floor(rnd() * top))) };
      },
      /** Nezavisno od scena: sva dozvoljena bojenja. */
      valid({ costs }, ans) {
        const walk = (i, last) => (i === costs.length ? 0 : Math.min(...costs[i].map((v, c) => (c === last ? Infinity : v + walk(i + 1, c)))));
        return ans === walk(0, -1);
      },
    },
    scenes: [task, all, sides, two],
    compare: {
      nLabel: "broj boja",
      race: [2, 5, 10, 20],
      layouts: [["random", "slučajne cene"], ["down", "cene opadaju"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Kuća je uvek 100, a n je broj boja; zadatak dozvoljava do 20. Kad cene opadaju, svaka sledeća boja u kući je najčešće novi najmanji zbir. Svaki poziv dobija druge cene. Oslobađanje memorije se ne meri, jer je svaka kuća poseban mali <code>Vec</code>.",
      verdictTitle: "Izabrano: dva najmanja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const k = "two_smallest", top = at("random", 20), three = at("random", 3), huge = at("random", 1000), down = at("down", 20);
        const names = { all_previous: "svi prethodni", both_sides: "sa obe strane" }, kinds = { random: "slučajne cene", down: "cene opadaju" };
        const gaps = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r[k]).map((s) => ({ what: `${names[s]}, ${kinds[l]}, ${num(r.n)} ${plural(r.n, "boja", "boje", "boja")}${r.n > 20 ? " (preko granice zadatka)" : ""}`, a: r[s], b: r[k] }))));
        const text = (g) => `${g.what}: ${t(g.a)} prema ${t(g.b)}`, big = gaps.filter((g) => g.a < g.b * 0.9), small = gaps.filter((g) => g.a >= g.b * 0.9).sort((g, h) => g.a / g.b - h.a / h.b)[0];
        const loses = big.length ? `${big.map(text).join("; ")}. Ostali zaostaci su ispod 10 %.` : small ? `nigde za 10 % ili više. Najveći zaostatak: ${text(small)}.` : "od rešenja sa stranice ni na jednoj merenoj veličini.";
        return `<p>O(k · n) vremena i O(1) memorije. Za najveći dozvoljeni ulaz, 100 kuća i 20 boja, treba mu ${t(top[k])}.</p>
        <ul><li><b>Zašto ne svi prethodni:</b> za 20 boja traje ${t(top.all_previous)}, dakle ${x(top.all_previous, top[k])} puta duže. Za tri boje je razlika samo ${x(three.all_previous, three[k])} puta, a za hiljadu ${x(huge.all_previous, huge[k])} puta.</li>
        <li><b>Zašto ne sa obe strane:</b> složenost po vremenu je ista, a za 20 boja i slučajne cene traje ${t(top.both_sides)}, uz dva dodatna niza. Kad cene opadaju, odnos je ${t(down.both_sides)} prema ${t(down[k])}.</li>
        <li><b>Šta donosi oblik bez grananja:</b> sa <code>if … else if</code> isto rešenje za 20 boja traje ${t(top.branches)}, a za tri boje ${t(three.branches)} prema ${t(three[k])}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses}</li></ul>`;
      },
      article: [
        ["Kako se dobija „najmanji osim mog“", `
          <table><thead><tr><th>rešenje</th><th>šta se spremi unapred</th><th>čitanja po kući</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>svi prethodni</td><td>ništa</td><td>k · (k − 1)</td><td>dva niza</td></tr>
          <tr><td>sa obe strane</td><td>najmanji od svakog mesta do kraja</td><td>oko 4k</td><td>dva niza</td></tr>
          <tr><td>dva najmanja</td><td>dva broja i jedna boja</td><td>k</td><td>ništa</td></tr></tbody></table>`],
        ["Odnos prema zadatku 256", `
          <p>U zadatku <a href="../leetcode_0256_paint_house/index.html#tri_zbira">Paint House</a> su tri zbira napisana kao tri promenljive, i to je za tri boje najbolje. Dva najmanja rade i tamo, ali ništa ne štede: od tri zbira se zaboravi samo jedan. Prednost raste sa brojem boja.</p>`],
        ["Gde se još javlja „svi osim jednog“", `
          <p>Najbolja ponuda bez sopstvene, najbrži server osim onog koji je upravo otkazao, najveći rezultat ostalih igrača: svuda su dovoljna dva najbolja i podatak ko drži prvo mesto. Ako može da ispadne do m njih, pamti se m + 1 najboljih.</p>`],
        ["Kada zapažanje prestaje da važi", `
          <ul><li><b>Prelaz ima svoju cenu za svaki par.</b> Tada se pregledaju svi prethodni, O(k²) po kući.</li>
          <li><b>Prelaz ima jednu istu kaznu.</b> Ostaje lako: ista boja uzima svoj stari zbir bez kazne, a svaka druga najmanji uvećan za nju. Drugi najmanji tada nije potreban, ali svi stari zbirovi jesu.</li>
          <li><b>Kuće su u krugu.</b> Prva i poslednja su tada susedi, pa se račun ponovi za svaku boju prve kuće.</li>
          <li><b>Treba i raspored.</b> Uz dva najmanja se za svaku kuću zapamti čiji su bili, pa se raspored pročita unazad. Memorija je tada O(n), a ne O(k · n).</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gruba sila.</b> Rasporeda ima k · (k − 1)<sup>n − 1</sup>. Razrađena je za tri boje u zadatku 256, i sa više boja je samo gora.</li>
          <li><b>Tabela u ulazu.</b> Zbirovi mogu da se upisuju preko cena, kao u istom zadatku. To menja gde se pamti, a ne kako se traži najmanji.</li>
          <li><b>Hip ili sortiranje zbirova.</b> Daje dva najmanja, ali uređuje i sve ostale, a oni nikome ne trebaju.</li>
          <li><b>Prvo najmanji cene, pa zbirovi.</b> Najmanji zbir jedne kuće može da se izdvoji i da se pamti samo razlika do drugog. Isti račun sa manjim brojevima; brzina je u probi bila slična.</li></ul>`],
      ],
    },
  });
})();
