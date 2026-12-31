// Knuth-Morris-Pratt: sva pojavljivanja reči u tekstu. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const S = 36, P = 42, Y1 = 46, Y2 = 112, Y3 = 176, BASE = 330, HEIGHT = 360, NONE = "nema";
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  /** „poklapa se 5 slova“, ali „poklapaju se 3 slova“. */
  const agree = (n, many, few) => plural(n, many, few, many);
  const times = (n) => `${n} ${plural(n, "poređenje", "poređenja", "poređenja")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const P28 = "../../problems/leetcode_0028_first_occurrence/index.html", P214 = "../../problems/leetcode_0214_shortest_palindrome/index.html";

  // ---------- bajtovi ----------
  // Polje je jedan bajt: { b: vrednost, t: natpis }. Naša slova imaju dva bajta, pa i dva polja.
  const bytes = (s) => [...s].flatMap((c) => {
    const p = c.codePointAt(0);
    return p < 128 ? [{ b: p, t: c }] : [0xc0 | (p >> 6), 0x80 | (p & 63)].map((b) => ({ b, t: b.toString(16).toUpperCase() }));
  });
  const str = (units) => units.map((u) => u.t).join(units.some((u) => u.t.length > 1) ? " " : "");
  const same = (a, b) => a.b === b.b;
  /** Deo reči ili teksta u kodu; prazan deo se ne ispisuje. */
  const part = (units, from, to) => code(esc(str(units.slice(from, to))));
  const one = (u) => code(esc(u.t));
  const list = (hits) => (hits.length ? hits.join(", ") : NONE);
  const spots = (hits) => `${hits.length === 1 ? "mestu" : "mestima"} ${hits.map(code).join(", ")}`;

  const borders = (w) => { const b = [0]; for (let i = 1, l = 0; i < w.length; i++) { while (l && !same(w[i], w[l])) l = b[l - 1]; if (same(w[i], w[l])) l++; b[i] = l; } return b; };
  /** KMP sa izborom šta raditi posle promašaja i posle pogotka; služi da pokaže dve pogrešne verzije. */
  function search(t, w, missToZero = false, hitToZero = false) {
    const b = borders(w), hits = [];
    let k = 0;
    if (!w.length) return hits;
    t.forEach((c, i) => {
      while (k && !same(c, w[k])) k = missToZero ? 0 : b[k - 1];
      if (same(c, w[k])) k++;
      if (k === w.length) { hits.push(i + 1 - k); k = hitToZero ? 0 : b[k - 1]; }
    });
    return hits;
  }

  // ---------- zajedničko crtanje ----------
  const col = (i, { t, w }) => { const n = Math.max(t.length, w.length); return 100 + (W - 120 - (n * P - (P - S))) / 2 + i * P; };
  /** Red polja od kolone `at`; deo koji viri preko desne ivice scene se ne crta. */
  const cells = (key, y, units, at, input, look) => units.flatMap((u, j) => {
    const x = col(at + j, input), o = look(j);
    return !o || x + S > W ? [] : [mark.cell(key + j, x, y, S, S, u.t, { size: 18, ...o })];
  });
  const side = (key, y, text) => label("s" + key, 20, y + 23, text);
  /** Stubići ispod polja: po jedan broj za svako mesto. */
  function bars(values, input, name, unit, look = () => "seen") {
    return [label("bl", 20, BASE + 16, name), ...values.flatMap((v, i) => {
      if (v == null) return [];
      const x = col(i, input);
      return [...(v ? [mark.cell("h" + i, x + 6, BASE - v * unit, S - 12, v * unit, "", { state: look(i) })] : []), mark.text("v" + i, x + S / 2, BASE + 16, String(v), { anchor: "middle", size: 14, cls: "strong" })];
    })];
  }
  /** Pojavljivanja kao trake ispod teksta; ona koja se preklapaju idu u različite redove. */
  function strips(hits, input) {
    const ends = [];
    return hits.map((at) => {
      let r = ends.findIndex((e) => e <= at);
      if (r < 0) r = ends.length;
      ends[r] = at + input.w.length;
      return mark.cell("hit" + at, col(at, input), Y2 + r * 19, input.w.length * P - (P - S), 16, at, { size: 12, state: "found" });
    });
  }
  const inHit = (hits, m, i) => hits.some((at) => i >= at && i < at + m);
  const textRow = (input, look) => cells("t", Y1, input.t, 0, input, (i) => ({ sub: String(i), state: look(i) }));
  const finale = (f, input) => [side("t", Y1, "tekst"), ...textRow(input, (i) => (inHit(f.hits, input.w.length, i) ? "found" : "dim")), ...(f.hits.length ? [label("sh", 20, Y2 + 13, "nađeno"), ...strips(f.hits, input)] : [])];
  const top = (left, middle, right) => [left && label("cl", 20, 24, left), middle && mark.text("cm", W / 2, 24, middle, { anchor: "middle", cls: "strong", size: 14 }), right && label("cr", W - 20, 24, right, { anchor: "end" })].filter(Boolean);
  const verdictOf = (hits) => (hits.length ? `Reč počinje na ${spots(hits)}.` : `Reč se u tekstu ne javlja, pa je spisak prazan.`);
  const overlap = (hits, m) => hits.find((at, i) => i && at < hits[i - 1] + m);
  /** Dodatak prvom kadru kad u unosu ima naših slova. */
  const utfNote = ({ t, w, word }) => ([...t, ...w].some((u) => u.t.length > 1) ? ` Svako polje je jedan <b>bajt</b>. Naše slovo zauzima dva, pa umesto njega stoje dva heksadekadna broja${word ? `; traži se ${code(esc(word))}` : ""}. „Slovo“ u objašnjenjima zato znači jedno polje.` : "");

  // ---------- 0. zadatak ----------
  /** Mesto koje najbolje pokazuje zapažanje: promašaj posle što više poklopljenih, sa što dužim ostatkom. */
  function event({ t, w }) {
    const b = borders(w);
    let best = null;
    for (let at = 0; at < t.length; at++) {
      let k = 0;
      while (k < w.length && at + k < t.length && same(t[at + k], w[k])) k++;
      if (!k || (k < w.length && at + k === t.length)) continue;
      const score = (k < w.length ? 100 : 0) + b[k - 1] * 10 + k;
      if (!best || score > best.score) best = { at, k, score, keep: b[k - 1] };
    }
    return best;
  }
  const SY = 160, SH = 24, SP = 28;

  const task = {
    id: "zadatak", tab: "Zadatak", title: "Posle promašaja je pročitani deo teksta već poznat", height: 372,
    lead: "Dati su tekst i reč. Nađi <b>sva</b> mesta na kojima reč počinje u tekstu, i ona koja se međusobno preklapaju.",
    article: [
      ["Zadatak svojim rečima", `
        <p>To je pretraga iz svakog programa za tekst, samo bez stajanja na prvom pogotku. Funkcija dobija tekst dužine <code>n</code> i reč dužine <code>m</code>, a vraća spisak mesta, rastući:</p>
        <pre>find_all("abababacababaca", "ababaca")  →  [2, 8]
