// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "cycle": "/// Koliko puta cela rečenica stane na ekran.\npub fn words_typing(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {\n    let (rows, cols) = (rows as usize, cols as usize);\n    // takva reč ne staje ni u prazan red, pa se rečenica nikad ne završi\n    if sentence.iter().any(|w| w.len() > cols) {\n        return 0;\n    }\n    let text = sentence.join(\" \") + \" \";\n    let text = text.as_bytes();\n    // starts[r]: znak kojim počinje red r, u beskonačno ponovljenom tekstu\n    let mut starts = vec![0];\n    // za svako mesto u rečenici: prvi red koji je tu počeo\n    let mut seen = vec![None; text.len()];\n    for row in 0..rows {\n        let at = starts[row];\n        if let Some(first) = seen[at % text.len()] {\n            // Od reda first se sve ponavlja: isti redovi, isti pomeraj.\n            let (period, left) = (row - first, rows - row);\n            let whole = left / period * (at - starts[first]);\n            let part = starts[first + left % period] - starts[first];\n            return ((at + whole + part) / text.len()) as i32;\n        }\n        seen[at % text.len()] = Some(row);\n        // skok za ceo red, pa nazad do razmaka ispred reči koja ne staje\n        let mut end = at + cols;\n        while text[end % text.len()] != b' ' {\n            end -= 1;\n        }\n        starts.push(end + 1);\n    }\n    // redova je bilo premalo da se išta ponovi\n    (starts[rows] / text.len()) as i32\n}\n",
  "joined_text": "/// Koliko puta cela rečenica stane na ekran.\npub fn words_typing(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {\n    let cols = cols as usize;\n    // takva reč ne staje ni u prazan red, pa se rečenica nikad ne završi\n    if sentence.iter().any(|w| w.len() > cols) {\n        return 0;\n    }\n    // razmak i na kraju: tekst se nastavlja na sopstveni početak\n    let text = sentence.join(\" \") + \" \";\n    let text = text.as_bytes();\n    // redni broj znaka kojim počinje red, u beskonačno ponovljenom tekstu\n    let mut at = 0;\n    for _ in 0..rows {\n        // prvi znak koji više ne staje u red\n        at += cols;\n        // ako je usred reči, ta reč cela prelazi u sledeći red\n        while text[at % text.len()] != b' ' {\n            at -= 1;\n        }\n        // razmak na prelomu ne ide ni u jedan red\n        at += 1;\n    }\n    (at / text.len()) as i32\n}\n",
  "row_table": "/// Koliko puta cela rečenica stane na ekran.\npub fn words_typing(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {\n    let lengths: Vec<i32> = sentence.iter().map(|w| w.len() as i32).collect();\n    let n = lengths.len();\n    // rečenica sa razmakom iza svake reči\n    let whole: i32 = lengths.iter().map(|l| l + 1).sum();\n    // iza poslednje reči u redu razmak ne treba, pa kao da je red duži za 1\n    let (repeats, rest) = ((cols + 1) / whole, (cols + 1) % whole);\n    let table: Vec<(i32, usize)> = (0..n)\n        .map(|start| {\n            // cele rečenice ne menjaju reč kojom se nastavlja\n            let (mut finished, mut word, mut free) = (repeats, start, rest);\n            while lengths[word] < free {\n                free -= lengths[word] + 1;\n                word += 1;\n                if word == n {\n                    word = 0;\n                    finished += 1;\n                }\n            }\n            (finished, word)\n        })\n        .collect();\n\n    let (mut total, mut start) = (0, 0);\n    for _ in 0..rows {\n        let (finished, next) = table[start];\n        total += finished;\n        start = next;\n    }\n    total\n}\n",
  "word_by_word": "/// Koliko puta cela rečenica stane na ekran.\npub fn words_typing(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {\n    let lengths: Vec<i32> = sentence.iter().map(|w| w.len() as i32).collect();\n    let mut word = 0;\n    let mut finished = 0;\n    for _ in 0..rows {\n        // slobodna mesta u ovom redu, od sledeće reči nadalje\n        let mut free = cols;\n        while lengths[word] <= free {\n            // Iza reči ide i razmak. Kad je red tačno pun, razmaka nema, a\n            // ostaje 0 mesta, pa nijedna reč više ne staje.\n            free = (free - lengths[word] - 1).max(0);\n            word += 1;\n            if word == lengths.len() {\n                word = 0;\n                finished += 1;\n            }\n        }\n    }\n    finished\n}\n"
 },
 "bench": {
  "square": [
   {
    "n": 10,
    "word_by_word": 312,
    "row_table": 352,
    "joined_text": 751,
    "cycle": 1241,
    "lazy": 334,
    "table_cycle": 496
   },
   {
    "n": 100,
    "word_by_word": 3759,
    "row_table": 582,
    "joined_text": 2631,
    "cycle": 1129,
    "lazy": 596,
    "table_cycle": 507
   },
   {
    "n": 1000,
    "word_by_word": 355069,
    "row_table": 2222,
    "joined_text": 20617,
    "cycle": 1181,
    "lazy": 2882,
    "table_cycle": 524
   },
   {
    "n": 3000,
    "word_by_word": 2880567,
    "row_table": 6326,
    "joined_text": 58028,
    "cycle": 1530,
    "lazy": 8398,
    "table_cycle": 981
   },
   {
    "n": 10000,
    "word_by_word": 33128665,
    "row_table": 18984,
    "joined_text": 222903,
    "cycle": 1508,
    "lazy": 26068,
    "table_cycle": 989
   },
   {
    "n": 20000,
    "word_by_word": 135684530,
    "row_table": 37055,
    "joined_text": 430438,
    "cycle": 1526,
    "lazy": 51231,
    "table_cycle": 985
   }
  ],
  "letters": [
   {
    "n": 10,
    "word_by_word": 1523,
    "row_table": 3290,
    "joined_text": 2628,
    "cycle": 3909,
    "lazy": 2503,
    "table_cycle": 2687
   },
   {
    "n": 100,
    "word_by_word": 11015,
    "row_table": 11471,
    "joined_text": 3657,
    "cycle": 4651,
    "lazy": 5654,
    "table_cycle": 6973
   },
   {
    "n": 1000,
    "word_by_word": 885216,
    "row_table": 19513,
    "joined_text": 10610,
    "cycle": 4634,
    "lazy": 10287,
    "table_cycle": 8487
   },
   {
    "n": 3000,
    "word_by_word": 7651190,
    "row_table": 18700,
    "joined_text": 26369,
    "cycle": 4842,
    "lazy": 13863,
    "table_cycle": 6896
   },
   {
    "n": 10000,
    "word_by_word": 85605800,
    "row_table": 31265,
    "joined_text": 81437,
    "cycle": 4831,
    "lazy": 31689,
    "table_cycle": 6862
   },
   {
    "n": 20000,
    "word_by_word": 349175648,
    "row_table": 49612,
    "joined_text": 163791,
    "cycle": 4839,
    "lazy": 56420,
    "table_cycle": 6815
   }
  ],
  "tall": [
   {
    "n": 10,
    "word_by_word": 1602,
    "row_table": 3915,
    "joined_text": 3705,
    "cycle": 4361,
    "lazy": 2599,
    "table_cycle": 2791
   },
   {
    "n": 100,
    "word_by_word": 2941,
    "row_table": 4041,
    "joined_text": 6117,
    "cycle": 5609,
    "lazy": 3246,
    "table_cycle": 3432
   },
   {
    "n": 1000,
    "word_by_word": 13797,
    "row_table": 5683,
    "joined_text": 22941,
    "cycle": 5607,
    "lazy": 5447,
    "table_cycle": 3414
   },
   {
    "n": 3000,
    "word_by_word": 38425,
    "row_table": 9226,
    "joined_text": 60297,
    "cycle": 5721,
    "lazy": 10617,
    "table_cycle": 3548
   },
   {
    "n": 10000,
    "word_by_word": 114550,
    "row_table": 22050,
    "joined_text": 191429,
    "cycle": 5648,
    "lazy": 28303,
    "table_cycle": 3527
   },
   {
    "n": 20000,
    "word_by_word": 225534,
    "row_table": 39997,
    "joined_text": 379336,
    "cycle": 5682,
    "lazy": 53680,
    "table_cycle": 3527
   }
  ],
  "flat": [
   {
    "n": 10,
    "word_by_word": 1418,
    "row_table": 3004,
    "joined_text": 3420,
    "cycle": 3866,
    "lazy": 2435,
    "table_cycle": 2501
   },
   {
    "n": 100,
    "word_by_word": 1467,
    "row_table": 5938,
    "joined_text": 3413,
    "cycle": 3871,
    "lazy": 2476,
    "table_cycle": 2555
   },
   {
    "n": 1000,
    "word_by_word": 1949,
    "row_table": 12833,
    "joined_text": 3421,
    "cycle": 3876,
    "lazy": 2578,
    "table_cycle": 2641
   },
   {
    "n": 3000,
    "word_by_word": 3500,
    "row_table": 12010,
    "joined_text": 3509,
    "cycle": 4053,
    "lazy": 2710,
    "table_cycle": 2772
   },
   {
    "n": 10000,
    "word_by_word": 7252,
    "row_table": 13362,
    "joined_text": 3539,
    "cycle": 4103,
    "lazy": 2741,
    "table_cycle": 2846
   },
   {
    "n": 20000,
    "word_by_word": 12513,
    "row_table": 13450,
    "joined_text": 3518,
    "cycle": 4100,
    "lazy": 2711,
    "table_cycle": 2787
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
    ],
    [
     "Text wrapping",
     "prelamanje-teksta.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Cycle and stride",
     "ciklus-i-korak.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Pigeonhole principle",
     "golubiji-princip.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "join and concat",
     "join-i-concat.html"
    ]
   ]
  ]
 ]
};
