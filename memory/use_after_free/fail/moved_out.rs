pub fn run(text: &str) -> String {
    let note = String::from("sastanak");
    let view = note.as_str();
    drop(note);
    let pass = String::from(text);
    format!("{view} {}", pass.len())
}
