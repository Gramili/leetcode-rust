//! Samo prosti delioci: dovoljno je probati dužine n / p.
//! Vreme O(n · ω(n)), ω(n) je broj prostih delilaca; memorija O(1).

pub fn repeated_substring_pattern(s: String) -> bool {
    let text = s.as_bytes();
    let n = text.len();

    // Tekst pomeren za len mesta se poklapa sam sa sobom.
    let repeats = |len: usize| text[len..] == text[..n - len];

    // Deo ponovljen 6 puta je i duži deo ponovljen 2 puta, i još duži
    // ponovljen 3 puta. Zato se probaju samo prosti brojevi delova.
    let (mut rest, mut p) = (n, 2);
    while p * p <= rest {
        if rest.is_multiple_of(p) {
            if repeats(n / p) {
                return true;
            }
            // Isti činilac više puta ne donosi novu dužinu.
            while rest.is_multiple_of(p) {
                rest /= p;
            }
        }
        p += 1;
    }
    // Ono što ostane veće od 1 je najveći prost činilac.
    rest > 1 && repeats(n / rest)
}
