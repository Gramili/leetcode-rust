//! Brojanje po dužini: 9 izbora za prvu cifru, pa 9, 8, 7...
//! Vreme O(n), dodatna memorija O(1).

pub fn count_numbers_with_unique_digits(n: i32) -> i32 {
    let mut total = 1; // nula
    let mut count = 9; // jednocifreni, od 1 do 9
    // broj duži od 10 cifara mora neku da ponovi
    for length in 1..=n.min(10) {
        total += count;
        // za sledeće mesto otpada `length` već upotrebljenih cifara
        count *= 10 - length;
    }
    total
}
