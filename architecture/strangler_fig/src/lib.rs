//! Strangler fig: stari program se zamenjuje deo po deo, iza jednog ulaza.
//! Zamena odjednom, podeljene porudžbine, i uporedno puštanje sa povratkom.

pub mod all_at_once;
pub mod split_traffic;
pub mod strangler;

#[cfg(test)]
mod tests {
    use super::strangler::{Answers, Front, New, Old};
    use super::{all_at_once, split_traffic, strangler};
    use std::collections::HashSet;

    /// Koliko kupaca je dobilo pogrešnu dostavu, i koliko brojeva računa je
    /// već bilo izdato.
    fn count(orders: &[u32], receipts: &[(u32, u32)]) -> (usize, usize) {
        assert_eq!(orders.len(), receipts.len());
        let right = |total: u32| if total >= 5000 { 0 } else { 350 };
        let pairs = orders.iter().zip(receipts);
        let wrong = pairs.filter(|(total, r)| right(**total) != r.0).count();
        let mut seen = HashSet::new();
        let twice = receipts.iter().filter(|r| !seen.insert(r.1)).count();
        (wrong, twice)
    }

    fn all(orders: &[u32], after: usize) -> [(usize, usize); 3] {
        let a = all_at_once::serve(orders, after);
        let b = split_traffic::serve(orders, after);
        let c = strangler::serve(orders, after);
        let a: Vec<_> = a.iter().map(|r| (r.shipping, r.invoice)).collect();
        let b: Vec<_> = b.iter().map(|r| (r.shipping, r.invoice)).collect();
        let c: Vec<_> = c.iter().map(|r| (r.shipping, r.invoice)).collect();
        [count(orders, &a), count(orders, &b), count(orders, &c)]
    }

    const PAGE: [u32; 7] = [1200, 5000, 5000, 800, 3000, 5000, 7400];

    #[test]
    fn page_example() {
        assert_eq!(all(&PAGE, 2), [(2, 0), (1, 2), (0, 0)]);
    }

    /// Redak slučaj stigne tek posle prelaza: jedan kupac plati, pa se ulaz
    /// vrati na staro.
    #[test]
    fn rare_case_after_the_switch() {
        let orders = [1200, 800, 5000, 3000, 900, 5000];
        assert_eq!(all(&orders, 2), [(2, 0), (1, 2), (1, 0)]);
    }

    /// Bez porudžbine od tačno 5000 zamena odjednom prolazi bez greške.
    #[test]
    fn without_the_rare_case_all_at_once_is_fine() {
        let orders = [1200, 800, 7400, 3000];
        assert_eq!(all(&orders, 1), [(0, 0), (0, 1), (0, 0)]);
    }

    /// Svi kratki nizovi: strangler pogreši najviše jednom, i nikad više od
    /// zamene odjednom u isto vreme. Dupli broj ne izda nikad.
    #[test]
    fn at_most_one_wrong_answer() {
        let kinds = [800, 5000, 7400];
        for n in 1..=7u32 {
            for code in 0..3usize.pow(n) {
                let digit = |i: u32| code / 3usize.pow(i) % 3;
                let orders: Vec<u32> = (0..n).map(|i| kinds[digit(i)]).collect();
                for after in 1..=4 {
                    let [big, _, fig] = all(&orders, after);
                    assert!(fig.0 <= 1 && fig.0 <= big.0, "{orders:?} {after}");
                    assert_eq!((big.1, fig.1), (0, 0));
                }
            }
        }
    }

    fn front() -> Front {
        Front {
            old: Old { next: 101 },
            new: New { version: 1 },
            answers: Answers::Old,
            same: 0,
            needed: 2,
            differences: vec![],
        }
    }

    /// Razlika posle prelaza vraća ulaz na staro, i zapiše iznos.
    #[test]
    fn difference_switches_back() {
        let mut f = front();
        f.sell(1200);
        assert_eq!(f.answers, Answers::Old);
        f.sell(800);
        assert_eq!(f.answers, Answers::New);
        assert_eq!(f.sell(5000).shipping, 350);
        assert_eq!((f.answers, f.same), (Answers::Old, 0));
        assert_eq!(f.differences, [5000]);
        assert_eq!(f.sell(5000).shipping, 0);
    }

    /// Figura u „Dublje“: uporedno puštanje dela koji upisuje. Isti brojač
    /// daje rupe, a predaja u jednom trenutku ne.
    #[test]
    fn comparing_a_part_that_writes_leaves_gaps() {
        let mut old = Old { next: 101 };
        let mut issued = vec![];
        for _ in 0..3 {
            issued.push(old.invoice());
            // Proba novog dela uzima broj iz istog brojača.
            old.invoice();
        }
        assert_eq!(issued, [101, 103, 105]);

        let mut old = Old { next: 101 };
        let mut issued = vec![old.invoice(), old.invoice()];
        // Predaja: stari prestane, pa novi nastavi od istog broja.
        let mut new = all_at_once::New { next: old.next };
        issued.push(new.invoice());
        assert_eq!(issued, [101, 102, 103]);
    }
}
