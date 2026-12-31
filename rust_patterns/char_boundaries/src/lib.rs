//! Char boundaries instead of byte indices: imena stajališta se skraćuju
//! na red table koji prima određen broj bajtova. Rez po broju bajtova,
//! po broju znakova, i na poslednjoj granici znaka.

pub mod boundary;
pub mod by_byte;
pub mod by_count;

#[cfg(test)]
mod tests {
    use super::{boundary, by_byte, by_count};
    use std::panic::catch_unwind;

    const NAMES: [&str; 4] = ["Kraljevo", "Vrnjačka Banja", "Užice", "Čačak"];

    fn message(run: impl FnOnce() + std::panic::UnwindSafe) -> String {
        let error = catch_unwind(run).unwrap_err();
        match error.downcast_ref::<String>() {
            Some(text) => text.clone(),
            None => error.downcast_ref::<&str>().unwrap().to_string(),
        }
    }

    #[test]
    fn page_example() {
        // Drugo ime obori ceo spisak, i prvo koje je bilo gotovo.
        let text = message(|| {
            by_byte::rows(&NAMES, 6);
        });
        assert_eq!(
            text,
            "byte index 6 is not a char boundary; \
             it is inside 'č' (bytes 5..7) of `Vrnjačka Banja`"
        );
        // Po šest znakova, a bajtova 6, 7, 6 i 7.
        let rows = by_count::rows(&NAMES, 6);
        assert_eq!(rows, ["Kralje", "Vrnjač", "Užice", "Čačak"]);
        let bytes: Vec<usize> = rows.iter().map(|r| r.len()).collect();
        assert_eq!(bytes, [6, 7, 6, 7]);
        // Poslednja granica pre šestog bajta.
        let rows = boundary::rows(&NAMES, 6);
        assert_eq!(rows, ["Kralje", "Vrnja", "Užice", "Čača"]);
    }

    /// Ručna petlja unazad i `char_indices` daju isti rez, za svaki broj.
    #[test]
    fn three_ways_to_the_same_boundary() {
        fn back(text: &str, max: usize) -> &str {
            let mut end = max.min(text.len());
            while !text.is_char_boundary(end) {
                end -= 1;
            }
            &text[..end]
        }
        fn forward(text: &str, max: usize) -> &str {
            let ends = text.char_indices().map(|(at, c)| at + c.len_utf8());
            let end = ends.take_while(|&end| end <= max).last().unwrap_or(0);
            &text[..end]
        }
        for text in NAMES.into_iter().chain(["", "€uro", "🚌 linija", "ђ"]) {
            for max in 0..text.len() + 3 {
                let cut = boundary::cut(text, max);
                assert_eq!(cut, back(text, max));
                assert_eq!(cut, forward(text, max));
                // Ne prelazi, i ne ostavlja mesta ni za još jedan znak.
                assert!(cut.len() <= max && text.starts_with(cut));
                if let Some(next) = text[cut.len()..].chars().next() {
                    assert!(cut.len() + next.len_utf8() > max);
                }
            }
        }
    }

    /// Za čist ASCII sva tri rade isto, pa proba ništa ne otkrije.
    #[test]
    fn ascii_hides_the_difference() {
        for max in 0..12 {
            for text in ["Nis", "Kraljevo", "Novi Sad"] {
                let cut = boundary::cut(text, max);
                assert_eq!(by_byte::cut(text, max), cut);
                assert_eq!(by_count::cut(text, max), cut);
            }
        }
    }

    /// `get` ne pada, ali njegovo `None` treba da znači nešto.
    #[test]
    fn get_only_reports() {
        assert_eq!("Vrnjačka Banja".get(..6), None);
        // Česta zamena: umesto skraćenog ode ceo tekst.
        let row = "Vrnjačka Banja".get(..6).unwrap_or("Vrnjačka Banja");
        assert_eq!(row.len(), 15);
    }

    /// Seku po bajtu i drugi pozivi, i padaju isto.
    #[test]
    fn others_that_panic() {
        let text = message(|| "Vrnjačka".to_string().truncate(6));
        assert_eq!(text, "assertion failed: self.is_char_boundary(new_len)");
        assert!(catch_unwind(|| "Vrnjačka".split_at(6)).is_err());
        assert_eq!("Vrnjačka".split_at_checked(6), None);
    }

    /// Sečenje bajtova pa `from_utf8_lossy`: ne pada, a na kraju stoji
    /// znak zamene, i sam širok tri bajta.
    #[test]
    fn lossy_makes_it_longer() {
        let cut = String::from_utf8_lossy(&"Vrnjačka".as_bytes()[..6]);
        assert_eq!(cut, "Vrnja\u{FFFD}");
        assert_eq!(cut.len(), 8);
    }

    /// Znak nije uvek ono što čitalac vidi.
    #[test]
    fn char_is_not_what_the_reader_sees() {
        let (one, two) = ("\u{E9}", "e\u{301}");
        assert_eq!((one.len(), one.chars().count()), (2, 1));
        assert_eq!((two.len(), two.chars().count()), (3, 2));
        assert_ne!(one, two);
        // Granica znaka je i između slova i njegovog akcenta.
        assert_eq!(boundary::cut("Cafe\u{301}", 5), "Cafe");
        assert_eq!(boundary::cut("Caf\u{E9}", 5), "Caf\u{E9}");
        // Zastava su dva znaka po četiri bajta.
        let flag = "\u{1F1F7}\u{1F1F8}";
        assert_eq!((flag.len(), flag.chars().count()), (8, 2));
        assert_eq!(boundary::cut(flag, 6), "\u{1F1F7}");
    }

    /// Mesto nađeno u jednom tekstu ne važi za drugi.
    #[test]
    fn index_from_another_string() {
        let text = "İzmir linija 5";
        let lower = text.to_lowercase();
        assert_eq!((text.len(), lower.len()), (15, 16));
        let (here, there) = (text.find("linija"), lower.find("linija"));
        assert_eq!((here, there), (Some(7), Some(8)));
        assert_eq!(&text[8..], "inija 5");
        // Kad iza stoji širi znak, isti rez padne.
        let text = "İzmir šine";
        let at = text.to_lowercase().find("šine").unwrap();
        assert!(!text.is_char_boundary(at));
        // Mala slova samo za ASCII ne menjaju nijednu dužinu.
        let text = "İzmir LINIJA 5";
        let at = text.to_ascii_lowercase().find("linija").unwrap();
        assert_eq!(&text[at..], "LINIJA 5");
    }

    /// Poslednjih `n` bajtova: granica se traži unapred.
    #[test]
    fn cut_from_the_front() {
        for text in NAMES {
            for n in 0..=text.len() {
                let end = &text[text.ceil_char_boundary(text.len() - n)..];
                assert!(end.len() <= n && text.ends_with(end));
            }
        }
        assert_eq!(&"Vrnjačka"["Vrnjačka".ceil_char_boundary(6)..], "ka");
    }

    /// Širina u `format!` broji znakove, a ne bajtove.
    #[test]
    fn width_counts_chars() {
        assert_eq!(format!("[{:>6}]", "Niš"), "[   Niš]");
        assert_eq!(format!("[{:.2}]", "Niš"), "[Ni]");
    }
}
