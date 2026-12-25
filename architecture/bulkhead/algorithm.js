// Bulkhead: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  // Isto kao u src/ i u testovima.
  const WORKERS = 4, DEADLINE = 10;
  const names = (list) => list.map((r) => code(r.name)).join(", ").replace(/, ([^,]*)$/, " i $1");
  const many = (list, one, more) => (list.length === 1 ? one : more);

  // ---------- račun ----------
  /** Jedan red po zahtevu: kad je stigao, ko ga je uzeo, od kad do kad, i da li je odbijen. */
  const simulate = (kind, { asks, slow, room }) => {
    const free = Array(WORKERS).fill(0), slots = Array(room).fill(0);
    return asks.map((a) => {
      const price = a.name[0] === "c", team = kind !== "split" ? [0, 1, 2, 3] : [0, 1, 2, 3].filter((i) => (i < room) === price);
      // Slobodan radnik sa najmanjim brojem, ili onaj koji se prvi oslobodi.
      const lane = team.find((i) => free[i] <= a.at) ?? team.reduce((b, i) => (free[i] < free[b] ? i : b));
      const start = Math.max(a.at, free[lane]), row = { ...a, price, lane, start, done: start + (price ? slow : 1), refused: false };
      if (price && kind === "split" && start > a.at) return { ...row, start: a.at, done: a.at, refused: true };
      if (price && kind === "limit") {
        const slot = slots.findIndex((until) => until <= start);
        if (slot < 0) { free[lane] = start; return { ...row, done: start, refused: true }; }
        slots[slot] = row.done; row.slot = slot;
      }
      free[lane] = row.done;
      return row;
    });
  };
  const count = (rows) => ({ wait: Math.max(0, ...rows.filter((r) => !r.price).map((r) => r.start - r.at)), got: rows.filter((r) => r.price && !r.refused).length, bare: rows.filter((r) => r.refused).length });
  const line = (rows) => { const c = count(rows); return `katalog čeka najviše ${c.wait} s; cena: ${c.got}, bez cene: ${c.bare}`; };
  /** Koliko poziva kuriru traje u istom trenutku, kad bi radnika bilo koliko treba. */
  const overlap = (asks, d) => { const c = asks.filter((a) => a.name[0] === "c"); return Math.max(0, ...c.map((x) => c.filter((a) => a.at <= x.at && x.at < a.at + d).length)); };

  // ---------- radnici kroz vreme ----------
  const X = 100;
  const laneY = (kind, i, room) => 44 + i * 33 + (kind === "split" && i >= room ? 14 : 0);
  /** Vreme sleva nadesno, po jedna traka za svakog radnika; ispod su red, odbijeni i mesta na pregradi. */
  const timeline = (kind, f, input) => {
    const rows = simulate(kind, input), end = Math.max(...["shared", "split", "limit"].flatMap((k) => simulate(k, input).map((r) => r.done))), S = Math.min(30, Math.floor(650 / end)), px = (t) => X + t * S;
    const m = [label("sek", X - 16, 20, "sekunda", { anchor: "end", size: 12 }), ...(f.t < 0 ? [] : [mark.cell("now", px(f.t) - 13, 6, 26, 20, f.t, { size: 13, state: "active" })])];
    for (let t = 0; t <= end; t += S < 22 ? 4 : 2) if (f.t < 0 || Math.abs(t - f.t) * S > 28) m.push(label(`ax${t}`, px(t), 20, t, { anchor: "middle", size: 12 }));
    for (let i = 0; i < WORKERS; i++) m.push(label(`w${i}`, X - 16, laneY(kind, i, input.room) + 19, kind === "split" ? (i < input.room ? "za cene" : "za katalog") : `radnik ${i + 1}`, { anchor: "end", size: 12 }));
    const seen = rows.filter((r) => r.start <= f.t), waiting = rows.filter((r) => r.at <= f.t && r.start > f.t), out = seen.filter((r) => r.refused);
    for (const r of seen) if (!r.refused) {
      const w = (r.done - r.start) * S - 2, t = [r.name, r.name.slice(1), ""].find((s) => s.length * 7.2 <= w);
      m.push(mark.cell(`b${r.name}`, px(r.start), laneY(kind, r.lane, input.room), w, 28, t, { size: 12, state: r.start === f.t && !f.end ? "active" : r.price ? "compare" : "found" }));
    }
    let y = laneY(kind, 3, input.room) + 48;
    const chips = (key, name, list, state) => {
      m.push(label(`${key}l`, X - 16, y + 17, name, { anchor: "end", size: 12 }));
      if (!list.length) m.push(label(`${key}0`, X, y + 17, "niko", { size: 12 }));
      list.forEach((r, i) => m.push(mark.cell(`${key}${r.name}`, X + i * 50, y, 44, 24, r.name, { size: 13, state: state(r) })));
      y += 34;
    };
    chips("q", "u redu", waiting, (r) => (r.price ? "seen" : "compare"));
    if (kind !== "shared") chips("n", "bez cene", out, (r) => (r.start === f.t && !f.end ? "active" : "seen"));
    if (kind === "limit") {
      m.push(label("pl", X - 16, y + 19, "pregrada", { anchor: "end", size: 12 }));
      for (let i = 0; i < input.room; i++) {
        const r = seen.find((q) => q.slot === i && q.done > f.t);
        m.push(mark.cell(`p${i}`, X + i * 150, y, 142, 28, r ? `${r.name}, do ${r.done}.` : "slobodno", { size: 13, state: r ? (r.start === f.t && !f.end ? "active" : "compare") : "ghost" }));
      }
      y += 38;
    }
    if (f.end) m.push(mark.text("sum", X, y + 18, line(rows), { size: 14, cls: "strong" }));
    return m;
  };
  /** Kadar po svakoj sekundi u kojoj nešto stigne ili počne. `tell` dobija šta se tada desilo. */
  const story = (kind, input, tell) => {
    const rows = simulate(kind, input), times = [...new Set(rows.flatMap((r) => [r.at, r.start]))].sort((a, b) => a - b);
    return times.map((t) => {
      const now = rows.filter((r) => r.start === t), busy = rows.filter((r) => !r.refused && r.start <= t && r.done > t);
      const lanes = (test) => [0, 1, 2, 3].filter((i) => test(i) && !busy.some((r) => r.lane === i)).length;
      return { t, ...tell({ t, rows, price: now.filter((r) => r.price && !r.refused), quick: now.filter((r) => !r.price && r.at === t), late: now.filter((r) => !r.price && r.at < t), out: now.filter((r) => r.refused), queued: rows.filter((r) => r.at === t && r.start > t), stuck: busy.filter((r) => r.price).length, idle: lanes(() => true), idlePrice: lanes((i) => i < input.room) }) };
    });
  };
  const took = (list, slow) => `${names(list)} ${many(list, "zauzima radnika", "zauzimaju radnike")} do ${code(list[0].start + slow)}. sekunde.`;
  const quick = (list) => `${names(list)} odmah ${many(list, "dobija radnika i gotov je", "dobijaju radnike i gotovi su")} za sekundu.`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti broj zahteva, a radnika odjednom malo", height: 336,
    lead: "Server ima četiri radnika. Stranica sa cenom dostave (<code>c</code>) pita kurirsku službu, a katalog (<code>k</code>) ne pita nikoga. Kurirska služba jednog dana uspori. Ne pada i ne greši, samo kasni.",
    article: [
      ["Šta se tačno traži", `
        <p>Zahtevi stižu u zadatim sekundama. Katalog traje jednu sekundu, a stranica sa cenom onoliko koliko kurirska služba smišlja odgovor. Radnik koji je pozvao službu stoji i čeka je. Stranica sa cenom sme da prođe i bez cene, uz „cenu javljamo naknadno“.</p>
        <p>Izlaz su tri broja: koliko je katalog najduže čekao na radnika, koliko je stranica dobilo cenu, i koliko ih je prošlo bez nje. Traži se da katalog radi kao da se kuriru ništa nije desilo.</p>`],
      ["Račun koji sve objašnjava", `
        <p>Koliko je radnika zauzeto odjednom? Onoliko koliko zahteva stigne u sekundi, puta koliko jedan traje. Ako cene stižu jednom u sekundi i traju po sekundu, zauzet je jedan radnik. Ako traju po osam, zauzeto je osam. Na početnom primeru ih je šest samo zato što posle šeste cene prestanu da stižu.</p>
        <p>Zato se broj zahteva ne mora promeniti. Dovoljno je da se promeni <b>trajanje</b>, a njega određuje neko drugi. Ova veza je poznata kao Litlov zakon (<i>Little's law</i>).</p>`],
      ["Zašto ovo prekidač ne vidi", `
        <p>Stranica <a href="../circuit_breaker/index.html">Circuit breaker</a> rešava kurira koji <b>ćuti</b>: rok istekne, greške se nabroje, i pozivi prestanu. Ovde odgovor stiže, i to pre roka od ${DEADLINE} sekundi. Grešaka je nula, pa prekidač koji ih broji ostaje zatvoren. A radnici su svejedno zauzeti.</p>`],
      ["Zašto ne više radnika", `
        <p>Sa osam radnika bi ovaj primer prošao. Ali kad bi cene stizale svake sekunde bez prestanka, a kurir odgovarao za 9 sekundi, ne bi bilo dovoljno ni osam. Broj radnika pomera granicu, a ne uklanja vezu između tuđe sporosti i našeg kataloga. Uz to svaki radnik drži memoriju i najčešće vezu ka bazi, kojih takođe nema koliko god treba.</p>`],
    ],
    frames({ asks, slow }) {
      const calls = asks.filter((a) => a.name[0] === "c"), ds = [...new Set([1, Math.ceil(slow / 2), slow])], f = [], top = overlap(asks, slow);
      f.push({ d: [], say: `Zahteva je ${code(asks.length)}, poređanih po sekundi u kojoj stižu. Kurira zove njih ${code(calls.length)}, a katalogu ${code(asks.length - calls.length)} kurir ne treba.` });
      ds.forEach((d, i) => {
        const now = overlap(asks, d);
        f.push({ d: ds.slice(0, i + 1), say: i === 0
          ? `Kad kurir odgovara za ${code("1 s")}, istovremenih poziva je najviše ${code(now)}. ${now < WORKERS ? "Od četiri radnika ostali rade nešto drugo." : "To su svi radnici, ali samo na sekundu."}`
          : `Isti zahtevi, a kurir odgovara za ${code(`${d} s`)}: istovremenih poziva je ${code(now)}. ${now > WORKERS ? "To je <b>više nego što ima radnika</b>, a nije stigao nijedan zahtev više." : now === WORKERS ? "Zauzeti su svi radnici." : "Stiže ih isto, samo se svaki duže zadrži."}` });
      });
      f.push({ d: ds, ok: true, say: `Pri tome <b>ništa nije pokvareno</b>. Svaki odgovor stigne za ${code(`${slow} s`)}, pre roka od ${code(`${DEADLINE} s`)}, i cena je tačna. Ko broji greške, nema šta da izbroji.` });
      f.push({ d: ds, ok: true, end: true, answer: `istovremeno kod kurira: ${top}, radnika: ${WORKERS}`, say: top >= WORKERS
        ? `Za katalog radnika više nema, iako mu treba jedna sekunda i nijedan kurir. Pitanje je kako da tuđa sporost ostane <b>samo na stranicama koje je zovu</b>.`
        : `Ovog puta radnika ostaje i za katalog. Ali koliko će ih ostati, odlučuje kurir, a ne mi.` });
      return f;
    },
    draw(f, { asks }) {
      const m = [label("s", 84, 20, "sekunda", { anchor: "end" })], last = asks.at(-1).at, pile = {};
      for (let t = 0; t <= last; t++) m.push(label(`t${t}`, X + t * 64 + 26, 20, t, { anchor: "middle" }));
      for (const a of asks) {
        const k = (pile[a.at] = (pile[a.at] ?? -1) + 1), price = a.name[0] === "c";
        m.push(mark.cell(`a${a.name}`, X + a.at * 64, 30 + k * 27, 52, 23, a.name, { size: 13, state: price ? (f.d.length ? "compare" : "active") : f.end ? "active" : "found" }));
      }
      m.push(label("h1", 84, 166, "kurir za", { anchor: "end" }), label("h2", X, 166, "istovremenih poziva (4 radnika, pa preko)"));
      f.d.forEach((d, i) => {
        const n = overlap(asks, d), y = 176 + i * 36;
        m.push(label(`d${d}`, 84, y + 20, `${d} s`, { anchor: "end" }));
        for (let j = 0; j < Math.max(n, WORKERS); j++) m.push(mark.cell(`o${d}_${j}`, X + j * 46 + (j >= WORKERS ? 14 : 0), y, 40, 28, "", { state: j >= n ? "ghost" : j >= WORKERS ? "compare" : "active" }));
        m.push(mark.text(`n${d}`, X + Math.max(n, WORKERS) * 46 + 26, y + 20, n, { size: 15, cls: "strong" }));
      });
      if (f.ok) m.push(mark.text("ok", X, 316, `grešaka: 0, rok: ${DEADLINE} s, prekidač: zatvoren`, { size: 14, cls: "strong" }));
      if (f.end) m.push(mark.text("left", 500, 316, `slobodnih za katalog: ${Math.max(0, WORKERS - overlap(asks, f.d.at(-1)))}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. zajednički radnici ----------
  const shared = {
    id: "zajedno", tab: "1. Zajednički radnici", name: "Zajednički radnici", file: "shared", title: "Svi uzimaju iz istog reda", height: 270,
    lead: "Ko je slobodan, uzima sledeći zahtev. Dok je sve brzo, bolje od ovoga ne postoji: nijedan radnik ne stoji dok posla ima.",
    pro: "Nijedan radnik ne stoji dok neko čeka; svaka stranica pre ili kasnije dobije cenu", con: "Najsporiji posao s vremenom zauzme sve radnike, pa svi rade njegovom brzinom",
    article: [
      ["Zašto se ovako počinje", `
        <p>Zajednički red najbolje koristi radnike, i ne traži nikakvu odluku unapred. Tako radi server sa skupom niti kome je zadat samo ukupan broj.</p>`],
      ["Kako spor posao pobedi", `
        <p>Radnik koji uzme katalog slobodan je za sekundu. Radnik koji uzme cenu vraća se tek posle osam. Svako sledeće uzimanje je nova prilika da i on naiđe na cenu. Niko nije odlučio da kuriru pripadnu sva četiri; oni se tamo skupe jer se odatle najsporije vraćaju.</p>`],
      ["Kako izgleda spolja", `
        <p>Katalog je spor, a katalog nije menjan. U dnevniku rada nema grešaka, procesor je skoro slobodan, jer radnici čekaju, a ne računaju. Ko traži kvar u katalogu, neće ga naći.</p>`],
      ["Šta ne pomaže", `
        <ul><li><b>Kraći rok.</b> Rok od tri sekunde bi oslobodio radnike, ali bi odbacio svaku cenu, i to i sutra, kad kurir bude odgovarao za četiri.</li>
        <li><b>Katalog preko reda.</b> Prednost u redu ne vredi kad su svi radnici već zauzeti. Zauzetog radnika niko ne može da prekine.</li></ul>`],
    ],
    frames(input) {
      let full = false, odd = false;
      const f = story("shared", input, ({ price, quick: q, late, queued, stuck }) => {
        const say = [];
        if (late.length) say.push(`${names(late)} tek sada ${many(late, "dobija radnika", "dobijaju radnike")}, posle ${code(`${Math.max(...late.map((r) => r.start - r.at))} s`)} čekanja na posao od jedne sekunde.`);
        if (q.length) say.push(quick(q));
        if (price.length) say.push(took(price, input.slow));
        if (stuck === WORKERS && !full) { full = true; say.push(`Sada <b>sva četiri radnika čekaju kurira</b>. Niko to nije odlučio, i nijedna greška nije prijavljena.`); }
        if (queued.length) {
          const first = !odd && queued.some((r) => !r.price);
          say.push(`${names(queued)} ${many(queued, "stiže", "stižu")}, a slobodnog radnika nema.${first && stuck === WORKERS ? " Katalog sada čeka <b>kurira koga i ne koristi</b>." : ""}`);
          odd ||= first;
        }
        return { hl: queued.length ? ["let start = request.at.max(free[0]);"] : price.length ? ["Page::Price => courier,"] : ["Page::Catalog => 1,"], say: say.join(" ") };
      }), rows = simulate("shared", input), c = count(rows);
      f.unshift({ t: -1, hl: ["let mut free = [0; WORKERS];"], say: `Četiri radnika i jedan red. ${code("c")} je stranica sa cenom i drži radnika ${code(`${input.slow} s`)}, a ${code("k")} je katalog i traje ${code("1 s")}.` });
      f.push({ t: f.at(-1).t, end: true, answer: line(rows), hl: ["pub fn serve(asks: &[Request], courier: u32) -> Vec<Reply> {"], say: `Svih cena je stiglo ${code(c.got)}. ${c.wait ? `Katalog je čekao i do ${code(`${c.wait} s`)}, a sam traje jednu.` : "Katalog nije čekao nijednom: ovde je zajednički red dovoljan."}` });
      return f;
    },
    draw: (f, input) => timeline("shared", f, input),
  };

  // ---------- 2. podeljeni radnici ----------
  const split = {
    id: "podela", tab: "2. Podeljeni radnici", name: "Podeljeni radnici", file: "split", title: "Jedni rade cene, drugi katalog", height: 320,
    lead: "Radnici se podele unapred. Kurir može da zauzme samo svoje. Ali podela važi u oba smera: kad katalog navali, prazni radnici za cene gledaju.",
    pro: "Štiti obe strane jednu od druge; granicu ne može da probije nijedan pozivalac", con: "Prazni radnici jedne strane ne pomažu drugoj, ni kad im je red pun",
    article: [
      ["Ideja", `
        <p>Trup broda je pregrađen (<i>bulkhead</i> je ta pregrada). Kad se probije jedan odeljak, voda ispuni samo njega. Ovde su odeljci radnici: osam sekundi čekanja može da potopi dvojicu, a druga dvojica za to i ne znaju.</p>`],
      ["Šta kad je deo pun", `
        <p>Zahtev za cenu tada odmah dobije odgovor bez cene. Mogao bi i da čeka u redu za svoj deo, i katalogu to ne bi smetalo. Ali kad je kurir spor, taj red samo raste: stiže više nego što odlazi. Red pred pregradom zato ima smisla samo ako je kratak i ima najduže čekanje.</p>`],
      ["Cena: prazna mesta", `
        <p>Primer „Navala na katalog“: sedam zahteva za katalog stigne u dve sekunde, a radnika za katalog je dva. Dva radnika za cene stoje prazna, i nijedan ne sme da pomogne. Zajednički red bi sve primio odmah. Pregrada to mesto <b>namerno</b> čuva za nekog ko možda neće doći.</p>`],
      ["Kada je ovo bolje od ograničenja", `
        <p>Kad strane treba zaštititi <i>jednu od druge</i>, a ne samo sve od jednog servisa. Navala na katalog ovde ne može da uzme radnika cenama. I kad je biblioteka za poziv takva da blokira nit: njena nit je onda iz dela koji sme da stane.</p>`],
      ["Detalji u Rustu", `
        <p><code>split_at_mut</code> od jednog niza pravi dva odvojena <code>&amp;mut</code> dela, pa prevodilac vidi da se ne preklapaju. Grane <code>match</code> biraju deo i trajanje zajedno, i posle toga kod više ne zna o kojoj je strani reč.</p>`],
    ],
    frames(input) {
      let told = false, other = false;
      const f = story("split", input, ({ price, quick: q, late, out, queued, idlePrice }) => {
        const say = [];
        if (price.length) say.push(took(price, input.slow));
        if (q.length) say.push(quick(q));
        if (late.length) say.push(`${names(late)} ${many(late, "dobija radnika", "dobijaju radnike")} posle čekanja.`);
        if (out.length) { say.push(told ? `${names(out)}: deo za cene je pun, odgovor ide bez cene.` : `${names(out)}: oba dela imaju svoje radnike, a deo za cene je pun. Zahtev se ne stavlja u red, nego <b>odmah</b> dobija odgovor bez cene.`); told = true; }
        if (queued.length) say.push(`${names(queued)} ${many(queued, "čeka", "čekaju")}, jer su radnici za katalog zauzeti. ${idlePrice && !other ? `Praznih radnika za cene ima ${code(idlePrice)}, a <b>ne smeju da pomognu</b>. To je cena podele.` : idlePrice ? `Praznih za cene: ${code(idlePrice)}.` : "Pomoći nema ni sa druge strane."}`);
        if (queued.length && idlePrice) other = true;
        return { hl: out.length ? ["let refused = request.page == Page::Price && start > request.at;"] : queued.length ? ["let mut start = request.at.max(team[0]);"] : price.length ? ["Page::Price => (&mut *prices, courier),"] : ["Page::Catalog => (&mut *catalog, 1),"], say: say.join(" ") };
      }), rows = simulate("split", input), c = count(rows), p = count(simulate("shared", input));
      f.unshift({ t: -1, hl: ["let mut all = [0; WORKERS];"], say: `Isti radnici, ali podeljeni: za cene ${code(input.room)}, za katalog ${code(WORKERS - input.room)}. Niko ne prelazi na drugu stranu.` });
      f.push({ t: f.at(-1).t, end: true, answer: line(rows), hl: ["let (prices, catalog) = all.split_at_mut(room);"], say: c.wait > p.wait
        ? `Katalog je čekao ${code(`${c.wait} s`)}, a kod zajedničkih radnika ${code(`${p.wait} s`)}. Podela je ovde samo odmogla.`
        : `${c.wait ? `Katalog je čekao najviše ${code(`${c.wait} s`)}` : "Katalog nije čekao nijednom"}${p.wait > c.wait ? `, a kod zajedničkih radnika i do ${code(`${p.wait} s`)}` : ""}. ${c.bare ? `Bez cene je prošlo ${code(c.bare)}, i oni su to saznali odmah.` : "Cenu su dobili svi."}` });
      return f;
    },
    draw: (f, input) => timeline("split", f, input),
  };

  // ---------- 3. ograničenje ----------
  const limit = {
    id: "pregrada", tab: "3. Bulkhead", name: "Ograničen broj poziva", file: "limit", title: "Radnici zajednički, a mesta kod kurira izbrojana", height: 346, best: true,
    lead: "Radnici se ne dele. Deli se nešto uže: koliko njih sme <b>istovremeno</b> da čeka kurira. Ko mesto ne dobije, ne čeka, nego odmah odgovara bez cene.",
    pro: "Kurir zauzme najviše zadati broj radnika, ma koliko bio spor; sve ostalo radi ko stigne", con: "Kad cene navale a kurir radi dobro, odbija zahteve pored slobodnih radnika; broj mesta neko mora da odredi",
    article: [
      ["Ideja", `
        <p>Radnik je zajednički, a <b>dozvola</b> da se zove kurir nije. Dozvola ima dve. Pre poziva se uzme jedna, posle poziva se vrati. Treći ne čeka da se neka oslobodi: njegov kupac odmah dobije stranicu bez cene, a radnik uzima sledeći posao.</p>`],
      ["Zašto katalog ne može da stane zbog kurira", `
        <p>Od četiri radnika kod kurira su najviše dva. Ostala dva, dakle, nikad ne čekaju njega, i to važi i kad odgovara za osam sekundi i kad ne odgovara nikad. Obećanje ne zavisi od toga koliko je kurir spor, a baš to se unapred ne zna.</p>
        <p>Test <code>never_more_than_room</code> prolazi kroz sve kratke rasporede zahteva: kod kurira nikad nije više poziva nego mesta, i katalog nikad ne čeka duže nego kod podeljenih radnika.</p>`],
      ["Koliko mesta", `
        <p>Isti račun iz zadatka: zahteva u sekundi puta uobičajeno trajanje. Kad kurir radi normalno, ovde mu je dosta jedno do dva mesta, pa su dva mesta dovoljna i ne smetaju nikom. Premalo mesta odbija i zdravog dana. Previše ne štiti: sa tri mesta od četiri katalogu ostaje jedan radnik, i u primeru „Prevelik deo“ on čeka i do dve sekunde.</p>`],
      ["Zamke", `
        <ul><li><b>Čekanje na mesto.</b> Ko umesto odbijanja čeka da se mesto oslobodi, čeka ga <i>kao radnik</i>. Svi se opet skupe pred kurirom. Slika uz odeljak „Rešenje“ u tabu „Dublje“ to pokazuje: na početnom primeru katalog tada čeka 10 sekundi, dvaput duže nego bez ikakve pregrade.</li>
        <li><b>Mesto koje se ne vrati.</b> Ako poziv izađe greškom pre vraćanja, mesta je trajno jedno manje. Posle dva takva poziva kurira više niko ne zove. Zato mesto vraća <code>Drop</code>, kao na stranici <a href="../../rust_patterns/raii_guard/index.html">RAII guard</a>; test <code>place_returns_even_after_a_panic</code> proverava i poziv koji padne.</li>
        <li><b>Jedna pregrada za sve servise.</b> Tada spor kurir potroši mesta i banci. Svaka zavisnost ima svoju.</li>
        <li><b>Zbir veći od broja radnika.</b> Tri servisa po dva mesta na četiri radnika: dva spora servisa opet zauzmu sve.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Ovde je mesto broj: do koje je sekunde zauzeto. <code>try_enter</code> vraća <code>Option&lt;&amp;mut u32&gt;</code>, dakle ili mesto u koje može da se upiše kraj, ili ništa. Ko ne dobije mesto, nema ni gde da ga upiše.</p>
        <p>U pravom serveru to je semafor. Tokio ima <a href="https://docs.rs/tokio/latest/tokio/sync/struct.Semaphore.html" target="_blank" rel="noopener"><code>Semaphore</code></a>: <code>try_acquire</code> odmah vrati dozvolu ili <code>TryAcquireError::NoPermits</code>, a dozvola se vraća kad vrednost nestane. Metoda <code>acquire</code> čeka, i to je prva zamka sa spiska.</p>`],
    ],
    frames(input) {
      let told = false, cost = false;
      const f = story("limit", input, ({ price, quick: q, late, out, queued, idle }) => {
        const say = [];
        if (price.length) say.push(`${names(price)} ${many(price, "dobija mesto", "dobijaju mesta")} kod kurira, do ${code(price[0].done)}. sekunde.`);
        if (q.length) say.push(quick(q));
        if (late.length) say.push(`${names(late)} ${many(late, "dobija radnika", "dobijaju radnike")} posle čekanja.`);
        if (out.length) {
          say.push(told ? `${names(out)}: mesta nema, odgovor ide bez cene.` : `${names(out)}: pregrada je puna, pa ${code("try_enter")} vraća ${code("None")}. Kupac odmah dobija stranicu bez cene, a radnik je opet slobodan.`);
          if (idle && !cost) say.push(`Slobodnih radnika ima ${code(idle)}, a ipak se odbija: mesto se <b>čuva za ostale</b>. To se ovde plaća.`);
          told = true; cost ||= idle > 0;
        }
        if (queued.length) say.push(`${names(queued)} ${many(queued, "čeka", "čekaju")}: svi radnici imaju posla, ali kod kurira ih je najviše ${code(input.room)}.`);
        return { hl: out.length ? ["free[0] = start + took.unwrap_or(0);", "self.slots.iter_mut().find(|until| **until <= now)"] : price.length ? ["Page::Price => bulkhead.try_enter(start).map(|slot| {", "*slot = start + courier;"] : queued.length ? ["let start = request.at.max(free[0]);"] : ["Page::Catalog => Some(1),"], say: say.join(" ") };
      }), rows = simulate("limit", input), c = count(rows), p = count(simulate("shared", input)), s = count(simulate("split", input));
      f.unshift({ t: -1, hl: ["slots: vec![0; room],"], say: `Radnici su opet zajednički. Dole je pregrada: mesta kod kurira ima ${code(input.room)}. Za katalog mesto nije potrebno.` });
      f.push({ t: f.at(-1).t, end: true, answer: line(rows), hl: ["let mut bulkhead = Bulkhead::new(room);"], say: `${c.wait ? `Katalog je čekao najviše ${code(`${c.wait} s`)}` : "Katalog nije čekao nijednom"}; kod zajedničkih radnika ${code(`${p.wait} s`)}, a kod podeljenih ${code(`${s.wait} s`)}. ${c.bare ? `Bez cene je prošlo ${code(c.bare)}, a zajednički red bi im cenu nabavio. Time je plaćen miran katalog.` : "Niko nije odbijen, pa se pregrada nije ni osetila."}` });
      return f;
    },
    draw: (f, input) => timeline("limit", f, input),
  };

  const compare = {
    verdictTitle: "Izabrano: ograničen broj poziva",
    verdict: () => `<p>Jedino rešenje kod kog katalog ne čeka ni kad je kurir spor, ni kad je navala na sam katalog. Podeljeni radnici padaju na drugom, zajednički na prvom.</p>
      <ul><li><b>Gde izabrano gubi:</b> u broju cena. Na početnom primeru ih stigne 2, a kod zajedničkih radnika svih 6, samo kasnije. Ako je cena važnija od brzog kataloga, pregrada odbija pogrešne.</li>
      <li><b>I gde još:</b> kad cene navale a kurir je brz. U primeru „Navala na cene“ odbijene su 4 od 8, dok dva radnika stoje. Zajednički red bi završio svih osam, i niko ne bi čekao na radnika.</li>
      <li><b>Štiti samo u jednom smeru.</b> Dvanaest zahteva za katalog zauzme sve radnike, i cena tada čeka na radnika. Ako i to mora da se spreči, uzmi podeljene radnike.</li>
      <li><b>Kada ga ne uzimati:</b> kad program zove samo jedan servis i bez njega nema šta da pokaže. Tada nema koga da se zaštiti, i dovoljni su rok i prekidač.</li>
      <li><b>Brzina nije merena.</b> Sekunde na crtežu su zadate, a ne sa sata.</li></ul>`,
    article: [
      ["Četiri dana, tri rasporeda", `
        <table><thead><tr><th>dan</th><th>zajednički</th><th>podeljeni</th><th>ograničeno</th></tr></thead><tbody>
        <tr><td>kurir za 8 s</td><td>katalog čeka <b>5 s</b>, cena 6</td><td>0 s, cena 2, bez nje 4</td><td>0 s, cena 2, bez nje 4</td></tr>
        <tr><td>kurir za 1 s, ista gužva</td><td>0 s, cena 6</td><td>0 s, cena 6</td><td>0 s, cena 6</td></tr>
        <tr><td>navala na katalog</td><td>0 s</td><td>katalog čeka <b>2 s</b></td><td>0 s</td></tr>
        <tr><td>navala na cene, kurir za 2 s</td><td>cena 8</td><td>cena 4, bez nje <b>4</b></td><td>cena 4, bez nje <b>4</b></td></tr></tbody></table>
        <p>Podebljano je ono što taj raspored tog dana plaća. Iste brojeve proveravaju testovi <code>page_example</code>, <code>burst_on_the_catalog</code> i <code>burst_on_prices</code>.</p>`],
      ["Bulkhead i circuit breaker nisu ista stvar", `
        <table><thead><tr><th></th><th>bulkhead</th><th>circuit breaker</th></tr></thead><tbody>
        <tr><td>na pitanje</td><td>koliko nas već čeka?</td><td>kako su prošli poslednji pozivi?</td></tr>
        <tr><td>pamti</td><td>pozive koji <b>traju</b></td><td>pozive koji su <b>završeni</b></td></tr>
        <tr><td>spor servis bez grešaka</td><td>ograniči štetu</td><td>ne primeti ga, ako broji samo greške</td></tr>
        <tr><td>servis koji ćuti</td><td>stalno žrtvuje svoja mesta</td><td>posle nekoliko grešaka prestane da zove</td></tr>
        <tr><td>štiti</td><td>ostale delove našeg programa</td><td>i njih, i servis koji se oporavlja</td></tr>
        <tr><td>deluje od</td><td>prvog poziva</td><td>dostignutog praga</td></tr></tbody></table>
        <p>Zato idu zajedno; kako, pokazuje slika uz odeljak „Zajedno sa prekidačem“ u tabu „Dublje“.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>zajednički</th><th>podeljeni</th><th>ograničeno</th></tr></thead><tbody>
        <tr><td>drugi spoljni servis, banka</td><td>ništa, i banka deli sudbinu</td><td>nova podela, svima manje</td><td>još jedan <code>Bulkhead</code></td></tr>
        <tr><td>katalog dobija deset puta više zahteva</td><td>više radnika</td><td>više radnika u jednom delu</td><td>više radnika, mesta ista</td></tr>
        <tr><td>kurir trajno brži</td><td>ništa</td><td>premesti radnika katalogu</td><td>smanji broj mesta</td></tr>
        <tr><td>cene samo za prijavljene kupce, kad je gužva</td><td>ne može</td><td>treći deo</td><td>dva mesta za njih, jedno za ostale</td></tr>
        <tr><td>javi kad je kurir spor</td><td>merenje sa strane</td><td>broj odbijenih</td><td>broj odbijenih</td></tr></tbody></table>`],
      ["Iz stvarnih sistema", `
        <p><a href="https://resilience4j.readme.io/docs/bulkhead" target="_blank" rel="noopener">Resilience4j</a>, biblioteka za Javu, ima oba oblika sa ove stranice: <code>SemaphoreBulkhead</code> ograničava broj poziva, a <code>FixedThreadPoolBulkhead</code> daje poseban skup niti sa ograničenim redom. Najduže čekanje na mesto je kod prvog podrazumevano nula, dakle ne čeka se.</p>
        <p>Isti obrazac postoji i iznad jednog programa. <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead" target="_blank" rel="noopener">Microsoftov opis</a> uz skupove veza po servisu navodi i zasebne primerke servisa po korisniku, da jedan korisnik ne uspori ostale.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Kratak red pred pregradom.</b> Dozvoli da dvoje sačeka najviše sekundu. Ublaži kratku navalu, a traži da onaj ko čeka ne drži radnika.</li>
        <li><b>Broj mesta koji se sam menja.</b> Prati trajanje poziva i smanjuje broj kad ono raste. Manje nagađanja, ali i još jedan deo koji može da pogreši.</li>
        <li><b>Neblokirajući pozivi.</b> Sa <code>async</code> zadatak koji čeka ne drži nit, pa ih može biti mnogo više. Pregrada i tada treba: troše se memorija i veze, samo se do dna stiže kasnije.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Svaka zavisnost ima svoju pregradu", height: 250,
    frames: () => [
      { k: 1, on: "k", say: "<b>Radnik</b> obrađuje stranicu sa cenom, pa pre poziva traži mesto na kurirovoj pregradi." },
      { k: 2, on: "k", say: "I drugo mesto je zauzeto. Pregrada ne zna zašto pozivi traju; zna samo <b>koliko</b> ih traje." },
      { k: 2, on: "alt", say: "Treći ne dobija mesto. Uzima <b>rezervni odgovor</b>, stranicu bez cene, i nikog ne čeka." },
      { k: 2, b: 1, on: "b", say: "Banka ima <b>svoju</b> pregradu. Pune mesta kod kurira za nju ne znače ništa." },
      { k: 1, b: 1, on: "back", say: "Kurir je jednom odgovorio. Mesto se vraća čim poziv završi, uspehom ili greškom." },
    ],
    draw(f) {
      const R = { x: 16, y: 90, w: 130, h: 60 }, K = { x: 260, y: 20, w: 200, h: 80 }, B = { x: 260, y: 150, w: 200, h: 80 }, SK = { x: 590, y: 32, w: 150, h: 56 }, SB = { x: 590, y: 162, w: 150, h: 56 }, m = [];
      const wall = (key, b, name, n, hot) => {
        m.push(mark.cell(key, b.x, b.y, b.w, b.h, "", { state: hot ? "active" : "idle" }), label(`${key}t`, b.x + 14, b.y + 22, name));
        for (let i = 0; i < 2; i++) m.push(mark.cell(`${key}${i}`, b.x + 14 + i * 88, b.y + 34, 82, 32, i < n ? "poziv" : "slobodno", { size: 13, state: i < n ? "compare" : "ghost" }));
      };
      m.push(...box("r", R, "radnik", { lines: [f.on === "alt" ? "bez cene" : "traži mesto"], state: f.on === "alt" ? "found" : "seen" }));
      wall("k", K, "pregrada: kurir", f.k, f.on === "k" || f.on === "back"); wall("b", B, "pregrada: banka", f.b ?? 0, f.on === "b");
      m.push(...box("sk", SK, "kurir", { lines: ["spor"], state: "compare" }), ...box("sb", SB, "banka", { lines: ["radi"], state: "found" }));
      m.push(mark.link("rk", 149, 108, 256, 66, { arrow: true, state: f.on === "k" ? "active" : f.on === "alt" ? "compare" : "idle" }), mark.link("rb", 149, 132, 256, 184, { arrow: true, state: f.on === "b" ? "active" : "idle" }));
      m.push(...wire("ks", K, SK, { state: f.on === "k" ? "active" : "idle" }), ...wire("bs", B, SB, { state: f.on === "b" ? "active" : "idle" }));
      return m;
    },
  };
  const waitOrNot = {
    label: "Pregrada puna: čekaj na mesto, ili odustani odmah", height: 250,
    frames: () => [
      { w: ["kod kurira", "kod kurira", "", ""], say: "Četiri radnika, dva mesta kod kurira, oba zauzeta. Stiže treća stranica sa cenom." },
      { w: ["kod kurira", "kod kurira", "čeka mesto", ""], bad: true, say: "Ako radnik <b>čeka mesto</b>, kurira ne opterećuje. Ali ne radi ni ništa drugo." },
      { w: ["kod kurira", "kod kurira", "čeka mesto", "čeka mesto"], bad: true, q: true, say: "Dovoljna je još jedna cena, i opet nema nikoga za katalog. Na početnom primeru on ovako čeka 10 s, a bez ikakve pregrade 5 s." },
      { w: ["kod kurira", "kod kurira", "bez cene", "katalog"], say: "Ako <b>odustane odmah</b>, treći radnik pošalje stranicu bez cene, i već je slobodan. Katalog radi." },
    ],
    draw(f) {
      const m = [label("l", 24, 24, "radnici"), label("p", 330, 24, "mesta kod kurira")];
      f.w.forEach((t, i) => m.push(...box(`w${i}`, { x: 24, y: 36 + i * 50, w: 200, h: 42 }, t ? `${i + 1}: ${t}` : `${i + 1}: slobodan`, { state: !t ? "ghost" : t === "kod kurira" ? "compare" : t === "čeka mesto" ? "compare" : "found" })));
      for (let i = 0; i < 2; i++) m.push(mark.cell(`s${i}`, 330, 36 + i * 50, 150, 42, `poziv ${i + 1}`, { size: 14, state: "active" }), mark.link(`a${i}`, 227, 57 + i * 50, 326, 57 + i * 50, { arrow: true, state: "active" }));
      f.w.forEach((t, i) => { if (t === "čeka mesto") m.push(mark.link(`q${i}`, 227, 57 + i * 50, 330 + (i - 2) * 60, 134, { arrow: true, state: "compare" })); });
      if (f.q) m.push(label("ql", 560, 24, "čekaju radnika"), ...["k", "k"].map((t, i) => mark.cell(`c${i}`, 560, 36 + i * 50, 120, 42, "katalog", { size: 14, state: "compare" })));
      m.push(mark.text("n", 560, 210, f.bad ? `bez posla čeka: ${f.w.filter((t) => t === "čeka mesto").length}` : f.w[2] ? "niko ne čeka" : "", { size: 14, cls: "strong" }));
      return m;
    },
  };
  const pair = {
    label: "Pregrada i prekidač, dva mesta, rok 10 s", height: 236,
    frames: () => [
      { calls: [[0, 8, "stigla cena"], [1, 9, "stigla cena"]], state: [[0, 20, "zatvoren"]], say: "Kurir je <b>spor</b>: odgovara za 8 s. Pozivi uspevaju, pa prekidač ostaje zatvoren. Radnike štiti samo pregrada." },
      { calls: [[0, 10, "ćuti"], [1, 11, "ćuti"]], state: [[0, 11, "zatvoren"]], say: "Kurir je <b>zaćutao</b>. Prvih 11 sekundi prekidač još ništa ne zna, jer nijedan rok nije istekao. Štetu dotle drži pregrada: dva radnika, a ne svi." },
      { calls: [[0, 10, "ćuti"], [1, 11, "ćuti"]], state: [[0, 11, "zatvoren"], [11, 17, "otvoren"]], say: "Dva roka su istekla i prekidač se otvara. Sada ni ta dva radnika više ne čekaju: do 17. sekunde se kurir <b>i ne zove</b>. Sama pregrada bi ih stalno slala nazad." },
      { calls: [[0, 8, "stigla cena"], [1, 9, "stigla cena"]], state: [[0, 3, ""], [3, 9, "otvoren"]], wrong: true, say: "Greška u spajanju: odbijanje na punoj pregradi upisano je kao neuspeh kurira. Posle dva odbijanja prekidač se otvara, a <b>kurir sve vreme radi</b>." },
    ],
    draw(f) {
      const x = (t) => 110 + t * 31, m = [label("s", 94, 24, "sekunda", { anchor: "end" })];
      for (let t = 0; t <= 20; t += 4) m.push(label(`t${t}`, x(t), 24, t, { anchor: "middle" }));
      m.push(label("m1", 94, 60, "mesto 1", { anchor: "end" }), label("m2", 94, 100, "mesto 2", { anchor: "end" }), label("m3", 94, 160, "prekidač", { anchor: "end" }));
      f.calls.forEach(([a, b, t], i) => m.push(mark.cell(`c${i}`, x(a), 38 + i * 40, (b - a) * 31 - 2, 34, t, { size: 14, state: t === "ćuti" ? "compare" : "found" })));
      f.state.forEach(([a, b, t], i) => m.push(mark.cell(`p${i}`, x(a), 138, (b - a) * 31 - 2, 34, t, { size: 14, state: t === "otvoren" ? "compare" : "found" })));
      m.push(mark.text("n", 110, 212, f.wrong ? "odbijanje pregrade nije greška servisa" : f.state.length > 1 ? "prekidač oslobodi i ta dva mesta" : f.calls[0][2] === "ćuti" ? "do isteka roka radi samo pregrada" : "bez grešaka radi samo pregrada", { size: 14, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Bulkhead", group: "Reliability", home: "architecture/index.html", strict: true,
    summary: "Spor tuđ servis sme da zauzme samo izbrojana mesta, pa ostatak programa radi kao da se ništa nije desilo.",
    input: {
      fields: [{ id: "asks", label: "zahtevi po sekundama (c, k, -)", size: 26 }, { id: "slow", label: "kurir odgovara za", size: 3 }, { id: "room", label: "mesta za kurira", size: 3 }],
      presets: [
        { label: "Spor kurir", values: { asks: "c ck c c ck c k kk k", slow: "8", room: "2" } },
        { label: "Isto, a kurir brz", values: { asks: "c ck c c ck c k kk k", slow: "1", room: "2" } },
        { label: "Navala na katalog", values: { asks: "kkkk kkk c c", slow: "2", room: "2" } },
        { label: "Navala na cene", values: { asks: "cccc - cccc - k", slow: "2", room: "2" } },
        { label: "Prevelik deo", values: { asks: "c c c kk kk k", slow: "8", room: "3" } },
      ],
      parse({ asks, slow, room }) {
        const groups = asks.trim().split(/\s+/), bad = groups.find((g) => !/^(-|[ck]{1,4})$/.test(g)), n = { c: 0, k: 0 };
        if (bad !== undefined) throw new Error(`„${bad}“: svaka sekunda je grupa od 1 do 4 slova c (cena) i k (katalog), ili -.`);
        if (groups.length > 10) throw new Error("Za prikaz treba najviše 10 sekundi.");
        const list = groups.flatMap((g, at) => (g === "-" ? [] : [...g].map((c) => ({ at, name: `${c}${++n[c]}` }))));
        if (list.length < 3 || list.length > 12) throw new Error("Zahteva može biti od 3 do 12.");
        if (!/^[1-9]$/.test(slow.trim())) throw new Error("Kurir odgovara za 1 do 9 sekundi, uvek pre roka od 10.");
        if (!/^[1-3]$/.test(room.trim())) throw new Error("Mesta za kurira: od 1 do 3, da od četiri radnika ostane bar jedan.");
        return { asks: list, slow: +slow, room: +room };
      },
      random(rnd) {
        const n = { c: 0, k: 0 }, asks = [];
        let at = 0;
        for (let left = 3 + Math.floor(rnd() * 10); left; left--) {
          const c = rnd() < 0.55 ? "c" : "k";
          asks.push({ at, name: `${c}${++n[c]}` });
          if (at < 9 && (rnd() < 0.7 || asks.filter((a) => a.at === at).length === 4)) at++;
          else if (asks.filter((a) => a.at === at).length === 4) break;
        }
        return { asks, slow: 1 + Math.floor(rnd() * 9), room: 1 + Math.floor(rnd() * 3) };
      },
      // Nezavisno: sekundu po sekundu, sa redom i brojem zauzetih, bez spiska radnika.
      valid({ asks, slow, room }, answer, scene) {
        if (scene.id === "zadatak") {
          let top = 0;
          for (let t = 0; t < 30; t++) top = Math.max(top, asks.filter((a) => a.name[0] === "c" && a.at <= t && t < a.at + slow).length);
          return answer === `istovremeno kod kurira: ${top}, radnika: 4`;
        }
        const queue = [];
        let calls = [], short = [], wait = 0, got = 0, bare = 0;
        for (let t = 0; t < 80; t++) {
          calls = calls.filter((x) => x > t); short = short.filter((x) => x > t);
          queue.push(...asks.filter((a) => a.at === t));
          for (let i = 0; i < queue.length;) {
            const c = queue[i].name[0] === "c", all = calls.length + short.length;
            const can = scene.id === "podela" ? (c ? calls.length < room : short.length < 4 - room) : all < 4;
            if (c && ((scene.id === "podela" && !can) || (scene.id === "pregrada" && can && calls.length >= room))) { bare++; queue.splice(i, 1); continue; }
            if (!can) { if (scene.id !== "podela") break; i++; continue; }
            if (c) { got++; calls.push(t + slow); } else { wait = Math.max(wait, t - queue[i].at); short.push(t + 1); }
            queue.splice(i, 1);
          }
        }
        return answer === `katalog čeka najviše ${wait} s; cena: ${got}, bez cene: ${bare}`;
      },
    },
    scenes: [task, shared, split, limit],
    compare,
    deep: {
      title: "Bulkhead, dublje",
      figures: { "Struktura": roles, "Rešenje": waitOrNot, "Zajedno sa prekidačem": pair },
      article: [
        ["Problem", `
          <p>Delovi programa koji nemaju nikakve veze jedan sa drugim dele nešto čega ima malo: radnike, veze ka bazi, memoriju. Dok svi vraćaju brzo, deljenje se ne primećuje. Kad jedan počne da zadržava, zadrži i ono što bi drugima trebalo.</p>
          <p>Veza se ne vidi u kodu. Katalog ne pominje kurira nijednim redom, a ipak zavisi od njega, preko radnika.</p>`],
        ["Rešenje", `
          <p>Odredi unapred koliko zajedničkog sme da potroši jedna zavisnost, i odbij sve preko toga. Dve odluke idu zajedno: <b>broj</b> i <b>šta kad je puno</b>. Na slici je druga, jer se ona češće pogreši.</p>`],
        ["Analogija", `
          <p>Pošta sa četiri šaltera. Predaja paketa traje dugo, a kupovina markice kratko. Ako pakete primaju svi šalteri, dovoljna su četiri čoveka sa paketima da za markicu čekaju svi. Zato na dva šaltera piše „bez paketa“. Ponekad ta dva šaltera stoje prazna dok se red za pakete razvlači do vrata, i to izgleda glupo. Ali zbog toga markica uvek ide brzo.</p>`],
        ["Struktura", `
          <ul><li><b>Pregrada</b>: <code>Bulkhead</code>. Broji pozive koji traju. O servisu ne zna ništa, pa isti tip služi za svaki.</li>
          <li><b>Radnik</b>: <code>serve</code>. Traži mesto, zove, i vraća mesto.</li>
          <li><b>Rezervni odgovor</b>: ono što kupac dobija kad mesta nema. Pripada stranici, a ne pregradi.</li></ul>`],
        ["Zajedno sa prekidačem", `
          <p>Pregrada ograniči koliko nas čeka <b>u ovom trenutku</b>, a prekidač koliko puta ćemo to <b>ponoviti</b>. Redosled, spolja ka unutra: pregrada, prekidač, rok, poziv. Ako je prekidač otvoren, mesto se vrati istog trenutka, pa ne košta ništa.</p>
          <p>Obrnut redosled ima zamku. Prekidač propusti jedan poziv na probu, pregrada ga odbije jer je puna, i proba ostane bez ishoda. Prekidač sa stranice <a href="../circuit_breaker/index.html">Circuit breaker</a> tada zauvek čeka na nju. Test <code>full_bulkhead_can_swallow_the_probe</code> pokazuje oba redosleda.</p>
          <p>Odbijanje na pregradi se ne upisuje u prekidač, ni kao uspeh ni kao greška: o kuriru ne govori ništa. Test <code>refusal_is_not_a_failure_of_the_service</code> pokazuje šta se inače desi.</p>
          <p>Neki prekidači umeju da broje i <i>spore</i> pozive. <a href="https://resilience4j.readme.io/docs/circuitbreaker" target="_blank" rel="noopener">Resilience4j</a> ima prag trajanja, podrazumevano 60 sekundi. Takav prekidač bi primetio i spor servis, ali tek kad se spori pozivi završe. Do tada radnike čuva pregrada.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Isti program zove više servisa, ili bar jedan deo ne zove nijedan.</li>
          <li>Trajanje poziva ne zavisi od nas.</li>
          <li>Postoji nešto što mora da radi i dok ostalo ne radi: prijava, naplata, stranica o stanju sistema.</li></ul>
          <p>Ne primenjuje se na posao koji ne čeka nikoga, nego računa. Njega ograničava broj jezgara, i tu pomaže zaseban, manji skup niti, a ne broj poziva.</p>`],
        ["Kako se implementira", `
          <ol><li>Izmeri koliko poziva svakom servisu traje istovremeno običnog dana. Bez tog broja sve dalje je nagađanje.</li>
          <li>Dodaj malo rezerve, i proveri zbir svih pregrada: mora da ostane radnika i kad su sve pune.</li>
          <li>Odredi šta kupac dobija kad mesta nema.</li>
          <li>Mesto uzmi pre poziva, bez čekanja, a vraćaj ga u <code>Drop</code>.</li>
          <li>Zadrži rok na pozivu. Pregrada bez roka zauvek žrtvuje svoja mesta servisu koji ćuti.</li>
          <li>Broji odbijene. Nagli skok je često prvi znak da je servis usporio, pre ijedne greške.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> najveća šteta se zna unapred: ovde dva radnika.</li>
          <li><b>Za:</b> radi od prvog sporog poziva, bez praga i bez učenja.</li>
          <li><b>Za:</b> i kurir dobija najviše dva poziva odjednom, pa ga gužva kod nas ne guši dodatno.</li>
          <li><b>Protiv:</b> mesta koja se čuvaju za ostale ponekad stoje prazna, i neko je baš tada odbijen.</li>
          <li><b>Protiv:</b> broj zastari. Kad se promeni gužva ili servis, pregrada postane preuska ili prestane da štiti, i to se ne vidi dok se ne prati.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../circuit_breaker/index.html"><b>Circuit breaker</b></a>: druga polovina iste zaštite. Pregrada ograniči čekanje, prekidač prestane da zove.</li>
          <li><a href="../pipes_filters/index.html"><b>Pipes and filters</b></a>: i tamo mesta ima izbrojano, ali pun kanal <i>uspori</i> pošiljaoca. Tamo je čekanje rešenje, a ovde kvar, jer kupac ispred ekrana ne može da se uspori.</li>
          <li><a href="../modular_monolith/index.html"><b>Modular monolith</b></a>: moduli podele kod i podatke, ali i dalje dele radnike. Pregrada deli i njih.</li>
          <li><a href="../../patterns/proxy/index.html"><b>Proxy</b></a>: pregrada često stoji u zameniku servisa, zajedno sa prekidačem i rokom.</li><li><a href="../rate_limiter/index.html"><b>Rate limiter</b></a>: ograničava koliko zahteva stiže u jedinici vremena, a ne koliko ih se istovremeno obrađuje.</li><li><a href="../deadline_propagation/index.html"><b>Deadline propagation</b></a>: da radnik ne radi za kupca koji je već otišao.</li></ul>`],
      ],
    },
  });
})();
