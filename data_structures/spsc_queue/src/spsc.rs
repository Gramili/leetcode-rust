//! Kružni niz bez brave u kom svaka strana pamti poslednji viđen tuđi
//! brojač, a brojači stoje na razmaku. push O(1), pop O(1).

use std::cell::UnsafeCell;
use std::mem::MaybeUninit;
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};

/// Brojač sam na svom komadu memorije, da upis u jedan ne izbaci drugi iz
/// keša druge niti.
#[repr(align(128))]
struct Apart(AtomicUsize);

struct Shared<T> {
    slots: Box<[UnsafeCell<MaybeUninit<T>>]>,
    /// Koliko je poruka uzeto otkad red postoji. Menja ga samo Consumer.
    head: Apart,
    /// Koliko je poruka upisano. Menja ga samo Producer.
    tail: Apart,
}

// SAFETY: istom mestu nikad ne pristupaju obe niti. Mesta od head do tail
// pripadaju primaocu, ostala pošiljaocu, a vlasništvo prelazi upisom
// brojača (Release) koji druga strana pročita (Acquire). Poruke prelaze u
// drugu nit, pa T mora da bude Send.
unsafe impl<T: Send> Sync for Shared<T> {}

/// Jedina strana koja šalje. Nema Clone, a push traži &mut.
pub struct Producer<T> {
    shared: Arc<Shared<T>>,
    /// Isto što i shared.tail, ali bez čitanja deljene memorije.
    tail: usize,
    /// Poslednji viđen head. Pravi može samo da bude veći.
    head_seen: usize,
}

/// Jedina strana koja prima.
pub struct Consumer<T> {
    shared: Arc<Shared<T>>,
    head: usize,
    /// Poslednji viđen tail. Pravi može samo da bude veći.
    tail_seen: usize,
}

pub fn queue<T>(capacity: usize) -> (Producer<T>, Consumer<T>) {
    // Stepen dvojke, da mesto bude maska, i da brojač sme da se prevrne.
    let size = capacity.next_power_of_two();
    let empty = || UnsafeCell::new(MaybeUninit::uninit());
    let shared = Arc::new(Shared {
        slots: (0..size).map(|_| empty()).collect(),
        head: Apart(AtomicUsize::new(0)),
        tail: Apart(AtomicUsize::new(0)),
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

impl<T> Producer<T> {
    /// Pun red vrati poruku nazad.
    pub fn push(&mut self, item: T) -> Result<(), T> {
        let shared = &*self.shared;
        let size = shared.slots.len();
        if self.tail.wrapping_sub(self.head_seen) == size {
            // Izgleda puno. Tek sada se pita druga strana.
            self.head_seen = shared.head.0.load(Ordering::Acquire);
            if self.tail.wrapping_sub(self.head_seen) == size {
                return Err(item);
            }
        }
        let slot = &shared.slots[self.tail & (size - 1)];
        // SAFETY: mesto je van [head, tail), pa ga primalac ne dira, a
        // drugog pošiljaoca nema: Producer se ne kopira i push traži &mut.
        unsafe { (*slot.get()).write(item) };
        self.tail = self.tail.wrapping_add(1);
        // Tek sada se objavi. Release: ko vidi ovaj broj, vidi i poruku.
        shared.tail.0.store(self.tail, Ordering::Release);
        Ok(())
    }
}

impl<T> Consumer<T> {
    pub fn pop(&mut self) -> Option<T> {
        let shared = &*self.shared;
        if self.head == self.tail_seen {
            // Izgleda prazno. Acquire je par za Release iz push.
            self.tail_seen = shared.tail.0.load(Ordering::Acquire);
            if self.head == self.tail_seen {
                return None;
            }
        }
        let slot = &shared.slots[self.head & (shared.slots.len() - 1)];
        // SAFETY: mesto je u [head, tail), dakle upisano je i objavljeno, a
        // čita se jednom, jer se head odmah zatim pomera.
        let item = unsafe { (*slot.get()).assume_init_read() };
        self.head = self.head.wrapping_add(1);
        // Release: tek posle čitanja pošiljalac sme da piše preko.
        shared.head.0.store(self.head, Ordering::Release);
        Some(item)
    }
}

impl<T> Drop for Shared<T> {
    fn drop(&mut self) {
        // Obe strane su otišle; neuzete poruke mora neko da oslobodi.
        let tail = *self.tail.0.get_mut();
        let mut head = *self.head.0.get_mut();
        while head != tail {
            let at = head & (self.slots.len() - 1);
            // SAFETY: mesta u [head, tail) su upisana, a niko ih nije uzeo.
            unsafe { self.slots[at].get_mut().assume_init_drop() };
            head = head.wrapping_add(1);
        }
    }
}
