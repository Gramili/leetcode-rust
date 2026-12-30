//! Zabranjena mesta: jedinica sme da bude jedna, i to na parnom mestu.

/// Jedan presek proveri oba uslova odjednom.
pub fn is_power_of_four(n: i32) -> bool {
    // jedinice na mestima 1, 3, 5, ... 31; na mestima 0, 2, ... 30 su nule
    const ODD_PLACES: i32 = !0x5555_5555;
    // n - 1 ima jedinicu na mestu svake jedinice iz n, osim najniže; uz
    // neparna mesta, ovo su sva mesta na kojima n ne sme da ima jedinicu
    n > 0 && n & ((n - 1) | ODD_PLACES) == 0
}
