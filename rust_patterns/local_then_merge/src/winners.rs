use std::cmp::Reverse;
use std::collections::HashMap;
use std::thread;

/// Najprodavaniji proizvod i broj komada. POGREŠNO: spaja odgovore
/// delova, a proizvod koji je svuda drugi ni u jednom nije odgovor.
pub fn best<'a>(sales: &[&'a str], parts: usize) -> Option<(&'a str, u32)> {
    let size = sales.len().div_ceil(parts.max(1)).max(1);
    thread::scope(|scope| {
        let mut handles = Vec::new();
        for part in sales.chunks(size) {
            handles.push(scope.spawn(move || {
                let mut mine = HashMap::new();
                for name in part {
                    *mine.entry(*name).or_insert(0) += 1;
                }
                // Iz niti izlazi samo prvi, a ostali brojevi nestaju.
                mine.into_iter().max_by_key(|&(name, n)| (n, Reverse(name)))
            }));
        }
        // Najbolji među najboljima.
        let firsts = handles.into_iter().filter_map(|h| h.join().unwrap());
        firsts.max_by_key(|&(name, n): &(&str, u32)| (n, Reverse(name)))
    })
}
