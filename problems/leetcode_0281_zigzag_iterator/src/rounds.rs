//! Krug po krug: nizovi stoje na mestu, a potrošeni se izbace na kraju
//! kruga. Svaki next u proseku O(1), ukupno O(n); memorija O(k).

use std::vec::IntoIter;

pub struct ZigzagIterator {
    // Ostaci nizova. Od mesta turn do kraja nijedan nije prazan.
    lists: Vec<IntoIter<i32>>,
    // Ko je na redu u ovom krugu.
    turn: usize,
    // Da li se u ovom krugu neki niz potrošio.
    spent: bool,
}

impl ZigzagIterator {
    pub fn new(v1: Vec<i32>, v2: Vec<i32>) -> Self {
        Self::from_lists(vec![v1, v2])
    }

    /// Dodatno pitanje: bilo koliko nizova.
    pub fn from_lists(lists: Vec<Vec<i32>>) -> Self {
        let lists = lists.into_iter().map(Vec::into_iter);
        let mut iterator = ZigzagIterator {
            lists: lists.collect(),
            turn: 0,
            spent: false,
        };
        // Prazan niz ne sme ni da uđe u prvi krug.
        iterator.drop_spent();
        iterator
    }

    /// Ostaju samo nizovi koji još imaju šta da daju, istim redom.
    fn drop_spent(&mut self) {
        self.lists.retain(|list| list.len() > 0);
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        let list = &mut self.lists[self.turn];
        let value = list.next().expect("next samo kad ima još");
        if list.len() == 0 {
            // Još se ne izbacuje: ostali bi morali da se pomeraju.
            self.spent = true;
        }
        self.turn += 1;
        if self.turn == self.lists.len() {
            // Kraj kruga. Čisti se samo ako ima šta.
            if self.spent {
                self.drop_spent();
                self.spent = false;
            }
            self.turn = 0;
        }
        value
    }

    pub fn has_next(&self) -> bool {
        !self.lists.is_empty()
    }
}
