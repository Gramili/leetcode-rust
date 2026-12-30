// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {\n    let mut answer = Vec::with_capacity(intervals.len());\n    for interval in &intervals {\n        let end = interval[1];\n        // Mesto i početak najboljeg do sada.\n        let mut best: Option<(usize, i32)> = None;\n        for (j, other) in intervals.iter().enumerate() {\n            let start = other[0];\n            // Jednako je dozvoljeno, pa interval bez dužine nađe sebe.\n            if start >= end && best.is_none_or(|(_, least)| start < least) {\n                best = Some((j, start));\n            }\n        }\n        answer.push(best.map_or(-1, |(j, _)| j as i32));\n    }\n    answer\n}\n",
  "sorted_starts": "pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {\n    // Uz početak ide i staro mesto, jer se u odgovoru traži ono.\n    let mut starts: Vec<(i32, i32)> = (0..)\n        .zip(&intervals)\n        .map(|(place, interval)| (interval[0], place))\n        .collect();\n    // Počeci su različiti, pa staro mesto ne mora da ulazi u poređenje.\n    starts.sort_unstable_by_key(|&(start, _)| start);\n    let right_of = |interval: &Vec<i32>| {\n        let end = interval[1];\n        // Koliko početaka je strogo pre kraja; prvi posle njih je odgovor.\n        let first = starts.partition_point(|&(start, _)| start < end);\n        // Iza poslednjeg nema ničega, i get tada vraća None.\n        starts.get(first).map_or(-1, |&(_, place)| place)\n    };\n    intervals.iter().map(right_of).collect()\n}\n",
  "start_table": "pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {\n    let starts = || intervals.iter().map(|interval| interval[0]);\n    let (Some(low), Some(high)) = (starts().min(), starts().max()) else {\n        return Vec::new();\n    };\n    // Mesto intervala koji počinje na low + i, ili -1 ako takvog nema.\n    let mut owner = vec![-1; (high - low) as usize + 1];\n    for (place, start) in (0..).zip(starts()) {\n        owner[(start - low) as usize] = place;\n    }\n    // Zdesna nalevo: prazno mesto preuzima odgovor svog desnog suseda.\n    let mut nearest = -1;\n    for slot in owner.iter_mut().rev() {\n        if *slot == -1 {\n            *slot = nearest;\n        }\n        nearest = *slot;\n    }\n    let right_of = |interval: &Vec<i32>| {\n        // Kraj nije pre svog početka, pa razlika nije negativna. Posle\n        // poslednjeg početka tabela prestaje, i odgovora nema.\n        let at = (interval[1] - low) as usize;\n        owner.get(at).copied().unwrap_or(-1)\n    };\n    intervals.iter().map(right_of).collect()\n}\n",
  "two_pointers": "pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {\n    // Vrednost i staro mesto: side 0 su počeci, a side 1 krajevi.\n    let sorted = |side: usize| {\n        let mut points: Vec<(i32, i32)> = (0..)\n            .zip(&intervals)\n            .map(|(place, interval)| (interval[side], place))\n            .collect();\n        points.sort_unstable_by_key(|&(value, _)| value);\n        points\n    };\n    let (starts, ends) = (sorted(0), sorted(1));\n    let mut answer = vec![-1; intervals.len()];\n    let mut next = 0;\n    for (end, owner) in ends {\n        // Krajevi rastu: početak koji je bio premali za prethodni kraj,\n        // premali je i za ovaj. Zato se next nikad ne vraća.\n        while next < starts.len() && starts[next].0 < end {\n            next += 1;\n        }\n        // Ako početaka više nema, nema ih ni za ostale krajeve.\n        let Some(&(_, place)) = starts.get(next) else {\n            break;\n        };\n        answer[owner as usize] = place;\n    }\n    answer\n}\n"
 },
 "bench": {
  "wide": [
   {
    "n": 10,
    "brute_force": 613.2,
    "sorted_starts": 424.9,
    "two_pointers": 501.3,
    "start_table": 1207039.4
   },
   {
    "n": 100,
    "brute_force": 30035.5,
    "sorted_starts": 4561.5,
    "two_pointers": 5268.5,
    "start_table": 1400750.9
   },
   {
    "n": 1000,
    "brute_force": 3283998.9,
    "sorted_starts": 65990.6,
    "two_pointers": 68260.7,
    "start_table": 1421601.7
   },
   {
    "n": 10000,
    "brute_force": 400982775,
    "sorted_starts": 803461.2,
    "two_pointers": 758800,
    "start_table": 2030116
   },
   {
    "n": 20000,
    "brute_force": null,
    "sorted_starts": 1710817.3,
    "two_pointers": 1538737,
    "start_table": 2290820.5
   }
  ],
  "tight": [
   {
    "n": 10,
    "brute_force": 624.6,
    "sorted_starts": 418.8,
    "two_pointers": 505.5,
    "start_table": 364.2
   },
   {
    "n": 100,
    "brute_force": 30128,
    "sorted_starts": 4532.1,
    "two_pointers": 5262.1,
    "start_table": 3916.4
   },
   {
    "n": 1000,
    "brute_force": 3283866.1,
    "sorted_starts": 66263.9,
    "two_pointers": 68767,
    "start_table": 41278.3
   },
   {
    "n": 10000,
    "brute_force": 400624542.5,
    "sorted_starts": 798490.8,
    "two_pointers": 755424.3,
    "start_table": 445530.5
   },
   {
    "n": 20000,
    "brute_force": null,
    "sorted_starts": 1801606.7,
    "two_pointers": 1540273.7,
    "start_table": 891270.8
   }
  ],
  "sorted": [
   {
    "n": 10,
    "brute_force": 386.8,
    "sorted_starts": 309.3,
    "two_pointers": 335.8,
    "start_table": 1229724
   },
   {
    "n": 100,
    "brute_force": 16371.9,
    "sorted_starts": 3092,
    "two_pointers": 3840.6,
    "start_table": 1348125.3
   },
   {
    "n": 1000,
    "brute_force": 1595424.6,
    "sorted_starts": 47897.6,
    "two_pointers": 51595.3,
    "start_table": 1403136.6
   },
   {
    "n": 10000,
    "brute_force": 216839623.5,
    "sorted_starts": 552653,
    "two_pointers": 546044.5,
    "start_table": 1834937
   },
   {
    "n": 20000,
    "brute_force": null,
    "sorted_starts": 1229705,
    "two_pointers": 1091722.5,
    "start_table": 2243575.5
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
     "Binary search",
     "binarna-pretraga.html"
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
     "Binary search",
     "binarna-pretraga.html"
    ],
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "get",
     "get.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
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
     "rev",
     "rev.html"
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
