//! Stek otvorenih spiskova: za svaki nivo jedan iterator koji pamti mesto.
//! Ukupno O(n); memorija O(d), gde je d najveća dubina.

use leetcode_types::NestedInteger;
use std::mem::replace;
use std::vec::IntoIter;

pub struct NestedIterator {
    // Najdublji otvoren spisak. Iterator pamti dokle je pročitan.
    current: IntoIter<NestedInteger>,
    // Spiskovi oko njega, od spoljnog ka unutra; čekaju nastavak.
    outer: Vec<IntoIter<NestedInteger>>,
    // Broj koji je has_next već našao, a next ga još nije vratio.
    waiting: Option<i32>,
}

impl NestedIterator {
    pub fn new(nested_list: Vec<NestedInteger>) -> Self {
        // Otvoren je samo spoljni spisak, i nijedna stavka nije pročitana.
        NestedIterator {
            current: nested_list.into_iter(),
            outer: Vec::new(),
            waiting: None,
        }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        // take isprazni polje; ako je bilo prazno, broj se traži sada.
        let found = self.waiting.take().or_else(|| self.find());
        found.expect("next samo kad ima još")
    }

    pub fn has_next(&mut self) -> bool {
        // Traži samo ako broj već ne čeka od prošlog pitanja.
        if self.waiting.is_none() {
            self.waiting = self.find();
        }
        self.waiting.is_some()
    }

    /// Čita dalje do prvog broja. None znači da ih više nema.
    fn find(&mut self) -> Option<i32> {
        loop {
            match self.current.next() {
                Some(NestedInteger::Int(number)) => return Some(number),
                Some(NestedInteger::List(inner)) => {
                    // Unutrašnji postaje tekući, a dosadašnji ide na stek.
                    let around = replace(&mut self.current, inner.into_iter());
                    self.outer.push(around);
                }
                // Kraj spiska: nastavlja se onaj oko njega, ako ga ima.
                None => self.current = self.outer.pop()?,
            }
        }
    }
}
