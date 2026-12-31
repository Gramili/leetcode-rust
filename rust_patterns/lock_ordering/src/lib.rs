//! Lock ordering: prenosi između računa, svaki u svojoj niti. Dve brave
//! redom iz poziva mogu da stanu zauvek; uvek isti red ne može; jedna
//! brava nema šta da pogreši.
//!
//! Nijedan test ne pravi pravi zastoj. Redosled u kome funkcija uzima
//! brave proverava se tako što test jednu drži, pogleda šta je nit u
//! međuvremenu uzela, i onda je pusti. Rasporedi se prolaze svi, u jednoj
//! niti, pomoću `try_lock`.
//!
//! Dva `&mut` iz istog niza ne mogu, i kad su indeksi različiti. Brave
//! mogu, jer `lock` traži samo `&`:
//!
//! ```compile_fail,E0499
//! let mut accounts = vec![100, 100];
//! let low = &mut accounts[0];
//! let high = &mut accounts[1];
//! *low -= 30;
//! *high += 30;
//! ```
//!
//! ```
//! use std::sync::Mutex;
//! let accounts = vec![Mutex::new(100), Mutex::new(100)];
//! let mut low = accounts[0].lock().unwrap();
//! let mut high = accounts[1].lock().unwrap();
//! *low -= 30;
//! *high += 30;
//! assert_eq!((*low, *high), (70, 130));
//! ```

pub mod as_called;
pub mod one_lock;
pub mod ordered;

#[cfg(test)]
mod tests {
    use super::{as_called, one_lock, ordered};
    use std::sync::{Mutex, MutexGuard, TryLockError};
    use std::thread;
    use std::time::{Duration, Instant};

    /// Granica čekanja: test koji je greškom zapeo padne, a ne visi.
    const LIMIT: Duration = Duration::from_secs(10);

    fn bank(n: usize) -> Vec<Mutex<i64>> {
        (0..n).map(|_| Mutex::new(100)).collect()
    }

    fn balances(accounts: &[Mutex<i64>]) -> Vec<i64> {
        accounts.iter().map(|a| *a.lock().unwrap()).collect()
    }

    /// Da li neka druga nit zaključa bravu pre isteka granice.
    fn gets_locked(lock: &Mutex<i64>) -> bool {
        let start = Instant::now();
        while start.elapsed() < LIMIT {
            if matches!(lock.try_lock(), Err(TryLockError::WouldBlock)) {
                return true;
            }
            thread::yield_now();
        }
        false
    }

    /// Dok test drži `held`, nit koja radi prenos uzme `taken` i čeka.
    macro_rules! waits_holding {
        ($module:ident, $from:expr, $to:expr, held $held:expr, taken $taken:expr) => {{
            let accounts = bank(2);
            thread::scope(|s| {
                let guard = accounts[$held].lock().unwrap();
                let run = s.spawn(|| $module::transfer(&accounts, $from, $to, 30));
                let seen = gets_locked(&accounts[$taken]);
                // Puštanjem brave prenos se završi, pa zastoja nema.
                drop(guard);
                assert_eq!(run.join().unwrap(), $module::Reply::Done);
                seen
            })
        }};
    }

    /// Dva suprotna prenosa: svaki drži ono što drugom treba. Zajedno krug.
    #[test]
    fn as_called_holds_what_the_other_needs() {
        assert!(waits_holding!(as_called, 0, 1, held 1, taken 0));
        assert!(waits_holding!(as_called, 1, 0, held 0, taken 1));
    }

    /// Isti par računa, oba smera: prvo se uzima račun 0.
    #[test]
    fn ordered_takes_the_lower_number_first() {
        assert!(waits_holding!(ordered, 0, 1, held 1, taken 0));
        assert!(waits_holding!(ordered, 1, 0, held 1, taken 0));
    }

    /// Koji redom uzimaju brave: za model rasporeda.
    fn call_order(from: usize, to: usize) -> Vec<usize> {
        vec![from, to]
    }

    fn number_order(from: usize, to: usize) -> Vec<usize> {
        match from == to {
            true => vec![],
            false => vec![from.min(to), from.max(to)],
        }
    }

