//! Jedan prolaz koji pamti samo najdalje mesto do kog se može stići.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn can_jump(nums: Vec<i32>) -> bool {
    let last = nums.len() - 1;
    let mut farthest = 0;

    for (i, &jump) in nums.iter().enumerate() {
        // Do ovog mesta se ne stiže, pa ni do onih iza njega.
        if i > farthest {
            return false;
        }

        farthest = farthest.max(i + jump as usize);
        // Cilj je dohvatljiv, pa ostatak niza nije potreban.
        if farthest >= last {
            break;
        }
    }
    true
}
