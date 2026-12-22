//! Svaki element pamti i najmanji od dna do sebe. Sve je O(1).

pub struct MinStack {
    // Par (vrednost, najmanji od dna do nje, uključivo).
    pairs: Vec<(i32, i32)>,
}

impl MinStack {
    pub fn new() -> Self {
        MinStack { pairs: Vec::new() }
    }

    pub fn push(&mut self, val: i32) {
        // Novi najmanji je manji od dva: val i dosadašnji
        // najmanji, koji piše u paru na vrhu.
        let min = match self.pairs.last() {
            Some(&(_, below)) => below.min(val),
            None => val,
        };
        self.pairs.push((val, min));
    }

    pub fn pop(&mut self) {
        // Sa parom odlazi i njegov najmanji; onaj ispod
        // važi za stek bez njega, pa se ništa ne računa.
        self.pairs.pop();
    }

    pub fn top(&self) -> i32 {
        self.pairs[self.pairs.len() - 1].0
    }

    pub fn get_min(&self) -> i32 {
        self.pairs[self.pairs.len() - 1].1
    }
}

impl Default for MinStack {
    fn default() -> Self {
        Self::new()
    }
}
