// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {\n    for (i, a) in intervals.iter().enumerate() {\n        // Parovi (a, b) i (b, a) su isto pitanje, pa se ide samo napred.\n        for b in &intervals[i + 1..] {\n            // Svaki počinje pre nego što se drugi završi: preklapaju se.\n            if a[0] < b[1] && b[0] < a[1] {\n                return false;\n            }\n        }\n    }\n    true\n}\n",
  "ordered_set": "use std::collections::BTreeSet;\n\npub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {\n    // Upisani sastanci, uređeni po početku. Nikoja dva se ne preklapaju.\n    let mut calendar: BTreeSet<(i32, i32)> = BTreeSet::new();\n    for meeting in &intervals {\n        let (start, end) = (meeting[0], meeting[1]);\n        // Poslednji upisani koji počinje pre nego što se nov završi.\n        let before = calendar.range(..(end, 0)).next_back();\n        // Ako traje i posle početka novog, preklapaju se.\n        if before.is_some_and(|&(_, busy_until)| busy_until > start) {\n            return false;\n        }\n        calendar.insert((start, end));\n    }\n    true\n}\n",
  "sort_neighbors": "pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {\n    // Parovi stoje jedan do drugog u memoriji, za razliku od malih nizova.\n    let pairs = intervals.iter().map(|m| (m[0], m[1]));\n    let mut meetings: Vec<(i32, i32)> = pairs.collect();\n    meetings.sort_unstable_by_key(|meeting| meeting.0);\n    // Svaki mora da se završi najkasnije kad sledeći počne.\n    meetings.windows(2).all(|pair| pair[0].1 <= pair[1].0)\n}\n",
  "timeline": "pub fn can_attend_meetings(intervals: Vec<Vec<i32>>) -> bool {\n    let last = intervals.iter().map(|m| m[1]).max().unwrap_or(0);\n    // Polje t je deo vremena od t do t + 1.\n    let mut busy = vec![false; last as usize];\n    for meeting in &intervals {\n        // Bez poslednjeg: u trenutku kraja je već slobodno.\n        let slots = &mut busy[meeting[0] as usize..meeting[1] as usize];\n        if slots.contains(&true) {\n            return false;\n        }\n        slots.fill(true);\n    }\n    true\n}\n"
 },
 "bench": {
  "free": [
   {
    "n": 10,
    "brute_force": 392.4,
    "ordered_set": 544.6,
    "timeline": 207752.7,
    "sort_neighbors": 244.1,
    "sort_in_place": 253.3
   },
   {
    "n": 100,
    "brute_force": 19479.4,
    "ordered_set": 8367.3,
    "timeline": 182329.9,
    "sort_neighbors": 2566.1,
    "sort_in_place": 3495
   },
   {
    "n": 1000,
    "brute_force": 1465289.4,
    "ordered_set": 122853.6,
    "timeline": 239963,
    "sort_neighbors": 36952.4,
    "sort_in_place": 41560.5
   },
   {
    "n": 10000,
    "brute_force": 150271629,
    "ordered_set": 1651561.2,
    "timeline": 773233.3,
    "sort_neighbors": 384242.1,
    "sort_in_place": 736719.7
   }
  ],
  "tight": [
   {
    "n": 10,
    "brute_force": 333,
    "ordered_set": 476.1,
    "timeline": 292.1,
    "sort_neighbors": 246.4,
    "sort_in_place": 247.2
   },
   {
    "n": 100,
    "brute_force": 19279.6,
    "ordered_set": 8357.7,
    "timeline": 2802,
    "sort_neighbors": 2573.7,
    "sort_in_place": 3375
   },
   {
    "n": 1000,
    "brute_force": 1442169.6,
    "ordered_set": 122954.8,
    "timeline": 34029.1,
    "sort_neighbors": 37257.9,
    "sort_in_place": 41402.7
   },
   {
    "n": 10000,
    "brute_force": 148853291.5,
    "ordered_set": 1688627.8,
    "timeline": 330358,
    "sort_neighbors": 387966.8,
    "sort_in_place": 736440.5
   }
  ],
  "ordered": [
   {
    "n": 10,
    "brute_force": 194.4,
    "ordered_set": 387.1,
    "timeline": 178380.6,
    "sort_neighbors": 172.1,
    "sort_in_place": 154.8
   },
   {
    "n": 100,
    "brute_force": 7051.2,
    "ordered_set": 6391.1,
    "timeline": 181501.7,
    "sort_neighbors": 1426.7,
    "sort_in_place": 1430.2
   },
   {
    "n": 1000,
    "brute_force": 615760.6,
    "ordered_set": 114672.1,
    "timeline": 238094.8,
    "sort_neighbors": 21966.1,
    "sort_in_place": 13949.6
   },
   {
    "n": 10000,
    "brute_force": 81464418,
    "ordered_set": 1499419.5,
    "timeline": 735881.7,
    "sort_neighbors": 205717.9,
    "sort_in_place": 213822.5
   }
  ],
  "clash": [
   {
    "n": 10,
    "brute_force": 181.3,
    "ordered_set": 256.9,
    "timeline": 140732.1,
    "sort_neighbors": 243.6,
    "sort_in_place": 249.2
   },
   {
    "n": 100,
    "brute_force": 1148.9,
    "ordered_set": 1241.6,
    "timeline": 147937.9,
    "sort_neighbors": 2516.6,
    "sort_in_place": 3182.4
   },
   {
    "n": 1000,
    "brute_force": 10784.8,
    "ordered_set": 11281.7,
    "timeline": 191911,
    "sort_neighbors": 42551.5,
    "sort_in_place": 47257.2
   },
   {
    "n": 10000,
    "brute_force": 204698.4,
    "ordered_set": 199053.9,
    "timeline": 591360.9,
    "sort_neighbors": 457053.9,
    "sort_in_place": 831908.7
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
     "Intervals",
     "intervali.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "Sorting",
     "sortiranje.html"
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
     "fill",
     "fill.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
