/// Tekst trajanja, i koliko je to minuta. `None`: treba odbiti.
type Case = (&'static str, Option<u32>);

const CASES: &[Case] = &[
    ("45m", Some(45)),
    ("1h30m", Some(90)),
    ("", None),
    ("90", None),
    ("30m1h", None),
    ("2h", Some(120)),
];

/// U projektu iznad ovoga stoji `#[test]`, a proverena funkcija se zove
/// po imenu. Ovde stiže kao argument, da bi se probalo više izdanja.
pub fn test_minutes(minutes: fn(&str) -> Option<u32>) {
    for &(text, want) in CASES {
        // Ista provera za svaki krug, pa i isti broj reda u poruci.
        assert_eq!(minutes(text), want);
    }
}
