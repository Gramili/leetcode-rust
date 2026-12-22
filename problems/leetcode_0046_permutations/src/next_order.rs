//! Od najmanjeg redosleda, korakom iz zadatka 31, do najvećeg.
//! Vreme O(n · n!), dodatna memorija O(1).

pub fn permute(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    // Sortiran niz je najmanji redosled, pa se odatle kreće.
    nums.sort_unstable();
    let mut found = Vec::with_capacity((1..=nums.len()).product());
    loop {
        found.push(nums.clone());

        // Poslednje mesto iza kog stoji veći broj. Rep iza njega opada.
        let rise = nums.windows(2).rposition(|pair| pair[0] < pair[1]);
        let Some(i) = rise else {
            return found; // ceo niz opada: to je bio najveći redosled
        };

        // Najmanji veći broj iz repa dolazi na mesto i.
        let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();
        nums.swap(i, j);
        // Rep i dalje opada, pa ga obrtanje uredi od najmanjeg.
        nums[i + 1..].reverse();
    }
}
