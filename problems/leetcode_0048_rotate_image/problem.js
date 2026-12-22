// Rotate Image: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 42, P = 46, Y = 44, H = 316;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const at = (r, c) => `(${r}, ${c})`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);

  const turned = (m) => m.map((_, r) => m.map((_, c) => m[m.length - 1 - c][r]));
  /** Raspored mesta: na (r, c) stoji broj koji je na početku bio na mestu id. */
  const start = (n) => Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => r * n + c));
  const read = (m, ids) => ids.map((row) => row.map((id) => m[Math.floor(id / m.length)][id % m.length]));

  const left = (n, mid) => mid - (n * P - (P - S)) / 2;
  const size = (v) => (String(v).length > 3 ? 14 : 18);
  /** Brojevi redova i kolona oko matrice. */
  function frame(n, mid, key) {
    const x0 = left(n, mid), m = [];
    for (let i = 0; i < n; i++) m.push(mark.text(key + "c" + i, x0 + i * P + S / 2, Y - 9, i, { anchor: "middle", cls: "label", size: 13 }), mark.text(key + "r" + i, x0 - 11, Y + i * P + S / 2 + 5, i, { anchor: "end", cls: "label", size: 13 }));
    return m;
  }
  /** Brojevi se prate po početnom mestu, pa se pri svakoj promeni vidi kretanje. */
  function grid(m, ids, mid, state, key = "v") {
    const n = m.length, x0 = left(n, mid), out = [];
    ids.forEach((row, r) => row.forEach((id, c) => {
      if (id == null) return out.push(mark.cell(`${key}hole${r}_${c}`, x0 + c * P, Y + r * P, S, S, "", { state: "ghost" }));
      const v = m[Math.floor(id / n)][id % n];
      out.push(mark.cell(key + id, x0 + c * P, Y + r * P, S, S, v, { state: state(r, c, id), size: size(v) }));
    }));
    return out;
  }
  const bottom = (t) => mark.text("formula", C, H - 14, t, { anchor: "middle", size: 17, cls: "strong" });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Okreni tabelu za 90 stepeni", height: H,
    lead: "Data je kvadratna matrica. Okreni je za 90 stepeni u smeru kazaljke na satu, <b>u mestu</b>, dakle bez druge matrice.",
    frames({ m }) {
      const n = m.length, a = start(n), b = turned(a), f = [];
      f.push({ ids: a, ring: "top", say: `Matrica ima ${n} ${plural(n, "red", "reda", "redova")} i isto toliko kolona. Obeležen je prvi red: ${m[0].join(", ")}.` });
      f.push({ ids: b, ring: "top", say: n > 1 ? "Posle okretanja je prvi red postao poslednja kolona. Čita se odozgo nadole, istim redosledom." : "Jedan broj okretanjem ostaje gde je i bio." });
      f.push({ ids: b, ok: true, text: "(red, kolona) → (kolona, n − 1 − red)", answer: read(m, b), say: `Pravilo za svako polje: kolona postaje red, a red kolona, brojano od kraja. Ovde je n − 1 = ${n - 1}. Teškoća je u tome da na svakom odredištu već stoji broj koji još nije premešten.` });
      return f;
    },
    draw: (f, { m }) => [...frame(m.length, C, ""), ...grid(m, f.ids, C, (r, c, id) => (f.ok ? "found" : id < m.length ? "active" : "idle")), bottom(f.text ?? "")],
    article: [
      ["Šta se traži", `
        <p>Zamisli sliku od n puta n tačaka. Treba je okrenuti udesno. Funkcija ne vraća ništa: dobija matricu koju sme da menja, i u njoj ostavlja rezultat.</p>
        <p>Ograničenja sa sajta: n je od 1 do 20, a brojevi od −1.000 do 1.000. Matrica je uvek kvadratna, inače okrenuta ne bi stala na isto mesto.</p>`],
      ["Kuda ide koje polje", `
        <p>Prvi red ide u poslednju kolonu, drugi u pretposlednju. Broj iz kolone 0 dolazi na vrh, iz kolone 1 ispod njega. Zato polje (red, kolona) prelazi na (kolona, n − 1 − red).</p>
        <p>Isto pravilo gledano unazad: na mesto (red, kolona) dolazi broj sa mesta (n − 1 − kolona, red). Kad se pomešaju ta dva oblika, matrica se okrene na pogrešnu stranu.</p>`],
      ["Zašto u mestu nije lako", `
        <p>Ako se broj odmah upiše na svoje novo mesto, prepiše se broj koji tamo stoji, a on još nije premešten. To je glavna opasnost svake ${concept("izmena-u-mestu", "izmene u mestu")}. Rešenja se razlikuju upravo po tome kako to izbegavaju.</p>`],
    ],
  };

  // ---------- 1. nova matrica ----------
  const L = 206, R = 554;
  const copy = {
    id: "nova_matrica", tab: "1. Nova matrica", name: "Nova matrica", file: "new_matrix", title: "Prepiši svaki broj na novo mesto", height: H,
    time: "O(n²)", space: "O(n²)",
    lead: "Pravilo se primeni direktno, a upisuje se u drugu matricu. Ništa ne može da se prepiše pre vremena.",
    pro: "Najlakše se napiše iz pravila, i radi i za pravougaonu tabelu", con: "Zauzima još jednu matricu, što zadatak izričito zabranjuje",
    why: [["Prednost", "Redosled upisivanja je potpuno svejedno."], ["Mana", "Dodatna memorija je velika koliko i ulaz."]],
    frames({ m }) {
      const n = m.length, f = [], MOVE = "rotated[col][n - 1 - row] = value;", into = start(n).map((r) => r.map(() => null));
      const snap = (o) => f.push({ into: into.map((r) => [...r]), ...o });
      snap({ hl: ["let mut rotated = vec![vec![0; n]; n];"], say: "Pravi se nova matrica iste veličine, popunjena nulama. Na slici su njena polja prazna dok se u njih ne upiše pravi broj." });
      for (let r = 0; r < n; r++) {
        if (r === 0) for (let c = 0; c < n; c++) {
          into[c][n - 1] = c;
          snap({ row: 0, col: c, hl: [MOVE], text: `${at(0, c)} → ${at(c, n - 1)}`, say: `Broj ${m[0][c]} je na mestu ${at(0, c)}, pa ide na ${at(c, n - 1)}. ${c === 0 ? "Red je 0, pa je nova kolona poslednja." : c === 1 ? "Kolona je postala red, pa se prvi red ispisuje odozgo nadole." : ""}` });
        } else {
          for (let c = 0; c < n; c++) into[c][n - 1 - r] = r * n + c;
          snap({ row: r, hl: [MOVE], text: `(${r}, kolona) → (kolona, ${n - 1 - r})`, say: `Ceo red ${r} ide u kolonu ${n - 1 - r}, na isti način, broj po broj.` });
        }
      }
      snap({ ok: true, answer: read(m, into), hl: ["*matrix = rotated;"], say: `Nova matrica zauzima mesto stare, a stara se oslobađa. Upisano je ${n * n} ${plural(n * n, "broj", "broja", "brojeva")}, svaki jednom.` });
      return f;
    },
    draw(f, { m }) {
      const n = m.length;
      return [mark.text("lt", L, H - 14, "matrix", { anchor: "middle", cls: "label" }), mark.text("rt", R, H - 14, "rotated", { anchor: "middle", cls: "label" }), ...frame(n, L, "l"), ...frame(n, R, "r"),
        ...grid(m, start(n), L, (r, c) => (f.ok ? "dim" : r === f.row && (f.col == null || c === f.col) ? "active" : r < (f.row ?? 0) || (r === f.row && c < f.col) ? "seen" : "idle"), "s"),
        ...grid(m, f.into, R, (r, c, id) => (f.ok || (Math.floor(id / n) === f.row && (f.col == null || id % n === f.col)) ? "found" : "seen"), "t"),
        mark.text("move", C, H - 14, f.text ?? "", { anchor: "middle", size: 15, cls: "strong" })];
    },
    article: [
      ["Ideja", `<p>Svako polje se pročita jednom i upiše na mesto koje kaže pravilo. Stara matrica se pri tome ne menja, pa nema opasnosti da neki broj nestane.</p>`],
      ["Zašto ipak nije dovoljno", `
        <p>Zadatak kaže da se druga matrica ne pravi. LeetCode to ne može da proveri, pa rešenje prolazi. Ali vežba je u tome da se snađeš bez nje. Uz to je u merenju najsporije, jer mora da zauzme i oslobodi memoriju za svaki red.</p>`],
      ["Kada je baš ovo pravo rešenje", `
        <p>Pravougaona tabela okretanjem menja oblik: od 2 × 5 postaje 5 × 2. Tada izmena u mestu nema mnogo smisla, i nova matrica je prirodan izbor. Isto važi kad početna mora da ostane sačuvana.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Svako polje jednom. Brže ne može, jer skoro svaki broj mora da se pomeri.</p>
        <p><b>Memorija, O(n²).</b> Za n = 20 to je 400 brojeva, dakle 1,6 KB i još 20 malih zauzimanja za redove.</p>`],
      ["Detalji u Rustu", `<p>Red ${code("*matrix = rotated")} zamenjuje ono na šta referenca pokazuje. Stari redovi se tada oslobode sami. Bez zvezdice bi se menjala samo lokalna promenljiva, a pozivalac ne bi video ništa; prevodilac to ovde i ne dozvoljava, jer se tipovi razlikuju.</p>`],
    ],
  };

  // ---------- 2. u krug ----------
  const ring = {
    id: "u_krug", tab: "2. Četiri u krug", name: "Četiri u krug", file: "four_way", title: "Četiri polja razmene mesta", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Polja se okreću u grupama od po četiri: gornje, desno, donje i levo. Jedan broj se skloni, a ostala tri se pomere redom.",
    pro: "Svaki broj se upiše tačno jednom, bez dodatne matrice", con: "Četiri različita indeksa u kojima se lako pogreši",
    why: [["Prednost", "Svaki broj ide pravo na svoje mesto, bez međukoraka."], ["Zamka", "Granica petlje: poslednje polje stranice pripada sledećoj."]],
    frames({ m }) {
      const n = m.length, g = start(n), f = [];
      const snap = (o) => f.push({ ids: g.map((r) => [...r]), ...o });
      const val = (id) => m[Math.floor(id / n)][id % n];
      const LINES = ["let top = matrix[ring][i];", "matrix[ring][i] = matrix[across][ring];", "matrix[across][ring] = matrix[last][across];", "matrix[last][across] = matrix[i][last];", "matrix[i][last] = top;"];
      snap({ hl: ["for ring in 0..n / 2 {"], say: n === 1 ? "Matrica ima samo jedno polje. Prstena za okretanje nema, pa petlja ne uradi ništa." : `Matrica se deli na prstenove, kao slojevi luka. Za n = ${n} ih ${Math.floor(n / 2) === 1 ? "je 1" : "ima " + Math.floor(n / 2)}${n % 2 ? ", a srednje polje ostaje na mestu" : ""}.` });
      let groups = 0;
      for (let q = 0; q < Math.floor(n / 2); q++) {
        const last = n - 1 - q;
        for (let i = q; i < last; i++) {
          const across = n - 1 - i, spots = [[q, i], [i, last], [last, across], [across, q]], [t, r, b, l] = spots.map(([a, c]) => g[a][c]);
          const now = { spots, q };
          if (groups === 0) {
            snap({ ...now, hl: ["let across = n - 1 - i;"], say: `Prva četiri polja su uglovi: ${[t, r, b, l].map(val).join(", ")}. Svako je od sledećeg udaljeno četvrt kruga, pa posle četiri premeštanja krug mora da se zatvori.` });
            g[q][i] = null; snap({ ...now, top: t, hl: [LINES[0]], say: `Gornji broj, ${val(t)}, se skloni u ${code("top")}. Njegovo mesto je sada slobodno, i u njega sme da se piše.` });
            g[q][i] = l; g[across][q] = null; snap({ ...now, top: t, hl: [LINES[1]], say: `Na slobodno mesto dolazi levi broj, ${val(l)}. Time se oslobađa njegovo.` });
            g[across][q] = b; g[last][across] = null; snap({ ...now, top: t, hl: [LINES[2]], say: `Donji broj, ${val(b)}, ide levo.` });
            g[last][across] = r; g[i][last] = null; snap({ ...now, top: t, hl: [LINES[3]], say: `Desni broj, ${val(r)}, ide dole.` });
            g[i][last] = t; snap({ ...now, done: true, hl: [LINES[4]], say: `Sklonjeni broj ${val(t)} ide na jedino preostalo mesto, desno. Krug je zatvoren: pomerena su četiri broja, a za to je trebalo samo jedno pomoćno mesto.` });
          } else {
            g[q][i] = l; g[across][q] = b; g[last][across] = r; g[i][last] = t;
            snap({ ...now, done: true, hl: LINES, say: `${i === q ? `Prsten ${q}, unutrašnji. Počinje od reda i kolone ${q}. ` : groups === 1 ? "Sledeća četiri polja su po jedno mesto dalje na svakoj stranici. " : ""}Brojevi ${[t, r, b, l].map(val).join(", ")} su razmenili mesta u krug.${i === last - 1 && last - q > 1 ? ` Na poslednje polje stranice, ${at(q, last)}, se ne ide: ono je već premešteno kao prvo polje desne.` : ""}` });
          }
          groups++;
        }
      }
      snap({ ok: true, answer: read(m, g), hl: ["pub fn rotate(matrix: &mut Vec<Vec<i32>>) {"], say: `Gotovo. ${groups ? `Krugova je bilo ${groups}, pa je premešteno ${4 * groups} ${plural(4 * groups, "broj", "broja", "brojeva")}${n % 2 ? ", svi osim srednjeg" : ", svaki jednom"}.` : "Jedno polje je okretanjem ostalo isto."}` });
      return f;
    },
    draw(f, { m }) {
      const n = m.length, hit = (r, c) => f.spots?.some(([a, b]) => a === r && b === c), v = (id) => m[Math.floor(id / n)][id % n];
      const inner = (r, c) => Math.min(r, c, n - 1 - r, n - 1 - c), out = [...frame(n, C, ""), ...grid(m, f.ids, C, (r, c) => (f.ok ? "found" : hit(r, c) ? (f.done ? "found" : "active") : f.spots && inner(r, c) < f.q ? "seen" : "idle"))];
      if (f.top != null) out.push(mark.cell("v" + f.top, 96, Y + 46, S, S, v(f.top), { state: "compare", size: size(v(f.top)) }));
      out.push(mark.text("topl", 117, Y + 36, f.top != null ? "top" : "", { anchor: "middle", cls: "label" }));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Uzmi jedno polje i prati kuda njegov broj ide. Sa gornje stranice ide na desnu, odande na donju, pa na levu, i vraća se na gornju. Posle četiri koraka je krug zatvoren. Zato se polja mogu obrađivati po četiri, potpuno nezavisno od ostalih.</p>
        <pre>gore   (ring, i)
desno  (i, last)
dole   (last, across)       across = n - 1 - i
levo   (across, ring)</pre>`],
      ["Zašto je dovoljna jedna promenljiva", `
        <p>Kad se gornji broj skloni, njegovo mesto postane slobodno. U njega dođe levi, pa se oslobodi levo mesto, i tako redom. U svakom trenutku je slobodno tačno jedno polje, i baš ono koje je sledeće na redu.</p>
        <p>Redosled je zato bitan. Ide se <b>suprotno</b> od smera okretanja: prvo se puni mesto koje je upravo oslobođeno. Obrnut redosled bi tražio da se skloni svaki broj.</p>`],
      ["Granice petlji", `
        <ul><li>Prstenova ima n / 2, zaokruženo naniže. Kod neparnog n ostaje srednje polje, koje se okreće oko sebe.</li>
        <li>Po stranici se ide do pretposlednjeg polja. Ugao je početak sledeće stranice, i uzet dvaput bi pokvario rezultat.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Krugova ima oko n² / 4, sa po četiri upisivanja. Za n = 20 je to tačno 100 krugova.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zašto ide pravo na cilj, a nije najbrže", `
        <p>Svaki krug dira četiri različita reda. U Rustu je <code>Vec&lt;Vec&lt;i32&gt;&gt;</code> spisak zasebnih redova, pa svako čitanje prvo nađe red, proveri da li postoji, pa nađe polje i proveri i njega. Četiri polja su uz to daleko jedno od drugog u memoriji. Rešenje sa dva koraka upisuje skoro isto toliko brojeva, ali jedan red drži pri ruci kroz celu unutrašnju petlju.</p>`],
    ],
  };

  // ---------- 3. obrni pa transponuj ----------
  const flip = {
    id: "obrni_transponuj", tab: "3. Obrni pa transponuj", name: "Obrni pa transponuj", file: "flip_and_transpose", title: "Dva ogledala su jedno okretanje", height: H, best: true, technique: ["Matrix transpose", "In-place modification"],
    time: "O(n²)", space: "O(1)",
    lead: "Prvo se obrne redosled redova, odozdo naviše. Zatim redovi i kolone zamene uloge. Zajedno je to okretanje za 90 stepeni.",
    pro: "Dva jednostavna koraka, bez ručnog računanja indeksa, i najbrže na većim dozvoljenim matricama", con: "Kod ogromnih matrica svaki par vodi u drugi red, pa se gubi pomoć keša",
    why: [["Zašto je izabrano", "Ne traži drugu matricu, na najvećim dozvoljenim matricama je najbrže, i teško je pogrešiti."], ["Ključ", "Dva ogledanja daju jedno okretanje."]],
    frames({ m }) {
      const n = m.length, f = [];
      let g = start(n);
      const snap = (o) => f.push({ ids: g.map((r) => [...r]), ...o }), val = (id) => m[Math.floor(id / n)][id % n];
      snap({ hl: ["matrix.reverse();"], say: `Umesto da se svaki broj odmah šalje na novo mesto, uradiće se dva jednostavna ogledanja. Prvo se obrće redosled redova.${n === 1 ? " Ovde je red samo jedan." : ""}` });
      g = [...g].reverse();
      snap({ flipped: true, hl: ["matrix.reverse();"], say: n > 1 ? `Red ${n - 1} je sada na vrhu, a red 0 na dnu. Brojevi unutar reda se nisu pomerili. U memoriji se zato zamenjuju samo zapisi o redovima (gde je i koliko je dug), a ne ${n * n} ${plural(n * n, "broj", "broja", "brojeva")}.` : "Jedan red posle obrtanja ostaje isti." });
      let k = 0;
      for (let r = 0; r < n; r++) {
        if (r === n - 1) break;
        for (let c = r + 1; c < n; c++) {
          const a = g[r][c], b = g[c][r];
          g[r][c] = b; g[c][r] = a;
          snap({ pair: [[r, c], [c, r]], row: r, hl: k === 0 ? ["let (above, below) = matrix.split_at_mut(row + 1);", "std::mem::swap(value, &mut other[row]);"] : ["std::mem::swap(value, &mut other[row]);"], text: `${at(r, c)} ↔ ${at(c, r)}`, say: `${k === 0 ? "Drugi korak je transponovanje: broj iz reda r i kolone c menja mesto sa onim iz reda c i kolone r. " : c === r + 1 ? `Red ${r}, opet samo desno od dijagonale. Levi deo je zamenjen dok su se obrađivali redovi iznad. ` : ""}Brojevi ${val(a)} i ${val(b)} menjaju mesta.${k === 0 ? " Polja na dijagonali miruju, jer su im red i kolona isti." : ""}` });
          k++;
        }
      }
      snap({ ok: true, answer: read(m, g), hl: ["for row in 0..matrix.len() {"], say: `Matrica je okrenuta. ${n > 1 ? `Bilo je potrebno ${Math.floor(n / 2)} ${plural(Math.floor(n / 2), "zamena", "zamene", "zamena")} celih redova i ${k} ${plural(k, "zamena", "zamene", "zamena")} po dva broja.` : "Sa jednim poljem nije bilo šta da se menja."}` });
      return f;
    },
    draw(f, { m }) {
      const n = m.length, x0 = left(n, C), hit = (r, c) => f.pair?.some(([a, b]) => a === r && b === c);
      const out = [...frame(n, C, ""), ...grid(m, f.ids, C, (r, c) => (f.ok ? "found" : hit(r, c) ? "active" : f.pair && (Math.min(r, c) < f.row || (Math.min(r, c) === f.row && Math.max(r, c) < f.pair[0][1])) ? "seen" : "idle")), bottom(f.text ?? "")];
      if (f.pair) out.push(mark.link("diag", x0 - 2, Y - 2, x0 + n * P - 2, Y + n * P - 2, { state: "compare" }));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Okretanje je teško zamisliti polje po polje, a ogledanje lako. Srećom, dva ogledanja zaredom daju okretanje:</p>
        <pre>polazno      redovi obrnuti     transponovano
1 2 3        7 8 9              7 4 1
4 5 6   ->   4 5 6         ->   8 5 2
7 8 9        1 2 3              9 6 3</pre>
        <p>Drugi korak se zove ${concept("transponovanje", "transponovanje matrice")}: prvi red postaje prva kolona, drugi red druga kolona.</p>`],
      ["Zašto je tačno", `
        <p>Prati polje (r, c). Posle obrtanja redova je na (n − 1 − r, c). Transponovanje zamenjuje ta dva broja, pa je na kraju na (c, n − 1 − r). To je tačno pravilo za okretanje udesno.</p>
        <p>Ako se redosled koraka obrne, prvo transponovanje pa obrtanje redova, dobija se (n − 1 − c, r), a to je okretanje <b>ulevo</b>. Redosled zato nije svejedno.</p>`],
      ["Zašto samo iznad dijagonale", `
        <p>Zamena polja (r, c) i (c, r) sredi oba odjednom. Kad bi petlja prošla kroz celu matricu, svaki par bi se zamenio dvaput i sve bi se vratilo na početak. To je najčešća greška u ovom rešenju, i prepoznaje se po tome što izlaz izgleda kao da drugog koraka nije ni bilo.</p>`],
      ["Obrtanje redova je skoro besplatno", `
        <p>Red je u Rustu zaseban <code>Vec</code>. Spoljni niz čuva samo tri broja o svakom: gde je, koliko je dug i koliko mesta ima. Metoda ${concept("swap-i-reverse", "reverse")} zamenjuje te zapise, a brojevi ostaju gde su. Za n = 20 je to deset zamena.</p>
        <p>Poznatija varijanta prvo transponuje, pa obrne <b>svaki red</b>. Tačna je isto toliko, ali tada se brojevi zaista premeštaju i drugi put.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Zamena u drugom koraku ima n · (n − 1) / 2, što je za n = 20 tačno 190.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <p>Zamena dva polja iz <b>različitih</b> redova traži dve promenljive reference u istu matricu. Prevodilac to ne dozvoljava, jer ne zna da su redovi različiti. ${concept("split-at-mut", "split_at_mut")} deli matricu na dva dela koji se ne preklapaju, i iz svakog sme da se uzme po jedna.</p>
        <p>Petlja pomoću ${concept("zip", "zip")} spaja redove ispod sa brojevima desno od dijagonale. Prvi red ispod ide uz prvi broj desno, drugi uz drugi. Zato nigde ne piše indeks kolone.</p>`],
    ],
  };

  LC.start({
    number: 48, title: "Rotate Image", difficulty: "Srednje", url: "https://leetcode.com/problems/rotate-image/",
    meta: {
      date: "2026-12-13", card: "čeka: Okretanje i obrtanje tabele ili slike", summary: "Okreni kvadratnu matricu za 90 stepeni udesno, bez druge matrice.",
      topics: ["Math", "Array"],
      techniques: ["Brute force", "In-place modification", "Matrix transpose"],
      structures: ["Matrix", "Vec"],
      rust: ["enumerate", "mem::swap", "split_at_mut", "swap and reverse", "zip"],
    },
    input: {
      fields: [{ id: "matrix", label: "matrix", size: 44 }],
      presets: [
        { label: "Dva prstena", values: { matrix: "1 2 3 4; 5 6 7 8; 9 10 11 12; 13 14 15 16" } },
        { label: "LeetCode 1", values: { matrix: "1 2 3; 4 5 6; 7 8 9" } },
        { label: "LeetCode 2", values: { matrix: "5 1 9 11; 2 4 8 10; 13 3 6 7; 15 14 12 16" } },
        { label: "Pet puta pet", values: { matrix: "1 2 3 4 5; 6 7 8 9 10; 11 12 13 14 15; 16 17 18 19 20; 21 22 23 24 25" } },
        { label: "Dva puta dva", values: { matrix: "1 2; 3 4" } },
        { label: "Jedno polje", values: { matrix: "7" } },
      ],
      parse(v) {
        const m = v.matrix.replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => {
          if (!/^-?\d+$/.test(t)) throw new Error(`matrix: „${t}“ nije ceo broj.`);
          if (Math.abs(+t) > 1000) throw new Error("matrix: brojevi moraju da budu između −1000 i 1000.");
          return +t + 0;
        })).filter((r) => r.length);
        if (!m.length) throw new Error("matrix: potreban je bar jedan broj.");
        if (m.length > 5) throw new Error("matrix: za prikaz treba najviše 5 redova.");
        if (m.some((r) => r.length !== m.length)) throw new Error(`matrix: redova je ${m.length}, pa i svaki red mora da ima toliko brojeva. Redovi se razdvajaju sa ;`);
        return { m };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), n = 1 + r(5); return { m: Array.from({ length: n }, () => Array.from({ length: n }, () => r(60) - 20)) }; },
      valid: ({ m }, v) => JSON.stringify(v) === JSON.stringify(turned(m)),
    },
    scenes: [task, copy, ring, flip],
    compare: {
      nLabel: "broj redova",
      layouts: [["all", "n × n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u posebnom procesu, da raspored memorije jednog rešenja ne utiče na drugo. Vreme ne zavisi od brojeva, pa je raspored samo jedan. Zadatak dozvoljava n do 20.",
      verdictTitle: "Izabrano: obrni pa transponuj",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const a = at(20), lost = bench.all.filter((r) => r.four_way < r.flip_and_transpose * 0.97), small = lost.filter((r) => r.n <= 20), big = lost.filter((r) => r.n > 20);
        const list = (rows) => rows.map((r) => (r.four_way > 1e5 ? `za n = ${num(r.n)}: ${num(Math.round(r.four_way / 1e4) / 100)} prema ${num(Math.round(r.flip_and_transpose / 1e4) / 100)} ms` : `za n = ${num(r.n)}: ${round(r.four_way)} prema ${round(r.flip_and_transpose)} ns`)).join(", ");
        return `<p>Sva tri rešenja su O(n²), a manje ne može, jer skoro svaki broj mora da se pomeri. Ovo ne traži drugu matricu, a za n = 20, najveće dozvoljeno, traje ${round(a.flip_and_transpose)} ns.</p>
        <ul><li><b>Zašto ne nova matrica:</b> zadatak je zabranjuje. I bez toga bi bila najsporija: za n = 20 je ${x(a.new_matrix, a.flip_and_transpose)} puta sporija, najviše zbog zauzimanja memorije za redove.</li>
        <li><b>Zašto ne četiri u krug:</b> takođe bez dodatne memorije, i svaki broj ide pravo na svoje mesto. Ipak je za n = 20 ${x(a.four_way, a.flip_and_transpose)} puta sporije, jer u svakom koraku skače po četiri različita reda. Uz to ima četiri indeksa koje treba pogoditi.</li>
        <li><b>Gde izabrano gubi:</b> ${small.length ? `na najmanjim matricama je krug malo brži (${list(small)})` : "u dozvoljenim veličinama nigde osetno"}${big.length ? `${small.length ? ", a" : ", ali"} krug je brži i kad je matrica ogromna: ${list(big)}` : ""}.</li></ul>`;
      },
      article: [
        ["Isti rezultat, tri puta do njega", `
          <p>Pravilo je svuda isto: (red, kolona) → (kolona, n − 1 − red). Prvo rešenje ga primeni bukvalno i plati memorijom. Drugo prati krug od četiri mesta, i plati složenijim indeksima. Treće ga rastavi na dva lakša, i plati time što prvo treba uvideti da dva ogledanja daju okretanje.</p>`],
        ["Manje upisivanja ne znači brže", `
          <table><thead><tr><th>rešenje</th><th>upisanih brojeva za n = 20</th></tr></thead><tbody>
          <tr><td>nova matrica</td><td>400, i pre toga 400 nula</td></tr>
          <tr><td>četiri u krug</td><td>400</td></tr>
          <tr><td>obrni pa transponuj</td><td>380, i deset zamena celih redova</td></tr></tbody></table>
          <p>Zahvaljujući jeftinom obrtanju redova, izabrano rešenje ne upisuje ništa više od ostalih. Da se obrtao svaki red posebno, bilo bi ih skoro dvostruko više.</p>`],
        ["Kad matrica ne staje u keš", `
          <p>Transponovanje jedan red čita redom, a drugi broj u paru svaki put uzima iz novog reda. Za male matrice su svi redovi u kešu, pa to ne smeta. Za hiljadu redova skoro svaki takav pristup ide u sporiju memoriju.</p>
          <p>Programi za obradu slika zato transponuju u blokovima, na primer 16 × 16. Broj koraka je isti, ali se ostaje u malom delu memorije dok se ceo blok ne završi. Za n do 20 to ne bi donelo ništa.</p>`],
        ["Srodni zadaci", `
          <ul><li><b>Okretanje ulevo:</b> prvo transponuj, pa obrni redosled redova.</li>
          <li><b>Okretanje za 180 stepeni:</b> obrni redosled redova, i svaki red.</li>
          <li><b>Samo transponovanje</b> je poseban zadatak na LeetCode-u (867), i tamo matrica može da bude pravougaona.</li>
          <li><b><a href="../leetcode_0054_spiral_matrix/index.html">Spiral Matrix (54)</a></b> takođe ide prsten po prsten, ali čita umesto da okreće.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Transponuj, pa obrni svaki red.</b> Najpoznatiji oblik izabranog rešenja. Ista ideja, samo se u drugom koraku brojevi premeštaju umesto redova.</li>
          <li><b>Zamene po prstenu.</b> Krug od četiri se može napisati i kao tri zamene, umesto sa pomoćnom promenljivom. To je drugo rešenje sa više upisivanja.</li>
          <li><b>Rekurzija po prstenovima.</b> Okrene se spoljni prsten, pa se isto uradi sa manjom matricom. Petlja radi isti posao bez poziva.</li>
          <li><b>Transponovanje u blokovima.</b> Korisno tek za matrice od više stotina redova.</li></ul>`],
      ],
    },
  });
})();
