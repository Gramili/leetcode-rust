//! Alokator koji oslobađanje memorije odlaže dok traje merenje.
//!
//! LeetCode potpis `Vec<Vec<i32>>` znači da rešenje oslobađa svaku tačku posebno.
//! Kad samo rešenje pročita svaku tačku jednom, to oslobađanje je skuplje
//! od njega i sakrije razliku koja se meri.

use std::alloc::{GlobalAlloc, Layout, System};
use std::ptr::null_mut;
use std::sync::atomic::{AtomicPtr, AtomicUsize, Ordering::Relaxed};

const ROOM: usize = 16_384;
/// Koliko blokova čeka; `ROOM` znači da odlaganje nije uključeno.
static COUNT: AtomicUsize = AtomicUsize::new(ROOM);
static BLOCKS: [AtomicPtr<u8>; ROOM] = [const { AtomicPtr::new(null_mut()) }; ROOM];
static SIZES: [AtomicUsize; ROOM] = [const { AtomicUsize::new(0) }; ROOM];
static ALIGNS: [AtomicUsize; ROOM] = [const { AtomicUsize::new(0) }; ROOM];

/// Uključuje se u `examples/bench.rs` sa
/// `#[global_allocator] static ALLOCATOR: DelayedFree = DelayedFree;`.
/// Predviđen je za programe sa jednom niti.
pub struct DelayedFree;

// SAFETY: zauzimanje ide pravo sistemskom alokatoru. Oslobađanje se ili odmah
// prosledi, ili se zapamti sa istim rasporedom i prosledi kasnije, jednom.
unsafe impl GlobalAlloc for DelayedFree {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        unsafe { System.alloc(layout) }
    }

    unsafe fn dealloc(&self, block: *mut u8, layout: Layout) {
        let at = COUNT.load(Relaxed);
        if at >= ROOM {
            return unsafe { System.dealloc(block, layout) };
        }
        BLOCKS[at].store(block, Relaxed);
        SIZES[at].store(layout.size(), Relaxed);
        ALIGNS[at].store(layout.align(), Relaxed);
        COUNT.store(at + 1, Relaxed);
    }
}

/// Pokreni `run`, a sve što on oslobodi vrati sistemu tek posle njega.
pub fn without_free<R>(run: impl FnOnce() -> R) -> R {
    COUNT.store(0, Relaxed);
    let result = run();
    let waiting = COUNT.swap(ROOM, Relaxed);
    for at in 0..waiting {
        let (size, align) = (SIZES[at].load(Relaxed), ALIGNS[at].load(Relaxed));
        // SAFETY: blok i raspored su zapamćeni u `dealloc`, a brojač je vraćen,
        // pa se nijedan blok ne oslobađa dvaput.
        unsafe {
            let layout = Layout::from_size_align_unchecked(size, align);
            System.dealloc(BLOCKS[at].load(Relaxed), layout);
        }
    }
    result
}
