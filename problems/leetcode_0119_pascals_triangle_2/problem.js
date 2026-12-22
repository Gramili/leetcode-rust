// Pascal's Triangle II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, MAX = 8, S = 46, P = 50;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;

  /** C(n, k) preko faktorijela, nezavisno od scena. */
  const factorial = (n) => { let f = 1n; for (let i = 2n; i <= n; i++) f *= i; return f; };
  const choose = (n, k) => Number(factorial(n) / (factorial(k) * factorial(n - k)));
  const rowOf = (n) => Array.from({ length: n + 1 }, (_, j) => choose(n, j));

  // ---------- zajedničko crtanje ----------
  const left = (k) => C - ((k + 1) * P - (P - S)) / 2;
  const mid = (k, j) => left(k) + j * P + S / 2;
  /** Vodoravan niz od k + 1 polja; look(j) vraća { text, state, sub }. */
  const strip = (key, k, y, look, count = k + 1) => Array.from({ length: count }, (_, j) => { const { text = "", ...o } = look(j); return mark.cell(key + j, left(k) + j * P, y, S, 40, text, { size: String(text).length > 4 ? 13 : String(text).length > 3 ? 15 : 18, ...o }); });
  const title = (key, y, t) => mark.text(key, C, y, t, { anchor: "middle", cls: "label", size: 14 });
  const calc = (y, t) => mark.text("calc", C, y, t ?? "", { anchor: "middle", size: 22 });
  /** Trougao poravnat ulevo, kako redovi zaista stoje u memoriji. */
  const TS = 34, TY = 34, TRIANGLE = TY + (MAX + 1) * TS + 12;
  function triangle(k, look) {
    const out = [];
    for (let j = 0; j <= k; j++) out.push(mark.text("c" + j, mid(k, j), TY - 10, j, { anchor: "middle", cls: "label", size: 13 }));
    for (let r = 0; r <= k; r++) {
      out.push(mark.text("r" + r, left(k) - 10, TY + r * TS + 20, r, { anchor: "end", cls: "label", size: 13 }));
      for (let j = 0; j <= r; j++) { const { text = choose(r, j), state } = look(r, j); out.push(mark.cell(`t${r}_${j}`, left(k) + j * P, TY + r * TS, S, 29, text, { state, size: 15 })); }
    }
    return out;
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Samo jedan red Paskalovog trougla", height: TRIANGLE,
    lead: "Dat je indeks reda, i broji se od nule. Treba vratiti samo taj red. Dodatno pitanje je može li se to uraditi bez memorije za ostatak trougla.",
    frames({ k }) {
      const f = [{ upTo: 0, say: "Vrh trougla je red sa indeksom <b>0</b>. Ima jedan broj. Crtež je poravnat ulevo, onako kako bi redovi stajali u nizovima." }];
      if (k > 0) f.push({ upTo: k, say: `Traži se red ${k}. Pošto brojanje kreće od nule, to je ${k + 1}. red po redu i ima ${numbers(k + 1)}. Svaki unutrašnji broj je zbir onog iznad i onog iznad levo.` });
      if (k > 1) f.push({ upTo: k, mirror: true, say: `Red se čita isto sa obe strane. ${k % 2 ? "Kad je indeks neparan, u sredini su dva jednaka broja." : "Kad je indeks paran, srednji broj nema para."} Polovina je dakle dovoljna da se zna ceo red.` });
      f.push({ upTo: k, ok: true, answer: rowOf(k), say: `Odgovor je samo poslednji red: ${rowOf(k).join(", ")}. ${k > 1 ? `Iznad njega ima još ${numbers((k * (k + 1)) / 2)} koje niko nije tražio. Pitanje je mora li se uopšte proći kroz njih.` : "Ovde je odgovor samo od ivica, pa ni sabiranja nema."}` });
      return f;
    },
    draw: (f, { k }) => triangle(k, (r, j) => (r > f.upTo ? { text: "", state: "ghost" } : { state: r === k ? (f.ok ? "found" : f.mirror ? (j < k - j ? "active" : j > k - j ? "compare" : "found") : "active") : f.ok || f.mirror ? "dim" : "seen" })),
    article: [
      ["Šta se traži", `
        <p>Red Paskalovog trougla sa indeksom ${code("rowIndex")}. Za razliku od prethodnog zadatka, traži se <b>jedan</b> red, a ne svi, i broji se <b>od nule</b>.</p>
        <pre>rowIndex = 3   ->  [1, 3, 3, 1]
rowIndex = 0   ->  [1]
rowIndex = 1   ->  [1, 1]</pre>`],
      ["Šta zadatak garantuje", `
        <p>${code("rowIndex")} je od 0 do 33. Gornja granica nije slučajna. Najveći broj u redu 33 je 1.166.803.110 i staje u ${code("i32")}, a u redu 34 bi bio 2.333.606.220 i ne bi stao.</p>
        <p>Iz toga ne sledi da i <b>račun</b> staje u ${code("i32")}. Sabiranje staje, množenje ne. To je glavna zamka ovog zadatka, i vidi se tek blizu granice.</p>`],
      ["Dodatno pitanje", `
        <p>Može li sa najviše O(rowIndex) dodatne memorije? Sam odgovor ima toliko brojeva, pa to znači: najviše nekoliko redova, a nikako ceo trougao.</p>
        <p>Na ovoj stranici se kod memorije <b>odgovor ne računa</b>. O(1) zato znači da osim samog odgovora ne treba ništa. To je strože od onoga što se traži.</p>`],
      ["Gde se greši", `
        <ul><li><b>Pomak za jedan.</b> Red sa indeksom 3 ima četiri broja, a ne tri.</li>
        <li><b>Smer popunjavanja.</b> Kad se red prepisuje preko sebe, sleva nadesno se sabiraju pogrešni brojevi. Program se ne prekine, samo vrati netačan red.</li>
        <li><b>Prelivanje pre deljenja.</b> Rezultat staje, a proizvod ne. Mali primeri to ne otkriju: greška počinje tek od reda 30.</li></ul>`],
      ["Četiri načina", `
        <ol><li>Napravi ceo trougao i vrati poslednji red.</li>
        <li>Drži jedan red i prepisuj ga preko sebe, od kraja ka početku.</li>
        <li>Svaki broj iz školske formule sa faktorijelima.</li>
        <li>Pola reda množenjem i deljenjem, a druga polovina je ogledalo.</li></ol>
        <p>Prva dva sabiraju i prolaze kroz sve redove. Druga dva preskaču pravo na traženi.</p>`],
    ],
  };

  // ---------- 1. ceo trougao ----------
  const whole = {
    id: "ceo_trougao", tab: "1. Ceo trougao", name: "Ceo trougao", file: "whole_triangle", title: "Napravi sve redove i vrati poslednji", height: TRIANGLE,
    time: "O(k²)", space: "O(k²)",
    lead: "Rešenje prethodnog zadatka rešava i ovaj. Naprave se svi redovi od vrha do traženog, a zatim se zadrži samo poslednji.",
    pro: "Najbliže definiciji, bez brige o redosledu", con: "Svaki red je poseban niz u memoriji, a svi osim jednog se bace",
    why: [["Prednost", "Dobar početak: prvo tačno, pa štedljivo."], ["Mana", "Dodatno pitanje iz zadatka traži upravo da se ovo izbegne."]],
    frames({ k }) {
      const f = [{ r: 0, hl: ["let mut rows = vec![vec![1]];"], say: "Vrh trougla je početak. Ako se traži red 0, petlja se ne izvrši nijednom." }];
      for (let r = 1; r <= k; r++) {
        const above = rowOf(r - 1), row = rowOf(r);
        f.push({ r, hl: r === 1 ? ["let mut row = vec![1; n + 1];"] : ["row[j] = above[j - 1] + above[j];"], say: r === 1 ? "Red 1 ima samo ivice. Novi niz se odmah popuni jedinicama, pa se ivice posle ne diraju."
          : `Red ${r}: ${row.slice(1, -1).map((v, j) => `${above[j]} + ${above[j + 1]} = <b>${v}</b>`).join(", ")}.${r === 2 ? " Za to se čita red iznad." : r === 3 ? " Redovi 0 i 1 više nikome ne trebaju, ali i dalje zauzimaju memoriju." : ""}` });
      }
      f.push({ r: k, ok: true, answer: rowOf(k), hl: ["rows.swap_remove(row_index as usize)"], say: `Poslednji red se izvuče, a ${k ? `ostalih ${k} ${plural(k, "red", "reda", "redova")} sa ukupno ${numbers((k * (k + 1)) / 2)} se briše. Bili su potrebni samo da bi se stiglo dovde.` : "drugih redova nema."}` });
      return f;
    },
    draw: (f, { k }) => triangle(k, (r) => (r > f.r ? { text: "", state: "ghost" } : { state: f.ok ? (r === k ? "found" : "dim") : r === f.r ? "active" : r === f.r - 1 ? "compare" : "seen" })),
    article: [
      ["Ideja", `
        <p>Red n se pravi sabiranjem susednih brojeva iz reda n − 1. Ako se krene od vrha i svaki red sačuva, traženi je poslednji. Isti postupak je izabran u zadatku Pascal's Triangle, jer se tamo traže baš svi redovi.</p>`],
      ["Zašto je tačno", `
        <p>Red 0 je tačan po definiciji, a svaki sledeći je iz tačnog reda dobijen po definiciji. Redovi se prave odozgo nadole, pa je onaj iznad uvek gotov.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k²).</b> Za red 33 je to 528 sabiranja.</p>
        <p><b>Memorija, O(k²).</b> Do reda 33 se napravi 595 brojeva u 34 posebna niza, a vrate se samo 34 broja.</p>`],
      ["Koliko zaista koštaju suvišni redovi", `
        <p>Samo sabiranje je jeftino. Skuplje je to što se za svaki red traži novo parče memorije, a na kraju se svako posebno oslobodi. Sledeće rešenje radi <b>isti broj sabiranja</b>, pa razlika u merenju pokazuje upravo cenu tih zauzimanja.</p>`],
      ["Dovoljna su i dva reda", `
        <p>Red n gleda samo red n − 1, pa stariji mogu da se bace odmah. Tada ostaju dva reda koja se smenjuju, i dodatno pitanje je već rešeno. Ali ni drugi red nije potreban, ako se pazi na smer. To je sledeće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("swap-remove", "swap_remove")} izvuče red iz spoljašnjeg niza bez kopiranja njegovih brojeva. ${code("rows[k]")} ne bi prošlo, jer se iz niza ne sme izneti element i ostaviti rupa, a ${code("rows[k].clone()")} bi ceo red prepisao bez potrebe.</li>
        <li>Pošto je to ujedno poslednji element, ništa ne mora da dođe na njegovo mesto. Moglo je i ${code("rows.pop().unwrap()")}.</li>
        <li>Pozajmica ${code("above")} traje do kraja unutrašnje petlje. Zato je ${code("rows.push(row)")} posle nje dozvoljen.</li></ul>`],
    ],
  };

  // ---------- 2. jedan red ----------
  const oneRow = {
    id: "jedan_red", tab: "2. Jedan red", name: "Jedan red otpozadi", file: "one_row", title: "Prepisuj red preko sebe, od kraja ka početku", height: 320,
    time: "O(k²)", space: "O(1)",
    lead: "Novi red može da se upiše preko starog, ako se ide zdesna nalevo. Tada su oba broja koja treba sabrati još uvek stara.",
    pro: "Samo sabiranje, bez dodatne memorije i bez opasnosti od prelivanja", con: "Prolazi kroz sve redove pre traženog",
    why: [["Prednost", "Odgovara na dodatno pitanje i najlakše se objasni."], ["Zamka", "Obrnut smer prolazi bez greške u radu, a daje pogrešan red."]],
    frames({ k }) {
      const f = [], row = Array(k + 1).fill(1), FILL = "let mut row = vec![1; k + 1];", ADD = "row[j] += row[j - 1];", DIR = "for j in (1..n).rev() {";
      let sums = 0;
      const snap = (o) => f.push({ row: [...row], ...o });
      snap({ n: Math.min(k, 1), hl: [FILL], say: `Odmah se zauzme ${numbers(k + 1)} i svi su jedinice. ${k > 1 ? "Prva dva mesta su time već red 1. Jedinice desno čekaju: svaka je desna ivica nekog kasnijeg reda." : "Za ovaj indeks je to već ceo odgovor, jer postoje samo ivice."}` });
      for (let n = 2; n <= k; n++) {
        const old = [...row];
        if (n === 3) {
          const bad = [...row]; for (let j = 1; j < n; j++) bad[j] += bad[j - 1];
          snap({ n, old, row: bad, wrong: true, hl: [DIR], calc: "1 + 3 = 4, a treba 3", say: `Pre reda 3, proba u <b>pogrešnom smeru</b>, sleva nadesno. Mesto 1 postane 2 + 1 = 3. Zatim mesto 2 sabere svoju jedinicu sa tom novom trojkom, umesto sa starom dvojkom, i dobije 4. Zato se ide otpozadi.` });
        }
        for (let j = n - 1; j >= 1; j--) {
          const own = row[j]; row[j] += row[j - 1]; sums++;
          snap({ n, j, old, calc: `${own} + ${row[j - 1]} = ${row[j]}`, hl: [ADD], say: `Red ${n}, mesto ${j}: ${own} + ${row[j - 1]} = <b>${row[j]}</b>.${n === 2 ? " Svoj stari broj je „iznad“, a levi sused je „iznad levo“. Posle ovoga stara jedinica više ne postoji, i više ne treba." : j === n - 1 && n === 3 ? " Sada pravim smerom: od poslednjeg unutrašnjeg mesta." : j === 1 && n === 3 ? " Levo je početna jedinica, koja se nikad ne menja." : j === n - 1 ? " Mesta levo su još iz prethodnog reda." : ""}` });
        }
      }
      snap({ n: k, ok: true, answer: [...row], hl: [k > 1 ? "for n in 2..=k {" : FILL], say: `Red ${k} je gotov, uz ${sums} ${plural(sums, "sabiranje", "sabiranja", "sabiranja")} i bez ijednog dodatnog niza.` });
      return f;
    },
    draw(f, { k }) {
      const out = [title("t1", 30, f.old ? `red ${f.n - 1}, pre prepisivanja (u memoriji ga više nema)` : "")];
      if (f.old) out.push(...strip("o", k, 42, (j) => (j < f.n ? { text: f.old[j], state: f.j && (j === f.j || j === f.j - 1) ? "compare" : "dim" } : { state: "ghost" })));
      if (f.j) for (const [key, j] of [["a", f.j - 1], ["b", f.j]]) out.push(mark.link("l" + key, mid(k, j), 84, mid(k, f.j), 136, { state: "compare" }));
      out.push(...strip("v", k, 138, (j) => ({ text: f.row[j], sub: j, state: f.ok ? "found" : f.wrong ? (j === 2 ? "compare" : j > f.n ? "dim" : "idle") : j > f.n ? "dim" : j === f.j ? "active" : f.j && j > f.j ? "seen" : "idle" })));
      out.push(title("t2", 222, f.ok ? "row" : f.j ? "row: obojeno je već novi red, belo još stari" : "row"), calc(268, f.calc));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Novi broj na mestu j je zbir starih brojeva na mestima j − 1 i j. Kad se upiše na mesto j, stari broj sa tog mesta nestaje. Pitanje je samo da li ga neko posle još traži.</p>
        <p>Stari broj sa mesta j koriste dva nova: onaj na mestu j i onaj na mestu <b>j + 1</b>. Ako je mesto j + 1 već obrađeno, sme da se pregazi. Zato se ide od kraja ka početku.</p>`],
      ["Zašto je tačno", `
        <p>U trenutku kad je na redu mesto j, desno od njega je već novi red, a od j nalevo je sve još staro. Zbir zato uvek uzima dva stara broja. Posle mesta 1 je ceo red nov, a mesto 0 je uvek jedinica i ne dira se.</p>`],
      ["Šta se desi u pogrešnom smeru", `
        <pre>stari red            1 2 1 1
sleva, mesto 1       1 3 1 1      2 + 1
sleva, mesto 2       1 3 4 1      1 + 3, a treba 1 + 2</pre>
        <p>Levi sused je već nov, pa se isti red pribroji više puta. Zanimljivo je da se baš takvo sabiranje, sleva nadesno, koristi u zadatku <a href="../leetcode_0062_unique_paths/index.html#jedan_red">Unique Paths</a>. Tamo levi sused <b>treba</b> da bude nov. Smer dakle nije stvar ukusa, nego sledi iz toga koji se red čita. O tome govori ${concept("jedan-red-tabele", "Jedan red tabele")}.</p>`],
      ["Može i sleva, uz jednu promenljivu", `
        <p>Ako se stari broj sačuva pre upisa, smer više nije bitan: ${code("let old = row[j]; row[j] += left; left = old;")}. To je isto rešenje sa jednom promenljivom više. Obilazak otpozadi nema šta da pamti, pa je i manje prilike za grešku.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k²)</b>: 1 + 2 + … + (k − 1) sabiranja, za red 33 ukupno 528.</p>
        <p><b>Memorija, O(1)</b> osim odgovora. Postoji samo jedan niz, i on se vraća.</p>
        <p>Nijedan međuzbir nije veći od konačnog odgovora, jer brojevi niz kolonu samo rastu. Zato je ${code("i32")} dovoljan do kraja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(1..n).rev()")} ide od n − 1 do 1. Zagrade su obavezne, jer bi se ${code(".rev()")} inače odnosilo samo na ${code("n")}. Više: ${concept("rev", "rev")}.</li>
        <li>${code("row[j] += row[j - 1]")} čita i upisuje u isti niz. Brojevi se kopiraju, pa nema sukoba pozajmica.</li>
        <li>${code("2..=k")} je za k = 0 i k = 1 prazan opseg, i vraća se početni niz jedinica. Posebna provera nije potrebna.</li></ul>`],
    ],
  };

  // ---------- 3. faktorijeli ----------
  const facts = {
    id: "faktorijeli", tab: "3. Faktorijeli", name: "Faktorijeli", file: "factorials", title: "Školska formula, ali u dovoljno širokom broju", height: 320,
    time: "O(k)", space: "O(k)",
    lead: "Broj na mestu j je k! podeljeno sa j! i sa (k − j)!. Faktorijeli se izračunaju jednom, a zatim se svako mesto dobije jednim deljenjem.",
    pro: "Formula iz udžbenika, a svako mesto je nezavisno", con: "Traži brojeve od 128 bita, čije je deljenje veoma skupo",
    why: [["Prednost", "Ne prolazi kroz ostale redove."], ["Mana", "Rezultat ima najviše deset cifara, a račun ide preko brojeva od 37."]],
    frames({ k }) {
      const f = [], fact = Array.from({ length: k + 1 }, (_, i) => Number(factorial(i))), all = rowOf(k);
      f.push({ have: 0, got: 0, hl: ["let mut factorial = vec![1_u128; k + 1];"], say: `Prvo tabela faktorijela, od 0! do ${k}!. Po dogovoru je 0! = 1, i baš to čini da formula radi i na ivicama reda.` });
      for (let j = 1; j <= k; j++) f.push({ have: j, step: j, got: 0, calc: `${fact[j - 1]} · ${j} = ${fact[j]}`, hl: ["factorial[j] = factorial[j - 1] * j as u128;"], say: `${j}! = ${j - 1}! · ${j} = ${fact[j]}.${j === 3 ? " Svaki se dobija iz prethodnog, pa ih je dovoljno izračunati jednom." : j === 5 ? " Rastu mnogo brže od brojeva u trouglu. Već 13! ne staje u 32 bita." : ""}` });
      for (let j = 0; j <= k; j++) f.push({ have: k, j, got: j + 1, calc: `${fact[k]} / (${fact[j]} · ${fact[k - j]}) = ${all[j]}`, hl: [".map(|j| (factorial[k] / (factorial[j] * factorial[k - j])) as i32)"], say: `Mesto ${j}: ${k}! / (${j}! · ${k - j}!) = <b>${all[j]}</b>.${j === 0 ? " Deli se celim brojiocem, pa na ivici ostane 1." : j === 1 ? ` Od ${k}! i ${k - 1}! ostaje samo ${k}. Skoro sve što je pomnoženo se odmah i skrati.` : 2 * j === k ? " Sredina: oba faktorijela u imeniocu su ista, i tu je broj najveći." : j > k - j ? " Isti faktorijeli kao sa leve strane, samo zamenjeni, pa i isti rezultat." : ""}` });
      f.push({ have: k, got: k + 1, ok: true, answer: all, hl: [".collect()"], say: `Red je gotov. ${fact[k] > 700 ? `Najveći broj u njemu je ${Math.max(...all)}, a račun je stigao do ${fact[k]}. ` : ""}Za red 33 je taj raskorak ogroman: rezultat ima 10 cifara, a 33! ima 37.` });
      return f;
    },
    draw(f, { k }) {
      const fact = (i) => Number(factorial(i));
      return [title("t1", 30, "factorial"), ...strip("f", k, 42, (i) => (i > f.have ? { state: "ghost" } : { text: fact(i), sub: `${i}!`, state: f.ok ? "dim" : f.step === i ? "active" : f.step ? (i === f.step - 1 ? "compare" : "seen") : f.j == null ? "active" : i === f.j || i === k - f.j ? "compare" : i === k ? "seen" : "dim" })),
        title("t2", 140, "odgovor"), ...strip("v", k, 152, (j) => (j >= f.got ? { state: "ghost", sub: j } : { text: choose(k, j), sub: j, state: f.ok ? "found" : j === f.j ? "active" : "seen" })),
        calc(260, f.calc)];
    },
    article: [
      ["Ideja", `
        <p>Broj u redu k na mestu j je C(k, j), ${concept("binomni-koeficijenti", "binomni koeficijent")}. Školska formula glasi:</p>
        <pre>C(k, j) = k! / (j! · (k − j)!)</pre>
        <p>Sa tabelom svih ${concept("faktorijel", "faktorijela")} do k! svako mesto je jedno množenje i jedno deljenje.</p>`],
      ["Zašto je tačno", `
        <p>k stvari može da se poređa na k! načina. Neka prvih j u poretku budu izabrane. Isti izbor nastane j! · (k − j)! puta, jer se ni redosled izabranih ni redosled ostalih ne računa. Zato se deli tim brojem, i deljenje je uvek bez ostatka.</p>`],
      ["Koliko širok broj treba", `
        <table><thead><tr><th>Tip</th><th>Najveći faktorijel</th><th>Dovoljno do reda</th></tr></thead>
        <tbody><tr><td>${code("i32")}</td><td>12!</td><td>12</td></tr><tr><td>${code("u64")}</td><td>20!</td><td>20</td></tr><tr><td>${code("u128")}</td><td>34!</td><td>34</td></tr></tbody></table>
        <p>Zadatak ide do 33, pa ${code("u128")} stane za dlaku. U jeziku bez tako širokog celog broja ovaj put bi bio zatvoren. Pokušaj sa ${code("f64")} je rizičan: 33! ne može tačno da se zapiše, pa se sve oslanja na zaokruživanje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k)</b>: k množenja za tabelu, a zatim k + 1 deljenje. Za red 33 ukupno 33 i 34.</p>
        <p><b>Memorija, O(k)</b> za tabelu. Dodatno pitanje je time ispunjeno, iako svaki broj u tabeli zauzima 16 bajtova umesto 4.</p>`],
      ["Zašto manje koraka nije manje vremena", `
        <p>Procesor deli brojeve od 64 bita. Za ${code("u128")} prevodilac poziva funkciju koja deljenje slaže iz više koraka. Dok k! staje u 64 bita, ta funkcija ima prečicu. To je razlog što u merenju vreme naglo skoči posle reda 20.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("1_u128")} u ${code("vec!")} zadaje tip cele tabele.</li>
        <li>${code("as i32")} na kraju odseca gornje bitove bez upozorenja. Bezbedno je samo zato što zadatak garantuje da rezultat staje.</li>
        <li>Imenilac je napisan kao proizvod, a ne kao dva deljenja. Nikad nije veći od k!, pa ne može da prelije, a jedno deljenje se uštedi.</li></ul>`],
    ],
  };

  // ---------- 4. pola reda ----------
  const half = {
    id: "pola_reda", tab: "4. Pola reda", name: "Pola reda i ogledalo", file: "half_row", best: true, technique: ["Rolling array", "Symmetry"], title: "Množi i deli do sredine, a drugu polovinu prepiši", height: 300,
    time: "O(k)", space: "O(1)",
    lead: "Od jednog broja u redu do sledećeg vodi jedan razlomak. Faktorijeli se tako skrate pre nego što porastu. A pošto je red simetričan, dovoljno je stići do sredine.",
    pro: "Najviše 16 krugova za najveći ulaz, bez dodatne memorije", con: "Proizvod pre deljenja traži 64 bita, iako odgovor staje u 32",
    why: [["Zašto ovo", "Jedino ima i linearno vreme i nikakvu dodatnu memoriju."], ["Zamka", "Sa i32 svi mali primeri prolaze, a redovi od 30 nadalje ne."]],
    frames({ k }) {
      const f = [], row = Array(k + 1).fill(1), STEP = "value = value * (k - j + 1) as u64 / j as u64;", mids = Math.floor(k / 2);
      const snap = (o) => f.push({ row: [...row], ...o });
      snap({ upTo: 0, hl: ["let mut row = vec![1; k + 1];"], say: `Ceo red je na početku od jedinica. Krajevi su time gotovi. ${mids ? `Petlja ide samo do mesta ${mids}, jer je ostatak ogledalo.` : "Unutrašnjih mesta nema, pa je to već odgovor."}` });
      for (let j = 1; j <= mids; j++) {
        const before = choose(k, j - 1), by = k - j + 1, product = before * by, after = product / j;
        snap({ j, upTo: j - 1, calc: `${before} · ${by} / ${j} = ${after}`, hl: [STEP], say: `j = ${j}: ${before} · ${by} = ${product}, pa podeljeno sa ${j} je <b>${after}</b>.${j === 1 ? " Množi se brojem još neizabranih stvari, a deli brojem izabranih. Proizvod pre deljenja ume da bude mnogo veći od rezultata, i on određuje tip." : j === 2 ? ` Da se prvo delilo, ${by} / ${j} ${by % j ? "ne bi bio ceo broj" : "bi ovde slučajno izašlo bez ostatka, ali ne i uvek"}.` : ""}` });
        row[j] = row[k - j] = after;
        snap({ j, upTo: j, wrote: true, calc: `${before} · ${by} / ${j} = ${after}`, hl: ["row[j] = value as i32;", "row[k - j] = value as i32;"], say: j === k - j ? `Mesto ${j} je tačno u sredini i samo je sebi par. Oba upisa pogode isto polje, sa istom vrednošću, pa posebna provera ne treba.` : `Isti broj se upisuje na mesto ${j} i na mesto ${k} − ${j} = ${k - j}.${j === 1 ? " Izabrati jednu stvar je isto što i izabrati koja ostaje: oba broja su ista." : ""}` });
      }
      snap({ upTo: mids, ok: true, answer: [...row], hl: ["for j in 1..=k / 2 {"], say: `Red ${k} je gotov posle ${mids} ${plural(mids, "kruga", "kruga", "krugova")}. Nijedan drugi red nije bio potreban. Za red 33 bi bilo 16 krugova, a najveći proizvod bi bio 18.668.849.760, što ne staje ni u ${code("i32")} ni u ${code("u32")}.` });
      return f;
    },
    draw(f, { k }) {
      const out = [], both = f.j && f.j !== k - f.j;
      if (both && f.wrote) out.push(mark.arc("mirror", mid(k, f.j), mid(k, k - f.j), 106, { state: "compare" }));
      out.push(...strip("v", k, 110, (j) => { const ready = j <= f.upTo || j >= k - f.upTo; return { text: ready || f.ok ? f.row[j] : 1, sub: j, state: f.ok ? "found" : f.j && (j === f.j || (f.wrote && j === k - f.j)) ? "active" : f.j && !f.wrote && j === f.j - 1 ? "compare" : ready ? "seen" : "dim" }; }));
      out.push(calc(224, f.calc), title("t", 262, f.calc ? "stari broj · još neizabrani / izabrani = novi broj" : ""));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Susedni brojevi u redu se razlikuju za jedan razlomak:</p>
        <pre>C(k, j) = C(k, j − 1) · (k − j + 1) / j

red 6:   1  ·6/1  6  ·5/2  15  ·4/3  20</pre>
        <p>Kreće se od jedinice na levoj ivici. U sredini se staje, jer je C(k, j) = C(k, k − j) i druga polovina se samo prepiše.</p>`],
      ["Zašto je tačno", `
        <p>Od svake grupe od j − 1 izabranih stvari, dodavanjem jedne od preostalih k − j + 1, nastaje grupa od j. Svaka takva grupa nastane j puta, jer je bilo koji od njenih članova mogao da bude dodat poslednji. Otud i množenje i deljenje, i otud uvek ceo broj.</p>
        <p>${concept("simetrija", "Simetrija")} važi jer svaki izbor j stvari ujedno bira i k − j stvari koje ostaju.</p>`],
      ["Prelivanje pre deljenja", `
        <p>Ovo je glavna zamka. U redu 33, pri koraku j = 16:</p>
        <pre>1.037.158.320 · 18 = 18.668.849.760      ne staje u i32, ni u u32
18.668.849.760 / 16 = 1.166.803.110      staje u i32</pre>
        <p>Sa ${code("i32")} bi redovi do 29 bili tačni, a od reda 30 nadalje ne. Provera na primerima iz zadatka to ne bi otkrila. Zato testovi puštaju svaki dozvoljeni red.</p>
        <p>Zamena redosleda nije lek: ${code("value / j * (k - j + 1)")} ne preliva, ali odseca decimale kad ${code("value")} nije deljivo sa j.</p>`],
      ["Srednje mesto", `
        <p>Za neparno k sredinu čine dva jednaka broja, a za parno samo jedan. Petlja u oba slučaja ide do ${code("k / 2")}. Kod parnog k se u poslednjem krugu ${code("row[j]")} i ${code("row[k - j]")} odnose na isto polje. Dva ista upisa ne smetaju, i jeftinija su od grananja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k)</b>: k / 2 krugova sa po jednim množenjem i deljenjem, i upis k + 1 brojeva. Za red 33 je to 16 krugova prema 528 sabiranja.</p>
        <p><b>Memorija, O(1)</b> osim odgovora.</p>
        <p>Jedan krug je ipak skuplji od jednog sabiranja, zbog deljenja i zato što čeka rezultat prethodnog kruga. Kod najkraćih redova se zato prednost ne vidi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("value * (k - j + 1) as u64 / j as u64")}: ${code("as")} se veže jače od množenja, pa se svaki činilac prvo pretvori, a onda se računa sleva nadesno.</li>
        <li>${code("k")} je ${code("usize")} zbog indeksa, a ${code("value")} je ${code("u64")} zbog proizvoda. Rust ih ne meša sam, pa se na svakom prelazu vidi gde se tip menja.</li>
        <li>${code("row[j]")} i ${code("row[k - j]")} su dva odvojena upisa, jedan posle drugog, pa ${concept("split-at-mut", "deljenje isečka")} nije potrebno.</li></ul>`],
    ],
  };

  LC.start({
    number: 119, title: "Pascal's Triangle II", difficulty: "Lako", url: "https://leetcode.com/problems/pascals-triangle-ii/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: red binomnih koeficijenata je kratka formula, a u programima se retko traži ceo",
      summary: "Vrati samo red Paskalovog trougla sa datim indeksom, bez čuvanja ostalih redova.",
      topics: ["Binomial coefficients", "Factorial", "Math", "Array"],
      techniques: ["Dynamic programming", "In-place modification", "Rolling array", "Symmetry"],
      structures: ["Vec"],
      rust: ["rev", "swap_remove"],
    },
    input: {
      fields: [{ id: "k", label: "rowIndex", size: 4 }],
      presets: [
        { label: "Red 6", values: { k: "6" } },
        { label: "LeetCode 1", values: { k: "3" } },
        { label: "LeetCode 2: vrh", values: { k: "0" } },
        { label: "LeetCode 3: samo ivice", values: { k: "1" } },
        { label: "Neparan, dva srednja", values: { k: "7" } },
        { label: "Najveći za prikaz", values: { k: "8" } },
      ],
      parse(v) {
        const t = v.k.trim();
        if (!/^\d+$/.test(t)) throw new Error("Potreban je ceo broj.");
        if (+t > MAX) throw new Error(`Za prikaz treba broj od 0 do ${MAX}.`);
        return { k: +t };
      },
      random: (rnd) => ({ k: Math.floor(rnd() * (MAX + 1)) }),
      valid: ({ k }, v) => JSON.stringify(v) === JSON.stringify(rowOf(k)),
    },
    scenes: [task, whole, oneRow, facts, half],
    compare: {
      nLabel: "indeks reda",
      layouts: [["same", "uvek isti red n"], ["mixed", "slučajan red od 0 do n"]],
      race: [4, 16, 33],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Zadatak dozvoljava redove od 0 do 33. Vreme uključuje zauzimanje memorije za odgovor, ali ne i njeno oslobađanje, jer je ono isto za sve. Pomoćnu memoriju svako rešenje plaća u celini. U drugom rasporedu je prosečan red upola kraći, a procesor ne može da nauči broj krugova.",
      verdictTitle: "Izabrano: pola reda i ogledalo",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => `${num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v))} ns`;
        const t = at("same", 33), m = at("mixed", 33), names = { whole_triangle: "ceo trougao", one_row: "jedan red", factorials: "faktorijeli" };
        const lost = Object.entries(names).flatMap(([key, name]) => {
          const won = Object.values(bench).flat().filter((r) => r[key] < r.half_row * 0.98);
          if (!won.length) return [];
          const top = won.reduce((a, b) => (b.half_row / b[key] > a.half_row / a[key] ? b : a)), sizes = won.map((r) => r.n), lo = Math.min(...sizes), hi = Math.max(...sizes);
          return `${name} je brži za n ${lo === hi ? `= ${lo}` : `od ${lo} do ${hi}`}, najviše za ${num(Math.round((top.half_row / top[key] - 1) * 100))} % (n = ${top.n}: ${ns(top[key])} prema ${ns(top.half_row)})`;
        });
        return `<p>Jedino ima linearno vreme, a osim odgovora ne traži nikakvu memoriju. Za red 33, najveći dozvoljeni, traje ${ns(t.half_row)}.</p>
        <ul><li><b>Zašto ne jedan red otpozadi:</b> za red 33 traje ${ns(t.one_row)}, dakle ${x(t.one_row / t.half_row)} puta duže. Kad su redovi slučajni, odnos je ${x(m.one_row / m.half_row)}. Ipak je to najbolji izbor kad brojevi ne smeju da prelaze 32 bita.</li>
        <li><b>Zašto ne ceo trougao:</b> ${ns(t.whole_triangle)}. Sabiranja ima koliko i jedan red, a traje ${x(t.whole_triangle / t.one_row)} puta duže od njega, jer za svaki red traži novu memoriju.</li>
        <li><b>Zašto ne faktorijeli:</b> ${ns(t.factorials)}, ili ${x(t.factorials / t.half_row)} puta duže od izabranog, iako je i to O(k).${t.factorials > t.one_row ? " Sporiji su čak i od O(k²) rešenja sa jednim redom." : ""}</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. To su razlike od nekoliko nanosekundi i nemaju praktičan značaj.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Dva pitanja umesto jednog", `
          <p>Rešenja se dele po tome <b>kuda prolaze</b>. Ceo trougao i jedan red prođu kroz sve redove od vrha, i zato im je vreme O(k²). Faktorijeli i pola reda ostaju u traženom redu, i zato su O(k).</p>
          <p>Druga podela je po <b>veličini međurezultata</b>. Sabiranje nikad ne napravi broj veći od odgovora. Razlomak napravi nešto veći, a faktorijeli mnogo veći. Brzina ovog računa zavisi od obe podele, a ne samo od prve.</p>`],
        ["Linearno rešenje sporije od kvadratnog", `
          <p>U tabeli se vidi da faktorijeli za najveći red zaostaju za jednim redom, iako imaju bolju složenost. Njihovih 34 deljenja je u brojevima od 128 bita, a 528 sabiranja u brojevima od 32 bita su najjeftinija operacija koju procesor ima.</p>
          <p>Složenost bi presudila za mnogo veće k. Ali tada ni ${code("u128")} više ne bi bio dovoljan, pa do tog poređenja u ovom obliku nikad ne dođe.</p>`],
        ["Isti trougao, drugačiji izbor", `
          <p>Kad se traži <b>ceo</b> trougao, sabiranje iz reda iznad je najbolje, jer su svi redovi ionako odgovor. Ovde se traži samo poslednji, pa isti postupak radi mnogo posla koji niko neće videti. Promenilo se samo šta se vraća, a to je dovoljno da se promeni i najbolje rešenje.</p>
          <p>Promenila se i granica. Do 30 redova proizvod pre deljenja još staje u ${code("i32")}, a do indeksa 33 više ne.</p>`],
        ["Kada koje izabrati", `
          <ul><li><b>Na razgovoru:</b> jedan red otpozadi je očekivan odgovor na dodatno pitanje. Formula sa ogledalom je dobar nastavak, uz objašnjenje zašto je proizvod u ${code("u64")}.</li>
          <li><b>Kad se računa po modulu:</b> jedan red otpozadi. Sabiranje po modulu radi, a deljenje ne.</li>
          <li><b>Kad treba samo jedan broj, a ne red:</b> ista formula, bez niza. Tako je rešen <a href="../leetcode_0062_unique_paths/index.html#formula">Unique Paths</a>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva reda koja se smenjuju.</b> Između celog trougla i jednog reda. Isti račun, a red više u memoriji.</li>
          <li><b>Ceo red množenjem, bez ogledala.</b> Ista formula sa dvaput više krugova. Uz to je proizvod u drugoj polovini reda još veći.</li>
          <li><b>Rekurzija.</b> Red k iz reda k − 1 je isto što i petlja, samo sa 33 otvorena poziva. Rekurzija za svaki broj posebno bi za red 33 imala preko 17 milijardi poziva.</li>
          <li><b>Stepenovanje (1 + x)ᵏ kvadriranjem.</b> Koeficijenti tog polinoma su baš traženi red. Za ovako malo k je to samo duži put do istog.</li>
          <li><b>Skraćivanje razlomka pre množenja.</b> Deljenjem najvećim zajedničkim deliocem račun može da ostane u 32 bita. Ali i samo traženje tog delioca traži nekoliko deljenja, u svakom krugu.</li></ul>`],
      ],
    },
  });
})();
