//! Vraćanje unazad: sledeći broj može da se završi na svakom mestu.
//! Vreme O(n⁴), dodatna memorija O(n).

pub fn is_additive_number(num: String) -> bool {
    /// Može li ostatak, od mesta `at`, da nastavi niz?
    fn extend(
        digits: &[u8],
        at: usize,
        // koliko je brojeva isečeno, i koja su poslednja dva
        count: usize,
        first: u128,
        second: u128,
    ) -> bool {
        if at == digits.len() {
            return count >= 3;
        }
        // 35 cifara staje u u128: najveći takav broj ima 39.
        let mut number = 0;
        for end in at + 1..=digits.len() {
            number = number * 10 + u128::from(digits[end - 1] - b'0');
            // Prva dva broja su slobodna, a svaki sledeći mora biti zbir.
            if (count < 2 || number == first + second)
                && extend(digits, end, count + 1, second, number)
            {
                return true;
            }
            // Nula sme da bude broj, ali ne i početak dužeg broja.
            if number == 0 {
                break;
            }
        }
        false
    }

    extend(num.as_bytes(), 0, 0, 0, 0)
}
