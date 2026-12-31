//! Gotov kanal iz standardne biblioteke, sa ograničenim brojem mesta.
//! push O(1), pop O(1); pošiljalaca može da bude više.

use std::sync::mpsc::{Receiver, SyncSender, TrySendError, sync_channel};

pub struct Producer<T> {
    to: SyncSender<T>,
}

pub struct Consumer<T> {
    from: Receiver<T>,
}

pub fn queue<T>(capacity: usize) -> (Producer<T>, Consumer<T>) {
    // Sa nula mesta bi svaki send čekao da ga neko odmah primi.
    let (to, from) = sync_channel(capacity.max(1));
    (Producer { to }, Consumer { from })
}

impl<T> Producer<T> {
    /// Pun red vrati poruku nazad.
    pub fn push(&mut self, item: T) -> Result<(), T> {
        self.to.try_send(item).map_err(|error| match error {
            TrySendError::Full(item) => item,
            // Druga strana je otišla: poruku više nema ko da primi.
            TrySendError::Disconnected(item) => item,
        })
    }
}

impl<T> Consumer<T> {
    pub fn pop(&mut self) -> Option<T> {
        // Prazan i zatvoren kanal ovde izgledaju isto.
        self.from.try_recv().ok()
    }
}
