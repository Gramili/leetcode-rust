use std::sync::mpsc;

pub fn run(text: &str) -> String {
    let (tx, rx) = mpsc::channel();
    let s = String::from(text);
    let before = s.as_ptr();
    // Primalac odlazi pre nego što je išta poslato.
    drop(rx);
    // Greška u sebi nosi vrednost koja nije poslata.
    let back = tx.send(s).unwrap_err().0;
    format!("{back} {}", back.as_ptr() == before)
}
