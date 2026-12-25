//! Reusing a Vec: šta ostane kad se niz isprazni, i kad to više ne treba.
//!
//! Niz predat u prvom krugu ne postoji u drugom:
//! ```compile_fail,E0382
//! let mut all: Vec<Vec<i32>> = Vec::new();
//! let mut v = Vec::new();
//! for x in 0..2 {
//!     v.push(x);
//!     all.push(v);
//! }
//! ```
//! ```
//! let mut all: Vec<Vec<i32>> = Vec::new();
//! let mut v = Vec::new();
//! for x in 0..2 {
//!     v.push(x);
//!     all.push(std::mem::take(&mut v));
//! }
//! assert_eq!(all, [[0], [1]]);
//! ```

pub mod cleared;
pub mod fresh;
pub mod shrunk;
pub mod taken;

/// Broji šta je ova nit tražila i oslobodila.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    /// Traženo, premešteno ili smanjeno (`realloc`), oslobođeno.
    type Seen = (usize, usize, usize);
    thread_local!(static SEEN: Cell<Seen> = const { Cell::new((0, 0, 0)) });

    struct Counting;
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, r, f)| (a + 1, r, f)));
            unsafe { System.alloc(layout) }
        }
        unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, size: usize) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, r, f)| (a, r + 1, f)));
            unsafe { System.realloc(ptr, layout, size) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            SEEN.with(|s| s.update(|(a, r, f)| (a, r, f + 1)));
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat i ono što je za to vreme brojano.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, Seen) {
        SEEN.set((0, 0, 0));
        let out = work();
        (out, SEEN.get())
    }
}

#[cfg(test)]
mod tests {
    use super::heap::count;
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(fresh::run(5), 31);
        assert_eq!(cleared::run(5), 31);
        assert_eq!(shrunk::run(5), 4);
        assert_eq!(taken::run(5), 5);
    }

    /// Tri kruga: tri traženja sa novim nizom, jedno sa istim.
    #[test]
    fn three_blocks_or_one() {
        for n in 2..=8 {
            assert_eq!(count(|| fresh::run(n)).1, (3, 0, 3));
            assert_eq!(count(|| cleared::run(n)).1, (1, 0, 1));
            assert_eq!(fresh::run(n), cleared::run(n));
        }
    }

    /// Brojke sa slika: `collect` i `extend` nad opsegom.
    #[test]
    fn capacities() {
        for n in 2..=8 {
            let v: Vec<usize> = (1..=n).collect();
            assert_eq!(v.capacity(), n);
            let mut v: Vec<usize> = Vec::new();
            v.extend(1..=n);
            assert_eq!(v.capacity(), n.max(4));
        }
    }

    /// `clear` ostavlja i mesto i adresu.
    #[test]
    fn clear_keeps_the_block() {
        let mut v = vec![1, 2, 3, 4, 5];
        let (at, cap) = (v.as_ptr(), v.capacity());
        v.clear();
        v.push(7);
        assert_eq!((v.len(), v.capacity(), v.as_ptr()), (1, cap, at));
    }

    /// Prazan niz tekstova zadrži svoj blok, ali tekstove pusti.
    #[test]
    fn clear_drops_the_elements() {
        let mut v = vec![String::from("a"), String::from("b")];
        let (_, seen) = count(|| v.clear());
        assert_eq!((seen, v.capacity()), ((0, 0, 2), 2));
    }

    /// `shrink_to_fit` je jedan poziv `realloc`; bez viška ne radi ništa.
    #[test]
    fn shrinking() {
        assert_eq!(count(|| shrunk::run(5)).1, (1, 1, 1));
        let mut v = Vec::with_capacity(8);
        v.extend([1, 2]);
        let (_, seen) = count(|| v.shrink_to(4));
        assert_eq!((seen, v.capacity()), ((0, 1, 0), 4));
        v.extend([3, 4]);
        assert_eq!(count(|| v.shrink_to_fit()).1, (0, 0, 0));
        // Prazan niz vrati ceo blok.
        v.clear();
        let (_, seen) = count(|| v.shrink_to_fit());
        assert_eq!((seen, v.capacity()), ((0, 0, 1), 0));
    }

    /// Posle `take` se mesto traži opet, i to za četiri broja.
    #[test]
    fn take_leaves_nothing_behind() {
        let mut v = vec![1usize, 2, 3, 4, 5];
        let at = v.as_ptr();
        let (done, seen) = count(|| std::mem::take(&mut v));
        assert_eq!((done.as_ptr(), seen), (at, (0, 0, 0)));
        assert_eq!((v.len(), v.capacity()), (0, 0));
        v.push(7);
        assert_eq!(v.capacity(), 4);
        assert_eq!(count(|| taken::run(5)).1, (2, 0, 2));
    }

    /// Isto ponašanje imaju i druge kolekcije.
    #[test]
    fn other_collections_keep_the_room_too() {
        use std::collections::{HashMap, HashSet, VecDeque};
        let mut text = String::from("mapa");
        let mut map = HashMap::from([(1, 1), (2, 2)]);
        let mut set = HashSet::from([1, 2]);
        let mut queue = VecDeque::from([1, 2]);
        let all = (text.capacity(), map.capacity(), set.capacity());
        let line = queue.capacity();
        let (_, seen) = count(|| {
            text.clear();
            map.clear();
            set.clear();
            queue.clear();
        });
        assert_eq!(seen, (0, 0, 0));
        assert_eq!((text.capacity(), map.capacity(), set.capacity()), all);
        assert_eq!(queue.capacity(), line);
        map.shrink_to_fit();
        set.shrink_to_fit();
        queue.shrink_to_fit();
        text.shrink_to_fit();
        assert_eq!((text.capacity(), map.capacity(), set.capacity()), (0, 0, 0));
        assert_eq!(queue.capacity(), 0);
    }

    /// Kopija dobija tačno koliko joj treba, a original zadrži svoje.
    #[test]
    fn a_clone_has_no_spare_room() {
        let mut v: Vec<usize> = Vec::with_capacity(100);
        v.extend([1, 2, 3]);
        let out = v.clone();
        v.clear();
        assert_eq!((out.capacity(), v.capacity()), (3, 100));
    }

    /// `clone_from` prepisuje u postojeći blok, kad u njega staje.
    #[test]
    fn clone_from_uses_the_old_block() {
        let from = vec![1, 2, 3];
        let mut to = vec![0; 5];
        let (_, seen) = count(|| to.clone_from(&from));
        assert_eq!((seen, to.capacity()), ((0, 0, 0), 5));
        assert_eq!(to, from);
    }
}
