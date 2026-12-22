//! Linearna pretraga: prolazi niz redom dok ne nađe vrednost.
//! Vreme O(n), memorija O(1). Radi i na nesortiranom nizu.

pub fn search(nums: &[i32], target: i32) -> i32 {
    for (i, &x) in nums.iter().enumerate() {
        // Čim se vrednost poklopi, ostatak niza nas ne zanima.
        if x == target {
            return i as i32;
        }
    }
    // Tek posle celog niza smemo da kažemo da vrednosti nema.
    -1
}
