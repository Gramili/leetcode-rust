// Encode and Decode Strings: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const texts = (n) => `${n} ${plural(n, "tekst", "teksta", "tekstova")}`;
  const textsOf = (n) => (n === 1 ? "jednog teksta" : texts(n));
  const returned = (n) => `${plural(n, "Vraćen je", "Vraćena su", "Vraćeno je")} ${texts(n)}`;
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const byteWord = (n) => `${n} ${plural(n, "bajt", "bajta", "bajtova")}`;
  const MAX_TEXTS = 5, MAX_CHARS = 12, FOREIGN = "\u0100";

  // ---------- račun ----------
  /** Dužina u bajtovima, kao len() u Rustu: znak od koda 128 naviše ovde uvek zauzima dva. */
  const bytes = (s) => [...s].reduce((n, c) => n + (c.codePointAt(0) < 128 ? 1 : 2), 0);
  const quoted = (s) => code(`"${s}"`);
  const visible = (c) => (c === " " ? "␣" : c);
  /** Poruka kao niz znakova; `of` je redni broj teksta kome znak pripada, a `mark` znači da ga je dodao encode. */
  const letters = (s, of) => [...s].map((c) => ({ c, of }));
  const marks = (s, of) => [...s].map((c) => ({ c, of, mark: true }));
  const foreignMessage = (strs) => strs.flatMap((s, i) => [...(i ? marks(FOREIGN, i) : []), ...letters(s, i)]);
  const escapedMessage = (strs) => strs.flatMap((s, i) => [...[...s].flatMap((c) => (c === "/" ? [{ c, of: i, mark: true }, { c, of: i }] : [{ c, of: i }])), ...marks("/;", i)]);
  const lengthMessage = (strs) => strs.flatMap((s, i) => [...marks(`${bytes(s)}#`, i), ...letters(s, i)]);
  const plain = (tokens) => tokens.map((t) => t.c).join("");
  const upto = (tokens, k) => tokens.filter((t) => t.of < k).length;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => (t ? [mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size })] : []);
  const boxWidth = (s) => (s.length + 2) * 10.2 + 14;
  /** Red tekstova pod navodnicima, sleva. */
  function boxes(key, y, name, strs, look) {
    let x = 24;
    const out = [label(key + "_", 24, y - 10, name)];
    strs.forEach((s, i) => { const w = boxWidth(s); out.push(mark.cell(key + i, x, y, w, 34, `"${[...s].map(visible).join("")}"`, { size: 17, state: look(i) })); x += w + 8; });
    if (!strs.length) out.push(label(key + "e", 24, y + 22, "još ništa"));
    return out;
  }
  /** Poruka znak po znak; mesta su stalna i dok poruka raste. */
  function message(y, name, tokens, shown, look) {
    const n = tokens.length, step = Math.min(30, 712 / Math.max(1, n));
    return [label("m_", 24, y - 10, name), ...tokens.slice(0, shown).map((t, i) => mark.cell("m" + i, 24 + i * step, y, step - 3, 36, visible(t.c), { size: 16, state: look(t, i) })), ...(shown ? [] : [label("me", 24, y + 23, n ? "još ništa" : "prazan tekst")])];
  }
  /**
   * Cela slika. f.sent: koliko tekstova je u poruci; f.at: tekst koji se upravo upisuje; f.read: dokle je decode stigao;
   * f.now: [od, do, stanje] deo poruke koji se gleda; f.out: vraćeni tekstovi; f.text: onaj koji se još sastavlja.
   */
  function board(f, strs, tokens) {
    const shown = upto(tokens, f.sent), back = [...(f.out ?? []), ...(f.text != null ? [f.text] : [])];
    const look = (t, i) => {
      const now = (f.now ?? []).find(([a, b]) => i >= a && i < b);
      return now ? now[2] : f.done ? "seen" : i < (f.read ?? 0) ? "dim" : f.at === t.of && !t.mark ? "active" : t.mark ? "compare" : "idle";
    };
    return [...boxes("s", 40, "strs: ulaz za encode", strs, (i) => (f.done ? "seen" : i === f.at ? "active" : i < f.sent ? "seen" : "idle")),
      ...message(128, "poruka: jedan String", tokens, shown, look),
      ...boxes("d", 222, "odgovor koji vraća decode", back, (i) => (f.done ? "found" : i === back.length - 1 ? (f.text != null ? "ghost" : f.fresh ? "found" : "seen") : "seen")),
      ...center("c", 300, f.note)];
  }

  // ---------- 0. zadatak ----------
  /** Razdvajač koji pravi štetu: znak koji se u nekom tekstu javlja, najradije taraba. */
  const badSeparator = (strs) => { const all = strs.join(""); return all.includes("#") ? "#" : all[0] ?? "#"; };
  const naive = (strs, sep) => strs.flatMap((s, i) => [...(i ? marks(sep, i) : []), ...letters(s, i)]);
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gde je granica između dva teksta", height: 320,
    lead: "Treba napisati par funkcija: <code>encode</code> od spiska tekstova pravi <b>jedan</b> tekst, a <code>decode</code> iz njega vraća isti spisak. Unutar tekstova sme da bude bilo koji znak.",
    frames({ strs }) {
      const f = [], n = strs.length, sep = badSeparator(strs), cut = plain(naive(strs, sep)).split(sep), broken = JSON.stringify(cut) !== JSON.stringify(strs);
      f.push({ mode: "none", say: `Na jednom računaru je spisak od ${textsOf(n)}. Preko mreže sme da ode samo jedan ${code("String")}, a na drugom kraju mora da se dobije <b>isti</b> spisak: isti broj tekstova, isti redosled, i svaki prazan na svom mestu.` });
      f.push({ mode: "glued", say: `Prvi pokušaj: samo ih nadoveži. Sva slova su stigla, ali granica nema. Ne vidi se ni da je tekstova bilo ${n}${strs.includes("") ? ", a prazan tekst je nestao bez traga" : ""}. Poruka mora da nosi i <b>podatak gde koji tekst prestaje</b>.` });
      f.push({ mode: "naive", say: `Drugi pokušaj: razdvajač ${code(sep)} između njih. ${broken ? `Decode seče na svakom takvom znaku i dobije ${texts(cut.length)} umesto ${n}. Znak koji pripada tekstu izgleda isto kao onaj koji je dodat.` : "Ovde slučajno uspeva, jer se taj znak ni u jednom tekstu ne javlja. Prvi tekst koji ga sadrži sve kvari."}` });
      f.push({ mode: "ways", say: "Zato je pitanje: kako da oznaka granice ne može da se pomeša sa sadržajem? Tri odgovora, a svaki je jedno rešenje: znak koji u tekstovima <b>ne sme</b> da postoji, običan znak uz dogovor kako se piše kad je <b>deo teksta</b>, ili <b>dužina unapred</b>, pa se sadržaj uopšte ne pregleda." });
      f.push({ mode: "done", answer: strs, say: `Kad je oznaka nedvosmislena, decode vrati tačno ono što je encode dobio: ${texts(n)}. Kako poruka izgleda, zadatak ne propisuje. Proverava se samo da li se posle oba koraka dobije početni spisak.` });
      return f;
    },
    draw(f, { strs }) {
      const sep = badSeparator(strs), start = boxes("s", 40, "strs", strs, () => "idle");
      if (f.mode === "none") return [...start, ...center("c", 160, "?", 30), label("q", W / 2, 200, "jedan String, bez dogovora kako izgleda", { anchor: "middle" })];
      if (f.mode === "ways") return [...start, ...[["zabranjen znak", `tekst ${FOREIGN} tekst`], ["izuzetak", "tekst /; tekst /;"], ["dužina ispred", "5# tekst 5# tekst"]].flatMap(([t, x], i) => [label("w" + i, 60, 134 + i * 60, `${i + 1}. ${t}`, { size: 16 }), mark.cell("x" + i, 300, 112 + i * 60, 260, 36, x, { size: 17, state: "compare" })])];
      if (f.mode === "done") return [...start, ...center("c", 150, "encode, pa decode"), ...boxes("d", 222, "odgovor", strs, () => "found")];
      const glued = f.mode === "glued", tokens = glued ? strs.flatMap(letters) : naive(strs, sep), cut = plain(tokens).split(sep);
      return [...start, ...message(128, glued ? "nadovezano" : `razdvajač ${sep}`, tokens, tokens.length, (t) => (!glued && t.c === sep ? "compare" : "idle")),
        ...(glued ? center("c", 240, "gde je kraj prvog teksta?") : boxes("d", 222, "šta bi se dobilo", cut.slice(0, 9), (i) => (cut[i] === strs[i] && cut.length === strs.length ? "found" : "compare")))];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Napiši strukturu ${code("Codec")} sa dve funkcije. ${code("encode")} dobije spisak tekstova i vrati jedan, a ${code("decode")} od njega ponovo napravi isti spisak. Na primer, iz ${code('["Hello", "World"]')} mora da se dobije ${code('["Hello", "World"]')}, a iz ${code('[""]')} spisak sa jednim praznim tekstom.</p>
        <p>Funkcije se zovu kao na dva računara: ${code("decode")} zna samo ono što piše u poruci. Ništa ne sme da se sačuva u strukturi, u zajedničkoj promenljivoj ili u fajlu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekstova je od 1 do 200, a svaki ima od 0 do 200 znakova.</li>
        <li>Znak je bilo koji od 256 iz proširene ASCII tabele. Tu su i razmak, novi red, taraba, navodnik i nula.</li>
        <li>Dodatno pitanje: može li rešenje da radi za <b>bilo koji</b> skup znakova? Na njega ne odgovaraju sva tri.</li></ul>`],
      ["Zašto običan razdvajač ne može", `
        <p>Pretpostavi da je razdvajač znak koji sme da se javi i u tekstu. Spiskovi ${code('["a#b"]')} i ${code('["a", "b"]')} tada daju istu poruku, ${code("a#b")}. Nijedan ${code("decode")} ne može da pogodi koji je bio, jer iz iste poruke mora da vrati jedan odgovor. Problem dakle nije u čitanju nego u pisanju: <b>različiti spiskovi moraju da daju različite poruke</b>.</p>
        <p>Duži razdvajač, na primer ${code("##SEP##")}, samo smanjuje verovatnoću. Tekst koji ga sadrži i dalje postoji, i neko će ga pre ili kasnije poslati.</p>`],
      ["Zamke", `
        <ul><li><b>Prazni tekstovi.</b> Na početku, na kraju i više njih zaredom. Najčešće se izgube.</li>
        <li><b>Tekst koji liči na oznaku.</b> U početnom primeru je prvi tekst ${code("2#ab")}, dakle izgleda kao gotova poruka rešenja sa dužinom.</li>
        <li><b>Bajtovi i znakovi.</b> Slovo é je jedan znak, a u Rustovom ${code("String")}-u zauzima dva bajta. Ko upiše jedno, a seče po drugom, dobija pogrešan tekst ili prekid programa. Zaseban primer to pokazuje.</li></ul>`],
      ["Gde se ovo sreće", `
        <p>Isti problem imaju redovi CSV fajla, poruke u mrežnim protokolima, složeni ključevi u kešu i putanje sa razmacima u komandnoj liniji. U stvarnom programu se najčešće uzme gotov format, kao JSON, a on iznutra koristi jedno od ova tri rešenja. Srodan je zadatak ${problem("0157", "read_n_chars_read4", "157")}, gde podaci stižu u komadima.</p>`],
    ],
  };

  // ---------- 1. razdvajač van azbuke ----------
  const foreign = {
    id: "strani_znak", tab: "1. Znak van azbuke", name: "Znak van azbuke", file: "foreign_separator", technique: [], title: "Razdvajač koji tekst ne može da sadrži", height: 320,
    time: "O(n · L)", space: "O(1)",
    lead: "Zadatak dozvoljava samo znakove sa kodom do 255. Znak sa kodom 256 zato u tekstovima ne postoji, i sme da bude razdvajač.",
    pro: "Dva poziva iz biblioteke, i poruka je najkraća", con: "Važi samo dok važi obećanje o azbuci; prvi tekst sa drugačijim slovima ga kvari",
    why: [["Prednost", "Kad je azbuka zaista ograničena, ne može kraće."], ["Mana", "Ne odgovara na dodatno pitanje zadatka, a pogrešan ulaz ne prijavljuje, nego ga tiho iseče."]],
    frames({ strs }) {
      const f = [], n = strs.length, all = foreignMessage(strs), JOIN = "strs.join(&SEPARATOR.to_string())", SPLIT = "s.split(SEPARATOR).map(String::from).collect()";
      f.push({ sent: 0, hl: ["const SEPARATOR: char = '\\u{100}';"], say: `Razdvajač je ${code(FOREIGN)}, prvo slovo iza granice od 256 znakova. Izabrano je zbog koda, a ne zbog izgleda. Ko god poštuje zadatak, ne može da ga pošalje u tekstu.` });
      strs.forEach((s, i) => f.push({ sent: i + 1, at: i, hl: [JOIN], say: i === 0 ? `U poruku ide ${quoted(s)}, bez ikakve izmene.${n > 1 ? "" : " Drugih nema, pa nema ni razdvajača."}` : `Razdvajač, pa ${quoted(s)}.${s === "" ? " Tekst je prazan, ali se od poruke bez njega razlikuje baš za taj razdvajač." : ""}` }));
      const out = [];
      let from = 0;
      strs.forEach((s, i) => {
        const to = from + s.length; out.push(s);
        f.push({ sent: n, read: from, now: [[from, to, "active"], [to, to + 1, "compare"]], out: [...out], fresh: true, note: i < n - 1 ? "do sledećeg razdvajača" : "do kraja poruke", hl: [SPLIT], say: i === 0 ? `Decode traži prvi ${code(FOREIGN)}. ${n > 1 ? "Sve ispred njega je" : "Nema ga, pa je cela poruka"} prvi tekst, ${quoted(s)}.` : s === "" ? `${i < n - 1 ? "Dva razdvajača zaredom" : "Razdvajač na samom kraju"}: između nema ničega, pa je to prazan tekst. ${code("split")} ga ne preskače.` : `Sledeći deo je ${quoted(s)}.${/[#/;]/.test(s) ? " Znakovi koji drugim rešenjima služe kao oznake ovde su obična slova." : ""}` });
        from = to + 1;
      });
      f.push({ sent: n, done: true, out: [...strs], answer: strs, note: `${signs(all.length)}, od toga ${n - 1} ${plural(n - 1, "razdvajač", "razdvajača", "razdvajača")}`, hl: ["pub fn decode"], say: `${returned(n)}, isto što je i poslato. ${n > 1 ? `Poruka je duža samo za ${n - 1} ${plural(n - 1, "razdvajač", "razdvajača", "razdvajača")}.` : "Poruka nije ništa duža od samog teksta."}` });
      return f;
    },
    draw: (f, { strs }) => board(f, strs, foreignMessage(strs)),
    article: [
      ["Ideja", `
        <p>Običan razdvajač pada zato što sme da se javi i u tekstu. Ako postoji znak za koji to sigurno ne važi, problem nestaje. Zadatak obećava 256 mogućih znakova, a tip ${code("char")} u Rustu ih poznaje preko milion.</p>`],
      ["Zašto je tačno", `
        <p>Svaki razdvajač u poruci je stavio ${code("join")}, jer ga tekstovi nemaju. Rez na svakom od njih zato vraća tačno one delove koji su spojeni. Za n tekstova je n − 1 razdvajač, a ${code("split")} od n − 1 reza napravi n delova, i prazne među njima.</p>`],
      ["Zamka: prazan spisak", `
        <p>${code("join")} od praznog spiska daje prazan tekst, ali isto daje i od ${code('[""]')}. ${code("split")} iz oba vraća jedan prazan tekst. Zadatak obećava bar jedan tekst, pa se to ne dešava. U opštem slučaju bi razdvajač trebalo pisati <b>iza</b> svakog teksta, i iza poslednjeg.</p>`],
      ["Zašto ovo nije opšte rešenje", `
        <p>Čim se skup znakova proširi, na primer na sva slova iz Unicode-a, i ${code(FOREIGN)} postaje obično slovo, koje postoji u letonskom. Biranje još ređeg znaka samo odlaže problem.</p>
        <p>Obećanje o azbuci je i inače nezgodno mesto: niko ga ne proverava. Ko u praksi ide ovim putem, neka u ${code("encode")} proveri da se razdvajač ne javlja, i vrati grešku ako se javlja.</p>`],
      ["Složenost", `
        <p>n je broj tekstova, a L njihova prosečna dužina. <b>Vreme, O(n · L)</b>: svaki bajt se kopira jednom u poruku i jednom iz nje, a pri traženju razdvajača se poruka i pregleda. <b>Memorija, O(1)</b> pored poruke i odgovora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("'\\u{100}'")} je zapis znaka po kodu. Kod je heksadecimalan: 100 je 256.</li>
        <li>${concept("join-i-concat", "join")} unapred sabere dužine, pa zauzme memoriju jednom.</li>
        <li>${concept("split", "split")} prima i znak i tekst, a ${code("join")} samo tekst. Zato se pri spajanju od znaka pravi ${code("String")}.</li></ul>`],
    ],
  };

  // ---------- 2. izuzetak ----------
  const escaping = {
    id: "izuzetak", tab: "2. Znak za izuzetak", name: "Znak za izuzetak", file: "escaping", technique: ["Escaping"], title: "Kosa crta najavljuje oznaku, a prava se udvoji", height: 320,
    time: "O(n · L)", space: "O(1)",
    lead: "Kraj teksta je <code>/;</code>. Da se ne bi pomešao sa sadržajem, svaka kosa crta iz teksta se piše dvaput. Posle neparne crte zato uvek stoji dogovoren znak.",
    pro: "Radi za svaki skup znakova; poruka se i dalje može čitati okom", con: "Mora da se pogleda svaki znak, pri pisanju i pri čitanju, a u najgorem slučaju poruka je dvaput duža",
    why: [["Prednost", "Tekst može da se piše i dok mu se dužina još ne zna."], ["Mana", "Na dužim tekstovima je znatno sporije od kopiranja u komadu."]],
    frames({ strs }) {
      const f = [], n = strs.length, all = escapedMessage(strs), PUT = "out.push(c);", TWICE = "if c == '/' {", END = "out.push_str(\"/;\");";
      f.push({ sent: 0, hl: ["let mut out = String::new();"], say: `Dogovor: ${code("/;")} znači „kraj teksta“, a ${code("//")} znači „jedna prava kosa crta“. Ništa treće iza crte ne može da se pojavi.` });
      strs.forEach((s, i) => { const k = [...s].filter((c) => c === "/").length; f.push({ sent: i + 1, at: i, hl: k ? [TWICE, PUT, END] : s ? [PUT, END] : [END], say: s === "" ? `Prazan tekst: samo oznaka kraja, ${code("/;")}. Zato ne može da se izgubi.` : k ? `${quoted(s)} ima ${k} ${plural(k, "kosu crtu", "kose crte", "kosih crta")}, i ${k === 1 ? "ona se udvaja" : "svaka se udvaja"}. Bez toga bi se sadržaj mogao pročitati kao oznaka. Na kraju ide ${code("/;")}.` : `${i ? "Ni" : "U"} ${quoted(s)} ${i ? "nema kosu crtu" : "nema kose crte"}, pa se prepisuje kakav jeste. Iza njega ide ${code("/;")}.` }); });
      const out = [];
      let text = "", told = 0, plainTold = 0;
      f.push({ sent: n, read: 0, out: [], text: "", hl: ["let mut chars = s.chars();"], say: "Decode čita znak po znak i sastavlja tekst koji je trenutno u izradi. Jedino na kosoj crti mora da pogleda i sledeći znak." });
      for (let p = 0; p < all.length;) {
        const { c } = all[p];
        if (c !== "/") { text += c; f.push({ sent: n, read: p, now: [[p, p + 1, "active"]], out: [...out], text, note: "običan znak", hl: ["text.push(c);"], say: `Znak ${code(visible(c))} nije kosa crta, pa se dodaje tekstu.${c === "#" && !plainTold++ ? " Taraba ovde nema nikakvo posebno značenje." : c === ";" ? " Tačka-zarez je oznaka samo odmah iza crte koja čeka, a ovaj to nije." : ""}` }); p++; }
        else if (all[p + 1].c === "/") { text += "/"; f.push({ sent: n, read: p, now: [[p, p + 2, "active"]], out: [...out], text, note: "//  →  jedna prava crta", hl: ["text.push('/');"], say: `Kosa crta, i iza nje još jedna. Zajedno su <b>jedna</b> crta iz teksta.${told++ ? "" : " Obe se troše odjednom, pa druga ne može da započne novu oznaku."}` }); p += 2; }
        else { out.push(text); f.push({ sent: n, read: p, now: [[p, p + 2, "compare"]], out: [...out], fresh: true, note: "/;  →  kraj teksta", hl: ["out.push(std::mem::take(&mut text));"], say: `Kosa crta, pa tačka-zarez: kraj. ${text ? `Tekst ${quoted(text)} je gotov i ide u odgovor.` : "U izradi nije bilo ničega, pa u odgovor ide prazan tekst."}` }); text = ""; p += 2; }
      }
      f.push({ sent: n, done: true, out: [...strs], answer: strs, note: `${signs(all.length)}, od toga ${all.filter((t) => t.mark).length} dodato`, hl: ["pub fn decode"], say: `${returned(n)}. Od ${all.length} ${plural(all.length, "znaka", "znaka", "znakova")} poruke ${plural(all.length, "pregledan je", "pregledana su", "pregledano je")} ${plural(all.length, "svaki", "sva", "svih")} ${all.length}, jer je bilo gde mogla da se pojavi crta.` });
      return f;
    },
    draw: (f, { strs }) => board(f, strs, escapedMessage(strs)),
    article: [
      ["Ideja", `
        <p>Umesto znaka koji ne postoji, uzima se običan, uz pravilo kako se on piše kad je deo sadržaja. To je ${concept("escaping", "escaping")}, isto što radi ${code("\\\"")} unutar navodnika u Rustu i u JSON-u, ili ${code("&amp;lt;")} u HTML-u.</p>`],
      ["Zašto je tačno", `
        <p>Čitaj poruku sleva. Kad se naiđe na kosu crtu koja nije druga u paru, sledeći znak je ili ${code("/")} ili ${code(";")}, jer ${code("encode")} drugo i ne piše. Prvo znači sadržaj, drugo kraj. U svakom trenutku postoji dakle samo jedno tumačenje, pa se vraća tačno ono što je zapisano.</p>`],
      ["Zamka: tekst koji se završava crtom", `
        <p>Od ${code('["/", ""]')} nastaje ${code("///;/;")}. Ko bi oznaku tražio naredbom ${code('split("/;")')}, ovde bi imao sreće, ali tekst ${code("/;")} daje ${code("//;/;")}, i ta naredba bi ga presekla usred sadržaja. Crte se moraju <b>uparivati od početka</b>, a ne tražiti oznaka bilo gde.</p>`],
      ["Zašto se ne menja i tačka-zarez", `
        <p>Dovoljno je zaštititi znak koji započinje oznaku. ${code(";")} sam za sebe ne znači ništa. Zaboravljena zaštita samog znaka za izuzetak je najčešća greška u ovakvim formatima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · L)</b>, ali znak po znak u oba smera. Tekst od samih kosih crta daje dvaput dužu poruku. <b>Memorija, O(1)</b> pored poruke i odgovora: tekst u izradi se na kraju premesti u odgovor, ne kopira se.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(c) = chars.next()")} umesto petlje ${code("for")}, jer telo petlje i samo uzima još jedan znak iz istog ${concept("while-let", "iteratora")}.</li>
        <li>${concept("mem-take", "std::mem::take")} izvadi gotov ${code("String")} i na njegovo mesto stavi prazan. Tako nema ni kopiranja ni ${code("clone")}.</li>
        <li>Obilazi se po znakovima, pa i slovo od dva bajta prolazi kao celina.</li></ul>`],
    ],
  };

  // ---------- 3. dužina ispred ----------
  const lengthPrefix = {
    id: "duzina_ispred", tab: "3. Dužina ispred", name: "Dužina ispred", file: "length_prefix", best: true, technique: ["Length prefix"], title: "Prvo koliko, pa šta", height: 320,
    time: "O(n · L)", space: "O(1)",
    lead: "Ispred svakog teksta piše koliko bajtova ima, pa taraba. Decode pročita broj i odseče toliko, a da sam tekst uopšte ne pregleda.",
    pro: "Radi za svaki sadržaj, a tekst se kopira u komadu, bez ispitivanja znakova", con: "Dužina mora da se zna pre upisa, i mora da bude u istoj jedinici na obe strane",
    why: [["Zašto je izabrano", "Ne zavisi od azbuke, pa odgovara i na dodatno pitanje, i u merenju je najbrže od tri, i na kratkim i na dugim tekstovima."], ["Ključ", "Sadržaj ne može da se pomeša sa oznakom ako se nikad ne čita kao oznaka."]],
    frames({ strs }) {
      const f = [], n = strs.length, all = lengthMessage(strs), PUT = "push_number(&mut out, text.len());", COPY = "out.push_str(text);", FIND = "rest.bytes().position(|b| b == b'#')", LEN = "let len = rest[..at].parse().unwrap();", CUT = "rest[at + 1..].split_at(len);";
      let wide = 0, told = 0;
      f.push({ sent: 0, hl: ["String::with_capacity(size)"], say: `Dužine se znaju unapred, pa se memorija za celu poruku zauzme jednom: tekst, i još po najviše četiri znaka za broj i tarabu.` });
      strs.forEach((s, i) => f.push({ sent: i + 1, at: i, hl: [PUT, COPY], say: s === "" ? `Prazan tekst je ${code("0#")}. Nula ga čuva od gubljenja.` : `${quoted(s)} ima ${byteWord(bytes(s))}, pa ispred ide ${code(`${bytes(s)}#`)}.${bytes(s) !== s.length ? ` Znakova je ${s.length}, a bajtova više, jer slovo van osnovne ASCII tabele zauzima dva.${wide++ ? "" : " Seći će se po bajtovima, pa se i piše u bajtovima."}` : i === 0 ? " Tekst se prepisuje bez izmene, ma šta u njemu bilo." : ""}` }));
      const out = [];
      let p = 0;
      strs.forEach((s, i) => {
        const len = bytes(s), d = String(len).length, a = p + d + 1, b = a + s.length;
        f.push({ sent: n, read: p, now: [[p, p + d, "active"], [p + d, p + d + 1, "compare"]], out: [...out], note: `dužina: ${len}`, hl: [FIND, LEN], say: i === 0 ? `Decode čita cifre do prve tarabe: ${len}. Ispred nje nikad nema ničeg osim cifara, pa je prva taraba sigurno oznaka.` : `Tačno iza prethodnog teksta počinje sledeća dužina: ${len}.` });
        out.push(s);
        f.push({ sent: n, read: p, now: [[a, b, "found"]], out: [...out], fresh: true, note: `odseci ${byteWord(len)}`, hl: [CUT, "out.push(text.to_string());"], say: s === "" ? "Nula bajtova: prazan tekst, i čitanje nastavlja sa istog mesta." : `${plural(len, "Sledeći", "Sledeća", "Sledećih")} ${byteWord(len)} ${plural(len, "je", "su", "je")} tekst ${quoted(s)}. ${/#/.test(s) && !told++ ? "U njemu ima taraba, ali je niko ne gleda: broj je već rekao gde je kraj." : "Odseče se u komadu, bez gledanja šta je unutra."}` });
        p = b;
      });
      f.push({ sent: n, done: true, out: [...strs], answer: strs, note: `${signs(all.length)}, od toga ${all.filter((t) => t.mark).length} dodato`, hl: ["pub fn decode"], say: `Poruka je pročitana do kraja. ${returned(n)}. Pojedinačno se gleda samo ono što je encode dodao, ovde ${signs(all.filter((t) => t.mark).length)}; sve ostalo se kopira u komadu.` });
      return f;
    },
    draw: (f, { strs }) => board(f, strs, lengthMessage(strs)),
    article: [
      ["Ideja", `
        <p>Razdvajač odgovara na pitanje „gde je kraj“ tek kad se do kraja stigne, i zato mora da se prepozna usred sadržaja. ${concept("prefiks-duzine", "Dužina ispred")} na njega odgovara unapred. Kad se zna koliko teksta sledi, sadržaj više ne mora da se tumači.</p>`],
      ["Zašto je tačno", `
        <p>Decode uvek stoji ili na početku dužine ili na kraju poruke. Na početku to važi. Ako važi pre jednog teksta, prva taraba završava broj, jer broj čine samo cifre, a broj kaže tačno gde je kraj teksta. Posle odsecanja se dakle opet stoji na početku sledeće dužine, ili na kraju.</p>
        <p>Zato tekst ${code("2#ab")} iz početnog primera ne pravi zabunu, iako sam izgleda kao ispravna poruka: do njega se dolazi tek pošto je pročitano ${code("4#")}.</p>`],
      ["Čemu taraba", `
        <p>Bez nje bi ${code("12")} ispred teksta ${code("3abc")} bilo ${code("123abc")}, i ne bi se znalo gde se broj završava. Taraba tu ima samo tu jednu ulogu. Može da je zameni bilo koji znak koji nije cifra, ili broj uvek iste širine: tada nije potrebna, ali postoji najveća dužina.</p>`],
      ["Zamka: bajtovi ili znakovi", `
        <p>${code("len()")} u Rustu broji bajtove, a i ${code("split_at")} seče po bajtovima, pa se slažu. Kad bi se upisivao ${code("chars().count()")}, tekst ${code("café")} bi dobio dužinu 4, a rez posle četvrtog bajta pada usred slova é i program se prekida. Isto se dešava kad poruku piše jedan jezik, a čita drugi: u JavaScript-u i Javi dužina broji jedinice od po dva bajta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · L)</b>: kopiranje u poruku i iz nje, ali u komadu. Pregleda se samo nekoliko znakova po tekstu. <b>Memorija, O(1)</b> pored poruke i odgovora; uz svaki tekst idu najviše četiri dodatna bajta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("push_number")} upisuje cifre pravo u ${code("out")}. ${code("text.len().to_string()")} radi isto u jednom redu, ali za svaku dužinu napravi zaseban ${code("String")}, a i ${code('write!(out, "{n}")')} prolazi kroz opšti mehanizam za ispis. Na kratkim tekstovima se to u merenju videlo.</li>
        <li>Cifre se dobijaju od poslednje, a pišu od prve. Zato funkcija prvo pozove sebe za sve ispred poslednje cifre, pa tek onda upiše nju.</li>
        <li>${concept("position", "position")} traži tarabu bajt po bajt. Najviše tri koraka dalje je, pa priprema brže pretrage iz ${code("find")} ne bi stigla da se isplati.</li>
        <li>${concept("split-at", "split_at")} vraća dva pogleda na isti tekst. Kopira se tek u ${code("to_string")}.</li>
        <li>${code("unwrap")} je ovde u redu samo zato što poruku pravi naš ${code("encode")}. Za poruku sa mreže bi trebalo proveriti i broj i da li toliko bajtova uopšte ima.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 271, title: "Encode and Decode Strings", difficulty: "Srednje", url: "https://leetcode.com/problems/encode-and-decode-strings/",
    meta: {
      date: "2026-12-22",
      card: "citanje-u-delovima",
      summary: "Spisak tekstova pretvori u jedan tekst i vrati ga nazad, iako u njima sme da bude bilo koji znak. Premium zadatak.",
      topics: ["Strings"],
      techniques: ["Escaping", "Length prefix"],
      structures: ["String", "Vec"],
      rust: ["char::from", "join and concat", "mem::take", "parse", "position", "split", "split_at", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "strs", label: "strs", size: 34 }],
      presets: [
        { label: "Zamka: tekst liči na oznaku", values: { strs: '["2#ab", "", "c/;"]' } },
        { label: "LeetCode 1", values: { strs: '["Hello", "World"]' } },
        { label: "LeetCode 2: jedan prazan", values: { strs: '[""]' } },
        { label: "Slovo od dva bajta", values: { strs: '["café", "é#", "x"]' } },
        { label: "Same oznake", values: { strs: '["/", "//", "#", "/;"]' } },
        { label: "Prazni na krajevima", values: { strs: '["", "", "a", ""]' } },
      ],
      parse(v) {
        let strs;
        try { strs = JSON.parse(v.strs.replace(/[„“”]/g, '"')); } catch { throw new Error('strs: spisak tekstova pod navodnicima, na primer ["ab", "", "c#"].'); }
        if (!Array.isArray(strs) || strs.some((s) => typeof s !== "string")) throw new Error('strs: spisak tekstova pod navodnicima, na primer ["ab", "", "c#"].');
        if (strs.length < 1 || strs.length > MAX_TEXTS) throw new Error(`strs: za prikaz treba od 1 do ${MAX_TEXTS} tekstova.`);
        if (strs.join("").length > MAX_CHARS) throw new Error(`strs: za prikaz svi tekstovi zajedno smeju da imaju najviše ${MAX_CHARS} znakova.`);
        if (!/^[ -~¡-¬®-ÿ]*$/.test(strs.join(""))) throw new Error("strs: dozvoljeni su vidljivi znakovi sa kodom do 255; č, ć, š, đ i ž nisu među njima.");
        return { strs };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), strs = Array.from({ length: 1 + r(MAX_TEXTS) }, () => "");
        for (let k = r(MAX_CHARS + 1); k > 0; k--) strs[r(strs.length)] += "/;#012ab é"[r(10)];
        return { strs };
      },
      valid: ({ strs }, ans) => JSON.stringify(ans) === JSON.stringify(strs),
    },
    scenes: [task, foreign, escaping, lengthPrefix],
    compare: {
      nLabel: "broj tekstova",
      layouts: [["long", "tekstovi do 200 slova"], ["short", "tekstovi do 8 slova"], ["slash", "same kose crte"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Meri se ceo put, <code>encode</code> pa <code>decode</code>, i svaki poziv dobija drugačije tekstove. Oslobađanje odgovora se ne meri.",
      verdictTitle: "Izabrano: dužina ispred",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { foreign_separator: "znak van azbuke", escaping: "znak za izuzetak" }, kinds = { long: "dugi tekstovi", short: "kratki tekstovi", slash: "same crte" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.length_prefix * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${r.n}: ${t(r[k])} prema ${t(r.length_prefix)}`)));
        const L = at("long", 200), S = at("short", 200), C = at("slash", 200);
        return `<p>Ne zavisi od toga koji znakovi se šalju, i tekst kopira u komadu. Za 200 dugih tekstova, tamo i nazad, treba mu ${t(L.length_prefix)}.</p>
        <ul><li><b>Zašto ne znak van azbuke:</b> tačan je samo dok važi obećanje o 256 znakova, pa ne odgovara na dodatno pitanje. Za 200 dugih tekstova traje ${t(L.foreign_separator)}, a za 200 kratkih ${t(S.foreign_separator)} prema ${t(S.length_prefix)}.</li>
        <li><b>Zašto ne znak za izuzetak:</b> i on radi za svaki sadržaj, ali gleda znak po znak. Za 200 dugih tekstova traje ${t(L.escaping)}, ${x(L.escaping, L.length_prefix)} puta duže. Za kratke je razlika mnogo manja: ${t(S.escaping)} prema ${t(S.length_prefix)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni u jednom merenju za više od 3 %."} Od njega je brži samo njegov oblik sa dužinom uvek od tri cifre, opisan ispod: ${t(L.fixed_width)} za 200 dugih i ${t(S.fixed_width)} za 200 kratkih tekstova.</li></ul>
        <p>Znak za izuzetak može i da kopira ceo komad između dve crte. Tada za 200 dugih tekstova bez crta traje ${t(L.escaping_blocks)}, ali kad su u tekstu same crte ${t(C.escaping_blocks)}, prema ${t(C.escaping)} za oblik sa stranice.</p>`;
      },
      article: [
        ["Tri načina da se obeleži kraj", `
          <table><thead><tr><th>rešenje</th><th>kako decode nalazi kraj</th><th>dodato uz tekst</th><th>koji sadržaj sme</th></tr></thead><tbody>
          <tr><td>znak van azbuke</td><td>traži znak</td><td>1 znak (2 bajta)</td><td>samo znakovi do koda 255</td></tr>
          <tr><td>znak za izuzetak</td><td>tumači svaki znak</td><td>2 bajta, i po 1 za svaku crtu</td><td>bilo koji</td></tr>
          <tr><td>dužina ispred</td><td>pročita broj</td><td>od 2 do 4 bajta</td><td>bilo koji</td></tr></tbody></table>`],
        ["Kad je znak za izuzetak ipak bolji", `
          <ul><li><b>Dužina se ne zna unapred.</b> Tekst koji nastaje dok se šalje ne može da dobije dužinu ispred, osim ako se prvo ceo skupi ili iseče na komade.</li>
          <li><b>Poruku menja čovek.</b> U rukom pisanom fajlu niko neće prebrojati slova, a jedna ispravka bi pokvarila dužinu. Zato je tako u JSON-u, CSV-u i kodu programa.</li>
          <li><b>Oporavak od greške.</b> Posle oštećenog dela oznaka kraja može da se nađe ponovo. Kod dužina je sve iza pogrešnog broja izgubljeno.</li></ul>`],
        ["Dužina stalne širine", `
          <p>Ako se dužina uvek piše sa tri cifre, ${code("004")}, taraba ne treba i nema traženja. U merenju je taj oblik najbrži. Na stranici je ipak oblik sa tarabom, jer tri cifre važe samo za tekstove do 999 bajtova. Ovde je najduži tekst 200 znakova, dakle najviše 400 bajtova, pa bi prošlo, ali svaki takav format mora da ima propisanu najveću dužinu i proveru pri upisu.</p>
          <p>Mrežni protokoli najčešće rade baš to, samo sa brojem u četiri bajta umesto u ciframa. ${code("String")} u Rustu mora da bude ispravan UTF-8, pa proizvoljna četiri bajta u njega ne smeju. U ${code("Vec<u8>")} smeju, i tu je to prvi izbor.</p>`],
        ["U stvarnom programu", `
          <p>Prvo gotov format: ${code("serde_json")} za tekst, ili binarni format za brzinu. Svoj zapis ima smisla za kratak složen ključ ili za jednostavan protokol. Tada važi isto pravilo kao ovde: ključ ${code('"a:b" + ":" + "c"')} i ključ ${code('"a" + ":" + "b:c"')} ne smeju da budu isti.</p>
          <p>Dužina koja je stigla spolja je tuđ podatak. Pre zauzimanja memorije mora da se uporedi sa dozvoljenom granicom, inače jedna lažna poruka može da zatraži gigabajte.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sve dužine na početku</b>, pa svi tekstovi: ${code("4,0,3#2#abc/;")}. Ista ideja, a dozvoljava skok pravo na k-ti tekst.</li>
          <li><b>Komadi sa dužinom</b>, kao u HTTP-u: tekst se podeli na delove, i svaki nosi svoju dužinu. Potrebno je tek kad se ukupna ne zna unapred.</li>
          <li><b>Dužina kao jedan znak</b> sa tim kodom. Kratko, ali kodovi od 55.296 do 57.343 nisu dozvoljeni znakovi, pa se za neke dužine prekida.</li>
          <li><b>Redak razdvajač</b>, na primer slučajan niz slova. Verovatno radi, ali tačnost ne sme da zavisi od sreće.</li></ul>`],
      ],
    },
  });
})();
