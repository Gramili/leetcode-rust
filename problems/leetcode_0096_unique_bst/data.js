// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "formula": "pub fn num_trees(n: i32) -> i32 {\n    // Broj stabala bez ijednog čvora. Računa se u u64, jer proizvod pre\n    // deljenja za n = 19 iznosi oko 35 milijardi i ne staje u i32.\n    let mut trees: u64 = 1;\n\n    for k in 1..=n as u64 {\n        // C(k) = C(k - 1) · 2(2k - 1) / (k + 1). Prvo se množi, pa deli:\n        // ceo proizvod je uvek deljiv sa k + 1, a delovi ne moraju.\n        trees = trees * (4 * k - 2) / (k + 1);\n    }\n\n    // Najveći dozvoljen odgovor, za n = 19, je 1 767 263 190 i staje u i32.\n    trees as i32\n}\n",
  "paths": "pub fn num_trees(n: i32) -> i32 {\n    let n = n as usize;\n\n    // ways[gaps]: na koliko načina obilazak može da izgleda kad je do sada\n    // video nodes čvorova i gaps praznih mesta. Pre prvog čvora je jedan.\n    let mut ways = vec![0; n + 1];\n    ways[0] = 1;\n\n    for nodes in 1..=n {\n        // Poslednje viđeno je ili čvor (stari broj, sa jednim čvorom\n        // manje) ili prazno mesto (levi sused, već izračunat).\n        for gaps in 1..nodes {\n            ways[gaps] += ways[gaps - 1];\n        }\n        // Praznih ne sme biti više od čvorova, jer bi obilazak već bio\n        // gotov. Zato na dijagonalu vodi samo jedan smer.\n        ways[nodes] = ways[nodes - 1];\n    }\n    ways[n]\n}\n",
  "recursive": "pub fn num_trees(n: i32) -> i32 {\n    /// Broj stabala sa nodes čvorova. Koji su brojevi u njima, nije bitno.\n    fn count(nodes: i32) -> i32 {\n        // Nula brojeva daje jedno stablo, prazno. Jedan broj takođe jedno.\n        if nodes <= 1 {\n            return 1;\n        }\n\n        // Ako levo od korena stoji smaller brojeva, desno su svi ostali,\n        // bez korena. Svako levo ide sa svakim desnim, pa se množi.\n        // Različiti koreni daju različita stabla, pa se sabira.\n        (0..nodes)\n            .map(|smaller| count(smaller) * count(nodes - 1 - smaller))\n            .sum()\n    }\n\n    count(n)\n}\n",
  "table": "pub fn num_trees(n: i32) -> i32 {\n    let n = n as usize;\n\n    // trees[k] je broj stabala sa k čvorova. Prazno stablo je jedno.\n    let mut trees = vec![0; n + 1];\n    trees[0] = 1;\n\n    // Od manjih ka većim: zbir za count čita samo veličine ispod count.\n    for count in 1..=n {\n        // Jedan čvor je koren, a ostalih count - 1 se deli na dve strane.\n        trees[count] = (0..count)\n            .map(|smaller| trees[smaller] * trees[count - 1 - smaller])\n            .sum();\n    }\n    trees[n]\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "recursive": 4.8,
    "table": 36.2,
    "paths": 36.1,
    "formula": 9
   },
   {
    "n": 2,
    "recursive": 9.5,
    "table": 39.8,
    "paths": 39.1,
    "formula": 9.7
   },
   {
    "n": 4,
    "recursive": 55.3,
    "table": 49.8,
    "paths": 46.4,
    "formula": 17.8
   },
   {
    "n": 7,
    "recursive": 910.7,
    "table": 65.9,
    "paths": 59.8,
    "formula": 30.2
   },
   {
    "n": 10,
    "recursive": 13076.8,
    "table": 89.6,
    "paths": 81.6,
    "formula": 50.1
   },
   {
    "n": 13,
    "recursive": 474307.5,
    "table": 114.5,
    "paths": 105.4,
    "formula": 66.2
   },
   {
    "n": 16,
    "recursive": null,
    "table": 150.8,
    "paths": 162.7,
    "formula": 108.6
   },
   {
    "n": 19,
    "recursive": null,
    "table": 203.6,
    "paths": 190.1,
    "formula": 113.1
   }
  ],
  "same": [
   {
    "n": 1,
    "recursive": 4.9,
    "table": 36.2,
    "paths": 35.6,
    "formula": 7.5
   },
   {
    "n": 2,
    "recursive": 14.2,
    "table": 40.7,
    "paths": 38.7,
    "formula": 11.3
   },
   {
    "n": 4,
    "recursive": 110.7,
    "table": 51.1,
    "paths": 48.5,
    "formula": 20.9
   },
   {
    "n": 7,
    "recursive": 3000.9,
    "table": 73.1,
    "paths": 65.8,
    "formula": 40.1
   },
   {
    "n": 10,
    "recursive": 86211.4,
    "table": 104,
    "paths": 97,
    "formula": 65.2
   },
   {
    "n": 13,
    "recursive": 2210686.8,
    "table": 143.5,
    "paths": 141.3,
    "formula": 90.8
   },
   {
    "n": 16,
    "recursive": null,
    "table": 190.3,
    "paths": 194.9,
    "formula": 117
   },
   {
    "n": 19,
    "recursive": null,
    "table": 247,
    "paths": 267.3,
    "formula": 159.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search tree",
     "binarno-stablo-pretrage.html"
    ],
    [
     "Binomial coefficients",
     "binomni-koeficijenti.html"
    ],
    [
     "Catalan numbers",
     "katalanovi-brojevi.html"
    ],
    [
     "Grid traversal",
     "kretanje-po-mrezi.html"
    ],
    [
     "Math",
     "matematika.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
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
     "sum and product",
     "sum-i-product.html"
    ]
   ]
  ]
 ]
};
