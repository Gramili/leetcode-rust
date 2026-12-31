// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "growing": "pub struct Growing {\n    counts: Vec<u64>,\n    /// Najmanja vrednost koja se razlikuje od nule.\n    low: f64,\n    /// Redni broj prve korpe; korpa i pokriva (ratio^(i-1), ratio^i].\n    first: i32,\n    ratio: f64,\n    /// Prirodni logaritam od `ratio`, izračunat jednom.\n    step: f64,\n    total: u64,\n}\n\nimpl Growing {\n    /// Greška je najviše `error` (0.01 je 1 %) za vrednosti od `low` do\n    /// `high`; manje idu u prvu korpu, a veće u poslednju.\n    pub fn new(error: f64, low: f64, high: f64) -> Self {\n        assert!(0.0 < error && error < 1.0 && 0.0 < low && low < high);\n        let ratio = (1.0 + error) / (1.0 - error);\n        let step = ratio.ln();\n        let first = (low.ln() / step).ceil() as i32;\n        let last = (high.ln() / step).ceil() as i32;\n        Self {\n            counts: vec![0; (last - first + 1) as usize],\n            low,\n            first,\n            ratio,\n            step,\n            total: 0,\n        }\n    }\n\n    pub fn add(&mut self, value: f64) {\n        // Koliko puta treba pomnožiti sa ratio da se stigne do vrednosti.\n        let steps = value.max(self.low).ln() / self.step;\n        let bin = (steps.ceil() as i32).saturating_sub(self.first);\n        let last = self.counts.len() - 1;\n        self.counts[(bin.max(0) as usize).min(last)] += 1;\n        self.total += 1;\n    }\n\n    /// Percentil u hiljaditim delovima: 950 je p95.\n    pub fn percentile(&self, permille: u64) -> Option<f64> {\n        let rank = (self.total * permille).div_ceil(1000).max(1);\n        let mut seen = 0;\n        // Ide se redom po korpama dok se ne nabroji dovoljno njih.\n        let bin = self.counts.iter().position(|count| {\n            seen += count;\n            seen >= rank\n        })?;\n        let high = self.ratio.powi(bin as i32 + self.first);\n        // Od ove tačke su obe ivice korpe udaljene za isti procenat.\n        Some(high * 2.0 / (1.0 + self.ratio))\n    }\n\n    pub fn merge(&mut self, other: &Growing) {\n        // Korpe moraju da znače isto na svim serverima.\n        assert_eq!(self.ratio, other.ratio);\n        assert_eq!(self.first, other.first);\n        assert_eq!(self.counts.len(), other.counts.len());\n        for (mine, theirs) in self.counts.iter_mut().zip(&other.counts) {\n            *mine += theirs;\n        }\n        self.total += other.total;\n    }\n}\n",
  "histogram": "pub struct Histogram {\n    /// Poslednja korpa hvata sve od gornje granice naviše.\n    counts: Vec<u64>,\n    width: f64,\n    total: u64,\n}\n\nimpl Histogram {\n    /// `bins` korpi po `width`, od nule, i još jedna za sve preko toga.\n    pub fn new(width: f64, bins: usize) -> Self {\n        assert!(width > 0.0);\n        Self {\n            counts: vec![0; bins + 1],\n            width,\n            total: 0,\n        }\n    }\n\n    pub fn add(&mut self, value: f64) {\n        // Pretvaranje u usize negativne vrednosti svodi na nulu.\n        let bin = (value / self.width) as usize;\n        let last = self.counts.len() - 1;\n        self.counts[bin.min(last)] += 1;\n        self.total += 1;\n    }\n\n    /// Percentil u hiljaditim delovima: 950 je p95.\n    pub fn percentile(&self, permille: u64) -> Option<f64> {\n        let rank = (self.total * permille).div_ceil(1000).max(1);\n        let mut seen = 0;\n        // Ide se redom po korpama dok se ne nabroji dovoljno njih.\n        let bin = self.counts.iter().position(|count| {\n            seen += count;\n            seen >= rank\n        })?;\n        if bin == self.counts.len() - 1 {\n            // Zna se samo da je bar tolika.\n            return Some(bin as f64 * self.width);\n        }\n        // Sredina korpe: greška je najviše pola širine.\n        Some((bin as f64 + 0.5) * self.width)\n    }\n\n    pub fn merge(&mut self, other: &Histogram) {\n        assert_eq!(self.width, other.width);\n        assert_eq!(self.counts.len(), other.counts.len());\n        for (mine, theirs) in self.counts.iter_mut().zip(&other.counts) {\n            *mine += theirs;\n        }\n        self.total += other.total;\n    }\n}\n",
  "sample": "pub struct Sample {\n    kept: Vec<f64>,\n    size: usize,\n    seen: u64,\n    /// Stanje generatora slučajnih brojeva.\n    seed: u64,\n}\n\nimpl Sample {\n    pub fn new(size: usize, seed: u64) -> Self {\n        Self {\n            kept: Vec::with_capacity(size),\n            size,\n            seen: 0,\n            // Xorshift iz nule nikad ne bi izašao.\n            seed: seed.max(1),\n        }\n    }\n\n    pub fn add(&mut self, value: f64) {\n        self.seen += 1;\n        if self.kept.len() < self.size {\n            self.kept.push(value);\n            return;\n        }\n        // Nova ostaje sa šansom k / seen, i tada zameni jednu staru.\n        let at = self.random() % self.seen;\n        if at < self.size as u64 {\n            self.kept[at as usize] = value;\n        }\n    }\n\n    /// Percentil u hiljaditim delovima: 950 je p95.\n    pub fn percentile(&self, permille: usize) -> Option<f64> {\n        // Kopija, jer mesto u uzorku mora da ostane slučajno.\n        let mut values = self.kept.clone();\n        values.sort_by(f64::total_cmp);\n        let rank = (values.len() * permille).div_ceil(1000);\n        values.get(rank.saturating_sub(1)).copied()\n    }\n\n    fn random(&mut self) -> u64 {\n        self.seed ^= self.seed << 13;\n        self.seed ^= self.seed >> 7;\n        self.seed ^= self.seed << 17;\n        self.seed >> 11\n    }\n}\n",
  "sorted": "#[derive(Default)]\npub struct Sorted {\n    values: Vec<f64>,\n    /// Da li je `values` uređeno od poslednjeg dodavanja.\n    ready: bool,\n}\n\nimpl Sorted {\n    pub fn add(&mut self, value: f64) {\n        self.values.push(value);\n        self.ready = false;\n    }\n\n    /// Percentil u hiljaditim delovima: 950 je p95.\n    pub fn percentile(&mut self, permille: usize) -> Option<f64> {\n        if !self.ready {\n            // Uređuje se tek kad neko pita, i to jednom za sva pitanja.\n            self.values.sort_by(f64::total_cmp);\n            self.ready = true;\n        }\n        // Najmanja vrednost od koje bar toliki deo nije veći.\n        let rank = (self.values.len() * permille).div_ceil(1000);\n        self.values.get(rank.saturating_sub(1)).copied()\n    }\n\n    pub fn merge(&mut self, other: &Sorted) {\n        // Drugi server mora da pošalje svaku svoju vrednost.\n        self.values.extend_from_slice(&other.values);\n        self.ready = false;\n    }\n}\n",
  "t_digest": "use std::f64::consts::PI;\n\npub struct TDigest {\n    /// Par (prosek, broj vrednosti), uređeno po proseku.\n    groups: Vec<(f64, f64)>,\n    /// Nove vrednosti koje još nisu raspoređene po grupama.\n    fresh: Vec<f64>,\n    /// Koliko novih se čeka pre raspoređivanja.\n    batch: usize,\n    /// Finoća: grupa ima najviše δ + 1.\n    delta: f64,\n    count: f64,\n    min: f64,\n    max: f64,\n}\n\nimpl TDigest {\n    pub fn new(delta: u32, batch: usize) -> Self {\n        assert!(delta >= 4 && batch > 0);\n        Self {\n            // Mesto i za grupe i za nove dok se raspoređuju.\n            groups: Vec::with_capacity(delta as usize + 1 + batch),\n            fresh: Vec::with_capacity(batch),\n            batch,\n            delta: f64::from(delta),\n            count: 0.0,\n            min: f64::INFINITY,\n            max: f64::NEG_INFINITY,\n        }\n    }\n\n    pub fn add(&mut self, value: f64) {\n        // NaN bi pokvario prosek grupe, i to se kasnije ne bi videlo.\n        assert!(value.is_finite());\n        self.count += 1.0;\n        self.min = self.min.min(value);\n        self.max = self.max.max(value);\n        self.fresh.push(value);\n        if self.fresh.len() == self.batch {\n            self.settle();\n        }\n    }\n\n    /// Dokle sme grupa koja počinje na udelu `from`: jedan korak po luku\n    /// polukruga, koji uz krajeve pređe mnogo manji deo prečnika.\n    fn limit(&self, from: f64) -> f64 {\n        let step = 2.0 * PI / self.delta;\n        let angle = (2.0 * from - 1.0).clamp(-1.0, 1.0).asin();\n        ((angle + step).min(PI / 2.0).sin() + 1.0) / 2.0\n    }\n\n    fn settle(&mut self) {\n        if !self.fresh.is_empty() {\n            self.arrange();\n        }\n    }\n\n    /// Rasporedi nove vrednosti: uredi sve, pa spajaj susede dok smeju.\n    fn arrange(&mut self) {\n        let new = self.fresh.drain(..).map(|value| (value, 1.0));\n        self.groups.extend(new);\n        self.groups.sort_by(|a, b| a.0.total_cmp(&b.0));\n        // Koliko je vrednosti u već završenim grupama.\n        let mut before = 0.0;\n        let mut most = self.limit(0.0) * self.count;\n        // Mesto grupe koja se upravo puni; piše se preko pročitanih.\n        let mut at = 0;\n        for i in 1..self.groups.len() {\n            let (mean, size) = self.groups[i];\n            let open = &mut self.groups[at];\n            let together = open.1 + size;\n            if before + together <= most {\n                // Staje: prosek se pomeri srazmerno veličini.\n                open.0 += (mean - open.0) * size / together;\n                open.1 = together;\n                continue;\n            }\n            // Ne staje: grupa je gotova, a sledeća kreće iza nje.\n            before += open.1;\n            most = self.limit(before / self.count) * self.count;\n            at += 1;\n            self.groups[at] = (mean, size);\n        }\n        self.groups.truncate(at + 1);\n    }\n\n    /// Percentil u hiljaditim delovima: 950 je p95.\n    pub fn percentile(&mut self, permille: u32) -> Option<f64> {\n        self.settle();\n        if self.groups.is_empty() {\n            return None;\n        }\n        let part = self.count * f64::from(permille) / 1000.0;\n        // Sredina traženog mesta: prvo je na 0,5, a poslednje na n - 0,5.\n        let place = part.ceil().max(1.0) - 0.5;\n        let (mut left, mut before) = ((0.5, self.min), 0.0);\n        for &(mean, size) in &self.groups {\n            // Prosek grupe stoji na sredini njenih mesta.\n            let right = (before + size / 2.0, mean);\n            if place <= right.0 {\n                return Some(Self::between(left, right, place));\n            }\n            left = right;\n            before += size;\n        }\n        let end = (self.count - 0.5, self.max);\n        Some(Self::between(left, end, place))\n    }\n\n    /// Prava linija između dve poznate tačke (mesto, vrednost).\n    fn between(left: (f64, f64), right: (f64, f64), place: f64) -> f64 {\n        if right.0 <= left.0 {\n            return right.1;\n        }\n        let part = (place - left.0) / (right.0 - left.0);\n        left.1 + (right.1 - left.1) * part\n    }\n\n    /// Spoji sažetak sa drugog servera; njegove vrednosti ne trebaju.\n    pub fn merge(&mut self, other: &TDigest) {\n        self.fresh.extend_from_slice(&other.fresh);\n        self.groups.extend_from_slice(&other.groups);\n        self.count += other.count;\n        self.min = self.min.min(other.min);\n        self.max = self.max.max(other.max);\n        // Isti postupak kao za nove, samo što stižu cele grupe.\n        self.arrange();\n    }\n\n    /// Grupe kao (prosek, broj), za prikaz i proveru.\n    pub fn groups(&mut self) -> &[(f64, f64)] {\n        self.settle();\n        &self.groups\n    }\n}\n"
 },
 "bench": {
  "dodavanje": [
   {
    "n": 100,
    "sorted": 5.64,
    "sample": 4.43,
    "histogram": 9.34,
    "growing": 40.3,
    "t_digest": 7.6
   },
   {
    "n": 1000,
    "sorted": 4.05,
    "sample": 3.83,
    "histogram": 6.94,
    "growing": 36.46,
    "t_digest": 45.77
   },
   {
    "n": 10000,
    "sorted": 8.51,
    "sample": 15.42,
    "histogram": 6.47,
    "growing": 35.13,
    "t_digest": 72.5
   },
   {
    "n": 100000,
    "sorted": 10.21,
    "sample": 14.1,
    "histogram": 6.27,
    "growing": 35.64,
    "t_digest": 74.23
   },
   {
    "n": 1000000,
    "sorted": 9.87,
    "sample": 13.62,
    "histogram": 6.28,
    "growing": 37.27,
    "t_digest": 74.75
   }
  ],
  "citanje": [
   {
    "n": 100,
    "sorted": 34786.76,
    "sample": 87887.6,
    "histogram": 386.94,
    "growing": 1206.28,
    "t_digest": 8190.71
   },
   {
    "n": 1000,
    "sorted": 36549.61,
    "sample": 103267.42,
    "histogram": 328.18,
    "growing": 1191.62,
    "t_digest": 7918.11
   },
   {
    "n": 10000,
    "sorted": 44854.55,
    "sample": 98552.29,
    "histogram": 351.15,
    "growing": 1193.1,
    "t_digest": 7952
   },
   {
    "n": 100000,
    "sorted": 379630.56,
    "sample": 93243.55,
    "histogram": 350.03,
    "growing": 1194.6,
    "t_digest": 7899.35
   },
   {
    "n": 1000000,
    "sorted": 4172446.75,
    "sample": 95351.77,
    "histogram": 353.49,
    "growing": 1198.69,
    "t_digest": 8047.14
   }
  ],
  "memorija": [
   {
    "n": 100,
    "sorted": 1024,
    "sample": 11056,
    "histogram": 11064,
    "growing": 11064,
    "t_digest": 12816
   },
   {
    "n": 1000,
    "sorted": 8192,
    "sample": 11056,
    "histogram": 11064,
    "growing": 11064,
    "t_digest": 12816
   },
   {
    "n": 10000,
    "sorted": 131072,
    "sample": 11056,
    "histogram": 11064,
    "growing": 11064,
    "t_digest": 12816
   },
   {
    "n": 100000,
    "sorted": 1048576,
    "sample": 11056,
    "histogram": 11064,
    "growing": 11064,
    "t_digest": 12816
   },
   {
    "n": 1000000,
    "sorted": 8388608,
    "sample": 11056,
    "histogram": 11064,
    "growing": 11064,
    "t_digest": 12816
   }
  ],
  "greska": [
   {
    "oblik": "odgovori",
    "p": 500,
    "sorted": 0,
    "sample": 1.4775,
    "histogram": 0.2194,
    "growing": 0.855,
    "t_digest": 0.0222
   },
   {
    "oblik": "odgovori",
    "p": 950,
    "sorted": 0,
    "sample": 6.037,
    "histogram": 0.3036,
    "growing": 0.5099,
    "t_digest": 0.4314
   },
   {
    "oblik": "odgovori",
    "p": 990,
    "sorted": 0,
    "sample": 12.9979,
    "histogram": 0.0748,
    "growing": 0.4951,
    "t_digest": 0.8962
   },
   {
    "oblik": "odgovori",
    "p": 999,
    "sorted": 0,
    "sample": 27.6531,
    "histogram": 0.0241,
    "growing": 0.4944,
    "t_digest": 7.4597
   },
   {
    "oblik": "brojilo",
    "p": 500,
    "sorted": 0,
    "sample": 0.0001,
    "histogram": 99.8618,
    "growing": 0.5137,
    "t_digest": 0
   },
   {
    "oblik": "brojilo",
    "p": 950,
    "sorted": 0,
    "sample": 0,
    "histogram": 99.8618,
    "growing": 0.5182,
    "t_digest": 0
   },
   {
    "oblik": "brojilo",
    "p": 990,
    "sorted": 0,
    "sample": 0,
    "histogram": 99.8618,
    "growing": 0.5186,
    "t_digest": 0
   },
   {
    "oblik": "brojilo",
    "p": 999,
    "sorted": 0,
    "sample": 0,
    "histogram": 99.8618,
    "growing": 0.5187,
    "t_digest": 0
   }
  ],
  "mesta": [
   {
    "oblik": "odgovori",
    "p": 500,
    "sorted": 0,
    "sample": 1.142,
    "histogram": 0.1696,
    "growing": 0.6638,
    "t_digest": 0.0163
   },
   {
    "oblik": "odgovori",
    "p": 950,
    "sorted": 0,
    "sample": 0.5496,
    "histogram": 0.0308,
    "growing": 0.0499,
    "t_digest": 0.0401
   },
   {
    "oblik": "odgovori",
    "p": 990,
    "sorted": 0,
    "sample": 0.242,
    "histogram": 0.0022,
    "growing": 0.0106,
    "t_digest": 0.0161
   },
   {
    "oblik": "odgovori",
    "p": 999,
    "sorted": 0,
    "sample": 0.0829,
    "histogram": 0.0006,
    "growing": 0.0017,
    "t_digest": 0.0126
   },
   {
    "oblik": "brojilo",
    "p": 500,
    "sorted": 0,
    "sample": 1.0702,
    "histogram": 50,
    "growing": 50,
    "t_digest": 0.022
   },
   {
    "oblik": "brojilo",
    "p": 950,
    "sorted": 0,
    "sample": 0.388,
    "histogram": 95,
    "growing": 95,
    "t_digest": 0.0139
   },
   {
    "oblik": "brojilo",
    "p": 990,
    "sorted": 0,
    "sample": 0.2272,
    "histogram": 99,
    "growing": 99,
    "t_digest": 0.0078
   },
   {
    "oblik": "brojilo",
    "p": 999,
    "sorted": 0,
    "sample": 0.0798,
    "histogram": 99.9,
    "growing": 99.9,
    "t_digest": 0.0058
   }
  ]
 },
 "concepts": []
};
