// Actor model: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const NONE = "bez odgovora", FULL = "gužva";
  const names = (list) => list.map((r) => code(r.name)).join(", ");

  /** Dva šaltera uporedo: oba provere, pa oba upišu. Spisak koraka { i, what, ... }. */
  function desks({ count, list }) {
    const words = list.map(() => null), seats = {}, steps = [];
    let broken = false;
    const push = (i, what, o = {}) => steps.push({ i, what, words: [...words], seats: { ...seats }, broken, ...o });
    for (let p = 0; p < list.length; p += 2) {
      const pair = [p, p + 1].filter((i) => i < list.length), go = [];
      for (const i of pair) {
        const { seat } = list[i];
        if (broken) { words[i] = NONE; push(i, "zatrovana"); }
        else if (seat > count) { broken = true; words[i] = NONE; push(i, "pad"); }
        else if (seats[seat]) { words[i] = "ne"; push(i, "zauzeto", { seat, owner: seats[seat] }); }
        else { go.push(i); push(i, "slobodno", { seat }); }
      }
      for (const i of go) {
        const { name, seat } = list[i], old = seats[seat];
        if (broken) { words[i] = NONE; push(i, "zatrovana"); continue; }
        seats[seat] = name; words[i] = "da";
        push(i, "upis", { seat, old });
      }
    }
    return { steps, words, seats };
  }
  /** Akter: redom, iz sandučića. Bez nadzora pad odnosi i sve što čeka. */
  function actor({ count, list, cap }, supervised) {
    const words = list.map((_, i) => (i < cap ? null : FULL)), seats = {}, steps = [];
    for (let i = 0; i < Math.min(cap, list.length); i++) {
      const { name, seat } = list[i];
      if (seat > count) {
        words[i] = NONE;
        steps.push({ i, what: "pad", words: [...words], seats: { ...seats } });
        if (supervised) continue;
        for (let k = i + 1; k < Math.min(cap, list.length); k++) words[k] = NONE;
        return { steps, words, seats, dead: true };
      }
      const free = !seats[seat];
      words[i] = free ? "da" : "ne";
      if (free) seats[seat] = name;
      steps.push({ i, what: free ? "upis" : "zauzeto", seat, owner: seats[seat], words: [...words], seats: { ...seats } });
    }
    return { steps, words, seats, dead: false };
  }
  const answerOf = ({ list }, words) => {
    const sold = {};
    list.forEach((r, i) => { if (words[i] === "da") sold[r.seat] = (sold[r.seat] ?? 0) + 1; });
    const twice = Object.keys(sold).filter((s) => sold[s] > 1);
    return `${list.map((r, i) => `${r.name} ${words[i]}`).join(", ")}; dvaput prodato: ${twice.join(", ") || "ništa"}`;
  };

  // ---------- zajednički crtež ----------
  /** Levo: ko traži koje mesto, i šta je čuo. */
  const asks = (input, f) => [label("la", 16, 28, "zahtevi"), ...input.list.flatMap((r, i) => {
    const w = f.words[i], y = 40 + i * 44, on = f.at === i || f.hot?.includes(i);
    return [mark.cell(`r${i}`, 16, y, 116, 34, `${r.name} → ${r.seat}`, { size: 13, state: f.warn?.includes(i) ? "compare" : on ? "active" : w ? "seen" : "idle" }), ...(w ? [mark.text(`w${i}`, 142, y + 22, w, { size: 13, cls: w === "da" || w === "ne" ? "" : "strong" })] : [])];
  })];
  /** Mesta u sali, po četiri u redu. */
  const hall = (input, f, x, y) => Array.from({ length: input.count }, (_, i) => {
    const s = i + 1, who = f.seats[s];
    return box(`s${s}`, { x: x + (i % 4) * 64, y: y + Math.floor(i / 4) * 58, w: 58, h: 50 }, String(s), { lines: [who ?? "–"], state: f.gone ? "ghost" : f.seat === s ? (f.clash ? "compare" : "active") : f.twice?.includes(s) ? "compare" : who ? "found" : "idle" });
  }).flat();
  /** Sandučić: poruka se pomera ka početku kad se ona ispred obradi. */
  const inbox = (input, f) => {
    const m = [label("lb", 270, 28, `sandučić, mesta: ${input.cap}`)];
    for (let j = 0; j < input.cap; j++) m.push(mark.cell(`b${j}`, 270, 40 + j * 44, 130, 34, "", { state: f.closed ? "ghost" : "idle" }));
    f.queue.forEach((i, j) => m.push(mark.cell(`q${i}`, 276, 43 + j * 44, 118, 28, `${input.list[i].name} → ${input.list[i].seat}`, { size: 13, round: true, state: f.busy && j === 0 ? (f.crash ? "compare" : "active") : "seen" })));
    return m;
  };

  // ---------- 0. zadatak ----------
  const RULES = ["1. mesto ima najviše jednog vlasnika", "2. tuđa greška ne smeta ostalima", "3. ko ne staje u red, čuje odmah"];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svi traže mesto u istom trenutku", height: 340,
    lead: "Prodaja karata je tek otvorena, i zahtevi stižu odjednom, sa više strana. Sala je jedna, i svako mora da dobije odgovor.",
    article: [
      ["Šta se tačno traži", `
        <p>Svaki zahtev je ime i broj mesta. Odgovor je „da“, „ne“ jer je zauzeto, ili vest da zahtev nije mogao da se obradi. Pri tome:</p>
        <ul><li>isto mesto ne sme da dobiju dvoje,</li>
        <li>zahtev koji obori program ne sme da obori i druge,</li>
        <li>čeka najviše onoliko njih koliko je zadato. Ostali odmah čuju da je gužva, umesto da stoje bez kraja.</li></ul>`],
      ["Zahtev koji ne valja", `
        <p>Mesto broj 9 u sali od šest mesta je ovde zamena za bilo koju grešku koju niko nije predvideo. Baš ovu bi popravila jedna provera. Ali sledeća će biti neka druga, i pitanje je koliko će ljudi ona da pogodi pre nego što je neko popravi.</p>`],
      ["Šta je već rečeno na drugim stranicama", `
        <p>Kako niti dele podatak je u <a href="../../memory/shared_state/index.html">Shared state between threads</a>, a kako kanal prenosi rezultate u <a href="../../rust_patterns/channels/index.html">Channels instead of shared state</a>. Tamo niti urade posao i završe. Ovde jedna nit <b>živi koliko i program</b>, i pitanje je kako se deo programa pravi oko nje.</p>`],
    ],
    frames(input) {
      const { list, count, cap } = input, r = actor(input, true), f = [], blank = list.map(() => null), late = list.map((_, i) => (i < cap ? null : FULL));
      const by = {}; list.forEach((q, i) => { if (q.seat <= count) (by[q.seat] ??= []).push(i); });
      const clash = Object.values(by).filter((a) => a.length > 1).flat(), wrong = list.flatMap((q, i) => (q.seat > count ? [i] : []));
      const add = (o) => f.push({ words: blank, seats: {}, rules: 0, ...o });
      add({ say: `Zahteva ima ${code(list.length)}, mesta u sali ${code(count)}. Svi su stigli pre nego što je iko dobio odgovor.` });
      add({ rules: 1, warn: clash, say: clash.length ? `Nečije mesto traži još neko: ${names(clash.map((i) => list[i]))}. Ako se zahtevi obrađuju uporedo, više njih može da ga zatekne slobodno.` : `Ovog puta niko ne traži isto mesto. Pravilo važi i kad se to desi.` });
      add({ rules: 2, warn: wrong, say: wrong.length ? `Mesto kojeg nema traži: ${names(wrong.map((i) => list[i]))}. Takav zahtev obori kod koji ga obrađuje. Pitanje je <b>koga još povuče</b>.` : `Svi traže mesto koje postoji. Program ipak mora da podnese i onaj zahtev koji ne valja.` });
      add({ rules: 3, words: late, say: list.length > cap ? `Čeka najviše ${code(cap)}. „Gužva“ odmah čuje: ${names(list.slice(cap))}. Pokušaj je moguć kasnije.` : `Čeka najviše ${code(cap)}, i svi su stali.` });
      add({ rules: 3, words: r.words, seats: r.seats, end: true, answer: answerOf(input, r.words), say: `Ispravan ishod: svako je nešto čuo, nijedno mesto nije prodato dvaput${wrong.length ? ", a neispravan zahtev je oštetio samo onog ko ga je poslao" : ""}.` });
      return f;
    },
    draw(f, input) {
      return [...asks(input, f), label("lh", 480, 28, "sala"), ...hall(input, f, 480, 40), label("lr", 270, 188, "šta mora da važi"), ...RULES.slice(0, f.rules).map((t, i) => mark.cell(`p${i}`, 270, 200 + i * 44, 470, 34, t, { size: 14, state: f.end ? "found" : i === f.rules - 1 ? "active" : "idle" }))];
    },
  };

  // ---------- 1. brava po koraku ----------
  const D = [{ x: 262, y: 56, w: 170, h: 60 }, { x: 262, y: 160, w: 170, h: 60 }], HB = { x: 484, y: 34, w: 268, h: 210 };
  const SAYS = {
    slobodno: (r) => `${code(r.name)} traži mesto ${code(r.seat)}. Nit šaltera pita i dobija odgovor: slobodno je. Brava je zatim <b>odmah puštena</b>.`,
    zauzeto: (r, s) => `${code(r.name)} traži mesto ${code(r.seat)}. Zauzeto je, drži ga ${code(s.owner)}. Odgovor je „ne“.`,
    pad: (r) => `${code(r.name)} traži mesto ${code(r.seat)}, kojeg nema. Nit pada <b>dok drži bravu</b>, i brava ostaje zatrovana.`,
    zatrovana: (r, s, count) => `Zahtev ${code(`${r.name} → ${r.seat}`)}${r.seat <= count ? " je sasvim ispravan" : " ne stigne ni da se proveri"}. Brava je zatrovana: ${code("lock()")} vraća grešku, ${code("unwrap")} je pretvara u paniku, i pada i ova nit.`,
  };
  const lock = {
    id: "brava", tab: "1. Brava po koraku", name: "Zajednička sala pod bravom", file: "lock_steps", title: "Svaki korak je zaštićen, a celina nije", height: 340,
    lead: "Sala je iza <code>Mutex</code>-a, i svaka metoda ga uredno zaključa. Dva šaltera rade uporedo: proveri da li je slobodno, pa upiši.",
    pro: "Bez posebne niti, bez poruka; poziv izgleda kao svaki drugi", con: "Između provere i upisa ulazi drugi šalter; panika pod bravom pogodi sve koji posle dođu",
    article: [
      ["Gde tačno pukne", `
        <p><code>is_free</code> zaključa, pogleda i pusti. <code>take</code> zaključa, upiše i pusti. Nijedna ne greši. Ali odluka „slobodno je“ zastari čim se brava pusti, a <code>reserve</code> je koristi red kasnije. Dva šaltera zateknu isto slobodno mesto, i oba kažu „da“.</p>
        <p>Rust ovde ne može da pomogne. On sprečava istovremeni pristup memoriji, a toga nema: svaki pristup je bio pod bravom.</p>`],
      ["Zašto promakne", `
        <p>Test sa jednim šalterom uvek prolazi (<code>lock_steps_are_fine_one_by_one</code>). Raspored sa slike je jedan od mogućih, i u radu se desi retko i bez traga. Zato ga test na ovoj stranici ne čeka, nego korake pozove baš tim redom.</p>`],
      ["Zatrovana brava", `
        <p>Kad nit padne držeći bravu, <code>Mutex</code> to zapamti, i svaki sledeći <code>lock()</code> vraća grešku. To je opravdana opreznost: možda je posao ostao na pola. Uobičajeno <code>unwrap</code> tada obara i one koji nisu ništa pogrešili.</p>`],
      ["Može li se popraviti bez aktera", `
        <p>Može, i to kratko: jedna metoda <code>reserve</code> koja pod istom bravom i proveri i upiše. Dvostruke prodaje tada nema. Ako je to jedini problem, tu treba i stati. Ostaju ograničen broj onih koji čekaju, i zahtev koji padne držeći bravu.</p>`],
    ],
    frames(input) {
      const { list } = input, d = desks(input), f = [];
      f.push({ words: list.map(() => null), seats: {}, desk: ["", ""], hl: ["seats: Mutex<Vec<Option<String>>>,"], say: `Dva šaltera uzimaju zahteve naizmenično i rade uporedo. Prikazan je jedan mogući raspored: oba provere, pa oba upišu. Reda sa ograničenjem ovde nema.` });
      let desk = ["", ""];
      d.steps.forEach((s) => {
        const r = list[s.i], k = s.i % 2;
        if (k === 0 && s.what !== "upis" && s.i > 0) desk = ["", ""];
        desk = [...desk]; desk[k] = s.what === "slobodno" ? `${r.seat} je slobodno` : s.what === "upis" ? `upisuje ${r.seat}` : s.what === "zauzeto" ? `${r.seat} je zauzeto` : "pada";
        f.push({ words: s.words, seats: s.seats, broken: s.broken, at: s.i, seat: s.seat, clash: !!s.old, desk, k, who: r.name,
          hl: [{ slobodno: "if !hall.is_free(seat) {", zauzeto: "return false;", pad: "self.seats.lock().unwrap()[seat - 1].is_none()", zatrovana: s.words[s.i] && d.steps.some((x) => x.i === s.i && x.what === "slobodno") ? "let mut seats = self.seats.lock().unwrap();" : "self.seats.lock().unwrap()[seat - 1].is_none()", upis: "seats[seat - 1] = Some(name.to_string());" }[s.what]],
          say: s.what === "upis" ? (s.old ? `${code(r.name)} upisuje mesto ${code(r.seat)}, jer je <b>maločas</b> bilo slobodno. Preko imena ${code(s.old)}. Oba zahteva su čula „da“.` : `${code(r.name)} dobija mesto ${code(r.seat)}.`) : SAYS[s.what](r, s, input.count) });
      });
      const answer = answerOf(input, d.words), twice = answer.split("prodato: ")[1], dead = d.words.filter((w) => w === NONE).length;
      f.push({ words: d.words, seats: d.seats, broken: d.steps.at(-1).broken, desk: ["", ""], twice: twice === "ništa" ? [] : twice.split(", ").map(Number), end: true, answer, hl: ["pub fn reserve(hall: &Hall, seat: usize, name: &str) -> bool {"], say: twice !== "ništa" || dead ? `${twice !== "ništa" ? `Dvaput prodato mesto: ${code(twice)}. ` : ""}${dead ? `Bez odgovora je ostalo: ${code(dead)}. ` : ""}${twice !== "ništa" ? "To dolazi iz razmaka između dva zaključana koraka." : ""}${dead ? " Brava je tuđi pad prenela na sve posle njega." : ""}` : `Ovog puta je sve tačno, jer se dva šaltera nisu srela na istom mestu.` });
      return f;
    },
    draw(f, input) {
      return [...asks(input, f), label("ld", 262, 40, "dve niti"), ...D.flatMap((b, k) => box(`d${k}`, b, `šalter ${k + 1}`, { lines: [f.desk[k] || "slobodan"], state: f.k === k ? (f.desk[k] === "pada" || f.clash ? "compare" : "active") : "idle" })),
        mark.cell("H", HB.x, HB.y, HB.w, HB.h, "", { state: f.broken ? "compare" : "idle" }), mark.text("Ht", 618, 58, f.broken ? "Mutex: zatrovan" : "Mutex", { anchor: "middle", size: 14, cls: "strong" }), ...hall(input, f, 492, 76),
        ...D.map((b, k) => mark.link(`l${k}`, 435, b.y + 30, 481, b.y + 30, { arrow: true, state: f.k === k ? "active" : "idle" })),
        ...(f.end ? [mark.text("end", 262, 290, `dvaput prodato: ${f.twice.join(", ") || "ništa"}`, { size: 14, cls: "strong" })] : [])];
    },
  };

  // ---------- 2. akter i 3. nadzor ----------
  const actorFrames = (input, sup) => {
    const { list, cap } = input, a = actor(input, sup), n = Math.min(cap, list.length), f = [], blank = list.map(() => null), over = list.map((_, i) => (i < cap ? null : FULL));
    const q = (from) => Array.from({ length: Math.max(0, n - from) }, (_, k) => from + k);
    const add = (o) => f.push({ words: over, seats: {}, queue: [], runs: 1, ...o });
    add({ words: blank, hl: [sup ? "fn serve(seats: &mut Seats, messages: &Receiver<Reserve>) {" : "let mut seats: Vec<Option<String>> = vec![None; count];"], say: sup ? `Isti akter, ali mu sala i sandučić više ne pripadaju. Drži ih <b>nadzor</b>, a akter ih samo pozajmljuje dok radi.` : `Sala je lokalna promenljiva jedne niti. Brave nema, jer nema ni drugoga ko bi mogao da je vidi.` });
    add({ words: blank, queue: q(0), hot: q(0), hl: ["self.inbox.try_send(message).map_err(|_| Busy)?;"], say: `Zahtev je sada <b>poruka</b>. Uz ime i mesto nosi i ${code("reply")}, put za odgovor. U sandučić je stalo: ${code(n)}.` });
    if (list.length > cap) add({ queue: q(0), warn: list.map((_, i) => i).slice(cap), hl: ["pub struct Busy;"], say: `Sandučić je pun. ${code("Busy")} odmah dobija: ${names(list.slice(cap))}. Nema čekanja na nešto što možda neće stići na red.` });
    let runs = 1;
    a.steps.forEach((s, k) => {
      const r = list[s.i];
      if (s.what !== "pad") return add({ words: s.words, seats: s.seats, queue: q(s.i), busy: true, at: s.i, seat: s.seat, runs, hl: [s.what === "upis" ? "*place = Some(name);" : "let free = place.is_none();", "let _ = reply.send(free);"], say: s.what === "upis" ? `Akter uzima ${k ? "sledeću" : "prvu"} poruku. Mesto ${code(r.seat)} je slobodno, pa ga dobija ${code(r.name)}. ${k ? (n > s.i + 1 ? "Ostali čekaju u redu." : "Red je time ispražnjen.") : "Proveru i upis niko ne može da prekine, jer se <b>sledeća poruka uzima tek posle ove</b>."}` : `${code(r.name)} traži mesto ${code(r.seat)}. Akter vidi da ga već drži ${code(s.owner)}, i odgovara „ne“.` });
      const before = k ? a.steps[k - 1].seats : {}, words = a.steps[k].words;
      add({ words, seats: before, queue: q(s.i), busy: true, crash: true, at: s.i, runs, hl: ["let place = &mut seats[seat - 1];"], say: `${code(r.name)} traži mesto ${code(r.seat)}, i akter pada. Poruka nestaje, a sa njom i njen ${code("reply")}. Zato čekanje na odgovor ne traje zauvek, nego se završi greškom.` });
      if (sup) { runs++; add({ words, seats: before, queue: q(s.i + 1), runs, fresh: true, hl: ["Err(_) => crashes += 1,"], say: `Panika staje u nadzoru, i on pokreće aktera ponovo. ${n > s.i + 1 ? `Sandučić je preživeo: još čeka ${code(n - s.i - 1)}.` : "Sandučić je prazan, ali i dalje radi."} Prodata mesta su takođe tu.` }); }
      else add({ words: a.words, seats: {}, queue: [], closed: true, gone: true, dead: true, warn: list.map((_, i) => i).slice(s.i + 1, n), runs, hl: ["pub fn run(count: usize, messages: Receiver<Reserve>) {"], say: `Nit je gotova, a sandučić je bio njen. ${n > s.i + 1 ? `Bez odgovora ostaje i ko sa tim padom nema ništa: ${names(list.slice(s.i + 1, n))}.` : "Iza ove poruke nije bilo drugih."} <b>Nestala je i cela sala.</b>` });
    });
    const bad = list.slice(0, n).filter((r) => r.seat > input.count).length;
    add({ words: a.words, seats: a.dead ? {} : a.seats, queue: [], closed: a.dead, gone: a.dead, dead: a.dead, runs, end: true, answer: answerOf(input, a.words), hl: [sup ? "Ok(()) => return (seats, crashes)," : "for Reserve { seat, name, reply } in messages {"], say: a.dead ? `Dvostruke prodaje nema, i to je dobitak. Ali jedna loša poruka je zatvorila prodaju za sve posle nje.` : sup && bad ? `Padova: ${code(bad)}. Svaki je oštetio samo onoga ko ga je izazvao. Ishod je baš onaj koji se tražio.` : `Svako je dobio odgovor, i nijedno mesto nije prodato dvaput. ${sup ? "Nadzor ovaj put nije imao posla." : "Kako se ovo ponaša kad stigne neispravan zahtev, vidi se u prvom primeru."}` });
    return f;
  };
  const single = {
    id: "akter", tab: "2. Akter", name: "Akter i sandučić", file: "actor", title: "Sala ima jednog vlasnika, a ostali mu pišu", height: 340,
    lead: "Jedna nit drži salu i uzima poruke iz sandučića, jednu po jednu. Niko drugi do sale ne može. Ko hoće mesto, ostavi poruku i čeka odgovor.",
    pro: "Provera i upis su jedna celina bez brave; sandučić sam ograničava koliko ih čeka", con: "Kad akter padne, sa njim nestaju i sala i sve poruke koje čekaju",
    article: [
      ["Oblik", `
        <p>Akter ima četiri dela, i svaki je ovde nekoliko redova:</p>
        <ul><li><b>stanje</b>, obična lokalna promenljiva,</li>
        <li><b>sandučić</b>, kanal sa ograničenim brojem mesta,</li>
        <li><b>poruke</b>, tip koji nabraja šta sve ume da uradi,</li>
        <li><b>adresa</b>, <code>Hall</code>. Može da se umnoži i da je ima ko god hoće, a kroz nju se stanje ne vidi: <code>hall.seats</code> daje E0609, jer takvog polja nema.</li></ul>`],
      ["Zašto se ne može prodati dvaput", `
        <p>Petlja uzima sledeću poruku tek kad je prethodna gotova. Između <code>is_none</code> i upisa ne postoji trenutak u kome bi neko drugi mogao da dira salu. Test <code>one_winner_whatever_the_schedule</code> pusti dvadeset niti na isto mesto: dobije ga tačno jedna, a koja, zavisi od niti.</p>`],
      ["Odgovor", `
        <p><code>ask</code> se vraća čim je poruka u sandučiću, i daje kraj na kome će odgovor stići. Pozivalac bira kada će da čeka. Pošto <code>reply</code> putuje <i>u poruci</i>, važi i lepa posledica: kad poruka propadne iz bilo kog razloga, propada i pošiljalac odgovora, i čekanje se završi greškom umesto da traje zauvek.</p>`],
      ["Šta ide naopako", `
        <p>Telo aktera je vlasnik i sale i sandučića. Kad padne, oboje se obriše. Ljudi u redu nisu pogrešili ništa, a ostaju bez odgovora. To nije gore od zatrovane brave, ali nije ni bolje.</p>`],
      ["Zamka: gužva ili smrt", `
        <p>Posle pada adresa i dalje postoji, i <code>ask</code> vraća <code>Busy</code>. Ovde su dva različita kvara dobila isto ime. <code>try_send</code> ih razlikuje: <code>Full</code> znači „pokušaj kasnije“, a <code>Disconnected</code> „nema više nikoga“. U pravom programu ih treba razdvojiti.</p>`],
    ],
    frames: (input) => actorFrames(input, false),
    draw(f, input) {
      return [...asks(input, f), ...inbox(input, f), mark.cell("H", HB.x, HB.y, HB.w, HB.h, "", { state: f.crash || f.dead ? "compare" : f.busy ? "active" : "idle" }), mark.text("Ht", 618, 58, f.dead ? "akter: ne postoji" : f.crash ? "akter: panika" : "akter", { anchor: "middle", size: 14, cls: "strong" }),
        ...hall(input, f, 492, 76), mark.link("l", 403, 57, 481, 57, { arrow: true, state: f.dead ? "ghost" : f.busy ? "active" : "idle" }),
        ...(f.end ? [mark.text("end", 440, 290, f.dead ? "prodaja je zatvorena" : "akter čeka nove poruke", { size: 14, cls: "strong" })] : [])];
    },
  };
  const watched = {
    id: "nadzor", tab: "3. Akter pod nadzorom", name: "Akter pod nadzorom", file: "supervised", title: "Akter padne, a sandučić i sala ostanu", height: 340, best: true,
    lead: "Ista petlja, ali joj sala i sandučić više ne pripadaju. Drži ih nadzor: petlja koja aktera pokrene, a kad padne, pokrene ga ponovo.",
    pro: "Loša poruka košta samo onoga ko ju je poslao; adresa važi i posle pada", con: "Treba odlučiti sa kojim stanjem se nastavlja; greška koja se ponavlja može da se vrti u krug",
    article: [
      ["Šta se promenilo", `
        <p>U telu petlje ništa. Promenilo se vlasništvo: <code>serve</code> dobija <code>&amp;mut Seats</code> i <code>&amp;Receiver</code>, pa pri padu nema šta da obriše. Kod poziva se ne menja ni slovo, a oni koji čekaju u redu za pad i ne saznaju.</p>`],
      ["Zašto se loša poruka ne vrti u krug", `
        <p>Petlja je poruku uzela iz sandučića <i>pre</i> nego što je pala, pa je novi akter više ne nalazi. Zato svaka loša poruka obori aktera najviše jednom. Cena: ko ju je poslao dobija grešku, i sam odlučuje da li da pokuša opet.</p>`],
      ["Šta znači AssertUnwindSafe", `
        <p>Rust ne dozvoljava da se kroz <code>catch_unwind</code> tek tako prenese <code>&amp;mut</code>: posle pada stanje možda nije u redu. <code>AssertUnwindSafe</code> je naša izjava da jeste. Ovde stoji, jer pad nastaje pri traženju mesta, <b>pre ijedne izmene</b>. Kad bi se prvo umanjio brojač slobodnih, pa onda palo, izjava bi bila netačna. Šta se tada radi, nacrtano je u tabu „Dublje“.</p>`],
      ["Čega nadzor ne hvata", `
        <ul><li>Program preveden sa <code>panic = "abort"</code> se gasi ceo, i nema šta da se uhvati.</li>
        <li>Prepunjen stack takođe gasi ceo proces.</li>
        <li>Akter koji ne padne, nego <b>stane</b>, u beskonačnoj petlji ili u čekanju, izgleda živ.</li></ul>`],
      ["Nije zamena za Result", `
        <p>Dokumentacija za <code>catch_unwind</code> izričito kaže da nije namenjen za obično hvatanje grešaka. Nepostojeće mesto je očekivana greška, i u stvarnom programu bi trebalo da bude odgovor kao i svaki drugi. Nadzor je za one koje niko nije očekivao.</p>`],
    ],
    frames: (input) => actorFrames(input, true),
    draw(f, input) {
      return [...asks(input, f), ...inbox(input, f), mark.cell("H", HB.x, HB.y, HB.w, HB.h + 60, "", { state: f.fresh ? "active" : "idle" }), mark.text("Ht", 618, 56, "nadzor", { anchor: "middle", size: 14, cls: "strong" }),
        ...box("A", { x: 492, y: 66, w: 250, h: 50 }, "akter", { lines: [f.crash ? "panika" : `pokrenut puta: ${f.runs}`], state: f.crash ? "compare" : f.busy ? "active" : f.fresh ? "found" : "idle" }),
        label("lh", 492, 140, "sala, kod nadzora"), ...hall(input, f, 492, 152), mark.link("l", 403, 57, 489, 85, { arrow: true, state: f.busy ? (f.crash ? "compare" : "active") : "idle" }),
        ...(f.end ? [mark.text("end", 484, 324, "akter čeka nove poruke", { size: 14, cls: "strong" })] : [])];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: akter pod nadzorom",
    verdict: () => `<p>Jedino ispunjava sva tri zahteva odjednom: jedno mesto jednom vlasniku, ograničen red, i tuđa greška koja ne prelazi na druge. Prva dva rešava već i običan akter, a treći se dobija time što stanje i sandučić žive duže od njega.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je potrebno samo da provera i upis budu zajedno. Jedna metoda koja oba uradi pod istom bravom staje u pet redova, vraća odgovor odmah, i ne traži ni nit, ni poruku, ni povratni kanal.</li>
      <li><b>I gde još:</b> kad mnogo niti samo <i>čita</i>. Akter odgovara jednom po jednom, a <code>RwLock</code> bi ih pustio zajedno.</li>
      <li><b>Šta donosi kao novu opasnost:</b> dva aktera koja čekaju odgovor jedan od drugog stoje zauvek, bez ijedne poruke o grešci. Slika je u tabu „Dublje“.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>brava po koraku</th><th>akter</th><th>akter pod nadzorom</th></tr></thead><tbody>
        <tr><td>otkaži rezervaciju</td><td>nova metoda, i nov razmak između koraka</td><td>nova vrsta poruke</td><td>nova vrsta poruke</td></tr>
        <tr><td>najviše deset njih čeka</td><td>poseban brojač ispred brave</td><td>broj u <code>mailbox</code></td><td>broj u <code>mailbox</code></td></tr>
        <tr><td>zapiši svaku promenu, tačnim redom</td><td>upis pod istom bravom</td><td>red u petlji</td><td>red u petlji</td></tr>
        <tr><td>oslobodi mesto posle deset minuta</td><td>posebna nit koja uzima bravu</td><td><code>recv_timeout</code> umesto <code>recv</code></td><td>isto</td></tr>
        <tr><td>prikaži celu salu na ekranu</td><td>zaključaj i pročitaj</td><td>poruka koja traži kopiju</td><td>poruka koja traži kopiju</td></tr>
        <tr><td>neočekivana greška u obradi</td><td>brava zatrovana, padaju i ostali</td><td>prodaja staje</td><td>strada jedan zahtev</td></tr></tbody></table>`],
      ["Iz poznatih sistema", `
        <ul><li><b>Erlang</b> je oko ovoga napravljen: program je mnogo malih procesa sa sandučićima, a nadzor (<i>supervisor</i>) je deo biblioteke. Ima i ograničenje koje ovde nedostaje: po podrazumevanim vrednostima, više od jednog pokretanja u pet sekundi znači da odustaje i gasi i sebe.</li>
        <li><b>Paket <code>actix</code></b> daje aktere, poruke sa tipom odgovora i nadzor u Rustu. Nije korišćen ovde.</li>
        <li><b>U <code>async</code> programima</b> se isti oblik često piše ručno, kao <code>tokio</code> zadatak sa <code>mpsc</code> kanalom i <code>oneshot</code> kanalom za odgovor. Nije korišćeno ovde.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Jedna metoda pod bravom.</b> Tačno rešenje za dvostruku prodaju, i prvo koje treba probati. Nije posebna scena, jer je popravka prvog rešenja, a ne drugačiji oblik programa.</li>
        <li><b>Po jedan akter za svako mesto.</b> Više posla uporedo, ali kupovina dva susedna mesta tada traži dogovor dva aktera, i eto zastoja sa slike.</li>
        <li><b>Stanje koje preživi i gašenje programa.</b> Nadzor čuva salu samo u memoriji. Za više od toga svaka promena mora na disk; vidi <a href="../event_sourcing/index.html">Event sourcing</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const slots = (key, x, y, n, texts, state) => Array.from({ length: n }, (_, i) => mark.cell(`${key}${i}`, x + i * 84, y, 76, 36, texts[i] ?? "", { size: 13, state: texts[i] ? state?.(i) ?? "seen" : "idle" }));
  const full = {
    label: "Sandučić sa tri mesta je pun. Šta sad?", height: 230,
    frames: () => [
      { q: ["ana", "bojan", "ceca"], a: "radi", say: "Akter radi, a u sandučiću čekaju tri poruke. Stiže četvrta." },
      { q: ["ana", "bojan", "ceca"], a: "radi", d: "stoji u send", hot: 1, say: "<code>send</code>: pošiljalac <b>stoji</b> dok se mesto ne oslobodi. Dobro kad je i on radnik koji ionako treba da uspori." },
      { q: ["ana", "bojan", "ceca"], a: "radi", d: "Err(Full)", hot: 2, say: "<code>try_send</code>: odmah dobija grešku, i poruku nazad. Dobro kad iza njega stoji čovek, ili rok. Ova stranica radi tako." },
      { q: ["ana", "bojan", "ceca"], a: "stoji u send", self: true, say: "Zamka: akter usred obrade šalje poruku <b>samom sebi</b>, kroz <code>send</code>. Mesto može da oslobodi samo on, a on čeka. Program stoji." },
    ],
    draw(f) {
      const A = { x: 480, y: 50, w: 180, h: 60 }, N = { x: 24, y: 150, w: 190, h: 56 };
      const m = [label("l", 24, 36, "sandučić, početak je desno"), ...slots("s", 24, 62, 3, [...f.q].reverse(), () => (f.self ? "compare" : "seen")), ...box("a", A, "akter", { lines: [f.a], state: f.self ? "compare" : "active" }), mark.link("w", 272, 80, 476, 80, { arrow: true, state: f.self ? "ghost" : "active" })];
      if (!f.self) m.push(...box("n", N, "dule", { lines: [f.d ?? "stiže"], state: f.hot === 2 ? "compare" : "active" }), mark.link("nw", 62, 146, 62, 102, { arrow: true, state: f.hot ? "compare" : "active" }));
      else m.push(mark.link("b1", 570, 113, 570, 170, { state: "compare" }), mark.link("b2", 570, 170, 62, 170, { state: "compare" }), mark.link("b3", 62, 170, 62, 102, { arrow: true, state: "compare" }), mark.text("bt", 316, 162, "send samom sebi", { anchor: "middle", size: 13 }));
      return m;
    },
  };
  const HA = { x: 24, y: 30, w: 200, h: 62 }, KA = { x: 536, y: 30, w: 200, h: 62 };
  const deadlock = {
    label: "Dva aktera pitaju jedan drugog", height: 250,
    frames: () => [
      { h: "radi", k: "radi", say: "Sala usred obrade treba da zna da li je plaćeno. Kasa, u istom trenutku, usred svoje treba da zna da li je mesto još slobodno." },
      { h: "čeka odgovor", k: "radi", bk: "plaćeno?", w: 1, say: "Sala šalje pitanje i <b>staje</b> na <code>answer.recv()</code>. Pitanje leži u sandučiću kase." },
      { h: "čeka odgovor", k: "čeka odgovor", bk: "plaćeno?", bh: "slobodno?", w: 2, bad: true, say: "I kasa pošalje svoje i stane. Oba pitanja su stigla, a nijedno neće biti pročitano: ko bi trebalo da ga pročita, čeka. Nema greške, nema ni potrošnje procesora." },
      { h: "radi dalje", k: "radi dalje", bk: "plaćeno?", bh: "slobodno?", w: 2, say: "Lek: ne čekati. Uz pitanje ide <b>sopstvena adresa</b>, i akter se vraća svom sandučiću. Tada svako stigne da pročita tuđe pitanje." },
      { h: "nastavlja posao", k: "nastavlja posao", bk: "Odgovor: da", bh: "Odgovor: da", w: 2, ok: true, say: "Odgovor stiže kao obična poruka, i posao se nastavlja kad dođe na red. Cena: započeto mora negde da se zapamti do tada." },
    ],
    draw(f) {
      const st = f.bad ? "compare" : f.ok ? "found" : "active", W = (t) => (t === "čeka odgovor" ? "compare" : f.ok ? "found" : "active");
      return [...box("h", HA, "sala", { lines: [f.h], state: W(f.h) }), ...box("k", KA, "kasa", { lines: [f.k], state: W(f.k) }), label("lh", 24, 132, "njen sandučić"), label("lk", 536, 132, "njen sandučić"),
        mark.cell("bh", 24, 144, 200, 40, f.bh ?? "", { size: 14, state: f.bh ? st : "idle" }), mark.cell("bk", 536, 144, 200, 40, f.bk ?? "", { size: 14, state: f.bk ? st : "idle" }),
        ...(f.w ? [mark.link("w1", 227, 70, 532, 156, { arrow: true, state: st })] : []), ...(f.w > 1 ? [mark.link("w2", 532, 70, 227, 156, { arrow: true, state: st })] : []),
        mark.text("t", 380, 226, f.bad ? "zastoj: oba čekaju, oba imaju poštu" : f.ok ? "oba su dobila odgovor" : f.h === "radi dalje" ? "niko ne čeka" : f.w ? "jedan čeka" : "oba rade", { anchor: "middle", size: 15, cls: "strong" })];
    },
  };
  const restart = {
    label: "Sa kojim stanjem se nastavlja posle pada", height: 240,
    frames: () => [
      { k: 0, say: "U sali od 6 mesta prodata su 2. Akter prodaje mesto: prvo umanji brojač, pa upisuje ime. Između ta dva koraka padne." },
      { k: 1, say: "<b>Od početka</b>: prazna sala. Uredno je, ali zaboravlja sve prodato, i ista mesta se prodaju ponovo. Dobro samo za stanje koje može da se učita ili izračuna iznova." },
      { k: 2, say: "<b>Sa zatečenim</b>: slobodna su 3, a prodata 2, u sali od 6. Dva podatka se više ne slažu, i niko to neće primetiti." },
      { k: 3, say: "<b>Sa poslednjim potvrđenim</b>: akter menja <i>kopiju</i>, a nadzor je prihvati tek kad je poruka gotova. Pala poruka kao da nije ni stigla." },
    ],
    draw(f) {
      const T = [["od početka", "slobodno 6, prodato 0", "zaboravljena dva mesta"], ["zatečeno", "slobodno 3, prodato 2", "ne slaže se"], ["potvrđeno", "slobodno 4, prodato 2", "kao pre poruke"]];
      const m = [mark.cell("c", 24, 20, 712, 42, "slobodno 4 → 3, pa pad; prodato je ostalo 2", { size: 14, state: f.k ? "idle" : "compare" })];
      T.slice(0, f.k).forEach(([a, b, c], i) => { const y = 76 + i * 52, on = i === f.k - 1; m.push(mark.cell(`a${i}`, 24, y, 160, 42, a, { size: 14, state: on ? "active" : "idle" }), mark.cell(`b${i}`, 200, y, 270, 42, b, { size: 14 }), mark.cell(`d${i}`, 486, y, 250, 42, c, { size: 14, state: i === 2 ? "found" : "compare" })); });
      return m;
    },
  };

  LC.start({
    title: "Actor model", group: "Concurrency", home: "architecture/index.html", strict: true,
    summary: "Stanje ima jednog vlasnika koji poruke uzima redom iz sandučića, pa dve izmene nikad ne idu uporedo.",
    input: {
      fields: [{ id: "count", label: "mesta u sali", size: 3 }, { id: "cap", label: "sandučić", size: 3 }, { id: "list", label: "zahtevi: ime mesto", size: 42 }],
      presets: [
        { label: "Isto mesto, loš zahtev i gužva", values: { count: "6", cap: "4", list: "ana 3, bojan 3, ceca 9, dule 5, ema 1" } },
        { label: "Samo isto mesto", values: { count: "4", cap: "6", list: "ana 2, bojan 2, ceca 1, dule 1" } },
        { label: "Loš zahtev prvi", values: { count: "5", cap: "5", list: "ana 8, bojan 1, ceca 2, dule 3" } },
        { label: "Sve ispravno", values: { count: "6", cap: "5", list: "ana 1, bojan 2, ceca 3" } },
        { label: "Dva loša zahteva", values: { count: "8", cap: "6", list: "ana 9, bojan 4, ceca 9, dule 4, ema 5, filip 6" } },
      ],
      parse(v) {
        const int = (id, lo, hi, name) => { const t = v[id].trim(); if (!/^\d$/.test(t) || +t < lo || +t > hi) throw new Error(`${name}: ceo broj od ${lo} do ${hi}.`); return +t; };
        const list = v.list.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const m = /^(\p{L}{1,6}) ([1-9])$/u.exec(t);
          if (!m) throw new Error(`„${t}“: treba ime do 6 slova i broj mesta od 1 do 9.`);
          return { name: m[1], seat: +m[2] };
        });
        if (!list.length || list.length > 6) throw new Error("Za prikaz treba od 1 do 6 zahteva.");
        if (new Set(list.map((r) => r.name)).size !== list.length) throw new Error("Svako ime sme da se javi jednom.");
        return { count: int("count", 1, 8, "Mesta u sali"), cap: int("cap", 1, 6, "Sandučić"), list };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), n = 1 + r(6);
        return { count: 1 + r(8), cap: 1 + r(6), list: ["ana", "bojan", "ceca", "dule", "ema", "filip"].slice(0, n).map((name) => ({ name, seat: 1 + r(9) })) };
      },
      // Brava greši po rasporedu sa slike, a akter bez nadzora staje na prvoj lošoj poruci. Od njih se to i traži.
      valid({ count, cap, list }, answer, scene) {
        const ok = (r) => r.seat <= count, first = (i) => list.findIndex((r) => r.seat === list[i].seat) === i;
        const dead = list.findIndex((r) => !ok(r)), stop = dead < 0 ? Infinity : dead;
        const words = list.map((r, i) => {
          if (scene.id === "brava") {
            // Isti par: prethodnik u paru još nije upisao, pa se mesto vidi kao slobodno.
            const taken = list.slice(0, i - (i % 2)).some((x) => x.seat === r.seat), p = stop - (stop % 2);
            if (i >= p) return i < stop && taken ? "ne" : NONE;
            return taken ? "ne" : "da";
          }
          if (i >= cap) return FULL;
          if (!ok(r) || (scene.id === "akter" && i > stop)) return NONE;
          return first(i) ? "da" : "ne";
        });
        const twice = [...new Set(list.map((r) => r.seat))].filter((s) => list.filter((r, i) => r.seat === s && words[i] === "da").length > 1).sort();
        return answer === `${list.map((r, i) => `${r.name} ${words[i]}`).join(", ")}; dvaput prodato: ${twice.join(", ") || "ništa"}`;
      },
    },
    scenes: [task, lock, single, watched],
    compare,
    deep: {
      title: "Actor model, dublje",
      figures: { "Struktura": full, "Rešenje": deadlock, "Kako se implementira": restart },
      article: [
        ["Problem", `
          <p>Neko stanje živi dugo i menjaju ga mnogi: sala, igrač u igri, veza ka uređaju, korpa jednog kupca. Brava čuva svaki pristup posebno, ali o tome šta je jedna <i>celina</i> mora da misli svako ko je koristi. Dovoljno je da jedan od njih zaboravi.</p>`],
        ["Rešenje", `
          <p>Stanje dobije jednog vlasnika. Ostali mu ne diraju podatke, nego kažu šta hoće. Redosled poruka je redosled izmena, i drugog nema. Jedna poruka je jedna celina, pa pitanje „šta ako neko uđe između“ nestaje.</p>
          <p>Umesto njega dolazi novo: <b>nikad ne čekaj odgovor usred obrade</b>, bar ne od nekoga ko bi mogao da čeka tebe. Slika pokazuje zašto. Oba slučaja su u testovima, kao <code>two_actors_waiting_for_each_other</code> i <code>answers_as_messages_do_not_deadlock</code>.</p>`],
        ["Analogija", `
          <p>Šalter sa jednim službenikom i jednom sveskom. Niko drugi ne sme da piše u svesku. U čekaonici ima četiri stolice; ko ne nađe mesto, odmah zna da treba da dođe kasnije. Kad se službeniku slošti od nečijeg čudnog zahteva, dođe zamena, otvori <i>istu</i> svesku i pozove sledećeg.</p>`],
        ["Struktura", `
          <ul><li><b>Akter</b>: petlja <code>serve</code>. Jedina čita poruke i menja stanje.</li>
          <li><b>Sandučić</b>: <code>sync_channel</code>. Broj mesta je odluka o tome koliko posla sme da se nakupi.</li>
          <li><b>Poruka</b>: <code>Reserve</code>. Kad ih je više vrsta, to je <code>enum</code>, i <code>match</code> u petlji mora da pokrije sve.</li>
          <li><b>Adresa</b>: <code>Hall</code>, sa metodama koje kriju da je iza njih kanal.</li>
          <li><b>Nadzor</b>: <code>supervise</code>, vlasnik svega što mora da preživi pad.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Stanje živi dugo, i ima svoj ritam: rokove, ponavljanja, vezu koju treba održavati.</li>
          <li>Redosled izmena je važan, i treba da bude jedan za sve.</li>
          <li>Postoji mnogo istih, nezavisnih stanja, po jedan akter za svako.</li></ul>
          <p>Ne primenjuje se na brojač, keš ili podešavanja. Tu su kratka brava, <code>RwLock</code> ili atomik i kraći i jasniji.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši poruke pre petlje. Svaka je jedna celina posla: „rezerviši“, a ne „da li je slobodno“, pa „upiši“.</li>
          <li>Napravi sandučić sa granicom, i odluči šta čuje onaj ko ne stane.</li>
          <li>Odgovor šalji kroz povratni put iz poruke, i ne brini ako ga niko ne čeka.</li>
          <li>Sve što mora da preživi pad daj nadzoru, a akteru samo pozajmi.</li>
          <li>Odluči sa kojim stanjem se nastavlja. Na slici su tri mogućnosti; prvu i razliku između druge i treće proveravaju testovi.</li>
          <li>Ograniči broj ponovnih pokretanja, da stalna greška ne izgleda kao rad.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> kod u petlji je običan, kao da niti ne postoje. Proverava se tako što se ubace poruke i pročitaju odgovori.</li>
          <li><b>Za:</b> preopterećenje se vidi na jednom mestu, kao pun sandučić.</li>
          <li><b>Protiv:</b> jedan akter radi jedan posao. Spora poruka zadrži sve iza sebe, pa u petlju ne ide čekanje na mrežu.</li>
          <li><b>Protiv:</b> dva aktera nemaju zajedničku transakciju. Prenos novca sa jednog na drugi je postupak u koracima.</li>
          <li><b>Protiv:</b> iz greške se ne vidi ko je poslao poruku; trag poziva počinje u petlji.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../rust_patterns/channels/index.html"><b>Channels instead of shared state</b></a>: od čega je sandučić napravljen, i kako petlja zna da je kraj.</li>
          <li><a href="../../memory/shared_state/index.html"><b>Shared state between threads</b></a>: šta se dešava u memoriji kad nema jednog vlasnika.</li>
          <li><a href="../../patterns/command/index.html"><b>Command</b></a>: poruka je komanda koju izvršava neko drugi, kasnije.</li>
          <li><a href="../../patterns/mediator/index.html"><b>Mediator</b></a>: i on je jedno mesto kroz koje svi idu, ali bez svoje niti i sandučića.</li>
          <li><a href="../saga/index.html"><b>Saga</b></a>: kad jedan posao prolazi kroz više vlasnika.</li><li><a href="../../memory/panic_unwind/index.html"><b>Panic and unwinding</b></a>: šta ostane posle panike uhvaćene u jednom poslu.</li><li><a href="../../rust_patterns/graceful_shutdown/index.html"><b>Graceful shutdown</b></a>: kako se akter gasi, a da sandučić ne propadne.</li></ul>`],
        ["Dokumentacija", `
          <p>Modul <a href="https://doc.rust-lang.org/std/sync/mpsc/index.html" target="_blank" rel="noopener">std::sync::mpsc</a>, funkcija <a href="https://doc.rust-lang.org/std/panic/fn.catch_unwind.html" target="_blank" rel="noopener">catch_unwind</a>, i <a href="https://www.erlang.org/doc/system/sup_princ.html" target="_blank" rel="noopener">Supervisor Behaviour</a> u dokumentaciji Erlanga.</p>`],
      ],
    },
  });
})();
