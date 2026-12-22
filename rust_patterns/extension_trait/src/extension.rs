/// Metode za natpise, dodate tipu `str` iz standardne biblioteke.
pub trait LabelExt {
    /// Skuplja uzastopne razmake u jedan i skida ih sa krajeva.
    fn squeeze(&self) -> String;

    /// Najviše `limit` znakova; ako je nešto odsečeno, na kraju je `…`.
    fn shorten(&self, limit: usize) -> String;

    fn quote(&self) -> String;
}

// Tip je tuđ, ali je trait naš, pa pravilo siročeta ovo dozvoljava.
impl LabelExt for str {
    fn squeeze(&self) -> String {
        let words: Vec<&str> = self.split_whitespace().collect();
        words.join(" ")
    }

    fn shorten(&self, limit: usize) -> String {
        if self.chars().count() <= limit {
            return self.to_string();
        }
        // Jedno mesto ostaje za tri tačke.
        let room = limit.saturating_sub(1);
        let cut: String = self.chars().take(room).collect();
        format!("{}…", cut.trim_end())
    }

    fn quote(&self) -> String {
        format!("„{self}“")
    }
}

/// Natpis za etiketu.
pub fn label(text: &str, limit: usize) -> String {
    // Drugi i treći poziv dobijaju String, a on se vidi i kao str.
    text.squeeze().shorten(limit).quote()
}
