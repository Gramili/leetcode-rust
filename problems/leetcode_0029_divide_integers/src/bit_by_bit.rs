//! Deljenje na papiru, ali u binarnom zapisu: cifra po cifra količnika.
//! Vreme O(log n), gde je n količnik. Dodatna memorija O(1).

pub fn divide(dividend: i32, divisor: i32) -> i32 {
    // Količnik je negativan samo kad su znaci različiti.
    let negative = (dividend < 0) != (divisor < 0);

    // Dalje se radi bez znaka. U u32 staje i 2147483648.
    let mut rest = dividend.unsigned_abs();
    let step = divisor.unsigned_abs();
    let mut quotient = 0_u32;

    if rest >= step {
        // Za toliko mesta delilac može ulevo, a da mu prva jedinica
        // dođe tačno ispod prve jedinice deljenika.
        let top = step.leading_zeros() - rest.leading_zeros();

        for shift in (0..=top).rev() {
            let chunk = step << shift;
            // Cifra količnika je 1 ako pomeren delilac staje, inače 0.
            if rest >= chunk {
                rest -= chunk;
                quotient |= 1 << shift;
            }
        }
    }

    if negative {
        (quotient as i32).wrapping_neg()
    } else {
        // Samo -2147483648 / -1 ne staje. Tada se vraća najveći broj.
        i32::try_from(quotient).unwrap_or(i32::MAX)
    }
}
