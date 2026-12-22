//! Obe verzije u vektor brojeva, bez nula na kraju, pa poređenje vektora.

use std::cmp::Ordering;

/// Svaka verzija postaje spisak brojeva. Kad se sa kraja skinu nule,
/// vektori se porede kao reči u rečniku.
pub fn compare_version(version1: String, version2: String) -> i32 {
    // parse pretvara "001" u 1, pa vodeće nule nestaju same
    let revisions = |version: &str| {
        let numbers = version.split('.').map(|part| part.parse().unwrap());
        let mut parts: Vec<u32> = numbers.collect();
        // 1.0.0 je isto što i 1, pa nule na kraju ne smeju da utiču
        while parts.last() == Some(&0) {
            parts.pop();
        }
        parts
    };
    match revisions(&version1).cmp(&revisions(&version2)) {
        Ordering::Less => -1,
        Ordering::Equal => 0,
        Ordering::Greater => 1,
    }
}
