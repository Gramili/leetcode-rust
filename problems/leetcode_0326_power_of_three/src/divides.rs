//! Deljivost: stepeni trojke su tačno svi delioci najvećeg od njih.

/// Jedno deljenje, isto za svaki broj.
pub fn is_power_of_three(n: i32) -> bool {
    // 3^19 = 1.162.261.467, najveći stepen trojke koji staje u i32
    const LARGEST: i32 = 3_i32.pow(19);
    // u proizvodu od 19 trojki nema drugog prostog činioca, pa ga deli
    // samo broj koji je i sam proizvod trojki
    n > 0 && LARGEST % n == 0
}
