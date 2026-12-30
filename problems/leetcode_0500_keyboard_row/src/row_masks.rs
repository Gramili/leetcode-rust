//! Reč kao skup od 26 bitova, upoređen sa tri maske redova.

/// Vreme O(L), gde je L ukupan broj slova.
pub fn find_words(mut words: Vec<String>) -> Vec<String> {
    /// Skup slova teksta: bit 1 je a, bit 26 je z.
    const fn letters(text: &str) -> u32 {
        let (bytes, mut set, mut i) = (text.as_bytes(), 0, 0);
        // `const` funkcija još ne sme da ima petlju `for`
        while i < bytes.len() {
            // donjih pet bitova: isti su za veliko i malo slovo
            set |= 1 << (bytes[i] & 31);
            i += 1;
        }
        set
    }
    // maske računa prevodilac, iz samih redova tastature
    const TOP: u32 = letters("qwertyuiop");
    const HOME: u32 = letters("asdfghjkl");
    const BOTTOM: u32 = letters("zxcvbnm");

    words.retain(|word| {
        let set = letters(word);
        // van reda ne sme da ostane nijedno slovo reči
        [TOP, HOME, BOTTOM].iter().any(|row| set & !row == 0)
    });
    words
}
