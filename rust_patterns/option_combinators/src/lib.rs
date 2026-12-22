//! Option combinators instead of nested match: adresa šefa za obaveštenje.
//! Četiri mesta gde vrednosti možda nema, i jedna zajednička rezerva.

pub mod combinators;
pub mod nested_match;
pub mod question;

/// Bez `as_deref` bi se tekst izvlačio iz tuđe strukture:
///
/// ```compile_fail,E0507
/// struct Person { boss: Option<String> }
/// fn boss(person: &Person) -> Option<String> {
///     person.boss.map(|name| name)
/// }
/// ```
///
/// `map` sa funkcijom koja vraća `Option` pravi dva sloja, pa sledeći korak
/// ne dobija ono što očekuje:
///
/// ```compile_fail,E0308
/// let port: Option<u16> = Some("80").map(|text| text.parse::<u16>().ok());
/// ```
pub struct Doctests;

#[cfg(test)]
mod tests {
    use super::{combinators, nested_match, question};
    use std::cell::Cell;

    type Row<'a> = (&'a str, Option<&'a str>, Option<&'a str>);

    /// Isti spisak kroz sva tri rešenja; svako ima svoju strukturu.
    fn ask(rows: &[Row], name: &str) -> [String; 3] {
        macro_rules! run {
            ($way:ident) => {{
                let people: Vec<$way::Person> = rows
                    .iter()
                    .map(|(name, boss, email)| $way::Person {
                        name: name.to_string(),
                        boss: boss.map(String::from),
                        email: email.map(String::from),
                    })
                    .collect();
                $way::address(&people, name).to_string()
            }};
        }
        [run!(nested_match), run!(combinators), run!(question)]
    }

    const FIRM: [Row; 4] = [
        ("ana", Some("iva"), Some("ana@firma")),
        ("iva", Some("mira"), Some("")),
        ("mira", None, Some("mira@firma")),
        ("vuk", Some("petar"), None),
    ];

    #[test]
    fn page_example() {
        // Šefica ima upisanu, ali praznu adresu.
        assert_eq!(ask(&FIRM, "ana"), ["info@firma"; 3]);
        assert_eq!(ask(&FIRM, "iva"), ["mira@firma"; 3]);
        assert_eq!(ask(&FIRM, "mira"), ["info@firma"; 3]);
        assert_eq!(ask(&FIRM, "vuk"), ["info@firma"; 3]);
        assert_eq!(ask(&FIRM, "zoran"), ["info@firma"; 3]);
    }

    /// Sve kombinacije za dvoje ljudi, prema opisu napisanom drugačije.
    #[test]
    fn all_combinations() {
        let bosses = [None, Some("a"), Some("b"), Some("x")];
        let emails = [None, Some(""), Some("p@f")];
        for (ab, bb) in bosses.iter().flat_map(|a| bosses.map(|b| (*a, b))) {
            for (ae, be) in emails.iter().flat_map(|a| emails.map(|b| (*a, b))) {
                let rows = [("a", ab, ae), ("b", bb, be)];
                for name in ["a", "b", "c"] {
                    let mut expected = "info@firma";
                    for (person, boss, _) in rows {
                        for (other, _, email) in rows {
                            if person == name && boss == Some(other) && email == Some("p@f") {
                                expected = "p@f";
                            }
                        }
                    }
                    assert_eq!(ask(&rows, name), [expected; 3]);
                }
            }
        }
    }

    /// Koliko puta je rezerva napisana; tvrdnja sa stranice.
    #[test]
    fn fallback_is_written_once() {
        let count = |text: &str| text.matches("COMMON").count() - 1;
        assert_eq!(count(include_str!("nested_match.rs")), 4);
        assert_eq!(count(include_str!("combinators.rs")), 1);
        assert_eq!(count(include_str!("question.rs")), 1);
    }

    #[test]
    fn eager_and_lazy_fallback() {
        let calls = Cell::new(0);
        let expensive = || {
            calls.set(calls.get() + 1);
            9
        };
        let eager = |value: Option<i32>| value.unwrap_or(expensive());
        let lazy = |value: Option<i32>| value.unwrap_or_else(expensive);
        assert_eq!(eager(Some(4)), 4);
        assert_eq!(calls.get(), 1); // pozvano, a rezultat bačen
        assert_eq!(lazy(Some(4)), 4);
        assert_eq!(calls.get(), 1);
        assert_eq!(lazy(None), 9);
        assert_eq!(calls.get(), 2);
    }

    #[test]
    fn map_nests_and_then_flattens() {
        let port = |text: &str| text.parse::<u16>().ok();
        let read = |text: Option<&str>| (text.map(port), text.and_then(port));
        assert_eq!(read(Some("80")), (Some(Some(80)), Some(80)));
        // Kod `map` je spolja Some, iako broja nema.
        assert_eq!(read(Some("8O")), (Some(None), None));
        assert_eq!(read(None), (None, None));
        let nested: Option<Option<u16>> = read(Some("80")).0;
        assert_eq!(nested.flatten(), Some(80));
    }

    /// Tabela sa taba „Dublje“, red po red.
    #[test]
    fn table_of_combinators() {
        let (some, none) = (Some(4), None::<i32>);
        assert_eq!((some.map(|x| x * 2), none.map(|x| x * 2)), (Some(8), None));
        let half = |x: i32| (x % 2 == 0).then_some(x / 2);
        assert_eq!((some.and_then(half), none.and_then(half)), (Some(2), None));
        assert_eq!(
            (some.filter(|x| *x > 5), none.filter(|x| *x > 5)),
            (None, None)
        );
        assert_eq!(
            (some.zip(Some('a')), none.zip(Some('a'))),
            (Some((4, 'a')), None)
        );
        assert_eq!(some.zip(None::<char>), None);
        let reason = || "nema";
        assert_eq!(
            (some.ok_or_else(reason), none.ok_or_else(reason)),
            (Ok(4), Err("nema"))
        );
        assert_eq!((some.unwrap_or_default(), none.unwrap_or_default()), (4, 0));
    }

    /// `as_deref` samo gleda; vlasnik i dalje ima tekst.
    #[test]
    fn as_deref_borrows() {
        let boss = Some(String::from("iva"));
        let view: Option<&str> = boss.as_deref();
        assert_eq!(view, Some("iva"));
        assert_eq!(view.unwrap().as_ptr(), boss.as_ref().unwrap().as_ptr());
    }
}
