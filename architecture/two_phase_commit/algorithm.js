// Two-phase commit: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const signed = (n) => (n < 0 ? `−${-n}` : `+${n}`);
  const ends = (a, b, locks) => `A ${a}, B ${b}; zaključano: ${locks.join(" ") || "nijedna"}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve banke, a novac sme da bude samo na jednom mestu", height: 320,
    lead: "Novac ide iz banke A u banku B. Svaka ume da promeni svoj račun u svojoj transakciji. Niko nema transakciju preko obe.",
    article: [
      ["Šta se tačno traži", `
        <p>Prenos menja dva računa u dve baze. Na kraju su izmenjena <b>oba ili nijedan</b>, i kad jedna banka odbije, i kad program koji vodi prenos padne usred posla. Taj program se zove <b>koordinator</b>. Posle pada se ponovo pokrene, ali mu je memorija prazna.</p>
        <p>Banke su ovde pouzdane: ono što su zapisale, imaju i posle svog pada. Pada samo koordinator, i to na mestu koje se zadaje.</p>`],
      ["Po čemu se razlikuje od porudžbine i poruke", `
        <p>Na stranici <a href="../outbox/index.html">Transactional outbox</a> druga strana je red poruka, koji poruku uvek primi, pre ili kasnije. Ovde druga strana sme da kaže <b>ne</b>: račun ima gornju granicu. Zato nije dovoljno zapisati nameru i ponavljati dok ne prođe. Možda nikad neće proći.</p>`],
      ["Zašto obično pitanje nije dovoljno", `
        <p>Odgovor „može“ govori o ovom trenutku. Do trenutka uplate prođe vreme, a račun menjaju i drugi. Potreban je odgovor koji važi <b>i kasnije</b>, a to banka može da obeća samo ako u međuvremenu nikome ne dozvoli izmenu.</p>`],
    ],
    frames({ a, b, amount, max }) {
      const f = [], fits = b + amount <= max, extra = max - b - amount + 1;
      const snap = (o) => f.push({ a, b, ...o });
      snap({ say: `Prenosi se ${code(amount)} iz banke A u banku B. Na oba računa zajedno je ${code(a + b)}, i toliko mora da bude i posle prenosa.` });
      snap({ a: a - amount, on: "a", say: `Prvo se skida iz A. Od ovog trenutka pa dok B ne upiše svoje, zbir je ${code(a + b - amount)}. Novac nije <b>ni na jednom</b> računu.` });
      snap({ b: b + amount, on: "b", say: `Obrnutim redom, prvo uplata u B: zbir je ${code(a + b + amount)}. Isti novac je na <b>oba</b> računa. Redosled bira samo smer greške.` });
      snap({ ask: true, yes: fits, on: "b", say: fits ? `Zato se prvo pita. Banka B sme da drži najviše ${code(max)}, a imala bi ${code(b + amount)}. Odgovor je „može“.` : `Zato se prvo pita. Banka B sme da drži najviše ${code(max)}, a imala bi ${code(b + amount)}. Odgovor je „ne može“, i dobro je što se to saznalo pre skidanja iz A.` });
      if (fits) snap({ b: b + extra, late: extra, on: "b", ask: true, yes: false, say: `Dok se prenos sprema, neko treći uplati ${code(extra)} u B. Sada bi sa prenosom bilo ${code(max + 1)}, preko granice. Odgovor „može“ je bio tačan, a <b>više ne važi</b>.` });
      snap({ end: true, ask: true, yes: fits, answer: `zbir pre ${a + b}; usred prenosa ${a + b - amount} ili ${a + b + amount}`, say: `Potrebne su dve stvari: odgovor koji je <b>obećanje</b>, a ne procena, i jedan trenutak u kome se odlučuje za obe banke zajedno.` });
      return f;
    },
    draw(f, { max, amount }) {
      const A = { x: 60, y: 60, w: 250, h: 90 }, B = { x: 450, y: 60, w: 250, h: 90 }, st = (k) => (f.on === k ? "active" : f.end ? "found" : "idle");
      const m = [...box("a", A, "banka A", { lines: [`na računu ${f.a}`], size: 16, small: 15, state: st("a") }), ...box("b", B, "banka B", { lines: [`na računu ${f.b}`], size: 16, small: 15, state: st("b") }), ...wire("w", A, B, { label: `${amount}` })];
      m.push(label("lm", 575, 176, `najviše ${max}`, { anchor: "middle" }));
      m.push(mark.cell("ask", 450, 192, 250, 40, !f.ask ? "" : f.end ? "treba: obećanje" : f.late ? `treći uplatio ${f.late}` : f.yes ? "može, sada" : "ne može", { size: 15, state: !f.ask ? "ghost" : f.end ? "found" : f.yes ? "active" : "compare" }));
      const sum = f.a + f.b - (f.late ?? 0);
      m.push(mark.text("sum", 380, 284, `na oba računa zajedno: ${sum}${f.on && !f.ask ? (f.on === "a" ? `, a ${amount} nije nigde` : `, a ${amount} je dvaput`) : f.late ? `, i uplata ${f.late}` : ""}`, { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- zajednički crtež ----------
  const CO = { x: 270, y: 14, w: 220, h: 62 }, SIDE = { A: 30, B: 430 }, BW = 300;
  const PAD = ["", "posle prvog odgovora", "posle oba odgovora", "posle odluke", "posle prve izmene"];
  function drawBanks(kind) {
    return (f, { max }) => {
      const m = [...box("co", CO, f.title ?? "koordinator", { lines: [f.note], state: f.crash ? "compare" : f.title || f.act ? "active" : f.end ? "found" : "idle" })];
      if (kind === "record") m.push(label("lr", 560, 30, "zapis na disku"), mark.cell("rec", 560, 40, 184, 36, f.record ? "prenos 1: potvrdi" : "", { size: 14, state: f.read ? "active" : f.record ? "found" : "ghost" }));
      for (const k of ["A", "B"]) {
        const x = SIDE[k], on = f.act === k, p = f.promised[k];
        m.push(mark.cell(`k${k}`, x, 124, BW, 134, "", { state: on ? "active" : p != null && (f.crash || f.end || f.third) ? "compare" : "idle" }), label(`l${k}`, x + 12, 146, k === "A" ? "banka A" : `banka B, najviše ${max}`));
        m.push(mark.cell(`s${k}`, x + 10, 158, BW - 20, 36, `na računu ${f.bal[k]}`, { size: 15, state: f.changed === k ? "active" : f.end ? "found" : "idle" }));
        const text = kind === "plain" ? f.answered[k] ?? "" : p != null ? `obećano ${signed(p)}, zaključano` : f.answered[k] === "ne može" ? "ne može" : "";
        m.push(mark.cell(`p${k}`, x + 10, 206, BW - 20, 36, text, { size: 14, state: !text ? "ghost" : text === "ne može" ? "compare" : p != null ? (f.crash || f.end || f.third ? "compare" : "active") : "seen" }));
        const c = x + BW / 2, from = k === "A" ? 310 : 450;
        m.push(mark.link(`w${k}`, from, CO.y + CO.h + 3, c, 120, { arrow: true, state: on ? "active" : "idle" }));
      }
      m.push(mark.text("sum", 380, 292, f.end ? f.answer : f.third ? f.third : `na oba računa zajedno: ${f.bal.A + f.bal.B}`, { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    };
  }
  /** Stanje banaka i koordinatora; isto za sva tri rešenja. */
  function world({ a, b }) {
    const s = { bal: { A: a, B: b }, promised: { A: null, B: null }, answered: {}, record: false, f: [] };
    s.snap = (o) => s.f.push({ bal: { ...s.bal }, promised: { ...s.promised }, answered: { ...s.answered }, record: s.record, note: "vodi prenos", ...o });
    return s;
  }
  const wrong = (s, { a, b }) => s.bal.A + s.bal.B !== a + b;

  // ---------- 1. pitaj, pa jedna po jedna ----------
  const plain = {
    id: "redom", tab: "1. Jedna pa druga", name: "Izmene jedna za drugom", file: "one_by_one", title: "Pitaj obe, pa izmeni jednu, pa drugu", height: 310,
    lead: "Prvo se proveri da obe banke mogu, da odbijanje ne ostavi pola posla. Zatim dve obične izmene. Između njih novac nije nigde.",
    pro: "Banke ne moraju ništa posebno da umeju, i ništa se ne zaključava", con: "Pad između dve izmene izgubi novac, a odgovor „može“ ume da zastari",
    article: [
      ["Šta je ovde dobro", `
        <p>Provera pre izmene uklanja najčešći neuspeh. Ako B ne može da primi, A nije ni dirnuta. Zato ovaj kod u svakodnevnom radu izgleda ispravno.</p>`],
      ["Gde pukne", `
        <p>Na jednom jedinom mestu: posle izmene u A, a pre izmene u B. Pad <b>pre</b> toga ne šteti, jer se ništa nije promenilo. Zato se kvar javlja retko i teško se ponovi.</p>`],
      ["Drugi put do istog kvara", `
        <p>Bez ikakvog pada: neko treći uplati u B između pitanja i izmene, pa B odbije. Funkcija tada vrati <code>false</code>, a iz A je već skinuto. Test <code>a_question_is_not_a_promise</code> prolazi baš taj redosled.</p>`],
      ["Može li da se vrati novac u A", `
        <p>Kad B odbije, može: nova uplata u A poništi skidanje. To je <a href="../saga/index.html">Saga</a>. Posle pada to nema ko da uradi, osim ako negde piše da treba. U međuvremenu svi vide pogrešno stanje.</p>`],
      ["Kada je dovoljno", `
        <p>Kad je druga izmena takva da ne može da bude odbijena i sme da kasni. Tada se namera zapiše uz prvu izmenu i ponavlja dok ne prođe, a to je <a href="../outbox/index.html">outbox</a>, i jednostavniji je od svega na ovoj stranici.</p>`],
    ],
    frames(input) {
      const { amount, crash, b, max } = input, s = world(input), yes = b + amount <= max;
      const end = (o) => s.snap({ end: true, answer: ends(s.bal.A, s.bal.B, []), hl: ["pub struct Transfer {"], ...o });
      const down = (n, say) => { s.snap({ crash: true, title: "pad", note: PAD[n], hl: ["pub struct Crash;"], say }); end({ note: "ponovo pokrenut", say: wrong(s, input) ? `Koordinator opet radi, ali o prenosu ne zna ništa. Na računima je ukupno ${code(s.bal.A + s.bal.B)}, a bilo je ${code(input.a + b)}. Nedostaje ${code(amount)}, i <b>nijedna banka ne vidi da nešto nije u redu</b>.` : `Koordinator opet radi. Prenosa nije bilo, a računi su isti kao pre. ${yes ? `Pad na ovom mestu ne šteti, a pad ${code(PAD[4])} bi odneo ${code(amount)}.` : "Banka B bi prenos ionako odbila."}` }); return s.f; };
      s.snap({ hl: ["pub fn run(&mut self, amount: i32) -> Result<bool, Crash> {"], say: `Koordinator vodi prenos od ${code(amount)}. Banke su dve odvojene baze, i svaka zna samo za svoj račun.` });
      s.answered.A = "može";
      s.snap({ act: "A", hl: ["let from = self.from.after(-amount).is_some();"], say: `Pitanje za A: može li da se skine ${code(amount)}? Može. Banka je samo odgovorila, ništa nije upisala.` });
      if (crash === 1) return down(1, `Pad posle prvog odgovora. Ništa još nije promenjeno.`);
      s.answered.B = yes ? "može" : "ne može";
      s.snap({ act: "B", hl: ["let to = self.to.after(amount).is_some();"], say: yes ? `Pitanje za B: može li da primi ${code(amount)}? Imala bi ${code(b + amount)}, a granica je ${code(max)}. Može.` : `Pitanje za B: može li da primi ${code(amount)}? Imala bi ${code(b + amount)}, a granica je ${code(max)}. <b>Ne može</b>.` });
      if (crash === 2) return down(2, `Pad posle oba odgovora. Ni sada ništa nije promenjeno.`);
      s.snap({ title: yes ? "odluka: prenesi" : "odluka: odustani", hl: ["let yes = from && to;"], say: yes ? `Obe mogu, pa se kreće. Između ovog reda i uplate u B ne sme ništa da se desi, a to <b>niko ne garantuje</b>.` : `Jedna ne može, pa se odustaje pre ijedne izmene.` });
      if (crash === 3) return down(3, `Pad posle odluke, a pre prve izmene. Računi su netaknuti.`);
      if (!yes) { end({ note: "prenosa nema", say: `Prenos je uredno odbijen. ${crash === 4 ? "Do mesta zadatog pada se nije ni stiglo, jer izmena nema. " : ""}Ovaj slučaj rešenje podnosi.` }); return s.f; }
      s.bal.A -= amount;
      s.snap({ act: "A", changed: "A", hl: ["self.from.change(-amount);"], say: `Iz A je skinuto ${code(amount)}, i to je odmah konačno. Zbir je sada ${code(s.bal.A + s.bal.B)}.` });
      if (crash === 4) return down(4, `Pad <b>između dve izmene</b>. Da B treba da dobije ${code(amount)}, pisalo je samo u memoriji koordinatora.`);
      s.bal.B += amount;
      s.snap({ act: "B", changed: "B", hl: ["Ok(self.to.change(amount))"], say: `U B je uplaćeno ${code(amount)}. Zbir je opet ${code(s.bal.A + s.bal.B)}.` });
      end({ note: "prenos gotov", say: `Bez pada je sve u redu. Rupa između dve izmene je i dalje tu, samo ovog puta niko nije upao u nju.` });
      return s.f;
    },
    draw: drawBanks("plain"),
  };

  /** Dve faze; `rec` je oblik sa zapisom i oporavkom. */
  function phases(input, rec) {
    const { amount, crash, b, max } = input, s = world(input), yes = b + amount <= max, change = { A: -amount, B: amount };
    const locks = () => ["A", "B"].filter((k) => s.promised[k] != null);
    const end = (o) => s.snap({ end: true, answer: ends(s.bal.A, s.bal.B, locks()), hl: [rec ? "pub record: Vec<u32>," : "let commit = from && to;"], ...o });
    const finish = (k, commit) => { if (s.promised[k] != null && commit) s.bal[k] += change[k]; s.promised[k] = null; delete s.answered[k]; };
    const down = (n, say) => {
      s.snap({ crash: true, title: "pad", note: PAD[n], hl: ["pub struct Crash;"], say });
      const held = locks();
      if (!rec) {
        end({ note: "ponovo pokrenut", say: held.length ? `Koordinator opet radi, ali ne zna ni da je prenos postojao. ${held.length > 1 ? "Obe banke čekaju" : `Banka ${code(held[0])} čeka`} odluku koja <b>neće stići</b>. ${wrong(s, input) ? `A je već izmenjena, pa bi poništavanje u B izgubilo ${code(amount)}.` : held.length > 1 ? "Da same odustanu ne smeju: možda je ona druga već dobila „potvrdi“." : "Sama ne sme da odustane, jer iz svog obećanja ne vidi šta je odlučeno."}` : `Koordinator opet radi. Nijedna banka ne čeka na njega, pa pad ovde ne ostavlja trag.` });
        return s.f;
      }
      if (held.length) s.snap({ title: "ne radi", note: "banke čekaju", third: `treći hoće ${held.join(" i ")}: mora da čeka`, hl: ["if !yes || self.promised.is_some() {"], say: `Dok koordinatora nema, ${held.length > 1 ? "oba računa su zaključana" : `račun u ${code(held[0])} je zaključan`}. Ko god hoće da ga menja, čeka. To je cena obećanja, i ni zapis je ne uklanja.` });
      s.snap({ title: "oporavak", note: s.record ? "zapis: potvrdi" : "zapisa nema", read: true, hl: ["if let Some((id, _)) = account.promised {"], say: s.record ? `Ponovo pokrenut, koordinator čita zapis: prenos ${code(1)} je <b>potvrđen</b>. Svaka banka koja još čeka dobija istu odluku.` : `Ponovo pokrenut, koordinator u zapisu ne nalazi prenos ${code(1)}. Znači da odluka nije doneta, pa nijedna banka nije mogla da dobije „potvrdi“. Sme da se <b>poništi</b>.` });
      for (const k of held) {
        finish(k, s.record);
        s.snap({ act: k, changed: s.record ? k : undefined, title: "oporavak", note: s.record ? "potvrdi" : "poništi", hl: ["account.finish(self.record.contains(&id));"], say: s.record ? `Banka ${code(k)} izvršava ono što je obećala: ${code(signed(change[k]))}. Račun je otključan.` : `Banka ${code(k)} briše obećanje i otključava račun. Stanje ostaje ${code(s.bal[k])}.` });
      }
      end({ note: "sve rešeno", say: s.record ? `Prenos je završen uprkos padu. Zbir je ${code(s.bal.A + s.bal.B)}, kao na početku, i ništa nije zaključano.` : `Prenosa nema, računi su kao pre, i ništa nije zaključano.${yes ? " Kupac može da pokuša opet." : ""}` });
      return s.f;
    };
    s.snap({ hl: [rec ? "pub fn run(&mut self, id: u32, amount: i32) -> Result<bool, Crash> {" : "pub fn run(&mut self, amount: i32) -> Result<bool, Crash> {"], say: rec ? `Isti dogovor u dve faze. Novo je mesto gore desno: zapis na disku koordinatora, za sada prazan.` : `Isti prenos, ali sada banke umeju još nešto: da <b>obećaju</b> izmenu, a da je ne izvrše.` });
    s.promised.A = -amount;
    s.snap({ act: "A", hl: [rec ? "let from = self.from.prepare(id, -amount);" : "let from = self.from.prepare(-amount);"], say: rec ? `Prva faza. A obećava ${code(signed(-amount))} i zaključava račun. Uz obećanje pamti i broj prenosa.` : `Prva faza, pitanje za A. „Da“ sada znači obećanje: ${code(signed(-amount))} je zapisano u banci, a račun je <b>zaključan</b> dok ne stigne odluka. Stanje je i dalje ${code(s.bal.A)}.` });
    if (crash === 1) return down(1, `Pad posle prvog odgovora. A je obećala, a B još nije ni pitana.`);
    if (yes) s.promised.B = amount; else s.answered.B = "ne može";
    s.snap({ act: "B", hl: [rec ? "let to = self.to.prepare(id, amount);" : "let to = self.to.prepare(amount);"], say: yes ? rec ? `I B obećava ${code(signed(amount))}. Obe su spremne, a nijedna nije ništa promenila.` : `B proverava granicu: ${code(b + amount)} od najviše ${code(max)}. Obećava ${code(signed(amount))}, i zaključava račun. Niko treći više ne može da joj pokvari odgovor.` : `B bi imala ${code(b + amount)}, a granica je ${code(max)}. Odgovara <b>ne</b>, i ništa ne zaključava.` });
    if (crash === 2) return down(2, yes ? `Pad posle oba obećanja, a pre odluke. Obe banke su zaključane.` : `Pad posle oba odgovora. A je zaključana, a da je B odbila znao je samo koordinator.`);
    if (rec && yes) s.record = true;
    s.snap({ title: yes ? "odluka: potvrdi" : "odluka: poništi", note: rec ? (yes ? "upisana na disk" : "ne upisuje se") : "samo u memoriji", hl: [rec ? (yes ? "self.record.push(id);" : "let commit = from && to;") : "let commit = from && to;"], say: yes ? rec ? `Obe su obećale, pa se odluka <b>upisuje na disk</b>. Baš ovim upisom prenos postaje konačan, iako nijedan račun još nije promenjen.` : `Obe su obećale, pa je odluka „potvrdi“. To je ta jedna tačka u kojoj se odlučuje za obe. Ali postoji <b>samo u memoriji</b>.` : rec ? `B je odbila, pa je odluka „poništi“. Ona se ne upisuje: kad zapisa nema, to već znači „poništi“.` : `B je odbila, pa je odluka „poništi“. A treba da bude otključana.` });
    if (crash === 3) return down(3, yes ? rec ? `Pad odmah posle odluke. Nijedna banka je još nije čula.` : `Pad odmah posle odluke. Bila je „potvrdi“, a nijedna banka je nije čula. Sa njom je nestala i memorija.` : `Pad pre nego što je A čula da se odustaje.`);
    finish("A", yes);
    s.snap({ act: "A", changed: yes ? "A" : undefined, title: yes ? "potvrdi" : "poništi", hl: ["self.from.finish(commit);"], say: yes ? `Druga faza. A izvršava obećano i otključava se. Stanje je ${code(s.bal.A)}. ${rec ? "" : "Odbiti ne može: obećala je."}` : `Druga faza. A briše obećanje i otključava račun, sa istim stanjem kao pre.` });
    if (crash === 4) return down(4, yes ? `Pad usred druge faze. A je izmenjena, a B još čeka. Zbir na računima je ${code(s.bal.A + s.bal.B)}, ali razlika <b>nije izgubljena</b>: stoji kao obećanje u B.` : `Pad usred druge faze. B nije ništa obećala, pa kod nje nema šta da se završi.`);
    if (yes) { finish("B", yes); s.snap({ act: "B", changed: "B", title: "potvrdi", hl: ["self.to.finish(commit);"], say: `B izvršava svoje: ${code(s.bal.B)}. Zbir je opet ${code(s.bal.A + s.bal.B)}.` }); }
    end({ note: yes ? "prenos gotov" : "prenosa nema", say: yes ? `Obe su izmenjene i nijedna nije zaključana. ${rec ? "Zapis ovog puta nije zatrebao, a morao je da bude upisan." : "Bez pada se ovaj oblik ne razlikuje od onog sa zapisom."}` : `Prenos je odbijen, računi su kao pre, i ništa nije zaključano.` });
    return s.f;
  }

  const noRecord = {
    id: "bez-zapisa", tab: "2. Dve faze", name: "Dve faze, odluka u memoriji", file: "no_record", title: "Prvo svi obećaju, pa svi izvrše", height: 310,
    lead: "Banka prvo obeća izmenu i zaključa račun, a izvrši je tek kad stigne odluka. Novac više ne može da nestane. Ali ako koordinator zaboravi odluku, račun ostaje zaključan.",
    pro: "Novac se ne gubi: ono što nije izvršeno, stoji kao obećanje", con: "Pad koordinatora ostavi račune zaključane, i niko nema pravo da ih otključa",
    article: [
      ["Dve faze", `
        <p>U prvoj se pita, i „da“ je obaveza. U drugoj se saopšti odluka, i banka više ne sme da je odbije. Između njih postoji trenutak u kome <b>niko ništa nije promenio, a svi mogu</b>. Tu se odlučuje za obe odjednom.</p>`],
      ["Šta obećanje stvarno znači", `
        <p>Banka ga upiše na svoj disk, pa važi i posle <i>njenog</i> pada. I drži račun zaključan, jer bi tuđa izmena mogla da ga učini neizvršivim. Bez oba dela „da“ je isto što i obično pitanje iz prethodnog rešenja.</p>`],
      ["Zašto banka ne sme sama da odustane", `
        <p>Kad je obećala, ne zna kakva je odluka. Možda je druga banka već dobila „potvrdi“. Ako ova posle isteka roka poništi, prenos je urađen dopola. Baš to radi test <code>giving_up_alone_breaks_the_transfer</code>, a prikazano je u tabu „Dublje“.</p>`],
      ["Može li da pita drugu banku", `
        <p>Ponekad pomogne. Ako je druga već izvršila, odluka je sigurno bila „potvrdi“. Ako druga nije ni pitana ili je odbila, sigurno je „poništi“. Ali kad su <b>obe</b> obećale i nijedna nije čula odluku, nijedna ne zna ništa više od druge. To je primer sa padom na mestu 2 ili 3.</p>`],
    ],
    frames: (input) => phases(input, false),
    draw: drawBanks("memory"),
  };

  const recorded = {
    id: "zapis", tab: "3. Dve faze i zapis", name: "Two-phase commit sa zapisom odluke", file: "recorded", title: "Odluka se upiše pre nego što se saopšti", height: 310, best: true,
    lead: "Koordinator pre druge faze upiše „potvrdi“ na svoj disk. Posle pada pročita zapis i završi posao. Ako zapisa nema, poništi.",
    pro: "Posle oporavka su izmenjene obe banke ili nijedna, ma gde bio pad", con: "Računi stoje zaključani dok se koordinator ne vrati, a sve banke moraju da umeju obe faze",
    article: [
      ["Jedan upis koji odlučuje", `
        <p>Problem je od početka bio što su izmene dve, a nijedan upis ih ne obuhvata. Sada postoji taj upis: red u zapisu koordinatora. Pre njega je prenos nepostojeći, posle njega je gotov. Sve ostalo je samo saopštavanje, i može da se ponovi koliko god puta treba.</p>`],
      ["Zašto odsustvo zapisa znači „poništi“", `
        <p>„Potvrdi“ se saopštava tek <i>posle</i> upisa. Zato, ako zapisa nema, sigurno je da nijedna banka nije izmenila račun. Poništavanje je tada bezbedno, a odluku „poništi“ nije potrebno ni upisivati. Ovo pravilo se zove <i>presumed abort</i>.</p>`],
      ["Zašto oporavak sme da se ponovi", `
        <p><code>finish</code> bez obećanja ne radi ništa. Ako koordinator padne i usred oporavka, sledeći put kreće ispočetka, a banka koja je svoje već izvršila neće ga izvršiti drugi put. Test <code>recorded_is_all_or_nothing</code> prolazi svako mesto pada, i svaki put oporavak pušta dvaput.</p>`],
      ["Šta zapis ne rešava", `
        <p>Vreme. Između pada i povratka koordinatora računi su zaključani. Ako mu je otkazao disk, ostaju zaključani dok ih neko ručno ne reši, i taj neko mora da zna odluku. Zato se dogovor u dve faze zove i <b>blokirajući</b>.</p>
        <p>Izlaz je koordinator koji i sam ima više primeraka, pa jedan nastavi kad drugi stane. To je već mnogo veći sistem.</p>`],
      ["Kada zapis sme da se obriše", `
        <p>Tek kad su <b>obe</b> banke javile da su izvršile. Ranije obrisan zapis pri oporavku znači „poništi“, i to za prenos koji je potvrđen. U kodu na ovoj stranici se ne briše.</p>`],
      ["Detalji u Rustu", `
        <p><code>self.promised.take()</code> vrati obećanje i u istom potezu isprazni polje. Zato ne postoji put na kom bi izmena bila izvršena, a obećanje ostalo.</p>
        <p>U <code>recover</code> petlja ide kroz <code>[&amp;mut self.from, &amp;mut self.to]</code>, dve odvojene pozajmice polja, a uz njih čita <code>self.record</code>. Prolazi jer su to tri različita polja; o tome je <a href="../../rust_patterns/split_borrows/index.html">Split borrows</a>.</p>
        <p><code>checked_add_signed</code> vraća <code>None</code> i kad bi stanje palo ispod nule. Tako ista funkcija <code>prepare</code> proverava i isplatu i uplatu.</p>`],
    ],
    frames: (input) => phases(input, true),
    draw: drawBanks("record"),
  };

  const compare = {
    verdictTitle: "Izabrano: dve faze sa zapisom odluke",
    verdict: () => `<p>Jedino rešenje kod kog posle oporavka važi oba pravila: izmenjene su obe banke ili nijedna, i ništa ne ostaje zaključano. Prvo rešenje gubi novac, a drugo ostavi račune trajno zaključane.</p>
      <ul><li><b>Gde izabrano gubi:</b> na raspoloživosti. Dok koordinatora nema, zaključani računi čekaju, i to baš oni koji su usred prenosa. Prvo rešenje nikad nikoga ne zaustavlja.</li>
      <li><b>I gde još:</b> svaka strana mora da ume da obeća i da obećanje čuva. Tuđi servis preko mreže to obično ne nudi. Tada ostaje <a href="../saga/index.html">Saga</a>.</li>
      <li><b>Kada ga ne uzimati:</b> kad oba računa mogu u istu bazu. Obična transakcija radi isto, a nema ni koordinatora ni čekanja na njega.</li>
      <li><b>I kad druga strana ne može da odbije:</b> dovoljan je <a href="../outbox/index.html">outbox</a>.</li>
      <li><b>Brzina nije merena.</b> Dve faze znače i dva obilaska svih strana umesto jednog, a koliko to traje, zavisi od mreže.</li></ul>`,
    article: [
      ["Pad na svakom mestu", `
        <p>Na A je 1000, na B 500, prenosi se 300. Zapisano je: A, B, i u zagradi šta je ostalo zaključano.</p>
        <table><thead><tr><th>pad</th><th>jedna pa druga</th><th>dve faze</th><th>dve faze i zapis</th></tr></thead><tbody>
        <tr><td>posle prvog odgovora</td><td>1000, 500</td><td>1000, 500 (<b>A</b>)</td><td>1000, 500</td></tr>
        <tr><td>posle oba odgovora</td><td>1000, 500</td><td>1000, 500 (<b>A i B</b>)</td><td>1000, 500</td></tr>
        <tr><td>posle odluke</td><td>1000, 500</td><td>1000, 500 (<b>A i B</b>)</td><td>700, 800</td></tr>
        <tr><td>posle prve izmene</td><td><b>700, 500</b></td><td>700, 500 (<b>B</b>)</td><td>700, 800</td></tr>
        <tr><td>nema pada</td><td>700, 800</td><td>700, 800</td><td>700, 800</td></tr></tbody></table>
        <p>Prvo rešenje strada na jednom mestu od četiri, a drugo na <b>svakom</b>. Dve faze bez zapisa su zato u jednom smislu gore od najprostijeg koda: novac čuvaju, ali račun zaključaju. Prve dve kolone proverava test <code>every_crash_in_the_first_two</code>, a treću <code>recorded_is_all_or_nothing</code>.</p>`],
      ["Two-phase commit ili saga", `
        <table><thead><tr><th></th><th>two-phase commit</th><th>saga</th></tr></thead><tbody>
        <tr><td>dok posao traje, drugi</td><td>čekaju na zaključanom</td><td>vide međustanje</td></tr>
        <tr><td>jedna strana odbije</td><td>ništa nije ni urađeno</td><td>urađeno se poništava novim koracima</td></tr>
        <tr><td>koordinator stane</td><td>računi stoje zaključani</td><td>posao stoji na pola, ali ništa nije zaključano</td></tr>
        <tr><td>šta strane moraju da umeju</td><td>obećanje koje preživi pad</td><td>korak i njegovo poništavanje</td></tr>
        <tr><td>koliko sme da traje</td><td>što kraće</td><td>i danima</td></tr></tbody></table>
        <p>Pravilo za izbor: nekoliko sopstvenih baza koje podržavaju obe faze, a međustanje niko ne sme da vidi, znači two-phase commit. Tuđi servisi ili posao koji dugo traje znači saga.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>jedna pa druga</th><th>dve faze i zapis</th></tr></thead><tbody>
        <tr><td>treća banka, za proviziju</td><td>još jedno mesto za gubitak</td><td>još jedno obećanje, ista jedna odluka</td></tr>
        <tr><td>gde je zapelo?</td><td>porede se računi obe banke</td><td>spisak obećanja kod svake banke</td></tr>
        <tr><td>koordinator sme da stoji jedan sat</td><td>ne smeta, ako nije bio usred prenosa</td><td>računi usred prenosa stoje jedan sat</td></tr>
        <tr><td>druga strana je servis bez obećanja</td><td>radi</td><td>ne može</td></tr>
        <tr><td>dva prenosa sa istog računa odjednom</td><td>oba prođu proveru</td><td>drugi dobije „ne“ dok prvi traje</td></tr></tbody></table>`],
      ["Iz stvarnih sistema", `
        <p>PostgreSQL ima baš ove dve faze kao naredbe: <a href="https://www.postgresql.org/docs/current/sql-prepare-transaction.html"><code>PREPARE TRANSACTION</code></a>, pa <code>COMMIT PREPARED</code> ili <code>ROLLBACK PREPARED</code>. Obećanje je na disku, i može da ga završi bilo koja veza, a ne samo ona koja ga je napravila.</p>
        <p>Ista stranica i upozorava: takva transakcija i dalje <b>drži sve što je zaključala</b>, naredba nije namenjena običnim programima nego upravljačima transakcija, i ako takvog nema, najbolje je da ostane isključena. Ono što trenutno čeka vidi se u <a href="https://www.postgresql.org/docs/current/two-phase.html"><code>pg_prepared_xacts</code></a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Pad banke.</b> Pre obećanja: koordinator ne dobije odgovor, i to računa kao „ne“. Posle obećanja: banka ga po pokretanju nađe na svom disku i čeka odluku.</li>
        <li><b>Izgubljena poruka.</b> Koordinator ponavlja odluku dok banka ne potvrdi da ju je izvršila. Ponavljanje ne šteti, iz istog razloga kao kod oporavka.</li>
        <li><b>Čekanje u krug.</b> Dva prenosa u suprotnim smerovima mogu da zaključaju po jedan račun i traže drugi. Ovde drugi odmah dobije „ne“, pa čekanja u krug nema. Zbog toga prenos nekad propadne bez pravog razloga, i ponovi se.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Ko šta čuva na disku", height: 250,
    frames: () => [
      { on: ["a", "b"], say: "<b>Učesnici</b> čuvaju svoj račun i svoje obećanje. Jedan za drugog ne znaju." },
      { on: ["c", "r"], say: "<b>Koordinator</b> čuva samo jedno: brojeve prenosa koji su potvrđeni. Iznosi mu za oporavak ne trebaju, jer su u obećanjima." },
      { on: ["c", "a", "b"], one: true, say: "<b>Prva faza</b>: pitanje ide svima, i svako „da“ zaključa jedan račun. Dovoljno je jedno „ne“ da se odustane." },
      { on: ["r"], point: true, say: "<b>Tačka odluke</b> je jedan upis, na jednom mestu. Levo od nje sve može da se poništi, desno sve mora da se završi." },
      { on: ["c", "a", "b"], two: true, say: "<b>Druga faza</b>: ista odluka ide svima, i ponavlja se dok je svi ne izvrše." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), C = { x: 290, y: 16, w: 180, h: 60 }, R = { x: 570, y: 16, w: 170, h: 60 }, A = { x: 90, y: 160, w: 210, h: 66 }, B = { x: 460, y: 160, w: 210, h: 66 }, go = f.one || f.two;
      return [...box("c", C, "koordinator", { lines: [f.one ? "možeš li?" : f.two ? "potvrdi" : "vodi prenos"], state: st("c") }), ...box("r", R, "zapis", { lines: ["potvrđeni prenosi"], state: f.point ? "found" : st("r") }), ...box("a", A, "banka A", { lines: ["račun i obećanje"], state: st("a") }), ...box("b", B, "banka B", { lines: ["račun i obećanje"], state: st("b") }),
        ...wire("cr", C, R, { state: f.on.includes("r") ? "active" : "idle" }), ...wire("ca", C, A, { state: go ? "active" : "idle" }), ...wire("cb", C, B, { state: go ? "active" : "idle" }),
        mark.text("t", 380, 128, f.one ? "1. faza" : f.two ? "2. faza" : f.point ? "odluka" : "", { anchor: "middle", size: 15, cls: "strong" })];
    },
  };
  const alone = {
    label: "Banka koja ne čeka odluku, nego sama odustane", height: 230,
    frames: () => [
      { a: "1000", b: "500", pa: "−300", pb: "+300", say: "Obe banke su obećale. Odluka je „potvrdi“, i već je zapisana." },
      { a: "700", b: "500", pb: "+300", say: "A je čula odluku i izvršila je. Koordinator pada, pa B ne čuje ništa." },
      { a: "700", b: "500", pb: "+300", wait: true, say: "Sat vremena kasnije B i dalje drži zaključan račun. Neko predloži: posle isteka roka neka se obećanje samo poništi." },
      { a: "700", b: "500", bad: true, say: "B poništi. Račun je otključan, a 300 je <b>nestalo</b>. Koordinator po povratku kaže „potvrdi“, ali B više nema šta da izvrši." },
      { a: "700", b: "800", good: true, say: "Zato B mora da čeka. Kad koordinator pročita zapis i ponovi odluku, prenos se završi. Rok sme da ima samo <b>prva</b> faza, pre obećanja." },
    ],
    draw(f) {
      const m = [];
      for (const [k, x, v, p] of [["A", 60, f.a, f.pa], ["B", 430, f.b, f.pb]]) {
        const lost = f.bad && k === "B";
        m.push(label(`l${k}`, x, 36, `banka ${k}`), mark.cell(`v${k}`, x, 48, 270, 44, `na računu ${v}`, { size: 16, state: lost ? "compare" : v === "700" || v === "800" ? "found" : "idle" }));
        m.push(mark.cell(`p${k}`, x, 102, 270, 44, p ? `obećano ${p}` : lost ? "sama poništila" : "", { size: 15, state: p ? (f.wait ? "compare" : "active") : lost ? "compare" : "ghost" }));
      }
      m.push(mark.text("s", 380, 192, f.bad ? "ukupno 1200, nedostaje 300" : f.good ? "ukupno 1500" : f.wait ? "B je zaključana već jedan sat" : f.pa ? "ukupno 1500" : "1200 na računima, 300 obećano", { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Two-phase commit", group: "Reliability", home: "architecture/index.html", strict: true, date: "2026-12-23",
    summary: "Izmena u dve baze: obe prvo obećaju i zaključaju, odluka se upiše na jednom mestu, pa se tek onda izvrši.",
    input: {
      fields: [{ id: "a", label: "na računu A", size: 5 }, { id: "b", label: "na računu B", size: 5 }, { id: "amount", label: "iznos", size: 5 }, { id: "max", label: "B najviše", size: 5 }, { id: "crash", label: "pad na mestu 1–4 (0: ne)", size: 3 }],
      presets: [
        { label: "Pad posle prve izmene", values: { a: "1000", b: "500", amount: "300", max: "1000", crash: "4" } },
        { label: "Pad posle odluke", values: { a: "1000", b: "500", amount: "300", max: "1000", crash: "3" } },
        { label: "Pad pre odluke", values: { a: "1000", b: "500", amount: "300", max: "1000", crash: "2" } },
        { label: "B odbije, pa pad", values: { a: "1000", b: "800", amount: "300", max: "1000", crash: "2" } },
        { label: "Bez pada", values: { a: "1000", b: "500", amount: "300", max: "1000", crash: "0" } },
      ],
      parse(v) {
        const num = (k, what) => { if (!/^\d{1,4}$/.test(v[k].trim())) throw new Error(`${what}: ceo broj od 0 do 9999.`); return +v[k]; };
        const a = num("a", "Na računu A"), b = num("b", "Na računu B"), amount = num("amount", "Iznos"), max = num("max", "B najviše"), crash = num("crash", "Pad");
        if (amount < 1 || amount > a) throw new Error("Iznos mora da bude bar 1, i najviše onoliko koliko ima na računu A.");
        if (b > max) throw new Error("Na računu B već je više od dozvoljenog.");
        if (crash > 4) throw new Error("Pad: 1 posle prvog odgovora, 2 posle oba, 3 posle odluke, 4 posle prve izmene, 0 bez pada.");
        return { a, b, amount, max, crash };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), a = 1 + pick(5000), b = pick(4000);
        return { a, b, amount: 1 + pick(a), max: Math.min(9999, b + pick(5000)), crash: pick(5) };
      },
      // Ishod po mestu pada, bez kadrova: ko je izmenjen, i ko je ostao zaključan.
      valid({ a, b, amount, max, crash }, answer, scene) {
        if (scene.id === "zadatak") return answer === `zbir pre ${a + b}; usred prenosa ${a + b - amount} ili ${a + b + amount}`;
        const yes = b + amount <= max, both = ends(a - amount, b + amount, []), none = ends(a, b, []), half = (l) => ends(a - amount, b, l);
        const want = {
          redom: !yes ? none : [both, none, none, none, half([])][crash],
          "bez-zapisa": !yes ? (crash > 0 && crash < 4 ? ends(a, b, ["A"]) : none) : [both, ends(a, b, ["A"]), ends(a, b, ["A", "B"]), ends(a, b, ["A", "B"]), half(["B"])][crash],
          zapis: yes && ![1, 2].includes(crash) ? both : none,
        }[scene.id];
        return answer === want;
      },
    },
    scenes: [task, plain, noRecord, recorded],
    compare,
    deep: {
      title: "Two-phase commit, dublje",
      figures: { "Struktura": roles, "Rešenje": alone },
      article: [
        ["Problem", `
          <p>Dva sistema treba da se slože oko jedne stvari, a svaki odlučuje samo za sebe i svaki sme da odbije. Ako prvi krene pre nego što drugi pristane, možda je krenuo uzalud. Ako oba čekaju jedan drugog, niko ne kreće.</p>`],
        ["Rešenje", `
          <p>Pristanak i izvršenje se razdvoje. Pristanak je obavezujući, ali ništa ne menja. Kad ih sve skupi, koordinator jednim upisom odluči za sve.</p>
          <p>Cena je čekanje: ko je pristao, vezan je dok ne čuje odluku. Slika pokazuje zašto se taj čvor ne sme preseći isticanjem roka.</p>`],
        ["Analogija", `
          <p>Kupovina stana uz istovremenu prodaju starog. Beležnik prvo uzme potpisan ugovor od svake strane. Potpis obavezuje, ali se ništa još nije preselilo. Tek kad ima sve potpise, upiše u knjigu da posao važi. Ako mu pozli pre upisa, posla nema. Ako mu pozli posle, njegova zamena otvori knjigu i završi. A dok zamena ne dođe, niko od potpisnika ne sme da proda stan nekom drugom.</p>`],
        ["Struktura", `
          <ul><li><b>Učesnik</b>: <code>prepare</code>, koji zaključa i obeća, i <code>finish</code>, koji izvrši ili poništi.</li>
          <li><b>Koordinator</b>: skuplja odgovore, odlučuje, i ponavlja odluku dok je svi ne izvrše.</li>
          <li><b>Zapis</b>: potvrđeni prenosi. Mora na disk pre prve poruke „potvrdi“.</li>
          <li><b>Broj prenosa</b>: po njemu banka i koordinator posle pada znaju da govore o istom poslu.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Dve ili tri baze, sve u sopstvenoj kući, i sve podržavaju obe faze.</li>
          <li>Međustanje ne sme niko da vidi, ni na trenutak.</li>
          <li>Posao traje kratko, pa zaključano ne smeta drugima.</li></ul>
          <p>Ne primenjuje se preko granice firme. Tuđem koordinatoru niko ne daje pravo da mu drži zaključane redove.</p>`],
        ["Kako se implementira", `
          <ol><li>Prvo proveri može li sve u jednu bazu. To je jeftinije od svega ostalog.</li>
          <li>Uzmi gotov upravljač transakcija. Kod sa ove stranice pokazuje ideju, a ne sve kvarove mreže.</li>
          <li>Rok stavi na prvu fazu: ko ne odgovori, računa se kao „ne“. Na drugu fazu nema roka, samo ponavljanje.</li>
          <li>Odluku upiši i sačekaj da stvarno bude na disku, pa tek onda šalji. Kako se to radi, piše na stranici <a href="../write_ahead_log/index.html">Write-ahead log</a>.</li>
          <li>Nadziri obećanja starija od nekoliko sekundi. Svako takvo znači zaključane redove i koordinatora koji ne radi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> odbijanje ne košta ništa, jer ništa nije ni promenjeno. Sagi tada treba novac da vrati.</li>
          <li><b>Za:</b> posle oporavka nema „možda“: iz jednog zapisa se zna ishod za sve.</li>
          <li><b>Protiv:</b> svaki učesnik zavisi od koordinatora i od najsporijeg među ostalima.</li>
          <li><b>Protiv:</b> što je učesnika više, veća je verovatnoća da bar jedan ne odgovori, pa prenos propadne.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../saga/index.html"><b>Saga</b></a> rešava isti problem bez zaključavanja, a plaća ga međustanjem koje svi vide.</li>
          <li><a href="../outbox/index.html"><b>Transactional outbox</b></a> je dovoljan kad druga strana ne može da odbije.</li>
          <li><a href="../write_ahead_log/index.html"><b>Write-ahead log</b></a>: ista ideja u jednoj bazi. Jedan upis odluči, a ostalo se posle pada dovrši iz zapisa.</li>
          <li><a href="../lease_fencing/index.html"><b>Lease with fencing token</b></a>: zaključavanje koje istekne samo. Ovde baš to ne sme, i figura pokazuje zašto.</li>
          <li><a href="../optimistic_concurrency/index.html"><b>Optimistic concurrency</b></a>: unutar jedne baze često može i bez zaključavanja.</li><li><a href="../deadline_propagation/index.html"><b>Deadline propagation</b></a>: rok sme da prekine posao samo pre odluke, a ne posle nje.</li><li><a href="../quorum/index.html"><b>Quorum reads and writes</b></a>: tamo je dovoljna većina kopija, a ovde moraju da pristanu svi.</li></ul>`],
      ],
    },
  });
})();
