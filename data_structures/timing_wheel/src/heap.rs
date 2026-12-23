//! Gomila po trenutku isteka: otkazan tajmer se samo označi, a njegov zapis
//! ostaje u gomili dok mu ne prođe vreme.
//! set O(log z), cancel O(1), advance O(log z) po zapisu; z je broj zapisa.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub struct Heap {
    /// Najraniji istek je na vrhu.
    heap: BinaryHeap<Reverse<(u64, usize)>>,
    /// Kada ističe tajmer sa tim brojem; `None` ako nije postavljen.
    timers: Vec<Option<u64>>,
}

impl Heap {
    /// Tajmeri su brojevi od 0 do `count`, bez `count`.
    pub fn new(count: usize) -> Self {
        Self {
            heap: BinaryHeap::new(),
            timers: vec![None; count],
        }
    }

    /// Postavi tajmer da istekne u trenutku `at`, ili ga pomeri.
    pub fn set(&mut self, id: usize, at: u64) {
        self.timers[id] = Some(at);
        self.heap.push(Reverse((at, id)));
    }

    pub fn cancel(&mut self, id: usize) {
        // Gomila ne zna gde je zapis, pa on ostaje unutra.
        self.timers[id] = None;
    }

    /// Pomeri sat na `to`, i u `out` upiši sve što je isteklo.
    pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {
        while let Some(&Reverse((at, id))) = self.heap.peek() {
            if at > to {
                break;
            }
            self.heap.pop();
            // Otkazan ili pomeren tajmer se ne slaže sa zapisom.
            if self.timers[id] == Some(at) {
                self.timers[id] = None;
                out.push(id);
            }
        }
    }

    /// Broj zapisa u gomili, zajedno sa otkazanim.
    pub fn records(&self) -> usize {
        self.heap.len()
    }
}
