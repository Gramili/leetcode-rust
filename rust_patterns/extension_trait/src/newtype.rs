/// Sopstveni tip oko teksta. Na svom tipu metode smeju da se pišu.
pub struct Label(String);

impl Label {
    pub fn new(text: &str) -> Label {
        Label(text.to_string())
    }

    /// Skuplja uzastopne razmake u jedan i skida ih sa krajeva.
    pub fn squeeze(self) -> Label {
        let words: Vec<&str> = self.0.split_whitespace().collect();
        Label(words.join(" "))
    }

    /// Najviše `limit` znakova; ako je nešto odsečeno, na kraju je `…`.
    pub fn shorten(self, limit: usize) -> Label {
        if self.0.chars().count() <= limit {
            return self;
        }
        // Jedno mesto ostaje za tri tačke.
        let room = limit.saturating_sub(1);
        let cut: String = self.0.chars().take(room).collect();
        Label(format!("{}…", cut.trim_end()))
    }

    pub fn quote(self) -> Label {
        Label(format!("„{}“", self.0))
    }

    /// Ostatak programa traži običan tekst, pa omot mora da se skine.
    pub fn into_string(self) -> String {
        self.0
    }
}

/// Natpis za etiketu.
pub fn label(text: &str, limit: usize) -> String {
    Label::new(text)
        .squeeze()
        .shorten(limit)
        .quote()
        .into_string()
}
