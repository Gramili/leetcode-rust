//! Collect into Result: cenovnik iz fajla. `filter_map` sa `ok()` tiho
//! izgubi loše redove, `collect` u `Result` stane na prvom, a dva spiska
//! pokupe sve.
//!
//! Spisak vrednosti ne može da nastane od niza ishoda:
//!
//! ```compile_fail,E0277
//! let all = ["1", "x"].iter().map(|t| t.parse::<u32>());
//! let prices = all.collect::<Vec<u32>>();
//! ```
//!
//! Upitnik u zatvorenju izlazi iz zatvorenja, a ne iz funkcije oko njega:
//!
//! ```compile_fail,E0277
//! fn prices(text: &str) -> Result<Vec<u32>, std::num::ParseIntError> {
//!     Ok(text.lines().map(|t| t.parse::<u32>()?).collect())
//! }
//! ```
//!
//! Bez imena tipa se ne zna šta se sklapa:
//!
//! ```compile_fail,E0283
//! fn prices(text: &str) -> Result<u32, std::num::ParseIntError> {
//!     let all = text.lines().map(|t| t.parse::<u32>()).collect()?;
//!     Ok(1)
//! }
//! ```

pub mod all_errors;
pub mod first_error;
pub mod skip_bad;

#[cfg(test)]
mod tests {
    use super::{all_errors, first_error, skip_bad};
    use std::cell::{Cell, RefCell};
    use std::collections::HashMap;
    use std::num::ParseIntError;

    const PAGE: &str = "hleb 120\nmleko 95\nsir 4OO\nso\nulje 210";

    /// Pet redova, dva loša: tri rešenja, tri različita ishoda.
    #[test]
    fn page_example() {
        let items = skip_bad::import(PAGE);
        assert_eq!(items.len(), 3);
        assert_eq!(items.iter().map(|i| i.price).sum::<u32>(), 425);

        let error = first_error::import(PAGE).unwrap_err();
        assert_eq!(error.to_string(), "red 3: „sir 4OO“ nije artikal");

        let errors = all_errors::import(PAGE).unwrap_err();
        let rows: Vec<_> = errors.iter().map(|e| (e.row, e.text.as_str())).collect();
        assert_eq!(rows, [(3, "sir 4OO"), (4, "so")]);
    }

    #[test]
    fn good_and_empty_files() {
        let text = "hleb 120\nso 0";
        assert_eq!(first_error::import(text).unwrap().len(), 2);
        assert_eq!(all_errors::import(text).unwrap().len(), 2);
        assert_eq!(skip_bad::import(text).len(), 2);
        // Prazan fajl nije greška: nijedan red nije loš.
        assert_eq!(first_error::import(""), Ok(vec![]));
        assert_eq!(all_errors::import(""), Ok(vec![]));
    }

    /// Na svim fajlovima do pet redova: rešenja se slažu gde treba.
    #[test]
    fn all_small_files() {
        for n in 0..=5usize {
            for mask in 0..1u32 << n {
                let line = |i| if mask >> i & 1 == 1 { "x -1" } else { "x 1" };
                let text = (0..n).map(line).collect::<Vec<_>>().join("\n");
                let bad: Vec<usize> = (0..n).filter(|i| mask >> i & 1 == 1).collect();
                assert_eq!(skip_bad::import(&text).len(), n - bad.len());
                match (first_error::import(&text), all_errors::import(&text)) {
                    (Ok(a), Ok(b)) => assert!(bad.is_empty() && a.len() == n && b.len() == n),
                    (Err(first), Err(all)) => {
                        assert_eq!(first.row, bad[0] + 1);
                        let rows: Vec<_> = all.iter().map(|e| e.row - 1).collect();
                        assert_eq!(rows, bad);
                    }
                    other => panic!("{other:?}"),
                }
            }
        }
    }

    /// Ispravljanje po prvoj grešci: onoliko odbijanja koliko loših redova.
    #[test]
    fn first_error_costs_one_run_per_mistake() {
        let mut lines: Vec<&str> = PAGE.lines().collect();
        let mut refused = 0;
        while let Err(error) = first_error::import(&lines.join("\n")) {
            lines[error.row - 1] = "ispravljeno 1";
            refused += 1;
        }
        assert_eq!(refused, 2);
    }

