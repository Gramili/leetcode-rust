//! Isključivo ili svih brojeva: par se poništi, a ostane usamljen broj.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn single_number(nums: Vec<i32>) -> i32 {
    // x ^ x == 0 i x ^ 0 == x, a redosled nije bitan, pa svaki par
    // nestane ma gde u nizu bila njegova dva člana.
    nums.iter().fold(0, |acc, &x| acc ^ x)
}
