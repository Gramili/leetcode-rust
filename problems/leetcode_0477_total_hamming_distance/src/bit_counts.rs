//! Mesto po mesto: jedinice puta nule daje broj parova koji se razlikuju.

/// Umesto parova brojeva broji parove bitova na istom mestu.
pub fn total_hamming_distance(nums: Vec<i32>) -> i32 {
    let n = nums.len() as i32;
    let mut total = 0;
    // brojevi su do 10^9, a to je manje od 2^30
    for place in 0..30 {
        let ones: i32 = nums.iter().map(|x| (x >> place) & 1).sum();
        // svaka jedinica se razlikuje od svake nule, i ni od čega drugog
        total += ones * (n - ones);
    }
    total
}
