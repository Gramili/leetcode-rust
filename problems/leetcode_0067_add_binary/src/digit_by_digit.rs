//! Kao na papiru: cifra po cifra od kraja, sa prenosom, u nov tekst.
//! Vreme O(n), dodatna memorija O(n), gde je n dužina dužeg broja.

pub fn add_binary(a: String, b: String) -> String {
    // Isti niz bajtova čita se od kraja, jer su tamo jedinice.
    let mut left = a.bytes().rev();
    let mut right = b.bytes().rev();
    let mut result = Vec::with_capacity(a.len().max(b.len()) + 1);
    let mut carry = 0;

    loop {
        // Broj koji se potrošio daje None, a to znači nulu.
        let (x, y) = (left.next(), right.next());
        if x.is_none() && y.is_none() {
            break;
        }

        // Znak '1' ima kod 49, a '0' kod 48, pa razlika daje cifru.
        let digit = |c: Option<u8>| c.map_or(0, |c| c - b'0');
        let sum = digit(x) + digit(y) + carry;

        // Zbir je od 0 do 3: piše se ostatak pri deljenju sa 2, a
        // polovina se prenosi u sledeću kolonu.
        result.push(b'0' + sum % 2);
        carry = sum / 2;
    }

    // Prenos iz najviše kolone je nova cifra.
    if carry == 1 {
        result.push(b'1');
    }

    // Cifre su upisane od jedinica naviše, a tekst ide obrnuto.
    result.reverse();
    String::from_utf8(result).unwrap()
}
