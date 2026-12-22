//! Lifetimes: kako potpis kaže u šta rezultat gleda.

pub mod both;
pub mod elided;
pub mod holder;
// Druga oznaka bi smela da se izostavi; ovde je napisana da se vidi.
#[allow(clippy::needless_lifetimes)]
pub mod separate;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(elided::run("dobar dan"), "dobar 9");
        assert_eq!(both::run("dobar dan"), "dobar dan!");
        assert_eq!(separate::run("dobar dan"), "dob!");
        assert_eq!(holder::run("dobar dan"), "dobar|dan");
    }

    #[test]
    fn short_and_single_word() {
        assert_eq!(elided::run("ok"), "ok 2");
        assert_eq!(both::run("ok"), "jutro!");
        assert_eq!(both::run("hvala"), "hvala!");
        assert_eq!(separate::run("ok"), "ok!");
        assert_eq!(holder::run("ok"), "ok|");
    }

    /// Oznaka ne dodaje ništa: pogled je i sa njom adresa i dužina.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn a_lifetime_takes_no_space() {
        struct Holder<'a> {
            text: &'a str,
        }
        let h = Holder { text: "dan" };
        assert_eq!(h.text.len(), 3);
        assert_eq!(size_of::<Holder>(), 16);
        assert_eq!(size_of::<&str>(), 16);
    }
}
