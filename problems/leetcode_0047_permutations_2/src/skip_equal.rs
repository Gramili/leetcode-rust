//! Vraćanje unazad: od jednakih brojeva uvek se prvo troši onaj levo.
//! Vreme O(n² · K), dodatna memorija O(n).

pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    /// Dopunjava chosen neuzetim brojevima, na sve različite načine.
    fn extend(
        nums: &[i32],
        used: &mut [bool], // koji su brojevi već uzeti
        chosen: &mut Vec<i32>,
        found: &mut Vec<Vec<i32>>,
    ) {
        if chosen.len() == nums.len() {
            found.push(chosen.clone());
            return;
        }
        for i in 0..nums.len() {
            // Ovaj broj već stoji na nekom od ranijih mesta.
            if used[i] {
                continue;
            }
            // Isti takav stoji levo i slobodan je: njegov izbor je na ovom
            // mestu već isproban, pa bi ovaj dao iste redoslede.
            if i > 0 && nums[i] == nums[i - 1] && !used[i - 1] {
                continue;
            }
            used[i] = true;
            chosen.push(nums[i]);
            extend(nums, used, chosen, found);
            chosen.pop();
            used[i] = false;
        }
    }

    // Jednaki brojevi moraju da budu susedi.
    nums.sort_unstable();
    let mut found = Vec::new();
    let mut chosen = Vec::with_capacity(nums.len());
    let mut used = vec![false; nums.len()];
    extend(&nums, &mut used, &mut chosen, &mut found);
    found
}
