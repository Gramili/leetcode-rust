//! Ista rekurzija, ali pamti stanja iz kojih se ne može.

/// Da li neki od brojeva zajedno daju tačno polovinu ukupnog zbira.
pub fn can_partition(nums: Vec<i32>) -> bool {
    /// `failed` ima po jedan red od `width` polja za svako mesto `at`.
    fn fill(nums: &[usize], at: usize, left: usize, width: usize, failed: &mut [bool]) -> bool {
        if left == 0 {
            return true;
        }
        // brojeva više nema, ili je isto pitanje već jednom propalo
        if at == nums.len() || failed[at * width + left] {
            return false;
        }
        let num = nums[at];
        let found = (num <= left && fill(nums, at + 1, left - num, width, failed))
            || fill(nums, at + 1, left, width, failed);
        // uspeh prekida sve, pa vredi pamtiti samo neuspeh
        failed[at * width + left] = !found;
        found
    }

    let total: i32 = nums.iter().sum();
    if total % 2 != 0 {
        return false;
    }
    let half = (total / 2) as usize;
    let mut nums: Vec<usize> = nums.into_iter().map(|x| x as usize).collect();
    nums.sort_unstable_by(|a, b| b.cmp(a));
    let width = half + 1;
    let mut failed = vec![false; nums.len() * width];
    fill(&nums, 0, half, width, &mut failed)
}
