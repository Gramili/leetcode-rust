//! Red iza brave: `Mutex<VecDeque>` koji dele obe niti.
//! push O(1), pop O(1), ali u redu je u svakom trenutku samo jedna nit.

use std::collections::VecDeque;
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};

pub struct Locked<T> {
    items: Arc<Mutex<VecDeque<T>>>,
    capacity: usize,
}

/// Obe strane drže isti red; svaka može i da šalje i da prima.
impl<T> Clone for Locked<T> {
    fn clone(&self) -> Self {
        Self {
            items: Arc::clone(&self.items),
            capacity: self.capacity,
        }
    }
}

impl<T> Locked<T> {
    pub fn new(capacity: usize) -> Self {
        Self {
            items: Arc::new(Mutex::new(VecDeque::with_capacity(capacity))),
            capacity,
        }
    }

    /// Pun red vrati poruku nazad.
    pub fn push(&self, item: T) -> Result<(), T> {
        // Ako je druga nit unutra, ovde se čeka.
        let mut items = self.lock();
        if items.len() == self.capacity {
            return Err(item);
        }
        items.push_back(item);
        // Brava se otpušta na kraju funkcije.
        Ok(())
    }

    pub fn pop(&self) -> Option<T> {
        self.lock().pop_front()
    }

    fn lock(&self) -> MutexGuard<'_, VecDeque<T>> {
        // Red ne ostaje napola izmenjen ni kad neka nit padne.
        self.items.lock().unwrap_or_else(PoisonError::into_inner)
    }
}
