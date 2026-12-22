//! Bojer-Murovo glasanje: različiti elementi se poništavaju u parovima,
//! a većina ne može da se potroši. Vreme O(n), dodatna memorija O(1).
//! Ovo je izabrano rešenje.

pub fn majority_element(nums: Vec<i32>) -> i32 {
    let mut candidate = nums[0];
    let mut votes = 0u32;
    for x in nums {
        // Bez glasova kandidat je prvi naredni element.
        if votes == 0 {
            candidate = x;
        }
        // Isti dodaje glas, različit jedan poništi.
        if x == candidate {
            votes += 1;
        } else {
            votes -= 1;
        }
    }
    candidate
}
