//! What a Mutex costs: šta je u bravi, i šta košta slobodna, a šta zauzeta.

pub mod atomic;
pub mod contended;
pub mod free;
pub mod per_item;

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicBool, AtomicU32, AtomicU64, Ordering};
    use std::sync::{Mutex, MutexGuard};
    use std::thread;

    #[test]
    fn page_example() {
        assert_eq!(free::run(2), 2);
        assert_eq!(atomic::run(2), 2);
        assert_eq!(contended::run(2), 4);
        assert_eq!(per_item::run(2), 4);
    }

    #[test]
    fn same_sums() {
        for n in (0..20).chain([10_000]) {
            assert_eq!(free::run(n), n);
            assert_eq!(atomic::run(n), n);
            assert_eq!(contended::run(n), 2 * n);
            assert_eq!(per_item::run(n), 2 * n);
        }
    }

    /// Tabela sa stranice. Veličine nisu obećane, nego izmerene ovde.
    #[test]
    #[cfg(all(target_os = "linux", target_pointer_width = "64"))]
    fn sizes_on_this_platform() {
        assert_eq!(size_of::<Mutex<()>>(), 8);
        assert_eq!(size_of::<Mutex<u8>>(), 8);
        assert_eq!(size_of::<Mutex<u32>>(), 12);
        assert_eq!(size_of::<Mutex<u64>>(), 16);
        assert_eq!(size_of::<Mutex<String>>(), 32);
        assert_eq!(size_of::<MutexGuard<u64>>(), 16);
        assert_eq!(size_of::<AtomicU64>(), 8);
        let each: Vec<Mutex<u64>> = (0..2).map(|_| Mutex::new(0)).collect();
        assert_eq!((each.capacity(), size_of_val(&each[..])), (2, 32));
    }

    /// Prva četiri bajta brave: 0 slobodna, 1 zaključana, 2 neko spava.
    #[cfg(target_os = "linux")]
    fn state(lock: &Mutex<u64>) -> u32 {
        let at = std::ptr::from_ref(lock).cast::<AtomicU32>();
        // SAFETY: na Linuxu brava počinje atomskim brojem od 4 bajta, a
        // čita se samo atomski. Raspored je privatan: ako test padne posle
        // nadogradnje prevodioca, treba ispraviti sliku.
        unsafe { (*at).load(Ordering::Relaxed) }
    }

    /// Traka bajtova sa slike: stanje na 0, oznaka na 4, broj na 8.
    #[test]
    #[cfg(target_os = "linux")]
    fn parts_in_the_order_of_this_compiler() {
        let lock = Mutex::new(9_u64);
        let start = std::ptr::from_ref(&lock) as usize;
        // SAFETY: kao u `state`; oznaka je atomski bool na mestu 4.
        let poison = || unsafe {
            let at = std::ptr::from_ref(&lock).cast::<AtomicBool>().add(4);
            (*at).load(Ordering::Relaxed)
        };
        assert_eq!((state(&lock), poison()), (0, false));
        let guard = lock.lock().unwrap();
        assert_eq!(std::ptr::from_ref(&*guard) as usize - start, 8);
        assert_eq!(state(&lock), 1);
        drop(guard);
        assert_eq!(state(&lock), 0);
        let failed = thread::scope(|scope| {
            let other = scope.spawn(|| {
                let _guard = lock.lock().unwrap();
                panic!("namerno");
            });
            other.join().is_err()
        });
        assert!(failed && lock.is_poisoned());
        assert_eq!((state(&lock), poison()), (0, true));
    }

    /// Nit koja ne uspe da uzme bravu upiše 2, a kad je dobije posle
    /// spavanja, stanje je opet 2, iako više niko ne čeka.
    #[test]
    #[cfg(target_os = "linux")]
    fn a_waiting_thread_leaves_a_two() {
        let lock = Mutex::new(0_u64);
        let guard = lock.lock().unwrap();
        thread::scope(|scope| {
            let other = scope.spawn(|| {
                let _mine = lock.lock().unwrap();
                state(&lock)
            });
            while state(&lock) != 2 {
                thread::yield_now();
            }
            drop(guard);
            assert_eq!(other.join().unwrap(), 2);
        });
        assert_eq!(state(&lock), 0);
    }

    /// `get_mut` i `into_inner` ne diraju stanje: `&mut` je već dokaz da
    /// brave niko drugi nema.
    #[test]
    fn exclusive_access_needs_no_lock() {
        let mut lock = Mutex::new(1_u64);
        *lock.get_mut().unwrap() += 1;
        assert_eq!(lock.into_inner().unwrap(), 2);
    }
}