find_all("aaaa", "aa")                  →  [0, 1, 2]
find_all("abc", "x")                    →  []</pre>
        <p>Dva pojavljivanja smeju da dele slova. Na početnom primeru prvo zauzima mesta 2–8, a drugo 8–14, pa je slovo na mestu 8 u oba. Ko traži samo prvo mesto, stane na prvom članu spiska; to je zadatak <a href="${P28}">Find the Index of the First Occurrence</a>.</p>`],
      ["Ključno zapažanje", `
        <p>Reč se poklopila u prvih <code>k</code> slova, a sledeće ne odgovara. Deluje kao neuspeh, ali saznali smo mnogo: poslednjih <code>k</code> slova teksta su <b>tačno prvih k slova reči</b>. Tekst više ne treba gledati da bi se znalo šta tamo piše.</p>
        <p>Pitanje „sme li reč da počne malo dalje, unutar pročitanog“ postaje pitanje o samoj reči: da li se njen početak poklapa sa njom samom, pomerenom za toliko. To su redovi „pomak 1, 2, 3…“ na slici, i u njima nema nijednog slova teksta.</p>
        <p>Pošto odgovor ne zavisi od teksta, može da se izračuna <b>unapred</b>, jednom za svako <code>k</code>.</p>`],
      ["Zašto baš prvi pomak koji se slaže", `
        <ul><li><b>Manji pomak je nemoguć.</b> Bar jedno slovo se tu već sudara, i to se zna bez čitanja.</li>
        <li><b>Veći pomak je preuranjen.</b> Prvi koji se slaže još može da postane pogodak. Ko ga preskoči, može da ga izgubi.</li></ul>
        <p>Najmanji ispravan pomak ostavlja najviše poklopljenih slova. Zato se traži <b>najduži</b> početak reči koji je i kraj pročitanog. Takav deo se zove <b>granica</b>, više o njemu piše na stranici ${concept("kmp", "Knut-Moris-Pratov algoritam")}.</p>`],
      ["Kako je nastalo", `
        <p>Moris je oko 1970. pisao program za uređivanje teksta i smetalo mu je što pretraga mora da se vraća po već pročitanom, pa tekst treba čuvati u međumemoriji. Knut je do istog postupka došao iz teorije automata, a Prat ga je popravio tako da vreme ne zavisi od veličine azbuke. Zajednički rad je izašao 1977. godine.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Prazna reč.</b> Nema slova koje bi se poredilo. Ovde je dogovor da nema ni pojavljivanja. Biblioteka se dogovorila drugačije: <code>"abc".find("")</code> je <code>Some(0)</code>.</li>
        <li><b>Reč duža od teksta.</b> Dozvoljena je, a odgovor je prazan spisak.</li>
        <li><b>Mesto je redni broj bajta, a ne slova.</b> Izaberi primer sa našim slovima: <code>š</code> i <code>ž</code> zauzimaju po dva polja.</li></ul>`],
    ],
    frames(input) {
      const { t, w } = input, n = t.length, m = w.length, hits = search(t, w), f = [];
      const end = (say) => { f.push({ hits, done: true, answer: list(hits), say }); return f; };
      const utf = utfNote(input);
      if (!m) {
        f.push({ say: `Tekst ima ${letters(n)}, a reč je <b>prazna</b>. Gde se ona javlja?${utf}` });
        f.push({ all: "compare", say: `Reč bez slova se ni sa čim ne sudara, pa bi svako mesto moglo da se nazove pogotkom. Takav odgovor nikom ne koristi, a u tekstu sa našim slovima bi pokazivao i usred slova.` });
        return end(`Zato je dogovor da prazna reč nema pojavljivanja: spisak je prazan. Važno je da se to odluči unapred, jer bi KMP bez provere tražio prvo slovo kog nema.`);
      }
      f.push({ word: 0, say: `Tekst ima ${letters(n)}, a reč ${part(w, 0, m)} ${letters(m)}. Reč se stavlja ispod teksta, i na pogodnom mestu se svako slovo slaže sa onim iznad.${utf}` });
      if (m > n) {
        f.push({ word: 0, over: n, say: `Reč je duža od teksta. Već na mestu 0 viri preko kraja, a svako sledeće je još gore.` });
        return end(`Mesta za nju nema, pa je spisak prazan.`);
      }
      const e = event(input);
      if (!e) {
        f.push({ all: "compare", say: `Nijedno slovo teksta ne započinje poklapanje koje bi stiglo do odluke, jer ${t.some((u) => same(u, w[0])) ? "se tekst završi pre reči" : `slova ${one(w[0])} u tekstu nema`}. Nema šta ni da se pamti.` });
        return end(verdictOf(hits));
      }
      const { at, k, keep } = e, full = k === m, shift = k - keep, ev = { at, k };
      f.push({ ...ev, word: at, say: full
        ? `Na mestu ${at} se poklapa cela reč. To je pogodak, ali pretraga nije gotova: sledeći može da počne i <b>unutar</b> ovog.`
        : `Na mestu ${at} se ${agree(k, "poklapa", "poklapaju")} ${letters(k)}, a onda je u tekstu ${one(t[at + k])} umesto ${one(w[k])}. Ovde reč ne počinje. Da li je sve pročitano propalo?` });
      f.push({ ...ev, known: true, say: `${full ? "Šta se sada zna?" : "Nije."} Da bi ${agree(k, "se poklopilo", "se poklopila")} ${letters(k)}, u tekstu je moralo da piše ${part(w, 0, k)}. <b>Pročitani deo je isti kao početak reči</b>, pa tekst iznad njega više ne moramo ni da gledamo.` });
      if (shift > 1) f.push({ ...ev, known: true, rows: 1, say: `Sme li reč da počne jedno mesto dalje? Pomerimo njen početak ispod pročitanog: bar jedno slovo se sudara. Pomak 1 je <b>nemoguć</b>, a nijedno novo slovo teksta nije pročitano.` });
      f.push({ ...ev, known: true, rows: shift, say: keep
        ? `${shift > 1 ? `${shift > 2 ? `Isto se odbacuje i sve do pomaka ${shift - 1}. ` : ""}Pomak ${shift} je prvi koji se slaže` : `Već pomak 1 se slaže`}: ${part(w, 0, keep)} je i početak reči i kraj pročitanog. Zavisi samo od reči, pa može da se izračuna unapred.`
        : `Nijedan pomak unutar pročitanog se ne slaže, jer se ${part(w, 0, k)} nijednim svojim početkom i ne završava. Reč sme da preskoči ceo pročitani deo.` });
      f.push({ ...ev, word: at + shift, kept: keep, next: at + k, say: `Zato reč pomeramo tačno za ${shift}. ${keep ? `Potvrđenih slova je već ${keep}, i ne čitaju se ponovo.` : "Ništa nije potvrđeno, pa se kreće od prvog slova reči."} ${at + k < n ? `U tekstu ostajemo na mestu ${at + k}: <b>unazad se ne ide nikad</b>.` : "Tekst je pročitan do kraja."}` });
      const lost = hits.filter((h) => h > at && h < at + k);
      if (lost.length) f.push({ ...ev, word: lost[0], lost: true, say: `Da smo preskočili ceo pročitani deo i krenuli od mesta ${at + k}, promašili bismo pravi pogodak na mestu ${lost[0]}: on počinje <b>unutar</b> pročitanog. Pomak mora da bude najmanji koji se slaže.` });
      const o = overlap(hits, m);
      return end(`${verdictOf(hits)}${o != null ? ` Pojavljivanja se preklapaju: ono na mestu ${o} počinje pre nego što se prethodno završi.` : ""} Ostaje pitanje kako se pomaci izračunaju unapred, a da to bude jeftino.`);
    },
    draw(f, input) {
      const { w } = input, m = w.length;
      if (f.done) return finale(f, input);
      const out = [side("t", Y1, "tekst")];
      const look = (i) => {
        if (f.all) return f.all;
        if (f.at == null) return "idle";
        if (f.lost) return i >= f.word && i < f.word + m ? "compare" : "dim";
        if (f.next != null) return i === f.next ? "active" : i < f.at + f.k && i >= f.at + f.k - f.kept ? "found" : i < f.at + f.k ? "dim" : "idle";
        if (i < f.at || i > f.at + f.k) return f.known ? "dim" : "idle";
        return i < f.at + f.k ? (f.known ? "seen" : "found") : f.known || f.k === m ? "idle" : "compare";
      };
      out.push(...textRow(input, look));
      if (f.word != null) out.push(side("w", Y2, "reč"), ...cells("w", Y2, w, f.word, input, (j) => ({ state: f.over != null ? (j >= f.over ? "compare" : "idle") : f.lost ? "compare" : f.kept != null ? (j < f.kept ? "found" : j === f.kept ? "active" : "idle") : f.k == null ? "active" : j < f.k ? "found" : j === f.k ? "compare" : "idle" })));
      if (f.known) {
        out.push(side("k", Y2, "pročitano"), ...cells("k", Y2, w.slice(0, f.k), f.at, input, () => ({ state: "seen" })));
        for (let d = 1; d <= (f.rows ?? 0); d++) {
          const y = SY + (d - 1) * SP, len = f.k - d, ok = w.slice(0, len).every((u, j) => same(u, w[d + j]));
          out.push(label("d" + d, 20, y + 17, `pomak ${d}`));
          if (!len) out.push(mark.text("empty", Math.min(col(f.at, input), W - 160), y + 17, "ništa ne ostaje", { size: 14, cls: "strong" }));
          for (let j = 0; j < len; j++) out.push(mark.cell(`r${d}_${j}`, col(f.at + d + j, input), y, S, SH, w[j].t, { size: 15, state: ok ? "found" : same(w[j], w[d + j]) ? "idle" : "compare" }));
        }
      }
      return out;
    },
  };

  // ---------- 1. naivno ----------
  const naive = {
    id: "naivno", tab: "1. Naivno", name: "Naivna pretraga", file: "naive", title: "Od svakog mesta ispočetka", height: HEIGHT,
    time: "O(n · m)", space: "O(1)",
    lead: "Reč se stavi na svako mesto u tekstu i poredi slovo po slovo do prve razlike. Zatim se pomeri za jedan i sve zaboravi.",
    pro: "Desetak redova, bez pripreme i bez tabele; na običnom tekstu se skoro svako mesto odbaci posle jednog slova", con: "Kad se reč stalno skoro poklapa, ista slova teksta čita do m puta",
    article: [
      ["Ideja", `
        <p>Reč može da počne na mestima od 0 do <code>n − m</code>. Na svakom se poredi od prvog slova, do razlike ili do kraja reči. Pošto se probaju sva, ništa ne može da se promaši, ni kad se pojavljivanja preklapaju. Zato je ovo i dobra provera za ostala rešenja.</p>`],
      ["Gde se gubi vreme", `
        <p>Stubići ispod teksta broje koliko je puta koje slovo <b>pročitano</b>. Posle mesta na kom se poklopilo pet slova, reč se pomeri za jedan i četiri od tih pet pročita opet. Šta tamo piše već se znalo.</p>
        <p>Izaberi primer „Najgore za naivno“. Svako mesto prođe kroz sva slova <code>a</code> i stane tek na poslednjem, pa stubići u sredini narastu do pune dužine reči.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n · m).</b> Mesta ima <code>n − m + 1</code>, a na svakom najviše <code>m</code> poređenja. Za tekst od milion slova i reč od hiljadu to je skoro milijardu.</p>
        <p>Na običnom tekstu nije tako. Prvo slovo se uglavnom ne slaže, pa je cena po mestu malo veća od jednog poređenja, i ukupno je blizu <code>n</code>. Najgori slučaj traži tekst sa mnogo ponavljanja: duge nizove nula, razmake, zapis od malo različitih znakova.</p>
        <p><b>Memorija O(1)</b>, ne računajući spisak pogodaka, koji imaju sva rešenja.</p>`],
      ["Zamke", `
        <ul><li><b>Oduzimanje dužina.</b> <code>text.len() - word.len()</code> je bez znaka. Kad je reč duža, u razvojnom režimu program stane, a u izdanju dobije ogroman broj krugova i padne na čitanju izvan teksta. Zato provera ide ispred petlje.</li>
        <li><b>Poslednje mesto.</b> Opseg je <code>0..=</code>, sa krajem. Bez njega se promaši reč na samom kraju teksta.</li>
        <li><b>„Ubrzanje“ koje kvari.</b> Primamljivo je da se posle pet poklopljenih slova preskoči svih pet. Na početnom primeru bi tako nestao pogodak na mestu 2.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("as-bytes", "as_bytes")} daje pogled na iste bajtove, bez kopiranja. Kroz <code>chars()</code> se do <code>i</code>-tog slova stiže samo od početka, jer slova nisu iste dužine.</li>
        <li>Poređenje je napisano kao petlja, da bi se video broj koraka. Kraći oblik sa ${concept("windows", "windows")} je u <a href="${P28}#gruba_sila">zadatku 28</a>.</li></ul>`],
    ],
    frames(input) {
      const { t, w } = input, n = t.length, m = w.length, f = [], reads = Array(n).fill(0), hits = [];
      let cmp = 0, told = {};
      const guard = ["if word.is_empty() || word.len() > text.len() {"];
      const snap = (o) => f.push({ cmp, reads: [...reads], ...o });
      if (!m || m > n) {
        snap({ at: 0, hl: ["let mut found = Vec::new();"], say: (m ? `Reč ${part(w, 0, m)} ima ${letters(m)}, a tekst samo ${n}.` : `Tekst ima ${letters(n)}, a reč je prazna.`) + utfNote(input) });
        snap({ at: 0, over: n, all: !m, hl: guard, say: m ? `Razlika <code>${n} − ${m}</code> bi otišla ispod nule, a dužine u Rustu su bez znaka. Zato se ovo hvata pre petlje.` : `Petlja bi na svakom mestu odmah imala svih 0 od 0 slova, i proglasila pogodak svuda. Provera to sprečava.` });
        snap({ hits, answer: NONE, hl: ["return found;"], say: "Vraća se prazan spisak, bez ijednog poređenja." });
        return f;
      }
      snap({ at: 0, hl: ["for start in 0..=text.len() - word.len() {"], say: `Mesta na kojima reč staje ima ${n - m + 1}, od 0 do ${n - m}. Stubići će brojati koliko je puta pročitano svako slovo teksta.${utfNote(input)}` });
      for (let at = 0; at + m <= n; at++) {
        let k = 0;
        while (k < m && same(t[at + k], w[k])) { reads[at + k]++; cmp++; k++; }
        const ok = k === m;
        if (ok) hits.push(at); else { reads[at + k]++; cmp++; }
        let say;
        if (ok) say = told.hit ? `Mesto ${at}: poklapa se cela reč, i to je ${hits.length}. pogodak. I ona je čitana od prvog slova, kao da se o tekstu ništa ne zna.` : `Mesto ${at}: poklapa se cela reč. Pogodak je zapisan, a reč se svejedno pomera za samo <b>jedno</b> mesto, jer sledeći može da se preklopi sa ovim.`;
        else if (!k) say = told.zero ? `Mesto ${at}: ${one(t[at])} nije ${one(w[0])}.` : `Mesto ${at}: već prvo slovo, ${one(t[at])}, nije ${one(w[0])}. Ovakva mesta koštaju jedno poređenje.`;
        else say = `Mesto ${at}: ${plural(k, "poklapa se", "poklapaju se", "poklapa se")} ${letters(k)}, a zatim ${one(t[at + k])} nije ${one(w[k])}. ${k > 1 && !told.waste ? `Reč ide za jedno mesto dalje i kreće <b>ispočetka</b>, iako znamo šta piše na mestima ${at + 1}–${at + k}.` : k > 1 ? "I ovo će se čitati ponovo." : ""}`;
        if (ok) told.hit = true;
        if (!ok && !k) told.zero = true;
        if (!ok && k > 1) told.waste = true;
        snap({ at, k, hl: ok ? ["found.push(start);"] : k ? ["let mut matched = 0;", "matched += 1;"] : ["while matched < word.len() && text[start + matched] == word[matched] {"], say });
      }
      const most = Math.max(...reads), kmp = kmpCount(input);
      snap({ hits, answer: list(hits), hl: ["for start in 0..=text.len() - word.len() {"], say: `${verdictOf(hits)} Trebalo je ${times(cmp)} za ${letters(n)} teksta. ${most > 1 ? `Najviši stubić kaže da je neko slovo pročitano ${most} puta.` : "Nijedno slovo nije pročitano dvaput, pa ovde nema šta da se uštedi."}${cmp > kmp ? ` KMP će na istom ulazu stići sa ${kmp}, zajedno sa tabelom.` : ` KMP ovde nije bolji: sa tabelom mu treba ${kmp}. Razlika se vidi tek kad su tekst i reč duži.`}` });
      return f;
    },
    draw(f, input) {
      const m = input.w.length, read = bars(f.reads, input, "čitanja", 10, (i) => (f.hits ? "seen" : f.k != null && i >= f.at && i <= f.at + Math.min(f.k, m - 1) ? "active" : "seen"));
      if (f.hits) return [...top(`poređenja: ${f.cmp}`), ...finale(f, input), ...read];
      const look = (j) => (f.k == null ? "idle" : j < f.k ? "found" : j === f.k ? "compare" : "idle");
      return [...top(`poređenja: ${f.cmp}`), side("t", Y1, "tekst"), ...textRow(input, (i) => (f.all ? "compare" : i < f.at ? "dim" : i < f.at + m ? look(i - f.at) : "idle")),
        ...(m ? [side("w", Y2, "reč"), ...cells("w", Y2, input.w, f.at, input, (j) => ({ state: f.over != null && j >= f.over ? "compare" : look(j) }))] : []),
        ...(f.k == null ? [] : [mark.text("sum", W / 2, 200, `mesto ${f.at}: poklapa se ${f.k} od ${m}`, { anchor: "middle", cls: "strong", size: 16 })]), ...read];
    },
  };

  // ---------- 2. KMP ----------
  /**
   * Jedan prolaz, isti za tabelu i za pretragu: `s` se čita slovo po slovo, a reč klizi ispod njega.
   * `snap` dobija stanje posle svakog koraka; `full` se zove kad se poklopi cela reč.
   */
  function pass(s, w, border, from, st, snap, full) {
    for (let i = from; i < s.length; i++) {
      let before = st.k;
      const c = s[i];
      let fell = 0;
      while (st.k && !same(c, w[st.k])) {
        st.cmp++;
        const k = st.k, to = border[k - 1];
        st.bars[i] = k;
        snap({ kind: "miss", i, k, at: i - k, to, fell, before });
        st.k = to; st.falls++; fell++;
        st.bars[i] = to;
        snap({ kind: "slide", i, k: to, at: i - to, was: k, fell, before });
      }
      st.cmp++;
      const ok = same(c, w[st.k]), k = st.k;
      if (ok) { st.k++; st.rises++; }
      st.bars[i] = st.k;
      if (full && st.k === w.length) { full(i, k); continue; }
      snap({ kind: ok ? "hit" : "zero", i, k, at: i - k, fell, before });
      if (!full) border[i] = st.k;
    }
  }
  function kmpCount({ t, w }) {
    const st = { k: 0, cmp: 0, rises: 0, falls: 0, bars: [] }, b = [0], no = () => {};
    pass(w, w, b, 1, st, no);
    st.k = 0;
    pass(t, w, b, 0, st, no, () => { st.k = b[w.length - 1]; });
    return st.cmp;
  }

  const kmp = {
    id: "kmp", tab: "2. Knuth-Morris-Pratt", name: "Knut-Moris-Prat", file: "kmp", title: "Tekst ide samo napred, a reč klizi ispod njega", height: HEIGHT, best: true,
    time: "O(n + m)", space: "O(m)",
    lead: "Za svaki početak reči unapred se izračuna koliko od njega preživi promašaj. Posle toga se svako slovo teksta uzme tačno jednom.",
    pro: "Linearno za svaki ulaz i najviše dva poređenja po slovu; tekst može da stiže deo po deo, jer se nikad ne ide unazad", con: "Traži tabelu dužine reči, i ne preskače nijedno slovo teksta",
    article: [
      ["Ideja", `
        <p><code>matched</code> je broj slova reči koja se trenutno poklapaju sa krajem pročitanog teksta. Sledeće slovo ga ili poveća za jedan, ili reč mora da sklizne udesno. Koliko, piše u tabeli: <code>border[k − 1]</code> je dužina najdužeg početka reči koji je i kraj njenih prvih <code>k</code> slova.</p>
        <pre>a b a b a c a
