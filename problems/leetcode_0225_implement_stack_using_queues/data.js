// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "lazy_pop": "use std::collections::VecDeque;\n\npub struct MyStack {\n    // Elementi redom kojim su stigli: vrh steka je na kraju reda.\n    queue: VecDeque<i32>,\n    // Prazan između dva poziva; u njega se prebacuje pri skidanju.\n    spare: VecDeque<i32>,\n    // Kraj reda ne sme da se čita, pa se vrh pamti posebno.\n    last: i32,\n}\n\nimpl MyStack {\n    pub fn new() -> Self {\n        MyStack {\n            queue: VecDeque::new(),\n            spare: VecDeque::new(),\n            last: 0,\n        }\n    }\n\n    pub fn push(&mut self, x: i32) {\n        self.queue.push_back(x);\n        self.last = x;\n    }\n\n    pub fn pop(&mut self) -> i32 {\n        // Ispred vrha stoje svi stariji. Prebacuju se u drugi red, a\n        // poslednji prebačen je novi vrh.\n        while self.queue.len() > 1 {\n            let older = self.queue.pop_front().unwrap();\n            self.last = older;\n            self.spare.push_back(older);\n        }\n        let top = self.queue.pop_front().unwrap();\n        // Prvi red je sada prazan, pa redovi menjaju uloge.\n        std::mem::swap(&mut self.queue, &mut self.spare);\n        top\n    }\n\n    pub fn top(&self) -> i32 {\n        self.last\n    }\n\n    pub fn empty(&self) -> bool {\n        self.queue.is_empty()\n    }\n}\n\nimpl Default for MyStack {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "nested": "use std::collections::VecDeque;\n\nenum Item {\n    Value(i32),\n    // Ceo stek kakav je bio pre ovog upisa.\n    Below(VecDeque<Item>),\n}\n\npub struct MyStack {\n    // Prazan, ili tačno dva elementa: vrh, pa sve ispod njega.\n    queue: VecDeque<Item>,\n}\n\nimpl MyStack {\n    pub fn new() -> Self {\n        MyStack {\n            queue: VecDeque::new(),\n        }\n    }\n\n    pub fn push(&mut self, x: i32) {\n        // Dosadašnji red se ne dira, nego postaje jedan element novog.\n        let below = std::mem::take(&mut self.queue);\n        self.queue.push_back(Item::Value(x));\n        self.queue.push_back(Item::Below(below));\n    }\n\n    pub fn pop(&mut self) -> i32 {\n        match (self.queue.pop_front(), self.queue.pop_front()) {\n            (Some(Item::Value(x)), Some(Item::Below(below))) => {\n                self.queue = below;\n                x\n            }\n            _ => unreachable!(\"zadatak ne skida sa praznog steka\"),\n        }\n    }\n\n    pub fn top(&self) -> i32 {\n        match self.queue.front() {\n            Some(Item::Value(x)) => *x,\n            _ => unreachable!(\"zadatak ne čita vrh praznog steka\"),\n        }\n    }\n\n    pub fn empty(&self) -> bool {\n        self.queue.is_empty()\n    }\n}\n\n/// Bez ovoga bi brisanje išlo rekurzivno, red u redu, i kod dubokog steka\n/// prepunilo stack poziva. Ovako se skida sloj po sloj.\nimpl Drop for MyStack {\n    fn drop(&mut self) {\n        while !self.empty() {\n            self.pop();\n        }\n    }\n}\n\nimpl Default for MyStack {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "rotate": "use std::collections::VecDeque;\n\npub struct MyStack {\n    // Vrh steka je na čelu, a dno na kraju reda.\n    queue: VecDeque<i32>,\n}\n\nimpl MyStack {\n    pub fn new() -> Self {\n        MyStack {\n            queue: VecDeque::new(),\n        }\n    }\n\n    pub fn push(&mut self, x: i32) {\n        // Koliko ih je bilo pre upisa, toliko ih stoji ispred novog.\n        let older = self.queue.len();\n        self.queue.push_back(x);\n        // Svaki stariji ide sa čela na kraj. Među sobom ostaju istim\n        // redom, a novi stiže na čelo.\n        for _ in 0..older {\n            let front = self.queue.pop_front().unwrap();\n            self.queue.push_back(front);\n        }\n    }\n\n    pub fn pop(&mut self) -> i32 {\n        self.queue.pop_front().unwrap()\n    }\n\n    pub fn top(&self) -> i32 {\n        *self.queue.front().unwrap()\n    }\n\n    pub fn empty(&self) -> bool {\n        self.queue.is_empty()\n    }\n}\n\nimpl Default for MyStack {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "small_and_large": "use std::collections::VecDeque;\n\npub struct MyStack {\n    // Najnoviji elementi, vrh na čelu. Samo se ovaj red okreće.\n    small: VecDeque<i32>,\n    // Svi stariji, takođe od vrha ka dnu.\n    large: VecDeque<i32>,\n}\n\nimpl MyStack {\n    pub fn new() -> Self {\n        MyStack {\n            small: VecDeque::new(),\n            large: VecDeque::new(),\n        }\n    }\n\n    pub fn push(&mut self, x: i32) {\n        // Novi dolazi na čelo malog reda.\n        let newer = self.small.len();\n        self.small.push_back(x);\n        for _ in 0..newer {\n            let front = self.small.pop_front().unwrap();\n            self.small.push_back(front);\n        }\n        // Prerastao je koren velikog: stariji se nadovežu iza njega, i\n        // spojeni red postaje veliki. Mali kreće od nule.\n        if self.small.len() * self.small.len() > self.large.len() {\n            while let Some(older) = self.large.pop_front() {\n                self.small.push_back(older);\n            }\n            std::mem::swap(&mut self.small, &mut self.large);\n        }\n    }\n\n    pub fn pop(&mut self) -> i32 {\n        // Dok u malom ima nečega, vrh je tamo.\n        let newest = self.small.pop_front();\n        newest.unwrap_or_else(|| self.large.pop_front().unwrap())\n    }\n\n    pub fn top(&self) -> i32 {\n        *self.small.front().or(self.large.front()).unwrap()\n    }\n\n    pub fn empty(&self) -> bool {\n        self.small.is_empty() && self.large.is_empty()\n    }\n}\n\nimpl Default for MyStack {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "fill": [
   {
    "n": 10,
    "lazy_pop": 24.14,
    "rotate": 15.16,
    "small_and_large": 17.21,
    "nested": 22.74,
    "plain": 11.56
   },
   {
    "n": 30,
    "lazy_pop": 23.16,
    "rotate": 13.7,
    "small_and_large": 16.07,
    "nested": 22.99,
    "plain": 5.98
   },
   {
    "n": 100,
    "lazy_pop": 57.33,
    "rotate": 28.2,
    "small_and_large": 15.01,
    "nested": 22.41,
    "plain": 4.28
   },
   {
    "n": 300,
    "lazy_pop": 165.21,
    "rotate": 71.08,
    "small_and_large": 19.61,
    "nested": 21.76,
    "plain": 3.72
   },
   {
    "n": 1000,
    "lazy_pop": 543.53,
    "rotate": 215.62,
    "small_and_large": 31.85,
    "nested": 21.62,
    "plain": 3.27
   },
   {
    "n": 3000,
    "lazy_pop": 1618.32,
    "rotate": 611.61,
    "small_and_large": 51.26,
    "nested": 21.64,
    "plain": 3.11
   }
  ],
  "swing": [
   {
    "n": 10,
    "lazy_pop": 19.56,
    "rotate": 14.37,
    "small_and_large": 11.78,
    "nested": 24.92,
    "plain": 8.35
   },
   {
    "n": 30,
    "lazy_pop": 32.73,
    "rotate": 20.8,
    "small_and_large": 8.98,
    "nested": 22.74,
    "plain": 5.43
   },
   {
    "n": 100,
    "lazy_pop": 94.64,
    "rotate": 56.87,
    "small_and_large": 9.54,
    "nested": 21.48,
    "plain": 3.78
   },
   {
    "n": 300,
    "lazy_pop": 280.87,
    "rotate": 139.24,
    "small_and_large": 16.22,
    "nested": 21.21,
    "plain": 3.57
   },
   {
    "n": 1000,
    "lazy_pop": 927.1,
    "rotate": 475.75,
    "small_and_large": 20.05,
    "nested": 20.99,
    "plain": 3.16
   },
   {
    "n": 3000,
    "lazy_pop": 2772.87,
    "rotate": 1310.76,
    "small_and_large": 36.76,
    "nested": 21.17,
    "plain": 3.14
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Queue",
     "red.html"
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
     "Stack using a queue",
     "stek-preko-reda.html"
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
     "VecDeque",
     "vecdeque.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Default",
     "default.html"
    ],
    [
     "Drop",
     "drop.html"
    ],
    [
     "enum",
     "enum.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "mem::swap",
     "mem-swap.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
