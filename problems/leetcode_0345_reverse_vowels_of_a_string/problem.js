// Reverse Vowels of a String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const show = (c) => `„${LC.esc(c)}“`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const vowels = (n) => `${n} ${plural(n, "samoglasnik", "samoglasnika", "samoglasnika")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 16;
  /** U animaciji je blok od 8 znakova, da stane na scenu; u kodu je 64. */
  const B = 8;

  // ---------- račun ----------
  const isVowel = (c) => "aeiouAEIOU".includes(c);
  const chars = (s) => [...s].map((c, id) => ({ c, id }));
  const join = (a) => a.map((x) => x.c).join("");
  const places = (s) => range(s.length).filter((i) => isVowel(s[i]));
  const swap = (a, l, r) => { [a[l], a[r]] = [a[r], a[l]]; };
  function solve(s) { const a = [...s], p = places(s); for (let l = 0, r = p.length - 1; l < r; l++, r--) swap(a, p[l], p[r]); return a.join(""); }

  // ---------- crtanje ----------
  const CW = 44, X = (i, n) => (W - n * CW) / 2 + 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const sign = (c) => (c === " " ? "␣" : c);
  const row = (key, a, y, look) => a.map((x, i) => mark.cell(key + x.id, X(i, a.length), y, CW - 4, 40, sign(x.c), { size: 19, state: look(i, x) }));
  const index = (n, y) => range(n).map((i) => label("ix" + i, mid(i, n), y, i, { anchor: "middle", size: 11 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Suglasnici stoje, samoglasnici se obrću", height: 270,
    lead: "U tekstu treba obrnuti redosled samoglasnika, a sve ostalo ostaviti na svom mestu. Samoglasnici su a, e, i, o i u, <b>i mali i veliki</b>.",
    frames({ s }) {
      const a = chars(s), p = places(s), k = p.length, f = [], want = solve(s), big = p.find((i) => /[AEIOU]/.test(s[i]) && want[i] !== s[i]);
      f.push({ say: `Tekst ima ${signs(s.length)}. Znak ␣ je razmak: i on je običan znak koji ostaje na svom mestu.` });
      f.push({ mark: true, say: k ? `${plural(k, "Istaknut je", "Istaknuta su", "Istaknuto je")} ${vowels(k)}: ${p.map((i) => s[i]).join(", ")}. Ostali znakovi se ne pomeraju, pa su <b>mesta</b> samoglasnika unapred poznata. Menja se samo ko je na kom.` : "Samoglasnika nema, pa tekst ostaje isti." });
      if (k > 1) f.push({ mark: true, pairs: true, say: `Prvi menja mesto sa poslednjim, drugi sa pretposlednjim. To je isto obrtanje kao u zadatku 344, samo preko rupa.${k % 2 ? ` Samoglasnika je neparan broj, pa srednji, ${show(s[p[(k - 1) / 2]])}, ostaje gde jeste.` : ""}` });
      if (big != null) f.push({ mark: true, big: p[k - 1 - p.indexOf(big)], say: `Zamka: slovo se seli onakvo kakvo je. ${show(s[big])} ostaje veliko i kad dođe na mesto ${p[k - 1 - p.indexOf(big)]}, a slovo koje dođe na mesto ${big} se ne pretvara u veliko.` });
      f.push({ done: true, answer: want, say: `Rezultat je <b>${show(want)}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const a = chars(s), n = a.length, p = places(s), k = p.length;
      const now = [...a]; if (f.done || f.big != null) for (let l = 0, r = k - 1; l < r; l++, r--) swap(now, p[l], p[r]);
      const m = [label("t", X(0, n), 104, f.done || f.big != null ? "rezultat" : "s"), ...row("a", now, 116, (i, x) => (!f.mark && !f.done ? "idle" : !isVowel(x.c) ? "dim" : f.done ? "found" : i === f.big ? "compare" : "active")), ...index(n, 174)];
      if (f.pairs) for (let l = 0, r = k - 1; l < r; l++, r--) m.push(mark.arc("p" + l, mid(p[l], n), mid(p[r], n), 112, { state: "active" }));
      if (f.mark) m.push(center("c", 222, `samoglasnika: ${k}`));
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Funkcija dobija ${code("String")} i vraća ${code("String")}:</p>
        <pre>IceCreAm   ->   AceCreIm      samoglasnici  I e e A   ->   A e e I
leetcode   ->   leotcede      samoglasnici  e e o e   ->   e o e e</pre>
        <p>U drugom primeru se vidi da se neka mesta naizgled ne menjaju: na njih je došlo isto slovo.</p>`],
      ["Ključno zapažanje", `
        <p>Rezultat ima samoglasnike tačno na istim mestima kao ulaz. Zato je dovoljno posmatrati samo niz samoglasnika i njega obrnuti, kao u zadatku <a href="../leetcode_0344_reverse_string/index.html">Reverse String</a>. Ostaje pitanje kako se do njih stiže, i tu se rešenja razlikuju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 300.000 znakova.</li>
        <li>Svi su ASCII znakovi koji se mogu ispisati. Jedan znak je jedan bajt, pa rešenja smeju da rade nad bajtovima.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Velika slova.</b> „A“ je samoglasnik isto koliko i „a“. Ko proverava samo mala, na prvom primeru sa LeetCode-a pogreši.</li>
        <li><b>y nije samoglasnik</b>, bar ne u ovom zadatku.</li>
        <li><b>Bez samoglasnika, ili samo jedan.</b> Tekst ostaje isti, a petlje koje traže sledeći samoglasnik ne smeju da izađu iz teksta.</li></ul>`],
    ],
  };

  // ---------- 1. spisak ----------
  const list = {
    id: "spisak", tab: "1. Spisak samoglasnika", name: "Spisak samoglasnika", file: "vowel_list", technique: ["Auxiliary array"], title: "Skupi ih redom, pa ih vraćaj od kraja", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Prvi prolaz prepiše sve samoglasnike u spisak. Drugi ide ponovo od početka, i na svako mesto samoglasnika stavi poslednji sa spiska.",
    pro: "Dva obična prolaza sleva nadesno, bez ijednog uslova o sretanju", con: "Dodatni spisak, i svaki znak se proverava dvaput",
    why: [["Prednost", "Najlakše se proverava da je tačno."], ["Mana", "Na običnom tekstu u merenju najsporije od tri."]],
    frames({ s }) {
      const a = chars(s), n = a.length, p = places(s), f = [], found = [], COLLECT = "bytes.iter().copied().filter(|&b| is_vowel(b)).collect();", PUT = '*byte = found.pop().expect("mesta ima koliko i samoglasnika");';
      const snap = (o) => f.push({ a: [...a], found: [...found], ...o });
      snap({ hl: ["let mut found: Vec<u8> ="], say: "Spisak je prazan. Prvi prolaz ništa ne menja, samo prepisuje samoglasnike." });
      p.forEach((i, k) => { found.push({ ...a[i] }); snap({ at: i, hl: [COLLECT], say: k === 0 ? `Prvi samoglasnik je ${show(s[i])}, na mestu ${i}. Pamti se slovo, a ne mesto: mesta će se u drugom prolazu naći sama.` : `Mesto ${i}: ${show(s[i])}. Na spisku je ${found.length}.` }); });
      if (!p.length) snap({ none: true, hl: [COLLECT], say: "Prolaz je gotov, a na spisku nema ničega. Drugi prolaz neće imati šta da upiše." });
      p.forEach((i, k) => { const x = found.pop(), old = a[i]; a[i] = x; snap({ at: i, put: true, hl: [PUT], say: k === 0 ? `Drugi prolaz. Na prvo mesto samoglasnika ide <b>poslednji</b> sa spiska, ${show(x.c)}. Staro ${show(old.c)} sme da se prepiše, jer je na spisku.` : `Na mesto ${i} ide ${show(x.c)}.${x.id === old.id ? " To je isto slovo koje je tu i bilo: srednji samoglasnik." : ""}` }); });
      snap({ done: true, answer: join(a), hl: ['String::from_utf8(bytes).expect("menjani su samo ASCII znakovi")'], say: `Spisak je prazan tačno kad su i mesta potrošena. Rezultat je <b>${show(join(a))}</b>.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [label("t", X(0, n), 30, "bytes")];
      m.push(...f.a.map((x, i) => mark.cell("a" + i, X(i, n), 42, CW - 4, 40, sign(x.c), { size: 19, state: f.done ? (isVowel(x.c) ? "found" : "dim") : i === f.at ? (f.put ? "found" : "active") : f.put && isVowel(x.c) && i < f.at ? "found" : !isVowel(x.c) && f.at != null && i < f.at ? "dim" : "idle" })), ...index(n, 100));
      m.push(label("u", X(0, n), 146, f.found.length ? "found, spisak samoglasnika" : "found: prazan"), ...f.found.map((x, k) => mark.cell("f" + k, X(k, n), 158, CW - 4, 40, x.c, { size: 19, state: !f.put && k === f.found.length - 1 && f.at != null ? "active" : "seen" })));
      m.push(center("c", 256, f.done ? "gotovo" : f.put ? "drugi prolaz: skidaj sa kraja" : f.none ? "prvi prolaz je gotov" : "prvi prolaz: skupljaj"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Spisak se puni sleva, a prazni sa kraja. Ono što se prvo skine je ono što je poslednje stavljeno, pa je redosled obrnut. To je ${concept("stek", "stek")}, a ${code("Vec")} sa ${concept("push-i-pop", "push i pop")} je u Rustu upravo to.</p>`],
      ["Zašto je tačno", `
        <p>U drugom prolazu k-to mesto samoglasnika sleva dobija k-ti samoglasnik zdesna, što je tražena zamena. Drugi prolaz pita da li je na mestu samoglasnik, a mesta pre tog je već menjao. To ne smeta: na mesto samoglasnika uvek dođe samoglasnik, a unapred se gledaju samo mesta koja još nisu dirana.</p>`],
      ["Zašto spisak ne može da se isprazni prerano", `
        <p>Oba prolaza broje ista mesta, istim uslovom. Zato ${code("pop()")} nikad ne vrati ${code("None")}. Kad bi uslovi bili napisani dvaput i razišli se, na primer jedan bez velikih slova, ${code("expect")} bi prekinuo program sa jasnom porukom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza. <b>Memorija, O(n)</b>: kad je ceo tekst od samoglasnika, spisak je dugačak kao tekst. Pošto se ne zna koliko će ih biti, ${code("Vec")} pri punjenju nekoliko puta menja mesto u memoriji.</p>`],
      ["Tabela umesto uslova", `
        <p>Provera „da li je samoglasnik“ je čitanje iz tabele od 256 mesta, po jedno za svaki mogući bajt. Pravi je prevodilac, jer je ${concept("const", "const")}. To je ${concept("direktno-adresiranje", "direktno adresiranje")}: bajt je sam svoj indeks. Isti deo koda imaju sva tri rešenja, da bi poređenje bilo pošteno.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("into_bytes()")} preuzme memoriju teksta, bez kopiranja.</li>
        <li>${concept("from-utf8", "String::from_utf8")} na kraju proverava da su bajtovi ispravan tekst. To je još jedan prolaz, ali vrlo brz, i nije potreban ${code("unsafe")}.</li></ul>`],
    ],
  };

  // ---------- 2. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "2. Dva pokazivača", name: "Dva pokazivača", file: "two_pointers", technique: ["Two pointers", "In-place modification"], title: "Svaki čeka na svom samoglasniku", height: 280,
    time: "O(n)", space: "O(1)",
    lead: "Levi pokazivač ide ka desnom, desni ka levom. Ko stoji na nečemu što nije samoglasnik, pomera se dalje. Kad oba stoje na samoglasniku, zamene se.",
    pro: "Jedan prolaz, bez spiska, i svega nekoliko redova; najbrže kad su skoro svi znakovi samoglasnici", con: "Na običnom tekstu procesor ne može da pogodi da li sledi samoglasnik, i na tome gubi vreme",
    why: [["Prednost", "Najkraći put do O(1) memorije, i dovoljno dobro za svaku stvarnu priliku."], ["Mana", "Na običnom tekstu nekoliko puta sporije od maski."]],
    frames({ s }) {
      const a = chars(s), n = a.length, f = [], LEFT = "if !is_vowel(bytes[left]) {", RIGHT = "} else if !is_vowel(bytes[right - 1]) {", SWAP = "bytes.swap(left, right);";
      let l = 0, r = n, count = 0; const fixed = new Set();
      const snap = (o) => f.push({ a: [...a], l, r, count, fixed: [...fixed], ...o });
      snap({ hl: ["let (mut left, mut right) = (0, bytes.len());"], say: `Levi stoji na mestu 0, desni na poslednjem. U kodu je ${code("right")} mesto <b>iza</b> desnog, da bi tekst dužine nula prošao bez oduzimanja.` });
      let toldL = false, toldR = false;
      while (l < r) {
        if (!isVowel(a[l].c)) { const from = l; while (l < r && !isVowel(a[l].c)) l++; const c = l - from; if (l < r) snap({ who: "l", hl: [LEFT], say: `Levi preskače ${signs(c)} i staje na ${show(a[l].c)}, mesto ${l}.${toldL ? "" : " Preskočeni ostaju gde jesu."}` }); else snap({ met: true, hl: ["while left < right {"], say: `Levi preskače ${signs(c)} i stiže do desnog. Samoglasnika više nema.` }); toldL = true; continue; }
        if (!isVowel(a[r - 1].c)) { const from = r; while (!isVowel(a[r - 1].c)) r--; snap({ who: "r", hl: [RIGHT], say: `Desni preskače ${signs(from - r)} i staje na ${show(a[r - 1].c)}, mesto ${r - 1}.${toldR ? "" : " Levi za to vreme čeka."}` }); toldR = true; continue; }
        if (l === r - 1) { fixed.add(l); snap({ same: true, hl: [SWAP], say: `Oba stoje na istom samoglasniku, ${show(a[l].c)}. On je srednji. Zamena sa samim sobom ne menja ništa, pa poseban slučaj nije potreban.` }); l++; r--; continue; }
        swap(a, l, r - 1); count++; fixed.add(l); fixed.add(r - 1);
        snap({ swapped: true, hl: [SWAP], say: `Oba su na samoglasniku: ${show(a[r - 1].c)} i ${show(a[l].c)} menjaju mesta.${count === 1 ? " Zatim oba idu dalje, jer su ta dva mesta gotova." : ""}` });
        l++; r--;
        if (l < r && isVowel(a[l].c) && isVowel(a[r - 1].c)) snap({ hl: ["while left < right {"], say: "Pokazivači se pomere za jedno mesto, i odmah opet stoje na samoglasnicima." });
      }
      snap({ l: -1, r: -1, done: true, answer: join(a), hl: ["pub fn reverse_vowels"], say: `Pokazivači su se sreli. Rezultat je <b>${show(join(a))}</b>, posle ${count} ${plural(count, "zamene", "zamene", "zamena")}. Ništa nije pamćeno sa strane, osim dva mesta.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, r = f.r - 1, on = !f.done && f.l < f.r;
      const m = [label("t", X(0, n), 58, "bytes"), ...row("a", f.a, 70, (i, x) => (f.done ? (isVowel(x.c) ? "found" : "dim") : on && (i === f.l || i === r) ? (f.swapped || f.same ? "found" : isVowel(x.c) ? "active" : "compare") : f.fixed.includes(i) ? "found" : i < f.l || i > r ? "dim" : "idle")), ...index(n, 128)];
      if (on) { if (f.l === r) m.push(mark.pointer("l", mid(r, n), 134, "oba")); else { const near = r - f.l < 2; m.push(mark.pointer("l", mid(f.l, n), 134, near ? "L" : "levi"), mark.pointer("r", mid(r, n), 134, near ? "D" : "desni")); } }
      m.push(center("c", 240, f.met ? "pokazivači su se sreli" : `zamena: ${f.count}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Isto kao kod ${concept("dva-pokazivaca", "obrtanja celog niza")}, samo što pokazivači ne staju na svakom mestu. Svaki nađe svoj sledeći samoglasnik i sačeka drugog. Kad su oba spremna, zamene se.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka važi: levo od levog i desno od desnog pokazivača su samoglasnici već zamenjeni, i to jednak broj sa svake strane. Sledeći na koji stane levi je zato k-ti sleva, a sledeći na koji stane desni k-ti zdesna, sa istim k. Baš oni treba da zamene mesta.</p>`],
      ["Jedna petlja umesto tri", `
        <p>Često se piše velika petlja, i u njoj dve male koje preskaču. Male moraju ponovo da proveravaju ${code("left < right")}, i ta provera se lako zaboravi. Tada tekst bez samoglasnika izleti iz niza. Ovde svaki krug pomera bar jednu stranu, a uslov stoji samo na jednom mestu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki krug pomeri bar jedan pokazivač, pa krugova ima najviše n. <b>Memorija, O(1)</b>: menja se tekst koji je funkcija ionako dobila u vlasništvo.</p>`],
      ["Na čemu gubi vreme", `
        <p>Procesor unapred nagađa ishod uslova i radi dalje, a kad promaši, baca započeto. Kod običnog teksta je svaki treći znak otprilike samoglasnik, bez pravila, pa promašaja ima mnogo. U merenju se to vidi ovako: isti kod je nad tekstom iste dužine <b>sporiji</b> kad su vrste izmešane, nego kad su svi znakovi samoglasnici, iako tada ima mnogo više zamena. Brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("swap-i-reverse", "swap")} prima dva indeksa i sme da dobije dva ista.</li>
        <li>Može i kraće, sa iteratorom koji se troši sa oba kraja: ${code("bytes.iter_mut().filter(…)")}, pa naizmenično ${code("next()")} i ${code("next_back()")}. Isti postupak, a mesta nijednom ne moraju da se imenuju.</li></ul>`],
    ],
  };

  // ---------- 3. maske ----------
  const masks = {
    id: "maske", tab: "3. Maske", name: "Maske po 64 znaka", file: "masks", best: true, technique: ["Bitmask", "Two pointers"], title: "Prvo označi, pa skači", height: 380,
    time: "O(n)", space: "O(1)",
    lead: "Tekst se deli na blokove od 64 znaka. Za svaki blok se napravi broj u kom je bit 1 tamo gde je samoglasnik. Zatim se do samoglasnika skače, bez pitanja o znakovima između.",
    pro: "Pravljenje maske nema nijedan uslov, pa na običnom tekstu nema pogrešnog nagađanja", con: "Više koda, i sporije od dva pokazivača kad su skoro svi znakovi samoglasnici",
    why: [["Zašto je izabrano", "Ista složenost i ista O(1) memorija kao dva pokazivača, a na običnom tekstu znatno manje vreme."], ["Kada ne", "Za kratke tekstove i svoj program su dva pokazivača dovoljna, i lakše se čitaju."]],
    frames({ s }) {
      const a = chars(s), n = a.length, f = [], last = Math.floor((n - 1) / B);
      const mask = (b) => range(B).map((k) => (b * B + k < n ? (isVowel(a[b * B + k].c) ? 1 : 0) : 0));
      let i = 0, j = last, front = mask(0), back = mask(last), count = 0; const fixed = new Set();
      const snap = (o) => f.push({ a: [...a], i, j, front: [...front], back: [...back], count, fixed: [...fixed], ...o });
      const empty = (m) => !m.includes(1), few = (m) => m.filter(Boolean).length;
      snap({ raw: true, hl: ["let mut bytes = s.into_bytes();"], say: `Blok u kodu ima 64 znaka. Ovde je crtan sa ${B}, da može da se vidi; postupak je isti. ${last ? `Tekst ima ${last + 1} bloka.` : "Ceo tekst je u jednom bloku."}` });
      snap({ made: true, hl: ["marks.fold(0, |m, &b| (m << 1) | u64::from(VOWEL[usize::from(b)]))"], say: `Napravljene su dve maske: leva za blok ${i}, desna za blok ${j}. Jedinica stoji ispod svakog samoglasnika. Za svaki znak se uradi isto, bez ijednog „ako“, pa procesor nema šta da nagađa.${last ? "" : " Blok je jedan, pa su maske na početku iste."}` });
      for (;;) {
        while (empty(front) && i < j) { i++; front = mask(i); snap({ load: "f", hl: ["front = mask(&bytes, i);"], say: `Leva maska je potrošena, pa se uzima sledeći blok, ${i}.${i === j ? " To je isti blok koji troši i desna strana. Maska se pravi ponovo, i ima jedinice i na mestima koja su već zamenjena sa desne strane. To ne smeta: petlja staje čim se mesta mimoiđu." : ""}` }); }
        while (empty(back) && i < j) { j--; back = mask(j); snap({ load: "b", hl: ["back = mask(&bytes, j);"], say: `Desna maska je potrošena, pa se prelazi na blok ${j}.${i === j ? " Tu je već leva strana, pa obe sada troše isti blok." : ""}` }); }
        if (empty(front) || empty(back)) { snap({ stop: true, hl: ["if front == 0 || back == 0 {"], say: "Bar jedna maska je prazna, a blokova između više nema. Nema više parova." }); break; }
        const l = i * B + front.indexOf(1), r = j * B + back.lastIndexOf(1);
        if (l >= r) { snap({ l, r, stop: true, hl: ["if left >= right {"], say: `Prvi sleva je na mestu ${l}, a prvi zdesna na mestu ${r}. ${l === r ? "To je isto mesto, srednji samoglasnik" : "Mimoišli su se"}, pa je posao gotov.` }); break; }
        if (count === 0) snap({ l, r, find: true, hl: ["front.trailing_zeros()", "back.leading_zeros()"], say: `Prva jedinica sleva je mesto ${l}, prva zdesna mesto ${r}. Do svake se stiže jednom naredbom procesora, ma koliko nula bilo ispred nje. Ostala pitanja „da li je samoglasnik“ se više ne postavljaju.` });
        swap(a, l, r); front[l % B] = 0; back[r % B] = 0; count++; fixed.add(l); fixed.add(r);
        snap({ l, r, swapped: true, hl: ["bytes.swap(left, right);", "front &= front - 1;", "back ^= 1 << (right % 64);"], say: count === 1 ? `${show(a[r].c)} i ${show(a[l].c)} menjaju mesta, i njihovi bitovi se brišu. U maskama je ostalo ${few(front)} i ${few(back)} ${plural(few(back), "jedinica", "jedinice", "jedinica")}.` : `Mesta ${l} i ${r}: ${show(a[r].c)} i ${show(a[l].c)} su zamenjeni, bitovi obrisani.` });
      }
      snap({ done: true, answer: join(a), hl: ["pub fn reverse_vowels"], say: `Rezultat je <b>${show(join(a))}</b>, posle ${count} ${plural(count, "zamene", "zamene", "zamena")}. Parovi su isti kao kod dva pokazivača, samo se do njih stiglo skokom.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, m = [label("t", X(0, n), 34, "bytes")];
      m.push(...row("a", f.a, 46, (i, x) => (f.done ? (isVowel(x.c) ? "found" : "dim") : i === f.l || i === f.r ? (f.swapped ? "found" : f.stop ? "compare" : "active") : f.fixed.includes(i) ? "found" : "idle")), ...index(n, 104));
      if (f.raw) for (let b = 0; b * B < n; b++) { const to = Math.min(n, b * B + B) - 1; m.push(mark.link("b" + b, X(b * B, n), 122, X(to, n) + CW - 4, 122, { state: "active" }), label("bl" + b, (X(b * B, n) + X(to, n) + CW - 4) / 2, 144, to > b * B ? `blok ${b}` : b, { anchor: "middle" })); }
      const bits = (key, y, block, list, name, hot, load) => {
        const left = X(block * B, n), size = Math.min(B, n - block * B);
        // Natpis stoji iznad maske, ili uz levu ivicu kad je blok uzan.
        const x = Math.min(left, W - 8 - name.length * 14 * 0.53);
        return [label(key + "t", x, y, name), ...range(size).map((k) => mark.cell(`${key}${k}`, left + k * CW, y + 10, CW - 4, 32, list[k], { size: 16, state: f.stop ? (list[k] ? "seen" : "dim") : block * B + k === hot && (f.find || f.swapped) ? "active" : load ? (list[k] ? "active" : "dim") : list[k] ? "seen" : "dim" }))];
      };
      if (!f.raw && !f.done) m.push(...bits("f", 150, f.i, f.front, `front: leva maska, blok ${f.i}`, f.l, f.made || f.load === "f"), ...bits("g", 236, f.j, f.back, `back: desna maska, blok ${f.j}`, f.r, f.made || f.load === "b"));
      m.push(center("c", 344, f.done ? "gotovo" : f.stop ? `parova više nema; zamena: ${f.count}` : `zamena: ${f.count}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Dva pokazivača za svaki znak pitaju dve stvari: da li je samoglasnik, i šta dalje. Ovde se to razdvoji. Prvo se za ceo blok zapišu odgovori, svaki u svoj bit, pa se tek onda skače sa jednog „da“ na drugo. ${concept("bitmaska", "Maska")} od 64 bita je spisak mesta koji staje u jedan registar.</p>`],
      ["Kako se pravi maska", `
        <p>Tabela za svaki bajt daje 0 ili 1. Blok se čita otpozadi, a maska se pre svakog upisa pomeri za jedno mesto. Zato prvi znak bloka završi u najnižem bitu, i broj nula na dnu maske je mesto prvog samoglasnika.</p>
        <p>Na slici je maska nacrtana ispod znakova, sa najnižim bitom <b>levo</b>. Zapisana kao broj, stajala bi obrnuto.</p>`],
      ["Kako se skače", `
        <ul><li>${code("trailing_zeros")} broji nule ispod najniže jedinice: to je prvi samoglasnik sleva.</li>
        <li>${code("leading_zeros")} broji nule iznad najviše: 63 minus to je prvi zdesna.</li>
        <li>${code("front & (front - 1)")} ${concept("brisanje-najnizeg-bita", "briše najnižu jedinicu")}.</li></ul>`],
      ["Zašto je tačno", `
        <p>Leva strana prolazi kroz mesta samoglasnika rastuće, desna opadajuće, i u svakom krugu se obe pomere za po jedno. To su isti parovi kao kod dva pokazivača.</p>
        <p>Jedino mesto za sumnju je kad obe strane stignu u isti blok. Maska koja se tada pravi ima jedinice i na mestima koja je druga strana već zamenila. Ta mesta su iza druge strane, pa čim leva stigne do njih, važi ${code("left >= right")} i petlja staje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki znak se pročita jednom pri pravljenju maske, najviše dvaput u bloku gde se strane sretnu, i još po jedan korak za svaki par. <b>Memorija, O(1)</b>: dva broja od 64 bita i tabela od 256 bajtova.</p>`],
      ["Gde ne pomaže", `
        <p>Kad su skoro svi znakovi samoglasnici, dva pokazivača nemaju šta da preskaču i procesor uvek dobro nagađa. Maska je tada posao viška. To je i izmereno, sa brojkama u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Maska bloka se računa iz ${concept("isecak", "isečka")}, a poslednji blok sme da bude kraći: ${code("min")} skrati kraj, a viši bitovi ostanu nula.</li>
        <li>${code("saturating_sub")} pokriva prazan tekst. Zadatak ga ne daje, ali funkcija ne puca.</li>
        <li>Vidi ${concept("trailing-zeros-i-count-ones", "trailing_zeros")} i ${concept("leading-zeros-i-ilog2", "leading_zeros")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 345, title: "Reverse Vowels of a String", difficulty: "Lako", url: "https://leetcode.com/problems/reverse-vowels-of-a-string/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: obrtanje samo nekih znakova u tekstu se u stvarnim programima ne sreće",
      summary: "Obrni redosled samoglasnika u tekstu, a ostale znakove ostavi na mestu.",
      topics: ["Strings"],
      techniques: ["Auxiliary array", "Bitmask", "In-place modification", "Two pointers"],
      structures: ["Bitmask", "String", "Vec"],
      rust: ["Bit shifts", "String::from_utf8", "const", "fold", "leading_zeros and ilog2", "push and pop", "swap and reverse", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 22 }],
      presets: [
        { label: "Veliko A i razmaci", values: { s: "Auto je u vodi" } },
        { label: "LeetCode 1", values: { s: "IceCreAm" } },
        { label: "LeetCode 2", values: { s: "leetcode" } },
        { label: "Bez samoglasnika", values: { s: "brz, tvrd, crn!" } },
        { label: "Samo na krajevima", values: { s: "a-------------O" } },
        { label: "Samo samoglasnici", values: { s: "aeiouAEIOU" } },
      ],
      parse({ s }) {
        if (!s.length) throw new Error("s: potreban je bar jedan znak.");
        if (!/^[ -~]+$/.test(s)) throw new Error("s: samo ASCII znakovi, dakle bez č, ć, š, ž i đ.");
        if (s.length > MAX_N) throw new Error(`s: za prikaz je dozvoljeno najviše ${MAX_N} znakova.`);
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), from = ["aeiouAEIOUb", "aeXyoU. ", "bcdfghjklmnpqrstvwxyz AO"][r(3)];
        return { s: Array.from({ length: 1 + r(MAX_N) }, () => from[r(from.length)]).join("") };
      },
      /** Nezavisno od scena: ostali znakovi stoje, a samoglasnici se čitaju obrnuto. */
      valid({ s }, ans) {
        const v = (t) => t.replace(/[^aeiou]/gi, ""), rest = (t) => t.replace(/[aeiou]/gi, "*");
        return rest(s) === rest(ans) && v(ans) === [...v(s)].reverse().join("");
      },
    },
    scenes: [task, list, pointers, masks],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["text", "običan tekst"], ["rare", "jedan samoglasnik na 200 znakova"], ["all", "samo samoglasnici"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Običan tekst ima oko trećinu samoglasnika, bez pravila gde su. Pravljenje ulaza se ne meri, a oslobađanje rezultata da, jednako za sva rešenja.",
      verdictTitle: "Izabrano: maske po 64 znaka",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 300000, m = at("text", N), r = at("rare", N), a = at("all", N);
        const names = { vowel_list: "spisak", two_pointers: "dva pokazivača" }, kinds = { text: "običan tekst", rare: "retki", all: "samo samoglasnici" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] < b.masks * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[k])} prema ${t(b.masks)}`)));
        return `<p>Sva tri rešenja su O(n). Maske i dva pokazivača troše O(1) memorije, pa odlučuje merenje: najduži običan tekst, ${num(N)} znakova, maske obrade za ${t(m.masks)}.</p>
        <ul><li><b>Zašto ne spisak:</b> O(n) memorije, i ${x(m.vowel_list, m.masks)} puta sporije (${t(m.vowel_list)}).</li>
        <li><b>Zašto ne dva pokazivača:</b> na istom tekstu ${t(m.two_pointers)}, dakle ${x(m.two_pointers, m.masks)} puta sporije. Kad su samoglasnici retki, razlika je manja: ${t(r.two_pointers)} prema ${t(r.masks)}.</li>
        <li><b>Da nije do broja zamena</b>, vidi se kod dva pokazivača: ${num(N)} samih samoglasnika obrnu za ${t(a.two_pointers)}, a običan tekst, sa oko tri puta manje zamena, za ${t(m.two_pointers)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 5 %."}</li></ul>
        <p>Za svoj program je razuman izbor i dva pokazivača: kraći su, a i oni za ${num(N)} znakova troše oko ${t(m.two_pointers)}.</p>`;
      },
      article: [
        ["Kako se dolazi do sledećeg samoglasnika", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>uslova po znaku</th></tr></thead><tbody>
          <tr><td>spisak</td><td>sve samoglasnike</td><td>dva, po jedan u svakom prolazu</td></tr>
          <tr><td>dva pokazivača</td><td>dva mesta</td><td>jedan ili dva</td></tr>
          <tr><td>maske</td><td>dva mesta i dve maske</td><td>nijedan; uslov se postavlja po paru</td></tr></tbody></table>`],
        ["Ista zamisao drugde", `
          <p>„Prvo označi bez uslova, pa obradi samo označeno“ vredi kad se uslov ne može predvideti, a posao za svaki pogodak je mali. Tako rade brze pretrage znaka u tekstu, čitači CSV i JSON fajlova koji prvo nađu navodnike i zareze, i podela kod nekih sortiranja. Vidi i ${concept("pretraga-bez-grananja", "pretragu bez grananja")}.</p>`],
        ["Koliko vredi tabela", `
          <p>Maska vredi samo ako se pravi bez uslova. U probi pre pisanja stranice je ista maska, ali sa proverom ${code("matches!")} umesto tabele, bila otprilike jednako spora kao dva pokazivača. Provera sa deset poređenja je opet niz uslova.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Spisak mesta</b> umesto spiska slova: zapamti gde su samoglasnici, pa zameni krajnje. Bez uslova može da se napravi isto tako brzo kao maske, ali traži do 4 bajta po znaku.</li>
          <li><b>Za svaki samoglasnik traži par od kraja.</b> O(n²), jer se isti kraj teksta prelazi iznova.</li>
          <li><b>Dva pokazivača bez grananja.</b> Zamena se uvek „uradi“, a pomeranje se računa iz tabele. U probi nije bilo brže od običnog oblika: svaki krug čeka rezultat prethodnog.</li>
          <li><b>Naredbe za više bajtova odjednom</b> (SIMD). Maska bi se pravila još brže, ali kod zavisi od procesora.</li></ul>`],
      ],
    },
  });
})();
