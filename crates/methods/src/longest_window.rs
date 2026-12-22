//! Najduži ili najgušći neprekidan deo niza koji ispunjava uslov.

use std::ops::Range;

/// Najviše događaja u bilo kom vremenskom prozoru širine `width`. Vremena
/// su uređena. Vraća indekse događaja u tom prozoru. O(n), bez memorije.
pub fn busiest_window(times: &[u64], width: u64) -> Range<usize> {
    let (mut start, mut best) = (0, 0..0);
    for (end, &time) in times.iter().enumerate() {
        // Početak ide samo napred, pa je ukupno najviše n pomeranja.
        while time - times[start] >= width {
            start += 1;
        }
        if end + 1 - start > best.len() {
            best = start..end + 1;
        }
    }
    best
}

/// Opšti oblik. `state` opisuje trenutni deo; `add` i `remove` ga menjaju za
/// po jedan element. Uslov mora da bude takav da svaki deo ispravnog dela
/// bude ispravan (zbir nenegativnih do granice, najviše k različitih...), i
/// da prazan deo bude ispravan.
pub fn longest_segment<T, S>(
    items: &[T],
    mut state: S,
    add: impl Fn(&mut S, &T),
    remove: impl Fn(&mut S, &T),
    fits: impl Fn(&S) -> bool,
) -> Range<usize> {
    let (mut start, mut best) = (0, 0..0);
    for (end, item) in items.iter().enumerate() {
        add(&mut state, item);
        while !fits(&state) {
            remove(&mut state, &items[start]);
            start += 1;
        }
        if end + 1 - start > best.len() {
            best = start..end + 1;
        }
    }
    best
}

/// Najduži niz zapisa zaredom za koje važi `pred` (dani iznad praga,
/// uspešni pokušaji zaredom). Uslov je za svaki zapis posebno, pa prozor
/// nije potreban: jedan brojač koji se vrati na nulu. O(n), bez memorije.
pub fn longest_streak<T>(items: &[T], pred: impl Fn(&T) -> bool) -> Range<usize> {
    let (mut start, mut best) = (0, 0..0);
    for (at, item) in items.iter().enumerate() {
        if !pred(item) {
            start = at + 1;
        } else if at + 1 - start > best.len() {
            best = start..at + 1;
        }
    }
    best
}

/// Najduži niz uzastopnih **vrednosti** u neuređenim podacima (dani
/// zaredom, brojevi bez rupe): od `a` do `b` uključivo, sve postoje.
/// Uredi, izbaci ponovljene, pa broji dok je sledeći za jedan veći.
/// O(n log n), u mestu; menja redosled ulaza.
pub fn longest_run_of_values(values: &mut Vec<i64>) -> Option<(i64, i64)> {
    values.sort_unstable();
    values.dedup();
    let mut best = (*values.first()?, *values.first()?);
    let mut start = best.0;
    for pair in values.windows(2) {
        if pair[1] != pair[0] + 1 {
            start = pair[1];
        } else if pair[1] - start > best.1 - best.0 {
            best = (start, pair[1]);
        }
    }
    Some(best)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    #[test]
    fn finds_runs() {
        assert_eq!(
            longest_run_of_values(&mut vec![100, 4, 200, 1, 3, 2, 3]),
            Some((1, 4))
        );
        assert_eq!(longest_run_of_values(&mut vec![]), None);
        assert_eq!(longest_run_of_values(&mut vec![7]), Some((7, 7)));
        assert_eq!(longest_streak(&[5, 9, 9, 1, 9, 9, 9, 2], |&t| t > 8), 4..7);
        assert_eq!(longest_streak(&[1, 2], |&t| t > 8), 0..0);
        // Poređenje sa skupom: brojanje samo od početka niza (zadatak 128).
        let mut seed = 0x2545_F491_4F6C_DD1D_u64;
        for len in 1..80 {
            let values: Vec<i64> = (0..len)
                .map(|_| {
                    seed ^= seed << 13;
                    seed ^= seed >> 7;
                    seed ^= seed << 17;
                    (seed % 60) as i64 - 30
                })
                .collect();
            let set: HashSet<i64> = values.iter().copied().collect();
            let want = set
                .iter()
                .filter(|&&v| !set.contains(&(v - 1)))
                .map(|&v| (v..).take_while(|x| set.contains(x)).count())
                .max();
            let got = longest_run_of_values(&mut values.clone()).map(|(a, b)| (b - a + 1) as usize);
            assert_eq!(got, want);
        }
    }

    #[test]
    fn finds_the_window() {
        assert_eq!(busiest_window(&[1, 2, 10, 11, 12, 30], 3), 2..5);
        // Tačno `width` razmaka više nije isti prozor.
        assert_eq!(busiest_window(&[0, 3], 3).len(), 1);
        assert_eq!(busiest_window(&[], 3), 0..0);
        let up_to = |limit: u32| move |sum: &u32| *sum <= limit;
        let sums =
            |items: &[u32]| longest_segment(items, 0, |s, x| *s += x, |s, x| *s -= x, up_to(6));
        assert_eq!(sums(&[5, 1, 2, 3, 9, 1]), 1..4);
        assert_eq!(sums(&[9]), 0..0);
    }
}
