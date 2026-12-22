use std::collections::BTreeMap;

/// Zapis je ključ i nova vrednost, a `None` je oznaka brisanja.
type Entry = (u64, Option<u64>);

/// Uređena tabela u memoriji, i nepromenljivi delovi „na disku“.
pub struct Store {
    table: BTreeMap<u64, Option<u64>>,
    /// Svaki deo je uređen po ključu. Najnoviji je poslednji.
    runs: Vec<Vec<Entry>>,
    limit: usize,
    /// Koliko je zapisa ukupno upisano u delove.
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
            // Tabela je već uređena, pa se deo samo prepiše redom.
            let table = std::mem::take(&mut self.table);
            self.written += table.len();
            self.runs.push(table.into_iter().collect());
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
            looked += 1;
            let at = run.binary_search_by_key(&key, |e| e.0);
            if let Ok(at) = at {
                return (run[at].1, looked);
            }
        }
        (None, looked)
    }

    /// Veličine delova, od najstarijeg ka najnovijem.
    pub fn sizes(&self) -> Vec<usize> {
        self.runs.iter().map(Vec::len).collect()
    }

    pub fn written(&self) -> usize {
        self.written
    }
}
