// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_tree": "pub struct PhoneDirectory {\n    // levels[0] su brojevi, a poslednji sprat je jedna jedina reč.\n    levels: Vec<Vec<u64>>,\n}\n\nimpl PhoneDirectory {\n    pub fn new(max_numbers: i32) -> Self {\n        let mut levels = Vec::new();\n        let mut count = max_numbers as usize;\n        loop {\n            let mut words = vec![u64::MAX; count.div_ceil(64)];\n            // U poslednjoj reči postoje samo bitovi do count.\n            let spare = count % 64;\n            if spare > 0 {\n                words[count / 64] = (1 << spare) - 1;\n            }\n            // Sledeći sprat ima po jedan bit za svaku reč ovog.\n            count = words.len();\n            levels.push(words);\n            if count == 1 {\n                return Self { levels };\n            }\n        }\n    }\n\n    pub fn get(&mut self) -> i32 {\n        // Od vrha naniže: najniži bit kaže u koju grupu se silazi.\n        let mut at = 0;\n        for words in self.levels.iter().rev() {\n            let word = words[at];\n            if word == 0 {\n                return -1;\n            }\n            at = at * 64 + word.trailing_zeros() as usize;\n        }\n        // Odozdo naviše: bit se gasi, a iznad samo ako je grupa prazna.\n        let mut i = at;\n        for words in &mut self.levels {\n            words[i / 64] &= !(1 << (i % 64));\n            if words[i / 64] != 0 {\n                break;\n            }\n            i /= 64;\n        }\n        at as i32\n    }\n\n    pub fn check(&self, number: i32) -> bool {\n        self.levels[0][number as usize / 64] >> (number % 64) & 1 == 1\n    }\n\n    pub fn release(&mut self, number: i32) {\n        let mut i = number as usize;\n        for words in &mut self.levels {\n            let before = words[i / 64];\n            // Paljenje upaljenog bita ne menja ništa.\n            words[i / 64] = before | 1 << (i % 64);\n            if before != 0 {\n                // Grupa je i pre imala slobodnih, pa vrh to već zna.\n                break;\n            }\n            i /= 64;\n        }\n    }\n}\n",
  "linked_slots": "// Kraj spiska. Isti broj zadatak traži kad slobodnih nema.\nconst END: i32 = -1;\n// Oznaka izdatog broja: nije ničije sledeće mesto.\nconst TAKEN: i32 = -2;\n\npub struct PhoneDirectory {\n    // Slobodan broj: sledeći slobodan ili END. Izdat broj: TAKEN.\n    next: Vec<i32>,\n    // Prvi slobodan broj, ili END kad ih nema.\n    head: i32,\n}\n\nimpl PhoneDirectory {\n    pub fn new(max_numbers: i32) -> Self {\n        // Na početku lanac ide redom: 0 -> 1 -> 2 -> ... -> kraj.\n        let mut next: Vec<i32> = (1..=max_numbers).collect();\n        if let Some(last) = next.last_mut() {\n            *last = END;\n        }\n        Self { next, head: 0 }\n    }\n\n    pub fn get(&mut self) -> i32 {\n        let number = self.head;\n        if number != END {\n            // Mesto kaže ko je sledeći, i odmah dobija oznaku izdatog.\n            let slot = &mut self.next[number as usize];\n            self.head = std::mem::replace(slot, TAKEN);\n        }\n        // Prazan spisak vraća END, a to je baš -1.\n        number\n    }\n\n    pub fn check(&self, number: i32) -> bool {\n        self.next[number as usize] != TAKEN\n    }\n\n    pub fn release(&mut self, number: i32) {\n        let slot = &mut self.next[number as usize];\n        // Slobodan broj je već u lancu; drugi upis bi napravio krug.\n        if *slot == TAKEN {\n            *slot = self.head;\n            self.head = number;\n        }\n    }\n}\n",
  "queue_and_flags": "use std::collections::VecDeque;\n\npub struct PhoneDirectory {\n    // Slobodni brojevi; izdaje se sa početka, a vraća na kraj.\n    waiting: VecDeque<i32>,\n    // Isti podatak po broju: za proveru i protiv dvostrukog vraćanja.\n    free: Vec<bool>,\n}\n\nimpl PhoneDirectory {\n    pub fn new(max_numbers: i32) -> Self {\n        Self {\n            waiting: (0..max_numbers).collect(),\n            free: vec![true; max_numbers as usize],\n        }\n    }\n\n    pub fn get(&mut self) -> i32 {\n        let Some(number) = self.waiting.pop_front() else {\n            return -1;\n        };\n        self.free[number as usize] = false;\n        number\n    }\n\n    pub fn check(&self, number: i32) -> bool {\n        self.free[number as usize]\n    }\n\n    pub fn release(&mut self, number: i32) {\n        let free = &mut self.free[number as usize];\n        // Bez ove provere bi isti broj bio u redu dvaput.\n        if !*free {\n            *free = true;\n            self.waiting.push_back(number);\n        }\n    }\n}\n",
  "scan_flags": "pub struct PhoneDirectory {\n    // free[i]: da li je broj i slobodan.\n    free: Vec<bool>,\n}\n\nimpl PhoneDirectory {\n    pub fn new(max_numbers: i32) -> Self {\n        Self {\n            free: vec![true; max_numbers as usize],\n        }\n    }\n\n    pub fn get(&mut self) -> i32 {\n        // Kad su izdati brojevi sa početka, prolazi se preko svih njih.\n        let Some(number) = self.free.iter().position(|&free| free) else {\n            return -1;\n        };\n        self.free[number] = false;\n        number as i32\n    }\n\n    pub fn check(&self, number: i32) -> bool {\n        self.free[number as usize]\n    }\n\n    pub fn release(&mut self, number: i32) {\n        // Drugo vraćanje istog broja upiše isto što već piše.\n        self.free[number as usize] = true;\n    }\n}\n"
 },
 "bench": {
  "full": [
   {
    "n": 10,
    "scan_flags": 7.48,
    "queue_and_flags": 3.87,
    "linked_slots": 2.69,
    "bit_tree": 5.08
   },
   {
    "n": 100,
    "scan_flags": 21.43,
    "queue_and_flags": 3.82,
    "linked_slots": 2.57,
    "bit_tree": 8.34
   },
   {
    "n": 1000,
    "scan_flags": 165.09,
    "queue_and_flags": 4.21,
    "linked_slots": 2.86,
    "bit_tree": 8.45
   },
   {
    "n": 10000,
    "scan_flags": 1581.97,
    "queue_and_flags": 4.92,
    "linked_slots": 3.24,
    "bit_tree": 13.12
   }
  ],
  "half": [
   {
    "n": 10,
    "scan_flags": 6.72,
    "queue_and_flags": 3.83,
    "linked_slots": 2.73,
    "bit_tree": 4.9
   },
   {
    "n": 100,
    "scan_flags": 13.9,
    "queue_and_flags": 3.81,
    "linked_slots": 2.62,
    "bit_tree": 6.34
   },
   {
    "n": 1000,
    "scan_flags": 82.65,
    "queue_and_flags": 4.22,
    "linked_slots": 2.91,
    "bit_tree": 8.53
   },
   {
    "n": 10000,
    "scan_flags": 668.48,
    "queue_and_flags": 4.77,
    "linked_slots": 3.12,
    "bit_tree": 11.27
   }
  ],
  "whole": [
   {
    "n": 10,
    "scan_flags": 4.99,
    "queue_and_flags": 5.92,
    "linked_slots": 4.39,
    "bit_tree": 7.66
   },
   {
    "n": 100,
    "scan_flags": 20.4,
    "queue_and_flags": 4.15,
    "linked_slots": 3.1,
    "bit_tree": 6.43
   },
   {
    "n": 1000,
    "scan_flags": 162.03,
    "queue_and_flags": 4.08,
    "linked_slots": 3.06,
    "bit_tree": 5.71
   },
   {
    "n": 10000,
    "scan_flags": 1571.04,
    "queue_and_flags": 4.2,
    "linked_slots": 3.05,
    "bit_tree": 6.5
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
     "Linked list",
     "povezana-lista.html"
    ],
    [
     "Queue",
     "red.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Free list",
     "spisak-slobodnih.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Linked list",
     "povezana-lista.html"
    ],
    [
     "Vec",
     "vec.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "mem::replace",
     "mem-replace.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
