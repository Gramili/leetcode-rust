// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "/// Igra se proba do kraja, bez pamćenja onoga što je već viđeno.\npub fn can_win(current_state: String) -> bool {\n    fn wins(cells: &mut [u8]) -> bool {\n        for i in 1..cells.len() {\n            if cells[i - 1..=i] == *b\"++\" {\n                cells[i - 1..=i].fill(b'-');\n                let opponent = wins(cells);\n                // potez se vraća uvek, i kad je dobar\n                cells[i - 1..=i].fill(b'+');\n                if !opponent {\n                    return true;\n                }\n            }\n        }\n        // nijedan potez ne obara protivnika, ili poteza uopšte nema\n        false\n    }\n    wins(&mut current_state.into_bytes())\n}\n",
  "memo": "use std::collections::HashMap;\n\n/// Plus je jedinica u broju; stanje je zato jeftin ključ za mapu.\npub fn can_win(current_state: String) -> bool {\n    fn wins(pluses: u64, known: &mut HashMap<u64, bool>) -> bool {\n        if let Some(&answer) = known.get(&pluses) {\n            return answer;\n        }\n        // bit ostaje samo tamo gde je i susedni bit jedinica\n        let mut moves = pluses & (pluses >> 1);\n        let mut answer = false;\n        while moves != 0 && !answer {\n            let i = moves.trailing_zeros();\n            // dva susedna plusa postaju minusi\n            answer = !wins(pluses & !(0b11 << i), known);\n            moves &= moves - 1;\n        }\n        known.insert(pluses, answer);\n        answer\n    }\n    let cells = current_state.bytes().rev();\n    let pluses = cells.fold(0, |bits, c| bits << 1 | u64::from(c == b'+'));\n    wins(pluses, &mut HashMap::new())\n}\n",
  "part_lengths": "use std::collections::HashMap;\n\n/// Raspored delova i minusi između njih ne utiču na ishod, pa se ne pamte.\npub fn can_win(current_state: String) -> bool {\n    fn wins(parts: Vec<usize>, known: &mut HashMap<Vec<usize>, bool>) -> bool {\n        if let Some(&answer) = known.get(&parts) {\n            return answer;\n        }\n        let answer = (0..parts.len()).any(|i| {\n            // potez i njegova slika u ogledalu daju iste dužine\n            (0..=(parts[i] - 2) / 2).any(|left| {\n                let mut next = parts.clone();\n                let right = next.swap_remove(i) - 2 - left;\n                // deo kraći od 2 nema potez, pa se izostavlja\n                next.extend([left, right].into_iter().filter(|&len| len >= 2));\n                // uređen spisak: isti delovi su uvek isti ključ\n                next.sort_unstable();\n                !wins(next, known)\n            })\n        });\n        known.insert(parts, answer);\n        answer\n    }\n    let lengths = current_state.split('-').map(str::len);\n    let mut parts: Vec<usize> = lengths.filter(|&len| len >= 2).collect();\n    parts.sort_unstable();\n    wins(parts, &mut HashMap::new())\n}\n",
  "sprague_grundy": "/// Delovi razdvojeni minusima su nezavisne igre, pa se rešavaju posebno.\npub fn can_win(current_state: String) -> bool {\n    let parts = || current_state.split('-').map(str::len);\n    let longest = parts().max().unwrap_or(0);\n\n    // grundy[len] je broj igre od len pluseva; za 0 i 1 nema poteza\n    let mut grundy = vec![0_u32; longest + 1];\n    for len in 2..=longest {\n        // bit v je upaljen ako neki potez vodi u igru sa brojem v\n        let mut reachable = 0_u64;\n        for left in 0..=len - 2 {\n            // potez uzme dva plusa i ostavi dve nezavisne igre\n            let value = grundy[left] ^ grundy[len - 2 - left];\n            reachable |= 1 << value;\n        }\n        // najmanji broj koji nedostaje je mesto prve nule\n        grundy[len] = reachable.trailing_ones();\n    }\n    // nula je poraz, sve ostalo pobeda onoga ko je na potezu\n    parts().fold(0, |all, len| all ^ grundy[len]) != 0\n}\n"
 },
 "bench": {
  "plus": [
   {
    "n": 5,
    "backtracking": 71,
    "memo": 661.2,
    "part_lengths": 493.3,
    "sprague_grundy": 95.7
   },
   {
    "n": 10,
    "backtracking": 948.5,
    "memo": 4320.9,
    "part_lengths": 3765.4,
    "sprague_grundy": 141.6
   },
   {
    "n": 15,
    "backtracking": 79825.8,
    "memo": 75196.8,
    "part_lengths": 12266.5,
    "sprague_grundy": 219
   },
   {
    "n": 20,
    "backtracking": 3009454,
    "memo": 624708.6,
    "part_lengths": 54271.7,
    "sprague_grundy": 317.3
   },
   {
    "n": 30,
    "backtracking": null,
    "memo": 134319814,
    "part_lengths": 592687.9,
    "sprague_grundy": 650.3
   },
   {
    "n": 45,
    "backtracking": null,
    "memo": null,
    "part_lengths": 7227871,
    "sprague_grundy": 1429.4
   },
   {
    "n": 60,
    "backtracking": null,
    "memo": null,
    "part_lengths": 113618331,
    "sprague_grundy": 2417.5
   }
  ],
  "parts": [
   {
    "n": 5,
    "backtracking": 55.6,
    "memo": 372.5,
    "part_lengths": 350.6,
    "sprague_grundy": 109.9
   },
   {
    "n": 10,
    "backtracking": 379.1,
    "memo": 1914.6,
    "part_lengths": 1585.2,
    "sprague_grundy": 165.4
   },
   {
    "n": 15,
    "backtracking": 10873.3,
    "memo": 14236.6,
    "part_lengths": 4871.6,
    "sprague_grundy": 226.7
   },
   {
    "n": 20,
    "backtracking": 266129.2,
    "memo": 88327.5,
    "part_lengths": 16043.1,
    "sprague_grundy": 297.4
   },
   {
    "n": 30,
    "backtracking": null,
    "memo": 4135609.1,
    "part_lengths": 101611.9,
    "sprague_grundy": 427.1
   },
   {
    "n": 45,
    "backtracking": null,
    "memo": null,
    "part_lengths": 1252953.7,
    "sprague_grundy": 599.6
   },
   {
    "n": 60,
    "backtracking": null,
    "memo": null,
    "part_lengths": 11659003.3,
    "sprague_grundy": 762.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Game theory",
     "teorija-igara.html"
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
     "Canonical form",
     "kanonski-oblik.html"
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
     "Sprague-Grundy theorem",
     "sprag-grandi.html"
    ],
    [
     "XOR",
     "xor.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "HashMap",
     "hashmap.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "fill",
     "fill.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "split",
     "split.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
