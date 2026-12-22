//! Red nizova: prvi da broj i, ako ima još, ode na kraj reda.
//! Svaki next O(1), ukupno O(n); memorija O(k).

use std::collections::VecDeque;
use std::vec::IntoIter;

pub struct ZigzagIterator {
    // Ostaci nizova, redom kojim dolaze na red. Nijedan nije prazan.
    waiting: VecDeque<IntoIter<i32>>,
}

impl ZigzagIterator {
    pub fn new(v1: Vec<i32>, v2: Vec<i32>) -> Self {
        Self::from_lists(vec![v1, v2])
    }

    /// Dodatno pitanje: bilo koliko nizova.
    pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {
        let waiting = lists
            .into_iter()
            .map(Vec::into_iter)
            // Prazan niz ne sme ni da uđe u red.
            .filter(|list| list.len() > 0)
            .collect();
        ZigzagIterator { waiting }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let mut list = self.waiting.pop_front().expect("ima još brojeva");
        let value = list.next().expect("u redu nema praznih");
        // Potrošen niz se ne vraća u red, pa ga niko više ne sreće.
        if list.len() > 0 {
            self.waiting.push_back(list);
        }
        value
    }

    pub fn has_next(&self) -> bool {
        !self.waiting.is_empty()
    }
}
