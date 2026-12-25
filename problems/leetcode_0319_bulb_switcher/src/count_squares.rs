//! Brojanje kvadrata: svetle samo 1, 4, 9, 16 i tako dalje.

/// Koliko brojeva k ima k · k najviše n.
pub fn bulb_switch(n: i32) -> i32 {
    let mut lit = 0;
    // za najveće n je poslednji kvadrat 31.623², i staje u i32
    while (lit + 1) * (lit + 1) <= n {
        lit += 1;
    }
    lit
}
