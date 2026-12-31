//! FromIterator and Extend for your own type: korpa u kojoj isti artikal
//! stoji u jednom redu. Gotov `Vec` umotan u korpu, petlja sa `add`, i
//! `FromIterator` preko `Extend`.
//!
//! Bez `FromIterator` ne može `collect` u korpu:
//!
//! ```compile_fail,E0277
//! use pat_from_iterator::add_loop::{Basket, Line};
//! let lines: Vec<Line> = vec![];
//! let basket: Basket = lines.into_iter().collect();
//! ```
//!
//! ```
//! use pat_from_iterator::from_iter::{Basket, Line};
//! let line = |pieces| Line { name: "hleb".into(), pieces };
//! let mut basket: Basket = [line(2), line(1)].into_iter().collect();
//! assert_eq!(basket.bill(), ["hleb 3 popust"]);
//! basket.extend([line(4)]);
//! assert_eq!(basket.bill(), ["hleb 7 popust"]);
//! ```
//!
//! Bez `Extend` nema ni metode `extend`:
//!
//! ```compile_fail,E0599
//! use pat_from_iterator::add_loop::{Basket, Line};
//! let lines: Vec<Line> = vec![];
//! Basket::default().extend(lines);
//! ```
//!
//! `extend` prima redove, a ne ishode, pa greška ne može da se provuče:
//!
//! ```compile_fail,E0271
//! use pat_from_iterator::from_iter::{BadRow, Basket, Line};
//! let rows: Vec<Result<Line, BadRow>> = vec![];
//! Basket::default().extend(rows);
//! ```
//!
//! Zamka: `from_iter` koji u sebi zove `collect` u isti tip zove sam sebe.
//! Prevodi se, a padne kad se pozove (stack overflow), pa se ovde ne pušta.
//!
//! ```no_run
//! struct Bag(Vec<u32>);
//! impl FromIterator<u32> for Bag {
//!     fn from_iter<I: IntoIterator<Item = u32>>(items: I) -> Self {
//!         items.into_iter().collect()
//!     }
//! }
//! let bag: Bag = [1, 2].into_iter().collect();
//! ```

pub mod add_loop;
pub mod from_iter;
pub mod vec_first;

#[cfg(test)]
mod tests {
    use super::{add_loop, from_iter, vec_first};
    use from_iter::{BadRow, Basket, Line};
    use std::collections::HashMap;

    const FIRST: &str = "hleb 2, mleko 1, hleb 1";
    const MORE: &str = "mleko 2, so x";

    fn line(name: &str, pieces: u32) -> Line {
        let name = name.to_string();
        Line { name, pieces }
    }

    /// Tri rešenja, tri različita računa za isti unos.
    #[test]
    fn page_example() {
        let (bill, refused) = vec_first::run(FIRST, MORE).unwrap();
        assert_eq!(bill, ["hleb 2", "mleko 1", "hleb 1"]);
        assert_eq!(refused.unwrap().0, "so x");
        let (bill, refused) = add_loop::run(FIRST, MORE).unwrap();
        assert_eq!(bill, ["hleb 3 popust", "mleko 3 popust"]);
        assert_eq!(refused.unwrap().0, "so x");
        let (bill, refused) = from_iter::run(FIRST, MORE).unwrap();
        assert_eq!(bill, ["hleb 3 popust", "mleko 1"]);
        assert_eq!(refused.unwrap().0, "so x");
    }

    /// Kad se artikli ne ponavljaju i svi redovi valjaju, razlike nema.
    #[test]
    fn clean_input_hides_the_difference() {
        let want = Ok((vec!["hleb 2".to_string(), "so 4 popust".into()], None));
        assert_eq!(from_iter::run("hleb 2", "so 4"), want);
        let bill = |r: Vec<String>| assert_eq!(r, want.as_ref().unwrap().0);
        bill(vec_first::run("hleb 2", "so 4").unwrap().0);
        bill(add_loop::run("hleb 2", "so 4").unwrap().0);
    }

