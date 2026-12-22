//! Jedan ostatak: ružan neparan deo mora da deli 3^19 · 5^13.

/// Dvojke skida pomeranje, a trojke i petice proveri jedno deljenje.
pub fn is_ugly(n: i32) -> bool {
    // najviše trojki i najviše petica koje jedan i32 može da ima
    const ALL: i64 = 3_i64.pow(19) * 5_i64.pow(13);

    if n <= 0 {
        return false; // nula nema poslednju jedinicu, a delila bi nulom
    }
    let odd = n >> n.trailing_zeros();
    // više od polovine neparnih otpada ovde, bez pravog deljenja
    if odd % 3 != 0 && odd % 5 != 0 {
        return odd == 1;
    }
    ALL % i64::from(odd) == 0
}
