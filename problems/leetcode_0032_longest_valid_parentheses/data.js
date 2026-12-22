// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn longest_valid_parentheses(s: String) -> i32 {\n    let text = s.as_bytes();\n    let mut best = 0;\n\n    for start in 0..text.len() {\n        // Koliko je otvorenih zagrada od mesta start još bez para.\n        let mut depth = 0;\n        for (read, &c) in text[start..].iter().enumerate() {\n            depth += if c == b'(' { 1 } else { -1 };\n\n            // Zatvorena bez para: nijedan duži deo odavde nije ispravan.\n            if depth < 0 {\n                break;\n            }\n            // Sve otvorene su dobile par, pa je deo do ovog mesta ispravan.\n            if depth == 0 {\n                best = best.max(read + 1);\n            }\n        }\n    }\n\n    best as i32\n}\n",
  "ending_here": "pub fn longest_valid_parentheses(s: String) -> i32 {\n    let text = s.as_bytes();\n    // Otvorena zagrada ne može da bude poslednja, pa kod nje ostaje nula.\n    let mut ending = vec![0; text.len()];\n\n    for i in 1..text.len() {\n        if text[i] == b'(' {\n            continue;\n        }\n\n        // Ispred je ispravan deo dužine inside. Par može da bude samo\n        // zagrada neposredno pre njega, ako takvo mesto uopšte postoji.\n        let inside = ending[i - 1];\n        let Some(open) = (i - 1).checked_sub(inside) else {\n            continue;\n        };\n\n        if text[open] == b'(' {\n            // Novi par se nadovezuje na ispravan deo koji je stajao levo.\n            let before = if open > 0 { ending[open - 1] } else { 0 };\n            ending[i] = before + inside + 2;\n        }\n    }\n\n    ending.into_iter().max().unwrap_or(0) as i32\n}\n",
  "index_stack": "pub fn longest_valid_parentheses(s: String) -> i32 {\n    let mut best = 0;\n    // Na dnu je granica: zatvorena zagrada bez para. Pre početka teksta se\n    // zamišlja jedna takva, na mestu -1.\n    let mut stack = vec![-1];\n\n    for (i, c) in (0..).zip(s.bytes()) {\n        if c == b'(' {\n            stack.push(i);\n            continue;\n        }\n\n        // Skida otvorenu zagradu, a ako takve nema, onda samu granicu.\n        stack.pop();\n        match stack.last() {\n            // Sve iza mesta before je ispravno, zaključno sa i.\n            Some(before) => best = best.max(i - before),\n            // Skinuta je granica: ova zagrada nema para, pa je ona nova.\n            None => stack.push(i),\n        }\n    }\n\n    best\n}\n",
  "two_scans": "pub fn longest_valid_parentheses(s: String) -> i32 {\n    /// Jedan prolaz brojačem. Vraća najduži nađen deo, mesto iza poslednje\n    /// granice i koliko je otvorenih zagrada na kraju ostalo bez para.\n    fn scan(s: impl Iterator<Item = u8>, open: u8) -> (usize, usize, i32) {\n        let (mut best, mut start, mut depth) = (0, 0, 0);\n        for (i, c) in s.enumerate() {\n            depth += if c == open { 1 } else { -1 };\n\n            // Zatvorena bez para je granica: deo može da počne tek iza nje.\n            start = if depth < 0 { i + 1 } else { start };\n            depth = depth.max(0);\n\n            // Na nuli su sve zatvorene, pa je ispravno sve od start do i.\n            let valid = if depth == 0 { i + 1 - start } else { 0 };\n            best = best.max(valid);\n        }\n        (best, start, depth)\n    }\n\n    let (best, start, depth) = scan(s.bytes(), b'(');\n\n    // Nema otvorenih bez para, pa prvom prolazu ništa nije promaklo.\n    if depth == 0 {\n        return best as i32;\n    }\n\n    // Iza poslednje granice ima viška otvorenih, i brojač zbog njih nije\n    // stigao do nule. Zdesna nalevo su baš one granice.\n    let rest = s[start..].bytes().rev();\n    best.max(scan(rest, b')').0) as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 92.3,
    "ending_here": 95.3,
    "index_stack": 119.6,
    "two_scans": 57.8
   },
   {
    "n": 30,
    "brute_force": 398.2,
    "ending_here": 260.7,
    "index_stack": 262,
    "two_scans": 135
   },
   {
    "n": 100,
    "brute_force": 2093.3,
    "ending_here": 684.1,
    "index_stack": 682.5,
    "two_scans": 407.3
   },
   {
    "n": 300,
    "brute_force": 9966.8,
    "ending_here": 1793.7,
    "index_stack": 1780.6,
    "two_scans": 1163.3
   },
   {
    "n": 1000,
    "brute_force": 57735.7,
    "ending_here": 5453.8,
    "index_stack": 5506.4,
    "two_scans": 3752.6
   },
   {
    "n": 3000,
    "brute_force": 327000.1,
    "ending_here": 15716.2,
    "index_stack": 15908,
    "two_scans": 11811.5
   },
   {
    "n": 10000,
    "brute_force": 1590558.1,
    "ending_here": 51846.8,
    "index_stack": 52363.6,
    "two_scans": 32214.1
   },
   {
    "n": 30000,
    "brute_force": 5119001.3,
    "ending_here": 156506.7,
    "index_stack": 155746.2,
    "two_scans": 95390.3
   }
  ],
  "valid": [
   {
    "n": 10,
    "brute_force": 96,
    "ending_here": 85.3,
    "index_stack": 103.8,
    "two_scans": 46.1
   },
   {
    "n": 30,
    "brute_force": 474.9,
    "ending_here": 271,
    "index_stack": 244.8,
    "two_scans": 98.5
   },
   {
    "n": 100,
    "brute_force": 2790,
    "ending_here": 658.6,
    "index_stack": 643.5,
    "two_scans": 282.3
   },
   {
    "n": 300,
    "brute_force": 13990.2,
    "ending_here": 1781.5,
    "index_stack": 1753,
    "two_scans": 810.5
   },
   {
    "n": 1000,
    "brute_force": 83928.4,
    "ending_here": 5439.1,
    "index_stack": 5411.4,
    "two_scans": 2637.3
   },
   {
    "n": 3000,
    "brute_force": 454572.8,
    "ending_here": 15657.2,
    "index_stack": 15687.9,
    "two_scans": 7852.9
   },
   {
    "n": 10000,
    "brute_force": 2512725.6,
    "ending_here": 52264.9,
    "index_stack": 51982.1,
    "two_scans": 26122.9
   },
   {
    "n": 30000,
    "brute_force": 13915736,
    "ending_here": 157236.1,
    "index_stack": 155195.3,
    "two_scans": 78306.5
   }
  ],
  "open": [
   {
    "n": 10,
    "brute_force": 103.3,
    "ending_here": 96.2,
    "index_stack": 131,
    "two_scans": 68.3
   },
   {
    "n": 30,
    "brute_force": 525.8,
    "ending_here": 258.9,
    "index_stack": 278.9,
    "two_scans": 160.2
   },
   {
    "n": 100,
    "brute_force": 3697,
    "ending_here": 598.2,
    "index_stack": 699,
    "two_scans": 494.1
   },
   {
    "n": 300,
    "brute_force": 26466.3,
    "ending_here": 1566.7,
    "index_stack": 1778.4,
    "two_scans": 1487.3
   },
   {
    "n": 1000,
    "brute_force": 265375.6,
    "ending_here": 4662.8,
    "index_stack": 5198.3,
    "two_scans": 4903.6
   },
   {
    "n": 3000,
    "brute_force": 2340788.5,
    "ending_here": 13585.9,
    "index_stack": 14703.8,
    "two_scans": 14698.2
   },
   {
    "n": 10000,
    "brute_force": 24881112.2,
    "ending_here": 45757.8,
    "index_stack": 47225.2,
    "two_scans": 48965.7
   },
   {
    "n": 30000,
    "brute_force": 221761369,
    "ending_here": 139152.1,
    "index_stack": 140520.8,
    "two_scans": 147108.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
    ],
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
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
