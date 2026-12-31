struct Message {
    from: String,
    body: String,
}

impl Drop for Message {
    fn drop(&mut self) {
        println!("kraj: {} {}", self.from, self.body);
    }
}

pub fn run(text: &str) -> String {
    let msg = Message {
        from: String::from("Iva"),
        body: String::from(text),
    };
    // Pominje se samo body, a odlazi cela struktura.
    let size = move || msg.body.len();
    let first = msg.from.len();
    format!("{first} {}", size())
}
