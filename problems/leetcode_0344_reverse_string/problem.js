// Reverse String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const show = (c) => (c === " " ? "razmak" : `„${LC.esc(c)}“`);
  const q = (t) => `„${LC.esc(t)}“`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const swaps = (n) => `${n} ${plural(n, "zamena", "zamene", "zamena")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 12;

  // ---------- račun ----------
  /** Znakovi sa stalnim id, da ih motor prati dok se premeštaju. */
  const chars = (s) => [...s].map((c, id) => ({ c, id }));
  const join = (a) => a.map((x) => x.c).join("");
  const swap = (a, l, r) => { [a[l], a[r]] = [a[r], a[l]]; };

  // ---------- crtanje ----------
  const CW = 56, X = (i, n) => (W - n * CW) / 2 + 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  /** Red znakova; null je prazno mesto. Razmak se vidi kao ␣. */
  const row = (key, a, y, look) => a.map((x, i) => mark.cell(x ? key + x.id : `${key}_${i}`, X(i, a.length), y, CW - 4, 42, !x ? "" : x.c === " " ? "␣" : x.c, { size: 20, state: x ? look(i, x) : "ghost" }));
  const index = (n, y) => range(n).map((i) => label("ix" + i, mid(i, n), y, i, { anchor: "middle", size: 12 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki znak ide u ogledalo", height: 270,
    lead: "Dat je niz znakova. Treba ga obrnuti <b>u njemu samom</b>: ništa se ne vraća, a dodatne memorije sme da bude samo O(1).",
    frames({ s }) {
      const a = chars(s), n = a.length, f = [], want = [...s].reverse().join("");
      f.push({ say: `Niz ima ${signs(n)}. Posle poziva u njemu treba da piše isto, čitano otpozadi: ${q(want)}.` });
      if (n > 1) {
        f.push({ go: [[0, n - 1]], say: `Znak sa mesta 0, ${show(s[0])}, ide na poslednje mesto, ${n - 1}. Uopšte, znak sa mesta i ide na mesto <b>n − 1 − i</b>.` });
        f.push({ go: [[0, n - 1]], lost: true, say: `Zamka: ako se poslednji znak samo upiše na početak, ${show(s[0])} je pregažen i više ga nigde nema. Kad drugog niza nema, znak mora negde da sačeka, ili da u istom potezu ode na svoje mesto.` });
        f.push({ go: range(Math.floor(n / 2)).map((i) => [i, n - 1 - i]), say: `Mesto ${n - 1} ogledalo šalje nazad na 0. Mesta zato idu <b>u parovima</b>, i svaki par se reši jednom zamenom. Parova je ovde ${Math.floor(n / 2)}.${n % 2 ? ` Srednji znak, ${show(s[(n - 1) / 2])}, je sam sebi par i ne pomera se.` : ""}` });
      }
      f.push({ done: true, answer: want, say: `U istom nizu sada piše <b>${q(want)}</b>.${n === 1 ? " Jedan znak je već obrnut." : ""}` });
      return f;
    },
    draw(f, { s }) {
      const a = chars(s), n = a.length;
      if (f.done) return [label("t", X(0, n), 84, "s, posle poziva"), ...row("a", [...a].reverse(), 100, () => "found"), ...index(n, 162)];
      const lost = f.lost ? a.map((x, i) => (i ? x : { c: a[n - 1].c, id: "copy" })) : a, inPair = (i) => f.go?.some((p) => p.includes(i));
      return [label("t", X(0, n), 84, f.go ? "" : "s"), ...row("a", lost, 100, (i) => (f.lost ? (i === 0 ? "compare" : i === n - 1 ? "active" : "idle") : inPair(i) ? "active" : f.go?.length > 1 ? "seen" : "idle")), ...index(n, 162),
        ...(f.go ?? []).map(([l, r]) => mark.arc("p" + l, mid(l, n), mid(r, n), 96, { state: "active" })),
        ...(f.go ? [center("c", 210, f.lost ? `s[0] = s[${n - 1}] sam za sebe gubi znak` : f.go.length > 1 || n < 4 ? "svaki luk je jedna zamena" : `0 → ${n - 1}`)] : [])];
    },
    article: [
      ["Šta se traži", `
        <p>Funkcija dobija ${code("&mut Vec<char>")} i ne vraća ništa. Rezultat je promenjen niz:</p>
        <pre>h e l l o     ->   o l l e h
