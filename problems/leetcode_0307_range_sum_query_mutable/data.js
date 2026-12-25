// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "blocks": "pub struct NumArray {\n    nums: Vec<i32>,\n    // Zbir svakog bloka. Poslednji blok sme da bude kraći.\n    sums: Vec<i32>,\n    // Koliko brojeva ima blok.\n    size: usize,\n}\n\nimpl NumArray {\n    pub fn new(nums: Vec<i32>) -> Self {\n        // Koren izjednačava dva posla: broj blokova i dužinu jednog.\n        let size = (nums.len() as f64).sqrt().ceil() as usize;\n        let sums = nums.chunks(size).map(|block| block.iter().sum()).collect();\n        NumArray { nums, sums, size }\n    }\n\n    pub fn update(&mut self, index: i32, val: i32) {\n        let at = index as usize;\n        // Broj pripada samo jednom bloku, pa su dovoljna dva upisa.\n        self.sums[at / self.size] += val - self.nums[at];\n        self.nums[at] = val;\n    }\n\n    /// Zbir od left do right, a right pripada delu.\n    pub fn sum_range(&self, left: i32, right: i32) -> i32 {\n        // Unutra se računa bez desnog kraja: od `from` do `to`, bez `to`.\n        let (from, to) = (left as usize, right as usize + 1);\n        // Prvi blok koji počinje na `from` ili posle njega.\n        let first = from.div_ceil(self.size);\n        // Blok u kom je `to`; svi pre njega su celi ispred kraja.\n        let last = to / self.size;\n        if first >= last {\n            // Nijedan ceo blok ne staje između: saberi broj po broj.\n            return self.nums[from..to].iter().sum();\n        }\n        let head: i32 = self.nums[from..first * self.size].iter().sum();\n        let middle: i32 = self.sums[first..last].iter().sum();\n        let tail: i32 = self.nums[last * self.size..to].iter().sum();\n        head + middle + tail\n    }\n}\n",
  "fenwick": "pub struct NumArray {\n    // Trenutne vrednosti, da izmena zna za koliko se broj promenio.\n    nums: Vec<i32>,\n    // Polja se broje od 1; polje 0 se ne koristi.\n    tree: Vec<i32>,\n}\n\nimpl NumArray {\n    pub fn new(nums: Vec<i32>) -> Self {\n        let mut tree = vec![0];\n        tree.extend(&nums);\n        for i in 1..tree.len() {\n            // Polje je gotovo, pa svoj zbir preda prvom širem od sebe.\n            let wider = i + (i & i.wrapping_neg());\n            if wider < tree.len() {\n                tree[wider] += tree[i];\n            }\n        }\n        NumArray { nums, tree }\n    }\n\n    pub fn update(&mut self, index: i32, val: i32) {\n        let at = index as usize;\n        // Zadatak daje novu vrednost, a zbirovima treba razlika.\n        let delta = val - std::mem::replace(&mut self.nums[at], val);\n        let mut i = at + 1;\n        while i < self.tree.len() {\n            self.tree[i] += delta;\n            // Dodavanje najniže jedinice vodi na prvo šire polje.\n            i += i & i.wrapping_neg();\n        }\n    }\n\n    /// Zbir od left do right, a right pripada delu.\n    pub fn sum_range(&self, left: i32, right: i32) -> i32 {\n        // Prvih `hi` brojeva manje prvih `lo`.\n        let (mut lo, mut hi) = (left as usize, right as usize + 1);\n        let mut total = 0;\n        while hi > lo {\n            total += self.tree[hi];\n            // Brisanje najniže jedinice: kraj prethodnog dela.\n            hi &= hi - 1;\n        }\n        while lo > hi {\n            total -= self.tree[lo];\n            lo &= lo - 1;\n        }\n        // Dva puta su se srela. Ostatak bi se dodao, pa oduzeo.\n        total\n    }\n}\n",
  "plain": "pub struct NumArray {\n    nums: Vec<i32>,\n}\n\nimpl NumArray {\n    pub fn new(nums: Vec<i32>) -> Self {\n        NumArray { nums }\n    }\n\n    /// Mesto dobija novu vrednost; nijedan drugi podatak ne zavisi od njega.\n    pub fn update(&mut self, index: i32, val: i32) {\n        self.nums[index as usize] = val;\n    }\n\n    /// Zbir od left do right, a right pripada delu.\n    pub fn sum_range(&self, left: i32, right: i32) -> i32 {\n        self.nums[left as usize..=right as usize].iter().sum()\n    }\n}\n",
  "prefix": "pub struct NumArray {\n    // sums[k] je zbir prvih k brojeva, pa je sums[0] nula.\n    sums: Vec<i32>,\n}\n\nimpl NumArray {\n    pub fn new(nums: Vec<i32>) -> Self {\n        let mut sums = Vec::with_capacity(nums.len() + 1);\n        let mut total = 0;\n        sums.push(total);\n        for x in nums {\n            total += x;\n            sums.push(total);\n        }\n        NumArray { sums }\n    }\n\n    pub fn update(&mut self, index: i32, val: i32) {\n        let at = index as usize;\n        // Stara vrednost se ne čuva, ali se vidi iz dva susedna zbira.\n        let delta = val - (self.sums[at + 1] - self.sums[at]);\n        // Broj ulazi u svaki duži zbir, pa se svi menjaju za isto.\n        for sum in &mut self.sums[at + 1..] {\n            *sum += delta;\n        }\n    }\n\n    /// Zbir od left do right, a right pripada delu.\n    pub fn sum_range(&self, left: i32, right: i32) -> i32 {\n        self.sums[right as usize + 1] - self.sums[left as usize]\n    }\n}\n",
  "segment": "pub struct NumArray {\n    // Listovi su od mesta n nadalje, roditelji ispred njih. Mesto 0 je prazno.\n    tree: Vec<i32>,\n    n: usize,\n}\n\nimpl NumArray {\n    pub fn new(nums: Vec<i32>) -> Self {\n        let n = nums.len();\n        let mut tree = vec![0; n];\n        tree.extend(nums);\n        // Unazad, da deca budu gotova pre roditelja.\n        for k in (1..n).rev() {\n            tree[k] = tree[2 * k] + tree[2 * k + 1];\n        }\n        NumArray { tree, n }\n    }\n\n    pub fn update(&mut self, index: i32, val: i32) {\n        let mut k = index as usize + self.n;\n        self.tree[k] = val;\n        // Od lista ka korenu: svaki predak se ponovo sabere od svoje dece.\n        while k > 1 {\n            k /= 2;\n            self.tree[k] = self.tree[2 * k] + self.tree[2 * k + 1];\n        }\n    }\n\n    /// Zbir od left do right, a right pripada delu.\n    pub fn sum_range(&self, left: i32, right: i32) -> i32 {\n        // Granice na nivou listova; `hi` je prvi čvor iza dela.\n        let mut lo = left as usize + self.n;\n        let mut hi = right as usize + 1 + self.n;\n        let mut total = 0;\n        while lo < hi {\n            // Desno dete: roditelj bi zahvatio i suseda levo od dela.\n            if lo % 2 == 1 {\n                total += self.tree[lo];\n                lo += 1;\n            }\n            // Isto sa druge strane: poslednji u delu je levo dete.\n            if hi % 2 == 1 {\n                hi -= 1;\n                total += self.tree[hi];\n            }\n            // Ostatak čine celi parovi, pa odgovaraju roditelji.\n            lo /= 2;\n            hi /= 2;\n        }\n        total\n    }\n}\n"
 },
 "bench": {
  "half": [
   {
    "n": 10,
    "plain": 5.3,
    "prefix": 6,
    "blocks": 14.5,
    "segment": 12.1,
    "fenwick": 9.7
   },
   {
    "n": 100,
    "plain": 8.4,
    "prefix": 9.7,
    "blocks": 19.1,
    "segment": 23.2,
    "fenwick": 12.9
   },
   {
    "n": 1000,
    "plain": 20.3,
    "prefix": 33.6,
    "blocks": 25.7,
    "segment": 34.8,
    "fenwick": 15
   },
   {
    "n": 10000,
    "plain": 155.5,
    "prefix": 297.5,
    "blocks": 30.9,
    "segment": 50.3,
    "fenwick": 18
   },
   {
    "n": 30000,
    "plain": 506.8,
    "prefix": 1004.7,
    "blocks": 35.2,
    "segment": 56.8,
    "fenwick": 19.2
   },
   {
    "n": 100000,
    "plain": 1908.4,
    "prefix": 4101.3,
    "blocks": 46.4,
    "segment": 68,
    "fenwick": 22
   }
  ],
  "reads": [
   {
    "n": 10,
    "plain": 9.6,
    "prefix": 1.9,
    "blocks": 22.9,
    "segment": 16.1,
    "fenwick": 9.8
   },
   {
    "n": 100,
    "plain": 16.1,
    "prefix": 2,
    "blocks": 32.9,
    "segment": 33.5,
    "fenwick": 14.2
   },
   {
    "n": 1000,
    "plain": 39.5,
    "prefix": 2.5,
    "blocks": 45.3,
    "segment": 52.3,
    "fenwick": 17.5
   },
   {
    "n": 10000,
    "plain": 305,
    "prefix": 7.7,
    "blocks": 54.4,
    "segment": 72.2,
    "fenwick": 21
   },
   {
    "n": 30000,
    "plain": 999.5,
    "prefix": 22.1,
    "blocks": 63.9,
    "segment": 81.3,
    "fenwick": 22.8
   },
   {
    "n": 100000,
    "plain": 3883.9,
    "prefix": 81.7,
    "blocks": 86.3,
    "segment": 91.7,
    "fenwick": 25.4
   }
  ],
  "writes": [
   {
    "n": 10,
    "plain": 1.4,
    "prefix": 9.8,
    "blocks": 5.4,
    "segment": 8.9,
    "fenwick": 8.2
   },
   {
    "n": 100,
    "plain": 1.5,
    "prefix": 17.4,
    "blocks": 5.5,
    "segment": 13.5,
    "fenwick": 10.1
   },
   {
    "n": 1000,
    "plain": 1.7,
    "prefix": 63.5,
    "blocks": 5.6,
    "segment": 17.6,
    "fenwick": 12.2
   },
   {
    "n": 10000,
    "plain": 4.6,
    "prefix": 586.1,
    "blocks": 5.7,
    "segment": 25.8,
    "fenwick": 15.4
   },
   {
    "n": 30000,
    "plain": 11.3,
    "prefix": 1931.4,
    "blocks": 5.8,
    "segment": 28.8,
    "fenwick": 16.2
   },
   {
    "n": 100000,
    "plain": 40.7,
    "prefix": 7758.7,
    "blocks": 6.7,
    "segment": 37.1,
    "fenwick": 20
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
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
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Segment tree",
     "segmentno-stablo.html"
    ],
    [
     "Square root decomposition",
     "podela-na-blokove.html"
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
     "Segment tree",
     "segmentno-stablo.html"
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
     "extend",
     "extend.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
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
