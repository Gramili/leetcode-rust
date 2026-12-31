use std::cmp::Reverse;
use std::collections::HashMap;
use std::sync::Mutex;
use std::thread;

/// Najprodavaniji proizvod i broj komada; kod istog broja prvi po imenu.
pub fn best<'a>(sales: &[&'a str], parts: usize) -> Option<(&'a str, u32)> {
    let size = sales.len().div_ceil(parts.max(1)).max(1);
    // Jedna mapa za sve niti, pa oko nje mora brava.
    let counts = Mutex::new(HashMap::new());
    thread::scope(|scope| {
        for part in sales.chunks(size) {
            let counts = &counts;
            scope.spawn(move || {
                for name in part {
                    // Zaključa, doda jedan i otključa, za svaku prodaju.
                    *counts.lock().unwrap().entry(*name).or_insert(0) += 1;
                }
            });
        }
    });
    // Niti su gotove, pa mapa izlazi iz brave.
    let counts = counts.into_inner().unwrap();
    counts
        .into_iter()
        .max_by_key(|&(name, n)| (n, Reverse(name)))
}
