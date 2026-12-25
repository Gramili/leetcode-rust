pub fn run(text: &str) -> String {
    let s = String::from(text);
    // Prvi bajt ili prvo slovo? Ne piše.
    let first = s[0];
    format!("{first}")
}
