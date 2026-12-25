// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Za svaki broj prebroji strogo manje od njega u ostatku niza.\npub fn count_smaller(nums: Vec<i32>) -> Vec<i32> {\n    let mut answer = Vec::with_capacity(nums.len());\n    for (i, &x) in nums.iter().enumerate() {\n        // samo desno od mesta i; jednak broj se ne računa\n        let smaller = nums[i + 1..].iter().filter(|&&y| y < x).count();\n        answer.push(smaller as i32);\n    }\n    answer\n}\n",
  "fenwick": "/// Ide zdesna. Polje stabla čuva koliko je viđeno brojeva iz svog opsega.\npub fn count_smaller(nums: Vec<i32>) -> Vec<i32> {\n    let mut answer = vec![0; nums.len()];\n    let Some(&low) = nums.iter().min() else {\n        return answer;\n    };\n    let high = nums.iter().fold(low, |high, &x| high.max(x));\n    // po jedno polje za svaku vrednost od low do high; polje 0 je prazno\n    let mut tree = vec![0; (high - low) as usize + 2];\n\n    for (slot, x) in answer.iter_mut().zip(&nums).rev() {\n        // toliko mogućih vrednosti je manje od x\n        let below = (x - low) as usize;\n\n        // zbir prvih `below` polja: koliko je manjih zaista viđeno\n        let mut i = below;\n        while i > 0 {\n            *slot += tree[i];\n            i &= i - 1;\n        }\n        // tek sada se beleži x, na svoje polje i na sva koja ga pokrivaju\n        let mut i = below + 1;\n        while i < tree.len() {\n            tree[i] += 1;\n            i += i & i.wrapping_neg();\n        }\n    }\n    answer\n}\n",
  "merge_sort": "/// Kad levi broj ode u spoj, ispred njega su već svi manji desni.\npub fn count_smaller(nums: Vec<i32>) -> Vec<i32> {\n    let n = nums.len();\n    let mut answer = vec![0; n];\n    // uz svaku vrednost ide mesto iz ulaza, jer se redosled menja\n    let mut from: Vec<(i32, usize)> = nums.into_iter().zip(0..).collect();\n    let mut to = from.clone();\n    let mut half = 1;\n    while half < n {\n        let blocks = from.chunks(2 * half).zip(to.chunks_mut(2 * half));\n        for (block, out) in blocks {\n            // poslednji blok ume da bude kraći, i bez desne polovine\n            let (left, right) = block.split_at(half.min(block.len()));\n            let (mut i, mut j) = (0, 0);\n            for slot in out {\n                // kod jednakih ide levi, da ga jednak desni ne uveća\n                let take_left = match (left.get(i), right.get(j)) {\n                    (Some(l), Some(r)) => l.0 <= r.0,\n                    // jedna strana je prazna: ide ono što je ostalo\n                    (l, _) => l.is_some(),\n                };\n                if take_left {\n                    // desnih je već otišlo j, i svi su manji\n                    answer[left[i].1] += j as i32;\n                    *slot = left[i];\n                    i += 1;\n                } else {\n                    *slot = right[j];\n                    j += 1;\n                }\n            }\n        }\n        std::mem::swap(&mut from, &mut to);\n        half *= 2;\n    }\n    answer\n}\n",
  "sorted_list": "/// Ide zdesna, pa su u spisku uvek tačno brojevi desno od trenutnog.\npub fn count_smaller(nums: Vec<i32>) -> Vec<i32> {\n    let mut seen: Vec<i32> = Vec::with_capacity(nums.len());\n    let mut answer = vec![0; nums.len()];\n    for (i, &x) in nums.iter().enumerate().rev() {\n        // ispred prvog koji nije manji od x stoje svi manji\n        let at = seen.partition_point(|&y| y < x);\n        answer[i] = at as i32;\n        // sve iza tog mesta se pomera za jedno polje\n        seen.insert(at, x);\n    }\n    answer\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 72.2,
    "sorted_list": 193.7,
    "merge_sort": 306.2,
    "fenwick": 2148,
    "compressed": 369.9
   },
   {
    "n": 100,
    "brute_force": 1036,
    "sorted_list": 2623.4,
    "merge_sort": 4594.9,
    "fenwick": 4709.1,
    "compressed": 4173.9
   },
   {
    "n": 1000,
    "brute_force": 61856.1,
    "sorted_list": 53949.1,
    "merge_sort": 58790.2,
    "fenwick": 23687.6,
    "compressed": 54504.3
   },
   {
    "n": 10000,
    "brute_force": 5568550.3,
    "sorted_list": 2877620.5,
    "merge_sort": 814581.9,
    "fenwick": 221092.7,
    "compressed": 704552.3
   },
   {
    "n": 100000,
    "brute_force": null,
    "sorted_list": 349047779,
    "merge_sort": 10750982,
    "fenwick": 2148073,
    "compressed": 8579373
   }
  ],
  "rising": [
   {
    "n": 10,
    "brute_force": 72.3,
    "sorted_list": 162.7,
    "merge_sort": 226.3,
    "fenwick": 2160.9,
    "compressed": 206.9
   },
   {
    "n": 100,
    "brute_force": 1042.8,
    "sorted_list": 2469,
    "merge_sort": 2297.8,
    "fenwick": 4273.4,
    "compressed": 2764.9
   },
   {
    "n": 1000,
    "brute_force": 61213.6,
    "sorted_list": 75198.6,
    "merge_sort": 27495.2,
    "fenwick": 22074.7,
    "compressed": 37003.6
   },
   {
    "n": 10000,
    "brute_force": 5541620.9,
    "sorted_list": 5621501.4,
    "merge_sort": 375678.9,
    "fenwick": 192672.2,
    "compressed": 497462.1
   },
   {
    "n": 100000,
    "brute_force": null,
    "sorted_list": 736210339,
    "merge_sort": 5600508,
    "fenwick": 1675619.5,
    "compressed": 5292942
   }
  ],
  "falling": [
   {
    "n": 10,
    "brute_force": 72.2,
    "sorted_list": 141.6,
    "merge_sort": 224.5,
    "fenwick": 2139.6,
    "compressed": 245.5
   },
   {
    "n": 100,
    "brute_force": 1046.9,
    "sorted_list": 1615,
    "merge_sort": 2261.6,
    "fenwick": 4231.1,
    "compressed": 2961.6
   },
   {
    "n": 1000,
    "brute_force": 61659.8,
    "sorted_list": 16670.3,
    "merge_sort": 27562.6,
    "fenwick": 22298.9,
    "compressed": 46012
   },
   {
    "n": 10000,
    "brute_force": 5521360.8,
    "sorted_list": 258979.8,
    "merge_sort": 394011.3,
    "fenwick": 194763.9,
    "compressed": 633827.6
   },
   {
    "n": 100000,
    "brute_force": null,
    "sorted_list": 3580308,
    "merge_sort": 6325564,
    "fenwick": 1708758.5,
    "compressed": 7045873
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
     "Inversions",
     "inverzije.html"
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
     "Fenwick tree",
     "fenvikovo-stablo.html"
    ],
    [
     "Merge sort",
     "sortiranje-spajanjem.html"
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
     "chunks",
     "chunks.html"
    ],
    [
     "enumerate",
     "enumerate.html"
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
     "partition_point",
     "partition-point.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_at",
     "split-at.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
