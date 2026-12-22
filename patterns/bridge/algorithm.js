// Bridge (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire, token } = diagram;
  // Dve nezavisne strane, iste kao u src/bridge.rs.
  const KINDS = { podsetnik: { type: "Reminder", times: 1, rule: "jednom" }, uzbuna: { type: "Alarm", times: 3, rule: "HITNO, 3 puta" } };
  const CHANNELS = { sms: { type: "Sms", rule: "komadi od 20" }, mejl: { type: "Mail", rule: "ceo tekst" }, push: { type: "Push", rule: "ceo tekst" } };
  const KN = Object.keys(KINDS), CN = Object.keys(CHANNELS);
  const TYPE = (n) => `${CHANNELS[n.channel].type}${KINDS[n.kind].type}`;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const worded = (kind, text) => (kind === "uzbuna" ? `HITNO: ${text}` : text);
  /** Komadi jedne isporuke, kao `deliver` u kodu. */
  const pieces = (channel, text) => {
    const s = [...text];
    return channel === "sms" ? Array.from({ length: Math.ceil(s.length / 20) }, (_, i) => s.slice(i * 20, i * 20 + 20).join("")) : [text];
  };
  const isBad = (n) => n.kind === "uzbuna" && n.channel === "push";
  const count = (text, n, broken) => pieces(n.channel, worded(n.kind, text)).length * (broken && isBad(n) ? 1 : KINDS[n.kind].times);
  const total = ({ text, notices }, broken = false) => notices.reduce((s, n) => s + count(text, n, broken), 0);

  /** Spisak obaveštenja na dnu, sa brojem poslatih poruka ispod obrađenih. */
  const list = (input, done, now, y, broken) => {
    const n = input.notices.length, w = 164, x = (i) => (W - (n * (w + 12) - 12)) / 2 + i * (w + 12);
    return input.notices.flatMap((o, i) => {
      const bad = broken && isBad(o);
      return [mark.cell(`o${i}`, x(i), y, w, 32, `${o.kind} ${o.channel}`, { size: 14, state: i === now ? "active" : i < done ? (bad ? "compare" : "seen") : "idle" }),
        ...(i < done ? [mark.text(`on${i}`, x(i) + w / 2, y + 51, `poslato: ${count(input.text, o, broken)}`, { anchor: "middle", size: 13, cls: bad ? "strong" : "" })] : [])];
    });
  };
  /** Komadi jednog kruga slanja, baš onakvi kakve primalac vidi. */
  const parts = (n, text, y, times) => {
    const ps = pieces(n.channel, worded(n.kind, text)), w = (p) => Math.max(40, diagram.width(p, 12) + 14), all = ps.reduce((s, p) => s + w(p) + 8, -8);
    let x = (W - all) / 2;
    return [mark.text("pt", W / 2, y - 10, `primalac dobija, ${times === 1 ? "jednom" : `${times} puta`}`, { anchor: "middle", cls: "label", size: 14 }),
      ...ps.map((p, i) => { const c = mark.cell(`pc${i}`, x, y, w(p), 28, p, { size: 12, state: "found" }); x += w(p) + 8; return c; })];
  };

  // ---------- 0. zadatak ----------
  const G = { x: 176, y: 62, w: 130, h: 50, gx: 12, gy: 12 };
  const cellAt = (r, c) => ({ x: G.x + c * (G.w + G.gx), y: G.y + r * (G.h + G.gy), w: G.w, h: G.h });
  const ALL_K = [...KN, "izveštaj"];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve osobine koje se množe", height: 350,
    lead: "Obaveštenje ima vrstu (podsetnik ili uzbuna) i kanal (sms, mejl, push). Vrsta određuje šta se i koliko puta šalje, a kanal kako tekst stigne. Svaka vrsta mora da radi sa svakim kanalom.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je tekst i spisak obaveštenja, svako sa vrstom i kanalom. Pravila su četiri:</p>
        <ul><li><b>podsetnik</b> šalje tekst jednom,</li><li><b>uzbuna</b> ispred teksta stavlja <code>HITNO: </code> i šalje ga tri puta,</li>
        <li><b>sms</b> deli tekst na komade od najviše 20 znakova (pravi prima 160, ali se na kratkom primeru podela ne bi videla),</li><li><b>mejl</b> i <b>push</b> šalju ceo tekst odjednom.</li></ul>
        <p>Izlaz je ukupan broj poslatih poruka.</p>`],
      ["Zašto pravila nisu sasvim odvojena", `
        <p>Za uzbunu preko sms-a tekst se prvo produži, pa tek onda deli. <code>Voda u podrumu, zgrada 3</code> ima 24 znaka, a sa dodatkom 31, dakle dva komada. Puta tri, to je šest poruka. Vrsta i kanal utiču na isti broj, ali nijedno ne mora da zna <i>kako</i> ono drugo radi: vrsta daje gotov tekst, a kanal ga isporuči.</p>`],
      ["Zašto broj kombinacija zavara", `
        <p>Sa dve vrste i dva kanala tipova je četiri, i to izgleda podnošljivo. Razlika je u rastu: nov kanal dodaje onoliko tipova koliko ima vrsta, a nova vrsta onoliko koliko ima kanala. Za pet vrsta i šest kanala to je 30 tipova, a nezavisnih pravila je samo 11.</p>`],
    ],
    frames(input) {
      const n = input.notices[0], whole = worded(n.kind, input.text), f = [];
      f.push({ k: 2, c: 2, say: `Dve vrste i dva kanala daju četiri kombinacije. Najbliža zamisao je po jedan tip za svaku.` });
      f.push({ k: 2, c: 2, row: 1, say: `Pravilo vrste važi za <b>ceo red</b>: svaka uzbuna ima ${code("HITNO: ")} i šalje se tri puta, ma kuda išla.` });
      f.push({ k: 2, c: 2, col: 0, say: `Pravilo kanala važi za <b>celu kolonu</b>: svaki sms se deli na komade od 20 znakova, ma šta pisalo.` });
      f.push({ k: 2, c: 3, newCol: true, say: `Stiže novi kanal, ${code("push")}. Pravilo je jedno, a tipova je potrebno onoliko koliko ima vrsta: još 2.` });
      f.push({ k: 2, c: 3, one: n, say: `Svako polje ponavlja oba pravila, i svog reda i svoje kolone. ${code(`${n.kind} ${n.channel}`)} za tekst od ${code([...whole].length)} znakova šalje poruka: ${code(count(input.text, n))}.` });
      f.push({ k: 3, c: 3, newRow: true, sum: true, answer: total(input), say: `Nova vrsta traži još 3 tipa, pa ih je ukupno 9, a pravila ima 3 + 3. Tražimo oblik u kome se pravila <b>sabiraju</b>, a ne množe. Za ovaj spisak treba da ode poruka: ${code(total(input))}.` });
      return f;
    },
    draw(f, input) {
      const m = [];
      for (let c = 0; c < f.c; c++) m.push(mark.text(`c${c}`, cellAt(0, c).x + G.w / 2, 48, CN[c], { anchor: "middle", size: 15, cls: "strong" }));
      for (let r = 0; r < f.k; r++) {
        m.push(mark.text(`k${r}`, 160, cellAt(r, 0).y + 30, ALL_K[r], { anchor: "end", size: 15, cls: "strong" }));
        for (let c = 0; c < f.c; c++) {
          const on = f.row === r || f.col === c || (f.newCol && c === 2) || (f.newRow && r === 2) || (f.one && KN[r] === f.one.kind && CN[c] === f.one.channel);
          const note = f.row === r ? [KINDS[KN[r]].rule] : f.col === c ? [CHANNELS[CN[c]].rule] : f.newCol && c === 2 || f.newRow && r === 2 ? ["nov tip"] : ["tip"];
          m.push(...box(`g${r}${c}`, cellAt(r, c), r === 2 ? `${CHANNELS[CN[c]].type}Report` : CHANNELS[CN[c]].type + KINDS[KN[r]].type, { lines: note, size: 12, state: on ? (f.newCol || f.newRow ? "compare" : "active") : "idle" }));
        }
      }
      m.push(mark.text("tl", 620, 84, "tipova", { cls: "label", size: 14 }), mark.text("tn", 620, 112, `${f.k} × ${f.c} = ${f.k * f.c}`, { size: 18, cls: "strong" }));
      if (f.c === 3) m.push(mark.text("rl", 620, 150, "pravila", { cls: "label", size: 14 }), mark.text("rn", 620, 178, `${f.k} + ${f.c} = ${f.k + f.c}`, { size: 18, cls: "strong" }));
      if (f.one) m.push(...parts(f.one, input.text, 230, KINDS[f.one.kind].times));
      m.push(...list(input, f.sum ? input.notices.length : 0, -1, 284, false));
      return m;
    },
  };

  // ---------- 1. mreža tipova ----------
  const GO = { SmsReminder: "for piece in letters.chunks(20) {", SmsAlarm: "for part in letters.chunks(20) {", MailReminder: 'out.push(format!("mejl: {text}"));', MailAlarm: "for _round in 0..3 {", PushReminder: 'out.push(format!("push: {text}"));', PushAlarm: 'out.push(format!("push: HITNO: {text}"));' };
  const gridCells = (look) => KN.flatMap((k, r) => CN.flatMap((c, i) => {
    const { state, note } = look(k, c);
    return box(`g${r}${i}`, cellAt(r, i), CHANNELS[c].type + KINDS[k].type, { lines: [note], size: 12, state });
  }));
  const heads = () => [...CN.map((c, i) => mark.text(`c${i}`, cellAt(0, i).x + G.w / 2, 48, c, { anchor: "middle", size: 15, cls: "strong" })), ...KN.map((k, r) => mark.text(`k${r}`, 160, cellAt(r, 0).y + 30, k, { anchor: "end", size: 15, cls: "strong" }))];
  const grid = {
    id: "mreza", tab: "1. Bez obrasca", name: "Tip po kombinaciji", file: "grid", title: "Šest tipova, i u svakom oba pravila", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Svaka kombinacija dobija svoju strukturu. Prve dve su napisane pažljivo, ostale su prepisane. Kad je uvedeno pravilo „uzbuna ide tri puta“, trebalo je obići ceo red, a jedno polje je preskočeno.",
    pro: "Svaka kombinacija može da ima nešto sasvim svoje; za dve vrste i jedan kanal najkraće", con: "Broj tipova je proizvod; svako pravilo stoji na više mesta i prepisi se vremenom raziđu",
    article: [
      ["Zašto ovako počne", `
        <p>Prvi dan postoje samo <code>SmsReminder</code> i <code>SmsAlarm</code>, i to su dva poštena, kratka tipa. Svaki sledeći kanal dolazi sa rečenicom „isto kao sms, samo…“, pa je prepisivanje najbrži put.</p>`],
      ["Šta tačno puca", `
        <p><code>PushAlarm</code> ima <code>HITNO</code>, a nema petlju. Prevodilac ne može da pomogne: tip je ispravan, trait je ispunjen, i samo mi znamo da bi trebalo da liči na <code>SmsAlarm</code>. Uzbuna ode jednom, i to se primeti tek kad je neko prečuje.</p>`],
      ["Zašto zajednička funkcija ne rešava sve", `
        <p>Podela na komade može da se izdvoji u funkciju, i to odmah uklanja jedan prepis. Petlja od tri kruga takođe. Kad se izdvoje sva pravila kolona i sva pravila redova, u tipovima ostaje samo „uzmi to i to“. To je već most, uz šest tipova viška.</p>`],
      ["Složenost", "<p>Za n poslatih znakova, svako rešenje na ovoj stranici pravi iste poruke, pa su vreme i memorija srazmerni onome što se šalje. Razlika je u broju mesta u kodu: 6 tipova i 6 grana u <code>make</code>.</p>"],
    ],
    frames(input) {
      const f = [{ done: 0, now: -1, hl: ["pub fn make(kind: &str, channel: &str) -> Option<Box<dyn Notice>> {"], say: `${code("make")} za svaki par ima svoju granu i svoj tip. U poljima piše koliko puta taj tip zaista šalje.` }];
      input.notices.forEach((n, i) => {
        const bad = isBad(n), c = count(input.text, n, true);
        f.push({ done: i + 1, now: i, hl: [GO[TYPE(n)]], say: bad
          ? `${code("PushAlarm")} šalje <b>jednom</b>. Poruka izgleda kao uzbuna, ali petlja od tri kruga nije prepisana. Treba ${code(count(input.text, n))}, poslato je ${code(c)}.`
          : `${code(TYPE(n))} šalje poruka: ${code(c)}. ${n.kind === "uzbuna" ? "Pravilo o hitnosti je u ovom tipu." : "Podsetnik ide jednom."}${n.channel === "sms" ? " Podela na komade takođe." : ""}` });
      });
      const sum = total(input, true), want = total(input);
      f.push({ done: input.notices.length, now: -1, end: true, sum, want, answer: sum, hl: ["// „HITNO“ je prepisano, a ponavljanje nije."], say: sum === want
        ? `Poslato je ${code(sum)}, koliko i treba, jer na spisku nema uzbune preko push-a. Greška u ${code("PushAlarm")} i dalje čeka.`
        : `Poslato je ${code(sum)}, a treba ${code(want)}. Pravilo „uzbuna ide tri puta“ je jedno, a u kodu stoji na tri mesta; jedno od njih nije ispravljeno.` });
      return f;
    },
    draw(f, input) {
      const n = input.notices[f.now];
      const m = [...heads(), ...gridCells((k, c) => {
        const bad = isBad({ kind: k, channel: c }), on = n && n.kind === k && n.channel === c;
        return { note: k === "uzbuna" ? (bad ? "samo 1 krug" : "3 kruga") : "1 krug", state: bad && (on || f.end) ? "compare" : on ? "active" : "idle" };
      })];
      if (n) m.push(...parts(n, input.text, 222, isBad(n) ? 1 : KINDS[n.kind].times));
      if (f.end) m.push(mark.text("sum", W / 2, 230, `poslato ${f.sum}, treba ${f.want}`, { anchor: "middle", size: 18, cls: "strong" }));
      m.push(...list(input, f.done, f.now, 276, true));
      return m;
    },
  };

  // ---------- 2. most ----------
  const KB = { podsetnik: { x: 24, y: 130, w: 190, h: 54 }, uzbuna: { x: 24, y: 54, w: 190, h: 54 } };
  const CB = { sms: { x: 546, y: 42, w: 190, h: 46 }, mejl: { x: 546, y: 98, w: 190, h: 46 }, push: { x: 546, y: 154, w: 190, h: 46 } };
  const NEW_C = { sms: '"sms" => Box::new(Sms),', mejl: '"mejl" => Box::new(Mail),', push: '"push" => Box::new(Push),' };
  const NEW_K = { podsetnik: '"podsetnik" => Box::new(Reminder { channel }),', uzbuna: '"uzbuna" => Box::new(Alarm { channel }),' };
  const CALL = { podsetnik: "self.channel.deliver(text, out);", uzbuna: "self.channel.deliver(&urgent, out);" };
  const RUN = { sms: "for piece in letters.chunks(20) {", mejl: 'out.push(format!("mejl: {text}"));', push: 'out.push(format!("push: {text}"));' };
  const bridge = {
    id: "most", tab: "2. Bridge", name: "Most", file: "bridge", title: "Vrsta drži kanal, i ništa više ne zna o njemu", height: 340,
    time: "O(n)", space: "O(n)", best: true,
    lead: "Vrste i kanali su dva odvojena spiska. Vrsta drži jedan kanal i zove njegovu jedinu metodu. Ta jedna veza zamenjuje celu mrežu tipova.",
    pro: "Pravila se sabiraju: nova vrsta ili nov kanal su jedan tip i jedna grana; spoj se bira dok program radi", con: "Osobina koja pripada baš paru (uzbuna samo za push) nema prirodno mesto; jedna alokacija i posredan poziv više",
    article: [
      ["Ideja", `
        <p>Uloge iz knjige: <code>Notice</code> sa tipovima <code>Reminder</code> i <code>Alarm</code> je strana koju program zove (<i>Abstraction</i>), <code>Channel</code> sa <code>Sms</code>, <code>Mail</code> i <code>Push</code> je strana koja obavlja posao (<i>Implementor</i>). Polje <code>channel</code> je most između njih.</p>
        <p>Strane nisu iste. Vrsta <b>odlučuje</b>, kanal <b>izvršava</b>. Zato strelica ide samo u jednom smeru: kanal ne zna ni da uzbune postoje.</p>`],
      ["Zašto preskočeno polje više ne može da nastane", `
        <p>Petlja od tri kruga stoji jednom, u <code>Alarm::send</code>. Uzbuna preko push-a nije poseban tip koji bi je mogao zaboraviti, nego isti taj <code>Alarm</code> sa drugim kanalom. Test uz stranicu pušta svih šest parova i potvrđuje da se od mreže tipova razlikuje tačno jedan.</p>`],
      ["Kako se bira granica", `
        <p>Najteže je odrediti šta prelazi most. Ovde je to gotov tekst: <code>deliver(text)</code>. Da smo napravili <code>send_alarm</code> i <code>send_reminder</code> na kanalu, svaki kanal bi ponovo znao sve vrste i mreža bi se vratila kroz metode.</p>
        <p>Dobra provera: ako dodaš vrstu, da li <code>Channel</code> dobija novu metodu? Ako da, granica je na pogrešnom mestu.</p>`],
      ["Zamke", `
        <ul><li><b>Izuzetak za par.</b> „Uzbuna preko mejla ide samo jednom“ ne pripada ni vrsti ni kanalu. Ako takvih ima nekoliko, smesti ih u <code>make</code>. Ako ih je mnogo, osobine nisu nezavisne i most nije dobar oblik.</li>
        <li><b>Curenje.</b> <code>if channel.is_sms()</code> unutar <code>Alarm</code> znači da vrsta opet zna kanale. Umesto toga pitaj za svojstvo koje ti treba, na primer najveću dužinu.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>Box&lt;dyn Channel&gt;</code> dozvoljava da naziv kanala stigne iz podešavanja: <code>make</code> prvo napravi kanal, pa ga premesti u vrstu. Dva <code>match</code>-a jedan za drugim imaju 2 + 3 grane umesto 2 × 3.</p>
        <p>Vlasništvo je jednostavno, jer svaka vrsta ima <i>svoj</i> kanal. Ako isti kanal treba da dele mnoga obaveštenja (recimo jedna veza ka serveru), polje postaje <code>Rc&lt;dyn Channel&gt;</code> ili <code>Arc</code>.</p>`],
      ["Složenost", "<p>Iste poruke kao i u prvom rešenju, uz jedan poziv preko pokazivača po krugu. Tipova je 5 umesto 6, a za pet vrsta i šest kanala bilo bi ih 11 umesto 30.</p>"],
    ],
    frames(input) {
      const f = [{ done: 0, now: -1, hl: ["pub trait Channel {"], say: `Levo su vrste, desno kanali. Između nema mreže, samo jedno polje ${code("channel")} u svakoj vrsti.` }];
      input.notices.forEach((n, i) => {
        const k = KINDS[n.kind], c = CHANNELS[n.channel], used = input.notices.slice(0, i);
        f.push({ done: i, now: i, at: "make", hl: [NEW_C[n.channel], NEW_K[n.kind]], say: i
          ? `${code(`${n.kind} ${n.channel}`)}: ${used.some((o) => o.kind === n.kind) ? "ista vrsta, druga veza" : "druga vrsta"}. Spaja se ${code(k.type)} sa ${code(c.type)}.`
          : `${code(`${n.kind} ${n.channel}`)}: prvo se napravi kanal ${code(c.type)}, pa se stavi u ${code(k.type)}. To su dve odvojene odluke.` });
        f.push({ done: i + 1, now: i, at: "run", hl: [CALL[n.kind], RUN[n.channel]], say: `${code(k.type)} sprema tekst i zove kanal ${k.times === 1 ? "jednom" : "tri puta"}. ${n.channel === "sms" ? `${code("Sms")} ga deli na komade i za vrstu ne zna.` : `${code(c.type)} ga šalje u komadu.`} Poslato: ${code(count(input.text, n))}.` });
      });
      const sum = total(input), was = total(input, true);
      f.push({ done: input.notices.length, now: -1, at: "end", answer: sum, hl: ["/// RefinedAbstraction: upadljivo i tri puta, ma koji kanal bio."], say: `Ukupno je otišlo ${code(sum)}.${was === sum ? "" : ` Mreža tipova je za isti spisak poslala ${code(was)}.`} Nov kanal bi bio jedna kutija desno i radio bi odmah sa obe vrste.` });
      return f;
    },
    draw(f, input) {
      const n = input.notices[f.now], m = [mark.text("a", 119, 30, "vrsta: šta i koliko puta", { anchor: "middle", cls: "label", size: 14 }), mark.text("b", 641, 30, "kanal: kako stigne", { anchor: "middle", cls: "label", size: 14 })];
      for (const k of KN) m.push(...box(`k${k}`, KB[k], KINDS[k].type, { lines: [KINDS[k].rule], state: n?.kind === k ? "active" : "idle" }));
      for (const c of CN) m.push(...box(`c${c}`, CB[c], CHANNELS[c].type, { lines: [CHANNELS[c].rule], state: n?.channel === c ? (f.at === "run" ? "found" : "active") : "idle" }));
      if (f.at === "end") m.push(...box("nc", { x: 546, y: 210, w: 190, h: 46 }, "Log", { lines: ["nov kanal, 1 tip"], state: "ghost" }));
      if (n) {
        // Most: od izabrane vrste do izabranog kanala, prekinut oko natpisa na sredini.
        const a = KB[n.kind], b = CB[n.channel], x1 = a.x + a.w + 2, y1 = a.y + a.h / 2, x2 = b.x - 3, y2 = b.y + b.h / 2, label = f.at === "make" ? "channel" : `deliver × ${KINDS[n.kind].times}`;
        const at = (x) => y1 + (y2 - y1) * (x - x1) / (x2 - x1), mid = (x1 + x2) / 2, half = diagram.width(label, 13) / 2 + 10, state = f.at === "run" ? "found" : "active";
        m.push(mark.link("br1", x1, y1, mid - half, at(mid - half), { state }), token("msg", mid, at(mid), label, { state }), mark.link("br2", mid + half, at(mid + half), x2, y2, { arrow: true, state }));
      } else if (f.at !== "end") m.push(mark.link("br1", 220, 121, 276, 121), mark.text("br", W / 2, 126, "Box<dyn Channel>", { anchor: "middle", size: 14, cls: "strong" }), mark.link("br2", 484, 121, 540, 121, { arrow: true }));
      if (f.at === "run") m.push(...parts(n, input.text, 230, KINDS[n.kind].times));
      if (f.at === "end") m.push(mark.text("sum", W / 2, 244, `poslato ${total(input)}`, { anchor: "middle", size: 18, cls: "strong" }));
      m.push(...list(input, f.done, f.now, 276, false));
      return m;
    },
  };

  // ---------- 3. generički parametar ----------
  const MK = { sms: '"sms" => build(kind, Sms),', mejl: '"mejl" => build(kind, Mail),', push: '"push" => build(kind, Push),' };
  const generic = {
    id: "parametar", tab: "3. Generički parametar", name: "Generički parametar", file: "generic", title: "Mrežu pravi prevodilac, a ne mi", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Umesto kutije sa nepoznatim kanalom, kanal postaje deo tipa: <code>Alarm&lt;Sms&gt;</code>. Napisano je isto dva plus tri, a šest konkretnih tipova nastaje samo od sebe.",
    pro: "Poziv kanala je poznat pri prevođenju; nema alokacije kad se i spoj zna unapred", con: "Kanal iz podešavanja traži još jedan sloj (build); svaka kombinacija je poseban prevod istog koda",
    article: [
      ["Po čemu je drugačije", `
        <p>Pravila su na istim mestima kao kod mosta. Drugačije je <b>kada</b> se strane spoje. <code>Box&lt;dyn Channel&gt;</code> se bira dok program radi, a <code>Alarm&lt;Sms&gt;</code> je spojen već pri prevođenju i posle toga ne može da promeni kanal.</p>`],
      ["Odakle ponovo šest tipova", `
        <p>Za svaki par koji se negde koristi prevodilac napravi posebnu kopiju koda. Funkcija <code>build&lt;C&gt;</code> pominje obe vrste, a <code>make</code> je zove za sva tri kanala, pa nastaje svih šest. Tabela je ista kao u prvom rešenju, ali nijedno polje ne može da odstupi, jer su sva napravljena od istog predloška.</p>`],
      ["Gde se plaća", `
        <p>Naziv kanala iz podešavanja je podatak, a tip mora da se zna unapred. Zato negde stoji <code>match</code> koji iz teksta bira tip. Funkcija <code>build</code> postoji samo da taj <code>match</code> ne bi opet imao šest grana.</p>
        <p>Na izlazu iz <code>make</code> i dalje stoji <code>Box&lt;dyn Notice&gt;</code>. Dakle pokazivač nije nestao, nego se pomerio jedan sloj ka spolja.</p>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad se spoj zna pri pisanju: jedan program uvek koristi mejl, a testovi koriste <code>Alarm&lt;FakeChannel&gt;</code>. Tada je <code>Alarm { channel: Mail }</code> običan objekat bez ijedne alokacije, i ni <code>make</code> ni <code>build</code> ne trebaju.</p>`],
      ["Detalji u Rustu", `
        <p><code>C: Channel + 'static</code> stoji zato što <code>Box&lt;dyn Notice&gt;</code> podrazumeva da unutra nema pozajmica. <code>Sms</code> nema nijedno polje, pa je <code>Alarm&lt;Sms&gt;</code> veličine 0 bajtova, dok <code>Alarm</code> sa kutijom zauzima dva pokazivača: na podatke i na tabelu metoda. Test <code>sizes</code> proverava oba.</p>`],
      ["Složenost", "<p>Isti broj poruka i isti broj krugova. Razlika u brzini nije merena, a pri slanju poruka se sigurno ne bi videla.</p>"],
    ],
    frames(input) {
      const f = [{ done: 0, now: -1, hl: ["pub struct Alarm<C> {"], say: `Napisane su dve vrste i tri kanala. Isprekidana polja su tipovi koje pravi prevodilac; u kodu ih nema.` }];
      input.notices.forEach((n, i) => {
        f.push({ done: i, now: i, at: "make", hl: [MK[n.channel]], say: `Tekst ${code(n.channel)} bira tip ${code(CHANNELS[n.channel].type)}, pa poziva ${code(`build::<${CHANNELS[n.channel].type}>`)}. Od ovog mesta kanal je poznat.` });
        f.push({ done: i + 1, now: i, at: "run", hl: [CALL[n.kind]], say: `Nastaje ${code(`${KINDS[n.kind].type}<${CHANNELS[n.channel].type}>`)} i šalje ${KINDS[n.kind].times === 1 ? "jednom" : "u tri kruga"}. Poslato: ${code(count(input.text, n))}.` });
      });
      const sum = total(input);
      f.push({ done: input.notices.length, now: -1, at: "end", answer: sum, hl: ["pub fn make(kind: &str, channel: &str) -> Built {"], say: `Ukupno ${code(sum)}, isto kao most. Mreža od šest tipova postoji i ovde, ali je pravila napisana jednom, pa se polja ne mogu razići.` });
      return f;
    },
    draw(f, input) {
      const n = input.notices[f.now], seen = input.notices.slice(0, f.done);
      const m = [...heads(), ...KN.flatMap((k, r) => CN.flatMap((c, i) => {
        const on = n?.kind === k && n?.channel === c && f.at === "run", col = n?.channel === c && f.at === "make";
        const state = on ? "found" : col ? "active" : f.at === "end" || seen.some((o) => o.kind === k && o.channel === c) ? "seen" : "ghost";
        return box(`g${r}${i}`, cellAt(r, i), `${KINDS[k].type}<${CHANNELS[c].type}>`, { lines: [KINDS[k].rule], size: 12, state });
      }))];
      if (f.at === "make") m.push(mark.text("mk", W / 2, 222, `make("${n.kind}", "${n.channel}")`, { anchor: "middle", size: 15, cls: "strong" }));
      if (f.at === "run") m.push(...parts(n, input.text, 222, KINDS[n.kind].times));
      if (f.at === "end") m.push(mark.text("sum", W / 2, 230, `poslato ${total(input)}`, { anchor: "middle", size: 18, cls: "strong" }));
      m.push(...list(input, f.done, f.now, 276, false));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: most",
    verdict: () => `<p>Mreža tipova otpada: isto pravilo stoji na tri mesta i jedno je već pogrešno. Most i generički parametar imaju ista pravila na istim mestima. Ovde vrsta i kanal stižu kao tekst, pa se spoj ionako bira dok program radi, i most to radi sa manje koda.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je spoj poznat pri pisanju, <code>Alarm&lt;Mail&gt;</code> nema ni kutiju ni pokazivač, a greška u spoju se vidi već pri prevođenju.</li>
      <li><b>Kad ni jedno ni drugo:</b> ako je kanal jedan i neće ih biti više, most je polje viška. Uvedi ga sa drugim kanalom, ne sa prvim.</li>
      <li><b>Brzina nije merena.</b> Sva tri prave iste poruke.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>tip po kombinaciji</th><th>most</th><th>generički parametar</th></tr></thead><tbody>
        <tr><td>nov kanal</td><td>2 tipa, 2 grane</td><td>1 tip, 1 grana</td><td>1 tip, 1 grana</td></tr>
        <tr><td>nova vrsta</td><td>3 tipa, 3 grane</td><td>1 tip, 1 grana</td><td>1 tip, 1 grana</td></tr>
        <tr><td>uzbuna ide pet puta</td><td>3 mesta</td><td>1 mesto</td><td>1 mesto</td></tr>
        <tr><td>sms komad od 160</td><td>2 mesta</td><td>1 mesto</td><td>1 mesto</td></tr>
        <tr><td>promeni kanal postojećem obaveštenju</td><td>nov objekat</td><td>zameni polje</td><td>ne može, drugi je tip</td></tr>
        <tr><td>izuzetak samo za uzbunu preko push-a</td><td>lako, to je poseban tip</td><td>nema prirodno mesto</td><td>nema prirodno mesto</td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>HashMap&lt;K, V, S&gt;</code> je most sa generičkim parametrom: mapa zna kako se traži i širi, a <code>S: BuildHasher</code> kako se od ključa pravi broj. Zamena načina mešanja ne dira mapu. Test uz stranicu to radi sa namerno lošim zbirom bajtova.</p>
        <p>Istu podelu, ali sa pokazivačem, ima <code>std::fmt</code>: <code>write!</code> slaže tekst po pravilima formata, a piše kroz <code>&amp;mut dyn fmt::Write</code>, ne znajući da li je na drugoj strani <code>String</code> ili nešto treće.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Dva enum-a.</b> <code>enum Kind</code> i <code>enum Channel</code>, svaki sa svojim <code>match</code>. Ista podela, bez trait-ova, i najkraće kad su oba spiska zatvorena. Ne dobija scenu jer je ideja ista: dve nezavisne odluke umesto jedne po paru.</li>
        <li><b>Vrsta kao podatak.</b> Uzbuna i podsetnik se ovde razlikuju samo po natpisu i broju krugova, pa bi mogli biti i jedna struktura sa dva polja. To prestaje da važi čim neka vrsta dobije ponašanje, na primer „šalji dok neko ne potvrdi“.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 24, y: 28, w: 110, h: 54 }, abs: { x: 190, y: 28, w: 170, h: 54 }, imp: { x: 530, y: 28, w: 190, h: 54 }, r1: { x: 160, y: 168, w: 110, h: 50 }, r2: { x: 284, y: 168, w: 110, h: 50 }, c1: { x: 510, y: 168, w: 70, h: 50 }, c2: { x: 594, y: 168, w: 70, h: 50 }, c3: { x: 678, y: 168, w: 70, h: 50 } };
  const structure = {
    label: "Uloge u obrascu Bridge i veze među njima", height: 244,
    frames: () => [
      { on: ["client", "abs"], w: ["c"], say: "<b>Klijent</b> zove samo <b>Abstraction</b>: <code>send(text)</code>. Za kanale ne mora ni da zna." },
      { on: ["r1", "r2", "abs"], w: ["r1", "r2"], say: "<b>RefinedAbstraction</b>: vrste obaveštenja. Razlikuju se po tome šta šalju i koliko puta." },
      { on: ["imp", "c1", "c2", "c3"], w: ["c1", "c2", "c3"], say: "<b>Implementor</b> i njegove izvedbe: kanali. Nude jednu prostu radnju, isporuku gotovog teksta." },
      { on: ["abs", "imp"], w: ["b"], say: "<b>Most</b> je jedina veza između dva stabla. Svako stablo raste nadole za sebe, a druga strana to ne primeti." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), up = (k, to) => wire(`w${k}`, S[k], { x: S[k].x, y: S[to].y, w: S[k].w, h: S[to].h }, { state: f.w.includes(k) ? "active" : "ghost" });
      return [
        ...box("client", S.client, "klijent", { state: st("client") }), ...box("abs", S.abs, "Notice", { lines: ["Abstraction"], state: st("abs") }), ...box("imp", S.imp, "trait Channel", { lines: ["Implementor"], state: st("imp") }),
        ...box("r1", S.r1, "Reminder", { state: st("r1") }), ...box("r2", S.r2, "Alarm", { state: st("r2") }),
        ...box("c1", S.c1, "Sms", { state: st("c1") }), ...box("c2", S.c2, "Mail", { state: st("c2") }), ...box("c3", S.c3, "Push", { state: st("c3") }),
        ...wire("c", S.client, S.abs, { state: f.w.includes("c") ? "active" : "idle" }),
        ...["r1", "r2"].flatMap((k) => { const x = S[k].x + (k === "r1" ? 75 : 40); return [mark.link(`w${k}`, x, 166, x, 85, { arrow: true, state: f.w.includes(k) ? "active" : "ghost" })]; }),
        ...up("c2", "imp"), mark.link("wc1", 545, 166, 560, 85, { arrow: true, state: f.w.includes("c1") ? "active" : "ghost" }), mark.link("wc3", 713, 166, 695, 85, { arrow: true, state: f.w.includes("c3") ? "active" : "ghost" }),
        ...wire("b", S.abs, S.imp, { state: f.w.includes("b") ? "active" : "idle" }), mark.text("bn", 445, 44, "most: channel", { anchor: "middle", size: 12 }),
      ];
    },
  };
  // Rast: proizvod protiv zbira, po jedna nova osobina u svakom koraku.
  const SIZES = [[2, 2], [2, 3], [3, 3], [4, 4], [5, 6]];
  const growth = {
    label: "Broj tipova: proizvod bez mosta, zbir sa mostom", height: 220,
    frames: () => SIZES.map(([k, c], i) => ({ i, say: [
      "Na početku razlike nema: 2 × 2 i 2 + 2 su oba 4. Zato se mreža tipova u prvoj verziji ne primeti.",
      "Treći kanal: bez mosta još dva tipa, sa mostom jedan.",
      "Treća vrsta: bez mosta još tri tipa. Svaka nova osobina je skuplja od prethodne.",
      "Sa po četiri na svakoj strani odnos je 16 prema 8.",
      "Pet vrsta i šest kanala: 30 prema 11. Pri tom je svako pravilo kanala u mreži prepisano pet puta.",
    ][i] })),
    draw(f) {
      const [k, c] = SIZES[f.i], u = 17, m = [mark.text("t", 24, 34, `vrsta: ${k}, kanala: ${c}`, { size: 16, cls: "strong" })];
      [["bez mosta", k * c, `${k} × ${c} = ${k * c}`, "compare"], ["sa mostom", k + c, `${k} + ${c} = ${k + c}`, "found"]].forEach(([name, v, label, state], i) => {
        const y = 60 + i * 72;
        m.push(mark.text(`n${i}`, 24, y + 27, name, { size: 14 }), mark.cell(`b${i}`, 120, y, v * u, 42, "", { state }), mark.text(`v${i}`, 132 + v * u, y + 27, label, { size: 15, cls: "strong" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Bridge", group: "Structural", home: "patterns/index.html", strict: true,
    summary: "Dve osobine koje se menjaju nezavisno dobijaju po svoj spisak tipova, spojen jednim poljem.",
    input: {
      fields: [{ id: "text", label: "tekst", size: 22 }, { id: "notices", label: "obaveštenja", size: 34 }],
      presets: [
        { label: "Uzbuna preko push-a", values: { text: "Voda u podrumu, zgrada 3", notices: "uzbuna sms, podsetnik mejl, uzbuna push" } },
        { label: "Samo podsetnici", values: { text: "Sastanak je u devet, sala 4", notices: "podsetnik sms, podsetnik mejl, podsetnik push" } },
        { label: "Tačno 20 znakova", values: { text: "Lift ne radi do pet.", notices: "podsetnik sms, uzbuna sms" } },
        { label: "Dva push-a", values: { text: "Kvar", notices: "uzbuna push, podsetnik push" } },
      ],
      parse({ text, notices }) {
        const t = text.trim();
        if (!t || [...t].length > 60) throw new Error("Tekst treba da ima od 1 do 60 znakova.");
        const l = notices.split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
          const [kind, channel, extra] = s.split(/\s+/);
          if (!KINDS[kind] || !CHANNELS[channel] || extra) throw new Error(`„${s}“: piši vrstu (${KN.join(", ")}) i kanal (${CN.join(", ")}).`);
          return { kind, channel };
        });
        if (!l.length || l.length > 4) throw new Error("Treba od jednog do četiri obaveštenja.");
        return { text: t, notices: l };
      },
      random: (rnd) => ({ text: "abcde fghij ".repeat(5).slice(0, 1 + Math.floor(rnd() * 59)).trim(), notices: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => ({ kind: KN[Math.floor(rnd() * 2)], channel: CN[Math.floor(rnd() * 3)] })) }),
      // Mreža tipova uzbunu preko push-a šalje jednom, pa se proverava po tom pravilu.
      valid({ text, notices }, answer, scene) {
        let sum = 0;
        for (const { kind, channel } of notices) {
          const size = [...text].length + (kind === "uzbuna" ? 7 : 0), once = channel === "sms" ? Math.ceil(size / 20) : 1;
          sum += once * (kind === "uzbuna" && !(scene.id === "mreza" && channel === "push") ? 3 : 1);
        }
        return answer === sum;
      },
    },
    scenes: [task, grid, bridge, generic],
    compare,
    deep: {
      title: "Bridge, dublje",
      figures: { "Struktura": structure, "Rešenje": growth },
      article: [
        ["Problem", `
          <p>Jedna stvar se menja po dve osobine koje nemaju veze jedna sa drugom: vrsta i kanal, oblik i način crtanja, izveštaj i izvor podataka. Ako se svaka kombinacija opiše posebnim tipom, broj tipova je proizvod, a svako pravilo se prepisuje kroz ceo red ili celu kolonu.</p>
          <p>Prepisi se ne raziđu odmah. Raziđu se kad se pravilo promeni, jer izmenu treba ponoviti svuda, a ništa ne kaže gde je sve „svuda“.</p>`],
        ["Rešenje", `
          <p>Osobine se razdvoje u dva nezavisna spiska, i jedna strana dobije polje u kome drži drugu. Koja drži koju? Ona koja <b>odlučuje</b> drži onu koja <b>izvršava</b>. Uzbuna odlučuje da se šalje tri puta, a sms izvršava jedno slanje.</p>
          <p>Na figuri je rast: dok su osobine po dve, razlike nema, i to je razlog što se problem kasno primeti.</p>`],
        ["Analogija", `
          <p>Lampa i sijalica. Proizvođač lampe ne pravi posebnu lampu za svaku sijalicu, niti obrnuto. Oboje poštuju isto grlo, i svaka lampa radi sa svakom sijalicom. Lampa odlučuje gde i kada svetli, a sijalica kako se svetlost dobije.</p>`],
        ["Struktura", `
          <ul><li><b>Abstraction</b>: <code>trait Notice</code>. U knjizi je to osnovna klasa koja već drži most; u Rustu polje stoji u svakoj vrsti.</li>
          <li><b>RefinedAbstraction</b>: <code>Reminder</code> i <code>Alarm</code>.</li>
          <li><b>Implementor</b>: <code>trait Channel</code>, namerno siromašan, sa jednom metodom.</li>
          <li><b>ConcreteImplementor</b>: <code>Sms</code>, <code>Mail</code>, <code>Push</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>U nazivima tipova se ponavljaju delovi: <code>SmsAlarm</code>, <code>MailAlarm</code>, <code>SmsReminder</code>. Svaki deo koji se ponavlja je osobina koja traži svoj spisak.</li>
          <li>Obe strane zaista rastu, i rastu iz različitih razloga: vrste izmišlja poslovni deo, kanale dobavljači.</li>
          <li>Jednu stranu treba zameniti u testu: <code>Alarm</code> sa kanalom koji samo beleži.</li></ul>
          <p>Ne primenjuje se kad samo jedna strana raste. Tada je dovoljan jedan trait, dakle <a href="../strategy/index.html">Strategy</a>.</p>`],
        ["Kako se implementira", `
          <ol><li>Napiši tabelu: vrste u redove, kanali u kolone. Za svaki red i kolonu zapiši pravilo. Ako neko pravilo pripada samo jednom polju, izdvoji ga, jer ono most ne prima.</li>
          <li>Odluči koja strana odlučuje. Ona dobija polje.</li>
          <li>Napiši trait druge strane sa najmanje metoda od kojih prva može sve da složi.</li>
          <li>Pravila redova prenesi u vrste, pravila kolona u kanale. Svako pravilo tačno jednom.</li>
          <li>Izbor <code>Box&lt;dyn Channel&gt;</code> ili <code>C: Channel</code>: prvo kad spoj bira korisnik ili podešavanje, drugo kad ga bira programer.</li>
          <li>Testiraj sve parove u dve petlje. Uz most je to nekoliko redova, i hvata pravilo koje je procurilo na drugu stranu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> „uzbuna ide tri puta“ i „sms ima 20 znakova“ pišu po jednom, pa izmena ne može da preskoči neki par.</li>
          <li><b>Za:</b> nov kanal odmah radi sa svim vrstama, i sa onima koje tek budu napisane.</li>
          <li><b>Protiv:</b> metoda mosta je najmanji zajednički deo. Ako mejl ume prilog, a sms ne, <code>deliver</code> to ne može da izrazi bez dogovora šta sms tada radi.</li>
          <li><b>Protiv:</b> sa jednom vrstom i jednim kanalom dobijaš dva trait-a i četiri tipa umesto jedne funkcije.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../adapter/index.html"><b>Adapter</b></a> spaja dve gotove stvari koje se ne uklapaju. Bridge se postavlja pre nego što su obe strane napisane.</li>
          <li><a href="../strategy/index.html"><b>Strategy</b></a> ima isti crtež sa jednom razlikom: tamo ona strana koja drži nije porodica tipova. Kad se pojavi druga vrsta obaveštenja, Strategy preraste u Bridge.</li>
          <li><a href="../abstract_factory/index.html"><b>Abstract Factory</b></a> može da pravi strane mosta kad se neke smeju spajati samo sa određenima.</li>
          <li><a href="../decorator/index.html"><b>Decorator</b></a> takođe uklanja tipove za kombinacije, ali tamo se osobine slažu jedna na drugu, a ovde se bira po jedna sa svake strane.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/bridge" target="_blank" rel="noopener">Bridge</a>.</p>`],
      ],
    },
  });
})();
