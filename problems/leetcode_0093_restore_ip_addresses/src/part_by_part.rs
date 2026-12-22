//! Deo po deo: čuvaj sve započete adrese i svima dodaj sledeći deo.
//! Vreme O(1), dodatna memorija O(1): započetih je uvek najviše 19.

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

    // Započeta adresa i cifre koje joj još nisu podeljene.
    let mut started = vec![(String::new(), s.as_str())];
    // missing je broj delova koji dolaze posle onog koji se sada dodaje.
    for missing in (0..4).rev() {
        let mut longer = Vec::new();
        for (address, rest) in &started {
            for length in 1..=rest.len().min(3) {
                let (part, after) = rest.split_at(length);
                // Duži deo sa istim početkom takođe ne može da valja.
                if !valid(part) {
                    break;
                }
                // Ostatak mora da stane u preostale delove. Kad ih nema
                // više, ovaj uslov traži da cifara ne ostane nimalo.
                if (missing..=3 * missing).contains(&after.len()) {
                    let dot = if missing == 3 { "" } else { "." };
                    longer.push((format!("{address}{dot}{part}"), after));
                }
            }
        }
        // Kraće adrese više ne trebaju.
        started = longer;
    }
    started.into_iter().map(|(address, _)| address).collect()
}
