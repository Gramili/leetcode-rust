// Sort Colors: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 46, P = 54, H = 330, Y = 120;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const COLOR = ["compare", "idle", "active"], NAME = ["crvena", "bela", "plava"];
  const count = (a, v) => a.filter((x) => x === v).length;
  const sorted = (a) => [0, 1, 2].flatMap((v) => Array(count(a, v)).fill(v));

  // ---------- zajedničko crtanje ----------
  const X = (i, n) => C - (n * P - (P - S)) / 2 + i * P;
  /** Red brojeva; boja polja je boja broja. items: { key, v, state }. */
  const cells = (items, n, y = Y) => items.map(({ key, v, state }, i) => mark.cell(key, X(i, n), y, S, S, v === null ? "" : v, { state: state ?? (v === null ? "ghost" : COLOR[v]), sub: i }));
  const point = (key, i, n, t, o = {}) => mark.pointer(key, X(i, n) + S / 2, o.down ? Y - 8 : Y + S + 24 + (o.low ? 44 : 0), t, o);
  /** Crta ispod dela niza [from, to) sa natpisom. */
  function span(key, from, to, n, t, y) {
    if (from >= to) return [];
    const a = X(from, n) + 2, b = X(to - 1, n) + S - 2;
    return [mark.link(key, a, y, b, y), mark.text(key, (a + b) / 2, y + 18, t, { anchor: "middle", cls: "label", size: 13 })];
  }
  const line = (t, y = H - 14) => mark.text("line", C, y, t, { anchor: "middle", cls: "label", size: 14 });
  const legend = line("0 crvena, 1 bela, 2 plava");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Uredi tri boje u istom nizu", height: H,
    lead: "Niz sadrži samo brojeve 0, 1 i 2, koji znače crvenu, belu i plavu. Poređaj ih tako da iste boje stoje zajedno, i to baš tim redom. Bez ugrađenog sortiranja.",
    frames({ a }) {
      const ids = a.map((v, i) => ({ key: "i" + i, v })), order = [0, 1, 2].flatMap((v) => ids.filter((x) => x.v === v)), zeros = count(a, 0), ones = count(a, 1), n = a.length;
      return [
        { row: ids, say: `Niz od ${n} ${plural(n, "broja", "broja", "brojeva")}. Vrednosti su samo 0, 1 i 2, i to je ključni podatak: opšte sortiranje ga ne bi iskoristilo.` },
        { row: ids, counts: true, say: `U nizu ${plural(zeros, "je", "su", "je")} ${zeros} × 0, ${ones} × 1 i ${n - zeros - ones} × 2. Iz ta tri broja se već zna kako izgleda rezultat: granice su na mestima ${zeros} i ${zeros + ones}.` },
        { row: order, parts: [zeros, zeros + ones], answer: JSON.stringify(sorted(a)), say: `Uređen niz: prvo crvene, pa bele, pa plave. Menja se <b>isti niz</b>, funkcija ne vraća ništa.${zeros && ones && zeros + ones < n ? "" : " Neke boje ovde nema, i to je dozvoljeno."}` },
      ];
    },
    draw: (f, { a }) => [...cells(f.row, a.length), ...(f.parts ? [...span("z", 0, f.parts[0], a.length, "nule", 206), ...span("o", f.parts[0], f.parts[1], a.length, "jedinice", 206), ...span("t", f.parts[1], a.length, a.length, "dvojke", 206)] : []), legend],
    article: [
      ["Šta se traži", `
        <p>Uredi niz u mestu, tako da prvo budu sve nule, pa jedinice, pa dvojke. LeetCode primeri:</p>
        <pre>[2, 0, 2, 1, 1, 0]  ->  [0, 0, 1, 1, 2, 2]
[2, 0, 1]           ->  [0, 1, 2]</pre>
        <p>Zadatak uz to postavlja izazov: može li u jednom prolazu i uz stalnu memoriju?</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 300 brojeva.</li>
        <li>Svaki je 0, 1 ili 2. Neka boja sme i da izostane.</li>
        <li>Ugrađeno sortiranje je zabranjeno. U Rustu bi ${code("nums.sort_unstable()")} bio ceo odgovor.</li></ul>`],
      ["Zašto ne treba opšte sortiranje", `
        <p>${concept("sortiranje", "Sortiranje")} poređenjem ne može brže od n log n, jer mora da razlikuje sve moguće redoslede. Ovde su moguće vrednosti samo tri, pa o broju ne treba saznati „gde stoji prema ostalima“, nego samo „koji je“. Zato je dovoljno O(n).</p>`],
      ["Gde se greši", `
        <ul><li><b>Zamena sa desnim krajem.</b> Broj koji stigne sa kraja još nije pogledan. Ako se odmah krene dalje, može da ostane na pogrešnom mestu. Početni primer je napravljen da to pokaže.</li>
        <li><b>Broj je samo broj.</b> Da su u nizu predmeti sa još nekim podacima, prebrojavanje pa ispisivanje bi ih uništilo. Ovde su vrednosti ceo sadržaj.</li>
        <li><b>Boja koja nedostaje.</b> Granice tada padnu na isto mesto, i kod to mora da preživi.</li></ul>`],
    ],
  };

  // ---------- 1. zamena suseda ----------
  const near = {
    id: "susedi", tab: "1. Zamena suseda", name: "Zamena suseda", file: "neighbours", title: "Dok je neki par u pogrešnom redu, zameni ga", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Obično sortiranje zamenom suseda. Svaki prolaz odnese najveći broj na kraj, a prolazi se ponavljaju dok ima zamena.",
    pro: "Radi za bilo koje brojeve, a na već uređenom nizu staje posle jednog prolaza", con: "Broj se pomera po jedno mesto, pa je zamena mnogo",
    why: [["Prednost", "Ništa ne pretpostavlja o vrednostima."], ["Mana", "Baš zato i ne koristi to što ih ima samo tri."]],
    frames({ a }) {
      const row = a.map((v, i) => ({ key: "i" + i, v })), f = [], snap = (o) => f.push({ row: [...row], swaps, ...o });
      let end = a.length, swaps = 0, pass = 0, first = true;
      snap({ end, hl: ["let mut end = nums.len();"], say: "Ceo niz je još neuređen. <code>end</code> pokazuje dokle ima smisla porediti." });
      while (end > 1) {
        let last = 0; pass++;
        for (let i = 1; i < end; i++) if (row[i - 1].v > row[i].v) {
          [row[i - 1], row[i]] = [row[i], row[i - 1]]; swaps++; last = i;
          snap({ end, at: i, hl: ["nums.swap(i - 1, i);"], say: `${row[i].v} je bilo ispred ${row[i - 1].v}, pa menjaju mesta.${first ? " Ostali parovi se takođe porede, ali su u prikazu preskočeni kad su već u redu." : ""}` });
          first = false;
        }
        end = last;
        snap({ end, hl: ["end = last;"], say: last ? `${pass}. prolaz je gotov. Poslednja zamena je bila na mestu ${last}, pa je sve od njega nadesno na svom mestu.` : `${pass}. prolaz nije imao nijednu zamenu. To znači da je svaki sused u redu, dakle ceo niz je uređen.` });
      }
      snap({ end: 0, ok: true, answer: JSON.stringify(row.map((x) => x.v)), hl: ["while end > 1 {"], say: `Gotovo posle ${swaps} ${plural(swaps, "zamene", "zamene", "zamena")}. Svaka popravi tačno jedan par koji je stajao naopako, a takvih može da bude i oko trećine svih parova.` });
      return f;
    },
    draw: (f, { a }) => { const n = a.length; return [...cells(f.row, n), ...(f.at ? [point("j", f.at, n, "i"), point("i", f.at - 1, n, "i − 1")] : []), ...(f.ok ? span("done", 0, n, n, "uređeno", 206) : f.at ? [] : span("done", f.end, n, n, "na svom mestu", 206)), mark.text("sw", C, 60, `zamena: ${f.swaps}`, { anchor: "middle", cls: "label", size: 15 }), legend]; },
    article: [
      ["Ideja", `
        <p>Niz nije uređen tačno onda kad postoje dva susedna broja u pogrešnom redu. Zato se prolazi kroz niz i takvi susedi se zamenjuju. Najveći broj tokom jednog prolaza stigne do kraja, kao mehur do površine vode, pa se postupak zove sortiranje mehurićima (bubble sort).</p>`],
      ["Zašto je tačno", `
        <p>Svaka zamena popravi jedan par koji je stajao naopako, a nijedan drugi ne pokvari. Broj takvih parova zato stalno opada i mora da dođe do nule. Tada više nema zamena, a niz je uređen.</p>`],
      ["Kad može da se stane", `
        <p>Iza mesta poslednje zamene niko nije bio u pogrešnom redu, i svi su tamo bar toliki koliko i najveći ispred. Taj deo je konačan. Sledeći prolaz ide samo do njega, a ako zamena nije bilo, nema ni sledećeg prolaza. Na već uređenom nizu je to jedan jedini prolaz.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> U nasumičnom nizu tri boje je oko trećine svih parova naopako. Za 300 brojeva je parova 44.850, dakle oko 15.000 zamena, a svaka pomeri broj za samo jedno mesto.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Kad je ipak dobro", `
        <p>Za tri ili četiri broja nema šta da se ubrza: nikakve pripreme nema, i to se u merenju vidi. Isto važi za skoro uređen niz. Zato i ozbiljna sortiranja male delove prepuštaju jednostavnim postupcima ovakve vrste.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("swap-i-reverse", "swap")} menja dva elementa istog niza. Ručno bi trebala pomoćna promenljiva.</li>
        <li>Petlja ${code("for i in 1..end")} poredi ${code("i - 1")} i ${code("i")}, pa ne može da izađe ni levo ni desno. Za prazan opseg se ne izvrši nijednom.</li>
        <li>Parametar je ${code("&amp;mut Vec&lt;i32&gt;")}: funkcija menja niz pozivaoca i ništa ne vraća.</li></ul>`],
    ],
  };

  // ---------- 2. holandska zastava ----------
  const dutch = {
    id: "zastava", tab: "2. Holandska zastava", name: "Holandska zastava", file: "dutch_flag", title: "Nule levo, dvojke desno, sve u jednom prolazu", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Niz se drži podeljen na četiri dela: nule, jedinice, nepregledano i dvojke. Svaki korak smanji nepregledani deo za jedan broj.",
    pro: "Jedan prolaz; radi i kad su u nizu celi predmeti, a ne samo brojevi", con: "Za svaki broj se bira jedna od tri grane, a procesor je ne može pogoditi",
    why: [["Prednost", "Brojeve premešta, a ne piše iznova, pa radi za sve što može da se svrsta u tri grupe."], ["Mana", "Lako se pogreši kod zamene sa desnim krajem."]],
    frames({ a }) {
      const row = a.map((v, i) => ({ key: "i" + i, v })), n = a.length, f = [];
      let low = 0, mid = 0, high = n, t0 = true, t1 = true, t2 = true;
      const snap = (o) => f.push({ row: [...row], low, mid, high, ...o });
      snap({ hl: ["let (mut low, mut mid, mut high) = (0, 0, nums.len());"], say: "Na početku je ceo niz nepregledan. <code>low</code> je mesto za sledeću nulu, <code>mid</code> broj koji se gleda, a <code>high</code> početak dvojki, zasad iza kraja." });
      const swap = (i, j) => { [row[i], row[j]] = [row[j], row[i]]; };
      while (mid < high) {
        const v = row[mid].v;
        if (v === 0) {
          const same = low === mid, got = row[low].v; swap(low, mid); low++; mid++;
          snap({ moved: [low - 1, mid - 1], hl: ["nums.swap(low, mid);"], say: `Nula ide na mesto ${low - 1}. ${same ? "Već je tu, pa se menja sama sa sobom." : `Odatle stiže ${got}${t0 ? ", što mora da bude jedinica, jer je između <code>low</code> i <code>mid</code> sve već pregledano" : ""}.`} Oba pokazivača idu dalje.` });
          if (!same) t0 = false;
        } else if (v === 1) {
          mid++;
          snap({ moved: [mid - 1], hl: ["1 => mid += 1,"], say: `Jedinica je već na dobroj strani: iza nula, a ispred dvojki. Ide se dalje${t1 ? ", bez ikakve zamene" : ""}.` });
          t1 = false;
        } else {
          high--; const got = row[high].v, same = high === mid; swap(mid, high);
          snap({ moved: [high, mid], hl: ["nums.swap(mid, high);"], say: `Dvojka ide na mesto ${high}. ${same ? "To je bio poslednji nepregledan broj." : `Odatle stiže ${got}, a taj broj <b>još nije pregledan</b>. Zato <code>mid</code> ostaje${t2 ? ". Kad bi krenuo dalje, " + (got === 1 ? "ovde bi slučajno bilo dobro, ali za 0 ili 2 ne bi" : `broj ${got} bi ostao u delu sa jedinicama`) : ""}.`}` });
          if (!same) t2 = false;
        }
      }
      snap({ ok: true, answer: JSON.stringify(row.map((x) => x.v)), hl: ["while mid < high {"], say: `<code>mid</code> i <code>high</code> su se sreli, nepregledanih više nema. Niz je uređen posle tačno ${n} ${plural(n, "koraka", "koraka", "koraka")}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, out = cells(f.row, n);
      out.push(...span("z", 0, f.low, n, "nule", 272), ...span("o", f.low, f.mid, n, "jedinice", 272), ...span("u", f.mid, f.high, n, f.high - f.mid > 1 ? "nepregledano" : "novo", 272), ...span("t", f.high, n, n, "dvojke", 272));
      if (f.ok) return [...out, legend];
      if (f.high < n) out.push(point("h", f.high, n, "high", { down: true }));
      const meet = f.low === f.mid;
      out.push(point("l", f.low, n, meet ? "low, mid" : "low"));
      if (!meet) out.push(point("m", f.mid, n, "mid", { state: "found" }));
      return [...out, legend];
    },
    article: [
      ["Ideja", `
        <p>Edsger Dajkstra je zadatak opisao preko holandske zastave: crvena, bela i plava pruga. Niz se drži podeljen na četiri dela, redom:</p>
        <pre>0 0 0 | 1 1 | ? ? ? ? | 2 2
     low   mid       high</pre>
        <p>Gleda se prvi nepregledan broj. Nula ide na levu granicu, dvojka na desnu, a jedinica ostaje. U svakom koraku se deo sa upitnicima smanji za jedan. Vidi ${concept("holandska-zastava", "stranicu o ovoj tehnici")}.</p>`],
      ["Zašto mid nekad stoji", `
        <p>Ovo je mesto na kom se najčešće greši. Razlika je u tome <b>odakle dolazi</b> broj koji je stigao zamenom:</p>
        <ul><li>Kod nule stiže sa mesta ${code("low")}. Taj deo je već pregledan, i tamo su samo jedinice. Sme se dalje.</li>
        <li>Kod dvojke stiže sa desnog kraja nepregledanog dela. O njemu se ne zna ništa, pa mora da se pogleda na istom mestu u sledećem koraku.</li></ul>`],
      ["Zašto je tačno", `
        <p>Tvrdnja o četiri dela važi na početku, kad su tri od njih prazna. Svaka od tri grane je održava. Na kraju je nepregledani deo prazan, pa su ostali samo nule, jedinice i dvojke, baš tim redom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tačno n koraka, svaki sa najviše jednom zamenom. To je traženi jedan prolaz.</p>
        <p><b>Memorija, O(1)</b>, tri broja.</p>`],
      ["Gde još zatreba", `
        <p>Brzo sortiranje (quicksort) ovim postupkom deli niz na manje, jednake i veće od izabranog broja. Kad ima mnogo jednakih, svi odjednom dođu na svoje mesto. Zato je ova tehnika korisna i van zadatka sa tri boje, i kad prebrojavanje uopšte nije moguće.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("match", "match")} nad brojem mora da pokrije sve vrednosti tipa ${code("i32")}. Zato je poslednja grana ${code("_")}, a ne ${code("2")}.</li>
        <li>${code("high")} je mesto <b>iza</b> poslednjeg nepregledanog. Tako može da bude ${code("usize")}: smanjuje se tek kad se zna da ima šta da se smanji, i nikad ne padne ispod nule.</li>
        <li>${code("swap(i, i)")} je dozvoljen i ne radi ništa.</li></ul>`],
    ],
  };

  // ---------- 3. tri granice ----------
  const borders = {
    id: "granice", tab: "3. Tri granice", name: "Tri granice", file: "three_borders", title: "Uređeni deo raste, a pragovi se pomeraju udesno", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Levi deo niza je stalno uređen. Za nov broj se na kraj doda dvojka, a ako je broj manji, po jedna dvojka i jedinica na granici se pretvore u manju boju.",
    pro: "Isti niz naredbi za svaki broj, bez grananja i bez zamena", con: "Do tri upisa po broju, i kad je niz već uređen",
    why: [["Prednost", "Nema pogađanja: vreme ne zavisi od rasporeda boja."], ["Mana", "Na uređenom nizu je zato sporije od holandske zastave."]],
    frames({ a }) {
      const n = a.length, t = [...a], f = [];
      let ones = 0, twos = 0; const told = new Set();
      const snap = (o) => f.push({ t: [...t], ones, twos, ...o });
      snap({ i: 0, hl: ["let (mut ones, mut twos) = (0, 0);"], say: "Uređeni deo je prazan. <code>ones</code> je mesto prve jedinice, a <code>twos</code> mesto prve dvojke u njemu." });
      for (let i = 0; i < n; i++) {
        const v = t[i], wrote = [i];
        t[i] = 2;
        if (v < 2) { t[twos] = 1; wrote.push(twos); twos++; }
        if (v < 1) { t[ones] = 0; wrote.push(ones); ones++; }
        const once = (k, s) => (told.has(k) ? "" : (told.add(k), s));
        snap({ i: i + 1, v, wrote, hl: ["nums[i] = 2;", ...(v < 2 ? ["nums[twos] = if color < 2 { 1 } else { 2 };"] : []), ...(v < 1 ? ["nums[ones] = if color < 1 { 0 } else { nums[ones] };"] : [])], say: `Novi broj je ${v}. ${v === 2 ? `Uređeni deo dobija dvojku na kraju.${once(2, " Druga dva upisa u kodu tada ponove ono što već piše, da bi naredbe uvek bile iste.")}` : v === 1 ? `Na kraj ide dvojka, a prva dvojka postaje jedinica.${once(1, " Ishod je isti kao da su se sve dvojke pomerile udesno, a urađena su samo dva upisa.")}` : `Na kraj ide dvojka, prva dvojka postaje jedinica, a prva jedinica nula.${once(0, " Tri upisa umesto pomeranja celog dela: pošto su brojevi iste boje isti, dovoljno je pomeriti granice.")}`}` });
      }
      snap({ i: n, ok: true, answer: JSON.stringify(t), hl: ["for i in 0..nums.len() {"], say: `Uređeni deo je ceo niz. Nula ima ${ones}, jedinica ${twos - ones}, a dvojki ${n - twos}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length;
      return [...cells(f.t.map((v, i) => ({ key: "p" + i, v })), n),
        ...span("s", 0, f.i, n, "uređeno", 260),
        ...(f.ok ? [] : [...(f.ones === f.twos ? [f.ones < n && point("o", f.ones, n, "ones, twos")] : [point("o", f.ones, n, "ones"), f.twos < n && point("t", f.twos, n, "twos")]).filter(Boolean), ...(f.i < n ? [point("i", f.i, n, "i", { down: true })] : [])]),
        ...(f.v !== undefined ? [mark.text("v", C, 56, `pročitano ${f.v}, upisano na ${f.wrote.join(", ")}`, { anchor: "middle", size: 16 })] : []), legend];
    },
    article: [
      ["Ideja", `
        <p>Zamislimo umetanje: levi deo je uređen, a nov broj treba ubaciti na pravo mesto. Za nulu bi to značilo pomeranje svih jedinica i dvojki za jedno mesto udesno. Ali jedinice su međusobno iste, pa pomeranje celog bloka izgleda isto kao da je <b>prva nestala, a na kraju se pojavila nova</b>.</p>
        <pre>uređeno      0 0 1 1 2 2
stiže 0      0 0 <b>0</b> 1 <b>1</b> 2 <b>2</b></pre>
        <p>Promene su samo na tri mesta, na granicama blokova.</p>`],
      ["Zašto ovaj redosled upisa", `
        <p>Dvojka se piše prva, pa jedinica, pa nula. Kad je neki blok prazan, dve granice su na istom mestu, pa kasniji upis prekrije raniji. Pošto kasniji pripada manjoj boji, ostane ispravna vrednost. Obrnutim redosledom bi na praznom bloku nula bila pregažena jedinicom.</p>
        <p>Iz istog razloga se broj mora pročitati u ${code("color")} pre prvog upisa: dvojka ide baš na njegovo mesto.</p>`],
      ["Bez grananja", `
        <p>Uslov se ovde ne koristi za skok, nego za izbor vrednosti i pomeraj granice za 0 ili 1. Procesor nema šta da pogađa, pa nasumičan raspored nije ništa teži od uređenog. Kod holandske zastave svako pogrešno pogađanje košta petnaestak taktova. O tome govori i stranica ${concept("pretraga-bez-grananja", "Pretraga bez grananja")}.</p>
        <p>Cena je što se radi i nepotreban posao: i za dvojku se pišu sva tri mesta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz, tri upisa po broju.</p>
        <p><b>Memorija, O(1)</b>, dva broja.</p>`],
      ["Zamke", `
        <ul><li><b>Granice su brojači.</b> ${code("ones")} je broj nula, a ${code("twos")} broj nula i jedinica zajedno. Nula mora da poveća oba.</li>
        <li><b>Radi samo za same vrednosti.</b> Brojevi se upisuju, a ne premeštaju, pa bi se podaci vezani za njih izgubili, isto kao kod prebrojavanja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("if")} u Rustu vraća vrednost, pa može da stoji desno od znaka jednakosti. Kad su obe strane jednostavne, prevodilac ga obično prevede u naredbu bez skoka.</li>
        <li>${code("usize::from(color &lt; 2)")} pretvara istinito u 1, a netačno u 0.</li>
        <li>Petlja ide po mestima, a ne po elementima. Dok traje ${concept("enumerate", "iter_mut")}, u isti niz ne bi smelo da se piše na druga mesta.</li></ul>`],
    ],
  };

  // ---------- 4. prebrojavanje ----------
  const counting = {
    id: "brojanje", tab: "4. Prebrojavanje", name: "Prebrojavanje", file: "counting", best: true, technique: ["Counting"], title: "Izbroj boje, pa ih ispiši", height: H,
    time: "O(n)", space: "O(1)",
    lead: "Pošto je broj samo broj, nije važno koja nula je koja. Dovoljno je znati koliko ih ima, i upisati toliko nula, jedinica i dvojki.",
    pro: "Najbrže i najkraće; svaki prolaz je jednostavan, pa se izvršava za više brojeva odjednom", con: "Tri prolaza; ne radi za predmete koji uz boju nose još nešto",
    why: [["Zašto je izabrano", "Ista složenost kao jedan prolaz, a u merenju je nekoliko puta brže."], ["Kada ne", "Kad se uređuju predmeti, a ne gole vrednosti. Tada uzmi holandsku zastavu."]],
    frames({ a }) {
      const n = a.length, zeros = count(a, 0), ones = count(a, 1), twos = n - zeros - ones, f = [], done = sorted(a);
      f.push({ t: a, mark: -1, c: [null, null], hl: ["pub fn sort_colors(nums: &mut Vec<i32>) {"], say: "Niz se prvo samo čita. Ništa se ne premešta." });
      f.push({ t: a, look: 0, c: [zeros, null], hl: ["let zeros = nums.iter()"], say: `Prvi prolaz broji nule: ${zeros}. Petlja nema nijednu odluku osim „dodaj 0 ili 1“, pa je procesor obavlja za više brojeva jednom naredbom.` });
      f.push({ t: a, look: 1, c: [zeros, ones], hl: ["let ones = nums.iter()"], say: `Drugi prolaz broji jedinice: ${ones}. Dvojke ne treba brojati, jer su sve ostalo: ${n} − ${zeros} − ${ones} = ${twos}.` });
      f.push({ t: a, cut: true, c: [zeros, ones], hl: ["let (red, rest) = nums.split_at_mut(zeros);", "let (white, blue) = rest.split_at_mut(ones);"], say: `Niz se podeli na tri dela dužine ${zeros}, ${ones} i ${twos}. ${zeros && ones && twos ? "Stari brojevi još stoje u njima, ali više nisu potrebni." : "Deo za boju koje nema je prazan, i to ne smeta."}` });
      const t = [...a];
      [[0, zeros, "red.fill(0);"], [zeros, zeros + ones, "white.fill(1);"], [zeros + ones, n, "blue.fill(2);"]].forEach(([from, to, hl], v) => {
        for (let i = from; i < to; i++) t[i] = v;
        if (from < to) f.push({ t: [...t], cut: true, from, to, c: [zeros, ones], hl: [hl], say: `${["Prvi", "Srednji", "Poslednji"][v]} deo se popuni brojem ${v} (${NAME[v]}). ${v === 0 ? "Stara vrednost se i ne pogleda." : ""}` });
      });
      f.push({ t: done, cut: true, ok: true, c: [zeros, ones], answer: JSON.stringify(t), hl: ["blue.fill(2);"], say: "Niz je uređen. Svaki broj je dvaput pročitan i jednom upisan, a nijedan nije upoređen sa drugim niti premešten." });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, [z, o] = f.c, out = cells(f.t.map((v, i) => ({ key: "p" + i, v, state: f.look !== undefined && v !== f.look ? "dim" : undefined })), n);
      if (f.cut) out.push(...span("z", 0, z, n, "red", 206), ...span("o", z, z + o, n, "white", 206), ...span("t", z + o, n, n, "blue", 206));
      [["zeros", z], ["ones", o], ["ostalo", o === null ? null : n - z - o]].forEach(([name, v], k) => out.push(mark.text("l" + k, C - 190 + k * 150 + 60, 69, name, { anchor: "end", size: 16 }), mark.cell("c" + k, C - 190 + k * 150 + 68, 46, 38, 34, v ?? "", { size: 17, state: v === null ? "ghost" : "seen" })));
      return [...out, legend];
    },
    article: [
      ["Ideja", `
        <p>Uređen niz je potpuno određen sa dva broja: koliko ima nula i koliko jedinica. Sve ostalo su dvojke. Zato se prvo ${concept("prebrojavanje", "prebroji")}, a onda se niz ispiše iz početka. Stari sadržaj posle prvog dela više ništa ne znači.</p>`],
      ["Zašto je tačno", `
        <p>Rezultat sadrži isti broj nula, jedinica i dvojki kao ulaz, a uređen je po načinu na koji je napisan. Drugog uređenog niza sa istim brojevima nema.</p>`],
      ["Tri prolaza, a ipak najbrže", `
        <p>Broj prolaza je loša mera brzine. Važno je koliko košta jedan korak:</p>
        <ul><li><b>Holandska zastava</b> za svaki broj bira granu i čeka da se prethodna zamena završi. Brojevi se obrađuju jedan po jedan.</li>
        <li><b>Prebrojavanje</b> pita samo „jesi li nula“, i odgovori ne zavise jedan od drugog. Procesor zato u jednoj naredbi pogleda nekoliko brojeva. Isto tako ih ${concept("fill", "fill")} i upisuje.</li></ul>
        <p>Dva takva čitanja i jedno pisanje su jeftiniji od jednog prolaza punog odluka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva čitanja i jedno pisanje celog niza.</p>
        <p><b>Memorija, O(1)</b>, dva brojača. Za k različitih vrednosti bi trebalo k brojača, i tada se postupak zove sortiranje prebrojavanjem (counting sort), sa O(n + k).</p>`],
      ["Zamke", `
        <ul><li><b>Radi samo kad je vrednost ceo sadržaj.</b> Da svaki element ima i ime, ispisivanjem nula bi se imena izgubila. Prebrojavanje se tada može koristiti za računanje mesta, ali elementi moraju da se presele u drugi niz ili da se zamenjuju.</li>
        <li><b>Vrednosti moraju biti poznate unapred.</b> Da u nizu postoji i 3, ovaj kod bi ga bez ikakve greške pretvorio u 2.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at-mut", "split_at_mut")} daje dva isečka istog niza koji se ne preklapaju. Zato je dozvoljeno da se oba menjaju.</li>
        <li>U ${code("filter(|&amp;&amp;color| color == 0)")} stoje dva znaka ${code("&amp;")}: ${code("iter")} daje reference, a ${code("filter")} pogleda referencu na njih. Obrazac skine obe.</li>
        <li>Jedna petlja sa nizom ${code("counts[color] += 1")} izgleda štedljivije, ali je sporija: kad se ista boja ponovi, svako uvećanje čeka prethodno. Dva odvojena brojanja nemaju to čekanje.</li></ul>`],
    ],
  };

  LC.start({
    number: 75, title: "Sort Colors", difficulty: "Srednje", url: "https://leetcode.com/problems/sort-colors/",
    meta: {
      date: "2026-12-13",
      card: "grupisanje",
      summary: "Uredi niz koji sadrži samo 0, 1 i 2, u mestu i bez ugrađenog sortiranja.",
      topics: ["Array"],
      techniques: ["Two pointers", "Brute force", "Dutch national flag", "In-place modification", "Counting", "Sorting"],
      structures: ["Vec"],
      rust: ["fill", "Slice", "match", "split_at_mut", "swap and reverse"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }],
      presets: [
        { label: "Zamka sa desnim krajem", values: { nums: "1, 2, 0, 2, 1, 0, 2" } },
        { label: "LeetCode 1", values: { nums: "2, 0, 2, 1, 1, 0" } },
        { label: "LeetCode 2", values: { nums: "2, 0, 1" } },
        { label: "Već uređen", values: { nums: "0, 0, 1, 1, 2" } },
        { label: "Obrnut", values: { nums: "2, 2, 1, 1, 0, 0" } },
        { label: "Bez jedinica", values: { nums: "2, 0, 2, 0" } },
        { label: "Jedan broj", values: { nums: "1" } },
      ],
      parse(v) {
        const a = v.nums.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^[012]$/.test(t)) throw new Error(`nums: „${t}“ nije 0, 1 ni 2.`); return +t; });
        if (!a.length) throw new Error("nums: potreban je bar jedan broj.");
        if (a.length > 13) throw new Error("nums: za prikaz treba najviše 13 brojeva.");
        return { a };
      },
      random(rnd) { const r = (k) => Math.floor(rnd() * k), pool = [[0, 1, 2], [0, 1], [1, 2], [0, 2], [2]][r(5)]; return { a: Array.from({ length: 1 + r(13) }, () => pool[r(pool.length)]) }; },
      valid: ({ a }, v) => v === JSON.stringify([...a].sort((x, y) => x - y)),
    },
    scenes: [task, near, dutch, borders, counting],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "nasumične boje"], ["sorted", "već uređen"], ["reversed", "obrnut redosled"]],
      race: [10, 100, 1000],
      benchNote: "Svaki poziv dobija drugi niz. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Zadatak dozvoljava do 300 brojeva, a veće dužine su tu da pokažu rast. Zamena suseda je merena do 1.000.",
      verdictTitle: "Izabrano: prebrojavanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => (v < 1000 ? `${x(v)} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const a = at("random", 300), s = at("sorted", 300), t = at("random", 3), lost = [];
        for (const [l, name] of [["random", "nasumičnih"], ["sorted", "već uređenih"], ["reversed", "obrnutih"]]) {
          const bad = bench[l].filter((r) => ["neighbours", "dutch_flag", "three_borders"].some((k) => r[k] != null && r[k] < r.counting * 0.95));
          if (bad.length) lost.push(`do ${bad.at(-1).n} ${name}`);
        }
        return `<p>Tri rešenja su linearna i koriste stalnu memoriju, pa odlučuje merenje. Za 300 nasumičnih boja prebrojavanje traje ${ns(a.counting)}, i to je jednako za svaki raspored: ${ns(s.counting)} za već uređen niz.</p>
        <ul><li><b>Zašto ne holandska zastava:</b> za 300 nasumičnih boja je ${x(a.dutch_flag / a.counting)} puta sporija, iako ima jedan prolaz umesto tri. Vredi je znati zbog razgovora za posao i zbog predmeta koji nisu samo brojevi: tamo prebrojavanje ne radi.</li>
        <li><b>Zašto ne tri granice:</b> bez grananja je ${x(a.dutch_flag / a.three_borders)} puta brže od zastave na nasumičnim bojama, ali i dalje ${x(a.three_borders / a.counting)} puta sporije od prebrojavanja. Na uređenom nizu je sporije i od zastave.</li>
        <li><b>Zašto ne zamena suseda:</b> kvadratna je. Za 300 nasumičnih boja traje ${ns(a.neighbours)}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `na najkraćim nizovima (${lost.join(", ")} brojeva), jer priprema tri isečka i dva brojanja pre nego što išta uradi. Za tri nasumična broja je to ${ns(t.counting)} prema ${ns(t.neighbours)} kod zamene suseda.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Koliko se o ulazu zna", `
          <p>Rešenja se razlikuju po tome koliko koriste činjenicu da postoje samo tri vrednosti.</p>
          <ul><li><b>Zamena suseda</b> je ne koristi. Radi za bilo koje brojeve, i plaća kvadrat.</li>
          <li><b>Holandska zastava</b> koristi da postoje tri grupe. Šta je u predmetu osim grupe, nije joj važno.</li>
          <li><b>Tri granice i prebrojavanje</b> koriste da je vrednost sve što postoji. Zato smeju da pišu preko starih brojeva.</li></ul>
          <p>Što se više zna, posao je manji. Cena je što rešenje važi za uži krug zadataka.</p>`],
        ["Jedan prolaz nije isto što i brzo", `
          <p>Zadatak kao izazov traži jedan prolaz, i zato se holandska zastava često predstavlja kao najbolje rešenje. U O zapisu su jedan i tri prolaza isto. U merenju odlučuje šta se radi u jednom koraku: grananje koje procesor ne može da pogodi skuplje je od nekoliko prolaza bez grananja.</p>
          <p>Jedan prolaz ima pravu prednost kad podaci stižu redom i ne mogu da se pročitaju ponovo, na primer sa mreže.</p>`],
        ["Šta izabrati u praksi", `
          <ul><li>Goli brojevi iz malog skupa: prebrojavanje.</li>
          <li>Predmeti u tri grupe, redosled unutar grupe nije bitan: holandska zastava.</li>
          <li>Predmeti, a redosled unutar grupe mora da ostane: ugrađeno ${code("sort_by_key")}. Ni zastava ni zamene sa krajem ne čuvaju taj redosled.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Ugrađeno sortiranje.</b> Zadatak ga zabranjuje.</li>
          <li><b>Dva prolaza sa dva pokazivača.</b> Prvo se sve nule odvedu napred, pa onda sve jedinice. To je postupak iz zadatka <a href="../leetcode_0027_remove_element/index.html">Remove Element</a> primenjen dvaput. Holandska zastava iste dve podele obavi odjednom.</li>
          <li><b>Niz od tri brojača.</b> Varijanta izabranog rešenja, sporija kad se ista boja ponavlja.</li>
          <li><b>Sortiranje umetanjem ili izborom.</b> Kvadratna su, kao i zamena suseda, i ne donose novu ideju.</li></ul>`],
      ],
    },
  });
})();
