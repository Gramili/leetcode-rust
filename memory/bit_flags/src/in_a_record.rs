use std::mem::size_of_val;

/// Zapis: broj korisnika i njegova prava, u nekom obliku.
pub struct Row<I, R> {
    pub id: I,
    pub rights: R,
}

pub fn run(n: usize) -> String {
    let eight = [false; 8];
    // Broj od 8 bajtova, uz osam bajtova ili jedan bajt.
    let a = Row {
        id: 7_u64,
        rights: eight,
    };
    let b = Row {
        id: 7_u64,
        rights: 0_u8,
    };
    // Isto to, uz broj od 4 bajta.
    let c = Row {
        id: 7_u32,
        rights: eight,
    };
    let d = Row {
        id: 7_u32,
        rights: 0_u8,
    };
    let (a, b) = (size_of_val(&a) * n, size_of_val(&b) * n);
    let (c, d) = (size_of_val(&c) * n, size_of_val(&d) * n);
    format!("{a} {b} {c} {d}")
}
