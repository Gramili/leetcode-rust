use std::panic::catch_unwind;

fn check(word: &str) -> u32 {
    let clean = String::from(word.trim());
    // Slova nisu broj, pa se izlazi panikom.
    let Ok(n) = clean.parse() else {
        panic!("nije broj")
    };
    n
}

fn load(text: &str) -> u32 {
    let first = String::from(text);
    let second = String::from("kg");
    let n = check(&first);
    // Dovde se posle panike ne stiže.
    n + second.len() as u32
}

pub fn run(text: &str) -> String {
    let title = String::from("ulaz");
    let result = catch_unwind(|| load(text));
    // Okvira od load više nema, a run ide dalje.
    match result {
        Ok(n) => format!("{title}: {n}"),
        Err(_) => format!("{title}: greška"),
    }
}
