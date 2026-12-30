// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "angle_root": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::f64::consts::TAU;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    radius: f64,\n    x_center: f64,\n    y_center: f64,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(radius: f64, x_center: f64, y_center: f64) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        let seed = RandomState::new().hash_one(0);\n        Self::with_seed(radius, x_center, y_center, seed)\n    }\n\n    /// Isto seme daje iste tačke; za testove i animaciju.\n    pub fn with_seed(radius: f64, x_center: f64, y_center: f64, seed: u64) -> Self {\n        Self {\n            radius,\n            x_center,\n            y_center,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn rand_point(&self) -> Vec<f64> {\n        self.place(self.unit(), self.unit())\n    }\n\n    /// Dva broja od 0 do 1 daju tačku kruga.\n    pub fn place(&self, u: f64, v: f64) -> Vec<f64> {\n        // u je udeo površine kruga koji je bliži centru od tačke.\n        // Taj udeo raste kao kvadrat udaljenosti, pa se vraća korenom.\n        let distance = self.radius * u.sqrt();\n        // TAU je 2π, pun krug: svi pravci su ravnopravni.\n        let (sin, cos) = (TAU * v).sin_cos();\n        vec![\n            self.x_center + distance * cos,\n            self.y_center + distance * sin,\n        ]\n    }\n\n    /// Slučajan broj od 0 do 1; jedinica nikad ne padne.\n    fn unit(&self) -> f64 {\n        // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n        let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n        self.state.set(z);\n        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n        z ^= z >> 31;\n        // 53 bita staju u f64 tačno; množenje samo pomera zarez.\n        (z >> 11) as f64 / (1_u64 << 53) as f64\n    }\n}\n",
  "rejection": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    radius: f64,\n    x_center: f64,\n    y_center: f64,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(radius: f64, x_center: f64, y_center: f64) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        let seed = RandomState::new().hash_one(0);\n        Self::with_seed(radius, x_center, y_center, seed)\n    }\n\n    /// Isto seme daje iste tačke; za testove i animaciju.\n    pub fn with_seed(radius: f64, x_center: f64, y_center: f64, seed: u64) -> Self {\n        Self {\n            radius,\n            x_center,\n            y_center,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn rand_point(&self) -> Vec<f64> {\n        loop {\n            // Pokušaj koji ne uspe ne ostavlja trag; sledeći je nov.\n            if let Some(point) = self.place(self.unit(), self.unit()) {\n                return point;\n            }\n        }\n    }\n\n    /// Dva broja od 0 do 1 daju tačku, ili ništa kad je van kruga.\n    pub fn place(&self, u: f64, v: f64) -> Option<Vec<f64>> {\n        // Kvadrat od -1 do 1: krug poluprečnika 1 ga dodiruje iznutra.\n        let (x, y) = (2.0 * u - 1.0, 2.0 * v - 1.0);\n        // Kvadrat udaljenosti od centra; koren za poređenje sa 1 ne treba.\n        if x * x + y * y > 1.0 {\n            return None;\n        }\n        // Rastezanje i pomeranje važe isto za sve tačke.\n        Some(vec![\n            self.x_center + self.radius * x,\n            self.y_center + self.radius * y,\n        ])\n    }\n\n    /// Slučajan broj od 0 do 1; jedinica nikad ne padne.\n    fn unit(&self) -> f64 {\n        // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n        let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n        self.state.set(z);\n        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n        z ^= z >> 31;\n        // 53 bita staju u f64 tačno; množenje samo pomera zarez.\n        (z >> 11) as f64 / (1_u64 << 53) as f64\n    }\n}\n",
  "square_to_disc": "use std::cell::Cell;\nuse std::collections::hash_map::RandomState;\nuse std::f64::consts::{FRAC_PI_2, FRAC_PI_4};\nuse std::hash::BuildHasher;\n\npub struct Solution {\n    radius: f64,\n    x_center: f64,\n    y_center: f64,\n    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.\n    state: Cell<u64>,\n}\n\nimpl Solution {\n    pub fn new(radius: f64, x_center: f64, y_center: f64) -> Self {\n        // RandomState dobija slučajne ključeve od sistema, pa je i heš\n        // bilo čega slučajan: seme bez spoljnog paketa.\n        let seed = RandomState::new().hash_one(0);\n        Self::with_seed(radius, x_center, y_center, seed)\n    }\n\n    /// Isto seme daje iste tačke; za testove i animaciju.\n    pub fn with_seed(radius: f64, x_center: f64, y_center: f64, seed: u64) -> Self {\n        Self {\n            radius,\n            x_center,\n            y_center,\n            state: Cell::new(seed),\n        }\n    }\n\n    pub fn rand_point(&self) -> Vec<f64> {\n        self.place(self.unit(), self.unit())\n    }\n\n    /// Dva broja od 0 do 1 daju tačku kruga.\n    pub fn place(&self, u: f64, v: f64) -> Vec<f64> {\n        let (a, b) = (2.0 * u - 1.0, 2.0 * v - 1.0);\n        // Veća koordinata kaže na kom je kvadratnom prstenu tačka, a\n        // odnos manje i veće gde je na njegovoj stranici.\n        let (distance, angle) = if a.abs() > b.abs() {\n            // Leva ili desna stranica: četvrtina kruga oko ose x.\n            (a, FRAC_PI_4 * (b / a))\n        } else if b != 0.0 {\n            // Gornja ili donja: četvrtina oko ose y.\n            (b, FRAC_PI_2 - FRAC_PI_4 * (a / b))\n        } else {\n            // Obe su nula, i odnosa nema: to je centar.\n            (0.0, 0.0)\n        };\n        // Negativna udaljenost znači suprotan pravac, što je i potrebno.\n        let (sin, cos) = angle.sin_cos();\n        vec![\n            self.x_center + self.radius * distance * cos,\n            self.y_center + self.radius * distance * sin,\n        ]\n    }\n\n    /// Slučajan broj od 0 do 1; jedinica nikad ne padne.\n    fn unit(&self) -> f64 {\n        // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.\n        let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);\n        self.state.set(z);\n        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);\n        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);\n        z ^= z >> 31;\n        // 53 bita staju u f64 tačno; množenje samo pomera zarez.\n        (z >> 11) as f64 / (1_u64 << 53) as f64\n    }\n}\n"
 },
 "bench": {
  "vec": [
   {
    "n": 10,
    "rejection": 334.3,
    "angle_root": 538.3,
    "square_to_disc": 529.9
   },
   {
    "n": 100,
    "rejection": 3361.7,
    "angle_root": 5342,
    "square_to_disc": 5210.7
   },
   {
    "n": 1000,
    "rejection": 31997.5,
    "angle_root": 55245.2,
    "square_to_disc": 52643.8
   },
   {
    "n": 10000,
    "rejection": 334981.6,
    "angle_root": 533617,
    "square_to_disc": 520026.7
   },
   {
    "n": 30000,
    "rejection": 958361.5,
    "angle_root": 1601084.8,
    "square_to_disc": 1563844
   }
  ],
  "plain": [
   {
    "n": 10,
    "rejection": 192.2,
    "angle_root": 394.5,
    "square_to_disc": 416.6
   },
   {
    "n": 100,
    "rejection": 1892.2,
    "angle_root": 3894.5,
    "square_to_disc": 4115.3
   },
   {
    "n": 1000,
    "rejection": 18892.1,
    "angle_root": 38903.7,
    "square_to_disc": 41142
   },
   {
    "n": 10000,
    "rejection": 188936.2,
    "angle_root": 390578.1,
    "square_to_disc": 411215.4
   },
   {
    "n": 30000,
    "rejection": 565989,
    "angle_root": 1166180.2,
    "square_to_disc": 1233196.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Inverse transform sampling",
     "inverzna-raspodela.html"
    ],
    [
     "Rejection sampling",
     "uzorkovanje-odbacivanjem.html"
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
     "f64",
     "f64.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ]
   ]
  ]
 ]
};
