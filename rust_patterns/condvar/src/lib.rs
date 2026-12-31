//! Condvar instead of a busy loop: nit štampača čeka dokumente. Petlja koja
//! stalno pita, `Condvar` sa jednom proverom, i `wait_while`.
//!
//! `wait` uzima čuvara brave u vlasništvo. Ko ga posle toga koristi, a nije
//! uzeo novog, ne prolazi prevođenje:
//!
//! ```compile_fail,E0382
//! use std::sync::{Condvar, Mutex};
//! let (ready, changed) = (Mutex::new(false), Condvar::new());
//! let guard = ready.lock().unwrap();
//! let _woken = changed.wait(guard);
//! println!("{}", *guard);
//! ```
//!
//! Bez čuvara se ne može ni pozvati:
//!
//! ```compile_fail,E0308
//! use std::sync::{Condvar, Mutex};
//! let (ready, changed) = (Mutex::new(false), Condvar::new());
//! let _woken = changed.wait(&ready);
//! ```
//!
//! Isto čekanje, napisano petljom umesto sa `wait_while`:
//!
//! ```
//! use std::sync::{Condvar, Mutex};
//! let (ready, changed) = (Mutex::new(false), Condvar::new());
//! std::thread::scope(|scope| {
//!     scope.spawn(|| {
//!         *ready.lock().unwrap() = true;
//!         changed.notify_one();
//!     });
//!     let mut guard = ready.lock().unwrap();
//!     while !*guard {
//!         guard = changed.wait(guard).unwrap();
//!     }
//!     assert!(*guard);
//! });
//! ```

pub mod busy_loop;
pub mod wait_once;
pub mod wait_while;

#[cfg(test)]
mod tests {
    use super::{busy_loop, wait_once, wait_while};
    use std::collections::VecDeque;
    use std::sync::atomic::{AtomicBool, Ordering::SeqCst};
    use std::sync::{Arc, Condvar, Mutex};
    use std::thread::{self, JoinHandle};
    use std::time::{Duration, Instant};

    /// Čeka nit najviše 20 s, da nijedan test ne može da stane zauvek.
    /// `nudge` se zove dok nit radi.
    fn finish<T>(handle: JoinHandle<T>, mut nudge: impl FnMut()) -> T {
        let start = Instant::now();
        while !handle.is_finished() {
            assert!(start.elapsed() < Duration::from_secs(20), "nit stoji");
            nudge();
            thread::sleep(Duration::from_micros(200));
        }
        handle.join().unwrap()
    }

    /// Primer sa strane: buđenje bez posla, pa a, pa b, pa kraj.
    #[test]
    fn page_example() {
        // Petlja nema šta da probudi; samo stalno pita.
        let queue = Arc::new(busy_loop::Queue::default());
        let copy = queue.clone();
        let printer = thread::spawn(move || busy_loop::print_all(&copy));
        queue.push("a");
        queue.push("b");
        queue.close();
        assert_eq!(finish(printer, || ()), ["a", "b"]);

        // Jedna provera: buđenje bez posla izgleda kao kraj.
        let queue = Arc::new(wait_once::Queue::default());
        let copy = queue.clone();
        let printer = thread::spawn(move || wait_once::print_all(&copy));
        let printed = finish(printer, || queue.changed.notify_all());
        assert!(printed.is_empty());
        queue.push("a");
        queue.push("b");
        queue.close();
        assert_eq!(queue.state.lock().unwrap().jobs, ["a", "b"]);

        // Provera posle svakog buđenja: hiljadu praznih ne menja ništa.
        let queue = Arc::new(wait_while::Queue::default());
        let copy = queue.clone();
        let printer = thread::spawn(move || wait_while::print_all(&copy));
        for _ in 0..1000 {
            queue.changed.notify_all();
        }
        assert!(!printer.is_finished());
        queue.push("a");
        queue.push("b");
        queue.close();
        assert_eq!(finish(printer, || ()), ["a", "b"]);
    }

    /// Bez ijednog lažnog buđenja: posao se pojavi, ali ga uzme drugi.
    #[test]
    fn another_worker_takes_the_job_first() {
        let queue = Arc::new(wait_once::Queue::default());
        let copy = queue.clone();
        let printer = thread::spawn(move || copy.take());
        let got = finish(printer, || {
            let mut state = queue.state.lock().unwrap();
            state.jobs.push_back("a".to_string());
            queue.changed.notify_one();
            // Brava je još ovde, pa probuđeni ne može da stigne pre.
            assert_eq!(state.jobs.pop_front().as_deref(), Some("a"));
        });
        assert_eq!(got, None);
        assert!(!queue.state.lock().unwrap().closed);
    }

