// Flexible parameters: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 344;

  // Poziv je { op, form, word }: ima ili dodaj; literal, deo ili String; reč.
  const FORMS = { literal: "stoji u programu", deo: "deo dužeg teksta", String: "više mu ne treba" };
  /** Kako pozivalac napiše argument kad ga ne menja. */
  const held = ({ form, word }) => (form === "literal" ? `"${word}"` : form === "deo" ? "&red[..]" : "ime");
  /**
   * Novi tekstovi koje jedan poziv napravi, u tri rešenja. `by` je ko pravi kopiju, a `need` da li
   * bi je napravilo i najbolje rešenje. Isti brojevi su u testu copies_per_call.
   */
  const MADE = {
    kopija: ({ op, form }) => [...(form === "String" ? [] : [{ by: "poziv", need: false }]), ...(op === "dodaj" ? [{ by: "metoda", need: form !== "String" }] : [])],
    pogled: ({ op, form }) => (op === "dodaj" ? [{ by: "metoda", need: form !== "String" }] : []),
    uloga: ({ op, form }) => (op === "dodaj" && form !== "String" ? [{ by: "metoda", need: true }] : []),
  };
  const copiesUpTo = (way, calls, k) => calls.slice(0, k).flatMap((c) => MADE[way](c).map((x) => ({ ...x, word: c.word })));
  const total = (way, calls) => copiesUpTo(way, calls, calls.length).length;
  const listAfter = (calls, k) => calls.slice(0, k).filter((c) => c.op === "dodaj").map((c) => c.word);
  const foundUpTo = (calls, k) => calls.slice(0, k).filter((c, i) => c.op === "ima" && listAfter(calls, i).includes(c.word)).length;
  const answerOf = (way, calls) => `oznake: ${listAfter(calls, calls.length).join(", ") || "nema"}; nađeno: ${foundUpTo(calls, calls.length)}; novih tekstova: ${total(way, calls)}`;

  /** Levo pozivi, u sredini argument i potpis, desno spisak, dole svaki nov tekst. */
  const board = (f, { calls }, way, sig) => {
    const m = [label("l1", 16, 26, "pozivi"), label("l2", 252, 26, "kod pozivaoca"), label("l3", 540, 26, "tags.list")], c = calls[f.at];
    calls.forEach((x, i) => m.push(mark.cell(`o${i}`, 16, 40 + i * 42, 196, 34, `${x.op} ${x.form} ${x.word}`, { size: 13, state: i === f.at ? "active" : i < f.at || f.end ? "seen" : "idle" })));
    if (c) {
      const A = { x: 252, y: 40, w: 230, h: 58 }, B = { x: 252, y: 146, w: 230, h: 58 }, arg = f.arg ?? held(c);
      m.push(...box("arg", A, arg, { lines: [FORMS[c.form]], size: 15, state: f.phase === "arg" ? (f.bad ? "compare" : "active") : "seen" }), ...box("sig", B, sig(c), { lines: [c.op === "ima" ? "samo čita" : "čuva tekst"], state: f.phase === "arg" ? "idle" : f.bad ? "compare" : "active" }),
        ...wire("w", A, B, { state: f.phase === "arg" ? "idle" : "active" }));
      if (f.note) m.push(mark.text("note", 367, 232, f.note, { anchor: "middle", size: 13 }));
    }
    const list = listAfter(calls, f.done), added = c && c.op === "dodaj" && f.done === f.at + 1;
    if (!list.length) m.push(mark.text("none", 540, 62, "prazan", { size: 14 }));
    list.forEach((w, i) => m.push(mark.cell(`t${i}`, 540, 40 + i * 38, 130, 32, w, { size: 14, state: f.end ? "found" : added && i === list.length - 1 ? "active" : "seen" })));
    m.push(mark.text("hit", 540, 250, `nađeno: ${foundUpTo(calls, f.done)}`, { size: 14 }));
    const made = f.made ?? copiesUpTo(way, calls, f.done);
    m.push(label("l4", 16, 276, `novih tekstova${f.cap ? `, ${f.cap}` : ""}: ${made.length}`));
    made.forEach((x, i) => m.push(...box(`k${i}`, { x: 16 + i * 73, y: 286, w: 68, h: 48 }, x.word, { lines: [x.by], size: 13, state: x.need ? "seen" : "compare" })));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti tekst, tri oblika u kojima ga pozivalac ima", height: H,
    lead: "Članak ima spisak oznaka. Jedna metoda pita da li oznaka postoji, a druga je dodaje. Pozivalac tekst nekad ima u programu, nekad kao deo dužeg reda, a nekad kao svoj <code>String</code>.",
    article: [
      ["Šta se tačno traži", `
        <p><code>ima</code> pita da li je oznaka na spisku i ništa ne menja. <code>dodaj</code> je stavlja na kraj spiska, gde ostaje i kad pozivalac završi. Oblik u kome pozivalac drži tekst menja se od poziva do poziva:</p>
        <ul><li><code>literal</code>: tekst u navodnicima, deo samog programa;</li>
        <li><code>deo</code>: isečak dužeg teksta, na primer reč iz reda <code>"rust,web"</code>;</li>
        <li><code>String</code>: tekst koji pozivalac poseduje, a posle poziva mu više ne treba.</li></ul>
        <p>Broji se koliko <b>novih tekstova</b> nastane, odnosno koliko puta se traži memorija i prepisuju znakovi.</p>`],
      ["Najmanji mogući broj", `
        <p>Čitanje ne traži nijedan nov tekst, ma u čemu znakovi stajali. Čuvanje traži jedan, ako tekst nije pozivaočev: literal i isečak ne mogu da se predaju, jer ih drži neko drugi. A <code>String</code> koji više nikome ne treba može samo da se preda, pa ni tada nema novog teksta.</p>`],
      ["Zašto o tome odlučuje potpis", `
        <p>Telo obe metode je po jedan red. Sve ostalo odlučuje tip parametra: on kaže šta pozivalac <i>mora</i> da ima pre nego što sme da pozove. Ako traži previše, pozivalac to mora prvo da napravi.</p>`],
    ],
    frames({ calls }) {
      const f = [{ at: -1, done: 0, made: [], say: `Pozivi, redom: ${code(calls.length)}. Drugi podatak kaže u čemu pozivalac drži tekst, a treći koji je to tekst.` }], seen = new Set();
      calls.forEach((c, i) => {
        const made = copiesUpTo("uloga", calls, i + 1), key = c.op === "ima" ? "ima" : c.form === "String" ? "daj" : "nov", first = !seen.has(key);
        seen.add(key);
        f.push({ at: i, done: i + 1, made, note: key === "nov" ? "potreban je jedan nov tekst" : "nov tekst nije potreban", say: key === "ima" ? `${code(`ima ${c.word}`)} samo poredi znakove. ${first ? `Svejedno je u čemu oni stoje, pa nov tekst ne treba.` : "Ni ovde ne treba nov tekst."}`
          : key === "daj" ? `${code(`dodaj ${c.word}`)}: tekst treba da ostane na spisku. ${first ? `Pozivalac ima svoj ${code("String")} koji mu više ne treba, pa može da ga <b>preda</b>.` : "I ovaj može da se preda."}`
          : `${code(`dodaj ${c.word}`)}: tekst treba da ostane na spisku, a ovaj ${c.form === "literal" ? "je deo programa" : "pripada dužem redu"}. ${first ? "Ne može da se preda, pa nov tekst mora da nastane." : "Opet mora da nastane nov."}` });
      });
      const n = calls.length, min = total("uloga", calls);
      f.push({ at: -1, done: n, end: true, cap: "najmanje moguće", made: copiesUpTo("uloga", calls, n), say: `Najmanji broj novih tekstova za ove pozive je ${code(min)}. Da li će se do njega stići, ne odlučuje telo metoda, nego <b>šta im potpis dozvoli</b> da prime.` });
      f.push({ at: -1, done: n, end: true, cap: "uz potpis &String", made: copiesUpTo("kopija", calls, n), answer: answerOf("uloga", calls), say: `Isti pozivi, uz potpis ${code("&String")} na obe metode: ${code(total("kopija", calls))}. ${total("kopija", calls) > min ? "Istaknuti su oni koji nikome ne trebaju. Odakle dolaze, pokazuje prvo rešenje." : "Ovaj put isto, jer pozivalac samo pita, i to sa svojim <code>String</code>-om."}` });
      return f;
    },
    draw: (f, input) => board(f, input, "uloga", (c) => (c.op === "ima" ? "has(…)" : "add(…)")),
  };

  // ---------- 1. &String ----------
  const byString = {
    id: "kopija", tab: "1. &String", name: "&String", file: "by_string", title: "Potpis traži String, pa ga pozivalac pravi", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Spisak drži <code>String</code>, pa i parametar postane <code>&amp;String</code>. Izgleda štedljivo, jer je pozajmica, ali pozivalac bez <code>String</code>-a mora prvo da ga napravi.",
    pro: "Radi bez kopije kad pozivalac već ima String i samo pita", con: "Za svaki drugi oblik teksta pozivalac pravi kopiju koju metoda samo pročita",
    article: [
      ["Zašto se ovako piše", `
        <p>Polje je <code>Vec&lt;String&gt;</code>, poređenje je sa <code>String</code>-om, i dok se probe pišu sa <code>String</code> promenljivama, sve se lepo prevodi. Pozajmica je tu, vlasništvo se ne uzima, pa deluje kao uredan Rust.</p>`],
      ["Šta potpis zaista traži", `
        <p><code>&amp;String</code> je adresa jednog <code>String</code>-a, dakle zaglavlja sa pokazivačem, dužinom i kapacitetom. Literal i isečak imaju znakove, ali to zaglavlje nemaju. Zato prevodilac odbija poziv:</p>
        <pre><code>error[E0308]: mismatched types
  tags.has("rust");
       --- ^^^^^^ expected \`&amp;String\`, found \`&amp;str\`</code></pre>
        <p>Pozivalac to popravi na jedini način koji mu je ostao: <code>tags.has(&amp;"rust".to_string())</code>. Nov tekst se napravi, uporedi i odmah baci.</p>`],
      ["Kod čuvanja je dvostruko", `
        <p>Metoda <code>add</code> dobija samo pogled, a tekst mora da zadrži, pa zove <code>clone</code>. Pozivalac je pre toga već napravio svoj. Za jedan literal na spisku nastanu dva teksta, a prvi služi samo da bi od njega nastao drugi.</p>`],
      ["Isto važi za &amp;Vec&lt;T&gt;", `
        <p>Funkcija <code>sum(v: &amp;Vec&lt;i32&gt;)</code> odbija <code>&amp;v[1..]</code> i niz na stack-u, opet sa E0308: <i>expected <code>&amp;Vec&lt;i32&gt;</code>, found <code>&amp;[i32]</code></i>. Da bi se sabrao deo niza, on mora da se prepiše.</p>`],
      ["Ko to primeti", `
        <p>Clippy, sam od sebe: <code>ptr_arg</code> javlja <i>writing <code>&amp;String</code> instead of <code>&amp;str</code> involves a new object where a slice will do</i>. Isto kaže i za <code>&amp;Vec</code>. U kodu na ovoj stranici upozorenje je isključeno da bi primer mogao da postoji.</p>`],
    ],
    frames({ calls }) {
      const f = [{ at: -1, done: 0, made: [], hl: ["pub fn has(&self, tag: &String) -> bool {"], say: `Obe metode traže ${code("&String")}. To nije „neki tekst“, nego adresa baš jednog ${code("String")}-a.` }], seen = new Set();
      calls.forEach((c, i) => {
        const before = copiesUpTo("kopija", calls, i), after = copiesUpTo("kopija", calls, i + 1), sig = c.op === "ima" ? "pub fn has(&self, tag: &String) -> bool {" : "pub fn add(&mut self, tag: &String) {";
        const first = !seen.has("arg");
        if (c.form !== "String") { seen.add("arg"); f.push({ at: i, done: i, phase: "arg", bad: true, arg: `&${c.form === "literal" ? `"${c.word}"` : "red[..]"}.to_string()`, made: [...before, { by: "poziv", need: false, word: c.word }], hl: [sig], say: first ? `${code(held(c))} je ${code("&str")}, pa poziv ne prolazi (E0308). Pozivalac dopiše ${code(".to_string()")}, i nastane nov tekst <b>samo da bi potpis bio zadovoljen</b>.` : `Opet nije ${code("String")}, pa opet nastaje nov tekst pre samog poziva.` }); }
        f.push({ at: i, done: i + 1, made: after, bad: c.op === "dodaj" && c.form === "String", arg: c.form === "String" ? "&ime" : `&${c.form === "literal" ? `"${c.word}"` : "red[..]"}.to_string()`, hl: [c.op === "ima" ? "self.list.iter().any(|t| t == tag)" : "self.list.push(tag.clone());"], say: c.op === "ima"
          ? `${code("has")} uporedi znakove i vrati ${code(listAfter(calls, i).includes(c.word))}.${c.form === "String" ? ` Pozivalac je već imao ${code("String")}, pa kopije nema.` : " Napravljeni tekst se odmah baca."}`
          : c.form === "String" ? `${code("add")} ima samo pogled, pa pravi kopiju. A pozivaocu taj tekst više i ne treba: mogao je da ga preda, ali potpis to ne ume da primi.` : `${code("add")} mora da zadrži tekst, a ima samo pogled na njega. Zato pravi <b>drugi</b> nov tekst od istog ${code(c.word)}.` });
      });
      const t = total("kopija", calls), min = total("uloga", calls);
      f.push({ at: -1, done: calls.length, end: true, answer: answerOf("kopija", calls), hl: ["pub struct Tags {"], say: `Novih tekstova: ${code(t)}, a dovoljno je ${code(min)}. ${t > min ? "Odgovori su tačni, a višak je nastao samo zbog dve reči u potpisu." : "Ovi pozivi slučajno odgovaraju potpisu."}` });
      return f;
    },
    draw: (f, input) => board(f, input, "kopija", (c) => (c.op === "ima" ? "has(tag: &String)" : "add(tag: &String)")),
  };

  // ---------- 2. &str ----------
  const byStr = {
    id: "pogled", tab: "2. &str svuda", name: "&str svuda", file: "by_str", title: "Metoda traži samo znakove", height: H,
    time: "O(n)", space: "O(n)",
    lead: "<code>&amp;str</code> je adresa prvog znaka i dužina. Literal to već jeste, isečak takođe, a <code>&amp;String</code> prevodilac sam pretvori.",
    pro: "Prima svaki oblik teksta bez kopije; najjednostavniji potpis, i pravi početni izbor", con: "Ako metoda tekst čuva, kopira ga i kad je pozivalac mogao da ga preda",
    article: [
      ["Zašto ovo prima sve", `
        <p>Isečak ne zavisi od toga ko poseduje znakove. Zato u isti parametar ulaze <code>"rust"</code>, <code>&amp;red[0..4]</code>, <code>&amp;ime</code> i pogled na <code>Arc&lt;str&gt;</code>. Doktest u <code>lib.rs</code> prevodi sva četiri poziva.</p>
        <p>Iz <code>&amp;String</code> u <code>&amp;str</code> prevodilac prelazi sam, jer <code>String</code> ima <code>Deref&lt;Target = str&gt;</code>. Obrnuto ne može: od znakova se zaglavlje sa kapacitetom ne može dobiti bez nove memorije.</p>`],
      ["Zašto je ovo početni izbor", `
        <ul><li>Pozivi koji su radili sa <code>&amp;String</code> rade i dalje, bez izmene.</li>
        <li>Funkcija nije generička: poruke o greškama su kratke, a prevedena je jednom.</li>
        <li>Može u trait koji se koristi kroz <code>dyn</code>.</li>
        <li>Potpis pošteno kaže „samo gledam“. Kad to nije tačno, vidi se po <code>to_string</code> u telu.</li></ul>
        <p>Dok ne postoji razlog za nešto drugo, piši <code>&amp;str</code>, a za nizove <code>&amp;[T]</code>.</p>`],
      ["Gde nije najbolje", `
        <p>Metoda <code>add</code> tekst čuva. Kad joj se da <code>&amp;ime</code>, ona ga prepiše, a original pozivalac odmah zatim baci. Pogled ne nosi podatak o tome da vlasniku tekst više ne treba, pa metoda to ne može ni da sazna.</p>`],
      ["Kada pogled izgubi nešto važno", `
        <p>Ako se čuva deljen tekst, <code>&amp;str</code> je pogrešan i kad se čita iz <code>Arc&lt;str&gt;</code>: od pogleda može da nastane samo nov tekst, dok bi <code>Arc::clone</code> samo povećao brojač. Test <code>str_loses_the_owner</code> broji oba slučaja: jedan nov tekst prema nijednom.</p>`],
    ],
    frames({ calls }) {
      const f = [{ at: -1, done: 0, made: [], hl: ["pub fn has(&self, tag: &str) -> bool {"], say: `Obe metode sada traže ${code("&str")}: adresu i dužinu. To ima svaki tekst, ma ko ga posedovao.` }], seen = new Set();
      calls.forEach((c, i) => {
        const key = c.op + (c.op === "dodaj" ? c.form === "String" : c.form), first = !seen.has(key);
        seen.add(key);
        f.push({ at: i, done: i + 1, arg: c.form === "String" ? "&ime" : held(c), bad: c.op === "dodaj" && c.form === "String", hl: [c.op === "ima" ? "self.list.iter().any(|t| t == tag)" : "self.list.push(tag.to_string());"], say: c.op === "ima"
          ? `${first ? (c.form === "literal" ? "Literal je već <code>&str</code>, pa ulazi takav kakav je." : c.form === "deo" ? "Isečak je već <code>&str</code>: adresa u sredini dužeg reda." : `Od ${code("&ime")} prevodilac sam napravi ${code("&str")}.`) : "Opet ulazi bez kopije."} Odgovor je ${code(listAfter(calls, i).includes(c.word))}, a novog teksta nema.`
          : c.form === "String" ? `${first ? `Metoda dobija pogled i pravi kopiju, a pozivaočev tekst posle toga nikome ne treba. <b>Ovaj tekst je suvišan.</b>` : "Opet kopija teksta koji je mogao da se preda."}`
          : `${first ? `Tekst mora da ostane na spisku, pa metoda pravi svoj. Pozivalac pre toga nije morao ništa da napravi.` : "Jedan nov tekst, onaj koji ostaje na spisku."}` });
      });
      const t = total("pogled", calls), min = total("uloga", calls);
      f.push({ at: -1, done: calls.length, end: true, answer: answerOf("pogled", calls), hl: ["pub struct Tags {"], say: `Novih tekstova: ${code(t)}, a sa ${code("&String")} ih je bilo ${code(total("kopija", calls))}. ${t > min ? `Do najmanjeg broja, ${code(min)}, nedostaje samo slučaj u kome pozivalac tekst može da preda.` : "To je i najmanji mogući broj: ovde niko nije predavao svoj tekst."}` });
      return f;
    },
    draw: (f, input) => board(f, input, "pogled", (c) => (c.op === "ima" ? "has(tag: &str)" : "add(tag: &str)")),
  };

  // ---------- 3. po ulozi ----------
  const byRole = {
    id: "uloga", tab: "3. Po ulozi", name: "&str za čitanje, Into za čuvanje", file: "by_role", title: "Ko čita traži pogled, ko čuva traži vlasništvo", height: H, best: true,
    time: "O(n)", space: "O(n)",
    lead: "<code>has</code> ostaje na <code>&amp;str</code>. <code>add</code> tekst zadržava, pa ga i traži u vlasništvo: <code>impl Into&lt;String&gt;</code> primi gotov <code>String</code> bez kopije, a od ostalog ga napravi.",
    pro: "Najmanji mogući broj novih tekstova, a pozivalac ne piše to_string", con: "Kopija se ne vidi na mestu poziva; generički potpis daje nejasnije greške i ne može iza dyn",
    article: [
      ["Pravilo", `
        <p>Pitanje nije koji je tip „najopštiji“, nego <b>šta funkcija radi sa vrednošću</b>. Ako je samo pročita, dovoljan je pogled. Ako je zadrži, treba joj vlasništvo, i to treba da piše u potpisu. Tada pozivalac bira da li daje svoj <code>String</code> ili pravi nov.</p>`],
      ["Šta radi impl Into&lt;String&gt;", `
        <p>Parametar prima svaki tip od koga može da nastane <code>String</code>. Za sam <code>String</code> je <code>into()</code> premeštanje: zaglavlje se prenese, znakovi ostaju gde jesu. Za <code>&amp;str</code> je isto što i <code>to_string</code>. Test <code>copies_per_call</code> broji zahteve za memoriju i potvrđuje oba broja, 0 i 1.</p>`],
      ["Pošteno: običan String je skoro uvek dovoljan", `
        <p>Potpis <code>add(tag: String)</code> ima <b>isti</b> broj kopija; to proverava test <code>plain_string_costs_the_same</code>. Razlika je samo u tome ko piše <code>.to_string()</code>. Sa <code>String</code> kopija se vidi tamo gde se poziva, a sa <code>impl Into</code> je sakrivena u metodi.</p>
        <p>Zato <code>impl Into</code> uzmi za konstruktore i metode koje se često zovu sa literalima, a za ostalo <code>String</code>. U ovom primeru oznake uglavnom stižu kao literali i isečci.</p>`],
      ["Kada je impl Into suvišan ili štetan", `
        <ul><li><b>Funkcija samo čita.</b> Tada <code>into()</code> od pogleda pravi tekst koji se odmah baci, a poziv <code>is_long(&amp;ime)</code> izgleda kao pozajmica. Vidi „Dublje“.</li>
        <li><b>Tip ne može da se pogodi.</b> <code>tags.add("rust".into())</code> daje E0283, <i>type annotations needed</i>. Isto je sa <code>None</code> kad je parametar <code>Option&lt;impl Into&lt;String&gt;&gt;</code>.</li>
        <li><b>Nema automatskog pretvaranja.</b> U petlji <code>for tag in ["rust", "web"].iter()</code> promenljiva je <code>&amp;&amp;str</code>. <code>has(tag)</code> prolazi, a <code>add(tag)</code> ne: <i>the trait <code>From&lt;&amp;&amp;str&gt;</code> is not implemented for <code>String</code></i> (E0277).</li>
        <li><b>Više posla za prevodilac.</b> Za svaki tip argumenta nastaje posebna kopija metode. Metoda od jednog reda to ne oseti; dugačku podeli na tanak omotač i običnu funkciju, kao na stranici <a href="../dispatch/index.html">Enum, dyn or generics</a>.</li>
        <li><b>Trait iza <code>dyn</code>.</b> Metoda sa <code>impl Into</code> parametrom to sprečava (E0038).</li></ul>`],
      ["AsRef&lt;Path&gt; za putanje", `
        <p>Putanja je poseban slučaj: ljudi je drže kao <code>&amp;str</code>, <code>String</code>, <code>&amp;Path</code> i <code>PathBuf</code>, a nijedan pogled ne pokriva sve bez pretvaranja. <code>impl AsRef&lt;Path&gt;</code> prima svih četiri, i za razliku od <code>Into</code> samo <b>pozajmljuje</b>. Zato <code>std::fs::read_to_string("a.toml")</code> radi bez ikakvog ukrasa.</p>
        <p>Za običan tekst <code>impl AsRef&lt;str&gt;</code> obično ne donosi ništa preko <code>&amp;str</code>, osim kad se prima niz: <code>&amp;[impl AsRef&lt;str&gt;]</code> prihvata i <code>&amp;[String]</code> i <code>&amp;[&amp;str]</code>, a <code>&amp;[&amp;str]</code> samo ovo drugo.</p>`],
      ["Zamka: predato je predato", `
        <p>Posle <code>tags.add(ime)</code> promenljiva <code>ime</code> više ne važi (E0382). To nije mana, nego razlog zašto kopije nema. Kome tekst i dalje treba, piše <code>tags.add(&amp;ime)</code> i svesno plaća kopiju.</p>`],
    ],
    frames({ calls }) {
      const f = [{ at: -1, done: 0, made: [], hl: ["pub fn add(&mut self, tag: impl Into<String>) {"], say: `${code("has")} čita, pa traži ${code("&str")}. ${code("add")} čuva, pa traži nešto od čega može da nastane ${code("String")}.` }], seen = new Set();
      calls.forEach((c, i) => {
        const key = c.op === "ima" ? "ima" : c.form === "String" ? "daj" : "nov", first = !seen.has(key);
        seen.add(key);
        f.push({ at: i, done: i + 1, arg: c.op === "ima" && c.form === "String" ? "&ime" : held(c), note: key === "daj" ? "premešteno, bez kopije" : key === "nov" ? "into() pravi nov tekst" : "samo pogled", hl: [c.op === "ima" ? "pub fn has(&self, tag: &str) -> bool {" : "self.list.push(tag.into());"], say: key === "ima"
          ? `Isto kao u prethodnom rešenju: pogled na ${code(c.word)}, odgovor ${code(listAfter(calls, i).includes(c.word))}${first ? ", bez novog teksta. Za čitanje se ništa nije ni moglo popraviti." : "."}`
          : key === "daj" ? `${first ? `Pozivalac piše ${code("add(ime)")}, bez ${code("&")}. ${code("into()")} od ${code("String")}-a vraća isti taj ${code("String")}: preseli se samo zaglavlje, a znakovi se ne prepisuju.` : "I ovaj tekst je samo predat."}`
          : `${first ? `${code("into()")} od ${code("&str")} pravi nov ${code("String")}. To je onaj jedan koji ostaje na spisku, i bez njega ne može.` : "Opet jedan nov tekst, jer ovaj nije pozivaočev."}` });
      });
      const t = total("uloga", calls);
      f.push({ at: -1, done: calls.length, end: true, answer: answerOf("uloga", calls), hl: ["pub struct Tags {"], say: `Novih tekstova: ${code(t)}. Sa ${code("&String")} ih je bilo ${code(total("kopija", calls))}, a sa ${code("&str")} svuda ${code(total("pogled", calls))}. Spisak i odgovori su isti.` });
      return f;
    },
    draw: (f, input) => board(f, input, "uloga", (c) => (c.op === "ima" ? "has(tag: &str)" : "add(impl Into<String>)")),
  };

  const compare = {
    verdictTitle: "Izabrano: potpis prati ulogu",
    verdict: () => `<p><code>&amp;String</code> otpada: svaki pozivalac bez <code>String</code>-a pravi tekst koji metoda samo pogleda. <code>&amp;str</code> svuda je skoro uvek dobro i od njega se počinje. Izabrano rešenje menja samo metodu koja tekst čuva, i time dobija i poslednju kopiju nazad.</p>
      <ul><li><b>Gde izabrano gubi:</b> od običnog <code>add(tag: String)</code> nije štedljivije ni za jedan tekst, a potpis je generički. Ko voli da se kopija vidi na mestu poziva, neka uzme <code>String</code>.</li>
      <li><b>I gde još:</b> u petlji nad <code>&amp;&amp;str</code>, u traitu iza <code>dyn</code> i kod poziva sa <code>.into()</code> daje greške kojih sa <code>&amp;str</code> nema.</li>
      <li><b>Kad ne znaš šta da izabereš:</b> <code>&amp;str</code> i <code>&amp;[T]</code>.</li>
      <li><b>Brzina nije merena.</b> Umesto toga su u testu prebrojani zahtevi za memoriju. Koliko kopije koštaju na dužem spisku, izmereno je na stranici <a href="../borrow_not_clone/index.html">Borrow instead of clone</a>.</li></ul>`,
    article: [
      ["Novih tekstova po pozivu", `
        <table><thead><tr><th>poziv</th><th>&amp;String</th><th>&amp;str svuda</th><th>po ulozi</th></tr></thead><tbody>
        <tr><td>ima, literal ili deo</td><td>1</td><td>0</td><td>0</td></tr>
        <tr><td>ima, String</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>dodaj, literal ili deo</td><td>2</td><td>1</td><td>1</td></tr>
        <tr><td>dodaj, String koji više ne treba</td><td>1</td><td>1</td><td>0</td></tr></tbody></table>
        <p>Svaki broj proverava test <code>copies_per_call</code>, uz alokator koji broji zahteve. Mesto u samom <code>Vec</code>-u je rezervisano unapred i ne ulazi u račun.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>&amp;String</th><th>&amp;str svuda</th><th>po ulozi</th></tr></thead><tbody>
        <tr><td>oznake se čitaju iz reda <code>"rust,web"</code></td><td><code>to_string</code> za svaki deo</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>pozivalac pređe na <code>Arc&lt;str&gt;</code></td><td><code>to_string</code> svuda</td><td>ništa</td><td><code>has</code> ništa; <code>add</code> traži <code>&amp;*tekst</code></td></tr>
        <tr><td><code>Tags</code> postaje trait iza <code>dyn</code></td><td>može</td><td>može</td><td><code>add</code> mora na <code>String</code> ili <code>&amp;str</code></td></tr>
        <tr><td>spisak počne da čuva <code>Arc&lt;str&gt;</code></td><td>menja se telo</td><td>menja se telo</td><td>menja se potpis: <code>impl Into&lt;Arc&lt;str&gt;&gt;</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><code>String::push_str(&amp;str)</code> i <code>Vec::extend_from_slice(&amp;[T])</code> samo čitaju, pa traže isečak.</li>
        <li><code>Vec::push(T)</code> čuva, pa traži vlasništvo.</li>
        <li><code>File::open</code> i <code>fs::read_to_string</code> primaju <code>AsRef&lt;Path&gt;</code>.</li>
        <li><code>HashMap&lt;String, V&gt;::get</code> prima i <code>&amp;str</code>, preko traita <code>Borrow</code>. Zato <code>map.get("rust")</code> ne traži <code>to_string</code>; i to je provereno testom.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>impl Into&lt;String&gt;</code> i za čitanje.</b> Nije četvrto rešenje nego greška, i nacrtana je u tabu „Dublje“.</li>
        <li><b><code>Cow&lt;str&gt;</code> kao parametar.</b> Ima smisla kad funkcija tek u toku rada sazna da li tekst treba da menja; vidi <a href="../cow/index.html">Cow</a>.</li>
        <li><b><code>ToString</code> kao granica.</b> <code>impl ToString</code> prima i brojeve, ali i <code>String</code> dobija kroz <code>&amp;self</code>, pa ga uvek kopira.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  // Šta ulazi u koji parametar; svako polje ima test ili doktest u src/lib.rs.
  const ROWS = ['"rust"', "&ime", "&red[..4]", "&&str", "&Arc<str>"];
  const COLS = [["&String", ["ne", "da", "ne", "ne", "ne"]], ["&str", ["da", "da", "da", "da", "da"]], ["AsRef<str>", ["da", "da", "da", "da", "da"]], ["Into<String>", ["kopija", "kopija", "kopija", "ne", "ne"]]];
  const accepts = {
    label: "Šta ulazi u koji parametar", height: 268,
    frames: () => [
      { n: 1, say: "Levo je pet načina da se pokaže isti tekst. <code>&amp;String</code> prima samo jedan od njih; za ostale pozivalac pravi kopiju." },
      { n: 2, say: "<code>&amp;str</code> prima svih pet. Prevodilac sam skida suvišne slojeve, jer tačno zna koji tip treba da dobije." },
      { n: 3, say: "<code>impl AsRef&lt;str&gt;</code> takođe prima svih pet, ali generički. Za jedan tekst je to isto, uz složeniji potpis." },
      { n: 4, say: "<code>impl Into&lt;String&gt;</code> tri prima uz kopiju, a dva uopšte ne prima. Šire je samo na prvi pogled: njegova prednost je u predatom <code>String</code>-u, a ne u pogledima." },
    ],
    draw(f) {
      const m = [label("a", 16, 28, "argument")];
      ROWS.forEach((r, i) => m.push(mark.cell(`r${i}`, 16, 44 + i * 42, 150, 34, r, { size: 14, state: "idle" })));
      COLS.slice(0, f.n).forEach(([t, v], c) => { m.push(mark.text(`h${c}`, 190 + c * 140 + 63, 28, t, { anchor: "middle", size: 14, cls: "strong" })); v.forEach((x, i) => m.push(mark.cell(`c${c}_${i}`, 190 + c * 140, 44 + i * 42, 126, 34, x, { size: 14, state: x === "da" ? (c === f.n - 1 ? "found" : "seen") : x === "ne" ? "ghost" : "compare" }))); });
      return m;
    },
  };
  const hidden = {
    label: "Kopija koja se ne vidi na mestu poziva", height: 236,
    frames: () => [
      { at: 0, say: "Funkcija samo proverava dužinu, ali je neko u potpis stavio <code>impl Into&lt;String&gt;</code>, „da prima sve“. Poziv izgleda kao obična pozajmica." },
      { at: 1, say: "<code>&amp;String</code> zadovoljava <code>Into&lt;String&gt;</code>, i to tako što se <b>kopira</b>. Nema upozorenja, a znak <code>&amp;</code> navodi na pogrešan zaključak." },
      { at: 2, say: "Pročitana je dužina, i kopija se baca. Test <code>into_for_reading_hides_a_copy</code> broji: 1 nov tekst." },
      { at: 3, say: "Sa <code>&amp;str</code> poziv je do slova isti, a novih tekstova je 0. Za čitanje je pogled bolji u svemu." },
    ],
    draw(f) {
      const ok = f.at === 3, A = { x: 16, y: 40, w: 200, h: 56 }, B = { x: 300, y: 40, w: 270, h: 56 }, C = { x: 300, y: 150, w: 270, h: 56 };
      return [label("a", 16, 28, "pozivalac"), label("b", 300, 28, "funkcija"), ...box("a1", A, "is_long(&ime)", { state: "active" }), ...box("b1", B, ok ? "text: &str" : "text: impl Into<String>", { lines: ["text.len() > 3"], state: ok ? "found" : f.at === 0 ? "active" : "seen" }), ...wire("w", A, B, { state: "active" }),
        ...(f.at === 1 || f.at === 2 ? [...box("c", C, "nov tekst: rust", { lines: [f.at === 1 ? "text.into()" : "pročitan i bačen"], state: f.at === 1 ? "compare" : "dim" }), ...wire("w2", B, C, { state: "compare" })] : []),
        mark.text("n", 600, 184, `novih: ${f.at === 1 || f.at === 2 ? 1 : 0}`, { size: 16, cls: "strong" })];
    },
  };
  const STEPS = [["samo čita", "&str, &[T]", "pogled je dovoljan, ma ko bio vlasnik"], ["čita putanju", "impl AsRef<Path>", "četiri tipa za isto, a samo pozajmljuje"], ["čuva", "String ili impl Into<String>", "predat tekst se ne kopira"], ["čuva deljeno", "Arc<str>", "clone samo poveća brojač"], ["menja na mestu", "&mut String", "jedino on ume da dopiše znak"]];
  const choose = {
    label: "Šta funkcija radi sa vrednošću, to i traži", height: 262,
    frames: () => [
      { n: 1, say: "Većina funkcija samo čita. Tu je odgovor uvek isti, i ne treba dalje razmišljati." },
      { n: 2, say: "Putanje su izuzetak: pogled na jedan tip ne pokriva ostale, pa se koristi trait. I dalje je to čitanje." },
      { n: 3, say: "Ako vrednost ostaje posle poziva, traži vlasništvo. <code>String</code> kad hoćeš da se kopija vidi, <code>impl Into</code> kad se često zove sa literalima." },
      { n: 4, say: "Ako je tekst zajednički za više vlasnika, reci to potpisom. Kroz <code>&amp;str</code> bi se ta osobina izgubila." },
      { n: 5, say: "Jedini slučaj kad u potpisu treba baš <code>String</code> iza pozajmice: funkcija menja njegovu dužinu. Tada je to <code>&amp;mut String</code>, a ne <code>&amp;String</code>." },
    ],
    draw(f) {
      const m = [];
      STEPS.slice(0, f.n).forEach(([a, b, c], i) => { const y = 12 + i * 48, s = i === f.n - 1 ? "active" : "seen"; m.push(mark.cell(`a${i}`, 16, y, 150, 38, a, { size: 14, state: s }), mark.link(`l${i}`, 169, y + 19, 189, y + 19, { arrow: true, state: s === "active" ? "active" : "idle" }), mark.cell(`b${i}`, 193, y, 258, 38, b, { size: 13, state: s }), mark.text(`c${i}`, 464, y + 24, c, { size: 12 })); });
      return m;
    },
  };

  LC.start({
    title: "Flexible parameters", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Potpis &String tera pozivaoca na kopiju; &str prima svaki tekst, a impl Into<String> ide samo tamo gde se vrednost čuva.",
    input: {
      fields: [{ id: "calls", label: "pozivi", size: 66 }],
      presets: [
        { label: "Sva tri oblika", values: { calls: "dodaj literal rust, ima deo rust, dodaj String web, ima literal api" } },
        { label: "Samo čitanje", values: { calls: "ima literal rust, ima deo web, ima String api" } },
        { label: "Predati tekstovi", values: { calls: "dodaj String rust, dodaj String web, ima String web" } },
        { label: "Najviše kopija", values: { calls: "dodaj literal rust, dodaj deo web, dodaj literal api, dodaj deo test, dodaj literal cli" } },
        { label: "&String kad odgovara", values: { calls: "ima String rust, ima String web" } },
      ],
      parse({ calls }) {
        const list = calls.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const [op, form, word, ...rest] = t.split(/\s+/);
          if (!["ima", "dodaj"].includes(op) || !(form in FORMS) || !/^[a-z]{1,6}$/.test(word ?? "") || rest.length) throw new Error(`„${t}“ nije poziv. Oblik je: ima ili dodaj, pa literal, deo ili String, pa reč do šest slova a–z.`);
          return { op, form, word };
        });
        if (list.length < 1 || list.length > 5) throw new Error("Za prikaz od jednog do pet poziva.");
        return { calls: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { calls: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => ({ op: pick(["ima", "dodaj"]), form: pick(["literal", "deo", "String"]), word: pick(["rust", "web", "api", "baza", "test", "cli"]) })) };
      },
      // Tabela brojeva je prepisana iz testa copies_per_call, nezavisno od scena.
      valid({ calls }, answer, scene) {
        const COST = { kopija: { ima: [1, 1, 0], dodaj: [2, 2, 1] }, pogled: { ima: [0, 0, 0], dodaj: [1, 1, 1] }, uloga: { ima: [0, 0, 0], dodaj: [1, 1, 0] } }[scene.id === "zadatak" ? "uloga" : scene.id];
        const list = [];
        let found = 0, n = 0;
        for (const { op, form, word } of calls) {
          n += COST[op][["literal", "deo", "String"].indexOf(form)];
          if (op === "dodaj") list.push(word); else if (list.includes(word)) found++;
        }
        return answer === `oznake: ${list.length ? list.join(", ") : "nema"}; nađeno: ${found}; novih tekstova: ${n}`;
      },
    },
    scenes: [task, byString, byStr, byRole],
    compare,
    deep: {
      title: "Flexible parameters, dublje",
      figures: { "Struktura": accepts, "Rešenje": hidden, "Kako se primenjuje": choose },
      article: [
        ["Problem", `
          <p>Potpis funkcije je zahtev prema svakom budućem pozivaocu. Kad traži više nego što telu treba, razliku plaća pozivalac, na svakom mestu poziva i svaki put. Autor funkcije to ne vidi: kod njega se sve prevodi i radi.</p>`],
        ["Rešenje", `
          <p>Traži najmanje što telu treba. Za čitanje je to pogled na znakove ili elemente. Za čuvanje je to vlasništvo, ali tako da ga onaj ko ga ima može samo predati.</p>
          <p>Suprotna greška je tražiti „bilo šta“. Slika prikazuje funkciju koja prima sve, a zbog toga pravi kopiju tamo gde je niko ne očekuje.</p>`],
        ["Analogija", `
          <p>Čitaonica koja za uvid u jednu stranu traži celu knjigu u tvrdom povezu. Ko ima fotokopiju, mora prvo da je ukoriči, da bi je službenik otvorio i vratio. Biblioteka koja knjige <i>otkupljuje</i> s pravom traži celu knjigu, i tada je bolje dati svoju nego praviti drugu.</p>`],
        ["Struktura", `
          <ul><li><b>Pogled</b> <code>&amp;str</code>, <code>&amp;[T]</code>: adresa i dužina, bez podatka o vlasniku.</li>
          <li><b><code>AsRef&lt;T&gt;</code></b>: „umem da ti pokažem <code>&amp;T</code>“. Pozajmljuje, i ne bi trebalo da bude skupo.</li>
          <li><b><code>Into&lt;T&gt;</code></b>: „umem da postanem <code>T</code>“. Troši vrednost, i sme da traži memoriju.</li>
          <li><b>Vlasnik</b> <code>String</code>, <code>Vec&lt;T&gt;</code>: ko ga primi, taj ga i oslobađa.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>U pozivima se ponavlja <code>&amp;x.to_string()</code> ili <code>&amp;v[1..].to_vec()</code>.</li>
          <li>Clippy javlja <code>ptr_arg</code>.</li>
          <li>Telo počinje sa <code>clone</code> ili <code>to_string</code> nad parametrom: funkcija čuva, a potpis to krije.</li></ul>
          <p>Ne primenjuje se na privatnu funkciju sa jednim pozivom: tu je najjednostavniji tip koji prolazi sasvim dobar, i nema koga da ograniči.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Svaki <code>&amp;String</code> zameni sa <code>&amp;str</code>, svaki <code>&amp;Vec&lt;T&gt;</code> sa <code>&amp;[T]</code>, a <code>&amp;PathBuf</code> sa <code>&amp;Path</code>. Obični pozivi ostaju isti.</li>
          <li>Kod pozivalaca obriši <code>to_string</code> koji više ne treba.</li>
          <li>Potraži funkcije koje parametar odmah kopiraju. Njima promeni potpis u <code>String</code>.</li>
          <li>Tek ako se ta funkcija često zove sa literalima, pređi na <code>impl Into&lt;String&gt;</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pozivalac daje ono što ima; pretvaranje nije na njemu.</li>
          <li><b>Za:</b> iz potpisa se vidi da li vrednost ostaje kod funkcije.</li>
          <li><b>Protiv:</b> pogled u strukturi traži životni vek. Zato struktura obično poseduje, a funkcije gledaju.</li>
          <li><b>Protiv:</b> generički parametri su zarazni: što ih je više, to češće prevodilac traži da mu se tip napiše.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a> odgovara na pitanje <i>da li</i> funkcija treba da uzme vrednost ili da je pozajmi. Ova stranica kreće odatle: pozajmica je već izabrana, a pitanje je pozajmica <i>čega</i>.</li>
          <li><a href="../cow/index.html"><b>Cow</b></a> rešava suprotnu stranu, povratnu vrednost: funkcija nekad vraća pogled, a nekad nov tekst.</li>
          <li><a href="../dispatch/index.html"><b>Enum, dyn or generics</b></a>: šta generički potpis znači za prevedeni program, i tanak omotač koji to ublaži.</li>
          <li><a href="../../memory/string_slices/index.html"><b>String slices</b></a>: kako <code>String</code> i <code>&amp;str</code> stoje u memoriji.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a>: fleksibilan parametar prima sve što liči na tekst. Kad to <i>nije</i> poželjno, potreban je poseban tip.</li><li><a href="../io_traits/index.html"><b>Read and Write instead of File</b></a>: isto otvaranje parametra, za ulaz i izlaz.</li><li><a href="../into_iterator/index.html"><b>IntoIterator for your own type</b></a>: kako sopstveni tip postane nešto što takva funkcija prima.</li><li><a href="../owned_struct/index.html"><b>Owned struct instead of a lifetime parameter</b></a>: ista podela za polja: parametar pozajmljuje, struktura poseduje.</li><li><a href="../conversion_names/index.html"><b>as_, to_ and into_ conversions</b></a>: ista podela na gledanje i predaju, ali u imenima metoda koje tip nudi.</li><li><a href="../closure_bounds/index.html"><b>Least demanding closure bound</b></a>: isto pravilo za zatvorenja: traži najblaži uslov koji telu dopušta da radi.</li><li><a href="../path_not_string/index.html"><b>Path instead of String</b></a>: šta <code>Path</code> ume a tekst ne ume, i zašto <code>join</code> može da zameni ceo folder.</li><li><a href="../../memory/register_arguments/index.html"><b>Arguments in registers</b></a>: kako <code>&amp;str</code>, <code>u32</code> i struktura stvarno stignu u funkciju.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/convert/trait.AsRef.html" target="_blank" rel="noopener">std::convert::AsRef</a>, <a href="https://doc.rust-lang.org/std/convert/trait.Into.html" target="_blank" rel="noopener">std::convert::Into</a>, poglavlje <a href="https://doc.rust-lang.org/book/ch04-03-slices.html" target="_blank" rel="noopener">The Slice Type</a>, smernica <a href="https://rust-lang.github.io/api-guidelines/flexibility.html#c-caller-control" target="_blank" rel="noopener">C-CALLER-CONTROL</a> i Clippy <a href="https://rust-lang.github.io/rust-clippy/master/index.html#ptr_arg" target="_blank" rel="noopener">ptr_arg</a>.</p>`],
      ],
    },
  });
})();
