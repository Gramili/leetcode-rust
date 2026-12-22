//! Razdvajač van azbuke: između tekstova ide znak koji ne mogu da imaju.

/// Zadatak dozvoljava znakove do koda 255, pa je 256 sigurno slobodan.
const SEPARATOR: char = '\u{100}';

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn encode(&self, strs: Vec<String>) -> String {
        // join traži tekst, a ne znak, pa se od znaka pravi kratak String
        strs.join(&SEPARATOR.to_string())
    }

    pub fn decode(&self, s: String) -> Vec<String> {
        // dva razdvajača zaredom daju prazan tekst, baš kako i treba
        s.split(SEPARATOR).map(String::from).collect()
    }
}
