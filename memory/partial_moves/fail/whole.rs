struct Message {
    from: String,
    body: String,
}

fn show(msg: &Message) -> String {
    format!("{}: {}", msg.from, msg.body)
}

pub fn run(text: &str) -> String {
    let msg = Message {
        from: String::from("Iva"),
        body: String::from(text),
    };
    // Polje je predato, i njegova slova su puštena.
    drop(msg.body);
    show(&msg)
}
