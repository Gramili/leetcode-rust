//! Async functions and futures: šta vrati poziv `async fn`, šta u toj
//! vrednosti stoji dok se čeka, i zašto posle prvog `poll` ne sme da se
//! pomeri.
//!
//! `.await` postoji samo u `async` kodu:
//! ```compile_fail,E0728
//! fn work() {
//!     std::future::ready(()).await;
//! }
//! ```
//! `pin!` preuzima vrednost, pa staro ime više ne važi:
//! ```compile_fail,E0382
//! async fn work() {}
//! let call = work();
//! let fut = std::pin::pin!(call);
//! drop(call);
//! drop(fut);
//! ```
//! Iz `Pin`-a se ne može izneti:
//! ```compile_fail,E0507
//! async fn work() {}
//! let fut = std::pin::pin!(work());
//! let out = *fut;
//! drop(out);
//! ```
//! Ni vratiti iz funkcije u kojoj je `pin!`:
//! ```compile_fail,E0515
//! use std::pin::{pin, Pin};
//! async fn work() {}
//! fn make() -> Pin<&'static mut impl Future<Output = ()>> {
//!     pin!(work())
//! }
//! ```
//! Funkcija koja čeka samu sebe nema konačnu veličinu:
//! ```compile_fail,E0733
//! async fn down(n: u8) {
//!     if n > 0 {
//!         down(n - 1).await;
//!     }
//! }
//! ```
//! Sa `Box::pin` ima:
//! ```
//! async fn down(n: u8) {
//!     if n > 0 {
//!         Box::pin(down(n - 1)).await;
//!     }
//! }
//! drop(down(3));
//! ```
//! `Rc` koji preživi čekanje oduzima `Send`; ova greška nema broj:
//! ```compile_fail
//! fn needs_send<T: Send>(_: T) {}
//! async fn work() {
//!     let word = std::rc::Rc::new(1);
//!     std::future::ready(()).await;
//!     println!("{word}");
//! }
//! needs_send(work());
//! ```
//! Isto važi za čuvara brave iz `std`:
//! ```compile_fail
//! use std::sync::Mutex;
//! fn needs_send<T: Send>(_: T) {}
//! async fn work(total: &Mutex<u8>) {
//!     let mut guard = total.lock().unwrap();
//!     std::future::ready(()).await;
//!     *guard += 1;
//! }
//! needs_send(work(&Mutex::new(0)));
//! ```
//! Kad se oba potroše pre čekanja, prolazi:
//! ```
//! use std::sync::Mutex;
//! fn needs_send<T: Send>(_: T) {}
//! async fn work(total: &Mutex<u8>) {
//!     {
//!         let word = std::rc::Rc::new(1);
//!         *total.lock().unwrap() += *word;
//!     }
//!     std::future::ready(()).await;
//! }
//! needs_send(work(&Mutex::new(0)));
//! ```

pub mod kept;
pub mod lazy;
pub mod pinned;
pub mod sizes;

#[cfg(test)]
mod tests {
    use std::cell::Cell;
    use std::future::ready;
    use std::pin::{Pin, pin};
    use std::rc::Rc;
    use std::sync::Arc;
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::task::{Context, Poll, Wake, Waker};

    use super::*;

    /// Isti kao na stranici: prvi put `Pending`, drugi put `Ready`.
    struct Pause {
        asked: bool,
    }

    impl Future for Pause {
        type Output = ();

        fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
            if self.asked {
                return Poll::Ready(());
            }
            self.asked = true;
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }

    fn pause() -> Pause {
        Pause { asked: false }
    }

    #[test]
    fn page_example() {
        assert_eq!(lazy::run("hvala"), "0 1 5");
        assert_eq!(kept::run("hvala"), "hvala4");
        assert_eq!(pinned::run("hvala"), "hvala");
    }

    #[test]
    fn shortest_and_longest() {
        for (word, last) in [("a", 0), ("memorija", 7)] {
            assert_eq!(lazy::run(word), format!("0 1 {}", word.len()));
            assert_eq!(kept::run(word), format!("{word}{last}"));
            assert_eq!(pinned::run(word), word);
        }
    }

