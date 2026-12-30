//! Sve širine: proba svaki broj od 1 do površine i pamti poslednji dobar.

/// Širina ne sme da pređe dužinu, a od takvih je najbolja najveća.
pub fn construct_rectangle(area: i32) -> Vec<i32> {
    let mut best = 1;
    for width in 1..=area {
        // deljivo bez ostatka znači da postoji cela dužina
        if area % width == 0 && width <= area / width {
            // širine rastu, pa je svaka nova bliža kvadratu
            best = width;
        }
    }
    vec![area / best, best]
}