H a n n a h   ->   h a n n a H</pre>
        <p>Drugi primer se čita isto sa obe strane, ako se ne gleda veličina slova. Niz ipak nije ostao isti: veliko H je sada na kraju.</p>`],
      ["Ključno zapažanje", `
        <p>Obrtanje mesto i šalje na n − 1 − i. Ako se isto pravilo primeni i na novo mesto, dobija se n − 1 − (n − 1 − i) = i. Dakle, dva mesta uvek razmenjuju sadržaj, i nema dužeg lanca pomeranja. Zato je dovoljno zameniti parove, i svaki znak se pomeri tačno jednom.</p>
        <p>Kod ${concept("rotate-left-i-rotate-right", "rotacije")} to nije tako: tamo znak ide na mesto znaka koji ide na treće mesto, pa lanac može da obiđe ceo niz.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 100.000 znakova.</li>
        <li>Svi su ASCII znakovi koji se mogu ispisati, dakle i razmaci i interpunkcija.</li>
        <li>Izmena mora da bude ${concept("izmena-u-mestu", "u mestu")}, uz O(1) dodatne memorije.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Ceo niz umesto polovine.</b> Ko zamenu radi za svako i od 0 do n − 1, svaki par zameni dvaput, i niz ostane kakav je bio.</li>
        <li><b>Srednji znak.</b> Kod neparne dužine nema para. Ne treba mu poseban slučaj, ali petlja mora da stane pre njega ili na njemu.</li>
        <li><b>Nov niz umesto izmene.</b> Nov ${code("Vec")} u lokalnoj promenljivoj onaj ko je pozvao funkciju nikad ne vidi.</li></ul>`],
    ],
  };

  // ---------- 1. drugi niz ----------
  const second = {
    id: "drugi_niz", tab: "1. Drugi niz", name: "Drugi niz", file: "second_array", technique: ["Auxiliary array"], title: "Prepiši otpozadi, pa vrati", height: 290,
    time: "O(n)", space: "O(n)",
    lead: "Kad postoji drugi niz, ništa ne može da se pregazi: čita se od kraja, a piše od početka. Rezultat se zatim prepiše preko polaznog niza.",
    pro: "Nema o čemu da se razmišlja, a radi i kad ulaz sme samo da se čita", con: "Krši zahtev O(1) memorije, i svaki znak kopira dvaput",
    why: [["Prednost", "Polazni niz ostaje ceo dok rezultat nije gotov."], ["Mana", "Za 100.000 znakova još 400 KB, jer <code>char</code> zauzima 4 bajta."]],
    frames({ s }) {
      const a = chars(s), n = a.length, f = [], READ = "s.iter().rev().copied().collect();";
      f.push({ made: 0, hl: [READ], say: `Drugi niz se pravi čitanjem polaznog od kraja. Dužina se zna unapred, pa se memorija za ${signs(n)} zauzme odjednom.` });
      for (let k = 1; k <= n; k++) f.push({ made: k, from: n - k, hl: [READ], say: k === 1 ? `Poslednji znak, ${show(s[n - 1])}, ide na prvo mesto. U nizu ${code("s")} se ništa ne menja.` : `Mesto ${n - k} se kopira na mesto ${k - 1}: ${show(s[n - k])}.${k === n ? ` Oba niza su cela, i u memoriji je ${2 * n} znakova umesto ${n}.` : ""}` });
      f.push({ made: n, back: true, answer: join([...a].reverse()), hl: ["s.copy_from_slice(&reversed);"], say: `Bez ovog koraka bi rezultat nestao zajedno sa drugim nizom. Prepiše se preko polaznog: <b>${q(join([...a].reverse()))}</b>. Kopiranja je bilo ${2 * n}, po dva za svaki znak.` });
      return f;
    },
    draw(f, { s }) {
      const a = chars(s), n = a.length, back = [...a].reverse();
      return [label("t", X(0, n), 30, f.back ? "s, posle prepisivanja" : "s"), ...row("a", f.back ? back : a, 42, (i) => (f.back ? "found" : i === f.from ? "active" : f.from != null && i > f.from ? "dim" : "idle")), ...index(n, 104),
        label("u", X(0, n), 146, "reversed, drugi niz"), ...row("b", back.map((x, i) => (i < f.made ? x : null)), 158, (i) => (f.back ? "dim" : i === f.made - 1 ? "active" : "seen")),
        center("c", 246, `kopirano znakova: ${f.back ? 2 * n : f.made}`)];
    },
    article: [
      ["Ideja", `
        <p>Obrtanje je teško samo zato što se čita i piše po istom nizu. Sa ${concept("pomocni-niz", "pomoćnim nizom")} su čitanje i pisanje razdvojeni, i redosled više nije važan.</p>`],
      ["Zašto je tačno", `
        <p>${code("rev()")} daje znakove sa mesta n − 1, n − 2, i tako do 0, a ${code("collect()")} ih upisuje redom na 0, 1, 2. Znak sa mesta i zato završi na n − 1 − i, što je i traženo.</p>`],
      ["Zašto ne samo <code>*s = reversed</code>", `
        <p>I to bi prošlo: ${code("s")} bi preuzeo novi niz, a stari bi se oslobodio. Ipak nije isto. Sa ${concept("copy-from-slice", "copy_from_slice")} niz ostaje na istom mestu u memoriji, pa je bliže zahtevu „izmeni dati niz“. Memorija je O(n) u oba slučaja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: 2n kopiranja. <b>Memorija, O(n)</b>: još jedan niz iste dužine.</p>
        <p>Zanimljivo je da je za hiljadu znakova ovo malo brže od zamene znak po znak. Kopiranje obrnutog niza procesor radi po nekoliko znakova odjednom. Kod dugačkog niza prevagne zauzimanje memorije. Brojke su u poređenju.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad polazni niz mora da ostane kakav je. Tada je drugi niz ionako potreban, i jedan red ${code("iter().rev()")} je sve. Ako obrnut redosled treba samo da se pročita, ne treba ni niz: ${concept("rev", "rev")} je lenj, i ide otpozadi bez ijedne kopije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("copied()")} od referenci pravi vrednosti. ${code("char")} se prosto kopira, pa to ništa ne košta.</li>
        <li>${code("copy_from_slice")} traži jednake dužine i inače prekida program. Ovde su jednake po izgradnji.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const BH = 28;
  const recursion = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursion", technique: ["Recursion"], title: "Zameni krajeve, sredinu neka reši neko drugi", height: 360,
    time: "O(n)", space: "O(n)",
    lead: "Kad se krajevi zamene, ostaje isti zadatak nad nizom kraćim za dva znaka. Funkcija za njega pozove samu sebe. Drugog niza nema, ali ima poziva koji čekaju.",
    pro: "Kod je doslovno definicija obrnutog niza, bez indeksa", con: "Po jedan poziv na stack-u za svaka dva znaka; bez optimizacije se na dugačkom nizu prepuni",
    why: [["Prednost", "Jasno se vidi zašto je tačno: krajevi su gotovi, a sredina je manji slučaj istog."], ["Mana", "„U mestu“ ovde ne znači O(1) memorije."]],
    frames({ s }) {
      const a = chars(s), n = a.length, f = [], SWAP = "std::mem::swap(first, last);", CALL = "reverse(middle);", FIT = "if let [first, middle @ .., last] = part {";
      const snap = (o) => f.push({ a: [...a], ...o });
      let l = 0, r = n - 1;
      snap({ l, r, depth: 1, hl: ["reverse(s);"], say: `Prvi poziv dobija ceo niz, ${signs(n)}.` });
      while (l < r) {
        swap(a, l, r);
        snap({ l, r, depth: l + 1, pair: true, hl: [FIT, SWAP], say: l === 0 ? `Deo ima bar dva znaka, pa obrazac izdvoji prvi i poslednji. Oni zamene mesta: ${show(a[l].c)} je sada na početku, a ${show(a[r].c)} na kraju. To je njihovo konačno mesto.` : `${a[l].c === a[r].c ? `Na krajevima su dva ista znaka, ${show(a[l].c)}. Zamenili su mesta, ali se to ne vidi.` : `Zamena: ${show(a[l].c)} i ${show(a[r].c)}.`}` });
        l++; r--;
        const left = r - l + 1;
        snap({ l, r, depth: l + 1, hl: [CALL], say: l === 1 ? `Ostalo je ${left === 0 ? "nula znakova" : signs(left)} u sredini, i to je isti zadatak. Rešava ga nov poziv, a prvi čeka na stack-u da se on vrati.` : `Nov poziv za ${left === 0 ? "prazan deo" : left === 1 ? "jedan znak" : signs(left)}. Započetih poziva je ${l + 1}.` });
      }
      const depth = l + 1;
      snap({ l, r, depth, base: true, hl: [FIT], say: `${l > r ? "Deo je prazan" : `Ostao je samo ${show(a[l].c)}`}, pa se obrazac sa dva kraja ne poklapa. Poziv ne radi ništa i vraća se. ${depth > 1 ? `Tek sada mogu da se završe i ostali, njih ${depth - 1}.` : ""}` });
      snap({ l, r, depth: 0, most: depth, done: true, answer: join(a), hl: ["fn reverse(part: &mut [char]) {"], say: `Stack je opet prazan, a u nizu piše <b>${q(join(a))}</b>. Najviše započetih poziva odjednom: ${depth}. Za 100.000 znakova bi ih bilo 50.001.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [...row("a", f.a, 20, (i) => (f.done ? "found" : f.base && i === f.l && i === f.r ? "compare" : i < f.l || i > f.r ? "found" : f.pair && (i === f.l || i === f.r) ? "active" : "idle")), ...index(n, 82)];
      m.push(label("t", 180, 116, f.done ? `stack je prazan; najviše poziva odjednom: ${f.most}` : `započeti pozivi na stack-u: ${f.depth}`));
      for (let d = 0; d < f.depth; d++) {
        const from = d, to = n - 1 - d, len = to - from + 1, last = d === f.depth - 1;
        m.push(mark.cell("c" + d, 180, 128 + d * (BH + 3), 400, BH, len <= 0 ? "reverse(prazan deo)" : len === 1 ? `reverse(mesto ${from})` : `reverse(mesta ${from} do ${to})`, { size: 14, state: last ? (f.base ? "compare" : "active") : "seen" }));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("rekurzija", "Rekurzija")} ovde prati definiciju: obrnut niz je poslednji znak, pa obrnuta sredina, pa prvi znak. Deo bez dva kraja je već obrnut, i tu se staje.</p>`],
      ["Zašto je tačno", `
        <p>Za prazan deo i za jedan znak nema šta da se radi. Ako je tačno za deo dužine n − 2, onda je tačno i za n: krajevi su zamenjeni, a sredina je, po pretpostavci, obrnuta u svojim granicama.</p>`],
      ["Koliko memorije zaista troši", `
        <p>Svaki poziv čeka da se sledeći vrati, a za to vreme na stack-u stoje njegovi podaci. Po pravilu je to O(n), i zadatak to ne dozvoljava.</p>
        <p>Isprobano je i šta se dešava u praksi, nad ovim kodom i nizom od 100.000 znakova:</p>
        <ul><li><b>bez optimizacije</b> (razvojna verzija) program na niti sa stack-om od 2 MB padne;</li>
        <li><b>sa <code>--release</code></b> prođe i 10 miliona znakova na niti od 32 KB. Poziv je poslednja radnja funkcije, pa ga je prevodilac pretvorio u petlju.</li></ul>
        <p>Rust takvo pretvaranje <b>ne obećava</b>. Dovoljno je da se iza poziva doda jedan red, i dubina se vraća.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n/2 zamena, isto kao kod petlje. <b>Memorija, O(n)</b>: n/2 + 1 poziva.</p>`],
      ["Zamka: naopak redosled", `
        <p>Česta druga verzija prvo pozove sebe za ostatak niza, pa prvi znak dopiše na kraj. I ona je tačna, ali poziv više nije poslednji, dubina je n umesto n/2, a uz nov tekst u svakom koraku i vreme postane O(n²).</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("sabloni-isecaka", "Obrazac")} ${code("[first, middle @ .., last]")} od jednog promenljivog isečka napravi tri, koji se ne preklapaju. Zato prevodilac dozvoljava da se svi menjaju.</li>
        <li>${concept("mem-swap", "mem::swap")} zamenjuje sadržaj dve reference, bez indeksa i bez provere granica.</li>
        <li>Unutrašnja funkcija prima ${code("&mut [char]")}, a ne ${code("&mut Vec<char>")}, jer sredina niza nije zaseban ${code("Vec")}.</li></ul>`],
    ],
  };

  // ---------- 3. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "3. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", best: true, technique: ["Two pointers", "In-place modification"], title: "Krajevi se zamene i krenu ka sredini", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Jedan pokazivač stoji na početku, drugi na kraju. Zameni ono na šta pokazuju, pomeri oba za jedno mesto ka sredini, i ponavljaj dok se ne sretnu.",
    pro: "Svaki znak se premesti jednom i odmah je na konačnom mestu; ništa se ne pamti sa strane", con: "Znak po znak: gotova metoda <code>reverse</code> isti posao radi po nekoliko znakova odjednom",
    why: [["Zašto je izabrano", "Jedino od tri zaista troši O(1) memorije, i za najduži niz je najbrže zajedno sa rekurzijom."], ["U svom programu", "<code>s.reverse()</code>. Zamisao je ista, a kod je već napisan i brži."]],
    frames({ s }) {
      const a = chars(s), n = a.length, f = [], WHILE = "while let [first, middle @ .., last] = rest {", SWAP = "std::mem::swap(first, last);", NEXT = "rest = middle;";
      const snap = (o) => f.push({ a: [...a], ...o });
      let l = 0, r = n - 1, count = 0;
      snap({ l, r, count, hl: ["let mut rest = s.as_mut_slice();"], say: `Sve je još neobrnuto, pa ${code("rest")} obuhvata ceo niz.` });
      while (l < r) {
        if (l === 0) snap({ l, r, count, at: true, hl: [WHILE], say: `Deo ima bar dva znaka, pa postoje i prvi i poslednji: ${show(a[l].c)} i ${show(a[r].c)}. Svaki stoji tačno na mestu na koje drugi treba da dođe.` });
        else snap({ l, r, count, at: true, hl: [NEXT, WHILE], say: l === 1 ? `Oba pokazivača za jedno mesto ka sredini. Zeleni znakovi su gotovi i više se ne čitaju.` : `Sledeći par su mesta ${l} i ${r}.` });
        swap(a, l, r); count++;
        snap({ l, r, count, at: true, swapped: true, hl: [SWAP], say: l === 0 ? `Zamena u jednom potezu, pa se nijedan ne izgubi.` : a[l].c === a[r].c ? `Oba su ${show(a[l].c)}. Zamena se ne vidi, a uslov koji bi je preskočio koštao bi više od nje.` : `${show(a[l].c)} i ${show(a[r].c)} su na svojim mestima.` });
        l++; r--;
      }
      snap({ l, r, count, stop: true, hl: [WHILE], say: l > r ? "Pokazivači su se mimoišli, i neobrnut deo je prazan. Obrazac traži bar dva znaka, pa petlja staje." : `Ostao je samo ${show(a[l].c)}, u sredini. Obrazac traži dva znaka, pa petlja staje. Njemu je sredina i pre i posle obrtanja, i ne treba mu poseban slučaj.` });
      snap({ l, r, count, done: true, answer: join(a), hl: ["pub fn reverse_string"], say: `U istom nizu piše <b>${q(join(a))}</b>, posle ${swaps(count)} i bez ijednog dodatnog mesta.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [label("t", X(0, n), 48, "s"), ...row("a", f.a, 60, (i) => (f.done ? "found" : i < f.l || i > f.r ? "found" : f.at && (i === f.l || i === f.r) ? (f.swapped ? "found" : "active") : f.stop ? "compare" : "idle")), ...index(n, 122)];
      if (f.at) m.push(mark.pointer("l", mid(f.l, n), 128, f.r - f.l > 1 ? "prvi" : ""), mark.pointer("r", mid(f.r, n), 128, f.r - f.l > 1 ? "poslednji" : ""));
      m.push(center("c", 230, f.done ? `zamena: ${f.count}, dodatnih mesta: 0` : `zamena do sada: ${f.count}`), label("d", W / 2, 258, f.done ? "gotovo" : f.r - f.l < 0 ? "neobrnuto: ništa" : f.r === f.l ? `neobrnuto: samo mesto ${f.l}` : `neobrnuto: mesta ${f.l} do ${f.r}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ovo je najprostiji oblik ${concept("dva-pokazivaca", "dva pokazivača")}. Obično pokazivači nešto porede pa odlučuju ko se pomera. Ovde nema odluke: oba se uvek pomere zajedno, jer se par reši odjednom.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: sve levo od prvog i sve desno od poslednjeg pokazivača je na konačnom mestu, a deo između je netaknut. Na početku je to tačno, jer sa strane nema ničega. Zamena krajeva pravilo čuva. Kad u delu ostane najviše jedan znak, on je u sredini, i gotovo je sve.</p>`],
      ["Oblik sa indeksima", `
        <p>U većini jezika isti postupak izgleda ovako:</p>
        <pre>let (mut left, mut right) = (0, s.len() - 1);
while left &lt; right {
    s.swap(left, right);
    left += 1;
    right -= 1;
}</pre>
        <p>To je ista zamisao, i na LeetCode-u prolazi. Obrazac nad isečkom ima dve prednosti. Za prazan niz nema oduzimanja od nule, koje bi kod ${code("usize")} prekinulo program. I ${code("swap")} mora da proverava oba indeksa, a ovde ih nema; razlika u brzini je u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n/2 zamena, za 100.000 znakova 50.000. <b>Memorija, O(1)</b>: jedna referenca na deo koji još nije gotov.</p>`],
      ["Zamke", `
        <ul><li><b>Uslov <code>left != right</code>.</b> Kod parne dužine se pokazivači mimoiđu, a nikad ne sretnu, pa petlja izleti iz niza. Treba ${code("<")}.</li>
        <li><b>Bajtovi umesto znakova.</b> Ovde je niz od ${code("char")}. Obrtanje bajtova UTF-8 teksta rasturi svako slovo od više bajtova, na primer „č“.</li>
        <li><b>Znak nije uvek jedno slovo na ekranu.</b> „é“ može da bude e i poseban akcenat iza njega; posle obrtanja akcenat pređe na susedno slovo. U ASCII-ju toga nema.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let")} spaja proveru i izdvajanje: ako ima bar dva znaka, ${code("first")} i ${code("last")} su odmah tu. Vidi ${concept("while-let", "while let")} i ${concept("sabloni-isecaka", "obrasce nad isečcima")}.</li>
        <li>${code("rest = middle")} premešta referencu na uži deo. Stari ${code("rest")} se više ne koristi, pa nema dve promenljive reference na isto mesto.</li>
        <li>Gotovo rešenje je ${concept("swap-i-reverse", "reverse")}, metoda svakog isečka.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 344, title: "Reverse String", difficulty: "Lako", url: "https://leetcode.com/problems/reverse-string/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: isečci već imaju metodu reverse, a za čitanje otpozadi je dovoljan rev",
      summary: "Obrni niz znakova u njemu samom, uz O(1) dodatne memorije.",
      topics: ["Array", "Strings"],
      techniques: ["Auxiliary array", "In-place modification", "Recursion", "Two pointers"],
      structures: ["Vec"],
      rust: ["Slice patterns", "copy_from_slice", "mem::swap", "rev", "while let"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 18 }],
      presets: [
        { label: "Isti znak na dva mesta", values: { s: "zamena!" } },
        { label: "LeetCode 1", values: { s: "hello" } },
        { label: "LeetCode 2: Hannah", values: { s: "Hannah" } },
        { label: "Sa razmacima", values: { s: "to je to" } },
        { label: "Dva znaka", values: { s: "ab" } },
        { label: "Jedan znak", values: { s: "x" } },
      ],
      parse({ s }) {
        if (!s.length) throw new Error("s: potreban je bar jedan znak.");
        if (!/^[ -~]+$/.test(s)) throw new Error("s: samo ASCII znakovi, dakle bez č, ć, š, ž i đ.");
        if (s.length > MAX_N) throw new Error(`s: za prikaz je dozvoljeno najviše ${MAX_N} znakova.`);
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), few = r(2);
        return { s: Array.from({ length: 1 + r(MAX_N) }, () => (few ? "ab "[r(3)] : String.fromCharCode(32 + r(95)))).join("") };
      },
      /** Nezavisno od scena: znak sa mesta i mora na n − 1 − i. */
      valid: ({ s }, ans) => ans.length === s.length && [...s].every((c, i) => ans[s.length - 1 - i] === c),
    },
    scenes: [task, second, recursion, pointers],
    compare: {
      nLabel: "dužina niza",
      layouts: [["any", "slučajni znakovi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Sadržaj ne menja broj koraka, pa je raspored samo jedan. Pravljenje ulaza se ne meri, a zauzimanje drugog niza da.",
      verdictTitle: "Izabrano: dva pokazivača",
      verdict(bench, num) {
        const at = (n) => bench.any.find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const N = 100000, m = at(N), k = at(1000);
        const names = { second_array: "drugi niz", recursion: "rekurzija" };
        const loses = bench.any.flatMap((r) => Object.keys(names).filter((j) => r[j] < r.two_pointers * 0.95).map((j) => `${names[j]}, n = ${num(r.n)}: ${t(r[j])} prema ${t(r.two_pointers)}`));
        return `<p>O(n) vremena i O(1) memorije, kako zadatak i traži. Najduži niz, ${num(N)} znakova, obrne za ${t(m.two_pointers)}.</p>
        <ul><li><b>Zašto ne drugi niz:</b> troši O(n) memorije, a za ${num(N)} znakova je i ${x(m.second_array, m.two_pointers)} puta sporiji (${t(m.second_array)}).</li>
        <li><b>Zašto ne rekurzija:</b> u merenju je ${t(m.recursion)} prema ${t(m.two_pointers)}, jer je prevodilac od nje napravio petlju. Ali to ne obećava, a u razvojnoj verziji dugačak niz prepuni stack od 2 MB.</li>
        <li><b>Koliko donosi gotova metoda:</b> ${code("s.reverse()")} za ${num(N)} znakova traje ${t(m.library)}, dakle ${x(m.two_pointers, m.library)} puta manje. Oblik sa dva indeksa i ${code("swap")} je na drugoj strani: ${t(m.indexes)}.</li>
        <li><b>Gde izabrano gubi od rešenja sa stranice:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : `ni na jednoj merenoj dužini za više od 5 %; za 1.000 znakova je drugi niz ${t(k.second_array)}, a izabrano ${t(k.two_pointers)}.`}</li></ul>`;
      },
      article: [
        ["Gde znak čeka", `
          <p>Sva tri rešenja moraju negde da sačuvaju znak dok se njegovo mesto ne popuni:</p>
          <table><thead><tr><th>rešenje</th><th>gde čeka</th><th>premeštanja za n znakova</th></tr></thead><tbody>
          <tr><td>drugi niz</td><td>u drugom nizu, svi odjednom</td><td>2n</td></tr>
          <tr><td>rekurzija</td><td>nigde, ali pozivi čekaju na stack-u</td><td>n</td></tr>
          <tr><td>dva pokazivača</td><td>u registru, jedan par</td><td>n</td></tr></tbody></table>`],
        ["Zašto je gotova metoda brža", `
          <p>Umesto po jednog znaka sa svakog kraja, može da se uzme po četiri, da se u svakoj četvorci obrne redosled i da četvorke zamene mesta. Procesor četiri znaka od po 4 bajta pročita i upiše jednom naredbom.</p>
          <p>Takav oblik je napisan i izmeren kao dodatak (<code>by_fours</code> u <code>examples/bench.rs</code>), i brzina mu je praktično ista kao kod gotove metode. Nema svoju scenu, jer je to i dalje ista zamisao, samo sa više koda: ostatak od najviše tri znaka po strani i srednji znak moraju posebno da se obrade. U prvoj verziji je baš tu bila greška, za dužinu 7.</p>`],
        ["Gde se obrtanje koristi kao korak", `
          <ul><li><a href="../leetcode_0186_reverse_words_in_a_string_2/index.html#dva_obrtanja">Reverse Words in a String II</a>: obrni ceo niz, pa svaku reč.</li>
          <li><a href="../leetcode_0189_rotate_array/index.html#tri_obrtanja">Rotate Array</a>: tri obrtanja daju rotaciju.</li>
          <li><a href="../leetcode_0125_valid_palindrome/index.html#pokazivaci">Valid Palindrome</a>: isti par pokazivača, samo što se krajevi porede umesto da se menjaju.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pomeranje.</b> Skini poslednji znak i ubaci ga na mesto 0, pa sledeći na mesto 1, i tako redom. U mestu je, ali svako ubacivanje pomeri sve iza sebe, pa je vreme O(n²).</li>
          <li><b>Stek.</b> Stavi sve na stek, pa skidaj. To je drugi niz pod drugim imenom.</li>
          <li><b>Zamena bez pomoćne promenljive</b>, preko XOR-a. Prevodilac za običnu zamenu ionako koristi registre, a XOR nad istim mestom od znaka napravi nulu.</li></ul>`],
      ],
    },
  });
})();
