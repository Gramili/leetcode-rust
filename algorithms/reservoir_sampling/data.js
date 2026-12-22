// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "algorithm_l": "pub fn sample<T>(\n    stream: impl Iterator<Item = T>,\n    k: usize,\n    mut next: impl FnMut() -> u64,\n) -> Vec<T> {\n    let mut stream = stream.fuse();\n    let mut kept: Vec<T> = stream.by_ref().take(k).collect();\n    // Tok kraći od k je ceo u uzorku; za k = 0 nema šta da se bira.\n    if k == 0 || kept.len() < k {\n        return kept;\n    }\n    // Zamišljeni ključevi: svaki element ima slučajan broj iz (0, 1), a\n    // čuva se k najmanjih. Prag w je najveći među sačuvanima.\n    let mut w = largest_of(k, &mut next);\n    loop {\n        // Svaki sledeći ulazi sa šansom w, pa je broj promašaja pre\n        // prvog pogotka geometrijski: (1 - w)^s pada ispod bacanja.\n        let skip = (unit(&mut next).ln() / (-w).ln_1p()) as usize;\n        // Preskočeni se ne bacaju, a tok koji ume ih i ne čita.\n        let Some(x) = stream.nth(skip) else {\n            return kept;\n        };\n        // Izbačeni je nosio najveći ključ, a on je na slučajnom mestu.\n        kept[below(k as u64, &mut next) as usize] = x;\n        // Svih k ključeva je sada ispod starog praga, pa prag pada.\n        w *= largest_of(k, &mut next);\n    }\n}\n\n/// Najveći od k slučajnih brojeva iz (0, 1), iz samo jednog bacanja.\nfn largest_of(k: usize, next: &mut impl FnMut() -> u64) -> f64 {\n    unit(next).powf(1.0 / k as f64)\n}\n\n/// Razlomak iz (0, 1]. Nula je isključena, jer nema logaritam.\nfn unit(next: &mut impl FnMut() -> u64) -> f64 {\n    ((next() >> 11) + 1) as f64 / (1u64 << 53) as f64\n}\n\n/// Ceo broj od 0 do n - 1, svaki sa tačno istom šansom.\nfn below(n: u64, next: &mut impl FnMut() -> u64) -> u64 {\n    loop {\n        let wide = next() as u128 * n as u128;\n        let low = wide as u64;\n        if low >= n || low >= n.wrapping_neg() % n {\n            return (wide >> 64) as u64;\n        }\n    }\n}\n",
  "algorithm_r": "pub fn sample<T>(\n    stream: impl Iterator<Item = T>,\n    k: usize,\n    mut next: impl FnMut() -> u64,\n) -> Vec<T> {\n    // Kad se tok jednom završi, fuse garantuje da neće nastaviti.\n    let mut stream = stream.fuse();\n    // Prvih k ulazi bez bacanja.\n    let mut kept: Vec<T> = stream.by_ref().take(k).collect();\n    // Koliko ih je stiglo, zajedno sa trenutnim.\n    let mut seen = k as u64;\n    for x in stream {\n        seen += 1;\n        // Bacanje bira jedno od seen mesta, a samo k njih postoji.\n        let j = below(seen, &mut next);\n        if j < k as u64 {\n            // Šansa k / seen; stari sa tog mesta nestaje zauvek.\n            kept[j as usize] = x;\n        }\n    }\n    kept\n}\n\n/// Ceo broj od 0 do n - 1, svaki sa tačno istom šansom.\nfn below(n: u64, next: &mut impl FnMut() -> u64) -> u64 {\n    loop {\n        // Gornja 64 bita proizvoda su već broj manji od n.\n        let wide = next() as u128 * n as u128;\n        let low = wide as u64;\n        // Višak koji ne može ravno da se podeli na n baca se ponovo.\n        if low >= n || low >= n.wrapping_neg() % n {\n            return (wide >> 64) as u64;\n        }\n    }\n}\n",
  "save_all": "pub fn sample<T>(\n    stream: impl Iterator<Item = T>,\n    k: usize,\n    mut next: impl FnMut() -> u64,\n) -> Vec<T> {\n    // Dužina se sazna tek ovde, kad je ceo tok već u memoriji.\n    let mut all: Vec<T> = stream.collect();\n    let k = k.min(all.len());\n    for i in 0..k {\n        // Ravnopravno među onima koji još nisu izvučeni.\n        let rest = (all.len() - i) as u64;\n        let j = i + below(rest, &mut next) as usize;\n        // Izvučeni ide napred, pa ne može da bude izvučen dvaput.\n        all.swap(i, j);\n    }\n    all.truncate(k);\n    all\n}\n\n/// Ceo broj od 0 do n - 1, svaki sa tačno istom šansom.\nfn below(n: u64, next: &mut impl FnMut() -> u64) -> u64 {\n    loop {\n        // Gornja 64 bita proizvoda su već broj manji od n.\n        let wide = next() as u128 * n as u128;\n        let low = wide as u64;\n        // Višak koji ne može ravno da se podeli na n baca se ponovo.\n        if low >= n || low >= n.wrapping_neg() % n {\n            return (wide >> 64) as u64;\n        }\n    }\n}\n"
 },
 "bench": {
  "malo_k": [
   {
    "n": 100,
    "save_all": 71.1,
    "algorithm_r": 450.3,
    "algorithm_l": 1884.7
   },
   {
    "n": 1000,
    "save_all": 212.7,
    "algorithm_r": 3013.3,
    "algorithm_l": 3578
   },
   {
    "n": 10000,
    "save_all": 2982.7,
    "algorithm_r": 26897.8,
    "algorithm_l": 5302.5
   },
   {
    "n": 100000,
    "save_all": 48955.5,
    "algorithm_r": 265320.6,
    "algorithm_l": 6999.8
   },
   {
    "n": 1000000,
    "save_all": 1215502,
    "algorithm_r": 2649422,
    "algorithm_l": 9030.2
   }
  ],
  "desetina": [
   {
    "n": 100,
    "save_all": 70.6,
    "algorithm_r": 449.1,
    "algorithm_l": 1879.9
   },
   {
    "n": 1000,
    "save_all": 510.6,
    "algorithm_r": 4321.1,
    "algorithm_l": 17783.7
   },
   {
    "n": 10000,
    "save_all": 6540.6,
    "algorithm_r": 42080.9,
    "algorithm_l": 176029.6
   },
   {
    "n": 100000,
    "save_all": 98609.4,
    "algorithm_r": 419295.7,
    "algorithm_l": 1763729.2
   },
   {
    "n": 1000000,
    "save_all": 2264370.8,
    "algorithm_r": 4196977,
    "algorithm_l": 17866134
   }
  ],
  "pola": [
   {
    "n": 100,
    "save_all": 210.9,
    "algorithm_r": 330.1,
    "algorithm_l": 2875.1
   },
   {
    "n": 1000,
    "save_all": 1822.2,
    "algorithm_r": 2982.9,
    "algorithm_l": 27372.8
   },
   {
    "n": 10000,
    "save_all": 20164.9,
    "algorithm_r": 29478.9,
    "algorithm_l": 271649.7
   },
   {
    "n": 100000,
    "save_all": 289875.2,
    "algorithm_r": 304514.9,
    "algorithm_l": 2742620.8
   },
   {
    "n": 1000000,
    "save_all": 4569177.5,
    "algorithm_r": 3282484.8,
    "algorithm_l": 32223334
   }
  ],
  "skup": [
   {
    "n": 100,
    "save_all": 1548.2,
    "algorithm_r": 13589.5,
    "algorithm_l": 12162.1
   },
   {
    "n": 1000,
    "save_all": 1690.1,
    "algorithm_r": 148071.6,
    "algorithm_l": 24129.3
   },
   {
    "n": 10000,
    "save_all": 4617.8,
    "algorithm_r": 1488594.2,
    "algorithm_l": 35985.9
   },
   {
    "n": 100000,
    "save_all": 54753.4,
    "algorithm_r": 16101052,
    "algorithm_l": 51149.4
   },
   {
    "n": 1000000,
    "save_all": 1245252.9,
    "algorithm_r": 158235928,
    "algorithm_l": 67119.7
   }
  ],
  "redovi": [
   {
    "n": 100,
    "save_all": 2665,
    "algorithm_r": 2544.6,
    "algorithm_l": 4484.3
   },
   {
    "n": 1000,
    "save_all": 25001.1,
    "algorithm_r": 23020.9,
    "algorithm_l": 24104.7
   },
   {
    "n": 10000,
    "save_all": 264222.9,
    "algorithm_r": 242704.1,
    "algorithm_l": 213616.6
   },
   {
    "n": 100000,
    "save_all": 2615637.8,
    "algorithm_r": 2406281.5,
    "algorithm_l": 2017074.9
   },
   {
    "n": 1000000,
    "save_all": 27525410,
    "algorithm_r": 25851606,
    "algorithm_l": 22444914
   }
  ]
 },
 "concepts": []
};
