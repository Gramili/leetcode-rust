//! Pamti samo brojeve, uređene, a opsege sastavlja tek kad neko pita.
//! add_num O(log n), get_intervals O(n); memorija O(n), n su različiti brojevi.

use std::collections::BTreeSet;

#[derive(Default)]
pub struct SummaryRanges {
    // Skup sam odbacuje ponovljen broj i drži ostale uređene.
    numbers: BTreeSet<i32>,
}

impl SummaryRanges {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_num(&mut self, value: i32) {
        self.numbers.insert(value);
    }

    pub fn get_intervals(&self) -> Vec<Vec<i32>> {
        let mut ranges: Vec<Vec<i32>> = Vec::new();
        // Brojevi stižu od najmanjeg, pa se gleda samo poslednji opseg.
        for &x in &self.numbers {
            match ranges.last_mut() {
                // Nadovezuje se tačno na njegov kraj: opseg se produži.
                Some(last) if last[1] + 1 == x => last[1] = x,
                // Između je rupa, ili opsega još nema: počinje nov.
                _ => ranges.push(vec![x, x]),
            }
        }
        ranges
    }
}
