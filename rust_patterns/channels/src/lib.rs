//! Channels instead of shared state: niti pretvaraju dokumente, glavna
//! nit prikazuje gotove. Brava držana tokom posla, kratka brava i `mpsc`.
//!
//! Poslata poruka više nije kod pošiljaoca:
//!
//! ```compile_fail,E0382
//! let (tx, _rx) = std::sync::mpsc::channel();
//! let page = String::from("strana");
//! tx.send(page).unwrap();
//! println!("{page}");
//! ```
//!
//! `Rc` ne može u drugu nit, ni kroz kanal:
//!
//! ```compile_fail,E0277
//! use std::rc::Rc;
//! let (tx, rx) = std::sync::mpsc::channel();
//! std::thread::spawn(move || tx.send(Rc::new(1)));
//! drop(rx);
//! ```
//!
//! Primalac je jedan: ne može da se umnoži, niti da se deli.
//!
//! ```compile_fail,E0599
//! let (_tx, rx) = std::sync::mpsc::channel::<i32>();
//! let other = rx.clone();
//! ```
//!
//! ```compile_fail,E0277
//! let (_tx, rx) = std::sync::mpsc::channel::<i32>();
//! std::thread::scope(|s| {
//!     s.spawn(|| rx.try_recv());
//! });
//! ```
//!
//! `Mutex` se bez `Arc` ne može predati u više niti:
//!
//! ```compile_fail,E0382
//! let done = std::sync::Mutex::new(Vec::new());
//! for id in 0..2 {
//!     std::thread::spawn(move || done.lock().unwrap().push(id));
//! }
//! ```

pub mod channel;
pub mod long_lock;
pub mod short_lock;

#[cfg(test)]
mod tests {
    use super::{channel, long_lock, short_lock};
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::sync::atomic::{AtomicU32, Ordering};
    use std::sync::mpsc::{self, RecvTimeoutError, TryRecvError, TrySendError};
    use std::sync::{Arc, Condvar, Mutex};
    use std::time::Duration;

    /// Granica čekanja: test koji je greškom zapeo padne, a ne visi.
    const LIMIT: Duration = Duration::from_secs(10);

    /// Oznaka koju jedna nit podigne, a druga čeka, najduže `limit`.
    #[derive(Default)]
    struct Signal {
        count: Mutex<u32>,
        changed: Condvar,
    }

    impl Signal {
        fn raise(&self) {
            *self.count.lock().unwrap() += 1;
            self.changed.notify_all();
        }

        fn wait_for(&self, n: u32, limit: Duration) -> bool {
            let count = self.count.lock().unwrap();
            let wait = self.changed.wait_timeout_while(count, limit, |c| *c < n);
            !wait.unwrap().1.timed_out()
        }
    }

    /// Dokumenti sa stranice, podeljeni redom na dva radnika.
    const PAGE: [&[(char, u32)]; 2] = [&[('a', 4), ('c', 2)], &[('b', 1), ('d', 2)]];

    macro_rules! groups {
        ($module:ident, $from:expr) => {
            $from
                .iter()
                .map(|group| {
                    let job = |&(name, pages): &(char, u32)| $module::Job { name, pages };
                    group.iter().map(job).collect()
                })
                .collect::<Vec<Vec<_>>>()
        };
    }

    /// Sva tri daju iste rezultate. Redosled zavisi od niti, pa se uređuje.
    #[test]
    fn page_example() {
        let want = vec![('a', 400), ('b', 100), ('c', 200), ('d', 200)];
        let mut got = Vec::new();
        long_lock::run(
            groups!(long_lock, PAGE),
            |j| j.pages * 100,
            |n, s| got.push((n, s)),
        );
        got.sort();
        assert_eq!(got, want);

        let mut got = Vec::new();
        short_lock::run(
            groups!(short_lock, PAGE),
            |j| j.pages * 100,
            |n, s| got.push((n, s)),
        );
        got.sort();
        assert_eq!(got, want);

        let mut got = Vec::new();
        channel::run(
            groups!(channel, PAGE),
            |j| j.pages * 100,
            |n, s| got.push((n, s)),
        );
        got.sort();
        assert_eq!(got, want);
    }