0 0 1 2 3 0 1</pre>
        <p>Broj 3 ispod petog slova kaže: <code>ababa</code> počinje i završava se sa <code>aba</code>.</p>`],
      ["Zašto je tabela isti algoritam", `
        <p>Tabela pita: „koliko se slova sa početka reči poklapa sa krajem dela koji se upravo završio na mestu <code>i</code>“. Pretraga pita isto, samo što je taj deo iz teksta. Zato u animaciji prva faza izgleda isto kao druga: gore je reč umesto teksta, a ispod nje klizi <b>ista ta reč</b>. U kodu obe zovu istu funkciju <code>advance</code>.</p>
        <p>Razlikuju se u dve stvari. Za tabelu se kreće od drugog slova, jer bi se inače reč poklopila sama sa sobom i svaki odgovor bi bio „cela“. I <code>advance</code> tada čita tabelu koja se još pravi. To je u redu: kad se računa broj za mesto <code>i</code>, gledaju se samo brojevi ispred njega.</p>`],
      ["Zašto se ništa ne promaši", `
        <p>Recimo da je pretraga na mestu <code>i</code> i da reč sklizne sa <code>k</code> na <code>border[k − 1]</code> poklopljenih slova. Da smo preskočili pravi pogodak, on bi počinjao unutar pročitanog, pre novog položaja. Tada bi deo od njegovog početka do mesta <code>i</code> bio i početak reči i kraj pročitanog, i to <b>duži</b> od najdužeg. To je protivrečnost.</p>
        <p>Isti dokaz pokriva i pogodak. Posle njega se nastavlja sa <code>border[m − 1]</code>, kao da se posle poslednjeg slova reči desio promašaj.</p>`],
      ["Zašto je O(n + m): koliko puta sme da padne", `
        <p>Petlja <code>while</code> za jedno slovo može da se izvrši mnogo puta, pa na prvi pogled deluje kao da je i ovo O(n · m). Izaberi primer „Jedno slovo, četiri pada“.</p>
        <p>Zato se ne broji po slovu, nego ukupno. Prati visinu stubića:</p>
        <ul><li>svako slovo teksta je podigne <b>najviše za jedan</b>, dakle ukupno najviše <code>n</code> puta;</li>
        <li>svaki krug petlje <code>while</code> je spusti <b>bar za jedan</b>;</li>
        <li>ispod nule ne može.</li></ul>
        <p>Ne može da se siđe više stepenika nego što je pređeno naviše. Padova je zato najviše <code>n</code> u <b>celoj</b> pretrazi, a poređenja najviše <code>2n</code>: po jedno za svaki pad i po jedno poslednje za svako slovo. Brojač gore desno to pokazuje. Za tabelu važi isto, sa <code>m</code>. Milion slova teksta i hiljadu slova reči je tako najviše 2.002.000 poređenja, umesto skoro milijarde.</p>
        <p>Memorija je O(m), za tabelu. Tekst ne mora ni da se čuva.</p>`],
      ["Zamka 1: skok na nulu", `
        <p>Česta greška je da se posle promašaja napiše <code>matched = 0</code>. Kod je kraći, tabela nije potrebna, i na većini primera radi. Ali time se tvrdi da od pročitanog ništa ne vredi.</p>
        <pre>tekst aaab, reč aab
