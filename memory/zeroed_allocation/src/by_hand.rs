/// Toliko sedišta ima u sali. Nula znači: slobodno.
const SEATS: usize = 8;

/// Označi prvih n sedišta, i vrati koliko je bilo upisa.
pub fn run(n: usize) -> usize {
    // Blok je naš, ali šta u njemu piše, ne zna niko.
    let mut taken: Vec<u8> = Vec::with_capacity(SEATS);
    let mut writes = 0;
    while taken.len() < SEATS {
        taken.push(0);
        writes += 1;
    }
    for seat in taken.iter_mut().take(n) {
        *seat = 1;
        writes += 1;
    }
    writes
}
