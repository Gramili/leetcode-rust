//! Vraćanje unazad: biraj deo po deo, odustani čim ostatak ne staje.
//! Vreme O(1), dodatna memorija O(1): četiri dela od najviše tri cifre.

pub fn restore_ip_addresses(s: String) -> Vec<String> {
    /// Ceo broj od 0 do 255, bez suvišne nule na početku.
    fn valid(part: &str) -> bool {
        match part.len() {
            1 => true,
            2 => !part.starts_with('0'),
            // Tekstovi iste dužine se porede znak po znak, a kod cifara je
            // to isti redosled kao kod brojeva.
            _ => !part.starts_with('0') && part <= "255",
        }
    }

    /// `parts` su izabrani delovi, a `rest` cifre koje još nisu podeljene.
    fn place<'a>(
        rest: &'a str,
        // Delovi su isečci ulaza, pa se ništa ne kopira.
        parts: &mut Vec<&'a str>,
        found: &mut Vec<String>,
    ) {
        // Svaki od preostalih delova uzima jednu do tri cifre. Ako ih je
        // ostalo premalo ili previše, dalje nema šta da se traži.
        let missing = 4 - parts.len();
        if rest.len() < missing || rest.len() > 3 * missing {
            return;
        }
        // Za nula delova je provera iznad tražila i nula cifara.
        if missing == 0 {
            found.push(parts.join("."));
            return;
        }
        for length in 1..=rest.len().min(3) {
            let (part, after) = rest.split_at(length);
            // Duži deo sa istim početkom takođe ne može da bude ispravan.
            if !valid(part) {
                break;
            }
            parts.push(part);
            place(after, parts, found);
            // Izbor se poništava, da bi se probala sledeća dužina.
            parts.pop();
        }
    }

    let mut found = Vec::new();
    place(&s, &mut Vec::with_capacity(4), &mut found);
    found
}
