struct Message {
    from: String,
    body: String,
}

pub fn run(text: &str) -> String {
    let mut msg = Message {
        from: String::from("Iva"),
        body: String::from(text),
    };
    let size = || msg.body.len();
    // size još treba, a drugo polje se ipak menja.
    msg.from.make_ascii_uppercase();
    let n = size();
    format!("{} {n}", msg.from)
}
