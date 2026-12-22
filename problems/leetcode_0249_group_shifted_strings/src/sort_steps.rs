//! Uredi reči po koracima između susednih slova, pa spoji susedne.
//! Vreme O(k · n log n), dodatna memorija O(1) pored rezultata.

use std::cmp::Ordering;

pub fn group_strings(mut strings: Vec<String>) -> Vec<Vec<String>> {
    /// Korak od svakog slova do sledećeg, ukrug. Pomeranje ga ne menja.
    fn steps(word: &str) -> impl Iterator<Item = u8> + '_ {
        let pairs = word.as_bytes().windows(2);
        pairs.map(|pair| (pair[1] + 26 - pair[0]) % 26)
    }

    /// Prvo dužina, pa koraci redom. Jednako znači: ista grupa.
    fn compare(a: &str, b: &str) -> Ordering {
        let by_len = a.len().cmp(&b.len());
        // Koraci se računaju u hodu, samo do prve razlike.
        by_len.then_with(|| steps(a).cmp(steps(b)))
    }

    strings.sort_unstable_by(|a, b| compare(a, b));

    let mut groups: Vec<Vec<String>> = Vec::new();
    for word in strings {
        // Cela grupa stoji zajedno, pa je dovoljno pogledati poslednju.
        match groups.last_mut() {
            Some(group) if compare(&group[0], &word).is_eq() => {
                group.push(word);
            }
            _ => groups.push(vec![word]),
        }
    }
    groups
}
