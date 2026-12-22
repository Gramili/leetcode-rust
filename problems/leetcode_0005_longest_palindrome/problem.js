// Longest Palindromic Substring: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const S = 60, GAP = 12;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const q = (t) => `„${esc(t)}“`;
  const code = (t) => `<code>${esc(t)}</code>`;

  const isPal = (t) => t === [...t].reverse().join("");
  /** Dužina najdužeg palindroma, računata nezavisno od scena. */
  const longest = (s) => { let m = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (isPal(s.slice(i, j))) m = Math.max(m, j - i); return m; };
  const palsOf = (s, len) => [...new Set(Array.from({ length: s.length - len + 1 }, (_, i) => s.slice(i, i + len)).filter(isPal))];

  const row = (s, y, state) => [...s].map((c, i) => mark.cell("a" + i, left(i, s.length), y, S, S, c, { sub: i, size: 24, state: state(i) }));
  const counter = (text) => mark.text("count", W / 2, 34, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Podvlaka ispod dela teksta [l, r), sa natpisom. */
  const span = (key, l, r, n, y, text, state) => (r > l ? [
    mark.link(key, left(l, n), y, left(r - 1, n) + S, y, { state }),
    mark.text(key + "t", (left(l, n) + left(r - 1, n) + S) / 2, y + 24, text, { anchor: "middle", size: 15, cls: "label" })] : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 300,
    lead: "Dat je tekst <code>s</code>. Vrati njegov najduži neprekidan deo koji se isto čita sa obe strane.",
    frames({ s }) {
      const n = s.length, best = longest(s), all = palsOf(s, best), at = s.indexOf(all[0]), f = [];
      f.push({ say: `Ulaz je tekst ${q(s)}, dužine ${n}. Ispod svakog slova je njegov indeks. Traži se neprekidan deo teksta, a da bude <b>palindrom</b>: da se isto čita sleva nadesno i zdesna nalevo.` });
      const bad = [...Array(Math.max(0, n - 1)).keys()].map((i) => [i, Math.min(n, i + 3)]).find(([l, r]) => !isPal(s.slice(l, r)));
      if (bad) f.push({ l: bad[0], r: bad[1], st: "compare", text: `${s.slice(...bad)}  →  obrnuto ${[...s.slice(...bad)].reverse().join("")}`, say: `Deo ${q(s.slice(...bad))} nije palindrom: obrnut glasi ${q([...s.slice(...bad)].reverse().join(""))}. Dovoljno je videti da se prvo i poslednje slovo razlikuju.` });
      const short = [];
      for (let len = best - 1; len > 1 && !short.length; len--) for (const p of palsOf(s, len)) if (!short.length && s.indexOf(p) < at) short.push([s.indexOf(p), len]);
      if (short.length) {
        const [l, len] = short[0];
        f.push({ l, r: l + len, st: "active", text: s.slice(l, l + len), say: `Zamka: ${q(s.slice(l, l + len))} jeste palindrom i nailazi se na njega prvi, ali nije najduži. Ne sme se stati na prvom nađenom, osim ako se zna da duži ne postoji.` });
      }
      f.push({ l: at, r: at + best, st: "found", text: all[0], say: `Najduži palindrom je ${q(all[0])}, dužine ${best}. ${best % 2 ? `Dužina je neparna, pa u sredini stoji jedno slovo, ${q(all[0][(best - 1) / 2])}, koje nema para.` : "Dužina je parna, pa sredina nije slovo, nego mesto <b>između</b> dva jednaka slova. Na parne palindrome se najčešće zaboravi."}` });
      f.push({ l: at, r: at + best, st: "found", text: all.join(" ili "), answer: all[0], say: all.length > 1 ? `Iste dužine ima više različitih palindroma: ${all.map(q).join(", ")}. Zadatak prihvata bilo koji, pa rešenja ne moraju da vrate isti.` : `Duži ne postoji, pa je odgovor ${q(all[0])}. Vraća se sam tekst, a ne njegova dužina ili položaj. Kad bi bilo više palindroma iste dužine, prihvatio bi se bilo koji.` });
      return f;
    },
    draw(f, { s }) {
      return [counter(`dužina teksta: ${s.length}`), ...row(s, 90, (i) => (f.l != null && i >= f.l && i < f.r ? f.st : "idle")), ...formula(250, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dat je tekst. Od svih njegovih neprekidnih delova treba izdvojiti one koji su palindromi, pa vratiti najduži. Na primer, u tekstu <code>babad</code> to su <code>bab</code> i <code>aba</code>. Oba imaju tri slova i oba su ispravan odgovor.</p>
        <p>Traži se <b>podniska</b>, dakle neprekidan deo. Slova se ne smeju preskakati. Postoji i sličan zadatak u kom se smeju, broj 516, ali on ima drugačije rešenje.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tekst ima od 1 do 1.000 znakova.</b> Nije prazan, pa odgovor uvek postoji: jedno slovo je palindrom.</li>
        <li><b>Znakovi su samo engleska slova i cifre.</b> Svaki zauzima jedan bajt, pa se sme raditi sa bajtovima.</li>
        <li><b>Veliko i malo slovo se razlikuju.</b> <code>Aa</code> nije palindrom.</li>
        <li><b>Ako ih ima više iste dužine, prihvata se bilo koji.</b></li></ul>`],
      ["Koliko mogućnosti ima", `
        <p>Tekst od n znakova ima n · (n + 1) / 2 neprekidnih delova. Za 1.000 znakova to je 500.500. Toliko ih može i da se nabroji, ali provera svakog košta još do n / 2 poređenja.</p>
        <p>Zato je glavno pitanje kako da se provera pojeftini. Sva brža rešenja koriste istu osobinu: kad se palindromu skinu oba kraja, i ostatak je palindrom. Jednom urađena provera zato može da posluži i za duži deo.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Zaboravljena parna dužina.</b> Ko traži samo palindrome sa slovom u sredini, u tekstu <code>cbbd</code> nađe samo jedno slovo, a odgovor je <code>bb</code>.</li>
        <li><b>Najduži zajednički deo sa obrnutim tekstom.</b> Primamljiva prečica: obrni tekst i nađi najduži deo koji postoji u oba. Za <code>abacdfgdcaba</code> tako ispadne <code>abacd</code>, jer se i u obrnutom tekstu nalazi na početku, ali to nije palindrom.</li>
        <li><b>Granice za jedan.</b> Lako se pogreši da li je desni kraj uključen. U Rustu isečak <code>s[l..r]</code> ne uključuje <code>r</code>, pa je dužina prosto r − l.</li></ul>`],
      ["Šta je u Rustu posebno", `
        <p><code>String</code> nema pristup po indeksu: <code>s[3]</code> se ne prevodi, jer znak u zapisu UTF-8 može da zauzme više bajtova. Pošto zadatak garantuje engleska slova i cifre, <code>s.as_bytes()</code> daje isečak bajtova u kom je indeks bajta isto što i indeks znaka.</p>
        <p>Rezultat je nov <code>String</code>. Dobro je praviti ga jednom, na kraju, a tokom rada pamtiti samo dva indeksa.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Proveri sve delove, od najdužeg", height: 320,
    time: "O(n³)", space: "O(1)",
    lead: "Isprobavaju se svi delovi teksta, prvo najduži. Prvi koji je palindrom ujedno je i najduži, pa se tu staje.",
    pro: "Očigledno tačno; staje čim nađe dug palindrom", con: "Svaka provera počinje iz početka i ništa se ne pamti",
    why: [["Prednost", "Zbog redosleda od dužih ka kraćim nije potrebno pamtiti najbolji do sada."], ["Mana", "Isti unutrašnji deo se proverava mnogo puta, jednom za svaki veći deo koji ga sadrži."]],
    frames({ s }) {
      const n = s.length, f = [];
      let windows = 0, cmp = 0;
      f.push({ l: 0, r: n, windows, cmp, hl: ["for len in (1..=n).rev()"], say: `Kreće se od cele dužine, ${n}, pa se smanjuje za po jedan. Kad se nađe prvi palindrom, duži sigurno ne postoji, jer su svi duži delovi već odbačeni.` });
      for (let len = n; len > 0; len--) for (let l = 0; l + len <= n; l++) {
        const r = l + len, part = s.slice(l, r);
        windows++;
        let ok = true;
        for (let k = 0; k < Math.floor(len / 2) && ok; k++) {
          const a = l + k, b = r - 1 - k;
          cmp++; ok = s[a] === s[b];
          f.push({ l, r, a, b, ok, k, windows, cmp, text: `${s[a]} ${ok ? "=" : "≠"} ${s[b]}`, hl: ok ? ["part[i] == part[n - 1 - i]"] : ["if is_palindrome("],
            say: ok ? `Deo ${q(part)}: ${k ? "i sledeći par, ka sredini, je jednak" : "krajevi su jednaki"}, ${code(`${s[a]} = ${s[b]}`)}. ${k === Math.floor(len / 2) - 1 ? "Više nema parova za poređenje." : "Nastavlja se ka sredini."}`
              : `Deo ${q(part)}: ${code(`${s[a]} ≠ ${s[b]}`)}, pa nije palindrom. ${windows === 1 ? "Metoda <code>all</code> staje na prvoj razlici, i ostali parovi se ne gledaju." : l + len < n ? "Prozor se pomera za jedno mesto." : `To je bio poslednji deo dužine ${len}, pa se prelazi na dužinu ${len - 1}.`}` });
        }
        if (ok) {
          f.push({ l, r, done: true, windows, cmp, text: part, answer: part, hl: ["return s[start..start + len]"],
            say: `${len === 1 ? `Došlo se do dužine 1. Jedno slovo je uvek palindrom, pa je odgovor ${q(part)}.` : `Svi parovi su jednaki, pa je ${q(part)} palindrom.`} Svi duži delovi su već odbačeni, zato se odmah vraća. Proverenih delova: ${windows}, poređenja slova: ${cmp}.` });
          return f;
        }
      }
      return f;
    },
    draw(f, { s }) {
      const n = s.length, inside = (i) => i >= f.l && i < f.r;
      const m = [counter(`delova: ${f.windows} · poređenja: ${f.cmp}`)];
      if (f.a != null) m.push(mark.arc("pair", mid(f.a, n), mid(f.b, n), 102, { state: f.ok ? "found" : "compare" }));
      m.push(...row(s, 110, (i) => (!inside(i) ? "dim" : f.done ? "found" : i === f.a || i === f.b ? (f.ok ? "found" : "compare") : f.a != null && (i < f.a || i > f.b) ? "seen" : "idle")));
      m.push(...span("win", f.l, f.r, n, 208, `dužina ${f.r - f.l}`, f.done ? "found" : "active"), ...formula(285, f.text));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Svaki deo teksta je određen početkom i dužinom. Dve petlje nabroje sve takve delove, a pomoćna funkcija za svaki proveri da li je palindrom tako što poredi krajeve i ide ka sredini.</p>
        <p>Jedina dosetka je redosled. Ako se prvo isprobaju svi delovi dužine n, pa n − 1 i tako dalje, prvi uspeh je odmah i konačan odgovor.</p>`],
      ["Zašto je tačno", `
        <p>Nijedan deo se ne preskače, a kad funkcija vrati rezultat, svi duži su već provereni i odbačeni. Petlja uvek nešto vrati, jer je na dužini 1 svaki deo palindrom. Zato poslednji red, koji vraća prazan tekst, služi samo da bi funkcija bila potpuna i za prazan ulaz.</p>`],
      ["Gde se gubi vreme", `
        <p>Posmatraj tekst <code>xabbay</code>. Provera dela <code>abba</code> poredi <code>a</code> sa <code>a</code>, pa <code>b</code> sa <code>b</code>. Kasnije bi provera dela <code>bb</code> ponovo poredila ista dva slova. Kod dugih tekstova sa mnogo jednakih slova isti parovi se porede hiljadama puta.</p>
        <p>To je znak da odgovore treba pamtiti, ili ih računati redom u kom jedan sledi iz drugog. Prvo radi tabela, a drugo širenje iz centra. Manacherov algoritam spaja obe ideje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³)</b> u najgorem slučaju: oko n² / 2 delova i do n / 2 poređenja za svaki. Najgore prolaze tekstovi u kojima se razlika nalazi tek duboko u sredini, na primer dugačak niz slova <code>a</code> sa dva različita slova usred njega.</p>
        <p>Na običnom tekstu se krajevi razlikuju već u prvom poređenju, pa je provera uglavnom O(1), a ukupno vreme bliže O(n²). Ako je ceo tekst palindrom, gotovo je u prvom pokušaju.</p>
        <p><b>Memorija, O(1)</b>, osim samog rezultata. Isečak <code>&bytes[start..start + len]</code> je samo pogled na postojeći tekst, bez kopiranja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(1..=n).rev()</code> je opseg od n naniže. <code>..=</code> uključuje i gornju granicu.</li>
        <li><code>all</code> vraća <code>true</code> ako uslov važi za sve elemente, i staje na prvom za koji ne važi. Za prazan opseg vraća <code>true</code>, pa jedno slovo prolazi bez posebnog slučaja.</li>
        <li><code>0..=n - len</code> ne može da ode ispod nule, jer <code>len</code> nikad nije veće od <code>n</code>. Sa tipom <code>usize</code> na to uvek treba misliti.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const TC = 46, TR = 34;
  const tx = (j, n) => (W - n * TC) / 2 + 16 + j * TC, ty = (i, n) => 76 + (9 - n) * TR / 2 + i * TR;
  const table = {
    id: "tabela", tab: "2. Tabela", name: "Tabela", file: "dp_table", title: "Pamti odgovor za svaki deo teksta", height: 450,
    time: "O(n²)", space: "O(n²)",
    lead: "Red je početak, a kolona kraj dela. Dug deo je palindrom ako su mu krajevi jednaki, a kraći deo unutar njega već označen kao palindrom.",
    pro: "Svaki deo se proverava jednim poređenjem; tabela odgovara na pitanje o svakom delu", con: "Za n znakova čuva n² polja, iako je potreban samo najbolji",
    why: [["Prednost", "Na kraju se za svaki deo teksta zna da li je palindrom. Neki drugi zadaci traže baš to."], ["Mana", "Popunjava se cela polovina tabele, i kad u tekstu nema dugih palindroma."]],
    frames({ s }) {
      const n = s.length, v = {}, f = [];
      let best = [0, 1];
      const snap = (o) => f.push({ v: { ...v }, best: [...best], ...o });
      snap({ hl: ["let mut table"], say: `Polje u redu i i koloni j odgovara na jedno pitanje: da li je deo teksta od indeksa i do indeksa j, uključujući oba, palindrom? Koriste se samo polja na dijagonali i iznad nje, jer kraj ne može da bude pre početka.` });
      for (let i = 0; i < n; i++) v[`${i},${i}`] = true;
      snap({ hl: ["row[i] = true"], say: "Na dijagonali su početak i kraj isti, dakle jedno slovo. Ono je uvek palindrom, pa tu odmah piše „da“." });
      for (let len = 2; len <= n; len++) for (let i = 0; i + len <= n; i++) {
        const j = i + len - 1, eq = s[i] === s[j], inside = len === 2 || v[`${i + 1},${j - 1}`], ok = eq && inside, part = s.slice(i, j + 1);
        v[`${i},${j}`] = ok;
        const better = ok && len > best[1];
        if (better) best = [i, len];
        const first = i === 0 ? `Dužina ${len}. ` : "";
        snap({ i, j, ok, dep: len > 2, text: `${part}:  ${s[i]} ${eq ? "=" : "≠"} ${s[j]}${eq && len > 2 ? `,  unutra ${s.slice(i + 1, j)}: ${inside ? "da" : "ne"}` : ""}  →  ${ok ? "da" : "ne"}`,
          hl: ok ? ["table[i][j] = true", ...(better ? ["(best_start, best_len) = (i, len)"] : [])] : ["if bytes[i] == bytes[j] && inside"],
          say: first + (!eq ? `Deo ${q(part)} ima različite krajeve, ${code(`${s[i]} ≠ ${s[j]}`)}, pa nije palindrom, kakva god da je unutrašnjost.`
            : len === 2 ? `Deo ${q(part)} su dva jednaka susedna slova. Između njih nema ničega, pa je to palindrom.`
            : inside ? `Krajevi dela ${q(part)} su jednaki, a za unutrašnjost ${q(s.slice(i + 1, j))} u polju levo dole već piše „da“. Zato je i ovaj deo palindrom, a slova unutra se ne porede ponovo.`
            : `Krajevi dela ${q(part)} su jednaki, ali unutrašnjost ${q(s.slice(i + 1, j))} nije palindrom. Jednaki krajevi nisu dovoljni.`) + (better ? ` To je najduži do sada: ${len}.` : "") });
      }
      const ans = s.slice(best[0], best[0] + best[1]);
      snap({ done: true, answer: ans, text: ans, hl: ["s[best_start..best_start + best_len]"], say: `Tabela je popunjena: ${n * (n + 1) / 2} polja, svako sa najviše jednim poređenjem slova. Najduži palindrom je ${q(ans)}. Popunjavanje ide po dužini da bi unutrašnjost uvek bila izračunata pre dela koji je sadrži.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`red = početak, kolona = kraj · najduži: ${s.slice(f.best[0], f.best[0] + f.best[1])}`)];
      const hot = (a, b) => a === b;
      for (let i = 0; i < n; i++) {
        m.push(mark.text("c" + i, tx(i, n) + TC / 2 - 2, ty(0, n) - 10, s[i], { anchor: "middle", cls: hot(i, f.j) ? "strong" : "label", size: hot(i, f.j) ? 20 : 17 }));
        m.push(mark.text("r" + i, tx(0, n) - 18, ty(i, n) + 22, s[i], { anchor: "middle", cls: hot(i, f.i) ? "strong" : "label", size: hot(i, f.i) ? 20 : 17 }));
        for (let j = i; j < n; j++) {
          const val = f.v[`${i},${j}`], isBest = f.done && i === f.best[0] && j === f.best[0] + f.best[1] - 1;
          const state = i === f.i && j === f.j ? (f.ok ? "found" : "compare") : f.dep && i === f.i + 1 && j === f.j - 1 ? "active" : isBest ? "found" : val == null ? "ghost" : val ? "seen" : "idle";
          m.push(mark.cell(`t${i}_${j}`, tx(j, n), ty(i, n), TC - 4, TR - 4, val == null ? "" : val ? "da" : "ne", { size: 14, state }));
        }
      }
      m.push(...formula(425, f.text));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se svaki deo proverava iz početka, koristi se odgovor za kraći deo. Deo od i do j je palindrom tačno kad važe oba uslova:</p>
        <ul><li>krajnja slova su jednaka, <code>s[i] == s[j]</code>;</li>
        <li>deo između njih, od i + 1 do j − 1, jeste palindrom.</li></ul>
        <p>Drugi uslov se ne računa, nego se pročita iz tabele. To je osnovni oblik <a href="../../concepts/dinamicko-programiranje.html">dinamičkog programiranja</a>: veliki zadatak se rešava pomoću odgovora na manje, koji su zapamćeni.</p>`],
      ["Zašto redosled po dužini", `
        <p>Polje (i, j) zavisi od polja (i + 1, j − 1), koje je red niže i kolonu levo. Kad bi se tabela popunjavala red po red odozgo, to polje još ne bi bilo izračunato i u njemu bi pisalo netačno <code>false</code>.</p>
        <p>Deo između krajeva je uvek za dva kraći. Zato je dovoljno ići po dužini: prvo svi delovi od dva slova, pa od tri, i tako redom. U animaciji se to vidi kao kretanje po dijagonalama.</p>`],
      ["Posebni slučajevi", `
        <ul><li><b>Dužina 1.</b> Dijagonala se popuni odmah.</li>
        <li><b>Dužina 2.</b> Unutrašnjost bi išla od i + 1 do i, što je prazan deo. U tabeli on nema svoje mesto, pa se slučaj izdvaja uslovom <code>len == 2</code>. Bez njega nijedan parni palindrom ne bi bio nađen, jer svi potiču od para jednakih suseda.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Polja iznad dijagonale ima n · (n − 1) / 2, i za svako se poredi najviše jedan par slova. Za 1.000 znakova to je 499.500 polja. Broj polja ne zavisi od sadržaja: i za tekst bez ijednog dužeg palindroma popunjava se sve.</p>
        <p><b>Memorija, O(n²).</b> Tabela za 1.000 znakova ima milion polja po jedan bajt. Polovina ispod dijagonale se ne koristi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>vec![vec![false; n]; n]</code> pravi niz redova, a svaki red je zaseban niz. Više o tome na stranici <a href="../../concepts/matrica.html">Matrica</a>.</li>
        <li><code>len == 2 || table[i + 1][j - 1]</code>: desna strana se računa samo ako leva nije tačna. Zato za dužinu 2 nema pristupa polju ispod dijagonale.</li>
        <li><code>(best_start, best_len) = (i, len)</code> menja dve promenljive odjednom. Iza <code>let</code> bi ovo napravilo nove, a bez njega upisuje u postojeće.</li></ul>`],
      ["Kada je tabela pravi izbor", `
        <p>Kad je potreban odgovor za <b>mnogo</b> delova, a ne samo za najduži. Na primer, kad treba prebrojati sve palindromske delove, ili podeliti tekst na najmanje palindroma (zadatak 132). Tada se tabela jednom napravi, pa se iz nje samo čita.</p>`],
    ],
  };

  // ---------- 3. širenje ----------
  const expand = {
    id: "sirenje", tab: "3. Širenje iz centra", name: "Širenje iz centra", file: "expand_center", title: "Kreni od sredine i širi dok su krajevi jednaki", height: 350,
    time: "O(n²)", space: "O(1)",
    lead: "Svaki palindrom ima sredinu. Dovoljno je isprobati sve sredine i od svake širiti levo i desno, sve dok su slova sa obe strane jednaka.",
    pro: "Bez tabele; staje čim naiđe na razliku, pa je na običnom tekstu skoro linearno", con: "Za tekst od istih slova svaka sredina se širi do ivice",
    why: [["Prednost", "Jedno neuspelo poređenje odjednom odbacuje sve duže palindrome sa istom sredinom."], ["Cena", "Parne i neparne sredine moraju da se isprobaju odvojeno."]],
    frames({ s }) {
      const n = s.length, f = [];
      let best = [0, 0], centers = 0, cmp = 0;
      const snap = (o) => f.push({ best: [...best], centers, cmp, ...o });
      snap({ hl: ["let (mut best_left, mut best_right)"], say: `Umesto da se bira početak i kraj, bira se <b>sredina</b>. Palindrom neparne dužine ima slovo u sredini, a palindrom parne dužine mesto između dva slova.` });
      let edgeSaid = false, evenSaid = false;
      for (let i = 0; i < n; i++) for (const even of [false, true]) {
        let l = i, r = even ? i : i + 1;
        centers++;
        const c = { i, even };
        const who = even ? (i === 0 ? "ispred prvog slova" : `između indeksa ${i - 1} i ${i}`) : `${q(s[i])} na indeksu ${i}`;
        let start = `Sredina je ${who}. `;
        if (even && i && !evenSaid) { start += "Kreće se od praznog dela, pa se prvo porede dva susedna slova. "; evenSaid = true; }
        while (l > 0 && r < n && s[l - 1] === s[r]) {
          cmp++; l--; r++;
          snap({ c, l, r, a: l, b: r - 1, ok: true, text: `${s[l]} = ${s[r - 1]}`, hl: ["t[l - 1] == t[r]", "l -= 1;", "r += 1;"],
            say: `${start}Slova sa obe strane su jednaka, ${code(`${s[l]} = ${s[r - 1]}`)}, pa se palindrom širi na ${q(s.slice(l, r))}.` });
          start = "";
        }
        const edge = l === 0 || r === n, better = r - l > best[1] - best[0];
        if (!edge) cmp++;
        if (better) best = [l, r];
        const why = edge ? (l === r && i === 0 ? "Levo nema slova, pa ovde nema ni palindroma." : `${l === 0 ? "Levo" : "Desno"} više nema slova, pa širenje staje.${edgeSaid ? "" : " Ta dva uslova se proveravaju pre poređenja, da indeks ne bi izašao iz teksta."}`)
          : `${code(`${s[l - 1]} ≠ ${s[r]}`)}, pa širenje staje.${cmp === 1 ? " Nijedan duži palindrom sa ovom sredinom ne postoji, i nema potrebe ići dalje." : ""}`;
        if (edge) edgeSaid = true;
        snap({ c, l, r, ...(edge ? {} : { a: l - 1, b: r, ok: false, text: `${s[l - 1]} ≠ ${s[r]}` }), hl: better ? ["if right - left > best_right - best_left", "(best_left, best_right) = (left, right)"] : ["if right - left > best_right - best_left"],
          say: `${start}${why}${better ? ` Nov najduži: ${q(s.slice(l, r))}, dužine ${r - l}.` : r - l > 1 ? ` Nađeno je ${q(s.slice(l, r))}, ali to nije duže od najboljeg.` : ""}` });
      }
      const ans = s.slice(...best);
      snap({ done: true, answer: ans, text: ans, hl: ["s[best_left..best_right]"], say: `Isprobane su sve sredine. Bilo ih je ${centers}, a poređenja slova ${cmp}. Najduži palindrom je ${q(ans)}. Tek sada se pravi nov tekst; do tada su se pamtila samo dva indeksa.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [counter(`sredina: ${f.centers} · poređenja: ${f.cmp}`)];
      const inside = (i) => f.c && i >= f.l && i < f.r;
      if (f.a != null) m.push(mark.arc("pair", mid(f.a, n), mid(f.b, n), 102, { state: f.ok ? "found" : "compare" }));
      m.push(...row(s, 110, (i) => (f.done ? (i >= f.best[0] && i < f.best[1] ? "found" : "dim") : i === f.a || i === f.b ? (f.ok ? "found" : "compare") : inside(i) ? "active" : "idle")));
      if (f.c) m.push(mark.pointer("center", f.c.even ? left(f.c.i, n) - GAP / 2 : mid(f.c.i, n), 194, "sredina", { state: "active" }));
      m.push(...span("best", f.best[0], f.best[1], n, 250, "najduži do sada", "found"), ...formula(325, f.text));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Gruba sila bira dva kraja i proverava ka unutra. Ovde se ide obrnuto: izabere se sredina, pa se palindrom gradi ka spolja. Dokle god su slova sa obe strane jednaka, deo raste za po jedno slovo na svakoj strani. Prva razlika znači kraj, jer bi svaki duži palindrom sa istom sredinom morao da sadrži baš taj nejednak par.</p>
        <p>Tako se za jednu sredinu u jednom potezu proverava cela porodica delova, a ne svaki posebno.</p>`],
      ["Dve vrste sredina", `
        <p>Tekst od n slova ima n sredina na slovima i još n − 1 između slova. Kod oba slučaja obrađuje ista funkcija, samo sa različitim početkom:</p>
        <pre>(i, i + 1)   // jedno slovo: neparna dužina
(i, i)       // prazan deo ispred slova i: parna dužina</pre>
        <p>Deo se pamti kao <code>[l, r)</code>, bez desne granice. Zbog toga prazan početni deo nije poseban slučaj. U sledećem koraku se porede <code>t[l - 1]</code> i <code>t[r]</code>, a to su baš dva slova oko te sredine.</p>`],
      ["Zašto je tačno", `
        <p>Najduži palindrom, kao i svaki drugi, ima tačno jednu sredinu. Petlja isprobava sve sredine, pa i tu. Širenje od nje ne može da stane pre njegovih krajeva, jer su svi parovi unutar palindroma jednaki. Ne može ni da ode dalje, jer bi tada postojao duži.</p>
        <p>U kodu se isprobava i sredina ispred prvog slova. Ona ne daje ništa, ali ni ne smeta, a petlja bez nje bi imala poseban slučaj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. Kad su sva slova ista, svaka sredina se širi do ivice, što je oko n² / 2 poređenja: za 1.000 znakova pola miliona.</p>
        <p>Na običnom tekstu većina sredina stane na prvom poređenju. Tada je ukupan broj poređenja blizu 2n, dakle oko 2.000 umesto pola miliona. Tabela tu razliku ne može da iskoristi, jer se uvek popunjava cela.</p>
        <p><b>Memorija, O(1)</b>, ako se ne računa rezultat. Pamte se samo granice trenutnog i najdužeg dela.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Uslovi u <code>while</code> su poređani namerno. <code>l > 0</code> mora da bude pre <code>t[l - 1]</code>, jer bi <code>0 - 1</code> sa tipom <code>usize</code> prekinulo program.</li>
        <li><code>for (from, to) in [(i, i + 1), (i, i)]</code> prolazi kroz niz od dva para. To je kraće od dva skoro ista poziva jedan ispod drugog.</li>
        <li><code>expand</code> prima <code>&[u8]</code>, dakle samo pogled na tekst. Ništa se ne kopira do poslednjeg reda.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad se traži najbolji deo, ne mora se birati po krajevima. Pitanje „šta taj deo jednoznačno određuje?“ ovde daje sredinu, a onda se svi kandidati sa istom sredinom obrade odjednom.</p>
        <p>Ista funkcija, uz brojanje umesto poređenja dužina, rešava zadatak 647 (Palindromic Substrings). Više primera je na stranici <a href="../../concepts/sirenje-iz-centra.html">Širenje iz centra</a>.</p>`],
    ],
  };

  // ---------- 4. Manacher ----------
  const MS = 36, MC = 32;
  const mx = (k, m) => (W - m * MS) / 2 + 34 + k * MS, mm = (k, m) => mx(k, m) + MC / 2;
  const manacher = {
    id: "manacher", tab: "4. Manacher", name: "Manacherov algoritam", file: "manacher", best: true, technique: ["Manacher's algorithm"], title: "Ne širi ponovo ono što se vidi u ogledalu", height: 370,
    time: "O(n)", space: "O(n)",
    lead: "I dalje se širi iz svake sredine, ali se koristi simetrija. Unutar već nađenog palindroma desna strana je slika leve, pa se početna širina pročita umesto da se računa.",
    pro: "Linearno za svaki tekst, i kad su sva slova ista", con: "Najteže za razumevanje; na kratkom i raznovrsnom tekstu sporije od običnog širenja",
    why: [["Prednost", "Nijedan par unutar poznatog dela ne poredi se ponovo, pa najgori slučaj nestaje."], ["Cena", "Dva pomoćna niza dvostruke dužine i jedno pravilo koje treba dobro razumeti."]],
    frames({ s }) {
      const t = ["#", ...[...s].flatMap((c) => [c, "#"])], m = t.length, rad = Array(m).fill(null), f = [];
      let c = 0, right = 0, best = 0, cmp = 0;
      const said = {};
      const once = (key, long, short = "") => (said[key] ? short : ((said[key] = true), long));
      const snap = (o) => f.push({ rad: [...rad], c, right, best, cmp, ...o });
      const part = (i, r) => s.slice((i - r) / 2, (i - r) / 2 + r);
      snap({ hl: ["t.extend([byte, b'#'])"], say: `Između slova i na oba kraja se umeće razdvajač <code>#</code>. Tako sredina parnog palindroma više nije „između“ slova, nego na razdvajaču, pa su sve sredine obična mesta. Tekst od ${s.length} slova ima ${m} mesta.` });
      for (let i = 0; i < m; i++) {
        const mir = 2 * c - i, inside = i < right, r0 = inside ? Math.min(rad[mir], right - i) : 0;
        if (inside) {
          const lim = right - i, rm = rad[mir];
          snap({ i, mir, r: r0, hl: ["radius[2 * center - i].min(right - i)"], text: `min(${rm}, ${lim}) = ${r0}`,
            say: `Mesto ${i} je unutar palindroma sa sredinom ${c}. ${once("mirror", `Njegova slika u ogledalu je isto toliko levo od te sredine: <code>2 · ${c} − ${i} = ${mir}</code>. `, `Slika je na mestu ${mir}. `)}Tamo piše ${rm}, a do desnog kraja ima ${lim}. ${rm < lim ? `Slika se završava pre kraja, pa ovde važi isto: ${r0}.` : rm > lim ? `${once("over", "Slika izlazi iz poznatog dela, a iza njegovog kraja se ništa ne zna. Zato se uzima samo do kraja", "Uzima se samo do kraja")}: ${lim}.` : `Slika seže tačno do kraja. Sigurno je ${r0}, a možda može i dalje.`}` });
        }
        let r = r0;
        const before = cmp;
        while (r < i && i + r + 1 < m && t[i - r - 1] === t[i + r + 1]) { r++; cmp++; }
        const edge = r === i || i + r + 1 === m;
        if (!edge) cmp++;
        rad[i] = r;
        const moved = i + r > right, better = r > rad[best] || (i === 0);
        const oldRight = right;
        if (moved) { c = i; right = i + r; }
        const wins = r > rad[best] && i !== best;
        if (wins) best = i;
        const grew = r - r0, what = t[i] === "#" ? "razdvajač" : `slovo ${esc(t[i])}`;
        const why = edge ? "Dalje nema teksta." : `Sledeći par je različit, ${code(`${t[i - r - 1]} ≠ ${t[i + r + 1]}`)}.`;
        snap({ i, r, ok: grew > 0, pair: edge ? null : [i - r - 1, i + r + 1], hl: [...(grew ? ["r += 1;"] : []), "radius[i] = r;", ...(moved ? ["(center, right) = (i, i + r)"] : []), ...(wins ? ["best = i;"] : [])],
          text: `radius[${i}] = ${r}${r ? `   ${part(i, r)}` : ""}`,
          say: `${inside ? "" : `Sredina je mesto ${i}, ${what}. ${i ? "Nije unutar poznatog dela, pa se kreće od nule. " : ""}`}${grew ? `${inside ? "Iza desnog kraja se nastavlja poređenjem, i širi" : "Širi"} se za ${grew}. ` : inside ? "Nema daljeg širenja. " : ""}${why} ${r > 1 || (r && better) ? `Poluprečnik ${r} je ujedno dužina palindroma ${q(part(i, r))} u polaznom tekstu. ` : ""}${moved ? once("moved", `Ovaj palindrom seže do mesta ${right}, dalje od dosadašnjeg ${oldRight}, pa on postaje novo ogledalo. `, `Novo ogledalo je sredina ${i}, a desni kraj ${right}. `) : ""}${wins ? "To je najduži do sada." : ""}` });
      }
      const r = rad[best], ans = part(best, r);
      snap({ done: true, answer: ans, text: ans, hl: ["let start = (best - radius[best]) / 2"], say: `Najveći poluprečnik je ${r}, na mestu ${best}. Početak u polaznom tekstu je <code>(${best} − ${r}) / 2 = ${(best - r) / 2}</code>, a dužina ${r}, pa je odgovor ${q(ans)}. Poređenja je bilo ${cmp}. Desni kraj se nikad ne vraća, pa ih ne može biti mnogo više od broja mesta, ${m}.` });
      return f;
    },
    draw(f, { s }) {
      const t = ["#", ...[...s].flatMap((c) => [c, "#"])], n = t.length, o = [counter(`mesta: ${n} · poređenja: ${f.cmp}`)];
      const inPal = (k) => (f.done ? Math.abs(k - f.best) <= f.rad[f.best] : f.i != null && Math.abs(k - f.i) <= f.r);
      const state = (k) => (f.done ? (inPal(k) ? "found" : "dim") : k === f.i ? "active" : k === f.mir ? "compare" : f.pair?.includes(k) ? "compare" : inPal(k) ? "seen" : "idle");
      o.push(mark.text("lt", 14, 133, "t", { cls: "label", size: 15 }), mark.text("lr", 14, 209, "radius", { cls: "label", size: 15 }));
      if (f.mir != null && f.mir !== f.i) o.push(mark.arc("mirror", mm(f.mir, n), mm(f.i, n), 104, { state: "compare" }));
      else if (f.pair) o.push(mark.arc("pair", mm(f.pair[0], n), mm(f.pair[1], n), 104, { state: "compare" }));
      t.forEach((ch, k) => {
        o.push(mark.cell("t" + k, mx(k, n), 112, MC, 34, ch, { size: 17, state: state(k), sub: k }));
        o.push(mark.cell("r" + k, mx(k, n), 188, MC, 32, f.rad[k] ?? "", { size: 15, state: f.rad[k] == null ? "ghost" : f.done ? (k === f.best ? "found" : "idle") : k === f.mir ? "compare" : k === f.i ? "found" : "idle" }));
      });
      if (!f.done && f.right > 0) {
        const l = 2 * f.c - f.right;
        o.push(mark.link("far", mx(l, n), 246, mx(f.right, n) + MC, 246, { state: "active" }),
          mark.text("fart", mm(f.c, n), 272, `ogledalo: sredina ${f.c}, desni kraj ${f.right}`, { anchor: f.c < 4 ? "start" : f.c > n - 5 ? "end" : "middle", cls: "label", size: 15 }));
      }
      return [...o, ...formula(332, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Širenje iz centra za svaku sredinu kreće od nule, i zaboravi sve što je ranije videlo. A ako je nađen veliki palindrom, o njegovoj desnoj polovini se već sve zna: ona je slika leve. Ako je na levoj strani oko nekog mesta bio palindrom dužine 3, isti takav postoji i na desnoj, oko mesta koje je isto toliko daleko od sredine.</p>
        <p>Zato se pamti palindrom koji seže <b>najdalje udesno</b>, i on služi kao ogledalo. Nova sredina unutar njega ne kreće od nule, nego od širine svoje slike. Algoritam je 1975. objavio Glenn Manacher.</p>`],
      ["Čemu služe razdvajači", `
        <p>Parni i neparni palindromi imaju različite sredine. Umesto dva slučaja, u tekst se umeću razdvajači:</p>
        <pre>aba   ->  #a#b#a#      sredina je slovo b
abba  ->  #a#b#b#a#    sredina je razdvajač</pre>
        <p>Razdvajač se poredi samo sa razdvajačem. Ako se na jednoj strani gleda slovo, na istoj udaljenosti sa druge strane je takođe slovo. Zato nije važno koji je znak izabran.</p>
        <p>Dobija se i lep bonus: poluprečnik u proširenom tekstu jednak je <b>dužini</b> palindroma u polaznom. Za <code>#a#b#a#</code> se od sredine poklapaju tri mesta na svaku stranu, a <code>aba</code> ima tri slova.</p>`],
      ["Tri slučaja kod ogledala", `
        <p>Neka je sredina i unutar ogledala, a njena slika ima poluprečnik p. Do desnog kraja ogledala ima još d mesta.</p>
        <ul><li><b>p &lt; d:</b> palindrom slike je ceo unutar ogledala, zajedno sa parom koji ga je zaustavio. I ovde staje na istom mestu, pa je odgovor p.</li>
        <li><b>p &gt; d:</b> slika izlazi iz ogledala. Ovde je odgovor tačno d. Kad bi bio veći, i samo ogledalo bi moglo da se proširi za još jedno mesto, a ono je stalo.</li>
        <li><b>p = d:</b> sigurno je d, a šta je iza kraja još niko nije gledao. Samo tada se nastavlja sa poređenjem.</li></ul>
        <p>U kodu su sva tri slučaja spojena: kreće se od <code>min(p, d)</code>, pa se pokuša širenje. U prva dva ono stane već na prvom paru.</p>`],
      ["Zašto je linearno", `
        <p>U <code>for</code> petlji je još jedna petlja, pa izgleda kao O(n²). Ali svako <b>uspešno</b> poređenje gura desni kraj za jedno mesto udesno, a on se nikad ne vraća. Uspešnih zato može biti najviše onoliko koliko ima mesta. Neuspešno poređenje je najviše jedno po sredini, jer se posle njega staje.</p>
        <p>Ukupno je to najviše dva puta broj mesta, dakle oko 4n poređenja, kakav god bio tekst.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za 1.000 istih slova širenje iz centra napravi oko pola miliona poređenja, a ovde ih je oko 2.000.</p>
        <p><b>Memorija, O(n).</b> Prošireni tekst i niz poluprečnika imaju po 2n + 1 mesto. Može i bez proširenog teksta, ali je tada potrebno odvojeno voditi parne i neparne sredine.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>t.extend([byte, b'#'])</code> dodaje dva elementa odjednom, bez pravljenja privremenog niza na heap-u.</li>
        <li><code>2 * center - i</code> ne može da bude negativno. Za i unutar ogledala slika je uvek desno od njegovog levog kraja.</li>
        <li><code>r &lt; i</code> čuva levu ivicu i mora da bude ispred <code>t[i - r - 1]</code>, jer bi oduzimanje ispod nule prekinulo program.</li>
        <li><code>(center, right) = (i, i + r)</code> menja obe promenljive odjednom. One uvek opisuju isti palindrom, pa ih ne treba menjati odvojeno.</li></ul>`],
      ["Na kom primeru se najbolje vidi", `
        <p>Izaberi „Ceo tekst je palindrom“ ili „Sva slova ista“. Kad se dođe do velikog palindroma, sve sredine desno od njegove sredine dobiju širinu iz ogledala, bez novih poređenja slova unutar njega. Opštije o ideji piše na stranici <a href="../../concepts/manacherov-algoritam.html">Manacherov algoritam</a>.</p>`],
    ],
  };

  LC.start({
    number: 5, title: "Longest Palindromic Substring", difficulty: "Srednje", url: "https://leetcode.com/problems/longest-palindromic-substring/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: palindromi se u stvarnim podacima gotovo ne traže",
      summary: "Nađi najduži deo teksta koji se isto čita sa obe strane.",
      topics: ["Strings", "Palindrome"],
      techniques: ["Brute force", "Dynamic programming", "Expand around center", "Manacher's algorithm"],
      structures: ["Matrix", "String"],
      rust: ["as_bytes", "enumerate"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 14 }],
      presets: [
        { label: "Duži parni posle kraćeg", values: { s: "anabba" } },
        { label: "LeetCode 1: dva odgovora", values: { s: "babad" } },
        { label: "LeetCode 2: parna dužina", values: { s: "cbbd" } },
        { label: "Ceo tekst je palindrom", values: { s: "anavana" } },
        { label: "Sva slova ista", values: { s: "aaaaaa" } },
        { label: "Razlika u sredini", values: { s: "aaabcaaa" } },
        { label: "Bez ponavljanja", values: { s: "abcdef" } },
      ],
      parse(v) {
        const s = v.s.trim();
        if (!/^[0-9A-Za-z]+$/.test(s)) throw new Error("s: dozvoljena su samo engleska slova i cifre, bar jedan znak.");
        if (s.length > 9) throw new Error("s: za prikaz treba najviše 9 znakova.");
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 9), letters = 1 + Math.floor(rnd() * 4);
        return { s: Array.from({ length: n }, () => "abcd"[Math.floor(rnd() * letters)]).join("") };
      },
      valid: ({ s }, ans) => s.includes(ans) && isPal(ans) && ans.length === longest(s),
    },
    scenes: [task, brute, table, expand, manacher],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["random", "nasumična slova"], ["halves", "aaa…bc…aaa"], ["same", "sva slova ista"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Zadatak dozvoljava najviše 1.000 znakova. Za 3.000 gruba sila nije merena, jer bi trajala predugo.",
      verdictTitle: "Izabrano: Manacherov algoritam",
      verdict(bench, num) {
        const at = (layout, n = 1000) => bench[layout].find((k) => k.n === n), rnd = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, f, n) => { const r = at(layout, n); return rnd(r[f] / r.manacher); };
        const loss = rnd(at("random").manacher / at("random").expand_center), same = at("same"), us = (v) => rnd(v / 1000);
        return `<p>Jedino ima linearno vreme, pa ne postoji tekst koji može da ga uspori. Za 1.000 istih slova izmereno je ${x("same", "expand_center")} puta brže od širenja iz centra i ${x("same", "dp_table")} puta brže od tabele. Za 3.000 slova prednost nad širenjem je već ${x("same", "expand_center", 3000)} puta.</p>
        <ul><li><b>Gde izabrano rešenje gubi:</b> na nasumičnom tekstu. Tamo se palindromi ne šire daleko, pa nema šta da se uštedi, a pomoćni nizovi ipak moraju da se naprave. Širenje iz centra je za 1.000 nasumičnih slova ${loss} puta brže.</li>
        <li><b>Zašto onda ne širenje:</b> izbor je napravljen prema najgorem slučaju. Na 1.000 znakova Manacher na nasumičnom tekstu gubi nekoliko mikrosekundi (${us(at("random").manacher)} prema ${us(at("random").expand_center)} µs), a na istim slovima dobija stotine (${us(same.manacher)} prema ${us(same.expand_center)} µs).</li>
        <li><b>Zašto ne tabela:</b> uvek popunjava n² polja, kakav god bio tekst.</li>
        <li><b>Zašto ne gruba sila:</b> u rasporedu <code>aaa…bc…aaa</code> je ${x("halves", "brute_force")} puta sporija. Najbrža je samo kad je ceo tekst palindrom, jer tada uspeva u prvom pokušaju.</li></ul>`;
      },
      article: [
        ["Ista složenost, različit posao", `
          <p>Tabela i širenje iz centra imaju istu oznaku, O(n²), ali ona govori samo o najgorem slučaju. Tabela taj posao obavlja uvek, jer ne zna unapred koja će joj polja trebati. Širenje ga obavlja samo ako je tekst zaista pun dugih palindroma.</p>
          <p>Promeni raspored na grafikonu i prati liniju širenja. Kod nasumičnih slova raste skoro kao linearna, a kod istih slova ima isti nagib kao tabela, samo niže.</p>`],
        ["Kad je „najgore“ rešenje najbrže", `
          <p>U rasporedu sa svim istim slovima gruba sila je ubedljivo prva. Isprobava prvo ceo tekst, poredi n / 2 parova i gotova je. To nije razlog da se izabere, jer zavisi od sreće, ali pokazuje da složenost najgoreg slučaja ne kaže ko je brži na određenom ulazu.</p>
          <p>Raspored <code>aaa…bc…aaa</code> je napravljen baš protiv nje. Skoro svaki deo koji sadrži <code>bc</code> izgleda kao palindrom sve dok se ne stigne do tog para, pa svaka provera traje dugo.</p>`],
        ["Od širenja do Manachera", `
          <p>Širenje iz centra nije zastareo korak, nego osnova izabranog rešenja. Manacherov algoritam radi isto, samo za svaku sredinu pita odakle sme da krene. Na tekstu od istih slova to pretvara n² / 2 poređenja u oko 2n.</p>
          <p>Uporedi nagibe u rasporedu „sva slova ista“: linija Manachera prati dužinu teksta, a linija širenja njen kvadrat. U rasporedu „nasumična slova“ obe su skoro linearne, i tada odlučuje cena jednog koraka.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Ulaz je nepoznat ili dugačak:</b> Manacherov algoritam.</li>
          <li><b>Kratak, raznovrstan tekst, ili kod treba brzo napisati:</b> širenje iz centra. Za granicu od 1.000 znakova i ono prolazi bez problema, i na razgovoru za posao se najčešće očekuje baš ono.</li>
          <li><b>Mnogo pitanja o raznim delovima istog teksta:</b> tabela. I poluprečnici iz Manachera mogu da odgovore na takva pitanja, uz mnogo manje memorije.</li>
          <li><b>Provera drugog rešenja u testovima:</b> gruba sila, jer je u nju najteže uneti grešku.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Heširanje delova teksta uz binarnu pretragu poluprečnika</b>, O(n log n). Opštija tehnika, ali sporija od Manachera, i uz malu mogućnost pogrešnog poklapanja.</li>
          <li><b>Najduži zajednički deo sa obrnutim tekstom.</b> Zahteva i proveru položaja, a ostaje O(n²).</li></ul>`],
      ],
    },
  });
})();
