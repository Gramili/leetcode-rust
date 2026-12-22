// Roman to Integer: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (v) => `<code>${v}</code>`;
  const VALUE = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const SYMBOLS = [["M", 1000], ["CM", 900], ["D", 500], ["CD", 400], ["C", 100], ["XC", 90], ["L", 50], ["XL", 40], ["X", 10], ["IX", 9], ["V", 5], ["IV", 4], ["I", 1]];
  const val = (s) => [...s].map((c) => VALUE[c]);
  const minus = (s, i) => i + 1 < s.length && VALUE[s[i]] < VALUE[s[i + 1]];
  /** Zapis broja, za proveru ulaza i za slučajne primere: niz slova I koji se skraćuje po pravilima. */
  function romanOf(n) {
    let t = "I".repeat(n);
    for (const [a, b] of [["IIIII", "V"], ["VV", "X"], ["XXXXX", "L"], ["LL", "C"], ["CCCCC", "D"], ["DD", "M"], ["DCCCC", "CM"], ["CCCC", "CD"], ["LXXXX", "XC"], ["XXXX", "XL"], ["VIIII", "IX"], ["IIII", "IV"]]) t = t.replaceAll(a, b);
    return t;
  }
  let cache;
  const numbers = () => (cache ??= new Map(Array.from({ length: 3999 }, (_, i) => [romanOf(i + 1), i + 1])));

  // ---------- zajedničko crtanje ----------
  const STEP = 46, CW = 40;
  const left = (i, n) => (W - n * STEP) / 2 + 20 + i * STEP;
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const totalMark = (t) => mark.text("total", W - 24, 30, `total = ${t}`, { anchor: "end", cls: "strong", size: 17 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 19 })] : []);
  const letters = (s, y, state) => [mark.text("ls", 18, y + 28, "s", { cls: "label", size: 15 }), ...[...s].map((c, i) => mark.cell("c" + i, left(i, s.length), y, CW, 44, c, { size: 21, state: state(i), sub: i }))];
  /** Vrednosti ispod slova; signs[i] je 1, -1 ili prazno dok nije odlučeno. */
  const values = (s, y, signs, state) => [mark.text("lv", 18, y + 24, "±", { cls: "label", size: 15 }), ...[...s].map((c, i) => mark.cell("v" + i, left(i, s.length), y, CW, 36, signs[i] ? (signs[i] > 0 ? "+" : "−") + VALUE[c] : "", { size: VALUE[c] > 99 ? 11 : 15, state: signs[i] ? state(i) : "ghost" }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 310,
    lead: "Dat je ispravan rimski broj. Vrati njegovu vrednost kao ceo broj.",
    frames({ s, num }) {
      const n = s.length, v = val(s), plain = v.reduce((a, b) => a + b, 0), pair = [...s].findIndex((_, i) => minus(s, i)), f = [];
      f.push({ say: `Ulaz je tekst ${code(s)}. Slova su ista kao u prethodnom zadatku, ali se ide u suprotnom smeru: od zapisa do broja.` });
      f.push({ signs: v.map(() => 1), text: n > 1 ? `zbir svih slova: ${plain}` : `vrednost: ${plain}`, ...(pair < 0 ? {} : { wrong: true }), say: `Svako slovo ima svoju vrednost. ${pair < 0 ? `Ovde idu od većih ka manjim ili su jednaka, pa je dovoljno sabrati ih: ${plain}.` : `Kad bi se sve samo sabralo, dobilo bi se ${plain}. To nije tačno, jer nisu sva slova poređana od većih ka manjim.`}` });
      if (pair >= 0) f.push({ signs: v.map(() => 1), pair, say: `Na indeksu ${pair} stoji ${code(s[pair])}, a iza njega veće ${code(s[pair + 1])}. Manje slovo <b>ispred</b> većeg se oduzima, pa ${code(s[pair] + s[pair + 1])} vredi ${v[pair + 1]} − ${v[pair]} = ${v[pair + 1] - v[pair]}.` });
      f.push({ signs: v.map((_, i) => (minus(s, i) ? -1 : 1)), done: true, answer: num, text: `${s} = ${num}`, say: `${pair < 0 ? "Nijedno slovo ne stoji ispred većeg, pa se nijedno ne oduzima." : "Sa pravim znacima se dobija tačan zbir."} Odgovor je ${code(num)}. Pravilo za svako slovo zavisi samo od njegovog suseda zdesna.` });
      return f;
    },
    draw(f, { s }) {
      const st = (i) => (f.done ? "found" : f.pair === i || (f.pair != null && f.pair + 1 === i) ? "compare" : "idle");
      return [counter(`slova: ${s.length}`), ...letters(s, 76, st), ...(f.signs ? values(s, 164, f.signs, (i) => (f.done ? (f.signs[i] < 0 ? "compare" : "found") : st(i))) : []), ...formula(270, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ovo je obrnut posao od zadatka 12. Tamo se od broja pravio zapis, a ovde se zapis čita. Slova i vrednosti su isti: I je 1, V je 5, X je 10, L je 50, C je 100, D je 500 i M je 1000.</p>
        <pre>"III"      ->  3
"LVIII"    ->  58     (50 + 5 + 3)
"MCMXCIV"  ->  1994   (1000 + 900 + 90 + 4)</pre>`],
      ["Jedino pravilo koje je potrebno", `
        <p>Slova idu od većih ka manjim i sabiraju se. Izuzetak su šest parova u kojima manje stoji ispred većeg: IV, IX, XL, XC, CD i CM. U njima se manje oduzima.</p>
        <p>Pri čitanju se tih šest parova ne mora ni nabrojati. Dovoljno je jedno pravilo: <b>ako je slovo manje od onog desno od njega, oduzmi ga, inače ga dodaj.</b></p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Zapis je ispravan</b>, i predstavlja broj između 1 i 3999. Neispravni tekstovi, kao <code>IIII</code> ili <code>IC</code>, ne mogu da stignu.</li>
        <li><b>Dužina je od 1 do 15 slova.</b></li>
        <li><b>Slova su velika</b>, i samo ovih sedam.</li></ul>
        <p>Prva garancija je važna. Rešenja ispod bi i za neispravan tekst vratila neki broj, bez upozorenja. Ko mora da proverava ispravnost, najlakše je da dobijeni broj vrati u rimski zapis i uporedi sa ulazom.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Poslednje slovo.</b> Ono nema suseda zdesna. Čitanje <code>s[i + 1]</code> na kraju prekida program.</li>
        <li><b>Slovo posle para.</b> U <code>XIX</code> je drugo X veće od I ispred sebe, ali se zbog toga ne računa dvaput. Znak slova zavisi samo od onoga što je desno od njega.</li>
        <li><b>Par pročitan kao dva slova i kao par.</b> Ako se parovi traže posebno, posle njih treba preskočiti oba slova.</li></ul>`],
    ],
  };

  // ---------- 1. skidanje sa početka ----------
  const greedy = {
    id: "pocetak", tab: "1. Skidaj sa početka", name: "Skidanje sa početka", file: "greedy_prefix", title: "Pisanje rimskog broja, pušteno unazad", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "U zadatku 12 se od broja oduzimala vrednost, a na tekst dodavao zapis. Ovde se sa teksta skida zapis, a na broj dodaje vrednost. Tabela i redosled su isti.",
    pro: "Isti kod i ista tabela kao za pisanje, samo obrnut smer", con: "Za svaku od 13 vrednosti mora da pita da li je na početku",
    why: [["Prednost", "Parovi su redovi tabele, pa pravilo o oduzimanju nije ni potrebno."], ["Mana", "Ako je zapis neispravan, deo teksta ostane nepročitan, a funkcija to ne prijavi."]],
    frames({ s }) {
      const f = [];
      let at = 0, total = 0, first = true, pairSaid = false, skipSaid = false, again = false;
      f.push({ at, total, k: -1, hl: ["let mut rest = s.as_str()"], say: `<code>rest</code> je pogled na nepročitani deo teksta. Na početku je to ceo ${code(s)}. Tabela je poređana od najveće vrednosti, i tim redom se traži šta stoji na početku.` });
      SYMBOLS.forEach(([sym, v], k) => {
        if (!s.startsWith(sym, at)) {
          const next = SYMBOLS.findIndex(([q], j) => j > k && s.startsWith(q, at));
          if (at < s.length && (k === 0 || f.at(-1).took) && next > k) {
            f.push({ at, total, k, skip: next, text: `„${s.slice(at)}“ ne počinje sa ${next - k > 1 ? `${sym} … ${SYMBOLS[next - 1][0]}` : sym}`, hl: ["while let Some(shorter) = rest.strip_prefix(symbol)"], say: `Ostatak ${code(s.slice(at))} ne počinje sa ${next - k > 1 ? `nijednim zapisom od ${code(sym)} do ${code(SYMBOLS[next - 1][0])}` : code(sym)}. <code>strip_prefix</code> vraća <code>None</code> i prelazi se na sledeći red.${skipSaid ? "" : " U ispravnom zapisu se veća vrednost neće pojaviti kasnije, pa se na ove ne treba vraćati."}` });
            skipSaid = true;
          }
          return;
        }
        let times = 0;
        while (s.startsWith(sym, at)) {
          total += v; times++;
          const from = at;
          at += sym.length;
          const pair = sym.length === 2;
          f.push({ at, from, total, k, took: true, text: `${total - v} + ${v} = ${total}`, hl: ["total += value", "rest = shorter"],
            say: first ? `Tekst počinje sa ${code(sym)}. Dodaje se ${v}, a <code>rest</code> se skraćuje na ${at < s.length ? code(s.slice(at)) : "prazan tekst"}. Ništa se ne kopira, samo pogled počinje kasnije.`
              : times > 1 ? `Opet ${code(sym)}, pa još ${v}.${again ? "" : " Dok god je isti zapis na početku, ostaje se na istom redu tabele."}`
              : `Na početku je ${code(sym)}, dakle ${v}.${pair && !pairSaid ? ` Par se skida odjednom, kao celina. Tabela ima poseban red za njega, pa se ${code(sym[0])} ne može pročitati odvojeno i pogrešno dodati.` : ""}` });
          if (times > 1) again = true;
          if (pair) pairSaid = true;
          first = false;
        }
      });
      f.push({ at, total, k: 13, done: true, answer: total, text: `${s} = ${total}`, hl: ["let mut total = 0"], say: `Tekst je potrošen, a zbir je ${code(total)}.` });
      return f;
    },
    draw(f, { s }) {
      const m = [counter(f.done ? "gotovo" : `nepročitano slova: ${s.length - f.at}`), totalMark(f.total)];
      SYMBOLS.forEach(([sym, v], k) => m.push(mark.cell("s" + k, 22 + k * 56, 64, 50, 46, sym, { size: 18, sub: v, state: f.done ? "dim" : f.skip != null && k >= f.k && k < f.skip ? "compare" : k === f.k && f.took ? "active" : k < f.k ? "dim" : "idle" })));
      m.push(...letters(s, 186, (i) => (f.done ? "found" : f.took && i >= f.from && i < f.at ? "found" : i < f.at ? "dim" : "idle")));
      return [...m, ...formula(314, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Kad se zna kako je nešto napisano, može da se čita istim putem. Pohlepno pisanje ide kroz tabelu od 1000 do 1, i svaku vrednost upiše onoliko puta koliko staje. Zato i zapis počinje najvećom vrednošću, pa sledećom, i tako do kraja.</p>
        <p>Čitanje ide kroz istu tabelu istim redom. Dok tekst počinje zapisom iz trenutnog reda, zapis se skine, a vrednost doda.</p>`],
      ["Zašto jedan prolaz kroz tabelu", `
        <p>U ispravnom zapisu komadi idu po opadajućoj vrednosti. Kad tekst prestane da počinje sa M, više se neće pojaviti kao poseban komad. Može da se pojavi samo unutar para <code>CM</code>, a on ima svoj red.</p>`],
      ["Da li je redosled unutar tabele bitan", `
        <p>Jeste. Pogledaj ostatak <code>CM</code>. Red za C sme da dođe na red tek posle reda za CM. Inače bi se skinulo samo C, dodalo 100, a ostalo bi M koje nijedan kasniji red ne prepoznaje. Opadajući redosled vrednosti to sam od sebe rešava, jer je 900 veće od 100.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, gde je n broj slova. Svako uspešno skidanje potroši bar jedno slovo, a neuspešnih provera ima najviše 13.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/strip-prefix.html"><code>strip_prefix</code></a> odjednom proverava da li tekst počinje datim delom i vraća ostatak. Bez nje bi trebalo posebno pitati, pa posebno seći.</li>
        <li><code>while let Some(shorter) = ...</code> ponavlja dok god ima šta da se skine.</li>
        <li><code>s.as_str()</code> je pogled na ceo tekst. Promenljiva <code>rest</code> se posle samo pomera, a <code>s</code> ostaje ceo.</li></ul>`],
    ],
  };

  // ---------- 2. mapa ----------
  const map = {
    id: "mapa", tab: "2. Heš mapa", name: "Heš mapa", file: "map_lookahead", title: "Pročitaj vrednost iz mape i pogledaj sledeće slovo", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Mapa za svako slovo zna vrednost. Ide se sleva nadesno, a za svako slovo se pogleda i ono posle njega: ako je veće, trenutno se oduzima.",
    pro: "Vrednosti su zapisane na jednom mestu, a pravilo je jedno poređenje", con: "Mapa se pravi pri svakom pozivu, a ima samo sedam ključeva",
    why: [["Prednost", "Kod glasi skoro isto kao pravilo iz zadatka."], ["Mana", "Za 15 slova se u mapi traži do 29 puta, i svaki put se računa heš."]],
    frames({ s }) {
      const f = [], n = s.length, signs = Array(n).fill(0);
      let total = 0, plus = false, less = false;
      f.push({ i: -1, total, signs: [], hl: ["let value_of = HashMap::from"], say: "Prvo se napravi mapa sa sedam slova i njihovim vrednostima. Pravi se iznova pri svakom pozivu funkcije, i to se kasnije vidi u merenju." });
      for (let i = 0; i < n; i++) {
        const v = VALUE[s[i]], next = i + 1 < n ? VALUE[s[i + 1]] : 0, neg = v < next;
        signs[i] = neg ? -1 : 1; total += neg ? -v : v;
        const say = i === n - 1 ? `Poslednje slovo je ${code(s[i])}. Iza njega nema ničega, pa <code>get</code> vraća <code>None</code>, a <code>map_or</code> to pretvara u 0. Ništa nije manje od nule, pa se poslednje slovo uvek dodaje.`
          : neg ? `${code(s[i])} vredi ${v}, a sledeće ${code(s[i + 1])} vredi ${next}. Manje je ispred većeg, pa se ${v} oduzima.${less ? "" : " Zbir će odmah u sledećem koraku porasti za veće slovo, pa je zajedno tačno."}`
          : `${code(s[i])} vredi ${v}, a sledeće ${next}. ${v === next ? "Jednaka slova se sabiraju" : "Sledeće nije veće"}, pa se ${v} dodaje.${plus ? "" : " Za odluku je dovoljan samo jedan pogled unapred."}`;
        if (neg) less = true; else plus = true;
        f.push({ i, total, neg, signs: [...signs], text: `${v} ${neg ? "<" : "≥"} ${next}   →   ${neg ? "−" : "+"}${v}`, hl: [neg ? "total -= value" : "total += value", "let next = bytes.get(i + 1)"], say });
      }
      f.push({ i: n, total, signs: [...signs], done: true, answer: total, text: `${s} = ${total}`, hl: ["let mut total = 0"], say: `Sva slova su obrađena. Zbir je ${code(total)}. U mapi se tražilo ${2 * n - 1} puta, iako slova ima ${n}: skoro svako je pročitano dvaput, jednom kao trenutno i jednom kao sledeće.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, st = (i) => (f.done ? "found" : i === f.i ? "active" : i === f.i + 1 && f.i >= 0 ? "compare" : i < f.i ? "dim" : "idle");
      const m = [counter(f.done ? "gotovo" : f.i < 0 ? "priprema mape" : `slovo ${f.i + 1} od ${n}`), totalMark(f.total), ...letters(s, 66, st), ...values(s, 142, f.signs, (i) => (f.signs[i] < 0 ? "compare" : "found"))];
      m.push(mark.text("lm", 18, 246, "mapa", { cls: "label", size: 15 }));
      Object.entries(VALUE).forEach(([c, v], k) => m.push(mark.cell("m" + c, 120 + k * 78, 218, 66, 42, v, { size: 16, sub: c, state: f.done || f.i < 0 ? "idle" : c === s[f.i] ? "active" : c === s[f.i + 1] ? "compare" : "dim" })));
      return [...m, ...formula(326, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pravilo kaže da se slovo oduzima ako je desno od njega veće. Zato je za svako slovo potrebno znati dve vrednosti: njegovu i sledećeg. Vrednosti se čuvaju u mapi, jer je to najneposredniji zapis tabele iz opisa zadatka.</p>`],
      ["Zašto je dovoljno pogledati jedno slovo", `
        <p>U ispravnom zapisu se ispred većeg slova nalazi najviše jedno manje. Zapis <code>IIX</code> nije dozvoljen. Zato se nikad ne mora gledati dalje od prvog suseda.</p>
        <p>Oduzimanje unapred je isto što i računanje para: za <code>IX</code> je −1 + 10, dakle 9. Redosled sabiranja ne utiče na zbir.</p>`],
      ["Kraj teksta", `
        <p>Poslednje slovo nema suseda. Umesto posebnog uslova, za nepostojećeg suseda se uzima vrednost 0. Pošto nijedno slovo nije manje od nule, poslednje se uvek dodaje, što je i tačno.</p>`],
      ["Zašto je sporo za ovaj zadatak", `
        <p>Mapa je napravljena za velik i nepoznat skup ključeva. Ovde ih je sedam i zna se koji su. Svaki poziv ipak zauzme memoriju na heap-u, upiše sedam parova i kasnije je oslobodi. Uz to se za svako čitanje računa heš.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u proseku.</b> Za svako slovo najviše dva čitanja mape.</p>
        <p><b>Memorija, O(1).</b> Mapa uvek ima sedam ključeva, bez obzira na dužinu teksta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>HashMap::from([...])</code> pravi mapu od niza parova. Ključevi su bajtovi: <code>b'I'</code> je kod slova I.</li>
        <li><code>value_of[byte]</code> prekida program ako ključa nema. Ovde je to prihvatljivo, jer zadatak garantuje ispravan tekst.</li>
        <li><code>map_or(0, |b| ...)</code> kaže: ako nema ničega, vrati 0, a ako ima, izračunaj iz toga. Tako se <code>Option</code> rešava u istom redu.</li></ul>`],
    ],
  };

  // ---------- 3. zdesna nalevo ----------
  const rightward = {
    id: "zdesna", tab: "3. Zdesna nalevo", name: "Zdesna nalevo", file: "from_the_right", best: true, technique: ["Direct addressing"], title: "Kreni od kraja, pa je sused već pročitan", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "O slovu odlučuje njegov desni sused. Ako se ide zdesna nalevo, on je upravo pročitan i dovoljno ga je zapamtiti. Vrednosti stoje u običnom nizu, pa mapa nije potrebna.",
    pro: "Svako slovo se pročita jednom, a u petlji nema grananja koje treba pogađati", con: "Smer čitanja je suprotan od uobičajenog",
    why: [["Prednost", "Pamti se samo jedan broj, i nema posebnog slučaja za kraj teksta."], ["Cena", "Tabela ima 128 mesta, a koristi se sedam."]],
    frames({ s }) {
      const f = [], n = s.length, signs = Array(n).fill(0);
      let total = 0, right = 0, less = false, plus = 0;
      f.push({ i: n, total, right, signs: [], hl: ["const VALUE: [i32; 128]", "let mut right = 0"], say: "Kod svakog slova je broj manji od 128, pa je vrednost upisana u niz baš na tom mestu. Niz je izračunat pri prevođenju i ne pravi se u pozivu. <code>right</code> pamti vrednost desnog suseda, a desno od poslednjeg slova nema ničega, pa kreće od 0." });
      for (let i = n - 1; i >= 0; i--) {
        const v = VALUE[s[i]], neg = v < right, was = right;
        signs[i] = neg ? -1 : 1; total += neg ? -v : v; right = v;
        f.push({ i, total, right, was, neg, signs: [...signs], text: `${v} ${neg ? "<" : "≥"} ${was}   →   ${neg ? "−" : "+"}${v}`, hl: ["total += if value < right { -value } else { value }", "right = value"],
          say: i === n - 1 ? `Poslednje slovo je ${code(s[i])}, vrednosti ${v}. <code>right</code> je 0, pa se ${v} dodaje bez posebnog uslova. Zatim ono postaje desni sused za sledeće slovo.`
            : neg ? `${code(s[i])} vredi ${v}, a desni sused ${was}. Manje je ispred većeg, pa se ${v} oduzima.${less ? "" : ` Par ${code(s[i] + s[i + 1])} je tako dao ${was - v}, a nigde nije prepoznat kao par.`}`
            : `${code(s[i])} vredi ${v}, desni sused ${was}, pa se ${v} dodaje.${plus++ ? "" : " Sused nije morao ponovo da se čita iz teksta: njegova vrednost je zapamćena."}` });
        if (neg) less = true;
      }
      f.push({ i: -1, total, right, signs: [...signs], done: true, answer: total, text: `${s} = ${total}`, hl: ["let mut total = 0"], say: `Stiglo se do početka teksta. Zbir je ${code(total)}. Svako slovo je pročitano tačno jednom, a ima ih ${n}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, st = (i) => (f.done ? "found" : i === f.i ? "active" : i === f.i + 1 ? "compare" : i > f.i ? "dim" : "idle");
      const m = [counter(f.done ? "gotovo" : f.i === n ? "početak je na kraju teksta" : `pročitano slova: ${n - f.i} od ${n}`), totalMark(f.total), ...letters(s, 66, st), ...values(s, 142, f.signs, (i) => (f.signs[i] < 0 ? "compare" : "found"))];
      m.push(mark.text("lm", 18, 246, "VALUE", { cls: "label", size: 15 }));
      Object.entries(VALUE).forEach(([c, v], k) => m.push(mark.cell("m" + c, 100 + k * 62, 218, 54, 42, v, { size: 15, sub: c, state: f.done || f.i === n ? "idle" : c === s[f.i] ? "active" : "dim" })));
      m.push(mark.text("lr", 606, 246, "right", { cls: "label", size: 15 }), mark.cell("right", 660, 218, 66, 42, f.right, { size: 17, state: f.done ? "dim" : "seen" }));
      return [...m, ...formula(326, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje za svako slovo gleda unapred, pa skoro svako pročita dvaput. Ako se smer okrene, desni sused je uvek onaj koji je upravo obrađen. Dovoljno je zapamtiti njegovu vrednost u jednoj promenljivoj.</p>`],
      ["Zašto nema posebnih slučajeva", `
        <p>Prvo obrađeno slovo je poslednje u tekstu i nema desnog suseda. Početna vrednost <code>right = 0</code> to rešava: nijedno slovo nije manje od nule, pa se dodaje. Ni levi kraj ne traži ništa, jer se tu petlja prosto završi.</p>`],
      ["Niz umesto mape", `
        <p>Vrednost se nalazi na mestu koje odgovara kodu slova. To je <a href="../../concepts/direktno-adresiranje.html">direktno adresiranje</a>. Niz ima 128 mesta po četiri bajta, dakle pola kilobajta, i potpuno je pripremljen pre pokretanja programa.</p>
        <p>Umesto niza može i <code>match</code> sa sedam grana. Kraće je i dovoljno dobro, ali onda procesor za svako slovo mora da pogodi u koju granu se skače. Kad su brojevi nasumični, često promaši. Čitanje iz niza nema šta da se pogađa.</p>`],
      ["Zašto if nema granu", `
        <p>Red <code>total += if value < right { -value } else { value }</code> liči na grananje, ali su obe mogućnosti samo broj. Kompajler zato sme da izračuna oba i izabere jedan, bez skoka. To je isto razmišljanje kao kod niza: u petlji ne ostaje ništa što zavisi od sreće.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za najduži zapis, 15 slova, to je 15 kratkih koraka.</p>
        <p><b>Memorija, O(1).</b> Tri broja i stalna tabela.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/const.html"><code>const</code></a> sme da se dobije i iz bloka koda. Promenljiva <code>value</code> u njemu postoji samo tokom prevođenja.</li>
        <li><code>b'I' as usize</code> se koristi u tom bloku, jer <code>usize::from</code> tu nije dozvoljen. U običnoj petlji jeste, i bolji je, jer nikad ništa ne gubi.</li>
        <li><code>s.bytes().rev()</code> ide od poslednjeg bajta. Pošto su slova ASCII, bajt i znak su isto.</li>
        <li>Znak sa kodom 128 ili većim bi prekinuo program. Zadatak garantuje da ga nema.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad odluka o elementu zavisi od onoga što dolazi <b>posle</b> njega, probaj da kreneš od kraja. Pogled unapred tada postaje sećanje, a poseban slučaj na ivici često nestane.</p>`],
    ],
  };

  LC.start({
    number: 13, title: "Roman to Integer", difficulty: "Lako", url: "https://leetcode.com/problems/roman-to-integer/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: rimski brojevi su uzak slučaj, rešava ga mala tabela",
      summary: "Pročitaj rimski broj i vrati njegovu vrednost.",
      topics: ["Roman numerals", "Math", "Strings"],
      techniques: ["Greedy", "Direct addressing"],
      structures: ["HashMap", "Array", "String"],
      rust: ["const", "strip_prefix", "while let", "rev", "as_bytes"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 18 }],
      presets: [
        { label: "LeetCode 3: tri para", values: { s: "MCMXCIV" } },
        { label: "LeetCode 1", values: { s: "III" } },
        { label: "LeetCode 2: samo sabiranje", values: { s: "LVIII" } },
        { label: "Slovo posle para", values: { s: "XIX" } },
        { label: "Dva para zaredom", values: { s: "XCIX" } },
        { label: "Najduži zapis", values: { s: "MMMDCCCLXXXVIII" } },
      ],
      parse(v) {
        const s = v.s.trim().toUpperCase();
        if (!/^[IVXLCDM]+$/.test(s)) throw new Error("s: dozvoljena su samo slova I, V, X, L, C, D i M.");
        if (!numbers().has(s)) throw new Error(`s: ${s} nije ispravan rimski broj. Isto slovo ide najviše tri puta, a oduzima se samo u IV, IX, XL, XC, CD i CM.`);
        return { s, num: numbers().get(s) };
      },
      random(rnd) { const num = 1 + Math.floor(rnd() * 3999); return { s: romanOf(num), num }; },
      // `num` je poznat od pravljenja ulaza: zapis je dobijen iz broja skraćivanjem niza slova I.
      valid: ({ num }, ans) => ans === num,
    },
    scenes: [task, greedy, map, rightward],
    compare: {
      nLabel: "broj slova",
      layouts: [["mixed", "različiti brojevi"], ["same", "stalno isti broj"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Jedan poziv traje kratko, pa se meri prolaz kroz 4096 tekstova iste dužine i deli sa njihovim brojem. U vreme ulazi i oslobađanje teksta koji je funkcija dobila.",
      verdictTitle: "Izabrano: zdesna nalevo",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at("mixed", 10), b = at("same", 10), rel = b.greedy_prefix / b.from_the_right;
        return `<p>Sva tri rešenja su linearna, pa odlučuje merenje. Za različite brojeve od deset slova treba mu ${round(a.from_the_right)} ns. To je ${round(a.greedy_prefix / a.from_the_right)} puta brže od skidanja sa početka i ${round(a.map_lookahead / a.from_the_right)} puta brže od heš mape. Svako slovo pročita jednom i nema posebnih slučajeva.</p>
        <ul><li><b>Zašto ne heš mapa:</b> najviše vremena ode na pravljenje mape i računanje heša, a ne na sam zadatak. Već za jedno slovo joj treba ${round(at("mixed", 1).map_lookahead)} ns.</li>
        <li><b>Zašto ne skidanje sa početka:</b> dobro je i lepo se uklapa uz zadatak 12, ali stalno pita „da li počinje sa“, a odgovori su od broja do broja drugačiji.</li>
        <li><b>Gde je razlika mala:</b> kad se stalno čita isti broj, procesor nauči sva grananja. Tada skidanju sa početka za deset slova treba ${round(b.greedy_prefix)} ns, a izabranom ${round(b.from_the_right)} ns${rel < 1 ? ", pa je ono čak i brže" : ""}.</li></ul>`;
      },
      article: [
        ["Tri načina da se prepozna oduzimanje", `
          <p>Skidanje sa početka ima parove u tabeli, pa ih prepoznaje kao celinu. Mapa gleda unapred. Čitanje zdesna se seća onoga što je upravo prošlo. Sva tri primenjuju isto pravilo, samo u različitom trenutku.</p>`],
        ["Zašto isti broj menja sliku", `
          <p>Prebaci grafikon na „stalno isti broj“. Skidanje sa početka postaje primetno brže, iako radi potpuno isti posao. Razlika je u predviđanju grananja: procesor unapred počinje da radi ono što očekuje, a ako pogreši, odbacuje urađeno.</p>
          <p>Kad se isti tekst ponavlja, nema grešaka. Kad su tekstovi različiti, ima ih mnogo. Rešenje zdesna nalevo u petlji nema grananja koje zavisi od slova, pa mu je svejedno. Zato je merenje samo na jednom ulazu često varljivo.</p>`],
        ["Cena mape se vidi odmah", `
          <p>Linija heš mape kreće visoko već kod jednog slova. Ta visina je cena pravljenja mape, i plaća se uvek. Nagib posle toga je cena računanja heša za svako slovo.</p>
          <p>Kad bi se mapa napravila jednom i delila između poziva, početna visina bi nestala, ali bi nagib ostao.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Zapis je sigurno ispravan:</b> zdesna nalevo.</li>
          <li><b>Pišeš i čitaš rimske brojeve u istom programu:</b> skidanje sa početka, jer oba smera mogu da koriste istu tabelu.</li>
          <li><b>Treba otkriti neispravan zapis:</b> pročitaj broj bilo kojim rešenjem, pa ga postupkom iz zadatka 12 vrati u zapis i uporedi.</li>
          <li><b>Znakova je mnogo i nisu poznati unapred:</b> tek tada mapa ima smisla.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zamena parova pre sabiranja.</b> U tekstu se <code>IV</code> zameni sa <code>IIII</code>, <code>CM</code> sa <code>DCCCC</code> i tako redom, pa se sve sabere. Tačno je, ali pravi šest novih tekstova.</li>
          <li><b>Čitanje sleva sa ispravkom.</b> Kad je slovo veće od prethodnog, oduzme se dvostruko prethodno. Isti broj koraka kao zdesna nalevo, uz manje jasan račun.</li>
          <li><b>Mapa svih 3999 zapisa.</b> Jedna pretraga, ali uz veliku tabelu koja mora prvo da se napravi.</li></ul>`],
      ],
    },
  });
})();
