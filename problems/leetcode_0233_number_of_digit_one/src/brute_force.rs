//! Gruba sila: svaki broj do n se rastavi na cifre.

/// Skida poslednju cifru svakog broja dok ne ostane ništa.
pub fn count_digit_one(n: i32) -> i32 {
    let mut total = 0;
    // nula nema jedinicu, pa brojanje sme da krene od 1
    for number in 1..=n {
        let mut rest = number;
        while rest > 0 {
            // broje se cifre, a ne brojevi: 11 ovde dođe na red dvaput
            if rest % 10 == 1 {
                total += 1;
            }
            rest /= 10;
        }
    }
    total
}
