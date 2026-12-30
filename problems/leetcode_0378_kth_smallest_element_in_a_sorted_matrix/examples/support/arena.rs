//! Alokator kod kog oslobađanje ulaza skoro ništa ne košta.
//!
//! Tabela od sto redova je sto jedan blok memorije, a LeetCode potpis
//! `matrix: Vec<Vec<i32>>` znači da ih rešenje na kraju sve oslobodi. To
//! traje mnogo duže od same pretrage i sakrije razliku koja se meri. Zato
//! se ulazi prave u jednom velikom komadu, koji se prazni odjednom.

use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::UnsafeCell;
use std::sync::atomic::{AtomicUsize, Ordering::Relaxed};

const ROOM: usize = 16 << 20;

#[repr(align(64))]
struct Room(UnsafeCell<[u8; ROOM]>);
// SAFETY: program za merenje ima samo jednu nit.
unsafe impl Sync for Room {}

static MEMORY: Room = Room(UnsafeCell::new([0; ROOM]));
/// Koliko je zauzeto; `ROOM` znači da se komad trenutno ne koristi.
static USED: AtomicUsize = AtomicUsize::new(ROOM);

/// Uključuje se u `examples/bench.rs` sa
/// `#[global_allocator] static ALLOCATOR: Arena = Arena;`.
pub struct Arena;

// SAFETY: blokovi iz komada se ne preklapaju, jer `USED` samo raste dok se
// ulazi prave. Sve ostalo ide pravo sistemskom alokatoru.
unsafe impl GlobalAlloc for Arena {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        let used = USED.load(Relaxed);
        if used >= ROOM {
            return unsafe { System.alloc(layout) };
        }
        let start = used.next_multiple_of(layout.align().max(16));
        let end = start + layout.size();
        assert!(end < ROOM, "ulazi ne staju u komad");
        USED.store(end, Relaxed);
        unsafe { MEMORY.0.get().cast::<u8>().add(start) }
    }

    unsafe fn dealloc(&self, block: *mut u8, layout: Layout) {
        // Blok iz komada se ne vraća pojedinačno.
        let offset = (block as usize).wrapping_sub(MEMORY.0.get() as usize);
        if offset >= ROOM {
            unsafe { System.dealloc(block, layout) };
        }
    }
}

/// Pokreni `build`, a sve što on zauzme uzmi iz komada, od njegovog početka.
/// Ono što je napravljeno prošlim pozivom pre toga mora da bude odbačeno.
pub fn in_arena<R>(build: impl FnOnce() -> R) -> R {
    USED.store(0, Relaxed);
    let result = build();
    USED.store(ROOM, Relaxed);
    result
}
