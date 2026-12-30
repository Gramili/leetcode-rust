// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bank_scan": "use std::collections::VecDeque;\n\npub fn min_mutation(start_gene: String, end_gene: String, bank: Vec<String>) -> i32 {\n    // Da li se dva gena razlikuju na tačno jednom mestu.\n    fn one_apart(a: &str, b: &str) -> bool {\n        let pairs = a.bytes().zip(b.bytes());\n        pairs.filter(|(x, y)| x != y).count() == 1\n    }\n\n    // Bez ijedne izmene se već stiglo, i spisak se ne gleda.\n    if start_gene == end_gene {\n        return 0;\n    }\n    // Geni iz spiska do kojih se još nije stiglo.\n    let mut left: Vec<&str> = bank.iter().map(String::as_str).collect();\n    // U redu su parovi (gen, broj izmena do njega).\n    let mut queue = VecDeque::from([(start_gene.as_str(), 0)]);\n    while let Some((gene, steps)) = queue.pop_front() {\n        let mut i = 0;\n        while i < left.len() {\n            if !one_apart(gene, left[i]) {\n                i += 1;\n                continue;\n            }\n            // Na mesto i dolazi poslednji iz spiska, još neproveren,\n            // pa se i ovde ne povećava.\n            let next = left.swap_remove(i);\n            if next == end_gene {\n                return steps + 1;\n            }\n            queue.push_back((next, steps + 1));\n        }\n    }\n    // Red je prazan: cilja nema u spisku, ili do njega nema puta.\n    -1\n}\n",
  "bidirectional": "use std::mem;\n\npub fn min_mutation(start_gene: String, end_gene: String, bank: Vec<String>) -> i32 {\n    fn one_apart(a: &str, b: &str) -> bool {\n        let pairs = a.bytes().zip(b.bytes());\n        pairs.filter(|(x, y)| x != y).count() == 1\n    }\n\n    if start_gene == end_gene {\n        return 0;\n    }\n    let mut left: Vec<&str> = bank.iter().map(String::as_str).collect();\n    // Drugi talas sme da krene samo iz gena koji postoji u spisku.\n    let Some(goal) = left.iter().position(|&g| g == end_gene) else {\n        return -1;\n    };\n    let mut back = vec![left.swap_remove(goal)];\n    let mut front = vec![start_gene.as_str()];\n    let mut steps = 0;\n    while !front.is_empty() && !back.is_empty() {\n        // Manji talas ima manje gena, pa i manje poređenja.\n        if front.len() > back.len() {\n            mem::swap(&mut front, &mut back);\n        }\n        steps += 1;\n        let mut next = Vec::new();\n        for gene in front {\n            // Dodir dva talasa: ova izmena spaja put.\n            if back.iter().any(|other| one_apart(gene, other)) {\n                return steps;\n            }\n            let mut i = 0;\n            while i < left.len() {\n                if one_apart(gene, left[i]) {\n                    next.push(left.swap_remove(i));\n                } else {\n                    i += 1;\n                }\n            }\n        }\n        front = next;\n    }\n    // Jedan talas je presahnuo, a da drugi nije dodirnuo.\n    -1\n}\n",
  "letter_swap": "use std::collections::{HashSet, VecDeque};\n\npub fn min_mutation(start_gene: String, end_gene: String, bank: Vec<String>) -> i32 {\n    if start_gene == end_gene {\n        return 0;\n    }\n    let goal = end_gene.as_bytes();\n    // Skup drži poglede na bajtove iz spiska; slova se ne kopiraju.\n    let mut unseen: HashSet<&[u8]> = bank.iter().map(|g| g.as_bytes()).collect();\n    if !unseen.contains(goal) {\n        return -1; // u cilj ne sme da se pređe, pa pretraga ne treba\n    }\n    let mut queue = VecDeque::from([(start_gene.as_bytes(), 0)]);\n    while let Some((gene, steps)) = queue.pop_front() {\n        // Radna kopija: na njoj se slovo menja, pa vraća.\n        let mut candidate = gene.to_vec();\n        for i in 0..gene.len() {\n            for letter in *b\"ACGT\" {\n                candidate[i] = letter;\n                // take nađe gen i odmah ga izbaci, pa ne ulazi dvaput.\n                let Some(next) = unseen.take(&candidate[..]) else {\n                    continue;\n                };\n                if next == goal {\n                    return steps + 1;\n                }\n                queue.push_back((next, steps + 1));\n            }\n            candidate[i] = gene[i];\n        }\n    }\n    -1\n}\n",
  "packed_xor": "pub fn min_mutation(start_gene: String, end_gene: String, bank: Vec<String>) -> i32 {\n    // Bitovi 1 i 2 ASCII koda: A je 00, C je 01, T je 10, G je 11.\n    fn pack(gene: &str) -> u16 {\n        let bits = gene.bytes().map(|letter| u16::from(letter >> 1 & 3));\n        bits.fold(0, |code, two| code << 2 | two)\n    }\n    // XOR ostavlja nule tamo gde su slova ista. Svaki par bitova koji\n    // nije 00 svede se na jedinicu, i traži se tačno jedna.\n    fn one_apart(a: u16, b: u16) -> bool {\n        let diff = a ^ b;\n        ((diff | diff >> 1) & 0x5555).count_ones() == 1\n    }\n\n    let (start, goal) = (pack(&start_gene), pack(&end_gene));\n    if start == goal {\n        return 0;\n    }\n    // Na početku niza je početni gen, a iza njega redom ceo spisak.\n    let mut genes = Vec::with_capacity(bank.len() + 1);\n    genes.push(start);\n    genes.extend(bank.iter().map(|gene| pack(gene)));\n    // Cilj kog na spisku nema se ne može dostići, ma šta da se obiđe.\n    if !genes.contains(&goal) {\n        return -1;\n    }\n    // Tri dela istog niza: [0..layer) obrađeni, [layer..seen) sloj koji\n    // se upravo širi, zajedno sa novim, i [seen..) još neviđeni.\n    let (mut layer, mut seen, mut steps) = (0, 1, 0);\n    while layer < seen {\n        steps += 1;\n        let layer_end = seen;\n        for at in layer..layer_end {\n            // Granica se pomera dok petlja traje, pa se početak čuva.\n            let unseen = seen;\n            for i in unseen..genes.len() {\n                if !one_apart(genes[at], genes[i]) {\n                    continue;\n                }\n                if genes[i] == goal {\n                    return steps;\n                }\n                // Nov gen prelazi na kraj viđenog dela. Onaj koji mu\n                // ustupa mesto je već proveren, ili je to on sam.\n                genes.swap(i, seen);\n                seen += 1;\n            }\n        }\n        layer = layer_end;\n    }\n    -1\n}\n"
 },
 "bench": {
  "chain": [
   {
    "n": 2,
    "bank_scan": 223.4,
    "letter_swap": 1789.5,
    "bidirectional": 246.4,
    "packed_xor": 180.9,
    "release": 131.1
   },
   {
    "n": 5,
    "bank_scan": 443.5,
    "letter_swap": 4856.9,
    "bidirectional": 516.5,
    "packed_xor": 321.4,
    "release": 199.4
   },
   {
    "n": 10,
    "bank_scan": 1044.8,
    "letter_swap": 10306.7,
    "bidirectional": 1195.5,
    "packed_xor": 571.1,
    "release": 266.4
   },
   {
    "n": 100,
    "bank_scan": 41029.4,
    "letter_swap": 110122.4,
    "bidirectional": 40409.6,
    "packed_xor": 9476,
    "release": 1293.2
   },
   {
    "n": 1000,
    "bank_scan": 2699641.2,
    "letter_swap": 749314.7,
    "bidirectional": 826454.1,
    "packed_xor": 445813.3,
    "release": 12456.7
   }
  ],
  "dense": [
   {
    "n": 2,
    "bank_scan": 200.2,
    "letter_swap": 1197.1,
    "bidirectional": 237.1,
    "packed_xor": 185.7,
    "release": 127.5
   },
   {
    "n": 5,
    "bank_scan": 312.6,
    "letter_swap": 1987.5,
    "bidirectional": 360.1,
    "packed_xor": 277,
    "release": 195.9
   },
   {
    "n": 10,
    "bank_scan": 635.2,
    "letter_swap": 3915,
    "bidirectional": 662.3,
    "packed_xor": 445.7,
    "release": 265.4
   },
   {
    "n": 100,
    "bank_scan": 10664.6,
    "letter_swap": 20936.3,
    "bidirectional": 7069.8,
    "packed_xor": 3376.3,
    "release": 1296.2
   },
   {
    "n": 1000,
    "bank_scan": 1418787.2,
    "letter_swap": 401613,
    "bidirectional": 264915.9,
    "packed_xor": 240605.4,
    "release": 12501.8
   }
  ],
  "apart": [
   {
    "n": 2,
    "bank_scan": 184.5,
    "letter_swap": 1477.5,
    "bidirectional": 228.8,
    "packed_xor": 173.1,
    "release": 130.9
   },
   {
    "n": 5,
    "bank_scan": 300.6,
    "letter_swap": 1711.1,
    "bidirectional": 342.1,
    "packed_xor": 264.2,
    "release": 200.8
   },
   {
    "n": 10,
    "bank_scan": 452.9,
    "letter_swap": 2485.3,
    "bidirectional": 522.7,
    "packed_xor": 393.9,
    "release": 264.5
   },
   {
    "n": 100,
    "bank_scan": 3704.3,
    "letter_swap": 8202.3,
    "bidirectional": 3796.5,
    "packed_xor": 2134.4,
    "release": 1303.7
   },
   {
    "n": 1000,
    "bank_scan": 199469.1,
    "letter_swap": 92220.9,
    "bidirectional": 40529.5,
    "packed_xor": 52750.8,
    "release": 12489.4
   }
  ],
  "absent": [
   {
    "n": 2,
    "bank_scan": 219.6,
    "letter_swap": 285.7,
    "bidirectional": 166.9,
    "packed_xor": 171.2,
    "release": 132
   },
   {
    "n": 5,
    "bank_scan": 331.5,
    "letter_swap": 463.9,
    "bidirectional": 246.9,
    "packed_xor": 252.6,
    "release": 195.8
   },
   {
    "n": 10,
    "bank_scan": 746.7,
    "letter_swap": 811.5,
    "bidirectional": 332.5,
    "packed_xor": 363.1,
    "release": 265.4
   },
   {
    "n": 100,
    "bank_scan": 12309.1,
    "letter_swap": 6223.1,
    "bidirectional": 2672.2,
    "packed_xor": 1935.3,
    "release": 1299.9
   },
   {
    "n": 1000,
    "bank_scan": 2409974.8,
    "letter_swap": 59648.5,
    "bidirectional": 25688.7,
    "packed_xor": 26251.5,
    "release": 12491.6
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
     "Graph",
     "graf.html"
    ],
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
     "Bidirectional BFS",
     "dvosmerna-pretraga-u-sirinu.html"
    ],
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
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
     "Graph",
     "graf.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Vec",
     "vec.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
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
     "fold",
     "fold.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
