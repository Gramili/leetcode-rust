//! Karacubin algoritam: tri manja množenja umesto četiri.
//! Vreme O(n^1,59), dodatna memorija O(n), gde je n duži od dva broja.

use std::fmt::Write;

pub fn multiply(num1: String, num2: String) -> String {
    // Blok je kraći nego što bi morao: zbirovi polovina rastu sa dubinom,
    // pa njihovim proizvodima treba više mesta u i64.
    const SIZE: usize = 6;
    const BASE: i64 = 1_000_000;

    /// Blokovi od najnižeg, dopunjeni nulama do dužine len.
    fn blocks(number: &str, len: usize) -> Vec<i64> {
        let digit = |c: &u8| i64::from(c - b'0');
        let append = |n: i64, c: &u8| n * 10 + digit(c);
        let value = |part: &[u8]| part.iter().fold(0, append);
        let parts = number.as_bytes().rchunks(SIZE);
        let mut out: Vec<i64> = parts.map(value).collect();
        out.resize(len, 0);
        out
    }

    /// Zbir po mestima, bez prenosa. Viši deo može da bude duži za jedno.
    fn sum(low: &[i64], high: &[i64]) -> Vec<i64> {
        let mut out = high.to_vec();
        for (cell, x) in out.iter_mut().zip(low) {
            *cell += x;
        }
        out
    }

    /// Proizvod dva niza iste dužine, opet bez prenosa.
    fn product(a: &[i64], b: &[i64]) -> Vec<i64> {
        let n = a.len();
        let mut out = vec![0; 2 * n];

        // Za kratke nizove je obično množenje brže od pripreme za podelu.
        if n <= 32 {
            for (i, x) in a.iter().enumerate() {
                for (cell, y) in out[i..].iter_mut().zip(b) {
                    *cell += x * y;
                }
            }
            return out;
        }

        let half = n / 2;
        let (a_low, a_high) = a.split_at(half);
        let (b_low, b_high) = b.split_at(half);

        let low = product(a_low, b_low);
        let high = product(a_high, b_high);
        // Ovde su oba unakrsna proizvoda zajedno, i još low i high.
        let both = product(&sum(a_low, a_high), &sum(b_low, b_high));

        for (i, x) in low.iter().enumerate() {
            out[i] += x;
            out[i + half] -= x; // višak iz both
        }
        for (i, x) in high.iter().enumerate() {
            out[i + 2 * half] += x;
            out[i + half] -= x; // višak iz both
        }
        for (i, x) in both.iter().enumerate() {
            out[i + half] += x;
        }
        out
    }

    let len = num1.len().max(num2.len()).div_ceil(SIZE);
    let mut cells = product(&blocks(&num1, len), &blocks(&num2, len));

    // Tek na kraju svako mesto postaje pravi blok, a višak ide dalje.
    let mut carry = 0;
    for cell in &mut cells {
        let sum = *cell + carry;
        *cell = sum % BASE;
        carry = sum / BASE;
    }
    while cells.len() > 1 && cells.last() == Some(&0) {
        cells.pop();
    }

    let mut text = String::with_capacity(cells.len() * SIZE);
    for (i, cell) in cells.iter().rev().enumerate() {
        let width = if i == 0 { 1 } else { SIZE };
        write!(text, "{cell:0width$}").unwrap();
    }
    text
}
