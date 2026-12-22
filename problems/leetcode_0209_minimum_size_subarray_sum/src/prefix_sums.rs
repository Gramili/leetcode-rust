//! Zbir dela je razlika dva prefiksna zbira. Brojevi su pozitivni, pa ti
//! zbirovi rastu, i najbliži dovoljan kraj se nalazi binarnom pretragom.

pub fn min_sub_array_len(target: i32, nums: Vec<i32>) -> i32 {
    // sums[i] je zbir prvih i brojeva, pa ih ima za jedan više.
    let mut sums = Vec::with_capacity(nums.len() + 1);
    sums.push(0);
    for x in &nums {
        sums.push(sums[sums.len() - 1] + x);
    }

    let mut best = usize::MAX;
    for start in 0..nums.len() {
        // Koliki zbir treba na kraju da bi deo od `start` bio dovoljan.
        let needed = sums[start] + target;
        let end = sums.partition_point(|&sum| sum < needed);
        if end == sums.len() {
            // Ni do kraja niza nije dovoljno, a dalje je samo manje.
            break;
        }
        best = best.min(end - start);
    }
    if best == usize::MAX { 0 } else { best as i32 }
}
