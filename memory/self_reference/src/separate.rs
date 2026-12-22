struct Words<'a> {
    first: &'a str,
    rest: &'a str,
}

fn split(text: &str) -> Words<'_> {
    let end = text.find(' ').unwrap_or(text.len());
    Words {
        first: &text[..end],
        rest: &text[end..],
    }
}

pub fn run(text: &str) -> String {
    // Vlasnik je posebna promenljiva, izvan strukture.
    let owner = String::from(text);
    let words = split(&owner);
    // Sele se samo dva pogleda. Vlasnik se ne pomera.
    let moved = words;
    format!("{}|{}", moved.first, moved.rest.trim())
}
