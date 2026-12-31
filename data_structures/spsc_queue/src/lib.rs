//! Red između tačno dve niti, na četiri načina: brava oko `VecDeque`, gotov
//! kanal, kružni niz sa dva atomska brojača, i isti niz u kom svaka strana
//! pamti tuđi brojač. `variants` ima međukorake, samo za merenje.
//!
//! Da je pošiljalac samo jedan, čuva tip: nema `Clone`.
//!
//! ```compile_fail,E0599
//! let (mut tx, _rx) = ds_spsc_queue::spsc::queue::<u32>(4);
//! let mut other = tx.clone();
//! ```
//!
//! Ni deljenje reference ne pomaže, jer `push` traži `&mut`:
//!
//! ```compile_fail,E0499
//! let (mut tx, _rx) = ds_spsc_queue::spsc::queue::<u32>(4);
//! std::thread::scope(|s| {
//!     s.spawn(|| tx.push(1));
//!     s.spawn(|| tx.push(2));
//! });
//! ```
//!
//! Poruka mora da sme u drugu nit:
//!
//! ```compile_fail,E0277
//! use std::rc::Rc;
//! let (mut tx, _rx) = ds_spsc_queue::spsc::queue(4);
//! std::thread::spawn(move || tx.push(Rc::new(1)));
//! ```

pub mod channel;
pub mod locked;
pub mod ring;
pub mod spsc;

/// Isti kružni niz sa svakom izmenom posebno: da li brojači stoje na razmaku
/// (`L`) i da li se tuđi pamti (`CACHED`). I oblik bez `unsafe`.
pub mod variants {
    use std::cell::UnsafeCell;
    use std::mem::MaybeUninit;
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::sync::{Arc, Mutex, PoisonError};

    pub trait Line: Default + Send + Sync {
        fn counter(&self) -> &AtomicUsize;
    }

    macro_rules! line {
        ($name:ident, $align:literal) => {
            #[derive(Default)]
            #[repr(align($align))]
            pub struct $name(AtomicUsize);
            impl Line for $name {
                fn counter(&self) -> &AtomicUsize {
                    &self.0
                }
            }
        };
    }
    line!(Close, 8);
    line!(Apart64, 64);
    line!(Apart128, 128);

    struct Shared<T, L> {
        slots: Box<[UnsafeCell<MaybeUninit<T>>]>,
        head: L,
        tail: L,
    }

    // SAFETY: isto kao u `ring`: mestu pristupa samo strana kojoj pripada, a
    // vlasništvo prelazi parom Release i Acquire.
    unsafe impl<T: Send, L: Sync> Sync for Shared<T, L> {}

    pub struct Producer<T, L, const CACHED: bool> {
        shared: Arc<Shared<T, L>>,
        tail: usize,
        head_seen: usize,
    }

    pub struct Consumer<T, L, const CACHED: bool> {
        shared: Arc<Shared<T, L>>,
        head: usize,
        tail_seen: usize,
    }

    type Pair<T, L, const CACHED: bool> = (Producer<T, L, CACHED>, Consumer<T, L, CACHED>);

    /// Samo za poruke bez `Drop`: neuzete se ne oslobađaju.
    pub fn queue<T: Copy, L: Line, const CACHED: bool>(capacity: usize) -> Pair<T, L, CACHED> {
        let size = capacity.next_power_of_two();
        let empty = || UnsafeCell::new(MaybeUninit::uninit());
        let shared = Arc::new(Shared {
            slots: (0..size).map(|_| empty()).collect(),
            head: L::default(),
            tail: L::default(),
        });
        let producer = Producer {
            shared: Arc::clone(&shared),
            tail: 0,
            head_seen: 0,
        };
        let consumer = Consumer {
            shared,
            head: 0,
            tail_seen: 0,
        };
        (producer, consumer)
    }

    impl<T, L: Line, const CACHED: bool> Producer<T, L, CACHED> {
        pub fn push(&mut self, item: T) -> Result<(), T> {
            let shared = &*self.shared;
            let size = shared.slots.len();
            if !CACHED || self.tail.wrapping_sub(self.head_seen) == size {
                self.head_seen = shared.head.counter().load(Ordering::Acquire);
                if self.tail.wrapping_sub(self.head_seen) == size {
                    return Err(item);
                }
            }
            let slot = &shared.slots[self.tail & (size - 1)];
            // SAFETY: mesto je van [head, tail), a pošiljalac je jedan.
            unsafe { (*slot.get()).write(item) };
            self.tail = self.tail.wrapping_add(1);
            shared.tail.counter().store(self.tail, Ordering::Release);
            Ok(())
        }
    }

