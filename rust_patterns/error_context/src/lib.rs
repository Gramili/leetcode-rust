//! Error context and source chain: dnevni izveštaj iz više fajlova.
//! Gola greška, uzrok na dva mesta, i lanac kroz `source`.
//!
//! `std::error::Report` bi ispisao lanac, ali još nije stabilan:
//!
//! ```compile_fail,E0658
//! let error = std::io::Error::from_raw_os_error(2);
//! println!("{}", std::error::Report::new(error));
//! ```

pub mod bare;
pub mod chain;
pub mod doubled;

#[cfg(test)]
mod tests {
    use super::{bare, chain, doubled};
    use std::error::Error;
    use std::io;

    const NOT_FOUND: &str = "No such file or directory (os error 2)";

    /// Disk iz primera: centar i sever imaju fajl, novi nema.
    fn disk(path: &str) -> io::Result<String> {
        match path {
            "promet/centar.txt" => Ok("1200\n".to_string()),
            "promet/sever.txt" => Ok("8O0".to_string()),
            "promet/prazna.txt" => Ok(String::new()),
            _ => Err(io::Error::from_raw_os_error(2)),
        }
    }

    #[test]
    fn page_example() {
        let shops = ["centar", "novi", "sever"];
        let error = bare::report(&shops, &disk).unwrap_err();
        assert_eq!(error.to_string(), NOT_FOUND);

        let error = doubled::report(&shops, &disk).unwrap_err();
        let once = format!("čitam promet/novi.txt: {NOT_FOUND}");
        assert_eq!(error.to_string(), format!("dnevni izveštaj: {once}"));
        assert_eq!(
            doubled::explain(&error),
            format!("dnevni izveštaj: {once}: {once}: {NOT_FOUND}")
        );

        let error = chain::report(&shops, &disk).unwrap_err();
        assert_eq!(error.to_string(), "dnevni izveštaj");
        assert_eq!(chain::explain(&error), format!("dnevni izveštaj: {once}"));
    }

    #[test]
    fn bad_numbers() {
        for (shop, cause) in [
            ("sever", "invalid digit found in string"),
            ("prazna", "cannot parse integer from empty string"),
        ] {
            let error = bare::report(&["centar", shop], &disk).unwrap_err();
            assert_eq!(error.to_string(), cause);
            let error = chain::report(&["centar", shop], &disk).unwrap_err();
            let want = format!("dnevni izveštaj: broj u promet/{shop}.txt: {cause}");
            assert_eq!(chain::explain(&error), want);
        }
    }

    #[test]
    fn all_good() {
        let shops = ["centar", "centar"];
        assert_eq!(bare::report(&shops, &disk).unwrap(), 2400);
        assert_eq!(doubled::report(&shops, &disk).unwrap(), 2400);
        assert_eq!(chain::report(&shops, &disk).unwrap(), 2400);
        assert_eq!(chain::report(&[], &disk).unwrap(), 0);
    }

    /// Pravi `fs::read_to_string` daje istu rečenicu, bez imena fajla.
    #[test]
    #[cfg(target_os = "linux")]
    fn real_file_system_says_the_same() {
        let read = |path: &str| std::fs::read_to_string(path);
        let error = bare::report(&["nema-ove-prodavnice"], &read).unwrap_err();
        assert_eq!(error.to_string(), NOT_FOUND);
    }

    /// Opis ne zaklanja uzrok: vrsta greške se nađe na dnu lanca.
    #[test]
    fn root_cause_is_still_typed() {
        let error = chain::report(&["novi"], &disk).unwrap_err();
        let first: &dyn Error = &error;
        let chain = std::iter::successors(Some(first), |&e| e.source());
        let root = chain.last().and_then(|e| e.downcast_ref::<io::Error>());
        assert_eq!(root.map(io::Error::kind), Some(io::ErrorKind::NotFound));
    }

    /// Kad `main` vrati grešku, ispisuje se `Debug`, a ne `Display`.
    #[test]
    fn debug_is_not_for_people() {
        let error = chain::report(&["novi"], &disk).unwrap_err();
        assert_eq!(
            format!("{error:?}"),
            "Context { what: \"dnevni izveštaj\", cause: Context { what: \
             \"čitam promet/novi.txt\", cause: Os { code: 2, kind: NotFound, \
             message: \"No such file or directory\" } } }"
        );
    }

    /// Opis se za uspešno čitanje ne sastavlja.
    #[test]
    fn description_is_lazy() {
        use chain::WithContext;
        let good: Result<u32, io::Error> = Ok(5);
        let value = good.context(|| panic!("sastavljen bez potrebe"));
        assert_eq!(value.unwrap(), 5);
    }
}
