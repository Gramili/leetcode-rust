fn count(words: &String) -> usize {
    words.len()
}

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let first = &s;
    // Drugi pogled na istu vrednost, u isto vreme.
    let n = count(&s);
    format!("{first} {n}")
}