    impl<T, L: Line, const CACHED: bool> Consumer<T, L, CACHED> {
        pub fn pop(&mut self) -> Option<T> {
            let shared = &*self.shared;
            if !CACHED || self.head == self.tail_seen {
                self.tail_seen = shared.tail.counter().load(Ordering::Acquire);
                if self.head == self.tail_seen {
                    return None;
                }
            }
            let slot = &shared.slots[self.head & (shared.slots.len() - 1)];
            // SAFETY: mesto je u [head, tail), i čita se jednom.
            let item = unsafe { (*slot.get()).assume_init_read() };
            self.head = self.head.wrapping_add(1);
            shared.head.counter().store(self.head, Ordering::Release);
            Some(item)
        }
    }

    /// Bez ijednog `unsafe`: svako mesto ima svoju bravu. Zauzeta je samo
    /// kad bi obe niti bile na istom mestu, a brojači to ne dozvoljavaju.
    struct SafeShared<T> {
        slots: Box<[Mutex<Option<T>>]>,
        head: Apart128,
        tail: Apart128,
    }

    pub struct SafeProducer<T> {
        shared: Arc<SafeShared<T>>,
        tail: usize,
        head_seen: usize,
    }

    pub struct SafeConsumer<T> {
        shared: Arc<SafeShared<T>>,
        head: usize,
        tail_seen: usize,
    }

    pub fn safe_queue<T>(capacity: usize) -> (SafeProducer<T>, SafeConsumer<T>) {
        let size = capacity.next_power_of_two();
        let shared = Arc::new(SafeShared {
            slots: (0..size).map(|_| Mutex::new(None)).collect(),
            head: Apart128::default(),
            tail: Apart128::default(),
        });
        let producer = SafeProducer {
            shared: Arc::clone(&shared),
            tail: 0,
            head_seen: 0,
        };
        let consumer = SafeConsumer {
            shared,
            head: 0,
            tail_seen: 0,
        };
        (producer, consumer)
    }

    impl<T> SafeProducer<T> {
        pub fn push(&mut self, item: T) -> Result<(), T> {
            let shared = &*self.shared;
            let size = shared.slots.len();
            if self.tail.wrapping_sub(self.head_seen) == size {
                self.head_seen = shared.head.0.load(Ordering::Acquire);
                if self.tail.wrapping_sub(self.head_seen) == size {
                    return Err(item);
                }
            }
            let slot = shared.slots[self.tail & (size - 1)].lock();
            *slot.unwrap_or_else(PoisonError::into_inner) = Some(item);
            self.tail = self.tail.wrapping_add(1);
            shared.tail.0.store(self.tail, Ordering::Release);
            Ok(())
        }
    }

    impl<T> SafeConsumer<T> {
        pub fn pop(&mut self) -> Option<T> {
            let shared = &*self.shared;
            if self.head == self.tail_seen {
                self.tail_seen = shared.tail.0.load(Ordering::Acquire);
                if self.head == self.tail_seen {
                    return None;
                }
            }
            let slot = shared.slots[self.head & (shared.slots.len() - 1)].lock();
            let item = slot.unwrap_or_else(PoisonError::into_inner).take();
            self.head = self.head.wrapping_add(1);
            shared.head.0.store(self.head, Ordering::Release);
            item
        }
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait Send1<T>: Send {
    fn push(&mut self, item: T) -> Result<(), T>;
}
pub trait Receive1<T>: Send {
    fn pop(&mut self) -> Option<T>;
}

macro_rules! ends {
    ($($producer:ty, $consumer:ty;)*) => {$(
        impl<T: Send> Send1<T> for $producer {
            fn push(&mut self, item: T) -> Result<(), T> {
                <$producer>::push(self, item)
            }
        }
        impl<T: Send> Receive1<T> for $consumer {
            fn pop(&mut self) -> Option<T> {
                <$consumer>::pop(self)
            }
        }
    )*};
}
ends! {
    locked::Locked<T>, locked::Locked<T>;
    channel::Producer<T>, channel::Consumer<T>;
    ring::Producer<T>, ring::Consumer<T>;
    spsc::Producer<T>, spsc::Consumer<T>;
    variants::SafeProducer<T>, variants::SafeConsumer<T>;
}
impl<T: Send, L: variants::Line, const C: bool> Send1<T> for variants::Producer<T, L, C> {
    fn push(&mut self, item: T) -> Result<(), T> {
        Self::push(self, item)
    }
}
impl<T: Send, L: variants::Line, const C: bool> Receive1<T> for variants::Consumer<T, L, C> {
    fn pop(&mut self) -> Option<T> {
        Self::pop(self)
    }
}

pub fn locked_pair<T>(capacity: usize) -> (locked::Locked<T>, locked::Locked<T>) {
    let queue = locked::Locked::new(capacity);
    (queue.clone(), queue)
}

#[cfg(test)]
mod tests {
    use super::variants::{Apart64, Apart128, Close};
    use super::*;
    use std::collections::VecDeque;
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::thread;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % n
        }
    }

