// Flyweight (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire } = diagram;
  // Veličine u bajtovima, iste kao u testu `sizes`.
  const GLYPH = 260, COPY = 264, SHARED = 16, INDEX = 4;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  /** Slova na strani: { ch, at } bez razmaka; `at` je kolona. `kinds` su različita slova redom pojavljivanja. */
  const read = (text) => {
    const letters = [...text].map((ch, at) => ({ ch, at })).filter((l) => l.ch !== " ");
    return { letters, kinds: [...new Set(letters.map((l) => l.ch))], cols: [...text].length };
  };
  const times = (letters, ch, upto = letters.length) => letters.slice(0, upto).filter((l) => l.ch === ch).length;
  const commonest = ({ letters, kinds }) => kinds.reduce((a, b) => (times(letters, b) > times(letters, a) ? b : a));

  // ---------- zajedničko crtanje ----------
  const SW = 44, STEP = 48, TOP = 34;
  const cellX = (cols, at) => (W - (cols * STEP - 4)) / 2 + at * STEP;
  const row = (p, look) => p.letters.map((l, i) => mark.cell(`s${i}`, cellX(p.cols, l.at), TOP, SW, 36, l.ch, { size: 18, ...look(l, i) }));
  /** Pravougaonik slike u donjem redu, za i-tu različitu. */
  const glyphBox = (d, i, y, h) => { const w = Math.min(84, Math.floor(712 / d) - 6); return { x: (W - (d * (w + 6) - 6)) / 2 + i * (w + 6), y, w, h }; };
  /** Traka zauzeća: deo za slike i deo za slova na strani, u razmeri prema `most`. */
  const bar = (key, y, images, spots, most, state, label) => {
    const k = 470 / most, a = Math.max(0, images * k), b = spots ? Math.max(3, spots * k) : 0, m = [mark.text(`${key}l`, 24, y + 20, label, { size: 13 })];
    if (images) m.push(mark.cell(`${key}a`, 130, y, a, 28, "", { state }));
    if (spots) m.push(mark.cell(`${key}b`, 130 + a, y, b, 28, "", { state: "seen" }));
    m.push(mark.text(`${key}t`, 142 + a + b, y + 20, `${num(images + spots)} B`, { size: 15, cls: "strong" }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const BOOK = 500000, SET = 60;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isto slovo, mnogo puta", height: 340,
    lead: "Da bi se slovo prikazalo, treba njegova slika: ovde 16 × 16 piksela, dakle 256 bajtova. Slova na strani ima mnogo, a različitih oblika malo.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je kratak red teksta. Za svako slovo treba znati koju sliku prikazati i na kom mestu. Razmak pomera mesto, a sliku nema. Program posle toga mora da za svako slovo dođe do svih 256 piksela.</p>
        <p>U ovom tabu odgovor je broj <b>različitih</b> slika. U ostalima je to broj bajtova koje rešenje zauzima, izračunat iz stvarnih veličina tipova.</p>`],
      ["Dve vrste podataka", `
        <p>Oblik slova A je isti gde god se A pojavi. To je <b>unutrašnje stanje</b>: zavisi samo od slova. Mesto u redu je različito za svaku pojavu. To je <b>spoljno stanje</b>: zavisi od toga gde je slovo upotrebljeno.</p>
        <p>Cela ideja je da se ta dva razdvoje, pa da se prvo čuva jednom, a drugo onoliko puta koliko ima slova.</p>`],
      ["Kolika je razlika u stvarnosti", `
        <p>Knjiga od pola miliona znakova, sa 60 različitih: po slika za svako slovo je 128 miliona bajtova. Jedna slika po obliku je 15.360 bajtova, više od osam hiljada puta manje. Na kratkom primeru je razlika mala, jer ponavljanja ima malo.</p>`],
    ],
    frames(input) {
      const p = read(input.text), { letters, kinds } = p, c = commonest(p), n = letters.length, d = kinds.length, f = [];
      f.push({ at: 0, say: `Na strani je slova: ${code(n)}. Svako traži sliku od 256 bajtova i svoje mesto u redu.` });
      f.push({ at: 1, c, say: times(letters, c) > 1 ? `Slovo ${code(c)} se javlja puta: ${code(times(letters, c))}. Slika mu je svaki put <b>ista</b>, do poslednjeg piksela.` : `Ovde se nijedno slovo ne ponavlja. To je najgori slučaj za deljenje, i vredi videti šta se tada dobija.` });
      f.push({ at: 2, c, say: `Razlikuje se samo mesto. Slika zavisi od slova, a mesto od toga gde je slovo upotrebljeno. Prvo može da se deli, drugo ne može.` });
      f.push({ at: 3, say: `Različitih slova je ${code(d)}. Po slika za svako slovo na strani je ${code(num(n * 256))} bajtova piksela, a po jedna za svaki oblik ${code(num(d * 256))}.` });
      f.push({ at: 4, answer: d, say: `U knjizi od ${num(BOOK)} znakova i ${SET} oblika to je 128 miliona bajtova prema ${num(SET * 256)}. Slike zavise od <b>azbuke</b>, a ne od dužine teksta, ako ih ne prepisujemo.` });
      return f;
    },
    draw(f, input) {
      const p = read(input.text), { letters, kinds } = p, same = (l) => l.ch === f.c;
      const m = [mark.text("t", 24, 22, f.at === 2 ? "različito: mesto u redu" : "slova na strani", { cls: "label", size: 14 }), ...row(p, (l) => ({ state: f.c ? (same(l) ? "active" : "idle") : f.at >= 3 ? "seen" : "idle" }))];
      if (f.at === 2) p.letters.forEach((l, i) => { if (same(l)) m.push(mark.text(`x${i}`, cellX(p.cols, l.at) + SW / 2, 90, l.at * 16, { anchor: "middle", size: 13 })); });
      if (f.at === 1 || f.at === 2) {
        m.push(mark.text("g", 24, 136, "isto: slika", { cls: "label", size: 14 }));
        const x0 = W / 2 - 56, y0 = 120;
        m.push(mark.cell("img", x0, y0, 112, 112, f.c, { size: 78, state: "active" }), mark.text("dim", x0 + 112 + 16, y0 + 50, "16 × 16 piksela", { size: 14 }), mark.text("dim2", x0 + 112 + 16, y0 + 74, "256 bajtova", { size: 14, cls: "strong" }));
      }
      if (f.at === 3) {
        kinds.forEach((ch, i) => m.push(...box(`k${i}`, glyphBox(kinds.length, i, 116, 54), ch, { size: 18, lines: [`×${times(letters, ch)}`], state: "active" })));
        m.push(...bar("a", 208, letters.length * 256, 0, letters.length * 256, "compare", "po slovu"), ...bar("b", 250, kinds.length * 256, 0, letters.length * 256, "found", "po obliku"));
      }
      if (f.at === 4) m.push(mark.text("bk", 24, 126, "cela knjiga, samo slike", { cls: "label", size: 14 }), ...bar("a", 142, BOOK * 256, 0, BOOK * 256, "compare", "po slovu"), ...bar("b", 190, 0, SET * 256, BOOK * 256, "found", "po obliku"),
        mark.text("note", 24, 262, "druga traka bi u pravoj razmeri bila tanja od linije", { cls: "label", size: 14 }));
      return m;
    },
  };

  // ---------- 1. kopije ----------
  const copies = {
    id: "kopije", tab: "1. Bez obrasca", name: "Slika uz svako slovo", file: "copies", title: "Svako slovo nosi svoju sliku", height: 340,
    time: "O(n · p)", space: "O(n · p)",
    lead: "Slovo na strani je struktura koja ima sve što joj treba: sliku i mesto. Nezavisna je, lako se kopira i briše, i tačna je. Samo je ogromna.",
    pro: "Nema deljenja ni tabele; izmena jednog slova ne može da utiče na drugo; najmanje kad se ništa ne ponavlja", con: "Ista slika se crta i čuva za svaku pojavu; izmena oblika traži obilazak svih kopija",
    article: [
      ["Zašto je ovo razuman početak", `
        <p>Struktura koja sama sadrži svoje podatke je u Rustu najlakša za rad: nema pozajmica, nema vlasnika, i može da se pošalje u drugu nit. Dok je slika mala ili slova malo, tako treba i da ostane.</p>`],
      ["Šta se plaća", `
        <p>Plaća se dvaput. Memorija je 264 bajta po slovu, od čega 2 bajta kažu nešto novo. I vreme: <code>rasterize</code> se poziva za svaku pojavu, a pravo crtanje iz fonta je skuplje od svega ostalog u ovom programu.</p>
        <p>Odakle 264? Slika je 256, znak 4, mesto 2, a još 2 bajta su dopuna, jer <code>char</code> traži adresu deljivu sa 4.</p>`],
      ["Skrivena cena: izmena", `
        <p>Ako korisnik promeni font, oblik slova A mora da se zameni u svakoj kopiji. Jedna propuštena kopija i na strani stoje dva različita slova A. Podatak koji je jedan, a čuva se na mnogo mesta, uvek može da se raziđe.</p>`],
      ["Složenost", "<p>Za n slova i p bajtova slike: n crtanja i n · p bajtova. Ne zavisi od toga koliko se slova ponavljaju.</p>"],
    ],
    frames(input) {
      const { letters, kinds } = read(input.text), f = [], n = letters.length;
      letters.forEach((l, i) => {
        const k = times(letters, l.ch, i);
        f.push({ n: i + 1, now: i, hl: ["let glyph = rasterize(letter);"], say: k
          ? `${code(l.ch)} je već nacrtano, puta: ${k}. Crta se <b>ponovo</b>, i dobija još jednu istu sliku.`
          : i ? `${code(l.ch)} je novo, i slika je potrebna.` : `Prvo slovo, ${code(l.ch)}: nacrta se slika i upiše u samo slovo. Zauzeto je ${code(COPY)} bajta.` });
      });
      f.push({ n, now: -1, hl: ["placed.push(Placed { glyph, x });"], say: `Slova je ${code(n)}, slika takođe ${code(n)}, a različitih samo ${code(kinds.length)}. Suvišnih slika: ${code(n - kinds.length)}.` });
      const c = commonest(read(input.text)), t = times(letters, c);
      f.push({ n, now: -1, c, answer: n * COPY, hl: ["size_of_val(placed)"], say: `Ukupno ${code(num(n * COPY))} bajtova. A kad se promeni oblik slova ${code(c)}, treba ispraviti kopija: ${code(t)}. ${t > 1 ? "Propusti li se jedna, na strani su dva različita oblika istog slova." : ""}` });
      return f;
    },
    draw(f, input) {
      const p = read(input.text), { letters } = p, m = [mark.text("t", 24, 22, "slova na strani", { cls: "label", size: 14 })];
      m.push(...row(p, (_, i) => ({ state: i === f.now ? "active" : i < f.n ? "seen" : "idle" })));
      for (let i = 0; i < f.n; i++) {
        const l = letters[i], x = cellX(p.cols, l.at), again = times(letters, l.ch, i) > 0;
        m.push(mark.link(`w${i}`, x + SW / 2, TOP + 38, x + SW / 2, 109, { arrow: true, state: i === f.now ? "active" : "idle" }),
          ...box(`g${i}`, { x, y: 112, w: SW, h: 62 }, l.ch, { size: 18, lines: ["260"], state: f.c ? (l.ch === f.c ? "compare" : "idle") : again && (i === f.now || f.now < 0) ? "compare" : i === f.now ? "active" : "seen" }));
      }
      m.push(mark.text("gl", 24, 200, "slike, po 260 bajtova sa oznakom slova", { cls: "label", size: 14 }));
      m.push(...bar("m", 262, f.n * GLYPH, f.n * (COPY - GLYPH), letters.length * COPY, "compare", "zauzeto"));
      return m;
    },
  };

  // ---------- 2. Rc i fabrika ----------
  const shared = {
    id: "deljenje", tab: "2. Flyweight", name: "Deljenje kroz Rc", file: "shared", title: "Mnogo slova, jedna slika po obliku", height: 340,
    time: "O(n + d · p)", space: "O(n + d · p)",
    lead: "Slika se odvaja od mesta. Fabrika pamti šta je već nacrtano i za poznato slovo vraća istu sliku, a slovo na strani drži samo pokazivač i svoje mesto.",
    pro: "Slike zavise od broja oblika, ne slova; slika živi dok je iko koristi, i bez fabrike", con: "16 bajtova po slovu i brojanje vlasnika; bez ponavljanja troši više od kopija; Rc ne ide u drugu nit",
    article: [
      ["Ideja", `
        <p><code>Glyph</code> je <i>Flyweight</i>: deljen i nepromenljiv. <code>GlyphFactory</code> jemči da za jedno slovo postoji najviše jedna slika. <code>Placed</code> nosi spoljno stanje, mesto u redu, zajedno sa pokazivačem na ono zajedničko.</p>`],
      ["Zašto slika ne sme da se menja", `
        <p>Na istu sliku gleda svako A na strani. Kad bi jedno od njih moglo da je oboji, obojila bi se sva. U knjizi je to pravilo koje treba poštovati. U Rustu ga čuva prevodilac: <code>Rc&lt;Glyph&gt;</code> daje samo <code>&amp;Glyph</code>, pa <code>glyph.pixels[0] = 255</code> ne može da se prevede.</p>`],
      ["Kada se ne isplati", `
        <p>Za svaku pojavu plaća se pokazivač i mesto, 16 bajtova, bez obzira na deljenje. Ako je svako slovo drugačije, to se dodaje na isti broj slika. Primer „Bez ponavljanja“ pokazuje: 7 slova zauzima 1932 bajta, a kopije 1848.</p>
        <p>Uštede ima kad je deljeni deo veliki u odnosu na pokazivač <b>i</b> kad se zaista ponavlja. Deljenje jednog <code>u32</code> je uvek gubitak.</p>`],
      ["Zamke", `
        <ul><li><b>Fabrika drži sve zauvek.</b> Mapa je i sama vlasnik, pa slika nikad ne nestane, ni kad se slovo obriše sa strane. Ako je to problem, mapa čuva <code>Weak</code>.</li>
        <li><b>Zaobiđena fabrika.</b> Ko pozove <code>Rc::new(rasterize('A'))</code> mimo nje, dobije drugo A. Zato je <code>rasterize</code> privatna funkcija.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>entry(letter).or_insert_with(…)</code> traži ključ jednom, a zatvorenje izvrši samo kad ga nema. Sa <code>or_insert(Rc::new(rasterize(letter)))</code> slika bi se crtala svaki put, pa bacala.</p>
        <p>Uz svaku sliku <code>Rc</code> drži i dva brojača, još 16 bajtova, a svoje zauzima i mapa. Na stranici su uračunate samo slike i slova, i to piše uz funkciju <code>bytes</code>.</p>`],
      ["Složenost", "<p>Za n slova, d oblika i p bajtova po slici: n traženja u mapi i d crtanja. Memorija je n · 16 + d · 260.</p>"],
    ],
    frames(input) {
      const { letters, kinds } = read(input.text), f = [], n = letters.length, made = [];
      letters.forEach((l, i) => {
        const known = made.includes(l.ch), k = times(letters, l.ch, i);
        if (!known) made.push(l.ch);
        f.push({ n: i + 1, now: i, fresh: !known, hl: [known ? "Rc::clone(shared)" : ".or_insert_with(|| Rc::new(rasterize(letter)));"], say: known
          ? `${code(l.ch)} je u mapi. ${k === 1 ? `Vraća se pokazivač na <b>istu</b> sliku; zauzeće raste za ${code(SHARED)} bajtova.` : `Još jedna strelica ka istoj slici, ukupno ${code(k + 1)}.`}`
          : i ? `${code(l.ch)} fabrika još nema, pa ga crta, jednom.` : `Fabrika je prazna. ${code(l.ch)} se crta i pamti, a slovo na strani dobija pokazivač.` });
      });
      const all = n * SHARED + kinds.length * GLYPH, was = n * COPY;
      f.push({ n, now: -1, end: true, answer: all, hl: ["size_of_val(placed)"], say: `Slova ${code(n)}, slika ${code(kinds.length)}. Zauzeto je ${code(num(all))} bajtova, a sa kopijama ${code(num(was))}. ${all < was ? "Svako sledeće poznato slovo staje samo 16 bajtova." : "Ponavljanja je premalo, pa su pokazivači <b>čist trošak</b>."}` });
      return f;
    },
    draw(f, input) {
      const p = read(input.text), { letters, kinds } = p, made = [...new Set(letters.slice(0, f.n).map((l) => l.ch))], now = letters[f.now]?.ch;
      const m = [mark.text("t", 24, 22, "slova na strani: pokazivač i mesto", { cls: "label", size: 14 }), ...row(p, (_, i) => ({ state: i === f.now ? "active" : i < f.n ? "seen" : "idle" }))];
      for (let i = 0; i < f.n; i++) {
        const l = letters[i], r = glyphBox(kinds.length, kinds.indexOf(l.ch), 162, 58), k = times(letters, l.ch), j = times(letters, l.ch, i), spread = Math.min(r.w - 12, (k - 1) * 12);
        m.push(mark.link(`w${i}`, cellX(p.cols, l.at) + SW / 2, TOP + 38, r.x + r.w / 2 + (k > 1 ? (j / (k - 1) - 0.5) * spread : 0), r.y - 3, { arrow: true, state: i === f.now ? "active" : "idle" }));
      }
      made.forEach((ch, i) => m.push(...box(`g${i}`, glyphBox(kinds.length, i, 162, 58), ch, { size: 18, lines: [`×${times(letters, ch, f.n)}`], state: ch === now ? (f.fresh ? "active" : "found") : f.end ? "found" : "seen" })));
      m.push(mark.text("gl", 24, 244, "fabrika: po jedna slika, i broj slova koja na nju gledaju", { cls: "label", size: 14 }));
      m.push(...bar("m", 262, made.length * GLYPH, f.n * SHARED, letters.length * COPY, "found", "Rc"), ...bar("o", 300, f.n * COPY, 0, letters.length * COPY, "ghost", "kopije"));
      return m;
    },
  };

  // ---------- 3. redni broj ----------
  const indexed = {
    id: "indeks", tab: "3. Redni broj", name: "Redni broj u tabeli", file: "indexed", title: "Umesto pokazivača, broj od dva bajta", height: 340,
    time: "O(n · d + d · p)", space: "O(n + d · p)", best: true,
    lead: "Slike su u običnom <code>Vec</code>, a slovo pamti redni broj svoje. Strana drži i tabelu i slova, pa broj uvek ima uz sebe tabelu kojoj pripada.",
    pro: "4 bajta po slovu, bez brojanja vlasnika; slova su Copy podaci koje možeš da sačuvaš u fajl ili pošalješ drugoj niti", con: "Broj bez prave tabele ne znači ništa; jedna slika ne može da se ukloni a da se ostali brojevi ne pomere",
    article: [
      ["Ideja je ista, pokazivač je drugačiji", `
        <p>I ovde se slika čuva jednom, a mesto uz slovo. Samo što „koja slika“ više nije adresa od 8 bajtova, nego mesto u tabeli. Za najviše 65.536 različitih slika dovoljna su 2 bajta, pa je <code>Placed</code> ukupno 4 umesto 16.</p>`],
      ["Zašto je ovde izabrano", `
        <p>Deljenje kroz <code>Rc</code> rešava pitanje „ko poslednji gasi svetlo“. Ovde tog pitanja nema: strana nastaje cela i nestaje cela, zajedno sa slikama. Brojanje vlasnika bi plaćalo uslugu koja se ne koristi.</p>
        <p>Za knjigu od 500.000 slova to je 2 miliona bajtova umesto 8 miliona, a slike su u oba slučaja nevažne.</p>`],
      ["Zamke", `
        <ul><li><b>Broj iz tuđe tabele.</b> <code>glyph: 2</code> sa jedne strane na drugoj pokazuje sasvim drugo slovo, i prevodilac to ne vidi. Zato su polja strane <code>Page</code> privatna, a do slike se dolazi kroz <code>image</code>.</li>
        <li><b>Brisanje iz sredine.</b> <code>glyphs.remove(1)</code> pomera sve brojeve iza. Ili se ne briše, ili se prazno mesto čuva za sledeću sliku.</li>
        <li><b>Traženje.</b> <code>position</code> ide redom kroz tabelu. Za šezdesetak oblika je to u redu, a za hiljade uz <code>Vec</code> treba i mapa od slova do broja.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>as u16</code> bi preveliki broj tiho odsekao i pokazao pogrešno slovo. <code>u16::try_from</code> vraća grešku, pa <code>typeset</code> vraća <code>None</code> umesto loše strane.</p>
        <p>Pokazivači unutar iste strukture, gde bi slovo držalo <code>&amp;Glyph</code> iz tabele u istoj strani, u običnom Rustu nisu mogući. Redni broj je uobičajen izlaz iz toga.</p>`],
      ["Složenost", "<p>Za n slova i d oblika: najviše n · d poređenja znakova i d crtanja. Memorija je n · 4 + d · 260, bez mape i bez brojača.</p>"],
    ],
    frames(input) {
      const { letters, kinds } = read(input.text), f = [], n = letters.length, made = [];
      letters.forEach((l, i) => {
        const known = made.includes(l.ch);
        if (!known) made.push(l.ch);
        const at = made.indexOf(l.ch);
        f.push({ n: i + 1, now: i, fresh: !known, hl: [known ? "let known = self.glyphs.iter().position(|g| g.letter == letter);" : "self.glyphs.push(rasterize(letter));"], say: known
          ? `${code(l.ch)} je u tabeli na mestu ${code(at)}. Slovo pamti samo taj broj.`
          : i ? `${code(l.ch)} je novo: slika ide na kraj tabele, na mesto ${code(at)}.` : `Prva slika, ${code(l.ch)}, ide u tabelu na mesto ${code(0)}. Slovo pamti <code>0</code> i svoje mesto u redu, ukupno 4 bajta.` });
      });
      const all = n * INDEX + kinds.length * GLYPH, rc = n * SHARED + kinds.length * GLYPH;
      f.push({ n, now: -1, read: Math.floor((n - 1) / 2), hl: ["&self.glyphs[usize::from(placed.glyph)]"], say: `Pri prikazu se ide obrnuto: broj ${code(kinds.indexOf(letters[Math.floor((n - 1) / 2)].ch))} uz slovo je mesto u tabeli, i tamo je slika. Jedno čitanje više nego kod kopija.` });
      f.push({ n, now: -1, end: true, answer: all, hl: ["size_of_val(self.placed())"], say: `Zauzeto je ${code(num(all))} bajtova, kroz ${code("Rc")} ${code(num(rc))}, a sa kopijama ${code(num(n * COPY))}. Iste slike, a uz svako slovo 4 bajta umesto 16.` });
      return f;
    },
    draw(f, input) {
      const p = read(input.text), { letters, kinds } = p, made = [...new Set(letters.slice(0, f.n).map((l) => l.ch))], at = f.read ?? f.now, now = letters[at]?.ch;
      const m = [mark.text("t", 24, 22, "slova na strani: redni broj i mesto", { cls: "label", size: 14 }), ...row(p, (_, i) => ({ state: i === at ? "active" : i < f.n ? "seen" : "idle" }))];
      for (let i = 0; i < f.n; i++) m.push(mark.cell(`i${i}`, cellX(p.cols, letters[i].at), 76, SW, 28, kinds.indexOf(letters[i].ch), { size: 15, state: i === at ? "active" : "idle" }));
      made.forEach((ch, i) => {
        const r = glyphBox(kinds.length, i, 162, 58);
        m.push(...box(`g${i}`, r, ch, { size: 18, lines: [`[${i}]`], state: ch === now ? (f.fresh ? "active" : "found") : f.end ? "found" : "seen" }));
        if (ch === now) m.push(mark.link("go", cellX(p.cols, letters[at].at) + SW / 2, 106, r.x + r.w / 2, r.y - 3, { arrow: true, state: f.fresh ? "active" : "found" }));
      });
      m.push(mark.text("gl", 24, 244, "glyphs: Vec<Glyph>, u uglastim zagradama je mesto", { cls: "label", size: 14 }));
      m.push(...bar("m", 262, made.length * GLYPH, f.n * INDEX, letters.length * COPY, "found", "broj"), ...bar("o", 300, f.n * COPY, 0, letters.length * COPY, "ghost", "kopije"));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: redni broj u tabeli",
    verdict: () => `<p>Kopije su tačne, ali čuvaju istu sliku onoliko puta koliko ima slova. Deljenje kroz <code>Rc</code> i redni broj čuvaju je jednom. Pošto strana i njene slike nastaju i nestaju zajedno, brojanje vlasnika ne donosi ništa, a redni broj je četiri puta manji uz svako slovo.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad slike žive duže od jedne strane, ili ih koristi više delova programa koji nestaju u nepoznatom redu. Tada <code>Rc</code> (ili <code>Arc</code> za niti) sam zna kada slika više nikom ne treba.</li>
      <li><b>Kad ne deliti uopšte:</b> kad je deljeni deo mali, ili se retko ponavlja. Za sedam različitih slova kopije su jednake ili manje od ostalih.</li>
      <li><b>Memorija je izračunata</b> iz stvarnih veličina tipova, testom. Brzina nije merena.</li></ul>`,
    article: [
      ["Koliko zauzima, u bajtovima", `
        <table><thead><tr><th>tekst</th><th>kopije</th><th>Rc</th><th>redni broj</th></tr></thead><tbody>
        <tr><td>po slovu</td><td>264</td><td>16</td><td>4</td></tr>
        <tr><td>po obliku</td><td>0</td><td>260</td><td>260</td></tr>
        <tr><td><code>ABCDEFG</code>, 7 slova i 7 oblika</td><td>1.848</td><td>1.932</td><td>1.848</td></tr>
        <tr><td><code>ANA BERE BANANE</code>, 13 i 5</td><td>3.432</td><td>1.508</td><td>1.352</td></tr>
        <tr><td>knjiga, 500.000 i 60</td><td>132.000.000</td><td>8.015.600</td><td>2.015.600</td></tr></tbody></table>
        <p>Kod <code>Rc</code> nisu uračunati mapa i po 16 bajtova brojača uz svaku sliku.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>kopije</th><th>Rc</th><th>redni broj</th></tr></thead><tbody>
        <tr><td>boja za svako slovo posebno</td><td>polje u <code>Placed</code></td><td>polje u <code>Placed</code></td><td>polje u <code>Placed</code></td></tr>
        <tr><td>drugi font za celu stranu</td><td>sve slike iznova</td><td>nova fabrika i nova strana</td><td>zameni slike u tabeli, brojevi ostaju</td></tr>
        <tr><td>ukloni slike koje niko ne koristi</td><td>radi se samo</td><td><code>Weak</code> u mapi</td><td>teško, brojevi se pomeraju</td></tr>
        <tr><td>iste slike na više strana</td><td>ne deli</td><td>ista fabrika</td><td>tabela mora da izađe iz strane</td></tr>
        <tr><td>rad iz više niti</td><td>može</td><td>traži <code>Arc</code></td><td>može</td></tr>
        <tr><td>sačuvaj stranu u fajl</td><td>može, velika</td><td>pokazivači se prevode u brojeve</td><td>može odmah</td></tr></tbody></table>`],
      ["Primeri iz prakse", `
        <p>Prevodilac <code>rustc</code> radi kao treće rešenje: svako ime iz programa čuva se jednom u tabeli, a svuda se nosi <code>Symbol</code>, omotan broj od 32 bita. Poređenje dva imena je tada poređenje dva broja.</p>
        <p>U standardnoj biblioteci drugom rešenju odgovara <code>Arc&lt;str&gt;</code>: isti tekst deli mnogo vlasnika, i ne može da se menja. Biblioteka daje deljenje, ali ne i fabriku; ko želi da se isti tekst prepozna, mapu pravi sam.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Pozajmica</b> <code>Placed&lt;'a&gt; { glyph: &amp;'a Glyph }</code>. Dobra je kad tabela već postoji i živi duže od strane, na primer kad je font učitan pri pokretanju. Zauzima isto koliko i <code>Rc</code>, bez brojača.</li>
        <li><b><code>static</code> tabela.</b> Kad su svi oblici poznati pri prevođenju, ni fabrika nije potrebna.</li>
        <li><b>Sažimanje cele strane.</b> Rešava istu muku, ali tada se slovo ne može pročitati bez raspakivanja.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 24, y: 24, w: 150, h: 54 }, fac: { x: 300, y: 24, w: 180, h: 54 }, fly: { x: 570, y: 24, w: 166, h: 54 }, ctx: { x: 300, y: 150, w: 180, h: 72 } };
  const structure = {
    label: "Uloge u obrascu Flyweight i veze među njima", height: 246,
    frames: () => [
      { on: ["fly"], w: "", say: "<b>Flyweight</b>, ovde <code>Glyph</code>, sadrži samo ono što je isto za svaku pojavu. Ne menja se posle pravljenja." },
      { on: ["fac", "fly"], w: "m", say: "<b>FlyweightFactory</b> pravi sliku kad je prvi put neko zatraži, a posle vraća istu." },
      { on: ["client", "fac"], w: "a", say: "<b>Client</b>, funkcija <code>typeset</code>, nikad ne crta sam. Uvek pita fabriku." },
      { on: ["ctx", "fly"], w: "p", say: "<b>Spoljno stanje</b> ostaje uz svako slovo, zajedno sa pokazivačem. Ovih kutija ima mnogo, a onih gore desno malo." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), g = (k) => (f.w === k ? "active" : "idle");
      return [
        ...box("client", S.client, "typeset", { lines: ["Client"], state: st("client") }), ...box("fac", S.fac, "GlyphFactory", { lines: ["get(letter)"], state: st("fac") }), ...box("fly", S.fly, "Glyph", { lines: ["letter, pixels"], state: st("fly") }),
        ...box("ctx", S.ctx, "Placed", { lines: ["x: svoje mesto", "glyph: pokazivač"], state: st("ctx") }),
        ...wire("a", S.client, S.fac, { state: g("a") }), ...wire("m", S.fac, S.fly, { state: g("m") }), ...wire("p", S.ctx, S.fly, { state: g("p") }),
        mark.link("c1", 99, 81, 99, 186, { state: g("a") }), mark.link("c2", 99, 186, 297, 186, { arrow: true, state: g("a") }), mark.text("cn", 112, 176, "pravi mnogo", { size: 12 }),
      ];
    },
  };
  // Zamka: upis u deljeni deo menja sva slova.
  const spots = [0, 1, 2].map((i) => ({ x: 60 + i * 120, y: 34, w: 90, h: 50 }));
  const trap = {
    label: "Zašto se deljeno ne sme menjati", height: 230,
    frames: () => [
      { step: 0, say: "Tri slova A gledaju na istu sliku. Korisnik želi da samo srednje bude crveno." },
      { step: 1, say: "Upis boje u sliku oboji <b>sva tri</b>. U Rustu se ovo i ne prevodi, jer <code>Rc</code> daje samo čitanje." },
      { step: 2, say: "Ispravno: boja je spoljno stanje, pa ide uz slovo. Slika ostaje jedna i siva, a boji se pri crtanju." },
      { step: 3, say: "Ako baš oblik treba da bude drugačiji, to je nova slika. <code>Rc::make_mut</code> napravi kopiju za to slovo, a ostala dva ne primete." },
    ],
    draw(f) {
      const s = f.step, g = { x: 180, y: 150, w: 90, h: 58 }, g2 = { x: 440, y: 150, w: 110, h: 58 }, m = [];
      spots.forEach((r, i) => {
        const red = s === 1 || (s === 2 && i === 1), other = s === 3 && i === 1;
        m.push(...box(`s${i}`, r, "A", { size: 18, lines: s === 2 ? [i === 1 ? "crveno" : "crno"] : [], state: red ? "compare" : other ? "active" : "idle" }));
        m.push(...wire(`w${i}`, r, other ? g2 : g, { state: s === 1 ? "compare" : other ? "active" : "idle" }));
      });
      m.push(...box("g", g, "A", { size: 18, lines: [s === 1 ? "crvena" : "siva"], state: s === 1 ? "compare" : s === 2 ? "found" : "seen" }));
      if (s === 3) m.push(...box("g2", g2, "A", { size: 18, lines: ["nova slika"], state: "active" }));
      m.push(mark.text("n", 470, 64, ["boja: u slici?", "boja: u slici", "boja: uz slovo", "oblik: nova slika"][s], { size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Flyweight", group: "Structural", home: "patterns/index.html", strict: true,
    summary: "Ono što je isto u mnogo objekata čuva se jednom, a uz svaki objekat ostaje samo ono po čemu se razlikuje.",
    input: {
      fields: [{ id: "text", label: "tekst", size: 24 }],
      presets: [
        { label: "ANA BERE BANANE", values: { text: "ANA BERE BANANE" } },
        { label: "Bez ponavljanja", values: { text: "ABCDEFG" } },
        { label: "Jedno slovo mnogo puta", values: { text: "AAAAAAAAAAAA" } },
        { label: "SAVA TEČE", values: { text: "SAVA TEČE" } },
      ],
      parse({ text }) {
        const t = text.trim();
        if ([...t].length > 15 || [...t].filter((c) => c !== " ").length < 2) throw new Error("Tekst treba da ima bar 2 slova i najviše 15 znakova.");
        if (!/^[\p{L}\d ]+$/u.test(t)) throw new Error("Samo slova, cifre i razmaci.");
        return { text: t };
      },
      random(rnd) {
        const kinds = 1 + Math.floor(rnd() * 12);
        return { text: Array.from({ length: 2 + Math.floor(rnd() * 14) }, (_, i) => (i > 1 && rnd() < 0.1 ? " " : "ABCDEFGHIJKL"[Math.floor(rnd() * kinds)])).join("").trim() };
      },
      valid({ text }, answer, scene) {
        const solid = text.replace(/ /g, ""), n = [...solid].length, d = new Set(solid).size;
        return answer === { zadatak: d, kopije: 264 * n, deljenje: 16 * n + 260 * d, indeks: 4 * n + 260 * d }[scene.id];
      },
    },
    scenes: [task, copies, shared, indexed],
    compare,
    deep: {
      title: "Flyweight, dublje",
      figures: { "Struktura": structure, "Rešenje": trap },
      article: [
        ["Problem", `
          <p>Program drži ogroman broj sitnih objekata: slova na strani, drveće u igri, oznake na mapi. Svaki ima nešto svoje, ali većina njegovih bajtova je ista kao kod hiljade drugih. Memorija se puni prepisima.</p>
          <p>Greška se retko vidi u probi. Sa sto slova je sve u redu, a sa pola miliona program zauzima više od sto megabajta da bi čuvao šezdeset sličica.</p>`],
        ["Rešenje", `
          <p>Podeli polja na ona koja zavise od <b>vrste</b> i ona koja zavise od <b>pojave</b>. Prva se čuvaju jednom po vrsti, druga uz svaku pojavu, zajedno sa uputom na zajednički deo.</p>
          <p>Zajednički deo posle toga ne sme da se menja, jer bi izmena stigla svuda. Na figuri se vidi gde onda ide ono što neko želi da promeni samo kod sebe.</p>`],
        ["Analogija", `
          <p>Slagač u staroj štampariji bi za svako A uzimao novo olovno slovo. Flyweight je pečat: pečat je jedan, a otisaka ima koliko treba. Otisak se razlikuje samo po mestu i boji mastila, a oblik je uvek onaj sa pečata.</p>`],
        ["Struktura", `
          <ul><li><b>Flyweight</b>: <code>Glyph</code>, deljen i nepromenljiv (unutrašnje stanje).</li>
          <li><b>FlyweightFactory</b>: <code>GlyphFactory</code>, ili kod trećeg rešenja sama tabela u <code>Page</code>.</li>
          <li><b>Context</b>: <code>Placed</code>, mesto i uput (spoljno stanje).</li>
          <li><b>Client</b>: <code>typeset</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Objekata je mnogo i memorija je stvaran problem, izmeren, a ne pretpostavljen.</li>
          <li>Veći deo svakog objekta se ponavlja, i taj deo je znatno veći od pokazivača.</li>
          <li>Ono što se deli ne mora da se menja po pojedinačnom objektu.</li></ul>
          <p>Ne primenjuje se kad objekat ima desetak bajtova, ni kad je skoro svaki drugačiji. Tada ostaje samo cena uputa i teže praćenje šta čemu pripada.</p>`],
        ["Kako se implementira", `
          <ol><li>Izmeri: <code>size_of</code> za ceo objekat i za deo koji se ponavlja, pa pomnoži sa stvarnim brojem objekata i vrsta.</li>
          <li>Prebaci ponovljeni deo u svoj tip, bez metoda koje ga menjaju.</li>
          <li>Izaberi uput: redni broj kad postoji jedan vlasnik za sve, <code>Rc</code> ili <code>Arc</code> kad vlasnika ima više, pozajmica kad tabela već živi dovoljno dugo.</li>
          <li>Napravi jedno mesto koje pravi deljene objekte, i sakrij funkciju za pravljenje od ostalih.</li>
          <li>Testiraj da dve iste pojave dele isti objekat (<code>Rc::ptr_eq</code> ili isti broj), a različite ne.</li>
          <li>Ponovo izmeri. Ako ušteda nije velika, vrati se na kopije.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> slike zauzimaju isto za stranu i za celu knjigu, jer zavise od broja oblika.</li>
          <li><b>Za:</b> skupo crtanje se radi jednom po obliku, a ne po slovu.</li>
          <li><b>Protiv:</b> do piksela se stiže u dva koraka. Kod prikaza slovo po slovo to znači skakanje po memoriji.</li>
          <li><b>Protiv:</b> „oblik slova“ i „slovo na strani“ postaju dva tipa, pa ko čita kod mora da zna zašto su razdvojeni.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../singleton/index.html"><b>Singleton</b></a> je jedan objekat te vrste u celom programu. Ovde ih je po jedan za svako slovo, i ima ih više.</li>
          <li><a href="../prototype/index.html"><b>Prototype</b></a> je suprotna odluka: nov objekat je kopija, da bi smeo nezavisno da se menja.</li>
          <li><a href="../composite/index.html"><b>Composite</b></a> često ima mnogo istih listova, pa listovi mogu da budu deljeni.</li>
          <li><a href="../factory_method/index.html"><b>Factory Method</b></a> bira <i>koji</i> tip da napravi. Fabrika ovde bira da li uopšte da pravi.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/flyweight" target="_blank" rel="noopener">Flyweight</a>.</p>`],
      ],
    },
  });
})();
