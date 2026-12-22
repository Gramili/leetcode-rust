pub fn run(words: &[&str]) -> String {
    let v: Vec<String> = words.iter().map(|w| w.to_string()).collect();
    // Kopira se niz, i još svaki tekst u njemu.
    let copy = v.clone();
    drop(v);
    copy.join("+")
}
