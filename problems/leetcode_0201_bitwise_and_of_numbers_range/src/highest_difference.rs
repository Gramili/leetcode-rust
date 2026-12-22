//! Najviša razlika među krajevima kaže dokle se gasi; ostalo je maska.

/// Bez petlje: XOR nađe razlike, a vodeće nule mesto najviše od njih.
pub fn range_bitwise_and(left: i32, right: i32) -> i32 {
    // jedinica tamo gde se krajevi razlikuju
    let different = left ^ right;
    // koliko najnižih bitova se gasi: sve od najviše razlike nadesno.
    // Za jednake krajeve su sve 32 nule vodeće, pa se ne gasi ništa
    let cleared = i32::BITS - different.leading_zeros();
    // -1 su same jedinice, a pomeranje ulevo zdesna dopiše nule
    left & (-1 << cleared)
}
