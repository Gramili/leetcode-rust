//! Običan stek u Vec, a najmanji se traži prolazom kroz ceo stek.

pub struct MinStack {
    // Vrednosti od dna ka vrhu; vrh je poslednji element.
    values: Vec<i32>,
}

impl MinStack {
    pub fn new() -> Self {
        MinStack { values: Vec::new() }
    }

    pub fn push(&mut self, val: i32) {
        self.values.push(val);
    }

    pub fn pop(&mut self) {
        // Zadatak garantuje da stek nije prazan.
        self.values.pop();
    }

    pub fn top(&self) -> i32 {
        self.values[self.values.len() - 1]
    }

    pub fn get_min(&self) -> i32 {
        // Pregleda se svaki element: posle pop se ne zna koji je
        // sledeći najmanji, pa se ništa i ne pamti.
        *self.values.iter().min().unwrap()
    }
}

impl Default for MinStack {
    fn default() -> Self {
        Self::new()
    }
}
