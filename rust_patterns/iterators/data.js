// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "indices": "/// Najveći porast između dva susedna merenja, petljom po indeksu.\npub fn max_jump(v: &[i64]) -> Option<i64> {\n    let mut best = None;\n    // Parova je za jedan manje nego merenja.\n    for i in 0..v.len() - 1 {\n        let jump = v[i + 1] - v[i];\n        if best.is_none_or(|b| jump > b) {\n            best = Some(jump);\n        }\n    }\n    best\n}\n",
  "stream": "/// Isto, ali za merenja koja tek stižu: fajl, mreža, senzor.\npub fn max_jump(readings: impl IntoIterator<Item = i64>) -> Option<i64> {\n    let mut readings = readings.into_iter();\n    // Prvo merenje nema prethodno. Ako ga nema ni samog, kraj.\n    let mut previous = readings.next()?;\n    let mut best = None;\n    for value in readings {\n        // None je manji od svakog Some, pa prvi par uvek pobedi.\n        best = best.max(Some(value - previous));\n        previous = value;\n    }\n    best\n}\n",
  "windows": "/// Najveći porast između dva susedna merenja, kao lanac iteratora.\npub fn max_jump(v: &[i64]) -> Option<i64> {\n    // Svaki prozor je par suseda. Kraći niz nema nijedan prozor.\n    v.windows(2)\n        .map(|pair| pair[1] - pair[0])\n        // Bez ijedne vrednosti najveća ne postoji, pa je None.\n        .max()\n}\n"
 },
 "bench": {
  "niz": [
   {
    "n": 10,
    "indices": 17.6,
    "windows": 18.7,
    "stream": 12.3
   },
   {
    "n": 100,
    "indices": 170.5,
    "windows": 132.7,
    "stream": 102.4
   },
   {
    "n": 1000,
    "indices": 1671.9,
    "windows": 1274.2,
    "stream": 1013.1
   },
   {
    "n": 10000,
    "indices": 16681.4,
    "windows": 12714.3,
    "stream": 9954.6
   },
   {
    "n": 100000,
    "indices": 168103.1,
    "windows": 130130.9,
    "stream": 101005.8
   },
   {
    "n": 1000000,
    "indices": 1679077.5,
    "windows": 1298434.9,
    "stream": 1009855.9
   }
  ]
 },
 "concepts": []
};
