//! Ogledalo: na spisak dopiši isti spisak unazad, sa novim bitom.
//! Vreme O(2ⁿ), dodatna memorija O(1).

pub fn gray_code(n: i32) -> Vec<i32> {
    // Konačna dužina je poznata, pa spisak ne mora da se seli dok raste.
    let mut codes = Vec::with_capacity(1 << n);
    // Za nula bitova postoji samo jedan broj.
    codes.push(0);

    for bit in 0..n {
        // Ide se unazad, pa je prvi nov broj isti kao poslednji stari, uz
        // jedan nov bit. Na spoju se zato menja tačno jedan bit.
        for i in (0..codes.len()).rev() {
            codes.push(codes[i] | 1 << bit);
        }
    }

    codes
}