    /// Pusti niti redom iz `turns`. Nit na redu uzme sledeću bravu ili, kad
    /// ih ima sve, pusti sve. Vraća koje niti nisu završile.
    fn play(plans: &[Vec<usize>], turns: &[usize]) -> Vec<usize> {
        let locks: Vec<Mutex<()>> = (0..4).map(|_| Mutex::new(())).collect();
        let mut held: Vec<Vec<MutexGuard<()>>> = plans.iter().map(|_| vec![]).collect();
        let mut done = vec![false; plans.len()];
        let mut step = |t: usize| -> bool {
            if done[t] {
                return false;
            }
            match plans[t].get(held[t].len()) {
                Some(&next) => match locks[next].try_lock() {
                    Ok(guard) => held[t].push(guard),
                    Err(_) => return false,
                },
                None => {
                    held[t].clear();
                    done[t] = true;
                }
            }
            true
        };
        for &t in turns {
            step(t);
        }
        // Posle zadatog rasporeda: dok iko može dalje.
        while (0..plans.len()).any(&mut step) {}
        (0..plans.len()).filter(|&t| !done[t]).collect()
    }

    /// Prenosi i raspored sa stranice.
    #[test]
    fn page_example() {
        let transfers = [(0, 1), (1, 0), (2, 3)];
        let plan = |order: fn(usize, usize) -> Vec<usize>| {
            transfers.map(|(from, to)| order(from, to)).to_vec()
        };
        let turns = [0, 1, 2, 0, 1, 2];
        assert_eq!(play(&plan(call_order), &turns), [0, 1]);
        assert_eq!(play(&plan(number_order), &turns), []);
        // Isti prenosi, a prva nit stigne da završi: ništa se ne vidi.
        assert_eq!(play(&plan(call_order), &[0, 0, 0, 1, 1, 1]), []);

        let accounts = bank(4);
        for (from, to, amount) in [(0, 1, 30), (1, 0, 20), (2, 3, 10)] {
            let got = ordered::transfer(&accounts, from, to, amount);
            assert_eq!(got, ordered::Reply::Done);
        }
        assert_eq!(balances(&accounts), [90, 110, 90, 110]);
    }

    /// Da li postoji raspored u kome neka nit stane zauvek. Stanje je
    /// broj uzetih brava po niti, pa se obiđu sva: nijedan raspored se ne
    /// preskače.
    fn can_get_stuck(plans: &[Vec<usize>]) -> bool {
        let mut seen = std::collections::HashSet::new();
        let mut open = vec![vec![0; plans.len()]];
        while let Some(state) = open.pop() {
            if !seen.insert(state.clone()) {
                continue;
            }
            // Nit koja je uzela sve brave još ih drži; korak iza je kraj.
            let ended = |t: usize| state[t] > plans[t].len();
            let held =
                |lock| (0..plans.len()).any(|t| !ended(t) && plans[t][..state[t]].contains(lock));
            let next: Vec<usize> = (0..plans.len())
                .filter(|&t| !ended(t) && !plans[t].get(state[t]).is_some_and(held))
                .collect();
            if next.is_empty() && (0..plans.len()).any(|t| !ended(t)) {
                return true;
            }
            for t in next {
                let mut after = state.clone();
                after[t] += 1;
                open.push(after);
            }
        }
        false
    }

    /// Svaka tri prenosa među četiri računa, u svim rasporedima. Uređen red
    /// nikad ne stane. Redom iz poziva stane kad smerovi prave krug.
    #[test]
    fn every_schedule_of_three_transfers() {
        let pairs: Vec<_> = (0..4).flat_map(|a| (0..4).map(move |b| (a, b))).collect();
        let (mut all, mut stuck) = (0, 0);
        for &a in &pairs {
            for &b in &pairs {
                for &c in &pairs {
                    let three = [a, b, c];
                    let plan = |order: fn(usize, usize) -> Vec<usize>| {
                        three.map(|(from, to)| order(from, to)).to_vec()
                    };
                    assert!(!can_get_stuck(&plan(number_order)));
                    // Krug strelica: isti račun, suprotan par, ili sve tri.
                    let same = three.iter().any(|(from, to)| from == to);
                    let back = three.iter().any(|&(x, y)| three.contains(&(y, x)));
                    let round = |(p, q): (usize, usize), r: (usize, usize), s: (usize, usize)| {
                        q == r.0 && r.1 == s.0 && s.1 == p
                    };
                    let cycle = same || back || round(a, b, c) || round(a, c, b);
                    assert_eq!(can_get_stuck(&plan(call_order)), cycle);
                    (all, stuck) = (all + 1, stuck + usize::from(cycle));
                }
            }
        }
        assert_eq!(all, 4096);
        assert!(stuck > 0 && stuck < all);
    }

    /// Prenos na isti račun: `ordered` ne zaključa ništa, pa radi i dok je
    /// račun zaključan. Kod `as_called` druga brava čeka prvu iz iste niti.
    #[test]
    fn same_account_twice() {
        let accounts = bank(1);
        let guard = accounts[0].lock().unwrap();
        assert_eq!(ordered::transfer(&accounts, 0, 0, 30), ordered::Reply::Done);
        drop(guard);
        assert_eq!(play(&[call_order(0, 0)], &[]), [0]);
        assert_eq!(play(&[number_order(0, 0)], &[]), []);
        let bank = Mutex::new(vec![100]);
        assert_eq!(one_lock::transfer(&bank, 0, 0, 30), one_lock::Reply::Done);
        assert_eq!(*bank.lock().unwrap(), [100]);
    }

