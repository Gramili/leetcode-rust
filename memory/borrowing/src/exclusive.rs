fn add(words: &mut String) {
    words.push('!');
}

pub fn run(text: &str) -> String {
    // Mesto za još jedan znak, da se tekst ne bi selio.
    let mut s = String::with_capacity(text.len() + 1);
    s.push_str(text);
    add(&mut s);
    s
}
