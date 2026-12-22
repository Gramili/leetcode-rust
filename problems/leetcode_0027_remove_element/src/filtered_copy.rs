//! Brojevi koji ostaju skupe se u nov niz, pa se vrate na početak starog.
//! Vreme O(n), dodatna memorija O(n).

pub fn remove_element(nums: &mut Vec<i32>, val: i32) -> i32 {
    // Nov niz dobija samo ono što ostaje, istim redom.
    let kept: Vec<_> = nums.iter().copied().filter(|&x| x != val).collect();

    // Zadatak gleda stari niz, pa rezultat mora da se vrati u njega.
    nums[..kept.len()].copy_from_slice(&kept);

    kept.len() as i32
}
