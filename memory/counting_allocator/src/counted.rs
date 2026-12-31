use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::Cell;

// Koliko je zahteva bilo u ovoj niti, i koliko bajtova ukupno.
thread_local!(static ASKED: Cell<(usize, usize)> = const {
    Cell::new((0, 0))
});

/// Sistemski alokator, sa brojačem ispred.
struct Counting;

// SAFETY: sav posao radi System, sa istim argumentima.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        let (times, bytes) = ASKED.get();
        ASKED.set((times + 1, bytes + layout.size()));
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        unsafe { System.dealloc(ptr, layout) }
    }
}

// Od ovog reda svaki Vec, String i Box prolaze kroz njega.
#[global_allocator]
static COUNTING: Counting = Counting;

pub fn run(n: usize) -> String {
    ASKED.set((0, 0));
    let mut v: Vec<u32> = Vec::new();
    for x in 1..=n as u32 {
        v.push(x);
    }
    // Čita se pre format!, jer i on traži memoriju.
    let (asked, total) = ASKED.get();
    format!("{asked}, {total}")
}
