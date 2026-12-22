//! Svaki broj se zamenama dovede na svoje mesto, bez druge tabele.

/// Broj v ide na mesto v. Za najveći, n, mesto ne postoji.
pub fn missing_number(mut nums: Vec<i32>) -> i32 {
    let n = nums.len();
    for i in 0..n {
        // zamena donese nov broj na mesto i, pa se gleda i on;
        // staje se na pravom broju, ili na broju n, koji nema gde
        while nums[i] as usize != i && (nums[i] as usize) < n {
            let home = nums[i] as usize;
            nums.swap(i, home);
        }
    }
    // broj n je završio tamo gde bi stajao onaj koji nedostaje
    let gap = nums.iter().zip(0..).position(|(&x, i)| x != i);
    gap.unwrap_or(n) as i32
}
