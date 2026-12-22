// First Missing Positive: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 54, GAP = 12;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const neg = (v) => String(v).replace("-", "−");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);

  // ---------- zajedničko ----------
  /** Nezavisno od scena: prvi broj od 1 koji nije u skupu. */
  const answerOf = (nums) => { const all = new Set(nums); let v = 1; while (all.has(v)) v++; return v; };
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Red polja; `keys` čuva identitet broja kad se premešta. */
  const row = (vals, y, state, sub = (i) => i, key = (i) => "c" + i) => vals.map((v, i) => mark.cell(key(i), left(i, vals.length), y, S, S, neg(v), { sub: sub(i), size: 20, state: state(i, v) }));
  const below = (key, i, n, y, state = "active", text = key) => mark.pointer(key, mid(i, n), y, text, { state });
  const all = (n) => `svi od 1 do ${n}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 320,
    lead: "Dat je niz celih brojeva, bez ikakvog reda. Nađi <b>najmanji pozitivan</b> ceo broj kog u njemu nema. Traži se vreme O(n) i stalna dodatna memorija.",
    frames({ nums }) {
      const n = nums.length, ans = answerOf(nums), f = [];
      f.push({ upto: 0, say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Pozitivni celi brojevi su 1, 2, 3 i tako dalje. Pitanje je na kom od njih se prvi put zapne.` });
      const out = nums.filter((v) => v < 1 || v > n);
      f.push({ upto: 0, range: true, say: `Dole su brojevi od 1 do ${n + 1}. Veći odgovor nije moguć: da bi odgovor bio ${n + 2}, u nizu bi moralo da bude svih ${n + 1} brojeva pre njega, a mesta ima samo ${n}.${out.length ? ` Zato ${out.map(neg).join(", ")} u gornjem redu ne ${out.length === 1 ? "može" : "mogu"} da utiče na odgovor: izvan opsega od 1 do ${n}.`.replace("utiče", out.length === 1 ? "utiče" : "utiču") : ""}` });
      for (let v = 1; v < ans; v++) f.push({ upto: v, v, range: true, say: `Broj ${v} postoji, na mestu ${nums.indexOf(v)}.${nums.indexOf(v) !== nums.lastIndexOf(v) ? " Javlja se više puta, što ništa ne menja: bitno je samo da li ga ima." : ""}` });
      f.push({ upto: ans - 1, range: true, ans, answer: ans, say: ans > n ? `U nizu su ${all(n)}, pa je odgovor prvi sledeći, ${ans}. To je najveći odgovor koji ovaj niz može da ima.` : `Broja ${ans} nema. ${nums.some((v) => v > ans) ? `Što u nizu ima većih od njega nije važno, jer se traži najmanji koji nedostaje.` : ""} Odgovor je ${ans}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.ans ? `odgovor: ${f.ans}` : `brojeva: ${n}`), ...row(nums, 60, (i, v) => (f.v === v ? "found" : f.range && (v < 1 || v > n) ? "dim" : f.range && v <= f.upto ? "seen" : "idle"))];
      if (f.range) for (let v = 1; v <= n + 1; v++) m.push(mark.cell("r" + v, left(v - 1, n + 1), 200, S, S, v, { size: 20, state: v === f.ans ? "compare" : v === f.v ? "found" : v <= f.upto ? "seen" : "ghost" }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Broj redom: jedan, dva, tri… Prvi broj kog u nizu nema je odgovor. Nula i negativni se ne broje, a ponovljeni se broje jednom.</p>
        <p>Bez ograničenja bi zadatak bio lak. Težak je zato što se traži <b>O(n) vreme</b> i <b>O(1) dodatna memorija</b> istovremeno. Sortiranje ne ispunjava prvo, a skup viđenih brojeva ne ispunjava drugo.</p>`],
      ["Najvažnije zapažanje", `
        <p>Odgovor je uvek između 1 i n + 1. Ako niz od n brojeva sadrži baš sve od 1 do n, odgovor je n + 1. Ako bar jedan od njih nedostaje, odgovor je manji.</p>
        <p>Iz toga sledi da je zanimljivih brojeva tačno koliko i mesta u nizu. Na tome počivaju sva tri linearna rešenja: svaki zanimljiv broj može da dobije svoje mesto.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva ima od 1 do 100.000.</b> Prazan niz ne postoji.</li>
        <li><b>Vrednosti su iz celog opsega <code>i32</code>.</b> To uključuje i najmanji, −2.147.483.648. Njemu ne može da se promeni znak, jer bi rezultat bio za jedan veći od najvećeg <code>i32</code>.</li>
        <li><b>Niz sme da se menja.</b> Funkcija ga dobija u vlasništvo, pa su njegova mesta jedina besplatna memorija.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Odgovor n + 1.</b> Za <code>[1, 2, 3]</code> je odgovor 4, iako sva mesta u nizu izgledaju ispravno.</li>
        <li><b>Ponovljeni brojevi.</b> Za <code>[1, 1]</code> je odgovor 2. Rešenje koje menja mesta brojevima ovde lako uđe u beskonačnu petlju.</li>
        <li><b>Najmanji broj u nizu nije polazna tačka.</b> Za <code>[7, 8, 9]</code> je odgovor 1, a ne 10.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Pitaj za 1, pa za 2, pa za 3", height: 250,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki broj od 1 naviše pregleda se niz od početka. Prvi koji se ne nađe je odgovor.",
    pro: "Tri reda koda, i niz ostaje kakav je bio", con: "Za svaki sledeći broj isti niz čita ispočetka",
    why: [["Prednost", "Kad je odgovor mali, gotovo je posle nekoliko čitanja."], ["Mana", "Kad su tu svi brojevi od 1 do n, čitanja ima oko n²/2."]],
    frames({ nums }) {
      const n = nums.length, f = []; let read = 0;
      f.push({ read, hl: ["let mut wanted = 1"], say: "Najmanji pozitivan broj je 1, pa se od njega kreće. Niz se ne menja i ništa se ne pamti osim broja koji se traži." });
      for (let v = 1; ; v++) {
        const at = nums.indexOf(v);
        read += at < 0 ? n : at + 1;
        if (at < 0) { f.push({ read, v, to: n, done: true, answer: v, hl: ["while nums.contains(&wanted)"], say: `Broja ${v} nema ni na jednom od ${n} mesta, pa je to odgovor. Ukupno je pročitano ${read} ${plural(read, "broj", "broja", "brojeva")}, iako ih u nizu ima samo ${n}.` }); return f; }
        f.push({ read, v, at, to: at + 1, hl: ["wanted += 1"], say: `Traži se ${v}. Nađen je na mestu ${at}, posle ${at + 1} ${plural(at + 1, "čitanja", "čitanja", "čitanja")}.${v === 1 ? " Za sledeći broj pretraga opet počinje od mesta 0, jer o redosledu brojeva ništa nije poznato." : ""}` });
      }
    },
    draw(f, { nums }) {
      const n = nums.length;
      return [counter(`pročitano: ${f.read}`), ...row(nums, 70, (i) => (f.v == null ? "idle" : i === f.at ? "found" : i < f.to ? "compare" : "idle")), ...formula(200, f.v == null ? "" : f.done ? `${f.v} nedostaje` : `traži se ${f.v}`)];
    },
    article: [
      ["Ideja", `
        <p>Ovo je doslovno prepisan zadatak. Pitanje „da li je v u nizu“ se postavlja za v = 1, 2, 3… dok odgovor ne bude „ne“. <code>contains</code> za to pregleda niz sleva nadesno i staje na prvom pogotku.</p>`],
      ["Zašto se sigurno zaustavlja", `
        <p>Svaki uspešan krug troši bar jedno mesto u nizu, i to svaki drugo, jer se traže različiti brojevi. Mesta ima n, pa najkasnije krug n + 1 ne uspe.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Najgore je kad su u nizu svi brojevi od 1 do n. Tada za prosečan broj treba pola niza: za 100.000 brojeva oko pet milijardi čitanja.</p>
        <p>Ako je odgovor mali, vreme je mnogo kraće. Kad jedinice nema, niz se pročita tačno jednom, i to je najbrže moguće. Zato ovo rešenje u merenju ima i najbolje i najgore brojke.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <p><code>contains</code> prima referencu, pa stoji <code>&amp;wanted</code>. Kod celih brojeva prevodilac umesto jednog poređenja po koraku često napravi poređenje više brojeva odjednom, i zato je i ovako spor postupak brz na malim nizovima.</p>`],
    ],
  };

  // ---------- 2. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "2. Sortiranje", name: "Sortiranje", file: "sorting", title: "Posle sortiranja se rupa vidi u jednom prolazu", height: 250,
    time: "O(n log n)", space: "O(1)",
    lead: "Kad su brojevi poređani, pozitivni idu redom. Prvo mesto na kom je red prekinut daje odgovor.",
    pro: "Lako se pamti i lako proverava", con: "Sortiranje je sporije od traženog O(n), i uređuje i brojeve koji nisu važni",
    why: [["Prednost", "Bez ikakvog trika, i radi za svaki raspored."], ["Zamka", "Ponovljen broj ne sme da se shvati kao prekid."]],
    frames({ nums }) {
      const a = [...nums].sort((x, y) => x - y), f = []; let w = 1;
      f.push({ a: nums, w: null, hl: [], say: "Brojevi su izmešani, pa se iz jednog pogleda ne vidi šta nedostaje." });
      f.push({ a, w, hl: ["nums.sort_unstable()"], say: "Posle sortiranja su negativni i nula na početku, a pozitivni za njima, rastuće. Traži se prvo 1." });
      for (let i = 0; i < a.length; i++) {
        if (a[i] === w) { w++; f.push({ a, i, w, hit: true, hl: ["wanted += 1"], say: `Na mestu ${i} je ${a[i]}, baš broj koji se čeka. Sada se čeka ${w}.` }); continue; }
        if (a[i] > w) { f.push({ a, i, w, done: true, answer: w, hl: ["break;"], say: `Na mestu ${i} je ${a[i]}, a čekao se ${w}. Svi dalje su bar toliko veliki, pa ${w} sigurno nedostaje.` }); return f; }
        f.push({ a, i, w, hl: ["if x == wanted {"], say: `Na mestu ${i} je ${neg(a[i])}, manje od ${w}. ${a[i] < 1 ? "Nije pozitivan" : "To je ponovljen broj, već prebrojan"}, pa se preskače.` });
      }
      f.push({ a, w, done: true, answer: w, hl: ["let mut wanted = 1"], say: `Niz je pročitan do kraja bez prekida, pa je odgovor ${w}, broj koji se sledeći čekao.` });
      return f;
    },
    draw(f) {
      return [counter(f.w == null ? "pre sortiranja" : "posle sortiranja"), ...row(f.a, 70, (i) => (f.i == null ? (f.done ? "seen" : "idle") : i === f.i ? (f.hit ? "found" : f.done ? "compare" : "active") : i < f.i ? "seen" : "idle")), ...formula(200, f.w == null ? "" : f.done ? `${f.w} nedostaje` : `čeka se ${f.w}`)];
    },
    article: [
      ["Ideja", `
        <p>U sortiranom nizu su svi brojevi koji su važni jedan do drugog. Dovoljno je pamtiti koji se broj čeka. Kad se pojavi, čeka se sledeći. Kad se pojavi veći, čekani sigurno ne postoji.</p>`],
      ["Tri ishoda za svaki broj", `
        <ul><li><b>Manji od čekanog.</b> Negativan, nula ili ponovljen. Preskače se.</li>
        <li><b>Jednak čekanom.</b> Čeka se sledeći.</li>
        <li><b>Veći od čekanog.</b> Nađena je rupa, i petlja se prekida.</li></ul>
        <p>Ako petlja stigne do kraja bez prekida, odgovor je broj koji se tada čeka. Zato n + 1 nije poseban slučaj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Prolaz je linearan, ali sortiranje nije. Za 100.000 brojeva to je oko 17 puta više koraka nego što zadatak želi.</p>
        <p><b>Memorija, O(1).</b> <code>sort_unstable</code> sortira u samom nizu, bez pomoćnog.</p>`],
      ["Šta se ovde baca", `
        <p>Sortiranje poređa i brojeve koji su veći od n, i sve negativne, iako nijedan od njih ne može da bude odgovor. Za ovaj zadatak je potrebno mnogo manje: samo da svaki broj od 1 do n stane na svoje mesto. To radi <a href="#svoje_mesto">četvrto rešenje</a>, i zato mu logaritam nije potreban.</p>`],
    ],
  };

  // ---------- 3. tabela ----------
  const table = {
    id: "tabela", tab: "3. Tabela viđenih", name: "Tabela viđenih", file: "seen_table", title: "Broj je ujedno i mesto u tabeli", height: 350,
    time: "O(n)", space: "O(n)",
    lead: "Odgovor je najviše n + 1, pa je dovoljna tabela za brojeve od 1 do n. Svaki broj označi svoje polje, a prvo neoznačeno je odgovor.",
    pro: "Linearno, kratko, i najbrže kad su svi brojevi u opsegu", con: "Tabela je još jedan niz, a zadatak traži stalnu memoriju",
    why: [["Prednost", "Svaki broj se obradi jednim upisom, bez heša."], ["Mana", "Ne ispunjava uslov o memoriji."]],
    frames({ nums }) {
      const n = nums.length, seen = Array(n + 1).fill(false), f = [];
      const snap = (o) => f.push({ seen: [...seen], ...o });
      snap({ hl: ["let mut seen = vec![false; n + 1]"], say: `Tabela ima polja od 0 do ${n}. Polje 0 se ne koristi, ali zbog njega broj v stoji baš na mestu v, pa nema oduzimanja.` });
      nums.forEach((v, i) => {
        if (v < 0) { snap({ i, hl: ["let Ok(value) = usize::try_from(x) else {"], say: `Broj ${neg(v)} je negativan. Pretvaranje u <code>usize</code> ne uspeva, i prelazi se na sledeći.` }); return; }
        if (v > n) { snap({ i, hl: ["if let Some(mark) = seen.get_mut(value) {"], say: `Broj ${v} je veći od ${n}. Polja ${v} nema, pa ${code("get_mut")} vraća ${code("None")}. Ništa se ne gubi: takav broj ne može da bude odgovor, niti da ga pomeri.` }); return; }
        const again = seen[v]; seen[v] = true;
        snap({ i, v, hl: ["*mark = true"], say: v === 0 ? "Nula označava polje 0, koje se na kraju ne gleda." : `Broj ${v} označava polje ${v}.${again ? " Ono je već bilo označeno, pa se ništa ne menja." : ""}` });
      });
      const ans = answerOf(nums);
      snap({ ans, done: true, answer: ans, hl: [ans > n ? "missing.unwrap_or(n + 1) as i32" : "let missing = (1..=n).find(|&value| !seen[value])"], say: ans > n ? `Sva polja od 1 do ${n} su označena, pa ${code("find")} ne nalazi ništa. Odgovor je ${n + 1}.` : `Tabela se čita od polja 1. Prvo neoznačeno je ${ans}, i to je odgovor.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.done ? `odgovor: ${f.ans}` : "čitaju se brojevi")];
      m.push(...row(nums, 60, (i) => (f.done ? "seen" : i === f.i ? (f.v != null ? "found" : "compare") : f.i != null && i < f.i ? "seen" : "idle")));
      m.push(label("ls", 182, "seen"));
      f.seen.forEach((s, v) => m.push(mark.cell("s" + v, left(v, n + 1), 200, S, S, s ? "da" : "", { sub: v, size: 18, state: v === 0 ? "dim" : f.done ? (v === f.ans ? "compare" : v < f.ans ? "found" : s ? "seen" : "ghost") : v === f.v ? "found" : s ? "seen" : "ghost" })));
      return [...m, ...formula(318, f.done && f.ans > n ? `sva polja su puna, odgovor je ${f.ans}` : "")];
    },
    article: [
      ["Ideja", `
        <p>Skup viđenih brojeva bi rešio zadatak, ali bi za svaki broj računao heš. Pošto su zanimljivi samo brojevi od 1 do n, dovoljan je običan niz u kom je broj ujedno i mesto. To je <a href="../../concepts/direktno-adresiranje.html">direktno adresiranje</a>.</p>`],
      ["Zašto brojevi van opsega ne smetaju", `
        <p>Nula i negativni nisu pozitivni, pa nikad nisu odgovor. Broj veći od n bi mogao da bude važan samo kad bi odgovor bio veći od njega, a odgovor je najviše n + 1 i to tek kad su u nizu tačno brojevi od 1 do n, dakle kad takvog i nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz kroz niz i jedan kroz tabelu.</p>
        <p><b>Memorija, O(n).</b> Jedan bajt po broju, za 100.000 brojeva oko 100 KB. To je četiri puta manje od samog niza, ali i dalje raste sa n, pa uslov zadatka nije ispunjen.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/try-from.html"><code>usize::try_from(x)</code></a> vraća grešku za negativan broj. Obično <code>x as usize</code> bi od −1 napravilo ogroman broj, bez ikakvog upozorenja.</li>
        <li><code>get_mut</code> vraća <code>None</code> kad mesto ne postoji, pa je provera gornje granice sadržana u njemu.</li>
        <li><a href="../../concepts/let-else.html">let … else</a> drži glavni tok neuvučenim: ono što ne valja odmah odlazi na sledeći krug.</li></ul>`],
      ["Korak do stalne memorije", `
        <p>Tabela ima isti broj polja kao i niz. Pitanje je može li niz da posluži kao sopstvena tabela. Može, na dva načina: broj se odnese na svoje mesto, ili se na njegovom mestu ostavi oznaka. To su sledeća dva rešenja.</p>`],
    ],
  };

  // ---------- 4. svaki broj na svoje mesto ----------
  const place = {
    id: "svoje_mesto", tab: "4. Svoje mesto", name: "Svaki na svoje mesto", file: "own_place", title: "Broj v ide na mesto v − 1", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Brojevi od 1 do n se zamenama dovode svaki na svoje mesto. Posle toga prvo mesto na kom stoji pogrešan broj otkriva koji nedostaje.",
    pro: "Niz na kraju izgleda skoro sortirano, pa se odgovor vidi golim okom", con: "Zamene skaču po celom nizu, što je na velikim ulazima sporo",
    why: [["Prednost", "Bez dodatne memorije, i svaki broj se premešta najviše jednom."], ["Zamka", "Bez provere jednakih se dva ista broja menjaju zauvek."]],
    frames({ nums }) {
      const a = [...nums], n = a.length, ids = a.map((_, i) => i), f = []; let swaps = 0;
      const snap = (o) => f.push({ a: [...a], ids: [...ids], swaps, ...o });
      const WH = "while nums[i] >= 1 && nums[i] as usize <= n {", SW = "nums.swap(i, home)";
      snap({ hl: ["for i in 0..n {"], say: `Ispod svakog mesta piše koji broj tu pripada: na mestu 0 je 1, na mestu 1 je 2, i tako do ${n}. Cilj je da svaki broj iz opsega dođe na svoje mesto.` });
      for (let i = 0; i < n; i++) {
        let moved = false;
        while (a[i] >= 1 && a[i] <= n) {
          const h = a[i] - 1, v = a[i];
          if (a[h] === v) { snap({ i, home: h, stop: true, hl: ["if nums[home] == nums[i] {"], say: h === i ? `Na mestu ${i} je ${v}, tačno koji treba.${moved ? "" : " Ništa se ne menja."}` : `Broj ${v} pripada na mesto ${h}, ali tamo već stoji isti takav. Zamena ništa ne bi promenila, i petlja nikad ne bi stala. Zato se ovaj primerak ostavlja gde jeste.` }); break; }
          const other = a[h];
          [a[i], a[h]] = [a[h], a[i]]; [ids[i], ids[h]] = [ids[h], ids[i]]; swaps++;
          snap({ i, home: h, swap: true, hl: [SW], say: `Broj ${v} pripada na mesto ${h}, pa se menja sa brojem ${neg(other)} koji je tamo bio. Sada je ${v} na svom mestu i više se neće pomerati. Na mesto ${i} je stigao ${neg(other)}, i odmah se gleda i on.` });
          moved = true;
        }
        if (a[i] < 1 || a[i] > n) snap({ i, off: true, hl: [WH], say: `Na mestu ${i} je ${neg(a[i])}. ${a[i] < 1 ? "Nije pozitivan" : `Veći je od ${n}`}, pa za njega mesta nema. Ostaje tu dok ga neki drugi ne istisne.` });
      }
      const at = a.findIndex((v, i) => v !== i + 1), ans = at < 0 ? n + 1 : at + 1;
      snap({ at, done: true, answer: ans, hl: ["let missing = (0..n).find(|&i| nums[i] != i as i32 + 1)"], say: at < 0 ? `Na svakom mestu je pravi broj, pa su u nizu ${all(n)}. Odgovor je ${ans}. Zamena je bilo ${swaps}.` : `Prvo pogrešno mesto je ${at}. Da je broj ${ans} u nizu, stajao bi tu. Odgovor je ${ans}, a zamena je bilo ${swaps}.` });
      return f;
    },
    draw(f) {
      const n = f.a.length, m = [counter(`zamena: ${f.swaps}`)];
      m.push(...row(f.a, 100, (i, v) => (f.done ? (i === f.at ? "compare" : f.at < 0 || i < f.at ? "found" : "dim") : f.swap && i === f.home ? "found" : f.stop && i === f.home ? "found" : i === f.i ? (f.off || f.stop ? "compare" : "active") : v === i + 1 ? "seen" : "idle"), () => "", (i) => "n" + f.ids[i]));
      f.a.forEach((_, i) => m.push(mark.text("w" + i, mid(i, n), 180, i + 1, { anchor: "middle", cls: "label", size: 16 })));
      m.push(mark.text("lw", W / 2, 206, "gore: broj koji tu pripada", { anchor: "middle", cls: "label", size: 15 }));
      if (f.swap) m.push(mark.arc("swap", mid(f.i, n), mid(f.home, n), 94, { state: "found" }));
      if (f.i != null) m.push(below("i", f.i, n, 224));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ovo je <a href="../../concepts/ciklicna-zamena.html">ciklična zamena</a>. Broj sam kaže gde mu je mesto, pa poređenje sa drugim brojevima nije potrebno. Kad svi zauzmu svoja mesta, niz se čita kao prozivka: prvi koji nije tu nedostaje.</p>`],
      ["Zašto while, a ne if", `
        <p>Posle zamene na mestu <code>i</code> stoji broj koji je došao sa drugog mesta. Ako bi se odmah prešlo dalje, on možda nikad ne bi bio obrađen, jer se petlja unazad ne vraća. Zato se na istom mestu ostaje dok ne stigne broj bez mesta, ili dok svoje mesto ne nađe zauzeto.</p>`],
      ["Zašto je to O(n), iako je petlja u petlji", `
        <p>Svaka zamena dovede jedan broj na <b>konačno</b> mesto. Odatle se više ne pomera: kad petlja stigne do njega, on je već gde treba, a drugi primerak istog broja ne pravi zamenu. Mesta ima n, pa je i zamena najviše n, za sve krugove zajedno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše n zamena, n krugova i jedan završni prolaz.</p>
        <p><b>Memorija, O(1).</b></p>
        <p>U merenju je ovo rešenje ipak sporije od oznaka kad ima mnogo brojeva iz opsega. Svaka zamena piše na dva mesta i, što je važnije, sledeći korak čeka broj koji je upravo stigao. Procesor zato ne može da radi nekoliko koraka unapred.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Granica se proverava <b>pre</b> pretvaranja: <code>nums[i] &gt;= 1</code> štiti <code>as usize</code> od negativnih, a i od oduzimanja jedinice od najmanjeg <code>i32</code>.</li>
        <li><code>swap(i, home)</code> menja dva elementa istog niza. Dve promenljive reference na isti niz Rust ne bi dozvolio.</li>
        <li><code>missing.unwrap_or(n)</code> pokriva slučaj kad je svuda pravi broj.</li></ul>`],
      ["Gde se još koristi", `
        <p>Isti postupak rešava svaki zadatak u kom niz od n mesta sadrži brojeve od 1 do n ili od 0 do n: koji broj nedostaje, koji je dvaput, koji su svi ponovljeni.</p>`],
    ],
  };

  // ---------- 5. oznaka u znaku ----------
  const signs = {
    id: "oznake", tab: "5. Oznaka u znaku", name: "Oznaka u znaku broja", file: "sign_marks", best: true, technique: ["Sign as a marker"], title: "Minus na mestu v − 1 znači „v je viđen“", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Niz služi kao sopstvena tabela. Broj ostaje gde jeste, a na mestu koje pripada broju v se menja samo znak. Prvo mesto bez minusa je odgovor.",
    pro: "Linearno, bez dodatne memorije, i svaki broj se obradi u jednom potezu", con: "Na kraju su u nizu izmenjeni i znakovi i vrednosti",
    why: [["Zašto je izabrano", "Ispunjava oba uslova, a od dva takva rešenja je brže kad ima mnogo brojeva iz opsega."], ["Zamka", "Ponovljen broj ne sme da vrati znak na plus."]],
    frames({ nums }) {
      const a = [...nums], n = a.length, f = [], bad = a.filter((v) => v <= 0).length;
      const snap = (o) => f.push({ a: [...a], ...o });
      snap({ raw: true, hl: ["let n = nums.len()"], say: "Zanimljivi su samo pozitivni brojevi, pa minus nema korisno značenje. Zato može da posluži kao oznaka. Prvo treba ukloniti minuse koji su već u nizu." });
      a.forEach((v, i) => { if (v <= 0) a[i] = n + 1; });
      snap({ clean: nums.flatMap((v, i) => (v <= 0 ? [i] : [])), hl: ["*x = n as i32 + 1;"], say: bad ? `Nula i negativni ne mogu da budu odgovor. Na njihovo mesto se upisuje ${n + 1}, broj za koji se ionako zna da je van opsega. Posle ovoga je svaki minus naša oznaka.` : `Ovde nema nule ni negativnih, pa se ništa ne menja. Inače bi na njihovo mesto došlo ${n + 1}, broj van opsega.` });
      for (let i = 0; i < n; i++) {
        const v = Math.abs(a[i]), was = a[i] < 0;
        if (v > n) { snap({ i, off: true, hl: ["if value <= n {"], say: `Na mestu ${i} je ${v}, veći od ${n}. Njegovog mesta nema u nizu, pa se preskače.` }); continue; }
        const again = a[v - 1] < 0; a[v - 1] = -Math.abs(a[v - 1]);
        snap({ i, to: v - 1, again, hl: ["nums[value - 1] = -nums[value - 1].abs()"], say: `Na mestu ${i} je ${neg(nums[i] > 0 && was ? -v : v)}${was ? `. Minus je oznaka za broj ${i + 1}, a sama vrednost je ${v}` : ""}. ${again ? `Mesto ${v - 1} već ima minus, jer je ${v} viđen ranije. Zato se prvo uzima apsolutna vrednost: samo promena znaka bi oznaku skinula.` : `Broj ${v} je viđen, pa mesto ${v - 1} dobija minus. Vrednost na njemu se time ne gubi.`}` });
      }
      const at = a.findIndex((v) => v > 0), ans = at < 0 ? n + 1 : at + 1;
      snap({ at, done: true, answer: ans, hl: ["let missing = nums.iter().position(|&x| x > 0)"], say: at < 0 ? `Svako mesto ima minus, dakle viđeni su ${all(n)}. Odgovor je ${ans}.` : `Prvo mesto bez minusa je ${at}. Ono pripada broju ${ans}, a njega niko nije označio. Odgovor je ${ans}.` });
      return f;
    },
    draw(f) {
      const n = f.a.length, m = [counter(f.done ? `odgovor: ${f.answer}` : f.raw ? "polazni niz" : f.clean ? "čišćenje" : "označavanje")];
      m.push(...row(f.a, 100, (i, v) => (f.done ? (i === f.at ? "compare" : f.at < 0 || i < f.at ? "found" : "dim") : f.clean ? (f.clean.includes(i) ? "active" : "idle") : i === f.to ? (f.again ? "compare" : "found") : i === f.i ? (f.off ? "compare" : "active") : !f.raw && v < 0 ? "seen" : "idle"), () => ""));
      f.a.forEach((_, i) => m.push(mark.text("w" + i, mid(i, n), 180, i + 1, { anchor: "middle", cls: "label", size: 16 })));
      m.push(mark.text("lw", W / 2, 206, "gore: broj čija je oznaka na tom mestu", { anchor: "middle", cls: "label", size: 15 }));
      if (f.to != null && f.to !== f.i) m.push(mark.arc("to", mid(f.i, n), mid(f.to, n), 94, { state: f.again ? "compare" : "found" }));
      if (f.i != null) m.push(below("i", f.i, n, 224));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Tabela viđenih za svaki broj čuva jedno „da“ ili „ne“. U nizu za to već postoji slobodan bit: znak. Posle čišćenja su svi brojevi pozitivni, pa znak ne nosi nikakav podatak, i sme da se iskoristi. Više o tome je na stranici <a href="../../concepts/oznaka-u-znaku.html">Oznaka u znaku broja</a>.</p>
        <pre>posle čišćenja   3   4   8   1   9   1   2      n = 7
posle oznaka    −3  −4  −8  −1   9   1   2
pripada broju    1   2   3   4   5   6   7
prvi bez minusa je peti, dakle nedostaje 5</pre>`],
      ["Dva podatka u jednom polju", `
        <p>Na mestu <code>i</code> istovremeno stoje dve stvari koje nemaju veze jedna sa drugom:</p>
        <ul><li><b>apsolutna vrednost</b> je broj koji je tu bio od početka i tek treba da se obradi;</li>
        <li><b>znak</b> kaže da li je negde u nizu viđen broj i + 1.</li></ul>
        <p>Zato se pri čitanju uvek uzima apsolutna vrednost. Kad bi se to zaboravilo, označen broj bi izgledao kao negativan i bio bi preskočen.</p>`],
      ["Zašto baš n + 1 umesto negativnih", `
        <p>Na to mesto mora da dođe broj koji je pozitivan, a ne označava ništa. Svaki veći od n odgovara. Nula ne bi valjala: nula nema znak, pa takvo mesto kasnije ne bi moglo da dobije oznaku.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tri prolaza: čišćenje, označavanje i traženje prvog bez minusa.</p>
        <p><b>Memorija, O(1).</b> Nekoliko promenljivih.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/unsigned-abs.html"><code>unsigned_abs()</code></a> vraća broj bez znaka i radi za svaku vrednost. Posle čišćenja bi i obično <code>abs()</code> bilo bezbedno, jer najmanjeg <code>i32</code> više nema.</li>
        <li><code>for x in &amp;mut nums</code> daje promenljive reference, pa se vrednost menja kroz <code>*x</code>.</li>
        <li>U drugoj petlji stoji <code>for i in 0..n</code>, a ne prolaz po elementima: u istom koraku se jedno mesto čita, a drugo menja, i takvu pozajmicu iterator ne bi dozvolio.</li>
        <li><code>position</code> vraća mesto, a ako takvog nema, <code>unwrap_or(n)</code> daje n. Dodavanjem jedinice se dobija i odgovor n + 1.</li></ul>`],
      ["Cena ovog postupka", `
        <p>Niz je posle poziva izmenjen. Funkcija ga ovde poseduje, pa to niko ne vidi. Ako niz treba i posle, mogao bi da se vrati: polja koja nisu bila očišćena bi se samo prebacila na plus. Ali negativni su nepovratno prepisani.</p>`],
    ],
  };

  LC.start({
    number: 41, title: "First Missing Positive", difficulty: "Teško", url: "https://leetcode.com/problems/first-missing-positive/",
    meta: {
      date: "2026-12-13",
      card: "čeka: Najmanji slobodan broj",
      summary: "Nađi najmanji pozitivan ceo broj kog u nizu nema, bez dodatne memorije.",
      topics: ["Array", "Hash table"],
      techniques: ["Brute force", "Sorting", "Direct addressing", "Cyclic sort", "Sign as a marker"],
      structures: ["Vec"],
      rust: ["let else", "if let", "try_from", "unsigned_abs"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }],
      presets: [
        { label: "Negativan, prevelik i ponovljen", values: { nums: "3, 4, -1, 1, 9, 1, 2" } },
        { label: "LeetCode 1", values: { nums: "1, 2, 0" } },
        { label: "LeetCode 2", values: { nums: "3, 4, -1, 1" } },
        { label: "LeetCode 3: nema jedinice", values: { nums: "7, 8, 9, 11, 12" } },
        { label: "Tu su svi od 1 do n", values: { nums: "4, 1, 5, 2, 3" } },
        { label: "Dva ista", values: { nums: "1, 1" } },
        { label: "Duga kružna zamena", values: { nums: "6, 1, 2, 3, 4, 5" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return +t + 0; });
        if (!nums.length || nums.length > 9) throw new Error("nums: za prikaz treba od 1 do 9 brojeva.");
        if (nums.some((x) => Math.abs(x) > 999)) throw new Error("nums: za prikaz treba broj između −999 i 999.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 9), low = Math.floor(rnd() * 3), span = 1 + Math.floor(rnd() * (n + 4));
        return { nums: Array.from({ length: n }, () => Math.floor(rnd() * span) + 1 - low) };
      },
      valid: ({ nums }, ans) => ans === answerOf(nums),
    },
    scenes: [task, brute, sorting, table, place, signs],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["all", "svi od 1 do n"], ["mixed", "pola van opsega"], ["large", "skoro svi van opsega"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Gruba sila za „svi od 1 do n“ nije merena iznad 10.000, jer bi trajala predugo.",
      verdictTitle: "Izabrano: oznaka u znaku broja",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), one = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at("all", 10000), m = at("mixed", 10000), l = at("large", 10000), us = (v) => `${one(v / 1000)} µs`;
        const pct = (x, y) => num(Math.round(Math.abs(x / y - 1) * 100));
        return `<p>Zadatak traži O(n) vreme i O(1) memoriju, a to ispunjavaju samo dva rešenja. Od njih je ovo brže kad ima šta da se radi: za 10.000 brojeva od 1 do n traje ${us(a.sign_marks)}, a premeštanje na svoje mesto ${us(a.own_place)}.</p>
        <ul><li><b>Zašto ne svaki na svoje mesto:</b> ista složenost i memorija, ali zamene čekaju jedna drugu. Kad su svi brojevi u opsegu, sporije je ${one(a.own_place / a.sign_marks)} puta, a kad ih je pola van njega ${one(m.own_place / m.sign_marks)} puta.${l.own_place < l.sign_marks ? ` Kad su skoro svi van opsega, zamena nema, pa je ono brže za ${pct(l.own_place, l.sign_marks)} %.` : ""}</li>
        <li><b>Zašto ne tabela viđenih:</b> ${a.seen_table < a.sign_marks ? `najbrža je, ${us(a.seen_table)} u istom merenju, ali` : "linearna je, ali"} traži još jedan niz, a zadatak to izričito ne dozvoljava. Kad tog uslova nema, uzmi nju: kod je jasniji i ulaz ostaje netaknut.</li>
        <li><b>Zašto ne sortiranje:</b> O(n log n), i za 10.000 brojeva ${one(a.sorting / a.sign_marks)} puta sporije.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²) u najgorem slučaju, za 10.000 brojeva ${one(a.brute_force / 1e6)} ms. Zanimljivo je da je na nasumičnim brojevima najbrža, ${us(l.brute_force)}: tamo jedinice obično nema, pa je posao gotov posle jednog čitanja.</li></ul>`;
      },
      article: [
        ["Jedna ideja, tri mesta za podatak", `
          <p>Tri linearna rešenja rade isto: za svaki broj od 1 do n pamte da li je viđen. Razlikuju se po tome gde to upisuju.</p>
          <ul><li><b>Tabela</b> koristi novu memoriju, jedno polje po broju.</li>
          <li><b>Svoje mesto</b> koristi raspored: viđen je onaj broj koji stoji gde treba.</li>
          <li><b>Oznaka u znaku</b> koristi bit koji u nizu već postoji, a ne služi ničemu.</li></ul>`],
        ["Zašto raspored toliko menja brojke", `
          <p>Kod grube sile vreme zavisi od <b>odgovora</b>, a ne samo od dužine niza. Uporedi prvi i treći raspored: isti kod, ista dužina, a razlika je više od hiljadu puta za duge nizove. Složenost najgoreg slučaja opisuje prvi.</p>
          <p>Kod ostalih utiče koliko brojeva ima mesto u nizu. Kad je to nepredvidivo, kao u srednjem rasporedu, procesor često pogrešno pogađa, i to usporava i tabelu i oznake.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Memorija nije uslov:</b> tabela viđenih. Najlakše se čita i ne kvari ulaz.</li>
          <li><b>Memorija jeste uslov, a niz sme da se menja:</b> oznaka u znaku.</li>
          <li><b>Treba i spisak svih koji nedostaju, ili niz posle i dalje treba da bude čitljiv:</b> svaki na svoje mesto.</li>
          <li><b>Brojevi su bez znaka:</b> svaki na svoje mesto, jer nema bita koji bi poslužio kao oznaka.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skup viđenih, <code>HashSet</code>.</b> Isto što i tabela, samo što za svaki broj računa heš. Kad je opseg ovako mali, obična tabela je bolja u svemu.</li>
          <li><b>Tabela od bitova.</b> Osam puta manja od tabele sa <code>bool</code>, ali i dalje raste sa n.</li>
          <li><b>Razdvajanje pre označavanja.</b> Negativni se prvo premeste na kraj, pa se označava samo prednji deo. Ista ideja kao izabrano rešenje, sa jednim korakom više.</li>
          <li><b>Oznaka dodavanjem broja n + 1.</b> Umesto znaka se na mesto doda n + 1, a prava vrednost je ostatak pri deljenju. Radi i za brojeve bez znaka, ali je deljenje skuplje od promene znaka.</li></ul>`],
      ],
    },
  });
})();
