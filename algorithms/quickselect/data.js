// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "intro": "/// Vrednost koja bi posle uređivanja bila na mestu `k`, od nule.\npub fn select<T: Ord + Copy>(mut v: &mut [T], mut k: usize) -> T {\n    assert!(k < v.len(), \"mesto {k} ne postoji\");\n    let mut bad = false;\n    while v.len() > 5 {\n        // Skup pivot se plaća samo kad je jeftin upravo omanuo.\n        let pivot = if bad {\n            median_of_medians(v)\n        } else {\n            median_of_three(v)\n        };\n        let before = v.len();\n        let less = partition(v, |x| *x < pivot);\n        if k < less {\n            v = &mut v[..less];\n        } else {\n            // Među ostalima prvo izdvoj sve jednake pivotu.\n            let same = partition(&mut v[less..], |x| *x <= pivot);\n            if k < less + same {\n                return pivot;\n            }\n            v = &mut v[less + same..];\n            k -= less + same;\n        }\n        // Loša podela: ostalo je više od devet desetina.\n        bad = v.len() * 10 > before * 9;\n    }\n    insert(v);\n    v[k]\n}\n\n/// Srednji po veličini među prvim, srednjim i poslednjim.\nfn median_of_three<T: Ord + Copy>(v: &[T]) -> T {\n    let (a, b, c) = (v[0], v[v.len() / 2], v[v.len() - 1]);\n    a.min(b).max(a.max(b).min(c))\n}\n\nfn median_of_medians<T: Ord + Copy>(v: &mut [T]) -> T {\n    let mut groups = 0;\n    for start in (0..v.len()).step_by(5) {\n        let end = (start + 5).min(v.len());\n        insert(&mut v[start..end]);\n        // Srednji iz grupe ide na početak niza, kod ostalih srednjih.\n        v.swap(groups, start + (end - start) / 2);\n        groups += 1;\n    }\n    // Isti postupak, na pet puta kraćem nizu.\n    select(&mut v[..groups], groups / 2)\n}\n\n/// Obično umetanje; ovde uređuje najviše pet članova.\nfn insert<T: Ord + Copy>(v: &mut [T]) {\n    for i in 1..v.len() {\n        let x = v[i];\n        let mut hole = i;\n        while hole > 0 && v[hole - 1] > x {\n            v[hole] = v[hole - 1];\n            hole -= 1;\n        }\n        v[hole] = x;\n    }\n}\n\n/// Članove za koje važi `first` dovede napred i vrati koliko ih je.\nfn partition<T: Copy>(v: &mut [T], first: impl Fn(&T) -> bool) -> usize {\n    let mut border = 0;\n    for i in 0..v.len() {\n        // Zamena ide uvek, a granica se pomeri samo kad treba.\n        // Bez grananja procesor nema šta da promaši.\n        let goes = first(&v[i]);\n        v.swap(border, i);\n        border += usize::from(goes);\n    }\n    border\n}\n",
  "last_pivot": "/// Vrednost koja bi posle uređivanja bila na mestu `k`, od nule.\npub fn select<T: Ord + Copy>(mut v: &mut [T], mut k: usize) -> T {\n    assert!(k < v.len(), \"mesto {k} ne postoji\");\n    loop {\n        let border = partition(v);\n        if k == border {\n            // Pivot je na konačnom mestu, a to je baš traženo.\n            return v[border];\n        }\n        if k < border {\n            v = &mut v[..border];\n        } else {\n            // Levi i pivot otpadaju, pa se i mesto pomera za njih.\n            v = &mut v[border + 1..];\n            k -= border + 1;\n        }\n    }\n}\n\n/// Deli oko poslednjeg člana i vraća njegovo konačno mesto.\nfn partition<T: Ord + Copy>(v: &mut [T]) -> usize {\n    let last = v.len() - 1;\n    let pivot = v[last];\n    let mut border = 0;\n    for i in 0..last {\n        if v[i] < pivot {\n            v.swap(border, i);\n            border += 1;\n        }\n    }\n    v.swap(border, last);\n    border\n}\n",
  "medians": "/// Vrednost koja bi posle uređivanja bila na mestu `k`, od nule.\npub fn select<T: Ord + Copy>(mut v: &mut [T], mut k: usize) -> T {\n    assert!(k < v.len(), \"mesto {k} ne postoji\");\n    while v.len() > 5 {\n        let pivot = median_of_medians(v);\n        let less = partition(v, |x| *x < pivot);\n        if k < less {\n            v = &mut v[..less];\n        } else {\n            // Među ostalima prvo izdvoj sve jednake pivotu.\n            let same = partition(&mut v[less..], |x| *x <= pivot);\n            if k < less + same {\n                return pivot;\n            }\n            v = &mut v[less + same..];\n            k -= less + same;\n        }\n    }\n    insert(v);\n    v[k]\n}\n\nfn median_of_medians<T: Ord + Copy>(v: &mut [T]) -> T {\n    let mut groups = 0;\n    for start in (0..v.len()).step_by(5) {\n        let end = (start + 5).min(v.len());\n        insert(&mut v[start..end]);\n        // Srednji iz grupe ide na početak niza, kod ostalih srednjih.\n        v.swap(groups, start + (end - start) / 2);\n        groups += 1;\n    }\n    // Isti postupak, na pet puta kraćem nizu.\n    select(&mut v[..groups], groups / 2)\n}\n\n/// Obično umetanje; ovde uređuje najviše pet članova.\nfn insert<T: Ord + Copy>(v: &mut [T]) {\n    for i in 1..v.len() {\n        let x = v[i];\n        let mut hole = i;\n        while hole > 0 && v[hole - 1] > x {\n            v[hole] = v[hole - 1];\n            hole -= 1;\n        }\n        v[hole] = x;\n    }\n}\n\n/// Članove za koje važi `first` dovede napred i vrati koliko ih je.\nfn partition<T: Copy>(v: &mut [T], first: impl Fn(&T) -> bool) -> usize {\n    let mut border = 0;\n    for i in 0..v.len() {\n        // Zamena ide uvek, a granica se pomeri samo kad treba.\n        // Bez grananja procesor nema šta da promaši.\n        let goes = first(&v[i]);\n        v.swap(border, i);\n        border += usize::from(goes);\n    }\n    border\n}\n",
  "random_pivot": "/// Vrednost koja bi posle uređivanja bila na mestu `k`, od nule.\npub fn select<T: Ord + Copy>(mut v: &mut [T], mut k: usize) -> T {\n    assert!(k < v.len(), \"mesto {k} ne postoji\");\n    let mut seed = 7u32;\n    loop {\n        // Nasumično mesto: nijedan raspored nije unapred loš.\n        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);\n        let pick = (u64::from(seed) * v.len() as u64) >> 32;\n        let pivot = v[pick as usize];\n\n        let less = partition(v, |x| *x < pivot);\n        if k < less {\n            v = &mut v[..less];\n        } else {\n            // Među ostalima prvo izdvoj sve jednake pivotu.\n            let same = partition(&mut v[less..], |x| *x <= pivot);\n            if k < less + same {\n                return pivot;\n            }\n            v = &mut v[less + same..];\n            k -= less + same;\n        }\n    }\n}\n\n/// Članove za koje važi `first` dovede napred i vrati koliko ih je.\nfn partition<T: Copy>(v: &mut [T], first: impl Fn(&T) -> bool) -> usize {\n    let mut border = 0;\n    for i in 0..v.len() {\n        // Zamena ide uvek, a granica se pomeri samo kad treba.\n        // Bez grananja procesor nema šta da promaši.\n        let goes = first(&v[i]);\n        v.swap(border, i);\n        border += usize::from(goes);\n    }\n    border\n}\n"
 },
 "bench": {
  "slucajan": [
   {
    "n": 10,
    "last_pivot": 82.3,
    "random_pivot": 65.4,
    "medians": 106.1,
    "intro": 52.8,
    "sorting": 77.5,
    "heap": 82.8,
    "std": 79.4
   },
   {
    "n": 100,
    "last_pivot": 901.1,
    "random_pivot": 492.2,
    "medians": 1707.5,
    "intro": 443.8,
    "sorting": 804.4,
    "heap": 801,
    "std": 295.3
   },
   {
    "n": 1000,
    "last_pivot": 8504.7,
    "random_pivot": 4966.4,
    "medians": 20207.5,
    "intro": 3965.1,
    "sorting": 11072.7,
    "heap": 10453.2,
    "std": 2095.2
   },
   {
    "n": 10000,
    "last_pivot": 107008.5,
    "random_pivot": 35004.3,
    "medians": 213179.4,
    "intro": 49972.8,
    "sorting": 140841.6,
    "heap": 148097.1,
    "std": 19561.2
   },
   {
    "n": 100000,
    "last_pivot": 932506,
    "random_pivot": 486451.8,
    "medians": 2190019.8,
    "intro": 686488.3,
    "sorting": 1788047.2,
    "heap": 2608963,
    "std": 245944.4
   }
  ],
  "sortiran": [
   {
    "n": 10,
    "last_pivot": 46,
    "random_pivot": 41.2,
    "medians": 88,
    "intro": 25,
    "sorting": 8.8,
    "heap": 32.2,
    "std": 11.6
   },
   {
    "n": 100,
    "last_pivot": 4413.2,
    "random_pivot": 664.8,
    "medians": 758.7,
    "intro": 172.7,
    "sorting": 66,
    "heap": 152.3,
    "std": 203.2
   },
   {
    "n": 1000,
    "last_pivot": 424120.9,
    "random_pivot": 7663.9,
    "medians": 8529.6,
    "intro": 1700,
    "sorting": 586,
    "heap": 1431.7,
    "std": 1866.7
   },
   {
    "n": 10000,
    "last_pivot": 39693927.3,
    "random_pivot": 75466.7,
    "medians": 112770.5,
    "intro": 16534.5,
    "sorting": 5103.3,
    "heap": 15162.4,
    "std": 17665.8
   },
   {
    "n": 100000,
    "last_pivot": 3887445783.6,
    "random_pivot": 791448.5,
    "medians": 1191263,
    "intro": 205205.3,
    "sorting": 105941.3,
    "heap": 261983.5,
    "std": 230207.3
   }
  ],
  "podmetnut": [
   {
    "n": 10,
    "last_pivot": 10,
    "random_pivot": 31.4,
    "medians": 87.3,
    "intro": 44.1,
    "sorting": 22.2,
    "heap": 45.4,
    "std": 24.5
   },
   {
    "n": 100,
    "last_pivot": 199.1,
    "random_pivot": 768.8,
    "medians": 478,
    "intro": 636.3,
    "sorting": 610.1,
    "heap": 439.9,
    "std": 208.1
   },
   {
    "n": 1000,
    "last_pivot": 3580.7,
    "random_pivot": 3450.4,
    "medians": 5462,
    "intro": 6139.9,
    "sorting": 9723.6,
    "heap": 6816.5,
    "std": 2055.3
   },
   {
    "n": 10000,
    "last_pivot": 151236.4,
    "random_pivot": 46287.6,
    "medians": 61282.6,
    "intro": 62757.9,
    "sorting": 149231.9,
    "heap": 134496.1,
    "std": 25477.3
   },
   {
    "n": 100000,
    "last_pivot": 13668380.9,
    "random_pivot": 597482.3,
    "medians": 781260.4,
    "intro": 699733.6,
    "sorting": 1870625.7,
    "heap": 1935889.2,
    "std": 260654.4
   }
  ],
  "jednaki": [
   {
    "n": 10,
    "last_pivot": 45.2,
    "random_pivot": 26,
    "medians": 42,
    "intro": 28.4,
    "sorting": 8.8,
    "heap": 30.8,
    "std": 11.5
   },
   {
    "n": 100,
    "last_pivot": 2810.6,
    "random_pivot": 222.4,
    "medians": 438.3,
    "intro": 225.5,
    "sorting": 65.3,
    "heap": 103.7,
    "std": 216.5
   },
   {
    "n": 1000,
    "last_pivot": 205802.2,
    "random_pivot": 2134.8,
    "medians": 4375.9,
    "intro": 2143.3,
    "sorting": 540.8,
    "heap": 759,
    "std": 1768.4
   },
   {
    "n": 10000,
    "last_pivot": 19957242.1,
    "random_pivot": 21934.8,
    "medians": 43828.4,
    "intro": 21849.5,
    "sorting": 5159.2,
    "heap": 7677,
    "std": 17177.7
   },
   {
    "n": 100000,
    "last_pivot": 2007769716.3,
    "random_pivot": 259935.5,
    "medians": 479449.7,
    "intro": 258933.3,
    "sorting": 102154.4,
    "heap": 138140.1,
    "std": 220808.9
   }
  ],
  "mali_k": [
   {
    "n": 10,
    "last_pivot": 80.8,
    "random_pivot": 61.8,
    "medians": 112.3,
    "intro": 49.9,
    "sorting": 76.2,
    "heap": 78.5,
    "std": 78.5
   },
   {
    "n": 100,
    "last_pivot": 606.5,
    "random_pivot": 306.7,
    "medians": 1699.5,
    "intro": 284.6,
    "sorting": 864.1,
    "heap": 247.2,
    "std": 252.7
   },
   {
    "n": 1000,
    "last_pivot": 5222.5,
    "random_pivot": 2387.7,
    "medians": 19288.7,
    "intro": 2590,
    "sorting": 11105.2,
    "heap": 723.4,
    "std": 1845.8
   },
   {
    "n": 10000,
    "last_pivot": 37759.2,
    "random_pivot": 30915.1,
    "medians": 204026.7,
    "intro": 19458.7,
    "sorting": 140435,
    "heap": 5378.4,
    "std": 16494.8
   },
   {
    "n": 100000,
    "last_pivot": 315206,
    "random_pivot": 273619.3,
    "medians": 2111956.8,
    "intro": 286602.2,
    "sorting": 1811738,
    "heap": 101732.8,
    "std": 242255.1
   }
  ]
 },
 "concepts": []
};
