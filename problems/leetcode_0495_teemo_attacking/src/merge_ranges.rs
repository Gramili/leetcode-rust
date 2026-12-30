//! Spajanje opsega: napadi postaju razdvojeni opsezi, pa se saberu.

/// Napadi su uređeni, pa nov opseg može da dodirne samo poslednji.
pub fn find_poisoned_duration(time_series: Vec<i32>, duration: i32) -> i32 {
    let mut ranges: Vec<(i32, i32)> = Vec::new();
    for start in time_series {
        let end = start + duration;
        match ranges.last_mut() {
            // otrov još traje: isti opseg dobija kasniji kraj
            Some(last) if start <= last.1 => last.1 = end,
            // otrov je prošao, ili napada još nije bilo
            _ => ranges.push((start, end)),
        }
    }
    ranges.iter().map(|(start, end)| end - start).sum()
}