    /// Bez posla se sve završi: nijedna petlja ne ostane da čeka.
    #[test]
    fn nothing_to_do() {
        let none: [&[(char, u32)]; 0] = [];
        channel::run(groups!(channel, none), |j| j.pages, |_, _| unreachable!());
        let idle: [&[(char, u32)]; 2] = [&[], &[]];
        channel::run(groups!(channel, idle), |j| j.pages, |_, _| unreachable!());
        short_lock::run(
            groups!(short_lock, idle),
            |j| j.pages,
            |_, _| unreachable!(),
        );
        long_lock::run(groups!(long_lock, idle), |j| j.pages, |_, _| unreachable!());
    }

    /// Duga brava: nikad ne rade dva posla odjednom, ma kakav bio raspored.
    #[test]
    fn long_lock_runs_one_at_a_time() {
        let (now, most) = (Arc::new(AtomicU32::new(0)), Arc::new(AtomicU32::new(0)));
        let (n, m) = (Arc::clone(&now), Arc::clone(&most));
        let convert = move |job: &long_lock::Job| {
            m.fetch_max(n.fetch_add(1, Ordering::SeqCst) + 1, Ordering::SeqCst);
            std::thread::yield_now();
            n.fetch_sub(1, Ordering::SeqCst);
            job.pages
        };
        let many: Vec<Vec<(char, u32)>> = vec![vec![('x', 1); 50]; 4];
        long_lock::run(groups!(long_lock, many), convert, |_, _| {});
        assert_eq!(most.load(Ordering::SeqCst), 1);
    }

    /// Kratka brava i kanal: dva posla se sretnu usred rada, dakle teku uporedo.
    #[test]
    fn short_lock_and_channel_overlap() {
        let two: [&[(char, u32)]; 2] = [&[('a', 1)], &[('b', 1)]];
        let meet = Arc::new(Signal::default());
        let m = Arc::clone(&meet);
        let met = move |_: &short_lock::Job| {
            m.raise();
            u32::from(m.wait_for(2, LIMIT))
        };
        short_lock::run(groups!(short_lock, two), met, |_, met| assert_eq!(met, 1));

        let meet = Arc::new(Signal::default());
        let m = Arc::clone(&meet);
        let met = move |_: &channel::Job| {
            m.raise();
            u32::from(m.wait_for(2, LIMIT))
        };
        channel::run(groups!(channel, two), met, |_, met| assert_eq!(met, 1));
    }

    /// Kanal prikazuje prvi rezultat dok drugi posao još traje.
    #[test]
    fn channel_shows_results_early() {
        let one: [&[(char, u32)]; 1] = [&[('a', 1), ('b', 1)]];
        let shown = Arc::new(Signal::default());
        let s = Arc::clone(&shown);
        // Posao b čeka da se a prikaže, i kaže da li je to dočekao.
        let convert = move |job: &channel::Job| u32::from(job.name == 'a' || s.wait_for(1, LIMIT));
        channel::run(groups!(channel, one), convert, |_, seen| {
            shown.raise();
            assert_eq!(seen, 1);
        });

        // Sa bravom se prikazuje tek kad su svi gotovi, pa b ne dočeka.
        let shown = Arc::new(Signal::default());
        let s = Arc::clone(&shown);
        let brief = Duration::from_millis(20);
        let convert =
            move |job: &short_lock::Job| u32::from(job.name == 'a' || s.wait_for(1, brief));
        let mut got = Vec::new();
        short_lock::run(groups!(short_lock, one), convert, |_, seen| {
            shown.raise();
            got.push(seen);
        });
        assert_eq!(got, [1, 0]);
    }

