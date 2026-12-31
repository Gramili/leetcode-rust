struct Message {
    from: String,
    body: String,
}

pub fn run(text: &str) -> String {
    let msg = Message {
        from: String::from("Iva"),
        body: String::from(text),
    };
    // Reč move preuzima, ali samo ono što telo pominje.
    let size = move || msg.body.len();
    let from = msg.from;
    format!("{from} {}", size())
}
