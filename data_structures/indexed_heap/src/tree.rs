//! Uređen skup parova (rok, ključ): izmena izbaci stari par i ubaci nov.
//! set O(log n), remove O(log n), pop O(log n).

use std::collections::BTreeSet;

pub struct Tree {
    /// Uvek uređeno, prvo po roku, pa po ključu.
    order: BTreeSet<(u64, usize)>,
    /// Trenutni rok ključa: bez njega se stari par ne bi mogao naći.
    due: Vec<Option<u64>>,
}

impl Tree {
    pub fn new(keys: usize) -> Self {
        Self {
            order: BTreeSet::new(),
            due: vec![None; keys],
        }
    }

    /// Ubaci ključ, ili mu promeni rok ako već čeka.
    pub fn set(&mut self, key: usize, due: u64) {
        // Par se ne sme menjati u mestu: izašao bi iz reda.
        if let Some(old) = self.due[key].replace(due) {
            self.order.remove(&(old, key));
        }
        self.order.insert((due, key));
    }

    pub fn remove(&mut self, key: usize) -> Option<u64> {
        let due = self.due[key].take()?;
        self.order.remove(&(due, key));
        Some(due)
    }

    pub fn pop(&mut self) -> Option<(u64, usize)> {
        let first = self.order.pop_first()?;
        self.due[first.1] = None;
        Some(first)
    }
}
