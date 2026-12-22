//! Od prethodnog broja: u koraku i obrni bit na kom i ima prvu jedinicu.
//! Vreme O(2ⁿ), dodatna memorija O(1).

pub fn gray_code(n: i32) -> Vec<i32> {
    let mut codes = Vec::with_capacity(1 << n);
    let mut current = 0;
    codes.push(current);

    for i in 1..1_i32 << n {
        // Bit 0 se obrće u svakom drugom koraku, bit 1 u svakom četvrtom,
        // i tako redom. Baš toliko nula ima na kraju broja i.
        current ^= 1 << i.trailing_zeros();
        codes.push(current);
    }

    codes
}
