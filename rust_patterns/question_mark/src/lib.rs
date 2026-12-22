//! Question mark instead of unwrap: podešavanja iz teksta. `unwrap` obori
//! program, rezervna vrednost sakrije grešku, `?` je preda pozivaocu.

pub mod with_default;
pub mod with_question;
pub mod with_unwrap;

#[cfg(test)]
mod tests {
    use super::with_question::{Config, ConfigError};
    use super::{with_default, with_question, with_unwrap};

    /// Slovo O umesto nule: tri rešenja, tri različita ishoda.
    #[test]
    fn page_example() {
        let text = "port=808O, workers=4";
        assert!(std::panic::catch_unwind(|| with_unwrap::parse(text)).is_err());
        let silent = with_default::parse(text);
        assert_eq!((silent.port, silent.workers), (80, 4));
        let error = with_question::parse(text).unwrap_err();
        assert_eq!(error.to_string(), "port nije broj");
    }

    #[test]
    fn good_text() {
        let text = "workers=4, port=8080";
        let expected = Config {
            port: 8080,
            workers: 4,
        };
        assert_eq!(with_question::parse(text), Ok(expected));
        assert_eq!(with_unwrap::parse(text).port, 8080);
        assert_eq!(with_default::parse(text).port, 8080);
    }

    #[test]
    fn first_error_wins() {
        assert_eq!(with_question::parse(""), Err(ConfigError::Missing("port")));
        assert_eq!(
            with_question::parse("port=1"),
            Err(ConfigError::Missing("workers"))
        );
        // Ne staje u u16.
        let error = with_question::parse("port=70000, workers=x").unwrap_err();
        assert_eq!(error.to_string(), "port nije broj");
    }

    /// Pozivalac sa opštijom greškom: `?` sam pretvara ConfigError.
    #[test]
    fn converts_into_boxed_error() {
        fn start(text: &str) -> Result<u16, Box<dyn std::error::Error>> {
            let config = with_question::parse(text)?;
            Ok(config.port)
        }
        assert_eq!(start("port=1, workers=2").unwrap(), 1);
        assert!(start("port=1").is_err());
    }
}
