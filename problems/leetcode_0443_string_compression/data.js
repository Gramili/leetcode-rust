// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "new_text": "pub fn compress(chars: &mut Vec<char>) -> i32 {\n    let mut text = String::new();\n    // Svaki isečak je jedna cela grupa istih susednih znakova.\n    for run in chars.chunk_by(|a, b| a == b) {\n        text.push(run[0]);\n        // Grupa od jednog znaka se piše bez broja.\n        if run.len() > 1 {\n            text.push_str(&run.len().to_string());\n        }\n    }\n    // Zapis nikad nije duži od niza, pa za svaki znak ima mesta.\n    let mut len = 0;\n    for (slot, c) in chars.iter_mut().zip(text.chars()) {\n        *slot = c;\n        len += 1;\n    }\n    len\n}\n",
  "read_write": "pub fn compress(chars: &mut Vec<char>) -> i32 {\n    let (mut read, mut write) = (0, 0);\n    while read < chars.len() {\n        // Cela grupa se pročita pre nego što se išta upiše.\n        let letter = chars[read];\n        let same = chars[read..].iter().take_while(|c| **c == letter);\n        let mut run = same.count();\n        read += run;\n\n        chars[write] = letter;\n        write += 1;\n        if run > 1 {\n            // Koliko cifara ima broj: 9 je jedna, 10 su dve.\n            let digits = run.ilog10() as usize + 1;\n            // Cifre se dobijaju od jedinica, pa se mesta pune otpozadi.\n            for slot in chars[write..write + digits].iter_mut().rev() {\n                *slot = char::from(b'0' + (run % 10) as u8);\n                run /= 10;\n            }\n            write += digits;\n        }\n    }\n    write as i32\n}\n",
  "splice": "pub fn compress(chars: &mut Vec<char>) -> i32 {\n    let mut start = 0;\n    while start < chars.len() {\n        let letter = chars[start];\n        let same = chars[start..].iter().take_while(|c| **c == letter);\n        let run = same.count();\n        // Znak ostaje gde jeste, a dira se samo ono iza njega.\n        start += 1;\n        if run > 1 {\n            let digits = run.to_string();\n            // Ostalih run - 1 znakova menjaju cifre. Ceo rep niza se pri\n            // tom pomera ulevo, i to za svaku grupu iznova.\n            chars.splice(start..start + run - 1, digits.chars());\n            start += digits.len();\n        }\n    }\n    chars.len() as i32\n}\n"
 },
 "bench": {
  "distinct": [
   {
    "n": 10,
    "splice": 28.4,
    "new_text": 97.7,
    "read_write": 32.6
   },
   {
    "n": 30,
    "splice": 75.9,
    "new_text": 215.7,
    "read_write": 89
   },
   {
    "n": 100,
    "splice": 259.5,
    "new_text": 647.6,
    "read_write": 278.2
   },
   {
    "n": 500,
    "splice": 1087.5,
    "new_text": 2132.6,
    "read_write": 1032.1
   },
   {
    "n": 2000,
    "splice": 5011.5,
    "new_text": 7421.6,
    "read_write": 5465.5
   }
  ],
  "short": [
   {
    "n": 10,
    "splice": 163.8,
    "new_text": 185.6,
    "read_write": 60.9
   },
   {
    "n": 30,
    "splice": 491.1,
    "new_text": 566.9,
    "read_write": 167.9
   },
   {
    "n": 100,
    "splice": 1702.3,
    "new_text": 1710,
    "read_write": 530.4
   },
   {
    "n": 500,
    "splice": 10892.8,
    "new_text": 7161.5,
    "read_write": 2602.7
   },
   {
    "n": 2000,
    "splice": 79149.6,
    "new_text": 27315.8,
    "read_write": 10379.1
   }
  ],
  "long": [
   {
    "n": 10,
    "splice": 48.6,
    "new_text": 77.6,
    "read_write": 19.6
   },
   {
    "n": 30,
    "splice": 97.9,
    "new_text": 124,
    "read_write": 49.1
   },
   {
    "n": 100,
    "splice": 316.4,
    "new_text": 353.4,
    "read_write": 147.2
   },
   {
    "n": 500,
    "splice": 1959.2,
    "new_text": 1526.1,
    "read_write": 679.6
   },
   {
    "n": 2000,
    "splice": 14236.2,
    "new_text": 5430.3,
    "read_write": 2672.9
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
     "Auxiliary array",
     "pomocni-niz.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Read and write pointers",
     "citanje-i-pisanje.html"
    ],
    [
     "Shifting values",
     "pomeranje-vrednosti.html"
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
     "char::from",
     "char-from.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "splice",
     "splice.html"
    ],
    [
     "take_while",
     "take-while.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
