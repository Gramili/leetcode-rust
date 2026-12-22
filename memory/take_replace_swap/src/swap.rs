use std::mem;

fn turn(front: &mut String, back: &mut String) {
    mem::swap(front, back);
    // Stari tekst se briše, a njegovo mesto na heap-u ostaje.
    back.clear();
}

pub fn run(text: &str) -> String {
    let mut front = String::from("Iva");
    let mut back = String::from(text);
    turn(&mut front, &mut back);
    // Ima mesta za tri bajta, pa se ne traži novo.
    back.push_str("ok");
    format!("{front}|{back}")
}