    /// Jedna nit, slučajne operacije: isto što i `VecDeque` sa granicom.
    fn against_deque<S: Send1<u32>, R: Receive1<u32>>(make: fn(usize) -> (S, R)) {
        for size in [1, 2, 4, 16] {
            let mut random = Random(size as u64 + 40);
            let ((mut tx, mut rx), mut plain) = (make(size), VecDeque::new());
            for i in 0..20_000 {
                // Šansa se menja, pa se red i puni i prazni do kraja.
                if random.below(10) < 3 + u64::from(i / 100 % 2 == 0) * 4 {
                    let full = plain.len() == size;
                    assert_eq!(tx.push(i), if full { Err(i) } else { Ok(()) });
                    if !full {
                        plain.push_back(i);
                    }
                } else {
                    assert_eq!(rx.pop(), plain.pop_front());
                }
            }
        }
    }

    #[test]
    fn same_as_deque() {
        against_deque(locked_pair);
        against_deque(channel::queue);
        against_deque(ring::queue);
        against_deque(spsc::queue);
        against_deque(variants::safe_queue);
        against_deque(variants::queue::<_, Close, true>);
        against_deque(variants::queue::<_, Apart64, true>);
        against_deque(variants::queue::<_, Apart128, false>);
    }

    /// Dve niti: svaka poruka stigne, jednom i redom. Poruke su na heap-u, pa
    /// bi pročitano neupisano mesto oborilo test.
    fn in_order<S: Send1<Box<u32>>, R: Receive1<Box<u32>>>(make: fn(usize) -> (S, R)) {
        const MANY: u32 = 50_000;
        for size in [1, 2, 64] {
            let (mut tx, mut rx) = make(size);
            thread::scope(|s| {
                s.spawn(move || {
                    for i in 0..MANY {
                        let mut item = Box::new(i);
                        while let Err(back) = tx.push(item) {
                            item = back;
                            // Bez ovoga bi na jednom jezgru dugo čekalo.
                            thread::yield_now();
                        }
                    }
                });
                for want in 0..MANY {
                    let got = loop {
                        match rx.pop() {
                            Some(item) => break item,
                            None => thread::yield_now(),
                        }
                    };
                    assert_eq!(*got, want);
                }
                assert_eq!(rx.pop(), None);
            });
        }
    }

    #[test]
    fn two_threads_keep_order() {
        in_order(locked_pair);
        in_order(channel::queue);
        in_order(ring::queue);
        in_order(spsc::queue);
        in_order(variants::safe_queue);
    }

