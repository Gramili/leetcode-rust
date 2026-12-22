//! Dva indeksa kroz bajtove; svaka revizija se sabira cifru po cifru.

/// Iz svakog teksta se pročita jedan broj do tačke, brojevi se uporede, i
/// tako redom. Ni podele, ni pretvaranja teksta u broj iz biblioteke.
pub fn compare_version(version1: String, version2: String) -> i32 {
    /// Broj od mesta `at` do tačke ili kraja; `at` ostaje iza tačke.
    /// Kad je tekst već pročitan, vraća 0, kao za reviziju koje nema.
    fn revision(version: &[u8], at: &mut usize) -> u32 {
        let mut value = 0;
        while *at < version.len() && version[*at] != b'.' {
            // vodeće nule ne menjaju vrednost: 0 * 10 + 0 je opet 0
            value = value * 10 + u32::from(version[*at] - b'0');
            *at += 1;
        }
        // preskoči tačku; posle kraja nema šta da se preskoči
        *at += 1;
        value
    }
    let (a, b) = (version1.as_bytes(), version2.as_bytes());
    let (mut i, mut j) = (0, 0);
    // dok bar jedan tekst ima još revizija
    while i < a.len() || j < b.len() {
        let (x, y) = (revision(a, &mut i), revision(b, &mut j));
        if x != y {
            return if x < y { -1 } else { 1 };
        }
    }
    0
}
