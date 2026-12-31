use std::io::Read;

/// U ulozi datoteke: u svakom redu po jedan iznos, 4 bajta.
const FILE: &[u8] = b"120\n340\n250\n110\n480\n200\n";

/// Zbir svih redova: učitaj sve, pa podeli, pa pretvori.
pub fn sum(mut file: impl Read) -> u32 {
    let mut text = String::new();
    file.read_to_string(&mut text).expect("čitanje");
    // Pogledi na redove; slova ostaju u text.
    let rows: Vec<&str> = text.lines().collect();
    let mut sums: Vec<u32> = Vec::with_capacity(rows.len());
    for row in &rows {
        sums.push(row.parse().expect("broj"));
    }
    sums.iter().sum()
}

pub fn run(n: usize) -> u32 {
    sum(&FILE[..4 * n])
}
