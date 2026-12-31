// Private fields for invariants: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const NAMES = ["Ana", "Ivo", "Mia"];
  const good = ([s, e]) => 0 <= s && s < e && e <= 24;
  const hours = ([s, e]) => e - s;
  const show = ([s, e]) => `${s}-${e}`;
  const sum = (all) => all.reduce((t, x) => t + hours(x), 0);
  const written = (all) => `sati: ${sum(all)}; upisano: ${all.map(show).join(", ")}`;

  // ---------- zajednički crtež ----------
  // Dan od 0 do 24 h. Za svakog radnika gore je smena iz rasporeda, a ispod nje zahtev.
  const X = (h) => 196 + h * 22.5, H = 344;
  /** Smena kao traka. Kad je kraj pre početka, traka ne postoji, pa ostaje strelica unazad. */
  const span = (key, [s, e], y, h, state) => {
    if (e > s) return [mark.cell(key, X(s), y, X(e) - X(s), h, e - s > 1 ? show([s, e]) : "", { size: 13, state })];
    const inset = (v) => Math.min(Math.max(X(v), X(0) + 6), X(24) - 6);
    return s === e ? [mark.cell(key, inset(s) - 4, y, 8, h, "", { state })] : [mark.link(key, inset(s), y + h / 2, inset(e), y + h / 2, { arrow: true, state })];
  };
  const draw = (f, { requests }) => {
    const m = [label("la", 16, 28, "smena")];
    for (const h of [0, 6, 12, 18, 24]) m.push(mark.text(`h${h}`, X(h), 28, `${h} h`, { size: 12, anchor: "middle" }));
    f.cur.forEach((c, i) => {
      const y = 40 + i * 82, on = f.on === i;
      m.push(...box(`n${i}`, { x: 16, y, w: 164, h: 64 }, NAMES[i], { lines: [`${show(c)}, sati: ${hours(c)}`], state: f.look?.[i] ?? (on ? "active" : "idle") }));
      m.push(mark.cell(`d${i}`, X(0), y, X(24) - X(0), 34, "", { state: "dim" }), ...span(`b${i}`, c, y + 3, 28, f.look?.[i] ?? (on ? "active" : "seen")));
      if (i <= (f.shown ?? -1)) {
        m.push(mark.cell(`e${i}`, X(0), y + 38, X(24) - X(0), 26, "", { state: "dim" }), ...span(`r${i}`, requests[i], y + 41, 20, f.ask?.[i] ?? "ghost"));
      }
    });
    if (f.note) m.push(mark.cell("note", 16, 296, 728, 34, f.note[0], { size: 13, state: f.note[1] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pravilo koje ne pripada nijednom polju", height: H,
    lead: "Raspored čuva početak i kraj smene. Radnici u kalendaru povuku smenu na drugo vreme, a na kraju meseca se sabiraju sati za platu.",
    article: [
      ["Šta se tačno traži", `
        <p>Smena je par sati u istom danu, a pravilo glasi: početak je pre kraja, i oba su između 0 i 24. Ispravan zahtev se upisuje. Neispravan se odbija, i tada ostaje smena koja je već bila u rasporedu.</p>
        <p>U poljima gore stoji po jedna smena i po jedan zahtev za svakog radnika, najviše tri.</p>`],
      ["Šta je invarijanta", `
        <p>To je tvrdnja koja važi za <b>svaku</b> vrednost tipa, u svakom trenutku u kome je neko spolja vidi. Ovde: <code>start &lt; end</code>. Na nju se oslanja <code>hours()</code>, koji samo oduzme jedan broj od drugog i ne pita ništa.</p>
        <p>Teškoća je u tome što pravilo govori o <b>dva</b> polja zajedno. Tip <code>i32</code> ga ne nosi, a ni poseban tip „sat u danu“ ne bi pomogao: i 22 i 6 su ispravni sati.</p>`],
      ["Zašto noćna smena", `
        <p>Od 22 do 6 je običan zahtev, i nije greška u kucanju. Ovaj raspored takvu smenu ne ume da zapiše, jer se ona završava sutradan. Zato mora da kaže „ne može“, umesto da je upiše kao nešto drugo.</p>`],
    ],
    frames({ shifts, requests }) {
      const f = [{ cur: shifts, note: [`sati ukupno: ${sum(shifts)}`, "seen"], say: `Raspored pre izmena. Smena: ${code(shifts.length)}, sati ukupno: ${code(sum(shifts))}.` }];
      const cur = [...shifts], ask = [], look = [];
      requests.forEach((r, i) => {
        const ok = good(r);
        ask[i] = ok ? "active" : "compare";
        f.push({ cur: shifts, on: i, shown: i, ask: [...ask], note: [`${NAMES[i]} traži ${show(r)}: ${ok ? "početak je pre kraja" : "početak nije pre kraja"}`, ok ? "active" : "compare"],
          say: ok ? `${NAMES[i]} traži smenu ${code(show(r))}. Početak je pre kraja, pa zahtev treba upisati.` : `${NAMES[i]} traži ${code(show(r))}. I ${code(r[0])} i ${code(r[1])} su ispravni sati u danu. Neispravan je tek <b>par</b>: kraj nije posle početka.` });
        if (ok) { cur[i] = r; look[i] = "found"; } else look[i] = "seen";
      });
      const bad = requests.filter((r) => !good(r)).length;
      f.push({ cur, shown: requests.length - 1, ask: requests.map((r) => (good(r) ? "ghost" : "compare")), look, note: [`očekivano: sati ${sum(cur)}, odbijeno ${bad}`, "found"], say: `Ovako raspored treba da izgleda posle svih zahteva. Ko je odbijen, zadržao je staru smenu.` });
      f.push({ cur, shown: requests.length - 1, ask: requests.map(() => "ghost"), look: cur.map(() => "found"), note: ["pravilo za svaku smenu, u svakom trenutku: start < end", "active"], answer: `sati: ${sum(cur)}, odbijeno: ${bad}`, say: `Zbir je ${code(sum(cur))}, a tačan je samo zato što pravilo važi za <b>svaku</b> smenu. Pitanje je ko u programu pazi da tako i ostane.` });
      return f;
    },
    draw,
  };

  // ---------- 1. javna polja ----------
  const open = {
    id: "javna", tab: "1. Javna polja", name: "Javna polja i new", file: "public_fields", title: "Provera na ulazu, a pored nje otvorena vrata", height: H,
    lead: "<code>new</code> proverava pravilo i smena uvek nastane ispravna. Polja su javna, jer ih treba čitati u kalendaru. Izmena je dodata kasnije.",
    pro: "Najmanje koda; polja se čitaju, menjaju i rastavljaju bez ijedne metode", con: "Pravilo važi samo u trenutku pravljenja; svaki kasniji upis ga može prekršiti bez reči",
    article: [
      ["Šta je razumno, a šta nije", `
        <p>Pravilo je napisano, i to na pravom mestu, u <code>new</code>. Greška nije u njemu, nego u reči <code>pub</code> ispred polja. Ona dozvoljava svakome ko drži <code>&amp;mut Shift</code> da promeni jedan broj a da pravilo ne vidi. <code>reschedule</code> upravo to radi, i u njemu ništa ne izgleda sumnjivo.</p>`],
      ["Zašto se ne vidi", `
        <p>Obrnuta smena ne obara program. <code>hours()</code> vrati <b>negativan</b> broj, i zbir se tiho smanji. Čovek koji gleda platni spisak vidi manje sati svima zajedno, a uzrok je jedan zahtev od pre tri nedelje.</p>
        <p>Da su sati tipa <code>u32</code>, isto oduzimanje bi u razvojnoj verziji izazvalo paniku, a u izdanju sa podrazumevanim podešavanjem dalo ogroman broj. O tome je strana <a href="../explicit_overflow/index.html">Explicit overflow</a>.</p>`],
      ["Provera u reschedule nije lek", `
        <p>Može da se doda <code>if start &lt; end</code> baš tu. Sledeća funkcija koja piše u polje opet mora da se seti, a prevodilac nema šta da joj kaže. Uz javna polja mesto za proveru je <b>svaki upis</b>, u celom programu i u svakom programu koji koristi ovaj paket.</p>`],
      ["Kada su javna polja baš dobra", `
        <p>Kad pravila nema. Tačka sa <code>x</code> i <code>y</code>, boja, podešavanja sa nezavisnim poljima: svaka kombinacija je ispravna, pa nema šta da se čuva. Tada bi metode za čitanje bile samo dodatno kucanje.</p>`],
    ],
    frames({ shifts, requests }) {
      const cur = [...shifts], look = [], f = [{ cur: shifts, note: ["new je proverio svaku smenu", "found"], hl: ["ok.then_some(Shift { start, end })"], say: `Sve smene su prošle kroz ${code("new")}, pa u ovom trenutku pravilo važi.` }];
      requests.forEach((r, i) => {
        cur[i] = r;
        const ok = good(r); look[i] = ok ? "seen" : "compare";
        f.push({ cur: [...cur], on: i, shown: i, look: look.map((x, k) => (k === i && ok ? "active" : x)), note: [`shift.start = ${r[0]}; shift.end = ${r[1]};`, ok ? "active" : "compare"], hl: ["shift.start = start;", "shift.end = end;"],
          say: ok ? `${NAMES[i]}: oba broja su upisana pravo u polja. Ispravno je, ali to niko nije proverio.` : `${NAMES[i]}: ista dva reda upišu ${code(show(r))}. ${r[0] === r[1] ? "Od trake je ostala crta, smena bez ijednog sata." : "Na slici više nema trake, nego strelica unazad, ka kraju koji je pre početka."} ${code("new")} nije ni pozvan.` });
      });
      const bad = requests.map((r, i) => [r, i]).filter(([r]) => !good(r));
      f.push({ cur: [...cur], shown: requests.length - 1, look: requests.map((r) => (good(r) ? "found" : "compare")), note: [`sati: ${requests.map(hours).join(" + ").replaceAll("+ -", "- ")} = ${sum(cur)}`, bad.length ? "compare" : "found"], hl: ["shifts.iter().map(|s| s.hours()).sum()"], answer: written(cur),
        say: bad.length ? `Zbir je ${code(sum(cur))}, a ispravno bi bilo ${code(sum(shifts.map((s, i) => (good(requests[i]) ? requests[i] : s))))}. ${bad.some(([r]) => hours(r) < 0) ? "Smena sa negativnim brojem sati oduzela je od ostalih" : "Smena od nula sati je ostala u rasporedu"}, a program nije prijavio ništa.` : `Zbir je tačan, jer su svi zahtevi slučajno bili ispravni.` });
      return f;
    },
    draw,
  };

  // ---------- 2. metoda po polju ----------
  const setters = {
    id: "metode", tab: "2. Metoda po polju", name: "set_start i set_end", file: "setters", title: "Pravilo važi, a ispravan zahtev ne prolazi", height: H,
    lead: "Polja su privatna, a za svako postoji metoda koja proveri pravilo. Obrnuta smena više ne može da nastane. Ali izmena je sada u dva koraka.",
    pro: "Neispravna smena ne može da nastane ni iz jedne funkcije van modula", con: "Između dva poziva pravilo mora da važi, pa ishod zavisi od redosleda, a neuspeh može da ostane na pola",
    article: [
      ["Šta je dobijeno", `
        <p>Upis u polje van modula <code>shift</code> se ne prevodi. Ostaju samo metode, a svaka prolazi kroz <code>new</code>. Test isproba svaku smenu sa svakim zahtevom, i <code>hours()</code> je uvek bar 1.</p>`],
      ["Zašto odbija ispravan zahtev", `
        <p>Smena je <code>8-14</code>, a traži se <code>16-23</code>. Prvo stiže <code>set_start(16)</code>, a kraj je još 14. Međukorak <code>16-14</code> krši pravilo i metoda ga s pravom odbija. Ona ne zna da bi sledeći poziv sve popravio.</p>
        <p>Obrnut red, prvo kraj pa početak, reši ovaj zahtev, a pokvari pomeranje <b>unazad</b>: iz <code>16-23</code> u <code>8-14</code>. Nijedan stalan redosled nije dobar za oba smera, i to potvrđuje test <code>other_order_fails_the_other_way</code>.</p>`],
      ["Zašto ostane na pola", `
        <p>Zahtev <code>22-6</code> za smenu <code>14-23</code> prođe prvi korak, jer je <code>22-23</code> ispravno. Drugi se odbije. Funkcija vrati <code>Err</code>, a u rasporedu ostane smena od jednog sata koju niko nije tražio. Pravilo je sve vreme važilo, pa ga nijedna provera ne hvata.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad polja nisu povezana. Metoda <code>set_name</code> koja odbija prazno ime ne zavisi ni od čega drugog, pa nema ni pogrešnog redosleda ni polovične izmene.</p>`],
    ],
    frames({ shifts, requests }) {
      const cur = [...shifts], look = [], ask = [], f = [{ cur: shifts, note: ["shift.start = 10 van modula: E0616", "active"], hl: ["mod shift {"], say: `Polja nemaju ${code("pub")}, pa ih van modula ${code("shift")} niko ne može promeniti. Ostaju ${code("set_start")} i ${code("set_end")}.` }];
      const refused = [], half = [];
      requests.forEach(([s, e], i) => {
        const before = cur[i], first = good([s, before[1]]);
        const step = (o) => f.push({ cur: [...cur], on: i, shown: i, look: [...look], ask: [...ask], ...o });
        ask[i] = "ghost";
        if (!first) {
          look[i] = "compare"; ask[i] = "compare"; refused.push(i);
          step({ note: [`set_start(${s}): bilo bi ${s}-${before[1]}, Err(BadShift)`, "compare"], hl: ["shift.set_start(start)?;"], say: `${NAMES[i]} traži ${code(show([s, e]))}. Kraj je još ${code(before[1])}, pa bi posle prvog koraka pisalo ${code(show([s, before[1]]))}. Odbijeno. ${good([s, e]) ? "A <b>ceo zahtev je bio ispravan</b>." : "Zahtev i ne valja, pa je ishod slučajno dobar."}` });
          return;
        }
        cur[i] = [s, before[1]]; look[i] = "active";
        step({ note: [`set_start(${s}): sada je ${show(cur[i])}`, "active"], hl: ["shift.set_start(start)?;"], say: `${NAMES[i]}: nov početak se slaže sa starim krajem. U rasporedu je na trenutak ${code(show(cur[i]))}, smena koju niko nije tražio.` });
        if (good([s, e])) {
          cur[i] = [s, e]; look[i] = "found";
          step({ note: [`set_end(${e}): sada je ${show(cur[i])}`, "found"], hl: ["shift.set_end(end)"], say: `Drugi korak dovrši posao: ${code(show(cur[i]))}.` });
        } else {
          look[i] = "compare"; ask[i] = "compare"; refused.push(i); if (show(cur[i]) !== show(before)) half.push(i);
          step({ note: [`set_end(${e}): bilo bi ${s}-${e}, Err(BadShift)`, "compare"], hl: ["shift.set_end(end)"], say: `Drugi korak je odbijen, kako i treba. ${show(cur[i]) !== show(before) ? `Ali prvi je <b>već upisan</b>: umesto stare smene ${code(show(before))} ostaje ${code(show(cur[i]))}.` : "Početak je isti kao pre, pa se smena nije promenila."}` });
        }
      });
      const want = shifts.map((x, i) => (good(requests[i]) ? requests[i] : x)), wrong = want.map((w, i) => show(w) !== show(cur[i]));
      f.push({ cur: [...cur], shown: requests.length - 1, ask: requests.map(() => "ghost"), look: wrong.map((w) => (w ? "compare" : "found")), note: [`sati: ${sum(cur)}, a treba ${sum(want)}`, wrong.some(Boolean) ? "compare" : "found"], hl: ["shifts.iter().map(|s| s.hours()).sum()"], answer: written(cur),
        say: wrong.some(Boolean) ? `Nijedna smena ne krši pravilo, a raspored ipak nije onaj koji treba. Pogrešnih smena: ${code(wrong.filter(Boolean).length)}. ${half.length ? "Pravilo čuva ispravnost vrednosti, a ne i to da je izmena cela." : "Ispravan zahtev je odbijen zbog međukoraka."}` : `Ovog puta je sve na mestu, jer nijedan međukorak nije smetao.` });
      return f;
    },
    draw,
  };

  // ---------- 3. cela vrednost ----------
  const whole = {
    id: "cela", tab: "3. Jedna metoda", name: "Privatna polja i move_to", file: "whole_value", title: "Dva broja koja zajedno znače nešto menjaju se zajedno", height: H, best: true,
    lead: "Polja su i dalje privatna, a metode opisuju ono što se smeni dešava: nastane, ili se pomeri. <code>move_to</code> primi oba broja i proveri ih kao par.",
    pro: "Pravilo je napisano jednom, a svaki zahtev prođe ceo ili ne promeni ništa", con: "Svako čitanje polja traži metodu, a rastavljanje obrascem i dva &mut na polja otpadaju",
    article: [
      ["Ideja", `
        <p>Metode ne prate polja nego <b>zahteve</b>. Niko ne traži „promeni početak“, nego „pomeri smenu“. Kad metoda ima baš taj oblik, međukorak ne postoji, pa ni pitanje šta u njemu važi.</p>`],
      ["Zašto ne može na pola", `
        <p>U redu <code>*self = Shift::new(start, end)?</code> desna strana se računa pre upisa. Ako <code>new</code> vrati <code>Err</code>, <code>?</code> izađe iz metode, a u <code>*self</code> nije dirnuto ništa. Test isproba svih 300 smena sa svim parovima brojeva od -1 do 25: posle odbijanja je smena uvek jednaka onoj pre poziva.</p>`],
      ["Šta tačno prevodilac brani", `
        <ul><li><code>shift.end = 6</code>, pa i samo čitanje <code>shift.end</code>: <b>E0616</b>, <i>field <code>end</code> of struct <code>Shift</code> is private</i>.</li>
        <li><code>Shift { start: 22, end: 6 }</code>: <b>E0451</b>, <i>fields <code>start</code> and <code>end</code> of struct <code>Shift</code> are private</i>. Isti kod dobijaju i <code>Shift { end: 6, ..day }</code> i <code>let Shift { start, .. } = shift</code>.</li></ul>
        <p>Svih pet slučajeva su doktestovi, sa proverom koda greške.</p>`],
      ["Privatno je za modul, ne za tip", `
        <p>Granica je reč <code>mod</code>, a ne <code>struct</code> ni <code>impl</code>. Svaka funkcija u istom modulu, i u njegovim podmodulima, sme da piše u polje. Zato je <code>Shift</code> u svom malom modulu, a <code>reschedule</code> i <code>total</code> su van njega. Da su sve troje zajedno u jednom velikom fajlu, reč <code>pub</code> ispred polja ne bi ništa menjala za kod iz tog fajla. Slika je u tabu „Dublje“.</p>`],
      ["Rupe koje ostanu", `
        <ul><li><b><code>#[derive(Default)]</code></b> napravi <code>0-0</code>, smenu koju <code>new</code> odbija.</li>
        <li><b><code>fn end_mut(&amp;mut self) -&gt; &amp;mut i32</code></b> je isto što i <code>pub</code>, samo duže.</li>
        <li><b><code>#[derive(Deserialize)]</code></b> iz paketa serde puni polja pravo iz fajla. Atribut <a href="https://serde.rs/container-attrs.html#try_from" target="_blank" rel="noopener"><code>#[serde(try_from = "…")]</code></a> ga usmeri kroz proveru. Paket nije pokretan ovde.</li></ul>
        <p>Prve dve su u testu <code>ways_around_new</code>.</p>`],
    ],
    frames({ shifts, requests }) {
      const cur = [...shifts], look = [], ask = [];
      const f = [
        { cur: shifts, note: ["shift.end = 6;   E0616: field `end` of struct `Shift` is private", "compare"], hl: ["mod shift {"], say: `Upis u polje, kao u prvom rešenju, van modula se <b>ne prevodi</b>. Program sa tim redom ne nastane.` },
        { cur: shifts, note: ["Shift { start: 22, end: 6 }   E0451: fields `start` and `end` are private", "compare"], hl: ["Ok(Shift { start, end })"], say: `Ni nova smena se ne može sastaviti ručno. Zapis ${code("Shift { … }")} radi samo u modulu, a tamo ga ima jednom, iza provere.` },
      ];
      requests.forEach((r, i) => {
        const ok = good(r);
        if (ok) cur[i] = r;
        look[i] = ok ? "found" : "seen"; ask[i] = ok ? "ghost" : "compare";
        f.push({ cur: [...cur], on: i, shown: i, look: look.map((x, k) => (k === i && ok ? "active" : x)), ask: [...ask], note: [`move_to(${r[0]}, ${r[1]}): ${ok ? "Ok(())" : `Err(BadShift), ostaje ${show(cur[i])}`}`, ok ? "active" : "compare"], hl: ok ? ["*self = Shift::new(start, end)?;"] : ["Err(BadShift)", "*self = Shift::new(start, end)?;"],
          say: ok ? `${NAMES[i]}: par ${code(show(r))} se proverava kao celina i upisuje odjednom.${good([r[0], shifts[i][1]]) ? "" : ` Da je početak menjan sam, smetao bi stari kraj ${code(shifts[i][1])}.`}` : `${NAMES[i]}: ${code("new")} odbija ${code(show(r))}, i ${code("?")} izlazi pre upisa. Ostaje cela stara smena, a ko je tražio dobija ${code("Err")}.` });
      });
      f.push({ cur: [...cur], shown: requests.length - 1, ask: requests.map(() => "ghost"), look: cur.map(() => "found"), note: [`sati: ${cur.map(hours).join(" + ")} = ${sum(cur)}`, "found"], hl: ["shifts.iter().map(|s| s.hours()).sum()"], answer: written(cur), say: `Zbir je ${code(sum(cur))}. ${code("hours()")} samo oduzima i ništa ne proverava, a sme to, jer smena sa krajem pre početka ne postoji nigde u programu.` });
      return f;
    },
    draw,
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: privatna polja i move_to",
    verdict: () => `<p>Javna polja čuvaju pravilo samo pri pravljenju. Metoda po polju ga čuva uvek, ali izmenu deli na dva koraka, pa odbija ispravne zahteve i ostavlja polovične. Jedna metoda za celu izmenu nema nijednu od te dve mane.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad pravila nema. Za <code>struct Point { pub x, pub y }</code> bi <code>new</code>, <code>x()</code> i <code>y()</code> bili samo kod koji treba pročitati.</li>
      <li><b>Kad treba menjati dva polja odjednom.</b> <code>swap(&amp;mut p.x, &amp;mut p.y)</code> prolazi. Preko metoda <code>x_mut()</code> i <code>y_mut()</code> je E0499, jer svaka pozajmi celu vrednost.</li>
      <li><b>U količini koda.</b> Modul, tip greške i metode za čitanje, umesto dve reči <code>pub</code>. Za smenu koja živi u jednoj funkciji od dvadeset redova to ne vredi.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta koje rešenje dopušta", `
        <table><thead><tr><th>pitanje</th><th>javna polja</th><th>metoda po polju</th><th>jedna metoda</th></tr></thead><tbody>
        <tr><td>smena sa krajem pre početka</td><td><b>da</b></td><td>ne</td><td>ne</td></tr>
        <tr><td>ispravan zahtev odbijen</td><td>ne</td><td><b>da</b></td><td>ne</td></tr>
        <tr><td>odbijen zahtev, a smena promenjena</td><td>ništa se ne odbija</td><td><b>da</b></td><td>ne</td></tr></tbody></table>
        <p>Desne dve kolone proverava test <code>every_shift_and_every_request</code>, na svim smenama i svim zahtevima.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>javna polja</th><th>metoda po polju</th><th>jedna metoda</th></tr></thead><tbody>
        <tr><td>smena traje najviše 12 sati</td><td><code>new</code>, i svaki upis u polje</td><td>samo <code>new</code>, ali međukoraka koji smetaju ima više</td><td>samo <code>new</code></td></tr>
        <tr><td>čuvati početak i trajanje umesto kraja</td><td>svaki red koji pominje <code>end</code></td><td>samo modul</td><td>samo modul; <code>end()</code> računa zbir</td></tr>
        <tr><td>noćna smena, do 6 sutradan</td><td>svaki red koji oduzima</td><td>samo modul</td><td>samo modul</td></tr>
        <tr><td>produžiti smenu za jedan sat</td><td><code>shift.end += 1</code>, pa može i do 25</td><td><code>set_end</code>, a trenutni kraj nema ko da kaže</td><td>nova metoda <code>extend(hours)</code></td></tr>
        <tr><td>ispis početka i kraja u kalendaru</td><td>ništa</td><td>dve metode za čitanje</td><td>već postoje</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><a href="https://doc.rust-lang.org/std/ops/struct.Range.html" target="_blank" rel="noopener"><code>Range</code></a></b>, zapis <code>5..9</code>, ima javna polja <code>start</code> i <code>end</code>. Nije propust: <code>5..3</code> je dozvoljena vrednost i znači prazan opseg. Pravila nema, pa nema ni šta da se krije.</li>
        <li><b><a href="https://doc.rust-lang.org/std/ops/struct.RangeInclusive.html" target="_blank" rel="noopener"><code>RangeInclusive</code></a></b>, zapis <code>5..=9</code>, ima metode <code>start()</code> i <code>end()</code>, a polja su privatna.</li>
        <li><b><a href="https://doc.rust-lang.org/std/alloc/struct.Layout.html" target="_blank" rel="noopener"><code>Layout</code></a></b>: <code>from_size_align(24, 3)</code> vrati grešku, jer poravnanje mora da bude stepen dvojke.</li></ul>
        <p>Smernice za Rust biblioteke imaju pravilo <a href="https://rust-lang.github.io/api-guidelines/future-proofing.html#structs-have-private-fields-c-struct-private" target="_blank" rel="noopener">C-STRUCT-PRIVATE</a>: javno polje zaključava način zapisa i oduzima tipu mogućnost da išta proveri. Ista strana kaže i kad su javna polja na mestu, za pasivne podatke bez pravila.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>debug_assert!(start &lt; end)</code> u <code>hours()</code>.</b> Pronađe kršenje, ali kasno i samo u razvojnoj verziji. Uz privatna polja je koristan kao provera samog modula.</li>
        <li><b>Drugi zapis: početak i trajanje.</b> Sa <code>len: NonZeroU8</code> obrnuta smena ne može ni da se zapiše. Ostaje gornja granica, 24 h, pa privatna polja i dalje trebaju.</li>
        <li><b><code>#[non_exhaustive]</code></b> spreči pravljenje iz drugog paketa, ali ne i upis u javno polje. Šta radi, piše na strani <a href="../non_exhaustive/index.html">#[non_exhaustive]</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const doors = {
    label: "Modul, polja i ulazi", height: 292,
    frames: () => [
      { on: 0, say: "U modulu su dva polja i pravilo koje ih vezuje. Ništa od toga se spolja ne vidi." },
      { on: 1, say: "<code>new</code> je jedini ulaz za nove vrednosti, i u njemu stoji provera." },
      { on: 2, say: "<code>move_to</code> menja postojeću vrednost, a proveru ne ponavlja: ide kroz <code>new</code>." },
      { on: 3, say: "<code>start()</code>, <code>end()</code> i <code>hours()</code> samo čitaju. Vraćaju broj, a ne pogled za izmenu, pa preko njih ne može da se piše." },
      { on: 4, say: "Upis mimo ulaza staje na granici modula. Da bi se proverilo da pravilo važi, dovoljno je pročitati <b>ovaj modul</b>, a ne ceo program." },
    ],
    draw(f) {
      const D = [["new(start, end)", "proverava"], ["move_to(start, end)", "ide kroz new"], ["start(), end(), hours()", "samo čitaju"]];
      const m = [label("lo", 16, 26, "ostatak programa"), label("lm", 310, 26, "mod shift"), mark.cell("mod", 300, 36, 444, 244, "", { state: "dim" })];
      m.push(...box("fields", { x: 556, y: 86, w: 176, h: 92 }, "start, end", { lines: ["pravilo: start < end"], state: f.on === 0 ? "active" : f.on === 4 ? "found" : "seen" }));
      D.forEach(([t, l], i) => {
        if (f.on <= i) return;
        const y = 48 + i * 58, state = f.on === i + 1 ? "active" : "seen";
        m.push(...box(`d${i}`, { x: 312, y, w: 206, h: 50 }, t, { size: 13, lines: [l], state }), mark.link(`o${i}`, 230, y + 25, 309, y + 25, { arrow: true, state }));
        m.push(...diagram.wire(`f${i}`, { x: 312, y, w: 206, h: 50 }, { x: 556, y: 86, w: 176, h: 92 }, { state: i === 2 ? "ghost" : state }));
      });
      m.push(mark.cell("out", 16, 48, 211, 166, "reschedule, total", { size: 14, state: "idle" }));
      if (f.on === 4) m.push(mark.cell("bad", 16, 232, 211, 38, "shift.end = 6", { size: 14, state: "compare" }), mark.link("stop", 230, 251, 296, 251, { arrow: true, state: "compare" }), mark.text("stopt", 316, 256, "E0616: polje je privatno", { size: 14 }));
      return m;
    },
  };
  const WHO = [
    ["metoda tipa Shift", ["da", "da", "da"], "Metode samog tipa smeju sve. Zato pravilo mora da važi posle svake od njih, i to proverava onaj ko modul piše."],
    ["druga funkcija, isti modul", ["da", "da", "da"], "Obična funkcija koja nema veze sa tipom, a napisana je u istom modulu. I ona sme da upiše <code>end = 6</code>. Zato modul treba da bude mali."],
    ["podmodul, shift::night", ["da", "da", "da"], "Podmodul vidi privatne stvari svih modula iznad sebe. Tu spada i <code>mod tests</code>, pa test može da napravi smenu koja inače ne postoji."],
    ["susedni modul, payroll", ["E0616", "da", "da"], "Prvi red u kome privatnost nešto znači. <code>pub(crate)</code> ovde već pušta: pravilo tada čuva ceo paket, a ne jedan modul."],
    ["roditelj, crate", ["E0616", "da", "da"], "Obrnuto ne važi: modul iznad ne vidi privatna polja iz svog podmodula. Zato je dovoljno da se <code>Shift</code> uvije u <code>mod shift</code> u istom fajlu."],
    ["drugi paket", ["E0616", "E0616", "da"], "Korisnik biblioteke. Kod njega <code>pub</code> polje više ne može ni da se povuče a da se njegov program ne pokvari."],
  ];
  const scope = {
    label: "Ko sme da upiše u polje", height: 306,
    frames: () => WHO.map(([, , say], i) => ({ i, say })),
    draw({ i }) {
      const COL = ["end", "pub(crate) end", "pub end"], CX = (k) => 284 + k * 156;
      const m = [label("lw", 16, 28, "ko piše shift.end = 6")];
      COL.forEach((t, k) => m.push(mark.text(`c${k}`, CX(k) + 74, 28, t, { size: 14, anchor: "middle", cls: "strong" })));
      WHO.forEach(([t, cells], r) => {
        const y = 42 + r * 43;
        m.push(mark.cell(`w${r}`, 16, y, 256, 36, t, { size: 14, state: r === i ? "active" : "idle" }));
        cells.forEach((c, k) => m.push(mark.cell(`x${r}_${k}`, CX(k), y, 148, 36, r <= i ? (c === "da" ? "prolazi" : c) : "", { size: 14, state: r > i ? "idle" : c !== "da" ? "found" : r === 0 ? "seen" : "compare" })));
      });
      return m;
    },
  };

  const HOUR = (t) => { if (!/^\d{1,2}$/.test(t) || Number(t) > 24) throw new Error(`„${t}“: sat je ceo broj od 0 do 24.`); return Number(t); };
  const pairs = (text, what) => {
    const all = text.split(";").map((p) => {
      const parts = p.trim().split("-").map((x) => x.trim());
      if (parts.length !== 2) throw new Error(`${what}: „${p.trim()}“ treba da bude oblika 8-16.`);
      return parts.map(HOUR);
    });
    if (all.length > 3) throw new Error(`${what}: za prikaz najviše tri, odvojeno sa ;`);
    return all;
  };
  LC.start({
    title: "Private fields for invariants", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Pravilo koje vezuje dva polja važi samo ako u njih niko spolja ne može da upiše, a izmena menja oba odjednom.",
    input: {
      fields: [{ id: "shifts", label: "smene", size: 24 }, { id: "requests", label: "zahtevi", size: 24 }],
      presets: [
        { label: "Tri zahteva", values: { shifts: "8-16; 8-14; 14-23", requests: "10-18; 16-23; 22-6" } },
        { label: "Samo noćna", values: { shifts: "14-23", requests: "22-6" } },
        { label: "Pomeranje unazad", values: { shifts: "16-23; 12-20", requests: "8-14; 6-10" } },
        { label: "Isti početak i kraj", values: { shifts: "8-16; 9-17", requests: "12-12; 10-9" } },
        { label: "Sve je ispravno", values: { shifts: "8-16; 9-17; 12-20", requests: "9-17; 8-16; 14-22" } },
      ],
      parse({ shifts, requests }) {
        const a = pairs(shifts, "Smene"), b = pairs(requests, "Zahtevi");
        if (a.length !== b.length) throw new Error("Za svaku smenu treba po jedan zahtev.");
        for (const x of a) if (!good(x)) throw new Error(`Smena ${show(x)}: početak mora da bude pre kraja.`);
        return { shifts: a, requests: b };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 3), hour = () => Math.floor(rnd() * 25);
        const shift = () => { const s = Math.floor(rnd() * 24); return [s, s + 1 + Math.floor(rnd() * (24 - s))]; };
        return { shifts: Array.from({ length: n }, shift), requests: Array.from({ length: n }, () => [hour(), hour()]) };
      },
      // Napisano bez scena: konačna smena svakog radnika po pravilu tog rešenja.
      valid({ shifts, requests }, answer, { id }) {
        const last = shifts.map(([s, e], i) => {
          const [a, b] = requests[i];
          if (id === "javna") return [a, b];
          if (id === "metode") return a >= e ? [s, e] : a >= b ? [a, e] : [a, b];
          return a < b ? [a, b] : [s, e];
        });
        let total = 0;
        for (const [s, e] of last) total += e - s;
        if (id === "zadatak") return answer === `sati: ${total}, odbijeno: ${requests.filter(([a, b]) => a >= b).length}`;
        return answer === `sati: ${total}; upisano: ${last.map((x) => x.join("-")).join(", ")}`;
      },
    },
    scenes: [task, open, setters, whole],
    compare,
    deep: {
      figures: { Struktura: doors, Rešenje: scope },
      article: [
        ["Problem", `
          <p>Mnogi tipovi imaju pravilo koje se iz tipova polja ne vidi: početak pre kraja, zbir stavki jednak ukupnom iznosu, spisak uvek uređen. Kod koji takvu vrednost koristi oslanja se na pravilo, a kod koji je menja može da ga i ne zna. Dok su polja javna, između njih ne stoji ništa.</p>`],
        ["Rešenje", `
          <p>Skrati spisak mesta koja <b>mogu</b> da prekrše pravilo. Uz privatna polja to je jedan modul, i ta granica se čita iz tabele ispod.</p>`],
        ["Analogija", `
          <p>Kasa u prodavnici. Novac u fioku ne stavlja kupac, nego prodavac, i svaki put otkuca račun. Zato se na kraju dana fioka i traka slažu. Kad bi fioka stajala otvorena na pultu, slagale bi se samo dok su svi pažljivi.</p>`],
        ["Struktura", `
          <p>Modul drži polja i pravilo, a napolje pušta nekoliko metoda. Svaka koja piše prolazi kroz istu proveru.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Dva ili više polja važe samo zajedno.</li>
          <li>Neka metoda se oslanja na pravilo a ne proverava ga: oduzima, deli, čita po indeksu.</li>
          <li>Paket koriste drugi, a način zapisa će se možda menjati.</li>
          <li><b>Ne:</b> kad je svaka kombinacija vrednosti ispravna, ili kad tip služi samo da prenese podatke iz funkcije u funkciju.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Napiši pravilo jednom rečenicom, u komentaru iznad tipa.</li>
          <li>Stavi tip u svoj modul, i u njemu ostavi samo ono što mora da vidi polja.</li>
          <li>Napiši <code>new</code> koji vraća <code>Result</code> ili <code>Option</code>.</li>
          <li>Za čitanje dodaj metode sa imenom polja, bez <code>get_</code>. Za male brojeve vraćaj vrednost, a za tekst <code>&amp;str</code>.</li>
          <li>Za izmenu dodaj metodu po <b>događaju</b>, a ne po polju. Neka napravi novu vrednost kroz <code>new</code>, pa je tek onda upiše.</li>
          <li>Proveri izvedene trait-ove: <code>Default</code> i <code>Deserialize</code> prave vrednost mimo <code>new</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> da bi se poverovalo u <code>start &lt; end</code>, čita se samo modul <code>shift</code>.</li>
          <li><b>Za:</b> zapis može da se promeni, na primer u početak i trajanje, a da pozivaoci ostanu isti.</li>
          <li><b>Protiv:</b> spolja nema ni <code>let Shift { start, end } = shift</code> ni <code>Shift { end, ..shift }</code>.</li>
          <li><b>Protiv:</b> metoda koja vraća <code>&amp;mut</code> pozajmi ceo tip, a ne jedno polje.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: isti oklop, ali za ulaz. Tamo tip pamti da je provera urađena; ovde se pitanje postavlja kad se vrednost kasnije <i>menja</i>.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a>: jedno polje, i razlika između dve vrste broja, bez pravila o vrednosti.</li>
          <li><a href="../enum_state/index.html"><b>Enum state instead of flags</b></a>: kad pravilo može da se prebaci u oblik tipa, privatnost za njega više ne treba.</li>
          <li><a href="../enum_not_bool/index.html"><b>Enum instead of bool arguments</b></a>: zamenjeni argumenti u pozivu, slučaj koji privatna polja ne hvataju uvek.</li>
          <li><a href="../split_borrows/index.html"><b>Split borrows</b></a>: šta raditi kad metode za izmenu zaključaju ceo tip.</li><li><a href="../capability_token/index.html"><b>Capability token</b></a>: privatno polje kao dokaz da je provera prošla.</li><li><a href="../from_iterator/index.html"><b>FromIterator and Extend for your own type</b></a>: kako pravilo zbirke ostaje na snazi i kad članovi stižu odjednom, kroz <code>collect</code> i <code>extend</code></li><li><a href="../error_kind/index.html"><b>Opaque error with kind()</b></a>: skrivena polja kod greške: napolje ide samo vrsta, a uzrok sme da se menja.</li><li><a href="../public_api/index.html"><b>Re-export the public API</b></a>: ista granica, modul, ovde za adrese umesto za vrednosti.</li><li><a href="../model_tests/index.html"><b>Test against a simple model</b></a>: test spolja ne vidi polja, pa pokvareno pravilo nađe tek kad neki kasniji odgovor bude pogrešan.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/visibility-and-privacy.html" target="_blank" rel="noopener">Visibility and privacy</a>, <a href="https://doc.rust-lang.org/error_codes/E0616.html" target="_blank" rel="noopener">E0616</a>, <a href="https://doc.rust-lang.org/error_codes/E0451.html" target="_blank" rel="noopener">E0451</a> i <a href="https://rust-lang.github.io/api-guidelines/future-proofing.html" target="_blank" rel="noopener">API Guidelines: Future proofing</a>.</p>`],
      ],
    },
  });
})();
