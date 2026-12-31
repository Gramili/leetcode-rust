// Check and act under one lock: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const M = (n) => `${code(n)} ${n === 1 ? "mesto" : "mesta"}`;
  const FIRST = "mila", H = 350;
  const result = (list, places, out) => `na spisku: ${list}, mesta: ${places}, odbijeno: ${out}`;

  // ---------- zajednički crtež ----------
  // Gore je spisak po mestima, a dole vreme: svaka osoba ima svoj red, i u njemu poteze u trenutku kad su se desili.
  // Između dva poteza iste osobe stoji praznina, i u njoj se vidi šta su drugi za to vreme uradili.
  const slots = (list, places, hot) => {
    const n = Math.max(places, list.length), m = [];
    for (let k = 0; k < n; k++) {
      const name = list[k], over = k >= places;
      m.push(mark.cell(`s${k}`, 16 + k * 147, 36, 140, 40, name ?? "slobodno", { size: 14, state: over ? "compare" : name == null ? "ghost" : name === hot ? "active" : "seen" }));
    }
    return m;
  };
  const board = (f, { people, places }) => {
    const m = [label("ls", 16, 24, `spisak, mesta: ${places}`), ...slots(f.list, places, f.hot), label("lt", 16, 112, "vreme ide udesno")];
    m.push(mark.cell("lock", 480, 92, 264, 28, f.lock ? `brava: ${f.lock}` : "brava: slobodna", { size: 13, state: f.lock ? "active" : "idle" }));
    const w = Math.min(150, 540 / f.total), X = (k) => 116 + k * w;
    people.forEach((p, i) => {
      const y = 136 + i * 54, mine = f.log.filter((e) => e.i === i);
      m.push(mark.cell(`p${i}`, 16, y, 90, 40, p, { size: 14, state: f.on === i ? "active" : "idle" }));
      mine.forEach((e, k) => {
        m.push(mark.cell(`e${i}_${k}`, X(e.at) + 2, y, w - 4, 40, e.text, { size: Math.min(13, Math.floor((w - 8) / (e.text.length * 0.6))), state: e.state }));
        const next = mine[k + 1]?.at ?? (f.open?.includes(i) ? f.log.length : null);
        if (next != null && next - e.at > 1) m.push(mark.cell(`g${i}_${k}`, X(e.at + 1) + 2, y + 8, (next - e.at - 1) * w - 4, 24, "", { state: "ghost" }));
      });
      const got = f.got[i];
      if (got != null || f.wait === i) m.push(mark.cell(`r${i}`, 664, y, 80, 40, f.wait === i ? "čeka" : got ? "primljen" : "odbijen", { size: 12, state: f.wait === i ? "compare" : got ? "found" : "seen" }));
    });
    if (f.out) m.push(mark.cell("out", 16, 306, 728, 36, f.out[0], { size: 15, state: f.out[1] }));
    return m;
  };
  /** Pušta poteze redom iz rasporeda. `move(i, korak, s)` vraća kadar, i postavlja `s.got[i]` kad je osoba gotova. */
  const play = (input, move) => {
    const s = { f: [], list: [FIRST], log: [], got: input.people.map(() => null), step: input.people.map(() => 0) };
    s.snap = (o) => s.f.push({ list: [...s.list], log: s.log.map((e) => ({ ...e })), got: [...s.got], open: s.step.flatMap((n, i) => (n && s.got[i] == null ? [i] : [])), ...o });
    s.mark = (i, text, state) => s.log.push({ i, at: s.log.length, text, state });
    s.go = () => { for (const i of input.order) if (s.got[i] == null) move(i, s.step[i]++, s); };
    s.end = () => s.f.map((f) => ({ ...f, total: Math.max(1, s.log.length) }));
    return s;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko dugo važi odgovor „ima mesta“", height: 312,
    lead: "Na radionicu se prijavljuje više ljudi istovremeno, a mesta je malo. Spisak čuva <code>Mutex</code>, pa ga nikad ne menjaju dve niti odjednom. Pitanje je da li je to dovoljno.",
    article: [
      ["Šta se tačno traži", `
        <p>Spisak prijavljenih je <code>Mutex&lt;Vec&lt;String&gt;&gt;</code>, a uz njega stoji broj mesta. Dva su uslova, i lako je ispuniti samo jedan:</p>
        <ul><li><b>Nikad više od broja mesta.</b> Ko dobije potvrdu, ima stolicu.</li>
        <li><b>Niko nije odbijen dok ima mesta.</b> Ako je na kraju nešto ostalo slobodno, niko nije smeo da čuje „puno je“.</li></ul>`],
      ["Odgovor ima rok", `
        <p>„Ima mesta“ nije osobina radionice, nego trenutka. Važi od jednog upisa do sledećeg. Pod bravom taj rok ne može da istekne, jer upisa nema. Čim se brava pusti, može odmah.</p>`],
      ["Kako se čita raspored", `
        <p>Slova su početna slova imena. Svako slovo je jedan poziv metode te osobe: provera, upis ili brisanje. Koliko poziva ima, zavisi od rešenja, a slova koja su višak se preskaču. Raspored je ulaz, pa se isti kvar vidi svaki put.</p>`],
      ["Po čemu je drugačije od sale sa sporom bankom", `
        <p>Na strani <a href="../lock_scope/index.html">Short lock scope</a> između provere i upisa stoji naplata, koja mora napolje iz brave. Ovde između nema <b>ničega</b>. Praznina je nastala samo zato što su provera i upis dve metode.</p>`],
    ],
    frames({ people, places }) {
      const f = [], list = [FIRST], free = places - 1;
      const snap = (o) => f.push({ list: [...list], ...o });
      snap({ asked: 0, say: `Mesta ima ${code(places)}, a ${code(FIRST)} je već na spisku. Prijavljuju se: ${code(people.join(", "))}. Neka za početak idu jedno po jedno.` });
      people.forEach((p, i) => {
        const ok = list.length < places;
        if (ok) list.push(p);
        snap({ asked: i + 1, hot: p, say: ok ? `${cap(p)} pita, čuje „ima mesta“, i odmah se upiše. <b>Taj odgovor od sada više ne važi</b>: slobodno je ${code(places - list.length)}.` : `${cap(p)} pita i čuje „puno je“. Spisak se ne menja, pa i sledeći dobija isti odgovor.` });
      });
      snap({ asked: people.length, life: true, say: `Svaki odgovor važi samo do sledećeg upisa. Ko pita u jednom polju, a upiše se u sledećem, radi po odgovoru koji je istekao.` });
      const answer = `primljeno: ${Math.min(free, people.length)}, odbijeno: ${Math.max(0, people.length - free)}`;
      snap({ asked: people.length, life: true, answer, say: `Ko će biti primljen zavisi od toga ko je stigao pre. Ali <b>koliko</b> ih je primljeno ne sme da zavisi ni od čega: ${code(answer)}, za svaki raspored.` });
      return f;
    },
    draw(f, { people, places }) {
      const n = people.length + 1, w = 728 / n, m = [label("ls", 16, 24, `spisak, mesta: ${places}`), ...slots(f.list, places, f.hot), label("lo", 16, 116, "šta bi čuo onaj ko pita")];
      for (let k = 0; k < n; k++) {
        const free = Math.max(0, places - 1 - k), on = k <= f.asked;
        m.push(mark.cell(`a${k}`, 16 + k * w, 128, w - 6, 44, on ? (free ? `ima: ${free}` : "puno je") : "", { size: 14, state: !on ? "idle" : k === f.asked && !f.life ? "active" : free ? "found" : "seen" }));
        if (k) m.push(mark.cell(`p${k}`, 16 + k * w, 184, w - 6, 34, on ? people[k - 1] : "", { size: 13, state: !on ? "idle" : f.life ? "seen" : k === f.asked ? "active" : "seen" }));
      }
      m.push(label("lp", 16, 206, "ko je pitao pre toga"));
      if (f.life) m.push(mark.cell("life", 16, 232, 728, 32, "odgovor važi samo unutar svog polja", { size: 14, state: "compare" }));
      if (f.answer) m.push(mark.cell("out", 16, 272, 728, 34, f.answer, { size: 15, state: "found" }));
      return m;
    },
  };

  // ---------- 1. dve metode ----------
  const twoCalls = {
    id: "dve", tab: "1. Dve metode", name: "Provera, pa upis", file: "two_calls", title: "Svaka metoda je zaključana, a između njih nije", height: H,
    lead: "Tip izgleda bezbedno: svaka metoda sama uzme bravu i sama je pusti. Pozivalac ih spoji u rečenicu „ako ima mesta, upiši“. Tu rečenicu ne štiti ništa.",
    pro: "Metode su kratke, svaka radi jednu stvar, i svaka je za sebe ispravna", con: "Primi više ljudi nego što ima mesta, i svima potvrdi",
    article: [
      ["Gde je praznina", `
        <p>Čuvar iz <code>has_room</code> nestaje kad metoda vrati odgovor. Čuvar u <code>add</code> tek treba da nastane. Između ta dva reda u <code>sign_up</code> brava je slobodna, i svako sme da uđe. Na crtežu je to isprekidano polje između dva poteza iste osobe.</p>`],
      ["Zašto prevodilac ćuti", `
        <p>Trke nad podatkom nema: spisak u svakom trenutku dira jedna nit. Rust to garantuje, i to je sve što garantuje. Da odgovor iz prvog poziva mora da važi i u drugom, ne piše nigde u tipovima.</p>`],
      ["Zašto se ne vidi u probi", `
        <p>Praznina traje koliko i povratak iz jedne funkcije i ulazak u drugu. Da bi se pogodila, dve prijave moraju da padnu gotovo istovremeno. Kad ih ide jedna za drugom, sva tri rešenja rade isto; test <code>one_after_another_all_agree</code>.</p>`],
      ["Šta ne pomaže", `
        <ul><li><b><code>RwLock</code> umesto <code>Mutex</code>-a.</b> Provera pod čitanjem, upis pod pisanjem, a između opet ničega. Čuvar za čitanje nema metodu za prelazak u pisanje. Test <code>read_then_write_has_the_same_gap</code>.</li>
        <li><b>Još jedna provera pred <code>add</code>.</b> Praznina postane kraća, ali ne nestane.</li>
        <li><b>Komentar „prvo zovi has_room“.</b> Pozivalac ovde jeste prvo pozvao <code>has_room</code>.</li></ul>`],
    ],
    frames(input) {
      const { people, places } = input;
      const s = play(input, (i, step, s) => {
        const who = cap(people[i]), before = s.list.length;
        if (!step) {
          const ok = before < places;
          s.mark(i, `${before} < ${places}${ok ? "" : "?"}`, ok ? "seen" : "compare");
          if (!ok) s.got[i] = false;
          const other = people.findIndex((_, k) => k !== i && s.step[k] && s.got[k] == null);
          s.snap({ on: i, lock: `has_room, ${people[i]}`, hl: [ok ? "self.names.lock().unwrap().len() < self.places" : "if !workshop.has_room() {"], say: !ok ? `${who} pita: na spisku je ${code(before)}, a mesta ${code(places)}. Puno je, i odlazi.` : other >= 0 ? `${who} pita i dobija isti odgovor, <b>ima mesta</b>. ${cap(people[other])} još nije na spisku, pa se to ovde ne vidi.` : `${who} pita: na spisku je ${code(before)}, a mesta ${code(places)}. Ima mesta. Metoda vraća ${code("true")}, i brava se pušta.` });
        } else {
          s.list.push(people[i]); s.got[i] = true;
          const over = s.list.length > places;
          s.mark(i, "upis", over ? "compare" : "found");
          s.snap({ on: i, hot: people[i], lock: `add, ${people[i]}`, hl: ["self.names.lock().unwrap().push(name.to_string());"], say: over ? `${who} se upisuje po odgovoru koji je u međuvremenu istekao. Na spisku je sada ${code(s.list.length)}, a mesta ${code(places)}. ${code("add")} o tome ništa ne zna.` : `${who} se upisuje. Od ovog trenutka svaki raniji odgovor „ima mesta“ je zastareo.` });
        }
      });
      s.snap({ hl: ["pub fn sign_up(workshop: &Workshop, name: &str) -> bool {"], say: `Svaka prijava su dva poziva: ${code("has_room")}, pa ${code("add")}. Svaki od njih sam zaključa i otključa spisak.` });
      s.go();
      const over = s.list.length > places, answer = result(s.list.length, places, s.got.filter((g) => !g).length);
      s.snap({ answer, out: [answer, over ? "compare" : "found"], hl: ["workshop.add(name);"], say: over ? `Primljeno ih je više nego što ima mesta, a svakom od njih je vraćeno ${code("true")}. Isprekidano polje je mesto gde se to desilo: između provere i upisa iste osobe upisao se neko drugi.` : `Broj je tačan, ${places === 1 ? "jer je bilo puno i pre prve prijave" : s.got.every(Boolean) ? "jer je mesta bilo za sve" : "jer u praznini pred poslednje mesto niko nije stigao"}. Kod to nije ničim obezbedio.` });
      return s.end();
    },
    draw: board,
  };

  // ---------- 2. upiši pa proveri ----------
  const undo = {
    id: "ponisti", tab: "2. Upiši pa proveri", name: "Upis, pa poništavanje viška", file: "undo", title: "Višak se povuče, a mesto ostane prazno", height: H,
    lead: "Redosled je obrnut: prvo se upiše, pa se prebroji. Ko vidi da ih je previše, briše sebe. Više od dozvoljenog na kraju nikad ne ostane. Ali oboje mogu da vide isti višak.",
    pro: "Na kraju nikad nema više ljudi nego mesta, u kom god redu da stižu", con: "Dvoje mogu da se povuku zbog istog viška, pa mesto ostane prazno",
    article: [
      ["Šta je popravljeno", `
        <p>Odluka se više ne oslanja na stanje pre svog upisa. Svako vidi bar sebe, pa se višak uvek primeti. Test <code>every_schedule</code> prolazi sve rasporede od devet poteza za tri osobe: preko broja mesta na kraju nikad nije.</p>`],
      ["Šta je pokvareno", `
        <p>„Previše ih je“ je opet odgovor koji važi samo u trenutku kad je izračunat. Kad ga dobije dvoje, oboje zaključe da su višak <b>baš oni</b>. Jedan bi bio dovoljan, a povuku se oba. Isti test nalazi i takve rasporede.</p>`],
      ["Međustanje vide svi", `
        <p>Dok se višak ne povuče, na spisku je više ljudi nego stolica. Ko tada otvori stranicu radionice, vidi broj koji ne sme da postoji. Uz to ime prvo piše, pa nestane.</p>`],
      ["Šta ako program stane", `
        <p>Ako nit izazove paniku između upisa i provere, niko neće obrisati njen upis. Provera pre upisa nema taj problem: do upisa se ništa nije promenilo.</p>`],
      ["Kada je ovo pravi put", `
        <p>Kad zajedničke brave nema. Dva servera, spoljni sistem za plaćanje ili fajl na tuđem disku često nude samo „uradi“ i „poništi“. Tada mora da se dogovori i <b>ko</b> se povlači, na primer onaj sa većim rednim brojem. Tako rade i koraci unazad na strani <a href="../../architecture/saga/index.html">Saga</a>.</p>`],
    ],
    frames(input) {
      const { people, places } = input;
      const s = play(input, (i, step, s) => {
        const who = cap(people[i]);
        if (!step) {
          s.list.push(people[i]);
          const over = s.list.length > places;
          s.mark(i, "upis", over ? "compare" : "seen");
          s.snap({ on: i, hot: people[i], lock: `add, ${people[i]}`, hl: ["self.names.lock().unwrap().push(name.to_string());"], say: over ? `${who} se upisuje bez pitanja. Na spisku je ${code(s.list.length)}, a mesta ${code(places)}. Neko mora da se povuče.` : `${who} se upisuje bez pitanja. Na spisku je ${code(s.list.length)}, i za sada staje.` });
        } else if (step === 1) {
          const n = s.list.length, over = n > places;
          s.mark(i, `${n} > ${places}${over ? "" : "?"}`, over ? "compare" : "found");
          const other = people.findIndex((_, k) => k !== i && s.step[k] === 2 && s.got[k] == null);
          if (!over) s.got[i] = true;
          s.snap({ on: i, lock: `is_over, ${people[i]}`, hl: [over ? "if workshop.is_over() {" : "self.names.lock().unwrap().len() > self.places"], say: !over ? `${who} broji: ${code(n)} za ${M(places)}. Nije previše, i prijava ostaje.` : other >= 0 ? `${who} broji i vidi <b>isti</b> višak koji je već video neko pre: ${code(n)} za ${M(places)}. Povući će se i ${who}.` : `${who} broji: ${code(n)} za ${M(places)}. Previše je, pa zaključuje da mora da se povuče.` });
        } else {
          s.list = s.list.filter((n) => n !== people[i]); s.got[i] = false;
          const n = s.list.length;
          s.mark(i, "briše", "compare");
          s.snap({ on: i, lock: `remove, ${people[i]}`, hl: ["self.names.lock().unwrap().retain(|n| n != name);"], say: n < places ? `${who} se povlači zbog viška koji je neko drugi već uklonio. Na spisku je ${code(n)}, a slobodnih mesta: ${code(places - n)}.` : `${who} se povlači, i na spisku ostaje ${code(n)}.` });
        }
      });
      s.snap({ hl: ["workshop.add(name);"], say: `Sada su do tri poziva: ${code("add")}, pa ${code("is_over")}, pa po potrebi ${code("remove")}. Svaki opet za sebe uzima bravu.` });
      s.go();
      const out = s.got.filter((g) => !g).length, lost = s.list.length < places && out > 0, answer = result(s.list.length, places, out);
      s.snap({ answer, out: [answer, lost ? "compare" : "found"], hl: ["workshop.remove(name);"], say: lost ? `Slobodnih mesta: ${code(places - s.list.length)}, a odbijenih: ${code(out)}. Preko broja mesta nije niko, ali su ljudi odbijeni zbog mesta koje je ostalo prazno.` : `Ishod je ispravan: u ovom rasporedu niko nije odbijen dok je bilo mesta.` });
      return s.end();
    },
    draw: board,
  };

  // ---------- 3. jedna metoda ----------
  const oneCall = {
    id: "jedna", tab: "3. Jedna metoda", name: "Provera i upis u jednoj metodi", file: "one_call", title: "Između provere i upisa niko ne može da uđe", height: H, best: true,
    lead: "Tip više ne nudi ni proveru ni upis, nego samo ono što je pozivaocu trebalo: prijavu. Ona pod jednom bravom pogleda, odluči i upiše, a vrati ishod.",
    pro: "Primljeno je tačno koliko ima mesta, u svakom rasporedu, i drugi put do upisa ne postoji", con: "Svako novo pravilo prijave mora u ovu metodu, i sve u njoj drži bravu",
    article: [
      ["Ideja", `
        <p>Greška u prvom rešenju nije u telu nijedne metode, nego u spisku metoda. Dok postoje <code>has_room</code> i <code>add</code>, neko će ih spojiti. Kad postoji samo <code>sign_up</code>, pogrešan redosled ne može da se napiše.</p>`],
      ["Zašto je tačno", `
        <p>Čuvar <code>names</code> ima ime, pa živi do kraja metode. Od provere do upisa brava je zaključana, a spisak se menja samo pod njom. Odgovor zato ne može da istekne pre nego što se upotrebi. Test <code>every_schedule</code> daje isti broj primljenih za svaki raspored, a <code>real_threads_fill_exactly</code> isto proverava sa osam pravih niti.</p>`],
      ["I povratna vrednost je pod bravom", `
        <p>Metoda vraća redni broj prijave. Da ga pozivalac traži posebnim pozivom, između bi se upisao još neko, i dvoje bi dobilo isti broj; test <code>number_from_a_second_call</code>. Pravilo je isto: sve što se izvodi iz stanja, izračuna se pre nego što se brava pusti.</p>`],
      ["Zamke", `
        <ul><li><b>Metoda koja zove metodu.</b> Ako <code>sign_up</code> pod bravom pozove <code>self.has_room()</code>, a ova opet zaključava, nit čeka samu sebe. Animacija u tabu Dublje pokazuje i lek.</li>
        <li><b><code>names()</code> kao izvor odluke.</b> Kopija za prikaz je u redu. Čim neko napiše „ako <code>names().len()</code> manje od…, onda…“, praznina se vratila.</li>
        <li><b>Spor posao unutra.</b> Slanje potvrde poštom ne ide u ovu metodu, nego posle nje. Kad mora da stoji između, pogledaj <a href="../lock_scope/index.html">Short lock scope</a>.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>Result&lt;usize, Full&gt;</code> umesto <code>bool</code>: ishod ne može da se zanemari bez upozorenja, jer je <code>Result</code> označen sa <code>#[must_use]</code>. Metoda prima <code>&amp;self</code>, pa radionicu dele sve niti, a izmenu dozvoljava brava iznutra.</p>`],
    ],
    frames(input) {
      const { people, places } = input, queue = input.order.filter((t, k) => input.order.indexOf(t) === k);
      const s = play(input, () => {});
      s.snap({ hl: ["pub fn sign_up(&self, name: &str) -> Result<usize, Full> {"], say: `Prijava je jedan poziv. Zato je za svaku osobu bitno samo prvo slovo u rasporedu: kad je stigla do brave.` });
      queue.forEach((i, k) => {
        const who = cap(people[i]), n = s.list.length, after = input.order[input.order.indexOf(i) + 1], next = after === queue[k + 1] ? after : undefined;
        if (n >= places) {
          s.got[i] = false; s.mark(i, `${n} < ${places}?`, "compare");
          s.snap({ on: i, lock: `sign_up, ${people[i]}`, hl: ["return Err(Full);"], say: `${who} dobija bravu i vidi pravo stanje: ${code(n)} za ${M(places)}. Vraća se ${code("Err(Full)")}, i spisak nije ni pipnut.` });
          return;
        }
        s.mark(i, `${n} < ${places}`, "active");
        s.snap({ on: i, wait: next, lock: `sign_up, ${people[i]}`, hl: ["if names.len() >= self.places {"], say: `${who} dobija bravu i vidi ${code(n)} za ${M(places)}.${next != null ? ` ${cap(people[next])} je takođe tu, ali stoji pred bravom. Pitanje još ne može ni da postavi.` : " Brava ostaje zaključana."}` });
        s.log.at(-1).text = `${n} < ${places}, upis`; s.log.at(-1).state = "found";
        s.list.push(people[i]); s.got[i] = true;
        s.snap({ on: i, hot: people[i], lock: `sign_up, ${people[i]}`, hl: ["names.push(name.to_string());"], say: `Pod istom bravom ide i upis. ${who} dobija redni broj ${code(s.list.length)}, a brava se pušta tek na kraju metode.` });
      });
      const out = s.got.filter((g) => !g).length, answer = result(s.list.length, places, out);
      s.snap({ answer, out: [answer, "found"], hl: ["Ok(names.len())"], say: `Nema isprekidanih polja, jer svaka osoba ima samo jedan potez. ${out ? `Odbijenih: ${code(out)}, i mesta za njih zaista nije bilo.` : "Primljeni su svi, jer je mesta bilo dovoljno."} Tako je u svakom rasporedu.` });
      return s.end();
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: provera i upis u jednoj metodi",
    verdict: () => `<p>Prvo rešenje primi previše ljudi. Drugo ne primi previše, ali ume da odbije dvoje zbog istog viška. Oba veruju odgovoru koji je izračunat pod bravom, a upotrebljen posle nje. Treće ne pušta bravu dok odgovor još treba.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je pravilo pozivaočevo, a ne radioničino. Prijava samo do ponoći, samo uz preporuku, dvoje zajedno ili nijedno: sve to mora u tip, ili tip mora da primi closure. Tada je zgodniji oblik sa strane <a href="../scoped_access/index.html">Closure scope instead of returned guard</a>.</li>
      <li><b>Gde još:</b> kad između provere i upisa mora da stoji nešto sporo. Jedna metoda bi tada držala bravu dok čeka.</li>
      <li><b>I kad je stanje jedan broj.</b> Za brojač slobodnih mesta bez imena dovoljan je <a href="../atomic_updates/index.html">atomik</a>, bez brave.</li>
      <li><b>Brzina nije merena.</b> Raspored je zadat, pa čekanje na crtežu ne govori koliko bi trajalo.</li></ul>`,
    article: [
      ["Šta koje rešenje garantuje", `
        <table><thead><tr><th>pitanje</th><th>dve metode</th><th>upiši pa proveri</th><th>jedna metoda</th></tr></thead><tbody>
        <tr><td>na kraju nije preko broja mesta</td><td><b>ne</b></td><td>da</td><td>da</td></tr>
        <tr><td>nije ni nakratko preko</td><td><b>ne</b></td><td><b>ne</b></td><td>da</td></tr>
        <tr><td>niko nije odbijen uz slobodno mesto</td><td>da</td><td><b>ne</b></td><td>da</td></tr>
        <tr><td>zaključavanja po prijavi</td><td>1 ili 2</td><td>2 ili 3</td><td>1</td></tr></tbody></table>
        <p>Prvi i treći red proverava test <code>every_schedule</code>. Drugi se vidi na crtežu, a četvrti se prebroji u kodu.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>dve metode</th><th>upiši pa proveri</th><th>jedna metoda</th></tr></thead><tbody>
        <tr><td>ista osoba ne sme dvaput</td><td>još jedna provera, još jedna praznina</td><td>brisanje po imenu ukloni obe prijave</td><td>još jedan uslov pod istom bravom</td></tr>
        <tr><td>spisak čekanja kad je puno</td><td>treći poziv iz pozivaoca</td><td>ko se povukao, ne zna da li je trebalo</td><td>u grani koja sada vraća <code>Full</code></td></tr>
        <tr><td>redni broj na potvrdi</td><td>poseban poziv, može biti tuđ</td><td>menja se kad se neko povuče</td><td>vraća ga metoda</td></tr>
        <tr><td>drugi ekran prijavljuje istu radionicu</td><td>i on mora da zna redosled</td><td>i on mora da zna redosled</td><td>bez izmene</td></tr>
        <tr><td>dva servera umesto jednog</td><td>ne radi</td><td>oblik može da ostane, uz dogovor ko se povlači</td><td>ne radi; uslov ide u bazu</td></tr></tbody></table>
        <p>Za poslednji red brava u procesu nije dovoljna. Isti obrazac tada izgleda kao jedna naredba sa uslovom, ili kao broj verzije: <a href="../../architecture/optimistic_concurrency/index.html">Optimistic concurrency control</a>.</p>`],
      ["Isti oblik u standardnoj biblioteci", `
        <ul><li><code>HashSet::insert</code> vraća <code>true</code> samo ako vrednosti nije bilo, pa <code>contains</code> pre njega ne treba.</li>
        <li><code>Vec::pop</code> vraća <code>Option</code>, umesto para <code>is_empty</code> i <code>pop</code>.</li>
        <li><code>HashMap::entry</code> nađe mesto jednom, pa ga popuni ili izmeni: <a href="../entry_api/index.html">Entry API instead of double lookup</a>.</li>
        <li><code>File::create_new</code> (od 1.77) napravi fajl samo ako ne postoji, a inače vrati <code>AlreadyExists</code>. Tu brave nema, i praznina je prema <b>drugim programima</b>.</li></ul>
        <p>Sva četiri su u testu <code>std_calls_that_do_both</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Čuvar kod pozivaoca.</b> <code>Mutex&lt;Workshop&gt;</code> umesto brave unutra: pozivalac uzme čuvara, pa pod njim zove obične <code>has_room</code> i <code>add</code>. Ispravno je dok svako zaključa jednom. Ko napiše <code>if w.lock().unwrap().has_room() { w.lock().unwrap().add(…) }</code>, vratio se na prvo rešenje. Dobro za mali program, ili kad se pravila stalno menjaju.</li>
        <li><b>Ponovna provera u <code>add</code>.</b> Čim <code>add</code> sam proverava i ume da odbije, to je treće rešenje, a <code>has_room</code> je postao samo prikaz.</li>
        <li><b>Kanal.</b> Jedna nit je vlasnik spiska i obrađuje prijave redom. Provera i upis su tada u istoj niti, pa praznine nema: <a href="../../architecture/actor_model/index.html">Actor model</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const PAIRS = [
    { ask: "contains(x)", act: "insert(x)", one: "if seen.insert(x) { … }", what: "skup viđenih", say: "Skup: „ako ga nema, dodaj ga i obradi“. Dve niti mogu obe da čuju da ga nema, i posao se uradi dvaput. <code>insert</code> sam vraća da li je vrednost nova." },
    { ask: "is_empty()", act: "pop()", one: "if let Some(job) = jobs.pop()", what: "red poslova", say: "Red poslova: jedan posao, a dva radnika koja su čula da red nije prazan. Drugi dobije <code>None</code>, i <code>unwrap</code> padne. <code>pop</code> sam odgovara na oba pitanja." },
    { ask: "add(ime)", act: "len()", one: "let number = w.sign_up(ime)?", what: "redni broj", say: "Obrnut redosled, ista praznina: prvo upis, pa pitanje „koji sam po redu“. Između se upiše još neko, i oboje dobiju isti broj. Neka ga vrati sam upis." },
    { ask: "path.exists()", act: "create(path)", one: "File::create_new(path)", what: "fajl na disku", say: "Fajl: ovde nema ni brave koju bi trebalo držati, jer drugi program ne zna za nju. <code>create</code> bi obrisao tuđ sadržaj. <code>create_new</code> prepušta odluku sistemu, i vrati <code>AlreadyExists</code>." },
  ];
  const pairs = {
    label: "Gde još stoji praznina", height: 236,
    frames: () => PAIRS.flatMap((p) => [{ ...p, n: 0 }, { ...p, n: 1, say: `Jedan poziv umesto dva: <code>${LC.esc(p.one)}</code>. Pitanje i radnja više nemaju gde da se razdvoje.` }]),
    draw(f) {
      const on = f.n ? "dim" : "active";
      return [label("l", 16, 26, f.what), mark.cell("a", 16, 42, 210, 48, f.ask, { size: 15, state: on }), mark.cell("g", 238, 42, 284, 48, f.n ? "" : "ovde uđe druga nit", { size: 14, state: f.n ? "ghost" : "compare" }), mark.cell("b", 534, 42, 210, 48, f.act, { size: 15, state: on }),
        label("l2", 16, 136, "jedan poziv"), mark.cell("one", 16, 152, 728, 54, f.n ? f.one : "?", { size: 16, state: f.n ? "found" : "idle" })];
    },
  };
  const nested = {
    label: "Metoda pod bravom zove metodu koja zaključava", height: 262,
    frames: () => [
      { n: 0, say: "Prirodna ideja: <code>has_room</code> već postoji, pa neka ga <code>sign_up</code> pozove. Obe su metode istog tipa." },
      { n: 1, say: "<code>sign_up</code> uzme bravu i dobije čuvara. Dok je on živ, brava je zaključana za sve, <b>i za ovu nit</b>." },
      { n: 2, say: "<code>self.has_room()</code> traži istu bravu. Čeka da je neko pusti, a drži je onaj ko ga je pozvao. Dokumentacija kaže samo da se ovakav <code>lock()</code> neće vratiti: može da stane zauvek ili da izazove paniku." },
      { n: 3, say: "Lek: zajednički deo prima <b>podatke</b>, a ne <code>&amp;self</code>. <code>fn has_room(names: &amp;[String], places: usize) -&gt; bool</code> o bravi ne zna ništa." },
      { n: 4, say: "Javna metoda zaključa jednom, na ulazu, i podatke prosledi. Pravilo: ko je zaključao, dalje predaje sadržaj, nikad bravu." },
    ],
    draw(f) {
      const fixed = f.n >= 3;
      const m = [...box("s", { x: 16, y: 40, w: 270, h: 76 }, "sign_up(&self)", { lines: [f.n === 0 ? "još bez brave" : fixed && f.n < 4 ? "zaključa jednom" : "drži čuvara"], state: f.n === 1 || f.n === 4 ? "active" : f.n ? "seen" : "idle" }),
        ...box("h", { x: 474, y: 40, w: 270, h: 76 }, fixed ? "has_room(&[String])" : "has_room(&self)", { lines: [fixed ? "gleda podatke" : f.n === 2 ? "čeka bravu" : "i sam zaključava"], state: f.n === 2 ? "compare" : f.n === 3 ? "active" : f.n === 4 ? "found" : "idle" }),
        ...box("l", { x: 245, y: 176, w: 270, h: 68 }, "Mutex", { lines: [f.n === 0 || f.n === 3 ? "slobodan" : "drži ga sign_up"], state: f.n === 0 || f.n === 3 ? "idle" : "active" })];
      m.push(mark.link("c", 290, 78, 470, 78, { arrow: true, state: f.n === 2 ? "compare" : f.n === 4 ? "active" : "idle" }), mark.text("ct", 380, 66, fixed ? "podaci" : "poziv", { size: 13, anchor: "middle" }));
      if (f.n) m.push(mark.link("w1", 180, 119, 290, 173, { arrow: true, state: f.n === 3 ? "idle" : "active" }));
      if (!fixed) m.push(mark.link("w2", 580, 119, 470, 173, { arrow: true, state: f.n === 2 ? "compare" : "idle" }));
      return m;
    },
  };

  LC.start({
    title: "Check and act under one lock", group: "Concurrency", home: "rust_patterns/index.html", strict: true,
    summary: "Provera i izmena su jedna metoda pod jednom bravom, jer odgovor „ima mesta“ važi samo dok je brava zaključana.",
    input: {
      fields: [{ id: "free", label: "slobodna mesta", size: 3 }, { id: "people", label: "prijave", size: 20 }, { id: "order", label: "raspored", size: 22 }],
      presets: [
        { label: "Dvoje, jedno mesto", values: { free: "1", people: "ana, boban", order: "A B A B A B" } },
        { label: "Troje, dva mesta", values: { free: "2", people: "ana, boban, vera", order: "A B V A B V A B V" } },
        { label: "Jedno po jedno", values: { free: "1", people: "ana, boban", order: "A A A B B B" } },
        { label: "Mesta ima za sve", values: { free: "3", people: "ana, boban, vera", order: "A B V V B A" } },
        { label: "Već je puno", values: { free: "0", people: "ana, boban", order: "A B A B" } },
      ],
      parse({ free, people, order }) {
        const n = Number(free.trim());
        if (!/^\d$/.test(free.trim()) || n > 3) throw new Error("Slobodnih mesta može da bude od 0 do 3.");
        const list = people.toLowerCase().split(",").map((p) => p.trim()).filter(Boolean);
        if (!list.length || list.length > 3) throw new Error("Za prikaz od jedne do tri prijave, odvojene zarezom.");
        const wrong = list.find((p) => !/^[a-zčćžšđ]{1,7}$/.test(p) || p === FIRST);
        if (wrong) throw new Error(`„${wrong}“: treba ime do sedam slova, različito od „${FIRST}“.`);
        const heads = list.map((p) => p[0].toUpperCase());
        if (new Set(heads).size < heads.length) throw new Error("Imena moraju da počinju različitim slovima, jer raspored koristi prvo slovo.");
        const steps = order.toUpperCase().replace(/[\s,]+/g, "").split("").map((t) => {
          if (!heads.includes(t)) throw new Error(`„${t}“ u rasporedu nije početno slovo nijednog imena.`);
          return heads.indexOf(t);
        });
        if (steps.length > 20) throw new Error("Raspored može da ima do 20 poteza.");
        // Što nije navedeno, dešava se na kraju, osoba po osoba.
        return { places: n + 1, people: list, order: [...steps, ...list.flatMap((_, i) => [i, i, i])] };
      },
      random(rnd) {
        const people = ["ana", "boban", "vera"].slice(0, 1 + Math.floor(rnd() * 3));
        const order = Array.from({ length: Math.floor(rnd() * 10) }, () => Math.floor(rnd() * people.length));
        return { places: 1 + Math.floor(rnd() * 4), people, order: [...order, ...people.flatMap((_, i) => [i, i, i])] };
      },
      // Trenutak svakog koraka se čita iz rasporeda, a odluka iz broja upisa i brisanja pre njega.
      valid({ people, places, order }, answer, { id }) {
        const n = people.length, free = places - 1, fair = Math.min(free, n);
        if (id === "zadatak") return answer === `primljeno: ${fair}, odbijeno: ${n - fair}`;
        const at = people.map((_, i) => order.flatMap((t, k) => (t === i ? [k] : [])));
        if (id === "jedna") return answer === result(1 + fair, places, n - fair);
        if (id === "dve") {
          const inside = [];
          for (const a of [...at].sort((a, b) => a[0] - b[0])) if (inside.filter((k) => k < a[0]).length < free) inside.push(a[1]);
          return answer === result(1 + inside.length, places, n - inside.length);
        }
        const gone = [];
        for (const a of [...at].sort((a, b) => a[1] - b[1])) if (at.filter((b) => b[0] < a[1]).length - gone.filter((k) => k < a[1]).length > free) gone.push(a[2]);
        return answer === result(1 + n - gone.length, places, gone.length);
      },
    },
    scenes: [task, twoCalls, undo, oneCall],
    compare,
    deep: {
      figures: { Problem: pairs, "Kako se implementira": nested },
      article: [
        ["Problem", `
          <p>Tip čije metode sve zaključavaju deluje bezbedno u svakoj kombinaciji. Nije. Svaka metoda je celina za sebe, a dve zaredom nisu. Isti oblik se javlja svuda gde se prvo pita, pa po odgovoru radi, i animacija pokazuje četiri česta para.</p>`],
        ["Rešenje", `
          <p>Umesto pitanja ponudi radnju koja sama proverava i kaže kako je prošla. Ime metode tada odgovara onome što pozivalac hoće, <code>sign_up</code>, a ne koracima kojima se to postiže.</p>`],
        ["Analogija", `
          <p>Poslednja knjiga u biblioteci. Preko telefona ti kažu „ima je“, a dok stigneš, odneo ju je neko drugi. Niko nije slagao: odgovor je bio tačan kad je izgovoren. Zato se ne pita da li je ima, nego se kaže „ostavite mi je“, i u istom razgovoru se sazna da li je uspelo.</p>`],
        ["Struktura", `
          <ul><li><b>Stanje i njegovo pravilo</b> u istom tipu: spisak iza brave i broj mesta.</li>
          <li><b>Jedina metoda koja menja</b>: zaključa, proveri, izmeni, vrati ishod.</li>
          <li><b>Metode za prikaz</b>: vraćaju kopiju, i iz imena ili opisa se vidi da je za prikaz.</li>
          <li><b>Privatne pomoćne funkcije</b>: primaju podatke, a ne bravu.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Upis sme da se desi samo ako važi neki uslov nad istim stanjem.</li>
          <li>Isto stanje dira više od jedne niti, ili više programa.</li>
          <li>Provera i izmena su kratke, nad podacima u memoriji.</li>
          <li><b>Ne treba:</b> kad postoji samo jedna nit i metode primaju <code>&amp;mut self</code>. Dok ga jedan drži, drugog pristupa nema, pa nema ni praznine.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Potraži parove <code>if x.nešto()</code>, pa <code>x.promeni()</code>, gde <code>x</code> iznutra ima bravu.</li>
          <li>Napravi jednu metodu sa imenom radnje, i u nju prenesi uslov.</li>
          <li>Čuvaru daj ime na prvom redu, da brava traje do kraja.</li>
          <li>Vrati sve što pozivaocu treba: ishod, redni broj, preostalo.</li>
          <li>Stare metode <b>ukloni ili učini privatnim</b>. Dok su javne, neko će ih spojiti.</li>
          <li>Ako privatna pomoćna funkcija treba i drugima, neka primi podatke. Zašto, vidi se u animaciji.</li>
          <li>U testu ne čekaj sreću: pusti korake svim redosledima, kao u testu <code>every_schedule</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pravilo o broju mesta stoji na jednom mestu, u jednom uslovu.</li>
          <li><b>Za:</b> pozivalac ne mora da zna ni da brava postoji.</li>
          <li><b>Za:</b> bez međustanja, pa prikaz nikad ne pokaže više ljudi nego stolica.</li>
          <li><b>Protiv:</b> tip dobija po metodu za svaku složenu radnju, umesto dve koje se slažu po volji.</li>
          <li><b>Protiv:</b> uslov se ne može dodati spolja; mora se menjati tip.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../lock_scope/index.html"><b>Short lock scope</b></a>: kad između provere i upisa mora da stoji spor posao, pa se mesto prvo zauzme.</li>
          <li><a href="../atomic_updates/index.html"><b>Atomic update instead of load and store</b></a>: ista trka nad jednim brojem, i uslov u istom potezu bez brave.</li>
          <li><a href="../entry_api/index.html"><b>Entry API instead of double lookup</b></a>: isti oblik u jednoj niti, zbog broja traženja a ne zbog trke.</li>
          <li><a href="../arc_snapshot/index.html"><b>Snapshot behind Arc</b></a>: kad se samo čita, pa zastareo odgovor ne smeta.</li>
          <li><a href="../scoped_access/index.html"><b>Closure scope instead of returned guard</b></a>: pozivalac donosi pravilo, a tip drži bravu.</li>
          <li><a href="../../architecture/optimistic_concurrency/index.html"><b>Optimistic concurrency control</b></a>: ista praznina kad je stanje u bazi, a ne u procesu.</li><li><a href="../capability_token/index.html"><b>Capability token</b></a>: provera koja zastari i u jednoj niti, i dokaz koji prevodilac veže za spisak prava.</li><li><a href="../../memory/compare_and_swap/index.html"><b>Compare-and-swap and ABA</b></a>: ista greška bez brave: između čitanja i zamene se sve promeni, pa vrati na isti broj.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/sync/struct.Mutex.html" target="_blank" rel="noopener">std::sync::Mutex</a>, <a href="https://doc.rust-lang.org/std/collections/struct.HashSet.html#method.insert" target="_blank" rel="noopener">HashSet::insert</a>, <a href="https://doc.rust-lang.org/std/fs/struct.File.html#method.create_new" target="_blank" rel="noopener">File::create_new</a> i poglavlje knjige <a href="https://doc.rust-lang.org/book/ch16-03-shared-state.html" target="_blank" rel="noopener">Shared-State Concurrency</a>.</p>`],
      ],
    },
  });
})();
