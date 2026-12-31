//! Scoped threads instead of Arc: zbir računa podeljen na više niti, kad
//! funkcija dobija samo pogled na njih. Kopija u `Arc`-u, pozajmica u bloku
//! `scope`, i posao u pozadini kome `Arc` zaista treba.
//!
//! Pogled iz parametra ne sme u običnu nit:
//!
//! ```compile_fail,E0521
//! use std::thread;
//! fn total(amounts: &[u32]) -> u32 {
//!     let other = thread::spawn(move || amounts.iter().sum::<u32>());
//!     other.join().unwrap()
//! }
//! ```
//!
//! Ručka iz bloka ne može napolje, pa se blok ne pretvara u pozadinu:
//!
//! ```compile_fail
//! use std::thread;
//! fn start(amounts: &[u32]) {
//!     let handle = thread::scope(|s| s.spawn(|| amounts.len()));
//!     handle.join().unwrap();
//! }
//! ```
//!
//! Kroz `Arc` se ne piše, i u bloku i van njega:
//!
//! ```compile_fail,E0596
//! use std::sync::Arc;
//! let amounts = Arc::new(vec![1, 2, 3]);
//! amounts.iter_mut().for_each(|x| *x += 1);
//! ```
//!
//! Dve niti nad istim nizom za izmenu; `chunks_mut` je dozvoljen način:
//!
//! ```compile_fail,E0499
//! let mut amounts = vec![1, 2, 3];
//! std::thread::scope(|s| {
//!     s.spawn(|| amounts[0] += 1);
//!     s.spawn(|| amounts[1] += 1);
//! });
//! ```

pub mod background;
pub mod copied;
pub mod scoped;

#[cfg(test)]
mod tests {
    use super::{background, copied, scoped};
    use std::cell::RefCell;
    use std::panic::catch_unwind;
    use std::sync::atomic::{AtomicU32, Ordering};
    use std::sync::{Arc, Mutex, mpsc};
    use std::thread;

    const BILLS: [u32; 6] = [40, 10, 70, 20, 90, 30];

    #[test]
    fn page_example() {
        assert_eq!(copied::total(&BILLS, 2), 260);
        assert_eq!(scoped::total(&BILLS, 2), 260);
        let shared = Arc::new(BILLS.to_vec());
        let handle = background::start(Arc::clone(&shared), 2);
        // Pozivalac za to vreme čita iste račune.
        assert_eq!(shared.len(), 6);
        assert_eq!(handle.join().unwrap(), 260);
    }

    #[test]
    fn same_total_for_every_split() {
        for n in 0..12u32 {
            let bills: Vec<u32> = (1..=n).collect();
            let expected = n * (n + 1) / 2;
            for parts in 0..6 {
                assert_eq!(copied::total(&bills, parts), expected);
                assert_eq!(scoped::total(&bills, parts), expected);
                let handle = background::start(Arc::new(bills.clone()), parts);
                assert_eq!(handle.join().unwrap(), expected);
            }
        }
    }

    /// Delova može da bude manje nego što je traženo: pet računa na četiri
    /// niti daje delove od po dva, dakle tri.
    #[test]
    fn rounding_up_may_use_fewer_threads() {
        let sizes = |n: usize, parts: usize| -> Vec<usize> {
            let bills = vec![0; n];
            bills.chunks(n.div_ceil(parts)).map(<[i32]>::len).collect()
        };
        assert_eq!(sizes(5, 4), [2, 2, 1]);
        assert_eq!(sizes(5, 2), [3, 2]);
        assert_eq!(sizes(6, 3), [2, 2, 2]);
    }

    /// U bloku nit vidi baš račune pozivaoca, a `to_vec` pravi druge.
    #[test]
    fn who_copies_the_bills() {
        let at = |bills: &[u32]| bills.as_ptr() as usize;
        let bills = BILLS.to_vec();
        let view = &bills[..];
        let there = thread::scope(|s| s.spawn(|| at(view)).join().unwrap());
        assert_eq!(there, at(&bills));
        assert_ne!(at(&Arc::new(view.to_vec())), at(&bills));
        // Vec koji je već tu ulazi u Arc bez prepisivanja brojeva.
        let before = at(&bills);
        assert_eq!(at(&Arc::new(bills)), before);
        // Arc<[T]> je druga stvar: brojevi se prepišu uz brojač.
        let bills = BILLS.to_vec();
        let before = at(&bills);
        let copy: Arc<[u32]> = Arc::from(&bills[..]);
        assert_ne!(at(&copy), before);
    }

