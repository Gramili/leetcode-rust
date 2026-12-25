// Saga: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const KNOWN = ["let", "hotel", "prevoz", "izlet"], TRIES = 3;
  const list = (a) => a.join(", ") || "nijedno";
  const result = (names, booked, told = []) => `rezervisano: ${list(names.filter((_, i) => booked[i]))}; prijavljeno: ${list(told)}`;

  // ---------- crtež ----------
  const place = (i, n) => ({ x: (W - n * 172 + 22) / 2 + i * 172, y: 122, w: 150, h: 56 });
  const TOP = { x: W / 2 - 110, y: 14, w: 220, h: 54 };
  /** Gore je program, u sredini servisi, a ispod svakog ono što o njemu vide ostali. `f.act` je poziv koji upravo traje. */
  const scene = (names, f, top) => {
    const n = names.length, m = [...box("top", TOP, top.name, { lines: [top.line(f)], state: f.act ? (f.act.ok ? "active" : "compare") : f.end ? (f.bad ? "compare" : "found") : "idle" })];
    m.push(label("ov", 24, 206, "šta sada vide ostali putnici", { size: 13 }));
    names.forEach((name, i) => {
      const b = place(i, n), act = f.act?.i === i ? f.act : null, on = f.booked[i], full = f.full[i];
      const line = act && !act.ok ? (act.what === "reserve" ? "odbijeno" : "otkaz nije prošao") : on ? "rezervisano" : f.undone[i] ? "otkazano" : full ? "nema mesta" : "slobodno";
      m.push(...box(`s${i}`, b, name, { lines: [line], state: act ? (act.ok ? "active" : "compare") : on ? (f.bad ? "compare" : "found") : f.undone[i] ? "seen" : "idle" }));
      m.push(mark.link(`w${i}`, TOP.x + 40 + i * (140 / Math.max(1, n - 1)), TOP.y + TOP.h + 2, b.x + 75, b.y - 4, { arrow: true, state: act ? (act.ok ? "active" : "compare") : "idle" }));
      m.push(mark.cell(`o${i}`, b.x, 216, b.w, 30, on || full ? "nema mesta" : "ima mesta", { size: 13, state: on ? "compare" : "idle" }));
    });
    if (f.act) m.push(mark.text("call", TOP.x + TOP.w + 16, 38, f.act.what === "reserve" ? `rezerviši: ${names[f.act.i]}` : `otkaži: ${names[f.act.i]}`, { size: 14, cls: "strong" }));
    return m;
  };
  const start = ({ names, fail }) => ({ booked: names.map(() => false), undone: names.map(() => false), full: names.map((_, i) => i === fail - 1) });
  const copy = (s) => ({ booked: [...s.booked], undone: [...s.undone], full: s.full });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tri firme, a nijedna ne zna za drugu", height: 370,
    lead: "Putovanje su let, hotel i prevoz, svaki kod druge firme. Ima smisla samo celo. Kad treći korak ne uspe, prva dva su već potvrđena.",
    article: [
      ["Šta se tačno traži", `
        <p>Rezervacije se prave redom. Bilo koja može da bude odbijena, i svuda je ostalo poslednje mesto. Na kraju treba da važi jedno od dva: rezervisano je <b>sve</b>, ili <b>ništa</b>.</p>
        <p>Uz to se zadaje i drugi kvar: kod jedne firme otkazivanje ne uspe prvih nekoliko puta. Izlaz je šta je ostalo rezervisano, i šta je prijavljeno čoveku.</p>`],
      ["Zašto ne transakcija", `
        <p>U jednoj bazi ovo je rešen problem: <code>BEGIN</code>, tri upisa, i <code>ROLLBACK</code> ako treći ne uspe. Ali baze su tri, i nisu naše. Svaka firma je svoju transakciju već završila kad je rekla „rezervisano“. Nema više šta da se vrati; može samo da se napravi <b>nov</b> poziv sa suprotnim dejstvom.</p>`],
      ["Šta to menja za ostale", `
        <p>Nezavršenu transakciju u bazi drugi ne vide. Rezervaciju vide svi, i to odmah. Ko u tom trenutku traži hotel, dobije „nema mesta“, iako će se soba za minut vratiti. To nijedno rešenje na ovoj stranici ne uklanja.</p>`],
    ],
    frames(input) {
      const { names, fail } = input, s = start(input), f = [];
      f.push({ ...copy(s), say: `Putovanje je ${code(names.join(" + "))}. Svaka firma ima svoju bazu, i svuda je ostalo <b>poslednje</b> mesto.` });
      for (let i = 0; i < names.length; i++) {
        if (i === fail - 1) { f.push({ ...copy(s), act: { i, what: "reserve", ok: false }, say: `${code(names[i])}: mesta nema. Bez toga putovanje nema smisla.${i ? ` A već je potvrđeno: ${code(list(names.slice(0, i)))}.` : ""}` }); break; }
        s.booked[i] = true;
        f.push({ ...copy(s), act: { i, what: "reserve", ok: true }, say: `${code(names[i])} je rezervisan, i to važi <b>odmah</b>. ${i ? "I ovde je mesto nestalo za sve ostale." : "Ko sada pogleda ponudu, mesta više ne vidi, iako putovanje još nije sigurno."}` });
      }
      f.push({ ...copy(s), one: true, say: fail
        ? `Da je sve u jednoj bazi, ${code("ROLLBACK")} bi vratio stanje, i <b>niko sa strane ne bi video</b> da se išta dešavalo.`
        : `Da je sve u jednoj bazi, ostali bi sve videli tek na kraju, odjednom, posle ${code("COMMIT")}. Ovde su međustanja videli svi.` });
      f.push({ ...copy(s), one: true, end: true, answer: `treba da ostane: ${fail ? "nijedno" : list(names)}`, say: fail
        ? fail === 1 ? `Ovde te naredbe nema. Ovog puta nije ni potrebna: odbijen je prvi korak, pa ostaje ${code("nijedno")}. Pitanje je šta bi bilo da je odbijen drugi.` : `Ovde te naredbe nema, jer su firme svoj deo već završile. Treba da ostane: ${code("nijedno")}. Do toga se stiže samo <b>novim pozivima</b>, a i oni mogu da ne uspeju.`
        : `Ovog puta je sve uspelo, i ostaje: ${code(list(names))}. Pitanje je šta bi bilo da poslednji korak nije.` });
      return f;
    },
    draw(f, input) {
      const n = input.names.length, m = scene(input.names, f, { name: "putovanje", line: (x) => `rezervisano: ${x.booked.filter(Boolean).length} od ${n}` });
      if (f.one) {
        m.push(mark.cell("db", 24, 268, 712, 88, "", { state: f.end ? "ghost" : "active" }), label("dbt", 40, 290, "da je jedna baza i jedna transakcija"));
        input.names.forEach((t, i) => m.push(mark.cell(`d${i}`, 40 + i * 130, 304, 120, 36, input.fail ? `${t}: vraćen` : `${t}: upisan`, { size: 13, state: f.end ? "ghost" : "found" })));
        m.push(mark.text("dbr", 720, 327, input.fail ? "ROLLBACK" : "COMMIT", { size: 15, cls: "strong", anchor: "end" }));
      }
      return m;
    },
  };

  // ---------- 1. samo napred ----------
  const forward = {
    id: "napred", tab: "1. Bez poništavanja", name: "Samo napred", file: "forward", title: "Rezerviši redom, stani na grešci", height: 262,
    lead: "Kod je kratak i greška se ne guta: upitnik je uredno vrati. Ali ono što je pre nje urađeno ostaje urađeno.",
    pro: "Tri reda; dovoljno kad je korak jedan, ili kad je sve u istoj bazi", con: "Posle greške ostaju rezervacije koje niko ne koristi i za koje niko ne zna",
    article: [
      ["Zašto izgleda ispravno", `
        <p><code>service.reserve()?</code> je oblik koji se u Rustu svuda preporučuje. U funkciji koja samo računa, izlazak na pola ne ostavlja trag: lokalne promenljive nestanu. Ovde su tragovi kod tuđih firmi, a tamo <code>Drop</code> ne stiže.</p>`],
      ["Šta je ostalo viseće", `
        <p>Pozivalac dobije <code>Err</code> i kupcu kaže da putovanja nema. Kupac proba opet, i sada su dva leta zauzeta. Trag postoji samo u bazama tih firmi, i otkrije se kad stigne račun.</p>`],
      ["Može li drugačiji redosled", `
        <p>Može da pomogne: korak koji najčešće ne uspe stavi prvi, pa iza njega nema šta da ostane. To smanjuje broj slučajeva, ali bilo koji korak može da ne uspe, pa i poslednji.</p>`],
      ["Kada je dovoljno", `
        <p>Kad rezervacija sama istekne. Ako firma drži mesto 15 minuta i pušta ga ako se ne potvrdi, zaboravljene rezervacije se same počiste. To je dobra osobina servisa, i vredi je tražiti pre pisanja sage.</p>`],
    ],
    frames(input) {
      const { names, fail } = input, s = start(input), f = [{ ...copy(s), hl: ["for service in services {"], say: `Funkcija prolazi kroz spisak: ${code(names.join(", "))}. Za neuspeh je predviđeno samo da se izađe.` }];
      let i = 0;
      for (; i < names.length && i !== fail - 1; i++) {
        s.booked[i] = true;
        f.push({ ...copy(s), act: { i, what: "reserve", ok: true }, hl: ["self.booked = true;"], say: `${code(names[i])}: rezervisano.${i ? "" : " Petlja ide dalje, i nigde ne piše šta je urađeno."}` });
      }
      if (fail) f.push({ ...copy(s), act: { i, what: "reserve", ok: false }, hl: ["if self.full {", "service.reserve()?;"], say: `${code(names[i])}: nema mesta. Upitnik izlazi iz funkcije, i petlja se prekida <b>ovde</b>.` });
      const hang = s.booked.filter(Boolean).length;
      f.push({ ...copy(s), end: true, bad: !!fail && hang > 0, answer: result(names, s.booked), hl: ["pub fn book(services: &mut [Service]) -> Result<(), Refused> {"], say: fail
        ? hang ? `Kupcu je rečeno da putovanja nema, a rezervisano je ostalo ${code(list(names.filter((_, k) => s.booked[k])))}. Ta mesta niko ne koristi, a drugi ih <b>ne mogu dobiti</b>.` : `Odbijen je već prvi korak, pa nema šta da ostane. Ovo je jedini neuspeh koji ovaj oblik podnosi.`
        : `Sve je rezervisano. Kod nije ni imao priliku da pokaže šta mu fali.` });
      return f;
    },
    draw: (f, input) => scene(input.names, f, { name: "book", line: (x) => (x.end ? (input.fail ? "vraća Err" : "vraća Ok") : "radi redom") }),
  };

  // ---------- 2. poništi unazad ----------
  const undo = {
    id: "unazad", tab: "2. Poništi unazad", name: "Poništavanje u petlji", file: "undo", title: "Na grešci otkaži sve pre nje", height: 262,
    lead: "Svaki korak dobija svoju suprotnost. Kad jedan ne uspe, petlja otkaže prethodne, od poslednjeg ka prvom. Radi, sve dok i otkazivanje radi.",
    pro: "Pet redova više, i najčešći neuspeh je pokriven", con: "Otkazivanje koje ne uspe se gubi, a gašenje programa usred petlje ostavlja pola posla",
    article: [
      ["Ideja sage", `
        <p>Posao je niz koraka, i svaki korak koji nešto promeni kod drugih ima i <b>korak koji to poništava</b>. Rezervaciji odgovara otkazivanje, naplati povraćaj, slanju robe povrat. To nije <code>ROLLBACK</code>: povraćaj je nova uplata, i na izvodu se vide obe.</p>`],
      ["Zašto unazad", `
        <p>Kasniji korak često se oslanja na raniji: prevoz je vezan za hotel, hotel za dan sletanja. Ako se prvo otkaže ono na šta se drugi oslanja, on nakratko visi. Unazad se to ne dešava. Kad su koraci nezavisni, kao ovde, redosled nije obavezan, i poništavanje može da ide i uporedo.</p>`],
      ["Gde pukne", `
        <p>U redu <code>let _ = done.cancel();</code>. Poništavanje je isti onakav poziv preko mreže kao i rezervacija, i pada iz istih razloga. A dolazi baš kad nešto već ne valja, pa je kvar verovatniji nego inače.</p>
        <p>Upitnik umesto <code>let _</code> bio bi gori: prekinuo bi petlju, pa ni ranije rezervacije ne bi bile otkazane.</p>`],
      ["Može li petlja oko otkazivanja", `
        <p>„Pokušavaj dok ne uspe“ reši kratak kvar. Dug kvar drži kupca i nit, a ako se program za to vreme ugasi, spisak onoga što treba otkazati nestaje sa njim. Znanje o nezavršenom poslu mora da nadživi program, i to je treće rešenje.</p>`],
      ["Detalji u Rustu", `
        <p>Petlja ide po indeksu jer je <code>at</code> ujedno i podatak dokle se stiglo: <code>services[..at]</code> je sve pre koraka koji nije uspeo, a kod njega samog nema šta da se otkaže. Prevodi se i sa <code>services.iter_mut().enumerate()</code>, što na prvi pogled deluje kao dve pozajmice istog spiska. Prevodilac vidi da grana sa <code>return</code> petlju više ne nastavlja, pa prva pozajmica tu prestaje. Drži to test <code>undo_inside_iter_mut</code>.</p>`],
    ],
    frames(input) {
      const { names, fail, stuck, times } = input, s = start(input), f = [{ ...copy(s), hl: ["for at in 0..services.len() {"], say: `Napred je isto kao malopre. Razlika je u onome što se radi kad korak ne uspe.` }];
      let i = 0, lost = null;
      for (; i < names.length && i !== fail - 1; i++) {
        s.booked[i] = true;
        f.push({ ...copy(s), act: { i, what: "reserve", ok: true }, hl: ["self.booked = true;"], say: `${code(names[i])}: rezervisano.${i ? "" : " Indeks je ujedno i podatak dokle se stiglo."}` });
      }
      if (fail) {
        f.push({ ...copy(s), act: { i, what: "reserve", ok: false }, hl: ["if services[at].reserve().is_err() {"], say: `${code(names[i])}: nema mesta. ${i ? "Umesto izlaska, sada se ide <b>unazad</b>." : "Pre njega nema ničega, pa nema ni šta da se otkaže."}` });
        for (let k = i - 1; k >= 0; k--) {
          const ok = !(k === stuck - 1 && times > 0);
          if (ok) { s.booked[k] = false; s.undone[k] = true; } else lost = k;
          f.push({ ...copy(s), act: { i: k, what: "cancel", ok }, hl: ok ? ["for done in services[..at].iter_mut().rev() {", "self.booked = false;"] : ["let _ = done.cancel();"], say: ok
            ? `${code(names[k])} je otkazan i mesto se vratilo. Ko ga je u međuvremenu tražio, dobio je „nema mesta“.`
            : `${code(names[k])}: <b>ni otkazivanje nije prošlo</b>. Greška se odbacuje i petlja ide dalje, jer ovde nema gde da se zapiše.` });
        }
      }
      f.push({ ...copy(s), end: true, bad: lost != null, answer: result(names, s.booked), hl: ["pub fn book(services: &mut [Service]) -> Result<(), Refused> {"], say: !fail ? `Sve je uspelo, pa poništavanje nije ni probano.`
        : lost != null ? `Ostalo je rezervisano ${code(names[lost])}, a funkcija vraća isto ${code("Err")} kao da je sve čisto. Prethodno rešenje je ostavilo: ${code(i)}. Ovo ostavlja 1, i isto tako <b>ćuti o tome</b>.`
        : i === 0 ? `Odbijen je prvi korak, pa nije ni bilo šta da visi.`
        : `Ništa nije ostalo rezervisano. Otkazivanje je svaki put uspelo iz prve, a na to se ne može računati.` });
      return f;
    },
    draw: (f, input) => scene(input.names, f, { name: "book", line: (x) => (x.end ? (input.fail ? "vraća Err" : "vraća Ok") : x.act?.what === "cancel" ? "ide unazad" : "radi redom") }),
  };

  // ---------- 3. koordinator ----------
  const MARK = { Waiting: "idle", Booked: "found", Canceling: "compare", Canceled: "seen", Stuck: "compare" };
  const coordinator = {
    id: "koordinator", tab: "3. Koordinator sa zapisom", name: "Koordinator sa zapisom", file: "coordinator", title: "Saga pamti dokle je stigla, i ne zaboravlja", height: 330, best: true,
    lead: "Isti koraci napred i nazad, ali stanje svakog piše u zapisu koji se čuva. Poništavanje koje ne uspe ostaje na redu, a kad se ni posle tri puta ne uspe, zove se čovek.",
    pro: "Nezavršen posao je podatak: nastavlja se posle gašenja, ponavlja, i vidi se", con: "Zapis treba čuvati posle svakog koraka, a pozivi moraju da podnesu ponavljanje",
    article: [
      ["Ideja", `
        <p>Umesto petlje koja sve uradi u jednom dahu, <code>advance</code> uradi <b>jedan korak</b> i vrati se. Šta je sledeće, čita se iz zapisa: ako se ide napred, prvi koji čeka, a ako se ide nazad, poslednji koji još stoji. Zato je svejedno da li je prethodni korak bio malopre ili pre sat vremena, u drugom pokretanju programa.</p>`],
      ["Zašto se ništa ne zaboravi", `
        <p>Korak napušta spisak poslova samo na dva načina: <code>Canceled</code>, dakle otkazan je, ili <code>Stuck</code>, dakle prijavljen je. Treći ishod ne postoji. Test <code>continues_from_the_record</code> prekida posao posle svakog koraka i nastavlja iz kopije zapisa; kraj je uvek isti.</p>`],
      ["Saga nije transakcija", `
        <p>Na slici donji red pokazuje šta vide ostali. Između prve rezervacije i poslednjeg otkazivanja vide zauzeta mesta koja će se vratiti. Transakcija to krije, a saga <b>ne može</b>.</p>
        <p>Zato se međustanje imenuje: rezervacija je „na čekanju“, a ne „potvrđena“, pa drugi servis zna da još nije konačna. Ako drugi kupac sme da vidi samo krajnje stanje, saga nije dovoljna.</p>`],
      ["Najvažnija zamka: poziv je prošao, a zapis nije", `
        <p>Program može da se ugasi posle poziva, a pre nego što se zapis sačuva. Tada isti korak radi ponovo. Ovde to ne smeta: druga rezervacija istog mesta ne menja ništa, i test <code>repeated_step_is_harmless</code> ponavlja svaki korak baš tako. Pravom servisu se šalje oznaka putovanja, po kojoj prepozna ponovljen zahtev. Vidi <a href="../idempotency/index.html">Idempotency</a>.</p>`],
      ["Nije se javio nije isto što i odbio", `
        <p>U primeru servis jasno kaže „nema mesta“. Kad umesto odgovora istekne rok, ne zna se da li je rezervacija nastala. Bezbedno je otkazati i taj korak, pod uslovom da servis otkazivanje nepostojećeg prihvati kao uspeh.</p>`],
      ["Kada tri pokušaja nisu dovoljna", `
        <p>Pokušaji jedan za drugim troše se u istoj sekundi, dok kvar još traje. Između njih prolazi vreme, i to sve više. Ovde to radi onaj ko zove <code>advance</code>; zapis samo broji. A <code>Stuck</code> nije poraz: neko pozove hotel telefonom, i zna tačno koji.</p>`],
      ["Detalji u Rustu", `
        <p><code>Step</code> je <code>enum</code>, pa broj neuspeha postoji samo dok otkazivanje traje. <code>Saga</code> ne drži servise, nego ih dobija pri svakom pozivu: sve što je u njoj može da se upiše u bazu. Da drži <code>&amp;mut Service</code>, ne bi mogla da nadživi program.</p>`],
    ],
    frames(input) {
      const { names, fail, stuck, times } = input, s = start(input), rec = names.map(() => ["Waiting"]), f = [];
      let undoing = false, left = times;
      const snap = (o) => f.push({ ...copy(s), rec: rec.map((r) => [...r]), undoing, ...o });
      snap({ hl: ["let steps = vec![Step::Waiting; len];"], say: `Koordinator prvo napravi zapis: svaki korak čeka. Zapis se čuva u našoj bazi posle svakog koraka.` });
      let i = 0;
      for (; i < names.length && i !== fail - 1; i++) {
        s.booked[i] = true; rec[i] = ["Booked"];
        snap({ act: { i, what: "reserve", ok: true }, hl: ["Ok(()) => self.steps[i] = Step::Booked,"], say: `${code(names[i])}: rezervisano, i to se <b>zapiše</b>.${i ? "" : " Da se program sada ugasi, zapis bi rekao odakle se nastavlja."}` });
      }
      const told = [];
      if (fail) {
        undoing = true;
        snap({ act: { i, what: "reserve", ok: false }, hl: ["Err(Refused) => self.undoing = true,"], say: `${code(names[i])}: nema mesta. U zapis ide da se od sada radi <b>unazad</b>. ${i ? "Ta odluka se više ne menja, ni posle gašenja." : "Nema šta da se otkaže."}` });
        for (let k = i - 1; k >= 0; k--) for (let attempt = 1; ; attempt++) {
          const ok = !(k === stuck - 1 && left > 0);
          if (ok) {
            s.booked[k] = false; s.undone[k] = true; rec[k] = ["Canceled"];
            snap({ act: { i: k, what: "cancel", ok }, hl: ["Ok(()) => Step::Canceled,"], say: `${code(names[k])} je otkazan${attempt > 1 ? `, iz pokušaja broj ${code(attempt)}. Da nije bilo zapisa, niko ne bi znao da treba pokušati ponovo` : ""}. Ostali ponovo vide mesto${attempt > 1 ? "" : ", a do malopre im je pisalo da ga nema"}.` });
            break;
          }
          left--;
          if (attempt < TRIES) {
            rec[k] = ["Canceling", attempt];
            snap({ act: { i: k, what: "cancel", ok }, hl: ["Step::Canceling { failed: attempt }"], say: attempt === 1 ? `${code(names[k])}: otkazivanje nije prošlo. Umesto da se to zaboravi, u zapisu piše ${code("Canceling")} sa brojem neuspeha, i korak <b>ostaje na redu</b>.` : `Posle pauze opet isto. Neuspeha je ${code(attempt)}, a posle ${code(TRIES)} se odustaje.` });
          } else {
            rec[k] = ["Stuck"]; told.push(names[k]);
            snap({ act: { i: k, what: "cancel", ok }, hl: ["Err(Refused) => Step::Stuck,"], say: `Treći neuspeh. ${code(names[k])} prelazi u ${code("Stuck")} i <b>prijavljuje se čoveku</b>. ${k ? "Saga ne staje, jer ima još šta da otkaže." : "Program je uradio sve što je mogao."}` });
            break;
          }
        }
      }
      snap({ end: true, bad: told.length > 0, answer: result(names, s.booked, told), hl: ["pub struct Saga {"], say: !fail ? `Svi koraci su ${code("Booked")}. Zapis je i dokaz da je putovanje potpuno.`
        : told.length ? `Rezervisano je ostalo ${code(list(told))}, i to piše u zapisu. Svet nije čist, ali se <b>zna</b> gde nije.`
        : i === 0 ? `Odbijen je prvi korak, pa nije ni bilo šta da visi. Zapis kaže isto: nijedan korak nije ${code("Booked")}.`
        : `Ništa nije ostalo rezervisano. Međustanje su ostali ipak videli: ovo jeste „sve ili ništa“, ali tek <b>na kraju</b>.` });
      return f;
    },
    draw(f, input) {
      const n = input.names.length, m = scene(input.names, f, { name: "Saga", line: (x) => (x.undoing ? "undoing: true" : "undoing: false") });
      m.push(label("rl", 24, 274, "zapis koordinatora, steps", { size: 13 }));
      f.rec.forEach(([k, c], i) => m.push(mark.cell(`r${i}`, place(i, n).x, 284, 150, 34, c ? `${k} ${c}` : k, { size: 14, state: f.act?.i === i && f.act.ok ? "active" : MARK[k] })));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: koordinator sa zapisom",
    verdict: () => `<p>Jedino rešenje posle kog se uvek zna šta je ostalo. Petlja unazad i koordinator rade iste pozive; razlika je što koordinator <b>pamti da posao nije gotov</b>.</p>
      <ul><li><b>Gde izabrano gubi:</b> u količini posla. Traži tabelu za zapis, nekoga ko redovno zove <code>advance</code>, i servise koji podnose ponovljen zahtev.</li>
      <li><b>Kada ga ne uzimati:</b> kad je sve u jednoj bazi. Tada je transakcija i kraća i jača: ona krije međustanje, a saga ne može.</li>
      <li><b>Kada je petlja dovoljna:</b> kad rezervacije same isteknu, ili kad alatku pokreće čovek koji vidi grešku i ume da je počisti.</li>
      <li><b>Brzina nije merena.</b> Trajanje određuju pozivi ka tuđim servisima, a ne ovaj kod.</li></ul>`,
    article: [
      ["Kad prevoza nema, a hotel ne otkazuje", `
        <table><thead><tr><th></th><th>samo napred</th><th>petlja unazad</th><th>koordinator</th></tr></thead><tbody>
        <tr><td>hotel prihvati iz trećeg puta: ostalo</td><td><b>let, hotel</b></td><td><b>hotel</b></td><td>nijedno</td></tr>
        <tr><td>hotel nikad ne prihvati: ostalo</td><td><b>let, hotel</b></td><td><b>hotel</b></td><td><b>hotel</b></td></tr>
        <tr><td>da li se to zna</td><td>ne</td><td>ne</td><td>da, <code>Stuck</code></td></tr></tbody></table>
        <p>Podebljano je ono što visi. Iste ishode proveravaju testovi <code>page_example</code> i <code>stuck_step_is_reported</code>. Ni koordinator ne može da natera hotel; može samo da ne prećuti.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>samo napred</th><th>petlja unazad</th><th>koordinator</th></tr></thead><tbody>
        <tr><td>četvrti korak, izlet</td><td>još jedan u spisku</td><td>još jedan u spisku</td><td>još jedan u spisku</td></tr>
        <tr><td>program se ugasi na pola</td><td>ostaje viseće</td><td>ostaje viseće</td><td>nastavi iz zapisa</td></tr>
        <tr><td>„gde je moje putovanje?“</td><td>ne zna se</td><td>ne zna se</td><td>pročita se zapis</td></tr>
        <tr><td>kupac se predomisli posle svega</td><td>poseban kod</td><td>poseban kod</td><td>postavi <code>undoing</code></td></tr>
        <tr><td>drugi ne smeju da vide međustanje</td><td>ne može</td><td>ne može</td><td>ne može</td></tr></tbody></table>
        <p>Poslednji red je granica obrasca. Tu treba ili jedna baza, ili dogovor sa servisom da rezervaciju „na čekanju“ ne pokazuje.</p>`],
      ["Saga i transakcija", `
        <table><thead><tr><th></th><th>transakcija u bazi</th><th>saga</th></tr></thead><tbody>
        <tr><td>sve ili ništa</td><td>da, odjednom</td><td>da, ali tek na kraju, i ponekad uz čoveka</td></tr>
        <tr><td>drugi vide međustanje</td><td>ne</td><td>da</td></tr>
        <tr><td>vraćanje</td><td>kao da se nije desilo</td><td>nov korak, koji ostavlja trag i može da košta</td></tr>
        <tr><td>preko više firmi</td><td>ne</td><td>da</td></tr></tbody></table>
        <p>„Ne vide“ važi od nivoa izolacije <i>read committed</i> naviše.</p>`],
      ["Gde se više o tome čita", `
        <p>Dve strane iz Microsoft-ovog vodiča za arhitekturu, <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/saga" target="_blank" rel="noopener">Saga</a> i <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction" target="_blank" rel="noopener">Compensating Transaction</a>, opisuju i šta sve može da se vidi u međuvremenu, i kad je potreban čovek.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Saga bez koordinatora.</b> Svaki servis posle svog koraka objavi događaj, a sledeći na njega reaguje (engleski: <i>choreography</i>). Za dva ili tri koraka je lakše. Sa više njih niko ne vidi ceo postupak, pa ni gde je zapeo. Mehanizam je na stranici <a href="../events/index.html">Events between modules</a>.</li>
        <li><b>Dvofazna potvrda.</b> Svi prvo obećaju, pa svi potvrde. Traži da svi servisi podržavaju isti protokol i da drže zauzeto dok čekaju, što od tuđih firmi obično ne možeš da dobiješ.</li>
        <li><b>Zamena umesto poništavanja.</b> Nema prevoza? Ponudi drugi. Često je to bolje od otkazivanja svega, ali o tome odlučuje kupac, a ne koordinator.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Od čega se sastoji saga", height: 250,
    frames: () => [
      { on: "pair", say: "<b>Korak</b> je uvek par: šta se radi, i šta to poništava. Drugi deo se piše u isto vreme kad i prvi, a ne kad zatreba." },
      { on: "saga", say: "<b>Koordinator</b> zna redosled. Servisi ne znaju ni jedan za drugog ni da su deo nečeg većeg." },
      { on: "log", say: "<b>Zapis</b> se čuva u našoj bazi. Bez njega je koordinator samo petlja." },
      { on: "man", say: "<b>Čovek</b> je predviđen deo rešenja. Dobija tačno ono što program nije uspeo." },
    ],
    draw(f) {
      const st = (k) => (f.on === k ? "active" : "idle"), C = { x: 290, y: 20, w: 180, h: 56 }, L = { x: 24, y: 20, w: 170, h: 56 }, M = { x: 566, y: 20, w: 170, h: 56 };
      const m = [...box("c", C, "Saga", { lines: ["koordinator"], state: st("saga") }), ...box("l", L, "steps", { lines: ["zapis u bazi"], state: st("log") }), ...box("m", M, "čovek", { lines: ["dobija Stuck"], state: st("man") }), ...wire("cl", C, L, { state: st("log") }), ...wire("cm", C, M, { state: st("man") })];
      ["let", "hotel", "prevoz"].forEach((t, i) => {
        const b = { x: 80 + i * 210, y: 150, w: 180, h: 76 };
        m.push(...box(`s${i}`, b, t, { lines: ["napred: reserve", "nazad: cancel"], state: st("pair") }), ...wire(`w${i}`, { x: 330 + i * 48, y: C.y, w: 4, h: C.h }, b, { state: st("saga") }));
      });
      return m;
    },
  };
  const pivot = {
    label: "Korak koji ne može da se poništi", height: 220,
    frames: () => [
      { t: ["let", "poruka kupcu", "hotel"], bad: 2, done: 2, say: "Kupcu je poslato „putujete!“ pre nego što je hotel potvrđen. A hotel onda odbije." },
      { t: ["let", "poruka kupcu", "hotel"], bad: 2, done: 0, stay: 1, say: "Let se otkaže. Poslata poruka ne može da se <b>nepošalje</b>; najviše što može je druga poruka, sa izvinjenjem." },
      { t: ["let", "hotel", "poruka kupcu"], done: 2, line: true, say: "Zato takav korak ide iza svih koji mogu da odbiju. Linija je <b>tačka bez povratka</b>: levo se sve može otkazati." },
      { t: ["let", "hotel", "poruka kupcu"], done: 3, line: true, after: true, say: "Desno od linije se više ne ide nazad. Ako poruka ne prođe, šalje se ponovo dok ne prođe, jer putovanje već važi." },
    ],
    draw(f) {
      const m = [];
      f.t.forEach((t, i) => {
        const b = { x: 40 + i * 240, y: 60, w: 180, h: 64 }, stay = f.stay === i;
        m.push(...box(`s${i}`, b, t, { lines: [i === f.bad ? "odbijeno" : stay ? "već poslato" : i < f.done ? "urađeno" : f.done === 0 ? "otkazano" : "čeka"], state: i === f.bad || stay ? "compare" : i < f.done ? "found" : "idle" }));
        if (i) m.push(mark.link(`w${i}`, b.x - 57, 92, b.x - 4, 92, { arrow: true, state: i < f.done ? "active" : "idle" }));
      });
      if (f.line) m.push(mark.link("p", 473, 24, 473, 170, { state: "compare" }), mark.text("pl", 462, 162, "može nazad", { size: 13, anchor: "end" }), mark.text("pr", 486, 162, f.after ? "samo napred, ponavljaj" : "samo napred", { size: 13 }));
      return m;
    },
  };

  LC.start({
    title: "Saga", group: "Reliability", home: "architecture/index.html", strict: true,
    summary: "Posao kroz više servisa: svaki korak ima svoje poništavanje, a zapis pamti dokle se stiglo i šta je zapelo.",
    input: {
      fields: [{ id: "names", label: "koraci", size: 24 }, { id: "fail", label: "odbije korak (0: nijedan)", size: 3 }, { id: "stuck", label: "otkaz ne radi kod (0: radi)", size: 3 }, { id: "times", label: "koliko puta", size: 3 }],
      presets: [
        { label: "Hotel dvaput ne otkaže", values: { names: "let, hotel, prevoz", fail: "3", stuck: "2", times: "2" } },
        { label: "Otkazivanje radi", values: { names: "let, hotel, prevoz", fail: "3", stuck: "0", times: "0" } },
        { label: "Hotel nikad ne otkaže", values: { names: "let, hotel, prevoz, izlet", fail: "4", stuck: "2", times: "9" } },
        { label: "Odbije već prvi", values: { names: "let, hotel", fail: "1", stuck: "0", times: "0" } },
        { label: "Sve uspe", values: { names: "let, hotel, prevoz", fail: "0", stuck: "0", times: "0" } },
      ],
      parse({ names, fail, stuck, times }) {
        const a = names.split(/[\s,]+/).filter(Boolean), bad = a.find((t) => !KNOWN.includes(t));
        if (bad) throw new Error(`„${bad}“ nije korak: ${KNOWN.join(", ")}.`);
        if (new Set(a).size < a.length) throw new Error("Isti korak ne može dvaput.");
        if (a.length < 2) throw new Error("Potrebna su bar dva koraka.");
        const num = (t, max, what) => { if (!/^\d$/.test(t.trim()) || +t > max) throw new Error(`${what}: broj od 0 do ${max}.`); return +t; };
        return { names: a, fail: num(fail, a.length, "Odbijen korak"), stuck: num(stuck, a.length, "Otkaz ne radi kod"), times: num(times, 9, "Koliko puta") };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 3), pick = (k) => Math.floor(rnd() * k);
        return { names: KNOWN.slice(0, n), fail: pick(n + 1), stuck: pick(n + 1), times: pick(5) };
      },
      // Samo napred ostavlja sve pre greške, petlja ono što se ne otkaže iz prve, a koordinator ono što ni treći put ne uspe.
      valid({ names, fail, stuck, times }, answer, scene) {
        if (scene.id === "zadatak") return answer === `treba da ostane: ${fail ? "nijedno" : names.join(", ")}`;
        const before = names.slice(0, fail ? fail - 1 : names.length), limit = { napred: 0, unazad: 1, koordinator: 3 }[scene.id];
        const stay = fail ? before.filter((t) => (scene.id === "napred" ? true : t === names[stuck - 1] && times >= limit)) : names;
        const told = fail && scene.id === "koordinator" ? stay : [];
        return answer === `rezervisano: ${stay.join(", ") || "nijedno"}; prijavljeno: ${told.join(", ") || "nijedno"}`;
      },
    },
    scenes: [task, forward, undo, coordinator],
    compare,
    deep: {
      title: "Saga, dublje",
      figures: { "Struktura": roles, "Rešenje": pivot },
      article: [
        ["Problem", `
          <p>Jedan posao menja stanje na više mesta, a nijedna transakcija ih ne obuhvata sve. Neuspeh u sredini ostavlja stanje koje niko nije tražio: ni „ima putovanja“, ni „nema putovanja“.</p>`],
        ["Rešenje", `
          <p>Posao se podeli na korake, i svaki je za sebe potpun i vidljiv. Uz svaki se napiše i korak koji ga poništava. Neko vodi zapis dokle se stiglo, i na neuspeh ide unazad.</p>
          <p>Ne poništava se <i>stanje</i>, nego <i>posledica</i>. Dok je tvoja rezervacija trajala, hotel je možda promenio cenu ili prodao drugu sobu. Zato otkazivanje ne vraća staru vrednost, nego samo oslobađa ono što si uzeo.</p>
          <p>Neki koraci nemaju poništavanje: poslata poruka, odštampana karta. Njihovo mesto je na kraju.</p>`],
        ["Analogija", `
          <p>Organizuješ proslavu: rezervišeš salu, muziku i ketering, svakog telefonom. Ketering ne može tog dana. Niko neće umesto tebe otkazati salu i muziku; zoveš redom i otkazuješ. Ako se muzika ne javlja, zapišeš na papir i zoveš sutra. Taj papir je zapis koordinatora.</p>`],
        ["Struktura", `
          <ul><li><b>Korak</b>: <code>reserve</code> i njegovo <code>cancel</code>.</li>
          <li><b>Zapis</b>: <code>steps</code> i <code>undoing</code>. Dovoljan je da se posao nastavi bez ičega drugog.</li>
          <li><b>Koordinator</b>: <code>advance</code>. Iz zapisa bira sledeći korak i upisuje ishod.</li>
          <li><b>Izlaz ka čoveku</b>: <code>Stuck</code>. Neko mora da ga gleda, inače je to samo lepše ćutanje.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Koraci su kod različitih servisa ili firmi.</li>
          <li>Svaki korak, sem možda poslednjeg, može da se poništi, ili bar nadoknadi.</li>
          <li>Podnošljivo je da drugi nakratko vide nedovršen posao.</li></ul>
          <p>Ne primenjuje se kad sve može u jednu bazu. Ako pišeš sagu između dve tabele iste baze, granica servisa je verovatno povučena na pogrešnom mestu.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši korake redom, i pored svakog kako se poništava. Gde ne umeš da napišeš, taj korak ide na kraj.</li>
          <li>Korak koji najčešće odbije stavi što ranije.</li>
          <li>Svakom putovanju daj oznaku i šalji je uz svaki poziv, da servis prepozna ponavljanje.</li>
          <li>Zapis sačuvaj posle svakog koraka. Pri pokretanju programa pronađi nedovršene i nastavi ih.</li>
          <li>Odredi posle koliko pokušaja i kome se prijavljuje.</li>
          <li>Napiši test koji prekida posao posle svakog koraka. Takvih mesta je malo, i sva mogu da se probaju.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nijedan servis ne mora da drži ništa zaključano dok ostali rade.</li>
          <li><b>Za:</b> zapis je i odgovor na „dokle se stiglo“.</li>
          <li><b>Protiv:</b> za svaki korak pišeš i proveravaš još jedan, koji se retko izvršava.</li>
          <li><b>Protiv:</b> dve sage uporedo mogu jedna drugoj da pokvare račun. Dva putnika koja drže po jedno od dva poslednja mesta mogu <i>oba</i> da odustanu, iako bi jedan mogao da otputuje.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../patterns/command/index.html"><b>Command</b></a>: isti par „uradi“ i „poništi“. Tamo je poništavanje u istom programu, pa nema mreže koja može da zakaže.</li>
          <li><a href="../outbox/index.html"><b>Outbox</b></a>: kako da zapis i poruka sledećem servisu ne budu jedno bez drugog.</li>
          <li><a href="../idempotency/index.html"><b>Idempotency</b></a>: bez nje ponovljen korak rezerviše drugo mesto.</li>
          <li><a href="../circuit_breaker/index.html"><b>Circuit breaker</b></a>: kad hotel ne radi, prekidač štiti nas dok čekamo sledeći pokušaj.</li>
          <li><a href="../../patterns/state/index.html"><b>State</b></a>: <code>Step</code> je mali graf stanja, i isti <code>enum</code> ga čuva.</li><li><a href="../deadline_propagation/index.html"><b>Deadline propagation</b></a>: rok koji putuje kroz pozive više servisa.</li><li><a href="../two_phase_commit/index.html"><b>Two-phase commit</b></a>: svi potvrde zajedno, uz brave koje čekaju koordinatora, umesto poništavanja unazad.</li><li><a href="../dead_letter_queue/index.html"><b>Dead letter queue</b></a>: gde se odlaže korak koji sam ne može da se završi.</li></ul>`],
      ],
    },
  });
})();
