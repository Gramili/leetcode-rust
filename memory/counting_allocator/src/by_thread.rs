use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::Cell;
use std::hint::black_box;
use std::sync::Barrier;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};
use std::thread;

/// Jedan brojač za ceo program.
static ALL: AtomicUsize = AtomicUsize::new(0);
// Po jedan brojač za svaku nit.
thread_local!(static MINE: Cell<usize> = const { Cell::new(0) });

struct Counting;

// SAFETY: sav posao radi System, sa istim argumentima.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        ALL.fetch_add(1, Relaxed);
        MINE.set(MINE.get() + 1);
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        unsafe { System.dealloc(ptr, layout) }
    }
}

#[global_allocator]
static COUNTING: Counting = Counting;

/// Glavna nit meri jedan svoj blok. Druga za to vreme traži n.
pub fn run(n: usize) -> String {
    let gate = Barrier::new(2);
    thread::scope(|s| {
        s.spawn(|| {
            // Nit je krenula; svi blokovi za njen početak su iza nas.
            gate.wait();
            gate.wait();
            for x in 0..n {
                drop(black_box(Box::new(x)));
            }
            gate.wait();
        });
        gate.wait();
        let (all, mine) = (ALL.load(Relaxed), MINE.get());
        gate.wait();
        let v = black_box(vec![1u8, 2, 3]);
        gate.wait();
        let all = ALL.load(Relaxed) - all;
        let mine = MINE.get() - mine;
        drop(v);
        format!("{all}, {mine}")
    })
}
