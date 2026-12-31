/// Delovi uslova. POGREŠNO: iza svakog dela nestane po jedan znak.
pub fn tokens(text: &str) -> Vec<String> {
    let mut chars = text.chars();
    let mut out = Vec::new();
    while let Some(c) = chars.next() {
        if c.is_whitespace() {
            continue;
        }
        let mut token = String::from(c);
        if c.is_ascii_alphanumeric() {
            // Slova i cifre do prvog znaka koji to nije.
            let rest = chars.by_ref();
            token.extend(rest.take_while(char::is_ascii_alphanumeric));
        } else if c == '<' || c == '>' {
            // Iza < i > može da stoji i znak jednakosti.
            token.extend(chars.by_ref().take_while(|&x| x == '='));
        }
        out.push(token);
    }
    out
}
