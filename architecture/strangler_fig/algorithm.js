// Strangler fig: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  // Isto kao u src/ i u testovima.
  const FREE = 5000, COST = 350, FIRST = 101;
  const real = (total) => (total >= FREE ? 0 : COST), manual = (total) => (total > FREE ? 0 : COST);

  // ---------- račun ----------
  /** Jedan red po porudžbini: ko je odgovorio, šta je kupac dobio, i stanje ulaza posle nje. */
  const simulate = (kind, { orders, after }) => {
    let oldNext = FIRST, newNext = 0, answers = "stari", same = 0, version = 1;
    const issued = new Set();
    return orders.map((total, i) => {
      if (kind !== "fig" && i === after) newNext = oldNext;
      const row = { total, i, version, before: answers, moved: kind !== "fig" && i === after };
      if (kind === "fig") {
        row.old = real(total); row.neu = version === 1 ? manual(total) : real(total);
        row.by = answers; row.shipping = answers === "stari" ? row.old : row.neu;
        if (row.old === row.neu) { if (++same >= after) answers = "novi"; } else { same = 0; answers = "stari"; version = 2; }
        row.invoice = oldNext++;
      } else {
        row.by = i >= after && (kind === "big" || (i - after) % 2 === 0) ? "novi" : "stari";
        row.shipping = row.by === "novi" ? manual(total) : real(total);
        row.invoice = row.by === "novi" ? newNext++ : oldNext++;
      }
      row.wrong = row.shipping !== real(total); row.twice = issued.has(row.invoice); issued.add(row.invoice);
      return { ...row, oldNext, newNext, same, answers, versionAfter: version };
    });
  };
  const count = (rows) => ({ wrong: rows.filter((r) => r.wrong).length, twice: rows.filter((r) => r.twice).length });
  const line = (rows) => { const c = count(rows); return `pogrešna dostava: ${c.wrong}, dupli računi: ${c.twice}`; };

  // ---------- crtež ----------
  const TX = 100, CW = 80, cx = (i) => TX + i * CW;
  /** Donji deo: po jedna kolona za svaku porudžbinu, i šta je kupac dobio. */
  const table = (rows, f, y0) => {
    const m = ["iznos", "odgovara", "dostava", "račun"].map((t, k) => label(`h${k}`, TX - 14, y0 + k * 31 + 18, t, { anchor: "end" }));
    rows.forEach((r, i) => {
      const done = i < f.k, now = i === f.k - 1 && !f.end;
      m.push(mark.cell(`t${i}`, cx(i), y0, 74, 26, r.total, { size: 14, state: now ? "active" : done ? "seen" : "idle" }));
      [[r.by, "seen"], [r.shipping, r.wrong ? "compare" : "found"], [r.invoice, r.twice ? "compare" : "found"]].forEach(([t, st], k) => m.push(mark.cell(`r${k}_${i}`, cx(i), y0 + (k + 1) * 31, 74, 26, done ? t : "", { size: 14, state: !done ? "ghost" : now && st === "found" ? "active" : st })));
    });
    return m;
  };
  /** Program sa svoja dva dela: dostava samo računa, a račun upisuje. */
  const program = (key, y, name, ship, bill, state, off) => [
    mark.cell(key, 440, y, 304, 66, "", { state: off ? "ghost" : state }), label(`${key}n`, 454, y + 20, name),
    mark.cell(`${key}s`, 452, y + 29, 136, 28, ship, { size: 13, state: off ? "ghost" : state }), mark.cell(`${key}b`, 596, y + 29, 136, 28, bill, { size: 13, state: off || bill === "račun: još ne" ? "ghost" : state })];
  const OLD = { x: 440, y: 6, w: 304, h: 66 }, NEW = { x: 440, y: 84, w: 304, h: 66 }, BUY = { x: 16, y: 52, w: 104, h: 50 };
  const summary = (f, rows, y) => (f.end ? [mark.text("sum", TX, y, line(rows), { size: 14, cls: "strong" })] : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Stari program zna nešto što nigde ne piše", height: 326,
    lead: "Prodavnica ima star program koji se teško menja, i novi koji treba da ga zameni. Novi je napisan po uputstvu. Stari radi godinama, i kupci su navikli na <b>njegove</b> odgovore, a ne na uputstvo.",
    article: [
      ["Šta se tačno traži", `
        <p>Program za svaku porudžbinu uradi dve stvari: izračuna cenu dostave, i izda broj računa. Treba preći na novi program dok prodavnica radi. Merilo su dva broja: koliko je kupaca dobilo pogrešnu cenu dostave, i koliko je brojeva računa izdato dvaput.</p>
        <p>Tačno je ono što kaže <b>stari</b> program. Kupac kome je juče dostava od 5000 bila besplatna očekuje to i danas.</p>`],
      ["Zašto uputstvo nije dovoljno", `
        <p>Uputstvo kaže „preko 5000 besplatno“. Neko je pre mnogo godina ovo „preko“ zapisao kao <code>&gt;=</code>, ili ga je tako popravio posle žalbe. Razlika postoji samo kod iznosa od tačno 5000. Ko proveri 1200 i 7400, reći će da se programi slažu.</p>
        <p>U pravom programu takvih mesta ima na stotine, i niko nema spisak. Zato „pažljivije pročitaj“ nije plan.</p>`],
      ["Zašto se dva dela ne ponašaju isto", `
        <p>Dostava <b>računa</b>: isto pitanje može da se postavi obojici, i odgovori se uporede. Račun <b>upisuje</b>: svako pitanje potroši jedan broj. Od te razlike zavisi kako se koji deo prenosi, i na njoj pada drugo rešenje.</p>`],
    ],
    frames({ orders }) {
      const odd = orders.filter((t) => real(t) !== manual(t)).length;
      return [
        { k: 1, say: `Porudžbina ima ${code(orders.length)}. Za svaku treba cena dostave i broj računa.` },
        { k: 2, say: `Po uputstvu je dostava ${code(COST)}, a „preko ${FREE}“ je besplatna. Novi program računa baš ovako, i svi njegovi testovi prolaze.` },
        { k: 3, say: odd ? `Stari program, onaj koji kupci poznaju, kod ${code(odd)} od ${code(orders.length)} kaže nešto drugo. <b>U uputstvu to ne piše.</b>` : `Stari program ovde kaže isto. Lako je zaključiti da su programi jednaki.` },
        { k: 3, probe: true, say: `Iznosi oko granice pokazuju zašto: programi se razlikuju samo kod <b>tačno ${FREE}</b>. Jedan iznos manje ili više, i razlike nema.` },
        { k: 4, probe: true, say: `Stari uz to izdaje brojeve računa. To nije računanje nego <b>upis</b>: svako pitanje potroši jedan broj, pa se ne može tek tako pitati dvaput.` },
        { k: 4, probe: true, end: true, answer: `programi se razlikuju kod: ${odd} od ${orders.length}`, say: `Razlika će se kad-tad naći. Pitanje je da li će je prvi naći <b>kupac ili mi</b>, i koliko je skupo vratiti se kad se nađe.` },
      ];
    },
    draw(f, { orders }) {
      const m = ["iznos", "uputstvo", "stari", "račun"].slice(0, f.k).map((t, k) => label(`h${k}`, TX - 14, 20 + k * 32 + 18, t, { anchor: "end" }));
      orders.forEach((t, i) => {
        const odd = real(t) !== manual(t), row = [[t, "idle"], [manual(t), f.k > 2 && odd ? "compare" : "seen"], [real(t), odd ? "compare" : "found"], [FIRST + i, f.end ? "found" : "active"]];
        row.slice(0, f.k).forEach(([v, st], k) => m.push(mark.cell(`c${k}_${i}`, cx(i), 20 + k * 32, 74, 27, v, { size: 14, state: st })));
      });
      if (f.probe) {
        m.push(label("p1", TX - 14, 218, "uputstvo", { anchor: "end" }), label("p2", TX - 14, 252, "stari", { anchor: "end" }));
        [FREE - 1, FREE, FREE + 1].forEach((t, i) => {
          const odd = t === FREE, x = TX + i * 150;
          m.push(mark.text(`pt${i}`, x + 65, 190, t, { anchor: "middle", size: 14, cls: odd ? "strong" : "label" }), mark.cell(`pa${i}`, x, 200, 130, 28, manual(t) || "besplatno", { size: 14, state: odd ? "compare" : "seen" }), mark.cell(`pb${i}`, x, 234, 130, 28, real(t) || "besplatno", { size: 14, state: odd ? "compare" : "found" }));
        });
      }
      if (f.end) m.push(mark.text("e", TX, 306, "ko prvi nađe razliku: kupac ili mi?", { size: 15, cls: "strong" }));
      return m;
    },
  };

  const order = (r) => `Porudžbina ${code(r.total)}`;
  const answer = (r) => (r.shipping ? `dostava ${code(r.shipping)}` : "besplatna dostava");

  // ---------- 1. sve odjednom ----------
  const big = {
    id: "odjednom", tab: "1. Sve odjednom", name: "Zamena odjednom", file: "all_at_once", title: "Jedne noći stari se ugasi, a novi upali", height: 326,
    lead: "Podaci se prepišu, promeni se adresa, i ujutru radi novi program. Prelaz je jedan i kratak. Ali prva prava provera novog programa su svi kupci, odjednom.",
    pro: "Dva programa nikad ne rade istovremeno; nema ulaza, poređenja ni usklađivanja podataka", con: "Svaka nepoznata razlika pogodi sve kupce, a povratak traži i vraćanje podataka",
    article: [
      ["Zašto se ovo bira", `
        <p>Plan je najjednostavniji: napiši, proveri, zameni. Nema prelaznog stanja u kome treba održavati oba programa. Za mali program, koji se napiše za dve nedelje i proveri za dan, ovo je i najbolji način.</p>`],
      ["Šta je sa brojevima računa", `
        <p>Ovde je ovo rešenje besprekorno. U svakom trenutku brojeve izdaje tačno jedan program, a u noći prelaska brojač se prepiše. Niz se nastavi bez rupe i bez duplikata. Isto pravilo, <i>jedan pisac</i>, treba sačuvati i kad se prelazi deo po deo.</p>`],
      ["Povratak je druga zamena", `
        <p>Greška se nađe u podne. Od jutra je novi program izdao račune koje stari nikad nije video. Da bi se stari vratio, treba prepisati i njih, unazad, iz novog oblika u stari. Taj put obično niko nije napisao, jer se nadao da neće trebati.</p>`],
      ["Šta se dešava pre te noći", `
        <p>Novi program se piše mesecima, a stari se za to vreme i dalje menja, jer posao ne čeka. Novi stiže cilj koji se pomera. Zato se prelaz odlaže, i što se duže odlaže, to se više toga menja odjednom.</p>`],
    ],
    frames(input) {
      const rows = simulate("big", input), f = [{ k: 0, hl: ["let mut old = Old { next: 101 };"], say: `Kupci zovu stari program direktno. Novi je spreman i čeka. Prelaz je posle porudžbine broj ${code(input.after)}.` }];
      let seen = false;
      rows.forEach((r, i) => {
        if (r.moved) f.push({ k: i, move: true, hl: ["new.next = old.next;"], say: `Noć prelaska. Brojač računa se prepiše, ${code(r.invoice)}, i stari program se <b>gasi</b>. Od ovog trenutka nema ko da uporedi odgovore.` });
        f.push({ k: i + 1, hl: [r.by === "stari" ? "shipping: old.shipping(total)," : "shipping: new.shipping(total),"], say: r.wrong
          ? `${order(r)}: novi naplaćuje dostavu ${code(COST)}, a stari bi rekao besplatno. ${seen ? "Isti kvar, sledeći kupac." : "Program ne prijavljuje ništa, jer po uputstvu greške nema. <b>Saznaće se tek kad se kupac požali.</b>"}`
          : `${order(r)}: ${answer(r)}, račun ${code(r.invoice)}. Odgovara ${r.by} program.` });
        seen ||= r.wrong;
      });
      const c = count(rows);
      f.push({ k: rows.length, end: true, answer: line(rows), hl: ["pub fn serve(orders: &[u32], after: usize) -> Vec<Receipt> {"], say: c.wrong
        ? `Pogrešno je naplaćeno ${code(c.wrong)}. Računi su uredni. Da bi se stari vratio, moralo bi prvo da mu se prepiše sve što je novi upisao od prelaska.`
        : rows.at(-1).by === "stari" ? `Prelaz još nije došao na red, pa se o novom programu ne zna ništa.` : `Sve je prošlo, jer posle prelaska nije stigao nijedan iznos od tačno ${code(FREE)}. Sreća se ovde ne razlikuje od ispravnog programa.` });
      return f;
    },
    draw(f, input) {
      const rows = simulate("big", input), r = rows[f.k - 1], over = f.move || (r && r.by === "novi"), on = r && !f.move && !f.end;
      return [...box("buy", BUY, "kupci", { state: on ? "active" : "idle" }),
        ...program("o", OLD.y, over ? "stari program: ugašen" : "stari program", "dostava", `račun: ${r ? r.oldNext : FIRST}`, on && !over ? "active" : "idle", over),
        ...program("n", NEW.y, over ? "novi program" : "novi program: čeka", "dostava", over ? `račun: ${f.move ? rows[f.k].invoice : r.newNext}` : "račun: još ne", on && over ? (r.wrong ? "compare" : "active") : f.move ? "found" : "idle", !over),
        mark.link("a", 123, 77, 436, over ? 117 : 39, { arrow: true, state: on ? (r.wrong ? "compare" : "active") : "idle" }), ...table(rows, f, 166), ...summary(f, rows, 312)];
    },
  };

  // ---------- 2. podeljene porudžbine ----------
  const F = { x: 180, y: 42, w: 170, h: 70 };
  const half = {
    id: "pola", tab: "2. Svaka druga", name: "Podeljene porudžbine", file: "split_traffic", title: "Ulaz šalje svaku drugu porudžbinu novom programu", height: 326,
    lead: "Ispred oba programa stoji ulaz, pa se novi pušta na deo kupaca. Greška pogodi manje njih i lako se zaustavi. Ali sada dva programa <b>istovremeno izdaju račune</b>.",
    pro: "Razlika pogodi samo deo kupaca, a udeo se menja na jednom mestu", con: "Oba programa upisuju iste podatke, pa se brojevi sudare; razliku i dalje nalazi kupac",
    article: [
      ["Šta je dobro", `
        <p>Ulaz (<i>façade</i>) je prava ideja. Kupac zove jedno mesto i ne zna šta je iza njega, pa se udeo menja bez ijedne izmene kod kupaca. Umesto svake druge, novom može da ide jedna od sto.</p>`],
      ["Gde se sudare", `
        <p>Novi program je dobio kopiju podataka u trenutku prelaska, zajedno sa brojačem. Od tog trenutka brojača su dva, i oba kreću od istog broja. Dva kupca dobiju račun sa istim brojem, a nijedan program ne vidi ništa neobično: u svojim podacima svaki ima uredan niz.</p>`],
      ["Može li zajednička baza", `
        <p>Može, i tada brojevi neće biti dupli. Ali novi program mora da piše u stare tabele, po starim pravilima, uključujući i ona koja nigde ne pišu. Time dobija baš onaj oblik podataka zbog kog se stari i napušta. Kao prelazno rešenje to se koristi, ali sa jasnim krajem.</p>`],
      ["Može li upis na obe strane", `
        <p>Ulaz pošalje svaki upis obojici. To su dva upisa na dva mesta bez zajedničke transakcije, i pad između njih ostavi razliku, kao na stranici <a href="../outbox/index.html">Transactional outbox</a>. A ako oba sama biraju broj, izabraće različite.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad deo koji se prenosi ništa ne upisuje, i kad kratak kvar na malom delu kupaca nije strašan. Tada je ovo poznato <i>canary</i> puštanje, i dobro je i <b>posle</b> uporednog puštanja, kao poslednja provera pod pravim opterećenjem.</p>`],
    ],
    frames(input) {
      const rows = simulate("half", input), f = [{ k: 0, hl: ["let mut new = New { next: 0 };"], say: `Kupci sada zovu ulaz, a ne program. Prvih ${code(input.after)} porudžbina ulaz šalje starom.` }];
      let clash = false;
      rows.forEach((r, i) => {
        if (r.moved) f.push({ k: i, move: true, hl: ["new.next = old.next;"], say: `Novi dobija kopiju podataka i brojač ${code(r.invoice)}. Stari <b>nastavlja da radi</b>, sa istim tim brojačem kod sebe.` });
        const parts = [r.wrong ? `novi naplaćuje dostavu ${code(COST)}, a trebalo je besplatno. Ovo saznaje kupac, a ne mi.` : `${r.by} program, ${answer(r)}.`];
        if (r.twice) parts.push(clash ? `Račun ${code(r.invoice)} je opet dupli.` : `Račun ${code(r.invoice)} je <b>već izdat</b>, malopre, iz drugog programa. Svaki broji za sebe, i nijedan ne vidi grešku.`);
        else parts.push(`Račun ${code(r.invoice)}.`);
        clash ||= r.twice;
        f.push({ k: i + 1, hl: r.moved || i > input.after ? ["let to_new = i >= after && (i - after).is_multiple_of(2);"] : ["shipping: old.shipping(total),"], say: `${order(r)}: ${parts.join(" ")}` });
      });
      const c = count(rows), b = count(simulate("big", input));
      f.push({ k: rows.length, end: true, answer: line(rows), hl: ["pub fn serve(orders: &[u32], after: usize) -> Vec<Receipt> {"], say: `Pogrešna dostava kod ${code(c.wrong)}, a kod zamene odjednom kod ${code(b.wrong)}. ${c.twice ? `Ali brojeva računa izdatih dvaput ima ${code(c.twice)}. Podela <b>kupaca</b> ne deli podatke.` : "Dupli brojevi se ovde nisu stigli pojaviti: za to oba programa moraju da rade posle prelaska."}` });
      return f;
    },
    draw(f, input) {
      const rows = simulate("half", input), r = rows[f.k - 1], live = f.move || (r && r.i >= input.after), on = r && !f.move && !f.end, st = (by) => (on && r.by === by ? (r.wrong || r.twice ? "compare" : "active") : f.end && rows.some((q) => q.twice) ? "compare" : "idle");
      return [...box("buy", BUY, "kupci", { state: on ? "active" : "idle" }), ...box("f", F, "ulaz", { lines: [live ? "svaka druga novom" : "sve starom"], state: on ? "active" : "idle" }), ...wire("bf", BUY, F, { state: on ? "active" : "idle" }),
        ...program("o", OLD.y, "stari program", "dostava", `račun: ${r ? r.oldNext : FIRST}`, st("stari")), ...program("n", NEW.y, live ? "novi program" : "novi program: čeka", "dostava", live ? `račun: ${f.move ? rows[f.k].invoice : r.newNext}` : "račun: još ne", f.move ? "found" : st("novi"), !live),
        mark.link("fo", 353, 66, 436, 39, { arrow: true, state: st("stari") }), mark.link("fn", 353, 88, 436, 117, { arrow: true, state: live ? st("novi") : "ghost" }), ...table(rows, f, 166), ...summary(f, rows, 312)];
    },
  };

  // ---------- 3. strangler fig ----------
  const fig = {
    id: "fig", tab: "3. Strangler fig", name: "Strangler fig sa poređenjem", file: "strangler", title: "Prvo se porede, pa se pređe, i to samo jednim delom", height: 326, best: true,
    lead: "Prelazi samo dostava. Na svako pitanje odgovore <b>oba</b> programa, kupac dobije odgovor jednog, a drugi se samo uporedi. Kad se dovoljno puta slože, uloge se zamene. Računi ostaju kod starog.",
    pro: "Razliku nalazi poređenje, a ne kupac; povratak je jedna dodela; svaki podatak ima jednog pisca", con: "Dva programa mesecima rade isti posao, a neko mora da čita razlike i da prelaz dovede do kraja",
    article: [
      ["Ideja", `
        <p>Smokva davitelj (<i>strangler fig</i>) nikne u krošnji drugog drveta, spušta korenje oko njega, i godinama raste dok domaćin radi svoje. Na kraju stoji sama, u obliku drveta koga više nema. Program se menja isto tako: novi raste oko starog, a stari se gasi deo po deo.</p>
        <p>Kod ima tri odluke: <b>ko odgovara</b> (<code>answers</code>), <b>šta se poredi</b>, i <b>kad se prelazi</b> (<code>needed</code>).</p>`],
      ["Zašto kupac ne trpi razliku", `
        <p>Dok odgovara stari, novi može da pogreši koliko hoće: njegov odgovor ide samo u poređenje. Tako se pravi zahtevi, svi oni čudni koje niko ne bi izmislio u testu, iskoriste za proveru, a da niko ne bude oštećen.</p>`],
      ["Zašto se poredi i posle prelaza", `
        <p>Nekoliko istih odgovora zaredom ne dokazuje da su programi isti, nego da redak slučaj još nije stigao. Primer „Redak slučaj kasni“ pokazuje baš to. Prva dva iznosa su obična, ulaz pređe na novi, i tek onda stigne ${FREE}. Taj jedan kupac dobije pogrešnu cenu. Ali stari se i dalje pita, pa se razlika vidi <b>istog trenutka</b>, i ulaz se vrati.</p>
        <p>Test <code>at_most_one_wrong_answer</code> prolazi kroz sve nizove do sedam porudžbina: pogrešan odgovor je najviše jedan, i brojevi računa nikad nisu dupli. To važi ovde, gde postoji jedna razlika i ispravka stigne pre sledeće porudžbine.</p>`],
      ["Ne mora novi da bude u krivu", `
        <p>Svaka razlika je pitanje, a ne presuda. Nekad stari ima grešku koju kupci godinama trpe. Tada treba odlučiti: preneti je, ili popraviti i to reći kupcima. Bitno je da je odluka doneta, a ne da se desila sama.</p>`],
      ["Zamke", `
        <ul><li><b>Poređenje dela koji upisuje.</b> Ako se i račun izda „samo za probu“, broj je potrošen. Kod pravih sistema proba bi poslala drugu poštu ili drugi put skinula novac. Kako se takav deo prenosi, pokazuje slika uz „Rešenje“ u tabu „Dublje“.</li>
        <li><b>Lažne razlike.</b> Vreme, slučajni brojevi i redosled u spisku se razlikuju uvek. Ako se ne izuzmu, prava razlika se izgubi među hiljadu lažnih.</li>
        <li><b>Novi koji uspori ulaz.</b> Kupac čeka i odgovor koji neće ni dobiti. Zato proba ide sa strane, sa rokom, i njen pad ne sme da obori odgovor.</li>
        <li><b>Prelaz koji se nikad ne završi.</b> Prenesu se laki delovi, a teški ostanu. Tada se zauvek održavaju oba programa i ulaz između njih, što je gore od početka.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>Answers</code> je <code>enum</code> sa dve vrednosti umesto <code>bool</code>: <code>Answers::Old</code> se čita bez objašnjenja. Odgovor se izabere pre poređenja, jer poređenje menja <code>self.answers</code> za <i>sledeću</i> porudžbinu, a ne za ovu.</p>
        <p>Tip <code>New</code> u ovom fajlu nema metodu <code>invoice</code>. Dok računi nisu na redu, greška „oba izdaju brojeve“ ne može ni da se napiše.</p>`],
    ],
    frames(input) {
      const rows = simulate("fig", input), f = [{ k: 0, hl: ["pub answers: Answers,"], say: `Kupci zovu ulaz. Dostavu računaju <b>oba</b> programa, a kupcu ide odgovor starog. Za prelaz treba istih zaredom: ${code(input.after)}. Račune izdaje samo stari.` }];
      let first = true, warned = false;
      rows.forEach((r, i) => {
        const other = r.by === "stari" ? "novi" : "stari", o = { k: i + 1, cmp: true, st: { same: r.same, answers: r.before } };
        if (r.old === r.neu) {
          const note = first ? ` Kupac dobija odgovor ${r.by === "stari" ? "starog" : "novog"}, a poređenje ne vidi.` : r.by === "novi" && !warned ? " Sada odgovara novi, a stari se i dalje pita, za svaki slučaj." : "";
          f.push({ ...o, hl: ["self.same += 1;"], say: `${order(r)}: ${r.by} kaže ${code(r.shipping)}, ${other} isto. Istih zaredom: ${code(r.same)}.${note}` });
          first = false; warned ||= r.by === "novi";
          if (r.answers !== r.before) f.push({ k: i + 1, turn: true, st: { same: r.same, answers: r.answers }, hl: ["self.answers = Answers::New;"], say: `Dovoljno puta su se složili, pa ulaz <b>zamenjuje uloge</b>: od sledeće porudžbine kupcu odgovara novi. Podaci se ne sele, jer dostava ništa ne upisuje.` });
        } else {
          f.push({ ...o, hl: ["self.differences.push(total);", "self.same = 0;"], say: r.wrong
            ? `${order(r)}: novi kaže ${code(r.neu)}, a stari ${code(r.old)}. Odgovarao je novi, pa je <b>ovaj kupac platio</b> dostavu. Ali razlika je zapisana odmah, sa iznosom kod kog je nastala.`
            : `${order(r)}: stari kaže ${code(r.old)}, a novi ${code(r.neu)}. <b>Razlika.</b> Kupac dobija odgovor starog i ne primećuje ništa, a iznos je zapisan. Brojanje kreće od nule.` });
          f.push({ k: i + 1, turn: true, fixed: true, st: { same: 0, answers: "stari" }, hl: [r.wrong ? "self.answers = Answers::Old;" : "_ => total >= 5000,"], say: r.wrong
            ? `Ulaz se vraća na staro: jedna dodela, i <b>nijedan podatak</b> ne treba seliti. Novi se ispravlja na miru, u verziji 2, i ponovo zarađuje svoj prelaz.`
            : `Iz zapisanog iznosa se vidi šta uputstvo nije reklo: i tačno ${code(FREE)} je besplatno. Novi dobija verziju 2, i opet se samo poredi.` });
          first = false;
        }
      });
      const c = count(rows), b = count(simulate("big", input)), last = rows.at(-1);
      f.push({ k: rows.length, end: true, st: { same: last.same, answers: last.answers }, answer: line(rows), hl: ["invoice: self.old.invoice(),"], say: `Pogrešna dostava kod ${code(c.wrong)}, a kod zamene odjednom kod ${code(b.wrong)}. ${last.answers === "novi" ? "Dostavu sada radi novi program." : "Dostava još nije prešla, i to je ispravno: poverenje nije stečeno."} Računi su bez duplikata, jer im je pisac sve vreme jedan. Oni su sledeći deo.` });
      return f;
    },
    draw(f, input) {
      const rows = simulate("fig", input), r = rows[f.k - 1], st = f.st ?? { same: 0, answers: "stari" }, diff = r && r.old !== r.neu, v = f.fixed ? 2 : r ? (f.cmp ? r.version : r.versionAfter) : 1;
      const look = (who) => (f.cmp ? (diff ? "compare" : st.answers === who ? "active" : "seen") : f.turn && !f.fixed && who === "novi" ? "found" : f.fixed && who === "novi" ? "active" : "idle");
      const m = [...box("buy", BUY, "kupci", { state: f.cmp ? "active" : "idle" }), ...box("f", F, "ulaz", { lines: [`odgovara: ${st.answers}`, `istih zaredom: ${st.same}/${input.after}`], state: f.turn ? "active" : "idle" }), ...wire("bf", BUY, F, { state: f.cmp ? "active" : "idle" }),
        ...program("o", OLD.y, "stari program", f.cmp ? `dostava: ${r.old}` : "dostava", `račun: ${r ? r.oldNext : FIRST}`, look("stari")), ...program("n", NEW.y, `novi program, verzija ${v}`, f.cmp ? `dostava: ${r.neu}` : "dostava", "račun: još ne", look("novi"))];
      // Puna strelica vodi do onoga ko odgovara kupcu, a isprekidana do onoga ko se samo poredi.
      for (const [k, who, y1, y2] of [["fo", "stari", 66, 39], ["fn", "novi", 88, 117]]) m.push(mark.link(k, 353, y1, 436, y2, { arrow: true, state: st.answers !== who ? "ghost" : f.cmp ? "active" : "idle" }));
      m.push(label("leg", 16, 146, f.cmp ? (diff ? "poređenje: razlika" : "poređenje: isto") : "isprekidano: samo se poredi", { cls: f.cmp ? "strong" : "label" }));
      return [...m, ...table(rows, f, 166), ...summary(f, rows, 312)];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: strangler fig sa poređenjem",
    verdict: () => `<p>Jedino rešenje kod kog razliku traži program, a ne kupac. Račune u svakom trenutku izdaje samo jedan program, kao i kod zamene odjednom, a povratak dostave na staro je jedna dodela.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad razlike nema. U primeru „Razlike nema“ zamena odjednom prođe bez ijedne greške, a ovde se za isti ishod održavaju dva programa i ulaz, i svaka dostava se računa dvaput.</li>
      <li><b>Ne garantuje nulu.</b> U primeru „Redak slučaj kasni“ jedan kupac ipak dobije pogrešnu cenu, jer je prelaz došao pre retkog slučaja.</li>
      <li><b>Kada prostije:</b> mali program koji ceo može da se proveri za dan, ili onaj koji sme da stoji jedan vikend, zameni odjednom.</li>
      <li><b>Kada ne može:</b> kad ispred starog programa ne može da se stavi ulaz, ili kad se delovi ne mogu razdvojiti jer svi pišu po istim tabelama. Tada prvo treba razdvojiti stari.</li>
      <li><b>Brzina nije merena.</b> Dva računanja umesto jednog koštaju onoliko koliko košta novi program, a to iz ovog modela ne može da se vidi.</li></ul>`,
    article: [
      ["Isti dan, tri prelaza", `
        <table><thead><tr><th>primer</th><th>odjednom</th><th>svaka druga</th><th>strangler fig</th></tr></thead><tbody>
        <tr><td>početni: pogrešna dostava</td><td><b>2</b></td><td><b>1</b></td><td>0</td></tr>
        <tr><td>početni: dupli računi</td><td>0</td><td><b>2</b></td><td>0</td></tr>
        <tr><td>redak slučaj kasni: pogrešna dostava</td><td><b>2</b></td><td><b>1</b></td><td><b>1</b></td></tr>
        <tr><td>razlike nema: pogrešna dostava</td><td>0</td><td>0</td><td>0</td></tr></tbody></table>
        <p>Iste brojeve proveravaju testovi <code>page_example</code>, <code>rare_case_after_the_switch</code> i <code>without_the_rare_case_all_at_once_is_fine</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>odjednom</th><th>svaka druga</th><th>strangler fig</th></tr></thead><tbody>
        <tr><td>vrati staro, odmah</td><td>prepiši podatke unazad</td><td>sve starom, pa sredi duple račune</td><td><code>answers = Old</code></td></tr>
        <tr><td>posao menja pravilo usred prelaza</td><td>izmeni oba, a novi niko još ne koristi</td><td>izmeni oba istog dana</td><td>izmeni oba; ako se jedan zaboravi, poređenje to javi</td></tr>
        <tr><td>prekini projekat na pola</td><td>ništa nije dobijeno</td><td>vrati sve starom</td><td>preneti delovi ostaju i rade</td></tr>
        <tr><td>prenesi i račune</td><td>već je preneto</td><td>već je preneto, i dupla se</td><td>poseban korak, sa predajom brojača</td></tr>
        <tr><td>ugasi stari server</td><td>iste noći</td><td>kad udeo bude ceo</td><td>tek kad pređe poslednji deo</td></tr></tbody></table>`],
      ["Iz stvarnih sistema", `
        <p>Naziv je dao <a href="https://martinfowler.com/bliki/StranglerFigApplication.html" target="_blank" rel="noopener">Martin Fowler</a>, po smokvama koje je 2001. video u australijskim kišnim šumama. Prvobitni naziv je bio <i>Strangler Application</i>; „fig“ je dodao kasnije, jer je reč sama zvučala nasilno, a biljka se zaboravljala.</p>
        <p>Uporedno puštanje ima gotov alat za Ruby, GitHubov <a href="https://github.com/github/scientist" target="_blank" rel="noopener">Scientist</a>. Uvek vraća rezultat starog koda, a novi pokrene i uporedi. Njegovo uputstvo izričito kaže da je namenjen kodu koji ne menja podatke.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Poređenje na snimljenim zahtevima.</b> Jučerašnji zahtevi se puste kroz oba programa preko noći. Kupac ne čeka ništa, a retki slučajevi stignu odjednom. Dobro je kao korak pre ovoga, ne umesto njega.</li>
        <li><b>Ista tehnika unutar jednog programa.</b> Umesto ulaza na mreži, trait ispred starog modula i nova izvedba iza njega. Poznato je kao <i>branch by abstraction</i>.</li>
        <li><b>Prenos podataka čitanjem dnevnika izmena.</b> Nova baza prati staru dok se ne izjednače. Potreban je kad se prenosi deo sa mnogo upisa.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const PARTS = ["dostava", "računi", "lager"];
  const stages = {
    label: "Tri dela, jedan po jedan", height: 250,
    frames: () => [
      { own: ["o", "o", "o"], say: "Prvi korak ne prenosi ništa. Ispred starog se stavi <b>ulaz</b> koji sve prosleđuje. Ako i to nešto pokvari, bolje da se sazna sada." },
      { own: ["c", "o", "o"], say: "<b>Dostava</b> dobija novu izvedbu, koja se samo poredi. Ostali delovi za to ne znaju." },
      { own: ["n", "o", "o"], say: "Dostava je prešla. U starom se njen kod <b>briše</b>, da ga neko ne bi i dalje menjao." },
      { own: ["n", "n", "o"], say: "Računi upisuju, pa prelaze predajom: u jednom trenutku stari prestane, a novi nastavi od istog broja." },
      { own: ["n", "n", "n"], end: true, say: "Prešao je i lager, i stari se gasi. Ulaz sada može da nestane, ili da ostane kao običan adapter za one koji ga zovu." },
    ],
    draw(f) {
      const G = { x: 24, y: 95, w: 130, h: 60 }, m = [...box("g", G, "ulaz", { lines: [f.end ? "više ne bira" : "bira po delu"], state: "active" })];
      m.push(mark.cell("O", 260, 30, 200, 200, "", { state: f.end ? "ghost" : "idle" }), label("Ol", 274, 50, f.end ? "stari: ugašen" : "stari program"), mark.cell("N", 536, 30, 200, 200, "", { state: f.end ? "found" : "idle" }), label("Nl", 550, 50, "novi program"));
      PARTS.forEach((p, i) => {
        const y = 62 + i * 54, own = f.own[i];
        m.push(mark.cell(`o${i}`, 274, y, 172, 42, own === "n" ? "" : p, { size: 14, state: own === "n" ? "ghost" : own === "c" ? "active" : "seen" }), mark.cell(`n${i}`, 550, y, 172, 42, own === "o" ? "" : p, { size: 14, state: own === "n" ? "found" : own === "c" ? "compare" : "ghost" }));
        if (own === "c") m.push(mark.link("cmp", 449, y + 21, 546, y + 21, { arrow: true, state: "ghost" }), mark.text("cmpt", 498, y - 40, "poredi", { anchor: "middle", size: 13 }));
      });
      m.push(mark.link("go", 157, 125, 256, 125, { arrow: true, state: f.end ? "ghost" : "active" }));
      if (f.own.includes("n")) m.push(mark.link("g1", 89, 92, 89, 14, { state: "active" }), mark.link("g2", 89, 14, 636, 14, { state: "active" }), mark.link("g3", 636, 14, 636, 27, { arrow: true, state: "active" }));
      return m;
    },
  };
  const writer = {
    label: "Deo koji upisuje: proba potroši broj, predaja ne", height: 230,
    frames: () => [
      { next: 103, got: [[101, "k"], [102, "p"]], say: "Računi se puste uporedo, kao dostava. Kupac dobije 101, a proba novog dela uzme 102 iz <b>istog brojača</b>." },
      { next: 107, got: [[101, "k"], [102, "p"], [103, "k"], [104, "p"], [105, "k"], [106, "p"]], bad: true, say: "Posle tri kupca izdati su 101, 103 i 105. Brojeva između nema nigde. Proba je <b>promenila</b> ono što je htela samo da posmatra." },
      { next: 103, got: [[101, "k"], [102, "k"]], who: "stari", say: "Zato se ovakav deo ne poredi na pravim podacima, nego na kopiji. A prelazi <b>predajom</b>: do tog trenutka piše samo stari." },
      { next: 103, got: [[101, "k"], [102, "k"]], who: "niko", say: "Predaja: stari prestane da izdaje. Novi pročita dokle se stiglo, 103. Kratko ne piše <b>niko</b>, i bolje je tako nego obojica." },
      { next: 104, got: [[101, "k"], [102, "k"], [103, "n"]], who: "novi", say: "Novi nastavlja od 103, bez rupe i bez duplikata. Povratak je od sada skuplji: morao bi da vrati i brojač." },
    ],
    draw(f) {
      const m = [...box("c", { x: 24, y: 40, w: 180, h: 60 }, `sledeći: ${f.next}`, { lines: ["brojač računa"], state: f.bad ? "compare" : "active" }), label("w", 24, 136, "ko izdaje brojeve")];
      (f.who ? ["stari", "novi"] : ["stari", "proba"]).forEach((t, i) => m.push(mark.cell(`w${i}`, 24 + i * 94, 148, 86, 36, t, { size: 14, state: !f.who ? (i ? "compare" : "found") : f.who === t ? "found" : "ghost" })));
      m.push(label("g", 270, 32, "izdati brojevi"));
      f.got.forEach(([n, k], i) => m.push(mark.cell(`g${n}`, 270 + i * 78, 44, 70, 40, n, { size: 15, state: k === "p" ? "compare" : k === "n" ? "active" : "found" }), mark.text(`t${n}`, 305 + i * 78, 106, k === "p" ? "proba" : k === "n" ? "novi" : "kupac", { anchor: "middle", size: 12 })));
      m.push(mark.text("s", 270, 170, f.bad ? "kod kupaca: 101, 103, 105" : f.who ? `piše: ${f.who}` : "pišu: stari i proba", { size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Strangler fig", group: "Boundaries", home: "architecture/index.html", strict: true,
    summary: "Stari program se zamenjuje deo po deo iza jednog ulaza, a novi se prvo samo poredi, pa razliku ne nađe kupac.",
    input: {
      fields: [{ id: "orders", label: "iznosi", size: 34 }, { id: "after", label: "prelaz posle", size: 3 }],
      presets: [
        { label: "Razlika pre prelaza", values: { orders: "1200, 5000, 5000, 800, 3000, 5000, 7400", after: "2" } },
        { label: "Redak slučaj kasni", values: { orders: "1200, 800, 5000, 3000, 900, 5000", after: "2" } },
        { label: "Razlike nema", values: { orders: "1200, 800, 7400, 3000", after: "1" } },
        { label: "Duža proba", values: { orders: "1200, 800, 3000, 5000, 900, 7400, 600, 5000", after: "4" } },
        { label: "Svi na granici", values: { orders: "5000, 5000, 5000, 5000, 5000", after: "1" } },
      ],
      parse({ orders, after }) {
        const list = orders.split(/[\s,]+/).filter(Boolean), bad = list.find((t) => !/^\d{1,4}$/.test(t) || +t < 1);
        if (bad) throw new Error(`„${bad}“: iznos je ceo broj od 1 do 9999.`);
        if (list.length < 3 || list.length > 8) throw new Error("Za prikaz treba od 3 do 8 porudžbina.");
        if (!/^[1-4]$/.test(after.trim())) throw new Error("Prelaz posle: od 1 do 4 porudžbine.");
        return { orders: list.map(Number), after: +after };
      },
      random(rnd) {
        const n = 3 + Math.floor(rnd() * 6);
        return { orders: Array.from({ length: n }, () => (rnd() < 0.35 ? 5000 : 1 + Math.floor(rnd() * 9999))), after: 1 + Math.floor(rnd() * 4) };
      },
      // Nezavisno od crteža: razlika je samo tačno 5000, a dupli brojevi nastaju samo kad oba pišu.
      valid({ orders, after }, answer, scene) {
        const edge = orders.map((t) => t === 5000), n = orders.length;
        if (scene.id === "zadatak") return answer === `programi se razlikuju kod: ${edge.filter(Boolean).length} od ${n}`;
        const late = Math.max(0, n - after), at = edge.indexOf(true);
        // Strangler: pogrešno je samo ako je prva razlika stigla posle prelaza.
        const wrong = scene.id === "odjednom" ? edge.slice(after).filter(Boolean).length : scene.id === "pola" ? edge.filter((e, i) => e && i >= after && !((i - after) & 1)).length : at >= after ? 1 : 0;
        return answer === `pogrešna dostava: ${wrong}, dupli računi: ${scene.id === "pola" ? late >> 1 : 0}`;
      },
    },
    scenes: [task, big, half, fig],
    compare,
    deep: {
      title: "Strangler fig, dublje",
      figures: { "Struktura": stages, "Rešenje": writer },
      article: [
        ["Problem", `
          <p>Star program se teško menja, a posao od njega zavisi svakog dana. Prepisivanje celog traje dugo, za to vreme se i stari menja, a šta sve on radi ne zna niko do kraja. Dan prelaska je zato i prvi dan kad se vidi šta je zaboravljeno.</p>`],
        ["Rešenje", `
          <p>Zameni jednu veliku odluku mnogim malim. Ispred starog stavi ulaz, izaberi jedan deo, napiši ga ponovo, uporedi, prebaci, i obriši stari kod tog dela. Posle svakog koraka program radi, i na svakom koraku može da se stane.</p>
          <p>Deo koji samo računa poredi se na pravim zahtevima. Deo koji upisuje traži drugačiji postupak, i njega pokazuje slika.</p>`],
        ["Analogija", `
          <p>Obnova mosta preko kog se vozi. Ne ruši se ceo, nego traka po traka, a znak na ulazu usmerava vozila. Preko nove trake prvo prođe kamion sa peskom, dok kola još idu starom. Ako nešto škripi, okrene se znak, a ne sagrađeno.</p>`],
        ["Struktura", `
          <ul><li><b>Ulaz</b>: <code>Front</code>. Zna ko odgovara za koji deo. Poslovnih pravila nema, inače postaje treći program koji treba zameniti.</li>
          <li><b>Stari program</b>: <code>Old</code>. Merilo tačnosti, i pisac svega što još nije prešlo.</li>
          <li><b>Novi program</b>: <code>New</code>. Raste za po jedan deo.</li>
          <li><b>Zapis razlika</b>: <code>differences</code>. Uz razliku čuva i ulaz, inače ne može da se ponovi.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Program je prevelik da se ceo proveri pre prelaska.</li>
          <li>Prodavnica ne sme da stane.</li>
          <li>Zahtevi prolaze kroz mesto na kome može da se stavi ulaz: adresa, funkcija, red poruka.</li></ul>
          <p>Ne primenjuje se kad stari mora da nestane brzo, na primer jer mu ističe ugovor, niti kad je ceo program jedan deo.</p>`],
        ["Kako se implementira", `
          <ol><li>Stavi ulaz i pusti ga da samo prosleđuje. Ostavi ga tako nekoliko dana.</li>
          <li>Za prvi deo izaberi nešto malo što samo računa. Cilj je da se proveri postupak, a ne da se prenese najviše.</li>
          <li>Pusti novi uporedo, i čitaj razlike svakog dana. Prelaz veži za broj istih odgovora <i>i</i> za to da su viđeni retki slučajevi: kraj meseca, granični iznosi, povraćaj.</li>
          <li>Prebaci, i neko vreme poredi u obrnutom smeru.</li>
          <li>Obriši stari kod tog dela. Dok postoji, neko će ga popraviti umesto novog.</li>
          <li>Za deo koji upisuje odredi trenutak predaje i probaj ga unapred na kopiji.</li>
          <li>Prati koliko je delova ostalo. Broj koji mesecima stoji znači da je prelaz stao.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pravi zahtevi proveravaju novi program, a kupac za to ne zna.</li>
          <li><b>Za:</b> korist stiže od prvog prenetog dela, a ne tek na kraju.</li>
          <li><b>Za:</b> razlike su ujedno prvo tačno uputstvo za stari program.</li>
          <li><b>Protiv:</b> dok traje, održavaju se dva programa i ulaz, i svaka izmena pravila ide na dva mesta.</li>
          <li><b>Protiv:</b> ulaz je nova tačka kroz koju prolazi sve. Kad on stane, stoje oba.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../anti_corruption/index.html"><b>Anti-corruption layer</b></a>: dok traje prelaz, novi program ponekad mora da pita stari. Prevod na toj granici čuva da stare šifre ne uđu u nov kod.</li>
          <li><a href="../modular_monolith/index.html"><b>Modular monolith</b></a>: zatvoreni moduli su mesta na kojima se deo može odvojiti. Bez njih se prvo prave oni.</li>
          <li><a href="../../patterns/adapter/index.html"><b>Adapter</b></a>: ulaz koji ostane posle prelaska je baš to, star oblik poziva preko novog programa.</li>
          <li><a href="../circuit_breaker/index.html"><b>Circuit breaker</b></a>: i on preusmerava na osnovu ishoda, ali zbog <i>kvara</i> i privremeno. Ovde se preusmerava zbog <i>razlike</i>, i cilj je da staro nestane.</li><li><a href="../expand_contract/index.html"><b>Expand and contract migration</b></a>: isti postepen prelaz, ali nad oblikom podataka.</li></ul>`],
      ],
    },
  });
})();
