// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "dp_all_pairs": "pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {\n    let mut spans: Vec<(i32, i32)> = intervals.iter().map(|v| (v[0], v[1])).collect();\n    // Po kraju: ko može da stoji ispred intervala i, ima manji indeks.\n    spans.sort_unstable_by_key(|span| span.1);\n    // kept[i]: najviše zadržanih među prvih i + 1, a poslednji je baš i.\n    let mut kept: Vec<i32> = Vec::with_capacity(spans.len());\n    for (i, &(start, _)) in spans.iter().enumerate() {\n        let mut before = 0;\n        for j in 0..i {\n            // Dodir je dozvoljen: prethodni sme da se završi baš na start.\n            if spans[j].1 <= start {\n                before = before.max(kept[j]);\n            }\n        }\n        kept.push(before + 1);\n    }\n    let most = kept.into_iter().max().unwrap_or(0);\n    // Najmanje izbačenih je sve ono što nije u najvećem izboru.\n    spans.len() as i32 - most\n}\n",
  "dp_binary_search": "pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {\n    let mut spans: Vec<(i32, i32)> = intervals.iter().map(|v| (v[0], v[1])).collect();\n    spans.sort_unstable_by_key(|span| span.1);\n    // best[i]: najviše zadržanih među prvih i intervala, bez uslova\n    // koji je poslednji. Zato ovaj niz nikad ne opada.\n    let mut best = vec![0; spans.len() + 1];\n    for (i, &(start, _)) in spans.iter().enumerate() {\n        // Koliko ih se završava najkasnije na start: svi su na početku.\n        let fits = spans[..i].partition_point(|span| span.1 <= start);\n        // Ili se interval i izbaci, ili dođe posle najboljeg među njima.\n        best[i + 1] = best[i].max(best[fits] + 1);\n    }\n    (spans.len() - best[spans.len()]) as i32\n}\n",
  "earliest_end": "pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {\n    let mut spans: Vec<(i32, i32)> = intervals.iter().map(|v| (v[0], v[1])).collect();\n    spans.sort_unstable_by_key(|span| span.1);\n    let mut kept = 0;\n    // Od kog mesta je slobodno; pre prvog izbora je slobodno sve.\n    let mut free_from = i32::MIN;\n    for &(start, end) in &spans {\n        // Prvi koji staje ima i najraniji kraj, pa ostavlja najviše mesta.\n        if start >= free_from {\n            kept += 1;\n            free_from = end;\n        }\n    }\n    spans.len() as i32 - kept\n}\n",
  "end_table": "pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {\n    let ends = || intervals.iter().map(|v| v[1]);\n    let (Some(low), Some(high)) = (ends().min(), ends().max()) else {\n        return 0;\n    };\n    // Prazno mesto nosi najmanji broj, koji nikad ne prođe uslov dole.\n    let mut latest_start = vec![i32::MIN; (high - low) as usize + 1];\n    for v in &intervals {\n        // Od intervala sa istim krajem ostaje najviše jedan, a najlakše\n        // staje onaj koji najkasnije počinje.\n        let slot = &mut latest_start[(v[1] - low) as usize];\n        *slot = (*slot).max(v[0]);\n    }\n    let mut kept = 0;\n    let mut free_from = i32::MIN + 1;\n    // Mesta se obilaze sleva, dakle po rastućem kraju.\n    for (end, start) in (low..).zip(latest_start) {\n        if start >= free_from {\n            kept += 1;\n            free_from = end;\n        }\n    }\n    intervals.len() as i32 - kept\n}\n",
  "smaller_end": "pub fn erase_overlap_intervals(intervals: Vec<Vec<i32>>) -> i32 {\n    let mut spans: Vec<(i32, i32)> = intervals.iter().map(|v| (v[0], v[1])).collect();\n    spans.sort_unstable_by_key(|span| span.0);\n    let mut removed = 0;\n    // Kraj poslednjeg zadržanog; na početku nema nijednog.\n    let mut last_end = i32::MIN;\n    for (start, end) in spans {\n        if start >= last_end {\n            last_end = end; // nema sudara, zadržava se\n        } else {\n            // Jedan od dva mora napolje. Ostaje onaj koji ranije oslobodi\n            // mesto; to može da bude i ovaj novi.\n            removed += 1;\n            last_end = last_end.min(end);\n        }\n    }\n    removed\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 10,
    "dp_all_pairs": 378.5,
    "dp_binary_search": 372.4,
    "smaller_end": 291.5,
    "earliest_end": 289,
    "end_table": 77502.7
   },
   {
    "n": 100,
    "dp_all_pairs": 9963.4,
    "dp_binary_search": 4216.7,
    "smaller_end": 3102,
    "earliest_end": 3112.2,
    "end_table": 97257.2
   },
   {
    "n": 1000,
    "dp_all_pairs": 681690.7,
    "dp_binary_search": 61717.4,
    "smaller_end": 47748.1,
    "earliest_end": 46358.3,
    "end_table": 141992.5
   },
   {
    "n": 10000,
    "dp_all_pairs": 63200978,
    "dp_binary_search": 720063,
    "smaller_end": 481622.7,
    "earliest_end": 465546.1,
    "end_table": 467620.4
   },
   {
    "n": 100000,
    "dp_all_pairs": null,
    "dp_binary_search": 8402610,
    "smaller_end": 4920425,
    "earliest_end": 4798000,
    "end_table": 2631245
   }
  ],
  "long": [
   {
    "n": 10,
    "dp_all_pairs": 437.9,
    "dp_binary_search": 368.6,
    "smaller_end": 298.4,
    "earliest_end": 304.7,
    "end_table": 68453.1
   },
   {
    "n": 100,
    "dp_all_pairs": 10099.8,
    "dp_binary_search": 4128.3,
    "smaller_end": 3149.5,
    "earliest_end": 3027.3,
    "end_table": 89790.5
   },
   {
    "n": 1000,
    "dp_all_pairs": 618759.8,
    "dp_binary_search": 57725.3,
    "smaller_end": 44455.3,
    "earliest_end": 39818.6,
    "end_table": 130247.6
   },
   {
    "n": 10000,
    "dp_all_pairs": 56653610.5,
    "dp_binary_search": 704722.2,
    "smaller_end": 459065.1,
    "earliest_end": 403076.1,
    "end_table": 447262.6
   },
   {
    "n": 100000,
    "dp_all_pairs": null,
    "dp_binary_search": 11054982,
    "smaller_end": 4521162,
    "earliest_end": 3899082,
    "end_table": 2585257
   }
  ],
  "sorted": [
   {
    "n": 10,
    "dp_all_pairs": 294.8,
    "dp_binary_search": 281.8,
    "smaller_end": 207.1,
    "earliest_end": 204.6,
    "end_table": 77343.9
   },
   {
    "n": 100,
    "dp_all_pairs": 9523.3,
    "dp_binary_search": 3801.7,
    "smaller_end": 1738.6,
    "earliest_end": 2679,
    "end_table": 97605.4
   },
   {
    "n": 1000,
    "dp_all_pairs": 677940.4,
    "dp_binary_search": 59949.7,
    "smaller_end": 27334.5,
    "earliest_end": 44831,
    "end_table": 136447.4
   },
   {
    "n": 10000,
    "dp_all_pairs": 63298087.5,
    "dp_binary_search": 711636,
    "smaller_end": 256405.3,
    "earliest_end": 460594.5,
    "end_table": 460713.3
   },
   {
    "n": 100000,
    "dp_all_pairs": null,
    "dp_binary_search": 8392693,
    "smaller_end": 2420789.5,
    "earliest_end": 4827540,
    "end_table": 2710616.5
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
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Intervals",
     "intervali.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Interval scheduling",
     "rasporedjivanje-intervala.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
