//! Snapshot behind Arc: cena dostave se računa iz cenovnika koji neko
//! drugi upravo menja. Brava po polju, brava preko celog zahteva, i
//! kopija pokazivača na cenovnik koji se ne menja.
//!
//! Kroz `Arc` se objavljena verzija ne može menjati:
//!
//! ```compile_fail,E0594
//! struct Tariff { base: u32 }
//! let now = std::sync::Arc::new(Tariff { base: 200 });
//! now.base = 0;
//! ```
//!
//! Čuvar za čitanje ne može u drugu nit, a kopija `Arc`-a može:
//!
//! ```compile_fail,E0277
//! use std::sync::{Arc, RwLock};
//! let current = RwLock::new(Arc::new(200));
//! let guard = current.read().unwrap();
//! std::thread::scope(|s| {
//!     s.spawn(move || **guard);
//! });
//! ```
//!
//! ```
//! use std::sync::{Arc, RwLock};
//! let current = RwLock::new(Arc::new(200));
//! let now = Arc::clone(&current.read().unwrap());
//! let seen = std::thread::spawn(move || *now).join().unwrap();
//! assert_eq!(seen, 200);
//! ```

pub mod by_field;
pub mod long_read;
pub mod snapshot;

#[cfg(test)]
mod tests {
    use super::{by_field, long_read, snapshot};
    use std::sync::atomic::{AtomicBool, Ordering::Relaxed};
    use std::sync::{Arc, RwLock};
    use std::{mem, thread};

    /// Prvi, drugi i treći cenovnik sa stranice.
    const TARIFFS: [(u32, u32); 3] = [(200, 50), (0, 90), (100, 70)];

    macro_rules! tariff {
        ($module:ident, $v:expr) => {
            $module::Tariff {
                base: TARIFFS[$v].0,
                per_kg: TARIFFS[$v].1,
            }
        };
    }

    /// Raspored `A N B A B`: objava i ceo početak zahteva B se desi dok A
    /// čeka vagu, pa se pozivaju iz njegovog `weigh`.
    #[test]
    fn page_example() {
        // Brava po polju: 200 iz starog i 90 iz novog cenovnika.
        let tariff = RwLock::new(tariff!(by_field, 0));
        let mut b = 0;
        let a = by_field::quote(&tariff, || {
            by_field::publish(&tariff, tariff!(by_field, 1));
            b = by_field::quote(&tariff, || 4);
            10
        });
        assert_eq!((a, b), (1100, 360));

        // Brava preko celog zahteva: objava dotle ne može da prođe.
        let tariff = RwLock::new(tariff!(long_read, 0));
        let a = long_read::quote(&tariff, || {
            assert!(tariff.try_write().is_err());
            10
        });
        long_read::publish(&tariff, tariff!(long_read, 1));
        assert_eq!((a, long_read::quote(&tariff, || 4)), (700, 360));

        // Snimak: objava prolazi odmah, a A računa po svom cenovniku.
        let current = RwLock::new(Arc::new(tariff!(snapshot, 0)));
        let mut b = 0;
        let a = snapshot::quote(&current, || {
            assert!(current.try_write().is_ok());
            snapshot::publish(&current, tariff!(snapshot, 1));
            b = snapshot::quote(&current, || 4);
            10
        });
        assert_eq!((a, b), (700, 360));
    }

    /// Stara verzija živi tačno dok je neko čita.
    #[test]
    fn old_version_lives_while_read() {
        let first = Arc::new(tariff!(snapshot, 0));
        let old = Arc::downgrade(&first);
        let current = RwLock::new(first);
        snapshot::quote(&current, || {
            assert_eq!(old.strong_count(), 2);
            snapshot::publish(&current, tariff!(snapshot, 1));
            assert_eq!(old.strong_count(), 1);
            snapshot::publish(&current, tariff!(snapshot, 2));
            assert_eq!(old.strong_count(), 1);
            10
        });
        assert_eq!(old.strong_count(), 0);
        assert!(old.upgrade().is_none());
    }

    /// Dva snimka u istom zahtevu su opet dva cenovnika.
    #[test]
    fn two_snapshots_are_two_versions() {
        let current = RwLock::new(Arc::new(tariff!(snapshot, 0)));
        let take = || Arc::clone(&current.read().unwrap());
        let base = take().base;
        snapshot::publish(&current, tariff!(snapshot, 1));
        assert_eq!(base + 10 * take().per_kg, 1100);
    }

    /// Prave niti: cena uvek pripada tačno jednoj verziji, i nijedan
    /// zahtev ne vidi stariju posle novije.
    #[test]
    fn no_mixture_with_real_threads() {
        let current = RwLock::new(Arc::new(tariff!(snapshot, 0)));
        let good = TARIFFS.map(|(base, per_kg)| base + 10 * per_kg);
        thread::scope(|s| {
            s.spawn(|| {
                for v in (0..3).cycle().take(3000) {
                    snapshot::publish(&current, tariff!(snapshot, v));
                }
            });
            for _ in 0..3 {
                s.spawn(|| {
                    for _ in 0..3000 {
                        let price = snapshot::quote(&current, || 10);
                        assert!(good.contains(&price));
                    }
                });
            }
        });
    }

    /// Dve izmene napravljene od istog snimka: prva nestane. Pod jednom
    /// bravom za pisanje ostanu obe.
    #[test]
    fn two_editors() {
        let read = |c: &RwLock<Arc<(u32, u32)>>| **c.read().unwrap();
        let current = RwLock::new(Arc::new((200, 50)));
        let (a, b) = (read(&current), read(&current));
        *current.write().unwrap() = Arc::new((150, a.1));
        *current.write().unwrap() = Arc::new((b.0, 60));
        assert_eq!(read(&current), (200, 60));

        let current = RwLock::new(Arc::new((200, 50)));
        let reader = Arc::clone(&current.read().unwrap());
        Arc::make_mut(&mut *current.write().unwrap()).0 = 150;
        Arc::make_mut(&mut *current.write().unwrap()).1 = 60;
        assert_eq!(read(&current), (150, 60));
        // Ko je uzeo snimak ranije, i dalje ima svoju verziju.
        assert_eq!(*reader, (200, 50));
    }

    /// Obična dodela oslobodi staru verziju dok je brava još zaključana,
    /// a `mem::replace` sa imenom tek posle.
    #[test]
    fn where_the_old_version_is_freed() {
        struct Spy(Arc<RwLock<Option<Arc<Spy>>>>, Arc<AtomicBool>);
        impl Drop for Spy {
            fn drop(&mut self) {
                self.1.store(self.0.try_read().is_err(), Relaxed);
            }
        }
        let current = Arc::new(RwLock::new(None));
        let locked = Arc::new(AtomicBool::new(false));
        let spy = || Some(Arc::new(Spy(current.clone(), locked.clone())));

        *current.write().unwrap() = spy();
        *current.write().unwrap() = None;
        assert!(locked.load(Relaxed));

        *current.write().unwrap() = spy();
        let old = mem::replace(&mut *current.write().unwrap(), spy());
        drop(old);
        assert!(!locked.load(Relaxed));
        *current.write().unwrap() = None;
    }

    /// Mali cenovnik može i da se prepiše ceo; garancija je ista.
    #[test]
    fn small_value_can_be_copied_out() {
        let tariff = RwLock::new((200, 50));
        let (base, per_kg) = *tariff.read().unwrap();
        *tariff.write().unwrap() = (0, 90);
        assert_eq!(base + 10 * per_kg, 700);
    }
}
