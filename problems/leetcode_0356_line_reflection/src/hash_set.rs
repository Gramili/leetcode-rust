//! Skup svih tačaka: postojanje para se proveri jednim pitanjem.
use std::collections::HashSet;

/// Skup sam ukloni ponovljene tačke, a one odgovor i ne menjaju.
pub fn is_reflected(points: Vec<Vec<i32>>) -> bool {
    let left = points.iter().map(|p| p[0]).min().unwrap_or(0);
    let right = points.iter().map(|p| p[0]).max().unwrap_or(0);
    // zbir krajnjih, a ne polovina: ostaje ceo broj
    let sum = left + right;
    let seen: HashSet<(i32, i32)> = points.iter().map(|p| (p[0], p[1])).collect();
    // prva tačka bez para je dovoljna da se stane
    seen.iter().all(|&(x, y)| seen.contains(&(sum - x, y)))
}
