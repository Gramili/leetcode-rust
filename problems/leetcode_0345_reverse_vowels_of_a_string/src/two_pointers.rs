//! Dva pokazivača: svaki preskače ostale znakove i staje na samoglasniku.

/// Vreme O(n), dodatna memorija O(1): menja se bafer dobijenog teksta.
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
    // Nije pregledano ono od left do right, a right sam nije uključen.
    let (mut left, mut right) = (0, bytes.len());
    while left < right {
        if !is_vowel(bytes[left]) {
            // Ovaj znak ostaje gde jeste, pomera se samo leva strana.
            left += 1;
        } else if !is_vowel(bytes[right - 1]) {
            right -= 1;
        } else {
            // Oba stoje na samoglasniku: zameni ih, pa obe strane dalje.
            right -= 1;
            bytes.swap(left, right);
            left += 1;
        }
    }
    String::from_utf8(bytes).expect("menjani su samo ASCII znakovi")
}
