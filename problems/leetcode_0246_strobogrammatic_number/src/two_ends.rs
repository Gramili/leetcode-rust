//! Sa oba kraja: prva cifra okrenuta mora da bude poslednja.

/// Proverava parove spolja ka sredini, bez kopije.
pub fn is_strobogrammatic(num: String) -> bool {
    // na mestu cifre stoji kako se vidi naopačke; tačka znači da se ne vidi
    // kao cifra, pa nikad neće biti jednaka drugom kraju
    const TURNED: &[u8; 10] = b"01....9.86";

    let digits = num.as_bytes();
    let n = digits.len();
    // polovina se zaokružuje naviše: srednja cifra je par sama sa sobom
    for left in 0..n.div_ceil(2) {
        let turned = TURNED[usize::from(digits[left] - b'0')];
        if turned != digits[n - 1 - left] {
            return false;
        }
    }
    true
}
