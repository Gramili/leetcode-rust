//! Stek stavki: otvoren spisak se na stek prepiše otpozadi.
//! Ukupno O(n); memorija O(n).

use leetcode_types::NestedInteger;

pub struct NestedIterator {
    // Sve što još nije vraćeno; sledeća stavka je na vrhu, dakle na kraju.
    stack: Vec<NestedInteger>,
}

impl NestedIterator {
    pub fn new(nested_list: Vec<NestedInteger>) -> Self {
        let mut stack = nested_list;
        // Na vrhu mora da bude prva stavka, a ne poslednja.
        stack.reverse();
        NestedIterator { stack }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        // Ko nije pitao has_next, i dalje može da zatekne spisak na vrhu.
        self.open_top();
        match self.stack.pop() {
            Some(NestedInteger::Int(number)) => number,
            _ => panic!("next samo kad ima još"),
        }
    }

    pub fn has_next(&mut self) -> bool {
        self.open_top();
        // Posle otvaranja je na vrhu broj, ili je stek prazan.
        !self.stack.is_empty()
    }

    /// Dok je na vrhu spisak, zameni ga njegovim stavkama.
    fn open_top(&mut self) {
        // Petlja, a ne jedan if: u spisku prvi može opet da bude spisak.
        while let Some(NestedInteger::List(_)) = self.stack.last() {
            if let Some(NestedInteger::List(inner)) = self.stack.pop() {
                // Prazan spisak ne doda ništa, i tako nestane.
                self.stack.extend(inner.into_iter().rev());
            }
        }
    }
}
