//! Uređivanje tekstova: brojevi se zapišu kao tekst, pa se tekstovi urede.

/// Poređenje tekstova je baš redosled koji se traži.
pub fn lexical_order(n: i32) -> Vec<i32> {
    let mut texts: Vec<String> = (1..=n).map(|x| x.to_string()).collect();
    // dva jednaka teksta ne postoje, pa stabilno uređivanje ne treba
    texts.sort_unstable();
    // nazad u brojeve; tekst je nastao od broja, pa greške ne može biti
    texts.iter().map(|text| text.parse().unwrap()).collect()
}
