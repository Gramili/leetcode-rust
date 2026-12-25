// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "char_by_char": "pub fn generate_possible_next_moves(current_state: String) -> Vec<String> {\n    let signs = current_state.as_bytes();\n    let mut moves = Vec::new();\n    for right in 1..signs.len() {\n        let left = right - 1;\n        if signs[left] == b'+' && signs[right] == b'+' {\n            // Svaki znak se pita da li je baš on jedan od dva okrenuta.\n            let turned = |k| k == left || k == right;\n            let row = current_state.chars().enumerate();\n            let next = row.map(|(k, sign)| if turned(k) { '-' } else { sign });\n            moves.push(next.collect());\n        }\n    }\n    moves\n}\n",
  "flip_and_undo": "pub fn generate_possible_next_moves(current_state: String) -> Vec<String> {\n    let mut row = current_state;\n    let mut moves = Vec::new();\n    for right in 1..row.len() {\n        let pair = right - 1..right + 1;\n        if row[pair.clone()] == *\"++\" {\n            // Potez se odigra na samom redu, pa se red prepiše u odgovor.\n            row.replace_range(pair.clone(), \"--\");\n            moves.push(row.clone());\n            // Sledeći potez kreće od početnog reda, a ne od ovog.\n            row.replace_range(pair, \"++\");\n        }\n    }\n    moves\n}\n",
  "three_pieces": "pub fn generate_possible_next_moves(current_state: String) -> Vec<String> {\n    let mut moves = Vec::new();\n    // Prozori se preklapaju, pa \"+++\" daje dva para, a ne jedan.\n    for (i, pair) in current_state.as_bytes().windows(2).enumerate() {\n        if pair == b\"++\" {\n            // Dužina je poznata unapred, pa se memorija traži jednom.\n            let mut next = String::with_capacity(current_state.len());\n            next.push_str(&current_state[..i]);\n            next.push_str(\"--\");\n            next.push_str(&current_state[i + 2..]);\n            moves.push(next);\n        }\n    }\n    moves\n}\n"
 },
 "bench": {
  "plus": [
   {
    "n": 4,
    "char_by_char": 157.3,
    "three_pieces": 108.7,
    "flip_and_undo": 147.5,
    "format": 232,
    "copy_then_patch": 153.2,
    "flip_bytes": 122.6,
    "concat": 155
   },
   {
    "n": 10,
    "char_by_char": 929.7,
    "three_pieces": 430.7,
    "flip_and_undo": 568.4,
    "format": 986.2,
    "copy_then_patch": 572.2,
    "flip_bytes": 485.8,
    "concat": 554.6
   },
   {
    "n": 50,
    "char_by_char": 12544.1,
    "three_pieces": 1846.2,
    "flip_and_undo": 2539.8,
    "format": 5970.6,
    "copy_then_patch": 2602.1,
    "flip_bytes": 2027,
    "concat": 2430.4
   },
   {
    "n": 100,
    "char_by_char": 36557.6,
    "three_pieces": 3390.9,
    "flip_and_undo": 4858.9,
    "format": 15199.8,
    "copy_then_patch": 4912.1,
    "flip_bytes": 3927.1,
    "concat": 4691
   },
   {
    "n": 500,
    "char_by_char": 653141.2,
    "three_pieces": 30730.6,
    "flip_and_undo": 39452.9,
    "format": 97408.7,
    "copy_then_patch": 41831.2,
    "flip_bytes": 39800.6,
    "concat": 38787.9
   }
  ],
  "mixed": [
   {
    "n": 4,
    "char_by_char": 65.8,
    "three_pieces": 52.2,
    "flip_and_undo": 64,
    "format": 78.3,
    "copy_then_patch": 59.5,
    "flip_bytes": 58.4,
    "concat": 61.4
   },
   {
    "n": 10,
    "char_by_char": 244.4,
    "three_pieces": 110.7,
    "flip_and_undo": 156.1,
    "format": 243.8,
    "copy_then_patch": 142.1,
    "flip_bytes": 135.4,
    "concat": 147.9
   },
   {
    "n": 50,
    "char_by_char": 3132.8,
    "three_pieces": 556.1,
    "flip_and_undo": 884,
    "format": 1581.8,
    "copy_then_patch": 735.4,
    "flip_bytes": 666.6,
    "concat": 725
   },
   {
    "n": 100,
    "char_by_char": 8887.1,
    "three_pieces": 1122.6,
    "flip_and_undo": 1672.6,
    "format": 3901.1,
    "copy_then_patch": 1553.2,
    "flip_bytes": 1473.7,
    "concat": 1547.3
   },
   {
    "n": 500,
    "char_by_char": 160503.1,
    "three_pieces": 10332.5,
    "flip_and_undo": 11983.9,
    "format": 26592.2,
    "copy_then_patch": 11656.6,
    "flip_bytes": 12458.4,
    "concat": 11726.6
   }
  ],
  "none": [
   {
    "n": 4,
    "char_by_char": 21.7,
    "three_pieces": 20.6,
    "flip_and_undo": 23.5,
    "format": 20.2,
    "copy_then_patch": 20.2,
    "flip_bytes": 20.5,
    "concat": 21.1
   },
   {
    "n": 10,
    "char_by_char": 30.9,
    "three_pieces": 28.9,
    "flip_and_undo": 38,
    "format": 28.3,
    "copy_then_patch": 25.6,
    "flip_bytes": 28.9,
    "concat": 28.5
   },
   {
    "n": 50,
    "char_by_char": 124.4,
    "three_pieces": 111.3,
    "flip_and_undo": 154.9,
    "format": 107,
    "copy_then_patch": 101.4,
    "flip_bytes": 152.4,
    "concat": 106.8
   },
   {
    "n": 100,
    "char_by_char": 175.6,
    "three_pieces": 152.2,
    "flip_and_undo": 234.3,
    "format": 138.4,
    "copy_then_patch": 127.7,
    "flip_bytes": 341.9,
    "concat": 134.5
   },
   {
    "n": 500,
    "char_by_char": 596,
    "three_pieces": 472.1,
    "flip_and_undo": 904.7,
    "format": 362.7,
    "copy_then_patch": 344.8,
    "flip_bytes": 1841.4,
    "concat": 358.6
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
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
     "clone",
     "clone.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
