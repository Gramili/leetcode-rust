//! Prođi kroz 5, 10, 15, ..., n i u svakom broju prebroj petice.

/// Činioci koji nisu deljivi sa 5 ne donose nijednu peticu, pa se
/// preskaču. Broj 25 donosi dve, 125 tri.
pub fn trailing_zeroes(n: i32) -> i32 {
    let mut zeros = 0;
    for multiple in (5..=n).step_by(5) {
        let mut rest = multiple;
        // izvlači petice jednu po jednu: 50 = 5 · 10 = 5 · 5 · 2
        while rest % 5 == 0 {
            rest /= 5;
            zeros += 1;
        }
    }
    zeros
}
