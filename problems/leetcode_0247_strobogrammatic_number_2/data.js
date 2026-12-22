// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn find_strobogrammatic(n: i32) -> Vec<String> {\n    const PAIRS: [(u8, u8); 5] = [\n        (b'0', b'0'),\n        (b'1', b'1'),\n        (b'6', b'9'),\n        (b'8', b'8'),\n        (b'9', b'6'),\n    ];\n\n    /// Bira par za mesto `left` i njegovo mesto naspram, pa ide ka sredini.\n    fn fill(left: usize, digits: &mut [u8], found: &mut Vec<String>) {\n        let n = digits.len();\n        if left == n.div_ceil(2) {\n            // tek gotov broj dobija svoj tekst\n            let text = String::from_utf8(digits.to_vec());\n            found.push(text.expect(\"samo cifre\"));\n            return;\n        }\n        let right = n - 1 - left;\n        for (front, back) in PAIRS {\n            // broj duži od jedne cifre ne počinje nulom\n            let leading_zero = front == b'0' && left == 0 && n > 1;\n            // srednja cifra stoji sama, pa mora da bude ista i okrenuta\n            let split_middle = left == right && front != back;\n            if leading_zero || split_middle {\n                continue;\n            }\n            // novi par se upiše preko starog, pa nema šta da se vraća\n            digits[left] = front;\n            digits[right] = back;\n            fill(left + 1, digits, found);\n        }\n    }\n\n    // koliko ih ima: krajevi na 4 načina, ostali parovi na 5, sredina na 3\n    let middle = if n % 2 == 1 { 3 } else { 1 };\n    let pairs = (1..n / 2).fold(4, |ways, _| ways * 5);\n    let count = if n == 1 { 3 } else { pairs * middle };\n    let mut found = Vec::with_capacity(count);\n    // cifara je najviše 14, pa radni niz ne mora na heap\n    fill(0, &mut [b'0'; 14][..n as usize], &mut found);\n    found\n}\n",
  "brute_force": "pub fn find_strobogrammatic(n: i32) -> Vec<String> {\n    /// Okreće broj cifru po cifru, zdesna, i poredi ga sa početnim.\n    fn same_turned(number: u64) -> bool {\n        let (mut rest, mut turned) = (number, 0);\n        loop {\n            let digit = match rest % 10 {\n                6 => 9,\n                9 => 6,\n                same @ (0 | 1 | 8) => same,\n                // ova cifra naopačke ne postoji, pa ostatak nije važan\n                _ => return false,\n            };\n            turned = turned * 10 + digit;\n            rest /= 10;\n            if rest == 0 {\n                return turned == number;\n            }\n        }\n    }\n\n    // prvi broj sa n cifara je 10...0; jedino je jednocifren i broj 0\n    let first = if n == 1 { 0 } else { 10_u64.pow(n as u32 - 1) };\n    (first..10_u64.pow(n as u32))\n        .filter(|number| same_turned(*number))\n        .map(|number| number.to_string())\n        .collect()\n}\n",
  "layers": "pub fn find_strobogrammatic(n: i32) -> Vec<String> {\n    // parovi koji se naopačke pretvaraju jedan u drugi\n    const PAIRS: [&str; 5] = [\"00\", \"11\", \"69\", \"88\", \"96\"];\n\n    // sredina: ništa kod parnog n, a jedna cifra kod neparnog\n    let (mut len, mut words) = if n % 2 == 0 {\n        (0, vec![String::new()])\n    } else {\n        (1, vec![\"0\".to_string(), \"1\".to_string(), \"8\".to_string()])\n    };\n    while len < n {\n        len += 2;\n        // nula sme da bude unutra, ali ne i na početku celog broja\n        let pairs = &PAIRS[usize::from(len == n)..];\n        let mut longer = Vec::with_capacity(words.len() * pairs.len());\n        for pair in pairs {\n            let (front, back) = pair.split_at(1);\n            for word in &words {\n                let mut wrapped = String::with_capacity(n as usize);\n                wrapped.push_str(front);\n                wrapped.push_str(word);\n                wrapped.push_str(back);\n                longer.push(wrapped);\n            }\n        }\n        // prethodni sloj više nije potreban\n        words = longer;\n    }\n    words\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 1,
    "brute_force": 134.1,
    "layers": 100.9,
    "backtracking": 138.8
   },
   {
    "n": 2,
    "brute_force": 361.8,
    "layers": 186.8,
    "backtracking": 172.6
   },
   {
    "n": 3,
    "brute_force": 3278.2,
    "layers": 493.9,
    "backtracking": 536
   },
   {
    "n": 4,
    "brute_force": 31753.9,
    "layers": 805.3,
    "backtracking": 794
   },
   {
    "n": 5,
    "brute_force": 300078.5,
    "layers": 2361.7,
    "backtracking": 2378.4
   },
   {
    "n": 6,
    "brute_force": 3552163,
    "layers": 4552.4,
    "backtracking": 4575.1
   },
   {
    "n": 8,
    "brute_force": null,
    "layers": 24970.5,
    "backtracking": 23579.3
   },
   {
    "n": 10,
    "brute_force": null,
    "layers": 139481.7,
    "backtracking": 116461.9
   },
   {
    "n": 12,
    "brute_force": null,
    "layers": 877245,
    "backtracking": 604795.8
   },
   {
    "n": 14,
    "brute_force": null,
    "layers": 4622428.5,
    "backtracking": 3084319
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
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
     "match",
     "match.html"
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
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
