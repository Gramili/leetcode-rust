//! Knut-Moris-Prat: najduži početak koji je i kraj daje najmanji period.
//! Vreme O(n), dodatna memorija O(n).

pub fn repeated_substring_pattern(s: String) -> bool {
    let text = s.as_bytes();
    let n = text.len();

    // border[i]: dužina najdužeg početka koji je i kraj dela text[..=i],
    // a da to nije ceo taj deo.
    let mut border = Vec::with_capacity(n);
    border.push(0);
    let mut len = 0;
    for &letter in &text[1..] {
        // Dok slovo ne produžava početak dužine len, probaj sledeći kraći.
        while letter != text[len] && len > 0 {
            len = border[len - 1];
        }
        if letter == text[len] {
            len += 1;
        }
        border.push(len);
    }

    // len je sada granica celog teksta, a n - len njegov najmanji period.
    // Bez uslova len > 0 bi svaki tekst bio „ponovljen“ jednom.
    len > 0 && n.is_multiple_of(n - len)
}
