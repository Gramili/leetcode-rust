// Struktura sa pogledom mora da kaže koliko on važi.
struct Parser<'a> {
    text: &'a str,
}

impl<'a> Parser<'a> {
    /// Skine prvu reč sa početka. Reč je deo teksta, a ne parsera.
    fn word(&mut self) -> &'a str {
        let parts = self.text.split_once(' ');
        let (word, rest) = parts.unwrap_or((self.text, ""));
        self.text = rest;
        word
    }
}

pub fn run(text: &str) -> String {
    let s = String::from(text);
    let mut parser = Parser { text: &s };
    let first = parser.word();
    let second = parser.word();
    format!("{first}|{second}")
}
