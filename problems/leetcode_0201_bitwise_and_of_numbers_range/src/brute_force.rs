//! Presek broj po broj, kako piše u zadatku, sa prekidom na nuli.

/// Redom preseca sve brojeve opsega.
pub fn range_bitwise_and(left: i32, right: i32) -> i32 {
    let mut common = left;
    // `..=` ume da stane i kad je right najveći broj tipa; ručno
    // `x += 1` bi posle njega prešlo opseg
    for x in left..=right {
        common &= x;
        // ugašen bit se više ne pali, pa je nula konačna
        if common == 0 {
            break;
        }
    }
    common
}
