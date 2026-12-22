// Rezultat može da gleda u x ili u y, pa oba nose istu oznaku.
fn longer<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

pub fn run(text: &str) -> String {
    let a = String::from(text);
    let b = String::from("jutro");
    let best = longer(&a, &b);
    format!("{best}!")
}
