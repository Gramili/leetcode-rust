use std::thread;

/// Zbir svih računa, podeljen na `parts` niti.
pub fn total(amounts: &[u32], parts: usize) -> u32 {
    let size = amounts.len().div_ceil(parts.max(1)).max(1);
    thread::scope(|scope| {
        // Svaka nit dobija isečak: pogled na račune pozivaoca.
        let handles: Vec<_> = amounts
            .chunks(size)
            .map(|part| scope.spawn(|| part.iter().sum::<u32>()))
            .collect();
        // Tek kad sve rade, čeka se jedna po jedna.
        handles.into_iter().map(|h| h.join().unwrap()).sum()
    })
}
