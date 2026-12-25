// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "corner": "pub struct NumMatrix {\n    // sums[r][c] je zbir prvih r redova i prvih c kolona.\n    sums: Vec<Vec<i32>>,\n}\n\nimpl NumMatrix {\n    pub fn new(matrix: Vec<Vec<i32>>) -> Self {\n        let columns = matrix[0].len();\n        // Red i kolona nula ostaju prazni, pa ivica nije poseban slučaj.\n        let mut sums = vec![vec![0; columns + 1]];\n        for row in &matrix {\n            let above = &sums[sums.len() - 1];\n            let mut next = vec![0; columns + 1];\n            let mut in_row = 0;\n            for (c, x) in row.iter().enumerate() {\n                in_row += x;\n                next[c + 1] = above[c + 1] + in_row;\n            }\n            sums.push(next);\n        }\n        NumMatrix { sums }\n    }\n\n    /// Četiri ugla: višak gore i levo se oduzme, a presek vrati.\n    fn between(&self, r1: usize, c1: usize, r2: usize, c2: usize) -> i32 {\n        self.sums[r2][c2] - self.sums[r1][c2] - self.sums[r2][c1] + self.sums[r1][c1]\n    }\n\n    pub fn update(&mut self, row: i32, col: i32, val: i32) {\n        let (r, c) = (row as usize, col as usize);\n        // Staro polje je pravougaonik 1 × 1.\n        let delta = val - self.between(r, c, r + 1, c + 1);\n        // Polje ulazi u svaki zbir koji se završava ispod i desno.\n        for sums in &mut self.sums[r + 1..] {\n            for sum in &mut sums[c + 1..] {\n                *sum += delta;\n            }\n        }\n    }\n\n    /// Zbir pravougaonika; oba zadata ugla mu pripadaju.\n    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {\n        let (r1, c1) = (row1 as usize, col1 as usize);\n        self.between(r1, c1, row2 as usize + 1, col2 as usize + 1)\n    }\n}\n",
  "fenwick": "pub struct NumMatrix {\n    // Trenutne vrednosti, da izmena zna za koliko se polje promenilo.\n    matrix: Vec<Vec<i32>>,\n    // Redovi i kolone se broje od 1; red 0 i kolona 0 ostaju prazni.\n    tree: Vec<Vec<i32>>,\n}\n\n/// Prvo šire polje: doda najnižu jedinicu broja i.\nfn wider(i: usize) -> usize {\n    i + (i & i.wrapping_neg())\n}\n\nimpl NumMatrix {\n    pub fn new(matrix: Vec<Vec<i32>>) -> Self {\n        let (m, n) = (matrix.len(), matrix[0].len());\n        let mut tree = vec![vec![0; n + 1]; m + 1];\n        for r in 1..=m {\n            tree[r][1..].copy_from_slice(&matrix[r - 1]);\n        }\n        // Prvo u svakom redu posebno, polje preda zbir širem od sebe.\n        for row in &mut tree[1..] {\n            for c in 1..=n {\n                if wider(c) <= n {\n                    row[wider(c)] += row[c];\n                }\n            }\n        }\n        // Zatim isto to rade celi redovi.\n        for r in 1..=m {\n            if wider(r) <= m {\n                let (upper, lower) = tree.split_at_mut(wider(r));\n                for (sum, x) in lower[0].iter_mut().zip(&upper[r]) {\n                    *sum += x;\n                }\n            }\n        }\n        NumMatrix { matrix, tree }\n    }\n\n    pub fn update(&mut self, row: i32, col: i32, val: i32) {\n        let (row, col) = (row as usize, col as usize);\n        // Zadatak daje novu vrednost, a zbirovima treba razlika.\n        let delta = val - std::mem::replace(&mut self.matrix[row][col], val);\n        let mut r = row + 1;\n        while r < self.tree.len() {\n            let sums = &mut self.tree[r];\n            let mut c = col + 1;\n            while c < sums.len() {\n                sums[c] += delta;\n                c = wider(c);\n            }\n            r = wider(r);\n        }\n    }\n\n    /// Zbir pravougaonika; oba zadata ugla mu pripadaju.\n    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {\n        // Jedno polje po redovima: kolone od col1 do col2.\n        let strip = |r: usize| {\n            let sums = &self.tree[r];\n            let (mut lo, mut hi) = (col1 as usize, col2 as usize + 1);\n            let mut total = 0;\n            while hi > lo {\n                total += sums[hi];\n                hi &= hi - 1;\n            }\n            while lo > hi {\n                total -= sums[lo];\n                lo &= lo - 1;\n            }\n            total\n        };\n        // Isti postupak po redovima, samo je sabirak cela traka.\n        let (mut top, mut bottom) = (row1 as usize, row2 as usize + 1);\n        let mut total = 0;\n        while bottom > top {\n            total += strip(bottom);\n            bottom &= bottom - 1;\n        }\n        while top > bottom {\n            total -= strip(top);\n            top &= top - 1;\n        }\n        total\n    }\n}\n",
  "plain": "pub struct NumMatrix {\n    matrix: Vec<Vec<i32>>,\n}\n\nimpl NumMatrix {\n    pub fn new(matrix: Vec<Vec<i32>>) -> Self {\n        NumMatrix { matrix }\n    }\n\n    /// Polje dobija novu vrednost; ništa drugo ne zavisi od njega.\n    pub fn update(&mut self, row: i32, col: i32, val: i32) {\n        self.matrix[row as usize][col as usize] = val;\n    }\n\n    /// Zbir pravougaonika; oba zadata ugla mu pripadaju.\n    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {\n        let columns = col1 as usize..col2 as usize + 1;\n        self.matrix[row1 as usize..=row2 as usize]\n            .iter()\n            // Iz svakog reda samo tražene kolone.\n            .map(|row| row[columns.clone()].iter().sum::<i32>())\n            .sum()\n    }\n}\n",
  "rows": "pub struct NumMatrix {\n    // before[r][c] je zbir prvih c brojeva u redu r.\n    before: Vec<Vec<i32>>,\n}\n\nimpl NumMatrix {\n    pub fn new(matrix: Vec<Vec<i32>>) -> Self {\n        let mut before = Vec::with_capacity(matrix.len());\n        for row in matrix {\n            let mut total = 0;\n            // Nula na početku: pre prve kolone nema ničega.\n            let mut sums = vec![total];\n            for x in row {\n                total += x;\n                sums.push(total);\n            }\n            before.push(sums);\n        }\n        NumMatrix { before }\n    }\n\n    pub fn update(&mut self, row: i32, col: i32, val: i32) {\n        let (sums, c) = (&mut self.before[row as usize], col as usize);\n        // Stara vrednost su dva susedna zbira u istom redu.\n        let delta = val - (sums[c + 1] - sums[c]);\n        // Menja se samo taj red, i to od te kolone nadesno.\n        for sum in &mut sums[c + 1..] {\n            *sum += delta;\n        }\n    }\n\n    /// Zbir pravougaonika; oba zadata ugla mu pripadaju.\n    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {\n        let (left, right) = (col1 as usize, col2 as usize + 1);\n        self.before[row1 as usize..=row2 as usize]\n            .iter()\n            // Iz svakog reda jedno oduzimanje, ma koliko kolona bilo.\n            .map(|sums| sums[right] - sums[left])\n            .sum()\n    }\n}\n"
 },
 "bench": {
  "half": [
   {
    "n": 10,
    "plain": 14.5,
    "corner": 19.2,
    "rows": 11.3,
    "fenwick": 20.7,
    "columns": 12.4
   },
   {
    "n": 50,
    "plain": 51.4,
    "corner": 89.8,
    "rows": 19.6,
    "fenwick": 32.5,
    "columns": 23
   },
   {
    "n": 100,
    "plain": 120.8,
    "corner": 248.1,
    "rows": 28.8,
    "fenwick": 39.6,
    "columns": 39.4
   },
   {
    "n": 200,
    "plain": 371.6,
    "corner": 910,
    "rows": 64.5,
    "fenwick": 50.1,
    "columns": 91.8
   },
   {
    "n": 500,
    "plain": 2392.6,
    "corner": 6695.2,
    "rows": 286.1,
    "fenwick": 74,
    "columns": 296.5
   },
   {
    "n": 1000,
    "plain": 9112.7,
    "corner": 26994.6,
    "rows": 1015.2,
    "fenwick": 114.7,
    "columns": 1466.4
   }
  ],
  "reads": [
   {
    "n": 10,
    "plain": 26.6,
    "corner": 4.4,
    "rows": 10.9,
    "fenwick": 24.2,
    "columns": 13.2
   },
   {
    "n": 50,
    "plain": 100.4,
    "corner": 5.8,
    "rows": 22.5,
    "fenwick": 40.8,
    "columns": 21.3
   },
   {
    "n": 100,
    "plain": 239.8,
    "corner": 9.4,
    "rows": 37.8,
    "fenwick": 48.7,
    "columns": 26.5
   },
   {
    "n": 200,
    "plain": 724.9,
    "corner": 23,
    "rows": 109.3,
    "fenwick": 61.1,
    "columns": 33.6
   },
   {
    "n": 500,
    "plain": 4797.8,
    "corner": 140.5,
    "rows": 465.9,
    "fenwick": 93.6,
    "columns": 72
   },
   {
    "n": 1000,
    "plain": 17989.4,
    "corner": 556.6,
    "rows": 1906.8,
    "fenwick": 138.7,
    "columns": 155.8
   }
  ],
  "writes": [
   {
    "n": 10,
    "plain": 2.6,
    "corner": 34.4,
    "rows": 11.1,
    "fenwick": 17.4,
    "columns": 12
   },
   {
    "n": 50,
    "plain": 3.4,
    "corner": 176.7,
    "rows": 15.9,
    "fenwick": 25.6,
    "columns": 26.1
   },
   {
    "n": 100,
    "plain": 5,
    "corner": 465,
    "rows": 19.2,
    "fenwick": 31,
    "columns": 55.2
   },
   {
    "n": 200,
    "plain": 10.6,
    "corner": 1699.1,
    "rows": 28.5,
    "fenwick": 42.7,
    "columns": 154.4
   },
   {
    "n": 500,
    "plain": 52.1,
    "corner": 13412.9,
    "rows": 66.6,
    "fenwick": 49.9,
    "columns": 533.9
   },
   {
    "n": 1000,
    "plain": 187.5,
    "corner": 54001.6,
    "rows": 138.4,
    "fenwick": 96.4,
    "columns": 2816.7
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
     "Fenwick tree",
     "fenvikovo-stablo.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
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
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "enumerate",
     "enumerate.html"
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
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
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
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
