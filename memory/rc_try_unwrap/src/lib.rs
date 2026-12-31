//! Rc::try_unwrap: vrednost izlazi iz deljenog vlasništva kad je
//! vlasnik ostao samo jedan.
//!
//! Zvezdica iz `Rc`-a ne vadi vrednost:
//! ```compile_fail,E0507
//! use std::rc::Rc;
//! let a = Rc::new(vec![3, 1, 4]);
//! let own = *a;
//! ```
//! Iz `Box`-a vadi:
//! ```
//! let a = Box::new(vec![3, 1, 4]);
//! let own: Vec<i32> = *a;
//! assert_eq!(own, [3, 1, 4]);
//! ```
//! `unwrap` nad rezultatom traži `Debug`, jer grešku ispisuje:
//! ```compile_fail,E0277
//! use std::rc::Rc;
//! struct Log(Vec<i32>);
//! let log = Rc::try_unwrap(Rc::new(Log(vec![3]))).unwrap();
//! ```
//! `into_inner` ne traži ništa, jer ne vraća `Rc`:
//! ```
//! use std::rc::Rc;
//! struct Log(Vec<i32>);
//! let log = Rc::into_inner(Rc::new(Log(vec![3]))).unwrap();
//! assert_eq!(log.0, [3]);
//! ```
//! Zatvorenje koje skuplja brojeve je i samo vlasnik:
//! ```
//! use std::{cell::RefCell, rc::Rc};
//! let log = Rc::new(RefCell::new(Vec::new()));
//! let inner = Rc::clone(&log);
//! let add = move |n| inner.borrow_mut().push(n);
//! add(3);
//! add(1);
//! let log = Rc::try_unwrap(log).unwrap_err();
//! drop(add);
//! let all = Rc::try_unwrap(log).unwrap().into_inner();
//! assert_eq!(all, [3, 1]);
//! ```

pub mod both_lose;
pub mod last_one;
pub mod refused;
pub mod sole;
pub mod weak_link;

/// Broji traženja i oslobađanja memorije u svojoj niti.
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
            SEEN.set((SEEN.get().0 + 1, SEEN.get().1));
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            SEEN.set((SEEN.get().0, SEEN.get().1 + 1));
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat, broj traženja i oslobađanja.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, usize, usize) {
        SEEN.set((0, 0));
        let out = work();
        let (asked, freed) = SEEN.get();
        (out, asked, freed)
    }
}

#[cfg(test)]
mod tests {
    use super::heap::count;
    use super::*;
    use std::rc::Rc;
    use std::sync::Arc;
    use std::thread;

    #[test]
    fn page_example() {
        let nums = [3, 1, 4];
        assert_eq!(sole::run(&nums), "[4, 1, 3] true");
        assert_eq!(refused::run(&nums), "[3, 1, 4] 2");
        assert_eq!(last_one::run(&nums), "None Some([3, 1, 4])");
        assert_eq!(both_lose::run(&nums), "None None");
        assert_eq!(weak_link::run(&nums), "[3, 1, 4] true true");
    }

    /// Uspeh ne traži ništa, a oslobodi samo blok sa brojačima.
    #[test]
    fn taking_out_frees_only_the_counters() {
        let a = Rc::new(vec![3, 1, 4]);
        let items = a.as_ptr();
        let (own, asked, freed) = count(|| Rc::try_unwrap(a).unwrap());
        assert_eq!((asked, freed), (0, 1));
        assert_eq!(own.as_ptr(), items);
        assert_eq!(count(|| drop(own)).2, 1);
    }

    /// Odbijanje ne dira ništa: isti blok, isti brojač.
    #[test]
    fn refusal_gives_the_same_rc_back() {
        let a = Rc::new(vec![3, 1, 4]);
        let b = Rc::clone(&a);
        let (back, asked, freed) = count(|| Rc::try_unwrap(a).unwrap_err());
        assert_eq!((asked, freed), (0, 0));
        assert!(Rc::ptr_eq(&back, &b));
        assert_eq!(Rc::strong_count(&b), 2);
        // into_inner svoj Rc pusti, pa brojač padne.
        assert_eq!(Rc::into_inner(back), None);
        assert_eq!(Rc::strong_count(&b), 1);
    }

    /// Blok sa brojačima čeka slabu vezu, a vrednost ne.
    #[test]
    fn a_weak_link_keeps_the_counters() {
        let a = Rc::new(vec![3, 1, 4]);
        let w = Rc::downgrade(&a);
        let (own, asked, freed) = count(|| Rc::try_unwrap(a).unwrap());
        assert_eq!((asked, freed), (0, 0));
        assert_eq!((own.len(), w.strong_count()), (3, 0));
        assert_eq!(count(|| drop(w)).2, 1);
        assert_eq!(own, [3, 1, 4]);
    }

    /// Jedini vlasnik: bez kopije. Inače se kopiraju samo brojevi.
    #[test]
    fn unwrap_or_clone_copies_only_when_shared() {
        let a = Rc::new(vec![3, 1, 4]);
        let b = Rc::clone(&a);
        let (own, asked, _) = count(|| Rc::unwrap_or_clone(a));
        assert_eq!((own, asked), (vec![3, 1, 4], 1));
        assert_eq!(count(|| Rc::unwrap_or_clone(b)).1, 0);
    }

    /// Dve prave niti: tačno jedna dobije vrednost, svaki put.
    #[test]
    fn into_inner_has_exactly_one_winner() {
        for _ in 0..300 {
            let a = Arc::new(vec![3, 1, 4]);
            let b = Arc::clone(&a);
            let other = thread::spawn(move || Arc::into_inner(b));
            let here = Arc::into_inner(a);
            let there = other.join().unwrap();
            assert_ne!(here.is_some(), there.is_some());
        }
    }
}