    /// Svaka poruka se oslobodi tačno jednom, i uzeta i neuzeta, i kad je
    /// krug već više puta obišao.
    #[test]
    fn nothing_leaks() {
        struct Counted<'a>(&'a AtomicUsize);
        impl Drop for Counted<'_> {
            fn drop(&mut self) {
                self.0.fetch_add(1, Ordering::Relaxed);
            }
        }
        fn run<'a, S, R>(make: fn(usize) -> (S, R), freed: &'a AtomicUsize)
        where
            S: Send1<Counted<'a>>,
            R: Receive1<Counted<'a>>,
        {
            for taken in 0..12 {
                let before = freed.load(Ordering::Relaxed);
                let (mut tx, mut rx) = make(4);
                for _ in 0..taken {
                    assert!(tx.push(Counted(freed)).is_ok());
                    assert!(rx.pop().is_some());
                }
                for _ in 0..3 {
                    assert!(tx.push(Counted(freed)).is_ok());
                }
                // Pošiljalac ode prvi: poruke i dalje čekaju primaoca.
                drop(tx);
                assert!(rx.pop().is_some());
                drop(rx);
                assert_eq!(freed.load(Ordering::Relaxed) - before, taken + 3);
            }
        }
        let freed = AtomicUsize::new(0);
        run(ring::queue, &freed);
        run(spsc::queue, &freed);
    }

    /// Svi rasporedi dve niti, korak po korak, na modelu: `early` objavi
    /// brojač pre upisa. Vraća da li neki raspored pročita neupisano mesto.
    fn some_schedule_breaks(early: bool) -> bool {
        #[derive(Clone, Copy)]
        struct State {
            slots: [Option<u8>; 2],
            head: u8,
            tail: u8,
            producer: u8,
            sent: u8,
            consumer: u8,
        }
        fn go(s: State, early: bool) -> bool {
            const ALL: u8 = 4;
            let mut next = Vec::new();
            if s.sent < ALL {
                let mut n = s;
                match (s.producer, early) {
                    (0, _) if s.tail - s.head == 2 => {}
                    (0, _) => n.producer = 1,
                    (1, false) | (2, true) => n.slots[usize::from(s.sent % 2)] = Some(s.sent),
                    _ => n.tail += 1,
                }
                if s.producer > 0 {
                    n.producer = (s.producer + 1) % 3;
                    n.sent += u8::from(n.producer == 0);
                }
                if n.producer != s.producer {
                    next.push(n);
                }
            }
            if s.head < ALL {
                let mut n = s;
                match s.consumer {
                    0 if s.head == s.tail => {}
                    0 => n.consumer = 1,
                    1 => {
                        // Tu mora da bude baš poruka koja je na redu.
                        if s.slots[usize::from(s.head % 2)] != Some(s.head) {
                            return true;
                        }
                        n.consumer = 2;
                    }
                    _ => {
                        n.head += 1;
                        n.consumer = 0;
                    }
                }
                if n.consumer != s.consumer {
                    next.push(n);
                }
            }
            next.into_iter().any(|n| go(n, early))
        }
        let start = State {
            slots: [None; 2],
            head: 0,
            tail: 0,
            producer: 0,
            sent: 0,
            consumer: 0,
        };
        go(start, early)
    }

    #[test]
    fn data_before_counter() {
        assert!(!some_schedule_breaks(false));
        assert!(some_schedule_breaks(true));
    }

    /// Početni primer sa stranice: četiri poruke kroz red od dva mesta.
    #[test]
    fn page_example() {
        fn run<S: Send1<u32>, R: Receive1<u32>>((mut tx, mut rx): (S, R)) {
            assert_eq!(tx.push(10), Ok(()));
            assert_eq!(tx.push(20), Ok(()));
            assert_eq!(tx.push(30), Err(30));
            assert_eq!(rx.pop(), Some(10));
            assert_eq!(tx.push(30), Ok(()));
            assert_eq!(rx.pop(), Some(20));
            assert_eq!(rx.pop(), Some(30));
            assert_eq!(rx.pop(), None);
            assert_eq!(tx.push(40), Ok(()));
            assert_eq!(rx.pop(), Some(40));
        }
        run(locked_pair(2));
        run(channel::queue(2));
        run(ring::queue(2));
        run(spsc::queue(2));
    }

    /// Tvrdnje iz teksta: brojači jedan do drugog, i razmak od 128.
    #[test]
    fn sizes() {
        assert_eq!(size_of::<AtomicUsize>(), 8);
        assert_eq!(size_of::<[Apart128; 2]>(), 256);
        // Broj mesta se zaokružuje naviše na stepen dvojke.
        let (mut tx, _rx) = spsc::queue(5);
        assert!((0..8).all(|i| tx.push(i).is_ok()));
        assert_eq!(tx.push(8), Err(8));
    }
}
