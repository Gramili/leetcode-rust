pub fn run(text: &str) -> String {
    let order: Option<(String, u32)> = Some((String::from(text), 2));
    // Isti obrazac, a oba imena su sada pogledi.
    let size = match &order {
        Some((name, count)) => name.len() + *count as usize,
        None => 0,
    };
    // Ništa nije odneto, pa cela vrednost i dalje važi.
    format!("{size} {order:?}")
}
