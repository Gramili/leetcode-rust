// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Najviše n(n − 1) parova, a za svaki do dva pitanja: O(n²) poziva.\npub fn find_celebrity(n: i32, knows: impl Fn(i32, i32) -> bool) -> i32 {\n    for candidate in 0..n {\n        // Prvi pogrešan odgovor prekida proveru ovog kandidata.\n        let confirmed = (0..n)\n            .filter(|&x| x != candidate)\n            .all(|x| !knows(candidate, x) && knows(x, candidate));\n        if confirmed {\n            return candidate;\n        }\n    }\n    -1\n}\n",
  "eliminate_then_verify": "/// Najviše 3(n − 1) poziva, bez dodatne memorije.\npub fn find_celebrity(n: i32, knows: impl Fn(i32, i32) -> bool) -> i32 {\n    let mut candidate = 0;\n    for other in 1..n {\n        // Zna nekoga: ispada kandidat. Ne zna ga: ispada taj drugi,\n        // jer slavnu osobu znaju svi. U oba slučaja jedan manje.\n        if knows(candidate, other) {\n            candidate = other;\n        }\n    }\n\n    // Preživeo je jedini koji može da bude slavan, ali ne mora da jeste.\n    let confirmed = (0..n).filter(|&other| other != candidate).all(|other| {\n        // Za sve posle kandidata je prvi prolaz već čuo odgovor „ne“.\n        let stranger = other > candidate || !knows(candidate, other);\n        stranger && knows(other, candidate)\n    });\n    if confirmed { candidate } else { -1 }\n}\n",
  "score_table": "/// Uvek tačno n(n − 1) poziva, i jedan niz od n brojeva.\npub fn find_celebrity(n: i32, knows: impl Fn(i32, i32) -> bool) -> i32 {\n    let mut score = vec![0; n as usize];\n    for a in 0..n {\n        for b in 0..n {\n            if a != b && knows(a, b) {\n                // Poznavati nekoga kvari rezultat, biti poznat ga diže.\n                score[a as usize] -= 1;\n                score[b as usize] += 1;\n            }\n        }\n    }\n    // Pun rezultat, n − 1, ima samo onaj koga znaju svi, a ne zna nikoga.\n    let found = score.iter().position(|&s| s == n - 1);\n    found.map_or(-1, |i| i as i32)\n}\n",
  "tournament": "/// Najviše 3(n − 1) − ⌊log2 n⌋ poziva, uz O(n) memorije.\npub fn find_celebrity(n: i32, knows: impl Fn(i32, i32) -> bool) -> i32 {\n    // Red u koji pobednik svakog para staje na kraj.\n    let mut line: Vec<i32> = (0..n).collect();\n    let mut at = 0;\n    while at + 1 < line.len() {\n        let (a, b) = (line[at], line[at + 1]);\n        line.push(if knows(a, b) { b } else { a });\n        at += 2;\n    }\n    let winner = line[at];\n\n    // Par ostaje zapisan u redu, pa se vidi šta je pobednik već odigrao:\n    // (za njega se zna da ne zna, za njega se zna da ga znaju).\n    let mut told = vec![(false, false); n as usize];\n    for pair in line.chunks_exact(2) {\n        if pair[0] == winner {\n            told[pair[1] as usize].0 = true;\n        } else if pair[1] == winner {\n            told[pair[0] as usize].1 = true;\n        }\n    }\n\n    let confirmed = (0..n).filter(|&other| other != winner).all(|other| {\n        let (stranger, fan) = told[other as usize];\n        (stranger || !knows(winner, other)) && (fan || knows(other, winner))\n    });\n    if confirmed { winner } else { -1 }\n}\n"
 },
 "bench": {
  "chain": [
   {
    "n": 3,
    "brute_force": 26.9,
    "calls_brute_force": 8,
    "score_table": 54.6,
    "calls_score_table": 6,
    "eliminate_then_verify": 20.2,
    "calls_eliminate_then_verify": 6,
    "tournament": 92.3,
    "calls_tournament": 5
   },
   {
    "n": 10,
    "brute_force": 260,
    "calls_brute_force": 99,
    "score_table": 292.6,
    "calls_score_table": 90,
    "eliminate_then_verify": 70.4,
    "calls_eliminate_then_verify": 27,
    "tournament": 177.7,
    "calls_tournament": 24
   },
   {
    "n": 30,
    "brute_force": 2196.9,
    "calls_brute_force": 899,
    "score_table": 2680.8,
    "calls_score_table": 870,
    "eliminate_then_verify": 244.1,
    "calls_eliminate_then_verify": 87,
    "tournament": 486.2,
    "calls_tournament": 83
   },
   {
    "n": 100,
    "brute_force": 23202.9,
    "calls_brute_force": 9999,
    "score_table": 27358.6,
    "calls_score_table": 9900,
    "eliminate_then_verify": 723.7,
    "calls_eliminate_then_verify": 297,
    "tournament": 1180.3,
    "calls_tournament": 291
   },
   {
    "n": 300,
    "brute_force": 204804.9,
    "calls_brute_force": 89999,
    "score_table": 242687.7,
    "calls_score_table": 89700,
    "eliminate_then_verify": 2157.8,
    "calls_eliminate_then_verify": 897,
    "tournament": 3099.4,
    "calls_tournament": 889
   },
   {
    "n": 1000,
    "brute_force": 2262247.8,
    "calls_brute_force": 999999,
    "score_table": 2667639.1,
    "calls_score_table": 999000,
    "eliminate_then_verify": 7709.4,
    "calls_eliminate_then_verify": 2997,
    "tournament": 12508.2,
    "calls_tournament": 2988
   }
  ],
  "random": [
   {
    "n": 3,
    "brute_force": 22.9,
    "calls_brute_force": 5.4,
    "score_table": 63.6,
    "calls_score_table": 6,
    "eliminate_then_verify": 23.4,
    "calls_eliminate_then_verify": 5,
    "tournament": 99.2,
    "calls_tournament": 4.3
   },
   {
    "n": 10,
    "brute_force": 102.1,
    "calls_brute_force": 26.8,
    "score_table": 663.6,
    "calls_score_table": 90,
    "eliminate_then_verify": 86.8,
    "calls_eliminate_then_verify": 22.5,
    "tournament": 196,
    "calls_tournament": 23.6
   },
   {
    "n": 30,
    "brute_force": 302.1,
    "calls_brute_force": 86.8,
    "score_table": 5630.2,
    "calls_score_table": 870,
    "eliminate_then_verify": 253.2,
    "calls_eliminate_then_verify": 72.7,
    "tournament": 456.5,
    "calls_tournament": 82.1
   },
   {
    "n": 100,
    "brute_force": 914.4,
    "calls_brute_force": 321.6,
    "score_table": 61438.8,
    "calls_score_table": 9900,
    "eliminate_then_verify": 864.8,
    "calls_eliminate_then_verify": 258.6,
    "tournament": 1185.3,
    "calls_tournament": 290.3
   },
   {
    "n": 300,
    "brute_force": 3392.2,
    "calls_brute_force": 911.2,
    "score_table": 553897.3,
    "calls_score_table": 89700,
    "eliminate_then_verify": 2862.6,
    "calls_eliminate_then_verify": 756.2,
    "tournament": 3611.8,
    "calls_tournament": 888.8
   },
   {
    "n": 1000,
    "brute_force": 13630.2,
    "calls_brute_force": 2954.8,
    "score_table": 6178198.8,
    "calls_score_table": 999000,
    "eliminate_then_verify": 10471.8,
    "calls_eliminate_then_verify": 2471.5,
    "tournament": 12948.8,
    "calls_tournament": 2987
   }
  ],
  "costly": [
   {
    "n": 3,
    "brute_force": 2407.3,
    "calls_brute_force": 8,
    "score_table": 1836.7,
    "calls_score_table": 6,
    "eliminate_then_verify": 1806.1,
    "calls_eliminate_then_verify": 6,
    "tournament": 1580,
    "calls_tournament": 5
   },
   {
    "n": 10,
    "brute_force": 29747.8,
    "calls_brute_force": 99,
    "score_table": 27264.8,
    "calls_score_table": 90,
    "eliminate_then_verify": 8130,
    "calls_eliminate_then_verify": 27,
    "tournament": 7339.4,
    "calls_tournament": 24
   },
   {
    "n": 30,
    "brute_force": 270495.2,
    "calls_brute_force": 899,
    "score_table": 261894.6,
    "calls_score_table": 870,
    "eliminate_then_verify": 26099.2,
    "calls_eliminate_then_verify": 87,
    "tournament": 25195.4,
    "calls_tournament": 83
   },
   {
    "n": 100,
    "brute_force": 3023944.7,
    "calls_brute_force": 9999,
    "score_table": 2979867.2,
    "calls_score_table": 9900,
    "eliminate_then_verify": 89017.8,
    "calls_eliminate_then_verify": 297,
    "tournament": 88644.9,
    "calls_tournament": 291
   },
   {
    "n": 300,
    "brute_force": 27190364.5,
    "calls_brute_force": 89999,
    "score_table": 27112538.7,
    "calls_score_table": 89700,
    "eliminate_then_verify": 270402.7,
    "calls_eliminate_then_verify": 897,
    "tournament": 267647.3,
    "calls_tournament": 889
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Graph",
     "graf.html"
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
     "Candidate elimination",
     "eliminacija-kandidata.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Graph",
     "graf.html"
    ],
    [
     "Matrix",
     "matrica.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "chunks_exact",
     "chunks-exact.html"
    ],
    [
     "impl Fn",
     "impl-fn.html"
    ],
    [
     "position",
     "position.html"
    ]
   ]
  ]
 ]
};
