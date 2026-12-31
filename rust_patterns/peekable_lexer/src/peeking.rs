/// Delovi uslova: reči i brojevi, < <= > >=, i ostali znaci po jedan.
pub fn tokens(text: &str) -> Vec<String> {
    let mut chars = text.chars().peekable();
    let mut out = Vec::new();
    while let Some(c) = chars.next() {
        if c.is_whitespace() {
            continue;
        }
        let mut token = String::from(c);
        if c.is_ascii_alphanumeric() {
            // Uzmi samo ako odgovara; prvi koji ne odgovara ostaje.
            while let Some(x) = chars.next_if(char::is_ascii_alphanumeric) {
                token.push(x);
            }
        } else if c == '<' || c == '>' {
            // Option se dodaje kao nula ili jedan znak.
            token.extend(chars.next_if_eq(&'='));
        }
        out.push(token);
    }
    out
}
