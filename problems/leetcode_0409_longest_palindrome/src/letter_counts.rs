//! Brojači: koliko kog slova ima, pa od svakog broja najveći paran deo.
//! Vreme O(n), dodatna memorija O(1).

pub fn longest_palindrome(s: String) -> i32 {
    // Od 'A' do 'z' ima 58 kodova. Šest između 'Z' i 'a' ostaje prazno.
    let mut count = [0_i32; 58];
    for letter in s.bytes() {
        count[usize::from(letter - b'A')] += 1;
    }
    // Neparan broj daje sve osim jednog: 5 puta isto slovo su dva para.
    let paired: i32 = count.iter().map(|times| times / 2 * 2).sum();
    // Ako je išta ostalo bez para, jedno takvo slovo ide u sredinu.
    let has_middle = paired < s.len() as i32;
    paired + i32::from(has_middle)
}
