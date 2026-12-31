//! Scoped threads: nit gleda tuđ stack, jer se on ne napušta pre nje.
//!
//! I u bloku nit sme da uzme samo ono što je bezbedno deliti:
//! ```compile_fail,E0277
//! let seen = std::cell::Cell::new(0);
//! std::thread::scope(|scope| {
//!     scope.spawn(|| seen.set(1));
//! });
//! ```
//!
//! Pogled na sopstveni stack nit ne može da vrati:
//! ```compile_fail,E0515
//! std::thread::scope(|scope| {
//!     let other = scope.spawn(|| {
//!         let own = String::from("a");
//!         own.as_str()
//!     });
//!     other.join().unwrap().len()
//! });
//! ```
//!
//! Dok blok traje, ono što nit samo gleda ne sme da se menja:
//! ```compile_fail,E0506
//! let mut price = 20;
//! std::thread::scope(|scope| {
//!     scope.spawn(|| println!("{price}"));
//!     price = 30;
//! });
//! ```

pub mod body_panics;
pub mod returned_view;
pub mod waits;

#[cfg(test)]
mod tests {
    use super::*;
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::sync::atomic::{AtomicU32, Ordering};
    use std::thread;
    use std::time::Duration;

    #[test]
    fn page_example() {
        assert_eq!(waits::run(20), 80);
        assert_eq!(body_panics::run(20), 20);
        assert_eq!(returned_view::run(20), 60);
    }

    /// Bez ijednog `join`-a, zbir je ipak uvek ceo.
    #[test]
    fn nothing_is_left_running() {
        for price in 1..=200 {
            assert_eq!(waits::run(price), 4 * price);
        }
    }

    /// Zaboravljena ručka ne preskače čekanje, nego ga čini beskonačnim:
    /// nit je gotova, a `scope` se ne vraća. Zato je ceo blok u običnoj
    /// niti, koju test ostavlja da stoji.
    #[test]
    fn a_forgotten_handle_blocks_forever() {
        static DONE: AtomicU32 = AtomicU32::new(0);
        let whole = thread::spawn(|| {
            thread::scope(|scope| {
                std::mem::forget(scope.spawn(|| DONE.store(1, Ordering::Release)));
            });
        });
        while DONE.load(Ordering::Acquire) == 0 {
            thread::yield_now();
        }
        thread::sleep(Duration::from_millis(100));
        assert!(!whole.is_finished());
    }

    /// Panika niti koju niko nije sačekao ruši ceo `scope`, ali tek kad
    /// i ostale završe.
    #[test]
    fn unjoined_panic_comes_out_at_the_end() {
        let done = AtomicU32::new(0);
        let result = catch_unwind(AssertUnwindSafe(|| {
            thread::scope(|scope| {
                scope.spawn(|| panic!("prva"));
                scope.spawn(|| {
                    thread::sleep(Duration::from_millis(20));
                    done.store(1, Ordering::Relaxed);
                });
            });
        }));
        let text = *result.unwrap_err().downcast::<&str>().unwrap();
        assert_eq!(text, "a scoped thread panicked");
        assert_eq!(done.into_inner(), 1);
    }

    /// Kad se `join` pozove, panika je samo vrednost.
    #[test]
    fn joined_panic_is_a_value() {
        let failed = thread::scope(|scope| scope.spawn(|| panic!("a")).join().is_err());
        assert!(failed);
    }

    /// Vraćen pogled vodi pravo u niz na stack-u pozivaoca.
    #[test]
    fn returned_view_points_at_the_array() {
        let prices = [20, 60, 40];
        let best: &u32 = thread::scope(|scope| {
            let other = scope.spawn(|| prices.iter().max().unwrap());
            other.join().unwrap()
        });
        assert!(std::ptr::eq(best, &prices[1]));
    }

    /// Popravke programa iz `fail/inner_local.rs`: niz pre bloka, ili move.
    #[test]
    fn two_ways_to_fix_the_inner_local() {
        let prices = [20, 40, 60];
        let before = thread::scope(|scope| {
            let other = scope.spawn(|| prices.iter().sum::<u32>());
            other.join().unwrap()
        });
        let moved = thread::scope(|scope| {
            let prices = [20, 40, 60];
            let other = scope.spawn(move || prices.iter().sum::<u32>());
            other.join().unwrap()
        });
        assert_eq!((before, moved), (120, 120));
    }

    /// Nit iz bloka sme da pokrene još jednu u istom bloku.
    #[test]
    fn a_thread_may_start_another() {
        let count = AtomicU32::new(0);
        thread::scope(|scope| {
            scope.spawn(|| {
                scope.spawn(|| count.fetch_add(1, Ordering::Relaxed));
                count.fetch_add(1, Ordering::Relaxed);
            });
        });
        assert_eq!(count.into_inner(), 2);
    }
}
