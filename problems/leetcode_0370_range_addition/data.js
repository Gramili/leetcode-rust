// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn get_modified_array(length: i32, updates: Vec<Vec<i32>>) -> Vec<i32> {\n    let mut values = vec![0; length as usize];\n    for update in &updates {\n        // naredba je [od, do, koliko], a oba kraja pripadaju opsegu\n        let (from, to) = (update[0] as usize, update[1] as usize);\n        for value in &mut values[from..=to] {\n            *value += update[2];\n        }\n    }\n    values\n}\n",
  "difference_array": "pub fn get_modified_array(length: i32, updates: Vec<Vec<i32>>) -> Vec<i32> {\n    // za sada ovo nisu vrednosti, nego koliko se mesto razlikuje od levog\n    let mut values = vec![0; length as usize];\n    for update in &updates {\n        let (from, to) = (update[0] as usize, update[1] as usize);\n        values[from] += update[2];\n        // prvo mesto iza opsega se vraća na staro; na kraju niza ga nema\n        if let Some(after) = values.get_mut(to + 1) {\n            *after -= update[2];\n        }\n    }\n    // tekući zbir razlika je vrednost, i piše se preko razlike\n    let mut sum = 0;\n    for value in &mut values {\n        sum += *value;\n        *value = sum;\n    }\n    values\n}\n",
  "fenwick": "pub fn get_modified_array(length: i32, updates: Vec<Vec<i32>>) -> Vec<i32> {\n    /// Polje i čuva zbir razlika za nekoliko mesta koja se završavaju na i.\n    struct Fenwick(Vec<i32>);\n\n    impl Fenwick {\n        /// Od mesta `from` do kraja niza svi porastu za `amount`.\n        fn add_from(&mut self, from: usize, amount: i32) {\n            let mut i = from + 1;\n            while i < self.0.len() {\n                self.0[i] += amount;\n                i += i & i.wrapping_neg();\n            }\n        }\n\n        /// Trenutna vrednost na mestu `at`: zbir razlika do njega.\n        fn value(&self, at: usize) -> i32 {\n            let (mut i, mut sum) = (at + 1, 0);\n            while i > 0 {\n                sum += self.0[i];\n                i &= i - 1;\n            }\n            sum\n        }\n    }\n\n    let n = length as usize;\n    let mut tree = Fenwick(vec![0; n + 1]);\n    for update in &updates {\n        tree.add_from(update[0] as usize, update[2]);\n        // iza opsega se isti dodatak poništi\n        tree.add_from(update[1] as usize + 1, -update[2]);\n        // ovde bi `value` već smelo da se zove, za bilo koje mesto\n    }\n    (0..n).map(|at| tree.value(at)).collect()\n}\n",
  "sorted_events": "pub fn get_modified_array(length: i32, updates: Vec<Vec<i32>>) -> Vec<i32> {\n    // svaka naredba je dva događaja: (mesto, za koliko se menja zbir)\n    let mut events = Vec::with_capacity(2 * updates.len());\n    for update in &updates {\n        events.push((update[0], update[2]));\n        events.push((update[1] + 1, -update[2]));\n    }\n    events.sort_unstable_by_key(|event| event.0);\n\n    let mut values = Vec::with_capacity(length as usize);\n    let mut sum = 0;\n    for (place, change) in events {\n        // do ovog mesta se ništa nije menjalo: ceo deo dobija isti broj\n        values.resize(place as usize, sum);\n        sum += change;\n    }\n    // iza poslednjeg događaja su sve naredbe završene, i zbir je nula\n    values.resize(length as usize, 0);\n    values\n}\n"
 },
 "bench": {
  "many": [
   {
    "n": 10,
    "brute_force": 82.6,
    "fenwick": 129.4,
    "sorted_events": 102.8,
    "difference_array": 75.2,
    "skip_zeros": 76.4
   },
   {
    "n": 100,
    "brute_force": 612.4,
    "fenwick": 829,
    "sorted_events": 730.9,
    "difference_array": 283.3,
    "skip_zeros": 313.6
   },
   {
    "n": 1000,
    "brute_force": 34768.5,
    "fenwick": 10050.8,
    "sorted_events": 8556.6,
    "difference_array": 3234,
    "skip_zeros": 3510.7
   },
   {
    "n": 10000,
    "brute_force": 3196029.3,
    "fenwick": 117351.7,
    "sorted_events": 90211.2,
    "difference_array": 32584.1,
    "skip_zeros": 34982.1
   },
   {
    "n": 100000,
    "brute_force": 318242617,
    "fenwick": 1508090,
    "sorted_events": 1012361.7,
    "difference_array": 368767.1,
    "skip_zeros": 392738.1
   }
  ],
  "few": [
   {
    "n": 10,
    "brute_force": 131.1,
    "fenwick": 185.6,
    "sorted_events": 185.8,
    "difference_array": 110.2,
    "skip_zeros": 112.8
   },
   {
    "n": 100,
    "brute_force": 228.1,
    "fenwick": 561.3,
    "sorted_events": 251.4,
    "difference_array": 177.5,
    "skip_zeros": 210.6
   },
   {
    "n": 1000,
    "brute_force": 1257.5,
    "fenwick": 5029.3,
    "sorted_events": 496.6,
    "difference_array": 675,
    "skip_zeros": 665.7
   },
   {
    "n": 10000,
    "brute_force": 11038.4,
    "fenwick": 57439,
    "sorted_events": 1711.7,
    "difference_array": 5455.6,
    "skip_zeros": 4676.7
   },
   {
    "n": 100000,
    "brute_force": 101123.5,
    "fenwick": 712276.2,
    "sorted_events": 17441.5,
    "difference_array": 60638.3,
    "skip_zeros": 55524.4
   }
  ],
  "short": [
   {
    "n": 10,
    "brute_force": 82,
    "fenwick": 127.4,
    "sorted_events": 100.3,
    "difference_array": 77.7,
    "skip_zeros": 79.3
   },
   {
    "n": 100,
    "brute_force": 372.6,
    "fenwick": 838.3,
    "sorted_events": 701.7,
    "difference_array": 312.8,
    "skip_zeros": 338.5
   },
   {
    "n": 1000,
    "brute_force": 3690.5,
    "fenwick": 9981.5,
    "sorted_events": 8469.6,
    "difference_array": 3155.2,
    "skip_zeros": 3439.5
   },
   {
    "n": 10000,
    "brute_force": 35882.4,
    "fenwick": 116660.8,
    "sorted_events": 89485.6,
    "difference_array": 31383.3,
    "skip_zeros": 34017.7
   },
   {
    "n": 100000,
    "brute_force": 390822.6,
    "fenwick": 1520660.8,
    "sorted_events": 1006627.1,
    "difference_array": 355014.8,
    "skip_zeros": 382528.4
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
     "Difference array",
     "niz-razlika.html"
    ],
    [
     "Fenwick tree",
     "fenvikovo-stablo.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Sweep line",
     "pokretna-linija.html"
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
     "Fenwick tree",
     "fenvikovo-stablo.html"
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
     "get",
     "get.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "resize",
     "resize.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ]
   ]
  ]
 ]
};
