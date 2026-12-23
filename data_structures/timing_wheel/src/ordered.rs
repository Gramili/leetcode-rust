//! Uređen skup parova (trenutak, tajmer): otkazan tajmer stvarno izlazi.
//! set O(log n), cancel O(log n), advance O(log n) po isteklom.

use std::collections::BTreeSet;

pub struct Ordered {
    /// `BTreeSet` je `BTreeMap` bez vrednosti; prvi je najraniji.
    order: BTreeSet<(u64, usize)>,
    /// Kada ističe tajmer sa tim brojem; `None` ako nije postavljen.
    timers: Vec<Option<u64>>,
}

impl Ordered {
    pub fn new(count: usize) -> Self {
        Self {
            order: BTreeSet::new(),
            timers: vec![None; count],
        }
    }

    /// Postavi tajmer da istekne u trenutku `at`, ili ga pomeri.
    pub fn set(&mut self, id: usize, at: u64) {
        self.cancel(id);
        self.timers[id] = Some(at);
        self.order.insert((at, id));
    }

    pub fn cancel(&mut self, id: usize) {
        if let Some(at) = self.timers[id].take() {
            // Par se traži od korena, iako mu znamo i vreme i broj.
            self.order.remove(&(at, id));
        }
    }

    /// Pomeri sat na `to`, i u `out` upiši sve što je isteklo.
    pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {
        while let Some(&(at, id)) = self.order.first() {
            if at > to {
                break;
            }
            self.order.pop_first();
            self.timers[id] = None;
            out.push(id);
        }
    }
}
