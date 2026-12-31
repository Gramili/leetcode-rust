// Channels in memory: vlasništvo prolazi kroz kanal, a slova na heap-u miruju. Ispod crteža je traka po nitima.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const nit = (...vars) => ({ name: "nit", thread: "other", vars });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true }, ONE = "kanal je jedno mesto";
  const H = v("other", "ručka niti"), DONE = v("other", "", { moved: "potrošeno" }), GONE = (name, why = true) => v(name, "", { moved: why });
  const str = (name, t, to, o) => v(name, `ptr, len ${t.length}, cap ${t.length}`, { to, ...o });
  const end = (name, o) => v(name, "adresa", { to: "red", ...o });
  const slova = (id, t, title, o = {}) => ({ id, title, cells: [...t], ...o });
  // Kanal: šta je u redu. Poruka je String, pa u redu stoje njegova tri broja, a strelica vodi do slova.
  const red = (waiting, o = {}) => ({ id: "red", title: "kanal", text: `u redu: ${waiting.length ? waiting.join("; ") : "ništa"}`, ...o });
  const msg = (t) => `ptr, len ${t.length}, cap ${t.length}`;
  const st = (who, stack, heap, count, hl, say, o) => ({ who, stack, heap, count: [...count, ONE], hl: [hl].flat(), say, ...o });
  // Visina crteža se računa iz kadrova: broj redova ne zavisi od ulaza. `names` je prazan kad je nit samo jedna.
  const scene = (o, names, steps) => {
    const low = Math.max(...steps({ text: "hvala" }).flatMap((f) => LC.memory({ ...f, count: null, error: null }, 0).filter((m) => m.type === "cell").map((m) => m.y + m.h))), mem = low + (o.fails ? 92 : 34);
    return { ...o, height: mem + (names.length ? LC.lifeline.height(names.length) : 0),
      frames: (input) => {
        const all = steps(input), rows = names.map((name, i) => ({ name, parts: all.map((f) => f.who[i]) }));
        return all.map(({ who, ...f }, at) => (names.length ? { ...f, life: { title: "ko šta radi, po koracima", legend: "jedan mogući redosled", cols: all.map((_, i) => String(i + 1)), rows, at } } : f));
      },
      draw: (f) => [...LC.memory(f, mem), ...(f.life ? LC.lifeline(f.life, mem) : [])] };
  };
  const TWO = ["glavna nit", "druga nit"], STR = "pub fn run(text: &str) -> String {", NUM = "pub fn run(text: &str) -> usize {", FROM = "let s = String::from(text);";
  const begin = (hl, say) => st(["radi", null], [run()], [], [0, 0], hl, say);

  const sent = scene({
    id: "slanje", tab: "1. send", name: "send i recv", file: "sent", title: "Vrednost ode, a slova ostanu na mestu",
    lead: "<code>send</code> premesti <code>String</code>: prvo u red kanala, a <code>recv</code> iz reda na stack druge niti. Kroz kanal prođu tri broja, a slova se ne pomeraju.",
    pro: "Cena slanja ne zavisi od dužine teksta", con: "Nit koja je poslala vrednost više je nema",
    article: [
      ["Dva premeštanja", `<p>Slanje nije jedan skok sa stack-a na stack. Druga nit u tom trenutku možda radi nešto drugo, pa vrednost mora negde da sačeka. To mesto je red kanala, na heap-u, gde ga vide obe niti. Zato se tri broja prepišu dvaput: u red, pa iz reda.</p>`],
      ["Dokaz je u samom programu", `<p>Program pamti adresu slova pre slanja, a druga nit vrati adresu koju je zatekla. Odgovor <code>true</code> znači da su iste. Test <code>send_does_not_copy_the_text</code> šalje milion slova, a <code>send</code> za to vreme zatraži manje od 10.000 bajtova, i to za sam kanal.</p>`],
      ["Šta se ipak kopira", `<p>Sve što je u samoj vrednosti. <code>String</code> je 24 bajta, pa je to malo. Niz <code>[u8; 4096]</code> nema heap, pa se kroz kanal prepisuje ceo, i to dvaput. Ako takve vrednosti idu često, <code>Box</code> ih svede na 8 bajtova.</p>`],
      ["Zašto ovde ne treba Ordering", `<p>Druga nit mora da vidi i slova, a ne samo adresu. O tome brine kanal: ko primi poruku, vidi i sve što je nit koja ju je poslala pre toga upisala. Bez toga bi i program bez ijednog <code>unsafe</code> mogao da ima trku. Kako se to radi iznutra, pokazuje <a href="../atomics_ordering/index.html#par">Atomics and ordering</a>.</p>`],
      ["Kako je kanal nacrtan", `<p>Kao jedno mesto na heap-u. Biblioteka u stvari traži memoriju u delovima, za više poruka odjednom (test <code>unbounded_asks_as_it_grows</code>). Raspored tih delova dokumentacija ne obećava. Ni podaci o samoj niti nisu brojani.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const n = t.length, S = (o) => slova("s", t, "slova", o), B = v("before", "mesto slova"), REC = "let got = rx.recv().unwrap();";
    return [
      begin(STR, "Jedan tekst treba da pređe iz glavne niti u drugu."),
      st(["radi", null], [run(end("tx", ON), end("rx", ON))], [red([])], [1, 0], "let (tx, rx) = mpsc::channel::<String>();", `Kanal je na heap-u, a na stack-u su njegova dva kraja: ${code("tx")} šalje, ${code("rx")} prima.`),
      st(["radi", "čeka"], [run(end("tx"), GONE("rx"), H), nit(end("rx", ON))], [red([])], [1, 0], ["let other = thread::spawn(move || {", REC], `${code("rx")} prelazi u drugu nit. Ona odmah traži poruku, a red je prazan, pa čeka.`),
      st(["radi", "čeka"], [run(end("tx"), GONE("rx"), H, str("s", t, "s", ON), v("before", "mesto slova", ON)), nit(end("rx"))], [red([]), S()], [2, 0], [FROM, "let before = s.as_ptr() as usize;"], `Tekst nastaje u glavnoj niti. Uz to se pamti gde su slova, kao običan broj.`),
      st(["šalje", "čeka"], [run(end("tx"), GONE("rx"), H, GONE("s"), B), nit(end("rx"))], [red([msg(t)], { to: "s", ...ON }), S()], [2, 0], "tx.send(s).unwrap();", `Na stack-u glavne niti ${code("s")} više nema. Adresa, dužina i kapacitet su sada <b>u redu</b>, i kanal je vlasnik slova. Slova se nisu pomerila.`),
      st(["čeka", "prima"], [run(end("tx"), GONE("rx"), H, GONE("s"), B), nit(end("rx"), str("got", t, "s", ON))], [red([]), S()], [2, 0], REC, `${code("recv")} vadi ista tri broja iz reda i stavlja ih na stack druge niti. Strelica opet vodi na <b>isto mesto</b>.`),
      st(["čeka", "radi"], [run(end("tx"), GONE("rx"), H, GONE("s"), B), nit(end("rx"), str("got", t, "s"), v("rezultat", `mesto slova, ${n}`, ON))], [red([]), S({ on: Array(n).fill("active") })], [2, 0], "(got.as_ptr() as usize, got.len())", `Druga nit čita slova i zapisuje gde ih je našla.`),
      st(["radi", null], [run(end("tx"), GONE("rx"), DONE, GONE("s"), B, v("after", "mesto slova", ON), v("len", n, ON))], [red([]), S(FREED)], [2, 1], "let (after, len) = other.join().unwrap();", `Druga nit je gotova. ${code("got")} je bio vlasnik, pa je slova oslobodila ona, a tražila ih je glavna.`),
      st(["radi", null], [], [red([], FREED), S(FREED)], [2, 2], 'format!("{len} {}", before == after)', `Oba broja su ista: ${code("true")}. Nestaje i ${code("tx")}, poslednji kraj, i sa njim kanal.`, { answer: `${n} true` }),
    ];
  });

  const returned = scene({
    id: "vraceno", tab: "2. Primalac je otišao", name: "SendError", file: "returned", title: "Neposlata vrednost se vraća u grešci",
    lead: "<code>send</code> preuzme vrednost i kad ne može da je pošalje. Da bi se sačuvala, <code>SendError</code> je nosi nazad.",
    pro: "Ništa se ne gubi, i kopija unapred ne treba", con: "Uz sam <code>unwrap</code> vrednost nestane zajedno sa panikom",
    article: [
      ["Kada send ne uspe", `<p>Samo kad primaoca više nema. Neograničen kanal nikad nije pun, pa <code>send</code> na njemu ni ne čeka. Dokumentacija kaže da <code>Err</code> znači da vrednost sigurno neće stići.</p>`],
      ["Zašto je vrednost u grešci", `<p><code>send(s)</code> uzima vlasništvo pre nego što se zna ishod. Bez povratka bi pozivalac za svaki slučaj morao da napravi kopiju. <code>SendError&lt;T&gt;</code> ima jedno javno polje, i u njemu je baš ona vrednost koja je predata: ista slova, na istom mestu.</p>`],
      ["Šta se radi sa njom", `<p>Zavisi od programa: pošalje se na drugi kanal, upiše u dnevnik, ili se nit uredno ugasi, jer je primalac otišao pa posla više nema. <code>let _ = tx.send(s);</code> grešku zanemari, i vrednost se tu oslobodi.</p>`],
    ],
  }, [], ({ text: t }) => {
    const S = (o) => slova("s", t, "slova", o), B = (o) => v("before", "mesto slova", o), NO = GONE("rx", "pušteno");
    return [
      begin(STR, "Ovog puta primalac ode prerano. Dovoljna je i jedna nit da se vidi šta se desi sa vrednošću."),
      st([], [run(end("tx", ON), end("rx", ON))], [red([])], [1, 0], "let (tx, rx) = mpsc::channel();", `Isti kanal, sa dva kraja.`),
      st([], [run(end("tx"), end("rx"), str("s", t, "s", ON), B(ON))], [red([]), S()], [2, 0], [FROM, "let before = s.as_ptr();"], `Tekst koji treba poslati, i mesto na kome su slova.`),
      st([], [run(end("tx"), NO, str("s", t, "s"), B())], [red([], { title: "kanal, bez primaoca", ...BAD }), S()], [2, 0], "drop(rx);", `Primalac nestaje. Kanal i dalje postoji, jer ga drži ${code("tx")}, ali iz njega više niko neće čitati.`),
      st([], [run(end("tx"), NO, GONE("s"), B(), v("greška", "SendError, 0: ptr", { to: "s", ...BAD }))], [red([], { title: "kanal, bez primaoca" }), S()], [2, 0], "let back = tx.send(s).unwrap_err().0;", `${code("send")} je preuzeo ${code("s")}, video da primaoca nema, i vratio ${code("SendError")}. U njemu je ista vrednost.`),
      st([], [run(end("tx"), NO, GONE("s"), B(), str("back", t, "s", { state: "found" }))], [red([], { title: "kanal, bez primaoca" }), S()], [2, 0], "let back = tx.send(s).unwrap_err().0;", `Polje ${code(".0")} vadi tekst iz greške. Opet ima vlasnika na stack-u, i ništa nije kopirano.`),
      st([], [], [red([], FREED), S(FREED)], [2, 2], 'format!("{back} {}", back.as_ptr() == before)', `Tekst je sačuvan, na istom mestu kao pre slanja. Na kraju ga oslobađa ${code("back")}.`, { answer: `${t} true` }),
    ];
  });

  const unread = scene({
    id: "neprocitano", tab: "3. Ok nije prijem", name: "Nepročitana poruka", file: "unread", title: "Poslato, a nikad primljeno",
    lead: "Dve poruke, i oba <code>send</code>-a vrate <code>Ok</code>. Druga nit uzme jednu i završi. Šta je sa drugom?",
    pro: "Nepročitane poruke ne cure: oslobode se sa primaocem", con: "Pošiljalac ne sazna da je poruka propala",
    article: [
      ["Šta Ok znači", `<p>Samo da je primalac u tom trenutku postojao. Dokumentacija izričito kaže da <code>Ok</code> ne znači da će poruka biti primljena. Ko mora da zna da je posao urađen, traži odgovor: drugi kanal u suprotnom smeru, ili rezultat iz <code>join</code>-a.</p>`],
      ["Ko oslobađa nepročitano", `<p>Kanal je vlasnik poruka koje čekaju. Kad primalac nestane, te poruke niko ne može da pročita, pa se puste odmah, iako <code>tx</code> još postoji. Radi to nit u kojoj je primalac nestao. Oba dela proverava test <code>unread_message_goes_with_the_receiver</code>.</p>`],
      ["Obrnuto nije isto", `<p>Kad nestane <b>pošiljalac</b>, poruke u redu ostaju. Primalac ih pročita sve, i tek onda sazna da novih neće biti (test <code>messages_outlive_the_sender</code>). Zato se posao uredno završava puštanjem svih <code>tx</code>, a ne puštanjem <code>rx</code>.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const n = t.length, A = (o) => slova("a", t, "slova, prva poruka", o), B = (o) => slova("b", t, "slova, druga poruka", o), F = GONE("first"), S = GONE("second"), SP = "let other = thread::spawn(move || rx.recv().unwrap().len());";
    return [
      begin(STR, "Šalju se dve iste poruke, a primalac će pročitati samo jednu."),
      st(["radi", null], [run(end("tx"), end("rx"), str("first", t, "a", ON), str("second", t, "b", ON))], [red([]), A(), B()], [3, 0], ["let (tx, rx) = mpsc::channel();", "let first = String::from(text);", "let second = first.clone();"], `Kanal i dva teksta, svaki sa svojim slovima.`),
      st(["šalje", null], [run(end("tx"), end("rx"), F, str("second", t, "b"))], [red([`len ${n}`], { to: ["a"], ...ON }), A(), B()], [3, 0], "tx.send(first).unwrap();", `Prva poruka je u redu. Niko još ne čita, a ${code("send")} svejedno ne čeka.`),
      st(["šalje", null], [run(end("tx"), end("rx"), F, S)], [red([`len ${n}`, `len ${n}`], { to: ["a", "b"], ...ON }), A(), B()], [3, 0], "tx.send(second).unwrap();", `I druga. Oba slanja su vratila ${code("Ok")}, i kanal je sada vlasnik oba teksta.`),
      st(["radi", "prima"], [run(end("tx"), GONE("rx"), F, S, H), nit(end("rx"), str("poruka", t, "a", ON))], [red([`len ${n}`], { to: ["b"] }), A(), B()], [3, 0], SP, `Druga nit uzima najstariju poruku. Ona poslata posle nje i dalje čeka u redu.`),
      st(["čeka", "radi"], [run(end("tx"), GONE("rx"), F, S, H), nit(end("rx", ON), GONE("poruka", "pušteno"), v("rezultat", n))], [red([`len ${n}`], { to: ["b"] }), A(FREED), B()], [3, 1], SP, `Pročitana poruka je potrošena. Zatvorenje se završava, pa je sledeći na redu za puštanje ${code("rx")}.`),
      st(["radi", null], [run(end("tx"), GONE("rx"), F, S, DONE, v("len", n, ON))], [red([], { title: "kanal, bez primaoca", ...BAD }), A(FREED), B(FREED)], [3, 2], "let len = other.join().unwrap();", `Sa ${code("rx")} je nestala i nepročitana poruka. ${code("Ok")} od maločas je bio tačan, a poruku niko nije video.`),
      st(["radi", null], [run(end("tx"), GONE("rx"), F, S, DONE, v("len", n), v("late", "true", BAD))], [red([], { title: "kanal, bez primaoca" }), A(FREED), B(FREED)], [3, 2], "let late = tx.send(String::new()).is_err();", `Tek sledeće slanje vrati grešku. Prazan tekst nema slova, pa na heap-u ništa novo.`),
      st(["radi", null], [], [red([], FREED), A(FREED), B(FREED)], [3, 3], 'format!("{len} {late}")', `Tri mesta, tri oslobađanja. Memorija je u redu, ali jedna poruka je propala, a pošiljalac to nije saznao.`, { answer: `${n} true` }),
    ];
  });

  const bounded = scene({
    id: "ogranicen", tab: "4. sync_channel", name: "sync_channel(1)", file: "bounded", number: true, title: "Pun red zaustavi onoga ko šalje",
    lead: "Običan kanal raste dok ima memorije. <code>sync_channel(1)</code> ima jedno mesto: ko dođe na pun red, čeka da se ono oslobodi.",
    pro: "Koliko poruka čeka u memoriji, zna se unapred", con: "Brža nit čeka sporiju, a lako je napraviti i uzajamno čekanje",
    article: [
      ["Čemu ograničenje", `<p>Ako jedna nit proizvodi brže nego što druga troši, u neograničenom kanalu se poruke gomilaju, svaka sa svojim blokom na heap-u. Program radi, a memorija raste. Ograničen red to pretvara u čekanje, koje se vidi odmah.</p>`],
      ["Koliko poruka zaista postoji", `<p>Više nego što red ima mesta. Uz onu u redu, jednu može da drži onaj ko čeka da je pošalje, a jednu onaj ko je upravo obrađuje. Poruka tada istovremeno može biti tri, a ovaj raspored stigne do dve.</p>`],
      ["Kada se traži memorija", `<p>Ograničen kanal ima mesta spremna od početka, pa hiljadu slanja i prijema ne traži ništa novo (test <code>bounded_asks_once</code>). To važi za sam red. Slova svake poruke su posebna memorija. Tako radi ovo izdanje biblioteke; dokumentacija ne obećava.</p>`],
      ["Kad čekanje ne dolazi u obzir", `<p><code>try_send</code> na pun red odmah vrati <code>TrySendError::Full</code>, i vrednost je opet u grešci. Tako server može da odbije zahtev umesto da stane.</p>`],
      ["Mesta: 0", `<p><code>sync_channel(0)</code> je dozvoljen: tada nema gde da se čeka, pa <code>send</code> stoji dok druga nit ne preuzme vrednost iz ruke u ruku.</p>`],
    ],
  }, TWO, ({ text: t }) => {
    const n = t.length, SEND = "tx.send(s.clone()).unwrap();", SUM = "let total = rx.iter().map(|one| one.len()).sum();", MADE = "let (tx, rx) = mpsc::sync_channel(1);";
    const row = (k, o = {}) => red(k ? [`${k}. poruka`] : [], { title: "kanal, mesta: 1", ...(k ? { to: `m${k}` } : {}), ...o }), S = (o) => slova("s", t, "slova od s", o), M = (k, o) => slova(`m${k}`, t, `slova, ${k}. poruka`, o);
    const main = (...x) => run(GONE("tx"), end("rx"), GONE("s"), H, ...x), T = (...x) => nit(end("tx"), str("s", t, "s"), ...x), hold = (k, o) => v("poruka", `${k}., adresa`, { to: `m${k}`, ...o }), one = (k) => str("one", t, `m${k}`, ON), sum = (x, o) => v("zbir", x, o);
    return [
      begin(NUM, "Druga nit šalje tri poruke, a glavna ih prima. Red ima samo jedno mesto."),
      st(["radi", null], [run(end("tx", ON), end("rx", ON), str("s", t, "s", ON))], [row(0), S()], [2, 0], [MADE, FROM], `Broj u zagradi je broj mesta u redu. ${code("s")} je tekst od koga će se praviti poruke.`),
      st(["radi", "radi"], [main(), nit(end("tx", ON), str("s", t, "s", ON))], [row(0), S()], [2, 0], "let other = thread::spawn(move || {", `Kraj za slanje i tekst prelaze u drugu nit.`),
      st(["radi", "šalje"], [main(), T()], [row(1, ON), S(), M(1)], [3, 0], SEND, `Prva poruka ima svoja slova, i staje u red. Red je sada pun.`),
      st(["radi", "čeka"], [main(), T(hold(2, BAD))], [row(1), S(), M(1), M(2)], [4, 0], SEND, `Druga poruka je napravljena, ali mesta nema. Nit stoji <b>unutar</b> ${code("send")}, i poruku drži ona.`),
      st(["prima", "šalje"], [main(one(1), sum(0)), T()], [row(2, ON), S(), M(1), M(2)], [4, 0], SUM, `Glavna uzima prvu poruku. Mesto se oslobodilo, pa druga ulazi u red i nit nastavlja.`),
      st(["radi", "čeka"], [main(sum(n, ON)), T(hold(3, BAD))], [row(2), S(), M(1, FREED), M(2), M(3)], [5, 1], [SUM, SEND], `Prva je sabrana i oslobođena. Treća je napravljena, i opet se čeka na mesto.`),
      st(["prima", null], [main(one(2), sum(n))], [row(3, ON), S(FREED), M(1, FREED), M(2), M(3)], [5, 2], SUM, `Glavna uzima drugu, a treća ulazi u red. Druga nit je time završila, i pustila ${code("tx")} i ${code("s")}.`),
      st(["prima", null], [main(one(3), sum(2 * n))], [row(0), S(FREED), M(1, FREED), M(2, FREED), M(3)], [5, 3], SUM, `Pošiljaoca više nema, ali poslednja poruka je sačekala u redu, i sada je uzeta.`),
      st(["radi", null], [run(GONE("tx"), end("rx"), GONE("s"), DONE, v("total", 3 * n, ON))], [row(0), S(FREED), M(1, FREED), M(2, FREED), M(3, FREED)], [5, 4], [SUM, "other.join().unwrap();"], `Red je prazan i pošiljaoca nema, pa ${code("iter")} staje sam.`),
      st(["radi", null], [], [row(0, FREED), S(FREED), M(1, FREED), M(2, FREED), M(3, FREED)], [5, 5], NUM, `Vraća se ${code(3 * n)}. U redu nikad nije bilo više od jedne poruke.`, { answer: String(3 * n) }),
    ];
  });

  const ERR = "E0597: s ne živi dovoljno dugo za drugu nit";
  const wrong = scene({
    id: "greska", tab: "5. E0597", name: "Poslat je samo pogled", file: "sent_view", fails: "E0597", number: true, title: "Adresa pređe u drugu nit, a vlasnik ne",
    lead: "Kroz kanal se šalje <code>&amp;s</code> umesto <code>s</code>. Vlasnik ostaje u glavnoj niti, a nit iz <code>thread::spawn</code> sme da ga nadživi.",
    pro: "Pogled na oslobođenu memoriju je sprečen pre pokretanja", con: "Poruka pokazuje na <code>spawn</code>, a ne na red koji treba menjati",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0597]: \`s\` does not live long enough</code>, uz <code>argument requires that \`s\` is borrowed for \`'static\`</code>. Taj drugi deo je na redu sa <code>thread::spawn</code>: zatvorenje sadrži <code>rx</code> tipa <code>Receiver&lt;&amp;str&gt;</code>, pa i pogledi koji kroz njega prođu moraju da važe do kraja programa.</p>`],
      ["Zar join ne garantuje red", `<p>U ovom programu bi <code>join</code> zaista sačekao. Ali <code>join</code> je običan poziv, i ništa ne tera program da do njega stigne: pre njega može da bude <code>return</code> ili panika. Prevodilac zato ne računa na njega.</p>`],
      ["Kako se popravlja", `<ul><li><code>tx.send(s)</code>: pošalji vlasništvo, kao u prvom programu.</li>
        <li><code>tx.send(s.clone())</code>: ako tekst treba i ovde. To su nova slova.</li>
        <li><code>Arc&lt;str&gt;</code>: ako isti veliki tekst ide na više mesta.</li>
        <li><code>thread::scope</code>: niti tada sigurno završe pre <code>s</code>, pa pogled sme kroz kanal. Test je <code>scope_may_send_views</code>.</li></ul>`],
    ],
  }, TWO, ({ text: t }) => {
    const S = (o) => slova("s", t, "slova", o), G = GONE("rx"), look = (name, o) => v(name, `ptr, len ${t.length}`, { to: "s", borrow: true, ...o }), E = { error: ERR };
    return [
      begin(NUM, "Isti posao kao u prvom programu, ali se šalje pogled umesto teksta."),
      st(["radi", "čeka"], [run(end("tx", ON), G, H), nit(end("rx", ON))], [red([])], [1, 0], ["let (tx, rx) = mpsc::channel::<&str>();", "let other = thread::spawn(move || rx.recv().unwrap().len());"], `Kanal za poglede. Druga nit već čeka prvu poruku.`),
      st(["radi", "čeka"], [run(end("tx"), G, H, str("s", t, "s", ON)), nit(end("rx"))], [red([]), S()], [2, 0], FROM, `Vlasnik teksta je ${code("s")}, na stack-u glavne niti.`),
      st(["šalje", "čeka"], [run(end("tx"), G, H, str("s", t, "s")), nit(end("rx"))], [red([`ptr, len ${t.length}`], { to: "s", weak: ["s"], ...BAD }), S()], [2, 0], "tx.send(&s).unwrap();", `U red ide samo pogled, a ${code("s")} ostaje gde je. Prevodilac tu staje: ko će garantovati da ${code("s")} postoji dok druga nit čita?`, E),
      st(["radi", "prima"], [run(end("tx"), G, H, str("s", t, "s")), nit(end("rx"), look("poruka", { bad: true, ...BAD }))], [red([]), S()], [2, 0], "tx.send(&s).unwrap();", `Da se prevede, druga nit bi imala adresu slova koja joj ne pripadaju.`, E),
      st([null, "radi"], [nit(end("rx"), look("poruka", { bad: true, ...BAD }))], [red([]), S({ freed: "oslobođeno, a gleda se", ...BAD })], [2, 1], "tx.send(&s).unwrap();", `Ako se glavna funkcija završi pre reda sa ${code("join")}, na primer zbog panike, ${code("s")} nestaje i slova se oslobađaju. Druga nit i dalje radi, i čita ono čega više nema.`, { ...E, answer: "ne prevodi se: E0597" }),
    ];
  });

  LC.start({
    title: "Channels in memory", group: "Concurrency", home: "memory/index.html", strict: true, date: "2026-12-30",
    summary: "Šta se dešava sa vrednošću koja prođe kroz kanal: ko je kada vlasnik, gde su slova, i šta bude sa porukom koju niko ne primi.",
    main: { param: "text", arg: ({ text }) => ({ name: "word", kind: "string", lit: JSON.stringify(text), shown: text }) },
    input: {
      fields: [{ id: "text", label: "tekst", size: 10 }],
      presets: [{ label: "Pet slova", values: { text: "hvala" } }, { label: "Jedno slovo", values: { text: "a" } }, { label: "Osam slova", values: { text: "memorija" } }],
      parse({ text }) {
        if (!/^[a-zA-Z]{1,8}$/.test(text.trim())) throw new Error("Od 1 do 8 slova bez kvačica; svako je tada tačno jedan bajt.");
        return { text: text.trim() };
      },
      random: (rnd) => ({ text: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("") }),
      valid: ({ text: t }, answer, { id }) => answer === { slanje: `${t.length} true`, vraceno: `${t} true`, neprocitano: `${t.length} true`, ogranicen: String(3 * t.length), greska: "ne prevodi se: E0597" }[id],
    },
    scenes: [sent, returned, unread, bounded, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Poruka u svakom trenutku ima jednog vlasnika",
      verdict: () => `<p>Prvo je to nit koja šalje, zatim kanal, pa nit koja prima. Slova na heap-u za to vreme miruju, a menja se samo ko sme da ih oslobodi.</p>
        <table><thead><tr><th>gde je poruka</th><th>ko je vlasnik</th><th>ako tu zapne</th></tr></thead><tbody>
        <tr><td>pre <code>send</code></td><td>nit koja šalje</td><td>oslobodi je ona</td></tr>
        <tr><td><code>send</code> vratio <code>Err</code></td><td>opet nit koja šalje, preko <code>SendError</code></td><td>može da je pošalje drugde</td></tr>
        <tr><td>u redu</td><td>kanal</td><td>oslobodi se kad nestane primalac</td></tr>
        <tr><td>posle <code>recv</code></td><td>nit koja prima</td><td>oslobodi je ona</td></tr></tbody></table>`,
      article: [
        ["channel ili sync_channel", `<p><code>channel()</code> kad je broj poruka po prirodi mali, ili kad onaj ko šalje ne sme da čeka. <code>sync_channel(n)</code> kad pošiljalac može dugo da bude brži od primaoca: tada je <code>n</code> granica koliko se čeka u memoriji. Koji je brži ovde nije mereno.</p>`],
        ["Kada kanal ne treba", `<ul><li>Jedan rezultat iz jedne niti: <code>join</code> ga već vraća.</li><li>Jedna vrednost koju čitaju svi: <code>Arc</code> ili <code>OnceLock</code>.</li><li>Stanje koje menja više niti: <a href="../shared_state/index.html">Mutex</a>. Kroz kanal bi za svako čitanje trebale dve poruke.</li></ul>`],
        ["Šta sme kroz kanal u drugu nit", `<p>Samo tip koji ima oznaku <code>Send</code>, isto kao kod <code>thread::spawn</code>. <code>Rc</code> zato ne može; zašto, vidi se na stranici <a href="../threads/index.html#greska">Threads and Arc</a>.</p>`],
        ["Šta je izostavljeno", `<p>Više pošiljalaca i kraj petlje. Program sa dva pošiljaoca je u <a href="../shared_state/index.html#kanal">Shared state between threads</a>, a šta se desi kad se jedan <code>tx</code> zaboravi u <a href="../../rust_patterns/channels/index.html">Channels instead of shared state</a>.</p>`],
        ["Povezane stranice", `<ul><li><a href="../moves/index.html"><b>Move, clone and copy</b></a>: isto premeštanje, bez niti.</li>
          <li><a href="../threads/index.html"><b>Threads and Arc</b></a>: predaja vrednosti kad nit tek nastaje.</li>
          <li><a href="../atomics_ordering/index.html"><b>Atomics and ordering</b></a>: zašto druga nit uz adresu vidi i slova.</li>
          <li><a href="../../data_structures/spsc_queue/index.html"><b>SPSC queue</b></a>: red između dve niti, napravljen od nule.</li>
          <li><a href="../../rust_patterns/channels/index.html"><b>Channels instead of shared state</b></a>: kada se bira kanal, a kada brava.</li><li><a href="../../rust_patterns/graceful_shutdown/index.html"><b>Graceful shutdown</b></a>: kako da nepročitane poruke ne nestanu pri gašenju.</li><li><a href="../../rust_patterns/return_input_on_error/index.html"><b>Return the input on failure</b></a>: isto pravilo za svaku funkciju koja uzme vrednost pa ne uspe.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/sync/mpsc/index.html" target="_blank" rel="noopener">std::sync::mpsc</a>, <a href="https://doc.rust-lang.org/std/sync/mpsc/struct.Sender.html#method.send" target="_blank" rel="noopener">Sender::send</a>, <a href="https://doc.rust-lang.org/std/sync/mpsc/struct.SendError.html" target="_blank" rel="noopener">SendError</a>, <a href="https://doc.rust-lang.org/std/sync/mpsc/fn.sync_channel.html" target="_blank" rel="noopener">sync_channel</a> i <a href="https://doc.rust-lang.org/error_codes/E0597.html" target="_blank" rel="noopener">E0597</a>.</p>`],
      ],
    },
  });
})();
