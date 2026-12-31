/// Jedan red za tablu, od najviše `max` znakova.
pub fn cut(text: &str, max: usize) -> String {
    // Ceo znak po znak, pa rez ne može da padne u sredinu.
    text.chars().take(max).collect()
}

pub fn rows(names: &[&str], max: usize) -> Vec<String> {
    names.iter().map(|name| cut(name, max)).collect()
}
