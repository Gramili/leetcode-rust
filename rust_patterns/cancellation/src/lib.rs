//! Cooperative cancellation: dug izveštaj koji korisnik prekine na pola. Bez
//! provere, provera po prodavnici, provera po strani uz ishod koji kaže da je
//! nepotpun, i prekid kao greška.
//!
//! Raspored je ulaz: `read` u testu podigne oznaku tokom zadate strane, pa se
//! isti prekid ponavlja svaki put.
//!
//! Do redova se ne stiže bez pitanja da li je izveštaj ceo:
//!
//! ```compile_fail,E0599
//! use pat_cancellation::per_page;
//! use std::sync::atomic::AtomicBool;
//! let stop = AtomicBool::new(false);
//! let report = per_page::report(&[("a", 2)], |_, _| 10, &stop);
//! println!("{}", report.len());
//! ```

pub mod as_error;
pub mod no_check;
pub mod per_page;
pub mod per_store;

#[cfg(test)]
mod tests {
    use super::{as_error, no_check, per_page, per_store};
    use as_error::Cancelled;
    use per_page::Report::{Complete, Partial};
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::sync::mpsc;
    use std::thread;
    use std::time::Duration;

    const STORES: [(&str, u32); 4] = [("a", 2), ("b", 4), ("c", 3), ("d", 1)];

    /// Pušta posao kome prekid stiže tokom strane `at` (0 je pre početka).
    /// Vraća ishod i broj pročitanih strana. Svaka strana donosi 10.
    fn stopped_at<T>(
        at: u32,
        work: impl FnOnce(&mut dyn FnMut(&str, u32) -> u32, &AtomicBool) -> T,
    ) -> (T, u32) {
        let (stop, mut pages) = (AtomicBool::new(at == 0), 0);
        let mut read = |_: &str, _: u32| {
            pages += 1;
            if pages == at {
                stop.store(true, Ordering::Relaxed);
            }
            10
        };
        let out = work(&mut read, &stop);
        (out, pages)
    }

    #[test]
    fn page_example() {
        let all = vec![("a", 20), ("b", 40), ("c", 30), ("d", 10)];
        let got = stopped_at(3, |read, _| no_check::report(&STORES, read));
        assert_eq!(got, (all, 10));
        // Započeta prodavnica se čita do kraja, a ishod ne kaže da fali.
        let got = stopped_at(3, |read, stop| per_store::report(&STORES, read, stop));
        assert_eq!(got, (vec![("a", 20), ("b", 40)], 6));
        let got = stopped_at(3, |read, stop| per_page::report(&STORES, read, stop));
        assert_eq!(got, (Partial(vec![("a", 20)]), 3));
        let got = stopped_at(3, |read, stop| as_error::report(&STORES, read, stop));
        assert_eq!(got, (Err(Cancelled), 3));
    }

    /// Prekid tokom svake moguće strane: posle njega se više ne čita, i u
    /// izveštaju su samo cele prodavnice.
    #[test]
    fn every_moment() {
        let total: u32 = STORES.iter().map(|s| s.1).sum();
        for at in 0..=total + 2 {
            let (got, pages) = stopped_at(at, |r, s| per_page::report(&STORES, r, s));
            let (all, rows) = match got {
                Complete(rows) => (true, rows),
                Partial(rows) => (false, rows),
            };
            // Prekid tokom poslednje strane više nema šta da prekine.
            assert_eq!((all, pages), (at >= total, at.min(total)));
            for (row, store) in rows.iter().zip(&STORES) {
                assert_eq!(*row, (store.0, store.1 * 10));
            }
            let (got, same) = stopped_at(at, |r, s| as_error::report(&STORES, r, s));
            assert_eq!((got.is_ok(), same), (all, pages));
            // Provera po prodavnici staje na prvoj granici posle prekida.
            let (_, late) = stopped_at(at, |r, s| per_store::report(&STORES, r, s));
            let ends = [0, 2, 6, 9, 10];
            let end = ends.into_iter().find(|&e| e >= at).unwrap_or(total);
            assert_eq!(late, end);
        }
    }

    /// Jedna velika prodavnica: provera po prodavnici ne stigne da pomogne.
    #[test]
    fn one_big_store() {
        let stores = [("a", 1), ("b", 10)];
        let (rows, pages) = stopped_at(2, |r, s| per_store::report(&stores, r, s));
        assert_eq!((rows.len(), pages), (2, 11));
    }

