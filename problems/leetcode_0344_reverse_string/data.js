// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "recursion": "/// Drugog niza nema, ali svaki započet poziv čeka na stack-u.\npub fn reverse_string(s: &mut Vec<char>) {\n    fn reverse(part: &mut [char]) {\n        // Obrazac se poklapa samo kad deo ima bar dva znaka. Prazan deo\n        // i srednji znak ovde ne prođu, i tu se spuštanje završava.\n        if let [first, middle @ .., last] = part {\n            std::mem::swap(first, last);\n            // Ostaje isti zadatak, samo za dva znaka kraći.\n            reverse(middle);\n        }\n    }\n\n    reverse(s);\n}\n",
  "second_array": "/// Vreme O(n), ali i O(n) dodatne memorije, a zadatak je zabranjuje.\npub fn reverse_string(s: &mut Vec<char>) {\n    // Drugi niz nastaje čitanjem prvog od kraja ka početku.\n    let reversed: Vec<char> = s.iter().rev().copied().collect();\n    // Zadatak gleda u dati niz, pa rezultat mora da se vrati u njega.\n    s.copy_from_slice(&reversed);\n}\n",
  "two_pointers": "/// Vreme O(n), dodatna memorija O(1).\npub fn reverse_string(s: &mut Vec<char>) {\n    // Deo koji još nije obrnut. Na početku je to ceo niz.\n    let mut rest = s.as_mut_slice();\n    // first i last su dva pokazivača. Kad u delu ostane jedan znak ili\n    // nijedan, obrazac se ne poklapa, i petlja staje.\n    while let [first, middle @ .., last] = rest {\n        std::mem::swap(first, last);\n        // Oba kraja su na svom mestu, pa se više ne gledaju.\n        rest = middle;\n    }\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 10,
    "second_array": 29.1,
    "recursion": 9.3,
    "two_pointers": 9.3,
    "indexes": 9.8,
    "by_fours": 6.8,
    "library": 9.7
   },
   {
    "n": 100,
    "second_array": 52.7,
    "recursion": 50.6,
    "two_pointers": 49.5,
    "indexes": 73,
    "by_fours": 28,
    "library": 27.7
   },
   {
    "n": 1000,
    "second_array": 397.2,
    "recursion": 433.9,
    "two_pointers": 432.6,
    "indexes": 654,
    "by_fours": 218.3,
    "library": 224.5
   },
   {
    "n": 10000,
    "second_array": 4312.3,
    "recursion": 4122.7,
    "two_pointers": 4175.4,
    "indexes": 6541.6,
    "by_fours": 2102.3,
    "library": 2088.7
   },
   {
    "n": 100000,
    "second_array": 58096.4,
    "recursion": 41199.2,
    "two_pointers": 41188.3,
    "indexes": 63986.3,
    "by_fours": 21123,
    "library": 21081.1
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
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Auxiliary array",
     "pomocni-niz.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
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
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
