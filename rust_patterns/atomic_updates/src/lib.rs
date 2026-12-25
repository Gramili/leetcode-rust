//! Atomic update instead of load and store: više niti uzima mesta sa istog
//! brojača. Čitanje pa upis, provera pa oduzimanje, `fetch_update`, i brava
//! kad uz broj ide još nešto.
//!
//! Običan broj ne može ni pogrešno: dve niti ga ne mogu menjati uporedo.
//!
//! ```compile_fail,E0499
//! let mut free = 3;
//! std::thread::scope(|s| {
//!     s.spawn(|| free -= 2);
//!     s.spawn(|| free -= 2);
//! });
//! ```

pub mod check_then_sub;
pub mod load_store;
pub mod locked;
pub mod update;

#[cfg(test)]
mod tests {
    use super::{check_then_sub, load_store, locked, update};
    use std::sync::atomic::{AtomicU32, Ordering::Relaxed};
    use std::sync::{Barrier, Mutex};

    /// Jedna nit, razložena na korake koji se pred drugima vide kao celina.
    #[derive(Clone, Default)]
    struct Worker {
        want: u32,
        seen: Option<u32>,
        got: Option<bool>,
        tries: u32,
    }

    type Step = fn(&AtomicU32, &mut Worker);

    fn load_store_step(free: &AtomicU32, w: &mut Worker) {
        match w.seen {
            None => {
                let left = free.load(Relaxed);
                w.seen = Some(left);
                w.got = (left < w.want).then_some(false);
            }
            Some(left) => {
                free.store(left - w.want, Relaxed);
                w.got = Some(true);
            }
        }
    }

    fn check_then_sub_step(free: &AtomicU32, w: &mut Worker) {
        match w.seen {
            None => load_store_step(free, w),
            Some(_) => {
                free.fetch_sub(w.want, Relaxed);
                w.got = Some(true);
            }
        }
    }

    /// Telo `fetch_update` iz standardne biblioteke, korak po korak.
    fn update_step(free: &AtomicU32, w: &mut Worker) {
        let Some(left) = w.seen else {
            return load_store_step(free, w);
        };
        w.tries += 1;
        match free.compare_exchange(left, left - w.want, Relaxed, Relaxed) {
            Ok(_) => w.got = Some(true),
            Err(now) => {
                w.seen = Some(now);
                w.got = (now < w.want).then_some(false);
            }
        }
    }

    /// Pusti korake zadatim redom, pa ostatak nit po nit.
    fn run(start: u32, wants: &[u32], order: &[usize], step: Step) -> (Vec<bool>, u32, u32) {
        let free = AtomicU32::new(start);
        let mut all: Vec<Worker> = wants
            .iter()
            .map(|&want| Worker {
                want,
                ..Default::default()
            })
            .collect();
        let rest = (0..wants.len()).flat_map(|i| [i; 9]);
        for i in order.iter().copied().chain(rest) {
            if all[i].got.is_none() {
                step(&free, &mut all[i]);
            }
        }
        let tries = all.iter().map(|w| w.tries).sum();
        let got = all.iter().map(|w| w.got.unwrap()).collect();
        (got, free.into_inner(), tries)
    }

    const ABAB: [usize; 4] = [0, 1, 0, 1];

    #[test]
    fn page_example() {
        // Traženo 2 i 2, a slobodna su 3.
        let lost = run(3, &[2, 2], &ABAB, load_store_step);
        assert_eq!(lost, (vec![true, true], 1, 0));
        let below = run(3, &[2, 2], &ABAB, check_then_sub_step);
        assert_eq!(below, (vec![true, true], u32::MAX, 0));
        let good = run(3, &[2, 2], &ABAB, update_step);
        assert_eq!(good, (vec![true, false], 1, 2));
        // Mesta ima za oboje: drugi pokušaj uspe posle ponovnog računanja.
        let retried = run(5, &[2, 2], &ABAB, update_step);
        assert_eq!(retried, (vec![true, true], 1, 3));
        // Isto to, a izmena je izgubljena.
        let lost = run(5, &[2, 2], &ABAB, load_store_step);
        assert_eq!(lost, (vec![true, true], 3, 0));
    }

    /// Svaki raspored od osam koraka tri niti, i više početnih brojeva.
    #[test]
    fn every_schedule() {
        let (mut lost, mut below) = (0, 0);
        for start in 0..=7u32 {
            for code in 0..3usize.pow(8) {
                let order: Vec<usize> = (0..8).map(|i| code / 3usize.pow(i) % 3).collect();
                let wants = [2, 3, 1];
                let fair = |(got, left, _): &(Vec<bool>, u32, u32)| {
                    let sold: u32 = wants.iter().zip(got).map(|(w, &g)| w * g as u32).sum();
                    sold.wrapping_add(*left) == start && sold <= start
                };
                assert!(fair(&run(start, &wants, &order, update_step)));
                lost += !fair(&run(start, &wants, &order, load_store_step)) as u32;
                let sub = run(start, &wants, &order, check_then_sub_step);
                below += (sub.1 > start) as u32;
            }
        }
        assert!(lost > 0 && below > 0);
    }

