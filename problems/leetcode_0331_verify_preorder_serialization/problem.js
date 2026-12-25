// Verify Preorder Serialization of a Binary Tree: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const partsOf = (n) => `${n} ${plural(n, "deo", "dela", "delova")}`;
  const spots = (n) => `${n} ${plural(n, "slobodno mesto", "slobodna mesta", "slobodnih mesta")}`;
  const answerText = (ok) => `Odgovor je <b>${code(ok)}</b>.`;

  // ---------- račun ----------
  const MAX_PARTS = 13, MAX_NUMBERS = 7;
  /**
   * Rasporedi delove u stablo, svaki na prvo slobodno mesto. `fill` je redni broj dela koji je mesto popunio,
   * `born` posle koliko delova mesto postoji, `end` deo kojim je celo podstablo završeno.
   */
  function grow(parts) {
    const all = [], make = (born, up, side) => { const n = { id: all.length, val: "", born, fill: Infinity, end: Infinity, up, side, left: null, right: null }; all.push(n); return n; };
    const root = make(0, null, ""), waiting = [root], free = [1];
    let used = 0;
    while (waiting.length && used < parts.length) {
      const n = waiting.pop();
      n.fill = used; n.val = parts[used];
      if (n.val === "#") n.end = used;
      else { n.left = make(used + 1, n, "left"); n.right = make(used + 1, n, "right"); waiting.push(n.right, n.left); }
      for (let up = n.up, child = n; up && child.end === used && up.right === child; child = up, up = up.up) up.end = used;
      used++;
      free.push(waiting.length);
    }
    return { root, all, used, free, extra: used < parts.length, missing: waiting.length, ok: used === parts.length && !waiting.length };
  }
  const sideOf = (n) => (n.up ? `${n.side === "left" ? "levo" : "desno"} od ${n.up.val}` : "na mestu korena");
  const hashes = (parts) => parts.filter((p) => p === "#").length;

  // ---------- crtanje ----------
  const SIZE = 30, WHERE = { y: 118, dy: 42, dx: 48, width: 690 }, H = 436;
  const head = (t) => mark.text("head", W / 2, 18, t, { anchor: "middle", cls: "label", size: 15 });
  const strip = (parts, look) => parts.map((p, i) => mark.cell("p" + i, (W - parts.length * 50 + 4) / 2 + i * 50, 36, 46, 34, p, { size: 16, state: look(i) }));
  /** Stablo posle prvih k delova; mesta koja još nisu popunjena su prazni isprekidani krugovi. */
  function partial(g, k, look) {
    const seen = new Set(g.all.filter((n) => n.born <= k).map((n) => n.id));
    const marks = tree.marks(g.root, { ...WHERE, size: SIZE, look: (n) => (n.fill < k ? { text: n.val, state: look(n), size: 14 } : { text: "", state: look(n) === "compare" ? "compare" : "ghost", edge: "ghost" }) });
    return marks.filter((m) => seen.has(Number(m.key.slice(1))));
  }
  /** f: k popunjenih, at aktivan čvor, look boja čvora, now aktivan deo, bad deo koji smeta. */
  const draw = (f, { parts }) => [head(f.head), ...strip(parts, (i) => (f.kinds ? (parts[i] === "#" ? "compare" : "active") : i === f.bad ? "compare" : i === f.now ? "active" : f.done ? "found" : i < f.k ? "seen" : "idle")),
    ...partial(grow(parts), f.k, (n) => (f.colors?.[n.id] ?? (f.done ? "found" : "seen")))];
  const colors = (...groups) => Object.fromEntries(groups.flatMap(([ids, state]) => ids.map((id) => [id, state])));
  const empties = (g) => g.all.filter((n) => n.fill === Infinity).map((n) => n.id);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li ovaj tekst opisuje jedno celo stablo", height: H,
    lead: "Tekst bi trebalo da bude zapis binarnog stabla redom <b>čvor, levo, desno</b>, sa tarabom na svakom praznom mestu. Proveri da li jeste, <b>bez pravljenja stabla</b>.",
    frames({ parts }) {
      const f = [], g = grow(parts), n = parts.length, h = hashes(parts), c = n - h, tally = h === c + 1;
      f.push({ k: 0, head: `${partsOf(n)}, razdvojeno zarezima`, say: `Zapis ima ${partsOf(n)}. Broj je čvor, a taraba prazno mesto. Isprekidani krug je mesto za koren: jedino mesto koje postoji pre nego što se išta pročita.` });
      if (g.used > 1) f.push({ k: 1, now: 0, colors: colors([[0], "active"]), head: `${parts[0]} je koren, i obećava dva podstabla`, say: `Prvi deo je ${parts[0]}, dakle koren. Iza njega mora da sledi <b>ceo</b> zapis levog podstabla, pa ceo zapis desnog. Dva nova isprekidana kruga su ta obećanja.` });
      f.push({ k: g.used, colors: colors([empties(g), "compare"]), bad: g.extra ? g.used : undefined, head: g.missing ? `nepopunjeno: ${g.missing}` : g.extra ? `celo posle ${g.used}. dela, a delova je ${n}` : "sva mesta su popunjena",
        say: g.missing ? `Kad se svi delovi rasporede redom, bez dela ${plural(g.missing, "ostaje", "ostaju", "ostaje")} još ${g.missing} ${plural(g.missing, "mesto", "mesta", "mesta")}. Zapis je prekinut pre kraja.` : g.extra ? `Svaki deo ide na prvo slobodno mesto. Posle ${g.used}. dela nijedno nije slobodno: stablo je celo. Za ${code(parts.slice(g.used).join(","))} mesta više nema.` : "Svaki deo je otišao na prvo slobodno mesto, i na kraju nijedno nije ostalo prazno." });
      f.push({ k: g.used, kinds: true, head: `brojeva: ${c}, taraba: ${h}`, colors: colors([empties(g), "ghost"], [g.all.filter((x) => x.val === "#").map((x) => x.id), "compare"], [g.all.filter((x) => x.val && x.val !== "#").map((x) => x.id), "active"]),
        say: `Stablo sa ${c} ${plural(c, "čvorom", "čvora", "čvorova")} ima tačno ${c + 1} ${plural(c + 1, "prazno mesto", "prazna mesta", "praznih mesta")}, a taraba je ${h}. ${!tally ? "Već to kaže da zapis nije ispravan." : g.ok ? `To se slaže, ali samo po sebi nije dovoljno: i ${code("1,#,#,2,#")} ima jednu tarabu više nego brojeva, a stablo je tu celo posle trećeg dela.` : "<b>Broj se slaže, a zapis ipak nije ispravan.</b> Prebrojavanje ne vidi redosled, i to je zamka ovog zadatka."}` });
      f.push({ k: g.used, done: g.ok, bad: g.extra ? g.used : undefined, colors: g.ok ? undefined : colors([empties(g), "compare"]), answer: String(g.ok), head: String(g.ok), say: `${answerText(g.ok)} ${g.ok ? "Zapis opisuje jedno stablo, i ništa preko njega." : g.extra ? "Iza celog stabla ne sme da stoji ništa." : "Svako obećano mesto mora da se popuni, makar tarabom."}` });
      return f;
    },
    draw,
    article: [
      ["Zadatak svojim rečima", `
        <p>Obilazak „čvor, levo, desno“ zove se <i>preorder</i>. Kad se u njega upišu i prazna mesta, od stabla nastane tekst, na primer:</p>
        <pre>"9,3,4,#,#,1,#,#,2,#,6,#,#"  ->  true
"1,#"                        ->  false   (nedostaje desno)
"9,#,#,1"                    ->  false   (jedinica je višak)</pre>
        <p>Dobija se samo tekst. Treba reći da li postoji stablo čiji je to zapis.</p>`],
      ["Kako izgleda ispravan zapis", `
        <p>Pravilo pominje samo sebe: zapis podstabla je <b>ili taraba, ili broj iza kog slede dva zapisa podstabla</b>. Ceo tekst mora da bude tačno jedan takav zapis.</p>
        <p>Dve su vrste grešaka. Tekst stane pre nego što su sva obećana podstabla stigla, ili se nastavi pošto je stablo već celo. Trećih nema: kakav god bio sledeći deo, dok ima slobodnog mesta, on na njega staje.</p>`],
      ["Zamka: taraba je za jednu više", `
        <p>Stablo sa n čvorova ima 2n mesta za decu. Na n − 1 od njih su čvorovi, jer svaki osim korena ima roditelja, pa ostaje n + 1 prazno. Zato ispravan zapis uvek ima jednu tarabu više nego brojeva.</p>
        <p>Obrnuto ne važi. Početni primer ima 4 broja i 5 taraba, a stablo se zatvori već posle sedmog dela. Broj taraba mora da pretekne brojeve <b>prvi put baš na kraju</b>, ne ranije.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 10.000 znakova.</li>
        <li>Delovi su celi brojevi od 0 do 100 i tarabe, razdvojeni zarezom.</li>
        <li>Zarezi su uvek na svom mestu: nema ${code("1,,3")}, i nema zareza na kraju. Proverava se samo stablo, a ne pravopis.</li></ul>
        <p>Vrednosti su nevažne. Bitno je samo da li je deo broj ili taraba.</p>`],
      ["Odakle ovakav tekst", `
        <p>To je jedna od poruka iz zadatka <a href="../leetcode_0297_serialize_deserialize_binary_tree/index.html#preorder">Serialize and Deserialize Binary Tree</a>. Tamo se iz ispravne poruke pravi stablo. Ovde se poruci ne veruje, pa se prvo proverava. Više o tome je na stranici ${concept("serijalizacija", "Serijalizacija")}.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const recursion = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursion", technique: ["Recursion", "Recursive descent parsing"], title: "Čitaj kao da praviš stablo, ali ga ne pravi", height: H,
    time: "O(n)", space: "O(h)",
    lead: "Jedan poziv potroši tačno jedno podstablo: tarabu, ili broj i još dva podstabla. Na slici su narandžasti čvorovi čiji pozivi još traju.",
    pro: "Kod je prepisano pravilo zapisa, i lako se dopuni da stablo zaista i napravi", con: "Otvoreni pozivi prate dubinu stabla, a ona dolazi iz tuđeg teksta",
    why: [["Prednost", "Isti oblik kao čitanje u zadatku 297, samo bez čvorova."], ["Mana", "Tekst od samih brojeva otvori po jedan poziv za svaki."]],
    frames({ parts }) {
      const f = [], g = grow(parts), by = new Map(g.all.map((n) => [n.fill, n]));
      f.push({ k: 0, head: "otvorenih poziva: 1", hl: ["subtree(&mut parts) && parts.next().is_none()"], say: "Prvi poziv traži jedno celo podstablo, od korena. Delove uzima iz iteratora koji svi pozivi dele." });
      let numbers = 0, blanks = 0;
      const open = (i) => g.all.filter((n) => n.fill <= i && n.end > i && n.val !== "#").map((n) => n.id);
      for (let i = 0; i < g.used; i++) {
        const n = by.get(i), wait = open(i), closed = g.all.filter((x) => x.end === i && x.id !== n.id).sort((a, b) => b.fill - a.fill), number = n.val !== "#";
        f.push({ k: i + 1, now: i, colors: colors([wait, "compare"], [closed.map((x) => x.id), "found"], [[n.id], "active"]), head: `otvorenih poziva: ${wait.length}`, hl: [number ? "Some(_) => subtree(parts) && subtree(parts)," : 'Some("#") => true,'],
          say: number ? (numbers++ ? `${n.val} je čvor, ${sideOf(n)}. I njegov poziv sada čeka dva podstabla.` : `${n.val} je broj, dakle koren. Poziv se ne završava, nego redom traži levo, pa desno podstablo.`)
            : `${blanks++ ? `Taraba, ${sideOf(n)}: prazno.` : `Taraba, ${sideOf(n)}: to je <b>ceo</b> zapis praznog podstabla, pa poziv odmah vraća ${code("true")}.`}${closed.length ? ` Time ${closed.length === 1 ? "je ceo čvor" : "su celi čvorovi"} ${closed.map((x) => x.val).join(", ")}${closed.length > 1 ? ", jer je to poslednje što se na svakom čekalo" : ", jer su mu stigla oba podstabla"}.` : ""}` });
      }
      if (g.missing) f.push({ k: g.used, answer: "false", colors: colors([open(g.used - 1), "compare"], [[g.all.filter((n) => n.fill === Infinity).sort((a, b) => b.born - a.born || a.id - b.id)[0].id], "compare"]), head: "false", hl: ["None => false,"], say: `Neki poziv traži svoje podstablo, a ${code("next()")} vraća ${code("None")}: tekst je gotov. Zato on vraća ${code("false")}, a ${code("&&")} to prenese kroz sve otvorene pozive. ${answerText(false)}` });
      else if (g.extra) f.push({ k: g.used, bad: g.used, answer: "false", head: "false", hl: ["parts.next().is_none()"], say: `Prvi poziv je uspeo, ali u iteratoru je ostalo ${code(parts.slice(g.used).join(","))}. Bez ove poslednje provere bi odgovor bio pogrešan. ${answerText(false)}` });
      else f.push({ k: g.used, done: true, answer: "true", head: "true", hl: ["parts.next().is_none()"], say: `Prvi poziv je uspeo, a u iteratoru nema više ničega. ${answerText(true)}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>Pravilo „taraba, ili broj i još dva podstabla“ prevede se u funkciju koja radi baš to: uzme jedan deo, i ako je broj, pozove samu sebe dvaput. To je ${concept("rastavljanje-po-gramatici", "rastavljanje po gramatici")} u najkraćem obliku.</p>
        <p>U zadatku 297 ista funkcija usput pravi čvorove. Ovde vraća samo da li je uspela.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: poziv vrati ${code("true")} tačno onda kad delovi od tekućeg mesta počinju zapisom nekog podstabla, i tada potroši baš taj zapis. Za tarabu je očigledno. Za broj važi jer po istoj tvrdnji prvi poziv potroši tačno levo, pa drugi počinje na početku desnog.</p>
        <p>Ceo tekst je ispravan kad prvi poziv uspe, a posle njega ništa ne ostane.</p>`],
      ["Zašto && ovde sme da preskoči desnu stranu", `
        <p>Kad levi poziv vrati ${code("false")}, desni se ne izvrši. Levi može da ne uspe samo zato što je tekst potrošen, pa ni desni ne bi imao šta da pročita. Rezultat je isti, a pozivi se odmah zatvaraju.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen ostatak.</b> Bez ${code("parts.next().is_none()")} bi ${code("9,#,#,1")} prošlo kao ispravno.</li>
        <li><b>Svaki poziv svoj iterator.</b> Zato se prosleđuje ${code("&mut")}: svi pozivi pomeraju isti, i desno počinje tamo gde je levo stalo.</li></ul>`],
      ["Složenost i dubina", `
        <p><b>Vreme, O(n)</b>: svaki deo se uzme jednom. <b>Memorija, O(h)</b>, za otvorene pozive. Najdublji slučaj je tekst od samih brojeva, ${code("1,1,1,…")}: u 10.000 znakova staje 5.000 brojeva, pa i 5.000 otvorenih poziva. Test to pušta i bez optimizacija, na niti sa podrazumevanim ${code("stack")}-om od 2 MB.</p>
        <p>Kad dužina teksta nije ograničena, ovakva provera može da obori program baš na poruci koju je trebalo da odbije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Some(\"#\")")} poredi sadržaj teksta pravo u obrascu, jer su delovi tipa ${code("&str")}. Vidi ${concept("match", "match")}.</li>
        <li>${code("&mut impl Iterator<Item = &'a str>")} prima bilo koji iterator nad delovima teksta. Oznaka ${code("'a")} kaže da delovi žive koliko i sam tekst, a ne koliko pozajmica iteratora. Vidi ${concept("impl-iterator", "impl Iterator")}.</li>
        <li>${concept("split", "split")} ništa ne kopira: svaki deo je pogled u početni tekst.</li></ul>`],
    ],
  };

  // ---------- 2. sažimanje ----------
  const folding = {
    id: "sazimanje", tab: "2. Sažimanje", name: "Sažimanje na steku", file: "folding", technique: ["Bottom-up tree recursion"], title: "Broj sa dve tarabe postaje jedna taraba", height: 292,
    time: "O(n)", space: "O(h)",
    lead: "Na steku taraba znači „ovde je jedno celo podstablo“. Kad se na broj naslažu dva takva, sve troje je opet jedno celo podstablo, pa se zameni jednom tarabom.",
    pro: "Bez rekurzije, i vidi se kako se stablo zatvara odozdo naviše", con: "Stek pamti cele delove, a od njih je potreban samo broj",
    why: [["Prednost", "Dubina ne troši stack programa."], ["Mana", "Svaki broj ode na stek i vrati se sa njega, samo da bi nestao."]],
    frames({ parts }) {
      const f = [], stack = [], snap = (o) => f.push({ stack: stack.map((x) => ({ ...x })), ...o });
      const PUSH = "stack.push(part);", FOLD = 'while part == "#" && stack.last() == Some(&"#") {';
      let id = 0, folds = 0, numbers = 0, lefts = 0;
      snap({ hl: ["let mut stack: Vec<&str> = Vec::new();"], say: "Stek je prazan. Ispravan zapis će se na kraju ceo sažeti u jednu jedinu tarabu." });
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (stack.length === 1 && stack[0].t === "#") {
          snap({ now: i, bad: true, answer: "false", part: p, hl: ['if stack == ["#"] {'], say: `Na steku je samo jedna taraba, dakle stablo je celo, a stiže još ${code(p)}. Ono nema kome da pripadne. ${answerText(false)}` });
          return f;
        }
        while (p === "#" && stack.at(-1)?.t === "#") {
          const num = stack.at(-2).t;
          snap({ now: i, part: p, fold: true, note: `${num}, #, #   →   #`, hl: [FOLD], say: folds++ ? `Opet dve tarabe na broju: ${num} sada ima oba podstabla, i zamenjuje se tarabom.` : `Na vrhu je gotovo levo podstablo broja ${num}, a upravo je stiglo i desno. Čvor ${num} je ceo. Skidaju se i taraba i broj, a sve troje postaje <b>jedna</b> taraba.` });
          stack.pop(); stack.pop();
        }
        stack.push({ t: p, id: id++ });
        const top = stack.at(-2);
        snap({ now: i, fresh: true, hl: [PUSH], say: p !== "#" ? (numbers++ ? `Broj ${p} ide na stek${top.t === "#" ? `. Levo od ${stack.at(-3).t} je gotovo, pa je ovo početak desnog` : ""}.` : `Broj ${p} ide na stek i čeka svoja dva podstabla.`) : !top ? "Na steku je samo jedna taraba: celo stablo je sažeto." : `Ispod je broj ${top.t}, pa je ova taraba njegovo levo podstablo${lefts++ ? "." : ". Desno još nije stiglo, i ona zasad ostaje na steku."}` });
      }
      const ok = stack.length === 1 && stack[0].t === "#";
      snap({ done: ok, answer: String(ok), note: String(ok), missing: !ok, hl: ["pub fn is_valid_serialization"], say: `Delova više nema. ${ok ? "Na steku je samo jedna taraba, dakle jedno celo stablo." : `Na steku ${plural(stack.length, "je", "su", "je")} još ${partsOf(stack.length)}, a trebalo bi da bude samo jedna taraba. Neki broj nije dobio oba podstabla.`} ${answerText(ok)}` });
      return f;
    },
    draw(f, { parts }) {
      const n = f.stack.length, X = (i) => (W - parts.length * 50 + 4) / 2 + i * 50;
      return [head(`na steku: ${n}`), ...strip(parts, (i) => (i === f.now ? (f.bad ? "compare" : "active") : i < (f.now ?? (f.answer ? parts.length : 0)) ? "seen" : "idle")),
        mark.text("sl", X(0), 116, "stek, vrh je desno", { cls: "label", size: 14 }),
        ...f.stack.map((x, i) => mark.cell("s" + x.id, X(i), 126, 46, 40, x.t, { size: 18, state: f.done ? "found" : f.missing ? "compare" : f.fold && i >= n - 2 ? "compare" : f.fresh && i === n - 1 ? "active" : "seen" })),
        ...(n ? [] : [mark.text("se", X(0), 151, "prazan", { cls: "label", size: 15 })]),
        ...(f.part ? [mark.text("pl", X(0), 200, "deo koji je stigao", { cls: "label", size: 14 }), mark.cell("part", X(0), 210, 46, 40, f.part, { size: 18, state: f.bad ? "compare" : "active" })] : []),
        ...(f.note ? [mark.text("note", W / 2, 278, f.note, { anchor: "middle", cls: "strong", size: 18 })] : [])];
    },
    article: [
      ["Ideja", `
        <p>List je broj iza kog slede dve tarabe. Kad se on precrta i zameni jednom tarabom, dobije se zapis manjeg stabla, onog bez tog lista. Ponavljanjem se svako ispravno stablo svede na jednu tarabu.</p>
        <p>Traženje listova po celom tekstu bi tražilo mnogo prolaza. ${concept("stek", "Stek")} to uradi u jednom: čim list postane potpun, njegova tri dela su na vrhu.</p>`],
      ["Zašto je tačno", `
        <p>Zamena ne menja odgovor. Celo podstablo i prazno podstablo se u zapisu ponašaju isto: i jedno i drugo popuni jedno obećano mesto. Zato je tekst pre zamene ispravan tačno onda kad je ispravan i posle nje.</p>
        <p>Na kraju ostaje tekst u kom nema šta da se sažme. Od ispravnih je takav samo ${code("#")}.</p>`],
      ["Zašto se ispod dve tarabe uvek nalazi broj", `
        <p>Petlja skida dva člana i ne proverava šta je drugi. To sme, jer se dve tarabe nikad ne nađu jedna do druge na steku: čim druga stigne, sažimanje se izvrši. A taraba na samom dnu znači celo stablo, i tada provera na početku kruga već vrati ${code("false")}.</p>
        <p>Bez te provere bi za ${code("#,#")} drugi ${code("pop")} skidao sa praznog steka, i pogrešan tekst bi mogao da prođe.</p>`],
      ["Koliko se puta sažima", `
        <p>Unutrašnja petlja ume da se okrene više puta za jedan deo, jer sažet čvor može da bude desno podstablo svog roditelja. Ukupno se ipak ne okrene više puta nego što ima brojeva: svaki okret skine jedan broj, a skinut se ne vraća. Zato je <b>vreme O(n)</b>.</p>
        <p><b>Memorija, O(h)</b>: za svakog otvorenog pretka na steku su najviše dva člana, on i njegovo gotovo levo podstablo.</p>`],
      ["Šta stek zapravo pamti", `
        <p>Vrednosti brojeva se nigde ne koriste. Od celog steka je važno samo koliko još podstabala nedostaje, a to je jedan broj. Tako nastaje treće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code('stack == ["#"]')} poredi ${code("Vec<&str>")} sa nizom od jednog člana, i dužinu i sadržaj.</li>
        <li>${code('stack.last() == Some(&"#")')} radi i kad je stek prazan, jer je tada levo ${code("None")}. Vidi ${concept("push-i-pop", "push i pop")}.</li></ul>`],
    ],
  };

  // ---------- 3. slobodna mesta ----------
  const freeSpots = {
    id: "slobodna_mesta", tab: "3. Slobodna mesta", name: "Broj slobodnih mesta", file: "free_spots", best: true, technique: ["Counting", "Serialization"], title: "Broj donese jedno mesto više, taraba jedno manje", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Isprekidani krugovi su mesta koja čekaju svoj deo. Broj zauzme jedno i donese dva, a taraba samo zauzme jedno. Stablo je celo kad slobodnih više nema, i to mora da se desi <b>tačno na kraju</b>.",
    pro: "Jedan broj umesto steka i jedan prolaz kroz znakove, bez sečenja teksta", con: "Kaže samo da li je zapis ispravan, a ne i kom čvoru šta nedostaje",
    why: [["Zašto je izabrano", "Isto vreme O(n), a memorija ne zavisi ni od dužine ni od dubine."], ["Ključ", "Nije važno koja su mesta slobodna, nego samo koliko ih je."]],
    frames({ parts }) {
      const f = [], g = grow(parts), by = new Map(g.all.map((n) => [n.fill, n]));
      f.push({ k: 0, head: "slobodnih mesta: 1", hl: ["let mut free = 1;"], say: "Pre prvog dela postoji jedno slobodno mesto, ono za koren. Prazno stablo, sama taraba, popuniće baš njega." });
      let numbers = 0, blanks = 0;
      for (let i = 0; i < g.used; i++) {
        const n = by.get(i), was = g.free[i], now = g.free[i + 1], number = n.val !== "#";
        f.push({ k: i + 1, now: i, colors: colors([[n.id], "active"]), head: `slobodnih mesta: ${was} ${number ? "+" : "−"} 1 = ${now}`, hl: [number ? "free += 1;" : "free -= 1;"],
          say: number ? (numbers++ ? `${n.val} staje ${sideOf(n)}, i donosi dva nova mesta. Slobodnih je ${now}.` : `${n.val} zauzme jedno mesto, a donese dva, za levo i desno dete. Ukupno je jedno više: ${now}.`) : now === 0 ? `Taraba, ${sideOf(n)}, zauzme poslednje slobodno mesto. <b>Stablo je celo.</b>` : `Taraba, ${sideOf(n)}${blanks++ ? "" : ", zauzme mesto i ne donosi nova"}. ${plural(now, "Ostaje", "Ostaju", "Ostaje")} ${spots(now)}.` });
      }
      if (g.extra) f.push({ k: g.used, bad: g.used, answer: "false", head: "false", hl: ["if free == 0 {"], say: `Slobodnih mesta nema, a tekst se nastavlja sa ${code(parts[g.used])}. Ostatak ne mora ni da se čita: ništa kasnije ne može da otvori novo mesto. ${answerText(false)}` });
      else f.push({ k: g.used, done: g.ok, colors: g.ok ? undefined : colors([empties(g), "compare"]), answer: String(g.ok), head: String(g.ok), hl: ["pub fn is_valid_serialization"], say: g.ok ? `Tekst je gotov baš kad je nestalo slobodnih mesta. ${answerText(true)}` : `Tekst je gotov, a ${plural(g.missing, "čeka", "čekaju", "čeka")} još ${spots(g.missing)}. ${answerText(false)}` });
      return f;
    },
    draw,
    article: [
      ["Ideja", `
        <p>U ovom redosledu sledeći deo uvek ide na <b>prvo</b> slobodno mesto, pa nema šta da se bira. Zato o delu stabla koji je već pročitan treba znati samo jedno: koliko mesta još čeka.</p>
        <p>Broj zauzme jedno i donese dva, dakle +1. Taraba zauzme jedno, dakle −1.</p>`],
      ["Zašto je tačno", `
        <p>Dok je slobodnih bar jedno, svaki deo može da stane, pa greške još nema. Kad ih je nula, stablo je celo, i svaki sledeći deo je višak. Ako tekst stane ranije, ostala su nepopunjena mesta. Ispravan je tačno onda kad se nula pojavi prvi put posle poslednjeg dela.</p>`],
      ["Dve provere, i obe su potrebne", `
        <ul><li><b>Usput:</b> ${code("free == 0")} pre novog dela. Bez nje bi ${code("1,#,#,2,#")} prošlo: brojač ide 1, 2, 1, 0, 1, 0 i na kraju je nula.</li>
        <li><b>Na kraju:</b> ${code("free == 0")}. Bez nje bi prošlo ${code("1,#")}, gde jedno mesto čeka.</li></ul>
        <p>Isto važi i za zagrade jedne vrste: broj otvorenih ne sme usput da padne ispod nule, i na kraju mora da bude nula. Broj je tu otvorena zagrada, a taraba zatvorena.</p>`],
      ["Zašto se tekst ne seče", `
        <p>Od celog dela je važno samo da li je taraba, a to se vidi iz njegovog prvog znaka. Zato petlja ide kroz znakove i gleda samo one iza zareza. Cifre posle prve se preskoče.</p>
        <p>To nije sitnica: ${concept("split", "split")} za svaki deo iznova traži zarez, a delovi ovde imaju jedan do tri znaka. Izmereno je i takvo rešenje; brojke su u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz, a kod viška se staje čim se on pojavi. <b>Memorija, O(1)</b>: jedan broj i jedna oznaka, i za lanac od hiljadu nivoa.</p>
        <p>Brojač ne može da se prelije: poraste najviše za jedan po delu, a delova je najviše 5.000.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("as-bytes", "as_bytes")} daje znakove kao bajtove bez kopiranja. Ispravno je jer su cifre, zarez i taraba po jedan bajt.</li>
        <li>${code("b'#'")} je taj bajt zapisan kao znak, tipa ${code("u8")}.</li>
        <li>Vrednost ${code("starts")} na početku je ${code("true")}, jer prvi deo nema zarez ispred sebe.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 331, title: "Verify Preorder Serialization of a Binary Tree", difficulty: "Srednje", url: "https://leetcode.com/problems/verify-preorder-serialization-of-a-binary-tree/",
    meta: {
      date: "2026-12-25",
      card: "stablo",
      summary: "Da li je tekst ispravan zapis binarnog stabla redom čvor, levo, desno? Stablo se ne pravi.",
      topics: ["Binary tree", "Strings"],
      techniques: ["Bottom-up tree recursion", "Counting", "Recursion", "Recursive descent parsing", "Serialization"],
      structures: ["Binary tree", "Stack", "String"],
      rust: ["as_bytes", "impl Iterator", "Lifetimes", "match", "push and pop", "split"],
    },
    input: {
      fields: [{ id: "s", label: "zapis", size: 40 }],
      presets: [
        { label: "Zamka: broj taraba se slaže", values: { s: "4,2,#,7,#,#,#,1,#" } },
        { label: "LeetCode 1", values: { s: "9,3,4,#,#,1,#,#,2,#,6,#,#" } },
        { label: "LeetCode 2: nedostaje desno", values: { s: "1,#" } },
        { label: "LeetCode 3: višak na kraju", values: { s: "9,#,#,1" } },
        { label: "Prazno stablo", values: { s: "#" } },
        { label: "Samo brojevi", values: { s: "1,2,3,4,5" } },
        { label: "Lanac ulevo", values: { s: "1,2,3,4,5,#,#,#,#,#,#" } },
      ],
      parse(q) {
        const parts = q.s.replace(/\s/g, "").split(",");
        if (parts.some((p) => !/^(#|\d+)$/.test(p) || Number(p) > 100)) throw new Error("zapis: između zareza stoji ili # ili ceo broj od 0 do 100.");
        const clean = parts.map((p) => (p === "#" ? p : String(Number(p))));
        if (clean.length > MAX_PARTS) throw new Error(`zapis: za prikaz treba najviše ${MAX_PARTS} delova.`);
        if (clean.length - hashes(clean) > MAX_NUMBERS) throw new Error(`zapis: za prikaz treba najviše ${MAX_NUMBERS} brojeva.`);
        return { parts: clean };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), parts = [];
        let numbers = r(6), open = 1;
        while (open) if (numbers && (open === 1 || r(2))) { parts.push(String(r(101))); numbers--; open++; } else { parts.push("#"); open--; }
        const kind = r(5);
        if (kind === 0 && parts.length > 1) parts.pop();
        else if (kind === 1) parts.push(["#", "8"][r(2)]);
        else if (kind === 2) { const [a, b] = [r(parts.length), r(parts.length)]; [parts[a], parts[b]] = [parts[b], parts[a]]; }
        return { parts };
      },
      /** Nezavisno od scena: list (broj i dve tarabe) se u tekstu menja tarabom, dok god ga ima. */
      valid({ parts }, answer) {
        let text = parts.join(","), before;
        do { before = text; text = text.replace(/\d+,#,#/, "#"); } while (text !== before);
        return answer === String(text === "#");
      },
    },
    scenes: [task, recursion, folding, freeSpots],
    compare: {
      nLabel: "broj čvorova", race: [10, 100, 1000, 2000],
      layouts: [["random", "ispravan, nasumičan"], ["chain", "ispravan, lanac ulevo"], ["short", "višak posle desetine"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi tekst, sa brojevima od 0 do 100. U vreme ulazi i oslobađanje teksta, jednako za sva rešenja. Najviše 2.000 čvorova, jer duži zapis ne bi stao u dozvoljenih 10.000 znakova.",
      verdictTitle: "Izabrano: broj slobodnih mesta",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { recursion: "rekurzija", folding: "sažimanje" }, kinds = { random: "nasumičan", chain: "lanac", short: "višak" };
        const N = 2000, r = at("random", N), c = at("chain", N), s = at("short", N);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.free_spots * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[k])} prema ${t(o.free_spots)}`)));
        return `<p>Jedino ima O(1) memorije, a i najbrže je: zapis nasumičnog stabla sa ${num(N)} čvorova proveri za ${t(r.free_spots)}.</p>
        <ul><li><b>Zašto ne rekurzija:</b> ${t(r.recursion)}, odnos ${x(r.recursion, r.free_spots)}, a na lancu ${x(c.recursion, c.free_spots)}. Važnije od toga je što dubinu poziva određuje onaj ko je poslao tekst.</li>
        <li><b>Zašto ne sažimanje:</b> ${t(r.folding)}, odnos ${x(r.folding, r.free_spots)}. Na stek stavlja delove čiji sadržaj niko ne čita.</li>
        <li><b>Koliko donosi to što se tekst ne seče:</b> isti brojač nad delovima iz ${code("split")} traje ${t(r.split)}, dakle ${x(r.split, r.free_spots)} puta duže od izabranog. Prema rekurziji je to ${x(r.recursion, r.split)} puta kraće. Ideja i način čitanja teksta zajedno prave celu razliku.</li>
        <li><b>Višak:</b> sva tri staju čim se stablo zatvori, pa im je na takvom tekstu potrebno ${t(s.recursion)}, ${t(s.folding)} i ${t(s.free_spots)}.</li>
        <li><b>Gde izabrano gubi u brzini:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom rasporedu i veličini"}.</li></ul>`;
      },
      article: [
        ["Šta se pamti o pročitanom delu", `
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>višak se vidi kad</th><th>manjak se vidi kad</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>otvorene pozive</td><td>posle prvog poziva nešto ostane</td><td>${code("next()")} vrati ${code("None")}</td></tr>
          <tr><td>sažimanje</td><td>stek delova</td><td>na steku je samo taraba, a stiže još</td><td>na kraju nije ostala samo taraba</td></tr>
          <tr><td>slobodna mesta</td><td>jedan broj</td><td>slobodnih je nula, a stiže još</td><td>na kraju nije nula</td></tr></tbody></table>
          <p>Sva tri broje isto. Kod rekurzije je broj slobodnih mesta raspoređen po otvorenim pozivima, a kod sažimanja po steku.</p>`],
        ["Kad poruka stiže u delovima", `
          <p>Brojač zna i <b>gde se stablo završava</b>, pre nego što stigne ostatak. Zato može da se koristi i kad stabla dolaze jedno za drugim u istom toku: čim slobodnih bude nula, jedno je gotovo, a sledeći deo je koren narednog. Dužina ne mora da piše ispred poruke, kao kod ${concept("prefiks-duzine", "prefiksa dužine")}.</p>`],
        ["Više od dvoje dece", `
          <p>Isto radi za svako stablo u kom uz čvor piše koliko dece ima. Čvor sa k dece zauzme jedno mesto i donese k, pa se brojač promeni za k − 1. Broj ovde je čvor sa dvoje dece, a taraba čvor bez dece. Primer sa kodom je na stranici ${concept("serijalizacija", "Serijalizacija")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brojanje od kraja.</b> Otpozadi taraba dodaje jedno gotovo podstablo, a broj od dva gotova napravi jedno. Uslov je da ih broj uvek zatekne bar dva, i da na kraju ostane jedno. Ista cena, ali se mora pročitati ceo tekst i kad je višak na početku.</li>
          <li><b>Zamena u tekstu.</b> Dok god postoji ${code("broj,#,#")}, zameni ga sa ${code("#")}. To je sažimanje bez steka; svaki prolaz prepisuje tekst, pa je najgori slučaj O(n²). Na ovoj stranici tako radi nezavisna provera odgovora.</li>
          <li><b>Napravi stablo, pa ga ponovo zapiši.</b> Tačno je ako se tekstovi poklope, ali zauzima memoriju za svaki čvor, a zadatak izričito traži da se to izbegne.</li></ul>`],
      ],
    },
  });
})();
