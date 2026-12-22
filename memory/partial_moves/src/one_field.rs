struct Message {
    from: String,
    body: String,
    id: u32,
}

pub fn run(text: &str) -> String {
    let msg = Message {
        from: String::from("Iva"),
        body: String::from(text),
        id: 7,
    };
    // Odlazi samo jedno polje. Ostala dva su i dalje u strukturi.
    let body = msg.body;
    format!("{}: {body} ({})", msg.from, msg.id)
}
