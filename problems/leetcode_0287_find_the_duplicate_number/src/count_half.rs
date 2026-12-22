//! Polovljenje opsega vrednosti: u kojoj polovini ima previše brojeva.

pub fn find_duplicate(nums: Vec<i32>) -> i32 {
    // Pola se opseg mogućih odgovora, a ne niz: on nije uređen.
    let (mut low, mut high) = (1, nums.len() as i32 - 1);
    while low < high {
        let middle = low + (high - low) / 2;
        // različitih vrednosti do middle ima tačno middle
        let count: i32 = nums.iter().map(|&x| i32::from(x <= middle)).sum();
        if count > middle {
            // više brojeva nego vrednosti: ponovljen je među njima
            high = middle;
        } else {
            low = middle + 1;
        }
    }
    low
}
