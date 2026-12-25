// Quorum reads and writes: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const OLD = 1000;
  const ids = (list) => list.map((i) => code(i)).join(", ").replace(/, ([^,]*)$/, " i $1");
  const without = (n, list) => Array.from({ length: n }, (_, i) => i + 1).filter((i) => !list.includes(i));
  const half = (n) => Math.floor(n / 2) + 1;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // ---------- zajednički crtež: upis levo, kopije u sredini, čitanje desno ----------
  const L = { x: 16, w: 160, h: 66 }, C = { x: 300, w: 160, h: 44 }, R = { x: 584, w: 160, h: 66 };
  /**
   * `copies` je spisak { price, version }, redom. `wr` i `rd` su kopije sa kojima upis i čitanje upravo razgovaraju,
   * `lost` one do kojih upis ne stiže, a `hot` stanje pojedine kopije ({ redni broj: stanje }).
   */
  function drawStore(f, input) {
    const n = input.n, top = 36 + ((5 - n) * 52) / 2, y = (i) => top + (i - 1) * 52, mid = top + (n * 52 - 8) / 2 - 33, m = [];
    m.push(...box("w", { ...L, y: mid }, "upis cene", { lines: [f.wt ?? `${input.price}`], state: f.ws ?? (f.wr ? "active" : "idle") }), ...box("r", { ...R, y: mid }, "čitanje", { lines: [f.rt ?? "još ne pita"], state: f.rs ?? (f.rd ? "active" : "idle") }));
    m.push(label("lc", 380, top - 14, "kopije", { anchor: "middle" }));
    f.copies.forEach((c, k) => {
      const i = k + 1, fresh = c.price !== OLD;
      m.push(...box(`c${i}`, { ...C, y: y(i) }, `${i}: cena ${c.price}`, { lines: [f.versions ? `verzija ${c.version}` : fresh ? "nova" : "stara"], state: f.hot?.[i] ?? (f.end ? (fresh ? "found" : "seen") : "idle") }));
      if (f.wr?.includes(i)) m.push(mark.link(`w${i}`, L.x + L.w + 3, mid + 33, C.x - 4, y(i) + 22, { arrow: true, state: "active" }));
      if (f.lost?.includes(i)) m.push(mark.link(`w${i}`, L.x + L.w + 3, mid + 33, C.x - 4, y(i) + 22, { arrow: true, state: "ghost" }));
      if (f.rd?.includes(i)) m.push(mark.link(`r${i}`, C.x + C.w + 3, y(i) + 22, R.x - 4, mid + 33, { arrow: true, state: f.hot?.[i] === "compare" ? "compare" : "active" }));
    });
    if (f.note) m.push(mark.text("note", 380, 322, f.note, { anchor: "middle", size: 15, cls: "strong" }));
    return m;
  }
  const start = (n) => Array.from({ length: n }, () => ({ price: OLD, version: 1 }));
  const put = (copies, list, price) => copies.map((c, k) => (list.includes(k + 1) ? { price, version: 2 } : c));
  const paint = (list, state) => Object.fromEntries(list.map((i) => [i, state]));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tri kopije iste cene, a jedna je propustila izmenu", height: 340,
    lead: "Cena stoji na više servera, da bi kupovina radila i kad jedan stane. Izmena stigne dok je jedan od njih nedostupan. Kad se vrati, šta će kupac pročitati?",
    article: [
      ["Šta se tačno traži", `
        <p>Ista cena se čuva na nekoliko servera, kopija. Menja se samo jedna stvar: cena. Traži se dvoje, i to istovremeno:</p>
        <ul><li>kad je upis <b>potvrđen</b>, svako kasnije uspešno čitanje vraća novu cenu,</li>
        <li>kvar jedne kopije ne zaustavlja ni upis ni čitanje.</li></ul>
        <p>U unosu se bira do kojih kopija stiže upis, i kojim redom se kopije javljaju kad neko čita. Tako se svaki raspored kvarova može ponoviti.</p>`],
      ["Zašto kopija ne zna da kasni", `
        <p>Kopija koja nije bila dostupna nije dobila poruku „propustila si izmenu“. Ona nije dobila <i>ništa</i>. Kad se vrati, njeni podaci su uredni i čitljivi, samo stari. Zato ne može da upozori onoga ko je pita.</p>`],
      ["Zašto se ne čeka da se izjednače", `
        <p>Kopije će se kasnije uskladiti, na primer noćnim poređenjem. To se zove <i>eventual consistency</i>: ako izmena više nema, sve kopije na kraju imaju isto. Ali „na kraju“ nema rok, a kupac čita sada.</p>`],
    ],
    frames(input) {
      const { n, write, price } = input, late = without(n, write), all = Array.from({ length: n }, (_, i) => i + 1), after = put(start(n), write, price), f = [];
      f.push({ copies: start(n), say: `Cena ${code(OLD)} stoji na ${code(n)} mesta. Dok su sve kopije iste, svejedno je koju neko pita.` });
      f.push({ copies: after, wr: write, lost: late, say: `Stiže nova cena, ${code(price)}. ${late.length ? `Poruka stiže do kopija ${ids(write)}, a do ${ids(late)} ne stiže.` : "Poruka je ovog puta stigla do svih kopija."}` });
      f.push({ copies: after, hot: late.length ? paint(late, "compare") : paint(all, "found"), say: late.length ? `Sve kopije opet rade. Na ${ids(late)} je i dalje ${code(OLD)}, i to izgleda kao sasvim ispravan podatak. <b>Ništa ne pokazuje da je star.</b>` : `Sve kopije su iste. Ovakav raspored ne pokazuje problem; izostavi jednu kopiju iz upisa.` });
      f.push({ copies: after, rd: all, hot: { ...paint(write, "found"), ...paint(late, "compare") }, rt: `starih: ${late.length} od ${n}`, say: `Ko pita samo jednu kopiju, dobija ono što ona ima. ${late.length ? `Staru cenu daje ${code(late.length)} od ${code(n)} kopija, pa odgovor zavisi od toga koja se javi prva.` : "Sada je to svejedno, jer su sve iste."}` });
      f.push({ copies: after, wr: write, lost: late, wt: late.length ? "čeka sve" : "sve su tu", ws: late.length ? "compare" : "found", say: late.length ? `Može i strože: upis ne važi dok ga nemaju <b>sve</b> kopije. Ali tada jedna nedostupna kopija zaustavi svaku izmenu cene.` : `Ko čeka sve kopije ima uvek ovakvu sliku. Cena toga je da jedna nedostupna kopija zaustavi svaku izmenu.` });
      f.push({ copies: after, end: true, hot: paint(late, "compare"), note: `zastarelih kopija: ${late.length} od ${n}`, answer: `zastarelih kopija: ${late.length} od ${n}`, say: `Jedna je premalo, a sve su previše. Pitanje je koliko kopija treba da potvrdi upis, i koliko ih treba pitati pri čitanju, da bi se nova cena uvek našla.` });
      return f;
    },
    draw: drawStore,
  };

  // ---------- 1. jedna kopija ----------
  const single = {
    id: "jedna", tab: "1. Jedna kopija", name: "Jedna kopija je dovoljna", file: "single", title: "Upiši gde može, pitaj prvu koja se javi", height: 340,
    lead: "Upis ode svima koji su dostupni i potvrdi se čim uspe bar negde. Čitanje uzima prvi odgovor. Radi dok radi ijedan server.",
    pro: "Radi dok je dostupna i samo jedna kopija; čitanje čeka jedan odgovor", con: "Posle potvrđenog upisa čitanje može da vrati staru cenu, i to se ni po čemu ne vidi",
    article: [
      ["Zašto se ovako počinje", `
        <p>Kopije su dodate zbog kvarova, pa je prirodno da se ni na jednu ne čeka. Svaki zahtev uspe dok postoji bar jedan živ server. Po dostupnosti bolje rešenje ne postoji.</p>`],
      ["Gde je greška", `
        <p>Upis i čitanje mogu da se <b>mimoiđu</b>. Upis je na jednoj grupi kopija, čitanje pita drugu, i te dve grupe ne moraju da imaju ništa zajedničko. Uz to je odgovor go broj, <code>1000</code>. Čak i da čitalac pita dve kopije i dobije dve cene, ne bi znao koja je novija.</p>`],
      ["Zašto se teško ponavlja", `
        <p>Isto pitanje jednom vrati staru cenu, a sledeći put novu, zavisno od toga ko se brže javi. Kupac osveži stranicu i vidi drugu cenu, pa opet prvu. U testu, sa jednim serverom, ovoga nema.</p>`],
      ["Kada je dovoljno", `
        <p>Kad stara vrednost ne pravi štetu: broj pregleda, spisak preporuka, slika proizvoda. Tada je brz odgovor vredniji od najnovijeg.</p>`],
    ],
    frames(input) {
      const { n, write, read, price } = input, late = without(n, write), after = put(start(n), write, price), first = read[0], got = after[first - 1].price, f = [];
      f.push({ copies: start(n), hl: ["pub struct Store {"], say: `Kopija ima ${code(n)}, i svaka čuva samo broj. Uz cenu ne piše kada je upisana.` });
      f.push({ copies: after, wr: write, lost: late, hl: ["self.copies[i] = price;"], say: `Nova cena ${code(price)} upisuje se na ${ids(write)}.${late.length ? ` Do ${ids(late)} poruka ne stiže, i upis zbog toga ne staje.` : ""}` });
      f.push({ copies: after, wt: "potvrđen", ws: "found", hl: ["if up.is_empty() { Err(Down) } else { Ok(()) }"], say: `Bar jedna kopija ima novu cenu, pa je upis potvrđen. Radnik od ovog trenutka računa da važi ${code(price)}.` });
      f.push({ copies: after, wt: "potvrđen", ws: "found", rd: [first], hot: { [first]: got === OLD ? "compare" : "active" }, rt: `prva: kopija ${first}`, hl: ["let first = up.first().ok_or(Down)?;"], say: `Kupac traži cenu. Prva se javlja kopija ${code(first)}, i njen odgovor je dovoljan.` });
      f.push({ copies: after, wt: "potvrđen", ws: "found", rt: `dobija ${got}`, rs: got === OLD ? "compare" : "found", end: true, hot: { [first]: got === OLD ? "compare" : "found" }, note: got === OLD ? `važi ${price}, a pročitano je ${OLD}` : `pročitano ${got}`, answer: `upis potvrđen; pročitano ${got}`, hl: ["Ok(self.copies[*first])"], say: got === OLD ? `Kupac vidi ${code(OLD)}, iako je ${code(price)} <b>već potvrđeno</b>. Nijedan deo programa nije prijavio grešku.` : `Kupac vidi ${code(got)}. Ispravno, ali zato što se javila kopija koja je dobila upis.${late.length ? ` Da se prva javila ${code(late[0])}, video bi ${code(OLD)}.` : ""}` });
      return f;
    },
    draw: drawStore,
  };

  // ---------- 2. sve kopije ----------
  const every = {
    id: "sve", tab: "2. Sve kopije", name: "Upis u sve kopije", file: "all", title: "Upis važi tek kad ga imaju svi", height: 340,
    lead: "Ako upis čeka sve kopije, one su uvek iste, pa je za čitanje dovoljna bilo koja. Cena se plaća kad jedna ne radi.",
    pro: "Čitanje pita samo jednu kopiju i uvek vraća poslednju potvrđenu cenu", con: "Jedna nedostupna kopija zaustavi sve upise, pa više kopija znači više zastoja",
    article: [
      ["Šta je popravljeno", `
        <p>Upis i čitanje više ne mogu da se mimoiđu, jer je upis svuda. Ko god se javi, ima poslednju potvrđenu cenu. Kad se čita mnogo a menja retko, ovo je dobra podela posla.</p>`],
      ["Šta je pokvareno", `
        <p>Kopije su dodate da bi program radio i kad jedan server stane. Ovde svaki nov server <i>povećava</i> verovatnoću da upis ne prođe, jer svi moraju da rade. Sa pet kopija ima pet načina da izmena cene stane.</p>`],
      ["„Sve ili ništa“ je ovde samo obećanje", `
        <p>Kod prvo proveri da li se svi javljaju, pa tek onda upisuje. U memoriji je to dovoljno. Preko mreže server može da stane baš <b>između</b> provere i upisa, pa neki imaju novu cenu, a neki staru. Da bi sve ili ništa stvarno važilo, kopije moraju prvo da obećaju pa tek onda da potvrde, i to je poseban protokol sa svojim zastojima.</p>`],
      ["Kada je dovoljno", `
        <p>Kad se menja retko i može da sačeka: podešavanja, spisak poreskih stopa. Odbijen upis se ponovi sutra, a čitanje radi sve vreme.</p>`],
    ],
    frames(input) {
      const { n, write, read, price } = input, late = without(n, write), ok = !late.length, after = ok ? put(start(n), write, price) : start(n), first = read[0], got = after[first - 1].price, f = [];
      f.push({ copies: start(n), hl: ["pub struct Store {"], say: `Iste kopije i ista izmena. Pravilo je sada da nova cena važi tek kad je imaju sve, njih ${code(n)}.` });
      f.push({ copies: start(n), wr: write, lost: late, wt: `javilo se ${write.length} od ${n}`, hl: ["if up.len() < self.copies.len() {"], say: `Pre upisa se proverava ko je dostupan. Javljaju se ${ids(write)}${late.length ? `, a ${ids(late)} ne` : ", dakle sve"}.` });
      f.push(ok
        ? { copies: after, wr: write, wt: "potvrđen", ws: "found", hl: ["self.copies.fill(price);"], say: `Svi su tu, pa se cena upisuje svuda. Od sada je svejedno koga čitalac pita.` }
        : { copies: after, wt: "odbijen", ws: "compare", hot: paint(late, "compare"), hl: ["return Err(Down);"], say: `Nedostaje bar jedna, pa se ne upisuje <b>nigde</b>. Kopija koje rade ima ${code(write.length)}, i to im ništa ne vredi.` });
      f.push({ copies: after, wt: ok ? "potvrđen" : "odbijen", ws: ok ? "found" : "compare", rd: [first], hot: { [first]: "active" }, rt: `prva: kopija ${first}`, hl: ["let first = up.first().ok_or(Down)?;"], say: `Čitanje pita prvu koja se javi, kopiju ${code(first)}. Kopije su iste, pa je jedna dovoljna.` });
      f.push({ copies: after, wt: ok ? "potvrđen" : "odbijen", ws: ok ? "found" : "compare", rt: `dobija ${got}`, rs: "found", end: true, note: `upis ${ok ? "potvrđen" : "odbijen"}, pročitano ${got}`, answer: `upis ${ok ? "potvrđen" : "odbijen"}; pročitano ${got}`, hl: ["Ok(self.copies[*first])"], say: ok ? `Kupac vidi ${code(got)}. Sve je tačno, dok svi rade.` : `Kupac vidi ${code(got)}, i to je tačno, jer nova cena nije ni prihvaćena. Ali radnik je ne može promeniti dok se ${late.length > 1 ? "sve kopije ne vrate" : `kopija ${code(late[0])} ne vrati`}.` });
      return f;
    },
    draw: drawStore,
  };

  // ---------- 3. većina ----------
  const quorum = {
    id: "vecina", tab: "3. Većina", name: "Većina sa verzijom", file: "majority", title: "Većina potvrdi upis, i većina odgovori na čitanje", height: 340, best: true,
    lead: "Dve grupe od kojih svaka ima više od polovine kopija ne mogu da se mimoiđu. Bar jedna kopija je u obe, a po verziji se vidi koja je to.",
    pro: "Radi kad manjina kopija stane, i čitanje ipak uvek nađe potvrđen upis", con: "I upis i čitanje čekaju većinu; nepotvrđen upis nije poništen, a istovremeni upisi traže dodatno pravilo",
    article: [
      ["Ideja", `
        <p>Od 3 kopije upis traži 2, i čitanje traži 2. To je ukupno 4 mesta na 3 kopije, pa je bar jedna kopija u obe grupe. Ona ima novu cenu. Opšte pravilo je <b>W + R > N</b>: broj kopija koje potvrde upis i broj kopija koje se pitaju zajedno su veći od broja svih.</p>
        <p>Kvorum je najmanji broj učesnika koji sme da odluči, kao na sednici.</p>`],
      ["Zašto treba i verzija", `
        <p>Zajednička kopija garantuje da je nova cena <i>među</i> odgovorima. Čitalac dobije <code>1000</code> i <code>900</code>, i mora da zna koja je novija. Zato svaki upis nosi verziju, a uzima se najveća. Glasanje ovde ne pomaže: stara cena može da bude i u većini odgovora.</p>`],
      ["Zašto čitanje i upisuje", `
        <p>Čitalac je usput saznao koja kopija kasni, pa joj odmah pošalje novu cenu. To se zove <i>read repair</i>. Nije samo uredno, nego i potrebno. Ako je upis stigao na samo jednu kopiju, jedno čitanje može da nađe novu cenu, a sledeće, sa druge dve, staru. Dopuna to sprečava, jer posle nje odgovor stoji kod većine. Test je <code>unconfirmed_write_can_appear_later</code>.</p>`],
      ["Najvažnija zamka: nepotvrđeno nije poništeno", `
        <p>Kad upis dobije <code>TooFew</code>, cena je na nekim kopijama ipak ostala. Neko čitanje može kasnije da je nađe i raširi. Zato „nije potvrđeno“ znači <b>ne zna se</b>, a ne „nije se desilo“. Ispravan odgovor je ponoviti <i>isti</i> upis, sa istom verzijom. Kod broji i kopije koje ga već imaju, pa ponavljanje ne smeta. Primer „Upis bez većine“ to pokazuje.</p>`],
      ["Odakle verzija", `
        <p>Ovde je zadaje onaj ko upisuje. U stvarnom sistemu on prvo pita većinu za najveću verziju, pa je poveća za jedan. Ako dvojica to urade istovremeno, dobiće isti broj; o tome je druga slika u tabu „Dublje“.</p>`],
      ["Detalji u Rustu", `
        <p><code>read</code> traži <code>&amp;mut self</code>, što za čitanje izgleda čudno, ali je iskreno: ono dopunjava kopije. <code>TooFew</code> nosi koliko ih se javilo, pa pozivalac zna da li je bio blizu.</p>
        <p>Pristup <code>asked[0]</code> je siguran jer je pre njega prošla provera <code>enough</code>, a većina je uvek bar 1.</p>`],
    ],
    frames(input) {
      const { n, write, read, price } = input, need = half(n), late = without(n, write), after = put(start(n), write, price), ok = write.length >= need, f = [], v = { versions: true };
      const done = { wt: ok ? "potvrđen" : "nije potvrđen", ws: ok ? "found" : "compare" };
      f.push({ ...v, copies: start(n), wt: `treba ${need} od ${n}`, rt: `treba ${need} od ${n}`, hl: ["self.copies.len() / 2 + 1"], say: `Uz cenu sada stoji i verzija. Većina od ${code(n)} je ${code(need)}, i toliko kopija treba i za upis i za čitanje.` });
      f.push({ ...v, copies: after, wr: write, lost: late, rt: `treba ${need} od ${n}`, hl: ["if new.version > copy.version {"], say: `Cena ${code(price)} sa verzijom ${code(2)} stiže na ${ids(write)}. Kopija je prima samo ako je novija od onoga što već ima.` });
      f.push({ ...v, copies: after, ...done, rt: `treba ${need} od ${n}`, hot: paint(write, ok ? "found" : "compare"), hl: ["accepted += usize::from(*copy == new);"], say: ok ? `Primilo je ${code(write.length)}, a treba ${code(need)}. Upis je potvrđen${late.length ? ` iako kopija koje ga nemaju ima ${code(late.length)}` : ""}.` : `Primilo je samo ${code(write.length)}, a treba ${code(need)}. Radnik dobija ${code("TooFew")}. Ali ono što je upisano <b>ostaje upisano</b>.` });
      const answer = (t) => `upis ${ok ? "potvrđen" : "nije potvrđen"}; ${t}`;
      if (read.length < need) {
        f.push({ ...v, copies: after, ...done, rd: read, rt: `javilo se ${read.length}`, hl: ["self.enough(up.len())?;"], say: `Na čitanje se javlja kopija: ${code(read.length)}. Treba ${code(need)}.` });
        f.push({ ...v, copies: after, ...done, rt: "odbijeno", rs: "compare", end: true, note: answer("čitanje odbijeno"), answer: answer("čitanje odbijeno"), hl: ["return Err(TooFew { got });"], say: `Čitanje se odbija. Možda baš ove kopije nemaju poslednji upis, a to ne može da se zna. Bolje <b>bez odgovora</b> nego sa pogrešnim.` });
        return f;
      }
      const asked = read.slice(0, need), fresh = asked.filter((i) => write.includes(i)), stale = asked.filter((i) => !write.includes(i)), got = fresh.length ? price : OLD, fixed = fresh.length ? put(after, asked, price) : after;
      f.push({ ...v, copies: after, ...done, rd: asked, rt: `javilo se ${need}`, hl: ["let asked = &up[..self.majority()];"], say: `Kupac traži cenu, i čekaju se prva ${code(need)} odgovora: ${ids(asked)}.${stale.length && fresh.length ? ` Stižu dve različite cene, ${code(OLD)} i ${code(price)}.` : ""}` });
      f.push({ ...v, copies: after, ...done, rd: asked, rt: `najnovije: ${got}`, hot: { ...paint(fresh, "found"), ...(fresh.length ? paint(stale, "compare") : {}) }, hl: ["newest = self.copies[i];", "if self.copies[i].version > newest.version {"].slice(fresh.length && stale.length ? 0 : 1), say: fresh.length ? `Najveća verzija je ${code(2)}, na kopiji ${ids(fresh)}, i uzima se njena cena. ${ok ? `Takva kopija <b>mora</b> da postoji: ${code(write.length)} + ${code(need)} je više od ${code(n)}.` : `Ovog puta je to slučajnost, jer upis nije dobio većinu.`}` : `Sve imaju verziju ${code(1)}. Upis nije dobio većinu, pa je moguće da ga ovo čitanje ne vidi.` });
      if (!same(fixed, after)) f.push({ ...v, copies: fixed, ...done, rt: `dopuna: ${stale.join(" i ")}`, rs: "active", hot: paint(stale, "active"), hl: ["self.copies[i] = newest;"], say: `Usput se vidi ko kasni: ${ids(stale)}. Nova cena se odmah šalje i tamo, bez čekanja na noćno poređenje.` });
      f.push({ ...v, copies: fixed, ...done, rt: `dobija ${got}`, rs: "found", end: true, note: answer(`pročitano ${got}`), answer: answer(`pročitano ${got}`), hl: ["Ok(newest)"], say: ok ? `Kupac vidi ${code(got)}. Isto bi dobio od ma koje većine.${late.length ? ` Upis nije čekao ${late.length > 1 ? "kopije" : "kopiju"} ${ids(late)}, a čitanje ipak nije pogrešilo.` : ""}` : `Kupac vidi ${code(got)}, a radniku je javljeno da upis nije potvrđen. ${fresh.length ? "Nepotvrđen upis se ipak proširio" : "Cena sa manjine kopija može da se pojavi i kasnije"}, pa radnik treba da ponovi <b>isti</b> upis, a ne da pretpostavi da ga nema.` });
      return f;
    },
    draw: drawStore,
  };

  // ---------- poređenje ----------
  const choose = (n, k) => (k < 0 || k > n ? 0 : k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
  const FIVE = [1, 2, 3, 4, 5];
  const compare = {
    verdictTitle: "Izabrano: većina sa verzijom",
    verdict: () => `<p>Jedino ispunjava oba zahteva iz zadatka. Potvrđen upis se uvek pročita, a kvar jedne od tri kopije ne zaustavlja ni upis ni čitanje.</p>
      <ul><li><b>Gde izabrano gubi od jedne kopije:</b> kad većina ne radi. Kopija koja je živa ima neku cenu, a čitanje je ipak odbijeno.</li>
      <li><b>Gde gubi od upisa u sve:</b> svako čitanje pita više kopija. Ako se čita mnogo, a menja retko, pitati jednu je manje posla.</li>
      <li><b>Šta ne rešava:</b> dva istovremena upisa. Većina kaže koja se vrednost vidi, a ne kako da se dve izmene spoje. Za „skini 2 sa lagera“ treba uslov, kao kod <a href="../optimistic_concurrency/index.html">optimističkog upisa</a>, ili jedan server koji određuje redosled.</li>
      <li><b>Brzina nije merena.</b> Model je u memoriji, a stvarnu cenu čine mreža i najsporija od kopija koje se čekaju.</li></ul>`,
    article: [
      ["Koliko grupa za čitanje promaši upis", `
        <p>Pet kopija. Red kaže koliko ih je potvrdilo upis (W), a kolona koliko ih se pita (R). U polju je broj mogućih grupa za čitanje u kojima <b>nema nijedne</b> kopije sa novom cenom, od svih grupa te veličine.</p>
        <table><thead><tr><th></th>${FIVE.map((r) => `<th>R = ${r}</th>`).join("")}</tr></thead><tbody>
        ${FIVE.map((w) => `<tr><td>W = ${w}</td>${FIVE.map((r) => { const bad = choose(5 - w, r); return `<td>${bad ? `<b>${bad}</b> od ${choose(5, r)}` : "0"}</td>`; }).join("")}</tr>`).join("\n        ")}</tbody></table>
        <p>Nule počinju tačno tamo gde je W + R veće od 5. Većina je sredina tabele, W = R = 3. Uglovi su prethodna dva rešenja: W = 1 i R = 1 promaši najčešće, a W = 5 i R = 1 nikad, ali traži da rade svi. Iste brojeve proverava test <code>overlap_table</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>jedna kopija</th><th>sve kopije</th><th>većina</th></tr></thead><tbody>
        <tr><td>jedan server se gasi zbog održavanja</td><td>radi</td><td>upisi stoje</td><td>radi, od tri ili više kopija</td></tr>
        <tr><td>rade samo dve od pet kopija</td><td>radi, možda sa starom cenom</td><td>upisi stoje</td><td>stoji i upis i čitanje</td></tr>
        <tr><td>čitanja je sto puta više od upisa</td><td>po jedna kopija</td><td>po jedna kopija</td><td>može W = 4, R = 2 na pet kopija</td></tr>
        <tr><td>dva radnika menjaju istu cenu</td><td>ostaje kako gde stigne</td><td>treba zajednički redosled</td><td>treba uslov ili redosled</td></tr>
        <tr><td>kopija se vratila posle nedelju dana</td><td>daje staro dok se ne uskladi</td><td>mora da se uskladi pre rada</td><td>dopunjava se pri čitanju</td></tr></tbody></table>`],
      ["Tri ili četiri kopije", `
        <p>Većina od 3 je 2, a većina od 4 je 3. Obe podnose kvar <b>jedne</b> kopije, a četvrta samo traži jedan odgovor više. Zato se obično uzima neparan broj: 3 podnosi jedan kvar, 5 podnosi dva.</p>`],
      ["Iz stvarnih sistema", `
        <p><a href="https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html">Cassandra</a> pušta da se za svaki upit posebno bira koliko kopija mora da odgovori. Njena dokumentacija navodi baš uslov W + R > RF, gde je RF broj kopija, i primer u kome je za RF = 3 nivo <code>QUORUM</code> dva odgovora. Umesto verzije koristi vreme upisa, i pobeđuje kasniji.</p>
        <p>Dopunu pri čitanju radi pre nego što odgovori, da dva uzastopna čitanja većine ne bi vratila prvo novo pa staro. <a href="https://cassandra.apache.org/doc/latest/cassandra/managing/operating/read_repair.html">Dokumentacija</a> to zove <i>monotonic quorum reads</i>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Jedan glavni server.</b> Svi upisi idu preko njega, a on određuje redosled i šalje ostalima. Istovremeni upisi prestaju da budu problem, a ostaje pitanje ko je glavni kad on stane.</li>
        <li><b>Raft i Paxos.</b> Većina se dogovara o <i>redosledu svih izmena</i>, a ne o jednoj vrednosti. Presek dve većine je i tamo osnova, ali je protokol mnogo veći.</li>
        <li><b>Vektorski časovnici.</b> Verzija po piscu, pa se vidi da su dve izmene nastale istovremeno, umesto da jedna neprimetno pobedi.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const overlap = {
    label: "Zašto dve većine ne mogu da se mimoiđu", height: 230,
    frames: () => [
      { w: 0, r: 0, say: "Pet kopija. Većina je 3. Pokušajmo da čitanje <b>izbegne</b> sve kopije koje imaju upis." },
      { w: 3, r: 0, say: "Upis potvrđuju tri kopije. Slobodne su još samo dve." },
      { w: 3, r: 2, say: "Čitanje uzima te dve. Do većine mu fali još jedna, a slobodnih više nema." },
      { w: 3, r: 3, say: "Treća mora da bude neka od onih sa upisom. Jedna zajednička je dovoljna, jer se po verziji vidi da je njena cena novija." },
      { w: 2, r: 3, say: "Da je upis važio i sa dve kopije, čitanje bi našlo tri slobodne. Zbir je tada 5, a mora da bude <b>veći</b> od 5." },
    ],
    draw(f) {
      const m = [label("lw", 16, 57, "upis"), label("lk", 16, 113, "kopija"), label("lr", 16, 169, "čitanje")];
      for (let i = 0; i < 5; i++) {
        const w = i < f.w, r = i >= 5 - f.r, x = 110 + i * 126;
        m.push(mark.cell(`w${i}`, x, 34, 110, 36, w ? "ima upis" : "", { size: 14, state: w ? "active" : "ghost" }), mark.cell(`c${i}`, x, 88, 110, 40, i + 1, { size: 17, state: w && r ? "found" : w || r ? "seen" : "idle" }), mark.cell(`r${i}`, x, 146, 110, 36, r ? "pitana" : "", { size: 14, state: r ? "active" : "ghost" }));
      }
      m.push(mark.text("s", 110, 214, f.w + f.r > 5 ? `${f.w} + ${f.r} > 5: zajednička je kopija 3` : `${f.w} + ${f.r} = ${f.w + f.r}: ${f.w && f.r ? "ništa zajedničko" : "ima još mesta"}`, { size: 15, cls: "strong" }));
      return m;
    },
  };
  const race = {
    label: "Dva radnika istovremeno, sa istom verzijom", height: 270,
    frames: () => [
      { c: [[1000, 1], [1000, 1], [1000, 1]], a: "video verziju 1", b: "video verziju 1", say: "Radnici A i B su istovremeno pitali za verziju. Obojici je rečeno 1, pa će oba poslati verziju 2." },
      { c: [[900, 2], [900, 2], [1000, 1]], a: "potvrđeno", b: "video verziju 1", on: [0, 1], say: "A upisuje 900 na kopije 1 i 2. To je većina, pa je potvrđeno." },
      { c: [[900, 2], [900, 2], [950, 2]], a: "potvrđeno", b: "nije potvrđeno", on: [2], bad: true, say: "B upisuje 950 na 2 i 3. Kopija 2 već ima verziju 2 i ne prima je. Kopija 3 prima. Nema većine, ali <b>trag ostaje</b>." },
      { c: [[900, 2], [900, 2], [950, 2]], a: "potvrđeno", b: "nije potvrđeno", tie: [1, 2], bad: true, say: "Čitanje pita 2 i 3 i dobija dve cene sa istom verzijom. Koja će se uzeti, zavisi od toga ko se prvi javio. Potvrđen upis se više ne vidi sigurno." },
      { c: [[900, "2A"], [950, "2B"], [950, "2B"]], a: "potvrđeno", b: "potvrđeno", on: [1, 2], say: "Popravka: u verziju ulazi i ime pisca, pa je 2B veće od 2A. Čitanja se sada slažu, ali je potvrđena izmena radnika A <b>nestala</b>." },
      { c: [[900, "2A"], [950, "2B"], [950, "2B"]], a: "potvrđeno", b: "potvrđeno", end: true, say: "Za cenu je to možda u redu: važi kasnija. Za lager ili stanje na računu nije. Tada upis mora da ima uslov, ili da svi upisi idu preko jednog mesta." },
    ],
    draw(f) {
      const A = { x: 16, y: 40, w: 170, h: 58 }, B = { x: 16, y: 170, w: 170, h: 58 }, m = [...box("a", A, "A: cena 900", { lines: [f.a], state: f.end ? "compare" : f.a === "potvrđeno" ? "found" : "idle" }), ...box("b", B, "B: cena 950", { lines: [f.b], state: f.b === "nije potvrđeno" ? "compare" : f.b === "potvrđeno" ? "found" : "idle" })];
      f.c.forEach(([p, v], i) => m.push(...box(`c${i}`, { x: 330, y: 30 + i * 72, w: 170, h: 54 }, `${i + 1}: cena ${p}`, { lines: [`verzija ${v}`], state: f.tie?.includes(i) ? "compare" : f.on?.includes(i) ? "active" : f.end ? "seen" : "idle" })));
      if (f.tie) m.push(...box("r", { x: 594, y: 136, w: 150, h: 54 }, "čitanje", { lines: ["900 ili 950?"], state: "compare" }), mark.link("r1", 504, 129, 590, 155, { arrow: true, state: "compare" }), mark.link("r2", 504, 201, 590, 171, { arrow: true, state: "compare" }));
      if (f.end) m.push(mark.text("s", 744, 134, "izmena A se ne vidi", { anchor: "end", size: 15, cls: "strong" }));
      return m;
    },
  };

  const listOf = (text, n, what) => {
    const all = text.split(/[\s,]+/).filter(Boolean);
    if (!all.length || all.some((t) => !/^\d$/.test(t) || +t < 1 || +t > n) || new Set(all).size !== all.length) throw new Error(`${what}: različiti brojevi kopija od 1 do ${n}, bar jedan.`);
    return all.map(Number);
  };
  LC.start({
    title: "Quorum reads and writes", group: "Data", home: "architecture/index.html", strict: true,
    summary: "Upis potvrdi većina kopija i čitanje pita većinu, pa se bar jedna kopija sa novom vrednošću uvek nađe u odgovoru.",
    input: {
      fields: [{ id: "n", label: "kopija", size: 2 }, { id: "write", label: "upis stiže do", size: 9 }, { id: "read", label: "na čitanje se javljaju", size: 9 }, { id: "price", label: "nova cena", size: 5 }],
      presets: [
        { label: "Kopija 3 kasni", values: { n: "3", write: "1 2", read: "3 1", price: "900" } },
        { label: "Upis bez većine", values: { n: "3", write: "1", read: "2 1", price: "900" } },
        { label: "Čitanje bez većine", values: { n: "3", write: "1 2", read: "3", price: "900" } },
        { label: "Pet kopija, dve kasne", values: { n: "5", write: "1 2 3", read: "5 4 3", price: "850" } },
        { label: "Sve kopije rade", values: { n: "3", write: "1 2 3", read: "2 3", price: "900" } },
      ],
      parse({ n, write, read, price }) {
        if (!/^[345]$/.test(n.trim())) throw new Error("Za prikaz može od 3 do 5 kopija.");
        if (!/^\d{1,4}$/.test(price.trim()) || +price < 1 || +price === OLD) throw new Error(`Nova cena je ceo broj od 1 do 9999, različit od stare (${OLD}).`);
        return { n: +n, write: listOf(write, +n, "Upis").sort((a, b) => a - b), read: listOf(read, +n, "Čitanje"), price: +price };
      },
      random(rnd) {
        const n = 3 + Math.floor(rnd() * 3), mix = () => { const a = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 1 + Math.floor(rnd() * n)); };
        return { n, write: mix().sort((a, b) => a - b), read: mix(), price: 1 + Math.floor(rnd() * 999) };
      },
      // Prvo rešenje sme da vrati staro, drugo da odbije upis; kod trećeg potvrđen upis mora da se pročita.
      valid({ n, write, read, price }, answer, scene) {
        const sees = (list) => (list.some((i) => write.includes(i)) ? price : OLD), most = Math.ceil((n + 1) / 2);
        if (scene.id === "zadatak") return answer === `zastarelih kopija: ${n - write.length} od ${n}`;
        if (scene.id === "jedna") return answer === `upis potvrđen; pročitano ${sees([read[0]])}`;
        if (scene.id === "sve") return answer === (write.length === n ? `upis potvrđen; pročitano ${price}` : `upis odbijen; pročitano ${OLD}`);
        const ok = write.length >= most;
        if (ok && read.length >= most && sees(read.slice(0, most)) !== price) return false;
        return answer === `upis ${ok ? "potvrđen" : "nije potvrđen"}; ${read.length < most ? "čitanje odbijeno" : `pročitano ${sees(read.slice(0, most))}`}`;
      },
    },
    scenes: [task, single, every, quorum],
    compare,
    deep: {
      title: "Quorum reads and writes, dublje",
      figures: { "Struktura": overlap, "Rešenje": race },
      article: [
        ["Problem", `
          <p>Kopije postoje da bi sistem radio uz kvar. Ali kvar baš tada napravi razliku među njima: jedna propusti izmenu, a kad se vrati, to ne zna. Ko pita jednu kopiju, kocka se. Ko čeka sve, izgubio je ono zbog čega su kopije uvedene.</p>`],
        ["Rešenje", `
          <p>Ne traži se da sve kopije budu iste, nego da se grupe koje potvrđuju i grupe koje odgovaraju uvek <b>preseku</b>. Uz verziju je jedna zajednička kopija dovoljna da čitanje nađe poslednji potvrđen upis.</p>
          <p>Presek ne uređuje istovremene upise. Slika pokazuje šta se desi kad dvojica upišu istu verziju, i šta popravka stvarno popravi.</p>`],
        ["Analogija", `
          <p>Kućni savet od pet članova odlučuje većinom. Odluku su donela trojica, a dvojica nisu bila tu. Ko kasnije pita bilo koju trojicu, naći će bar jednog koji je glasao, i po datumu na zapisniku zna da je njegov noviji. Ko pita samo jednog, može da naiđe na onog koji nije bio tu, i koji će mirno reći šta je važilo ranije.</p>`],
        ["Struktura", `
          <ul><li><b>Kopije</b> (<i>replicas</i>): N servera sa istim podatkom i njegovom verzijom.</li>
          <li><b>Kvorum upisa</b>, W: koliko kopija mora da primi upis pre potvrde.</li>
          <li><b>Kvorum čitanja</b>, R: koliko odgovora se čeka.</li>
          <li><b>Koordinator</b>: ko šalje upit kopijama, broji odgovore i bira najnoviji. To može da bude i sam klijent.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Podatak mora da preživi kvar servera, i da se menja i dok jedan ne radi.</li>
          <li>Čitanje posle upisa mora da vidi taj upis: cena, adresa za dostavu, dozvola.</li>
          <li>Upis zameni celu vrednost, a ne menja je u odnosu na staru.</li></ul>
          <p>Ne primenjuje se kad je sve u jednoj bazi. Njena transakcija već daje više od ovoga, bez ijedne kopije.</p>`],
        ["Kako se implementira", `
          <ol><li>Uzmi neparan broj kopija, na mestima koja ne staju zajedno. Tri kopije na istom računaru su jedna.</li>
          <li>Uz svaku vrednost čuvaj verziju, i ne primaj stariju preko novije.</li>
          <li>Pošalji svima, a čekaj većinu. Ako čekaš baš određene dve, spora kopija usporava sve.</li>
          <li>Pri čitanju uporedi verzije i dopuni one koje kasne, pre nego što odgovoriš.</li>
          <li>Upis bez većine prijavi kao <b>nepoznat</b> ishod, i ponovi ga sa istom verzijom.</li>
          <li>Podatke koje niko ne čita ne popravlja nijedno čitanje, pa ih povremeno uporedi u pozadini.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> bilo koja manjina kopija može da stane, a da se ništa ne prebacuje i niko ne proglašava za glavnog.</li>
          <li><b>Za:</b> odnos upisa i čitanja se bira brojevima W i R, bez izmene koda.</li>
          <li><b>Protiv:</b> svaki zahtev je više poruka, i čeka onu koja je po redu W-ta ili R-ta.</li>
          <li><b>Protiv:</b> kad većina ne radi, ne radi ništa, iako podaci postoje.</li>
          <li><b>Protiv:</b> ishod neuspelog upisa se ne zna, i to mora da podnese pozivalac.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../optimistic_concurrency/index.html"><b>Optimistic concurrency</b></a> takođe nosi verziju, ali da bi <i>odbio</i> upis nastao iz starog stanja. Ovde verzija služi da se među odgovorima prepozna najnoviji.</li>
          <li><a href="../lease_fencing/index.html"><b>Lease with fencing token</b></a>: broj koji samo raste, i skladište koje odbija manji, isto je pravilo kao „stara poruka ne ide preko nove“.</li>
          <li><a href="../consistent_hashing/index.html"><b>Consistent hashing</b></a> bira <i>na kojim</i> serverima stoje kopije jednog podatka.</li>
          <li><a href="../idempotency/index.html"><b>Idempotency and retries</b></a>: ponavljanje upisa čiji se ishod ne zna, bez dvostrukog dejstva.</li>
          <li><a href="../cache_aside/index.html"><b>Cache-aside</b></a> ima istu brigu sa dve kopije, ali jedna od njih je glavna, pa kvorum nije potreban.</li><li><a href="../two_phase_commit/index.html"><b>Two-phase commit</b></a>: kad zaista moraju da potvrde svi.</li><li><a href="../retry_backoff/index.html"><b>Retry with backoff and jitter</b></a>: šta kad većina trenutno ne odgovara.</li></ul>`],
      ],
    },
  });
})();
