/// Naziv slučaja, tekst trajanja, i koliko je to minuta.
type Case = (&'static str, &'static str, Option<u32>);

const CASES: &[Case] = &[
    ("samo minuti", "45m", Some(45)),
    ("sati i minuti", "1h30m", Some(90)),
    ("prazan tekst", "", None),
    ("bez jedinice", "90", None),
    ("obrnut red", "30m1h", None),
    ("samo sati", "2h", Some(120)),
];

/// U projektu iznad ovoga stoji `#[test]`, a proverena funkcija se zove
/// po imenu. Ovde stiže kao argument, da bi se probalo više izdanja.
pub fn test_minutes(minutes: fn(&str) -> Option<u32>) {
    let mut failed = Vec::new();
    for &(name, text, want) in CASES {
        let got = minutes(text);
        // Neslaganje se zapiše, a petlja ide na sledeći slučaj.
        if got != want {
            let why = format!("{text:?} je {got:?}, treba {want:?}");
            failed.push(format!("{name}: {why}"));
        }
    }
    // Test pada tek ovde, sa svim zapisanim slučajevima u poruci.
    let list = failed.join("\n");
    assert!(failed.is_empty(), "palo: {}\n{list}", failed.len());
}
