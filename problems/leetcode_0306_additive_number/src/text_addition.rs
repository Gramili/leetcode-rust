//! Sabiranje kao tekst: prva dva broja određuju sve ostale, a zbir se
//! piše cifru po cifru. Vreme O(n³), dodatna memorija O(n).

pub fn is_additive_number(num: String) -> bool {
    /// Sabiranje kao na papiru, od poslednje cifre. Dužina nije ograničena.
    fn add(a: &[u8], b: &[u8]) -> Vec<u8> {
        let mut sum = Vec::with_capacity(a.len().max(b.len()) + 1);
        let (mut a, mut b) = (a.iter().rev(), b.iter().rev());
        let mut carry = 0;
        loop {
            let (x, y) = (a.next(), b.next());
            if x.is_none() && y.is_none() && carry == 0 {
                break;
            }
            // Kraći broj se dopunjava nulama.
            let digit = |d: Option<&u8>| d.map_or(0, |d| d - b'0');
            let total = digit(x) + digit(y) + carry;
            sum.push(b'0' + total % 10);
            carry = total / 10;
        }
        // Cifre su nastale od poslednje ka prvoj.
        sum.reverse();
        sum
    }

    let digits = num.as_bytes();
    let n = digits.len();
    for i in 1..=n / 2 {
        for j in 1..n - i {
            // Zbir nema manje cifara od dužeg sabirka, pa mora da stane.
            if i + j + i.max(j) > n {
                break;
            }
            // Suvišna nula: jedna cifra sme, duži broj ne.
            let zero = |from: usize, len| len > 1 && digits[from] == b'0';
            if zero(0, i) || zero(i, j) {
                break;
            }
            let mut first = digits[..i].to_vec();
            let mut second = digits[i..i + j].to_vec();
            let mut rest = &digits[i + j..];
            // Ostatak mora da počne baš zbirom.
            loop {
                let sum = add(&first, &second);
                let Some(tail) = rest.strip_prefix(&sum[..]) else {
                    break;
                };
                if tail.is_empty() {
                    return true;
                }
                (first, second, rest) = (second, sum, tail);
            }
        }
    }
    false
}
