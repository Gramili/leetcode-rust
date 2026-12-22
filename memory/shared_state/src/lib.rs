//! Shared state between threads: šta je svoje, a šta zajedničko.

pub mod batched;
pub mod channel;
pub mod locked;
pub mod own;

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::{Arc, Mutex};
    use std::thread;

    const ALL: [fn(&[u32]) -> u32; 4] = [own::run, locked::run, batched::run, channel::run];

    /// Redosled niti je svaki put drugačiji, a zbir mora da bude isti.
    #[test]
    fn same_sum_every_time() {
        for _ in 0..200 {
            for run in ALL {
                assert_eq!(run(&[3, 5, 2, 4]), 14);
            }
        }
    }

    /// Mnogo niti i mnogo izmena: nijedna se ne izgubi.
    #[test]
    fn no_update_is_lost() {
        let total = Arc::new(Mutex::new(0));
        let all: Vec<_> = (0..8)
            .map(|_| {
                let total = Arc::clone(&total);
                thread::spawn(move || {
                    for _ in 0..10_000 {
                        *total.lock().unwrap() += 1;
                    }
                })
            })
            .collect();
        for one in all {
            one.join().unwrap();
        }
        assert_eq!(*total.lock().unwrap(), 80_000);
    }

    /// Panika dok je brava zaključana ostavlja trag: lock vraća grešku.
    #[test]
    fn panic_while_locked_poisons() {
        let total = Arc::new(Mutex::new(0));
        let shared = Arc::clone(&total);
        let other = thread::spawn(move || {
            let _sum = shared.lock().unwrap();
            panic!("namerno");
        });
        assert!(other.join().is_err());
        assert!(total.lock().is_err());
    }
}
