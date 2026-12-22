//! Box and linked nodes: vlasnik na stack-u, a svaki čvor na heap-u.

pub mod building;
pub mod popping;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(building::run(&[3, 7, 5]), 15);
        assert_eq!(popping::run(&[3, 7, 5]), 3);
    }

    /// `None` ne traži dodatno mesto: to je adresa koja ne može da postoji.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes() {
        assert_eq!(size_of::<Option<Box<building::Node>>>(), 8);
        assert_eq!(size_of::<building::Node>(), 16);
    }
}
