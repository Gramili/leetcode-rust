use std::mem;

pub fn run(text: &str) -> String {
    let mut pair = [String::from("Iva"), String::from(text)];
    mem::swap(&mut pair[0], &mut pair[1]);
    format!("{}|{}", pair[0], pair[1])
}
