// Tenth Line: kadrovi i crtanje. Shell zadatak; motor u shared/lc.js, provera u scripts/dev/shell_check.mjs.
(() => {
  const { mark, esc } = LC;
  const K = 10;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsWord = (n) => `${n} ${noun(n, "red", "reda", "redova")}`;
  const quote = (l) => (l === "" ? "prazan red" : `<b>${esc(l)}</b>`);
  const tenth = (lines) => lines.slice(K - 1, K);

  // ---------- raspored ----------
  const RH = 24, Y = 50, W = 110;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  const cell = (key, x, y, t, state, w = W) => mark.cell(key, x, y, w, RH - 4, t === "" ? "(prazan)" : t, { size: 12, state });
  /** Fajl kao spisak redova sa rednim brojevima. Redni broj nije deo fajla, zato stoji van polja. */
  const file = (key, x, title, lines, look) => [label(`${key}t`, x, 30, title), ...lines.flatMap((l, i) => [label(`${key}n${i}`, x + 20, Y + i * RH + 14, String(i + 1), { anchor: "end" }), cell(`${key}${i}`, x + 28, Y + i * RH, l, look(i))])];
  const rowY = (i) => Y + i * RH + 10;
  const result = (x, lines, title = "izlaz") => [label("ot", x, 30, title), ...(lines.length ? lines.map((l, i) => cell(`o${i}`, x, Y + i * RH, l, "found")) : [label("on", x, Y + 14, "(ništa)")])];
  const HEIGHT = 400;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Deseti od početka nije isto što i poslednji od prvih deset", height: HEIGHT, fromLeft: true,
    lead: "Iz fajla treba ispisati samo deseti red. Ako fajl ima manje od deset redova, ne ispisuje se ništa.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Fajl se zove ${code("file.txt")}. Izlaz je tačno jedan red, deseti po redu, ili ništa. Uz zadatak, koliko ga se sećamo, idu i dva dodatna pitanja: šta se dešava kad je fajl kraći od deset redova, i na koliko različitih načina to može da se uradi.</p>`],
      ["Ključno zapažanje", `
        <p>„Deseti“ može da se odredi na dva načina, koja izgledaju isto:</p>
        <ul><li>uzmi prvih deset redova, pa <b>poslednji</b> od njih;</li>
        <li>preskoči prvih devet redova, pa uzmi <b>prvi</b> od ostatka.</li></ul>
        <p>Kad fajl ima bar deset redova, odgovor je isti. Kad ima sedam, „prvih deset“ je svih sedam, i poslednji od njih postoji: to je sedmi red. Prvi način ga ispiše kao da je deseti. Drugi način preskoči sve i ne ostane mu ništa, što je tačno.</p>`],
      ["Zašto se ta greška teško primeti", `
        <p>Nema poruke, i izlaz izgleda kao pravi red iz fajla. Na svakom dovoljno dugačkom fajlu sve radi. Greška se vidi tek na kratkom, pa je baš njega prvo trebalo probati.</p>`],
      ["Drugo pitanje: gde stati", `
        <p>Posle desetog reda ništa u fajlu više ne utiče na odgovor. Fajl od milion redova i fajl od jedanaest redova traže isti posao, ako se čitanje zaustavi. Sva tri rešenja na ovoj stranici staju.</p>`],
      ["Kako se ovde proverava", `
        <p>Sve tri skripte su pokrenute u bash-u 5.2 (GNU sed 4.9, coreutils 9.1), nad primerima sa stranice i nad slučajnim fajlovima od nula do četrnaest redova, i izlaz je upoređen sa animacijom. Tekst zadatka je napisan po sećanju, a na LeetCode nije poslato ništa. Vreme nije mereno.</p>`],
    ],
    frames({ lines }) {
      const n = lines.length, long = n >= K, cut = long ? lines.slice(0, 7) : lines, answer = tenth(lines), last = cut.at(-1);
      const base = { lines, cut, long };
      const f = [{ ...base, step: 0, say: long ? `Fajl ima ${rowsWord(n)}. Brojevi levo nisu deo fajla: koji je red deseti, zna se tek kad se redovi prebroje od početka.` : `Fajl ima ${rowsWord(n)}, dakle desetog reda nema. Ispravan izlaz je prazan.` }];
      if (long) f.push({ ...base, step: 1, say: `Prvi način: ${code("head -n 10")} uzme prvih deset redova, a ${code("tail -n 1")} poslednji od njih. Dobija se ${quote(answer[0])}, i to je tačno.` });
      f.push({ ...base, step: 2, say: n ? `${long ? "Isti način, a fajl je skraćen na sedam redova" : `Prvi način: ${code("head -n 10")}, pa ${code("tail -n 1")}`}. „Prvih deset“ je sada ceo fajl, a poslednji od njih je ${cut.length}. red. Ispiše se ${quote(last)}, kao da je deseti. <b>To je pogrešno.</b>` : `Prvi način: ${code("head -n 10")}, pa ${code("tail -n 1")}. Fajl je prazan, pa ovde izuzetno nema šta pogrešno da se ispiše.` });
      f.push({ ...base, step: 3, say: `Drugi način: preskoči devet redova, pa uzmi prvi od ostatka. ${long ? "U dugačkom fajlu to je isti red, a u kratkom" : "Ovde"} ne ostaje ništa, pa se ništa i ne ispiše. Baš to se traži.` });
      f.push({ ...base, step: 4, answer, say: long ? `Odgovor je deseti red: ${quote(answer[0])}.${n > K ? ` ${noun(n - K, "Red", "Redovi", "Redovi")} posle njega ništa ne ${n - K === 1 ? "menja" : "menjaju"}, pa ne ${n - K === 1 ? "mora" : "moraju"} ni da se čita${n - K === 1 ? "" : "ju"}.` : ""}` : "Odgovor je prazan izlaz." });
      return f;
    },
    draw(f) {
      const { lines, cut, long, step } = f, n = lines.length, m = [];
      m.push(...file("a", 10, "file.txt", lines, (i) => (step === 1 ? (i === K - 1 ? "found" : i < K ? "active" : "dim") : step === 2 ? (long ? "dim" : i === n - 1 ? "compare" : "active") : step === 3 ? (i < K - 1 ? "dim" : i === K - 1 ? "found" : "seen") : step === 4 ? (i === K - 1 ? "found" : "dim") : "idle")));
      if (long && (step === 2 || step === 3)) m.push(...file("b", 190, "skraćen na 7 redova", cut, (i) => (step === 3 ? "dim" : i === cut.length - 1 ? "compare" : "active")));
      const box = (key, y, title, rows) => [label(`${key}t`, 400, y, title), ...rows.flatMap(([name, val, state], i) => [label(`${key}n${i}`, 400, y + 25 + i * 28, name), cell(`${key}v${i}`, 520, y + 10 + i * 28, val, state, 130)])];
      const good = long ? lines[K - 1] : "(ništa)", wrong = cut.length ? cut.at(-1) : "(ništa)";
      if (step >= 1 && step < 4) m.push(...box("h", 50, "head -n 10 | tail -n 1", [...(long ? [["ceo fajl", good, "found"]] : []), ...(step >= 2 ? [[long ? "kraći fajl" : "ovaj fajl", wrong, cut.length ? "compare" : "found"]] : [])]));
      if (step === 3) m.push(...box("g", 160, "tail -n +10 | head -n 1", [...(long ? [["ceo fajl", good, "found"]] : []), [long ? "kraći fajl" : "ovaj fajl", "(ništa)", "found"]]));
      if (step === 4) m.push(...result(400, f.answer));
      return m;
    },
  };

  // ---------- 1. sed ----------
  const sedQuit = {
    id: "sed", tab: "1. sed i izlazak", name: "sed koji staje na desetom", file: "sed_quit", best: true, technique: [],
    title: "Broj redove i prestani čim stigneš do desetog", height: HEIGHT, fromLeft: true, time: "O(k)", space: "O(L)",
    lead: "<code>sed</code> sam broji redove. Na desetom izvrši dve naredbe: ispiši ga i izađi. Ostatak fajla ne pročita. U oznaci složenosti k je redni broj traženog reda, ovde 10.",
    pro: "Jedan program, i red i izlazak su na jednom mestu; posao ne zavisi od veličine fajla", con: "Zapis je zbijen, a bez slova <code>q</code> radi isto, samo pročita ceo fajl, pa se propust ne primeti",
    why: [["Prednost", "Kratak fajl ne traži nikakvu posebnu proveru: uslov se prosto nikad ne ispuni."], ["Mana", "Ne zna se da li je red bio prazan ili ga nije bilo, osim ako se to posebno proveri."]],
    article: [
      ["Ideja", `
        <p>${code("sed")} za svaki red pita da li ispunjava uslov ispred naredbe. Ako je uslov broj, pita se za redni broj reda. ${code("10{p;q;}")} znači: kad je red deseti, izvrši ${code("p")} (ispiši) i ${code("q")} (izađi).</p>`],
      ["Zašto je tačno", `
        <p>Redovi se broje od 1, pa je uslov ispunjen za tačno jedan red, ako on postoji. Opcija ${code("-n")} gasi ispis koji bi inače usledio za svaki red, i ostaje samo ono što ${code("p")} traži. U fajlu kraćem od deset redova brojač ne stigne do 10, i ${code("sed")} se završi bez ispisa.</p>`],
      ["Čemu q", `
        <p>${code("sed -n '10p'")} ispisuje isto. Ali posle desetog reda nastavlja da čita i broji do kraja, i svaki put dobija „nije deseti“. Za fajl od 12 redova svejedno je. Za dnevnik od nekoliko gigabajta nije.</p>
        <p>Razlika se lako proveri na ulazu koji nema kraj: ${code("yes | sed -n '10{p;q;}'")} se završi odmah, a ${code("yes | sed -n '10p'")} ispiše red i radi dok se ne prekine.</p>`],
      ["Složenost", `
        <p>Za k-ti red se pročita k redova, dakle O(k), bez obzira na to koliko fajl ima. U memoriji je jedan red, dužine L. Sa diska se doduše čita u komadima, a ne red po red, pa se sa desetim redom usput učita i nešto iza njega. To je najviše jedan komad, a ne ceo fajl.</p>`],
      ["Zamke", `
        <ul><li><b>Bez ${code("-n")}</b> ispišu se i prvih devet redova, a deseti dvaput.</li>
        <li><b>${code("{p;q}")} bez poslednje tačke i zareza</b> radi u GNU sed-u. Na macOS-u je drugačiji sed, koji po dokumentaciji traži ${code("{p;q;}")}. Zapis sa tačkom i zarezom radi svuda; na macOS-u to ovde nije pušteno.</li>
        <li><b>Redosled.</b> Sa ${code("q;p")} bi se izašlo pre ispisa, i izlaz bi bio prazan.</li>
        <li><b>Broj iz promenljive</b> traži dvostruke navodnike: ${code('sed -n "${k}{p;q;}"')}. U jednostrukim bash ne menja ništa.</li></ul>`],
      ["Isto u awk-u", `
        <p>${code("awk 'NR == 10 { print; exit }'")} je ista ideja, sa ${code("NR")} kao brojačem i ${code("exit")} umesto ${code("q")}. Bolji je kad uz redni broj treba još neki uslov, na primer „deseti red koji počinje sa ERROR“: tada se broje samo takvi redovi.</p>`],
    ],
    frames({ lines }) {
      const n = lines.length, hl = ["10{p;q;}"], answer = tenth(lines), f = [{ lines, read: 0, hl, say: n ? `Brojač redova je na nuli. ${code("sed")} čita red, poveća brojač i pita: je li ovo deseti?` : "Fajl je prazan, pa nema ni prvog reda. Brojač ostaje na nuli." }];
      for (let i = 1; i <= Math.min(n, K - 1); i++) f.push({ lines, read: i, cur: i - 1, hl, say: i === 1 ? `Red 1, ${quote(lines[0])}. Nije deseti, pa se ne ispisuje. Zbog ${code("-n")} nema ni podrazumevanog ispisa.` : i === 2 ? "Red 2. Prethodni red više nije u memoriji: pamti se samo koliko ih je bilo." : i === K - 1 ? "Red 9, poslednji koji se preskače." : `Red ${i}, idemo dalje.` });
      if (n >= K) {
        f.push({ lines, read: K, cur: K - 1, shown: answer, hl, say: `Red 10: uslov je ispunjen. Naredba ${code("p")} ispisuje ${quote(answer[0])}.` });
        f.push({ lines, read: K, shown: answer, done: true, answer, hl, say: n > K ? `Naredba ${code("q")} završava program. ${noun(n - K, "Ostao je", "Ostala su", "Ostalo je")} ${rowsWord(n - K)} ${noun(n - K, "koji", "koja", "koje")} ${code("sed")} nikad nije obradio. Da ih je milion, posao bi bio isti.` : `Naredba ${code("q")} završava program. Ovde je to ujedno i kraj fajla.` });
      } else f.push({ lines, read: n, done: true, shown: [], answer, hl, say: `Fajl je gotov, a brojač je stigao samo do ${n}. Uslov nijednom nije bio ispunjen, pa se ništa ne ispisuje. Posebna provera za kratak fajl ne treba.` });
      return f;
    },
    draw(f) {
      const { lines, read, cur, shown, done } = f, n = lines.length;
      const m = file("a", 10, "file.txt", lines, (i) => (i === cur ? (shown ? "found" : "active") : shown && i === K - 1 ? "found" : i < read ? "seen" : done ? "dim" : "idle"));
      m.push(label("ct", 230, 30, "brojač"), mark.cell("cnt", 230, Y, 70, 36, String(read), { size: 18, state: read === K ? "found" : "active" }), label("qt", 330, 30, "10?"), mark.cell("q", 330, Y, 70, 36, cur == null && !done ? "" : read === K ? "da" : "ne", { size: 16, state: cur == null && !done ? "ghost" : read === K ? "found" : "idle" }));
      if (cur != null && cur < 2) m.push(mark.link("in", 152, rowY(cur), 227, Y + 18, { arrow: true, state: "active" })); else if (cur != null) m.push(mark.link("in", 152, rowY(cur), 252, Y + 40, { arrow: true, state: shown ? "found" : "active" }));
      if (done && n > K) m.push(label("un", 156, rowY(K) + 5, "ovo sed ne obrađuje"));
      if (shown) m.push(...result(470, shown));
      return m;
    },
  };

  // ---------- 2. tail | head ----------
  const pipe = {
    id: "cev", tab: "2. tail pa head", name: "tail pa head", file: "tail_head", technique: ["Pipeline"],
    title: "Preskoči devet redova, pa uzmi prvi od ostatka", height: HEIGHT, fromLeft: true, time: "O(k)", space: "O(L)",
    lead: "<code>tail -n +10</code> propušta redove od desetog nadalje, a <code>head -n 1</code> uzme prvi koji stigne i završi. Dva programa rade u isto vreme.",
    pro: "Čita se kao rečenica, i svaki deo može da se proba posebno; lako se proširi na opseg redova", con: "Dva procesa i cev za jedan red; a ako se naredbe zamene, kratak fajl daje pogrešan red",
    why: [["Prednost", "Za redove od 10. do 20. promeni se samo broj: <code>head -n 11</code>."], ["Mana", "Na velikom fajlu <code>tail</code> završi prekinut signalom, što strogo podešena skripta vidi kao grešku."]],
    article: [
      ["Ideja", `
        <p>${concept("cevovod", "Cevovod")} spaja dve jednostavne naredbe. ${code("tail")} obično uzima kraj fajla, ali sa znakom plus broj dobija drugo značenje: od kog reda da <i>počne</i>. ${code("head -n 1")} zatim propusti samo prvi red koji dobije.</p>`],
      ["Zašto je tačno", `
        <p>Posle preskakanja devet redova, prvi preostali red je deseti, ako postoji. Ako fajl ima devet ili manje redova, ${code("tail")} ne ispiše ništa, ${code("head")} odmah vidi kraj ulaza i ne ispiše ništa. Kratak fajl je rešen sam od sebe, i to baš zbog redosleda: prvo se preskače, pa se uzima.</p>`],
      ["Plus menja sve", `
        <table><thead><tr><th>naredba</th><th>fajl od 12 redova</th><th>fajl od 7 redova</th></tr></thead><tbody>
        <tr><td>${code("tail -n +10 | head -n 1")}</td><td>10. red</td><td>ništa</td></tr>
        <tr><td>${code("tail -n 10 | head -n 1")}</td><td><b>3. red</b></td><td><b>1. red</b></td></tr>
        <tr><td>${code("head -n 10 | tail -n 1")}</td><td>10. red</td><td><b>7. red</b></td></tr></tbody></table>
        <p>Podebljano je pogrešno. Druga naredba je ista kao prva, samo bez plusa: „poslednjih deset“ umesto „od desetog“.</p>`],
      ["Kako cev zaustavlja tail", `
        <p>${code("head")} posle prvog reda završi, i cev ostane bez čitaoca. Kad ${code("tail")} sledeći put pokuša da piše, sistem ga prekine signalom SIGPIPE. Zato ni na ogromnom fajlu ne čita do kraja. Provereno ovde: za fajl od dva miliona redova izlazni kod ${code("tail")}-a je 141, što znači „prekinut signalom 13“. Za fajl od 12 redova je 0, jer je sve upisao u cev pre nego što je ${code("head")} završio.</p>`],
      ["Zamka sa pipefail", `
        <p>Skripte često počinju sa ${code("set -euo pipefail")}. Tada je 141 greška celog cevovoda i skripta staje, ali samo na velikim fajlovima, jer se na malim signal ne pojavi. ${code("sed")} tu osobinu nema: jedan je proces, a izlazak na desetom redu je uredan kraj.</p>`],
      ["Složenost", `
        <p>Pročita se k redova i još onoliko koliko stane u cev i međuspremnike pre nego što signal stigne. To je stalna količina, pa je posao O(k), kao i kod ${code("sed")}-a. U memoriji je po jedan komad teksta u svakom procesu.</p>`],
    ],
    frames({ lines }) {
      const n = lines.length, T = ["tail -n +10"], answer = tenth(lines), f = [{ lines, passed: 0, hl: T, say: `Oba programa kreću u isto vreme. ${code("tail")} čita fajl, a ${code("head")} čeka da kroz cev stigne nešto.` }];
      if (n) f.push({ lines, passed: 1, hl: T, say: `Red 1 je pre desetog, pa ga ${code("tail")} preskače. U cev ne ide ništa.` });
      if (n > 1) f.push({ lines, passed: Math.min(n, K - 1), hl: T, say: `Isto važi i za ${n === 2 ? "red 2" : `redove od 2 do ${Math.min(n, K - 1)}`}. ${code("head")} i dalje čeka.` });
      if (n >= K) {
        f.push({ lines, passed: K, inPipe: [K - 1], hl: T, say: `Red 10 je prvi koji prolazi. ${code("tail")} ga upisuje u cev, i nastavlja sa čitanjem, jer ne zna da je to jedini red koji nekome treba.` });
        f.push({ lines, passed: n, inPipe: lines.map((_, i) => i).slice(K), got: answer, closed: true, hl: T, say: `${code("head")} je uzeo ${quote(answer[0])}, ispisao ga i završio. ${n > K ? `U cevi ${noun(n - K, "je ostao", "su ostala", "je ostalo")} ${rowsWord(n - K)}, ${noun(n - K, "koji", "koja", "koje")} niko neće pročitati. Kad je fajl velik, ${code("tail")} baš ovde dobije signal i stane.` : "Posle desetog reda u fajlu nema ničega, pa su oba programa gotova."}` });
      } else f.push({ lines, passed: n, got: [], closed: true, hl: T, say: `Fajl je gotov posle ${noun(n, `${n}. reda`, `${n}. reda`, n ? `${n}. reda` : "nula redova")}. ${code("tail")} nije upisao ništa i zatvara cev, a ${code("head")} time saznaje da više neće ništa stići.` });
      f.push({ lines, passed: n, got: answer, closed: true, end: true, answer, hl: T, say: answer.length ? `Izlaz je ${quote(answer[0])}. Da su naredbe zamenjene, ovde bi izlaz bio isti, ali u fajlu od sedam redova bi bio ispisan sedmi.` : `Izlaz je prazan. Da su naredbe zamenjene, ${n ? `ispisao bi se ${n}. red: ${quote(lines.at(-1))}` : "i tada bi bio prazan"}.` });
      return f;
    },
    draw(f) {
      const { lines, passed, inPipe = [], got, closed, end } = f;
      const m = file("a", 10, "file.txt", lines, (i) => (end ? (i === K - 1 ? "found" : "dim") : i === K - 1 && passed >= K ? "found" : i >= K && i < passed ? "seen" : i < passed ? "dim" : "idle"));
      m.push(mark.cell("tail", 200, Y, 110, 34, "tail -n +10", { size: 13, state: end || closed ? "seen" : "active" }), mark.cell("head", 470, Y, 100, 34, "head -n 1", { size: 13, state: got ? (closed ? "seen" : "found") : "idle" }));
      m.push(mark.link("l1", 152, Y + 17, 197, Y + 17, { arrow: true, state: end ? "dim" : "seen" }), mark.link("l2", 313, Y + 17, 467, Y + 17, { arrow: true, state: closed ? "dim" : inPipe.length ? "active" : "idle" }));
      m.push(label("pt", 390, Y + 10, closed ? "zatvorena cev" : "cev", { anchor: "middle", onWire: true }));
      inPipe.forEach((i, k) => m.push(cell(`p${i}`, 335, Y + 30 + k * RH, lines[i], closed ? "dim" : "active")));
      if (got) m.push(...result(620, got));
      return m;
    },
  };

  // ---------- 3. mapfile ----------
  const array = {
    id: "niz", tab: "3. Red u promenljivoj", name: "mapfile", file: "mapfile_skip", technique: [],
    title: "Učitaj najviše jedan red, pa proveri da li je stigao", height: HEIGHT, fromLeft: true, time: "O(k)", space: "O(L)",
    lead: "Bash sam preskoči devet redova i sledeći stavi u niz. Dužina niza zatim kaže da li deseti red uopšte postoji, što prazan izlaz ne može da kaže.",
    pro: "Razlikuje „deseti red je prazan“ od „desetog reda nema“; red ostaje u promenljivoj za dalji rad", con: "Naredba <code>mapfile</code> postoji samo u bash-u 4 i novijem, a za sam ispis je duža od ostalih",
    why: [["Prednost", "Ne pokreće nijedan drugi program i zna da li je red postojao."], ["Mana", "Na macOS-u je podrazumevani bash 3.2, u kom ove naredbe nema."]],
    article: [
      ["Ideja", `
        <p>${code("mapfile")} čita redove u niz. Ovde mu se kaže koliko da preskoči (${code("-s 9")}) i koliko najviše da uzme (${code("-n 1")}). Niz posle toga ima jedan član ili nijedan, i to je ceo odgovor na pitanje „postoji li deseti red“.</p>`],
      ["Dva različita „ništa“", `
        <p>Kad deseti red postoji, a prazan je, ispravan izlaz je jedan znak za novi red. Kad ne postoji, izlaz je potpuno prazan. Na ekranu se to dvoje jedva razlikuje, a kad se rezultat uhvati sa ${code("x=$(sed ...)")}, razlika nestane: ${code("$( )")} uklanja novi red sa kraja, pa je u oba slučaja ${code("x")} prazan tekst.</p>
        <p>Dužina niza tu razliku čuva: 1 za prazan red, 0 za red koga nema. Zato skripta proverava dužinu, a ne da li je tekst prazan.</p>`],
      ["Zašto je tačno", `
        <p>Preskoči se devet redova, ili manje ako ih toliko nema. Sledeći, ako postoji, ulazi u niz i čitanje staje. Kratak fajl zato ostavi prazan niz, i ispis se preskače.</p>`],
      ["Složenost", `
        <p>Pročita se k redova, O(k), a pamti se samo traženi. Provereno: posle ${code("mapfile")}-a naredba koja nastavi da čita isti fajl dobije tačno 11. red. Bash, dakle, ne potroši ništa preko onoga što je obradio.</p>`],
      ["Zamke", `
        <ul><li><b>Bez ${code("-n 1")}</b> u niz ulazi ceo ostatak fajla, pa je memorija O(n).</li>
        <li><b>Bez ${code("-t")}</b> uz tekst ostaje i znak za novi red, pa ${code("printf")} ispiše dva.</li>
        <li><b>${code("echo")} umesto ${code("printf")}.</b> Ako deseti red glasi ${code("-n")}, ${code("echo")} ga shvati kao opciju i ne ispiše ništa.</li>
        <li><b>Cev ispred.</b> U ${code("cat file.txt | mapfile ...")} se niz puni u drugom procesu i posle toga ga nema. Zato stoji ${code("&lt; file.txt")}.</li></ul>`],
    ],
    frames({ lines }) {
      const n = lines.length, M = ["mapfile -t"], I = ["if (("], answer = tenth(lines), f = [{ lines, passed: 0, hl: M, say: `Niz ${code("rows")} je prazan. Opcija ${code("-s 9")} kaže koliko redova da se preskoči, a ${code("-n 1")} da se posle toga uzme najviše jedan.` }];
      if (n) f.push({ lines, passed: Math.min(n, K - 1), hl: M, say: n >= K - 1 ? "Prvih devet redova se pročita i odbaci. U niz ne ulazi nijedan." : `Trebalo bi preskočiti devet redova, a ima ih ${n}. Preskoče se svi, i fajl je gotov.` });
      f.push({ lines, passed: Math.min(n, K), rows: answer, looked: true, hl: M, say: answer.length ? `Deseti red, ${quote(answer[0])}, ulazi u niz. Pošto je ${code("-n 1")}, čitanje tu staje${n > K ? ", iako fajl ima još" : ""}.` : `Nema šta da se uzme, pa ${code("rows")} ostaje prazan niz. To nije greška, naredba se uredno završi.` });
      f.push({ lines, passed: Math.min(n, K), rows: answer, looked: true, count: answer.length, hl: I, say: answer.length ? `Dužina niza je 1, dakle deseti red <b>postoji</b>. ${answer[0] === "" ? "To što je tekst prazan ne menja ništa: prazan red je i dalje red." : "Da je taj red bio prazan, dužina bi opet bila 1."}` : "Dužina niza je 0, dakle desetog reda <b>nema</b>. Da je postojao, a bio prazan, dužina bi bila 1." });
      f.push({ lines, passed: Math.min(n, K), rows: answer, looked: true, count: answer.length, answer, hl: answer.length ? ["printf"] : I, say: answer.length ? `Ispisuje se ${quote(answer[0])}. Red je i dalje u promenljivoj, ako skripti zatreba i za nešto drugo.` : "Ispis se preskače, i izlaz je potpuno prazan." });
      return f;
    },
    draw(f) {
      const { lines, passed, rows, count } = f;
      const m = file("a", 10, "file.txt", lines, (i) => (i === K - 1 && rows?.length ? "found" : i < Math.min(passed, K - 1) ? "dim" : "idle"));
      m.push(label("rt", 230, 30, "rows"), mark.cell("r0", 230, Y, W, 30, rows?.length ? (rows[0] === "" ? "(prazan)" : rows[0]) : "", { size: 13, state: rows?.length ? "found" : "ghost" }));
      if (f.looked && !rows.length) m.push(label("r0n", 230, Y + 50, "niz bez članova"));
      if (rows?.length && count == null) m.push(mark.link("in", 152, rowY(K - 1), 270, Y + 34, { arrow: true, state: "found" }));
      if (count != null) m.push(label("ct", 400, 30, "dužina niza"), mark.cell("cnt", 400, Y, 70, 30, String(count), { size: 16, state: count ? "found" : "compare" }), label("cx", 400, Y + 50, count ? "red postoji" : "reda nema"));
      if (f.answer) m.push(...result(570, f.answer));
      return m;
    },
  };

  const word = (rnd) => Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh -\\*"[Math.floor(rnd() * 12)]).join("").trim();
  const asFile = (lines) => ({ lines, file: lines.map((l) => `${l}\n`).join("") });
  LC.start({
    number: 195, title: "Tenth Line", difficulty: "Lako", url: "https://leetcode.com/problems/tenth-line/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "samo vežba: u programu je to lines().nth(9), a u ljusci jedna naredba",
      summary: "Ispiši samo deseti red fajla, a ništa kad ga nema. Preskakanje devet redova ne greši na kratkom fajlu, a „poslednji od prvih deset“ greši.",
      topics: ["Shell scripting", "Strings"],
      techniques: ["Pipeline"],
      structures: ["String"],
      rust: [],
    },
    input: {
      fields: [{ id: "redovi", label: "file.txt (redovi razdvojeni sa |)", size: 78 }],
      presets: [
        { label: "Dvanaest redova", values: { redovi: "jan | feb | mar | apr | maj | jun | jul | avg | sep | okt | nov | dec" } },
        { label: "Samo tri reda", values: { redovi: "prvi | drugi | treći" } },
        { label: "Deseti red je prazan", values: { redovi: "a | b | c | d | e | f | g | h | i |  | k" } },
        { label: "Tačno devet", values: { redovi: "a | b | c | d | e | f | g | h | i" } },
        { label: "Tačno deset", values: { redovi: "Line 1 | Line 2 | Line 3 | Line 4 | Line 5 | Line 6 | Line 7 | Line 8 | Line 9 | Line 10" } },
        { label: "Prazan fajl", values: { redovi: "" } },
      ],
      parse({ redovi }) {
        const lines = redovi.trim() === "" ? [] : redovi.split("|").map((s) => s.trim());
        if (lines.length > 14) throw new Error("Za prikaz najviše 14 redova.");
        if (lines.some((l) => l.length > 12)) throw new Error("Red može da ima najviše 12 znakova.");
        return asFile(lines);
      },
      random: (rnd) => asFile(Array.from({ length: Math.floor(rnd() * 15) }, () => (rnd() < 0.15 ? "" : word(rnd)))),
      // Nezavisno od scena: iz teksta fajla, po znakovima za novi red.
      valid({ file: content }, answer) {
        const parts = content.split("\n");
        parts.pop();
        return parts.length < 10 ? answer.length === 0 : answer.length === 1 && answer[0] === parts[9];
      },
    },
    sh: { file: "file.txt", ordered: true },
    scenes: [task, sedQuit, pipe, array],
    compare: {
      verdictTitle: "Izabrano: sed koji staje na desetom",
      verdict: () => `<p>Sva tri rešenja ispisuju isto, i nijedno veliki fajl ne čita do kraja. ${code("sed -n '10{p;q;}'")} je izabran jer sve radi jedan program, i jer izlazak piše u samoj naredbi.</p>
        <ul><li><b>Prema ${code("tail | head")}:</b> jedan proces umesto dva, i uredan izlazni kod. ${code("tail")} na velikom fajlu bude prekinut signalom, pa sa ${code("pipefail")} skripta stane.</li>
        <li><b>Prema ${code("mapfile")}:</b> radi u svakoj ljusci, a za sam ispis ne treba ni promenljiva ni uslov.</li>
        <li><b>Gde izabrano gubi:</b> kad posle toga treba znati da li je red postojao, ${code("sed")} to ne kaže. ${code("mapfile")} kaže.</li>
        <li><b>Vreme nije mereno.</b></li></ul>`,
      article: [
        ["Razlike na jednom mestu", `
          <table><thead><tr><th></th><th>sed</th><th>tail pa head</th><th>mapfile</th></tr></thead><tbody>
          <tr><td>ko broji redove</td><td>${code("sed")}</td><td>${code("tail")}</td><td>bash</td></tr>
          <tr><td>ko prekida čitanje</td><td>naredba ${code("q")}</td><td>zatvorena cev</td><td>${code("-n 1")}</td></tr>
          <tr><td>broj drugih programa</td><td>1</td><td>2</td><td>0</td></tr>
          <tr><td>redovi od 10. do 20.</td><td>${code("'10,20p;20q'")}</td><td>${code("head -n 11")}</td><td>${code("-n 11")}</td></tr>
          <tr><td>prazan red ili ga nema</td><td>ne razlikuje se lako</td><td>ne razlikuje se lako</td><td>dužina niza</td></tr>
          <tr><td>gde radi</td><td>svuda</td><td>svuda</td><td>bash 4 i noviji</td></tr></tbody></table>`],
        ["Dodatno pitanje: fajl kraći od deset redova", `
          <p>Sva tri rešenja tada ne ispišu ništa, i to bez posebnog uslova za taj slučaj (${code("mapfile")} ima uslov samo da ne bi ispisao prazan red). Zajedničko im je što broje od početka i reaguju tek na deseti. ${code("head -n 10 | tail -n 1")} reaguje na <i>kraj</i> onoga što je dobio, a kraj postoji uvek.</p>`],
        ["Iz stvarnog sveta", `
          <p>Ovako se gleda red koji je neki program prijavio brojem: „greška u redu 48213“. Za to je zgodnije nekoliko redova oko njega: ${code("sed -n '48210,48216p;48216q'")}. Izlazak i tu štedi čitanje ostatka velikog fajla.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code("awk 'NR == 10 { print; exit }'")}.</b> Isti postupak kao ${code("sed")}, u drugom programu.</li>
          <li><b>${code("sed -n '10p'")} i ${code("awk 'NR == 10'")}.</b> Tačni, ali čitaju do kraja fajla.</li>
          <li><b>${code("head -n 10 | tail -n 1")}.</b> Netačno za kratak fajl. Da se popravi, treba prvo prebrojati redove sa ${code("wc -l")}, a to je još jedno čitanje celog fajla.</li>
          <li><b>Petlja ${code("while read")} sa brojačem.</b> Isto što i ${code("mapfile")}, samo napisano ručno, sa istim zamkama oko ${code("IFS=")} i ${code("-r")}.</li></ul>`],
      ],
    },
  });
})();
