// Proxy (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const WHO = { p: "pregled", i: "izvoz", s: "prodaja" };
  const monthsOf = (events) => [...new Set(events.map((e) => e.m))].sort((a, b) => a - b);
  const start = (events) => Object.fromEntries(monthsOf(events).map((m) => [m, 100 * m]));
  const answerOf = (seen, queries) => `${seen.join(" ")}, upita ${queries}`;

  // ---------- zajedničko crtanje ----------
  const SW = 68, STEP = 72, DB = { x: 590, y: 132, w: 146, h: 184 };
  const at = (y) => ({ x: 24, y, w: 110, h: 44 });
  const MID = { p: at(132), s: at(202), i: at(272) }, LOW = { p: at(132), i: at(202), s: at(272) };
  const cy = (r) => r.y + r.h / 2;
  /** Red događaja, i ispod svakog pročitan zbir ili iznos prodaje. `look(i)` daje stanje odgovora. */
  const strip = (events, f, look) => {
    const x0 = (W - (events.length * STEP - 4)) / 2, m = [mark.text("t", 24, 20, "događaji po redu, a ispod svakog pročitan zbir", { cls: "label", size: 13 })];
    events.forEach((e, i) => {
      m.push(mark.cell(`e${i}`, x0 + i * STEP, 32, SW, 30, `${WHO[e.who]} ${e.m}`, { size: 11, state: i === f.now ? "active" : i < f.done ? "seen" : "idle" }));
      if (i < f.done && (e.who === "s" || f.out[i] !== undefined)) m.push(mark.cell(`o${i}`, x0 + i * STEP, 66, SW, 28, e.who === "s" ? `+${e.amount}` : f.out[i], { size: 14, state: e.who === "s" ? "idle" : look(i) }));
    });
    return m;
  };
  const clients = (spot, f) => Object.keys(spot).flatMap((k) => box(`c${k}`, spot[k], WHO[k], { state: f.who === k ? "active" : "idle" }));
  const database = (f) => box("db", DB, "baza", { lines: [...Object.entries(f.db).map(([m, v]) => `mesec ${m}: ${v}`), `upita: ${f.queries}`], state: f.ask ? "compare" : f.write ? "active" : "idle" });
  /** Zapamćeni zbirovi: po jedno polje za svaki mesec, prazno dok ga nema. */
  const cache = (key, y, events, known, look) => monthsOf(events).map((m, i, all) => mark.cell(`${key}${m}`, 386 - (all.length * 54 - 4) / 2 + i * 54, y, 50, 32, known[m] === undefined ? `${m}: –` : `${m}:${known[m]}`, { size: 12, state: look(m) }));
  const arrow = (key, x1, y1, x2, y2, state) => mark.link(key, x1, y1, x2, y2, { arrow: true, state });

  /** Da li je zbir od prethodnog čitanja istog meseca ostao isti, pa je novi upit suvišan. */
  const needless = (events, i) => { for (let j = i - 1; j >= 0; j--) if (events[j].m === events[i].m) return events[j].who !== "s"; return false; };
  const needed = (events) => events.filter((e, i) => e.who !== "s" && !needless(events, i)).length;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Skup izveštaj koji se stalno traži", height: 340,
    lead: "Baza sabira prodaju za mesec tako što prođe kroz sve prodaje. To je sporo, a pregled i izvoz stalno traže isti mesec. Odgovor treba pamtiti, ali nikad vratiti zastareo.",
    article: [
      ["Ulaz i odgovor", `
        <p>Događaji idu redom. <code>p3</code> je pregled za mesec 3, <code>i3</code> izvoz za mesec 3, a <code>3+50</code> nova prodaja od 50 u mesecu 3. Na početku svaki mesec ima zbir 100 puta svoj broj.</p>
        <p>Odgovor su svi pročitani zbirovi i broj upita koje je baza izvršila. Zbirovi moraju biti tačni u trenutku čitanja, a upita treba da bude što manje.</p>`],
      ["Kada upit može da se preskoči", `
        <p>Zbir se menja samo prodajom u istom mesecu. Između dva čitanja bez takve prodaje odgovor je isti, pa drugi upit ne donosi ništa novo. Prodaja u <b>drugom</b> mesecu ne smeta.</p>
        <p>Zato treba znati dve stvari: ko je šta već pitao, i ko je šta upisao. Teškoća je što se to dešava na različitim mestima u programu.</p>`],
      ["Zašto je pogrešno gore od sporog", `
        <p>Spor izveštaj svi primete. Izveštaj sa jučerašnjim zbirom izgleda potpuno ispravno, i niko ne pita ništa dok se brojevi ne uporede sa drugim izvorom.</p>`],
    ],
    frames(input) {
      const { events } = input, db = start(events), f = [], out = {};
      let queries = 0;
      const push = (extra) => f.push({ done: 0, now: -1, db: { ...db }, queries, out: { ...out }, ...extra });
      push({ say: `Dva mesta čitaju isti mesečni zbir, a treće dodaje prodaju. Svaki zbir baza računa iznova, iz svih prodaja.` });
      events.forEach((e, i) => {
        if (e.who === "s") {
          db[e.m] += e.amount;
          push({ done: i + 1, now: i, who: "s", write: true, say: `Prodaja od ${code(e.amount)} u mesecu ${e.m}. Zbir je sada ${code(db[e.m])}, i sve što je o tom mesecu ranije pročitano <b>više ne važi</b>.` });
          return;
        }
        queries++;
        out[i] = db[e.m];
        push({ done: i + 1, now: i, who: e.who, ask: true, say: needless(events, i)
          ? `${WHO[e.who] === "izvoz" ? "Izvoz" : "Pregled"} traži mesec ${e.m}. Od prošlog pitanja se ništa nije promenilo, pa je ovaj upit <b>suvišan</b>.`
          : `${WHO[e.who] === "izvoz" ? "Izvoz" : "Pregled"} traži mesec ${e.m}. ${events.slice(0, i).some((b) => b.who === "s" && b.m === e.m) ? "Posle prodaje ovaj zbir još niko nije pročitao" : "Ovaj zbir još niko nije pročitao"}, pa je upit potreban.` });
      });
      push({ done: events.length, end: true, answer: answerOf(Object.values(out), queries), say: `Upita je bilo ${code(queries)}, a potrebnih ${code(needed(events))}. Isprekidani odgovori su već bili poznati. Cilj: isti zbirovi, samo sa potrebnim upitima.` });
      return f;
    },
    draw(f, { events }) {
      const m = [...strip(events, f, (i) => (needless(events, i) ? "ghost" : "found")), ...clients(LOW, f), ...database(f)];
      for (const k of "pis") m.push(arrow(`a${k}`, 137, cy(LOW[k]), DB.x - 3, cy(LOW[k]), f.who === k ? "active" : "idle"));
      m.push(mark.text("l1", 300, cy(LOW.p) - 8, "total(mesec)", { size: 12 }), mark.text("l2", 300, cy(LOW.i) - 8, "total(mesec)", { size: 12 }), mark.text("l3", 300, cy(LOW.s) - 8, "add(mesec, iznos)", { size: 12 }));
      return m;
    },
  };

  // ---------- 1. keš kod svakog čitaoca ----------
  const manual = {
    id: "rucno", tab: "1. Bez obrasca", name: "Keš kod svakog čitaoca", file: "manual", title: "Svako pamti za sebe", height: 340,
    time: "O(n)", space: "O(m)",
    lead: "Pregled je prvi bio spor, pa je dobio svoj keš i brisanje pri prodaji. Kasnije je i izvoz dobio keš, po ugledu na pregled. Prodaja za njega nije saznala.",
    pro: "Najkraće dok je čitalac jedan; keš stoji tačno tamo gde se koristi", con: "Upis mora da zna za svaki keš u programu; zaboravljen keš zauvek vraća stari zbir; svaki čitalac plaća svoj prvi upit",
    article: [
      ["Kako se do ovoga dođe", `
        <p>Svaki korak je bio razuman. Prvi keš je ispravan, sa brisanjem na pravom mestu. Drugi je prepisan sa prvog, i sam za sebe je isto ispravan. Greška nije ni u jednom od njih, nego u funkciji <code>sale</code>, koju u toj izmeni niko nije otvorio.</p>`],
      ["Šta tačno pukne", `
        <p>U početnom primeru izvoz pročita 300 pre prodaje i zapamti to. Prodaja od 50 obriše samo keš pregleda. Pregled posle toga kaže 350, a izvoz i dalje 300. Dva izveštaja iz istog programa, u istom trenutku, daju različit zbir.</p>
        <p>Test za izvoz prolazi, ako ne sadrži prodaju između dva čitanja. A ko piše test za keš, obično proverava da je drugo čitanje brzo.</p>`],
      ["Ni uštede nema koliko se čini", `
        <p>Pošto su keševi odvojeni, isti mesec se računa po jednom za svakog čitaoca. Sa pet čitalaca to je pet upita za isti odgovor.</p>`],
      ["Kada je ovo u redu", `
        <p>Kad je čitalac jedan i upis stoji odmah pored njega, u istom modulu. Tada se oba mesta vide odjednom, i poseban tip bi bio višak.</p>`],
      ["Složenost", "<p>Za n događaja i m meseci: po jedno traženje u mapi za događaj, i najviše po m zapamćenih zbirova za svakog čitaoca. Upit prolazi kroz sve prodaje i broji se odvojeno.</p>"],
    ],
    frames(input) {
      const { events } = input, db = start(events), known = { p: {}, i: {} }, f = [], out = {}, wrong = [];
      let queries = 0;
      const push = (extra) => f.push({ now: -1, db: { ...db }, queries, known: { p: { ...known.p }, i: { ...known.i } }, out: { ...out }, wrong: [...wrong], ...extra });
      events.forEach((e, i) => {
        if (e.who === "s") {
          db[e.m] += e.amount;
          const had = known.p[e.m] !== undefined, stale = known.i[e.m] !== undefined;
          delete known.p[e.m];
          push({ done: i + 1, now: i, who: "s", m: e.m, write: true, clear: true, hl: ["self.seen_by_dashboard.remove(&month);"], say: `Baza sada ima ${code(db[e.m])}. ${had ? "Keš pregleda je obrisan" : "Keš pregleda je za taj mesec ionako prazan"}. ${stale ? `Keš izvoza <b>nije</b>: u njemu i dalje piše ${code(known.i[e.m])}.` : "Za keš izvoza ova funkcija ne zna, ali u njemu još nema šta da zastari."}` });
          return;
        }
        const mine = known[e.who], name = e.who === "p" ? "Pregled" : "Izvoz";
        if (mine[e.m] !== undefined) {
          out[i] = mine[e.m];
          if (out[i] !== db[e.m]) wrong.push(i);
          push({ done: i + 1, now: i, who: e.who, m: e.m, hl: [e.who === "p" ? "if let Some(&total) = self.seen_by_dashboard.get(&month) {" : "if let Some(&total) = self.seen_by_export.get(&month) {"], say: out[i] === db[e.m]
            ? `${name} nalazi mesec ${e.m} u svom kešu i vraća ${code(out[i])}, bez upita.`
            : `${name} nalazi mesec ${e.m} u svom kešu i vraća ${code(out[i])}. U bazi je ${code(db[e.m])}: odgovor je <b>zastareo</b>, a ništa na njemu to ne pokazuje.` });
          return;
        }
        const other = known[e.who === "p" ? "i" : "p"][e.m];
        push({ done: i, now: i, who: e.who, m: e.m, miss: true, hl: [e.who === "p" ? "if let Some(&total) = self.seen_by_dashboard.get(&month) {" : "if let Some(&total) = self.seen_by_export.get(&month) {"], say: `${name} traži mesec ${e.m}. U njegovom kešu ga nema${other === undefined ? "" : other === db[e.m] ? ", iako ga onaj drugi ima" : ". Onaj drugi ga ima, ali zastareo"}.` });
        queries++;
        mine[e.m] = out[i] = db[e.m];
        push({ done: i + 1, now: i, who: e.who, m: e.m, ask: true, hl: [e.who === "p" ? "self.seen_by_dashboard.insert(month, total);" : "self.seen_by_export.insert(month, total);"], say: `Baza računa ${code(out[i])}, i ${e.who === "p" ? "pregled" : "izvoz"} to pamti samo za sebe. Upita: ${code(queries)}.` });
      });
      push({ done: events.length, end: true, answer: answerOf(Object.values(out), queries), say: `${wrong.length ? `Pogrešnih odgovora: ${code(wrong.length)}.` : "Ovog puta su svi odgovori tačni, ali samo zato što izvoz nije čitao isti mesec i pre i posle prodaje."} Upita je ${code(queries)}, a potrebnih ${code(needed(events))}.` });
      return f;
    },
    draw(f, { events }) {
      const m = [...strip(events, f, (i) => (f.wrong.includes(i) ? "compare" : "found")), ...clients(MID, f), ...database(f)], on = (k) => (f.who === k ? "active" : "idle");
      const n = monthsOf(events).length, left = 386 - (n * 54 - 4) / 2 - 3, right = 386 + (n * 54 - 4) / 2 + 3;
      for (const k of "pi") {
        const y = cy(MID[k]), stale = (mo) => f.known[k][mo] !== undefined && f.known[k][mo] !== f.db[mo];
        m.push(arrow(`a${k}`, 137, y, left, y, on(k)), arrow(`b${k}`, right, y, DB.x - 3, y, f.who === k && f.ask ? "active" : "idle"));
        m.push(mark.text(`k${k}`, 386, y - 24, k === "p" ? "keš pregleda" : "keš izvoza", { anchor: "middle", size: 12, cls: "label" }));
        m.push(...cache(k, y - 16, events, f.known[k], (mo) => (stale(mo) ? "compare" : f.who === k && f.m === mo ? (f.miss ? "active" : "found") : f.known[k][mo] === undefined ? "ghost" : "seen")));
      }
      m.push(arrow("as", 137, cy(MID.s), DB.x - 3, cy(MID.s), on("s")), arrow("clr", 386, cy(MID.s), 386, 173, f.clear ? "active" : "idle"), mark.text("cl", 396, 202, "briše", { size: 12 }));
      return m;
    },
  };

  // ---------- 2. proxy ----------
  const proxy = {
    id: "omotac", tab: "2. Proxy", name: "Proxy ispred baze", file: "proxy", title: "Jedna vrata za čitanje i upis", height: 340,
    time: "O(n)", space: "O(m)", best: true,
    lead: "Ispred baze stoji objekat koji ima iste metode. Svi idu kroz njega: čitanje, jer tu je keš, i upis, jer tako keš sazna šta je zastarelo.",
    pro: "Keš i pravilo o brisanju stoje na jednom mestu; čitaoci se ne menjaju i dele isti odgovor", con: "Važi samo ako zaista svi idu kroz njega; trait mora da ima sve metode; iza poziva se ne vidi da li je skup",
    article: [
      ["Ideja", `
        <p><code>CachedReports</code> ima isti trait kao baza, <code>Reports</code>, i drži bazu u sebi. Pregled i izvoz primaju <code>&amp;mut dyn Reports</code> i ne znaju ko odgovara. Zato se proxy ubacuje na jednom mestu, tamo gde se program sastavlja.</p>`],
      ["Zašto je odgovor uvek tačan", `
        <p>Zbir za mesec se menja samo kroz <code>add</code>. Taj poziv prolazi kroz proxy, koji upiše i odmah obriše zapamćeno za taj mesec. Zato ono što je u kešu uvek odgovara bazi.</p>
        <p>Ceo dokaz stoji na reči „samo“. U Rustu je čuva vlasništvo: baza je predata proxy-ju, polje <code>inner</code> je privatno, a metoda <code>inner()</code> daje samo <code>&amp;R</code>. Pored proxy-ja se ne može upisati.</p>`],
      ["Proxy ili Decorator", `
        <p>Oblik je isti: omotač sa istim trait-om. Razlika je u nameri. Dekorator uvek prosledi poziv i doda nešto svoje, a slojeve slaže onaj ko ga koristi. Proxy odlučuje <b>da li</b> i <b>kad</b> će original uopšte biti pozvan, i obično njime upravlja: sam ga pravi, čuva ili od nekoga krije.</p>
        <p>Ovde se to vidi po tome što baza za većinu pitanja i ne sazna da su postavljena.</p>`],
      ["Zamke", `
        <ul><li><b>Upis mimo programa.</b> Ako u istu bazu piše i drugi program, proxy to ne vidi. Tada zapamćeno mora da ima rok trajanja, ili da se ne pamti.</li>
        <li><b>Nova metoda koja menja podatke.</b> Kad trait dobije <code>delete_month</code>, prevodilac traži da je proxy napiše, ali ne i da u njoj obriše keš.</li>
        <li><b>Keš raste.</b> Meseci je malo. Za ključeve kojih ima neograničeno treba i granica veličine.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>total</code> traži <code>&amp;mut self</code>, jer čitanje menja keš. Ako klijenti smeju da imaju samo <code>&amp;self</code>, mapa ide u <code>RefCell</code>, a za više niti u <code>Mutex</code>.</p>
        <p>Proxy je opšti po <code>R</code>, pa testu može da se da lažna baza koja broji pozive, i pri tom nema kutije ni poziva kroz tabelu prema unutra.</p>`],
      ["Složenost", "<p>Za n događaja i m meseci: jedno traženje u mapi po događaju i najviše m zapamćenih zbirova. Upita je tačno onoliko koliko ima prvih čitanja posle izmene.</p>"],
    ],
    frames: (input) => cached(input, {
      hit: "if let Some(&total) = self.known.get(&month) {", load: "let total = self.inner.total(month);", forget: "self.known.remove(&month);",
      sale: (had) => `Prodaja ide <b>kroz proxy</b>, pa on ${had ? "zna da zapamćeni zbir više ne važi, i briše ga" : "proverava i keš; za taj mesec nema šta da se obriše"}.`,
      end: "Svaki odgovor je tačan, a čitaoci nisu menjani.",
    }),
    draw(f, { events }) {
      const P = { x: 236, y: 132, w: 300, h: 184 }, m = [...strip(events, f, () => "found"), ...clients(LOW, f), mark.cell("px", P.x, P.y, P.w, P.h, "", { state: f.who ? "seen" : "idle" })];
      m.push(mark.text("pn", 386, 160, "CachedReports", { anchor: "middle", size: 15, cls: "strong" }), mark.text("pk", 386, 262, "zapamćeno po mesecu", { anchor: "middle", size: 12, cls: "label" }));
      m.push(...cache("k", 208, events, f.known, (mo) => look(f, mo)), ...database(f));
      for (const k of "pis") m.push(arrow(`a${k}`, 137, cy(LOW[k]), P.x - 3, cy(LOW[k]), f.who === k ? "active" : "idle"));
      m.push(arrow("in", P.x + P.w + 3, 224, DB.x - 3, 224, f.ask || f.write ? "active" : "idle"));
      return m;
    },
  };
  const look = (f, mo) => (f.m === mo ? (f.miss || f.write ? "active" : "found") : f.known[mo] === undefined ? "ghost" : "seen");
  /** Zajednički keš: isti tok za proxy i za keš oko funkcije, sa različitim redovima koda. */
  function cached({ events }, text) {
    const db = start(events), known = {}, f = [], out = {};
    let queries = 0;
    const push = (extra) => f.push({ now: -1, db: { ...db }, queries, known: { ...known }, out: { ...out }, ...extra });
    events.forEach((e, i) => {
      const name = e.who === "p" ? "Pregled" : "Izvoz";
      if (e.who === "s") {
        const had = known[e.m] !== undefined;
        db[e.m] += e.amount;
        delete known[e.m];
        push({ done: i + 1, now: i, who: "s", m: e.m, write: true, hl: [text.forget], say: `${text.sale(had, e.m)} U bazi je sada ${code(db[e.m])}.` });
        return;
      }
      if (known[e.m] !== undefined) {
        out[i] = known[e.m];
        const asked = events.slice(0, i).some((b) => b.who === e.who && b.m === e.m);
        push({ done: i + 1, now: i, who: e.who, m: e.m, hl: [text.hit], say: `${name} traži mesec ${e.m} i odmah dobija ${code(out[i])}. ${asked ? "Baza za ovo pitanje i ne sazna." : "Pitao je prvi put, ali je odgovor <b>već tu</b>, jer je keš zajednički."}` });
        return;
      }
      push({ done: i, now: i, who: e.who, m: e.m, miss: true, hl: [text.hit], say: `${name} traži mesec ${e.m}. Zapamćenog zbira nema, pa mora do baze.` });
      queries++;
      known[e.m] = out[i] = db[e.m];
      push({ done: i + 1, now: i, who: e.who, m: e.m, ask: true, hl: [text.load], say: `Baza računa ${code(out[i])}. Odgovor se zapamti, pa vrati. Upita: ${code(queries)}.` });
    });
    push({ done: events.length, end: true, answer: answerOf(Object.values(out), queries), say: `Upita je ${code(queries)}, tačno koliko je i potrebno. ${text.end}` });
    return f;
  }

  // ---------- 3. keš oko funkcije ----------
  const memo = {
    id: "funkcija", tab: "3. Keš oko funkcije", name: "Keš oko funkcije", file: "memo", title: "Omotana je jedna funkcija, a ne ceo objekat", height: 340,
    time: "O(n)", space: "O(m)",
    lead: "Ako je skup samo jedan poziv, dovoljno je omotati njega. <code>Memo</code> prima zatvorenje i pamti šta je vratilo. Za trait i za bazu ne zna, pa ni za upis.",
    pro: "Dvadesetak redova bez trait-a, radi za svaku funkciju od broja do broja", con: "Brisanje je na onome ko upisuje, kao i bez obrasca; čitaoci moraju da znaju da drže Memo, a ne bazu",
    article: [
      ["Ideja", `
        <p>Proxy se ovde svede na jedno polje i jednu mapu. Umesto trait-a sa svim metodama, tu je <code>F: FnMut(u32) -&gt; u32</code>. Šta je iza zatvorenja, baza ili fajl, ne piše nigde u tipu <code>Memo</code>.</p>`],
      ["Šta je izgubljeno", `
        <p>Upis više ne prolazi kroz omotač. Ko menja podatke, mora i da pozove <code>forget</code>. Na stranici se to radi svaki put, pa je rezultat isti kao kod proxy-ja. U programu je to pravilo koje niko ne proverava, dakle ista vrsta greške kao u prvom rešenju.</p>
        <p>Ipak je bolje od prvog rešenja: keš je jedan, pa treba zapamtiti jedno brisanje, a ne po jedno za svakog čitaoca.</p>`],
      ["Kada je ovo prava mera", `
        <p>Kad se podaci ne menjaju. Zbir za prošlu godinu, sadržaj fajla sa podešavanjima, skupa formula: tu nema šta da zastari, pa zaboravljen <code>forget</code> ne postoji kao greška.</p>
        <p>Za jednu jedinu vrednost biblioteka ima gotovo: <code>LazyLock</code> je napravi pri prvom korišćenju, a <code>OnceLock</code> kad je neko prvi put upiše.</p>`],
      ["Detalji u Rustu", `
        <p>Zatvorenje koje uzme <code>&amp;mut</code> bazu drži je zauzetu dok god <code>Memo</code> postoji, pa prodaja ne može da se upiše. Zato u testu baza stoji u <code>RefCell</code>. To je znak da keš i upis pripadaju istom objektu, odnosno da ovom primeru više odgovara proxy.</p>`],
      ["Složenost", "<p>Ista kao kod proxy-ja: jedno traženje u mapi po događaju, i najviše m zapamćenih zbirova.</p>"],
    ],
    frames: (input) => cached(input, {
      hit: "if let Some(&value) = self.known.get(&key) {", load: "let value = (self.load)(key);", forget: "self.known.remove(&key);",
      sale: (had, m) => `Prodaja ide <b>pravo u bazu</b>. Onaj ko upisuje mora sam da pozove ${code(`forget(${m})`)}${had ? ", inače ostaje stari zbir" : ", iako ovog puta nema šta da se obriše"}.`,
      end: "Ali samo zato što uz svaku prodaju stoji i <code>forget</code>.",
    }),
    draw(f, { events }) {
      const P = { x: 236, y: 132, w: 300, h: 114 }, m = [...strip(events, f, () => "found"), ...clients(LOW, f), mark.cell("px", P.x, P.y, P.w, P.h, "", { state: f.who && f.who !== "s" ? "seen" : "idle" })];
      m.push(mark.text("pn", 386, 156, "Memo<F>", { anchor: "middle", size: 15, cls: "strong" }), ...cache("k", 173, events, f.known, (mo) => look(f, mo)), mark.text("pk", 386, 230, "zapamćeno po ključu", { anchor: "middle", size: 12, cls: "label" }), ...database(f));
      for (const k of "pi") m.push(arrow(`a${k}`, 137, cy(LOW[k]), P.x - 3, cy(LOW[k]), f.who === k ? "active" : "idle"));
      m.push(arrow("in", P.x + P.w + 3, 189, DB.x - 3, 189, f.ask ? "active" : "idle"), arrow("as", 137, 294, DB.x - 3, 294, f.write ? "active" : "idle"), arrow("fg", 386, 294, 386, 249, f.write ? "active" : "idle"), mark.text("fl", 396, 278, "forget", { size: 12 }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: proxy ispred baze",
    verdict: () => `<p>Keš je lako napisati, a teško na vreme obrisati. Proxy je jedino od tri rešenja gde upis prolazi kroz isto mesto kao i čitanje, pa brisanje ne zavisi od toga da li se neko setio. U početnom primeru odgovara tačno sa 2 upita; keš kod svakog čitaoca pravi 3 i poslednji odgovor mu je pogrešan.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad se podaci ne menjaju, ili je skupa samo jedna funkcija. Trait i omotač su tada višak, dovoljan je keš oko funkcije ili <code>LazyLock</code>.</li>
      <li><b>Šta ne rešava:</b> upis iz drugog programa. Proxy zna samo za ono što prođe kroz njega.</li>
      <li><b>Brzina nije merena.</b> Broje se upiti, jer je pretpostavka zadatka da su oni skupi.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>keš kod čitaoca</th><th>proxy</th><th>keš oko funkcije</th></tr></thead><tbody>
        <tr><td>treći čitalac</td><td>nov keš i još jedno brisanje u <code>sale</code></td><td>ništa</td><td>ništa, ako mu se da isti <code>Memo</code></td></tr>
        <tr><td>još jedno mesto koje upisuje</td><td>mora da zna za sve keševe</td><td>ništa</td><td>mora da pozove <code>forget</code></td></tr>
        <tr><td>isključi keš zbog provere</td><td>izmena svakog čitaoca</td><td>jedan red pri sastavljanju</td><td>izmena mesta gde se pravi</td></tr>
        <tr><td>rok trajanja od 5 minuta</td><td>u svakom kešu</td><td>u proxy-ju</td><td>u <code>Memo</code></td></tr>
        <tr><td>i spisak kupaca je spor</td><td>nov keš svuda</td><td>nova metoda u trait-u i proxy-ju</td><td>još jedan <code>Memo</code></td></tr>
        <tr><td>zabrani izvoz nekim korisnicima</td><td>provera u izvozu</td><td>još jedan proxy ispred</td><td>ne pripada tu</td></tr></tbody></table>`],
      ["Primeri iz standardne biblioteke", `
        <p><code>LazyLock&lt;T&gt;</code> je proxy koji odlaže pravljenje. Prvi pristup napravi vrednost, a svi posle dobiju istu. Koristi se kao da je <code>&amp;T</code>, pa kod koji ga čita ne vidi razliku. U testu se vidi da pre prvog čitanja nije napravljeno ništa.</p>
        <p><code>MutexGuard</code> je proxy drugačije vrste: ponaša se kao podatak koji čuva, a uz to otključa katanac kad nestane. <code>Rc&lt;T&gt;</code> isto tako stoji umesto vrednosti i usput broji vlasnike. Sva tri to postižu kroz <code>Deref</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Keš u samoj bazi.</b> Kad je tip tvoj i keš treba uvek, polje <code>known</code> može da stoji u <code>Database</code>. Gubi se mogućnost da se koristi bez keša.</li>
        <li><b>Zbir koji se održava pri upisu.</b> Za sabiranje je to najbolje: <code>add</code> doda iznos na gotov zbir i skupog upita više nema. Izostavljeno je jer važi samo za račun koji se može dopuniti, a ovde je tema šta kad ne može.</li>
        <li><b>Proxy kroz <code>Deref</code>.</b> Zgodan je za čitanje kao kod <code>LazyLock</code>, ali ne vidi koja je metoda pozvana, pa ne zna šta da obriše.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 24, y: 24, w: 150, h: 54 }, subject: { x: 305, y: 24, w: 170, h: 54 }, proxy: { x: 150, y: 160, w: 190, h: 60 }, real: { x: 520, y: 160, w: 190, h: 60 } };
  const structure = {
    label: "Uloge u obrascu Proxy i veze među njima", height: 246,
    frames: () => [
      { on: ["client", "subject"], w: ["uses"], say: "<b>Client</b> zna samo za trait, <b>Subject</b>. Traži zbir, i ne pita ko ga računa." },
      { on: ["subject", "real"], w: ["r"], say: "<b>RealSubject</b> je baza. Radi pravi posao, i ne zna da ispred nje može nešto da stoji." },
      { on: ["subject", "proxy"], w: ["p"], say: "<b>Proxy</b> ima isti trait, pa klijent može da ga dobije umesto baze." },
      { on: ["proxy", "real"], w: ["own"], say: "Proxy drži original i odlučuje da li ga zove. Poziv koji ne prođe ovu strelicu za bazu se nije ni dogodio." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), g = (k) => (f.w.includes(k) ? "active" : "idle");
      return [
        ...box("client", S.client, "dashboard", { lines: ["Client"], state: st("client") }), ...box("subject", S.subject, "trait Reports", { lines: ["Subject"], state: st("subject") }),
        ...box("proxy", S.proxy, "CachedReports", { lines: ["Proxy"], state: st("proxy") }), ...box("real", S.real, "Database", { lines: ["RealSubject"], state: st("real") }),
        ...wire("uses", S.client, S.subject, { state: g("uses") }), ...wire("p", S.proxy, S.subject, { state: g("p") }), ...wire("r", S.real, S.subject, { state: g("r") }), ...wire("own", S.proxy, S.real, { state: g("own") }),
        mark.text("ol", 430, 182, "inner", { anchor: "middle", size: 12 }),
      ];
    },
  };
  // Vrste proxy-ja: odloženo pravljenje i provera prava.
  const V = { a: { x: 24, y: 30, w: 150, h: 50 }, b: { x: 24, y: 130, w: 150, h: 50 }, p: { x: 300, y: 76, w: 150, h: 60 }, r: { x: 580, y: 76, w: 156, h: 60 } };
  const kinds = {
    label: "Proxy odlučuje kad i da li", height: 210,
    frames: () => [
      { step: 0, say: "Isti oblik, drugi razlog. Ovaj proxy čuva arhivu koja se dugo učitava. Na početku je <b>nema</b>: napravljen je samo proxy." },
      { step: 1, say: "Prvi poziv: proxy sada pravi original, pa mu prosledi pitanje. Ako poziva nikad ne bude, cena se nikad ne plati." },
      { step: 2, say: "Drugi poziv ide istom putem, ali je original već tu. To radi <code>LazyLock</code>." },
      { step: 3, say: "Gost nema pravo na arhivu, i proxy ga odbija. Original <b>nije pozvan</b>. Dekorator bi poziv uvek prosledio, i samo bi mu nešto dodao." },
    ],
    draw(f) {
      const s = f.step, user = s === 1 || s === 2, m = [];
      m.push(...box("a", V.a, "zaposleni", { state: user ? "active" : "idle" }), ...box("b", V.b, "gost", { state: s === 3 ? "compare" : "idle" }));
      m.push(...box("p", V.p, "proxy", { lines: [["prazan", "pravi", "prosleđuje", "odbija"][s]], state: s === 3 ? "compare" : user ? "active" : "idle" }));
      m.push(...box("r", V.r, "arhiva", { lines: [["ne postoji", "nastaje", "već tu", "ne zna"][s]], state: ["ghost", "active", "found", "seen"][s] }));
      m.push(...wire("wa", V.a, V.p, { state: user ? "active" : "idle" }), ...wire("wb", V.b, V.p, { state: s === 3 ? "compare" : "idle" }));
      if (user) m.push(...wire("wr", V.p, V.r, { state: "active" }));
      return m;
    },
  };

  /** Tekst kao `p3 i3 3+50` u spisak događaja. */
  function parse({ events }) {
    const parts = events.trim().split(/[\s,]+/).filter(Boolean);
    const list = parts.map((t) => {
      const read = /^([pi])([1-5])$/.exec(t), sale = /^([1-5])\+(\d{1,3})$/.exec(t);
      if (read) return { who: read[1], m: +read[2] };
      if (sale && +sale[2] > 0) return { who: "s", m: +sale[1], amount: +sale[2] };
      throw new Error(`Ne razumem „${t}“. Primeri: p3 (pregled), i3 (izvoz), 3+50 (prodaja); meseci su 1 do 5.`);
    });
    if (list.length < 2 || list.length > 10) throw new Error("Treba od 2 do 10 događaja.");
    if (list.every((e) => e.who === "s")) throw new Error("Bar jedan događaj treba da bude čitanje.");
    return { events: list };
  }

  LC.start({
    title: "Proxy", group: "Structural", home: "patterns/index.html", strict: true,
    summary: "Ispred pravog objekta stoji zamenik sa istim metodama, koji odlučuje kada i da li će original uopšte biti pozvan.",
    input: {
      fields: [{ id: "events", label: "događaji", size: 34 }],
      presets: [
        { label: "Izvoz pre i posle prodaje", values: { events: "p3 i3 p3 3+50 p3 i3" } },
        { label: "Prodaja u drugom mesecu", values: { events: "p3 i3 4+50 p3 i3 p4" } },
        { label: "Samo čitanje", values: { events: "p1 i1 p1 i1 p1" } },
        { label: "Prodaja posle svakog čitanja", values: { events: "p2 2+10 p2 2+10 p2" } },
      ],
      parse,
      random(rnd) {
        const months = 1 + Math.floor(rnd() * 5), pick = () => 1 + Math.floor(rnd() * months);
        return parse({ events: Array.from({ length: 2 + Math.floor(rnd() * 9) }, (_, i) => (i && rnd() < 0.35 ? `${pick()}+${1 + Math.floor(rnd() * 99)}` : `${rnd() < 0.5 ? "p" : "i"}${pick()}`)).join(" ") });
      },
      // Odgovor iz definicije, bez keša: za svako čitanje saberi prodaje koje su do tada upisane.
      valid({ events }, answer, scene) {
        const sumAt = (i, m) => 100 * m + events.slice(0, i).reduce((s, e) => s + (e.who === "s" && e.m === m ? e.amount : 0), 0);
        const seen = [];
        let queries = 0;
        events.forEach((e, i) => {
          if (e.who === "s") return;
          const before = events.slice(0, i), sold = before.findLastIndex((b) => b.who === "s" && b.m === e.m);
          const same = (b) => b.m === e.m && b.who !== "s" && (scene.id !== "rucno" || b.who === e.who);
          const first = before.findIndex(same), forever = scene.id === "rucno" && e.who === "i";
          seen.push(forever && first >= 0 ? sumAt(first, e.m) : sumAt(i, e.m));
          if (scene.id === "zadatak" || (forever ? first < 0 : before.findLastIndex(same) <= sold)) queries++;
        });
        return answer === `${seen.join(" ")}, upita ${queries}`;
      },
    },
    scenes: [task, manual, proxy, memo],
    compare,
    deep: {
      title: "Proxy, dublje",
      figures: { "Struktura": structure, "Rešenje": kinds },
      article: [
        ["Problem", `
          <p>Objekat je dobar, ali put do njega nije: skup je, daleko je, ne sme svako da ga zove, ili nema razloga da postoji dok ga niko ne zatraži. Ako se o tome brine svaki klijent, isto pravilo se piše više puta, i pre ili kasnije ga neko izostavi.</p>
          <p>U primeru sa stranice pravilo je „posle prodaje zaboravi zbir“. Izostavljeno je jednom, i dva izveštaja su se razišla.</p>`],
        ["Rešenje", `
          <p>Napravi se zamenik koji ima iste metode i stoji ispred originala. Klijent zove njega. Zamenik primeni pravilo, pa original zove samo kad je potrebno.</p>
          <p>Razlozi se razlikuju, a oblik ostaje: keš (glavni primer), odloženo pravljenje i provera prava (na figuri), ili objekat na drugom računaru, kad zamenik poziv pretvara u poruku preko mreže.</p>`],
        ["Analogija", `
          <p>Bankovna kartica stoji umesto novca na računu. Njome se plaća kao i novcem, ali ona prvo proveri da li je dozvoljeno i koliko ima. Prodavac radi isto u oba slučaja, a do računa u banci ne dolazi svako ko dođe do kase.</p>`],
        ["Struktura", `
          <ul><li><b>Subject</b>: trait <code>Reports</code>.</li>
          <li><b>RealSubject</b>: <code>Database</code>.</li>
          <li><b>Proxy</b>: <code>CachedReports</code>, sa originalom u polju <code>inner</code>.</li>
          <li><b>Client</b>: <code>dashboard</code> i <code>export</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Isti skup odgovor traži više mesta, a podaci se menjaju kroz isti objekat.</li>
          <li>Objekat je skup za pravljenje i možda neće ni zatrebati.</li>
          <li>Pristup zavisi od toga ko pita, a original o korisnicima ne treba da zna ništa.</li></ul>
          <p>Ne primenjuje se kad je original brz i svako sme da ga zove. Ne primenjuje se ni da bi se sakrila mreža: poziv koji može da traje sekundu ili da ne uspe treba da izgleda tako, pa metoda vraća <code>Result</code>.</p>`],
        ["Kako se implementira", `
          <ol><li>Izdvoj trait sa metodama koje klijenti zaista zovu, i čitanja i upise.</li>
          <li>Napiši proxy sa originalom u privatnom polju. Ako original pravi sam proxy, polje je <code>LazyLock</code> ili <code>Option</code>.</li>
          <li>Za svaku metodu odluči: prosledi, odgovori sam, ili odbij. Za svaku koja menja podatke zapiši i šta se time poništava.</li>
          <li>Predaj original proxy-ju kao vlasniku, da niko drugi ne može da ga menja.</li>
          <li>Testiraj poređenjem: isti niz poziva kroz original i kroz proxy mora da da iste odgovore. Posebno prebroj pozive originala.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pravilo o pristupu je na jednom mestu i testira se bez klijenata.</li>
          <li><b>Za:</b> uključuje se i isključuje tamo gde se program sastavlja.</li>
          <li><b>Protiv:</b> isti poziv je nekad trenutan, a nekad spor, i iz koda klijenta se ne vidi kada.</li>
          <li><b>Protiv:</b> ko dođe do originala zaobilaznim putem, ruši pretpostavku na kojoj keš počiva.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../decorator/index.html"><b>Decorator</b></a> ima isti oblik, ali dodaje ponašanje i uvek prosledi poziv. Slojeve slaže klijent, dok proxy obično sam upravlja originalom.</li>
          <li><a href="../adapter/index.html"><b>Adapter</b></a> menja metode koje klijent vidi. Proxy ih ostavlja istim.</li>
          <li><a href="../facade/index.html"><b>Facade</b></a> isto stoji ispred, ali ispred više delova, i nudi nov, jednostavniji poziv.</li>
          <li><a href="../flyweight/index.html"><b>Flyweight</b></a> takođe vraća već napravljeno, da bi uštedeo memoriju, a ne pozive.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/proxy" target="_blank" rel="noopener">Proxy</a>.</p>`],
      ],
    },
  });
})();
