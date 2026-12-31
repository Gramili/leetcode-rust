use std::sync::atomic::{AtomicU32, AtomicU64, Ordering::SeqCst};
use std::thread;

pub fn run(moves: u32) -> String {
    let free = Stack::full();
    let seen = free.head.load(SeqCst);
    let (version, place) = unpack(seen);
    let below = free.next[place as usize].load(SeqCst);
    // Isto zastajanje, i isti potezi druge niti.
    let held = thread::scope(|scope| {
        let other = scope.spawn(|| second(&free, moves));
        other.join().unwrap()
    });
    let new = pack(version.wrapping_add(1), below);
    let first = if free.swap(seen, new) {
        place
    } else {
        free.pop()
    };
    let again = free.pop();
    format!("glavna: {first} i {again}, druga: {held:?}")
}

/// Verzija u gornja 32 bita, mesto u donja 32.
fn pack(version: u32, place: u32) -> u64 {
    u64::from(version) << 32 | u64::from(place)
}

fn unpack(head: u64) -> (u32, u32) {
    ((head >> 32) as u32, head as u32)
}

/// Druga nit uzme 0, 1 i 2, pa vrati 0. Stane posle `moves` poteza.
fn second(free: &Stack, moves: u32) -> Vec<u32> {
    let mut held = Vec::new();
    for _ in 0..moves.min(3) {
        held.push(free.pop());
    }
    if moves > 3 {
        free.push(held.remove(0));
    }
    held
}

/// Pet mesta, a uz vrh i broj izmena.
pub struct Stack {
    head: AtomicU64,
    next: [AtomicU32; 5],
}

impl Stack {
    pub fn full() -> Stack {
        let next = [1, 2, 3, 4, 5].map(AtomicU32::new);
        Stack {
            head: AtomicU64::new(pack(0, 0)),
            next,
        }
    }

    pub fn pop(&self) -> u32 {
        loop {
            let top = self.head.load(SeqCst);
            let (v, place) = unpack(top);
            let under = self.next[place as usize].load(SeqCst);
            if self.swap(top, pack(v.wrapping_add(1), under)) {
                return place;
            }
        }
    }

    pub fn push(&self, place: u32) {
        loop {
            let top = self.head.load(SeqCst);
            let (v, old) = unpack(top);
            self.next[place as usize].store(old, SeqCst);
            if self.swap(top, pack(v.wrapping_add(1), place)) {
                return;
            }
        }
    }

    fn swap(&self, old: u64, new: u64) -> bool {
        self.head.compare_exchange(old, new, SeqCst, SeqCst).is_ok()
    }
}
