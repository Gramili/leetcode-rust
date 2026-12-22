//! Delilac se udvostručuje dok staje, oduzme se, pa se kreće iz početka.
//! Vreme O(log² n), gde je n količnik. Dodatna memorija O(1).

pub fn divide(dividend: i32, divisor: i32) -> i32 {
    // Količnik je negativan samo kad su znaci različiti.
    let negative = (dividend < 0) != (divisor < 0);

    // Dalje se radi bez znaka. U u32 staje i 2147483648.
    let mut rest = dividend.unsigned_abs();
    let step = divisor.unsigned_abs();
    let mut quotient = 0_u32;

    while rest >= step {
        // chunk je delilac uzet times puta.
        let (mut chunk, mut times) = (step, 1_u32);

        // Da li staje i dvostruko više? Pita se oduzimanjem, jer bi
        // chunk + chunk mogao da izađe iz opsega.
        while rest - chunk >= chunk {
            chunk += chunk;
            times += times;
        }

        rest -= chunk;
        quotient += times;
    }

    if negative {
        (quotient as i32).wrapping_neg()
    } else {
        // Samo -2147483648 / -1 ne staje. Tada se vraća najveći broj.
        i32::try_from(quotient).unwrap_or(i32::MAX)
    }
}
