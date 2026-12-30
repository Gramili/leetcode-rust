// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_rows": "use leetcode_types::QuadNode;\n\npub fn construct(grid: Vec<Vec<i32>>) -> Option<Box<QuadNode>> {\n    /// Kvadrat od `rows.len()` redova, sa `shift` kolona desno od njega.\n    fn build(rows: &[u64], shift: usize) -> Box<QuadNode> {\n        let size = rows.len();\n        // Najnižih `size` bitova su jedinice.\n        let full = u64::MAX >> (64 - size);\n        let first = (rows[0] >> shift) & full;\n        // Prvi red jednobojan, a svaki sledeći isti kao on.\n        let plain = (first == 0 || first == full)\n            && rows[1..].iter().all(|row| (row >> shift) & full == first);\n        if plain {\n            return Box::new(QuadNode::new(first != 0, true));\n        }\n\n        let half = size / 2;\n        let (top, bottom) = rows.split_at(half);\n        let mut node = QuadNode::new(true, false);\n        // Prva kolona je najviši bit, pa leva polovina ima veći pomeraj.\n        node.top_left = Some(build(top, shift + half));\n        node.top_right = Some(build(top, shift));\n        node.bottom_left = Some(build(bottom, shift + half));\n        node.bottom_right = Some(build(bottom, shift));\n        Box::new(node)\n    }\n\n    // Red 1, 0, 1, 1 postaje broj 1011 u binarnom zapisu.\n    let rows: Vec<u64> = grid\n        .iter()\n        .map(|row| row.iter().fold(0, |bits, &x| (bits << 1) | x as u64))\n        .collect();\n    Some(build(&rows, 0))\n}\n",
  "check_square": "use leetcode_types::QuadNode;\n\npub fn construct(grid: Vec<Vec<i32>>) -> Option<Box<QuadNode>> {\n    /// Kvadrat čiji su redovi `rows`, a kolone od `left`, široke `size`.\n    fn build(rows: &[Vec<i32>], left: usize, size: usize) -> Box<QuadNode> {\n        let color = rows[0][left];\n        // all staje na prvom polju druge boje.\n        let plain = rows\n            .iter()\n            .all(|row| row[left..left + size].iter().all(|&x| x == color));\n        if plain {\n            return Box::new(QuadNode::new(color == 1, true));\n        }\n\n        // Kvadrat 1 × 1 je uvek jednobojan, pa je ovde size bar 2.\n        let half = size / 2;\n        let (top, bottom) = rows.split_at(half);\n        let mut node = QuadNode::new(true, false);\n        node.top_left = Some(build(top, left, half));\n        node.top_right = Some(build(top, left + half, half));\n        node.bottom_left = Some(build(bottom, left, half));\n        node.bottom_right = Some(build(bottom, left + half, half));\n        Box::new(node)\n    }\n\n    Some(build(&grid, 0, grid.len()))\n}\n",
  "merge_leaves": "use leetcode_types::QuadNode;\n\npub fn construct(grid: Vec<Vec<i32>>) -> Option<Box<QuadNode>> {\n    /// Čvor se vraća kao vrednost: Box dobija tek kad ostane u stablu.\n    fn build(rows: &[Vec<i32>], left: usize, size: usize) -> QuadNode {\n        if size == 1 {\n            return QuadNode::new(rows[0][left] == 1, true);\n        }\n\n        let half = size / 2;\n        let (top, bottom) = rows.split_at(half);\n        let parts = [\n            build(top, left, half),\n            build(top, left + half, half),\n            build(bottom, left, half),\n            build(bottom, left + half, half),\n        ];\n\n        // Ista boja nije dovoljna: sva četiri moraju da budu listovi.\n        let color = parts[0].val;\n        if parts.iter().all(|part| part.is_leaf && part.val == color) {\n            return QuadNode::new(color, true);\n        }\n\n        let [top_left, top_right, bottom_left, bottom_right] =\n            parts.map(|part| Some(Box::new(part)));\n        QuadNode {\n            val: true,\n            is_leaf: false,\n            top_left,\n            top_right,\n            bottom_left,\n            bottom_right,\n        }\n    }\n\n    Some(Box::new(build(&grid, 0, grid.len())))\n}\n",
  "prefix_sums": "use leetcode_types::QuadNode;\n\npub fn construct(grid: Vec<Vec<i32>>) -> Option<Box<QuadNode>> {\n    /// Zbirovi od gornjeg levog ugla, red za redom u jednom nizu.\n    struct Sums {\n        cells: Vec<i32>,\n        width: usize,\n    }\n\n    impl Sums {\n        fn node(&self, row: usize, col: usize, size: usize) -> Box<QuadNode> {\n            let at = |r: usize, c: usize| self.cells[r * self.width + c];\n            let (end_row, end_col) = (row + size, col + size);\n            // Prvih end_row redova u ovim kolonama, bez onih iznad.\n            let above = at(row, end_col) - at(row, col);\n            let ones = at(end_row, end_col) - at(end_row, col) - above;\n\n            // Nijedna jedinica, ili su sva polja jedinice.\n            if ones == 0 || ones as usize == size * size {\n                return Box::new(QuadNode::new(ones > 0, true));\n            }\n\n            let half = size / 2;\n            let (mid_row, mid_col) = (row + half, col + half);\n            let mut node = QuadNode::new(true, false);\n            node.top_left = Some(self.node(row, col, half));\n            node.top_right = Some(self.node(row, mid_col, half));\n            node.bottom_left = Some(self.node(mid_row, col, half));\n            node.bottom_right = Some(self.node(mid_row, mid_col, half));\n            Box::new(node)\n        }\n    }\n\n    let n = grid.len();\n    let width = n + 1;\n    // Nulti red i nulta kolona ostaju nule.\n    let mut cells = vec![0; width * width];\n    for (r, row) in grid.iter().enumerate() {\n        let mut line = 0;\n        for (c, x) in row.iter().enumerate() {\n            line += x;\n            let above = cells[r * width + c + 1];\n            cells[(r + 1) * width + c + 1] = above + line;\n        }\n    }\n    Some(Sums { cells, width }.node(0, 0, n))\n}\n"
 },
 "bench": {
  "blocks": [
   {
    "n": 2,
    "check_square": 177.6,
    "merge_leaves": 196.4,
    "prefix_sums": 216.7,
    "bit_rows": 203.6
   },
   {
    "n": 4,
    "check_square": 542.5,
    "merge_leaves": 656.6,
    "prefix_sums": 656,
    "bit_rows": 542.1
   },
   {
    "n": 8,
    "check_square": 1393.6,
    "merge_leaves": 1906.9,
    "prefix_sums": 1519.1,
    "bit_rows": 1347.1
   },
   {
    "n": 16,
    "check_square": 4117,
    "merge_leaves": 6327.8,
    "prefix_sums": 4221,
    "bit_rows": 3581.1
   },
   {
    "n": 32,
    "check_square": 7590.7,
    "merge_leaves": 18385.5,
    "prefix_sums": 7765.1,
    "bit_rows": 6638.8
   },
   {
    "n": 64,
    "check_square": 18049,
    "merge_leaves": 65825,
    "prefix_sums": 19130.3,
    "bit_rows": 13795.8
   }
  ],
  "random": [
   {
    "n": 2,
    "check_square": 198.3,
    "merge_leaves": 210.6,
    "prefix_sums": 239.5,
    "bit_rows": 227.5
   },
   {
    "n": 4,
    "check_square": 882.7,
    "merge_leaves": 893.7,
    "prefix_sums": 948.7,
    "bit_rows": 872.6
   },
   {
    "n": 8,
    "check_square": 3512.3,
    "merge_leaves": 3834.2,
    "prefix_sums": 3964.7,
    "bit_rows": 3561.5
   },
   {
    "n": 16,
    "check_square": 15364.1,
    "merge_leaves": 16112.1,
    "prefix_sums": 16200.6,
    "bit_rows": 14577
   },
   {
    "n": 32,
    "check_square": 59398.8,
    "merge_leaves": 63522.8,
    "prefix_sums": 63030.4,
    "bit_rows": 57544.6
   },
   {
    "n": 64,
    "check_square": 240444.7,
    "merge_leaves": 256479.5,
    "prefix_sums": 256909,
    "bit_rows": 229340.5
   }
  ],
  "uniform": [
   {
    "n": 2,
    "check_square": 79.8,
    "merge_leaves": 117.1,
    "prefix_sums": 117.8,
    "bit_rows": 102.9
   },
   {
    "n": 4,
    "check_square": 115.9,
    "merge_leaves": 297,
    "prefix_sums": 171.8,
    "bit_rows": 134.1
   },
   {
    "n": 8,
    "check_square": 187.2,
    "merge_leaves": 972.7,
    "prefix_sums": 287.3,
    "bit_rows": 197.8
   },
   {
    "n": 16,
    "check_square": 487.4,
    "merge_leaves": 3650.4,
    "prefix_sums": 904.7,
    "bit_rows": 454
   },
   {
    "n": 32,
    "check_square": 1454.7,
    "merge_leaves": 13953.6,
    "prefix_sums": 2177.5,
    "bit_rows": 1225
   },
   {
    "n": 64,
    "check_square": 5689.3,
    "merge_leaves": 58623,
    "prefix_sums": 9294.1,
    "bit_rows": 3070.9
   }
  ],
  "corner": [
   {
    "n": 2,
    "check_square": 206.4,
    "merge_leaves": 213.7,
    "prefix_sums": 241.3,
    "bit_rows": 226.6
   },
   {
    "n": 4,
    "check_square": 413.5,
    "merge_leaves": 537.2,
    "prefix_sums": 444.9,
    "bit_rows": 430.2
   },
   {
    "n": 8,
    "check_square": 539.8,
    "merge_leaves": 1187,
    "prefix_sums": 572,
    "bit_rows": 497
   },
   {
    "n": 16,
    "check_square": 1374.9,
    "merge_leaves": 4184.2,
    "prefix_sums": 1339.7,
    "bit_rows": 1103
   },
   {
    "n": 32,
    "check_square": 3162.3,
    "merge_leaves": 14382.2,
    "prefix_sums": 2726.2,
    "bit_rows": 1941
   },
   {
    "n": 64,
    "check_square": 10417.4,
    "merge_leaves": 58627.7,
    "prefix_sums": 9810,
    "bit_rows": 4011.4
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
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Bottom-up tree recursion",
     "od-dece-ka-roditelju.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Matrix",
     "matrica.html"
    ],
    [
     "Quadtree",
     "kvadratno-stablo.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
    ],
    [
     "split_at",
     "split-at.html"
    ]
   ]
  ]
 ]
};
