//! Idempotency and retries: isti zahtev stigne dvaput, a sme da se naplati
//! jednom. Bez ključa, ključ proveren pa upisan, ključ i naplata zajedno, i
//! strana koja šalje: kada ponoviti i koliko čekati.

pub mod check_then_save;
pub mod no_key;
pub mod retry;
pub mod together;

#[cfg(test)]
mod tests {
    use super::{check_then_save, no_key, retry, together};
    use std::cell::Cell;
    use std::sync::Mutex;

    const KEY: u32 = 7;
    const ASK: check_then_save::Request = check_then_save::Request {
        key: KEY,
        amount: 1200,
    };

    fn ask(key: u32, amount: u32) -> together::Request {
        together::Request { key, amount }
    }

    /// Drugi zahtev stigne posle koraka `when` prvog i uradi se ceo. Vraća
    /// naplate i brojeve računa koje su dobili prvi i drugi.
    fn no_key_run(when: u8) -> (Vec<u32>, usize, usize) {
        let db = Mutex::new(no_key::Db::default());
        let second = Cell::new(0);
        let send = || second.set(no_key::pay(1200, &db, |_| ()));
        let first = no_key::pay(1200, &db, |n| {
            if n == when {
                send();
            }
        });
        if when == 3 {
            send();
        }
        let charges = db.lock().unwrap().charges.clone();
        (charges, first, second.get())
    }

    fn check_run(when: u8) -> (Vec<u32>, usize, usize) {
        let db = Mutex::new(check_then_save::Db::default());
        let second = Cell::new(0);
        let send = || second.set(check_then_save::pay(ASK, &db, |_| ()));
        let first = check_then_save::pay(ASK, &db, |n| {
            if n == when {
                send();
            }
        });
        if when == 3 {
            send();
        }
        let charges = db.lock().unwrap().charges.clone();
        (charges, first, second.get())
    }

    /// Bez ključa se uvek naplati dvaput, ma kad drugi stigao.
    #[test]
    fn without_a_key_always_twice() {
        assert_eq!(no_key_run(1), (vec![1200, 1200], 2, 1));
        assert_eq!(no_key_run(2), (vec![1200, 1200], 1, 2));
        assert_eq!(no_key_run(3), (vec![1200, 1200], 1, 2));
    }

    /// Provera pa upis: tačno je samo kad drugi stigne posle svega.
    #[test]
    fn check_then_save_has_two_gaps() {
        assert_eq!(check_run(1), (vec![1200, 1200], 2, 1));
        assert_eq!(check_run(2), (vec![1200, 1200], 1, 2));
        assert_eq!(check_run(3), (vec![1200], 1, 1));
    }

    /// Ista rupa i bez drugog zahteva: program padne posle naplate, a pre
    /// upisa ključa, pa ponovljeni zahtev naplati opet.
    #[test]
    fn crash_before_saving_the_key() {
        let db = Mutex::new(check_then_save::Db::default());
        let crash = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
            check_then_save::pay(ASK, &db, |n| assert!(n != 2, "pad"))
        }));
        assert!(crash.is_err());
        check_then_save::pay(ASK, &db, |_| ());
        assert_eq!(db.lock().unwrap().charges, [1200, 1200]);
    }

    #[test]
    fn together_charges_once() {
        let db = Mutex::new(together::Db::default());
        assert_eq!(together::pay(ask(KEY, 1200), &db), Ok(1));
        assert_eq!(together::pay(ask(KEY, 1200), &db), Ok(1));
        // Drugi ključ je druga kupovina, i sa istim iznosom.
        assert_eq!(together::pay(ask(8, 1200), &db), Ok(2));
        // Isti ključ sa drugim iznosom se odbija, a ne prećuti.
        assert_eq!(together::pay(ask(KEY, 900), &db), Err(together::KeyReused));
        assert_eq!(db.lock().unwrap().charges, [1200, 1200]);
    }

    /// Prave niti: ma kako se rasporede, za svaki ključ je jedna naplata.
    #[test]
    fn together_with_real_threads() {
        for _ in 0..200 {
            let db = Mutex::new(together::Db::default());
            let receipts: Vec<_> = std::thread::scope(|s| {
                let all: Vec<_> = (0..4)
                    .map(|_| s.spawn(|| together::pay(ask(KEY, 1200), &db)))
                    .collect();
                all.into_iter().map(|t| t.join().unwrap()).collect()
            });
            assert_eq!(receipts, [const { Ok(1) }; 4]);
            assert_eq!(db.lock().unwrap().charges, [1200]);
        }
    }

    const PLAN: retry::Plan = retry::Plan {
        attempts: 4,
        base: 100,
        cap: 300,
    };

    /// Isti mali generator kao na stranici.
    fn generator(mut seed: u64) -> impl FnMut(u32) -> u32 {
        move |max| {
            seed = seed * 48271 % 2147483647;
            (seed % (u64::from(max) + 1)) as u32
        }
    }

    fn run(replies: &[retry::Answer], seed: u64) -> (retry::Answer, Vec<u32>) {
        let (mut at, mut pauses) = (0, vec![]);
        let server = || {
            at += 1;
            replies[(at - 1).min(replies.len() - 1)]
        };
        let last = PLAN.send(server, generator(seed), |ms| pauses.push(ms));
        (last, pauses)
    }

    /// Primer sa stranice: 503, bez odgovora, 200.
    #[test]
    fn retry_page_example() {
        let (last, pauses) = run(&[Some(503), None, Some(200)], 5);
        assert_eq!((last, pauses), (Some(200), vec![66, 138]));
    }

    #[test]
    fn retry_stops_when_it_should() {
        // Odbijena kartica se ne ponavlja, ni pre ni posle pauze.
        assert_eq!(run(&[Some(402), Some(200)], 5).1.len(), 0);
        let (last, pauses) = run(&[Some(503), Some(402), Some(200)], 5);
        assert_eq!((last, pauses.len()), (Some(402), 1));
        // Četiri pokušaja, dakle tri pauze, pa odustaje.
        let (last, pauses) = run(&[Some(503)], 5);
        assert_eq!((last, pauses.len()), (Some(503), 3));
    }

    #[test]
    fn limit_doubles_up_to_the_cap() {
        let limits: Vec<u32> = (1..=4).map(|n| PLAN.limit(n)).collect();
        assert_eq!(limits, [100, 200, 300, 300]);
        // Ni ogroman broj pokušaja ne prelije račun.
        assert_eq!(PLAN.limit(u32::MAX), 300);
        for seed in 1..500 {
            let (_, pauses) = run(&[None], seed);
            assert!(pauses.iter().zip(&limits).all(|(p, l)| p <= l));
        }
    }
}
