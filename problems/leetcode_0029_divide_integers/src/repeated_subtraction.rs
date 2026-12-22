//! Delilac se oduzima jedan po jedan, i broji se koliko puta staje.
//! Vreme O(n), gde je n količnik. Dodatna memorija O(1).

pub fn divide(dividend: i32, divisor: i32) -> i32 {
    // Količnik je negativan samo kad su znaci različiti.
    let negative = (dividend < 0) != (divisor < 0);

    // Dalje se radi bez znaka. U u32 staje i 2147483648.
    let mut rest = dividend.unsigned_abs();
    let step = divisor.unsigned_abs();
    let mut quotient = 0_u32;

    while rest >= step {
        rest -= step;
        quotient += 1;
    }

    if negative {
        (quotient as i32).wrapping_neg()
    } else {
        // Samo -2147483648 / -1 ne staje. Tada se vraća najveći broj.
        i32::try_from(quotient).unwrap_or(i32::MAX)
    }
}
