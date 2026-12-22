/// Najduže ime. Uzima ceo spisak u vlasništvo, iako ga samo čita.
pub fn longest(names: Vec<String>) -> String {
    let best = names.into_iter().max_by_key(|name| name.len());
    best.unwrap_or_default()
}

/// Koliko imena počinje datim slovom. I ovde se spisak samo čita.
pub fn starting(names: Vec<String>, first: char) -> usize {
    names.iter().filter(|name| name.starts_with(first)).count()
}

/// Izveštaj zove obe, pa mu spisak treba više puta.
pub fn report(names: Vec<String>, first: char) -> String {
    // Bez kopije bi spisak ovde otišao i ne bi ga više bilo.
    let top = longest(names.clone());
    let count = starting(names.clone(), first);
    format!("ukupno {}, najduže {top}, na {first}: {count}", names.len())
}
