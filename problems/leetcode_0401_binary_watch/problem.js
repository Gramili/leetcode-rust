// Binary Watch: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const b = (t) => `<b>${LC.esc(String(t))}</b>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const lampsText = (n) => `${n} ${plural(n, "lampica", "lampice", "lampica")}`;
  const timesText = (n) => `${n} ${plural(n, "vreme", "vremena", "vremena")}`;
  const calls = (n) => `${n} ${plural(n, "poziv", "poziva", "poziva")}`;

  // ---------- račun ----------
  const VALUES = [8, 4, 2, 1, 32, 16, 8, 4, 2, 1];
  const ones = (x) => [...x.toString(2)].filter((c) => c === "1").length;
  const clock = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
  /** Maska od deset bitova: lampica i je bit 9 − i. */
  const split = (mask) => [mask >> 6, mask & 63];
  const fine = ([h, m]) => h < 12 && m < 60;
  const lit = (mask) => range(10).filter((i) => (mask >> (9 - i)) & 1);
  const all = (n) => range(12).flatMap((h) => range(60).filter((m) => ones(h) + ones(m) === n).map((m) => clock(h, m)));
  const bits = (x, n = 10) => x.toString(2).padStart(n, "0");
  const masksOf = (n) => range(1024).filter((x) => ones(x) === n);
  const why = ([h, m]) => (h > 11 && m > 59 ? `sat ${h} i minut ${m} ne postoje` : h > 11 ? `sat ${h} ne postoji` : `minut ${m} ne postoji`);

  // ---------- crtanje ----------
  const D = 48, LX = (i) => 48 + i * 62 + (i > 3 ? 44 : 0);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Deset lampica: četiri za sate, šest za minute. */
  const watch = (y, look) => [label("wh", LX(0), y - 10, "sati"), label("wm", LX(4), y - 10, "minuti"), ...VALUES.map((v, i) => mark.cell("w" + i, LX(i), y, D, D, v, { size: 17, round: true, state: look(i) }))];
  /** Nađena vremena, po deset u redu. Kad ih ima previše, vide se poslednja, ili prva na kraju. */
  const found = (y, times, rows = 1, end = false) => {
    const room = rows * 10, cut = times.length > room, shown = !cut ? times : end ? [...times.slice(0, room - 1), "…"] : times.slice(-room);
    return [label("fn", 48, y - 10, times.length ? `nađeno: ${times.length}${cut && !end ? ", ovde su poslednja" : ""}` : "nađeno: 0"), ...shown.map((t, i) => mark.cell("f" + i, 48 + i % 10 * 66, y + Math.floor(i / 10) * 40, 62, 34, t, { size: 15, state: end ? "found" : "seen" }))];
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Deset lampica, a neka vremena ne postoje", height: 330,
    lead: "Sat umesto kazaljki ima lampice: četiri za sate i šest za minute. Zna se samo <b>koliko</b> ih svetli, a ne koje. Traže se sva vremena koja sat tada može da pokazuje.",
    frames({ n }) {
      const f = [], times = all(n), masks = masksOf(n).length;
      f.push({ on: [], say: "Svaka lampica vredi onoliko koliko na njoj piše. Četiri leve daju sat: 8, 4, 2 i 1. Šest desnih daje minute: 32, 16, 8, 4, 2 i 1. Kad ništa ne svetli, na satu je 0:00." });
      f.push({ on: lit((6 << 6) | 25), text: "4 + 2 = 6 sati, 16 + 8 + 1 = 25 minuta: 6:25", say: "Vrednosti upaljenih lampica se saberu, posebno levo i posebno desno. Ovde svetli pet lampica i pokazuju <b>6:25</b>. To je običan binarni zapis brojeva 6 i 25." });
      f.push({ on: lit((8 << 6) | 5), text: "8 sati, 4 + 1 = 5 minuta: 8:05", say: "Minuti se uvek pišu sa dve cifre, pa je ovo <b>8:05</b>, a ne 8:5. Sat je obrnut slučaj: ispred njega se nula ne piše, dakle 8, a ne 08." });
      f.push({ on: lit(12 << 6), bad: true, text: "8 + 4 = 12: tog sata nema", say: "Zamka: lampice umeju da pokažu i nešto što nije vreme. Osam i četiri su zajedno 12, a sat ide od 0 do 11. Tako otpadaju sati od 12 do 15." });
      f.push({ on: lit(60), bad: true, text: "32 + 16 + 8 + 4 = 60: tog minuta nema", say: "Isto važi za minute od 60 do 63. Lampice se smeju paliti samo tako da sat bude najviše 11, a minut najviše 59." });
      f.push({ on: [], done: true, answer: times, text: `${lampsText(n)}: ${timesText(times.length)}`, say: `Kad ${plural(n, "svetli", "svetle", "svetli")} ${lampsText(n)}, rasporeda ima ${masks}, a pravih vremena ima ${b(times.length)}. ${times.length ? "Redosled u odgovoru je proizvoljan." : "Odgovor je prazan spisak: sat koristi najviše tri lampice (7 i 11), a minuti najviše pet, pa više od osam nikad ne svetli."}` });
      return f;
    },
    draw(f) {
      const m = watch(48, (i) => (f.on.includes(i) ? (f.bad ? "compare" : "active") : "idle"));
      if (f.text) m.push(center("t", 146, f.text));
      if (f.done) m.push(...found(200, f.answer, 3, true));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ulaz je jedan broj, koliko lampica svetli. Izlaz je spisak vremena, kao tekst. Za ${code(1)} ih je deset: ${code("0:01")}, ${code("0:02")}, ${code("0:04")}, ${code("0:08")}, ${code("0:16")}, ${code("0:32")}, ${code("1:00")}, ${code("2:00")}, ${code("4:00")} i ${code("8:00")}. Za ${code(9)} nema nijednog.</p>`],
      ["Ključno zapažanje", `
        <p>Upaljene lampice su jedinice u ${concept("binarni-zapis", "binarnom zapisu")} sata i minuta. Pitanje „koliko lampica svetli“ je zato isto što i „koliko jedinica imaju ta dva broja zajedno“. Ono može da se čita u dva smera:</p>
        <ul><li>uzmi svako vreme i prebroj mu jedinice;</li>
        <li>uzmi svaki raspored sa tačno toliko jedinica i pogledaj da li je vreme.</li></ul>`],
      ["Koliko čega ima", `
        <p>Deset lampica daje 2<sup>10</sup> = 1.024 rasporeda. Vremena je 12 · 60 = 720. Dakle 304 rasporeda ne pokazuju ništa smisleno.</p>
        <table><thead><tr><th>svetli</th><th>rasporeda</th><th>vremena</th></tr></thead><tbody>${range(11).map((k) => `<tr><td>${k}</td><td>${masksOf(k).length}</td><td>${all(k).length}</td></tr>`).join("")}</tbody></table>`],
      ["Zašto odgovora nema za devet i deset", `
        <p>Od sati do 11 najviše jedinica imaju 7 (0111) i 11 (1011), po tri. Od minuta do 59 najviše imaju 31, 47, 55 i 59, po pet. Više od osam lampica zato ne može da svetli. Za osam ostaje 2 · 4 = 8 vremena, od ${code("7:31")} do ${code("11:59")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Broj lampica je od 0 do 10, pa različitih ulaza ima samo jedanaest.</li>
        <li>Redosled odgovora je proizvoljan. Rešenja na ovoj stranici ga vraćaju različito, pa se u testovima porede uređeni spiskovi.</li></ul>`],
    ],
  };

  // ---------- 1. sva vremena ----------
  const every = {
    id: "sva_vremena", tab: "1. Sva vremena", name: "Sva vremena", file: "all_times", technique: ["Brute force"], title: "Prođi kroz 720 vremena i prebroj jedinice", height: 390,
    time: "O(1)", space: "O(1)",
    lead: "Dve petlje prođu kroz svaki sat i svaki minut. Za svako vreme se prebroje jedinice, i zadrže se ona gde ih je tačno traženi broj.",
    pro: "Nemoguće vreme ne može ni da nastane; najkraće i najteže za pogrešiti", con: "Uvek proveri svih 720 vremena, i kad je odgovor prazan",
    why: [["Prednost", "Granice sata su granice petlji, pa nema nijedne posebne provere."], ["Mana", "Posao ne zavisi od toga koliko odgovora ima."]],
    frames({ n }) {
      const f = [], times = [];
      f.push({ h: null, times: [], hl: ["let mut times = Vec::new();"], say: `Traže se vremena sa ${n} ${plural(n, "upaljenom lampicom", "upaljene lampice", "upaljenih lampica")}. Spoljna petlja ide kroz 12 sati, a unutrašnja za svaki sat kroz svih 60 minuta.` });
      let toldNone = false;
      for (let h = 0; h < 12; h++) {
        const c = ones(h), need = n - c, hit = range(60).filter((m) => ones(m) === need), head = h === 0 ? "Sat 0 je 0000 u binarnom zapisu, bez ijedne lampice." : `Sat ${h} je ${bits(h, 4)}, dakle ${lampsText(c)}.`;
        times.push(...hit.map((m) => clock(h, m)));
        let tail;
        if (need < 0) tail = "To je već više od traženog, pa nijedan minut ne odgovara. Petlja ih ipak sve proveri.";
        else if (need > 5) { tail = toldNone ? `Za minute ostaje ${need}, previše.` : `Za minute ostaje ${need}, a nijedan minut do 59 nema više od pet jedinica. Provera ipak ide do kraja.`; toldNone = true; }
        else tail = `Minuti treba da imaju još ${need}, i takvih je ${hit.length}${hit.length <= 6 ? `: ${hit.join(", ")}` : ""}.`;
        f.push({ h, need, hit, times: [...times], hl: [hit.length ? "times.push(format!(\"{hour}:{minute:02}\"));" : "if lit as i32 == turned_on {"], say: `${head} ${tail}` });
      }
      f.push({ h: null, times, done: true, answer: times, hl: ["pub fn read_binary_watch"], say: `Provereno je svih 720 vremena, a nađeno: ${b(timesText(times.length))}. Provera ima isto toliko za svaki ulaz; menja se samo koliko tekstova treba napisati.` });
      return f;
    },
    draw(f) {
      const m = [label("hl", 34, 30, "sat"), ...range(12).map((h) => mark.cell("h" + h, 34 + h * 58, 40, 54, 34, h, { size: 17, state: h === f.h ? "active" : f.h != null && h < f.h ? "seen" : "idle" }))];
      if (f.done) return [...m, ...found(130, f.times, 4, true), center("t", 340, `provera: 720, odgovora: ${f.times.length}`)];
      m.push(label("ml", 34, 106, "minut"), ...range(60).map((x) => mark.cell("m" + x, 34 + x % 20 * 34.8, 116 + Math.floor(x / 20) * 34, 32, 30, x, { size: 13, state: f.h == null ? "idle" : f.hit.includes(x) ? "found" : "ghost" })));
      m.push(center("t", 248, f.h == null ? "lampice sata + lampice minuta = traženi broj" : `sat ${f.h}: ${ones(f.h)}, za minute ${f.need < 0 ? "ne ostaje ništa" : `ostaje ${f.need}`}`), ...found(310, f.times));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se pogađa koje lampice svetle, prođe se kroz sve što sat uopšte može da pokaže. Za svako vreme se izračuna koliko bi lampica svetlelo, i uporedi sa ulazom.</p>`],
      ["Zašto je tačno", `
        <p>Svako vreme odgovara tačno jednom rasporedu lampica, jer svaki broj ima samo jedan binarni zapis. Petlje obiđu svako vreme jednom, pa u spisku nema ni duplikata ni propusta. Sat 12 i minut 60 se nikad ne pojave, jer do njih petlje ne stižu.</p>`],
      ["Brojanje jedinica", `
        <p><code>count_ones()</code> vraća broj jedinica u broju. Vidi ${concept("trailing-zeros-i-count-ones", "trailing_zeros and count_ones")}, a kako se to računa bez gotove funkcije je u zadatku <a href="../leetcode_0191_number_of_1_bits/index.html">191</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: uvek 720 provera, plus pisanje odgovora kojih je najviše 190. Ulaz je ograničen, pa ništa ne raste. <b>Memorija, O(1)</b> pored odgovora.</p>
        <p>„Stalno“ ne znači i besplatno. Kad svetli deset lampica, svih 720 provera se uradi da bi se vratio prazan spisak.</p>`],
      ["Zamka: zapis minuta", `
        <p>Najčešća greška nije u brojanju nego u tekstu. ${code("{minute:02}")} dopunjava nulom do dve cifre, a ${code("{hour}")} ne dopunjava ništa. Tačno je ${code("8:05")}, a pogrešno i ${code("8:5")} i ${code("08:05")}. Vidi ${concept("format", "format!")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>0..12_u32</code> određuje tip brojača. <code>count_ones</code> postoji samo za cele brojeve poznatog tipa.</li>
        <li><code>count_ones</code> vraća <code>u32</code>, a ulaz je <code>i32</code>, pa se pre poređenja jedan mora prevesti u drugi.</li></ul>`],
    ],
  };

  // ---------- 2. biranje lampica ----------
  /** Pozivi funkcije `light`, redom kojim nastaju. */
  const steps = (n) => {
    const out = [], times = [];
    const go = (from, left, on, h, m) => {
      const bad = h > 11 || m > 59;
      if (!bad && left === 0) times.push(clock(h, m));
      out.push({ on, h, m, left, kind: bad ? "cut" : left === 0 ? "hit" : "go", times: [...times] });
      if (bad || left === 0) return;
      for (let i = from; i <= 10 - left; i++) go(i + 1, left - 1, [...on, i], h + (i < 4 ? VALUES[i] : 0), m + (i < 4 ? 0 : VALUES[i]));
    };
    go(0, n, [], 0, 0);
    return out;
  };
  const DETAIL = 22;
  const choose = {
    id: "biranje", tab: "2. Biranje lampica", name: "Biranje lampica", file: "choose_lamps", technique: ["Backtracking", "Pruning"], title: "Upali jednu, pa biraj dalje samo desno od nje", height: 300,
    time: "O(1)", space: "O(1)",
    lead: "Lampice se pale jedna po jedna, sleva nadesno. Čim sat pređe 11 ili minuti 59, ta grana se napušta. Kad je upaljeno dovoljno, zapisuje se vreme.",
    pro: "Nemoguće se odbacuje rano, sa svim nastavcima; radi i kad lampice nemaju redom vrednosti 1, 2, 4", con: "Rekurzija i dva uslova, a posao je isti kao kod maski",
    why: [["Prednost", "Jedan prestrog zbir ukloni celu granu, a ne jedan raspored."], ["Mana", "Za svaku upaljenu lampicu ide po jedan poziv funkcije."]],
    frames({ n }) {
      const all = steps(n), f = [], told = {};
      const HL = { go: "for (i, &(h, m)) in lamps[..=last].iter().enumerate() {", hit: "times.push(format!(\"{hour}:{minute:02}\"));", cut: "if hour > 11 || minute > 59 {" };
      all.slice(0, DETAIL).forEach((s, k) => {
        const time = clock(s.h, s.m), at = s.on.at(-1), lamp = at == null ? "" : `${at < 4 ? "satnu" : "minutnu"} lampicu ${VALUES[at]}`, off = k > 0 ? all[k - 1].on.length - s.on.length + 1 : 0;
        const act = `${off ? `Vraća se, gasi ${off === 1 ? "poslednju" : `poslednje ${["dve", "tri", "četiri", "pet", "šest", "sedam", "osam", "devet"][off - 2]}`} i pali` : "Pali"} ${lamp}`;
        const first = !told[s.kind]; told[s.kind] = true;
        let say;
        if (k === 0) say = s.kind === "hit" ? `Ne treba upaliti nijednu lampicu. Vreme je ${b(time)}, i to je jedini odgovor.` : `Ništa ne svetli, a treba upaliti ${lampsText(n).replace(/lampica$/, n % 10 === 1 ? "lampicu" : "lampica")}. ${n === 1 ? "Prva može da bude bilo koja." : `Prva upaljena sme da bude samo ona iza koje ih ostaje bar još ${n - 1}.`}`;
        else if (s.kind === "cut") say = `${act}, i nastaje ${s.h > 11 ? `sat ${s.h}` : `minut ${s.m}`}. ${first ? `Toga nema, a svaka nova lampica bi zbir samo povećala. Zato se odbacuje odmah${s.left ? `, bez biranja još ${s.left}` : ""}.` : `Odbacuje se${s.left ? `, a ostalo je još ${s.left}` : ""}.`}`;
        else if (s.kind === "hit") say = `${act}. ${first ? `Upaljeno je tačno ${n}, i ${b(time)} postoji, pa ide u spisak.` : `Novo vreme je ${b(time)}.`}`;
        else say = `${act}. Zasad je ${time}, a treba ih još ${s.left}.${told.right || n < 2 ? "" : " Dalje se bira samo desno od nje, da isti skup ne bi nastao dvaput."}`;
        if (s.kind === "go" && k) told.right = true;
        f.push({ ...s, k: k + 1, hl: [HL[s.kind]], say });
      });
      const last = all.at(-1), cuts = all.filter((s) => s.kind === "cut").length;
      if (all.length > DETAIL) f.push({ on: [], left: null, k: all.length, times: last.times, kind: "rest", hl: ["light(&lamps[i + 1..], left - 1, (hour + h, minute + m), times);"], say: `Dalje ide isto, još ${calls(all.length - DETAIL)}. Posle svakog povratka se gasi poslednja upaljena i proba sledeća desno od nje.` });
      f.push({ on: [], k: all.length, times: last.times, done: true, answer: last.times, hl: ["light(&LAMPS, turned_on as usize, (0, 0), &mut times);"], say: `Ukupno ${plural(all.length, "je bio", "su bila", "je bilo")} ${calls(all.length)}, od toga ${cuts} ${plural(cuts, "odbačen", "odbačena", "odbačeno")} zbog nemogućeg vremena. Nađeno: ${b(timesText(last.times.length))}.` });
      return f;
    },
    draw(f) {
      const m = watch(44, (i) => (!f.on.includes(i) ? (f.on.length && i < f.on.at(-1) ? "ghost" : "idle") : f.kind === "cut" ? "compare" : f.kind === "hit" ? "found" : "active"));
      m.push(center("t", 134, f.done ? "gotovo" : f.kind === "rest" ? "ostali pozivi" : f.kind === "cut" ? why([f.h, f.m]) : `${clock(f.h, f.m)}, još ${f.left}`));
      m.push(label("c", W - 48, 170, `poziva: ${f.k}`, { anchor: "end" }), ...found(180, f.times, 2, f.done));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Bira se koje lampice svetle, a ne koje je vreme. To je biranje k od 10, i pravi se kao svake ${concept("kombinacije", "kombinacije")}: posle izabrane se dalje bira samo među onima desno. Odbacivanje loše grane i povratak na prethodni izbor je ${concept("vracanje-unazad", "Backtracking")}.</p>`],
      ["Zašto sme odmah da se odbaci", `
        <p>Lampice samo dodaju. Ako je zbir sati već 12, nijedna sledeća ga neće smanjiti, pa nijedan nastavak te grane nije vreme. Jedna provera tako ukloni sve rasporede koji počinju sa 8 i 4. Vidi ${concept("odsecanje", "Pruning")}.</p>`],
      ["Drugo odsecanje: dovoljno lampica", `
        <p>Ako treba upaliti još pet, a desno su ostale četiri, grana ne može da uspe. Zato petlja ide samo do mesta iza kog ih ostaje dovoljno. Bez toga bi za deset lampica rekurzija prošla kroz sve početke koji nisu odbačeni zbog vremena, i tek na dnu svakog otkrila da lampica nema.</p>`],
      ["Zašto je tačno", `
        <p>Svaki skup lampica ima samo jedan redosled sleva nadesno, i rekurzija ga pravi baš tim redom. Zato nastane najviše jednom. Preskače se samo ono što nije vreme, ili što ne može da ima dovoljno upaljenih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: najviše ${Math.max(...range(11).map((k) => steps(k).length))} poziva, i to za ${range(11).reduce((a, k) => (steps(k).length > steps(a).length ? k : a), 0)} lampica. <b>Memorija, O(1)</b>: rekurzija ide najviše deset poziva u dubinu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>&amp;lamps[i + 1..]</code> je pogled na ostatak tabele, bez kopije. Vidi ${concept("isecak", "Slice")}.</li>
        <li>Par <code>(hour, minute)</code> se prosleđuje kao kopija, pa pri povratku nema šta da se poništi. Gašenje lampice je samo povratak iz poziva.</li>
        <li>Zbog provere iz drugog odsecanja je <code>lamps.len() - left</code> uvek bar nula. Bez nje bi oduzimanje palo ispod nule.</li></ul>`],
    ],
  };

  // ---------- 3. maske ----------
  const next = (mask) => { const shift = 31 - Math.clz32(mask & -mask), moved = mask + (1 << shift); return { shift, moved, to: moved | ((mask ^ moved) >> (shift + 2)) }; };
  const SHOWN = 20;
  const exact = {
    id: "maske", tab: "3. Tačno toliko jedinica", name: "Tačno toliko jedinica", file: "exact_masks", best: true, technique: ["Gosper's hack", "Bitmask"], title: "Sa rasporeda pravo na sledeći sa isto toliko lampica", height: 330,
    time: "O(1)", space: "O(1)",
    lead: "Deset lampica je broj od deset bitova: gornja četiri su sat, donjih šest minuti. Gosperov postupak ide samo kroz brojeve sa tačno traženim brojem jedinica, a svaki se proveri da li je vreme.",
    pro: "Broj koraka prati broj rasporeda, bez rekurzije; najbrže od tri ili izjednačeno, osim kad ništa ne svetli", con: "Korak sa bitovima traži objašnjenje, a nula lampica poseban slučaj",
    why: [["Zašto je izabrano", "Sva tri rešenja imaju stalan broj koraka, pa odlučuje merenje, a ovo ima najmanje suvišnog posla."], ["Ključ", "Rasporeda sa datim brojem jedinica ima najviše 252, a vremena 720."]],
    frames({ n }) {
      const f = [], times = [], list = masksOf(n), STEP = "mask = moved | (mask ^ moved) >> (shift + 2);", HIT = "times.push(format!(\"{hour}:{minute:02}\"));", TEST = "if hour < 12 && minute < 60 {";
      const told = {};
      list.slice(0, SHOWN).forEach((mask, k) => {
        const hm = split(mask), ok = fine(hm), t = clock(...hm);
        if (ok) times.push(t);
        const first = !told[ok]; told[ok] = true;
        const verdict = ok ? (first ? `Sat je ${hm[0]}, minut ${hm[1]}. Oba postoje, pa ${b(t)} ide u spisak.` : `Vreme ${b(t)}.`) : `${first ? "Ovo nije vreme: " : ""}${first ? why(hm) : why(hm)[0].toUpperCase() + why(hm).slice(1)}.${first ? " Raspored se preskače." : ""}`;
        const lead = k === 0 ? (n ? `Najmanji broj sa ${n} ${plural(n, "jedinicom", "jedinice", "jedinica")} ima sve na desnom kraju: ${bits(mask)}.` : "Bez ijedne lampice maska je 0.") : `Sledeća maska je ${bits(mask)}.`;
        f.push({ mask, k: k + 1, ok, times: [...times], hl: [k === 0 ? "let mut mask = (1_u32 << turned_on) - 1;" : ok ? HIT : TEST], say: `${lead} ${verdict}` });
        if (k === 0 && list.length > 1) {
          const g = next(mask);
          f.push({ mask, k: 1, step: g, times: [...times], hl: ["let moved = mask + (1 << shift);"], say: `Do sledeće se ne ide redom. Najniža jedinica je na mestu ${g.shift}. Kad se tu doda 1, prenos ugasi celu grupu jedinica i upali prvu nulu iznad nje: ${bits(g.moved)}.` });
          f.push({ mask, k: 1, step: g, tail: true, times: [...times], hl: [STEP], say: `${n > 1 ? `Sada jedinica ima premalo. Preostalih ${n - 1} se ${plural(n - 1, "vraća", "vraćaju", "vraća")} na sam desni kraj, gde ${plural(n - 1, "vredi", "vrede", "vredi")} najmanje.` : "Grupa je imala samo jednu jedinicu, pa nema šta da se vrati."} Dobija se najmanji veći broj sa isto toliko jedinica, ${bits(g.to)}.` });
        }
      });
      const good = list.filter((x) => fine(split(x))).map((x) => clock(...split(x)));
      if (list.length > SHOWN) f.push({ mask: list.at(-1), k: list.length, ok: fine(split(list.at(-1))), times: good, hl: ["while mask < 1 << LAMPS {"], say: `Još ${list.length - SHOWN} maski prolazi isto. Poslednja ima sve jedinice levo: ${bits(list.at(-1))}. Sledeća bi imala jedanaesti bit, a lampica je deset, pa petlja staje.` });
      f.push({ mask: null, k: list.length, times: good, done: true, answer: good, hl: [n ? "while mask < 1 << LAMPS {" : "if mask == 0 {"], say: n ? `${plural(list.length, "Proverena je", "Proverene su", "Provereno je")} ${list.length} ${plural(list.length, "maska", "maske", "maski")} umesto svih 720 vremena. Nađeno: ${b(timesText(good.length))}.` : "Maska 0 nema grupu jedinica koju bi trebalo pomeriti, a drugih maski bez jedinica nema. Petlja se zato prekida posle prve." });
      return f;
    },
    draw(f) {
      const on = f.mask == null ? [] : lit(f.mask), S = f.step;
      const rowOf = (key, y, x, name, old) => [label(key + "n", 48, y - 8, name), ...[...bits(x)].map((c, i) => mark.cell(key + i, LX(i), y, D, 34, c, { size: 17, state: c === "1" ? (old && ((old >> (9 - i)) & 1) ? "seen" : "found") : "ghost" }))];
      const m = watch(44, (i) => (!on.includes(i) ? "idle" : S || f.ok ? "active" : "compare"));
      if (S) return [...m, ...rowOf("a", 140, S.moved, `mask + 2 na ${S.shift}`), ...(f.tail ? rowOf("z", 220, S.to, "sledeća maska", S.moved) : []), center("t", 300, f.tail ? "ostatak grupe je vraćen na desni kraj" : "grupa se gasi, a pali se nula iznad nje")];
      const hm = f.mask == null ? null : split(f.mask);
      m.push(center("t", 134, f.done ? "gotovo" : f.ok ? `${bits(f.mask)} = ${clock(...hm)}` : `${bits(f.mask)}: ${why(hm)}`));
      m.push(label("c", W - 48, 190, `maski: ${f.k}`, { anchor: "end" }), ...found(200, f.times, 2, f.done));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Raspored lampica je jedan broj, ${concept("bitmaska", "Bitmask")}. Traže se samo oni sa tačno k jedinica. Umesto da se svaki od 1.024 proverava, ${concept("gosperov-postupak", "Gosper's hack")} od jednog takvog broja izračuna sledeći veći sa isto toliko jedinica. Nijedan se ne preskoči i nijedan suvišan ne nastane.</p>`],
      ["Kako maska postaje vreme", `
        <p><code>mask &gt;&gt; 6</code> odbaci šest minutnih bitova i ostavi sat. <code>mask &amp; 0b11_1111</code> zadrži samo njih. Maska 0110 011001 je tako 6 i 25.</p>`],
      ["Zašto je tačno", `
        <p>Svaka maska ispod 2<sup>10</sup> sa k jedinica se pojavi tačno jednom, jer korak uvek ide na najmanju veću. Dokaz tog koraka je na stranici pojma. Uslov zatim propusti samo ona gde je sat do 11 i minut do 59, a to su sva vremena i ništa drugo.</p>`],
      ["Zamka: nula lampica", `
        <p>Maska 0 nema najnižu jedinicu, pa <code>trailing_zeros()</code> vraća 32. Pomeranje za 32 mesta bi u razvojnoj verziji prekinulo program. Zato se petlja posle maske 0 prekida. Provera mora da bude <b>posle</b> upisa, inače bi se izgubilo ${code("0:00")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: maski ima onoliko na koliko načina se bira k od 10, najviše 252, za pet lampica. Za devet ih je 10, a za deset jedna. <b>Memorija, O(1)</b>: jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>const LAMPS</code> unutar funkcije daje ime broju 10, a ne zauzima ništa dok program radi. Vidi ${concept("const", "const")}.</li>
        <li><code>0b11_1111</code>: donja crta u broju je samo za čitanje.</li>
        <li>Pomeranje ima veći prioritet od <code>|</code>, pa je <code>moved | (mask ^ moved) &gt;&gt; (shift + 2)</code> ispravno bez još jednog para zagrada. Vidi ${concept("pomeranje-bitova", "Bit shifts")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 401, title: "Binary Watch", difficulty: "Lako", url: "https://leetcode.com/problems/binary-watch/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: sat sa lampicama je zagonetka; nabrajanje izbora od po k stavki je na kartici sve-kombinacije, a skup zapisan bitovima na kartici skup-osobina",
      summary: "Sva vremena koja sat sa deset lampica može da pokaže kad svetli zadat broj njih.",
      topics: ["Binary representation", "Bit manipulation", "Combinations"],
      techniques: ["Backtracking", "Bitmask", "Brute force", "Gosper's hack", "Pruning"],
      structures: ["Bitmask", "String", "Vec"],
      rust: ["Bit shifts", "const", "enumerate", "format!", "Slice", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "n", label: "turnedOn", size: 4 }],
      presets: [
        { label: "Osam: malo rasporeda je vreme", values: { n: "8" } },
        { label: "LeetCode 1: jedna lampica", values: { n: "1" } },
        { label: "LeetCode 2: devet, nema odgovora", values: { n: "9" } },
        { label: "Nijedna lampica", values: { n: "0" } },
        { label: "Dve: ispada samo 12:00", values: { n: "2" } },
        { label: "Pet: najviše odgovora", values: { n: "5" } },
      ],
      parse(q) {
        const s = q.n.trim();
        if (!/^\d+$/.test(s) || +s > 10) throw new Error("turnedOn: treba ceo broj od 0 do 10.");
        return { n: +s };
      },
      random: (rnd) => ({ n: Math.floor(rnd() * 11) }),
      /** Nezavisno od scena: lampice se broje skidanjem najveće vrednosti, a redosled nije važan. */
      valid({ n }, ans) {
        const lamps = (v) => [32, 16, 8, 4, 2, 1].reduce((c, x) => (v >= x ? ((v -= x), c + 1) : c), 0), want = [];
        for (let t = 0; t < 720; t++) if (lamps(Math.floor(t / 60)) + lamps(t % 60) === n) want.push(`${Math.floor(t / 60)}:${t % 60 < 10 ? "0" : ""}${t % 60}`);
        return [...ans].sort().join() === want.sort().join();
      },
    },
    scenes: [task, every, choose, exact],
    compare: {
      nLabel: "broj upaljenih lampica",
      race: [1, 3, 5, 8],
      layouts: [["count", "isti broj lampica"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Različitih ulaza ima samo jedanaest, pa se u jednom redu uvek ponavlja isti, i procesor grananja može da upamti. Zato je posebno mereno i svih jedanaest ulaza ispremeštano; to je navedeno u tekstu. Nula lampica nije na grafikonu, jer osa počinje od 1. U vreme ulazi i oslobađanje spiska.",
      verdictTitle: "Izabrano: tačno toliko jedinica",
      verdict(bench, num) {
        const at = (n) => bench.count.find((r) => r.n === n);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { all_times: "sva vremena", choose_lamps: "biranje lampica" }, five = at(5), ten = at(10), eight = at(8), mix = bench.mixed[0], zero = bench.zero[0];
        const loses = [zero, ...bench.count].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.exact_masks * 0.97).map((k) => `${names[k]}, ${r.n ? lampsText(r.n) : "nijedna lampica"}: ${t(r[k])} prema ${t(r.exact_masks)}`));
        const hand = bench.count.filter((r) => r.by_hand < r.exact_masks).map((r) => r.n);
        return `<p>Broj koraka je kod sva tri rešenja ograničen, pa odlučuje merenje. Kad se svih jedanaest ulaza ispremešta, izabrano u proseku traje ${t(mix.exact_masks)}, biranje lampica ${t(mix.choose_lamps)}, a sva vremena ${t(mix.all_times)}.</p>
        <ul><li><b>Zašto ne sva vremena:</b> 720 provera se radi i kad odgovora skoro nema. Za osam lampica je to ${t(eight.all_times)} prema ${t(eight.exact_masks)}, a za deset ${t(ten.all_times)} prema ${t(ten.exact_masks)}. Za pet lampica, gde je odgovora najviše, razlika je mnogo manja: ${t(five.all_times)} prema ${t(five.exact_masks)}.</li>
        <li><b>Zašto ne biranje lampica:</b> prolazi iste rasporede, uz poziv funkcije za svaku upaljenu lampicu: ${t(five.choose_lamps)} prema ${t(five.exact_masks)} za pet.</li>
        <li><b>Gde izabrano gubi</b> od rešenja sa stranice: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom ulazu za više od 3 %."}</li>
        <li><b>Šta je zaista skupo:</b> pisanje teksta. Prolaz kroz svih 720 vremena, u kom se tekst sastavlja znak po znak umesto sa <code>format!</code>, za pet lampica traje ${t(five.by_hand)}. ${hand.length ? `Brži je od izabranog za ${hand.join(", ")} lampica, iako radi više provera.` : ""}</li></ul>`;
      },
      article: [
        ["Tri načina da se nabroji isto", `
          <table><thead><tr><th>rešenje</th><th>šta nabraja</th><th>šta odbacuje</th><th>koraka za 1, 5 i 9 lampica</th></tr></thead><tbody>
          <tr><td>sva vremena</td><td>vremena</td><td>pogrešan broj lampica</td><td>720, 720, 720</td></tr>
          <tr><td>biranje lampica</td><td>delove rasporeda</td><td>nemoguće vreme, čim nastane</td><td>${[1, 5, 9].map((k) => steps(k).length).join(", ")} poziva</td></tr>
          <tr><td>tačno toliko jedinica</td><td>rasporede</td><td>nemoguće vreme, na kraju</td><td>${[1, 5, 9].map((k) => masksOf(k).length).join(", ")} maski</td></tr></tbody></table>`],
        ["Koje bi rešenje trebalo napisati", `
          <p>U razgovoru ili u stvarnom programu bi prvo rešenje bilo sasvim dovoljno. Ima dve petlje i jedan uslov, a granice sata ne mogu da se zaborave. Izabrano je treće zato što u merenju pobeđuje, po pravilu koje važi za celu zbirku.</p>
          <p>Kad bi neko zaista zvao funkciju milion puta, ne bi birao između ova tri, nego bi jednom napravio svih jedanaest spiskova i vraćao gotov.</p>`],
        ["Zašto je tekst skuplji od računa", `
          <p>Svako nađeno vreme je nov <code>String</code>, dakle jedno zauzimanje memorije, i jedan prolaz kroz opšti mehanizam za ispis. Provera jednog rasporeda je nekoliko operacija nad brojevima. Zato se rešenja najviše razlikuju tamo gde odgovora ima malo, a najmanje tamo gde ih je najviše.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gotova tabela.</b> Svih jedanaest odgovora može da se upiše u program. To je najbrže, ali više nije postupak, nego prepisan rezultat.</li>
          <li><b>Podela na sate i minute.</b> Sati se unapred grupišu po broju jedinica, minuti takođe, pa se spajaju grupe čiji je zbir traženi. Nema nijednog odbačenog rasporeda, ali treba napraviti grupe. Nije mereno.</li>
          <li><b>Prolaz kroz svih 1.024 maske.</b> Ista ideja kao prvo rešenje, uz više provera, i uz uslov za nemoguće vreme koji tamo ne treba.</li></ul>`],
      ],
    },
  });
})();
