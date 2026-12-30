// Poor Pigs: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const buckets = (n) => `${n} ${plural(n, "kofa", "kofe", "kofa")}`;
  const animals = (n) => `${n} ${plural(n, "životinja", "životinje", "životinja")}`;
  const rounds = (n) => `${n} ${plural(n, "krug", "kruga", "krugova")}`;
  const outcomes = (n) => `${n} ${plural(n, "ishod", "ishoda", "ishoda")}`;
  const MAX_ROUNDS = 9;

  // ---------- račun ----------
  const roundsOf = ({ die, test }) => Math.floor(test / die);
  function pigsOf({ n, die, test }) { const b = roundsOf({ die, test }) + 1; let p = 0; while (b ** p < n) p++; return p; }
  /** Cifre broja kofe u osnovi b; prva pripada životinji 1. */
  const digits = (x, b, p) => range(p).map((i) => Math.floor(x / b ** (p - 1 - i)) % b);
  /**
   * Prirodni logaritam, zaokružen na najbliži f64. Math.log ovde ne sme: za neke brojeve
   * se poslednji bit razlikuje od onog u Rustu, pa bi slika pokazala drugu grešku.
   */
  function ln(n) {
    const BITS = 120n, one = 1n << BITS;
    const atanh = (num, den) => { let term = (one * num) / den, sum = 0n; for (let k = 1n; term; k += 2n) { sum += term / k; term = (term * num * num) / (den * den); } return sum; };
    const k = BigInt(n.toString(2).length - 1), p = 1n << k, x = BigInt(n);
    return Number(2n * atanh(x - p, x + p) + 2n * k * atanh(1n, 3n)) / 2 ** 120;
  }
  const choose = (n, k) => range(k).reduce((c, i) => (c * (n - i)) / (i + 1), 1);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });

  // ---------- 0. zadatak ----------
  const C = 28, X0 = 80, ROW = 26;
  /** Kolone koje staju na sliku; null je preskočen deo. */
  function columns(n, poison) {
    if (n <= 24) return range(n);
    const near = range(n).filter((b) => b < 6 || b >= n - 3 || Math.abs(b - poison) <= 4), out = [];
    near.forEach((b, i) => { if (i && near[i - 1] !== b - 1) out.push(null); out.push(b); });
    return out;
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ishod je broj kofe, zapisan ciframa", height: 440,
    lead: "Tačno jedna kofa je otrovna, a otrov deluje tek posle zadatog vremena. Traži se <b>najmanji broj životinja</b> sa kojim se otrovna kofa nađe sigurno, ma koja bila, pre isteka vremena.",
    frames({ n, die, test, poison }) {
      const R = roundsOf({ die, test }), b = R + 1, P = pigsOf({ n, die, test }), code_ = digits(poison, b, P), rest = test - R * die, f = [];
      f.push({ step: "start", alive: n, say: `${n === 1 ? "Postoji samo jedna kofa, i ona je otrovna" : `Ima ${buckets(n)}, i tačno jedna je otrovna`}. Uzorak ubija posle ${die} min, a za sve ima ${test} min. To je ${rounds(R)}${rest ? `: ostatak od ${rest} min je prekratak da pokaže bilo šta` : ""}.` });
      if (P === 0) {
        f.push({ step: "none", alive: n, answer: 0, say: "Nema šta da se traži: otrovna je jedina kofa. Odgovor je <b>0</b>." });
        return f;
      }
      f.push({ step: "one", alive: n, say: `Šta može da se vidi na jednoj životinji? Ugine u nekom od krugova, ili preživi. To je ${R} + 1 = ${outcomes(b)}. Svakom se dodeli cifra: broj kruga, a <b>0 za preživelu</b>.` });
      f.push({ step: "limit", alive: n, say: `Životinje daju ishode nezavisno, pa se brojevi množe. ${P === 1 ? `Jedna daje ${b}, što je bar ${n}. Nijedna daje samo jedan ishod, a to nije dovoljno.` : `${animals(P)}: ${b}<sup>${P}</sup> = ${b ** P}, što je bar ${n}. Sa jednom manje je ${b ** (P - 1)}, manje od broja kofa. Tada bi dve kofe imale isti ishod, i ne bi se znalo koja je.`} Manje od ${P} dakle <b>ne može</b>. Ostaje da se vidi da ${P} može.` });
      f.push({ step: "plan", alive: n, say: `Brojevi kofa od 0 do ${n - 1} se zapišu u osnovi ${b}, sa ${P} ${plural(P, "cifrom", "cifre", "cifara")}. Kolona ispod kofe je njen zapis, a red pripada jednoj životinji. Cifra kaže <b>u kom krugu ta životinja pije</b> iz te kofe, a 0 znači nikad.` });
      for (let r = 1; r <= R; r++) {
        const alive = range(n).filter((x) => digits(x, b, P).every((d, i) => (code_[i] && code_[i] <= r ? d === code_[i] : d === 0 || d > r))).length;
        const dead = range(P).filter((i) => code_[i] === r).map((i) => i + 1), some = dead.length > 0;
        const who = dead.length === 1 ? `ugine životinja ${dead[0]}` : `uginu životinje ${dead.slice(0, -1).join(", ")} i ${dead.at(-1)}`;
        const up = (t) => (r === 1 ? t[0].toUpperCase() + t.slice(1) : t);
        f.push({ step: "round", r, alive, say: `Krug ${r}: ${r === 1 ? `svaka životinja pije iz svih kofa kojima u njenom redu piše ${r}, pa se čeka ${die} min. ` : ""}${some ? `${up(who)}. ${dead.length === 1 ? "Njena cifra je" : "Njihove cifre su"} ${r}` : `${up("ne ugine")} nijedna, pa otpadaju kofe koje negde imaju cifru ${r}`}. ${alive === 1 ? "Ostala je jedna kofa." : `Mogućih kofa je još ${alive}.`}` });
      }
      const zero = code_.filter((d) => d === 0).length;
      f.push({ step: "read", alive: 1, answer: P, say: `${zero ? `${zero === P ? (P === 1 ? "Životinja je preživela, pa je njena cifra 0" : "Sve su preživele, pa su sve cifre 0") : `Ko je preživeo, ima cifru 0`}. ` : ""}Ishod se pročita odozgo nadole: ${code(code_.join(" "))} u osnovi ${b}, a to je ${P > 1 ? `${code_.map((d, i) => `${d} · ${b ** (P - 1 - i)}`).join(" + ")} = ` : "kofa "}<b>${poison}</b>. Isto bi radilo za svaku drugu kofu, jer su svi zapisi različiti. Odgovor je <b>${P}</b>.` });
      return f;
    },
    draw(f, { n, die, test, poison }) {
      const R = roundsOf({ die, test }), b = R + 1, P = pigsOf({ n, die, test }), mine = digits(poison, b, P), cols = columns(n, poison), m = [];
      const x = (k) => X0 + k * C, done = f.step === "read" ? R : f.step === "round" ? f.r : 0;
      const inPlay = (v) => digits(v, b, P).every((d, i) => (mine[i] && mine[i] <= done ? d === mine[i] : d === 0 || d > done));
      m.push(label("bl", 8, 44, "kofa"));
      cols.forEach((v, k) => m.push(v == null ? label("gap" + k, x(k) + 12, 44, "…", { anchor: "middle" }) : mark.cell("b" + v, x(k), 28, C - 3, 24, v, { size: 11, state: f.step === "none" || (f.step === "read" && v === poison) ? "found" : !inPlay(v) ? "dim" : done ? "active" : "idle" })));
      if (f.step === "one") {
        const w = 68, x0 = (W - b * w) / 2;
        m.push(center("t1", 120, "jedna životinja"));
        range(b).forEach((d) => m.push(mark.cell("o" + d, x0 + d * w, 140, w - 6, 44, d === R ? 0 : d + 1, { size: 20, state: d === R ? "found" : "compare", sub: d === R ? "preživi" : `krug ${d + 1}` })));
        m.push(center("t2", 250, `različitih ishoda: ${b}`));
      }
      if (f.step === "limit") {
        const w = 150, from = Math.max(0, P - 1), y = 130;
        [from, P].forEach((p, i) => m.push(label("pl" + i, W / 2 - w - 10 + i * (w + 20), y - 8, animals(p)), mark.cell("p" + i, W / 2 - w - 10 + i * (w + 20), y, w, 50, b ** p, { size: 22, state: i ? "found" : "compare" })));
        m.push(center("t2", 230, `${b ** from} < ${n} ≤ ${b ** P}`), label("t3", W / 2, 260, "broj ishoda mora da stigne broj kofa", { anchor: "middle" }));
      }
      if (["plan", "round", "read"].includes(f.step)) {
        m.push(label("ol", 40, 76, "ishod", { size: 12 }));
        range(P).forEach((i) => {
          const y = 84 + i * ROW, dead = mine[i] && mine[i] <= done, known = dead || f.step === "read";
          m.push(label("pn" + i, 8, y + 16, `ž${i + 1}`), mark.cell("out" + i, 42, y, 28, ROW - 3, known ? mine[i] : "", { size: 13, state: known ? "found" : "ghost" }));
          cols.forEach((v, k) => {
            if (v == null) return;
            const d = digits(v, b, P)[i], gone = dead && mine[i] < done;
            m.push(mark.cell(`d${i}_${v}`, x(k), y, C - 3, ROW - 3, d, { size: 13, state: f.step === "read" ? (v === poison ? "found" : "dim") : f.step === "round" && d === f.r && !gone ? "compare" : !inPlay(v) || gone ? "dim" : d === 0 ? "idle" : "seen" }));
          });
        });
        const y = 84 + P * ROW + 34;
        m.push(center("t", y, f.step === "plan" ? `osnova ${b}: cifra je broj kruga` : f.step === "round" ? `krug ${f.r} od ${R}` : `${mine.join(" ")} u osnovi ${b} je kofa ${poison}`));
        if (f.step !== "read") m.push(label("c", W / 2, y + 28, `mogućih kofa: ${f.alive}`, { anchor: "middle" }));
      }
      if (f.step === "start") m.push(center("t", 130, `krugova: ${R}`), label("c", W / 2, 160, `${test} min / ${die} min po krugu`, { anchor: "middle" }));
      if (f.step === "none") m.push(center("t", 130, "životinja: 0"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Date su kofe, i u tačno jednoj je otrov. Životinja koja iz nje popije ugine posle tačno ${code("minutes_to_die")} minuta, a do tada se ništa ne primeti. Ispitivanje traje najviše ${code("minutes_to_test")} minuta. Koliko je najmanje životinja potrebno da bi se otrovna kofa sigurno našla?</p>
        <p>Primeri sa LeetCode-a: za 4 kofe, 15 i 15 minuta odgovor je 2; za 4 kofe, 15 i 30 minuta je opet 2.</p>`],
      ["Pravila kruga", `
        <ul><li>Jedna životinja sme u istom krugu da pije iz <b>koliko god</b> kofa, a iz iste kofe sme da pije više životinja.</li>
        <li>Posle toga se čeka da prođe ${code("minutes_to_die")} minuta, i za to vreme se ne daje ništa novo.</li>
        <li>Preživela životinja sme da se koristi ponovo.</li></ul>
        <p>Zato je bitan samo broj celih krugova, ${code("minutes_to_test / minutes_to_die")}. Za 74 minuta i krug od 15 minuta to je 4, isto kao za 60. Započet krug ne stigne da pokaže ništa.</p>
        <p>Pravilo o čekanju nije sitnica. Kad bi smelo da se daje po malo svakog minuta, i minut uginuća bi nešto govorio, pa bi ishoda bilo više.</p>`],
      ["Manje ne može: donja granica", `
        <p>Plan sme da se menja usput, prema onome što se dotad videlo. Ali sve što se videlo zapisano je u konačnom ishodu: za svaku životinju, krug u kom je uginula ili „preživela“. Dve kofe sa istim ishodom bi dovele do potpuno istog toka ispitivanja, i na kraju se ne bi znalo koja je otrovna.</p>
        <p>Zato svaka kofa mora da ima <b>svoj</b> ishod. Sa p životinja i R krugova ih ima najviše (R + 1)<sup>p</sup>, pa mora da važi (R + 1)<sup>p</sup> ≥ n. Isti način zaključivanja je opisan na stranici ${concept("donja-granica-po-ishodima", "Donja granica po broju ishoda")}.</p>`],
      ["Toliko je i dovoljno: raspored po ciframa", `
        <p>Donja granica sama po sebi ne kaže da plan postoji. Ovde postoji, i to za svaki n. Kofe se numerišu od nule, a brojevi zapišu u osnovi R + 1 sa p cifara. Životinja i pije iz kofe u krugu koji kaže i-ta cifra, a za cifru 0 ne pije nikad.</p>
        <p>Neka je otrovna kofa sa ciframa c<sub>1</sub> … c<sub>p</sub>. Životinja i iz nje pije samo u krugu c<sub>i</sub>, i tačno tada ugine; ako je c<sub>i</sub> nula, preživi. Ishod je dakle baš zapis te kofe. Zapisi su različiti, pa se kofa pročita bez greške.</p>`],
      ["Zašto uvek „bar“, a ne „tačno“", `
        <p>Broj ishoda skače: 1, 5, 25, 125, 625… Za 126 kofa tri životinje nisu dovoljne, a četiri razlikuju čak 625. Višak zapisa prosto ostane neiskorišćen. Zato se traži prvi stepen koji <b>stigne ili pređe</b> broj kofa.</p>`],
      ["Ograničenja i krajnji slučajevi", `
        <ul><li>Kofa ima od 1 do 1.000, a važi 1 ≤ ${code("minutes_to_die")} ≤ ${code("minutes_to_test")} ≤ 100. Krugova je zato od 1 do 100.</li>
        <li><b>Jedna kofa:</b> odgovor je 0, jer nema šta da se traži.</li>
        <li><b>Jedan krug:</b> ishoda su dva, pa je zapis binaran. Za 1.000 kofa treba 10 životinja.</li>
        <li><b>Sto krugova:</b> 101 ishod, pa su za 1.000 kofa dovoljne dve životinje.</li></ul>`],
    ],
  };

  // ---------- 1. logaritam ----------
  const logarithm = {
    id: "logaritam", tab: "1. Logaritam", name: "Logaritam", file: "logarithm", technique: ["Information-theoretic lower bound"], title: "Koji stepen daje n, i zamka na kraju", height: 380,
    time: "O(1)", space: "O(1)",
    lead: "Traži se najmanji ceo p za koji je (R + 1)<sup>p</sup> bar n. To je logaritam od n za osnovu R + 1, zaokružen naviše. Računa se u decimalnim brojevima, i baš tu čeka greška.",
    pro: "Jedan izraz, bez petlje, i ne zavisi od veličine brojeva", con: "Bez popravke greši na tačnim stepenima; u merenju sporiji od množenja",
    why: [["Prednost", "Formula se vidi odmah: koliko cifara ima n u osnovi R + 1."], ["Mana", "Ispravnost zavisi od poslednjeg bita funkcije ln, a on nije isti na svakom računaru."]],
    frames({ n, die, test }) {
      const R = roundsOf({ die, test }), b = R + 1, P = pigsOf({ n, die, test }), q = ln(n) / ln(b), naive = Math.ceil(q), bad = naive !== P, f = [];
      f.push({ step: 0, hl: ["let outcomes = f64::from(rounds + 1);"], say: `Celih krugova u ${test} min je ${R}, pa jedna životinja ima ${outcomes(b)}. Traži se x za koje je ${b}<sup>x</sup> = ${n}, a odgovor je prvi ceo broj koji nije manji od x.` });
      f.push({ step: 1, hl: ["let power = f64::from(buckets).ln() / outcomes.ln();"], say: `Logaritam za osnovu ${b} je količnik dva prirodna logaritma. ${n === 1 ? `Logaritam od 1 je tačno 0, a ln ${b} je zaokružen.` : `Oba imaju beskonačno decimala, a ${code("f64")} čuva oko 16 cifara. Zato su oba <b>malo netačna</b>.`}` });
      f.push({ step: 2, hl: ["let power = f64::from(buckets).ln() / outcomes.ln();"], say: `Količnik je ${code(q)}.${b ** P === n ? ` Tačna vrednost je ceo broj, ${P}, jer je ${b}<sup>${P}</sup> = ${n}. ${n === 1 ? "Ovde greške nema." : q === P ? "Ovde se greške slučajno ponište." : q > P ? "Greška je vidljiva tek na poslednjoj cifri, ali je broj sada <b>iznad</b> celog." : "Greška je na poslednjoj cifri, ovde srećom naniže."}` : ` Nije ceo broj, jer ${n} nije stepen broja ${b}.`}` });
      f.push({ step: 3, naive, bad, hl: ["pub fn poor_pigs"], say: bad ? `Kad bi se odmah pozvalo ${code("ceil")}, dobilo bi se <b>${naive}</b>, jedna životinja previše. Od dozvoljenih 100.000 parova (broj kofa, broj krugova) na računaru sa merenja ovako padnu samo dva, 125 kofa u osnovi 5 i 216 u osnovi 6. Upravo zato greška lako prođe neprimećeno.` : `${code("ceil")} bi ovde i bez popravke dao ${naive}, što je tačno. Za 125 kofa i četiri kruga bi dao 4 umesto 3.` });
      f.push({ step: 4, naive, bad, hl: ["(power - 1e-9).ceil() as i32"], say: `Popravka: pre zaokruživanja se oduzme milijarditi deo. Greška u računu je oko milion puta manja od toga, pa ceo broj više ne beži naviše. Pravi razlomci su iznad celog broja bar za 0,0003, pa oni ostaju iznad njega.` });
      f.push({ step: 5, naive, bad, answer: P, hl: ["(power - 1e-9).ceil() as i32"], say: `Zaokruženo naviše je <b>${P}</b>. Provera: ${P ? `${b}<sup>${P}</sup> = ${b ** P} ≥ ${n}, a ${b}<sup>${P - 1}</sup> = ${b ** (P - 1)} < ${n}` : `${b}<sup>0</sup> = 1 ≥ 1`}.` });
      return f;
    },
    draw(f, { n, die, test }) {
      const b = roundsOf({ die, test }) + 1, P = pigsOf({ n, die, test }), q = ln(n) / ln(b), m = [center("eq", 34, `${b}^x = ${n}`, { size: 22 })];
      const box = (key, x, y, w, name, v, state) => m.push(label(key + "l", x, y - 8, name), mark.cell(key, x, y, w, 42, v, { size: 17, state }));
      if (f.step >= 1) { box("a", 90, 72, 270, `ln ${n}`, String(ln(n)), f.step === 1 ? "active" : "seen"); box("b", 400, 72, 270, `ln ${b}`, String(ln(b)), f.step === 1 ? "active" : "seen"); }
      if (f.step >= 2) box("q", 215, 152, 330, "količnik", String(q), f.step === 2 ? "active" : "seen");
      if (f.step >= 3) box("n", 90, 232, 270, "odmah ceil", String(f.naive), f.bad ? "compare" : "seen");
      if (f.step >= 4) box("c", 400, 232, 270, "količnik − 0,000000001", String(q - 1e-9), f.step === 4 ? "active" : "seen");
      if (f.step >= 5) box("r", 400, 312, 270, "pa ceil", String(P), "found");
      if (f.step >= 3 && f.bad) m.push(label("bad", 90, 300, `pogrešno: treba ${P}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Broj ishoda je stepen, a pitanje je koji. Obrnuta radnja od stepenovanja je logaritam: p je najmanji ceo broj koji nije manji od log<sub>R+1</sub> n. Biblioteka ima prirodni logaritam, pa se osnova menja deljenjem: log<sub>b</sub> n = ln n / ln b.</p>`],
      ["Zašto greši baš na tačnim stepenima", `
        <p>Zaokruživanje naviše ima skok na svakom celom broju. Za 3,2 je svejedno da li je račun dao 3,1999 ili 3,2001, jer je odgovor 4. Za tačno 3 nije: 3 ostaje 3, a ${code("3.0000000000000004")} postaje 4. Celi količnici su mogući samo kad je n stepen broja ishoda, pa je tamo i jedina opasnost.</p>`],
      ["Koliko često", `
        <p>Provereni su svi dozvoljeni ulazi: 1.000 brojeva kofa puta 100 mogućih brojeva krugova. Bez popravke, na računaru na kom su rađena merenja:</p>
        <table><thead><tr><th>oblik</th><th>pogrešnih od 100.000</th><th>gde</th></tr></thead><tbody>
        <tr><td><code>n.ln() / b.ln()</code>, i <code>n.log(b)</code></td><td>2</td><td>125 u osnovi 5, 216 u osnovi 6</td></tr>
        <tr><td><code>n.log2() / b.log2()</code></td><td>1</td><td>243 u osnovi 3</td></tr>
        <tr><td><code>n.log10() / b.log10()</code></td><td>1</td><td>512 u osnovi 8</td></tr></tbody></table>
        <p>Zamena jednog logaritma drugim dakle samo premesti grešku. Dokumentacija Rusta uz to kaže da preciznost ovih funkcija zavisi od računara i verzije. U JavaScript-u, sa <code>Math.log</code> iz V8, isti izraz pogreši na više mesta nego ovde, na primer već za 9 u osnovi 3.</p>`],
      ["Zašto je popravka dovoljna", `
        <p>Oduzima se 10<sup>−9</sup>. Dve stvari moraju da važe:</p>
        <ul><li><b>Veće je od greške računa.</b> Količnik je najviše 10, i greška mu je reda 10<sup>−15</sup>.</li>
        <li><b>Manje je od pravog razlomka.</b> Najbliže iznad celog broja je n = (R + 1)<sup>p</sup> + 1. Za sve dozvoljene ulaze je taj razmak bar 0,0003.</li></ul>
        <p>Druga tačka zavisi od granice n ≤ 1.000. Za milijardu kofa bi razmak bio reda 10<sup>−10</sup>, i ista popravka bi počela da kvari tačne odgovore.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: dva logaritma i jedno deljenje. To ne znači i brzo: svaki logaritam je niz množenja u biblioteci. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("f64", "f64::from")} postoji za <code>i32</code>, jer svaki takav broj staje tačno.</li>
        <li>Za jednu kofu je ln 1 = 0, pa se dobije −10<sup>−9</sup>, a <code>ceil</code> od toga je −0. Kad se prevede u <code>i32</code>, postane obična nula.</li>
        <li>Krugovi se računaju celobrojnim deljenjem <b>pre</b> prelaska u <code>f64</code>. Decimalno 74 / 15 bi dalo 4,93 kruga i pogrešan broj ishoda.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela", name: "Tabela po krugovima", file: "table", technique: ["Dynamic programming"], title: "Koliko kofa može, krug po krug", height: 470,
    time: "O(R · log² n)", space: "O(R log n)",
    lead: "Obrnuto pitanje: koliko najviše kofa može da se razlikuje sa p životinja i r krugova? Prvi krug podeli kofe prema tome ko je uginuo, a svaku grupu dalje ispituju preživeli, u krugu manje.",
    pro: "Ne traži zapažanje o ciframa, i radi i kad se pravila promene", con: "Mnogo više računa za broj koji je ovde običan stepen",
    why: [["Prednost", "Isti postupak rešava i verzije u kojima gotove formule nema."], ["Mana", "Ovde formula postoji, pa je tabela samo duži put do nje."]],
    frames({ n, die, test }) {
      const R = roundsOf({ die, test }), P = pigsOf({ n, die, test }), f = [];
      const val = (p, r) => (r + 1) ** p;
      f.push({ p: 0, r: R, hl: ["let mut most = vec![vec![1_i64; rounds + 1]];"], say: `Red je broj životinja, a kolona broj krugova. Bez životinja se ništa ne može saznati, pa je svuda 1: razlikuje se jedna jedina kofa.` });
      for (let p = 1; p <= P; p++) for (let r = 1; r <= R; r++) {
        const parts = range(p + 1).map((d) => [choose(p, d), val(p - d, r - 1)]);
        const sum = parts.map(([c, v]) => `${c} · ${v}`).join(" + ");
        f.push({ p, r, sum: `${sum} = ${val(p, r)}`, hl: ["total += ways * most[pigs - dead][left - 1];"], say: p === 1 && r === 1 ? `Jedna životinja, jedan krug. Ako preživi, ostaje ${val(1, 0)} kofa iz koje nije pila; ako ugine, ${val(0, 0)} iz koje jeste. Ukupno <b>${val(1, 1)}</b>.`
          : p === 1 ? `Jedna životinja, ${rounds(r)}. Preživi li prvi, ${plural(r - 1, "ostaje", "ostaju", "ostaje")} joj ${rounds(r - 1)}, dakle ${val(1, r - 1)}. Ugine li, dodaje se još jedna kofa. Ukupno ${val(1, r)}.`
          : r === 1 ? `${animals(p)}, jedan krug. Svaki skup uginulih pokazuje jednu kofu, a skupova je 2<sup>${p}</sup> = <b>${val(p, 1)}</b>. Po broju uginulih: ${range(p + 1).map((d) => choose(p, d)).join(" + ")}.`
          : `${animals(p)}, ${rounds(r)}. Redom za 0, 1, 2… uginulih u prvom krugu: broj načina puta ono što preživeli mogu u ${plural(r - 1, "preostalom krugu", `preostala ${r - 1} kruga`, `preostalih ${r - 1} krugova`)}. Zbir je ${val(p, r)}.` });
      }
      f.push({ p: P, r: R, done: true, answer: P, hl: ["(most.len() - 1) as i32"], say: P ? `Poslednja kolona, za ${rounds(R)}, prvi put stiže ${n} u redu ${P}: ${val(P, R)} ≥ ${n}. Odgovor je <b>${P}</b>. U svakom polju je ispalo baš (r + 1)<sup>p</sup>, a cifre nigde nisu pomenute.` : "Jedna kofa je pokrivena već u redu 0. Odgovor je <b>0</b>." });
      return f;
    },
    draw(f, { n, die, test }) {
      const R = roundsOf({ die, test }), CW = 58, x0 = 150 + (W - 170 - (R + 1) * CW) / 2, m = [label("h", x0, 22, "krugova")];
      range(R + 1).forEach((r) => m.push(label("c" + r, x0 + r * CW + 27, 42, r, { anchor: "middle" })));
      range(f.p + 1).forEach((p) => {
        m.push(label("r" + p, x0 - 110, 50 + p * 32 + 19, animals(p)));
        range(R + 1).forEach((r) => {
          const known = p < f.p || r <= f.r, on = p === f.p && r === f.r, src = f.p > 0 && !f.done && r === f.r - 1;
          m.push(mark.cell(`v${p}_${r}`, x0 + r * CW, 50 + p * 32, CW - 4, 28, known ? (r + 1) ** p : "", { size: 14, state: !known ? "ghost" : f.done ? (on ? "found" : "seen") : on && f.p ? "active" : src ? "compare" : "seen" }));
        });
      });
      const y = 50 + (f.p + 1) * 32 + 28;
      if (f.sum) m.push(label("s", W / 2, y, f.sum, { anchor: "middle", size: f.p > 7 ? 11 : 14 }));
      else m.push(center("s", y, f.done ? `${(R + 1) ** f.p} ≥ ${n}` : `treba bar ${n}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto „koliko životinja za n kofa“ računa se obrnuto: <b>najviše kofa za p životinja i r krugova</b>. Kad se ta tabela ima, odgovor je prvi red koji u poslednjoj koloni stigne n. Isto obrtanje pitanja pomaže i u zadacima gde se predmeti kvare pri proveri.</p>`],
      ["Odakle zbir", `
        <p>Posle prvog kruga se vidi samo jedno: <b>koje</b> su životinje uginule. Svaki skup uginulih odgovara jednoj grupi kofa, onima iz kojih su pile baš one. Ako ih je uginulo d, grupu dalje ispituje p − d preživelih, u r − 1 krugova, pa ona sme da ima najviše <code>most[p − d][r − 1]</code> kofa. Takvih grupa ima ${concept("binomni-koeficijenti", "C(p, d)")}:</p>
        <p><b>most[p][r] = Σ C(p, d) · most[p − d][r − 1]</b>, za d od 0 do p.</p>`],
      ["Zašto je to i granica i plan", `
        <p>Grupe se ne preklapaju i svaka je najveća moguća, pa zbir ne može da se premaši, ni sa planom koji se menja usput. A dostiže se: prvi krug se rasporedi tako da grupe budu baš te veličine, pa se u svakoj ponovi isto. Ovo je drugi dokaz istog rezultata, bez ijedne cifre.</p>`],
      ["Zašto izlazi stepen", `
        <p>Ako je most[p − d][r − 1] = r<sup>p − d</sup>, zbir je Σ C(p, d) · r<sup>p − d</sup> · 1<sup>d</sup>. To je po binomnoj formuli (r + 1)<sup>p</sup>. Za p = 0 ili r = 0 je 1, pa važi za celu tabelu.</p>`],
      ["Kad se pravila promene", `
        <p>Ovde je prava vrednost ovog rešenja. Neka je, na primer, zabranjeno da u jednom krugu ugine više od jedne životinje. Tada u zbiru ostanu samo prva dva člana: most[p][r − 1] + p · most[p − 1][r − 1]. Tri životinje i četiri kruga više ne razlikuju 125 kofa, nego 73. Stepen tu više ne važi, a u programu se promeni jedna granica petlje.</p>`],
      ["Složenost", `
        <p>R je broj krugova. Životinja ima najviše log₂ n, dakle deset za hiljadu kofa. Redova je toliko, kolona R + 1, a svako polje sabira do p + 1 članova. <b>Vreme, O(R · log² n)</b>, <b>memorija, O(R log n)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Red se prvo doda u tabelu, pa popunjava. Tako i slučaj „niko nije uginuo“, koji čita isti red, ide kroz isti izraz.</li>
        <li>Binomni koeficijent se dobija iz prethodnog, množenjem pa deljenjem. Deljenje je uvek bez ostatka, ali samo tim redom.</li>
        <li>Sve je u <code>i64</code>. Svaki red kreće tek kad prethodni nije stigao n, pa nijedna vrednost ne pređe n · (R + 1).</li></ul>`],
    ],
  };

  // ---------- 3. množenje ----------
  const multiply = {
    id: "mnozenje", tab: "3. Množenje", name: "Množenje u petlji", file: "multiply", best: true, technique: ["Information-theoretic lower bound"], title: "Dodaj životinju dok ishoda ne bude dovoljno", height: 300,
    time: "O(log n)", space: "O(1)",
    lead: "Bez životinja postoji jedan ishod. Svaka nova pomnoži broj ishoda sa R + 1. Broji se koliko puta mora da se množi dok proizvod ne stigne broj kofa.",
    pro: "Samo celi brojevi, pa zaokruživanja nema; u merenju najbrže od tri", con: "Traži zapažanje da je broj ishoda jedino što je važno",
    why: [["Zašto je izabrano", "Tačno je bez ikakve popravke, najkraće je i u merenju najbrže."], ["Broj koraka", "Najviše deset, i to samo kad postoji jedan jedini krug."]],
    frames({ n, die, test }) {
      const R = roundsOf({ die, test }), b = R + 1, P = pigsOf({ n, die, test }), rest = test - R * die, f = [];
      f.push({ p: -1, hl: ["let rounds = minutes_to_test / minutes_to_die;"], say: `${test} / ${die} = ${rounds(R)}.${rest ? ` Celobrojno deljenje odbaci ostatak od ${rest} min, a tako i treba: započet krug ne pokaže ništa.` : ""}` });
      f.push({ p: 0, hl: ["let mut told_apart = 1_i64;"], say: `Jedna životinja ima ${b} mogućih ishoda: ugine u jednom od krugova, ili preživi. Bez ijedne postoji samo jedan ishod, pa se kreće od 1.` });
      for (let p = 1; p <= P; p++) {
        const now = b ** p;
        f.push({ p, hl: ["told_apart *= outcomes;", "pigs += 1;"], say: p === 1 ? `1 < ${n}, pa treba životinja. Ishoda je sada ${now}.` : p === 2 ? `${b} < ${n}, pa treba još jedna. Uz svaki od ${b} starih ishoda ide svaki od ${b} novih: ${b} · ${b} = ${now}.` : `${b ** (p - 1)} < ${n}, pa opet · ${b}: ${now}.` });
      }
      f.push({ p: P, done: true, answer: P, hl: ["while told_apart < i64::from(buckets) {"], say: `${b ** P} ${b ** P === n ? "=" : ">"} ${n}, i petlja staje.${b ** P === n && n > 1 ? " Tačan stepen ovde nije poseban slučaj: porede se celi brojevi, bez zaokruživanja." : ""} Odgovor je <b>${P}</b>.` });
      return f;
    },
    draw(f, { n, die, test }) {
      const b = roundsOf({ die, test }) + 1, P = pigsOf({ n, die, test }), CW = 64, x0 = (W - (P + 1) * CW) / 2, m = [label("h", W / 2, 34, f.p < 0 ? `ukupno ${test} min, krug ${die} min` : `ishoda po životinji: ${b}, kofa: ${n}`, { anchor: "middle", size: 16 })];
      range(P + 1).forEach((p) => {
        m.push(mark.cell("v" + p, x0 + p * CW, 110, CW - 6, 46, p <= f.p ? b ** p : "", { size: 17, state: p > f.p ? "ghost" : f.done && p === P ? "found" : p === f.p ? "active" : "seen", sub: String(p) }));
        if (p && p <= f.p) m.push(mark.arc("a" + p, x0 + (p - 1) * CW + 29, x0 + p * CW + 29, 104, { lift: 22, state: p === f.p ? "active" : "dim" }));
      });
      m.push(label("l", W / 2, 204, "broj životinja", { anchor: "middle" }));
      m.push(center("t", 250, f.p < 0 ? `krugova: ${b - 1}` : `${b ** f.p} ${b ** f.p < n ? "< " + n + ", nije dovoljno" : "≥ " + n + ", dovoljno je"}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Scena „Zadatak“ pokazuje da je odgovor najmanji p za koji je (R + 1)<sup>p</sup> ≥ n. To se i napiše: kreni od 1, množi, broji. Ne treba ni logaritam, ni raspored kofa.</p>`],
      ["Zašto je tačno", `
        <p>Pre svake provere je <code>told_apart</code> tačno (R + 1)<sup>pigs</sup>. Petlja staje na prvom stepenu koji nije manji od n. Prethodni je bio manji, inače bi stala ranije. Dakle je <code>pigs</code> najmanji broj koji ispunjava uslov, a uslov je i potreban i dovoljan.</p>`],
      ["Zašto se uvek završi", `
        <p>Zadatak garantuje da je ispitivanje bar toliko dugo koliko i jedan krug. Zato je R bar 1, a množi se bar sa 2. Da je dozvoljeno R = 0, množilo bi se sa 1 i petlja se nikad ne bi završila. U programu bez te garancije taj slučaj mora da se proveri pre petlje.</p>`],
      ["Krajnji slučajevi bez posebnog koda", `
        <ul><li><b>Jedna kofa:</b> 1 < 1 nije tačno, petlja se ne izvrši, odgovor je 0.</li>
        <li><b>Tačan stepen:</b> 125 < 125 nije tačno, pa se ne doda četvrta životinja.</li>
        <li><b>Trajanje koje nije deljivo:</b> celobrojno deljenje ga reši samo.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>, sa osnovom R + 1. Za 1.000 kofa je to deset množenja kad je krug jedan, i samo dva kad ih je sto. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Proizvod je u ${concept("i64-from", "i64")}. Za ova ograničenja bi i <code>i32</code> bio dovoljan, jer je najveći mogući proizvod 29.791, dakle 31³. Širi tip čuva isti kod kad kofa bude mnogo više.</li>
        <li>Isto u biblioteci daje <code>(buckets - 1).ilog(outcomes) + 1</code>, uz poseban slučaj za jednu kofu. To je broj cifara poslednje kofe. Srodna metoda za osnovu 2 je na stranici ${concept("leading-zeros-i-ilog2", "leading_zeros i ilog2")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 458, title: "Poor Pigs", difficulty: "Teško", url: "https://leetcode.com/problems/poor-pigs/",
    meta: {
      date: "2026-12-30",
      card: "prva-promena-odgovora",
      summary: "Najmanji broj životinja sa kojim se za zadato vreme nađe jedna otrovna kofa.",
      topics: ["Math", "Binomial coefficients"],
      techniques: ["Information-theoretic lower bound", "Dynamic programming"],
      structures: ["Vec"],
      rust: ["f64", "i64::from"],
    },
    input: {
      fields: [{ id: "n", label: "kofa", size: 5 }, { id: "die", label: "min do smrti", size: 4 }, { id: "test", label: "min ukupno", size: 4 }, { id: "poison", label: "otrovna (za prikaz)", size: 5 }],
      presets: [
        { label: "Zamka: 125 kofa, tačan stepen", values: { n: "125", die: "15", test: "60", poison: "77" } },
        { label: "LeetCode 1: jedan krug", values: { n: "4", die: "15", test: "15", poison: "2" } },
        { label: "LeetCode 2: dva kruga", values: { n: "4", die: "15", test: "30", poison: "3" } },
        { label: "Devet kofa, dva kruga", values: { n: "9", die: "10", test: "20", poison: "5" } },
        { label: "Najviše kofa", values: { n: "1000", die: "15", test: "60", poison: "458" } },
        { label: "Najviše kofa, jedan krug", values: { n: "1000", die: "60", test: "100", poison: "613" } },
        { label: "Trajanje nije deljivo", values: { n: "26", die: "15", test: "74", poison: "19" } },
        { label: "Jedna kofa", values: { n: "1", die: "5", test: "20", poison: "0" } },
      ],
      parse(v) {
        const get = (id, name, low, high) => { const t = v[id].trim(); if (!/^\d+$/.test(t) || +t < low || +t > high) throw new Error(`${name}: ceo broj od ${low} do ${high}.`); return Number(t); };
        const n = get("n", "kofa", 1, 1000), die = get("die", "min do smrti", 1, 100), test = get("test", "min ukupno", die, 100), poison = get("poison", "otrovna", 0, n - 1);
        if (Math.floor(test / die) > MAX_ROUNDS) throw new Error(`za prikaz sme da bude najviše ${MAX_ROUNDS} krugova; rešenja rade i za sto.`);
        return { n, die, test, poison };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), R = 1 + r(MAX_ROUNDS), die = 1 + r(Math.floor(100 / R)), test = Math.min(100, R * die + r(die)), n = 1 + r([5, 30, 1000][r(3)]);
        return { n, die, test, poison: r(n) };
      },
      /** Nezavisno od scena: tačan zbir po skupovima uginulih, bez stepena. */
      valid({ n, die, test }, ans) {
        const most = (p, r) => { if (!p || !r) return 1; let sum = 0; for (let d = 0; d <= p; d++) sum += choose(p, d) * most(p - d, r - 1); return sum; };
        const R = Math.floor(test / die);
        return most(ans, R) >= n && (ans === 0 || most(ans - 1, R) < n);
      },
    },
    scenes: [task, logarithm, table, multiply],
    compare: {
      nLabel: "broj kofa",
      layouts: [["random", "slučajna trajanja"], ["one", "jedan krug"], ["hundred", "sto krugova"]],
      benchNote: "Medijana 25 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji broj kofa, od n / 2 do n. Sat se čita oko celog kruga od 4.096 poziva, jer jedan traje desetak nanosekundi. Za jednu kofu je ulaz uvek isti, i odgovor 0.",
      verdictTitle: "Izabrano: množenje u petlji",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v * (v < 100 ? 10 : 1)) / (v < 100 ? 10 : 1))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { random: "slučajna trajanja", one: "jedan krug", hundred: "sto krugova" }, names = { logarithm: "logaritam", table: "tabela" };
        const all = Object.keys(kinds).flatMap((l) => bench[l].map((r) => ({ l, ...r })));
        const loses = all.flatMap((r) => Object.keys(names).filter((k) => r[k] < r.multiply).map((k) => `${names[k]}, ${kinds[r.l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.multiply)}`));
        const ratio = all.map((r) => r.logarithm / r.multiply), a = at("random", 1000), o = at("one", 1000), h = at("hundred", 1000);
        return `<p>Celi brojevi, najviše deset množenja i nijedan poseban slučaj. Za 1.000 kofa mu treba ${t(a.multiply)} sa slučajnim trajanjima, i ${t(o.multiply)} kad je krug samo jedan.</p>
        <ul><li><b>Zašto ne logaritam:</b> na papiru je O(1), a petlja O(log n). U merenju je ipak sporiji na svim veličinama, od ${num(Math.round(Math.min(...ratio) * 10) / 10)} do ${num(Math.round(Math.max(...ratio) * 10) / 10)} puta, jer dva logaritma koštaju više od nekoliko množenja. Uz to je bez popravke netačan za 125 i 216 kofa.</li>
        <li><b>Zašto ne tabela:</b> za 1.000 kofa traje ${t(o.table)} sa jednim krugom i ${t(h.table)} sa sto, prema ${t(o.multiply)} i ${t(h.multiply)}. Ona vredi kad se pravila promene.</li>
        <li><b>Celobrojni logaritam iz biblioteke</b>, <code>ilog</code>, nije posebno rešenje: i on ponavlja množenje. Za 1.000 kofa traje ${t(a.ilog)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."} Pri desetak nanosekundi po pozivu razlika u stvarnom programu nije važna. Važna je tačnost.</li></ul>`;
      },
      article: [
        ["Tri puta do istog broja", `
          <table><thead><tr><th>rešenje</th><th>šta računa</th><th>gde može da pogreši</th></tr></thead><tbody>
          <tr><td>logaritam</td><td>stepen, pa ga zaokruži naviše</td><td>na tačnim stepenima, zbog zaokruživanja</td></tr>
          <tr><td>tabela</td><td>najviše kofa za svaki broj životinja i krugova</td><td>nigde, ali računa mnogo više nego što treba</td></tr>
          <tr><td>množenje</td><td>stepen po stepen, dok ne stigne n</td><td>nigde</td></tr></tbody></table>`],
        ["Čemu služi van zagonetke", `
          <p>Pitanje je praktično kad god je jedna stvar među mnogima neispravna, svaka provera dugo traje, a više provera može da ide uporedo. Na primer: jedan od 1.000 dodataka, zapisa ili podešavanja obara sistem, a jedan pokušaj traje sat vremena.</p>
          <ul><li><b>Provere jedna za drugom:</b> polovljenje, oko 10 provera i 10 sati.</li>
          <li><b>Sve odjednom:</b> proba i sadrži stavke čiji broj ima jedinicu na i-tom bitu. Opet 10 proba, ali svih 10 kreće odmah, i gotovo je za jedan sat. To je ovaj zadatak sa jednim krugom.</li></ul>
          <p>Uslov je da je neispravna <b>tačno jedna</b> i da kvari svaku probu u kojoj se nađe. Ako ih je dve, ishod je spoj oba zapisa i pokaže na treću, sasvim ispravnu stavku. Zato se nađena na kraju proveri i sama. Ako možda nema nijedne, brojevi kreću od 1, pa zapis od samih nula znači „sve je u redu“.</p>`],
        ["Kad su stavke redom, kao verzije programa", `
          <p>Ako se traži <a href="../leetcode_0278_first_bad_version/index.html#zadatak">prva neispravna verzija</a>, proba ne može da izabere bilo koji skup. Verzija broj 700 sadrži sve izmene do nje. Sa k mašina se tada u jednom krugu razlikuje samo k + 1 mogućnost, a ne 2<sup>k</sup>. Broj ishoda je i dalje granica, samo što se ovde ne može dostići: odgovori su uvek „ispravno“ do nekog mesta, pa „neispravno“, i većina zapisa se nikad ne pojavi.</p>`],
        ["Zašto životinja vredi više od jednog bita", `
          <p>Proba koja odgovara sa „da“ ili „ne“ daje dva ishoda. Životinja koja prolazi kroz četiri kruga daje pet, jer se vidi i <b>kada</b> je uginula. Ali daje pet, a ne 2<sup>4</sup> = 16: posle uginuća više ne može da se koristi. Provere koje se ne troše, na primer probni računar koji se posle pada pokrene ponovo, imale bi svih 16.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>ilog</code></b> iz biblioteke: isto množenje, u jednom redu, uz poseban slučaj za jednu kofu.</li>
          <li><b>Binarna pretraga po broju životinja.</b> Mogućih odgovora je najviše deset, pa se nema šta uštedeti.</li>
          <li><b>Potraga za samim rasporedom.</b> Zadatak traži samo broj. Raspored je opisan u sceni „Zadatak“, a u testovima se odigra za svaku otrovnu kofu.</li>
          <li><b>Više otrovnih kofa.</b> Tada zapis po ciframa ne važi, i to je mnogo teža oblast, grupno testiranje.</li></ul>`],
      ],
    },
  });
})();
