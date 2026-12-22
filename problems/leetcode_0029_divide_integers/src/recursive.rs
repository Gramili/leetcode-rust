//! Podeli prvo dvostrukim deliocem, pa rezultat popravi za najviše jedan.
//! Vreme O(log n), gde je n količnik. Dodatna memorija O(log n) za stek.

pub fn divide(dividend: i32, divisor: i32) -> i32 {
    /// Vraća količnik i ostatak.
    fn split(a: u32, b: u32) -> (u32, u32) {
        // Delilac ne staje nijednom, pa je sve ostatak.
        if a < b {
            return (0, a);
        }
        // Dvostruki delilac je prevelik: ovaj staje tačno jednom.
        // Provera je oduzimanjem, da b + b ne izađe iz opsega.
        if a - b < b {
            return (1, a - b);
        }

        // Isto pitanje za dvostruko veći delilac.
        let (half, rest) = split(a, b + b);
        // Svaki dvostruki delilac vredi kao dva obična.
        let quotient = half + half;

        // U ostatku može da bude mesta za još jedan, ali ne i za dva.
        if rest >= b {
            (quotient + 1, rest - b)
        } else {
            (quotient, rest)
        }
    }

    let negative = (dividend < 0) != (divisor < 0);
    // Dalje se radi bez znaka. U u32 staje i 2147483648.
    let (a, b) = (dividend.unsigned_abs(), divisor.unsigned_abs());
    let (quotient, _) = split(a, b);

    if negative {
        (quotient as i32).wrapping_neg()
    } else {
        // Samo -2147483648 / -1 ne staje. Tada se vraća najveći broj.
        i32::try_from(quotient).unwrap_or(i32::MAX)
    }
}
