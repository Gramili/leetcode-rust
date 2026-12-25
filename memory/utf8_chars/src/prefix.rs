/// Prva dva znaka, ma koliko bajtova zauzimali.
pub fn run(text: &str) -> String {
    let s = String::from(text);
    let mut end = 0;
    for c in s.chars().take(2) {
        // Koliko bajtova ovaj znak zauzima u tekstu.
        end += c.len_utf8();
    }
    // Zbir celih znakova je uvek granica znaka.
    let head = &s[..end];
    String::from(head)
}
