//! Prebroj svaku vrednost, pa ih od najveće deli prvo vrhovima, pa dolinama.

/// O(n + R), gde je R najveća vrednost u nizu (ovde do 5.000).
pub fn wiggle_sort(nums: &mut Vec<i32>) {
    let Some(&top) = nums.iter().max() else {
        return;
    };
    // brojač za svaku vrednost od 0 do najveće
    let mut left = vec![0; top as usize + 1];
    for &x in nums.iter() {
        left[x as usize] += 1;
    }

    let n = nums.len();
    let mut value = top as usize;
    // mesta redom kojim se pune: 1, 3, 5, ... pa 0, 2, 4, ...
    for i in (1..n).step_by(2).chain((0..n).step_by(2)) {
        // sledeća manja vrednost koje još ima
        while left[value] == 0 {
            value -= 1;
        }
        left[value] -= 1;
        nums[i] = value as i32;
    }
}
