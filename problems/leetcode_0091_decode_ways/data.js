// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn num_decodings(s: String) -> i32 {\n    /// Na koliko načina se čita ostatak teksta.\n    fn ways(rest: &[u8]) -> i32 {\n        match rest {\n            // Sve je pročitano: to je jedan završen način, a ne nula.\n            [] => 1,\n            // Nijedno slovo ne počinje nulom, pa je ovo ćorsokak.\n            [b'0', ..] => 0,\n            // Poslednja cifra nema sa kim da se upari.\n            [_] => 1,\n            [a, b, two @ ..] => {\n                // Jedna cifra je slovo, od 1 do 9.\n                let single = ways(&rest[1..]);\n                // Dve cifre su slovo samo ako je broj najviše 26. Nula\n                // na početku je već otpala, pa je broj bar 10.\n                let pair = (a - b'0') * 10 + (b - b'0');\n                if pair > 26 {\n                    return single;\n                }\n                // Međuzbir sme da se prelije: vidi \"dve promenljive\".\n                single.wrapping_add(ways(two))\n            }\n        }\n    }\n\n    ways(s.as_bytes())\n}\n",
  "independent_runs": "pub fn num_decodings(s: String) -> i32 {\n    /// Mogu li ove dve cifre da budu jedno slovo, od 10 do 26?\n    fn joins(a: &u8, b: &u8) -> bool {\n        *a == b'1' || (*a == b'2' && *b <= b'6')\n    }\n\n    /// Na koliko načina se `n` cifara deli na jedinice i parove, kad je\n    /// svaki par dozvoljen. To su koraci uz stepenice, zadatak 70.\n    fn stairs(n: usize) -> i32 {\n        let (mut below, mut here) = (0_i32, 1_i32);\n        for _ in 0..n {\n            (below, here) = (here, here.wrapping_add(below));\n        }\n        here\n    }\n\n    s.as_bytes()\n        // Rez stoji između suseda koji ne mogu zajedno. Preko njega\n        // ne prelazi nijedno slovo, pa su komadi nezavisni.\n        .chunk_by(joins)\n        .map(|piece| match piece {\n            // Nula kojoj prethodna cifra ne može da pomogne.\n            [b'0'] => 0,\n            // Nula je uvek na kraju komada, i mora u par sa cifrom\n            // ispred sebe. Slobodne su samo cifre pre tog para.\n            [free @ .., _, b'0'] => stairs(free.len()),\n            _ => stairs(piece.len()),\n        })\n        // Svaki izbor u jednom komadu ide uz svaki u ostalima.\n        .fold(1, i32::wrapping_mul)\n}\n",
  "memo": "pub fn num_decodings(s: String) -> i32 {\n    /// Na koliko načina se čita tekst od mesta `at` do kraja.\n    fn ways(digits: &[u8], at: usize, known: &mut [Option<i32>]) -> i32 {\n        if at == digits.len() {\n            return 1; // ništa više nije ostalo\n        }\n        if digits[at] == b'0' {\n            return 0; // slovo ne počinje nulom\n        }\n        // Option razlikuje \"nije računato\" od odgovora 0. Nula je ovde\n        // običan odgovor, pa ne može da posluži kao oznaka.\n        if let Some(count) = known[at] {\n            return count;\n        }\n\n        // Prva mogućnost: jedna cifra.\n        let mut count = ways(digits, at + 1, known);\n        // Druga mogućnost: dve cifre, ako postoje i daju najviše 26.\n        if let Some(&next) = digits.get(at + 1) {\n            let pair = (digits[at] - b'0') * 10 + (next - b'0');\n            if pair <= 26 {\n                count = count.wrapping_add(ways(digits, at + 2, known));\n            }\n        }\n\n        // Upis pre povratka, da sledeći ko pita dobije gotov broj.\n        known[at] = Some(count);\n        count\n    }\n\n    let mut known = vec![None; s.len()];\n    ways(s.as_bytes(), 0, &mut known)\n}\n",
  "two_variables": "pub fn num_decodings(s: String) -> i32 {\n    // here: načina za sve dosad pročitane cifre. Prazan tekst ima jedan.\n    let mut here = 1_i32;\n    // before: načina za tekst bez poslednje pročitane cifre.\n    let mut before = 0_i32;\n    // Pre prve cifre nema nijedne, a 9 ne može da započne par do 26.\n    let mut last = b'9';\n\n    for digit in s.bytes() {\n        // Cifra sama je slovo, osim nule. Svaki dosadašnji način se\n        // tada produži za jedno slovo.\n        let single = if digit == b'0' { 0 } else { here };\n\n        // Cifra zajedno sa prethodnom: 10 do 19, ili 20 do 26.\n        let joins = last == b'1' || (last == b'2' && digit <= b'6');\n        let pair = if joins { before } else { 0 };\n\n        // Međuzbir sme da se prelije i kad odgovor staje u i32, jer\n        // kasnija nula može da poništi ogroman broj načina.\n        (before, here) = (here, single.wrapping_add(pair));\n        last = digit;\n    }\n\n    here\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "brute_force": 19.7,
    "memo": 54,
    "two_variables": 17.3,
    "independent_runs": 19.3
   },
   {
    "n": 3,
    "brute_force": 33.4,
    "memo": 70.6,
    "two_variables": 24.1,
    "independent_runs": 33.4
   },
   {
    "n": 10,
    "brute_force": 108.7,
    "memo": 124.9,
    "two_variables": 41.2,
    "independent_runs": 76.2
   },
   {
    "n": 20,
    "brute_force": 475.9,
    "memo": 255.4,
    "two_variables": 75.6,
    "independent_runs": 138.5
   },
   {
    "n": 30,
    "brute_force": 1411.7,
    "memo": 358.6,
    "two_variables": 107.6,
    "independent_runs": 199.2
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 558.7,
    "two_variables": 170.1,
    "independent_runs": 319.3
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 1150.4,
    "two_variables": 318.3,
    "independent_runs": 630.7
   }
  ],
  "dense": [
   {
    "n": 1,
    "brute_force": 19.8,
    "memo": 54.5,
    "two_variables": 17.4,
    "independent_runs": 19.2
   },
   {
    "n": 3,
    "brute_force": 30.9,
    "memo": 71.6,
    "two_variables": 25.5,
    "independent_runs": 30.5
   },
   {
    "n": 10,
    "brute_force": 486.7,
    "memo": 136.1,
    "two_variables": 53.7,
    "independent_runs": 54.6
   },
   {
    "n": 20,
    "brute_force": 59490.4,
    "memo": 315.3,
    "two_variables": 96.6,
    "independent_runs": 100.3
   },
   {
    "n": 30,
    "brute_force": 7661128.4,
    "memo": 483.8,
    "two_variables": 135.4,
    "independent_runs": 145.7
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 704.9,
    "two_variables": 190.7,
    "independent_runs": 240.5
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 953,
    "two_variables": 251.3,
    "independent_runs": 464.6
   }
  ],
  "zeros": [
   {
    "n": 1,
    "brute_force": 19.7,
    "memo": 53.7,
    "two_variables": 17.3,
    "independent_runs": 19.1
   },
   {
    "n": 3,
    "brute_force": 33.3,
    "memo": 70.8,
    "two_variables": 25.1,
    "independent_runs": 32.8
   },
   {
    "n": 10,
    "brute_force": 81.7,
    "memo": 122.1,
    "two_variables": 49.4,
    "independent_runs": 74.1
   },
   {
    "n": 20,
    "brute_force": 183.9,
    "memo": 271.1,
    "two_variables": 91.5,
    "independent_runs": 131.9
   },
   {
    "n": 30,
    "brute_force": 314,
    "memo": 364.1,
    "two_variables": 131.4,
    "independent_runs": 188.8
   },
   {
    "n": 50,
    "brute_force": null,
    "memo": 556.6,
    "two_variables": 208,
    "independent_runs": 301.1
   },
   {
    "n": 100,
    "brute_force": null,
    "memo": 1053.7,
    "two_variables": 399.6,
    "independent_runs": 579.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Fibonacci numbers",
     "fibonacijevi-brojevi.html"
    ],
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "fold",
     "fold.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
