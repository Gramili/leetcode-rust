// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "last_pivot": "pub fn sort<T: Ord + Copy>(v: &mut [T]) {\n    // Prazan deo ili jedan element: nema šta da se deli.\n    if v.len() <= 1 {\n        return;\n    }\n    let border = partition(v);\n    // Pivot je na konačnom mestu, pa ga oba poziva izostavljaju.\n    sort(&mut v[..border]);\n    sort(&mut v[border + 1..]);\n}\n\n/// Deli oko poslednjeg elementa i vraća njegovo konačno mesto.\nfn partition<T: Ord + Copy>(v: &mut [T]) -> usize {\n    let last = v.len() - 1;\n    let pivot = v[last];\n    // Sve levo od granice je manje od pivota.\n    let mut border = 0;\n    for i in 0..last {\n        if v[i] < pivot {\n            // Manji ide levo, na prvo mesto posle ostalih manjih.\n            v.swap(border, i);\n            border += 1;\n        }\n    }\n    // Na granici je prvi koji nije manji; on menja mesto sa pivotom.\n    v.swap(border, last);\n    border\n}\n",
  "median_pivot": "pub fn sort<T: Ord + Copy>(mut v: &mut [T]) {\n    while v.len() > 1 {\n        let last = v.len() - 1;\n        // Podela očekuje pivot na kraju, pa ga tamo premeštamo.\n        v.swap(median_of_three(v), last);\n        let border = partition(v);\n\n        let (left, rest) = v.split_at_mut(border);\n        // Prvi u ostatku je pivot, i on je već na svom mestu.\n        let right = &mut rest[1..];\n        // Kraći deo ide u rekurziju, a duži ostaje za sledeći krug\n        // petlje. Tako je dubina najviše log n, i kad su podele loše.\n        if left.len() < right.len() {\n            sort(left);\n            v = right;\n        } else {\n            sort(right);\n            v = left;\n        }\n    }\n}\n\n/// Mesto srednjeg po veličini među prvim, srednjim i poslednjim.\nfn median_of_three<T: Ord>(v: &[T]) -> usize {\n    let (a, b, c) = (0, v.len() / 2, v.len() - 1);\n    let (low, high) = if v[b] < v[a] { (b, a) } else { (a, b) };\n    // Treći je ili ispod oba, ili između njih, ili iznad oba.\n    if v[c] < v[low] {\n        low\n    } else if v[c] < v[high] {\n        c\n    } else {\n        high\n    }\n}\n\n/// Ista podela na dva dela kao u prvom rešenju.\nfn partition<T: Ord + Copy>(v: &mut [T]) -> usize {\n    let last = v.len() - 1;\n    let pivot = v[last];\n    let mut border = 0;\n    for i in 0..last {\n        if v[i] < pivot {\n            v.swap(border, i);\n            border += 1;\n        }\n    }\n    v.swap(border, last);\n    border\n}\n",
  "three_way": "use std::cmp::Ordering;\n\npub fn sort<T: Ord + Copy>(v: &mut [T]) {\n    let mut seed = 5;\n    sort_part(v, &mut seed);\n}\n\nfn sort_part<T: Ord + Copy>(mut v: &mut [T], seed: &mut u32) {\n    while v.len() > 1 {\n        // Nasumično mesto: nijedan raspored ulaza nije unapred loš.\n        *seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);\n        let pick = (u64::from(*seed) * v.len() as u64) >> 32;\n        let pivot = v[pick as usize];\n\n        // [0, less) manji, [less, i) jednaki, [more, kraj) veći;\n        // [i, more) još nije pregledano.\n        let (mut less, mut i, mut more) = (0, 0, v.len());\n        while i < more {\n            match v[i].cmp(&pivot) {\n                Ordering::Less => {\n                    v.swap(less, i);\n                    less += 1;\n                    i += 1;\n                }\n                Ordering::Equal => i += 1,\n                Ordering::Greater => {\n                    // Broj koji dođe sa kraja nije pregledan: i ostaje.\n                    more -= 1;\n                    v.swap(i, more);\n                }\n            }\n        }\n\n        // Cela sredina je na konačnim mestima i više se ne dira.\n        let (left, rest) = v.split_at_mut(less);\n        let right = &mut rest[more - less..];\n        // Kraći deo u rekurziju, duži u sledeći krug: dubina do log n.\n        if left.len() < right.len() {\n            sort_part(left, seed);\n            v = right;\n        } else {\n            sort_part(right, seed);\n            v = left;\n        }\n    }\n}\n"
 },
 "bench": {
  "slucajan": [
   {
    "n": 10,
    "last_pivot": 142.3,
    "median_pivot": 159.5,
    "three_way": 233.9,
    "std": 85.2
   },
   {
    "n": 30,
    "last_pivot": 630.3,
    "median_pivot": 700.4,
    "three_way": 1095.3,
    "std": 207
   },
   {
    "n": 100,
    "last_pivot": 2778.6,
    "median_pivot": 3081.9,
    "three_way": 4654.1,
    "std": 976.5
   },
   {
    "n": 1000,
    "last_pivot": 41596.3,
    "median_pivot": 44083.8,
    "three_way": 66263.9,
    "std": 13796.2
   },
   {
    "n": 10000,
    "last_pivot": 547418.7,
    "median_pivot": 575690,
    "three_way": 873976.3,
    "std": 179918.7
   },
   {
    "n": 100000,
    "last_pivot": 6890163.2,
    "median_pivot": 7159528.2,
    "three_way": 10513212.7,
    "std": 2152483.2
   }
  ],
  "sortiran": [
   {
    "n": 10,
    "last_pivot": 103.3,
    "median_pivot": 66.6,
    "three_way": 80.8,
    "std": 8.5
   },
   {
    "n": 30,
    "last_pivot": 822.2,
    "median_pivot": 225.1,
    "three_way": 350.4,
    "std": 27.8
   },
   {
    "n": 100,
    "last_pivot": 8820.2,
    "median_pivot": 1063.7,
    "three_way": 1438.8,
    "std": 78.8
   },
   {
    "n": 1000,
    "last_pivot": 801694.6,
    "median_pivot": 13927.3,
    "three_way": 30828,
    "std": 675
   },
   {
    "n": 10000,
    "last_pivot": 80470635.6,
    "median_pivot": 192427.2,
    "three_way": 505054.3,
    "std": 5749.8
   },
   {
    "n": 100000,
    "last_pivot": 7665157732.8,
    "median_pivot": 3623854.5,
    "three_way": 6327087.3,
    "std": 129018.4
   }
  ],
  "obrnut": [
   {
    "n": 10,
    "last_pivot": 81.8,
    "median_pivot": 60.2,
    "three_way": 83,
    "std": 46.9
   },
   {
    "n": 30,
    "last_pivot": 662.5,
    "median_pivot": 244.3,
    "three_way": 370.2,
    "std": 34.6
   },
   {
    "n": 100,
    "last_pivot": 7020.1,
    "median_pivot": 1580.5,
    "three_way": 1527.9,
    "std": 97.9
   },
   {
    "n": 1000,
    "last_pivot": 637842.4,
    "median_pivot": 20896,
    "three_way": 33468.2,
    "std": 4758.6
   },
   {
    "n": 10000,
    "last_pivot": 64508678.3,
    "median_pivot": 313248.7,
    "three_way": 500996.9,
    "std": 164838.8
   },
   {
    "n": 100000,
    "last_pivot": 6334112376.3,
    "median_pivot": 4271986.3,
    "three_way": 5839567.3,
    "std": 2164139.1
   }
  ],
  "planina": [
   {
    "n": 10,
    "last_pivot": 46.2,
    "median_pivot": 58,
    "three_way": 73.9,
    "std": 24.2
   },
   {
    "n": 30,
    "last_pivot": 268.3,
    "median_pivot": 264.2,
    "three_way": 316.8,
    "std": 169.8
   },
   {
    "n": 100,
    "last_pivot": 1587.1,
    "median_pivot": 2030.3,
    "three_way": 1432.7,
    "std": 842.9
   },
   {
    "n": 1000,
    "last_pivot": 133161.4,
    "median_pivot": 102795.9,
    "three_way": 37668.4,
    "std": 12383.7
   },
   {
    "n": 10000,
    "last_pivot": 9505291.7,
    "median_pivot": 6732832.7,
    "three_way": 537461.3,
    "std": 180360.6
   },
   {
    "n": 100000,
    "last_pivot": 698350232.4,
    "median_pivot": 1297305494.4,
    "three_way": 6350129.4,
    "std": 2466182.9
   }
  ],
  "malo": [
   {
    "n": 10,
    "last_pivot": 134.8,
    "median_pivot": 162.5,
    "three_way": 209.1,
    "std": 82.4
   },
   {
    "n": 30,
    "last_pivot": 552.2,
    "median_pivot": 648.5,
    "three_way": 587.2,
    "std": 199.6
   },
   {
    "n": 100,
    "last_pivot": 2317.2,
    "median_pivot": 2587.7,
    "three_way": 1644.5,
    "std": 869.8
   },
   {
    "n": 1000,
    "last_pivot": 80359.2,
    "median_pivot": 82920.5,
    "three_way": 14820.9,
    "std": 4896.5
   },
   {
    "n": 10000,
    "last_pivot": 6160268,
    "median_pivot": 6141517,
    "three_way": 148534.9,
    "std": 44796.7
   },
   {
    "n": 100000,
    "last_pivot": 602349101.1,
    "median_pivot": 600597637.1,
    "three_way": 1511499.7,
    "std": 527492.6
   }
  ],
  "jednaki": [
   {
    "n": 10,
    "last_pivot": 79,
    "median_pivot": 94.8,
    "three_way": 17.3,
    "std": 8.1
   },
   {
    "n": 30,
    "last_pivot": 554.4,
    "median_pivot": 644.2,
    "three_way": 35.2,
    "std": 27.5
   },
   {
    "n": 100,
    "last_pivot": 5564.9,
    "median_pivot": 5837.9,
    "three_way": 113.7,
    "std": 76.4
   },
   {
    "n": 1000,
    "last_pivot": 481374.9,
    "median_pivot": 485167.1,
    "three_way": 962.9,
    "std": 650.5
   },
   {
    "n": 10000,
    "last_pivot": 47801591.8,
    "median_pivot": 47881207.3,
    "three_way": 9233.1,
    "std": 6111.5
   },
   {
    "n": 100000,
    "last_pivot": 4806192794.6,
    "median_pivot": 4802575954.6,
    "three_way": 144951.8,
    "std": 119949.8
   }
  ]
 },
 "concepts": []
};
