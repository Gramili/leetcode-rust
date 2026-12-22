//! Koliko toga traje istovremeno, i kada: zauzete sale, otvorene veze,
//! iznajmljena vozila, potrošnja, cena koja je na snazi.
//!
//! Svaki zapis traje od početka do kraja, a **kraj mu ne pripada**: ko odlazi
//! u 10 i ko dolazi u 10 nisu tu istovremeno. Zapis čiji kraj nije posle
//! početka se preskače. Vreme je bilo koji tip koji se poredi i kopira.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Trenutak najveće gužve.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Peak<K> {
    /// Koliko ih traje odjednom. Toliko sala, vozila ili radnika treba.
    pub count: usize,
    /// Kad je taj broj prvi put dostignut.
    pub from: K,
    /// Kad se prvi od njih završava.
    pub until: K,
}

/// Koliko ih najviše traje istovremeno, i kad prvi put. O(n log n).
/// `None` kad nema nijednog zapisa koji traje.
///
/// ```
/// use methods::overlap_peak::{busiest, Peak};
///
/// let meetings = [(9, 11), (10, 12), (11, 13), (10, 11)];
/// let peak = busiest(&meetings, |m| *m);
/// assert_eq!(peak, Some(Peak { count: 3, from: 10, until: 11 }));
/// ```
pub fn busiest<T, K: Ord + Copy>(items: &[T], span: impl Fn(&T) -> (K, K)) -> Option<Peak<K>> {
    let lasting = items.iter().map(span).filter(|(start, end)| start < end);
    // Koji kraj pripada kom početku nije bitno, pa se uređuju odvojeno.
    let (mut starts, mut ends): (Vec<K>, Vec<K>) = lasting.unzip();
    starts.sort_unstable();
    ends.sort_unstable();

    let mut peak: Option<Peak<K>> = None;
    let mut ended = 0;
    for (i, &from) in starts.iter().enumerate() {
        // Prvo odu svi čiji je kraj stigao. Sa `<` umesto `<=` bi se i dodir
        // računao kao preklapanje.
        while ends[ended] <= from {
            ended += 1;
        }
        let count = i + 1 - ended;
        if peak.as_ref().is_none_or(|p| count > p.count) {
            let until = ends[ended];
            peak = Some(Peak { count, from, until });
        }
    }
    peak
}

/// Zbir kroz vreme, kad zapis ne vredi jedan nego nekoliko (MB, kW, broj
/// ljudi). Svaki par je (od kada, koliki je zbir), samo na mestima promene, i
/// važi do sledećeg. Poslednji zbir je 0. O(n log n).
///
/// ```
/// use methods::overlap_peak::sum_over_time;
///
/// let jobs = [(0, 10, 300), (5, 20, 500), (10, 15, 300)]; // od, do, MB
/// let used = sum_over_time(&jobs, |j| (j.0, j.1), |j| j.2);
/// assert_eq!(used, [(0, 300), (5, 800), (15, 500), (20, 0)]);
/// assert_eq!(used.iter().map(|u| u.1).max(), Some(800));
/// ```
pub fn sum_over_time<T, K: Ord + Copy>(
    items: &[T],
    span: impl Fn(&T) -> (K, K),
    amount: impl Fn(&T) -> i64,
) -> Vec<(K, i64)> {
    let mut changes: Vec<(K, i64)> = Vec::with_capacity(2 * items.len());
    for item in items {
        let (start, end) = span(item);
        if start < end {
            changes.push((start, amount(item)));
            changes.push((end, -amount(item)));
        }
    }
    changes.sort_unstable_by_key(|change| change.0);

    let (mut steps, mut sum) = (Vec::new(), 0);
    // Sve što se desi u istom trenutku važi odjednom, pa smena jednog drugim
    // ne pravi ni lažni vrh ni lažni pad.
    for moment in changes.chunk_by(|a, b| a.0 == b.0) {
        let change: i64 = moment.iter().map(|c| c.1).sum();
        if change != 0 {
            sum += change;
            steps.push((moment[0].0, sum));
        }
    }
    steps
}

