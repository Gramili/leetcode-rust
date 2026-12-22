//! Jedan broj po elementu: razlika vrednosti i najmanjeg pre nje.
//! Negativna razlika znači da je element postao nov najmanji.

pub struct MinStack {
    // val - (najmanji pre ovog elementa), u i64: razlika dva
    // i32 broja može biti skoro 2^32 i ne staje u i32.
    diffs: Vec<i64>,
    // Najmanji na celom steku; za prazan stek nebitan.
    min: i64,
}

impl MinStack {
    pub fn new() -> Self {
        MinStack {
            diffs: Vec::new(),
            min: 0,
        }
    }

    pub fn push(&mut self, val: i32) {
        let val = i64::from(val);
        if self.diffs.is_empty() {
            // Prvi element je sam svoj najmanji: razlika 0.
            self.min = val;
            self.diffs.push(0);
            return;
        }
        self.diffs.push(val - self.min);
        if val < self.min {
            // Stari najmanji nije izgubljen: on je val - razlika.
            self.min = val;
        }
    }

    pub fn pop(&mut self) {
        let Some(diff) = self.diffs.pop() else {
            return;
        };
        if diff < 0 {
            // Skida se baš najmanji, pa se vraća onaj pre njega:
            // diff = val - stari, a val je trenutni min.
            self.min -= diff;
        }
    }

    pub fn top(&self) -> i32 {
        let diff = self.diffs[self.diffs.len() - 1];
        // Negativna razlika: vrh je sam najmanji. Inače je
        // vrh najmanji uvećan za razliku.
        let val = if diff < 0 { self.min } else { self.min + diff };
        val as i32
    }

    pub fn get_min(&self) -> i32 {
        self.min as i32
    }
}

impl Default for MinStack {
    fn default() -> Self {
        Self::new()
    }
}
