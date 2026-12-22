//! Anti-corruption layer: zapisi tuđe službe za naplatu. Korišćeni direktno,
//! samo preimenovani, i prevedeni na granici u naše tipove.

pub mod raw_everywhere;
pub mod renamed;
pub mod translated;

#[cfg(test)]
mod tests {
    use super::{raw_everywhere, renamed, translated};

    fn all(st: u8, amt: u64, cur: &str) -> [String; 3] {
        let cur = cur.to_string();
        [
            raw_everywhere::describe(&raw_everywhere::Raw {
                st,
                amt,
                cur: cur.clone(),
            }),
            renamed::describe(renamed::Raw {
                st,
                amt,
                cur: cur.clone(),
            }),
            translated::describe(translated::Raw { st, amt, cur }),
        ]
    }

    /// Četiri zapisa sa stranice i šta svako rešenje kaže o njima.
    #[test]
    fn page_example() {
        assert_eq!(all(1, 1250, "EUR"), ["12.50 EUR, šalje se"; 3]);
        let yen = ["12.50 JPY", "1250 JPY", "1250 JPY"];
        assert_eq!(all(1, 1250, "JPY"), yen.map(|t| format!("{t}, šalje se")));
        assert_eq!(
            all(3, 800, "EUR"),
            [
                "8.00 EUR, šalje se",
                "8.00 EUR, šalje se",
                "8.00 EUR, ne šalje se"
            ]
        );
        assert_eq!(
            all(7, 900, "EUR"),
            [
                "9.00 EUR, šalje se",
                "9.00 EUR, šalje se",
                "odbijeno, šifra 7"
            ]
        );
    }

    /// Dve funkcije čitaju istu šifru drugačije: roba ode, prihoda nema.
    #[test]
    fn raw_functions_disagree() {
        let p = raw_everywhere::Raw {
            st: 3,
            amt: 800,
            cur: "EUR".to_string(),
        };
        assert!(raw_everywhere::ships(&p) && !raw_everywhere::counts(&p));
    }

    /// Kroz granicu prolaze samo poznate šifre i poznate valute.
    #[test]
    fn only_known_codes_enter() {
        for st in 0..=255 {
            let raw = translated::Raw {
                st,
                amt: 1,
                cur: "EUR".to_string(),
            };
            assert_eq!(translated::translate(raw).is_ok(), (1..=3).contains(&st));
        }
        assert_eq!(all(1, 5, "USD")[2], "odbijeno, valuta USD");
        assert_eq!(all(1, 5, "EUR")[2], "0.05 EUR, šalje se");
    }
}
