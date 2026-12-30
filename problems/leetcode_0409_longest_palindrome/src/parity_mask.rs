//! Maska parnosti: jedan bit po slovu, a dužina se dobija oduzimanjem.
//! Vreme O(n), dodatna memorija O(1).

pub fn longest_palindrome(s: String) -> i32 {
    // Bit slova je 1 dok se ono javilo neparan broj puta.
    let mut odd = 0_u64;
    for letter in s.bytes() {
        // 'A' je bit 0, a 'z' bit 57, pa 32 bita ne bi bila dovoljna.
        odd ^= 1 << (letter - b'A');
    }
    // Svako neparno slovo ima jedno bez para. Od svih njih se zadrži
    // jedno, za sredinu. Kad ih nema, nema ni šta da se izbaci.
    let left_out = odd.count_ones().saturating_sub(1);
    s.len() as i32 - left_out as i32
}
