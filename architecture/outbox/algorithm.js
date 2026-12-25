// Transactional outbox: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const list = (a) => a.join(" ") || "nijedna";
  const line = (orders, sent) => `porudžbine ${list(orders)}; poruke ${list(sent)}`;
  const ROW = 42;

  // ---------- 0. zadatak ----------
  const spots = [{ x: 85, name: "pre oba upisa" }, { x: 385, name: "između" }, { x: 675, name: "posle oba" }];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva upisa, a pad može da dođe bilo kada", height: 340,
    lead: "Porudžbina se upisuje u bazu, a magacin za nju sazna iz poruke. Baza i red poruka su dva odvojena programa. Šta ostane ako prodavnica padne usred posla?",
    article: [
      ["Šta se tačno traži", `
        <p>Prodavnica prima porudžbine i za svaku radi dve stvari: upiše je u svoju bazu i pošalje poruku u red iz kog čita magacin. Program može da padne u bilo kom trenutku, i posle toga se ponovo pokrene. Tada mora da važi:</p>
        <ul><li>svaka porudžbina iz baze ima poruku, <b>pa makar malo kasnije</b>,</li>
        <li>svaka poruka ima porudžbinu u bazi.</li></ul>`],
      ["Zašto ovo nije isto što i pokvarena pošta", `
        <p>Na stranici <a href="../events/index.html">Events between modules</a> modul javi da nije uspeo, i program to može da obradi. Ovde nema ko da obradi: nestao je baš onaj program koji je znao da je posao na pola. Posle pokretanja postoji samo ono što je negde zapisano.</p>`],
      ["Zašto ne jedna transakcija preko oba", `
        <p>Transakcija baze pokriva samo tu bazu. Postoji dogovor između više sistema, <i>two-phase commit</i>, ali svi učesnici moraju da ga podrže, i svi čekaju jedni druge. Ova stranica traži rešenje bez toga.</p>`],
    ],
    frames(input) {
      const id = input.fail || 1, f = [];
      const snap = (o) => f.push({ id, tally: [], names: ["upis u bazu", "poruka u red"], ...o });
      snap({ say: `Porudžbina ${code(id)}: prvo upis u bazu, pa poruka u red. Svaki od ta dva upisa za sebe uspe ili ne uspe. Pitanje je šta je sa oba.` });
      snap({ at: 0, db: false, q: false, tally: [true], say: `Pad <b>pre</b> prvog upisa. Nema ni porudžbine ni poruke. Kupac nije dobio potvrdu, i ništa nije ostalo na pola.` });
      snap({ at: 1, db: true, q: false, tally: [true, false], say: `Pad <b>između</b>. Porudžbina postoji, a magacin za nju nikad neće čuti.` });
      snap({ at: 2, db: true, q: true, tally: [true, false, true], say: `Pad <b>posle</b> oba upisa. Sve je zapisano na obe strane, pa pad ne menja ništa.` });
      snap({ at: 1, db: false, q: true, names: ["poruka u red", "upis u bazu"], tally: [true, false, true], say: `Obrnut redosled, isto mesto pada. Sada magacin šalje robu za porudžbinu koje nema. Loše mesto se <b>nije pomerilo</b>, samo je kvar drugačiji.` });
      snap({ tally: [true, false, true], end: true, answer: "loših mesta: 1 od 3", say: `Dok su upisa dva, uvek postoji trenutak između njih. Zamena redosleda bira koji kvar se dobija, a ne da li ga ima.` });
      return f;
    },
    draw(f) {
      const s1 = { x: 170, y: 40, w: 170, h: 52 }, s2 = { x: 430, y: 40, w: 170, h: 52 }, swap = f.names[0] !== "upis u bazu";
      const done = (k) => f.at != null && f.at > k, m = [];
      m.push(...box("s1", s1, f.names[0], { state: done(0) ? "seen" : "idle" }), ...box("s2", s2, f.names[1], { state: done(1) ? "seen" : "idle" }), ...wire("s", s1, s2));
      if (f.at != null) m.push(mark.pointer("pad", spots[f.at].x, 104, "pad", { state: "compare" }));
      const what = (has, yes) => (f.at == null ? "" : has ? yes : "nema"), st = (has) => (f.at == null ? "idle" : has ? "found" : "ghost");
      const D = { x: swap ? 430 : 170, y: 162, w: 170, h: 56 }, Q = { x: swap ? 170 : 430, y: 162, w: 170, h: 56 };
      m.push(...box("db", D, "baza", { lines: [what(f.db, `porudžbina ${f.id}`) || "porudžbine"], state: st(f.db) }), ...box("q", Q, "red", { lines: [what(f.q, `poruka ${f.id}`) || "poruke"], state: st(f.q) }));
      if (f.at != null) m.push(mark.text("ok", 680, 196, f.db === f.q ? "slaže se" : "ne slaže se", { anchor: "middle", size: 14, cls: "strong" }));
      m.push(label("t", 20, 262, "ako padne"));
      spots.forEach((s, i) => m.push(mark.cell(`t${i}`, 20 + i * 244, 276, 232, 40, f.tally[i] == null ? s.name : `${s.name}: ${f.tally[i] ? "u redu" : "kvar"}`, { size: 14, state: f.tally[i] == null ? "ghost" : f.tally[i] ? "found" : "compare" })));
      return m;
    },
  };

  // ---------- 1. i 2. dva upisa, u oba redosleda ----------
  const LEFT = { x: 16, y: 52, w: 230 }, RIGHT = { x: 514, y: 52, w: 230 }, PROG = { x: 296, y: 96, w: 168, h: 74 };
  function drawTwo(f, input) {
    const n = input.totals.length, h = n * ROW + 12, m = [label("ld", LEFT.x, 38, "baza: porudžbine"), label("lq", RIGHT.x, 38, "red: poruke magacinu")];
    m.push(mark.cell("D", LEFT.x, LEFT.y, LEFT.w, h, ""), mark.cell("Q", RIGHT.x, RIGHT.y, RIGHT.w, h, ""));
    input.totals.forEach((t, i) => {
      const id = i + 1, a = f.db.includes(id), b = f.q.includes(id), y = LEFT.y + 8 + i * ROW, odd = f.end && a !== b;
      const st = (has, on) => (!has ? (odd ? "compare" : "ghost") : on ? "active" : f.end && !odd ? "found" : "seen");
      m.push(mark.cell(`d${id}`, LEFT.x + 8, y, LEFT.w - 16, 34, a ? `${id}: ${t} din` : odd ? "nema porudžbine" : "", { size: 14, state: st(a, f.now === `d${id}`) }));
      m.push(mark.cell(`q${id}`, RIGHT.x + 8, y, RIGHT.w - 16, 34, b ? `poruka ${id}` : odd ? "nema poruke" : "", { size: 14, state: st(b, f.now === `q${id}`) }));
    });
    m.push(...box("p", PROG, f.crash ? "pad" : f.id ? `place(${f.id})` : "prodavnica", { lines: [f.note ?? "radi"], state: f.crash ? "compare" : f.now ? "active" : "idle" }));
    m.push(mark.link("wd", PROG.x - 3, 133, LEFT.x + LEFT.w + 3, 133, { arrow: true, state: f.now?.[0] === "d" ? "active" : "idle" }), mark.link("wq", PROG.x + PROG.w + 3, 133, RIGHT.x - 3, 133, { arrow: true, state: f.now?.[0] === "q" ? "active" : "idle" }));
    m.push(mark.text("sum", 380, 276, f.end ? line(f.db, f.q) : `u bazi: ${f.db.length}, u redu: ${f.q.length}`, { anchor: "middle", size: 15, cls: "strong" }));
    return m;
  }
  /** `first` je strana na koju se piše prvo: "d" (baza) ili "q" (red). */
  function twoWrites(input, first, t) {
    const db = [], q = [], f = [], put = (side, id) => (side === "d" ? db : q).push(id), second = first === "d" ? "q" : "d";
    const snap = (o) => f.push({ db: [...db], q: [...q], ...o });
    const HL = { d: "self.db.orders.push(order);", q: "self.queue.messages.push(order.id);" };
    snap({ hl: ["pub struct Shop {"], say: t.intro });
    input.totals.forEach((_, i) => {
      const id = i + 1;
      put(first, id);
      snap({ id, now: first + id, note: "prvi upis", hl: [HL[first]], say: t.first(id, i) });
      if (id === input.fail) {
        snap({ id, crash: true, note: "između dva upisa", hl: ["self.power.step()?;"], say: t.crash(id) });
        snap({ note: "ponovo pokrenuta", hl: ["pub fn place(&mut self, order: Order) -> Done {"], say: t.restart(id) });
      } else {
        put(second, id);
        snap({ id, now: second + id, note: "drugi upis", hl: [HL[second]], say: t.second(id, i) });
      }
    });
    snap({ end: true, note: "kraj", answer: line(db, q), hl: ["pub fn place(&mut self, order: Order) -> Done {"], say: input.fail ? t.end(input.fail) : `Pada nije bilo, pa se strane slažu. Iz ovakvog rada se ne vidi da rupa postoji.` });
    return f;
  }

  const save = {
    id: "upis", tab: "1. Upis pa slanje", name: "Upis pa slanje", file: "save_first", title: "Prvo u bazu, pa poruka", height: 300,
    lead: "Najprirodniji redosled: prvo se sačuva ono što je najvažnije, pa se javi ostalima. Pad između ta dva reda ostavi porudžbinu za koju niko ne zna.",
    pro: "Najmanje koda; nikad se ne javi nešto što se nije desilo", con: "Pad posle upisa zauvek izgubi poruku, i ništa u bazi ne pokazuje da je izgubljena",
    article: [
      ["Zašto se ovako piše", `
        <p>Redosled deluje oprezno. Ako upis u bazu ne uspe, poruka se i ne šalje, pa magacin ne dobije lažnu vest. Ta polovina razmišljanja je tačna. Druga polovina, šta ako <i>slanje</i> izostane, obično se ne zapiše nigde.</p>`],
      ["Zašto se kvar ne primeti", `
        <p>Baza posle pada izgleda savršeno uredno. Red sa porudžbinom <code>2</code> isti je kao red sa porudžbinom <code>1</code>. Nema greške u dnevniku rada, jer je pao baš onaj ko bi je upisao. Prvi koji sazna je kupac kome paket ne stiže.</p>`],
      ["Može li ponovni pokušaj", `
        <p>Slanje u petlji pomaže kad red ne radi, a program radi. Ovde je obrnuto: program je stao, i petlja je stala sa njim. Da bi neko drugi nastavio, mora negde da <b>piše</b> da posao nije završen.</p>`],
      ["Može li provera pri pokretanju", `
        <p>Može da se uporedi baza sa redom. Ali red se prazni kako magacin čita, pa „nema poruke 2“ znači i „nije poslata“ i „već je obrađena“. Zato bi trebalo pitati magacin, za svaku porudžbinu.</p>`],
      ["Kada je dovoljno", `
        <p>Kad je izgubljena poruka podnošljiva: brisanje keša koji ionako istekne, brojanje poseta, obaveštenje koje će sutra zameniti novije.</p>`],
    ],
    frames: (input) => twoWrites(input, "d", {
      intro: `Levo je baza prodavnice, desno red iz kog čita magacin. Program u sredini piše na obe strane, jednu po jednu.`,
      first: (id, i) => i ? `Porudžbina ${code(id)} je u bazi.` : `Porudžbina ${code(id)} se prvo sačuva. Od ovog trenutka ona postoji, ma šta se dalje desilo.`,
      second: (id, i) => i ? `Poruka ${code(id)} je u redu.` : `Zatim odlazi poruka ${code(id)}. Magacin može da spakuje robu.`,
      crash: (id) => `Program pada posle upisa, a pre slanja. Da poruka ${code(id)} tek treba da se pošalje, znao je samo on.`,
      restart: (id) => `Prodavnica opet radi. Porudžbina ${code(id)} u bazi izgleda isto kao svaka druga. Nigde ne piše da joj poruka <b>nedostaje</b>, pa je niko i ne šalje.`,
      end: (id) => `Porudžbina ${code(id)} postoji, a poruke nema. Kupac čeka paket za koji magacin nije čuo.`,
    }),
    draw: drawTwo,
  };

  const send = {
    id: "slanje", tab: "2. Slanje pa upis", name: "Slanje pa upis", file: "send_first", title: "Prvo poruka, pa u bazu", height: 300,
    lead: "Ako se poruka gubi zato što ide druga, neka ide prva. Sada se ona ne gubi, ali magacin može da sazna za porudžbinu koja nikad nije sačuvana.",
    pro: "Poruka za sačuvanu porudžbinu se nikad ne izgubi", con: "Javi se nešto što se nije desilo, a poslata poruka ne može da se povuče",
    article: [
      ["Šta je popravljeno, a šta pokvareno", `
        <p>Svaka sačuvana porudžbina sada ima poruku, jer je poruka otišla pre nje. Obrnuto više ne važi: ima poruka bez porudžbine. Od dva pravila iz zadatka uvek je jedno prekršeno, i redosledom se bira koje.</p>`],
      ["Zašto je ovo obično gore", `
        <p>Izgubljena poruka može da se pošalje naknadno, kad se otkrije. Poslata poruka ne može da se vrati: magacin je robu možda već predao kuriru. A u bazi nema čak ni broja po kome bi se to proverilo.</p>`],
      ["Pad nije jedini put do istog kvara", `
        <p>Upis u bazu može i da bude <i>odbijen</i>: prekršeno ograničenje, pun disk, prekinuta veza. Kod ovog redosleda svako odbijanje ostavlja lažnu poruku, i bez ikakvog pada. Kod prethodnog odbijen upis ne šteti, jer slanje nije ni počelo.</p>`],
      ["I kad sve prođe, postoji trka", `
        <p>Poruka stigne pre nego što je porudžbina sačuvana. Brz magacin pita za porudžbinu <code>3</code> i dobije odgovor da ne postoji. Trenutak kasnije postoji. Takva greška se javlja retko i teško ponavlja.</p>`],
    ],
    frames: (input) => twoWrites(input, "q", {
      intro: `Iste dve strane i isti program, samo je redosled upisa obrnut.`,
      first: (id, i) => i ? `Poruka ${code(id)} je otišla.` : `Poruka ${code(id)} odlazi prva. Magacin već može da je pročita, a porudžbina još nije sačuvana.`,
      second: (id, i) => i ? `Porudžbina ${code(id)} je u bazi.` : `Tek sada se porudžbina ${code(id)} upisuje. Strane se opet slažu.`,
      crash: (id) => `Program pada na istom mestu, između dva upisa. Poruka ${code(id)} je već na drugom računaru i <b>ne može da se povuče</b>.`,
      restart: (id) => `Prodavnica opet radi, i u njenoj bazi nema ni traga od porudžbine ${code(id)}. Ona ne zna ni da je nešto obećala.`,
      end: (id) => `Magacin šalje robu za porudžbinu ${code(id)}, a u bazi nema ni kupca ni iznosa. Kvar je drugačiji nego malopre, a rupa je ista.`,
    }),
    draw: drawTwo,
  };

  // ---------- 3. outbox ----------
  const DB = { x: 16, y: 96, w: 306 }, PL = { x: 74, y: 14, w: 190, h: 54 }, RL = { x: 372, y: 140, w: 136, h: 70 }, QU = { x: 560, y: 96, w: 184 };
  const outbox = {
    id: "outbox", tab: "3. Outbox", name: "Transactional outbox", file: "outbox", title: "Poruka se upiše uz porudžbinu, pa je pošiljalac odnese", height: 340, best: true,
    lead: "Umesto dva upisa na dva mesta: dva reda u istoj bazi, u jednoj transakciji. Slanje je poseban posao, koji iz baze vidi šta još nije otišlo.",
    pro: "Porudžbina i poruka postoje obe ili nijedna; pad pošiljaoca ne gubi ništa", con: "Ista poruka nekad ode dvaput, kasni za porudžbinom, i tabelu treba čistiti",
    article: [
      ["Ideja", `
        <p>Baza već ume da dva upisa učini jednim, ako su oba <b>u njoj</b>. Zato se poruka ne šalje, nego se upiše u tabelu <code>outbox</code>, u istoj transakciji sa porudžbinom. Time je „treba poslati poruku 3“ postalo podatak koji preživi pad.</p>
        <p>Drugi posao, pošiljalac, čita tu tabelu i nosi poruke u red. On sme da padne koliko god puta: ono što nije označeno, čeka ga.</p>`],
      ["Zašto nema loše polovine u naplati", `
        <p>Pad unutar transakcije poništi oba reda, pad posle nje ne dira nijedan. Trenutka „jedan jeste, drugi nije“ spolja nema. Test posle svake porudžbine proverava da obe tabele imaju iste brojeve, uz pad na svakom mestu.</p>
        <p>Porudžbina kod koje je program pao <b>nije sačuvana</b>. To nije gubitak: kupac nije dobio potvrdu, i može da pokuša opet. Kako se to radi a da ne plati dvaput, tema je stranice <a href="../idempotency/index.html">Idempotency and retries</a>.</p>`],
      ["Rupa se preselila, i sada je bezopasnija", `
        <p>Pošiljalac i dalje radi dve stvari na dva mesta: šalje u red, pa označava u bazi. Pad između njih je isti onaj pad iz prva dva rešenja. Razlika je u tome što je ostao trag. Posle pokretanja poruka i dalje čeka, pa ode <b>još jednom</b>.</p>
        <p>To je <i>at-least-once</i>, bar jednom: nijedna poruka se ne izgubi, a poneka stigne dvaput. Outbox zato nikad ne ide sam. Primalac mora da prepozna ponovljenu poruku, po njenom broju.</p>`],
      ["Koliko duplikata", `
        <p>U ovom kodu najviše jedan po padu, jer se svaka poruka označi odmah posle slanja. Ako pošiljalac štedi upise u bazu tako što pošalje sto pa označi sto, jedan pad može da ponovi svih sto. Primaocu je svejedno, ako je napisan da ponavljanje podnese.</p>`],
      ["Detalji u Rustu", `
        <p>Transakcija je ovde zatvorenje koje dobija <code>&amp;mut Db</code> nad kopijom. Upitnik unutra izađe pre <code>*self = draft</code>, pa se kopija baci, a staro stanje ostane. Ne postoji put kojim bi pola izmena stiglo napolje.</p>
        <p>U <code>place</code> se <code>self.db</code> menja, a zatvorenje koristi <code>self.power</code>. To prolazi jer od izdanja 2021 zatvorenje pozajmljuje samo polja koja koristi, a ne ceo <code>self</code>.</p>`],
    ],
    frames(input) {
      const { totals, fail, again } = input, orders = [], box_ = [], q = [], f = [];
      const snap = (o) => f.push({ orders: [...orders], out: box_.map((m) => ({ ...m })), q: [...q], ...o });
      snap({ hl: ["pub outbox: Vec<Message>,"], say: `U bazi su sada dve tabele: porudžbine, i <b>outbox</b>, poruke koje čekaju slanje. Funkcija ${code("place")} više ne dodiruje red.` });
      let first = true;
      totals.forEach((_, i) => {
        const id = i + 1;
        if (id === fail) {
          snap({ id, open: true, draft: [id, 0], hl: ["tx.orders.push(order);"], say: `Porudžbina ${code(id)}: otvorena je transakcija, i upisan je prvi od dva reda. Još ništa nije potvrđeno.` });
          snap({ id, crash: "p", hl: ["work(&mut draft)?;"], say: `Pad baš između dva reda. Transakcija nije potvrđena, pa baza poništi i prvi. Porudžbine ${code(id)} nema, i nema ni poruke. Kupac nije dobio potvrdu, pa može da pokuša opet.` });
          return;
        }
        if (first) snap({ id, open: true, draft: [id, id], hl: ["tx.outbox.push(Message { id, sent: false });"], say: `Porudžbina ${code(id)} i poruka ${code(id)} upisuju se u istoj transakciji. Dok traje, spolja se ne vidi nijedno.` });
        orders.push(id); box_.push({ id, sent: false });
        snap({ id, done: id, hl: ["*self = draft;"], say: first ? `Potvrda: oba reda postaju stvarna <b>odjednom</b>. Poruka još nije poslata, ali se više ne može zaboraviti.` : `Porudžbina ${code(id)} i njena poruka su potvrđene zajedno.` });
        first = false;
      });
      let told = false;
      box_.forEach((m) => {
        q.push(m.id);
        if (m.id === again) {
          snap({ send: m.id, hl: ["self.queue.messages.push(message.id);"], say: `Pošiljalac šalje poruku ${code(m.id)}. U redu je, a u bazi još piše da čeka.` });
          snap({ crash: "r", hl: ["pub fn relay(&mut self) -> Done {"], say: `Pošiljalac pada <b>posle slanja, a pre oznake</b>. Ni ovde ta dva upisa nisu jedan.` });
          q.push(m.id);
          snap({ send: m.id, twice: true, hl: ["for message in self.db.outbox.iter_mut().filter(|m| !m.sent) {"], say: `Pokrenut ponovo, traži šta nije poslato, i nalazi poruku ${code(m.id)}. Ne može da zna da je već otišla, pa je šalje <b>drugi put</b>.` });
        } else if (!told) snap({ send: m.id, hl: ["self.queue.messages.push(message.id);"], say: `Sada radi pošiljalac. Uzima prvu poruku koja čeka, ${code(m.id)}, i nosi je u red.` });
        m.sent = true;
        snap({ marked: m.id, hl: ["message.sent = true;"], say: told || m.id === again ? `Poruka ${code(m.id)} je ${m.id === again ? "" : "poslata i "}označena.` : `Tek kad je red primi, poruka se označi kao poslata. Obrnut redosled bi je pri padu izgubio.` });
        told = true;
      });
      const dup = again ? ` Poruka ${code(again)} je stigla dvaput, i to je cena: outbox obećava <b>bar jednom</b>, a ne tačno jednom.` : ` Ovog puta nema duplikata, ali obećanje je i dalje samo <b>bar jednom</b>.`;
      snap({ end: true, answer: line(orders, q), hl: ["pub struct Message {"], say: orders.length ? `Svaka sačuvana porudžbina ima poruku, i svaka poruka ima porudžbinu.${dup}` : `Jedina porudžbina je poništena, i za nju nema ni poruke. Strane se slažu i kad su prazne.` });
      return f;
    },
    draw(f, input) {
      const n = input.totals.length, h = 34 + n * ROW + 6, m = [];
      m.push(...box("pl", PL, f.id ? `place(${f.id})` : "place", { lines: [f.crash === "p" ? "pad" : f.open ? "transakcija traje" : f.done ? "potvrđeno" : "čeka kupca"], state: f.crash === "p" ? "compare" : f.open || f.done ? "active" : "idle" }));
      m.push(mark.cell("DB", DB.x, DB.y, DB.w, h, "", { state: f.open ? "active" : f.crash === "p" ? "compare" : "idle" }), label("lo", 30, 118, "porudžbine"), label("lb", 172, 118, "outbox"));
      m.push(mark.link("wp", 169, PL.y + PL.h + 2, 169, DB.y - 3, { arrow: true, state: f.open || f.done ? "active" : "idle" }));
      m.push(mark.cell("QU", QU.x, QU.y, QU.w, h, ""), label("lq", 572, 118, "red: poruke"));
      input.totals.forEach((t, i) => {
        const id = i + 1, y = DB.y + 32 + i * ROW, has = f.orders.includes(id), msg = f.out.find((x) => x.id === id), dr = f.draft ?? [], hot = f.done === id;
        m.push(mark.cell(`o${id}`, 24, y, 138, 34, has || dr[0] === id ? `${id}: ${t}` : "", { size: 14, state: dr[0] === id || hot ? "active" : has ? (f.end ? "found" : "seen") : "ghost" }));
        m.push(mark.cell(`b${id}`, 170, y, 144, 34, msg ? `${id} ${msg.sent ? "poslata" : "čeka"}` : dr[1] === id ? `${id} čeka` : "", { size: 14, state: dr[1] === id || hot || f.send === id || f.marked === id ? "active" : msg ? (f.end ? "found" : msg.sent ? "seen" : "idle") : "ghost" }));
        const times = f.q.filter((x) => x === id).length;
        for (let k = 0; k < Math.max(1, times); k++) m.push(mark.cell(`q${id}_${k}`, 568 + k * 86, y, 82, 34, times ? `${id}` : "", { size: 14, state: k ? "compare" : !times ? "ghost" : f.send === id && !f.twice ? "active" : f.end ? "found" : "seen" }));
      });
      m.push(...box("r", RL, "relay", { lines: [f.crash === "r" ? "pad" : f.send ? `šalje ${f.send}` : f.marked ? `označava ${f.marked}` : "pošiljalac"], state: f.crash === "r" ? "compare" : f.send || f.marked ? "active" : "idle" }));
      m.push(mark.link("w1", DB.x + DB.w + 3, 175, RL.x - 3, 175, { arrow: true, state: f.send ? "active" : "idle" }), mark.link("w2", RL.x + RL.w + 3, 175, QU.x - 3, 175, { arrow: true, state: f.send ? "active" : "idle" }));
      if (f.end) m.push(mark.text("sum", 744, 48, line(f.orders, f.q), { anchor: "end", size: 14, cls: "strong" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: transactional outbox",
    verdict: () => `<p>Jedino rešenje kod kog posle pada ostane zapisano šta još treba uraditi. Prva dva redosleda biraju <b>koji</b> kvar se dobija; outbox oba pretvori u ponavljanje, a ponavljanje primalac može da prepozna.</p>
      <ul><li><b>Gde izabrano gubi:</b> traži još jednu tabelu, poseban posao koji stalno radi, čišćenje i nadzor. Ako pošiljalac stane, porudžbine se i dalje primaju, a magacin ćuti, i neko to mora da primeti.</li>
      <li><b>I gde još:</b> poruka kasni, bar onoliko koliko pošiljalac čeka do sledećeg obilaska, i nekad stigne dvaput. Primalac koji ponavljanje ne podnosi dobio je nov kvar umesto starog.</li>
      <li><b>Kada prostije:</b> ako magacin čita istu bazu, poruka nije ni potrebna: dovoljna je kolona „spakovano“. Ako se poruka sme izgubiti, dovoljan je upis pa slanje.</li>
      <li><b>Brzina nije merena.</b> Modeli su u memoriji, pa bi brojke govorile o njima, a ne o bazi i mreži.</li></ul>`,
    article: [
      ["Isti pad, tri ishoda", `
        <p>Tri porudžbine, pad kod druge između dva upisa. Kod outbox-a uz to pada i pošiljalac, kod poruke 3.</p>
        <table><thead><tr><th></th><th>upis pa slanje</th><th>slanje pa upis</th><th>outbox</th></tr></thead><tbody>
        <tr><td>u bazi</td><td>1, 2, 3</td><td>1, 3</td><td>1, 3</td></tr>
        <tr><td>u redu</td><td><b>1, 3</b></td><td><b>1, 2, 3</b></td><td>1, 3, 3</td></tr>
        <tr><td>porudžbina bez poruke</td><td><b>2</b></td><td>nema</td><td>nema</td></tr>
        <tr><td>poruka bez porudžbine</td><td>nema</td><td><b>2</b></td><td>nema</td></tr>
        <tr><td>poruka dvaput</td><td>nema</td><td>nema</td><td>3</td></tr></tbody></table>
        <p>Podebljano krši pravilo iz zadatka. Iste brojeve proverava test <code>page_example</code>, a test <code>at_least_once_for_every_crash</code> prolazi kroz svaki par mesta na kojima naplata i pošiljalac mogu da padnu.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>dva upisa</th><th>outbox</th></tr></thead><tbody>
        <tr><td>još jedna poruka, za računovodstvo</td><td>treći upis, i još jedno mesto za pad</td><td>još jedan red u istoj transakciji</td></tr>
        <tr><td>red ne radi sat vremena</td><td>naplata čeka ili gubi poruke</td><td>naplata radi, tabela raste, pa se isprazni</td></tr>
        <tr><td>koliko poruka kasni</td><td>ne može da se sazna</td><td>upit: koliko ih čeka i koliko je stara najstarija</td></tr>
        <tr><td>poslati opet jučerašnje</td><td>posebna skripta</td><td>vrati oznaku, dok red nije obrisan</td></tr>
        <tr><td>poruka odmah, u istom trenu</td><td>već je tako</td><td>probudi pošiljaoca posle potvrde; tabela ostaje kao osigurač</td></tr></tbody></table>`],
      ["Iz stvarnih sistema", `
        <p>Umesto da pošiljalac obilazi tabelu, može da se čita dnevnik izmena same baze. <a href="https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html">Debezium</a> za to ima gotov deo, <i>outbox event router</i>. Svaka poruka nosi jedinstven <code>id</code>, i dokumentacija kaže da po njemu primalac može da ukloni duplikate.</p>
        <p>„Bar jednom“ nije posebnost ovog obrasca. I <a href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html">Amazon SQS</a> za obične redove piše da ista poruka može da stigne opet, i traži da programi budu <i>idempotent</i>.</p>`],
      ["Kad pošiljalaca ima više", `
        <p>Dva pošiljaoca bi uzela istu poruku i poslala je dvaput i bez pada. U PostgreSQL-u redovi mogu da se uzmu sa <code>FOR UPDATE SKIP LOCKED</code>: ko naiđe na zaključan red, preskoči ga. <a href="https://www.postgresql.org/docs/current/sql-select.html">Dokumentacija</a> baš to navodi, tabele koje služe kao red sa više čitalaca. Cena je redosled: poruka 3 može da ode pre poruke 2.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Dnevnik događaja</b> sa mestom po čitaocu. Srodna ideja, na stranici <a href="../events/index.html">Events between modules</a>. Tamo svako čita zajednički dnevnik; ovde ga jedan pošiljalac nosi u tuđ sistem.</li>
        <li><b>Two-phase commit.</b> Baza i red se dogovore pre potvrde. Moraju oba da ga podrže, a dok jedan ne odgovori, drugi drži zaključano.</li>
        <li><b>Poređenje noću.</b> Posao koji uporedi porudžbine sa onim što magacin ima. Ne zamenjuje outbox, ali otkriva i kvarove koje niko nije predvideo.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Šta je u istoj transakciji, a šta nije", height: 250,
    frames: () => [
      { on: ["pl", "o", "b"], tx: true, say: "<b>Naplata</b> piše dva reda u istu bazu. Okvir je transakcija: oba reda ili nijedan." },
      { on: ["b", "r"], say: "<b>Pošiljalac</b> je poseban posao. Od naplate ne dobija ništa, sve što mu treba čita iz tabele." },
      { on: ["r", "q"], gap: true, say: "Slanje i oznaka su na dva mesta, bez zajedničke transakcije. Odatle dolazi duplikat." },
      { on: ["q", "c"], say: "<b>Primalac</b> čita iz reda kad stigne. Od njega se traži jedno: da isti broj dvaput ne napravi štetu." },
    ],
    draw(f) {
      const s = (k) => (f.on.includes(k) ? "active" : "idle"), P = { x: 16, y: 96, w: 110, h: 56 }, O = { x: 186, y: 48, w: 140, h: 48 }, B = { x: 186, y: 152, w: 140, h: 48 }, R = { x: 386, y: 148, w: 110, h: 56 }, Q = { x: 556, y: 148, w: 80, h: 56 }, C = { x: 540, y: 40, w: 112, h: 52 };
      return [mark.cell("tx", 170, 16, 172, 204, "", { state: f.tx ? "found" : "seen" }), label("tl", 182, 36, "jedna baza"),
        ...box("p", P, "naplata", { state: s("pl") }), ...box("o", O, "porudžbine", { state: s("o") }), ...box("b", B, "outbox", { state: s("b") }), ...box("r", R, "relay", { state: f.gap ? "compare" : s("r") }), ...box("q", Q, "red", { state: s("q") }), ...box("c", C, "magacin", { state: s("c") }),
        ...wire("po", P, O, { state: f.tx ? "active" : "idle" }), ...wire("pb", P, B, { state: f.tx ? "active" : "idle" }), ...wire("br", B, R, { state: f.on.includes("b") && !f.tx ? "active" : "idle" }), ...wire("rq", R, Q, { state: f.gap ? "compare" : "idle" }), ...wire("qc", Q, C, { state: s("c") })];
    },
  };
  const order = {
    label: "Pošiljalac u oba redosleda, sa padom u sredini", height: 230,
    frames: () => [
      { steps: ["pošalji", "označi"], done: 1, got: 1, mark: false, say: "Prvo slanje, pa oznaka. Pad između: magacin ima poruku, a u tabeli piše da čeka." },
      { steps: ["pošalji", "označi"], done: 2, got: 2, mark: true, again: true, say: "Posle pokretanja ode opet. Magacin je dobio <b>dva</b> primerka: bar jednom." },
      { steps: ["označi", "pošalji"], done: 1, got: 0, mark: true, say: "Obrnuto: prvo oznaka. Pad između: u tabeli piše da je poslata, a nije." },
      { steps: ["označi", "pošalji"], done: 1, got: 0, mark: true, again: true, say: "Posle pokretanja pošiljalac je preskače. Magacin ima <b>nula</b> primeraka: najviše jednom." },
      { steps: ["pošalji", "označi"], done: 2, got: 2, mark: true, pick: true, say: "Bira se prvo. Višak može da se prepozna po broju poruke, a manjak ne može da se prepozna ni po čemu." },
    ],
    draw(f) {
      const m = [label("l1", 20, 34, "pošiljalac"), label("l2", 330, 34, "u tabeli"), label("l3", 540, 34, "u magacinu")];
      f.steps.forEach((t, i) => m.push(mark.cell(`s_${t}`, 20, 50 + i * 74, 200, 46, `${i + 1}. ${t}`, { size: 15, state: i < f.done ? "seen" : "ghost" })));
      m.push(mark.text("mid", 120, 114, f.pick ? "izabrano" : f.again ? "ponovo pokrenut" : "pad", { anchor: "middle", size: 14, cls: "strong" }));
      m.push(mark.cell("t", 330, 50, 150, 46, f.mark ? "3 poslata" : "3 čeka", { size: 15, state: f.mark ? "seen" : "active" }));
      for (let i = 0; i < 2; i++) m.push(mark.cell(`g${i}`, 540, 50 + i * 54, 180, 44, i < f.got ? "poruka 3" : "", { size: 15, state: i >= f.got ? (f.got ? "ghost" : f.again && !i ? "compare" : "ghost") : i ? "active" : "found" }));
      m.push(mark.text("n", 630, 192, `primeraka: ${f.got}`, { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Transactional outbox", group: "Messaging", home: "architecture/index.html", strict: true,
    summary: "Poruka se upiše u istu bazu i istu transakciju sa izmenom, a poseban posao je pošalje, pa je pad ne izgubi.",
    input: {
      fields: [{ id: "totals", label: "iznosi", size: 20 }, { id: "fail", label: "pad kod porudžbine (0: ne)", size: 3 }, { id: "again", label: "pad pošiljaoca kod (0: ne)", size: 3 }],
      presets: [
        { label: "Oba pada", values: { totals: "1200, 800, 500", fail: "2", again: "3" } },
        { label: "Pad u naplati", values: { totals: "300, 700, 250, 900", fail: "1", again: "0" } },
        { label: "Pad pošiljaoca", values: { totals: "400, 600", fail: "0", again: "1" } },
        { label: "Bez pada", values: { totals: "1200, 800, 500", fail: "0", again: "0" } },
        { label: "Jedina porudžbina pada", values: { totals: "950", fail: "1", again: "0" } },
      ],
      parse({ totals, fail, again }) {
        const all = totals.split(/[\s,]+/).filter(Boolean), bad = all.find((t) => !/^\d{1,4}$/.test(t) || +t < 1);
        if (bad) throw new Error(`„${bad}“: iznos je ceo broj od 1 do 9999.`);
        if (!all.length || all.length > 4) throw new Error("Za prikaz treba od 1 do 4 porudžbine.");
        for (const v of [fail, again]) if (!/^\d$/.test(v.trim()) || +v > all.length) throw new Error(`Pad: 0 ako ga nema, ili redni broj od 1 do ${all.length}.`);
        if (+again && +again === +fail) throw new Error(`Porudžbina ${+fail} je poništena, pa za nju nema poruke kod koje bi pošiljalac pao.`);
        return { totals: all.map(Number), fail: +fail, again: +again };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 4), fail = Math.floor(rnd() * (n + 1)), again = Math.floor(rnd() * (n + 1));
        return { totals: Array.from({ length: n }, () => 1 + Math.floor(rnd() * 9999)), fail, again: again === fail ? 0 : again };
      },
      // Prva dva rešenja kod pada namerno ostave jednu stranu bez para; outbox ima obe, uz duplikat ako padne pošiljalac.
      valid({ totals, fail, again }, answer, scene) {
        if (scene.id === "zadatak") return answer === "loših mesta: 1 od 3";
        const ids = totals.map((_, i) => i + 1), kept = ids.filter((id) => id !== fail);
        const orders = scene.id === "upis" ? ids : kept, sent = scene.id === "slanje" ? ids : scene.id === "upis" ? kept : kept.flatMap((id) => (id === again ? [id, id] : [id]));
        return answer === `porudžbine ${orders.join(" ") || "nijedna"}; poruke ${sent.join(" ") || "nijedna"}`;
      },
    },
    scenes: [task, save, send, outbox],
    compare,
    deep: {
      title: "Transactional outbox, dublje",
      figures: { "Struktura": roles, "Rešenje": order },
      article: [
        ["Problem", `
          <p>Jedna poslovna promena mora da ostavi trag na dva mesta koja nemaju zajedničku transakciju: u sopstvenoj bazi i u tuđem sistemu. Svaki program koji to radi sa dva upisa zaredom ima trenutak u kome je prvi urađen, a drugi nije.</p>
          <p>Trenutak je kratak, pa se u razvoju ne vidi. Ali program se ne gasi samo kad nestane struje: ugasi ga i sistem kad ponestane memorije, i nova verzija koja ne sačeka staru. Uz dovoljno porudžbina neko gašenje padne baš tu.</p>`],
        ["Rešenje", `
          <p>Drugi upis se zameni <b>zapisom namere</b> u prvom sistemu. „Pošalji poruku 3“ više nije korak u programu, nego red u tabeli. Program može da nestane, a red ostaje i neko ga kasnije izvrši.</p>
          <p>Ostaje izbor šta pošiljalac radi prvo, i slika pokazuje zašto se bira slanje pre oznake.</p>`],
        ["Analogija", `
          <p>Lekar ne trči u apoteku posle svakog pregleda. U isti karton upiše nalaz i recept, i nastavi. Sestra kasnije prođe kroz kartone i odnese recepte koji nisu predati. Ako je neko prekine na povratku, pre nego što je u karton upisala „predato“, odneće isti recept opet. Apotekar vidi broj recepta i kaže da je lek već izdat.</p>`],
        ["Struktura", `
          <ul><li><b>Tabela outbox</b>: broj poruke, vrsta, sadržaj, i oznaka da li je poslata.</li>
          <li><b>Naplata</b>: piše promenu i poruku u istoj transakciji. Red ne poznaje.</li>
          <li><b>Pošiljalac</b> (<i>relay</i>): čita šta čeka, šalje, pa označi.</li>
          <li><b>Primalac</b>: pamti brojeve koje je obradio, i ponovljen preskoči.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Izgubljena poruka znači pogrešan posao: paket koji ne krene, račun koji ne stigne.</li>
          <li>Prodavnica i primalac nemaju zajedničku bazu.</li>
          <li>Kašnjenje od trenutka do nekoliko sekundi je prihvatljivo.</li></ul>
          <p>Ne primenjuje se kad kupac u istom trenutku mora da zna ishod kod primaoca. Tada je potreban poziv sa odgovorom, a ne poruka.</p>`],
        ["Kako se implementira", `
          <ol><li>Dodaj tabelu u <b>istu</b> bazu u kojoj su i podaci. U drugoj bazi obrazac ne vredi ništa.</li>
          <li>Poruci daj broj pri upisu, a ne pri slanju. Samo tako ponovljena poruka ima isti broj kao prva.</li>
          <li>U poruku stavi podatke kakvi su bili tada. Pošiljalac koji ih čita kasnije može da pošalje novije stanje pod starim imenom.</li>
          <li>Pošiljalac radi u petlji: uzmi nekoliko najstarijih, pošalji, označi. Ako slanje ne uspe, čekaj sve duže.</li>
          <li>Poslate briši posle nekoliko dana. Prati starost najstarije koja čeka; to je jedini broj koji pokazuje da je pošiljalac stao.</li>
          <li>Kod primaoca napiši test koji istu poruku preda dvaput.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> naplata radi i dok red ne radi, jer ga ne dodiruje.</li>
          <li><b>Za:</b> šta nije poslato, vidi se običnim upitom.</li>
          <li><b>Protiv:</b> svaka poruka se u bazu upiše, pa označi, pa obriše. Baza radi i posao reda.</li>
          <li><b>Protiv:</b> duplikati su deo dogovora, pa svaki primalac mora da ih podnese.</li>
          <li><b>Protiv:</b> poruka koju red uvek odbija može da zaustavi sve iza sebe. Posle nekoliko pokušaja treba je skloniti i prijaviti.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../lease_fencing/index.html"><b>Lease with fencing token</b></a>: kad pošiljalaca ima više, pa zastao pošiljalac nastavi posao koji je već preuzeo drugi.</li>
          <li><a href="../events/index.html"><b>Events between modules</b></a> objašnjava zašto se uopšte javlja događaj umesto da se modul pozove.</li>
          <li><a href="../idempotency/index.html"><b>Idempotency and retries</b></a> je druga polovina ovog obrasca: šta radi primalac kad ista poruka stigne opet.</li>
          <li><a href="../saga/index.html"><b>Saga</b></a> vodi posao kroz više sistema i vraća unazad ono što je urađeno. Poruke između njenih koraka idu baš ovim putem.</li>
          <li><a href="../../patterns/command/index.html"><b>Command</b></a> takođe pretvara poziv u podatak, ali u memoriji, pa ne preživi pad.</li><li><a href="../retry_backoff/index.html"><b>Retry with backoff and jitter</b></a>: razmak između pokušaja kad slanje ne uspe.</li><li><a href="../dead_letter_queue/index.html"><b>Dead letter queue</b></a>: gde ide poruka koju primalac uvek odbija.</li><li><a href="../two_phase_commit/index.html"><b>Two-phase commit</b></a>: zajednička potvrda baze i reda, i zašto se ovde izbegava.</li></ul>`],
      ],
    },
  });
})();
