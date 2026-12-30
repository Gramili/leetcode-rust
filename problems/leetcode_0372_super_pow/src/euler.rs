//! Ogroman izložilac se svede na najviše 1140, pa jedno brzo stepenovanje.

/// Cifre se samo čitaju; množi se tek na kraju, najviše 22 puta.
pub fn super_pow(a: i32, b: Vec<i32>) -> i32 {
    const M: i32 = 1337; // 7 · 191
    const PHI: i32 = 1140; // 6 · 190
    let mut exponent = 0;
    for digit in b {
        exponent = (exponent * 10 + digit) % PHI;
    }
    // b nije nula, pa ostatak 0 znači pun krug. Stepen nula bi dao 1, a
    // za osnovu deljivu sa 7 ili 191 to nije tačno
    if exponent == 0 {
        exponent = PHI;
    }
    let (mut square, mut result) = (a % M, 1);
    while exponent > 0 {
        // množi se uvek, makar jedinicom: bitovi izložioca su nasumični,
        // pa bi procesor grananje oko množenja često pogrešno predvideo
        let factor = [1, square][(exponent & 1) as usize];
        result = result * factor % M;
        square = square * square % M;
        exponent >>= 1;
    }
    result
}
