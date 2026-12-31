//! Graceful shutdown: pisma šalje posebna nit, a program se gasi. Nit koju
//! niko ne čeka, čekanje sa otvorenim kanalom, zatvaranje pa čekanje, i
//! prekid koji vraća ono što nije stiglo.
//!
//! Posle `finish` nema ko da šalje, i to vidi prevodilac:
//!
//! ```compile_fail,E0382
//! use pat_graceful_shutdown::close_then_join::Mailer;
//! let mailer = Mailer::start(|_| {});
//! mailer.finish().unwrap();
//! mailer.send("kasno").unwrap();
//! ```
//!
//! Iz tipa koji ima svoj `Drop` polje ne može da se iznese. Zato tamo
//! treba `Option` i `take`:
//!
//! ```compile_fail,E0509
//! use std::sync::mpsc::Sender;
//! struct Mailer {
//!     tx: Sender<String>,
//! }
//! impl Mailer {
//!     fn finish(self) {
//!         drop(self.tx);
//!     }
//! }
//! impl Drop for Mailer {
//!     fn drop(&mut self) {}
//! }
//! ```

pub mod close_then_join;
pub mod detached;
pub mod join_in_drop;
pub mod stop_and_return;

#[cfg(test)]
mod tests {
    use super::{close_then_join, detached, join_in_drop, stop_and_return};
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::sync::mpsc::{self, Receiver, RecvTimeoutError, Sender, TryRecvError, TrySendError};
    use std::sync::{Arc, Mutex};
    use std::thread;
    use std::time::Duration;

    /// Granica čekanja: test koji je greškom zapeo padne, a ne visi.
    const LIMIT: Duration = Duration::from_secs(10);
    const LETTERS: [&str; 4] = ["a", "b", "c", "d"];

