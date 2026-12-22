// Reverse Words in a String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const S = 25, STEP = 27, ROW = 70, OUT = 172;
  const left = (i, n) => (W - (n * STEP - 2)) / 2 + i * STEP;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const chars = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const wordsN = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const q = (t) => code(`"${t}"`);

  // ---------- zajedničko ----------
  /** Nezavisno od scena: mesta svih reči. */
  const wordsOf = (s) => [...s.matchAll(/[^ ]+/g)].map((m) => ({ a: m.index, b: m.index + m[0].length, text: m[0] }));
  const expected = (s) => wordsOf(s).map((w) => w.text).reverse().join(" ");
  const counter = (text) => mark.text("count", 24, 24, text, { cls: "label", size: 15 });
  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 15 });
  /** Znak po polje; razmak se vidi kao ␣. Redni broj stoji ispod svakog petog. */
  const row = (s, state, n = s.length) => [...s].map((c, i) => mark.cell("c" + i, left(i, n), ROW, S, 36, c === " " ? "␣" : c, { size: 17, sub: i % 5 ? "" : i, state: state(i) }));
  /** Rezultat ispod ulaza, poravnat sa njegovim levim krajem; `keys` daje ime svakog polja. */
  const outRow = (t, n, state = () => "found", keys = (i) => "o" + i) => [...t].map((c, i) => mark.cell(keys(i), left(i, n), OUT, S, 36, c === " " ? "␣" : c, { size: 17, state: state(i) }));
  const at = (key, i, n, state = "active", down = false) => mark.pointer(key, left(i, n) + S / 2, down ? 64 : 130, key, { state, down });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 240,
    lead: "Dat je tekst od reči i razmaka. Vrati iste reči obrnutim redom, razdvojene sa <b>tačno jednim</b> razmakom, bez razmaka na početku i na kraju.",
    frames({ s }) {
      const w = wordsOf(s), f = [], lead = w[0].a, tail = s.length - w.at(-1).b;
      const gaps = w.slice(1).filter((x, i) => x.a - w[i].b > 1).length;
      f.push({ say: `Tekst ima ${chars(s.length)}. Razmak je na slici prikazan znakom ␣, da bi se video.` });
      f.push({ words: true, say: `Reč je niz slova i cifara bez razmaka unutra. Ovde ih je ${w.length}: ${w.map((x) => code(x.text)).join(", ")}.` });
      if (lead || tail || gaps) f.push({ spaces: true, say: `Zamka: ${[lead ? `${chars(lead)} na početku` : "", tail ? `${chars(tail)} na kraju` : "", gaps ? `${gaps} ${plural(gaps, "mesto", "mesta", "mesta")} sa više razmaka između reči` : ""].filter(Boolean).join(", ")}. Nijedan od tih razmaka ne prelazi u rezultat: ko samo obrne redosled delova između razmaka, dobije prazne reči i duple razmake.` });
      const ans = expected(s);
      f.push({ done: true, answer: ans, say: `Rezultat je ${q(ans)}: ${w.length > 1 ? `poslednja reč ide prva, prva poslednja, a između svake dve stoji jedan razmak` : "samo jedna reč, bez razmaka oko nje"}. Ima ${chars(ans.length)}, a ulaz ${s.length}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, inWord = (i) => s[i] !== " ";
      const m = [counter(f.done ? `odgovor: ${f.answer.length} ${plural(f.answer.length, "znak", "znaka", "znakova")}` : `znakova: ${n}`)];
      m.push(...row(s, (i) => (f.spaces ? (inWord(i) ? "dim" : "compare") : f.words || f.done ? (inWord(i) ? "active" : "ghost") : inWord(i) ? "idle" : "ghost")));
      if (f.done) m.push(label("lo", OUT - 12, "rezultat"), ...outRow(f.answer, n));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Napiši reči istim slovima, ali obrnutim redom: <code>"the sky is blue"</code> postaje <code>"blue is sky the"</code>. Slova unutar reči se ne obrću. Usput se tekst i očisti: razmaci na krajevima nestaju, a više razmaka između reči postaje jedan.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tekst ima od 1 do 10<sup>4</sup> znakova</b>: engleska slova (mala i velika), cifre i razmak <code>' '</code>. Svaki znak je jedan bajt.</li>
        <li><b>Postoji bar jedna reč.</b> Rezultat zato nikad nije prazan.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Podela na svakom razmaku.</b> <code>split(' ')</code> od <code>"a  b"</code> daje tri dela, od kojih je srednji prazan. Spojeni obrnutim redom daju <code>"b  a"</code>, sa dva razmaka.</li>
        <li><b>Razmak na kraju rezultata.</b> Ko dopisuje „reč pa razmak“, na kraju ima jedan razmak viška.</li>
        <li><b>Obrnuta slova.</b> Obrtanje celog teksta daje <code>"eulb si yks eht"</code>. Reči jesu obrnutim redom, ali je svaka i sama naopako, pa treba još jedno obrtanje po reči.</li></ul>`],
      ["Dodatno pitanje sa LeetCode-a", `
        <p>Ako je tekst izmenjiv, da li se može uraditi sa O(1) dodatne memorije? U Rustu <code>s: String</code> stiže kao vlasništvo, pa se može pretvoriti u <code>Vec&lt;u8&gt;</code> i raditi u njemu. To je četvrto rešenje.</p>`],
      ["Šta ovde uopšte može da se uporedi", `
        <p>Svako rešenje mora da pročita sve i da napiše rezultat, pa je bolja složenost od O(n) nemoguća. Razlikuju se po tome šta prave usput (spisak reči, pomeranje već napisanog) i da li pišu u novu memoriju ili u ulaz.</p>`],
    ],
  };

  // ---------- 1. biblioteka ----------
  const lib = {
    id: "biblioteka", tab: "1. Podeli i spoji", name: "Podeli, obrni, spoji", file: "split_rev_join", title: "split_whitespace, rev, join", height: 240,
    time: "O(n)", space: "O(n)",
    lead: "Biblioteka deli tekst na reči i sama preskače višak razmaka. Reči se uzmu od poslednje ka prvoj, a <code>join</code> ih spoji sa po jednim razmakom.",
    pro: "Dva reda, i zamke sa razmacima rešava biblioteka", con: "Pravi spisak svih reči pre nego što napiše ijedno slovo rezultata",
    why: [["Prednost", "Ne može se pogrešiti ni u razmacima ni u granicama reči."], ["Mana", "Spisak pogleda zauzima 16 bajtova po reči, a join ga prolazi dvaput: jednom da izračuna dužinu, jednom da prepiše."]],
    frames({ s }) {
      const w = wordsOf(s), f = [], n = s.length, line = "let words: Vec<&str> = s.split_whitespace().rev().collect();";
      f.push({ k: 0, hl: [line], say: `${code("split_whitespace")} daje reč po reč i preskače sve razmake. ${code("rev")} okreće smer: iterator ume da čita i od kraja, pa prva stiže poslednja reč.` });
      [...w].reverse().forEach((x, i) => f.push({ k: i + 1, now: x, hl: [line], say: i === 0 ? `Prva u spisku je ${code(x.text)}, sa mesta ${x.a}–${x.b - 1}. U spisak ide samo pogled na taj deo teksta, adresa i dužina; slova se ne kopiraju.${n > x.b ? " Razmaci iza nje nisu napravili praznu reč." : ""}` : `Zatim ${code(x.text)}.${x.b < w[w.length - i].a - 1 ? " Više razmaka između nje i prethodne se računa kao jedan razdvajač." : ""}` }));
      const ans = expected(s);
      f.push({ k: w.length, done: true, answer: ans, hl: ['words.join(" ")'], say: `${code('join(" ")')} pravi nov ${code("String")}: prvo sabere dužine reči i razmaka da zauzme tačno ${chars(ans.length)}, pa prepiše reč, razmak, reč... Razmak ide samo <b>između</b> reči, pa ga na kraju nema.` });
      return f;
    },
    draw(f, { s }) {
      const w = wordsOf(s), n = s.length, m = [counter(f.done ? `odgovor: ${f.answer.length} ${plural(f.answer.length, "znak", "znaka", "znakova")}` : `u spisku: ${f.k}`)];
      const taken = new Set([...w].reverse().slice(0, f.k));
      m.push(...row(s, (i) => { const x = w.find((x) => i >= x.a && i < x.b); return x && x === f.now && !f.done ? "active" : x && taken.has(x) ? "seen" : x ? "idle" : "ghost"; }));
      m.push(label("lw", 158, "words"));
      if (f.done) m.push(label("lo", OUT - 12, "rezultat"), ...outRow(f.answer, n));
      else { let x = 90; [...w].reverse().slice(0, f.k).forEach((q, i) => { const width = Math.max(34, q.text.length * 11 + 16); m.push(mark.cell("w" + i, x, 138, width, 34, q.text, { size: 15, state: i === f.k - 1 ? "active" : "seen" })); x += width + 8; }); }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rust ima sve delove gotove: <a href="../../concepts/split-whitespace.html"><code>split_whitespace</code></a> daje reči bez razmaka, <a href="../../concepts/rev.html"><code>rev</code></a> ih okreće, a <a href="../../concepts/join-i-concat.html"><code>join</code></a> ih spaja sa razdvajačem između. Ceo zadatak je jedan izraz.</p>`],
      ["Zašto je tačno", `
        <p><code>split_whitespace</code> nikad ne daje praznu reč: uzastopni razmaci su jedan razdvajač, a oni na krajevima se izostavljaju. <code>join</code> stavlja razdvajač samo između dva elementa, pa rezultat nema razmak ni na početku ni na kraju.</p>`],
      ["Kako rev radi bez spiska", `
        <p><code>SplitWhitespace</code> je dvostrani iterator: ume i <code>next</code> i <code>next_back</code>. <code>rev</code> samo zameni jedno drugim, pa se reči čitaju od kraja teksta bez ikakvog međuspiska. Spisak pravi tek <code>collect</code>, jer <code>join</code> radi nad isečkom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak se pregleda pri podeli, i svaki se jednom prepiše u rezultat.</p>
        <p><b>Memorija, O(n).</b> Rezultat ima do 10<sup>4</sup> znakova, a uz njega i spisak: za 5.000 reči od jednog slova to je 80 KB pogleda, osam puta više od samog teksta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>Vec&lt;&amp;str&gt;</code> pozajmljuje <code>s</code>, pa <code>s</code> mora da živi dok postoji spisak. Ovde to važi, jer se spisak potroši pre kraja funkcije.</li>
        <li><code>split_whitespace</code> prepoznaje i tabulator, novi red i Unicode razmake. Za ovaj zadatak je to svejedno, a za opšti tekst je baš ono što treba.</li></ul>`],
    ],
  };

  // ---------- 2. na početak ----------
  const prepend = {
    id: "na_pocetak", tab: "2. Svaka na početak", name: "Svaka reč na početak", file: "prepend_words", title: "Čitaj sleva, a upisuj ispred svega", height: 240,
    time: "O(n²)", space: "O(n)",
    lead: "Reči se čitaju redom sleva, a svaka se umeće na <b>početak</b> rezultata. Poslednja pročitana tako završi prva. Svako umetanje pomera sve što je već upisano.",
    pro: "Nema spiska ni indeksa; redosled se okreće sam od sebe", con: "Svako umetanje pomera ceo dosadašnji rezultat: kvadratno vreme",
    why: [["Prednost", "Prirodno kao slaganje karata: nova ide na vrh."], ["Mana", "Za tekst od 10.000 znakova u merenju osam do sedamnaest puta sporije od ostalih."]],
    frames({ s }) {
      const w = wordsOf(s), f = [], n = s.length;
      let res = [], moved = 0, told = 0;
      f.push({ res, moved, hl: ["let mut result = String::with_capacity(s.len());"], say: `Rezultat je prazan, ali odmah zauzme ${chars(n)} mesta, koliko ulaz ima. Duži od toga ne može da bude.` });
      w.forEach((x, wi) => {
        if (res.length) {
          moved += res.length;
          res = [{ c: " ", id: `s${wi}` }, ...res];
          f.push({ res, moved, now: x, space: true, hl: ["result.insert(0, ' ');"], say: `${told++ ? "Razmak ispred, i opet se pomera sve" : `Pre reči ${code(x.text)} ide razmak na početak. Svih ${chars(res.length - 1)} koji su već upisani pomera se za jedno mesto udesno`}.` });
        }
        moved += res.length;
        res = [...[...x.text].map((c, k) => ({ c, id: `w${wi}_${k}` })), ...res];
        f.push({ res, moved, now: x, hl: ["result.insert_str(0, word);"], say: wi === 0 ? `Prva reč ${code(x.text)} ulazi u prazan rezultat, pa ništa ne mora da se pomera.` : `${code("insert_str(0, …)")} umeće ${code(x.text)} na početak. Ostatak, ${chars(res.length - x.text.length)}, pomera se za ${x.text.length} ${plural(x.text.length, "mesto", "mesta", "mesta")} udesno. Do sada je pomereno ukupno ${chars(moved)}.` });
      });
      const ans = res.map((e) => e.c).join("");
      f.push({ res, moved, done: true, answer: ans, hl: ["for word in s.split_whitespace() {"], say: `Reči su potrošene, a rezultat je ${q(ans)}. Usput je ${chars(moved)} pomereno. Sa više reči taj broj raste kao kvadrat: svaka nova reč pomera sve prethodne.` });
      return f;
    },
    draw(f, { s }) {
      const w = wordsOf(s), n = s.length, m = [counter(f.done ? `odgovor: ${f.answer.length} ${plural(f.answer.length, "znak", "znaka", "znakova")}` : `pomereno znakova: ${f.moved}`)];
      m.push(...row(s, (i) => { const x = w.find((x) => i >= x.a && i < x.b); return !x ? "ghost" : f.done ? "seen" : x === f.now ? "active" : f.now && x.a < f.now.a ? "seen" : "idle"; }));
      m.push(label("lo", OUT - 12, "result"));
      m.push(...outRow(f.res.map((e) => e.c).join(""), n, (i) => (f.done ? "found" : i < (f.space ? 1 : f.now ? f.now.text.length : 0) ? "active" : "seen"), (i) => "o" + f.res[i].id));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ako se svaka nova reč stavi ispred svih dosadašnjih, redosled se obrne sam: prva pročitana završi na kraju, poslednja na početku. To je isto kao slaganje karata u gomilu.</p>`],
      ["Zašto je kvadratno", `
        <p><code>String</code> je niz bajtova u jednom komadu memorije. Da bi nešto ušlo na početak, sve postojeće mora da se pomeri udesno. Kad tekst ima k reči, i-ta reč pomera sve što su napisale prethodne. Zbir je oko polovine kvadrata dužine rezultata: za 10.000 znakova od oko 1.700 kratkih reči to je nekoliko miliona prepisanih bajtova.</p>
        <p>Pomeranje ide u velikim blokovima (<code>memmove</code>), pa je za kratak tekst ovo i dalje brzo. Kvadrat se vidi tek kad tekst poraste.</p>`],
      ["Zašto je tačno", `
        <p>Reči daje <code>split_whitespace</code>, pa praznih nema. Razmak se ubacuje pre svake reči osim prve, i to na početak, dakle između nove reči i stare prve. Zato je između svake dve reči tačno jedan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju, kad su reči kratke. Kad je reč jedna, nema pomeranja i vreme je O(n).</p>
        <p><b>Memorija, O(n)</b> za rezultat; zauzima se jednom, sa <code>with_capacity</code>, pa umetanje ne traži nova zauzimanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>insert(0, ' ')</code> umeće znak, a <code>insert_str(0, word)</code> ceo tekst. Oba proveravaju da je mesto granica UTF-8 znaka; nula to uvek jeste.</li>
        <li>Isto bi se dobilo sa <code>VecDeque&lt;&amp;str&gt;</code> i <code>push_front</code>, koji ne pomera ništa. To je onda samo drugi zapis prvog rešenja.</li></ul>`],
    ],
  };

  // ---------- 3. od kraja ----------
  const scan = {
    id: "od_kraja", tab: "3. Od kraja", name: "Čitanje od kraja", file: "scan_from_end", best: true, technique: ["Two pointers"], title: "Nađi reč zdesna i odmah je prepiši", height: 240,
    time: "O(n)", space: "O(n)",
    lead: "Kraj teksta je početak rezultata. Čita se zdesna: preskoče se razmaci, pa se nađe početak reči, i reč se odmah dopiše u rezultat. Onda isto za deo levo od nje.",
    pro: "Jedan prolaz, bez spiska; rezultat se piše samo jednom i na kraj", con: "Za vrlo kratak tekst nešto sporije od rada u samom ulazu, jer zauzima novu memoriju",
    why: [["Zašto je izabrano", "Najbrže u skoro svim merenjima, i jedino koje je sa dugim rečima jasno ispred rada u mestu."], ["Zamka", "Granica reči: početak se traži ulevo dok levo od njega nije razmak, i ne sme se preći ispod nule."]],
    frames({ s }) {
      const f = [], n = s.length; let end = n, res = "", told = 0;
      f.push({ end, res, hl: ["let mut end = bytes.len();"], say: `${code("end")} je granica: sve levo od nje još nije obrađeno. Na početku je to ceo tekst, ${chars(n)}. Rezultat odmah zauzme toliko mesta.` });
      while (end > 0) {
        if (s[end - 1] === " ") {
          let e = end; while (e > 0 && s[e - 1] === " ") e--;
          f.push({ end: e, res, skip: [e, end], hl: ["if bytes[end - 1] == b' ' {"], say: `${end - e === 1 ? "Razmak" : `${chars(end - e)}, svi razmaci`} ${end === n ? "na kraju" : "između reči"}. Preskaču se, jer razmake u rezultat stavlja samo ${code("push(' ')")}, tačno jedan.` });
          end = e; continue;
        }
        let start = end - 1; while (start > 0 && s[start - 1] !== " ") start--;
        f.push({ end, start, res, hl: ["while start > 0 && bytes[start - 1] != b' ' {"], say: `${code("start")} kreće od poslednjeg slova i ide ulevo ${start ? `dok levo od njega ne bude razmak, na mestu ${start - 1}` : "do samog početka teksta"}. Reč je ${code(s.slice(start, end))}.${told++ ? "" : ` Uslov ${code("start > 0")} je prvi, da se ne pita za mesto −1.`}` });
        if (res) { res += " "; f.push({ end, start, res, hl: ["result.push(' ');"], say: "Rezultat već ima reč, pa pre nove ide jedan razmak." }); }
        res += s.slice(start, end);
        f.push({ end, start, res, copied: [start, end], hl: ["result.push_str(&s[start..end]);"], say: `${code(`s[${start}..${end}]`)} se prepiše na kraj rezultata, ${end - start === 1 ? "jedan znak" : `${chars(end - start)} odjednom`}. Rezultat sada ima ${chars(res.length)}.` });
        end = start;
        if (end > 0) f.push({ end, res, hl: ["end = start;"], say: `Granica se pomera na početak ove reči, mesto ${end}. Sve desno je gotovo i više se ne čita.` });
      }
      f.push({ end: 0, res, done: true, answer: res, hl: ["while end > 0 {"], say: `Granica je stigla do nule i petlja staje. Rezultat je ${q(res)}: svaki znak ulaza je pročitan jednom, a svako slovo jednom i prepisano.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.done ? `odgovor: ${f.answer.length} ${plural(f.answer.length, "znak", "znaka", "znakova")}` : `rezultat: ${f.res.length} ${plural(f.res.length, "znak", "znaka", "znakova")}`)];
      m.push(...row(s, (i) => (f.done ? "dim" : i >= f.end && !(f.copied && i < f.copied[1]) ? "dim" : f.copied && i >= f.copied[0] && i < f.copied[1] ? "found" : f.skip && i >= f.skip[0] && i < f.skip[1] ? "compare" : f.start != null && i >= f.start && i < f.end ? "active" : s[i] === " " ? "ghost" : "idle")));
      if (!f.done && f.start != null) m.push(at("start", f.start, n, "active"));
      if (!f.done && f.end > 0) m.push(mark.pointer("end", left(f.end, n) - 1, 64, "end", { state: "compare", down: true }));
      m.push(label("lo", OUT - 12, "result"));
      const last = f.copied ? f.copied[1] - f.copied[0] : 0;
      m.push(...outRow(f.res, n, (i) => (f.done ? "found" : i >= f.res.length - last ? "active" : "seen")));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Poslednja reč ulaza je prva reč rezultata. Ako se ulaz čita zdesna, reči stižu tačno onim redom kojim treba da se napišu, pa se mogu odmah dopisivati na kraj. Nema spiska i nema pomeranja.</p>
        <pre>"  the sky  is blue "
                 ^^^^      prva nađena: blue
             ^^            zatim: is
        ^^^                zatim: sky ...</pre>`],
      ["Zašto je tačno", `
        <p>Petlja drži jedno pravilo: sve desno od <code>end</code> je već obrađeno, a rezultat sadrži reči odatle, obrnutim redom. Svaki krug ili pomeri <code>end</code> preko razmaka, ili preko cele jedne reči koju doda u rezultat. Razmak se dodaje samo kad rezultat nije prazan, dakle tačno između dve reči.</p>`],
      ["Granice", `
        <ul><li><code>end</code> je <b>isključiva</b> granica: poslednji neobrađen znak je <code>bytes[end - 1]</code>. Zato petlja staje na <code>end &gt; 0</code>, i nikad ne pita za mesto −1.</li>
        <li><code>start</code> se pomera dok je znak levo od njega slovo. U uslovu <code>start &gt; 0</code> stoji prvi, jer <code>&amp;&amp;</code> tada ni ne pogleda <code>bytes[start - 1]</code>.</li>
        <li><code>&amp;s[start..end]</code> je deo teksta, i <code>push_str</code> ga prepiše jednim kopiranjem.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> <code>end</code> i <code>start</code> zajedno prođu tekst jednom zdesna nalevo, a svako slovo se jednom prepiše.</p>
        <p><b>Memorija, O(n)</b>, ali samo za rezultat, koji se mora vratiti; pomoćnog spiska nema. Za 10.000 znakova to je jedno zauzimanje od 10 KB.</p>`],
      ["Zašto ne rfind", `
        <p>Početak reči može da se nađe i sa <code>s[..end].rfind(' ')</code>, koji gleda po 16 bajtova odjednom. Za reči od stotinak slova je to brže, ali za obične kratke reči je priprema skuplja od samog traženja, pa je petlja bajt po bajt ovde ostala.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>as_bytes</code> daje pogled na bajtove bez kopiranja, a <code>b' '</code> je bajt razmaka.</li>
        <li>Rezultat zauzme <code>with_capacity(bytes.len())</code>, pa <code>push</code> i <code>push_str</code> nikad ne moraju da traže veću memoriju.</li></ul>`],
    ],
  };

  // ---------- 4. u mestu ----------
  const inPlace = {
    id: "u_mestu", tab: "4. Dva obrtanja", name: "Obrni sve, pa svaku reč", file: "reverse_in_place", title: "Obrni ceo tekst, pa svaku reč nazad", height: 240,
    time: "O(n)", space: "O(1)",
    lead: "Obrtanje celog teksta stavi reči obrnutim redom, ali i svaku napiše naopako. Drugo obrtanje, reč po reč, popravi slova. Usput se reči pomeraju ulevo preko viška razmaka. Sve se radi u bajtovima samog ulaza.",
    pro: "Bez nove memorije: odgovor na dodatno pitanje zadatka", con: "Svako slovo se dira tri puta, pa je sa dugim rečima skoro dvaput sporije",
    why: [["Prednost", "Jedino rešenje sa O(1) dodatne memorije."], ["Mana", "Dva pokazivača i dva obrtanja: najviše mesta za grešku za jedan."]],
    frames({ s }) {
      const f = [], n = s.length, b = [...s].reverse(); let read = 0, write = 0, first = true;
      f.push({ b: [...s], hl: ["let mut bytes = s.into_bytes();"], say: `${code("into_bytes")} preuzima bajtove ulaza bez kopiranja. Od sada se sve radi u ovom nizu od ${chars(n)}.` });
      f.push({ b: [...b], rev: true, hl: ["bytes.reverse();"], say: `Ceo niz se obrne. Reči su sada pravim redom za rezultat: ${wordsOf(b.join("")).map((x) => code(x.text)).join(" ")}. Ali svaka je napisana naopako.` });
      while (read < n) {
        if (b[read] === " ") { read++; continue; }
        if (write > 0) b[write++] = " ";
        const start = write, from = read;
        while (read < n && b[read] !== " ") b[write++] = b[read++];
        f.push({ b: [...b], read, write, word: [start, write], moved: from !== start, hl: ["bytes[write] = bytes[read];"], say: `${start ? "Prvo jedan razmak na mesto " + (start - 1) + ", pa " : ""}${from === start ? `reč ${code(b.slice(start, write).join(""))} je već na pravom mestu${start ? "" : ", na početku"}, pa se prepisuje sama preko sebe` : `reč ${code(b.slice(start, write).join(""))} se prepiše ulevo, sa mesta ${from} na ${start}, preko viška razmaka`}.${first ? ` ${code("write")} nikad ne prestigne ${code("read")}, pa se ne prepiše ništa što još nije pročitano.` : ""}` });
        b.splice(start, write - start, ...b.slice(start, write).reverse());
        f.push({ b: [...b], read, write, word: [start, write], fixed: true, hl: ["bytes[start..write].reverse();"], say: `Slova reči se obrnu nazad: ${code(b.slice(start, write).join(""))}.${first ? " Svaka reč je tako obrnuta dvaput, pa je ispravna, a redosled reči je obrnut jednom." : ""}` });
        first = false;
      }
      const ans = b.slice(0, write).join("");
      f.push({ b: [...b], write, cut: true, done: true, answer: ans, hl: ["bytes.truncate(write);"], say: `${write < n ? `Iza mesta ${write - 1} je ostalo ${chars(n - write)} koji više ne trebaju. ${code("truncate")} ih odseca, bez kopiranja.` : "Razmaka viška nije bilo, pa se ništa ne odseca."} ${code("String::from_utf8")} vraća isti niz kao tekst: ${q(ans)}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(f.done ? `odgovor: ${f.answer.length} ${plural(f.answer.length, "znak", "znaka", "znakova")}` : f.write != null ? `write = ${f.write}, read = ${f.read}` : `bytes: ${n}`)];
      m.push(...row(f.b.join(""), (i) => (f.cut ? (i < f.write ? "found" : "dim") : f.word && i >= f.word[0] && i < f.word[1] ? (f.fixed ? "found" : "active") : f.write != null && i < f.write ? "seen" : f.read != null && i < f.read ? "dim" : f.b[i] === " " ? "ghost" : f.rev ? "compare" : "idle"), n));
      if (f.read != null && !f.done) m.push(at("read", Math.min(f.read, n - 1), n, "compare"), mark.pointer("write", left(f.write, n) - 1, 64, "write", { state: "active", down: true }));
      if (f.done) m.push(label("lo", OUT - 12, "rezultat"), ...outRow(f.answer, n));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Obrtanje celog teksta rešava redosled reči, ali pokvari slova u svakoj reči. Drugo obrtanje, svake reči posebno, popravi slova, a redosled ne dira. Isti trik se koristi za rotiranje niza: tri obrtanja.</p>
        <pre>"the sky is blue"
"eulb si yks eht"     posle obrtanja celog teksta
"blue is sky the"     posle obrtanja svake reči</pre>`],
      ["Višak razmaka", `
        <p>Rezultat je kraći od ulaza kad ima viška razmaka. Zato postoje dva mesta: <code>read</code> čita, a <code>write</code> piše, kao u <a href="../../concepts/dva-pokazivaca.html">dva pokazivača</a> za izbacivanje elemenata. Razmaci se preskaču, a svaka reč se prepiše ulevo i ispred nje se stavi jedan razmak.</p>
        <p><code>write</code> nikad ne prestigne <code>read</code>: pre svake reči osim prve preskočen je bar jedan razmak, a piše se tačno jedan.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog obrtanja je i-ta reč od kraja na i-tom mestu, napisana naopako. Prepisivanje ulevo ne menja redosled reči, a drugo obrtanje vraća slova. Na kraju je <code>bytes[..write]</code> tačno rezultat, a ostatak se odseče.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki bajt se dira tri puta: prvo obrtanje, prepisivanje i drugo obrtanje. Zato je sa dugim rečima sporije od čitanja od kraja, koje svako slovo prepiše jednom, jednim blokom.</p>
        <p><b>Memorija, O(1)</b> dodatne. Rezultat je sam ulaz, skraćen.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>String</code> ne daje izmenjive bajtove bez <code>unsafe</code>, jer bi tekst mogao da postane neispravan UTF-8. <code>into_bytes</code> ga pretvori u <code>Vec&lt;u8&gt;</code> bez kopiranja, a <code>String::from_utf8</code> nazad, uz jednu proveru.</li>
        <li>Provera i ne može da padne: svaka reč je obrnuta dvaput, pa su i višebajtna slova opet ispravna.</li>
        <li><a href="../../concepts/swap-i-reverse.html"><code>reverse</code></a> radi nad delom niza: <code>bytes[start..write].reverse()</code>.</li></ul>`],
    ],
  };

  LC.start({
    number: 151, title: "Reverse Words in a String", difficulty: "Srednje", url: "https://leetcode.com/problems/reverse-words-in-a-string/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: biblioteka rešava u jednom redu (split_whitespace, rev, join)",
      summary: "Reči teksta obrnutim redom, sa po jednim razmakom između.",
      topics: ["Strings"],
      techniques: ["Two pointers", "In-place modification"],
      structures: ["String", "Vec"],
      rust: ["as_bytes", "join and concat", "rev", "split_whitespace", "String::from_utf8", "swap and reverse", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 28 }],
      presets: [
        { label: "Razmaci svuda", values: { s: "  the sky  is blue " } },
        { label: "LeetCode 1", values: { s: "the sky is blue" } },
        { label: "LeetCode 2", values: { s: "  hello world  " } },
        { label: "LeetCode 3", values: { s: "a good   example" } },
        { label: "Jedna reč", values: { s: "   rust  " } },
        { label: "Cifre i velika slova", values: { s: "Run 42 Times" } },
      ],
      parse(v) {
        const s = v.s.replace(/^"(.*)"$/, "$1");
        if (s.length > 26) throw new Error("s: za prikaz tekst sme da ima najviše 26 znakova.");
        if (!/^[A-Za-z0-9 ]*$/.test(s)) throw new Error("s: dozvoljena su samo engleska slova, cifre i razmaci.");
        if (!/[A-Za-z0-9]/.test(s)) throw new Error("s: treba bar jedna reč.");
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), n = 1 + r(26), gap = 1 + r(4);
        let s = Array.from({ length: n }, () => (r(6) < gap ? " " : "abcxyz19"[r(8)])).join("");
        if (!s.trim()) s = "a" + s.slice(1);
        return { s };
      },
      valid: ({ s }, ans) => ans === s.trim().split(/ +/).reverse().join(" "),
    },
    scenes: [task, lib, prepend, scan, inPlace],
    compare: {
      nLabel: "broj znakova",
      layouts: [["text", "kratke reči, po jedan razmak"], ["spaces", "kratke reči, 1 do 6 razmaka"], ["long", "reči od 100 do 400 slova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. Pravljenje ulaza i oslobađanje memorije se ne mere, a zauzimanje rezultata se meri.",
      verdictTitle: "Izabrano: čitanje od kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), v = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1000 ? `${v(ns)} ns` : `${v(ns / 1000)} µs`);
        const x = at("text", 10000), y = at("long", 10000), sp = at("spaces", 10000), small = at("text", 10);
        const loses = ["text", "spaces", "long"].flatMap((l) => bench[l].filter((r) => r.reverse_in_place < r.scan_from_end * 0.97).map((r) => `n = ${r.n} ${l === "text" ? "(kratke reči)" : l === "spaces" ? "(višak razmaka)" : "(duge reči)"}: ${t(r.scan_from_end)} prema ${t(r.reverse_in_place)}`));
        return `<p>Jedan prolaz zdesna, bez spiska i bez pomeranja. Za 10.000 znakova kratkih reči ${t(x.scan_from_end)}, a sa dugim rečima ${t(y.scan_from_end)}.</p>
        <ul><li><b>Zašto ne biblioteka:</b> pravi spisak reči, a <code>join</code> ga prolazi dvaput. Za 10.000 znakova ${t(x.split_rev_join)}, ${v(x.split_rev_join / x.scan_from_end)} puta duže.</li>
        <li><b>Zašto ne svaka reč na početak:</b> kvadratno vreme. Za 10.000 znakova ${t(x.prepend_words)}, ${v(x.prepend_words / x.scan_from_end)} puta duže.</li>
        <li><b>Zašto ne dva obrtanja:</b> isti red veličine za kratke reči (${t(x.reverse_in_place)} prema ${t(x.scan_from_end)}), ali svako slovo dira tri puta, pa je sa dugim rečima ${v(y.reverse_in_place / y.scan_from_end)} puta sporije. Prednost mu je O(1) dodatne memorije.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `od dva obrtanja, za više od 3 % na: ${loses.join("; ")}. To su kratki tekstovi, gde je zauzimanje nove memorije za rezultat skuplje od celog posla, i tekstovi sa mnogo razmaka (za 10.000 znakova ${t(sp.scan_from_end)} prema ${t(sp.reverse_in_place)}).` : `nigde za više od 3 %. Za tekst od 10 znakova ${t(small.scan_from_end)} prema ${t(small.reverse_in_place)} kod dva obrtanja.`}</li></ul>`;
      },
      article: [
        ["Sva brza su O(n), a razlika je u kopiranju", `
          <p>Tri rešenja su linearna, i sva tri na kraju imaju isti rezultat u memoriji. Razlikuju se po tome koliko puta dodirnu svako slovo:</p>
          <table><thead><tr><th>rešenje</th><th>dodatno</th><th>slovo se dira</th></tr></thead><tbody>
          <tr><td>podeli i spoji</td><td>spisak reči, 16 B po reči</td><td>čitanje, pa prepis</td></tr>
          <tr><td>od kraja</td><td>ništa osim rezultata</td><td>čitanje, pa prepis</td></tr>
          <tr><td>dva obrtanja</td><td>ništa</td><td>obrtanje, prepis, obrtanje</td></tr>
          <tr><td>svaka na početak</td><td>ništa osim rezultata</td><td>prepis, pa pomeranje za svaku sledeću reč</td></tr></tbody></table>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Običan program:</b> <code>s.split_whitespace().rev().collect::&lt;Vec&lt;_&gt;&gt;().join(" ")</code>. Jedan red, bez mesta za grešku; razlika od nekoliko mikrosekundi retko je važna.</li>
          <li><b>Mnogo tekstova, ili vruća petlja:</b> čitanje od kraja.</li>
          <li><b>Memorija je tesna, a ulaz se sme pokvariti:</b> dva obrtanja.</li>
          <li><b>Tekst sa našim slovima:</b> sva rešenja rade, jer seku samo na razmaku. Obrtanje u mestu radi i tu, jer se svaka reč obrće dvaput.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>rfind</code> umesto petlje bajt po bajt</b> u čitanju od kraja. Ista ideja; u probnom merenju brže za duge reči, a sporije za kratke.</li>
          <li><b>Stek ili <code>VecDeque</code> reči.</b> Reči se stave na stek i skidaju obrnutim redom. To je prvo rešenje sa drugom strukturom umesto <code>rev</code>.</li>
          <li><b><code>split(' ')</code> uz izbacivanje praznih delova.</b> Isto što i <code>split_whitespace</code>, samo duže.</li>
          <li><b>Regularni izraz.</b> Traži dodatnu biblioteku, a za ovako prosto pravilo nema prednosti.</li></ul>`],
      ],
    },
  });
})();
