// Remove Element: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 58, GAP = 12;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const order = (a) => [...a].sort((x, y) => x - y);

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 32, text, { cls: "label", size: 15 });
  const target = (val) => mark.text("val", W - 24, 32, `val = ${val}`, { anchor: "end", cls: "strong", size: 17 });
  const empty = mark.text("empty", W / 2, 110, "prazan niz", { anchor: "middle", cls: "label", size: 18 });
  /** Polja vezana za mesto u nizu: upis menja broj u polju, a polje stoji. */
  const slots = (a, y, state, key = "p") => (a.length ? a.map((v, i) => mark.cell(key + i, left(i, a.length), y, S, S, v, { sub: i, size: 22, state: state(i) })) : [empty]);
  /** Polja vezana za broj: kad broj promeni mesto, polje se pomeri. */
  const items = (d, total, y, state) => d.map((e, i) => mark.cell("a" + e.id, left(i, total), y, S, S, e.v, { sub: i, size: 22, state: state(i) }));
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const above = (key, i, n, y, state = "active") => mark.pointer(key, mid(i, n), y, key, { state, down: true });
  const below = (key, i, n, y, state = "active") => mark.pointer(key, mid(i, n), y, key, { state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 320,
    lead: "Iz niza <code>nums</code> ukloni svako pojavljivanje broja <code>val</code>, u <b>istom nizu</b>. Brojevi koji ostaju treba da budu na prvih <code>k</code> mesta, bilo kojim redom. Vrati <code>k</code>.",
    frames({ nums, val }) {
      const n = nums.length, out = nums.filter((x) => x !== val), gone = n - out.length, f = [];
      f.push({ nums, val, say: n ? `Niz od ${numbers(n)}. Uklanja se vrednost ${val}. Za razliku od prethodnog zadatka, niz <b>nije sortiran</b>, pa ${val} može da bude bilo gde.` : "Niz je prazan. Zadatak to dozvoljava, i nema šta da se ukloni." });
      if (gone) f.push({ nums, val, mark: true, say: `Broj ${val} se pojavljuje ${gone} ${plural(gone, "put", "puta", "puta")}. Uklanjaju se sva pojavljivanja, a ne samo prvo.` });
      f.push({ nums, val, mark: true, out, say: `Ostaje ${numbers(out.length)}, pa je ${code(`k = ${out.length}`)}. ${out.length && gone ? "Ovo je jedan ispravan raspored." : ""}` });
      const turned = [...out].reverse(), differs = turned.some((x, i) => x !== out[i]);
      f.push({ nums, val, mark: true, out: differs ? turned : out, answer: { k: out.length, nums: out }, say: differs ? `I ovaj raspored je ispravan. Redosled na prvih ${out.length} mesta je <b>slobodan</b>, a ostala mesta se ne gledaju. Ta sloboda je razlika prema prethodnom zadatku, i koristi je rešenje sa zamenom.` : "Proveravaju se samo vraćeni broj i prvih <code>k</code> mesta, bez obzira na redosled." });
      return f;
    },
    draw(f) {
      const n = f.nums.length, m = [counter(`brojeva: ${n}`), target(f.val), ...slots(f.nums, 74, (i) => (f.mark ? (f.nums[i] === f.val ? (f.out ? "dim" : "compare") : f.out ? "found" : "idle") : "idle"))];
      if (f.out) {
        if (n) m.push(mark.text("b", 24, 194, "posle", { cls: "label", size: 15 }));
        for (let i = 0; i < n; i++) m.push(mark.cell("o" + i, left(i, n), 206, S, S, i < f.out.length ? f.out[i] : "?", { sub: i, size: 22, state: i < f.out.length ? "found" : "ghost" }));
        m.push(mark.text("k", W / 2, 308, `k = ${f.out.length}`, { anchor: "middle", cls: "strong", size: 18 }));
      }
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U redu stoje brojevi, a jedan od njih više ne treba. Svi njegovi primerci izlaze, a ostali treba da popune prednji deo reda. Ko će gde stati nije važno.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>[3, 2, 2, 3], val = 3              ->  k = 2, [2, 2, _, _]
[0, 1, 2, 2, 3, 0, 4, 2], val = 2  ->  k = 5, [0, 1, 4, 0, 3, _, _, _]</pre>
        <p>U drugom primeru je i sam LeetCode naveo izmešan redosled, da naglasi da je dozvoljen.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz ima od 0 do 100 brojeva.</b> Može da bude prazan, pa kod ne sme da podrazumeva prvi element.</li>
        <li><b>Vrednosti su između 0 i 50, a <code>val</code> između 0 i 100.</b> Broj koji se uklanja ne mora uopšte da postoji u nizu.</li>
        <li><b>Menja se isti niz.</b> Dodatna memorija treba da bude O(1).</li></ul>`],
      ["Veza sa prethodnim zadatkom", `
        <p><a href="../leetcode_0026_remove_duplicates/index.html">Remove Duplicates from Sorted Array</a> ima isti oblik: izmena u mestu, vraća se <code>k</code>. Tamo se uklanjao broj jednak prethodnom, a ovde broj jednak zadatom.</p>
        <p>Dve razlike menjaju izbor rešenja. Niz ovde nije sortiran, pa ništa ne može da se preskoči. Ali zato redosled nije bitan, pa se rupa može popuniti bilo kojim brojem.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Preskakanje posle izbacivanja.</b> Na oslobođeno mesto stigne novi broj, a i on može da bude <code>val</code>.</li>
        <li><b>Prazan niz.</b> Izraz <code>nums.len() - 1</code> za prazan niz u Rustu prekida program, jer <code>usize</code> nema negativne vrednosti.</li>
        <li><b>Svi su za uklanjanje.</b> Tada je <code>k = 0</code>, i petlja mora da ume da stane.</li></ul>`],
    ],
  };

  // ---------- 1. izbacivanje ----------
  const shift = {
    id: "izbacivanje", tab: "1. Izbacivanje", name: "Izbacivanje", file: "shift_left", title: "Izbaci broj i pomeri ostatak", height: 260,
    time: "O(n²)", space: "O(1)",
    lead: "Svaki primerak broja <code>val</code> se izbaci iz niza, a svi brojevi iza njega prelaze za jedno mesto ulevo.",
    pro: "Čuva redosled; kad se uklanja malo brojeva, brzo je", con: "Svako izbacivanje pomera ceo ostatak niza",
    why: [["Prednost", "Kod je doslovan prevod zadatka."], ["Zamka", "Posle izbacivanja se mesto i ne pomera, jer je na njega stigao nov broj."]],
    frames({ nums, val }) {
      const d = nums.map((v, id) => ({ v, id })), total = d.length, f = [];
      let i = 0, moved = 0, again = false, kept = false;
      const snap = (o) => f.push({ d: [...d], val, total, moved, ...o });
      snap({ hl: ["let mut i = 0"], say: total ? "Kreće se od početka. U svakom krugu se pita da li broj na mestu <code>i</code> treba da ode." : "Niz je prazan, pa petlja neće imati nijedan krug." });
      while (i < d.length) {
        if (d[i].v === val) {
          const after = d.length - i - 1;
          snap({ i, st: "compare", text: `${val} = val`, hl: ["if nums[i] == val"], say: `Na mestu ${i} je ${val}, i mora da ode.` });
          d.splice(i, 1); moved += after;
          snap({ i: i < d.length ? i : undefined, hl: ["nums.remove(i);"], say: after ? `Izbačen je, a ${numbers(after)} iza njega ${plural(after, "prelazi", "prelaze", "prelazi")} za mesto ulevo. ${again ? "" : `Mesto ${i} se gleda ponovo, jer je na njega upravo stigao broj ${d[i].v}.`}` : "Bio je poslednji, pa se ništa ne pomera." });
          if (after) again = true;
        } else {
          snap({ i, st: "found", text: `${d[i].v} ≠ val`, hl: ["i += 1;"], say: `${d[i].v} ostaje. ${kept ? "" : "Ide se na sledeće mesto."}` });
          kept = true; i++;
        }
      }
      snap({ answer: { k: d.length, nums: d.map((e) => e.v) }, hl: ["nums.len() as i32"], say: `Ostalo je ${numbers(d.length)}. Ukupno pomeranja: ${moved}. Neki brojevi su se pomerali više puta, po jednom za svaki izbačen ispred sebe.` });
      return f;
    },
    draw(f) {
      const m = [counter(`pomeranja: ${f.moved}`), target(f.val), ...items(f.d, f.total, 74, (i) => (f.answer ? "found" : i === f.i ? f.st || "active" : i < (f.i ?? (f.st ? 0 : -1)) ? "seen" : "idle"))];
      if (!f.d.length) m.push(empty);
      if (f.i != null) m.push(below("i", f.i, f.total, 160));
      return [...m, ...formula(236, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Najdoslovnije moguće rešenje: prođi redom, i šta ne treba izbaci. Metoda <code>remove</code> uklanja element na datom mestu i zatvara rupu pomeranjem svega iza njega.</p>`],
      ["Zašto se i ne uvećava posle izbacivanja", `
        <p>Na mesto <code>i</code> stiže sledeći broj. Ako su dva primerka broja <code>val</code> jedan do drugog, drugi je upravo doputovao na <code>i</code>. Kad bi se i uvećalo, on bi ostao u nizu.</p>
        <p>Isto se može izbeći i prolazom unazad. Kad se ide od kraja, pomeraju se samo brojevi koji su već provereni, pa se i uvek smanjuje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Ako se uklanja polovina od n brojeva, svako izbacivanje pomera u proseku četvrtinu niza, dakle oko n² / 8 pomeranja. Za 100 brojeva to je oko 1.250, što je malo. Za 10.000 bi bilo oko 12 miliona.</p>
        <p>Uslovi zadatka su toliko blagi da bi i ovo prošlo bez primedbe.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Kada je ovo u redu", `
        <p>Kad se uklanja jedan broj ili vrlo malo njih, a redosled mora da ostane. Jedan <code>remove</code> je jedno pomeranje bloka memorije, a to procesor radi vrlo brzo. Problem nastaje tek kad se <code>remove</code> nađe u petlji.</p>`],
    ],
  };

  // ---------- 2. nov niz ----------
  const copy = {
    id: "nov_niz", tab: "2. Nov niz", name: "Nov niz", file: "filtered_copy", title: "Prepiši samo ono što ostaje", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Brojevi koji ostaju se skupe u nov niz. Na kraju se on prepiše na početak starog, jer se odgovor traži tamo.",
    pro: "Čita se kao rečenica, i čuva redosled", con: "Traži dodatnu memoriju, a svaki broj se kopira dvaput",
    why: [["Prednost", "Nema indeksa, pa ni pitanja šta se sme prebrisati."], ["Mana", "Zadatak izričito traži rad bez drugog niza."]],
    frames({ nums, val }) {
      const a = [...nums], kept = [], f = [];
      let keep = false, drop = false;
      const snap = (o) => f.push({ a: [...a], kept: [...kept], val, ...o });
      snap({ hl: ["let kept: Vec<_>"], say: "Pravi se nov, prazan niz. Stari se za sada samo čita." });
      nums.forEach((v, i) => {
        const ok = v !== val;
        if (ok) kept.push(v);
        snap({ i, st: ok ? "found" : "compare", hl: ["let kept: Vec<_>"], say: ok ? `${v} prolazi kroz <code>filter</code> i dodaje se u nov niz. ${keep ? "" : "Redosled ostaje isti kao u starom."}` : `${v} je baš broj koji se uklanja, pa ga <code>filter</code> ne propušta. ${drop ? "" : "U novom nizu zbog toga nema rupe: sledeći broj dolazi odmah iza prethodnog."}` });
        if (ok) keep = true; else drop = true;
      });
      kept.forEach((v, i) => (a[i] = v));
      snap({ back: true, hl: ["copy_from_slice(&kept)"], say: kept.length ? `Ceo nov niz se jednim potezom prepisuje na prvih ${kept.length} mesta starog. Isečci sa obe strane moraju da budu iste dužine.` : "Nov niz je prazan, pa nema šta da se prepiše. Prazan isečak je dozvoljen." });
      snap({ done: true, answer: { k: kept.length, nums: a.slice(0, kept.length) }, hl: ["kept.len() as i32"], say: `${code(`k = ${kept.length}`)}. Posao je linearan, ali je pored starog niza sve vreme postojao još jedan.` });
      return f;
    },
    draw(f) {
      const n = f.a.length, m = [counter(`prošlo: ${f.kept.length}`), target(f.val), ...slots(f.a, 66, (i) => (f.done || f.back ? (i < f.kept.length ? "found" : "dim") : i === f.i ? f.st : f.i != null && i < f.i ? "dim" : "idle"))];
      m.push(mark.text("sl", 24, 196, "kept", { cls: "label", size: 15 }));
      if (!f.kept.length) m.push(mark.text("snone", 80, 196, "prazan", { cls: "label", size: 15 }));
      f.kept.forEach((v, i) => m.push(mark.cell("s" + i, left(i, n), 218, S, S, v, { sub: i, size: 22, state: f.st === "found" && i === f.kept.length - 1 ? "found" : f.done ? "dim" : "seen" })));
      if (f.back) f.kept.forEach((_, i) => m.push(mark.link("w" + i, mid(i, n), 214, mid(i, n), 148, { arrow: true, state: "found" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se iz niza nešto uklanja, napravi se nov niz od onoga što ostaje. To je često jednostavniji način razmišljanja: pitanje nije „šta da izbacim“, nego „šta da zadržim“.</p>`],
      ["Zašto mora da se prepiše nazad", `
        <p>Funkcija dobija <code>&mut Vec&lt;i32&gt;</code>, pozajmljen niz, i posle nje se gleda baš taj niz. Nov niz nestaje na kraju funkcije. Zato se sadržaj vraća sa <code>copy_from_slice</code>.</p>
        <p>U Rustu bi moglo i <code>*nums = kept;</code>, čime se ceo stari niz zameni novim. Razlika je mala, a ovaj oblik jasnije pokazuje šta zadatak traži: prvih k mesta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz za čitanje i jedno kopiranje.</p>
        <p><b>Memorija, O(n).</b> Ako se ništa ne uklanja, nov niz je dugačak kao stari. Uz to <code>collect</code> ne zna unapred koliko će brojeva proći kroz <code>filter</code>, pa nov niz usput nekoliko puta raste i seli se.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>filter(|&x| x != val)</code> dobija referencu na element. Šablon <code>|&x|</code> je odmah raspakuje.</li>
        <li><code>copy_from_slice</code> prekida program ako dužine nisu jednake. Zato je levo <code>nums[..kept.len()]</code>.</li>
        <li>Nov niz ovde mora da postoji: dok se <code>nums</code> čita kroz <code>iter()</code>, Rust ne dozvoljava da se u njega istovremeno piše. To pravilo štiti od grešaka, a izlaz iz njega su indeksi ili metoda <a href="../../concepts/retain.html">retain</a>.</li></ul>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad stari niz i dalje treba. Tada kopija nije višak, nego cilj.</p>`],
    ],
  };

  // ---------- 3. zamena sa poslednjim ----------
  const swap = {
    id: "zamena_sa_poslednjim", tab: "3. Zamena sa poslednjim", name: "Zamena sa poslednjim", file: "swap_with_last", title: "Rupu popuni poslednjim brojem", height: 260,
    time: "O(n)", space: "O(1)",
    lead: "Redosled nije bitan. Zato na mesto uklonjenog broja može da dođe poslednji, a niz se skrati za jedan. Ostali se ne pomeraju.",
    pro: "Premešta se najviše jedan broj po uklanjanju", con: "Redosled se menja, pa ne valja tamo gde je on bitan",
    why: [["Prednost", "Uklanjanje bilo gde u nizu košta isto: jedno čitanje sa kraja i jedan upis."], ["Zamka", "Broj koji stigne sa kraja još nije proveren, a i on može da bude val."]],
    frames({ nums, val }) {
      const d = nums.map((v, id) => ({ v, id })), total = d.length, f = [];
      let i = 0, moved = 0, kept = false, filled = false, bad = false;
      const snap = (o) => f.push({ d: [...d], val, total, moved, ...o });
      snap({ hl: ["let mut i = 0"], say: total ? `Levo od mesta <code>i</code> će uvek biti samo brojevi koji ostaju. Sve od <code>i</code> do kraja tek treba proveriti.` : "Niz je prazan: petlja nema nijedan krug, i odgovor je nula." });
      while (i < d.length) {
        if (d[i].v === val) {
          const last = d.length - 1;
          snap({ i, last, st: "compare", text: `${val} = val`, hl: ["if nums[i] == val"], say: last === i ? `Na mestu ${i} je ${val}, i to je ujedno poslednji broj u nizu.` : `Na mestu ${i} je ${val}. ${filled ? `Menja ga poslednji, ${d[last].v}.` : `Umesto da se pomera ceo ostatak, uzeće se samo poslednji broj, ${d[last].v}, i staviti ovde.`}` });
          const end = d.pop();
          if (i < d.length) { d[i] = end; moved++; }
          snap({ i: i < d.length ? i : undefined, hl: ["nums.swap_remove(i);"], say: i === last ? "Skinut je sa kraja, i nema ko da se premesti." : `${end.v} je sada na mestu ${i}, a niz je kraći za jedan. ${end.v === val && !bad ? `I to je ${val}. Zato se mesto ${i} proverava ponovo, a ne ide se dalje.` : filled ? "" : `Mesto ${i} se proverava ponovo, jer pristigli broj još niko nije pogledao.`}` });
          if (i !== last) { filled = true; if (end.v === val) bad = true; }
        } else {
          snap({ i, st: "found", text: `${d[i].v} ≠ val`, hl: ["i += 1;"], say: `${d[i].v} ostaje tu gde je. ${kept ? "" : "Ne upisuje se i ne premešta, samo se ide na sledeće mesto."}` });
          kept = true; i++;
        }
      }
      snap({ answer: { k: d.length, nums: d.map((e) => e.v) }, hl: ["nums.len() as i32"], say: `Ostalo je ${numbers(d.length)}, uz ${moved} ${plural(moved, "premeštanje", "premeštanja", "premeštanja")}. ${moved ? "Redosled možda nije isti kao na početku, i zadatak to dozvoljava." : "Nije bilo potrebe da se ijedan broj pomeri."}` });
      return f;
    },
    draw(f) {
      const m = [counter(`premeštanja: ${f.moved}`), target(f.val), ...items(f.d, f.total, 74, (i) => (f.answer ? "found" : i === f.i ? f.st || "active" : i === f.last ? "active" : f.i != null && i < f.i ? "seen" : "idle"))];
      if (!f.d.length) m.push(empty);
      if (f.i != null) m.push(below("i", f.i, f.total, 160));
      if (f.last != null && f.last !== f.i) m.push(below("kraj", f.last, f.total, 160), mark.arc("move", mid(f.last, f.total), mid(f.i, f.total), 70, { state: "active", lift: 26 }));
      return [...m, ...formula(236, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pomeranje ostatka niza služi samo tome da se sačuva redosled. Zadatak ga ne traži. Rupa se onda može popuniti bilo kojim brojem, a najlakše je uzeti poslednji: za njim ne ostaje nova rupa, nego se niz skrati.</p>
        <p>To radi metoda <a href="../../concepts/swap-remove.html">swap_remove</a>.</p>`],
      ["Zašto je tačno", `
        <p>Sve vreme važi da levo od <code>i</code> nema nijednog <code>val</code>. Kad broj ostaje, <code>i</code> se pomeri preko njega i to i dalje važi. Kad odlazi, <code>i</code> se ne pomera, pa se levi deo nije promenio. Na kraju je <code>i</code> jednako dužini, dakle ceo niz je levi deo.</p>
        <p>Nijedan drugi broj se ne gubi: poslednji se premešta, a jedino što nestaje je <code>val</code>.</p>`],
      ["Zašto petlja uvek stane", `
        <p>U svakom krugu se ili <code>i</code> poveća za jedan, ili se dužina smanji za jedan. Razmak između njih zato u svakom krugu opadne tačno za jedan, i posle n krugova je nula. To važi i kad je ceo niz sastavljen od broja <code>val</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tačno n krugova. Premeštanja ima najviše onoliko koliko se brojeva uklanja. Ako se iz niza od 100 brojeva uklanja jedan, premesti se jedan broj, a ne njih 99.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Malo premeštanja ne znači i malo vremena", `
        <p>Ovo rešenje premešta najmanje brojeva od svih. Ipak u merenju nije najbrže kad se uklanja svaki drugi broj. U svakom krugu se bira između dva puta: skrati niz ili idi dalje. Kad je ishod nasumičan, procesor ga često pogreši, i ta greška košta više od nekoliko suvišnih upisa.</p>
        <p>Računica se menja ako elementi nisu obični brojevi, nego veliki zapisi. Tada je premeštanje skupo, a ovde ga je najmanje.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>swap_remove(i)</code> vraća uklonjen broj. Ovde nije potreban, pa se povratna vrednost odbacuje.</li>
        <li><code>nums.len()</code> se čita u svakom krugu, i to mora tako, jer se niz skraćuje.</li>
        <li>Bez <code>swap_remove</code> isto može i sa dva indeksa: <code>nums[i] = nums[n - 1]; n -= 1;</code>. Tada niz zadržava dužinu, a <code>n</code> je na kraju <code>k</code>.</li></ul>`],
    ],
  };

  // ---------- 4. čitanje i pisanje ----------
  const rw = {
    id: "citanje_i_pisanje", tab: "4. Čitanje i pisanje", name: "Čitanje i pisanje", file: "read_write", best: true, technique: ["Read and write pointers"], title: "Jedan indeks čita, drugi piše", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "<code>read</code> prolazi kroz ceo niz. Svaki broj se upiše na mesto <code>write</code>, a to mesto napreduje samo ako broj ostaje.",
    pro: "Jedan prolaz, bez dodatne memorije i bez grananja; redosled ostaje isti", con: "Upisuje svaki broj, i kad se ne uklanja nijedan",
    why: [["Prednost", "U svakom krugu se radi potpuno isti posao, pa vreme ne zavisi od toga koji brojevi odlaze."], ["Zašto je bezbedno", "write nikad nije ispred read, pa se ne može prebrisati nešto nepročitano."]],
    frames({ nums, val }) {
      const a = [...nums], n = a.length, f = [];
      let write = 0, self = false, moved = false, drop = false;
      const snap = (o) => f.push({ a: [...a], val, write, ...o });
      snap({ hl: ["let mut write = 0"], say: `${code("write")} je broj do sada zadržanih, a ujedno i mesto za sledećeg. Na početku je nula, jer i prvi broj može da bude ${val}.` });
      for (let read = 0; read < n; read++) {
        const v = a[read], ok = v !== val, at = write;
        a[at] = v;
        snap({ read, at, st: ok ? "found" : "compare", text: ok ? `${v} ≠ val   →   write + 1` : `${v} = val   →   write + 0`, hl: ["nums[write] = value;", "write += usize::from(value != val);"],
          say: ok
            ? `${v} se upisuje na mesto ${at}${at === read ? ", dakle na samo sebe" : ""}. On ostaje, pa ${code("write")} prelazi na ${at + 1}. ${at === read ? (self ? "" : "Dok ništa nije uklonjeno, dva indeksa idu zajedno.") : moved ? "" : `Time je prebrisan broj koji je trebalo ukloniti.`}`
            : `I ${v} se upisuje na mesto ${at}, ali on odlazi. ${drop ? `${code("write")} zato stoji.` : `Zato ${code("write")} ostaje na ${at}, i upis ne važi: sledeći broj ide preko njega. Jeftinije je upisati uzalud nego pitati da li treba.`}` });
        if (ok) { write++; if (at === read) self = true; else moved = true; } else drop = true;
      }
      snap({ done: true, answer: { k: write, nums: a.slice(0, write) }, hl: ["write as i32"], say: `Kraj. Zadržano je ${write}, i to je ${code("k")}. ${n ? "Svaki broj je pročitan i upisan tačno jednom, a redosled je ostao isti." : "Prazan niz ne traži poseban uslov."}` });
      return f;
    },
    draw(f) {
      const n = f.a.length;
      const st = (i) => (f.done ? (i < f.write ? "found" : "dim") : i === f.at ? f.st : i === f.read ? "active" : i < f.write ? "seen" : i < f.read ? "dim" : "idle");
      const m = [counter(`zadržano: ${f.write + (f.st === "found" ? 1 : 0)}`), target(f.val), ...slots(f.a, 108, st)];
      if (!f.done) {
        if (f.read != null) m.push(above("read", f.read, n, 98));
        if (f.write < n) m.push(below("write", f.write, n, 192, f.st || "found"));
        if (f.at != null && f.at !== f.read) m.push(mark.arc("move", mid(f.read, n), mid(f.at, n), 104, { state: f.st, lift: 30 }));
      }
      return [...m, ...formula(284, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Isti postupak kao izabrano rešenje za <a href="../leetcode_0026_remove_duplicates/index.html#citanje_i_pisanje">prethodni zadatak</a>, samo sa drugim uslovom. Tamo se zadržavao broj različit od prethodnog, a ovde broj različit od <code>val</code>. Opšti oblik je na stranici <a href="../../concepts/citanje-i-pisanje.html">Čitanje i pisanje</a>.</p>`],
      ["Zašto se upisuje i broj koji odlazi", `
        <p>Običniji oblik prvo pita, pa upisuje:</p>
        <pre>if nums[read] != val {
    nums[write] = nums[read];
    write += 1;
}</pre>
        <p>On je ispravan i radi isto toliko krugova. Ali procesor ne čeka da sazna ishod uslova, nego ga pogađa i nastavlja. Kad su brojevi za uklanjanje na nasumičnim mestima, često pogreši, i svaki put odbaci započet posao. U probi je takav oblik za 100 brojeva, od kojih odlazi svaki drugi, bio oko pet puta sporiji.</p>
        <p>Ovde se upisuje uvek, a od uslova zavisi samo da li se <code>write</code> uveća za 1 ili za 0. To je obično sabiranje i nema šta da se pogađa. Suvišan upis ne smeta: sledeći broj ide na isto mesto.</p>`],
      ["Zašto write ovde kreće od nule", `
        <p>U prethodnom zadatku je prvi broj sigurno ostajao, pa se kretalo od 1. Ovde i on može da bude za uklanjanje. Uz to niz može da bude prazan, i tada <code>write</code> mora da ostane 0.</p>`],
      ["Zašto se ništa ne gubi", `
        <p><code>write</code> se uvećava najviše jednom po krugu, a <code>read</code> uvek. Zato <code>write</code> nikad ne može da prestigne <code>read</code>. Upisuje se ili na mesto koje je već pročitano ili na ono koje se upravo čita.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po jedno čitanje, upis i poređenje za svaki broj.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Isto u biblioteci", `
        <p><code>Vec</code> ima metodu <a href="../../concepts/retain.html">retain</a>, koja radi isti posao i na kraju skrati niz:</p>
        <pre>nums.retain(|&x| x != val);
nums.len() as i32</pre>
        <p>U stvarnom programu je to prvi izbor, jer se odmah vidi šta ostaje. Testovi ga koriste kao nezavisnu proveru.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>usize::from(value != val)</code> pretvara <code>bool</code> u broj: <code>true</code> je 1, a <code>false</code> je 0.</li>
        <li><code>let value = nums[read];</code> kopira broj, pa posle toga sme da se piše u isti niz. Referenca <code>&nums[read]</code> bi niz držala pozajmljenim, i upis se ne bi preveo.</li></ul>`],
    ],
  };

  LC.start({
    number: 27, title: "Remove Element", difficulty: "Lako", url: "https://leetcode.com/problems/remove-element/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: to je ugrađeni retain",
      summary: "Ukloni iz niza svako pojavljivanje datog broja, u istom nizu.",
      topics: ["Array"],
      techniques: ["Read and write pointers", "In-place modification", "Two pointers"],
      structures: ["Vec"],
      rust: ["retain", "swap_remove", "Slice"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }, { id: "val", label: "val", size: 4 }],
      presets: [
        { label: "LeetCode 2: i poslednji odlazi", values: { nums: "0, 1, 2, 2, 3, 0, 4, 2", val: "2" } },
        { label: "LeetCode 1", values: { nums: "3, 2, 2, 3", val: "3" } },
        { label: "Uklanja se samo prvi", values: { nums: "7, 1, 2, 3, 4, 5, 6", val: "7" } },
        { label: "Broja nema u nizu", values: { nums: "4, 8, 15, 16", val: "9" } },
        { label: "Svi odlaze", values: { nums: "5, 5, 5, 5", val: "5" } },
        { label: "Prazan niz", values: { nums: "", val: "0" } },
      ],
      parse(v) {
        const list = (text, name) => text.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj od 0 naviše.`); return +t; });
        const nums = list(v.nums, "nums"), val = list(v.val, "val");
        if (nums.length > 10) throw new Error("nums: za prikaz treba najviše 10 brojeva.");
        if (nums.some((x) => x > 50)) throw new Error("nums: brojevi treba da budu između 0 i 50.");
        if (val.length !== 1 || val[0] > 100) throw new Error("val: treba jedan broj između 0 i 100.");
        return { nums, val: val[0] };
      },
      random(rnd) {
        const n = Math.floor(rnd() * 11), range = 1 + Math.floor(rnd() * 5);
        return { nums: Array.from({ length: n }, () => Math.floor(rnd() * range)), val: Math.floor(rnd() * (range + 1)) };
      },
      valid({ nums, val }, ans) {
        const want = order(nums.filter((x) => x !== val));
        return ans.k === want.length && String(order(ans.nums)) === String(want);
      },
    },
    scenes: [task, shift, copy, swap, rw],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["half", "odlazi svaki drugi"], ["rare", "odlazi retko koji"], ["most", "ostaje retko koji"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Brojevi koji odlaze su na nasumičnim mestima; u druga dva rasporeda je „retko koji“ otprilike svaki pedeseti. Zadatak dozvoljava najviše 100 brojeva; veći ulazi su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: čitanje i pisanje",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, f, n = 100) => round(at(layout, n)[f] / at(layout, n).read_write), q = at("rare", 100), m = at("most", 100);
        return `<p>Jedan prolaz bez dodatne memorije i bez grananja, a redosled uz to ostaje isti. Za 100 brojeva, što je granica zadatka, kad odlazi svaki drugi, ${x("half", "swap_with_last")} puta je brže od zamene sa poslednjim, ${x("half", "filtered_copy")} puta od novog niza i ${x("half", "shift_left")} puta od izbacivanja.</p>
        <ul><li><b>Zašto ne izbacivanje:</b> za svaki uklonjen broj pomera ceo ostatak niza. Za 10.000 brojeva je već ${x("half", "shift_left", 10000)} puta sporije.</li>
        <li><b>Zašto ne nov niz:</b> traži dodatnu memoriju, a zadatak je izmena u mestu.</li>
        <li><b>Zašto ne zamena sa poslednjim:</b> premešta manje brojeva, ali u svakom krugu ima grananje koje procesor mora da pogodi. Uz to menja redosled. Zadatak to dozvoljava, pa je i ona ispravno rešenje.</li>
        <li><b>Gde izbor nije očigledan:</b> kad je ishod skoro uvek isti, pa ga procesor lako pogađa. Ako od 100 brojeva odlazi retko koji, zamena traži ${round(q.swap_with_last)} ns, a izabrano ${round(q.read_write)} ns. Ako ostaje retko koji, odnos je ${round(m.swap_with_last)} prema ${round(m.read_write)} ns.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Sva moraju da pogledaju svaki broj, jer niz nije sortiran. Razlikuju se po tome šta rade sa rupom koja ostane iza uklonjenog broja.</p>
          <p>Izbacivanje je zatvara odmah, pomeranjem svega iza nje. Nov niz je i nema. Zamena sa poslednjim rupu popuni brojem sa kraja. Čitanje i pisanje pušta rupe da se skupe u jednu, između dva indeksa.</p>`],
        ["Sloboda koja se nije isplatila", `
          <p>Kad zadatak kaže „bilo kojim redom“, to je obično znak da neko rešenje tu slobodu koristi. Ovde je to zamena sa poslednjim, i ona zaista premešta najmanje brojeva.</p>
          <p>Merenje je ipak dalo drugačiji odgovor. Za obične brojeve je upis toliko jeftin da ga ne vredi izbegavati, a pogrešno predviđeno grananje nije. Broj operacija i vreme nisu isto.</p>`],
        ["Zašto raspored menja vreme", `
          <p>Prebaci grafikon između „odlazi svaki drugi“ i „odlazi retko koji“. Broj krugova kod svih linearnih rešenja ostaje isti, a ona sa grananjem se ipak pomere nekoliko puta naviše kad je ishod nepredvidiv. Linija izabranog rešenja stoji.</p>
          <p>Da bi se to videlo, svaki poziv u merenju dobija drugačiji niz. Kad se meri stalno isti, procesor kraće nizove nauči napamet, i zamena sa poslednjim izgleda brža nego što jeste.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Uklanja se po uslovu, a redosled je bitan:</b> <code>retain</code>. To je čitanje i pisanje iz biblioteke.</li>
          <li><b>Uklanja se jedan element na poznatom mestu, a redosled nije bitan:</b> <code>swap_remove</code>.</li>
          <li><b>Stari niz i dalje treba:</b> <code>filter</code> i <code>collect</code>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>retain</code> kao posebno rešenje.</b> Isti postupak kao čitanje i pisanje, samo iz biblioteke. Koristi se u testovima.</li>
          <li><b>Dva pokazivača sa krajeva.</b> Levi traži broj koji odlazi, desni broj koji ostaje, pa se zamene. Ista je ideja kao zamena sa poslednjim, uz nešto manje premeštanja: preskaču se brojevi sa kraja koji i sami odlaze.</li>
          <li><b>Čitanje i pisanje sa <code>if</code>.</b> Ista ideja u običnijem obliku. Opisana je uz <a href="#citanje_i_pisanje">izabrano rešenje</a>, zajedno sa time zašto je na nasumičnom ulazu sporija.</li>
          <li><b>Sortiranje pa isecanje grupe.</b> Jednaki brojevi dođu jedan do drugog, ali sortiranje košta O(n log n), a to ovde ničemu ne služi.</li></ul>`],
      ],
    },
  });
})();
