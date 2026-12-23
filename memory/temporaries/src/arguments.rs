fn total(a: &str, b: &str) -> usize {
    a.len() + b.len()
}

pub fn run(text: &str) -> String {
    // Dva teksta postoje samo da bi funkcija imala šta da pogleda.
    let n = total(&String::from(text), &String::from("Ana"));
    format!("{text} {n}")
}
