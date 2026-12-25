// Expand and contract migration: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const TOTAL = 8;

  // ---------- isti račun kao u src/ ----------
  const V = {
    stari: { name: "stari", writes: ["phone"], reads: "phone" }, novi: { name: "novi", writes: ["contact"], reads: "contact" },
    V1: { name: "V1", writes: ["phone"], reads: "phone" }, V2: { name: "V2", writes: ["phone", "contact"], reads: "phone" },
    V3: { name: "V3", writes: ["phone", "contact"], reads: "contact" }, V4: { name: "V4", writes: ["contact"], reads: "contact" },
  };
  const requestAt = (input, i) => input.requests[i % input.requests.length];
  const chip = (input, r) => `${input.customers[r.who].name}${r.value == null ? "?" : `=${r.value}`}`;
  const table = (input, values) => input.customers.map((c, i) => `${c.name} ${values[i]}`).join(", ");
  /**
   * Izvrši plan. Korak je { servers, act(cols), closed, title, say, hl, requests }; posle njega stiže `requests` zahteva,
   * naizmenično na server 1 i server 2. Svaki korak i svaki zahtev je jedan kadar.
   */
  function play(input, plan, hl, intro) {
    let cols = { phone: input.customers.map((c) => c.value) }, at = 0, closed = false, servers = plan.first;
    const status = [], f = [], known = input.customers.map((c) => c.value), names = (list) => list.map((n) => code(n)).join(" i ");
    const snap = (o) => f.push({ cols: Object.fromEntries(Object.entries(cols).map(([k, v]) => [k, [...v]])), status: [...status], servers, closed, title: "", ...o });
    const serve = (title) => {
      const i = at++, r = requestAt(input, i), s = i % 2, v = V[servers[s]], who = input.customers[r.who].name, touched = r.value == null ? [v.reads] : v.writes, missing = touched.find((c) => !cols[c]);
      const server = `Server ${s + 1} (${v.name === "stari" ? "staro izdanje" : v.name === "novi" ? "novo izdanje" : `izdanje ${code(v.name)}`})`, what = r.value == null ? `čita broj za kupca ${code(who)}` : `za kupca ${code(who)} upisuje ${code(r.value)}`;
      if (closed || missing) {
        status.push("compare");
        snap({ title, at: i, bad: s, hl: hl.fail, say: closed ? `Zahtev ${code(chip(input, r))} nema ko da primi, jer nijedan server ne radi. Kupac vidi grešku.` : `${server} ${what} i traži kolonu ${code(missing)}. U tabeli je <b>nema</b>, pa kupac dobija grešku.` });
        return;
      }
      if (r.value == null) {
        const got = cols[v.reads][r.who];
        status.push(got === known[r.who] ? "found" : "compare");
        snap({ title, at: i, on: s, cell: [[v.reads, r.who]], hl: hl.read, say: `${server} ${what} iz kolone ${code(v.reads)} i dobija ${code(got)}.` });
      } else {
        for (const c of v.writes) cols[c][r.who] = r.value;
        known[r.who] = r.value; status.push("found");
        const lag = cols.phone && cols.contact && cols.phone[r.who] !== cols.contact[r.who];
        snap({ title, at: i, on: s, cell: v.writes.map((c) => [c, r.who]), lag: lag ? r.who : undefined, hl: hl.write, say: `${server} ${what} u ${v.writes.length > 1 ? "kolone" : "kolonu"} ${names(v.writes)}.${lag ? (servers.includes("V1") ? ` Za novu kolonu ne zna, pa se dva broja od sada <b>ne slažu</b>.` : ` Stara kolona zaostaje, ali je više niko ne čita.`) : ""}` });
      }
    };
    snap({ title: "pre izmene", hl: hl.start, say: intro });
    for (const step of plan.steps) {
      servers = step.servers ?? servers; closed = step.closed ?? closed;
      const before = JSON.stringify(cols);
      if (step.act) cols = step.act(cols);
      if (step.title) snap({ title: step.title, step: true, changed: step.column, hl: step.hl, say: typeof step.say === "function" ? step.say(JSON.parse(before), cols) : step.say });
      for (let i = 0; i < step.requests; i++) serve(step.title ?? "pre izmene");
    }
    const failed = status.filter((s) => s === "compare").length, final = table(input, cols.contact), answer = `neuspelih ${failed} od ${TOTAL}; ${final}`;
    snap({ title: "gotovo", end: true, note: answer, answer, hl: hl.end, say: plan.end(failed) });
    return f;
  }

  const SX = { x: 16, w: 180, h: 60 }, TX = 316, COL = { phone: 420, contact: 584 };
  function draw(f, input) {
    const m = [label("t", 16, 26, "serveri"), mark.text("step", 744, 26, f.title, { anchor: "end", size: 14, cls: "strong" })], n = input.customers.length, h = 44 + n * 44;
    f.servers.forEach((s, i) => m.push(...box(`s${i}`, { ...SX, y: 42 + i * 84 }, `server ${i + 1}: ${f.closed ? "ugašen" : s}`, { lines: f.closed ? ["ne prima zahteve"] : [`čita ${V[s].reads}`], state: f.closed ? "ghost" : f.bad === i ? "compare" : f.on === i ? "active" : "idle" })));
    m.push(mark.cell("T", TX, 42, 428, h, "", { state: f.step && f.changed === "sve" ? "active" : "idle" }));
    for (const c of ["phone", "contact"]) {
      const has = !!f.cols[c];
      if (has) m.push(mark.text(`h${c}`, COL[c] + 74, 68, c, { anchor: "middle", size: 14, cls: "strong" }));
      input.customers.forEach((k, i) => {
        const v = f.cols[c]?.[i], hit = f.cell?.some(([a, b]) => a === c && b === i), odd = c === "contact" && f.lag === i || (c === "phone" && f.lag === i && !hit);
        m.push(mark.cell(`${c}${i}`, COL[c], 80 + i * 44, 148, 36, !has ? "" : v ?? "prazno", { size: 15, state: !has ? "ghost" : hit ? "active" : odd ? "compare" : f.step && f.changed === c ? "active" : v == null ? "dim" : f.end ? "found" : "idle" }));
      });
    }
    input.customers.forEach((k, i) => m.push(mark.text(`n${i}`, TX + 14, 103 + i * 44, k.name, { size: 15 })));
    const s = f.on ?? f.bad;
    if (s != null) m.push(mark.link("go", SX.x + SX.w + 3, 72 + s * 84, TX - 4, 72 + s * 84, { arrow: true, state: f.bad != null ? "compare" : "active" }));
    m.push(label("lz", 16, 244, "zahtevi kupaca, redom (znak pitanja je čitanje)"));
    for (let i = 0; i < TOTAL; i++) m.push(mark.cell(`z${i}`, 16 + i * 92, 256, 84, 32, chip(input, requestAt(input, i)), { size: 13, state: f.at === i && f.bad == null ? "active" : f.status[i] ?? "idle" }));
    if (f.note) m.push(mark.text("note", 380, 322, f.note, { anchor: "middle", size: 15, cls: "strong" }));
    return m;
  }

  // ---------- 0. zadatak ----------
  const PHASES = [["stari", "stari"], ["novi", "stari"], ["novi", "novi"]], PN = ["pre zamene", "zamena traje", "posle zamene"];
  const wrong = (cut, p, s) => PHASES[p][s] !== (p >= cut ? "novi" : "stari");
  const wrongs = (cut) => PHASES.flatMap((row, p) => row.filter((_, s) => wrong(cut, p, s))).length;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kad promeniti ime kolone, ako dva servera ne mogu odjednom", height: 340,
    lead: "Kolona <code>phone</code> treba da se zove <code>contact</code>. Program radi na dva servera, i novo izdanje se postavlja na jedan pa na drugi, da prodavnica ne stane. Tabela je zajednička.",
    article: [
      ["Šta se tačno traži", `
        <p>Tabela kupaca ima kolonu <code>phone</code>. Na kraju treba da postoji samo <code>contact</code>, sa istim brojevima i sa svim izmenama koje su kupci u međuvremenu uneli. Uz to:</p>
        <ul><li>nijedan zahtev ne sme da propadne zbog izmene,</li>
        <li>nijedno čitanje ne sme da vrati zastareo broj.</li></ul>`],
      ["Zašto dva izdanja rade istovremeno", `
        <p>Serveri se ne zamenjuju u istom trenutku. Prvo se jedan ugasi, zameni i vrati, pa drugi. To se zove <i>rolling deployment</i>, i radi se namerno, jer za to vreme drugi server opslužuje kupce. Posledica je da neko vreme stari i novi program rade nad <b>istom</b> tabelom.</p>
        <p>Ni sa jednim serverom nije mnogo bolje: baza i program su dva odvojena sistema, i između dve izmene uvek prođe neko vreme.</p>`],
      ["Zašto je ime ugovor", `
        <p>Ime kolone je zapisano na dva mesta: u bazi i u svakom upitu programa. Preimenovanje izgleda kao sitnica jer je to jedna naredba, ali ona u jednom trenutku raskine dogovor sa svim programima koji već rade.</p>`],
    ],
    frames(input) {
      const f = [], snap = (o) => f.push({ ...o });
      snap({ say: `U tabeli su brojevi za kupce: ${input.customers.map((c) => LC.esc(c.name)).join(", ")}. Stari program traži kolonu ${code("phone")}, a novi ${code("contact")}. Zamena ide server po server, pa postoji i srednji stupac, u kome rade oba.` });
      snap({ cut: 3, say: `Ako se kolona preimenuje tek na kraju, novi program je sve do tada ne nalazi. Neispravnih mesta: ${code(wrongs(3))} od 6.` });
      snap({ cut: 0, say: `Ako se preimenuje unapred, istog trenutka staje stari program, na oba servera. Opet ${code(wrongs(0))} od 6.` });
      snap({ cut: 1, say: `Bolje je u toku zamene. Preimenovano na početku srednjeg stupca: prvi server radi, a drugi još traži ${code("phone")}. Neispravno: ${code(wrongs(1))}.` });
      snap({ cut: 2, say: `Na kraju srednjeg stupca je obrnuto: sada prvi server traži ${code("contact")}, kog još nema. Opet ${code(wrongs(2))}.` });
      snap({ cut: 2, end: true, answer: "najmanje neispravnih mesta: 1 od 6", say: `Srednji stupac ne može da bude ceo ispravan. U njemu dva programa traže <b>dva različita imena</b>, a kolona ima jedno. Ne pomaže bolji trenutak, nego tabela koja za to vreme odgovara obojici.` });
      return f;
    },
    draw(f) {
      const m = [];
      PN.forEach((t, p) => m.push(mark.text(`p${p}`, 130 + p * 206 + 97, 34, t, { anchor: "middle", size: 14, cls: "strong" })));
      [0, 1].forEach((s) => {
        m.push(label(`l${s}`, 16, 80 + s * 66, `server ${s + 1}`));
        PHASES.forEach((row, p) => m.push(...box(`c${p}${s}`, { x: 130 + p * 206, y: 48 + s * 66, w: 194, h: 54 }, row[s], { lines: [`traži ${V[row[s]].reads}`], state: f.cut == null ? "idle" : wrong(f.cut, p, s) ? "compare" : "found" })));
      });
      m.push(label("lt", 16, 214, "tabela"));
      PHASES.forEach((_, p) => m.push(mark.cell(`k${p}`, 130 + p * 206, 190, 194, 38, f.cut == null ? "?" : p >= f.cut ? "contact" : "phone", { size: 15, state: f.cut == null ? "ghost" : p >= f.cut ? "active" : "seen" })));
      if (f.cut != null) m.push(mark.text("n", 130, 268, `neispravnih mesta: ${wrongs(f.cut)} od 6`, { size: 15, cls: "strong" }));
      if (f.end) m.push(mark.text("e", 130, 300, "dok zamena traje, uvek je bar jedno", { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. preimenovanje ----------
  const move = (cols) => ({ contact: cols.phone });
  const rename = {
    id: "odjednom", tab: "1. Odjednom", name: "Preimenovanje odjednom", file: "rename", title: "Jedna naredba bazi, usred zamene servera", height: 340,
    lead: "Preimenuje se u najpovoljnijem trenutku: pošto je prvi server zamenjen, a pre drugog. Baza to uradi trenutno. Zahtevi stižu sve vreme.",
    pro: "Jedna naredba, podaci se ne kopiraju, i tabela je odmah u konačnom obliku", con: "Dok rade oba izdanja, jedno od njih ne nalazi kolonu, i njegovi zahtevi propadaju",
    article: [
      ["Zašto izgleda bezopasno", `
        <p>Na računaru programera izmena programa i izmena tabele idu zajedno, i između njih nema nikoga. Testovi prolaze, jer svaki proverava jedno izdanje sa tabelom koja mu odgovara. Kombinacija „novi program, stara tabela“ postoji samo dok se zamena odvija.</p>`],
      ["Šta tačno pukne", `
        <p>Pre preimenovanja propadaju zahtevi na novom serveru, a posle na starom. Upis koji propadne je gori od čitanja: kupac je uneo broj i dobio grešku, a u tabeli ostaje prethodni. U početnom primeru za Anu na kraju piše 61, iako je poslala i 62.</p>`],
      ["Povratak je isti kvar unazad", `
        <p>Ako novo izdanje ima drugu grešku i mora da se vrati staro, stari program više ne nalazi kolonu. Vraćanje tada traži još jedno preimenovanje, sa istim rupama, i to u najgorem trenutku.</p>`],
      ["Kada je dovoljno", `
        <p>Kad tabelu koristi samo jedan program i kratka greška nikome ne smeta: interni alat, noćna obrada koja trenutno ne radi, tabela koja još nema čitaoca.</p>`],
    ],
    frames: (input) => play(input, {
      first: ["stari", "stari"],
      steps: [
        { requests: 2 },
        { title: "server 1 zamenjen", servers: ["novi", "stari"], requests: 2, hl: ["Self::New => \"contact\","], say: `Na serveru 1 je sada novo izdanje. Ono traži ${code("contact")}, a tabela ima ${code("phone")}.` },
        { title: "preimenovano", act: move, column: "contact", requests: 2, hl: ["self.columns.insert(to, values);"], say: `Kolona dobija novo ime. Brojevi su isti i ništa se ne kopira. Od ovog trenutka se uloge okreću: novi program je nalazi, a stari ne.` },
        { title: "server 2 zamenjen", servers: ["novi", "novi"], requests: 2, hl: ["Self::Old => \"phone\","], say: `I server 2 dobija novo izdanje. Niko više ne traži ${code("phone")}.` },
      ],
      end: (bad) => `Neuspelih zahteva: ${code(bad)} od ${code(TOTAL)}, i to po jedan pre i posle preimenovanja. Kad bi zahteva bilo hiljadu u minutu, propadao bi svaki drugi, dok god zamena traje.`,
    }, { start: ["pub enum Version {"], fail: ["self.columns.get_mut(name).ok_or(NoColumn(name))"], write: ["db.column(self.name())?[who] = v;"], read: ["Ok(db.column(self.name())?[who])"], end: ["pub fn rename(&mut self, from: &'static str, to: &'static str) {"] },
    `Oba servera imaju staro izdanje. Zahtevi idu naizmenično: jedan na server 1, sledeći na server 2.`),
    draw,
  };

  // ---------- 2. gašenje ----------
  const stop = {
    id: "gasenje", tab: "2. Ugasi pa izmeni", name: "Gašenje, izmena, pokretanje", file: "stop", title: "Dok se menja, niko ne radi", height: 340,
    lead: "Ako smetaju dva izdanja istovremeno, neka ne radi nijedno. Ugase se oba servera, kolona se preimenuje, i oba krenu sa novim izdanjem.",
    pro: "Najprostije ispravno rešenje: podaci su tačni i nijedan program ne vidi pogrešnu tabelu", con: "Prodavnica ne radi dok izmena traje, a ako izmena ne uspe, i duže od toga",
    article: [
      ["Šta je popravljeno", `
        <p>Nema trenutka u kome program i tabela misle različito, jer dok se menjaju, programa nema. Nijedan zahtev ne dobije pogrešan broj niti ostavi pola posla.</p>`],
      ["Šta je cena", `
        <p>Odbijeni su <b>svi</b> zahtevi, a ne svaki drugi. Koliko dugo, zavisi od najsporijeg koraka: gašenja, izmene tabele i pokretanja. Preimenovanje je kratko, ali izmena koja prepisuje celu tabelu nije, a zastoj traje do njenog kraja.</p>`],
      ["Pritisak na najgorem mestu", `
        <p>Ako posle pokretanja nešto ne radi, prodavnica i dalje stoji dok se odlučuje šta dalje. Kod izmene u malim koracima svaki korak može mirno da sačeka do sutra.</p>`],
      ["Kada je ovo najbolje", `
        <p>Kad je zastoj dozvoljen: radnja koja noću ne radi, interni program, najavljeno održavanje. Tada je ovo manje posla i manje mesta za grešku nego četiri izdanja. Ne treba ga izbegavati iz principa.</p>`],
    ],
    frames: (input) => play(input, {
      first: ["stari", "stari"],
      steps: [
        { requests: 2 },
        { title: "oba ugašena", closed: true, requests: 2, hl: ["self.open = false;"], say: `Gase se oba servera. Zahtevi od ovog trenutka nemaju kome da odu.` },
        { title: "preimenovano", act: move, column: "contact", requests: 2, hl: ["self.db.column = to;"], say: `Tabelu sada niko ne čita, pa kolona može da promeni ime bez ikakve opasnosti.` },
        { title: "oba pokrenuta", closed: false, servers: ["novi", "novi"], requests: 2, hl: ["self.open = true;"], say: `Oba servera kreću sa novim izdanjem. Tabela mu odgovara od prvog zahteva.` },
      ],
      end: (bad) => `Neuspelih zahteva: ${code(bad)} od ${code(TOTAL)}, svi iz vremena dok se radilo. Podaci su ispravni, a ono što su kupci tada pokušali da upišu nije sačuvano.`,
    }, { start: ["pub struct Shop {"], fail: ["pub struct Closed;"], write: ["self.db.values[who] = v;"], read: ["Ok(self.db.values[who])"], end: ["pub fn start(&mut self) {"] },
    `Isti zahtevi i isti serveri. Ovog puta se ne traži pogodan trenutak, nego se napravi: niko ne radi.`),
    draw,
  };

  // ---------- 3. širenje i sužavanje ----------
  const expand = {
    id: "sirenje", tab: "3. Proširi pa suzi", name: "Expand and contract", file: "expand", title: "Obe kolone postoje dok ih iko koristi", height: 340, best: true,
    lead: "Umesto jedne izmene koja raskida dogovor: nova kolona se doda, program počne da piše u obe, stari redovi se prepišu, čitanje pređe na novu, i tek onda stara nestane. U svakom koraku rade najviše dva izdanja koja se slažu.",
    pro: "Nijedan zahtev ne propadne, i do pred kraj svaki korak može da se vrati", con: "Četiri izdanja programa umesto jednog, i period u kome isti podatak stoji na dva mesta",
    article: [
      ["Ideja", `
        <p>Preimenovanje je u stvari dve izmene: pojavi se novo ime i nestane staro. Opasno je samo to što se dešavaju zajedno. Kad se razdvoje, između njih postoji tabela koja odgovara i starom i novom programu.</p>
        <p>Faze su <b>proširi</b> (<i>expand</i>), <b>preseli</b> (<i>migrate</i>) i <b>suzi</b> (<i>contract</i>). Drugi naziv je <i>parallel change</i>.</p>`],
      ["Zašto baš četiri izdanja", `
        <p>Izdanje menja samo jednu stvar u odnosu na susedno: V2 počinje da piše i u novu kolonu, V3 počinje iz nje da čita, V4 prestaje da piše u staru. Test <code>only_neighbours_may_overlap</code> proverava svih 16 parova: zajedno smeju da rade samo susedna.</p>
        <p>Na primer, V2 i V4 ne smeju. V4 piše samo u <code>contact</code>, a V2 čita <code>phone</code>, pa ne bi video izmenu. Zato V3, koji liči na suvišan korak, mora da postoji.</p>`],
      ["Najvažnija zamka: prepis samo praznih redova", `
        <p>Prepis starih redova se obično piše kao „popuni <code>contact</code> tamo gde je prazan“. U početnom primeru to ostavi pogrešan broj. Server 1 sa V2 upiše Ani 61 u obe kolone, a zatim server 2, koji je još na V1, upiše 62 samo u staru. Nova kolona <b>nije prazna</b>, nego zastarela.</p>
        <p>Zato važe dva pravila. Prepis ide tek kad se ugasi <b>poslednji</b> V1, i obuhvata sve redove koji se razlikuju, a ne samo prazne. Test je <code>backfill_of_empty_rows_is_not_enough</code>.</p>`],
      ["Nova kolona mora da sme da bude prazna", `
        <p>Dok radi V1, on za novu kolonu ne zna i ne popunjava je. Da je odmah proglašena obaveznom, unos novog kupca iz V1 bi propao. Obavezna postaje tek posle prepisa.</p>`],
      ["Čekanje je deo postupka", `
        <p>Između koraka može da prođe dan ili nedelja. Pre poslednjeg koraka treba proveriti da <code>phone</code> zaista niko ne čita, uključujući izveštaje i skripte koje nisu deo programa. Uklanjanje kolone je jedini korak koji ne može da se vrati bez rezervne kopije.</p>`],
      ["Detalji u Rustu", `
        <p>Razlika između izdanja je u dve metode, <code>writes</code> i <code>reads</code>, i vidi se kao tabela. Pošto <code>match</code> nema granu <code>_</code>, novo izdanje ne može da se doda a da se ne odluči šta čita i u šta piše.</p>
        <p>Prazna vrednost je <code>Option</code>, a čitanje je pretvara u grešku <code>Fault::Empty</code>. Tako V3 pušten pre prepisa javi grešku, umesto da kupcu pokaže nulu.</p>`],
    ],
    frames: (input) => play(input, {
      first: ["V1", "V1"],
      steps: [
        { title: "1. dodata kolona", act: (c) => ({ ...c, contact: c.phone.map(() => null) }), column: "contact", requests: 0, hl: ["self.columns.insert(\"contact\", empty);"], say: `Prvo se dodaje prazna kolona ${code("contact")}. Program je ne poznaje, i to mu ne smeta: ono što on traži i dalje postoji.` },
        { title: "2. server 1 na V2", servers: ["V2", "V1"], requests: 2, hl: ["Self::V2 | Self::V3 => &[\"phone\", \"contact\"],"], say: `Izdanje ${code("V2")} piše u <b>obe</b> kolone, a čita i dalje staru. Zato se slaže sa ${code("V1")} koji radi pored njega.` },
        { title: "3. server 2 na V2", servers: ["V2", "V2"], requests: 0, hl: ["pub fn writes(self) -> &'static [&'static str] {"], say: `Više nema izdanja koje piše samo u staru kolonu. Tek sada ima smisla prepisivati, jer <b>niko više ne može da pokvari</b> prepisano.` },
        { title: "4. prepis redova", act: (c) => ({ ...c, contact: [...c.phone] }), column: "contact", requests: 0, hl: ["*self.column(\"contact\")? = current;"], say: (old) => { const odd = input.customers.filter((_, i) => old.contact[i] != null && old.contact[i] !== old.phone[i]).map((c) => c.name), empty = old.contact.filter((v) => v == null).length; return `Brojevi se prepisuju iz stare kolone u novu. ${empty ? `Praznih je bilo ${code(empty)}.` : "Praznih nije bilo."}${odd.length ? ` Ali za kupca ${odd.map(code).join(", ")} pisalo je nešto <b>zastarelo</b>, a ne prazno. Prepis samo praznih redova bi to preskočio.` : ""}`; } },
        { title: "5. server 1 na V3", servers: ["V3", "V2"], requests: 2, hl: ["Self::V3 | Self::V4 => \"contact\","], say: `${code("V3")} čita novu kolonu, a i dalje piše u obe. Zbog toga ${code("V2")} na drugom serveru vidi svaku njegovu izmenu.` },
        { title: "6. server 2 na V3", servers: ["V3", "V3"], requests: 0, hl: ["pub fn reads(self) -> &'static str {"], say: `Staru kolonu više niko ne čita. I dalje se u nju piše, pa je povratak na ${code("V2")} moguć u svakom trenutku.` },
        { title: "7. server 1 na V4", servers: ["V4", "V3"], requests: 2, hl: ["Self::V4 => &[\"contact\"],"], say: `${code("V4")} ne dodiruje staru kolonu. Ona od sada zaostaje, i zato pored njega ne sme da radi niko ko je čita.` },
        { title: "8. server 2 na V4", servers: ["V4", "V4"], requests: 0, hl: ["pub enum Version {"], say: `Ime ${code("phone")} više ne postoji ni u jednom programu koji radi.` },
        { title: "9. uklonjena stara", act: (c) => ({ contact: c.contact }), requests: 2, hl: ["self.columns.remove(\"phone\");"], say: `Tek sada se stara kolona uklanja. Za program je to događaj bez ikakvog značaja.` },
      ],
      end: (bad) => `Neuspelih zahteva: ${code(bad)} od ${code(TOTAL)}. Tabela je u istom obliku kao posle preimenovanja, sa svim izmenama kupaca. Plaćeno je sa tri nova izdanja umesto jednog, i prepisom redova.`,
    }, { start: ["pub customers: usize,"], fail: ["pub enum Fault {"], write: ["db.column(name)?[who] = Some(v);"], read: ["db.column(self.reads())?[who].ok_or(Fault::Empty)"], end: ["pub fn contract(&mut self) {"] },
    `Isti serveri i isti zahtevi. Izdanje ${code("V1")} čita i piše ${code("phone")}. Cilj je isti, ali se do njega ide u koracima posle kojih sve i dalje radi.`),
    draw,
  };

  const compare = {
    verdictTitle: "Izabrano: proširi pa suzi",
    verdict: () => `<p>Jedino rešenje kod kog nijedan zahtev ne propadne, za svaki niz zahteva iz testa. Kad nešto pođe naopako, do pred kraj je dovoljno vratiti prethodno izdanje, bez diranja tabele.</p>
      <ul><li><b>Gde izabrano gubi:</b> u količini posla. Tri nova izdanja, prepis i dve izmene tabele za ono što je jedna naredba. Ako prodavnica noću ne radi, gašenje pa izmena je bolji izbor.</li>
      <li><b>I gde još:</b> dok prelaz traje, isti podatak stoji dvaput. Ko upiše mimo programa, ručno ili iz skripte, pokvari jednu od kolona, i to niko ne prijavi.</li>
      <li><b>Najčešći kvar:</b> stane se na pola. Obe kolone ostanu godinama, i niko više ne zna koja je prava. Zadnji korak treba zakazati odmah.</li>
      <li><b>Pitanje pre svega:</b> da li novo ime vredi toliko. Ako smeta samo u kodu, dovoljno je da ga program prevede pri čitanju tabele.</li>
      <li><b>Brzina nije merena.</b> Trajanje zavisi od veličine tabele i od baze.</li></ul>`,
    article: [
      ["Isti zahtevi, tri ishoda", `
        <p>Dva kupca i osam zahteva iz početnog primera. Brojeve proverava test <code>page_example</code>, a <code>every_short_list_of_requests</code> ih ponavlja za 1296 nizova zahteva.</p>
        <table><thead><tr><th></th><th>odjednom</th><th>gašenje</th><th>proširi pa suzi</th></tr></thead><tbody>
        <tr><td>neuspelih zahteva</td><td><b>2</b></td><td><b>4</b></td><td>0</td></tr>
        <tr><td>broj za Anu na kraju</td><td><b>61</b></td><td>62</td><td>62</td></tr>
        <tr><td>novih izdanja programa</td><td>1</td><td>1</td><td>3</td></tr>
        <tr><td>izmena tabele</td><td>1</td><td>1</td><td>2, i prepis redova</td></tr></tbody></table>
        <p>Broj neuspelih kod prva dva zavisi samo od toga koliko zamena traje. U primeru je to po dva zahteva u svakom koraku.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>odjednom</th><th>gašenje</th><th>proširi pa suzi</th></tr></thead><tbody>
        <tr><td>drugi tip umesto drugog imena, tekst u broj</td><td>i stari redovi moraju da se prevedu</td><td>zastoj traje dok se sve ne prevede</td><td>isti koraci, prepis usput prevodi</td></tr>
        <tr><td>vrati prethodno izdanje</td><td>još jedno preimenovanje</td><td>još jedno gašenje</td><td>samo zamena programa, do uklanjanja kolone</td></tr>
        <tr><td>dvadeset servera umesto dva</td><td>duže propadaju zahtevi</td><td>duže gašenje</td><td>isto, samo svaki korak traje duže</td></tr>
        <tr><td>tabelu čita i tuđ izveštaj</td><td>pukne bez najave</td><td>pukne bez najave</td><td>ima vremena da pređe na novu kolonu</td></tr>
        <tr><td>polje u odgovoru servisa, a ne u tabeli</td><td>puknu svi klijenti</td><td>klijenti se ne mogu ugasiti</td><td>isti koraci: vraćaj oba polja</td></tr></tbody></table>`],
      ["Šta kaže PostgreSQL", `
        <p>Po <a href="https://www.postgresql.org/docs/current/sql-altertable.html">dokumentaciji</a>, <code>ALTER TABLE</code> uzima bravu <code>ACCESS EXCLUSIVE</code>, osim gde je izričito navedeno drugačije. Zato i kratka izmena mora da sačeka sve koji tabelu upravo koriste, a za to vreme novi upiti čekaju iza nje.</p>
        <p>Dodavanje kolone ne prepisuje tabelu, čak ni sa podrazumevanom vrednošću, ako ona nije promenljiva (kao što je trenutno vreme). A <code>DROP COLUMN</code> kolonu ne briše fizički, nego je sakrije od upita. Oba krajnja koraka su zato kratka; dug je samo prepis, i on ide u malim delovima.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Okidač u bazi</b> (<i>trigger</i>) koji svaki upis prenese u drugu kolonu. Tada V2 nije potreban, i pokriveni su i upisi mimo programa. Pravilo je onda u bazi, gde ga testovi programa ne vide.</li>
        <li><b>Pogled</b> (<i>view</i>) sa starim imenom nad novom tabelom. Lepo rešava čitanje, a upis kroz njega zavisi od baze.</li>
        <li><b>Prekidač u programu</b> umesto novih izdanja: V2, V3 i V4 su isti program, a podešavanje bira šta radi. Manje postavljanja, ali se stanje sistema više ne vidi iz broja izdanja.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const pairs = {
    label: "Koja izdanja smeju da rade istovremeno", height: 260,
    frames: () => [
      { on: ["V1", "V2"], say: "V1 i V2: oba čitaju <code>phone</code>, i oba u nju pišu. Šta V1 ne upiše u <code>contact</code>, popraviće prepis." },
      { on: ["V2", "V3"], say: "V2 i V3: čitaju različite kolone, ali oba pišu u <b>obe</b>. Svako vidi izmenu onog drugog." },
      { on: ["V3", "V4"], say: "V3 i V4: oba čitaju <code>contact</code>, i oba u nju pišu. Stara kolona može da zaostane." },
      { on: ["V2", "V4"], bad: true, say: "V2 i V4: V4 upiše broj samo u <code>contact</code>, a V2 čita <code>phone</code>. Kupac vidi stari broj. Zato se V3 ne preskače." },
    ],
    draw(f) {
      const m = [];
      ["izdanje", "piše u phone", "piše u contact", "čita iz"].forEach((t, i) => m.push(label(`h${i}`, 16 + i * 160, 32, t)));
      ["V1", "V2", "V3", "V4"].forEach((v, r) => {
        const on = f.on.includes(v), y = 44 + r * 48, w = V[v].writes, s = (has) => (!has ? "ghost" : on ? (f.bad ? "compare" : "active") : "seen");
        m.push(mark.cell(`v${v}`, 16, y, 144, 38, v, { size: 16, state: on ? (f.bad ? "compare" : "found") : "idle" }), mark.cell(`p${v}`, 176, y, 144, 38, w.includes("phone") ? "da" : "ne", { size: 14, state: s(w.includes("phone")) }), mark.cell(`c${v}`, 336, y, 144, 38, w.includes("contact") ? "da" : "ne", { size: 14, state: s(w.includes("contact")) }), mark.cell(`r${v}`, 496, y, 144, 38, V[v].reads, { size: 14, state: s(true) }));
      });
      m.push(mark.text("n", 744, 252, f.bad ? "ne smeju zajedno" : "smeju zajedno", { anchor: "end", size: 15, cls: "strong" }));
      return m;
    },
  };
  const back = {
    label: "Dokle može da se vrati", height: 230,
    frames: () => [
      { at: 1, to: 0, say: "Posle V2 povratak na V1 je običan: <code>phone</code> je sve vreme tačna. Prepis će posle morati ponovo." },
      { at: 2, to: 1, say: "Posle V3 je isto tako. Zbog toga V3 i dalje piše u kolonu koju više ne čita." },
      { at: 3, to: 2, say: "Posle V4 može na V3, jer V3 čita <code>contact</code>, u koju V4 piše." },
      { at: 3, to: 1, bad: true, say: "Ali ne i na V2. Njemu treba <code>phone</code>, a ona od pojave V4 zaostaje. Prvo bi morao prepis u suprotnom smeru." },
      { at: 4, to: 2, bad: true, say: "Kad je stara kolona uklonjena, ni V3 ne radi, jer u nju piše. Ostaje samo V4, i zato se sa ovim korakom čeka." },
    ],
    draw(f) {
      const X = (i) => 16 + i * 150, m = [];
      ["V1", "V2", "V3", "V4", "uklonjena"].forEach((t, i) => m.push(...box(`b${i}`, { x: X(i), y: 110, w: 128, h: 60 }, t, { lines: [["samo phone", "piše u obe", "čita contact", "samo contact", "bez phone"][i]], state: i === f.at ? "active" : i === f.to ? (f.bad ? "compare" : "found") : i < f.at ? "seen" : "idle" }), ...(i ? wire(`w${i}`, { x: X(i - 1), y: 110, w: 128, h: 60 }, { x: X(i), y: 110, w: 128, h: 60 }) : [])));
      m.push(mark.arc("a", X(f.at) + 64, X(f.to) + 64, 106, { state: f.bad ? "compare" : "found" }), mark.text("n", 380, 208, f.bad ? "ovaj povratak ne radi" : "povratak samo zamenom programa", { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Expand and contract migration", group: "Data", home: "architecture/index.html", strict: true,
    summary: "Kolona menja ime dok program radi: doda se nova, piše se u obe, prepišu se stari redovi, pređe se na čitanje nove, i tek onda stara nestane.",
    input: {
      fields: [{ id: "customers", label: "kupci", size: 18 }, { id: "requests", label: "zahtevi, u krug", size: 26 }],
      presets: [
        { label: "Dve izmene za Anu", values: { customers: "Ana 555, Iva 777", requests: "Ana=61, Ana=62, Ana, Iva" } },
        { label: "Samo čitanja", values: { customers: "Ana 555, Iva 777", requests: "Ana, Iva" } },
        { label: "Tri kupca", values: { customers: "Ana 555, Iva 777, Petar 333", requests: "Petar=34, Ana, Iva=78, Petar, Ana=56" } },
        { label: "Samo upisi", values: { customers: "Ana 555", requests: "Ana=1, Ana=2, Ana=3" } },
      ],
      parse({ customers, requests }) {
        const list = customers.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const r = t.match(/^(\p{L}{1,5})\s+(\d{1,3})$/u);
          if (!r) throw new Error(`„${t}“: kupac je ime do 5 slova i broj do 3 cifre, kao Ana 555.`);
          return { name: r[1], value: +r[2] };
        });
        if (!list.length || list.length > 3 || new Set(list.map((c) => c.name)).size !== list.length) throw new Error("Za prikaz treba od 1 do 3 kupca različitih imena.");
        const all = requests.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const r = t.match(/^(\p{L}+)\s*(?:=\s*(\d{1,3}))?$/u), who = r ? list.findIndex((c) => c.name === r[1]) : -1;
          if (who < 0) throw new Error(`„${t}“: zahtev je Ana (čitanje) ili Ana=61 (upis), za kupca sa spiska.`);
          return { who, value: r[2] == null ? null : +r[2] };
        });
        if (!all.length || all.length > TOTAL) throw new Error(`Zahteva može da bude od 1 do ${TOTAL}.`);
        return { customers: list, requests: all };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 3), num = () => Math.floor(rnd() * 1000);
        return { customers: ["Ana", "Iva", "Petar"].slice(0, n).map((name) => ({ name, value: num() })), requests: Array.from({ length: 1 + Math.floor(rnd() * TOTAL) }, () => ({ who: Math.floor(rnd() * n), value: rnd() < 0.6 ? num() : null })) };
      },
      // Koji zahtevi propadaju zna se unapred: kod preimenovanja po jedan pre i posle, kod gašenja svi dok traje.
      valid(input, answer, scene) {
        if (scene.id === "zadatak") return answer === "najmanje neispravnih mesta: 1 od 6";
        const lost = { odjednom: [2, 5], gasenje: [2, 3, 4, 5], sirenje: [] }[scene.id], last = input.customers.map((c) => c.value);
        for (let i = 0; i < TOTAL; i++) { const r = requestAt(input, i); if (r.value != null && !lost.includes(i)) last[r.who] = r.value; }
        return answer === `neuspelih ${lost.length} od ${TOTAL}; ${table(input, last)}`;
      },
    },
    scenes: [task, rename, stop, expand],
    compare,
    deep: {
      title: "Expand and contract migration, dublje",
      figures: { "Struktura": pairs, "Rešenje": back },
      article: [
        ["Problem", `
          <p>Dve strane dele ugovor, a ne mogu da se promene u istom trenutku. Ovde su to tabela i program na više servera. Isto važi za servis i njegove klijente, za poruke koje su već u redu, i za fajlove koje je snimilo staro izdanje.</p>`],
        ["Rešenje", `
          <p>Nespojiva izmena se zameni nizom spojivih. Prvo ugovor dobije novi deo uz stari, zatim se strane sele jedna po jedna, i na kraju se stari deo ukloni.</p>
          <p>Vredi unapred znati dokle svaki korak može da se poništi. Slika to pokazuje: povratak je jednostavan dok staru kolonu neko još održava.</p>`],
        ["Analogija", `
          <p>Firma menja broj telefona. Uključi novi broj, a stari ne isključuje. Neko vreme zvone oba, zatim se na memorandumu i u imeniku upiše novi, pa se sačeka dok stari ne prestane da zvoni. Tek tada se otkazuje. Ko otkaže stari istog dana, izgubi sve koji su ga imali zapisanog.</p>`],
        ["Struktura", `
          <ul><li><b>Proširenje</b>: nova kolona, prazna i neobavezna.</li>
          <li><b>Dvostruki upis</b>: izdanje koje piše u obe, u jednoj naredbi.</li>
          <li><b>Prepis</b> (<i>backfill</i>): jednokratan posao koji stare redove dovede u nov oblik.</li>
          <li><b>Prelazak čitanja</b>: izdanje koje čita novu kolonu, a staru i dalje održava.</li>
          <li><b>Sužavanje</b>: prestanak pisanja, pa uklanjanje.</li></ul>
          <p>Slika pokazuje šta koje izdanje dodiruje, i zašto se nijedno ne preskače.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Program radi na više servera koji se zamenjuju jedan po jedan.</li>
          <li>Zastoj nije dozvoljen, ili bi trajao dugo jer je tabela velika.</li>
          <li>Drugu stranu ugovora drži neko drugi, pa ne možeš da biraš kada će preći.</li></ul>
          <p>Ne primenjuje se na izmene koje su već spojive. Nova kolona koju stari program ne vidi je samo prvi korak, i ne traži ostale.</p>`],
        ["Kako se implementira", `
          <ol><li>Dodaj kolonu bez obaveze i bez dugog prepisa u istoj naredbi.</li>
          <li>Postavi izdanje koje piše u obe. Sačekaj da ode <b>poslednji</b> server sa starim.</li>
          <li>Prepiši redove koji se razlikuju, u malim delovima, da se tabela ne zaključa na dugo.</li>
          <li>Prebroj razlike između kolona. Dok ih ima, ne prelazi dalje.</li>
          <li>Postavi izdanje koje čita novu. Ostani tu dok ne budeš miran, jer je odavde povratak lak.</li>
          <li>Postavi izdanje koje staru kolonu ne pominje. Proveri i izveštaje i skripte.</li>
          <li>Ukloni kolonu. Taj datum upiši u plan već u prvom koraku.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> svaki korak se postavlja posebno i može da stoji danima, pa se radi po danu, a ne noću.</li>
          <li><b>Za:</b> greška u čitanju nove kolone se ispravi vraćanjem na V2, bez diranja podataka.</li>
          <li><b>Protiv:</b> kod koji piše u obe kolone je privremen, i mora da se napiše, proveri i obriše.</li>
          <li><b>Protiv:</b> za to vreme tabela ima dve kolone sa istim značenjem, i nov član tima ne zna koju da koristi.</li></ul>
          <p>Istu podelu na tri faze opisuje <a href="https://martinfowler.com/bliki/ParallelChange.html">Parallel Change</a>, i upozorava na isti rizik: ako se sužavanje nikad ne uradi, stanje je gore nego pre početka.</p>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../strangler_fig/index.html"><b>Strangler fig</b></a> menja ceo program, deo po deo, i poredi stari i novi odgovor. Ovde se menja oblik podataka ispod programa koji ostaje.</li>
          <li><a href="../anti_corruption/index.html"><b>Anti-corruption layer</b></a> može da sakrije staro ime na jednom mestu u kodu. Ponekad je to dovoljno, i tabela ne mora da se dira.</li>
          <li><a href="../event_sourcing/index.html"><b>Event sourcing</b></a>: zapisani događaji se ne menjaju, pa čitalac mora trajno da razume i stari oblik. Tamo sužavanja nema.</li>
          <li><a href="../cqrs/index.html"><b>CQRS</b></a>: kad se tabela za čitanje pravi iz drugih podataka, nova može da se napravi pored stare i da se čitanje prebaci odjednom.</li>
          <li><a href="../../rust_patterns/match_exhaustive/index.html"><b>Exhaustive match</b></a>: zbog njega novo izdanje mora da kaže u koje kolone piše.</li></ul>`],
      ],
    },
  });
})();
