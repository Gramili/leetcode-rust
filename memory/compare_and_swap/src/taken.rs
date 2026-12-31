use std::sync::atomic::{AtomicU32, Ordering::SeqCst};
use std::thread;

pub fn run(moves: u32) -> String {
    let free = Stack::full();
    let seen = free.head.load(SeqCst);
    let below = free.next[seen as usize].load(SeqCst);
    // Dok glavna nit stoji, druga uzme nekoliko mesta.
    let held = thread::scope(|scope| {
        let other = scope.spawn(|| {
            let mut held = Vec::new();
            for _ in 0..moves {
                held.push(free.pop());
            }
            held
        });
        other.join().unwrap()
    });
    // Upiši below, ali samo ako je na vrhu još seen.
    let swap = free.head.compare_exchange(seen, below, SeqCst, SeqCst);
    let first = match swap {
        Ok(_) => seen,
        Err(_) => free.pop(),
    };
    format!("glavna: {first}, druga: {held:?}")
}

/// Pet mesta. Uz svako piše koje je slobodno ispod njega.
struct Stack {
    head: AtomicU32,
    next: [AtomicU32; 5],
}

impl Stack {
    /// Na vrhu je 0, a 5 znači da ispod nema ničega.
    fn full() -> Stack {
        let next = [1, 2, 3, 4, 5].map(AtomicU32::new);
        Stack {
            head: AtomicU32::new(0),
            next,
        }
    }

    fn pop(&self) -> u32 {
        loop {
            let top = self.head.load(SeqCst);
            let under = self.next[top as usize].load(SeqCst);
            let head = &self.head;
            if head.compare_exchange(top, under, SeqCst, SeqCst).is_ok() {
                return top;
            }
        }
    }
}