    /// Zaboravljen `tx`: kanal je prazan, ali nije zatvoren.
    #[test]
    fn forgotten_sender_keeps_the_channel_open() {
        let (tx, rx) = mpsc::channel();
        let worker = tx.clone();
        worker.send(1).unwrap();
        drop(worker);
        assert_eq!(rx.recv(), Ok(1));
        assert_eq!(rx.try_recv(), Err(TryRecvError::Empty));
        let wait = rx.recv_timeout(Duration::from_millis(10));
        assert_eq!(wait, Err(RecvTimeoutError::Timeout));
        drop(tx);
        assert_eq!(rx.try_recv(), Err(TryRecvError::Disconnected));
    }

    /// Poslate poruke stignu i kad pošiljaoca više nema, i to redom.
    #[test]
    fn messages_outlive_the_sender() {
        let (tx, rx) = mpsc::channel();
        for i in 0..5 {
            tx.send(i).unwrap();
        }
        drop(tx);
        assert_eq!(rx.iter().collect::<Vec<_>>(), [0, 1, 2, 3, 4]);
    }

    /// Kad primaoca nema, `send` vrati poruku nazad.
    #[test]
    fn send_gives_the_message_back() {
        let (tx, rx) = mpsc::channel();
        drop(rx);
        assert_eq!(tx.send("strana").unwrap_err().0, "strana");
    }

    /// Ograničen kanal prima dok ima mesta.
    #[test]
    fn bounded_channel_pushes_back() {
        let (tx, rx) = mpsc::sync_channel(2);
        assert_eq!(tx.try_send(1), Ok(()));
        assert_eq!(tx.try_send(2), Ok(()));
        assert_eq!(tx.try_send(3), Err(TrySendError::Full(3)));
        assert_eq!(rx.recv(), Ok(1));
        assert_eq!(tx.try_send(3), Ok(()));
        // Bez ijednog mesta, slanje uspe samo kad neko već čeka.
        let (tx, _rx) = mpsc::sync_channel(0);
        assert_eq!(tx.try_send(1), Err(TrySendError::Full(1)));
    }

    /// Radnik koji pukne ne ostavi petlju da čeka, ali se bez `join` ne vidi.
    #[test]
    fn panic_in_a_worker_is_reported() {
        let mut shown = Vec::new();
        let run = AssertUnwindSafe(|| {
            let convert = |job: &channel::Job| match job.name {
                'b' => panic!("b je neispravan"),
                _ => job.pages,
            };
            channel::run(groups!(channel, PAGE), convert, |name, _| shown.push(name));
        });
        assert!(catch_unwind(run).is_err());
        // Drugi radnik je sve završio; d je izgubljen zajedno sa b.
        assert_eq!(shown, ['a', 'c']);
    }

    /// Panika pod bravom je zatruje, pa strada i ko nije pogrešio.
    #[test]
    fn panic_under_the_lock_poisons_it() {
        let lock = Arc::new(Mutex::new(0));
        let inner = Arc::clone(&lock);
        let worker = std::thread::spawn(move || {
            let _guard = inner.lock().unwrap();
            panic!("usred posla");
        });
        assert!(worker.join().is_err());
        let broken = lock.lock().unwrap_err();
        assert_eq!(*broken.into_inner(), 0);
    }

    /// Argument se računa dok je čuvar već živ.
    #[test]
    fn receiver_is_locked_before_the_argument() {
        let list = Mutex::new(Vec::new());
        list.lock().unwrap().push(list.try_lock().is_err());
        assert_eq!(*list.lock().unwrap(), [true]);
    }

    /// Pitanje i odgovor kroz kanal: uz pitanje ide i povratni pošiljalac.
    #[test]
    fn question_carries_its_reply_channel() {
        let (ask, questions) = mpsc::channel::<(u32, mpsc::Sender<u32>)>();
        let owner = std::thread::spawn(move || {
            for (n, reply) in questions {
                // Ko je pitao možda je odustao; to nije greška vlasnika.
                let _ = reply.send(n * n);
            }
        });
        let (reply, answer) = mpsc::channel();
        ask.send((7, reply)).unwrap();
        assert_eq!(answer.recv_timeout(LIMIT), Ok(49));
        drop(ask);
        owner.join().unwrap();
    }
}
