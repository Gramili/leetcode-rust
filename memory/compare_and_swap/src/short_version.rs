use std::sync::atomic::{AtomicU32, Ordering::SeqCst};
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
    let new = pack(version + 1, below);
    let first = if free.swap(seen, new) {
        place
    } else {
        free.pop()
    };
    let again = free.pop();
    format!("glavna: {first} i {again}, druga: {held:?}")
}

/// Verzija u gornja 2 bita, mesto u donjih 30. Posle 3 opet dolazi 0.
fn pack(version: u32, place: u32) -> u32 {
    (version % 4) << 30 | place
}

fn unpack(head: u32) -> (u32, u32) {
    (head >> 30, head & 0x3FFF_FFFF)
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
    head: AtomicU32,
    next: [AtomicU32; 5],
}

impl Stack {
    pub fn full() -> Stack {
        let next = [1, 2, 3, 4, 5].map(AtomicU32::new);
        Stack {
            head: AtomicU32::new(pack(0, 0)),
            next,
        }
    }

    pub fn pop(&self) -> u32 {
        loop {
            let top = self.head.load(SeqCst);
            let (v, place) = unpack(top);
            let under = self.next[place as usize].load(SeqCst);
            if self.swap(top, pack(v + 1, under)) {
                return place;
            }
        }
    }

    pub fn push(&self, place: u32) {
        loop {
            let top = self.head.load(SeqCst);
            let (v, old) = unpack(top);
            self.next[place as usize].store(old, SeqCst);
            if self.swap(top, pack(v + 1, place)) {
                return;
            }
        }
    }

    fn swap(&self, old: u32, new: u32) -> bool {
        self.head.compare_exchange(old, new, SeqCst, SeqCst).is_ok()
    }
}
