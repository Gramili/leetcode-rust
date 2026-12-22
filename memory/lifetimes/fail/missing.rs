// Dva ulaza, a nigde ne piše od kog zavisi rezultat.
fn longer(x: &str, y: &str) -> &str {
    if x.len() >= y.len() { x } else { y }
}

pub fn run(text: &str) -> String {
    let a = String::from(text);
    let b = String::from("jutro");
    let best = longer(&a, &b);
    format!("{best}!")
}
