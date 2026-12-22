// Letter Combinations of a Phone Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const KEYS = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"];
  const MAX = 36; // toliko reči staje na scenu
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const wordsN = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const keysOf = (digits) => [...digits].map((d) => KEYS[+d]);
  const total = (digits) => keysOf(digits).reduce((a, k) => a * k.length, 1);
  const product = (digits) => keysOf(digits).map((k) => k.length).join(" · ");
  const NONE = "Ulaz je prazan. Sadašnji opis zadatka garantuje bar jednu cifru, ali su ranije verzije dozvoljavale i ovo, sa praznim spiskom kao odgovorom. Zato se proverava na početku.";

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", W / 2, 30, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const label = (key, x, y, text) => mark.text(key, x, y, text, { cls: "label", size: 15 });
  /** Spisak reči u redovima od po 12; ključ je sama reč, pa se ista reč prati kroz kadrove. */
  const list = (words, y, state) => words.map((w, k) => mark.cell("w" + w, 26 + (k % 12) * 60, y + Math.floor(k / 12) * 42, 54, 34, w || "„“", { size: 17, state: state(w, k) }));
  /** Cifra i njena slova u jednom redu; state(d, c) daje stanje slova c kod cifre d. */
  const keyRows = (digits, y, state, hot) => [...digits].flatMap((d, i) => [
    mark.cell("d" + i, 60, y + i * 50, 42, 38, d, { size: 20, state: hot === i ? "active" : "seen" }),
    ...[...KEYS[+d]].map((c, k) => mark.cell(`k${i}_${k}`, 126 + k * 52, y + i * 50, 44, 38, c, { size: 19, state: state(i, k) })),
  ]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 400,
    lead: "Dat je tekst od cifara 2 do 9. Na tasterima telefona svaka cifra ima tri ili četiri slova. Vrati <b>sve</b> reči koje mogu da se dobiju tim ciframa.",
    frames({ digits }) {
      if (!digits) return [{ words: [], answer: [], say: NONE }];
      const ks = keysOf(digits), n = total(digits), words = solve(digits), f = [];
      f.push({ words: [], say: `Na starim telefonima se tekst kucao ciframa. Taster 2 nosi slova a, b i c, taster 3 slova d, e i f, i tako dalje. Tasteri <b>7 i 9 imaju po četiri</b> slova, a svi ostali po tri. Taster 1 nema slova, pa se u ulazu ne pojavljuje.` });
      f.push({ words: [], on: true, text: `cifre: ${digits}`, say: `Ulaz je ${code(digits)}. ${digits.length === 1 ? "Reč ima samo jedno slovo" : `Reč ima ${digits.length} slova`}: ${[...digits].map((d, i) => `${i + 1}. slovo je jedno od ${code(ks[i].split("").join(", "))}`).join("; ")}. Redosled cifara određuje redosled slova.` });
      f.push({ words: [], on: true, text: `${product(digits)} = ${n}`, say: `Svaki izbor za jednu cifru može da se spoji sa svakim izborom za ostale. Zato se brojevi mogućnosti <b>množe</b>, a ne sabiraju: ukupno je ${wordsN(n)}. Toliko ih rezultat mora da sadrži, pa nijedno rešenje ne može da bude brže od toga.` });
      f.push({ words, on: true, text: `ukupno: ${n}`, answer: words, say: `Ovo su sve reči. Ne moraju ništa da znače, traže se sve kombinacije. Redosled u rezultatu nije propisan, pa rešenja smeju da ih vrate i drugačije poređane.` });
      return f;
    },
    draw(f, { digits }) {
      const m = [counter(digits ? `cifara: ${digits.length}` : "prazan ulaz")];
      for (let d = 2; d <= 9; d++) m.push(mark.cell("key" + d, 130 + ((d - 1) % 3) * 180, 50 + Math.floor((d - 1) / 3) * 56, 140, 46, `${d}  ${KEYS[d]}`, { size: 18, state: f.on ? (digits.includes(d) ? "active" : "dim") : "idle" }));
      m.push(mark.cell("key1", 130, 50, 140, 46, "1", { size: 18, state: "ghost" }));
      return [...m, ...list(f.words, 232, () => "found"), ...formula(384, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Neko je na starom telefonu otkucao nekoliko cifara, po jedan pritisak za svako slovo. Koje je sve reči mogao da ima na umu? Za cifre 2 i 3 to su sve reči čije je prvo slovo a, b ili c, a drugo d, e ili f.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>"23"  ->  ["ad","ae","af","bd","be","bf","cd","ce","cf"]
"2"   ->  ["a","b","c"]</pre>`],
      ["Koliko reči ima", `
        <p>Izbori su nezavisni, pa se mogućnosti množe. Za jednu cifru ih je tri ili četiri, za dve od 9 do 16, a za četiri najviše 4 · 4 · 4 · 4 = 256.</p>
        <p>Broj reči raste eksponencijalno, 4<sup>n</sup> u najgorem slučaju, i to se ne može izbeći: toliko ih se traži. Kod ovakvih zadataka se ne pita kako smanjiti broj mogućnosti, nego kako ih nabrojati bez propusta, bez ponavljanja i bez suvišnog rada po reči.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Cifara ima od 1 do 4.</b> Starija verzija opisa je dozvoljavala i prazan ulaz, sa praznim spiskom kao odgovorom. Sva rešenja ovde i to podržavaju.</li>
        <li><b>Cifre su od 2 do 9.</b> Nule i jedinice nema, pa nema ni tastera bez slova.</li>
        <li><b>Redosled reči nije bitan.</b></li></ul>`],
      ["Prazan spisak nije isto što i prazna reč", `
        <p>Za prazan ulaz odgovor je <code>[]</code>, a ne <code>[""]</code>. Matematički bi ovo drugo imalo smisla, jer postoji tačno jedan način da se ne izabere ništa. I rešenja prirodno daju baš to, pa se prazan ulaz izdvaja posebnom proverom.</p>
        <p>Vredi zapamtiti razliku: prazna reč je dobro polazište za <b>građenje</b>, ali nije deo odgovora.</p>`],
      ["Zašto ne ugnežđene petlje", `
        <p>Za dve cifre bi bile dovoljne dve petlje, jedna u drugoj. Za tri bi trebale tri. Broj petlji bi zavisio od ulaza, a u programu on mora da bude napisan unapred. Tri rešenja se razlikuju po tome kako to zaobilaze:</p>
        <ol><li>red po red: jedna petlja po ciframa, koja svaki put produži sve dosadašnje reči;</li>
        <li>brojanje: jedna petlja po rednim brojevima reči;</li>
        <li>vraćanje unazad: rekurzija, u kojoj je svaki nivo jedna od tih petlji.</li></ol>`],
    ],
  };

  /** Sve reči, redom kojim ih daju i rešenja. */
  function solve(digits) {
    if (!digits) return [];
    return keysOf(digits).reduce((acc, k) => acc.flatMap((w) => [...k].map((c) => w + c)), [""]);
  }

  // ---------- 1. red po red ----------
  const rowByRow = {
    id: "red_po_red", tab: "1. Red po red", name: "Red po red", file: "row_by_row", title: "Produži sve dosadašnje reči sledećom cifrom", height: 420,
    time: "O(n · 4ⁿ)", space: "O(n · 4ⁿ)",
    lead: "Kreće se od jedne prazne reči. Za svaku cifru se pravi nov red: svaka reč iz starog se ponovi sa svakim slovom tog tastera.",
    pro: "Bez rekurzije; ceo posao je jedan lanac metoda", con: "Svaka međureč se pravi pa baca",
    why: [["Prednost", "U svakom trenutku postoji potpun odgovor za dosadašnje cifre."], ["Mana", "Za svako novo slovo se cela reč prepisuje, a stari red se odbacuje."]],
    frames({ digits }) {
      if (!digits) return [{ prev: [], next: [], answer: [], hl: ["return Vec::new()"], say: NONE }];
      const f = [];
      let prev = [""], made = 1;
      f.push({ prev, next: [], made, hl: ["let mut words = vec![String::new()]"], text: "words = [„“]", say: "Pre prve cifre postoji tačno jedan početak: prazan. Da je spisak prazan, ne bi bilo nijedne reči koju bi sledeća cifra mogla da produži, i rezultat bi na kraju bio prazan." });
      [...digits].forEach((d, i) => {
        const letters = KEYS[+d], next = [];
        f.push({ prev, next: [], digit: i, made, hl: ["let letters = KEYS"], text: `${prev.length} · ${letters.length} = ${prev.length * letters.length}`, say: `Cifra ${d} nosi slova ${code([...letters].join(", "))}. ${i ? `Reči u redu je ${prev.length}, a svaka se deli na ${letters.length}, pa ih u sledećem mora biti ${prev.length * letters.length}.` : `Od jedne prazne reči nastaje ih ${letters.length}.`}` });
        prev.forEach((w, k) => {
          const fresh = [...letters].map((c) => w + c);
          next.push(...fresh); made += fresh.length;
          f.push({ prev, next: [...next], digit: i, at: k, fresh, made, hl: [".flat_map("], text: `${w || "„“"} → ${fresh.join(", ")}`, say: `${w ? `Reč ${code(w)}` : "Prazna reč"} daje ${fresh.map(code).join(", ")}. ${i === 0 ? "" : k === 0 ? "<code>flat_map</code> za svaku reč dobije malu grupu novih, a sve grupe nadoveže u jedan spisak." : k === prev.length - 1 ? "To je bila poslednja reč starog reda." : ""}` });
        });
        prev = next;
      });
      f.push({ prev, next: [], done: true, made, answer: prev, hl: [".collect()"], text: `ukupno: ${prev.length}`, say: `Cifara više nema, pa je poslednji red ceo odgovor: ${wordsN(prev.length)}. Ukupno je napravljeno ${made} tekstova, računajući i međurezultate. Njih ${made - prev.length} je posle odbačeno.` });
      return f;
    },
    draw(f, { digits }) {
      const o = [counter(digits ? `napravljeno tekstova: ${f.made}` : "prazan ulaz")];
      [...digits].forEach((d, i) => o.push(mark.cell("d" + i, (W - digits.length * 130) / 2 + i * 130 + 5, 46, 120, 38, `${d}  ${KEYS[+d]}`, { size: 17, state: f.digit === i ? "active" : f.done || i < (f.digit ?? 0) ? "dim" : "idle" })));
      if (!digits) return o;
      o.push(label("lp", 26, 118, f.done ? "odgovor" : "dosadašnji red"), ...list(f.prev, 130, (w, k) => (f.done ? "found" : k === f.at ? "active" : k < (f.at ?? -1) ? "dim" : "idle")));
      if (!f.done) o.push(label("ln", 26, 232, "sledeći red"), ...list(f.next, 244, (w) => (f.fresh?.includes(w) ? "found" : "seen")));
      return [...o, ...formula(402, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ako su poznate sve reči za prve dve cifre, lako se dobiju i za tri: svaka se produži svakim slovom trećeg tastera. Isto važi unazad, sve do početka, kad postoji samo prazna reč.</p>
        <pre>„“
a   b   c
ad  ae  af  bd  be  bf  cd  ce  cf</pre>
        <p>Svaki red nastaje samo iz prethodnog, pa je dovoljno čuvati jedan.</p>`],
      ["Zašto je tačno", `
        <p>Posle obrađenih k cifara spisak sadrži sve reči dužine k, svaku tačno jednom. Za k = 0 je to prazna reč.</p>
        <p>Svaka reč dužine k + 1 ima tačno jedan početak dužine k i jedno poslednje slovo. Taj početak je u spisku jednom, a sa svakim slovom se spaja jednom. Zato nema ni propusta ni ponavljanja.</p>`],
      ["Gde se troši vreme", `
        <p>Pri svakom koraku se sva slova reči prepisuju u nov tekst, a stari se baci. Za četiri cifre sa po četiri slova konačnih reči je 256, a usput nastane i 1 + 4 + 16 + 64 = 85 privremenih. To nije mnogo, oko trećine.</p>
        <p>Skuplji je sam način pravljenja. <code>format!</code> je opšti alat: ume da spoji bilo šta, pa radi više nego što ovde treba, a memoriju za tekst ne zauzima uvek iz prvog puta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 4<sup>n</sup>).</b> Reči u poslednjem redu ima najviše 4<sup>n</sup>, a svaka ima n slova. Svi prethodni redovi zajedno su manji od poslednjeg.</p>
        <p><b>Memorija, O(n · 4<sup>n</sup>)</b> i bez rezultata, jer dok nastaje nov red mora da postoji i ceo prethodni.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>flat_map</code> je <code>map</code> čiji su rezultati i sami spiskovi, pa se nadovežu jedan na drugi. Više na stranici <a href="../../concepts/flat-map.html">flat_map</a>.</li>
        <li><code>move |c|</code> daje unutrašnjoj funkciji sopstvenu kopiju reference <code>word</code>. Bez toga bi pozajmljivala promenljivu koja nestaje pre nego što se lanac potroši.</li>
        <li><code>words = words.iter()...collect()</code> je ispravno: nov spisak se prvo ceo napravi, a tek onda zameni stari.</li>
        <li><code>const</code> unutar funkcije je tabela koja postoji u samom programu i ne pravi se pri svakom pozivu.</li></ul>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad posle svakog koraka treba odbaciti loše reči, na primer one koje nisu početak nijedne reči iz rečnika. Ceo red je tu na jednom mestu, pa može odjednom da se profiltrira.</p>`],
    ],
  };

  // ---------- 2. brojanje ----------
  const counting = {
    id: "brojanje", tab: "2. Brojanje", name: "Brojanje", file: "counting", title: "Svaka reč ima svoj redni broj", height: 430,
    time: "O(n · 4ⁿ)", space: "O(n)",
    lead: "Reči se mogu poređati i prebrojati od nule. Iz rednog broja se deljenjem izračuna svako slovo, kao što se iz broja čitaju cifre.",
    pro: "Svaka reč se računa nezavisno od ostalih, pa može da se traži i samo jedna", con: "Dva deljenja za svako slovo, a deljenje je spora operacija",
    why: [["Prednost", "Nema rekurzije ni međurezultata, a k-ta reč se dobija bez prethodnih."], ["Mana", "Susedne reči dele početak, a on se ovde svaki put računa iznova."]],
    frames({ digits }) {
      if (!digits) return [{ words: [], answer: [], hl: ["return Vec::new()"], say: NONE }];
      const ks = keysOf(digits), n = total(digits), f = [], words = [];
      const blocks = ks.map((_, i) => ks.slice(i + 1).reduce((a, k) => a * k.length, 1));
      f.push({ words: [], hl: [".product()"], text: `total = ${product(digits)} = ${n}`, say: `Broj reči se zna unapred: ${n}. Zato može da im se dodeli redni broj od 0 do ${n - 1}, i da se za svaki izračuna koja je to reč.` });
      f.push({ words: [], blocks, hl: ["block /= letters.len()"], text: `blokovi: ${blocks.join(", ")}`, say: `Blok kaže koliko uzastopnih reči ima isto slovo na nekom mestu. ${ks.length === 1 ? "Ovde je samo jedno mesto, i slovo se menja za svaku reč, pa je blok 1." : `Prvo slovo se menja najređe, tek posle svakih ${blocks[0]}, a poslednje svaki put. Isto je i kod običnih brojeva: stotine se menjaju ređe od jedinica.`}` });
      let wrapped = false;
      for (let x = 0; x < n; x++) {
        const pick = ks.map((k, i) => Math.floor(x / blocks[i]) % k.length), word = ks.map((k, i) => k[pick[i]]).join("");
        words.push(word);
        const last = ks.length - 1, wrap = x > 0 && last > 0 && pick[last] === 0;
        f.push({ x, pick, blocks, words: [...words], hl: ["let slot = index / block % letters.len()", "word.push(char::from("], text: ks.map((k, i) => `${x} / ${blocks[i]} % ${k.length} = ${pick[i]}`).join(", "),
          say: `Redni broj ${x} daje ${code(word)}. ${x === 0 ? "Svi količnici su nula, pa se uzima prvo slovo sa svakog tastera." : wrap ? (wrapped ? "Poslednje slovo se opet vraća na početak, a promeni se ono ispred." : `Poslednje slovo je potrošilo svih ${ks[last].length} mogućnosti, pa se vraća na početak, a ispred njega se prelazi na sledeće. Isto tako 9 prelazi u 10.`) : x === 1 ? `Deljenje blokom kaže koji je po redu blok, a ostatak pri deljenju brojem slova kaže koje je slovo u njemu.` : ""}` });
        if (wrap) wrapped = true;
      }
      f.push({ words, blocks, done: true, answer: words, hl: ["(0..total)"], text: `ukupno: ${n}`, say: `Svi redni brojevi su obrađeni, pa su tu sve reči, svaka jednom. Nijedna nije zavisila od prethodne: isti rezultat bi se dobio i kad bi se brojevi uzimali bilo kojim redom.` });
      return f;
    },
    draw(f, { digits }) {
      const o = [counter(digits ? (f.x == null ? `reči: ${f.words.length} od ${total(digits)}` : `redni broj: ${f.x}`) : "prazan ulaz")];
      if (!digits) return o;
      o.push(...keyRows(digits, 50, (i, k) => (f.pick ? (f.pick[i] === k ? "found" : "idle") : "idle")));
      if (f.blocks) [...digits].forEach((_, i) => o.push(mark.text("b" + i, 360, 75 + i * 50, `blok ${f.blocks[i]}`, { cls: "label", size: 15 })));
      if (f.pick) [...digits].forEach((d, i) => o.push(mark.cell("o" + i, 520 + i * 58, 92, 50, 46, KEYS[+d][f.pick[i]], { size: 22, state: "found" })));
      o.push(...list(f.words, 226, (w, k) => (f.done || k === f.x ? "found" : "seen")));
      return [...o, ...formula(412, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Brojač kilometara prolazi kroz sve kombinacije cifara, a niko mu ne nabraja kombinacije: on samo broji. I ovde može tako. Ako svako mesto u reči ima tri ili četiri „cifre“, reč je samo drugi zapis rednog broja.</p>
        <p>Kod običnog broja sve cifre imaju osnovu 10. Ovde svako mesto ima svoju osnovu, 3 ili 4, zavisno od tastera. To se zove <b>mešovita osnova</b>. Tako se meri i vreme: sekunde i minuti idu do 60, a sati do 24.</p>`],
      ["Kako se iz broja dobija slovo", `
        <p>Za cifre 2 i 7 reči ima 3 · 4 = 12. Blok za prvo mesto je 4, jer toliko uzastopnih reči počinje istim slovom. Za redni broj 6:</p>
        <pre>prvo slovo:   6 / 4 % 3 = 1   ->  b
drugo slovo:  6 / 1 % 4 = 2   ->  r</pre>
        <p>Deljenje blokom preskoči sve cele blokove, a ostatak zadrži samo ono što pripada tom mestu. Blok se ne računa posebno: kreće od ukupnog broja i za svaki taster se deli brojem njegovih slova.</p>`],
      ["Zašto je tačno", `
        <p>Različiti redni brojevi daju različite reči, jer se iz izabranih slova broj može vratiti nazad: 1 · 4 + 2 = 6. Brojeva ima tačno koliko i reči, pa se svaka pojavi jednom.</p>`],
      ["Čemu služi nezavisnost", `
        <p>Prethodno i sledeće rešenje moraju da krenu od početka. Ovde može da se traži samo stota reč, ili nasumična, ili da se posao podeli: jedno jezgro uzme prvu polovinu brojeva, a drugo drugu. Kad reči ima previše da bi se sve čuvale, to je često i jedini način.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 4<sup>n</sup>).</b> Za svaku reč n slova, a za svako slovo dva deljenja i jedan ostatak. Zato je cena slova veća nego kod ostalih rešenja, i kad reči postanu duže, to se vidi u merenju.</p>
        <p><b>Memorija, O(n)</b> bez rezultata: samo spisak tastera.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>product()</code> množi sve elemente iteratora. Za prazan daje 1, pa se i ovde prazan ulaz mora izdvojiti.</li>
        <li><code>(0..total).map(...).collect()</code> unapred zna koliko će elemenata biti, pa <code>Vec</code> odmah zauzme tačno toliko mesta.</li>
        <li><code>String::with_capacity(keys.len())</code> radi isto za samu reč.</li>
        <li><code>as_bytes()</code> daje bajtove teksta. Iz njih se slovo uzima indeksom, što iz <code>&str</code> ne može.</li></ul>`],
    ],
  };

  // ---------- 3. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "3. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", best: true, technique: ["Backtracking"], title: "Izaberi slovo, reši ostatak, povuci izbor", height: 430,
    time: "O(n · 4ⁿ)", space: "O(n)",
    lead: "Postoji samo jedna reč. Ona se produži jednim slovom, zatim se reši ostatak, a onda se to slovo skloni i proba sledeće.",
    pro: "Jedan tekst se koristi za sve reči, a zajednički početak se piše samo jednom", con: "Rekurzija, i obaveza da se svaki izbor povuče",
    why: [["Prednost", "Kopira se tek gotova reč, odjednom i u tačnoj veličini."], ["Zamka", "Ako se zaboravi <code>pop</code>, slova prethodnih pokušaja ostaju u reči."]],
    frames({ digits }) {
      if (!digits) return [{ words: [], pick: [], answer: [], hl: ["if !digits.is_empty()"], say: NONE }];
      const ks = keysOf(digits), n = ks.length, f = [], words = [], pick = [];
      let word = "", popped = false, found = false, backSaid = false, moves = 0;
      const snap = (o) => f.push({ word, pick: [...pick], words: [...words], moves, ...o });
      snap({ hl: ["extend(digits.as_bytes()"], say: `Reč je na početku prazna. Funkcija <code>extend</code> dobija preostale cifre i reč koja se gradi, i treba da je dopuni na sve moguće načine. Svaki njen poziv se bavi samo jednom cifrom.` });
      const go = (d) => {
        for (let k = 0; k < ks[d].length; k++) {
          const c = ks[d][k], leaf = d === n - 1;
          pick[d] = k; pick.length = d + 1; word += c; moves++;
          if (leaf) words.push(word);
          snap({ level: d, leaf, hl: leaf ? ["word.push(letter)", "[] => found.push(word.clone())"] : ["word.push(letter)", "extend(rest, word, found)"],
            say: leaf ? `${k && (popped || n === 1) ? `Dolazi ${code(c)}. ` : `Za cifru ${digits[d]} se bira ${code(c)}. `}Cifara više nema, pa je ${code(word)} gotova reč. ${found ? "" : "U rezultat ide <b>kopija</b>, jer će se <code>word</code> i dalje menjati."}`
              : `Za cifru ${digits[d]} se bira ${code(c)}, pa je reč sada ${code(word)}. ${k || d ? "Ostatak se opet rešava od prvog slova sledećeg tastera." : "Ostatak, dakle sledeće cifre, prepušta se istoj funkciji."}` });
          if (leaf) found = true;
          else go(d + 1);
          word = word.slice(0, -1);
          if (leaf ? !popped : true) {
            moves++; pick.length = d + 1;
            const lastHere = k === ks[d].length - 1;
            snap({ level: d, undo: k, hl: ["word.pop()"], say: leaf ? `Slovo ${code(c)} se sklanja sa kraja, i ostaje ${word ? code(word) : "prazna reč"}. To je <b>vraćanje unazad</b>: reč je tačno onakva kakva je bila pre izbora, pa sledeće slovo može na isto mesto. Od sada se ovaj korak ne prikazuje posebno za poslednje slovo.`
              : `Sve reči koje počinju sa ${code(word + c)} su nađene, pa se i ${code(c)} sklanja. ${backSaid ? "" : "Pozivi ispod su za sobom sklonili svoja slova, zato je na kraju reči baš ono koje je ovde dodato. "}${lastHere ? `Taster ${digits[d]} nema više slova.` : `Sledeće je ${code(ks[d][k + 1])}.`}` });
            if (leaf) popped = true; else backSaid = true;
          } else moves++;
        }
        pick.length = d;
      };
      go(0);
      word = ""; pick.length = 0;
      snap({ done: true, answer: [...words], hl: ["let mut found = Vec::new()"], say: `Sva slova prvog tastera su isprobana, i reč je opet prazna, kao na početku. Nađeno je ${wordsN(words.length)}. Dodavanja i sklanjanja slova bilo je ukupno ${moves}, a nijedna privremena reč nije napravljena.` });
      return f;
    },
    draw(f, { digits }) {
      const o = [counter(digits ? `nađeno: ${f.words.length} od ${total(digits)}` : "prazan ulaz")];
      if (!digits) return o;
      o.push(...keyRows(digits, 50, (i, k) => {
        const p = f.pick[i];
        if (f.done) return "dim";
        if (p == null) return "idle";
        if (k === p) return i === f.level && f.undo != null ? "compare" : f.leaf ? "found" : "active";
        return k < p ? "dim" : "idle";
      }, f.done ? null : f.level));
      o.push(label("lw", 452, 82, "word"));
      [...digits].forEach((_, i) => { const c = f.word[i]; o.push(mark.cell("o" + i, 510 + i * 58, 92 - 34, 50, 46, c ?? "", { size: 22, state: c == null ? (f.undo != null && i === f.level ? "compare" : "ghost") : f.leaf ? "found" : "active" })); });
      o.push(...list(f.words, 226, (w, k) => (f.done || (f.leaf && k === f.words.length - 1) ? "found" : "seen")));
      return [...o, ...formula(412, f.done ? `ukupno: ${f.words.length}` : f.undo != null ? "pop" : f.leaf ? "push, pa kopija" : f.level != null ? "push" : "")];
    },
    article: [
      ["Ideja", `
        <p>Zamisli da reči pišeš olovkom na jednom papiriću. Napišeš <code>a</code>, pa <code>p</code>, i prepišeš <code>ap</code> u spisak. Obrišeš samo <code>p</code>, upišeš <code>q</code>, opet prepišeš. Kad potrošiš sva slova drugog tastera, obrišeš i <code>a</code>, pa kreneš sa <code>b</code>.</p>
        <p>To je <a href="../../concepts/vracanje-unazad.html">vraćanje unazad</a>: izaberi, reši ostatak, povuci izbor. Jedan papirić je dovoljan za sve reči.</p>`],
      ["Zašto rekurzija", `
        <p>Svaka cifra traži jednu petlju po slovima, a broj cifara nije unapred poznat. Rekurzija pravi onoliko petlji koliko treba: svaki poziv je jedna petlja, a u njoj se nalazi poziv za sledeću cifru.</p>
        <p>Kad cifara više nema, nema ni petlje. Reč je potpuna i ide u rezultat.</p>`],
      ["Pravilo koje sve drži", `
        <p>Svaki poziv <code>extend</code> ostavi reč <b>tačno onakvu kakvu je dobio</b>. Za kraj rekurzije je to očigledno, jer se reč ne menja. U petlji svako <code>push</code> ima svoj <code>pop</code>, a poziv između njih po istom pravilu ne ostavlja tragove.</p>
        <p>Zato svako slovo petlje kreće od istog početka. Bez <code>pop</code> bi se posle <code>ap</code> dobilo <code>apq</code>, pa <code>apqr</code>.</p>`],
      ["Zašto je brže od ostalih", `
        <p>Reči <code>ap</code>, <code>aq</code>, <code>ar</code> i <code>as</code> imaju isti početak. Ovde se on napiše jednom. Brojanje ga računa za svaku reč, a red po red ga za svaku prepisuje.</p>
        <p>Poslednji korak je kopiranje gotove reči. Dužina se tada zna, pa se zauzme tačno potrebna memorija i sva slova prepišu odjednom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 4<sup>n</sup>)</b>, zbog kopiranja 4<sup>n</sup> reči od po n slova. Samih dodavanja i sklanjanja slova ima manje: za četiri cifre sa po četiri slova 4 + 16 + 64 + 256 = 340 dodavanja i isto toliko sklanjanja.</p>
        <p><b>Memorija, O(n)</b> bez rezultata: jedna reč i najviše n + 1 poziv na steku.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>word</code> i <code>found</code> se prosleđuju kao <code>&mut</code>. Svi pozivi menjaju isti tekst i isti spisak, a Rust proverava da to ne rade istovremeno.</li>
        <li><code>[digit, rest @ ..]</code> je <a href="../../concepts/sabloni-isecaka.html">šablon isečka</a>: odvaja prvu cifru od ostalih. Grana <code>[]</code> je kraj rekurzije, i kompajler ne bi dozvolio da se zaboravi.</li>
        <li><code>digit - b'0'</code> radi iako je <code>digit</code> referenca, jer je oduzimanje definisano i za reference na brojeve.</li>
        <li><code>push</code> i <code>pop</code> menjaju samo kraj teksta. Kad se memorija jednom zauzme, više se ne traži nova.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Isti kostur rešava celu porodicu zadataka: podskupove (78), <a href="../leetcode_0046_permutations/index.html">permutacije (46)</a>, <a href="../leetcode_0039_combination_sum/index.html">zbirove (39)</a>, <a href="../leetcode_0022_generate_parentheses/index.html">raspored zagrada (22)</a> i <a href="../leetcode_0037_sudoku_solver/index.html">sudoku (37)</a>. Menja se samo spisak izbora i, kod težih, provera koja rano odbaci izbor bez izgleda na uspeh.</p>`],
    ],
  };

  LC.start({
    number: 17, title: "Letter Combinations of a Phone Number", difficulty: "Srednje", url: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/",
    meta: {
      date: "2026-12-13",
      card: "sve-kombinacije",
      summary: "Nabroj sve reči koje mogu da se otkucaju datim ciframa.",
      topics: ["Strings", "Recursion"],
      techniques: ["Backtracking", "Recursion", "Direct addressing"],
      structures: ["String", "Vec"],
      rust: ["flat_map", "push and pop", "Slice patterns", "with_capacity"],
    },
    input: {
      fields: [{ id: "digits", label: "digits", size: 8 }],
      presets: [
        { label: "Tri, pa četiri slova", values: { digits: "27" } },
        { label: "LeetCode 1", values: { digits: "23" } },
        { label: "LeetCode 2: jedna cifra", values: { digits: "2" } },
        { label: "Ista cifra dvaput", values: { digits: "77" } },
        { label: "Tri cifre", values: { digits: "234" } },
        { label: "Prazan ulaz", values: { digits: "" } },
      ],
      parse(v) {
        const digits = v.digits.trim();
        if (!/^[2-9]*$/.test(digits)) throw new Error("digits: dozvoljene su samo cifre od 2 do 9.");
        if (digits.length > 3 || total(digits) > MAX) throw new Error(`digits: za prikaz treba najviše ${MAX} reči, a to je do tri cifre. Ako su tri, najviše jedna sme da bude 7 ili 9.`);
        return { digits };
      },
      random(rnd) {
        for (;;) { const digits = Array.from({ length: Math.floor(rnd() * 4) }, () => 2 + Math.floor(rnd() * 8)).join(""); if (total(digits) <= MAX) return { digits }; }
      },
      /** Nezavisno od scena: prava dužina, bez ponavljanja, a svako slovo je na tasteru svoje cifre. */
      valid: ({ digits }, ans) => ans.length === (digits ? total(digits) : 0) && new Set(ans).size === ans.length
        && ans.every((w) => w.length === digits.length && [...w].every((c, i) => KEYS[+digits[i]].includes(c))),
    },
    scenes: [task, rowByRow, counting, back],
    compare: {
      nLabel: "broj cifara",
      layouts: [["three", "tri slova po cifri"], ["four", "četiri slova po cifri"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Meri se i pravljenje svih reči u rezultatu, a oslobađanje rezultata ne. Zadatak dozvoljava najviše 4 cifre; više ih je tu da se vidi kako vreme raste. Za 10 cifara sa po četiri slova reči je preko milion.",
      verdictTitle: "Izabrano: vraćanje unazad",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at("four", 4), b = at("four", 10), one = at("three", 1), x = (r, f) => round(r[f] / r.backtracking);
        return `<p>Sva tri rešenja imaju istu složenost, jer nijedno ne može da izbegne pravljenje svih reči. Odlučuje merenje: za četiri cifre sa po četiri slova, što je najveći ulaz iz zadatka, vraćanje unazad je ${x(a, "counting")} puta brže od brojanja i ${x(a, "row_by_row")} puta od rešenja red po red. Za deset cifara odnosi su ${x(b, "counting")} i ${x(b, "row_by_row")}.</p>
        <ul><li><b>Zašto ne red po red:</b> svaku međureč napravi, pa je baci, i u memoriji drži ceo prethodni red. Kod je ipak najkraći.</li>
        <li><b>Zašto ne brojanje:</b> za svaku reč iznova računa i onaj deo koji je isti kao kod prethodne, i to deljenjem.</li>
        <li><b>Gde izbor nije očigledan:</b> za jednu cifru je brojanje ${one.counting < one.backtracking ? `${round(one.backtracking / one.counting)} puta brže` : "približno jednako brzo"}. A ako treba samo jedna reč po rednom broju, ili posao treba podeliti na jednake delove, brojanje je prirodniji izbor.</li></ul>`;
      },
      article: [
        ["Tri načina da se napiše nepoznat broj petlji", `
          <p>Za poznat broj cifara rešenje bi bilo nekoliko ugnežđenih petlji. Svako rešenje ih zamenjuje na svoj način. Red po red ih izvršava jednu za drugom, pa mora da pamti sve međurezultate. Brojanje ih spaja u jednu dugačku petlju. Vraćanje unazad ih zadržava ugnežđene, ali ih pravi rekurzijom.</p>
          <p>Ako se reči zamisle kao stablo, u kom je svako slovo jedna grana, razlika se lepo vidi. Prvo rešenje ide sprat po sprat. Treće silazi jednom granom do kraja, pa se vraća do prvog raskršća. Drugo ne hoda po stablu, nego svaki list računa iz njegovog rednog broja.</p>`],
        ["Zašto linije na grafikonu idu uporedo", `
          <p>Vreme na osi ide logaritamski, a svaka nova cifra ga pomnoži sa tri ili četiri. Zato sve linije rastu podjednako, i razlika je samo u visini, odnosno u ceni jedne reči.</p>
          <p>U rasporedu „četiri slova po cifri“ rast je brži nego u drugom. Za deset cifara reči je oko osamnaest puta više, pa je toliko otprilike veće i vreme.</p>`],
        ["Šta se stvarno meri", `
          <p>Svaka reč u rezultatu je poseban <code>String</code>, dakle posebno zauzeta memorija. Taj deo posla imaju sva rešenja i ne može da se izbegne, jer ga traži potpis funkcije. Razlika je u svemu ostalom: u međurezultatima, u računanju slova i u načinu na koji se tekst popunjava.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Trebaju sve kombinacije:</b> vraćanje unazad.</li>
          <li><b>Neke kombinacije mogu rano da se odbace:</b> opet vraćanje unazad, jer se cela grana preskoči jednim uslovom.</li>
          <li><b>Treba k-ta, nasumična, ili deo svih:</b> brojanje.</li>
          <li><b>Kratak kod, malo kombinacija:</b> red po red.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brojač koji se uvećava u mestu.</b> Umesto deljenja se pamti izabrano slovo za svako mesto i poslednje se pomera za jedan, sa prenosom. To je brojanje bez deljenja, sa istim redosledom reči i bez nove ideje.</li>
          <li><b>Red sa skidanjem sa početka (<code>VecDeque</code>).</b> Čest oblik u rešenjima na sajtu: skini reč, dodaj njena produženja na kraj. To je red po red, samo su dva reda u istoj strukturi.</li>
          <li><b>Podela cifara na dve polovine.</b> Reči se naprave za svaku polovinu, pa se spoje sve sa svima. Isti broj reči, uz više međurezultata.</li></ul>`],
      ],
    },
  });
})();