ispravno      [1]
skok na nulu  []</pre>
        <p>Posle <code>aa</code> stiže još jedno <code>a</code> umesto <code>b</code>. Ispravno se zadrži jedno slovo i poklapanje opet poraste na dva. Sa nulom ostane samo jedno, a već sledeće slovo je <code>b</code>. Na početnom primeru isto tako nestane mesto 2. Naivna verzija ovu grešku nema: ona zaboravi sve, ali se i <b>vrati</b> u tekstu.</p>`],
      ["Ostale zamke", `
        <ul><li><b>Posle pogotka nije nula.</b> <code>matched = 0</code> posle pogotka daje samo pojavljivanja koja se ne preklapaju: za <code>aaaa</code> i <code>aa</code> mesta 0 i 2, bez 1.</li>
        <li><b>Posle pogotka se nešto mora uraditi.</b> Ako <code>matched</code> ostane <code>m</code>, sledeće <code>word[len]</code> čita iza kraja reči i program se prekida.</li>
        <li><b>Prazna reč.</b> Bez provere bi <code>&amp;word[1..]</code> već pri pravljenju tabele prekinulo program. Predugačka reč ne traži proveru: prosto se nikad ne poklopi cela.</li>
        <li><b>Kraći početak nije <code>len - 1</code>.</b> Sledeći kandidat je granica granice, <code>border[len - 1]</code>. Smanjivanje za jedan bi zadržalo slova koja se ne slažu.</li></ul>`],
      ["Bajtovi i UTF-8", `
        <p>Porede se bajtovi, pa su i mesta u bajtovima, kao kod ${concept("str-find", "str::find")}. U <code>šamažaba</code> reč <code>žaba</code> počinje na bajtu 5, iako je to peto slovo, sa rednim brojem 4. Upravo bajt treba za sečenje: <code>&amp;text[5..]</code>.</p>
        <p>Može li pogodak da padne usred slova? Ne može. U UTF-8 prvi bajt slova i nastavak imaju različite vodeće bitove, pa ispravna reč uvek počinje prvim bajtom i poklapa se samo sa prvim bajtom. Delimično poklapanje se ipak dešava: <code>š</code> i <code>ž</code> oba počinju sa <code>C5</code>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>text.bytes()</code> je iterator. Kod nigde ne indeksira tekst, pa bi isti posao radio i nad bajtovima koji stižu iz fajla ili sa mreže.</li>
        <li><code>while len &gt; 0 &amp;&amp; …</code>: redosled uslova je bitan, jer bi <code>border[len - 1]</code> za nulu otišlo ispod nule.</li>
        <li><code>advance</code> prima tabelu kao ${concept("isecak", "isečak")}. Dok se tabela pravi, ona se prvo pozajmi za čitanje, a tek posle poziva se u nju dodaje. Zato rezultat prvo ide u <code>len</code>.</li></ul>`],
      ["Gde se ideja još koristi", `
        <p>Stanje je samo jedan broj, i na kraju teksta on kaže koliki je najduži kraj teksta koji je početak reči. Zadatak <a href="${P214}#kmp">Shortest Palindrome</a> je ceo rešen tim brojem. Iz iste tabele se čita i najmanji period reči, što je objašnjeno u ${concept("kmp", "pojmu o KMP-u")}, a pogled na nju kao na ${concept("konacni-automat", "konačni automat")} vodi do algoritma za mnogo reči odjednom.</p>`],
    ],
    frames(input) {
      const { t, w } = input, n = t.length, m = w.length, f = [], told = {};
      if (!m) {
        f.push({ guard: "idle", hl: ["let mut found = Vec::new();"], say: `Tekst ima ${letters(n)}, a reč je prazna.${utfNote(input)}` });
        f.push({ guard: "compare", hl: ["if word.is_empty() {"], say: "Tabela polazi od prvog slova reči, a njega nema. Bez ove provere bi <code>&amp;word[1..]</code> prekinulo program." });
        f.push({ hits: [], answer: NONE, hl: ["return found;"], say: "Vraća se prazan spisak. To je dogovor, a ne posledica računa, pa piše na početku funkcije." });
        return f;
      }
      const border = [0], st = { k: 0, cmp: 0, rises: 0, falls: 0, bars: [0] };
      let phase = "table";
      const snap = (o) => f.push({ phase, cmp: st.cmp, rises: st.rises, falls: st.falls, bars: [...st.bars], border: [...border], ...o });

      snap({ kind: "start", i: 0, k: 0, at: 1, hl: ["let mut border = vec![0];"], say: (m > 1
        ? `Prvo tabela. Gore je reč ${part(w, 0, m)} <b>u ulozi teksta</b>, a ispod nje ista reč, pomerena za jedno mesto. Stubić kaže koliko se slova poklapa kad se čitanje završi na tom mestu. Za prvo slovo je 0, jer se ceo deo ne računa.`
        : `Reč ima samo jedno slovo, pa tabela ima jedan broj, 0: posle pogotka ništa ne preživi.`) + utfNote(input) });
      pass(w, w, border, 1, st, (s) => {
        const { i, k, kind, to, was } = s;
        const kept = k + 1;
        if (kind === "miss") snap({ ...s, use: k - 1, hl: ["while len > 0 && word[len] != byte {"], say: told.tableMiss
          ? `Ni kraći početak ne može dalje: treba ${one(w[k])}, a stiglo je ${one(w[i])}. Tabela za ${letters(k)} kaže ${to}.`
          : `Stiglo je ${one(w[i])}, a posle ${part(w, 0, k)} treba ${one(w[k])}. Da li nešto <b>kraće</b> može da se produži? Najduži početak koji je i kraj dela ${part(w, 0, k)} već piše u tabeli, ispod mesta ${k - 1}: ${to}.` });
        else if (kind === "slide") snap({ ...s, hl: ["len = border[len - 1];"], say: `Donja reč klizi, i poklopljenih slova je ${was} → ${k}. Gornja stoji: isto slovo ${one(w[i])} se poredi ponovo.${told.tableMiss ? "" : " To je pad stubića."}` });
        else if (kind === "hit") snap({ ...s, hl: ["border.push(len);", "if word[len] == byte { len + 1 } else { 0 }"], say: `${one(w[i])} = ${one(w[k])}: deo ${part(w, 0, i + 1)} počinje i završava se sa ${part(w, 0, kept)}. Upisuje se ${kept}.${told.tableHit ? "" : " Ta slova će preživeti promašaj koji se desi odmah iza ovog mesta."}` });
        else snap({ ...s, hl: ["border.push(len);", "if word[len] == byte { len + 1 } else { 0 }"], say: `${one(w[i])} nije ni prvo slovo reči. Deo ${part(w, 0, i + 1)} se ne završava nijednim svojim početkom, pa se upisuje 0.` });
        if (kind === "slide") told.tableMiss = true;
        if (kind === "hit") told.tableHit = true;
      });

      phase = "text";
      const spent = st.cmp, hits = [];
      Object.assign(st, { k: 0, rises: 0, falls: 0, bars: [] });
      snap({ kind: "start", i: -1, k: 0, at: 0, hl: ["let mut matched = 0;"], say: `Stubići su postali tabela <code>border</code>, za ${times(spent)}. Sada je gore pravi tekst, a ispod opet klizi reč. <b>Postupak je isti</b>, samo se stubići zovu <code>matched</code>.` });
      pass(t, w, border, 0, st, (s) => {
        const { i, k, kind, to, was } = s;
        if (kind === "miss") snap({ ...s, use: k - 1, hl: ["while len > 0 && word[len] != byte {"], say: told.miss
          ? `Mesto ${i}: ${one(t[i])} umesto ${one(w[k])}. Za ${letters(k)} u tabeli piše ${to}${to ? `: ostaje ${part(w, 0, to)}` : ", pa ne ostaje ništa"}.`
          : `Mesto ${i}: stiglo je ${one(t[i])}, a treba ${one(w[k])}. Pročitano je ${part(w, 0, k)}, i tabela za ${letters(k)} kaže ${to}. ${to ? `Kraj pročitanog je ${part(w, 0, to)}, a tako počinje i reč.` : "Nijedan početak reči nije i kraj pročitanog."}` });
        else if (kind === "slide") snap({ ...s, hl: ["len = border[len - 1];"], say: told.miss
          ? `Reč klizi za ${was - k}, i poklopljenih slova je ${was} → ${k}. Slovo ${one(t[i])} se poredi ponovo.`
          : `Reč klizi za ${was - k}${k ? ` i njen početak leže na kraj pročitanog. Potvrđenih slova ostaje ${k}, i ne porede se ponovo` : ", preko celog pročitanog dela"}. <b>U tekstu smo i dalje na mestu ${i}</b>, unazad se nije išlo.` });
        else if (kind === "hit") snap({ ...s, hl: ["if word[len] == byte { len + 1 } else { 0 }"], say: `Mesto ${i}: ${one(t[i])} se slaže, poklopljeno je ${k + 1} od ${m}.${told.hit ? "" : " Stubić raste za jedan, i nikad za više od toga."}${s.fell && !told.fell ? " Isto slovo koje je malopre bilo promašaj sada nastavlja poklapanje." : ""}` });
        else snap({ ...s, hl: ["if word[len] == byte { len + 1 } else { 0 }"], say: `Mesto ${i}: ${one(t[i])} nije ni prvo slovo reči. Poklopljenih nema, i ide se na sledeće slovo.` });
        if (kind === "slide") told.miss = true;
        if (kind === "hit") { told.hit = true; if (s.fell) told.fell = true; }
      }, (i, k) => {
        hits.push(i + 1 - m);
        snap({ kind: "full", i, k, at: i - k, hl: ["found.push(i + 1 - matched);"], say: `Mesto ${i}: poklopljena je cela reč. Završila se ovde, pa je počela na <code>${i} + 1 − ${m} = ${i + 1 - m}</code>.` });
        const keep = border[m - 1];
        st.k = keep; st.falls++;
        snap({ kind: "after", i, k: keep, at: i + 1 - keep, use: m - 1, hl: ["matched = border[matched - 1];"], say: told.after
          ? (keep ? `I ovaj pogodak se završava sa ${part(w, 0, keep)}, pa se nastavlja sa ${keep}.` : "Nastavlja se od nule.")
          : keep
          ? `Kraj pogotka, ${part(w, 0, keep)}, je i početak reči, pa sledeći pogodak možda već traje. Zato se nastavlja sa ${keep}, a ne sa nulom.`
          : `Nijedan početak reči nije i njen kraj, pa sledeći pogodak ne može da se preklopi sa ovim. Nastavlja se od nule.` });
        told.after = true;
      });

      const lostMiss = hits.filter((h) => !search(t, w, true).includes(h)), lostHit = hits.filter((h) => !search(t, w, false, true).includes(h));
      if (lostMiss.length) snap({ kind: "lost", at: lostMiss[0], note: "skok na nulu ovo promaši", hl: ["len = border[len - 1];"], say: `Zamka: da ovde piše <code>len = 0</code>, promašilo bi se mesto ${lostMiss[0]}. Taj pogodak je počeo unutar poklapanja koje je propalo, i njegova prva slova niko više ne bi pročitao.` });
      else if (lostHit.length) snap({ kind: "lost", at: lostHit[0], note: "nula posle pogotka ovo promaši", hl: ["matched = border[matched - 1];"], say: `Zamka: da posle pogotka piše <code>matched = 0</code>, promašilo bi se mesto ${lostHit[0]}, jer se preklapa sa prethodnim pogotkom.` });
      snap({ hits, answer: list(hits), hl: ["for (i, byte) in text.bytes().enumerate() {"], say: `${verdictOf(hits)} Stubići su se u pretrazi popeli ${st.rises} ${plural(st.rises, "put", "puta", "puta")}, a spustili ${st.falls}: <b>ne može se spustiti više puta nego što se popelo</b>. Ukupno je bilo ${times(st.cmp)}, od toga ${spent} za tabelu.` });
      return f;
    },
    draw(f, input) {
      const { t, w } = input;
      if (f.guard) return [side("t", Y1, "tekst"), ...textRow(input, () => f.guard)];
      if (!w.length) return finale(f, input);
      const table = f.phase === "table", m = w.length;
      const head = top(`poređenja: ${f.cmp}`, f.note ?? (f.hits ? "" : table ? "1. tabela: reč sa samom sobom" : "2. pretraga: tekst sa rečju"), `uspona: ${f.rises}, padova: ${f.falls}`);
      const barLook = (j) => (j === f.i ? (f.kind === "miss" || f.kind === "slide" ? "compare" : f.kind === "full" || f.kind === "after" ? "found" : "active") : table && j === f.use ? "active" : "seen");
      const chart = bars(f.bars, input, table ? "border" : "matched", 10, barLook);
      if (f.hits) return [...head, ...finale(f, input), ...chart];
      const upper = (i) => {
        if (f.kind === "lost") return i >= f.at && i < f.at + m ? "compare" : "dim";
        if (f.kind === "start") return table && i === 0 ? "active" : "idle";
        if (f.kind === "after") return i > f.i ? "idle" : i >= f.at ? "seen" : "dim";
        if (f.kind === "full") return i > f.i ? "idle" : i >= f.at ? "found" : "dim";
        if (i === f.i) return f.kind === "hit" ? "found" : f.kind === "slide" ? "active" : "compare";
        return i > f.i ? "idle" : i >= f.at ? "seen" : "dim";
      };
      const lower = (j) => {
        if (f.kind === "lost") return "compare";
        if (f.kind === "full") return "found";
        if (j < f.k) return "seen";
        if (j > f.k || f.kind === "start" || f.kind === "after") return "idle";
        return f.kind === "hit" ? "found" : f.kind === "slide" ? "active" : "compare";
      };
      return [...head,
        ...(table ? [side("t", Y1, "reč"), ...cells("p", Y1, w, 0, input, (i) => ({ sub: String(i), state: upper(i) })), side("w", Y2, "ista reč")] : [side("t", Y1, "tekst"), ...textRow(input, upper), side("w", Y2, "reč")]),
        ...cells("w", Y2, w, f.at, input, (j) => ({ state: lower(j) })),
        ...(table ? [] : [side("b", Y3, "border"), ...cells("b", Y3, w, 0, input, (j) => ({ sub: String(f.border[j]), state: j === f.use ? "active" : "dim" }))]),
        ...chart];
    },
  };

  // ---------- 3. Z-funkcija ----------
  const ZC = 112, ZW = 154, ZT = 200;
  const zf = {
    id: "z", tab: "3. Z-funkcija", name: "Z-funkcija", file: "z_function", title: "Za svako mesto: koliko se odatle slaže sa početkom", height: HEIGHT,
    time: "O(n + m)", space: "O(m)",
    lead: "Pita isto što i naivna pretraga, koliko se slova poklapa od svakog mesta. Ali odgovor prepiše kad god je mesto unutar dela koji je već prepoznat.",
    pro: "Linearno za svaki ulaz; brojevi imaju jednostavno značenje i lako se proveravaju", con: "Mora da drži deo teksta koji je već prošao, pa nije za tok podataka; na većini rasporeda sporija od KMP-a",
    article: [
      ["Ideja", `
        <p>KMP gleda <b>unazad</b>: koliko se slova završilo ovde. Z-funkcija gleda <b>unapred</b>: koliko se slova od ovog mesta nadalje poklapa sa početkom reči. Kad je odgovor <code>m</code>, tu je pogodak. Pitanje je doslovno ono iz naivne pretrage, promenjen je samo način da se dođe do odgovora.</p>`],
      ["Prozor", `
        <p>Pamti se poklapanje koje doseže najdalje udesno, <code>[left, right)</code>. U tom delu piše isto što i na početku reči. Zato je mesto <code>at</code> unutar prozora kopija mesta <code>at − left</code> u reči, a za njega je odgovor <code>z[at − left]</code> već poznat. Tri su slučaja:</p>
        <ul><li><b>Odgovor se završava pre ivice prozora.</b> Prepiše se, bez ijednog čitanja.</li>
        <li><b>Odgovor stiže do ivice ili preko nje.</b> Sigurno je samo do ivice, a ostatak se čita.</li>
        <li><b>Mesto je izvan prozora.</b> Ništa se ne zna, pa se čita od početka reči.</li></ul>`],
      ["Zašto je tačno", `
        <p>U prvom slučaju prepisani broj ima i razlog zbog kog je stao: posle njega u reči dolazi drugačije slovo. I to slovo je unutar prozora, pa isto tako piše i u tekstu. Razlika je dakle stvarna. U druga dva slučaja se čitanjem ide do prve razlike, kao u naivnoj pretrazi.</p>`],
      ["Zašto je O(n + m)", `
        <p>Čitaju se samo slova desno od <code>right</code>. Svako poređenje koje uspe pomeri <code>right</code> za jedan, a on ide samo udesno: takvih je najviše <code>n</code>. Neuspešno poređenje završava obradu mesta: i takvih je najviše <code>n</code>. Opet <code>2n</code>, ali iz drugog razloga nego kod KMP-a: tamo se broji koliko puta nešto opada, a ovde koliko daleko nešto stigne.</p>`],
      ["Zamke", `
        <ul><li><b>Prepisivanje bez skraćivanja.</b> Iza ivice prozora u tekstu može da piše bilo šta. Bez poređenja sa <code>right - at</code> prijavljuju se pogoci kojih nema.</li>
        <li><b>Spojen tekst.</b> Poznatiji zapis računa Z nad <code>reč#tekst</code>. Traži memoriju O(n + m), i razdvajač kog nema ni u jednom od njih. Ovde se tabela pravi samo za reč, pa ni jedno ni drugo ne treba: poklapanje ionako ne može da bude duže od nje.</li>
        <li><b><code>z[0]</code>.</b> Od mesta 0 se reč poklapa cela. Negde se upisuje 0; ovde se taj broj nikad i ne čita, jer je unutar prozora uvek <code>at &gt; left</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>s.${concept("get", "get")}(at + len) == Some(&amp;word[len])</code> spaja dve provere: da tekst još traje i da se slovo slaže. Na kraju teksta je levo <code>None</code>.</li>
        <li>Prozor je par koji se menja kroz <code>&amp;mut</code>. Dok se tabela pravi, <code>z</code> se pozajmljuje samo za čitanje, a novi broj se dodaje tek po povratku iz funkcije.</li></ul>`],
      ["Kada baš ovo", `
        <p>Kad te zanima dužina poklapanja za <b>svako</b> mesto, a ne samo potpuni pogoci: najduži zajednički početak, ponavljanje u reči, pretraga sa jednom dozvoljenom greškom (Z sleva i Z sdesna). Za čistu pretragu je stvar ukusa, a KMP ima prednost da tekst ne mora da pamti.</p>`],
    ],
    frames(input) {
      const { t, w } = input, n = t.length, m = w.length, f = [], told = {};
      if (!m) return [
        { guard: "idle", hl: ["let mut found = Vec::new();"], say: `Tekst ima ${letters(n)}, a reč je prazna.${utfNote(input)}` },
        { guard: "compare", hl: ["if word.is_empty() {"], say: "Svako mesto bi imalo poklapanje dužine 0, a to je i cela dužina prazne reči. Bez provere bi svako mesto bilo pogodak." },
        { hits: [], answer: NONE, hl: ["return found;"], say: "Po dogovoru prazna reč nema pojavljivanja, pa se vraća prazan spisak." }];
      let phase = "table", cmp = 0, values = [m], z = [m];
      const hits = [];
      const snap = (o) => f.push({ phase, cmp, values: [...values], z: [...z], ...o });
      const run = (s, from, done) => {
        let l = 0, r = 0;
        for (let i = from; i < s.length; i++) {
          let len = 0, copied = 0, read = true;
          const inside = i < r, k = i - l, known = inside ? z[k] : 0, room = r - i, win = inside ? [l, r] : null;
          if (inside) { copied = len = Math.min(known, room); read = known >= room; }
          const c0 = cmp;
          let bad = false;
          while (read && len < m && i + len < s.length) { cmp++; if (!same(s[i + len], w[len])) { bad = true; break; } len++; }
          if (read && len) { l = i; r = i + len; }
          values[i] = len;
          done({ i, len, copied, read, bad, win, k, known, room, used: cmp - c0, s });
        }
      };
      const explain = (o) => {
        const { i, len, read, bad, win, k, known, room, used, s } = o, stop = bad ? `, a onda je ${one(s[i + len])} umesto ${one(w[len])}` : len === m ? "" : ", i tu je kraj";
        if (!win) return `Mesto ${i}: ${told.out ? "izvan prozora, čita se od početka reči" : "o njemu se još ništa ne zna, pa se čita od početka reči, kao u naivnoj pretrazi"}. ${len ? `${agree(len, "Slaže", "Slažu")} se ${letters(len)}${stop}.` : `Već prvo slovo je drugačije: ${one(s[i])}.`}`;
        if (!read) return `Mesto ${i} je unutar prozora, kopija mesta ${k} u reči. ${told.copy ? `Tamo je ${known}, i prepisuje se.` : `Tamo piše ${known}, a i slovo zbog kog je stalo je unutar prozora. Broj se prepisuje <b>bez ijednog čitanja</b>.`}`;
        return `Mesto ${i} je kopija mesta ${k}, gde piše ${known}${known === room ? ", tačno do ivice prozora" : `, ali do ivice prozora ${agree(room, "ima", "su")} samo ${letters(room)}`}. ${told.edge ? "" : "Šta je iza ivice, prozor ne zna. "}${used ? `${used === 1 ? "Čita se jedno slovo" : `Čitaju se ${letters(used)}`} iza ivice, i slaže se ukupno ${len}${stop}.` : `Tu je i kraj, pa ostaje ${len}.`}`;
      };
      const lines = (o) => (!o.win ? ["while len < word.len() && s.get(at + len) == Some(&word[len]) {"] : !o.read ? ["len = z[at - left];", "return len;"] : ["len = right - at;", "while len < word.len() && s.get(at + len) == Some(&word[len]) {"]);
      const learn = (o) => { if (!o.win) told.out = true; else if (!o.read) told.copy = true; else told.edge = true; };

      snap({ kind: "start", hl: ["let mut z = vec![word.len()];"], say: `Prvo tabela za samu reč ${part(w, 0, m)}. Stubić na mestu <code>k</code> kaže koliko se slova <b>od</b> tog mesta poklapa sa početkom reči. Od mesta 0 se poklapa cela, ${m}.${utfNote(input)}` });
      run(w, 1, (o) => { z.push(o.len); snap({ ...o, hl: lines(o), say: explain(o) }); learn(o); });
      phase = "text";
      const spent = cmp;
      values = [];
      snap({ kind: "start", hl: ["for start in 0..text.len() {"], say: `Tabela <code>z</code> je gotova, za ${times(spent)}. Sada isto pitanje za svako mesto u tekstu. Gde odgovor bude ${m}, tamo je cela reč.` });
      run(t, 0, (o) => {
        const ok = o.len === m;
        if (ok) hits.push(o.i);
        snap({ ...o, hl: ok ? ["found.push(start);", "*window = (at, at + len);"] : lines(o), say: `${explain(o)}${ok ? " To je cela reč: <b>pogodak</b>." : ""}` });
        learn(o);
      });
      snap({ hits, answer: list(hits), hl: ["if common(text, word, &z, start, &mut window) == word.len() {"], say: `${verdictOf(hits)} Stubići su isti brojevi do kojih dolazi i naivna pretraga, ali za ${times(cmp)}, od toga ${spent} za tabelu. KMP je na istom ulazu napravio ${kmpCount(input)}.` });
      return f;
    },
    draw(f, input) {
      const { t, w } = input, m = w.length;
      if (f.guard) return [side("t", Y1, "tekst"), ...textRow(input, () => f.guard)];
      if (!m) return finale(f, input);
      const table = f.phase === "table", s = table ? w : t;
      const head = top(`poređenja: ${f.cmp}`, f.hits ? "" : table ? "1. tabela za reč" : "2. ista stvar za tekst");
      const chart = bars(f.values, input, table ? "z" : "poklapa se", 8, (j) => (f.values[j] === m && !table ? "found" : j === f.i ? "active" : table && f.win && j === f.k ? "compare" : "seen"));
      if (f.hits) return [...head, ...finale(f, input), ...chart];
      const upper = (j) => {
        if (f.i == null) return "idle";
        if (j < f.i) return "dim";
        if (j < f.i + f.copied) return "seen";
        if (j < f.i + f.len) return "found";
        return f.bad && j === f.i + f.len ? "compare" : j === f.i ? "active" : "idle";
      };
      const row = table ? cells("p", Y1, w, 0, input, (j) => ({ sub: String(j), state: upper(j) })) : textRow(input, upper);
      const out = [...head, side("t", Y1, table ? "reč" : "tekst"), ...row];
      if (f.win) out.push(side("c", ZC, "prozor"), ...cells("c", ZC, w.slice(0, f.win[1] - f.win[0]), f.win[0], input, (j) => ({ state: j >= f.k && j < f.k + Math.max(1, f.copied) ? "active" : "idle" })));
      if (f.i != null) out.push(side("w", ZW, "reč"), ...cells("w", ZW, w, f.i, input, (j) => ({ state: j < f.copied ? "seen" : j < f.len ? "found" : f.bad && j === f.len ? "compare" : "idle" })));
      if (!table) out.push(side("z", ZT, "z"), ...cells("z", ZT, w, 0, input, (j) => ({ sub: String(f.z[j]), state: f.win && j === f.k ? "active" : "dim" })));
      return [...out, ...chart];
    },
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "dužina teksta u bajtovima",
    layouts: [["obican", "običan tekst"], ["dnk", "četiri slova (DNK)"], ["najgore", "aaa…ab"], ["preklapanja", "pogodak na svakom mestu"]],
    race: [100, 1000, 10000, 100000],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta, a duži od sekunde jednom. Nanosekunde važe za ovaj računar; bitni su odnosi. Običan tekst su nasumični isečci iz objašnjenja pojmova ovog projekta, sa rečju od oko 10 bajtova; DNK su nasumična slova A, C, G, T, sa rečju od 16. U poslednja dva rasporeda su sva slova <code>a</code> (uz <code>b</code> na kraju u „aaa…ab“), a reč je deseti deo teksta.",
    verdictTitle: "Izabrano: Knut-Moris-Prat",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ms = (x) => (x >= 1e9 ? `${r(x / 1e9)} s` : x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`);
      const N = 100000, [plain, dna, bad, over] = compare.layouts.map(([k]) => row(bench[k], N)), tiny = row(bench.obican, 100);
      /** „x puta brže“ ili „x puta sporije“, zavisno od toga šta je izmereno. */
      const versus = (mine, other) => (mine <= other ? `${r(other / mine)} puta brži` : `${r(mine / other)} puta sporiji`);
      const loses = compare.layouts.filter(([k]) => row(bench[k], N).z_function < row(bench[k], N).kmp);
      return `<p>Na tekstu od 100.000 bajtova, po rasporedu ulaza:</p>
        <table><thead><tr><th>raspored</th><th>naivno</th><th>KMP</th><th>Z-funkcija</th><th>petlja oko <code>str::find</code></th></tr></thead><tbody>
        ${compare.layouts.map(([k, name]) => { const b = row(bench[k], N); return `<tr><td>${name}</td><td>${ms(b.naive)}</td><td>${ms(b.kmp)}</td><td>${ms(b.z_function)}</td><td>${ms(b.std)}</td></tr>`; }).join("")}</tbody></table>
        <p>Od tri rešenja su samo KMP i Z-funkcija linearni na svakom ulazu. Od naivne pretrage je KMP u najgorem rasporedu ${versus(bad.kmp, bad.naive)}. Između njih dva odlučuje brzina (KMP je na običnom tekstu ${versus(plain.kmp, plain.z_function)} od Z-funkcije), a uz to mu tekst ne mora ceo da bude u memoriji.</p>
        <ul><li><b>Gde gubi, običan tekst:</b> biblioteka je ${r(plain.kmp / plain.std)} puta brža (${ms(plain.std)} prema ${ms(plain.kmp)}), jer preskače delove teksta, a KMP čita svaki bajt.</li>
        <li><b>Običan tekst i naivna pretraga:</b> KMP je na 100.000 bajtova ${versus(plain.kmp, plain.naive)} od naivne, a na 100 bajtova ${versus(tiny.kmp, tiny.naive)}. Za takve ulaze ga ne vredi pisati.</li>
        ${loses.length ? `<li><b>Gde gubi od Z-funkcije:</b> ${loses.map(([k, name]) => `${name}, ${ms(row(bench[k], N).z_function)} prema ${ms(row(bench[k], N).kmp)}`).join("; ")}.</li>` : ""}
        <li><b>Gde dobija od svih:</b> kad se pojavljivanja gusto preklapaju. Petlja oko <code>str::find</code> tada traje ${ms(over.std)}, a KMP ${ms(over.kmp)}.</li>
        <li><b>U stvarnom programu</b> uzmi <code>str::find</code> ili <code>match_indices</code>. KMP ostaje za dva slučaja: tekst stiže deo po deo, ili trebaju i preklopljena mesta u tekstu punom ponavljanja.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Na običnom tekstu i na DNK sve tri linije idu uporedo, jer se i naivna pretraga retko zadrži. U rasporedu „aaa…ab“ reč raste zajedno sa tekstom, pa naivnoj deset puta duži tekst traži oko sto puta više vremena, a druge dve ostaju prave. To su visoki stubići iz prve animacije, izmereni.</p>`],
      ["Zašto naivna ne pobeđuje na običnom tekstu", `
        <p>Očekivanje je da će na običnom tekstu najprostiji kod biti i najbrži. Ali prebrojano na istoj vrsti isečaka, oba rešenja prave oko 1,06 poređenja po bajtu teksta, a na četiri slova 1,33 prema 1,25. Posla je dakle skoro jednako, i ostaje samo razlika u ceni petlje. Naivna nema pripremu, pa vodi na najkraćem tekstu, a kako tekst raste, trošak tabele se razvodni.</p>`],
      ["Šta tačno radi str::find", `
        <p>Pregledan je izvorni kod za Rust 1.91.1 (<code>core/src/str/pattern.rs</code>). Za reč zadatu kao tekst, <code>find</code> uvek koristi algoritam <b>Two-Way</b> (Krošmor i Peren, 1991), koji je O(n + m) bez tabele. Reč podeli na dva dela, prvo poredi desni sleva nadesno, pa levi zdesna nalevo. Korak po korak je u <a href="${P28}#ugradjeno">zadatku 28</a>.</p>
        <ul><li><b>Preskakanje.</b> Pre svakog poređenja gleda samo poslednji bajt prozora. Ako ga sigurno nema u reči, pomeri se za celu njenu dužinu. Skup bajtova je jedan <code>u64</code>, po poslednjih šest bitova bajta.</li>
        <li><b>Na četiri slova</b> preskakanja skoro da nema: reč od 16 slova najčešće sadrži sva četiri. Zato se tamo prednost biblioteke istopi.</li>
        <li><b><code>contains</code> je drugačiji.</b> Za reč od 2 do 32 bajta na procesorima x86-64 prvo pokuša pretragu od po 16 bajtova odjednom (SIMD). <code>find</code> to ne radi.</li></ul>`],
      ["Linearna pretraga u petlji nije linearna", `
        <p><code>match_indices</code> posle pogotka nastavlja <b>iza</b> njega, pa preklopljena mesta ne vraća. Uobičajeno rešenje je petlja: nađi, pa opet <code>find</code> od sledećeg slova. Ali svaki poziv iznova priprema reč i iznova proveri ceo pogodak, dakle O(m) po pogotku. Kad je pogodak na svakom mestu, to je O(n · m), i u merenju je sporije čak i od naivne pretrage.</p>
        <p>KMP posle pogotka nastavi sa onim što već ima. To je ista ušteda kao posle promašaja.</p>`],
      ["Šta svako rešenje pamti", `
        <table><thead><tr><th>rešenje</th><th>pamti</th><th>zašto je linearno</th></tr></thead><tbody>
        <tr><td>naivno</td><td>ništa</td><td>nije</td></tr>
        <tr><td>KMP</td><td>koliko se poklapa <b>do</b> ovog mesta</td><td>padova nema više nego uspona</td></tr>
        <tr><td>Z-funkcija</td><td>koliko se poklapa <b>od</b> svakog mesta</td><td>ivica prozora ide samo udesno</td></tr></tbody></table>
        <p>Iz jedne tabele se dobija druga bez gledanja u reč. Ipak nisu ista stvar: brojevi se razlikuju, dokaz je drugačiji, i samo prva radi bez čuvanja teksta.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Suffix array.</b> Kad je tekst uvek isti, a upita je mnogo, vredi jednom urediti sve završetke teksta, pa svaki upit rešiti polovljenjem: <a href="../../data_structures/suffix_array/index.html">Suffix array</a>.</li><li><b><a href="../rabin_karp/index.html"><b>Rabin-Karp</b></a>.</b> Poredi ${concept("kotrljajuci-hes", "kotrljajući heš")} prozora umesto slova, pa pogodak potvrdi pravim poređenjem. Suštinski je drugačiji, ali je već obrađen u <a href="${P28}#hes">zadatku 28</a>, sa primerom sudara i merenjem, a tamo je za jednu reč bio sporiji od KMP-a u svim rasporedima. Vredi kad se traži mnogo reči iste dužine. Ovde je mesto dobila Z-funkcija, koje u zbirci nema nigde.</li>
        <li><b>Stroža tabela.</b> Ako je slovo iza kraćeg početka isto kao ono koje je upravo promašilo, i taj pokušaj sigurno propada, pa može da se preskoči unapred. To je Knutov dodatak. Smanji broj padova za jedno slovo sa O(m) na O(log m), a ukupna složenost ostaje ista.</li>
        <li><b>Konačni automat.</b> Svi padovi izračunati unapred, za svako moguće slovo. Jedan korak po slovu, ali tabela ima po red za svako slovo azbuke.</li>
        <li><b>Bojer-Mur i Horspul.</b> Gledaju reč od kraja i preskaču. Horspul je u <a href="${P28}#horspul">zadatku 28</a>.</li>
        <li><b><a href="../aho_corasick/index.html"><b>Aho-Corasick</b></a>.</b> KMP za mnogo reči odjednom: ista ideja „najduži kraj koji je i početak“, samo nad stablom svih reči. Tekst se i dalje čita jednom.</li></ul>`],
    ],
  };

  LC.start({
    title: "Knuth-Morris-Pratt", group: "Strings", strict: true,
    summary: "Sva pojavljivanja reči u tekstu za O(n + m): posle promašaja se zna šta je pročitano, pa reč klizi tačno koliko treba, a u tekstu se nikad ne ide unazad.",
    input: {
      fields: [{ id: "text", label: "tekst", size: 18 }, { id: "word", label: "reč", size: 9 }],
      presets: [
        { label: "Pogodak u pročitanom delu, i preklapanje", values: { text: "abababacababaca", word: "ababaca" } },
        { label: "Najgore za naivno", values: { text: "aaaaaaaaaaaaab", word: "aaaaab" } },
        { label: "Jedno slovo, četiri pada", values: { text: "aaaacaaaab", word: "aaaab" } },
        { label: "Skok na nulu promaši jedini pogodak", values: { text: "aaab", word: "aab" } },
        { label: "Pogodak na svakom mestu", values: { text: "aaaaaaa", word: "aaa" } },
        { label: "Nema ponavljanja", values: { text: "programiranje", word: "ranje" } },
        { label: "Naša slova: mesta su bajtovi", values: { text: "šamažaba", word: "žaba" } },
        { label: "Reč duža od teksta", values: { text: "abab", word: "ababa" } },
        { label: "Prazna reč", values: { text: "abcab", word: "" } },
      ],
      parse(v) {
        const text = v.text.trim(), word = v.word.trim();
        for (const s of [text, word]) if (!/^[a-zA-Z0-9čćžšđČĆŽŠĐ]*$/.test(s)) throw new Error("Dozvoljena su slova (i naša) i cifre, bez razmaka.");
        const t = bytes(text), w = bytes(word);
        if (t.length < 1 || t.length > 15) throw new Error("Za prikaz tekst treba da ima od 1 do 15 bajtova; naše slovo je dva.");
        if (w.length > 7) throw new Error("Za prikaz reč sme da ima najviše 7 bajtova; naše slovo je dva.");
        return { text, word, t, w };
      },
      // Za scripts/dev/build_algorithms.mjs: malo različitih slova, da poklapanja bude mnogo.
      random(rnd) {
        const kinds = rnd() < 0.15 ? ["š", "ž", "a"] : ["a", "b", "c"].slice(0, 1 + Math.floor(rnd() * 3));
        const make = (n, limit) => { let s = ""; for (let i = 0; i < n; i++) { const c = kinds[Math.floor(rnd() * kinds.length)]; if (bytes(s + c).length <= limit) s += c; } return s; };
        const text = make(1 + Math.floor(rnd() * 15), 15), from = Math.floor(rnd() * text.length);
        let word = rnd() < 0.5 ? text.slice(from, from + 1 + Math.floor(rnd() * 7)) : make(Math.floor(rnd() * 8), 7);
        while (bytes(word).length > 7) word = word.slice(1);
        return { text, word, t: bytes(text), w: bytes(word) };
      },
      /** Nezavisno od scena: indexOf nad tekstom u kom je svaki bajt jedan znak. */
      valid({ t, w }, ans) {
        const flat = (units) => units.map((u) => String.fromCharCode(u.b)).join(""), hay = flat(t), needle = flat(w), hits = [];
        if (needle) for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + 1)) hits.push(at);
        return ans === (hits.length ? hits.join(", ") : NONE);
      },
    },
    scenes: [task, naive, kmp, zf],
    compare,
  });
})();
