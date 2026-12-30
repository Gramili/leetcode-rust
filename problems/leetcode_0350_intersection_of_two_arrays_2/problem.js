// Intersection of Two Arrays II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const list = (a) => `[${a.join(", ")}]`;

  // ---------- račun ----------
  const MAX_A = 8, MAX_B = 11;
  const items = (a) => a.map((v, id) => ({ v, id }));
  const sort = (a) => [...a].sort((p, q) => p.v - q.v || p.id - q.id);
  const unique = (a) => [...new Set(a)];
  const times = (a, v) => a.filter((x) => x === v).length;

  // ---------- crtanje ----------
  const CW = 54, LX = 130, X = (i) => LX + i * CW, mid = (i) => X(i) + (CW - 6) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const row = (key, y, name, a, look) => [label(key + "_", 16, y + 25, name), ...a.map((x, i) => mark.cell(key + (x.id ?? i), X(i), y, CW - 6, 38, x.v ?? x, { size: 15, state: look(i, x.v ?? x) }))];
  /** Vrednosti u gornjem redu, a ispod svake broj. `cells` je spisak [vrednost, broj]. */
  const counters = (y, name, cells, look, w = 54, x0 = LX) => [label("c_", 16, y + 47, name), ...cells.flatMap(([v, n], i) => [mark.text("cv" + v, x0 + i * w + (w - 5) / 2, y + 18, v, { anchor: "middle", size: 12, cls: look(v) === "active" || look(v) === "found" ? "strong" : "label" }), mark.cell("cn" + v, x0 + i * w, y + 26, w - 5, 32, n, { size: 15, round: true, state: look(v) })])];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki primerak može da se upari samo jednom", height: 260,
    lead: "Data su dva niza. Treba vratiti zajedničke brojeve, ali <b>sa ponavljanjima</b>: broj se u odgovoru javlja onoliko puta koliko može da se upari.",
    frames({ a, b }) {
      const f = [], both = unique(a).filter((v) => b.includes(v)), got = [];
      f.push({ say: `Prvi niz ima ${numbers(a.length)}, drugi ${numbers(b.length)}. Zamisli dve gomile kartica: svaka kartica sme da uđe najviše u jedan par.` });
      const A = Array(a.length).fill(false), B = Array(b.length).fill(false);
      both.forEach((v) => {
        const ta = times(a, v), tb = times(b, v), n = Math.min(ta, tb);
        let na = n, nb = n;
        a.forEach((x, i) => { if (x === v && na) { A[i] = true; na--; } });
        b.forEach((x, i) => { if (x === v && nb) { B[i] = true; nb--; } });
        got.push(...Array(n).fill(v));
        f.push({ on: v, A: [...A], B: [...B], got: [...got], note: `min(${ta}, ${tb}) = ${n}`, say: ta === tb ? `Broj ${v}: ${ta} na jednoj i ${tb} na drugoj strani, pa ih u odgovor ide ${n}.` : `Broj ${v} se levo javlja ${ta} ${ta === 1 ? "put" : "puta"}, a desno ${tb}. Parova može da bude samo ${n}, koliko ima na strani gde ih je <b>manje</b>. Višak ostaje bez para.` });
      });
      f.push({ done: true, A, B, got: [...got], answer: [...got], note: `parova: ${got.length}`, say: `Odgovor je <b>${list(got)}</b>, u bilo kom redu. ${got.length > both.length ? `Običan presek skupova bi dao samo ${list(both)}, i to bi ovde bilo pogrešno.` : got.length ? "Ovde se nijedan zajednički broj ne uparuje dvaput, pa bi i presek skupova dao isto." : "Zajedničkih nema, pa je odgovor prazan niz."}` });
      return f;
    },
    draw(f, { a, b }) {
      const look = (used) => (i, v) => (!f.got ? "idle" : used?.[i] ? (v === f.on ? "active" : "found") : f.done ? "dim" : v === f.on ? "compare" : "idle");
      const got = f.got ?? [];
      return [...row("a", 30, "nums1", a, look(f.A)), ...row("b", 100, "nums2", b, look(f.B)), ...(f.done && !got.length ? [label("r_", 16, 195, "odgovor"), label("none", LX, 195, "prazan niz")] : row("r", 170, "odgovor", got, () => "found")), ...(f.note ? [strong(245, f.note)] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U jednoj kutiji su leve rukavice raznih veličina, u drugoj desne. Koliko celih pari može da se složi, i kojih veličina? Tri leve i jedna desna iste veličine daju jedan par.</p>
        <pre>[1, 2, 2, 1]   i  [2, 2]           ->  [2, 2]
[4, 9, 5]      i  [9, 4, 9, 8, 4]  ->  [4, 9]  (ili [9, 4])</pre>`],
      ["Razlika prema prethodnom zadatku", `
        <p>U zadatku ${problem("0349", "intersection_of_two_arrays", "", "Intersection of Two Arrays")} je pitanje bilo <b>da li</b> broj postoji na obe strane. Ovde je <b>koliko puta</b>. Skup to ne ume da kaže: on zna samo za „ima“ i „nema“. Umesto oznake je potreban broj.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Oba niza imaju od 1 do 1000 brojeva, a svaki broj je od 0 do 1000.</li>
        <li>Red u odgovoru nije važan, i odgovor sme da bude prazan.</li></ul>`],
      ["Tri dodatna pitanja", `
        <ul><li><b>Šta ako su nizovi već uređeni?</b> Tada dva pokazivača rade bez uređivanja i bez dodatne memorije: druga scena.</li>
        <li><b>Šta ako je jedan mnogo kraći?</b> Tada duži ne mora ni da se pročita ceo: treća scena.</li>
        <li><b>Šta ako drugi niz ne staje u memoriju?</b> Tada se prebroji prvi, a drugi čita u delovima: četvrta scena i njen tekst.</li></ul>`],
    ],
  };

  // ---------- 1. precrtavanje ----------
  const crossing = {
    id: "precrtavanje", tab: "1. Precrtavanje", name: "Precrtavanje", file: "crossing_out", technique: ["Brute force"], title: "Nađi par i ukloni ga", height: 260,
    time: "O(m · n)", space: "O(1)",
    lead: "Za svaki broj iz prvog niza se u drugom potraži isti. Nađen primerak se odmah ukloni, pa ne može da se upari ponovo.",
    pro: "Radi se tačno ono što bi se radilo i rukom; ništa se ne priprema", con: "Svako traženje kreće od početka drugog niza",
    why: [["Prednost", "Za desetak brojeva je među najbržima."], ["Mana", "Za hiljadu brojeva je to stotine hiljada poređenja."]],
    frames({ a, b }) {
      const f = [], got = [], FIND = "if let Some(at) = nums2.iter().position(|&y| y == x) {";
      let B = items(b), steps = 0, told = false, lost = false;
      const snap = (o) => f.push({ B: [...B], got: [...got], steps, ...o });
      snap({ hl: ["let mut answer = Vec::new();"], say: "Drugi niz će se usput smanjivati: iz njega nestaje svaki primerak koji je našao par." });
      a.forEach((x, i) => {
        const at = B.findIndex((c) => c.v === x);
        steps += at < 0 ? B.length : at + 1;
        if (at < 0) { snap({ i, upto: B.length - 1, hl: [FIND], say: `${x} nije nađen. ${b.includes(x) ? `Bio je u drugom nizu, ali su svi njegovi primerci <b>već upareni</b>.` : !lost ? `Pročitano je svih ${B.length}, jer se tek na kraju zna da ga nema.` : "Opet je pročitan ceo ostatak."}` }); lost = true; return; }
        snap({ i, upto: at, at, hl: [FIND], say: `${x} je nađen na mestu ${at}. Time je par složen.` });
        const last = B.length - 1, moved = at !== last;
        got.push(x);
        const next = [...B];
        next[at] = next[last]; next.length = last;
        const from = B[last].v;
        B = next;
        snap({ i, gone: true, fresh: true, hl: ["nums2.swap_remove(at);", "answer.push(x);"], say: `${moved ? `Primerak se uklanja, a na njegovo mesto dolazi poslednji, ${from}.${told ? "" : " Tako se ništa drugo ne pomera. Red u drugom nizu se kvari, ali on i ne znači ništa."}` : "Bio je poslednji, pa samo otpada."} U drugom nizu ostaje ${numbers(B.length)}.` });
        told ||= moved;
      });
      snap({ done: true, answer: [...got], hl: ["pub fn intersect"], say: `Odgovor je <b>${list(got)}</b>, posle ${steps} poređenja. ${B.length ? `Bez para ${plural(B.length, "je ostao", "su ostala", "je ostalo")} ${numbers(B.length)} iz drugog niza.` : "Drugi niz je potrošen do kraja."}` });
      return f;
    },
    draw: (f, { a }) => [...row("a", 30, "nums1", a, (i) => (i === f.i ? "active" : f.done || i < f.i ? "seen" : "idle")),
      ...row("b", 100, "nums2", f.B, (j) => (f.done ? "dim" : f.i == null || f.gone ? "idle" : j === f.at ? "found" : j <= f.upto ? "compare" : "idle")),
      ...row("r", 170, "answer", f.got, (k) => (f.done || (f.fresh && k === f.got.length - 1) ? "found" : "seen")), strong(245, `poređenja: ${f.steps}`)],
    article: [
      ["Ideja", `<p>Par se troši. Najjednostavnije je da se to vidi i u podacima: iskorišćen primerak se izbaci iz drugog niza, i sledeće traženje ga više ne nalazi.</p>`],
      ["Zašto je tačno", `
        <p>Neka se broj v javlja p puta levo i q puta desno. Prvih min(p, q) traženja nađe po jedan primerak i ukloni ga. Posle toga je ili desno nestalo primeraka, ili ih levo više nema. U odgovoru ih je zato tačno min(p, q).</p>`],
      ["Zašto swap_remove, a ne remove", `
        <p>Obično ${code("remove")} pomeri sve iza uklonjenog za jedno mesto. ${concept("swap-remove", "swap_remove")} na prazno mesto stavi poslednji broj. Red se time menja, ali za traženje jednakog broja red nije važan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b>: za svaki od m brojeva se pregleda najviše n. <b>Memorija, O(1)</b> pored odgovora, jer se briše u nizu koji je funkcija ionako dobila.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("position", "position")} vraća ${code("Option")}, a ${concept("if-let", "if let")} ulazi u telo samo kad ima šta da se uzme.</li>
        <li>${code("mut nums2")} u potpisu znači da funkcija menja svoj primerak. LeetCode-u to ne smeta.</li></ul>`],
    ],
  };

  // ---------- 2. dva pokazivača ----------
  const pointers = {
    id: "dva_pokazivaca", tab: "2. Uredi, pa spajaj", name: "Uredi, pa dva pokazivača", file: "two_pointers", technique: ["Sorting", "Two pointers", "Set intersection"], title: "Kad su uređeni, dovoljan je jedan prolaz", height: 300,
    time: "O((m + n) log(m + n))", space: "O(1)",
    lead: "Oba niza se urede, pa se porede samo dva trenutna broja. Manji se preskače, a jednaki se upare i pomeraju se oba pokazivača.",
    pro: "Ne traži dodatnu memoriju; na uređenim nizovima je to samo jedan prolaz", con: "Kad nisu uređeni, skoro sve vreme ode na uređivanje",
    why: [["Prednost", "Odgovor na pitanje „šta ako su već uređeni“."], ["Mana", "I kad je prvi niz sasvim kratak, drugi se čita broj po broj."]],
    frames({ a, b }) {
      const f = [], got = [];
      let A = items(a), B = items(b), i = null, j = null, told = false, twice = false;
      const snap = (o) => f.push({ A, B, i, j, got: [...got], ...o });
      snap({ note: "ulaz", hl: ["pub fn intersect(mut nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {"], say: "Nizovi nisu uređeni, pa se to prvo popravlja. Ako već jesu, sledeći korak otpada." });
      A = sort(A); B = sort(B);
      snap({ note: "uređeno rastuće", hl: ["nums1.sort_unstable();", "nums2.sort_unstable();"], say: "Oba su uređena. Ponavljanja se <b>ne brišu</b>, jer ovde svaki primerak vredi." });
      i = 0; j = 0;
      snap({ note: "oba od početka", hl: ["let (mut i, mut j) = (0, 0);"], say: "Pokazivači stoje na najmanjim brojevima." });
      while (i < A.length && j < B.length) {
        const x = A[i].v, y = B[j].v;
        if (x === y) {
          const again = got.includes(x);
          got.push(x);
          snap({ hit: true, note: `${x} = ${y}`, hl: ["Ordering::Equal => {", "answer.push(nums1[i]);"], say: again ? `Opet ${x} na obe strane, dakle ${twice ? "još jedan" : "drugi"} par istog broja. ${twice ? "" : "Zato je važno da se pomeri tačno po jedan primerak, a ne svi odjednom."}` : `Par: ${x} ide u odgovor, a oba primerka su potrošena. Pomera se po jedno mesto sa svake strane.` });
          twice ||= again; i++; j++;
        } else {
          const low = x < y ? "a" : "b", small = Math.min(x, y), big = Math.max(x, y);
          snap({ low, note: x < y ? `${x} < ${y}` : `${x} > ${y}`, hl: [low === "a" ? "Ordering::Less => i += 1," : "Ordering::Greater => j += 1,"], say: `${small} je manji. ${got.includes(small) ? "Ovo je višak: drugoj strani je ponestalo primeraka tog broja." : told ? "Nema para, pa se preskače." : `Na drugoj strani je odavde sve bar ${big}, pa mu para nema.`}` });
          told = true;
          if (low === "a") i++; else j++;
        }
      }
      snap({ done: true, note: "jedan niz je potrošen", answer: [...got], hl: ["while i < nums1.len() && j < nums2.len() {"], say: `Jedan niz je potrošen, pa novih parova nema. Odgovor je <b>${list(got)}</b>, i izlazi uređen.` });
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
      ["Ideja", `<p>Isti hod kao kod ${concept("spajanje-sortiranih-nizova", "spajanja dva uređena niza")}, samo što se u rezultat upisuje jedino kad su dva početka jednaka.</p>`],
      ["Kako se ponavljanja prebroje sama", `
        <p>Neka se v javlja triput levo i jednom desno. Prvi par pomeri oba pokazivača. Levo je opet v, a desno je sada nešto veće, pa se preostale dve preskoče kao manje. Uparen je tačno jedan, a nijedan brojač nije bio potreban.</p>`],
      ["Prvo dodatno pitanje: ulazi su već uređeni", `
        <p>Tada otpadaju dva reda sa ${code("sort_unstable")}, i ostaje O(m + n) bez dodatne memorije. To je isti kod koji je u merenju nazvan „samo prolaz“. Ni ako redovi ostanu nije strašno: ${code("sort_unstable")} prepozna uređen niz u jednom prolazu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O((m + n) log(m + n))</b> zbog uređivanja, a sam prolaz je O(m + n). <b>Memorija, O(1)</b>.</p>`],
      ["Kad ni jedan ni drugi ne staju u memoriju", `
        <p>Ovo je oblik koji se tada koristi. Oba fajla se urede na disku, u delovima koji staju, pa se ti delovi spoje. Zatim se čitaju redom, istovremeno. U memoriji je u svakom trenutku samo po jedan mali deo svakog.</p>`],
    ],
  };

  // ---------- 3. skokovi ----------
  const gallop = {
    id: "skokovi", tab: "3. Skokovi", name: "Skokovi kroz duži niz", file: "gallop", technique: ["Exponential search", "Set intersection", "Sorting"], title: "Duži niz ne mora da se pročita ceo", height: 330,
    time: "O((m + n) log(m + n))", space: "O(1)",
    lead: "Za svaki broj iz kraćeg niza se u dužem traži mesto skokovima 1, 2, 4, 8, i to od mesta na kom se stalo. Preskočeni brojevi se nikad ne pročitaju.",
    pro: "Kad su nizovi uređeni, a jedan mnogo kraći, najbrže od svih", con: "Bez uređenog ulaza prednost pojede uređivanje",
    why: [["Prednost", "Odgovor na pitanje „šta ako je jedan niz mnogo kraći“."], ["Mana", "Kad su dužine iste, korak je skuplji nego kod dva pokazivača, a ništa se ne preskače."]],
    frames({ a, b }) {
      const f = [], got = [], swap = a.length > b.length;
      let S = items(a), L = items(b), at = null, read = 0;
      const snap = (o) => f.push({ S, L, at, got: [...got], read, ...o });
      const names = swap ? ["nums2", "nums1"] : ["nums1", "nums2"];
      if (swap) [S, L] = [L, S];
      snap({ note: "kraći i duži", hl: swap ? ["std::mem::swap(&mut short, &mut long);"] : ["let (mut short, mut long) = (nums1, nums2);"], say: `Kraći je ${code(names[0])}, sa ${numbers(S.length)}. Kroz njega se ide redom, a u dužem se traži.` });
      S = sort(S); L = sort(L);
      snap({ note: "uređeno rastuće", hl: ["short.sort_unstable();", "long.sort_unstable();"], say: "Oba moraju da budu uređena. Ako to već jesu, ovaj korak je skoro besplatan." });
      at = 0;
      S.forEach(({ v: x }, i) => {
        const rest = L.slice(at), probes = [];
        let jump = 1;
        while (jump <= rest.length) { probes.push(at + jump - 1); if (rest[jump - 1].v >= x) break; jump *= 2; }
        read += probes.length;
        const stop = probes.length && L[probes.at(-1)].v >= x;
        snap({ i, probes, x, note: probes.length ? `pogledana mesta: ${probes.join(", ")}` : "duži niz je potrošen", hl: ["while jump <= rest.len() && rest[jump - 1] < x {"], say: !probes.length ? `Traži se ${x}, ali u dužem nizu više nema ničega.` : probes.length === 1 ? `Traži se ${x}. ${stop ? `Već prvi pogledan, ${L[probes[0]].v}, nije manji od njega. Nema skokova.` : `Jedini preostali, ${L[probes[0]].v}, je manji.`}` : `Traži se ${x}, od mesta ${at}. Skokovi se udvostručuju, pa su pogledana mesta ${probes.join(", ")}. ${stop ? `Na poslednjem je ${L[probes.at(-1)].v}, a to nije manje od ${x}, pa se staje.` : `Svi su manji od ${x}, a sledeći skok prelazi kraj.`}` });
        const low = jump >> 1, high = Math.min(jump - 1, rest.length), from = at + low, to = at + high, was = at;
        at += low + rest.slice(low, high).filter((c) => c.v < x).length;
        const hit = L[at]?.v === x, here = at;
        if (hit) { got.push(x); at++; }
        snap({ i, span: [from, to], x, here, hit, was, note: hit ? `${x} = ${x}` : here < L.length ? `${x} < ${L[here].v}` : `${x} nije nađen`, hl: hit ? ["if long.get(at) == Some(&x) {", "answer.push(x);"] : ["at += low + rest[low..high].partition_point(|&y| y < x);"], say: `${high > low ? `Polovi se samo poslednji skok, ${high - low === 1 ? `mesto ${from}` : `mesta ${from} do ${to - 1}`}.` : "Nema šta da se polovi."} ${hit ? `Prvi broj koji nije manji od ${x} je na mestu ${here}, i jednak mu je. Par je složen, a to mesto se preskače.` : here < L.length ? `Prvi broj koji nije manji od ${x} je ${L[here].v}, dakle para nema. Sledeće traženje kreće odavde.` : "Svi preostali su manji, pa para nema."}` });
      });
      snap({ done: true, note: `pogledano skokovima: ${read}`, answer: [...got], hl: ["pub fn intersect"], say: `Odgovor je <b>${list(got)}</b>. Na ovako kratkom nizu ušteda je mala. Kad bi duži imao milion brojeva, a kraći deset, bilo bi dovoljno nekoliko stotina poređenja umesto milion.` });
      return f;
    },
    draw(f) {
      const long = (k) => (f.done ? "seen" : f.hit && k === f.here ? "found" : f.probes?.includes(k) ? "compare" : f.span && k === f.here ? "active" : f.span && k >= f.span[0] && k < f.span[1] ? "compare" : f.at != null && k < f.at ? "dim" : "idle");
      const start = f.hit ? f.here : f.at;
      return [...row("s", 30, "short", f.S, (k) => (f.done || k < f.i ? "seen" : k === f.i ? "active" : "idle")), ...row("l", 120, "long", f.L, long),
        ...f.L.map((_, k) => mark.text("ix" + k, mid(k), 114, k, { anchor: "middle", size: 11, cls: "label" })),
        ...(start != null && !f.done && start < f.L.length ? [mark.pointer("at", mid(start), 162, "at", { state: "active" })] : []),
        ...row("r", 216, "answer", f.got, () => "found"), strong(300, f.note)];
    },
    article: [
      ["Ideja", `<p>Dva pokazivača pregaze svaki broj dužeg niza. Kad kraći ima 10 brojeva, a duži milion, skoro sve to čitanje je uzaludno. ${concept("eksponencijalna-pretraga", "Exponential search")} umesto toga skače, i cena zavisi od toga koliko se daleko stiže, a ne od svega usput.</p>`],
      ["Zašto se ne preskoči par", `
        <p>Skače se samo preko brojeva manjih od traženog. Pošto je i kraći niz uređen, svi sledeći traženi su bar toliki, pa preskočeno ne treba ni njima.</p>`],
      ["Zašto se posle pogotka pomera za jedan", `
        <p>Pronađeno mesto je potrošeno. Ako je sledeći u kraćem nizu isti broj, mora da nađe <b>drugi</b> primerak, a on je odmah iza. Bez tog pomeranja bi se isti primerak upario više puta.</p>`],
      ["Drugo dodatno pitanje: jedan niz je mnogo kraći", `
        <p>Ako su uređeni, ovo rešenje radi O(m log(1 + n/m)), gde je m dužina kraćeg. Za m = 10 i n = 1000 je to oko 140 poređenja umesto hiljadu. Ako nisu uređeni, uređivanje dužeg košta više od svega ostalog. Tada je bolje prebrojati kraći i duži samo pročitati.</p>`],
      ["Složenost", `
        <p><b>Vreme, O((m + n) log(m + n))</b> kad ulaz nije uređen. <b>Memorija, O(1)</b>. Kad su dužine iste, skokovi se svedu na korake po jedno mesto, i tada nema dobitka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-swap", "mem::swap")} zameni dva vektora bez kopiranja brojeva: menjaju se samo pokazivači, dužine i kapaciteti.</li>
        <li>${code("long.get(at) == Some(&x)")} obuhvata i slučaj kad je ${code("at")} iza kraja: tada je levo ${code("None")}.</li>
        <li>${concept("partition-point", "partition_point")} polovi isečak ${code("rest[low..high]")}, pa se rezultatu dodaje ${code("low")}.</li></ul>`],
    ],
  };

  // ---------- 4. mapa ----------
  const map = {
    id: "mapa", tab: "4. Mapa brojača", name: "Mapa brojača", file: "hash_map", technique: ["Hash table", "Counting", "Set intersection"], title: "Kraći se prebroji, duži se samo čita", height: 330,
    time: "O(m + n)", space: "O(min(m, n))",
    lead: "Za svaki broj iz kraćeg niza se pamti koliko ga ima. Broj iz dužeg se uparuje samo ako mu je brojač veći od nule, i tada ga smanjuje.",
    pro: "Radi za proizvoljne brojeve i za tekst, a duži niz može da stiže u delovima", con: "Heš za svaki broj sa obe strane; do hiljadu brojeva ni u jednom merenju nije primetno brže od uređivanja",
    why: [["Prednost", "Odgovor na pitanje „šta ako drugi niz ne staje u memoriju“."], ["Mana", "Mali opseg vrednosti ne koristi ničemu."]],
    frames({ a, b }) {
      const f = [], got = [], swap = a.length > b.length, [S, L] = swap ? [b, a] : [a, b], left = new Map();
      const ADD = "*left.entry(x).or_default() += 1;", TAKE = "if let Some(times @ 1..) = left.get_mut(&x) {";
      const snap = (o) => f.push({ S, L, left: [...left], got: [...got], ...o });
      snap({ note: "kraći se broji", hl: [swap ? "(nums2, nums1)" : "(nums1, nums2)"], say: `${S.length === L.length ? "Dužine su iste, pa je svejedno koji se broji. Uzima se prvi." : `Kraći niz ima ${numbers(S.length)}, a duži ${L.length}. Mapa se pravi od kraćeg, da bi bila manja.`} Redosled u pravoj mapi nije ovakav, ovde je nacrtan po redu dolaska.` });
      S.forEach((x, i) => { const n = left.get(x) ?? 0; left.set(x, n + 1); snap({ i, on: x, note: `${x}: ${n} + 1`, hl: [ADD], say: n ? `${x} je već u mapi, pa njegov brojač raste na ${n + 1}.${n === 1 ? " Baš to skup ne bi umeo da zapamti." : ""}` : `${x} se javlja prvi put.${i === 0 ? ` ${code("or_default")} upiše nulu, pa se odmah doda jedan.` : ""}` }); });
      snap({ i: S.length, j: -1, note: `različitih: ${left.size}`, hl: ["for x in long {"], say: `Kraći niz je prebrojan i više ne treba. Brojač sada znači: koliko primeraka još <b>čeka par</b>.` });
      L.forEach((x, j) => {
        const n = left.get(x);
        if (n) { left.set(x, n - 1); got.push(x); }
        snap({ i: S.length, j, on: x, hit: !!n, note: n ? `${x}: ${n} − 1` : n === 0 ? `${x}: 0, nema više` : `${x} nije u mapi`, hl: n ? [TAKE, "*times -= 1;"] : [TAKE], say: n ? `${x} ima par. Brojač pada na ${n - 1}, a ${x} ide u odgovor.` : n === 0 ? `${x} je u mapi, ali mu je brojač 0: svi primerci iz kraćeg niza su već upareni. Obrazac ${code("1..")} ne prihvata nulu, pa se preskače.` : `${x} u kraćem nizu ne postoji.` });
      });
      const spare = [...left.values()].reduce((s, v) => s + v, 0);
      snap({ i: S.length, j: L.length, done: true, note: "gotovo", answer: [...got], hl: ["pub fn intersect"], say: `Odgovor je <b>${list(got)}</b>. ${spare ? `U mapi ${plural(spare, "je ostao", "su ostala", "je ostalo")} ${numbers(spare)} bez para.` : "Svi brojači su nula: ceo kraći niz je uparen."} Duži niz je pročitan jednom, redom, i ništa iz njega nije zapamćeno.` });
      return f;
    },
    draw: (f) => [...row("s", 24, "short", f.S, (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle")),
      ...counters(72, "left", f.left, (v) => (v === f.on && !f.done ? (f.j == null ? "active" : f.hit ? "found" : "compare") : "idle")),
      ...row("l", 152, "long", f.L, (j) => (f.j == null || j > f.j ? "idle" : j === f.j ? (f.hit ? "found" : "active") : "seen")), ...row("r", 220, "answer", f.got, () => "found"), strong(306, f.note)],
    article: [
      ["Ideja", `<p>Skup iz prethodnog zadatka dobija brojeve. Umesto „čeka li neko“ pamti se „koliko ih čeka“, a svaki par smanjuje taj broj. O samoj tehnici: ${concept("prebrojavanje", "Counting")}.</p>`],
      ["Zašto je tačno", `
        <p>Brojač za v kreće od broja primeraka u kraćem nizu, p. Svaki v iz dužeg ga smanji, dok ne stigne do nule. Smanjenja je zato min(p, q), gde je q broj primeraka u dužem. Svako smanjenje upiše tačno jedan broj u odgovor.</p>`],
      ["Treće dodatno pitanje: drugi niz ne staje u memoriju", `
        <p>Druga petlja čita brojeve <b>samo jednom i redom</b>, i ništa od njih ne pamti. Zato niz ne mora ni da postoji u memoriji. Može da se čita sa diska u delovima, a između dva dela ostaju samo brojači. Test ${code("second_array_in_chunks")} u ${code("lib.rs")} proverava da veličina dela ne menja rezultat. Vidi ${concept("citanje-u-delovima", "Chunked reading")}.</p>
        <p>Uslov je da brojači staju, a njih ima najviše koliko i različitih brojeva u nizu koji se broji. Ni odgovor nije duži od njega.</p>`],
      ["Kad ni prvi ne staje", `
        <ul><li><b>Uredi oba na disku</b>, pa ih čitaj istovremeno, kao u drugoj sceni.</li>
        <li><b>Podeli oba po hešu vrednosti</b> na, recimo, sto fajlova. Isti broj uvek završi u fajlu sa istim rednim brojem, pa se par po par fajlova rešava posebno, u memoriji.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b> u proseku. <b>Memorija, O(min(m, n))</b>, jer se broji kraći niz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Some(times @ 1..)")} radi dve stvari odjednom: proverava da je broj bar 1 i daje vezu ka njemu, pa može odmah da se smanji. Bez toga bi ključ morao da se traži dvaput.</li>
        <li>${concept("entry", "entry")} i ${concept("or-default", "or_default")} zajedno znače „nađi ili dodaj nulu“, takođe jednim traženjem.</li></ul>`],
    ],
  };

  // ---------- 5. tabela ----------
  const table = {
    id: "tabela", tab: "5. Tabela brojača", name: "Tabela brojača", file: "count_table", best: true, technique: ["Counting", "Direct addressing", "Read and write pointers", "Set intersection"], title: "Brojač za svaku vrednost, odgovor u istom nizu", height: 330,
    time: "O(m + n)", space: "O(1)",
    lead: "Vrednosti su od 0 do 1000, pa umesto mape služi običan niz od 1001 brojača. Upareni brojevi se slažu na početak drugog niza.",
    pro: "Bez heša, bez uređivanja, bez novog niza i bez grananja koje procesor mora da pogađa", con: "Važi samo za mali, poznat opseg vrednosti",
    why: [["Zašto je izabrano", "Najbolja složenost, bez „u proseku“, i najkraće vreme u svim merenjima sa neuređenim nizovima."], ["Gde gubi", "Na uređenim nizovima od kojih je jedan mnogo kraći. Tamo pobeđuju skokovi."]],
    frames({ a, b }) {
      const f = [], left = new Map(unique([...a, ...b]).sort((x, y) => x - y).map((v) => [v, 0])), B = items(b), ADD = "left[x as usize] += 1;", WRITE = "nums2[len] = x;", LEN = "len += usize::from(paired);";
      let len = 0;
      const snap = (o) => f.push({ left: [...left], B: B.map((x) => ({ ...x })), len, ...o });
      snap({ i: -1, note: "svi brojači su 0", hl: ["let mut left = [0_u16; 1001];"], say: `Tabela ima brojač za svaku vrednost od 0 do 1000. Crtaju se samo oni koji će zatrebati, a svi ostali ostaju nula. Broj je ujedno i mesto svog brojača.` });
      a.forEach((x, i) => { const n = left.get(x); left.set(x, n + 1); snap({ i, on: x, note: `left[${x}] = ${n + 1}`, hl: [ADD], say: n ? `Još jedan ${x}, pa mu brojač raste na ${n + 1}.` : i === 0 ? `Broj ${x} poveća brojač na mestu ${x}. Nema ni traženja ni heša.` : `Prvi ${x}: brojač je 1.` }); });
      snap({ i: a.length, j: 0, note: "len = 0", hl: ["let mut len = 0;"], say: `Sada drugi niz. ${code("i")} čita, a prvih ${code("len")} mesta istog niza je već odgovor.` });
      let missed = false;
      b.forEach((_, j) => {
        const x = B[j].v, n = left.get(x), at = len;
        if (at !== j) B[at] = { v: x, id: B[at].id };
        if (n) { left.set(x, n - 1); len++; }
        const say = n
          ? `Brojač za ${x} je ${n}, dakle par postoji. ${at === j ? `Broj ostaje na mestu ${at}` : `Broj ide na mesto ${at}`}, ${code("len")} raste na ${len}, a brojač pada na ${n - 1}.`
          : `${a.includes(x) ? `Brojač za ${x} je 0: svi primerci iz prvog niza su potrošeni, pa je ovaj višak.` : `Broja ${x} u prvom nizu nije ni bilo, brojač je 0.`} ${missed ? `${code("len")} ostaje ${len}.` : `Broj je ipak upisan na mesto ${at}, ali ${code("len")} nije porastao, pa će ga <b>sledeći upis pregaziti</b>.`}`;
        if (!n) missed = true;
        snap({ i: a.length, j, on: x, hit: !!n, note: n ? `len = ${len}` : `len ostaje ${len}`, hl: n ? [WRITE, LEN, "*times -= u16::from(paired);"] : [WRITE, LEN], say });
      });
      const got = B.slice(0, len).map((x) => x.v);
      B.length = len;
      snap({ i: a.length, done: true, note: "truncate", answer: got, hl: ["nums2.truncate(len);"], say: `Prvih ${code("len")} = ${len} mesta je odgovor, a ostatak se odseca. Odgovor je <b>${list(got)}</b>, u memoriji drugog niza.` });
      return f;
    },
    draw(f, { a }) {
      const n = f.left.length, w = Math.min(54, Math.floor(620 / n));
      return [...row("a", 14, "nums1", a, (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle")),
        ...counters(66, "left", f.left, (v) => (v === f.on && !f.done ? (f.j == null ? "active" : f.hit ? "found" : "compare") : f.left.find(([k]) => k === v)[1] ? "idle" : "ghost"), w),
        ...(f.done && !f.B.length ? [label("b_", 16, 210, "nums2"), label("none", LX, 210, "prazan niz")] : row("b", 185, "nums2", f.B, (k) => (f.done || k < f.len ? "found" : f.on != null && k === f.j ? "active" : f.on != null && f.j != null && k < f.j ? "dim" : "idle"))),
        ...(f.j != null ? [mark.pointer("i", mid(f.j), 181, "i", { down: true, state: "active" })] : []),
        ...(f.j != null && f.len < f.B.length ? [mark.pointer("len", mid(f.len), 227, "len", { state: "found" })] : []), strong(308, f.note)];
    },
    article: [
      ["Ideja", `<p>Isto brojanje kao u mapi, ali se do brojača stiže jednim čitanjem, jer je broj sam svoje mesto. To je ${concept("direktno-adresiranje", "direktno adresiranje")}, i moguće je zato što zadatak garantuje opseg od 0 do 1000.</p>`],
      ["Zašto odgovor staje u nums2", `
        <p>Na svako mesto se piše tek pošto je sa njega pročitano, jer ${code("len")} nikad ne pretekne ${code("i")}. Odgovor uz to nije duži od drugog niza. Isti obrazac: ${concept("citanje-i-pisanje", "Read and write pointers")}.</p>`],
      ["Zašto upis bez if-a", `
        <p>Da li broj ima par, kod slučajnih podataka se ne može predvideti, a pogrešno predviđena grana košta desetak i više taktova. Zato se broj upiše uvek, a uslov se pretvori u 0 ili 1 i doda na ${code("len")}. Isto to 0 ili 1 se oduzme od brojača, pa on nikad ne ode ispod nule.</p>`],
      ["Ima li tabela veze sa trećim pitanjem", `
        <p>Ima. I ovde se drugi niz samo čita redom, pa može da stiže u delovima. Tada se odgovor ne slaže u njega, nego se ispisuje usput.</p>`],
      ["Gde gubi", `
        <p>Kad su oba niza već uređena, a prvi ima 10 brojeva, ovde se drugi ipak čita ceo. Skokovi ga ne čitaju. Uz to su u uređenom nizu isti brojevi susedni, pa svaki čeka da prethodni upiše isti brojač. Brojke su u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b> u svakom slučaju. <b>Memorija, O(1)</b>: uvek 1001 brojač od po 2 bajta. ${code("u16")} je dovoljan, jer broj ne može da se javi više od 1000 puta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let times = &mut left[x as usize]")} jednom izračuna mesto i proveri granicu, a zatim se kroz istu vezu i čita i menja.</li>
        <li>${code("u16::from(paired)")} i ${code("usize::from(paired)")} pretvaraju ${code("bool")} u 0 ili 1.</li>
        <li>${concept("truncate", "truncate")} odseca ostatak bez kopiranja.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 350, title: "Intersection of Two Arrays II", difficulty: "Lako", url: "https://leetcode.com/problems/intersection-of-two-arrays-ii/",
    meta: {
      date: "2026-12-29",
      card: "grupisanje",
      summary: "Zajednički brojevi dva niza, svaki onoliko puta koliko može da se upari.",
      topics: ["Array", "Hash table", "Sorting"],
      techniques: ["Brute force", "Counting", "Direct addressing", "Exponential search", "Hash table", "Read and write pointers", "Set intersection", "Sorting", "Two pointers"],
      structures: ["Array", "HashMap", "Vec"],
      rust: ["entry", "get", "if let", "mem::swap", "or_default", "Ordering", "partition_point", "position", "swap_remove", "truncate"],
    },
    input: {
      fields: [{ id: "a", label: "nums1", size: 22 }, { id: "b", label: "nums2", size: 28 }],
      presets: [
        { label: "Višak na obe strane", values: { a: "5 2 8 2 2 9", b: "2 9 4 2 8 8 7" } },
        { label: "LeetCode 1", values: { a: "1 2 2 1", b: "2 2" } },
        { label: "LeetCode 2", values: { a: "4 9 5", b: "9 4 9 8 4" } },
        { label: "Jedan kratak, oba uređena", values: { a: "30 90", b: "5 10 20 25 30 30 40 55 60 70 90" } },
        { label: "Bez zajedničkih", values: { a: "1 3 5", b: "2 4 6 1000" } },
        { label: "Isti broj svuda", values: { a: "7 7 7 7", b: "7 7" } },
      ],
      parse(q) {
        const read = (t, name, max) => {
          const a = t.replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,4}$/.test(s) || +s > 1000) throw new Error(`${name}: brojevi su od 0 do 1000.`); return +s; });
          if (!a.length || a.length > max) throw new Error(`${name}: za prikaz treba od 1 do ${max} brojeva.`);
          return a;
        };
        return { a: read(q.a, "nums1", MAX_A), b: read(q.b, "nums2", MAX_B) };
      },
      random(rnd) { const r = (t) => Math.floor(rnd() * t), spread = [3, 9, 1001][r(3)], nums = (n) => Array.from({ length: n }, () => r(spread)); return { a: nums(1 + r(MAX_A)), b: nums(1 + r(MAX_B)) }; },
      /** Nezavisno od scena, po definiciji: za svaku vrednost manji od dva broja pojavljivanja. */
      valid: ({ a, b }, ans) => unique([...a, ...b, ...ans]).every((v) => times(ans, v) === Math.min(times(a, v), times(b, v))),
    },
    scenes: [task, crossing, pointers, gallop, map, table],
    compare: {
      nLabel: "dužina drugog niza",
      layouts: [["random", "iste dužine, slučajni"], ["short", "prvi ima 10 brojeva"], ["sorted", "iste dužine, već uređeni"], ["sorted_short", "uređeni, prvi ima 10"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vrednosti su od 0 do 1000. Svaki poziv dobija drugačije nizove. Pravljenje ulaza i oslobađanje memorije se ne mere.",
      verdictTitle: "Izabrano: tabela brojača",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const r = a / b; return num(r < 10 ? Math.round(r * 10) / 10 : Math.round(r)); };
        const t = (r) => (r < 1e3 ? `${num(Math.round(r))} ns` : `${num(Math.round(r / 100) / 10)} µs`);
        const N = 1000, r = at("random", N), o = at("sorted", N), q = at("sorted_short", N), s = at("short", N);
        const names = { crossing_out: "precrtavanje", two_pointers: "dva pokazivača", gallop: "skokovi", hash_map: "mapa" }, kinds = { random: "slučajni", short: "prvi ima 10", sorted: "uređeni", sorted_short: "uređeni, prvi ima 10" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((w) => Object.keys(names).filter((k) => w[k] < w.count_table * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(w.n)}: ${t(w[k])} prema ${t(w.count_table)}`)));
        return `<p>O(m + n) u najgorem slučaju, bez heša i bez novog niza. Dva niza od po ${num(N)} slučajnih brojeva upari za ${t(r.count_table)}.</p>
        <ul><li><b>Zašto ne precrtavanje:</b> ${t(r.crossing_out)} za iste nizove, ${x(r.crossing_out, r.count_table)} puta duže.</li>
        <li><b>Zašto ne dva pokazivača:</b> ${t(r.two_pointers)}, ${x(r.two_pointers, r.count_table)} puta duže, skoro sve zbog uređivanja. Na uređenim nizovima ${t(o.two_pointers)}, a izabrano ${t(o.count_table)}.</li>
        <li><b>Zašto ne mapa:</b> ${t(r.hash_map)}, ${x(r.hash_map, r.count_table)} puta duže. Ista ideja, ali se do svakog brojača stiže preko heša. Za proizvoljne vrednosti je ona izbor.</li>
        <li><b>Zašto ne skokovi:</b> kad ulaz nije uređen, prvo mora da se uredi. Sa prvim nizom od 10 brojeva je to ${t(s.gallop)} prema ${t(s.count_table)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."} Kad se unapred zna da su nizovi uređeni, pa se uređivanje izostavi, za 10 i ${num(N)} brojeva skokovi traju ${t(q.gallop_only)}, a dva pokazivača ${t(q.merge_only)}.</li></ul>`;
      },
      article: [
        ["Odgovori na tri dodatna pitanja", `
          <table><thead><tr><th>pitanje</th><th>šta uzeti</th><th>vreme</th><th>memorija</th></tr></thead><tbody>
          <tr><td>nizovi su već uređeni</td><td>dva pokazivača, bez uređivanja</td><td>O(m + n)</td><td>O(1)</td></tr>
          <tr><td>jedan je mnogo kraći, uređeni</td><td>skokovi kroz duži</td><td>O(m log(1 + n/m))</td><td>O(1)</td></tr>
          <tr><td>jedan je mnogo kraći, neuređeni</td><td>prebroj kraći, pročitaj duži</td><td>O(m + n)</td><td>O(m)</td></tr>
          <tr><td>drugi ne staje u memoriju</td><td>brojači prvog, drugi u delovima</td><td>O(m + n)</td><td>O(m)</td></tr>
          <tr><td>ne staje nijedan</td><td>uređivanje na disku, pa dva pokazivača</td><td>O((m + n) log(m + n))</td><td>po izboru</td></tr></tbody></table>
          <p>U tabeli je m dužina kraćeg niza. Kad su vrednosti ograničene kao ovde, „memorija O(m)“ postaje stalnih 1001 brojač.</p>`],
        ["Skup ili brojanje", `
          <p>Razlika između ovog i ${problem("0349", "intersection_of_two_arrays", "poredjenje", "prethodnog zadatka")} je jedna reč u kodu: oznaka postane brojač. Greška u suprotnom smeru je česta u stvarnim programima. Kad se poručeno i isporučeno uporede kao skupovi, tri poručena i jedan isporučen komad izgledaju kao da je sve u redu.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dve tabele, pa manji od dva broja.</b> Prebroje se oba niza, pa se za svaku vrednost upiše min(p, q) primeraka. Isti račun, ali se na kraju prelazi svih 1001 mesta i kad nizovi imaju po deset brojeva.</li>
          <li><b>Binarna pretraga za svaki broj iz kraćeg.</b> Uz uređen duži niz je O(m log n). Skokovi su isto to, ali kreću od mesta na kom se stalo, pa nikad nisu mnogo sporiji ni kad su dužine slične.</li>
          <li><b>Brojač i grana umesto upisa bez uslova.</b> Čitljivije je, i na nekim ulazima brže, kad je ishod skoro uvek isti. Na slučajnim nizovima iste dužine je bilo sporije, pa je zadržan oblik bez grananja.</li></ul>`],
      ],
    },
  });
})();