    /// Iza prve greške se ništa ne čita.
    #[test]
    fn stops_at_the_first_error() {
        let seen = Cell::new(0);
        let result: Result<Vec<u32>, ParseIntError> = ["1", "2", "x", "4", "5"]
            .iter()
            .inspect(|_| seen.set(seen.get() + 1))
            .map(|t| t.parse())
            .collect();
        assert!(result.is_err());
        assert_eq!(seen.get(), 3);
        // Zato i beskonačan niz ima kraj.
        let endless: Result<Vec<u32>, u32> =
            (1..).map(|n| if n < 4 { Ok(n) } else { Err(n) }).collect();
        assert_eq!(endless, Err(4));
    }

    /// Upis u istom prolazu ostane na pola; čitanje pa upis ne.
    #[test]
    fn side_effects_before_the_error_stay() {
        let base = RefCell::new(Vec::new());
        let save = |n: u32| base.borrow_mut().push(n);
        let rows = ["120", "95", "4OO", "210"];

        let mixed: Result<Vec<u32>, ParseIntError> = rows
            .iter()
            .map(|t| {
                let price = t.parse()?;
                save(price);
                Ok(price)
            })
            .collect();
        assert!(mixed.is_err());
        assert_eq!(*base.borrow(), [120, 95]);

        base.borrow_mut().clear();
        let all: Result<Vec<u32>, _> = rows.iter().map(|t| t.parse::<u32>()).collect();
        if let Ok(all) = &all {
            all.iter().copied().for_each(save);
        }
        assert!(all.is_err() && base.borrow().is_empty());
    }

    /// Isti postupak za druge kutije: zbir, proizvod, mapa, tekst, Option.
    #[test]
    fn other_targets() {
        let parse = |t: &&str| t.parse::<u32>();
        let sum = |all: &[&str]| all.iter().map(parse).sum::<Result<u32, _>>();
        assert_eq!(sum(&["120", "95", "210"]), Ok(425));
        assert!(sum(&["120", "4OO", "210"]).is_err());
        assert_eq!(sum(&[]), Ok(0));
        let product: Result<u32, _> = ["2", "3"].iter().map(parse).product();
        assert_eq!(product, Ok(6));

        let codes = |t: &str| {
            t.chars()
                .map(|c| c.to_digit(10))
                .collect::<Option<Vec<_>>>()
        };
        assert_eq!(codes("407"), Some(vec![4, 0, 7]));
        assert_eq!(codes("4O7"), None);
        let total: Option<u32> = "407".chars().map(|c| c.to_digit(10)).sum();
        assert_eq!(total, Some(11));

        let pair = |t: &str| {
            t.split_once('=')
                .map(|(k, v)| (k.to_string(), v.to_string()))
        };
        let map: Option<HashMap<String, String>> = ["a=1", "b=2"].map(pair).into_iter().collect();
        assert_eq!(map.unwrap()["b"], "2");
        let word: Option<String> = [104, 105].map(char::from_u32).into_iter().collect();
        assert_eq!(word.as_deref(), Some("hi"));
    }

    /// Tri zapisa koja jednako tiho izgube grešku.
    #[test]
    fn three_ways_to_lose_an_error() {
        let rows = ["120", "4OO"];
        let a: Vec<u32> = rows.iter().filter_map(|t| t.parse().ok()).collect();
        let b: Vec<u32> = rows.iter().flat_map(|t| t.parse()).collect();
        let results: Vec<_> = rows.iter().map(|t| t.parse::<u32>()).collect();
        let c: Vec<u32> = results.into_iter().flatten().collect();
        assert_eq!((a, b, c), (vec![120], vec![120], vec![120]));
    }

    /// `partition` razdvoji ishode, ali ih ostavi umotane u `Result`.
    #[test]
    fn partition_keeps_the_wrapping() {
        let (good, bad): (Vec<_>, Vec<_>) = ["120", "4OO", "95"]
            .iter()
            .map(|t| t.parse::<u32>())
            .partition(Result::is_ok);
        // Ovde `flatten` ništa ne gubi: u svakom spisku je samo jedna vrsta.
        let good: Vec<u32> = good.into_iter().flatten().collect();
        let bad: Vec<ParseIntError> = bad.into_iter().filter_map(Result::err).collect();
        assert_eq!((good, bad.len()), (vec![120, 95], 1));
    }

    /// `collect` prosleđuje grešku kakva jeste; `?` je pretvara kroz From.
    #[test]
    fn question_mark_converts_after_collect() {
        fn load(text: &str) -> Result<usize, Box<dyn std::error::Error>> {
            let items = first_error::import(text)?;
            Ok(items.len())
        }
        assert_eq!(load("so 5").unwrap(), 1);
        assert!(load(PAGE).unwrap_err().to_string().starts_with("red 3"));
    }
}
