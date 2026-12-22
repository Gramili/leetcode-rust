// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn partition(s: String) -> Vec<Vec<String>> {\n    fn is_palindrome(part: &[u8]) -> bool {\n        part.iter().eq(part.iter().rev())\n    }\n\n    // Deli tekst od mesta `start`.\n    fn split<'a>(\n        s: &'a str,\n        start: usize,\n        // Odsečeni delovi kao pozajmljeni isečci: odsecanje ne kopira.\n        path: &mut Vec<&'a str>,\n        out: &mut Vec<Vec<String>>,\n    ) {\n        if start == s.len() {\n            // Ceo tekst je podeljen: tek sada se delovi kopiraju.\n            out.push(path.iter().map(|part| part.to_string()).collect());\n            return;\n        }\n        for end in start + 1..=s.len() {\n            if is_palindrome(&s.as_bytes()[start..end]) {\n                path.push(&s[start..end]);\n                split(s, end, path, out);\n                // Vrati se korak nazad i probaj duži deo.\n                path.pop();\n            }\n        }\n    }\n\n    let mut out = Vec::new();\n    split(&s, 0, &mut Vec::with_capacity(s.len()), &mut out);\n    out\n}\n",
  "cut_masks": "pub fn partition(s: String) -> Vec<Vec<String>> {\n    let bytes = s.as_bytes();\n    let n = bytes.len();\n    // Deo [i, j) je palindrom ako se slova poklapaju spolja ka sredini.\n    let is_palindrome = |i: usize, j: usize| {\n        let part = &bytes[i..j];\n        part.iter().eq(part.iter().rev())\n    };\n\n    let mut result = Vec::new();\n    let mut ends = Vec::with_capacity(n);\n    for mask in 0..1_u32 << (n - 1) {\n        // Bit k znači rez posle slova k; kraj teksta je uvek rez.\n        ends.clear();\n        let cuts = (0..n - 1).filter(|k| mask >> k & 1 == 1);\n        ends.extend(cuts.map(|k| k + 1));\n        ends.push(n);\n        // Svaki deo mora da bude palindrom; prvi koji nije odbacuje masku.\n        let mut start = 0;\n        let ok = ends.iter().all(|&end| {\n            let good = is_palindrome(start, end);\n            start = end;\n            good\n        });\n        if ok {\n            let mut start = 0;\n            let parts = ends\n                .iter()\n                .map(|&end| {\n                    let part = s[start..end].to_string();\n                    start = end;\n                    part\n                })\n                .collect();\n            result.push(parts);\n        }\n    }\n    result\n}\n",
  "palindrome_table": "pub fn partition(s: String) -> Vec<Vec<String>> {\n    // Deli tekst od mesta `start`. `pal[start * n + end]` kaže da li je\n    // deo od `start` do `end`, oba uključena, palindrom.\n    fn split<'a>(\n        s: &'a str,\n        pal: &[bool],\n        start: usize,\n        path: &mut Vec<&'a str>,\n        out: &mut Vec<Vec<String>>,\n    ) {\n        let n = s.len();\n        if start == n {\n            out.push(path.iter().map(|part| part.to_string()).collect());\n            return;\n        }\n        for end in start..n {\n            if pal[start * n + end] {\n                path.push(&s[start..=end]);\n                split(s, pal, end + 1, path, out);\n                path.pop();\n            }\n        }\n    }\n\n    let bytes = s.as_bytes();\n    let n = bytes.len();\n    // Jedna ravna tabela n · n umesto n posebnih redova.\n    let mut pal = vec![false; n * n];\n    // Odozdo, da bi unutrašnji deo [i + 1, j - 1] već bio poznat.\n    for i in (0..n).rev() {\n        for j in i..n {\n            // Krajevi jednaki, a unutra palindrom ili najviše jedno slovo.\n            let inside = j - i < 2 || pal[(i + 1) * n + j - 1];\n            pal[i * n + j] = bytes[i] == bytes[j] && inside;\n        }\n    }\n\n    let mut out = Vec::new();\n    split(&s, &pal, 0, &mut Vec::with_capacity(n), &mut out);\n    out\n}\n",
  "suffix_memo": "pub fn partition(s: String) -> Vec<Vec<String>> {\n    let bytes = s.as_bytes();\n    let n = bytes.len();\n    // ways[i]: sve podele sufiksa s[i..]. Prazan sufiks ima jednu, praznu.\n    let mut ways: Vec<Vec<Vec<String>>> = vec![Vec::new(); n + 1];\n    ways[n].push(Vec::new());\n\n    for i in (0..n).rev() {\n        let mut here = Vec::new();\n        for j in i + 1..=n {\n            let part = &bytes[i..j];\n            if !part.iter().eq(part.iter().rev()) {\n                continue;\n            }\n            // Svaka podela ostatka dobija ovaj deo na početku.\n            for rest in &ways[j] {\n                let mut parts = Vec::with_capacity(rest.len() + 1);\n                parts.push(s[i..j].to_string());\n                parts.extend(rest.iter().cloned());\n                here.push(parts);\n            }\n        }\n        ways[i] = here;\n    }\n    // Ostali sufiksi više ne trebaju; uzima se samo odgovor za ceo tekst.\n    std::mem::take(&mut ways[0])\n}\n"
 },
 "bench": {
  "letters": [
   {
    "n": 2,
    "cut_masks": 176.3,
    "backtracking": 178.7,
    "palindrome_table": 204.8,
    "suffix_memo": 305.5
   },
   {
    "n": 4,
    "cut_masks": 334.1,
    "backtracking": 300.9,
    "palindrome_table": 343.3,
    "suffix_memo": 680.6
   },
   {
    "n": 6,
    "cut_masks": 816.9,
    "backtracking": 449.3,
    "palindrome_table": 511.6,
    "suffix_memo": 1356.1
   },
   {
    "n": 8,
    "cut_masks": 2657.6,
    "backtracking": 612.5,
    "palindrome_table": 705.9,
    "suffix_memo": 2207.4
   },
   {
    "n": 10,
    "cut_masks": 18918,
    "backtracking": 876.7,
    "palindrome_table": 980.2,
    "suffix_memo": 3586
   },
   {
    "n": 12,
    "cut_masks": 117053.1,
    "backtracking": 1203.1,
    "palindrome_table": 1526.9,
    "suffix_memo": 5455.5
   },
   {
    "n": 14,
    "cut_masks": 501727.5,
    "backtracking": 1635.3,
    "palindrome_table": 1761.4,
    "suffix_memo": 7543.9
   },
   {
    "n": 16,
    "cut_masks": 2104773.2,
    "backtracking": 2064.8,
    "palindrome_table": 2297.3,
    "suffix_memo": 10955.3
   }
  ],
  "two": [
   {
    "n": 2,
    "cut_masks": 215,
    "backtracking": 214.7,
    "palindrome_table": 250.7,
    "suffix_memo": 340.8
   },
   {
    "n": 4,
    "cut_masks": 695.5,
    "backtracking": 620.2,
    "palindrome_table": 682.4,
    "suffix_memo": 1175.2
   },
   {
    "n": 6,
    "cut_masks": 2697.5,
    "backtracking": 2229,
    "palindrome_table": 2302.6,
    "suffix_memo": 4591.9
   },
   {
    "n": 8,
    "cut_masks": 11785.3,
    "backtracking": 6840.9,
    "palindrome_table": 6884.1,
    "suffix_memo": 15354
   },
   {
    "n": 10,
    "cut_masks": 51756.7,
    "backtracking": 20483.6,
    "palindrome_table": 20077.7,
    "suffix_memo": 51034
   },
   {
    "n": 12,
    "cut_masks": 199644.6,
    "backtracking": 59314.4,
    "palindrome_table": 58054.3,
    "suffix_memo": 177623.8
   },
   {
    "n": 14,
    "cut_masks": 746601.6,
    "backtracking": 167529.7,
    "palindrome_table": 164963.4,
    "suffix_memo": 620248.6
   },
   {
    "n": 16,
    "cut_masks": 2870557.5,
    "backtracking": 476785.1,
    "palindrome_table": 475394.3,
    "suffix_memo": 1875902.1
   }
  ],
  "same": [
   {
    "n": 2,
    "cut_masks": 246.1,
    "backtracking": 243.5,
    "palindrome_table": 272.4,
    "suffix_memo": 380.4
   },
   {
    "n": 4,
    "cut_masks": 1189.8,
    "backtracking": 1034.7,
    "palindrome_table": 1127.8,
    "suffix_memo": 1670
   },
   {
    "n": 6,
    "cut_masks": 6076.9,
    "backtracking": 5840,
    "palindrome_table": 5794.6,
    "suffix_memo": 9247.9
   },
   {
    "n": 8,
    "cut_masks": 32123,
    "backtracking": 25801.5,
    "palindrome_table": 25363.5,
    "suffix_memo": 45312.9
   },
   {
    "n": 10,
    "cut_masks": 138099.9,
    "backtracking": 128986.1,
    "palindrome_table": 136671.5,
    "suffix_memo": 233246.8
   },
   {
    "n": 12,
    "cut_masks": 649410.6,
    "backtracking": 570730.5,
    "palindrome_table": 555672.7,
    "suffix_memo": 1370839.6
   },
   {
    "n": 14,
    "cut_masks": 3230542.5,
    "backtracking": 2419521,
    "palindrome_table": 2441531.5,
    "suffix_memo": 5652816
   },
   {
    "n": 16,
    "cut_masks": 14190215,
    "backtracking": 10299058,
    "palindrome_table": 10252128,
    "suffix_memo": 27090803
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ]
   ]
  ]
 ]
};
