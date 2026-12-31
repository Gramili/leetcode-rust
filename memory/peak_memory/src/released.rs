use std::fmt::Write;
use std::io::Read;

/// U ulozi datoteke: u svakom redu po jedan iznos, 4 bajta.
const FILE: &[u8] = b"120\n340\n250\n110\n480\n200\n";

/// Izveštaj od n redova po 8 slova. Vraća njegovu dužinu.
pub fn run(n: usize) -> usize {
    let mut file = &FILE[..4 * n];
    let mut text = String::new();
    file.read_to_string(&mut text).expect("čitanje");
    // Pogledi se ne skupljaju: svaki red se odmah pretvori.
    let mut sums: Vec<u32> = Vec::with_capacity(n);
    for row in text.lines() {
        sums.push(row.parse().expect("broj"));
    }
    // Iz teksta je uzeto sve što treba.
    drop(text);
    let mut report = String::with_capacity(8 * n);
    for sum in &sums {
        writeln!(report, "{sum:>7}").expect("upis u tekst");
    }
    report.len()
}
