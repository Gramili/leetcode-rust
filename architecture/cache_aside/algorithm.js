// Cache-aside: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { anchor: "middle", size: 15, cls: "strong", ...o });
  const OLD = 1000, TTL = 60;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Cena na dva mesta, a menja se na jednom", height: 320,
    lead: "Cena artikla se čita mnogo češće nego što se menja, pa se posle prvog čitanja zapamti u kešu. Od tog trenutka postoje dve cene, i neko mora da pazi da budu iste.",
    article: [
      ["Šta se tačno traži", `
        <p>Prodavnica radi na nekoliko servera. Baza čuva tačnu cenu, a zajednički keš je brži i rasterećuje bazu. Traži se:</p>
        <ul><li>da većina čitanja ne stigne do baze,</li>
        <li>da posle izmene kupci vide novu cenu, <b>bez obzira na to šta drugi rade u istom trenutku</b>,</li>
        <li>da greška, ako je ipak bude, ne traje zauvek.</li></ul>`],
      ["Zašto se zove cache-aside", `
        <p>Keš stoji <i>sa strane</i>. On ne zna da baza postoji, i baza ne zna za njega. Program pita keš, pa ako tamo nema odgovora pita bazu, pa odgovor upiše u keš. Zato je i svaka greška u redosledu greška programa: niko drugi ne pazi.</p>`],
      ["Po čemu se razlikuje od LRU keša", `
        <p>Stranica <a href="../../data_structures/lru_cache/index.html">LRU cache</a> odgovara na pitanje ko ispada kad ponestane mesta. Ovde je pitanje kada zapamćena vrednost prestaje da bude <b>tačna</b>. Pravi keš mora da reši oba.</p>`],
    ],
    frames({ a }) {
      const f = [], seen = [];
      let db = OLD, cache = null, reads = 0;
      const snap = (o) => f.push({ db, cache, reads, seen: [...seen], ...o });
      snap({ say: `U bazi je cena ${code(OLD)}, a keš je prazan. Stiže pet kupaca, jedan za drugim, i svako traži istu cenu.` });
      reads = 1; cache = OLD; seen.push(OLD);
      snap({ now: "miss", say: `Kupac 1 ne nalazi cenu u kešu. Program je pročita iz baze i usput upiše u keš. Ovo čitanje je bilo skuplje nego da keša nema.` });
      seen.push(OLD); snap({ now: "hit", say: `Kupac 2 je nalazi u kešu. Baza za ovo čitanje nije ni znala.` });
      seen.push(OLD); snap({ now: "hit", say: `Isto i kupac 3. Zbog ovoga keš postoji: tri kupca, jedno čitanje baze.` });
      db = a; snap({ now: "write", say: `Radnik menja cenu u bazi na ${code(a)}. Baza je tačna. U kešu i dalje piše ${code(OLD)}, i <b>niko mu nije javio</b>.` });
      seen.push(OLD); snap({ now: "hit", say: `Kupac 4 dobija ${code(OLD)}. Pogodak u kešu izgleda isto kao malopre, nema greške ni upozorenja.` });
      seen.push(OLD); snap({ now: "hit", say: `Kupac 5 takođe. Što je artikal traženiji, to više kupaca vidi pogrešnu cenu.` });
      snap({ end: true, answer: "čitanja baze: 1 od 5; pogrešna cena: 2 puta", say: `Isto što je uštedelo četiri čitanja sada čuva staru cenu, i to <b>bez kraja</b>. Izmena mora da dotakne i keš. Pitanje je kako, kad ni to nije jedan korak nego dva.` });
      return f;
    },
    draw(f) {
      const P = { x: 305, y: 92, w: 150, h: 54 }, C = { x: 40, y: 82, w: 170, h: 74 }, B = { x: 550, y: 82, w: 170, h: 74 }, bad = f.cache != null && f.cache !== f.db;
      const m = [...box("c", C, "keš", { lines: [f.cache ?? "prazan"], small: 15, state: bad ? "compare" : f.now === "hit" ? "active" : "idle" }), ...box("p", P, f.now === "write" ? "radnik" : "program", { state: f.now ? "active" : "idle" }), ...box("b", B, "baza", { lines: [f.db], small: 15, state: f.now === "write" || f.now === "miss" ? "active" : "idle" })];
      m.push(...wire("pc", P, C, { state: f.now === "hit" || f.now === "miss" ? "active" : "idle" }), ...wire("pb", P, B, { state: f.now === "write" || f.now === "miss" ? "active" : "idle" }));
      m.push(strong("n", 635, 186, `čitanja baze: ${f.reads}`), strong("d", 380, 36, bad ? "dve različite cene" : f.cache == null ? "jedna cena" : "obe cene iste"));
      for (let i = 0; i < 5; i++) {
        const v = f.seen[i], late = i > 2;
        m.push(label(`k${i}`, 20 + i * 146 + 68, 236, `kupac ${i + 1}`, { anchor: "middle" }), mark.cell(`v${i}`, 20 + i * 146, 248, 136, 44, v ? `vidi ${v}` : "", { size: 15, state: !v ? "ghost" : late ? "compare" : i === f.seen.length - 1 && f.now !== "write" && !f.end ? "active" : "found" }));
      }
      return m;
    },
  };

  // ---------- 1. i 2. isti redosled koraka, dve vrste izmene ----------
  const DB = { x: 16, y: 86, w: 150, h: 84 }, CA = { x: 594, y: 86, w: 150, h: 84 };
  const ACT = { k: { x: 290, y: 14, w: 180, h: 60 }, a: { x: 290, y: 98, w: 180, h: 60 }, b: { x: 290, y: 182, w: 180, h: 60 } };
  const TITLE = { k: "kupac", a: "izmena A", b: "izmena B" };
  function drawPlay(f) {
    const bad = f.cache != null && f.cache !== f.db, ends = f.end || f.clock;
    const m = [...box("db", DB, "baza", { lines: [f.db], small: 15, state: f.to === "db" ? "active" : "idle" }), ...box("ca", CA, "keš", { lines: [f.cache ?? "prazan", ...(f.clock ? [`posle ${TTL} s`] : [])], small: f.clock ? 13 : 15, state: bad ? "compare" : f.to === "ca" ? "active" : f.end ? "found" : "idle" })];
    for (const w of ["k", "a", "b"]) {
      const on = f.who === w, title = w === "k" && ends ? "sledeći kupac" : TITLE[w];
      m.push(...box(w, ACT[w], title, { lines: [f.note[w]], state: on ? (f.bad ? "compare" : "active") : "idle" }));
      if (on && f.to) m.push(...wire("w", ...(f.back ? [f.to === "db" ? DB : CA, ACT[w]] : [ACT[w], f.to === "db" ? DB : CA]), { state: f.bad ? "compare" : "active" }));
    }
    m.push(strong("sum", 380, 270, f.sum ?? `baza ${f.db}, keš ${f.cache ?? "prazan"}`));
    f.order.forEach((_, i) => {
      const s = f.done[i];
      m.push(mark.cell(`s${i}`, 18 + i * 104, 288, 100, 34, s?.text ?? "", { size: 12, state: !s ? "ghost" : s.bad ? "compare" : i === f.done.length - 1 && !ends ? "active" : "seen" }));
    });
    return m;
  }
  /** Izvršava zadati redosled. `drop` kaže da izmena briše ključ umesto da upiše cenu. */
  function play({ order, a, b }, drop) {
    const f = [], done = [], price = { a, b }, count = { k: 0, a: 0, b: 0 }, note = { k: "još nije pitao", a: `hoće ${a}`, b: `hoće ${b}` };
    let db = OLD, cache = null, held = null, hit = false;
    const snap = (o) => f.push({ db, cache, note: { ...note }, order, done: done.map((x) => ({ ...x })), ...o });
    const step = (text, o) => { done.push({ text, bad: o.bad }); snap(o); };
    const isBad = () => cache != null && cache !== db;
    snap({ hl: ["pub struct Shop {"], say: `Levo je baza sa cenom ${code(OLD)}, desno prazan keš. U sredini su kupac i dve izmene iste cene. Red ispod čuva redosled u kom se njihovi koraci izvrše.` });
    for (const w of order) {
      const n = ++count[w];
      if (w === "k") {
        if (n === 1) {
          hit = cache != null; held = cache;
          note.k = hit ? `vidi ${cache}` : "nema u kešu";
          step(hit ? `k: vidi ${cache}` : "k: nema", { who: "k", to: "ca", back: hit, bad: hit && isBad(), hl: ["if let Some(price) = self.look(id) {"], say: hit ? `Kupac nalazi ${code(cache)} u kešu i tu završava.${isBad() ? ` A u bazi je ${code(db)}.` : ""}` : `Kupac pita keš. Cene nema, pa mora do baze.` });
        } else if (hit) {
          done.push({ text: "k: gotov" });
          snap({ hl: ["return Some(price);"], say: `Kupac je već dobio cenu iz keša, pa ovaj korak za njega ne postoji.` });
        } else if (n === 2) {
          held = db; note.k = `u ruci ${held}`;
          step(`k: čita ${held}`, { who: "k", to: "db", back: true, hl: ["let price = self.load(id)?;"], say: `Kupac čita ${code(held)} iz baze. Cena je sada <b>samo kod njega</b>: ni baza ni keš ne znaju da će je uskoro upisati.` });
        } else {
          const before = cache, waits = order.slice(done.length + 1).some((x) => x !== "k");
          cache = held; note.k = `upisao ${held}`;
          step(`k: u keš ${held}`, { who: "k", to: "ca", bad: isBad(), hl: ["self.keep(id, price);"], say: isBad() ? `Kupac upisuje u keš cenu koju je pročitao ranije, ${code(held)}. U bazi je u međuvremenu ${code(db)}. ${waits ? (drop ? "Popraviće je izmena koja još nije obrisala ključ." : "Do keša još nisu stigle sve izmene.") : drop ? "Ključ je već obrisan, i neće ga niko brisati opet." : before === db ? "Preko novije cene je legla starija." : "U kešu ostaje cena koja više ne važi."}` : `Kupac upisuje ${code(held)} u keš. Ista cena je i u bazi, pa je sve u redu.` });
        }
      } else if (n === 1) {
        db = price[w]; note[w] = `upisao u bazu`;
        step(`${w}: baza ${db}`, { who: w, to: "db", hl: ["self.save(id, price);"], say: `Izmena ${w.toUpperCase()} upisuje ${code(db)} u bazu.${isBad() ? ` U kešu je još ${code(cache)}, dok ne stigne i drugi korak.` : held != null && !hit && count.k === 2 ? ` Kupac i dalje drži ${code(held)}, i ne zna da ta cena više ne važi.` : ""}` });
      } else if (drop) {
        const had = cache; cache = null; note[w] = "obrisao ključ";
        step(`${w}: briše`, { who: w, to: "ca", hl: ["self.forget(id);"], say: had != null ? `Izmena ${w.toUpperCase()} briše ključ. Cena ${code(had)} nestaje iz keša, a sledeći kupac će pitati bazu.` : count.a + count.b === 4 ? `Ni izmena ${w.toUpperCase()} nema šta da obriše. Red kojim dva brisanja stignu <b>ne menja ništa</b>.` : `Izmena ${w.toUpperCase()} briše ključ. Nije ga ni bilo, i to <b>ne smeta</b>: brisanje ne nosi cenu, pa je svejedno koja izmena briše poslednja.` });
      } else {
        cache = price[w]; note[w] = `u kešu ${cache}`;
        step(`${w}: keš ${cache}`, { who: w, to: "ca", bad: isBad(), hl: ["self.publish(id, price);"], say: isBad() ? `Izmena ${w.toUpperCase()} tek sada stiže do keša i upisuje svoju cenu, ${code(cache)}. U bazi je već novija, ${code(db)}. U kešu pobeđuje ko je <b>poslednji stigao</b>, a ne ko je poslednji menjao.` : `Izmena ${w.toUpperCase()} upisuje istu cenu i u keš. Baza i keš se slažu.` });
      }
    }
    const next = cache ?? db, sees = cache != null, wrong = next !== db;
    if (!sees) cache = db;
    note.k = `vidi ${next}`;
    if (!drop) {
      snap({ end: true, who: "k", to: "ca", back: true, bad: wrong, sum: `kupac vidi ${next}, u bazi ${db}`, answer: `kupac vidi ${next}, u bazi ${db}`, hl: ["return Some(price);"], say: wrong ? `Svaki sledeći kupac dobija ${code(next)}, a tačno je ${code(db)}. Ključ u kešu postoji, pa bazu više niko ne pita. Ovo stanje traje do sledeće izmene.` : `Ovog puta se slažu. Isti kod sa drugim redosledom istih koraka ostavi pogrešnu cenu bez kraja.` });
      return f;
    }
    snap({ end: true, who: "k", to: sees ? "ca" : "db", back: true, bad: wrong, sum: `kupac vidi ${next}, u bazi ${db}`, hl: [sees ? "(self.now < entry.until).then_some(entry.price)" : "self.db.get(&id).copied()"], say: wrong ? `Sledeći kupac dobija ${code(next)}, a tačno je ${code(db)}. To je uski razmak koji brisanje ne zatvara. Ali ova cena ima <b>rok</b>.` : sees ? `Sledeći kupac dobija ${code(next)} iz keša, isto što piše u bazi.` : `Sledeći kupac ne nalazi ključ, pa čita ${code(next)} iz baze i vraća je u keš. Obe izmene su prošle, a u keš nije mogla da uđe starija.` });
    cache = db; note.k = `vidi ${db}`;
    snap({ clock: true, who: "k", to: "db", back: true, sum: `posle ${TTL} s kupac vidi ${db}`, answer: `kupac vidi ${next}, u bazi ${db}, posle roka ${db}`, hl: ["let until = self.now + TTL;"], say: wrong ? `Prošlo je ${TTL} sekundi. Istekla cena se ne koristi, pa kupac čita bazu i dobija ${code(db)}. Greška je trajala najviše koliko i rok, umesto do sledeće izmene.` : `Prošlo je ${TTL} sekundi i rok je istekao, pa se baza čita ponovo. Ovog puta nije bilo šta da se popravi; rok je osigurač za redosled u kom jeste.` });
    return f;
  }

  const both = {
    id: "upis", tab: "1. Upis u oba", name: "Upis u bazu i u keš", file: "write_both", title: "Izmena upiše novu cenu na oba mesta", height: 336,
    lead: "Deluje najpotpunije: ko menja cenu, upiše je i u bazu i u keš, pa sledeći kupac odmah ima pogodak. Ali dve izmene mogu do baze da stignu jednim redom, a do keša drugim.",
    pro: "Posle izmene nema promašaja: nova cena je odmah u kešu", con: "Starija cena može da legne preko novije, i ostane do sledeće izmene",
    article: [
      ["Zašto se ovako piše", `
        <p>Zato što radi u svakoj probi iz ruke. Jedna izmena, pa čitanje: obe strane imaju novu cenu. Potrebne su dve radnje u isto vreme da bi se greška videla.</p>`],
      ["Prva trka: dve izmene", `
        <p>Baza oba upisa stavi u neki red, i poslednji važi. Keš radi isto, ali <b>svoj</b> red pravi sam. Ništa ne vezuje ta dva reda. Kad A prvo stigne do baze, a poslednje do keša, u bazi ostane cena od B, a u kešu cena od A.</p>`],
      ["Druga trka: kupac sa starom cenom", `
        <p>Kupac koji je promašio nosi pročitanu cenu do keša. Ako se izmena desi između, njegov upis legne preko nje. Ova trka postoji i kad je izmena samo jedna.</p>`],
      ["Zašto se ne popravi samo od sebe", `
        <p>Pogodak nikad ne pita bazu. Pogrešna cena zato ne može da bude primećena čitanjem, ma koliko puta. U ovom kodu nema ni roka, pa ostaje do sledeće izmene istog artikla. Rok može da se doda i ovde, i tada ograniči štetu, ali obe trke ostaju.</p>`],
      ["Koliko redosleda greši", `
        <p>Tri koraka kupca i po dva koraka dve izmene mogu da se poređaju na 210 načina. Test <code>stale_orders_counted</code> pusti sve: ovde pogrešna cena ostane u 68. To nije verovatnoća, jer u stvarnom radu nisu svi redosledi jednako česti. Broj samo pokazuje da rupa nije jedan nesrećan slučaj.</p>`],
    ],
    frames: (input) => play(input, false), draw: drawPlay,
  };

  const drop = {
    id: "brisanje", tab: "2. Brisanje i rok", name: "Brisanje ključa, uz rok", file: "delete_key", title: "Izmena obriše ključ, a kupac ga popuni", height: 336, best: true,
    lead: "Izmena u keš ne upisuje ništa, samo skloni ono što tamo stoji. Tačnu cenu će doneti prvi kupac koji naiđe. Ono malo što ovako još može da pođe naopako ograniči rok trajanja.",
    pro: "Dve izmene ne mogu da se pregaze u kešu, a svaka greška ima kraj", con: "Posle izmene sledi promašaj, a pogrešna cena može da potraje do isteka roka",
    article: [
      ["Zašto brisanje, a ne upis", `
        <p>Upis nosi cenu, pa je važno čiji je poslednji. Brisanje ne nosi ništa: dva brisanja u bilo kom redu ostave isto stanje, prazno mesto. Ono je <i>idempotent</i>, kao radnje sa stranice <a href="../idempotency/index.html">Idempotency and retries</a>. Baš taj razlog navodi i <a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf">rad o Facebook-ovom memcache-u</a>.</p>
        <p>Ima i manji dobitak: cena koju posle izmene niko ne traži ne zauzima mesto u kešu.</p>`],
      ["Zašto prvo baza, pa brisanje", `
        <p>Obrnuto je mnogo gore. Ako se ključ obriše prvo, dovoljno je da jedan kupac prođe pre upisa u bazu: ne nađe ključ, pročita <b>staru</b> cenu i vrati je u keš. Ne mora ništa da se umetne u njegove korake. Test <code>deleting_first_is_worse</code> prolazi taj put, a na isti redosled upozorava i <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside">Microsoft-ov opis obrasca</a>.</p>
        <p>Ako baza radi u transakciji, briše se <b>posle potvrde</b>. Pre nje drugi još vide staru cenu, pa je to isto što i obrnut redosled.</p>`],
      ["Uski razmak koji ostaje", `
        <p>Kupac pročita bazu, zatim izmena uradi oba svoja koraka, pa tek onda kupac upiše u keš. Potrebno je da kupac između dva svoja koraka bude sporiji od cele izmene, i da je pre toga promašio. To je retko, ali na mnogo zahteva se desi.</p>
        <p>Od istih 210 redosleda ovde pogrešna cena ostane u 24, umesto u 68. U svakom od njih je kupčev upis u keš baš poslednji korak.</p>`],
      ["Šta radi rok", `
        <p>Rok ne sprečava grešku, nego joj određuje <b>najduže trajanje</b>. Uz <code>TTL = 60</code> pogrešna cena živi najviše 60 sekundi od upisa u keš. Zato se i bira prema pitanju „koliko dugo smemo da grešimo“, a ne prema tome koliko keš staje.</p>
        <p>Rok pokriva i kvarove kojih na slici nema: program padne posle upisa u bazu, a pre brisanja, ili neko promeni cenu pravo u bazi. Pad između dva upisa je tema stranice <a href="../outbox/index.html">Transactional outbox</a>.</p>`],
      ["Zašto pogodak ne produžava rok", `
        <p>Kad bi svako čitanje pomeralo rok, najtraženiji artikal ne bi istekao nikad, a baš kod njega pogrešna cena najviše šteti. Test <code>a_hit_does_not_extend_the_deadline</code> to čuva.</p>`],
      ["Detalji u Rustu", `
        <p><code>look</code> vraća <code>Option</code>, i u njemu se spajaju dva razloga za promašaj: ključa nema (<code>?</code>) i cena je istekla (<code>then_some</code>). Ostatak koda ih zato ne razlikuje.</p>
        <p>Artikal koji ne postoji ni u bazi ne upisuje se u keš. Ako takvih upita ima mnogo, svaki stigne do baze, pa se tada pamti i „nema ga“, sa kraćim rokom.</p>
        <p>Vreme je polje <code>now</code>, a ne <code>Instant::now()</code>, da bi test pomerio sat bez čekanja.</p>`],
    ],
    frames: (input) => play(input, true), draw: drawPlay,
  };

  // ---------- 3. navala ----------
  const KE = { x: 300, y: 10, w: 160, h: 56 }, BA = { x: 590, y: 118, w: 150, h: 70 };
  const single = {
    id: "jedno", tab: "3. Jedno čitanje za sve", name: "Jedno čitanje za sve", file: "single_flight", title: "Popularan ključ istekne, a svi krenu na bazu", height: 330,
    lead: "Rok i brisanje imaju zajedničku posledicu: ključ u jednom trenutku nestane. Ako ga tada traži mnogo kupaca, svi promaše zajedno. Ovde prvi zauzme mesto, a ostali sačekaju njegov odgovor.",
    pro: "Baza dobije jedno čitanje po ključu, ma koliko kupaca naišlo", con: "Važi unutar jednog programa, a spor prvi kupac zadržava sve koji ga čekaju",
    article: [
      ["Odakle navala", `
        <p>Keš radi najbolje baš za ključ koji svi traže. Zato je i trenutak kad on nestane najgori: baza koja je mesecima dobijala jedno čitanje u minutu odjednom dobije stotine istih. Dok im odgovara, stižu novi, i ni oni ne nalaze ključ. Zove se <i>cache stampede</i> ili <i>thundering herd</i>.</p>`],
      ["Kako se rešava", `
        <p>U mapu se odmah upiše <b>mesto</b>, pre nego što cena postoji. Ko naiđe posle prvog, nađe mesto, vidi da je prazno i sačeka. Mesto znači „neko je već otišao po ovo“.</p>`],
      ["Dve odvojene brave", `
        <p>Mapa se zaključava samo dok se mesto nađe ili napravi. Baza se čita kad je mapa već otključana, pa spor artikal zadržava samo one koji traže baš njega. Test <code>other_items_do_not_wait</code> to proverava. Zašto se brava ne drži preko sporog posla, piše na stranici <a href="../../rust_patterns/lock_scope/index.html">Short lock scope</a>.</p>`],
      ["Detalji u Rustu", `
        <p><a href="https://doc.rust-lang.org/std/sync/struct.OnceLock.html#method.get_or_init"><code>OnceLock::get_or_init</code></a> daje tačno ono što treba: više niti može da ga pozove istovremeno, a izvrši se samo jedna funkcija. Ako ona završi panikom, mesto ostane prazno i sledeći može da proba.</p>
        <p>Čitanje baze koje vraća <code>Result</code> traži malo više: oblik <code>get_or_try_init</code> u izdanju 1.91 još nije stabilan. Upisati i grešku u mesto znači da je dobiju svi dok rok ne prođe.</p>
        <p><code>Arc</code> oko mesta je potreban jer mapa sme da ga izbaci dok ga neko još čeka.</p>`],
      ["Usput zatvara i uski razmak", `
        <p>Kad izmena izbaci mesto iz mape, zakasneli kupac svoju staru cenu upiše u mesto koje više niko ne može da nađe. Korak po korak je u tabu „Dublje“, a proverava ga test <code>late_price_lands_in_an_orphan</code>.</p>`],
      ["Granica: više servera", `
        <p>Mapa je u memoriji jednog programa. Sa deset servera baza dobije najviše deset čitanja umesto jednog, što je obično dovoljno. Ali brisanje mesta na jednom serveru <b>ne briše</b> ga na ostalih devet. Zato ovaj oblik ide uz zajednički keš, a ne umesto njega.</p>`],
    ],
    frames({ crowd: n }) {
      const f = [], all = (t) => Array(n).fill(t), one = (x, y) => [x, ...Array(n - 1).fill(y)];
      f.push({ who: all("stiže"), key: "isteklo", reads: 0, hl: ["pub struct Slot {"], say: `Kupaca: ${code(n)}. Svi traže isti artikal, u trenutku kad mu je istekao rok.` });
      f.push({ who: all("nema"), key: "isteklo", reads: 0, ask: "key", hl: ["let known = slots.get(&id).filter(|s| now < s.until);"], say: `Prvo kako prolazi prethodno rešenje. Svi pogledaju keš pre nego što je iko stigao da ga popuni, i svi promaše.` });
      f.push({ who: all("čita bazu"), key: "isteklo", reads: n, ask: "db", bad: true, hl: ["F: FnOnce() -> u32,"], say: `Svako sam ide u bazu. Čitanja: ${code(n)}, a odgovor je svaki put isti. Što je artikal traženiji, to je udarac veći.` });
      f.push({ who: one("pravi mesto", "stiže"), key: "mesto, prazno", reads: 0, ask: "first", again: true, hl: ["slots.insert(id, Arc::clone(&fresh));"], say: `Sada isto sa mestom. Kupac 1 ne nalazi ništa, pa u mapu odmah stavi <b>prazno mesto</b>, pre nego što je cenu uopšte pročitao.` });
      f.push({ who: one("čita bazu", "čeka"), key: "mesto, prazno", reads: 1, ask: "wait", again: true, hl: ["*slot.price.get_or_init(load)"], say: `Samo on ide u bazu. Ostali nalaze mesto i čekaju na njemu, umesto da krenu istim putem.` });
      f.push({ who: all(`vidi ${OLD}`), key: `mesto, ${OLD}`, reads: 1, ask: "key", again: true, ok: true, hl: ["return Arc::clone(slot);"], say: `Cena stiže u mesto, i svi je dobiju odjednom. Ko je čekao, nije čekao duže nego što traje jedno čitanje baze.` });
      f.push({ who: all(`vidi ${OLD}`), key: `mesto, ${OLD}`, reads: 1, again: true, ok: true, end: true, answer: `čitanja baze: ${n} bez dogovora, 1 sa mestom`, hl: ["let until = now + TTL;"], say: `Umesto ${code(n)} čitanja, jedno. Sledećih ${TTL} sekundi nema nijednog, a posle toga opet jedno.` });
      return f;
    },
    draw(f) {
      const n = f.who.length, gap = Math.min(52, 276 / n), m = [];
      m.push(...box("key", KE, "keš", { lines: [f.key], small: 13, state: f.ok ? "found" : f.again ? "active" : "compare" }), ...box("db", BA, "baza", { lines: [`čitanja: ${f.reads}`], small: 14, state: f.bad ? "compare" : f.ask === "wait" ? "active" : "idle" }));
      f.who.forEach((t, i) => {
        const y = 44 + i * gap, h = gap - 10, cy = y + h / 2;
        m.push(mark.cell(`k${i}`, 16, y, 190, h, `${i + 1}: ${t}`, { size: 14, state: f.ok ? "found" : f.bad ? "compare" : i === 0 && f.again ? "active" : f.again && t === "čeka" ? "seen" : "idle" }));
        if (f.ask === "db" || (f.ask === "wait" && i === 0)) m.push(mark.link(`d${i}`, 209, cy, BA.x - 3, 140 + (i * 40) / n, { arrow: true, state: f.bad ? "compare" : "active" }));
        else if (f.ask === "key" || f.ask === "wait" || (f.ask === "first" && i === 0)) m.push(mark.link(`d${i}`, 209, cy, KE.x - 3, 20 + (i * 40) / n, { arrow: true, state: f.ok ? "found" : f.ask === "wait" ? "idle" : "active" }));
      });
      m.push(strong("sum", 480, 262, f.end ? `ukupno čitanja: ${n} ili 1` : f.again ? "sa mestom" : "svako za sebe"));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: brisanje ključa, uz rok",
    verdict: () => `<p>Keš je ovde zajednički za više servera. Brisanje je tada najprostija izmena koja ne zavisi od reda kojim izmene stignu, a rok ograniči ono što brisanje ne pokriva. Treći tab nije zamena nego dodatak: isti keš, samo što po istekao ključ ide jedan.</p>
      <ul><li><b>Gde izabrano gubi:</b> kupac koji je bazu pročitao pre izmene, a u keš upisao posle brisanja, vrati staru cenu. Tada je pogrešna do isteka roka, ovde najviše ${TTL} sekundi.</li>
      <li><b>I gde još:</b> posle svake izmene sledi promašaj. Kod artikla koji se menja skoro jednako često koliko i čita, keš samo dodaje dva poziva.</li>
      <li><b>Kada treće:</b> kad je keš u memoriji jednog programa. Tada mesto rešava i navalu i uski razmak, pa zajednički keš nije ni potreban.</li>
      <li><b>Kada bez keša:</b> naplata mora da zna tačnu cenu, pa je čita iz baze. Keš je za prikaz, a ne za odluku.</li>
      <li><b>Brzina nije merena.</b> Modeli su u memoriji, pa ne govore ništa o mreži, bazi i pravom kešu.</li></ul>`,
    article: [
      ["Isti koraci, različit kraj", `
        <p>Cena 1000, izmena A na 900, izmena B na 800. U redosledu je <code>k</code> korak kupca, a <code>a</code> i <code>b</code> koraci izmena.</p>
        <table><thead><tr><th>redosled</th><th>u bazi</th><th>upis u oba</th><th>brisanje</th><th>brisanje, posle roka</th></tr></thead><tbody>
        <tr><td>k k k a a b b, jedno za drugim</td><td>800</td><td>800</td><td>800</td><td>800</td></tr>
        <tr><td>a b b a k k k, izmene se prepletu</td><td>800</td><td><b>900</b></td><td>800</td><td>800</td></tr>
        <tr><td>k k a b b a k, i kupac kasni</td><td>800</td><td><b>1000</b></td><td><b>1000</b></td><td>800</td></tr>
        <tr><td>pogrešnih od svih 210</td><td></td><td><b>68</b></td><td><b>24</b></td><td>0</td></tr></tbody></table>
        <p>Podebljano je pogrešna cena. Sve redove proveravaju testovi <code>page_examples</code> i <code>stale_orders_counted</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>upis u oba</th><th>brisanje i rok</th><th>jedno čitanje za sve</th></tr></thead><tbody>
        <tr><td>cena sme da kasni najviše 5 sekundi</td><td>nema granice dok se ne doda rok</td><td>promeni se <code>TTL</code></td><td>promeni se <code>TTL</code></td></tr>
        <tr><td>u keš ide i spisak artikala sa cenama</td><td>izmena mora da sastavi ceo spisak</td><td>obriše se još jedan ključ</td><td>izbaci se još jedno mesto</td></tr>
        <tr><td>cenu menja i drugi program, pravo u bazi</td><td>greška do sledeće izmene</td><td>greška do isteka roka</td><td>greška do isteka roka</td></tr>
        <tr><td>keš ne odgovara</td><td>izmena uspe napola</td><td>ključ ostane do isteka roka</td><td>nema posebnog servera</td></tr>
        <tr><td>dodaju se još dva servera</td><td>još više preplitanja</td><td>ništa</td><td>brisanje mora da stigne do svakog</td></tr></tbody></table>`],
      ["Iz stvarnih sistema", `
        <p>Facebook je oba problema, staru cenu i navalu, rešio jednim dodatkom u memcached: <i>lease</i>. Ko promaši, dobije broj, i sme da upiše samo sa njim. Brisanje taj broj poništi, pa zakasneo upis bude odbijen. Za isti ključ broj se daje najviše jednom u 10 sekundi, a ostali kratko sačekaju. U <a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf">njihovom radu</a> (odeljak 3.2.1) je za ključeve sklone navali najveći broj upita bazi pao sa 17.000 na 1.300 u sekundi.</p>
        <p>U Rustu ne mora da se piše ručno: paket <a href="https://docs.rs/moka/latest/moka/sync/struct.Cache.html"><code>moka</code></a> ima <code>get_with</code>, koji istovremene pozive za isti ključ spoji u jedno računanje, a ima i rok i ograničenu veličinu. Paket ovde nije meren.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Prvo brisanje, pa baza.</b> Ista dva reda, zamenjena. Razmak je tada ceo upis u bazu, pa je stara cena mnogo češća. Zato nema svoju scenu, samo test.</li>
        <li><b>Drugo brisanje posle pauze.</b> Izmena obriše ključ, sačeka, pa obriše opet, da pokupi zakasnelog kupca. Suzi razmak, ali pauza je pogađanje, a pad pre drugog brisanja ga poništi.</li>
        <li><b>Brisanje iz dnevnika baze.</b> Poseban posao čita potvrđene izmene i briše ključeve. Pokriva i izmene pravo u bazi i pad posle upisa. Srodno je <a href="../outbox/index.html">outbox-u</a>.</li>
        <li><b>Write-through i write-behind.</b> Tamo program piše samo u keš, a keš sam piše u bazu. To traži keš koji to ume, i drugačiju odgovornost za podatke.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Ko sa kim razgovara", height: 250,
    frames: () => [
      { on: ["p", "c"], w: ["pc"], say: "<b>Program</b> prvo pita keš. Kad je cena tu, razgovor je gotov." },
      { on: ["p", "b"], w: ["pb"], say: "Kad je nema, isti program pita <b>bazu</b>. Keš o tome ne zna ništa." },
      { on: ["p", "c"], w: ["pc"], keep: true, say: "Zatim odgovor upiše u keš, sa rokom. I to radi program, pa između čitanja i upisa postoji razmak." },
      { on: ["r", "b", "c"], w: ["rb", "rc"], say: "<b>Izmena</b> radi dve stvari, ovim redom: upis u bazu, pa brisanje u kešu." },
      { on: ["c", "b"], w: [], gap: true, say: "Između keša i baze strelice <b>nema</b>. Zato ništa samo od sebe ne primeti da se razlikuju." },
    ],
    draw(f) {
      const s = (k) => (f.on.includes(k) ? (f.gap ? "compare" : "active") : "idle"), P = { x: 290, y: 20, w: 180, h: 54 }, R = { x: 290, y: 176, w: 180, h: 54 }, C = { x: 30, y: 96, w: 160, h: 60 }, B = { x: 570, y: 96, w: 160, h: 60 }, w = (k, a, b) => wire(k, a, b, { state: f.w.includes(k) ? "active" : "idle" });
      return [...box("p", P, "čitanje cene", { state: s("p") }), ...box("r", R, "izmena cene", { state: s("r") }), ...box("c", C, "keš", { lines: [f.keep ? "cena i rok" : "kopija"], state: s("c") }), ...box("b", B, "baza", { lines: ["tačna cena"], state: s("b") }),
        ...w("pc", P, C), ...w("pb", P, B), ...w("rb", R, B), ...w("rc", R, C), strong("g", 380, 130, f.gap ? "nema veze" : "")].filter((x) => x.key !== "g" || f.gap);
    },
  };
  const orphan = {
    label: "Zakasnela cena u izbačenom mestu", height: 260,
    frames: ({ a }) => [
      { map: 1, s1: "prazno", hold: 1, say: `Kupac je promašio. U mapu je stavio mesto 1 i iz baze pročitao ${OLD}. Još ništa nije upisao.`, db: OLD },
      { map: 1, s1: "prazno", hold: 1, db: a, write: true, say: `Izmena upisuje ${a} u bazu. Kupac i dalje drži ${OLD}.` },
      { map: 0, s1: "prazno", hold: 1, db: a, say: "Izmena izbacuje mesto 1 iz mape. Samo mesto nije nestalo, jer ga kupac još drži." },
      { map: 0, s1: OLD, hold: 1, db: a, bad: true, say: `Kupac upisuje staru cenu, ali u mesto do kog iz mape <b>više ne vodi ništa</b>. U drugom rešenju bi baš ovaj upis pokvario keš.` },
      { map: 2, s1: OLD, s2: a, hold: 1, db: a, say: `Sledeći kupac u mapi ne nalazi ništa, pravi mesto 2 i čita ${a}. Stara cena je stigla samo do onoga ko je pitao pre kraja izmene.` },
      { map: 2, s2: a, db: a, end: true, say: "Kad prvi kupac završi, mesto 1 nestaje samo od sebe: niko više nema `Arc` do njega.".replace(/`(\w+)`/, "<code>$1</code>") },
    ],
    draw(f) {
      const K = { x: 16, y: 40, w: 160, h: 56 }, M = { x: 16, y: 160, w: 160, h: 56 }, S1 = { x: 300, y: 40, w: 180, h: 56 }, S2 = { x: 300, y: 160, w: 180, h: 56 }, B = { x: 590, y: 100, w: 150, h: 60 };
      const m = [...box("k", K, f.hold ? "prvi kupac" : "prvi je gotov", { lines: f.hold ? [`u ruci ${OLD}`] : [], state: f.hold ? "active" : "dim" }), ...box("m", M, "mapa", { lines: [f.map ? `vodi do mesta ${f.map}` : "prazna"], state: "idle" }), ...box("b", B, "baza", { lines: [f.db], small: 14, state: f.write ? "active" : "idle" })];
      m.push(...(f.s1 ? box("s1", S1, "mesto 1", { lines: [f.s1], small: 14, state: f.bad ? "compare" : f.map === 1 ? "seen" : "dim" }) : [mark.cell("s1", S1.x, S1.y, S1.w, S1.h, "", { state: "ghost" })]));
      m.push(...(f.s2 ? box("s2", S2, "mesto 2", { lines: [f.s2], small: 14, state: "found" }) : [mark.cell("s2", S2.x, S2.y, S2.w, S2.h, "", { state: "ghost" })]));
      if (f.hold) m.push(...wire("h", K, S1, { state: f.bad ? "compare" : "active" }));
      if (f.map) m.push(...wire("g", M, f.map === 1 ? S1 : S2, { state: "active" }));
      return m;
    },
  };

  LC.start({
    title: "Cache-aside", group: "Data", home: "architecture/index.html", strict: true,
    summary: "Program sam puni keš, a izmena posle upisa u bazu obriše ključ; rok ograniči ono što brisanje ne uhvati, a po istekao ključ ide samo jedan.",
    input: {
      fields: [{ id: "a", label: "izmena A na", size: 5 }, { id: "b", label: "izmena B na", size: 5 }, { id: "order", label: "redosled (k kupac 3×, a i b po 2×)", size: 10 }, { id: "crowd", label: "kupaca kad istekne", size: 3 }],
      presets: [
        { label: "Izmene i kupac se prepletu", values: { a: "900", b: "800", order: "kkabbak", crowd: "5" } },
        { label: "Samo dve izmene", values: { a: "900", b: "800", order: "abbakkk", crowd: "3" } },
        { label: "Uski razmak", values: { a: "1200", b: "1100", order: "bbkkaak", crowd: "6" } },
        { label: "Jedno za drugim", values: { a: "900", b: "800", order: "kkkaabb", crowd: "2" } },
        { label: "Kupac između dve izmene", values: { a: "950", b: "890", order: "aakkkbb", crowd: "4" } },
      ],
      parse({ a, b, order, crowd }) {
        const int = (v, lo, hi, what) => { const t = v.trim(); if (!/^\d+$/.test(t) || +t < lo || +t > hi) throw new Error(`${what}: ceo broj od ${lo} do ${hi}.`); return +t; };
        const out = { a: int(a, 1, 9999, "Izmena A"), b: int(b, 1, 9999, "Izmena B"), crowd: int(crowd, 2, 6, "Kupaca") }, list = order.toLowerCase().replace(/[\s,]+/g, "");
        if (new Set([OLD, out.a, out.b]).size < 3) throw new Error(`Cene izmena moraju da budu različite međusobno i od ${OLD}, da bi se videlo čija je u kešu.`);
        if ([...list].sort().join("") !== "aabbkkk") throw new Error("Redosled ima tačno tri slova k, dva a i dva b, na primer kkabbak.");
        return { ...out, order: [...list] };
      },
      random(rnd) {
        const order = [..."kkkaabb"], pick = () => 1 + Math.floor(rnd() * 9998);
        for (let i = 6; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        const a = pick(), b = pick(), fix = (v, ...no) => { while (no.includes(v)) v++; return v; }, x = fix(a, OLD);
        return { a: x, b: fix(b, OLD, x), order, crowd: 2 + Math.floor(rnd() * 5) };
      },
      // Upis u oba i brisanje smeju da ostave staru cenu; ovde se iz mesta koraka računa baš koju.
      valid({ a, b, order, crowd }, answer, scene) {
        if (scene.id === "zadatak") return answer === "čitanja baze: 1 od 5; pogrešna cena: 2 puta";
        if (scene.id === "jedno") return answer === `čitanja baze: ${crowd} bez dogovora, 1 sa mestom`;
        const at = (w) => order.flatMap((x, i) => (x === w ? [i] : [])), [k1, k2, k3] = at("k"), [a1, a2] = at("a"), [b1, b2] = at("b");
        const dbAt = (t) => { const s = [[a1, a], [b1, b]].filter(([i]) => i < t).sort((x, y) => y[0] - x[0]); return s.length ? s[0][1] : OLD; }, db = dbAt(9);
        if (scene.id === "brisanje") { const next = k3 > Math.max(a2, b2) ? dbAt(k2) : db; return answer === `kupac vidi ${next}, u bazi ${db}, posle roka ${db}`; }
        const writes = [[a2, a], [b2, b], ...(k1 < Math.min(a2, b2) ? [[k3, dbAt(k2)]] : [])].sort((x, y) => y[0] - x[0]);
        return answer === `kupac vidi ${writes[0][1]}, u bazi ${db}`;
      },
    },
    scenes: [task, both, drop, single],
    compare,
    deep: {
      title: "Cache-aside, dublje",
      figures: { "Struktura": roles, "Rešenje": orphan },
      article: [
        ["Problem", `
          <p>Isti podatak stoji na dva servera koja nemaju zajedničku transakciju. Svaka izmena su dva koraka, svako punjenje keša takođe dva, i između njih rade drugi. Pitanje nije da li će se koraci preplesti, nego šta ostane kad se to desi.</p>
          <p>Posebno je neprijatno što se greška ne vidi: pogodak u kešu izgleda isto i kad je cena tačna i kad je stara tri dana.</p>`],
        ["Rešenje", `
          <p>Tri pravila, svako za svoju rupu. Izmena <b>briše</b>, pa je svejedno kojim redom izmene stignu do keša. Sve u kešu ima <b>rok</b>, pa svaka preostala greška ima kraj. Po istekao ključ ide <b>jedan</b>, pa rok ne pravi navalu.</p>
          <p>Uski razmak može i da se zatvori, ako onaj ko puni keš dokaže da ključ u međuvremenu nije obrisan. Slika pokazuje kako to radi mesto iz trećeg rešenja. U zajedničkom kešu istu ulogu ima broj koji server izda pri promašaju.</p>`],
        ["Analogija", `
          <p>Cenovnik na tezgi, prepisan iz knjige u kancelariji. Kad se cena promeni, ne traži se od svakoga da dođe i prepravi broj, jer bi dva radnika mogla da ga prepravljaju pogrešnim redom. Broj se samo <b>obriše</b>. Prvi prodavac kome zatreba ode do knjige i upiše ga. A cenovnik se ionako svako jutro prepisuje iznova, za slučaj da je neko zaboravio da obriše.</p>`],
        ["Struktura", `
          <ul><li><b>Baza</b>: jedino mesto na kom je cena sigurno tačna.</li>
          <li><b>Keš</b>: kopije sa rokom. Sme da se isprazni u svakom trenutku, i program mora i tada da radi.</li>
          <li><b>Čitanje</b>: pita keš, pa bazu, pa puni keš.</li>
          <li><b>Izmena</b>: upiše u bazu, pa obriše ključ.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Isti podaci se čitaju mnogo češće nego što se menjaju.</li>
          <li>Kratko zakasnela vrednost je prihvatljiva, i zna se koliko kratko.</li>
          <li>Čitanje iz baze je skuplje od poziva kešu, na primer zato što spaja više tabela.</li></ul>
          <p>Ne primenjuje se kad odluka zavisi od tačne vrednosti: poslednji komad na lageru, stanje na računu, pravo pristupa koje je upravo oduzeto. Tu se čita baza, a izmene čuva <a href="../optimistic_concurrency/index.html">Optimistic concurrency control</a>. Pre keša vredi pogledati i da li upitu samo nedostaje indeks.</p>`],
        ["Kako se implementira", `
          <ol><li>Sve čitanje jednog podatka stavi u jednu funkciju, i svu izmenu u jednu. Ključ koji se pravi na pet mesta jednom neće biti obrisan.</li>
          <li>U izmeni prvo potvrdi transakciju, pa obriši ključ.</li>
          <li>Svakom upisu u keš daj rok, i kad deluje da nije potreban.</li>
          <li>Rokovima dodaj mali slučajan deo. Ključevi upisani zajedno inače i isteknu zajedno.</li>
          <li>Odredi šta se radi kad keš ne odgovara: čitanje ide u bazu, uz kratak rok čekanja. Ako baza sav promet ne može da podnese, treba je i zaštititi (<a href="../circuit_breaker/index.html">Circuit breaker</a>).</li>
          <li>Prati udeo pogodaka. Nizak udeo znači da keš košta, a ne štedi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> u kešu je samo ono što je neko tražio, a ne cela tabela.</li>
          <li><b>Za:</b> prazan ili ugašen keš znači sporiji rad, a ne pogrešan.</li>
          <li><b>Protiv:</b> svaki put kojim se menja cena mora da se seti brisanja. Zaboravljen put se vidi tek kao pogrešna cena do isteka roka.</li>
          <li><b>Protiv:</b> prvi kupac posle izmene uvek čeka bazu.</li>
          <li><b>Protiv:</b> spiskovi i zbirovi zavise od mnogo artikala, pa je teško znati koje sve ključeve jedna izmena treba da obriše. Tu često ostane samo rok.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../data_structures/lru_cache/index.html"><b>LRU cache</b></a> bira ko ispada kad je keš pun. Ispadanje ne kvari tačnost: ključ koga nema samo se pročita opet.</li>
          <li><a href="../cqrs/index.html"><b>CQRS</b></a> takođe drži kopiju za čitanje, ali je popunjava iz izmena, a ne iz promašaja.</li>
          <li><a href="../optimistic_concurrency/index.html"><b>Optimistic concurrency control</b></a> rešava istu vrstu trke u bazi: zakasneo upis se prepozna po broju verzije i odbije.</li>
          <li><a href="../../memory/shared_state/index.html"><b>Shared state between threads</b></a> pokazuje šta su <code>Arc</code> i <code>Mutex</code> iz trećeg rešenja u memoriji.</li><li><a href="../consistent_hashing/index.html"><b>Consistent hashing</b></a>: na kom od više servera stoji koji ključ.</li><li><a href="../quorum/index.html"><b>Quorum reads and writes</b></a>: zaostala kopija, i kako da je čitanje prepozna.</li></ul>`],
      ],
    },
  });
})();
