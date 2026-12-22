//! Za svaki zapis iz jednog uređenog spiska najbliži po vremenu iz drugog.

use std::ops::Sub;

/// Koliko zapisa sa početka `sorted` ispunjava `before`. Ide skokovima 1, 2, 4...
/// pa polovi između poslednja dva: blizak odgovor je jeftin i u dugačkom nizu.
fn skip_while<T>(sorted: &[T], before: impl Fn(&T) -> bool) -> usize {
    let mut jump = 1;
    while jump <= sorted.len() && before(&sorted[jump - 1]) {
        jump *= 2;
    }
    let (low, high) = (jump / 2, (jump - 1).min(sorted.len()));
    low + sorted[low..high].partition_point(before)
}

/// Za svaki događaj mesto **poslednjeg** zapisa koji nije posle njega i nije stariji
/// od `within`. Isti trenutak se računa. Oba spiska moraju da budu uređena po ključu.
pub fn last_before<A, B, K>(
    events: &[A],
    event_key: impl Fn(&A) -> K,
    records: &[B],
    record_key: impl Fn(&B) -> K,
    within: K::Output,
) -> Vec<Option<usize>>
where
    K: Ord + Copy + Sub<Output: PartialOrd>,
{
    let mut at = 0;
    let find = |event| {
        let now = event_key(event);
        at += skip_while(&records[at..], |r| record_key(r) <= now);
        let last = at.checked_sub(1)?;
        (now - record_key(&records[last]) <= within).then_some(last)
    };
    events.iter().map(find).collect()
}

/// Za svaki događaj mesto **najbližeg** zapisa, pre ili posle njega, ne daljeg od
/// `within`. Kad su dva jednako daleko, uzima se raniji.
pub fn nearest<A, B, K>(
    events: &[A],
    event_key: impl Fn(&A) -> K,
    records: &[B],
    record_key: impl Fn(&B) -> K,
    within: K::Output,
) -> Vec<Option<usize>>
where
    K: Ord + Copy + Sub<Output: PartialOrd>,
{
    let mut at = 0;
    let find = |event| {
        let now = event_key(event);
        at += skip_while(&records[at..], |r| record_key(r) < now);
        // Oduzima se uvek manje od većeg, pa radi i za tipove bez znaka.
        let left = at
            .checked_sub(1)
            .map(|i| (now - record_key(&records[i]), i));
        let right = records.get(at).map(|r| (record_key(r) - now, at));
        let (far, place) = match (left, right) {
            (Some(l), Some(r)) => {
                if l.0 <= r.0 {
                    l
                } else {
                    r
                }
            }
            (one, other) => one.or(other)?,
        };
        (far <= within).then_some(place)
    };
    events.iter().map(find).collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{Duration, Instant};

    #[test]
    fn finds_the_change_before_an_error() {
        let changes = [(10, "a"), (20, "b"), (20, "c"), (50, "d")];
        let errors = [5, 10, 25, 49, 1000];
        let found = last_before(&errors, |e| *e, &changes, |c| c.0, 100);
        assert_eq!(found, [None, Some(0), Some(2), Some(2), None]);
    }

    #[test]
    fn looks_at_both_sides() {
        let records = [10u32, 20, 40];
        let found = nearest(&[0, 14, 15, 16, 31, 99], |e| *e, &records, |r| *r, 10);
        assert_eq!(found, [Some(0), Some(0), Some(0), Some(1), Some(2), None]);
        assert_eq!(nearest(&[1u32], |e| *e, &[] as &[u32], |r| *r, 9), [None]);
        assert!(nearest(&[] as &[u32], |e| *e, &records, |r| *r, 9).is_empty());
    }

    #[test]
    fn accepts_real_time() {
        let t = Instant::now();
        let at = |s| t + Duration::from_secs(s);
        let found = nearest(&[at(7)], |e| *e, &[at(1), at(9)], |r| *r, at(3) - t);
        assert_eq!(found, [Some(1)]);
    }

    #[test]
    fn agrees_with_checking_every_pair() {
        let mut seed = 7u64;
        let mut list = |len: u64, limit: u64| {
            let mut v: Vec<i64> = (0..len)
                .map(|_| {
                    seed = seed * 48271 % 2147483647;
                    (seed % limit) as i64
                })
                .collect();
            v.sort_unstable();
            v
        };
        for round in 0..600 {
            let events = list(round % 9, 40);
            let records = list(round % 31, 60);
            let within = (round % 12) as i64;
            let near = nearest(&events, |e| *e, &records, |r| *r, within);
            let last = last_before(&events, |e| *e, &records, |r| *r, within);
            for (i, &e) in events.iter().enumerate() {
                let far = |r: &i64| (r - e).abs();
                let best = records.iter().map(far).min().filter(|d| *d <= within);
                assert_eq!(near[i].map(|p| far(&records[p])), best);
                let slow = records.iter().rposition(|&r| r <= e && e - r <= within);
                assert_eq!(last[i], slow);
            }
        }
    }
}
