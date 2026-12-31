//! Collect all errors: obrazac za rezervaciju. Upitnik javi samo prvi
//! problem, zamenska vrednost izmisli još jedan, a `Option` pamti šta je
//! zaista pročitano, pa stignu svi problemi i nijedan lažan.
//!
//! Od `Option` se rezervacija ne može sklopiti dok se ne otpakuje:
//!
//! ```compile_fail,E0308
//! struct Booking { guests: u8 }
//! let guests: Option<u8> = None;
//! let booking = Booking { guests };
//! ```
//!
//! Upitnik ne ume da jedan problem pretvori u spisak:
//!
//! ```compile_fail,E0277
//! struct Problem;
//! fn guests() -> Result<u8, Problem> { Err(Problem) }
//! fn read() -> Result<u8, Vec<Problem>> { Ok(guests()?) }
//! ```
//!
//! `collect` traži da sva polja budu istog tipa:
//!
//! ```compile_fail,E0308
//! let name: Result<String, ()> = Ok("Ana".to_string());
//! let guests: Result<u8, ()> = Ok(2);
//! let all: Result<Vec<String>, ()> = [name, guests].into_iter().collect();
//! ```

pub mod first_problem;
pub mod keep_all;
pub mod placeholder;

#[cfg(test)]
mod tests {
    use super::{first_problem, keep_all, placeholder};

    type Fields = [&'static str; 4];
    type Said = Vec<(&'static str, &'static str)>;
    const PAGE: Fields = ["", "9", "12", "1O"];

    macro_rules! form {
        ($module:ident, $f:expr) => {{
            let [name, guests, arrival, departure] = $f.map(|t: &str| t.to_string());
            $module::Form {
                name,
                guests,
                arrival,
                departure,
            }
        }};
    }
    /// Problemi, i rezervacija kao brojevi ako je ima.
    macro_rules! run {
        ($module:ident, $f:expr) => {
            match $module::read(&form!($module, $f)) {
                Ok(b) => (vec![], Some((b.name, b.guests, b.arrival, b.departure))),
                Err(all) => (
                    all.iter().map(|p| (p.field, p.text)).collect::<Said>(),
                    None,
                ),
            }
        };
    }
    fn first(f: Fields) -> Option<(&'static str, &'static str)> {
        first_problem::read(&form!(first_problem, f))
            .err()
            .map(|p| (p.field, p.text))
    }

    #[test]
    fn page_example() {
        assert_eq!(first(PAGE), Some(("ime", "obavezno")));
        let real = [
            ("ime", "obavezno"),
            ("gostiju", "van granica"),
            ("odlazak", "samo cifre"),
        ];
        assert_eq!(run!(keep_all, PAGE).0, real);
        let mut more = real.to_vec();
        more.push(("odlazak", "mora posle dolaska"));
        assert_eq!(run!(placeholder, PAGE).0, more);
    }

    /// Obrazac se ispravlja polje po polje, onako kako poruke stižu.
    #[test]
    fn one_send_per_mistake() {
        let good = ["Ana", "2", "1", "13"];
        let (mut form, mut sends) = (PAGE, 1);
        while let Some((field, _)) = first(form) {
            let i = ["ime", "gostiju", "dolazak", "odlazak"]
                .iter()
                .position(|f| *f == field)
                .unwrap();
            form[i] = good[i];
            sends += 1;
        }
        assert_eq!(sends, 4);
    }

    const NAMES: [&str; 2] = ["", "Ana"];
    const GUESTS: [&str; 5] = ["", "0", "2", "7", "300"];
    const DAYS: [&str; 9] = ["", "x", "-1", "0", "1", "12", "30", "31", "256"];

    /// Svi rasporedi: isti uspeh, prvi problem je prvi i u spisku, a
    /// zamena dodaje najviše jedan lažan, i samo kad neki dan nije pročitan.
    #[test]
    fn all_forms() {
        let (mut lies, mut total) = (0, 0);
        for name in NAMES {
            for guests in GUESTS {
                for a in DAYS {
                    for d in DAYS {
                        let f = [name, guests, a, d];
                        let (all, booking) = run!(keep_all, f);
                        let (more, other) = run!(placeholder, f);
                        assert_eq!(booking, other);
                        // Bez rezervacije uvek postoji bar jedan razlog.
                        assert_eq!(booking.is_none(), !all.is_empty());
                        assert_eq!(first(f), all.first().copied());
                        assert_eq!(more[..all.len()], all[..]);
                        let bad_departure = all
                            .iter()
                            .any(|p| p.0 == "odlazak" && p.1 != "mora posle dolaska");
                        // Loš odlazak postane 0, a 0 nikad nije posle dolaska.
                        assert_eq!(more.len() - all.len(), usize::from(bad_departure));
                        lies += more.len() - all.len();
                        total += 1;
                    }
                }
            }
        }
        assert!(total == 810 && lies > 0);
    }

    /// Pravilo o dva polja može da se javi tek posle prve ispravke.
    #[test]
    fn second_wave() {
        assert_eq!(
            run!(keep_all, ["Ana", "2", "12", "1O"]).0,
            [("odlazak", "samo cifre")]
        );
        assert_eq!(
            run!(keep_all, ["Ana", "2", "12", "10"]).0,
            [("odlazak", "mora posle dolaska")]
        );
        assert!(run!(keep_all, ["Ana", "2", "12", "15"]).0.is_empty());
    }

    /// `zip` daje par samo kad su oba dana pročitana.
    #[test]
    fn zip_is_the_pair() {
        assert_eq!(Some(12u8).zip(Some(10u8)), Some((12, 10)));
        assert_eq!(Some(12u8).zip(None::<u8>), None);
        // Poređenje neotpakovanih dana bi slagalo isto kao nula.
        assert!(None < Some(12u8));
    }

    /// Provera pa čitanje: `is_numeric` pusti ono što `parse` odbije.
    #[test]
    fn check_and_read_disagree() {
        let looks_fine = |t: &str| !t.is_empty() && t.chars().all(char::is_numeric);
        for text in ["300", "½"] {
            assert!(looks_fine(text));
            assert!(text.parse::<u8>().is_err());
        }
    }
}
