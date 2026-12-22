// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_role": "/// Oznake uz članak. Potpis prati ono što funkcija radi sa tekstom.\n#[derive(Default)]\npub struct Tags {\n    pub list: Vec<String>,\n}\n\nimpl Tags {\n    /// Čita: dovoljan je pogled.\n    pub fn has(&self, tag: &str) -> bool {\n        self.list.iter().any(|t| t == tag)\n    }\n\n    /// Čuva: traži vlasništvo, a pozivalac bira šta će dati.\n    pub fn add(&mut self, tag: impl Into<String>) {\n        // Od `String` ovo je premeštanje, a od `&str` nov tekst.\n        self.list.push(tag.into());\n    }\n}\n",
  "by_str": "/// Oznake uz članak. Obe funkcije primaju pogled na bilo koji tekst.\n#[derive(Default)]\npub struct Tags {\n    pub list: Vec<String>,\n}\n\nimpl Tags {\n    /// Čitanju trebaju samo znakovi, a `&str` je baš to.\n    pub fn has(&self, tag: &str) -> bool {\n        self.list.iter().any(|t| t == tag)\n    }\n\n    /// Čuva tekst: kopija nastaje uvek, i kad je pozivaocu suvišan.\n    pub fn add(&mut self, tag: &str) {\n        self.list.push(tag.to_string());\n    }\n}\n",
  "by_string": "/// Oznake uz članak. Obe funkcije traže tačno `&String`.\n#[derive(Default)]\npub struct Tags {\n    pub list: Vec<String>,\n}\n\n// Clippy ovakav potpis inače prijavljuje kao `ptr_arg`.\n#[allow(clippy::ptr_arg)]\nimpl Tags {\n    /// Samo čita, a ipak bira u čemu tekst mora da stoji.\n    pub fn has(&self, tag: &String) -> bool {\n        self.list.iter().any(|t| t == tag)\n    }\n\n    /// Čuva tekst, a dobila je samo pogled, pa pravi svoj.\n    pub fn add(&mut self, tag: &String) {\n        self.list.push(tag.clone());\n    }\n}\n"
 },
 "bench": {},
 "concepts": []
};
