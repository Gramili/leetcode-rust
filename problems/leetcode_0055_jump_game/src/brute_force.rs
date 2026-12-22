//! Isprobaj svaki skok sa svakog mesta, dok neki put ne stigne do kraja.
//! Vreme O(2ⁿ), dodatna memorija O(n) za rekurziju.

pub fn can_jump(nums: Vec<i32>) -> bool {
    /// Da li se sa mesta from može stići do kraja?
    fn reaches(nums: &[i32], from: usize) -> bool {
        // Poslednje mesto, ili skok koji bi ga preleteo.
        if from + 1 >= nums.len() {
            return true;
        }

        // any staje čim jedan skok uspe. Za nulu je opseg prazan, pa je
        // odgovor false.
        (1..=nums[from] as usize).any(|jump| reaches(nums, from + jump))
    }

    reaches(&nums, 0)
}
