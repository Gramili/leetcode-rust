//! Brojanje bitova po mestu: na svakom od 32 mesta zbir jedinica je
//! deljiv sa 3, osim ako tu jedinicu ima i usamljen broj.
//! Vreme O(32 · n), dodatna memorija O(1).

pub fn single_number(nums: Vec<i32>) -> i32 {
    let mut answer = 0_u32;
    for bit in 0..32 {
        // Koliko brojeva ima jedinicu na ovom mestu.
        let ones: u32 = nums.iter().map(|&x| (x as u32 >> bit) & 1).sum();
        // Trojke daju višekratnik od 3; ostatak je bit traženog broja.
        answer |= (ones % 3) << bit;
    }
    // Bitovi se vraćaju u i32 bez promene, pa i znak dolazi sam.
    answer as i32
}
