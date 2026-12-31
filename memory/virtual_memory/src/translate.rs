const PAGE: usize = 4096;

/// Mala tabela stranica: gde je u RAM-u ono što program traži.
pub fn run(n: usize) -> String {
    // Redni broj je stranica programa, a vrednost mesto u RAM-u.
    let mut table: Vec<Option<usize>> = vec![None; 5];
    // Koja stranica programa stoji na kom mestu u RAM-u.
    let mut ram: Vec<usize> = Vec::with_capacity(5);
    let mut last = (0, 0);
    // Prvo od poslednje ka prvoj, pa još jednom poslednja.
    for page in (0..=n).rev().chain([n]) {
        let address = page * PAGE + 20;
        let place = match table[address / PAGE] {
            Some(place) => place,
            None => {
                // Prvi dodir: stranica dobija prvo slobodno mesto.
                ram.push(page);
                table[page] = Some(ram.len() - 1);
                ram.len() - 1
            }
        };
        let real = place * PAGE + address % PAGE;
        last = (address, real);
    }
    format!("{} -> {}", last.0, last.1)
}
