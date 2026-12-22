// Events between modules: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const line = (s) => `naplaćeno ${s.paid}, poslato ${s.shipped}, računi ${s.mail.join(" ") || "nijedan"}, prihod ${s.income}`;
  const fresh = () => ({ paid: 0, shipped: 0, mail: [], income: 0 });
  const copy = (s) => ({ ...s, mail: [...s.mail] });

  const PAY = { x: 16, y: 110, w: 160, h: 64 }, MOD = [0, 1, 2].map((i) => ({ x: 520, y: 20 + i * 86, w: 224, h: 60 }));
  /** Desno su uvek tri modula sa onim što su do sada uradili. */
  const modules = (f, extra = {}) => [["lager", `poslato: ${f.s.shipped}`], ["pošta", `računi: ${f.s.mail.join(", ") || "nijedan"}`], ["prihod", `ukupno: ${f.s.income}`]].flatMap(([t, l], i) => box(`m${i}`, MOD[i], t, { lines: [l], state: f.bad === i ? "compare" : f.skip === i ? "ghost" : f.on === i ? "active" : f.end ? (extra[i] ?? "found") : "idle" }));
  const orders = (input, at) => input.totals.map((t, i) => mark.cell(`o${i}`, 16 + i * 100, 300, 92, 34, `${i + 1}: ${t}`, { size: 14, state: i === at ? "active" : i < at ? "seen" : "idle" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta sve sledi posle naplate", height: 350,
    lead: "Kad se porudžbina naplati, treba poslati robu, poslati račun i upisati prihod. Pošta ponekad ne radi. Naplata zbog toga ne sme da propadne, a račun ne sme da se izgubi.",
    article: [
      ["Šta se tačno traži", `
        <p>Za svaku naplaćenu porudžbinu tri modula rade svoj deo: lager šalje robu, pošta šalje račun, prihod sabira. Pošta jednom zakaže, kod zadate porudžbine, a pri sledećem pokušaju radi. Na kraju:</p>
        <ul><li>svaka naplaćena porudžbina je poslata i ušla u prihod,</li>
        <li>svaka je dobila račun, <b>pa makar kasnije</b>, i to tačno jedan.</li></ul>`],
      ["Dva pitanja odjednom", `
        <p>Prvo je <b>ko koga poznaje</b>: treba li naplata da zna da pošta postoji. Drugo je <b>šta kad neko zakaže</b>. Često se rešava samo prvo, pa se tek u radu otkrije drugo.</p>`],
    ],
    frames(input) {
      const { totals, fail } = input, s = fresh(), f = [{ s: copy(s), at: -1, say: `Porudžbina ima: ${code(totals.length)}. ${fail ? `Pošta će zakazati kod broja ${code(fail)}.` : "Pošta ovaj put radi sve vreme."}` }];
      totals.forEach((t, i) => {
        const id = i + 1;
        s.paid++; s.shipped++; s.income += t;
        if (id !== fail) s.mail.push(id);
        f.push({ s: copy(s), at: i, all: true, bad: id === fail ? 1 : undefined, say: id === fail ? `Naplaćena je broj ${code(id)}, a pošta ne radi. Roba svejedno ide i prihod se upisuje. Račun mora da <b>sačeka</b>, a ne da nestane.` : `Naplaćena je broj ${code(id)}. Tri modula rade svoje: roba, račun, prihod ${code(`+${t}`)}.` });
      });
      if (fail) { s.mail.push(fail); s.mail.sort((a, b) => a - b); f.push({ s: copy(s), at: totals.length, on: 1, say: `Kad pošta proradi, odlazi i račun broj ${code(fail)}.` }); }
      f.push({ s: copy(s), at: totals.length, end: true, answer: line(s), say: `Ispravan kraj: po ${code(totals.length)} naplata, slanja i računa, i prihod ${code(s.income)}.` });
      while (f.length < 5) f.splice(1, 0, { s: fresh(), at: -1, on: f.length === 3 ? 0 : 2, say: f.length === 3 ? `Modul za lager treba samo broj porudžbine.` : `Modulu za prihod treba iznos. Zajedničko im je da čekaju isti trenutak: naplatu.` });
      return f;
    },
    draw(f, input) {
      return [...box("p", PAY, "naplata", { lines: [`naplaćeno: ${f.s.paid}`], state: f.all ? "active" : "idle" }), ...modules(f), label("q", 348, 120, "posle naplate", { anchor: "middle" }), ...orders(input, f.at)];
    },
  };

  // ---------- 1. pozivi ----------
  const direct = {
    id: "pozivi", tab: "1. Direktni pozivi", name: "Direktni pozivi", file: "direct", title: "Naplata zove sve redom", height: 350,
    lead: "Funkcija <code>pay</code> zna za sva tri modula i zove ih jedan za drugim. Ako jedan ne uspe, oni iza njega ne dođu na red.",
    pro: "Tok se čita u jednoj funkciji; redosled je očigledan", con: "Kvar u pošti preskoči prihod i vrati grešku za naplatu koja je uspela",
    article: [
      ["Šta ide naopako", `
        <p>Red <code>self.mail.send(order.id)?</code> izgleda pažljivo: greška se ne guta. Ali upitnik vrati grešku <b>pre</b> nego što je prihod upisan, a <b>posle</b> naplate i slanja robe. Ostane pola posla, i pozivalac dobije <code>Err</code> za porudžbinu koja je naplaćena. Ako pokuša ponovo, naplatiće dvaput.</p>`],
      ["Može li samo drugačiji redosled", `
        <p>Pomeranje pošte na kraj popravi prihod. Račun se i dalje gubi. A kad stigne modul za bodove, i on može da zakaže, pa ni „kraj“ više nije jedno mesto.</p>`],
      ["Može li bez upitnika", `
        <p><code>let _ = self.mail.send(order.id);</code> prođe dalje, i prihod je tačan. Cena je da za izgubljen račun niko ne zna.</p>`],
      ["Kada je ovo najbolje", `
        <p>Kad moduli <i>moraju</i> da uspeju zajedno, i kad nijedan ne dodiruje spoljni svet. Skidanje sa lagera i upis prihoda u istu bazu najbolje je uraditi baš ovako, u jednoj transakciji. Događaji bi tu samo dodali nesigurnost.</p>`],
    ],
    frames(input) {
      const { totals, fail } = input, s = fresh(), f = [{ s: copy(s), at: -1, hl: ["pub struct Shop {"], say: `Naplata drži sva tri modula. Novi modul znači izmenu u njoj.` }];
      totals.forEach((t, i) => {
        const id = i + 1;
        s.paid++; s.shipped++;
        f.push({ s: copy(s), at: i, on: 0, hl: ["self.paid += 1;", "self.shipped += 1;"], say: `Broj ${code(id)} je naplaćen i roba je krenula.` });
        if (id === fail) f.push({ s: copy(s), at: i, bad: 1, skip: 2, hl: ["self.mail.send(order.id)?;"], say: `Pošta ne radi. Upitnik prekida ${code("pay")}, pa <b>prihod ne dobije</b> ${code(t)}. Pozivalac misli da naplata nije uspela.` });
        else { s.mail.push(id); s.income += t; f.push({ s: copy(s), at: i, on: 2, hl: ["self.mail.send(order.id)?;", "self.income += order.total;"], say: `Račun je otišao, i prihod raste za ${code(t)}.` }); }
      });
      f.push({ s: copy(s), at: totals.length, end: true, wrong: !!fail, answer: line(s), hl: ["pub fn pay(&mut self, order: Paid) -> Outcome {"], say: fail ? `Računa ${code(s.mail.length)} od ${code(totals.length)}, a prihod ${code(s.income)} umesto ${code(sum(totals))}. Pokvarila se pošta, a netačan je i prihod.` : `Pošta je radila, pa je sve tačno. Ništa na ovoj slici ne pokazuje šta bi bilo da nije.` });
      return f;
    },
    draw(f, input) {
      const m = [...box("p", PAY, "pay", { lines: [`naplaćeno: ${f.s.paid}`], state: f.bad != null ? "compare" : f.on != null ? "active" : "idle" }), ...modules(f, f.wrong ? { 1: "compare", 2: "compare" } : {}), ...orders(input, f.at)];
      MOD.forEach((b, i) => m.push(mark.link(`w${i}`, 179, 142, 516, b.y + 30, { arrow: true, state: f.bad === i ? "compare" : f.skip === i ? "ghost" : f.on === i || (f.on === 2 && i === 1) ? "active" : "idle" })));
      return m;
    },
  };

  // ---------- 2. sabirnica ----------
  const bus = {
    id: "sabirnica", tab: "2. Sabirnica", name: "Sabirnica u memoriji", file: "bus", title: "Naplata objavi, a prijavljeni reaguju", height: 350,
    lead: "Naplata kaže „porudžbina je plaćena“ i ne zna ko sluša. Moduli se prijave sami. Kvar jednog ne dira ostale.",
    pro: "Naplata ne poznaje module, pa je novi modul samo nova prijava", con: "Događaj postoji samo u trenutku objave; ko ga tada propusti, propustio ga je zauvek",
    article: [
      ["Šta je popravljeno", `
        <p>Strelica zavisnosti se okrenula. Naplata zna samo za događaj <code>Paid</code>, a pošta zna za njega i za sebe. Modul za bodove se doda jednom prijavom, i <code>pay</code> se ni ne otvara.</p>
        <p>Uz to sabirnica obilazi sve prijavljene, i neuspeh samo zabeleži. Zato je prihod tačan i kad pošta ne radi.</p>`],
      ["Šta nije", `
        <p>Događaj je pozajmica koja prođe kroz petlju i nestane. Brojač <code>errors</code> kaže da je nešto propušteno, ali ne i šta, i nema odakle da se ponovi. Isto važi i ako se program ugasi između dva modula.</p>`],
      ["Cena nevidljivih poziva", `
        <p>Iz <code>pay</code> se više ne vidi šta se sve desi. Za to treba naći sva mesta gde se neko prijavljuje. Redosled zavisi od redosleda prijave, pa modul koji računa da je neko već uradio svoje ima skrivenu zavisnost.</p>`],
      ["Detalji u Rustu", `
        <p>Prijavljeni su <code>Box&lt;dyn FnMut(&amp;Paid) -&gt; Outcome + 'a&gt;</code>. Životni vek <code>'a</code> im dozvoljava da pozajme promenljive iz okoline, pa nisu potrebni ni <code>Rc</code> ni <code>RefCell</code>. Posledica: dok sabirnica živi, te promenljive niko drugi ne može da čita. Zato test prvo uradi <code>drop(hub)</code>.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad je propušten događaj podnošljiv: osvežavanje ekrana, brisanje keša, brojanje poseta. I kad nijedan slušalac ne može da zakaže.</p>`],
    ],
    frames(input) {
      const { totals, fail } = input, s = fresh(), f = [{ s: copy(s), at: -1, err: 0, hl: ["self.handlers.push(Box::new(handler));"], say: `Tri modula su se prijavila. ${code("pay")} zna samo za sabirnicu.` }];
      let err = 0;
      totals.forEach((t, i) => {
        const id = i + 1;
        s.paid++;
        f.push({ s: copy(s), at: i, pub: true, err, ev: id, hl: ["bus.publish(&order);"], say: `Broj ${code(id)} je naplaćen. Objavljuje se ${code(`Paid ${id}`)}, i tu je posao naplate gotov.` });
        s.shipped++; s.income += t;
        if (id === fail) err++; else s.mail.push(id);
        f.push({ s: copy(s), at: i, fan: true, err, ev: id, bad: id === fail ? 1 : undefined, hl: [id === fail ? "self.errors += 1;" : "if handler(event).is_err() {"], say: id === fail ? `Pošta ne radi, ali lager i prihod su dobili svoje. Događaj je prošao, i <b>više ga nema</b>. Račun ${code(id)} nema odakle da se pošalje.` : `Svi prijavljeni dobijaju isti događaj i rade nezavisno.` });
      });
      f.push({ s: copy(s), at: totals.length, err, end: true, wrong: !!fail, answer: line(s), hl: ["pub fn pay(order: Paid, paid: &mut usize, bus: &mut Bus) {"], say: fail ? `Prihod je tačan, ${code(s.income)}. Račun broj ${code(fail)} je izgubljen, a sabirnica zna samo da je grešaka bilo ${code(err)}.` : `Sve je tačno. Sabirnica je razdvojila module, a da li pamti propušteno, ovde se nije videlo.` });
      return f;
    },
    draw(f, input) {
      const B = { x: 270, y: 110, w: 160, h: 64 };
      const m = [...box("p", PAY, "pay", { lines: [`naplaćeno: ${f.s.paid}`], state: f.pub ? "active" : "idle" }), ...box("b", B, f.ev ? `Paid ${f.ev}` : "Bus", { lines: [`grešaka: ${f.err}`], state: f.pub || f.fan ? "active" : "idle" }), ...modules(f, f.wrong ? { 1: "compare" } : {}), ...wire("pb", PAY, B, { state: f.pub ? "active" : "idle" }), ...orders(input, f.at)];
      MOD.forEach((b, i) => m.push(mark.link(`w${i}`, 433, 142, 516, b.y + 30, { arrow: true, state: f.bad === i ? "compare" : f.fan ? "active" : "idle" })));
      return m;
    },
  };

  // ---------- 3. dnevnik ----------
  const journal = {
    id: "dnevnik", tab: "3. Dnevnik", name: "Dnevnik događaja", file: "log", title: "Događaj ostaje zapisan dok ga svi ne pročitaju", height: 350, best: true,
    lead: "Naplata samo upiše događaj u dnevnik. Svaki modul čita od mesta gde je stao. Ko zakaže, zaostane, i kasnije nadoknadi.",
    pro: "Ništa se ne gubi; modul koji ne radi ne usporava ostale; nov modul može da pročita i staro", con: "Moduli kasne za naplatom, isti događaj nekad stigne dvaput, a dnevnik treba negde čuvati i skraćivati",
    article: [
      ["Ideja", `
        <p>Sabirnica <i>gura</i> događaj onima koji su tu. Dnevnik ga <i>ostavi</i>, a moduli uzimaju kad mogu. Jedina razlika u podacima je jedan broj po modulu: <code>next</code>, dokle je stigao.</p>`],
      ["Zašto se ništa ne izgubi", `
        <p><code>next</code> se pomera tek <b>posle</b> uspešne obrade. Ako pošta zakaže kod broja 2, ostaje na 2, i sledeći krug počinje odatle. Test prolazi kroz sve slučajeve, i bez kvara i sa kvarom kod svake porudžbine: računi su uvek 1, 2, 3, tim redom.</p>`],
      ["Najvažnija zamka: dvaput", `
        <p>U ovom primeru svaki račun stigne tačno jednom. U stvarnosti program može da se ugasi <i>posle</i> slanja, a <i>pre</i> nego što je <code>next</code> sačuvan. Pri pokretanju šalje opet. Ne može se imati i „nikad izgubljeno“ i „nikad dvaput“ kad su slanje i pamćenje na dva mesta.</p>
        <p>Zato obrada mora da podnese ponavljanje. Događaj nosi <code>id</code>, pa modul može da proveri da li je taj broj već obradio (kako, na stranici <a href="../idempotency/index.html">Idempotency and retries</a>). Za prihod to nije sitnica: dvaput dodat iznos je pogrešan izveštaj.</p>`],
      ["Gde se dnevnik čuva", `
        <p>Ovde je <code>Vec</code> u memoriji, pa nestaje sa programom. Da bi važilo sve što piše gore, dnevnik i <code>next</code> moraju na disk. Najčešće je to tabela u istoj bazi, i događaj se upisuje <b>u istoj transakciji</b> sa naplatom. Taj oblik se zove <a href="../outbox/index.html"><i>outbox</i></a>. Tako ne može da se desi naplata bez događaja, ni događaj bez naplate.</p>`],
      ["Redosled i zastoj", `
        <p>Čitalac staje na prvom neuspelom, pa se redosled čuva. Cena je da jedan događaj koji <i>nikad</i> ne uspe zaustavi sve iza sebe. Zato se posle nekoliko pokušaja takav događaj skloni sa strane i prijavi čoveku.</p>`],
    ],
    frames(input) {
      const { totals, fail } = input, n = totals.length, s = fresh(), pos = [0, 0, 0], f = [];
      const snap = (o) => f.push({ s: copy(s), pos: [...pos], ...o });
      snap({ at: -1, log: 0, hl: ["pub struct Log {"], say: `Dnevnik je prazan. Svaki modul pamti dokle je pročitao; sada su svi na početku.` });
      totals.forEach((t, i) => { s.paid++; snap({ at: i, log: i + 1, pay: true, hl: ["log.events.push(order);"], say: i ? `Broj ${code(i + 1)} je dopisan iza prethodnog. Naplata ne čeka nikoga.` : `Broj ${code(1)} je naplaćen i upisan. To je sve što naplata radi.` }); });
      pos[0] = n; s.shipped = n;
      snap({ at: n, log: n, on: 0, hl: ["while let Some(event) = log.events.get(self.next) {"], say: `Lager čita redom, od svog mesta do kraja. Poslato: ${code(n)}.` });
      const stop = fail ? fail - 1 : n;
      pos[1] = stop; for (let id = 1; id <= stop; id++) s.mail.push(id);
      snap({ at: n, log: n, on: fail ? undefined : 1, bad: fail ? 1 : undefined, hl: [fail ? "return;" : "if handle(event).is_err() {"], say: fail ? `Pošta zakaže kod broja ${code(fail)}. Vraća se <b>bez pomeranja</b>: njeno mesto ostaje na ${code(fail)}.` : `Pošta čita svojim tempom. Svi računi su otišli.` });
      pos[2] = n; s.income = sum(totals);
      snap({ at: n, log: n, on: 2, hl: ["self.next += 1;"], say: `Prihod ima svoje mesto u dnevniku, pa ga ${fail ? "zastoj pošte ne dira" : "ostali ne dotiču"}: ${code(s.income)}.` });
      if (fail) { for (let id = fail; id <= n; id++) s.mail.push(id); pos[1] = n; snap({ at: n, log: n, on: 1, again: true, hl: ["pub fn catch_up<F>(&mut self, log: &Log, mut handle: F)"], say: `Sledeći krug: pošta radi i nastavlja od broja ${code(fail)}. Događaj je sve vreme čekao u dnevniku.` }); }
      snap({ at: n, log: n, end: true, answer: line(s), hl: ["pub struct Reader {"], say: `Svi su stigli do kraja: računa ${code(s.mail.length)} od ${code(n)}, prihod ${code(s.income)}.` });
      return f;
    },
    draw(f, input) {
      const n = input.totals.length, x = (i) => 214 + i * 50, m = [...box("p", PAY, "pay", { lines: [`naplaćeno: ${f.s.paid}`], state: f.pay ? "active" : "idle" }), ...modules(f), ...orders(input, f.at)];
      // Po jedan red dnevnika za svakog čitaoca: isti događaji, a različito mesto do kog je stigao.
      MOD.forEach((b, r) => {
        const y = b.y + 13;
        for (let i = 0; i < n; i++) m.push(mark.cell(`e${r}${i}`, x(i), y, 44, 34, i < f.log ? i + 1 : "", { size: 14, state: i >= f.log ? "ghost" : i < f.pos[r] ? "found" : f.bad === r && i === f.pos[r] ? "compare" : f.pay && i === f.log - 1 ? "active" : "idle" }));
        m.push(mark.link(`w${r}`, x(n - 1) + 48, y + 17, 516, y + 17, { arrow: true, state: f.on === r ? "active" : f.bad === r ? "compare" : "idle" }));
      });
      m.push(label("l", 214, 20, "isti dnevnik, tri čitaoca"));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: dnevnik događaja",
    verdict: () => `<p>Jedino rešenje kod kog račun ne nestane kad pošta zakaže. Sabirnica razdvoji module u <b>kodu</b>, a dnevnik ih razdvoji i u <b>vremenu</b>.</p>
      <ul><li><b>Gde izabrano gubi:</b> odmah posle naplate roba još nije „poslata“. Ko u tom trenutku pita, dobije staro stanje.</li>
      <li><b>I gde još:</b> traži čuvanje, skraćivanje i obradu koja podnosi ponavljanje. Za tri funkcije koje ne mogu da zakažu to je previše; tada su direktni pozivi bolji.</li>
      <li><b>Brzina nije merena.</b> Naplata kod dnevnika radi najmanje, jer ne čeka poštu. Koliko to znači, zavisi od pošte, a ne od ovog koda.</li></ul>`,
    article: [
      ["Kad pošta zakaže kod druge od tri", `
        <table><thead><tr><th></th><th>direktno</th><th>sabirnica</th><th>dnevnik</th></tr></thead><tbody>
        <tr><td>naplaćeno i poslato</td><td>3 i 3</td><td>3 i 3</td><td>3 i 3</td></tr>
        <tr><td>računi</td><td><b>1, 3</b></td><td><b>1, 3</b></td><td>1, 2, 3</td></tr>
        <tr><td>prihod od 2500</td><td><b>1700</b></td><td>2500</td><td>2500</td></tr>
        <tr><td>šta dobije pozivalac</td><td><b>grešku</b></td><td>uspeh</td><td>uspeh</td></tr></tbody></table>
        <p>Podebljano je pogrešno. Iste brojeve proveravaju testovi u <code>lib.rs</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>direktno</th><th>sabirnica</th><th>dnevnik</th></tr></thead><tbody>
        <tr><td>četvrti modul, bodovi</td><td>menja se <code>pay</code></td><td>nova prijava</td><td>nov čitalac</td></tr>
        <tr><td>bodovi i za stare porudžbine</td><td>posebna skripta</td><td>ne može, događaji su prošli</td><td>čitalac krene od nule</td></tr>
        <tr><td>pošta kao zaseban program</td><td>menja se <code>pay</code></td><td>menja se sabirnica</td><td>čita isti dnevnik</td></tr>
        <tr><td>robu slati samo ako ima prihoda</td><td><code>if</code></td><td>novi događaj</td><td>novi događaj</td></tr></tbody></table>
        <p>Poslednji red je mera. Ako koraci zaista zavise jedan od drugog, događaji sakriju postupak koji treba da se vidi.</p>`],
      ["Iz Rust sveta", `
        <p><code>std::sync::mpsc</code> je između druga dva: kanal čuva poruke dok ih primalac ne uzme, ali primalac je jedan, i poruka uzeta pa neobrađena je izgubljena. Dnevnik sa mestom po čitaocu je ono što rade Kafka i slični sistemi, samo na disku i preko više računara.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Red poruka po modulu.</b> Svaki modul ima svoj red, a obrađeno se briše. Ništa se ne gubi, ali nov modul ne može da pročita staro.</li>
        <li><b>Ponavljanje u samoj pošti.</b> Tri pokušaja sa pauzom. Reši kratak kvar, a naplata za to vreme čeka. Dobro je i uz dnevnik.</li>
        <li><b>Stanje samo iz događaja</b> (<i>event sourcing</i>). Dnevnik postaje jedini izvor istine, a lager i prihod se računaju iz njega. Mnogo veći korak; ovde dnevnik služi samo da se moduli obaveste.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const turn = {
    label: "Ko koga poznaje", height: 240,
    frames: () => [
      { k: 0, say: "Direktni pozivi: naplata poznaje svakoga. Svaka strelica je razlog da se ona menja." },
      { k: 1, say: "Događaji: svi poznaju <code>Paid</code>, a naplata ne poznaje nikoga od njih. Strelice su se okrenule." },
      { k: 2, say: "Novi modul dodaje jednu strelicu, i to sa svoje strane. Naplata ostaje netaknuta." },
    ],
    draw(f) {
      const P = { x: 20, y: 85, w: 130, h: 60 }, E = { x: 290, y: 85, w: 150, h: 60 }, T = ["lager", "pošta", "prihod", "bodovi"].slice(0, f.k === 2 ? 4 : 3);
      const m = box("p", P, "naplata", { state: f.k ? "found" : "compare" });
      if (f.k) m.push(...box("e", E, "Paid", { lines: ["id, total"], state: "active" }), ...wire("pe", P, E, { state: "active" }));
      T.forEach((t, i) => {
        const y = 10 + i * 58;
        m.push(mark.cell(`t${i}`, 570, y, 160, 42, t, { size: 15, state: i === 3 ? "active" : "idle" }));
        m.push(f.k ? mark.link(`w${i}`, 566, y + 21, 443, 115, { arrow: true, state: i === 3 ? "active" : "idle" }) : mark.link(`w${i}`, 153, 115, 566, y + 21, { arrow: true, state: "compare" }));
      });
      return m;
    },
  };
  const twice = {
    label: "Zašto isti događaj nekad stigne dvaput", height: 230,
    frames: () => [
      { next: 2, sent: 1, say: "Pošta je na broju 2. Prvo šalje račun, pa tek onda pamti da je gotova." },
      { next: 2, sent: 2, crash: true, say: "Račun je otišao, i baš tada nestane struje. <code>next</code> je ostao na 2." },
      { next: 2, sent: 3, say: "Posle pokretanja počinje od 2, i šalje isti račun <b>drugi put</b>. Ništa nije izgubljeno, ali kupac ima dva." },
      { next: 3, sent: 2, guard: true, say: "Lek je u modulu: pre slanja pogleda da li je broj 2 već obrađen. Tada ponavljanje nema posledica." },
    ],
    draw(f) {
      const m = [label("l", 20, 30, "dnevnik")];
      [1, 2, 3].forEach((n, i) => m.push(mark.cell(`e${n}`, 20 + i * 70, 42, 60, 40, n, { size: 16, state: n < f.next ? "seen" : n === f.next ? "active" : "idle" })));
      m.push(mark.pointer("n", 50 + (f.next - 1) * 70, 88, "next", { state: "active" }));
      const P = { x: 330, y: 36, w: 180, h: 56 };
      m.push(...box("p", P, "pošta", { lines: [f.crash ? "ugašena" : f.guard ? "2 je već obrađen" : "radi"], state: f.crash ? "compare" : "active" }), label("k", 580, 30, "kod kupca"));
      for (let i = 0; i < f.sent; i++) m.push(mark.cell(`r${i}`, 580, 42 + i * 48, 150, 40, `račun ${Math.min(i + 1, 2)}`, { size: 15, state: i === 2 ? "compare" : "found" }));
      m.push(mark.link("w", 513, 64, 576, 64, { arrow: true, state: f.crash || f.guard ? "idle" : "active" }));
      return m;
    },
  };

  LC.start({
    title: "Events between modules", group: "Messaging", home: "architecture/index.html", strict: true,
    summary: "Naplata zapiše šta se desilo, a ostali moduli to pročitaju kad mogu, pa kvar jednog ne dira ostale.",
    input: {
      fields: [{ id: "totals", label: "iznosi", size: 26 }, { id: "fail", label: "pošta zakaže kod (0: ne)", size: 4 }],
      presets: [
        { label: "Zakaže kod druge", values: { totals: "1200, 800, 500", fail: "2" } },
        { label: "Zakaže kod prve", values: { totals: "300, 700, 250, 900", fail: "1" } },
        { label: "Zakaže kod poslednje", values: { totals: "400, 600", fail: "2" } },
        { label: "Pošta radi", values: { totals: "1200, 800, 500", fail: "0" } },
        { label: "Jedna porudžbina", values: { totals: "950", fail: "1" } },
      ],
      parse({ totals, fail }) {
        const list = totals.split(/[\s,]+/).filter(Boolean), bad = list.find((t) => !/^\d{1,4}$/.test(t) || +t < 1);
        if (bad) throw new Error(`„${bad}“: iznos je ceo broj od 1 do 9999.`);
        if (!list.length || list.length > 5) throw new Error("Za prikaz treba od 1 do 5 porudžbina.");
        if (!/^\d$/.test(fail.trim()) || +fail > list.length) throw new Error(`Kvar: 0 ako ga nema, ili redni broj od 1 do ${list.length}.`);
        return { totals: list.map(Number), fail: +fail };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 5);
        return { totals: Array.from({ length: n }, () => 1 + Math.floor(rnd() * 3000)), fail: Math.floor(rnd() * (n + 1)) };
      },
      // Direktni pozivi izgube račun i prihod, a sabirnica račun: od njih se to i traži.
      valid({ totals, fail }, answer, scene) {
        const ids = totals.map((_, i) => i + 1), early = scene.id === "pozivi", lost = early || scene.id === "sabirnica";
        const bills = ids.filter((id) => !(lost && id === fail)), money = totals.filter((_, i) => !(early && i + 1 === fail)).reduce((a, b) => a + b, 0);
        return answer === `naplaćeno ${totals.length}, poslato ${totals.length}, računi ${bills.join(" ") || "nijedan"}, prihod ${money}`;
      },
    },
    scenes: [task, direct, bus, journal],
    compare,
    deep: {
      title: "Events between modules, dublje",
      figures: { "Struktura": turn, "Rešenje": twice },
      article: [
        ["Problem", `
          <p>Jedan događaj u poslu pokrene više poslova u različitim delovima programa. Ako ih prvi deo sam zove, zna za sve njih, čeka sve njih, i pada sa svakim od njih. A nijedan od tih poslova nije njegov.</p>`],
        ["Rešenje", `
          <p>Umesto „pošalji račun“ naplata kaže „ovo je plaćeno“. Prvo je naredba poznatom primaocu, drugo je činjenica. Činjenica može da se zapiše, pa je kasnije pročita ko god hoće, i više puta ako zatreba. Zbog tog „više puta“ obrada mora da bude spremna na ponavljanje.</p>`],
        ["Analogija", `
          <p>Oglasna tabla u zgradi. Upravnik okači obaveštenje i ode. Ne zvoni na svaka vrata, i ne čeka da svi budu kod kuće. Ko je bio na putu, pročita kad se vrati. Sabirnica je isti upravnik koji umesto table viče na stepeništu: čuli su oni koji su bili tu.</p>`],
        ["Struktura", `
          <ul><li><b>Događaj</b>: <code>Paid</code>. Ime u prošlom vremenu, jer se već desilo i niko ne može da ga odbije.</li>
          <li><b>Dnevnik</b>: samo se dopisuje. Redosled je redosled upisa.</li>
          <li><b>Čitalac</b>: ima svoje mesto i svoju obradu, koja sme da ne uspe.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Posledice su nezavisne jedna od druge i smeju malo da kasne.</li>
          <li>Neka od njih ide ka spoljnom svetu i može da ne uspe.</li>
          <li>Spisak zainteresovanih raste.</li></ul>
          <p>Ne primenjuje se kad pozivalac mora odmah da zna ishod, niti kad koraci moraju da uspeju svi ili nijedan.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Razdvoj šta je deo naplate, a šta njena posledica. Prvo ostaje u istoj transakciji.</li>
          <li>Posledice zameni jednim događajem. Stavi u njega broj i podatke koji svima trebaju, a ne celu porudžbinu.</li>
          <li>Upiši događaj u istoj transakciji sa naplatom.</li>
          <li>Svakom modulu daj mesto u dnevniku, i pomeraj ga tek posle uspeha.</li>
          <li>Proveri šta se desi kad isti događaj stigne dvaput. Napiši test baš za to.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> kvar ostaje tamo gde je nastao.</li>
          <li><b>Za:</b> dnevnik je i odgovor na pitanje „šta se desilo u petak“.</li>
          <li><b>Protiv:</b> tok se više ne čita na jednom mestu, pa se teže prati šta je šta izazvalo.</li>
          <li><b>Protiv:</b> oblik događaja postaje ugovor. Stari događaji ostaju zapisani u starom obliku.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../../patterns/observer/index.html"><b>Observer</b></a> je sabirnica sa jednim izvorom, unutar jednog programa.</li>
          <li><a href="../../patterns/command/index.html"><b>Command</b></a> je suprotna rečenica: „uradi ovo“, sa tačno jednim izvršiocem.</li>
          <li><a href="../layered/index.html"><b>Layered architecture</b></a>: događaj objavljuje sloj logike, posle celog postupka.</li></ul>`],
      ],
    },
  });
})();
