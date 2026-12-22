// Merge Sorted Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 54, STEP = 64, LX = 96, Y1 = 66, Y2 = 186, H = 320;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const sorted = (a) => [...a].sort((x, y) => x - y);
  const list = (a) => code(`[${a.join(", ")}]`);

  // ---------- zajedničko crtanje ----------
  // Broj je predmet { k, v }: k je isti dok se broj seli, pa se vidi kuda ide. Prazno mesto nema k.
  const at = (i) => LX + i * STEP;
  const row = (key, cells, y, state, index = true) => cells.map((c, i) => (c && c.k
    ? mark.cell(c.k, at(i), y, S, S, c.v, { size: 20, sub: index ? i : "", state: state(i, c) })
    : mark.cell(`${key}${i}`, at(i), y, S, S, c ? c.v : "", { size: 20, sub: index ? i : "", state: c && c.old ? "dim" : "ghost" })));
  const name = (key, y, text) => mark.text("name" + key, 20, y + S / 2 + 5, text, { cls: "label", size: 15 });
  const note = (text) => (text ? [mark.text("note", W / 2, H - 16, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const top = (text) => mark.text("top", W - 24, 24, text, { anchor: "end", cls: "label", size: 15 });
  const down = (key, i, y, text = key) => mark.pointer(key, at(i) + S / 2, y - 6, text, { state: "active", down: true });
  const A = (a) => a.map((v, i) => ({ k: "a" + i, v })), B = (b) => b.map((v, i) => ({ k: "b" + i, v }));
  const blank = (n) => Array.from({ length: n }, () => ({ v: 0 }));
  const values = (cells) => cells.map((c) => c.v);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: H, fromLeft: true,
    lead: "Data su dva uređena niza. Prvi, <code>nums1</code>, na kraju ima <b>prazna mesta</b>, tačno onoliko koliko drugi ima brojeva. Spoji ih tako da <code>nums1</code> bude uređen. Ništa se ne vraća.",
    frames({ a, b }) {
      const m = a.length, n = b.length, f = [], all = [...A(a), ...B(b)], out = all.map((c, i) => ({ ...c, i })).sort((x, y) => x.v - y.v || x.i - y.i).map(({ k, v }) => ({ k, v }));
      f.push({ x: [...A(a), ...blank(n)], y: B(b), say: `${code("nums1")} ima ${m + n} ${plural(m + n, "mesto", "mesta", "mesta")}, a brojeva koji se računaju ${m ? `ima ${m}, na početku` : "nema"}. ${n ? `Ostalih ${n} su nule koje nešto znače samo kao prazno mesto.` : "Praznih mesta nema."} ${code("nums2")} ima ${numbers(n)}.` });
      if (a.includes(0) || b.includes(0)) f.push({ x: [...A(a), ...blank(n)], y: B(b), zero: true, say: `Među pravim brojevima takođe ima nula. Prazno mesto se zato ne prepoznaje po vrednosti, nego samo po tome što je iza prvih ${m}.` });
      f.push({ x: out, y: b.map(() => null), done: true, answer: values(out), say: `Posle spajanja su u ${code("nums1")} svi brojevi, od najmanjeg do najvećeg. Boja pokazuje odakle je koji došao. Šta ostane u ${code("nums2")}, nije važno.` });
      return f;
    },
    draw: (f) => [name("a", Y1, "nums1"), name("b", Y2, "nums2"),
      ...row("x", f.x, Y1, (i, c) => (f.zero && c.v === 0 ? "found" : c.k[0] === "a" ? "active" : "compare")),
      ...row("y", f.y, Y2, (i, c) => (f.zero && c.v === 0 ? "found" : "compare")), ...note(f.done ? "sve je u nums1" : "")],
    article: [
      ["Zadatak svojim rečima", `
        <p>Na polici stoje knjige poređane po visini, a desno od njih je slobodan prostor. U ruci je još jedan red knjiga, takođe poređan. Treba ih sve složiti na istu policu, opet po visini. Druge police nema, ili bar ne bi trebalo da zatreba.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3  ->  [1,2,2,3,5,6]
nums1 = [1],           m = 1, nums2 = [],      n = 0  ->  [1]
nums1 = [0],           m = 0, nums2 = [1],     n = 1  ->  [1]</pre>`],
      ["Zašto su dati i m i n", `
        <p>Dužina niza <code>nums1</code> je m + n, a ne m. Iza prvih m mesta stoje nule, samo da bi niz bio dovoljno dugačak. Pošto i pravi brojevi smeju da budu nule, jedini način da se zna gde prestaju je broj m.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>oba niza su uređena od manjeg ka većem, a jednaki brojevi su dozvoljeni;</li>
        <li>m i n su između 0 i 200, a bar jedan nije nula;</li>
        <li>brojevi su između −10<sup>9</sup> i 10<sup>9</sup>, pa staju u <code>i32</code>.</li></ul>
        <p>Na kraju piše i dodatno pitanje: može li u O(m + n)?</p>`],
      ["Gde se greši", `
        <ul><li><b>Spajanje od početka u istom nizu.</b> Prvi upis pregazi broj koji još nije pročitan. To je glavna zamka zadatka.</li>
        <li><b>m = 0.</b> Prvi niz je prazan, pa nijedno čitanje iz njega nije dozvoljeno.</li>
        <li><b>Nov niz umesto izmene.</b> U mnogim jezicima <code>nums1 = …</code> promeni samo lokalnu promenljivu, a pozivalac ne vidi ništa. Mora da se piše u postojeći.</li></ul>`],
      ["Srodni zadaci", `
        <p>Isto ${concept("spajanje-sortiranih-nizova", "spajanje")} se pojavljuje i kod <a href="../leetcode_0021_merge_two_lists/index.html">dve povezane liste</a>. Tamo problema sa mestom nema, jer se čvorovi samo prevezuju. U zadatku <a href="../leetcode_0004_median/index.html">Median of Two Sorted Arrays</a> se spaja samo u mislima, do sredine.</p>`],
    ],
  };

  // ---------- 1. sortiraj ----------
  const sort = {
    id: "sortiraj", tab: "1. Dopiši i sortiraj", name: "Dopiši i sortiraj", file: "append_and_sort", title: "Dopiši drugi niz, pa sortiraj sve", height: H, fromLeft: true,
    time: "O((m + n) log(m + n))", space: "O(1)",
    lead: "Brojevi iz <code>nums2</code> se prepišu na prazna mesta, a red napravi gotovo sortiranje iz biblioteke.",
    pro: "Dva reda koda, i gotovo da nema mesta za grešku", con: "Zanemaruje da su oba dela već uređena",
    why: [["Prednost", "Na sasvim kratkim nizovima je to sasvim dobro rešenje."], ["Mana", "Plaća uređivanje nečega što je skoro uređeno."]],
    frames({ a, b }) {
      const m = a.length, n = b.length, x = [...A(a), ...B(b)], f = [];
      f.push({ x: [...A(a), ...blank(n)], y: B(b), hl: ["let (m, n) = (m as usize, n as usize);"], say: `Na praznim mestima, od ${m} nadalje, može da se piše slobodno: tamo nema ničeg što bi se izgubilo.` });
      f.push({ x, y: b.map((v) => ({ v, old: true })), hl: ["nums1[m..].copy_from_slice(&nums2[..n]);"], say: n ? `${numbers(n)} ${plural(n, "je prepisan", "su prepisana", "je prepisano")} odjednom. Brojevi u ${code("nums2")} su i dalje tu, ali više ne trebaju.` : `Drugi niz je prazan, pa se ne prepisuje ništa.` });
      if (m && n) f.push({ x, y: b.map((v) => ({ v, old: true })), cut: m, hl: ["nums1[m..].copy_from_slice(&nums2[..n]);"], say: `Niz je sada sastavljen od <b>dva uređena dela</b>. ${a.at(-1) <= b[0] ? "Ovde su slučajno i zajedno već u redu." : `Jedini prekid je između ${a.at(-1)} i ${b[0]}.`} Sortiranje to ne zna, nego kreće kao da je sve ispremeštano.` });
      const out = x.map((c, i) => ({ ...c, i })).sort((p, q) => p.v - q.v || p.i - q.i).map(({ k, v }) => ({ k, v }));
      f.push({ x: out, y: b.map((v) => ({ v, old: true })), done: true, answer: values(out), hl: ["nums1.sort_unstable();"], say: `Biblioteka je uredila ceo niz: ${list(values(out))}.` });
      return f;
    },
    draw: (f) => [name("a", Y1, "nums1"), name("b", Y2, "nums2"), ...(f.cut ? [down("m", f.cut, Y1)] : []),
      ...row("x", f.x, Y1, (i, c) => (f.done ? "found" : c.k[0] === "a" ? "active" : "compare")), ...row("y", f.y, Y2, () => "compare"), ...note(f.cut ? "dva uređena dela" : "")],
    article: [
      ["Ideja", `
        <p>Mesta ima dovoljno, pa se sve stavi na gomilu i uredi. Tačnost je očigledna: posle sortiranja su u nizu svi brojevi, po redu.</p>`],
      ["Šta se time gubi", `
        <p>Oba niza su već uređena, a to je najvredniji podatak u zadatku. Spajanje ga koristi i za svaki broj uradi jedno poređenje. Sortiranje ga ne dobija, pa poredi svaki broj više puta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O((m + n) log(m + n)).</b> Za najviše 400 brojeva je logaritam oko 9, dakle nekoliko hiljada poređenja umesto nekoliko stotina.</p>
        <p><b>Dodatna memorija, O(1).</b> <code>sort_unstable</code> radi u samom nizu.</p>`],
      ["Ako baš sortiranje, koje", `
        <p>U Rustu postoje dva. <code>sort_unstable</code> ne traži dodatnu memoriju. Obično <code>sort</code> čuva redosled jednakih, i u današnjoj verziji biblioteke prepoznaje delove koji su već uređeni, pa ih samo spaja. Za to koristi pomoćnu memoriju, dakle iznutra radi nešto slično rešenju sa kopijom. O oba piše na stranici ${concept("sortiranje", "Sortiranje")}.</p>`],
      ["Detalji u Rustu", `
        <p>${concept("copy-from-slice", "copy_from_slice")} traži da oba isečka budu iste dužine, inače prekida program. Iza m ima tačno n mesta, pa je uslov ispunjen.</p>
        <p>Tip parametra je <code>&amp;mut Vec&lt;i32&gt;</code>, jer ga tako zadaje LeetCode. Dovoljno bi bilo <code>&amp;mut [i32]</code>, pošto se dužina ne menja.</p>`],
    ],
  };

  // ---------- 2. umetanje ----------
  const insert = {
    id: "umetanje", tab: "2. Umetanje", name: "Umetanje", file: "insert_each", title: "Umetni jedan po jedan broj", height: H, fromLeft: true,
    time: "O(m · n)", space: "O(1)",
    lead: "Za svaki broj iz <code>nums2</code> nađi polovljenjem njegovo mesto, pomeri sve iza njega za jedno udesno i upiši ga.",
    pro: "Malo poređenja, i ne gleda deo niza koji ostaje na mestu", con: "Isti brojevi se pomeraju iznova, za svaki umetnut broj",
    why: [["Prednost", "Korisno kad brojevi stižu jedan po jedan, a ne svi odjednom."], ["Mana", "Mesto se nađe brzo, ali se oslobađa sporo."]],
    frames({ a, b }) {
      const m = a.length, n = b.length, f = [];
      let x = [...A(a), ...blank(n)], filled = m, moves = 0;
      const y = B(b), snap = (o) => f.push({ x: [...x], y: [...y], filled, moves, ...o });
      snap({ hl: ["let mut filled = m as usize;"], say: `Popunjeno je ${m} mesta. Taj deo je uređen, i ostaće uređen posle svakog umetanja.` });
      for (let j = 0; j < n; j++) {
        const v = b[j], to = x.slice(0, filled).filter((c) => c.v <= v).length, shift = filled - to;
        snap({ j, to, hl: ["let at = nums1[..filled].partition_point(|&y| y <= x);"], text: `${v} ide na mesto ${to}`, say: `${j ? "" : "Mesto se traži polovljenjem popunjenog dela. "}${to === filled ? `Ništa nije veće od ${v}, pa ide na kraj.` : `Prvi broj veći od ${v} je ${x[to].v}, na mestu ${to}. Tu treba da dođe ${v}.`}` });
        if (shift) {
          const next = [...x];
          for (let i = filled; i > to; i--) next[i] = x[i - 1];
          next[to] = { v: x[to].v, old: true };
          x = next; moves += shift;
          snap({ j, to, moved: [to + 1, filled], hl: ["nums1.copy_within(at..filled, at + 1);"], text: `pomereno: ${numbers(shift)}`, say: `${numbers(shift)} ${plural(shift, "ide", "idu", "ide")} za jedno mesto udesno. ${j === 0 ? "Ovo je skupi deo: broj pomeranja zavisi od toga koliko je brojeva veće." : `Ukupno je do sada ${moves} pomeranja.`}` });
        }
        x = [...x]; x[to] = y[j]; y[j] = { v, old: true }; filled++;
        snap({ to, put: to, hl: ["nums1[at] = x;"], say: `${v} je upisan na mesto ${to}. Popunjeno je ${filled} mesta, i sve je u redu.` });
      }
      snap({ done: true, answer: values(x), hl: ["for &x in nums2.iter() {"], say: `${n ? `Drugi niz je potrošen. Bilo je ${moves} ${plural(moves, "pomeranje", "pomeranja", "pomeranja")} za ${numbers(n)}.` : "Drugi niz je prazan, pa se petlja ne izvrši nijednom."}` });
      return f;
    },
    draw: (f) => [top(`pomeranja: ${f.moves}`), name("a", Y1, "nums1"), name("b", Y2, "nums2"), ...(f.to != null && !f.done ? [down("at", f.to, Y1)] : []),
      ...row("x", f.x, Y1, (i) => (f.done ? "found" : i === f.put ? "found" : f.moved && i >= f.moved[0] && i <= f.moved[1] ? "compare" : "idle")),
      ...row("y", f.y, Y2, (i) => (i === f.j ? "active" : "idle")), ...note(f.text)],
    article: [
      ["Ideja", `
        <p>Tako se karte slažu u ruci: uzmeš jednu, nađeš gde joj je mesto, razmakneš ostale i ubaciš je. Deo koji je već u ruci je stalno uređen.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka je popunjeni deo uređen. Broj se stavi iza svih koji nisu veći od njega, a ispred prvog većeg. Pomeranjem se redosled ostalih ne menja. Zato je i posle koraka sve uređeno.</p>`],
      ["Gde se troši vreme", `
        <p>Mesto se nađe u O(log m) koraka. Ali da bi se oslobodilo, pomera se sve što je veće. Ako su svi brojevi iz drugog niza manji od svih iz prvog, svako umetanje pomeri svih m brojeva. Za m = n = 200 to je 40.000 pomeranja, a rezultat ima samo 400 brojeva.</p>
        <p>Svaki od njih bi mogao da se pomeri <b>jednom</b>, odmah na konačno mesto. Tačno to radi četvrto rešenje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Traženje mesta je zanemarljivo prema pomeranju. Samo pomeranje je brzo, jer je to prepisivanje jednog bloka memorije, ali ga ima previše.</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Zamke", `
        <ul><li><b>Smer prepisivanja.</b> Da se pomera ručno, sleva nadesno, prvi broj bi se razlio preko svih ostalih. ${concept("copy-within", "copy_within")} sam pazi na preklapanje.</li>
        <li><b>Jednaki brojevi.</b> Uslov <code>y &lt;= x</code> stavlja nov broj iza jednakih, pa se oni ne pomeraju bez potrebe.</li></ul>`],
      ["Detalji u Rustu", `
        <p>${concept("partition-point", "partition_point")} vraća broj elemenata za koje uslov važi, a to je baš mesto za umetanje. Nema posebnog slučaja ni za početak ni za kraj.</p>
        <p>Dužina drugog niza se vidi iz samog niza, pa se četvrti parametar ne koristi. Donja crta u imenu <code>_n</code> kaže prevodiocu da je to namerno.</p>`],
    ],
  };

  // ---------- 3. kopija ----------
  const copy = {
    id: "kopija", tab: "3. Kopija prvog", name: "Kopija prvog niza", file: "copy_first", title: "Skloni prvi niz, pa spajaj od početka", height: 420, fromLeft: true,
    time: "O(m + n)", space: "O(m)",
    lead: "Prvih m brojeva se prepiše u pomoćni niz. Onda je ceo <code>nums1</code> slobodan, pa se u njega redom upisuje manji od dva početka.",
    pro: "Uobičajeno spajanje, bez razmišljanja o tome šta se pregazi", con: "Traži dodatnih m mesta i još jedan prolaz da se ona popune",
    why: [["Prednost", "Isti kod radi i kad je rezultat potpuno drugi niz."], ["Zamka", "Kad se jedan niz potroši, njegov početak više ne sme da se čita."]],
    frames({ a, b }) {
      const m = a.length, n = b.length, f = [];
      let x = [...A(a), ...blank(n)], i = 0, j = 0;
      const first = a.map(() => null), y = B(b), snap = (o) => f.push({ x: [...x], first: [...first], y: [...y], i, j, ...o });
      snap({ hl: ["let first = nums1[..m as usize].to_vec();"], say: `Kad bi se spajalo odmah, od početka, upis na mesto 0 bi pregazio ${m ? `broj ${a[0]}` : "prvi broj"}, a on možda još nije raspoređen. Zato se prvi niz prvo skloni.` });
      for (let t = 0; t < m; t++) { first[t] = { k: "a" + t, v: a[t] }; x[t] = { v: a[t], old: true }; }
      snap({ hl: ["let first = nums1[..m as usize].to_vec();"], say: `${m ? `${numbers(m)} ${plural(m, "je prepisan", "su prepisana", "je prepisano")} u ${code("first")}.` : `Prvi niz je prazan, pa je i ${code("first")} prazan.`} Sada je u ${code("nums1")} svako mesto slobodno, jer sve što tamo piše postoji i drugde.` });
      for (let p = 0; p < m + n; p++) {
        const fromA = i < m && (j === n || a[i] <= b[j]), both = i < m && j < n;
        const text = both ? `${a[i]} ${fromA ? "≤" : ">"} ${b[j]}` : fromA ? "drugi niz je potrošen" : "prvi niz je potrošen";
        const v = fromA ? a[i] : b[j], say = both ? `${p ? "" : "Porede se dva početka, jer najmanji od svih mora da bude jedan od njih. "}${fromA ? `${a[i]} nije veće od ${b[j]}, pa se uzima iz prvog.` : `${b[j]} je manje od ${a[i]}, pa se uzima iz drugog.`}` : `U ${fromA ? "drugom" : "prvom"} nizu nema više ničeg, pa ${v} ide bez poređenja.`;
        if (fromA) { x[p] = first[i]; first[i] = { v: a[i], old: true }; i++; } else { x[p] = y[j]; y[j] = { v: b[j], old: true }; j++; }
        snap({ p, text, hl: [fromA ? "*place = first[i];" : "*place = nums2[j];"], say });
      }
      snap({ done: true, answer: values(x), hl: ["for place in nums1.iter_mut() {"], say: `Popunjeno je svih ${m + n} mesta. Pomoćni niz je imao ${numbers(m)}, i sada se oslobađa.` });
      return f;
    },
    draw(f) {
      const YF = 190, YB = 304, m = f.first.length, n = f.y.length;
      const out = [name("a", Y1, "nums1"), name("f", YF, "first"), name("b", YB, "nums2"),
        ...row("x", f.x, Y1, (i) => (f.done ? "found" : f.p == null ? "idle" : i === f.p ? "active" : "seen")),
        ...row("f", f.first, YF, () => "idle", false), ...row("y", f.y, YB, () => "idle", false)];
      if (f.p != null) out.push(down("place", f.p, Y1));
      if (!f.done && f.p != null) { if (f.i < m) out.push(down("i", f.i, YF + 4)); if (f.j < n) out.push(down("j", f.j, YB + 4)); }
      return [...out, ...(f.text ? [mark.text("note", W / 2, 402, f.text, { anchor: "middle", cls: "strong", size: 18 })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Uobičajeno ${concept("spajanje-sortiranih-nizova", "spajanje")} uvek poredi samo dva broja: prve neraspoređene iz svakog niza. Najmanji od svih preostalih je sigurno jedan od njih, jer sve ostalo stoji iza nečega što nije veće.</p>
        <p>Jedini problem je gde upisivati. Rešenje je najprostije moguće: prvi niz se skloni u stranu.</p>`],
      ["Zašto kopija mora da postoji", `
        <p>Zamisli <code>[4, 5, _, _]</code> i <code>[1, 2]</code>. Prvi upis stavlja 1 na mesto 0, gde stoji 4. Pošto 4 još nije nigde prepisano, zauvek je izgubljeno. Kad se spaja od početka, mesto upisa ume da stigne ispred mesta čitanja.</p>`],
      ["Zašto se kopira samo jedan niz", `
        <p>Drugi niz niko ne prepisuje, pa on može da se čita direktno. Dovoljno je skloniti m brojeva, a ne m + n. Ako je prvi niz vrlo kratak, i kopija je kratka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Svaki upis je jedno poređenje ili nijedno. Uz to ide i prepisivanje m brojeva na početku.</p>
        <p><b>Dodatna memorija, O(m).</b> Najviše 200 brojeva, što je malo. Ali svako zauzimanje memorije ima cenu, i na kratkim nizovima se ona vidi.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled provera.</b> Prvo se pita da li u prvom nizu još ima brojeva, pa da li je drugi potrošen, i tek onda se porede. Operatori <code>&amp;&amp;</code> i <code>||</code> staju čim je ishod poznat, pa se indeks van niza nikad ne pročita.</li>
        <li><b>Zaboravljen ostatak.</b> Ovde petlja ide po mestima, a ne dok oba niza traju, pa ostatak ne može da se zaboravi.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>nums1.iter_mut()</code> daje jedno po jedno mesto u koje sme da se upiše. Dok ta petlja traje, <code>nums1</code> ne može da se čita na drugi način. I da neko zaboravi kopiju, Rust ne bi dozvolio da se iz njega čita i u njega piše istovremeno.</p>
        <p><code>to_vec</code> pravi nov <code>Vec</code> od isečka. Više o tome šta se tada kopira piše na stranici ${concept("clone", "clone")}.</p>`],
    ],
  };

  // ---------- 4. od kraja ----------
  const end = {
    id: "od_kraja", tab: "4. Od kraja", name: "Od kraja", file: "from_end", title: "Piši od kraja, gde je prazno", height: H, fromLeft: true, best: true, technique: ["Merging sorted arrays", "Two pointers"],
    time: "O(m + n)", space: "O(1)",
    lead: "Prazna mesta su na <b>kraju</b>, pa neka se odatle i piše. Uvek se upisuje najveći od neraspoređenih, a mesto upisa nikad ne stigne do nepročitanog broja.",
    pro: "Jedan prolaz, bez dodatne memorije; staje čim se drugi niz potroši", con: "Ide unazad, pa granice treba pažljivo napisati",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, a svaki broj se pomeri najviše jednom."], ["Ključ", "Neraspoređenih je i + j + 1, a prazno mesto je odmah iza njih."]],
    frames({ a, b }) {
      const m = a.length, n = b.length, f = [];
      let x = [...A(a), ...blank(n)], i = m, writes = 0;
      const y = B(b), settled = new Set(), snap = (o) => f.push({ x: [...x], y: [...y], i, settled: new Set(settled), writes, ...o });
      snap({ hl: ["let mut i = m as usize;"], say: `Uređeni nizovi imaju najveće brojeve na kraju, a tamo su i prazna mesta. Zato se ide zdesna nalevo. U ${code("nums1")} je neraspoređeno ${numbers(m)}.` });
      for (let j = n - 1; j >= 0; j--) {
        const v = b[j];
        snap({ j, p: i + j, hl: ["let x = nums2[j];"], say: j === n - 1 ? `Uzima se najveći iz drugog niza, ${v}. Pre nego što se upiše, mora da se proveri da li u prvom ima većih.` : `Sledeći iz drugog niza je ${v}.` });
        while (i > 0 && x[i - 1].v > v) {
          const from = i - 1, to = i + j, c = x[from];
          x = [...x]; x[to] = c; x[from] = { v: c.v, old: true }; settled.add(to); writes++; i--;
          snap({ j, p: to, put: to, text: `${c.v} > ${v}`, hl: ["nums1[i + j] = nums1[i - 1];"], say: `${c.v} je veće od ${v}, pa dolazi iza njega: sa mesta ${from} prelazi na mesto ${to}.${writes === 1 ? " Na starom mestu je ostala kopija, ali ona više ništa ne znači, i sme da se pregazi." : ""}` });
        }
        const to = i + j, why = i ? `${x[i - 1].v} ≤ ${v}` : "prvi niz je potrošen";
        x = [...x]; x[to] = y[j]; y[j] = { v, old: true }; settled.add(to); writes++;
        snap({ p: to, put: to, text: why, hl: ["nums1[i + j] = x;"], say: `${i ? `${x[i - 1].v} nije veće od ${v}` : "U prvom nizu nema više neraspoređenih"}, pa je ${v} najveći od preostalih i ide na mesto ${to}.` });
      }
      snap({ done: true, answer: values(x), hl: ["for j in (0..n as usize).rev() {"], say: !n ? "Drugi niz je prazan, pa nema šta da se radi." : i ? `Drugi niz je potrošen. ${i === 1 ? `Broj ${x[0].v} nije ni pomeren, jer je već na svom mestu` : `Prvih ${i} nije ni pomereno, jer su već na svom mestu`}. Upisa je bilo ${writes}.` : `Svi su raspoređeni, uz ${writes} ${plural(writes, "upis", "upisa", "upisa")} i bez dodatnog niza.` });
      return f;
    },
    draw: (f) => [top(`upisa: ${f.writes}`), name("a", Y1, "nums1"), name("b", Y2, "nums2"), ...(f.p != null && !f.done ? [down("ij", f.p, Y1, "i + j")] : []),
      ...row("x", f.x, Y1, (i) => (f.done ? "found" : f.put === i ? "active" : f.settled.has(i) ? "found" : i === f.i - 1 ? "compare" : "idle")),
      ...row("y", f.y, Y2, (i) => (i === f.j ? "compare" : "idle")), ...note(f.text)],
    article: [
      ["Ideja", `
        <p>Spajanje može da ide i od najvećeg ka najmanjem. Tada se upisuje s desna, a baš tamo su prazna mesta. Kopija više nije potrebna.</p>
        <p>Za svaki broj iz drugog niza, od najvećeg, prvo se udesno prebace svi veći iz prvog, pa se on upiše ispred njih.</p>`],
      ["Zašto se ništa ne pregazi", `
        <p>Neka je u prvom nizu neraspoređeno i brojeva, na mestima od 0 do i − 1. U drugom ih je j + 1. Upisuje se na mesto i + j.</p>
        <p>Pošto j nije manje od nule, i + j je najmanje i, dakle <b>iza</b> svih nepročitanih. Mesto upisa može da stigne mesto čitanja tek kad drugi niz ostane bez brojeva, a tada se i staje.</p>
        <p>Isto važi bez računa: praznih mesta je uvek tačno onoliko koliko je brojeva ostalo u drugom nizu.</p>`],
      ["Zašto sme da se stane ranije", `
        <p>Kad se drugi niz potroši, u prvom možda ima neraspoređenih. Oni su uređeni, manji su ili jednaki svemu što je upisano, i stoje na mestima od 0 do i − 1, baš gde i treba. Ne treba ih ni pogledati.</p>
        <p>Obrnut slučaj nije besplatan: ako se prvo potroši prvi niz, ostatak drugog mora da se prepiše. Ovde za to ne treba poseban deo. Uslov <code>i &gt; 0</code> tada odmah otpadne, i petlja <code>for</code> samo upisuje.</p>`],
      ["Zamke", `
        <ul><li><b><code>i</code> je broj neraspoređenih, a ne mesto.</b> Poslednji od njih je na <code>i − 1</code>. Tako nula znači „nema ih“, i nije potreban broj manji od nule, koji <code>usize</code> ne može da čuva.</li>
        <li><b>Prvo <code>i &gt; 0</code>, pa poređenje.</b> Obrnutim redom bi se za i = 0 računalo 0 − 1, i program bi pao.</li>
        <li><b>Petlja po prvom umesto po drugom nizu.</b> Ako se staje kad se potroši prvi, ostatak drugog se izgubi.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Unutrašnja petlja izgleda kao da množi posao, ali <code>i</code> samo opada. Ona se ukupno izvrši najviše m puta, za sve brojeve iz drugog niza zajedno. Za m = n = 200 to je najviše 400 upisa.</p>
        <p><b>Dodatna memorija, O(1).</b></p>`],
      ["Veza sa umetanjem", `
        <p>Ovo je umetanje iz drugog rešenja, popravljeno na jednom mestu. Tamo se veći brojevi pomeraju za jedno mesto, i to iznova za svaki umetnut. Ovde se odmah pomere za onoliko mesta koliko će ih ukupno biti potrebno, dakle za j + 1. Zato se svaki pomeri samo jednom.</p>`],
      ["Detalji u Rustu", `
        <p><code>(0..n as usize).rev()</code> ide od n − 1 do 0 i staje sam. Ručno smanjivanje brojača tipa <code>usize</code> bi na kraju pokušalo da ode ispod nule. O tome piše na stranici ${concept("rev", "rev")}.</p>
        <p><code>nums1[i + j] = nums1[i - 1]</code> je dozvoljeno, iako je sa obe strane isti niz: broj se prvo pročita i kopira, pa se tek onda upiše. Sa vrednostima koje se ne kopiraju, kao <code>String</code>, trebalo bi ${concept("mem-swap", "zameniti")} dva mesta.</p>`],
    ],
  };

  LC.start({
    number: 88, title: "Merge Sorted Array", difficulty: "Lako", url: "https://leetcode.com/problems/merge-sorted-array/",
    meta: {
      date: "2026-12-13",
      card: "spajanje-uredjenih",
      summary: "Spoji dva uređena niza u prvi, koji na kraju ima dovoljno praznih mesta",
      topics: ["Array"],
      techniques: ["Binary search", "Two pointers", "In-place modification", "Sorting", "Merging sorted arrays"],
      structures: ["Vec"],
      rust: ["copy_from_slice", "copy_within", "Slice", "partition_point", "rev"],
    },
    input: {
      fields: [{ id: "a", label: "nums1 (prvih m)", size: 14 }, { id: "b", label: "nums2", size: 14 }],
      presets: [
        { label: "Manji su u drugom", values: { a: "1, 4, 6, 8", b: "2, 3, 9" } },
        { label: "LeetCode 1", values: { a: "1, 2, 3", b: "2, 5, 6" } },
        { label: "LeetCode 2: prazan drugi", values: { a: "1", b: "" } },
        { label: "LeetCode 3: prazan prvi", values: { a: "", b: "1" } },
        { label: "Svi iz drugog su manji", values: { a: "6, 7, 8, 9", b: "1, 2, 3" } },
        { label: "Nule su i pravi brojevi", values: { a: "-2, 0, 0", b: "-1, 0, 3" } },
      ],
      parse(v) {
        const read = (t, name) => {
          const list = t.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^-?\d+$/.test(s)) throw new Error(`${name}: „${s}“ nije ceo broj.`); if (Math.abs(+s) > 999) throw new Error(`${name}: za prikaz treba broj između −999 i 999.`); return +s || 0; });
          if (list.some((x, i) => i && x < list[i - 1])) throw new Error(`${name}: brojevi moraju da budu uređeni.`);
          return list;
        };
        const a = read(v.a, "nums1"), b = read(v.b, "nums2");
        if (!a.length && !b.length) throw new Error("Bar jedan niz mora da ima brojeva.");
        if (a.length + b.length > 10) throw new Error("Za prikaz može najviše 10 brojeva ukupno.");
        return { a, b };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), make = (n) => sorted(Array.from({ length: n }, () => r(16) - 5));
        const m = r(6), n = m ? r(6) : 1 + r(5);
        return { a: make(m), b: make(n) };
      },
      valid: ({ a, b }, ans) => String(ans) === String(sorted([...a, ...b])),
    },
    scenes: [task, sort, insert, copy, end],
    compare: {
      nLabel: "dužina prvog niza (m)",
      race: [10, 100, 200, 1000, 10000],
      layouts: [["mixed", "iste dužine, izmešani"], ["apart", "svi iz drugog su manji"], ["short", "drugi deset puta kraći"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj par nizova, inače bi procesor ishode poređenja naučio napamet. Pravljenje nizova se ne meri. Zadatak dozvoljava najviše 200 brojeva po nizu; veći ulazi pokazuju kako vreme raste.",
      verdictTitle: "Izabrano: od kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const time = (v) => (v < 1e3 ? `${round(v)} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`), x = (p, q) => num(Math.round((p / q) * 10) / 10);
        const t = at("mixed", 200), ap = at("apart", 200), big = at("apart", 10000);
        const names = { append_and_sort: "sortiranje", insert_each: "umetanje", copy_first: "kopija" }, where = { mixed: "izmešani", apart: "svi iz drugog manji", short: "kratak drugi" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.flatMap((r) => Object.keys(names).filter((k) => r.from_end > r[k] * 1.05).map((k) => `${where[l]}, m = ${num(r.n)}: ${names[k]} ${time(r[k])} prema ${time(r.from_end)}`)));
        return `<p>Jedan prolaz, bez dodatne memorije, i svaki broj se pomeri najviše jednom. Za dva izmešana niza od po 200 brojeva, najviše koliko zadatak dozvoljava, traje ${time(t.from_end)}.</p>
        <ul><li><b>Zašto ne kopija prvog niza:</b> ista složenost po vremenu, ali traži dodatnu memoriju i traje ${time(t.copy_first)}, dakle ${x(t.copy_first, t.from_end)} puta toliko. Kad su svi iz drugog manji, odnos je ${x(ap.copy_first, ap.from_end)}.</li>
        <li><b>Zašto ne sortiranje:</b> gora složenost, a traje ${time(t.append_and_sort)}, ${x(t.append_and_sort, t.from_end)} puta duže. Za sasvim kratke nizove je i dalje sasvim upotrebljivo.</li>
        <li><b>Zašto ne umetanje:</b> za 200 brojeva ${time(t.insert_each)}, a kad su svi iz drugog manji, za 10.000 brojeva ${time(big.insert_each)} prema ${time(big.from_end)}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Od četvrtog ka prvom", `
          <p>Sva rešenja se razlikuju po tome koliko koriste ono što je dato:</p>
          <table><thead><tr><th>Rešenje</th><th>Koristi uređenost prvog</th><th>Koristi uređenost drugog</th><th>Koristi prazna mesta</th></tr></thead><tbody>
          <tr><td>Dopiši i sortiraj</td><td>ne</td><td>ne</td><td>da, kao prostor</td></tr>
          <tr><td>Umetanje</td><td>da</td><td>ne</td><td>da, jedno po jedno</td></tr>
          <tr><td>Kopija prvog</td><td>da</td><td>da</td><td>ne</td></tr>
          <tr><td>Od kraja</td><td>da</td><td>da</td><td>da</td></tr></tbody></table>
          <p>Umetanje bi radilo isto i da drugi niz nije uređen. To je znak da neki dati podatak nije iskorišćen, i da verovatno postoji bolji način.</p>`],
        ["Zašto raspored menja vreme, a ne složenost", `
          <p>Kad su nizovi izmešani, pri svakom poređenju je neizvesno koji je broj veći. Procesor ishod pogađa unapred, i kad promaši, gubi petnaestak taktova. Kad su svi brojevi drugog niza manji, ishod je stalno isti i promašaja gotovo da nema. Broj koraka je isti, a vreme nekoliko puta manje.</p>
          <p>Umetanje se ponaša obrnuto. Baš kad su svi iz drugog manji, svako umetanje pomera ceo prvi niz.</p>`],
        ["Zašto kraj, a ne početak", `
          <p>Opšta pouka: kad se u istom nizu i čita i piše, smer treba izabrati tako da upis <b>beži</b> od čitanja. Ako se niz skraćuje, kao u zadatku <a href="../leetcode_0026_remove_duplicates/index.html">Remove Duplicates from Sorted Array</a>, piše se od početka. Ako se produžava, piše se od kraja. Više primera je na stranici ${concept("citanje-i-pisanje", "Čitanje i pisanje")}.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Mesta ima na kraju istog niza:</b> od kraja.</li>
          <li><b>Rezultat je ionako nov niz:</b> obično spajanje od početka. Kopija tada ne treba, jer nema šta da se pregazi.</li>
          <li><b>U velik uređen niz se dodaje nekoliko brojeva, jednom:</b> sve sem sortiranja je u redu.</li>
          <li><b>Piše se skripta, a nizovi su kratki:</b> dopiši i sortiraj. Najkraće je i najteže je pogrešiti.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Od kraja, bez grananja.</b> U jednoj petlji se upisuje veći od dva poslednja, a brojači se smanjuju za ishod poređenja pretvoren u 0 ili 1. U probi je to bilo oko 1,4 puta brže na izmešanim nizovima iste dužine, a oko 1,7 do 2 puta sporije kad je jedan niz mnogo kraći ili kad se vrednosti ne prepliću. Isti trik je objašnjen na stranici ${concept("pretraga-bez-grananja", "Pretraga bez grananja")}.</li>
          <li><b>Pomeri prvi niz na kraj, pa spajaj od početka.</b> Posle pomeranja je prazno na početku, i upis opet ne stiže čitanje. Tačno je, ali svaki broj iz prvog niza se pomera dvaput.</li>
          <li><b>Zamene između dva niza.</b> Manji se uzme u prvi, a veći ubaci u drugi i tamo vrati na mesto. Korisno kad praznih mesta nema, a ovde ih ima.</li>
          <li><b>Heš mapa, hip i slično.</b> Dva uređena niza imaju samo dva kandidata za sledeći broj, pa nikakva struktura nije potrebna.</li></ul>`],
      ],
    },
  });
})();
