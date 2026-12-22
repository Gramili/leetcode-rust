struct Note<'a> {
    text: String,
    first: &'a str,
}

pub fn run(text: &str) -> String {
    let owner = String::from(text);
    let end = owner.find(' ').unwrap_or(owner.len());
    let first = &owner[..end];
    // Vlasnik ulazi u strukturu dok ga first još gleda.
    let mut note = Note { text: owner, first };
    note.text.push('!');
    format!("{} {}", note.first, note.text)
}
