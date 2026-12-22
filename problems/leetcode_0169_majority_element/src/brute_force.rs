//! Za svaki element se prebroji koliko puta se javlja u celom nizu.
//! Vreme O(n²), dodatna memorija O(1).

pub fn majority_element(nums: Vec<i32>) -> i32 {
    let half = nums.len() / 2;
    for &candidate in &nums {
        // Ceo niz se čita iznova za svakog kandidata.
        let count = nums.iter().filter(|&&x| x == candidate).count();
        if count > half {
            return candidate;
        }
    }
    unreachable!("zadatak garantuje da većinski element postoji")
}
