// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_columns": "pub fn min_distance(word1: String, word2: String) -> i32 {\n    // Rastojanje je isto u oba smera. Duža reč ide u bitove, jer se po\n    // njoj štedi, a kraća se čita slovo po slovo.\n    let (long, short) = if word1.len() >= word2.len() {\n        (word1, word2)\n    } else {\n        (word2, word1)\n    };\n    if short.is_empty() {\n        return long.len() as i32;\n    }\n\n    /// Po 64 reda tabele: gde je polje za 1 veće od onog iznad, a gde\n    /// za 1 manje. Gde nije ni jedno ni drugo, ista su.\n    struct Block {\n        places: [u64; 26],\n        up: u64,\n        down: u64,\n    }\n\n    // places[c] ima jedinicu na svakom mestu na kom u dugoj reči stoji c.\n    // Prva kolona tabele je 0, 1, 2, 3..., pa svuda raste.\n    let mut blocks: Vec<Block> = long\n        .as_bytes()\n        .chunks(64)\n        .map(|letters| {\n            let mut places = [0; 26];\n            for (bit, c) in letters.iter().enumerate() {\n                places[usize::from(c - b'a')] |= 1 << bit;\n            }\n            Block {\n                places,\n                up: u64::MAX,\n                down: 0,\n            }\n        })\n        .collect();\n\n    // Poslednji red je na ovom bitu poslednjeg bloka.\n    let last_bit = (long.len() - 1) % 64;\n    // Vrednost u poslednjem redu: za praznu kraću reč su to sva brisanja.\n    let mut score = long.len() as i32;\n\n    for c in short.bytes() {\n        // Razlika prema koloni levo, koja ulazi u blok odozgo. U nultom\n        // redu je uvek +1, jer tamo stoji 0, 1, 2, 3...\n        let (mut plus_in, mut minus_in) = (1, 0);\n        let (mut plus, mut minus) = (0, 0);\n\n        for block in &mut blocks {\n            let same = block.places[usize::from(c - b'a')];\n            let (up, down) = (block.up, block.down);\n\n            // Redovi u kojima je polje jednako onom gore levo. Prenos pri\n            // sabiranju provuče taj podatak niz ceo blok odjednom.\n            let free = same | minus_in;\n            let equal = (((free & up).wrapping_add(up)) ^ up) | free | down;\n\n            // Razlike prema koloni levo, za sva 64 reda.\n            plus = down | !(equal | up);\n            minus = up & equal;\n\n            // Pomeranje za jedan red: razlika iznad polja. Najviši bit\n            // prelazi u sledeći blok.\n            let plus_above = plus << 1 | plus_in;\n            let minus_above = minus << 1 | minus_in;\n            (plus_in, minus_in) = (plus >> 63, minus >> 63);\n\n            // Nove razlike po redovima, za kolonu koja je sada gotova.\n            let touched = same | down;\n            block.up = minus_above | !(touched | plus_above);\n            block.down = plus_above & touched;\n        }\n\n        // Od cele kolone treba samo polje u poslednjem redu.\n        score += (plus >> last_bit & 1) as i32;\n        score -= (minus >> last_bit & 1) as i32;\n    }\n\n    score\n}\n",
  "brute_force": "pub fn min_distance(word1: String, word2: String) -> i32 {\n    /// Najmanje izmena da tekst `a` postane tekst `b`.\n    fn edits(a: &[u8], b: &[u8]) -> i32 {\n        match (a, b) {\n            // Prva slova su ista: ostaju gde jesu, i ništa se ne plaća.\n            ([x, a @ ..], [y, b @ ..]) if x == y => edits(a, b),\n            // Različita su, pa jedna izmena mora da se plati. Koja je\n            // najbolja, zna se tek kad se probaju sve tri.\n            ([_, rest_a @ ..], [_, rest_b @ ..]) => {\n                let replace = edits(rest_a, rest_b);\n                let delete = edits(rest_a, b);\n                let insert = edits(a, rest_b);\n                1 + replace.min(delete).min(insert)\n            }\n            // Jedan tekst je potrošen. Ostatak drugog se briše ili\n            // dodaje, slovo po slovo.\n            _ => (a.len() + b.len()) as i32,\n        }\n    }\n\n    edits(word1.as_bytes(), word2.as_bytes())\n}\n",
  "diagonals": "pub fn min_distance(word1: String, word2: String) -> i32 {\n    let (a, b) = (word1.as_bytes(), word2.as_bytes());\n\n    // Besplatan hod: dok su slova ista, ide se ukoso.\n    let slide = |mut row: usize, mut col: usize| {\n        while row < a.len() && col < b.len() && a[row] == b[col] {\n            row += 1;\n            col += 1;\n        }\n        row\n    };\n\n    // Dijagonala su polja sa istim col - row. Brojevi se pomeraju za\n    // a.len() + 1, da ne budu negativni i da na oba kraja ostane mesta.\n    let zero = a.len() + 1;\n    let goal = zero + b.len() - a.len();\n    // Najdalji red na svakoj dijagonali; NEVER znači \"nije dostignuta\".\n    const NEVER: i32 = i32::MIN / 2;\n    let mut reach = vec![NEVER; a.len() + b.len() + 3];\n    reach[zero] = slide(0, 0) as i32;\n    let mut edits = 0;\n\n    // Cilj je kraj obe reči, dakle poslednji red na dijagonali goal.\n    while reach[goal] < a.len() as i32 {\n        edits += 1;\n        let low = zero.saturating_sub(edits).max(1);\n        let high = (zero + edits).min(reach.len() - 2);\n        // Stara vrednost levog suseda, pre upisa u ovom talasu.\n        let mut left = reach[low - 1];\n        for d in low..=high {\n            // Dodavanje ostaje u istom redu, a zamena i brisanje prelaze\n            // u sledeći. Uzima se ono što stigne najdalje.\n            let row = left.max(reach[d] + 1).max(reach[d + 1] + 1);\n            left = reach[d];\n            if row < 0 {\n                continue;\n            }\n            // Ne dalje od kraja jedne ili druge reči.\n            let last = a.len().min(b.len() + zero - d);\n            let row = last.min(row as usize);\n            reach[d] = slide(row, row + d - zero) as i32;\n        }\n    }\n\n    edits as i32\n}\n",
  "one_row": "pub fn min_distance(word1: String, word2: String) -> i32 {\n    let target = word2.as_bytes();\n\n    // row[j]: izmene od dosad pročitanog dela prve reči do prvih j slova\n    // druge. Na početku je pročitano ništa, pa se svih j slova dodaje.\n    let mut row: Vec<i32> = (0..=target.len() as i32).collect();\n\n    for (i, x) in word1.bytes().enumerate() {\n        // Polje gore levo, iz prethodnog reda.\n        let mut corner = row[0];\n        // Do praznog teksta vodi samo brisanje svih i + 1 slova.\n        row[0] = i as i32 + 1;\n\n        for (j, &y) in target.iter().enumerate() {\n            // Sačuvaj gornje polje pre nego što se prepiše.\n            let above = row[j + 1];\n            // Ista slova se uparuju besplatno, a različita uz zamenu.\n            let pair = corner + i32::from(x != y);\n            // Brisanje dolazi odozgo, a dodavanje sleva.\n            row[j + 1] = pair.min(above.min(row[j]) + 1);\n            corner = above;\n        }\n    }\n\n    row[target.len()]\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "brute_force": 263.3,
    "one_row": 61.7,
    "diagonals": 101.2,
    "bit_columns": 79.7
   },
   {
    "n": 5,
    "brute_force": 5827.9,
    "one_row": 91.2,
    "diagonals": 176.5,
    "bit_columns": 91.6
   },
   {
    "n": 10,
    "brute_force": 19853133.8,
    "one_row": 225.3,
    "diagonals": 533.5,
    "bit_columns": 121.4
   },
   {
    "n": 30,
    "brute_force": null,
    "one_row": 1686.8,
    "diagonals": 3514.2,
    "bit_columns": 242.3
   },
   {
    "n": 100,
    "brute_force": null,
    "one_row": 18791.3,
    "diagonals": 33053.9,
    "bit_columns": 1052.2
   },
   {
    "n": 200,
    "brute_force": null,
    "one_row": 74410.9,
    "diagonals": 125025.2,
    "bit_columns": 3626.6
   },
   {
    "n": 500,
    "brute_force": null,
    "one_row": 463936.8,
    "diagonals": 753825.2,
    "bit_columns": 16706.1
   }
  ],
  "typos": [
   {
    "n": 3,
    "brute_force": 52.5,
    "one_row": 80.4,
    "diagonals": 68.5,
    "bit_columns": 98.3
   },
   {
    "n": 5,
    "brute_force": 97.9,
    "one_row": 110.1,
    "diagonals": 73.3,
    "bit_columns": 109.6
   },
   {
    "n": 10,
    "brute_force": 37664.2,
    "one_row": 245.4,
    "diagonals": 83.5,
    "bit_columns": 141.2
   },
   {
    "n": 30,
    "brute_force": null,
    "one_row": 1711.1,
    "diagonals": 140.7,
    "bit_columns": 265.6
   },
   {
    "n": 100,
    "brute_force": null,
    "one_row": 18775.7,
    "diagonals": 389.8,
    "bit_columns": 1048.9
   },
   {
    "n": 200,
    "brute_force": null,
    "one_row": 74246.8,
    "diagonals": 1019.2,
    "bit_columns": 3607.7
   },
   {
    "n": 500,
    "brute_force": null,
    "one_row": 461618.1,
    "diagonals": 4406.6,
    "bit_columns": 16655.1
   }
  ],
  "short": [
   {
    "n": 3,
    "brute_force": 72.9,
    "one_row": 68.6,
    "diagonals": 109,
    "bit_columns": 87.9
   },
   {
    "n": 5,
    "brute_force": 88.3,
    "one_row": 74.1,
    "diagonals": 151.5,
    "bit_columns": 89.8
   },
   {
    "n": 10,
    "brute_force": 160,
    "one_row": 88.9,
    "diagonals": 316.8,
    "bit_columns": 95.2
   },
   {
    "n": 30,
    "brute_force": null,
    "one_row": 233.8,
    "diagonals": 1886.1,
    "bit_columns": 123.9
   },
   {
    "n": 100,
    "brute_force": null,
    "one_row": 1852.2,
    "diagonals": 17616.6,
    "bit_columns": 288.4
   },
   {
    "n": 200,
    "brute_force": null,
    "one_row": 7270.9,
    "diagonals": 67218.3,
    "bit_columns": 684.7
   },
   {
    "n": 500,
    "brute_force": null,
    "one_row": 47424.6,
    "diagonals": 405939.8,
    "bit_columns": 2492.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Edit distance",
     "rastojanje-izmene.html"
    ],
    [
     "Grid traversal",
     "kretanje-po-mrezi.html"
    ],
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
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Myers' bit-parallel algorithm",
     "majersov-postupak.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ],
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chunks",
     "chunks.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
