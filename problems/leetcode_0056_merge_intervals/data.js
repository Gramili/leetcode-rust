// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "absorb": "pub fn merge(intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // Ovde se nikad ne nalaze dva intervala koji se dodiruju.\n    let mut merged: Vec<Vec<i32>> = Vec::new();\n\n    for mut current in intervals {\n        merged.retain(|other| {\n            // Ceo levo ili ceo desno: nemaju ništa zajedničko, pa ostaje.\n            if other[1] < current[0] || other[0] > current[1] {\n                return true;\n            }\n            // Dodiruju se: current se proširi na oba, a other izlazi.\n            current[0] = current[0].min(other[0]);\n            current[1] = current[1].max(other[1]);\n            false\n        });\n        merged.push(current);\n    }\n\n    // Redosled do sada zavisi od ulaza; uredi ga s leva nadesno.\n    merged.sort_unstable();\n    merged\n}\n",
  "events": "pub fn merge(intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // Od svakog intervala nastaju dva događaja: -1 je početak, a 1 kraj.\n    let mut events: Vec<(i32, i32)> = intervals\n        .iter()\n        .flat_map(|it| [(it[0], -1), (it[1], 1)])\n        .collect();\n\n    // Na istom mestu -1 dolazi pre 1. Zato se interval koji tu počinje\n    // otvori pre nego što se drugi zatvori, i dodir ih spaja.\n    events.sort_unstable();\n\n    let mut merged = Vec::new();\n    let mut open = 0;\n    let mut start = 0;\n    for (at, kind) in events {\n        // Do sada ništa nije bilo otvoreno, pa ovde počinje nova celina.\n        if open == 0 {\n            start = at;\n        }\n        // Početak dodaje jedan otvoren, a kraj ga oduzima.\n        open -= kind;\n        // Zatvoren je i poslednji, dakle celina se ovde završava.\n        if open == 0 {\n            merged.push(vec![start, at]);\n        }\n    }\n    merged\n}\n",
  "reach_table": "pub fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    let Some(last) = intervals.iter().map(|it| it[0]).max() else {\n        return Vec::new();\n    };\n\n    // -1 znači da na tom mestu ne počinje nijedan interval.\n    let mut reach = vec![-1; last as usize + 1];\n    for it in &intervals {\n        // Od više njih sa istim početkom važan je samo najduži.\n        let far = &mut reach[it[0] as usize];\n        *far = it[1].max(*far);\n    }\n\n    // Tabela se čita redom, pa počeci sami dolaze po veličini. Spojeni se\n    // upisuju preko ulaza; prvih count je gotovo.\n    let mut count = 0;\n    for (start, end) in (0..).zip(reach) {\n        if end < 0 {\n            continue;\n        }\n        match intervals[..count].last_mut() {\n            // Počinje pre kraja poslednjeg, ili baš na njemu: produži ga.\n            Some(group) if start <= group[1] => group[1] = group[1].max(end),\n            // Između je rupa, ili je ovo prvi: počinje nova celina.\n            _ => {\n                intervals[count].copy_from_slice(&[start, end]);\n                count += 1;\n            }\n        }\n    }\n    intervals.truncate(count);\n    intervals\n}\n",
  "sort_merge": "pub fn merge(mut intervals: Vec<Vec<i32>>) -> Vec<Vec<i32>> {\n    // Svaki interval je poseban Vec negde u memoriji. Parovi stoje jedan\n    // do drugog, pa ih sortiranje čita i premešta mnogo brže.\n    let mut pairs: Vec<_> = intervals.iter().map(|it| (it[0], it[1])).collect();\n    pairs.sort_unstable_by_key(|&(start, _)| start);\n\n    // Spojeni se upisuju preko ulaza; prvih count je gotovo.\n    let mut count = 0;\n    for (start, end) in pairs {\n        match intervals[..count].last_mut() {\n            // Počinje pre kraja poslednjeg, ili baš na njemu: produži ga.\n            // Bez max bi kraći interval unutar dužeg pokvario kraj.\n            Some(group) if start <= group[1] => group[1] = group[1].max(end),\n            // Između je rupa, ili je ovo prvi: počinje nova celina.\n            _ => {\n                intervals[count].copy_from_slice(&[start, end]);\n                count += 1;\n            }\n        }\n    }\n\n    // Ostatak su stari podaci koji više nisu potrebni.\n    intervals.truncate(count);\n    intervals\n}\n"
 },
 "bench": {
  "apart": [
   {
    "n": 10,
    "absorb": 361.6,
    "events": 573.3,
    "reach_table": 6669,
    "sort_merge": 122
   },
   {
    "n": 30,
    "absorb": 2314.5,
    "events": 1870.1,
    "reach_table": 6874.6,
    "sort_merge": 439.6
   },
   {
    "n": 100,
    "absorb": 16408.4,
    "events": 8537.8,
    "reach_table": 8667.3,
    "sort_merge": 2010.6
   },
   {
    "n": 300,
    "absorb": 110142,
    "events": 25051.8,
    "reach_table": 12514.6,
    "sort_merge": 7109.8
   },
   {
    "n": 1000,
    "absorb": 1146879.2,
    "events": 84660.9,
    "reach_table": 24578.4,
    "sort_merge": 25807.7
   },
   {
    "n": 3000,
    "absorb": 10845871.2,
    "events": 266533.7,
    "reach_table": 55536.1,
    "sort_merge": 80394.6
   },
   {
    "n": 10000,
    "absorb": 122838669,
    "events": 905797.2,
    "reach_table": 145352.5,
    "sort_merge": 302786.4
   }
  ],
  "overlap": [
   {
    "n": 10,
    "absorb": 259.3,
    "events": 482,
    "reach_table": 7198.8,
    "sort_merge": 237.2
   },
   {
    "n": 30,
    "absorb": 1025.8,
    "events": 1598.2,
    "reach_table": 8453,
    "sort_merge": 788.2
   },
   {
    "n": 100,
    "absorb": 6359.1,
    "events": 6932.5,
    "reach_table": 11369.2,
    "sort_merge": 3077.4
   },
   {
    "n": 300,
    "absorb": 38583.2,
    "events": 21897.4,
    "reach_table": 18780.4,
    "sort_merge": 12405.1
   },
   {
    "n": 1000,
    "absorb": 270534.5,
    "events": 77848.3,
    "reach_table": 41987.1,
    "sort_merge": 42903.7
   },
   {
    "n": 3000,
    "absorb": 2177584.7,
    "events": 210139.7,
    "reach_table": 86769.8,
    "sort_merge": 111719
   },
   {
    "n": 10000,
    "absorb": 14930394,
    "events": 750189.6,
    "reach_table": 241038.5,
    "sort_merge": 373708.2
   }
  ],
  "sorted": [
   {
    "n": 10,
    "absorb": 277.8,
    "events": 440.7,
    "reach_table": 6633.6,
    "sort_merge": 108.2
   },
   {
    "n": 30,
    "absorb": 857.8,
    "events": 1780,
    "reach_table": 6864.3,
    "sort_merge": 249.3
   },
   {
    "n": 100,
    "absorb": 5228.4,
    "events": 8228.3,
    "reach_table": 8780.3,
    "sort_merge": 855.4
   },
   {
    "n": 300,
    "absorb": 33808.6,
    "events": 23951.5,
    "reach_table": 12645.7,
    "sort_merge": 3134
   },
   {
    "n": 1000,
    "absorb": 374248.9,
    "events": 80421.8,
    "reach_table": 24483.4,
    "sort_merge": 10952.7
   },
   {
    "n": 3000,
    "absorb": 3666987.1,
    "events": 256185.3,
    "reach_table": 54614.9,
    "sort_merge": 32250.1
   },
   {
    "n": 10000,
    "absorb": 48361154.5,
    "events": 882776.9,
    "reach_table": 141098.7,
    "sort_merge": 128979.7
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
     "Intervals",
     "intervali.html"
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Sweep line",
     "pokretna-linija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "flat_map",
     "flat-map.html"
    ],
    [
     "last_mut",
     "last-mut.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "retain",
     "retain.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
