/// Oznake uz članak. Potpis prati ono što funkcija radi sa tekstom.
#[derive(Default)]
pub struct Tags {
    pub list: Vec<String>,
}

impl Tags {
    /// Čita: dovoljan je pogled.
    pub fn has(&self, tag: &str) -> bool {
        self.list.iter().any(|t| t == tag)
    }

    /// Čuva: traži vlasništvo, a pozivalac bira šta će dati.
    pub fn add(&mut self, tag: impl Into<String>) {
        // Od `String` ovo je premeštanje, a od `&str` nov tekst.
        self.list.push(tag.into());
    }
}
