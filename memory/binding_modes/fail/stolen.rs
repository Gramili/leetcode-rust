fn label(order: &Option<(String, u32)>) -> String {
    match *order {
        // Bez reči ref ovo ime traži vlasništvo nad tekstom.
        Some((name, count)) => format!("{name} x{count}"),
        None => String::from("prazno"),
    }
}

pub fn run(text: &str) -> String {
    let order = Some((String::from(text), 2));
    format!("{} {order:?}", label(&order))
}
