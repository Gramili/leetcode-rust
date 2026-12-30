//! Svaki deo koji ide azbučnim krugom se ubaci u skup, pa se skup prebroji.
use std::collections::HashSet;

/// Koliko različitih delova reči s ide azbukom, a posle z ponovo od a.
pub fn find_substring_in_wrapround_string(s: String) -> i32 {
    let bytes = s.as_bytes();
    let mut found = HashSet::new();
    for start in 0..bytes.len() {
        let mut end = start + 1;
        // jedno slovo je uvek ispravan deo
        found.insert(&bytes[start..end]);
        // čim jedan par ne valja, ne valja ni ijedan duži deo odavde
        while end < bytes.len() && follows(bytes[end - 1], bytes[end]) {
            end += 1;
            found.insert(&bytes[start..end]);
        }
    }

    /// Da li je b slovo odmah iza a, u krug.
    fn follows(a: u8, b: u8) -> bool {
        a + 1 == b || (a, b) == (b'z', b'a')
    }

    found.len() as i32
}
