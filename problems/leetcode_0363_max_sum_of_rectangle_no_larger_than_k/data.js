// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_rectangles": "pub fn max_sum_submatrix(matrix: Vec<Vec<i32>>, k: i32) -> i32 {\n    let (rows, cols) = (matrix.len(), matrix[0].len());\n    // corner[r][c] je zbir prvih r redova i prvih c kolona.\n    let mut corner = vec![vec![0; cols + 1]; rows + 1];\n    for (r, row) in matrix.iter().enumerate() {\n        let mut line = 0;\n        for (c, x) in row.iter().enumerate() {\n            line += x;\n            corner[r + 1][c + 1] = corner[r][c + 1] + line;\n        }\n    }\n    let mut best = i32::MIN;\n    for top in 0..rows {\n        for bottom in top + 1..=rows {\n            let (above, below) = (&corner[top], &corner[bottom]);\n            for left in 0..cols {\n                for right in left + 1..=cols {\n                    // Isti redovi do desne ivice, manje do leve.\n                    let wide = below[right] - above[right];\n                    let sum = wide - (below[left] - above[left]);\n                    if sum <= k {\n                        best = best.max(sum);\n                    }\n                }\n            }\n            // Više od granice ne može, pa dalje ne vredi tražiti.\n            if best == k {\n                return k;\n            }\n        }\n    }\n    best\n}\n",
  "kadane_first": "pub fn max_sum_submatrix(matrix: Vec<Vec<i32>>, k: i32) -> i32 {\n    /// Najveći zbir neprekidnog dela, bez obzira na k.\n    fn kadane(strip: &[i32]) -> i32 {\n        let (mut ending, mut top) = (0, i32::MIN);\n        for x in strip {\n            ending = x + ending.max(0);\n            top = top.max(ending);\n        }\n        top\n    }\n\n    /// Najveći zbir dela koji ne prelazi k, ili i32::MIN ako ga nema.\n    fn closest(strip: &[i32], k: i32, sums: &mut Vec<i32>) -> i32 {\n        // Zbirovi od početka; nula je zbir pre prvog broja.\n        sums.clear();\n        sums.push(0);\n        let mut sum = 0;\n        for x in strip {\n            sum += x;\n            sums.push(sum);\n        }\n        let (mut best, mut half) = (i32::MIN, 1);\n        while half < sums.len() {\n            for block in sums.chunks_mut(2 * half) {\n                // Obe polovine su uređene, a cela leva je ranija.\n                let (left, right) = block.split_at(half.min(block.len()));\n                let mut at = 0;\n                for sum in right {\n                    // Desni rastu, pa se mesto pomera samo udesno.\n                    while at < left.len() && left[at] < sum - k {\n                        at += 1;\n                    }\n                    // Svi levi su premali, i za svaki dalji desni.\n                    if at == left.len() {\n                        break;\n                    }\n                    best = best.max(sum - left[at]);\n                }\n                // Biblioteka prepozna dva uređena dela i spoji ih.\n                block.sort();\n            }\n            half *= 2;\n        }\n        best\n    }\n\n    let (rows, cols) = (matrix.len(), matrix[0].len());\n    // Parovi se prave po kraćoj strani; visoka tabela se zato okrene.\n    let lines: Vec<Vec<i32>> = if rows > cols {\n        (0..cols)\n            .map(|c| matrix.iter().map(|row| row[c]).collect())\n            .collect()\n    } else {\n        matrix\n    };\n    let mut best = i32::MIN;\n    let mut sums = Vec::with_capacity(lines[0].len() + 1);\n    for first in 0..lines.len() {\n        // strip[i] je zbir i-tog mesta u svim linijama od first.\n        let mut strip = vec![0; lines[0].len()];\n        for line in &lines[first..] {\n            for (sum, x) in strip.iter_mut().zip(line) {\n                *sum += x;\n            }\n            let top = kadane(&strip);\n            // Ni najveći zbir trake nije bolji od nađenog.\n            if top <= best {\n                continue;\n            }\n            best = if top <= k {\n                // Najveći je dozvoljen, dakle najbolji u traci.\n                top\n            } else {\n                best.max(closest(&strip, k, &mut sums))\n            };\n            if best == k {\n                return k;\n            }\n        }\n    }\n    best\n}\n",
  "ordered_set": "use std::collections::BTreeSet;\n\npub fn max_sum_submatrix(matrix: Vec<Vec<i32>>, k: i32) -> i32 {\n    let (rows, cols) = (matrix.len(), matrix[0].len());\n    // Parovi se prave po kraćoj strani; visoka tabela se zato okrene.\n    let lines: Vec<Vec<i32>> = if rows > cols {\n        (0..cols)\n            .map(|c| matrix.iter().map(|row| row[c]).collect())\n            .collect()\n    } else {\n        matrix\n    };\n    let mut best = i32::MIN;\n    for first in 0..lines.len() {\n        // strip[i] je zbir i-tog mesta u svim linijama od first.\n        let mut strip = vec![0; lines[0].len()];\n        for line in &lines[first..] {\n            for (sum, x) in strip.iter_mut().zip(line) {\n                *sum += x;\n            }\n            // Nula je zbir pre prvog broja.\n            let mut earlier = BTreeSet::from([0]);\n            let mut sum = 0;\n            for x in &strip {\n                sum += x;\n                // sum - e <= k važi za e >= sum - k; najmanji takav\n                // ostavlja najveću razliku.\n                if let Some(e) = earlier.range(sum - k..).next() {\n                    best = best.max(sum - e);\n                }\n                earlier.insert(sum);\n            }\n            // Više od granice ne može.\n            if best == k {\n                return k;\n            }\n        }\n    }\n    best\n}\n"
 },
 "bench": {
  "hard": [
   {
    "n": 10,
    "all_rectangles": 9025,
    "ordered_set": 23360.4,
    "kadane_first": 14972.2,
    "sorted_list": 14106
   },
   {
    "n": 30,
    "all_rectangles": 582409.2,
    "ordered_set": 786684.9,
    "kadane_first": 529817.8,
    "sorted_list": 415570.1
   },
   {
    "n": 60,
    "all_rectangles": 9009338.3,
    "ordered_set": 7220372,
    "kadane_first": 4835037.3,
    "sorted_list": 3734090
   },
   {
    "n": 100,
    "all_rectangles": 67241951.3,
    "ordered_set": 37190609.3,
    "kadane_first": 25338195.3,
    "sorted_list": 20357360
   }
  ],
  "loose": [
   {
    "n": 10,
    "all_rectangles": 9048.4,
    "ordered_set": 21137.1,
    "kadane_first": 2219.7,
    "sorted_list": 2135.1
   },
   {
    "n": 30,
    "all_rectangles": 577496.2,
    "ordered_set": 673261.3,
    "kadane_first": 31235.8,
    "sorted_list": 29811.1
   },
   {
    "n": 60,
    "all_rectangles": 9014739.3,
    "ordered_set": 5884095,
    "kadane_first": 194501,
    "sorted_list": 189514
   },
   {
    "n": 100,
    "all_rectangles": 67104417.7,
    "ordered_set": 29241991.3,
    "kadane_first": 782758.2,
    "sorted_list": 769155.3
   }
  ],
  "mixed": [
   {
    "n": 10,
    "all_rectangles": 6560.8,
    "ordered_set": 15635.6,
    "kadane_first": 3303.7,
    "sorted_list": 3036.8
   },
   {
    "n": 30,
    "all_rectangles": 27594.3,
    "ordered_set": 30557.1,
    "kadane_first": 9780.4,
    "sorted_list": 8483.6
   },
   {
    "n": 60,
    "all_rectangles": 34917.3,
    "ordered_set": 18450.9,
    "kadane_first": 9307.9,
    "sorted_list": 7863.4
   },
   {
    "n": 100,
    "all_rectangles": 60202.6,
    "ordered_set": 22213.1,
    "kadane_first": 13385.1,
    "sorted_list": 12083.5
   }
  ],
  "tall": [
   {
    "n": 10,
    "all_rectangles": 3147.6,
    "ordered_set": 6988.8,
    "kadane_first": 4796.9,
    "sorted_list": 4469.3,
    "long_side": 10832.2
   },
   {
    "n": 30,
    "all_rectangles": 22764.6,
    "ordered_set": 27353.4,
    "kadane_first": 19715,
    "sorted_list": 15211.7,
    "long_side": 84401.4
   },
   {
    "n": 60,
    "all_rectangles": 87534.8,
    "ordered_set": 62667.9,
    "kadane_first": 45767.7,
    "sorted_list": 34439.6,
    "long_side": 326585.1
   },
   {
    "n": 100,
    "all_rectangles": 235731.9,
    "ordered_set": 113452.4,
    "kadane_first": 83828.7,
    "sorted_list": 62824.8,
    "long_side": 879922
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
     "Matrix",
     "matrica.html"
    ],
    [
     "Subsequence and subarray",
     "podniz.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "2D prefix sums",
     "prefiksni-zbirovi-u-tabeli.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Inclusion-exclusion",
     "ukljucivanje-i-iskljucivanje.html"
    ],
    [
     "Kadane's algorithm",
     "kadaneov-algoritam.html"
    ],
    [
     "Matrix transpose",
     "transponovanje.html"
    ],
    [
     "Merge sort",
     "sortiranje-spajanjem.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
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
     "BTreeSet",
     "btreeset.html"
    ],
    [
     "Matrix",
     "matrica.html"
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
     "chunks",
     "chunks.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
