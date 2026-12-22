// Reverse Integer: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const MAX = 2147483647, MIN = -2147483648;
  const CW = 46, STEP = 52, RIGHT = W - 34;
  /** Leva ivica kolone; c = 0 je kolona jedinica, krajnja desno. */
  const X = (c) => RIGHT - CW - c * STEP;
  const digitsOf = (x) => String(Math.abs(x));
  const withSign = (x, text) => (x < 0 ? "-" : "") + text;
  /** Obrnut zapis bez znaka, sa vodećim nulama. */
  const mirrored = (x) => [...digitsOf(x)].reverse().join("");
  const reversed = (x) => Number(withSign(x, mirrored(x)));
  const fits = (v) => v >= MIN && v <= MAX;
  const answer = (x) => String(fits(reversed(x)) ? reversed(x) || 0 : 0);
  const limit = (x) => (x < 0 ? "2147483648" : "2147483647");
  const limitName = (x) => (x < 0 ? "najmanji" : "najveći");
  const limitCode = (x) => `<code>${x < 0 ? MIN : MAX}</code>`;

  // ---------- zajedničko crtanje ----------
  const label = (key, y, text) => mark.text(key, 20, y, text, { cls: "label", size: 15 });
  const counter = (text) => mark.text("count", 20, 28, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 19 })] : []);

  /**
   * Broj poravnat udesno. `key(i)` je ključ i-te cifre sleva, `state(i)` njeno
   * stanje (null = ne crta se), `shift` pomera ceo broj ulevo za toliko kolona.
   */
  function number(id, text, y, { neg, state = () => "idle", key = (i) => id + i, h = 46, size = 20, shift = 0 } = {}) {
    const n = text.length, out = [...text].flatMap((d, i) => {
      const s = state(i);
      return s == null ? [] : [mark.cell(key(i), X(n - 1 - i + shift), y, CW, h, d, { state: s, size })];
    });
    if (neg && n) out.push(mark.text(id + "sign", X(n - 1 + shift) - 14, y + h / 2 + 8, "−", { anchor: "middle", cls: "strong", size: 24 }));
    return out;
  }

  /** Granica tipa, poravnata sa rezultatom; `at` je cifra na kojoj se brojevi razilaze. */
  const limitRow = (x, y, at) => [label("llim", y + 24, x < 0 ? "najmanji i32" : "najveći i32"),
    ...number("lim", limit(x), y, { neg: x < 0, h: 36, size: 16, state: (i) => (at == null ? "seen" : i < at ? "seen" : i === at ? "compare" : "dim") })];
  /** Prva cifra u kojoj se desetocifren zapis razlikuje od granice. */
  const splitAt = (x, text) => [...text].findIndex((d, i) => d !== limit(x)[i]);
  /** Rečenica koja poredi obrnut zapis sa granicom. */
  function compared(x, text) {
    if (text.length < 10) return `Cifara je ${text.length}, a granica ih ima deset, pa broj sigurno staje.`;
    const at = splitAt(x, text);
    if (at < 0) return "Jednak je granici, pa još uvek staje.";
    return `Oba broja imaju deset cifara, pa odlučuje prva različita: ${text[at]} je ${text[at] > limit(x)[at] ? "veće" : "manje"} od ${limit(x)[at]}.`;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 330,
    lead: "Dat je ceo broj <code>x</code>. Vrati broj sa istim ciframa u obrnutom redosledu. Ako takav broj ne staje u 32 bita, vrati <code>0</code>.",
    frames({ x }) {
      const text = mirrored(x), zeros = /^0*/.exec(text.slice(0, -1))[0].length, r = reversed(x), clean = text.slice(zeros), f = [];
      f.push({ say: `Ulaz je broj <code>${x}</code>. Tip je <code>i32</code>: ceo broj sa znakom, zapisan u 32 bita. Cifara ima ${text.length}.` });
      f.push({ flip: true, say: `Cifre se ređaju obrnutim redom: poslednja postaje prva, a prva poslednja. ${x < 0 ? "Znak minus nije cifra, pa ostaje gde jeste, ispred broja." : "Svaka cifra se samo preseli na drugu stranu, nijedna se ne menja."}` });
      if (zeros) f.push({ flip: true, zeros, say: `Broj se završavao nulom, pa bi obrnut zapis počeo nulom. Vodeće nule ništa ne znače, i u broju ih nema: ostaje <code>${r}</code>. Zato obrtanje dva puta ne vraća uvek početni broj.` });
      f.push({ flip: true, zeros, limit: true, at: text.length === 10 && !zeros ? splitAt(x, text) : null, say: `Rezultat mora da stane u isti tip. Granica sa ove strane je ${limitCode(x)}, ${limitName(x)} <code>i32</code>. ${compared(x, clean)}` });
      f.push(fits(r)
        ? { flip: true, zeros, limit: true, done: true, answer: answer(x), say: `Obrnut broj staje u <code>i32</code>, pa je odgovor <code>${answer(x)}</code>. Ulaz može da ima do deset cifara, pa ovo nije uvek tako: 1534236469 obrnuto ne staje.` }
        : { flip: true, limit: true, at: splitAt(x, text), bad: true, answer: "0", say: `Obrnut broj, ${r}, ne staje u <code>i32</code>. Za taj slučaj zadatak traži odgovor <code>0</code>. Početni broj je bio ispravan, a obrnuti nije, i to je glavna zamka ovog zadatka.` });
      return f;
    },
    draw(f, { x }) {
      const text = digitsOf(x), n = text.length;
      const m = [label("lx", 89, "x")];
      m.push(...number("x", text, 60, { neg: x < 0, key: (i) => (f.flip ? "g" : "d") + i, state: () => (f.flip ? "dim" : "idle") }));
      if (f.flip) {
        m.push(label("lr", 179, "obrnuto"));
        // Ista oznaka kao u polaznom broju, pa se vidi kako cifra menja mesto.
        m.push(...number("r", mirrored(x), 150, { neg: x < 0, key: (i) => "d" + (n - 1 - i), state: (i) => (i < f.zeros ? "ghost" : f.bad ? (i === f.at ? "compare" : "idle") : f.done ? "found" : "active") }));
      }
      if (f.limit) m.push(...limitRow(x, 240, f.at));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Pročitaj cifre broja zdesna nalevo i vrati broj koji se tako dobije. Za 123 to je 321, za −123 je −321, a za 120 samo 21. Znak se ne obrće, nego ostaje ispred broja.</p>
        <p>Sve to je lako. Pravi zadatak je u poslednjoj rečenici opisa: ako obrnut broj ne staje u opseg tipa <code>i32</code>, vraća se 0. Opseg je od −2.147.483.648 do 2.147.483.647.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Ulaz je ispravan <code>i32</code>.</b> Može da bude pozitivan, negativan ili nula.</li>
        <li><b>Ima najviše 10 cifara.</b> Petlja po ciframa se zato nikad ne ponovi više od deset puta.</li>
        <li><b>Okruženje nema 64-bitne brojeve.</b> Ovako piše u opisu: pretpostavi da ne možeš da sačuvaš 64-bitni ceo broj. LeetCode to ne proverava, ali rešenje koje ih koristi ne ispunjava zadatak do kraja.</li></ul>`],
      ["Kada obrnut broj ne staje", `
        <p>Samo kad ulaz ima svih deset cifara. Broj od devet cifara je i obrnut najviše 999.999.999, a to staje.</p>
        <p>Deset cifara ima broj koji počinje sa 1 ili 2, jer je <code>i32</code> ograničen na oko 2,1 milijarde. Obrnut može da počne bilo čim. Kad je poslednja cifra ulaza 3 ili veća, obrnut broj sigurno ne staje. Takav je i početni primer, 1534236469: obrnuto je 9646324351, više od četiri puta preko granice.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Prekoračenje se proverava prekasno.</b> Ako je račun u 32 bita već prekoračio, pogrešan broj može da izgleda sasvim obično. Provera mora da ide pre koraka ili zajedno sa njim.</li>
        <li><b>Nule na kraju.</b> Za 120 odgovor je 21, a ne 021. Računanje sa brojevima to rešava samo od sebe, a kod rada sa tekstom o tome vodi računa <code>parse</code>.</li>
        <li><b>Apsolutna vrednost najmanjeg broja.</b> Broj −2147483648 nema pozitivnog para u <code>i32</code>, pa <code>x.abs()</code> za njega prekoračuje.</li></ul>`],
      ["Šta je ovde n", `
        <p>Složenost se u ovom zadatku piše kao O(log n), gde je <b>n sama vrednost broja</b>. Broj cifara raste kao logaritam vrednosti: deset puta veći broj ima samo jednu cifru više. Isto bi se moglo reći i „linearno po broju cifara“.</p>
        <p>Na grafikonu u poređenju je zato na osi broj cifara, od 1 do 10, jer se po njemu meri posao.</p>`],
    ],
  };

  // ---------- 1. tekst ----------
  const text = {
    id: "tekst", tab: "1. Preko teksta", name: "Preko teksta", file: "string_reverse", title: "Zapiši broj kao tekst, obrni ga, pa pročitaj", height: 400,
    time: "O(log n)", space: "O(log n)",
    lead: "Obrtanje teksta je gotova operacija, a pretvaranje nazad u broj samo proverava da li rezultat staje. Računanja sa ciframa nema.",
    pro: "Najbliže opisu zadatka; <code>parse</code> sam proverava granicu", con: "Dva puta zauzima memoriju za najviše deset znakova",
    why: [["Prednost", "Nema ručne provere prekoračenja, pa nema ni mogućnosti da se ona pogreši."], ["Mana", "Broj se pretvara u tekst i nazad, a traže se samo njegove cifre."]],
    frames({ x }) {
      const digits = digitsOf(x), back = mirrored(x), r = reversed(x), clean = String(Math.abs(r)), ok = fits(r), f = [];
      f.push({ step: 0, hl: ["x.unsigned_abs().to_string()"], say: `<code>unsigned_abs</code> daje vrednost bez znaka, a <code>to_string</code> je zapisuje kao tekst: <code>"${digits}"</code>. ${x < 0 ? "Znak se vraća tek na kraju. Da je ostao u tekstu, posle obrtanja bi stajao iza cifara." : "Za pozitivan broj ovo ništa ne menja, ali bi kod negativnog minus posle obrtanja završio iza cifara."}` });
      f.push({ step: 1, hl: [".chars().rev().collect()"], say: `<code>rev</code> čita znakove od kraja ka početku, a <code>collect</code> od njih pravi nov tekst: <code>"${back}"</code>. Ovo je još uvek samo tekst, pa pitanje da li broj staje u tip još ne postoji.` });
      f.push({ step: 2, hl: ["match reversed.parse::<i32>()"], at: back.length === 10 && clean === back ? splitAt(x, back) : null, bad: !ok,
        say: `<code>parse</code> čita tekst kao <code>i32</code>.${clean.length < back.length ? ` Vodeće nule pritom nestaju, pa od <code>"${back}"</code> ostaje ${clean}.` : ""} ${compared(x, clean)} ${ok ? "Rezultat je <code>Ok</code>." : "Rezultat je <code>Err</code>: umesto pogrešnog broja dobija se greška."}` });
      if (ok) f.push({ step: 3, answer: answer(x), hl: [x < 0 ? "Ok(value) if x < 0 => -value" : "Ok(value) => value,"], say: x < 0 ? `Početni broj je bio negativan, pa se znak sada vraća: odgovor je <code>${answer(x)}</code>.` : `Početni broj nije negativan, pa se vrednost vraća kakva jeste: <code>${answer(x)}</code>.` });
      else f.push({ step: 3, bad: true, answer: "0", at: splitAt(x, back), hl: ["Err(_) => 0"], say: "Grana <code>Err</code> vraća <code>0</code>, baš kako zadatak traži. Razlog greške nije bitan, jer ovde postoji samo jedan mogući: broj ne staje u tip." });
      return f;
    },
    draw(f, { x }) {
      const digits = digitsOf(x), n = digits.length, back = mirrored(x), clean = String(Math.abs(reversed(x)));
      const m = [counter(["1. u tekst", "2. obrni", "3. pročitaj broj", "4. vrati znak"][f.step]), label("lx", 79, "text")];
      m.push(...number("x", digits, 50, { key: (i) => (f.step ? "g" : "d") + i, state: () => (f.step ? "dim" : "active") }));
      if (f.step >= 1) m.push(label("lr", 159, "reversed"), ...number("r", back, 130, { key: (i) => "d" + (n - 1 - i), state: () => (f.step === 1 ? "active" : "idle") }));
      if (f.step >= 2) {
        m.push(label("lv", 239, f.bad ? "parse → Err" : "parse → Ok"), ...limitRow(x, 290, f.at));
        m.push(...(f.bad ? number("v", back, 210, { state: (i) => (i === f.at ? "compare" : "ghost") })
          : number("v", clean, 210, { neg: f.step === 3 && x < 0, state: () => "found" })));
      }
      m.push(...formula(378, f.answer == null ? "" : `odgovor: ${f.answer}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Obrtanje cifara je pitanje o <b>zapisu</b> broja, a ne o njegovoj vrednosti. Zato je prirodno prvo napraviti zapis, dakle tekst, pa obrnuti njega. Posao se deli na tri gotove operacije: broj u tekst, tekst unazad, tekst u broj.</p>`],
      ["Zašto se znak sklanja", `
        <p>Kad bi se obrnuo ceo zapis broja −123, dobilo bi se <code>321-</code>, a to nije broj. Zato se obrću samo cifre, a znak se na kraju vraća.</p>
        <p>Mesto za vraćanje je izabrano tako da ne može da zasmeta: <code>parse</code> uspe samo ako je vrednost najviše 2147483647, a svaki takav broj sme da promeni znak bez prekoračenja.</p>`],
      ["Može li se zbog toga izgubiti tačan odgovor", `
        <p>Negativna strana opsega ide za jedan dalje: −2147483648 staje, a 2147483648 ne. Da je obrnut broj baš −2147483648, ovo rešenje bi pogrešno vratilo nulu. To se ipak ne može desiti. Ulaz bi tada morao da bude −8463847412, a on i sam ne staje u <code>i32</code>.</p>
        <p>Takve provere vredi uraditi uvek kad se znak obrađuje odvojeno, jer opseg nije simetričan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>, gde je n vrednost broja: svaka cifra se zapiše, obrne i pročita. Za <code>i32</code> ih je najviše deset.</p>
        <p><b>Memorija, O(log n).</b> Prave se dva teksta, sa po jednim znakom za svaku cifru. Samo zauzimanje memorije ovde je skuplje od celog računa u druga dva rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>x.unsigned_abs()</code> vraća <code>u32</code>, pa radi i za <code>i32::MIN</code>. Obično <code>x.abs()</code> bi za taj broj u razvojnoj verziji prekinulo program.</li>
        <li><code>chars().rev()</code> ne pravi obrnutu kopiju, nego iterator koji ide od kraja. Kopija nastaje tek u <code>collect</code>, a tip <code>String</code> uz promenljivu mu govori šta da napravi.</li>
        <li><code>parse</code> vraća <code>Result</code>. Uslov u prvoj grani, <code>if x < 0</code>, odlučuje o znaku, pa dodatni <code>if</code> posle nije potreban.</li></ul>`],
    ],
  };

  // ---------- zajednički kadrovi za oba računska rešenja ----------
  /** Stanje posle k skinutih cifara: rezultat kao tekst, bez znaka i vodećih nula. */
  const partial = (x, k) => mirrored(x).slice(0, k).replace(/^0+/, "");
  function arithmeticDraw(f, { x }) {
    const digits = digitsOf(x), n = digits.length, left = n - f.k, res = partial(x, f.shown ?? f.k);
    const m = [counter(x === 0 ? "nema cifara za skidanje" : `skinuto cifara: ${f.k} od ${n}`), label("lx", 89, "x"), label("lr", 189, "result")];
    m.push(...number("x", digits, 60, { neg: x < 0, state: (i) => (i < left ? "idle" : i === left && f.take ? "active" : "dim") }));
    if (res) m.push(...number("r", res, 160, { neg: x < 0, shift: f.hole ? 1 : 0, state: (i) => (f.bad ? (i === f.at ? "compare" : "idle") : f.answer != null ? "found" : i === res.length - 1 && f.added ? "active" : "seen") }));
    else if (!f.hole) m.push(mark.cell("zero", X(0), 160, CW, 46, 0, { state: "seen" }));
    if (f.hole) m.push(mark.cell("hole", X(0), 160, CW, 46, 0, { state: "ghost" }));
    if (f.limit) m.push(...limitRow(x, 246, f.at));
    m.push(...formula(332, f.text));
    return m;
  }
  const sgn = (x, t) => (t === "" ? "0" : withSign(x, t));
  const step = (x, k) => `${sgn(x, partial(x, k))} · 10 ${x < 0 ? "−" : "+"} ${mirrored(x)[k]} = ${sgn(x, partial(x, k + 1))}`;

  // ---------- 2. i64 ----------
  const wide = {
    id: "siri_tip", tab: "2. Širi tip", name: "Širi tip, i64", file: "wide_i64", title: "Računaj u i64, granicu proveri na kraju", height: 350,
    time: "O(log n)", space: "O(1)",
    lead: "Cifre se skidaju sa kraja jednog broja i dodaju na kraj drugog. Rezultat se drži u tipu u koji staje svaki desetocifren broj.",
    pro: "Najkraće i bez ijedne provere u petlji", con: "Koristi 64-bitni broj, a zadatak kaže da on ne postoji",
    why: [["Prednost", "Provera je samo jedna, na kraju, i piše se u jednom redu."], ["Mana", "Formalno krši uslov zadatka. Na razgovoru za posao bi to bilo prvo potpitanje."]],
    frames({ x }) {
      const n = x === 0 ? 0 : digitsOf(x).length, r = reversed(x), full = partial(x, n), ok = fits(r), f = [];
      f.push({ k: 0, hl: ["let mut result: i64 = 0;"], say: "Rezultat kreće od nule. Tip je <code>i64</code>: njegova granica je oko 9 · 10¹⁸, pa u njega staje svaki broj od deset cifara." });
      for (let k = 0; k < n; k++) {
        const d = mirrored(x)[k], was = sgn(x, partial(x, k));
        f.push({ k: k + 1, take: true, added: true, text: step(x, k), hl: ["result = result * 10 + i64::from(x % 10)", "x /= 10;"],
          say: k === 0 ? `Ostatak pri deljenju sa 10 je poslednja cifra: <code>${withSign(x, d)}</code>. Dosadašnji rezultat se pomnoži sa 10, da bi se napravilo mesto, i cifra se doda.${x < 0 ? " U Rustu je ostatak negativnog broja negativan, pa je i rezultat od početka negativan." : ""}${d === "0" ? " Nula na početku ostaje nula, i tako vodeće nule same nestaju." : ""}`
            : k === 1 ? `Druga cifra je ${d}. Množenjem sa 10 se ${was} pomera za jedno mesto ulevo, i cifra dolazi na kraj. Deljenje <code>x /= 10</code> istovremeno skida poslednju cifru sa <code>x</code>.`
              : k === n - 1 ? `Poslednja cifra, ${d}. Posle nje je <code>x</code> nula i petlja staje.${ok ? "" : ` Rezultat ${sgn(x, full)} više ne staje u 32 bita, ali se u <code>i64</code> to ni ne primećuje.`}`
                : `Cifra ${d} prelazi na kraj rezultata.` });
      }
      f.push({ k: n, limit: true, at: full.length === 10 ? splitAt(x, full) : null, bad: !ok, answer: answer(x), text: `odgovor: ${answer(x)}`, hl: ["i32::try_from(result).unwrap_or(0)"],
        say: `Sada se proverava da li rezultat staje u <code>i32</code>. ${x === 0 ? "Nula staje, i petlja se nije ni izvršila." : compared(x, full)} ${ok ? `<code>try_from</code> uspeva, i odgovor je <code>${answer(x)}</code>.` : "<code>try_from</code> vraća grešku, a <code>unwrap_or</code> umesto nje daje <code>0</code>."}` });
      return f;
    },
    draw: arithmeticDraw,
    article: [
      ["Ideja", `
        <p>Tekst nije potreban da bi se došlo do cifara. Ostatak pri deljenju sa 10 je poslednja cifra, a količnik je broj bez nje. Obrnuto, množenje sa 10 pravi mesto na kraju broja, pa se tu doda nova cifra:</p>
        <pre>cifra  = x % 10
x      = x / 10
result = result * 10 + cifra</pre>
        <p>Cifre sa <code>x</code> silaze od poslednje ka prvoj, a u <code>result</code> ulaze redom kojim su stigle. Prva skinuta na kraju stoji na najvišem mestu, i broj je time obrnut.</p>`],
      ["Zašto negativni brojevi ne traže poseban kod", `
        <p>Deljenje celih brojeva u Rustu zaokružuje ka nuli, a ostatak ima znak deljenika. Za −123 je ostatak −3, a količnik −12. Sve cifre su dakle negativne, pa je negativan i njihov zbir: −3, zatim −32, zatim −321.</p>
        <p>Nije tako u svakom jeziku. U Pythonu je <code>-123 % 10</code> jednako 7, pa bi isti kod dao pogrešan rezultat.</p>`],
      ["Zašto je jedna provera na kraju dovoljna", `
        <p>Rezultat ima najviše deset cifara, dakle manji je od 10¹⁰. Granica za <code>i64</code> je skoro milijardu puta veća. Prekoračenje tokom petlje je zato nemoguće, i vrednost je na kraju sigurno tačna. Ostaje samo pitanje da li staje u manji tip.</p>`],
      ["Šta ovom rešenju nedostaje", `
        <p>U opisu zadatka piše da okruženje ne može da čuva 64-bitne brojeve. LeetCode prihvata i ovakav kod, ali on zaobilazi ono što se vežba: kako da se prekoračenje primeti bez većeg tipa.</p>
        <p>U stvarnom programu je širi tip sasvim dobar izbor, i često najjasniji. Ali uvek postoji tip od kog nema većeg, pa je korisno znati i drugi način.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>, gde je n vrednost broja. Petlja se ponovi jednom za svaku cifru, dakle najviše deset puta.</p>
        <p><b>Memorija, O(1).</b> Dve promenljive, bez obzira na veličinu broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>mut x</code> u potpisu dozvoljava da se parametar menja. Pozivalac to ne vidi, jer je broj kopiran pri pozivu.</li>
        <li><code>i64::from(...)</code> prevodi manji tip u veći i uvek uspeva. U obrnutom smeru može da ne uspe, pa postoji <code>i32::try_from</code>, koji vraća <code>Result</code>.</li>
        <li><code>result as i32</code> bi se takođe prevelo, ali bi za prevelik broj tiho odbacilo gornje bitove i dalo pogrešan rezultat.</li></ul>`],
    ],
  };

  // ---------- 3. provera u svakom koraku ----------
  const checked = {
    id: "provera", tab: "3. Provera u koraku", name: "Provera u svakom koraku", file: "checked_i32", best: true, technique: ["Digit by digit"], title: "Ostani u 32 bita i proveri pre svakog koraka", height: 350,
    time: "O(log n)", space: "O(1)",
    lead: "Isti račun, ali bez većeg tipa. Svako množenje i sabiranje samo javlja da li je rezultat stao, pa pogrešan broj nikad ne nastane.",
    pro: "Ispunjava ceo zadatak, i uslov o 32 bita", con: "Provera u svakom krugu, iako je potrebna samo na kraju",
    why: [["Prednost", "Prekoračenje se otkriva pre nego što pokvari rezultat, i ne zavisi od toga da li postoji veći tip."], ["Cena", "Dve provere po cifri. Prekoračenje je moguće tek kod desete."]],
    frames({ x }) {
      const n = x === 0 ? 0 : digitsOf(x).length, f = [], ok = fits(reversed(x));
      f.push({ k: 0, hl: ["let mut result: i32 = 0;"], say: "Rezultat je istog tipa kao ulaz, <code>i32</code>. Zato u svakom koraku mora da se zna da li sledeća vrednost staje." });
      for (let k = 0; k < n; k++) {
        const d = mirrored(x)[k], before = partial(x, k), shifted = before === "" ? "" : before + "0", after = partial(x, k + 1);
        const tenth = k === 9 && before.length === 9;
        if (k < 2 || tenth) {
          f.push({ k: k + 1, shown: k, take: true, text: `cifra ${withSign(x, d)}`, hl: ["let digit = x % 10;", "x /= 10;"],
            say: k === 0 ? `Poslednja cifra, ${withSign(x, d)}, skida se sa <code>x</code>. Deljenje sa 10 ostavlja broj bez nje.${x < 0 ? " Ostatak je negativan, jer je negativan i <code>x</code>." : ""}`
              : tenth ? `Deseta i poslednja cifra, ${d}. Rezultat već ima devet cifara, pa je ovo jedini korak u kom može da prekorači.` : `Sledeća cifra je ${d}.` });
          const bad = tenth && Number(shifted) > Number(limit(x));
          f.push({ k: k + 1, shown: k, hole: true, limit: tenth, bad, at: tenth ? splitAt(x, shifted) : null, hl: [".checked_mul(10)"], text: `${sgn(x, before)} · 10 = ${bad ? "None" : sgn(x, shifted)}`,
            say: bad ? `Trebalo bi izračunati ${sgn(x, before)} · 10. ${compared(x, shifted)} Broj ne staje, i <code>checked_mul</code> umesto njega vraća <code>None</code>.`
              : tenth ? `Množenje sa 10 daje ${sgn(x, shifted)}. ${compared(x, shifted)} Staje, pa se dobija <code>Some</code>.`
                : k === 0 ? "Rezultat se množi sa 10 da bi se napravilo mesto za cifru. Nula puta deset je i dalje nula." : `Množenje sa 10 pomera ${sgn(x, before)} za jedno mesto ulevo i na kraju ostavlja nulu. Staje bez problema, pa <code>checked_mul</code> vraća <code>Some</code>.` });
          if (bad) {
            f.push({ k: k + 1, shown: k, hole: true, limit: true, bad, at: splitAt(x, shifted), answer: "0", text: "odgovor: 0", hl: ["return 0;"], say: "<code>None</code> vodi u granu <code>else</code>, a ona vraća <code>0</code>. Pogrešna vrednost nije nastala ni u jednom trenutku: greška je primećena pre upisa." });
            return f;
          }
        }
        f.push({ k: k + 1, take: !(k < 2 || tenth), added: true, limit: tenth, text: step(x, k), hl: k < 2 || tenth ? [".and_then(|shifted| shifted.checked_add(digit))", "result = next;"] : ["let digit = x % 10;", ".checked_mul(10)", "result = next;"],
          say: k === 0 ? `Cifra se dodaje na to mesto. <code>and_then</code> sabira samo ako je množenje uspelo. Rezultat je sada ${sgn(x, after)}.${d === "0" ? " Vodeća nula tako nestaje sama." : ""}`
            : k === 1 ? `Na upražnjeno mesto dolazi ${d}, pa je rezultat ${sgn(x, after)}. Svaki sledeći krug ponavlja ova tri koraka.`
              : tenth ? `I cifra staje. Rezultat ${sgn(x, after)} je u granicama.`
                : k === 8 && n === 10 ? `Cifra ${d}. Rezultat sada ima devet cifara. Do sada ništa nije moglo da prekorači, jer je granica desetocifrena.` : `Cifra ${d}: pomnoži, dodaj, pređi dalje.` });
      }
      f.push({ k: n, limit: true, answer: answer(x), text: `odgovor: ${answer(x)}`, hl: ["while x != 0"], say: `<code>x</code> je nula, pa petlja staje. ${ok ? "Svaki međurezultat je stao u <code>i32</code>, i dodatna provera na kraju nije potrebna." : ""} Odgovor je <code>${answer(x)}</code>.` });
      return f;
    },
    draw: arithmeticDraw,
    article: [
      ["Ideja", `
        <p>Postupak je isti kao sa širim tipom: skini cifru, pomnoži rezultat sa 10, dodaj cifru. Razlika je u pitanju koje se postavlja u svakom koraku: <b>da li sledeća vrednost staje?</b></p>
        <p>U mnogim jezicima se to radi poređenjem unapred, na primer <code>result > MAX / 10</code>, uz poseban slučaj kad su jednaki, i još jednom za negativnu stranu. Rust ima gotovu operaciju koja obavi i račun i proveru.</p>`],
      ["Šta rade checked_mul i checked_add", `
        <p><code>a.checked_mul(b)</code> vraća <code>Some(proizvod)</code> ako proizvod staje u tip, a inače <code>None</code>. Pogrešna vrednost ne postoji, pa ne može ni da se upotrebi greškom. Važi i za gornju i za donju granicu, bez posebnog koda.</p>
        <p>Dva koraka su spojena sa <code>and_then</code>: sabiranje se izvodi samo ako je množenje uspelo. Ako bilo koje ne uspe, ceo izraz je <code>None</code>.</p>`],
      ["Zašto obično množenje nije dovoljno", `
        <p>Izraz <code>result * 10</code> pri prekoračenju u razvojnoj verziji prekida program, a u verziji sa <code>--release</code> podrazumevano odbacuje gornje bitove. Tada bi za početni primer, 1534236469, funkcija vratila neki broj koji izgleda sasvim moguće, a nema veze sa tačnim odgovorom.</p>
        <p>Provera posle toga više ne pomaže, jer se iz pokvarene vrednosti ne vidi da je pokvarena.</p>`],
      ["Gde prekoračenje uopšte može da nastane", `
        <p>Samo kod desete cifre, jer svaki devetocifren broj staje. Ide se i korak dalje: prekoračiti može samo množenje, a ne i sabiranje. Najveći devetocifren rezultat koji preživi množenje je 214748364, i on daje 2147483640. Deseta cifra koja se dodaje je prva cifra ulaza, a ona je kod desetocifrenog <code>i32</code> samo 1 ili 2.</p>
        <p>Provera sabiranja zato nikad ne vraća <code>None</code>. Ipak je ostavljena. Bez nje bi ispravnost zavisila od zaključka koji se iz koda ne vidi, a ušteda bi bila zanemarljiva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>, gde je n vrednost broja: jedan krug po cifri, najviše deset. Provera je po krugu samo nekoliko mašinskih instrukcija, jer procesor prekoračenje ionako beleži.</p>
        <p><b>Memorija, O(1).</b> Tri cela broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let Some(next) = ... else { return 0; }</code> ima dva ishoda: ili <code>next</code> postoji, ili se izlazi iz funkcije. Kod posle toga ne mora ponovo da proverava.</li>
        <li><code>-7 % 10</code> je −7, pa <code>checked_add</code> kod negativnih brojeva dodaje negativnu cifru i pazi na donju granicu.</li>
        <li>Postoje i srodne operacije: <code>wrapping_mul</code> namerno premotava, a <code>saturating_mul</code> se zadržava na granici. Ovde ni jedna ni druga ne bi dale nulu koju zadatak traži.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Prekoračenje se proverava <b>zajedno sa računom</b>, a ne posle njega. Isti obrazac, pomnoži sa 10 i dodaj cifru, vraća se u zadatku 8 (String to Integer), a skidanje cifara i u zadatku 9 (Palindrome Number).</p>`],
    ],
  };

  LC.start({
    number: 7, title: "Reverse Integer", difficulty: "Srednje", url: "https://leetcode.com/problems/reverse-integer/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: praktičan je samo račun sa proverom, a njega daje checked_mul",
      summary: "Obrni cifre celog broja, a vrati 0 ako rezultat ne staje u 32 bita.",
      topics: ["Math"],
      techniques: ["Digit by digit"],
      structures: ["String"],
      rust: ["rev", "parse", "checked_mul", "match guards"],
    },
    input: {
      fields: [{ id: "x", label: "x", size: 14 }],
      presets: [
        { label: "Obrnuto ne staje", values: { x: "1534236469" } },
        { label: "LeetCode 1", values: { x: "123" } },
        { label: "LeetCode 2: negativan", values: { x: "-123" } },
        { label: "LeetCode 3: nula na kraju", values: { x: "120" } },
        { label: "Deset cifara, a staje", values: { x: "1463847412" } },
        { label: "Najmanji i32", values: { x: "-2147483648" } },
        { label: "Nula", values: { x: "0" } },
      ],
      parse(v) {
        const t = v.x.replace(/[\s._]/g, "").replace("−", "-");
        if (!/^[-+]?\d+$/.test(t)) throw new Error("x mora da bude ceo broj.");
        const x = Number(t);
        if (!fits(x)) throw new Error(`x mora da bude između ${MIN} i ${MAX}.`);
        return { x: x || 0 };
      },
      random(rnd) {
        const n = rnd() < 0.4 ? 10 : 1 + Math.floor(rnd() * 10), zeros = rnd() < 0.25 ? Math.floor(rnd() * n) : 0;
        let t = String(1 + Math.floor(rnd() * (n === 10 ? 2 : 9)));
        while (t.length < n) t += t.length >= n - zeros ? 0 : Math.floor(rnd() * (rnd() < 0.3 ? 4 : 10));
        const x = Math.min(MAX, Number(t)) * (rnd() < 0.4 ? -1 : 1);
        return { x };
      },
      // Nezavisno od kadrova: računa cifru po cifru u BigInt i poredi sa granicama.
      valid({ x }, ans) {
        let rest = BigInt(x), out = 0n;
        for (; rest !== 0n; rest /= 10n) out = out * 10n + (rest % 10n);
        return ans === String(BigInt.asIntN(32, out) === out ? out : 0n);
      },
    },
    scenes: [task, text, wide, checked],
    compare: {
      nLabel: "broj cifara ulaza",
      layouts: [["positive", "pozitivni"], ["mixed", "oba znaka"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Jedan poziv traje samo nekoliko nanosekundi, pa se meri prolaz kroz 4096 različitih slučajnih brojeva sa istim brojem cifara i deli sa njihovim brojem. Različiti brojevi su tu da procesor ne bi mogao da zapamti ishod grananja. Ovde je n broj cifara, a ne vrednost broja.",
      verdictTitle: "Izabrano: provera u svakom koraku",
      verdict(bench, num) {
        const r = bench.positive.find((q) => q.n === 10), x = (v) => num(Math.round(v * 10) / 10);
        const a = r.checked_i32, b = r.wide_i64, near = Math.abs(a - b) / Math.min(a, b) < 0.07;
        return `<p>Jedino rešenje koje ispunjava ceo zadatak: ostaje u 32 bita i ne zauzima memoriju. Za desetocifrene brojeve traje ${x(a)} ns po pozivu, ${x(r.string_reverse / a)} puta manje od rešenja preko teksta.</p>
        <ul><li><b>Zašto ne preko teksta:</b> ispravno je i lako za čitanje, ali pravi dva teksta da bi se došlo do najviše deset cifara.</li>
        <li><b>Zašto ne širi tip:</b> ${near ? `brzina je praktično ista (${x(b)} ns)` : b < a ? `sa ${x(b)} ns je čak i malo brži, jer nema provera u petlji` : `nije ni brži (${x(b)} ns)`}, ali koristi 64-bitni broj, a opis zadatka kaže da on ne postoji.</li>
        <li><b>Gde izbor nije očigledan:</b> van LeetCode-a, gde <code>i64</code> postoji, širi tip je potpuno ispravan i kraći. Razlika od nekoliko nanosekundi tu nije razlog za izbor.</li></ul>`;
      },
      article: [
        ["U čemu se rešenja razlikuju", `
          <p>Sva tri prolaze kroz cifre jednom, od poslednje ka prvoj. Razlikuju se po tome gde se proverava granica. Kod teksta to radi <code>parse</code>. Kod šireg tipa je provera na samom kraju, jer se do tada ništa ne može pokvariti. Kod izabranog rešenja je u svakom koraku.</p>
          <p>Složenost vremena je ista, O(log n), gde je n vrednost broja. Na grafikonu je zato na osi broj cifara.</p>`],
        ["Zašto je tekst toliko sporiji", `
          <p>Račun sa deset cifara je dvadesetak jednostavnih operacija. Pravljenje teksta traži memoriju na heap-u, i to dvaput: za zapis broja i za obrnutu kopiju. Uz to se znakovi čitaju i upisuju jedan po jedan, sa proverom da li je zapis ispravan.</p>
          <p>To se na grafikonu vidi i kod jednocifrenih brojeva: linija za tekst kreće visoko, pre nego što ima šta da se obrće. Ta početna visina je cena same pripreme.</p>`],
        ["Zašto se deljenje sa 10 skoro ne oseti", `
          <p>Deljenje je među sporijim operacijama procesora. Ali kad je delilac poznat unapred, kompajler ga zamenjuje množenjem i pomeranjem bitova, sa istim rezultatom. Zato su <code>x % 10</code> i <code>x / 10</code> ovde jeftini.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Postoji veći tip i rezultat u njega sigurno staje:</b> računaj u većem, proveri na kraju. Najmanje je prilike za grešku.</li>
          <li><b>Većeg tipa nema, ili se ne zna koliko će rezultat da naraste:</b> proveravaj u svakom koraku.</li>
          <li><b>Važna je samo čitljivost, a poziva ima malo:</b> tekst je sasvim u redu. Stotinak nanosekundi se ne primeti.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poređenje sa granicom pre množenja.</b> Umesto <code>checked_mul</code> se ručno poredi sa <code>i32::MAX / 10</code>. To je ista provera u istom trenutku, samo je lakše pogrešiti kod poslednje cifre.</li>
          <li><b>Cifre u nizu.</b> Isto što i rešenje preko teksta, bez pretvaranja u znakove.</li></ul>`],
      ],
    },
  });
})();
