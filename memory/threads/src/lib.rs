//! Threads and Arc: svaka nit ima svoj stack, a heap je zajednički.

pub mod moving;
pub mod scoped;
pub mod sharing;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(moving::run("hvala"), 5);
        assert_eq!(sharing::run("hvala"), "5 5 1");
        assert_eq!(scoped::run("hvala"), "hvala 5");
    }

    /// Nit vidi ista slova, na istoj adresi.
    #[test]
    fn letters_stay_in_place() {
        let s = String::from("hvala");
        let before = s.as_ptr() as usize;
        let there = std::thread::spawn(move || s.as_ptr() as usize);
        assert_eq!(there.join().unwrap(), before);
    }

    /// Brojač je posle `join` uvek 1, u svakom pokretanju.
    #[test]
    fn count_after_join_is_one() {
        for _ in 0..200 {
            assert_eq!(sharing::run("a"), "1 1 1");
        }
    }
}
