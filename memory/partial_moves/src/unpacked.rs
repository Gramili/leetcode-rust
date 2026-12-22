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
    // Polje body dobija svoju promenljivu, broj id se prepiše.
    // Dve tačke ne diraju ostatak: from ostaje gde je bio.
    let Message { body, id, .. } = msg;
    // Sada odlazi i poslednje polje koje je imalo vlasnika u msg.
    let from = msg.from;
    format!("{from}: {body} ({id})")
}
