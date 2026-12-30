//! Za svako završno slovo se pamti samo najduži deo; zbir je odgovor.

/// Koliko različitih delova reči s ide azbukom, a posle z ponovo od a.
pub fn find_substring_in_wrapround_string(s: String) -> i32 {
    // longest[x]: najduži ispravan deo koji se završava slovom x
    let mut longest = [0; 26];
    // koliko je dug ispravan deo koji se završava baš ovde
    let mut length = 0;
    // slovo koje bi produžilo deo; pre početka to nije nijedno
    let mut wanted = 26;
    for letter in s.bytes() {
        let x = usize::from(letter - b'a');
        // svako drugo slovo počinje nov deo, od samog sebe
        length = if x == wanted { length + 1 } else { 1 };
        // najduži na slovu x u sebi nosi sve kraće koji se tu završavaju
        if length > longest[x] {
            longest[x] = length;
        }
        // posle z dolazi a
        wanted = if x == 25 { 0 } else { x + 1 };
    }
    longest.iter().sum()
}
