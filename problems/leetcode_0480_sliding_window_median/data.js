// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "block_lists": "use std::mem;\n\n/// Čvor je rang broja u bloku, od 1 do dužine bloka: manji rang znači da\n/// broj nije veći. Nula je početak liste, a len + 1 njen kraj.\n#[derive(Default)]\nstruct Block {\n    // Pomoćni niz za uređivanje: broj i njegovo mesto, u jednom i64.\n    order: Vec<i64>,\n    // value[r] je broj ranga r; kraj ima vrednost veću od svih.\n    value: Vec<i64>,\n    // rank[i] je rang i-tog broja bloka, po redu iz niza.\n    rank: Vec<u32>,\n    prev: Vec<u32>,\n    next: Vec<u32>,\n    // Prvi čvor liste koji nije među small najmanjih iz prozora.\n    border: usize,\n    small: usize,\n}\n\nimpl Block {\n    /// Puna lista; prvih small brojeva je ispod granice. Nizovi prethodnog\n    /// bloka se koriste ponovo.\n    fn fill(&mut self, nums: &[i32], small: usize) {\n        let len = nums.len();\n        // Vrednost u gornjoj polovini, mesto u donjoj: uređivanje poredi\n        // samo jedan broj, i nema jednakih.\n        let pairs = nums.iter().zip(0_i64..);\n        self.order.clear();\n        self.order\n            .extend(pairs.map(|(&x, i)| (i64::from(x) << 32) | i));\n        self.order.sort_unstable();\n        self.value.clear();\n        self.value.push(i64::MIN);\n        self.value.extend(self.order.iter().map(|pair| pair >> 32));\n        self.value.push(i64::MAX);\n        self.rank.resize(len, 0);\n        for (&pair, r) in self.order.iter().zip(1..) {\n            self.rank[pair as u32 as usize] = r;\n        }\n        let end = len as u32 + 1;\n        self.prev.clear();\n        self.prev.push(0);\n        self.prev.extend(0..end);\n        self.next.clear();\n        self.next.extend(1..=end + 1);\n        self.border = small + 1;\n        self.small = small;\n    }\n\n    /// Izbaci sve, od poslednjeg ka prvom. Granica je tada kraj liste.\n    fn clear(&mut self) {\n        for i in (0..self.rank.len()).rev() {\n            self.unlink(self.rank[i] as usize);\n        }\n        self.border = self.rank.len() + 1;\n        self.small = 0;\n    }\n\n    fn unlink(&mut self, r: usize) {\n        let (before, after) = (self.prev[r], self.next[r]);\n        self.next[before as usize] = after;\n        self.prev[after as usize] = before;\n    }\n\n    /// Izbaci i-ti broj bloka iz prozora.\n    fn remove(&mut self, i: usize) {\n        let r = self.rank[i] as usize;\n        self.unlink(r);\n        if r < self.border {\n            self.small -= 1;\n            return;\n        }\n        if r == self.border {\n            self.border = self.next[r] as usize;\n        }\n        // Izašao je veći, a mesto treba osloboditi među manjima: jedan\n        // od njih prelazi granicu.\n        if self.small > 0 {\n            self.border = self.prev[self.border] as usize;\n            self.small -= 1;\n        }\n    }\n\n    /// Vrati i-ti broj bloka. Sme samo obrnutim redom od izbacivanja.\n    fn restore(&mut self, i: usize) {\n        let r = self.rank[i] as usize;\n        // Izbačen čvor još pamti svoje susede, i oni su opet pravi.\n        let (before, after) = (self.prev[r], self.next[r]);\n        self.next[before as usize] = r as u32;\n        self.prev[after as usize] = r as u32;\n        // Ušao je među manje, pa najveći od njih prelazi granicu.\n        if r < self.border {\n            self.border = self.prev[self.border] as usize;\n        }\n    }\n\n    /// Najmanji broj iznad granice.\n    fn first(&self) -> i64 {\n        self.value[self.border]\n    }\n\n    /// Sledeći iza njega.\n    fn second(&self) -> i64 {\n        self.value[self.next[self.border] as usize]\n    }\n\n    /// Prvi iznad granice prelazi među manje.\n    fn advance(&mut self) {\n        self.border = self.next[self.border] as usize;\n        self.small += 1;\n    }\n}\n\n/// Ispod granice je uvek (k - 1) / 2 brojeva iz oba bloka zajedno.\npub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {\n    let k = k as usize;\n    let below = (k - 1) / 2;\n    // Od dva bloka uzmi najmanji iznad granice, a za parno k i sledeći.\n    let median = |a: &Block, b: &Block| {\n        let (a, b) = if a.first() <= b.first() {\n            (a, b)\n        } else {\n            (b, a)\n        };\n        let lower = a.first();\n        let upper = if k % 2 == 1 {\n            lower\n        } else {\n            a.second().min(b.first())\n        };\n        // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.\n        (lower + upper) as f64 / 2.0\n    };\n    let mut result = Vec::with_capacity(nums.len() - k + 1);\n    let mut blocks = nums.chunks(k);\n    let Some(first) = blocks.next() else {\n        return result;\n    };\n    let (mut left, mut right) = (Block::default(), Block::default());\n    left.fill(first, below);\n    // Prvi prozor je ceo prvi blok, pa je drugi još prazan.\n    right.fill(&[], 0);\n    result.push(median(&left, &right));\n    for block in blocks {\n        right.fill(block, 0);\n        right.clear();\n        // Poslednji blok sme da bude kraći; tada je kraj i prozora manje.\n        for i in 0..block.len() {\n            left.remove(i);\n            right.restore(i);\n            // Izlazak je možda oslobodio jedno mesto ispod granice.\n            if left.small + right.small < below {\n                if left.first() <= right.first() {\n                    left.advance();\n                } else {\n                    right.advance();\n                }\n            }\n            result.push(median(&left, &right));\n        }\n        // Ceo prozor je sada desni blok, i on postaje levi.\n        mem::swap(&mut left, &mut right);\n    }\n    result\n}\n",
  "sort_each": "/// Isti niz služi za sve kopije, pa se memorija zauzima jednom.\npub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {\n    let k = k as usize;\n    let mut sorted = Vec::with_capacity(k);\n    let windows = nums.windows(k);\n    windows\n        .map(|window| {\n            sorted.clear();\n            sorted.extend_from_slice(window);\n            sorted.sort_unstable();\n            // Kad je k neparan, oba mesta su isto, pa je prosek taj broj.\n            let (lower, upper) = (sorted[(k - 1) / 2], sorted[k / 2]);\n            // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.\n            (i64::from(lower) + i64::from(upper)) as f64 / 2.0\n        })\n        .collect()\n}\n",
  "sorted_window": "/// Oba mesta se nađu polovljenjem, a brojevi između pomere odjednom.\npub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {\n    let k = k as usize;\n    let mut sorted = nums[..k].to_vec();\n    sorted.sort_unstable();\n    let median = |sorted: &[i32]| {\n        // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.\n        let sum = i64::from(sorted[(k - 1) / 2]) + i64::from(sorted[k / 2]);\n        sum as f64 / 2.0\n    };\n    let mut result = Vec::with_capacity(nums.len() - k + 1);\n    result.push(median(&sorted));\n    // Par: ko izlazi i ko ulazi. Između njih je tačno k mesta.\n    for (&old, &new) in nums.iter().zip(&nums[k..]) {\n        // Prvi koji nije manji od old je baš old, jer je u prozoru.\n        let from = sorted.partition_point(|&x| x < old);\n        let to = sorted.partition_point(|&x| x < new);\n        if from < to {\n            // Rupa ostaje levo: svi do novog mesta idu za jedno ulevo.\n            sorted.copy_within(from + 1..to, from);\n            // Izlazak je sva mesta iza sebe smanjio za jedan.\n            sorted[to - 1] = new;\n        } else {\n            // Rupa ostaje desno: svi od novog mesta idu udesno.\n            sorted.copy_within(to..from, to + 1);\n            sorted[to] = new;\n        }\n        result.push(median(&sorted));\n    }\n    result\n}\n",
  "two_heaps": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Uz vrednost ide mesto: po njemu se vidi ko je izašao, i nema jednakih.\npub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {\n    let (k, odd) = (k as usize, k % 2 == 1);\n    // low: manja polovina prozora, kod neparnog k sa jednim više.\n    let mut low: BinaryHeap<(i32, usize)> = BinaryHeap::new();\n    let mut high: BinaryHeap<Reverse<(i32, usize)>> = BinaryHeap::new();\n    let mut result = Vec::with_capacity(nums.len() - k + 1);\n    for i in 0..nums.len() {\n        let new = (nums[i], i);\n        if i < k {\n            // Prvi prozor se puni naizmenično; novi prođe kroz drugu\n            // polovinu, pa tamo pređe onaj ko joj zaista pripada.\n            if low.len() == high.len() {\n                high.push(Reverse(new));\n                low.extend(high.pop().map(|Reverse(x)| x));\n            } else {\n                low.push(new);\n                high.extend(low.pop().map(Reverse));\n            }\n        } else {\n            let old = (nums[i - k], i - k);\n            // Vrh manje polovine je granica, i uvek je iz prozora.\n            let border = low.peek().copied().unwrap_or(new);\n            let (leaves_low, enters_low) = (old <= border, new < border);\n            if enters_low {\n                low.push(new);\n            } else {\n                high.push(Reverse(new));\n            }\n            // Broj važećih se menja samo kad su old i new sa raznih strana.\n            if leaves_low && !enters_low {\n                low.extend(high.pop().map(|Reverse(x)| x));\n            } else if enters_low && !leaves_low {\n                high.extend(low.pop().map(Reverse));\n            }\n            // Izašli smetaju tek na vrhu.\n            while low.peek().is_some_and(|x| x.1 + k <= i) {\n                low.pop();\n            }\n            while high.peek().is_some_and(|x| x.0.1 + k <= i) {\n                high.pop();\n            }\n        }\n        if i + 1 >= k {\n            let lower = low.peek().map_or(0, |x| i64::from(x.0));\n            let upper = match high.peek() {\n                Some(x) if !odd => i64::from(x.0.0),\n                _ => lower,\n            };\n            // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.\n            result.push((lower + upper) as f64 / 2.0);\n        }\n    }\n    result\n}\n",
  "two_sets": "use std::collections::BTreeSet;\n\n/// Uz vrednost ide mesto, jer skup dva ista člana ne čuva.\npub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {\n    let (k, odd) = (k as usize, k % 2 == 1);\n    let mut first: Vec<(i32, usize)> = Vec::with_capacity(k);\n    first.extend(nums[..k].iter().zip(0..).map(|(&x, i)| (x, i)));\n    first.sort_unstable();\n    // Manja polovina ima kod neparnog k jedan broj više.\n    let upper_half = first.split_off(k.div_ceil(2));\n    let mut high: BTreeSet<_> = upper_half.into_iter().collect();\n    let mut low: BTreeSet<_> = first.into_iter().collect();\n    let mut result = Vec::with_capacity(nums.len() - k + 1);\n    for i in k..=nums.len() {\n        // Zapiši sredinu prozora koji se završava ispred mesta i.\n        let lower = low.last().map_or(0, |x| i64::from(x.0));\n        let upper = match high.first() {\n            Some(x) if !odd => i64::from(x.0),\n            _ => lower,\n        };\n        // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.\n        result.push((lower + upper) as f64 / 2.0);\n        if i == nums.len() {\n            break;\n        }\n        // Novi prođe kroz obe polovine: gornja vrati svog najmanjeg.\n        high.insert((nums[i], i));\n        low.extend(high.pop_first());\n        // Sada low ima jednog viška. Ako izašli nije u njoj, taj višak\n        // ide gore, a izašli se briše tamo.\n        let old = (nums[i - k], i - k);\n        if !low.remove(&old) {\n            high.extend(low.pop_last());\n            high.remove(&old);\n        }\n    }\n    result\n}\n"
 },
 "bench": {
  "wide_random": [
   {
    "n": 10,
    "sort_each": 187.7,
    "sorted_window": 206.2,
    "two_heaps": 511.1,
    "two_sets": 660.3,
    "block_lists": 751.1
   },
   {
    "n": 100,
    "sort_each": 18387.1,
    "sorted_window": 2174.8,
    "two_heaps": 5886,
    "two_sets": 10491,
    "block_lists": 3130.1
   },
   {
    "n": 1000,
    "sort_each": 2654169.6,
    "sorted_window": 34313.1,
    "two_heaps": 70948.3,
    "two_sets": 138917.9,
    "block_lists": 25818.6
   },
   {
    "n": 10000,
    "sort_each": null,
    "sorted_window": 1177850,
    "two_heaps": 901432,
    "two_sets": 1663554.5,
    "block_lists": 339429.3
   },
   {
    "n": 100000,
    "sort_each": null,
    "sorted_window": 110046836,
    "two_heaps": 10745878,
    "two_sets": 20949537,
    "block_lists": 4166596
   }
  ],
  "wide_rising": [
   {
    "n": 10,
    "sort_each": 107.5,
    "sorted_window": 133,
    "two_heaps": 406.4,
    "two_sets": 507.5,
    "block_lists": 650.6
   },
   {
    "n": 100,
    "sort_each": 2267.1,
    "sorted_window": 1504.2,
    "two_heaps": 4915.7,
    "two_sets": 5799.2,
    "block_lists": 1970.7
   },
   {
    "n": 1000,
    "sort_each": 160929.1,
    "sorted_window": 40024.8,
    "two_heaps": 63301,
    "two_sets": 87263.5,
    "block_lists": 11257.7
   },
   {
    "n": 10000,
    "sort_each": null,
    "sorted_window": 2753007.5,
    "two_heaps": 853790.8,
    "two_sets": 1064817.5,
    "block_lists": 103991.9
   },
   {
    "n": 100000,
    "sort_each": null,
    "sorted_window": 330178920,
    "two_heaps": 11902952,
    "two_sets": 12162400,
    "block_lists": 1052072
   }
  ],
  "k1000_random": [
   {
    "n": 10,
    "sort_each": 139.9,
    "sorted_window": 130.3,
    "two_heaps": 547,
    "two_sets": 306.3,
    "block_lists": 490.6
   },
   {
    "n": 100,
    "sort_each": 937.1,
    "sorted_window": 920.3,
    "two_heaps": 6192.5,
    "two_sets": 3140.1,
    "block_lists": 1610.4
   },
   {
    "n": 1000,
    "sort_each": 11664.7,
    "sorted_window": 11638.1,
    "two_heaps": 78072.9,
    "two_sets": 35085.4,
    "block_lists": 14287.1
   },
   {
    "n": 10000,
    "sort_each": 103171231,
    "sorted_window": 717583.7,
    "two_heaps": 754144,
    "two_sets": 2263130,
    "block_lists": 350801.2
   },
   {
    "n": 100000,
    "sort_each": null,
    "sorted_window": 7786500,
    "two_heaps": 9261056,
    "two_sets": 24399315,
    "block_lists": 3671095.5
   }
  ],
  "k1000_rising": [
   {
    "n": 10,
    "sort_each": 79.2,
    "sorted_window": 70.6,
    "two_heaps": 466.7,
    "two_sets": 221.3,
    "block_lists": 440.4
   },
   {
    "n": 100,
    "sort_each": 147.8,
    "sorted_window": 140.8,
    "two_heaps": 4685.6,
    "two_sets": 1376.9,
    "block_lists": 780.2
   },
   {
    "n": 1000,
    "sort_each": 811,
    "sorted_window": 795.7,
    "two_heaps": 61473.9,
    "two_sets": 12935.1,
    "block_lists": 3262.2
   },
   {
    "n": 10000,
    "sort_each": 5790290,
    "sorted_window": 1236060,
    "two_heaps": 786467.2,
    "two_sets": 1363967.8,
    "block_lists": 163356.1
   },
   {
    "n": 100000,
    "sort_each": null,
    "sorted_window": 13607973,
    "two_heaps": 8751589,
    "two_sets": 14917223,
    "block_lists": 1739591
   }
  ],
  "k100_random": [
   {
    "n": 10,
    "sort_each": 146.8,
    "sorted_window": 137.3,
    "two_heaps": 529.5,
    "two_sets": 314,
    "block_lists": 499.4
   },
   {
    "n": 100,
    "sort_each": 935.5,
    "sorted_window": 919.6,
    "two_heaps": 6259.2,
    "two_sets": 3098.3,
    "block_lists": 1593.6
   },
   {
    "n": 1000,
    "sort_each": 756207.7,
    "sorted_window": 37207.9,
    "two_heaps": 68669.2,
    "two_sets": 170591.1,
    "block_lists": 32614.8
   },
   {
    "n": 10000,
    "sort_each": 8318490,
    "sorted_window": 405359.8,
    "two_heaps": 869562.5,
    "two_sets": 1831357.8,
    "block_lists": 339964.7
   },
   {
    "n": 100000,
    "sort_each": 84285962,
    "sorted_window": 4082231,
    "two_heaps": 11054562,
    "two_sets": 18362114,
    "block_lists": 3386995.5
   }
  ],
  "k100_rising": [
   {
    "n": 10,
    "sort_each": 72.1,
    "sorted_window": 63.8,
    "two_heaps": 452.2,
    "two_sets": 215.1,
    "block_lists": 424.1
   },
   {
    "n": 100,
    "sort_each": 148.2,
    "sorted_window": 140.6,
    "two_heaps": 4725.9,
    "two_sets": 1597.3,
    "block_lists": 925.4
   },
   {
    "n": 1000,
    "sort_each": 78318.5,
    "sorted_window": 37769.5,
    "two_heaps": 70584,
    "two_sets": 113792,
    "block_lists": 22396.2
   },
   {
    "n": 10000,
    "sort_each": 866722.5,
    "sorted_window": 394357,
    "two_heaps": 665973.6,
    "two_sets": 1023508.2,
    "block_lists": 186809.9
   },
   {
    "n": 100000,
    "sort_each": 7365028,
    "sorted_window": 3349283.5,
    "two_heaps": 7256222,
    "two_sets": 10455214,
    "block_lists": 1908644.7
   }
  ],
  "k10_random": [
   {
    "n": 10,
    "sort_each": 147.1,
    "sorted_window": 137.4,
    "two_heaps": 544.4,
    "two_sets": 316.8,
    "block_lists": 500.6
   },
   {
    "n": 100,
    "sort_each": 7292.6,
    "sorted_window": 2600.2,
    "two_heaps": 6490.1,
    "two_sets": 9122.9,
    "block_lists": 3943.4
   },
   {
    "n": 1000,
    "sort_each": 78795.7,
    "sorted_window": 27208.4,
    "two_heaps": 83739.1,
    "two_sets": 96838.3,
    "block_lists": 36146.3
   },
   {
    "n": 10000,
    "sort_each": 796105,
    "sorted_window": 286619.6,
    "two_heaps": 1067349.2,
    "two_sets": 981931.5,
    "block_lists": 351167.8
   },
   {
    "n": 100000,
    "sort_each": 7933299,
    "sorted_window": 2724653.5,
    "two_heaps": 12970633,
    "two_sets": 9756905,
    "block_lists": 3550974.5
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
     "Median",
     "medijana.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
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
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Dancing links",
     "plesuci-linkovi.html"
    ],
    [
     "Lazy deletion",
     "lenjo-brisanje.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Two heaps",
     "dva-hipa.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "BTreeSet",
     "btreeset.html"
    ],
    [
     "Doubly linked list",
     "dvostruko-povezana-lista.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "chunks",
     "chunks.html"
    ],
    [
     "copy_within",
     "copy-within.html"
    ],
    [
     "f64",
     "f64.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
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
     "Reverse",
     "reverse.html"
    ],
    [
     "windows",
     "windows.html"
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
