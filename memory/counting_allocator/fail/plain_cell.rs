use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::Cell;

/// Brojač je u samom alokatoru, kao obično polje.
struct Counting {
    asked: Cell<usize>,
}

// SAFETY: sav posao radi System, sa istim argumentima.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        let asked = self.asked.get();
        self.asked.set(asked + 1);
        unsafe { System.alloc(layout) }
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        unsafe { System.dealloc(ptr, layout) }
    }
}

#[global_allocator]
static COUNTING: Counting = Counting {
    asked: Cell::new(0),
};

pub fn run(n: usize) -> usize {
    COUNTING.asked.set(n);
    std::thread::scope(|s| {
        s.spawn(|| Box::new(1));
        s.spawn(|| Box::new(2));
    });
    COUNTING.asked.get()
}
