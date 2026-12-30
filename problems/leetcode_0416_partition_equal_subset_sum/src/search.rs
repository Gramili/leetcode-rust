//! Uzmi ili preskoči: za svaki broj se probaju obe odluke, od najvećeg broja.

/// Da li neki od brojeva zajedno daju tačno polovinu ukupnog zbira.
pub fn can_partition(nums: Vec<i32>) -> bool {
    /// `left` je koliko još fali, a `rest` zbir svih brojeva u `nums`.
    fn fill(nums: &[i32], left: i32, rest: i32) -> bool {
        if left == 0 {
            return true;
        }
        // ni svi preostali zajedno ne bi popunili ono što fali
        if rest < left {
            return false;
        }
        let Some((&num, others)) = nums.split_first() else {
            return false;
        };
        // prvo grana u kojoj je broj uzet; druga samo ako prva ne uspe
        (num <= left && fill(others, left - num, rest - num)) || fill(others, left, rest - num)
    }

    let total: i32 = nums.iter().sum();
    // dva jednaka cela dela uvek daju paran zbir
    if total % 2 != 0 {
        return false;
    }
    let mut nums = nums;
    // krupni prvi: rano se vidi da ne staju, a sitni posle popune ostatak
    nums.sort_unstable_by(|a, b| b.cmp(a));
    fill(&nums, total / 2, total)
}
