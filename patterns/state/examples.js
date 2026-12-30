// State: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "state",
    rows: [["Order", "State"], ["New", "Paid", "Shipped", "Canceled"]],
    classes: {
      Order: { kind: "struct", role: "Context", fields: ["state: Box<dyn State>", "refused: usize"], methods: ["act(action: &str)", "change(next)"] },
      State: { kind: "trait", role: "State", methods: ["pay(): Option<..>", "ship(): Option<..>", "cancel(): Option<..>", "name(): &str"] },
      New: { kind: "struct", role: "ConcreteState", methods: ["pay()", "cancel()", "name()"] },
      Paid: { kind: "struct", role: "ConcreteState", methods: ["ship()", "cancel()", "name()"] },
      Shipped: { kind: "struct", role: "ConcreteState", methods: ["name()"] },
      Canceled: { kind: "struct", role: "ConcreteState", fields: ["refund: bool"], methods: ["name()"] },
    },
    relations: [
      ["Order", "owns", "State", "1"],
      ["New", "implements", "State"], ["Paid", "implements", "State"], ["Shipped", "implements", "State"], ["Canceled", "implements", "State"],
      ["New", "creates", "Paid", ""],
    ],
    note: "Isti crtež bi imao i <a href=\"../strategy/index.html\">Strategy</a>, osim jedne linije: <code>New</code> pravi <code>Paid</code>. Stanja <b>znaju jedno za drugo</b> i sama biraju sledeće. Nacrtan je samo jedan takav prelaz, a u kodu ih je četiri. Dozvoljene radnje se čitaju iz spiska metoda: <code>Shipped</code> nema nijednu.",
    sequence: {
      actors: ["run", "Order", "New", "Paid"],
      messages: [
        ["run", "Order", "act(\"plati\")"], ["Order", "New", "pay()"], ["New", "Order", "Some(Paid)", "back"], ["Order", "Order", "change(Some(Paid))"],
        ["run", "Order", "act(\"plati\")"], ["Order", "Paid", "pay()"], ["Paid", "Order", "None: odbijeno", "back"],
      ],
    },
    sequenceNote: "Ista radnja dvaput, a odgovor je drugačiji jer poziv drugi put stiže do drugog objekta. <code>Paid</code> metodu <code>pay</code> i nema: odgovara podrazumevana, iz trait-a.",
  },
  list: [
    {
      file: "file_download", title: "Preuzimanje fajla", height: 320,
      lead: "Fajl stiže u komadima, a veza povremeno pukne. Ono što je već stiglo mora da se sačuva i da pređe u sledeće stanje, bez kopiranja.",
      nodes: {
        act: { at: [40, 60, 190, 76], title: "Active", lines: ["body: \"\"", "0 od 8"] },
        pau: { at: [290, 190, 190, 76], title: "Paused", lines: ["kept: –"] },
        fin: { at: [540, 60, 190, 76], title: "Finished", lines: ["body: –"] },
        note: { at: [380, 304], text: "tekst je uvek u tačno jednom stanju" },
      },
      wires: { lost: { from: "act", to: "pau", shift: 8 }, back: { from: "pau", to: "act", shift: 8 }, done: { from: "act", to: "fin", label: "size dostignut" } },
      steps: [
        { say: "Počinje se u stanju <code>Active</code>, bez podataka. Metode stanja primaju <code>self: Box&lt;Self&gt;</code>: pojedu staro stanje i vrate novo.", hl: ["let mut state", "fn data(self: Box<Self>, chunk: &str) -> Box<dyn State>;"], on: ["act"] },
        { say: "Stiže prvi komad. Fajl nije ceo, pa se vraća isti objekat, sa dužim tekstom.", hl: ["self.body.push_str(chunk)", "self // ostaje isto stanje"], out: ["preuzima 3/8"], on: ["act"], set: { act: { lines: ["body: \"abc\"", "3 od 8"] }, note: { text: "Active vraća samog sebe" } } },
        { say: "Veza puca. Celo stanje <code>Active</code>, zajedno sa tekstom, <b>seli</b> se u <code>Paused</code>. Ono što je stiglo nije izgubljeno, a ni kopirano.", hl: ["Box::new(Paused { kept: self })"], out: ["čeka vezu, sačuvano 3"], on: ["pau", "lost"], dim: ["act"], set: { act: { lines: ["preseljeno"] }, pau: { lines: ["kept: \"abc\""] }, note: { text: "preseljena je kutija, ne tekst" } } },
        { say: "Sledeći komad znači da veza ponovo radi. <code>Paused</code> vadi sačuvano stanje i njemu prosleđuje podatak, pa se pravilo o dopisivanju ne piše dvaput.", hl: ["self.kept.data(chunk)"], out: ["preuzima 5/8"], on: ["act", "back"], dim: ["pau"], set: { act: { lines: ["body: \"abcde\"", "5 od 8"] }, pau: { lines: ["kept: –"] }, note: { text: "nastavlja se tamo gde se stalo" } } },
        { say: "Poslednji komad popunjava fajl. <code>body</code> prelazi u <code>Finished</code>, a <code>size</code> nestaje: gotovom fajlu ne treba.", hl: ["return Box::new(Finished"], out: ["gotovo: abcdefgh"], ok: ["fin", "done"], dim: ["act"], set: { act: { lines: ["preseljeno"] }, fin: { lines: ["body: \"abcdefgh\""] }, note: { text: "size postoji samo dok je potreban" } } },
        { say: "Prekid posle kraja ne menja ništa. To nije posebna provera u glavnoj petlji, nego odluka samog stanja.", hl: ["self // prekid posle kraja"], out: ["gotovo: abcdefgh"], ok: ["fin"], dim: ["act", "pau"], set: { note: { text: "Finished na prekid odgovara: ništa" } } },
      ],
      uml: {
        rows: [["State"], ["Paused", "Active", "Finished"]],
        classes: {
          State: { kind: "trait", role: "State", methods: ["data(self: Box<Self>, chunk)", "lost(self: Box<Self>)", "show(): String"] },
          Paused: { kind: "struct", role: "ConcreteState", fields: ["kept: Box<Active>"], methods: ["data(..)", "lost(..)", "show()"] },
          Active: { kind: "struct", role: "ConcreteState", fields: ["body: String", "size: usize"], methods: ["data(..)", "lost(..)", "show()"] },
          Finished: { kind: "struct", role: "ConcreteState", fields: ["body: String"], methods: ["data(..)", "lost(..)", "show()"] },
        },
        relations: [["Paused", "implements", "State"], ["Active", "implements", "State"], ["Finished", "implements", "State"], ["Paused", "owns", "Active"], ["Active", "creates", "Finished", ""]],
        note: "U knjizi stanje dobija pokazivač na <b>Context</b> i menja ga. Ovde konteksta nema na crtežu: to je promenljiva <code>state</code> u <code>main</code>-u, a novo stanje dobija kao povratnu vrednost. Polja su različita od stanja do stanja, i to je razlika u odnosu na jedan tip sa zastavicama.",
      },
      article: [
        ["Problem", "<p>Jedan tip sa poljima <code>paused: bool</code>, <code>done: bool</code> i <code>body</code> dozvoljava i pauzirano gotovo preuzimanje. Svaka metoda mora da počne proverom, a jedna zaboravljena dopiše podatak u već završen fajl.</p>"],
        ["Zašto Box&lt;Self&gt;", "<p>Sa <code>&amp;self</code>, kao u osnovnom primeru, novo stanje bi moralo da <b>kopira</b> tekst iz starog. Kad metoda preuzme celo stanje, polja mogu da se presele. Cena je što svaka metoda mora da vrati stanje, i kad se ništa ne menja.</p>"],
        ["Zamka: polje konteksta", "<p>Kad stanje stoji u polju strukture, a ne u promenljivoj, <code>self.state.data(..)</code> se ne prevodi: ne može da se iznese iz <code>&amp;mut self</code>. Tada polje postaje <code>Option</code> i uzima se sa <code>take</code>; vidi <a href=\"../../rust_patterns/take_replace/index.html\">Take and replace</a>.</p>"],
        ["U stvarnom kodu", "<p>Nastavak preuzimanja traži od servera samo ostatak fajla, i mora da proveri da se fajl u međuvremenu nije promenio. Oba podatka, dokle se stiglo i koja je verzija, pripadaju stanju <code>Paused</code>.</p>"],
      ],
    },
    {
      file: "login_lock", title: "Zaključavanje naloga", height: 330,
      lead: "Posle tri pogrešne lozinke nalog se zaključava na 60 sekundi. Broj pokušaja ima smisla samo dok je otvoren, a kraj zabrane samo dok je zaključan.",
      nodes: {
        open: { at: [30, 70, 190, 70], title: "Open", lines: ["failed: 0"] },
        lock: { at: [290, 180, 190, 70], title: "Locked", lines: ["until: –"] },
        ins: { at: [550, 70, 180, 70], title: "Inside", lines: ["bez podataka"] },
        note: { at: [380, 306], text: "sat: 0 s" },
      },
      wires: { fail: { from: "open", to: "lock", label: "" }, good: { from: "open", to: "ins", label: "tačna lozinka" }, later: { from: "lock", to: "ins" } },
      steps: [
        { say: "Tri stanja su tri varijante jednog <code>enum</code>-a. Svaka nosi samo svoj podatak, pa ne postoji otvoren nalog sa istekom zabrane.", hl: ["Open { failed: u32 }", "Locked { until: u32 }"], on: ["open"] },
        { say: "Prva i druga pogrešna lozinka samo povećavaju brojač. Stanje je i dalje <code>Open</code>, ali nova vrednost.", hl: ["account.enter(0, \"a1\")", "account.enter(5, \"a2\")", "Open { failed: n } if !correct"], out: ["  0 s: Open { failed: 1 }", "  5 s: Open { failed: 2 }"], on: ["open"], set: { open: { lines: ["failed: 2"] }, note: { text: "sat: 5 s, još jedan pokušaj" } } },
        { say: "Treća greška. Grana za <code>failed: 2</code> stoji <b>iznad</b> opšte, pa je prva na redu. Brojač nestaje, a pojavljuje se kraj zabrane: 9 + 60.", hl: ["account.enter(9, \"a3\")", "Open { failed: 2 } if !correct"], out: ["  9 s: Locked { until: 69 }"], bad: ["lock", "fail"], dim: ["open"], set: { open: { lines: ["failed: –"] }, lock: { lines: ["until: 69"] }, note: { text: "sat: 9 s, zabrana do 69 s" } } },
        { say: "Lozinka je sada tačna, ali zabrana još traje. Prva grana vraća stanje kakvo je bilo. Da je ispod grane za tačnu lozinku, zaključavanje ne bi vredelo ničemu.", hl: ["account.enter(20, \"tajna\")", "if now < end => self"], out: [" 20 s: Locked { until: 69 }"], bad: ["lock"], dim: ["open", "ins"], set: { note: { text: "sat: 20 s, i tačna lozinka se odbija" } } },
        { say: "U 69. sekundi zabrana je prošla: <code>69 &lt; 69</code> nije tačno. Lozinka je tačna, pa se ulazi. Nikakav tajmer nije bio potreban, jer se rok proverava tek kad neko pokuša.", hl: ["account.enter(69, \"tajna\")", "Open { .. } | Locked { .. } => Inside"], out: [" 69 s: Inside"], ok: ["ins", "later"], dim: ["open"], set: { lock: { lines: ["until: –"] }, note: { text: "sat: 69 s, zabrana je istekla" } } },
      ],
      uml: {
        rows: [["main", "Account", "Login"]],
        classes: {
          main: { kind: "fn", role: "Client" },
          Account: { kind: "struct", role: "Context", fields: ["login: Login"], methods: ["enter(now, password)"] },
          Login: { kind: "enum", role: "State", fields: ["Open { failed: u32 }", "Locked { until: u32 }", "Inside"], methods: ["attempt(self, now, correct): Login"] },
        },
        relations: [["main", "owns", "Account"], ["Account", "owns", "Login", "1"]],
        note: "Od četiri klase iz knjige ostale su dve. Konkretna stanja su varijante u kutiji <code>Login</code>, i zato se svi prelazi čitaju u jednom <code>match</code>-u. Cena je što novo stanje ne može da se doda spolja, iz drugog paketa.",
      },
      article: [
        ["Problem", "<p>Sa poljima <code>failed</code> i <code>locked_until: Option&lt;u32&gt;</code> u istoj strukturi, neko mora da se seti da pri zaključavanju vrati brojač na nulu, a pri isteku obriše rok. Ovde se to ne pamti: polja drugog stanja ne postoje.</p>"],
        ["Kad enum, a kad trait", "<p>Skup stanja je zatvoren i mali, a odluka zavisi od <b>dva</b> podatka, stanja i unosa. <code>match</code> to piše u jednoj tabeli, i prevodilac javlja kad neka kombinacija nije pokrivena. Trait se isplati kad stanja imaju mnogo svog koda ili ih dodaje neko drugi.</p>"],
        ["Zamka: red grana", "<p>Grane sa <code>if</code> se proveravaju redom, a prevodilac ne upozorava kad je opštija iznad posebne. Zato test mora da ima baš slučaj „tačna lozinka dok zabrana traje“.</p>"],
        ["U stvarnom kodu", "<p>Zaključavanje po nalogu omogućava napadaču da vlasnika drži zaključanog, pa se obično ograničava i broj pokušaja po adresi; vidi <a href=\"../../architecture/rate_limiter/index.html\">Rate limiter</a>. Lozinka se, naravno, čuva kao heš, a ne u programu.</p>"],
      ],
    },
    {
      file: "payment_order", title: "Nalog koji se potpisuje", height: 320,
      lead: "Nalog se piše, potpisuje i šalje banci. Izmena iznosa posle potpisa je ozbiljna greška, i dobro je da se otkrije pre nego što program uopšte krene.",
      nodes: {
        dra: { at: [30, 80, 190, 76], title: "Payment<Draft>", lines: ["amount: 5000", "signer: \"\""] },
        sig: { at: [285, 80, 190, 76], title: "Payment<Signed>", lines: ["ne postoji"] },
        sen: { at: [540, 80, 190, 76], title: "Payment<Sent>", lines: ["ne postoji"] },
        note: { at: [380, 240], text: "nacrt ima metode new, change i sign" },
      },
      wires: { sign: { from: "dra", to: "sig", shift: -14 }, reopen: { from: "sig", to: "dra", shift: -14 }, send: { from: "sig", to: "sen" } },
      steps: [
        { say: "Stanje je parametar tipa. <code>PhantomData</code> ga pominje, a ne čuva ništa, pa nema polja koje bi trebalo proveravati dok program radi.", hl: ["struct Payment<S>", "state: PhantomData<S>,"], on: ["dra"] },
        { say: "Nacrt može da se menja, jer je <code>change</code> napisan samo u <code>impl Payment&lt;Draft&gt;</code>.", hl: ["impl Payment<Draft>", "draft.change(5200)"], on: ["dra"], set: { dra: { lines: ["amount: 5200", "signer: \"\""] }, note: { text: "iznos: 5000 → 5200" } } },
        { say: "<code>sign</code> uzima <code>self</code>, bez <code>&amp;</code>. Nacrt je preseljen u potpisan nalog i promenljiva <code>draft</code> više ne može da se upotrebi: ne postoje dve verzije istog naloga.", hl: ["fn sign(mut self", "let signed", "println!(\"potpis: "], out: ["potpis: Ana"], on: ["sig", "sign"], dim: ["dra"], set: { dra: { lines: ["preseljen"] }, sig: { lines: ["amount: 5200", "signer: Ana"] }, note: { text: "signed.change(1) se ne prevodi" } } },
        { say: "Iznos ipak treba ispraviti. Jedini put nazad je <code>reopen</code>, a on <b>briše potpis</b>. Pravilo „izmena poništava potpis“ ne može da se zaobiđe.", hl: ["self.signer.clear()", "let mut again", "println!(\"potpis posle"], out: ["potpis posle povlačenja: \"\""], on: ["dra", "reopen"], dim: ["sig"], set: { dra: { lines: ["amount: 5200", "signer: \"\""] }, sig: { lines: ["preseljen"] }, note: { text: "ispravka traži nov potpis" } } },
        { say: "Nov iznos, nov potpis i slanje. <code>send</code> postoji samo na potpisanom nalogu, pa ne mora da proverava da li potpis postoji.", hl: ["again.change(4800)", "let sent", "println!(\"banci"], out: ["banci: 4800 din, Marko"], ok: ["sen"], on: ["sign", "send"], dim: ["dra", "sig"], set: { dra: { lines: ["preseljen"] }, sen: { lines: ["amount: 4800", "signer: Marko"] }, note: { text: "4800 din, potpis: Marko" } } },
        { say: "Poslat nalog ume samo da izda potvrdu. Oznaka stanja u memoriji zauzima 0 bajtova: sve provere su završene pri prevođenju.", hl: ["fn receipt(&self)", "println!(\"bajtova"], out: ["poslato 4800 din", "bajtova za stanje: 0"], ok: ["sen"], dim: ["dra", "sig"], set: { note: { text: "nema ni druge izmene ni drugog slanja" } } },
      ],
      uml: {
        rows: [["Payment"], ["Draft", "Signed", "Sent"]],
        classes: {
          Payment: { kind: "struct", title: "Payment<S>", role: "Context", fields: ["amount: u32", "signer: String", "state: PhantomData<S>"], methods: ["change(amount), samo Draft", "sign(signer), samo Draft", "send(), samo Signed", "reopen(), samo Signed", "receipt(), samo Sent"] },
          Draft: { kind: "struct", role: "ConcreteState" }, Signed: { kind: "struct", role: "ConcreteState" }, Sent: { kind: "struct", role: "ConcreteState" },
        },
        relations: [["Payment", "uses", "Draft", "S"], ["Payment", "uses", "Signed", "S"], ["Payment", "uses", "Sent", "S"]],
        note: "Stanja nemaju ni polja ni metode, a ni zajednički interfejs: služe samo kao parametar <code>S</code>. UML nema dobar znak za to da metoda postoji samo za jedno <code>S</code>, pa je to dopisano uz svaku. U knjizi stanje menja <i>ponašanje</i> metode, a ovde menja to da li metoda uopšte <i>postoji</i>.",
      },
      article: [
        ["Problem", "<p>U osnovnom primeru se zabranjena radnja otkrije dok program radi, i broji kao odbijena. Kad redosled poziva piše programer, a ne korisnik, takva greška ne treba ni da se prevede.</p>"],
        ["Kada ovo ne može", "<p>Kad radnja stiže spolja, kao tekst iz zahteva, tip se unapred ne zna, i ne postoji promenljiva koja je „nalog u bilo kom stanju“. Nalog pročitan iz baze zato je prvo <code>enum</code>, a tek posle <code>match</code>-a postaje jedan od ova tri tipa.</p>"],
        ["Zamka: ključ u pogrešnim rukama", "<p><code>become_state</code> pravi bilo koje stanje od bilo kog. Zato nije <code>pub</code>: van modula se u stanje <code>Signed</code> stiže samo kroz <code>sign</code>. Kad bi bio javan, cela zaštita bi bila samo dogovor.</p>"],
        ["U stvarnom kodu", "<p>Postupak se u Rustu zove typestate i ima svoju stranicu: <a href=\"../../rust_patterns/typestate/index.html\">Typestate</a>. Sreće se kod veza sa bazom (transakcija mora da se završi) i kod upravljanja nožicama mikrokontrolera (ulazna nema metodu za upis).</p>"],
      ],
    },
  ],
});
