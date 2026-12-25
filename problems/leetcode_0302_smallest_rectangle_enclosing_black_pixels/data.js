// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "pub fn min_area(image: Vec<Vec<char>>, x: i32, y: i32) -> i32 {\n    // Prvo mesto u [low, high) za koje uslov važi, ili high kad ga nema.\n    // Uslov sme da se promeni samo jednom, od netačnog ka tačnom.\n    fn first(mut low: usize, mut high: usize, holds: impl Fn(usize) -> bool) -> usize {\n        while low < high {\n            let middle = low + (high - low) / 2;\n            if holds(middle) {\n                high = middle;\n            } else {\n                low = middle + 1;\n            }\n        }\n        low\n    }\n\n    let (x, y) = (x as usize, y as usize);\n    let row_has = |r: usize| image[r].contains(&'1');\n    // Iznad reda x: prvo prazni redovi, pa oni sa crnim.\n    let top = first(0, x, row_has);\n    // Ispod je obrnuto, pa se traži prvi prazan.\n    let bottom = first(x + 1, image.len(), |r| !row_has(r));\n    // Van nađenih redova je sve belo, pa se kolone gledaju samo u njima.\n    let band = &image[top..bottom];\n    let col_has = |c: usize| band.iter().any(|row| row[c] == '1');\n    let left = first(0, y, col_has);\n    let right = first(y + 1, image[0].len(), |c| !col_has(c));\n    // bottom i right su prvi prazni, pa ovde nema plus jedan.\n    ((bottom - top) * (right - left)) as i32\n}\n",
  "flood": "/// Bela polja daleko od oblasti se nikad ne pročitaju.\npub fn min_area(image: Vec<Vec<char>>, x: i32, y: i32) -> i32 {\n    let mut image = image;\n    let (rows, cols) = (image.len(), image[0].len());\n    let (x, y) = (x as usize, y as usize);\n    let (mut top, mut bottom, mut left, mut right) = (x, x, y, y);\n    // Posećeno polje se prebriše u belo, pa ne treba posebna tabela.\n    image[x][y] = '0';\n    let mut stack = vec![(x, y)];\n    while let Some((r, c)) = stack.pop() {\n        top = top.min(r);\n        bottom = bottom.max(r);\n        left = left.min(c);\n        right = right.max(c);\n        // Za red ili kolonu -1 wrapping_sub daje ogroman broj, a njega\n        // odbija ista provera koja odbija i prelazak preko kraja.\n        for (r, c) in [\n            (r.wrapping_sub(1), c),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r, c + 1),\n        ] {\n            if r < rows && c < cols && image[r][c] == '1' {\n                // Prebriše se pre stavljanja na stek, da ne uđe dvaput.\n                image[r][c] = '0';\n                stack.push((r, c));\n            }\n        }\n    }\n    ((bottom - top + 1) * (right - left + 1)) as i32\n}\n",
  "full_scan": "/// Dato crno polje se i ne koristi, pa povezanost nije ni potrebna.\npub fn min_area(image: Vec<Vec<char>>, x: i32, y: i32) -> i32 {\n    // Pravougaonik od jednog polja, koje je sigurno crno.\n    let (mut top, mut bottom) = (x as usize, x as usize);\n    let (mut left, mut right) = (y as usize, y as usize);\n    for (r, row) in image.iter().enumerate() {\n        for (c, &pixel) in row.iter().enumerate() {\n            if pixel == '1' {\n                // Svako crno polje može da pomeri bilo koju stranicu.\n                top = top.min(r);\n                bottom = bottom.max(r);\n                left = left.min(c);\n                right = right.max(c);\n            }\n        }\n    }\n    // Obe krajnje linije pripadaju pravougaoniku, otuda plus jedan.\n    ((bottom - top + 1) * (right - left + 1)) as i32\n}\n"
 },
 "bench": {
  "blob": [
   {
    "n": 5,
    "full_scan": 116.8,
    "flood": 197.9,
    "binary_search": 116.5,
    "trimmed_scan": 114.2,
    "walk_out": 119.6,
    "gallop": 132.3,
    "only_drop": 68.5
   },
   {
    "n": 10,
    "full_scan": 285.5,
    "flood": 587.4,
    "binary_search": 239.3,
    "trimmed_scan": 231.6,
    "walk_out": 255.9,
    "gallop": 278.1,
    "only_drop": 125.7
   },
   {
    "n": 30,
    "full_scan": 1329.6,
    "flood": 3266.6,
    "binary_search": 620,
    "trimmed_scan": 803.6,
    "walk_out": 723.4,
    "gallop": 692.8,
    "only_drop": 348.8
   },
   {
    "n": 100,
    "full_scan": 11459,
    "flood": 24511.2,
    "binary_search": 4063.4,
    "trimmed_scan": 6892.6,
    "walk_out": 4754.5,
    "gallop": 4296.6,
    "only_drop": 3298.4
   }
  ],
  "dot": [
   {
    "n": 5,
    "full_scan": 100.6,
    "flood": 100.2,
    "binary_search": 101.2,
    "trimmed_scan": 112.2,
    "walk_out": 90.4,
    "gallop": 94.6,
    "only_drop": 68.5
   },
   {
    "n": 10,
    "full_scan": 201.9,
    "flood": 153.9,
    "binary_search": 190.1,
    "trimmed_scan": 230.7,
    "walk_out": 152.8,
    "gallop": 159.1,
    "only_drop": 124.8
   },
   {
    "n": 30,
    "full_scan": 794.3,
    "flood": 379.1,
    "binary_search": 486.4,
    "trimmed_scan": 731.3,
    "walk_out": 387.6,
    "gallop": 396.5,
    "only_drop": 352.2
   },
   {
    "n": 100,
    "full_scan": 8119.3,
    "flood": 3483.4,
    "binary_search": 3757.5,
    "trimmed_scan": 5293.4,
    "walk_out": 3518.5,
    "gallop": 3443.9,
    "only_drop": 3398.6
   }
  ],
  "thin": [
   {
    "n": 5,
    "full_scan": 103.8,
    "flood": 204.9,
    "binary_search": 98.4,
    "trimmed_scan": 83,
    "walk_out": 116,
    "gallop": 113.5,
    "only_drop": 68.6
   },
   {
    "n": 10,
    "full_scan": 213.6,
    "flood": 362.9,
    "binary_search": 194.3,
    "trimmed_scan": 152.4,
    "walk_out": 244.8,
    "gallop": 225.1,
    "only_drop": 125.3
   },
   {
    "n": 30,
    "full_scan": 969.6,
    "flood": 1019.3,
    "binary_search": 549.9,
    "trimmed_scan": 437.6,
    "walk_out": 1067.2,
    "gallop": 679.7,
    "only_drop": 348.6
   },
   {
    "n": 100,
    "full_scan": 8480.7,
    "flood": 5758.8,
    "binary_search": 4106.5,
    "trimmed_scan": 3430.4,
    "walk_out": 9769,
    "gallop": 4754.6,
    "only_drop": 3408.4
   }
  ],
  "full": [
   {
    "n": 5,
    "full_scan": 119.9,
    "flood": 487.1,
    "binary_search": 90.8,
    "trimmed_scan": 76.6,
    "walk_out": 97.7,
    "gallop": 100.6,
    "only_drop": 69
   },
   {
    "n": 10,
    "full_scan": 317,
    "flood": 1406.8,
    "binary_search": 157.7,
    "trimmed_scan": 133.5,
    "walk_out": 176.9,
    "gallop": 176.7,
    "only_drop": 124.9
   },
   {
    "n": 30,
    "full_scan": 1926.2,
    "flood": 9761.9,
    "binary_search": 407.7,
    "trimmed_scan": 366.1,
    "walk_out": 532.1,
    "gallop": 454.2,
    "only_drop": 348.1
   },
   {
    "n": 100,
    "full_scan": 20901.6,
    "flood": 100953,
    "binary_search": 3422.4,
    "trimmed_scan": 3352.7,
    "walk_out": 4000,
    "gallop": 3505.2,
    "only_drop": 3455.9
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
     "Grid traversal",
     "kretanje-po-mrezi.html"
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
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Flood fill",
     "popunjavanje-oblasti.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "impl Fn",
     "impl-fn.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
