//! Sa svakog mesta isprobaj svaki dozvoljen skok.
//! Vreme O(2ⁿ), dodatna memorija O(n).

pub fn jump(nums: Vec<i32>) -> i32 {
    /// Najmanje skokova od mesta `from` do kraja; `None` ako se ne stiže.
    fn fewest(nums: &[i32], from: usize) -> Option<i32> {
        let last = nums.len() - 1;
        if from == last {
            return Some(0);
        }

        // Skok sme da bude i kraći od broja na mestu, ali ne preko kraja.
        let reach = (from + nums[from] as usize).min(last);
        (from + 1..=reach)
            // Mesto sa kog se ne stiže do kraja ne učestvuje.
            .filter_map(|next| fewest(nums, next))
            .min()
            .map(|jumps| jumps + 1)
    }

    fewest(&nums, 0).expect("zadatak garantuje da se stiže do kraja")
}
