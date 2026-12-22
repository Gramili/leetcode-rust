//! Gruba sila: za svaki broj pogledaj da li se javlja i kasnije.

pub fn find_duplicate(nums: Vec<i32>) -> i32 {
    for (i, x) in nums.iter().enumerate() {
        // svaki par mesta se gleda jednom, pa je dovoljno gledati desno
        if nums[i + 1..].contains(x) {
            return *x;
        }
    }
    unreachable!("n + 1 brojeva od 1 do n: neki se ponavlja")
}
