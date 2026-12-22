// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "use std::collections::HashMap;\n\npub fn find_substring(s: String, words: Vec<String>) -> Vec<i32> {\n    let (text, size) = (s.as_bytes(), words[0].len());\n    let total = size * words.len();\n\n    // Koliko puta se svaka reč traži. Ista reč sme da bude data više puta.\n    let mut need: HashMap<&[u8], usize> = HashMap::new();\n    for word in &words {\n        *need.entry(word.as_bytes()).or_insert(0) += 1;\n    }\n\n    let mut found = Vec::new();\n    // Svaki deo teksta dovoljno dug da u njega stanu sve reči.\n    for (start, window) in text.windows(total).enumerate() {\n        let mut seen = HashMap::new();\n        let fits = window.chunks_exact(size).all(|word| {\n            let count = seen.entry(word).or_insert(0);\n            *count += 1;\n            // Nepoznata reč se traži nula puta, pa je odmah suvišna.\n            *count <= need.get(word).copied().unwrap_or(0)\n        });\n        // Reči je tačno koliko treba, a nijedna nije suvišna: sve su tu.\n        if fits {\n            found.push(start as i32);\n        }\n    }\n    found\n}\n",
  "fingerprint_sum": "pub fn find_substring(s: String, words: Vec<String>) -> Vec<i32> {\n    /// Otisak reči. Mešanje posle svakog slova je neophodno: bez njega bi\n    /// \"ab\" + \"cd\" i \"ad\" + \"cb\" imali isti zbir.\n    fn print_of(word: &[u8]) -> u64 {\n        const MIX: u64 = 0x9E37_79B9_7F4A_7C15;\n        word.iter().fold(0, |hash: u64, &byte| {\n            let next = (hash ^ u64::from(byte)).wrapping_mul(MIX);\n            next ^ (next >> 32)\n        })\n    }\n\n    let (text, size) = (s.as_bytes(), words[0].len());\n    let total = size * words.len();\n\n    let mut sorted: Vec<&[u8]> = Vec::new();\n    // Zbir sme da se prelije preko 64 bita, jer se preliva svuda isto.\n    let mut target = 0_u64;\n    for word in &words {\n        sorted.push(word.as_bytes());\n        target = target.wrapping_add(print_of(word.as_bytes()));\n    }\n    sorted.sort_unstable();\n    let prints: Vec<u64> = text.windows(size).map(print_of).collect();\n\n    let mut found = Vec::new();\n    for offset in 0..size {\n        let mut sum = 0_u64;\n        for at in (offset..prints.len()).step_by(size) {\n            sum = sum.wrapping_add(prints[at]);\n            // Dok nije ušlo dovoljno reči, prozor još nema početak.\n            let Some(start) = (at + size).checked_sub(total) else {\n                continue;\n            };\n            if sum == target {\n                // Isti zbir je samo nagoveštaj. Potvrda su sortirane reči.\n                let part = &text[start..at + size];\n                let mut window: Vec<_> = part.chunks_exact(size).collect();\n                window.sort_unstable();\n                if window == sorted {\n                    found.push(start as i32);\n                }\n            }\n            sum = sum.wrapping_sub(prints[start]);\n        }\n    }\n    found\n}\n",
  "sliding_window": "use std::collections::HashMap;\n\npub fn find_substring(s: String, words: Vec<String>) -> Vec<i32> {\n    let (text, size) = (s.as_bytes(), words[0].len());\n    let total = size * words.len();\n\n    let mut need: HashMap<&[u8], usize> = HashMap::new();\n    for word in &words {\n        *need.entry(word.as_bytes()).or_insert(0) += 1;\n    }\n\n    let mut found = Vec::new();\n    // Počeci sa istim ostatkom dele iste reči, pa čine jedan prolaz.\n    for offset in 0..size {\n        let mut seen: HashMap<&[u8], usize> = HashMap::new();\n        let mut left = offset;\n        for right in (offset + size..=text.len()).step_by(size) {\n            let word = &text[right - size..right];\n            let Some(&limit) = need.get(word) else {\n                // Nijedan prozor ne sme da sadrži ovu reč: kreni iza nje.\n                seen = HashMap::new();\n                left = right;\n                continue;\n            };\n            *seen.entry(word).or_insert(0) += 1;\n            // Suvišna je samo reč koja je upravo ušla. Izbacuj sleva dok\n            // ne izađe jedan njen primerak.\n            while seen[word] > limit {\n                let first = &text[left..left + size];\n                seen.entry(first).and_modify(|count| *count -= 1);\n                left += size;\n            }\n            if right - left == total {\n                found.push(left as i32);\n            }\n        }\n    }\n    found\n}\n",
  "word_ids": "use std::collections::HashMap;\n\npub fn find_substring(s: String, words: Vec<String>) -> Vec<i32> {\n    let (text, size) = (s.as_bytes(), words[0].len());\n    let total = size * words.len();\n    if total > text.len() {\n        return Vec::new();\n    }\n\n    // Različite reči dobijaju redne brojeve 0, 1, 2… Na mestu tog broja\n    // stoji koliko još takvih reči može da uđe u prozor.\n    let mut ids = HashMap::new();\n    let mut spare = Vec::new();\n    for word in &words {\n        let id = *ids.entry(word.as_bytes()).or_insert(spare.len());\n        if id == spare.len() {\n            spare.push(0);\n        }\n        spare[id] += 1;\n    }\n\n    // Koja reč počinje na svakom mestu teksta, ili None. Posle ovoga\n    // slova više nisu potrebna.\n    let id_at: Vec<Option<usize>> = text\n        .windows(size)\n        // Posle copied u nizu stoji sam broj, a ne pogled na mapu.\n        .map(|word| ids.get(word).copied())\n        .collect();\n\n    let mut found = Vec::new();\n    for offset in 0..size {\n        let mut left = offset;\n        for at in (offset..id_at.len()).step_by(size) {\n            // Izbacuj sleva dok za novu reč ne bude mesta. Za nepoznatu ga\n            // nikad nema, pa se prozor isprazni do kraja.\n            while left < at && id_at[at].is_none_or(|id| spare[id] == 0) {\n                if let Some(first) = id_at[left] {\n                    spare[first] += 1;\n                }\n                left += size;\n            }\n            match id_at[at] {\n                Some(id) => spare[id] -= 1,\n                None => left = at + size,\n            }\n            if at + size - left == total {\n                found.push(left as i32);\n            }\n        }\n        // Vrati i ono što je ostalo u prozoru, da sledeći prolaz krene od\n        // punog broja.\n        let rest = &id_at[left.min(id_at.len())..];\n        for &id in rest.iter().step_by(size).flatten() {\n            spare[id] += 1;\n        }\n    }\n    found\n}\n"
 },
 "bench": {
  "known": [
   {
    "n": 100,
    "brute_force": 7745.4,
    "fingerprint_sum": 1136.8,
    "sliding_window": 5418.9,
    "word_ids": 3184.1
   },
   {
    "n": 300,
    "brute_force": 28388,
    "fingerprint_sum": 2336.2,
    "sliding_window": 16550.5,
    "word_ids": 9064.4
   },
   {
    "n": 1000,
    "brute_force": 167067.9,
    "fingerprint_sum": 7095,
    "sliding_window": 55062.8,
    "word_ids": 30376.5
   },
   {
    "n": 3000,
    "brute_force": 1120316.2,
    "fingerprint_sum": 21070.3,
    "sliding_window": 162678.1,
    "word_ids": 89203.3
   },
   {
    "n": 10000,
    "brute_force": 11730635,
    "fingerprint_sum": 69167.2,
    "sliding_window": 536302.6,
    "word_ids": 298866.2
   }
  ],
  "random": [
   {
    "n": 100,
    "brute_force": 6316.6,
    "fingerprint_sum": 709.2,
    "sliding_window": 2764.2,
    "word_ids": 2859.6
   },
   {
    "n": 300,
    "brute_force": 18897,
    "fingerprint_sum": 2212.4,
    "sliding_window": 8518,
    "word_ids": 8419.3
   },
   {
    "n": 1000,
    "brute_force": 63785.6,
    "fingerprint_sum": 7113.7,
    "sliding_window": 29251.6,
    "word_ids": 27974.4
   },
   {
    "n": 3000,
    "brute_force": 188280,
    "fingerprint_sum": 20905.5,
    "sliding_window": 86668.8,
    "word_ids": 83663.2
   },
   {
    "n": 10000,
    "brute_force": 628069.5,
    "fingerprint_sum": 70054.6,
    "sliding_window": 288999.1,
    "word_ids": 278670.8
   }
  ],
  "same": [
   {
    "n": 100,
    "brute_force": 10461.2,
    "fingerprint_sum": 4075.7,
    "sliding_window": 14976.2,
    "word_ids": 3948.7
   },
   {
    "n": 300,
    "brute_force": 72388,
    "fingerprint_sum": 19545.9,
    "sliding_window": 45497.8,
    "word_ids": 11256.1
   },
   {
    "n": 1000,
    "brute_force": 722961.8,
    "fingerprint_sum": 150436,
    "sliding_window": 150392.4,
    "word_ids": 35956
   },
   {
    "n": 3000,
    "brute_force": 6267601,
    "fingerprint_sum": 1221546,
    "sliding_window": 449226.3,
    "word_ids": 106642.5
   },
   {
    "n": 10000,
    "brute_force": 68732700.5,
    "fingerprint_sum": 12815880,
    "sliding_window": 1489101,
    "word_ids": 355271.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Rolling hash",
     "kotrljajuci-hes.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "chunks_exact",
     "chunks-exact.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
