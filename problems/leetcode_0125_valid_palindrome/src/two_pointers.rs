//! Dva pokazivača po originalnom tekstu, bez ikakve kopije.
//! Vreme O(n), dodatna memorija O(1).

pub fn is_palindrome(s: String) -> bool {
    let bytes = s.as_bytes();
    // left gleda sleva, right zdesna. Kad se sretnu, sve je upareno.
    let (mut left, mut right) = (0, bytes.len().saturating_sub(1));
    while left < right {
        if !bytes[left].is_ascii_alphanumeric() {
            // Znak koji se ne računa: pomera se samo jedna strana.
            left += 1;
        } else if !bytes[right].is_ascii_alphanumeric() {
            right -= 1;
        } else if !bytes[left].eq_ignore_ascii_case(&bytes[right]) {
            // Prvi par koji se razlikuje i bez obzira na veličinu slova.
            return false;
        } else {
            // Par se slaže, pa se obe strane pomeraju ka sredini.
            (left, right) = (left + 1, right - 1);
        }
    }
    true
}
