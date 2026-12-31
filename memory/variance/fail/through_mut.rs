// Kroz kept se upisuje, pa 'a mora da bude baš vek iz label.
fn replace<'a>(kept: &mut &'a str, word: &'a str) {
    *kept = word;
}

pub fn run(text: &str) -> String {
    let mut label: &'static str = "nema";
    {
        let s = text.to_uppercase();
        replace(&mut label, &s);
    } // s nestaje ovde
    format!("{label}!")
}
