// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_depth": "pub fn length_longest_path(input: String) -> i32 {\n    // before[d]: koliko znakova stoji ispred imena na dubini d, sa kosim\n    // crtama. Ispred korena nema ničega.\n    let mut before = vec![0];\n    let mut longest = 0;\n    // Šta je do sada pročitano od tekućeg reda.\n    let (mut depth, mut length, mut is_file) = (0, 0, false);\n    // Dodat prelom na kraju zatvara i poslednji red.\n    for byte in input.bytes().chain([b'\\n']) {\n        match byte {\n            b'\\t' => depth += 1,\n            b'\\n' => {\n                let path = before[depth] + length;\n                if is_file {\n                    longest = longest.max(path);\n                } else if depth + 1 < before.len() {\n                    // Raniji folder sa ove dubine više nikom nije predak.\n                    before[depth + 1] = path + 1;\n                } else {\n                    before.push(path + 1);\n                }\n                // Sledeći red kreće od nule.\n                (depth, length, is_file) = (0, 0, false);\n            }\n            _ => {\n                length += 1;\n                is_file |= byte == b'.';\n            }\n        }\n    }\n    longest\n}\n",
  "full_path": "pub fn length_longest_path(input: String) -> i32 {\n    // Imena na putu do tekućeg reda, od korena naniže.\n    let mut names: Vec<&str> = Vec::new();\n    let mut longest = 0;\n    for line in input.split('\\n') {\n        // Koliko je tabulatora skinuto, tolika je dubina.\n        let name = line.trim_start_matches('\\t');\n        let depth = line.len() - name.len();\n        // Zadrži samo pretke; sve dublje pripada nekom ranijem redu.\n        names.truncate(depth);\n        names.push(name);\n        // Tačku ima samo fajl. Folder sam po sebi nije odgovor.\n        if name.contains('.') {\n            let path = names.join(\"/\");\n            longest = longest.max(path.len());\n        }\n    }\n    longest as i32\n}\n",
  "length_stack": "pub fn length_longest_path(input: String) -> i32 {\n    // Dužine puteva otvorenih foldera; najdublji je na vrhu.\n    let mut open: Vec<usize> = Vec::new();\n    let mut longest = 0;\n    for line in input.split('\\n') {\n        // Koliko je tabulatora skinuto, tolika je dubina.\n        let name = line.trim_start_matches('\\t');\n        let depth = line.len() - name.len();\n        // Na dubini d ostaje tačno d predaka. Višak može da bude i veći od\n        // jedan, pa je ovo petlja, a ne uslov.\n        while open.len() > depth {\n            open.pop();\n        }\n        let before = open.last().copied().unwrap_or(0);\n        let length = before + name.len();\n        if name.contains('.') {\n            longest = longest.max(length);\n        } else {\n            // Jedan više, za kosu crtu iza imena foldera.\n            open.push(length + 1);\n        }\n    }\n    longest as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 30,
    "full_path": 155.4,
    "length_stack": 118.2,
    "by_depth": 113.2,
    "lines": 142.4
   },
   {
    "n": 100,
    "full_path": 566.1,
    "length_stack": 404.5,
    "by_depth": 293.2,
    "lines": 430.8
   },
   {
    "n": 1000,
    "full_path": 5505,
    "length_stack": 3964.7,
    "by_depth": 2536.3,
    "lines": 3625.2
   },
   {
    "n": 10000,
    "full_path": 54523.4,
    "length_stack": 39480.8,
    "by_depth": 24803,
    "lines": 35033.3
   }
  ],
  "long": [
   {
    "n": 30,
    "full_path": 147.4,
    "length_stack": 87.6,
    "by_depth": 100,
    "lines": 113.7
   },
   {
    "n": 100,
    "full_path": 447.5,
    "length_stack": 175,
    "by_depth": 208.6,
    "lines": 192.5
   },
   {
    "n": 1000,
    "full_path": 5501.9,
    "length_stack": 1586,
    "by_depth": 1647.6,
    "lines": 1535.1
   },
   {
    "n": 10000,
    "full_path": 176656.5,
    "length_stack": 15480.7,
    "by_depth": 15818.9,
    "lines": 14289.5
   }
  ],
  "deep": [
   {
    "n": 30,
    "full_path": 228.4,
    "length_stack": 159.5,
    "by_depth": 135.7,
    "lines": 182
   },
   {
    "n": 100,
    "full_path": 438.6,
    "length_stack": 371.3,
    "by_depth": 284.8,
    "lines": 401.3
   },
   {
    "n": 1000,
    "full_path": 2214.5,
    "length_stack": 1991.3,
    "by_depth": 1577.7,
    "lines": 2118.4
   },
   {
    "n": 10000,
    "full_path": 16924,
    "length_stack": 16457.7,
    "by_depth": 12663.4,
    "lines": 16566.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Stack",
     "stek.html"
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Root-to-leaf path",
     "put-od-korena-do-lista.html"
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
     "chain",
     "chain.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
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
     "split",
     "split.html"
    ],
    [
     "trim",
     "trim.html"
    ],
    [
     "truncate",
     "truncate.html"
    ]
   ]
  ]
 ]
};
