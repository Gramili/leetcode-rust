// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "halves": "/// Predmet: težina i vrednost.\npub type Item = (usize, u64);\n/// Najveća vrednost i redni brojevi uzetih predmeta, rastući.\npub type Packing = (u64, Vec<usize>);\n\npub fn pack(items: &[Item], capacity: usize) -> Packing {\n    /// Izbor iz jedne polovine: težina, vrednost, bit za svaki uzet.\n    type Choice = (usize, u64, u64);\n\n    /// Izbori koji staju i imaju smisla, od najlakšeg ka najtežem.\n    fn choices(half: &[Item], capacity: usize) -> Vec<Choice> {\n        let mut list: Vec<Choice> = vec![(0, 0, 0)];\n        for (i, &(w, v)) in half.iter().enumerate() {\n            // Svaki dosadašnji izbor, još jednom, sa ovim predmetom.\n            // Poredi se sa ostatkom mesta, pa zbir ne može da prelije.\n            for k in 0..list.len() {\n                let (weight, value, bits) = list[k];\n                if w <= capacity - weight {\n                    list.push((weight + w, value + v, bits | 1 << i));\n                }\n            }\n            // Lakši prvo, a od jednako teških vredniji prvo.\n            list.sort_by(|a, b| a.0.cmp(&b.0).then(b.1.cmp(&a.1)));\n            // Teži izbor koji ne vredi više od lakšeg nikome ne treba.\n            let mut most = None;\n            list.retain(|choice| {\n                let better = Some(choice.1) > most;\n                if better {\n                    most = Some(choice.1);\n                }\n                better\n            });\n        }\n        list\n    }\n\n    // U jednom u64 ima mesta za 64 predmeta po polovini.\n    assert!(items.len() <= 128, \"podela na pola je za malo predmeta\");\n    let (first, second) = items.split_at(items.len() / 2);\n    let left = choices(first, capacity);\n    let right = choices(second, capacity);\n    let mut best = (0, 0, 0);\n    // Levi je sve teži, pa desni partner može samo da bude sve lakši.\n    let mut r = right.len() - 1;\n    for &(weight, value, bits) in &left {\n        // Najteži desni koji staje je i najvredniji koji staje.\n        // Desni sa rednim brojem 0 ima težinu 0, pa petlja uvek stane.\n        while right[r].0 > capacity - weight {\n            r -= 1;\n        }\n        if value + right[r].1 > best.0 {\n            best = (value + right[r].1, bits, right[r].2);\n        }\n    }\n    let taken = (0..items.len())\n        .filter(|&i| match i.checked_sub(first.len()) {\n            None => best.1 >> i & 1 == 1,\n            Some(k) => best.2 >> k & 1 == 1,\n        })\n        .collect();\n    (best.0, taken)\n}\n",
  "one_row": "/// Predmet: težina i vrednost.\npub type Item = (usize, u64);\n/// Najveća vrednost i redni brojevi uzetih predmeta, rastući.\npub type Packing = (u64, Vec<usize>);\n\npub fn pack(items: &[Item], capacity: usize) -> Packing {\n    // Mesto preko zbira svih težina ničemu ne služi, a tražilo bi kolone.\n    let total = items\n        .iter()\n        .fold(0, |sum: usize, x| sum.saturating_add(x.0));\n    let capacity = capacity.min(total);\n    // best[room]: najviše što staje u room mesta, od dosadašnjih predmeta.\n    let mut best = vec![0; capacity + 1];\n    // Za svaki predmet po jedan bit za svaku nosivost: uzet ili ne.\n    let words = capacity / 64 + 1;\n    let mut bits = vec![0_u64; items.len() * words];\n    for (&(w, v), taken) in items.iter().zip(bits.chunks_exact_mut(words)) {\n        // Naniže: best[room - w] tada još ne zna za ovaj predmet.\n        for room in (w..=capacity).rev() {\n            let with = best[room - w] + v;\n            if with > best[room] {\n                best[room] = with;\n                taken[room / 64] |= 1 << (room % 64);\n            }\n        }\n    }\n    // Put unazad: bit kaže da li je predmet uzet baš za toliko mesta.\n    let mut taken = Vec::new();\n    let mut room = capacity;\n    for i in (0..items.len()).rev() {\n        if bits[i * words + room / 64] >> (room % 64) & 1 == 1 {\n            taken.push(i);\n            room -= items[i].0;\n        }\n    }\n    taken.reverse();\n    (best[capacity], taken)\n}\n",
  "subsets": "/// Predmet: težina i vrednost.\npub type Item = (usize, u64);\n/// Najveća vrednost i redni brojevi uzetih predmeta, rastući.\npub type Packing = (u64, Vec<usize>);\n\npub fn pack(items: &[Item], capacity: usize) -> Packing {\n    /// Odluke donete do sada i najbolji ranac koji smo videli.\n    struct Search<'a> {\n        items: &'a [Item],\n        taken: Vec<usize>,\n        best: Packing,\n    }\n\n    impl Search<'_> {\n        /// Odluči o predmetu `i` i svima posle njega.\n        /// `room` je preostalo mesto, `value` ono što je već u rancu.\n        fn decide(&mut self, i: usize, room: usize, value: u64) {\n            let Some(&(w, v)) = self.items.get(i) else {\n                // Odlučeno je o svima: ovo je jedan ceo podskup.\n                if value > self.best.0 {\n                    self.best = (value, self.taken.clone());\n                }\n                return;\n            };\n            // Prva mogućnost: uzmi ga, ali samo ako staje.\n            if w <= room {\n                self.taken.push(i);\n                self.decide(i + 1, room - w, value + v);\n                // Vrati kako je bilo, pa probaj bez njega.\n                self.taken.pop();\n            }\n            // Druga mogućnost: preskoči ga. Mesto ostaje isto.\n            self.decide(i + 1, room, value);\n        }\n    }\n\n    let mut search = Search {\n        items,\n        taken: Vec::new(),\n        // Prazan ranac uvek staje i vredi nula.\n        best: (0, Vec::new()),\n    };\n    search.decide(0, capacity, 0);\n    search.best\n}\n",
  "table": "/// Predmet: težina i vrednost.\npub type Item = (usize, u64);\n/// Najveća vrednost i redni brojevi uzetih predmeta, rastući.\npub type Packing = (u64, Vec<usize>);\n\npub fn pack(items: &[Item], capacity: usize) -> Packing {\n    // Mesto preko zbira svih težina ničemu ne služi, a tražilo bi kolone.\n    let total = items\n        .iter()\n        .fold(0, |sum: usize, x| sum.saturating_add(x.0));\n    let capacity = capacity.min(total);\n    // rows[i][room]: najviše što vredi izbor iz prvih i predmeta,\n    // kad ima room mesta. Bez predmeta je to nula, koliko god mesta bilo.\n    let mut rows = vec![vec![0; capacity + 1]];\n    for (i, &(w, v)) in items.iter().enumerate() {\n        let above = &rows[i];\n        // Predmet preskočen: vredi isto što i bez njega.\n        let mut row = above.clone();\n        // Uzet staje samo tamo gde ima bar w mesta.\n        for room in w..=capacity {\n            // Ostatak mesta popunjavaju raniji predmeti, dakle red iznad.\n            let with = above[room - w] + v;\n            if with > row[room] {\n                row[room] = with;\n            }\n        }\n        rows.push(row);\n    }\n    // Put unazad: vrednost se promenila samo ako je predmet uzet.\n    let mut taken = Vec::new();\n    let mut room = capacity;\n    for i in (0..items.len()).rev() {\n        if rows[i + 1][room] != rows[i][room] {\n            taken.push(i);\n            room -= items[i].0;\n        }\n    }\n    taken.reverse();\n    (rows[items.len()][capacity], taken)\n}\n"
 },
 "bench": {
  "mala": [
   {
    "n": 5,
    "subsets": 240.8,
    "subsets_bytes": 88,
    "table": 7267.6,
    "table_bytes": 48272,
    "one_row": 8159,
    "one_row_bytes": 8680,
    "halves": 373.2,
    "halves_bytes": 384
   },
   {
    "n": 10,
    "subsets": 4216,
    "subsets_bytes": 184,
    "table": 17226.1,
    "table_bytes": 88568,
    "one_row": 20200.1,
    "one_row_bytes": 9384,
    "halves": 1106.7,
    "halves_bytes": 1536
   },
   {
    "n": 15,
    "subsets": 133135,
    "subsets_bytes": 280,
    "table": 27516,
    "table_bytes": 128704,
    "one_row": 32594.4,
    "one_row_bytes": 10120,
    "halves": 2830.7,
    "halves_bytes": 3072
   },
   {
    "n": 20,
    "subsets": 3372112.9,
    "subsets_bytes": 344,
    "table": 52180.1,
    "table_bytes": 169128,
    "one_row": 44403.2,
    "one_row_bytes": 10760,
    "halves": 6104.3,
    "halves_bytes": 3840
   },
   {
    "n": 25,
    "subsets": 108022007.9,
    "subsets_bytes": 368,
    "table": 83538.6,
    "table_bytes": 209168,
    "one_row": 57438.9,
    "one_row_bytes": 11400,
    "halves": 13368.6,
    "halves_bytes": 6144
   },
   {
    "n": 30,
    "subsets": null,
    "table": 108498,
    "table_bytes": 249400,
    "one_row": 70305.5,
    "one_row_bytes": 12232,
    "halves": 20834.6,
    "halves_bytes": 7680
   },
   {
    "n": 40,
    "subsets": null,
    "table": 165331.3,
    "table_bytes": 330248,
    "one_row": 96427,
    "one_row_bytes": 13512,
    "halves": 46088.4,
    "halves_bytes": 21504
   },
   {
    "n": 100,
    "subsets": null,
    "table": 486916.2,
    "table_bytes": 812648,
    "one_row": 252097.2,
    "one_row_bytes": 21576,
    "halves": 497978.9,
    "halves_bytes": 67440
   },
   {
    "n": 300,
    "subsets": null,
    "table": 1498764.4,
    "table_bytes": 2425768,
    "one_row": 744292.8,
    "one_row_bytes": 49480,
    "halves": null
   },
   {
    "n": 1000,
    "subsets": null,
    "table": 5116121.6,
    "table_bytes": 8046728,
    "one_row": 2394958.9,
    "one_row_bytes": 142152,
    "halves": null
   }
  ],
  "velika": [
   {
    "n": 5,
    "subsets": 217.9,
    "subsets_bytes": 80,
    "table": 24124724.6,
    "table_bytes": 48000272,
    "one_row": 7842679.5,
    "one_row_bytes": 8625080,
    "halves": 351.3,
    "halves_bytes": 384
   },
   {
    "n": 10,
    "subsets": 4426.7,
    "subsets_bytes": 120,
    "table": 51855737.4,
    "table_bytes": 88000568,
    "one_row": 20545682.1,
    "one_row_bytes": 9250184,
    "halves": 973.3,
    "halves_bytes": 1344
   },
   {
    "n": 15,
    "subsets": 126366.7,
    "subsets_bytes": 304,
    "table": 78823492.1,
    "table_bytes": 128000704,
    "one_row": 33132430.9,
    "one_row_bytes": 9875320,
    "halves": 2932.8,
    "halves_bytes": 1920
   },
   {
    "n": 20,
    "subsets": 3645152.9,
    "subsets_bytes": 336,
    "table": 110229714.1,
    "table_bytes": 168001128,
    "one_row": 46197787.2,
    "one_row_bytes": 10500360,
    "halves": 6978.1,
    "halves_bytes": 3840
   },
   {
    "n": 25,
    "subsets": 84424306.1,
    "subsets_bytes": 376,
    "table": null,
    "one_row": 57811205.6,
    "one_row_bytes": 11125400,
    "halves": 12742.2,
    "halves_bytes": 6144
   },
   {
    "n": 30,
    "subsets": null,
    "table": null,
    "one_row": 65841417.4,
    "one_row_bytes": 11750632,
    "halves": 22311.7,
    "halves_bytes": 7680
   },
   {
    "n": 40,
    "subsets": null,
    "table": null,
    "one_row": 81529665.9,
    "one_row_bytes": 13000712,
    "halves": 41854.4,
    "halves_bytes": 17136
   },
   {
    "n": 100,
    "subsets": null,
    "table": null,
    "one_row": 213591842.5,
    "one_row_bytes": 20501576,
    "halves": 562727.4,
    "halves_bytes": 99360
   }
  ],
  "ista": [
   {
    "n": 5,
    "subsets": 212.7,
    "subsets_bytes": 48,
    "table": 1205646,
    "table_bytes": 4800272,
    "one_row": 665092.2,
    "one_row_bytes": 862560,
    "halves": 319,
    "halves_bytes": 224
   },
   {
    "n": 10,
    "subsets": 3735,
    "subsets_bytes": 192,
    "table": 2631883.9,
    "table_bytes": 8800568,
    "one_row": 1764253.1,
    "one_row_bytes": 925144,
    "halves": 1611.2,
    "halves_bytes": 1920
   },
   {
    "n": 15,
    "subsets": 140936.1,
    "subsets_bytes": 256,
    "table": 4346691.8,
    "table_bytes": 12800608,
    "one_row": 3231878.4,
    "one_row_bytes": 987664,
    "halves": 10495.3,
    "halves_bytes": 15120
   },
   {
    "n": 20,
    "subsets": 4210053.9,
    "subsets_bytes": 336,
    "table": 6947331.9,
    "table_bytes": 16801128,
    "one_row": 4988362.1,
    "one_row_bytes": 1050280,
    "halves": 62629,
    "halves_bytes": 73728
   },
   {
    "n": 25,
    "subsets": 107537499.1,
    "subsets_bytes": 496,
    "table": 8212331.4,
    "table_bytes": 20801168,
    "one_row": 6095178.9,
    "one_row_bytes": 1112800,
    "halves": 351649,
    "halves_bytes": 487872
   },
   {
    "n": 30,
    "subsets": null,
    "table": 8428479.6,
    "table_bytes": 24801208,
    "one_row": 6122712.5,
    "one_row_bytes": 1175320,
    "halves": 1754196.4,
    "halves_bytes": 2270424
   },
   {
    "n": 40,
    "subsets": null,
    "table": 26020526.1,
    "table_bytes": 32802248,
    "one_row": 7994489.6,
    "one_row_bytes": 1300552,
    "halves": 14249946.4,
    "halves_bytes": 9337608
   },
   {
    "n": 100,
    "subsets": null,
    "table": 63231776.9,
    "table_bytes": 80804648,
    "one_row": 18967861.2,
    "one_row_bytes": 2051176,
    "halves": 106544003,
    "halves_bytes": 16904256
   }
  ],
  "nosivost": [
   {
    "n": 1000,
    "one_row": 60403.2,
    "one_row_bytes": 12040,
    "value": 46375.6,
    "value_bytes": 8008,
    "halves": 19798.1,
    "halves_bytes": 11328
   },
   {
    "n": 10000,
    "one_row": 583290.3,
    "one_row_bytes": 118072,
    "value": 463387.4,
    "value_bytes": 80008,
    "halves": 18148.4,
    "halves_bytes": 7680
   },
   {
    "n": 100000,
    "one_row": 5789550.9,
    "one_row_bytes": 1175512,
    "value": 4661992.2,
    "value_bytes": 800008,
    "halves": 17757.9,
    "halves_bytes": 7680
   },
   {
    "n": 1000000,
    "one_row": 59472413,
    "one_row_bytes": 11750440,
    "value": 48015353,
    "value_bytes": 8000008,
    "halves": 17794.7,
    "halves_bytes": 7680
   },
   {
    "n": 10000000,
    "one_row": 746498282.1,
    "one_row_bytes": 117500632,
    "value": 707714029.9,
    "value_bytes": 80000008,
    "halves": 21850.5,
    "halves_bytes": 5376
   }
  ],
  "ogromna": [
   {
    "n": 10,
    "subsets": 4207.5,
    "subsets_bytes": 160,
    "halves": 1037.9,
    "halves_bytes": 1344,
    "same": 1700.5,
    "same_bytes": 1920
   },
   {
    "n": 20,
    "subsets": 4424386.4,
    "subsets_bytes": 520,
    "halves": 6313.6,
    "halves_bytes": 3840,
    "same": 61779,
    "same_bytes": 71616
   },
   {
    "n": 30,
    "halves": 23749.1,
    "halves_bytes": 10752,
    "same": 2170334.1,
    "same_bytes": 2359296
   },
   {
    "n": 40,
    "halves": 45147.2,
    "halves_bytes": 15360,
    "same": 111280678.5,
    "same_bytes": 62914560
   }
  ]
 },
 "concepts": []
};
