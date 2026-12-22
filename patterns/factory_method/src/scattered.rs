/// Cena jednog dela poruke, u dinarima.
pub fn price(kind: &str) -> u32 {
    match kind {
        "email" => 1,
        "sms" => 5,
        "viber" => 3,
        _ => 0,
    }
}

/// Na koliko delova se tekst deli. Pisano kad su postojali samo mejl i
/// SMS, pa „sve ostalo“ znači SMS, po 160 znakova.
pub fn parts(kind: &str, length: u32) -> u32 {
    match kind {
        "email" => 1,
        _ => length.div_ceil(160),
    }
}

/// Naziv kanala na računu.
pub fn label(kind: &str) -> &str {
    match kind {
        "email" => "Mejl",
        "sms" => "SMS",
        "viber" => "Viber",
        _ => "?",
    }
}

/// Iznos za slanje iste poruke svima.
pub fn send_all(kind: &str, length: u32, people: u32) -> u32 {
    people * parts(kind, length) * price(kind)
}

pub fn receipt(kind: &str, length: u32, people: u32) -> String {
    let total = send_all(kind, length, people);
    format!("{}: {} din", label(kind), total)
}
