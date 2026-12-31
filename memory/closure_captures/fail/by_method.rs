struct Message {
    from: String,
    body: String,
}

impl Message {
    fn size(&self) -> usize {
        self.body.len()
    }
}

pub fn run(text: &str) -> String {
    let msg = Message {
        from: String::from("Iva"),
        body: String::from(text),
    };
    // Ista dužina, ali preko metode.
    let size = move || msg.size();
    let from = msg.from;
    format!("{from} {}", size())
}
