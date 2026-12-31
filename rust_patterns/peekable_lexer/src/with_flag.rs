/// Delovi uslova, uz znak koji je pročitan a još nije obrađen.
pub fn tokens(text: &str) -> Vec<String> {
    let mut chars = text.chars();
    let mut out = Vec::new();
    let mut c = ' ';
    // true: znak u c još čeka, i ne sme da se čita nov preko njega.
    let mut waiting = false;
    loop {
        if !waiting {
            match chars.next() {
                Some(next) => c = next,
                None => return out,
            }
        }
        waiting = false;
        if c.is_whitespace() {
            continue;
        }
        let mut token = String::from(c);
        if c.is_ascii_alphanumeric() {
            for next in chars.by_ref() {
                if !next.is_ascii_alphanumeric() {
                    // Kraj reči: znak pripada sledećem delu.
                    (c, waiting) = (next, true);
                    break;
                }
                token.push(next);
            }
        } else if c == '<' || c == '>' {
            match chars.next() {
                Some('=') => token.push('='),
                // Nije znak jednakosti, pa i on mora da sačeka.
                Some(other) => (c, waiting) = (other, true),
                None => {}
            }
        }
        out.push(token);
    }
}
