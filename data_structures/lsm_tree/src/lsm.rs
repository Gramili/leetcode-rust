use std::cmp::Ordering;
use std::collections::BTreeMap;

/// Zapis je ključ i nova vrednost, a `None` je oznaka brisanja.
pub type Entry = (u64, Option<u64>);

/// Bloom filter: „ne“ je sigurno, a „da“ znači samo „možda“.
struct Filter {
    words: Vec<u64>,
}

impl Filter {
    /// Deset bitova po zapisu, zaokruženo na cele reči.
    fn new(run: &[Entry]) -> Filter {
        let words = vec![0; (run.len() * 10).div_ceil(64)];
        let mut filter = Filter { words };
        for &(key, _) in run {
            // Mora i oznaka brisanja: i ona je odgovor na pitanje.
            for (word, bit) in filter.places(key) {
                filter.words[word] |= bit;
            }
        }
        filter
    }

    /// Sedam mesta za ključ: početak i stalan, neparan korak.
    fn places(&self, key: u64) -> [(usize, u64); 7] {
        let bits = self.words.len() as u64 * 64;
        let mut h = key.wrapping_mul(0x9E37_79B9_7F4A_7C15);
        h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);
        h ^= h >> 32;
        let (start, step) = (h % bits, (h >> 32) | 1);
        std::array::from_fn(|i| {
            let at = (start + i as u64 * step) % bits;
            ((at / 64) as usize, 1 << (at % 64))
        })
    }

    fn may_have(&self, key: u64) -> bool {
        let mut places = self.places(key).into_iter();
        places.all(|(word, bit)| self.words[word] & bit != 0)
    }
}

/// Deo „na disku“: zapisi uređeni po ključu, i filter ispred njih.
struct Run {
    entries: Vec<Entry>,
    filter: Filter,
}

/// Spoji dva dela u jedan. `last` kaže da starijih od njih nema.
pub fn merge(old: &[Entry], new: &[Entry], last: bool) -> Vec<Entry> {
    let mut out = Vec::with_capacity(old.len() + new.len());
    let (mut i, mut j) = (0, 0);
    while i < old.len() || j < new.len() {
        // Deo koji je potrošen ponaša se kao da mu je ključ najveći.
        let side = match (old.get(i), new.get(j)) {
            (Some(a), Some(b)) => a.0.cmp(&b.0),
            (Some(_), None) => Ordering::Less,
            _ => Ordering::Greater,
        };
        let entry = if side == Ordering::Less {
            old[i]
        } else {
            new[j]
        };
        // Isti ključ u oba: troše se oba, a ostaje samo noviji.
        i += usize::from(side != Ordering::Greater);
        j += usize::from(side != Ordering::Less);
        // Oznaka sme da nestane tek kad ispod nema šta da krije.
        if entry.1.is_some() || !last {
            out.push(entry);
        }
    }
    out
}

/// Uređena tabela u memoriji, i delovi koji se spajaju.
pub struct Store {
    table: BTreeMap<u64, Option<u64>>,
    /// Najnoviji je poslednji, i najmanji.
    runs: Vec<Run>,
    limit: usize,
    /// Koliko je zapisa ukupno upisano u delove, sa prepisivanjem.
    written: usize,
}

impl Store {
    pub fn new(limit: usize) -> Store {
        Store {
            table: BTreeMap::new(),
            runs: Vec::new(),
            limit: limit.max(1),
            written: 0,
        }
    }

    pub fn insert(&mut self, key: u64, value: u64) {
        self.put(key, Some(value));
    }

    /// Ne proverava da li ključ postoji: to bi tražilo čitanje.
    pub fn remove(&mut self, key: u64) {
        self.put(key, None);
    }

    fn put(&mut self, key: u64, value: Option<u64>) {
        self.table.insert(key, value);
        if self.table.len() >= self.limit {
            let table = std::mem::take(&mut self.table);
            self.add(table.into_iter().collect());
            self.compact();
        }
    }

    /// Nov deo je uvek najnoviji. Posle ovoga se više ne menja.
    fn add(&mut self, entries: Vec<Entry>) {
        self.written += entries.len();
        // Kad se sve poništi, ne ostaje ni prazan deo.
        if !entries.is_empty() {
            let filter = Filter::new(&entries);
            self.runs.push(Run { entries, filter });
        }
    }

    /// Spaja dok stariji sused nije bar dvaput veći od novijeg.
    fn compact(&mut self) {
        while let [.., old, new] = &self.runs[..] {
            if old.entries.len() >= 2 * new.entries.len() {
                break;
            }
            let last = self.runs.len() == 2;
            let merged = merge(&old.entries, &new.entries, last);
            // Stari delovi se bacaju tek kad je nov ceo napisan.
            self.runs.truncate(self.runs.len() - 2);
            self.add(merged);
        }
    }

    pub fn get(&self, key: u64) -> Option<u64> {
        self.find(key).0
    }

    /// Vrednost, i u koliko je delova traženo do odgovora.
    pub fn find(&self, key: u64) -> (Option<u64>, usize) {
        if let Some(&value) = self.table.get(&key) {
            return (value, 0);
        }
        let mut looked = 0;
        // Od najnovijeg: prvi zapis na koji se naiđe je važeći.
        for run in self.runs.iter().rev() {
            if !run.filter.may_have(key) {
                continue;
            }
            looked += 1;
            let at = run.entries.binary_search_by_key(&key, |e| e.0);
            if let Ok(at) = at {
                return (run.entries[at].1, looked);
            }
        }
        (None, looked)
    }

    /// Veličine delova, od najstarijeg ka najnovijem.
    pub fn sizes(&self) -> Vec<usize> {
        self.runs.iter().map(|run| run.entries.len()).collect()
    }

    pub fn written(&self) -> usize {
        self.written
    }
}
