/// Najduže ime. Vraća pogled na postojeći tekst, a ne nov tekst.
pub fn longest(names: &[String]) -> &str {
    let best = names.iter().max_by_key(|name| name.len());
    best.map_or("", |name| name)
}

/// Koliko imena počinje datim slovom.
pub fn starting(names: &[String], first: char) -> usize {
    names.iter().filter(|name| name.starts_with(first)).count()
}

/// Isti spisak se pozajmi dvaput; vlasnik je sve vreme pozivalac.
pub fn report(names: &[String], first: char) -> String {
    let top = longest(names);
    let count = starting(names, first);
    format!("ukupno {}, najduže {top}, na {first}: {count}", names.len())
}
