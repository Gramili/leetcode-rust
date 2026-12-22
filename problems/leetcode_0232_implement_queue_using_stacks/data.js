// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "eager_push": "pub struct MyQueue {\n    // Čelo reda je na vrhu, najnoviji element na dnu.\n    stack: Vec<i32>,\n    // Prazan između dva poziva; tu stariji sačekaju da novi legne na dno.\n    helper: Vec<i32>,\n}\n\nimpl MyQueue {\n    pub fn new() -> Self {\n        MyQueue {\n            stack: Vec::new(),\n            helper: Vec::new(),\n        }\n    }\n\n    pub fn push(&mut self, x: i32) {\n        // Na dno se stiže samo kroz prazan stek, pa se svi sklanjaju.\n        while let Some(older) = self.stack.pop() {\n            self.helper.push(older);\n        }\n        self.stack.push(x);\n        // Povratak: drugo presipanje poništi obrtanje prvog, pa su stariji\n        // opet istim redom kao pre, samo iznad novog.\n        while let Some(older) = self.helper.pop() {\n            self.stack.push(older);\n        }\n    }\n\n    pub fn pop(&mut self) -> i32 {\n        self.stack.pop().unwrap()\n    }\n\n    pub fn peek(&self) -> i32 {\n        *self.stack.last().unwrap()\n    }\n\n    pub fn empty(&self) -> bool {\n        self.stack.is_empty()\n    }\n}\n\nimpl Default for MyQueue {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "lazy_transfer": "pub struct MyQueue {\n    // Noviji deo reda: najnoviji element je na vrhu.\n    inbox: Vec<i32>,\n    // Stariji deo reda, već okrenut: čelo reda je na vrhu.\n    outbox: Vec<i32>,\n}\n\nimpl MyQueue {\n    pub fn new() -> Self {\n        MyQueue {\n            inbox: Vec::new(),\n            outbox: Vec::new(),\n        }\n    }\n\n    pub fn push(&mut self, x: i32) {\n        self.inbox.push(x);\n    }\n\n    /// Posle ovoga je čelo reda sigurno na vrhu izlaznog steka.\n    fn refill(&mut self) {\n        // Dok u izlaznom ima ičega, to je starije od svega u ulaznom.\n        // Presipanje bi novije stavilo preko starijeg.\n        if self.outbox.is_empty() {\n            while let Some(x) = self.inbox.pop() {\n                self.outbox.push(x);\n            }\n        }\n    }\n\n    pub fn pop(&mut self) -> i32 {\n        self.refill();\n        self.outbox.pop().unwrap()\n    }\n\n    pub fn peek(&mut self) -> i32 {\n        self.refill();\n        // Samo pogled. Presipanje ostaje, i sledeći poziv ga ne plaća.\n        *self.outbox.last().unwrap()\n    }\n\n    pub fn empty(&self) -> bool {\n        self.inbox.is_empty() && self.outbox.is_empty()\n    }\n}\n\nimpl Default for MyQueue {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "round_trip": "pub struct MyQueue {\n    // Elementi redom kojim su stigli: čelo reda je na dnu.\n    stack: Vec<i32>,\n    // Prazan između dva poziva; ovde čelo nakratko izađe na vrh.\n    helper: Vec<i32>,\n}\n\nimpl MyQueue {\n    pub fn new() -> Self {\n        MyQueue {\n            stack: Vec::new(),\n            helper: Vec::new(),\n        }\n    }\n\n    pub fn push(&mut self, x: i32) {\n        self.stack.push(x);\n    }\n\n    /// Okreni sve naopako, da dno dođe na vrh.\n    fn turn_over(&mut self) {\n        while let Some(x) = self.stack.pop() {\n            self.helper.push(x);\n        }\n    }\n\n    /// Vrati sve kako je bilo, da sledeći upis opet ide na vrh.\n    fn turn_back(&mut self) {\n        while let Some(x) = self.helper.pop() {\n            self.stack.push(x);\n        }\n    }\n\n    pub fn pop(&mut self) -> i32 {\n        self.turn_over();\n        let front = self.helper.pop().unwrap();\n        self.turn_back();\n        front\n    }\n\n    pub fn peek(&mut self) -> i32 {\n        self.turn_over();\n        // Samo pogled: čelo ostaje u steku i vraća se sa ostalima.\n        let front = *self.helper.last().unwrap();\n        self.turn_back();\n        front\n    }\n\n    pub fn empty(&self) -> bool {\n        self.stack.is_empty()\n    }\n}\n\nimpl Default for MyQueue {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "fill": [
   {
    "n": 10,
    "eager_push": 28.81,
    "round_trip": 30.53,
    "lazy_transfer": 22.43,
    "plain": 14.8
   },
   {
    "n": 30,
    "eager_push": 27.53,
    "round_trip": 36.95,
    "lazy_transfer": 12.01,
    "plain": 8.18
   },
   {
    "n": 100,
    "eager_push": 64.32,
    "round_trip": 97.94,
    "lazy_transfer": 7.36,
    "plain": 5.94
   },
   {
    "n": 300,
    "eager_push": 200.24,
    "round_trip": 244.83,
    "lazy_transfer": 6.06,
    "plain": 4.85
   },
   {
    "n": 1000,
    "eager_push": 618.36,
    "round_trip": 1297.75,
    "lazy_transfer": 5.69,
    "plain": 4.51
   },
   {
    "n": 3000,
    "eager_push": 2026.09,
    "round_trip": 3835.78,
    "lazy_transfer": 5.53,
    "plain": 4.16
   }
  ],
  "swing": [
   {
    "n": 10,
    "eager_push": 23.65,
    "round_trip": 26.55,
    "lazy_transfer": 12.79,
    "plain": 9.94
   },
   {
    "n": 30,
    "eager_push": 41.64,
    "round_trip": 50.58,
    "lazy_transfer": 9.78,
    "plain": 6.27
   },
   {
    "n": 100,
    "eager_push": 125.97,
    "round_trip": 143.12,
    "lazy_transfer": 6.67,
    "plain": 4.99
   },
   {
    "n": 300,
    "eager_push": 351.35,
    "round_trip": 427.73,
    "lazy_transfer": 5.37,
    "plain": 4.57
   },
   {
    "n": 1000,
    "eager_push": 1429.48,
    "round_trip": 2245.84,
    "lazy_transfer": 7.82,
    "plain": 4.27
   },
   {
    "n": 3000,
    "eager_push": 4393.22,
    "round_trip": 6902.57,
    "lazy_transfer": 5.56,
    "plain": 4.26
   }
  ],
  "worst": [
   {
    "n": 10,
    "eager_push": 37.71,
    "round_trip": 31.37,
    "lazy_transfer": 22.7
   },
   {
    "n": 30,
    "eager_push": 110.23,
    "round_trip": 100.08,
    "lazy_transfer": 58.15
   },
   {
    "n": 100,
    "eager_push": 395.49,
    "round_trip": 332.54,
    "lazy_transfer": 189.61
   },
   {
    "n": 300,
    "eager_push": 1195.07,
    "round_trip": 920.53,
    "lazy_transfer": 586.24
   },
   {
    "n": 1000,
    "eager_push": 4035.05,
    "round_trip": 3800.4,
    "lazy_transfer": 2019.74
   },
   {
    "n": 3000,
    "eager_push": 11345.73,
    "round_trip": 11773.84,
    "lazy_transfer": 6100.02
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
     "Two stacks",
     "dva-steka.html"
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
     "Default",
     "default.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
