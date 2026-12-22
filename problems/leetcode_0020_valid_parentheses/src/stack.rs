//! Stek očekivanih zagrada: na vrhu je ona koja sledeća sme da se zatvori.
//! Vreme O(n), dodatna memorija O(n).

pub fn is_valid(s: String) -> bool {
    let mut expected = Vec::new();

    for c in s.chars() {
        match c {
            // Otvorena zagrada: zapamti čime mora da se zatvori.
            '(' => expected.push(')'),
            '[' => expected.push(']'),
            '{' => expected.push('}'),

            // Zatvorena: mora da bude baš ona sa vrha. Za prazan stek pop
            // vraća None, pa višak zatvorenih pada na istoj proveri.
            _ => {
                if expected.pop() != Some(c) {
                    return false;
                }
            }
        }
    }

    // Ako je nešto ostalo, neka zagrada nije zatvorena.
    expected.is_empty()
}
