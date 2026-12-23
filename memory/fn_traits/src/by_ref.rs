pub fn run(text: &str) -> String {
    let s = String::from(text);
    // Između crta je parametar, iza njih telo. Telo samo čita s.
    let add = move |n: usize| s.len() + n;
    let a = add(1);
    let b = add(10);
    format!("{a} {b}")
}
