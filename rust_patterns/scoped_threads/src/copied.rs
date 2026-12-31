use std::sync::Arc;
use std::thread;

/// Zbir svih računa, podeljen na `parts` niti.
pub fn total(amounts: &[u32], parts: usize) -> u32 {
    // Nit ne sme da zadrži tuđ pogled, pa se računi prepišu.
    let shared = Arc::new(amounts.to_vec());
    let size = amounts.len().div_ceil(parts.max(1)).max(1);
    let mut handles = Vec::new();
    for from in (0..amounts.len()).step_by(size) {
        let mine = Arc::clone(&shared);
        // Isečak ne može u nit; putuju ručka i granice.
        let to = (from + size).min(mine.len());
        handles.push(thread::spawn(move || {
            let part = &mine[from..to];
            part.iter().sum::<u32>()
        }));
    }
    handles.into_iter().map(|h| h.join().unwrap()).sum()
}
