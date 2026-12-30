//! Spisak samoglasnika: jedan prolaz ih skupi, drugi ih vrati od kraja.

/// Vreme O(n), dodatna memorija O(n).
pub fn reverse_vowels(s: String) -> String {
    /// Za svaki bajt: da li je samoglasnik, malo ili veliko slovo. Tabela
    /// se pravi pri prevođenju, pa u programu košta samo čitanje.
    const VOWEL: [bool; 256] = {
        let mut table = [false; 256];
        let vowels = b"aeiouAEIOU";
        let mut i = 0;
        // U const bloku nema for petlje, pa ide while.
        while i < vowels.len() {
            table[vowels[i] as usize] = true;
            i += 1;
        }
        table
    };

    let is_vowel = |byte: u8| VOWEL[usize::from(byte)];
    let mut bytes = s.into_bytes();
    // Svi samoglasnici redom kojim stoje u tekstu.
    let mut found: Vec<u8> = bytes.iter().copied().filter(|&b| is_vowel(b)).collect();
    for byte in &mut bytes {
        if is_vowel(*byte) {
            // Sa kraja spiska: prvo mesto dobija poslednji samoglasnik.
            *byte = found.pop().expect("mesta ima koliko i samoglasnika");
        }
    }
    String::from_utf8(bytes).expect("menjani su samo ASCII znakovi")
}
