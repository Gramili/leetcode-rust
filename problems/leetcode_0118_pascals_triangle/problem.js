// Pascal's Triangle: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, MAX = 7, S = 46, P = 52, CH = 38, RH = 58, Y = 22, HEIGHT = Y + MAX * RH + 40;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsWord = (n) => `${n} ${plural(n, "red", "reda", "redova")}`;
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  const calls = (n) => `${n} ${plural(n, "poziv", "poziva", "poziva")}`;
  const spot = (r, c) => `(${r}, ${c})`;
  const cellCount = (n) => (n * (n + 1)) / 2;

  /** C(n, k) preko faktorijela, nezavisno od scena. */
  const factorial = (n) => { let f = 1n; for (let i = 2n; i <= n; i++) f *= i; return f; };
  const choose = (n, k) => Number(factorial(n) / (factorial(k) * factorial(n - k)));
  const triangle = (n) => Array.from({ length: n }, (_, r) => Array.from({ length: r + 1 }, (_, c) => choose(r, c)));

  // ---------- zajedničko crtanje ----------
  const cx = (r, c) => C + (c - r / 2) * P, cy = (r) => Y + r * RH;
  /** Trougao od n redova; look(r, c) vraća { text, state, sub }. */
  function pyramid(n, look) {
    const out = [];
    for (let r = 0; r < n; r++) {
      out.push(mark.text("r" + r, C - (n / 2) * P - 18, cy(r) + 25, r, { anchor: "end", cls: "label", size: 13 }));
      for (let c = 0; c <= r; c++) {
        const { text = "", state = "ghost", sub } = look(r, c);
        out.push(mark.cell(`v${r}_${c}`, cx(r, c) - S / 2, cy(r), S, CH, text, { state, sub, size: 17 }));
      }
    }
    return out;
  }
  const line = (n, t, o = {}) => mark.text("line", C, cy(n) + 18, t ?? "", { anchor: "middle", size: 18, ...o });
  /** Dve linije iz reda iznad ka polju (r, c). */
  const parents = (r, c) => [[r - 1, c - 1, "L"], [r - 1, c, "R"]].map(([a, b, k]) => mark.link("p" + k, cx(a, b), cy(a) + CH + 1, cx(r, c), cy(r) - 1, { state: "compare" }));
  /** Polje na kom se rekurzija i formula pokazuju korak po korak. */
  const sample = (n) => (n >= 5 ? [4, 2] : n >= 3 ? [2, 1] : null);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Trougao u kome je svaki broj zbir dva iznad njega", height: HEIGHT,
    lead: "Dat je broj redova. Treba vratiti toliko prvih redova Paskalovog trougla, svaki kao poseban niz. Na ivicama su jedinice, a svaki unutrašnji broj je zbir dva broja iznad sebe.",
    frames({ n }) {
      const all = triangle(n), f = [];
      const snap = (upTo, o) => f.push({ upTo, ...o });
      snap(0, { say: `Traži se ${rowsWord(n)}. Vrh je samo jedan broj, jedinica. To je red sa indeksom <b>0</b>, a ne 1, i taj pomak je najčešći izvor grešaka u ovom zadatku.` });
      if (n > 1) snap(1, { say: "Drugi red ima dva broja. Oba su na ivici, pa su jedinice: iznad svakog od njih postoji samo jedan broj." });
      if (n > 2) snap(2, { at: [2, 1], say: "Treći red ima prvi unutrašnji broj. Iznad njega su dve jedinice, pa je on 1 + 1 = <b>2</b>." });
      for (let r = 3; r < n; r++) snap(r, { at: [r, Math.floor(r / 2)], say: `Red sa indeksom ${r} ima ${r + 1} ${plural(r + 1, "broj", "broja", "brojeva")}. Istaknut je ${all[r][Math.floor(r / 2)]} = ${all[r - 1][Math.floor(r / 2) - 1]} + ${all[r - 1][Math.floor(r / 2)]}.${r === 3 ? " Red se čita isto sleva i zdesna, i tako je u svakom redu." : r === 4 ? " Zbir celog reda je 16, dvaput više nego u redu iznad." : ""}` });
      snap(n - 1, { ok: true, answer: all, say: `To je ceo odgovor: ${rowsWord(n)}, ukupno ${cellCount(n)} ${plural(cellCount(n), "broj", "broja", "brojeva")}. Svaki od njih mora da se upiše, pa nijedno rešenje ne može da uradi manje od toga.` });
      return f;
    },
    draw: (f, { n }) => [...(f.at ? parents(...f.at) : []), ...pyramid(n, (r, c) => (r > f.upTo ? {} : { text: choose(r, c), state: f.ok ? "found" : f.at && r === f.at[0] && c === f.at[1] ? "active" : f.at && r === f.at[0] - 1 && (c === f.at[1] || c === f.at[1] - 1) ? "compare" : r === f.upTo ? "active" : "seen" }))],
    article: [
      ["Šta se traži", `
        <p>Prvih ${code("numRows")} redova Paskalovog trougla. Odgovor je niz nizova: prvi ima jedan element, drugi dva, i tako redom.</p>
        <pre>numRows = 5
[[1], [1,1], [1,2,1], [1,3,3,1], [1,4,6,4,1]]

numRows = 1
[[1]]</pre>
        <p>Trougao se obično crta kao piramida, ali u memoriji piramide nema. Svaki red počinje od mesta 0. Dva broja „iznad“ mesta j su zato u prethodnom redu na mestima <b>j − 1 i j</b>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>${code("numRows")} je od 1 do 30. Nula redova se ne traži.</li>
        <li>Najveći broj koji se pojavi je 77.558.760, u sredini tridesetog reda. U ${code("i32")} staje bez problema.</li></ul>
        <p>Da je granica veća, prelivanje bi postalo deo zadatka. Red sa indeksom 33 je poslednji koji staje u ${code("i32")}, a upravo on je granica u nastavku, <b>Pascal's Triangle II</b>.</p>`],
      ["Šta su ti brojevi", `
        <p>Broj u redu n na mestu k je C(n, k), ${concept("binomni-koeficijenti", "binomni koeficijent")}: na koliko načina može da se izabere k od n stvari. Redovi i mesta se broje od nule.</p>
        <p>Pravilo sabiranja tada ima jasno značenje. Izdvoj jednu od n stvari. Ako je izabrana, među ostalih n − 1 treba još k − 1. Ako nije, treba svih k. To su baš dva broja iznad.</p>`],
      ["Donja granica posla", `
        <p>Za n redova odgovor ima n(n + 1) / 2 brojeva, za 30 redova 465. Zato je O(n²) najbolje moguće vreme. Pitanje u ovom zadatku nije kako smanjiti broj upisanih brojeva, nego koliko košta <b>svaki pojedinačan</b>.</p>`],
      ["Četiri načina", `
        <ol><li>Svaki broj rekurzijom, po definiciji.</li>
        <li>Svaki broj formulom, nezavisno od drugih.</li>
        <li>Svaki broj iz svog levog suseda, jednim množenjem i jednim deljenjem.</li>
        <li>Svaki broj iz reda iznad, jednim sabiranjem.</li></ol>
        <p>Redom, svaki sledeći više koristi ono što je već izračunato.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Za svaki broj kreni od početka", height: HEIGHT,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Pravilo „zbir dva broja iznad“ se prepiše kao rekurzija i pozove za svako mesto odgovora. Tačno je, ali svaki broj ponovo gradi ceo trougao iznad sebe.",
    pro: "Definicija prepisana u kod, bez ikakvih nizova", con: "Svaki novi red udvostručuje posao",
    why: [["Prednost", "Lako se proveri, pa je dobra za poređenje sa ostalima."], ["Mana", "Za 30 redova pravi više od dve milijarde poziva."]],
    frames({ n }) {
      const f = [], done = new Set(), pick = sample(n);
      const EDGE = "if col == 0 || col == row {", LEFT = "let left = value(row - 1, col - 1);", RIGHT = "let right = value(row - 1, col);", SUM = "left + right", EACH = ".map(|row| (0..=row)";
      let total = 0, edges = 0;
      const snap = (o) => f.push({ done: new Set(done), total, ...o });
      for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) {
        const asked = {}, stack = [], slow = pick && pick[0] === r && pick[1] === c;
        let step = 0;
        const walk = (a, b) => {
          total++; step++; asked[a + "_" + b] = (asked[a + "_" + b] ?? 0) + 1; stack.push(a + "_" + b);
          const again = asked[a + "_" + b] > 1, edge = b === 0 || b === a, now = () => ({ target: [r, c], asked: { ...asked }, stack: [...stack], at: a + "_" + b });
          if (slow) snap({ ...now(), edge, hl: [edge ? EDGE : LEFT], say: step === 1 ? `Na redu je mesto ${spot(r, c)}. ${r > 2 ? `Oba broja iznad njega već stoje u odgovoru, ali rekurzija to <b>ne zna</b> i računa ih ponovo. Prvo levi.` : "Nije na ivici, pa treba zbir dva broja iznad. Prvo se pita levi."}`
            : edge ? `Poziv za ${spot(a, b)}: ivica, vraća se 1.${again ? ` Isto mesto je pitano već ${times(asked[a + "_" + b])}.` : ""}`
            : `Poziv za ${spot(a, b)}. ${again ? "<b>Ovo mesto je malopre već izračunato</b>, a odgovor je bačen. Sve ispočetka." : "Nije ivica, pa i za njega trebaju dva broja iznad."}` });
          const v = edge ? 1 : walk(a - 1, b - 1) + walk(a - 1, b);
          stack.pop();
          return v;
        };
        const value = walk(r, c), here = { target: [r, c], asked, stack: [], finished: true };
        done.add(r + "_" + c);
        if (value > 1 || (r === 2 && c === 1)) snap({ ...here, hl: [slow ? SUM : RIGHT], say: slow ? `Zbir je <b>${value}</b>, a za njega je bilo potrebno ${calls(step)}. Broj ispod polja kaže koliko puta je to polje pitano. Jedinica na dnu rekurzije ima tačno ${value}, jer je svaki broj u trouglu na kraju zbir jedinica.` : `Mesto ${spot(r, c)} je ${value}, uz ${calls(step)}.${r === 2 ? " Sam broj i dva iznad njega." : r === 3 && c === 1 ? " Broj iznad njega se ne čita iz odgovora, nego se opet računa." : r > 4 ? ` Broj poziva je uvek dvaput veći od rezultata, manje jedan: 2 · ${value} − 1.` : ""}` });
        else if (edges++ === 0) snap({ ...here, hl: [EDGE], say: "Za vrh trougla se funkcija odmah zaustavi: prvo i poslednje mesto u redu su uvek 1." });
        else if (r === 1 && c === 1) snap({ ...here, hl: [EDGE], say: "I drugi red ima samo ivice. Ivica uvek košta jedan poziv, pa se dalje neće posebno prikazivati." });
      }
      snap({ ok: true, answer: triangle(n), hl: [EACH], say: `Trougao je gotov posle ${total} poziva, a ima samo ${cellCount(n)} ${plural(cellCount(n), "broj", "broja", "brojeva")}. ${n > 3 ? "Svaki sledeći red bi ovaj broj približno udvostručio." : "Za ovako malo redova ponavljanja skoro da i nema."}` });
      return f;
    },
    draw(f, { n }) {
      return [...pyramid(n, (r, c) => {
        const k = r + "_" + c, mine = f.target && f.target[0] === r && f.target[1] === c, seen = f.asked?.[k];
        return { text: f.done.has(k) ? choose(r, c) : mine ? "?" : "", sub: seen && !mine ? `×${seen}` : "", state: f.ok ? "found" : f.at === k || (mine && f.finished) ? "active" : f.stack?.includes(k) ? "compare" : seen ? (f.finished ? "compare" : "seen") : f.done.has(k) ? "dim" : "ghost" };
      }), line(n, `ukupno poziva: ${f.total}`, { cls: "label", size: 15 })];
    },
    article: [
      ["Ideja", `
        <p>Definicija trougla je već rekurzivna, pa se samo prepiše:</p>
        <pre>broj(red, mesto) = 1                                  na ivici
broj(red, mesto) = broj(red − 1, mesto − 1)
                 + broj(red − 1, mesto)               inače</pre>
        <p>Glavna funkcija zatim prođe kroz sva mesta odgovora i za svako pozove ovu ${concept("rekurzija", "rekurziju")}.</p>`],
      ["Zašto je tačno", `
        <p>Svaki poziv prelazi u red iznad, pa se posle najviše n koraka mora stići do ivice. Ivica je poznata, a sve ostalo je definicija. Nema ničega što bi moglo da promakne.</p>`],
      ["Odakle toliko posla", `
        <p>Rekurzija se zaustavlja samo na jedinicama, i te jedinice sabira. Broj 6 je zato nastao kao 1 + 1 + 1 + 1 + 1 + 1, uz šest poziva koji vraćaju jedinicu i pet koji sabiraju. Za broj v je to uvek <b>2v − 1</b> poziva.</p>
        <p>Posao je dakle srazmeran <b>vrednosti</b> broja, a ne njegovom mestu. Za 77.558.760 u tridesetom redu je to preko 155 miliona poziva, samo za jedno polje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ).</b> Zbir reda sa indeksom r je 2ʳ, pa je zbir celog trougla 2ⁿ − 1, a poziva ima oko dvaput toliko. Za 20 redova to je 2.096.940 poziva, a za 30 redova 2.147.483.181.</p>
        <p><b>Memorija, O(n)</b>, ne računajući odgovor: istovremeno je otvoren najviše po jedan poziv za svaki red.</p>`],
      ["Zašto ovde ne pomaže pamćenje", `
        <p>Uobičajen lek za ponovljene pozive je ${concept("memoizacija", "memoizacija")}: tabela u koju se upisuje sve što je izračunato. Ali ta tabela bi bila <b>sam odgovor</b>. Čim se to primeti, rekurzija više nije potrebna. Dovoljno je da se redovi prave odozgo nadole, a brojevi iznad čitaju iz već gotovog reda. To je poslednje rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("value")} je napisana unutar ${code("generate")}, pa se celo rešenje kopira odjednom.</li>
        <li>Unutrašnji ${code("collect()")} pravi jedan red, a spoljašnji niz redova. Koji tip treba, Rust zaključi iz povratnog tipa ${code("Vec&lt;Vec&lt;i32&gt;&gt;")}.</li>
        <li>${code("0..=row")} uključuje i ${code("row")}, jer red sa indeksom ${code("row")} ima jedan broj više. Sa ${code("0..row")} bi svakom redu nedostajala poslednja jedinica.</li></ul>`],
    ],
  };

  // ---------- 2. formula za svako polje ----------
  const each = {
    id: "formula", tab: "2. Formula po polju", name: "Formula za svako polje", file: "each_cell", title: "Svaki broj je C(n, k), pa se izračuna sam za sebe", height: HEIGHT,
    time: "O(n³)", space: "O(1)",
    lead: "Broj na mestu k u redu n je broj izbora k od n stvari. Za njega postoji formula, pa trougao iznad uopšte ne treba gledati.",
    pro: "Do bilo kog broja se stiže pravo, bez ostatka trougla", con: "Kad treba ceo trougao, isti međurezultati se računaju mnogo puta",
    why: [["Prednost", "Ovo je pravi izbor kad treba samo jedan broj."], ["Mana", "Traže se svi, a nijedan ne pomaže sledećem."]],
    frames({ n }) {
      const f = [], done = new Set(), pick = sample(n);
      const FOLD = "(1..=k).fold(1, |value, i| value * (n - k + i) / i)", MIN = "let k = k.min(n - k);", EACH = ".map(|n| (0..=n)";
      let rounds = 0;
      const snap = (o) => f.push({ done: new Set(done), rounds, ...o });
      for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) {
        const k = Math.min(c, r - c), slow = pick && pick[0] === r && pick[1] === c;
        // Međurezultati C(r - k + i, i) leže na kraćoj kosoj liniji od ivice do polja.
        const way = Array.from({ length: k + 1 }, (_, i) => [r - k + i, c <= r - c ? i : c]);
        if (slow) {
          snap({ way: way.slice(0, 1), target: [r, c], calc: `C(${r}, ${c})`, hl: [MIN], say: `Mesto ${spot(r, c)} je C(${r}, ${c}). Petlja ima onoliko krugova koliko se stvari bira, ovde ${k}, i počinje od jedinice.` });
          for (let i = 1; i <= k; i++) { rounds++; const before = choose(r - k + i - 1, i - 1), by = r - k + i; snap({ way: way.slice(0, i + 1), target: [r, c], calc: `${before} · ${by} / ${i} = ${(before * by) / i}`, hl: [FOLD], say: `Krug ${i}: ${before} · ${by} = ${before * by}, pa podeljeno sa ${i} je <b>${(before * by) / i}</b>.${i < k ? ` To nije slučajan međurezultat, nego broj sa mesta ${spot(way[i][0], way[i][1])}, koji je već u odgovoru.` : i > 1 ? " Prvo se množi, pa deli. Obrnutim redom bi se decimale odsekle." : ""}` }); }
        } else rounds += k;
        done.add(r + "_" + c);
        if (slow) continue;
        if (r === 0) snap({ way, target: [r, c], calc: "C(0, 0) = 1", hl: [EACH], say: "Prolazi se kroz sva mesta. Za k = 0 petlja nema nijedan krug i ostaje početna jedinica." });
        else if (k > 0) snap({ way, target: [r, c], calc: `C(${r}, ${c}) = ${choose(r, c)}`, hl: [c > r - c ? MIN : FOLD], say: c > r - c ? `Mesto ${spot(r, c)}: izabrati ${c} je isto što i izostaviti ${k}, pa je dovoljno ${k} ${plural(k, "krug", "kruga", "krugova")} umesto ${c}. Rezultat je ${choose(r, c)}.` : `Mesto ${spot(r, c)}: ${k} ${plural(k, "krug", "kruga", "krugova")}, rezultat ${choose(r, c)}.${k > 1 ? " Istaknuta polja su brojevi kroz koje je račun usput prošao, opet iz početka." : ""}` });
      }
      snap({ ok: true, answer: triangle(n), hl: [EACH], say: `Trougao je gotov posle ${rounds} ${plural(rounds, "kruga", "kruga", "krugova")} petlje. Nijedan broj nije pročitan iz reda iznad, pa bi mogli da se računaju bilo kojim redom, čak i istovremeno.` });
      return f;
    },
    draw(f, { n }) {
      const way = new Set((f.way ?? []).map((p) => p.join("_")));
      return [...pyramid(n, (r, c) => {
        const k = r + "_" + c, mine = f.target && f.target[0] === r && f.target[1] === c;
        return { text: f.done.has(k) || way.has(k) ? choose(r, c) : mine ? "?" : "", state: f.ok ? "found" : mine ? "active" : way.has(k) ? "compare" : f.done.has(k) ? "dim" : "ghost" };
      }), line(n, f.ok ? "" : f.calc)];
    },
    article: [
      ["Ideja", `
        <p>C(n, k) je broj načina da se od n stvari izabere k. Računa se bez faktorijela, jednim množenjem i jednim deljenjem po krugu:</p>
        <pre>C(5, 2):   1 · 4 / 1 = 4
           4 · 5 / 2 = 10</pre>
        <p>Posle kruga i vrednost je C(n − k + i, i). To je i sam broj iz trougla, i zato je uvek ceo.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo sabiranja i broj izbora su ista stvar: oba broja zadovoljavaju C(n, k) = C(n − 1, k − 1) + C(n − 1, k) i oba imaju jedinice na ivicama. Ako se dva trougla slažu na ivicama i grade po istom pravilu, slažu se svuda. Detaljnije: ${concept("binomni-koeficijenti", "Binomni koeficijenti")}.</p>`],
      ["Šta pokazuje slika", `
        <p>Međurezultati leže na kosoj liniji, od ivice do traženog polja. Svako novo polje prolazi celu svoju liniju, iako su svi brojevi na njoj već izračunati. To je ista vrsta viška kao u gruboj sili, samo mnogo manja: linija umesto celog trougla iznad.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³).</b> Polja ima oko n² / 2, a svako traži do n / 2 krugova. Za 30 redova je to 2.135 krugova, svaki sa deljenjem. Poslednje rešenje za isti odgovor ima 406 sabiranja.</p>
        <p><b>Memorija, O(1)</b>, ne računajući odgovor.</p>`],
      ["Zamke", `
        <ul><li><b>Red množenja i deljenja.</b> ${code("(n - k + i) / i * value")} odseca decimale pre množenja i daje pogrešan broj.</li>
        <li><b>Prelivanje.</b> Proizvod pre deljenja je veći od rezultata. Za 30 redova još staje u ${code("i32")}, a za koji red više ne bi.</li>
        <li><b>Faktorijeli.</b> Formula n! / (k! (n − k)!) je ista, ali 13! već ne staje u ${code("i32")}, a 21! ni u ${code("u64")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("fold", "fold")} nosi jednu vrednost kroz opseg. Ovde je to isto što i promenljiva i petlja ${code("for")}, samo bez ${code("mut")}.</li>
        <li>${code("1..=k")} za k = 0 je prazan opseg, pa ${code("fold")} vrati početnu vrednost 1. Ivica zato ne traži poseban uslov.</li>
        <li>${code("let k = k.min(n - k);")} napravi novu promenljivu istog imena. Stara dalje ne može greškom da se upotrebi.</li></ul>`],
    ],
  };

  // ---------- 3. niz red ----------
  const along = {
    id: "niz_red", tab: "3. Niz red", name: "Množenje niz red", file: "along_row", title: "Sledeći broj u redu iz prethodnog u istom redu", height: HEIGHT,
    time: "O(n²)", space: "O(1)",
    lead: "Dva susedna broja u istom redu se razlikuju samo za jedan razlomak. Zato se ceo red dobija iz početne jedinice, bez pogleda u red iznad.",
    pro: "Jedna operacija po broju, a svaki red nastaje nezavisno od ostalih", con: "Ta operacija sadrži deljenje, a međurezultat je veći od rezultata",
    why: [["Prednost", "Kad treba samo jedan red, ne mora da se prave svi pre njega."], ["Mana", "Deljenje je mnogo skuplje od sabiranja, a sledeće mora da sačeka prethodno."]],
    frames({ n }) {
      const f = [], done = new Set(), START = "let mut value = 1;", STEP = "value = value * (n - k + 1) / k;", PUSH = "rows.push(row);";
      let ops = 0;
      const snap = (o) => f.push({ done: new Set(done), ops, ...o });
      for (let r = 0; r < n; r++) {
        done.add(r + "_0");
        snap({ r, c: 0, hl: [START], say: r === 0 ? "Prvi red je samo početna jedinica, i petlja nema nijedan krug." : `Red ${r} počinje od 1, jer se nula stvari bira na jedan način.${r === 1 ? " Red iznad se ne gleda." : ""}` });
        for (let k = 1; k <= r; k++) {
          const before = choose(r, k - 1), by = r - k + 1, after = choose(r, k);
          done.add(r + "_" + k); ops++;
          snap({ r, c: k, calc: `${before} · ${by} / ${k} = ${after}`, hl: [STEP], say: `k = ${k}: ${before} · ${by} = ${before * by}, podeljeno sa ${k} je <b>${after}</b>.${r === 2 && k === 1 ? " Množi se brojem stvari koje još nisu izabrane, a deli brojem izabranih." : r === 3 && k === 2 ? " Razlomak je 2 / 2, pa se broj ne menja. To je sredina reda." : r === 4 && k === 3 ? " Od sredine nadalje je razlomak manji od 1, i brojevi opadaju istim putem kojim su rasli." : r > 2 && k === r ? " Na kraju se uvek vrati na 1, što je usput i provera računa." : ""}` });
        }
      }
      snap({ ok: true, answer: triangle(n), hl: [PUSH], say: `Trougao je gotov posle ${ops} ${plural(ops, "množenja i deljenja", "množenja i deljenja", "množenja i deljenja")}. Nijedan red nije čitao drugi.` });
      return f;
    },
    draw: (f, { n }) => [...pyramid(n, (r, c) => ({ text: f.done.has(r + "_" + c) ? choose(r, c) : "", state: f.ok ? "found" : !f.done.has(r + "_" + c) ? "ghost" : r === f.r ? (c === f.c ? "active" : c === f.c - 1 ? "compare" : "seen") : "dim" })), line(n, f.ok ? "" : f.calc)],
    article: [
      ["Ideja", `
        <p>Prethodno rešenje za svako polje računa sve iz početka. A susedi u istom redu su već u prostoj vezi:</p>
        <pre>C(n, k) = C(n, k − 1) · (n − k + 1) / k</pre>
        <p>Zato se jedna vrednost nosi niz red, i u svakom koraku se od nje dobije sledeći broj.</p>`],
      ["Zašto je tačno", `
        <p>Pođi od izabranih k − 1 stvari i dodaj još jednu. Kandidata ima n − k + 1. Ali ista grupa od k stvari tako nastane k puta, jednom za svaku od njih kao poslednju dodatu. Zato se deli sa k.</p>
        <p>Iz ovog objašnjenja sledi i da je deljenje bez ostatka: proizvod broji svaku grupu tačno k puta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: jedno množenje i jedno deljenje po broju, za 30 redova 435.</p>
        <p><b>Memorija, O(1)</b>, ne računajući odgovor. Nosi se jedna vrednost.</p>`],
      ["Zašto ista složenost nije isto vreme", `
        <p>Sabiranje dva cela broja traje jedan takt procesora, a deljenje dvadesetak i više. Uz to svaki krug čeka rezultat prethodnog, pa procesor ne može da radi više koraka odjednom. Poređenje pokazuje koliko to iznosi na ovom zadatku.</p>`],
      ["Na ivici prelivanja", `
        <p>Najveći broj u odgovoru je 77.558.760, ali proizvod pre deljenja stigne do <b>1.163.381.400</b>. To je više od polovine opsega ${code("i32")}. Već u sledećem redu, sa indeksom 30, proizvod bi bio 2.326.762.800 i ne bi stao, iako bi rezultat stao.</p>
        <p>Ovde je ${code("i32")} dakle ispravan samo zbog granice od 30 redova. Ko isti kod prenese u Pascal's Triangle II, gde indeks ide do 33, dobija grešku koja se vidi tek na najvećim ulazima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U ${code("value * (n - k + 1) / k")} se računa sleva nadesno, pa množenje dolazi pre deljenja i bez dodatnih zagrada.</li>
        <li>${concept("with-capacity", "with_capacity")} odmah zauzme mesta za ceo red. Bez toga bi niz pri dodavanju rastao i usput prepisivao već upisano.</li>
        <li>Prelivanje u probnom prevođenju prekida program, a u konačnom tiho daje pogrešan broj. Test zato pušta baš najveći ulaz.</li></ul>`],
    ],
  };

  // ---------- 4. iz reda iznad ----------
  const previous = {
    id: "iz_reda_iznad", tab: "4. Iz reda iznad", name: "Iz reda iznad", file: "from_previous", best: true, technique: ["Dynamic programming"], title: "Saberi susedne parove iz gotovog reda", height: HEIGHT,
    time: "O(n²)", space: "O(1)",
    lead: "Red iznad je već deo odgovora, pa se samo pročita. Svaki susedni par u njemu daje jedan unutrašnji broj novog reda, a na krajeve se dodaju jedinice.",
    pro: "Jedno sabiranje po broju, bez množenja, deljenja i opasnosti od prelivanja", con: "Do nekog reda može da se stigne samo preko svih redova pre njega",
    why: [["Zašto ovo", "Najmanji mogući posao: svaki broj se upiše jednom, posle jednog sabiranja."], ["Kada ne", "Kad treba samo jedan red. Tada se ostali prave uzalud."]],
    frames({ n }) {
      const f = [], done = new Set(["0_0"]), TOP = "rows.push(vec![1]);", NEW = "let mut row = Vec::with_capacity(n + 1);", ABOVE = "let above = &rows[n - 1];", ADD = "row.extend(above", PUSH = "rows.push(row);";
      let sums = 0;
      const snap = (o) => f.push({ done: new Set(done), ...o });
      snap({ r: 0, c: 0, hl: [TOP], say: "Vrh trougla je dat. Sve ostalo se dobija iz njega." });
      for (let r = 1; r < n; r++) {
        done.add(r + "_0");
        snap({ r, c: 0, hl: [ABOVE, NEW], say: r === 1 ? `Red ${r}. Pre njega je u odgovoru gotov red ${r - 1}. Novi red počinje jedinicom, i unapred se zna da ima ${r + 1} broja.` : `Red ${r}: leva ivica je 1. Iznad ima ${r} ${plural(r, "broj", "broja", "brojeva")}, dakle ${r - 1} ${plural(r - 1, "susedni par", "susedna para", "susednih parova")}.` });
        for (let c = 1; c < r; c++) {
          const a = choose(r - 1, c - 1), b = choose(r - 1, c);
          done.add(r + "_" + c); sums++;
          snap({ r, c, pair: true, calc: `${a} + ${b} = ${a + b}`, hl: [ADD], say: `Par (${a}, ${b}) daje <b>${a + b}</b>.${r === 2 ? " Dva broja iznad su u nizu na mestima 0 i 1, a zbir ide na mesto 1." : r === 3 && c === 1 ? " Prvi par u redu iznad." : r === 3 && c === 2 ? " Prozor se pomeri za jedno mesto. Broj 2 učestvuje u oba para, i zato se zbir reda udvostručuje." : ""}` });
        }
        done.add(r + "_" + r);
        snap({ r, c: r, hl: [PUSH], say: `Desna ivica je 1, i red ${r} se dodaje u odgovor.${r === 1 ? " Parova iznad nije ni bilo, jer je tamo samo jedan broj." : r === 2 ? " Od sada je on red iznad." : ""}` });
      }
      snap({ ok: true, answer: triangle(n), hl: [PUSH], say: `Trougao je gotov posle ${sums} ${plural(sums, "sabiranja", "sabiranja", "sabiranja")}. Ništa osim samog odgovora nije bilo u memoriji.` });
      return f;
    },
    draw(f, { n }) {
      return [...(f.pair ? parents(f.r, f.c) : []), ...pyramid(n, (r, c) => {
        const have = f.done.has(r + "_" + c);
        return { text: have ? choose(r, c) : "", state: f.ok ? "found" : !have ? "ghost" : r === f.r ? (c === f.c ? "active" : "seen") : r === f.r - 1 ? (f.pair && (c === f.c || c === f.c - 1) ? "compare" : "idle") : "dim" };
      }), line(n, f.ok ? "" : f.calc)];
    },
    article: [
      ["Ideja", `
        <p>Pravilo iz definicije je isto kao u gruboj sili. Razlika je odakle dolaze dva broja iznad: ovde su već napisani, u prethodnom redu odgovora. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")} u najčistijem obliku. Tabela međurezultata je sam odgovor, pa dodatna memorija ne treba.</p>`],
      ["Zašto je tačno", `
        <p>Red 0 je tačan po definiciji. Ako je red n − 1 tačan, onda je tačan i red n: krajevi su jedinice, a svaki unutrašnji broj je zbir baš onog para koji definicija traži. Redovi se prave odozgo nadole, pa je red iznad uvek gotov kad zatreba.</p>`],
      ["Koliko parova, toliko brojeva", `
        <p>Red od n brojeva ima n − 1 susednih parova. Novi red ima n + 1 brojeva, od toga dva na krajevima, dakle takođe n − 1 unutrašnjih. Brojevi se slažu sami, pa nema indeksa koji bi mogao da pobegne za jedan:</p>
        <pre>iznad     1   3   3   1
parovi     1+3 3+3 3+1
novi    1   4   6   4   1</pre>
        <p>Isto važi i za red 1. Iznad njega je samo jedan broj, parova nema, i ostaju dve jedinice. Poseban slučaj nije potreban.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>, i bolje ne može, jer toliko brojeva ima odgovor. Za 30 redova je to 406 sabiranja.</p>
        <p><b>Memorija, O(1)</b>, ne računajući odgovor.</p>
        <p>Pri ovako malo posla najveći deo vremena odlazi na <b>zauzimanje memorije</b>: svaki red je poseban niz, pa za n redova ima n + 1 zauzimanja. To plaćaju sva rešenja, jer ga nameće oblik odgovora.</p>`],
      ["Sabiranje bez prelivanja", `
        <p>Zbir je uvek sam broj iz odgovora. Ne postoji međurezultat veći od onoga što se ionako upisuje. Ako odgovor staje u ${code("i32")}, staje i ceo račun. Rešenja sa množenjem tu osobinu nemaju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows(2)")} daje sve susedne parove kao isečke od dva broja. Niz od jednog broja nema nijedan, i to nije greška.</li>
        <li>${concept("extend", "extend")} dodaje sve odjednom. Broj parova je unapred poznat, pa ne mora da proverava mesto pre svakog upisa.</li>
        <li>${code("above")} je pozajmljeni red iz ${code("rows")}. Dok pozajmica traje, u ${code("rows")} ne može da se dodaje. Poslednji put se koristi u ${code("extend")}, pa je ${code("rows.push(row)")} posle toga dozvoljen.</li>
        <li>Tip ${code("Vec&lt;Vec&lt;i32&gt;&gt;")} je napisan uz ${code("rows")}, jer Rust već u ${code("&rows[n - 1]")} mora da zna šta je unutra.</li></ul>`],
    ],
  };

  LC.start({
    number: 118, title: "Pascal's Triangle", difficulty: "Lako", url: "https://leetcode.com/problems/pascals-triangle/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: sabiranje dva suseda iz reda iznad je gotovo rešenje samo za ovaj trougao",
      summary: "Napravi prvih n redova Paskalovog trougla, gde je svaki broj zbir dva iznad njega.",
      topics: ["Binomial coefficients", "Math", "Array", "Recursion"],
      techniques: ["Dynamic programming", "Brute force", "Recursion"],
      structures: ["Vec"],
      rust: ["extend", "fold", "windows", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "numRows", size: 4 }],
      presets: [
        { label: "6 redova", values: { n: "6" } },
        { label: "LeetCode 1", values: { n: "5" } },
        { label: "LeetCode 2: samo vrh", values: { n: "1" } },
        { label: "Samo ivice", values: { n: "2" } },
        { label: "Najveći za prikaz", values: { n: "7" } },
      ],
      parse(v) {
        const t = v.n.trim();
        if (!/^\d+$/.test(t)) throw new Error("Potreban je ceo broj.");
        if (+t < 1 || +t > MAX) throw new Error(`Za prikaz treba broj od 1 do ${MAX}.`);
        return { n: +t };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX) }),
      valid: ({ n }, v) => JSON.stringify(v) === JSON.stringify(triangle(n)),
    },
    scenes: [task, brute, each, along, previous],
    compare: {
      nLabel: "broj redova",
      layouts: [["rows", "jedini ulaz je broj redova"]],
      race: [5, 10, 20],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Zadatak dozvoljava do 30 redova. Vreme uključuje zauzimanje memorije za odgovor, ali ne i njeno oslobađanje, jer je ono isto za sve. Gruba sila nije merena preko 20 redova.",
      verdictTitle: "Izabrano: iz reda iznad",
      verdict(bench, num) {
        const at = (n) => bench.rows.find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => (v >= 1e6 ? `${num(Math.round(v / 1e5) / 10)} ms` : v >= 1e4 ? `${num(Math.round(v / 1e3))} µs` : `${num(Math.round(v))} ns`);
        const top = at(30), b = at(20), small = at(2), keys = ["brute_force", "each_cell", "along_row"];
        const lost = bench.rows.flatMap((r) => keys.filter((k) => r[k] != null && r[k] < r.from_previous * 0.97).map((k) => `${{ brute_force: "gruba sila", each_cell: "formula", along_row: "množenje niz red" }[k]} za n = ${r.n} (${ns(r[k])} prema ${ns(r.from_previous)})`));
        return `<p>Svaki broj odgovora dobija jednim sabiranjem, a manje od toga nema. Za 30 redova, najveći dozvoljeni ulaz, traje ${ns(top.from_previous)}.</p>
        <ul><li><b>Zašto ne množenje niz red:</b> složenost je ista, ali za 30 redova traje ${ns(top.along_row)}, dakle ${x(top.along_row / top.from_previous)} puta duže. Razlika je cena deljenja.</li>
        <li><b>Zašto ne formula za svako polje:</b> ${ns(top.each_cell)}, ili ${x(top.each_cell / top.from_previous)} puta duže. Iste brojeve računa više puta.</li>
        <li><b>Zašto ne gruba sila:</b> već za 20 redova traje ${ns(b.brute_force)}, prema ${ns(b.from_previous)}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde."} Za dva reda su sva četiri rešenja između ${ns(Math.min(...Object.entries(small).filter(([k]) => k !== "n").map(([, v]) => v)))} i ${ns(Math.max(...Object.entries(small).filter(([k]) => k !== "n").map(([, v]) => v)))}, jer se tu skoro sve svodi na zauzimanje memorije.</li></ul>`;
      },
      article: [
        ["Koliko se koristi ono što je već izračunato", `
          <p>Sva četiri rešenja daju iste brojeve. Razlikuju se samo po tome odakle novi broj polazi:</p>
          <ul><li><b>Gruba sila</b> polazi od jedinica na ivici, za svaki broj iznova.</li>
          <li><b>Formula</b> polazi od jedinice i prođe kosu liniju do traženog polja.</li>
          <li><b>Množenje niz red</b> polazi od levog suseda.</li>
          <li><b>Iz reda iznad</b> polazi od dva gotova broja, i samo ih sabere.</li></ul>
          <p>Pouka je šira od ovog zadatka: kad se traži cela tabela, sama tabela je najbolja memorija za međurezultate.</p>`],
        ["Formula nije uvek napredak", `
          <p>U zadatku <a href="../leetcode_0062_unique_paths/index.html#formula">Unique Paths</a> je ista formula izabrano rešenje, a sabiranje po tabeli je ostalo iza nje. Ovde je obrnuto. Razlika je u pitanju: tamo se tražio <b>jedan</b> broj, a ovde <b>svi</b>. Formula preskače ostatak tabele, ali to ne vredi ništa ako ostatak ionako mora da se upiše.</p>`],
        ["Dva rešenja sa istim O(n²)", `
          <p>Na grafikonu se množenje niz red i sabiranje iz reda iznad razilaze kako n raste, iako im je složenost ista. Jedno po broju plaća deljenje, a drugo sabiranje. Uz to, zbirovi u jednom redu ne zavise jedan od drugog, pa procesor može da ih radi po nekoliko odjednom. Kod množenja svaki korak čeka prethodni.</p>
          <p>Zbog zauzimanja memorije razlika za mali broj redova skoro da se ne vidi. Tu je izbor stvar jasnoće, a ne brzine.</p>`],
        ["Kada koje izabrati", `
          <ul><li><b>Ceo trougao, ili mnogo koeficijenata:</b> iz reda iznad.</li>
          <li><b>Jedan red:</b> množenje niz red, ali sa širim tipom za proizvod.</li>
          <li><b>Jedan broj:</b> formula za to polje.</li>
          <li><b>Ostaci po modulu:</b> opet iz reda iznad. Sabiranje po modulu radi, a deljenje po modulu traži poseban postupak.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pola reda, pa ogledalo.</b> Red je simetričan, pa je dovoljno izračunati polovinu. Broj sabiranja se prepolovi, ali upisa ostaje isto. To je ista ideja uz više koda, pa nema svoju scenu.</li>
          <li><b>Rekurzija sa pamćenjem.</b> Tabela za pamćenje bi bila sam odgovor, kao što piše uz grubu silu.</li>
          <li><b>Jedan radni red koji se prepisuje.</b> Ovde bi svaki put morao da se kopira u odgovor. Smisao ima kad se traži samo poslednji red.</li>
          <li><b>Gotova tabela od 465 brojeva.</b> Moguća je, jer je granica 30, ali ne objašnjava ništa.</li></ul>`],
      ],
    },
  });
})();
