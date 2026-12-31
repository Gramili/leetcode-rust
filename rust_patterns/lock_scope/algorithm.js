// Short lock scope: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const seatsOf = (people) => [...new Set(people.map((p) => p.seat))].sort((a, b) => a - b);
  const total = (paid, sold, t) => `naplaćeno: ${paid}, prodatih mesta: ${sold}, kraj: ${t} s`;

  // ---------- zajednički crtež ----------
  // Kupac ide sleva nadesno kroz korake funkcije. Iznad koraka stoji brava, široka koliko i deo koda koji pokriva.
  const LANES = ["čeka", "provera", "banka", "upis", "ishod"], laneX = (i) => 16 + i * 148, LW = 136;
  /** `at[i]` je [korak, natpis, stanje] kupca i; `lock` je [korak, ime] ili ništa; `long` je jedna brava preko tri koraka. */
  const board = (f, { people }, long) => {
    const m = LANES.map((t, i) => label(`h${i}`, laneX(i) + LW / 2, 22, t, { anchor: "middle" }));
    m.push(mark.cell("time", laneX(0), 32, LW, 28, `vreme: ${f.t} s`, { size: 13, state: "idle" }), mark.cell("paid", laneX(4), 32, LW, 28, `naplaćeno: ${f.paid}`, { size: 13, state: f.over ? "compare" : "idle" }));
    const band = (key, i, w, on) => m.push(mark.cell(key, laneX(i), 32, w, 28, on ? `brava: ${f.lock[1]}` : "brava: slobodna", { size: 12, state: on ? "active" : "idle" }));
    if (long) band("b1", 1, 2 * 148 + LW, !!f.lock);
    else { band("b1", 1, LW, f.lock?.[0] === 1); m.push(mark.cell("b2", laneX(2), 32, LW, 28, "bez brave", { size: 12, state: "ghost" })); band("b3", 3, LW, f.lock?.[0] === 3); }
    LANES.forEach((_, i) => m.push(mark.cell(`l${i}`, laneX(i), 68, LW, 184, "", { state: "idle" })));
    people.forEach((p, i) => { const [lane, text, state] = f.at[i]; m.push(mark.cell(`p${i}`, laneX(lane) + 6, 77 + i * 43, LW - 12, 34, text ?? `${p.name}, ${p.seat}`, { size: text ? 11 : 13, state: state ?? "idle" })); });
    m.push(label("sl", 16, 290, "sala"));
    seatsOf(people).forEach((s, k) => { const v = f.seats[s]; m.push(mark.cell(`s${s}`, 90 + k * 165, 268, 154, 34, `${s}: ${v ?? "slobodno"}`, { size: 13, state: f.hot === s ? (f.clash ? "compare" : "active") : v == null ? "idle" : v === "plaća se" ? "compare" : "seen" })); });
    if (f.out) m.push(mark.cell("out", 16, 318, 728, 38, f.out[0], { size: 15, state: f.out[1] }));
    return m;
  };
  const DONE = { sold: ["prodato", "found"], taken: ["zauzeto", "seen"], declined: ["odbijeno", "seen"] };
  const ended = (p, how) => [4, `${p.name}: ${DONE[how][0]}`, DONE[how][1]];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kupci istovremeno, a banka spora", height: 340,
    lead: "Svaki kupac hoće jedno mesto u sali. Pre prodaje se pita banka, a ona odgovara sporo. Zahtevi stižu istovremeno, svaki u svojoj niti, a stanje sale je zajedničko.",
    article: [
      ["Šta se tačno traži", `
        <p>Zajednička sala je <code>Mutex&lt;BTreeMap&lt;u32, Seat&gt;&gt;</code>. Kupovina ima tri koraka: proveri da li je mesto slobodno, naplati, upiši ko ga je kupio. Dva su uslova:</p>
        <ul><li><b>Jedno mesto, jedna naplata.</b> Mesto se ne sme prodati dvaput, i niko ne sme da plati ono što nije dobio.</li>
        <li><b>Različita mesta ne čekaju jedno drugo.</b> Dok banka proverava jednu karticu, ostali kupuju.</li></ul>
        <p>Polje „zahtevi“ se čita ovako: ime, broj mesta, i <code>ne</code> ako će banka odbiti karticu.</p>`],
      ["Zašto brava sama ne rešava", `
        <p><code>Mutex</code> garantuje da salu u jednom trenutku dira jedna nit. Ne kaže ništa o tome <b>šta sve</b> treba da stane u jedno zaključavanje. Ako stane previše, svi čekaju. Ako stane premalo, između dva zaključavanja neko drugi promeni stanje na koje si računao.</p>
        <p>Šta je u bravi i kako deli podatak na heap-u, nacrtano je na strani <a href="../../memory/shared_state/index.html">Shared state</a>. Ovde se pretpostavlja da je to jasno, i gleda se samo <b>dužina</b>.</p>`],
      ["Vreme na crtežu", `
        <p>Vreme je zamišljeno: banka odgovara tačno 1 s, a sve ostalo ne traje ništa. Raspored je jedan od mogućih, onaj u kome niti stižu redom kojim su navedene.</p>`],
    ],
    frames({ people }) {
      const seats = seatsOf(people), f = [];
      f.push({ on: null, say: `Kupaca: ${code(people.length)}, traženih mesta: ${code(seats.length)}. Svi stižu u istom trenutku.` });
      for (const s of seats) {
        const who = people.filter((p) => p.seat === s).map((p) => cap(p.name));
        f.push({ on: s, say: who.length > 1 ? `Mesto ${code(s)} hoće više njih: ${who.join(", ")}. Ovde čekanje ima smisla, jer sme da uspe <b>samo jedna</b> kupovina.` : `Mesto ${code(s)} hoće samo ${who[0]}. ${seats.length > 1 ? "Sa ostalim mestima nema ništa zajedničko, pa nema ni razloga da ih čeka." : "Nema koga da čeka."}` });
      }
      f.push({ on: null, bars: seats.length, say: `Banka odgovara za 1 s. Ako se mesta prodaju jedno po jedno, treba onoliko sekundi koliko ima mesta. Uporedo treba jedna.` });
      const can = seats.filter((s) => people.some((p) => p.seat === s && p.ok)).length;
      f.push({ on: null, bars: 60, answer: `mesta koja mogu da se prodaju: ${can}`, say: `Sa 60 mesta razlika je minut naspram sekunde. Traži se oboje: da nijedno mesto ne bude naplaćeno dvaput, i da se ne čeka bez razloga.` });
      return f;
    },
    draw(f, { people }) {
      const seats = seatsOf(people), m = [label("l1", 16, 26, "kupci"), label("l2", 300, 26, "mesta"), label("l3", 480, 26, "uslovi")];
      people.forEach((p, i) => m.push(mark.cell(`p${i}`, 16, 40 + i * 44, 150, 34, p.ok ? p.name : `${p.name}, loša kartica`, { size: p.ok ? 14 : 12, state: f.on === p.seat ? "active" : "idle" })));
      seats.forEach((s, k) => {
        const n = people.filter((p) => p.seat === s).length;
        m.push(mark.cell(`s${s}`, 300, 40 + k * 44, 110, 34, `mesto ${s}`, { size: 14, state: f.on === s ? (n > 1 ? "compare" : "found") : "idle" }));
      });
      people.forEach((p, i) => m.push(mark.link(`w${i}`, 169, 57 + i * 44, 296, 57 + seats.indexOf(p.seat) * 44, { arrow: true, state: f.on === p.seat ? "active" : "idle" })));
      m.push(mark.cell("r1", 480, 40, 264, 34, "jedno mesto, jedna naplata", { size: 13, state: f.answer ? "found" : "idle" }), mark.cell("r2", 480, 84, 264, 34, "različita mesta ne čekaju", { size: 13, state: f.answer ? "found" : "idle" }));
      if (f.bars) {
        const w = f.bars === 60 ? 520 : f.bars * 120;
        m.push(mark.text("b1t", 16, 259, "jedno po jedno", { size: 14 }), mark.cell("b1", 170, 236, w, 36, `${f.bars} s`, { size: 15, state: "compare" }), mark.text("b2t", 16, 311, "uporedo", { size: 14 }), mark.cell("b2", 170, 288, f.bars === 60 ? 40 : 120, 36, "1 s", { size: 15, state: "found" }));
      }
      return m;
    },
  };

  // ---------- 1. skriveni čuvar ----------
  const hidden = {
    id: "cuvar", tab: "1. Skriveni čuvar", name: "Brava u uslovu match", file: "hidden_guard", title: "Zaključano je i dok se čeka banka", height: 372,
    lead: "Kod je kratak i tačan. Nigde ne piše da sala ostaje zaključana, a ostaje: <code>match</code> nad onim što vrati <code>lock()</code> drži bravu do kraja svih grana.",
    pro: "Provera i upis su pod istom bravom, pa isto mesto ne može da se proda dvaput", con: "Dok banka odgovara jednom kupcu, niko drugi ne može ni da pogleda salu",
    article: [
      ["Gde je brava", `
        <p>U redu <code>match hall.lock().unwrap().get_mut(&amp;number)</code>. <code>lock()</code> vrati čuvara, <code>get_mut</code> pozajmi iz njega, a ime mu niko nije dao. Takva vrednost je <b>privremena</b>, i živi do kraja naredbe u kojoj je nastala. Ovde je naredba ceo <code>match</code>, zajedno sa pozivom banke.</p>
        <p>Test <code>who_holds_the_lock_during_the_call</code> to dokazuje bez ijedne druge niti: iz <code>charge</code> se pokuša <code>try_lock</code>, i ne uspe.</p>`],
      ["Zašto ovde ne pomaže ni kopija", `
        <p>Česta pomisao je da treba dodati <code>.cloned()</code>: vrednost je iskopirana, pa pozajmice više nema. Ali čuvar i dalje živi do kraja naredbe, bez obzira na to da li ga iko koristi. Pomaže tek kad kopija dobije svoj <code>let</code>, jer se tada naredba završi tačkom i zarezom.</p>`],
      ["Po čemu se razlikuje od duge brave sa kanalima", `
        <p>Na strani <a href="../channels/index.html">Channels instead of shared state</a> brava je trajala jer je spor posao bio <i>argument</i> metode. Ovde je u <i>grani</i>. Uzrok je isti, čuvar bez imena, ali lek nije: tamo je bilo dovoljno prvo izračunati, pa zaključati. Ovde posao zavisi od provere, a upis od posla, pa se koraci ne mogu samo premestiti.</p>`],
      ["Zamke", `
        <ul><li><b>Brava koja čeka sebe.</b> Ako grana ponovo pozove <code>hall.lock()</code>, nit čeka čuvara koga sama drži. Dokumentacija kaže samo da se drugi poziv neće vratiti: može da stane zauvek ili da izazove paniku. Na računaru na kome je ova strana pisana program je stao.</li>
        <li><b>Panika u banci zatruje celu salu.</b> Posle nje svaki <code>lock().unwrap()</code> puca, i za mesta koja sa tim nemaju ništa. Test <code>panic_in_the_bank</code>.</li>
        <li><b>Upozorenja nema.</b> <code>clippy</code> ima proveru <code>significant_drop_in_scrutinee</code>, ali je u grupi <code>nursery</code> i podrazumevano je isključena. I kad se uključi, za ovaj fajl ćuti, jer grana zaista koristi pozajmicu iz čuvara. Javi se tek kad pozajmice više nema, na primer za <code>match m.lock().unwrap().first().copied()</code>.</li></ul>`],
      ["Kada je ovo sasvim dobro", `
        <p>Kad u granama nema ničega sporog. Da je <code>charge</code> samo oduzimanje sa stanja u istoj strukturi, ovo bi bilo najbolje od tri rešenja: jedna brava, jedan korak, bez međustanja.</p>`],
    ],
    frames({ people }) {
      const f = [], seats = {}, at = people.map(() => [0]);
      let t = 0, paid = 0;
      const snap = (o) => f.push({ t, paid, seats: { ...seats }, at: at.map((a) => [...a]), ...o });
      snap({ hl: ["match hall.lock().unwrap().get_mut(&number) {"], say: `Svi su pozvali ${code("buy")}. Traka iznad koraka pokazuje koliki deo koda pokriva jedna brava: sva tri koraka.` });
      people.forEach((p, i) => {
        const wait = people.slice(i + 1), others = wait.map((q) => cap(q.name)).join(", ");
        at.forEach((a, k) => { if (k > i) at[k] = [0, null, "compare"]; });
        if (typeof seats[p.seat] === "string") {
          at[i] = [1, null, "compare"];
          snap({ lock: [1, p.name], hot: p.seat, clash: true, hl: ["_ => Reply::Taken,"], say: `${cap(p.name)} dolazi na red u ${code(`${t} s`)} i vidi da je mesto ${code(p.seat)} prodato. Banka se i ne pita. Tačno, ali tek posle čekanja.` });
          at[i] = ended(p, "taken"); return;
        }
        at[i] = [1, null, "active"];
        if (!i) snap({ lock: [1, p.name], hot: p.seat, hl: ["Some(seat) if *seat == Seat::Free => {"], say: `${cap(p.name)} dobija bravu. Mesto ${code(p.seat)} je slobodno, pa se ulazi u granu.${others ? ` Ostali stoje: ${others}.` : ""}` });
        at[i] = [2, null, "active"];
        snap({ lock: [1, p.name], hl: ["if !charge() {"], say: i ? `${cap(p.name)} čeka banku, i dalje sa bravom u rukama.${others ? ` Još stoje: ${others}.` : ""}` : `Pita se banka, i čeka se 1 s. Salu za to vreme niko ne menja, a ipak je zaključana.` });
        t++;
        if (!p.ok) { at[i] = ended(p, "declined"); snap({ hl: ["return Reply::Declined;"], say: `Banka je odbila karticu. Mesto ${code(p.seat)} ostaje slobodno, i brava se tek sada pušta.` }); return; }
        paid++; seats[p.seat] = p.name; at[i] = [3, null, "active"];
        snap({ lock: [1, p.name], hot: p.seat, hl: ["*seat = Seat::Sold(who.to_string());"], say: paid > 1 ? `I ova naplata je prošla, u ${code(`${t} s`)}. Na mestu ${code(p.seat)} piše ${code(p.name)}.` : `Naplaćeno. Upis ide pod istom bravom, pa niko nije mogao da se umeša između provere i upisa.` });
        at[i] = ended(p, "sold");
      });
      const sold = Object.keys(seats).length, answer = total(paid, sold, t);
      snap({ answer, out: [answer, t > 1 ? "compare" : "found"], hl: ["pub fn buy<C>(hall: &Hall, number: u32, who: &str, charge: C) -> Reply"], say: t > 1 ? `Nijedno mesto nije prodato dvaput. Ali je trajalo ${code(`${t} s`)}: poziva banke je bilo toliko, a išli su jedan za drugim, ma koliko niti bilo.` : people.length > 1 ? `Svi su hteli isto mesto, pa čekanje ovde i nije suvišno. Nevolja počinje kad kupci hoće različita mesta: čekali bi isto ovako.` : `Sa jednim kupcem se ništa ne primeti. Zato se ovakva brava otkrije tek kad ih istovremeno stigne više.` });
      return f;
    },
    draw: (f, input) => board(f, input, true),
  };

  // ---------- 2. dve brave ----------
  const two = {
    id: "dve", tab: "2. Dve brave", name: "Provera pa upis, odvojeno", file: "two_locks", title: "Kratko zaključano, i prodato dvaput", height: 372,
    lead: "Kopija stanja ide u svoj <code>let</code>, brava se odmah pušta, a banka se pita bez nje. Čekanja nema. Ali između provere i upisa sada može da prođe bilo ko.",
    pro: "Niko ne čeka tuđu banku; ispravno kad dvostruki posao nije šteta", con: "Provera važi samo u trenutku kad je urađena, a upis se oslanja na nju sekundu kasnije",
    article: [
      ["Šta je popravljeno", `
        <p>Red <code>let seat = hall.lock().unwrap().get(&amp;number).cloned();</code> zaključa, iskopira i otključa. Naredba se završava tačkom i zarezom, i tu privremeni čuvar nestaje. To je najkraći zapis za „uzmi i pusti“ i vredi ga zapamtiti.</p>`],
      ["Šta je pokvareno", `
        <p>Kod izgleda kao da kaže „ako je slobodno, prodaj“. Zapravo kaže „ako je <b>bilo</b> slobodno, prodaj“. Svako zaključavanje je za sebe ispravno, a greška je u praznini između njih. Prevodilac je ne vidi: nema istovremenog pristupa podatku, samo pogrešnog zaključka o njemu.</p>
        <p>Zove se <b>trka provere i upisa</b> (engleski <i>check-then-act</i>, a kod fajlova <i>time of check to time of use</i>). Test <code>page_example</code> je izaziva uvek, a ne ponekad: Bobanova kupovina se pozove iz Aninog <code>charge</code>, dakle tačno u praznini.</p>`],
      ["Zašto prođe probu", `
        <p>Treba da dva kupca izaberu isto mesto u razmaku kraćem od odgovora banke. Na razvojnom računaru se to ne desi. U radu se desi na dan kad krene prodaja za traženu predstavu.</p>`],
      ["Kada je ovo ispravno", `
        <p>Kad je posao samo računanje, a ne nešto što se vidi spolja. Kod keša dve niti izračunaju istu vrednost i druga prepiše prvu: malo potrošenog vremena, ista vrednost. Kod naplate, slanja pošte i umanjenja zaliha dvostruki posao je šteta.</p>`],
      ["Ponovna provera", `
        <p>Pod drugom bravom može opet da se pogleda da li je mesto slobodno. Tada se ne proda dvaput, ali je drugi kupac već naplaćen, pa mu se novac vraća. To je dobro rešenje kad se posao lako poništava, a sukobi su retki.</p>`],
    ],
    frames({ people }) {
      const f = [], seats = {}, at = people.map(() => [0]);
      let t = 0, paid = 0, lost = null;
      const snap = (o) => f.push({ t, paid, seats: { ...seats }, at: at.map((a) => [...a]), ...o });
      snap({ hl: ["let seat = hall.lock().unwrap().get(&number).cloned();"], say: `Sada su dve kratke brave, jedna oko provere i jedna oko upisa. Oko banke nema nijedne.` });
      people.forEach((p, i) => {
        if (i) at[i - 1] = [2, null, "seen"];
        at[i] = [1, null, "active"];
        const before = people.slice(0, i).find((q) => q.seat === p.seat);
        snap({ lock: [1, p.name], hot: p.seat, clash: !!before, hl: [before ? "if seat != Some(Seat::Free) {" : "let seat = hall.lock().unwrap().get(&number).cloned();"], say: before ? `${cap(p.name)} pita za isto mesto, ${code(p.seat)}. I dalje piše da je slobodno: ${cap(before.name)} je tek kod banke, i <b>ništa još nije upisano</b>.` : `${cap(p.name)} zaključa, prepiše stanje mesta ${code(p.seat)} i odmah otključa. Slobodno je.` });
      });
      at.forEach((_, i) => (at[i] = [2, null, "seen"]));
      snap({ hl: ["if !charge() {"], say: people.length > 1 ? `Svi su kod banke u isto vreme, a brava je slobodna. Tako i treba. Ali svako nosi svoju kopiju onoga što je <b>bilo</b>.` : `Banka se čeka bez brave. Tako i treba. Ali odluka se od sada oslanja na kopiju onoga što je <b>bilo</b>.` });
      t = 1;
      people.forEach((p, i) => {
        if (!p.ok) { at[i] = ended(p, "declined"); snap({ hl: ["return Reply::Declined;"], say: `${cap(p.name)}: banka je odbila karticu, pa nema ni upisa.` }); return; }
        const old = seats[p.seat];
        paid++; seats[p.seat] = p.name; at[i] = [3, null, old ? "compare" : "active"];
        if (old) lost = old;
        snap({ lock: [3, p.name], hot: p.seat, clash: !!old, over: !!old, hl: ["hall.lock().unwrap().insert(number, sold);"], say: old ? `${cap(p.name)} upisuje svoje ime preko imena ${code(old)}. Mesto ${code(p.seat)} je naplaćeno još jednom, a u sali i dalje piše samo jedno ime.` : `Banka je naplatila. Druga kratka brava, i na mestu ${code(p.seat)} sada piše ${code(p.name)}.` });
        at[i] = ended(p, "sold");
      });
      const sold = Object.keys(seats).length, answer = total(paid, sold, t), bad = paid > sold;
      snap({ over: bad, answer, out: [answer, bad ? "compare" : "found"], hl: ["pub fn buy<C>(hall: &Hall, number: u32, who: &str, charge: C) -> Reply"], say: bad ? `Naplaćeno je više nego što ima prodatih mesta. ${code(lost)} ima potvrdu, a nema mesto. Nijedan red nije prijavio grešku.` : seatsOf(people).length < people.length ? `Isto mesto su platili najviše jednom, ali samo zato što je banka nekoga odbila. Kod to nije sprečio.` : `Ovaj put se niko ni sa kim nije sudario, pa je sve u redu. Zato se ovakva greška i ne vidi u probi.` });
      return f;
    },
    draw: (f, input) => board(f, input, false),
  };

  // ---------- 3. rezervacija ----------
  const reserve = {
    id: "rezervacija", tab: "3. Zauzmi pa radi", name: "Rezervacija pod kratkom bravom", file: "reserve", title: "Provera i zauzimanje zajedno, banka napolju", height: 372, best: true,
    lead: "Prva brava uradi dve stvari odjednom: proveri da je mesto slobodno i označi ga sa <code>Held</code>. Od tada mesto ne čuva brava, nego podatak. Banka se pita bez brave, a druga upiše ishod.",
    pro: "Različita mesta idu uporedo, a isto mesto ne može da se naplati dvaput", con: "Pojavljuje se međustanje, i neko mora da ga ukloni i kad posao ne uspe",
    article: [
      ["Ideja", `
        <p>Brava ne mora da traje koliko i posao. Mora da traje koliko i <b>odluka</b>. Odluka je „mesto je slobodno, uzimam ga“, i cela staje u par redova. Kad je upisano <code>Held</code>, svaki sledeći kupac to vidi pod svojom kratkom bravom i odmah odlazi.</p>`],
      ["Zašto je tačno", `
        <p>Banku zove samo onaj ko je mesto prebacio iz <code>Free</code> u <code>Held</code>. Taj prelaz je pod bravom, pa ga od svih koji čekaju uspe da uradi tačno jedan. Iz <code>Held</code> mesto izvodi samo taj isti kupac. Test <code>one_sale_whatever_the_schedule</code> pušta osam niti na jedno mesto, 50 puta, i broji: jedan poziv banke i jedna prodaja, ma kako se niti rasporedile.</p>`],
      ["Kako se brava pušta", `
        <p>Zagrade oko prvog dela nisu ukras. Čuvar <code>seats</code> ima ime, pa živi do kraja bloka u kome je nastao. Bez zagrada bi živeo do kraja funkcije, i to bi opet bilo prvo rešenje. Isto bi uradio i <code>drop(seats)</code> pre poziva banke. Blok je bolji kad se iz njega nosi vrednost, a <code>drop</code> kad se otključava samo u nekom slučaju.</p>
        <p>Izlaz kroz <code>return Reply::Taken</code> je takođe pokriven: čuvar nestaje na svakom izlasku.</p>`],
      ["Zamke", `
        <ul><li><b>Zauzeto zauvek.</b> Ako <code>charge</code> izazove paniku, niko ne vrati <code>Held</code> u <code>Free</code>. Test <code>panic_in_the_bank</code> pokazuje da brava nije zatrovana i da se ostala mesta prodaju, ali mesto 5 ostaje zarobljeno. Lek je čuvar koji u <code>drop</code> oslobodi mesto, kao na strani <a href="../raii_guard/index.html">RAII guard</a>, ili rok uz <code>Held</code>.</li>
        <li><b>Odbijen, a moglo je.</b> Ko stigne dok je mesto <code>Held</code>, dobija <code>Taken</code>, iako će kartica prvog kupca možda biti odbijena. Izaberi primer „Odbijena kartica“.</li>
        <li><b>Međustanje vide svi.</b> Svaki drugi deo programa koji čita salu mora da zna šta je <code>Held</code>. <code>match</code> bez grane <code>_</code> tu pomaže.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Čuvar je i zaštita od zaborava. <code>MutexGuard</code> ne može da pređe u drugu nit (E0277), pa brava ne može slučajno da ode sa poslom. A <code>get_mut</code> pozajmljuje iz čuvara: dok je ta pozajmica živa, <code>drop(seats)</code> se ne prevodi. Podatak se ne može koristiti posle otključavanja.</p>`],
    ],
    frames({ people }) {
      const f = [], seats = {}, at = people.map(() => [0]), holders = [];
      let t = 0, paid = 0, missed = 0;
      const snap = (o) => f.push({ t, paid, seats: { ...seats }, at: at.map((a) => [...a]), ...o });
      snap({ hl: ["let mut seats = hall.lock().unwrap();"], say: `Opet dve kratke brave i banka bez brave. Razlika je u prvoj: ona sada i <b>upisuje</b>.` });
      people.forEach((p, i) => {
        at.forEach((a, k) => { if (a[0] === 1) at[k] = holders.includes(k) ? [2, null, "seen"] : ended(people[k], "taken"); });
        const free = seats[p.seat] == null;
        if (free) { seats[p.seat] = "plaća se"; holders.push(i); }
        at[i] = [1, null, free ? "active" : "compare"];
        snap({ lock: [1, p.name], hot: p.seat, clash: !free, hl: [free ? "=> *seat = Seat::Held," : "_ => return Reply::Taken,"], say: free ? `${cap(p.name)}: mesto ${code(p.seat)} je slobodno, i pod istom bravom postaje ${code("Held")}. Tek onda se otključava.` : `${cap(p.name)}: mesto ${code(p.seat)} je ${code("Held")}. Odgovor stiže odmah, u ${code("0 s")}, i banka se ne pita.` });
      });
      at.forEach((a, k) => (at[k] = holders.includes(k) ? [2, null, "seen"] : ended(people[k], "taken")));
      snap({ hl: ["let paid = charge();"], say: `Čeka se banka, a brava je slobodna. Mesta čuva ono što u sali piše, pa salu za to vreme može da čita ko god hoće.` });
      t = 1;
      for (const i of holders) {
        const p = people[i];
        if (p.ok) { paid++; seats[p.seat] = p.name; } else delete seats[p.seat];
        if (!p.ok) missed += people.some((q, k) => k !== i && q.seat === p.seat && q.ok) ? 1 : 0;
        at[i] = [3, null, p.ok ? "active" : "compare"];
        snap({ lock: [3, p.name], hot: p.seat, hl: [p.ok ? "(Seat::Sold(who.to_string()), Reply::Sold)" : "(Seat::Free, Reply::Declined)"], say: p.ok ? `Banka je naplatila. Druga kratka brava, i na mestu ${code(p.seat)} piše ${code(p.name)}.` : `${cap(p.name)}: kartica je odbijena, pa mesto ${code(p.seat)} ponovo postaje slobodno. Ovaj upis ne sme da se zaboravi.` });
        at[i] = ended(p, p.ok ? "sold" : "declined");
      }
      const sold = Object.keys(seats).length, answer = total(paid, sold, t);
      snap({ answer, out: [answer, missed ? "compare" : "found"], hl: ["hall.lock().unwrap().insert(number, after);"], say: missed ? `Niko nije platio uzalud, i trajalo je ${code("1 s")}. Ali je ostalo prazno mesto koje je neko hteo: odbijen je dok je prvi kupac još plaćao. To je cena ovog rešenja.` : `Koliko naplata, toliko prodatih mesta, i sve za ${code("1 s")}. Brava je bila zaključana samo dok se piše, nikad dok se čeka.` });
      return f;
    },
    draw: (f, input) => board(f, input, false),
  };

  const compare = {
    verdictTitle: "Izabrano: zauzmi pod bravom, radi bez nje",
    verdict: () => `<p>Prvo rešenje je tačno, a sporo koliko i jedna nit. Drugo je brzo, a proda isto mesto dvaput. Treće čuva ono što je u prvom dobro, proveru i upis pod istom bravom, a sporo čekanje iznosi napolje.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad u poslu nema ničega sporog. Tada je međustanje <code>Held</code> čist višak, a jedna brava oko svega je i kraća i sigurnija.</li>
      <li><b>I gde još:</b> kad prvi kupac ne uspe. Ko je stigao u međuvremenu već je odbijen, dok bi u prvom rešenju sačekao i dobio mesto. Ako je to važno, treba red čekanja.</li>
      <li><b>Neko mora da počisti.</b> Posao koji pukne ostavi zauzeto mesto. Brava bi se sama otključala, a <code>Held</code> neće.</li>
      <li><b>Brzina nije merena.</b> Sekunde na crtežu su zamišljene; broj poziva banke i ko drži bravu dok traju potvrđuju testovi.</li></ul>`,
    article: [
      ["Dokle živi čuvar", `
        <p>Sve se svodi na jedno pitanje: gde se završava naredba u kojoj je čuvar nastao. Svaki red tabele je proveren programom, u izdanju 2021 i 2024.</p>
        <table><thead><tr><th>zapis</th><th>zaključano tokom posla</th></tr></thead><tbody>
        <tr><td><code>let x = m.lock().unwrap().clone();</code> pa posao</td><td>ne</td></tr>
        <tr><td><code>if m.lock().unwrap().is_empty() { … }</code></td><td>ne; uslov je <code>bool</code></td></tr>
        <tr><td><code>let Some(x) = m.lock().unwrap().pop() else { … };</code></td><td>ne</td></tr>
        <tr><td><code>match m.lock().unwrap().get(…) { … }</code></td><td><b>da</b>, u svim granama</td></tr>
        <tr><td><code>if let Some(x) = m.lock().unwrap().get(…) { … }</code></td><td><b>da</b></td></tr>
        <tr><td>isto, u grani <code>else</code></td><td><b>da</b> u 2021, <b>ne</b> u 2024</td></tr>
        <tr><td><code>while let Some(x) = m.lock().unwrap().pop() { … }</code></td><td><b>da</b>, u svakom krugu</td></tr>
        <tr><td><code>for x in m.lock().unwrap().iter() { … }</code></td><td><b>da</b>, celu petlju</td></tr>
        <tr><td><code>let _g = m.lock().unwrap();</code></td><td><b>da</b>, do kraja bloka</td></tr>
        <tr><td><code>let _ = m.lock().unwrap();</code></td><td>ne prevodi se: <code>let_underscore_lock</code></td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>skriveni čuvar</th><th>dve brave</th><th>rezervacija</th></tr></thead><tbody>
        <tr><td>banka uspori deset puta</td><td>svi čekaju deset puta duže</td><td>praznina za grešku je deset puta šira</td><td>duže čeka samo ko plaća</td></tr>
        <tr><td>prikaži salu dok traje prodaja</td><td>čeka banku</td><td>odmah, ali laže</td><td>odmah, i vidi se šta se plaća</td></tr>
        <tr><td>dva mesta u jednoj kupovini</td><td>bez izmene oblika</td><td>dva puta više sudara</td><td>oba u <code>Held</code> pod jednom bravom</td></tr>
        <tr><td>kupac odustane posle pet minuta</td><td>sala je zaključana pet minuta</td><td>ništa ne ostaje</td><td>treba rok uz <code>Held</code></td></tr>
        <tr><td>dva servera umesto jednog</td><td>ne radi</td><td>ne radi</td><td>isti oblik, <code>Held</code> ide u bazu</td></tr></tbody></table>
        <p>Poslednji red važi za sve: <code>Mutex</code> postoji samo unutar jednog procesa. Rezervacija se seli u bazu jer je već podatak.</p>`],
      ["Isto pitanje u knjizi o Rustu", `
        <p>Poglavlje o serveru sa više niti ima red poslova <code>Arc&lt;Mutex&lt;Receiver&lt;Job&gt;&gt;&gt;</code>. Radnik uzima posao ovako:</p>
        <pre><code>let job = receiver.lock().unwrap().recv().unwrap();
job();</code></pre>
        <p>Knjiga zatim pokaže i kraći zapis, <code>while let Ok(job) = receiver.lock().unwrap().recv() { job(); }</code>, i objasni zašto je pogrešan: prevodi se i radi, ali je brava zaključana dok traje <code>job()</code>, pa ostali radnici ne mogu da uzmu sledeći posao.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Brava po mestu.</b> <code>BTreeMap&lt;u32, Arc&lt;Mutex&lt;Seat&gt;&gt;&gt;</code>: sala se zaključa samo da se nađe mesto, a dalje se drži brava tog mesta. Različita mesta idu uporedo, i ko čeka dobija priliku ako prvi ne uspe. Ali kupovina dva mesta tada traži dve brave, a dve brave uzete različitim redom mogu da čekaju jedna drugu.</li>
        <li><b><code>RwLock</code>.</b> Više čitalaca odjednom. Pravila o čuvarima su ista, a duga brava za pisanje i dalje zaustavi sve.</li>
        <li><b>Kanal.</b> Jedna nit je vlasnik sale i prima zahteve. Bez brave, ali i ona mora da ima <code>Held</code> ako ne sme da čeka banku.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const S = { free: { x: 40, y: 90, w: 150, h: 60 }, held: { x: 305, y: 90, w: 150, h: 60 }, sold: { x: 570, y: 90, w: 150, h: 60 } };
  const states = {
    label: "Stanja mesta i ko sme da ih menja", height: 250,
    frames: () => [
      { on: "take", say: "<code>Free</code> prelazi u <code>Held</code> pod prvom kratkom bravom, zajedno sa proverom. Od više kupaca to uspe samo jednom." },
      { on: "sell", say: "Posle naplate isti kupac, pod drugom kratkom bravom, upisuje <code>Sold</code>. Između ta dva zaključavanja je sve vreme čekanja." },
      { on: "back", say: "Kartica je odbijena: <code>Held</code> se vraća u <code>Free</code>. To je grana koju je lako zaboraviti, jer proba obično ide sa ispravnom karticom." },
      { on: "stuck", say: "Posao je pukao. Iz <code>Held</code> više ne vodi nijedna strelica, jer je jedini koji sme da ga promeni nestao. Zato čuvar sa <code>drop</code>-om, ili rok." },
    ],
    draw(f) {
      const m = [...box("free", S.free, "Free", { lines: ["slobodno"], state: f.on === "take" ? "active" : f.on === "back" ? "found" : "idle" }), ...box("held", S.held, "Held", { lines: [f.on === "stuck" ? "niko ga ne vraća" : "plaća se"], state: f.on === "stuck" ? "compare" : "active" }), ...box("sold", S.sold, "Sold", { lines: ["ime kupca"], state: f.on === "sell" ? "found" : "idle" })];
      m.push(...wire("t", S.free, S.held, { shift: -14, state: f.on === "take" ? "active" : "idle" }), ...wire("s", S.held, S.sold, { state: f.on === "sell" ? "active" : "idle" }), ...wire("b", S.held, S.free, { shift: -14, state: f.on === "back" ? "compare" : "idle" }));
      m.push(mark.text("tn", 247, 66, "prva brava", { anchor: "middle", size: 13 }), mark.text("sn", 512, 66, "druga brava", { anchor: "middle", size: 13 }), mark.text("bn", 247, 186, "odbijeno, druga brava", { anchor: "middle", size: 13 }));
      if (f.on === "stuck") m.push(mark.cell("x", 285, 206, 190, 34, "panika u banci", { size: 13, state: "compare" }), mark.link("xw", 380, 203, 380, 154, { arrow: true, state: "compare" }));
      return m;
    },
  };
  // Za svaki zapis: redovi koda, i do kog reda (uključivo) traje brava koja nastaje u prvom, po izdanju.
  const FORMS = [
    { rows: ["let x = m.lock().unwrap().clone();", "posao(x);"], old: 0, now: 0, say: "Vrednost dobija ime, a čuvar ne. Naredba se završi u prvom redu, i brava sa njom. Posao ide bez brave." },
    { rows: ["match m.lock().unwrap().get(0) {", "    Some(x) => posao(x),", "    None => drugo(),", "}"], old: 3, now: 3, say: "Naredba je ceo <code>match</code>, pa brava traje kroz sve grane. Isto je u oba izdanja." },
    { rows: ["if let Some(x) = m.lock()...get(0) {", "    posao(x);", "} else {", "    m.lock().unwrap().push(1);", "}"], old: 4, now: 1, bad: 3, say: "Ovde se izdanja razlikuju. U 2021 čuvar živi i u <code>else</code>, pa drugi <code>lock()</code> čeka sam sebe. U 2024 je pušten pre <code>else</code>. Prva grana je u oba zaključana." },
    { rows: ["while let Some(x) = m.lock()...pop() {", "    posao(x);", "}"], old: 2, now: 2, say: "Red poslova: svaki krug drži bravu dok posao traje, pa ostali radnici stoje. Novo izdanje ovo <b>ne</b> menja." },
    { rows: ["loop {", "  let Some(x) = m.lock()...pop() else {", "      break;", "  };", "  posao(x);", "}"], from: 1, old: 1, now: 1, say: "Popravka za prethodni kadar. <code>let</code> je završena naredba, pa čuvar nestaje pre posla, a i pre <code>break</code>." },
    { rows: ["let _g = m.lock().unwrap();", "posao();", "drugi_posao();"], old: 2, now: 2, say: "Ime koje počinje crtom je pravo ime, pa brava traje do kraja bloka. Bez slova, <code>let _ = …</code>, trajala bi samo prvi red, i zato prevodilac takav red za bravu odbija." },
  ];
  const lifetimes = {
    label: "Dokle živi čuvar, po zapisu i izdanju", height: 270,
    frames: () => FORMS,
    draw(f) {
      const m = [label("h0", 16, 22, "kod"), label("h1", 530, 22, "2021", { anchor: "middle" }), label("h2", 674, 22, "2024", { anchor: "middle" })], y = (i) => 34 + i * 39, from = f.from ?? 0;
      f.rows.forEach((t, i) => m.push(mark.cell(`r${i}`, 16, y(i), 420, 32, "", { state: i === from ? "active" : "idle" }), mark.text(`t${i}`, 28 + t.search(/\S/) * 7.8, y(i) + 21, t.trim(), { size: 13 })));
      [["o", 464, f.old], ["n", 608, f.now]].forEach(([k, x, to]) => m.push(mark.cell(k, x, y(from), 132, y(to) + 32 - y(from), k === "o" && f.bad ? "čeka sebe" : "zaključano", { size: 13, state: to > from ? "compare" : "found" })));
      return m;
    },
  };

  LC.start({
    title: "Short lock scope", group: "Concurrency", home: "rust_patterns/index.html", strict: true,
    summary: "Brava traje koliko i odluka, a ne koliko i posao: proveri i zauzmi zajedno, pusti, pa tek onda čekaj.",
    input: {
      fields: [{ id: "people", label: "zahtevi", size: 44 }],
      presets: [
        { label: "Dvoje hoće isto mesto", values: { people: "ana 5, boban 5, vera 7" } },
        { label: "Svako svoje mesto", values: { people: "ana 5, boban 6, vera 7, goran 8" } },
        { label: "Odbijena kartica", values: { people: "ana 5 ne, boban 5" } },
        { label: "Svi hoće isto", values: { people: "ana 5, boban 5, vera 5, goran 5" } },
        { label: "Jedan kupac", values: { people: "ana 5" } },
      ],
      parse({ people }) {
        const list = people.split(",").map((p) => p.trim()).filter(Boolean);
        if (!list.length || list.length > 4) throw new Error("Za prikaz od jednog do četiri zahteva, odvojena zarezom.");
        return { people: list.map((p) => {
          const hit = /^([a-zčćžšđ]{1,6}) (\d{1,2})( ne)?$/.exec(p.toLowerCase().replace(/\s+/g, " "));
          if (!hit) throw new Error(`„${p}“: treba ime do šest slova, broj mesta do 99, i po želji „ne“ za odbijenu karticu.`);
          return { name: hit[1], seat: Number(hit[2]), ok: !hit[3] };
        }) };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { people: ["ana", "boban", "vera", "goran"].slice(0, 1 + Math.floor(rnd() * 4)).map((name) => ({ name, seat: pick([5, 6, 7]), ok: rnd() < 0.7 })) };
      },
      // Dve brave zaista prodaju dvaput, a rezervacija zaista odbije onoga ko stigne usred plaćanja.
      valid({ people }, answer, scene) {
        const groups = Object.values(Object.groupBy(people, (p) => p.seat)), any = groups.filter((g) => g.some((p) => p.ok)).length;
        const say = (paid, sold, t) => answer === `naplaćeno: ${paid}, prodatih mesta: ${sold}, kraj: ${t} s`;
        if (scene.id === "zadatak") return answer === `mesta koja mogu da se prodaju: ${any}`;
        if (scene.id === "cuvar") return say(any, any, groups.reduce((n, g) => n + (g.some((p) => p.ok) ? g.findIndex((p) => p.ok) + 1 : g.length), 0));
        if (scene.id === "dve") return say(people.filter((p) => p.ok).length, any, 1);
        const first = groups.filter((g) => g[0].ok).length;
        return say(first, first, 1);
      },
    },
    scenes: [task, hidden, two, reserve],
    compare,
    deep: {
      title: "Short lock scope, dublje",
      figures: { "Struktura": states, "Dokle živi čuvar": lifetimes },
      article: [
        ["Problem", `
          <p>Brava ima početak koji se vidi, <code>lock()</code>, i kraj koji se ne vidi. Zato se dužina zaključavanja retko bira: ona ispadne. Nekad ispadne predugačka, pa niti čekaju jedna drugu. Kad se to primeti i skrati bez razmišljanja, ispadne prekratka, pa se odluka donese na osnovu nečega što više nije tačno.</p>`],
        ["Rešenje", `
          <p>Podeli posao na odluku i čekanje. Odluka, dakle provera i upis koji iz nje sledi, uvek ide <b>pod jednu</b> bravu. Čekanje, dakle mreža, disk, drugi program, nikad ne ide pod bravu. Ako čekanje stoji između provere i konačnog upisa, u podatke se upiše da je posao u toku, pa podatak čuva mesto umesto brave.</p>`],
        ["Analogija", `
          <p>Na šalteru za vizu dokument može da se proverava dok ceo red stoji iza jednog čoveka. Može i da svako dobije odgovor „ima mesta“, ode po uplatnicu i vrati se, pa da se na kraju za isti termin pojavi dvoje. A može službenik odmah da olovkom upiše ime u termin i kaže „imate sat vremena da platite“. Šalter je zauzet pola minuta, termin je siguran, a olovka se može izbrisati.</p>`],
        ["Struktura", `
          <ul><li><b>Zajedničko stanje</b> iza brave: <code>Hall</code>.</li>
          <li><b>Zauzimanje</b>: provera i prelaz u međustanje, pod jednom bravom.</li>
          <li><b>Spor posao</b>: <code>charge</code>, bez brave. Od stanja vidi samo ono što je poneo sa sobom.</li>
          <li><b>Potvrda ili povratak</b>: druga kratka brava. Oba ishoda moraju da budu napisana.</li></ul>`],
        ["Dokle živi čuvar", `
          <p>Privremena vrednost živi do kraja naredbe. <code>let … ;</code> je kratka naredba, a <code>match</code> i <code>while let</code> sa svim svojim granama su jedna dugačka. Običan <code>if</code> je izuzetak: njegov uslov se završi pre grane. Test <code>how_long_the_guard_lives</code> prolazi sve zapise sa slike u jednoj niti, pomoću <code>try_lock</code>.</p>
          <p>Izdanje 2024 je skratilo dva slučaja: čuvar iz <code>if let</code> nestaje pre <code>else</code>, a čuvar iz poslednjeg izraza u funkciji pre lokalnih promenljivih. Zbog drugog se ovo u 2021 ne prevodi (E0597), a u 2024 radi:</p>
          <pre><code>fn count() -&gt; usize {
    let list = Mutex::new(vec![1]);
    list.lock().unwrap().len()
}</code></pre>
          <p>Zašto stari <code>else</code> može da zaustavi program, nacrtano je na strani <a href="../raii_guard/index.html">RAII guard</a>. Praktično pravilo ne zavisi od izdanja: <b>iznesi vrednost u svoj <code>let</code>, pa granaj</b>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Između provere i upisa stoji nešto što čeka: mreža, disk, korisnik.</li>
          <li>Posao ne sme da se uradi dvaput: naplata, slanje, izdavanje broja.</li>
          <li>Isto stanje često čitaju i oni kojima posao nije važan.</li></ul>
          <p>Ne primenjuje se kad je ceo posao nekoliko koraka nad podacima u memoriji. Tu uzmi jednu bravu, daj čuvaru ime i ostani pod njom do kraja. Oblik je u testu <code>check_and_write_under_one_guard</code>. Za sam brojač ne treba ni brava, nego atomik.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>.lock()</code> u redovima koji počinju sa <code>match</code>, <code>if let</code>, <code>while let</code> i <code>for</code>. To su skriveni čuvari.</li>
          <li>Za svaku bravu nabroj šta se radi dok traje. Sve što može da čeka ide napolje.</li>
          <li>Proveri da li upis zavisi od nečega što je pročitano pod <b>prethodnom</b> bravom. Ako zavisi, spoji ih ili uvedi međustanje.</li>
          <li>Napiši povratak iz međustanja za svaki neuspeh, i odluči šta biva kad posao pukne.</li>
          <li>U testu pozovi drugog kupca <b>iz</b> sporog posla prvog. Tako je raspored uvek isti, i test ne zavisi od sreće.</li>
          <li>Da brava nije zaključana tokom posla, proveri sa <code>try_lock</code> iz tog posla.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> čeka samo onaj ko plaća, i to samo svoju banku.</li>
          <li><b>Za:</b> panika u poslu ne zatruje celu salu, jer brave tada nema.</li>
          <li><b>Za:</b> međustanje je podatak, pa može da se prikaže, broji i ograniči rokom.</li>
          <li><b>Protiv:</b> stanja su tri umesto dva, i svako ko čita salu mora da zna za treće.</li>
          <li><b>Protiv:</b> čišćenje posle neuspeha više nije besplatno.</li>
          <li><b>Protiv:</b> ko naiđe na međustanje dobija odbijenicu, a ne mesto u redu.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../channels/index.html"><b>Channels instead of shared state</b></a>: kad rezultati samo teku ka jednoj niti, brava ne treba. Tamo je i poređenje duge i kratke brave kroz vreme.</li>
          <li><a href="../../memory/shared_state/index.html"><b>Shared state</b></a>: gde su brava i podatak u memoriji.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard</b></a>: kako čuvar radi iznutra, i čuvar koji bi oslobodio <code>Held</code>.</li>
          <li><a href="../interior_mutability/index.html"><b>Interior mutability</b></a>: isto pitanje dužine u jednoj niti, sa <code>RefCell</code>.</li>
          <li><a href="../typestate/index.html"><b>Typestate</b></a>: stanja koja prati prevodilac. Ovde ne može, jer isto mesto vidi više niti.</li><li><a href="../scoped_access/index.html"><b>Closure scope instead of returned guard</b></a>: brava koja se drži tačno koliko traje predati closure.</li><li><a href="../atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: kad je dovoljan jedan broj, pa brava ne treba.</li><li><a href="../../memory/rwlock_poison/index.html"><b>RwLock and lock poisoning</b></a>: čuvar za čitanje i čuvar za pisanje, i šta uraditi sa otrovanom bravom.</li><li><a href="../condvar/index.html"><b>Condvar instead of a busy loop</b></a>: kako se čeka na promenu, a da brava za to vreme bude slobodna.</li><li><a href="../lock_ordering/index.html"><b>Lock ordering</b></a>: kad posao traži dve brave: uvek istim redom.</li><li><a href="../scoped_threads/index.html"><b>Scoped threads instead of Arc</b></a>: kad niti pišu u razdvojene delove, brava ne treba.</li><li><a href="../arc_snapshot/index.html"><b>Snapshot behind Arc</b></a>: podešavanja koja mnogi čitaju a retko ko menja: pod bravom se samo kopira pokazivač na važeću verziju.</li><li><a href="../check_then_act/index.html"><b>Check and act under one lock</b></a>: kad između provere i upisa nema sporog posla: jedna metoda, jedna brava.</li><li><a href="../local_then_merge/index.html"><b>Local results, then merge</b></a>: kad nevolja nije koliko se dugo brava drži, nego koliko puta se uzima.</li><li><a href="../../memory/borrow_end/index.html"><b>Where a borrow ends</b></a>: zašto čuvar brave drži pogled do kraja bloka.</li><li><a href="../../memory/mutex_cost/index.html"><b>What a Mutex costs</b></a>: šta nit radi dok čeka na zauzetu bravu, i koliko to traje.</li><li><a href="../../memory/future_size/index.html"><b>Future size</b></a>: zatvoren blok pre <code>.await</code> vraća i mesto, a <code>drop</code> ne.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/sync/struct.Mutex.html" target="_blank" rel="noopener">std::sync::Mutex</a>, <a href="https://doc.rust-lang.org/reference/destructors.html#temporary-scopes" target="_blank" rel="noopener">Temporary scopes</a>, iz vodiča za izdanja <a href="https://doc.rust-lang.org/edition-guide/rust-2024/temporary-if-let-scope.html" target="_blank" rel="noopener">if let temporary scope</a> i <a href="https://doc.rust-lang.org/edition-guide/rust-2024/temporary-tail-expr-scope.html" target="_blank" rel="noopener">Tail expression temporary scope</a>, i poglavlje knjige <a href="https://doc.rust-lang.org/book/ch21-02-multithreaded.html" target="_blank" rel="noopener">From Single-Threaded to Multithreaded Server</a>.</p>`],
      ],
    },
  });
})();
