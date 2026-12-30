// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "flat_copy": "use leetcode_types::NestedInteger;\n\npub struct NestedIterator {\n    // Svi brojevi redom kojim su zapisani. Spiskova više nema.\n    values: Vec<i32>,\n    // Mesto prvog koji još nije vraćen.\n    next: usize,\n}\n\nimpl NestedIterator {\n    pub fn new(nested_list: Vec<NestedInteger>) -> Self {\n        /// Dopiše sve brojeve iz jednog spiska, ma koliko duboko bili.\n        fn collect(items: Vec<NestedInteger>, values: &mut Vec<i32>) {\n            for item in items {\n                match item {\n                    NestedInteger::Int(number) => values.push(number),\n                    // Unutrašnji spisak dopisuje u isti niz, pa red ostaje.\n                    NestedInteger::List(inner) => collect(inner, values),\n                }\n            }\n        }\n        let mut values = Vec::new();\n        collect(nested_list, &mut values);\n        NestedIterator { values, next: 0 }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let value = self.values[self.next];\n        self.next += 1;\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.next < self.values.len()\n    }\n}\n",
  "item_stack": "use leetcode_types::NestedInteger;\n\npub struct NestedIterator {\n    // Sve što još nije vraćeno; sledeća stavka je na vrhu, dakle na kraju.\n    stack: Vec<NestedInteger>,\n}\n\nimpl NestedIterator {\n    pub fn new(nested_list: Vec<NestedInteger>) -> Self {\n        let mut stack = nested_list;\n        // Na vrhu mora da bude prva stavka, a ne poslednja.\n        stack.reverse();\n        NestedIterator { stack }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        // Ko nije pitao has_next, i dalje može da zatekne spisak na vrhu.\n        self.open_top();\n        match self.stack.pop() {\n            Some(NestedInteger::Int(number)) => number,\n            _ => panic!(\"next samo kad ima još\"),\n        }\n    }\n\n    pub fn has_next(&mut self) -> bool {\n        self.open_top();\n        // Posle otvaranja je na vrhu broj, ili je stek prazan.\n        !self.stack.is_empty()\n    }\n\n    /// Dok je na vrhu spisak, zameni ga njegovim stavkama.\n    fn open_top(&mut self) {\n        // Petlja, a ne jedan if: u spisku prvi može opet da bude spisak.\n        while let Some(NestedInteger::List(_)) = self.stack.last() {\n            if let Some(NestedInteger::List(inner)) = self.stack.pop() {\n                // Prazan spisak ne doda ništa, i tako nestane.\n                self.stack.extend(inner.into_iter().rev());\n            }\n        }\n    }\n}\n",
  "open_lists": "use leetcode_types::NestedInteger;\nuse std::mem::replace;\nuse std::vec::IntoIter;\n\npub struct NestedIterator {\n    // Najdublji otvoren spisak. Iterator pamti dokle je pročitan.\n    current: IntoIter<NestedInteger>,\n    // Spiskovi oko njega, od spoljnog ka unutra; čekaju nastavak.\n    outer: Vec<IntoIter<NestedInteger>>,\n    // Broj koji je has_next već našao, a next ga još nije vratio.\n    waiting: Option<i32>,\n}\n\nimpl NestedIterator {\n    pub fn new(nested_list: Vec<NestedInteger>) -> Self {\n        // Otvoren je samo spoljni spisak, i nijedna stavka nije pročitana.\n        NestedIterator {\n            current: nested_list.into_iter(),\n            outer: Vec::new(),\n            waiting: None,\n        }\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        // take isprazni polje; ako je bilo prazno, broj se traži sada.\n        let found = self.waiting.take().or_else(|| self.find());\n        found.expect(\"next samo kad ima još\")\n    }\n\n    pub fn has_next(&mut self) -> bool {\n        // Traži samo ako broj već ne čeka od prošlog pitanja.\n        if self.waiting.is_none() {\n            self.waiting = self.find();\n        }\n        self.waiting.is_some()\n    }\n\n    /// Čita dalje do prvog broja. None znači da ih više nema.\n    fn find(&mut self) -> Option<i32> {\n        loop {\n            match self.current.next() {\n                Some(NestedInteger::Int(number)) => return Some(number),\n                Some(NestedInteger::List(inner)) => {\n                    // Unutrašnji postaje tekući, a dosadašnji ide na stek.\n                    let around = replace(&mut self.current, inner.into_iter());\n                    self.outer.push(around);\n                }\n                // Kraj spiska: nastavlja se onaj oko njega, ako ga ima.\n                None => self.current = self.outer.pop()?,\n            }\n        }\n    }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "flat_copy": 426.9,
    "item_stack": 418.8,
    "open_lists": 357.4,
    "nested": 408.3,
    "release": 186.6
   },
   {
    "n": 100,
    "flat_copy": 3461.9,
    "item_stack": 4665.1,
    "open_lists": 3421.8,
    "nested": 5321.8,
    "release": 2174.4
   },
   {
    "n": 1000,
    "flat_copy": 35648.4,
    "item_stack": 44102.9,
    "open_lists": 33012.4,
    "nested": 64747.4,
    "release": 18810.7
   },
   {
    "n": 10000,
    "flat_copy": 358449.7,
    "item_stack": 415037.1,
    "open_lists": 376156,
    "nested": 759312,
    "release": 189789
   }
  ],
  "flat": [
   {
    "n": 10,
    "flat_copy": 245.5,
    "item_stack": 252.8,
    "open_lists": 174,
    "nested": 208.1,
    "release": 64.9
   },
   {
    "n": 100,
    "flat_copy": 893.2,
    "item_stack": 1654.1,
    "open_lists": 1023.5,
    "nested": 1191.9,
    "release": 170.1
   },
   {
    "n": 1000,
    "flat_copy": 6219.6,
    "item_stack": 14779.1,
    "open_lists": 9926.5,
    "nested": 11870.9,
    "release": 1573.1
   },
   {
    "n": 10000,
    "flat_copy": 62453.1,
    "item_stack": 150412.8,
    "open_lists": 100521.8,
    "nested": 117139.8,
    "release": 15843.2
   }
  ],
  "deep": [
   {
    "n": 10,
    "flat_copy": 505.2,
    "item_stack": 456.5,
    "open_lists": 575.9,
    "nested": 764.3,
    "release": 219.1
   },
   {
    "n": 100,
    "flat_copy": 4330.7,
    "item_stack": 3569.9,
    "open_lists": 3556.8,
    "nested": 17734.6,
    "release": 4396.6
   },
   {
    "n": 1000,
    "flat_copy": 42778.2,
    "item_stack": 44600.8,
    "open_lists": 33512.4,
    "nested": 183002.4,
    "release": 29218.1
   },
   {
    "n": 10000,
    "flat_copy": 708916.9,
    "item_stack": 438027.7,
    "open_lists": 336823.3,
    "nested": 1775543.4,
    "release": 287805.2
   }
  ],
  "first": [
   {
    "n": 10,
    "flat_copy": 398,
    "item_stack": 357.7,
    "open_lists": 305.2,
    "nested": 373.2,
    "release": 205
   },
   {
    "n": 100,
    "flat_copy": 3408.7,
    "item_stack": 3065.5,
    "open_lists": 2249.2,
    "nested": 2161.4,
    "release": 2130.5
   },
   {
    "n": 1000,
    "flat_copy": 32700.7,
    "item_stack": 26895.1,
    "open_lists": 20403.2,
    "nested": 20829.8,
    "release": 19097.9
   },
   {
    "n": 10000,
    "flat_copy": 333025.3,
    "item_stack": 256367.8,
    "open_lists": 195215.4,
    "nested": 190438.5,
    "release": 188871.8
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
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Stack",
     "stek.html"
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
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Lazy evaluation",
     "lenjo-izracunavanje.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Stack",
     "stek.html"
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
     "enum",
     "enum.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "into_iter",
     "into-iter.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
