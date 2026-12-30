// Elimination Game: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const and = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  const MAX_N = 30;

  // ---------- račun ----------
  /** Prolazi po tekstu zadatka: ko je bio, ko ispada, ko ostaje, i s koje strane. */
  const passes = (n) => {
    const out = [];
    let list = range(n).map((i) => i + 1), fromLeft = true;
    while (list.length > 1) {
      const last = list.length - 1, falls = (i) => (fromLeft ? i : last - i) % 2 === 0;
      const gone = list.filter((_, i) => falls(i)), kept = list.filter((_, i) => !falls(i));
      out.push({ list, gone, kept, fromLeft });
      list = kept; fromLeft = !fromLeft;
    }
    return out;
  };
  const answerOf = (n) => (n === 1 ? 1 : passes(n).at(-1).kept[0]);
  const side = (left) => (left ? "sleva" : "zdesna");

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const step = (n) => Math.min(44, 744 / n), X = (i, n) => (W - n * step(n)) / 2 + i * step(n), mid = (i, n) => X(i, n) + (step(n) - 2) / 2;
  /** Svi brojevi od 1 do n, svaki na svom mestu. */
  const numbers = (n, y, look, key = "v") => range(n).map((i) => mark.cell(key + (i + 1), X(i, n), y, step(n) - 2, 32, i + 1, { size: n > 18 ? 12 : 15, state: look(i + 1) }));
  const arrow = (key, y, left) => mark.link(key, left ? 300 : 460, y, left ? 460 : 300, y, { arrow: true, state: "active" });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki drugi ispada, čas sleva, čas zdesna", height: 270,
    lead: "U spisku su brojevi od 1 do n. Prvi prolaz ide sleva: izbriše prvi broj, pa svaki drugi iza njega. Sledeći ide zdesna i briše poslednji, pa svaki drugi ispred njega. Tako naizmenično, dok ne ostane jedan. Koji?",
    frames({ n }) {
      const f = [], P = passes(n), ans = answerOf(n);
      f.push({ kept: range(n).map((i) => i + 1), gone: [], title: `brojeva: ${n}`, say: n === 1 ? "U spisku je samo broj 1. Prolaza nema, i on ostaje." : `U spisku je ${n} ${plural(n, "broj", "broja", "brojeva")}, od 1 do ${n}.` });
      P.forEach((p, i) => {
        const few = p.gone.length <= 6;
        f.push({ kept: p.kept, gone: p.gone, left: p.fromLeft, title: `prolaz ${i + 1}, ${side(p.fromLeft)}: ostaje ${p.kept.length}`, say: `Prolaz ${i + 1} ide <b>${side(p.fromLeft)}</b>. ${(few ? p.gone.length > 1 : plural(p.gone.length, false, true, false)) ? "Ispadaju" : "Ispada"} ${few ? and(p.gone) : `${p.gone.length} ${plural(p.gone.length, "broj", "broja", "brojeva")}`}, a ${p.kept.length > 1 && p.kept.length <= 6 ? "ostaju" : "ostaje"} ${p.kept.length <= 6 ? and(p.kept) : `${p.kept.length}, od ${p.kept[0]} do ${p.kept.at(-1)}`}.${p.fromLeft ? "" : p.list.length % 2 ? ` Prvi preostali, ${p.list[0]}, je ovaj put <b>ispao</b>.` : ` Prvi preostali, ${p.list[0]}, <b>nije ispao</b>.`}` });
      });
      if (P.length > 1) f.push({ proof: true, say: "Kad se ide zdesna, prvi u spisku ispada samo ponekad. Obeleži poslednjeg, pa svakog drugog ka početku. Kad je brojeva <b>paran</b> broj, svi se podele u parove, a iz svakog para ispada desni, pa prvi ostaje. Kad je <b>neparan</b>, prvi je bez para, i ispada." });
      f.push({ kept: [ans], gone: [], done: true, answer: ans, title: `ostaje ${ans}`, say: `Odgovor je <b>${ans}</b>.${P.length ? ` Prolaza je bilo ${P.length}, jer se spisak svaki put prepolovi.` : ""}` });
      return f;
    },
    draw(f, { n }) {
      if (f.proof) {
        const row = (key, y, count) => range(count).map((i) => mark.cell(key + i, 280 + i * 62, y, 50, 40, i ? "" : "prvi", { size: 15, state: (count - 1 - i) % 2 === 0 ? "ghost" : i ? "idle" : "found" }));
        const last = range(5).map((i) => mark.cell("q" + i, 280 + i * 62, 140, 50, 40, i ? "" : "prvi", { size: 15, state: i % 2 === 0 ? "ghost" : "idle" }));
        return [label("a", 40, 75, "šest brojeva, paran broj"), ...row("p", 50, 6), label("b", 40, 165, "pet brojeva, neparan broj"), ...last, center("c", 230, "isprekidani ispadaju u prolazu zdesna", 16)];
      }
      return [...numbers(n, 50, (v) => (f.done && f.kept[0] === v ? "found" : f.kept.includes(v) ? "idle" : f.gone.includes(v) ? "compare" : "ghost")),
        center("t", 140, f.title), ...(f.left == null ? [] : [arrow("d", 180, f.left)]), label("k", W / 2, 226, f.gone.length ? "istaknuti su oni koji upravo ispadaju" : f.done ? "zelen je onaj koji ostaje" : "nijedan još nije ispao", { anchor: "middle" })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("n = 9")}: prvi prolaz ostavi 2, 4, 6, 8. Drugi ide zdesna, izbriše 8 i 4, i ostavi 2 i 6. Treći opet ide sleva, izbriše 2, i ostaje 6. Za ${code("n = 1")} odgovor je 1, jer nema šta da se briše.</p>`],
      ["Koliko brojeva ostaje", `
        <p>Od m brojeva posle jednog prolaza ostane ⌊m / 2⌋, bez obzira na smer. Ako je m neparno, ispadne jedan više nego što ostane, jer ispadaju oba kraja. Zato je prolaza onoliko koliko puta n može da se prepolovi pre nego što se dođe do 1. Za milijardu je to 29.</p>`],
      ["Ključno zapažanje: kad ispada prvi", `
        <p>Sleva prvi uvek ispada. Zdesna zavisi od broja preostalih. Neka ih je m, na mestima od 0 do m − 1. Ispada mesto m − 1, pa m − 3, pa m − 5, dakle sva mesta koja su od poslednjeg udaljena za paran broj. Prvi je na mestu 0, a od poslednjeg je udaljen m − 1. To je parno <b>tačno kad je m neparno</b>.</p>
        <p>Dovoljno je dakle pratiti prvog. Kad ostane samo jedan, on je i prvi, i to je odgovor.</p>`],
      ["Granice iz zadatka", `
        <p>n je od 1 do milijardu. Spisak od toliko brojeva je četiri gigabajta, pa brisanje iz spiska radi samo za manje n.</p>`],
      ["Zamke", `
        <ul><li><b>Smer se menja u svakom prolazu.</b> Kad bi se uvek brisalo sleva, ostao bi najveći stepen dvojke koji nije veći od n.</li>
        <li><b>Prvi se ne pomera uvek.</b> Česta greška je da se on pomeri i kod prolaza zdesna sa parnim brojem preostalih.</li>
        <li><b>n = 1.</b> Nijedan prolaz se ne izvodi.</li></ul>`],
    ],
  };

  // ---------- 1. spisak ----------
  const list = {
    id: "spisak", tab: "1. Brisanje iz spiska", name: "Brisanje iz spiska", file: "remove_from_list", technique: ["Simulation"], title: "Izvedi igru, pa vidi ko je ostao", height: 280,
    time: "O(n)", space: "O(n)",
    lead: "Spisak stvarno postoji i u svakom prolazu se prepolovi. Umesto da se čas čita sleva, čas zdesna, spisak se posle svakog prolaza okrene, pa je pravilo uvek isto.",
    pro: "Prepisana igra, bez ijednog zapažanja; služi i kao provera za ostala", con: "Za milijardu brojeva bi trebalo četiri gigabajta",
    why: [["Prednost", "Radi i kad se pravila promene, na primer kad ispada svaki treći."], ["Mana", "Pamti sve brojeve, a na kraju treba jedan."]],
    frames({ n }) {
      const f = [], P = passes(n), ans = answerOf(n);
      const CUT = "list = list.into_iter().skip(1).step_by(2).collect();";
      let now = range(n).map((i) => i + 1), work = 0;
      f.push({ list: now, work, hl: ["let mut list: Vec<i32> = (1..=n).collect();"], say: `Spisak se napravi ceo: ${n} ${plural(n, "broj", "broja", "brojeva")}.` });
      P.forEach((p, i) => {
        work += now.length;
        const kept = now.filter((_, k) => k % 2 === 1);
        f.push({ list: now, cut: true, work, hl: ["while list.len() > 1 {"], say: i === 0 ? "Prolaz 1. Ispadaju mesta 0, 2, 4 i tako dalje: prvi, pa svaki drugi iza njega." : i === 1 ? `Prolaz 2. U igri se ide zdesna, ali je spisak okrenut, pa je na početku baš ${now[0]}. Pravilo je isto: ispada mesto 0, pa svako drugo.` : `Prolaz ${i + 1}. Ispada ${now[0]}${now.length > 2 ? ", pa svaki drugi iza njega" : ""}.` });
        now = kept;
        f.push({ list: now, work, hl: [CUT], say: `${now.length > 1 && now.length <= 6 ? "Ostaju" : "Ostaje"} ${now.length <= 6 ? and(now) : `${now.length} ${plural(now.length, "broj", "broja", "brojeva")}`}.${now.length === 1 ? " To je jedan jedini, pa okretanje ništa ne menja i petlja se završava." : ""}` });
        if (now.length > 1) { now = [...now].reverse(); f.push({ list: now, work, hl: ["list.reverse();"], say: i === 0 ? "Spisak se okrene. Drugi kraj je sada na početku, i sledeći prolaz ne mora da zna s koje strane ide." : `Spisak se opet okrene, i na početku je ${now[0]}.` }); }
      });
      f.push({ list: [ans], work, done: true, answer: ans, hl: ["list[0]"], say: `Odgovor je <b>${ans}</b>.${work ? ` Pregledanih mesta je ukupno ${work}, manje od dvostrukog n.` : " Petlja se nije izvršila nijednom."}` });
      return f;
    },
    draw(f, { n }) {
      const m = f.list.length, D = 26, x = (i) => (W - m * 24.8) / 2 + i * 24.8, first = f.list.indexOf(Math.min(...f.list)) === 0 || m === 1;
      return [label("a", 8, 34, "svi brojevi; isprekidani su ispali"), ...numbers(n, 46, (v) => (f.list.includes(v) ? (f.done ? "found" : "idle") : "ghost")),
        label("b", 8, 126, `list, dužina ${m}${first ? "" : ", okrenut"}`), ...f.list.map((v, i) => mark.cell("l" + v, x(i), 140, D - 3, 32, v, { size: 12, state: f.done ? "found" : f.cut ? (i % 2 ? "active" : "compare") : "active" })),
        center("t", 216, f.done ? `ostaje ${f.list[0]}` : f.cut ? "ispada mesto 0, pa svako drugo" : `prvi u spisku: ${f.list[0]}`), label("w", W / 2, 254, `pregledanih mesta: ${f.work}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Čista ${concept("simulacija", "simulacija")}. Prolaz zdesna je isto što i prolaz sleva kroz okrenut spisak. Zato u kodu nema dva slučaja, nego jedno pravilo i ${code("reverse")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog prolaza spisak sadrži tačno preostale brojeve, poređane od kraja sa kog kreće sledeći prolaz. Pre prvog to važi, jer se kreće sleva. Okretanje posle brisanja održi istu tvrdnju, jer sledeći prolaz kreće sa suprotnog kraja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, iako je petlji više. Prvi prolaz pregleda n brojeva, drugi n / 2, treći n / 4. Zbir n + n/2 + n/4 + … je manji od 2n. <b>Memorija, O(n)</b>.</p>`],
      ["Gde prestaje da radi", `
        <p>Za milijardu brojeva je to 4 GB samo za prvi spisak. Program bi ili bio prekinut, ili bi sve usporio. Zato se ovde računa kao rešenje koje ne poštuje granice zadatka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("step-by", "step_by")} uvek uzme prvi element koji dobije, pa korak od njega. Zato je ispred ${code("skip(1)")}: prvi mora da ispadne.</li>
        <li>${concept("swap-i-reverse", "reverse")} okreće niz u mestu.</li>
        <li>${code("list[0]")} ovde ne može da prekine program: od dva ili više brojeva uvek ostane bar jedan, pa spisak nikad nije prazan.</li></ul>`],
    ],
  };

  // ---------- 2. tri broja ----------
  const head = {
    id: "prvi", tab: "2. Prvi i korak", name: "Prvi, korak i broj preostalih", file: "track_head", technique: ["Parity", "Simulation"], title: "Ceo spisak opisan sa tri broja", height: 300,
    time: "O(log n)", space: "O(1)",
    lead: "Preostali brojevi su uvek na jednakom razmaku. Zato je dovoljno znati prvog, razmak i koliko ih je. Svaki prolaz udvostruči razmak, prepolovi broj, i ponekad pomeri prvog.",
    pro: "Najviše 29 kratkih koraka za milijardu brojeva; svaki korak ima jasno značenje", con: "Za svaki prolaz po jedno grananje koje zavisi od n, pa procesor ne može uvek da ga pogodi",
    why: [["Prednost", "Najlakše se objasni i izvede na papiru, a za ovaj zadatak je više nego dovoljno brzo."], ["Mana", "Ide prolaz po prolaz, a svi prolazi mogu da se izračunaju odjednom."]],
    frames({ n }) {
      const f = [], P = passes(n), ans = answerOf(n);
      let h = 1, s = 1, m = n;
      f.push({ h, s, m, alive: range(n).map((i) => i + 1), hl: ["let (mut head, mut step, mut left) = (1, 1, n);"], say: `Na početku je prvi 1, razmak 1, a preostalih je ${n}.` });
      let even = false, odd = false;
      P.forEach((p, i) => {
        const moves = p.fromLeft || m % 2 === 1;
        f.push({ h, s, m, alive: p.list, gone: p.gone, left: p.fromLeft, moves, i, hl: ["if from_left || left % 2 == 1 {"], say: p.fromLeft ? `Prolaz ${i + 1}, sleva. Prvi, ${h}, <b>uvek ispada</b>.${i === 0 ? " Novi prvi je onaj do njega, za jedan razmak dalje." : ""}`
          : m % 2 ? `Prolaz ${i + 1}, zdesna. Preostalih je ${m}, <b>neparno</b>.${odd ? "" : " Ispadaju poslednji, pa svaki drugi ka početku, i niz se završi baš na prvom."} ${h} ispada.`
            : `Prolaz ${i + 1}, zdesna. Preostalih je ${m}, <b>parno</b>.${even ? "" : " Iz svakog para ispada desni, a prvi je levi u svom paru."} ${h} ostaje.` });
        if (!p.fromLeft) { if (m % 2) odd = true; else even = true; }
        const old = h; if (moves) h += s;
        s *= 2; m = Math.floor(m / 2);
        f.push({ h, s, m, alive: p.kept, hl: [...(moves ? ["head += step;"] : []), "step *= 2;", "left /= 2;"], say: `${moves ? `Prvi je sada ${old} + ${s / 2} = ${h}.` : `Prvi je i dalje ${h}.`} Između svaka dva preostala je nestao po jedan, pa je razmak ${s}. Preostalih je ${m}.` });
      });
      f.push({ h, s, m, alive: [ans], done: true, answer: h, hl: ["while left > 1 {"], say: `Preostao je jedan broj, a on je i prvi. Odgovor je <b>${h}</b>.` });
      return f;
    },
    draw(f, { n }) {
      const out = [...numbers(n, 70, (v) => (f.done && v === f.h ? "found" : f.gone?.includes(v) ? "compare" : v === f.h ? "active" : f.alive.includes(v) ? "idle" : "ghost")), mark.pointer("h", mid(f.h - 1, n), 106, "head")];
      if (f.alive.length > 1) out.push(mark.arc("s", mid(f.alive[0] - 1, n), mid(f.alive[1] - 1, n), 66, { state: "active" }));
      [["head", f.h], ["step", f.s], ["left", f.m]].forEach(([t, v], i) => out.push(label("b" + i, 190 + i * 140 + 50, 178, t, { anchor: "middle" }), mark.cell("c" + i, 190 + i * 140, 186, 100, 44, v, { size: 20, state: f.done ? (i ? "seen" : "found") : "idle" })));
      out.push(center("t", 272, f.done ? `ostaje ${f.h}` : f.left == null ? "svi preostali: head, head + step, head + 2 · step, …" : `prolaz ${f.i + 1}, ${side(f.left)}: prvi ${f.moves ? "ispada" : "ostaje"}`, 16));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Preostali se uvek pišu kao head, head + step, head + 2 · step i tako dalje, left njih. Na početku je to 1, 2, 3, …, n. Kad iz takvog niza ispadne svaki drugi, ostaje opet takav niz, samo sa dvostrukim razmakom. Spisak zato ne mora da postoji.</p>`],
      ["Dokaz: zašto zdesna prvi ispada samo kad je neparno", `
        <p>Neka je preostalih left. Prolaz zdesna briše mesta left − 1, left − 3, left − 5 i tako dalje. Prvi je na mestu 0.</p>
        <ul><li><b>left je parno.</b> Tada je left − 1 neparno, a oduzimanjem dvojke ostaje neparno. Mesto 0 se preskoči, i poslednje obrisano je mesto 1. Prvi ostaje.</li>
        <li><b>left je neparno.</b> Tada je left − 1 parno, i niz obrisanih se završi na 0. Prvi ispada, a novi prvi je na mestu 1, dakle head + step.</li></ul>
        <p>Kod prolaza sleva se briše mesto 0, pa 2, pa 4. Tu je prvi obrisan uvek, i parnost nije važna.</p>`],
      ["Zašto se ne prati i poslednji", `
        <p>Poslednji je head + (left − 1) · step, pa se uvek može izračunati. Ali ne treba: kad left padne na 1, prvi i poslednji su isti broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: left se svaki put prepolovi, pa je prolaza ⌊log₂ n⌋. Za milijardu ih je 29. <b>Memorija, O(1)</b>.</p>`],
      ["Prelivanje", `
        <p>${code("head")} je uvek broj iz spiska, pa ne može da pređe n. ${code("step")} je posle svih prolaza najveći stepen dvojke koji nije veći od n. I za najveće n koje staje u ${code("i32")} je to 2³⁰, i staje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("||")} ne računa desnu stranu ako je leva tačna. Ovde to ne menja rezultat, samo štedi račun.</li>
        <li>${code("let (mut head, mut step, mut left) = …")}: svaka promenljiva u torci traži svoje ${code("mut")}.</li></ul>`],
    ],
  };

  // ---------- 3. ogledalo ----------
  const calls = (n) => { const out = [n]; while (out.at(-1) > 1) out.push(Math.floor(out.at(-1) / 2)); return out; };
  const mirror = {
    id: "ogledalo", tab: "3. Ogledalo", name: "Rekurzija sa ogledalom", file: "mirror", technique: ["Recursion", "Symmetry"], title: "Posle prvog prolaza ostaje ista igra, obrnuta", height: 400,
    time: "O(log n)", space: "O(log n)",
    lead: "Prvi prolaz ostavi 2, 4, 6 i tako dalje. To je upola manji spisak, a igra se nastavlja zdesna. Igra zdesna je ista kao igra sleva, viđena u ogledalu.",
    pro: "Jedna jednačina, bez smera i bez parnosti", con: "Otvoreni pozivi stoje na stack-u, a rezultat se računa tek u povratku",
    why: [["Prednost", "Parnost se nigde ne pominje, jer je u sebi nosi celobrojno deljenje."], ["Mana", "U merenju je sporija od praćenja prvog broja, i troši stack."]],
    frames({ n }) {
      const f = [], C = calls(n), last = C.length - 1;
      f.push({ open: 1, got: C.length, hl: ["    fn survivor(n: i32) -> i32 {"], say: `Traži se f(${n}), u kodu ${code("survivor")}: ko ostaje od ${n} ${plural(n, "broja", "broja", "brojeva")} kad prvi prolaz ide sleva.` });
      for (let i = 1; i <= last; i++) f.push({ open: i + 1, got: C.length, hl: ["let half = n / 2;"], say: `Od ${C[i - 1]} posle prolaza sleva ${plural(C[i], "ostaje", "ostaju", "ostaje")} ${C[i]}. ${i === 1 ? `Da bi se znalo ko pobeđuje među njima, prvo treba f(${C[i]}).` : `Treba f(${C[i]}).`}` });
      f.push({ open: C.length, got: last, base: true, hl: ["return 1;"], say: "Kad je broj samo jedan, on ostaje: f(1) = 1. Odavde se pozivi vraćaju." });
      for (let i = last - 1; i >= 0; i--) {
        const h = C[i + 1], r = answerOf(h), v = answerOf(C[i]);
        f.push({ open: C.length, got: i, strip: { h, r }, hl: ["2 * (half + 1 - survivor(half))"], say: i === last - 1 ? `f(${C[i]}): ${plural(h, "preostao je", "preostala su", "preostalo je")} ${h}, i igra ide zdesna. Sleva bi pobedilo mesto ${r}. U ogledalu je to mesto ${h} + 1 − ${r} = ${h + 1 - r}, a na njemu je broj 2 · ${h + 1 - r} = <b>${v}</b>.` : `f(${C[i]}): sleva bi od ${h} pobedilo mesto ${r}, dakle zdesna mesto ${h + 1 - r}. Na njemu je broj <b>${v}</b>.` });
      }
      f.push({ open: C.length, got: 0, done: true, answer: answerOf(n), hl: ["    survivor(n)"], say: `Odgovor je f(${n}) = <b>${answerOf(n)}</b>. ${last ? `Poziva je bilo ${C.length}, i u najdubljem trenutku su svi bili na stack-u.` : "Bio je dovoljan jedan poziv."}` });
      return f;
    },
    draw(f, { n }) {
      const C = calls(n), out = [label("h", 60, 26, "pozivi")];
      C.slice(0, f.open).forEach((v, i) => {
        const y = 38 + i * 36, known = i >= f.got;
        out.push(mark.cell("f" + i, 60 + i * 26, y, 78, 28, `f(${v})`, { size: 15, state: f.done ? "seen" : known ? (i === f.got ? "active" : "seen") : i === f.open - 1 && !f.strip && !f.base ? "active" : "idle" }));
        if (known) out.push(mark.cell("r" + i, 300, y, 54, 28, answerOf(v), { size: 16, state: f.done && i === 0 ? "found" : i === f.got ? "found" : "seen" }), mark.text("e" + i, 374, y + 20, i === C.length - 1 ? "osnovni slučaj" : `2 · (${C[i + 1]} + 1 − ${answerOf(C[i + 1])})`, { size: 15, cls: "label" }));
      });
      if (f.strip) {
        const { h, r } = f.strip, w = Math.min(44, 600 / h), x = (i) => 140 + i * w, m = h + 1 - r;
        out.push(label("s1", 12, 266, "mesto sleva"), label("s2", 12, 306, "mesto zdesna"), label("s3", 12, 346, "broj"));
        for (const i of range(h)) out.push(mark.cell("x" + i, x(i), 246, w - 3, 30, i + 1, { size: 14, state: i + 1 === r ? "compare" : "idle" }), mark.cell("y" + i, x(i), 286, w - 3, 30, h - i, { size: 14, state: h - i === r ? "active" : "idle" }), mark.cell("z" + i, x(i), 326, w - 3, 30, 2 * (i + 1), { size: 14, state: i + 1 === m ? "found" : "idle" }));
        out.push(label("s4", 140, 384, `isto mesto ${r}, brojano sa drugog kraja`));
      } else out.push(center("t", 300, f.done ? `ostaje ${answerOf(n)}` : f.base ? "f(1) = 1" : "f(n) = 2 · (n/2 + 1 − f(n/2))"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Neka je f(n) broj koji ostaje od 1, 2, …, n kad se kreće sleva. Posle prvog prolaza ostaju parni: 2, 4, …, 2h, gde je h = ⌊n / 2⌋. To je spisak 1, 2, …, h u kom je sve pomnoženo sa dva. Igra nad njim je ista, samo kreće zdesna.</p>`],
      ["Ogledalo", `
        <p>Neka se h brojeva stavi pred ogledalo. Broj na mestu p sleva je u ogledalu na mestu h + 1 − p. Igra koja kreće zdesna u ogledalu izgleda kao igra koja kreće sleva, a za nju je odgovor f(h). Zato igra zdesna ostavlja mesto h + 1 − f(h).</p>
        <p>Kad se to pomnoži sa dva, dobija se cela jednačina: <b>f(n) = 2 · (⌊n / 2⌋ + 1 − f(⌊n / 2⌋))</b>, uz f(1) = 1. Vidi ${concept("simetrija", "Simetrija")}.</p>`],
      ["Provera na primeru", `
        <p>f(9) = 2 · (4 + 1 − f(4)). Dalje je f(4) = 2 · (2 + 1 − f(2)), a f(2) = 2 · (1 + 1 − f(1)) = 2. Zato je f(4) = 2 · (3 − 2) = 2, i f(9) = 2 · (5 − 2) = 6.</p>
        <p>Usput se vidi i da n i n + 1 imaju isti odgovor kad je n parno: oba daju isto h. Neparan broj na kraju ispadne već u prvom prolazu.</p>`],
      ["Gde je nestala parnost", `
        <p>Kod praćenja prvog broja je za prolaz zdesna trebalo pitati da li je preostalih neparno. Ovde se smer nikad ne menja, jer se umesto njega menja pogled. Mesto h + 1 − p zavisi od h, i tako u račun uđe da li je kraj ispao ili nije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>. <b>Memorija, O(log n)</b>: za milijardu je na stack-u 30 poziva. Množenje sa dva i oduzimanje čekaju povratak, pa prevodilac ovo ne može prosto da pretvori u skok na početak.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Međurezultat ${code("half + 1 - …")} je uvek od 1 do ${code("half")}, pa proizvod ne prelazi n i ne može da se prelije.</li>
        <li>Rekurzija je u unutrašnjoj funkciji ${code("survivor")}. Na LeetCode-u je spoljna funkcija deo tipa ${code("Solution")}, pa bi samu sebe morala da zove kao ${code("Self::last_remaining")}.</li>
        <li>Rust ne obećava da će rekurziju pretvoriti u petlju. Ovde to nije važno, jer je dubina najviše 30.</li></ul>`],
    ],
  };

  // ---------- 4. bitovi ----------
  const bits = {
    id: "bitovi", tab: "4. Bitovi", name: "Bitovi", file: "bits", best: true, technique: ["Binary representation", "Bitmask", "Parity"], title: "Svaki prolaz je jedan bit odgovora", height: 360,
    time: "O(1)", space: "O(1)",
    lead: "Prolaz i pomeri prvog ili za tačno 2ⁱ, ili nimalo. Zato pomeraji zajedno čine binarni zapis. Za prolaze sleva je bit uvek jedan, a za prolaze zdesna je isti kao u n.",
    pro: "Nekoliko naredbi procesora, bez petlje, za svako n isto", con: "Iz koda se ne vidi igra; bez objašnjenja mu niko ne bi verovao",
    why: [["Zašto je izabrano", "Jedino ne zavisi od n, i u merenju je najbrže čim postoji bar nekoliko prolaza."], ["Ključ", "Da li je u prolazu i preostalih neparno, piše u bitu i broja n."]],
    frames({ n }) {
      const k = Math.floor(Math.log2(n)), below = 2 ** k - 1, or = n | 21, and2 = or & below, ans = and2 + 1;
      const OUT = "1 + ((n | FROM_LEFT) & below_top)";
      return [
        { rows: 1, k, hl: ["pub fn last_remaining(n: i32) -> i32 {"], say: `Broj n = ${n}, zapisan binarno. Posle i prolaza preostalih je n pomereno udesno za i mesta, pa je <b>poslednji bit tog broja baš bit i broja n</b>. On kaže da li je preostalih neparno.` },
        { rows: 1, k, passes: true, hl: ["let passes = n.ilog2();"], say: k ? `Najviša jedinica je na mestu ${k}. Zato se n može prepoloviti ${k} ${plural(k, "put", "puta", "puta")} dok ne ostane 1, i toliko je prolaza: ${k > 1 ? `od 0 do ${k - 1}` : "samo prolaz 0"}.` : "Najviša jedinica je na mestu 0, dakle prolaza nema. Nijedan bit neće ući u zbir." },
        { rows: 2, k, passes: true, hl: ["const FROM_LEFT: i32 = 0x5555_5555;"], say: "Prolazi 0, 2, 4 idu sleva i uvek pomere prvog. Maska ima jedinice baš na tim mestima. U pravom programu je dugačka 32 bita, a ovde se vidi poslednjih pet." },
        { rows: 3, k, passes: true, hl: ["(n | FROM_LEFT)"], say: `„Ili“ spaja oba razloga: prolaz je sleva, ili je preostalih neparno. Jedinica znači da se u tom prolazu prvi pomera.` },
        { rows: 4, k, passes: true, hl: ["let below_top = (1 << passes) - 1;"], say: k ? `Prolaza ima ${k}, pa ${plural(k, "važi samo poslednji bit", `važe samo poslednja ${k} bita`, `važi samo poslednjih ${k} bitova`)}. Zato se napravi broj sa toliko jedinica.` : "Pošto prolaza nema, maska je 0 i odbacuje sve." },
        { rows: 5, k, passes: true, hl: ["& below_top)"], say: `${k ? `Ostaju samo bitovi stvarnih prolaza. Zajedno vrede ${and2}, i to je ukupan pomeraj prvog.` : "Od svih bitova ne ostaje nijedan, pa je pomeraj 0."}` },
        { rows: 5, k, passes: true, done: true, answer: ans, hl: [OUT], say: `Prvi je krenuo od 1 i pomerio se za ${and2}. Odgovor je <b>${ans}</b>.` },
      ];
    },
    draw(f, { n }) {
      const k = f.k, below = 2 ** k - 1, or = n | 21, PLACES = [4, 3, 2, 1, 0], x = (p) => 250 + (4 - p) * 70;
      const rows = [["n", n], ["prolazi sleva", 21], ["n ili sleva", or], ["stvarni prolazi", below], ["pomeraj", or & below]];
      const out = [label("p", 30, 32, "mesto i, vredi 2ⁱ"), ...PLACES.map((p) => label("p" + p, x(p) + 28, 32, `${p}: ${2 ** p}`, { anchor: "middle" }))];
      rows.slice(0, f.rows).forEach(([t, v], r) => {
        const y = 46 + r * 50;
        out.push(label("t" + r, 30, y + 25, t), mark.text("v" + r, 640, y + 26, r === 1 ? "…0101" : `= ${v}`, { size: 16, cls: "strong" }));
        for (const p of PLACES) {
          const on = (v >> p) & 1;
          out.push(mark.cell(`b${r}_${p}`, x(p), y, 56, 38, on, { size: 18, state: r === 0 && f.passes && p === k ? "compare" : f.passes && p >= k ? "dim" : r === f.rows - 1 ? (f.done && on ? "found" : on ? "active" : "idle") : on ? "seen" : "idle" }));
        }
      });
      out.push(center("c", 334, f.done ? `1 + ${or & below} = ${1 + (or & below)}` : f.passes ? `prolaza: ${k}` : "bit 0 je sasvim desno"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>U rešenju sa prvim i korakom razmak je u prolazu i tačno 2ⁱ, ako se prolazi broje od nule. Odgovor je zato 1 plus zbir <b>različitih</b> stepena dvojke, a takav zbir je ${concept("binarni-zapis", "binarni zapis")}. Ostaje da se za svaki prolaz kaže da li njegov bit postoji.</p>`],
      ["Zašto je tačno", `
        <ol><li>Pre prolaza i je preostalih ⌊n / 2ⁱ⌋. To je n bez poslednjih i bitova, pa mu je poslednji bit upravo bit i broja n.</li>
        <li>Prolaz i ide sleva kad je i parno. Tada se prvi uvek pomera, i bit je 1.</li>
        <li>Kad je i neparno, prolaz ide zdesna, i prvi se pomera samo ako je preostalih neparno. Bit je isti kao u n.</li>
        <li>Prolaza ima k, gde je k mesto najviše jedinice. Bitovi od k naviše ne učestvuju.</li></ol>
        <p>Oba pravila zajedno su „ili“ sa maskom …0101, a četvrto je „i“ sa brojem 2ᵏ − 1.</p>`],
      ["Provera na primeru", `
        <p>Za ${code("n = 9")}, binarno 1001, k je 3. „Ili“ sa 0101 daje 1101, a poslednja tri bita su 101, dakle 5. Odgovor je 6.</p>`],
      ["Zamke", `
        <ul><li><b>Najviši bit.</b> On nije prolaz, nego poslednji preostali broj. Bez odsecanja bi u odgovor ušli i on i sve jedinice maske iznad njega, pa bi odgovor bio veći od n.</li>
        <li><b>n = 1.</b> Tada je k = 0, a ${code("(1 << 0) - 1")} je 0. Pomeraja nema i odgovor je 1, bez posebnog slučaja.</li>
        <li><b>Brojanje mesta.</b> Prvi prolaz je mesto 0. Maska ${code("0xAAAA_AAAA")}, sa jedinicama na neparnim mestima, odgovarala bi igri koja kreće zdesna.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme i memorija, O(1)</b>. ${code("ilog2")} je na ovom procesoru jedna naredba, a ostalo su jedno pomeranje, oduzimanje, sabiranje i dve operacije nad bitovima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("leading-zeros-i-ilog2", "ilog2")} prekida program za nulu i negativne brojeve, i ta provera je jedino grananje. Zadatak garantuje n ≥ 1, pa procesor uvek pogodi njen ishod.</li>
        <li>${code("const")} unutar funkcije daje ime broju koji bi inače bio nečitljiv, a ne troši ništa pri izvršavanju. Vidi ${concept("const", "const")}.</li>
        <li>Zagrade oko ${code("n | FROM_LEFT")} su obavezne: ${code("&")} se računa pre ${code("|")}, a oba posle sabiranja.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 390, title: "Elimination Game", difficulty: "Srednje", url: "https://leetcode.com/problems/elimination-game/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: zagonetka o brisanju naizmenično sa dva kraja, koja se svodi na nekoliko operacija nad bitovima",
      summary: "Iz spiska od 1 do n briše se svaki drugi broj, naizmenično sleva i zdesna. Koji ostaje?",
      topics: ["Josephus problem", "Math", "Recursion"],
      techniques: ["Binary representation", "Bitmask", "Parity", "Recursion", "Simulation", "Symmetry"],
      structures: ["Vec"],
      rust: ["const", "leading_zeros and ilog2", "step_by", "swap and reverse"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 8 }],
      presets: [
        { label: "Zdesna i parno i neparno", values: { n: "24" } },
        { label: "LeetCode 1", values: { n: "9" } },
        { label: "LeetCode 2: samo jedan", values: { n: "1" } },
        { label: "Dva broja", values: { n: "2" } },
        { label: "Uvek neparno", values: { n: "15" } },
        { label: "Stepen dvojke", values: { n: "16" } },
        { label: "Najviše na slici", values: { n: "30" } },
      ],
      parse(q) {
        const t = q.n.trim();
        if (!/^\d+$/.test(t) || Number(t) < 1 || Number(t) > MAX_N) throw new Error(`n: za prikaz je ceo broj od 1 do ${MAX_N}.`);
        return { n: Number(t) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N) }),
      /** Nezavisno od scena: jednačina sa ogledalom. */
      valid({ n }, ans) {
        const f = (m) => (m === 1 ? 1 : 2 * (Math.floor(m / 2) + 1 - f(Math.floor(m / 2))));
        return ans === f(n);
      },
    },
    scenes: [task, list, head, mirror, bits],
    compare: {
      nLabel: "n",
      layouts: [["game", "od polovine do navedenog n"]],
      race: [100, 10000, 1000000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija slučajno n, od polovine do navedenog, a sat se čita oko cele serije. Brisanje iz spiska nije mereno za milijardu, jer bi spisak bio 4 GB. Kod bitova je najveći deo izmerenog vremena sam poziv i petlja merenja.",
      verdictTitle: "Izabrano: bitovi",
      verdict(bench, num) {
        const at = (n) => bench.game.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 100 ? `${num(Math.round(v * 10) / 10)} ns` : v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const top = at(1e9), mil = at(1e6), one = at(1), names = { remove_from_list: "brisanje iz spiska", track_head: "prvi i korak", mirror: "ogledalo" };
        const loses = bench.game.flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.bits * 0.95).map((k) => `${names[k]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.bits)}`));
        return `<p>O(1) vremena i memorije: ${t(top.bits)} za milijardu brojeva. Prazan poziv, koji samo vrati n, u istom merenju traje ${t(top.empty)}.</p>
        <ul><li><b>Zašto ne brisanje iz spiska:</b> za milion brojeva traje ${t(mil.remove_from_list)}, a za milijardu nema dovoljno memorije.</li>
        <li><b>Zašto ne prvi i korak:</b> za milijardu ${t(top.track_head)}, ${x(top.track_head, top.bits)} puta duže. To je i dalje zanemarljivo malo. Ako se funkcija ne zove milionima puta, ono je bolji izbor za čitanje.</li>
        <li><b>Zašto ne ogledalo:</b> ${t(top.mirror)}, i još ${num(30)} poziva na stack-u.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : `ni na jednoj merenoj veličini. Najmanja razlika je za n = 1, gde ostala dva rešenja bez spiska odmah izađu: ${t(one.track_head)} i ${t(one.mirror)}, prema ${t(one.bits)}.`}</li></ul>`;
      },
      article: [
        ["Isti prolazi, četiri zapisa", `
          <p>Za ${code("n = 24")}, binarno 11000:</p>
          <table><thead><tr><th>prolaz i</th><th>smer</th><th>preostalih</th><th>prvi se pomera</th><th>za koliko</th></tr></thead><tbody>
          <tr><td>0</td><td>sleva</td><td>24</td><td>da, uvek</td><td>1</td></tr>
          <tr><td>1</td><td>zdesna</td><td>12, parno</td><td>ne</td><td>0</td></tr>
          <tr><td>2</td><td>sleva</td><td>6</td><td>da, uvek</td><td>4</td></tr>
          <tr><td>3</td><td>zdesna</td><td>3, neparno</td><td>da</td><td>8</td></tr></tbody></table>
          <p>Ukupno 1 + 1 + 4 + 8 = 14. Spisak izvodi sve redove nad svim brojevima. Prvi i korak prolazi kroz redove tabele. Ogledalo ih čita odozdo. Bitovi uzmu celu kolonu „za koliko“ odjednom.</p>`],
        ["Kako se do bitova dolazi", `
          <p>Teško je pogoditi ih iz teksta zadatka. Lakše je krenuti od rešenja sa prvim i korakom, i primetiti dve stvari: korak je u svakom prolazu sledeći stepen dvojke, a parnost preostalih je sledeći bit broja n. Tek tada petlja koja sabira bit po bit može da se zameni jednim „ili“ i jednim „i“. Isti put, od igre do jedne naredbe, imaju zadaci <a href="../leetcode_0319_bulb_switcher/index.html">Bulb Switcher</a> i <a href="../leetcode_0292_nim_game/index.html">Nim Game</a>.</p>`],
        ["Rođak: Josephus problem", `
          <p>U poznatom zadatku brojevi stoje u krugu, ispada svaki drugi, i smer se nikad ne menja. I tamo se odgovor čita iz bitova: najviša jedinica broja n pređe na kraj. Ovde se smer okreće, pa je obrazac drugačiji, ali je razlog isti, jer svaki krug prepolovi broj preostalih. Vidi ${concept("josifov-problem", "Josephus problem")}.</p>`],
        ["Kad se pravila promene", `
          <p>Ako ispada svaki treći, preostali više nisu na jednakom razmaku, pa ni prvi i korak, ni bitovi ne važe. Brisanje iz spiska radi uz izmenu jednog reda. Zato vredi znati i najsporije rešenje.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dve funkcije koje zovu jedna drugu</b>, po jedna za svaki smer. Ista rekurzija kao ogledalo, samo sa parnošću napisanom otvoreno.</li>
          <li><b>Dva prolaza odjednom.</b> Prolaz sleva i prolaz zdesna zajedno smanje n četiri puta, pa može da se napiše jednačina sa n / 4. Prolaza je upola manje, a postupak je isti.</li>
          <li><b>Povezana lista.</b> Brisanje je tamo O(1), ali se do svakog člana ide redom, i svaki troši i pokazivač. Od niza je lošija u svemu.</li>
          <li><b>Tabela svih odgovora do n.</b> Za jedno pitanje se računa milijardu odgovora, a dovoljno je njih trideset.</li></ul>`],
      ],
    },
  });
})();
