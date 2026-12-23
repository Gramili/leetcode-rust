//! Prolaz kroz niz: uz svaki ključ stoji njegov rok, a najraniji se traži
//! tek kad neko pita.
//! set O(1), remove O(1), pop O(n).

pub struct Scan {
    /// Mesto u nizu je ključ. `None`: taj ključ trenutno ne čeka.
    due: Vec<Option<u64>>,
}

impl Scan {
    /// Ključevi su brojevi od 0 do `keys`, bez `keys`.
    pub fn new(keys: usize) -> Self {
        Self {
            due: vec![None; keys],
        }
    }

    /// Ubaci ključ, ili mu promeni rok ako već čeka.
    pub fn set(&mut self, key: usize, due: u64) {
        self.due[key] = Some(due);
    }

    pub fn remove(&mut self, key: usize) -> Option<u64> {
        self.due[key].take()
    }

    /// Izvadi ključ sa najranijim rokom; među jednakima manji ključ.
    pub fn pop(&mut self) -> Option<(u64, usize)> {
        let waiting = self.due.iter().enumerate();
        // O redosledu se ne zna ništa, pa se gledaju svi.
        let first = waiting
            .filter_map(|(key, due)| Some(((*due)?, key)))
            .min()?;
        self.due[first.1] = None;
        Some(first)
    }
}
