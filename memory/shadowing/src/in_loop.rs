pub fn run(text: &str) -> String {
    let count = 0;
    let mut out = String::with_capacity(16);
    for letter in text.trim().chars() {
        // Trebalo je da broji slova: 1, 2, 3...
        let count = count + 1;
        out.push(char::from(b'0' + count));
        out.push(letter);
    }
    format!("{out} {count}")
}
