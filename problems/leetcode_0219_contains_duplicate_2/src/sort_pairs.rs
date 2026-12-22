//! Uredi po vrednosti, a jednake po mestu. Najbliža dva jednaka su tada
//! susedi.

pub fn contains_nearby_duplicate(nums: Vec<i32>, k: i32) -> bool {
    // Vrednost u gornja 32 bita, mesto u donja: jedno poređenje brojeva
    // uređuje i po vrednosti i po mestu.
    let mut pairs: Vec<i64> = (0i64..)
        .zip(&nums)
        .map(|(i, &x)| i64::from(x) << 32 | i)
        .collect();
    pairs.sort_unstable();
    pairs.windows(2).any(|w| {
        let same_value = w[0] >> 32 == w[1] >> 32;
        // Kad je vrednost ista, gornji bitovi se potru i ostaje razlika
        // mesta.
        same_value && w[1] - w[0] <= i64::from(k)
    })
}
