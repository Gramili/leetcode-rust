// Next Permutation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 60, GAP = 14;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const arr = (a) => code(`[${a.join(", ")}]`);
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const num = (n) => n.toLocaleString("sr-Latn");
  const less = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };

  // ---------- zajedničko ----------
  const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
  const tally = (a) => { const m = new Map(); for (const x of a) m.set(x, (m.get(x) ?? 0) + 1); return m; };
  /** Koliko različitih redosleda imaju dati brojevi. */
  const orders = (a) => [...tally(a).values()].reduce((r, c) => r / factorial(c), factorial(a.length));
  /** Redni broj redosleda, od nule: koliko ih je pre njega po rečničkom poretku. */
  const rank = (a) => {
    const rest = [...a]; let r = 0;
    for (const x of a) {
      for (const v of new Set(rest)) if (v < x) { const without = [...rest]; without.splice(without.indexOf(v), 1); r += orders(without); }
      rest.splice(rest.indexOf(x), 1);
    }
    return r;
  };
  /** Mesto posle kog stoji veći broj, gledano zdesna; -1 ako takvog nema. */
  const pivotOf = (a) => { for (let i = a.length - 2; i >= 0; i--) if (a[i] < a[i + 1]) return i; return -1; };
  const successor = (nums) => {
    const a = [...nums], i = pivotOf(a);
    if (i < 0) return a.reverse();
    let j = a.length - 1; while (a[j] <= a[i]) j--;
    [a[i], a[j]] = [a[j], a[i]];
    return [...a.slice(0, i + 1), ...a.slice(i + 1).reverse()];
  };

  const counter = (text) => mark.text("count", 24, 32, text, { cls: "label", size: 15 });
  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Brojevi sa stalnim identitetom: kad promene mesto, vidi se kako putuju. */
  const start = (nums) => nums.map((v, id) => ({ v, id }));
  const row = (d, y, state) => d.map((e, i) => mark.cell("a" + e.id, left(i, d.length), y, S, S, e.v, { sub: i, size: 23, state: state(i, e) }));
  const below = (key, i, n, y, state = "active", text = key) => mark.pointer(key, mid(i, n), y, text, { state });
  /** Crta ispod dela niza, sa natpisom. */
  const span = (key, a, b, n, y, text, state = "seen") => [mark.link("s" + key, left(a, n), y, left(b, n) + S, y, { state }), mark.text("t" + key, (left(a, n) + left(b, n) + S) / 2, y + 22, text, { anchor: "middle", cls: "label", size: 15 })];
  const values = (d) => d.map((e) => e.v);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 320,
    lead: "Isti brojevi mogu da se poređaju na više načina. Ti redosledi se slažu kao reči u rečniku. Preuredi niz u <b>sledeći</b> po tom poretku, u istom nizu.",
    frames({ nums }) {
      const total = orders(nums), r = rank(nums), next = successor(nums), wrap = r === total - 1, f = [];
      let same = 0; while (same < nums.length && nums[same] === next[same]) same++;
      f.push({ say: `Brojevi iz niza ${arr(nums)} mogu da se poređaju na ${num(total)} ${plural(total, "različit način", "različita načina", "različitih načina")}. Svaki takav redosled se zove <b>permutacija</b>.` });
      f.push({ rank: r, total, say: `Kad se svi redosledi slože kao reči u rečniku, ovaj je ${num(r + 1)}. po redu. Poredi se prvi broj, pa ako je isti drugi, i tako dalje. Traži se onaj koji dolazi odmah posle njega.` });
      if (wrap) f.push({ rank: r, total, next, answer: next, say: `${total === 1 ? "Svi brojevi su isti, pa postoji samo jedan redosled. On je i prvi i poslednji, i niz ostaje kakav jeste." : `To je poslednji redosled, i većeg nema. Zadatak kaže da se tada vrati prvi: brojevi od najmanjeg ka najvećem, ${arr(next)}.`}` });
      else f.push({ rank: r, total, next, same, answer: next, say: `Sledeći je ${arr(next)}. ${same === 1 ? "Prvo mesto je isto. " : same ? `Prva ${same} mesta su ista. `.replace(/^Prva (?=[5-9])(.*) su ista/, "Prvih $1 je isto") : ""}Na mestu ${same} je umesto ${nums[same]} sada ${next[same]}, a brojevi iza njega stoje najmanje što mogu. Između ova dva redosleda ne može da stane nijedan treći.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.total ? `${num(f.rank + 1)}. od ${num(f.total)}` : `brojeva: ${n}`), label("l1", 66, "sada")];
      m.push(...nums.map((v, i) => mark.cell("a" + i, left(i, n), 74, S, S, v, { sub: i, size: 23, state: f.next && f.same != null ? (i < f.same ? "seen" : i === f.same ? "compare" : "idle") : "idle" })));
      if (f.next) m.push(label("l2", 196, "sledeći"), ...f.next.map((v, i) => mark.cell("b" + i, left(i, n), 204, S, S, v, { sub: i, size: 23, state: f.same != null && i < f.same ? "seen" : "found" })));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli spisak svih mogućih redosleda istih brojeva, složen kao rečnik. Dobiješ jedan red iz tog spiska, a treba da ga zameniš redom ispod njega. Ako si na dnu, vraćaš se na vrh.</p>
        <p>Za brojeve 1, 2, 3 spisak izgleda ovako:</p>
        <pre>[1, 2, 3]
[1, 3, 2]
[2, 1, 3]
[2, 3, 1]
[3, 1, 2]
[3, 2, 1]   posle ovog opet [1, 2, 3]</pre>
        <p>Više o samim redosledima je na stranici <a href="../../concepts/permutacije.html">Permutacije</a>, a o poređenju na stranici <a href="../../concepts/leksikografski-poredak.html">Leksikografski poredak</a>.</p>`],
      ["Zašto sledeći najčešće liči na sadašnji", `
        <p>Broj 1299 i broj koji dolazi posle njega, 1300, razlikuju se na tri mesta. Broj 1234 i njegov sledeći razlikuju se samo na jednom. Isto je i ovde: menja se kraj niza, a početak ostaje dok god može.</p>
        <p>Sva brza rešenja polaze od toga. Pitanje je samo koliki deo kraja mora da se promeni.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz ima od 1 do 100 brojeva.</b> Spisak svih redosleda za 100 različitih brojeva ima 158 cifara, pa pravljenje spiska otpada.</li>
        <li><b>Brojevi su od 0 do 100 i smeju da se ponavljaju.</b> Dva redosleda koja se razlikuju samo po tome koja je koja od dve jednake trojke, jesu isti redosled.</li>
        <li><b>Menja se sam niz</b>, uz stalnu količinu dodatne memorije. Funkcija ne vraća ništa.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Poslednji redosled.</b> Ceo niz opada i nema šta da poraste. Rezultat tada nije greška, nego sortiran niz.</li>
        <li><b>Jednaki brojevi.</b> Broj mora da se zameni <b>strogo većim</b>. Zamena sa jednakim ne menja ništa, pa bi se vratio isti redosled.</li>
        <li><b>Neuređen kraj.</b> Kad jedno mesto poraste, sve iza njega treba da bude što manje. Ko to preskoči, dobije veći redosled, ali ne prvi veći.</li></ul>`],
    ],
  };

  // ---------- 1. svi redosledi ----------
  const all = {
    id: "svi_redosledi", tab: "1. Svi redosledi", name: "Svi redosledi", file: "all_orders", title: "Napravi sve redoslede i zapamti najbolji", height: 340,
    time: "O(n · n!)", space: "O(n)",
    lead: "Isprobaju se svi redosledi. Od onih koji su veći od polaznog pamti se najmanji. Ako takvog nema, niz se sortira.",
    pro: "Doslovno prevodi zadatak u kod, pa je dobra provera za ostala rešenja", con: "Već za dvanaest brojeva ima pola milijarde redosleda",
    why: [["Prednost", "Ne traži nikakav uvid u to kako sledeći redosled izgleda."], ["Mana", "Za 100 brojeva ne bi završio nikada, a zadatak toliko dozvoljava."]],
    frames({ nums }) {
      const f = [], d = start(nums), total = factorial(nums.length);
      let seen = 0, best = null, improved = 0, skipped = 0;
      const snap = (o) => f.push({ d: [...d], seen, total, best: best && [...best], ...o });
      snap({ hl: ["visit(&mut nums.clone(), 0, nums, &mut best)"], say: `Na kopiji niza se redom prave svi redosledi. Za ${nums.length} ${plural(nums.length, "broj", "broja", "brojeva")} ih je ${num(total)}, jer se jednaki brojevi ovde broje kao različiti.` });
      const visit = (from) => {
        if (from === d.length) {
          seen++;
          const now = values(d), larger = less(nums, now), better = larger && (!best || less(now, best));
          if (better) {
            best = now; improved++;
            if (improved <= 6) snap({ st: "found", hl: ["*best = Some(order.clone())"], say: `${improved === 1 ? `${arr(now)} je veći od polaznog, i to je prvi takav. Pamti se kao najbolji do sada.` : `${arr(now)} je i dalje veći od polaznog, a manji od zapamćenog. Bliži je polaznom, pa ga zamenjuje.`}${skipped ? ` Pre njega je ${num(skipped)} ${plural(skipped, "redosled bio preskočen", "redosleda bila preskočena", "redosleda bilo preskočeno")} u prikazu, jer ${plural(skipped, "nije doneo", "nisu donela", "nisu donela")} ništa bolje.` : ""}` });
            skipped = 0;
          } else if (seen <= 3) snap({ st: "compare", hl: ["let larger = order.as_slice() > start"], say: larger ? `${arr(now)} jeste veći od polaznog, ali nije manji od zapamćenog, pa se odbacuje.` : `${arr(now)} nije veći od polaznog niza ${arr(nums)}, pa se odbacuje.` });
          else skipped++;
          return;
        }
        for (let i = from; i < d.length; i++) { [d[from], d[i]] = [d[i], d[from]]; visit(from + 1); [d[from], d[i]] = [d[i], d[from]]; }
      };
      visit(0);
      const ans = best ?? [...nums].sort((a, b) => a - b);
      snap({ done: ans, answer: ans, hl: best ? ["Some(order) => *nums = order"] : ["None => nums.sort_unstable()"], say: best ? `Pregledano je svih ${num(total)}. Najmanji veći redosled je ${arr(ans)}, i on se upisuje u niz.` : `Pregledano je svih ${num(total)}, a nijedan nije veći od polaznog. To je bio poslednji redosled, pa sledi prvi: sortiran niz ${arr(ans)}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`pregledano: ${num(f.seen)} od ${num(f.total)}`), label("l1", 66, "order"), label("l2", 206, "best")];
      m.push(...row(f.d, 74, () => (f.done ? "dim" : f.st ?? "idle")));
      for (let i = 0; i < n; i++) m.push(mark.cell("b" + i, left(i, n), 214, S, S, f.done ? f.done[i] : f.best ? f.best[i] : "", { sub: i, size: 23, state: f.done ? "found" : f.best ? "seen" : "ghost" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Sledeći redosled je, po definiciji, najmanji od svih koji su veći od polaznog. Zato se naprave svi, i od većih se zapamti najmanji. To je <a href="../../concepts/gruba-sila.html">gruba sila</a>: zadatak se ne rešava, nego se odgovor prepozna.</p>`],
      ["Kako nastaju svi redosledi", `
        <p>Na prvo mesto se redom stavlja svaki broj, zamenom sa onim koji tu stoji. Za svaki takav izbor se isto radi sa drugim mestom, i tako do kraja. Posle povratka se zamena poništi, da bi sledeći izbor krenuo od istog stanja. To je <a href="../../concepts/vracanje-unazad.html">vraćanje unazad</a>.</p>
        <p>Redosledi ovako ne stižu po veličini. Zato se ne može stati na prvom većem, nego se mora pregledati sve.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!).</b> Redosleda je n! (n faktorijel: 1 · 2 · 3 · … · n), a svaki se poredi broj po broj.</p>
        <table><thead><tr><th>n</th><th>redosleda</th></tr></thead><tbody>
        <tr><td>5</td><td>120</td></tr><tr><td>10</td><td>3.628.800</td></tr><tr><td>13</td><td>6,2 milijarde</td></tr><tr><td>20</td><td>2,4 milijarde milijardi</td></tr></tbody></table>
        <p><b>Memorija, O(n).</b> Kopija niza, najbolji redosled i n poziva na steku.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>order.as_slice() > start</code>: isečci mogu da se porede operatorima <code>&lt;</code> i <code>&gt;</code>, i to baš po rečničkom poretku. Petlja za poređenje nije potrebna.</li>
        <li><code>best.as_ref().is_none_or(…)</code> znači: ili još nema najboljeg, ili je novi manji od njega.</li>
        <li><code>visit</code> radi na kopiji, <code>nums.clone()</code>, jer polazni niz mora da ostane netaknut da bi se sa njim poredilo.</li></ul>`],
      ["Gde je višak posla", `
        <p>Pregledaju se i redosledi koji počinju potpuno drugačije, iako sledeći skoro uvek ima isti početak. Naredna rešenja kreću od kraja niza i menjaju samo ono što moraju.</p>`],
    ],
  };

  // ---------- 2. mesto po mesto ----------
  const place = {
    id: "mesto_po_mesto", tab: "2. Mesto po mesto", name: "Mesto po mesto", file: "place_by_place", title: "Koje je poslednje mesto koje može da poraste?", height: 290,
    time: "O(n²)", space: "O(1)",
    lead: "Mesta se gledaju od kraja. Za svako se među brojevima iza njega traži najmanji koji je veći. Prvi put kad se nađe, zameni se i ostatak se sortira.",
    pro: "Svaki korak sledi pravo iz definicije, bez pamćenja pravila", con: "Za svako mesto ponovo pregleda sve iza njega",
    why: [["Prednost", "Lako se izvede kad se klasično rešenje zaboravi."], ["Mana", "Ne primećuje da brojevi iza mesta već stoje po veličini."]],
    frames({ nums }) {
      const f = [], d = start(nums), n = d.length; let looked = 0;
      const snap = (o) => f.push({ d: [...d], looked, ...o });
      snap({ hl: ["for i in (0..nums.len()).rev()"], say: "Što je mesto bliže kraju, to njegova promena manje menja ceo redosled. Zato se kreće od poslednjeg i traži prvo koje može da poraste." });
      for (let i = n - 1; i >= 0; i--) {
        const bigger = []; for (let j = i + 1; j < n; j++) { looked++; if (d[j].v > d[i].v) bigger.push(j); }
        if (!bigger.length) {
          snap({ i, from: i + 1, hl: [".filter(|&j| nums[j] > nums[i])"], say: i === n - 1 ? `Iza poslednjeg mesta nema brojeva, pa ${d[i].v} nema čime da se zameni.` : `Iza mesta ${i} nema broja većeg od ${d[i].v}. Ma kako se ti brojevi premestili, ovde ne može da dođe ništa veće.` });
          continue;
        }
        const j = bigger.reduce((a, b) => (d[b].v < d[a].v ? b : a)), was = d[i].v, now = d[j].v;
        snap({ i, bigger, hl: [".filter(|&j| nums[j] > nums[i])"], say: `Veći od ${was} ${plural(bigger.length, "postoji", "postoje", "postoje")}: ${bigger.map((b) => d[b].v).join(", ")}. Dakle, mesto ${i} je poslednje koje može da poraste. Sve ispred njega ostaje isto.` });
        snap({ i, j, bigger, hl: [".min_by_key(|&j| nums[j])"], text: `najmanji veći od ${was} je ${now}`, say: `Treba porasti što manje, pa se uzima najmanji od njih, ${now}.${bigger.filter((b) => d[b].v === now).length > 1 ? " Ima ih više jednakih. Svejedno je koji se uzme, jer se ostatak posle sortira." : ""}` });
        [d[i], d[j]] = [d[j], d[i]];
        snap({ i, j, swapped: true, hl: ["nums.swap(i, j);"], say: `${now} i ${was} menjaju mesta. Niz je sada sigurno veći od polaznog, ma kako stajali brojevi iza mesta ${i}.` });
        const tail = d.splice(i + 1).sort((a, b) => a.v - b.v); d.push(...tail);
        snap({ i, sorted: i + 1, done: true, answer: values(d), hl: ["nums[i + 1..].sort_unstable();"], say: `Zato brojevi iza njega treba da budu što manji redosled, a to je sortiran. Rezultat je ${arr(values(d))}.` });
        return f;
      }
      d.sort((a, b) => a.v - b.v);
      snap({ sorted: 0, done: true, answer: values(d), hl: ["    nums.sort_unstable();"], say: `Nijedno mesto nije moglo da poraste, dakle to je bio poslednji redosled. Sledi prvi: ${arr(values(d))}.` });
      return f;
    },
    draw(f) {
      const n = f.d.length, m = [counter(`pregledano brojeva: ${f.looked}`)];
      m.push(...row(f.d, 74, (i) => (f.done ? (f.sorted != null && i >= f.sorted ? "found" : i === f.i ? "found" : "seen") : f.swapped ? (i === f.i ? "found" : i === f.j ? "compare" : "idle") : i === f.i ? "active" : i === f.j ? "found" : f.bigger?.includes(i) ? "compare" : f.from != null && i >= f.from ? "dim" : "idle")));
      if (f.i != null) m.push(below("i", f.i, n, 162));
      if (f.j != null) m.push(below("j", f.j, n, 162, "found"));
      if (f.sorted != null && f.sorted < n) m.push(...span("tail", f.sorted, n - 1, n, f.i === f.sorted ? 210 : 166, "sortirano", "found"));
      return [...m, ...formula(262, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Traži se redosled koji je veći od polaznog, ali što je moguće manje veći. Iz toga slede tri odluke, jedna za drugom:</p>
        <ol><li><b>Koje mesto raste?</b> Poslednje koje može. Promena bliže početku bi niz povećala mnogo više.</li>
        <li><b>Koji broj dolazi na njega?</b> Najmanji od većih, i to samo iz dela iza njega. Brojevi ispred se ne diraju.</li>
        <li><b>Kako stoji ostatak?</b> Što manje, dakle sortirano.</li></ol>`],
      ["Zašto je tačno", `
        <p>Neka je <code>i</code> poslednje mesto iza kog postoji veći broj. Nijedan veći redosled ne može da ima ista prva <code>i + 1</code> mesta: to bi značilo da je porastao deo iza, a iza svakog tamošnjeg mesta nema ničeg većeg. Dakle, prva promena mora da bude na mestu <code>i</code> ili ranije.</p>
        <p>Na mestu <code>i</code> promena je moguća, a svaka ranija daje veći redosled. Najmanji dozvoljeni broj na tom mestu i sortiran ostatak daju najmanji redosled od svih takvih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za svako mesto se pregleda sve iza njega. U najgorem slučaju, kad niz opada, to je n · (n − 1) / 2 poređenja: za 100 brojeva 4.950. To je i dalje sasvim malo.</p>
        <p>Nasumičan niz obično ima rešenje na samom kraju, pa se i ovde pregleda tek nekoliko brojeva.</p>
        <p><b>Memorija, O(1).</b> <code>sort_unstable</code> radi u samom nizu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>min_by_key</code> vraća mesto na kom je vrednost najmanja, a ne samu vrednost. Za prazan skup kandidata vraća <code>None</code>, pa isti izraz odgovara i na pitanje da li ih ima.</li>
        <li><code>nums[i + 1..]</code> je dozvoljeno i kad je <code>i</code> poslednje mesto. Tada je isečak prazan.</li></ul>`],
      ["Gde je višak posla", `
        <p>Kad se sa kraja stigne do mesta <code>i</code>, za sva mesta iza njega se već zna da iza sebe nemaju veći broj. To znači da taj deo <b>ne raste</b>, od prvog do poslednjeg. Ovde se taj podatak ne koristi: brojevi se stalno iznova pregledaju, a na kraju i sortiraju, iako su već poređani, samo obrnuto.</p>`],
    ],
  };

  // ---------- 3. brojanje repa ----------
  const counts = {
    id: "brojanje", tab: "3. Brojanje", name: "Brojanje repa", file: "tail_counts", title: "Prebroj rep, pa ga ispiši ponovo", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Brojevi su od 0 do 100, pa je dovoljno znati koliko kojih ima. Sa kraja se puni tabela brojača, dok se ne naiđe na mesto koje može da poraste. Iz tabele se ostatak ispiše rastuće.",
    pro: "Nema nijedne zamene ni obrtanja; redosled u repu uopšte nije važan", con: "Radi samo kad su vrednosti mali brojevi, a tabela se prolazi cela i za najkraći niz",
    why: [["Prednost", "Pokazuje da je od repa bitan samo sadržaj, a ne kako stoji."], ["Mana", "Tabela od 101 polja se čisti i čita i kad se menjaju samo dva broja."]],
    frames({ nums }) {
      const f = [], a = [...nums], n = a.length, all = [...new Set(nums)].sort((x, y) => x - y), count = Object.fromEntries(all.map((v) => [v, 0]));
      let largest = 0;
      const snap = (o) => f.push({ a: [...a], all, count: { ...count }, largest, ...o });
      snap({ tail: n, hl: ["let mut count = [0; 101]"], say: `Tabela ima po jedno polje za svaku vrednost od 0 do 100. Ovde su nacrtane samo ${all.length === 1 ? "vrednost koja se pojavljuje" : "vrednosti koje se pojavljuju"}. Na početku je sve nula.` });
      let from = 0, found = false;
      for (let i = n - 1; i >= 0; i--) {
        const value = a[i]; count[value]++;
        if (value >= largest) {
          largest = value;
          snap({ tail: i, i, v: value, hl: ["if value >= largest"], say: i === n - 1 ? `${value} se uzima sa kraja i ubraja. Iza njega nema ničega, pa ovo mesto ne može da poraste. Najveći broj u repu je za sada ${value}.` : `${value} nije ${value === nums[i + 1] ? "manji od najvećeg u repu" : "manji od broja iza sebe"}, pa ni ovo mesto ne može da poraste. I on se ubraja.` });
          continue;
        }
        snap({ tail: i, i, v: value, st: "compare", text: `${value} < ${largest}`, hl: ["count[value] += 1"], say: `${value} je manje od najvećeg broja u repu, ${largest}. Znači da ovde može da dođe nešto veće. I ${value} se ubraja, jer odlazi u rep.` });
        let next = value + 1; while (!count[next]) next++;
        snap({ tail: i, i, v: next, st: "compare", hl: ["while count[next] == 0"], say: `Od polja ${value + 1} nadalje se traži prvo koje nije prazno. To je ${next}, dakle najmanji broj u repu koji je veći od ${value}.` });
        a[i] = next; count[next]--;
        snap({ tail: i + 1, i, v: next, st: "found", hl: ["nums[i] = next as i32"], say: `${next} se upisuje na mesto ${i}, a u tabeli ga je sada za jedan manje. Na mestima iza stoje još stari brojevi, ali oni više nisu potrebni: sve se zna iz tabele.` });
        from = i + 1; found = true; break;
      }
      if (!found) snap({ tail: 0, hl: ["let mut from = 0"], say: "Ceo niz je prebrojan, a nijedno mesto nije moglo da poraste. To je poslednji redosled, pa se ispisuje sve, od prvog mesta." });
      for (const v of all) {
        const times = count[v]; if (!times) continue;
        for (let k = 0; k < times; k++) a[from + k] = v;
        count[v] = 0; const at = from; from += times;
        snap({ tail: from, fill: [at, from], v, st: "found", hl: ["nums[from..from + times].fill(value as i32)"], say: `${times === 1 ? `Vrednost ${v} se pojavljuje jednom` : `Vrednost ${v} se pojavljuje ${times} puta`}, pa ${times === 1 ? `dolazi na mesto ${at}` : `zauzima mesta od ${at} do ${from - 1}`}.` });
      }
      snap({ tail: n, done: true, answer: [...a], hl: ["for (value, &times) in count.iter().enumerate()"], say: `Tabela je ispražnjena, a niz je popunjen: ${arr(a)}. Vrednosti su vađene od najmanje, pa je rep sam od sebe sortiran.` });
      return f;
    },
    draw(f) {
      const n = f.a.length, k = f.all.length, m = [counter(`najveći u repu: ${f.largest}`)];
      m.push(...f.a.map((v, i) => mark.cell("p" + i, left(i, n), 74, S, S, v, { sub: i, size: 23, state: f.done ? "found" : f.fill && i >= f.fill[0] && i < f.fill[1] ? "found" : i === f.i ? f.st ?? "active" : i >= f.tail ? "dim" : "idle" })));
      if (f.i != null && !f.fill) m.push(below("i", f.i, n, 162));
      m.push(label("lc", 232, "count"));
      f.all.forEach((v, q) => m.push(mark.cell("c" + v, left(q, k), 222, S, 46, f.count[v], { sub: v, size: 21, state: v === f.v ? f.st ?? "active" : f.count[v] ? "seen" : "ghost" })));
      return [...m, ...formula(330, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Kad se zna koje mesto raste, za ostatak se traži samo da bude sortiran. Kako je stajao pre toga, potpuno je svejedno. Dovoljno je znati <b>koliko</b> kojih brojeva ima, a to je <a href="../../concepts/prebrojavanje.html">prebrojavanje</a>.</p>
        <p>Brojevi su mali, od 0 do 100, pa vrednost može da bude indeks u tabeli: <a href="../../concepts/direktno-adresiranje.html">direktno adresiranje</a>. Dodatna korist je što su polja tabele već po veličini. Kad se čitaju redom, brojevi izlaze sortirani.</p>`],
      ["Kako se prepoznaje mesto koje raste", `
        <p>Uz tabelu se pamti i najveći broj viđen od kraja. Ako je sadašnji broj manji od njega, u repu postoji veći, i tu se staje. Ako nije, taj broj je novi najveći, i ide se dalje ulevo.</p>`],
      ["Zašto je tačno", `
        <p>Prvi broj koji je manji od najvećeg iza sebe je poslednje mesto koje može da poraste. Prvo neprazno polje posle njega je najmanji veći broj. A ispis od polja 0 do 100 je sortiran rep. To su iste tri odluke kao u prethodnom rešenju, samo se svaka donosi iz tabele.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki broj se jednom pročita i najviše jednom upiše. Uz to se pređe tabela od 101 polja, uvek ista, ma koliki bio niz. Za kratke nizove baš taj deo odlučuje.</p>
        <p><b>Memorija, O(1).</b> Tabela ne zavisi od dužine niza. Kad bi brojevi smeli da budu do milijardu, ni ona ne bi bila moguća, i ovaj pristup bi otpao.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>[0; 101]</code> je niz stalne dužine i stoji na steku. Alokacije nema.</li>
        <li><code>nums[from..from + times].fill(value)</code> upiše istu vrednost u ceo isečak. Za <code>times = 0</code> isečak je prazan, pa poseban uslov nije potreban.</li>
        <li>Petlja <code>while count[next] == 0</code> sigurno staje: u repu postoji broj veći od <code>value</code>, pa njegovo polje nije nula.</li></ul>`],
    ],
  };

  // ---------- 4. obrtanje repa ----------
  const reverse = {
    id: "obrtanje", tab: "4. Obrtanje repa", name: "Obrtanje repa", file: "reverse_tail", best: true, technique: ["In-place modification"], title: "Rep već stoji po veličini, samo obrnuto", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Od kraja se ide ulevo dok brojevi ne opadnu. Taj broj, <b>pivot</b>, menja mesto sa prvim većim zdesna. Rep je tada poređan od najvećeg ka najmanjem, pa je dovoljno obrnuti ga.",
    pro: "Jedan prolaz, bez dodatne memorije i bez sortiranja; radi za bilo kakve vrednosti", con: "Zašto je dovoljno obrtanje nije očigledno dok se ne objasni",
    why: [["Prednost", "Dira samo ono što mora da se promeni, a u nasumičnom nizu to je nekoliko brojeva na kraju."], ["Zamka", "Oba poređenja moraju da budu stroga. Sa jednakim brojevima bi se inače zamenile dve iste vrednosti."]],
    frames({ nums }) {
      const f = [], d = start(nums), n = d.length, p = pivotOf(nums);
      const snap = (o) => f.push({ d: [...d], ...o });
      snap({ hl: ["let pivot = nums.windows(2).rposition"], say: "Susedni brojevi se porede od kraja. Traži se prvi par u kom je levi manji od desnog. Dok takvog nema, deo koji je pređen ne raste." });
      for (let i = n - 2; i > p; i--) snap({ pair: i, tail: i, text: `${d[i].v} ${d[i].v === d[i + 1].v ? "=" : ">"} ${d[i + 1].v}`, hl: ["let pivot = nums.windows(2).rposition"], say: `${d[i].v} nije manje od ${d[i + 1].v}. ${d[i].v === d[i + 1].v ? "Jednaki brojevi se ne računaju kao rast, jer zamena jednakim ništa ne bi promenila." : "Rep je i dalje poređan od većeg ka manjem, pa u njemu ništa ne može da poraste."}` });
      if (p < 0) {
        snap({ tail: 0, hl: ["None => 0,"], say: `${n === 1 ? "Samo je jedan broj, pa parova nema." : "Nijedan par ne raste, dakle ceo niz je rep."} To je poslednji redosled, i pivota nema.` });
      } else {
        const was = d[p].v;
        snap({ pair: p, tail: p + 1, pivot: p, text: `${was} < ${d[p + 1].v}`, hl: ["let pivot = nums.windows(2).rposition"], say: `${was} je manje od ${d[p + 1].v}. To je pivot, na mestu ${p}. On može da poraste, a sve ispred njega ostaje isto.` });
        let j = n - 1; while (d[j].v <= was) j--;
        const passed = values(d.slice(j + 1)), now = d[j].v;
        snap({ pivot: p, tail: p + 1, j, text: `${now} > ${was}`, hl: ["let j = nums.iter().rposition(|&x| x > nums[i]).unwrap()"], say: `Opet od kraja, traži se prvi broj veći od ${was}. ${passed.length ? `${passed.join(", ")} ${plural(passed.length, "nije veći", "nisu veći", "nisu veći")}. ` : ""}${now} jeste, i pošto brojevi ulevo mogu samo da budu veći ili jednaki, on je i najmanji takav.` });
        [d[p], d[j]] = [d[j], d[p]];
        snap({ pivot: p, tail: p + 1, j, swapped: true, hl: ["nums.swap(i, j);"], say: `${now} dolazi na mesto pivota, a ${was} u rep, na mesto ${j}. ${n - p - 1 > 1 ? `Rep je posle toga ${arr(values(d.slice(p + 1)))}: i dalje nigde ne raste. ${was} je stao tačno tamo gde mu je mesto po veličini.` : "Rep ima samo jedan broj."}` });
      }
      const t = p + 1, before = values(d.slice(t)); d.push(...d.splice(t).reverse());
      snap({ pivot: p < 0 ? undefined : p, tail: t, done: true, answer: values(d), hl: ["nums[tail..].reverse();"], say: `${before.length === 1 ? "Rep od jednog broja se obrtanjem ne menja." : `Rep koji nigde ne raste, obrnut, nigde ne opada. Dakle ${arr(before)} postaje ${arr(values(d.slice(t)))}, sortirano bez ijednog poređenja.`} Rezultat je ${arr(values(d))}.` });
      return f;
    },
    draw(f) {
      const n = f.d.length, m = [counter(f.done ? "gotovo" : f.pivot != null ? `pivot na mestu ${f.pivot}` : "traži se pivot")];
      m.push(...row(f.d, 86, (i) => (f.done ? (i >= f.tail || i === f.pivot ? "found" : "seen") : f.swapped ? (i === f.pivot ? "found" : i === f.j ? "compare" : i >= f.tail ? "seen" : "idle") : i === f.pivot ? "active" : i === f.j ? "found" : f.pair != null && (i === f.pair || i === f.pair + 1) ? "compare" : f.tail != null && i >= f.tail ? "seen" : "idle")));
      if (f.pivot != null) m.push(below("i", f.pivot, n, 174, "active", "pivot"));
      if (f.j != null) m.push(below("j", f.j, n, 174, f.swapped ? "compare" : "found"));
      if (f.j != null && !f.swapped) m.push(mark.arc("swap", mid(f.pivot, n), mid(f.j, n), 80, { state: "found" }));
      if (f.tail != null) m.push(...span("tail", f.tail, n - 1, n, 226, f.done ? "rep, obrnut" : "rep: nigde ne raste", f.done ? "found" : "seen"));
      return [...m, ...formula(306, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Odluke su iste kao kod drugog rešenja: poslednje mesto koje može da poraste, najmanji veći broj, pa što manji ostatak. Razlika je u jednom zapažanju: <b>deo iza pivota nigde ne raste</b>. Da raste, pivot bi bio tu, bliže kraju.</p>
        <p>Iz toga sledi sve ostalo:</p>
        <ul><li>Da li iza mesta postoji veći broj, vidi se iz <b>jednog</b> suseda. On je najveći u repu.</li>
        <li>Najmanji veći broj je <b>prvi veći zdesna</b>. Levo od njega su samo veći ili jednaki.</li>
        <li>Da bi se rep sortirao, dovoljno je <b>obrnuti ga</b>.</li></ul>`],
      ["Zašto rep ostaje uređen i posle zamene", `
        <p>Pivot dolazi na mesto broja <code>j</code>. Levo od tog mesta su brojevi koji nisu manji od zamenjenog, dakle veći su od pivota. Desno su oni koji nisu bili veći od pivota. Zato pivot staje tačno između, i rep i dalje nigde ne raste.</p>
        <pre>rep     5  3  3  1     pivot 2
zamena  5  3 [2] 1     i dalje 5 ≥ 3 ≥ 2 ≥ 1</pre>`],
      ["Jednaki brojevi", `
        <p>U repu iznad su dve trojke. Uzima se desna. Da se uzme leva, rep bi bio <code>5 2 3 1</code>, a obrnut <code>1 3 2 5</code>, što nije sortirano. Traženje zdesna zato nije samo brže, nego je i uslov da obrtanje bude dovoljno.</p>
        <p>I sam pivot mora da bude <b>strogo</b> manji od desnog suseda. Za <code>[1, 5, 5]</code> je pivot 1, a ne prva petica.</p>`],
      ["Poslednji redosled", `
        <p>Ako pivota nema, ceo niz nigde ne raste. Rep tada počinje od mesta 0, i isto obrtanje daje sortiran niz. Zato u kodu nema posebne grane za kraj: <code>match</code> samo kaže odakle rep počinje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Traženje pivota, traženje većeg broja i obrtanje prelaze samo rep, dakle najviše tri kratka prolaza. Najgori slučaj je niz koji ceo opada.</p>
        <p>Kod nasumičnog niza pivot je u proseku dva ili tri mesta od kraja. Zato vreme tada skoro i ne zavisi od dužine.</p>
        <p><b>Memorija, O(1).</b> Dva indeksa.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>windows(2)</code> daje sve susedne parove, a <a href="../../concepts/rposition.html">rposition</a> traži od kraja i vraća mesto brojano <b>od početka</b>. Mesto para je mesto njegovog levog broja, dakle baš pivot.</li>
        <li>Za niz od jednog broja parova nema, pa je rezultat <code>None</code>. Granica ne mora posebno da se proverava.</li>
        <li><code>nums.swap(i, j)</code> i <code>nums[tail..].reverse()</code> rade nad isečkom, u mestu. Vidi <a href="../../concepts/swap-i-reverse.html">swap i reverse</a>.</li>
        <li><code>unwrap()</code> je opravdan: desni sused pivota je veći od njega, pa traženje uvek uspe.</li></ul>`],
    ],
  };

  LC.start({
    number: 31, title: "Next Permutation", difficulty: "Srednje", url: "https://leetcode.com/problems/next-permutation/",
    meta: {
      date: "2026-12-13",
      card: "sve-kombinacije",
      summary: "Preuredi niz u sledeći redosled istih brojeva.",
      topics: ["Array", "Permutations", "Lexicographic order"],
      techniques: ["Brute force", "Backtracking", "In-place modification", "Counting", "Direct addressing", "Sorting"],
      structures: ["Vec"],
      rust: ["rposition", "swap and reverse", "windows", "rev", "Slice"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 22 }],
      presets: [
        { label: "Dve iste trojke", values: { nums: "4, 2, 5, 3, 3, 1" } },
        { label: "LeetCode 1", values: { nums: "1, 2, 3" } },
        { label: "LeetCode 2: poslednji", values: { nums: "3, 2, 1" } },
        { label: "LeetCode 3: jednaki", values: { nums: "1, 1, 5" } },
        { label: "Menja se ceo niz", values: { nums: "3, 6, 5, 4, 2, 1" } },
        { label: "Menja se samo kraj", values: { nums: "5, 1, 4, 2, 3" } },
        { label: "Sve isto", values: { nums: "7, 7, 7" } },
        { label: "Jedan broj", values: { nums: "9" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj od 0 do 100.`); return +t; });
        if (!nums.length || nums.length > 7) throw new Error("nums: za prikaz treba od 1 do 7 brojeva.");
        if (nums.some((x) => x > 100)) throw new Error("nums: brojevi treba da budu od 0 do 100.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 7), range = 1 + Math.floor(rnd() * 9), nums = Array.from({ length: n }, () => Math.floor(rnd() * range));
        // Svaki peti niz opada, sa mogućim manjim brojem na početku.
        if (rnd() < 0.2) { nums.sort((a, b) => b - a); if (rnd() < 0.5) nums.unshift(nums.pop()); }
        return { nums };
      },
      /** Nezavisno od scena: isti brojevi, a redni broj veći za jedan (posle poslednjeg nula). */
      valid: ({ nums }, ans) => String([...ans].sort()) === String([...nums].sort()) && rank(ans) === (rank(nums) + 1) % orders(nums),
    },
    scenes: [task, all, place, counts, reverse],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["random", "nasumičan niz"], ["long_tail", "menja se ceo niz"], ["last", "poslednji redosled"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, sa vrednostima od 0 do 100. Zadatak dozvoljava najviše 100 brojeva; duži nizovi su tu da se vidi kako vreme raste. Svi redosledi nisu mereni iznad 10 brojeva, jer bi trajali predugo.",
      verdictTitle: "Izabrano: obrtanje repa",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, n, f) => round(at(layout, n)[f] / at(layout, n).reverse_tail), r = at("random", 100), t = at("long_tail", 100);
        return `<p>Linearno je i u najgorem slučaju, ne traži dodatnu memoriju i ne zavisi od toga koliki su brojevi. Za 100 brojeva, što je granica zadatka, traje ${round(r.reverse_tail)} ns kad je niz nasumičan, a ${round(t.reverse_tail)} ns kad se menja ceo.</p>
        <ul><li><b>Zašto ne svi redosledi:</b> već za 10 brojeva traže ${round(at("random", 10).all_orders / 1e6)} ms. Za 100 ih ima toliko da ne bi završili nikada.</li>
        <li><b>Zašto ne mesto po mesto:</b> na nasumičnom nizu je razlika mala, ${round(r.place_by_place)} prema ${round(r.reverse_tail)} ns za 100 brojeva. Ali kad je rep dug, za svako mesto pregleda sve iza njega, pa je ${x("long_tail", 100, "place_by_place")} puta sporije, i razlika raste sa dužinom.</li>
        <li><b>Zašto ne brojanje:</b> tabelu od 101 polja mora da pripremi i pročita i kad se menjaju samo dva broja. Na nasumičnom nizu od 100 brojeva je zato ${x("random", 100, "tail_counts")} puta sporije, a kad se menja ceo niz ${x("long_tail", 100, "tail_counts")} puta. Uz to radi samo za male brojeve.</li></ul>`;
      },
      article: [
        ["Tri iste odluke", `
          <p>Sva rešenja osim prvog odgovaraju na ista tri pitanja: koje mesto raste, koji broj dolazi na njega i kako stoji ostatak. Razlikuju se po tome šta znaju o repu.</p>
          <ul><li><b>Mesto po mesto</b> ne zna ništa, pa svaki put pregleda sve.</li>
          <li><b>Brojanje</b> zna koliko kojih brojeva ima.</li>
          <li><b>Obrtanje</b> zna da rep nigde ne raste. To znanje je besplatno, jer sledi iz samog traženja.</li></ul>`],
        ["Nasumičan niz je lak slučaj", `
          <p>Izaberi raspored „nasumičan niz“. Linije za tri rešenja su skoro vodoravne: duži niz ne znači više posla. Pivot je obično na samom kraju, jer je za dug rep koji nigde ne raste potrebna velika sreća. Za pet različitih brojeva na kraju je verovatnoća jedan prema 120.</p>
          <p>Zato se razlika u složenosti vidi tek u druga dva rasporeda, gde je rep ceo niz.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Ovaj zadatak:</b> obrtanje repa.</li>
          <li><b>Treba proći kroz sve redoslede redom:</b> opet obrtanje repa, pozivano u petlji. Ne traži rekurziju ni pamćenje, a svaki redosled daje jednom, i kad ima jednakih brojeva.</li>
          <li><b>Pravilo nije pri ruci:</b> mesto po mesto. Izvodi se iz definicije, a za 100 brojeva je dovoljno brzo.</li>
          <li><b>Provera u testovima:</b> svi redosledi, jer ne pretpostavljaju ništa.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Obrtanje, pa traženje.</b> Rep se prvo obrne, pa se veći broj traži sleva. Isti koraci drugim redom.</li>
          <li><b>Binarna pretraga većeg broja.</b> Rep je uređen, pa mesto može da se nađe <a href="../../concepts/partition-point.html">polovljenjem</a>. Traženje pivota je ipak već prošlo ceo rep, pa se ukupna složenost ne menja.</li>
          <li><b>Redni broj redosleda.</b> Može da se izračuna koji je redosled po redu, doda jedan i napravi redosled sa tim brojem. Za 100 brojeva redni broj ima 158 cifara, pa ne staje ni u jedan ugrađeni tip. Stranica tako proverava odgovore na kratkim nizovima.</li>
          <li><b>Hip za rep.</b> Brojevi iz repa bi se stavljali u hip umesto u tabelu. To je treće rešenje bez ograničenja na vrednosti, ali u O(n log n), za nešto što je već uređeno.</li></ul>`],
      ],
    },
  });
})();