/// Najveća vrednost koja u tom trenutku važi: najveći popust, najviši
/// prioritet otvorenog kvara. Parovi (od kada, koja), samo na mestima
/// promene; `None` je deo vremena u kom ne važi ništa. O(n log n). To je
/// obris iz zadatka 218.
///
/// ```
/// use methods::overlap_peak::highest_over_time;
///
/// let discounts = [(1, 30, 10), (5, 8, 25), (40, 50, 5)]; // od, do, procenat
/// let best = highest_over_time(&discounts, |d| (d.0, d.1), |d| d.2);
/// assert_eq!(
///     best,
///     [(1, Some(10)), (5, Some(25)), (8, Some(10)), (30, None), (40, Some(5)), (50, None)]
/// );
/// ```
pub fn highest_over_time<T, K: Ord + Copy, V: Ord + Copy>(
    items: &[T],
    span: impl Fn(&T) -> (K, K),
    value: impl Fn(&T) -> V,
) -> Vec<(K, Option<V>)> {
    let mut coming: Vec<(K, K, V)> = items
        .iter()
        .map(|item| (span(item), value(item)))
        .filter(|((start, end), _)| start < end)
        .map(|((start, end), value)| (start, end, value))
        .collect();
    coming.sort_unstable_by_key(|c| c.0);

    let mut coming = coming.into_iter().peekable();
    // (vrednost, do kada važi). Istekle ostaju dok ne dođu na vrh.
    let mut heap: BinaryHeap<(V, K)> = BinaryHeap::new();
    let mut steps: Vec<(K, Option<V>)> = Vec::new();
    loop {
        // Najveća se menja samo kad nešto počne ili kad ona sama istekne.
        let at = match (coming.peek(), heap.peek()) {
            (Some(next), Some(&(_, end))) => end.min(next.0),
            (Some(next), None) => next.0,
            (None, Some(&(_, end))) => end,
            (None, None) => return steps,
        };
        while let Some((_, end, value)) = coming.next_if(|next| next.0 == at) {
            heap.push((value, end));
        }
        while heap.peek().is_some_and(|&(_, end)| end <= at) {
            heap.pop();
        }
        let highest = heap.peek().map(|&(value, _)| value);
        if steps.last().and_then(|step| step.1) != highest {
            steps.push((at, highest));
        }
    }
}

/// Koju salu, vozilo ili radnika dobija svaki zapis, redom kao u ulazu.
/// Brojevi kreću od 0 i ima ih najmanje moguće, tačno `busiest().count`.
/// `None` je za zapis koji ne traje. O(n log n).
///
/// ```
/// use methods::overlap_peak::assign;
///
/// let meetings = [(9, 11), (10, 12), (11, 13)];
/// assert_eq!(assign(&meetings, |m| *m), [Some(0), Some(1), Some(0)]);
/// ```
pub fn assign<T, K: Ord + Copy>(items: &[T], span: impl Fn(&T) -> (K, K)) -> Vec<Option<usize>> {
    let mut by_start: Vec<(K, K, usize)> = Vec::with_capacity(items.len());
    for (i, item) in items.iter().enumerate() {
        let (start, end) = span(item);
        if start < end {
            by_start.push((start, end, i));
        }
    }
    by_start.sort_unstable();

    let mut given = vec![None; items.len()];
    // (kad se oslobađa, koja je); na vrhu je ona koja se prva oslobađa.
    let mut taken: BinaryHeap<Reverse<(K, usize)>> = BinaryHeap::new();
    for (start, end, i) in by_start {
        let resource = match taken.peek() {
            Some(&Reverse((free_at, resource))) if free_at <= start => {
                taken.pop();
                resource
            }
            // Ni ona koja se prva oslobađa nije slobodna: treba nova.
            _ => taken.len(),
        };
        taken.push(Reverse((end, resource)));
        given[i] = Some(resource);
    }
    given
}

/// Samo za poređenje: za svaki početak prebroji ko tada traje. Najveća gužva
/// uvek počinje nečijim početkom, pa je tačno, ali je O(n²).
pub fn busiest_naive<T, K: Ord + Copy>(items: &[T], span: impl Fn(&T) -> (K, K)) -> usize {
    let at = |moment: K| {
        let lasts = |item: &&T| {
            let (start, end) = span(item);
            start <= moment && moment < end
        };
        items.iter().filter(lasts).count()
    };
    items.iter().map(|item| at(span(item).0)).max().unwrap_or(0)
}

