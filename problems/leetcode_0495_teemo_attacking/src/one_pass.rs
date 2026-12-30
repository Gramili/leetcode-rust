//! Jedan prolaz: svaki napad donosi manje od razmaka i trajanja.

/// Važi jer su napadi uređeni i jer svi traju isto.
pub fn find_poisoned_duration(time_series: Vec<i32>, duration: i32) -> i32 {
    let before_last: i32 = time_series
        .windows(2)
        // sledeći napad preseca otrov, ili stiže tek kad on prođe
        .map(|pair| (pair[1] - pair[0]).min(duration))
        .sum();
    // poslednji napad niko ne preseca
    before_last + duration
}
