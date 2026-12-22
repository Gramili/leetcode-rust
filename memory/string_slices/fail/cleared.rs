pub fn run(text: &str) -> usize {
    let mut s = String::from(text);
    let word = &s[..];
    // Dužina teksta postaje 0, a isečak pamti staru.
    s.clear();
    word.len()
}
