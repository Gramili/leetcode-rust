// Kroz kept se samo čita, pa 'a sme da bude kraće.
fn longer<'a>(kept: &&'a str, word: &'a str) -> &'a str {
    if word.len() > kept.len() { word } else { kept }
}

pub fn run(text: &str) -> String {
    let label: &'static str = "nema";
    let s = text.to_uppercase();
    let best = longer(&label, &s);
    format!("{best}, {label}")
}
