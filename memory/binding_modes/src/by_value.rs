pub fn run(text: &str) -> String {
    let order: Option<(String, u32)> = Some((String::from(text), 2));
    // Bez znaka & obrazac uzima ono što nađe.
    match order {
        Some((name, count)) => format!("{name} x{count}"),
        None => String::from("prazno"),
    }
}
