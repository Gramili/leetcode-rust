//! Channels in memory: vrednost pređe u drugu nit, a slova ostanu gde jesu.
//!
//! Posle `send` prva nit vrednost više nema:
//! ```compile_fail,E0382
//! let (tx, rx) = std::sync::mpsc::channel();
//! let s = String::from("hvala");
//! tx.send(s).unwrap();
//! println!("{s} {}", rx.recv().unwrap());
//! ```

pub mod bounded;
pub mod returned;
pub mod sent;
pub mod unread;

#[cfg(test)]
mod tests {
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::sync::mpsc::{self, TryRecvError, TrySendError};
    use std::thread::{self, ThreadId};

    thread_local! { static ASKED: Cell<(usize, usize)> = const { Cell::new((0, 0)) }; }

    /// Broji zahteve i bajtove, za svaku nit posebno.
    struct Counting;

    // SAFETY: sve radi System; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = ASKED.try_with(|a| a.set((a.get().0 + 1, a.get().1 + layout.size())));
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    fn asked(work: impl FnOnce()) -> (usize, usize) {
        let before = ASKED.get();
        work();
        let after = ASKED.get();
        (after.0 - before.0, after.1 - before.1)
    }

    #[test]
    fn page_example() {
        assert_eq!(sent::run("hvala"), "5 true");
        assert_eq!(returned::run("hvala"), "hvala true");
        assert_eq!(unread::run("hvala"), "5 true");
        assert_eq!(bounded::run("hvala"), 15);
    }

    #[test]
    fn same_every_time() {
        for _ in 0..200 {
            assert_eq!(sent::run("a"), "1 true");
            assert_eq!(unread::run("a"), "1 true");
            assert_eq!(bounded::run("a"), 3);
        }
    }

    /// Milion slova u tekstu, a slanje traži samo mesto za sam kanal.
    #[test]
    fn send_does_not_copy_the_text() {
        let (tx, rx) = mpsc::channel();
        let s = "a".repeat(1_000_000);
        let (_, bytes) = asked(|| tx.send(s).unwrap());
        assert!(bytes < 10_000, "{bytes}");
        assert_eq!(rx.recv().unwrap().len(), 1_000_000);
    }

    /// Neograničen kanal traži memoriju usput, za više poruka odjednom.
    #[test]
    fn unbounded_asks_as_it_grows() {
        let (tx, _rx) = mpsc::channel();
        let (times, _) = asked(|| (0..1000).for_each(|i| tx.send(i).unwrap()));
        assert!(times > 1 && times < 100, "{times}");
    }

    /// Ograničen kanal ima mesta spremna od početka.
    #[test]
    fn bounded_asks_once() {
        let (tx, rx) = mpsc::sync_channel(4);
        let (times, _) = asked(|| {
            for i in 0..1000 {
                tx.send(i).unwrap();
                assert_eq!(rx.recv(), Ok(i));
            }
        });
        assert_eq!(times, 0);
        for i in 0..4 {
            tx.try_send(i).unwrap();
        }
        assert_eq!(tx.try_send(9), Err(TrySendError::Full(9)));
    }

    /// Javi koja ju je nit pustila.
    struct Probe(mpsc::Sender<ThreadId>);
    impl Drop for Probe {
        fn drop(&mut self) {
            let _ = self.0.send(thread::current().id());
        }
    }

    /// Nepročitanu poruku pusti nit u kojoj nestane primalac, i to odmah,
    /// iako pošiljalac još postoji.
    #[test]
    fn unread_message_goes_with_the_receiver() {
        let (note, notes) = mpsc::channel();
        let (tx, rx) = mpsc::channel();
        tx.send(Probe(note)).unwrap();
        assert_eq!(notes.try_recv(), Err(TryRecvError::Empty));
        let other = thread::spawn(move || drop(rx));
        let id = other.thread().id();
        other.join().unwrap();
        assert_eq!(notes.try_recv(), Ok(id));
        assert!(tx.send(Probe(mpsc::channel().0)).is_err());
    }

    /// Poruke poslate pre nestanka pošiljaoca i dalje stignu.
    #[test]
    fn messages_outlive_the_sender() {
        let (tx, rx) = mpsc::channel();
        tx.send(1).unwrap();
        drop(tx);
        assert_eq!(rx.recv(), Ok(1));
        assert!(rx.recv().is_err());
    }

    /// Unutar thread::scope sme da se pošalje i pogled.
    #[test]
    fn scope_may_send_views() {
        let s = String::from("hvala");
        let (tx, rx) = mpsc::channel::<&str>();
        let len = thread::scope(|scope| {
            let other = scope.spawn(move || rx.recv().unwrap().len());
            tx.send(&s).unwrap();
            other.join().unwrap()
        });
        assert_eq!(len, 5);
    }

    /// Kroz kanal prođu samo tri broja, ma koliki bio tekst.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn what_travels() {
        assert_eq!(size_of::<String>(), 24);
        assert_eq!(size_of::<[u8; 4096]>(), 4096);
        assert_eq!(size_of::<Box<[u8; 4096]>>(), 8);
    }
}
