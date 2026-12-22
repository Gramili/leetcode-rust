//! Recursion and stack overflow: okvir za svaki poziv, i šta biva kad ih je previše.

pub mod descent;
pub mod looping;
pub mod overflow;
pub mod own_stack;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        for n in 1..=4 {
            let sum = n * (n + 1) / 2;
            assert_eq!(descent::run(n), sum);
            assert_eq!(looping::run(n), sum);
            assert_eq!(own_stack::run(n), sum);
        }
    }

    /// Milion brojeva, isti račun, bez rekurzije: oba oblika prolaze.
    #[test]
    fn the_other_two_survive_a_million() {
        assert_eq!(looping::run(1_000_000), 500_000_500_000);
        assert_eq!(own_stack::run(1_000_000), 500_000_500_000);
    }

    /// Isti program sa dovoljno velikim stack-om prolazi: funkcija je
    /// ispravna, fali joj samo mesto.
    #[test]
    fn a_bigger_stack_is_enough() {
        let big = std::thread::Builder::new()
            .stack_size(512 * 1024 * 1024)
            .spawn(|| overflow::run(1))
            .unwrap();
        assert_eq!(big.join().unwrap(), 500_000_500_000);
    }

    /// Vec na slici prvi put traži mesto za četiri broja.
    #[test]
    fn the_first_push_makes_room_for_four() {
        let mut wait: Vec<u64> = Vec::new();
        assert_eq!(wait.capacity(), 0);
        wait.push(1);
        assert_eq!(wait.capacity(), 4);
    }
}
