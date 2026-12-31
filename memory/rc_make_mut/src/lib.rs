//! Rc::make_mut and copy on write: kopija samo kad ima još vlasnika.
//!
//! Dok traje izmena, novi vlasnik ne može da nastane:
//! ```compile_fail,E0502
//! use std::rc::Rc;
//! let mut a = Rc::new(vec![3, 1, 4]);
//! let edit = Rc::make_mut(&mut a);
//! let b = Rc::clone(&a);
//! edit[0] += 1;
//! println!("{b:?}");
//! ```
//! Tip iza `Rc` mora da ume da se kopira:
//! ```compile_fail,E0277
//! use std::rc::Rc;
//! struct Log(Vec<i32>);
//! let mut a = Rc::new(Log(vec![3, 1, 4]));
//! Rc::make_mut(&mut a).0.push(5);
//! ```
//! Za `get_mut` to ne važi, jer on nikad ne kopira:
//! ```
//! use std::rc::Rc;
//! struct Log(Vec<i32>);
//! let mut a = Rc::new(Log(vec![3, 1, 4]));
//! Rc::get_mut(&mut a).unwrap().0.push(5);
//! assert_eq!(a.0, [3, 1, 4, 5]);
//! ```

pub mod get_mut;
pub mod one_level;
pub mod one_owner;
pub mod only_weak;
pub mod two_owners;

/// Broji traženja memorije i bajtove u svojoj niti.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local! {
        static SEEN: Cell<(usize, usize)> = const { Cell::new((0, 0)) };
    }

    struct Counting;
    // SAFETY: sav posao radi `System`; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let (blocks, bytes) = SEEN.get();
            SEEN.set((blocks + 1, bytes + layout.size()));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat, broj blokova i bajtova.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, usize, usize) {
        SEEN.set((0, 0));
        let out = work();
        let (blocks, bytes) = SEEN.get();
        (out, blocks, bytes)
    }
}

#[cfg(test)]
mod tests {
    use super::heap::count;
    use super::*;
    use std::rc::Rc;
    use std::sync::Arc;

    #[test]
    fn page_example() {
        let nums = [3, 1, 4];
        assert_eq!(one_owner::run(&nums), "[4, 1, 4] true");
        assert_eq!(two_owners::run(&nums), "[4, 1, 4] [3, 1, 4]");
        assert_eq!(two_owners::run(&[5, 8]), "[8, 6] [5, 8]");
        assert_eq!(get_mut::run(&nums), "[4, 1, 4] true");
        assert_eq!(only_weak::run(&nums), "true true");
        assert_eq!(one_level::run(&nums), "4 3 true");
    }

    /// Jedan vlasnik: nijedan blok. Dva: blok sa brojačima i niz.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn copies_only_when_shared() {
        let mut a = Rc::new(vec![3, 1, 4]);
        assert_eq!(count(|| Rc::make_mut(&mut a)[0] = 9).1, 0);
        let b = Rc::clone(&a);
        let (_, blocks, bytes) = count(|| Rc::make_mut(&mut a)[0] = 7);
        // Brojači i Vec: 16 + 24. Tri broja: 12.
        assert_eq!((blocks, bytes), (2, 40 + 12));
        assert_eq!((Rc::strong_count(&a), Rc::strong_count(&b)), (1, 1));
        assert_eq!((a[0], b[0]), (7, 9));
        assert_eq!(count(|| Rc::make_mut(&mut a)[0] = 5).1, 0);
    }

    /// Snimak koji se čuva u svakom krugu vraća kopiju u svaki krug.
    #[test]
    fn a_kept_snapshot_costs_a_copy_every_round() {
        let rounds = |keep: usize| {
            let mut a = Rc::new(vec![3, 1, 4]);
            let mut kept = Vec::with_capacity(10);
            count(|| {
                for _ in 0..10 {
                    if kept.len() < keep {
                        kept.push(Rc::clone(&a));
                    }
                    Rc::make_mut(&mut a)[0] += 1;
                }
            })
            .1
        };
        assert_eq!((rounds(0), rounds(1), rounds(10)), (0, 2, 20));
    }

    #[test]
    fn get_mut_never_copies() {
        let mut a = Rc::new(vec![3, 1, 4]);
        let b = Rc::clone(&a);
        let (none, blocks, _) = count(|| Rc::get_mut(&mut a).is_none());
        assert_eq!((none, blocks), (true, 0));
        drop(b);
        // I slaba veza je dovoljna za None.
        let w = Rc::downgrade(&a);
        assert!(Rc::get_mut(&mut a).is_none());
        drop(w);
        assert!(Rc::get_mut(&mut a).is_some());
    }

    /// Samo slabe veze: Vec se preseli u nov blok, brojevi ostaju.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn weak_links_are_left_behind() {
        let mut a = Rc::new(vec![3, 1, 4]);
        let w = Rc::downgrade(&a);
        let (block, items) = (Rc::as_ptr(&a), a.as_ptr());
        let (_, blocks, bytes) = count(|| Rc::make_mut(&mut a)[0] = 9);
        assert_eq!((blocks, bytes), (1, 40));
        assert_ne!(Rc::as_ptr(&a), block);
        assert_eq!(a.as_ptr(), items);
        assert!(w.upgrade().is_none());
    }

    /// Ako uz slabu postoji i drugi vlasnik, ona ostaje uz njega.
    #[test]
    fn weak_stays_with_the_other_owner() {
        let mut a = Rc::new(vec![3, 1, 4]);
        let b = Rc::clone(&a);
        let w = Rc::downgrade(&a);
        Rc::make_mut(&mut a)[0] = 9;
        assert!(Rc::ptr_eq(&w.upgrade().unwrap(), &b));
    }

    /// Redovi iza svojih Rc-ova: kopiraju se tabela i jedan red.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn only_the_path_is_copied() {
        let row = |n: i32| -> Rc<[i32]> { Rc::from([n; 100]) };
        let mut a = Rc::new([row(1), row(2)]);
        let old = Rc::clone(&a);
        let (_, blocks, bytes) = count(|| {
            let rows = Rc::make_mut(&mut a);
            Rc::make_mut(&mut rows[0])[0] = 9;
        });
        // Tabela: 16 + 2 * 16. Red: 16 + 100 * 4.
        assert_eq!((blocks, bytes), (2, 48 + 416));
        assert!(!Rc::ptr_eq(&a[0], &old[0]));
        assert!(Rc::ptr_eq(&a[1], &old[1]));
        // Bez unutrašnjih Rc-ova kopiraju se oba reda.
        let mut a = Rc::new([vec![1; 100], vec![2; 100]]);
        let old = Rc::clone(&a);
        let (_, blocks, _) = count(|| Rc::make_mut(&mut a)[0][0] = 9);
        assert_eq!((blocks, old[0][0]), (3, 1));
    }

    #[test]
    fn arc_follows_the_same_rule() {
        let mut a = Arc::new(vec![3, 1, 4]);
        assert_eq!(count(|| Arc::make_mut(&mut a)[0] = 9).1, 0);
        let b = Arc::clone(&a);
        assert_eq!(count(|| Arc::make_mut(&mut a)[0] = 7).1, 2);
        assert_eq!((a[0], b[0]), (7, 9));
        assert!(Arc::get_mut(&mut a).is_some());
    }
}
