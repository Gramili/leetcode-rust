//! Thread functions: po jedan program za svaku funkciju iz std::thread.

pub mod builder;
pub mod current;
pub mod local;
pub mod panicking;
pub mod parallelism;
pub mod park;
pub mod park_timeout;
pub mod retry;
pub mod scope;
pub mod sleep;
pub mod spawn;
pub mod split_work;
pub mod worker;
pub mod yield_now;

#[cfg(test)]
mod tests {
    use super::*;
    use std::thread;
    use std::time::{Duration, Instant};

    #[test]
    fn page_example() {
        assert_eq!(spawn::run("hvala"), "hvala!");
        assert_eq!(scope::run("hvala"), "hvala 5 2");
        assert_eq!(sleep::run("hvala"), "5 true");
        assert_eq!(yield_now::run("hvala"), "hvala: spremno");
        assert_eq!(current::run("hvala"), "hvala true true");
        assert_eq!(builder::run("hvala"), "nit hvala");
        assert_eq!(park::run("hvala"), "hvala: budna");
        assert_eq!(park_timeout::run("hvala"), "hvala: isteklo");
        assert_eq!(panicking::run("hvala"), "hvala true true");
        assert_eq!(parallelism::run("hvala"), "hvala true");
        assert_eq!(local::run("hvala"), "5 0");
        assert_eq!(split_work::run("hvala"), 2);
        assert_eq!(worker::run("hvala"), "hvala je stala");
        assert_eq!(retry::run("hvala"), "hvala 3");
    }

    /// Redosled je svaki put drugačiji, pa se signal proverava mnogo puta.
    #[test]
    fn no_wake_up_is_lost() {
        let start = Instant::now();
        for _ in 0..500 {
            park::run("a");
            yield_now::run("a");
            worker::run("a");
        }
        // Izgubljen signal bi u worker-u koštao ceo minut.
        assert!(start.elapsed() < Duration::from_secs(50));
    }

    /// unpark pre park-a se pamti: sledeći park prođe odmah.
    #[test]
    fn unpark_before_park_is_remembered() {
        let start = Instant::now();
        thread::current().unpark();
        thread::park_timeout(Duration::from_secs(30));
        assert!(start.elapsed() < Duration::from_secs(20));
    }
}
