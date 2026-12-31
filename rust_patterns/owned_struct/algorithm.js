// Owned struct instead of a lifetime parameter: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 320;
  /** Vrednost uz ključ, kao field u src/. */
  const field = (text, key) => { for (const p of text.split(";")) { const i = p.indexOf("="); if (i >= 0 && p.slice(0, i).trim() === key) return p.slice(i + 1).trim(); } return null; };
  const config = (text) => ({ host: field(text, "host"), user: field(text, "user") });
  const useful = (c) => c.host.length + c.user.length;
  const report = (c, served) => `${c.user}@${c.host}, zahteva: ${served}`;

  // ---------- zajednički crtež ----------
  const TX = [{ x: 16, w: 356 }, { x: 388, w: 356 }];
  /** Gore dva teksta, ispod server sa dva polja i brojačem, na dnu ispis i zauzeće. `views` vodi strelice u tekst sa tim brojem. */
  const board = (f, input) => {
    const m = [];
    input.texts.forEach((t, i) => {
      const st = f.text[i];
      if (st === "none") return;
      m.push(label(`tl${i}`, TX[i].x, 26, `${i + 1}. čitanje, ${t.length} B${st === "gone" ? ": oslobođeno" : st === "stuck" ? ": niko ga ne gleda" : ""}`));
      m.push(mark.cell(`t${i}`, TX[i].x, 38, TX[i].w, 40, t, { size: 12, state: st === "gone" ? "ghost" : st === "stuck" || st === "bad" ? "compare" : st === "on" ? "active" : "idle" }));
    });
    m.push(mark.cell("srv", 16, 150, 728, 92, "", { state: f.srv ?? "idle" }), label("sl", 30, 172, f.name ?? "Server"));
    const c = f.config, own = f.own;
    [["host", 150], ["user", 356]].forEach(([k, x]) => m.push(mark.cell(k, x, 184, 190, 42, c ? `${k}: ${c[k]}` : `${k}: ?`, { size: 14, state: f.lost ? "compare" : !c ? "ghost" : own ? "found" : "active" })));
    m.push(mark.cell("cnt", 576, 184, 150, 42, f.served == null ? "zahteva: ?" : `zahteva: ${f.served}`, { size: 14, state: f.served == null ? "ghost" : f.reset ? "compare" : f.hit ? "active" : "idle" }));
    if (f.views != null && c) [["vh", 245, 0.3], ["vu", 451, 0.7]].forEach(([k, x, part]) => m.push(mark.link(k, x, 182, TX[f.views].x + TX[f.views].w * part, 81, { arrow: true, state: f.lost ? "compare" : "active" })));
    if (f.copy != null && c) [["vh", 245, 0.3], ["vu", 451, 0.7]].forEach(([k, x, part]) => m.push(mark.link(k, TX[f.copy].x + TX[f.copy].w * part, 81, x, 181, { arrow: true, state: "found" })));
    if (f.out) m.push(mark.text("out", 16, 280, f.out, { size: 16, cls: "strong" }));
    if (f.held != null) m.push(mark.text("held", 744, 306, `zauzeto slovima: ${f.held} B`, { anchor: "end", size: 14, cls: "strong" }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Podešavanja se menjaju dok server radi", height: H,
    lead: "Server pri pokretanju pročita fajl sa podešavanjima. Kad se fajl promeni, čita ga ponovo, bez gašenja. Od celog teksta trebaju mu samo dve vrednosti.",
    article: [
      ["Šta se tačno traži", `
        <p>Fajl je tekst oblika <code>host=db1; user=ana; note=proba</code>. Bitni su <code>host</code> i <code>user</code>, a ostalo se preskače. Posle svakog čitanja stigne nekoliko zahteva. Na kraju server ispiše sa čim radi i koliko je zahteva ukupno primio.</p>
        <p>Drugo čitanje menja podešavanja, a <b>ne</b> menja server: brojač zahteva ide dalje.</p>`],
      ["Dva trajanja koja treba razlikovati", `
        <p>Tekst fajla treba samo dok se iz njega čita. Podešavanja trebaju dok server radi. Prvo je delić sekunde, drugo mogu da budu meseci. Pitanje na ovoj stranici je šta se desi kad se to dvoje veže jedno za drugo.</p>`],
      ["Zašto se pogled sam nudi", `
        <p>Traženje u tekstu prirodno daje <code>&amp;str</code>, jer <code>split</code> i <code>split_once</code> vraćaju delove istog teksta. Najkraći put je da se ti pogledi upišu pravo u strukturu. Prevodilac tada zatraži oznaku trajanja (<code>E0106</code>), ona se dopiše, i dovde sve radi.</p>`],
    ],
    frames({ texts, requests }) {
      const [a, b] = texts.map(config), [r1, r2] = requests, total = texts[0].length;
      return [
        { text: ["none", "none"], name: "Server", say: "Server se tek pokreće. Trebaju mu dve vrednosti, a obe su u fajlu." },
        { text: ["on", "none"], say: `Fajl je pročitan. Ceo tekst zauzima ${code(`${total} B`)}.` },
        { text: ["on", "none"], config: a, own: true, served: 0, say: `Od toga serveru treba ${code(`${useful(a)} B`)}: ${code(a.host)} i ${code(a.user)}. Ostalo više nikome ne služi.` },
        { text: ["idle", "none"], config: a, own: true, served: r1, hit: true, say: `Server radi. Primljeno zahteva: ${code(r1)}.` },
        { text: ["idle", "on"], config: a, own: true, served: r1, say: "Neko je izmenio fajl, i on se čita ponovo. Server za to vreme ne staje. Pojavio se drugi tekst, a prvi je završio posao još odavno." },
        { text: ["idle", "idle"], config: b, own: true, served: r1, srv: "active", say: `Podešavanja su nova, a server je isti, pa brojač ostaje na ${code(r1)}.` },
        { text: ["idle", "idle"], config: b, own: true, served: r1 + r2, hit: true, out: report(b, r1 + r2), answer: report(b, r1 + r2), say: `Stižu i zahtevi posle izmene, ${code(r2)}. Treba da piše ${code(report(b, r1 + r2))}. Ostaje pitanje ko sme da oslobodi dva teksta gore, i kada.` },
      ];
    },
    draw: board,
  };

  // ---------- 1. pogledi ----------
  const borrowed = {
    id: "pogledi", tab: "1. Pogledi u tekst", name: "Struktura sa &'a str", file: "borrowed", title: "Server ne sme da nadživi tekst", height: H,
    lead: "Polja su pogledi u pročitani tekst. Ništa se ne kopira, ali podešavanja, i sve što ih drži, sada zavise od tuđeg teksta.",
    pro: "Čitanje ne traži novu memoriju; za kratak posao je to pravi izbor", con: "Oznaka se širi na server, a server ne može da pređe na nov tekst dok je stari kratkog veka",
    article: [
      ["Šta kaže 'a", `
        <p><code>Config&lt;'a&gt;</code> znači: ova struktura gleda u nešto tuđe i ne sme da traje duže od toga. Oznaka nije podešavanje koje se bira. Ona samo zapiše zavisnost koja već postoji zbog polja <code>&amp;'a str</code>.</p>`],
      ["Kako se oznaka širi", `
        <p><code>Server</code> drži <code>Config&lt;'a&gt;</code>, pa mora da bude <code>Server&lt;'a&gt;</code>. Isto važi za svaki tip koji drži server. U ovom malom fajlu oznaka stoji u 10 redova koda. U rešenju sa vlasnikom stoji u jednom, u pomoćnoj funkciji <code>field</code>.</p>`],
      ["Zašto ne postoji load", `
        <p>Prirodno je napisati funkciju koja otvori fajl i vrati podešavanja. Sa pogledima to ne može:</p>
        <pre><code>let text = String::from("db1");
Config { host: &amp;text }

error[E0515]: cannot return value referencing local
              variable \`text\`</code></pre>
        <p>Tekst nestaje na kraju funkcije, a pogledi bi ostali. Zato tekst mora da drži neko iznad, i to dok god iko koristi podešavanja.</p>`],
      ["Zašto ne može ni zamena", `
        <p>Pokušaj da se u istu promenljivu upiše nov tekst pada na <code>E0506</code>: <i>cannot assign to `+"`text`"+` because it is borrowed</i>. Server još gleda u stari. Ostaje da se server napravi iznova uz svaki tekst, i to ovaj kod radi. Prevodi se i ne ruši se, a sve što je server do tada znao je izgubljeno.</p>
        <p>Brojač može ručno da se prenese iz kruga u krug. Isto bi trebalo za otvorene veze, keš i svako buduće polje.</p>`],
    ],
    frames({ texts, requests }) {
      const [a, b] = texts.map(config), [r1, r2] = requests, n = texts.map((t) => t.length), name = "Server<'a>";
      return [
        { text: ["none", "none"], name, held: 0, hl: ["pub struct Config<'a> {", "struct Server<'a> {"], say: "Oznaka je krenula od dva polja u <code>Config</code>. Pošto server drži podešavanja, nosi je i on." },
        { text: ["on", "none"], name, held: n[0], hl: ["for (text, requests) in files {"], say: `Prvi tekst pripada promenljivoj ${code("text")}, a ona traje jedan krug petlje.` },
        { text: ["on", "none"], name, config: a, views: 0, served: 0, held: n[0], hl: ["Server::new(Config::parse(&text)?);"], say: "Nije napravljeno nijedno novo slovo. Oba polja su strelice u tekst, pa ceo tekst mora da ostane, i deo koji serveru ne treba." },
        { text: ["idle", "none"], name, config: a, views: 0, served: r1, hit: true, held: n[0], hl: ["server.served += requests;"], say: `Primljeno zahteva: ${code(r1)}. Dok je fajl jedan, sve je u redu.` },
        { text: ["bad", "none"], name, config: a, views: 0, lost: true, served: r1, held: n[0], out: "text = nov tekst: E0506", hl: ["struct Server<'a> {"], say: "Drugi fajl je spreman, ali prvi tekst ne može da se zameni: server i dalje gleda u njega. Prevodilac takav red odbija." },
        { text: ["gone", "none"], name, config: null, served: null, held: 0, srv: "ghost", hl: ["last = Some(server.report());"], say: `Zato se krug završava, a sa njim i tekst i server. Brojač ${code(r1)} nestaje zajedno sa serverom.` },
        { text: ["gone", "on"], name, config: b, views: 1, served: 0, reset: true, held: n[1], hl: ["Server { config, served: 0 }"], say: "Uz drugi tekst nastaje <b>drugi server</b>. Podešavanja su dobra, a brojač kreće od nule." },
        { text: ["gone", "idle"], name, config: b, views: 1, served: r2, reset: true, held: n[1], out: `${report(b, r2)} (treba ${r1 + r2})`, answer: report(b, r2), hl: ["server.served += requests;"], say: `Ispisuje se ${code(report(b, r2))}, a zahteva je bilo ${code(r1 + r2)}. Nema ni pada ni poruke. Trajanje teksta je odlučilo koliko traje server.` },
      ];
    },
    draw: board,
  };

  // ---------- 2. leak ----------
  const leaked = {
    id: "leak", tab: "2. Box::leak", name: "&'static str preko Box::leak", file: "leaked", title: "Tekst koji se nikad ne oslobađa", height: H,
    lead: "Ako pogled smeta jer tekst nestane, neka ne nestane. <code>Box::leak</code> daje pogled koji važi do kraja programa, i oznaka nestaje iz potpisa.",
    pro: "Tipovi su bez oznake, load postoji, a server preživi izmenu", con: "Svako novo čitanje ostavi ceo tekst u memoriji zauvek",
    article: [
      ["Kako radi", `
        <p><code>Box::leak</code> preda vlasništvo nikome. Memorija ostaje zauzeta, pa pogled u nju sme da bude <code>&amp;'static str</code>. To je bezbedan poziv, bez <code>unsafe</code>: memorija koja se ne oslobodi ne može ni da se pročita prekasno.</p>`],
      ["Šta se gubi", `
        <p>Kad stignu nova podešavanja, stari pogledi se prepišu. Tekst u koji su gledali i dalje zauzima mesto, a do njega više ne vodi ništa. Test <code>leaked_texts_stay</code> meri upravo to: posle dva čitanja, kad je i server nestao, zauzeto je tačno onoliko koliko su dva teksta duga.</p>`],
      ["Kada je ovo u redu", `
        <p>Kad se dešava <b>jednom</b>: podešavanja koja se pročitaju pri pokretanju i važe do kraja ionako ne treba oslobađati. Čim postoji „ponovo“, svaka izmena fajla dodaje novi zaostatak.</p>`],
    ],
    frames({ texts, requests }) {
      const [a, b] = texts.map(config), [r1, r2] = requests, n = texts.map((t) => t.length);
      return [
        { text: ["none", "none"], held: 0, hl: ["pub host: &'static str,"], say: "Polja su i dalje pogledi, ali u tekst koji traje do kraja programa. Zato server ne nosi nikakvu oznaku." },
        { text: ["on", "none"], held: n[0], hl: ["Box::leak(text.into_boxed_str());"], say: `${code("Box::leak")} se odrekne prvog teksta: ${code(`${n[0]} B`)} od sada niko ne oslobađa.` },
        { text: ["idle", "none"], config: a, views: 0, served: r1, hit: true, held: n[0], hl: ["let mut server = Server { config, served };"], say: `Pogledi su smeli da izađu iz ${code("load")}. Server radi, zahteva: ${code(r1)}.` },
        { text: ["idle", "on"], config: a, views: 0, served: r1, held: n[0] + n[1], hl: ["Box::leak(text.into_boxed_str());"], say: "Drugo čitanje pravi drugi tekst, i njega se program odriče na isti način." },
        { text: ["stuck", "on"], config: b, views: 1, served: r1, held: n[0] + n[1], hl: ["server.config = load(text)?;"], say: "Pogledi se prepišu na nov tekst, a server i brojač ostaju. Do prvog teksta više ne vodi nijedna strelica, pa ga niko ne može ni osloboditi." },
        { text: ["stuck", "idle"], config: b, views: 1, served: r1 + r2, hit: true, held: n[0] + n[1], out: report(b, r1 + r2), answer: report(b, r1 + r2), hl: ["Some(server.report())"], say: `Ispis je tačan: ${code(report(b, r1 + r2))}. Zauzeto je ${code(`${n[0] + n[1]} B`)}, a koristi se ${code(`${useful(b)} B`)}. Svako sledeće čitanje dodaje još jedan ceo tekst.` },
      ];
    },
    draw: board,
  };

  // ---------- 3. vlasnik ----------
  const owned = {
    id: "vlasnik", tab: "3. Vlasnik", name: "Struktura sa String poljima", file: "owned", title: "Prepiši dve vrednosti, pusti ceo tekst", height: H, best: true,
    lead: "Polja su <code>String</code>. Pri čitanju se prepišu samo dve vrednosti, i posle toga podešavanja ne zavise ni od koga.",
    pro: "Podešavanja se vraćaju, menjaju i šalju u drugu nit kao svaka obična vrednost", con: "Svako polje traži svoju memoriju, i kad bi pogled bio dovoljan",
    article: [
      ["Ideja", `
        <p>Struktura koja se čuva treba da bude vlasnik onoga što joj treba. Prepisivanje se desi jednom, na granici, dok se tekst čita. Iza te granice nema oznaka, pa ni pitanja ko koga sme da nadživi.</p>`],
      ["Pozajmica nije izbačena", `
        <p><code>field</code> i dalje vraća <code>Option&lt;&amp;str&gt;</code>. Traži se po tekstu bez ijedne kopije, a <code>to_string</code> stoji tek na onome što je nađeno. Pravilo je: <b>pozajmljuj u parametrima i unutar funkcije, poseduj u poljima</b>.</p>`],
      ["Šta kopija zaista košta", `
        <p>Dva zahteva za memoriju po čitanju, što proverava test <code>requests_for_memory</code>. A pošto ceo tekst odmah nestaje, posle čitanja se drži <b>manje</b> slova nego sa pogledima: samo dve vrednosti. Pogled od nekoliko slova drži ceo fajl.</p>
        <p>Sama struktura je veća: dva <code>String</code>-a su na 64-bitnom računaru 48 bajtova, a dva pogleda 32.</p>`],
      ["Zamke", `
        <ul><li><b>Kopiranje celog teksta.</b> <code>raw: String</code> u strukturi, „za svaki slučaj“, vraća ono što je maločas pušteno.</li>
        <li><b>Tekst i pogledi u istoj strukturi.</b> Vlasnik i pogled u njega ne mogu zajedno; zašto, pokazuje <a href="../../memory/self_reference/index.html">Self-referential struct</a>.</li>
        <li><b><code>&amp;String</code> u metodama za čitanje.</b> Vlasnik je u polju, a napolje se daje <code>&amp;str</code>.</li></ul>`],
      ["Složenost", `
        <p>Vreme čitanja je u oba oblika srazmerno dužini teksta, jer se kroz njega prolazi. Kopija dodaje samo dužinu nađenih vrednosti.</p>`],
    ],
    frames({ texts, requests }) {
      const [a, b] = texts.map(config), [r1, r2] = requests, n = texts.map((t) => t.length);
      return [
        { text: ["none", "none"], held: 0, hl: ["pub host: String,", "pub user: String,"], say: "Polja su vlasnici. Ni <code>Config</code> ni <code>Server</code> nemaju oznaku trajanja." },
        { text: ["on", "none"], held: n[0], hl: ["pub fn load(text: String) -> Option<Config> {"], say: `Prvi tekst ulazi u ${code("load")} i pripada samo toj funkciji.` },
        { text: ["on", "none"], config: a, own: true, copy: 0, served: null, held: n[0] + useful(a), hl: ['field(&text, "host")?.to_string();', 'field(&text, "user")?.to_string();'], say: `Nađene vrednosti se prepišu u polja: ${code(`${useful(a)} B`)}. Strelice sada pokazuju kuda je otišla kopija, a ne ko u koga gleda.` },
        { text: ["gone", "none"], config: a, own: true, served: r1, hit: true, held: useful(a), hl: ["let mut server = Server { config, served };"], say: `Kraj funkcije oslobodi ceo tekst. Podešavanja to ne primete. Zahteva: ${code(r1)}.` },
        { text: ["gone", "on"], config: a, own: true, served: r1, held: useful(a) + n[1], hl: ["for (text, requests) in files {"], say: "Drugi tekst stiže dok server radi. Sa prvim nema nikakve veze, pa nema ni čega da se čeka." },
        { text: ["gone", "gone"], config: b, own: true, served: r1, srv: "active", held: useful(b), hl: ["server.config = load(text)?;"], say: "Obična dodela: stare vrednosti se oslobode, nove se usele. Drugi tekst je nestao već na izlasku iz <code>load</code>." },
        { text: ["gone", "gone"], config: b, own: true, served: r1 + r2, hit: true, held: useful(b), out: report(b, r1 + r2), answer: report(b, r1 + r2), hl: ["Some(server.report())"], say: `${code(report(b, r1 + r2))}, na istom serveru. Zauzeto je ${code(`${useful(b)} B`)}, a sa ${code("Box::leak")} bi bilo ${code(`${n[0] + n[1]} B`)}.` },
      ];
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: struktura je vlasnik svojih vrednosti",
    verdict: () => `<p>Podešavanja traju koliko i server, a tekst fajla samo dok se čita. Pogled u polju izjednači ta dva trajanja, i zato prvo rešenje mora da pravi nov server. Vlasnik ih razdvoji, po ceni prepisivanja dve vrednosti.</p>
      <ul><li>Na početnom primeru na kraju ostaje 6 B slova. <code>Box::leak</code> ostavi 64 B i raste sa svakim čitanjem.</li>
      <li><b>Gde izabrano gubi:</b> kad se struktura napravi, pogleda i baci dok je tekst još tu. Parser koji za svaki red dnevnika pravi strukturu od nekoliko delova za svaki deo bi tražio memoriju. Tu ostaje <code>&amp;'a str</code>; slika je u tabu „Dublje“.</li>
      <li><b><code>Box::leak</code> je u redu</b> za ono što se napravi jednom i traje do kraja programa.</li>
      <li><b>Brzina nije merena.</b> Prebrojani su bajtovi i zahtevi za memoriju, a ne vreme.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>pogledi</th><th>Box::leak</th><th>vlasnik</th></tr></thead><tbody>
        <tr><td>funkcija koja otvori fajl i vrati podešavanja</td><td>ne može, <code>E0515</code></td><td>može</td><td>može</td></tr>
        <tr><td>čitanje svakog minuta</td><td>nov server svaki put</td><td>svakog minuta još jedan tekst</td><td>obična dodela</td></tr>
        <tr><td>podešavanja u drugoj niti</td><td><code>E0597</code>, osim u ograničenoj niti</td><td>može</td><td>može</td></tr>
        <tr><td>treće polje</td><td>još jedan pogled</td><td>još jedan pogled</td><td>još jedan <code>to_string</code></td></tr>
        <tr><td>vrednost koja se sastavlja, npr. <code>user@host</code></td><td>ne postoji u tekstu, pa nema u šta da se gleda</td><td>nov tekst, opet zauvek</td><td>običan <code>String</code></td></tr>
        <tr><td>milion kratkih redova, svaki se odmah obradi</td><td>pravo mesto</td><td>nikako</td><td>dva zahteva za memoriju po redu</td></tr></tbody></table>`],
      ["Kako se odlučuje", `
        <p>Pitaj ko duže traje: struktura ili ono u šta gleda. Ako strukturu <b>čuvaš</b> (u drugoj strukturi, u spisku, između dva zahteva), neka bude vlasnik. Ako je samo <b>koristiš</b> pa baciš, neka bude pogled.</p>
        <p>Drugi znak je broj oznaka. Jedan tip sa <code>'a</code> je obična stvar. Kad ga dobije i tip koji sa tekstom nema veze, kao <code>Server</code>, oznaka je zalutala.</p>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>std::str::Chars&lt;'a&gt;</code></b> i <b><code>Split</code></b>: pogledi koji traju koliko i jedan prolaz. Ovde je oznaka na mestu.</li>
        <li><b><code>Path</code> i <code>PathBuf</code></b>, kao <code>str</code> i <code>String</code>: pogled za parametar, vlasnik za polje.</li>
        <li><b><code>String::lines</code></b> daje poglede, a <b><code>BufRead::lines</code></b> nove <code>String</code>-ove: kod prvog tekst već negde stoji, a kod drugog ga niko ne čuva.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>Cow&lt;'a, str&gt;</code> u polju.</b> Oznaka ostaje, pa ostaje i širenje. Koristan je kad se vrednost samo ponekad menja; o tome je <a href="../cow/index.html">Cow</a>.</li>
        <li><b><code>Arc&lt;str&gt;</code> umesto <code>String</code>.</b> Isto vlasništvo, a kopiranje strukture ne prepisuje slova. Vredi kad se ista podešavanja često kloniraju.</li>
        <li><b>Tekst i opsezi zajedno.</b> <code>String</code> uz <code>Range&lt;usize&gt;</code> za svako polje: jedan zahtev za memoriju, a pogled se pravi pri čitanju. Vredi kad je polja mnogo i pokrivaju skoro ceo tekst.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const TYPES = [["Config<'a>", "Config", "drži &'a str"], ["Server<'a>", "Server", "drži Config"], ["App<'a>", "App", "drži Server"], ["thread::spawn", "thread::spawn", "traži 'static"]];
  const spread = {
    label: "Jedno polje, a oznaka svuda", height: 270,
    frames: () => [
      { k: 0, say: "Levo je <code>Config</code> sa pogledom, desno sa vlasnikom. Za sada je razlika jedna oznaka." },
      { k: 1, say: "<code>Server</code> drži podešavanja, pa i on dobija oznaku. Desno se ništa ne dopisuje." },
      { k: 2, say: "Isto važi za sve što drži server. Tip na vrhu sada u potpisu priča o tekstu koji nikad nije video." },
      { k: 3, say: "Na granici niti lanac puca: <code>thread::spawn</code> traži da ništa u zatvorenju ne zavisi od kratkotrajnog teksta. Levo je to <code>E0597</code>, a desno prolazi." },
    ],
    draw(f) {
      const m = [label("a", 60, 20, "polje je &'a str"), label("b", 330, 20, "polje je String")];
      TYPES.forEach(([l, r, why], i) => {
        if (i > f.k) return;
        const y = 32 + i * 58, on = i === f.k, bad = i === 3;
        m.push(mark.cell(`l${i}`, 60, y, 200, 36, l, { size: 14, state: bad ? "compare" : on ? "active" : "seen" }), mark.cell(`r${i}`, 330, y, 200, 36, r, { size: 14, state: on ? "found" : "idle" }), mark.text(`w${i}`, 556, y + 23, why, { size: 14 }));
        if (i) m.push(mark.link(`x${i}`, 160, y - 20, 160, y - 3, { arrow: true, state: bad ? "compare" : "active" }), mark.link(`z${i}`, 430, y - 20, 430, y - 3, { arrow: true, state: "idle" }));
      });
      return m;
    },
  };
  const BAR = { from: 150, load: 330, end: 730 };
  const bars = {
    label: "Koliko šta traje", height: 240,
    frames: () => [
      { k: 0, say: "Vreme ide sleva nadesno. Tekst nastane u <code>load</code> i nestane na njenom kraju." },
      { k: 1, say: "Server radi mnogo duže od čitanja, i sve vreme mu trebaju podešavanja." },
      { k: 2, say: "Pogled ne može preko kraja teksta. Deo posle <code>load</code> bi gledao u oslobođenu memoriju, i baš to prevodilac odbija." },
      { k: 3, say: "Kopija nastane dok tekst još traje, a onda ide svojim putem. Preklapanje od jednog trenutka je dovoljno." },
    ],
    draw(f) {
      const row = (key, y, x1, x2, t, state) => mark.cell(key, x1, y, x2 - x1, 34, t, { size: 13, state });
      const m = [label("p0", 200, 22, "load"), label("p1", 470, 22, "rad servera"), label("n0", 16, 57, "tekst"), row("t", 34, BAR.from, BAR.load, "tekst fajla", f.k === 2 ? "seen" : "active")];
      if (f.k >= 1) m.push(label("n1", 16, 107, "server"), row("s", 84, BAR.load, BAR.end, "Server", f.k === 1 ? "active" : "seen"));
      if (f.k >= 2) m.push(label("n2", 16, 157, "pogled"), row("v", 134, 260, BAR.load - 3, "važi", "active"), row("vx", 134, BAR.load + 3, BAR.end, "teksta više nema: E0515", "compare"));
      if (f.k >= 3) m.push(label("n3", 16, 207, "vlasnik"), row("o", 184, 260, BAR.end, "String sa svojim slovima", "found"));
      return m;
    },
  };
  const LOG = [["GET", "/cene"], ["PUT", "/korpa"], ["GET", "/slike"]];
  const lines = {
    label: "Red dnevnika: pogled je ovde pravi izbor", height: 210,
    frames: () => [
      { i: 0, k: 0, say: "Dnevnik se čita red po red. Trebaju metoda i putanja, i to samo da bi se zahtev ubrojao." },
      { i: 0, k: 1, say: "<code>Record&lt;'a&gt;</code> ima dva pogleda u red. Vlasnik bi za isto tražio memoriju dvaput." },
      { i: 1, k: 1, say: "Prvi zapis je nestao pre nego što je red zamenjen. Oznaka nije izašla iz petlje, pa nije imala gde da se raširi." },
      { i: 2, k: 1, say: "Tri reda, a vlasnik bi memoriju tražio šest puta, za vrednosti koje niko ne čuva. Pitanje je isto kao kod servera, a odgovor je drugačiji jer je drugačije trajanje." },
    ],
    draw(f) {
      const [a, b] = LOG[f.i], m = [label("l", 90, 30, `red ${f.i + 1} od ${LOG.length}`), mark.cell("a", 90, 42, 100, 40, a, { size: 15, state: "active" }), mark.cell("b", 196, 42, 160, 40, b, { size: 15, state: "active" })];
      if (f.k) m.push(...box("r", { x: 90, y: 132, w: 266, h: 54 }, "Record<'a>", { lines: ["method, path"], state: "found" }), mark.link("v1", 140, 130, 140, 85, { arrow: true, state: "active" }), mark.link("v2", 276, 130, 276, 85, { arrow: true, state: "active" }));
      const done = f.k ? f.i + 1 : 0;
      m.push(...box("c1", { x: 470, y: 42, w: 250, h: 54 }, `sa pogledima: 0`, { lines: ["zahteva za memoriju"], state: "found" }), ...box("c2", { x: 470, y: 132, w: 250, h: 54 }, `sa vlasnikom: ${done * 2}`, { lines: ["zahteva za memoriju"], state: done ? "compare" : "idle" }));
      return m;
    },
  };

  LC.start({
    title: "Owned struct instead of a lifetime parameter", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Struktura koja se čuva neka bude vlasnik svojih vrednosti; pogled u polju je veže za tuđ tekst i oznaku širi kroz sve potpise.",
    input: {
      fields: [{ id: "first", label: "fajl", size: 34 }, { id: "second", label: "posle izmene", size: 34 }, { id: "requests", label: "zahteva posle svakog", size: 8 }],
      presets: [
        { label: "Nova baza u toku rada", values: { first: "host=db1; user=ana; note=proba", second: "host=db2; user=ana; note=nova baza", requests: "2, 1" } },
        { label: "Menja se samo korisnik", values: { first: "host=db1; user=ana", second: "host=db1; user=goran", requests: "5, 7" } },
        { label: "Najveći deo teksta je suvišan", values: { first: "note=ne diraj pre petka; host=a; user=b", second: "note=diraj slobodno; host=c; user=d", requests: "40, 2" } },
      ],
      parse({ first, second, requests }) {
        const texts = [first, second].map((t) => t.trim());
        for (const t of texts) {
          if (!/^[\x20-\x7e]{1,40}$/.test(t)) throw new Error("Fajl ima do 40 znakova, bez naših slova, na primer „host=db1; user=ana“.");
          const c = config(t);
          for (const k of ["host", "user"]) if (!/^[\w.-]{1,10}$/.test(c[k] ?? "")) throw new Error(`U „${t}“ treba ${k}=…, od 1 do 10 slova ili cifara.`);
        }
        const nums = requests.split(",").map((t) => t.trim());
        if (nums.length !== 2 || !nums.every((t) => /^[1-9]\d?$/.test(t))) throw new Error("Zahtevi su dva broja od 1 do 99, na primer „2, 1“.");
        return { texts, requests: nums.map(Number) };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), pick = (a) => a[int(a.length)];
        const text = () => [`host=${pick(["db1", "db2", "a", "baza.local"])}`, `user=${pick(["ana", "goran", "x"])}`, pick(["note=1", "port=80"])].sort(() => rnd() - 0.5).join("; ");
        return { texts: [text(), text()], requests: [1 + int(99), 1 + int(99)] };
      },
      // Server sa pogledima zaista krene od nule; od njega se traži tačno taj broj.
      valid({ texts, requests }, answer, scene) {
        const get = (k) => new RegExp(`(?:^|;)\\s*${k}=([^;]*)`).exec(texts[1])[1].trim();
        const served = scene.id === "pogledi" ? requests[1] : requests[0] + requests[1];
        return answer === `${get("user")}@${get("host")}, zahteva: ${served}`;
      },
    },
    scenes: [task, borrowed, leaked, owned],
    compare,
    deep: {
      title: "Owned struct instead of a lifetime parameter, dublje",
      figures: { "Struktura": spread, "Rešenje": bars, "Kad pogled u polju ipak vredi": lines },
      article: [
        ["Problem", `
          <p>Pogled u polju je najjeftiniji način da se zapamti deo teksta, i prvih nekoliko redova koda sve radi. Cena stigne kasnije: strukturu treba vratiti iz funkcije, sačuvati između dva zahteva ili poslati u nit. Tada se ispostavi da uz nju mora da putuje i tekst iz kog je nastala.</p>`],
        ["Rešenje", `
          <p>Razdvoji trajanja. Dok čitaš, pozajmljuj. Kad nađeš ono što treba da ostane, prepiši ga u polje. Od tog trenutka struktura ne zna odakle su podaci stigli, pa izvor sme da nestane.</p>`],
        ["Analogija", `
          <p>Iz bibliotečke knjige trebaju dva telefonska broja. Može se zapisati „strana 40, treći red“, ali tada knjiga mora da ostane kod kuće dok god brojevi trebaju. Prepisana dva broja staju na papirić, a knjiga se vraća istog dana.</p>`],
        ["Struktura", `
          <ul><li><b>Izvor</b>, <code>text</code>: traje dok se čita.</li>
          <li><b>Pomoćne funkcije</b>, <code>field</code>: primaju i vraćaju poglede, jer ne izlaze iz tog trajanja.</li>
          <li><b>Granica</b>, <code>load</code>: jedino mesto sa <code>to_string</code>.</li>
          <li><b>Vlasnik</b>, <code>Config</code>: bez oznake, pa ga svako drži kao običnu vrednost.</li></ul>`],
        ["Kad pogled u polju ipak vredi", `
          <p>Oznaka u strukturi nije greška. Na mestu je kad struktura traje kraće od onoga u šta gleda, i kad to lako vidi i čitalac:</p>
          <ul><li><b>parser</b>, koji pamti dokle je stigao u tekstu; njegov rad u memoriji je na stranici <a href="../../memory/lifetimes/index.html">Lifetimes</a>;</li>
          <li><b>iterator</b> nad tuđim podacima;</li>
          <li><b>kratak zapis</b>, kao red dnevnika koji se ubroji i baci;</li>
          <li><b>paket argumenata</b>: struktura koja samo zameni pet parametara jednog poziva.</li></ul>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi strukturu sa <code>&lt;'a&gt;</code> i pogledaj gde se čuva, a ne gde nastaje.</li>
          <li>Ako je u polju druge strukture, u spisku ili prelazi granicu funkcije koja je učitala tekst, promeni polja u <code>String</code>, <code>Vec</code> ili <code>PathBuf</code>.</li>
          <li>Dodaj <code>to_string</code> tamo gde se struktura pravi, i samo tamo.</li>
          <li>Briši oznake odozgo nadole. Prevodilac kaže gde je koja ostala suvišna.</li>
          <li>Funkcijama koje samo čitaju ostavi <code>&amp;str</code> u parametru.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>load</code> može da postoji, pa pozivalac ne mora da zna da je tekst uopšte bio u igri.</li>
          <li><b>Za:</b> iza vrednosti od nekoliko slova ne ostaje zarobljen ceo fajl.</li>
          <li><b>Protiv:</b> jedan zahtev za memoriju po polju, pri svakom pravljenju.</li>
          <li><b>Protiv:</b> kloniranje strukture prepisuje slova, a kloniranje pogleda samo adresu i dužinu.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../memory/lifetimes/index.html"><b>Lifetimes</b></a>: šta oznaka znači i kako prevodilac poredi trajanja, sa trakom za svako ime.</li>
          <li><a href="../../memory/self_reference/index.html"><b>Self-referential struct</b></a>: zašto tekst i pogled u njega ne mogu u istu strukturu.</li>
          <li><a href="../cow/index.html"><b>Cow</b></a>: kad se vrednost samo ponekad menja, pa je nekad pogled, a nekad vlasnik.</li>
          <li><a href="../../memory/memory_leaks/index.html"><b>Memory leaks</b></a>: šta još ostane zauzeto u bezbednom kodu.</li>
          <li><a href="../arena_indices/index.html"><b>Arena indices</b></a>: broj umesto pogleda, kad delovi pokazuju jedni na druge.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: druga strana istog pravila, za parametre.</li>
          <li><a href="../flexible_params/index.html"><b>Flexible parameters</b></a>: kako da pozivalac preda vlasništvo bez suvišne kopije.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html" target="_blank" rel="noopener">Validating References with Lifetimes</a>, <a href="https://doc.rust-lang.org/std/boxed/struct.Box.html#method.leak" target="_blank" rel="noopener">Box::leak</a>, <a href="https://doc.rust-lang.org/std/thread/fn.spawn.html" target="_blank" rel="noopener">thread::spawn</a> i greške <a href="https://doc.rust-lang.org/error_codes/E0106.html" target="_blank" rel="noopener">E0106</a>, <a href="https://doc.rust-lang.org/error_codes/E0506.html" target="_blank" rel="noopener">E0506</a>, <a href="https://doc.rust-lang.org/error_codes/E0515.html" target="_blank" rel="noopener">E0515</a> i <a href="https://doc.rust-lang.org/error_codes/E0597.html" target="_blank" rel="noopener">E0597</a>.</p>`],
      ],
    },
  });
})();
