//! Gruba sila: za svako mesto prođi sve što je desno od njega.

/// Za svaki broj prebroji strogo manje od njega u ostatku niza.
pub fn count_smaller(nums: Vec<i32>) -> Vec<i32> {
    let mut answer = Vec::with_capacity(nums.len());
    for (i, &x) in nums.iter().enumerate() {
        // samo desno od mesta i; jednak broj se ne računa
        let smaller = nums[i + 1..].iter().filter(|&&y| y < x).count();
        answer.push(smaller as i32);
    }
    answer
}
