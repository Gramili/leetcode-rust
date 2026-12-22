// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "closed": "/// Sve vrste koraka koje ovaj program poznaje.\npub enum Filter {\n    Plus(i64),\n    Times(i64),\n    AtMost(i64),\n}\n\nimpl Filter {\n    /// Nova vrsta se ne prevodi dok ovde ne dobije svoju granu.\n    pub fn apply(&self, x: i64) -> i64 {\n        match self {\n            Filter::Plus(amount) => x + amount,\n            Filter::Times(factor) => x * factor,\n            Filter::AtMost(limit) => x.min(*limit),\n        }\n    }\n}\n\n/// Jedan red podešavanja, na primer `plus 3`.\npub fn parse(line: &str) -> Option<Filter> {\n    let (kind, amount) = line.split_once(' ')?;\n    let amount = amount.parse().ok()?;\n    match kind {\n        \"plus\" => Some(Filter::Plus(amount)),\n        \"puta\" => Some(Filter::Times(amount)),\n        \"najviše\" => Some(Filter::AtMost(amount)),\n        _ => None,\n    }\n}\n\n/// Vrednosti stoje jedna do druge u nizu, bez pokazivača.\npub fn run(filters: &[Filter], start: i64) -> i64 {\n    let mut x = start;\n    for filter in filters {\n        x = filter.apply(x);\n    }\n    x\n}\n",
  "dynamic": "/// Jedan korak obrade merenja.\npub trait Filter {\n    fn apply(&self, x: i64) -> i64;\n}\n\npub struct Plus(pub i64);\npub struct Times(pub i64);\npub struct AtMost(pub i64);\n\nimpl Filter for Plus {\n    fn apply(&self, x: i64) -> i64 {\n        x + self.0\n    }\n}\n\nimpl Filter for Times {\n    fn apply(&self, x: i64) -> i64 {\n        x * self.0\n    }\n}\n\nimpl Filter for AtMost {\n    fn apply(&self, x: i64) -> i64 {\n        x.min(self.0)\n    }\n}\n\n/// Jedan red podešavanja, na primer `plus 3`.\npub fn parse(line: &str) -> Option<Box<dyn Filter>> {\n    let (kind, amount) = line.split_once(' ')?;\n    let amount = amount.parse().ok()?;\n    // Svaka grana pravi drugi tip, a napolje izlazi isti: Box<dyn …>.\n    match kind {\n        \"plus\" => Some(Box::new(Plus(amount))),\n        \"puta\" => Some(Box::new(Times(amount))),\n        \"najviše\" => Some(Box::new(AtMost(amount))),\n        _ => None,\n    }\n}\n\n/// Jedna kopija za sve vrste, i za one koje tek neko bude napisao.\npub fn run(filters: &[Box<dyn Filter>], start: i64) -> i64 {\n    let mut x = start;\n    for filter in filters {\n        // Adresa funkcije se čita iz tabele, dok program radi.\n        x = filter.apply(x);\n    }\n    x\n}\n",
  "generic": "/// Jedan korak obrade merenja.\npub trait Filter {\n    fn apply(&self, x: i64) -> i64;\n}\n\npub struct Plus(pub i64);\npub struct Times(pub i64);\npub struct AtMost(pub i64);\n\nimpl Filter for Plus {\n    fn apply(&self, x: i64) -> i64 {\n        x + self.0\n    }\n}\n\nimpl Filter for Times {\n    fn apply(&self, x: i64) -> i64 {\n        x * self.0\n    }\n}\n\nimpl Filter for AtMost {\n    fn apply(&self, x: i64) -> i64 {\n        x.min(self.0)\n    }\n}\n\n/// `F` je jedan tip, isti za ceo spisak. Za svaki tip sa kojim se\n/// pozove, prevodilac pravi posebnu kopiju ove funkcije.\npub fn run<F: Filter>(filters: &[F], start: i64) -> i64 {\n    let mut x = start;\n    for filter in filters {\n        x = filter.apply(x);\n    }\n    x\n}\n\n/// Mešan spisak ne može u `&[F]`, pa svaka vrsta ima svoj.\npub fn run_grouped(\n    plus: &[Plus],\n    times: &[Times],\n    at_most: &[AtMost],\n    // Merenje pre prvog koraka.\n    start: i64,\n) -> i64 {\n    let x = run(plus, start);\n    let x = run(times, x);\n    // Redosled iz podešavanja se ovde već izgubio.\n    run(at_most, x)\n}\n"
 },
 "bench": {
  "plus": [
   {
    "n": 10,
    "generic": 5.7,
    "dynamic": 17.7,
    "closed": 9.5
   },
   {
    "n": 100,
    "generic": 21.8,
    "dynamic": 165.2,
    "closed": 65.4
   },
   {
    "n": 1000,
    "generic": 179.1,
    "dynamic": 1675.3,
    "closed": 629.9
   },
   {
    "n": 10000,
    "generic": 2414.2,
    "dynamic": 19060.4,
    "closed": 7342.4
   }
  ],
  "granica": [
   {
    "n": 10,
    "generic": 16.7,
    "dynamic": 17.7,
    "closed": 13.7
   },
   {
    "n": 100,
    "generic": 163.3,
    "dynamic": 165.2,
    "closed": 115.9
   },
   {
    "n": 1000,
    "generic": 1589.5,
    "dynamic": 1712.9,
    "closed": 1071.8
   },
   {
    "n": 10000,
    "generic": 15947.2,
    "dynamic": 19184.1,
    "closed": 10754
   }
  ],
  "mesano": [
   {
    "n": 10,
    "generic": null,
    "dynamic": 61.3,
    "closed": 11.3
   },
   {
    "n": 100,
    "generic": null,
    "dynamic": 539.8,
    "closed": 94
   },
   {
    "n": 1000,
    "generic": null,
    "dynamic": 5440,
    "closed": 4218.4
   },
   {
    "n": 10000,
    "generic": null,
    "dynamic": 55264.1,
    "closed": 46596.9
   }
  ]
 },
 "concepts": []
};