    /// Raspored i veličina nisu obećani. Ako ovo padne posle nadogradnje
    /// prevodioca, treba ispraviti brojeve na slici, a ne kod.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes_chosen_by_this_compiler() {
        assert_eq!(sizes::run("hvala"), "96 32");
        assert_eq!(sizes::run("memorija"), "96 32");
    }

    /// Niz koji niko nije pozajmio, i koji posle čekanja ne treba, ne
    /// zauzima mesto ni bez posebnog bloka. `drop` teksta mesto ne vraća.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn what_takes_room() {
        async fn never_borrowed() -> usize {
            let buf = [1_u8; 64];
            let n = usize::from(buf[0]);
            ready(()).await;
            n
        }
        async fn borrowed() -> usize {
            let buf = [1_u8; 64];
            let n = buf.iter().count();
            ready(()).await;
            n
        }
        async fn dropped() -> usize {
            let word = String::from("hvala");
            let n = word.len();
            drop(word);
            ready(()).await;
            n
        }
        assert!(size_of_val(&never_borrowed()) < 64);
        assert!(size_of_val(&borrowed()) > 64);
        assert!(size_of_val(&dropped()) >= 24 + 8);
    }

    /// Bez `poll` se telo ne izvrši nikad.
    #[test]
    fn a_call_alone_does_nothing() {
        async fn work(runs: &Cell<u32>) {
            runs.set(runs.get() + 1);
        }
        let runs = Cell::new(0);
        drop(work(&runs));
        assert_eq!(runs.get(), 0);
    }

    /// Ko odustane od čekanja, oslobodi i sve što je bilo zapamćeno.
    #[test]
    fn dropping_while_waiting_frees_the_locals() {
        async fn work(word: &Rc<str>, ends: &Cell<bool>) {
            let mine = Rc::clone(word);
            pause().await;
            ends.set(!mine.is_empty());
        }
        let (word, ends) = (Rc::from("hvala"), Cell::new(false));
        let mut fut = Box::pin(work(&word, &ends));
        let mut cx = Context::from_waker(Waker::noop());
        assert!(fut.as_mut().poll(&mut cx).is_pending());
        assert_eq!(Rc::strong_count(&word), 2);
        drop(fut);
        assert_eq!(Rc::strong_count(&word), 1);
        assert!(!ends.get());
    }

    /// Slova iz tela su u samoj vrednosti, na istoj adresi i pre i posle
    /// čekanja, i pošto se `Box` preseli.
    #[test]
    fn a_kept_local_lives_inside_the_value() {
        async fn work(seen: &Cell<usize>) -> (usize, u8) {
            let letters = *b"hvala...";
            let view = &letters[..5];
            seen.set(view.as_ptr().addr());
            pause().await;
            (view.as_ptr().addr(), view[0])
        }
        let seen = Cell::new(0);
        let fut = work(&seen);
        let size = size_of_val(&fut);
        let mut fut = Box::pin(fut);
        let start = (&raw const *fut).addr();
        let mut cx = Context::from_waker(Waker::noop());
        assert!(fut.as_mut().poll(&mut cx).is_pending());
        assert!((start..start + size).contains(&seen.get()));
        let mut moved = fut;
        assert_eq!((&raw const *moved).addr(), start);
        let last = moved.as_mut().poll(&mut cx);
        assert_eq!(last, Poll::Ready((seen.get(), b'h')));
    }

    /// `Pin<Box<_>>` sme da se seli i kad ono unutra ne sme.
    #[test]
    fn who_is_unpin() {
        fn unpin<T: Unpin>(_: &T) {}
        unpin(&pause());
        unpin(&Box::pin(async { pause().await }));
    }

    /// Posle `Ready` se više ne pita.
    #[test]
    #[should_panic(expected = "resumed after completion")]
    fn asking_after_the_end_panics() {
        async fn work() {}
        let mut fut = pin!(work());
        let mut cx = Context::from_waker(Waker::noop());
        assert!(fut.as_mut().poll(&mut cx).is_ready());
        let _ = fut.as_mut().poll(&mut cx);
    }

    /// `Pause` javlja onome ko čeka, tačno jednom.
    #[test]
    fn a_waiting_future_calls_the_waker() {
        struct Count(AtomicUsize);
        impl Wake for Count {
            fn wake(self: Arc<Self>) {
                self.0.fetch_add(1, Ordering::Relaxed);
            }
        }
        let count = Arc::new(Count(AtomicUsize::new(0)));
        let waker = Waker::from(Arc::clone(&count));
        let mut cx = Context::from_waker(&waker);
        let mut fut = pin!(async { pause().await });
        assert!(fut.as_mut().poll(&mut cx).is_pending());
        assert!(fut.as_mut().poll(&mut cx).is_ready());
        assert_eq!(count.0.load(Ordering::Relaxed), 1);
    }
}
