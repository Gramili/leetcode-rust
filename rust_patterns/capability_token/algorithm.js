// Capability token: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 344, ALL = [1, 2, 3, 4, 5, 6], INACTIVE = [2, 4];
  const list = (all) => (all.length ? all.join(", ") : "nema");
  const written = (left, refused) => `ostalo: ${list(left)}; odbijeno: ${refused}`;
  const title = (e) => (e.kind === "delete" ? `${e.user}: obriši nalog ${e.id}` : e.kind === "purge" ? `${e.user}: očisti neaktivne` : `opoziv: ${e.user} gubi pravo`);
  const apply = (left, e) => left.filter((x) => (e.kind === "delete" ? x !== e.id : !INACTIVE.includes(x)));
  const what = (e, before, after) => {
    const gone = before.filter((x) => !after.includes(x));
    return gone.length ? `obrisano: ${gone.join(", ")}` : e.kind === "delete" ? `nalog ${e.id} je već obrisan` : "neaktivnih više nema";
  };

  // ---------- zajednički crtež ----------
  // Gore nalozi, levo događaji redom, desno spisak prava i ono što rešenje pamti.
  const draw = (f, { events }) => {
    const m = [label("la", 16, 22, "nalozi")];
    ALL.forEach((id, i) => {
      const alive = f.left.includes(id), hit = f.gone?.includes(id);
      m.push(...box(`a${id}`, { x: 16 + i * 123, y: 32, w: 113, h: 46 }, String(id), { lines: [alive ? (INACTIVE.includes(id) ? "neaktivan" : "aktivan") : "obrisan"], state: hit ? f.goneState : alive ? "idle" : "ghost" }));
    });
    m.push(label("le", 16, 102, "događaji"));
    events.forEach((e, i) => m.push(mark.cell(`e${i}`, 16, 112 + i * 35, 330, 29, title(e), { size: 13, state: i === f.on ? f.look : f.marks?.[i] ?? (i < f.on ? "seen" : "idle") })));
    f.side.forEach(([t, l, state], i) => m.push(...box(`s${i}`, { x: 370, y: 112 + i * 64, w: 374, h: 52 }, t, { lines: [l], state })));
    m.push(mark.cell("note", 16, 298, 728, 34, f.note[0], { size: 13, state: f.note[1] }));
    return m;
  };
  /** Prođe kroz događaje; `allow(e)` kaže da li rešenje pušta zahtev, `step` dopuni kadar. */
  const play = ({ admins, events }, { start, allow, step, end }) => {
    let left = ALL, refused = 0;
    const now = [...admins], marks = [], f = [{ left, on: -1, ...start(now) }];
    const real = (e) => now.includes(e.user);
    events.forEach((e, i) => {
      if (e.kind === "revoke") {
        const had = real(e); if (had) now.splice(now.indexOf(e.user), 1);
        f.push({ left, on: i, look: "active", marks: [...marks], ...step(e, { now: [...now], had }) }); marks[i] = "seen"; return;
      }
      const ok = allow(e, now), bad = ok && !real(e), before = left;
      if (ok) left = apply(left, e); else refused++;
      const did = what(e, before, left);
      f.push({ left, gone: before.filter((x) => !left.includes(x)), goneState: bad ? "compare" : "active", on: i, look: bad ? "compare" : "active", marks: [...marks], ...step(e, { now: [...now], ok, bad, did }) });
      marks[i] = bad ? "compare" : ok ? "found" : "seen";
    });
    const wrong = marks.filter((x) => x === "compare").length;
    f.push({ left, on: events.length, marks, answer: written(left, refused), ...end({ now, wrong, left, refused }) });
    return f;
  };
  const adminsBox = (now, state = "seen") => ["administratori", list(now), state];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pravo važi u trenutku zahteva", height: H,
    lead: "Naloge sme da briše samo administrator. Postoje dve radnje: brisanje jednog naloga, i čišćenje svih neaktivnih. Pravo može usput i da se oduzme.",
    article: [
      ["Šta se tačno traži", `
        <p>Događaji stižu redom. Zahtev administratora se izvrši, a zahtev svih ostalih se odbije i prebroji. Posle opoziva korisnik više nije administrator, pa se i njegovi kasniji zahtevi odbijaju.</p>
        <p>U polju „događaji“ piše <code>ana briše 3</code>, <code>ivo čisti</code> ili <code>opoziv ana</code>. Naloga je šest, a 2 i 4 se dugo ne koriste.</p>`],
      ["Dve različite greške", `
        <ul><li><b>Provere nema.</b> Neko je napisao radnju, a zaboravio da pita ko je traži.</li>
        <li><b>Provera je stara.</b> Pitanje je postavljeno na vreme, a odgovor je upotrebljen kasnije, kad više nije tačan.</li></ul>
        <p>Obe se završavaju isto, obrisanim nalogom, i nijedna se ne vidi u kodu koji briše.</p>`],
      ["Šta bi bilo dobro rešenje", `
        <p>Ono kod koga nijedna od te dve greške <b>ne može da se napiše</b>. Podsetnik u komentaru i pregled koda smanjuju broj grešaka, a prevodilac može da ih ukloni.</p>`],
    ],
    frames: (input) => play(input, {
      start: (now) => ({ side: [adminsBox(now, "active")], note: ["brisanje traži pravo administratora", "idle"], say: `Pravo da briše ima: ${code(list(now))}. Događaja za obradu: ${code(input.events.length)}.` }),
      allow: (e, now) => now.includes(e.user),
      step: (e, { now, had, ok, did }) => (e.kind === "revoke"
        ? { side: [adminsBox(now, "active")], note: [had ? `${e.user} više nije na spisku` : `${e.user} ni pre opoziva nije na spisku`, "active"], say: had ? `Pravo je oduzeto. Od ovog trenutka važi drugačiji spisak, a zahtevi pre njega ostaju ispravni.` : `Opoziv ne menja ništa, jer to ime nije na spisku.` }
        : { side: [adminsBox(now)], note: [ok ? `sme; ${did}` : `odbijeno: ${e.user} nije na spisku`, ok ? "active" : "seen"], say: ok ? `Na spisku je, pa se zahtev izvršava.` : `Ime ${code(e.user)} u ovom trenutku nije na spisku. Zahtev treba odbiti, ma šta da je važilo ranije.` }),
      end: ({ now, left, refused }) => ({ side: [adminsBox(now)], note: [`očekivano: ${written(left, refused)}`, "found"], say: `Ovako treba da se završi dan. Za svaki zahtev je važio spisak <b>iz tog trenutka</b>.` }),
    }),
    draw,
  };

  // ---------- 1. provera u svakoj grani ----------
  const first = {
    id: "provera", tab: "1. Provera u grani", name: "Provera pre poziva", file: "check_first", title: "Jedna grana pita, druga ne", height: H,
    lead: "Ko obrađuje zahtev, prvo pogleda spisak, pa pozove brisanje. Čišćenje je dodato kasnije, kao noćni posao, i naknadno otvoreno za korisnike.",
    pro: "Bez ijednog novog tipa; provera je uvek sveža, jer se spisak čita za svaki zahtev", con: "Proveru može da izostavi svako ko zove <code>purge</code>, i ništa ga na to ne podseća",
    article: [
      ["Gde je greška", `
        <p>Ne u <code>purge</code>. Ona radi tačno ono što joj piše u imenu. Greška je u grani koja je zove, a grana je kratka i uredna: <code>Event::Purge(_user) =&gt; accounts.purge()</code>. Jedini trag je crtica ispred imena <code>_user</code>, kojom je ućutkano upozorenje da se korisnik ne koristi.</p>`],
      ["Zašto je testovi ne nađu", `
        <p>Test za čišćenje obično pusti administrator i pogleda da li su neaktivni nalozi nestali. Prolazi. Test da to <b>ne sme</b> neko drugi napiše samo onaj ko se provere već setio.</p>`],
      ["Provera unutar purge", `
        <p>Može <code>purge(&amp;mut self, admins, user)</code>, sa proverom u prvom redu. To je bolje, jer je provera na jednom mestu po radnji. Ali sledeća radnja opet može da je izostavi, a radnja koja zove tri druge proverava četiri puta. Potpis i dalje ne kaže da je pravo potrebno.</p>`],
      ["Šta je ovde dobro", `
        <p>Spisak se čita baš kad zahtev stigne. Opoziv zato odmah važi za brisanje. Test <code>every_day_of_four_events</code> isproba sve nizove od četiri događaja: bez čišćenja je ishod uvek ispravan.</p>`],
    ],
    frames: (input) => play(input, {
      start: (now) => ({ side: [adminsBox(now)], hl: ["pub fn purge(&mut self)"], note: ["delete(id) i purge() može da pozove svako", "idle"], say: `Obe metode su javne, i iz potpisa se ne vidi da traže pravo.` }),
      allow: (e, now) => e.kind === "purge" || now.includes(e.user),
      step: (e, { now, ok, bad, did }) => {
        if (e.kind === "revoke") return { side: [adminsBox(now, "active")], hl: ["admins.remove(user);"], note: [`admins.remove("${e.user}")`, "active"], say: `Spisak se menja na mestu. Sledeća provera čita novo stanje.` };
        if (e.kind === "purge") return { side: [adminsBox(now), ["provera", "nije pozvana", "compare"]], hl: ["Event::Purge(_user) => accounts.purge()"], note: [did, bad ? "compare" : "active"], say: bad ? `Spisak niko nije pogledao. ${code(e.user)} nema pravo, a neaktivni nalozi su obrisani.` : `Zahtev je ispravan, ali to je <b>slučajno</b>: spisak ni ovde niko nije pogledao.` };
        return { side: [adminsBox(now), ["provera", `contains("${e.user}") = ${ok}`, ok ? "active" : "seen"]], hl: ok ? ["if admins.contains(user)", "accounts.delete(*id);"] : ["if admins.contains(user)", "refused += 1;"], note: [ok ? did : "odbijeno", ok ? "active" : "seen"], say: ok ? `Provera prolazi, pa se poziva brisanje.` : `Provera ne prolazi, i brisanje se ne poziva.` };
      },
      end: ({ now, wrong, left, refused }) => ({ side: [adminsBox(now)], hl: ["Event::Purge(_user) => accounts.purge()"], note: [written(left, refused), wrong ? "compare" : "found"], say: wrong ? `Izvršeno bez prava, zahteva: ${code(wrong)}. Funkcija je prijavila odbijenih ${code(refused)}, pa ni po izveštaju ne izgleda da nešto nije u redu.` : `Ishod je ispravan. Propust je i dalje u istaknutom redu, samo ga ovaj dan nije pokazao.` }),
    }),
    draw,
  };

  // ---------- 2. dokaz koji se čuva ----------
  const kept = {
    id: "dokaz", tab: "2. Dokaz se čuva", name: "AdminToken u sesiji", file: "kept_token", title: "Provera se ne može preskočiti, ali može da ostari", height: H,
    lead: "Radnje traže <code>&amp;AdminToken</code>, a njega pravi samo provera. Korisnik ga dobije pri prijavi, i on stoji u njegovoj sesiji do kraja dana.",
    pro: "Radnja bez provere se ne prevodi; dokaz ne zauzima mesto i može da se nosi kroz program", con: "Dokaz kaže da je provera <b>nekad</b> prošla; opoziv ga ne poništava",
    article: [
      ["Ideja", `
        <p>Umesto da svako pita „da li sme“, pravo postaje <b>vrednost</b> koju treba imati. Funkcija koja je opasna traži tu vrednost kao argument. Ko je nema, ne može da je pozove, a jedini način da je dobije je da prođe proveru.</p>`],
      ["Zašto se ne može falsifikovati", `
        <p>Polje <code>_private</code> je privatno za modul <code>auth</code>. Van njega je <code>AdminToken { _private: () }</code> greška <b>E0451</b>. Tip nema ni <code>Clone</code> ni <code>Default</code>, pa bez <code>unsafe</code> nov primerak ne može da nastane ni zaobilazno. Zašto privatnost važi po modulu, a ne po tipu, piše na strani <a href="../private_fields/index.html">Private fields for invariants</a>.</p>`],
      ["Argument koji niko ne čita", `
        <p>U <code>purge(&amp;mut self, _: &amp;AdminToken)</code> dokaz nema ni ime. Njegov posao je završen čim se poziv prevede. Veličina mu je 0 bajtova, što potvrđuje test <code>token_has_no_size</code>.</p>`],
      ["Zašto ostari", `
        <p>Provera je bila tačna ujutru. <code>revoke</code> menja spisak, a dokaz je već izdat i stoji u <code>sessions</code>. Između njih nema veze: ni prevodilac ni program ne znaju da je jedno poništilo drugo. Može da se doda <code>sessions.remove(user)</code>, i to je opet red kojeg neko mora da se seti.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad se ono što je dokazano više ne može promeniti. „Podešavanja su učitana“, „baza je pripremljena“ i „ovo je glavna nit“ ostaju tačni do kraja programa, pa takav dokaz ne zastari.</p>`],
    ],
    frames(input) {
      const holders = [...input.admins], tokens = (state = "seen") => ["sessions", holders.length ? `dokaz ima: ${list(holders)}` : "niko nema dokaz", state];
      return play(input, {
        start: (now) => ({ side: [adminsBox(now), tokens("active")], hl: ["sessions.extend(access.admin(user).map(|token| (*user, token)));", "is_admin.then_some(AdminToken { _private: () })"], note: ["accounts.purge()   E0061: argument of type `&AdminToken` is missing", "active"], say: `Prijava je provera, a njen rezultat je ${code("AdminToken")}. Poziv bez njega, kakav je malopre obrisao tuđe naloge, <b>ne prevodi se</b>.` }),
        allow: (e) => holders.includes(e.user),
        step: (e, { now, had, ok, bad, did }) => {
          if (e.kind === "revoke") return { side: [adminsBox(now, "active"), tokens(had ? "compare" : "seen")], hl: ["Event::Revoke(user) => access.revoke(user)"], note: [had ? "spisak je promenjen, a dokaz u sesiji nije" : "spisak je isti", had ? "compare" : "active"], say: had ? `Ime ${code(e.user)} je skinuto sa spiska. Dokaz je izdat ranije i ostaje u ${code("sessions")}, kao ključ koji niko nije tražio nazad.` : `To ime nije na spisku, pa se ništa ne menja.` };
          const arm = e.kind === "purge" ? "Event::Purge(user) => match sessions.get(user)" : "Event::Delete(user, id) => match sessions.get(user)";
          const call = e.kind === "purge" ? "Some(token) => accounts.purge(token)" : "Some(token) => accounts.delete(token, *id)";
          return { side: [adminsBox(now), tokens(bad ? "compare" : "active")], hl: ok ? [arm, call] : [arm], note: [ok ? did : `sessions.get("${e.user}") = None`, bad ? "compare" : ok ? "active" : "seen"], say: bad ? `Dokaz postoji, i brisanje ga prima. Da je u međuvremenu pravo oduzeto, niko nije pitao.` : ok ? `U sesiji je dokaz, i on je još tačan.` : `Dokaza nema, pa nema šta da se prosledi. Ostaje samo grana ${code("None")}.` };
        },
        end: ({ now, wrong, left, refused }) => ({ side: [adminsBox(now), tokens()], hl: ["pub fn revoke(&mut self, user: &str)"], note: [written(left, refused), wrong ? "compare" : "found"], say: wrong ? `Zaboravljene provere više nema, ali je sa zastarelim dokazom izvršeno zahteva: ${code(wrong)}. Dokaz je trebalo da nestane kad i pravo.` : `Ishod je ispravan, jer posle opoziva niko nije koristio stari dokaz.` }),
      });
    },
    draw,
  };

  // ---------- 3. vezan dokaz ----------
  const tied = {
    id: "vezan", tab: "3. Vezan dokaz", name: "AdminToken<'a>", file: "tied_token", title: "Dokaz ne može da nadživi spisak iz kog je nastao", height: H, best: true,
    lead: "Isti dokaz, sa jednom razlikom: računa se kao pozajmica iz <code>Access</code>. Dok on postoji, spisak prava ne može da se menja.",
    pro: "Ni zaboravljena ni zastarela provera ne mogu da se prevedu", con: "Dokaz ne može da se sačuva za kasnije, pa se traži za svaki zahtev",
    article: [
      ["Šta je dodato", `
        <p>Tip je dobio trajanje: <code>AdminToken&lt;'a&gt;</code>. Metoda <code>admin(&amp;self, …) -&gt; Option&lt;AdminToken&lt;'_&gt;&gt;</code> tako kaže da rezultat pozajmljuje <code>Access</code>. Metoda <code>revoke</code> traži <code>&amp;mut self</code>, a uz živu pozajmicu to nije dozvoljeno.</p>`],
      ["Šta kaže prevodilac", `
        <p>Red koji uzme dokaz, opozove pravo, pa upotrebi dokaz, daje <b>E0502</b>, <i>cannot borrow <code>*access</code> as mutable because it is also borrowed as immutable</i>. Isti redovi se uz drugo rešenje prevode i brišu nalog. Oba slučaja su doktestovi.</p>`],
      ["Čemu PhantomData", `
        <p>Dokaz u sebi ne drži pokazivač na <code>Access</code>, a trajanje koje se nigde ne koristi prevodilac ne dozvoljava. <code>PhantomData&lt;&amp;'a Access&gt;</code> kaže „ponašaj se kao da držim ovu pozajmicu“, i ne zauzima ništa. Umesto njega može da stoji i prava pozajmica, kad dokazu treba nešto iz spiska.</p>`],
      ["Zašto ovde nema sesija", `
        <p>Pokušaj da se dokazi sačuvaju u mapi kao malopre zaustavi prvi opoziv: mapa bi držala pozajmicu, a <code>revoke</code> bi tražio izmenu. Zato se dokaz uzima u grani koja obrađuje zahtev i nestaje na njenom kraju. To je jedno traženje imena u spisku po zahtevu.</p>`],
      ["Šta dokaz ne kaže", `
        <p>Ne kaže <b>ko</b> je proveren, ni za <b>čije</b> naloge. Dokaz iz jedne kancelarije radi i nad nalozima druge, što pokazuje test <code>token_does_not_say_whose</code>. Kad je to važno, stavi ime ili broj kancelarije u privatno polje, a radnja neka ga uporedi. Druga mogućnost je da radnje budu metode samog dokaza, koji tada drži i <code>&amp;mut Accounts</code>.</p>`],
    ],
    frames: (input) => play(input, {
      start: (now) => ({ side: [adminsBox(now), ["token", "traži se za svaki zahtev", "ghost"]], hl: ["pub fn admin(&self, user: &str) -> Option<AdminToken<'_>>", "_access: PhantomData<&'a Access>"], note: ["dokaz pozajmljuje access, a revoke traži &mut access", "active"], say: `Znak ${code("'_")} u rezultatu vezuje dokaz za ${code("Access")}. Čuvanje dokaza preko opoziva se više <b>ne prevodi</b>: E0502.` }),
      allow: (e, now) => now.includes(e.user),
      step: (e, { now, ok, did }) => {
        if (e.kind === "revoke") return { side: [adminsBox(now, "active"), ["token", "nijedan ne postoji", "ghost"]], hl: ["pub fn revoke(&mut self, user: &str)", "Event::Revoke(user) => access.revoke(user)"], note: ["access.revoke(user): slobodno, jer nema živih dokaza", "active"], say: `${code("&mut self")} je dozvoljen samo zato što su svi raniji dokazi nestali sa svojim zahtevima. Nema šta da zastari.` };
        const purge = e.kind === "purge", arm = purge ? "Event::Purge(user) => match access.admin(user)" : "Event::Delete(user, id) => match access.admin(user)";
        return { side: [adminsBox(now, "active"), ["token", ok ? `AdminToken<'_>, pozajmljen iz access` : "None", ok ? "active" : "seen"]], hl: ok ? [arm, purge ? "Some(token) => accounts.purge(&token)" : "Some(token) => accounts.delete(&token, *id)"] : [arm], note: [ok ? did : `access.admin("${e.user}") = None`, ok ? "active" : "seen"], say: ok ? `Dokaz nastaje iz spiska koji važi sada, i nestaje na kraju ove grane.` : `Ime ${code(e.user)} sada nije na spisku. Bez dokaza se ${code(purge ? "purge" : "delete")} ne može ni pozvati.` };
      },
      end: ({ now, left, refused }) => ({ side: [adminsBox(now), ["token", "nijedan ne postoji", "ghost"]], hl: ["pub fn admin(&self, user: &str) -> Option<AdminToken<'_>>"], note: [written(left, refused), "found"], say: `Svaki zahtev je izvršen ili odbijen po spisku iz svog trenutka. Obrisano je samo ono što je administrator tražio dok je to bio.` }),
    }),
    draw,
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: dokaz vezan za spisak prava",
    verdict: () => `<p>Provera u grani može da se zaboravi, a dokaz koji se čuva može da zastari. Vezan dokaz ne dozvoljava ni jedno ni drugo, i oba slučaja hvata prevodilac. Test <code>every_day_of_four_events</code> ga poredi sa pravilom napisanim posebno, na svim nizovima od četiri događaja.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad pravo treba poneti dalje, u red poslova ili u drugu nit koja traje duže od zahteva. Pozajmica to ne dopušta. Tada ponesi ime korisnika i proveri ponovo, ili dokazu daj rok.</li>
      <li><b>Kad se dokazano ne menja.</b> Za „podešavanja su učitana“ je drugo rešenje jednostavnije: bez trajanja u potpisu i bez <code>PhantomData</code>.</li>
      <li><b>U malom programu.</b> Jedna opasna radnja sa jednim pozivom i <code>if</code> ispred nje čita se brže nego modul sa dva tipa.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta koje rešenje dopušta", `
        <table><thead><tr><th>greška</th><th>provera u grani</th><th>dokaz se čuva</th><th>vezan dokaz</th></tr></thead><tbody>
        <tr><td>radnja pozvana bez provere</td><td><b>da</b></td><td>E0061</td><td>E0061</td></tr>
        <tr><td>dokaz napravljen ručno</td><td>dokaza nema</td><td>E0451</td><td>E0451</td></tr>
        <tr><td>odluka upotrebljena posle opoziva</td><td>ne, dok je provera odmah ispred poziva</td><td><b>da</b></td><td>E0502</td></tr>
        <tr><td>dokaz iz pogrešne kancelarije</td><td>dokaza nema</td><td><b>da</b></td><td><b>da</b></td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>provera u grani</th><th>dokaz se čuva</th><th>vezan dokaz</th></tr></thead><tbody>
        <tr><td>nova radnja, izvoz svih naloga</td><td>još jedna grana u kojoj provera može da izostane</td><td>potpis traži dokaz, pa grana mora da ga nabavi</td><td>isto</td></tr>
        <tr><td>drugo pravo, urednik</td><td>još jedan spisak i nov <code>if</code> po radnji</td><td>nov tip <code>EditorToken</code>; zamena ta dva je E0308</td><td>isto</td></tr>
        <tr><td>u dnevnik upisati ko je obrisao</td><td>ime je pri ruci, ali niko ne tera da se upiše</td><td>ime u privatnom polju dokaza, uvek ono koje je provereno</td><td>isto</td></tr>
        <tr><td>opoziv važi odmah</td><td>već važi</td><td>brisanje i iz <code>sessions</code></td><td>već važi</td></tr>
        <tr><td>posao u pozadini, sat kasnije</td><td>nova provera kad posao krene</td><td>dokaz ide uz posao, i može da zastari</td><td>uz posao ide ime, pa nova provera</td></tr></tbody></table>`],
      ["Iz poznatih paketa", `
        <ul><li><b><a href="https://docs.rs/pyo3/latest/pyo3/marker/struct.Python.html" target="_blank" rel="noopener"><code>Python&lt;'py&gt;</code></a> iz paketa pyo3</b> je oznaka da nit drži GIL, bravu Python interpretera. Funkcije kojima ta brava treba primaju <code>py: Python</code> kao argument.</li>
        <li><b><a href="https://docs.rs/critical-section/latest/critical_section/struct.CriticalSection.html" target="_blank" rel="noopener"><code>CriticalSection&lt;'cs&gt;</code></a> iz paketa critical-section</b> kaže da se kod izvršava u kritičnoj sekciji. Pravljenje van predviđenog puta je <code>unsafe</code>.</li>
        <li><b><a href="https://doc.rust-lang.org/std/sync/struct.Condvar.html#method.wait" target="_blank" rel="noopener"><code>Condvar::wait</code></a></b> prima <code>MutexGuard</code>, a ne <code>Mutex</code>. Ko nema zaključanu bravu, ne može ni da pozove čekanje.</li></ul>
        <p>Prva dva opisa su iz dokumentacije, paketi nisu pokretani ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>delete(id, is_admin: bool)</code>.</b> Pozivalac može da napiše <code>true</code>. Podatak postoji, a dokaza nema.</li>
        <li><b>Potpisan token iz mreže, na primer JWT.</b> On putuje između programa i proverava se računanjem. Dokaz sa ove strane postoji samo dok se program prevodi i radi. Ta dva se nadovezuju: iz proverenog tokena sa mreže nastane <code>AdminToken</code>.</li>
        <li><b>Provera u jednom sloju ispred svih zahteva.</b> Dobra je i uz dokaz, i česta u veb okvirima. Sama ne štiti radnju koju neko pozove iz drugog dela programa.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const B = { access: { x: 16, y: 110, w: 176, h: 62 }, token: { x: 288, y: 110, w: 176, h: 62 }, fns: [0, 1, 2].map((i) => ({ x: 556, y: 24 + i * 84, w: 188, h: 62 })) };
  const roles = {
    label: "Provera, dokaz i radnje", height: 290,
    frames: () => [
      { on: 0, say: "<code>Access</code> zna ko ima pravo. Pitanje se postavlja samo ovde, u metodi <code>admin</code>." },
      { on: 1, say: "Kad je odgovor potvrdan, nastaje <code>AdminToken</code>. To je odgovor pretvoren u vrednost." },
      { on: 2, say: "Radnje ne poznaju <code>Access</code>. One traže dokaz, i time u potpisu piše šta im treba." },
      { on: 3, say: "Treću radnju dodaje neko drugi. Dovoljno je da u njoj pozove <code>delete</code>, i već mora odnekud da ima dokaz. Zato ga i sama traži." },
      { on: 4, say: "Prečica ne postoji: polje dokaza je privatno, pa van modula <code>auth</code> niko ne može da ga sastavi." },
    ],
    draw({ on }) {
      const m = [...box("access", B.access, "Access", { lines: ["admin(user)"], state: on === 0 ? "active" : "seen" })];
      if (on >= 1) m.push(...box("token", B.token, "AdminToken", { lines: ["privatno polje"], state: on === 1 ? "active" : on === 4 ? "found" : "seen" }), ...wire("w", B.access, B.token, { label: "pravi", state: on === 1 ? "active" : "idle" }));
      [["delete", "traži dokaz"], ["purge", "traži dokaz"], ["archive", "zove delete"]].forEach(([t, l], i) => {
        if (on < (i === 2 ? 3 : 2)) return;
        const state = on === (i === 2 ? 3 : 2) ? "active" : "seen";
        m.push(...box(`f${i}`, B.fns[i], t, { lines: [l], state }), ...wire(`fw${i}`, B.token, B.fns[i], { state }));
      });
      if (on === 4) m.push(...box("fake", { x: 226, y: 216, w: 300, h: 52 }, "AdminToken { _private: () }", { lines: ["E0451: polje je privatno"], state: "compare" }));
      return m;
    },
  };
  const T = (min) => 190 + min * 17.5;
  const LANES = [["čuva se", 30, "compare"], ["ima rok, 15 min", 15, "compare"], ["vezan za spisak", 8, "found"]];
  const expiry = {
    label: "Koliko dugo dokaz važi posle opoziva", height: 268,
    frames: () => [
      { on: -1, say: "Dokaz je izdat u 9:00, a pravo je oduzeto u 9:08. Desno od crte više ne bi smeo da važi." },
      { on: 0, say: "Dokaz koji se čuva ne zna za opoziv. Važi dok ga neko ne izbaci iz sesije." },
      { on: 1, say: "Dokaz sa rokom nosi vreme do kog važi, a radnja ga poredi sa trenutnim. Greška i dalje postoji, ali traje najviše do 9:15. Rok bira koliko dugo se zastarelo pravo trpi." },
      { on: 2, say: "Vezan dokaz mora da nestane <b>pre</b> opoziva, inače se program ne prevodi. Zauzvrat ne može da se ponese van zahteva." },
    ],
    draw({ on }) {
      const m = [0, 8, 15, 30].map((t) => mark.text(`t${t}`, T(t), 24, `9:${String(t).padStart(2, "0")}`, { size: 12, anchor: "middle" }));
      LANES.forEach(([t, until, bad], i) => {
        const y = 44 + i * 58;
        m.push(mark.text(`l${i}`, 16, y + 24, t, { size: 14 }), mark.cell(`g${i}`, T(0), y, T(8) - T(0) - 4, 38, "", { state: "dim" }), mark.cell(`h${i}`, T(8) + 4, y, T(30) - T(8) - 4, 38, "", { state: "dim" }));
        if (i > on) return;
        m.push(mark.cell(`v${i}`, T(0) + 4, y + 5, T(8) - T(0) - 12, 28, "važi", { size: 13, state: bad === "found" ? "found" : "seen" }));
        if (until > 8) m.push(mark.cell(`o${i}`, T(8) + 8, y + 5, T(until) - T(8) - 12, 28, until > 20 ? "zastareo, a i dalje radi" : "zastareo", { size: 13, state: "compare" }));
      });
      m.push(mark.link("revoke", T(8), 32, T(8), 226, { state: "active" }), mark.text("rt", T(8), 248, "opoziv", { size: 13, anchor: "middle" }));
      return m;
    },
  };

  const NAME = "[a-zčćžšđ]{2,8}";
  const parseEvent = (t) => {
    const s = t.trim().toLowerCase(), del = s.match(new RegExp(`^(${NAME}) bri[šs]e ([1-6])$`)), purge = s.match(new RegExp(`^(${NAME}) [čc]isti$`)), revoke = s.match(new RegExp(`^opoziv (${NAME})$`));
    if (revoke) return { kind: "revoke", user: revoke[1] };
    if (del) return { kind: "delete", user: del[1], id: Number(del[2]) };
    if (purge) return { kind: "purge", user: purge[1] };
    throw new Error(`„${t.trim()}“: događaj je oblika „ana briše 3“ (nalog od 1 do 6), „ana čisti“ ili „opoziv ana“.`);
  };
  LC.start({
    title: "Capability token", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Opasna radnja traži vrednost koju pravi samo provera. Kad je ta vrednost pozajmica iz spiska prava, ne može ni da zastari.",
    input: {
      fields: [{ id: "admins", label: "administratori", size: 12 }, { id: "events", label: "događaji", size: 48 }],
      presets: [
        { label: "Obe greške", values: { admins: "ana", events: "ana briše 3; ivo čisti; opoziv ana; ana briše 5" } },
        { label: "Zaboravljena provera", values: { admins: "ana", events: "ivo briše 1; ivo čisti; ana briše 6" } },
        { label: "Zastareo dokaz", values: { admins: "ana, mia", events: "mia čisti; opoziv mia; mia briše 1; ana briše 5" } },
        { label: "Sve po redu", values: { admins: "ana", events: "ana briše 3; ana čisti; ivo briše 5" } },
        { label: "Bez administratora", values: { admins: "", events: "ana čisti; opoziv ana; ana briše 1" } },
      ],
      parse({ admins, events }) {
        const who = [...new Set(admins.toLowerCase().split(",").map((a) => a.trim()).filter(Boolean))];
        for (const a of who) if (!new RegExp(`^${NAME}$`).test(a)) throw new Error(`„${a}“: ime ima od 2 do 8 slova.`);
        const all = events.split(";").filter((e) => e.trim()).map(parseEvent);
        if (who.length > 3) throw new Error("Za prikaz najviše tri administratora, odvojeno zarezom.");
        if (!all.length || all.length > 5) throw new Error("Za prikaz treba od 1 do 5 događaja, odvojeno sa ;");
        return { admins: who, events: all };
      },
      random(rnd) {
        const pick = (all) => all[Math.floor(rnd() * all.length)], names = ["ana", "ivo", "mia"];
        return { admins: names.filter(() => rnd() < 0.5), events: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => { const kind = pick(["delete", "delete", "purge", "revoke"]), user = pick(names); return kind === "delete" ? { kind, user, id: 1 + Math.floor(rnd() * 6) } : { kind, user }; }) };
      },
      // Napisano bez scena: za svaki zahtev se gleda šta je bilo pre njega.
      valid({ admins, events }, answer, { id }) {
        const gone = new Set(); let refused = 0;
        events.forEach((e, i) => {
          if (e.kind === "revoke") return;
          const listed = admins.includes(e.user), revoked = events.slice(0, i).some((x) => x.kind === "revoke" && x.user === e.user);
          const may = id === "dokaz" ? listed : (id === "provera" && e.kind === "purge") || (listed && !revoked);
          if (!may) refused++;
          else for (const x of e.kind === "purge" ? [2, 4] : [e.id]) gone.add(x);
        });
        const left = [1, 2, 3, 4, 5, 6].filter((x) => !gone.has(x));
        return answer === `ostalo: ${left.length ? left.join(", ") : "nema"}; odbijeno: ${refused}`;
      },
    },
    scenes: [task, first, kept, tied],
    compare,
    deep: {
      figures: { Struktura: roles, "Rešenje": expiry },
      article: [
        ["Problem", `
          <p>Funkcija koja briše, plaća ili objavljuje obično ima uslov koji se ne vidi u njenom potpisu: „zovi me samo ako je provereno“. Uslov živi u komentaru ili u glavi onoga ko ju je pisao. Svako novo mesto poziva je nova prilika da se zaboravi.</p>`],
        ["Rešenje", `
          <p>Uslov postaje tip. Provera vraća vrednost, a funkcija je traži. Preostaje pitanje koliko dugo ta vrednost sme da postoji. Slika poredi tri odgovora na istom danu, sa opozivom u 9:08. Srednji, dokaz sa rokom, proverava test <code>token_with_a_deadline</code>.</p>`],
        ["Analogija", `
          <p>Ključ od arhive koji se dobija na portirnici. Onaj ko čuva vrata arhive ne proverava ko je ko, dovoljan mu je ključ. Ako se ključ nosi kući, može da otvori vrata i posle otkaza. Zato neke portirnice traže da se vrati pri svakom izlasku.</p>`],
        ["Struktura", `
          <p>Tri uloge: ko proverava, šta provera proizvede, i ko to traži. Veza između prve i treće ne postoji, i to je korisno: radnje se mogu testirati i menjati bez spiska prava.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Radnja je opasna ili skupa, a poziva se sa više mesta.</li>
          <li>Uslov je jednom proveren i važi za ceo zahtev, pa ne treba ponavljati proveru u svakoj funkciji.</li>
          <li>Treba dokazati redosled: prvo priprema, pa rad.</li>
          <li><b>Ne:</b> kad uslov zavisi od samih argumenata, na primer „sme da briše samo svoj nalog“. Tada dokaz mora da nosi broj naloga, i poređenje ostaje u radu.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Napravi modul koji sadrži samo spisak prava i dokaz.</li>
          <li>Dokazu daj privatno polje, makar i <code>()</code>. Struktura bez ijednog polja, <code>pub struct AdminToken;</code>, može da se napravi svuda.</li>
          <li>Ne izvodi <code>Default</code>. <code>Clone</code> i <code>Copy</code> dodaj samo ako umnožavanje ne smeta.</li>
          <li>Provera vraća <code>Option</code> ili <code>Result</code>, nikad sam dokaz bez uslova.</li>
          <li>Radnje primaju <code>&amp;AdminToken</code>. Kad dokaz važi samo jednom, primaju ga po vrednosti, pa ga poziv potroši.</li>
          <li>Ako ono što je dokazano može da se promeni, dodaj trajanje vezano za izvor.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pretraga za <code>AdminToken</code> nalazi sve radnje koje traže pravo, i sva mesta na kojima se ono dobija.</li>
          <li><b>Za:</b> da bi se poverovalo u proveru, čita se samo modul <code>auth</code>.</li>
          <li><b>Protiv:</b> argument mora da prođe kroz svaku funkciju između provere i radnje.</li>
          <li><b>Protiv:</b> test radnje mora da napravi <code>Access</code> sa administratorom, da bi dobio dokaz.</li>
          <li><b>Protiv:</b> uz <code>RwLock&lt;Access&gt;</code> vezan dokaz drži bravu za čitanje, pa opoziv čeka da zahtev završi.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: na privatnom polju počiva i ovaj dokaz.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: tamo provereni tip nosi i podatak, na primer adresu. Ovde je provereno pravo, a podatka nema.</li>
          <li><a href="../typestate/index.html"><b>Typestate</b></a>: i tamo prevodilac brani pogrešan redosled, ali stanje je u tipu samog predmeta, a ne u posebnoj vrednosti.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard</b></a>: vrednost čije postojanje nešto znači, uz posao koji se obavi kad nestane.</li>
          <li><a href="../check_then_act/index.html"><b>Check and act under one lock</b></a>: isti razmak između provere i radnje, kad ga pravi druga nit.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/marker/struct.PhantomData.html" target="_blank" rel="noopener"><code>PhantomData</code></a>, <a href="https://doc.rust-lang.org/error_codes/E0451.html" target="_blank" rel="noopener">E0451</a>, <a href="https://doc.rust-lang.org/error_codes/E0061.html" target="_blank" rel="noopener">E0061</a> i <a href="https://doc.rust-lang.org/error_codes/E0502.html" target="_blank" rel="noopener">E0502</a>.</p>`],
      ],
    },
  });
})();
