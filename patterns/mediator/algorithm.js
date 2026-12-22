// Mediator (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const AWAY = 0, WAIT = 1, LAND = 2, WORD = ["u vazduhu", "čeka", "na pisti"];
  const split = (e) => { const [name, what] = e.split(" "); return { name, what }; };
  const list = (names, st, v) => names.filter((_, i) => st[i] === v);

  /**
   * Stanje posle svakog događaja. Bez `peers` odlučuje kula (src/tower.rs); sa njima svaki avion
   * pita samo one koje poznaje (src/direct.rs). `kind`: land, wait, next, free ili none.
   */
  const play = ({ names, events }, peers) => {
    let st = names.map(() => AWAY), queue = [], most = 0;
    const out = [{ st, queue, most }];
    events.forEach((e, k) => {
      const { name, what } = split(e), me = names.indexOf(name), before = st; st = [...st];
      let kind = "none", next = null;
      if (what === "traži" && before[me] === AWAY) {
        const busy = peers ? peers[me].some((p) => before[p] === LAND) : before.includes(LAND);
        st[me] = busy ? WAIT : LAND; kind = busy ? "wait" : "land"; if (busy) queue = [...queue, me];
      } else if (what === "gotov" && before[me] === LAND) {
        st[me] = AWAY; next = queue.find((p) => !peers || peers[me].includes(p)) ?? null; kind = next == null ? "free" : "next";
        if (next != null) { st[next] = LAND; queue = queue.filter((p) => p !== next); }
      }
      most = Math.max(most, st.filter((s) => s === LAND).length);
      out.push({ st, queue, most, kind, me, next, what, e, k, before });
    });
    return out;
  };
  /** Ko koga poznaje kad pri dolasku samo novi upozna stare. */
  const known = (n) => Array.from({ length: n }, (_, i) => Array.from({ length: i }, (_, j) => j));
  const result = (names, s) => `pista: ${list(names, s.st, LAND).join(" i ")}; čeka: ${list(names, s.st, WAIT).join(" i ")}; najviše ${s.most}`;
  const and = (a) => (a.length ? a.join(", ") : "niko");

  // Avioni stoje u krugu. Bez posrednika su strelice među njima, a sa kulom idu samo ka sredini.
  const CX = 268, CY = 184;
  const spot = (i, n) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return { x: CX - 48 + Math.cos(a) * 192, y: CY - 22 + Math.sin(a) * 112, w: 96, h: 44 }; };
  const look = (s, i, crash) => (s === LAND ? (crash ? "compare" : "found") : s === WAIT ? "active" : "idle");
  const planes = (m, names, st, n = names.length) => { const crash = st.filter((s) => s === LAND).length > 1; names.forEach((t, i) => m.push(...box(`p${i}`, spot(i, n), t, { lines: [WORD[st[i]]], state: look(st[i], i, crash) }))); };
  const P = { x: 536, w: 204 };
  const runway = (m, names, s, ask) => {
    const on = list(names, s.st, LAND), crash = on.length > 1;
    m.push(...box("run", { ...P, y: 48, h: 56 }, "pista", { lines: [on.length ? on.join(", ") : "slobodna"], state: crash ? "compare" : on.length ? "found" : "idle" }));
    m.push(...box("que", { ...P, y: 120, h: 56 }, "čekaju", { lines: [and(s.queue.map((i) => names[i]))], state: s.queue.length ? "active" : "idle" }));
    m.push(mark.text("most", P.x, 206, `najviše odjednom: ${s.most}`, { size: 13, cls: "strong" }));
    if (ask) m.push(mark.text("links", P.x, 234, ask, { size: 13 }));
  };
  const title = (m, t) => m.push(mark.text("ev", 24, 28, t, { size: 14, cls: "strong" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Više aviona, jedna pista", height: 340,
    lead: "Avion traži pistu, sleti i javi da je gotov. Na pisti sme da bude samo jedan, a kad se oslobodi, dobija je onaj ko najduže čeka. Pravilo je prosto, ali se tiče svih aviona odjednom.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz su imena aviona, redom kojim su stigli u oblast, i spisak događaja. <code>Roda traži</code> znači da avion želi da sleti: ako je pista slobodna, zauzima je, inače čeka. <code>Roda gotov</code> znači da je oslobodio pistu. Događaj koji nema smisla, na primer „gotov“ od aviona koji nije na pisti, ne menja ništa.</p>
        <p>Izlaz je ko je na kraju na pisti, ko čeka, i koliko je najviše aviona bilo na pisti u isto vreme. Poslednji broj mora da bude najviše 1.</p>`],
      ["Zašto ovo nije sitnica", `
        <p>Nijedan avion ne može sam da utvrdi da li je pista slobodna. Taj podatak je u stanju <b>svih ostalih</b>. Isto važi i pri odlasku: ko je sledeći zavisi od toga ko čeka i koliko dugo.</p>
        <p>Znači neko mora da zna za sve. Pitanje je samo da li je to svako, ili jedan.</p>`],
      ["Koliko je to veza", `
        <p>Ako svako pita svakoga, za n aviona treba n · (n − 1) veza, jer svaki mora da zna za sve ostale. Za 3 aviona to je 6, za 4 je 12, za 5 je 20, a za 20 aviona 380. Svaka od njih mora da se uspostavi kad avion stigne i da se ukloni kad ode.</p>`],
    ],
    frames(input) {
      const { names, events } = input, st = play(input), n = names.length, f = [{ k: 0, say: `Aviona u oblasti: ${n}. Svi su u vazduhu, a pista je slobodna.` }];
      st.slice(1).forEach((s, i) => { const me = names[s.me]; f.push({ k: i + 1, say: {
        land: `${code(s.e)}: pista je slobodna, pa ${me} sleće.`, wait: `${code(s.e)}: na pisti je ${and(list(names, s.st, LAND))}, pa ${me} čeka.`,
        next: `${code(s.e)}: pista je slobodna i odmah je dobija ${names[s.next]}, jer čeka najduže.`, free: `${code(s.e)}: pista je slobodna, a niko ne čeka.`,
        none: `${code(s.e)}: ${s.what === "traži" ? "zahtev je već podnet, pa se ništa ne menja." : "taj avion nije na pisti, pa se ništa ne menja."}` }[s.kind] }); });
      f.push({ k: events.length, mesh: n, say: `Ko mora da zna za koga? Ako svaki avion sam proverava pistu, mora da pita sve ostale. Veza je ${code(n)} · ${code(n - 1)} = ${code(n * (n - 1))}.` });
      f.push({ k: events.length, mesh: n + 1, answer: result(names, st.at(-1)), say: `Jedan nov avion traži još ${code(2 * n)} veza, i to u <b>oba smera</b>: on mora da upozna sve, a svi moraju da upoznaju njega. Ukupno ih je ${code(n * (n + 1))}. Tražimo oblik u kome nov avion znači jednu vezu.` });
      return f;
    },
    draw(f, input) {
      const { names, events } = input, s = play(input)[f.k], m = [], n = f.mesh ?? names.length;
      if (f.mesh) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) m.push(...wire(`m${a}_${b}`, spot(a, n), spot(b, n), { shift: 7, state: n > names.length && (a === n - 1 || b === n - 1) ? "compare" : "idle" }));
      planes(m, names, s.st, n);
      if (n > names.length) m.push(...box(`p${n - 1}`, spot(n - 1, n), "nov", { lines: ["tek stiže"], state: "compare" }));
      title(m, f.mesh ? "svako pita svakoga" : f.k ? `${f.k}. ${events[f.k - 1]}` : "početak");
      runway(m, names, s, f.mesh ? `veza: ${n} · ${n - 1} = ${n * (n - 1)}` : "");
      return m;
    },
  };

  // ---------- 1. svako pita svakoga ----------
  const direct = {
    id: "direktno", tab: "1. Bez obrasca", name: "Svako pita svakoga", file: "direct", title: "Avion pamti koga treba da pita", height: 340,
    time: "O(n) po događaju", space: "O(n²)",
    lead: "Svaki avion ima spisak poznatih. Kad stigne nov, upozna sve koji su već tu. Deluje potpuno, ali je to samo pola posla: oni koji su već bili tu o novom ne znaju ništa.",
    pro: "Nema posebnog objekta koji sve vodi; za dva aviona je potpuno u redu", con: "n · (n − 1) veza; jedna zaboravljena daje dva aviona na pisti, bez ikakve greške u programu",
    article: [
      ["Zašto se ovako počinje", `
        <p>Sa dva aviona ovo je prirodno: svako ima jednog poznanika i pita ga. Funkcija <code>join</code> je napisana tada, a greška se ne vidi dok se zahtevi ne preklope. Ako svako sleti i oslobodi pistu pre nego što se javi sledeći, sve radi; to pokazuje primer „Slučajno tačno“.</p>`],
      ["Gde tačno pukne", `
        <p><code>(0..planes.len()).collect()</code> novom avionu da sve starije. Stariji ne dobiju novog, jer za to treba proći kroz njih i svakom dopuniti spisak. Zato prvi avion ima <b>prazan</b> spisak. Kad on traži pistu, nema koga da pita, <code>any</code> nad praznim spiskom je netačno, i on sleti bez obzira na to ko je dole.</p>`],
      ["Ista rupa važi i pri odlasku", `
        <p>Avion koji oslobodi pistu prepušta je nekome sa <b>svog</b> spiska. Ako onaj ko čeka nije na njemu, ostaje da čeka zauvek, uz praznu pistu. Jedna zaboravljena veza tako daje dve različite greške, koje izgledaju kao da nemaju ništa zajedničko.</p>`],
      ["Da li popravka pomaže", `
        <p>Pomaže: kad postoji svih n · (n − 1) veza, rezultat je tačan. Test u <code>lib.rs</code> to potvrđuje na svim nizovima od pet događaja. Isti test uklanja po jednu vezu, i za svaku nađe bar jedan niz događaja sa pogrešnim ishodom. Nijedna dakle nije suvišna, a o svakoj neko mora da misli pri svakom dolasku i odlasku.</p>`],
      ["Složenost", `<p>Svaki događaj pita najviše n − 1 poznatih. Memorija je zbir svih spiskova, što za potpun graf raste sa kvadratom broja aviona.</p>`],
    ],
    frames(input) {
      const { names, events } = input, peers = known(names.length), st = play(input, peers), ok = play(input), f = [];
      names.forEach((t, i) => f.push({ k: 0, joined: i + 1, hl: ["let peers = (0..planes.len()).collect();"], say: i ? `${t} stiže i upoznaje sve koji su već tu: ${and(peers[i].map((j) => names[j]))}. ${i === 1 ? `${names[0]} o tome ne saznaje ništa.` : "Njima se opet ništa ne javlja."}` : `${t} stiže prvi. Nema koga da upozna, pa mu je spisak prazan.` }));
      st.slice(1).forEach((s, i) => {
        const me = names[s.me], asked = peers[s.me].map((j) => names[j]), crash = list(names, s.st, LAND), was = list(names, s.before, LAND);
        f.push({ k: i + 1, hl: [{ land: "false => State::Landing,", wait: "true => State::Waiting,", next: "planes[next].state = State::Landing;", free: ".filter(|&p| planes[p].state == State::Waiting)", none: s.what === "traži" ? "if planes[me].state != State::Away {" : "if planes[me].state != State::Landing {" }[s.kind]], say: {
          land: crash.length > 1 ? `${me} ${asked.length ? `pita samo: ${and(asked)}` : "nema koga da pita"}. Za avion ${was[0]} ne zna, pa sleće. <b>Na pisti su ${crash.length} aviona.</b>` : `${me} ${asked.length ? `pita: ${and(asked)}. Niko od njih nije na pisti` : "nema koga da pita"}, pa sleće.`,
          wait: `${me} pita: ${and(asked)}. Pista je zauzeta, pa čeka.`,
          next: `${me} je gotov i od poznatih bira ko najduže čeka: ${names[s.next]}.${crash.length > 1 ? ` Na pisti je i dalje još neko, koga ${me} ${s.st.some((x, j) => x === LAND && j !== s.next && peers[s.me].includes(j)) ? "poznaje, ali ga pri predaji ne proverava" : "ne poznaje"}.` : ""}`,
          free: `${me} je gotov. ${s.queue.length && !s.st.includes(LAND) ? `<b>Pista je prazna, a ${and(s.queue.map((j) => names[j]))} čeka</b>: ${me} ga nema na spisku.` : "Među poznatima niko ne čeka."}`,
          none: `${code(s.e)} ne menja ništa.` }[s.kind] });
      });
      const a = result(names, st.at(-1)), b = result(names, ok.at(-1)), n = names.length;
      f.push({ k: events.length, end: true, answer: a, hl: ["pub peers: Vec<usize>,"], say: a === b ? `Ishod je ovog puta tačan. Ali narandžaste veze i dalje ne postoje: nedostaje ih ${code(n * (n - 1) / 2)}, i drugi redosled događaja bi to pokazao.`
        : `Narandžaste veze je trebalo dodati pri dolasku, a nije ih dodao niko: ${code(n * (n - 1) / 2)} od ${code(n * (n - 1))}. Treba: ${list(names, ok.at(-1).st, LAND)[0] ? `na pisti ${list(names, ok.at(-1).st, LAND)[0]}` : "prazna pista"}, čeka ${and(list(names, ok.at(-1).st, WAIT))}.` });
      return f;
    },
    draw(f, input) {
      const { names, events } = input, peers = known(names.length), s = play(input, peers)[f.k], m = [], n = names.length, shown = f.joined ?? n;
      for (let a = 0; a < shown; a++) for (const b of peers[a]) {
        m.push(...wire(`k${a}_${b}`, spot(a, n), spot(b, n), { shift: 7, state: f.joined ? (a === shown - 1 ? "active" : "idle") : s.me === a && !f.end && s.kind !== "none" ? "active" : "idle" }));
        if (f.end) m.push(...wire(`k${b}_${a}`, spot(b, n), spot(a, n), { shift: 7, state: "compare" }));
      }
      planes(m, names.slice(0, shown), s.st, n);
      title(m, f.end ? "kraj" : f.joined ? `stiže ${names[shown - 1]}` : `${f.k}. ${events[f.k - 1]}`);
      const count = peers.slice(0, shown).flat().length;
      runway(m, names, s, f.end ? `veza: ${count} od ${n * (n - 1)}` : `veza: ${count}`);
      m.push(mark.text("leg", P.x, 262, "strelica: zna za njega", { size: 12 }));
      return m;
    },
  };

  // ---------- 2. kula ----------
  const T = { x: CX - 56, y: CY - 26, w: 112, h: 52 };
  const tower = {
    id: "kula", tab: "2. Mediator", name: "Kula kao posrednik", file: "tower", title: "Svi pričaju samo sa kulom", height: 340,
    time: "O(1) po događaju", space: "O(n)",
    lead: "Pravilo o pisti seli se u jedan objekat. Avion kaže kuli šta želi, a kula odlučuje i javlja kome treba. Mreža svih sa svima postaje zvezda sa kulom u sredini.",
    pro: "n veza umesto n · (n − 1); avion odgovor ima čim se poziv završi", con: "Uzajamne veze u Rustu traže Rc, Weak i Cell; kula vremenom skupi sva pravila",
    article: [
      ["Ideja", `
        <p>Avioni su učesnici (<i>Colleague</i>), a kula je posrednik (<i>Mediator</i>). Učesnik ne pita nikoga i ne odlučuje ni o čemu; samo javi šta se desilo. Kula ima dva podatka koja pre toga nisu imala gde da stoje: da li je pista zauzeta, i red onih koji čekaju.</p>
        <p>Uporedi sa prvim rešenjem: tamo „pista je zauzeta“ ne piše nigde, nego se svaki put <i>zaključuje</i> pitanjem. Ovde to piše, na jednom mestu.</p>`],
      ["Zašto na pisti ne mogu biti dva", `
        <p>Avion postaje <code>Landing</code> samo na dva mesta, oba u kuli. U <code>on_request</code> to se dešava kad je <code>busy</code> bilo netačno, dakle pista je bila prazna. U <code>on_done</code> se dešava odmah pošto je prethodni avion otišao. Dok je neko na pisti, <code>busy</code> je tačno. Zato ih nikad nije više od jednog, bez obzira na redosled događaja.</p>`],
      ["Zamke", `
        <ul><li><b>Krug od <code>Rc</code>.</b> Kula u redu drži avione. Kad bi i avion držao kulu kroz <code>Rc</code>, avion koji čeka i kula bi držali jedno drugo i nikad ne bi bili oslobođeni. Zato avion ima <code>Weak</code>.</li>
        <li><b>Poziv nazad dok je pozajmica otvorena.</b> Ako kula pozove avion dok drži <code>queue.borrow_mut()</code>, a avion odmah zatraži nešto od kule, drugi <code>borrow_mut</code> obara program. Zato se sledeći prvo izvadi iz reda, pa mu se tek onda javlja. Figura u tabu „Dublje“ pokazuje oba slučaja.</li>
        <li><b>Kula koja zna sve.</b> Pravila koja se tiču jednog aviona, kao količina goriva, ostaju u avionu. U kulu ide samo ono što se tiče više njih.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>Cell&lt;State&gt;</code> dozvoljava izmenu kroz deljenu referencu, jer se vrednost samo kopira. Za red to ne ide, pa je u <code>RefCell</code>. <code>busy.replace(true)</code> u jednom koraku upiše novu i vrati staru vrednost.</p>
        <p>U knjizi je <i>Mediator</i> interfejs. Ovde je odmah konkretna <code>Tower</code>, jer postoji samo jedna vrsta kule. Trait se uvodi kad se pojavi druga, na primer lažna kula u testu aviona.</p>`],
      ["Složenost", `<p>Svaki događaj je jedna provera i najviše jedno premeštanje u redu. Memorija je jedna veza po avionu i red.</p>`],
    ],
    frames(input) {
      const { names, events } = input, st = play(input), f = [{ k: 0, hl: ["tower: Rc::downgrade(self),"], say: `Svaki avion pri dolasku dobija jednu vezu, ka kuli. Veza je ukupno ${code(names.length)}, a nijedan avion ne zna za drugi.` }];
      st.slice(1).forEach((s, i) => {
        const me = names[s.me], ask = s.what === "traži";
        f.push({ k: i, ev: i + 1, up: s.me, hl: [ask ? "tower.on_request(self);" : "tower.on_done(self);"], say: ask ? `${me} traži pistu. ${i ? "Pita samo kulu." : "Ne pita druge avione i ne gleda ko je na pisti; to je posao kule."}` : `${me} javlja da je gotov. Ko je sledeći, ne zna i ne mora da zna.` });
        f.push({ k: i + 1, ev: i + 1, down: s.kind === "next" ? s.next : s.kind === "free" || s.kind === "none" ? null : s.me, hl: [{ land: "plane.state.set(State::Landing);", wait: "self.queue.borrow_mut().push_back(Rc::clone(plane));", next: "Some(next) => next.state.set(State::Landing),", free: "None => self.busy.set(false),", none: ask ? "if plane.state.get() != State::Away {" : "if plane.state.get() != State::Landing {" }[s.kind]], say: {
          land: `Pista je bila slobodna. Kula je zauzima i ${me} sleće.`, wait: `Pista je zauzeta, pa ${me} ide u red. Broj onih ispred njega: ${s.queue.length - 1}.`,
          next: `Kula uzima prvog iz reda i javlja mu: ${names[s.next]} sleće. Pista ostaje zauzeta, pa niko ne može da uskoči između.`, free: `Red je prazan, pa kula upisuje da je pista slobodna.`, none: `Kula vidi da ${me} ${ask ? "već čeka ili je na pisti" : "nije na pisti"}, i ne menja ništa.` }[s.kind] });
      });
      const a = result(names, st.at(-1)), wrong = play(input, known(names.length)).at(-1).most;
      f.push({ k: events.length, ev: events.length, end: true, answer: a, hl: ["pub struct Tower {"], say: `Najviše odjednom na pisti: ${code(st.at(-1).most)}.${wrong > 1 ? ` Bez kule ih je za iste događaje bilo ${code(wrong)}.` : ""} Nov avion je nova strelica ka sredini; postojeći se ne diraju.` });
      return f;
    },
    draw(f, input) {
      const { names, events } = input, s = play(input)[f.k], m = [], n = names.length;
      names.forEach((_, i) => {
        m.push(...wire(`u${i}`, spot(i, n), T, { shift: 7, state: f.up === i ? "active" : "idle" }));
        if (f.down === i) m.push(...wire(`d${i}`, T, spot(i, n), { shift: 7, state: "active" }));
      });
      planes(m, names, s.st);
      m.push(...box("tower", T, "Tower", { lines: [s.st.includes(LAND) ? "busy: true" : "busy: false"], state: f.k === 0 && f.up == null ? "active" : f.up != null || f.down != null ? "active" : "seen" }));
      title(m, f.end ? "kraj" : f.ev ? `${f.ev}. ${events[f.ev - 1]}` : "početak");
      runway(m, names, s, `veza: ${n}`);
      return m;
    },
  };

  // ---------- 3. poruke ----------
  const py = (i) => 48 + i * 56, my = (i) => 52 + i * 33;
  const messages = {
    id: "poruke", tab: "3. Poruke i jedna petlja", name: "Poruke kroz kanal", file: "messages", title: "Avioni šalju poruke, kula ih čita redom", height: 340,
    time: "O(n) po poruci", space: "O(n + m)", best: true,
    lead: "Kula ostaje posrednik, ali je niko više ne poziva. Avioni ubacuju poruke u kanal, a kula ih obrađuje jednu po jednu i sama drži celo stanje. Uzajamnih veza nema, pa nema ni Rc, Weak i RefCell.",
    pro: "Celo stanje ima jednog vlasnika; poruke mogu da stižu i iz drugih niti; spisak poruka je gotov zapis događaja", con: "Odgovor ne stiže u istom pozivu; poruke se gomilaju ako petlja ne stiže",
    article: [
      ["Šta se promenilo", `
        <p>U drugom rešenju avion poziva kulu, a kula usred tog poziva menja avion. Zato oboje moraju da se menjaju kroz deljene reference. Ovde poziva nema. Avion ima samo <code>Sender</code>, kraj kanala u koji govori, i posle slanja ide dalje svojim poslom.</p>
        <p>Kula je običan vlasnik dva polja i ima jednu metodu, <code>handle(&amp;mut self, message)</code>. Celo pravilo o pisti je jedan <code>match</code>.</p>`],
      ["Zašto je pravilo sigurno", `
        <p><code>runway</code> je <code>Option&lt;usize&gt;</code>, pa dva aviona na pisti ne mogu ni da se <b>zapišu</b>. U prethodnom rešenju to je bila posledica pažljivog koda, a ovde je posledica tipa.</p>
        <p>Poruke se obrađuju strogo jedna za drugom. Nijedna ne vidi stanje na pola izmene, ni kad ih šalje više niti odjednom. Test <code>messages_from_threads</code> šalje zahteve iz četiri niti: jedan dobija pistu, tri čekaju.</p>`],
      ["Zamke", `
        <ul><li><b>Petlja koja se ne završava.</b> <code>for message in inbox</code> čeka dok postoji iko ko ume da šalje. U <code>run</code> se zato gase i avioni i početni <code>sender</code>. Zaboravljen jedan <code>drop</code> znači program koji visi.</li>
        <li><b>Odgovor kasni.</b> Kad <code>request()</code> vrati, odluka još nije doneta. Avionu koji mora da čeka odgovor treba kanal i u drugom smeru.</li>
        <li><b>Neograničen red.</b> <code>channel()</code> prima poruke bez granice. <code>sync_channel(n)</code> zaustavlja pošiljaoca kad ih se nakupi n.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Ime <code>mpsc</code> znači više pošiljalaca, jedan primalac. <code>Sender</code> se kopira sa <code>clone()</code>, a <code>Receiver</code> ne može, pa je i tipom obezbeđeno da petlja bude jedna.</p>
        <p>Avion se u porukama navodi brojem, a ne referencom. Broj sme da ode u drugu nit i ne drži ništa pozajmljeno.</p>`],
      ["Složenost", `<p>Poruka je jedna grana u <code>match</code>; pri čekanju se red pregleda da bi se odbio ponovljen zahtev, pa najviše n koraka. U kanalu stoji najviše m neobrađenih poruka.</p>`],
    ],
    frames(input) {
      const { names, events } = input, st = play(input);
      const f = [{ k: 0, sent: 0, hl: ["let (sender, inbox) = channel();"], say: `Kanal ima dva kraja. ${code("inbox")} drži kula, a svaki avion dobija svoj primerak drugog kraja.` },
        { k: 0, sent: events.length, hl: ["let _ = self.tower.send(Message::Request(self.id));"], say: `Avioni šalju svoje poruke i odmah nastavljaju. U kanalu ih je ${code(events.length)}, redom kojim su poslate. Kula još nije uradila ništa.` }];
      st.slice(1).forEach((s, i) => {
        const me = names[s.me];
        f.push({ k: i + 1, sent: events.length, hl: [{ land: "Message::Request(id) if self.runway.is_none() => {", wait: "self.queue.push_back(id);", next: "self.runway = self.queue.pop_front();", free: "self.runway = self.queue.pop_front();", none: s.what === "traži" ? "let known = self.runway == Some(id);" : "Message::Done(_) => {}" }[s.kind]], say: {
          land: `${i ? "" : "Petlja uzima prvu poruku. "}${code(`Request(${me})`)}: ${code("runway")} je ${code("None")}, pa pistu dobija ${me}.`, wait: `${code(`Request(${me})`)}: pista je zauzeta, ${me} ide na kraj reda.`,
          next: `${code(`Done(${me})`)}: ${code("pop_front")} u jednom koraku oslobađa pistu i daje je sledećem, ${names[s.next]}.`, free: `${code(`Done(${me})`)}: red je prazan, ${code("pop_front")} vraća ${code("None")}, a to je slobodna pista.`,
          none: `${code(`${s.what === "traži" ? "Request" : "Done"}(${me})`)} u ovom trenutku nema smisla, i poruka se samo odbaci.` }[s.kind] });
      });
      const a = result(names, st.at(-1));
      f.push({ k: events.length, sent: events.length, end: true, answer: a, hl: ["for message in inbox {"], say: `Kanal je prazan i zatvoren, pa se petlja završava. Ishod je isti kao kod kule koja se poziva, a stanje je sve vreme imalo jednog vlasnika.` });
      f.push({ k: events.length, sent: events.length, end: true, extra: true, answer: a, hl: ["tower: sender.clone(),"], say: `Nov avion je još jedan ${code("sender.clone()")}. Kula se ne menja, a ostali avioni ni ne saznaju.` });
      return f;
    },
    draw(f, input) {
      const { names, events } = input, s = play(input)[f.k], m = [], IN = { x: 190, y: 42, w: 156, h: 282 }, TW = { x: 412, y: 42, w: 326, h: 206 };
      m.push(mark.text("pl", 24, 30, "avioni", { cls: "label", size: 14 }), mark.text("il", IN.x, 30, "inbox", { cls: "label", size: 14 }), mark.text("tl", TW.x, 30, "Tower", { cls: "label", size: 14 }));
      m.push(mark.cell("in", IN.x, IN.y, IN.w, IN.h, "", { state: "idle" }), mark.cell("tw", TW.x, TW.y, TW.w, TW.h, "", { state: "idle" }));
      [...names, ...(f.extra ? ["nov"] : [])].forEach((t, i) => {
        m.push(mark.cell(`p${i}`, 24, py(i), 108, 40, t, { size: 14, state: i === names.length ? "found" : f.k === 0 && f.sent ? "active" : "idle" }));
        m.push(mark.link(`s${i}`, 134, py(i) + 20, IN.x - 3, py(i) + 20, { arrow: true, state: (f.k === 0 && f.sent) || i === names.length ? "active" : "idle" }));
      });
      if (f.sent) events.forEach((e, i) => { const { name, what } = split(e); m.push(mark.cell(`e${i}`, IN.x + 8, my(i), IN.w - 16, 28, `${what === "traži" ? "Request" : "Done"}(${name})`, { size: 12, state: i < f.k - 1 || (f.end && i < f.k) ? "dim" : i === f.k - 1 ? "active" : "idle" })); });
      const live = f.k > 0 && !f.end, y = live ? my(f.k - 1) + 14 : 130;
      m.push(mark.link("take", IN.x + IN.w + 3, y, TW.x - 3, Math.min(y, 236), { arrow: true, state: live ? "active" : "idle" }));
      const on = s.st.indexOf(LAND);
      m.push(...box("run", { x: 426, y: 60, w: 298, h: 60 }, "runway", { lines: [on < 0 ? "None" : `Some(${names[on]})`], state: on < 0 ? "idle" : "found" }));
      m.push(mark.text("ql", 426, 156, s.queue.length ? "queue" : "queue: prazan", { cls: "label", size: 14 }));
      s.queue.forEach((p, i) => m.push(mark.cell(`q${p}`, 426 + i * 100, 170, 92, 38, names[p], { size: 14, state: s.kind === "wait" && s.me === p && live ? "active" : "seen" })));
      m.push(mark.text("most", 412, 284, `najviše odjednom: ${s.most}`, { size: 13, cls: "strong" }), mark.text("links", 412, 310, `pošiljalaca: ${names.length + (f.extra ? 1 : 0)}, petlja: 1`, { size: 13 }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: poruke i jedna petlja",
    verdict: () => `<p>Bez posrednika je rešenje tačno samo dok postoji baš svaka veza, a jedna zaboravljena daje dva aviona na pisti. Kula koja se poziva i kula koja čita poruke donose iste odluke. U Rustu prednost ima druga: stanje ima jednog vlasnika, pa nema <code>Rc</code>, <code>Weak</code> ni <code>RefCell</code>, i nema poziva nazad koji bi mogao da obori program.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad onaj ko pita mora odmah da zna odgovor. Posle slanja poruke odluka još nije doneta, pa treba i povratni kanal. Tada je običan poziv kule prostiji.</li>
      <li><b>Najkraći oblik:</b> ako je sve u jednoj niti i ima jednog vlasnika, dovoljno je pozvati <code>tower.handle(…)</code> bez kanala. <code>Tower</code> iz trećeg rešenja to dozvoljava bez izmene.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>svako pita svakoga</th><th>kula se poziva</th><th>poruke</th></tr></thead><tbody>
        <tr><td>stiže nov avion</td><td>veze u oba smera, sa svima</td><td>jedna veza</td><td>jedan <code>clone()</code></td></tr>
        <tr><td>avion napušta oblast</td><td>brisanje iz svakog spiska</td><td>izbacivanje iz reda, ako čeka</td><td>nova poruka i grana u <code>match</code></td></tr>
        <tr><td>druga pista</td><td>provera u svakom avionu broji zauzete</td><td><code>busy</code> postaje broj, izmena samo u kuli</td><td><code>runway</code> postaje spisak, izmena samo u kuli</td></tr>
        <tr><td>prednost za avion sa malo goriva</td><td>svako mora da zna tuđe gorivo</td><td>drugačiji red u kuli</td><td>drugačiji red i podatak u poruci</td></tr>
        <tr><td>avioni rade u svojim nitima</td><td>zaključavanje svih odjednom</td><td><code>Arc</code> i <code>Mutex</code> umesto <code>Rc</code> i <code>RefCell</code></td><td>ništa, kanal to već ume</td></tr>
        <tr><td>zapis svega što se desilo</td><td>u svakom avionu</td><td>red u svakoj metodi kule</td><td>jedan red, na početku <code>handle</code></td></tr></tbody></table>`],
      ["Gde se ovo sreće", `
        <p><code>std::sync::mpsc</code> je kanal korišćen na ovoj stranici. Oblik „stanje ima jedan vlasnik, a ostali mu šalju poruke“ se često zove <i>actor</i>, i uobičajen je u programima nad paketom <code>tokio</code>, gde petlja radi kao poseban zadatak.</p>
        <p>U grafičkim programima isto radi način poznat kao Elm arhitektura: dugmad i polja ne menjaju jedno drugo, nego šalju poruku, a jedna funkcija <code>update</code> menja stanje. Paket <code>iced</code> je napravljen tako. Klasičan primer iz knjige, prozor čija polja utiču jedno na drugo, u Rustu se po pravilu piše baš u tom obliku.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Popravljeno prvo rešenje,</b> sa vezama u oba smera. Tačno je, i test ga proverava, ali ne menja ništa u broju veza.</li>
        <li><b>Zajednička promenljiva „pista je zauzeta“</b> koju svi vide. To je pola posrednika: zna da li je zauzeto, a ne zna ko je sledeći.</li>
        <li><b>Povratni kanal</b> za odgovor svakom avionu. Potreban je u stvarnom programu, a ovde bi sakrio ideju.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { a: { x: 24, y: 30, w: 150, h: 58 }, b: { x: 24, y: 176, w: 150, h: 58 }, med: { x: 300, y: 98, w: 170, h: 68 }, st: { x: 586, y: 98, w: 150, h: 68 } };
  const structure = {
    label: "Uloge u obrascu Mediator", height: 260,
    frames: () => [
      { on: ["a", "med"], w: "a", say: "<b>Colleague</b> javlja posredniku šta se desilo: „tražim pistu“, „gotov sam“. Ne kaže kome to treba." },
      { on: ["med", "st"], w: "s", say: "<b>Mediator</b> drži ono što je zajedničko: pistu i red. Pravilo koje povezuje učesnike je samo ovde." },
      { on: ["med", "b"], w: "b", say: "Posle odluke javlja se <b>onome koga se tiče</b>, a to često nije onaj ko je poslao poruku. Roda kaže „gotov“, a Soko dobija pistu." },
      { on: ["a", "b"], w: "x", say: "Između učesnika veze <b>nema</b>. Može da se doda, ukloni ili zameni jedan, a da drugi ne primete." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k) => ({ state: f.w === k ? "active" : "idle" }), m = [
        ...box("a", S.a, "Roda", { lines: ["Colleague"], state: st("a") }), ...box("b", S.b, "Soko", { lines: ["Colleague"], state: st("b") }), ...box("med", S.med, "Tower", { lines: ["Mediator"], state: st("med") }), ...box("st", S.st, "pista i red", { lines: ["stanje kule"], state: st("st") }),
        ...wire("w1", S.a, S.med, w("a")), ...wire("w2", S.med, S.b, w("b")), ...wire("w3", S.med, S.st, w("s"))];
      if (f.w === "x") m.push(mark.link("no", 99, 91, 99, 173, { state: "ghost" }), mark.text("nt", 112, 137, "nema veze", { size: 13, cls: "strong" }));
      return m;
    },
  };
  // Poziv nazad tokom otvorene pozajmice: loš i dobar redosled.
  const R = { t: { x: 60, y: 92, w: 190, h: 70 }, p: { x: 500, y: 92, w: 190, h: 70 } };
  const reentry = {
    label: "Kula zove avion, a avion odmah zove kulu", height: 250,
    frames: () => [
      { n: "loš redosled", lock: "otvorena", say: "Kula je usred <code>on_done</code> i drži red otvoren za izmenu, kroz <code>borrow_mut()</code>." },
      { n: "loš redosled", lock: "otvorena", out: true, say: "Dok ga još drži, poziva avion: „tvoj red je“. Za sada je sve u redu." },
      { n: "loš redosled", lock: "otvorena", out: true, back: "BorrowMutError", say: "Avion u istom pozivu traži nešto od kule, i ona ponovo hoće <code>borrow_mut()</code>. Prva pozajmica još traje, pa <b>program puca</b>. Prevodilac to ne može da vidi, jer <code>RefCell</code> proverava tek u radu." },
      { n: "dobar redosled", lock: "zatvorena", out: true, back: "prolazi", say: "U <code>tower.rs</code> se sledeći prvo izvadi u promenljivu <code>next</code>, pozajmica se tu završi, i tek onda se avionu javi. Poziv nazad tada prolazi." },
      { n: "poruka umesto poziva", lock: "nije potrebna", out: true, msg: true, say: "Sa kanalom poziva nazad nema. Avion ostavi poruku, a kula je pročita kad završi ono što radi. Zato treće rešenje ovu zamku i ne poznaje." },
    ],
    draw(f) {
      const bad = f.back === "BorrowMutError", m = [mark.text("n", 24, 34, f.n, { size: 15, cls: "strong" }),
        ...box("t", R.t, "Tower", { lines: ["pozajmica reda:", f.lock], state: bad ? "compare" : "active" }), ...box("p", R.p, "Plane", { lines: [f.out ? "dobija pistu" : "čeka"], state: f.out ? "active" : "idle" })];
      if (f.out) m.push(...wire("o", R.t, R.p, { shift: -16, state: "active" }), mark.text("on", 375, 98, "tvoj red je", { anchor: "middle", size: 13 }));
      if (f.back) m.push(...wire("b", R.p, R.t, { shift: -16, state: bad ? "compare" : "active" }), mark.text("bn", 375, 164, "request()", { anchor: "middle", size: 13 }), mark.cell("res", 60, 196, 190, 34, f.back, { size: 14, state: bad ? "compare" : "found" }));
      if (f.msg) m.push(mark.cell("box", 300, 186, 150, 38, "inbox: Request", { size: 13, state: "found" }), mark.link("m1", 595, 165, 595, 205, { state: "active" }), mark.link("m2", 595, 205, 453, 205, { arrow: true, state: "active" }), mark.link("m3", 297, 205, 155, 205, { state: "idle" }), mark.link("m4", 155, 205, 155, 165, { arrow: true, state: "idle" }));
      return m;
    },
  };

  LC.start({
    title: "Mediator", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Učesnici ne znaju jedni za druge; pravilo koje ih povezuje stoji u jednom posredniku.",
    input: {
      fields: [{ id: "names", label: "avioni", size: 22 }, { id: "events", label: "događaji", size: 56 }],
      presets: [
        { label: "Prvi nikog ne zna", values: { names: "Roda, Soko, Galeb", events: "Galeb traži, Roda traži, Soko traži, Galeb gotov" } },
        { label: "Zaboravljen u redu", values: { names: "Roda, Soko", events: "Roda traži, Soko traži, Roda gotov" } },
        { label: "Četiri aviona", values: { names: "Roda, Soko, Galeb, Vrana", events: "Vrana traži, Galeb traži, Soko traži, Vrana gotov, Galeb gotov" } },
        { label: "Slučajno tačno", values: { names: "Roda, Soko", events: "Roda traži, Roda gotov, Soko traži" } },
        { label: "Ponovljen zahtev", values: { names: "Roda, Soko, Galeb", events: "Soko traži, Galeb traži, Galeb traži, Roda gotov, Soko gotov" } },
      ],
      parse({ names, events }) {
        const who = names.split(/[\s,]+/).filter(Boolean);
        if (who.length < 2 || who.length > 4) throw new Error("Za prikaz od dva do četiri aviona.");
        for (const n of who) if (!/^[A-Za-zČĆŠĐŽčćšđž]{1,5}$/.test(n)) throw new Error(`„${n}“: ime ima do 5 slova.`);
        if (new Set(who).size < who.length) throw new Error("Imena aviona moraju da budu različita.");
        const list = events.split(",").map((e) => e.trim().replace(/\s+/g, " ")).filter(Boolean);
        if (!list.length || list.length > 8) throw new Error("Za prikaz od jednog do osam događaja.");
        for (const e of list) { const { name, what } = split(e); if (e.split(" ").length !== 2 || !who.includes(name) || !["traži", "gotov"].includes(what)) throw new Error(`„${e}“: piši ime aviona, pa traži ili gotov.`); }
        return { names: who, events: list };
      },
      random(rnd) {
        const int = (k) => Math.floor(rnd() * k), names = ["Roda", "Soko", "Galeb", "Vrana"].slice(0, 2 + int(3));
        return { names, events: Array.from({ length: 1 + int(8) }, () => `${names[int(names.length)]} ${rnd() < 0.6 ? "traži" : "gotov"}`) };
      },
      // Nezavisan račun: ko je kad zatražio pistu. Bez posrednika avion vidi samo one koji su stigli pre njega.
      valid({ names, events }, answer, scene) {
        const sees = (i, j) => scene.id !== "direktno" || j < i, asked = new Map(), on = new Set(); let most = 0;
        events.forEach((e, t) => {
          const i = names.indexOf(e.split(" ")[0]);
          if (e.endsWith("traži")) { if (on.has(i) || asked.has(i)) return; if ([...on].some((j) => sees(i, j))) asked.set(i, t); else on.add(i); }
          else if (on.delete(i)) { const c = [...asked].filter(([j]) => sees(i, j)).sort((a, b) => a[1] - b[1])[0]; if (c) { asked.delete(c[0]); on.add(c[0]); } }
          most = Math.max(most, on.size);
        });
        const say = (has) => names.filter((_, i) => has(i)).join(" i ");
        return answer === `pista: ${say((i) => on.has(i))}; čeka: ${say((i) => asked.has(i))}; najviše ${most}`;
      },
    },
    scenes: [task, direct, tower, messages],
    compare,
    deep: {
      title: "Mediator, dublje",
      figures: { "Struktura": structure, "Rešenje": reentry },
      article: [
        ["Problem", `
          <p>Postoji pravilo koje se ne tiče jednog objekta, nego više njih zajedno: na pisti je najviše jedan avion, dugme je uključeno samo kad su sva polja ispravna, soba prima najviše deset učesnika. Kad nijedan objekat nije prirodan vlasnik tog pravila, ono se razdeli na sve.</p>
          <p>Svako tada mora da zna za ostale, i pravilo postoji samo kao zbir tih veza. Nijedna linija koda ne kaže „na pisti je jedan“, pa nema ni mesta na kome bi se to proverilo.</p>`],
        ["Rešenje", `
          <p>Daj pravilu vlasnika. Posrednik drži zajedničko stanje i prima događaje od svih, a učesnici znaju samo za njega. Broj veza postaje jednak broju učesnika, i nov učesnik ne menja nijednog postojećeg.</p>
          <p>Cena je što posrednik i učesnik sada zovu jedan drugog. U Rustu to ima posebnu zamku, i ona je na slici: poziv koji se vrati u kulu pre nego što je kula završila.</p>`],
        ["Analogija", `
          <p>Moderator na sastanku. Bez njega svako prati ko priča i ko je digao ruku, i dvoje često krene u isti glas. Sa njim svako gleda samo moderatora. Pravilo „priča jedan“ nije nestalo, samo ga sada čuva jedna osoba. I mana je ista: ako moderator kasni, svi čekaju.</p>`],
        ["Struktura", `
          <ul><li><b>Mediator</b>: u knjizi interfejs. Ovde ga nema, jer je kula jedna.</li>
          <li><b>ConcreteMediator</b>: <code>Tower</code>, sa pistom i redom.</li>
          <li><b>Colleague</b>: <code>Plane</code>. Ima vezu samo ka kuli, <code>Weak&lt;Tower&gt;</code> ili <code>Sender&lt;Message&gt;</code>.</li></ul>
          <p>U trećem rešenju vrste događaja su postale podatak, <code>enum Message</code>. To je ujedno spisak svega što učesnik sme da kaže.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Pravilo zavisi od stanja više objekata, a nijedan nije iznad ostalih.</li>
          <li>Učesnici dolaze i odlaze dok program radi.</li>
          <li>Istu vrstu učesnika treba upotrebiti i drugde, sa drugim pravilom. Avion koji zna samo za kulu radi i na aerodromu sa dve piste.</li></ul>
          <p>Ne primenjuje se kad svako sluša samo jednog izvora i ne utiče na ostale; za to je dovoljan posmatrač. Ni kad su učesnika uvek tačno dva: jedna veza je prostija od posrednika.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši pravilo jednom rečenicom. Podaci koje ona pominje („pista“, „najduže čeka“) su polja posrednika.</li>
          <li>Popiši šta učesnik sme da javi i napravi <code>enum</code>. Javlja se šta se desilo, a ne šta drugi treba da urade.</li>
          <li>Napravi posrednika kao običnu strukturu sa <code>handle(&amp;mut self, message)</code>. Testiraj ga bez ijednog učesnika.</li>
          <li>Ako je sve u jednoj niti i vlasnik je jedan, zovi <code>handle</code> direktno. Ako nije, stavi kanal ispred.</li>
          <li><code>Rc</code> i <code>Weak</code> koristi samo kad učesnik mora odmah da dobije odgovor, i nikad ne zovi učesnika dok traje pozajmica.</li>
          <li>Test pusti kroz sve kratke nizove događaja i proveri pravilo posle svakog, a ne samo na kraju.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pravilo o pisti piše na jednom mestu i može da se testira bez aviona.</li>
          <li><b>Za:</b> veza je n, a ne n · (n − 1). Za 20 aviona to je 20 umesto 380.</li>
          <li><b>Protiv:</b> složenost nije nestala, preselila se. Kula koja vodi pistu, gorivo, vreme i kapije postaje najteži deo programa; tada se deli na više posrednika, po jedan za svako pravilo.</li>
          <li><b>Protiv:</b> iz koda aviona se ne vidi šta sledi posle <code>request()</code>. Tok se prati kroz kulu.</li>
          <li><b>Protiv:</b> svi zavise od kule. Ako ona stane, staju svi.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../observer/index.html"><b>Observer</b></a> takođe rastavlja pošiljaoca i primaoca. Tamo izvor javlja svima istu vest i ne odlučuje ništa. Posrednik odlučuje, i javlja samo onome koga se tiče.</li>
          <li><a href="../facade/index.html"><b>Facade</b></a> takođe stoji ispred više objekata. Ali oni za fasadu ne znaju i rade i bez nje, a učesnici posrednika sami zovu.</li>
          <li><a href="../command/index.html"><b>Command</b></a> je oblik poruka u trećem rešenju: <code>Message::Request(2)</code> je radnja zapisana kao vrednost.</li>
          <li><a href="../singleton/index.html"><b>Singleton</b></a>: posrednik je obično jedan, ali to nije razlog da bude globalan. Daje se učesniku pri pravljenju, pa test može da ima svog.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/mediator" target="_blank" rel="noopener">Mediator</a>.</p>`],
      ],
    },
  });
})();
