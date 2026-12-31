//! Kružni niz i dva brojača, bez brave: svaki brojač menja samo jedna nit.
//! push O(1), pop O(1), i nijedna nit nikad ne čeka drugu.

use std::cell::UnsafeCell;
use std::mem::MaybeUninit;
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};

struct Shared<T> {
    slots: Box<[UnsafeCell<MaybeUninit<T>>]>,
    /// Koliko je poruka uzeto otkad red postoji. Menja ga samo Consumer.
    head: AtomicUsize,
    /// Koliko je poruka upisano. Menja ga samo Producer.
    tail: AtomicUsize,
}

// SAFETY: istom mestu nikad ne pristupaju obe niti. Mesta od head do tail
// pripadaju primaocu, ostala pošiljaocu, a vlasništvo prelazi upisom
// brojača (Release) koji druga strana pročita (Acquire). Poruke prelaze u
// drugu nit, pa T mora da bude Send.
unsafe impl<T: Send> Sync for Shared<T> {}

/// Jedina strana koja šalje. Nema Clone, a push traži &mut.
pub struct Producer<T> {
    shared: Arc<Shared<T>>,
}

/// Jedina strana koja prima.
pub struct Consumer<T> {
    shared: Arc<Shared<T>>,
}

pub fn queue<T>(capacity: usize) -> (Producer<T>, Consumer<T>) {
    // Stepen dvojke, da mesto bude maska, i da brojač sme da se prevrne.
    let size = capacity.next_power_of_two();
    let empty = || UnsafeCell::new(MaybeUninit::uninit());
    let shared = Arc::new(Shared {
        slots: (0..size).map(|_| empty()).collect(),
        head: AtomicUsize::new(0),
        tail: AtomicUsize::new(0),
    });
    let other = Arc::clone(&shared);
    (Producer { shared }, Consumer { shared: other })
}

impl<T> Producer<T> {
    /// Pun red vrati poruku nazad.
    pub fn push(&mut self, item: T) -> Result<(), T> {
        let shared = &*self.shared;
        // Sopstveni brojač: niko drugi ga ne menja.
        let tail = shared.tail.load(Ordering::Relaxed);
        // Tuđi: Acquire, da se vidi i da je primalac završio čitanje.
        let head = shared.head.load(Ordering::Acquire);
        if tail.wrapping_sub(head) == shared.slots.len() {
            return Err(item);
        }
        let slot = &shared.slots[tail & (shared.slots.len() - 1)];
        // SAFETY: mesto je van [head, tail), pa ga primalac ne dira, a
        // drugog pošiljaoca nema: Producer se ne kopira i push traži &mut.
        unsafe { (*slot.get()).write(item) };
        // Tek sada se objavi. Release: ko vidi ovaj broj, vidi i poruku.
        shared.tail.store(tail.wrapping_add(1), Ordering::Release);
        Ok(())
    }
}

impl<T> Consumer<T> {
    pub fn pop(&mut self) -> Option<T> {
        let shared = &*self.shared;
        let head = shared.head.load(Ordering::Relaxed);
        // Acquire je par za Release iz push: iza njega se vidi poruka.
        let tail = shared.tail.load(Ordering::Acquire);
        if head == tail {
            return None;
        }
        let slot = &shared.slots[head & (shared.slots.len() - 1)];
        // SAFETY: mesto je u [head, tail), dakle upisano je i objavljeno, a
        // čita se jednom, jer se head odmah zatim pomera.
        let item = unsafe { (*slot.get()).assume_init_read() };
        // Release: tek posle čitanja pošiljalac sme da piše preko.
        shared.head.store(head.wrapping_add(1), Ordering::Release);
        Some(item)
    }
}

impl<T> Drop for Shared<T> {
    fn drop(&mut self) {
        // Obe strane su otišle; neuzete poruke mora neko da oslobodi.
        let tail = *self.tail.get_mut();
        let mut head = *self.head.get_mut();
        while head != tail {
            let at = head & (self.slots.len() - 1);
            // SAFETY: mesta u [head, tail) su upisana, a niko ih nije uzeo.
            unsafe { self.slots[at].get_mut().assume_init_drop() };
            head = head.wrapping_add(1);
        }
    }
}
