//! Rekurzija bez pamćenja: odseci svaki mogući palindrom sa početka i
//! reši ostatak. Vreme do O(n · 2ⁿ), dodatna memorija O(n).

pub fn min_cut(s: String) -> i32 {
    fn is_palindrome(part: &[u8]) -> bool {
        part.iter().eq(part.iter().rev())
    }

    // Najmanji broj delova za tekst `rest`; prazan tekst nema nijedan.
    fn fewest_parts(rest: &[u8]) -> i32 {
        if rest.is_empty() {
            return 0;
        }
        let mut best = i32::MAX;
        for end in 1..=rest.len() {
            if is_palindrome(&rest[..end]) {
                // Isti ostatak se ovde rešava iznova svaki put.
                best = best.min(1 + fewest_parts(&rest[end..]));
            }
        }
        best
    }

    // Rezova je jedan manje nego delova.
    fewest_parts(s.as_bytes()) - 1
}
