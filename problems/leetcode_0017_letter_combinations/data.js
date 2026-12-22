// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "pub fn letter_combinations(digits: String) -> Vec<String> {\n    // Slova na tasterima telefona; cifra je indeks, a 0 i 1 nemaju slova.\n    const KEYS: [&str; 10] = [\n        \"\", \"\", \"abc\", \"def\", \"ghi\", \"jkl\", \"mno\", \"pqrs\", \"tuv\", \"wxyz\",\n    ];\n\n    /// Dopunjava reč slovima za preostale cifre, na sve načine.\n    fn extend(digits: &[u8], word: &mut String, found: &mut Vec<String>) {\n        match digits {\n            // Cifara više nema: reč je gotova. Ona se i dalje menja, pa se\n            // u rezultat stavlja kopija.\n            [] => found.push(word.clone()),\n\n            [digit, rest @ ..] => {\n                for letter in KEYS[usize::from(digit - b'0')].chars() {\n                    // Izaberi slovo, reši ostatak, pa povuci izbor.\n                    word.push(letter);\n                    extend(rest, word, found);\n                    word.pop();\n                }\n            }\n        }\n    }\n\n    let mut found = Vec::new();\n    // Za prazan ulaz bi rekurzija vratila jednu praznu reč.\n    if !digits.is_empty() {\n        extend(digits.as_bytes(), &mut String::new(), &mut found);\n    }\n    found\n}\n",
  "counting": "pub fn letter_combinations(digits: String) -> Vec<String> {\n    // Slova na tasterima telefona; cifra je indeks, a 0 i 1 nemaju slova.\n    const KEYS: [&str; 10] = [\n        \"\", \"\", \"abc\", \"def\", \"ghi\", \"jkl\", \"mno\", \"pqrs\", \"tuv\", \"wxyz\",\n    ];\n\n    if digits.is_empty() {\n        return Vec::new();\n    }\n\n    // Slova za svaku cifru ulaza, redom.\n    let keys: Vec<&[u8]> = digits\n        .bytes()\n        .map(|digit| KEYS[usize::from(digit - b'0')].as_bytes())\n        .collect();\n\n    // Broj reči je proizvod: svaki izbor ide sa svakim.\n    let total: usize = keys.iter().map(|letters| letters.len()).product();\n\n    (0..total)\n        .map(|index| {\n            let mut word = String::with_capacity(keys.len());\n            // Blok je broj uzastopnih reči sa istim slovom na tom mestu.\n            let mut block = total;\n            for letters in &keys {\n                block /= letters.len();\n                let slot = index / block % letters.len();\n                word.push(char::from(letters[slot]));\n            }\n            word\n        })\n        .collect()\n}\n",
  "row_by_row": "pub fn letter_combinations(digits: String) -> Vec<String> {\n    // Slova na tasterima telefona; cifra je indeks, a 0 i 1 nemaju slova.\n    const KEYS: [&str; 10] = [\n        \"\", \"\", \"abc\", \"def\", \"ghi\", \"jkl\", \"mno\", \"pqrs\", \"tuv\", \"wxyz\",\n    ];\n\n    // Bez cifara nema nijedne reči, pa ni prazne.\n    if digits.is_empty() {\n        return Vec::new();\n    }\n\n    // Pre prve cifre postoji jedan početak: prazan.\n    let mut words = vec![String::new()];\n\n    for digit in digits.bytes() {\n        let letters = KEYS[usize::from(digit - b'0')];\n\n        words = words\n            .iter()\n            .flat_map(|word| {\n                // Svaka reč daje onoliko novih koliko taster ima slova, a\n                // sve te male grupe se spajaju u jedan red.\n                letters.chars().map(move |c| format!(\"{word}{c}\"))\n            })\n            .collect();\n    }\n\n    words\n}\n"
 },
 "bench": {
  "three": [
   {
    "n": 1,
    "row_by_row": 311.3,
    "counting": 170.7,
    "backtracking": 189.3
   },
   {
    "n": 2,
    "row_by_row": 1225.2,
    "counting": 542,
    "backtracking": 625.3
   },
   {
    "n": 3,
    "row_by_row": 3887.7,
    "counting": 1877.9,
    "backtracking": 1627.3
   },
   {
    "n": 4,
    "row_by_row": 11710.1,
    "counting": 6870.1,
    "backtracking": 4534.3
   },
   {
    "n": 6,
    "row_by_row": 100802.2,
    "counting": 80013.2,
    "backtracking": 38130.2
   },
   {
    "n": 8,
    "row_by_row": 1026861.2,
    "counting": 887513.8,
    "backtracking": 347571.7
   },
   {
    "n": 10,
    "row_by_row": 12084747,
    "counting": 10848058,
    "backtracking": 3712686.5
   }
  ],
  "four": [
   {
    "n": 1,
    "row_by_row": 406.6,
    "counting": 225.1,
    "backtracking": 244.2
   },
   {
    "n": 2,
    "row_by_row": 1994,
    "counting": 946.8,
    "backtracking": 967.4
   },
   {
    "n": 3,
    "row_by_row": 6758.6,
    "counting": 5145.8,
    "backtracking": 2484.4
   },
   {
    "n": 4,
    "row_by_row": 30832.6,
    "counting": 21543.3,
    "backtracking": 12493.2
   },
   {
    "n": 6,
    "row_by_row": 474245.7,
    "counting": 448103.1,
    "backtracking": 183680.1
   },
   {
    "n": 8,
    "row_by_row": 9422667,
    "counting": 10082355,
    "backtracking": 4110937
   },
   {
    "n": 10,
    "row_by_row": 185603816,
    "counting": 197356555,
    "backtracking": 65313367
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
     "Direct addressing",
     "direktno-adresiranje.html"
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
     "flat_map",
     "flat-map.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
