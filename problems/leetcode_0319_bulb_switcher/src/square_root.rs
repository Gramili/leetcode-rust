//! Formula: kvadrata do n ima tačno koliko je ceo deo korena.

/// Kvadrati 1², 2², ..., k² staju u n dok je k najviše koren od n.
pub fn bulb_switch(n: i32) -> i32 {
    // svaki i32 staje u f64 bez zaokruživanja, a `as` odseca decimale
    f64::from(n).sqrt() as i32
}
