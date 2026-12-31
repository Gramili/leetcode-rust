//! RwLock and lock poisoning: više čitalaca ili jedan pisac, i šta ostane kad pisac padne.
//!
//! Čitalac kroz svog čuvara ne može da menja:
//! ```compile_fail,E0594
//! let sold = std::sync::RwLock::new((5, 0));
//! let r = sold.read().unwrap();
//! r.0 = 4;
//! ```
//!
//! Ko sme uz koga. `try_read` i `try_write` ne čekaju, nego odmah odgovore:
//! ```
//! use std::sync::{RwLock, TryLockError};
//! let hall = RwLock::new(5);
//! let first = hall.read().unwrap();
//! assert!(hall.try_read().is_ok());
//! assert!(matches!(hall.try_write(), Err(TryLockError::WouldBlock)));
//! drop(first);
//! let writer = hall.write().unwrap();
//! assert!(matches!(hall.try_read(), Err(TryLockError::WouldBlock)));
//! drop(writer);
//! assert!(hall.try_write().is_ok());
//! ```
//!
//! Sadržaj `RwLock`-a mora da bude `Sync`, jer ga čitaoci gledaju zajedno. `Mutex` to ne traži:
//! ```compile_fail,E0277
//! use std::{cell::Cell, sync::RwLock};
//! fn shared<T: Sync>(_: T) {}
//! shared(RwLock::new(Cell::new(5)));
//! ```
//! ```
//! use std::{cell::Cell, sync::Mutex};
//! fn shared<T: Sync>(_: T) {}
//! shared(Mutex::new(Cell::new(5)));
//! ```
//!
//! Prodaja koja prvo proveri, pa tek onda menja, nema šta da pokvari:
//! ```
//! use std::sync::RwLock;
//! struct Hall { free: u32, sold: u32 }
//! fn sell(hall: &RwLock<Hall>, k: u32) -> Option<()> {
//!     let mut h = hall.write().unwrap();
//!     let left = h.free.checked_sub(k)?;
//!     h.free = left;
//!     h.sold += k;
//!     Some(())
//! }
//! let hall = RwLock::new(Hall { free: 5, sold: 0 });
//! assert_eq!(sell(&hall, 6), None);
//! assert_eq!(sell(&hall, 2), Some(()));
//! let h = hall.read().unwrap();
//! assert_eq!((h.free, h.sold), (3, 2));
//! ```

pub mod poisoned;
pub mod reader_panics;
pub mod reading;
pub mod recovered;
pub mod writing;

#[cfg(test)]
mod tests {
    use super::*;
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::sync::{Mutex, PoisonError, RwLock};

    fn fails(f: impl FnOnce()) {
        assert!(catch_unwind(AssertUnwindSafe(f)).is_err());
    }

    /// Redosled niti je svaki put drugačiji, a ishod mora da bude isti.
    #[test]
    fn page_example() {
        for _ in 0..100 {
            assert_eq!(reading::run(5), "5 i 5, prodato 0");
            assert_eq!(writing::run(5), "5 pa 3, prodato 2");
            assert_eq!(recovered::run(5), "true: 3 i 2");
            assert_eq!(reader_panics::run(5), "true: 3 i 2");
        }
    }

    #[test]
    fn the_unwrap_after_a_panic_fails() {
        fails(|| {
            poisoned::run(5);
        });
    }

    /// `RwLock` otruje samo pisac, a `Mutex` svako ko padne dok ga drži.
    #[test]
    fn only_a_writer_poisons() {
        let lock = RwLock::new(5);
        fails(|| {
            let _r = lock.read().unwrap();
            panic!("čitalac");
        });
        assert!(!lock.is_poisoned());
        fails(|| {
            let _w = lock.write().unwrap();
            panic!("pisac");
        });
        assert!(lock.is_poisoned());

        let mutex = Mutex::new(5);
        fails(|| {
            let _seen = *mutex.lock().unwrap();
            let _m = mutex.lock().unwrap();
            panic!("samo čita");
        });
        assert!(mutex.is_poisoned());
    }

    /// Vrednost je i u otrovanoj bravi cela dostupna, a oznaka ostaje dok se ne skine.
    #[test]
    fn the_mark_stays_until_cleared() {
        let lock = RwLock::new(vec![1, 2]);
        fails(|| {
            let mut w = lock.write().unwrap();
            w.push(3);
            panic!("pisac");
        });
        assert!(lock.read().is_err());
        let seen = lock.read().unwrap_or_else(PoisonError::into_inner).len();
        assert_eq!(seen, 3);
        assert!(lock.write().is_err());
        lock.clear_poison();
        assert!(lock.read().is_ok());
    }

    /// Panika pošto je čuvar pušten ne ostavlja trag.
    #[test]
    fn a_panic_outside_the_lock_leaves_no_mark() {
        let lock = RwLock::new(5);
        fails(|| {
            *lock.write().unwrap() += 1;
            panic!("posle upisa");
        });
        assert!(!lock.is_poisoned());
        assert_eq!(*lock.read().unwrap(), 6);
    }
}
