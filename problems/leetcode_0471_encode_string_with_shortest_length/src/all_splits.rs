//! Rekurzija po podelama: probaj svaki rez i svako ponavljanje, iznova.
//! Vreme O(3ⁿ), memorija O(n²) za tekstove otvorenih poziva.

pub fn encode(s: String) -> String {
    /// Najkraći zapis teksta `s`, bez pamćenja ranijih odgovora.
    fn shortest(s: &str) -> String {
        let n = s.len();
        // Tekst bez ikakvog skraćivanja je uvek dozvoljen zapis.
        let mut best = s.to_string();
        for cut in 1..n {
            // Oba dela se rešavaju ispočetka, i to pri svakom pozivu.
            let joined = shortest(&s[..cut]) + &shortest(&s[cut..]);
            if joined.len() < best.len() {
                best = joined;
            }
        }
        for unit in 1..=n / 2 {
            // Ceo tekst je ponovljena jedinica: pomeren za njenu dužinu,
            // poklapa se sam sa sobom, i ona deli dužinu teksta.
            if n.is_multiple_of(unit) && s[unit..] == s[..n - unit] {
                // U zagradu ide najkraći zapis jedinice, ne ona sama.
                let inner = shortest(&s[..unit]);
                let packed = format!("{}[{inner}]", n / unit);
                if packed.len() < best.len() {
                    best = packed;
                }
            }
        }
        best
    }

    shortest(&s)
}
