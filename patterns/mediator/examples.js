// Mediator: UML osnovnog primera i tri cela programa. Oblik je opisan u scripts/dev/OBRASCI.md („Primeri i UML“).
LC.examples({
  uml: {
    file: "tower",
    rows: [["Tower", "Plane", "State"]],
    classes: {
      Tower: { kind: "struct", role: "Mediator", fields: ["busy: Cell<bool>", "queue: RefCell<..>"], methods: ["join(name): Rc<Plane>", "on_request(plane)", "on_done(plane)"] },
      Plane: { kind: "struct", role: "Colleague", fields: ["name: String", "state: Cell<State>", "tower: Weak<Tower>"], methods: ["request()", "done()"] },
      State: { kind: "enum", fields: ["Away", "Waiting", "Landing"] },
    },
    relations: [["Tower", "holds", "Plane", "0..*"], ["Plane", "knows", "Tower", "Weak"], ["Plane", "owns", "State"]],
    note: "Između dva aviona nema nijedne strelice, i po tome se obrazac prepoznaje: <code>Plane</code> nema petlju ka sebi. Veze postoje u oba smera između aviona i kule, pa je jedna od njih <code>Weak</code>, inače se memorija nikad ne bi oslobodila. Trait <b>Mediator</b> iz knjige je izostavljen, jer je kula samo jedna.",
    sequence: {
      actors: ["Galeb", "Tower", "Roda"],
      messages: [
        ["Galeb", "Tower", "on_request(Galeb)"], ["Tower", "Galeb", "Landing", "back"], ["Roda", "Tower", "on_request(Roda)"], ["Tower", "Roda", "Waiting", "back"],
        ["Galeb", "Tower", "on_done(Galeb)"], ["Tower", "Roda", "Landing", "back"],
      ],
    },
    sequenceNote: "Isprekidane strelice su upis u <code>state</code>, a ne poziv metode. Poslednje dve su suština: Galeb javlja da je gotov, a stanje se menja <b>Rodi</b>, za koju Galeb i ne zna.",
  },
  list: [
    {
      file: "chat_room", title: "Soba za ćaskanje", height: 350,
      lead: "Troje razgovara, a jedna osoba drugu ne želi da čuje. Da se učesnici poznaju međusobno, to pravilo bi moralo da stoji kod svakog pošiljaoca.",
      nodes: {
        room: { at: [290, 130, 180, 80], title: "Room", lines: ["muted: prazno"] },
        ana: { at: [30, 40, 170, 80], title: "Ana", lines: ["poruka: 0"] }, ivan: { at: [560, 40, 170, 80], title: "Ivan", lines: ["poruka: 0"] }, vera: { at: [295, 256, 170, 70], title: "Vera", lines: ["poruka: 0"] },
        note: { at: [130, 300], text: "učesnik zna samo za sobu" },
      },
      wires: { a: { from: "ana", to: "room" }, i: { from: "ivan", to: "room", hidden: true }, v: { from: "vera", to: "room", hidden: true }, ra: { from: "room", to: "ana", hidden: true }, ri: { from: "room", to: "ivan" }, rv: { from: "room", to: "vera" } },
      steps: [
        { say: "Učesnici ulaze u sobu i dobijaju samo svoj broj. Spisak svih ima jedino soba.", hl: ["let ana = room.join", "let ivan = room.join", "let vera = room.join"], on: ["ana", "ivan", "vera"], hide: ["a", "ri", "rv"] },
        { say: "Ana šalje jednom, sobi. Soba umnožava poruku i preskače pošiljaoca.", hl: ["room.send(ana, \"zdravo\")", "user.inbox.push"], out: ["stiglo do 2"], show: ["a", "ri", "rv"], on: ["ana", "a", "ri", "rv", "room"], ok: ["ivan", "vera"], set: { ivan: { lines: ["poruka: 1"] }, vera: { lines: ["poruka: 1"] }, note: { text: "jedno slanje, dva primaoca" } } },
        { say: "Vera utišava Ivana. Izmena je samo u sobi: Ivan o tome ne dobija nikakav znak, i njegov kod se ne menja.", hl: ["room.mute(vera, ivan)", "self.muted.push"], hide: ["a", "ri", "rv"], on: ["room", "vera"], set: { room: { lines: ["Vera ne čuje Ivana"] }, note: { text: "pravilo je na jednom mestu" } } },
        { say: "Ivan pita ko igra šah. Soba za svakog primaoca proveri pravilo, i Vera poruku ne dobija.", hl: ["self.muted.contains(&(i, from))", "room.send(ivan"], out: ["stiglo do 1"], show: ["i", "ra"], on: ["ivan", "i", "ra", "room"], ok: ["ana"], bad: ["vera"], set: { ana: { lines: ["poruka: 1"] }, note: { text: "Vera je preskočena" } } },
        { say: "Vera šalje i Ivan je čuje. Par <code>(vera, ivan)</code> ima smer, pa utišavanje ne važi unazad.", hl: ["room.send(vera", "muted: Vec<(usize, usize)>"], out: ["stiglo do 2"], show: ["v", "ri"], hide: ["i"], on: ["vera", "v", "ra", "ri", "room"], ok: ["ana", "ivan"], set: { ana: { lines: ["poruka: 2"] }, ivan: { lines: ["poruka: 2"] }, note: { text: "pravilo važi u jednom smeru" } } },
        { say: "U sandučićima se vidi ishod: Vera ima samo Aninu poruku.", hl: ["for user in &room.users"], out: ["Ana [\"Ivan: ko igra šah?\", \"Vera: ja bih šah\"]", "Ivan [\"Ana: zdravo\", \"Vera: ja bih šah\"]", "Vera [\"Ana: zdravo\"]"], hide: ["v", "ra", "ri"], ok: ["ana", "ivan", "vera"], set: { note: { text: "2, 2 i 1 poruka" } } },
      ],
      uml: {
        rows: [["Room", "User"]],
        classes: {
          Room: { kind: "struct", role: "Mediator", fields: ["users: Vec<User>", "muted: Vec<(usize, usize)>"], methods: ["join(name: &str): usize", "mute(who: usize, whom: usize)", "send(from: usize, text: &str): usize"] },
          User: { kind: "struct", role: "Colleague", fields: ["name: &str", "inbox: Vec<String>"] },
        },
        relations: [["Room", "owns", "User", "0..*"]],
        note: "Strelica ide samo u jednom smeru. U knjizi kolega drži vezu ka posredniku; ovde učesnik ima samo broj, a poruku šalje onaj ko drži sobu. Tako nestaje krug vlasništva, i <code>Rc</code> i <code>Weak</code> nisu potrebni.",
      },
      article: [
        ["Problem", "<p>Kad svako drži spisak ostalih, ulazak nove osobe menja sve spiskove, a utišavanje mora da se dogovori sa svakim pošiljaocem. Uz to pošiljalac tada zna da je utišan.</p>"],
        ["Razlika od obrasca Observer", "<p>Kod <a href=\"../observer/index.html\">Observer</a>-a izvor javlja svima prijavljenima, i ne bira. Ovde soba <b>odlučuje</b> za svaki par, a poruke idu u svim smerovima.</p>"],
        ["Zamka: ispravka pravila", "<p>Uslov poredi <code>(i, from)</code>, a ne <code>(from, i)</code>. Zamenjen redosled bi utišao Veru umesto Ivana. Sa dva broja istog tipa prevodilac to ne može da prijavi; poseban tip za svaku ulogu može.</p>"],
        ["U stvarnom kodu", "<p>Sandučad ne smeju da rastu bez granice kad neko prestane da čita. Kad je učesnik na mreži, umesto <code>Vec</code> stoji kanal ograničene veličine; vidi <a href=\"../../rust_patterns/channels/index.html\">Channels</a>.</p>"],
      ],
    },
    {
      file: "order_form", title: "Polja koja zavise", height: 330,
      lead: "Kad se označi „kupujem kao firma“, pojavi se polje za PIB, i bez njega se porudžbina ne šalje. Ta veza ne pripada ni kvadratiću, ni polju, ni dugmetu.",
      nodes: {
        form: { at: [280, 126, 190, 80], title: "Form", lines: ["company: ne"] },
        box: { at: [30, 40, 170, 64], title: "firma", lines: ["isključeno"] }, mail: { at: [30, 220, 170, 64], title: "email", lines: ["prazno"] },
        tax: { at: [560, 40, 170, 64], title: "tax_id", lines: ["sakriveno"] }, btn: { at: [560, 220, 170, 64], title: "submit", lines: ["isključeno"] },
        note: { at: [375, 304], text: "polja se međusobno ne poznaju" },
      },
      wires: { a: { from: "box", to: "form" }, b: { from: "mail", to: "form" }, c: { from: "form", to: "tax" }, d: { from: "form", to: "btn" } },
      steps: [
        { say: "Upisan je mejl. Polje javlja obrascu, a on zaključuje da je sve potrebno popunjeno i uključuje dugme.", hl: ["Event::Email(text) =>", "self.submit.enabled ="], out: ["mejl       | PIB polje: ne, slanje: može"], on: ["mail", "b", "form", "d"], ok: ["btn"], set: { mail: { lines: ["ana@primer.rs"] }, btn: { lines: ["uključeno"] } } },
        { say: "Jedan klik na kvadratić menja <b>dva</b> druga dela: pojavi se polje za PIB, a dugme se isključi, jer je polje prazno.", hl: ["Event::Company(on) =>", "self.tax_id.visible = self.company"], out: ["firma      | PIB polje: da, slanje: ne može"], on: ["box", "a", "form", "c", "d", "tax"], bad: ["btn"], set: { box: { lines: ["uključeno"] }, form: { lines: ["company: da"] }, tax: { lines: ["vidljivo, prazno"] }, btn: { lines: ["isključeno"] }, note: { text: "jedan događaj, dve posledice" } } },
        { say: "PIB ima devet cifara i dugme se opet uključuje. Polje za PIB o dugmetu ne zna ništa.", hl: ["self.tax_id.text.len() == 9"], out: ["PIB        | PIB polje: da, slanje: može"], on: ["form", "d", "tax"], ok: ["btn"], set: { tax: { lines: ["123456789"] }, btn: { lines: ["uključeno"] }, note: { text: "9 cifara je u redu" } } },
        { say: "Korisnik obriše deo broja. Obrazac računa sve iznova, pa ne postoji poseban slučaj „bilo je ispravno, pa više nije“.", hl: ["Event::TaxId(text) =>", "self.refresh();"], out: ["kratak PIB | PIB polje: da, slanje: ne može"], on: ["form", "d"], bad: ["tax", "btn"], set: { tax: { lines: ["123"] }, btn: { lines: ["isključeno"] }, note: { text: "3 cifre nisu dovoljne" } } },
        { say: "Kvadratić se isključi. U sakrivenom polju i dalje stoji neispravno „123“, ali ono više ne važi. Bez tog uslova dugme bi ostalo isključeno, a korisnik ne bi video zašto.", hl: ["let tax_ok = !self.tax_id.visible"], out: ["bez firme  | PIB polje: ne, slanje: može"], on: ["box", "a", "form", "c", "d"], ok: ["btn"], old: ["tax"], set: { box: { lines: ["isključeno"] }, form: { lines: ["company: ne"] }, tax: { lines: ["sakriveno, 123"] }, btn: { lines: ["uključeno"] }, note: { text: "sakriveno polje se ne proverava" } } },
      ],
      uml: {
        rows: [["Event", "Form"], ["Input", "Button"]],
        classes: {
          Event: { kind: "enum", fields: ["Company(bool)", "Email(&str)", "TaxId(&str)"] },
          Form: { kind: "struct", role: "Mediator", fields: ["company: bool", "email: Input", "tax_id: Input", "submit: Button"], methods: ["notify(event: Event)", "refresh()"] },
          Input: { kind: "struct", role: "Colleague", fields: ["text: String", "visible: bool"] },
          Button: { kind: "struct", role: "Colleague", fields: ["enabled: bool"] },
        },
        relations: [["Form", "uses", "Event"], ["Form", "owns", "Input", "2"], ["Form", "owns", "Button", "1"]],
        note: "<code>Input</code> i <code>Button</code> nemaju nijednu izlaznu strelicu, pa mogu da se koriste u svakom drugom obrascu. Sve strelice polaze od <code>Form</code>: u njemu je sva zavisnost, i to je cena obrasca.",
      },
      article: [
        ["Problem", "<p>Kad kvadratić direktno uključuje polje, a polje dugme, isti kvadratić ne može u drugi obrazac. Sa četiri dela veza može biti i dvanaest, i nijedno mesto ne kaže kada je slanje dozvoljeno.</p>"],
        ["Zašto računati sve iznova", "<p>Alternativa je da svaki događaj promeni samo ono na šta utiče. Tada ishod zavisi od redosleda klikova, i svaki nov događaj traži proveru sa svim ostalim. <code>refresh</code> gleda samo trenutne podatke, pa je isti posle bilo kog redosleda.</p>"],
        ["Zamka: posrednik koji zna sve", "<p>Obrazac lako preuzme i proveru mejla, i cene, i slanje. U njemu treba da ostanu samo <b>veze</b> između delova. Pravilo „PIB ima devet cifara“ bolje je kao poseban tip; vidi <a href=\"../../rust_patterns/parse_dont_validate/index.html\">Parse, don't validate</a>.</p>"],
        ["U stvarnom kodu", "<p>Provera na ekranu je pomoć korisniku, a ne zaštita: server mora da proveri isto. I pri slanju treba izostaviti sakriveno „123“, jer se podatak iz sakrivenog polja inače pošalje.</p>"],
      ],
    },
    {
      file: "courier_dispatch", title: "Dispečer i kuriri", height: 340,
      lead: "Paketi se dele kuririma ravnomerno. Kad neko otkaže usred dana, njegove pakete treba podeliti drugima, a kuriri ne znaju ko koliko ima.",
      nodes: {
        disp: { at: [270, 30, 220, 80], title: "Dispatcher", lines: ["čeka: ništa"] },
        ana: { at: [40, 190, 180, 80], title: "Ana", lines: ["prazno"] }, ivan: { at: [290, 190, 180, 80], title: "Ivan", lines: ["prazno"] }, vera: { at: [540, 190, 180, 80], title: "Vera", lines: ["prazno"] },
        note: { at: [380, 316], text: "opterećenje vidi samo dispečer" },
      },
      wires: { a: { from: "disp", to: "ana" }, i: { from: "disp", to: "ivan" }, v: { from: "disp", to: "vera" } },
      steps: [
        { say: "Troje kurira i pet paketa. Svaki paket ide onome ko ih trenutno ima najmanje.", hl: ["for parcel in 1..=5", "free.min_by_key"], on: ["disp", "ana", "ivan", "vera"] },
        { say: "Prva tri paketa idu redom, a četvrti i peti opet od prvog, jer su tada svi jednaki.", hl: ["courier.parcels.push(parcel)"], out: ["Ana [1, 4], Ivan [2, 5], Vera [3]; čeka []"], ok: ["ana", "ivan", "vera"], on: ["a", "i", "v"], set: { ana: { lines: ["1, 4"] }, ivan: { lines: ["2, 5"] }, vera: { lines: ["3"] }, note: { text: "razlika je najviše jedan paket" } } },
        { say: "Ana javlja da ne može dalje. To je sve što kaže; kome idu paketi nije njena briga.", hl: ["dispatcher.on_leave(\"Ana\")", "c.active = false"], bad: ["ana"], on: ["disp"], hide: ["a"], set: { ana: { lines: ["1, 4", "ne radi"] }, note: { text: "dva paketa bez kurira" } } },
        { say: "<code>take</code> isprazni Anu pre podele, pa nijedan paket nije kod dvoje. Paket 1 ide Veri, koja ima najmanje, a 4 Ivanu, jer su tada izjednačeni.", hl: ["std::mem::take(&mut c.parcels)", "self.assign(parcel)"], out: ["Ana [], Ivan [2, 5, 4], Vera [3, 1]; čeka []"], on: ["i", "v", "disp"], ok: ["ivan", "vera"], dim: ["ana"], set: { ana: { lines: ["prazno", "ne radi"] }, ivan: { lines: ["2, 5, 4"] }, vera: { lines: ["3, 1"] }, note: { text: "isto pravilo kao pri prvoj podeli" } } },
        { say: "Otkazuje i Vera, pa sve preuzima Ivan. Pravilo je isto, samo je izbor sužen na jednog.", hl: ["dispatcher.on_leave(\"Vera\")", "filter(|c| c.active)"], out: ["Ana [], Ivan [2, 5, 4, 3, 1], Vera []; čeka []"], on: ["i", "disp"], ok: ["ivan"], dim: ["ana"], bad: ["vera"], hide: ["v"], set: { vera: { lines: ["prazno", "ne radi"] }, ivan: { lines: ["2, 5, 4, 3, 1"] }, note: { text: "radi samo Ivan" } } },
        { say: "Otkaže i Ivan. Nema nikoga, pa paketi čekaju kod dispečera. <code>min_by_key</code> nad praznim izborom vraća <code>None</code>, i taj slučaj je morao da dobije svoju granu: nijedan paket nije nestao.", hl: ["dispatcher.on_leave(\"Ivan\")", "None => self.waiting.push(parcel)"], out: ["Ana [], Ivan [], Vera []; čeka [2, 5, 4, 3, 1]"], ok: ["disp"], bad: ["ivan"], dim: ["ana", "vera"], hide: ["i"], set: { ivan: { lines: ["prazno", "ne radi"] }, disp: { lines: ["čeka: 2, 5, 4, 3, 1"] }, note: { text: "5 paketa, nijedan izgubljen" } } },
      ],
      uml: {
        rows: [["Dispatcher", "Courier"]],
        classes: {
          Dispatcher: { kind: "struct", role: "Mediator", fields: ["couriers: Vec<Courier>", "waiting: Vec<u32>"], methods: ["assign(parcel: u32)", "on_leave(name: &str)"] },
          Courier: { kind: "struct", role: "Colleague", fields: ["name: &str", "active: bool", "parcels: Vec<u32>"] },
        },
        relations: [["Dispatcher", "owns", "Courier", "0..*"]],
        note: "Isti oblik kao soba za ćaskanje, a drugi posao: tamo posrednik <b>prosleđuje</b> poruke, a ovde <b>raspoređuje</b> rad. Zbir paketa kod svih kurira i u <code>waiting</code> uvek je isti, i samo <code>Dispatcher</code> može to da garantuje.",
      },
      article: [
        ["Problem", "<p>Bez dispečera bi Ana morala da pita Ivana i Veru koliko imaju, pa da im sama preda pakete. Kad istovremeno otkaže i Vera, njih dve mogu da predaju pakete jedna drugoj.</p>"],
        ["Zašto baš posrednik", "<p>„Najmanje opterećen“ je pitanje o svima, pa odgovor ne može da stoji kod jednog kurira. Ista funkcija <code>assign</code> radi i prvu podelu i preuzimanje, zato pravilo ne može da se razlikuje.</p>"],
        ["Zamka: paketi koji čekaju", "<p>Paketi iz <code>waiting</code> se ovde nikom ne dodeljuju kad se neko vrati na posao. Metoda <code>on_return</code> mora da ih ponovo provuče kroz <code>assign</code>, inače čekaju zauvek, a program izgleda ispravno.</p>"],
        ["U stvarnom kodu", "<p>Kad su kuriri programi na mreži, oni ne stignu da jave da su otkazali. Dispečer tada mora sam da zaključi, po tome što se dugo ne javljaju, i može da pogreši; vidi <a href=\"../../architecture/lease_fencing/index.html\">Lease with fencing token</a>.</p>"],
      ],
    },
  ],
});
