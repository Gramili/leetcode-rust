// Climbing Stairs: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, tree, W } = LC;
  const C = W / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const num = (n) => n.toLocaleString("sr-Latn");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const stairs = (n) => `${n} ${plural(n, "stepenik", "stepenika", "stepenika")}`;
  const manners = (n) => `${num(n)} ${plural(n, "način", "načina", "načina")}`;
  const times = (n) => `${num(n)} ${plural(n, "put", "puta", "puta")}`;
  /** Broj načina za 0, 1, ..., n stepenika. */
  function ways(n) { const w = [1, 1]; while (w.length <= n) w.push(w.at(-1) + w.at(-2)); return w; }

  const counter = (t) => mark.text("count", 24, 26, t, { cls: "label", size: 13 });
  const box = (key, x, y, w, label, text, state, size = 18) => [mark.text("t" + key, x + w / 2, y - 9, label, { anchor: "middle", cls: "label", size: 13 }), mark.cell(key, x, y, w, 42, text, { state, size })];

  /** Stepenici 0..n kao polja; posle dvanaest prelaze u nov red. `look(i)` vraća { text, state } ili null. */
  const PER = 12;
  function spots(n, top, look) {
    const inRow = Math.min(n + 1, PER), P = inRow > 9 ? 61 : 72, S = P - 6, x0 = C - (inRow * P - 6) / 2, out = [];
    for (let i = 0; i <= n; i++) {
      const { text, state } = look(i), x = x0 + (i % PER) * P, y = top + Math.floor(i / PER) * 60, long = String(text).length;
      out.push(mark.text("i" + i, x + S / 2, y - 6, i, { anchor: "middle", cls: "label", size: 12 }));
      out.push(mark.cell("s" + i, x, y, S, 34, text, { state, size: long > 9 ? 8.5 : long > 7 ? 10 : long > 5 ? 12 : 16 }));
    }
    return out;
  }
  const rows = (n) => Math.ceil((n + 1) / PER);

  // ---------- zadatak ----------
  function listWays(n) {
    if (n === 0) return [[]];
    return [1, 2].filter((j) => j <= n).flatMap((last) => listWays(n - last).map((w) => [...w, last]));
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko različitih načina do vrha", height: 310,
    lead: "Stepenište ima <b>n</b> stepenika. U jednom skoku se prelazi jedan ili dva. Na koliko <b>različitih</b> načina može da se stigne do vrha?",
    frames({ n }) {
      const w = ways(n), f = [], all = n <= 5 ? listWays(n) : null, total = w[n];
      f.push({ n, all, shown: 0, on: [], say: `Treba se popeti uz ${stairs(n)}. Svaki skok je za jedan ili za dva, i način je određen <b>redosledom</b> skokova: 1 pa 2 nije isto što i 2 pa 1.` });
      if (all) all.forEach((way, i) => {
        let at = 0; const on = way.map((j) => (at += j));
        f.push({ n, all, shown: i + 1, now: i, on, say: `${i + 1}. način: ${way.join(" + ")}.${i === 0 ? " Samo pojedinačni skokovi, pa se staje na svaki stepenik." : way.every((j) => j === 2) ? " Samo dvostruki, što može jer je broj stepenika paran." : ""}` });
      });
      if (n > 1) f.push({ n, all, shown: total, split: true, on: [n - 1, n - 2], say: `Podeli ih po <b>poslednjem</b> skoku. Ako je bio za jedan, pre njega se stajalo na stepeniku ${n - 1}, a do njega ima ${manners(w[n - 1])}. Ako je bio za dva, stajalo se na stepeniku ${n - 2}, a do njega ima ${manners(w[n - 2])}.` });
      f.push({ n, all, shown: total, split: n > 1, ok: true, on: [n], answer: total, say: n > 1 ? `Nijedan način nije u obe grupe, i nijedan nije izostavljen. Zato je odgovor zbir: ${num(w[n - 1])} + ${num(w[n - 2])} = <b>${num(total)}</b>.` : "Za jedan stepenik postoji samo jedan način. Odgovor je <b>1</b>." });
      return f;
    },
    draw(f) {
      const { n } = f, w = 330 / n, h = Math.min(36, 220 / n), m = [mark.text("goal", 24, 28, `n = ${n}`, { size: 20, cls: "strong" })];
      for (let k = 1; k <= n; k++) m.push(mark.cell("st" + k, 24 + (k - 1) * w, 290 - k * h, Math.max(2, w - (n > 20 ? 1 : 3)), k * h, n <= 12 ? k : "", { size: 15, state: f.on.includes(k) ? (f.ok ? "found" : f.split ? (k === n - 1 ? "active" : "compare") : "active") : "idle" }));
      const v = ways(n);
      if (f.all) f.all.forEach((way, i) => {
        if (i >= f.shown) return;
        const ones = way.at(-1) === 1, y = 52 + i * 26;
        m.push(mark.text("w" + i, 410, y, way.join(" + "), { size: 17, cls: i === f.now ? "strong" : "" }));
        if (f.split) m.push(mark.text("g" + i, 610, y, ones ? `sa stepenika ${n - 1}` : `sa stepenika ${n - 2}`, { size: 13, cls: "label" }));
      });
      else if (f.split) m.push(...box("a", 400, 70, 320, `sa stepenika ${n - 1}`, num(v[n - 1]), "active"), ...box("b", 400, 142, 320, `sa stepenika ${n - 2}`, num(v[n - 2]), "compare"));
      if (f.ok) m.push(...(f.all ? [mark.text("sum", 410, 52 + f.all.length * 26 + 14, `ukupno: ${f.answer}`, { size: 18, cls: "strong" })] : box("c", 400, 214, 320, "ukupno", num(f.answer), "found")));
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Broj načina, a ne sami načini. To je bitna razlika: za 45 stepenika načina ima <b>1.836.311.903</b>, pa bi i samo ispisivanje trajalo satima. Broj može da se nađe bez nabrajanja.</p>
        <p>Redosled je bitan. Za tri stepenika su načini 1 + 1 + 1, 1 + 2 i 2 + 1, dakle tri, a ne dva.</p>`],
      ["Ograničenja", `
        <p>n je između 1 i <b>45</b>. Gornja granica nije slučajna: za 45 odgovor još staje u <code>i32</code>, a za 46 bi bio 2.971.215.073, što je preko najveće vrednosti od 2.147.483.647.</p>`],
      ["Ključna misao", `
        <p>Nabrajanje od prvog skoka vodi u šumu mogućnosti. Pitanje postaje lako kad se postavi sa kraja: <b>odakle je stiglo na poslednji stepenik?</b> Samo sa prethodnog ili sa onog pre njega. Svaki način pripada tačno jednoj od te dve grupe, pa važi</p>
        <pre>načini(n) = načini(n − 1) + načini(n − 2)</pre>
        <p>To su ${concept("fibonacijevi-brojevi", "Fibonačijevi brojevi")}, samo pomereni za jedno mesto: 1, 2, 3, 5, 8, 13…</p>`],
      ["Gde su zamke", `
        <ul><li><b>Dva polazna slučaja.</b> Pravilo gleda dva mesta unazad, pa mu trebaju dve poznate vrednosti. Za nula stepenika je odgovor 1, a ne 0: jedini način je ne skočiti.</li>
        <li><b>Isto pitanje mnogo puta.</b> Pravilo prepisano u rekurziju je tačno, a za n = 45 pravi preko tri milijarde poziva.</li>
        <li><b>Jedan korak previše.</b> Petlja koja unapred izračuna i sledeći stepenik za n = 45 prekorači <code>i32</code>, iako traženi odgovor staje.</li></ul>`],
      ["Šta ovaj zadatak uči", `
        <p>Ovo je najmanji primer ${concept("dinamicko-programiranje", "dinamičkog programiranja")}: odgovor se gradi od odgovora na manja pitanja. Četiri rešenja su četiri uobičajene stepenice: rekurzija, pamćenje, petlja bez tabele, pa skok preko pola puta odjednom.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  /** Stablo poziva, do zadate dubine. */
  function callTree(n, depth = 99) {
    let id = 0;
    const make = (k, d) => ({ id: id++, val: k, left: k > 1 && d ? make(k - 1, d - 1) : null, right: k > 1 && d ? make(k - 2, d - 1) : null });
    return make(n, depth);
  }
  const callCount = (k) => 2 * ways(Math.max(k, 1))[k] - 1;
  const FULL = 6;
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive", title: "Pravilo prepisano u kod", height: 400,
    time: "O(1,6ⁿ)", space: "O(n)",
    lead: "Broj načina za n je zbir odgovora za n − 1 i n − 2. Svaki poziv ta dva pitanja postavi iznova.",
    pro: "Kod je isti kao pravilo, pa se odmah vidi da je tačan", con: "Ista pitanja rešava ogroman broj puta, i za n = 45 je neupotrebljiva",
    why: [["Prednost", "Sav posao je u jednom uslovu i jednom zbiru."], ["Mana", "Za svaki novi stepenik poziva ima oko 1,6 puta više."]],
    frames({ n }) {
      const w = ways(n), f = [], SUM = "ways(n - 1) + ways(n - 2)";
      if (n > FULL) {
        const total = callCount(n);
        f.push({ n, cut: true, depth: 0, hl: [SUM], say: `Za ${stairs(n)} treba znati odgovore za ${n - 1} i za ${n - 2}.` });
        f.push({ n, cut: true, depth: 1, hl: [SUM], say: `Svaki od njih se opet deli na dva. Stepenik ${n - 2} se traži i iz n = ${n} i iz n = ${n - 1}, i oba puta se računa iz početka.` });
        f.push({ n, cut: true, depth: 3, same: n - 3, hl: [SUM], say: `U prva četiri nivoa se broj ${n - 3} pojavljuje već tri puta. Ispod svakog je koliko poziva ceo taj deo stabla pravi. Ostatak animacija ne crta, jer bi imao ${num(total)} ${plural(total, "polje", "polja", "polja")}.` });
        f.push({ n, cut: true, depth: 3, ok: true, calls: total, answer: w[n], hl: [SUM], say: `Odgovor je <b>${num(w[n])}</b>, posle ${num(total)} poziva.${n >= 35 ? " Na ovom računaru bi to trajalo sekundama." : ""} Različitih pitanja je samo ${n + 1}.` });
        return f;
      }
      const root = callTree(n), done = {}, open = new Set(), seen = {};
      let calls = 0;
      const snap = (o) => f.push({ n, done: { ...done }, open: [...open], calls, ...o });
      const run = (node) => {
        open.add(node.id); calls++;
        const k = node.val, again = seen[k] = (seen[k] ?? 0) + 1;
        if (k <= 1) {
          done[node.id] = 1;
          return snap({ now: node.id, hl: ["if n <= 1 {"], say: `n = ${k}: ${again === 1 ? (k === 1 ? "do prvog stepenika postoji jedan način, i rekurzija ovde staje." : "ne treba nijedan skok, a to je takođe <b>jedan</b> način, a ne nula.") : `odmah se vraća 1. Ovo je već ${again}. poziv za ${k}.`}` });
        }
        snap({ now: node.id, again: again > 1, hl: [SUM], say: again === 1 ? `Za n = ${k} treba ${k - 1} i ${k - 2}. Prvo se do kraja reši levi poziv.` : `Opet n = ${k}, i to ${again}. put. Odgovor je već jednom izračunat, ali ga niko nije zapisao, pa se ceo deo stabla ponavlja.` });
        run(node.left); run(node.right);
        done[node.id] = w[k];
        snap({ now: node.id, hl: [SUM], say: `n = ${k}: ${w[k - 1]} + ${w[k - 2]} = ${w[k]}.` });
      };
      run(root);
      const most = Object.entries(seen).filter(([k]) => k > 1).sort((a, b) => b[1] - a[1])[0];
      snap({ ok: true, same: most && most[1] > 1 ? +most[0] : null, answer: w[n], hl: [SUM], say: `Odgovor je <b>${w[n]}</b>. Poziva je bilo ${calls}, a različitih pitanja samo ${n + 1}.${most && most[1] > 1 ? ` Obeleženo je n = ${most[0]}, koje je računato ${times(most[1])}.` : ""}` });
      return f;
    },
    draw(f) {
      const m = [counter(f.cut ? (f.calls ? `poziva: ${num(f.calls)}` : "") : `poziva: ${f.calls}`)];
      if (f.cut) {
        m.push(...tree.marks(callTree(f.n, f.depth), { y: 70, dy: 84, size: 40, dx: 47, look: (k) => ({ sub: `${num(callCount(k.val)).length > 7 ? (callCount(k.val) / 1e6).toLocaleString("sr-Latn", { maximumFractionDigits: callCount(k.val) < 1e8 ? 1 : 0 }) + " mil." : num(callCount(k.val))}`, state: f.ok && k.id === 0 ? "found" : k.val === f.same ? "compare" : "idle" }) }));
      } else {
        const open = new Set(f.open);
        const place = { y: 56, dy: 66, size: f.n === FULL ? 28 : 34, dx: f.n === FULL ? 29 : 46, width: W - 50 };
        m.push(...tree.marks(callTree(f.n), { ...place, look: (k) => ({ size: 15, sub: f.done[k.id] ?? "", edge: open.has(k.id) ? "idle" : "dim", state: f.ok && k.id === 0 ? "found" : f.ok && k.val === f.same ? "compare" : k.id === f.now ? (f.again ? "compare" : "active") : f.done[k.id] ? "seen" : open.has(k.id) ? "idle" : "dim" }) }));
      }
      if (f.ok) m.push(mark.text("res", W - 24, 26, `odgovor: ${num(f.answer)}`, { anchor: "end", size: 16, cls: "strong" }));
      return m;
    },
    article: [
      ["Ideja", `<p>Pravilo sa scene zadatka se prepiše u funkciju: odgovor za n je zbir odgovora za n − 1 i n − 2. Kod ${concept("rekurzija", "rekurzije")} je dovoljno da funkcija ume da reši polazne slučajeve i da svaki poziv bude za manji broj.</p>`],
      ["Zašto je tačno", `
        <p>Poslednji skok je bio za jedan ili za dva. Te dve grupe nemaju ništa zajedničko, a zajedno pokrivaju sve načine, pa se brojevi saberu. Svaki poziv ima manje n od onog koji ga je pozvao, i zato se uvek stigne do 1 ili 0.</p>`],
      ["Zašto je sporo", `
        <p>U animaciji se vidi da se isti broj pojavljuje u više grana. Za n = 5 se n = 2 računa tri puta. Za n = 45 se isti taj mali slučaj računa stotinama miliona puta, uvek sa istim odgovorom.</p>
        <p>Zbirovi se na kraju svode na sabiranje jedinica: svaki list stabla vraća 1. Da bi se dobilo 1.836.311.903, mora da bude isto toliko listova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1,6ⁿ).</b> Broj poziva je 2 · načini(n) − 1, a Fibonačijevi brojevi rastu približno 1,618 puta po koraku. Taj broj je zlatni presek. Često se piše i O(2ⁿ), što je tačna, ali labavija granica.</p>
        <table><thead><tr><th>n</th><th>poziva</th></tr></thead><tbody>
        <tr><td>5</td><td>15</td></tr><tr><td>20</td><td>21.891</td></tr><tr><td>30</td><td>2.692.537</td></tr><tr><td>45</td><td>3.672.623.805</td></tr></tbody></table>
        <p><b>Memorija, O(n).</b> Pozivi čekaju jedan drugog na steku, ali istovremeno samo duž jedne grane.</p>`],
      ["Polazni slučajevi", `
        <p>Uslov je <code>n &lt;= 1</code>, pa pokriva i nulu i jedinicu. Da piše samo <code>n == 1</code>, poziv za 2 bi pitao i za 0, a on za −1, i rekurzija se nikad ne bi završila.</p>
        <p>Vrednost 1 za nula stepenika deluje neobično, ali je neophodna. Skok za dva pravo na drugi stepenik je jedan način, i broji se upravo preko nule.</p>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", title: "Svaki stepenik samo jednom", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Isto pravilo, ali se svaki odgovor zapiše u tabelu. Drugi put se samo pročita.",
    pro: "Spora rekurzija postaje brza uz jednu tabelu i jedan uslov", con: "Zauzima memoriju i stek, a svaki put joj trebaju samo dva poslednja broja",
    why: [["Prednost", "Način razmišljanja ostaje isti kao kod obične rekurzije."], ["Ključ", "Nula u tabeli znači „još ne znam“, jer pravi odgovor nikad nije nula."]],
    frames({ n }) {
      const w = ways(n), f = [], known = Array(n + 1).fill(0), asked = new Set(), ASK = "let total = ways(i - 1, known) + ways(i - 2, known);", READ = "return known[i];", WRITE = "known[i] = total;";
      let calls = 0;
      const snap = (o) => f.push({ n, known: [...known], asked: [...asked], calls, ...o });
      known[0] = 1; if (n) known[1] = 1;
      snap({ hl: ["known[0] = 1;", "known[1] = 1;"], say: `Tabela ima mesto za svaki stepenik. Za 0 i 1 je odgovor poznat unapred, a ostala polja su nula, što znači „još se ne zna“.` });
      const skip = (k) => n > 9 && k < n - 2 && k > 4;
      for (let k = n; k >= 2; k--) {
        asked.add(k); calls++;
        if (skip(k)) { if (k === 5) snap({ now: k, hl: [ASK], say: `Tako redom, sve do stepenika 5. Svi ovi pozivi su započeti i čekaju na steku.` }); continue; }
        snap({ now: k, hl: [ASK], say: k === n ? `Pita se za ${k}. Polje je prazno, pa treba prvo znati ${k - 1}.` : `Ni za ${k} se ne zna, pa se ide na ${k - 1}.${k === 2 ? " Njega tabela već ima." : ""}` });
      }
      if (n >= 2) calls++; // poziv za 1
      for (let k = 2; k <= n; k++) {
        known[k] = w[k]; calls++; // drugi poziv, za k - 2
        if (n > 9 && k > 4 && k < n - 1) { if (k === n - 2) snap({ now: k, from: [k - 1, k - 2], hl: [WRITE], say: `Isto se ponavlja za svako polje do ${k}: po jedno sabiranje i jedno čitanje iz tabele.` }); continue; }
        snap({ now: k, from: [k - 1, k - 2], hl: [WRITE, READ], say: `Za ${k}: broj za ${k - 1} je upravo stigao, a za ${k - 2} se <b>samo pročita</b> iz tabele. ${num(w[k - 1])} + ${num(w[k - 2])} = ${num(w[k])}.${k === 3 ? " Ovde bi obična rekurzija krenula ispočetka." : ""}` });
      }
      if (n < 2) calls = 1;
      snap({ ok: true, answer: w[n], hl: ["ways(n, &mut known)"], say: `Odgovor je <b>${num(w[n])}</b>. ${n > 1 ? `Poziva je bilo ${calls}, umesto ${num(callCount(n))}.` : "Pročitan je odmah, bez ijednog sabiranja."}` });
      return f;
    },
    draw(f) {
      const asked = new Set(f.asked), top = rows(f.n) > 2 ? 62 : 120;
      return [counter(`poziva: ${f.calls}`), ...spots(f.n, top, (i) => ({ text: f.known[i] ? num(f.known[i]).replaceAll(".", f.known[i] > 9999 ? "" : ".") : asked.has(i) ? "?" : "0", state: f.ok && i === f.n ? "found" : i === f.now ? "active" : f.from?.includes(i) ? "compare" : f.known[i] ? "seen" : asked.has(i) ? "idle" : "ghost" })),
        mark.text("lg", C, rows(f.n) > 2 ? 292 : 120 + rows(f.n) * 60 + 30, "known[i]: broj načina za i stepenika", { anchor: "middle", cls: "label", size: 13 })];
    },
    article: [
      ["Ideja", `
        <p>Različitih pitanja ima samo n + 1, a obična rekurzija ih postavi na milijarde. Dovoljno je da se svaki odgovor zapiše čim se sazna. To je ${concept("memoizacija", "memoizacija")}: pre računanja pogledaj u tabelu, posle računanja upiši u nju.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo je ostalo isto, a odgovor zavisi samo od broja stepenika. Zato zapisana vrednost važi ma odakle pitanje stiglo. Da funkcija zavisi i od nečega što se usput menja, ovakvo pamćenje bi davalo pogrešne odgovore.</p>`],
      ["Kako teče računanje", `
        <p>Prvi pozivi se spuštaju pravo od n do 2, jer se uvek prvo pita za n − 1. Tek u povratku se polja popunjavaju, i to od manjih ka većim. Drugo pitanje, za n − 2, tada uvek zatekne gotov odgovor.</p>
        <p>Na kraju se, dakle, tabela popuni istim redom kao da je pisana običnom petljom. To je dobar znak da rekurzija ovde i nije potrebna.</p>`],
      ["Nula kao „ne znam“", `
        <p>Uobičajen izbor za ovakvu tabelu je <code>Vec&lt;Option&lt;i32&gt;&gt;</code>. Ovde je dovoljna i obična nula, jer je pravi odgovor uvek bar 1. Kad nula može da bude i odgovor, ta prečica je greška: zapamćena nula bi izgledala kao nerešeno pitanje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svako polje se izračuna jednom, a uz njega ide još najviše jedno čitanje. Za n = 45 je to 89 poziva, umesto 3,7 milijardi.</p>
        <p><b>Memorija, O(n).</b> Tabela sa n + 1 brojem, i još isto toliko poziva na steku. Zauzimanje tabele je na malim brojevima skuplje od celog računa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Unutrašnja funkcija dobija tabelu kao <code>&amp;mut [i32]</code>, dakle kao ${concept("isecak", "isečak")}. Ne može sama da vidi promenljive spoljašnje funkcije.</li>
        <li>Tabela ima bar dva mesta: <code>n.max(1) + 1</code>. Inače bi upis u <code>known[1]</code> prekinuo program kad bi se pitalo za nula stepenika.</li>
        <li>Zbir je sačuvan u <code>total</code> pre upisa, jer bi <code>known[i] = ways(…, known)</code> tabelu pozajmljivalo dvaput u istom redu.</li></ul>`],
    ],
  };

  // ---------- 3. dve promenljive ----------
  const two = {
    id: "dve", tab: "3. Dve promenljive", name: "Dve promenljive", file: "two_variables", title: "Penji se i pamti samo poslednja dva", height: 340, best: true, technique: ["Dynamic programming"],
    time: "O(n)", space: "O(1)",
    lead: "Kreni od dna. Za sledeći stepenik su potrebna samo prethodna dva broja, pa tabela nije potrebna.",
    pro: "Najjednostavnije i bez dodatne memorije; najviše 44 sabiranja", con: "Za ogromno n, po nekom modulu, bilo bi sporije od stepenovanja matrice",
    why: [["Zašto je izabrano", "Za n do 45 nijedno drugo rešenje nije osetno brže, a ovo je najkraće."], ["Zamka", "Jedan korak petlje previše računa stepenik 46, koji ne staje u <code>i32</code>."]],
    frames({ n }) {
      const w = ways(n), f = [], STEP = "(below, here) = (here, below + here);", LOOP = "for _ in 1..n {";
      const snap = (o) => f.push({ n, ...o });
      snap({ at: 1, hl: ["let (mut below, mut here) = (1, 1);"], say: "Stojimo na prvom stepeniku. Za njega postoji jedan način, a i za nulti, sa kog se kreće. Ta dva broja su sve što se pamti." });
      for (let k = 2; k <= n; k++) {
        if (n > 12 && k > 5 && k < n - 1) { if (k === 6) snap({ at: n - 2, jump: true, hl: [LOOP, STEP], say: `Isti korak se ponavlja do stepenika ${n - 2}. Svaki put po jedno sabiranje.` }); continue; }
        snap({ at: k, hl: [STEP], say: `Na ${k}. stepenik se stiže sa ${k - 1}. (${num(w[k - 1])}) ili sa ${k - 2}. (${num(w[k - 2])}): ${num(w[k - 1])} + ${num(w[k - 2])} = ${num(w[k])}.${k === 2 ? " Novi broj postaje <code>here</code>, a dosadašnji <code>here</code> postaje <code>below</code>." : k === 3 ? " Broj za stepenik 0 više nikome ne treba, pa se zaboravlja." : ""}` });
      }
      snap({ at: n, ok: true, answer: w[n], hl: ["pub fn climb_stairs"], say: `Odgovor je <b>${num(w[n])}</b>, posle ${n - 1} ${plural(n - 1, "sabiranja", "sabiranja", "sabiranja")}.${n === 45 ? " Petlja ovde mora da stane: sledeći zbir bi bio 2.971.215.073, a to ne staje u <code>i32</code>." : ""}` });
      return f;
    },
    draw(f) {
      const w = ways(f.n), top = rows(f.n) > 2 ? 52 : 104, y = top + rows(f.n) * 60 + (rows(f.n) > 2 ? 4 : 34);
      return [...spots(f.n, top, (i) => ({ text: i <= f.at ? num(w[i]).replaceAll(".", w[i] > 9999 ? "" : ".") : "", state: i > f.at ? "ghost" : i === f.at ? (f.ok ? "found" : "active") : i === f.at - 1 ? "compare" : "dim" })),
        ...box("below", C - 210, y, 200, "below", num(w[f.at - 1]), "compare"), ...box("here", C + 10, y, 200, "here", num(w[f.at]), f.ok ? "found" : "active")];
    },
    article: [
      ["Ideja", `
        <p>Rekurzija kreće od vrha i pita naniže. Petlja radi obrnuto: kreće odozdo i svaki odgovor izračuna pre nego što zatreba. Za stepenik k su potrebni samo k − 1 i k − 2, pa svi stariji brojevi mogu da se zaborave. Umesto tabele ostaju dve promenljive.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka važi: ako stojimo na stepeniku k, u <code>here</code> je broj načina za k, a u <code>below</code> za k − 1. Zbir je broj načina za k + 1. Posle zamene opet važi isto, samo za stepenik više.</p>
        <p>Na početku je k = 1, a koraka ima n − 1, pa je na kraju k = n.</p>`],
      ["Korak previše", `
        <p>Uobičajena verzija kreće od nultog stepenika, radi <b>n</b> koraka i vraća manju od dve promenljive:</p>
        <pre>let (mut here, mut next) = (1, 1);
for _ in 0..n { (here, next) = (next, here + next); }
here</pre>
        <p>Izgleda lepše, jer joj n = 0 nije poseban slučaj. Ali ona uvek izračuna i stepenik posle traženog. Za n = 45 je to 2.971.215.073, što ne staje u <code>i32</code>. Uz proveru prekoračenja se program prekine, iako je odgovor koji bi vratio ispravan. Upravo to se i desilo u prvoj verziji ovog rešenja, a uhvatio ga je test za svako dozvoljeno n.</p>
        <p>Zato petlja ovde kreće od 1 i vraća veću promenljivu: ništa što ne treba se ne računa.</p>`],
      ["Od tabele do dve promenljive", `
        <p>Ovo je najčešća ušteda u ${concept("dinamicko-programiranje", "dinamičkom programiranju")}. Prvo napiši rešenje sa celom tabelom. Zatim pogledaj koliko daleko unazad pravilo stvarno gleda, i sačuvaj samo toliko. Kod niza su to dve vrednosti, a kod matrice obično jedan ili dva reda.</p>
        <p>Cena je što se put više ne može rekonstruisati. Ako bi trebalo reći i koji su načini, tabela bi bila potrebna.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedno sabiranje po stepeniku, dakle najviše 44. Sabiranje je najbrža operacija koju procesor ima, pa je to desetak nanosekundi.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(below, here) = (here, below + here);</code> dodeljuje obe vrednosti odjednom. Cela desna strana se izračuna pre upisa, pa pomoćna promenljiva nije potrebna.</li>
        <li>Opseg <code>1..n</code> je za n = 1 prazan. Petlja se tada ne izvrši i vraća se 1.</li>
        <li><code>_</code> umesto imena kaže da redni broj koraka nije bitan.</li></ul>`],
    ],
  };

  // ---------- 4. matrica ----------
  const matrix = {
    id: "matrica", tab: "4. Stepen matrice", name: "Stepenovanje matrice", file: "matrix_power", title: "Sa stepenika k pravo na 2k", height: 350,
    time: "O(log n)", space: "O(1)",
    lead: "Jedan korak naviše je množenje malom matricom, a n koraka je njen n-ti stepen. Stepen se gradi kvadriranjem, po bitovima broja n.",
    pro: "Najbolja složenost: za n od milijardu je dovoljno 30 krugova", con: "Za n do 45 ne donosi ništa, a teže se objašnjava i proverava",
    why: [["Prednost", "Broj krugova je broj bitova, a ne broj stepenika."], ["Ključ", "Matrica je simetrična, pa je dovoljno pamtiti dva broja umesto četiri."]],
    frames({ n }) {
      const fib = [0, 1]; while (fib.length < n + 3) fib.push(fib.at(-1) + fib.at(-2));
      const text = n.toString(2), f = []; let k = 0;
      const snap = (o) => f.push({ n, text, k, low: fib[k], high: fib[k + 1], ...o });
      const DBL = "let double = low * (2 * high - low);", DBN = "let double_next = low * low + high * high;";
      snap({ bit: -1, hl: ["let (mut low, mut high) = (0, 1);"], say: `Broj ${n} je binarno ${text}. Čita se od najvišeg bita. Na početku je k = 0: matrica na nulti stepen je jedinična, a u njoj su F(0) = 0 i F(1) = 1.` });
      [...text].forEach((b, i) => {
        const low = fib[k], high = fib[k + 1], was = k;
        k *= 2;
        snap({ bit: i, phase: "square", hl: [DBL, DBN], say: was === 0
          ? "Kvadrat jedinične matrice je opet jedinična: 2 · 0 = 0."
          : `Kvadrat matrice: sa k = ${was} se odmah prelazi na <b>${k}</b>. F(${k}) = ${num(low)} · (2 · ${num(high)} − ${num(low)}) = ${num(fib[k])}, a F(${k + 1}) = ${num(low)}² + ${num(high)}² = ${num(fib[k + 1])}.` });
        if (b === "1") k++;
        snap({ bit: i, phase: "bit", one: b === "1", hl: [b === "1" ? "(double_next, double + double_next)" : "(double, double_next)"], say: b === "1"
          ? `Bit je <b>1</b>, pa treba još jedan korak: k = ${k}. To je obično Fibonačijevo sabiranje, ${num(fib[k - 1])} + ${num(fib[k])} = ${num(fib[k + 1])}.`
          : `Bit je <b>0</b>, pa se ostaje na k = ${k}.` });
      });
      snap({ bit: text.length, ok: true, answer: fib[n + 1], hl: ["pub fn climb_stairs"], say: `Svi bitovi su pročitani i k = ${n}. Broj načina za ${stairs(n)} je F(${n + 1}) = <b>${num(fib[n + 1])}</b>, posle ${text.length} ${plural(text.length, "kruga", "kruga", "krugova")}.` });
      return f;
    },
    draw(f) {
      const m = [mark.text("bl", C, 34, `bitovi broja n = ${f.n}`, { anchor: "middle", cls: "label", size: 13 })], bw = 48, x0 = C - (f.text.length * bw - 8) / 2;
      [...f.text].forEach((b, i) => m.push(mark.cell("b" + i, x0 + i * bw, 44, 40, 40, b, { state: i === f.bit ? (f.phase === "bit" ? (f.one ? "active" : "compare") : "active") : i < f.bit ? "seen" : "idle" })));
      const CW = 140, X = 60, Y = 150, st = f.ok ? "seen" : "active";
      m.push(mark.text("mt", X + CW, Y - 22, `matrica na ${f.k}. stepen`, { anchor: "middle", cls: "label", size: 14 }));
      const cells = [[`F(${f.k + 1})`, f.high, f.ok ? "found" : st], [`F(${f.k})`, f.low, st], [`F(${f.k})`, f.low, "seen"], [f.k ? `F(${f.k - 1})` : "F(1) − F(0)", f.high - f.low, "seen"]];
      cells.forEach(([label, v, state], i) => m.push(mark.cell("m" + i, X + (i % 2) * CW, Y + (i >> 1) * 76, CW - 6, 44, num(v), { state, sub: label, size: v > 99999999 ? 15 : 17 })));
      m.push(...box("k", 420, Y, 280, "stepenik k", f.k, f.phase ? "active" : "idle"));
      m.push(...box("low", 420, Y + 82, 135, "low = F(k)", num(f.low), "idle", f.high > 99999999 ? 14 : 16), ...box("high", 565, Y + 82, 135, "high = F(k + 1)", num(f.high), f.ok ? "found" : "idle", f.high > 99999999 ? 14 : 16));
      m.push(mark.text("ph", 560, Y + 162, f.ok ? `odgovor: ${num(f.answer)}` : f.phase === "square" ? "kvadriranje: k → 2k" : f.phase ? (f.one ? "još jedan korak: k → k + 1" : "bit je 0: k ostaje") : "", { anchor: "middle", size: 16 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Jedan korak prethodnog rešenja od para (here, below) pravi par (here + below, here). To je množenje matricom</p>
        <pre>| 1 1 |
| 1 0 |</pre>
        <p>Posle n koraka je to množenje njenim n-tim stepenom. A stepen ne mora da se računa korak po korak: ${concept("brzo-stepenovanje", "brzo stepenovanje")} ga dobija kvadriranjem, za onoliko krugova koliko n ima bitova. Više o tome je na stranici ${concept("stepenovanje-matrice", "Stepenovanje matrice")}.</p>`],
      ["Od četiri broja do dva", `
        <p>U k-tom stepenu su samo Fibonačijevi brojevi:</p>
        <pre>| F(k+1)  F(k)   |
| F(k)    F(k−1) |</pre>
        <p>Dva polja su ista, a četvrto je razlika prva dva. Zato kod pamti samo <code>low</code> = F(k) i <code>high</code> = F(k + 1). Kad se takva matrica pomnoži sama sa sobom, polja rezultata daju</p>
        <pre>F(2k)     = F(k) · (2 · F(k+1) − F(k))
F(2k + 1) = F(k)² + F(k+1)²</pre>
        <p>To su tri množenja umesto osam.</p>`],
      ["Zašto se čita od najvišeg bita", `
        <p>Posle svakog kruga je k broj koji čine do tada pročitani bitovi. Nov bit znači: udvostruči k, pa dodaj taj bit. Za 13, binarno 1101, k ide redom 1, 3, 6, 13.</p>
        <p>Prednost ovog smera je što je „dodaj jedan“ samo jedno sabiranje, isto kao korak u prethodnom rešenju. Kad se čita od najnižeg bita, treba čuvati dve matrice i množiti ih međusobno.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku važi: <code>low</code> je F(k), a <code>high</code> je F(k + 1). Kvadriranje to održava za 2k, a dodatni korak za 2k + 1. Na kraju je k = n. Broj načina za n stepenika je F(n + 1), pa se vraća <code>high</code>.</p>`],
      ["Prekoračenje", `
        <p>Za n = 45 je najveći izračunat broj F(46) = 1.836.311.903, a to je baš odgovor. Razlika <code>2 * high - low</code> je manja od njega, pa nijedan međurezultat ne izlazi iz <code>i32</code>. Testovi rade sa uključenom proverom prekoračenja i prolaze za svako n od 1 do 45.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Za n = 45 ima 6 krugova, sa po tri množenja i nekoliko sabiranja. To je otprilike isti posao kao 44 sabiranja, pa dobitka nema. Razlika se pokaže tek kod mnogo većih n.</p>
        <p><b>Memorija, O(1).</b></p>
        <p>A za veća n rezultat više ne staje ni u <code>i64</code>: već F(93) je prevelik. Zato se ovaj postupak sreće u zadacima koji traže samo ostatak pri deljenju, na primer sa 1.000.000.007.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("leading-zeros-i-ilog2", "<code>n.ilog2()</code>")} je položaj najvišeg bita. Opseg <code>(0..=n.ilog2()).rev()</code> zato prolazi kroz sve bitove, od najvišeg.</li>
        <li><code>n &gt;&gt; place &amp; 1</code> prvo pomera, pa uzima poslednji bit: ${concept("pomeranje-bitova", "pomeranje")} ima prednost nad <code>&amp;</code>.</li>
        <li><code>if</code> ovde vraća par, koji se odmah raspakuje u dve promenljive.</li></ul>`],
    ],
  };

  LC.start({
    number: 70, title: "Climbing Stairs", difficulty: "Lako", url: "https://leetcode.com/problems/climbing-stairs/",
    meta: {
      date: "2026-12-13", card: "samo vežba: Fibonačijev niz, dobar samo kao prvi primer", summary: "Na koliko načina se može popeti uz n stepenika, skokovima od jednog ili dva.",
      topics: ["Fibonacci numbers", "Math", "Recursion"],
      techniques: ["Fast exponentiation", "Dynamic programming", "Brute force", "Memoization", "Recursion", "Matrix exponentiation", "Doubling"],
      structures: ["Matrix", "Vec"],
      rust: ["Slice", "leading_zeros and ilog2", "Bit shifts", "rev"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "Pet stepenika", values: { n: "5" } },
        { label: "LeetCode 1", values: { n: "2" } },
        { label: "LeetCode 2", values: { n: "3" } },
        { label: "Šest stepenika", values: { n: "6" } },
        { label: "Jedan stepenik", values: { n: "1" } },
        { label: "Deset stepenika", values: { n: "10" } },
        { label: "Trideset stepenika", values: { n: "30" } },
        { label: "Najveće n", values: { n: "45" } },
      ],
      parse(v) {
        const s = v.n.trim();
        if (!/^\d+$/.test(s)) throw new Error("n: potreban je ceo broj.");
        const n = Number(s);
        if (n < 1 || n > 45) throw new Error("n mora da bude od 1 do 45. Za 46 odgovor više ne staje u i32.");
        return { n };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 45) }),
      // Nezavisno od pravila sa scene: ako je dvojki t, bira se koji od n - t skokova su dvojke.
      valid({ n }, v) {
        let sum = 0;
        for (let t = 0; 2 * t <= n; t++) { let c = 1; for (let i = 1; i <= t; i++) c = (c * (n - 2 * t + i)) / i; sum += Math.round(c); }
        return v === sum;
      },
    },
    scenes: [task, recursive, memo, two, matrix],
    compare: {
      nLabel: "broj stepenika", race: [10, 20, 30],
      layouts: [["mixed", "svaki poziv drugo n"], ["same", "uvek isto n"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. U prvom rasporedu je n u svakom pozivu nasumično, od 4n / 5 do n, pa procesor ne može da nauči broj krugova napamet. U drugom je uvek isto. Obična rekurzija nije merena preko 30, jer bi jedan poziv za n = 45 trajao sekundama.",
      verdictTitle: "Izabrano: dve promenljive",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v)), ratio = (a, b) => num(Math.round((a / b) * 10) / 10);
        const g = at("mixed", 45), s = at("same", 45), t = at("mixed", 30), rec = at("same", 30);
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.filter((r) => r.two_variables > r.matrix_power * 1.03).map((r) => ({ ...r, l })));
        const worst = lost.sort((a, b) => b.two_variables / b.matrix_power - a.two_variables / a.matrix_power)[0];
        return `<p>Za najveće dozvoljeno n = 45 traje ${round(g.two_variables)} ns, ne zauzima memoriju i ima jednu petlju sa jednim sabiranjem. Složenost mu nije najbolja: stepenovanje matrice je O(log n). Ali n ovde ne može da pređe 45, i u tom opsegu ta prednost ne stigne da se pokaže.</p>
        <ul><li><b>Zašto ne stepenovanje matrice:</b> za n = 45 traje ${round(g.matrix_power)} ns kad je n svaki put drugo, a ${round(s.matrix_power)} prema ${round(s.two_variables)} ns kad je isto. Dakle, približno jednako brzo, a traži izvođenje dve formule. Kad bi n smelo da bude milion ili milijarda, izbor bi bio obrnut.</li>
        <li><b>Zašto ne pamćenje:</b> ista složenost, ali za n = 45 traje ${round(g.memo)} ns, ${ratio(g.memo, g.two_variables)} puta duže. Cenu prave zauzimanje tabele i pozivi funkcije.</li>
        <li><b>Zašto ne obična rekurzija:</b> za n = 30 traje ${round(rec.recursive / 1e6)} ms, a za svaki novi stepenik 1,6 puta više. Dve promenljive isto urade za ${round(t.two_variables)} ns.</li>
        <li><b>Gde izabrano gubi:</b> ${worst ? `najviše ${Math.round((worst.two_variables / worst.matrix_power - 1) * 100)} %, i to za n oko ${worst.n}: ${round(worst.two_variables)} prema ${round(worst.matrix_power)} ns kod stepenovanja matrice. To je razlika od oko nanosekunde.` : "na izmerenim veličinama nigde osetno."}</li></ul>`;
      },
      article: [
        ["Zašto bolja složenost nije presudila", `
          <p>Na ovim stranicama prednost inače ima rešenje sa boljom složenošću. Ona govori šta se dešava kad n raste bez granice, a ovde granica postoji i vrlo je niska. Za n = 45 je 44 sabiranja prema 6 krugova sa po tri množenja i grananjem. To je otprilike isti posao.</p>
          <p>Zato odlučuju sledeća pravila: vreme je približno isto, pa pobeđuje jednostavnije. Da zadatak traži ostatak pri deljenju za n do milijarde, dve promenljive bi radile oko sekunde, a matrica trideset krugova.</p>`],
        ["Kako se rešenja nadovezuju", `
          <ol><li><b>Rekurzija</b> je samo pravilo: načini(n) = načini(n − 1) + načini(n − 2).</li>
          <li><b>Pamćenje</b> primećuje da se pitanja ponavljaju, i svako reši jednom.</li>
          <li><b>Dve promenljive</b> primećuju da se tabela popunjava redom i da se čitaju samo poslednja dva polja.</li>
          <li><b>Stepen matrice</b> primećuje da je svaki korak isti, pa se mnogo jednakih koraka spoji u jedan.</li></ol>
          <p>Prva tri koraka su obrazac za skoro svaki zadatak iz ${concept("dinamicko-programiranje", "dinamičkog programiranja")}. Četvrti je moguć samo kad pravilo ne zavisi od mesta na kom smo.</p>`],
        ["Kako rastu", `
          <p>Na grafikonu se obična rekurzija odvaja već posle desetak stepenika. Ose su logaritamske, a ona ipak ide sve strmije, i to je prepoznatljiv znak eksponencijalnog rasta. Ostale tri linije su skoro vodoravne. Pamćenje je iznad druge dve zbog zauzimanja memorije, koje se plaća i za najmanje n.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Kad tek tražiš pravilo:</b> obična rekurzija. Za male n je dobra i kao provera ostalih.</li>
          <li><b>Kad redosled računanja nije očigledan:</b> pamćenje.</li>
          <li><b>Kad je pravilo „iz poslednjih nekoliko“:</b> dve promenljive, ili onoliko koliko pravilo gleda unazad.</li>
          <li><b>Kad je n ogromno, a traži se ostatak:</b> stepenovanje matrice.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela popunjena petljom.</b> To su dve promenljive koje nisu zaboravile stare brojeve: isto vreme, a više memorije.</li>
          <li><b>Formula sa zlatnim presekom,</b> F(n) = φⁿ / √5, zaokruženo. Lepa je, ali radi sa decimalnim brojevima. Za n do 45 bi bila tačna, a oko sedamdesetog člana ${concept("f64", "f64")} počinje da greši, i to bez ikakvog upozorenja. Stepen φⁿ se uz to i sam računa u O(log n) množenja.</li>
          <li><b>Zbir kombinacija.</b> Ako je dvostrukih skokova t, bira se koji su po redu među n − t skokova. Tačno je, ali traži množenje i deljenje za svako t. Ovde služi kao nezavisna provera, i u testovima i na stranici.</li>
          <li><b>Gotova tabela od 45 brojeva.</b> Najbrže moguće, ali ne pokazuje ništa i radi samo zato što je n ograničeno.</li>
          <li><b>Cele matrice 2 × 2.</b> Ista ideja kao četvrto rešenje, sa osam množenja po kvadriranju umesto tri. Taj oblik je prikazan na stranici ${concept("stepenovanje-matrice", "Stepenovanje matrice")}, jer je opštiji.</li></ul>`],
      ],
    },
  });
})();
