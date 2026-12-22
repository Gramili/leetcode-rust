//! Short lock scope: kupci uzimaju mesta u sali, a banka sporo odgovara.
//! Brava koju čuvar bez imena drži do kraja, provera i upis pod dve
//! odvojene brave, i rezervacija pod jednom kratkom.
//!
//! Čuvar iz uslova `if let` u grani `else`: do izdanja 2021 još živi,
//! od izdanja 2024 više ne. Isti kod, dva izdanja:
//!
//! ```edition2021
//! let list = std::sync::Mutex::new(vec![1]);
//! if let Some(_) = list.lock().unwrap().get(5) {
//!     unreachable!();
//! } else {
//!     assert!(list.try_lock().is_err());
//! };
//! ```
//!
//! ```edition2024
//! let list = std::sync::Mutex::new(vec![1]);
//! if let Some(_) = list.lock().unwrap().get(5) {
//!     unreachable!();
//! } else {
//!     assert!(list.try_lock().is_ok());
//! }
//! ```
//!
//! Donja crta nije ime, pa bi brava bila puštena odmah. Prevodilac to
//! odbija:
//!
//! ```compile_fail
//! let list = std::sync::Mutex::new(vec![1]);
//! let _ = list.lock().unwrap();
//! ```
//!
//! U izdanju 2021 čuvar iz poslednjeg izraza nadživi lokalnu bravu:
//!
//! ```compile_fail,E0597,edition2021
//! fn count() -> usize {
//!     let list = std::sync::Mutex::new(vec![1]);
//!     list.lock().unwrap().len()
//! }
//! ```
//!
//! ```edition2024
//! fn count() -> usize {
//!     let list = std::sync::Mutex::new(vec![1]);
//!     list.lock().unwrap().len()
//! }
//! assert_eq!(count(), 1);
//! ```
//!
//! Čuvar ne može u drugu nit:
//!
//! ```compile_fail,E0277
//! let list = std::sync::Mutex::new(vec![1]);
//! let guard = list.lock().unwrap();
//! std::thread::scope(|s| {
//!     s.spawn(move || guard.len());
//! });
//! ```

pub mod hidden_guard;
pub mod reserve;
pub mod two_locks;

#[cfg(test)]
mod tests {
    use super::{hidden_guard, reserve, two_locks};
    use std::collections::BTreeMap;
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::sync::atomic::{AtomicU32, Ordering};
    use std::sync::{Barrier, Mutex};

    macro_rules! hall {
        ($module:ident, $numbers:expr) => {
            Mutex::new(
                $numbers
                    .into_iter()
                    .map(|n| (n, $module::Seat::Free))
                    .collect::<BTreeMap<u32, $module::Seat>>(),
            )
        };
    }

    /// Boban stiže dok banka još proverava Aninu karticu. Zato se njegova
    /// kupovina poziva iz `charge`, u istoj niti: raspored je uvek isti.
    #[test]
    fn page_example() {
        // Skriveni čuvar: Boban ne može ni da pogleda, sala je zaključana.
        let hall = hall!(hidden_guard, [5, 7]);
        let ana = hidden_guard::buy(&hall, 5, "ana", || hall.try_lock().is_err());
        assert_eq!(ana, hidden_guard::Reply::Sold);
        let boban = hidden_guard::buy(&hall, 5, "boban", || unreachable!());
        assert_eq!(boban, hidden_guard::Reply::Taken);

        // Dve brave: oboje platili isto mesto, a upisan je samo poslednji.
        let hall = hall!(two_locks, [5, 7]);
        let ana = two_locks::buy(&hall, 5, "ana", || {
            two_locks::buy(&hall, 5, "boban", || true) == two_locks::Reply::Sold
        });
        assert_eq!(ana, two_locks::Reply::Sold);
        let seat = hall.lock().unwrap()[&5].clone();
        assert_eq!(seat, two_locks::Seat::Sold("ana".into()));

        // Rezervacija: Boban je odmah odbijen, a Vera uporedo kupuje 7.
        let hall = hall!(reserve, [5, 7]);
        let ana = reserve::buy(&hall, 5, "ana", || {
            assert_eq!(hall.lock().unwrap()[&5], reserve::Seat::Held);
            let boban = reserve::buy(&hall, 5, "boban", || unreachable!());
            assert_eq!(boban, reserve::Reply::Taken);
            reserve::buy(&hall, 7, "vera", || true) == reserve::Reply::Sold
        });
        assert_eq!(ana, reserve::Reply::Sold);
        let seats = hall.lock().unwrap();
        assert_eq!(seats[&5], reserve::Seat::Sold("ana".into()));
        assert_eq!(seats[&7], reserve::Seat::Sold("vera".into()));
    }

    /// Sala je pri pozivu banke zaključana samo u prvom rešenju.
    #[test]
    fn who_holds_the_lock_during_the_call() {
        let hall = hall!(hidden_guard, [5]);
        hidden_guard::buy(&hall, 5, "ana", || {
            assert!(hall.try_lock().is_err());
            false
        });
        assert!(hall.try_lock().is_ok());
        let hall = hall!(two_locks, [5]);
        two_locks::buy(&hall, 5, "ana", || hall.try_lock().is_ok());
        assert_ne!(hall.lock().unwrap()[&5], two_locks::Seat::Free);
        let hall = hall!(reserve, [5]);
        reserve::buy(&hall, 5, "ana", || hall.try_lock().is_ok());
        assert_ne!(hall.lock().unwrap()[&5], reserve::Seat::Free);
    }

