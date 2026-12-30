// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "fenwick": "use std::cmp::Reverse;\n\n/// U stablu je broj slobodnih mesta; traženje ga usput i smanjuje.\npub fn reconstruct_queue(mut people: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // od najnižeg; među jednakima prvo onaj ispred kog treba više ljudi\n    people.sort_unstable_by_key(|p| (p[0], Reverse(p[1])));\n    // stepen dvojke: skok nikad ne izađe iz niza\n    let size = people.len().next_power_of_two();\n    // free[i] pokriva onoliko mesta koliko iznosi najniži bit broja i\n    let mut free: Vec<i32> = (0..size as i32).map(|i| i & -i).collect();\n    let mut queue = vec![Vec::new(); people.len()];\n    for person in people {\n        let (mut place, mut before) = (0, person[1]);\n        let mut step = size / 2;\n        while step > 0 {\n            let count = &mut free[place + step];\n            if *count <= before {\n                // ceo blok je ispred traženog mesta: preskoči ga\n                before -= *count;\n                place += step;\n            } else {\n                // mesto je u ovom bloku, i upravo prestaje da bude slobodno\n                *count -= 1;\n            }\n            step /= 2;\n        }\n        queue[place] = person;\n    }\n    queue\n}\n",
  "fill_slots": "use std::cmp::Reverse;\n\n/// Mesta se broje hodanjem kroz red, svaki put od početka.\npub fn reconstruct_queue(mut people: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // od najnižeg; među jednakima prvo onaj ispred kog treba više ljudi\n    people.sort_unstable_by_key(|p| (p[0], Reverse(p[1])));\n    // prazan Vec je znak za slobodno mesto i ne zauzima memoriju\n    let mut queue = vec![Vec::new(); people.len()];\n    for person in people {\n        // svi koji tek dolaze su bar toliko visoki: treba k praznih ispred\n        let mut before = person[1];\n        for place in &mut queue {\n            if !place.is_empty() {\n                continue; // ovde je neko niži, i on se ne broji\n            }\n            if before == 0 {\n                *place = person;\n                break;\n            }\n            before -= 1;\n        }\n    }\n    queue\n}\n",
  "insert_tallest": "use std::cmp::Reverse;\n\n/// Umeću se redni brojevi, jer je premeštanje po 4 bajta jeftino.\npub fn reconstruct_queue(mut people: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // od najvišeg; među jednakima prvo onaj ispred kog treba manje ljudi\n    people.sort_unstable_by_key(|p| (Reverse(p[0]), p[1]));\n    let mut order: Vec<u32> = Vec::with_capacity(people.len());\n    for (i, person) in people.iter().enumerate() {\n        // u redu su samo oni koji se broje, pa je mesto baš k\n        order.insert(person[1] as usize, i as u32);\n    }\n    // svaki član se iz spiska uzme jednom, bez kopiranja\n    let take = |&i: &u32| std::mem::take(&mut people[i as usize]);\n    order.iter().map(take).collect()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 5,
    "fill_slots": 219.4,
    "insert_tallest": 234.4,
    "fenwick": 264,
    "insert_people": 218.4
   },
   {
    "n": 20,
    "fill_slots": 1564.3,
    "insert_tallest": 1077.2,
    "fenwick": 1278.8,
    "insert_people": 1087.6
   },
   {
    "n": 100,
    "fill_slots": 18290.5,
    "insert_tallest": 7599.1,
    "fenwick": 9490.4,
    "insert_people": 8576.3
   },
   {
    "n": 500,
    "fill_slots": 219453.2,
    "insert_tallest": 48262.6,
    "fenwick": 57486.1,
    "insert_people": 82482.9
   },
   {
    "n": 2000,
    "fill_slots": 2761283,
    "insert_tallest": 301077.8,
    "fenwick": 271606.2,
    "insert_people": 904015.8
   },
   {
    "n": 20000,
    "fill_slots": null,
    "insert_tallest": 16019123,
    "fenwick": 4150602,
    "insert_people": 103593526
   },
   {
    "n": 100000,
    "fill_slots": null,
    "insert_tallest": 427136478,
    "fenwick": 32508742,
    "insert_people": null
   }
  ],
  "rising": [
   {
    "n": 5,
    "fill_slots": 196.1,
    "insert_tallest": 225.4,
    "fenwick": 233.4,
    "insert_people": 206.6
   },
   {
    "n": 20,
    "fill_slots": 1085.2,
    "insert_tallest": 1035.1,
    "fenwick": 985.3,
    "insert_people": 1072.1
   },
   {
    "n": 100,
    "fill_slots": 10869.9,
    "insert_tallest": 7554.4,
    "fenwick": 6998.7,
    "insert_people": 10048.6
   },
   {
    "n": 500,
    "fill_slots": 136241.4,
    "insert_tallest": 54363.5,
    "fenwick": 50894.3,
    "insert_people": 126069.5
   },
   {
    "n": 2000,
    "fill_slots": 1823388.9,
    "insert_tallest": 414976.3,
    "fenwick": 244495.2,
    "insert_people": 1768978.3
   },
   {
    "n": 20000,
    "fill_slots": null,
    "insert_tallest": 31038725,
    "fenwick": 3269213.5,
    "insert_people": 221674910
   },
   {
    "n": 100000,
    "fill_slots": null,
    "insert_tallest": 908306764,
    "fenwick": 21317997,
    "insert_people": null
   }
  ],
  "falling": [
   {
    "n": 5,
    "fill_slots": 200.4,
    "insert_tallest": 213.5,
    "fenwick": 232.8,
    "insert_people": 186.6
   },
   {
    "n": 20,
    "fill_slots": 1030.9,
    "insert_tallest": 931.6,
    "fenwick": 981.2,
    "insert_people": 873.2
   },
   {
    "n": 100,
    "fill_slots": 12037.9,
    "insert_tallest": 6530.4,
    "fenwick": 7041.4,
    "insert_people": 6225.4
   },
   {
    "n": 500,
    "fill_slots": 157894.6,
    "insert_tallest": 36928.5,
    "fenwick": 51012.2,
    "insert_people": 35417.1
   },
   {
    "n": 2000,
    "fill_slots": 2126659.7,
    "insert_tallest": 167480.4,
    "fenwick": 241219.9,
    "insert_people": 162431.1
   },
   {
    "n": 20000,
    "fill_slots": null,
    "insert_tallest": 2393342.5,
    "fenwick": 3253535,
    "insert_people": 2326891
   },
   {
    "n": 100000,
    "fill_slots": null,
    "insert_tallest": 16840415,
    "fenwick": 21320023,
    "insert_people": null
   }
  ],
  "equal": [
   {
    "n": 5,
    "fill_slots": 218.5,
    "insert_tallest": 235.7,
    "fenwick": 263.3,
    "insert_people": 218.2
   },
   {
    "n": 20,
    "fill_slots": 1558.6,
    "insert_tallest": 1076.6,
    "fenwick": 1260.9,
    "insert_people": 1076.3
   },
   {
    "n": 100,
    "fill_slots": 17636.1,
    "insert_tallest": 7416.8,
    "fenwick": 8915.7,
    "insert_people": 8399.7
   },
   {
    "n": 500,
    "fill_slots": 188110,
    "insert_tallest": 46158.7,
    "fenwick": 57514.9,
    "insert_people": 77673.6
   },
   {
    "n": 2000,
    "fill_slots": 2496206.6,
    "insert_tallest": 285238.7,
    "fenwick": 270241,
    "insert_people": 822124
   },
   {
    "n": 20000,
    "fill_slots": null,
    "insert_tallest": 14451123,
    "fenwick": 3592911.5,
    "insert_people": 89939043
   },
   {
    "n": 100000,
    "fill_slots": null,
    "insert_tallest": 379316142,
    "fenwick": 30102270,
    "insert_people": null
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
     "Fenwick tree",
     "fenvikovo-stablo.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Insertion sort",
     "sortiranje-umetanjem.html"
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
     "mem::take",
     "mem-take.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
