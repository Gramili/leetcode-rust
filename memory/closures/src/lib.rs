//! Closures: šta closure pamti i ko je vlasnik toga.

pub mod changing;
pub mod looking;
pub mod owning;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(looking::run("hvala"), "hvala true false");
        assert_eq!(changing::run("hvala"), 6);
        assert_eq!(owning::run("hvala"), 10);
    }

    /// Closure je velik koliko i ono što pamti.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn size_is_what_it_remembers() {
        let s = String::from("hvala");
        let nothing = |n: usize| n > 3;
        let looks = || s.len();
        assert_eq!(size_of_val(&nothing), 0);
        assert_eq!(size_of_val(&looks), 8);
        assert!(nothing(looks()));
        let owns = move || s.len();
        assert_eq!(size_of_val(&owns), 24);
        assert_eq!(owns(), 5);
    }
}
