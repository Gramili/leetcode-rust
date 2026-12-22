// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "doomed_row": "use std::mem;\n\npub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {\n    // Prvi red u kom postoji nula. Ako takvog nema, nema ni posla.\n    let Some(first) = matrix.iter().position(|row| row.contains(&0)) else {\n        return;\n    };\n\n    // Red se privremeno iznosi iz tabele, a na njegovom mestu ostaje\n    // prazan. Njegove nule su već tačne oznake za svoje kolone.\n    let mut marks = mem::take(&mut matrix[first]);\n\n    // Redovi pre njega nemaju nulu, pa ih ne treba ponovo čitati.\n    for row in &mut matrix[first + 1..] {\n        let mut has_zero = false;\n        for (mark, value) in marks.iter_mut().zip(row.iter()) {\n            // Bez grananja: oznaka postaje 0 ako je polje 0.\n            *mark = if *value == 0 { 0 } else { *mark };\n            has_zero |= *value == 0;\n        }\n        // Svoje nule je ovaj red već zapisao u oznake, pa sme odmah\n        // da se obriše.\n        if has_zero {\n            row.fill(0);\n        }\n    }\n\n    // Sada su oznake potpune, i kolone se brišu red po red. Redovi sa\n    // nulom su već obrisani celi, a u ostalima nema nijedne, pa se po\n    // prvom polju vidi da li je red gotov.\n    for row in matrix.iter_mut() {\n        if row.first() == Some(&0) {\n            continue;\n        }\n        for (value, mark) in row.iter_mut().zip(&marks) {\n            *value = if *mark == 0 { 0 } else { *value };\n        }\n    }\n\n    // Beležnica se briše cela i vraća na svoje mesto.\n    marks.fill(0);\n    matrix[first] = marks;\n}\n",
  "first_row_col": "pub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {\n    // Prvi red i prva kolona će postati beležnica, pa se prvo zapamti\n    // da li su i sami imali nulu. Kasnije se to više ne može saznati.\n    let first_row = matrix[0].contains(&0);\n    let first_col = matrix.iter().any(|row| row[0] == 0);\n\n    // Prvi red se izdvaja od ostalih, da bi se u njega pisalo dok se\n    // drugi čitaju.\n    let Some((top, rest)) = matrix.split_first_mut() else {\n        return;\n    };\n\n    for row in rest.iter_mut() {\n        // Prvo polje reda je njegova oznaka, a ostala se pregledaju.\n        let Some((in_row, cells)) = row.split_first_mut() else {\n            return;\n        };\n        for (value, in_col) in cells.iter().zip(&mut top[1..]) {\n            *in_row = if *value == 0 { 0 } else { *in_row };\n            *in_col = if *value == 0 { 0 } else { *in_col };\n        }\n    }\n\n    // Unutrašnja polja se brišu po oznakama. Kolona 0 se ne dira, jer\n    // će o njoj odlučiti first_col.\n    for row in rest.iter_mut() {\n        if row[0] == 0 {\n            row.fill(0);\n            continue;\n        }\n        for (value, in_col) in row[1..].iter_mut().zip(&top[1..]) {\n            *value = if *in_col == 0 { 0 } else { *value };\n        }\n    }\n\n    // Beležnica više nije potrebna, pa na kraju dolaze i njena polja.\n    if first_row {\n        top.fill(0);\n    }\n    if first_col {\n        for row in matrix.iter_mut() {\n            row[0] = 0;\n        }\n    }\n}\n",
  "full_copy": "pub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {\n    // Kopija čuva polazno stanje. Nule upisane usput se u njoj ne vide,\n    // pa ne mogu da se pomešaju sa pravima.\n    let original = matrix.clone();\n\n    for (r, row) in original.iter().enumerate() {\n        for (c, &value) in row.iter().enumerate() {\n            if value == 0 {\n                // Ceo red je u jednom komadu memorije.\n                matrix[r].fill(0);\n                // Kolona je raštrkana: iz svakog reda po jedno polje.\n                for line in matrix.iter_mut() {\n                    line[c] = 0;\n                }\n            }\n        }\n    }\n}\n",
  "row_col_flags": "pub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {\n    let mut zero_rows = vec![false; matrix.len()];\n    let mut zero_cols = vec![false; matrix[0].len()];\n\n    // Prvi prolaz samo čita. Tabela se ne menja, pa je svaka nula\n    // koja se ovde vidi sigurno bila u ulazu.\n    for (row, zero_row) in matrix.iter().zip(&mut zero_rows) {\n        let mut has_zero = false;\n        for (value, zero_col) in row.iter().zip(&mut zero_cols) {\n            // |= samo dodaje oznaku: jednom upisana, ostaje upisana.\n            has_zero |= *value == 0;\n            *zero_col |= *value == 0;\n        }\n        *zero_row = has_zero;\n    }\n\n    // Drugi prolaz samo piše, po oznakama koje su sada potpune.\n    for (row, &zero_row) in matrix.iter_mut().zip(&zero_rows) {\n        if zero_row {\n            row.fill(0);\n            continue;\n        }\n        for (value, &zero_col) in row.iter_mut().zip(&zero_cols) {\n            *value = if zero_col { 0 } else { *value };\n        }\n    }\n}\n"
 },
 "bench": {
  "few": [
   {
    "n": 3,
    "full_copy": 122.8,
    "row_col_flags": 96.2,
    "first_row_col": 44.9,
    "doomed_row": 48.3
   },
   {
    "n": 10,
    "full_copy": 389.2,
    "row_col_flags": 193,
    "first_row_col": 186,
    "doomed_row": 170.1
   },
   {
    "n": 20,
    "full_copy": 876.4,
    "row_col_flags": 463.5,
    "first_row_col": 460,
    "doomed_row": 399.3
   },
   {
    "n": 50,
    "full_copy": 4252,
    "row_col_flags": 1657.4,
    "first_row_col": 1681.5,
    "doomed_row": 1284.1
   },
   {
    "n": 100,
    "full_copy": 11927.9,
    "row_col_flags": 5804.3,
    "first_row_col": 5645.2,
    "doomed_row": 4439.6
   },
   {
    "n": 200,
    "full_copy": 59191.7,
    "row_col_flags": 20516.3,
    "first_row_col": 24281.6,
    "doomed_row": 15349.4
   },
   {
    "n": 300,
    "full_copy": 185675.7,
    "row_col_flags": 49900.3,
    "first_row_col": 49989.2,
    "doomed_row": 39329.5
   }
  ],
  "many": [
   {
    "n": 3,
    "full_copy": 109.7,
    "row_col_flags": 85.3,
    "first_row_col": 38.6,
    "doomed_row": 41.2
   },
   {
    "n": 10,
    "full_copy": 525.7,
    "row_col_flags": 198,
    "first_row_col": 244.2,
    "doomed_row": 204.1
   },
   {
    "n": 20,
    "full_copy": 1890.4,
    "row_col_flags": 393.9,
    "first_row_col": 626.6,
    "doomed_row": 422.7
   },
   {
    "n": 50,
    "full_copy": 17359.9,
    "row_col_flags": 1245.3,
    "first_row_col": 3134,
    "doomed_row": 1174.6
   },
   {
    "n": 100,
    "full_copy": 146313.4,
    "row_col_flags": 4548.8,
    "first_row_col": 11669.6,
    "doomed_row": 3990.1
   },
   {
    "n": 200,
    "full_copy": 1545443,
    "row_col_flags": 17102.8,
    "first_row_col": 44241.3,
    "doomed_row": 13623.1
   },
   {
    "n": 300,
    "full_copy": 4076578.5,
    "row_col_flags": 41078.8,
    "first_row_col": 100219.7,
    "doomed_row": 32758.5
   }
  ],
  "none": [
   {
    "n": 3,
    "full_copy": 109.7,
    "row_col_flags": 75.7,
    "first_row_col": 30.3,
    "doomed_row": 17.2
   },
   {
    "n": 10,
    "full_copy": 340.6,
    "row_col_flags": 180.3,
    "first_row_col": 149.6,
    "doomed_row": 86.8
   },
   {
    "n": 20,
    "full_copy": 807.6,
    "row_col_flags": 464.8,
    "first_row_col": 409.3,
    "doomed_row": 132.7
   },
   {
    "n": 50,
    "full_copy": 4163.8,
    "row_col_flags": 1678.9,
    "first_row_col": 1549.4,
    "doomed_row": 483.6
   },
   {
    "n": 100,
    "full_copy": 11603.3,
    "row_col_flags": 5955.9,
    "first_row_col": 5646.1,
    "doomed_row": 1699.9
   },
   {
    "n": 200,
    "full_copy": 57653.7,
    "row_col_flags": 20737.6,
    "first_row_col": 23943.9,
    "doomed_row": 6893.4
   },
   {
    "n": 300,
    "full_copy": 182684.3,
    "row_col_flags": 50434.6,
    "first_row_col": 50085.4,
    "doomed_row": 15112.9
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
     "First row and column as markers",
     "oznake-u-prvom-redu-i-koloni.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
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
     "clone",
     "clone.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "fill",
     "fill.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
