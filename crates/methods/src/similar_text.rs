//! Koliko izmena (slovo više, manje ili drugačije) deli dva teksta.

/// Tačan broj izmena. O(m · n) vreme, O(n) memorija. Radi nad `char`.
pub fn edit_distance(a: &str, b: &str) -> usize {
    within(a, b, usize::MAX).unwrap_or(0)
}

/// Broj izmena ako ih je najviše `max`, inače `None`. Računa samo pojas uz
/// dijagonalu i staje čim granica više ne može da se postigne: O(n · max).
pub fn within(a: &str, b: &str, max: usize) -> Option<usize> {
    let (a, b): (Vec<char>, Vec<char>) = (a.chars().collect(), b.chars().collect());
    // Razlika u dužini je najmanji broj izmena, pa ovo odbaci većinu odmah.
    let max = max.min(a.len().max(b.len()));
    if a.len().abs_diff(b.len()) > max {
        return None;
    }
    let far = max + 1;
    // row[j]: izmena od dosad pročitanog dela `a` do prvih j slova `b`.
    let mut row: Vec<usize> = (0..=b.len()).map(|j| j.min(far)).collect();
    for (i, &x) in a.iter().enumerate() {
        // Van pojasa je broj izmena sigurno veći od granice.
        let from = (i + 1).saturating_sub(max).max(1);
        let to = (i + 1 + max).min(b.len());
        let mut corner = row[from - 1];
        row[from - 1] = if from == 1 { (i + 1).min(far) } else { far };
        let mut least = row[from - 1];
        for j in from..=to {
            let changed = corner + usize::from(x != b[j - 1]);
            corner = row[j];
            row[j] = changed.min(corner + 1).min(row[j - 1] + 1).min(far);
            least = least.min(row[j]);
        }
        if least > max {
            return None;
        }
    }
    (row[b.len()] <= max).then_some(row[b.len()])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn known_distances() {
        assert_eq!(edit_distance("kitten", "sitting"), 3);
        assert_eq!(edit_distance("", "šđč"), 3);
        assert_eq!(edit_distance("", ""), 0);
        assert_eq!(within("horse", "ros", 3), Some(3));
        assert_eq!(within("horse", "ros", 2), None);
        assert_eq!(within("isto", "isto", 0), Some(0));
        assert_eq!(within("isto", "ista", 0), None);
    }

    #[test]
    fn limit_agrees_with_full_table() {
        let words: Vec<String> = (0..243_u32)
            .map(|n| {
                (0..n % 6)
                    .map(|i| char::from(b'a' + (n / 3_u32.pow(i) % 3) as u8))
                    .collect()
            })
            .collect();
        for a in &words {
            for b in &words {
                let full = edit_distance(a, b);
                for max in 0..5 {
                    assert_eq!(
                        within(a, b, max),
                        (full <= max).then_some(full),
                        "{a} {b} {max}"
                    );
                }
            }
        }
    }
}
