//! Deljenje sa 4: dok je broj deljiv, podeli ga; stepen četvorke završi na 1.

/// Skida činioce 4 jedan po jedan i gleda šta je ostalo.
pub fn is_power_of_four(n: i32) -> bool {
    // nula je deljiva i posle svakog deljenja, pa petlja ne bi stala
    if n <= 0 {
        return false;
    }
    let mut rest = n;
    while rest % 4 == 0 {
        rest /= 4;
    }
    // ostao je činilac bez četvorki; kod stepena četvorke to je 1
    rest == 1
}
