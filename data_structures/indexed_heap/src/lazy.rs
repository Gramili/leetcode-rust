//! Lenjo brisanje: izmena ubaci još jedan zapis u `BinaryHeap`, a stari se
//! prepozna i baci tek kad stigne na vrh.
//! set O(log z), remove O(1), pop O(log z) u proseku; z je broj zapisa.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub struct Lazy {
    /// `Reverse` okreće poređenje, pa je na vrhu najraniji rok.
    heap: BinaryHeap<Reverse<(u64, usize)>>,
    /// Važeći rok svakog ključa; `None` kad ključ ne čeka.
    due: Vec<Option<u64>>,
}

impl Lazy {
    pub fn new(keys: usize) -> Self {
        Self {
            heap: BinaryHeap::new(),
            due: vec![None; keys],
        }
    }

    /// Ubaci ključ, ili mu promeni rok ako već čeka.
    pub fn set(&mut self, key: usize, due: u64) {
        // Isti rok ne pravi nov zapis.
        if self.due[key] != Some(due) {
            self.due[key] = Some(due);
            self.heap.push(Reverse((due, key)));
        }
    }

    pub fn remove(&mut self, key: usize) -> Option<u64> {
        // Zapis ostaje u gomili, ali se više ni sa čim ne slaže.
        self.due[key].take()
    }

    pub fn pop(&mut self) -> Option<(u64, usize)> {
        while let Some(Reverse((due, key))) = self.heap.pop() {
            // Važi samo zapis koji se slaže sa trenutnim rokom.
            if self.due[key] == Some(due) {
                self.due[key] = None;
                return Some((due, key));
            }
        }
        None
    }

    /// Broj zapisa u gomili, zajedno sa zastarelim.
    pub fn records(&self) -> usize {
        self.heap.len()
    }
}
