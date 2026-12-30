// Intersection of Two Arrays: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const list = (a) => `[${a.join(", ")}]`;

  // ---------- račun ----------
  const MAX_A = 8, MAX_B = 11, SHOWN = 24;
  const up = (a) => [...a].sort((x, y) => x - y);
  const unique = (a) => [...new Set(a)];
  /** Elementi sa stalnim id, da ih motor prati dok se premeštaju. */
  const items = (a) => a.map((v, id) => ({ v, id }));
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  // ---------- crtanje ----------
  const CW = 54, LX = 130, X = (i) => LX + i * CW, mid = (i) => X(i) + (CW - 6) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  /** Red polja sa imenom levo. `look(i, v)` je stanje polja. */
  const row = (key, y, name, a, look) => [label(key + "_", 16, y + 25, name), ...a.map((x, i) => mark.cell(key + (x.id ?? i), X(i), y, CW - 6, 38, x.v ?? x, { size: 17, state: look(i, x.v ?? x) }))];
  /** Tabela po vrednosti: broj mesta iznad, sadržaj u polju. Crta se samo prvih 24 mesta. */
  const BW = 26, BX = (v) => 108 + v * BW;
  const table = (key, y, name, cells, look, size = 12) => [label(key + "_", 16, y + 18, name), ...cells.map((c, v) => mark.cell(key + v, BX(v), y, BW - 3, 26, c, { size, state: look(v) }))];
  const places = (y, on = () => false) => range(SHOWN).map((v) => mark.text("p" + v, BX(v) + (BW - 3) / 2, y, v, { anchor: "middle", size: 11, cls: on(v) ? "strong" : "label" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta postoji na obe strane, bez ponavljanja", height: 260,
    lead: "Data su dva niza. Treba vratiti brojeve koji se nalaze <b>u oba</b>, svaki tačno jednom. Red u odgovoru nije važan.",
    frames({ a, b }) {
      const f = [], both = unique(a.filter((x) => b.includes(x)));
      f.push({ say: `Prvi niz ima ${numbers(a.length)}, drugi ${numbers(b.length)}. Nisu uređeni, i isti broj sme da se pojavi više puta.` });
      f.push({ pairs: true, say: both.length ? `Obojeni su brojevi koji postoje na obe strane. Ostali nemaju para, pa ne ulaze u odgovor, ma koliko ih bilo.` : `Nijedan broj iz prvog niza ne postoji u drugom, pa je odgovor prazan niz. I to je ispravan odgovor.` });
      both.forEach((x, k) => {
        const ta = a.filter((v) => v === x).length, tb = b.filter((v) => v === x).length;
        f.push({ pairs: true, on: x, got: both.slice(0, k + 1), say: ta + tb > 2 ? `Broj ${x} se u prvom javlja ${ta} ${ta === 1 ? "put" : "puta"}, a u drugom ${tb}. U odgovor ulazi <b>jednom</b>: pita se da li postoji, a ne koliko ga ima.` : `Broj ${x} je po jednom na obe strane, i ulazi u odgovor.` });
      });
      f.push({ pairs: true, got: both, done: true, answer: both, say: `Odgovor je <b>${list(both)}</b>. ${both.length > 1 ? "Ispravan je i svaki drugi raspored istih brojeva." : ""} Nizovi su ovde u ulozi ${concept("presek-skupova", "skupova")}: važni su samo članovi, ne i mesta ni ponavljanja.` });
      return f;
    },
    draw(f, { a, b }) {
      const look = (other) => (_, v) => (!f.pairs ? "idle" : !other.includes(v) ? "dim" : f.on === v ? "active" : f.got?.includes(v) ? "found" : "compare");
      const got = f.got ?? [];
      return [...row("a", 30, "nums1", a, look(b)), ...row("b", 100, "nums2", b, look(a)), ...(f.done && !got.length ? [label("r_", 16, 195, "odgovor"), label("none", LX, 195, "prazan niz")] : row("r", 170, "odgovor", got, () => "found")), ...(f.done ? [strong(245, `zajedničkih brojeva: ${got.length}`)] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Dva spiska, na primer šifre proizvoda iz dva magacina. Zanima nas šta postoji u oba. Ako je ista šifra negde upisana triput, to ne menja ništa: ili je ima, ili je nema.</p>
        <pre>[1, 2, 2, 1]   i  [2, 2]           ->  [2]
[4, 9, 5]      i  [9, 4, 9, 8, 4]  ->  [9, 4]  (ili [4, 9])</pre>`],
      ["Glavna zamka", `
        <p>Najkraći kod, „za svaki broj iz prvog proveri da li je u drugom“, za prvi primer vrati ${code("[2, 2]")}. Ponavljanje mora negde da se zaustavi. Rešenja se razlikuju po tome <b>gde</b> to rade: pri upisu u odgovor, brisanjem duplikata unapred, ili tako što se pogođen broj odmah ukloni.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Oba niza imaju od 1 do 1000 brojeva.</li>
        <li><b>Svaki broj je od 0 do 1000.</b> Zbog ovoga heš nije neophodan: za svaku moguću vrednost može unapred da postoji mesto.</li>
        <li>Odgovor sme da bude u bilo kom redu, i sme da bude prazan.</li></ul>`],
      ["Srodni zadaci", `
        <p>U zadatku ${problem("0350", "intersection_of_two_arrays_2", "", "Intersection of Two Arrays II")} ponavljanja <b>jesu</b> važna, pa skup više nije dovoljan. U ${problem("0217", "contains_duplicate", "", "Contains Duplicate")} se isto pitanje, „da li je ovaj broj već viđen“, postavlja unutar jednog niza.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Svaki broj potraži u drugom nizu", height: 260,
    time: "O(m · n)", space: "O(1)",
    lead: "Za svaki broj iz prvog niza se prođe drugi, od početka. Pre upisa se proveri i da li je broj već u odgovoru.",
    pro: "Ništa se ne priprema i ništa se ne pamti; za vrlo kratak prvi niz teško ga je stići", con: "Za dva niza od po hiljadu brojeva je to do milion poređenja",
    why: [["Prednost", "Kad jedan niz ima desetak brojeva, sve ostalo mora prvo da zaradi svoju pripremu."], ["Mana", "Broj kog nema košta najviše: tek na kraju niza se zna da ga nema."]],
    frames({ a, b }) {
      const f = [], got = [], IF = "if nums2.contains(&x) && !answer.contains(&x) {", PUSH = "answer.push(x);";
      let steps = 0;
      const snap = (o) => f.push({ got: [...got], steps, ...o });
      snap({ hl: ["let mut answer = Vec::new();"], say: "Odgovor je prazan. Nijedan niz se ne menja i ne uređuje." });
      a.forEach((x, i) => {
        const at = b.indexOf(x), read = at < 0 ? b.length : at + 1;
        steps += read;
        if (at < 0) return snap({ i, upto: b.length - 1, hl: [IF], say: `Broj ${x} nije nađen. ${i === 0 || !a.slice(0, i).some((v) => !b.includes(v)) ? `Da bi se to znalo, morao je da se pročita <b>ceo</b> drugi niz, svih ${b.length}.` : `Opet ceo drugi niz, ${b.length} poređenja.`}` });
        if (got.includes(x)) return snap({ i, upto: at, at, again: x, hl: [IF], say: `Broj ${x} jeste u drugom nizu, ali je <b>već u odgovoru</b>. Bez drugog uslova bi se tu našao dvaput.` });
        got.push(x);
        snap({ i, upto: at, at, fresh: true, hl: [IF, PUSH], say: `Broj ${x} je nađen na mestu ${at}, posle ${read} ${plural(read, "poređenja", "poređenja", "poređenja")}. U odgovoru ga još nema, pa se upisuje.` });
      });
      snap({ done: true, answer: [...got], hl: ["pub fn intersection"], say: `Odgovor je <b>${list(got)}</b>, posle ${steps} poređenja sa drugim nizom. Najgore je kad zajedničkih nema: tada ih je tačno ${a.length} · ${b.length} = ${a.length * b.length}.` });
      return f;
    },
    draw: (f, { a, b }) => [...row("a", 30, "nums1", a, (i) => (i === f.i ? "active" : f.done || i < f.i ? "seen" : "idle")),
      ...row("b", 100, "nums2", b, (j) => (f.i == null ? "idle" : j === f.at ? "found" : j <= f.upto ? "compare" : "idle")),
      ...row("r", 170, "answer", f.got, (k, v) => (f.done ? "found" : v === f.again ? "compare" : f.fresh && k === f.got.length - 1 ? "found" : "seen")), strong(245, `poređenja sa nums2: ${f.steps}`)],
    article: [
      ["Ideja", `<p>Uslov iz zadatka se prepiše doslovno: broj je u drugom nizu, i nije već u odgovoru.</p>`],
      ["Zašto je tačno", `
        <p>Upisuje se samo broj koji je iz prvog niza, a nađen je i u drugom. Svaki takav bude ispitan bar jednom, pa nijedan ne nedostaje. Drugi uslov ne dozvoljava da se upiše ponovo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za 1000 i 1000 brojeva do milion poređenja. Provera u odgovoru dodaje najviše onoliko koliko odgovor ima članova, a to je opet najviše n. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Zašto na kratkom nizu nije spor", `
        <p>${code("contains")} čita brojeve redom, jedan pored drugog, i na svaki troši jedno poređenje. Prevodilac to dobro ubrza. Kad prvi niz ima 10 brojeva, to je 10 prolaza kroz drugi, i nikakva priprema. Koliko je to blizu izabranog rešenja, piše u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("contains")} traži vezu, pa se piše ${code("&x")}.</li>
        <li>${code("&&")} ne računa desnu stranu kad je leva netačna. Odgovor se zato pregleda samo za brojeve koji zaista postoje u drugom nizu.</li></ul>`],
    ],
  };

  // ---------- 2. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "2. Uredi, pa spajaj", name: "Uredi, pa dva pokazivača", file: "two_pointers", technique: ["Sorting", "Two pointers", "Set intersection"], title: "Dva uređena niza se čitaju istovremeno", height: 300,
    time: "O((m + n) log(m + n))", space: "O(1)",
    lead: "Oba niza se urede i očiste od ponavljanja. Zatim se porede samo dva trenutna broja, i uvek se odbacuje manji.",
    pro: "Radi za sve što ume da se poredi i ne traži dodatnu memoriju; odgovor izlazi uređen", con: "Uređivanje košta više od samog preseka",
    why: [["Prednost", "Kad su nizovi već uređeni, ostaje samo jedan prolaz."], ["Mana", "Red se pravi samo zato da bi se prošlo jednom, a posle ga niko ne koristi."]],
    frames({ a, b }) {
      const f = [], got = [];
      let A = items(a), B = items(b).map((x) => ({ ...x })), i = null, j = null;
      const sort = (x) => [...x].sort((p, q) => p.v - q.v || p.id - q.id), dedup = (x) => x.filter((c, k) => !k || x[k - 1].v !== c.v);
      const snap = (o) => f.push({ A, B, i, j, got: [...got], ...o });
      snap({ note: "ulaz", hl: ["pub fn intersection(mut nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {"], say: "Funkcija je dobila oba niza u vlasništvo, pa sme da ih preuredi bez kopije." });
      A = sort(A); B = sort(B);
      snap({ note: "uređeno rastuće", hl: ["nums.sort_unstable();"], say: "Oba niza se urede. Isti brojevi sada stoje jedan do drugog." });
      const before = A.length + B.length;
      A = dedup(A); B = dedup(B);
      snap({ note: "bez ponavljanja", hl: ["nums.dedup();"], say: before > A.length + B.length ? `${code("dedup")} briše broj koji je isti kao prethodni. Otpalo ih je ${before - A.length - B.length}. Pre uređivanja bi promašio one koji nisu susedni.` : `${code("dedup")} ovde nema šta da obriše: svi brojevi su različiti.` });
      i = 0; j = 0;
      snap({ note: "oba od početka", hl: ["let (mut i, mut j) = (0, 0);"], say: "Dva pokazivača stoje na najmanjim brojevima. Sve levo od njih će uvek biti rešeno." });
      let told = false;
      while (i < A.length && j < B.length) {
        const x = A[i].v, y = B[j].v;
        if (x === y) {
          got.push(x);
          snap({ hit: true, note: `${x} = ${y}`, hl: ["Ordering::Equal => {", "answer.push(nums1[i]);"], say: `Jednaki su, pa ${x} ide u odgovor. Pomeraju se <b>oba</b>: ponavljanja nema, pa ni jedan ni drugi više ne može da se pojavi.` });
          i++; j++;
        } else if (x < y) {
          snap({ low: "a", note: `${x} < ${y}`, hl: ["Ordering::Less => i += 1,"], say: `${x} je manji. ${told ? "Nema para, pa se preskače." : `Drugi niz je uređen, a u njemu je odavde sve bar ${y}. Zato ${x} <b>nigde</b> nema para, i sme da se preskoči zauvek.`}` });
          i++; told = true;
        } else {
          snap({ low: "b", note: `${x} > ${y}`, hl: ["Ordering::Greater => j += 1,"], say: `${y} je manji. ${told ? "Nema para, pa se preskače." : `Prvi niz je uređen, a u njemu je odavde sve bar ${x}. Zato ${y} <b>nigde</b> nema para, i sme da se preskoči zauvek.`}` });
          j++; told = true;
        }
      }
      const rest = A.length - i + B.length - j;
      snap({ done: true, note: "jedan niz je potrošen", answer: [...got], hl: ["while i < nums1.len() && j < nums2.len() {"], say: `Čim se jedan niz potroši, posao je gotov.${rest ? ` ${rest === 1 ? "Preostali broj se" : `Preostalih ${rest} se`} i ne gleda, jer više nema sa čim da se uporedi.` : ""} Odgovor je <b>${list(got)}</b>.` });
      return f;
    },
    draw(f) {
      const look = (at, side) => (k) => (at == null ? "idle" : k < at ? "seen" : k === at ? (f.hit ? "found" : f.low === side ? "compare" : "active") : f.done ? "dim" : "idle");
      return [...row("a", 50, "nums1", f.A, look(f.i, "a")), ...row("b", 130, "nums2", f.B, look(f.j, "b")),
        ...(f.i != null && f.i < f.A.length ? [mark.pointer("i", mid(f.i), 46, "i", { down: true, state: "active" })] : []),
        ...(f.j != null && f.j < f.B.length ? [mark.pointer("j", mid(f.j), 172, "j", { state: "active" })] : []),
        ...row("r", 218, "answer", f.got, () => "found"), strong(288, f.note)];
    },
    article: [
      ["Ideja", `<p>Kad su oba niza uređena, dva trenutna broja su najmanji koji još nisu rešeni. Ako su jednaki, nađen je zajednički. Ako nisu, manji od njih je sigurno bez para. O samoj tehnici: ${concept("dva-pokazivaca", "Two pointers")}.</p>`],
      ["Zašto se nijedan zajednički ne preskoči", `
        <p>Preskače se samo manji broj, recimo x iz prvog niza, dok u drugom stoji veći y. Sve levo od y je već rešeno, a sve desno je veće od y. Zato x u drugom nizu ne postoji. Isto važi i obrnuto. Kad se jedan niz potroši, ostatak drugog nema sa čim da se upari.</p>`],
      ["Čemu dedup", `
        <p>Bez njega bi ${code("[2, 2]")} i ${code("[2, 2]")} dalo dve dvojke. Umesto brisanja može i da se posle pogotka preskoče svi jednaki, ili da se pre upisa pogleda poslednji broj u odgovoru. ${concept("dedup", "dedup")} je najkraći: od uređenog niza pravi uređen skup, a ostatak koda o ponavljanjima ne mora da zna ništa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O((m + n) log(m + n))</b>, i to skoro sve zbog uređivanja. Prolaz posle toga ima najviše m + n koraka. <b>Memorija, O(1)</b>: uređuje se u samim nizovima.</p>`],
      ["Kad su ulazi već uređeni", `
        <p>${code("sort_unstable")} prvo proveri da li je niz već u redu, i tada stane posle jednog prolaza. Zato je na uređenim nizovima ovo rešenje mnogo brže, iako se u kodu ništa ne menja. Kad se unapred zna da su uređeni, ta dva reda mogu i da se izostave.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("for nums in [&mut nums1, &mut nums2]")} radi isto nad oba niza, bez pisanja dvaput.</li>
        <li>${code("cmp")} vraća ${concept("ordering", "Ordering")}, a ${concept("match", "match")} mora da obradi sva tri ishoda. Zaboravljen slučaj se ne prevodi.</li></ul>`],
    ],
  };

  // ---------- 3. heš skup ----------
  const hash = {
    id: "hes_skup", tab: "3. Heš skup", name: "Heš skup", file: "hash_set", technique: ["Hash table", "Set intersection"], title: "Nađi i odmah ukloni", height: 290,
    time: "O(m + n)", space: "O(m)",
    lead: "Prvi niz postane skup. Svaki broj iz drugog se iz tog skupa <b>uklanja</b>: ako je uklanjanje uspelo, broj je zajednički, i drugi put neće uspeti.",
    pro: "Dva reda koda, i radi za brojeve bilo koje veličine, za tekst i za svaki tip koji ima heš", con: "Heš za svaki broj je skup kad mogućih vrednosti ima samo hiljadu",
    why: [["Prednost", "Opšte rešenje: ne traži ni red, ni mali opseg."], ["Mana", "Na dozvoljenim dužinama je otprilike jednako sporo kao uređivanje."]],
    frames({ a, b }) {
      const f = [], got = [], COLLECT = "let mut waiting: HashSet<i32> = nums1.into_iter().collect();", FILTER = "nums2.into_iter().filter(|x| waiting.remove(x)).collect()";
      let set = [], stopped = false;
      const snap = (o) => f.push({ set: [...set], got: [...got], ...o });
      snap({ i: -1, hl: [COLLECT], say: `Prvo se pravi skup od prvog niza. Crta se redom kojim brojevi stižu; prava ${concept("hes-tabela", "heš tabela")} ih drži izmešane.` });
      a.forEach((x, i) => {
        const had = set.includes(x);
        if (!had) set.push(x);
        snap({ i, on: x, hl: [COLLECT], say: had ? `${x} je već u skupu. Ponavljanje iz prvog niza ovde nestaje samo od sebe.` : `${x} ulazi u skup.` });
      });
      snap({ i: a.length, j: -1, hl: [FILTER], say: `U skupu ${plural(set.length, "je", "su", "je")} ${numbers(set.length)}. ${set.length === 1 ? "On čeka" : "Oni čekaju"} da se ${set.length === 1 ? "pojavi" : "pojave"} u drugom nizu. Prvi niz više ne treba.` });
      b.forEach((x, j) => {
        const hit = set.includes(x);
        if (hit) { got.push(x); set = set.filter((v) => v !== x); }
        const repeat = !hit && got.includes(x);
        snap({ i: a.length, j, hit, hl: [FILTER], say: hit ? `${x} je bio u skupu. ${code("remove")} ga izbacuje i vraća ${code("true")}, pa ga ${code("filter")} propušta u odgovor.` : got.includes(x) ? `${x} više nije u skupu, jer ga je prethodni primerak odneo. ${stopped ? "Ni ovaj duplikat ne prolazi." : `${code("remove")} vraća ${code("false")}: <b>duplikat je zaustavljen bez posebne provere</b>.`}` : `${x} nije u skupu, i nije ga ni bilo. Preskače se.` });
        stopped ||= repeat;
      });
      snap({ i: a.length, j: b.length, done: true, answer: [...got], hl: ["pub fn intersection"], say: `Odgovor je <b>${list(got)}</b>. Svaki broj je pogledan jednom, ukupno ${a.length} + ${b.length} = ${a.length + b.length}. ${set.length ? `U skupu ${plural(set.length, "je ostao", "su ostala", "je ostalo")} ${numbers(set.length)} bez para.` : "Skup je ostao prazan, dakle ceo prvi niz ima par."}` });
      return f;
    },
    draw: (f, { a, b }) => [...row("a", 24, "nums1", a, (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle")),
      label("s_", 16, 111, "waiting"), ...f.set.map((v) => mark.cell("s" + v, X(a.indexOf(v)), 86, CW - 6, 38, v, { size: 17, round: true, state: v === f.on ? "active" : f.done ? "dim" : "compare" })),
      ...row("b", 148, "nums2", b, (j) => (f.j == null || j > f.j ? "idle" : j === f.j ? (f.hit ? "found" : "active") : "seen")),
      ...row("r", 212, "odgovor", f.got, () => "found"), label("c", W / 2, 278, f.j == null ? "pravi se skup" : f.done ? "gotovo" : `u skupu čeka: ${f.set.length}`, { anchor: "middle" })],
    article: [
      ["Ideja", `<p>Pitanje „da li je ovaj broj u prvom nizu“ postavlja se n puta. ${concept("hashset", "HashSet")} na njega odgovara u proseku u O(1), pa se priprema isplati čim pitanja ima mnogo.</p>`],
      ["Zašto uklanjanje, a ne provera", `
        <p>Sa ${code("contains")} bi drugi primerak istog broja opet prošao, pa bi trebao još jedan skup, za ono što je već upisano. ${code("remove")} obavi oba posla: kaže da li je broj bio tu, i pobrine se da više nije. Posle prvog pogotka broj ima isto stanje kao broj kog nikad nije ni bilo.</p>`],
      ["Od kog niza praviti skup", `
        <p>Rezultat je isti. Od kraćeg je bolje: tabela je manja, a duži niz se samo pročita. To je važno i kad jedan niz ne staje u memoriju. U skup ide onaj koji staje, a drugi se čita u delovima.</p>`],
      ["Gotova operacija iz biblioteke", `
        <p>${code("a.intersection(&b)")} radi nad dva skupa, pa oba niza prvo moraju to da postanu. To je jedan skup više nego ovde. Kad skupovi već postoje, to je pravi izbor: biblioteka sama prolazi kroz manji, a traži u većem.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b> u proseku. <b>Memorija, O(m)</b>. Na papiru je to bolje od uređivanja. U merenju do hiljadu brojeva razlika je mala, čas na jednu, čas na drugu stranu. Podrazumevani heš u Rustu štiti od namerno izabranih ulaza, i zato je skuplji. O tome kako se menja: ${concept("hasher-i-buildhasherdefault", "Hasher i BuildHasherDefault")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("filter")} dobija vezu ka broju, a ${code("remove")} baš vezu i traži, pa se ${code("x")} prosleđuje bez ikakvog znaka.</li>
        <li>Zatvorenje menja skup, i to je ovde dozvoljeno: ${code("filter")} prima i takva zatvorenja.</li></ul>`],
    ],
  };

  // ---------- 4. bitovi ----------
  const bits = {
    id: "bitovi", tab: "4. Skup bitova", name: "Skup bitova", file: "bitset", technique: ["Bitmask", "Set intersection", "Clearing the lowest set bit"], title: "Presek je jedna operacija AND", height: 320,
    time: "O(m + n)", space: "O(1)",
    lead: "Vrednosti su od 0 do 1000, pa svaka može da dobije svoj bit. Presek dva takva skupa je <code>x &amp; y</code>, i to za 64 vrednosti odjednom.",
    pro: "Sam presek je 16 operacija, ma koliki nizovi bili; skupovi mogu da se sačuvaju i porede ponovo", con: "Uključivanje bitova je sporije od običnih oznaka, jer mnogi brojevi dele istu reč",
    why: [["Prednost", "Najbolje kad se isti skupovi seku više puta: tada se plaća samo AND."], ["Mana", "Za jedan jedini presek je skuplje napraviti bitove nego oznake."]],
    frames({ a, b }) {
      const f = [], A = Array(SHOWN).fill(0), B = Array(SHOWN).fill(0), got = [], SET = "set[x / 64] |= 1 << (x % 64);";
      let common = null;
      const snap = (o) => f.push({ A: [...A], B: [...B], common: common && [...common], got: [...got], ...o });
      snap({ note: "svi bitovi su 0", hl: ["let mut set = [0_u64; WORDS];"], say: `Skup je ${code("16")} brojeva od po 64 bita, ukupno 1024 mesta. Crtaju se samo prva ${SHOWN} mesta prve reči, sleva nadesno. Bit na mestu v kaže da li je broj v u skupu.` });
      a.forEach((x, i) => { const had = A[x]; A[x] = 1; snap({ side: "a", at: x, note: `nums1[${i}] = ${x}`, hl: [SET], say: had ? `Bit ${x} je već 1. Uključivanje uključenog bita ne menja ništa, pa ponavljanja ne smetaju.` : i === 0 ? `Broj ${x} pada u reč ${x} / 64 = 0, na mesto ${x} % 64 = ${x}. Taj bit postaje 1.` : `Uključuje se bit ${x}.` }); });
      b.forEach((x, j) => { const had = B[x]; B[x] = 1; snap({ side: "b", at: x, note: `nums2[${j}] = ${x}`, hl: [SET], say: had ? `Bit ${x} drugog skupa je već uključen.` : j === 0 ? `Isto za drugi niz, u svoj skup: bit ${x}.` : `Bit ${x} drugog skupa.` }); });
      common = A.map((v, k) => v & B[k]);
      const n = common.reduce((s, v) => s + v, 0);
      snap({ note: "x & y", hl: ["let mut common = x & y;"], say: `Jedna operacija nad celim rečima: rezultat ima 1 samo tamo gde <b>oba</b> skupa imaju 1. ${n ? `Uključenih je ostalo ${n}.` : "Nije ostao nijedan, pa presek ne postoji."}` });
      while (common.includes(1)) {
        const v = common.indexOf(1);
        got.push(v);
        snap({ at: v, side: "c", note: `trailing_zeros = ${v}`, hl: ["answer.push(word as i32 * 64 + common.trailing_zeros() as i32);"], say: `Najniži uključen bit je na mestu ${v}, i to je broj iz preseka: 0 · 64 + ${v}. ${got.length === 1 ? `Procesor to mesto nađe jednom naredbom, bez petlje kroz nule.` : ""}` });
        common[v] = 0;
        snap({ off: v, note: "common & (common − 1)", hl: ["common &= common - 1;"], say: got.length === 1 ? `Oduzimanje jedinice prevrne baš najniži uključen bit i nule ispod njega, pa AND taj bit ugasi, a ostale ostavi. Vidi ${concept("brisanje-najnizeg-bita", "Clearing the lowest set bit")}.` : `Bit ${v} je ugašen.` });
      }
      snap({ done: true, note: "gotovo", answer: [...got], hl: ["while common != 0 {"], say: `${got.length ? "Reč je sada nula" : "Reč je odmah nula"}, a tako je i u preostalih 15. Odgovor je <b>${list(got)}</b>${got.length > 1 ? ", i izlazi uređen, jer se bitovi čitaju od najnižeg" : ""}.` });
      return f;
    },
    draw(f) {
      const look = (cells, side) => (v) => (f.at === v && f.side === side ? "active" : cells[v] ? (side === "c" ? "found" : "compare") : "ghost");
      return [...places(36, (v) => v === f.at || v === f.off), ...table("a", 48, "nums1", f.A, look(f.A, "a")), ...table("b", 96, "nums2", f.B, look(f.B, "b")),
        ...(f.common ? table("c", 144, "x & y", f.common, look(f.common, "c")) : []), ...row("r", 206, "answer", f.got, () => "found"), strong(290, f.note)];
    },
    article: [
      ["Ideja", `<p>Skup malih celih brojeva može da se zapiše kao niz nula i jedinica, po jedna za svaku moguću vrednost. Pošto 64 takve staju u jedan ${code("u64")}, svih 1001 staje u 16 brojeva. Vidi ${concept("bitmaska", "Bitmask")}.</p>`],
      ["Zašto je tačno", `
        <p>Bit v je u prvom skupu 1 tačno kad v postoji u prvom nizu, i isto za drugi. AND daje 1 samo kad su oba 1, a to je definicija preseka. Ponavljanja nestaju pri uključivanju, jer bit zna samo za „ima“ i „nema“.</p>`],
      ["Kako se čitaju brojevi iz reči", `
        <p>Petlja se vrti onoliko puta koliko ima <b>uključenih</b> bitova, a ne 64. ${concept("trailing-zeros-i-count-ones", "trailing_zeros")} vraća mesto najnižeg, a ${code("common &= common - 1")} ga gasi.</p>`],
      ["Zašto ipak nije izabrano", `
        <p>Sam presek je gotovo besplatan, ali se bitovi prvo moraju uključiti. Za to se reč pročita, izmeni i vrati. Hiljadu brojeva se vrti oko samo 16 reči, pa sledeći broj često mora da sačeka da se prethodni upiše. Kod oznaka od po jednog bajta svaka vrednost ima svoje mesto, i upis ne čeka čitanje.</p>
        <p>Slika se menja kad se isti skupovi seku mnogo puta, na primer jedan spisak protiv hiljadu drugih. Bitovi se tada naprave jednom, a svaki sledeći presek je 16 operacija. Kako se to koristi za dozvole i oznake: ${problem("0318", "maximum_product_of_word_lengths", "", "Maximum Product of Word Lengths")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>, i još 16 reči. <b>Memorija, O(1)</b>: dva puta po 128 bajtova, bez obzira na dužinu nizova. Kad opseg vrednosti ne bi bio zadat, i vreme i memorija bi zavisili od njega: jedna reč na svakih 64 moguće vrednosti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Broj se prvo pretvori u ${code("usize")}. Deljenje sa 64 je tada pomeranje, a ostatak maska. Nad ${code("i32")} bi prevodilac morao da misli i na negativne.</li>
        <li>${code("1 << (x % 64)")} ovde sam dobije tip ${code("u64")}, jer se upisuje u reč tog tipa.</li></ul>`],
    ],
  };

  // ---------- 5. oznake ----------
  const marks = {
    id: "oznake", tab: "5. Tabela oznaka", name: "Tabela oznaka", file: "marks", best: true, technique: ["Direct addressing", "Read and write pointers", "Set intersection"], title: "Jedna oznaka po vrednosti, odgovor u istom nizu", height: 320,
    time: "O(m + n)", space: "O(1)",
    lead: "Za svaku vrednost od 0 do 1000 postoji jedno logičko polje. Prvi niz ih uključi, drugi ih gasi, a pogođeni brojevi se slažu na njegov početak.",
    pro: "Bez heša, bez uređivanja, bez novog niza i bez grananja koje procesor mora da pogađa", con: "Važi samo zato što je opseg vrednosti mali i unapred poznat",
    why: [["Zašto je izabrano", "Najbolja složenost, bez „u proseku“, i najkraće vreme u skoro svim merenjima."], ["Uslov", "Vrednosti od 0 do 1000. Za proizvoljne brojeve isto radi heš skup."]],
    frames({ a, b }) {
      const f = [], T = Array(SHOWN).fill(false), B = items(b).map((x) => ({ ...x }));
      let len = 0;
      const MARK = "waiting[x as usize] = true;", snap = (o) => f.push({ T: [...T], B: B.map((x) => ({ ...x })), len, ...o });
      snap({ i: -1, note: "sve oznake su ugašene", hl: ["let mut waiting = [false; 1001];"], say: `Tabela ima 1001 mesto, za svaku moguću vrednost po jedno. Crtaju se samo prva ${SHOWN}. Broj je ujedno i mesto, pa se ništa ne traži i ništa ne hešira.` });
      a.forEach((x, i) => { const had = T[x]; T[x] = true; snap({ i, at: x, note: `nums1[${i}] = ${x}`, hl: [MARK], say: had ? `Oznaka ${x} je već uključena. Ponovljen broj ne menja ništa.` : i === 0 ? `Broj ${x} uključuje oznaku na mestu ${x}. Ona znači: „${x} postoji u prvom nizu i još nije uzet“.` : `Uključuje se oznaka ${x}.` }); });
      snap({ i: a.length, j: 0, note: "len = 0", hl: ["let mut len = 0;"], say: `Sada drugi niz. Pokazivač ${code("i")} čita, a ${code("len")} kaže koliko je mesta na početku istog niza već odgovor. Oba kreću od nule.` });
      let missed = false, ghost = false;
      b.forEach((_, j) => {
        const x = B[j].v, hit = T[x], at = len;
        if (at !== j) B[at] = { v: x, id: B[at].id };
        T[x] = false;
        if (hit) len++;
        const taken = !hit && a.includes(x), say = hit
          ? `Oznaka ${x} je uključena. Broj ${at === j ? "ostaje na mestu" : "je prepisan na mesto"} ${at}, a ${code("len")} raste na ${len}. Oznaka se odmah gasi.`
          : `${taken ? `Oznaka ${x} je ugašena, jer je prethodni primerak već uzet. Duplikat ne prolazi.` : `Broja ${x} u prvom nizu nema.`} ${!missed ? `Ipak je upisan na mesto ${at}, ali ${code("len")} nije porastao, pa će ga <b>sledeći upis pregaziti</b>.` : `${code("len")} ostaje ${len}.`}`;
        if (!hit) missed = true;
        snap({ i: a.length, j, x, at: x, w: at, hit, note: hit ? `len = ${len}` : `len ostaje ${len}`, hl: hit ? ["nums2[len] = x;", "len += usize::from(*mark);", "*mark = false;"] : ["nums2[len] = x;", "len += usize::from(*mark);"], say });
      });
      const got = B.slice(0, len).map((x) => x.v);
      B.length = len;
      snap({ i: a.length, done: true, note: "truncate", answer: got, hl: ["nums2.truncate(len);"], say: `Prvih ${code("len")} = ${len} mesta je odgovor, a ostatak ${code("truncate")} odseca. Odgovor je <b>${list(got)}</b>, u memoriji koju je drugi niz već imao. Nov niz nije ni napravljen.` });
      return f;
    },
    draw(f, { a }) {
      return [...row("a", 14, "nums1", a, (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle")),
        ...places(82, (v) => v === f.at), ...table("t", 94, "waiting", f.T.map((v) => (v ? "1" : "")), (v) => (v === f.at ? (f.j != null && !f.hit ? "compare" : "active") : f.T[v] ? "compare" : "ghost")),
        ...(f.done && !f.B.length ? [label("b_", 16, 210, "nums2"), label("none", LX, 210, "prazan niz")] : row("b", 185, "nums2", f.B, (k) => (f.done || k < f.len ? "found" : f.x != null && k === f.j ? "active" : f.j != null && k <= f.j && f.x != null ? "dim" : "idle"))),
        ...(f.j != null ? [mark.pointer("i", mid(f.j), 181, "i", { down: true, state: "active" })] : []),
        ...(f.j != null && f.len <= f.j + 1 && f.len < f.B.length ? [mark.pointer("len", mid(f.len), 227, "len", { state: "found" })] : []), strong(308, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Heš tabela postoji zato da bi od bilo kakvog ključa napravila mesto u nizu. Ovde je ključ već malo celo, pa može <b>sam</b> da bude mesto. To je ${concept("direktno-adresiranje", "direktno adresiranje")}. Ostatak ideje je isti kao kod heš skupa: pogođen broj odmah gubi oznaku.</p>`],
      ["Zašto odgovor sme da se piše u nums2", `
        <p>Na mesto ${code("len")} se piše, a sa mesta ${code("i")} se čita. ${code("len")} raste najviše za jedan po krugu, isto kao ${code("i")}, pa ga nikad ne pretekne. Broj na mestu ${code("i")} je pročitan pre upisa. Zato se pregazi samo ono što je već pročitano. Isti obrazac: ${concept("citanje-i-pisanje", "Read and write pointers")}.</p>`],
      ["Zašto upis bez if-a", `
        <p>Prirodnije je napisati „ako je oznaka uključena, dodaj broj“. Ali da li je uključena, zavisi od podataka i ne može da se predvidi. Kad procesor pogrešno pogodi granu, baci desetak i više taktova. Zato se broj upiše uvek, a uslov postane sabirak: ${code("true")} je 1, ${code("false")} je 0. Pogrešno upisan broj ne smeta, jer ${code("len")} ne raste i sledeći ga pregazi.</p>`],
      ["Zašto se svaki broj pojavi jednom", `
        <p>Oznaka se uključuje samo dok se čita prvi niz. U drugom prolazu samo može da se ugasi. Prvi primerak zajedničkog broja je zatekne uključenu, a svaki sledeći ugašenu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>, i to u svakom slučaju, a ne u proseku. <b>Memorija, O(1)</b>: tabela uvek ima 1001 bajt, jer je opseg deo zadatka. Priprema tabele je jedna mala cena koja se plaća i kad su nizovi kratki.</p>`],
      ["Granica rešenja", `
        <p>Vrednost 1001 ili −1 bi u Rustu prekinula program, umesto da tiho upiše negde sa strane. Kad opseg nije poznat, tabela mora da se zameni ${concept("hashset", "skupom")}, a ostatak koda ostaje isti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("usize::from(bool)")} je dozvoljeno pretvaranje i daje 0 ili 1.</li>
        <li>${concept("truncate", "truncate")} samo smanji dužinu. Memorija ostaje ista i ništa se ne kopira.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 349, title: "Intersection of Two Arrays", difficulty: "Lako", url: "https://leetcode.com/problems/intersection-of-two-arrays/",
    meta: {
      date: "2026-12-29",
      card: "uparivanje-po-kljucu",
      summary: "Brojevi koji postoje u oba niza, svaki samo jednom.",
      topics: ["Array", "Hash table", "Sorting"],
      techniques: ["Bitmask", "Brute force", "Clearing the lowest set bit", "Direct addressing", "Hash table", "Read and write pointers", "Set intersection", "Sorting", "Two pointers"],
      structures: ["Array", "Bitmask", "HashSet", "Vec"],
      rust: ["Bit shifts", "const", "dedup", "match", "Ordering", "trailing_zeros and count_ones", "truncate", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "nums1", size: 22 }, { id: "b", label: "nums2", size: 28 }],
      presets: [
        { label: "Ponavljanja na obe strane", values: { a: "9 4 17 4 2", b: "4 8 9 4 17 9" } },
        { label: "LeetCode 1", values: { a: "1 2 2 1", b: "2 2" } },
        { label: "LeetCode 2", values: { a: "4 9 5", b: "9 4 9 8 4" } },
        { label: "Bez zajedničkih", values: { a: "1 3 5 7", b: "2 4 6 8" } },
        { label: "Isti skup, drugi red", values: { a: "3 1 2", b: "2 3 1" } },
        { label: "Jedan kratak, drugi dugačak", values: { a: "12 0", b: "5 20 3 12 7 12 1 0 9 23 6" } },
      ],
      parse(q) {
        const read = (t, name, max) => {
          const a = t.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s) || +s >= SHOWN) throw new Error(`${name}: za prikaz su brojevi od 0 do ${SHOWN - 1}.`); return +s; });
          if (!a.length || a.length > max) throw new Error(`${name}: za prikaz treba od 1 do ${max} brojeva.`);
          return a;
        };
        return { a: read(q.a, "nums1", MAX_A), b: read(q.b, "nums2", MAX_B) };
      },
      random(rnd) { const r = (t) => Math.floor(rnd() * t), spread = [4, 10, SHOWN][r(3)], nums = (n) => Array.from({ length: n }, () => r(spread)); return { a: nums(1 + r(MAX_A)), b: nums(1 + r(MAX_B)) }; },
      /** Nezavisno od scena: za svaku vrednost posebno, da li je u odgovoru onoliko puta koliko treba. */
      valid: ({ a, b }, ans) => range(SHOWN).every((v) => ans.filter((x) => x === v).length === (a.includes(v) && b.includes(v) ? 1 : 0)) && ans.every((x) => x < SHOWN),
    },
    scenes: [task, brute, pointers, hash, bits, marks],
    compare: {
      nLabel: "dužina drugog niza",
      layouts: [["random", "iste dužine, slučajni"], ["disjoint", "iste dužine, ništa zajedničko"], ["short", "prvi ima 10 brojeva"], ["sorted", "iste dužine, već uređeni"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vrednosti su od 0 do 1000. Svaki poziv dobija drugačije nizove. Pravljenje ulaza i oslobađanje memorije se ne mere.",
      verdictTitle: "Izabrano: tabela oznaka",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const r = a / b; return num(r < 10 ? Math.round(r * 10) / 10 : Math.round(r)); };
        const t = (r) => (r < 1e3 ? `${num(Math.round(r))} ns` : `${num(Math.round(r / 100) / 10)} µs`);
        const N = 1000, r = at("random", N), d = at("disjoint", N), o = at("sorted", N), ten = at("random", 10);
        const names = { brute_force: "gruba sila", two_pointers: "dva pokazivača", hash_set: "heš skup", bitset: "skup bitova" }, kinds = { random: "slučajni", disjoint: "bez zajedničkih", short: "prvi ima 10", sorted: "uređeni" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] < q.marks * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[k])} prema ${t(q.marks)}`)));
        return `<p>O(m + n) u najgorem slučaju, bez heša i bez novog niza. Dva niza od po ${num(N)} slučajnih brojeva preseče za ${t(r.marks)}, a dva od po 10 za ${t(ten.marks)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> ${t(r.brute_force)} za iste nizove, ${x(r.brute_force, r.marks)} puta duže. Kad zajedničkih nema, ${t(d.brute_force)}.</li>
        <li><b>Zašto ne uređivanje:</b> ${t(r.two_pointers)}, dakle ${x(r.two_pointers, r.marks)} puta duže. Na već uređenim nizovima pada na ${t(o.two_pointers)}, a izabrano je i tu na ${t(o.marks)}.</li>
        <li><b>Zašto ne heš skup:</b> ista složenost na papiru, a ${t(r.hash_set)}, ${x(r.hash_set, r.marks)} puta duže. On je odgovor kad opseg vrednosti nije poznat.</li>
        <li><b>Zašto ne skup bitova:</b> ${t(r.bitset)}, ${x(r.bitset, r.marks)} puta duže. Presek je besplatan, ali uključivanje bitova nije.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Gde koje rešenje zaustavi duplikat", `
          <table><thead><tr><th>rešenje</th><th>ponavljanje u nums1</th><th>ponavljanje u nums2</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>provera u odgovoru</td><td>traženje staje na prvom</td></tr>
          <tr><td>dva pokazivača</td><td>dedup</td><td>dedup</td></tr>
          <tr><td>heš skup</td><td>pri upisu u skup</td><td>uklanjanje posle pogotka</td></tr>
          <tr><td>skup bitova</td><td>bit je već uključen</td><td>bit je već uključen</td></tr>
          <tr><td>tabela oznaka</td><td>oznaka je već uključena</td><td>gašenje posle pogotka</td></tr></tbody></table>`],
        ["Kada koje rešenje", `
          <ul><li><b>Mali celi brojevi, opseg poznat:</b> tabela oznaka.</li>
          <li><b>Isti skupovi se seku mnogo puta:</b> skup bitova.</li>
          <li><b>Proizvoljni ključevi</b> (šifre, tekst, veliki brojevi): heš skup, i to od kraćeg spiska.</li>
          <li><b>Oba već uređena</b>, ili odgovor mora da bude uređen: dva pokazivača.</li>
          <li><b>Jedan ima samo nekoliko članova:</b> gruba sila, bez pripreme.</li></ul>
          <p>Šire o svemu tome, i o preseku više od dva skupa: ${concept("presek-skupova", "Set intersection")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uredi jedan, pa ${concept("binarna-pretraga", "polovljenje")} za svaki broj iz drugog.</b> O((m + n) log m). Isti trošak uređivanja kao kod dva pokazivača, a ponavljanja opet traže posebnu proveru. Oblik sa skokovima ima smisla kad je jedan niz uređen i mnogo duži; prikazan je u ${problem("0350", "intersection_of_two_arrays_2", "skokovi", "sledećem zadatku")}.</li>
          <li><b>Dva heš skupa i ${code("intersection")}.</b> Ista ideja kao treće rešenje, uz jedan skup više.</li>
          <li><b>${code("BTreeSet")}.</b> Uređen skup, pa odgovor izlazi poređan. Svaki upis je O(log m).</li>
          <li><b>Heš skup sa jeftinijim hešom.</b> Ubrzava treće rešenje, ali tabela oznaka je isto to bez ikakvog heša. Koliko se tako dobija, vidi se u ${problem("0217", "contains_duplicate", "", "zadatku 217")}.</li></ul>`],
      ],
    },
  });
})();
