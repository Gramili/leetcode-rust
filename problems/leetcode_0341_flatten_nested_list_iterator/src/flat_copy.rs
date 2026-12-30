//! Sve unapred: konstruktor rekurzijom prepiše brojeve u niz.
//! Ukupno O(n); memorija O(n).

use leetcode_types::NestedInteger;

pub struct NestedIterator {
    // Svi brojevi redom kojim su zapisani. Spiskova više nema.
    values: Vec<i32>,
    // Mesto prvog koji još nije vraćen.
    next: usize,
}

impl NestedIterator {
    pub fn new(nested_list: Vec<NestedInteger>) -> Self {
        /// Dopiše sve brojeve iz jednog spiska, ma koliko duboko bili.
        fn collect(items: Vec<NestedInteger>, values: &mut Vec<i32>) {
            for item in items {
                match item {
                    NestedInteger::Int(number) => values.push(number),
                    // Unutrašnji spisak dopisuje u isti niz, pa red ostaje.
                    NestedInteger::List(inner) => collect(inner, values),
                }
            }
        }
        let mut values = Vec::new();
        collect(nested_list, &mut values);
        NestedIterator { values, next: 0 }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let value = self.values[self.next];
        self.next += 1;
        value
    }

    pub fn has_next(&self) -> bool {
        self.next < self.values.len()
    }
}