    /// Loš prvi spisak: ni jedno rešenje ne daje račun.
    #[test]
    fn bad_first_list() {
        for text in ["so x", "hleb 2, so", "hleb 2, mleko, so x", "a b 2"] {
            let bad = from_iter::run(text, "hleb 1").unwrap_err();
            assert_eq!(vec_first::run(text, "hleb 1").unwrap_err().0, bad.0);
            assert_eq!(add_loop::run(text, "hleb 1").unwrap_err().0, bad.0);
        }
    }

    /// Svi parovi spiskova od po tri reda: odbijen spisak ne menja korpu,
    /// primljen je isti kao da je sve očitano odjednom, a petlja se od toga
    /// razlikuje samo kad ima lošeg reda.
    #[test]
    fn refused_list_leaves_the_basket_alone() {
        let kinds = ["hleb 1", "hleb 2", "mleko 1", "so x"];
        let text = |code: usize, n: usize| {
            let pick = |k| kinds[code / n.pow(k) % n];
            [pick(0), pick(1), pick(2)].join(", ")
        };
        for a in 0..27 {
            for b in 0..64 {
                let (first, more) = (text(a, 3), text(b, 4));
                let (bill, refused) = from_iter::run(&first, &more).unwrap();
                let looped = add_loop::run(&first, &more).unwrap();
                let whole = match &refused {
                    Some(_) => first.clone(),
                    None => format!("{first}, {more}"),
                };
                assert_eq!(refused.is_some(), more.contains("so x"));
                assert_eq!(bill, from_iter::run(&whole, "so x").unwrap().0);
                let bad_first = more.starts_with("so x");
                assert_eq!(looped.0 == bill, refused.is_none() || bad_first);
            }
        }
    }

    /// Uz `Default` i `Extend` rade i `partition` i `unzip`.
    #[test]
    fn default_and_extend_open_more_doors() {
        let all = || [line("hleb", 1), line("so", 2), line("hleb", 1)];
        let (bread, rest): (Basket, Basket) = all().into_iter().partition(|l| l.name == "hleb");
        assert_eq!(
            (bread.bill(), rest.bill()),
            (vec!["hleb 2".into()], vec!["so 2".into()])
        );
        let (numbers, basket): (Vec<usize>, Basket) = all().into_iter().enumerate().unzip();
        assert_eq!((numbers.len(), basket.bill().len()), (3, 2));
    }

    /// `collect` u `Result` i `Option` radi čim postoji `FromIterator`.
    #[test]
    fn result_and_option_come_for_free() {
        let bad: Result<Basket, BadRow> = [Ok(line("so", 1)), Err(BadRow("x".into()))]
            .into_iter()
            .collect();
        assert_eq!(bad.err().unwrap().0, "x");
        let some: Option<Basket> = [Some(line("so", 1))].into_iter().collect();
        assert_eq!(some.unwrap().bill(), ["so 1"]);
    }

    /// `flatten` nad ishodima tiho izbaci loše redove.
    #[test]
    fn flatten_drops_errors() {
        let mut basket = Basket::default();
        basket.extend(
            [Ok(line("so", 1)), Err(BadRow("x".into()))]
                .into_iter()
                .flatten(),
        );
        assert_eq!(basket.bill(), ["so 1"]);
    }

    /// Biblioteka: šta je ponavljanje, odlučuje tip u koji se skuplja.
    #[test]
    fn the_target_decides_about_repeats() {
        let pairs = [("hleb", 2), ("hleb", 1)];
        assert_eq!(pairs.into_iter().collect::<Vec<_>>().len(), 2);
        let mut map: HashMap<_, _> = pairs.into_iter().collect();
        assert_eq!(map["hleb"], 1);
        map.extend([("hleb", 7)]);
        assert_eq!((map.len(), map["hleb"]), (1, 7));
        assert_eq!(["a", "b"].into_iter().collect::<String>(), "ab");
        assert_eq!(['a', 'b'].into_iter().collect::<String>(), "ab");
        let mut numbers = vec![1];
        numbers.extend(&[2, 3]);
        assert_eq!(numbers, [1, 2, 3]);
    }
}
