//! Gruba sila: probaj svaku reč na početku ostatka, pa nastavi iza nje.
//! Vreme O(mⁿ) u najgorem slučaju, memorija O(n) za otvorene pozive.

pub fn word_break(s: String, word_dict: Vec<String>) -> bool {
    /// Može li ovaj ostatak teksta da se rastavi na reči iz rečnika?
    fn fits(rest: &str, words: &[String]) -> bool {
        // Ništa nije ostalo: sve do sada je rastavljeno.
        if rest.is_empty() {
            return true;
        }
        // Prva reč ostatka je neka od reči iz rečnika. Za svaku koja
        // odgovara, pitanje se ponavlja za tekst iza nje.
        words.iter().any(|word| {
            let tail = rest.strip_prefix(word.as_str());
            tail.is_some_and(|tail| fits(tail, words))
        })
    }

    fits(&s, &word_dict)
}
