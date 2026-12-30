//! Gruba sila: za svako slovo se u celom tekstu traži još jedno isto.

/// Vraća prvo mesto čije se slovo ne javlja nigde drugde.
pub fn first_uniq_char(s: String) -> i32 {
    let s = s.as_bytes();
    for (i, letter) in s.iter().enumerate() {
        // `any` staje čim nađe ponavljanje
        let repeated = s
            .iter()
            .enumerate()
            .any(|(j, other)| j != i && other == letter);
        if !repeated {
            // ide se sleva, pa je prvo nađeno i najranije
            return i as i32;
        }
    }
    -1
}
