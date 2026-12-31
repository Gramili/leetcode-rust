use std::sync::Arc;
use std::thread::{self, JoinHandle};

/// Zbir u pozadini: vraća se odmah, a rezultat je u ručki.
pub fn start(amounts: Arc<Vec<u32>>, parts: usize) -> JoinHandle<u32> {
    // Nit nadživi ovaj poziv, pa mora da bude suvlasnik.
    thread::spawn(move || {
        let size = amounts.len().div_ceil(parts.max(1)).max(1);
        // Unutra je opet pozajmica: ova nit čeka svoje pomoćnike.
        thread::scope(|scope| {
            let handles: Vec<_> = amounts
                .chunks(size)
                .map(|part| scope.spawn(|| part.iter().sum::<u32>()))
                .collect();
            handles.into_iter().map(|h| h.join().unwrap()).sum()
        })
    })
}
