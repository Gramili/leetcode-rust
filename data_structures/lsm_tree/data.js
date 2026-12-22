// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "append_log": "/// Zapis je ključ i nova vrednost, a `None` znači „obrisan“.\ntype Entry = (u64, Option<u64>);\n\n/// Dnevnik: svaka izmena se dopiše na kraj, i ništa se ne menja.\n#[derive(Default)]\npub struct Store {\n    log: Vec<Entry>,\n}\n\nimpl Store {\n    pub fn insert(&mut self, key: u64, value: u64) {\n        // Stara vrednost ostaje gde jeste; nova je samo iza nje.\n        self.log.push((key, Some(value)));\n    }\n\n    pub fn remove(&mut self, key: u64) {\n        // I brisanje je dopisivanje.\n        self.log.push((key, None));\n    }\n\n    pub fn get(&self, key: u64) -> Option<u64> {\n        self.find(key).0\n    }\n\n    /// Vrednost, i koliko je zapisa pregledano do odgovora.\n    pub fn find(&self, key: u64) -> (Option<u64>, usize) {\n        let mut looked = 0;\n        // Od kraja, jer za isti ključ važi poslednji zapis.\n        for &(k, value) in self.log.iter().rev() {\n            looked += 1;\n            if k == key {\n                return (value, looked);\n            }\n        }\n        (None, looked)\n    }\n}\n",
  "lsm": "use std::cmp::Ordering;\nuse std::collections::BTreeMap;\n\n/// Zapis je ključ i nova vrednost, a `None` je oznaka brisanja.\npub type Entry = (u64, Option<u64>);\n\n/// Bloom filter: „ne“ je sigurno, a „da“ znači samo „možda“.\nstruct Filter {\n    words: Vec<u64>,\n}\n\nimpl Filter {\n    /// Deset bitova po zapisu, zaokruženo na cele reči.\n    fn new(run: &[Entry]) -> Filter {\n        let words = vec![0; (run.len() * 10).div_ceil(64)];\n        let mut filter = Filter { words };\n        for &(key, _) in run {\n            // Mora i oznaka brisanja: i ona je odgovor na pitanje.\n            for (word, bit) in filter.places(key) {\n                filter.words[word] |= bit;\n            }\n        }\n        filter\n    }\n\n    /// Sedam mesta za ključ: početak i stalan, neparan korak.\n    fn places(&self, key: u64) -> [(usize, u64); 7] {\n        let bits = self.words.len() as u64 * 64;\n        let mut h = key.wrapping_mul(0x9E37_79B9_7F4A_7C15);\n        h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n        h ^= h >> 32;\n        let (start, step) = (h % bits, (h >> 32) | 1);\n        std::array::from_fn(|i| {\n            let at = (start + i as u64 * step) % bits;\n            ((at / 64) as usize, 1 << (at % 64))\n        })\n    }\n\n    fn may_have(&self, key: u64) -> bool {\n        let mut places = self.places(key).into_iter();\n        places.all(|(word, bit)| self.words[word] & bit != 0)\n    }\n}\n\n/// Deo „na disku“: zapisi uređeni po ključu, i filter ispred njih.\nstruct Run {\n    entries: Vec<Entry>,\n    filter: Filter,\n}\n\n/// Spoji dva dela u jedan. `last` kaže da starijih od njih nema.\npub fn merge(old: &[Entry], new: &[Entry], last: bool) -> Vec<Entry> {\n    let mut out = Vec::with_capacity(old.len() + new.len());\n    let (mut i, mut j) = (0, 0);\n    while i < old.len() || j < new.len() {\n        // Deo koji je potrošen ponaša se kao da mu je ključ najveći.\n        let side = match (old.get(i), new.get(j)) {\n            (Some(a), Some(b)) => a.0.cmp(&b.0),\n            (Some(_), None) => Ordering::Less,\n            _ => Ordering::Greater,\n        };\n        let entry = if side == Ordering::Less {\n            old[i]\n        } else {\n            new[j]\n        };\n        // Isti ključ u oba: troše se oba, a ostaje samo noviji.\n        i += usize::from(side != Ordering::Greater);\n        j += usize::from(side != Ordering::Less);\n        // Oznaka sme da nestane tek kad ispod nema šta da krije.\n        if entry.1.is_some() || !last {\n            out.push(entry);\n        }\n    }\n    out\n}\n\n/// Uređena tabela u memoriji, i delovi koji se spajaju.\npub struct Store {\n    table: BTreeMap<u64, Option<u64>>,\n    /// Najnoviji je poslednji, i najmanji.\n    runs: Vec<Run>,\n    limit: usize,\n    /// Koliko je zapisa ukupno upisano u delove, sa prepisivanjem.\n    written: usize,\n}\n\nimpl Store {\n    pub fn new(limit: usize) -> Store {\n        Store {\n            table: BTreeMap::new(),\n            runs: Vec::new(),\n            limit: limit.max(1),\n            written: 0,\n        }\n    }\n\n    pub fn insert(&mut self, key: u64, value: u64) {\n        self.put(key, Some(value));\n    }\n\n    /// Ne proverava da li ključ postoji: to bi tražilo čitanje.\n    pub fn remove(&mut self, key: u64) {\n        self.put(key, None);\n    }\n\n    fn put(&mut self, key: u64, value: Option<u64>) {\n        self.table.insert(key, value);\n        if self.table.len() >= self.limit {\n            let table = std::mem::take(&mut self.table);\n            self.add(table.into_iter().collect());\n            self.compact();\n        }\n    }\n\n    /// Nov deo je uvek najnoviji. Posle ovoga se više ne menja.\n    fn add(&mut self, entries: Vec<Entry>) {\n        self.written += entries.len();\n        // Kad se sve poništi, ne ostaje ni prazan deo.\n        if !entries.is_empty() {\n            let filter = Filter::new(&entries);\n            self.runs.push(Run { entries, filter });\n        }\n    }\n\n    /// Spaja dok stariji sused nije bar dvaput veći od novijeg.\n    fn compact(&mut self) {\n        while let [.., old, new] = &self.runs[..] {\n            if old.entries.len() >= 2 * new.entries.len() {\n                break;\n            }\n            let last = self.runs.len() == 2;\n            let merged = merge(&old.entries, &new.entries, last);\n            // Stari delovi se bacaju tek kad je nov ceo napisan.\n            self.runs.truncate(self.runs.len() - 2);\n            self.add(merged);\n        }\n    }\n\n    pub fn get(&self, key: u64) -> Option<u64> {\n        self.find(key).0\n    }\n\n    /// Vrednost, i u koliko je delova traženo do odgovora.\n    pub fn find(&self, key: u64) -> (Option<u64>, usize) {\n        if let Some(&value) = self.table.get(&key) {\n            return (value, 0);\n        }\n        let mut looked = 0;\n        // Od najnovijeg: prvi zapis na koji se naiđe je važeći.\n        for run in self.runs.iter().rev() {\n            if !run.filter.may_have(key) {\n                continue;\n            }\n            looked += 1;\n            let at = run.entries.binary_search_by_key(&key, |e| e.0);\n            if let Ok(at) = at {\n                return (run.entries[at].1, looked);\n            }\n        }\n        (None, looked)\n    }\n\n    /// Veličine delova, od najstarijeg ka najnovijem.\n    pub fn sizes(&self) -> Vec<usize> {\n        self.runs.iter().map(|run| run.entries.len()).collect()\n    }\n\n    pub fn written(&self) -> usize {\n        self.written\n    }\n}\n",
  "runs": "use std::collections::BTreeMap;\n\n/// Zapis je ključ i nova vrednost, a `None` je oznaka brisanja.\ntype Entry = (u64, Option<u64>);\n\n/// Uređena tabela u memoriji, i nepromenljivi delovi „na disku“.\npub struct Store {\n    table: BTreeMap<u64, Option<u64>>,\n    /// Svaki deo je uređen po ključu. Najnoviji je poslednji.\n    runs: Vec<Vec<Entry>>,\n    limit: usize,\n    /// Koliko je zapisa ukupno upisano u delove.\n    written: usize,\n}\n\nimpl Store {\n    pub fn new(limit: usize) -> Store {\n        Store {\n            table: BTreeMap::new(),\n            runs: Vec::new(),\n            limit: limit.max(1),\n            written: 0,\n        }\n    }\n\n    pub fn insert(&mut self, key: u64, value: u64) {\n        self.put(key, Some(value));\n    }\n\n    /// Ne proverava da li ključ postoji: to bi tražilo čitanje.\n    pub fn remove(&mut self, key: u64) {\n        self.put(key, None);\n    }\n\n    fn put(&mut self, key: u64, value: Option<u64>) {\n        self.table.insert(key, value);\n        if self.table.len() >= self.limit {\n            // Tabela je već uređena, pa se deo samo prepiše redom.\n            let table = std::mem::take(&mut self.table);\n            self.written += table.len();\n            self.runs.push(table.into_iter().collect());\n        }\n    }\n\n    pub fn get(&self, key: u64) -> Option<u64> {\n        self.find(key).0\n    }\n\n    /// Vrednost, i u koliko je delova traženo do odgovora.\n    pub fn find(&self, key: u64) -> (Option<u64>, usize) {\n        if let Some(&value) = self.table.get(&key) {\n            return (value, 0);\n        }\n        let mut looked = 0;\n        // Od najnovijeg: prvi zapis na koji se naiđe je važeći.\n        for run in self.runs.iter().rev() {\n            looked += 1;\n            let at = run.binary_search_by_key(&key, |e| e.0);\n            if let Ok(at) = at {\n                return (run[at].1, looked);\n            }\n        }\n        (None, looked)\n    }\n\n    /// Veličine delova, od najstarijeg ka najnovijem.\n    pub fn sizes(&self) -> Vec<usize> {\n        self.runs.iter().map(Vec::len).collect()\n    }\n\n    pub fn written(&self) -> usize {\n        self.written\n    }\n}\n"
 },
 "bench": {
  "upis": [
   {
    "n": 1000,
    "append_log": 8.6,
    "runs": 86.8,
    "lsm": 147.6,
    "std": 70.8
   },
   {
    "n": 10000,
    "append_log": 10.3,
    "runs": 89.8,
    "lsm": 323.7,
    "std": 91.5
   },
   {
    "n": 100000,
    "append_log": 4.5,
    "runs": 90.4,
    "lsm": 518.5,
    "std": 116.3
   },
   {
    "n": 1000000,
    "append_log": 5.6,
    "runs": 93.6,
    "lsm": 723.2,
    "std": 214.3
   }
  ],
  "pogodak": [
   {
    "n": 1000,
    "append_log": 364,
    "runs": 43.2,
    "lsm": 104,
    "std": 60.5
   },
   {
    "n": 10000,
    "append_log": 4199.1,
    "runs": 183.7,
    "lsm": 162.2,
    "std": 83.4
   },
   {
    "n": 100000,
    "append_log": 48311.1,
    "runs": 2420.8,
    "lsm": 267.5,
    "std": 123.3
   },
   {
    "n": 1000000,
    "append_log": null,
    "runs": 61578.8,
    "lsm": 612.5,
    "std": 283.7
   }
  ],
  "promasaj": [
   {
    "n": 1000,
    "append_log": 694.2,
    "runs": 43.8,
    "lsm": 92.2,
    "std": 62.8
   },
   {
    "n": 10000,
    "append_log": 8831.1,
    "runs": 292.5,
    "lsm": 134.6,
    "std": 87.6
   },
   {
    "n": 100000,
    "append_log": 92997.3,
    "runs": 5094.4,
    "lsm": 192,
    "std": 127.7
   },
   {
    "n": 1000000,
    "append_log": null,
    "runs": 134705.3,
    "lsm": 389.3,
    "std": 259.2
   }
  ],
  "brojanje": [
   {
    "n": 1000,
    "prepisano": 1,
    "najvise": 1000,
    "delova": 1,
    "bez_spajanja": 1,
    "pogodak": 1,
    "promasaj": 0.011,
    "pogodak_bez": 1,
    "promasaj_bez": 1,
    "strana_lsm": 0,
    "strana_na_mestu": 6
   },
   {
    "n": 10000,
    "prepisano": 3.6,
    "najvise": 15000,
    "delova": 2,
    "bez_spajanja": 10,
    "pogodak": 1.007,
    "promasaj": 0.018,
    "pogodak_bez": 5.5,
    "promasaj_bez": 10,
    "strana_lsm": 24.5,
    "strana_na_mestu": 59
   },
   {
    "n": 100000,
    "prepisano": 6.52,
    "najvise": 127000,
    "delova": 3,
    "bez_spajanja": 100,
    "pogodak": 1.014,
    "promasaj": 0.024,
    "pogodak_bez": 50.5,
    "promasaj_bez": 100,
    "strana_lsm": 43.1,
    "strana_na_mestu": 480.6
   },
   {
    "n": 1000000,
    "prepisano": 9.12,
    "najvise": 1023000,
    "delova": 6,
    "bez_spajanja": 1000,
    "pogodak": 1.035,
    "promasaj": 0.049,
    "pogodak_bez": 498.8,
    "promasaj_bez": 1000,
    "strana_lsm": 67,
    "strana_na_mestu": 919.7
   }
  ]
 },
 "concepts": []
};
