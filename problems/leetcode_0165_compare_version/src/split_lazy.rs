//! Revizija po revizija iz dva iteratora, bez ikakvog spiska.

use std::cmp::Ordering;

/// Oba teksta se čitaju istovremeno, deo po deo. Verzija koja se ranije
/// završi dobija nule, dok i druga ne stigne do kraja.
pub fn compare_version(version1: String, version2: String) -> i32 {
    let (mut left, mut right) = (version1.split('.'), version2.split('.'));
    /// Vrednost revizije; revizija koje nema vredi kao nula.
    fn number(part: Option<&str>) -> u32 {
        part.map_or(0, |digits| digits.parse().unwrap())
    }
    loop {
        let (a, b) = (left.next(), right.next());
        if a.is_none() && b.is_none() {
            return 0;
        }
        match number(a).cmp(&number(b)) {
            Ordering::Less => return -1,
            Ordering::Greater => return 1,
            // jednake: odluku donosi neka od sledećih revizija
            Ordering::Equal => {}
        }
    }
}