    /// Uradi posao u drugoj niti i sačekaj ga najduže `limit`.
    fn within<T: Send + 'static>(
        limit: Duration,
        work: impl FnOnce() -> T + Send + 'static,
    ) -> Option<T> {
        let (tx, rx) = mpsc::channel();
        thread::spawn(move || {
            let _ = tx.send(work());
        });
        rx.recv_timeout(limit).ok()
    }

    /// Dostava koja za svako pismo čeka dozvolu, pa ga javi. Čekanje je
    /// ograničeno, i prestaje i kad test nestane.
    fn gated() -> (impl FnMut(String) + Send, Sender<()>, Receiver<String>) {
        let (allow, gate) = mpsc::channel::<()>();
        let (out, delivered) = mpsc::channel();
        let deliver = move |letter| {
            if gate.recv_timeout(LIMIT).is_ok() {
                let _ = out.send(letter);
            }
        };
        (deliver, allow, delivered)
    }

    /// Kraj funkcije ne čeka ništa: poslata su sva pisma, stiglo je jedno.
    #[test]
    fn detached_does_not_wait() {
        let (deliver, allow, delivered) = gated();
        {
            let mailer = detached::Mailer::start(deliver);
            for letter in LETTERS {
                assert_eq!(mailer.send(letter), Ok(()));
            }
            allow.send(()).unwrap();
            assert_eq!(delivered.recv_timeout(LIMIT).as_deref(), Ok("a"));
        }
        // Ovde bi se `main` završio, i program sa njim.
        assert_eq!(delivered.try_recv(), Err(TryRecvError::Empty));
    }

    /// Sva pisma stignu, a `drop` se ipak ne vrati. Dve zaglavljene niti
    /// nestaju sa programom za testove; ovaj test čeka samo 100 ms.
    #[test]
    fn join_in_drop_never_returns() {
        let (out, delivered) = mpsc::channel();
        let ended = within(Duration::from_millis(100), move || {
            let mailer = join_in_drop::Mailer::start(move |l| out.send(l).unwrap());
            for letter in LETTERS {
                mailer.send(letter).unwrap();
            }
        });
        assert_eq!(ended, None);
        for letter in LETTERS {
            assert_eq!(delivered.recv_timeout(LIMIT).as_deref(), Ok(letter));
        }
    }

    /// Zašto: u telu `drop` polja još postoje, pa kanal nije zatvoren.
    #[test]
    fn fields_outlive_the_drop_body() {
        struct Probe<'a> {
            _tx: Sender<u8>,
            rx: &'a Receiver<u8>,
        }
        impl Drop for Probe<'_> {
            fn drop(&mut self) {
                assert_eq!(self.rx.try_recv(), Err(TryRecvError::Empty));
            }
        }
        let (tx, rx) = mpsc::channel();
        drop(Probe { _tx: tx, rx: &rx });
        assert_eq!(rx.try_recv(), Err(TryRecvError::Disconnected));
    }

    /// Zatvaranje pa čekanje: sve je dostavljeno kad se `finish` vrati.
    #[test]
    fn close_then_join_delivers_everything() {
        let (out, delivered) = mpsc::channel();
        let sent = within(LIMIT, move || {
            let mailer = close_then_join::Mailer::start(move |l| out.send(l).unwrap());
            for letter in LETTERS {
                mailer.send(letter).unwrap();
            }
            mailer.finish().unwrap()
        });
        assert_eq!(sent, Some(4));
        assert_eq!(delivered.try_iter().collect::<Vec<_>>(), LETTERS);
    }

    /// Prazan red: nit čeka pismo, i zatvaranje je budi.
    #[test]
    fn finish_wakes_an_idle_worker() {
        let sent = within(LIMIT, || {
            close_then_join::Mailer::start(|_| {}).finish().unwrap()
        });
        assert_eq!(sent, Some(0));
    }

    /// Bez `finish` je i izabrano rešenje samo puštena nit.
    #[test]
    fn forgotten_finish_loses_letters() {
        let (deliver, _allow, delivered) = gated();
        let mailer = close_then_join::Mailer::start(deliver);
        mailer.send("a").unwrap();
        drop(mailer);
        assert_eq!(delivered.try_recv(), Err(TryRecvError::Empty));
    }

    /// Ko drži zajednički primerak, ne može da ga zatvori dok ga drže i drugi.
    #[test]
    fn shared_mailer_closes_after_the_last_owner() {
        let mailer = Arc::new(close_then_join::Mailer::start(|_| {}));
        let other = Arc::clone(&mailer);
        let asker = thread::spawn(move || other.send("iz druge niti").unwrap());
        asker.join().unwrap();
        // Niti su završene, pa je ovo jedini vlasnik.
        let mailer = Arc::into_inner(mailer).unwrap();
        assert_eq!(within(LIMIT, || mailer.finish().unwrap()), Some(1));
    }

    /// Program se gasi dok traje pismo b: ono se završi, ostala se vrate.
    #[test]
    fn stop_returns_what_was_not_sent() {
        let (out, delivered) = mpsc::channel();
        let left = within(LIMIT, move || {
            let stop = Arc::new(AtomicBool::new(false));
            let raise = Arc::clone(&stop);
            let mailer = stop_and_return::Mailer::start(stop, move |letter| {
                if letter == "b" {
                    raise.store(true, Ordering::Relaxed);
                }
                out.send(letter).unwrap();
            });
            for letter in LETTERS {
                mailer.send(letter).unwrap();
            }
            mailer.finish().unwrap()
        });
        assert_eq!(left.unwrap(), ["c", "d"]);
        assert_eq!(delivered.try_iter().collect::<Vec<_>>(), ["a", "b"]);
    }

    /// Oznaka sama ne budi nit koja čeka: kanal je i dalje otvoren.
    #[test]
    fn the_flag_alone_does_not_wake() {
        let stop = Arc::new(AtomicBool::new(false));
        let mailer = stop_and_return::Mailer::start(Arc::clone(&stop), |_| unreachable!());
        stop.store(true, Ordering::Relaxed);
        // Nit je tu i prima: pismo ode u red, a ne nazad.
        assert_eq!(mailer.send("kasno"), Ok(()));
        let left = within(LIMIT, || mailer.finish().unwrap());
        assert_eq!(left.unwrap(), ["kasno"]);
    }

    /// Nit koja je pukla: `finish` to javi, a `send` vrati pismo.
    #[test]
    fn a_crash_is_reported() {
        let failed = within(LIMIT, || {
            let mailer = close_then_join::Mailer::start(|_| panic!("server ne radi"));
            mailer.send("a").unwrap();
            // Kad se nit raspadne, njen kraj kanala nestane, i pismo se vraća.
            while mailer.send("b").is_ok() {
                thread::yield_now();
            }
            assert_eq!(mailer.send("c"), Err("c".to_string()));
            mailer.finish().is_err()
        });
        assert_eq!(failed, Some(true));
    }

    /// Isto iz `Drop`, sa `Option` oko pošiljaoca, kao u knjizi.
    struct OnDrop {
        tx: Option<Sender<String>>,
        worker: Option<thread::JoinHandle<()>>,
    }

    impl Drop for OnDrop {
        fn drop(&mut self) {
            drop(self.tx.take());
            if let Some(worker) = self.worker.take() {
                let _ = worker.join();
            }
        }
    }

    #[test]
    fn drop_that_closes_first() {
        let (out, delivered) = mpsc::channel();
        let ended = within(LIMIT, move || {
            let (tx, rx) = mpsc::channel::<String>();
            let worker = thread::spawn(move || rx.iter().for_each(|l| out.send(l).unwrap()));
            let mailer = OnDrop {
                tx: Some(tx),
                worker: Some(worker),
            };
            mailer.tx.as_ref().unwrap().send("a".into()).unwrap();
        });
        assert_eq!(ended, Some(()));
        assert_eq!(delivered.try_recv().as_deref(), Ok("a"));
    }

    /// Tri niti čitaju iz istog reda. Jedno zatvaranje probudi sve tri.
    #[test]
    fn one_close_stops_every_worker() {
        let total = within(LIMIT, || {
            let (tx, rx) = mpsc::channel();
            let rx = Arc::new(Mutex::new(rx));
            let workers: Vec<_> = (0..3)
                .map(|_| {
                    let rx = Arc::clone(&rx);
                    thread::spawn(move || {
                        let mut sent = 0;
                        loop {
                            let Ok(_letter) = rx.lock().unwrap().recv() else {
                                break sent;
                            };
                            sent += 1;
                        }
                    })
                })
                .collect();
            for i in 0..100 {
                tx.send(i).unwrap();
            }
            drop(tx);
            workers.into_iter().map(|w| w.join().unwrap()).sum::<i32>()
        });
        assert_eq!(total, Some(100));
    }

    /// Lanac: zatvara se samo prvi red, a kraj putuje dalje sam.
    #[test]
    fn the_end_travels_down_the_chain() {
        let got = within(LIMIT, || {
            let (letters, to_format) = mpsc::channel::<u32>();
            let (texts, to_send) = mpsc::channel::<String>();
            let format = thread::spawn(move || {
                for n in to_format {
                    texts.send(format!("pismo {n}")).unwrap();
                }
            });
            let send = thread::spawn(move || to_send.iter().collect::<Vec<_>>());
            letters.send(1).unwrap();
            letters.send(2).unwrap();
            drop(letters);
            format.join().unwrap();
            send.join().unwrap()
        });
        assert_eq!(got.unwrap(), ["pismo 1", "pismo 2"]);
    }

    /// Čekanje pre čitanja: potvrda nema gde da stane, pa bi `join` stajao.
    #[test]
    fn full_report_channel_blocks_the_worker() {
        let (report, reports) = mpsc::sync_channel(1);
        assert_eq!(report.try_send("a"), Ok(()));
        // Ovde bi `send` čekao da neko čita, a taj neko čeka u `join`.
        assert_eq!(report.try_send("b"), Err(TrySendError::Full("b")));
        assert_eq!(reports.recv(), Ok("a"));
        assert_eq!(report.try_send("b"), Ok(()));
    }

    /// Kraj sa rokom: nit javi kad završi, a čeka se najduže zadato.
    #[test]
    fn waiting_with_a_deadline() {
        let (allow, gate) = mpsc::channel::<()>();
        let (done, ended) = mpsc::channel();
        let worker = thread::spawn(move || {
            let _ = gate.recv_timeout(LIMIT);
            let _ = done.send(());
        });
        let early = ended.recv_timeout(Duration::from_millis(10));
        assert_eq!(early, Err(RecvTimeoutError::Timeout));
        assert!(!worker.is_finished());
        allow.send(()).unwrap();
        assert_eq!(ended.recv_timeout(LIMIT), Ok(()));
        worker.join().unwrap();
    }
}
