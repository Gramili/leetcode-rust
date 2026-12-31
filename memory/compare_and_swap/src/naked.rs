use std::sync::atomic::{AtomicU32, Ordering::SeqCst};
use std::thread;

pub fn run(moves: u32) -> String {
    let free = Stack::full();
    let seen = free.head.load(SeqCst);
    let below = free.next[seen as usize].load(SeqCst);
    // Ovde glavna nit zastane, a druga uradi sve svoje.
    let held = thread::scope(|scope| {
        let other = scope.spawn(|| second(&free, moves));
        other.join().unwrap()
    });
    // Na vrhu je opet isti broj. Da li je i spisak isti?
    let first = if free.swap(seen, below) {
        seen
    } else {
        free.pop()
    };
    let again = free.pop();
    format!("glavna: {first} i {again}, druga: {held:?}")
}

/// Druga nit uzme 0, 1 i 2, pa vrati 0. Stane posle `moves` poteza.
pub fn second(free: &Stack, moves: u32) -> Vec<u32> {
    let mut held = Vec::new();
    for _ in 0..moves.min(3) {
        held.push(free.pop());
    }
    if moves > 3 {
        free.push(held.remove(0));
    }
    held
}

/// Pet mesta. Uz svako piše koje je slobodno ispod njega.
pub struct Stack {
    head: AtomicU32,
    next: [AtomicU32; 5],
}

impl Stack {
    pub fn full() -> Stack {
        let next = [1, 2, 3, 4, 5].map(AtomicU32::new);
        Stack {
            head: AtomicU32::new(0),
            next,
        }
    }

    pub fn pop(&self) -> u32 {
        loop {
            let top = self.head.load(SeqCst);
            let under = self.next[top as usize].load(SeqCst);
            if self.swap(top, under) {
                return top;
            }
        }
    }

    pub fn push(&self, place: u32) {
        loop {
            let top = self.head.load(SeqCst);
            self.next[place as usize].store(top, SeqCst);
            if self.swap(top, place) {
                return;
            }
        }
    }

    /// Upiše nov vrh samo ako je na njemu još stari.
    fn swap(&self, old: u32, new: u32) -> bool {
        self.head.compare_exchange(old, new, SeqCst, SeqCst).is_ok()
    }
}
