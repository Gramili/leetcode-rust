//! Builder (GoF, Creational): HTTP zahtev sa jednim obaveznim i četiri
//! opciona podatka. Isti primer sa dugim konstruktorom, sa graditeljem i sa
//! strukturom podešavanja.

pub mod builder;
pub mod options;
pub mod positional;

#[cfg(test)]
mod tests {
    use super::builder::*;
    use super::options::{self, Options};
    use super::positional;

    const URL: &str = "api.rs/izvoz";

    /// Primer sa stranice: dugi konstruktor zameni čekanje i ponavljanja.
    #[test]
    fn page_example() {
        let right = "POST api.rs/izvoz, čeka 30 s, ponavljanja: 2, telo: ne";
        let built = Request::builder(URL)
            .method("POST")
            .timeout(30)
            .retries(2)
            .build()
            .unwrap();
        assert_eq!(built.describe(), right);
        let options = Options {
            method: "POST",
            timeout: 30,
            retries: 2,
            ..Options::default()
        };
        assert_eq!(options::request(URL, &options), right);
        assert_eq!(
            positional::send_report(URL, "POST", 30, 2, None),
            "POST api.rs/izvoz, čeka 2 s, ponavljanja: 30, telo: ne"
        );
    }

    #[test]
    fn only_url_uses_defaults() {
        let text = "GET api.rs/izvoz, čeka 10 s, ponavljanja: 0, telo: ne";
        assert_eq!(Request::builder(URL).build().unwrap().describe(), text);
        assert_eq!(options::request(URL, &Options::default()), text);
    }

    /// Redosled poziva ne utiče na rezultat.
    #[test]
    fn order_of_steps_does_not_matter() {
        let a = Request::builder(URL).method("PUT").body("x").retries(3);
        let b = Request::builder(URL).retries(3).body("x").method("PUT");
        assert_eq!(a.build().unwrap().describe(), b.build().unwrap().describe());
    }

    /// Dva podešavanja koja se ne slažu vide se tek zajedno.
    #[test]
    fn build_checks_fields_together() {
        let get = Request::builder(URL).body("x").build();
        assert_eq!(get.unwrap_err(), BuildError::BodyWithGet);
        let zero = Request::builder(URL).timeout(0).build();
        assert_eq!(zero.unwrap_err(), BuildError::ZeroTimeout);
        // Struktura podešavanja isti spoj propušta.
        let options = Options {
            body: Some("x"),
            ..Options::default()
        };
        assert!(options::request(URL, &options).ends_with("telo: da"));
    }

    #[test]
    fn struct_update_fills_the_rest() {
        assert_eq!(
            options::send_report(URL, "csv"),
            "POST api.rs/izvoz, čeka 10 s, ponavljanja: 0, telo: da"
        );
    }

    /// Standardna biblioteka: spoj podešavanja se proverava na kraju lanca.
    #[test]
    fn open_options_checks_at_the_end() {
        let dir = std::env::temp_dir();
        let error = std::fs::OpenOptions::new().open(dir).unwrap_err();
        assert_eq!(error.kind(), std::io::ErrorKind::InvalidInput);
    }

    /// Varijanta iz taba „Dublje“: obavezan korak čuva sam tip.
    #[test]
    fn typestate_compiles_only_with_url() {
        struct NoUrl;
        struct Url(String);
        struct Draft<U> {
            url: U,
            retries: u32,
        }
        impl<U> Draft<U> {
            fn retries(mut self, count: u32) -> Self {
                self.retries = count;
                self
            }
        }
        impl Draft<NoUrl> {
            fn url(self, url: &str) -> Draft<Url> {
                Draft {
                    url: Url(url.to_string()),
                    retries: self.retries,
                }
            }
        }
        impl Draft<Url> {
            fn build(self) -> (String, u32) {
                (self.url.0, self.retries)
            }
        }
        let draft = Draft {
            url: NoUrl,
            retries: 0,
        };
        let done = draft.retries(2).url(URL).build();
        assert_eq!(done, (URL.to_string(), 2));
    }
}
