// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "digit_tree": "/// Obilazak u dubinu; stablo se ne pravi, nego se deca računaju.\npub fn lexical_order(n: i32) -> Vec<i32> {\n    /// Upiše braću od `first` do iste desetice sa devetkom, i sve ispod njih.\n    fn visit(first: i32, n: i32, order: &mut Vec<i32>) {\n        // na prvom nivou su to 1 do 9, a niže x0 do x9\n        let last = (first / 10 * 10 + 9).min(n);\n        for x in first..=last {\n            order.push(x);\n            // ako je prvo dete veće od n, opseg je prazan i poziv se vraća\n            visit(x * 10, n, order);\n        }\n    }\n    let mut order = Vec::with_capacity(n as usize);\n    visit(1, n, &mut order);\n    order\n}\n",
  "next_number": "/// Naniže množenjem sa 10, u stranu uvećanjem, naviše deljenjem.\npub fn lexical_order(n: i32) -> Vec<i32> {\n    let mut order = Vec::with_capacity(n as usize);\n    // x · 10 ≤ n je isto što i x ≤ n / 10, a ne može da se prelije\n    let last_parent = n / 10;\n    let mut x = 1;\n    while order.len() < n as usize {\n        if x <= last_parent {\n            // ima nastavak: prvi je onaj sa dopisanom nulom\n            order.push(x);\n            x *= 10;\n        } else {\n            // ni braća posle x nemaju nastavke, pa su svi redom, do\n            // devetke ili do samog n\n            let last = (x / 10 * 10 + 9).min(n);\n            order.extend(x..=last);\n            x = last;\n            // iza devetke i iza n nema brata: skida se poslednja cifra\n            while x % 10 == 9 || x == n {\n                x /= 10;\n            }\n            x += 1;\n        }\n    }\n    order\n}\n",
  "sort_texts": "/// Poređenje tekstova je baš redosled koji se traži.\npub fn lexical_order(n: i32) -> Vec<i32> {\n    let mut texts: Vec<String> = (1..=n).map(|x| x.to_string()).collect();\n    // dva jednaka teksta ne postoje, pa stabilno uređivanje ne treba\n    texts.sort_unstable();\n    // nazad u brojeve; tekst je nastao od broja, pa greške ne može biti\n    texts.iter().map(|text| text.parse().unwrap()).collect()\n}\n"
 },
 "bench": {
  "numbers": [
   {
    "n": 10,
    "sort_texts": 412.4,
    "digit_tree": 68.5,
    "next_number": 37.5,
    "one_by_one": 49.9,
    "number_key": 139.3,
    "tree_runs": 39.8
   },
   {
    "n": 100,
    "sort_texts": 7591.8,
    "digit_tree": 443.6,
    "next_number": 118.8,
    "one_by_one": 275.6,
    "number_key": 5599.6,
    "tree_runs": 113.8
   },
   {
    "n": 1000,
    "sort_texts": 93148.4,
    "digit_tree": 4186.8,
    "next_number": 936.4,
    "one_by_one": 2590.4,
    "number_key": 85625.5,
    "tree_runs": 932.5
   },
   {
    "n": 10000,
    "sort_texts": 1179962.6,
    "digit_tree": 42102.4,
    "next_number": 9008.8,
    "one_by_one": 25435.7,
    "number_key": 1024163.2,
    "tree_runs": 8668.9
   },
   {
    "n": 50000,
    "sort_texts": 6877002,
    "digit_tree": 210702.9,
    "next_number": 44593.6,
    "one_by_one": 127212.9,
    "number_key": 5356003,
    "tree_runs": 42924.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Tree traversal",
     "obilazak-stabla.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "String",
     "string.html"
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
     "extend",
     "extend.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
