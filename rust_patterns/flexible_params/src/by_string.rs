/// Oznake uz članak. Obe funkcije traže tačno `&String`.
#[derive(Default)]
pub struct Tags {
    pub list: Vec<String>,
}

// Clippy ovakav potpis inače prijavljuje kao `ptr_arg`.
#[allow(clippy::ptr_arg)]
impl Tags {
    /// Samo čita, a ipak bira u čemu tekst mora da stoji.
    pub fn has(&self, tag: &String) -> bool {
        self.list.iter().any(|t| t == tag)
    }

    /// Čuva tekst, a dobila je samo pogled, pa pravi svoj.
    pub fn add(&mut self, tag: &String) {
        self.list.push(tag.clone());
    }
}
