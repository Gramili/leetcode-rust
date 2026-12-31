//! Least demanding closure bound: `retry` prima dva zatvorenja, posao koji
//! se ponavlja i rezervu koja se zove najviše jednom. Svuda `Fn`
//! (`fail/all_fn.rs`), svuda `FnOnce` (`fail/all_once.rs`), i svakom
//! parametru onoliko koliko telo koristi.
//!
//! Uz `Fn` posao ne sme da broji, a rezerva ne sme da preda belešku:
//!
//! ```compile_fail,E0594
//! fn retry(job: impl Fn()) { job(); }
//! let mut tries = 0;
//! retry(|| tries += 1);
//! ```
//!
//! ```compile_fail,E0507
//! fn retry(spare: impl Fn() -> String) -> String { spare() }
//! let note = String::from("na kasi");
//! retry(|| note);
//! ```
//!
//! Isto zatvorenje, prvo stavljeno u promenljivu, daje drugu poruku:
//!
//! ```compile_fail,E0525
//! fn retry(job: impl Fn()) { job(); }
//! let mut tries = 0;
//! let count = || tries += 1;
//! retry(count);
//! ```
//!
//! Uz `FnOnce` greška je u samoj funkciji:
//!
//! ```compile_fail,E0382
//! fn retry(job: impl FnOnce() -> bool) {
//!     for _ in 0..3 {
//!         if job() { return; }
//!     }
//! }
//! ```
//!
//! Zatvorenje u polju, pozvano kroz `&self`, mora da bude `Fn`:
//!
//! ```compile_fail,E0596
//! struct Button<F> { action: F }
//! impl<F: FnMut()> Button<F> {
//!     fn press(&self) { (self.action)(); }
//! }
//! ```
//!
//! ```
//! struct Button<F> { action: F }
//! impl<F: Fn()> Button<F> {
//!     fn press(&self) { (self.action)(); }
//! }
//! Button { action: || () }.press();
//! ```
//!
//! Više niti odjednom: `FnMut` ne može, `Fn + Sync` može.
//!
//! ```compile_fail,E0499
//! fn both(mut job: impl FnMut() + Send) {
//!     std::thread::scope(|s| {
//!         s.spawn(|| job());
//!         s.spawn(|| job());
//!     });
//! }
//! ```
//!
//! ```
//! fn both(job: impl Fn() + Sync) {
//!     std::thread::scope(|s| {
//!         s.spawn(&job);
//!         s.spawn(&job);
//!     });
//! }
//! both(|| ());
//! ```
//!
//! Kad objavljena funkcija kasnije zatraži više, tuđi poziv prestane da se
//! prevodi. Ovde je `spare` iz `FnOnce` postao `FnMut`:
//!
//! ```compile_fail,E0507
//! fn retry(mut spare: impl FnMut() -> String) -> String { spare() }
//! let note = String::from("na kasi");
//! retry(|| note);
//! ```

pub mod by_use;

#[cfg(test)]
mod tests {
    use super::by_use::{retry, run};
    use std::cell::Cell;

    /// Server prima iz trećeg pokušaja, a dozvoljena su tri.
    #[test]
    fn page_example() {
        let note = || String::from("sačuvano na kasi");
        let answers = [false, false, true];
        assert_eq!(run(3, &answers, note()), "primljeno iz 3. pokušaja");
        assert_eq!(run(2, &answers, note()), "sačuvano na kasi");
        assert_eq!(run(0, &answers, note()), "sačuvano na kasi");
    }

    #[test]
    fn every_short_run() {
        for limit in 0..6 {
            for code in 0..32 {
                let answers: Vec<bool> = (0..5).map(|k| code >> k & 1 == 1).collect();
                let first = answers.iter().take(limit).position(|&ok| ok);
                let expected = match first {
                    Some(k) => format!("primljeno iz {}. pokušaja", k + 1),
                    None => "beleška".into(),
                };
                assert_eq!(run(limit, &answers, "beleška".into()), expected);
            }
        }
    }

    /// Beleška se predaje: isti tekst, na istoj adresi.
    #[test]
    fn the_note_is_moved_not_copied() {
        let note = String::from("sačuvano na kasi");
        let at = note.as_ptr();
        let result = run(1, &[false], note);
        assert_eq!(result.as_ptr(), at);
    }

    /// Kako se pozivalac snalazi kad funkcija traži `Fn`.
    #[test]
    fn what_the_caller_pays_for_fn() {
        fn strict<T>(limit: usize, job: impl Fn() -> Option<T>, spare: impl Fn() -> T) -> T {
            (0..limit).find_map(|_| job()).unwrap_or_else(spare)
        }
        let tries = Cell::new(0);
        let note = String::from("sačuvano na kasi");
        let job = || {
            tries.set(tries.get() + 1);
            None
        };
        let got = strict(2, job, || note.clone());
        assert_eq!((got.as_str(), tries.get()), ("sačuvano na kasi", 2));
        assert_ne!(got.as_ptr(), note.as_ptr());
    }

    /// Ko ume više, prolazi i gde se traži manje.
    #[test]
    fn a_reader_fits_everywhere() {
        fn many(job: impl Fn() -> usize) -> usize {
            job() + job()
        }
        fn each(mut job: impl FnMut() -> usize) -> usize {
            job() + job()
        }
        fn once(job: impl FnOnce() -> usize) -> usize {
            job()
        }
        let text = String::from("kasa");
        let read = || text.len();
        assert_eq!((many(read), each(read), once(read)), (8, 8, 4));
    }

    /// `FnMut` je dovoljan i kad funkcija zove samu sebe.
    #[test]
    fn recursion_needs_only_fnmut() {
        fn down(n: u32, job: &mut impl FnMut(u32)) {
            job(n);
            if n > 0 {
                down(n - 1, job);
            }
        }
        let mut seen = Vec::new();
        down(3, &mut |n| seen.push(n));
        assert_eq!(seen, [3, 2, 1, 0]);
    }

    /// `&mut job` je i sam `FnMut`, pa posao ostaje i posle poziva.
    #[test]
    fn a_job_can_be_lent() {
        let mut calls = 0;
        let mut job = || {
            calls += 1;
            (calls == 3).then_some(calls)
        };
        assert_eq!(retry(2, &mut job, || 0), 0);
        assert_eq!(retry(2, &mut job, || 0), 3);
    }
}
