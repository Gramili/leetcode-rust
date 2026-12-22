//! Brojači: koliko puta se javlja svako od 26 slova, pa koliko je neparnih.

/// Prvo se prebroji sve, a parnost se gleda tek na kraju.
pub fn can_permute_palindrome(s: String) -> bool {
    let mut count = [0_u32; 26];
    for letter in s.bytes() {
        // slovo je redni broj u tabeli: a je 0, z je 25
        count[usize::from(letter - b'a')] += 1;
    }
    // sredina prima najviše jedno slovo bez para
    count.iter().filter(|&&times| times % 2 == 1).count() <= 1
}
