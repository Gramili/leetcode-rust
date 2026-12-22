// Read N Characters Given Read4: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak je premium na LeetCode-u i nema Rust verziju; potpis je naš prevod.
(() => {
  const { mark, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const chars = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const calls = (n) => `${n} ${plural(n, "poziv", "poziva", "poziva")}`;
  const q = (t) => code(`"${t}"`);

  // ---------- zajedničko ----------
  const X0 = 96, FY = 50, B4Y = 136, BY = 224;
  const fx = (i) => X0 + i * 27 + Math.floor(i / 4) * 8;
  const label = (key, y, text, x = 24) => mark.text(key, x, y, text, { cls: "label", size: 14 });
  /** Jedan poziv read4: koliko znakova donosi, od mesta `pos` u fajlu. */
  const read4 = (file, pos) => Math.min(4, file.length - pos);
  /** Koliko poziva read4 treba rešenju koje staje čim ima n znakova. */
  const needed = (file, n) => { let pos = 0, k = 0; while (pos < n) { const got = read4(file, pos); k++; pos += got; if (got < 4) break; } return k; };

  /**
   * Fajl gore, bafer od 4 mesta u sredini, `buf` dole.
   * f.used: koliko je fajla pročitano; f.chunk: [od, do) poslednjeg read4;
   * f.b4: sadržaj bafera (niz znakova), f.b4take: koliko se iz njega prepisuje;
   * f.buf: n mesta, prazno je ""; f.hot: [od, do) mesta u buf koja su upravo upisana;
   * f.vec: pročitan ceo fajl (prvo rešenje).
   */
  function scene(f, { file, n }) {
    const m = [mark.text("count", 24, 22, f.top, { cls: "label", size: 15 })];
    m.push(label("lf", FY + 22, "fajl"));
    [...file].forEach((c, i) => m.push(mark.cell("f" + i, fx(i), FY, 25, 34, c, { size: 16, sub: i % 4 ? "" : i, state: f.chunk && i >= f.chunk[0] && i < f.chunk[1] ? "active" : i < (f.used ?? 0) ? "seen" : "idle" })));
    if (!file.length) m.push(mark.text("empty", X0, FY + 22, "(prazan)", { cls: "label", size: 14 }));
    if (f.b4) {
      m.push(label("l4", B4Y + 22, "buf4"));
      for (let k = 0; k < 4; k++) m.push(mark.cell("b4_" + k, X0 + k * 34, B4Y, 30, 34, f.b4[k] ?? "", { size: 16, state: k >= f.b4.length ? "ghost" : f.b4take != null ? (k < f.b4take ? "found" : "compare") : "active" }));
      if (f.b4note) m.push(mark.text("n4", X0 + 4 * 34 + 10, B4Y + 22, f.b4note, { cls: "label", size: 14 }));
    }
    if (f.vec) {
      m.push(mark.text("lv", 300, B4Y - 8, `file: Vec, ${f.vec.length} ${plural(f.vec.length, "znak", "znaka", "znakova")}`, { cls: "label", size: 13 }));
      f.vec.forEach((c, i) => m.push(mark.cell("v" + i, 300 + i * 22, B4Y, 20, 30, c, { size: 14, state: f.vecHot && i >= f.vecHot[0] && i < f.vecHot[1] ? "active" : i < (f.vecTake ?? -1) ? "found" : f.vecTake != null ? "dim" : "seen" })));
    }
    m.push(label("lb", BY + 22, "buf"), mark.text("ln", X0, BY - 10, `n = ${n}`, { cls: "label", size: 13 }));
    f.buf.forEach((c, i) => m.push(mark.cell("o" + i, X0 + i * 27, BY, 25, 34, c, { size: 16, sub: i % 4 ? "" : i, state: f.hot && i >= f.hot[0] && i < f.hot[1] ? "active" : f.done && c ? "found" : c ? "seen" : "ghost" })));
    return m;
  }
  const fresh = (n) => Array(n).fill("");
  const put = (buf, at, text) => { const b = [...buf]; [...text].forEach((c, k) => (b[at + k] = c)); return b; };
  const top = (k, total) => `read4: ${calls(k)}, upisano: ${total}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 290, fromLeft: true,
    lead: "Fajl se može čitati samo funkcijom <code>read4</code>, koja donese do 4 sledeća znaka. Napiši <code>read(buf, n)</code>: upiši prvih najviše n znakova fajla u <code>buf</code> i vrati koliko ih je upisano. <b>Premium zadatak</b>, bez Rust verzije na LeetCode-u.",
    frames({ file, n }) {
      const f = [], total = Math.min(n, file.length);
      f.push({ top: `fajl: ${chars(file.length)}`, buf: fresh(n), say: `Fajl ima ${chars(file.length)}, ali ga ${code("read")} ne vidi. Jedini pristup je ${code("read4")}: svaki poziv donese sledeća 4 znaka, ili manje kad ih nema toliko.` });
      let pos = 0, k = 0;
      while (true) {
        const got = read4(file, pos); k++;
        f.push({ top: `read4 poziv ${k}`, used: pos + got, chunk: [pos, pos + got], b4: [...file.slice(pos, pos + got)], b4note: `vraća ${got}`, buf: fresh(n), say: got === 4 ? `Poziv ${k} donosi znakove ${pos}–${pos + 3} i vraća 4.` : got ? `Poziv ${k} donosi samo ${chars(got)} i vraća ${got}. Manje od 4 znači: fajl je gotov.` : `Poziv ${k} ne donosi ništa i vraća 0: fajl je potrošen.` });
        pos += got;
        if (got < 4 || pos >= n) break;
      }
      const buf = put(fresh(n), 0, file.slice(0, total));
      f.push({ top: `odgovor: ${total}`, used: file.length, buf, done: true, answer: total, say: `${code("read")} treba da upiše ${n > file.length ? `${n} znakova, ali fajl ima samo ${file.length}` : `prvih ${n}`}: ${q(file.slice(0, total))}, i da vrati ${total}. ${n < file.length ? `Zamka: ${code("buf")} ima tačno ${n} mesta, a ${code("read4")} uvek donosi po 4, pa se višak ne sme prepisati.` : n > file.length ? `Zamka: ${code("read")} mora da stane kad ${code("read4")} vrati manje od 4, a ne da čeka n.` : ""}` });
      return f;
    },
    draw: scene,
    article: [
      ["Zadatak svojim rečima", `
        <p>Program ne čita fajl direktno, nego kroz API koji uvek daje komade od 4 znaka: <code>read4(buf4)</code> upiše do 4 sledeća znaka u niz od 4 mesta i vrati koliko ih je upisao. Kad vrati manje od 4, fajl je gotov. Treba napisati <code>read(buf, n)</code>, koje od tih komada sastavi tačno n znakova (ili manje, ako fajl nema toliko), upiše ih u <code>buf</code> i vrati broj upisanih.</p>
        <p>Ovde se <code>read</code> poziva <b>samo jednom</b>. Zadatak 158 je isti, ali sa više poziva zaredom.</p>`],
      ["Premium zadatak i Rust potpis", `
        <p>Zadatak je na LeetCode-u zaključan (premium) i nema Rust verziju. U Javi rešenje nasleđuje klasu <code>Reader4</code> sa metodom <code>int read4(char[] buf4)</code>, i piše <code>int read(char[] buf, int n)</code>. Ovde je to prevedeno ovako:</p>
        <pre>pub fn read(
    mut read4: impl FnMut(&amp;mut [u8; 4]) -&gt; usize,
    buf: &amp;mut [u8],
    n: usize,
) -&gt; usize</pre>
        <p><code>read4</code> stiže kao zatvorenje, a izvor teksta je struktura <code>Reader4</code> u <code>lib.rs</code>, koja ga poziva. Ovaj potpis <b>nije LeetCode-ov</b>; dugme „Kopiraj za LeetCode“ daje kod koji se prevodi, ali ga LeetCode ne bi prihvatio.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Fajl ima od 1 do 500 znakova</b>: engleska slova i cifre.</li>
        <li><b>1 ≤ n ≤ 1.000.</b> n sme da bude i veće od fajla.</li>
        <li><b><code>buf</code> ima mesta za bar n znakova.</b> Iza n može da bude još mesta, ali ono nije naše.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Prepisivanje celog komada.</b> <code>read4</code> donese 4 znaka, a do n fale samo 2. Prepišu se samo 2.</li>
        <li><b>Kraj fajla.</b> Kad <code>read4</code> vrati manje od 4, nema smisla zvati ga ponovo.</li>
        <li><b>Povratna vrednost.</b> Vraća se broj upisanih znakova, min(n, dužina fajla), a ne n.</li></ul>`],
      ["Gde se ovo sreće", `
        <p>Svako čitanje iz fajla ili mreže ovako izgleda: sistem daje podatke u komadima svoje veličine (blok diska, paket mreže), a program hoće tačno onoliko koliko mu treba. U Rustu to rade <code>Read::read_exact</code> i <code>BufReader</code>; vidi <a href="../../concepts/citanje-u-delovima.html">čitanje u delovima</a>.</p>`],
    ],
  };

  // ---------- 1. ceo fajl ----------
  const all = {
    id: "ceo_fajl", tab: "1. Ceo fajl", name: "Pročitaj ceo fajl", file: "read_all_then_copy", title: "Prvo ceo fajl u Vec, pa prvih n", height: 290, fromLeft: true,
    time: "O(m)", space: "O(m)",
    lead: "Najprostije: zovi <code>read4</code> dok fajl ne presuši, sve dopisuj u <code>Vec</code>, pa prepiši prvih n znakova. Ovde je m dužina fajla.",
    pro: "Nema računa sa ostatkom: n se gleda tek na kraju", con: "Čita i pamti ceo fajl i kad treba jedan znak",
    why: [["Prednost", "Dva odvojena koraka, svaki trivijalan."], ["Mana", "Vreme i memorija zavise od fajla, a ne od n: za n = 4 i fajl od 500 znakova radi 126 poziva umesto jednog."]],
    frames({ file, n }) {
      const f = [], total = Math.min(n, file.length); let pos = 0, k = 0, vec = [];
      f.push({ top: top(0, 0), vec, buf: fresh(n), hl: ["let mut file = Vec::new();"], say: `Prazan ${code("Vec")} u koji će stati ceo fajl. Koliko je n, za sada se ne gleda.` });
      while (true) {
        const got = read4(file, pos); k++;
        const was = vec.length; vec = [...vec, ...file.slice(pos, pos + got)];
        f.push({ top: top(k, 0), used: pos + got, chunk: [pos, pos + got], b4: [...file.slice(pos, pos + got)], b4note: `vraća ${got}`, vec, vecHot: [was, vec.length], buf: fresh(n), hl: ["file.extend_from_slice(&buf4[..got]);"], say: got === 4 ? `${k === 1 ? `${code("read4")} donosi 4 znaka, a ${code("extend_from_slice")} ih dopisuje na kraj vektora.` : `Još 4.`}${was < n && vec.length >= n && vec.length < file.length ? ` Vektor već ima ${vec.length} ≥ n = ${n} znakova, ali petlja ne gleda n i nastavlja do kraja fajla.` : ""}` : `${code("read4")} vraća ${got}: ${got ? "poslednji komad" : "ništa više"}. Pošto je manje od 4, ${code("if got < 4")} prekida petlju.` });
        pos += got;
        if (got < 4) break;
      }
      f.push({ top: top(k, 0), used: file.length, vec, vecTake: total, buf: fresh(n), hl: ["let total = file.len().min(n);"], say: `Tek sada se gleda n: ${code(`min(${vec.length}, ${n})`)} = ${total}.${vec.length > total ? ` Ostalih ${chars(vec.length - total)} je pročitano uzalud.` : ""}` });
      const buf = put(fresh(n), 0, file.slice(0, total));
      f.push({ top: `odgovor: ${total}`, used: file.length, vec, vecTake: total, buf, hot: [0, total], done: true, answer: total, hl: ["buf[..total].copy_from_slice(&file[..total]);"], say: `Prvih ${total} se prepiše u ${code("buf")} jednim kopiranjem, i vraća se ${total}. Ukupno ${calls(k)} funkcije ${code("read4")}, a drugom rešenju je dovoljno ${calls(needed(file, n))}.` });
      return f;
    },
    draw: scene,
    article: [
      ["Ideja", `
        <p>Problem se rastavi na dva laka dela: prvo pretvori <code>read4</code> u obično čitanje celog fajla, pa iz celog fajla uzmi početak. Granica n i kraj fajla se tako nikad ne sreću u istoj petlji.</p>`],
      ["Zašto je tačno", `
        <p>Petlja staje tek kad <code>read4</code> vrati manje od 4, dakle kad je ceo fajl u vektoru. <code>min(dužina, n)</code> je tačno broj znakova koji treba vratiti, a prvih toliko u vektoru je početak fajla.</p>`],
      ["Šta je loše", `
        <p>Zadatak traži n znakova, a ovo rešenje čita ceo fajl. Kad je fajl veliki, a n malo, skoro sav posao je uzaludan. Ako je izvor mreža ili cev, a ne fajl, čitanje „do kraja“ može i da čeka zauvek.</p>
        <p>Ovde je fajl najviše 500 znakova, pa rešenje prolazi, ali u merenju sa fajlom od 500 znakova traje isto i za n = 4 i za n = 1.000.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m)</b>, gde je m dužina fajla: ⌈m/4⌉ + 1 poziva <code>read4</code> u najgorem slučaju.</p>
        <p><b>Memorija, O(m)</b> za vektor, plus njegova povremena povećanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>extend_from_slice(&amp;buf4[..got])</code> dopisuje samo važeći deo bafera. Ostatak <code>buf4</code> je od prošlog poziva.</li>
        <li><a href="../../concepts/copy-from-slice.html"><code>copy_from_slice</code></a> traži iste dužine sa obe strane, pa obe strane seku na <code>total</code>.</li></ul>`],
    ],
  };

  // ---------- 2. bafer pa kopija ----------
  const copy = {
    id: "bafer", tab: "2. Bafer, pa kopija", name: "Bafer od 4, pa kopija", file: "buffer_and_copy", title: "Svaki komad u bafer, pa u buf koliko treba", height: 290, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Lokalni niz od 4 mesta prima svaki komad. Iz njega se u <code>buf</code> prepiše min(dobijeno, preostalo do n). Petlja staje kad je n dostignuto ili kad <code>read4</code> vrati manje od 4.",
    pro: "Klasično rešenje: jedna petlja, i ne čita ništa posle n-tog znaka", con: "Svaki znak se kopira dvaput: u bafer, pa u buf",
    why: [["Prednost", "Najkraće rešenje koje ne čita više nego što treba."], ["Mana", "Dvostruko kopiranje: u merenju traje oko trećinu duže od direktnog upisa."]],
    frames({ file, n }) {
      const f = [], total0 = Math.min(n, file.length); let pos = 0, k = 0, total = 0, buf = fresh(n), told = 0;
      f.push({ top: top(0, 0), b4: [], buf, hl: ["let mut buf4 = [0u8; 4];"], say: `Bafer od 4 mesta, na steku funkcije. U njega ${code("read4")} uvek piše, pa ${code("buf")} nikad ne dobije više nego što mu je namenjeno.` });
      while (total < n) {
        const got = read4(file, pos); k++;
        const b4 = [...file.slice(pos, pos + got)], take = Math.min(got, n - total);
        f.push({ top: top(k, total), used: pos + got, chunk: [pos, pos + got], b4, b4note: `got = ${got}`, buf, hl: ["let got = read4(&mut buf4);"], say: got ? `Poziv ${k}: ${code("read4")} donosi ${q(b4.join(""))}, ${got === 4 ? "pun komad" : `samo ${got}`}.` : `Poziv ${k}: ${code("read4")} vraća 0, fajl je bio tačno potrošen.` });
        buf = put(buf, total, b4.slice(0, take).join(""));
        if (take) f.push({ top: top(k, total + take), used: pos + got, b4, b4take: take, b4note: take < got ? `uzima ${take} od ${got}` : `uzima ${take}`, buf, hot: [total, total + take], hl: ["buf[total..total + take].copy_from_slice(&buf4[..take]);"], say: take < got ? `Do n = ${n} fali još samo ${take}, pa se prepišu ${take} od ${got} znaka. ${code(`min(${got}, ${n - total})`)} = ${take}. Ostatak bafera se baca: ${code("read")} se poziva samo jednom.` : `${code(`min(${got}, ${n - total})`)} = ${take}, pa se ${take === 1 ? "znak prepiše" : `svih ${take} prepiše`} na mesta ${total}–${total + take - 1}.${told++ ? "" : " Mesto u buf je uvek total, broj već upisanih."}` });
        total += take; pos += got;
        if (got < 4) { f.push({ top: top(k, total), used: pos, b4, b4note: `got = ${got} < 4`, buf, hl: ["if got < 4 {"], say: `${code("read4")} je vratio ${got} < 4: fajl je gotov, i petlja staje iako je upisano tek ${total} od ${n}.` }); break; }
      }
      f.push({ top: `odgovor: ${total}`, used: pos, buf, done: true, answer: total, hl: ["while total < n {"], say: `${total === n ? `${code("total")} je stigao do n = ${n}, pa uslov petlje više ne važi.` : "Petlja je prekinuta na kraju fajla."} Vraća se ${total}, posle ${calls(k)}.${pos < file.length ? ` Znakovi fajla od mesta ${pos} nisu ni pročitani.` : ""}` });
      if (total !== total0) throw new Error("bafer: pogrešan broj");
      return f;
    },
    draw: scene,
    article: [
      ["Ideja", `
        <p><code>read4</code> uvek piše u svoj niz od 4 mesta, a <code>buf</code> treba da dobije tačno onoliko koliko fali. Zato između njih stoji mali bafer: komad stigne u bafer, a odatle se prepiše onoliko koliko treba.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga je <code>buf[..total]</code> tačno prvih <code>total</code> znakova fajla. Krug dodaje min(got, n − total), pa <code>total</code> nikad ne pređe n. Petlja staje iz jednog od dva razloga: n je dostignuto, ili je fajl gotov. U oba slučaja je <code>total</code> = min(n, dužina fajla).</p>`],
      ["Kraj fajla", `
        <p>Uslov je <code>got &lt; 4</code>, a ne <code>got == 0</code>. Kad je fajl dužine deljive sa 4, poslednji pun komad ne kaže da je kraj, pa sledeći poziv vrati 0, a <code>take</code> je tada 0 i ništa se ne upisuje. Kad nije deljive, kratak komad je i kraj, pa se štedi jedan poziv.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše ⌈n/4⌉ + 1 poziva, i svaki znak se kopira dvaput.</p>
        <p><b>Memorija, O(1)</b>: 4 bajta na steku.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>read4</code> traži <code>&amp;mut [u8; 4]</code>, niz tačne dužine. Zato bafer mora da bude baš <code>[u8; 4]</code>, a ne deo <code>buf</code>.</li>
        <li><code>got.min(n - total)</code>: oduzimanje ne može da ode ispod nule, jer je u petlji <code>total &lt; n</code>.</li></ul>`],
    ],
  };

  // ---------- 3. direktno ----------
  const direct = {
    id: "direktno", tab: "3. Pravo u buf", name: "Pravo u buf, bafer samo za kraj", file: "direct_into_buf", best: true, technique: ["Simulation"], title: "Dok staju 4 znaka, read4 piše pravo u buf", height: 290, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Dok do n fale bar 4 mesta, <code>read4</code> dobije pravo deo <code>buf</code> i nema kopiranja. Tek za poslednjih 1 do 3 mesta komad ide u privremeni bafer, da višak ne pređe granicu n.",
    pro: "Svaki znak se kopira jednom, osim poslednjih do 3", con: "Dva dela koda umesto jedne petlje",
    why: [["Zašto je izabrano", "Isto vreme po složenosti, a u merenju najbrže za svako n od 10 naviše."], ["Zamka", "Poslednji komad ne sme pravo u buf: read4 bi upisao i iza n."]],
    frames({ file, n }) {
      const f = [], total0 = Math.min(n, file.length); let pos = 0, k = 0, total = 0, buf = fresh(n), told = 0;
      f.push({ top: top(0, 0), buf, hl: ["let mut total = 0;"], say: `Za sada nema bafera. Dok do n = ${n} fale bar 4 mesta, ${code("read4")} može da piše pravo u ${code("buf")}.` });
      let end = false;
      while (n - total >= 4) {
        const got = read4(file, pos); k++;
        buf = put(buf, total, file.slice(pos, pos + got));
        f.push({ top: top(k, total + got), used: pos + got, chunk: [pos, pos + got], buf, hot: [total, total + got], hl: ["let got = read4(chunk);"], say: `${n} − ${total} = ${n - total} ≥ 4, pa ${code("read4")} dobija mesta ${total}–${total + 3} u ${code("buf")} i upisuje ${got === 4 ? "4 znaka pravo tamo" : got ? `samo ${got}` : "ništa"}.${told++ ? "" : ` ${code("try_into")} pretvara ta četiri mesta u ${code("&mut [u8; 4]")}, tip koji ${code("read4")} traži; ništa se ne kopira.`}` });
        total += got; pos += got;
        if (got < 4) { f.push({ top: top(k, total), used: pos, buf, done: true, answer: total, hl: ["return total;"], say: `Komad je kraći od 4: fajl je gotov. Vraća se ${total}, posle ${calls(k)}, i nijedan znak nije kopiran dvaput.` }); end = true; break; }
      }
      if (!end) {
        if (total < n) {
          const got = read4(file, pos); k++;
          const b4 = [...file.slice(pos, pos + got)], take = Math.min(got, n - total);
          f.push({ top: top(k, total), used: pos + got, chunk: [pos, pos + got], b4, b4note: `vraća ${got}`, buf, hl: ["let take = read4(&mut buf4).min(n - total);"], say: `Do n fali još ${n - total} < 4. Kad bi ${code("read4")} pisao pravo u ${code("buf")}, ${got > n - total ? `upisao bi ${got} znaka, a ${got - (n - total)} preko granice n` : "moglo bi da prođe, ali to se unapred ne zna"}. Zato ovaj poslednji komad ide u privremeni bafer.` });
          buf = put(buf, total, b4.slice(0, take).join(""));
          f.push({ top: top(k, total + take), used: pos + got, b4, b4take: take, b4note: `uzima ${take}`, buf, hot: [total, total + take], hl: ["buf[total..total + take].copy_from_slice(&buf4[..take]);"], say: `U ${code("buf")} se prepišu ${take} ${plural(take, "znak", "znaka", "znakova")}${got > take ? `, a ${got - take} ostaje u baferu i nestaje sa njim` : ""}.` });
          total += take; pos += got;
        }
        f.push({ top: `odgovor: ${total}`, used: pos, buf, done: true, answer: total, hl: ["if total < n {"], say: `Vraća se ${total}, posle ${calls(k)}. Kroz bafer je prošlo najviše 3 znaka; svi ostali su upisani pravo na svoje mesto.` });
      }
      if (total !== total0) throw new Error("direktno: pogrešan broj");
      return f;
    },
    draw: scene,
    article: [
      ["Ideja", `
        <p>Bafer postoji samo zbog jedne opasnosti: <code>read4</code> uvek sme da upiše 4 znaka, a <code>buf</code> iza n nije naš. Dok do n ima bar 4 mesta, te opasnosti nema, pa nema ni razloga za bafer. Tek poslednji, nepotpun komad mora kroz njega.</p>`],
      ["Zašto je tačno", `
        <p>U prvoj petlji važi <code>n − total ≥ 4</code>, pa je <code>buf[total..total + 4]</code> ceo pre granice n. Ako <code>read4</code> vrati manje od 4, fajl je gotov, i <code>total</code> je tačno dužina fajla, manja od n. Ako petlja izađe normalno, fali 0 do 3 znaka, i oni idu kao u drugom rešenju, kroz bafer i sa <code>min</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše ⌊n/4⌋ + 1 poziva. Svaki znak se kopira jednom (to radi <code>read4</code>), osim poslednjih 1–3 koji idu kroz bafer.</p>
        <p><b>Memorija, O(1)</b>.</p>`],
      ["Zašto je brže", `
        <p>Kopiranje 4 bajta je samo po sebi jeftino, ali drugo rešenje u svakom krugu ima i <code>min</code>, i sečenje <code>buf</code> sa proverom granica, i kopiranje promenljive dužine. Ovde krug ima samo poziv i jedno poređenje. U merenju drugo rešenje za n od 100 naviše traje oko trećinu duže.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(&amp;mut buf[total..total + 4]).try_into()</code> pretvara isečak od 4 elementa u <code>&amp;mut [u8; 4]</code>. Dužina se proverava pri izvršavanju, pa je rezultat <code>Result</code>; <code>unwrap</code> tu nikad ne padne, jer je isečak tačno 4 dugačak. Vidi <a href="../../concepts/try-from.html">try_from</a>.</li>
        <li>Ista stvar ima i ime: <code>buf[total..].first_chunk_mut::&lt;4&gt;()</code> vraća <code>Option&lt;&amp;mut [u8; 4]&gt;</code>.</li>
        <li><code>impl FnMut</code> u potpisu znači da prevodilac napravi posebnu verziju funkcije za svako zatvorenje, pa se poziv <code>read4</code> može ugraditi na mesto poziva. Vidi <a href="../../concepts/impl-fn.html">impl Fn</a>.</li></ul>`],
    ],
  };

  LC.start({
    number: 157, title: "Read N Characters Given Read4", difficulty: "Lako", url: "https://leetcode.com/problems/read-n-characters-given-read4/",
    meta: {
      date: "2026-12-17",
      card: "citanje-u-delovima",
      summary: "Od komada po 4 znaka sastavi tačno n znakova fajla. Premium zadatak.",
      topics: ["Chunked reading"],
      techniques: ["Simulation"],
      structures: ["Array", "Vec"],
      rust: ["copy_from_slice", "extend", "impl Fn", "try_from"],
    },
    input: {
      fields: [{ id: "file", label: "fajl", size: 22 }, { id: "n", label: "n", size: 3 }],
      presets: [
        { label: "n usred komada", values: { file: "abcdefghij", n: "7" } },
        { label: "LeetCode 1", values: { file: "abc", n: "4" } },
        { label: "LeetCode 2", values: { file: "abcde", n: "5" } },
        { label: "LeetCode 3", values: { file: "abcdABCD1234", n: "12" } },
        { label: "LeetCode 4", values: { file: "leetcode", n: "5" } },
        { label: "Dug fajl, malo n", values: { file: "abcdefghijklmnopqrst", n: "2" } },
      ],
      parse(v) {
        const file = v.file.replace(/^"(.*)"$/, "$1");
        if (!/^[A-Za-z0-9]{1,20}$/.test(file)) throw new Error("fajl: za prikaz od 1 do 20 slova ili cifara.");
        if (!/^\s*\d+\s*$/.test(v.n) || +v.n < 1 || +v.n > 24) throw new Error("n: za prikaz ceo broj od 1 do 24.");
        return { file, n: +v.n };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), len = 1 + r(20);
        return { file: Array.from({ length: len }, () => "abcdefgh0123"[r(12)]).join(""), n: 1 + r(24) };
      },
      valid: ({ file, n }, ans) => ans === Math.min(n, file.length),
    },
    scenes: [task, all, copy, direct],
    compare: {
      nLabel: "n, traženih znakova",
      layouts: [["same", "fajl ima tačno n znakova"], ["max_file", "fajl ima 500 znakova"]],
      benchNote: "Vreme jednog poziva <code>read</code>, uz pravljenje izvora. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi fajl i n umanjeno za 0 do 3, da se ostatak deljenja sa 4 menja. n = 1.000 kod fajla od n znakova je preko ograničenja (500) i stoji samo radi oblika krive.",
      verdictTitle: "Izabrano: pravo u buf",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), v = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1000 ? `${v(ns)} ns` : `${v(ns / 1000)} µs`);
        const a = at("same", 500), b = at("max_file", 10), c = at("max_file", 500);
        const loses = ["same", "max_file"].flatMap((l) => bench[l].filter((r) => r.buffer_and_copy < r.direct_into_buf * 0.97).map((r) => `n = ${r.n}: ${t(r.direct_into_buf)} prema ${t(r.buffer_and_copy)}`));
        return `<p>Čita samo onoliko koliko treba, i svaki znak upiše jednom. Za fajl od 500 znakova i n = 500 ${t(a.direct_into_buf)}.</p>
        <ul><li><b>Zašto ne bafer pa kopija:</b> isti broj poziva <code>read4</code>, ali svaki znak kopira dvaput. Za n = 500 ${t(a.buffer_and_copy)}, ${v(a.buffer_and_copy / a.direct_into_buf)} puta duže.</li>
        <li><b>Zašto ne ceo fajl:</b> radi isto bez obzira na n. Za fajl od 500 znakova i n = 10 traje ${t(b.read_all_then_copy)}, prema ${t(b.direct_into_buf)}; tek kad n dostigne ceo fajl razlika padne na ${v(c.read_all_then_copy / c.direct_into_buf)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `od bafera pa kopije, za više od 3 % na: ${loses.join("; ")}. Tu je ceo posao jedan ili dva poziva, pa razlika od nanosekunde ili dve nije stvarna prednost.` : "nigde za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Šta se zapravo meri", `
          <p>Sva tri rešenja zovu isti <code>read4</code>, koji sam kopira do 4 bajta. Razlika je u tome šta se radi sa tim bajtovima posle: drugo rešenje ih kopira još jednom, a prvo ih još i čuva u vektoru, i čita fajl do kraja.</p>
          <table><thead><tr><th>rešenje</th><th>poziva read4</th><th>kopija po znaku</th><th>memorija</th></tr></thead><tbody>
          <tr><td>ceo fajl</td><td>⌊m/4⌋ + 1</td><td>3 (read4, Vec, buf)</td><td>O(m)</td></tr>
          <tr><td>bafer, pa kopija</td><td>do ⌈n/4⌉ + 1</td><td>2</td><td>4 bajta</td></tr>
          <tr><td>pravo u buf</td><td>do ⌊n/4⌋ + 1</td><td>1, osim poslednjih do 3</td><td>4 bajta</td></tr></tbody></table>`],
        ["U pravom programu", `
          <p>Ovo je tačno ono što radi <code>std::io::Read::read_exact</code>: ponavlja <code>read</code> dok ne skupi traženo, a <code>read</code> piše pravo u odredišni isečak. Bafer kao u drugom rešenju postoji u <code>BufReader</code>-u, i služi kad se čita mnogo malih komada. Vidi <a href="../../concepts/citanje-u-delovima.html">čitanje u delovima</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prepis znak po znak</b> iz bafera u <code>buf</code>, petljom. Isto što i drugo rešenje, sa petljom umesto <code>copy_from_slice</code>.</li>
          <li><b>Čitanje dok <code>read4</code> ne vrati 0</b> umesto dok ne vrati manje od 4. Isto, uz jedan poziv više kad fajl nije deljiv sa 4.</li></ul>`],
      ],
    },
  });
})();
