// Graceful shutdown: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const total = (ok, back, lost, end) => `stiglo: ${ok}, vraćeno: ${back}, izgubljeno: ${lost}, kraj: ${end}`;
  const names = (list) => list.map((j) => code(j.name)).join(", ");

  /** Zamišljeno vreme: sva pisma su u redu u trenutku 0, slanje traje koliko piše, a sve ostalo ništa. */
  const plan = ({ letters, stop }) => {
    let at = 0;
    const jobs = letters.map((l) => ({ name: l.name, from: at, to: (at += l.time) }));
    return { jobs, stop, sum: at, end: Math.max(at, stop) };
  };
  const doneAt = (p, t) => p.jobs.filter((j) => j.to <= t), openAt = (p, t) => p.jobs.find((j) => j.from < t && j.to > t), waitAt = (p, t) => p.jobs.filter((j) => j.from >= t);

  const has = (list, j) => !!list?.some((q) => q.name === j.name);

  // ---------- zajednički crtež ----------
  // Gore stanje, u sredini dve niti kroz vreme, dole gde je koje pismo.
  const X = 130, RIGHT = 744, unit = (p) => Math.min(90, 540 / p.end);
  const board = (f, input) => {
    const p = plan(input), u = unit(p), m = [];
    f.top.forEach(([t, state], i) => m.push(mark.cell(`s${i}`, 16 + i * 246, 10, 236, 30, t, { size: 13, state })));
    m.push(label("l0", 16, 78, "glavna nit"), label("l1", 16, 118, "radnik"), label("l2", 16, 154, "trenutak"));
    const bar = (key, y, from, to, text, state) => { const w = (to - from) * u; if (w > 0) m.push(mark.cell(key, X + from * u, y, w, 34, w >= text.length * 7.8 + 6 ? text : "", { size: 13, state })); };
    bar("m0", 56, 0, Math.min(f.now, p.stop), "radi", "seen");
    bar("m1", 56, p.stop, f.now, "join", f.closed ? "active" : "compare");
    // Pismo prekinuto na kraju programa ostaje nedovršeno; kod prekida uz oznaku se započeto završi.
    p.jobs.filter((j) => j.from < f.now && !has(f.back, j)).forEach((j) => bar(`j${j.name}`, 96, j.from, Math.min(j.to, f.now), j.name, has(f.lost, j) ? "compare" : j.to === f.now ? "found" : j.to < f.now ? "seen" : "active"));
    if (f.forever) m.push(mark.cell("f0", X + p.end * u, 56, RIGHT - X - p.end * u, 34, "zauvek", { size: 12, state: "compare" }), mark.cell("f1", X + p.end * u, 96, RIGHT - X - p.end * u, 34, "zauvek", { size: 12, state: "compare" }));
    const ticks = [...new Set([p.stop, ...p.jobs.map((j) => j.to)])].filter((t) => t && t <= f.now && !(f.back?.some((j) => j.to === t) && t !== p.stop));
    ticks.forEach((t) => m.push(mark.text(`t${t}`, X + t * u - 3, 154, t, { anchor: "end", size: 13 })));
    const row = (key, y, title, list, state) => m.push(label(`r${key}`, 16, y + 20, title), ...list.map((j, i) => mark.cell(`p${j.name}`, X + i * 80, y, 74, 30, j.name, { size: 14, state })));
    const gone = [...(f.back ?? []), ...(f.lost ?? [])];
    row("q", 168, "u redu", f.empty ? [] : waitAt(p, f.now).filter((j) => !has(gone, j)), "active");
    row("d", 206, "stiglo", doneAt(p, f.now).filter((j) => !has(gone, j)), "found");
    if (f.back || f.lost) row("g", 244, f.back ? "vraćeno" : "izgubljeno", gone, f.back ? "seen" : "compare");
    if (f.out) m.push(mark.cell("out", 16, 288, 728, 36, f.out[0], { size: 15, state: f.out[1] }));
    return m;
  };
  const MAIN = { works: ["main: radi", "idle"], joins: ["main: čeka u join", "active"], ends: ["main: gotov", "found"], hangs: ["main: čeka u join", "compare"] };
  const OPEN = ["kanal: otvoren", "idle"], SHUT = ["kanal: zatvoren", "found"], LEAK = ["kanal: otvoren", "compare"];
  /** Početak je svuda isti: napravi nit, ostavi pisma, radi do trenutka gašenja. */
  const opening = (p, start, third) => {
    const top = [MAIN.works, OPEN, ...(third ? [third] : [])], f = [{ now: 0, empty: true, top, ...start }];
    f.push({ now: 0, top, hl: ["self.tx.send(letter.to_string())"], say: `U red ulazi pisama: ${code(p.jobs.length)}. Glavna nit odmah nastavlja svoj posao. ${code("send")} ne čeka da pismo stigne, samo da uđe u red.` });
    p.jobs.filter((j) => j.to < p.stop).forEach((j, i, all) => f.push({ now: j.to, top, hl: ["deliver(letter);"], say: `Trenutak ${code(j.to)}: stiglo je ${code(j.name)}.${i ? "" : " Glavna nit to ne vidi, i ne mora."}${i === all.length - 1 && all.length === p.jobs.length ? " Red je prazan, i radnik čeka sledeće pismo." : ""}` }));
    return f;
  };
  /** Pisma koja se završe posle trenutka gašenja. */
  const rest = (p, top, extra, text) => p.jobs.filter((j) => j.to > p.stop).map((j, i) => ({ now: j.to, top, ...extra, hl: ["deliver(letter);"], say: text(j, i) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Program se gasi, a pisma još čekaju", height: 336,
    lead: "Slanje pisma traje, pa ga radi posebna nit, a glavna samo ostavlja pisma u red. Sve je u redu dok program radi. Pitanje je šta biva kad treba da stane.",
    article: [
      ["Šta se tačno traži", `
        <p>Unos <code>a 1</code> je pismo <code>a</code> čije slanje traje jedan trenutak. Sva pisma su u redu od početka. U trenutku iz polja „kraj“ glavna nit završi svoj posao i program treba da se ugasi. Traži se:</p>
        <ul><li><b>Nijedno pismo ne nestaje ćutke.</b> Ili stigne, ili se zna da nije.</li>
        <li><b>Program zaista stane.</b></li>
        <li><b>Nijedno pismo se ne prekida na pola.</b></li></ul>`],
      ["Kako čitati crtež", `
        <p>Vreme je zamišljeno: traje samo slanje, a red, buđenje i zaključavanje ne traju ništa. Gore su dve niti kroz vreme, a dole gde je koje pismo u tom trenutku.</p>`],
      ["Zašto je to uopšte pitanje", `
        <p>U jednoj niti kraj je jasan: kad se funkcija vrati, posao je gotov. Sa posebnom niti to više ne važi, jer <code>send</code> znači samo „primljeno u red“. Kako poruka putuje kroz kanal, vidi <a href="../../memory/channels_memory/index.html">Channels in memory</a>.</p>`],
    ],
    frames(input) {
      const p = plan(input), top = [["program radi", "idle"]], f = [{ now: 0, empty: true, top, say: `Radnik čeka pisma, a red je prazan. Program treba da se ugasi u trenutku ${code(p.stop)}.` }];
      f.push({ now: 0, top, say: `U red ulaze sva pisma: ${names(p.jobs)}. Za sva zajedno radniku treba ${code(p.sum)}.` });
      p.jobs.filter((j) => j.to < p.stop).forEach((j) => f.push({ now: j.to, top, say: `Trenutak ${code(j.to)}: ${code(j.name)} je stiglo.` }));
      const cur = openAt(p, p.stop), wait = waitAt(p, p.stop), left = p.jobs.length - doneAt(p, p.stop).length;
      f.push({ now: p.stop, top: [["program treba da stane", "active"]], say: `Trenutak ${code(p.stop)}: kraj rada. ${cur ? `Pismo ${code(cur.name)} je na pola. ` : ""}${wait.length ? `U redu ${wait.length === 1 ? "čeka" : "čekaju"} ${names(wait)}.` : cur ? "U redu nema više ništa." : "Sve je već stiglo, ali program to odavde ne zna."}` });
      f.push({ now: p.stop, top: [["program treba da stane", "active"], [`započeto: do ${cur?.to ?? p.stop}`, "compare"], [`sve: do ${p.end}`, "compare"]], answer: `nedovršeno na kraju: ${left}`, out: [`nedovršeno na kraju: ${left}`, left ? "compare" : "found"], say: left ? `Nedovršenih pisama: ${code(left)}. Može odmah da se stane i da se ona izgube, da se dovrši samo započeto, ili da se sačeka sve. Program mora da izabere, umesto da to odluči slučaj.` : `Ovde nema šta da se izgubi. Ali to je zato što je glavna nit dugo radila, a ne zato što je iko proverio.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. puštena nit ----------
  const detached = {
    id: "pustena", tab: "1. Puštena nit", name: "Niko ne čeka nit", file: "detached", title: "Kad se main završi, gotovo je sve", height: 336,
    lead: "Nit se pokrene i zaboravi. Dok program radi, sve je kako treba. Kad se <code>main</code> završi, nestaju i radnik, i pismo na pola, i sve iz reda.",
    pro: "Najkraći kod; dovoljan za posao koji sme da propadne", con: "Koliko će pisama stići zavisi od toga koliko dugo je glavna nit radila nešto drugo",
    article: [
      ["Gde je greška", `
        <p>U redu <code>thread::spawn(…);</code>. On vraća ručku, <code>JoinHandle</code>, a ovde je niko ne prima. Ručka se odmah pušta, i nit ostaje <b>odvojena</b>: radi dalje, ali je više niko ne može sačekati. Prevodilac o tome ne kaže ništa.</p>`],
      ["Zašto pisma nestaju", `
        <p><a href="https://doc.rust-lang.org/std/thread/index.html" target="_blank" rel="noopener">Dokumentacija</a> je jasna: kad se glavna nit završi, gasi se ceo program, i ako druge niti još rade. Njihovi <code>drop</code>-ovi se pri tome možda i ne izvrše. Radnik, dakle, ne dobija ni priliku da nešto sačuva.</p>
        <p>To važi samo za <b>glavnu</b> nit. Kad se završi neka druga, niti koje je ona pokrenula rade dalje.</p>`],
      ["Zašto prođe probu", `
        <p>Server obično radi danima, pa radnik ima vremena. Gubi se samo ono što je bilo u redu u trenutku gašenja, a to se dešava pri svakom novom izdanju. Izaberi primer „Red je već prazan“: isti kod, i nijedno izgubljeno pismo.</p>`],
      ["Lažna popravka", `
        <p><code>thread::sleep</code> pre kraja „da stigne“. Koliko je dovoljno, ne zna se. Ako je premalo, pisma nestaju, a ako je previše, čeka se uzalud. Umesto pogađanja, treba sačekati tačno onoliko koliko radniku treba.</p>`],
      ["Kada je dovoljno", `
        <p>Kad posao sme da propadne: osvežavanje keša, slanje statistike, unapred učitana slika. Tada čekanje na kraju samo usporava gašenje.</p>`],
    ],
    frames(input) {
      const p = plan(input), f = opening(p, { hl: ["thread::spawn(move || {"], say: "Nit je pokrenuta i čeka pisma. Ručku koju vraća <code>spawn</code> niko nije sačuvao." });
      const cur = openAt(p, p.stop), wait = waitAt(p, p.stop), lost = [...(cur ? [cur] : []), ...wait], ok = p.jobs.length - lost.length;
      f.push({ now: p.stop, top: [MAIN.ends, OPEN], hl: ["pub struct Mailer {"], say: `Trenutak ${code(p.stop)}: ${code("main")} stiže do kraja. U strukturi nema ničega preko čega bi se radnik sačekao, pa se ništa ni ne čeka.` });
      const answer = total(ok, 0, lost.length, p.stop);
      f.push({ now: p.stop, lost, top: [["program: ugašen", lost.length ? "compare" : "found"]], answer, out: [answer, lost.length ? "compare" : "found"], hl: ["thread::spawn(move || {"], say: lost.length ? `Program je ugašen, i radnik sa njim. ${cur ? `Pismo ${code(cur.name)} je prekinuto na pola. ` : ""}${wait.length ? `Iz reda je nestalo: ${names(wait)}. ` : ""}Greške nema: za svako od njih je ${code("send")} vratio ${code("Ok")}.` : `Ništa nije izgubljeno, ali samo zato što je radnik završio pre glavne niti. Da je kraj stigao ranije, isti kod bi gubio pisma.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. join u drop ----------
  const hanging = {
    id: "otvoren", tab: "2. Čekanje u drop", name: "Join dok je kanal otvoren", file: "join_in_drop", title: "Sačekaj radnika, koji čeka tebe", height: 336,
    lead: "Ručka se sada čuva, i <code>drop</code> zove <code>join</code>. Sva pisma stignu. Ali program se ne gasi nikad: pošiljalac je u istoj strukturi koja čeka.",
    pro: "Nijedno pismo se ne gubi, i korisnik ne mora ništa da pozove", con: "Program ne stane nikad, ni kad u redu nema ničega",
    article: [
      ["Ko koga čeka", `
        <p>Glavna nit u <code>join</code> čeka da se radnik završi. Radnik je u petlji <code>for letter in rx</code>, a ona se završava tek kad nestanu <b>svi</b> pošiljaoci. Poslednji je u polju <code>tx</code>, u strukturi koju glavna nit upravo pušta. Krug je zatvoren, a brave nema nijedne.</p>`],
      ["Zašto tx još postoji", `
        <p>Puštanje strukture ima dva koraka: prvo se izvrši telo <code>drop</code>, pa se <b>tek onda</b> puštaju polja. Telo stoji u <code>join</code>, pa do polja <code>tx</code> nikad ne dođe red. Test <code>fields_outlive_the_drop_body</code> to pokazuje bez čekanja: iz tela <code>drop</code> kanal je prazan (<code>Empty</code>), a odmah posle njega zatvoren (<code>Disconnected</code>).</p>
        <p>Redosled polja u strukturi ovde ne pomaže. On odlučuje samo ko se od polja pušta prvi, a telo je uvek pre svih.</p>`],
      ["Ista greška u drugom obliku", `
        <p>Kopija pošiljaoca koju je neko sačuvao sa strane ima istu posledicu. O tome je slika „Zaboravljen pošiljalac“ na strani <a href="../channels/index.html">Channels instead of shared state</a>. Ovde je teže videti, jer u <code>drop</code> pošiljaoca niko ni ne pominje.</p>`],
      ["Popravka unutar drop", `
        <p>Polje postane <code>Option&lt;Sender&lt;String&gt;&gt;</code>, a <code>drop</code> počne sa <code>drop(self.tx.take())</code>. Tako radi i <a href="https://doc.rust-lang.org/book/ch21-03-graceful-shutdown-and-cleanup.html" target="_blank" rel="noopener">knjiga o Rustu</a> u poslednjem poglavlju. Oblik je u testu <code>drop_that_closes_first</code>. Prednost je što se ne može zaboraviti, a mana što <code>drop</code> ne može da vrati grešku.</p>`],
      ["Kako je provereno", `
        <p>Test <code>join_in_drop_never_returns</code> radi puštanje u posebnoj niti i čeka je 100 ms. Sva četiri pisma stignu, a <code>drop</code> se ne vrati. Test se uredno završi, a zaglavljene niti nestanu sa programom.</p>`],
    ],
    frames(input) {
      const p = plan(input), f = opening(p, { hl: ["let worker = Some(thread::spawn(move || {"], say: "Nit je pokrenuta, i ručka je sačuvana u polju <code>worker</code>. Pošiljalac <code>tx</code> je u istoj strukturi." });
      const top = [MAIN.hangs, LEAK], n = p.jobs.length, answer = total(n, 0, 0, "nikad");
      f.push({ now: p.stop, top: [MAIN.joins, OPEN], hl: ["let _ = worker.join();"], say: `Trenutak ${code(p.stop)}: struktura se pušta, i ${code("drop")} čeka radnika. Kanal je i dalje otvoren, jer polje ${code("tx")} još postoji.` });
      f.push(...rest(p, [MAIN.joins, OPEN], {}, (j, i) => `Trenutak ${code(j.to)}: stiglo je i ${code(j.name)}.${i ? "" : " Dovde sve izgleda dobro."}`));
      f.push({ now: p.end, top, hl: ["for letter in rx {"], say: `Red je prazan. Radnik bi završio kad bi kanal bio zatvoren, ali pošiljalac još živi. Zato čeka pismo koje niko neće poslati.` });
      f.push({ now: p.end, top, forever: true, answer, out: [answer, "compare"], hl: ["impl Drop for Mailer {"], say: `Glavna nit čeka radnika, a radnik čeka da nestane ${code("tx")}, koji drži glavna nit. Sva pisma su stigla, a program se ne gasi.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. zatvori pa čekaj ----------
  const closing = {
    id: "zatvori", tab: "3. Zatvori, pa čekaj", name: "Zatvaranje kanala, pa join", file: "close_then_join", title: "Prvo kraj reda, pa čekanje", height: 336, best: true,
    lead: "Gašenje dobija ime: <code>finish(self)</code>. Prvo pusti pošiljaoca, pa čeka radnika. Zatvoren kanal ne briše red, pa radnik pošalje sve što je u njemu i sam izađe iz petlje.",
    pro: "Sva pisma stignu, program stane, i zna se koliko je poslato i da li je nit pukla", con: "Čeka se ceo red, koliko god dug bio; i neko mora da pozove finish",
    article: [
      ["Ideja", `
        <p>Radniku ne treba posebna poruka „stani“. Kraj već postoji u kanalu: nema više pošiljalaca. <code>drop(self.tx)</code> ne prekida ništa, samo kaže da novog neće biti. Radnik nastavi kao i do tada, i kad isprazni red, petlja se završi sama.</p>`],
      ["Zašto se red ne gubi", `
        <p>Poruke poslate pre zatvaranja i dalje stižu, i to redom. Primalac dobija kraj tek kad je red prazan <b>i</b> pošiljalaca nema. To obećava <a href="https://doc.rust-lang.org/std/sync/mpsc/struct.Receiver.html#method.recv" target="_blank" rel="noopener">dokumentacija za recv</a>, a proverava test <code>close_then_join_delivers_everything</code>.</p>
        <p>Ako je red već prazan, radnik spava u <code>recv</code>. Zatvaranje ga budi: test <code>finish_wakes_an_idle_worker</code>.</p>`],
      ["Šta daje self", `
        <p><code>finish(self)</code> uzima vlasništvo. Posle njega <code>mailer</code> ne postoji, pa <code>send</code> posle gašenja nije greška u radu nego u prevođenju (E0382). Zato nema ni oznake „već ugašen“, ni provere.</p>
        <p>Usput nema ni <code>Option</code>: iz <code>self</code> smeju da se iznesu polja jedno po jedno. To prestaje da važi čim tip dobije svoj <code>Drop</code> (E0509).</p>`],
      ["Šta vraća join", `
        <p><code>thread::Result&lt;usize&gt;</code>. <code>Ok</code> nosi ono što je nit vratila, ovde broj poslatih pisama. <code>Err</code> znači da je nit pukla, pa ostatak reda nije stigao. Bez <code>join</code> se to ne bi saznalo: test <code>a_crash_is_reported</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen finish.</b> Ako ga niko ne pozove, struktura se pusti, kanal se zatvori, ali niko ne čeka. To je opet prvo rešenje. Test <code>forgotten_finish_loses_letters</code>.</li>
        <li><b>Zajednički primerak.</b> Iz <code>Arc&lt;Mailer&gt;</code> se <code>finish(self)</code> ne može pozvati dok ima drugih vlasnika. Prvo se sačekaju oni koji šalju, pa <code>Arc::into_inner</code>. Test <code>shared_mailer_closes_after_the_last_owner</code>.</li>
        <li><b>Izlaz sa strane.</b> <code>std::process::exit</code> ne izvršava nijedan <code>drop</code>. Zato se zove tek posle <code>finish</code>, ili nikako.</li></ul>`],
    ],
    frames(input) {
      const p = plan(input), f = opening(p, { hl: ["let worker = thread::spawn(move || {"], say: "Isto kao malopre: čuvaju se i ručka i pošiljalac. Razlika je u tome šta se radi na kraju." });
      const n = p.jobs.length, left = n - doneAt(p, p.stop).length, answer = total(n, 0, 0, p.end);
      f.push({ now: p.stop, closed: true, top: [["main: u finish", "active"], SHUT], hl: ["drop(self.tx);"], say: `Trenutak ${code(p.stop)}: ${code("finish")} prvo pušta pošiljaoca, i kanal je zatvoren. ${left ? `Radnik to još ne primećuje, jer pisama koja nisu stigla ima još: ${code(left)}.` : "Red je prazan, pa se radnik budi i izlazi iz petlje."}` });
      f.push(...rest(p, [MAIN.joins, SHUT], { closed: true }, (j, i) => `Trenutak ${code(j.to)}: stiglo je ${code(j.name)}. ${j.to === p.sum ? "Red je prazan i zatvoren, pa se petlja završava." : i ? "Radnik uzima sledeće." : "Zatvoren kanal ne briše ono što je u njemu."}`));
      f.push({ now: p.end, closed: true, top: [MAIN.ends, SHUT], answer, out: [answer, "found"], hl: ["self.worker.join()"], say: `${code("join")} se vratio sa brojem ${code(n)}. ${left ? `Program je radio još ${code(p.end - p.stop)}, tačno onoliko koliko je trebalo.` : "Nije se čekalo nimalo."} Šta god da je bilo u redu, stiglo je.` });
      return f;
    },
    draw: board,
  };

  // ---------- 4. stani i vrati ----------
  const stopping = {
    id: "vrati", tab: "4. Stani i vrati", name: "Oznaka stop, ostatak se vraća", file: "stop_and_return", title: "Dovrši započeto, ostalo vrati", height: 336,
    lead: "Kad nema vremena za ceo red, radnik dobije znak da stane. Pismo koje je počeo završi, a ostala ne šalje, nego ih vrati onome ko gasi program.",
    pro: "Čeka se najviše jedno pismo, a ono što nije stiglo je u rukama, a ne izgubljeno", con: "Neko mora da odluči šta sa vraćenim pismima, i da to uradi pre kraja",
    article: [
      ["Ideja", `
        <p>Radnik pre svakog pisma pogleda oznaku, <code>AtomicBool</code>. Kad je podignuta, pisma više ne šalje, nego ih slaže u <code>left</code>. Petlja i dalje ide do kraja reda, ali to je sada samo premeštanje.</p>`],
      ["Zašto oznaka nije dovoljna", `
        <p>Radnik koji čeka pismo spava u <code>recv</code>, i oznaku ne gleda. Zato <code>finish</code> opet prvo zatvara kanal: zatvaranje budi, a oznaka kaže šta posle buđenja. Test <code>the_flag_alone_does_not_wake</code>.</p>`],
      ["Odakle dolazi oznaka", `
        <p>Spolja, kao <code>Arc&lt;AtomicBool&gt;</code>, jer onaj ko traži kraj često nije onaj ko gasi. Na primer, paket <code>signal-hook</code> ima funkciju <code>flag::register</code>, koja baš takvu oznaku podigne kad program dobije signal za kraj. Standardna biblioteka nema način da se takav signal presretne. Paket nije proban ovde.</p>`],
      ["Zašto Relaxed", `
        <p>Uz oznaku ne putuje nijedan drugi podatak. Ako je radnik vidi trenutak kasnije, pošalje jedno pismo više, što je u redu. Vraćena pisma stižu kroz <code>join</code>, a on sam jemči da se vidi sve što je nit uradila. Više o redosledu na strani <a href="../../memory/atomics_ordering/index.html">Atomics and ordering</a>.</p>`],
      ["Zašto se započeto ne prekida", `
        <p>Nit u Rustu ne može spolja da se ugasi. Može samo da se zamoli, i to na mestima gde sama pogleda. Ovde je to između pisama. Zato jedno dugo pismo odlaže kraj: izaberi primer „Jedno dugo pismo“. Lek je rok u samom slanju, na primer <code>set_write_timeout</code> na mrežnoj vezi.</p>`],
      ["Šta sa vraćenim", `
        <p>Upiši ih u fajl ili bazu, pa ih pri sledećem pokretanju ponovo stavi u red. <code>finish</code> ih vraća kao <code>Vec&lt;String&gt;</code>, pa odluka nije u radniku. Isto pravilo, da se posao vrati umesto da nestane, ima i <a href="../return_input_on_error/index.html">Return the input on failure</a>.</p>`],
    ],
    frames(input) {
      const p = plan(input), f = opening(p, { hl: ["pub fn start<F>(stop: Arc<AtomicBool>, mut deliver: F) -> Mailer"], say: "Uz red postoji i oznaka <code>stop</code>. Spuštena je, pa radnik šalje kao i do sada." }, ["stop: spuštena", "idle"]);
      const UP = ["stop: podignuta", "active"], cur = openAt(p, p.stop), back = waitAt(p, p.stop), end = cur?.to ?? p.stop, ok = p.jobs.length - back.length, answer = total(ok, back.length, 0, end);
      f.push({ now: p.stop, closed: true, top: [["main: u finish", "active"], SHUT, UP], hl: ["drop(self.tx);"], say: `Trenutak ${code(p.stop)}: oznaka je podignuta, i kanal se zatvara. ${cur ? `Radnik je usred pisma ${code(cur.name)}, i oznaku još ne vidi.` : back.length ? "Radnik će je videti pre sledećeg pisma." : "Red je prazan, pa se radnik budi i završava."}` });
      if (cur) f.push({ now: end, closed: true, top: [MAIN.joins, SHUT, UP], hl: ["deliver(letter);"], say: `Trenutak ${code(end)}: započeto pismo ${code(cur.name)} je stiglo celo. ${back.length ? "Tek sada radnik ponovo gleda oznaku." : "Posle njega nema ničega."}` });
      if (back.length) f.push({ now: end, closed: true, back, top: [MAIN.joins, SHUT, UP], hl: ["left.push(letter);"], say: `Oznaka je podignuta. Umesto da se pošalje, u ${code("left")} ide: ${names(back)}. To ne traje.` });
      f.push({ now: end, closed: true, back, top: [MAIN.ends, SHUT, UP], answer, out: [answer, "found"], hl: ["self.worker.join()"], say: back.length ? `Kraj u ${code(end)}, a za ceo red bi bio u ${code(p.end)}. Pisama vraćeno: ${code(back.length)}. Nisu stigla, ali se zna koja su, i mogu da se sačuvaju.` : `Nije ostalo ništa za vraćanje, pa je ishod isti kao kad se čeka ceo red.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: zatvori kanal, pa sačekaj",
    verdict: () => `<p>Prvo rešenje gubi pisma, a drugo ne staje. Treće i četvrto su oba ispravna, i razlikuju se samo u tome šta biva sa redom. Kad je red ograničen i posao kratak, sačekati sve je najjednostavnije i nema šta posle da se rešava.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad gašenje ima rok. Ko gasi program često čeka ograničeno: <a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">Kubernetes</a> podrazumevano daje 30 sekundi. Ako red može da traje duže, uzmi četvrto rešenje, i vraćena pisma sačuvaj.</li>
      <li><b>I gde još:</b> kad se <code>finish</code> lako zaboravi, na primer u biblioteci koju koriste drugi. Tada zatvaranje i <code>join</code> idu u <code>drop</code>, sa <code>Option</code> oko pošiljaoca, a greška se tamo ne može vratiti.</li>
      <li><b>Šta ne rešava nijedno:</b> nestanak struje ili nasilno gašenje. Pismo koje ne sme da se izgubi mora biti na disku pre nego što <code>send</code> kaže da je primljeno.</li>
      <li><b>Brzina nije merena.</b> Trenuci na crtežu su iz zadatih trajanja.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>puštena nit</th><th>join u drop</th><th>zatvori pa čekaj</th><th>stani i vrati</th></tr></thead><tbody>
        <tr><td>nijedno pismo ne sme da nestane</td><td>gubi ih</td><td>stignu, ali program stoji</td><td>stignu sva</td><td>vrate se, pa ih treba sačuvati</td></tr>
        <tr><td>kraj najkasnije za 10 s</td><td>odmah</td><td>nikad</td><td>zavisi od dužine reda</td><td>posle započetog pisma</td></tr>
        <tr><td>tri radnika umesto jednog</td><td>bez izmene oblika</td><td>stoje sva tri</td><td>jedno zatvaranje, pa <code>join</code> za svakog</td><td>isto, i tri spiska se spoje</td></tr>
        <tr><td>javi ako je radnik pukao</td><td>ne može</td><td><code>drop</code> nema kome</td><td><code>finish</code> vraća <code>Err</code></td><td><code>finish</code> vraća <code>Err</code>, ali spiska tada nema</td></tr>
        <tr><td>šalje se iz više niti</td><td colspan="2">deli se preko <code>&amp;Mailer</code> ili <code>Arc</code></td><td colspan="2">isto, a gasi poslednji vlasnik</td></tr></tbody></table>
        <p>Da jedno zatvaranje zaustavi sve radnike proverava test <code>one_close_stops_every_worker</code>.</p>`],
      ["Isto to u poznatom kodu", `
        <p>Knjiga o Rustu se završava baš ovim: <code>ThreadPool</code> u svom <code>drop</code> prvo pusti pošiljaoca, pa čeka niti jednu po jednu. Pre toga je u istom poglavlju oblik bez puštanja pošiljaoca, i objašnjenje zašto stoji.</p>
        <p>Za asinhroni kod <a href="https://tokio.rs/tokio/topics/shutdown" target="_blank" rel="noopener">uputstvo za Tokio</a> deli gašenje na iste delove: kada stati, kako javiti svima (<code>CancellationToken</code>) i kako ih sačekati (<code>TaskTracker</code>, koji se takođe prvo zatvori, pa čeka).</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Poruka za kraj.</b> <code>enum Message { Letter(String), Stop }</code>. Potrebna je kad pošiljaoca drže mnogi i ne mogu svi da ga puste. Mora po jedna za svakog radnika, a pisma ubačena posle nje se gube.</li>
        <li><b><code>thread::scope</code>.</b> Čeka niti na kraju bloka, pa se prvo rešenje ne može ni napisati. Otvoren kanal i dalje može da ga zaustavi. Vidi <a href="../../memory/scoped_threads/index.html">Scoped threads</a>.</li>
        <li><b><code>join</code> sa rokom.</b> U standardnoj biblioteci ga nema. Zameni ga kanal: radnik javi kad završi, a čeka se sa <code>recv_timeout</code>. Oblik je u testu <code>waiting_with_a_deadline</code>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const B = [{ x: 20, y: 60, w: 160, h: 64 }, { x: 300, y: 60, w: 160, h: 64 }, { x: 580, y: 60, w: 160, h: 64 }];
  const line = {
    label: "Tri niti u lancu: gde se zatvara, i kuda ide kraj", height: 230,
    frames: () => [
      { at: 0, say: "Glavna nit daje podatke, druga sastavlja pismo, treća ga šalje. Svaka strelica je jedan kanal, a pošiljaoca drži nit sa leve strane." },
      { at: 1, say: "Glavna nit pusti svog pošiljaoca. Zatvoren je samo prvi kanal. Druga nit isprazni svoj red." },
      { at: 2, say: "Druga nit je gotova, i sa njom nestaje njen pošiljalac. Drugi kanal je time zatvoren, a niko nije morao da se seti." },
      { at: 3, say: "Isto se ponovi još jednom, i lanac je prazan. Kraj je prošao istim putem kao i pisma, iza poslednjeg od njih." },
      { at: 4, say: "Obrnuto ne valja. Ako prvo stane nit koja šalje, <code>send</code> u drugoj niti dobije grešku, i pisma koja su već sastavljena nemaju kuda." },
    ],
    draw(f) {
      const back = f.at === 4, gone = (i) => (back ? i === 2 : f.at >= i + 1);
      const lines = ["glavna nit", "sastavi", "pošalji"].map((t, i) => [t, gone(i) ? (i ? "gotova" : "pustila pošiljaoca") : back && i === 1 ? "send vraća Err" : ["daje podatke", "prazni red", "prazni red"][i]]);
      const m = lines.flatMap(([t, l], i) => box(`b${i}`, B[i], t, { lines: [l], state: back && i ? "compare" : gone(i) ? "seen" : f.at === i ? "active" : "idle" }));
      [0, 1].forEach((i) => m.push(...wire(`w${i}`, B[i], B[i + 1], { state: back && i === 1 ? "compare" : gone(i) ? "ghost" : "active" }), mark.text(`k${i}`, 240 + i * 280, 156, back && i === 1 ? "nema primaoca" : !back && gone(i) ? "zatvoren" : "otvoren", { anchor: "middle", size: 13 })));
      m.push(mark.cell("n", 20, 180, 720, 34, ["svi rade", "zatvoren prvi kanal", "kraj stiže do druge niti", "svi su gotovi, ništa nije ostalo", "ugašeno sa pogrešnog kraja"][f.at], { size: 14, state: back ? "compare" : f.at === 3 ? "found" : "idle" }));
      return m;
    },
  };
  const M = { x: 20, y: 90, w: 180, h: 66 }, W = { x: 560, y: 90, w: 180, h: 66 };
  const reports = {
    label: "Radnik vraća potvrde kroz kanal sa jednim mestom", height: 250,
    frames: () => [
      { at: 0, say: "Dodat je drugi kanal, za potvrde, i ima jedno mesto. Pisma idu udesno, a potvrde ulevo." },
      { at: 1, say: "Glavna nit zatvori red za pisma i stane u <code>join</code>. Prva potvrda staje u kanal. Za drugu nema mesta, pa radnik <b>čeka u send</b>." },
      { at: 2, say: "Niko više ne čita potvrde, jer onaj ko bi ih čitao čeka radnika. Kanal za pisma je uredno zatvoren, a program ipak stoji." },
      { at: 3, say: "Popravka: posle zatvaranja prvo čitaj potvrde do kraja. Petlja se završi kad radnik nestane, pa se <code>join</code> odmah vrati." },
    ],
    draw(f) {
      const bad = f.at === 2, ok = f.at === 3;
      return [...box("m", M, "glavna nit", { lines: [["šalje pisma", "u join", "u join", "čita, pa join"][f.at]], state: bad ? "compare" : ok ? "found" : "active" }), ...box("w", W, "radnik", { lines: [["šalje potvrdu", "čeka u send", "čeka u send", "završio"][f.at]], state: bad || f.at === 1 ? "compare" : ok ? "found" : "active" }),
        mark.link("a", 203, 108, 556, 108, { arrow: true, state: f.at ? "ghost" : "active" }), mark.text("at", 380, 76, f.at ? "pisma: zatvoren" : "pisma: otvoren", { anchor: "middle", size: 14 }),
        mark.link("b", 557, 140, 204, 140, { arrow: true, state: bad ? "compare" : ok ? "found" : "active" }), mark.text("bt", 380, 172, ok ? "potvrde: čitaju se" : f.at ? "potvrde: puno, 1 od 1" : "potvrde: mesta 1", { anchor: "middle", size: 14 }),
        mark.cell("n", 20, 200, 720, 34, ["oba kanala rade", "za drugu potvrdu nema mesta", "svako čeka onog drugog", "prvo pročitaj, pa čekaj"][f.at], { size: 14, state: bad ? "compare" : ok ? "found" : "idle" })];
    },
  };

  LC.start({
    title: "Graceful shutdown", group: "Concurrency", home: "rust_patterns/index.html", strict: true,
    summary: "Program se gasi u dva koraka: zatvori kanal, pa sačekaj niti. Ono što je u redu tada ili stigne, ili se vrati, a ne nestane.",
    input: {
      fields: [{ id: "letters", label: "pisma i trajanje", size: 28 }, { id: "stop", label: "kraj", size: 4 }],
      presets: [
        { label: "Kraj usred pisma", values: { letters: "a 1, b 2, c 1, d 1", stop: "2" } },
        { label: "Red je već prazan", values: { letters: "a 1, b 2", stop: "6" } },
        { label: "Jedno dugo pismo", values: { letters: "a 1, b 6, c 1", stop: "2" } },
        { label: "Kraj odmah", values: { letters: "a 2, b 1, c 2", stop: "0" } },
        { label: "Kraj tačno između dva", values: { letters: "a 2, b 1, c 1", stop: "2" } },
      ],
      parse({ letters, stop }) {
        const list = letters.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-z])\s+([1-6])$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši jedno malo slovo i trajanje od 1 do 6, na primer „a 2“.`);
          return { name: hit[1], time: Number(hit[2]) };
        });
        if (!list.length || list.length > 5) throw new Error("Za prikaz: od 1 do 5 pisama.");
        if (new Set(list.map((l) => l.name)).size < list.length) throw new Error("Isto pismo je navedeno dvaput.");
        if (list.reduce((s, l) => s + l.time, 0) > 16) throw new Error("Za prikaz: slanje ukupno najviše 16.");
        if (!/^\s*\d{1,2}\s*$/.test(stop) || Number(stop) > 16) throw new Error("Kraj: ceo broj od 0 do 16.");
        return { letters: list, stop: Number(stop) };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n);
        return { letters: [..."abcde"].slice(0, 1 + int(5)).map((name) => ({ name, time: 1 + int(3) })), stop: int(13) };
      },
      // Puštena nit stvarno gubi pisma, a join pre zatvaranja stvarno ne staje; od svake scene se traži ono što daje.
      valid({ letters, stop }, answer, scene) {
        let clock = 0, whole = 0, begun = 0, until = stop;
        for (const { time } of letters) {
          if (clock < stop) { begun++; until = Math.max(until, clock + time); }
          clock += time;
          if (clock <= stop) whole++;
        }
        const n = letters.length;
        return answer === {
          zadatak: `nedovršeno na kraju: ${n - whole}`, pustena: total(whole, 0, n - whole, stop), otvoren: total(n, 0, 0, "nikad"),
          zatvori: total(n, 0, 0, Math.max(clock, stop)), vrati: total(begun, n - begun, 0, until),
        }[scene.id];
      },
    },
    scenes: [task, detached, hanging, closing, stopping],
    compare,
    deep: {
      title: "Graceful shutdown, dublje",
      figures: { "Lanac se gasi od izvora": line, "Čekanje pre čitanja": reports },
      article: [
        ["Problem", `
          <p>Pokretanje niti je jedan red, a njen kraj obično niko ne napiše. Tada ga odredi slučaj: ili program nestane usred posla, ili čeka nešto što se neće desiti. Oba kvara se vide tek pri gašenju, dakle pri svakom novom izdanju, a na razvojnom računaru gotovo nikad.</p>`],
        ["Rešenje", `
          <p>Gašenje je posao kao i svaki drugi, i ima svoju funkciju. U njoj su tri koraka: <b>ne primaj više</b> (pusti pošiljaoca), <b>reši ono što je primljeno</b> (pošalji ili vrati), <b>sačekaj nit</b> (<code>join</code>). Redosled je bitan: bez prvog koraka treći se ne završava.</p>`],
        ["Analogija", `
          <p>Prodavnica na kraju dana prvo zaključa ulaz, usluži one koji su već u redu, pa ugasi svetlo. Ako ugasi svetlo dok red stoji, to je puštena nit. Ako prodavac čeka da se red isprazni, a vrata su otvorena i on je sam jedini koji bi ih zatvorio, to je <code>join</code> pre zatvaranja. A kad mora odmah da se ide, usluži se ko je na kasi, a ostalima se podele brojevi za sutra.</p>`],
        ["Struktura", `
          <ul><li><b>Pošiljalac</b> (<code>tx</code>): dok postoji, posla može još da bude. Njegov nestanak je znak za kraj.</li>
          <li><b>Radnik</b>: petlja nad primaocem. Sam ne zna ni za kakvo gašenje.</li>
          <li><b>Ručka</b> (<code>JoinHandle</code>): jedini način da se nit sačeka i da se sazna da li je pukla.</li>
          <li><b><code>finish(self)</code></b>: jedino mesto gde se to troje sreće, i to pravim redom.</li></ul>`],
        ["Lanac se gasi od izvora", `
          <p>Kad je niti više i jedna drugoj predaju posao, ne treba svaku gasiti posebno. Zatvori prvi kanal, a dalje kraj putuje sam, jer svaka nit sa sobom odnese pošiljaoca za sledeću. <code>join</code> se zove istim redom. Test <code>the_end_travels_down_the_chain</code>. Kako takav lanac radi dok je posla puno, vidi <a href="../../architecture/pipes_filters/index.html">Pipes and filters</a>.</p>
          <p>Uslov je da pošiljaoca ne drži još neko sa strane.</p>`],
        ["Čekanje pre čitanja", `
          <p>Zatvaranje jednog kanala ne pomaže ako radnik stoji na drugom. Kanal sa granicom zadržava onoga ko šalje, pa svako čekanje na kraju mora da ima nekoga ko i dalje čita. Pravilo: <b>prvo pročitaj sve što radnik šalje, pa ga tek onda čekaj</b>. Da pun kanal ne prima drugu potvrdu pokazuje test <code>full_report_channel_blocks_the_worker</code>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Posebna nit piše dnevnik, šalje poštu, snima u bazu ili obrađuje red.</li>
          <li>Posao u redu ima vrednost i posle zahteva koji ga je stvorio.</li>
          <li>Testovi pokreću i gase isti deo programa mnogo puta, pa zaostale niti smetaju.</li></ul>
          <p>Ne primenjuje se kad je posao ograničen jednim blokom koda. Tu <code>thread::scope</code> čeka umesto tebe.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi svaki <code>thread::spawn</code> čiji se rezultat ne koristi. Za svaki odluči: sme li posao da propadne?</li>
          <li>Ako ne sme, sačuvaj ručku pored pošiljaoca, u istoj strukturi.</li>
          <li>Napiši <code>finish(self)</code>: <code>drop(self.tx)</code>, pa <code>self.worker.join()</code>.</li>
          <li>Proveri da pošiljalac nije sačuvan još negde. Najsigurnije je da ga struktura nikome ne daje.</li>
          <li>Odluči koliko red sme da bude dug. Ako gašenje ima rok, dodaj oznaku i vrati ostatak.</li>
          <li>Pozovi <code>finish</code> u <code>main</code>, posle svih koji šalju, i pogledaj rezultat.</li>
          <li>U testu gašenje pokreni u posebnoj niti i čekaj je sa <code>recv_timeout</code>. Tako greška obori test umesto da ga zaustavi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> posle <code>finish</code> se tačno zna koliko je pisama poslato.</li>
          <li><b>Za:</b> nema čekanja „za svaki slučaj“. Traje koliko i posao.</li>
          <li><b>Za:</b> radnik nema nijedan red o gašenju, pa se ne može ni pogrešiti u njemu.</li>
          <li><b>Protiv:</b> dug red znači dugo gašenje.</li>
          <li><b>Protiv:</b> <code>finish</code> se može zaboraviti, a prevodilac to ne javlja.</li>
          <li><b>Protiv:</b> jedan sačuvan <code>Sender</code> bilo gde u programu zaustavi gašenje.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../channels/index.html"><b>Channels instead of shared state</b></a>: kako kanal radi dok posla ima, i broj živih pošiljalaca.</li>
          <li><a href="../explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: ista podela, <code>finish(self)</code> naspram <code>drop</code>, za fajl umesto za nit.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard</b></a>: kad se čišćenje sme prepustiti <code>drop</code>-u.</li>
          <li><a href="../lock_ordering/index.html"><b>Lock ordering</b></a>: drugi krug čekanja, od dve brave.</li>
          <li><a href="../condvar/index.html"><b>Condvar instead of a busy loop</b></a>: čekanje bez kanala, gde i kraj mora da bude deo uslova.</li>
          <li><a href="../../architecture/actor_model/index.html"><b>Actor model</b></a>: akter je radnik sa stanjem, i gasi se isto ovako.</li>
          <li><a href="../../architecture/outbox/index.html"><b>Transactional outbox</b></a>: kad pismo mora da preživi i nasilno gašenje.</li>
          <li><a href="../../architecture/deadline_propagation/index.html"><b>Deadline propagation</b></a>: rok koji važi za sve delove posla.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: niti koje ne traju duže od poziva, pa ih ne treba gasiti.</li><li><a href="../exit_code/index.html"><b>ExitCode instead of process::exit</b></a>: uredan izlaz iz programa bez niti, i šta tačno <code>process::exit</code> preskače.</li><li><a href="../cancellation/index.html"><b>Cooperative cancellation</b></a>: kad rezultat više nikome ne treba, pa se posao prekida usred posla umesto da se dovrši.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/thread/struct.JoinHandle.html" target="_blank" rel="noopener">std::thread::JoinHandle</a>, <a href="https://doc.rust-lang.org/std/sync/mpsc/struct.Receiver.html" target="_blank" rel="noopener">std::sync::mpsc::Receiver</a>, <a href="https://doc.rust-lang.org/std/ops/trait.Drop.html" target="_blank" rel="noopener">std::ops::Drop</a>, <a href="https://doc.rust-lang.org/std/process/fn.exit.html" target="_blank" rel="noopener">std::process::exit</a>, i poglavlje knjige <a href="https://doc.rust-lang.org/book/ch21-03-graceful-shutdown-and-cleanup.html" target="_blank" rel="noopener">Graceful Shutdown and Cleanup</a>.</p>`],
      ],
    },
  });
})();