    /// Bez drugih niti sva četiri rade isto.
    #[test]
    fn alone_all_agree() {
        for start in 0..6 {
            for n in 0..6 {
                let (a, b, c) = (
                    AtomicU32::new(start),
                    AtomicU32::new(start),
                    AtomicU32::new(start),
                );
                let trip = Mutex::new(locked::Trip {
                    free: start,
                    groups: vec![],
                });
                let got = update::take(&c, n);
                assert_eq!(got, n <= start);
                assert_eq!(load_store::take(&a, n), got);
                assert_eq!(check_then_sub::take(&b, n), got);
                assert_eq!(locked::take(&trip, n), got);
                let left = if got { start - n } else { start };
                assert_eq!(a.into_inner(), left);
                assert_eq!(b.into_inner(), left);
                assert_eq!(c.into_inner(), left);
                assert_eq!(trip.into_inner().unwrap().free, left);
            }
        }
    }

    /// Osam pravih niti: proda se tačno onoliko koliko ima.
    #[test]
    fn real_threads_sell_exactly_what_exists() {
        let (free, sold, start) = (AtomicU32::new(1000), AtomicU32::new(0), Barrier::new(8));
        let trip = Mutex::new(locked::Trip {
            free: 1000,
            groups: vec![],
        });
        std::thread::scope(|s| {
            for _ in 0..8 {
                s.spawn(|| {
                    start.wait();
                    while update::take(&free, 3) {
                        sold.fetch_add(3, Relaxed);
                    }
                    while locked::take(&trip, 3) {}
                });
            }
        });
        assert_eq!((sold.into_inner(), free.into_inner()), (999, 1));
        let trip = trip.into_inner().unwrap();
        assert_eq!((trip.groups.len(), trip.free), (333, 1));
    }

    /// Sam brojač bez uslova: `fetch_add` vraća prethodnu vrednost, pa
    /// svaka nit dobije svoj redni broj.
    #[test]
    fn fetch_add_hands_out_unique_numbers() {
        let next = AtomicU32::new(0);
        let ask = || -> Vec<u32> { (0..100).map(|_| next.fetch_add(1, Relaxed)).collect() };
        let mut all = std::thread::scope(|s| {
            let hands: Vec<_> = (0..4).map(|_| s.spawn(ask)).collect();
            let join = |h: std::thread::ScopedJoinHandle<Vec<u32>>| h.join().unwrap();
            hands.into_iter().flat_map(join).collect::<Vec<u32>>()
        });
        all.sort();
        assert_eq!(all, (0..400).collect::<Vec<u32>>());
    }

    /// Prelaz ispod nule nije panika ni u jednom izdanju.
    #[test]
    fn fetch_sub_wraps() {
        let free = AtomicU32::new(1);
        assert_eq!(free.fetch_sub(2, Relaxed), 1);
        assert_eq!(free.into_inner(), 4_294_967_295);
    }

    /// Dva atomika: ko čita između dve izmene vidi zbir koji ne postoji.
    #[test]
    fn two_atomics_are_not_one_value() {
        let (free, sold) = (AtomicU32::new(3), AtomicU32::new(0));
        let seen = || free.load(Relaxed) + sold.load(Relaxed);
        assert_eq!(seen(), 3);
        assert!(update::take(&free, 2));
        assert_eq!(seen(), 1);
        sold.fetch_add(2, Relaxed);
        assert_eq!(seen(), 3);
    }

    /// `compare_exchange` poredi vrednost, a ne istoriju.
    #[test]
    fn same_value_different_history() {
        let free = AtomicU32::new(3);
        let seen = free.load(Relaxed);
        free.fetch_sub(2, Relaxed);
        free.fetch_add(2, Relaxed);
        assert_eq!(free.compare_exchange(seen, 1, Relaxed, Relaxed), Ok(3));
    }

    /// `fetch_update` vraća staru vrednost i kad uspe i kad odustane.
    #[test]
    fn fetch_update_returns_the_previous_value() {
        let free = AtomicU32::new(3);
        let take = |n: u32| free.fetch_update(Relaxed, Relaxed, |left| left.checked_sub(n));
        assert_eq!(take(2), Ok(3));
        assert_eq!(take(2), Err(1));
        assert_eq!(free.load(Relaxed), 1);
    }
}
