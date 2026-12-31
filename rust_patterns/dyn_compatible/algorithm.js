// Dyn-compatible trait: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const isSms = (c) => c.limit != null, nameOf = (c) => (isSms(c) ? `sms, do ${c.limit}` : c.name), inText = (c) => (isSms(c) ? "sms" : c.name), typeOf = (c) => (isSms(c) ? "Sms" : "Email");
  const send = (c, t) => (isSms(c) ? `sms: ${[...t].slice(0, c.limit).join("")}` : `${c.name}: ${t}`);
  const all = ({ channels, texts }) => channels.flatMap((c) => texts.map((t) => send(c, t))), join = (input) => all(input).join(" | ");

  // ---------- zajednički crtež ----------
  const W = 232, cx = (i) => 16 + i * 248;
  /** Red kanala: svaki je Box<dyn Channel>. */
  const row = (key, y, { channels }, state, text = nameOf) => channels.map((c, i) => mark.cell(`${key}${i}`, cx(i), y, W, 36, text(c), { size: 14, state: state(i) }));
  /** Poslate poruke; kolona je kanal, red je tekst. `n` je koliko ih je već otišlo. */
  const grid = (y, input, n) => [label("gl", 16, y - 10, "poslato"), ...input.channels.flatMap((c, i) => input.texts.map((t, j) => { const k = i * input.texts.length + j; return mark.cell(`g${i}_${j}`, cx(i), y + j * 38, W, 32, k < n ? send(c, t) : "", { size: 12, state: k < n ? "found" : "idle" }); }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve nove metode, a pukne red koji ih ne zove", height: 300,
    lead: "Obaveštenja idu na više vrsta kanala, a koji su, piše u podešavanjima. Zato je spisak mešan: <code>Vec&lt;Box&lt;dyn Channel&gt;&gt;</code>. Sve radi dok trait ne dobije dve sasvim razumne metode.",
    article: [
      ["Šta se tačno traži", `
        <p>Kanal ume jedno: <code>send(&amp;self, text)</code>. Pošta piše primaoca ispred teksta, a <code>sms</code> tekst skrati. Zatim stignu dve želje:</p>
        <ul><li><code>send_all</code>: pošalji sve iz niza, liste ili iteratora, da se petlja ne piše svuda.</li>
        <li><code>copy</code>: svaka smena dobija svoju kopiju spiska, koju posle može da menja.</li></ul>
        <p>Polje „kanali“ prima imena primalaca, a <code>sms 7</code> je telefon koji prima najviše sedam znakova.</p>`],
      ["Zašto greška iznenadi", `
        <p>Trait sa obe metode se prevodi. I vrste koje ga imaju se prevode. Greška iskoči na drugom mestu, možda i u tuđem programu: tamo gde piše <code>dyn Channel</code>. Taj red nove metode uopšte ne zove.</p>`],
      ["Gde je ovo u odnosu na druge stranice", `
        <p>Kada uopšte uzeti <code>dyn</code>, bira se na strani <a href="../dispatch/index.html">Enum, dyn or generics for dispatch</a>. Kako izgleda pokazivač i tabela, nacrtano je na strani <a href="../../memory/trait_objects/index.html">Box&lt;dyn Trait&gt;</a>. Ovde je <code>dyn</code> već izabran, a pitanje je kako trait da mu ostane upotrebljiv.</p>`],
    ],
    frames(input) {
      const { channels, texts } = input, f = [{ n: 0, m: 1, say: `Kanala u spisku: ${code(channels.length)}, poruka: ${code(texts.length)}. Koje su vrste, saznaje se tek iz podešavanja, pa su svi elementi isti tip, ${code("Box<dyn Channel>")}.` }];
      channels.forEach((c, i) => f.push({ i, n: (i + 1) * texts.length, m: 1, say: `${code(inText(c))} šalje preko svoje metode ${code("send")}. ${isSms(c) ? `Od teksta uzima najviše znakova: ${code(c.limit)}.` : "Ispred teksta stavlja primaoca."}` }));
      f.push({ n: 0, m: 2, say: `Trait dobija ${code("send_all")}, sa gotovim telom. Nijedna vrsta se ne menja, i sam trait se prevodi. Spisak se <b>više ne prevodi</b>.` });
      f.push({ n: 0, m: 3, say: `Dodaje se i ${code("copy")}, i svaka vrsta napiše svoju. Opet se prevode i trait i obe vrste, a red sa ${code("dyn")} ima sada dva razloga da ne prođe.` });
      f.push({ n: all(input).length, m: 3, want: true, answer: join(input), say: `Traži se troje: mešan spisak, slanje svega odjednom i kopija spiska. Poruke pri tome moraju da ostanu iste, njih ${code(all(input).length)}.` });
      return f;
    },
    draw(f, input) {
      const bad = f.m > 1 && !f.want, sig = ["send(&self, &str)", "send_all<I>(&self, I)", "copy(&self) -> Self"];
      const m = [label("h", 16, 22, "spisak iz podešavanja"), ...row("c", 32, input, (i) => (bad ? "compare" : f.i === i ? "active" : "idle")), label("h2", 16, 96, "trait Channel")];
      sig.slice(0, f.m).forEach((t, i) => m.push(mark.cell(`m${i}`, cx(i), 106, W, 36, t, { size: 14, state: i === f.m - 1 && bad ? "active" : f.want ? "found" : "seen" })));
      if (bad) m.push(mark.cell("e", 16, 160, 728, 30, "Vec<Box<dyn Channel>>: E0038, not dyn compatible", { size: 14, state: "compare" }));
      return [...m, ...grid(216, input, f.n)];
    },
  };

  // ---------- 1. sve u jednom ----------
  const SIG = ["send(&self, text: &str)", "send_all<I>(&self, texts: I)", "copy(&self) -> Self"], SLOT = ["adresa: 1", "po jedna za svaki I", "24 ili 8 bajtova?"];
  const one = {
    id: "jedan", tab: "1. Sve u jednom traitu", name: "Sve u jednom traitu", file: "one_trait", fails: "E0038", title: "Prevodilac pokušava da napravi tabelu", height: 340,
    lead: "Za <code>dyn Channel</code> prevodilac po vrsti pravi tabelu: jedan red po metodi, jedna adresa po redu. Dve od tri metode ne mogu da dobiju takav red, pa se ne prevodi nijedno <code>dyn</code>.",
    pro: "Najlepši za čitanje, i sasvim dobar dok se koristi samo generički", con: "Mešan spisak ne može da postoji, a greška se vidi tek kod onoga ko napiše dyn",
    article: [
      ["Šta je u tabeli", `
        <p>Kad se piše <code>channel.send(text)</code>, a vrsta nije poznata, adresa funkcije se pročita iz tabele za tu vrstu. Zato za svaku metodu mora da postoji <b>tačno jedna</b> adresa, i pozivalac mora da ume da je pozove iako vrstu ne zna.</p>`],
      ["Zašto send_all nema red", `
        <p>Generička metoda nije jedna funkcija. Prevodilac pravi posebnu za svaki <code>I</code> sa kojim je pozvana: jednu za niz, drugu za <code>Vec</code>, treću za <code>split</code>. Tabela se pravi uz vrstu, a tamo se ne zna ko će je sa čime zvati, možda tek u drugom programu.</p>`],
      ["Zašto copy nema red", `
        <p>Adresa bi bila jedna. Nevolja je u povratnoj vrednosti: <code>Email</code> zauzima 24 bajta, a <code>Sms</code> 8. Pozivalac mora unapred da ostavi mesto na stack-u, a ne zna koliko. Veličine proverava test <code>sizes</code>.</p>`],
      ["Kako čitati poruku", `
        <p>Greška pokazuje red sa <code>dyn</code>, a uzrok piše niže, uz metode:</p>
<pre><code>error[E0038]: the trait \`Channel\` is not dyn compatible
   | pub fn mixed(channels: &amp;[Box&lt;dyn Channel&gt;], …
   |                              ^^^^^^^^^^^ \`Channel\` is not dyn compatible
   |     fn send_all&lt;'a, I&gt;(&amp;self, texts: I) -&gt; Vec&lt;String&gt;
   |        ^^^^^^^^ ...because method \`send_all\` has generic type parameters
   |     fn copy(&amp;self) -&gt; Self;
   |                       ^^^^ ...because method \`copy\` references the
   |                            \`Self\` type in its return type
   = help: consider moving \`copy\` to another trait
   = help: consider moving \`send_all\` to another trait</code></pre>
        <p>Predlog na kraju je baš treće rešenje. Ranije se ovo zvalo <i>object safety</i>, pa stariji tekstovi govore o „object safe“ traitu.</p>`],
      ["Kada je ovo dobro", `
        <p>Kad <code>dyn</code> nikome ne treba. <code>alike</code> iz istog fajla je u redu: tip <code>C</code> je poznat, pa se zna i veličina i koja se kopija <code>send_all</code> zove. <code>Clone</code> i <code>Default</code> su takvi traitovi, i to im nije mana.</p>`],
    ],
    frames({ channels }) {
      const t = typeOf(channels[0]), size = isSms(channels[0]) ? 8 : 24, f = [];
      f.push({ k: 0, hl: ["pub fn alike<C: Channel>(channels: &[C], texts: &[&str]) -> Vec<String> {"], say: `Prvo ono što radi. Jedna vrsta u spisku: ${code("C")} je poznat, i sve tri metode se zovu bez tabele. Ovaj deo se prevodi.` });
      f.push({ k: 1, hl: ["pub fn mixed(channels: &[Box<dyn Channel>], texts: &[&str]) -> usize {"], say: `Mešan spisak traži ${code("dyn Channel")}, dakle tabelu za svaku vrstu. Prevodilac gleda da li ona može da se napravi, na primer za ${code(t)}.` });
      f.push({ k: 2, hl: ["fn send(&self, text: &str) -> String;"], say: `${code("send")}: uvek isti argumenti, i jedna funkcija za ${code(t)}. Njena adresa staje u red tabele.` });
      f.push({ k: 3, hl: ["fn send_all<'a, I>(&self, texts: I) -> Vec<String>"], say: `${code("send_all")}: funkcija ima onoliko koliko ima tipova ${code("I")}. Koju adresu upisati? Nijedna nije prava za sve pozive.` });
      f.push({ k: 4, hl: ["fn copy(&self) -> Self;"], say: `${code("copy")}: vraća ${code("Self")}. Veličina u bajtovima je za ${code(t)} ${code(size)}, a za drugu vrstu ${code(32 - size)}. Ko zove kroz ${code("dyn")}, ne zna koliko mesta da ostavi.` });
      f.push({ k: 5, answer: "E0038", hl: ["pub fn mixed(channels: &[Box<dyn Channel>], texts: &[&str]) -> usize {"], say: `Tabela ne može da se napravi, pa se ${code("dyn Channel")} odbija ceo, a ne samo te dve metode. U funkciji ${code("mixed")} se nijedna od njih i ne zove.` });
      return f;
    },
    draw(f, { channels }) {
      const t = typeOf(channels[0]), m = [label("h", 16, 24, "metode u traitu"), label("h2", 440, 24, f.k ? `tabela za ${t}` : "tabela još ne treba")];
      SIG.forEach((s, i) => {
        const y = 36 + i * 62, on = f.k === i + 2, bad = i > 0;
        m.push(mark.cell(`m${i}`, 16, y, 290, 44, s, { size: 14, state: f.k === 0 ? "found" : on ? (bad ? "compare" : "active") : f.k > i + 2 ? (bad ? "compare" : "seen") : "idle" }));
        if (f.k) m.push(mark.cell(`t${i}`, 440, y, 304, 44, f.k >= i + 2 ? SLOT[i] : "", { size: 14, state: f.k >= i + 2 ? (bad ? "compare" : "found") : "idle" }));
        if (f.k >= i + 2) m.push(mark.link(`w${i}`, 309, y + 22, 436, y + 22, { arrow: true, state: bad ? "compare" : "active" }));
      });
      m.push(mark.cell("a", 16, 236, 360, 40, "&[C], jedna vrsta: prevodi se", { size: 14, state: f.k === 0 ? "active" : "seen" }));
      m.push(mark.cell("b", 384, 236, 360, 40, f.k === 5 ? "&[Box<dyn Channel>]: E0038" : "&[Box<dyn Channel>]", { size: 14, state: f.k === 5 ? "compare" : f.k === 1 ? "active" : "idle" }));
      if (f.k === 5) m.push(mark.cell("e", 16, 292, 728, 36, "the trait `Channel` is not dyn compatible", { size: 15, state: "compare" }));
      return m;
    },
  };

  // ---------- 2. where Self: Sized ----------
  const TB = { x: 16, y: 104, w: 232, h: 60 }, OUT = { x: 264, y: 104, w: 480, h: 60 };
  const sized = {
    id: "sized", tab: "2. where Self: Sized", name: "where Self: Sized", file: "where_sized", title: "Metoda ostaje u traitu, a izlazi iz tabele", height: 330,
    lead: "Jedan red uz metodu kaže: važi samo kad je veličina tipa poznata. Prevodilac je tada preskače u tabeli, i <code>dyn Channel</code> opet može da postoji. Bez tih metoda.",
    pro: "Jedan red po metodi, a postojeći pozivi nad poznatim tipom ostaju isti", con: "Baš tamo gde je spisak mešan, izuzete metode ne mogu da se pozovu",
    article: [
      ["Šta taj uslov znači", `
        <p><code>Sized</code> imaju svi tipovi čija je veličina poznata pri prevođenju. <code>Email</code> i <code>Sms</code> jesu, <code>dyn Channel</code> nije. <code>where Self: Sized</code> zato izuzima tačno jedan slučaj, i to onaj koji je smetao.</p>`],
      ["Šta se dobije", `
        <p>Mešan spisak se opet prevodi i <code>send</code> radi. Na poznatom tipu rade i druge dve metode (test <code>excluded_methods_work_on_known_type</code>).</p>`],
      ["Šta se ne dobije", `
        <p>Kroz <code>dyn</code> poziv <code>channel.copy()</code> ne prolazi. Poruka nema kod greške:</p>
<pre><code>error: the \`copy\` method cannot be invoked on a trait object</code></pre>
        <p>Zato <code>shift</code> ponavlja petlju koja već piše u <code>send_all</code>, i radi nad pozajmljenim šablonom jer kopiju ne ume da napravi. Obe želje iz zadatka su ispunjene samo za spisak jedne vrste.</p>`],
      ["Kada je ovo pravo rešenje", `
        <p>Kad metoda i nema smisla kroz <code>dyn</code>: funkcija bez <code>self</code> koja pravi vrednost, ili uzimanje cele vrednosti. Tako je i u standardnoj biblioteci: <code>Iterator::map</code> i <code>filter</code> imaju <code>Self: Sized</code>, pa <code>dyn Iterator</code> postoji. A <code>Box&lt;dyn Iterator&gt;</code> ih ipak ima, jer je i sam <code>Box</code> iterator, i to poznate veličine.</p>`],
      ["Zamka", `
        <p>Uslov ide na <b>metodu</b>, a ne na trait. <code>trait Channel: Sized</code> znači suprotno: nijedan tip nepoznate veličine ne sme da ima ovaj trait, pa <code>dyn Channel</code> ne može nikad.</p>`],
    ],
    frames(input) {
      const { channels, texts } = input, f = [{ n: 0, out: true, hl: ["Self: Sized,", "Self: Sized;"], say: `Uz ${code("send_all")} i ${code("copy")} sada piše ${code("where Self: Sized")}. U tabeli ostaje samo ${code("send")}, i ona može da se napravi.` }, { n: 0, pass: true, hl: ["pub fn shift(all: &[Box<dyn Channel>], texts: &[&str]) -> Vec<String> {"], say: `Mešan spisak se prevodi. Kanala: ${code(channels.length)}. Kopija ne može, pa se radi nad samim šablonom.` }];
      channels.forEach((c, i) => f.push({ i, n: (i + 1) * texts.length, hl: ["for text in texts {", "sent.push(channel.send(text));"], say: i ? `${code(inText(c))}: opet kroz tabelu, poziv po poziv.` : `${code(inText(c))}: petlja po porukama je napisana rukom, jer se ${code("send_all")} kroz ${code("dyn")} ne može pozvati. Svaki ${code("send")} ide kroz tabelu.` }));
      f.push({ n: all(input).length, miss: true, answer: join(input), hl: ["pub fn shift(all: &[Box<dyn Channel>], texts: &[&str]) -> Vec<String> {", "Self: Sized;"], say: `Poruke su tačne. Ali ${code("all[0].copy()")} bi i dalje bila greška, i smena radi nad šablonom umesto nad svojom kopijom. Trait se prevodi, a mešan spisak nije dobio ništa novo.` });
      return f;
    },
    draw(f, input) {
      const m = [label("h", 16, 22, "Box<dyn Channel>"), ...row("c", 32, input, (i) => (f.i === i ? "active" : f.pass ? "found" : f.n > i * input.texts.length ? "seen" : "idle"))];
      m.push(...box("tb", TB, "tabela", { lines: ["send"], state: f.i != null ? "active" : f.out ? "found" : "seen" }), ...box("out", OUT, "izvan tabele: where Self: Sized", { lines: ["send_all, copy: samo kad je tip poznat"], state: f.miss ? "compare" : f.out ? "active" : "idle" }));
      if (f.i != null) m.push(mark.link("w", cx(f.i) + 40, 71, 100 + f.i * 30, 101, { arrow: true, state: "active" }));
      if (f.miss) m.push(mark.cell("e", 16, 178, 728, 30, "the `copy` method cannot be invoked on a trait object", { size: 14, state: "compare" }));
      return [...m, ...grid(244, input, f.n)];
    },
  };

  // ---------- 3. dva traita ----------
  const CORE = { x: 16, y: 158, w: 232, h: 60 }, EXT = { x: 400, y: 158, w: 344, h: 60 };
  const split = {
    id: "dva", tab: "3. Dva traita", name: "Osnovni i dodatni trait", file: "split", title: "Malo u tabeli, a sve pogodnosti iznad nje", height: 350, best: true,
    lead: "<code>Channel</code> zadrži samo ono što svaka vrsta radi drugačije, i sve to staje u tabelu. <code>send_all</code> prelazi u <code>ChannelExt</code>, koji automatski imaju svi kanali, pa i sam <code>dyn Channel</code>.",
    pro: "Sve tri želje rade i kroz dyn; nova pogodnost više ne može da pokvari tabelu", con: "Dva traita umesto jednog, i ko zove pogodnosti mora da uveze i drugi",
    article: [
      ["Ideja", `
        <p>Pitanje za svaku metodu je: da li je vrsta <b>menja</b>? <code>send</code> da. <code>send_all</code> ne: uvek je petlja oko <code>send</code>. Takva metoda ne mora da bude u tabeli, jer joj ne treba ništa po vrsti. Dovoljno je da ume da pozove <code>send</code>, a on je u tabeli.</p>`],
      ["Zašto radi i kroz dyn", `
        <p><code>impl&lt;C: Channel + ?Sized&gt; ChannelExt for C</code> važi za svaki tip sa <code>Channel</code>, a <code>dyn Channel</code> je jedan od njih. Prevodilac napravi <code>send_all</code> za <code>dyn Channel</code> i za <code>I</code> koji je na tom mestu poznat, a u toj kopiji svaki <code>self.send(t)</code> ide kroz tabelu.</p>`],
      ["Kopija kroz pokazivač", `
        <p><code>boxed_copy</code> umesto vrednosti vraća <code>Box&lt;dyn Channel&gt;</code>, a on je uvek 16 bajtova. Svaka vrsta piše svoj red, jer samo ona zna svoj tip. Iz njega se lako dobije i <code>Clone</code> za ceo spisak:</p>
<pre><code>impl Clone for Box&lt;dyn Channel&gt; {
    fn clone(&amp;self) -&gt; Self {
        self.boxed_copy()
    }
}</code></pre>
        <p>Test <code>list_can_be_cloned</code> zatim kopira ceo <code>Vec</code> i iz kopije izbaci jedan kanal, a šablon ostane ceo. Isti potez je na strani <a href="../../patterns/prototype/index.html">Prototype</a>.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen <code>?Sized</code>.</b> Svaki parametar tipa podrazumevano traži poznatu veličinu. Bez <code>?Sized</code> dodatak radi za <code>Email</code>, a za <code>&amp;dyn Channel</code> daje E0599. Primer je u <code>lib.rs</code>.</li>
        <li><b>Vrsta ne može da ubrza <code>send_all</code>.</b> Opšti <code>impl</code> važi za sve, pa <code>Email</code> ne može da ima svoju verziju koja šalje sve u jednoj poruci. Ako to treba, metoda pripada osnovnom traitu, sa argumentom koji nije generički: <code>send_many(&amp;self, texts: &amp;[&amp;str])</code>.</li>
        <li><b>Neuvezen trait.</b> <code>send_all</code> se vidi samo uz <code>use split::ChannelExt</code>. Prevodilac inače predloži baš taj red.</li></ul>`],
      ["Gde se sreće", `
        <p>Nastavak <code>Ext</code> je uobičajen. U paketu <code>rand</code> 0.10 osnovni trait je <code>Rng</code>, za koji dokumentacija kaže da sme u <code>dyn</code>, a sve generičke metode su u <code>RngExt</code>, uz <code>impl&lt;R: Rng + ?Sized&gt; RngExt for R</code>. Isto je u <code>tokio</code>-u: <code>AsyncRead</code> i <code>AsyncReadExt</code>.</p>`],
    ],
    frames(input) {
      const { channels, texts } = input, f = [{ n: 0, c: 0, hl: ["impl<C: Channel + ?Sized> ChannelExt for C {}"], say: `Dva sprata. U tabeli su ${code("send")} i ${code("boxed_copy")}, i obe imaju jednu adresu po vrsti. ${code("send_all")} je iznad, i važi i za ${code("dyn Channel")}.` }];
      channels.forEach((c, i) => f.push({ n: 0, c: i + 1, copy: i, hl: ["let own: Vec<_> = all.iter().map(|c| c.boxed_copy()).collect();", isSms(c) ? "Box::new(Sms(self.0))" : "Box::new(Email(self.0.clone()))"], say: i ? `I ${code(inText(c))} pravi svoju kopiju, opet kroz tabelu.` : `Kopija spiska. ${code("boxed_copy")} se zove kroz tabelu, a ${code(typeOf(c))} sam napravi novu vrednost i vrati je iza pokazivača. Veličina kopije pozivaoca ne zanima.` }));
      channels.forEach((c, i) => f.push({ n: (i + 1) * texts.length, c: channels.length, i, hl: i ? ["sent.extend(channel.send_all(texts.iter().copied()));"] : ["sent.extend(channel.send_all(texts.iter().copied()));", "texts.into_iter().map(|t| self.send(t)).collect()"], say: i ? `${code(inText(c))}: ista funkcija ${code("send_all")}, a kroz tabelu se stigne do druge ${code("send")}.` : `Jedan poziv ${code("send_all")} za ${code(inText(c))}. Vrsta se ne zna, i ne mora: unutra se za svaki tekst zove ${code("send")} iz tabele.` }));
      f.push({ n: all(input).length, c: channels.length, end: true, answer: join(input), hl: ["pub trait Channel {"], say: `Iste poruke, a radilo se nad kopijom i bez petlje napisane rukom. Nova pogodnost sutra ide u gornji trait, i ${code("dyn Channel")} o njoj ne mora ništa da zna.` });
      return f;
    },
    draw(f, input) {
      const m = [label("h", 16, 20, "šablon"), ...row("c", 28, input, (i) => (f.copy === i ? "active" : "seen")), label("h2", 16, 84, "kopija za smenu")];
      input.channels.forEach((c, i) => m.push(mark.cell(`o${i}`, cx(i), 92, W, 36, i < f.c ? nameOf(c) : "", { size: 14, state: i >= f.c ? "ghost" : f.i === i || f.copy === i ? "active" : f.end ? "found" : "idle" })));
      m.push(...box("core", CORE, "Channel, tabela", { lines: ["send, boxed_copy"], state: f.copy != null || f.i != null ? "active" : f.end ? "found" : "idle" }), ...box("ext", EXT, "ChannelExt, jedna funkcija", { lines: ["send_all: petlja oko send"], state: f.i != null ? "active" : f.end ? "found" : "idle" }), ...wire("w", EXT, CORE, { label: "zove send", state: f.i != null ? "active" : "idle" }));
      return [...m, ...grid(258, input, f.n)];
    },
  };

  const compare = {
    verdictTitle: "Izabrano: osnovni i dodatni trait",
    verdict: () => `<p>Prvo rešenje se sa mešanim spiskom ne prevodi. Drugo se prevodi, ali baš mešanom spisku ne daje nijednu od dve nove metode. Treće daje obe, i to kroz isti <code>dyn Channel</code>.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad izuzeta metoda kroz <code>dyn</code> nikome ne treba. <code>where Self: Sized</code> je tada jedan red, a drugi trait je nepotreban posao i još jedan <code>use</code> za svakog korisnika.</li>
      <li><b>I gde još:</b> kad neka vrsta ume brže od opšteg oblika. Metodu iz <code>ChannelExt</code> vrsta ne može da zameni svojom, a podrazumevano telo u jednom traitu može.</li>
      <li><b>Kopija nije besplatna:</b> svaki <code>boxed_copy</code> pravi nov <code>Box</code>. Ako se spisak samo čita, bolje ga je pozajmiti, ili deliti kroz <code>Rc</code> i <code>Arc</code>.</li>
      <li><b>Ako ti znaš sve vrste</b>, enum rešava sve odjednom: ima i <code>Clone</code> i generičke metode, bez ijednog <code>dyn</code>. To predlaže i sam prevodilac.</li>
      <li><b>Brzina nije merena.</b> Svako <code>send</code> u oba ispravna rešenja ide kroz tabelu.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sve u jednom</th><th>where Self: Sized</th><th>dva traita</th></tr></thead><tbody>
        <tr><td>nova generička pogodnost</td><td>može, i dalje bez <code>dyn</code></td><td>uslov ne sme da se zaboravi</td><td>metoda u <code>ChannelExt</code></td></tr>
        <tr><td>nova metoda po vrsti</td><td>u svaki <code>impl</code></td><td>u svaki <code>impl</code></td><td>u svaki <code>impl</code></td></tr>
        <tr><td>spisak sa novim kanalom iz dodatka</td><td>ne može</td><td>može</td><td>može</td></tr>
        <tr><td>kopija mešanog spiska</td><td>ne može</td><td>ne može</td><td><code>boxed_copy</code></td></tr>
        <tr><td><code>Email</code> šalje sve u jednoj poruci</td><td>svoja <code>send_all</code></td><td>svoja <code>send_all</code>, ali ne kroz <code>dyn</code></td><td>nova negenerička metoda u <code>Channel</code></td></tr></tbody></table>`],
      ["Šta još ne može u tabelu", `
        <p>Svaki red je proveren prevodiocem, izdanje 1.91:</p>
        <table><thead><tr><th>u traitu</th><th>razlog iz poruke</th><th>izlaz</th></tr></thead><tbody>
        <tr><td><code>const NAME: &amp;str</code></td><td>contains this associated const</td><td>metoda <code>fn name(&amp;self)</code></td></tr>
        <tr><td><code>fn new() -&gt; …</code></td><td>has no self parameter</td><td>uslov <code>Self: Sized</code></td></tr>
        <tr><td><code>trait Channel: Clone</code></td><td>requires Self: Sized</td><td><code>boxed_copy</code></td></tr>
        <tr><td><code>fn same(&amp;self, o: &amp;Self)</code></td><td>references the Self type in this parameter</td><td>poređenje po nečemu što se vidi spolja, npr. po imenu</td></tr>
        <tr><td><code>fn all(&amp;self) -&gt; impl Iterator</code></td><td>references an impl Trait type</td><td><code>Box&lt;dyn Iterator&gt;</code></td></tr>
        <tr><td><code>async fn send(&amp;self)</code></td><td>method is async</td><td><code>Pin&lt;Box&lt;dyn Future&gt;&gt;</code>, ili paket <code>async-trait</code> koji ga napiše</td></tr></tbody></table>
        <p>Pridružen tip je u redu, ako se navede: <code>dyn Iterator&lt;Item = u8&gt;</code>. Bez toga je greška E0191, a ne E0038.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Enum.</b> Poredi se na strani <a href="../dispatch/index.html">Enum, dyn or generics for dispatch</a>; ovde kanale dodaju i drugi, pa spisak vrsta nije zatvoren.</li>
        <li><b>Generička metoda pretvorena u <code>&amp;mut dyn Iterator&lt;Item = &amp;str&gt;</code>.</b> Tada bi <code>send_all</code> stala u tabelu, i vrsta bi mogla da je zameni. Cena je ružniji poziv: <code>send_all(&amp;mut texts.iter().copied())</code>.</li>
        <li><b>Paket <code>dyn-clone</code></b> piše kopiranje umesto ručnog <code>boxed_copy</code>. Nije proban ovde.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const T1 = { x: 40, y: 150, w: 300, h: 60 }, T2 = { x: 40, y: 34, w: 300, h: 60 }, K1 = { x: 500, y: 40, w: 220, h: 48 }, K2 = { x: 500, y: 156, w: 220, h: 48 };
  const layers = {
    label: "Ko koga zove u dva sprata", height: 240,
    frames: () => [
      { k: 0, say: "Donji trait je ugovor sa vrstama. Što je manji, to je lakše napisati novu vrstu, i manje je toga što može da pokvari tabelu." },
      { k: 1, say: "Gornji zavisi samo od donjeg. Ima gotova tela, i niko ga ne implementira rukom." },
      { k: 2, say: "Vrsta piše samo donji sprat. Gornji dobija besplatno, preko opšteg <code>impl</code>-a." },
      { k: 3, say: "Pozivalac koristi oba. Preko <code>dyn Channel</code> ide <code>send</code> direktno, a <code>send_all</code> kroz gornji sprat, i opet završi u <code>send</code>." },
    ],
    draw({ k }) {
      const m = [...box("t1", T1, "Channel", { lines: ["send, boxed_copy: po vrsti"], state: k === 0 ? "active" : "seen" })];
      if (k >= 1) m.push(...box("t2", T2, "ChannelExt", { lines: ["send_all: jednom za sve"], state: k === 1 ? "active" : "seen" }), ...wire("a", T2, T1, { state: k === 1 ? "active" : "seen" }));
      if (k >= 2) m.push(...box("k2", K2, "Email, Sms", { lines: ["pišu samo donji"], state: k === 2 ? "active" : "seen" }), ...wire("b", K2, T1, { state: "ghost" }));
      if (k >= 3) m.push(...box("k1", K1, "&dyn Channel", { lines: ["zove oba"], state: "active" }), ...wire("c", K1, T2, { state: "active" }), mark.link("d", 498, 80, 343, 156, { arrow: true, state: "active" }));
      return m;
    },
  };
  const VERS = [["1.0: samo send", "radi", "radi"], ["1.1: send_all<I>, gotovo telo", "radi", "E0038"], ["1.1: isto, where Self: Sized", "radi", "radi"], ["1.1: send_all u ChannelExt", "radi", "radi"]];
  const versions = {
    label: "Nova verzija biblioteke i tuđ kod", height: 250,
    frames: () => [
      { at: 0, say: "Biblioteka objavi <code>Channel</code>. Jedan korisnik napiše svoju vrstu, a drugi drži <code>Vec&lt;Box&lt;dyn Channel&gt;&gt;</code>." },
      { at: 1, say: "Dodata je generička metoda sa gotovim telom. Tuđ <code>impl</code> i dalje važi, pa dodatak deluje bezopasno. A kod drugog korisnika program prestaje da se prevodi." },
      { at: 2, say: "Ista metoda uz <code>where Self: Sized</code>: oboje su mirni. Drugi korisnik je ne može zvati, ali ništa nije izgubio." },
      { at: 3, say: "Metoda u dodatnom traitu: oboje su mirni, i oboje je mogu zvati. Uputstvo za Cargo prvi slučaj vodi kao izmenu koja traži nov glavni broj verzije." },
    ],
    draw({ at }) {
      const xs = [16, 344, 552], ws = [312, 192, 192], m = ["biblioteka", "tuđ impl", "tuđ dyn"].map((t, i) => label(`h${i}`, xs[i], 24, t));
      VERS.slice(0, at + 1).forEach((r, i) => r.forEach((t, j) => m.push(mark.cell(`v${i}${j}`, xs[j], 36 + i * 50, ws[j], 38, t, { size: 14, state: !j ? (i === at ? "active" : "seen") : t === "radi" ? "found" : "compare" }))));
      return m;
    },
  };

  LC.start({
    title: "Dyn-compatible trait", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Zašto dyn odbije trait (E0038): u tabelu staje samo jedna adresa po metodi. Osnovni trait za vrste, a pogodnosti u drugom.",
    input: {
      fields: [{ id: "channels", label: "kanali", size: 26 }, { id: "texts", label: "poruke", size: 32 }],
      presets: [
        { label: "Pošta i telefon", values: { channels: "ana, sms 7, boban", texts: "kvar na liniji 4, voda" } },
        { label: "Dva telefona", values: { channels: "sms 4, sms 12", texts: "alarm u hali, kraj" } },
        { label: "Jedan kanal", values: { channels: "vera", texts: "smena počinje" } },
      ],
      parse({ channels, texts }) {
        const list = channels.toLowerCase().split(",").map((c) => c.trim()).filter(Boolean).map((c) => {
          const sms = /^sms\s+(\d{1,2})$/.exec(c);
          if (sms && Number(sms[1]) > 0) return { limit: Number(sms[1]) };
          if (c === "sms" || !/^[a-zčćžšđ]{1,8}$/.test(c)) throw new Error(`„${c}“: ime do osam slova, ili „sms“ i broj znakova od 1 do 99.`);
          return { name: c };
        });
        if (!list.length || list.length > 3) throw new Error("Za prikaz: od jednog do tri kanala, odvojena zarezom.");
        const words = texts.split(",").map((t) => t.trim()).filter(Boolean);
        if (!words.length || words.length > 2) throw new Error("Za prikaz: jedna ili dve poruke, odvojene zarezom.");
        const long = words.find((t) => t.length > 18 || /[|]/.test(t));
        if (long) throw new Error(`„${long}“: najviše 18 znakova, bez uspravne crte.`);
        return { channels: list, texts: words };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n);
        return { channels: Array.from({ length: 1 + int(3) }, () => (rnd() < 0.4 ? { limit: 1 + int(20) } : { name: ["ana", "boban", "vera", "aleksand"][int(4)] })), texts: Array.from({ length: 1 + int(2) }, () => ["voda", "kvar na liniji 4", "kraj", "alarm u hali broj 7"][int(3)]) };
      },
      // Prvo rešenje se ne prevodi; ostala šalju svaku poruku na svaki kanal, redom.
      valid({ channels, texts }, answer, scene) {
        if (scene.id === "jedan") return answer === "E0038";
        const want = [];
        for (const c of channels) for (const t of texts) want.push(c.limit == null ? `${c.name}: ${t}` : `sms: ${t.slice(0, c.limit)}`);
        return answer === want.join(" | ");
      },
    },
    scenes: [task, one, sized, split],
    compare,
    deep: {
      title: "Dyn-compatible trait, dublje",
      figures: { "Struktura": layers, "Rešenje": versions },
      article: [
        ["Problem", `
          <p>Trait raste. Svaka dodata metoda je razumna, ima gotovo telo i ne kvari nijednu vrstu. A onda jedna od njih bude generička, i trait prestane da važi za <code>dyn</code>, u celosti. Onaj ko ju je dodao grešku ne vidi, jer se njegova biblioteka i dalje prevodi.</p>`],
        ["Rešenje", `
          <p>Razdvoj ono što se bira po vrsti od onoga što se iz toga računa. Prvo ide u mali trait koji staje u tabelu, a drugo u dodatni, sa jednim opštim <code>impl</code>-om. Ako metoda kroz <code>dyn</code> nikom ne treba, dovoljan je i uslov <code>where Self: Sized</code>.</p>`],
        ["Analogija", `
          <p>Utičnica propisuje samo oblik i napon. Zato u nju može i uređaj koji još nije napravljen. Produžni kabl, tajmer i razdelnik rade sa svakim uređajem, a nijedan od njih nije propisan u standardu za utičnicu. Da jeste, svaki proizvođač lampi bi morao da pravi i tajmer.</p>`],
        ["Struktura", `
          <ul><li><b>Osnovni trait</b>: <code>Channel</code>. Metode sa <code>&amp;self</code> ili <code>&amp;mut self</code>, bez parametara tipa, i bez <code>Self</code> u argumentima i rezultatu.</li>
          <li><b>Dodatni trait</b>: <code>ChannelExt: Channel</code>, sa gotovim telima.</li>
          <li><b>Opšti <code>impl</code></b>: <code>impl&lt;C: Channel + ?Sized&gt;</code>, koji ih spaja.</li>
          <li><b>Vrste</b>: <code>Email</code> i <code>Sms</code>. Za gornji trait ne moraju ni da znaju.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Trait je namenjen tome da ga drugi stavljaju u <code>Box&lt;dyn …&gt;</code>: dodaci, kanali, izvori podataka.</li>
          <li>Pogodnosti ima više nego osnovnih metoda.</li>
          <li>Trait je javan, pa bi gubitak <code>dyn</code>-a pokvario tuđ kod.</li></ul>
          <p>Ne primenjuje se kad trait po prirodi radi sa poznatim tipom, kao <code>Default</code>, niti dok u programu postoji samo jedna vrsta.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Uz trait odmah napiši proveru, da greška iskoči kod tebe, a ne kod korisnika:
<pre><code>const _: Option&lt;&amp;dyn Channel&gt; = None;</code></pre></li>
          <li>Kad stigne E0038, u poruci pročitaj redove „...because“. Oni nabrajaju metode, i uz svaku razlog.</li>
          <li>Za svaku se pitaj: da li je vrsta menja? Ako ne, seli se u dodatni trait.</li>
          <li>Ako je menja, a vraća <code>Self</code>, neka vraća <code>Box&lt;dyn …&gt;</code>. Ako je generička, zameni parametar isečkom ili <code>&amp;mut dyn Iterator</code>.</li>
          <li>U opštem <code>impl</code>-u ne zaboravi <code>?Sized</code>, i napiši test koji dodatnu metodu zove kroz <code>&amp;dyn</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nova vrsta kanala piše dve metode, a dobija sve pogodnosti.</li>
          <li><b>Za:</b> generička <code>send_all</code> radi i kroz <code>dyn</code>, što u jednom traitu ne može.</li>
          <li><b>Za:</b> gornji trait raste slobodno, jer ne ulazi u tabelu.</li>
          <li><b>Protiv:</b> dva imena za jednu stvar, i dva <code>use</code>.</li>
          <li><b>Protiv:</b> vrsta ne može da zameni pogodnost svojom, bržom.</li>
          <li><b>Protiv:</b> <code>boxed_copy</code> se piše u svakoj vrsti, i uvek je isti red.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../dispatch/index.html"><b>Enum, dyn or generics for dispatch</b></a>: da li <code>dyn</code> uopšte treba.</li>
          <li><a href="../../memory/trait_objects/index.html"><b>Box&lt;dyn Trait&gt;</b></a>: pokazivač od dva dela i tabela, u memoriji.</li>
          <li><a href="../extension_trait/index.html"><b>Extension trait for foreign types</b></a>: ista tehnika kad osnovni tip nije tvoj.</li>
          <li><a href="../blanket_impl/index.html"><b>Blanket implementation</b></a>: šta sve povlači opšti <code>impl</code>.</li>
          <li><a href="../sealed_trait/index.html"><b>Sealed trait instead of open trait</b></a>: druga izmena traita koja kvari tuđ kod, nova obavezna metoda.</li>
          <li><a href="../../patterns/prototype/index.html"><b>Prototype</b></a>: kopija kroz <code>Box&lt;dyn …&gt;</code>.</li><li><a href="../return_impl_trait/index.html"><b>impl Trait instead of Box&lt;dyn Iterator&gt;</b></a>: kada <code>impl</code> u povratnom tipu, a kada kutija.</li><li><a href="../../memory/trait_upcasting/index.html"><b>Trait upcasting</b></a>: gde u tabeli piše adresa tabele za roditeljski trait.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility" target="_blank" rel="noopener">Dyn compatibility</a> u referenci jezika, <a href="https://doc.rust-lang.org/error_codes/E0038.html" target="_blank" rel="noopener">E0038</a>, <a href="https://doc.rust-lang.org/std/marker/trait.Sized.html" target="_blank" rel="noopener">Sized</a>, <a href="https://doc.rust-lang.org/cargo/reference/semver.html#trait-object-safety" target="_blank" rel="noopener">SemVer Compatibility</a> u uputstvu za Cargo, i <a href="https://docs.rs/rand/latest/rand/trait.RngExt.html" target="_blank" rel="noopener">rand::RngExt</a>.</p>`],
      ],
    },
  });
})();