#[cfg(test)]
mod tests {
    use super::*;

    const LAST: i32 = 32;
    type Item = (i32, i32, i64);

    /// Kratka osa, pa ima dodira, istih početaka i praznih ili obrnutih.
    fn random_items(seed: u64) -> Vec<Item> {
        let mut state = seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit) as i32
        };
        (0..below(14))
            .map(|_| {
                let start = below(22);
                (start, start - 1 + below(10), i64::from(below(4)))
            })
            .collect()
    }
    fn span(item: &Item) -> (i32, i32) {
        (item.0, item.1)
    }
    fn lasting(items: &[Item], at: i32) -> impl Iterator<Item = &Item> {
        items.iter().filter(move |x| x.0 <= at && at < x.1)
    }
    /// Uzastopni jednaki postaju jedan, a početno stanje se ne zapisuje.
    fn steps<V: PartialEq + Copy>(start: V, at: impl Fn(i32) -> V) -> Vec<(i32, V)> {
        let mut before = start;
        let mut steps = Vec::new();
        for moment in -2..=LAST {
            let now = at(moment);
            if now != before {
                steps.push((moment, now));
                before = now;
            }
        }
        steps
    }

    #[test]
    fn agree_with_every_moment() {
        for seed in 0..3_000 {
            let items = random_items(seed);
            let count = |at: i32| lasting(&items, at).count();
            let most = (-2..=LAST).map(count).max().unwrap();

            let peak = busiest(&items, span);
            assert_eq!(peak.map_or(0, |p| p.count), most, "{items:?}");
            assert_eq!(busiest_naive(&items, span), most, "{items:?}");
            if let Some(peak) = peak {
                let first = (-2..=LAST).find(|&at| count(at) == most).unwrap();
                assert_eq!(peak.from, first, "{items:?}");
                // Do `until` traju isti, a tada se bar jedan završi.
                assert!((peak.from..peak.until).all(|at| count(at) == most));
                assert!(lasting(&items, first).any(|x| x.1 == peak.until));
                assert!(lasting(&items, first).all(|x| x.1 >= peak.until));
            }

            let sum = |at: i32| lasting(&items, at).map(|x| x.2).sum::<i64>();
            assert_eq!(sum_over_time(&items, span, |x| x.2), steps(0, sum));

            let highest = |at: i32| lasting(&items, at).map(|x| x.2).max();
            assert_eq!(
                highest_over_time(&items, span, |x| x.2),
                steps(None, highest),
                "{items:?}"
            );
        }
    }

    #[test]
    fn assigned_never_clash_and_use_the_fewest() {
        for seed in 0..3_000 {
            let items = random_items(seed);
            let given = assign(&items, span);
            for (i, a) in items.iter().enumerate() {
                assert_eq!(given[i].is_some(), a.0 < a.1);
                for (j, b) in items.iter().enumerate().skip(i + 1) {
                    if given[i].is_some() && given[i] == given[j] {
                        assert!(a.1 <= b.0 || b.1 <= a.0, "{items:?} {given:?}");
                    }
                }
            }
            let used = given.iter().flatten().max().map_or(0, |last| last + 1);
            assert_eq!(used, busiest(&items, span).map_or(0, |p| p.count));
        }
    }

    #[test]
    fn touching_is_not_overlapping() {
        let shifts = [(6, 14), (14, 22), (22, 30)];
        assert_eq!(busiest(&shifts, |s| *s).unwrap().count, 1);
        // Ko hoće zazor od jednog sata između dva, produži kraj.
        assert_eq!(busiest(&shifts, |s| (s.0, s.1 + 1)).unwrap().count, 2);
    }

    #[test]
    fn nothing_lasts() {
        let none: [(i32, i32); 0] = [];
        assert_eq!(busiest(&none, |x| *x), None);
        let empty = [(3, 3), (5, 2)];
        assert_eq!(busiest(&empty, |x| *x), None);
        assert_eq!(busiest_naive(&empty, |x| *x), 0);
        assert_eq!(assign(&empty, |x| *x), [None, None]);
        assert_eq!(sum_over_time(&empty, |x| *x, |_| 1), []);
        assert_eq!(highest_over_time(&empty, |x| *x, |_| 1), []);
    }
}
