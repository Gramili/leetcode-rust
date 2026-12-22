//! Pogledaj sve brojeve i uzmi najmanji. Uređenost se ne koristi.
//! Vreme O(n), dodatna memorija O(1).

pub fn find_min(nums: Vec<i32>) -> i32 {
    // Niz nikad nije prazan, pa min uvek nešto nađe.
    nums.into_iter().min().unwrap()
}
