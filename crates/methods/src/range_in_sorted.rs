//! Svi zapisi čiji je ključ između dve granice, u nizu uređenom po ključu.

/// Vraća isečak sa ključem u `from..to` (bez `to`). O(log n), bez memorije.
pub fn range_of<T, K: PartialOrd>(sorted: &[T], key: impl Fn(&T) -> K, from: K, to: K) -> &[T] {
    let start = sorted.partition_point(|item| key(item) < from);
    // Kraj se traži samo iza početka, pa obrnute granice daju prazan isečak.
    let len = sorted[start..].partition_point(|item| key(item) < to);
    &sorted[start..start + len]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_every_range() {
        let log = [(1, 'a'), (3, 'b'), (3, 'c'), (7, 'd')];
        assert_eq!(range_of(&log, |e| e.0, 3, 7), &log[1..3]);
        assert_eq!(range_of(&log, |e| e.0, 0, 100), &log[..]);
        assert!(range_of(&log, |e| e.0, 4, 7).is_empty());
        assert!(range_of(&log, |e| e.0, 7, 3).is_empty());
        assert!(range_of(&log[..0], |e| e.0, 1, 2).is_empty());
    }
}
