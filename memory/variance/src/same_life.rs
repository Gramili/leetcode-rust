// Ista funkcija kao u programu sa greškom.
fn replace<'a>(kept: &mut &'a str, word: &'a str) {
    *kept = word;
}

pub fn run(text: &str) -> String {
    // Tip nije zadat, pa vek pogleda bira prevodilac.
    let mut label = "nema";
    let s = text.to_uppercase();
    replace(&mut label, &s);
    format!("{label}!")
}
