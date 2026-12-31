use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::Cell;
use std::hint::black_box;

thread_local!(pub static ZEROED: Cell<usize> = const { Cell::new(0) });

/// Radi isto što i sistemski alokator, a uz to broji zahteve
/// za blokom u kome su već nule.
struct Watching;

// SAFETY: sav posao radi System, sa istim argumentima.
unsafe impl GlobalAlloc for Watching {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        unsafe { System.alloc(layout) }
    }
    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        ZEROED.set(ZEROED.get() + 1);
        unsafe { System.alloc_zeroed(layout) }
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        unsafe { System.dealloc(ptr, layout) }
    }
}

#[global_allocator]
static WATCHING: Watching = Watching;

/// Sopstveni tip oko broja.
#[derive(Clone)]
pub struct Points(pub u32);

pub fn run(n: usize) -> String {
    ZEROED.set(0);
    let a = vec![0u32; 4];
    // Vrednost se sazna tek dok program radi.
    let over = n.saturating_sub(3) as u32;
    let b = vec![over; 4];
    let c = vec![-0.0f32; 4];
    let d = vec![Points(0); 4];
    // Bez ovoga bi prevodilac smeo da izbaci nizove.
    black_box((&a, &b, &c, &d));
    format!("{} od 4", ZEROED.get())
}
