// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "hash_count": "use std::collections::HashMap;\n\npub fn number_of_boomerangs(points: Vec<Vec<i32>>) -> i32 {\n    let points: Vec<(i32, i32)> = points.iter().map(|p| (p[0], p[1])).collect();\n    let mut answer = 0;\n    let mut count: HashMap<i32, i32> = HashMap::with_capacity(points.len());\n    for &(x, y) in &points {\n        count.clear();\n        for &(a, b) in &points {\n            let (dx, dy) = (a - x, b - y);\n            let same = count.entry(dx * dx + dy * dy).or_insert(0);\n            // Sa svakom ranijom na istom rastojanju pravi dva bumeranga.\n            answer += 2 * *same;\n            *same += 1;\n        }\n    }\n    answer\n}\n",
  "sorted": "pub fn number_of_boomerangs(points: Vec<Vec<i32>>) -> i32 {\n    let points: Vec<(i32, i32)> = points.iter().map(|p| (p[0], p[1])).collect();\n    let mut answer = 0;\n    let mut distances = Vec::with_capacity(points.len());\n    for &(x, y) in &points {\n        // Isti niz služi svakoj tački; clear čuva zauzetu memoriju.\n        distances.clear();\n        distances.extend(points.iter().map(|&(a, b)| {\n            let (dx, dy) = (a - x, b - y);\n            dx * dx + dy * dy\n        }));\n        distances.sort_unstable();\n        // Rastojanje 0 je samo do sebe, i takva grupa daje 1 · 0 = 0.\n        for group in distances.chunk_by(|a, b| a == b) {\n            answer += group.len() * (group.len() - 1);\n        }\n    }\n    answer as i32\n}\n",
  "stamped": "pub fn number_of_boomerangs(points: Vec<Vec<i32>>) -> i32 {\n    /// Koliko je tačaka na rastojanju `distance` od vrha `owner`.\n    #[derive(Clone, Copy)]\n    struct Slot {\n        owner: u32,\n        distance: i32,\n        count: i32,\n    }\n    // Nijedan vrh nema ovaj broj, pa je svako polje na početku zastarelo.\n    const NOBODY: u32 = u32::MAX;\n\n    let points: Vec<(i32, i32)> = points.iter().map(|p| (p[0], p[1])).collect();\n    // Bar dvostruko više polja nego tačaka: slobodno polje uvek postoji.\n    let size = (2 * points.len()).next_power_of_two();\n    let empty = Slot {\n        owner: NOBODY,\n        distance: 0,\n        count: 0,\n    };\n    let mut table = vec![empty; size];\n    // Množenje izmeša bitove, a najbolji su gornji: oni biraju polje.\n    let shift = 32 - size.trailing_zeros();\n    let place = |d: i32| (d as u32).wrapping_mul(0x9E37_79B1) >> shift;\n\n    let mut answer = 0;\n    for (tip, &(x, y)) in (0..).zip(&points) {\n        for &(a, b) in &points {\n            let (dx, dy) = (a - x, b - y);\n            let distance = dx * dx + dy * dy;\n            let mut at = place(distance) as usize;\n            loop {\n                let slot = &mut table[at];\n                // Tuđ pečat znači da je polje ostalo od ranijeg vrha.\n                if slot.owner != tip {\n                    (slot.owner, slot.distance, slot.count) = (tip, distance, 1);\n                    break;\n                }\n                if slot.distance == distance {\n                    // Sa svakom ranijom na istom rastojanju po dve trojke.\n                    answer += 2 * slot.count;\n                    slot.count += 1;\n                    break;\n                }\n                // Zauzeto drugim rastojanjem: probaj sledeće polje.\n                at = (at + 1) & (size - 1);\n            }\n        }\n    }\n    answer\n}\n",
  "triples": "pub fn number_of_boomerangs(points: Vec<Vec<i32>>) -> i32 {\n    // Kvadrat rastojanja je ceo broj, pa je poređenje tačno.\n    let distance = |a: &[i32], b: &[i32]| {\n        let (dx, dy) = (a[0] - b[0], a[1] - b[1]);\n        dx * dx + dy * dy\n    };\n    let mut answer = 0;\n    for tip in &points {\n        for (j, first) in points.iter().enumerate() {\n            let wanted = distance(tip, first);\n            // Par (j, k) se nađe jednom, a vredi za oba redosleda. Vrh ne\n            // može da bude i kraj: samo je on na rastojanju 0 od sebe.\n            for second in &points[j + 1..] {\n                if distance(tip, second) == wanted {\n                    answer += 2;\n                }\n            }\n        }\n    }\n    answer\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "triples": 104.3,
    "sorted": 161.3,
    "hash_count": 315.1,
    "stamped": 148.1
   },
   {
    "n": 10,
    "triples": 1377.8,
    "sorted": 1299.5,
    "hash_count": 2267.5,
    "stamped": 706.4
   },
   {
    "n": 30,
    "triples": 31723.5,
    "sorted": 8816.8,
    "hash_count": 19123.9,
    "stamped": 6364
   },
   {
    "n": 100,
    "triples": 1180067.8,
    "sorted": 120768.2,
    "hash_count": 218335.1,
    "stamped": 63241.5
   },
   {
    "n": 200,
    "triples": 9278099,
    "sorted": 521365.9,
    "hash_count": 883113.6,
    "stamped": 244436.6
   },
   {
    "n": 500,
    "triples": 143764448,
    "sorted": 3589247,
    "hash_count": 5222405,
    "stamped": 1786615
   }
  ],
  "grid": [
   {
    "n": 3,
    "triples": 104.5,
    "sorted": 160.9,
    "hash_count": 311.1,
    "stamped": 153.6
   },
   {
    "n": 10,
    "triples": 1377.9,
    "sorted": 1518.8,
    "hash_count": 2474.9,
    "stamped": 784.7
   },
   {
    "n": 30,
    "triples": 31632.7,
    "sorted": 10787.4,
    "hash_count": 22430.2,
    "stamped": 7360
   },
   {
    "n": 100,
    "triples": 1179666,
    "sorted": 147490,
    "hash_count": 233758.9,
    "stamped": 74810.6
   },
   {
    "n": 200,
    "triples": 9251072,
    "sorted": 632022.7,
    "hash_count": 927767.8,
    "stamped": 269872.1
   },
   {
    "n": 500,
    "triples": 144911116,
    "sorted": 4254872,
    "hash_count": 5608679,
    "stamped": 1670102.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Math",
     "matematika.html"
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
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
