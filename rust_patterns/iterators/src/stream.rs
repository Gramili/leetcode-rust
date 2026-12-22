/// Isto, ali za merenja koja tek stižu: fajl, mreža, senzor.
pub fn max_jump(readings: impl IntoIterator<Item = i64>) -> Option<i64> {
    let mut readings = readings.into_iter();
    // Prvo merenje nema prethodno. Ako ga nema ni samog, kraj.
    let mut previous = readings.next()?;
    let mut best = None;
    for value in readings {
        // None je manji od svakog Some, pa prvi par uvek pobedi.
        best = best.max(Some(value - previous));
        previous = value;
    }
    best
}
