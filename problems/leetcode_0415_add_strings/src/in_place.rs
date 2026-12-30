//! Zbir se upisuje preko dužeg broja i staje čim nema šta da se doda.

/// Vreme O(n), dodatna memorija O(1), gde je n dužina dužeg broja.
pub fn add_strings(num1: String, num2: String) -> String {
    // Duži broj se menja, kraći samo čita. into_bytes ne kopira ništa.
    let (long, short) = if num1.len() >= num2.len() {
        (num1, num2)
    } else {
        (num2, num1)
    };
    let mut digits = long.into_bytes();
    let mut rest = short.bytes().rev();
    let mut carry = 0;

    for digit in digits.iter_mut().rev() {
        let other = match rest.next() {
            Some(c) => c - b'0',
            // cifre levo odavde su već tačne
            None if carry == 0 => break,
            None => 0,
        };
        let sum = *digit - b'0' + other + carry;
        *digit = b'0' + sum % 10;
        // zbir je najviše 9 + 9 + 1 = 19, pa je prenos uvek 0 ili 1
        carry = sum / 10;
    }

    // prenos je izašao iz najviše cifre: 999 + 1 = 1000
    if carry == 1 {
        digits.insert(0, b'1');
    }
    String::from_utf8(digits).unwrap()
}
