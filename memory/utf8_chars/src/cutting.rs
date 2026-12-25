pub fn run(text: &str) -> String {
    let s = String::from(text);
    // Traži se prvo slovo, a piše se prvi bajt.
    let first = &s[..1];
    format!("{first}.")
}
