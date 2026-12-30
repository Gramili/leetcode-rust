// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "copy_to_vec": "use leetcode_types::ListNode;\nuse std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    // Vrednosti svih čvorova, redom.\n    values: Vec<i32>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(head: Option<Box<ListNode>>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(head, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(head: Option<Box<ListNode>>, seed: u64) -> Self {\n        let mut values = Vec::new();\n        let mut rest = head;\n        while let Some(node) = rest {\n            values.push(node.val);\n            // Čvor se ovde raspada, pa lista ne ostaje u memoriji.\n            rest = node.next;\n        }\n        Self {\n            values,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn get_random(&self) -> i32 {\n        let k = self.below(self.values.len());\n        self.values[k]\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "count_then_walk": "use leetcode_types::ListNode;\nuse std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    head: Option<Box<ListNode>>,\n    // Broj čvorova.\n    len: usize,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(head: Option<Box<ListNode>>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(head, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(head: Option<Box<ListNode>>, seed: u64) -> Self {\n        let mut len = 0;\n        let mut rest = &head;\n        while let Some(node) = rest {\n            len += 1;\n            rest = &node.next;\n        }\n        Self {\n            head,\n            len,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn get_random(&self) -> i32 {\n        let k = self.below(self.len);\n        let mut node = self.head.as_ref().expect(\"lista nije prazna\");\n        // Lista nema skok na k-ti čvor, pa se ide k koraka.\n        for _ in 0..k {\n            node = node.next.as_ref().expect(\"k je manji od len\");\n        }\n        node.val\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n",
  "reservoir": "use leetcode_types::ListNode;\nuse std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    head: Option<Box<ListNode>>,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(head: Option<Box<ListNode>>) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        Self::with_seed(head, RandomState::new().hash_one(0))\n    }\n\n    /// Isto seme daje iste izbore; za testove i animaciju.\n    pub fn with_seed(head: Option<Box<ListNode>>, seed: u64) -> Self {\n        Self {\n            head,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn get_random(&self) -> i32 {\n        let first = self.head.as_ref().expect(\"lista nije prazna\");\n        let mut kept = first.val;\n        // Koliko je čvorova viđeno, zajedno sa trenutnim.\n        let mut seen = 1;\n        let mut rest = &first.next;\n        while let Some(node) = rest {\n            seen += 1;\n            // Nula je jedna od seen mogućnosti, dakle šansa 1/seen.\n            if self.below(seen) == 0 {\n                kept = node.val;\n            }\n            rest = &node.next;\n        }\n        kept\n    }\n\n    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.\n    fn below(&self, n: usize) -> usize {\n        let n = n as u64;\n        loop {\n            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n            self.state.set(z);\n            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n            z ^= z >> 31;\n            // Gornja 64 bita proizvoda su već broj manji od n.\n            let wide = z as u128 * n as u128;\n            let low = wide as u64;\n            // Višak koji ne može ravno da se podeli na n baca se ponovo.\n            if low >= n || low >= n.wrapping_neg() % n {\n                return (wide >> 64) as usize;\n            }\n        }\n    }\n}\n"
 },
 "bench": {
  "draw": [
   {
    "n": 10,
    "copy_to_vec": 4.9,
    "count_then_walk": 16.4,
    "reservoir": 52.2
   },
   {
    "n": 100,
    "copy_to_vec": 5,
    "count_then_walk": 54.6,
    "reservoir": 379.3
   },
   {
    "n": 1000,
    "copy_to_vec": 5,
    "count_then_walk": 621.7,
    "reservoir": 3367
   },
   {
    "n": 10000,
    "copy_to_vec": 5.1,
    "count_then_walk": 9344.9,
    "reservoir": 33377.9
   }
  ],
  "scattered": [
   {
    "n": 10,
    "copy_to_vec": 5.1,
    "count_then_walk": 17.2,
    "reservoir": 52.4
   },
   {
    "n": 100,
    "copy_to_vec": 5.1,
    "count_then_walk": 56.4,
    "reservoir": 379.4
   },
   {
    "n": 1000,
    "copy_to_vec": 5,
    "count_then_walk": 658.7,
    "reservoir": 3379.9
   },
   {
    "n": 10000,
    "copy_to_vec": 5.1,
    "count_then_walk": 32426.2,
    "reservoir": 87699.4
   }
  ],
  "once": [
   {
    "n": 10,
    "copy_to_vec": 257.6,
    "count_then_walk": 22.5,
    "reservoir": 49.6
   },
   {
    "n": 100,
    "copy_to_vec": 1262.6,
    "count_then_walk": 256.8,
    "reservoir": 325.5
   },
   {
    "n": 1000,
    "copy_to_vec": 17947.9,
    "count_then_walk": 2592.7,
    "reservoir": 2870.4
   },
   {
    "n": 10000,
    "copy_to_vec": 173393.4,
    "count_then_walk": 28418.6,
    "reservoir": 28297.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Linked list",
     "povezana-lista.html"
    ],
    [
     "Math",
     "matematika.html"
    ],
    [
     "Random numbers",
     "slucajni-brojevi.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Reservoir sampling",
     "rezervoarsko-uzorkovanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Linked list",
     "povezana-lista.html"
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
     "as_mut and as_ref",
     "as-mut-i-as-ref.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ],
    [
     "wrapping_neg",
     "wrapping-neg.html"
    ]
   ]
  ]
 ]
};