    /// Odbijena kartica: mesto se vrati, ali je Boban već otišao.
    #[test]
    fn declined_card_frees_the_seat_too_late() {
        let hall = hall!(reserve, [5]);
        let ana = reserve::buy(&hall, 5, "ana", || {
            let boban = reserve::buy(&hall, 5, "boban", || true);
            assert_eq!(boban, reserve::Reply::Taken);
            false
        });
        assert_eq!(ana, reserve::Reply::Declined);
        assert_eq!(hall.lock().unwrap()[&5], reserve::Seat::Free);
        // Sa jednom bravom bi Boban sačekao i dobio mesto.
        let hall = hall!(hidden_guard, [5]);
        hidden_guard::buy(&hall, 5, "ana", || false);
        let boban = hidden_guard::buy(&hall, 5, "boban", || true);
        assert_eq!(boban, hidden_guard::Reply::Sold);
    }

    #[test]
    fn unknown_seat_is_never_sold() {
        let hall = hall!(hidden_guard, [5]);
        let got = hidden_guard::buy(&hall, 9, "ana", || true);
        assert_eq!(got, hidden_guard::Reply::Taken);
        let hall = hall!(two_locks, [5]);
        let got = two_locks::buy(&hall, 9, "ana", || true);
        assert_eq!(got, two_locks::Reply::Taken);
        let hall = hall!(reserve, [5]);
        let got = reserve::buy(&hall, 9, "ana", || true);
        assert_eq!(got, reserve::Reply::Taken);
        assert_eq!(hall.lock().unwrap().len(), 1);
    }

    /// Osam niti hoće isto mesto. Ko god da stigne prvi, banka se pita
    /// jednom i mesto se proda jednom.
    #[test]
    fn one_sale_whatever_the_schedule() {
        for _ in 0..50 {
            let (calls, sold, start) = (AtomicU32::new(0), AtomicU32::new(0), Barrier::new(8));
            let (hall, long) = (hall!(reserve, [5]), hall!(hidden_guard, [5]));
            std::thread::scope(|s| {
                for i in 0..8 {
                    let (hall, long, calls, sold, start) = (&hall, &long, &calls, &sold, &start);
                    s.spawn(move || {
                        start.wait();
                        let charge = || {
                            calls.fetch_add(1, Ordering::SeqCst);
                            true
                        };
                        let name = format!("k{i}");
                        if reserve::buy(hall, 5, &name, charge) == reserve::Reply::Sold {
                            sold.fetch_add(1, Ordering::SeqCst);
                        }
                        if hidden_guard::buy(long, 5, &name, charge) == hidden_guard::Reply::Sold {
                            sold.fetch_add(1, Ordering::SeqCst);
                        }
                    });
                }
            });
            assert_eq!((calls.into_inner(), sold.into_inner()), (2, 2));
        }
    }

    /// Banka pukne: jedna brava zatruje celu salu, rezervacija samo mesto.
    #[test]
    fn panic_in_the_bank() {
        let hall = hall!(hidden_guard, [5, 7]);
        let run = AssertUnwindSafe(|| hidden_guard::buy(&hall, 5, "ana", || panic!("banka")));
        assert!(catch_unwind(run).is_err());
        assert!(hall.is_poisoned());

        let hall = hall!(reserve, [5, 7]);
        let run = AssertUnwindSafe(|| reserve::buy(&hall, 5, "ana", || panic!("banka")));
        assert!(catch_unwind(run).is_err());
        assert!(!hall.is_poisoned());
        // Ali mesto 5 ostaje zauzeto, i niko ga više neće osloboditi.
        assert_eq!(hall.lock().unwrap()[&5], reserve::Seat::Held);
        let vera = reserve::buy(&hall, 7, "vera", || true);
        assert_eq!(vera, reserve::Reply::Sold);
    }

    /// Dokle živi čuvar: isti pristup u raznim zapisima, u jednoj niti.
    #[test]
    fn how_long_the_guard_lives() {
        let list = Mutex::new(vec![1, 2]);
        let locked = || list.try_lock().is_err();

        let first = list.lock().unwrap().first().copied();
        assert!(!locked() && first == Some(1));

        match list.lock().unwrap().first() {
            Some(_) => assert!(locked()),
            None => unreachable!(),
        }
        // Ni kopija ne pomaže dok je u istom izrazu.
        match list.lock().unwrap().first().copied() {
            Some(_) => assert!(locked()),
            None => unreachable!(),
        }
        if let Some(_first) = list.lock().unwrap().first() {
            assert!(locked());
        }
        // Običan uslov je bool, i čuvar nestaje pre grane.
        if list.lock().unwrap().len() == 2 {
            assert!(!locked());
        }
        for _ in list.lock().unwrap().iter() {
            assert!(locked());
        }
        // Red poslova: brava traje i dok se posao radi.
        let mut rounds = 0;
        while let Some(_job) = list.lock().unwrap().pop() {
            assert!(locked());
            rounds += 1;
        }
        assert_eq!(rounds, 2);
        list.lock().unwrap().push(3);
        loop {
            let Some(_job) = list.lock().unwrap().pop() else {
                break;
            };
            assert!(!locked());
        }

        let guard = list.lock().unwrap();
        assert!(locked());
        drop(guard);
        assert!(!locked());
        let _guard = list.lock().unwrap();
        assert!(locked());
    }

    /// Kad je posao kratak, provera i upis staju pod istu bravu.
    #[test]
    fn check_and_write_under_one_guard() {
        let stock = Mutex::new(1);
        let take = || {
            let mut left = stock.lock().unwrap();
            if *left == 0 {
                return false;
            }
            *left -= 1;
            true
        };
        assert!(take());
        assert!(!take());
        assert_eq!(*stock.lock().unwrap(), 0);
    }
}
