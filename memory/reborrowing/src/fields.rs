struct Message {
    from: String,
    body: String,
}

pub fn run(text: &str) -> String {
    let mut msg = Message {
        from: String::from("Iva"),
        body: String::from(text),
    };
    let m = &mut msg;
    // Dva dela iste pozajmice, svaki za svoje polje.
    let from = &mut m.from;
    let body = &mut m.body;
    body.make_ascii_uppercase();
    from.make_ascii_uppercase();
    // Oba dela su vraćena, pa m opet pokriva celu strukturu.
    m.from.truncate(1);
    format!("{}: {}", msg.from, msg.body)
}
