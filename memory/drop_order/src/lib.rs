//! Drop order: ko oslobađa, kada, i kojim redom.

pub mod early;
pub mod locals;
pub mod moved;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        let names = ["a", "b", "c"];
        assert_eq!(locals::run(names), "c b a");
        assert_eq!(early::run(names), "a c b");
        // Prvo _b, pa all, a u njemu elementi od početka.
        assert_eq!(moved::run(names), "b a c");
    }
}
