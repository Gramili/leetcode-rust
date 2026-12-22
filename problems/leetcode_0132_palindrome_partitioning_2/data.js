// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bfs": "use std::collections::VecDeque;\n\npub fn min_cut(s: String) -> i32 {\n    let bytes = s.as_bytes();\n    let n = bytes.len();\n    // ends[i]: sva mesta j takva da je deo [i, j) palindrom. Nalaze se\n    // širenjem iz svake sredine, pa ih nema više nego palindroma.\n    let mut ends: Vec<Vec<usize>> = vec![Vec::new(); n];\n    for center in 0..2 * n - 1 {\n        // Parne sredine su slova, neparne su razmaci između njih.\n        let (mut l, mut r) = (center / 2, center / 2 + center % 2);\n        while r < n && bytes[l] == bytes[r] {\n            ends[l].push(r + 1);\n            if l == 0 {\n                break;\n            }\n            l -= 1;\n            r += 1;\n        }\n    }\n\n    // dist[j]: najmanje delova za prvih j slova; MAX znači neposećeno.\n    let mut dist = vec![usize::MAX; n + 1];\n    dist[0] = 0;\n    let mut queue = VecDeque::from([0]);\n    while let Some(i) = queue.pop_front() {\n        // Duži palindromi su na kraju spiska, pa se oni probaju prvi.\n        for &j in ends[i].iter().rev() {\n            if dist[j] == usize::MAX {\n                dist[j] = dist[i] + 1;\n                if j == n {\n                    // Prvi dolazak do kraja je najkraći put.\n                    return dist[j] as i32 - 1;\n                }\n                queue.push_back(j);\n            }\n        }\n    }\n    unreachable!(\"svako slovo je palindrom, pa put do kraja postoji\")\n}\n",
  "expand_center": "pub fn min_cut(s: String) -> i32 {\n    // Širi palindrom sa krajevima l i r, oba uključena, dok su jednaki.\n    // Svaki nađen palindrom je kandidat za poslednji deo prefiksa.\n    fn expand(bytes: &[u8], cuts: &mut [i32], mut l: usize, mut r: usize) {\n        while r < bytes.len() && bytes[l] == bytes[r] {\n            // Prvih r + 1 slova: najbolja podela prvih l, pa ovaj deo.\n            cuts[r + 1] = cuts[r + 1].min(cuts[l] + 1);\n            if l == 0 {\n                break;\n            }\n            l -= 1;\n            r += 1;\n        }\n    }\n\n    let bytes = s.as_bytes();\n    let n = bytes.len();\n    // cuts[k]: najmanje rezova za prvih k slova. Najgore je k - 1, svako\n    // slovo posebno. cuts[0] = -1 je dogovor: palindrom od samog početka\n    // tada daje -1 + 1 = 0 rezova.\n    let mut cuts: Vec<i32> = (-1..n as i32).collect();\n\n    for center in 0..n {\n        // Neparna dužina: sredina je slovo. Parna: razmak posle njega.\n        expand(bytes, &mut cuts, center, center);\n        expand(bytes, &mut cuts, center, center + 1);\n    }\n    cuts[n]\n}\n",
  "recursion": "pub fn min_cut(s: String) -> i32 {\n    fn is_palindrome(part: &[u8]) -> bool {\n        part.iter().eq(part.iter().rev())\n    }\n\n    // Najmanji broj delova za tekst `rest`; prazan tekst nema nijedan.\n    fn fewest_parts(rest: &[u8]) -> i32 {\n        if rest.is_empty() {\n            return 0;\n        }\n        let mut best = i32::MAX;\n        for end in 1..=rest.len() {\n            if is_palindrome(&rest[..end]) {\n                // Isti ostatak se ovde rešava iznova svaki put.\n                best = best.min(1 + fewest_parts(&rest[end..]));\n            }\n        }\n        best\n    }\n\n    // Rezova je jedan manje nego delova.\n    fewest_parts(s.as_bytes()) - 1\n}\n",
  "table_dp": "pub fn min_cut(s: String) -> i32 {\n    let bytes = s.as_bytes();\n    let n = bytes.len();\n    // pal[i][j]: da li je deo od i do j, oba uključena, palindrom.\n    let mut pal = vec![vec![false; n]; n];\n    let mut cuts = vec![0_i32; n];\n\n    for j in 0..n {\n        // Najgore: svako slovo posebno, j rezova.\n        let mut best = j as i32;\n        for i in 0..=j {\n            // Unutrašnji deo [i + 1, j - 1] je upisan u koloni j - 1.\n            if bytes[i] == bytes[j] && (j - i < 2 || pal[i + 1][j - 1]) {\n                pal[i][j] = true;\n                // Ceo prefiks je palindrom: nula rezova. Inače rez pre i.\n                let here = if i == 0 { 0 } else { cuts[i - 1] + 1 };\n                best = best.min(here);\n            }\n        }\n        cuts[j] = best;\n    }\n    cuts[n - 1]\n}\n"
 },
 "bench": {
  "letters": [
   {
    "n": 5,
    "recursion": 67.5,
    "table_dp": 253.2,
    "bfs": 301.4,
    "expand_center": 60
   },
   {
    "n": 10,
    "recursion": 197.6,
    "table_dp": 479.2,
    "bfs": 578.3,
    "expand_center": 80.4
   },
   {
    "n": 15,
    "recursion": 488.8,
    "table_dp": 783.6,
    "bfs": 943.6,
    "expand_center": 102.5
   },
   {
    "n": 20,
    "recursion": 1012.1,
    "table_dp": 1208.4,
    "bfs": 1149,
    "expand_center": 134.4
   },
   {
    "n": 100,
    "recursion": null,
    "table_dp": 15535.7,
    "bfs": 7573.2,
    "expand_center": 484.8
   },
   {
    "n": 300,
    "recursion": null,
    "table_dp": 100722.6,
    "bfs": 23425.5,
    "expand_center": 1498.2
   },
   {
    "n": 1000,
    "recursion": null,
    "table_dp": 1323001.4,
    "bfs": 71275.6,
    "expand_center": 4426
   },
   {
    "n": 2000,
    "recursion": null,
    "table_dp": 5183156.3,
    "bfs": 135784.9,
    "expand_center": 8755.8
   }
  ],
  "two": [
   {
    "n": 5,
    "recursion": 119.8,
    "table_dp": 271.3,
    "bfs": 340.1,
    "expand_center": 74.7
   },
   {
    "n": 10,
    "recursion": 1480.6,
    "table_dp": 614.8,
    "bfs": 763.7,
    "expand_center": 130.3
   },
   {
    "n": 15,
    "recursion": 14809.8,
    "table_dp": 1285.8,
    "bfs": 1271.6,
    "expand_center": 201.9
   },
   {
    "n": 20,
    "recursion": 160846.7,
    "table_dp": 1857.4,
    "bfs": 1716.3,
    "expand_center": 264.5
   },
   {
    "n": 100,
    "recursion": null,
    "table_dp": 24003.9,
    "bfs": 11381.7,
    "expand_center": 1300.7
   },
   {
    "n": 300,
    "recursion": null,
    "table_dp": 207294.6,
    "bfs": 40039,
    "expand_center": 3988.7
   },
   {
    "n": 1000,
    "recursion": null,
    "table_dp": 2971454.2,
    "bfs": 116736.1,
    "expand_center": 12897.6
   },
   {
    "n": 2000,
    "recursion": null,
    "table_dp": 12537145.6,
    "bfs": 219860.7,
    "expand_center": 25541.6
   }
  ],
  "same": [
   {
    "n": 5,
    "recursion": 168.7,
    "table_dp": 269.1,
    "bfs": 342.8,
    "expand_center": 72.5
   },
   {
    "n": 10,
    "recursion": 5470.5,
    "table_dp": 561.5,
    "bfs": 964.7,
    "expand_center": 144.1
   },
   {
    "n": 15,
    "recursion": 175346.6,
    "table_dp": 949.9,
    "bfs": 1972,
    "expand_center": 255.6
   },
   {
    "n": 20,
    "recursion": 5696984.8,
    "table_dp": 1518.4,
    "bfs": 3086.9,
    "expand_center": 410.4
   },
   {
    "n": 100,
    "recursion": null,
    "table_dp": 27594.7,
    "bfs": 49313.6,
    "expand_center": 9176.9
   },
   {
    "n": 300,
    "recursion": null,
    "table_dp": 217552.3,
    "bfs": 525346.8,
    "expand_center": 79049.6
   },
   {
    "n": 1000,
    "recursion": null,
    "table_dp": 2700518.2,
    "bfs": 8310834.3,
    "expand_center": 853045
   },
   {
    "n": 2000,
    "recursion": null,
    "table_dp": 12852819.7,
    "bfs": 39089778.5,
    "expand_center": 3388421.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Palindrome",
     "palindrom.html"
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
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Expand around center",
     "sirenje-iz-centra.html"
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
     "Matrix",
     "matrica.html"
    ],
    [
     "String",
     "string.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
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
     "Slice",
     "isecak.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