    /// Slika „Polovičan zbir“: `break` napušta samo unutrašnju petlju.
    #[test]
    fn break_leaves_only_the_inner_loop() {
        let (rows, pages) = stopped_at(3, |read, stop| {
            let mut rows = Vec::new();
            for (name, pages) in STORES {
                let mut sum = 0;
                for page in 1..=pages {
                    if stop.load(Ordering::Relaxed) {
                        break;
                    }
                    sum += read(name, page);
                }
                rows.push((name, sum));
            }
            rows
        });
        assert_eq!(pages, 3);
        assert_eq!(rows, [("a", 20), ("b", 10), ("c", 0), ("d", 0)]);
    }

    /// Ista oznaka za drugi posao: podignuta je od prošlog puta.
    #[test]
    fn a_flag_is_for_one_job() {
        let stop = AtomicBool::new(false);
        stop.store(true, Ordering::Relaxed);
        let first = per_page::report(&STORES, |_, _| 10, &stop);
        let second = per_page::report(&STORES, |_, _| 10, &stop);
        assert_eq!((first, second), (Partial(vec![]), Partial(vec![])));
    }

    /// Provera u svakom 1024. krugu: zakasni najviše 1023 kruga.
    #[test]
    fn checking_every_1024_steps() {
        for at in [0, 1, 1023, 1024, 1025, 5000] {
            let stop = AtomicBool::new(false);
            let mut done = 0;
            for i in 0..10_000_u32 {
                if i % 1024 == 0 && stop.load(Ordering::Relaxed) {
                    break;
                }
                if i == at {
                    stop.store(true, Ordering::Relaxed);
                }
                done = i + 1;
            }
            assert!(done > at && done - at <= 1024);
            assert_eq!(done, (at / 1024 + 1) * 1024);
        }
    }

    /// Prava druga nit: prekid stiže dok radnik čita stranu 3. Poruke
    /// drže redosled, a svako čekanje ima rok.
    #[test]
    fn from_another_thread() {
        let limit = Duration::from_secs(10);
        let stop = AtomicBool::new(false);
        let (started, page) = mpsc::channel();
        let (go, wait) = mpsc::channel();
        let stop = &stop;
        let got = thread::scope(|scope| {
            let worker = scope.spawn(move || {
                let mut n = 0;
                let read = |_: &str, _: u32| {
                    n += 1;
                    if n == 3 {
                        started.send(()).unwrap();
                        wait.recv_timeout(limit).unwrap();
                    }
                    10
                };
                per_page::report(&STORES, read, stop)
            });
            page.recv_timeout(limit).unwrap();
            stop.store(true, Ordering::Relaxed);
            go.send(()).unwrap();
            worker.join().unwrap()
        });
        assert_eq!(got, Partial(vec![("a", 20)]));
    }

    /// Slika „Nit koja čeka“: oznaka ne budi `recv`, a zatvaranje kanala da.
    #[test]
    fn the_flag_does_not_wake_recv() {
        let stop = AtomicBool::new(false);
        let (tx, rx) = mpsc::channel::<u32>();
        thread::scope(|scope| {
            let stop = &stop;
            let worker = scope.spawn(move || {
                while !stop.load(Ordering::Relaxed) {
                    if rx.recv().is_err() {
                        return "kanal zatvoren";
                    }
                }
                "oznaka"
            });
            // Prva poruka je primljena, pa radnik opet čeka u recv.
            tx.send(1).unwrap();
            thread::sleep(Duration::from_millis(50));
            stop.store(true, Ordering::Relaxed);
            thread::sleep(Duration::from_millis(50));
            assert!(!worker.is_finished());
            drop(tx);
            assert_eq!(worker.join().unwrap(), "kanal zatvoren");
        });
    }

    /// Popravka sa slike: čekanje sa rokom, pa provera. Kanal je otvoren.
    #[test]
    fn recv_timeout_sees_the_flag() {
        let stop = AtomicBool::new(false);
        let (tx, rx) = mpsc::channel::<u32>();
        thread::scope(|scope| {
            let stop = &stop;
            let worker = scope.spawn(move || {
                while !stop.load(Ordering::Relaxed) {
                    let _ = rx.recv_timeout(Duration::from_millis(5));
                }
            });
            stop.store(true, Ordering::Relaxed);
            worker.join().unwrap();
        });
        drop(tx);
    }

    /// Ko pusti stražara, prekine posao, i kad izađe sa `?` ili panikom.
    #[test]
    fn dropping_a_guard_cancels() {
        struct CancelOnDrop<'a>(&'a AtomicBool);
        impl Drop for CancelOnDrop<'_> {
            fn drop(&mut self) {
                self.0.store(true, Ordering::Relaxed);
            }
        }
        let stop = AtomicBool::new(false);
        drop(CancelOnDrop(&stop));
        let got = per_page::report(&STORES, |_, _| 10, &stop);
        assert_eq!(got, Partial(vec![]));
    }
}
