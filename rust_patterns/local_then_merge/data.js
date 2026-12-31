// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "local": "use std::cmp::Reverse;\nuse std::collections::HashMap;\nuse std::thread;\n\n/// Najprodavaniji proizvod i broj komada; kod istog broja prvi po imenu.\npub fn best<'a>(sales: &[&'a str], parts: usize) -> Option<(&'a str, u32)> {\n    type Counts<'a> = HashMap<&'a str, u32>;\n    /// Drugu mapu presipa u prvu; isti proizvodi se saberu.\n    fn merge<'a>(mut all: Counts<'a>, mine: Counts<'a>) -> Counts<'a> {\n        for (name, n) in mine {\n            *all.entry(name).or_insert(0) += n;\n        }\n        all\n    }\n\n    let size = sales.len().div_ceil(parts.max(1)).max(1);\n    let counts = thread::scope(|scope| {\n        let mut handles = Vec::new();\n        for part in sales.chunks(size) {\n            handles.push(scope.spawn(move || {\n                // Mapa pripada samo ovoj niti, pa brava ne treba.\n                let mut mine = Counts::new();\n                for name in part {\n                    *mine.entry(*name).or_insert(0) += 1;\n                }\n                mine\n            }));\n        }\n        // Spaja jedna nit, ova koja je i podelila posao.\n        handles.into_iter().map(|h| h.join().unwrap()).reduce(merge)\n    });\n    // Tek iz svih brojeva zajedno sme da se bira prvi.\n    counts?\n        .into_iter()\n        .max_by_key(|&(name, n)| (n, Reverse(name)))\n}\n",
  "shared": "use std::cmp::Reverse;\nuse std::collections::HashMap;\nuse std::sync::Mutex;\nuse std::thread;\n\n/// Najprodavaniji proizvod i broj komada; kod istog broja prvi po imenu.\npub fn best<'a>(sales: &[&'a str], parts: usize) -> Option<(&'a str, u32)> {\n    let size = sales.len().div_ceil(parts.max(1)).max(1);\n    // Jedna mapa za sve niti, pa oko nje mora brava.\n    let counts = Mutex::new(HashMap::new());\n    thread::scope(|scope| {\n        for part in sales.chunks(size) {\n            let counts = &counts;\n            scope.spawn(move || {\n                for name in part {\n                    // Zaključa, doda jedan i otključa, za svaku prodaju.\n                    *counts.lock().unwrap().entry(*name).or_insert(0) += 1;\n                }\n            });\n        }\n    });\n    // Niti su gotove, pa mapa izlazi iz brave.\n    let counts = counts.into_inner().unwrap();\n    counts\n        .into_iter()\n        .max_by_key(|&(name, n)| (n, Reverse(name)))\n}\n",
  "winners": "use std::cmp::Reverse;\nuse std::collections::HashMap;\nuse std::thread;\n\n/// Najprodavaniji proizvod i broj komada. POGREŠNO: spaja odgovore\n/// delova, a proizvod koji je svuda drugi ni u jednom nije odgovor.\npub fn best<'a>(sales: &[&'a str], parts: usize) -> Option<(&'a str, u32)> {\n    let size = sales.len().div_ceil(parts.max(1)).max(1);\n    thread::scope(|scope| {\n        let mut handles = Vec::new();\n        for part in sales.chunks(size) {\n            handles.push(scope.spawn(move || {\n                let mut mine = HashMap::new();\n                for name in part {\n                    *mine.entry(*name).or_insert(0) += 1;\n                }\n                // Iz niti izlazi samo prvi, a ostali brojevi nestaju.\n                mine.into_iter().max_by_key(|&(name, n)| (n, Reverse(name)))\n            }));\n        }\n        // Najbolji među najboljima.\n        let firsts = handles.into_iter().filter_map(|h| h.join().unwrap());\n        firsts.max_by_key(|&(name, n): &(&str, u32)| (n, Reverse(name)))\n    })\n}\n"
 },
 "bench": {
  "malo": [
   {
    "n": 100,
    "shared": 106579.1,
    "winners": 124259.5,
    "local": 122088,
    "one": 4166.6
   },
   {
    "n": 1000,
    "shared": 121000.1,
    "winners": 126807.5,
    "local": 127180.7,
    "one": 36565.6
   },
   {
    "n": 10000,
    "shared": 1982739.9,
    "winners": 206559.6,
    "local": 207336.5,
    "one": 364300.3
   },
   {
    "n": 100000,
    "shared": 20863914,
    "winners": 1375019.6,
    "local": 1179543.6,
    "one": 3939604.8
   },
   {
    "n": 1000000,
    "shared": 196530933,
    "winners": 11196332,
    "local": 11098768,
    "one": 36541321
   }
  ],
  "razlicito": [
   {
    "n": 100,
    "shared": 109899.7,
    "winners": 129698.1,
    "local": 117169.3,
    "one": 8464.4
   },
   {
    "n": 1000,
    "shared": 348248.6,
    "winners": 162633.8,
    "local": 214875.8,
    "one": 117379.9
   },
   {
    "n": 10000,
    "shared": 4225590.5,
    "winners": 462728,
    "local": 1596100.1,
    "one": 1136842.1
   },
   {
    "n": 100000,
    "shared": 45116779,
    "winners": 3383608.2,
    "local": 15311876,
    "one": 12459978
   },
   {
    "n": 1000000,
    "shared": 694494049,
    "winners": 91541969,
    "local": 441857842,
    "one": 418475297
   }
  ],
  "posao": [
   {
    "n": 100,
    "work": 249.8,
    "shared": 2841544.2,
    "local": 1122791.6
   },
   {
    "n": 1000,
    "work": 2792.6,
    "shared": 8394857,
    "local": 8580905.5
   },
   {
    "n": 10000,
    "work": 28231.4,
    "shared": 71449554,
    "local": 71368053
   }
  ]
 },
 "concepts": []
};
