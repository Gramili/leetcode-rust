//! Najveći rast (ili pad) gde manja vrednost dolazi pre veće, u jednom
//! prolazu kroz vremensku seriju.

/// Najveći rast `values[to] - values[from]` uz `from < to`: kupi pa prodaj,
/// najbolji skok metrike. Vraća `(from, to, rast)`, ili `None` kad vrednosti
/// samo padaju ili stoje. O(n), bez memorije.
pub fn biggest_rise(values: &[i64]) -> Option<(usize, usize, i64)> {
    let mut lowest = 0;
    let mut best: Option<(usize, usize, i64)> = None;
    for (at, &value) in values.iter().enumerate().skip(1) {
        // Najbolji par koji se ovde završava počinje najnižom do sada.
        let rise = value - values[lowest];
        if rise > best.map_or(0, |b| b.2) {
            best = Some((lowest, at, rise));
        }
        if value < values[lowest] {
            lowest = at;
        }
    }
    best
}

/// Najveći pad od vrha (max drawdown): `values[from] - values[to]` uz
/// `from < to`. Vraća `(vrh, dno, pad)`, ili `None` kad vrednosti samo
/// rastu ili stoje. Isti prolaz, samo sa najvišom do sada.
pub fn max_drawdown(values: &[i64]) -> Option<(usize, usize, i64)> {
    let mut highest = 0;
    let mut best: Option<(usize, usize, i64)> = None;
    for (at, &value) in values.iter().enumerate().skip(1) {
        let fall = values[highest] - value;
        if fall > best.map_or(0, |b| b.2) {
            best = Some((highest, at, fall));
        }
        if value > values[highest] {
            highest = at;
        }
    }
    best
}

/// Samo iznos rasta, bez indeksa: najkraći oblik, kao zadatak 121.
pub fn biggest_rise_amount(values: &[i64]) -> i64 {
    let mut lowest = i64::MAX;
    let mut best = 0;
    for &value in values {
        lowest = lowest.min(value);
        best = best.max(value - lowest);
    }
    best
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Svaki par, O(n²): prost oblik za poređenje.
    fn every_pair(values: &[i64]) -> i64 {
        let mut best = 0;
        for from in 0..values.len() {
            for to in from + 1..values.len() {
                best = best.max(values[to] - values[from]);
            }
        }
        best
    }

    #[test]
    fn finds_rise_and_drawdown() {
        assert_eq!(biggest_rise(&[7, 1, 5, 3, 6, 4]), Some((1, 4, 5)));
        assert_eq!(max_drawdown(&[7, 1, 5, 3, 6, 4]), Some((0, 1, 6)));
        // Najveća i najmanja vrednost nisu u pravom redu.
        assert_eq!(biggest_rise(&[9, 3, 4, 1]), Some((1, 2, 1)));
        assert_eq!(biggest_rise(&[5, 4, 4]), None);
        assert_eq!(max_drawdown(&[1, 2, 2]), None);
        assert_eq!(biggest_rise(&[]), None);
        assert_eq!(biggest_rise_amount(&[]), 0);
    }

    #[test]
    fn agrees_with_every_pair() {
        let mut seed = 0x9E37_79B9_7F4A_7C15_u64;
        for len in 0..60 {
            let values: Vec<i64> = (0..len)
                .map(|_| {
                    seed ^= seed << 13;
                    seed ^= seed >> 7;
                    seed ^= seed << 17;
                    (seed % 50) as i64 - 25
                })
                .collect();
            let want = every_pair(&values);
            assert_eq!(biggest_rise_amount(&values), want);
            let got = biggest_rise(&values).map_or(0, |(f, t, r)| {
                assert!(f < t && values[t] - values[f] == r);
                r
            });
            assert_eq!(got, want);
            let negated: Vec<i64> = values.iter().map(|v| -v).collect();
            assert_eq!(max_drawdown(&negated).map_or(0, |b| b.2), want);
        }
    }
}
