//! Stek u Vec, i uz njega uređen multiskup vrednosti u BTreeMap
//! (vrednost -> koliko puta je na steku). Najmanji je prvi ključ.
use std::collections::BTreeMap;

pub struct MinStack {
    values: Vec<i32>,
    // Ista vrednost može biti na steku više puta, pa se broji.
    counts: BTreeMap<i32, u32>,
}

impl MinStack {
    pub fn new() -> Self {
        MinStack {
            values: Vec::new(),
            counts: BTreeMap::new(),
        }
    }

    pub fn push(&mut self, val: i32) {
        self.values.push(val);
        *self.counts.entry(val).or_insert(0) += 1;
    }

    pub fn pop(&mut self) {
        let Some(val) = self.values.pop() else {
            return;
        };
        // Skinuta vrednost se oduzme; ključ nestaje tek sa
        // poslednjim primerkom, inače bi min bio pogrešan.
        let count = self.counts.get_mut(&val).unwrap();
        *count -= 1;
        if *count == 0 {
            self.counts.remove(&val);
        }
    }

    pub fn top(&self) -> i32 {
        self.values[self.values.len() - 1]
    }

    pub fn get_min(&self) -> i32 {
        // Ključevi su uređeni, pa je prvi ujedno najmanji.
        *self.counts.first_key_value().unwrap().0
    }
}

impl Default for MinStack {
    fn default() -> Self {
        Self::new()
    }
}
