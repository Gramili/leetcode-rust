//! Poređenje u mestu: zbir se ne piše, nego se svaka njegova cifra odmah
//! uporedi sa tekstom. Vreme O(n³), dodatna memorija O(1).

pub fn is_additive_number(num: String) -> bool {
    /// Da li je `sum` baš zbir `a` i `b`, zapisan bez suvišne nule?
    fn is_sum(a: &[u8], b: &[u8], sum: &[u8]) -> bool {
        // Cifra na k-tom mestu zdesna; ispred broja su nule.
        let digit = |x: &[u8], k: usize| match x.len().checked_sub(k + 1) {
            Some(i) => x[i] - b'0',
            None => 0,
        };
        let mut carry = 0;
        for k in 0..sum.len() {
            let total = digit(a, k) + digit(b, k) + carry;
            // Prva razlika prekida, a kod pogrešnog para je obično odmah.
            if total % 10 != digit(sum, k) {
                return false;
            }
            carry = total / 10;
        }
        // Prenos ne sme da ostane, a duži zapis ne sme da počne nulom.
        carry == 0 && (sum.len() == 1 || sum[0] != b'0')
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
            // Poslednja dva broja su [a, b) i [b, at).
            let (mut a, mut b, mut at) = (0, i, i + j);
            while at < n {
                let long = (b - a).max(at - b);
                let (first, second) = (&digits[a..b], &digits[b..at]);
                let fits = |&end: &usize| {
                    let sum = digits.get(at..end);
                    sum.is_some_and(|sum| is_sum(first, second, sum))
                };
                // Zbir ima toliko cifara, ili jednu više.
                let ends = [at + long, at + long + 1];
                let Some(end) = ends.into_iter().find(fits) else {
                    break;
                };
                (a, b, at) = (b, at, end);
            }
            if at == n {
                return true;
            }
        }
    }
    false
}
