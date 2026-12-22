// Bitwise AND of Numbers Range: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${fmt(n)} ${plural(n, "broj", "broja", "brojeva")}`;
  const spots = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX = 2 ** 31 - 1;

  // ---------- račun ----------
  // Brojevi su ispod 2^31, a stepeni dvojke ispod 2^53, pa se bitovi čitaju deljenjem.
  const bit = (v, p) => Math.floor(v / 2 ** p) % 2;
  const and = (a, b) => (a & b) >>> 0;
  const length = (v) => (v ? v.toString(2).length : 1);
  /** Najviše mesto na kom se krajevi razlikuju, ili −1 kad su isti. */
  const firstDiff = ({ left, right }) => range(31).reverse().find((p) => bit(left, p) !== bit(right, p)) ?? -1;
  /** Najmanji broj opsega sa jedinicom na tom mestu: tu se pređe sa 0 1…1 na 1 0…0. */
  const crossing = (q) => { const d = firstDiff(q); return d < 0 ? null : Math.floor(q.right / 2 ** d) * 2 ** d; };
  const answerOf = (q) => { const d = firstDiff(q) + 1; return Math.floor(q.right / 2 ** d) * 2 ** d; };

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const NAME = 150, H = 27;
  /** Koliko mesta se crta: bar osam, a po potrebi i svih 31. */
  const wide = (q) => Math.max(8, length(q.right));
  const pitch = (w) => Math.min(38, Math.floor(590 / w));
  const X = (p, w) => (W - NAME - w * pitch(w)) / 2 + NAME + (w - 1 - p) * pitch(w);
  const bitCell = (key, p, y, w, v, state) => mark.cell(key, X(p, w), y, pitch(w) - 2, H, v, { size: pitch(w) > 25 ? 16 : 12, state });
  const places = (y, w) => range(w).map((p) => label("pl" + p, X(p, w) + (pitch(w) - 2) / 2, y, p, { anchor: "middle", size: 10 }));
  const name = (key, y, w, t) => label(key, X(w - 1, w) - 9, y + 18, t, { anchor: "end", size: 13 });
  /** Jedan broj: natpis levo i bitovi. `look(p)` daje stanje mesta. */
  const row = (key, y, w, t, v, look) => [name(key + "n", y, w, t), ...range(w).map((p) => bitCell(`${key}_${p}`, p, y, w, bit(v, p), look(p)))];

  // ---------- 0. zadatak ----------
  /** Redovi za prikaz: ceo opseg do deset brojeva, inače krajevi i prelaz, a null je preskočen deo. */
  function shownRows(q) {
    const { left, right } = q;
    if (right - left < 10) return range(right - left + 1).map((i) => left + i);
    const x = crossing(q), keep = [...new Set([left, left + 1, x - 1, x, right - 1, right])].filter((v) => v >= left && v <= right).sort((a, b) => a - b);
    return keep.flatMap((v, i) => (i && v - keep[i - 1] > 1 ? [null, v] : [v]));
  }
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ostaje samo zajednički početak", height: 430,
    lead: "Data su dva cela broja, <code>left</code> i <code>right</code>. Vrati presek po bitovima (AND) svih brojeva od <code>left</code> do <code>right</code>, računajući i oba kraja.",
    frames(q) {
      const { left, right } = q, f = [], d = firstDiff(q), w = wide(q), ans = answerOf(q), ends = and(left, right), x = crossing(q);
      if (d < 0) {
        f.push({ say: `Opseg ima samo jedan broj, ${fmt(left)}. Traži se presek svih brojeva opsega, dakle njega samog.`, note: "jedan broj u opsegu" });
        f.push({ prefix: true, done: true, answer: left, note: `odgovor: ${fmt(left)}`, say: `Nema sa čim da se preseče, pa se nijedan bit ne gasi. Odgovor je <b>${fmt(left)}</b>.` });
        return f;
      }
      f.push({ note: `${numbers(right - left + 1)} u opsegu`, say: `Opseg od ${fmt(left)} do ${fmt(right)} ima ${numbers(right - left + 1)}. Svaki red je jedan od njih, zapisan u bitovima${right - left >= 10 ? "; tačkice su preskočeni redovi" : ""}. U preseku je 1 samo ona kolona u kojoj <b>svi</b> redovi imaju 1.` });
      const wrong = range(w).filter((p) => bit(ends, p) !== bit(ans, p));
      f.push({ ends: true, wrong, note: ends === ans ? "presek krajeva, ovde slučajno tačan" : "presek krajeva nije odgovor", say: ends === ans ? `Zamka: deluje kao da je dovoljno preseći samo krajeve. Ovde se to i poklopi, jer ispod prve razlike nemaju nijednu zajedničku jedinicu. Za 45 i 53 se ne poklapa: dobije se 37 umesto 32.`
        : `Zamka: presek samo krajeva daje ${fmt(ends)}, a to <b>nije</b> odgovor. Na ${wrong.length > 1 ? "mestima" : "mestu"} ${join(wrong)} oba kraja imaju 1, ali broj ${fmt(x)} između njih tu ima 0.` });
      const top = Math.floor(right / 2 ** (d + 1));
      f.push({ prefix: true, note: top ? "početak je svuda isti" : "sve jedinice su iza prve razlike", say: top ? `Krajevi počinju istim bitovima, do mesta ${d + 1}. Brojevi sa istim početkom stoje u brojanju jedan do drugog. Zato i svaki broj između ima taj početak, i on prolazi kroz presek netaknut.`
        : `Na mestu ${d} se krajevi već razlikuju, a iznad njega su samo nule. Zajednički početak je dakle prazan.` });
      f.push({ prefix: true, diff: true, note: `prva razlika: mesto ${d}`, say: `Prva razlika sleva je na mestu ${d}. Manji kraj tu ima 0, a veći 1; obrnuto ne može, jer je početak isti, pa veći broj mora da ima jedinicu. Negde u opsegu se zato na tom mestu prešlo sa 0 na 1.` });
      f.push({ prefix: true, cross: true, note: `prelaz: ${fmt(x - 1)} i ${fmt(x)}`, say: d ? `Prelaz je između ${fmt(x - 1)} i ${fmt(x)}. Pre njega su iza nule same jedinice, a posle njega iza jedinice same nule, kao kad 1999 pređe u 2000. <b>Ova dva suseda nemaju nijednu zajedničku jedinicu od mesta ${d} do mesta 0.</b>`
        : `Razlikuje se samo poslednje mesto, pa su ${fmt(x - 1)} i ${fmt(x)} ceo opseg. Jedan tu ima 0, a drugi 1.` });
      f.push({ prefix: true, done: true, answer: ans, note: `odgovor: ${fmt(ans)}`, say: `Već ta dva broja gase ${d ? `sve od mesta ${d} nadesno` : "poslednje mesto"}, i ostali više nemaju šta da promene. ${top ? "Ostaje zajednički početak, a iza njega nule" : "Zajedničkog početka nema, pa ostaju same nule"}: <b>${fmt(ans)}</b>. Nije važno koliko brojeva ima u opsegu.` });
      return f;
    },
    draw(f, q) {
      const w = wide(q), d = firstDiff(q), x = crossing(q), rows = shownRows(q), out = places(16, w);
      rows.forEach((v, i) => {
        const y = 24 + i * 31;
        if (v == null) return out.push(label("gap" + i, X(w - 1, w) - 30, y + 19, "…", { anchor: "end" }));
        const end = v === q.left || v === q.right;
        out.push(...row("r" + v, y, w, fmt(v), v, (p) => {
          if (f.ends) return end ? (f.wrong.includes(p) ? "compare" : "seen") : f.wrong.includes(p) && v === x ? "active" : "dim";
          if (f.done) return p > d ? "seen" : "dim";
          if (f.cross) return p > d ? "seen" : v === x || v === x - 1 ? (bit(v, p) ? "active" : "compare") : "dim";
          if (f.diff) return p > d ? "seen" : p === d ? (bit(v, p) ? "active" : "compare") : "idle";
          if (f.prefix) return p > d ? "seen" : "idle";
          return bit(v, p) ? "seen" : "idle";
        }));
      });
      const y = 24 + rows.length * 31 + 14;
      if (f.ends) out.push(...row("e", y, w, "left & right", and(q.left, q.right), (p) => (f.wrong.includes(p) ? "compare" : "seen")));
      if (f.done) out.push(...row("z", y, w, "presek", f.answer, (p) => (p > d ? "found" : "idle")));
      out.push(center("note", y + 56, f.note));
      return out;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Presek po bitovima (AND, u Rustu ${code("&")}) ostavlja jedinicu samo tamo gde je imaju oba broja. Ovde se presecaju svi brojevi opsega, pa jedinica ostaje samo ako je na tom mestu imaju baš svi:</p>
        <pre>left = 5, right = 7            ->  4   (101, 110, 111)
left = 0, right = 0            ->  0
left = 1, right = 2147483647   ->  0</pre>`],
      ["Ključno zapažanje", `
        <p>Odgovor je <b>zajednički početak binarnih zapisa krajeva, dopunjen nulama</b>. Dokaz ima dva dela.</p>
        <ul><li><b>Početak ostaje.</b> Svi brojevi sa istim početkom čine jedan neprekinut komad brojanja, kao što su svi brojevi od 2000 do 2999 oni koji počinju dvojkom. Ako su u tom komadu oba kraja, u njemu je i sve između.</li>
        <li><b>Ostalo se gasi.</b> Na mestu prve razlike manji kraj ima 0, a veći 1. Najmanji broj opsega koji tu ima 1 je početak, pa 1, pa same nule. Broj pre njega je početak, pa 0, pa same jedinice. Na svakom od tih mesta jedan od njih dvojice ima nulu.</li></ul>
        <p>Oba broja iz drugog dela su zaista u opsegu: prvi nije veći od većeg kraja, a njegov prethodnik nije manji od manjeg.</p>`],
      ["Zašto nije dovoljno preseći krajeve", `
        <p>Ispod prve razlike oba kraja smeju da imaju jedinicu na istom mestu. Između njih tada postoji broj koji je tu nema, a presek krajeva ga ne vidi. Za 45 i 53 tako ispadne 37, a tačno je 32.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>${code("0 <= left <= right <= 2^31 - 1")}. Negativnih brojeva nema, pa najviši bit tipa ${code("i32")}, koji nosi znak, uvek ostaje 0.</li>
        <li>Opseg ume da ima i preko dve milijarde brojeva.</li></ul>`],
      ["Zamke", `
        <ul><li><b>left = 0.</b> Nula gasi sve, i odgovor je 0.</li>
        <li><b>left = right.</b> Razlike nema, i odgovor je sam taj broj. Formula koja traži „mesto prve razlike“ mora to da podnese.</li>
        <li><b>Opseg koji pređe stepen dvojke.</b> Zapisi krajeva tada nisu iste dužine, pa zajedničkog početka nema. Odgovor je uvek 0.</li>
        <li><b>right = 2<sup>31</sup> − 1.</b> Posle poslednjeg broja ručno uvećan brojač izlazi iz tipa.</li></ul>`],
    ],
  };

  // ---------- 1. broj po broj ----------
  /** Brojevi koji se prikazuju: svi, ili samo oni gde se presek promeni. `last` je poslednji koji petlja obradi. */
  function bruteSteps({ left, right }) {
    const at = [];
    for (let p = 0; p < 31; p++) if (bit(left, p)) { const v = (Math.floor(left / 2 ** p) + 1) * 2 ** p; if (v <= right) at.push(v); }
    const acc = (v) => answerOf({ left, right: v }), changes = [...new Set(at)].sort((a, b) => a - b);
    const last = left === 0 ? 0 : changes.find((v) => acc(v) === 0) ?? right;
    const list = last - left < 10 ? range(last - left + 1).map((i) => left + i) : [...new Set([left, left + 1, ...changes.filter((v) => v <= last), last])].sort((a, b) => a - b);
    return { last, list, acc };
  }
  const brute = {
    id: "broj_po_broj", tab: "1. Broj po broj", name: "Broj po broj", file: "brute_force", technique: ["Brute force"], title: "Preseci redom sve brojeve opsega", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Presek kreće od manjeg kraja i redom se preseca sa svakim brojem do većeg. Ako padne na nulu, dalje nema šta da se promeni, pa petlja staje.",
    pro: "Radi tačno ono što piše u zadatku, i ne traži nikakav dokaz", con: "Opseg od milijardu brojeva obilazi ceo, iako je odgovor odavno poznat",
    why: [["Prednost", "Služi kao uzor: ostala rešenja se u testovima porede sa njim."], ["Mana", "Od 2<sup>30</sup> do 2<sup>31</sup> − 1 ima 1.073.741.824 kruga, a nijedan ne promeni ništa."]],
    frames(q) {
      const { left, right } = q, { last, list, acc } = bruteSteps(q), f = [], w = wide(q), total = right - left + 1, LOOP = ["common &= x;"];
      f.push({ common: left, seen: 0, hl: ["let mut common = left;"], say: `Presek kreće od ${fmt(left)}. Iz njega bitovi mogu samo da nestaju: presek nikad ne pali ono što je ugašeno.` });
      let was = null, quiet = 0;
      for (const x of list) {
        const before = was == null ? left : acc(was), after = acc(x), off = range(w).filter((p) => bit(before, p) && !bit(after, p)), skip = was == null ? 0 : x - was - 1;
        const jump = skip ? `${numbers(skip)} između ne ${plural(skip, "menja", "menjaju", "menja")} ništa, pa ovde ${plural(skip, "nije prikazan", "nisu prikazana", "nije prikazano")}. ` : "";
        f.push({ common: before, x, next: after, off, seen: x - left + 1, hl: LOOP, say: was == null ? `Prvi broj je ${fmt(x)}, sam početak. Presek broja sa sobom je on sam.` : off.length ? `${jump}Broj ${fmt(x)} ima ${off.length > 1 ? "nule na mestima" : "nulu na mestu"} ${join(off)}, pa se ${off.length > 1 ? "tamošnje jedinice gase" : "ta jedinica gasi"}. Presek je sada ${fmt(after)}.`
          : `${jump}${quiet++ === 0 ? `Broj ${fmt(x)} ne gasi ništa: gde presek ima 1, ima i on.` : quiet === 2 ? `Ni ${fmt(x)} ne menja ništa. Krug se ipak plaća.` : `Broj ${fmt(x)}: presek ostaje ${fmt(after)}.`}` });
        was = x;
      }
      const ans = acc(last), done = last - left + 1;
      f.push({ common: ans, seen: done, done: true, answer: ans, hl: [ans === 0 ? "if common == 0 {" : "for x in left..=right {"], say: ans === 0 ? `Presek je 0 i više ne može da se promeni, pa se petlja prekida. Obrađeno: ${fmt(done)} od ${fmt(total)}. Odgovor je <b>0</b>.` : `Opseg je završen posle ${fmt(done)} ${plural(done, "kruga", "kruga", "krugova")}. Odgovor je <b>${fmt(ans)}</b>.` });
      return f;
    },
    draw(f, q) {
      const w = wide(q), total = q.right - q.left + 1, out = places(16, w);
      out.push(...row("a", 26, w, "common", f.common, (p) => (f.done ? "found" : f.off?.includes(p) ? "compare" : bit(f.common, p) ? "seen" : "idle")));
      if (f.x != null) {
        out.push(...row("x", 66, w, `x = ${fmt(f.x)}`, f.x, (p) => (f.off.includes(p) ? "compare" : bit(f.x, p) ? "active" : "idle")));
        out.push(...row("b", 118, w, "common & x", f.next, (p) => (f.off.includes(p) ? "compare" : bit(f.next, p) ? "found" : "idle")));
      }
      out.push(label("pr", 60, 196, `obrađeno ${fmt(f.seen)} od ${fmt(total)}`), mark.cell("track", 60, 206, 640, 18, ""), mark.cell("fill", 60, 206, Math.max(1, (640 * f.seen) / total), 18, "", { state: f.done ? "found" : "active" }));
      out.push(center("c", 268, f.done ? `odgovor: ${fmt(f.common)}` : `presek do sada: ${fmt(f.next ?? f.common)}`, 19));
      return out;
    },
    article: [
      ["Ideja", `
        <p>${concept("gruba-sila", "Gruba sila")}: definicija prepisana u petlju. Jedini dodatak je prekid kad presek padne na nulu.</p>`],
      ["Kada prekid pomaže", `
        <p>Presek padne na nulu tek kad opseg pređe stepen dvojke veći od ${code("left")}. Za opseg od 1 do 2<sup>31</sup> − 1 to je već drugi broj, i petlja stane odmah.</p>
        <p>Kad krajevi imaju isti najviši bit, nula se nikad ne pojavi. Tada se obilazi ceo opseg.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga je ${code("common")} presek svih brojeva od ${code("left")} do ${code("x")}. Redosled presecanja nije važan, a nula presečena sa bilo čim ostaje nula, pa prekid ne menja odgovor.</p>`],
      ["Zamka: kraj tipa", `
        <p>Petlja ${code("while x <= right { ...; x += 1; }")} ne radi za ${code("right = i32::MAX")}. Posle poslednjeg broja ${code("x += 1")} izlazi iz tipa: razvojna verzija prekine program, a obična se vrati na najmanji negativan broj i nastavi. Opseg ${code("left..=right")} taj slučaj ume da završi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, gde je n broj brojeva u opsegu. Zapis krajeva ima najviše 31 bit, pa je u odnosu na veličinu ulaza ovo eksponencijalno. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("left..=right")} uključuje i desni kraj; ${code("left..right")} ga ne bi uključio.</li>
        <li>${code("&=")} je presek i upis u jednom potezu. Vidi ${concept("operacije-nad-bitovima", "Operacije nad bitovima")}.</li></ul>`],
    ],
  };

  // ---------- 2. pomeranje oba kraja ----------
  const shift = {
    id: "pomeranje", tab: "2. Pomeranje krajeva", name: "Pomeranje krajeva", file: "shift_both", technique: ["Digit by digit"], title: "Odbacuj poslednji bit dok se krajevi ne izjednače", height: 300,
    time: "O(w)", space: "O(1)",
    lead: "Oba kraja gube po jedan najniži bit, sve dok ne postanu isti broj. Ono što je ostalo je zajednički početak, a broj odbačenih mesta kaže koliko nula treba dopisati.",
    pro: "Iz koda se vidi šta radi: traži zajednički početak", con: "Jedan krug za svako mesto koje se gasi, i kad su tu same nule",
    why: [["Prednost", "Najlakše za proveru, i radi za bilo koju osnovu, ne samo za 2."], ["Mana", "Kad je prva razlika na mestu 29, treba 30 krugova."]],
    frames(q) {
      const { left, right } = q, f = [], d = firstDiff(q) + 1, BODY = ["low >>= 1;", "high >>= 1;", "dropped += 1;"];
      f.push({ k: 0, hl: ["let (mut low, mut high) = (left, right);", "let mut dropped = 0;"], say: d ? "Gore je manji kraj, dole veći. Poređenje ide nad celim brojevima, a ne bit po bit." : "Oba kraja su isti broj." });
      let same = false;
      for (let k = 1; k <= d; k++) {
        const a = bit(left, k - 1), b = bit(right, k - 1), trap = a === b && !same;
        if (trap) same = true;
        f.push({ k, hl: BODY, say: k === 1 && trap ? `${fmt(left)} i ${fmt(right)} nisu isti, pa oba gube poslednji bit. Kod oba je to bilo ${a}, i svejedno otpada: iznad njega postoji razlika, pa neki broj između ima drugačiji bit.`
          : trap ? `Na mestu ${k - 1} oba imaju ${a}, a ipak se odbacuje: ostaci su i dalje različiti.`
            : k === 1 ? `${fmt(left)} i ${fmt(right)} nisu isti, pa oba gube poslednji bit: ${a} i ${b}.` : `I dalje različiti, ${k === d ? "pa otpada i" : "otpada"} mesto ${k - 1}. Odbačeno je ${k}.` });
      }
      const top = Math.floor(left / 2 ** d), ans = answerOf(q);
      f.push({ k: d, equal: true, hl: ["while low != high {"], say: d ? `Sada su oba ${fmt(top)}. ${top ? "To je zajednički početak" : "Zajedničkog početka nema"}, a odbačeno je ${spots(d)}.` : `Uslov petlje odmah nije ispunjen: ${fmt(left)} je jednako ${fmt(right)}. Ništa nije odbačeno.` });
      f.push({ k: d, equal: true, done: true, answer: ans, hl: ["low << dropped"], say: d ? `Početak se vrati na svoje mesto, a zdesna uđe ${d} ${plural(d, "nula", "nule", "nula")}. Odgovor je <b>${fmt(ans)}</b>.` : `Pomeranje za nula mesta ne menja ništa. Odgovor je <b>${fmt(ans)}</b>.` });
      return f;
    },
    draw(f, q) {
      const w = wide(q), out = places(16, w), now = (v) => Math.floor(v / 2 ** f.k);
      const line = (key, y, t, v) => {
        out.push(name(key + "n", y, w, `${t} = ${fmt(now(v))}`));
        for (let p = 0; p < w; p++) {
          const from = p + f.k;
          out.push(from < w ? bitCell(key + from, p, y, w, bit(v, from), f.equal ? "found" : bit(q.left, from) !== bit(q.right, from) ? "compare" : p === 0 ? "active" : "seen") : bitCell(`${key}g${p}`, p, y, w, 0, "ghost"));
        }
      };
      line("a", 30, "low", q.left);
      line("b", 72, "high", q.right);
      out.push(center("d", 138, `odbačeno mesta: ${f.k}`, 16));
      if (f.done) out.push(...row("z", 170, w, "low << dropped", f.answer, (p) => (p >= f.k ? "found" : "idle")));
      out.push(center("c", 250, f.done ? `odgovor: ${fmt(f.answer)}` : f.equal ? "low = high" : "low ≠ high", 19));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Kad se od oba zapisa redom odseca poslednja cifra, u jednom trenutku ostane ono što im je zajedničko. Isto bi radilo i u dekadnom zapisu: 2047 i 2051 posle dva odsecanja postanu 20. Vidi ${concept("cifra-po-cifra", "Cifra po cifra")}.</p>`],
      ["Zašto je tačno", `
        <p>Petlja staje prvi put kad su ostaci jednaki. To je baš kad je odbačeno i najviše mesto na kom se krajevi razlikuju. Iznad njega su zapisi isti, pa je ostatak ceo zajednički početak. U odgovoru su na odbačenim mestima nule, a njih dopiše pomeranje ulevo.</p>`],
      ["Zamka: porediti samo poslednji bit", `
        <p>Uslov mora da bude ${code("low != high")}. Ako se poredi samo poslednji bit, petlja stane čim se on slučajno poklopi. Za 45 i 53 to je već na početku, jer su oba neparna, pa bi ispalo da se ne gasi ništa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w)</b>, gde je w broj bitova: krugova ima koliko i mesta koja se gase, najviše 31. Od dužine opsega ne zavisi. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code(">>=")} kod tipa sa znakom dopisuje znak. Ulazi nisu negativni, pa ovde ulaze nule. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</li>
        <li>${code("low << dropped")} sme samo dok je ${code("dropped")} manji od 32. Ovde je najviše 31, jer posle toliko pomeranja oba broja postanu nula.</li>
        <li>Potpis daje ${code("left")} i ${code("right")} kao nepromenljive, pa se prave dve lokalne promenljive.</li></ul>`],
    ],
  };

  // ---------- 3. brisanje najnižeg bita ----------
  const clear = {
    id: "brisanje", tab: "3. Brisanje najnižeg bita", name: "Brisanje najnižeg bita", file: "clear_lowest", technique: ["Clearing the lowest set bit"], title: "Od većeg kraja briši jedinice dok ne padne do manjeg", height: 330,
    time: "O(w)", space: "O(1)",
    lead: "Dok je veći broj iznad <code>left</code>, njegova najniža jedinica sigurno nije u odgovoru, pa se briše. Kad padne na <code>left</code> ili ispod njega, ostao je zajednički početak.",
    pro: "Nule preskače, i kod je najkraći", con: "Broj krugova zavisi od broja jedinica, pa procesor teško predviđa kraj petlje",
    why: [["Prednost", "Za opseg koji počinje i završava blizu stepena dvojke, jedan ili dva kruga."], ["Mana", "Kad su na kraju većeg broja same jedinice, krugova ima koliko i kod pomeranja."]],
    frames(q) {
      const { left, right } = q, f = [], BODY = ["high &= high - 1;"];
      let high = right, n = 0;
      f.push({ high, hl: ["let mut high = right;"], say: `Manji kraj se ne menja. Od većeg, ${fmt(right)}, brisaće se jedinice koje ne mogu da budu u odgovoru, jedna po jedna zdesna.` });
      while (high > left) {
        const low = range(31).find((p) => bit(high, p)), next = and(high, high - 1);
        if (!n) f.push({ high, low, minus: high - 1, hl: ["while high > left {"], say: `${fmt(high)} je veće od ${fmt(left)}, pa je i ${fmt(high - 1)} u opsegu. Najniža jedinica broja ${fmt(high)} je na mestu ${low}, a ${fmt(high - 1)} tu ima 0. Zato u preseku svih ta jedinica ne može da ostane.` });
        f.push({ high, low, minus: high - 1, next, hl: BODY, say: !n ? `Presek ta dva broja briše baš tu jedinicu, i ništa drugo. Ostaje ${fmt(next)}.` : `${fmt(high)} je i dalje veće od ${fmt(left)}. Briše se jedinica sa mesta ${low}, i ostaje ${fmt(next)}.` });
        high = next; n++;
      }
      f.push({ high, n, done: true, answer: high, hl: high < left ? ["while high > left {", "pub fn range_bitwise_and"] : ["while high > left {"], say: !n ? `Krajevi su isti, pa se petlja ni ne pokrene. Odgovor je <b>${fmt(high)}</b>.` : `${fmt(high)} nije veće od ${fmt(left)}, i petlja staje posle ${n} ${plural(n, "kruga", "kruga", "krugova")}. Odgovor je <b>${fmt(high)}</b>.${high < left ? ` Zamka: odgovor je <b>manji</b> od ${fmt(left)}. Sa uslovom ${code("high != left")} brisanje bi se nastavilo do nule, i tu bi petlja ostala zauvek.` : ""}` });
      return f;
    },
    draw(f, q) {
      const w = wide(q), out = places(16, w), part = (p) => f.low != null && p <= f.low;
      out.push(...row("l", 26, w, `left = ${fmt(q.left)}`, q.left, () => "dim"));
      out.push(...row("h", 68, w, `high = ${fmt(f.high)}`, f.high, (p) => (f.done ? "found" : part(p) ? "compare" : bit(f.high, p) ? "seen" : "idle")));
      if (f.minus != null) out.push(...row("m", 110, w, "high − 1", f.minus, (p) => (part(p) ? "compare" : bit(f.minus, p) ? "seen" : "idle")));
      if (f.next != null) out.push(...row("n", 168, w, "presek", f.next, (p) => (p === f.low ? "active" : part(p) ? "dim" : bit(f.next, p) ? "found" : "idle")));
      out.push(center("c", 240, f.done ? `${fmt(f.high)} ${f.high === q.left ? "=" : "<"} ${fmt(q.left)}` : `${fmt(f.high)} > ${fmt(q.left)}`, 18), center("a", 280, f.done ? `odgovor: ${fmt(f.high)}` : f.next != null ? `novo high: ${fmt(f.next)}` : "", 19));
      return out;
    },
    article: [
      ["Ideja", `
        <p>${code("high & (high - 1)")} je broj bez svoje najniže jedinice; o tome govori stranica ${concept("brisanje-najnizeg-bita", "Brisanje najnižeg bita")}. Isti potez broji jedinice u zadatku ${problem("0191", "number_of_1_bits", "Number of 1 Bits")}. Ovde se ne ide do nule, nego dok broj ne siđe do manjeg kraja.</p>`],
      ["Zašto jedinica sme da se obriše", `
        <p>Dok je ${code("high")} veći od ${code("left")}, u opsegu je i ${code("high - 1")}. Najniža jedinica broja ${code("high")} u njemu je nula. Presek svih brojeva zato tu mora da ima nulu, a desno od nje je već i ${code("high")} nema.</p>`],
      ["Zašto se staje baš na početku", `
        <p>Brisanje ide zdesna, i dira samo mesta do prve razlike. Dok jedinica na mestu prve razlike stoji, ${code("high")} je veći od ${code("left")}, jer je početak isti, a na tom mestu je 1 prema 0. Kad i ona nestane, ostaje početak sa nulama iza, a to nije veće od ${code("left")}. Petlja zato ne staje ni pre ni kasnije.</p>`],
      ["Zamka: uslov petlje", `
        <p>Odgovor je često manji od ${code("left")}: za 45 i 53 je 32. Uslov ${code("high != left")} ga preskoči. Brisanje onda stigne do nule, a ${code("0 & -1")} je opet nula, pa se petlja ne završi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w):</b> jedan krug po jedinici većeg kraja od mesta prve razlike nadesno. U proseku ih je oko polovine, ali najviše ih je koliko i mesta. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("high - 1")} nikad ne izlazi iz tipa: petlja se izvršava samo kad je ${code("high > left >= 0")}, dakle za broj od 1 naviše.</li>
        <li>${code("high &= high - 1")} prvo izračuna desnu stranu. Zagrade oko nje ne trebaju.</li></ul>`],
    ],
  };

  // ---------- 4. najviša razlika ----------
  const direct = {
    id: "razlika", tab: "4. Najviša razlika", name: "Najviša razlika", file: "highest_difference", best: true, technique: ["XOR"], title: "XOR pokaže prvu razliku, a maska obriše ostatak", height: 360,
    time: "O(1)", space: "O(1)",
    lead: "XOR ima jedinicu baš tamo gde se krajevi razlikuju. Broj nula ispred prve takve jedinice kaže dokle ide zajednički početak, pa se ostatak obriše jednom maskom.",
    pro: "Bez petlje i bez grananja po ulazu: isti broj operacija za svaki opseg", con: "Na opsegu od dva do četiri susedna broja petlje su brže",
    why: [["Zašto je izabrano", "Jedino ne zavisi od ulaza, a čim se gasi više od nekoliko bitova, i najbrže je."], ["Na šta paziti", "Za jednake krajeve razlike nema. <code>leading_zeros</code> za nulu vraća 32, pa formula i tada radi."]],
    frames(q) {
      const { left, right } = q, f = [], d = firstDiff(q), n = d + 1, lz = 32 - n, ans = answerOf(q);
      f.push({ shown: 0, hl: ["pub fn range_bitwise_and"], say: "Krajevi zapisani sa sva 32 bita, jer će se brojati i nule na početku. Brojevi između njih ovom rešenju ne trebaju." });
      f.push({ shown: 1, hl: ["let different = left ^ right;"], say: n ? `XOR daje 1 gde su bitovi različiti, a 0 gde su isti. Zajednički početak se zato vidi kao niz nula sleva.` : "Krajevi su isti, pa je XOR nula: nigde nema razlike." });
      f.push({ shown: 1, count: true, hl: ["let cleared = i32::BITS - different.leading_zeros();"], say: n ? `Ispred prve jedinice ${plural(lz, "je", "su", "je")} ${lz} ${plural(lz, "nula", "nule", "nula")}. Ostaje 32 − ${lz} = ${n}: ${n > 1 ? `toliko mesta zdesna se gasi. Šta tačno piše na njima nije važno, pa ${bit(left ^ right, 0) ? "ni ostale razlike" : "ni to što se neka poklapaju"}` : "gasi se samo poslednje mesto"}.` : "Za nulu su sve 32 cifre vodeće nule. 32 − 32 = 0, dakle ne gasi se nijedno mesto. Poseban uslov za jednake krajeve ne treba." });
      f.push({ shown: 2, hl: ["left & (-1 << cleared)"], say: n ? `Broj −1 ima sve jedinice. Kad se pomeri ulevo za ${n}, zdesna uđe ${n} ${plural(n, "nula", "nule", "nula")}. To je maska: jedinica znači zadrži, nula znači obriši.` : "Broj −1 ima sve jedinice, a pomeranje za 0 mesta ga ne menja. Takva maska propušta sve." });
      f.push({ shown: 3, done: true, answer: ans, hl: ["left & (-1 << cleared)"], say: `Presek sa maskom ostavi ${n ? "samo zajednički početak" : "ceo broj"}. Odgovor je <b>${fmt(ans)}</b>. ${n ? `Svejedno je da li se preseca ${fmt(left)} ili ${fmt(right)}: početak im je isti, a ostalo maska briše.` : ""}` });
      return f;
    },
    draw(f, q) {
      const w = 32, n = firstDiff(q) + 1, diff = (q.left ^ q.right) >>> 0, out = places(16, w), keep = (p) => p >= n;
      const look = (v) => (p) => (f.shown >= 3 ? "dim" : f.shown >= 1 && !f.done ? (keep(p) ? "seen" : "idle") : bit(v, p) ? "seen" : "idle");
      out.push(...row("l", 26, w, `left = ${fmt(q.left)}`, q.left, f.done ? (p) => (keep(p) ? "seen" : "dim") : look(q.left)));
      out.push(...row("r", 62, w, `right = ${fmt(q.right)}`, q.right, look(q.right)));
      if (f.shown >= 1) out.push(...row("x", 116, w, "different", diff, (p) => (f.shown > 1 ? "dim" : f.count && keep(p) ? "active" : p === n - 1 ? "compare" : bit(diff, p) ? (f.count ? "idle" : "compare") : "idle")));
      if (f.shown >= 2) out.push(...row("m", 170, w, "maska", 2 ** 32 - 2 ** n, (p) => (keep(p) ? "active" : "idle")));
      if (f.shown >= 3) out.push(...row("z", 224, w, "left & maska", f.answer, (p) => (keep(p) ? "found" : "idle")));
      out.push(center("c", 306, f.done ? `odgovor: ${fmt(f.answer)}` : f.shown === 2 ? `-1 << ${n}` : f.count ? `vodećih nula: ${32 - n}, gasi se: ${n}` : f.shown ? "left ^ right" : "samo krajevi", 19));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Prethodna dva rešenja traže zajednički početak korak po korak. Dovoljno je naći jedno mesto, ono gde se krajevi prvi put razlikuju, i obrisati sve od njega nadesno.</p>
        <p>${concept("xor", "XOR")} napravi broj čija je najviša jedinica baš na tom mestu. Mesto najviše jedinice procesor ume da nađe jednom naredbom; u Rustu je to ${concept("leading-zeros-i-ilog2", "leading_zeros")}.</p>`],
      ["Zašto je tačno", `
        <p>Iznad najviše jedinice XOR-a su krajevi isti, pa je to zajednički početak. Scena „Zadatak“ pokazuje da on ostaje, a da se sve od prve razlike nadesno gasi. Maska radi tačno to: ima jedinice na početku, a nule na poslednjih ${code("cleared")} mesta.</p>`],
      ["Jednaki krajevi", `
        <p>XOR je tada nula i najviše jedinice nema. Zato je korišćen ${code("leading_zeros")}, koji za nulu vraća 32, a ne ${code("ilog2")}, koji za nulu prekida program. Računica 32 − 32 = 0 daje masku od samih jedinica, i broj prođe ceo.</p>`],
      ["Zašto pomeranje uvek sme", `
        <p>Pomeranje tipa od 32 bita za 32 mesta nije dozvoljeno: razvojna verzija prekine program. Ovde to ne može da se desi. Krajevi nisu negativni, pa im je najviši bit isti, 0, i vodećih nula ima bar jedna. ${code("cleared")} je zato najviše 31.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1):</b> XOR, brojanje nula, oduzimanje, pomeranje i presek. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("-1 << cleared")}: −1 je u zapisu niz samih jedinica, a pomeranje ulevo zdesna dopisuje nule. Isto radi i ${code("!0 << cleared")}.</li>
        <li>Zagrade oko pomeranja nisu obavezne, jer ${code("<<")} ima prednost nad ${code("&")}, ali olakšavaju čitanje.</li>
        <li>${code("i32::BITS")} je 32, i tipa je ${code("u32")}, kao i rezultat ${code("leading_zeros")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 201, title: "Bitwise AND of Numbers Range", difficulty: "Srednje", url: "https://leetcode.com/problems/bitwise-and-of-numbers-range/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: presek svih brojeva opsega se u programima ne računa; zajednički početak dve adrese je ista zamisao, ali za to postoje gotove biblioteke",
      summary: "Nađi presek po bitovima svih brojeva od left do right.",
      topics: ["Binary representation", "Bit manipulation"],
      techniques: ["Clearing the lowest set bit", "Digit by digit", "Brute force", "XOR"],
      structures: ["Bitmask"],
      rust: ["leading_zeros and ilog2", "Bit shifts"],
    },
    input: {
      fields: [{ id: "left", label: "left", size: 12 }, { id: "right", label: "right", size: 12 }],
      presets: [
        { label: "Presek krajeva nije dovoljan", values: { left: "45", right: "53" } },
        { label: "LeetCode 1", values: { left: "5", right: "7" } },
        { label: "LeetCode 2: jedan broj", values: { left: "0", right: "0" } },
        { label: "LeetCode 3: skoro sve", values: { left: "1", right: "2147483647" } },
        { label: "Preko stepena dvojke", values: { left: "127", right: "128" } },
        { label: "Milijardu brojeva, nijedna nula", values: { left: "1073741824", right: "2147483647" } },
        { label: "Na kraju tipa", values: { left: "2147483640", right: "2147483647" } },
      ],
      parse(v) {
        const read = (k) => { const t = v[k].replace(/[\s_.]/g, ""); if (!/^\d{1,10}$/.test(t) || Number(t) > MAX) throw new Error(`${k}: ceo broj od 0 do 2147483647.`); return Number(t); };
        const left = read("left"), right = read("right");
        if (left > right) throw new Error("left ne sme da bude veći od right.");
        return { left, right };
      },
      random(rnd) {
        const top = 2 ** (1 + Math.floor(rnd() * 31)), a = Math.floor(rnd() * top), b = rnd() < 0.5 ? Math.min(MAX, a + Math.floor(rnd() * 24)) : Math.floor(rnd() * top);
        return { left: Math.min(a, b), right: Math.max(a, b) };
      },
      /** Nezavisno od scena: kratak opseg broj po broj, a dug preko teksta. */
      valid({ left, right }, ans) {
        if (right - left < 5000) { let all = left; for (let x = left; x <= right; x++) all = Number(BigInt(all) & BigInt(x)); return ans === all; }
        const a = left.toString(2).padStart(31, "0"), b = right.toString(2).padStart(31, "0");
        let i = 0;
        while (i < 31 && a[i] === b[i]) i++;
        return ans === parseInt(a.slice(0, i).padEnd(31, "0"), 2);
      },
    },
    scenes: [task, brute, shift, clear, direct],
    compare: {
      nLabel: "koliko se najnižih bitova gasi",
      race: [1, 4, 8, 16],
      layouts: [["exact", "gasi se tačno n bitova"], ["mixed", "od 1 do n, izmešano"], ["dense", "krajevi …0000 i …1111"]],
      benchNote: "Ovde n nije dužina opsega, nego koliko se bitova gasi; opseg ima do 2<sup>n</sup> brojeva. Vreme je za jedan opseg. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv čeka rezultat prethodnog i ide preko pokazivača na funkciju, pa je u vremenu i cena samog poziva. Broj po broj je meren do n = 16.",
      verdictTitle: "Izabrano: najviša razlika",
      verdict(bench, num) {
        const at = (l, n, k) => bench[l].find((r) => r.n === n)[k], x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v * 10) / 10)} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e8) / 10)} s`);
        const best = (l, n) => at(l, n, "highest_difference"), names = { shift_both: "pomeranje krajeva", clear_lowest: "brisanje najnižeg bita" };
        const loses = bench.exact.filter((r) => Object.keys(names).some((k) => r[k] < r.highest_difference * 0.95)), all = ["exact", "mixed", "dense"].flatMap((l) => bench[l].map((r) => r.highest_difference));
        const lost = loses.flatMap((r) => Object.keys(names).filter((k) => r[k] < r.highest_difference * 0.95).map((k) => `${names[k]} za n = ${r.n}, ${t(r[k])} prema ${t(r.highest_difference)}`));
        return `<p>Jedino ima isti broj operacija za svaki opseg: od ${t(Math.min(...all))} do ${t(Math.max(...all))} u celom merenju, zajedno sa cenom poziva.</p>
        <ul><li><b>Zašto ne pomeranje krajeva:</b> krug za svako mesto koje se gasi. Za 16 mesta je ${x(at("exact", 16, "shift_both"), best("exact", 16))} puta sporije, a za 30 mesta ${x(at("exact", 30, "shift_both"), best("exact", 30))} puta.</li>
        <li><b>Zašto ne brisanje najnižeg bita:</b> krugova je u proseku upola manje, ali im broj zavisi od ulaza, pa procesor pogrešno predvidi kraj petlje. Za 30 mesta je ${x(at("exact", 30, "clear_lowest"), best("exact", 30))} puta sporije.</li>
        <li><b>Zašto ne broj po broj:</b> već opseg od oko 33.000 brojeva traje ${t(at("exact", 16, "brute_force"))}. Najgori slučaj, od 2<sup>30</sup> do 2<sup>31</sup> − 1, traje ${t(bench.longest[0].brute_force)}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `kad se gasi svega nekoliko bitova, jer petlja tada stane posle kruga-dva: ${lost.join("; ")}.` : "nigde za više od 5 %."} Kad je n od poziva do poziva različito, ta prednost je manja, jer procesor ne može da nauči gde petlja staje.</li></ul>`;
      },
      article: [
        ["Isto zapažanje, tri načina", `
          <p>Sva rešenja osim prvog traže zajednički početak krajeva. Razlikuju se po tome čime ga traže:</p>
          <table><thead><tr><th>rešenje</th><th>jedan korak</th><th>45 do 53</th><th>2<sup>30</sup> do 2<sup>31</sup> − 1</th></tr></thead><tbody>
          <tr><td>broj po broj</td><td>jedan broj opsega</td><td>9 krugova</td><td>1.073.741.824 kruga</td></tr>
          <tr><td>pomeranje krajeva</td><td>jedno mesto</td><td>5 krugova</td><td>30 krugova</td></tr>
          <tr><td>brisanje najnižeg bita</td><td>jedna jedinica većeg kraja</td><td>3 kruga</td><td>30 krugova</td></tr>
          <tr><td>najviša razlika</td><td>sve odjednom</td><td>bez petlje</td><td>bez petlje</td></tr></tbody></table>`],
        ["Može li izabrano još brže", `
          <p>Probano je i ${code("(((left ^ right) as u32) << 1 | 1).ilog2()")} umesto oduzimanja od 32. Dopisana jedinica uklanja slučaj nule, pa je jedna naredba manje. U probnom merenju je dobitak bio oko 9 %, a petlje su na najkraćim opsezima i dalje bile brže. Zadržan je čitljiviji oblik.</p>`],
        ["Gde se zajednički početak sreće", `
          <p>Mrežne adrese su grupisane baš tako: zapis 10.0.32.0/19 znači „prvih 19 bitova je zajedničko“. Najmanja takva grupa koja sadrži dve adrese nalazi se istim računom, XOR pa vodeće nule, a presek sa maskom daje adresu mreže.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Bit po bit od najvišeg.</b> Od mesta 30 naniže, dok su bitovi krajeva isti, prepisuju se u odgovor. To je pomeranje krajeva okrenuto naopako.</li>
          <li><b>Popunjavanje nulama bez ${code("leading_zeros")}.</b> Najviša razlika se razlije nadesno sa ${code("d |= d >> 1; d |= d >> 2; ...")}, pa se dobije ista maska. Korisno samo tamo gde naredbe za vodeće nule nema.</li>
          <li><b>Petlja po bitovima sa proverom dužine opsega.</b> Bit ostaje ako ga oba kraja imaju i ako je opseg kraći od 2<sup>p</sup>. Tačno je, ali opet radi 31 krug.</li>
          <li><b>Rekurzija</b> ${code("f(left / 2, right / 2) * 2")}. Pomeranje krajeva zapisano drugačije.</li></ul>`],
      ],
    },
  });
})();
