//! Thread-local storage: jedno ime, a svaka nit ima svoju vrednost.
//!
//! Pogled na vrednost važi samo u zatvorenju koje dobije `with`:
//! ```compile_fail,E0521
//! use std::cell::Cell;
//! thread_local! {
//!     static SEEN: Cell<i32> = const { Cell::new(0) };
//! }
//! let mut out = None;
//! SEEN.with(|seen| out = Some(seen));
//! ```
//! Kopija sme napolje:
//! ```
//! use std::cell::Cell;
//! thread_local! {
//!     static SEEN: Cell<i32> = const { Cell::new(7) };
//! }
//! let copy = SEEN.with(|seen| seen.get());
//! assert_eq!((copy, SEEN.get()), (7, 7));
//! ```
//! Običan `static` ne prima `Cell`, jer bi ga videle sve niti:
//! ```compile_fail,E0277
//! use std::cell::Cell;
//! static SEEN: Cell<i32> = Cell::new(0);
//! ```

pub mod first_use;
pub mod reused_thread;
pub mod two_counters;

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;
    use std::sync::atomic::{AtomicUsize, Ordering::SeqCst};
    use std::thread;

    /// `ALL` je zajednički za ceo program, pa se `two_counters` ovde
    /// poziva na jednom mestu.
    #[test]
    fn page_example() {
        assert_eq!(first_use::run(3), 3);
        assert_eq!(two_counters::run(3), "4 = 1 + 3");
        // Drugi poziv iz iste niti: njen brojač nastavlja, a nova nit ne.
        assert_eq!(two_counters::run(2), "7 = 2 + 2");
        assert_eq!(reused_thread::run(3), "3 3");
    }

    /// Nastane pri prvoj upotrebi, a nestane zajedno sa niti.
    #[test]
    fn made_on_first_use_and_dropped_with_the_thread() {
        static MADE: AtomicUsize = AtomicUsize::new(0);
        static GONE: AtomicUsize = AtomicUsize::new(0);
        struct Seen;
        impl Drop for Seen {
            fn drop(&mut self) {
                GONE.fetch_add(1, SeqCst);
            }
        }
        thread_local!(static SEEN: Seen = {
            MADE.fetch_add(1, SeqCst);
            Seen
        });
        let count = || (MADE.load(SeqCst), GONE.load(SeqCst));

        // Nit koja je ne pomene ne napravi ništa.
        thread::spawn(|| ()).join().unwrap();
        assert_eq!(count(), (0, 0));
        let inside = thread::spawn(move || {
            let before = count();
            SEEN.with(|_| ());
            SEEN.with(|_| ());
            (before, count())
        });
        assert_eq!(inside.join().unwrap(), ((0, 0), (1, 0)));
        assert_eq!(count(), (1, 1));
    }

    /// Dve niti istovremeno gledaju istu promenljivu na dve adrese.
    #[test]
    fn two_addresses() {
        thread_local!(static X: Cell<u8> = const { Cell::new(0) });
        let at = || X.with(|x| x.as_ptr() as usize);
        let here = at();
        let there = thread::spawn(move || X.with(|x| x.as_ptr() as usize));
        assert_ne!(here, there.join().unwrap());
        assert_eq!(here, at());
    }

    /// `take` na kraju posla ostavi čisto mesto za sledeći.
    #[test]
    fn taking_leaves_a_clean_slate() {
        thread_local!(static USER: Cell<usize> = const { Cell::new(0) });
        USER.set(3);
        assert_eq!((USER.take(), USER.get()), (3, 0));
    }
}
