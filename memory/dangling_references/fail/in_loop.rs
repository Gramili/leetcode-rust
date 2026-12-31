pub fn run(text: &str) -> String {
    let mut all: Vec<&str> = Vec::new();
    for word in text.split(' ') {
        let s = word.to_uppercase();
        all.push(&s);
    } // s nestaje na kraju svakog prolaza
    all.join("-")
}
