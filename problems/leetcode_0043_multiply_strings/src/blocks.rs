//! Isto množenje, ali je jedna „cifra“ blok od osam cifara.
//! Vreme O(m · n), dodatna memorija O(m + n). Ovo je izabrano rešenje.

use std::fmt::Write;

pub fn multiply(num1: String, num2: String) -> String {
    const SIZE: usize = 8;
    const BASE: u64 = 100_000_000;

    /// Seče broj na blokove, od kraja ka početku: prvi je blok najnižih.
    fn blocks(number: &str) -> Vec<u64> {
        let digit = |c: &u8| u64::from(c - b'0');
        // Osam cifara u jedan broj, sleva nadesno.
        let append = |n: u64, c: &u8| n * 10 + digit(c);
        let value = |part: &[u8]| part.iter().fold(0, append);
        number.as_bytes().rchunks(SIZE).map(value).collect()
    }

    let (a, b) = (blocks(&num1), blocks(&num2));
    let mut cells = vec![0_u64; a.len() + b.len()];

    // Samo sabiranje proizvoda, bez prenosa. Jedan proizvod je manji od
    // 10^16, pa u u64 staje zbir od 1.844 takva. Ovde ih je najviše 25.
    for (i, x) in a.iter().enumerate() {
        for (cell, y) in cells[i..].iter_mut().zip(&b) {
            *cell += x * y;
        }
    }

    // Prenos tek sada, jednom za svako mesto.
    let mut carry = 0;
    for cell in &mut cells {
        let sum = *cell + carry;
        *cell = sum % BASE;
        carry = sum / BASE;
    }

    // Vodeći blokovi od samih nula se ne ispisuju.
    while cells.len() > 1 && cells.last() == Some(&0) {
        cells.pop();
    }

    // Prvi blok ide bez vodećih nula, a svaki sledeći sa tačno osam cifara.
    let mut text = String::with_capacity(cells.len() * SIZE);
    for (i, cell) in cells.iter().rev().enumerate() {
        let width = if i == 0 { 1 } else { SIZE };
        write!(text, "{cell:0width$}").unwrap();
    }
    text
}
