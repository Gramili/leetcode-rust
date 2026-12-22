//! Broj v se premesti na mesto v - 1, pa se vidi gde stoji pogrešan.
//! Vreme O(n), dodatna memorija O(1).

pub fn first_missing_positive(mut nums: Vec<i32>) -> i32 {
    let n = nums.len();

    for i in 0..n {
        // Na mesto i posle zamene stigne drugi broj, pa i on ide dalje.
        // Petlja staje kad broju nema mesta u nizu, ili je već zauzeto
        // istim brojem.
        while nums[i] >= 1 && nums[i] as usize <= n {
            let home = nums[i] as usize - 1;
            if nums[home] == nums[i] {
                break;
            }
            nums.swap(i, home);
        }
    }

    // Na mestu i treba da stoji i + 1; prvo drugačije je odgovor.
    let missing = (0..n).find(|&i| nums[i] != i as i32 + 1);
    missing.unwrap_or(n) as i32 + 1
}