    /// Bez `collect` lanac je lenj: nit se pokrene, pa se odmah čeka.
    #[test]
    fn lazy_chain_waits_after_every_spawn() {
        let run = |collect: bool| {
            let log = RefCell::new(Vec::new());
            thread::scope(|s| {
                let started = BILLS.chunks(3).enumerate().map(|(i, part)| {
                    log.borrow_mut().push(format!("spawn {i}"));
                    (i, s.spawn(|| part.iter().sum::<u32>()))
                });
                let join = |(i, h): (usize, thread::ScopedJoinHandle<u32>)| {
                    log.borrow_mut().push(format!("join {i}"));
                    h.join().unwrap()
                };
                let total: u32 = if collect {
                    started.collect::<Vec<_>>().into_iter().map(join).sum()
                } else {
                    started.map(join).sum()
                };
                assert_eq!(total, 260);
            });
            log.into_inner()
        };
        assert_eq!(run(true), ["spawn 0", "spawn 1", "join 0", "join 1"]);
        assert_eq!(run(false), ["spawn 0", "join 0", "spawn 1", "join 1"]);
    }

    /// Svaka nit menja svoj deo, bez brave i bez kopije.
    #[test]
    fn writing_in_place() {
        let mut bills = BILLS.to_vec();
        let before = bills.as_ptr();
        thread::scope(|s| {
            for part in bills.chunks_mut(3) {
                s.spawn(|| part.iter_mut().for_each(|x| *x /= 10));
            }
        });
        assert_eq!(bills, [4, 1, 7, 2, 9, 3]);
        assert_eq!(bills.as_ptr(), before);
    }

    /// Brava bez `Arc`-a: u bloku je i na nju dovoljan pogled.
    #[test]
    fn a_borrowed_mutex_is_enough() {
        let largest = Mutex::new(0);
        thread::scope(|s| {
            for part in BILLS.chunks(2) {
                let largest = &largest;
                s.spawn(move || {
                    let mine = part.iter().copied().max().unwrap_or(0);
                    let mut all = largest.lock().unwrap();
                    *all = mine.max(*all);
                });
            }
        });
        assert_eq!(largest.into_inner().unwrap(), 90);
    }

    /// Obična nit radi i posle povratka, a računi žive i kad ih pozivalac
    /// pusti. Umesto sabiranja čeka znak koji stiže tek na kraju; čekanje
    /// ima rok, pa bi test pao, a ne stao.
    #[test]
    fn background_returns_before_the_work_is_done() {
        let (go, wait) = mpsc::channel::<()>();
        let shared = Arc::new(BILLS.to_vec());
        let theirs = Arc::clone(&shared);
        let handle = thread::spawn(move || {
            let limit = std::time::Duration::from_secs(10);
            (wait.recv_timeout(limit).is_ok(), theirs.len())
        });
        // Nit još radi, a pozivalac sme da pusti svoju ručku.
        assert!(!handle.is_finished());
        drop(shared);
        go.send(()).unwrap();
        assert_eq!(handle.join().unwrap(), (true, 6));
    }

    /// Kad deo pukne, ostali se ipak dovrše pre nego što panika izađe.
    #[test]
    fn panic_leaves_after_the_others_finish() {
        let done = AtomicU32::new(0);
        let result = catch_unwind(|| {
            thread::scope(|s| {
                let handles: Vec<_> = (0..4)
                    .map(|i| {
                        let done = &done;
                        s.spawn(move || {
                            assert!(i != 0, "loš račun");
                            done.fetch_add(1, Ordering::Relaxed);
                        })
                    })
                    .collect();
                handles.into_iter().for_each(|h| h.join().unwrap());
            })
        });
        assert!(result.is_err());
        assert_eq!(done.into_inner(), 3);
    }

    /// `join` vraća paniku kao vrednost, pa blok može da se završi mirno.
    #[test]
    fn joined_panic_is_a_value() {
        let results: Vec<bool> = thread::scope(|s| {
            let handles: Vec<_> = (0..3)
                .map(|i| s.spawn(move || assert!(i != 1, "loš račun")))
                .collect();
            handles.into_iter().map(|h| h.join().is_ok()).collect()
        });
        assert_eq!(results, [true, false, true]);
    }
}
