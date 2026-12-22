// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "chain": "pub fn count_and_say(n: i32) -> String {\n    /// Jedan brojač: cifra čija grupa traje i koliko ih je do sada, oba kao\n    /// znak.\n    type Run = (u8, u8);\n\n    /// Predaje cifru prvom brojaču. Kad se njegova grupa završi, on je\n    /// izgovori sledećem, a posle poslednjeg cifra odlazi u rezultat.\n    fn feed(chain: &mut [Run], digit: u8, out: &mut String) {\n        let Some((run, rest)) = chain.split_first_mut() else {\n            out.push(char::from(digit));\n            return;\n        };\n        if run.0 == digit {\n            run.1 += 1;\n            return;\n        }\n        // Stigla je drugačija cifra, pa je dosadašnja grupa gotova.\n        let (old, count) = std::mem::replace(run, (digit, b'1'));\n        // Brojač koji još ništa nije primio nema šta da kaže.\n        if count > b'0' {\n            feed(rest, count, out);\n            feed(rest, old, out);\n        }\n    }\n\n    let mut out = String::with_capacity(32);\n    // Svaki član posle prvog ima svoj brojač.\n    let mut chain = vec![(b'-', b'0'); n as usize - 1];\n    feed(&mut chain, b'1', &mut out);\n\n    // Ulaza više nema. Poslednje grupe se zatvaraju redom, jer svaka može\n    // da završi i grupu u sledećem brojaču.\n    for i in 0..chain.len() {\n        let (digit, count) = chain[i];\n        feed(&mut chain[i + 1..], count, &mut out);\n        feed(&mut chain[i + 1..], digit, &mut out);\n    }\n\n    out\n}\n",
  "recursive": "pub fn count_and_say(n: i32) -> String {\n    fn term(n: i32) -> String {\n        // Prvi član je zadat, svi ostali se izvode iz njega.\n        if n == 1 {\n            return String::from(\"1\");\n        }\n        // chunk_by seče tekst tamo gde se dva suseda razlikuju, pa je svaki\n        // komad grupa istih cifara. Izgovori se njena dužina, pa cifra.\n        term(n - 1)\n            .as_bytes()\n            .chunk_by(|a, b| a == b)\n            .map(|run| format!(\"{}{}\", run.len(), char::from(run[0])))\n            .collect()\n    }\n\n    term(n)\n}\n",
  "two_buffers": "pub fn count_and_say(n: i32) -> String {\n    // Mesta za 32 cifre odmah: prvih jedanaest članova staje bez traženja\n    // nove memorije, a ostali dalje rastu sami.\n    let mut term = Vec::with_capacity(32);\n    let mut next = Vec::with_capacity(32);\n    term.push(b'1');\n\n    for _ in 1..n {\n        // Prazni niz, ali zadržava memoriju koju je već zauzeo.\n        next.clear();\n\n        let mut start = 0;\n        while start < term.len() {\n            // Idi udesno dok traje ista cifra. Grupa je od start do end.\n            let digit = term[start];\n            let mut end = start + 1;\n            while end < term.len() && term[end] == digit {\n                end += 1;\n            }\n\n            // U ovom nizu nijedna grupa nije duža od tri, pa dužina uvek\n            // staje u jednu cifru.\n            next.push(b'0' + (end - start) as u8);\n            next.push(digit);\n            start = end;\n        }\n\n        // Novi član postaje polazni, a stari se prepisuje u sledećem krugu.\n        std::mem::swap(&mut term, &mut next);\n    }\n\n    String::from_utf8(term).expect(\"samo cifre\")\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 1,
    "recursive": 31.1,
    "two_buffers": 49.3,
    "chain": 33.7
   },
   {
    "n": 2,
    "recursive": 95.4,
    "two_buffers": 55.9,
    "chain": 55.2
   },
   {
    "n": 5,
    "recursive": 505.1,
    "two_buffers": 81.2,
    "chain": 89.9
   },
   {
    "n": 10,
    "recursive": 2771.6,
    "two_buffers": 217.3,
    "chain": 254.4
   },
   {
    "n": 15,
    "recursive": 12648.9,
    "two_buffers": 1024.9,
    "chain": 1062.2
   },
   {
    "n": 20,
    "recursive": 48446.7,
    "two_buffers": 2844,
    "chain": 3421.6
   },
   {
    "n": 25,
    "recursive": 183107.5,
    "two_buffers": 9681.3,
    "chain": 13131.2
   },
   {
    "n": 30,
    "recursive": 660387.1,
    "two_buffers": 36718.8,
    "chain": 53162.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "String",
     "string.html"
    ],
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
