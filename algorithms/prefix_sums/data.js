// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "per_query": "pub fn range_sums(nums: &[i64], queries: &[(usize, usize)]) -> Vec<i64> {\n    let mut out = Vec::with_capacity(queries.len());\n    for &(l, r) in queries {\n        // Svaki upit kreće od nule, iako je deo njegovog raspona možda\n        // već sabran u nekom ranijem upitu.\n        let mut sum = 0;\n        // l..=r uključuje i r, baš kako je raspon zadat.\n        for &x in &nums[l..=r] {\n            sum += x;\n        }\n        out.push(sum);\n    }\n    out\n}\n",
  "prefix": "pub fn range_sums(nums: &[i64], queries: &[(usize, usize)]) -> Vec<i64> {\n    // p[i] je zbir prvih i elemenata. Vrednosti ima jedna više nego\n    // elemenata, jer postoji i zbir „pre prvog“, a to je nula.\n    let mut p = vec![0; nums.len() + 1];\n    // Poslednji zbir držimo i u promenljivoj. Čitanje nazad iz niza bi\n    // u svakom koraku čekalo da se prethodni upis završi.\n    let mut sum = 0;\n    for (slot, &x) in p[1..].iter_mut().zip(nums) {\n        sum += x;\n        *slot = sum;\n    }\n    // Od zbira do kraja raspona oduzmemo sve što je pre njegovog početka.\n    queries.iter().map(|&(l, r)| p[r + 1] - p[l]).collect()\n}\n"
 },
 "bench": {
  "n_upita": [
   {
    "n": 10,
    "per_query": 80.4,
    "prefix": 74.8
   },
   {
    "n": 100,
    "per_query": 1618,
    "prefix": 255.1
   },
   {
    "n": 1000,
    "per_query": 108151.6,
    "prefix": 1974.5
   },
   {
    "n": 10000,
    "per_query": 10791908,
    "prefix": 48582.1
   }
  ],
  "jedan_upit": [
   {
    "n": 10,
    "per_query": 33.3,
    "prefix": 64.5
   },
   {
    "n": 100,
    "per_query": 52.6,
    "prefix": 125.5
   },
   {
    "n": 1000,
    "per_query": 201.3,
    "prefix": 648.6
   },
   {
    "n": 10000,
    "per_query": 1883.3,
    "prefix": 7737.7
   }
  ]
 },
 "concepts": []
};
