//! Binarna pretraga dužine: za datu dužinu se proveri da li neki deo prolazi.
//! Vreme O(n log n), dodatna memorija O(k).

pub fn min_window(s: String, t: String) -> String {
    /// Početak prvog dela dužine `len` koji ima sva slova, ako postoji.
    fn first_fit(text: &[u8], t: &[u8], len: usize) -> Option<usize> {
        // Pozitivan broj: toliko slova nedostaje. Negativan: toliko je viška.
        let mut balance = [0; 128];
        for &c in t {
            balance[usize::from(c)] += 1;
        }
        let mut missing = t.len();

        for (end, &c) in text.iter().enumerate() {
            // Zdesna ulazi novo slovo.
            let count = &mut balance[usize::from(c)];
            if *count > 0 {
                missing -= 1;
            }
            *count -= 1;

            // Kad prozor pređe zadatu dužinu, sleva izlazi jedno slovo.
            if end >= len {
                let count = &mut balance[usize::from(text[end - len])];
                *count += 1;
                // Ako ga sada opet nedostaje, prozor više nije potpun.
                if *count > 0 {
                    missing += 1;
                }
            }

            if missing == 0 {
                return Some((end + 1).saturating_sub(len));
            }
        }
        None
    }

    let (text, letters) = (s.as_bytes(), t.as_bytes());

    // Ceo tekst je najduži deo. Ako ni on ne prolazi, ne prolazi nijedan.
    let Some(mut start) = first_fit(text, letters, text.len()) else {
        return String::new();
    };

    // Dužina `high` sigurno prolazi, a sve kraće od `low` sigurno ne.
    let (mut low, mut high) = (letters.len(), text.len());
    while low < high {
        let middle = (low + high) / 2;
        match first_fit(text, letters, middle) {
            // Prolazi: odgovor je ova dužina ili neka kraća.
            Some(at) => (start, high) = (at, middle),
            // Ne prolazi: onda ne prolazi ni nijedna kraća.
            None => low = middle + 1,
        }
    }

    s[start..start + high].to_string()
}
