//! Deljivost: stepeni dvojke su tačno svi delioci najvećeg od njih.

/// Jedno deljenje, isto za svaki broj.
pub fn is_power_of_two(n: i32) -> bool {
    // 2^30, najveći stepen dvojke koji staje u i32
    const LARGEST: i32 = 1 << 30;
    // u proizvodu od 30 dvojki nema drugog prostog činioca, pa ga deli
    // samo broj koji je i sam proizvod dvojki
    n > 0 && LARGEST % n == 0
}
