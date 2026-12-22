//! Zbir se upisuje preko dužeg broja i staje čim više nema šta da se doda.
//! Vreme O(n), dodatna memorija O(1), gde je n dužina dužeg broja.

pub fn add_binary(a: String, b: String) -> String {
    // Duži broj menjamo, a kraći samo čitamo. into_bytes ne kopira ništa:
    // isti komad memorije samo prestaje da bude tekst.
    let (long, short) = if a.len() >= b.len() { (a, b) } else { (b, a) };
    let mut digits = long.into_bytes();
    let mut rest = short.bytes().rev();
    let mut carry = 0;

    for digit in digits.iter_mut().rev() {
        let other = match rest.next() {
            Some(c) => c - b'0',
            // Kraći broj je potrošen i ništa se ne prenosi: cifre levo
            // odavde su već tačne.
            None if carry == 0 => break,
            None => 0,
        };
        let sum = *digit - b'0' + other + carry;
        // sum & 1 je ostatak pri deljenju sa 2, a sum >> 1 je količnik.
        *digit = b'0' + (sum & 1);
        carry = sum >> 1;
    }

    // Prenos je izašao iz najviše cifre. Sve se pomera za jedno mesto.
    if carry == 1 {
        digits.insert(0, b'1');
    }
    String::from_utf8(digits).unwrap()
}
