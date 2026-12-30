// Repeated Substring Pattern: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  // ---------- račun ----------
  /** Prvo mesto na kom se tekst pomeren za len razlikuje od sebe; null kad se poklapa. */
  const clash = (s, len) => { for (let i = 0; i + len < s.length; i++) if (s[i] !== s[i + len]) return i; return null; };
  const partOf = (s) => range(s.length).slice(1).find((len) => s.length % len === 0 && clash(s, len) == null) ?? null;
  const divisorsOf = (n) => range(n).slice(1).filter((d) => n % d === 0);
  function bordersOf(s) {
    const b = [0];
    for (let i = 1, len = 0; i < s.length; i++) { while (len && s[i] !== s[len]) len = b[len - 1]; if (s[i] === s[len]) len++; b[i] = len; }
    return b;
  }

  // ---------- crtanje ----------
  const C = 36, S = 33;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });
  const row = (key, x, y, text, state, o = () => ({})) => [...text].map((c, i) => mark.cell(key + i, x + i * C, y, S, S, c, { size: 17, state: state(i), ...o(i) }));
  /** Tekst i njegova kopija, pomerena za len mesta udesno. */
  function shifted(s, len, y) {
    const n = s.length, bad = clash(s, len), x = (W - (n + len) * C) / 2;
    const state = (i) => (i < 0 || i >= n - len ? "dim" : bad == null ? "found" : i < bad ? "seen" : i === bad ? "compare" : "idle");
    return [label("al", x, y - 8, "tekst"), ...row("s", x, y, s, (i) => state(i - len)), label("bl", x + len * C, y + 84, `isti tekst, pomeren za ${len}`), ...row("t", x + len * C, y + 36, s, state)];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tekst koji se poklapa sam sa sobom", height: 300,
    lead: "Da li je ceo tekst jedan njegov deo, ponovljen <b>dva ili više puta</b>? Odgovor je da ili ne, a sam deo ne mora da se vrati.",
    frames({ s }) {
      const n = s.length, part = partOf(s), divs = divisorsOf(n), b = bordersOf(s)[n - 1], period = n - b, f = [];
      f.push({ step: "text", say: `Tekst ima ${letters(n)}. Može li da se iseče na jednake komade, bez ostatka, tako da svi budu isti?` });
      if (n === 1) {
        f.push({ step: "end", answer: false, say: "Jedini komad bi bio ceo tekst, uzet jednom. To se ne računa, pa je odgovor <b>ne</b>." });
        return f;
      }
      f.push({ step: "divs", divs, say: `Komadi su jednake dužine, pa ona mora da <b>deli ${n}</b>. ${divs.length === 1 ? `Broj ${n} je prost, i ostaje samo dužina 1: sva slova bi morala da budu ista.` : `Dolaze u obzir ${divs.join(", ")}. Sve ostale dužine otpadaju bez gledanja slova.`}` });
      if (part) {
        f.push({ step: "cut", part, say: `Dužina ${part} radi: ${code(s.slice(0, part))} ponovljeno ${times(n / part)}.${part > 1 ? " Kraćeg takvog dela nema." : ""}` });
        f.push({ step: "shift", len: part, say: `Isto to, bez sečenja: pomeri tekst za ${places(part)}, i stavi ga ispod sebe. <b>Svako slovo se poklopi</b> sa onim iznad, jer je isto mesto u susednom komadu. Na ovome stoje sva rešenja.` });
      } else if (period <= n / 2) {
        f.push({ step: "shift", len: period, say: `Pomeren za ${places(period)}, tekst se poklapa sam sa sobom. Izgleda kao ponavljanje dela ${code(s.slice(0, period))}.` });
        f.push({ step: "cut", part: period, say: `Ali ${period} ne deli ${n}: na kraju ostane ${code(s.slice(n - (n % period)))}, nepotpun komad. <b>Poklapanje nije dovoljno</b>, dužina mora i da deli n.` });
      } else f.push({ step: "shift", len: divs.at(-1), say: `Pomeren za ${places(divs.at(-1))}, tekst se ne poklapa sam sa sobom. ${divs.length > 1 ? "Isto je i za ostale dužine sa spiska." : "Druge dužine na spisku nema."}` });
      f.push({ step: "end", part, answer: part != null, say: part ? `Odgovor je <b>da</b>. Tekst se može dobiti od dela ${code(s.slice(0, part))}.` : "Nijedna dužina koja deli n ne radi. Odgovor je <b>ne</b>." });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, x = (W - n * C) / 2, m = [];
      if (f.step === "shift") return [...shifted(s, f.len, 70), center("c", 230, clash(s, f.len) == null ? "sve ispod i iznad je isto" : "slova se razlikuju")];
      const cut = f.step === "cut" ? f.part : f.step === "end" ? f.part : null, full = cut ? n - (n % cut) : n;
      m.push(label("al", x, 62, "tekst"), ...row("s", x, 70, s, (i) => (f.step === "end" ? (f.answer ? "found" : "dim") : !cut ? "idle" : i >= full ? "compare" : Math.floor(i / cut) % 2 ? "seen" : "active")));
      if (f.step === "divs") {
        const w = 52, x0 = (W - f.divs.length * w) / 2;
        m.push(label("dl", W / 2, 148, `dužine koje dele ${n}`, { anchor: "middle" }), ...f.divs.map((d, i) => mark.cell("d" + d, x0 + i * w, 160, w - 8, 40, d, { size: 18, state: "active" })));
      }
      if (f.step === "text") m.push(center("c", 160, `n = ${n}`));
      if (f.step === "cut") m.push(center("c", 160, n % cut ? `${n} = ${Math.floor(n / cut)} · ${cut} + ${n % cut}, ostaje višak` : `${n} = ${n / cut} · ${cut}`));
      if (f.step === "end") m.push(center("c", 160, f.answer ? "odgovor: da" : "odgovor: ne"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dat je tekst od malih engleskih slova. Vrati da li postoji neki kraći deo koji, napisan više puta zaredom, daje baš taj tekst. Za <code>abab</code> je odgovor da (<code>ab</code> dvaput), za <code>aba</code> ne, a za <code>abcabcabcabc</code> da. U poslednjem su dva takva dela: <code>abc</code> i <code>abcabc</code>.</p>`],
      ["Ključno zapažanje: pomeranje umesto sečenja", `
        <p>Neka d deli n. Tekst je deo od d slova, ponovljen, <b>tačno onda kad se pomeren za d poklapa sam sa sobom</b>, to jest kad je s[i] = s[i + d] za svako i za koje oba mesta postoje.</p>
        <ul><li><b>Ako je ponovljen:</b> mesta i i i + d su isto mesto u dva susedna komada, pa je slovo isto.</li>
        <li><b>Ako se poklapa:</b> drugi komad je jednak prvom, treći drugom, i tako do kraja. Pošto d deli n, poslednji komad je ceo. Svi su dakle isti.</li></ul>`],
      ["Oba uslova su potrebna", `
        <p>Tekst <code>ababa</code> se pomeren za 2 poklapa sam sa sobom. Ipak nije ponovljen, jer 2 ne deli 5, i na kraju visi pola komada. Broj za koji se tekst poklapa zove se <b>period</b>. Period postoji i kad ponavljanja nema.</p>`],
      ["Bar dva puta", `
        <p>Svaki tekst je „ponovljen“ jednom. Zato se dužina n ne računa, i najduži mogući deo ima n / 2 slova. Tekst od jednog slova uvek daje odgovor ne.</p>`],
      ["Šta zadatak garantuje", `
        <p>Od 1 do 10.000 malih engleskih slova. Slova su po jedan bajt, pa rešenja porede bajtove.</p>`],
    ],
  };

  // ---------- 1. svaki delilac ----------
  const divisors = {
    id: "delioci", tab: "1. Svaki delilac", name: "Svaki delilac", file: "divisors", technique: ["Brute force"], title: "Probaj svaku dužinu koja deli n", height: 280,
    time: "O(n · d(n))", space: "O(1)",
    lead: "Dužine idu od 1 do n / 2. One koje ne dele n se preskoče, a za ostale se tekst uporedi sa sobom, pomeren za toliko mesta.",
    pro: "Pravo prevođenje zadatka, bez dodatne memorije; usput nađe i najkraći deo", con: "Pita za deljivost n / 2 brojeva, i proverava i dužine koje ništa novo ne donose",
    why: [["Prednost", "Kratko je i lako se proverava, a prva dužina koja uspe je najkraći deo."], ["Mana", "Na tekstu koji se skoro ponavlja svaka proba otkaže tek na kraju."]],
    frames({ s }) {
      const n = s.length, f = [];
      let count = 0, told = false;
      f.push({ len: 0, count, hl: ["(1..=n / 2)"], say: n === 1 ? "Najduži deo sme da ima n / 2 slova, a to je ovde 0. Nema šta da se proba." : `Deo mora da stane bar dvaput, pa se probaju dužine od 1 do ${n >> 1}.` });
      for (let len = 1; len <= n >> 1; len++) {
        if (n % len) { f.push({ len, skip: true, count, hl: [".filter(|len| n.is_multiple_of(*len))"], say: `Dužina ${len}: ${n} nije deljivo sa ${len}, ostatak je ${n % len}. Slova se i ne gledaju.` }); continue; }
        const bad = clash(s, len), seen = bad == null ? n - len : bad + 1;
        count += seen;
        f.push({ len, count, hl: [".any(|len| text[len..] == text[..n - len])"], say: bad == null ? `Dužina ${len}: svih ${n - len} parova je isto. Tekst je ${code(s.slice(0, len))} ponovljeno ${times(n / len)}.` : `Dužina ${len}: ${bad ? `${bad} ${plural(bad, "par se poklopi", "para se poklope", "parova se poklopi")}, a onda su` : "već u prvom paru su"} ${code(s[bad])} i ${code(s[bad + len])} različiti. ${told ? "" : "Poređenje tu staje, jer jedna razlika obara celu dužinu."}` });
        if (bad == null) { f.push({ len, count, done: true, answer: true, hl: ["pub fn repeated_substring_pattern"], say: `Odgovor je <b>da</b>. Duže se ne probaju. Upoređeno je ${count} ${plural(count, "par", "para", "parova")} slova.` }); return f; }
        told = true;
      }
      f.push({ len: 0, count, done: true, answer: false, hl: ["pub fn repeated_substring_pattern"], say: `Nijedna dužina ne radi, pa je odgovor <b>ne</b>. ${count ? `Upoređeno je ${count} ${plural(count, "par", "para", "parova")} slova.` : ""}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [];
      if (f.len && !f.skip) m.push(...shifted(s, f.len, 60));
      else { const x = (W - n * C) / 2; m.push(label("al", x, 52, "tekst"), ...row("s", x, 60, s, (i) => (f.done ? "dim" : f.skip ? (i >= n - (n % f.len) ? "compare" : "dim") : "idle"))); }
      m.push(center("c", 215, f.done ? `odgovor: ${f.answer ? "da" : "ne"}` : f.skip ? `${f.len} ne deli ${n}` : f.len ? `dužina ${f.len}` : `n = ${n}`), label("k", W / 2, 245, `upoređenih parova: ${f.count}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Moguća dužina ima malo, jer moraju da dele n. Za 10.000 slova ih je 24, a ne 5.000. Za svaku se proverava uslov iz scene „Zadatak“.</p>`],
      ["Cela provera je jedno poređenje isečaka", `
        <p>Tekst bez prvih <code>len</code> slova i tekst bez poslednjih <code>len</code> slova su dva isečka iste dužine. Slovo na mestu i u prvom je s[i + len], a u drugom s[i]. Njihova jednakost je zato baš traženi uslov. Deo ne mora ni da se izdvoji ni da se ponovi u nov tekst.</p>
        <p>To nije samo kraće. Jednakost isečaka bajtova se svodi na poređenje dva komada memorije, a ono ide po mnogo bajtova odjednom.</p>`],
      ["Zašto je tačno", `
        <p>Probaju se sve dužine koje smeju da budu odgovor, i svaka se potpuno proveri. Redosled je rastući, pa je prva koja uspe i najkraći deo. Zadatak je ne traži, ali je ponekad korisna.</p>`],
      ["Najgori slučaj", `
        <p>Tekst <code>aaaa…ab</code>. Za svaku dužinu se poklopi sve osim poslednjeg para, pa svaka proba pročita skoro ceo tekst. Najviše delilaca do 10.000 ima broj 9.240: osim njega samog ih je 63.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · d(n))</b>, gde je d(n) broj delilaca. Uz to ide n / 2 pitanja o deljivosti. Na slučajnom tekstu je baš to najveći deo posla, jer poređenje stane posle slova ili dva. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Za n = 1 je opseg <code>1..=0</code> prazan, i ${concept("any-i-all", "any")} vrati <code>false</code>.</li>
        <li><code>n.is_multiple_of(len)</code> je isto što i <code>n % len == 0</code>, samo čitljivije. Starija izdanja Rusta ga nemaju.</li></ul>`],
    ],
  };

  // ---------- 2. udvojen tekst ----------
  const DC = 31, DS = 28;
  const doubled = {
    id: "udvojen", tab: "2. Udvojen tekst", name: "Udvojen tekst", file: "doubled", technique: ["Doubling"], title: "Da li se s nalazi u s + s i između krajeva", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Napiši tekst dvaput zaredom, pa obriši prvo i poslednje slovo. Ako se u onome što je ostalo polazni tekst i dalje nalazi, sastavljen je od ponovljenog dela.",
    pro: "Dva reda koda, a pretraga iz biblioteke je linearna", con: "U merenju najsporije na dužem tekstu; pravi dvostruko duži tekst, i dokaz nije očigledan",
    why: [["Prednost", "Najkraći zapis, i lako se pamti."], ["Mana", "Radi se opšta pretraga, iako je pitanje mnogo uže."]],
    frames({ s }) {
      const n = s.length, f = [];
      f.push({ k: null, hl: ["let doubled = s.repeat(2);"], say: `Tekst se napiše dvaput. U tom zapisu ${code(s)} sigurno stoji na mestu 0 i na mestu ${n}. Ta dva pogotka ne govore ništa.` });
      f.push({ k: null, cut: true, hl: ["doubled[1..doubled.len() - 1].contains(&s)"], say: `Zato se obrišu prvo i poslednje slovo. Prvom pogotku sada nedostaje početak, drugom kraj. Svaki pogodak koji ostane mora da bude na mestu između 1 i ${n - 1}${n === 1 ? ", dakle nigde" : ""}.` });
      for (let k = 1; k < n; k++) {
        const t = s + s;
        let bad = null;
        for (let i = 0; i < n; i++) if (t[k + i] !== s[i]) { bad = i; break; }
        if (bad == null) {
          f.push({ k, cut: true, bad, hl: ["doubled[1..doubled.len() - 1].contains(&s)"], say: `Mesto ${k}: poklapa se svih ${letters(n)}. Tekst je dakle jednak sebi <b>zavrtenom</b> za ${places(k)}: prvih ${k} prebačeno na kraj ne menja ništa.` });
          f.push({ k, cut: true, bad, done: true, answer: true, hl: ["pub fn repeated_substring_pattern"], say: `Odgovor je <b>da</b>. Prvi pogodak je ujedno i dužina najkraćeg dela: ${code(s.slice(0, k))}, ${times(n / k)}.` });
          return f;
        }
        f.push({ k, cut: true, bad, hl: ["doubled[1..doubled.len() - 1].contains(&s)"], say: `Mesto ${k}: ${bad ? `${letters(bad)} se ${plural(bad, "poklopi", "poklope", "poklopi")}, a ${code(s[bad])} i ${code(t[k + bad])} ne.` : `već prvo slovo je drugačije.`}${k === 1 ? " Na slici se mesta probaju redom. Pretraga iz biblioteke je pametnija, i mnoga preskoči." : ""}` });
      }
      f.push({ k: null, cut: true, done: true, answer: false, hl: ["pub fn repeated_substring_pattern"], say: `Između krajeva ga nema, pa je odgovor <b>ne</b>. Sledeći pogodak bi bio na mestu ${n}, ali njemu nedostaje obrisano poslednje slovo.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, x = (W - 2 * n * DC) / 2, t = s + s, m = [label("al", x, 62, "udvojen tekst")];
      const at = (i) => (f.k == null ? null : i - f.k);
      const look = (j) => (f.bad == null ? "found" : j < f.bad ? "seen" : j === f.bad ? "compare" : "idle");
      [...t].forEach((c, i) => { const j = at(i), gone = f.cut && (i === 0 || i === 2 * n - 1); m.push(mark.cell("d" + i, x + i * DC, 70, DS, DS, gone ? "" : c, { size: 15, state: gone ? "ghost" : j != null && j >= 0 && j < n ? look(j) : f.k == null && !f.cut ? (i < n ? "active" : "seen") : f.done ? "dim" : "idle" })); });
      if (f.k != null) m.push(...[...s].map((c, j) => mark.cell("s" + j, x + (f.k + j) * DC, 108, DS, DS, c, { size: 15, state: look(j) })), label("sl", x + f.k * DC, 154, "tekst"));
      m.push(center("c", 215, f.done ? `odgovor: ${f.answer ? "da" : "ne"}` : f.k != null ? `mesto ${f.k}` : f.cut ? "krajevi su obrisani" : `${n} + ${n} slova`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>U s + s se na mestu k čita tekst s kome je prvih k slova prebačeno na kraj. To je s <b>zavrten</b> za k. Ako se tu nalazi baš s, on je zavrtanjem prešao u sebe. Pitanje je zašto to znači ponavljanje.</p>`],
      ["Ako je ponovljen, nalazi se", `
        <p>Neka je s deo dužine d, ponovljen n / d ≥ 2 puta. Prebacivanje prvog komada na kraj daje isti tekst, pa se s nalazi na mestu d. Pošto je 0 < d < n, brisanje krajeva taj pogodak ne dira: on počinje najranije od drugog slova, a završava se najkasnije na pretposlednjem.</p>`],
      ["Ako se nalazi, ponovljen je", `
        <p>Neka se s nalazi na mestu k, 0 < k < n. Zamisli slova u krugu. Pogodak kaže da je svako slovo jednako onom k mesta dalje, gde se sa kraja prelazi na početak. Koraci od po k mesta po krugu dužine n obilaze baš mesta na rastojanju g, gde je g ${concept("najveci-zajednicki-delilac", "najveći zajednički delilac")} od k i n. Zato je svako slovo jednako i onom g mesta dalje.</p>
        <p>Broj g deli n i manji je od n. Tekst se poklapa sa sobom pomeren za g, pa je po zapažanju iz zadatka sastavljen od dela dužine g.</p>`],
      ["Zašto se brišu baš jedno i jedno slovo", `
        <p>Bez brisanja bi odgovor uvek bio da, jer s stoji na početku i na kraju udvojenog teksta. Jedno slovo je dovoljno da pokvari oba ta pogotka, a više ne sme: pogodak na mestu 1 koristi drugo slovo, a onaj na mestu n − 1 pretposlednje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>. Pretraga u biblioteci je Two-Way, linearna u najgorem slučaju; vidi ${concept("str-find", "str::find")}. Sa grubom pretragom bi za <code>aaaa…ab</code> bilo O(n²). <b>Memorija, O(n)</b>: udvojen tekst. Sama pretraga ne zauzima ništa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("repeat", "repeat(2)")} odmah zauzme tačno 2n bajtova.</li>
        <li>Za jedno slovo je isečak <code>1..1</code> prazan, i ne sadrži ga. Odgovor je ne, bez posebnog uslova.</li>
        <li>Isecanje teksta po bajtovima ovde sme, jer su sva slova engleska. Kad bi tekst počinjao slovom š, rez posle prvog bajta bi prekinuo program.</li></ul>`],
    ],
  };

  // ---------- 3. KMP ----------
  const kmp = {
    id: "kmp", tab: "3. KMP", name: "Knut-Moris-Prat", file: "kmp", technique: ["Knuth-Morris-Pratt"], title: "Najduži početak koji je i kraj", height: 320,
    time: "O(n)", space: "O(n)",
    lead: "Jedan prolaz nađe najduži početak teksta kojim se on i završava. Razlika do cele dužine je najmanje pomeranje sa poklapanjem. Ostaje jedno pitanje: da li ono deli n.",
    pro: "Jedan prolaz bez vraćanja, i radi i dok slova tek pristižu", con: "Tabela od n brojeva, i poređenje slovo po slovo",
    why: [["Prednost", "Daje najmanji period, a to je više nego što zadatak traži."], ["Mana", "Svako slovo se obrađuje posebno, pa je u merenju mnogo sporije od poređenja celih isečaka."]],
    frames({ s }) {
      const n = s.length, b = bordersOf(s), f = [];
      f.push({ i: 0, len: 0, subs: 1, hl: ["border.push(0);"], say: `Za svaki početak teksta se traži <b>granica</b>: koliko slova mu je isto na početku i na kraju, a da to nije ceo deo. Za prvo slovo je 0.` });
      for (let i = 1, len = 0; i < n; i++) {
        const chain = [];
        while (len && s[i] !== s[len]) { chain.push(len); len = b[len - 1]; }
        if (s[i] === s[len]) len++;
        f.push({ i, len, subs: i + 1, hl: chain.length ? ["len = border[len - 1];", "border.push(len);"] : len ? ["len += 1;", "border.push(len);"] : ["border.push(len);"], say: `${chain.length ? `Slovo ${code(s[i])} ne produžava granicu od ${chain[0]}, jer posle nje ide ${code(s[chain[0]])}. Proba se kraća, iz tabele${chain.length > 1 ? `, i tako ${times(chain.length)}` : ""}. ` : ""}${len ? `Deo ${code(s.slice(0, i + 1))} počinje i završava se sa ${code(s.slice(0, len))}: ${len}.` : `Deo ${code(s.slice(0, i + 1))} nema ništa isto na početku i na kraju: 0.`}` });
      }
      const len = b[n - 1], p = n - len, ok = len > 0 && n % p === 0;
      if (len) f.push({ i: n - 1, len, subs: n, period: p, hl: ["len > 0 && n.is_multiple_of(n - len)"], say: `Granica celog teksta je ${len}. Početak i kraj od ${letters(len)} su isti, a to je isto što i poklapanje posle pomeranja za ${n} − ${len} = <b>${p}</b>. Manjeg pomeranja nema, jer je granica najduža.` });
      f.push({ i: n - 1, len, subs: n, period: p, done: true, answer: ok, hl: ["len > 0 && n.is_multiple_of(n - len)"], say: !len ? `Granica celog teksta je 0, pa se nijedan početak ne ponavlja na kraju. Odgovor je <b>ne</b>. Bez uslova ${code("len > 0")} bi se pitalo da li ${n} deli ${n}, i ispalo bi pogrešno da.` : ok ? `${p} deli ${n}, pa je odgovor <b>da</b>: ${code(s.slice(0, p))}, ${times(n / p)}.` : `${p} ne deli ${n}, pa je odgovor <b>ne</b>. Ne mora da se proba ništa duže: da neka dužina radi, najmanji period bi delio i nju i ${n}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, b = bordersOf(s), x = (W - n * C) / 2, at = f.i + 1 - f.len, m = [];
      const over = (i) => f.len && i >= at && i <= f.i;
      m.push(label("al", x, 52, "tekst, a ispod slova granica"), ...row("s", x, 60, s, (i) => (over(i) ? "found" : i === f.i ? "active" : i < f.i ? "seen" : "idle"), (i) => (i < f.subs ? { sub: String(b[i]) } : {})));
      if (f.len) m.push(...row("t", x + at * C, 130, s.slice(0, f.len), () => "found"), label("tl", x + at * C, 184, "isti početak"));
      m.push(center("c", 240, f.done ? `odgovor: ${f.answer ? "da" : "ne"}` : f.period ? `najmanji period: ${n} − ${f.len} = ${f.period}` : `granica: ${f.len}`));
      if (f.done && f.len) m.push(label("k", W / 2, 270, `${n} / ${f.period} ${n % f.period ? "nije ceo broj" : `= ${n / f.period}`}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Početak dužine b je isti kao kraj dužine b tačno onda kad se tekst pomeren za n − b poklapa sam sa sobom. To su dva opisa iste slike. Najduža granica zato daje najmanje pomeranje, dakle najmanji period p = n − b. Tabelu granica pravi prvi deo ${concept("kmp", "KMP-a")}; pretrage ovde nema.</p>`],
      ["Ako p deli n, tekst je ponovljen", `
        <p>To je zapažanje iz zadatka: poklapa se pomeren za p, i p deli n. Uslov b > 0 obezbeđuje da je p manje od n, dakle da se deo ponavlja bar dvaput.</p>`],
      ["Ako je ponovljen, p deli n", `
        <p>Ovo je teži smer. Neka je tekst sastavljen od dela dužine d, d ≤ n / 2. I d je pomeranje sa poklapanjem, a p je najmanje, pa je p ≤ d, i p + d ≤ n.</p>
        <ol><li>Zamisli da se tekst nastavlja udesno bez kraja, istim delom. Tada je svako slovo jednako onom d mesta dalje.</li>
        <li>Jednako je i onom p mesta dalje. Uzmi bilo koje mesto i vrati ga za ceo broj koraka od d, na mesto i < d. Tada je i + p < d + p ≤ n, dakle oba mesta su u polaznom tekstu, gde p radi.</li>
        <li>Kad rade i p i d, radi i njihov najveći zajednički delilac g, jer se do pomeranja za g stiže koracima napred za p i nazad za d.</li>
        <li>g nije veći od p, a p je najmanji. Zato je g = p, dakle p deli d, a time i n.</li></ol>`],
      ["Zamka: zašto je važno da je n deljivo", `
        <p>Za <code>abaabaab</code> je granica 5, a period 3. Osam nije deljivo sa tri, i odgovor je ne. Ko proveri samo da granica postoji, ili samo da je bar polovina teksta, ovde pogreši.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svako slovo produži granicu najviše za jedan, a svaki povratak je skrati bar za jedan, pa je i povratka ukupno manje od n. Sadržaj teksta to ne može da pokvari. <b>Memorija, O(n)</b>, za tabelu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Uslov <code>len > 0</code> u završnom redu nije ukras. Kad granice nema, <code>n - len</code> je n, a n deli samo sebe, pa bi svaki takav tekst dobio odgovor da.</li>
        <li>Tabela se puni redom, pa je dovoljan ${concept("with-capacity", "with_capacity")} i <code>push</code>. Povratak čita samo ono što je već upisano.</li></ul>`],
    ],
  };

  // ---------- 4. prosti delioci ----------
  /** Isti koraci kao u programu: prosti činioci redom, uz `rest`. */
  function primeSteps(n) {
    const out = [];
    let rest = n;
    for (let p = 2; p * p <= rest; p++) if (rest % p === 0) { const before = rest; while (rest % p === 0) rest /= p; out.push({ p, before, after: rest, last: false }); }
    if (rest > 1) out.push({ p: rest, before: rest, after: 1, last: true });
    return out;
  }
  const primes = {
    id: "prosti", tab: "4. Prosti delioci", name: "Samo prosti delioci", file: "primes", best: true, technique: ["Trial division"], title: "Dovoljno je probati n / p", height: 320,
    time: "O(n · ω(n))", space: "O(1)",
    lead: "Kad se deo ponavlja 6 puta, tekst je i tri veća dela ista, i dva još veća. Zato ne moraju da se probaju svi brojevi delova, nego samo <b>prosti</b>. Za tekst do 10.000 slova ih je najviše pet.",
    pro: "Najviše pet poređenja isečaka, bez dodatne memorije; od 100 slova naviše u merenju najbrže", con: "Ne nalazi najkraći deo; po najgoroj složenosti je malo iznad linearne",
    why: [["Zašto je izabrano", "Od 100 slova naviše je najbrže u sva tri merena oblika, i ne zauzima memoriju. Na 10 slova je izjednačeno sa probom svakog delioca."], ["Šta se žrtvuje", "O(n · ω(n)) umesto O(n). Činilac ω(n) je broj prostih delilaca: najviše 5 u ovom zadatku, i najviše 15 za svaki broj od 64 bita."]],
    frames({ s }) {
      const n = s.length, steps = primeSteps(n), f = [];
      f.push({ step: "start", rest: n, tried: [], hl: ["let (mut rest, mut p) = (n, 2);"], say: n === 1 ? "Broj 1 nema prostih delilaca, pa nema ni šta da se proba." : `Traže se prosti delioci broja ${n}. Svaki od njih je mogući broj jednakih delova, a ostali brojevi delova se svode na njih.` });
      const tried = [];
      for (const { p, after, last } of steps) {
        const len = n / p, bad = clash(s, len);
        tried.push(p);
        f.push({ step: "try", p, len, rest: last ? p : steps.find((q) => q.p === p).before, tried: [...tried], hl: last ? ["rest > 1 && repeats(n / rest)"] : ["if repeats(n / p) {"], say: `${last ? `Ostalo je ${p}, i to je poslednji prost činilac. ` : ""}Može li tekst da bude ${p} ${plural(p, "jednak deo", "jednaka dela", "jednakih delova")} od po ${letters(len)}? ${bad == null ? `Pomeren za ${len} se poklapa, dakle može.` : `Pomeren za ${len} se ${bad ? `razlikuje kod slova na mestu ${bad}` : "razlikuje već na prvom slovu"}. Time otpadaju i svi brojevi delova deljivi sa ${p}.`}` });
        if (bad == null) {
          const part = partOf(s);
          f.push({ step: "done", p, len, rest: after, tried: [...tried], answer: true, hl: ["pub fn repeated_substring_pattern"], say: `Odgovor je <b>da</b>: ${code(s.slice(0, len))}, ${times(p)}.${part < len ? ` Najkraći deo je kraći, ${code(s.slice(0, part))}, ali za odgovor da ili ne to nije važno.` : ""}` });
          return f;
        }
        if (!last) f.push({ step: "divide", p, rest: after, tried: [...tried], hl: ["rest /= p;"], say: `Činilac ${p} se izbaci do kraja, i ostaje ${after}. ${after === 1 ? "Drugih prostih delilaca nema." : `Isti broj drugi put ne bi dao novu dužinu.`}` });
      }
      f.push({ step: "done", rest: 1, tried: [...tried], answer: false, hl: ["pub fn repeated_substring_pattern"], say: n === 1 ? "Odgovor je <b>ne</b>: jedno slovo ne može da bude dva jednaka dela." : `Svi prosti brojevi delova su otpali, pa otpadaju i svi ostali. Odgovor je <b>ne</b>, posle ${tried.length} ${plural(tried.length, "poređenja", "poređenja", "poređenja")}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [];
      if (f.len) m.push(...shifted(s, f.len, 50));
      else { const x = (W - n * C) / 2; m.push(label("al", x, 42, "tekst"), ...row("s", x, 50, s, () => (f.step === "done" ? "dim" : "idle"))); }
      const all = primeSteps(n).map((q) => q.p), w = 60, x0 = W / 2 - 40;
      m.push(label("rl", 150, 186, "još nerastavljeno"), mark.cell("rest", 150, 196, 90, 40, f.rest, { size: 18, state: f.step === "divide" ? "active" : "idle" }));
      m.push(label("pl", x0, 186, "probani brojevi delova"), ...all.map((p, i) => mark.cell("p" + p, x0 + i * w, 196, w - 8, 40, f.tried.includes(p) ? p : "", { size: 18, state: !f.tried.includes(p) ? "ghost" : f.answer && p === f.p ? "found" : p === f.p && f.step === "try" ? "active" : "seen" })));
      m.push(center("c", 285, f.step === "done" ? `odgovor: ${f.answer ? "da" : "ne"}` : f.step === "try" ? `${n} / ${f.p} = ${f.len}` : f.step === "divide" ? `bez činioca ${f.p} ostaje ${f.rest}` : `n = ${n}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prvo rešenje za 12 slova proba dužine 1, 2, 3, 4 i 6. Ali tekst koji je jedno slovo ponovljeno 12 puta je i šest slova ponovljeno dvaput. Dužina 1 zato ne može da uspe, a da ne uspe i dužina 6. Dovoljno je probati najduže delove, one koje nijedan drugi ne zamenjuje.</p>`],
      ["Zašto je tačno", `
        <p>Neka je tekst deo dužine d, ponovljen k ≥ 2 puta. Uzmi bilo koji prost delilac p broja k. Po k / p susednih delova se spoji u jedan veći, i tekst je tada <b>p jednakih delova dužine n / p</b>. A p deli i n.</p>
        <p>Obrnuto je očigledno: ako neki n / p uspe, tekst je ponovljen p puta. Zato je odgovor da tačno onda kad uspe bar jedan prost delilac broja n.</p>`],
      ["Kako se nalaze prosti delioci", `
        <p>${concept("probno-deljenje", "Probnim deljenjem")}: p ide od 2 i staje na korenu onoga što je ostalo. Svaki nađeni činilac se izbaci do kraja, pa je sledeći koji deli ostatak sigurno prost. Ako na kraju ostane broj veći od 1, i on je prost. Za 10.000 slova je to najviše stotinak koraka, a ne 5.000 kao kod probanja svake dužine.</p>`],
      ["Koliko poređenja", `
        <p>Različitih prostih delilaca ima malo, jer im proizvod ne prelazi n. Već 2 · 3 · 5 · 7 · 11 · 13 = 30.030 je preko granice, pa ih je u ovom zadatku <b>najviše pet</b>. Za svaki broj od 64 bita ih je najviše 15.</p>
        <table><thead><tr><th>n</th><th>dužina koje dele n, bez n</th><th>prostih delilaca</th></tr></thead><tbody>
        <tr><td>1.000</td><td>15</td><td>2</td></tr><tr><td>9.240</td><td>63</td><td>5</td></tr><tr><td>10.000</td><td>24</td><td>2</td></tr></tbody></table>`],
      ["Složenost", `
        <p><b>Vreme, O(n · ω(n))</b>, gde je ω(n) broj različitih prostih delilaca. Strogo gledano to je iznad O(n), ali ω raste sporije i od logaritma. <b>Memorija, O(1).</b></p>`],
      ["Zašto je toliko brže od KMP-a", `
        <p>KMP mora da odluči nešto kod svakog slova, i sledeće slovo čeka ishod prethodnog. Jednakost dva isečka nema šta da odlučuje dok se sve poklapa, pa procesor poredi mnogo bajtova u jednom koraku. Pet takvih prolaza je jeftinije od jednog prolaza slovo po slovo.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>repeats</code> je ${concept("impl-fn", "zatvorenje")} koje pamti <code>text</code> i <code>n</code>. Za svaku dužinu isto poređenje ima jedno ime.</li>
        <li>Za jedno slovo se petlja ne izvrši, a <code>rest > 1</code> nije ispunjeno, pa je odgovor ne.</li>
        <li><code>&amp;&amp;</code> u poslednjem redu ne računa desnu stranu kad leva nije tačna, i bez toga bi se za <code>rest</code> = 1 probala dužina n. Ona uvek uspe.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 459, title: "Repeated Substring Pattern", difficulty: "Lako", url: "https://leetcode.com/problems/repeated-substring-pattern/",
    meta: {
      date: "2026-12-30",
      card: "tekst-u-tekstu",
      summary: "Da li je tekst jedan njegov deo, ponovljen dva ili više puta.",
      topics: ["Strings"],
      techniques: ["Brute force", "Doubling", "Knuth-Morris-Pratt", "Trial division"],
      structures: ["String", "Vec"],
      rust: ["any and all", "as_bytes", "repeat", "Slice", "str::find", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 16 }],
      presets: [
        { label: "Deo od četiri slova", values: { s: "aabaaabaaaba" } },
        { label: "LeetCode 1", values: { s: "abab" } },
        { label: "LeetCode 2", values: { s: "aba" } },
        { label: "LeetCode 3", values: { s: "abcabcabcabc" } },
        { label: "Zamka: period ne deli n", values: { s: "abaabaab" } },
        { label: "Najgore za probe", values: { s: "aaaaaaaaaaab" } },
        { label: "Prost broj slova", values: { s: "aaaaaaa" } },
        { label: "Jedno slovo", values: { s: "a" } },
      ],
      parse(v) {
        const s = v.s.trim().toLowerCase();
        if (!/^[a-z]{1,12}$/.test(s)) throw new Error("s: za prikaz treba od 1 do 12 engleskih slova, bez razmaka.");
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), word = (n) => Array.from({ length: n }, () => "abc"[r(1 + r(3))]).join("");
        if (r(2)) return { s: word(1 + r(12)) };
        const len = 1 + r(6);
        return { s: word(len).repeat(1 + r(Math.floor(12 / len))) };
      },
      /** Nezavisno od scena: ponovi svaki kraći početak i uporedi ceo tekst. */
      valid: ({ s }, ans) => ans === range(s.length).slice(1).some((len) => s.slice(0, len).repeat(Math.floor(s.length / len)) === s),
    },
    scenes: [task, divisors, doubled, kmp, primes],
    compare: {
      nLabel: "dužina teksta",
      race: [10, 100, 1000, 9240, 10000],
      layouts: [["almost", "ista slova, poslednje drugačije"], ["random", "slučajna slova"], ["repeat", "slučajan deo, ponovljen"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Dužina 9.240 je dodata jer do 10.000 nijedan broj nema više delilaca, 64, a pet ih je prostih. Pravljenje ulaza i oslobađanje memorije se ne mere. Kod ponovljenog teksta je dužina dela slučajan delilac broja n.",
      verdictTitle: "Izabrano: samo prosti delioci",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { divisors: "svaki delilac", doubled: "udvojen tekst", kmp: "KMP" }, kinds = { almost: "poslednje drugačije", random: "slučajna slova", repeat: "ponovljen deo" };
        const w = at("almost", 9240), r = at("random", 10000), a = at("almost", 10000);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] < q.primes).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[k])} prema ${t(q.primes)}`)));
        return `<p>Najviše pet poređenja celih isečaka, bez dodatne memorije. Najteži mereni ulaz, 9.240 slova od kojih je samo poslednje drugačije, reši za ${t(w.primes)}.</p>
        <ul><li><b>Zašto ne KMP:</b> po složenosti je bolji, O(n) prema O(n · ω(n)). Ali ω(n) je ovde najviše 5, a KMP gleda slovo po slovo. Na istom ulazu mu treba ${t(w.kmp)}, ${x(w.kmp, w.primes)} puta više, a na 10.000 slučajnih slova ${t(r.kmp)} prema ${t(r.primes)}.</li>
        <li><b>Zašto ne udvojen tekst:</b> i on je O(n), i najkraći je za pisanje. Za 10.000 slova sa drugačijim poslednjim traje ${t(a.doubled)}, ${x(a.doubled, a.primes)} puta više od izabranog.</li>
        <li><b>Zašto ne svaki delilac:</b> isto poređenje, ali do 63 puta umesto do 5, i uz pitanje o deljivosti za svaku dužinu do n / 2. Za 9.240 slova traje ${t(w.divisors)}, ${x(w.divisors, w.primes)} puta više. Na 10 slova su praktično jednaki.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "u merenju nigde, a po najgoroj složenosti od KMP-a i udvojenog teksta."} Izabrano uz to ne kaže koji je najkraći deo; to daju ostala tri.</li></ul>`;
      },
      article: [
        ["Isto pitanje, četiri puta", `
          <table><thead><tr><th>rešenje</th><th>šta proverava</th><th>najgori slučaj</th><th>dodatna memorija</th><th>najkraći deo</th></tr></thead><tbody>
          <tr><td>svaki delilac</td><td>poklapanje za svako d koje deli n</td><td>O(n · d(n))</td><td>ništa</td><td>da</td></tr>
          <tr><td>udvojen tekst</td><td>da li je s jednak sebi zavrtenom</td><td>O(n)</td><td>2n slova</td><td>da, uz <code>find</code></td></tr>
          <tr><td>KMP</td><td>najmanje pomeranje, pa deljivost</td><td>O(n)</td><td>n brojeva</td><td>da</td></tr>
          <tr><td>prosti delioci</td><td>poklapanje za n / p</td><td>O(n · ω(n))</td><td>ništa</td><td>ne</td></tr></tbody></table>`],
        ["Zašto izabrano nije ono sa najboljom složenošću", `
          <p>Obično se prvo gleda najgora složenost, a ovde su dva rešenja linearna i izabrano nije. Razlika između njih je činilac ω(n), koji u ovom zadatku ne može da pređe 5, ni za jedan tekst. To nije proizvoljan ulaz koji neko može da namesti, nego osobina brojeva do 10.000. Merenje pokazuje da jedan prolaz slovo po slovo košta mnogo više od pet poređenja isečaka.</p>
          <p>Kad bi slova stizala jedno po jedno, izbor bi bio drugačiji. KMP posle svakog zna najmanji period dotadašnjeg teksta. Prosti delioci traže da se unapred zna cela dužina.</p>`],
        ["Kad je potreban najkraći deo", `
          <p>KMP ga daje odmah, kao n − granica. Može i preko prostih delilaca: kreni od dužine n i, dok god neka dužina podeljena prostim činiocem uspeva, zameni je kraćom. Dužina na kojoj nijedan prost činilac više ne uspe je najkraća.</p>`],
        ["Gde se sreće", `
          <ul><li><b>Sadržaj zalepljen ili poslat dvaput.</b> Tekst u polju je tačno dve iste polovine. To je jedno poređenje, za p = 2.</li>
          <li><b>Zavrteni zapisi.</b> Da li je jedan tekst drugi, kome je početak prebačen na kraj? Dužine su iste, i prvi se nalazi u udvojenom drugom. To je ideja drugog rešenja, primenjena na dva teksta.</li>
          <li><b>Smena koja se ponavlja.</b> Raspored po danima je niz, i najkraći deo je dužina ciklusa.</li></ul>`],
        ["Veza sa drugim zadacima", `
          <ul><li><a href="../leetcode_0028_first_occurrence/index.html#kmp">Zadatak 28</a> pravi istu tabelu granica da bi tražio reč, a i Two-Way iz biblioteke je tamo opisan.</li>
          <li><a href="../leetcode_0214_shortest_palindrome/index.html#kmp">Zadatak 214</a> iz iste tabele čita najduži palindrom na početku.</li>
          <li><a href="../../algorithms/kmp/index.html">Knuth-Morris-Pratt</a> kao samostalan algoritam, korak po korak.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pravljenje ponovljenog teksta</b> za svaku dužinu, pa poređenje: ista gruba sila, uz novu kopiju za svaku probu.</li>
          <li><b>Kotrljajući heš.</b> Poređenje dva isečka u O(1), ali uz pripremu od n koraka i mogućnost lažnog poklapanja. Obično poređenje je ovde već dovoljno brzo.</li>
          <li><b>Z-funkcija.</b> Za svako mesto pamti koliko se odatle poklapa sa početkom. Daje isti odgovor kao tabela granica, uz istu složenost.</li>
          <li><b>Regularni izraz</b> <code>^(.+)\\1+$</code>. Paket <code>regex</code> u Rustu ne podržava pozivanje na raniju grupu, a tamo gde postoji ume da bude vrlo spor.</li></ul>`],
      ],
    },
  });
})();
