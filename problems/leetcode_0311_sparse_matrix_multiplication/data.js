// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_definition": "/// Red prve tabele se sparuje sa kolonom druge, broj po broj.\npub fn multiply(mat1: Vec<Vec<i32>>, mat2: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    let cols = mat2[0].len();\n    // i-ti broj reda ide uz i-ti broj kolone; većina proizvoda je nula\n    let cell = |row: &[i32], col: usize| {\n        let pairs = row.iter().zip(&mat2);\n        pairs.map(|(a, other)| a * other[col]).sum::<i32>()\n    };\n    mat1.iter()\n        .map(|row| (0..cols).map(|col| cell(row, col)).collect())\n        .collect()\n}\n",
  "compressed_rows": "/// Parovi (kolona, broj) stoje redom; `starts` kaže gde koji red počinje.\npub fn multiply(mat1: Vec<Vec<i32>>, mat2: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    let mut entries = Vec::new();\n    let mut starts = vec![0];\n    for row in &mat2 {\n        for (col, &b) in row.iter().enumerate() {\n            if b != 0 {\n                entries.push((col, b));\n            }\n        }\n        // kraj ovog reda je ujedno početak sledećeg\n        starts.push(entries.len());\n    }\n\n    let mut result = vec![vec![0; mat2[0].len()]; mat1.len()];\n    for (row, sums) in mat1.iter().zip(&mut result) {\n        for (k, &a) in row.iter().enumerate() {\n            if a == 0 {\n                continue;\n            }\n            // samo popunjena mesta k-tog reda; prazan red je prazan isečak\n            for &(col, b) in &entries[starts[k]..starts[k + 1]] {\n                sums[col] += a * b;\n            }\n        }\n    }\n    result\n}\n",
  "skip_zeros": "/// Nula u prvoj tabeli ne doprinosi ničemu, pa se njen red ni ne čita.\npub fn multiply(mat1: Vec<Vec<i32>>, mat2: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    let mut result = vec![vec![0; mat2[0].len()]; mat1.len()];\n    for (row, sums) in mat1.iter().zip(&mut result) {\n        // k-ti broj reda uvek ide uz k-ti red druge tabele\n        for (&a, other) in row.iter().zip(&mat2) {\n            if a == 0 {\n                continue; // ušteda: ceo red proizvoda odjednom\n            }\n            for (sum, &b) in sums.iter_mut().zip(other) {\n                *sum += a * b;\n            }\n        }\n    }\n    result\n}\n"
 },
 "bench": {
  "p1": [
   {
    "n": 3,
    "by_definition": 224,
    "skip_zeros": 195.5,
    "compressed_rows": 295.3,
    "row_lists": 257.2,
    "two_pointers": 402.1,
    "reordered": 216.3
   },
   {
    "n": 10,
    "by_definition": 1914.7,
    "skip_zeros": 633.3,
    "compressed_rows": 942,
    "row_lists": 818.1,
    "two_pointers": 1483.7,
    "reordered": 1254.7
   },
   {
    "n": 30,
    "by_definition": 30139.5,
    "skip_zeros": 2402.6,
    "compressed_rows": 3667.5,
    "row_lists": 3422.3,
    "two_pointers": 7730.7,
    "reordered": 12114.2
   },
   {
    "n": 100,
    "by_definition": 894972.5,
    "skip_zeros": 20566.8,
    "compressed_rows": 26838.9,
    "row_lists": 29920,
    "two_pointers": 110378.6,
    "reordered": 299371.7
   },
   {
    "n": 300,
    "by_definition": 26885764,
    "skip_zeros": 314207.4,
    "compressed_rows": 311896,
    "row_lists": 329634.8,
    "two_pointers": 2748888.5,
    "reordered": 8123681
   }
  ],
  "p5": [
   {
    "n": 3,
    "by_definition": 308.8,
    "skip_zeros": 283,
    "compressed_rows": 394.9,
    "row_lists": 358,
    "two_pointers": 502.6,
    "reordered": 298.4
   },
   {
    "n": 10,
    "by_definition": 1921.1,
    "skip_zeros": 756,
    "compressed_rows": 1227.5,
    "row_lists": 1003.8,
    "two_pointers": 2034.4,
    "reordered": 1193.4
   },
   {
    "n": 30,
    "by_definition": 29124.9,
    "skip_zeros": 3202.6,
    "compressed_rows": 5975.6,
    "row_lists": 4762.8,
    "two_pointers": 17798.3,
    "reordered": 12633.4
   },
   {
    "n": 100,
    "by_definition": 900908.8,
    "skip_zeros": 36122.8,
    "compressed_rows": 38988.3,
    "row_lists": 45875.1,
    "two_pointers": 522946.2,
    "reordered": 300337.7
   },
   {
    "n": 300,
    "by_definition": 26870260,
    "skip_zeros": 673153,
    "compressed_rows": 495938.7,
    "row_lists": 547482.3,
    "two_pointers": 14216406,
    "reordered": 8096444
   }
  ],
  "p30": [
   {
    "n": 3,
    "by_definition": 310.5,
    "skip_zeros": 313.7,
    "compressed_rows": 478.7,
    "row_lists": 453.5,
    "two_pointers": 717.1,
    "reordered": 302.5
   },
   {
    "n": 10,
    "by_definition": 1920.1,
    "skip_zeros": 1072.7,
    "compressed_rows": 2171.7,
    "row_lists": 1880.6,
    "two_pointers": 5504.7,
    "reordered": 1201.9
   },
   {
    "n": 30,
    "by_definition": 30673.4,
    "skip_zeros": 7702.3,
    "compressed_rows": 13206.3,
    "row_lists": 14820.5,
    "two_pointers": 99031.7,
    "reordered": 12190.7
   },
   {
    "n": 100,
    "by_definition": 892475.8,
    "skip_zeros": 128408.6,
    "compressed_rows": 186350.7,
    "row_lists": 212481.8,
    "two_pointers": 3153389.5,
    "reordered": 301420.1
   },
   {
    "n": 300,
    "by_definition": 26911115,
    "skip_zeros": 2821729.5,
    "compressed_rows": 3885918,
    "row_lists": 4170578,
    "two_pointers": 85146401,
    "reordered": 8090508
   }
  ],
  "p100": [
   {
    "n": 3,
    "by_definition": 316.9,
    "skip_zeros": 312.1,
    "compressed_rows": 539.9,
    "row_lists": 456.6,
    "two_pointers": 663.3,
    "reordered": 304.5
   },
   {
    "n": 10,
    "by_definition": 1932.6,
    "skip_zeros": 1369.6,
    "compressed_rows": 2579.1,
    "row_lists": 3562.2,
    "two_pointers": 6870.5,
    "reordered": 1208.9
   },
   {
    "n": 30,
    "by_definition": 29159.8,
    "skip_zeros": 12883.1,
    "compressed_rows": 37544.2,
    "row_lists": 40271.9,
    "two_pointers": 76653.4,
    "reordered": 12154.4
   },
   {
    "n": 100,
    "by_definition": 892510.5,
    "skip_zeros": 309689,
    "compressed_rows": 1281385.2,
    "row_lists": 1389738.5,
    "two_pointers": 2128972.5,
    "reordered": 302551.5
   },
   {
    "n": 300,
    "by_definition": 26627783,
    "skip_zeros": 7993922,
    "compressed_rows": 34003291,
    "row_lists": 35793933,
    "two_pointers": 56077156,
    "reordered": 7940985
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
     "Brute force",
     "gruba-sila.html"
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
     "Sparse matrix",
     "retka-matrica.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
