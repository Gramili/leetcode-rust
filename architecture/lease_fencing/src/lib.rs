//! Lease with fencing token: proces zastane, zakup mu istekne, a kad se
//! probudi i dalje misli da ima pravo na posao. Upis bez provere, upis posle
//! provere zakupa, i redni broj koji proverava samo skladište.

pub mod check_lease;
pub mod fencing;
pub mod lease_only;

#[cfg(test)]
mod tests {
    use super::{check_lease, fencing, lease_only};
    use std::cell::Cell;

    /// Koliko traje priprema rasporeda, od zakupa do upisa.
    const WORK: u32 = 3;
    const OLD: [u32; 3] = [1, 2, 3];
    const NEW: [u32; 4] = [1, 2, 3, 4];

    /// Kad upisuje A, a kad B. B dobija zakup čim prvi istekne.
    fn times(ttl: u32, pause: u32) -> (u32, u32) {
        (WORK + pause, ttl + WORK)
    }

    fn all() -> impl Iterator<Item = (u32, u32)> {
        // Jednaki znače dva upisa u istom trenutku; to nije zanimljiv slučaj.
        (5..=20)
            .flat_map(|ttl| (0..=30).map(move |pause| (ttl, pause)))
            .filter(|(ttl, pause)| ttl != pause)
    }

    fn lease_only_run(ttl: u32, pause: u32) -> Vec<u32> {
        let (a, b) = times(ttl, pause);
        let (mut locks, mut store) = Default::default();
        let lease = lease_only::LockService::acquire(&mut locks, 0, ttl);
        assert_eq!(lease.map(|l| l.until), Some(ttl));
        // Dok zakup traje, drugi ga ne dobija.
        assert!(locks.acquire(ttl - 1, ttl).is_none());
        assert!(locks.acquire(ttl, ttl).is_some());
        let mut writes = [(a, OLD.to_vec()), (b, NEW.to_vec())];
        writes.sort_by_key(|w| w.0);
        for (_, plan) in writes {
            lease_only::publish(&mut store, plan);
        }
        store.plan
    }

    /// Bez provere: raspored je pogrešan kad god A upiše posle B.
    #[test]
    fn lease_alone_loses_a_package() {
        assert_eq!(lease_only_run(10, 15), OLD);
        assert_eq!(lease_only_run(10, 4), NEW);
        for (ttl, pause) in all() {
            let late = pause > ttl;
            let right = if late { &OLD[..] } else { &NEW[..] };
            assert_eq!(lease_only_run(ttl, pause), right, "{ttl} {pause}");
        }
    }

    /// Pauza pre provere se uhvati, a posle provere ne.
    #[test]
    fn check_has_a_gap() {
        for before in [true, false] {
            let (mut locks, store) = <(check_lease::LockService, check_lease::Store)>::default();
            let clock = Cell::new(0);
            let lease = locks.acquire(clock.get(), 10).unwrap();
            let mut second = || {
                clock.set(10);
                let lease = locks.acquire(clock.get(), 10).unwrap();
                clock.set(13);
                check_lease::publish(&lease, &clock, &store, NEW.to_vec(), || ()).unwrap();
                clock.set(17);
            };
            clock.set(2);
            if before {
                second();
                let end = check_lease::publish(&lease, &clock, &store, OLD.to_vec(), || ());
                assert_eq!(end, Err(check_lease::Expired));
                assert_eq!(*store.plan.borrow(), NEW);
            } else {
                let end = check_lease::publish(&lease, &clock, &store, OLD.to_vec(), second);
                assert_eq!(end, Ok(()));
                assert_eq!(*store.plan.borrow(), OLD);
            }
        }
    }

    /// Za svaki zakup i svaku pauzu na kraju važi noviji raspored.
    #[test]
    fn fencing_never_goes_back() {
        for (ttl, pause) in all() {
            let (a, b) = times(ttl, pause);
            let mut store = fencing::Store::default();
            let mut locks = fencing::LockService::default();
            let one = locks.acquire(0, ttl).unwrap();
            let two = locks.acquire(ttl, ttl).unwrap();
            assert!(one < two);
            if a < b {
                assert_eq!(store.write(one, OLD.to_vec()), Ok(()));
                assert_eq!(store.write(two, NEW.to_vec()), Ok(()));
            } else {
                assert_eq!(store.write(two, NEW.to_vec()), Ok(()));
                let stale = fencing::Stale {
                    sent: one,
                    newest: two,
                };
                assert_eq!(store.write(one, OLD.to_vec()), Err(stale));
            }
            assert_eq!(store.plan, NEW);
        }
    }

    /// Isti zakup sme da upiše više puta.
    #[test]
    fn same_token_may_write_again() {
        let mut store = fencing::Store::default();
        let token = fencing::LockService::default().acquire(0, 5).unwrap();
        assert_eq!(store.write(token, OLD.to_vec()), Ok(()));
        assert_eq!(store.write(token, NEW.to_vec()), Ok(()));
    }

    /// Dok novi ništa nije poslao, skladište prima i starog. Najava to zatvori.
    #[test]
    fn announcing_closes_the_early_gap() {
        for announce in [false, true] {
            let mut store = fencing::Store::default();
            let mut locks = fencing::LockService::default();
            let one = locks.acquire(0, 10).unwrap();
            let two = locks.acquire(10, 10).unwrap();
            if announce {
                store.enter(two).unwrap();
            }
            assert_eq!(store.write(one, OLD.to_vec()).is_ok(), !announce);
        }
    }
}
