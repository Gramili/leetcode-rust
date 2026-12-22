//! Deljenje sa 2: dok je broj paran, prepolovi ga; stepen dvojke završi na 1.

/// Skida činioce 2 jedan po jedan i gleda šta je ostalo.
pub fn is_power_of_two(n: i32) -> bool {
    // nula je parna i posle svakog deljenja, pa petlja ne bi stala
    if n <= 0 {
        return false;
    }
    let mut rest = n;
    while rest % 2 == 0 {
        rest /= 2;
    }
    // ostao je neparan činilac; kod stepena dvojke ga nema, pa je to 1
    rest == 1
}
