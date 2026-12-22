// Adapter (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire, token } = diagram;
  const PLACES = { kasa: "till", sajt: "website", pretplata: "subscription" };
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  /** Pare ispisane kao dinari: 120000 je „1200,00“. */
  const din = (para) => `${Math.floor(para / 100)},${String(para % 100).padStart(2, "0")}`;
  /** Stvarni tok: svaka kupovina redom ide na isti terminal. `factor` kaže kako to mesto prevodi dinare. */
  const run = ({ card, purchases }, factor = () => 100) => {
    let left = card * 100;
    return purchases.map(({ place, dinars }) => {
      const para = dinars * factor(place), answer = para > left ? 51 : 0;
      if (!answer) left -= para;
      return { place, dinars, para, answer, left };
    });
  };
  const raw = (place) => (place === "pretplata" ? 1 : 100);
  const taken = (input, steps) => input.card * 100 - (steps.at(-1)?.left ?? input.card * 100);
  const verdictOf = (s) => (s.answer ? "odbijeno" : `skinuto ${din(s.para)}`);

  /** Red kupovina na dnu scene, sa ishodom ispod svake obrađene. `bad` su ishodi koji nisu kako treba. */
  const list = (input, steps, done, now, y, bad = () => false) => {
    const n = input.purchases.length, w = 160, x = (i) => (W - (n * (w + 14) - 14)) / 2 + i * (w + 14);
    return input.purchases.flatMap(({ place, dinars }, i) => [
      mark.cell(`p${i}`, x(i), y, w, 34, `${place} ${dinars}`, { size: 14, state: i === now ? "active" : i < done ? (bad(i) ? "compare" : "seen") : "idle" }),
      ...(i < done ? [mark.text(`pr${i}`, x(i) + w / 2, y + 54, verdictOf(steps[i]), { anchor: "middle", size: 13, cls: bad(i) ? "strong" : "" })] : []),
    ]);
  };

  // ---------- 0. zadatak ----------
  const A = { x: 24, y: 56, w: 250, h: 84 }, B = { x: 486, y: 56, w: 250, h: 84 };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Terminal koji govori drugim jezikom", height: 330,
    lead: "Program na tri mesta naplaćuje iznose u dinarima. Kupljena biblioteka za kartični terminal prima pare i odgovara brojem. Posao je isti, a oblik poziva nije, i biblioteku ne možemo da menjamo.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je stanje na kartici i spisak kupovina, svaka sa mestom (<code>kasa</code>, <code>sajt</code>, <code>pretplata</code>) i iznosom u dinarima. Kupovine idu redom na istu karticu. Ako nema dovoljno novca, kupovina se odbija i ne skida se ništa, a sledeća se i dalje pokušava.</p>
        <p>Izlaz je ukupno skinut iznos. Na stranici je ispisan u dinarima, a interno se vodi u parama, kao i u terminalu.</p>`],
      ["U čemu se oblici razlikuju", `
        <p>Razlike su dve i obe se lako previde:</p>
        <ul><li><b>Jedinica.</b> Naših 1200 znači dinare, a njihovih 1200 znači 12 dinara. Oba su celi brojevi, pa prevodilac nema šta da primeti.</li>
        <li><b>Odgovor.</b> Terminal vraća <code>0</code> kad je sve u redu, <code>51</code> kad nema novca i <code>13</code> kad iznos nije dobar. Broj koji niko ne pogleda ne pravi nikakvu grešku.</li></ul>
        <p>Zato svaki poziv traži dva prevoda: pitanja u jednom smeru i odgovora u drugom.</p>`],
      ["Zašto ne popraviti jednu od strana", `
        <p>Biblioteka je tuđa: izmena bi nestala sa sledećom verzijom. Program je naš, ali ako ga prebacimo na pare i kodove, sve prodavnice će znati kako radi jedan određen terminal, pa će zamena terminala značiti izmenu svih njih.</p>`],
    ],
    frames(input) {
      const steps = run(input), first = input.purchases[0], f = [], n = input.purchases.length;
      const para = first.dinars;
      f.push({ at: 0, say: `Program ume jedno: ${code("pay(dinars)")}, a kao odgovor očekuje uspeh ili razlog. Prva kupovina je ${code(first.place)}, ${code(first.dinars)} dinara.` });
      f.push({ at: 1, say: `Terminal ume isti posao, ali traži <b>pare</b> i vraća <b>broj</b>. Utičnica i utikač se ne poklapaju.` });
      f.push({ at: 2, pass: first.dinars, got: para, say: `Ako se ${code(first.dinars)} samo prosledi, program se prevede i radi. Terminal to pročita kao ${code(din(para))} dinara, sto puta manje. Nikakve greške nema.` });
      f.push({ at: 3, pass: first.dinars * 100, got: first.dinars * 100, say: `Treba poslati ${code(first.dinars * 100)}. To je prvi prevod: puta 100, na putu ka terminalu.` });
      const no = steps.find((s) => s.answer);
      f.push({ at: 4, back: no ? 51 : 0, say: no
        ? `Drugi prevod je odgovor. Za kupovinu ${code(`${no.place} ${no.dinars}`)} terminal vraća ${code(51)}, što ovde znači „nema dovoljno na kartici“. Ko taj broj ne protumači, misli da je naplatio.`
        : `Drugi prevod je odgovor: ${code(0)} ovde znači uspeh, a ${code(51)} da nema novca. Ko to pročita kao „0 je netačno“, dobije obrnut ishod.` });
      f.push({ at: 5, answer: taken(input, steps), say: `Kupovina ima ${n}, svaka traži oba prevoda. Tačan ishod je ${code(din(taken(input, steps)))} dinara ukupno. Pitanje je <b>gde</b> prevod stoji, da ga niko ne zaboravi.` });
      return f;
    },
    draw(f, input) {
      const m = [...box("a", A, "naš program", { lines: ["pay(dinars: u32)", "-> Result<(), PayError>"], state: f.at === 0 ? "active" : "idle" })];
      if (f.at >= 1) m.push(...box("b", B, "Terminal (tuđ)", { lines: ["charge_para(para: i64)", "-> i32"], state: f.at === 1 ? "active" : "idle" }));
      if (f.at <= 1) m.push(mark.text("ll", 24, 186, `kartica ${input.card},00 din`, { cls: "label", size: 14 }), ...list(input, [], 0, f.at === 0 ? 0 : -1, 204));
      if (f.at === 1) m.push(mark.text("gap", W / 2, 103, "?", { anchor: "middle", size: 34, cls: "strong" }));
      if (f.pass != null) {
        m.push(...wire("go", A, B, { state: f.at === 2 ? "compare" : "active" }), mark.text("pl", W / 2, 84, f.at === 2 ? "bez prevoda" : "× 100", { anchor: "middle", size: 13 }),
          token("pv", W / 2, 122, f.pass, { state: f.at === 2 ? "compare" : "active" }));
        m.push(mark.text("gl", W / 2, 190, "terminal razume", { anchor: "middle", cls: "label", size: 14 }), mark.cell("gv", W / 2 - 100, 202, 200, 42, `${din(f.got)} din`, { size: 18, state: f.at === 2 ? "compare" : "found" }));
        m.push(mark.text("gw", W / 2, 270, f.at === 2 ? `a kupac duguje ${input.purchases[0].dinars},00` : "tačno koliko kupac duguje", { anchor: "middle", size: 14, cls: "strong" }));
      }
      if (f.at === 4) {
        m.push(...wire("go", B, A, { state: "active" }), token("pv", W / 2, 122, f.back, { state: "active" }));
        const rows = [["0", "naplaćeno"], ["51", "nema dovoljno novca"], ["13", "loš iznos"]];
        rows.forEach(([k, t], i) => m.push(mark.cell(`k${k}`, 250, 176 + i * 46, 60, 34, k, { size: 15, state: Number(k) === f.back ? "active" : "idle" }), mark.text(`kt${k}`, 330, 198 + i * 46, t, { size: 14 })));
      }
      if (f.at === 5) {
        const steps = run(input);
        m.push(mark.text("ll", 24, 186, `kartica ${input.card},00 din`, { cls: "label", size: 14 }), ...list(input, steps, steps.length, -1, 204),
          mark.text("tot", W / 2, 304, `ukupno skinuto: ${din(taken(input, steps))} din`, { anchor: "middle", size: 16, cls: "strong" }));
      }
      return m;
    },
  };

  // ---------- 1. rasuto ----------
  const CALL = { kasa: "let para = i64::from(dinars) * 100;", sajt: "let code = terminal.charge_para(i64::from(dinars) * 100);", pretplata: "terminal.charge_para(i64::from(dinars)) == 0" };
  const ROWS = Object.keys(PLACES);
  const scattered = {
    id: "rasuto", tab: "1. Bez obrasca", name: "Rasut prevod", file: "scattered", title: "Svako mesto samo prevodi za sebe", height: 350,
    time: "O(1)", space: "O(1)",
    lead: "Biblioteka se doda i pozove tamo gde zatreba. Kasa i sajt su pažljivo napisani. Pretplata je stigla godinu dana kasnije, kad se na pare više nije mislilo.",
    pro: "Bez ijednog novog tipa; za jedno jedino mesto poziva sasvim dovoljno", con: "Svako mesto ponavlja oba prevoda; zaboravljen se ne vidi ni pri prevođenju ni pri radu",
    article: [
      ["Zašto ovako počne", `
        <p>Kad terminal koristi samo kasa, množenje sa 100 u istom redu je najčitljivije rešenje i nema šta da se izdvaja. Drugo mesto se prepiše sa prvog. Nevolja je u trećem: ko ga piše, ne gleda kasu, nego potpis <code>charge_para(para: i64)</code>, u koji dinari lepo staju.</p>`],
      ["Zašto prevodilac ćuti", `
        <p>Iznos u dinarima i iznos u parama su oba brojevi. <code>i64::from(dinars)</code> izgleda kao da je o prevodu vođeno računa, a promenjen je samo tip, ne i jedinica. Upravo takva greška prođe i pregled koda.</p>`],
      ["Zašto je šteta veća od jednog iznosa", `
        <p>Za 600 dinara pretplate terminal skine 6. Uz to je kupovina koja je morala da bude <b>odbijena</b> prošla, jer za 6 dinara uvek ima. Ostatak na kartici je veći nego što treba, pa i svaka sledeća odluka polazi od pogrešnog stanja.</p>`],
      ["Šta bi bila popravka", `
        <p>Dopisati <code>* 100</code> na treće mesto popravlja današnju grešku, a ostavlja isti uslov za četvrto. Prava popravka je da <code>charge_para</code> postoji na tačno jednom mestu u programu.</p>`],
      ["Složenost", "<p>Svaka kupovina je jedan poziv i nekoliko računskih radnji, bez dodatne memorije.</p>"],
    ],
    frames(input) {
      const steps = run(input, raw), good = run(input), f = [];
      f.push({ done: 0, now: -1, steps, hl: ["pub fn sell(terminal: &mut Terminal, place: &str, dinars: u32) -> bool {"], say: `Tri funkcije zovu isti terminal, svaka svojim redom koda. Na kartici je ${code(input.card)} dinara.` });
      steps.forEach((s, i) => {
        const wrong = s.para !== s.dinars * 100;
        f.push({ done: i, now: i, steps, ask: true, hl: [CALL[s.place]], say: wrong
          ? `${code(PLACES[s.place])} šalje ${code(s.para)}. <b>Množenje sa 100 ovde nedostaje</b>, a red se uredno prevede.`
          : `${code(PLACES[s.place])} prevodi ${code(s.dinars)} dinara u ${code(s.para)} para i zove terminal.` });
        f.push({ done: i + 1, now: i, steps, hl: [s.answer ? "return 51;" : "self.balance -= para;"], say: s.answer
          ? `Na kartici je ${code(din(s.left))}, pa terminal vraća ${code(51)} i ne skida ništa.`
          : wrong ? `Terminal skida ${code(din(s.para))} dinara umesto ${code(`${s.dinars},00`)} i javlja uspeh.${good[i].answer ? ` Da je iznos bio tačan, odbio bi, jer toliko novca nema.` : ""}` : `Skinuto je ${code(din(s.para))}, ostaje ${code(din(s.left))}. Kod ${code(0)} se čita kao uspeh.` });
      });
      const sum = taken(input, steps), want = taken(input, good);
      f.push({ done: steps.length, now: -1, steps, want, sum, answer: sum, hl: ["pub fn subscription(terminal: &mut Terminal, dinars: u32) -> bool {"], say: sum === want && !steps.some((s, i) => s.answer !== good[i].answer)
        ? `Skinuto je ${code(din(sum))}, kako i treba, jer ${steps.some((s) => s.place === "pretplata") ? "je pretplata ionako morala da prođe ili padne isto" : "na spisku nema pretplate"}. Greška i dalje čeka u ${code("subscription")}.`
        : `Skinuto je ${code(din(sum))}, a trebalo je ${code(din(want))}. Nijedan test kase i sajta to ne bi uhvatio: greška je u trećem prepisu istog prevoda.` });
      return f;
    },
    draw(f, input) {
      const T = { x: 560, y: 62, w: 176, h: 130 }, s = f.steps[f.now], m = [];
      const left = f.done ? f.steps[f.done - 1].left : input.card * 100;
      m.push(...box("t", T, "Terminal", { lines: ["charge_para", `stanje ${din(left)}`], state: f.now >= 0 && !f.ask ? "active" : "idle" }));
      m.push(mark.text("h1", 24, 30, "mesto u programu", { cls: "label", size: 14 }), mark.text("h2", 236, 30, "prevod na tom mestu", { cls: "label", size: 14 }));
      ROWS.forEach((r, i) => {
        const y = 44 + i * 60, on = s?.place === r, P = { x: 24, y, w: 160, h: 44 }, Q = { x: 236, y, w: 160, h: 44 }, none = r === "pretplata";
        m.push(mark.cell(`r${r}`, P.x, P.y, P.w, P.h, r, { size: 15, state: on ? "active" : "idle" }),
          mark.cell(`q${r}`, Q.x, Q.y, Q.w, Q.h, none ? "zaboravljeno" : "× 100", { size: 15, state: none ? (on || f.sum != null ? "compare" : "ghost") : on ? "active" : "idle" }),
          ...wire(`w${r}`, P, Q, { state: on ? (none ? "compare" : "active") : "idle" }),
        );
        // Linija ka terminalu; dok poruka putuje, prekinuta je oko nje.
        const x1 = Q.x + Q.w + 2, x2 = T.x - 3, y1 = y + 22, y2 = 100 + i * 26, at = (x) => y1 + (y2 - y1) * (x - x1) / (x2 - x1), state = on ? (none ? "compare" : "active") : "idle";
        if (on && f.ask) {
          const mid = (x1 + x2) / 2, half = diagram.width(s.para, 13) / 2 + 10;
          m.push(mark.link(`v${r}a`, x1, y1, mid - half, at(mid - half), { state }), token("msg", mid, at(mid), s.para, { state }), mark.link(`v${r}`, mid + half, at(mid + half), x2, y2, { arrow: true, state }));
        } else m.push(mark.link(`v${r}`, x1, y1, x2, y2, { arrow: true, state }));
      });
      const good = run(input);
      m.push(...list(input, f.steps, f.done, f.now, 238, (i) => f.steps[i].para !== good[i].para));
      if (f.sum != null) m.push(mark.text("tot", W / 2, 336, `ukupno ${din(f.sum)} din, a treba ${din(f.want)}`, { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. omotač ----------
  const C2 = { x: 24, y: 74, w: 150, h: 76 }, A2 = { x: 268, y: 46, w: 224, h: 132 }, T2 = { x: 590, y: 74, w: 150, h: 76 };
  const okOf = (s) => (s.answer ? "Err(NoFunds)" : "Ok(())");
  /** Kadrovi za kupovinu: prva u četiri koraka, a svaka sledeća u dva. */
  const trip = (steps, what) => steps.flatMap((s, i) => {
    const one = `${code(s.dinars)} postaje ${code(s.para)}`;
    const reply = { now: i, done: i + 1, at: "back", hl: [s.answer ? "51 => Err(PayError::NoFunds)," : "0 => Ok(()),"], say: s.answer ? `Terminal vraća ${code(51)}, jer ${code(s.para)} para nema. Broj postaje ${code("Err(PayError::NoFunds)")}, i onaj ko naplaćuje mora da odluči šta dalje.` : `Terminal vraća ${code(0)} i pamti stanje ${code(din(s.left))}. ${what} to prevodi u ${code("Ok(())")}.` };
    return i ? [{ now: i, done: i, at: "in", hl: ["let para = i64::from(dinars) * 100;"], say: `${code(s.place)} ide istim putem: ${one}.${s.place === "pretplata" ? " Ovde više nema šta da se zaboravi." : ""}` }, reply]
      : [{ now: i, done: i, at: "ask", hl: ["match payment.pay(dinars) {"], say: `${code(s.place)} zove ${code(`pay(${s.dinars})`)}. U ovom delu programa pare se ne pominju.` },
        { now: i, done: i, at: "in", hl: ["let para = i64::from(dinars) * 100;"], say: `${what} prevodi pitanje: ${one}. Ovo je jedino množenje sa 100 u celom programu.` }, reply];
  });
  const wrapped = {
    id: "omotac", tab: "2. Adapter", name: "Omotač", file: "adapter", title: "Jedan prevodilac između dva oblika", height: 330,
    time: "O(1)", space: "O(1)",
    lead: "Adapter spolja ima oblik koji program očekuje, a unutra drži terminal. Pitanje prevodi kad ide ka terminalu, odgovor kad se vraća.",
    pro: "Stari poziv je sakriven iza privatnog polja; za isti terminal može da postoji više različitih prevoda", con: "Još jedan tip koji se pravi i raspakuje; sve što još treba od terminala mora da se prosledi",
    article: [
      ["Ideja", `
        <p>Četiri uloge: <code>Payment</code> je oblik koji program želi (<i>Target</i>), <code>Terminal</code> je postojeći tip koji nešto ume (<i>Adaptee</i>), <code>TerminalAdapter</code> ih spaja, a <code>sell</code> je klijent.</p>
        <p>Adapter ne dodaje nikakvo ponašanje. Ne odlučuje ko sme da kupi, ne zapisuje i ne pokušava ponovo. Samo prevodi, pa može da se proveri sa tri testa: jedan iznos, jedan poznat kod, jedan nepoznat.</p>`],
      ["Zašto se greška više ne može ponoviti", `
        <p>Polje <code>terminal</code> nije <code>pub</code>. Kasa, sajt i pretplata dobijaju <code>&amp;mut dyn Payment</code> i nemaju kako da pozovu <code>charge_para</code>. Zaboravljeno množenje nije zabranjeno dogovorom, nego nema gde da se napiše.</p>
        <p>Sa odgovorom je isto. <code>Result</code> nosi upozorenje prevodioca kad se ne iskoristi, a broj <code>i32</code> ne nosi ništa.</p>`],
      ["Zamke", `
        <ul><li><b>Progutan kod.</b> Grana <code>_ =&gt; Err(NoFunds)</code> bi svaku nepoznatu grešku proglasila praznom karticom. Zato postoji <code>Unknown(code)</code>: adapter prevodi ono što zna, a ostalo prenosi.</li>
        <li><b>Adapter koji misli.</b> Čim u njega uđe popust ili pravilo „do 5000 bez PIN-a“, poslovno pravilo je sakriveno na mestu gde ga niko ne traži, i nestaje pri zameni terminala.</li>
        <li><b>Prevod koji gubi.</b> Da terminal radi u dinarima a program u parama, deljenje bi bacilo ostatak. Kod svakog prevoda prvo pitaj da li može i unazad.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>i64::from(dinars)</code> je širenje iz <code>u32</code> koje uvek uspe, i ide <b>pre</b> množenja. Obrnuto, <code>(dinars * 100) as i64</code>, prepunilo bi <code>u32</code> već od 42.949.673 dinara.</p>
        <p>Adapter preuzima vlasništvo nad terminalom. Ako terminal treba i drugima, polje može da bude <code>&amp;mut Terminal</code>, uz životni vek na adapteru. <code>into_inner</code> vraća original, po istom dogovoru kao <code>into_inner</code> kod omotača u standardnoj biblioteci.</p>`],
      ["Složenost", "<p>Jedan poziv više po kupovini i nijedna alokacija: adapter je struktura sa jednim poljem, iste veličine kao terminal.</p>"],
    ],
    frames(input) {
      const steps = run(input), sum = taken(input, steps);
      return [
        { now: -1, done: 0, at: "", hl: ["TerminalAdapter { terminal }"], say: `Terminal se jednom stavi u adapter. Od tada program drži adapter, a terminal je njegovo privatno polje.` },
        ...trip(steps, "Adapter"),
        { now: -1, done: steps.length, at: "end", answer: sum, hl: ["pub struct TerminalAdapter {"], say: `Ukupno je skinuto ${code(din(sum))}.${taken(input, run(input, raw)) !== sum ? ` Rasut prevod je za isti spisak skinuo ${code(din(taken(input, run(input, raw))))}.` : ""} Nov terminal bi tražio nov adapter, a ${code("sell")} bi ostao isti.` },
      ];
    },
    draw(f, input) {
      const steps = run(input), s = steps[f.now], left = f.done ? steps[f.done - 1].left : input.card * 100;
      const m = [
        ...box("c", C2, "sell", { lines: [s ? s.place : "klijent", "zna: Payment"], state: f.at === "ask" ? "active" : f.at === "back" ? "found" : "idle" }),
        ...box("a", A2, "TerminalAdapter", { lines: ["din × 100 = para", "0 je Ok", "51 je Err(NoFunds)"], state: f.at === "in" || f.at === "back" || f.at === "" ? "active" : "idle" }),
        ...box("t", T2, "Terminal", { lines: ["charge_para", din(left)], state: f.at === "in" ? "active" : "idle" }),
        ...wire("w1", C2, A2, { shift: -16, state: f.at === "ask" ? "active" : "idle" }), ...wire("w2", A2, T2, { shift: -16, state: f.at === "in" ? "active" : "idle" }),
        ...wire("b2", T2, A2, { shift: -16, state: f.at === "back" ? "found" : "idle" }), ...wire("b1", A2, C2, { shift: -16, state: f.at === "back" ? "found" : "idle" }),
        mark.text("l1", 221, 34, "dinari", { anchor: "middle", cls: "label", size: 14 }), mark.text("l2", 541, 34, "pare", { anchor: "middle", cls: "label", size: 14 }),
      ];
      if (f.at === "ask" || f.at === "in") m.push(token("q1", 221, 70, s.dinars, { state: f.at === "ask" ? "active" : "seen" }));
      if (f.at === "in") m.push(token("q2", 541, 70, s.para, { state: "active" }));
      if (f.at === "back") m.push(token("r2", 541, 156, s.answer, { state: "found" }), token("r1", 221, 156, s.answer ? "Err" : "Ok", { state: "found" }));
      m.push(...list(input, steps, f.done, f.now, 222));
      if (f.at === "end") m.push(mark.text("tot", W / 2, 314, `ukupno skinuto: ${din(taken(input, steps))} din`, { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- 3. impl na tuđem tipu ----------
  const C3 = { x: 24, y: 82, w: 150, h: 76 }, O3 = { x: 290, y: 40, w: 446, h: 150 }, I3 = { x: 312, y: 82, w: 190, h: 76 }, N3 = { x: 576, y: 82, w: 140, h: 76 };
  const direct = {
    id: "impl", tab: "3. impl na tuđem tipu", name: "impl na tuđem tipu", file: "direct", title: "Naš trait, napisan pravo za tuđ tip", height: 330,
    time: "O(1)", space: "O(1)", best: true,
    lead: "Omotač postoji jer u mnogim jezicima tuđem tipu ne može da se doda interfejs. U Rustu može, dokle god je trait naš. Isti prevod, bez posrednika.",
    pro: "Nema novog tipa, ni pravljenja ni raspakivanja; terminal se prosleđuje kakav jeste", con: "Samo jedan prevod po tipu; ne prolazi kad je i trait tuđ; stara metoda ostaje vidljiva svakome ko drži sam terminal",
    article: [
      ["Ideja", `
        <p>Telo metode <code>pay</code> je isto kao u omotaču, samo što umesto <code>self.terminal</code> piše <code>self</code>. Razlika je gde stoji: <code>impl Payment for Terminal</code> dodaje tipu nov skup metoda, a da se njegov izvorni kod ne dira.</p>
        <p>Knjiga poznaje sličnu podelu: <i>object adapter</i> drži original, a <i>class adapter</i> nasleđivanjem i sam postane oba oblika. Ovo drugo rešenje je po duhu taj drugi, samo bez nasleđivanja.</p>`],
      ["Zašto je prevod i dalje na jednom mestu", `
        <p>Prevodilac dozvoljava najviše jedan <code>impl Payment for Terminal</code> u celom programu. Dakle pravilo „puta 100“ ne samo da je na jednom mestu, nego drugo ni ne može da nastane.</p>
        <p><code>sell</code> i dalje prima <code>&amp;mut dyn Payment</code>, pa u njemu <code>charge_para</code> nije dostupan. Vidljiv je samo tamo gde se drži sam <code>Terminal</code>, na mestu gde se program sklapa.</p>`],
      ["Kad ne prolazi", `
        <p>Pravilo vlasništva (<i>orphan rule</i>) kaže: trait ili tip mora da bude iz tvog paketa. Za tuđ trait na tuđem tipu prevodilac javlja grešku E0117, i tada je omotač jedini put. Omotač je tvoj tip, pa njemu sme svaki trait.</p>
        <p>Za dva različita prevoda istog tipa, recimo terminal čiji je račun u evrima, javlja E0119. I tu pomaže omotač, po jedan za svaki prevod.</p>`],
      ["Detalji u Rustu", `
        <p>Metode iz trait-a se vide samo tamo gde je trait uvezen sa <code>use</code>. Zato dodavanje metode <code>pay</code> ne smeta nikome ko biblioteku koristi po starom.</p>
        <p>Kad bi terminal jednog dana dobio i sopstvenu metodu <code>pay</code>, poziv <code>terminal.pay(…)</code> bi izabrao nju, a ne našu. Kroz <code>&amp;mut dyn Payment</code> se i dalje zove naša, jer tamo izbora nema.</p>`],
      ["Složenost", "<p>Isti broj računskih radnji kao u omotaču, bez sloja između.</p>"],
    ],
    frames(input) {
      const steps = run(input), sum = taken(input, steps);
      return [
        { now: -1, done: 0, at: "", hl: ["impl Payment for Terminal {"], say: `Terminal je i dalje jedan objekat. Dodat mu je još jedan ulaz, ${code("pay")}, a da njihov kod nije otvoren.` },
        ...trip(steps, "Novi ulaz"),
        { now: -1, done: steps.length, at: "end", answer: sum, hl: ["pub fn sell(payment: &mut dyn Payment, place: &str, dinars: u32) -> String {"], say: `Skinuto je ${code(din(sum))}, isto kao kroz omotač, sa jednim tipom manje.` },
        { now: -1, done: steps.length, at: "limit", answer: sum, hl: ["pub trait Payment {"], say: `Granica: drugi ${code("impl Payment for Terminal")}, recimo za račun u evrima, prevodilac odbija. Tada se prelazi na omotače, jedan po prevodu.` },
      ];
    },
    draw(f, input) {
      const steps = run(input), s = steps[f.now], left = f.done ? steps[f.done - 1].left : input.card * 100;
      const m = [
        ...box("c", C3, "sell", { lines: [s ? s.place : "klijent", "zna: Payment"], state: f.at === "ask" ? "active" : f.at === "back" ? "found" : "idle" }),
        mark.cell("o", O3.x, O3.y, O3.w, O3.h, "", { state: "idle" }), mark.text("ol", O3.x + O3.w / 2, 64, `Terminal, stanje ${din(left)}`, { anchor: "middle", size: 14, cls: "strong" }),
        ...box("i", I3, "impl Payment", { lines: ["naš kod", "× 100, kod u Result"], state: f.at === "in" || f.at === "back" || f.at === "" ? "active" : "idle" }),
        ...box("n", N3, "charge_para", { lines: ["njihov kod"], state: f.at === "in" ? "active" : "idle" }),
        ...wire("w1", C3, I3, { shift: -16, state: f.at === "ask" ? "active" : "idle" }), ...wire("b1", I3, C3, { shift: -16, state: f.at === "back" ? "found" : "idle" }),
        ...wire("w2", I3, N3, { shift: -16, state: f.at === "in" ? "active" : "idle" }), ...wire("b2", N3, I3, { shift: -16, state: f.at === "back" ? "found" : "idle" }),
      ];
      if (f.at === "ask" || f.at === "in") m.push(token("q1", 232, 82, s.dinars, { state: f.at === "ask" ? "active" : "seen" }));
      if (f.at === "in") m.push(token("q2", 539, 180 - 10, s.para, { state: "active" }));
      if (f.at === "back") m.push(token("r2", 539, 170, s.answer, { state: "found" }), token("r1", 232, 158, s.answer ? "Err" : "Ok", { state: "found" }));
      if (f.at === "limit") m.push(...box("x", { x: 190, y: 222, w: 380, h: 60 }, "drugi impl Payment for Terminal", { lines: ["E0119: conflicting implementations"], state: "compare" }));
      else m.push(...list(input, steps, f.done, f.now, 222));
      if (f.at === "end" || f.at === "limit") m.push(mark.text("tot", W / 2, 314, `ukupno skinuto: ${din(taken(input, steps))} din`, { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: impl na tuđem tipu",
    verdict: () => `<p>Rasut prevod otpada: jedno zaboravljeno množenje naplati stoti deo iznosa i propusti kupovinu koju je trebalo odbiti. Druga dva su jednako tačna i imaju isti red sa prevodom, pa odlučuje šta je manje. Trait je naš i prevod je jedan, dakle omotač nema posla.</p>
      <ul><li><b>Gde izabrano gubi:</b> čim je i trait tuđ, ili istom tipu trebaju dva prevoda, <code>impl</code> ne može da se napiše. Tada se uzima omotač, uz nekoliko redova više.</li>
      <li><b>Još jedan razlog za omotač:</b> kad terminal drži mnogo delova programa, privatno polje sakriva <code>charge_para</code> od svih, a goli <code>impl</code> ne.</li>
      <li><b>Brzina nije merena.</b> Sva tri rade jedno množenje i jedan poziv terminala.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>rasut prevod</th><th>omotač</th><th>impl na tipu</th></tr></thead><tbody>
        <tr><td>četvrto mesto naplate</td><td>ponovo oba prevoda</td><td>ništa, zove <code>pay</code></td><td>ništa, zove <code>pay</code></td></tr>
        <tr><td>terminal drugog proizvođača</td><td>sve tri funkcije</td><td>nov adapter</td><td>nov <code>impl</code></td></tr>
        <tr><td>nov kod odgovora, 54 (istekla kartica)</td><td>sve tri funkcije</td><td>varijanta i jedna grana, pa grana u <code>sell</code></td><td>isto kao omotač</td></tr>
        <tr><td>isti terminal, račun u evrima</td><td>grananje na tri mesta</td><td>drugi adapter nad istim tipom</td><td>ne može, E0119</td></tr>
        <tr><td>i trait je iz tuđeg paketa</td><td>ne tiče ga se</td><td>može</td><td>ne može, E0117</td></tr>
        <tr><td>test bez terminala</td><td>ne može</td><td>lažan <code>Payment</code></td><td>lažan <code>Payment</code></td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>std::io::Cursor&lt;T&gt;</code> je pravi omotač: bajtovi u memoriji nemaju „trenutno mesto“, a <code>Read</code> i <code>Seek</code> ga traže. <code>Cursor</code> dodaje to mesto i time bajtove prilagođava obliku fajla. Omotač je ovde nužan jer prevod ima svoje stanje.</p>
        <p>Kad stanje ne treba, biblioteka radi kao treće rešenje: <code>impl Write for Vec&lt;u8&gt;</code> i <code>impl Read for &amp;[u8]</code> stoje pravo na tipu. Testovi uz ovu stranicu pokreću sva tri.</p>
        <p>Pazi na naziv: <code>map</code> i <code>filter</code> se u dokumentaciji zovu <i>iterator adapters</i>, ali oblik ne menjaju. Iterator uđe i iterator izađe, pa su po ovoj podeli dekoratori.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Poseban tip za novac.</b> <code>struct Para(i64)</code> bi i rasutom prevodu pomogao da greška ne prođe. Ali <code>charge_para</code> je tuđ i prima običan <code>i64</code>, pa bi tip morao da se raspakuje baš na spornom mestu.</li>
        <li><b>Slobodna funkcija</b> <code>pay(&amp;mut Terminal, u32)</code>. Skuplja prevod na jedno mesto i često je dovoljna. Ne može da zameni terminal lažnim u testu, niti terminalom drugog proizvođača.</li>
        <li><b>Adapter u oba smera.</b> Pominje se u knjizi, a u praksi su to dva adaptera.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 24, y: 24, w: 150, h: 54 }, target: { x: 290, y: 24, w: 190, h: 54 }, adapter: { x: 290, y: 166, w: 190, h: 60 }, adaptee: { x: 570, y: 166, w: 166, h: 60 } };
  const structure = {
    label: "Uloge u obrascu Adapter i veze među njima", height: 250,
    frames: () => [
      { on: ["client", "target"], w: "c", say: "<b>Client</b> zove <code>pay</code> i poznaje samo <b>Target</b>, oblik koji je sam i smislio." },
      { on: ["adaptee"], w: "", say: "<b>Adaptee</b> već ume da naplati, ali drugačijim pozivom. Do njega od klijenta nema strelice, i to je namerno." },
      { on: ["adapter", "target"], w: "i", say: "<b>Adapter</b> implementira Target. Klijent ga zato prima bez ijedne izmene." },
      { on: ["adapter", "adaptee"], w: "h", say: "Unutra drži Adaptee i prevodi pozive. Obe jedinice i oba skupa kodova poznaje samo ova kutija." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle");
      return [
        ...box("client", S.client, "sell", { lines: ["Client"], state: st("client") }), ...box("target", S.target, "trait Payment", { lines: ["Target: pay()"], state: st("target") }),
        ...box("adapter", S.adapter, "TerminalAdapter", { lines: ["Adapter"], state: st("adapter") }), ...box("adaptee", S.adaptee, "Terminal", { lines: ["Adaptee"], state: st("adaptee") }),
        ...wire("c", S.client, S.target, { state: f.w === "c" ? "active" : "idle" }), ...wire("i", S.adapter, S.target, { state: f.w === "i" ? "active" : "ghost" }),
        ...wire("h", S.adapter, S.adaptee, { state: f.w === "h" ? "active" : "idle" }),
        mark.text("in", 398, 126, "implementira", { size: 12 }), mark.text("hn", 525, 186, "drži", { size: 12, anchor: "middle" }),
      ];
    },
  };
  // Pravilo vlasništva: naš ili tuđ trait protiv našeg ili tuđeg tipa.
  const GRID = [["Payment", "Order", "nas"], ["Payment", "Terminal", "nas"], ["Display", "Order", "nas"], ["Display", "Terminal", "ne"]];
  const orphan = {
    label: "Kada je omotač obavezan: čiji je trait, a čiji tip", height: 270,
    frames: () => [
      { upto: 0, say: "Naš trait na našem tipu. Nema šta da se prilagođava, oba dela možemo da menjamo." },
      { upto: 1, say: "Naš trait na tuđem tipu, kao <code>Payment</code> za <code>Terminal</code>. Dozvoljeno je, pa omotač nije nužan." },
      { upto: 2, say: "Tuđ trait na našem tipu, recimo <code>Display</code> iz standardne biblioteke. Dozvoljeno je i to je svakodnevan slučaj." },
      { upto: 3, say: "Tuđ trait na tuđem tipu je greška E0117. Da je dozvoljeno, dva paketa bi mogla da napišu različit <code>impl</code>, pa se ne bi znalo koji važi." },
      { upto: 3, wrap: true, say: "Izlaz je omotač: <code>struct Shown(Terminal)</code> je <b>naš</b> tip, pa se slučaj vraća u levu kolonu." },
    ],
    draw(f) {
      const m = [mark.text("c0", 280, 28, "naš tip", { anchor: "middle", cls: "label", size: 14 }), mark.text("c1", 560, 28, "tuđ tip", { anchor: "middle", cls: "label", size: 14 }),
        mark.text("r0", 24, 78, "naš trait", { cls: "label", size: 14 }), mark.text("r1", 24, 168, "tuđ trait", { cls: "label", size: 14 })];
      GRID.forEach(([t, ty, ok], i) => {
        const r = { x: 160 + (i % 2) * 280, y: 42 + Math.floor(i / 2) * 90, w: 240, h: 64 }, shown = i <= f.upto;
        m.push(...box(`g${i}`, r, `${t} za ${ty}`, { lines: [shown ? (ok === "ne" ? "E0117, ne prevodi se" : "dozvoljeno") : "?"], state: !shown ? "ghost" : ok === "ne" ? "compare" : i === f.upto || (f.wrap && i === 2) ? "found" : "seen" }));
      });
      if (f.wrap) m.push(...wire("w", { x: 440, y: 132, w: 240, h: 64 }, { x: 160, y: 132, w: 240, h: 64 }, { state: "active" }), mark.text("wt", 420, 236, "struct Shown(Terminal)", { anchor: "middle", size: 14, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Adapter", group: "Structural", home: "patterns/index.html", strict: true,
    summary: "Prevodi pozive iz oblika koji program očekuje u oblik koji postojeći tip ima, na jednom mestu.",
    input: {
      fields: [{ id: "card", label: "kartica (din)", size: 6 }, { id: "purchases", label: "kupovine", size: 40 }],
      presets: [
        { label: "Pretplata bez novca", values: { card: "2500", purchases: "kasa 1200, sajt 850, pretplata 600" } },
        { label: "Samo kasa i sajt", values: { card: "3000", purchases: "kasa 1200, sajt 850" } },
        { label: "Odbijena pa manja", values: { card: "1000", purchases: "sajt 1500, kasa 700" } },
        { label: "Pretplata prva", values: { card: "1000", purchases: "pretplata 900, kasa 500, sajt 80" } },
      ],
      parse({ card, purchases }) {
        if (!/^\d{1,5}$/.test(card.trim())) throw new Error("Stanje na kartici je ceo broj od 0 do 99999.");
        const list = purchases.split(",").map((p) => p.trim()).filter(Boolean).map((p) => {
          const [, place, dinars] = /^(\S+)\s+(\d{1,4})$/.exec(p) ?? [];
          if (!PLACES[place]) throw new Error(`„${p}“: piši mesto (${ROWS.join(", ")}) i iznos do 9999.`);
          if (!Number(dinars)) throw new Error("Iznos mora da bude veći od nule.");
          return { place, dinars: Number(dinars) };
        });
        if (!list.length || list.length > 4) throw new Error("Treba od jedne do četiri kupovine.");
        return { card: Number(card), purchases: list };
      },
      random: (rnd) => ({ card: Math.floor(rnd() * 20000), purchases: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => ({ place: ROWS[Math.floor(rnd() * 3)], dinars: 1 + Math.floor(rnd() * 9999) })) }),
      // Rasut prevod pretplatu šalje bez množenja, pa se proverava po tom pravilu.
      valid({ card, purchases }, answer, scene) {
        let sum = 0;
        for (const p of purchases) {
          const para = scene.id === "rasuto" && p.place === "pretplata" ? p.dinars : p.dinars * 100;
          if (sum + para <= card * 100) sum += para;
        }
        return answer === sum;
      },
    },
    scenes: [task, scattered, wrapped, direct],
    compare,
    deep: {
      title: "Adapter, dublje",
      figures: { "Struktura": structure, "Rešenje": orphan },
      article: [
        ["Problem", `
          <p>Dva dela koda rade isti posao, a ne mogu da se spoje, jer su pisani odvojeno. Razlika retko bude samo u imenu metode. Obično je i u jedinici (pare i dinari, sekunde i milisekunde), u tome kako se javlja greška (broj, prazan odgovor, izuzetak) i u redosledu argumenata.</p>
          <p>Svaka takva razlika traži po jedan mali prevod. Dok je prevod uz poziv, ima ga koliko i poziva, i dovoljno je da jedan fali.</p>`],
        ["Rešenje", `
          <p>Oblik poziva odredi onaj ko zove, po svojim potrebama. Za postojeći tip se zatim napiše jedan prevod u taj oblik. Klijent posle toga ne zna ni da prevod postoji.</p>
          <p>U Rustu je prvo pitanje gde prevod sme da stoji. Ako su i trait i tip tuđi, pravilo vlasništva traži omotač. U ostalim slučajevima dovoljan je <code>impl</code> na samom tipu. Na figuri su sva četiri slučaja.</p>`],
        ["Analogija", `
          <p>Sudski tumač. Stranka govori srpski, svedok francuski, a tumač ponavlja rečeno na drugom jeziku, u oba smera. Ne savetuje, ne skraćuje i ne ulepšava. Kad ne razume reč, kaže je onako kako ju je čuo, što je ovde <code>Unknown(code)</code>.</p>`],
        ["Struktura", `
          <ul><li><b>Target</b>: <code>trait Payment</code>, po meri programa, a ne po meri terminala.</li>
          <li><b>Adaptee</b>: <code>Terminal</code>, postojeći i nepromenljiv.</li>
          <li><b>Adapter</b>: <code>TerminalAdapter</code>, ili u kraćem obliku sam blok <code>impl Payment for Terminal</code>.</li>
          <li><b>Client</b>: <code>sell</code>, prima <code>&amp;mut dyn Payment</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Uvodiš tuđu biblioteku i ne želiš da se njeni tipovi i kodovi prošire po programu.</li>
          <li>Isti posao rade dva dobavljača sa različitim pozivima, a program treba da bira između njih.</li>
          <li>Stari deo sistema ostaje još neko vreme, a nov kod već koristi nov oblik.</li></ul>
          <p>Ne primenjuje se kad su obe strane tvoje i menjaju se zajedno: tada promeni jednu od njih. Ne primenjuje se ni kad postoji jedno mesto poziva i neće ih biti više.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši trait kakav bi voleo da biblioteka ima. Ako u njemu piše <code>para</code>, prepisao si njihov oblik umesto svog.</li>
          <li>Popiši razlike: jedinica, znak, redosled, greške, šta se dešava sa nulom.</li>
          <li>Napiši <code>impl</code> na samom tipu. Ako ga prevodilac odbije (E0117 ili E0119), napravi omotač sa privatnim poljem.</li>
          <li>Nepoznate odgovore prenesi dalje, ne svodi ih na poznate.</li>
          <li>Testiraj sa iznosom čiji se prevod lako vidi, i pogledaj stanje <i>u terminalu</i>, a ne samo vraćeni odgovor. Greška sa 6 dinara vraća uspeh.</li>
          <li>Pretraži program za <code>charge_para</code>. Posle uvođenja adaptera sme da ostane jedan poziv.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> množenje sa 100 i značenje koda 51 pišu jednom, a novo mesto naplate ih dobija besplatno.</li>
          <li><b>Za:</b> <code>sell</code> se testira lažnim <code>Payment</code>-om koji samo beleži iznose, bez terminala.</li>
          <li><b>Protiv:</b> ono što terminal ume, a <code>Payment</code> nema (štampanje potvrde, poništavanje), nije dostupno dok se trait ne dopuni.</li>
          <li><b>Protiv:</b> greška u samom prevodu sada pogađa sva mesta odjednom. Zato on ima svoj test.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../decorator/index.html"><b>Decorator</b></a> takođe obmotava, ali zadržava oblik i menja ponašanje. Adapter menja oblik i zadržava ponašanje.</li>
          <li><a href="../proxy/index.html"><b>Proxy</b></a> nudi isti oblik kao original i odlučuje kada ga zvati.</li>
          <li><a href="../facade/index.html"><b>Facade</b></a> smišlja nov, jednostavniji oblik za više delova. Adapter pogađa oblik koji već postoji, i obično ima jedan tip ispod sebe.</li>
          <li><a href="../bridge/index.html"><b>Bridge</b></a> razdvaja dve strane unapred, dok se projektuju. Adapter ih spaja naknadno, kad su već gotove.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/adapter" target="_blank" rel="noopener">Adapter</a>.</p>`],
      ],
    },
  });
})();
