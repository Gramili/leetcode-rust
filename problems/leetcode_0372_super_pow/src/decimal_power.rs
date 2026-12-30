//! Cifra po cifra sleva, uz kvadriranje i tabelu prvih deset stepena.

/// Pet množenja po cifri, kolika god ona bila.
pub fn super_pow(a: i32, b: Vec<i32>) -> i32 {
    const M: i32 = 1337;
    let a = a % M;
    // powers[d] je a na d, za svaku moguću cifru
    let mut powers = [1; 10];
    for d in 1..10 {
        powers[d] = powers[d - 1] * a % M;
    }
    let mut result = 1;
    for digit in b {
        // deseti stepen preko kvadrata, jer je 10 = 8 + 2
        let second = result * result % M;
        let fourth = second * second % M;
        let eighth = fourth * fourth % M;
        let tenth = eighth * second % M;
        result = tenth * powers[digit as usize] % M;
    }
    result
}
