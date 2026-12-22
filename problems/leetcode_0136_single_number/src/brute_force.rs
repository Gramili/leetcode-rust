//! Gruba sila: za svaki broj prebroj koliko puta se javlja u celom nizu.
//! Vreme O(n²), dodatna memorija O(1).

pub fn single_number(nums: Vec<i32>) -> i32 {
    for &x in &nums {
        // Prolaz kroz ceo niz za svaki broj: odatle n².
        let count = nums.iter().filter(|&&y| y == x).count();
        if count == 1 {
            return x;
        }
    }
    unreachable!("zadatak garantuje da usamljen broj postoji")
}
