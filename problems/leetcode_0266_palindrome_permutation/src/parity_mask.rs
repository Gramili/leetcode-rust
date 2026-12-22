//! Maska parnosti: 26 bitova, a svako slovo obrne svoj.

/// Bit slova je 1 dok se ono pojavilo neparan broj puta.
pub fn can_permute_palindrome(s: String) -> bool {
    let mut odd = 0_u32;
    for letter in s.bytes() {
        // obrni bit tog slova, a ostale ne diraj
        odd ^= 1 << (letter - b'a');
    }
    // jedinica je onoliko koliko ima slova bez para
    odd.count_ones() <= 1
}
