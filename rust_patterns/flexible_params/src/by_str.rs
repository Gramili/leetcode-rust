/// Oznake uz članak. Obe funkcije primaju pogled na bilo koji tekst.
#[derive(Default)]
pub struct Tags {
    pub list: Vec<String>,
}

impl Tags {
    /// Čitanju trebaju samo znakovi, a `&str` je baš to.
    pub fn has(&self, tag: &str) -> bool {
        self.list.iter().any(|t| t == tag)
    }

    /// Čuva tekst: kopija nastaje uvek, i kad je pozivaocu suvišan.
    pub fn add(&mut self, tag: &str) {
        self.list.push(tag.to_string());
    }
}
