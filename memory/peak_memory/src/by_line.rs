use std::io::{BufRead, BufReader, Read};

/// U ulozi datoteke: u svakom redu po jedan iznos, 4 bajta.
const FILE: &[u8] = b"120\n340\n250\n110\n480\n200\n";

/// Isti zbir, a u memoriji je uvek samo jedan red.
/// `room` je veličina bafera; `BufReader::new` uzima 8 KiB.
pub fn sum(file: impl Read, room: usize) -> u32 {
    let mut reader = BufReader::with_capacity(room, file);
    let mut line = String::new();
    let mut total = 0;
    while reader.read_line(&mut line).expect("čitanje") > 0 {
        let sum: u32 = line.trim_end().parse().expect("broj");
        total += sum;
        // Slova se zaborave, a mesto ostaje za sledeći red.
        line.clear();
    }
    total
}

pub fn run(n: usize) -> u32 {
    sum(&FILE[..4 * n], 8)
}
