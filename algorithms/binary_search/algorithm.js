// Binarna pretraga: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 46, P = 54, AREA = 150;
  // Uz n polja ostaje mesto za još jedno: prvi indeks iza kraja, na koji hi sme da pokaže.
  const origin = (n) => AREA + (W - 24 - AREA - ((n + 1) * P - (P - S))) / 2;
  const left = (i, n) => origin(n) + i * P;
  const mid = (i, n) => left(i, n) + S / 2;
  const Y = 76;
  const LOG2 = (n) => Math.floor(Math.log2(n)) + 1;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const times = (n) => `${n} ${plural(n, "poređenje", "poređenja", "poređenja")}`;
  const elems = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;

  const target = (t) => mark.cell("target", 24, Y, 88, S, t, { state: "compare", size: 20 });
  const targetLabel = mark.text("targetLabel", 24, Y - 14, "target", { cls: "label", size: 14 });
  const cells = (nums, look) => nums.map((v, i) => mark.cell("a" + i, left(i, nums.length), Y, S, S, v, { sub: i, state: look(i), size: 18 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži, i šta nam sortiranost poklanja", height: 310,
    lead: "Dat je <b>sortiran</b> niz različitih brojeva i jedna vrednost. Vrati indeks te vrednosti, ili <code>−1</code> ako je u nizu nema.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Funkcija dobija niz <code>nums</code>, poređan od najmanjeg ka najvećem, i broj <code>target</code>. Treba da kaže <b>na kom je mestu</b> taj broj. Ako ga nema, vraća <code>−1</code>, jer nijedan indeks nije negativan, pa se „nema ga“ ne može pomešati sa mestom u nizu.</p>
        <pre>nums = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
target = 56  →  7
target = 57  →  -1</pre>`],
      ["Šta sortiranost poklanja", `
        <p>U običnom nizu jedno poređenje govori samo o jednom elementu. U sortiranom govori o mnogo njih odjednom. Ako je element na sredini manji od traženog, onda su <b>svi levo od njega još manji</b>, i nijedan ne treba ni pogledati.</p>
        <p>Cela binarna pretraga je samo to zapažanje, ponovljeno dok nešto preostaje. Otvaraš rečnik na sredini, vidiš da je tvoja reč dalje, i prvu polovinu više ne diraš.</p>`],
      ["Koliko puta nešto može da se prepolovi", `
        <p>Iznenađujuće malo. Toliko iznosi najveći broj poređenja za niz dužine <code>n</code>:</p>
        <table><thead><tr><th>n</th><th>redom, najviše</th><th>polovljenjem, najviše</th></tr></thead><tbody>
        <tr><td>10</td><td>10</td><td>4</td></tr><tr><td>1.000</td><td>1.000</td><td>10</td></tr><tr><td>1.000.000</td><td>1.000.000</td><td>20</td></tr><tr><td>1.000.000.000</td><td>1.000.000.000</td><td>30</td></tr></tbody></table>
        <p>Kad se niz <b>udvostruči</b>, pretraga redom dobija duplo više posla, a polovljenje dobija jedan korak više.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Niko ne proverava da li je niz sortiran.</b> Ako nije, funkcija ne javlja grešku, nego mirno vrati <code>−1</code> za broj koji postoji. U animaciji je to kadar sa obrnutim nizom.</li>
        <li><b>Prazan niz je dozvoljen.</b> Odgovor je <code>−1</code>, i to mora da izađe bez čitanja <code>nums[0]</code>.</li>
        <li><b>Vrednosti su ovde različite.</b> Sa ponavljanjima se postavlja pitanje koji od jednakih indeksa treba vratiti; o tome govori odeljak „Zamke“ uz drugo rešenje.</li></ul>`],
    ],
    frames({ nums, target: t }) {
      const n = nums.length, m = Math.floor(n / 2), at = nums.indexOf(t), f = [];
      f.push({ arr: nums, say: `Niz je sortiran, a tražimo <code>${t}</code>. Ti ga vidiš jednim pogledom, ali program ne vidi ceo niz: može samo da pročita <b>jedno polje po jedno</b>. Pitanje je koliko polja mora da pročita.` });
      f.push({ arr: nums, m, say: `Pročitajmo samo jedno, ono na sredini: <code>nums[${m}] = ${nums[m]}</code>. Šta nam taj jedan broj govori o ostalima?` });
      if (nums[m] !== t) {
        const right = nums[m] < t, off = right ? m + 1 : n - m;
        f.push({ arr: nums, m, cut: right ? [0, m] : [m, n - 1], note: right ? `sve ≤ ${nums[m]}` : `sve ≥ ${nums[m]}`, say: `<code>${nums[m]}</code> je ${right ? "manje" : "veće"} od <code>${t}</code>, a ${right ? "levo" : "desno"} od njega su samo još ${right ? "manji" : "veći"} brojevi. Jednim čitanjem otpalo je ${off} od ${n} polja, i nijedno od njih više ne moramo da pogledamo.` });
      } else if (n > 1) {
        f.push({ arr: nums, m, hit: m, say: `Ovaj put smo odmah pogodili. Da je tu stajao manji broj, otpalo bi sve levo od njega, a da je stajao veći, sve desno.` });
      }
      const rev = [...nums].reverse(), where = rev.indexOf(t);
      if (where >= 0 && rev[m] !== t) {
        const cut = rev[m] < t ? [0, m] : [m, n - 1];
        if (where >= cut[0] && where <= cut[1]) f.push({ arr: rev, m, cut, lost: where, note: `ovde je ${t}!`, say: `Isti brojevi, ali obrnut redosled. Isto pravilo sada odbacuje baš onu polovinu u kojoj <code>${t}</code> <b>jeste</b>. Greška se ne vidi: funkcija bi vratila −1. Zato je sortiranost uslov, a ne sitnica.` });
      }
      const rows = [n];
      while (rows.at(-1) > 0) rows.push(Math.floor(rows.at(-1) / 2));
      f.push({ arr: nums, rows: rows.slice(0, -1), say: `Koliko puta to može da se ponovi? Od ${elems(n)} najviše ${LOG2(n)} puta, i onda nema više šta da se deli. Za milion brojeva to je 20 čitanja, a za milijardu 30.` });
      f.push({ arr: nums, hit: at, answer: at, say: at >= 0
        ? `Odgovor je <b>indeks</b>: <code>${t}</code> je na mestu <code>${at}</code>. Sledeće dve scene dolaze do njega na dva načina: čitanjem redom, i polovljenjem.`
        : `Broja <code>${t}</code> nema, pa je odgovor <code>−1</code>. Sledeće dve scene pokazuju koliko polja treba pročitati da bi se to <b>sigurno</b> znalo.` });
      return f;
    },
    draw(f, { nums, target: t }) {
      const n = nums.length, m = [targetLabel, target(t)];
      // Ključ je vrednost, pa se pri obrtanju niza polja zaista presele.
      f.arr.forEach((v, i) => {
        const state = f.hit === i ? "found" : f.lost === i ? "compare" : f.m === i ? "active" : f.cut && i >= f.cut[0] && i <= f.cut[1] ? "dim" : "idle";
        m.push(mark.cell("v" + v, left(i, n), Y, S, S, v, { sub: i, state, size: 18 }));
      });
      if (f.m != null) m.push(mark.pointer("m", mid(f.m, n), Y - 4, "sredina", { down: true, state: "active" }));
      if (f.cut) {
        const a = left(f.cut[0], n), b = left(f.cut[1], n) + S;
        m.push(mark.cell("cut", a, 162, b - a, 10, "", { state: f.lost != null ? "compare" : "seen" }));
        m.push(mark.text("note", (a + b) / 2, 196, f.note, { anchor: "middle", cls: "label" }));
      }
      f.rows?.forEach((r, k) => {
        m.push(mark.text("rl" + k, 24, 186 + k * 28, k ? `posle ${k}. čitanja` : "na početku", { cls: "label", size: 14 }));
        m.push(mark.cell("r" + k, left(0, n), 171 + k * 28, r * P - (P - S), 20, r, { size: 13, state: k === f.rows.length - 1 ? "active" : "seen" }));
      });
      if (f.answer != null) m.push(mark.text("ans", AREA, 220, f.answer >= 0 ? `vrati ${f.answer}` : "vrati −1: nema ga", { cls: "strong", size: 22 }));
      return m;
    },
  };

  // ---------- 1. linearna pretraga ----------
  const linear = {
    id: "linearna", tab: "1. Redom", name: "Linearna pretraga", file: "linear", title: "Linearna pretraga: polje po polje", height: 250,
    time: "O(n)", space: "O(1)",
    pro: "Radi i na nesortiranom nizu; na sasvim kratkom je dovoljno brza", con: "Ne koristi sortiranost, pa svako novo polje znači jedno čitanje više",
    lead: "Čita niz od početka i staje kad naiđe na traženu vrednost. Sortiranost uopšte ne koristi, pa za broj kog nema mora da pročita baš sve.",
    article: [
      ["Ideja", `
        <p>Nema nikakve dosetke: pogledaj prvi, pa drugi, i tako redom. To je ono što bi svako prvo napisao, i vredi ga imati kao meru. Svako pametnije rešenje mora da opravda svoju složenost time što je od ovoga brže.</p>`],
      ["Zašto je tačno", `
        <p>Petlja ne preskače nijedan indeks. Ako broj postoji, doći će do njega. Ako petlja stigne do kraja, svaki element je pogledan, pa broja sigurno nema. Primeti da se „nema ga“ sme reći <b>tek na kraju</b>: to je razlog zašto je odsutna vrednost najskuplji slučaj.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n).</b> U najgorem slučaju <code>n</code> poređenja, a za slučajan broj koji postoji u proseku oko <code>n / 2</code>. Za milion brojeva to je pola miliona poređenja po jednom traženju.</p>
        <p><b>Memorija O(1).</b> Pamti se samo dokle se stiglo.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <ul><li><b>Niz nije sortiran, a tražiš jednom.</b> Sortiranje bi koštalo O(n log n), dakle više od same pretrage.</li>
        <li><b>Niz ima desetak elemenata.</b> Tu je razlika nekoliko nanosekundi i ne vredi komplikovati.</li>
        <li><b>Ne tražiš jednakost, nego uslov</b> koji nema veze sa redosledom, na primer „prvi broj deljiv sa 7“. Polovljenje tada nema na šta da se osloni.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>iter().enumerate()</code> daje par indeks i referenca na element. Obrazac <code>(i, &amp;x)</code> odmah skida referencu, pa je <code>x</code> običan <code>i32</code>. Prolaz kroz iterator ne proverava granice pri svakom čitanju, za razliku od <code>nums[i]</code>.</p>
        <p>U stvarnom kodu cela funkcija staje u jedan red: <code>nums.iter().position(|&amp;x| x == target)</code>. On vraća <code>Option&lt;usize&gt;</code>, što je u Rustu bolje od <code>−1</code>, jer prevodilac ne dozvoljava da se „nema ga“ slučajno upotrebi kao indeks.</p>`],
    ],
    frames({ nums, target: t }) {
      const n = nums.length, f = [];
      f.push({ i: -1, reads: 0, hl: ["for (i, &x) in nums.iter().enumerate() {"], say: `Krećemo od početka. Dok ne pročitamo polje, o njemu ne znamo ništa, pa je svih ${n} još u igri.` });
      for (let i = 0; i < n; i++) {
        if (nums[i] === t) {
          f.push({ i, reads: i + 1, hit: true, answer: i, hl: ["return i as i32;"], say: `<code>nums[${i}] = ${t}</code>: to je traženi broj. Vraćamo indeks <code>${i}</code>, posle ${times(i + 1)}.${i < n - 1 ? " Ostatak niza ne čitamo." : ""}` });
          return f;
        }
        const past = nums[i] > t;
        f.push({ i, reads: i + 1, hl: ["if x == target {"], say: i === 0
          ? `<code>${nums[i]}</code> nije <code>${t}</code>. Otpalo je samo ovo jedno polje; o ostalima i dalje ne znamo ništa, jer ovaj kod ne zna da je niz sortiran.`
          : past
            ? `<code>${nums[i]}</code> je već <b>veće</b> od <code>${t}</code>. Čovek bi ovde stao, jer dalje su samo veći. Ovaj kod sortiranost ne koristi, pa nastavlja.`
            : `<code>${nums[i]}</code> nije <code>${t}</code>, idemo dalje. ${times(i + 1)[0].toUpperCase() + times(i + 1).slice(1)}, i isto toliko odbačenih polja.` });
      }
      f.push({ i: n, reads: n, answer: -1, hl: ["-1"], say: `Pročitali smo svih ${n} polja i <code>${t}</code> nismo našli. Tek sada smemo da vratimo <code>−1</code>: za broj kog nema, ovo rešenje uvek plaća punu cenu.` });
      return f;
    },
    draw(f, { nums, target: t }) {
      const n = nums.length;
      const m = [targetLabel, target(t), ...cells(nums, (i) => (i < f.i ? "dim" : i === f.i ? (f.hit ? "found" : "active") : "idle"))];
      if (f.i >= 0 && f.i < n) m.push(mark.pointer("i", mid(f.i, n), Y - 4, "i", { down: true, state: f.hit ? "found" : "active" }));
      // Jedna crtica po čitanju: cena se vidi kao dužina.
      m.push(mark.text("costLabel", 24, 190, "pročitano", { cls: "label", size: 14 }));
      for (let k = 0; k < f.reads; k++) m.push(mark.cell("c" + k, left(k, n), 176, S, 18, k + 1, { size: 13, state: "seen" }));
      if (f.answer != null) m.push(mark.text("ans", AREA, 232, f.answer >= 0 ? `vrati ${f.answer}` : "vrati −1", { cls: "strong", size: 20 }));
      return m;
    },
  };

  // ---------- 2. binarna pretraga ----------
  const binary = {
    id: "binarna", tab: "2. Polovljenjem", name: "Binarna pretraga", file: "binary_search", title: "Binarna pretraga: svako čitanje prepolovi ono što je ostalo", height: 330,
    time: "O(log n)", space: "O(1)", best: true,
    pro: "Dvadesetak čitanja i za milion brojeva", con: "Niz mora da bude sortiran; granice se lako promaše za jedan",
    lead: "Čuva dve granice između kojih broj još može da bude, pročita sredinu i odbaci polovinu. Traka ispod niza pokazuje šta je posle kog koraka ostalo.",
    article: [
      ["Ideja: opseg koji se sužava", `
        <p>Umesto da pamtimo šta smo pročitali, pamtimo <b>gde broj još može da bude</b>. To su dve granice: <code>lo</code> je prvi indeks koji dolazi u obzir, a <code>hi</code> je prvi koji više ne dolazi. Opseg je zato poluotvoren, <code>[lo, hi)</code>.</p>
        <p>U svakom koraku pročitamo sredinu. Ili smo pogodili, ili znamo na kojoj je strani, pa jednu granicu prebacimo preko sredine.</p>`],
      ["Zašto hi pokazuje iza kraja", `
        <p>Na početku je <code>hi = n</code>, a polje <code>n</code> ne postoji; na crtežu je isprekidano. To izgleda čudno, ali donosi tri stvari:</p>
        <ul><li>broj preostalih polja je prosto <code>hi − lo</code>, bez <code>+ 1</code>,</li>
        <li>opseg je prazan tačno kad je <code>lo == hi</code>,</li>
        <li>prazan niz radi sam od sebe: <code>lo = hi = 0</code>, petlja se ne izvrši ni jednom.</li></ul>
        <p>Isto pravilo koristi i Rust u <code>lo..hi</code> i <code>&amp;nums[lo..hi]</code>.</p>`],
      ["Zašto je tačno", `
        <p>Kroz celu petlju važi jedna rečenica: <b>ako je broj u nizu, njegov indeks je u <code>[lo, hi)</code></b>. Na početku je to ceo niz, pa važi. Kad je sredina manja od traženog, sortiranost kaže da su i svi levo od nje manji, pa se <code>lo</code> sme prebaciti na <code>mid + 1</code>. Za veću sredinu isto važi sa desne strane.</p>
        <p>A da li petlja mora da se završi? Mora: <code>mid</code> je uvek u opsegu, i u obe grane iz njega ispada. Opseg se zato svaki put smanji bar za jedan, a stvarno za polovinu. Kad se isprazni, rečenica kaže da broja nema.</p>`],
      ["Složenost", `
        <p><b>Vreme O(log n).</b> Niz od <code>n</code> elemenata može da se prepolovi najviše ⌊log₂ n⌋ + 1 puta: za 10 elemenata 4, za 1.000 deset, za milion 20.</p>
        <p><b>Memorija O(1).</b> Dva broja, ma koliki niz bio.</p>`],
      ["Zamke", `
        <ul><li><b><code>lo = mid</code> umesto <code>mid + 1</code>.</b> Kad ostane jedno polje, <code>mid</code> je jednako <code>lo</code>, pa se ništa ne pomeri i petlja se vrti zauvek.</li>
        <li><b>Mešanje dva pravila.</b> Ako je <code>hi</code> van opsega, ide <code>hi = mid</code> i <code>while lo &lt; hi</code>. Ako je unutra, ide <code>hi = mid − 1</code> i <code>while lo &lt;= hi</code>. Pola iz jednog i pola iz drugog preskače elemente. Uz to bi <code>mid − 1</code> kod tipa <code>usize</code> za <code>mid = 0</code> prekoračio tip.</li>
        <li><b><code>(lo + hi) / 2</code>.</b> Zbir može da prekorači tip kad su granice velike. To se godinama krilo i u Javinoj biblioteci, gde su indeksi 32-bitni. Sa 64-bitnim <code>usize</code> se u praksi neće desiti, ali navika ne košta ništa.</li>
        <li><b>Ponovljene vrednosti.</b> Ova verzija nađe <i>neki</i> od jednakih. Ako treba prvi, ne sme se stati na pogotku, nego se tražena granica gura dalje ulevo.</li></ul>`],
      ["Detalji u Rustu, i šta uzeti u stvarnom kodu", `
        <p>Biblioteka već ima obe varijante, i u stvarnom programu ih treba uzeti umesto pisanja svoje:</p>
        <ul><li><code>nums.binary_search(&amp;target)</code> vraća <code>Ok(i)</code>, ili <code>Err(i)</code> sa mestom na koje bi broj trebalo <b>ubaciti</b> da niz ostane sortiran. To drugo je često korisnije od <code>−1</code>.</li>
        <li><code>nums.partition_point(|&amp;x| x &lt; target)</code> vraća prvi indeks na kom uslov prestaje da važi. Tako se nalazi prvi od jednakih, ili početak opsega datuma.</li></ul>
        <p>Pretvaranje <code>mid as i32</code> je bezbedno dok niz ima manje od oko dve milijarde elemenata.</p>`],
      ["Ista ideja bez niza", `
        <p>Za polovljenje ne treba niz, nego pitanje čiji odgovor jednom pređe sa „ne“ na „da“ i tako ostane. „Koji je najmanji broj servera sa kojim sve stiže na vreme?“ ili „koja izmena je pokvarila test?“ (<code>git bisect</code>) rešavaju se istom petljom.</p>`],
    ],
    frames({ nums, target: t }) {
      const n = nums.length, f = [], steps = [];
      let lo = 0, hi = n;
      const snap = (o) => f.push({ lo, hi, steps: steps.map((s) => ({ ...s })), ...o });
      snap({ hl: ["let (mut lo, mut hi) = (0, nums.len());"], say: `Broj može da bude bilo gde, pa je opseg ceo niz: <code>lo = 0</code>, <code>hi = ${n}</code>. Na mestu <code>hi</code> nema ničega: to je prvi indeks koji <b>ne</b> dolazi u obzir.` });
      while (lo < hi) {
        const m = lo + Math.floor((hi - lo) / 2), v = nums[m];
        steps.push({ lo, hi, m, sign: "?" });
        snap({ m, hl: ["let mid = lo + (hi - lo) / 2;"], say: steps.length === 1
          ? `Čitamo sredinu: <code>mid = ${lo} + (${hi} − ${lo}) / 2 = ${m}</code>, a tamo je <code>${v}</code>. Kod parnog broja polja to je desna od dve sredine; bilo koja bi poslužila.`
          : `Preostalih brojeva: ${hi - lo}. Nova sredina je <code>mid = ${m}</code>, vrednost <code>${v}</code>.` });
        if (v === t) {
          steps.at(-1).sign = "=";
          snap({ m, hit: true, answer: m, hl: ["return mid as i32;"], say: `<code>${v} = ${t}</code>, pogodak. Vraćamo <code>${m}</code> posle ${times(steps.length)}. Čitanjem redom bilo bi ih ${m + 1}.${m + 1 < steps.length ? " Kad je broj blizu početka, redom je dakle brže; polovljenje ne računa na sreću, nego na najgori slučaj." : ""}` });
          return f;
        }
        const was = hi - lo;
        if (v < t) {
          steps.at(-1).sign = "<"; lo = m + 1;
          snap({ hl: ["if nums[mid] < target {", "lo = mid + 1;"], say: `<code>${v} &lt; ${t}</code>: sredina je premala, pa su premali i svi levo od nje. <code>lo</code> skače <b>iza</b> sredine, na <code>${lo}</code>. Od ${was} ${plural(was, "polja ostaje", "polja ostaju", "polja ostaje")} ${hi - lo}.` });
        } else {
          steps.at(-1).sign = ">"; hi = m;
          snap({ hl: ["hi = mid;"], say: `<code>${v} &gt; ${t}</code>: sredina je prevelika, kao i svi desno od nje. <code>hi</code> dolazi na <code>${hi}</code>, a pošto <code>hi</code> ne ulazi u opseg, otpada i sredina. Od ${was} ${plural(was, "polja ostaje", "polja ostaju", "polja ostaje")} ${hi - lo}.` });
        }
      }
      snap({ answer: -1, hl: ["-1"], say: `<code>lo</code> i <code>hi</code> su se sreli na <code>${lo}</code>, pa je opseg prazan i broja <code>${t}</code> nema. Za to je bilo dovoljno ${times(steps.length)}. ${lo < n ? `Mesto susreta nije slučajno: baš tu bi <code>${t}</code> trebalo ubaciti.` : `Mesto susreta je kraj niza: tu bi <code>${t}</code> trebalo dodati.`}` });
      return f;
    },
    draw(f, { nums, target: t }) {
      const n = nums.length;
      const m = [targetLabel, target(t), ...cells(nums, (i) => (f.m === i ? (f.hit ? "found" : "active") : i < f.lo || i >= f.hi ? "dim" : "idle"))];
      m.push(mark.cell("end", left(n, n), Y, S, S, "", { sub: n, state: "ghost" }));
      if (f.m != null) m.push(mark.pointer("mid", mid(f.m, n), Y - 4, "mid", { down: true, state: f.hit ? "found" : "active" }));
      if (f.lo === f.hi) m.push(mark.pointer("lo", mid(f.lo, n), 148, "lo = hi"));
      else m.push(mark.pointer("lo", mid(f.lo, n), 148, "lo"), mark.pointer("hi", mid(f.hi, n), 148, "hi"));
      // Po jedna traka za svaki korak: šta je tada bilo u igri i šta je pročitano.
      f.steps.forEach((s, k) => {
        const y = 206 + k * 30, v = nums[s.m], last = k === f.steps.length - 1;
        m.push(mark.text("sl" + k, 24, y + 15, s.sign === "?" ? `${k + 1}. čitamo ${v}` : `${k + 1}. ${v} ${s.sign} ${t}`, { cls: "label", size: 14 }));
        m.push(mark.cell("sb" + k, left(s.lo, n), y, (s.hi - s.lo) * P - (P - S), 20, "", { state: "seen" }));
        m.push(mark.cell("sm" + k, left(s.m, n), y, S, 20, v, { size: 13, state: s.sign === "=" ? "found" : last && f.m != null ? "active" : "compare" }));
      });
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata niza",
    layouts: [["ima", "broj postoji"], ["nema", "broja nema"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Nanosekunde važe za ovaj računar; bitni su odnosi. Svaki poziv traži drugi, slučajan broj, da procesor ne nauči napamet kuda pretraga ide.",
    verdictTitle: "Izabrano: binarna pretraga",
    verdict(bench, num) {
      const big = at(bench.nema, 1000000), hit = at(bench.ima, 1000000), tiny = at(bench.ima, 10), mid = at(bench.ima, 1000);
      return `<p>Za milion brojeva, kad traženog nema, pretraga redom traje ${num(Math.round(big.linear / 1000))} µs, a polovljenje ${num(Math.round(big.binary_search))} ns. To je oko <b>${num(Math.round(big.linear / big.binary_search / 100) * 100)} puta</b> brže.</p>
        <ul><li><b>Gde gubi:</b> na nizu od 10 elemenata, kad broj postoji. Tu je čitanje redom brže (${num(tiny.linear)} prema ${num(tiny.binary_search)} ns). Polovljenje na svakom koraku skače na nepredvidivu stranu, a procesor tada često pogrešno pogodi kuda program ide i vraća se. Razlika je par nanosekundi.</li>
        <li><b>U stvarnom programu uzmi biblioteku:</b> <code>slice::binary_search</code> radi isto, a brža je od naše verzije ${num(Math.round((mid.binary_search / mid.std) * 10) / 10)} puta na 1.000 i ${num(Math.round((hit.binary_search / hit.std) * 10) / 10)} puta na milion elemenata. Napisana je tako da prevodilac izbegne skokove. Naša postoji da bi se ideja videla.</li>
        <li><b>Cena koja se ovde ne vidi:</b> niz mora da bude sortiran. Ako ga sortiraš samo zbog jednog traženja, izgubio si.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Kod pretrage redom deset puta duži niz znači deset puta više vremena, pa je na grafikonu prava pod uglom. Kod polovljenja isti taj skok dodaje tri do četiri koraka, i linija je skoro vodoravna.</p>
        <p>Odsutan broj je za pretragu redom oko dvaput skuplji od prisutnog: prisutan je u proseku na sredini, a za odsutan mora da se stigne do kraja. Polovljenju je skoro svejedno.</p>`],
      ["Zašto polovljenje ipak poraste između 100.000 i 1.000.000", `
        <p>Koraka je samo tri više, a vreme poraste za polovinu i više. Razlog nije broj poređenja nego memorija: četiri miliona bajtova više ne staje u brzu keš memoriju, a skokovi po nizu stalno pogađaju delove kojih u njoj nema. Pretraga redom tu nema problem, jer procesor unapred dovlači ono što sledi.</p>`],
      ["Kad se sortiranje isplati", `
        <p>Sortiranje košta O(n log n), a svako traženje posle toga štedi skoro O(n). Po računu se isplati kad traženja ima više od log₂ n, a u praksi tek posle nekoliko puta više, jer je korak sortiranja skuplji od koraka čitanja redom. Ovde to nije mereno. Ako tražiš mnogo puta a redosled ti ne treba, razmisli i o <code>HashSet</code>: jedno traženje je O(1), ali ne ume da kaže „najbliži manji“ niti da izlista opseg.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Rekurzivna binarna pretraga.</b> Ista ideja i isti broj koraka, samo granice putuju kao argumenti.</li>
        <li><b>Interpolaciona pretraga.</b> Umesto sredine pogađa mesto prema vrednosti, kao kad rečnik za reč na „b“ otvoriš blizu početka. Na ravnomerno raspoređenim brojevima je O(log log n), a na nezgodnim O(n). To je poseban algoritam.</li>
        <li><b>Eksponencijalna pretraga.</b> Prvo traži granicu skokovima 1, 2, 4, 8, pa polovi. Korisna kad se dužina ne zna unapred.</li></ul>`],
    ],
  };

  LC.start({
    title: "Binary search", group: "Searching",
    summary: "Nađi broj u sortiranom nizu tako što svako čitanje odbaci polovinu preostalih polja: dvadesetak čitanja i za milion brojeva.",
    input: {
      fields: [{ id: "nums", label: "nums", size: 34 }, { id: "target", label: "target", size: 6 }],
      presets: [
        { label: "Levo pa desno", values: { nums: "2, 5, 8, 12, 16, 23, 38, 56, 72, 91", target: "56" } },
        { label: "Nema ga u nizu", values: { nums: "2, 5, 8, 12, 16, 23, 38, 56, 72, 91", target: "57" } },
        { label: "Prvi element (redom je brže)", values: { nums: "2, 5, 8, 12, 16, 23, 38, 56, 72, 91", target: "2" } },
        { label: "Veći od svih", values: { nums: "2, 5, 8, 12, 16, 23, 38, 56, 72, 91", target: "99" } },
        { label: "Jedan element", values: { nums: "5", target: "5" } },
      ],
      parse({ nums, target: t }) {
        const int = (s) => { if (!/^[-−]?\d{1,3}$/.test(s)) throw new Error(`„${s}“ nije ceo broj od najviše 3 cifre.`); return parseInt(s.replace("−", "-"), 10); };
        const list = nums.split(/[\s,;[\]]+/).filter(Boolean).map(int);
        if (list.length < 1 || list.length > 10) throw new Error("Za prikaz treba između 1 i 10 brojeva.");
        for (let i = 1; i < list.length; i++) if (list[i] <= list[i - 1]) throw new Error("Niz mora biti sortiran rastuće i bez ponavljanja.");
        return { nums: list, target: int(t.trim()) };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni sortirani nizovi, pola puta sa vrednošću u nizu.
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10);
        let v = Math.floor(rnd() * 11) - 5;
        const nums = Array.from({ length: n }, () => { const x = v; v += 1 + Math.floor(rnd() * 4); return x; });
        const t = rnd() < 0.5 ? nums[Math.floor(rnd() * n)] : nums[0] - 2 + Math.floor(rnd() * (nums.at(-1) - nums[0] + 5));
        return { nums, target: t };
      },
      valid: ({ nums, target: t }, ans) => ans === nums.indexOf(t),
    },
    scenes: [task, linear, binary],
    compare,
  });
})();