    /// Dokumenti stignu tačno jednom, sa više niti na obe strane.
    #[test]
    fn many_threads() {
        macro_rules! run {
            ($m:ident) => {{
                let queue = Arc::new($m::Queue::default());
                let workers: Vec<_> = (0..3)
                    .map(|_| {
                        let queue = queue.clone();
                        thread::spawn(move || $m::print_all(&queue))
                    })
                    .collect();
                let senders: Vec<_> = (0..4)
                    .map(|s| {
                        let queue = queue.clone();
                        thread::spawn(move || {
                            for i in 0..100 {
                                queue.push(&format!("{s}-{i:02}"));
                            }
                        })
                    })
                    .collect();
                for sender in senders {
                    finish(sender, || ());
                }
                queue.close();
                let mut all: Vec<String> = Vec::new();
                for worker in workers {
                    all.extend(finish(worker, || ()));
                }
                all.sort();
                all
            }};
        }
        let mut expected: Vec<String> = (0..4)
            .flat_map(|s| (0..100).map(move |i| format!("{s}-{i:02}")))
            .collect();
        expected.sort();
        assert_eq!(run!(busy_loop), expected);
        assert_eq!(run!(wait_while), expected);
    }

    /// `close` budi sve koji čekaju.
    #[test]
    fn close_wakes_everyone() {
        let queue = Arc::new(wait_while::Queue::default());
        let workers: Vec<_> = (0..3)
            .map(|_| {
                let queue = queue.clone();
                thread::spawn(move || queue.take())
            })
            .collect();
        queue.close();
        for worker in workers {
            assert_eq!(finish(worker, || ()), None);
        }
    }

    /// Zatvoren red se prvo isprazni.
    #[test]
    fn closed_queue_is_drained_first() {
        let queue = wait_while::Queue::default();
        queue.push("a");
        queue.close();
        assert_eq!(queue.take().as_deref(), Some("a"));
        assert_eq!(queue.take(), None);
    }

    /// Uslov van brave: promena i javljanje padnu između provere i spavanja.
    /// Red događaja je zadat u jednoj niti, pa se ponavlja uvek isto.
    #[test]
    fn wakeup_is_lost_without_the_lock() {
        let (lock, changed) = (Mutex::new(()), Condvar::new());
        let limit = Duration::from_millis(50);
        // Pravo lažno buđenje bi prekinulo čekanje, pa ima više pokušaja.
        let lost = (0..5).any(|_| {
            let ready = AtomicBool::new(false);
            let guard = lock.lock().unwrap();
            assert!(!ready.load(SeqCst));
            // Ovo je druga nit; brava je ne zaustavlja, jer je ne traži.
            ready.store(true, SeqCst);
            changed.notify_all();
            let (_guard, end) = changed.wait_timeout(guard, limit).unwrap();
            // Spremno je sve vreme, a čekalo se do isteka roka.
            end.timed_out() && ready.load(SeqCst)
        });
        assert!(lost);
    }

    /// Dok se uslov proverava, brava je zauzeta: promena ne može u procep.
    #[test]
    fn condition_is_checked_under_the_lock() {
        let (jobs, changed) = (Mutex::new(VecDeque::from([1])), Condvar::new());
        let guard = jobs.lock().unwrap();
        let mut checks = 0;
        let empty = |jobs_now: &mut VecDeque<i32>| {
            checks += 1;
            assert!(jobs.try_lock().is_err());
            jobs_now.is_empty()
        };
        let mut guard = changed.wait_while(guard, empty).unwrap();
        assert_eq!(guard.pop_front(), Some(1));
        // Posao je već bio tu, pa se nije ni spavalo.
        assert_eq!(checks, 1);
    }

    /// Dok jedna nit spava u `wait`, brava je slobodna.
    #[test]
    fn waiting_releases_the_lock() {
        let queue = Arc::new(wait_while::Queue::default());
        let copy = queue.clone();
        let printer = thread::spawn(move || copy.take());
        let copy = queue.clone();
        let visitor = thread::spawn(move || {
            for _ in 0..100 {
                // Da je štampač drži, ovaj red bi stajao.
                assert!(copy.state.lock().unwrap().jobs.is_empty());
            }
        });
        finish(visitor, || ());
        queue.push("a");
        assert_eq!(finish(printer, || ()).as_deref(), Some("a"));
    }

    /// Čekanje sa rokom: ishod kaže da li je uslov ispunjen na vreme.
    #[test]
    fn wait_with_a_limit() {
        let (ready, changed) = (Mutex::new(false), Condvar::new());
        let guard = ready.lock().unwrap();
        let limit = Duration::from_millis(5);
        let (guard, end) = changed
            .wait_timeout_while(guard, limit, |ready| !*ready)
            .unwrap();
        assert!(end.timed_out() && !*guard);
    }
}
