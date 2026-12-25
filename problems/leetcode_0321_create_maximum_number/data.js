// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_choice": "/// Svaki broj od k cifara koji sme da nastane, a pamti se najveći.\npub fn max_number(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<i32> {\n    type Digits = Vec<i32>;\n\n    /// `a` i `b` su neiskorišćeni krajevi nizova, a `left` broj cifara\n    /// koje još nedostaju.\n    fn extend(a: &[i32], b: &[i32], left: usize, path: &mut Digits, best: &mut Digits) {\n        if left == 0 {\n            // svi kandidati imaju k cifara, pa je veći niz i veći broj\n            if *path > *best {\n                best.clone_from(path);\n            }\n            return;\n        }\n        if a.len() + b.len() < left {\n            return; // nema dovoljno cifara ni da se uzmu sve\n        }\n        for i in 0..a.len() {\n            path.push(a[i]);\n            // sve levo od i otpada, jer redosled mora da ostane\n            extend(&a[i + 1..], b, left - 1, path, best);\n            path.pop();\n        }\n        for j in 0..b.len() {\n            path.push(b[j]);\n            extend(a, &b[j + 1..], left - 1, path, best);\n            path.pop();\n        }\n    }\n\n    let mut best = Vec::new();\n    extend(&nums1, &nums2, k as usize, &mut Vec::new(), &mut best);\n    best\n}\n",
  "frontier": "/// Mesto je par (i, j): koliko je potrošeno od prvog i od drugog niza.\npub fn max_number(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<i32> {\n    /// Za svaku cifru mesto prve veće desno od nje, ili dužina niza.\n    fn next_larger(nums: &[i32]) -> Vec<usize> {\n        let mut larger = vec![nums.len(); nums.len()];\n        for i in (0..nums.len()).rev() {\n            let mut at = i + 1;\n            while at < nums.len() && nums[at] <= nums[i] {\n                at = larger[at]; // sve između je još manje\n            }\n            larger[i] = at;\n        }\n        larger\n    }\n\n    /// Prva među najvećim ciframa u narednih `room` od `from`: cifra i\n    /// mesto iza nje. Bez ijedne cifre vraća -1, manje od svake.\n    fn peak(nums: &[i32], larger: &[usize], from: usize, room: usize) -> (i32, usize) {\n        let end = nums.len().min(from + room);\n        if from >= end {\n            return (-1, end);\n        }\n        let mut at = from;\n        // cifra se u svakom skoku poveća, pa ih je najviše devet\n        while larger[at] < end {\n            at = larger[at];\n        }\n        (nums[at], at + 1)\n    }\n\n    let (larger1, larger2) = (next_larger(&nums1), next_larger(&nums2));\n    let total = nums1.len() + nums2.len();\n    let mut answer = Vec::with_capacity(k as usize);\n    // i raste, a j opada: nijedan par nije u svemu bolji od drugog\n    let mut front = vec![(0, 0)];\n    let (mut from1, mut from2) = (Vec::new(), Vec::new());\n\n    for missing in (0..k as usize).rev() {\n        // posle ove cifre mora da ostane bar `missing` neiskorišćenih\n        let limit = total - missing;\n        let mut digit = -1;\n        for &(i, j) in &front {\n            let room = limit - i - j;\n            let (digit1, after1) = peak(&nums1, &larger1, i, room);\n            let (digit2, after2) = peak(&nums2, &larger2, j, room);\n            let best = digit1.max(digit2);\n            if best > digit {\n                // veća cifra poništava sve što je nađeno za manju\n                digit = best;\n                from1.clear();\n                from2.clear();\n            }\n            // iz oba niza može da stigne ista cifra; tada ostaju obe\n            if digit1 == digit {\n                from1.push((after1, j));\n            }\n            if digit2 == digit {\n                from2.push((i, after2));\n            }\n        }\n        answer.push(digit);\n\n        // oba spiska su uređena po i, pa se spajaju u jednom prolazu\n        front.clear();\n        let (mut a, mut b) = (&from1[..], &from2[..]);\n        loop {\n            let first = if b.is_empty() || (!a.is_empty() && a[0] <= b[0]) {\n                &mut a\n            } else {\n                &mut b\n            };\n            let Some((&(i, j), rest)) = first.split_first() else {\n                break; // oba su prazna\n            };\n            *first = rest;\n            match front.last_mut() {\n                // prethodni nije dalje ni u jednom nizu, pa ovaj ne treba\n                Some((_, least)) if *least <= j => {}\n                Some((same, least)) if *same == i => *least = j,\n                _ => front.push((i, j)),\n            }\n        }\n        from1.clear();\n        from2.clear();\n    }\n    answer\n}\n",
  "split_and_merge": "/// Za svaku podelu najbolji deo svakog niza, spojen u najveći broj.\npub fn max_number(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<i32> {\n    /// Najvećih `count` cifara jednog niza, bez promene redosleda.\n    fn pick(nums: &[i32], count: usize) -> Vec<i32> {\n        let mut spare = nums.len() - count; // koliko sme da se odbaci\n        let mut stack = Vec::with_capacity(nums.len());\n        for &digit in nums {\n            // manja cifra ispred veće smeta, dok god ima viška\n            while spare > 0 && stack.last().is_some_and(|&top| top < digit) {\n                stack.pop();\n                spare -= 1;\n            }\n            stack.push(digit);\n        }\n        stack.truncate(count); // neiskorišćen višak odlazi sa kraja\n        stack\n    }\n\n    /// Najveći broj od svih cifara oba dela.\n    fn merge<'a>(mut a: &'a [i32], mut b: &'a [i32]) -> Vec<i32> {\n        let mut merged = Vec::with_capacity(a.len() + b.len());\n        loop {\n            // porede se celi ostaci, a ne samo njihove prve cifre\n            let larger = if a > b { &mut a } else { &mut b };\n            let Some((&digit, rest)) = larger.split_first() else {\n                return merged; // i veći ostatak je prazan\n            };\n            merged.push(digit);\n            *larger = rest;\n        }\n    }\n\n    let k = k as usize;\n    // iz drugog niza ne može više nego što ih ima, pa prvi daje ostatak\n    let fewest = k.saturating_sub(nums2.len());\n    let most = k.min(nums1.len());\n    (fewest..=most)\n        .map(|i| merge(&pick(&nums1, i), &pick(&nums2, k - i)))\n        .max()\n        .unwrap_or_default()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 3,
    "every_choice": 743.1,
    "split_and_merge": 407.6,
    "frontier": 270.4
   },
   {
    "n": 5,
    "every_choice": 26319.1,
    "split_and_merge": 857.3,
    "frontier": 396.7
   },
   {
    "n": 10,
    "every_choice": null,
    "split_and_merge": 2283.3,
    "frontier": 616.1
   },
   {
    "n": 50,
    "every_choice": null,
    "split_and_merge": 28581.1,
    "frontier": 2683.7
   },
   {
    "n": 100,
    "every_choice": null,
    "split_and_merge": 93388.9,
    "frontier": 6018.4
   },
   {
    "n": 500,
    "every_choice": null,
    "split_and_merge": 2204449,
    "frontier": 69020.4
   }
  ],
  "same": [
   {
    "n": 3,
    "every_choice": 672.2,
    "split_and_merge": 420.2,
    "frontier": 326.9
   },
   {
    "n": 5,
    "every_choice": 28909.2,
    "split_and_merge": 660,
    "frontier": 670
   },
   {
    "n": 10,
    "every_choice": null,
    "split_and_merge": 1695.3,
    "frontier": 1606.1
   },
   {
    "n": 50,
    "every_choice": null,
    "split_and_merge": 37557,
    "frontier": 26043.1
   },
   {
    "n": 100,
    "every_choice": null,
    "split_and_merge": 210480.8,
    "frontier": 108232.9
   },
   {
    "n": 500,
    "every_choice": null,
    "split_and_merge": 15380370.5,
    "frontier": 2933259.2
   }
  ],
  "full": [
   {
    "n": 3,
    "every_choice": 801.4,
    "split_and_merge": 128.3,
    "frontier": 297.5
   },
   {
    "n": 5,
    "every_choice": 10165.4,
    "split_and_merge": 154.1,
    "frontier": 399.9
   },
   {
    "n": 10,
    "every_choice": null,
    "split_and_merge": 221.3,
    "frontier": 646.9
   },
   {
    "n": 50,
    "every_choice": null,
    "split_and_merge": 729.9,
    "frontier": 2401.9
   },
   {
    "n": 100,
    "every_choice": null,
    "split_and_merge": 1335.3,
    "frontier": 4639
   },
   {
    "n": 500,
    "every_choice": null,
    "split_and_merge": 6067.3,
    "frontier": 22021.9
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
     "Interleaving",
     "preplitanje.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
    ],
    [
     "Monotonic stack",
     "monotoni-stek.html"
    ],
    [
     "Pareto front",
     "pareto-front.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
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
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "last_mut",
     "last-mut.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "saturating_mul",
     "saturating-mul.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "truncate",
     "truncate.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
