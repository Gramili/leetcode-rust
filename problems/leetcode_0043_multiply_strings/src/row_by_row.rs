//! Kao na papiru: red za svaku cifru drugog broja, pa sabiranje redova.
//! Vreme O(m · n), dodatna memorija O(m + n).

pub fn multiply(num1: String, num2: String) -> String {
    /// Proizvod broja i jedne cifre. Sve cifre idu od jedinica naviše.
    fn times_digit(number: &[u8], digit: u8) -> Vec<u8> {
        let mut row = Vec::with_capacity(number.len() + 1);
        let mut carry = 0;
        for &d in number {
            // Najviše 9 · 9 + 8 = 89: jedna cifra u red, ostatak dalje.
            let product = d * digit + carry;
            row.push(product % 10);
            carry = product / 10;
        }
        row.push(carry);
        row
    }

    /// Dodaje red na zbir, pomeren za shift mesta ulevo.
    fn add_shifted(total: &mut Vec<u8>, row: &[u8], shift: usize) {
        // Pomereni red je duži od zbira; nule sa leve strane ne smetaju.
        total.resize(shift + row.len(), 0);
        let mut carry = 0;
        for (cell, &d) in total[shift..].iter_mut().zip(row) {
            let sum = *cell + d + carry;
            *cell = sum % 10;
            carry = sum / 10;
        }
        // Zbir je deo konačnog proizvoda i tu staje: carry je 0.
    }

    // Od jedinica naviše, jer prenos ide u tom smeru.
    let digits = |text: &str| {
        let values = text.bytes().rev().map(|c| c - b'0');
        values.collect::<Vec<u8>>()
    };
    let (a, b) = (digits(&num1), digits(&num2));

    let mut total = Vec::new();
    for (shift, &digit) in b.iter().enumerate() {
        let row = times_digit(&a, digit);
        add_shifted(&mut total, &row, shift);
    }

    // Vodeće nule su na kraju niza. Poslednja cifra uvek ostaje.
    while total.len() > 1 && total.last() == Some(&0) {
        total.pop();
    }
    total.iter().rev().map(|&d| char::from(b'0' + d)).collect()
}
