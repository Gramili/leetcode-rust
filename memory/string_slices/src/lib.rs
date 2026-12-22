//! String, &str and bytes: vlasnik teksta i pogled na njegov deo.

pub mod bytes;
pub mod slicing;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(slicing::run("šta ima"), "4 4");
        assert_eq!(bytes::run("šta ima"), "8 7 false");
        assert_eq!(bytes::run("ok"), "2 2 true");
    }

    /// Isečak pokazuje u isti tekst, i ima samo adresu i dužinu.
    #[test]
    fn a_slice_is_a_view() {
        let s = String::from("dva tri");
        let rest = &s[3..];
        assert_eq!(rest.as_ptr(), s.as_ptr().wrapping_add(3));
        assert_eq!(size_of::<&str>(), 2 * size_of::<usize>());
    }

    #[test]
    #[should_panic(expected = "char boundary")]
    fn half_a_letter() {
        let s = String::from("šta");
        let _ = &s[..1];
    }
}
