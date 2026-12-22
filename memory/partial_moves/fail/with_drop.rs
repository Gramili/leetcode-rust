struct Message {
    from: String,
    body: String,
}

impl Drop for Message {
    fn drop(&mut self) {
        // Ovde self mora da bude cela struktura, sa oba polja.
        println!("{}: {}", self.from, self.body);
    }
}

pub fn run(text: &str) -> String {
    let msg = Message {
        from: String::from("Iva"),
        body: String::from(text),
    };
    let body = msg.body;
    format!("{body}!")
}
