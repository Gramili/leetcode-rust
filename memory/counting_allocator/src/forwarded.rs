use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::Cell;

/// Šta je ova nit tražila od alokatora.
#[derive(Clone, Copy, Default)]
pub struct Asked {
    pub new: usize,
    pub zeroed: usize,
    pub resized: usize,
}

thread_local!(static ASKED: Cell<Asked> = const {
    Cell::new(Asked { new: 0, zeroed: 0, resized: 0 })
});

fn count(add: impl FnOnce(&mut Asked)) {
    let mut asked = ASKED.get();
    add(&mut asked);
    ASKED.set(asked);
}

/// Svaka od četiri funkcije se prosleđuje svojoj pravoj.
struct Counting;

// SAFETY: sav posao radi System, sa istim argumentima.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        count(|a| a.new += 1);
        unsafe { System.alloc(layout) }
    }
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        count(|a| a.zeroed += 1);
        unsafe { System.alloc_zeroed(layout) }
    }
    unsafe fn realloc(&self, p: *mut u8, l: Layout, n: usize) -> *mut u8 {
        count(|a| a.resized += 1);
        unsafe { System.realloc(p, l, n) }
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        unsafe { System.dealloc(ptr, layout) }
    }
}

#[global_allocator]
static COUNTING: Counting = Counting;

/// Izvrši posao i vrati šta je za to vreme traženo.
pub fn asked<T>(work: impl FnOnce() -> T) -> (T, Asked) {
    ASKED.set(Asked::default());
    let made = work();
    (made, ASKED.get())
}

pub fn run(n: usize) -> String {
    let (_v, asked) = asked(|| {
        let mut v: Vec<u32> = Vec::new();
        for x in 1..=n as u32 {
            v.push(x);
        }
        v
    });
    format!("{} + {}", asked.new, asked.resized)
}
