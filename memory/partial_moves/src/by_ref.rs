struct Message {
    from: String,
    body: String,
}

fn show(msg: Message) -> String {
    format!("{}: {}", msg.from, msg.body)
}

pub fn run(text: &str) -> String {
    let msg = Message {
        from: String::from("Iva"),
        body: String::from(text),
    };
    // Bez reči ref bi body bio premešten.
    let Message { ref body, .. } = msg;
    let len = body.len();
    // Isto to, kraće: znak & stoji uz celu strukturu.
    let Message { from, .. } = &msg;
    let first = from.len();
    // Ništa nije odneto, pa cela struktura sme da se preda.
    format!("{} ({first}+{len})", show(msg))
}
