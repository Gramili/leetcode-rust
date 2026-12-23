pub fn run(text: &str) -> String {
    let s = String::from(text);
    // Telo vraća samu vrednost, a ne pogled na nju.
    let give = move || s;
    let given = give();
    let n = given.len();
    format!("{given} {n}")
}
