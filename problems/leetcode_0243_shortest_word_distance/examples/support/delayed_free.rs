//! Alokator koji oslobađanje memorije odlaže dok traje merenje.
//!
//! LeetCode potpis `words: Vec<String>` znači da rešenje na kraju oslobađa
//! svaku reč posebno, a to traje duže od samog traženja i sakrije razliku.
//!
//! Isti cilj ima i `delayed_free.rs` u zadatku 0034, ali on pamti najviše
//! 4096 blokova. Ovde ih ima na desetine hiljada, pa svaki blok koji čeka
//! sam pamti sledećeg: beleška se upiše u njegovu, već slobodnu, memoriju.

use std::alloc::{GlobalAlloc, Layout, System};
use std::ptr::null_mut;
use std::sync::atomic::{AtomicBool, AtomicPtr, Ordering::Relaxed};

struct Note {
    next: *mut Note,
    layout: Layout,
}

static DELAY: AtomicBool = AtomicBool::new(false);
static WAITING: AtomicPtr<Note> = AtomicPtr::new(null_mut());

/// Svaki blok je dovoljno velik i poravnat da u njega stane beleška.
fn roomy(layout: Layout) -> Layout {
    let note = Layout::new::<Note>();
    let size = layout.size().max(note.size());
    let align = layout.align().max(note.align());
    // SAFETY: poravnanje je stepen dvojke, a veličina je mala.
    unsafe { Layout::from_size_align_unchecked(size, align) }
}

/// Uključuje se u `examples/bench.rs` sa
/// `#[global_allocator] static ALLOCATOR: DelayedFree = DelayedFree;`.
/// Predviđen je za programe sa jednom niti.
pub struct DelayedFree;

// SAFETY: zauzimanje i oslobađanje idu sistemskom alokatoru sa istim,
// uvećanim rasporedom. Odloženi blok se oslobađa kasnije, tačno jednom.
unsafe impl GlobalAlloc for DelayedFree {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        unsafe { System.alloc(roomy(layout)) }
    }

    unsafe fn dealloc(&self, block: *mut u8, layout: Layout) {
        let layout = roomy(layout);
        if !DELAY.load(Relaxed) {
            return unsafe { System.dealloc(block, layout) };
        }
        let note = block.cast::<Note>();
        let next = WAITING.load(Relaxed);
        unsafe { note.write(Note { next, layout }) };
        WAITING.store(note, Relaxed);
    }
}

/// Pokreni `run`, a sve što on oslobodi vrati sistemu tek posle njega.
pub fn without_free<R>(run: impl FnOnce() -> R) -> R {
    DELAY.store(true, Relaxed);
    let result = run();
    DELAY.store(false, Relaxed);
    let mut at = WAITING.swap(null_mut(), Relaxed);
    while !at.is_null() {
        // SAFETY: belešku je upisao `dealloc`; čita se pre oslobađanja bloka.
        unsafe {
            let Note { next, layout } = at.read();
            System.dealloc(at.cast(), layout);
            at = next;
        }
    }
    result
}
