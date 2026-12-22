// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "both_ends": "pub fn generate_palindromes(s: String) -> Vec<String> {\n    /// Mesta pre `from`, i njihovi parovi sa desne strane, su popunjena.\n    fn fill(\n        from: usize,\n        pairs: &mut [(u8, usize)], // slovo i koliko mu je parova ostalo\n        word: &mut [u8],\n        found: &mut Vec<String>,\n    ) {\n        if from == word.len() / 2 {\n            let text = String::from_utf8(word.to_vec());\n            found.push(text.expect(\"samo slova\"));\n            return;\n        }\n        let mirror = word.len() - 1 - from;\n        for k in 0..pairs.len() {\n            // svi parovi ovog slova su već ugrađeni\n            if pairs[k].1 == 0 {\n                continue;\n            }\n            // jedan par: levo mesto i njegovo ogledalo\n            pairs[k].1 -= 1;\n            word[from] = pairs[k].0;\n            word[mirror] = pairs[k].0;\n            fill(from + 1, pairs, word, found);\n            // vrati par, pa probaj sledeće slovo\n            pairs[k].1 += 1;\n        }\n    }\n\n    let mut letters = s.into_bytes();\n    letters.sort_unstable();\n    let mut word = vec![0; letters.len()];\n    let mut pairs = Vec::new();\n    let mut odd = 0;\n    for group in letters.chunk_by(|a, b| a == b) {\n        if group.len() % 2 == 1 {\n            // slovo bez para može samo u sredinu\n            word[letters.len() / 2] = group[0];\n            odd += 1;\n        }\n        if group.len() > 1 {\n            pairs.push((group[0], group.len() / 2));\n        }\n    }\n    let mut found = Vec::new();\n    if odd <= 1 {\n        fill(0, &mut pairs, &mut word, &mut found);\n    }\n    found\n}\n",
  "filter_all": "/// Od uređene reči ide na sledeći redosled, dok ih ima.\npub fn generate_palindromes(s: String) -> Vec<String> {\n    let mut word = s.into_bytes();\n    word.sort_unstable();\n    let mut found = Vec::new();\n    loop {\n        // zadrži samo redosled koji se isto čita sa obe strane\n        if word.iter().eq(word.iter().rev()) {\n            let text = String::from_utf8(word.clone());\n            found.push(text.expect(\"samo slova\"));\n        }\n        // sledeći redosled cele reči, korakom iz zadatka 31\n        let rise = word.windows(2).rposition(|pair| pair[0] < pair[1]);\n        let Some(i) = rise else {\n            return found;\n        };\n        let j = word.iter().rposition(|&x| x > word[i]).unwrap();\n        word.swap(i, j);\n        word[i + 1..].reverse();\n    }\n}\n",
  "next_half": "pub fn generate_palindromes(s: String) -> Vec<String> {\n    let n = s.len();\n    let half = n / 2;\n    let mut word = vec![0; n];\n\n    // Maska iz zadatka 266: bit je 1 dok slovo čeka svoj par.\n    let (mut odd, mut placed) = (0_u32, 0);\n    for letter in s.bytes() {\n        let bit = 1 << (letter - b'a');\n        odd ^= bit;\n        if odd & bit == 0 {\n            word[placed] = letter; // par je potpun: jedno slovo ide levo\n            placed += 1;\n        }\n    }\n    match odd.count_ones() {\n        0 => {}\n        1 => word[half] = b'a' + odd.trailing_zeros() as u8,\n        _ => return Vec::new(), // dva slova bi htela isto mesto\n    }\n\n    // Uređena leva polovina je njen prvi redosled po abecedi.\n    word[..half].sort_unstable();\n\n    // Unapred izračunat broj palindroma: (n/2)! podeljeno faktorijelom\n    // broja ponavljanja svakog slova, množeći i deleći naizmenično.\n    let (mut total, mut seen) = (1, 0);\n    for group in word[..half].chunk_by(|a, b| a == b) {\n        for k in 1..=group.len() {\n            seen += 1;\n            total = total * seen / k;\n        }\n    }\n\n    let mut found = Vec::with_capacity(total);\n    loop {\n        // Desna polovina je leva, čitana unazad.\n        for i in 0..half {\n            word[n - 1 - i] = word[i];\n        }\n        found.push(String::from_utf8(word.clone()).expect(\"samo slova\"));\n\n        // Sledeći redosled leve polovine, korakom iz zadatka 31.\n        let left = &mut word[..half];\n        let rise = left.windows(2).rposition(|pair| pair[0] < pair[1]);\n        let Some(i) = rise else {\n            return found; // polovina ne raste nigde: to je bio poslednji\n        };\n        let j = left.iter().rposition(|&x| x > left[i]).unwrap();\n        left.swap(i, j);\n        left[i + 1..].reverse();\n    }\n}\n"
 },
 "bench": {
  "distinct": [
   {
    "n": 2,
    "filter_all": 71.4,
    "both_ends": 145.1,
    "next_half": 99.6,
    "half_set": 221.7,
    "growing": 105.1
   },
   {
    "n": 4,
    "filter_all": 165.2,
    "both_ends": 210.7,
    "next_half": 173.9,
    "half_set": 344.9,
    "growing": 141.4
   },
   {
    "n": 6,
    "filter_all": 959.2,
    "both_ends": 529.9,
    "next_half": 329.3,
    "half_set": 1052.3,
    "growing": 371.7
   },
   {
    "n": 8,
    "filter_all": 19839.4,
    "both_ends": 1957.1,
    "next_half": 1398.8,
    "half_set": 4492.8,
    "growing": 1698.6
   },
   {
    "n": 10,
    "filter_all": 965142.2,
    "both_ends": 9643.5,
    "next_half": 7004.2,
    "half_set": 25663.2,
    "growing": 7557
   },
   {
    "n": 12,
    "filter_all": null,
    "both_ends": 55962.1,
    "next_half": 42598.2,
    "half_set": 131455.2,
    "growing": 43061.1
   },
   {
    "n": 14,
    "filter_all": null,
    "both_ends": 492427.1,
    "next_half": 319857.5,
    "half_set": 1089610.7,
    "growing": 385051.1
   },
   {
    "n": 16,
    "filter_all": null,
    "both_ends": 4002967,
    "next_half": 2826932.5,
    "half_set": 9384185,
    "growing": 3053242
   }
  ],
  "fours": [
   {
    "n": 2,
    "filter_all": 89.2,
    "both_ends": 159.9,
    "next_half": 119.2,
    "half_set": 247.7,
    "growing": 119.6
   },
   {
    "n": 4,
    "filter_all": 108.8,
    "both_ends": 173.8,
    "next_half": 120,
    "half_set": 377.2,
    "growing": 128.2
   },
   {
    "n": 6,
    "filter_all": 352.5,
    "both_ends": 322.5,
    "next_half": 248.2,
    "half_set": 1014.8,
    "growing": 236.6
   },
   {
    "n": 8,
    "filter_all": 1104.3,
    "both_ends": 565.6,
    "next_half": 436.7,
    "half_set": 3034.5,
    "growing": 439.2
   },
   {
    "n": 10,
    "filter_all": 36924.1,
    "both_ends": 2578.1,
    "next_half": 1868.5,
    "half_set": 16538.9,
    "growing": 2167
   },
   {
    "n": 12,
    "filter_all": null,
    "both_ends": 7356.5,
    "next_half": 5677.7,
    "half_set": 85111.8,
    "growing": 6320.8
   },
   {
    "n": 14,
    "filter_all": null,
    "both_ends": 49148.1,
    "next_half": 39500.5,
    "half_set": 606737.8,
    "growing": 40958.5
   },
   {
    "n": 16,
    "filter_all": null,
    "both_ends": 190823.3,
    "next_half": 134182.9,
    "half_set": 4680535,
    "growing": 158315.1
   }
  ],
  "same": [
   {
    "n": 2,
    "filter_all": 85.9,
    "both_ends": 164,
    "next_half": 120.8,
    "half_set": 246.5,
    "growing": 119.8
   },
   {
    "n": 4,
    "filter_all": 93.7,
    "both_ends": 174.4,
    "next_half": 120,
    "half_set": 354.4,
    "growing": 127
   },
   {
    "n": 6,
    "filter_all": 101.5,
    "both_ends": 200.8,
    "next_half": 144.2,
    "half_set": 795.2,
    "growing": 142.7
   },
   {
    "n": 8,
    "filter_all": 109.7,
    "both_ends": 200.6,
    "next_half": 152.5,
    "half_set": 2677.1,
    "growing": 140
   },
   {
    "n": 10,
    "filter_all": 118.4,
    "both_ends": 212.2,
    "next_half": 166.7,
    "half_set": 13335.2,
    "growing": 145.9
   },
   {
    "n": 12,
    "filter_all": 126.7,
    "both_ends": 247.2,
    "next_half": 182.3,
    "half_set": 76174,
    "growing": 152
   },
   {
    "n": 14,
    "filter_all": 141.6,
    "both_ends": 238.2,
    "next_half": 199.9,
    "half_set": 541103.8,
    "growing": 174.1
   },
   {
    "n": 16,
    "filter_all": 133.3,
    "both_ends": 240.5,
    "next_half": 205.8,
    "half_set": 4370384,
    "growing": 154.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Factorial",
     "faktorijel.html"
    ],
    [
     "Palindrome",
     "palindrom.html"
    ],
    [
     "Permutations",
     "permutacije.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Parity",
     "parnost.html"
    ],
    [
     "Symmetry",
     "simetrija.html"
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
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "String::from_utf8",
     "from-utf8.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
