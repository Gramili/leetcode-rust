//! Singleton (GoF, Creational): jedinstveni brojevi dokumenata. Isti primer
//! kad svaki modul ima svoj brojač, kad postoji jedan globalni, i kad se
//! jedan brojač prosleđuje.

pub mod passed;
pub mod separate;
pub mod singleton;

#[cfg(test)]
mod tests {
    use super::{passed, separate, singleton};
    use std::collections::HashSet;
    use std::sync::OnceLock;
    use std::sync::atomic::{AtomicUsize, Ordering};

    const CALLS: [&str; 4] = ["prodaja", "servis", "prodaja", "web"];

    /// Primer sa stranice: odvojeni brojači tri puta izdaju broj 1.
    #[test]
    fn page_example() {
        assert_eq!(separate::run(&CALLS), [1, 1, 2, 1]);
        assert_eq!(passed::run(&CALLS), [1, 2, 3, 4]);
        // Globalni brojač dele svi testovi, pa se proverava samo da
        // brojevi rastu, a ne koji su.
        let issued = singleton::run(&CALLS);
        assert!(issued.windows(2).all(|w| w[0] < w[1]));
    }

    #[test]
    fn no_calls() {
        assert!(separate::run(&[]).is_empty());
        assert!(singleton::run(&[]).is_empty());
        assert!(passed::run(&[]).is_empty());
    }

    /// Drugo pokretanje: prosleđen izvor kreće ispočetka, globalni nastavlja.
    #[test]
    fn second_run() {
        assert_eq!(passed::run(&CALLS), passed::run(&CALLS));
        let first = singleton::run(&CALLS);
        let second = singleton::run(&CALLS);
        assert!(second[0] > first[3]);
    }

    #[test]
    fn instance_is_always_the_same_object() {
        let a = singleton::Ids::instance();
        let b = singleton::Ids::instance();
        assert!(std::ptr::eq(a, b));
    }

    /// Osam niti, isti izvor: nijedan broj se ne ponavlja.
    #[test]
    fn threads_never_share_a_number() {
        let ids = passed::Ids::starting_at(1);
        let take = || (0..1000).map(|_| ids.next_id()).collect::<Vec<_>>();
        let all: Vec<u64> = std::thread::scope(|s| {
            let threads: Vec<_> = (0..8).map(|_| s.spawn(take)).collect();
            threads
                .into_iter()
                .flat_map(|t| t.join().unwrap())
                .collect()
        });
        let unique: HashSet<u64> = all.iter().copied().collect();
        assert_eq!(unique.len(), 8000);
        assert_eq!(all.iter().max(), Some(&8000));
    }

    /// `OnceLock`: i kad ga više niti zatraži odjednom, pravi se jednom.
    #[test]
    fn once_lock_builds_once() {
        static MADE: AtomicUsize = AtomicUsize::new(0);
        static CONFIG: OnceLock<String> = OnceLock::new();
        std::thread::scope(|s| {
            for _ in 0..8 {
                s.spawn(|| {
                    CONFIG.get_or_init(|| {
                        MADE.fetch_add(1, Ordering::Relaxed);
                        "podešavanja".to_string()
                    })
                });
            }
        });
        assert_eq!(MADE.load(Ordering::Relaxed), 1);
        assert!(CONFIG.set("druga".to_string()).is_err());
    }
}
