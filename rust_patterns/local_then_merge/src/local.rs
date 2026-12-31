use std::cmp::Reverse;
use std::collections::HashMap;
use std::thread;

/// Najprodavaniji proizvod i broj komada; kod istog broja prvi po imenu.
pub fn best<'a>(sales: &[&'a str], parts: usize) -> Option<(&'a str, u32)> {
    type Counts<'a> = HashMap<&'a str, u32>;
    /// Drugu mapu presipa u prvu; isti proizvodi se saberu.
    fn merge<'a>(mut all: Counts<'a>, mine: Counts<'a>) -> Counts<'a> {
        for (name, n) in mine {
            *all.entry(name).or_insert(0) += n;
        }
        all
    }

    let size = sales.len().div_ceil(parts.max(1)).max(1);
    let counts = thread::scope(|scope| {
        let mut handles = Vec::new();
        for part in sales.chunks(size) {
            handles.push(scope.spawn(move || {
                // Mapa pripada samo ovoj niti, pa brava ne treba.
                let mut mine = Counts::new();
                for name in part {
                    *mine.entry(*name).or_insert(0) += 1;
                }
                mine
            }));
        }
        // Spaja jedna nit, ova koja je i podelila posao.
        handles.into_iter().map(|h| h.join().unwrap()).reduce(merge)
    });
    // Tek iz svih brojeva zajedno sme da se bira prvi.
    counts?
        .into_iter()
        .max_by_key(|&(name, n)| (n, Reverse(name)))
}
