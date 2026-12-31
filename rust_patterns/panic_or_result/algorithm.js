// Panic or Result: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const UNWRAP = "called `Option::unwrap()` on a `None` value", EXPECT = "izdat broj treba da pokazuje na punu kuku";
  const summary = (given, refused, stop) => `izdato: ${given}, odbijeno: ${refused}, ${stop == null ? "program radi" : `stao kod broja ${stop}`}`;

  /** Isto što i serve: za svakog gosta šta je nađeno i kakve su kuke pre i posle. */
  const trace = ({ hooks, guests }) => {
    let now = hooks.map((h) => ({ ...h }));
    return guests.map((n) => {
      const before = now, at = now.findIndex((h) => h.n === n), thing = now[at]?.thing;
      now = now.map((h, i) => (i === at ? { n: null, thing: null } : h));
      return { n, at, thing, kind: at < 0 ? "unknown" : thing ? "ok" : "empty", before, after: now };
    });
  };

  // ---------- zajednički crtež ----------
  const guestX = (i) => 16 + i * 148, hookX = (i) => 16 + i * 185;
  /** Gore gosti sa ishodom ispod broja, u sredini kuke, dole stanje programa. */
  const board = (f, { guests }) => {
    const m = [label("l1", 16, 22, "gosti i brojevi koje kažu"), label("l2", 16, 134, "kuke")];
    guests.forEach((n, i) => {
      const [t, state] = f.said[i] ?? ["čeka", "idle"];
      m.push(...box(`g${i}`, { x: guestX(i), y: 32, w: 136, h: 50 }, `broj ${n}`, { lines: [t], state: i === f.cur && !f.said[i] ? "active" : state }));
    });
    f.hooks.forEach((h, i) => m.push(...box(`h${i}`, { x: hookX(i), y: 146, w: 170, h: 52 }, h.n == null ? "bez broja" : `broj ${h.n}`, { lines: [h.thing ?? "prazna"], state: f.at === i ? (f.bad ? "compare" : "active") : h.n == null ? "ghost" : "idle" })));
    if (f.at >= 0 && f.cur != null) m.push(mark.link("to", guestX(f.cur) + 68, 85, hookX(f.at) + 85, 143, { arrow: true, state: f.bad ? "compare" : "active" }));
    if (f.bins) {
      m.push(...box("b1", { x: 16, y: 218, w: 356, h: 50 }, `gost je pogrešio: ${f.bins[0]}`, { lines: ["može da pogleda broj ponovo"], state: f.hot === 0 ? "active" : f.bins[0] ? "seen" : "idle" }),
        ...box("b2", { x: 388, y: 218, w: 356, h: 50 }, `program je pogrešio: ${f.bins[1]}`, { lines: ["gost tu ne može ništa"], state: f.hot === 1 ? "compare" : f.bins[1] ? "compare" : "idle" }));
    } else {
      m.push(mark.cell("p", 16, 218, 170, 44, f.dead ? "program stao" : "program radi", { size: 14, state: f.dead ? "compare" : "seen" }),
        mark.cell("msg", 200, 218, 544, 44, f.dead ?? "nema poruke", { size: 13, state: f.dead ? "compare" : "ghost" }));
    }
    if (f.out) m.push(mark.cell("out", 16, 284, 728, 38, f.out[0], { size: 15, state: f.out[1] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva kvara koja izgledaju isto", height: 334,
    lead: "Gost pokaže broj i traži ono što je ostavio u garderobi. Može da ne uspe na dva načina: gost je rekao pogrešan broj, ili je broj ispravan, a kuka prazna.",
    article: [
      ["Šta se tačno traži", `
        <p>Garderoba ima dva podatka. <code>tickets</code> kaže koji broj vodi do koje kuke, a <code>hooks</code> šta na kojoj visi. Između njih važi pravilo: <b>svaki izdat broj pokazuje na punu kuku</b>. Pravilo ne piše ni u jednom tipu, nego ga čuva kod koji prima i izdaje stvari.</p>
        <p>U polju „kuke“ svaki deo je broj i stvar. Reč <code>prazna</code> znači da je pravilo prekršeno: broj je izdat, a na kuki nema ničega. U polju „gosti“ su brojevi koje gosti redom kažu.</p>`],
      ["Zašto to nisu iste greške", `
        <p>Pogrešan broj će se desiti svake večeri. Program zbog toga nije pokvaren, i zna tačan odgovor: takav broj ne postoji. Prazna kuka uz izdat broj ne može da se desi u ispravnom programu. Ako se desila, negde ranije je neko skinuo stvar, a broj ostavio. Mesto na kome se to primeti gotovo nikad nije mesto na kome je greška.</p>`],
      ["Šta kaže dokumentacija", `
        <p>Opis makroa <code>panic!</code> deli stvar ovako: panika je za grešku u programu koja je otkrivena dok radi, a <code>Result</code> za neuspeh koji se očekuje. Ova strana pokazuje šta se dogodi kad se to dvoje pomeša, u oba smera.</p>`],
    ],
    frames(input) {
      const steps = trace(input), bins = [0, 0], said = [], f = [], broken = input.hooks.filter((h) => !h.thing);
      const snap = (o) => f.push({ said: [...said], bins: [...bins], hooks: input.hooks, ...o });
      snap({ say: `Kuka ima ${code(input.hooks.length)}, i svaka ima izdat broj. ${broken.length ? `Ali broj ${code(broken[0].n)} vodi do prazne kuke. To u ispravnom programu ne sme da postoji.` : "Svaki broj vodi do pune kuke, pa je program ispravan."}` });
      steps.forEach((s, cur) => {
        said[cur] = { ok: [s.thing, "found"], unknown: ["ne postoji", "seen"], empty: ["prazna kuka", "compare"] }[s.kind];
        const again = s.kind === "unknown" && input.hooks.some((h) => h.n === s.n);
        if (s.kind !== "ok") bins[s.kind === "empty" ? 1 : 0]++;
        snap({ cur, at: s.at, bad: s.kind === "empty", hooks: s.before, hot: s.kind === "ok" ? null : s.kind === "empty" ? 1 : 0, say: s.kind === "ok" ? `Broj ${code(s.n)} postoji, i na kuki je ${code(s.thing)}. Sve je u redu.` : again ? `Broj ${code(s.n)} je već iskorišćen, pa više ne važi. Gost može da proveri papirić.` : s.kind === "unknown" ? `Broj ${code(s.n)} nije izdat. Gost je pogrešno pročitao. To se dešava svake večeri i <b>nije kvar programa</b>.` : `Broj ${code(s.n)} jeste izdat, i gost je sve uradio kako treba. A kuka je prazna. Pogrešio je <b>program</b>, i to negde ranije.` });
      });
      const answer = `pogrešio gost: ${bins[0]}, pogrešio program: ${bins[1]}`;
      snap({ hooks: steps.at(-1).after, answer, out: [answer, bins[1] ? "compare" : "found"], say: bins[1] ? `${bins[0] ? "U oba slučaja gost odlazi bez stvari." : "Gost odlazi bez stvari, isto kao da je broj pogrešan."} Ali za pogrešan broj treba reći „pogledajte ponovo“, a za praznu kuku neko mora da popravi kod. Traži se rešenje koje to dvoje razlikuje.` : `Niko nije naišao na grešku programa. Pitanje je šta bi se desilo kad bi se to dogodilo, i ko bi za nju saznao.` });
      return f;
    },
    draw: board,
  };

  // ---------- scene sa kodom ----------
  /** Vodi snimanje: `each(step, snap, said, stop)` puni kadrove, a posle panike se ostali ne uslužuju. */
  const play = (input, intro, each, end) => {
    const f = [], said = [], steps = trace(input), met = {};
    let given = 0, refused = 0, stop = null, dead = null, last = input.hooks;
    const snap = (o) => f.push({ said: said.map((s) => s && [...s]), dead, hooks: last, ...o });
    snap(intro);
    for (const [cur, s] of steps.entries()) {
      last = s.before;
      met[s.kind] = (met[s.kind] ?? 0) + 1;
      const r = each(s, (o) => snap({ cur, at: s.at, ...o }), met[s.kind]);
      said[cur] = r.said;
      if (r.dead) { stop = s.n; dead = r.dead; } else if (r.given) given++; else refused++;
      snap({ cur, at: s.at, bad: s.kind === "empty", hl: r.hl, say: r.say });
      last = s.after;
      if (r.dead) { for (let i = cur + 1; i < steps.length; i++) said[i] = ["nije uslužen", "ghost"]; break; }
    }
    const answer = summary(given, refused, stop), left = said.filter((s) => s[0] === "nije uslužen").length;
    snap({ answer, ...end({ given, refused, stop, left, steps, answer }) });
    return f;
  };
  const bugs = (steps) => steps.filter((s) => s.kind === "empty");

  const allPanic = {
    id: "panika", tab: "1. Sve panika", name: "unwrap() svuda", file: "all_panic", title: "Pogrešan broj jednog gosta zatvori garderobu", height: 334,
    lead: "Funkcija vraća <code>String</code> i računa da sve postoji. Ako nešto ne postoji, <code>unwrap()</code> izazove paniku, bez obzira na to ko je pogrešio.",
    pro: "Najkraći kod, i greška programa se ne može prevideti", con: "I običan pogrešan broj zaustavi program, a poruka ne kaže ni koji je broj ni zašto",
    article: [
      ["Šta potpis obećava", `
        <p><code>fn take(&amp;mut self, number: u32) -&gt; String</code> kaže da za svaki broj postoji stvar. To nije istina, i pozivalac to ne može da vidi. Saznaće tek kad program stane.</p>`],
      ["Ko plaća", `
        <p>Pogreši jedan gost, a bez stvari ostanu i svi iza njega. Test <code>page_example</code> posle panike broji preostale brojeve u garderobi: 12 i 13 su još tu.</p>`],
      ["Šta piše u poruci", `
        <p>Za oba kvara isto: <code>called &#96;Option::unwrap()&#96; on a &#96;None&#96; value</code>, i broj reda u kodu. Po redu se može videti koji je <code>unwrap</code> pao, ali ne i zašto je neko mislio da neće.</p>`],
      ["Kada je ovo u redu", `
        <p>U testu, u probi i u maloj skripti za jednu osobu, gde je onaj ko kuca broj isti onaj ko čita kod. Više o tome kako <code>unwrap</code> izgleda sa strane pozivaoca je na strani <a href="../question_mark/index.html">Question mark instead of unwrap</a>.</p>`],
    ],
    frames: (input) => play(input, { hl: ["pub fn take(&mut self, number: u32) -> String {"], say: `Potpis kaže da ${code("take")} uvek vraća stvar. Šta biva kad je nema, odavde se ne vidi.` }, (s, snap) => {
      if (s.kind !== "ok") snap({ hl: ["let hook = self.tickets.remove(&number).unwrap();"], say: s.kind === "unknown" ? `Gost kaže ${code(s.n)}. Traži se u ${code("tickets")}, a nijedna kuka nema taj broj.` : `Gost kaže ${code(s.n)}. Broj je izdat, pa prvi ${code("unwrap")} prolazi.` });
      return {
      ok: { said: [s.thing, "found"], given: true, hl: ["self.hooks[hook].take().unwrap()"], say: `Broj ${code(s.n)} postoji i kuka je puna. Oba ${code("unwrap")} samo propuste vrednost: ${code(s.thing)}.` },
      unknown: { said: ["panika", "compare"], dead: UNWRAP, hl: ["let hook = self.tickets.remove(&number).unwrap();"], say: `Broja ${code(s.n)} nema, pa ${code("remove")} vraća ${code("None")}, a ${code("unwrap")} izaziva paniku. Pogrešio je jedan gost, a staje ceo program.` },
      empty: { said: ["panika", "compare"], dead: UNWRAP, hl: ["self.hooks[hook].take().unwrap()"], say: `Broj ${code(s.n)} postoji, a kuka je prazna. Panika je ovde opravdana, jer program jeste pokvaren. Ali poruka ne kaže koje je pravilo prekršeno.` },
      }[s.kind];
    }, ({ stop, left, answer, steps }) => ({ out: [answer, stop == null ? "found" : "compare"], hl: ["numbers.iter().map(|&n| room.take(n)).collect()"], say: stop == null ? `Svi su kazali ispravan broj i svaka kuka je bila puna. Zato ovakav kod prođe probu, i stane prve večeri kad neko pogreši.` : steps.find((s) => s.n === stop && s.kind === "unknown") ? `Program je stao zbog običnog pogrešnog broja. ${left ? `Bez odgovora je ostalo gostiju: ${code(left)}, i svi stoje pred zatvorenim šalterom.` : "Sledeći gost bi stajao pred zatvorenim šalterom."}` : `Ovog puta je stao s razlogom. Ali isto bi izgledalo i da je gost samo pogrešio broj, pa onaj ko čita poruku ne zna šta da traži.` })),
    draw: board,
  };

  const allError = {
    id: "greska", tab: "2. Sve Err", name: "Err za svaki neuspeh", file: "all_error", title: "Greška programa preobučena u grešku gosta", height: 334,
    lead: "Program nikad ne staje: sve što ne uspe postane <code>Err</code>. Lanac od <code>Option</code> je kratak i uredan, ali na njegovom kraju se više ne zna zašto stvari nema.",
    pro: "Nijedan gost ne ostane bez odgovora, i program radi do kraja večeri", con: "Gost sa ispravnim brojem dobija neistinit odgovor, a kvar programa niko ne vidi",
    article: [
      ["Gde se razlog izgubi", `
        <p>U redu <code>hook.and_then(|hook| self.hooks.get_mut(hook)?.take())</code>. <code>None</code> može da stigne sa tri mesta: broj ne postoji, indeks je van niza, kuka je prazna. Na izlazu iz lanca to je jedan te isti <code>None</code>, a <code>ok_or</code> mu dodeli jedini razlog koji ima.</p>`],
      ["Zašto to nije sigurniji kod", `
        <p>Kod bez panike izgleda oprezno. Ali <code>get_mut(hook)?</code> ovde ne štiti ni od čega. Ako je indeks van niza, garderoba je pokvarena, i „nepoznat broj“ nije tačan odgovor. Program ne staje, samo prestaje da govori istinu.</p>
        <p>Usput nestaje i trag. Broj je već obrisan iz <code>tickets</code>, pa drugi pokušaj zaista kaže da ne postoji. Test <code>swallowed_bug_leaves_no_trace</code>.</p>`],
      ["A posebna varijanta, Error::EmptyHook?", `
        <p>Poštenije je, jer razlog ostaje. Ali svaki pozivalac tada mora da odluči šta radi sa kvarom koji ne može da popravi, i to kroz sve funkcije iznad. Najčešće na vrhu stoji isto što i za ostale greške: ispiši poruku i nastavi. Vredi kad na vrhu zaista postoji neko ko će to uraditi drugačije, na primer prijaviti kvar i isključiti samo tu garderobu.</p>`],
      ["Kada je ovo ispravno", `
        <p>Kad prazna kuka i <i>jeste</i> očekivana. Ako podaci stižu iz fajla ili iz tuđeg servisa, pravilo ne čuva naš kod, pa ni njegovo kršenje nije naša greška. Tada se proverava jednom, na ulazu, kao na strani <a href="../parse_dont_validate/index.html">Parse, don't validate</a>.</p>`],
    ],
    frames: (input) => play(input, { hl: ["pub fn take(&mut self, number: u32) -> Result<String, Error> {"], say: `Potpis sada priznaje da može da ne uspe. Razlog je samo jedan: ${code("UnknownTicket")}.` }, (s, snap, nth) => ({
      ok: { said: [s.thing, "found"], given: true, hl: ["Ok(thing) => thing,"], say: `Broj ${code(s.n)}: lanac stigne do kraja i vrati ${code(s.thing)}.` },
      unknown: { said: ["nepoznat broj", "seen"], hl: ['Err(Error::UnknownTicket) => "nepoznat broj".to_string(),'], say: `Broja ${code(s.n)} nema. ${nth > 1 ? "Opet tačan odgovor, i radi se dalje." : `Gost dobija tačan odgovor, i šalter radi dalje. Za ovo je ${code("Err")} pravi izbor.`}` },
      empty: { said: ["nepoznat broj", "compare"], hl: ["hook.and_then(|hook| self.hooks.get_mut(hook)?.take())", ".ok_or(Error::UnknownTicket)"], say: `Broj ${code(s.n)} postoji, a kuka je prazna. ${code("take")} vrati ${code("None")}, isti kao za nepostojeći broj, pa gost sa <b>ispravnim</b> brojem čuje da broj ne postoji.` },
    })[s.kind], ({ answer, steps }) => { const bad = bugs(steps); return { out: [answer, bad.length ? "compare" : "found"], hl: ["numbers.iter().map(answer).collect()"], say: bad.length ? `Svi su dobili nekakav odgovor, i nigde ne piše da nešto nije u redu. A gost sa brojem ${code(bad[0].n)} je ostao bez stvari zbog greške koju niko neće tražiti.` : `Bez greške u programu ovo rešenje radi savršeno. Slabost se vidi tek kad neko prekrši pravilo; probaj prvi primer.` }; }),
    draw: board,
  };

  const split = {
    id: "razdvojeno", tab: "3. Svakom svoje", name: "Err za gosta, panika za grešku", file: "split", title: "Očekivan neuspeh se vrati, prekršeno pravilo prekine", height: 334, best: true,
    lead: "Pitanje na svakom mestu je isto: ko je mogao da pogreši? Ako je to gost, vraća se <code>Err</code>. Ako može samo naš kod, <code>expect</code> stane i kaže koje je pravilo prekršeno.",
    pro: "Potpis nabraja samo ono što pozivalac može da reši, a kvar programa se javi odmah i sa razlogom", con: "Kvar programa prekine posao, pa mora da se zna dokle panika sme da stigne",
    article: [
      ["Kako se odlučuje", `
        <ul><li><b>Vrednost je došla spolja</b> (gost, fajl, mreža, sat): neuspeh je očekivan, dakle <code>Result</code>.</li>
        <li><b>Vrednost je napravio naš kod</b> i pravilo kaže da ne može biti drugačija: neuspeh je greška u programu, dakle panika.</li></ul>
        <p>Broj 99 kaže gost. Indeks kuke je u mapu upisao program. Zato ista funkcija ima oba izlaza.</p>`],
      ["Šta piše u expect", `
        <p>Dokumentacija predlaže da poruka kaže zašto se očekivalo da vrednost postoji, a ne šta se desilo. „Kuka je prazna“ ponavlja ono što se već vidi. „Izdat broj treba da pokazuje na punu kuku“ kaže koje pravilo da se traži.</p>
        <p>Kad uz razlog treba i podatak, <code>expect</code> ne može da ga umetne bez pravljenja teksta pri svakom pozivu. Tada je bolje:</p>
        <pre><code>let Some(thing) = self.hooks[hook].take() else {
    panic!("broj {number} je izdat, a kuka {hook} je prazna");
};</code></pre>`],
      ["Zašto ovde ostaju uglaste zagrade", `
        <p><code>self.hooks[hook]</code> je takođe tvrdnja: ovaj indeks postoji. Ako ne postoji, panika sama ispiše i dužinu i indeks. <code>get</code> je za indeks koji je izračunat iz tuđeg podatka, jer <code>None</code> tada ima ko da obradi.</p>`],
      ["Napiši to i u opisu", `
        <p>Panika se ne vidi u potpisu. Zato javna funkcija koja može da je izazove ima odeljak <code># Panics</code> u komentaru. <code>clippy</code> ima i proveru koja na to podseća, <code>missing_panics_doc</code>, ali je podrazumevano isključena.</p>`],
      ["Zamke", `
        <ul><li><b>expect nad tuđim podatkom.</b> „Fajl sigurno postoji“ nije naše pravilo, nego nada.</li>
        <li><b>Panika kao povratna vrednost.</b> Hvatati je sa <code>catch_unwind</code> da bi se obradio pogrešan broj znači pisati <code>Result</code> težim putem.</li>
        <li><b>Pravilo koje može u tip.</b> Najbolja panika je ona koja ne može da se napiše. Ovde bi jedna mapa <code>BTreeMap&lt;u32, String&gt;</code> ukinula i pravilo i <code>expect</code>. Dva odvojena podatka vrede tek kad kuka ima i svoj život, na primer mesto u sali.</li></ul>`],
    ],
    frames: (input) => play(input, { hl: ["pub fn take(&mut self, number: u32) -> Result<String, Error> {"], say: `Potpis je isti kao malopre. Razlika je u tome šta u njega <b>ne</b> ulazi: greška programa nije među razlozima.` }, (s, snap, nth) => {
      if (s.kind === "empty") snap({ hl: ["let hook = hook.ok_or(Error::UnknownTicket)?;"], say: `Broj ${code(s.n)} postoji, pa gost nije pogrešio i upitnik ga propušta. Od ovog reda nadole može da greši samo program.` });
      return {
        ok: { said: [s.thing, "found"], given: true, hl: [`Ok(thing.expect("${EXPECT}"))`], say: `Broj ${code(s.n)} postoji i pravilo važi, pa ${code("expect")} samo vrati ${code(s.thing)}.` },
        unknown: { said: ["nepoznat broj", "seen"], hl: ["let hook = hook.ok_or(Error::UnknownTicket)?;"], say: `Broja ${code(s.n)} nema. ${nth > 1 ? `Opet ${code("Err")}, i radi se dalje.` : `To je rekao gost, pa je neuspeh očekivan: vraća se ${code("Err")}, i šalter radi dalje.`}` },
        empty: { said: ["panika", "compare"], dead: EXPECT, hl: [`Ok(thing.expect("${EXPECT}"))`], say: `Kuka je prazna, a pravilo kaže da ne sme. ${code("expect")} staje i ispisuje <b>koje pravilo</b> je prekršeno. Gostu se ne izmišlja odgovor.` },
      }[s.kind];
    }, ({ stop, left, refused, answer }) => ({ out: [answer, "found"], hl: ["Err(Error::UnknownTicket) => \"nepoznat broj\".to_string(),"], say: stop != null ? `${refused ? "Pogrešan broj je dobio odgovor, a kvar poruku za onoga ko održava program." : "Kvar je dobio poruku za onoga ko održava program."}${left ? ` Cena je vidljiva: neusluženih gostiju: ${code(left)}. Kako da panika obori samo jedan zahtev, pokazuje tab „Dublje“.` : " Dokle panika stigne, pokazuje tab „Dublje“."}` : `Program je ispravan, pa ${code("expect")} nije imao šta da kaže.${refused ? " Pogrešni brojevi su dobili odgovor i ništa nije stalo." : ""} Tako i treba da izgleda svako obično veče.` })),
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: Err za ono što se očekuje, panika za prekršeno pravilo",
    verdict: () => `<p>Prvo rešenje kažnjava goste zbog obične zabune. Drugo zabunu rešava lepo, ali istim odgovorom pokrije i svoju grešku. Treće jedino na oba pitanja odgovori tačno: gost sazna da je broj pogrešan, a onaj ko održava program da je pravilo prekršeno.</p>
      <ul><li><b>Gde izabrano gubi:</b> u trenutku kvara. Posle prazne kuke gosti iza nje nisu usluženi, a u drugom rešenju jesu. Ako je važnije da se radi dalje nego da se kvar odmah vidi, zahtev treba odvojiti u svoju nit ili zadatak, i paniku prijaviti na toj granici.</li>
      <li><b>I gde još:</b> u biblioteci koju koriste drugi. Tamo se ne zna ko poziva, pa je za svaki pogrešan argument obazrivije vratiti <code>Result</code>, ili ponuditi obe funkcije.</li>
      <li><b>Gde panika ne dolazi u obzir:</b> gde stajanje samo po sebi pravi štetu, i u programu prevedenom uz <code>panic = "abort"</code>, gde nema niti koja preživi.</li>
      <li><b>Brzina nije merena.</b> O izboru odlučuje ko treba da sazna za kvar.</li></ul>`,
    article: [
      ["Šta koji zapis tvrdi", `
        <table><thead><tr><th>zapis</th><th>kad nije kako treba</th><th>uzmi ga kad</th></tr></thead><tbody>
        <tr><td><code>v.get(i)</code></td><td><code>None</code></td><td>indeks zavisi od tuđeg podatka</td></tr>
        <tr><td><code>v[i]</code></td><td>panika, sa dužinom i indeksom</td><td>indeks je izračunao ovaj kod, od ovog niza</td></tr>
        <tr><td><code>x.ok_or(razlog)?</code></td><td><code>Err</code> pozivaocu</td><td>neuspeh je očekivan</td></tr>
        <tr><td><code>x.expect("pravilo")</code></td><td>panika, sa pravilom</td><td>vrednost mora da postoji, i umeš da kažeš zašto</td></tr>
        <tr><td><code>x.unwrap()</code></td><td>panika, bez razloga</td><td>test i proba</td></tr>
        <tr><td><code>assert!(uslov)</code></td><td>panika u svakom izdanju</td><td>pravilo se proverava jeftino</td></tr>
        <tr><td><code>debug_assert!(uslov)</code></td><td>panika samo uz uključene provere</td><td>provera je skupa, a sledeći kod je bezbedan i bez nje</td></tr>
        <tr><td><code>unreachable!()</code></td><td>panika</td><td>grana u koju ispravan program ne ulazi</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sve panika</th><th>sve Err</th><th>svakom svoje</th></tr></thead><tbody>
        <tr><td>gost kaže broj koji ne postoji</td><td>program stane</td><td>odgovor</td><td>odgovor</td></tr>
        <tr><td>nov deo programa pomera stvari i pogreši</td><td>stane, bez razloga</td><td>gosti slušaju neistinu</td><td>stane, sa pravilom</td></tr>
        <tr><td>garderoba se učitava iz fajla</td><td>loš fajl ruši tek pri izdavanju</td><td>loš fajl se ne primeti</td><td>pravilo se proveri pri učitavanju i vrati <code>Err</code></td></tr>
        <tr><td>brojanje pogrešnih brojeva za izveštaj</td><td>ne može</td><td>ubroji i kvarove</td><td>tačan broj</td></tr>
        <tr><td>jedan kvar ne sme da zaustavi ostale</td><td>nit po zahtevu, a obaraju je i gosti</td><td>već radi</td><td>nit po zahtevu</td></tr></tbody></table>`],
      ["Oba izlaza u jednoj funkciji, u biblioteci", `
        <p><code>u32::from_str_radix(tekst, osnova)</code> radi tačno ovako. Tekst je tuđ, pa za <code>"8o"</code> vraća <code>Err</code>. Osnovu bira onaj ko piše kod, i mora da bude od 2 do 36; za 40 izaziva paniku. Test <code>one_function_two_exits</code> proverava oba.</p>
        <p>Drugde biblioteka nudi par. <code>v[i]</code> i <code>v.get(i)</code>, <code>borrow_mut</code> i <code>try_borrow_mut</code>, <code>split_at</code> i <code>split_at_checked</code>: prva je tvrdnja, a druga pitanje.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Zapis u dnevnik i nastavak.</b> Kvar se zabeleži, a gostu se kaže „greška kod nas“. Sasvim dobro na granici zahteva; usred funkcije vodi računanju sa pokvarenim podacima.</li>
        <li><b><code>process::exit</code>.</b> Završava ceo proces i preskače svaki <code>drop</code>. Za kraj programa sa porukom bolje je da <code>main</code> vrati <code>Result</code>.</li>
        <li><b>Računanje van opsega.</b> Panika ili tih prelaz, zavisno od izdanja, ima svoju stranu: <a href="../explicit_overflow/index.html">Explicit overflow</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const V = { x: 16, y: 86, w: 220, h: 60 }, WHO = [{ x: 296, y: 30, w: 180, h: 60 }, { x: 296, y: 142, w: 180, h: 60 }], END = [{ x: 536, y: 30, w: 208, h: 60 }, { x: 536, y: 142, w: 208, h: 60 }];
  const who = {
    label: "Odakle je vrednost, i kuda onda ide neuspeh", height: 232,
    frames: () => [
      { t: ["broj 99", "rekao gost"], to: 0, end: "ok_or(...)?", say: "Broj je stigao spolja. Naš kod ne može da garantuje da postoji, a gost može da ga ispravi. Ide u <code>Result</code>." },
      { t: ["fajl sa kukama", "čita se sa diska"], to: 0, end: "read_to_string(...)?", say: "Ni disk nije pod našom kontrolom. Fajl je možda obrisan, i to nije greška u kodu." },
      { t: ["indeks kuke", "upisan u tickets"], to: 1, end: "expect(\"pravilo\")", say: "Indeks je u mapu upisao naš kod. Ako vodi do prazne kuke, nijedan pozivalac to ne može da popravi. Ide u paniku." },
      { t: ["\"127.0.0.1\"", "stoji u kodu"], to: 1, end: "expect(\"stalna adresa\")", say: "Tekst je tuđi tip podatka, ali ovaj je napisan u samom programu. Ako se ne čita, ispravlja ga programer." },
      { t: ["isti tekst", "sada iz podešavanja"], to: 0, end: "parse()?", say: "Čim ta adresa pređe u podešavanja, menja se i odgovor. Odlučuje <b>poreklo</b> vrednosti, a ne funkcija koja se zove." },
    ],
    draw: (f) => [...box("v", V, f.t[0], { lines: [f.t[1]], state: "active" }),
      ...WHO.flatMap((b, i) => box(`w${i}`, b, ["spolja", "iz našeg koda"][i], { lines: [["može da pogreši", "važi pravilo"][i]], state: f.to === i ? "active" : "idle" })),
      ...END.flatMap((b, i) => box(`e${i}`, b, ["Result", "panika"][i], { lines: [f.to === i ? f.end : "ne ovde"], state: f.to === i ? (i ? "compare" : "found") : "ghost" })),
      ...WHO.flatMap((b, i) => [...wire(`a${i}`, V, b, { state: f.to === i ? "active" : "ghost" }), ...wire(`b${i}`, b, END[i], { state: f.to === i ? "active" : "ghost" })])],
  };
  const REACH = [
    ["jedna nit za sve", ["kaput", "nepoznat broj", "panika", "niko ne radi"]],
    ["nit po gostu, zatrovana brava", ["kaput", "nepoznat broj", "panika", "panika"]],
    ["nit po gostu, nastavlja se", ["kaput", "nepoznat broj", "panika", "šal"]],
  ];
  const reach = {
    label: "Isti gosti i ista prazna kuka, tri granice", height: 236,
    frames: () => [
      { n: 1, say: "Kao u sceni: svi gosti su u istoj niti. Panika kod broja 12 prekine i sve posle njega." },
      { n: 2, say: "Svaki gost u svojoj niti, a garderoba je iza <code>Mutex</code>-a. Panika obori samo nit broja 12. Ali desila se pod bravom, pa je brava <b>zatrovana</b>, i <code>lock().unwrap()</code> obori i sledećeg." },
      { n: 3, say: "Zatrovana brava je upozorenje: neko je stao usred posla, proveri podatke. Ko ih proveri, uzme ih sa <code>into_inner</code> i usluži broj 13. To je odluka, a ne prečica." },
    ],
    draw: (f) => [...[11, 99, 12, 13].map((n, i) => label(`h${i}`, 312 + i * 122, 24, `broj ${n}`, { anchor: "middle" })),
      ...REACH.flatMap(([t, cells], r) => [mark.text(`t${r}`, 16, 66 + r * 64, t, { size: 13 }),
        ...cells.map((c, i) => mark.cell(`c${r}${i}`, 256 + i * 122, 40 + r * 64, 114, 42, r < f.n ? c : "", { size: 12, state: r >= f.n ? "ghost" : c === "panika" ? "compare" : c === "niko ne radi" ? "dim" : r === f.n - 1 ? "found" : "seen" }))])],
  };
  const FORMS = [["assert!(uslov)", "proverava", "proverava"], ["debug_assert!(uslov)", "proverava", "ne izvršava se"], ["x.expect(...)", "proverava", "proverava"], ["v[i]", "proverava", "proverava"]];
  const builds = {
    label: "Koje provere ostaju u kom izdanju", height: 236,
    frames: () => [
      { on: 0, say: "<code>assert!</code> radi uvek i ne može da se isključi. To je podrazumevan izbor za pravilo." },
      { on: 1, say: "<code>debug_assert!</code> u release izdanju podrazumevano nestane. Ni sam uslov se ne izračuna, pa u njega ne sme da se stavi ništa što program mora da uradi." },
      { on: 2, say: "<code>expect</code> i <code>unwrap</code> ne zavise od izdanja. Bez vrednosti nemaju šta da vrate." },
      { on: 3, say: "Ni provera indeksa ne nestaje u release izdanju. Samo računanje sa prelaskom opsega menja ponašanje, i to je tema druge strane." },
    ],
    draw: (f) => [label("h0", 16, 24, "zapis"), label("h1", 420, 24, "debug", { anchor: "middle" }), label("h2", 632, 24, "release", { anchor: "middle" }),
      ...FORMS.flatMap(([t, a, b], r) => [mark.cell(`f${r}`, 16, 38 + r * 48, 260, 40, t, { size: 14, state: r === f.on ? "active" : "idle" }),
        ...[a, b].map((v, i) => mark.cell(`v${r}${i}`, 320 + i * 212, 38 + r * 48, 200, 40, v, { size: 13, state: r !== f.on ? "idle" : v === "proverava" ? "found" : "compare" }))])],
  };

  LC.start({
    title: "Panic or Result", group: "Error handling", home: "rust_patterns/index.html", strict: true,
    summary: "Neuspeh koji se očekuje vrati kao Err, a prekršeno pravilo programa prekini panikom koja kaže koje je.",
    input: {
      fields: [{ id: "hooks", label: "kuke", size: 34 }, { id: "guests", label: "gosti", size: 18 }],
      presets: [
        { label: "Pogrešan broj i prazna kuka", values: { hooks: "11 kaput, 12 prazna, 13 šal", guests: "11, 99, 12, 13" } },
        { label: "Program ispravan, gosti greše", values: { hooks: "11 kaput, 12 kapa, 13 šal", guests: "99, 12, 98, 11" } },
        { label: "Isti broj dvaput", values: { hooks: "11 kaput, 12 kapa", guests: "11, 11, 12" } },
        { label: "Samo greška programa", values: { hooks: "7 torba, 8 prazna, 9 šešir", guests: "7, 8, 9" } },
        { label: "Sve u redu", values: { hooks: "11 kaput, 12 kapa", guests: "12, 11" } },
      ],
      parse({ hooks, guests }) {
        const parts = (t) => t.split(",").map((p) => p.trim().toLowerCase()).filter(Boolean), list = parts(hooks), said = parts(guests);
        if (!list.length || list.length > 4) throw new Error("Za prikaz od jedne do četiri kuke, odvojene zarezom.");
        if (!said.length || said.length > 5) throw new Error("Za prikaz od jednog do pet gostiju, odvojenih zarezom.");
        const out = { hooks: list.map((p) => {
          const hit = /^(\d{1,3})\s+([a-zčćžšđ]{1,10})$/.exec(p);
          if (!hit) throw new Error(`„${p}“: treba broj do 999, pa stvar do deset slova ili „prazna“.`);
          return { n: Number(hit[1]), thing: hit[2] === "prazna" ? null : hit[2] };
        }), guests: said.map((p) => { if (!/^\d{1,3}$/.test(p)) throw new Error(`„${p}“ nije broj od 0 do 999.`); return Number(p); }) };
        if (new Set(out.hooks.map((h) => h.n)).size < out.hooks.length) throw new Error("Isti broj ne može da bude izdat za dve kuke.");
        return out;
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { hooks: [11, 12, 13, 14].slice(0, 1 + Math.floor(rnd() * 4)).map((n) => ({ n, thing: rnd() < 0.3 ? null : pick(["kaput", "kapa", "šal", "torba"]) })), guests: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => pick([11, 12, 13, 14, 99])) };
      },
      // Prvo i treće rešenje namerno staju: prvo na svakom neuspehu, treće samo na praznoj kuki.
      valid({ hooks, guests }, answer, scene) {
        const left = new Map(hooks.map((h) => [h.n, h.thing])), count = { ok: 0, unknown: 0, empty: 0 };
        for (const n of guests) {
          const kind = !left.has(n) ? "unknown" : left.get(n) ? "ok" : "empty";
          left.delete(n);
          if ((scene.id === "panika" && kind !== "ok") || (scene.id === "razdvojeno" && kind === "empty")) return answer === `izdato: ${count.ok}, odbijeno: ${count.unknown}, stao kod broja ${n}`;
          count[kind]++;
        }
        if (scene.id === "zadatak") return answer === `pogrešio gost: ${count.unknown}, pogrešio program: ${count.empty}`;
        return answer === `izdato: ${count.ok}, odbijeno: ${count.unknown + count.empty}, program radi`;
      },
    },
    scenes: [task, allPanic, allError, split],
    compare,
    deep: {
      title: "Panic or Result, dublje",
      figures: { "Struktura": who, "Dokle panika stigne": reach, "assert i debug_assert": builds },
      article: [
        ["Problem", `
          <p>Rust ima dva načina da kaže „nije uspelo“, i oba se lako napišu na svakom mestu. Ko se plaši panike, sve pretvori u <code>Err</code>, pa se sopstvene greške sakriju među tuđe. Ko se umori od <code>Result</code>-a, svuda stavi <code>unwrap</code>, pa program obori prvi pogrešno otkucan broj.</p>`],
        ["Rešenje", `
          <p>Ne pitaj koliko je kvar ozbiljan, nego <b>ko može nešto da uradi povodom njega</b>. Ako može pozivalac, ili čovek iza njega, vrati mu razlog. Ako može samo onaj ko piše kod, stani na licu mesta i reci koje pravilo ne važi. Panika nije jača greška od <code>Err</code>, nego poruka drugoj osobi.</p>`],
        ["Analogija", `
          <p>Na kasi se otkuca šifra koja ne postoji: kasa zapišti i čeka novu. To je <code>Err</code>. A kad se na kraju dana ispostavi da fioka sadrži manje nego što traka kaže, kasa ne nudi „pokušajte ponovo“. Zaključa se i zove onoga ko ume da je otvori, jer svaki sledeći račun na pokvarenoj kasi pravi nov problem.</p>`],
        ["Struktura", `
          <ul><li><b>Spoljna vrednost</b>: broj koji kaže gost. Proverava se jednom, gde ulazi.</li>
          <li><b>Pravilo</b>: izdat broj pokazuje na punu kuku. Napisano je rečima uz tip.</li>
          <li><b>Očekivan neuspeh</b>: <code>Error::UnknownTicket</code>, vidi se u potpisu.</li>
          <li><b>Tvrdnja</b>: <code>expect</code> na mestu gde se kod oslanja na pravilo.</li>
          <li><b>Granica</b>: mesto do kog panika sme da stigne, i gde se prijavi.</li></ul>`],
        ["Dokle panika stigne", `
          <p>Panika prekida <b>nit</b> u kojoj je nastala, a ne nužno ceo program. Ako je to glavna nit, program se završava. U ostalim slučajevima <code>join()</code> vrati <code>Err</code>, i onaj ko je nit pokrenuo može da prijavi kvar i nastavi sa drugim zahtevima.</p>
          <p>Zajednički podaci su tu osetljivo mesto. <code>Mutex</code> pamti da je neko pao držeći bravu. Test <code>panic_stops_at_the_thread</code> pušta sva tri reda sa slike. Podrazumevano ponašanje, u kome i ostali padnu, postoji zato da niko ne radi sa podacima koji su možda ostali na pola.</p>
          <p>Sve ovo važi dok se panika razmotava. Uz <code>panic = "abort"</code> u <code>Cargo.toml</code> prva panika završi ceo proces.</p>`],
        ["assert i debug_assert", `
          <p>Pravilo može da se proveri i unapred, na jednom mestu, umesto da se čeka da neko naleti na praznu kuku:</p>
          <pre><code>debug_assert!(
    self.tickets.values().all(|&amp;h| self.hooks[h].is_some()),
    "izdat broj treba da pokazuje na punu kuku"
);</code></pre>
          <p>Ova provera obilazi celu garderobu, pa na početku svakog <code>take</code> menja složenost funkcije. Zato ide u <code>debug_assert!</code>: testovi je prolaze stalno, a release izdanje je preskoči. Jeftina provera, na primer jedno poređenje, ide u <code>assert!</code>. Dokumentacija kaže isto: zamenu radi tek kad merenje pokaže da treba, i samo u bezbednom kodu.</p>
          <p>Zašto <code>unsafe</code> kod ne sme da se osloni na <code>debug_assert!</code>, piše na strani <a href="../safe_unsafe/index.html">Safe wrapper around unsafe</a>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Funkcija ima i tuđe podatke i sopstvena pravila, pa ima dve vrste neuspeha.</li>
          <li>Enum grešaka ima varijantu za koju niko ne ume da napiše granu, na primer <code>Internal</code> ili <code>ShouldNotHappen</code>. To je panika koja se predstavlja kao greška.</li>
          <li>U kodu stoji <code>.ok()</code>, <code>unwrap_or_default()</code> ili prazna grana <code>None</code> uz komentar „ovo se ne dešava“.</li></ul>`],
        ["Kako se primenjuje", `
          <ol><li>Za svaki <code>unwrap</code> reci naglas zašto ne može da pukne. Ako rečenica počinje sa „korisnik neće“, napiši <code>Result</code>.</li>
          <li>Ako rečenica govori o tvom kodu, upiši je u <code>expect</code>.</li>
          <li>Ako rečenicu ne umeš da završiš, to je mesto na kome će pući.</li>
          <li>Pogledaj može li tip da preuzme pravilo. <code>expect</code> koji nestane je bolji od onog sa dobrom porukom.</li>
          <li>Dopuni opis funkcije odeljkom <code># Panics</code>.</li>
          <li>Odluči gde je granica: nit, zadatak ili proces. Na njoj kvar mora nekome da se javi.</li>
          <li>Test napiši za oba izlaza. Za paniku postoji <code>#[should_panic(expected = "deo poruke")]</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> spisak grešaka u potpisu ostaje kratak, i svaka ima nekoga ko ume da odgovori na nju.</li>
          <li><b>Za:</b> kvar se vidi blizu mesta gde je pravilo prekršeno, a ne kao čudan izveštaj nedelju dana kasnije.</li>
          <li><b>Protiv:</b> panika se ne vidi u potpisu, i prevodilac ne podseća na nju.</li>
          <li><b>Protiv:</b> granicu neko mora da napravi. Bez nje jedno prekršeno pravilo zaustavi i one koji sa njim nemaju ništa.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: kako <code>Err</code> putuje do onoga ko odlučuje.</li>
          <li><a href="../error_enum/index.html"><b>Error enum</b></a>: kako da pozivalac razlikuje očekivane greške.</li>
          <li><a href="../explicit_overflow/index.html"><b>Explicit overflow</b></a>: jedina uobičajena greška koja menja ponašanje sa izdanjem.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: kako tip ukine i proveru i <code>expect</code>.</li>
          <li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: šta panika pod bravom uradi ostalima.</li>
          <li><a href="../../architecture/actor_model/index.html"><b>Actor model</b></a>: nadzornik koji posle panike pokrene deo programa ponovo.</li><li><a href="../../memory/panic_unwind/index.html"><b>Panic and unwinding</b></a>: šta panika uradi sa okvirima i vlasnicima.</li><li><a href="../exit_code/index.html"><b>ExitCode instead of process::exit</b></a>: kako <code>main</code> od greške napravi izlazni kod po kome skripta odlučuje.</li><li><a href="../track_caller/index.html"><b>#[track_caller]</b></a>: kad je panika pravi izbor: da pokaže red onoga ko je pogrešno pozvao, a ne samu proveru.</li><li><a href="../const_assert/index.html"><b>Compile-time assertions</b></a>: kad je pravilo o konstantama, ista panika se desi dok se program prevodi.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/macro.panic.html" target="_blank" rel="noopener">panic!</a>, sa odeljkom kada panika a kada <code>Result</code>, <a href="https://doc.rust-lang.org/std/error/index.html#common-message-styles" target="_blank" rel="noopener">Common Message Styles</a> za <code>expect</code>, <a href="https://doc.rust-lang.org/std/macro.debug_assert.html" target="_blank" rel="noopener">debug_assert!</a>, <a href="https://doc.rust-lang.org/std/primitive.u32.html#method.from_str_radix" target="_blank" rel="noopener">u32::from_str_radix</a>, i poglavlje knjige <a href="https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html" target="_blank" rel="noopener">To panic! or Not to panic!</a>.</p>`],
      ],
    },
  });
})();
