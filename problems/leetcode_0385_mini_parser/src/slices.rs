//! Sečenje: nađi zareze na nultoj dubini, preseci, pa isto za svaki komad.
//! Vreme O(n · d), dodatna memorija O(d), gde je d najveća dubina.

use leetcode_types::NestedInteger;

pub fn deserialize(s: String) -> NestedInteger {
    /// Tekst je uvek tačno jedna cela stavka.
    fn build(text: &str) -> NestedInteger {
        // Nema zagrade na početku: ceo komad je jedan broj, možda sa minusom.
        let Some(rest) = text.strip_prefix('[') else {
            return NestedInteger::Int(text.parse().unwrap());
        };
        // Poslednji znak je zagrada koja zatvara baš ovu prvu.
        let inside = &rest[..rest.len() - 1];
        let mut items = Vec::new();
        // Bez ove provere bi prazan tekst otišao u čitanje broja.
        if inside.is_empty() {
            return NestedInteger::List(items);
        }
        let mut depth = 0;
        let mut start = 0;
        for (i, byte) in inside.bytes().enumerate() {
            match byte {
                b'[' => depth += 1,
                b']' => depth -= 1,
                // Samo zarez van svih unutrašnjih zagrada razdvaja stavke.
                b',' if depth == 0 => {
                    items.push(build(&inside[start..i]));
                    start = i + 1;
                }
                _ => {}
            }
        }
        // Iza poslednje stavke nema zareza, pa ona ostaje za kraj.
        items.push(build(&inside[start..]));
        NestedInteger::List(items)
    }

    build(&s)
}
