/// Skuplja uzastopne razmake u jedan i skida ih sa krajeva.
pub fn squeeze(text: &str) -> String {
    let words: Vec<&str> = text.split_whitespace().collect();
    words.join(" ")
}

/// Najviše `limit` znakova; ako je nešto odsečeno, na kraju je `…`.
pub fn shorten(text: &str, limit: usize) -> String {
    // Broje se znakovi, a ne bajtovi: „ž“ je jedan znak, a dva bajta.
    if text.chars().count() <= limit {
        return text.to_string();
    }
    // Jedno mesto ostaje za tri tačke.
    let room = limit.saturating_sub(1);
    let cut: String = text.chars().take(room).collect();
    format!("{}…", cut.trim_end())
}

pub fn quote(text: &str) -> String {
    format!("„{text}“")
}

/// Natpis za etiketu.
pub fn label(text: &str, limit: usize) -> String {
    // Izvršava se iznutra ka spolja, a čita se sleva nadesno.
    quote(&shorten(&squeeze(text), limit))
}