    /// Dok je par 0 i 1 zauzet, prenos između 2 i 3 prođe. Sa jednom
    /// bravom je zaključano sve.
    #[test]
    fn unrelated_transfers_do_not_wait() {
        let accounts = bank(4);
        let (_a, _b) = (accounts[0].lock().unwrap(), accounts[1].lock().unwrap());
        assert_eq!(ordered::transfer(&accounts, 3, 2, 10), ordered::Reply::Done);
        let bank = Mutex::new(vec![100; 4]);
        let _all = bank.lock().unwrap();
        assert!(bank.try_lock().is_err());
    }

    #[test]
    fn short_account_changes_nothing() {
        let accounts = bank(2);
        let got = ordered::transfer(&accounts, 1, 0, 101);
        assert_eq!(got, ordered::Reply::Short);
        let got = as_called::transfer(&accounts, 1, 0, 101);
        assert_eq!(got, as_called::Reply::Short);
        assert_eq!(balances(&accounts), [100, 100]);
        let bank = Mutex::new(vec![100, 100]);
        let got = one_lock::transfer(&bank, 1, 0, 101);
        assert_eq!(got, one_lock::Reply::Short);
        assert_eq!(*bank.lock().unwrap(), [100, 100]);
    }

    /// Osam pravih niti u oba smera. Zbir svih računa, uzet istim redom,
    /// tačan je i usred prenosa.
    #[test]
    fn many_threads_and_a_total() {
        let accounts = bank(4);
        thread::scope(|s| {
            for t in 0..8 {
                let accounts = &accounts;
                s.spawn(move || {
                    for i in 0..500 {
                        let (from, to) = ((t + i) % 4, (t * 3 + i * 2 + 1) % 4);
                        ordered::transfer(accounts, from, to, 7);
                    }
                });
            }
            for _ in 0..200 {
                // Od računa 0 do 3, i svi ostaju zaključani do zbira.
                let all: Vec<_> = accounts.iter().map(|a| a.lock().unwrap()).collect();
                assert_eq!(all.iter().map(|a| **a).sum::<i64>(), 400);
            }
        });
    }

    /// Kad brave nemaju broj, red daje adresa: dok su pozajmljene, ne
    /// pomeraju se.
    #[test]
    fn order_by_address() {
        fn both<'a>(
            a: &'a Mutex<i64>,
            b: &'a Mutex<i64>,
        ) -> (MutexGuard<'a, i64>, MutexGuard<'a, i64>) {
            assert!(!std::ptr::eq(a, b));
            if std::ptr::from_ref(a) < std::ptr::from_ref(b) {
                let first = a.lock().unwrap();
                (first, b.lock().unwrap())
            } else {
                let second = b.lock().unwrap();
                (a.lock().unwrap(), second)
            }
        }
        let (ana, boban) = (Mutex::new(1), Mutex::new(2));
        let (a, b) = both(&ana, &boban);
        assert_eq!((*a, *b), (1, 2));
        drop((a, b));
        let (b, a) = both(&boban, &ana);
        assert_eq!((*a, *b), (1, 2));
    }

    /// Druga brava samo pokušajem: kad ne uspe, pušta se i prva.
    #[test]
    fn try_the_second_or_let_go() {
        fn both<'a>(
            a: &'a Mutex<i64>,
            b: &'a Mutex<i64>,
        ) -> Option<(MutexGuard<'a, i64>, MutexGuard<'a, i64>)> {
            let first = a.lock().unwrap();
            let second = b.try_lock().ok()?;
            Some((first, second))
        }
        let (ana, boban) = (Mutex::new(1), Mutex::new(2));
        let busy = boban.lock().unwrap();
        assert!(both(&ana, &boban).is_none());
        assert!(ana.try_lock().is_ok());
        drop(busy);
        assert!(both(&ana, &boban).is_some());
    }

    /// Red unutar funkcije ne vredi ako pozivalac već nešto drži: nit drži
    /// račun 1, a poziv traži prvo 0.
    #[test]
    fn a_lock_held_by_the_caller_breaks_the_order() {
        let caller = |from, to| [vec![1], number_order(from, to)].concat();
        let plans = [caller(0, 2), number_order(0, 1)];
        // Nit 0 drži 1, nit 1 drži 0, i svaka čeka drugu.
        assert_eq!(play(&plans, &[0, 1]), [0, 1]);
    }
}
